import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import type { Person, Relation } from '../src/graph'
import { validateDataset } from '../src/graph'
import { buildTreeViewState } from '../src/tree/analysis'
import { emptyFilters, type FilterState } from '../src/ui/workspaceTypes'

const storageKey = 'legendarium.preview4.preferences.v1'
const legacyStorageKey = 'legendarium.preview3.preferences.v1'
type Scope = 'page' | 'tree'

function searchView(persons: Person[], searchQuery: string, filters: FilterState = emptyFilters) {
  return buildTreeViewState({
    validation: validateDataset({ persons, relations: [], events: [], manifest: { scenarios: [] }, houseDefinitions: { version: 1, houses: [] } }),
    filters, filterLogic: 'and', searchQuery, selectionA: null, selectionB: null, fadeMode: 'dim',
  })
}

test('person search folds composed/decomposed accents and matches all query words', () => {
  const persons: Person[] = [
    { id: 'accent', name: 'F\u00ebanor', species: 'Elf', birth: null, death: null },
    { id: 'decomposed', name: 'Fe\u0308anor', species: 'Elf', birth: null, death: null },
    { id: 'human', name: 'F\u00ebanor', species: 'Man', birth: null, death: null },
    { id: 'street', name: 'Stra\u00dfe', birth: null, death: null },
    { id: 'negative-year', name: 'Early person', birth: { era: 'First Age', year: -400 }, death: null },
    { id: 'positive-year', name: 'Later person', birth: { era: 'First Age', year: 400 }, death: null },
  ]
  expect(searchView(persons, ' FEANOR ').searchResults.map((person) => person.id)).toEqual(['accent', 'decomposed', 'human'])
  expect(searchView(persons, 'elf feanor').searchResults.map((person) => person.id)).toEqual(['accent', 'decomposed'])
  expect(searchView(persons, 'strasse').searchResults.map((person) => person.id)).toEqual(['street'])
  expect(searchView(persons, '-400').searchResults.map((person) => person.id)).toEqual(['negative-year'])
  expect(searchView(persons, '\u2212400').searchResults.map((person) => person.id)).toEqual(['negative-year'])
})

test('person search ranks exact names, prefixes and name words before metadata', () => {
  const names = ['Aragorn', 'Curuf\u00ebanor', 'The F\u00ebanor', 'F\u00ebanorion', 'F\u00ebanor', 'F\u00ebanor apprentice']
  const persons: Person[] = names.map((name, index) => ({
    id: String(index), name, birth: null, death: null, metadata: { description: 'Related to F\u00ebanor' },
  }))
  const expected = ['F\u00ebanor', 'F\u00ebanor apprentice', 'F\u00ebanorion', 'The F\u00ebanor', 'Curuf\u00ebanor', 'Aragorn']
  expect(searchView(persons, 'f\u00ebanor').searchResults.map((person) => person.name)).toEqual(expected)
  expect(searchView([...persons].reverse(), 'feanor').searchResults.map((person) => person.name)).toEqual(expected)
})

test('person search ranks before limiting results and keeps all filtered matches for the tree', () => {
  const persons: Person[] = Array.from({ length: 45 }, (_, index) => ({
    id: `metadata-${index}`, name: `Metadata person ${index}`, species: 'Man', birth: null, death: null,
    metadata: { description: 'F\u00ebanor' },
  }))
  persons.push({ id: 'zz-best', name: 'F\u00ebanor', species: 'Elf', birth: null, death: null })
  const view = searchView(persons, 'f\u00ebanor')
  expect(view.searchResults).toHaveLength(40)
  expect(view.searchResults[0].id).toBe('zz-best')
  expect(view.matchingNodeIds.size).toBe(46)
  const filtered = searchView(persons, 'feanor', { ...emptyFilters, species: ['Man'] })
  expect(filtered.matchingNodeIds.size).toBe(45)
  expect(filtered.searchResults.some((person) => person.id === 'zz-best')).toBe(false)
  expect(searchView(persons, '  ').searchResults.map((person) => person.id))
    .toEqual(validateDataset({ persons, relations: [], events: [], manifest: { scenarios: [] }, houseDefinitions: { version: 1, houses: [] } }).persons.slice(0, 40).map((person) => person.id))
})

test('reports the dataset file when a network request fails', async ({ page }) => {
  await page.route('**/datasets/demo/persons/index.json', (route) => route.abort('failed'))
  await page.goto('/preview4')
  await expect(page.getByRole('heading', { name: 'Preview4 could not start' })).toBeVisible()
  await expect(page.getByText(/Failed to load .*datasets\/demo\/persons\/index\.json/)).toBeVisible()
})

test('modern panels find Feanor first, retain filter scope and clear the search', async ({ page }) => {
  await gotoPreview4(page)
  const before = await geometry(page)
  await page.getByRole('button', { name: 'Find & filter', exact: true }).click()
  const left = page.locator('.workspace-primary-panel-left')
  const input = page.getByRole('textbox', { name: 'Search people' })
  await input.fill('feanor')
  const results = left.locator('.workspace-result-main strong')
  await expect(results.first()).toHaveText('F\u00ebanor')
  const names = await results.allTextContents()
  await input.fill('F\u00cbANOR')
  await expect.poll(() => results.allTextContents()).toEqual(names)
  await left.locator('.workspace-result-main').first().click()
  await expect(page.locator('.workspace-primary-panel-right .workspace-person-name')).toHaveText('F\u00ebanor')
  const filters = left.locator('.preview4-filter-section')
  await filters.locator('summary').click()
  await expect(filters).toHaveAttribute('open', '')
  await filters.getByRole('button', { name: 'Man', exact: true }).click()
  await expect(filters.locator('summary')).toContainText('1 active')
  await expect(results.filter({ hasText: /^F\u00ebanor$/ })).toHaveCount(0)
  await filters.getByRole('button', { name: 'Clear filters', exact: true }).click()
  await expect(results.first()).toHaveText('F\u00ebanor')
  await left.getByRole('button', { name: 'Clear search', exact: true }).click()
  await expect(input).toHaveValue('')
  await expect(input).toBeFocused()
  const index = await page.request.get('/datasets/demo/persons/index.json')
  expect(index.ok()).toBe(true)
  const total = (await index.json()).items.length
  await expect(left.getByRole('status')).toContainText(`${total} found`)
  await expect(results).toHaveCount(40)
  await expect(left).toContainText(`Showing the first 40 of ${total} matches.`)
  expect(await geometry(page)).toEqual(before)
})

test('modern panels keep inspector and connected LCA readable in both tree themes and on mobile', async ({ page }) => {
  await gotoPreview4(page)
  const before = await geometry(page)
  await page.getByRole('button', { name: 'Find & filter', exact: true }).click()
  const input = page.getByRole('textbox', { name: 'Search people' })
  for (const [name, slot] of [['Elrond', 'Add A'], ['Elros', 'Add B']]) {
    await input.fill(name)
    await page.locator('.workspace-result-card').filter({ has: page.locator('strong', { hasText: new RegExp(`^${name}$`) }) })
      .getByRole('button', { name: slot, exact: true }).click()
  }
  const right = page.locator('.workspace-primary-panel-right')
  await expect(right.locator('.workspace-person-card')).toHaveCount(2)
  await expect(right.locator('.workspace-lca-state')).toHaveText('Connected')
  await expect(right.locator('.workspace-lca-block')).toContainText('Relations')
  for (const treeTheme of ['Light', 'Dark'] as const) {
    await setMode(page, 'tree', treeTheme)
    await setMode(page, 'page', treeTheme === 'Light' ? 'Dark' : 'Light')
    expect((await colors(page, '.workspace-primary-panel-right .workspace-person-card:first-child')).contrast).toBeGreaterThanOrEqual(4.5)
    expect((await colors(page, '.workspace-primary-panel-right .workspace-lca-state')).contrast).toBeGreaterThanOrEqual(4.5)
    expect((await colors(page, '.workspace-search-input')).contrast).toBeGreaterThanOrEqual(4.5)
    await expect(right.locator('.workspace-meta-grid').first()).toHaveCSS('border-top-width', '0px')
    await expect(right.locator('.workspace-person-card').first()).toHaveCSS('border-radius', '10px')
  }
  expect(await geometry(page)).toEqual(before)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Inspector & LCA', exact: true }).click()
  await expect(right).toBeVisible()
  const bounds = (await right.boundingBox())!
  expect(bounds.x).toBeGreaterThanOrEqual(0)
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  expect(await right.evaluate((panel) => panel.scrollWidth <= panel.clientWidth)).toBe(true)
})

test('person-tile lab uses the tree primary color and never overwrites workspace preferences', async ({ page }) => {
  await gotoPreview4(page)
  await page.evaluate(({ storageKey, legacyStorageKey }) => {
    const settings = JSON.parse(localStorage.getItem(storageKey)!)
    settings.treeTheme.custom.accent = '#70428c'
    localStorage.setItem(storageKey, JSON.stringify(settings))
    localStorage.setItem(legacyStorageKey, JSON.stringify({ version: 1, searchQuery: 'Keep this' }))
  }, { storageKey, legacyStorageKey })
  const before = await page.evaluate(({ storageKey, legacyStorageKey }) => [
    localStorage.getItem(storageKey), localStorage.getItem(legacyStorageKey),
  ], { storageKey, legacyStorageKey })
  await page.goto('/preview4/persontile')
  await expect(page.getByRole('heading', { name: 'Person tile lab', exact: true })).toBeVisible()
  await expect(page.locator('.workspace-graph')).toHaveCount(0)
  const border = page.locator('.person-tile-lab-comparison [data-tile-primary]')
  await expect(border).toHaveAttribute('stroke', '#70428c')
  await page.getByRole('combobox', { name: 'Page theme', exact: true }).selectOption('dark')
  await expect(border).toHaveAttribute('stroke', '#70428c')
  await page.getByRole('combobox', { name: 'Tree theme', exact: true }).selectOption('Dark')
  expect(await border.evaluate((element) => getComputedStyle(element).stroke)).toBe(
    await page.locator('.person-tile-lab-swatch').evaluate((element) => getComputedStyle(element).backgroundColor),
  )
  await page.getByRole('combobox', { name: 'Tree theme', exact: true }).selectOption('Rohan')
  await expect(border).toHaveAttribute('stroke', '#785b28')
  await page.getByRole('combobox', { name: 'Specimen', exact: true }).selectOption({ label: 'Elf' })
  await page.getByRole('combobox', { name: 'Content', exact: true }).selectOption('long')
  expect(await page.evaluate(({ storageKey, legacyStorageKey }) => [
    localStorage.getItem(storageKey), localStorage.getItem(legacyStorageKey),
  ], { storageKey, legacyStorageKey })).toEqual(before)
})

test('person-tile lab maps explicit species, embeds PNGs and uses neutral fallbacks', async ({ page }) => {
  await page.goto('/preview4/persontile/')
  const card = page.locator('.person-tile-lab-comparison [data-tile-design="illustrated"]')
  const imageUrls = new Set<string>()
  for (const [index, species] of ['dwarf', 'elf', 'hobbit', 'human', 'orc', 'unknown', 'unknown', 'unknown'].entries()) {
    await page.getByRole('combobox', { name: 'Specimen', exact: true }).selectOption(String(index))
    await expect(card).toHaveAttribute('data-species-key', species)
    if (species === 'unknown') {
      await expect(card.locator('[data-species-illustration]')).toHaveCount(0)
    } else {
      const image = card.locator('[data-species-illustration]')
      await expect(image).toHaveAttribute('data-species-illustration', species)
      imageUrls.add((await image.getAttribute('href'))!)
    }
  }
  expect(await page.evaluate(async (urls) => {
    return Promise.all(urls.map((url) => new Promise<boolean>((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image.naturalWidth === 512 && image.naturalHeight === 342)
      image.onerror = () => reject(new Error('Embedded portrait did not decode'))
      image.src = url
    })))
  }, [...imageUrls])).toEqual([true, true, true, true, true])
  expect([...imageUrls].every((url) => url.startsWith('data:image/png;base64,'))).toBe(true)
  await expect(page.locator('foreignObject')).toHaveCount(0)
  await page.getByRole('combobox', { name: 'Content', exact: true }).selectOption('missing')
  await expect(card.locator('[data-tile-symbol="unknown"]')).toHaveCount(2)
  await expect(card).toContainText('Unknown')
})

test('person-tile SVG geometry follows content and typography without clipped text', async ({ page }) => {
  await page.goto('/preview4/persontile')
  const card = page.locator('.person-tile-lab-comparison [data-tile-design="illustrated"]')
  const height = async () => Number(await card.getAttribute('data-tile-height'))
  const standard = await height()
  await page.getByRole('combobox', { name: 'Content', exact: true }).selectOption('missing')
  expect(await height()).toBeLessThan(standard)
  await page.getByRole('combobox', { name: 'Content', exact: true }).selectOption('long')
  const long = await height()
  expect(long).toBeGreaterThan(standard)
  await page.getByRole('slider', { name: 'Text size', exact: true }).press('End')
  expect(await height()).toBeGreaterThan(long)
  for (const width of ['240', '440']) {
    await page.getByRole('slider', { name: 'Illustrated width', exact: true }).press(width === '240' ? 'Home' : 'End')
    const overflow = await page.locator('[data-tile-design="illustrated"]').evaluateAll((cards) => cards.flatMap((card) => {
      const width = Number(card.getAttribute('data-tile-width'))
      const height = Number(card.getAttribute('data-tile-height'))
      return [...card.querySelectorAll('text')].filter((text) => {
        const bounds = text.getBBox()
        return bounds.x < 14 || bounds.y < 12 || bounds.x + bounds.width > width - 14 || bounds.y + bounds.height > height - 14
      }).map((text) => text.textContent)
    }))
    expect(overflow).toEqual([])
  }
  await expect(page.locator('[data-tile-design="simple"]')).toHaveAttribute('data-tile-width', '176')
  await expect(page.locator('[data-tile-design="simple"]')).toHaveAttribute('data-tile-height', '64')
})

test('person-tile lab stays within a mobile viewport and remains absent from normal navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/preview4/persontile')
  await expect(page.getByRole('combobox', { name: 'Specimen', exact: true })).toBeVisible()
  await page.getByRole('slider', { name: 'Illustrated width', exact: true }).press('End')
  await page.getByRole('combobox', { name: 'Display scale', exact: true }).selectOption('1.5')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.getByRole('link', { name: 'Back to Preview4', exact: true }).click()
  await expect(page.locator('.preview4-root')).toBeVisible()
  await expect(page.locator('a[href*="persontile"]')).toHaveCount(0)
})

test('person-tile text keeps readable contrast over the actual light and dark watermark', async ({ page }) => {
  await page.goto('/preview4/persontile')
  for (const theme of ['Light', 'Dark']) {
    await page.getByRole('combobox', { name: 'Tree theme', exact: true }).selectOption(theme)
    const contrasts = await page.locator('.person-tile-lab-comparison svg').last().evaluate(async (svg: SVGSVGElement) => {
      const labels = [...svg.querySelectorAll('text')].map((text) => ({
        bounds: text.getBBox(), fill: getComputedStyle(text).fill, text: text.textContent,
      }))
      const clone = svg.cloneNode(true) as SVGSVGElement
      clone.querySelectorAll('text').forEach((text) => text.remove())
      const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' }))
      const image = new Image()
      image.src = url
      try {
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = svg.viewBox.baseVal.width
        canvas.height = svg.viewBox.baseVal.height
        const context = canvas.getContext('2d')
        if (!context) throw new Error('Cannot inspect SVG text contrast')
        context.drawImage(image, 0, 0)
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
        const luminance = (values: number[]) => values.map((value) => {
          const channel = value / 255
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
        }).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0)
        return labels.map(({ bounds, fill, text }) => {
          context.fillStyle = fill
          context.fillRect(0, 0, 1, 1)
          const foreground = luminance([...context.getImageData(0, 0, 1, 1).data].slice(0, 3))
          let contrast = Infinity
          for (let y = Math.floor(bounds.y); y < Math.ceil(bounds.y + bounds.height); y += 1) {
            for (let x = Math.floor(bounds.x); x < Math.ceil(bounds.x + bounds.width); x += 1) {
              const index = (y * canvas.width + x) * 4
              const background = luminance([pixels[index], pixels[index + 1], pixels[index + 2]])
              contrast = Math.min(contrast, (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05))
            }
          }
          return { text, contrast }
        })
      } finally {
        URL.revokeObjectURL(url)
      }
    })
    expect(contrasts.filter((label) => label.contrast < 4.5)).toEqual([])
  }
})

test('route dispatcher keeps the legacy start and preview surfaces working', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Deterministic graph MVP', exact: true })).toBeVisible()
  await page.goto('/preview')
  await expect(page.getByRole('heading', { name: 'Preview Redesign', exact: true })).toBeVisible()
})

async function gotoPreview4(page: Page) {
  await page.goto('/preview4')
  await expect(page.locator('svg.workspace-graph g[data-person-id]').first()).toBeVisible()
}

async function appearance(page: Page, scope: Scope) {
  const name = scope === 'page' ? 'Page appearance' : 'Tree appearance'
  await page.getByRole('button', { name, exact: true }).click()
  const dialog = page.getByRole('dialog', { name, exact: true })
  await expect(dialog).toBeVisible()
  return dialog
}

async function setMode(page: Page, scope: Scope, mode: 'Light' | 'Dark') {
  const dialog = await appearance(page, scope)
  await dialog.getByRole('button', { name: mode, exact: true }).click()
  await dialog.getByRole('button', { name: `Close ${scope} appearance`, exact: true }).click()
}

async function colors(page: Page, selector: string) {
  return page.locator(selector).evaluate((element) => {
    const style = getComputedStyle(element)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Cannot measure theme contrast')
    const rgb = (color: string) => {
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
      return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
    }
    const luminance = (values: number[]) => {
      const linear = values.map((value) => {
        const channel = value / 255
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
      })
      return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722
    }
    const foreground = rgb(style.color)
    const background = rgb(style.backgroundColor)
    const a = luminance(foreground)
    const b = luminance(background)
    return {
      foreground,
      background,
      contrast: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
      font: style.fontFamily,
    }
  })
}

async function geometry(page: Page) {
  return page.locator('g[data-person-id]').evaluateAll((nodes) => nodes.map((node) => {
    const rect = node.querySelector('rect[rx="18"]')
    return [node.getAttribute('data-person-id'), ...['x', 'y', 'width', 'height'].map((key) => rect?.getAttribute(key))]
  }))
}

async function setTileDesign(page: Page, design: 'Simple' | 'Illustrated (R3C)') {
  await page.getByRole('button', { name: 'Tools & diagnostics', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Tools & diagnostics', exact: true })
  await dialog.getByRole('combobox', { name: 'Person tile design', exact: true }).click()
  await page.getByRole('option', { name: design, exact: true }).click()
  await dialog.getByRole('button', { name: 'Close tools & diagnostics', exact: true }).click()
  if (design === 'Illustrated (R3C)') {
    await expect.poll(async () => page.locator('g[data-person-id] [data-tile-design="illustrated"]').count())
      .toBe(await page.locator('g[data-person-id]').count())
  } else await expect(page.locator('.workspace-graph [data-tile-design="illustrated"]')).toHaveCount(0)
}

async function illustratedGeometry(page: Page) {
  return page.locator('.workspace-graph [data-person-id], .workspace-graph [data-projection-context]').evaluateAll((groups) => groups.map((group) => {
    const card = group.querySelector('[data-tile-design="illustrated"]')
    if (!card) throw new Error('Illustrated geometry requires every real/projection card')
    const positioned = group.hasAttribute('data-projection-context') ? group : group.querySelector('g[transform]')!
    const matrix = (positioned as SVGGElement).transform.baseVal.consolidate()!.matrix
    return {
      id: group.getAttribute('data-person-id') ?? group.getAttribute('data-projection-context')!,
      projection: group.hasAttribute('data-projection-context'),
      x: matrix.e, y: matrix.f,
      width: Number(card.getAttribute('data-tile-width')),
      height: Number(card.getAttribute('data-tile-height')),
    }
  }))
}

test('Illustrated tiles use the first house colour and preserve it on projections', async ({ page }) => {
  await gotoPreview4(page)
  await setTileDesign(page, 'Illustrated (R3C)')
  const elros = page.locator('[data-person-id="8cf5f5c9-3d67-4311-8d85-a9a9ff76ef11"] [data-tile-background]')
  await expect(elros).toBeAttached()
  const fills = new Set<string>()
  for (const theme of ['Light', 'Dark'] as const) {
    await setMode(page, 'tree', theme)
    const { actual, expected } = await elros.evaluate((rect) => {
      const probe = rect.cloneNode() as SVGRectElement
      probe.setAttribute('fill', 'color-mix(in srgb, #E5AD20 38%, var(--workspace-tree-node-fill))')
      rect.after(probe)
      const expected = getComputedStyle(probe).fill
      probe.remove()
      return { actual: getComputedStyle(rect).fill, expected }
    })
    expect(actual).toBe(expected)
    fills.add(actual)
    const pairs = await page.locator('[data-projection-context]').evaluateAll((nodes) => nodes.map((node) => {
      const id = node.getAttribute('data-projection-context')!.split(':').at(-1)
      const original = document.querySelector(`[data-person-id="${id}"] [data-tile-background]`)!
      return [getComputedStyle(original).fill, getComputedStyle(node.querySelector('[data-tile-background]')!).fill]
    }))
    expect(pairs.length).toBeGreaterThan(0)
    for (const [original, projection] of pairs) expect(projection).toBe(original)
  }
  expect(fills.size).toBe(2)
})

test('Illustrated house banners showcase distinct emblems without covering cards', async ({ page }) => {
  await gotoPreview4(page)
  const banners = page.locator('.workspace-graph [data-house-banner]')
  await expect(banners).toHaveCount(0)
  await setTileDesign(page, 'Illustrated (R3C)')
  await expect(banners).toHaveCount(18)
  const motifs = await banners.evaluateAll((groups) => groups.map((group) => {
    const emblem = group.querySelector<SVGPathElement>('path[fill-rule="evenodd"]')!
    return { shape: group.getAttribute('data-shape'), path: emblem.getAttribute('d'), length: emblem.getTotalLength() }
  }))
  expect(new Set(motifs.map((m) => m.shape)).size).toBe(13)
  expect(new Set(motifs.map((m) => m.path)).size).toBe(motifs.length)
  expect(motifs.every((m) => m.length > 0)).toBe(true)
  const cards = await illustratedGeometry(page)
  const problems = await banners.evaluateAll((groups, cards) => groups.flatMap((group) => {
    const banner = group.getBoundingClientRect()
    const label = group.querySelector('text')!.getBoundingClientRect()
    const { e: x, f: y } = (group as SVGGElement).transform.baseVal.consolidate()!.matrix
    const { width, height } = (group as SVGGElement).getBBox()
    const overlaps = cards.some((c) => x < c.x + c.width && x + width > c.x && y < c.y + c.height && y + height > c.y)
    return height < 3 * 76 || height > 4 * 76 || overlaps || label.left < banner.left || label.right > banner.right ? [group.textContent] : []
  }), cards)
  expect(problems).toEqual([])
  await setTileDesign(page, 'Simple')
  await expect(banners).toHaveCount(0)
})

test('integrated Illustrated design persists, restricts other modes and restores Simple exactly', async ({ page }) => {
  await gotoPreview4(page)
  const baseline = await geometry(page)
  await page.evaluate((key) => localStorage.setItem(key, 'unchanged-preview3'), legacyStorageKey)
  await setTileDesign(page, 'Illustrated (R3C)')
  await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).personTileDesign, storageKey)).toBe('illustrated')
  await page.reload()
  await expect(page.locator('g[data-person-id] [data-tile-design="illustrated"]').first()).toBeVisible()
  await page.getByRole('button', { name: 'Tools & diagnostics', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Tools & diagnostics', exact: true })
  await dialog.getByRole('combobox', { name: 'Tree layout mode', exact: true }).click()
  await page.getByRole('option', { name: 'Mode R3B', exact: true }).click()
  await expect(dialog).toContainText('This layout uses Simple tiles')
  await expect(page.locator('.workspace-graph [data-tile-design="illustrated"]')).toHaveCount(0)
  await dialog.getByRole('combobox', { name: 'Person tile design', exact: true }).click()
  await expect(page.getByRole('option', { name: 'Illustrated (R3C)', exact: true })).toHaveAttribute('data-disabled', '')
  await page.keyboard.press('Escape')
  await dialog.getByRole('combobox', { name: 'Tree layout mode', exact: true }).click()
  await page.getByRole('option', { name: 'Mode R3C', exact: true }).click()
  await dialog.getByRole('button', { name: 'Close tools & diagnostics', exact: true }).click()
  await expect(page.locator('g[data-person-id] [data-tile-design="illustrated"]').first()).toBeVisible()
  await setTileDesign(page, 'Simple')
  expect(await geometry(page)).toEqual(baseline)
  await setTileDesign(page, 'Illustrated (R3C)')
  await page.getByRole('button', { name: 'Tools & diagnostics', exact: true }).click()
  page.once('dialog', (confirmation) => confirmation.accept())
  await dialog.getByRole('button', { name: 'Reset settings', exact: true }).click()
  await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).personTileDesign, storageKey)).toBe('simple')
  await expect(page.locator('.workspace-graph [data-tile-design="illustrated"]')).toHaveCount(0)
  expect(await page.evaluate((key) => localStorage.getItem(key), legacyStorageKey)).toBe('unchanged-preview3')
})

test('integrated Illustrated cards and projections do not overlap and remain reachable after off-centre zoom', async ({ page }) => {
  await gotoPreview4(page)
  const ids = await page.locator('g[data-person-id]').evaluateAll((groups) => Object.fromEntries(
    groups.map((group) => [group.querySelector('text.workspace-svg-name')?.textContent, group.getAttribute('data-person-id')]),
  ))
  await setTileDesign(page, 'Illustrated (R3C)')
  const nodes = await illustratedGeometry(page)
  for (const [partner, host, parent, hostParent] of [
    ['Gilraen', 'Arathorn II', 'Dírhael', 'Arador'],
    ['Nerdanel', 'Fëanor', 'Mahtan', 'Finwë'],
  ]) {
    const [a, b, c, d] = [partner, host, parent, hostParent].map((name) => {
      const node = nodes.find((entry) => !entry.projection && entry.id === ids[name])
      if (!node) throw new Error(`Missing Illustrated card: ${name}`)
      return node
    })
    expect(a.y).toBe(b.y)
    expect(c.y).toBe(d.y)
    expect(c.y + c.height).toBeLessThan(a.y)
    expect(nodes.some((node) => node.projection && (node.id.endsWith(`:${a.id}`) || node.id.endsWith(`:${b.id}`)))).toBe(false)
  }
  for (const name of ['Galdor', 'Hareth', 'Glóredhel', 'Haldir']) {
    expect(nodes.some((node) => node.projection && node.id.endsWith(`:${ids[name]}`))).toBe(true)
  }
  expect(new Set(nodes.filter((node) => !node.projection).map((node) => node.height)).size).toBeGreaterThan(1)
  expect(nodes.every((node) => node.width === 320)).toBe(true)
  const overlaps = nodes.flatMap((node, index) => nodes.slice(index + 1).filter((other) => (
    node.x < other.x + other.width - 0.5 && node.x + node.width > other.x + 0.5
    && node.y < other.y + other.height - 0.5 && node.y + node.height > other.y + 0.5
  )).map((other) => [node.id, other.id]))
  expect(overlaps).toEqual([])
  await setMode(page, 'tree', 'Dark')
  expect(await illustratedGeometry(page)).toEqual(nodes)
  await page.getByRole('button', { name: 'Fit tree', exact: true }).click()
  const graph = page.locator('.workspace-graph')
  const viewport = (await graph.boundingBox())!
  await page.mouse.move(viewport.x + viewport.width * 0.8, viewport.y + viewport.height * 0.3)
  await page.mouse.wheel(0, -600)
  await page.getByRole('button', { name: 'Zoom out', exact: true }).click({ clickCount: 8 })
  const [x, y, width, height] = (await graph.getAttribute('viewBox'))!.split(' ').map(Number)
  expect(nodes.every((node) => node.x >= x - 1 && node.y >= y - 1 && node.x + node.width <= x + width + 1 && node.y + node.height <= y + height + 1)).toBe(true)
  expect(await illustratedGeometry(page)).toEqual(nodes)
})

test('integrated Illustrated selection, spouse continuation and font rebuild keep real card dimensions', async ({ page }) => {
  await gotoPreview4(page)
  await setTileDesign(page, 'Illustrated (R3C)')
  await page.getByRole('button', { name: 'Find & filter', exact: true }).click()
  await page.getByRole('textbox', { name: 'Search people' }).fill('Elrond')
  await page.locator('.workspace-result-main').filter({ has: page.locator('strong', { hasText: /^Elrond$/ }) }).click()
  const person = page.locator('g[data-person-id]').filter({ has: page.locator('text', { hasText: /^Elrond$/ }) })
  await person.focus()
  await person.press('Enter')
  await expect(person).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.workspace-primary-panel-right .workspace-person-name')).toHaveText('Elrond')
  const before = await illustratedGeometry(page)
  const appearanceDialog = await appearance(page, 'tree')
  await appearanceDialog.getByRole('combobox', { name: 'tree heading font', exact: true }).click()
  await page.getByRole('option', { name: 'Iowan Old Style', exact: true }).click()
  await appearanceDialog.getByRole('button', { name: 'Close tree appearance', exact: true }).click()
  await expect.poll(async () => JSON.stringify(await illustratedGeometry(page))).not.toBe(JSON.stringify(before))
  const validSizes = await page.locator('g[data-person-id] [data-tile-design]').evaluateAll((cards) => cards.every((card) => (
    Number(card.getAttribute('data-tile-width')) === 320 && Number(card.getAttribute('data-tile-height')) >= 180
  )))
  expect(validSizes).toBe(true)
  const projection = page.locator('g[data-projection-context]').first()
  const companionId = await projection.getAttribute('data-projection-companion-id')
  await projection.focus()
  await projection.press('Enter')
  await expect(page.locator(`g[data-person-id="${companionId}"]`)).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('heading', { name: 'Preview4 could not start', exact: true })).toHaveCount(0)
})

test('integrated Illustrated PNG export includes the species illustration and SVG symbols', async ({ page }) => {
  await gotoPreview4(page)
  await setTileDesign(page, 'Illustrated (R3C)')
  await page.getByRole('button', { name: 'Find & filter', exact: true }).click()
  await page.getByRole('textbox', { name: 'Search people' }).fill('Galadriel')
  await page.locator('.workspace-result-main').filter({ has: page.locator('strong', { hasText: /^Galadriel$/ }) }).click()
  const regions = await page.locator('g[data-person-id]').filter({ has: page.locator('text', { hasText: /^Galadriel$/ }) }).evaluate((group) => {
    const svg = group.closest('svg')!
    const card = group.querySelector('[data-tile-design="illustrated"]')!
    const viewport = svg.getBoundingClientRect()
    const relative = (element: Element) => {
      const bounds = element.getBoundingClientRect()
      return { x: (bounds.x - viewport.x) / viewport.width, y: (bounds.y - viewport.y) / viewport.height, width: bounds.width / viewport.width, height: bounds.height / viewport.height }
    }
    const bounds = relative(card)
    return {
      portrait: { x: bounds.x + bounds.width * 0.83, y: bounds.y + bounds.height * 0.55, width: bounds.width * 0.12, height: bounds.height * 0.3 },
      symbol: relative(card.querySelector('[data-tile-symbol="birth"]')!),
    }
  })
  await page.evaluate(() => {
    const createObjectURL = URL.createObjectURL
    URL.createObjectURL = (blob) => {
      if (blob instanceof Blob && blob.type.startsWith('image/svg+xml')) {
        void blob.text().then((svg) => {
          document.documentElement.dataset.exportedViewBox = svg.match(/viewBox="([^"]+)"/)?.[1]
          document.documentElement.dataset.embeddedPngCount = String(svg.match(/data:image\/png;base64,/g)?.length ?? 0)
        })
      }
      return createObjectURL(blob)
    }
  })
  await page.getByRole('button', { name: 'More tree actions', exact: true }).click()
  const pngReady = page.waitForEvent('download')
  await page.getByRole('menuitem', { name: 'Export PNG - current view', exact: true }).click()
  const png = await pngReady
  const bytes = await readFile((await png.path())!)
  expect(bytes.readUInt32BE(16)).toBeGreaterThan(1000)
  const pixelsInRegions = await page.evaluate(async ({ data, regions }) => {
    const url = URL.createObjectURL(new Blob([new Uint8Array(data)], { type: 'image/png' }))
    const image = new Image()
    image.src = url
    try {
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Cannot inspect exported PNG')
      context.drawImage(image, 0, 0)
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
      const counts = { portrait: 0, symbol: 0 }
      for (const key of ['portrait', 'symbol'] as const) {
        const region = regions[key]
        for (let y = Math.max(0, Math.floor(region.y * canvas.height)); y < Math.min(canvas.height, (region.y + region.height) * canvas.height); y += 1) {
          for (let x = Math.max(0, Math.floor(region.x * canvas.width)); x < Math.min(canvas.width, (region.x + region.width) * canvas.width); x += 1) {
            const index = (y * canvas.width + x) * 4
            const present = key === 'portrait'
              ? pixels[index] > pixels[index + 2] + 8 && pixels[index] > pixels[index + 1] + 2
              : pixels[index] < 150 && pixels[index + 1] < 150 && pixels[index + 2] < 150
            if (present && pixels[index + 3] === 255) counts[key] += 1
          }
        }
      }
      return counts
    } finally {
      URL.revokeObjectURL(url)
    }
  }, { data: [...bytes], regions })
  expect(pixelsInRegions.portrait).toBeGreaterThan(100)
  expect(pixelsInRegions.symbol).toBeGreaterThan(10)
  const embeddedImages = await page.evaluate(() => Number(document.documentElement.dataset.embeddedPngCount))
  expect(embeddedImages).toBeGreaterThan(4)
  expect(embeddedImages).toBeLessThanOrEqual(10)
  await page.getByRole('button', { name: 'More tree actions', exact: true }).click()
  const allReady = page.waitForEvent('download')
  await page.getByRole('menuitem', { name: 'Export PNG - all filtered', exact: true }).click()
  const all = await allReady
  const allBytes = await readFile((await all.path())!)
  expect(Math.max(allBytes.readUInt32BE(16), allBytes.readUInt32BE(20))).toBe(6400)
  const [x, y, width, height] = (await page.evaluate(() => document.documentElement.dataset.exportedViewBox!)).split(' ').map(Number)
  const nodes = await illustratedGeometry(page)
  expect(nodes.every((node) => node.x >= x && node.y >= y && node.x + node.width <= x + width && node.y + node.height <= y + height)).toBe(true)
  await expect(page.locator('.workspace-export-error')).toHaveCount(0)
})

test('rapid design changes settle on complete Illustrated cards and restore Simple geometry', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await gotoPreview4(page)
  const baseline = await geometry(page)
  await page.getByRole('button', { name: 'Tools & diagnostics', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Tools & diagnostics', exact: true })
  for (const design of ['Illustrated (R3C)', 'Simple', 'Illustrated (R3C)', 'Simple', 'Illustrated (R3C)']) {
    await dialog.getByRole('combobox', { name: 'Person tile design', exact: true }).click()
    await page.getByRole('option', { name: design, exact: true }).click()
  }
  await dialog.getByRole('button', { name: 'Close tools & diagnostics', exact: true }).click()
  await expect(page.locator('g[data-person-id] [data-tile-design="illustrated"]')).toHaveCount(baseline.length)
  const nodes = await illustratedGeometry(page)
  expect(nodes.every((node) => node.width === 320 && node.height >= 180)).toBe(true)
  await setTileDesign(page, 'Simple')
  await expect.poll(() => geometry(page)).toEqual(baseline)
  expect(errors).toEqual([])
  await expect(page.getByRole('heading', { name: 'Preview4 could not start', exact: true })).toHaveCount(0)
})

test('a large Illustrated tree renders within budget and keeps long cards usable on mobile', async ({ page }) => {
  test.setTimeout(90_000)
  const count = 1023
  const persons: Person[] = Array.from({ length: count }, (_, index) => ({
    id: `final-person-${index}`,
    name: index === 0 ? `Oversized fixture root ${'with an exceptionally long name '.repeat(12)}` : `Fixture person ${index}`,
    species: ['Elf', 'Dwarf', 'Man', 'Hobbit', 'Orc', 'Maia'][index % 6],
    gender: index % 2 === 0 ? 'male' : 'female',
    birth: null,
    death: null,
    metadata: { description: index % 32 === 0 ? 'Long descriptive content to exercise measured wrapping. '.repeat(20) : '' },
  }))
  const relations: Relation[] = persons.slice(1).map((person, index) => ({
    id: `final-relation-${index}`,
    type: 'biological_parent',
    from: persons[Math.floor(index / 2)].id,
    to: person.id,
  }))
  const fixture = new Map<string, unknown>([
    ['scenario-manifest.json', { scenarios: [] }],
    ['house-definitions.json', { version: 1, houses: [] }],
    ['persons/index.json', { items: persons.map((_, index) => `person-${index}.json`) }],
    ['relations/index.json', { items: relations.map((_, index) => `relation-${index}.json`) }],
    ['events/index.json', { items: [] }],
  ])
  persons.forEach((person, index) => fixture.set(`persons/person-${index}.json`, person))
  relations.forEach((relation, index) => fixture.set(`relations/relation-${index}.json`, relation))
  await page.route('**/datasets/demo/**', async (route) => {
    const path = new URL(route.request().url()).pathname.split('/datasets/demo/')[1]
    const payload = fixture.get(path)
    if (payload === undefined) throw new Error(`Unexpected stress-fixture request: ${path}`)
    await route.fulfill({ contentType: 'application/json', body: JSON.stringify(payload) })
  })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/preview4')
  await expect(page.locator('g[data-person-id]')).toHaveCount(count, { timeout: 30_000 })
  const start = Date.now()
  await setTileDesign(page, 'Illustrated (R3C)')
  await expect(page.locator('g[data-person-id] [data-tile-design="illustrated"]')).toHaveCount(count)
  const illustratedMilliseconds = Date.now() - start
  expect(illustratedMilliseconds).toBeLessThan(15_000)
  console.info(`Illustrated stress fixture: ${count} people, ${relations.length} relations, design ready in ${illustratedMilliseconds} ms`)
  const nodes = await illustratedGeometry(page)
  expect(nodes.every((node) => Number.isFinite(node.x) && Number.isFinite(node.y) && node.width === 320 && node.height >= 180)).toBe(true)
  expect(new Set(nodes.map((node) => node.height)).size).toBeGreaterThan(1)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Find & filter', exact: true }).click()
  await page.getByRole('textbox', { name: 'Search people' }).fill('Oversized fixture root')
  await page.locator('.workspace-result-main').filter({ has: page.locator('strong', { hasText: /^Oversized fixture root/ }) }).click()
  const card = page.locator('[data-person-id="final-person-0"] [data-tile-design="illustrated"]')
  const overflow = await card.evaluate((card) => {
    const width = Number(card.getAttribute('data-tile-width'))
    const height = Number(card.getAttribute('data-tile-height'))
    return [...card.querySelectorAll('text')].filter((text) => {
      const bounds = text.getBBox()
      return bounds.x < 14 || bounds.y < 12 || bounds.x + bounds.width > width - 14 || bounds.y + bounds.height > height - 14
    }).map((text) => text.textContent)
  })
  expect(overflow).toEqual([])
  const viewport = (await page.locator('.workspace-graph').boundingBox())!
  const bounds = (await card.boundingBox())!
  expect(bounds.y).toBeGreaterThanOrEqual(viewport.y)
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(viewport.y + viewport.height)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  expect(errors).toEqual([])
  await expect(page.getByRole('heading', { name: 'Preview4 could not start', exact: true })).toHaveCount(0)
})

test('isolates preferences and leaves Preview3 as the existing comparison surface', async ({ page }) => {
  const legacy = JSON.stringify({ version: 1, treeMode: 'modeR3B', searchQuery: 'Elrond' })
  await page.goto('/preview4')
  await page.evaluate(({ key, value }) => localStorage.setItem(key, value), { key: legacyStorageKey, value: legacy })
  await expect(page.locator('.preview4-root')).toBeVisible()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(page.locator('.workspace-legend')).toHaveClass(/minimized/)
  await page.getByRole('button', { name: 'Find & filter', exact: true }).click()
  await page.getByRole('textbox', { name: 'Search people' }).fill('Elros')
  await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).searchQuery, storageKey)).toBe('Elros')
  expect(await page.evaluate((key) => localStorage.getItem(key), legacyStorageKey)).toBe(legacy)
  await page.goto('/preview3')
  await expect(page.locator('.workspace-mode-summary strong')).toContainText('R3B')
  await expect(page.locator('.preview4-root')).toHaveCount(0)
  await expect(page.getByPlaceholder('Search by name, house, species, era...')).toHaveValue('Elrond')
})

test('keeps all four page/tree light-dark combinations readable without changing tree geometry', async ({ page }) => {
  await gotoPreview4(page)
  const before = await geometry(page)
  for (const pageMode of ['Light', 'Dark'] as const) {
    await setMode(page, 'page', pageMode)
    const header = await colors(page, '.preview4-header')
    expect(header.contrast).toBeGreaterThanOrEqual(4.5)
    for (const treeMode of ['Light', 'Dark'] as const) {
      await setMode(page, 'tree', treeMode)
      const toolbar = await colors(page, '.preview4-toolbar')
      expect(toolbar.contrast).toBeGreaterThanOrEqual(4.5)
      expect(await colors(page, '.preview4-header')).toEqual(header)
      if (pageMode !== treeMode) expect(toolbar.foreground).not.toEqual(header.foreground)
    }
  }
  expect(await geometry(page)).toEqual(before)
  await page.reload()
  await expect(page.locator('.preview4-root')).toBeVisible()
  const dialog = await appearance(page, 'tree')
  await expect(dialog.getByRole('button', { name: 'Dark', exact: true })).toHaveAttribute('aria-pressed', 'true')
})

test('shares the same R3C scene but keeps each surface camera and preferences independent', async ({ page, context }) => {
  await gotoPreview4(page)
  await page.evaluate(({ storageKey, legacyStorageKey }) => {
    const settings = JSON.stringify({ version: 1, treeMode: 'modeR3C' })
    localStorage.setItem(storageKey, settings)
    localStorage.setItem(legacyStorageKey, settings)
  }, { storageKey, legacyStorageKey })
  await page.reload()
  await expect(page.locator('svg.workspace-graph g[data-person-id]').first()).toBeVisible()
  const legacy = await context.newPage()
  await legacy.goto('/preview3')
  await expect(legacy.locator('svg.workspace-graph g[data-person-id]').first()).toBeVisible()
  expect(await geometry(page)).toEqual(await geometry(legacy))

  await page.getByRole('button', { name: 'Fit tree', exact: true }).click()
  await legacy.getByRole('button', { name: 'Reset View', exact: true }).click()
  const camera = async (surface: Page) => (await surface.locator('.workspace-graph').getAttribute('viewBox'))!.split(/\s+/).map(Number)
  const initial = await camera(page)
  expect(await camera(legacy)).toEqual(initial)
  expect(initial[2]).toBeGreaterThan(5000)
  for (const surface of [page, legacy]) {
    const box = (await surface.locator('.workspace-graph').boundingBox())!
    await surface.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await surface.mouse.wheel(0, -100)
    await expect.poll(async () => (await camera(surface))[2]).toBeLessThan(initial[2])
  }
  const modernCamera = await camera(page)
  expect(modernCamera[2]).toBeCloseTo(initial[2] * 0.92, 5)
  expect((await camera(legacy))[2]).toBeLessThanOrEqual(5000)
  expect(await camera(page)).toEqual(modernCamera)

  const legacyPreferences = await legacy.evaluate((key) => localStorage.getItem(key), legacyStorageKey)
  await setMode(page, 'tree', 'Dark')
  expect(await legacy.evaluate((key) => localStorage.getItem(key), legacyStorageKey)).toBe(legacyPreferences)
  expect(await camera(page)).toEqual(modernCamera)
  await legacy.close()
})

test('carries the tree theme through native-dialog portals and the atmospheric demo', async ({ page }) => {
  await gotoPreview4(page)
  await setMode(page, 'page', 'Dark')
  const header = await colors(page, '.preview4-header')
  const before = await geometry(page)
  const dialog = await appearance(page, 'tree')
  await dialog.getByRole('combobox', { name: 'tree palette', exact: true }).click()
  const list = page.getByRole('listbox')
  await expect(list).toBeVisible()
  await expect(list).toHaveAttribute('data-ui-scope', 'tree')
  expect(await list.evaluate((element) => !!element.closest('dialog[open]'))).toBe(true)
  expect((await colors(page, '[role="listbox"]')).contrast).toBeGreaterThanOrEqual(4.5)
  await page.getByRole('option', { name: 'Mirkwood', exact: true }).click()
  await expect(dialog.getByRole('button', { name: 'Thematic', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await dialog.getByRole('button', { name: /Visit the archives/ }).click()
  await dialog.getByRole('button', { name: 'Close tree appearance', exact: true }).click()
  await expect(page.locator('.tree-workspace')).toHaveAttribute('data-atmospheric', 'true')
  await expect(page.locator('.preview4-root')).not.toHaveAttribute('data-atmospheric', 'true')
  expect((await colors(page, '.preview4-toolbar')).contrast).toBeGreaterThanOrEqual(4.5)
  expect(await colors(page, '.preview4-header')).toEqual(header)
  expect(await geometry(page)).toEqual(before)
  await page.reload()
  await expect(page.locator('.tree-workspace')).toHaveAttribute('data-atmospheric', 'true')
})

test('edits independent typography and custom colors, including portal typography', async ({ page }) => {
  await gotoPreview4(page)
  const tree = await colors(page, '.preview4-toolbar')
  let dialog = await appearance(page, 'page')
  await dialog.getByRole('combobox', { name: 'page body font', exact: true }).click()
  await page.getByRole('option', { name: 'Iowan Old Style', exact: true }).click()
  await dialog.getByLabel('Background', { exact: true }).fill('#e0e8ef')
  await dialog.getByRole('button', { name: 'Close page appearance', exact: true }).click()
  expect((await colors(page, '.preview4-header')).font).toContain('Iowan Old Style')
  expect(await colors(page, '.preview4-toolbar')).toEqual(tree)
  const header = await colors(page, '.preview4-header')
  dialog = await appearance(page, 'tree')
  await dialog.getByRole('combobox', { name: 'tree body font', exact: true }).click()
  expect((await colors(page, '[role="listbox"]')).font).toBe(tree.font)
  await page.getByRole('option', { name: 'Source Sans 3', exact: true }).click()
  await dialog.getByLabel('Text', { exact: true }).fill('#243850')
  await dialog.getByRole('button', { name: 'Close tree appearance', exact: true }).click()
  expect((await colors(page, '.preview4-toolbar')).font).toContain('Source Sans 3')
  expect(await colors(page, '.preview4-header')).toEqual(header)
  await page.reload()
  await expect(page.locator('.tree-workspace')).toBeVisible()
  expect((await colors(page, '.preview4-header')).font).toContain('Iowan Old Style')
  expect((await colors(page, '.preview4-toolbar')).font).toContain('Source Sans 3')
})

test('supports keyboard A/B selection and closing appearance without clearing selection', async ({ page }) => {
  await gotoPreview4(page)
  const elrond = page.locator('g[data-person-id]').filter({ has: page.locator('text', { hasText: /^Elrond$/ }) })
  const elros = page.locator('g[data-person-id]').filter({ has: page.locator('text', { hasText: /^Elros$/ }) })
  await elrond.focus()
  await elrond.press('Enter')
  await expect(elrond).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.workspace-primary-panel-right')).toBeVisible()
  await elros.focus()
  await elros.press('Shift+Enter')
  await expect(elros).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.workspace-lca-state')).toHaveText('Connected')
  await appearance(page, 'tree')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(elrond).toHaveAttribute('aria-pressed', 'true')
  await expect(elros).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: 'Tree appearance', exact: true })).toBeFocused()
  await page.keyboard.press('f')
  await expect(page.getByRole('textbox', { name: 'Search people' })).toBeFocused()
  await page.getByRole('textbox', { name: 'Search people' }).fill('fin')
  await expect(page.getByRole('textbox', { name: 'Search people' })).toHaveValue('fin')
})

test('reserves docked panel space, supports zoom and restores the canvas in focus mode', async ({ page }) => {
  await gotoPreview4(page)
  await page.getByRole('button', { name: 'Find & filter', exact: true }).click()
  await page.getByRole('button', { name: 'Inspector & LCA', exact: true }).click()
  const left = await page.locator('.workspace-primary-panel-left').boundingBox()
  const right = await page.locator('.workspace-primary-panel-right').boundingBox()
  const graph = await page.locator('.workspace-graph').boundingBox()
  expect(graph!.x).toBeGreaterThanOrEqual(left!.x + left!.width - 1)
  expect(graph!.x + graph!.width).toBeLessThanOrEqual(right!.x + 1)
  const legend = await page.locator('.workspace-legend').boundingBox()
  expect(legend!.x + legend!.width).toBeLessThanOrEqual(right!.x)
  const before = await page.locator('.workspace-graph').getAttribute('viewBox')
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click()
  await expect(page.locator('.workspace-graph')).not.toHaveAttribute('viewBox', before!)
  await page.getByRole('button', { name: 'More tree actions', exact: true }).click()
  await page.getByRole('menuitemcheckbox', { name: 'Focus mode', exact: true }).click()
  await expect(page.locator('.workspace-primary-panel')).toHaveCount(0)
  const focusedGraph = await page.locator('.workspace-graph').boundingBox()
  const workspace = await page.locator('.tree-workspace').boundingBox()
  expect(focusedGraph!.width / workspace!.width).toBeGreaterThan(0.98)
  await page.getByRole('button', { name: 'Inspector & LCA', exact: true }).click()
  await expect(page.locator('.workspace-primary-panel-right')).toBeVisible()
})

test('A/B highlights both child branches and follows the projected parent without lighting siblings', async ({ page }) => {
  await gotoPreview4(page)
  const person = (name: string) => page.locator(`g[data-person-id][aria-label="${name}"]`)
  const lines = page.locator('.workspace-graph line[stroke="var(--workspace-tree-accent)"]')
  const highlightedChildren = async () => lines.evaluateAll((segments) => {
    const cards = document.querySelectorAll<SVGGElement>('g[data-person-id]')
    return [...cards].filter((card) => {
      const rect = card.querySelector<SVGRectElement>('rect[fill="var(--workspace-tree-node-fill)"]')!
      const x = rect.x.baseVal.value + rect.width.baseVal.value / 2
      const y = rect.y.baseVal.value
      return segments.some((line) => Math.abs(Number(line.getAttribute('x2')) - x) < 0.1 &&
        Number(line.getAttribute('y2')) === y && Number(getComputedStyle(line).strokeOpacity) > 0.8)
    }).map((card) => card.getAttribute('aria-label')).sort()
  })
  await person('Elrond').press('Enter')
  await person('Elros').press('Shift+Enter')
  await expect.poll(highlightedChildren).toEqual(['Elrond', 'Elros'])
  await person('Arwen').press('Shift+Enter')
  await person('Elwing').press('Enter')
  await expect.poll(highlightedChildren).toEqual(['Arwen', 'Elrond'])
  await expect(lines.and(page.locator('[stroke-dasharray]')).first()).toBeAttached()
  await page.getByRole('button', { name: 'Find & filter', exact: true }).click()
  await page.getByRole('textbox', { name: 'Search people' }).fill('Arwen')
  await expect.poll(highlightedChildren).toEqual(['Arwen', 'Elrond'])
})

test('keeps the A/B path readable from full tree to close-up in both themes', async ({ page }) => {
  await gotoPreview4(page)
  const graph = page.locator('.workspace-graph')
  const measure = () => graph.evaluate((svg) => {
    const scale = (svg as SVGSVGElement).getScreenCTM()!.a
    const style = (selector: string) => getComputedStyle(svg.querySelector(selector)!)
    const width = (selector: string) => parseFloat(style(selector).strokeWidth) * scale
    const path = 'line[stroke="var(--workspace-tree-accent)"]'
    const dash = style(`${path}[stroke-dasharray]`).strokeDasharray.split(',').map((n) => parseFloat(n) * scale)
    return {
      scale, dash, path: width(path),
      eternal: width('path[data-eternal-role="created"]'),
      visibleLabels: [...svg.querySelectorAll('text')].filter((text) => getComputedStyle(text).visibility === 'visible').length,
      family: width('line[stroke="var(--workspace-tree-edge)"]:not([data-served]):not([data-teacher])'),
      secondary: width('line[data-served]'),
      selection: width('g[aria-pressed="true"][data-person-id] rect[fill="var(--workspace-tree-node-fill)"]'),
    }
  })
  await graph.getByRole('button', { name: 'Elwing', exact: true }).press('Enter')
  await graph.getByRole('button', { name: 'Arwen', exact: true }).press('Shift+Enter')
  for (const theme of ['Light', 'Dark'] as const) {
    await setMode(page, 'tree', theme)
    await page.getByRole('button', { name: 'Fit tree', exact: true }).click()
    const far = await measure()
    const zoomLevel = page.getByLabel('Zoom level', { exact: true })
    await expect(zoomLevel).toHaveText(`${(far.scale * 100).toFixed(1)}%`)
    expect(far.path).toBeCloseTo(3.5, 2)
    expect(far.family).toBeCloseTo(1.5, 2)
    expect(far.secondary).toBeCloseTo(1, 2)
    expect(far.visibleLabels).toBe(0)
    expect(far.selection).toBeGreaterThan(1)
    expect(far.dash.length).toBe(2)
    expect(Math.min(...far.dash)).toBeGreaterThan(2)
    const zoom = page.getByRole('button', { name: 'Zoom in', exact: true })
    const steps = Math.round(Math.log(1 / far.scale) / Math.log(1.25))
    const labelSteps = Math.ceil(Math.log(0.1 / far.scale) / Math.log(1.25))
    await zoom.click({ clickCount: labelSteps - 1 })
    expect((await measure()).visibleLabels).toBe(0)
    await zoom.click()
    const labelled = await measure()
    await expect(zoomLevel).toHaveText(`${(labelled.scale * 100).toFixed(1)}%`)
    expect(labelled.visibleLabels).toBeGreaterThan(0)
    expect(labelled.family).toBeCloseTo(far.family, 2)
    await zoom.click({ clickCount: steps - labelSteps })
    const middle = await measure()
    expect(middle.visibleLabels).toBeGreaterThan(0)
    expect(middle.family).toBeGreaterThan(far.family)
    expect(middle.path).toBeGreaterThan(middle.family)
    expect(middle.secondary / middle.family).toBeCloseTo(2 / 3, 2)
    await zoom.click({ clickCount: 5 })
    const near = await measure()
    expect(near.visibleLabels).toBe(middle.visibleLabels)
    expect(far.eternal).toBeCloseTo(far.family, 2)
    expect(labelled.eternal).toBeCloseTo(labelled.family, 2)
    for (const level of [middle, near]) expect(level.eternal).toBeCloseTo(level.family * 2, 2)
    expect(near.path).toBeCloseTo(9.375, 2)
    expect(near.family).toBeCloseTo(5.625, 2)
    expect(near.secondary).toBeCloseTo(3.75, 2)
    expect(near.selection).toBeCloseTo(3.6, 2)
    expect(near.dash[0] / far.dash[0]).toBeCloseTo(near.family / far.family, 2)
  }
})

test('legend uses the selected card frame and distinct relationship lines', async ({ page }) => {
  await gotoPreview4(page)
  const person = page.locator('g[data-person-id]').first()
  await person.press('Enter')
  await expect(person).toHaveAttribute('aria-pressed', 'true')
  const legend = page.locator('.workspace-legend')
  const toggle = legend.getByRole('button', { name: 'Legend', exact: true })
  const zoom = page.getByRole('button', { name: 'Zoom in', exact: true })
  await expect(toggle).toHaveCSS('font-family', await zoom.evaluate((button) => getComputedStyle(button).fontFamily))
  await expect(toggle).toHaveCSS('height', await zoom.evaluate((button) => getComputedStyle(button).height))
  await toggle.click()
  const frame = legend.getByText('Selected', { exact: true }).locator('rect')
  await expect(frame).toBeVisible()
  const card = person.locator('rect[fill="var(--workspace-tree-node-fill)"]')
  await expect(frame).toHaveCSS('stroke', await card.evaluate((element) => getComputedStyle(element).stroke))
  await expect(frame).toHaveCSS('fill', await card.evaluate((element) => getComputedStyle(element).fill))
  const sample = (label: string) => legend.getByText(label, { exact: true }).locator('path')
  await expect(sample('Biological parent')).toHaveCSS('stroke-dasharray', 'none')
  await expect(sample('Ancestor')).toHaveAttribute('d', /l/)
  await expect(sample('Marriage')).toHaveCSS('stroke-dasharray', 'none')
  await expect(sample('Served')).toHaveAttribute('d', /V/)
  await expect(sample('Teacher')).toHaveAttribute('stroke-dasharray', '10 4 2 4')
  await expect(sample('Eternal: created / formed')).toHaveCSS('stroke-dasharray', 'none')
  await expect(sample('Eternal: gave life')).toHaveAttribute('stroke-dasharray', '7 7')
  for (const theme of ['Light', 'Dark'] as const) {
    await setMode(page, 'tree', theme)
    const edge = await sample('Biological parent').evaluate((node) => getComputedStyle(node).stroke)
    const overlay = await sample('Marriage').evaluate((node) => getComputedStyle(node).stroke)
    for (const link of [sample('Served'), page.locator('path[data-served]').first(), page.locator('line[data-served]').first()]) {
      await expect(link).toHaveCSS('stroke', edge)
      await expect(link).toHaveCSS('stroke-dasharray', 'none')
    }
    for (const link of [sample('Eternal: created / formed'), sample('Eternal: gave life'), page.locator('path[data-eternal-role]').first()]) {
      await expect(link).toHaveCSS('stroke', overlay)
      await expect(link).toHaveCSS('stroke-opacity', '0.6')
    }
  }
  await expect(legend.getByText(/Mentor, step-parent, membership, custom/)).toBeVisible()
  await toggle.click()
  await expect(frame).toBeHidden()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
})

test('legend follows partner links, active matches and A/B highlighting', async ({ page }) => {
  await gotoPreview4(page)
  const legend = page.locator('.workspace-legend')
  await legend.getByRole('button', { name: 'Legend', exact: true }).click()
  const match = legend.getByText('Search or filter match')
  const path = legend.getByText('Path to common ancestor')
  const dimmed = legend.getByText('Outside current focus')
  await expect(page.locator('[data-projection-context]').first()).toBeAttached()
  await expect(legend.getByText('Spouse link', { exact: false })).toBeVisible()
  await expect(match).toBeHidden()
  await expect(path).toBeHidden()
  await expect(dimmed).toBeHidden()
  await page.getByRole('button', { name: 'Find & filter', exact: true }).click()
  const search = page.getByRole('textbox', { name: 'Search people' })
  await search.fill('Elrond')
  await expect(match.locator('rect')).toHaveCount(2)
  await search.clear()
  await expect(match).toBeHidden()
  await page.getByRole('button', { name: 'Fëanor', exact: true }).press('Enter')
  await page.getByRole('button', { name: 'Fingolfin', exact: true }).press('Shift+Enter')
  await expect(page.locator('.workspace-graph :is(line,path)[stroke="var(--workspace-tree-accent)"]').first()).toBeAttached()
  await expect(path).toBeVisible()
  await expect(dimmed).toBeVisible()
})

test('camera history groups wheel bursts and replaces forward views after a new move', async ({ page }) => {
  await gotoPreview4(page)
  const graph = page.locator('.workspace-graph')
  const back = page.getByRole('button', { name: 'Previous view', exact: true })
  const forward = page.getByRole('button', { name: 'Next view', exact: true })
  await expect(back).toBeDisabled()
  await expect(forward).toBeDisabled()
  const initial = await graph.getAttribute('viewBox')
  await graph.evaluate(async (svg) => {
    const box = svg.getBoundingClientRect()
    for (let i = 0; i < 3; i++) {
      svg.dispatchEvent(new WheelEvent('wheel', {
        deltaY: -100, clientX: box.left + box.width / 2, clientY: box.top + box.height / 2,
        bubbles: true, cancelable: true,
      }))
      await new Promise(requestAnimationFrame)
    }
  })
  const zoomed = await graph.getAttribute('viewBox')
  expect(zoomed).not.toBe(initial)
  await back.click()
  await expect(graph).toHaveAttribute('viewBox', initial!)
  await expect(back).toBeDisabled()
  await forward.click()
  await expect(graph).toHaveAttribute('viewBox', zoomed!)
  await back.click()
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click()
  await expect(forward).toBeDisabled()
})

test('camera history retains only the last 20 previous views', async ({ page }) => {
  await gotoPreview4(page)
  await page.getByRole('button', { name: 'Expand navigation' }).click()
  const right = page.getByRole('button', { name: 'Pan right', exact: true })
  const back = page.getByRole('button', { name: 'Previous view', exact: true })
  const graph = page.locator('.workspace-graph')
  await right.click()
  const oldest = await graph.getAttribute('viewBox')
  for (let i = 0; i < 20; i++) await right.click()
  for (let i = 0; i < 20; i++) await back.click()
  await expect(back).toBeDisabled()
  await expect(graph).toHaveAttribute('viewBox', oldest!)
})

test('expands the compact zoom controls to pan and fit the tree', async ({ page }) => {
  await gotoPreview4(page)
  const controls = page.getByRole('group', { name: 'Tree zoom' })
  const button = (name: string) => controls.getByRole('button', { name, exact: true })
  const camera = async () => (await page.locator('.workspace-graph').getAttribute('viewBox'))!.split(/\s+/).map(Number)
  await expect(button('Pan up')).toBeHidden()
  await page.getByRole('button', { name: 'Fit tree', exact: true }).click()
  const fitted = await camera()
  await button('Zoom in').click()
  const zoomed = await camera()
  const zoomPosition = await button('Zoom in').boundingBox()
  await button('Expand navigation').click()
  expect(await button('Zoom in').boundingBox()).toEqual(zoomPosition)
  expect(await camera()).toEqual(zoomed)
  await button('Pan up').click()
  expect((await camera())[1]).toBeLessThan(zoomed[1])
  await button('Pan down').click()
  expect((await camera())[1]).toBeCloseTo(zoomed[1])
  await button('Pan right').click()
  expect((await camera())[0]).toBeGreaterThan(zoomed[0])
  await button('Pan left').click()
  expect((await camera())[0]).toBeCloseTo(zoomed[0])
  await button('Fit whole tree').click()
  expect(await camera()).toEqual(fitted)
  await button('Collapse navigation').click()
  await expect(button('Pan up')).toBeHidden()
  await expect(button('Zoom out')).toBeVisible()
})

test('combines fractional wheel input into one camera update per frame', async ({ page }) => {
  await gotoPreview4(page)
  await page.getByRole('button', { name: 'Fit tree', exact: true }).click()
  const result = await page.locator('.workspace-graph').evaluate(async (svg) => {
    const rect = svg.getBoundingClientRect()
    const width = () => Number(svg.getAttribute('viewBox')!.split(/\s+/)[2])
    const initial = width()
    let updates = 0
    const observer = new MutationObserver((records) => { updates += records.length })
    observer.observe(svg, { attributeFilter: ['viewBox'] })
    const wheel = (deltaY: number, deltaMode = 0) => svg.dispatchEvent(new WheelEvent('wheel', {
      deltaY, deltaMode, clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2,
      bubbles: true, cancelable: true,
    }))
    const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
    wheel(-25)
    wheel(-75)
    await frame()
    const first = width()
    const firstUpdates = updates
    wheel(-3, WheelEvent.DOM_DELTA_LINE)
    await frame()
    const second = width()
    wheel(100)
    await frame()
    observer.disconnect()
    return { initial, first, second, restored: width(), firstUpdates }
  })
  expect(result.firstUpdates).toBe(1)
  expect(result.first).toBeLessThan(result.initial)
  expect(result.second / result.first).toBeCloseTo(result.first / result.initial, 6)
  expect(result.restored).toBeCloseTo(result.first, 5)
})

test('zooms smoothly from the full scene and returns to it with the wheel without changing aspect ratio', async ({ page }) => {
  await gotoPreview4(page)
  await page.getByRole('button', { name: 'Fit tree', exact: true }).click()
  const svg = page.locator('.workspace-graph')
  const camera = async () => (await svg.getAttribute('viewBox'))!.split(/\s+/).map(Number)
  const initial = await camera()
  expect(initial[2]).toBeGreaterThan(5000)
  const box = (await svg.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  const wheel = async (delta: number) => {
    await page.mouse.wheel(0, delta)
    await page.waitForTimeout(50)
  }
  await wheel(-100)
  const first = await camera()
  expect(first[2]).toBeCloseTo(initial[2] * 0.92, 5)
  expect(first[3]).toBeCloseTo(initial[3] * 0.92, 5)
  for (let index = 0; index < 8; index++) await wheel(-100)
  for (let index = 0; index < 16; index++) await wheel(100)
  const restored = await camera()
  for (let index = 0; index < 4; index++) expect(restored[index]).toBeCloseTo(initial[index], 5)
  await wheel(100)
  expect(await camera()).toEqual(restored)

  await page.getByRole('button', { name: 'Find & filter', exact: true }).click()
  await page.getByRole('textbox', { name: 'Search people' }).fill('Elrond')
  await page.locator('.workspace-result-main').filter({ has: page.locator('strong', { hasText: /^Elrond$/ }) }).click()
  const focused = await camera()
  await page.getByRole('button', { name: 'Zoom out', exact: true }).click()
  const zoomed = await camera()
  expect(zoomed[2] / zoomed[3]).toBeCloseTo(focused[2] / focused[3], 8)
})

test('preserves the camera when deleting search text or clearing a person', async ({ page }) => {
  await gotoPreview4(page)
  await page.getByRole('button', { name: 'Find & filter', exact: true }).click()
  const search = page.getByRole('textbox', { name: 'Search people' })
  const graph = page.locator('.workspace-graph')
  await search.fill('Elrond')
  await page.locator('.workspace-result-main strong').filter({ hasText: /^Elrond$/ }).click()
  await page.getByRole('button', { name: 'Zoom out', exact: true }).click()
  const before = await graph.getAttribute('viewBox')
  await search.press('End')
  await search.press('Backspace')
  await expect(search).toHaveValue('Elron')
  await expect(graph).toHaveAttribute('viewBox', before!)
  await search.clear()
  await expect(search).toHaveValue('')
  await expect(page.locator('.workspace-result-main')).toHaveCount(40)
  await expect(graph).toHaveAttribute('viewBox', before!)
  await search.fill('Elros')
  await expect(graph).not.toHaveAttribute('viewBox', before!)
  const next = await graph.getAttribute('viewBox')
  await page.getByRole('button', { name: 'Clear search' }).click()
  await expect(search).toHaveValue('')
  await expect(graph).toHaveAttribute('viewBox', next!)
})

test('focuses a search result at a readable scale without moving its tree coordinates', async ({ page }) => {
  await gotoPreview4(page)
  await page.getByRole('button', { name: 'Find & filter', exact: true }).click()
  await page.getByRole('textbox', { name: 'Search people' }).fill('Elrond')
  const before = await geometry(page)
  await page.locator('.workspace-result-main').filter({ has: page.locator('strong', { hasText: /^Elrond$/ }) }).click()
  const person = page.locator('g[data-person-id]').filter({ has: page.locator('text', { hasText: /^Elrond$/ }) })
  expect((await person.boundingBox())!.width).toBeGreaterThanOrEqual(150)
  await expect(page.locator('.workspace-primary-panel-right .workspace-person-name')).toHaveText('Elrond')
  expect(await geometry(page)).toEqual(before)
})

test('keeps zoom and position on single click and centers the person on double click', async ({ page }) => {
  await gotoPreview4(page)
  await page.getByRole('button', { name: 'Find & filter', exact: true }).click()
  await page.getByRole('textbox', { name: 'Search people' }).fill('Elrond')
  await page.locator('.workspace-result-main').filter({ has: page.locator('strong', { hasText: /^Elrond$/ }) }).click()
  const graph = page.locator('.workspace-graph')
  const focused = await graph.getAttribute('viewBox')
  const box = (await graph.boundingBox())!
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.3)
  await page.mouse.wheel(0, 300)
  await expect(graph).not.toHaveAttribute('viewBox', focused!)
  await page.getByRole('button', { name: 'Zoom out', exact: true }).click({ clickCount: 2 })
  const before = await graph.getAttribute('viewBox')
  const person = graph.locator('g[data-person-id]').filter({ has: page.locator('text', { hasText: /^Elrond$/ }) })
  await person.click()
  await expect(person).toHaveAttribute('aria-pressed', 'true')
  expect(await graph.getAttribute('viewBox')).toBe(before)
  await person.dblclick()
  const viewport = (await graph.boundingBox())!
  const card = (await person.locator('rect').first().boundingBox())!
  expect(Math.abs(card.x + card.width / 2 - viewport.x - viewport.width / 2)).toBeLessThan(1)
  expect(Math.abs(card.y + card.height / 2 - viewport.y - viewport.height / 2)).toBeLessThan(1)
  const width = Number((await graph.getAttribute('viewBox'))!.split(' ')[2])
  expect(width / Number(focused!.split(' ')[2])).toBeCloseTo(1.8, 5)
  expect(width).toBeLessThan(Number(before!.split(' ')[2]))
  await expect(page.locator('.workspace-primary-panel-right .workspace-person-name')).toHaveText('Elrond')
})

test('keeps diagnostics available, handles empty production data, and resets only Preview4', async ({ page }) => {
  await gotoPreview4(page)
  await page.evaluate((key) => localStorage.setItem(key, 'leave-this-alone'), legacyStorageKey)
  await page.getByRole('button', { name: 'Tools & diagnostics', exact: true }).click()
  let dialog = page.getByRole('dialog', { name: 'Tools & diagnostics', exact: true })
  await dialog.getByRole('combobox', { name: 'Dataset', exact: true }).click()
  await page.getByRole('option', { name: 'Prod', exact: true }).click()
  await expect(page.locator('.preview4-root .workspace-graph')).toBeVisible()
  await expect(page.locator('g[data-person-id]')).toHaveCount(0)
  dialog = page.getByRole('dialog', { name: 'Tools & diagnostics', exact: true })
  await expect(dialog.getByRole('combobox', { name: 'Tree layout mode', exact: true })).toHaveText('Mode R3C')
  page.once('dialog', (confirmation) => confirmation.accept())
  await dialog.getByRole('button', { name: 'Reset settings', exact: true }).click()
  await expect(page.locator('g[data-person-id]').first()).toBeVisible()
  await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).datasetName, storageKey)).toBe('demo')
  expect(await page.evaluate((key) => localStorage.getItem(key), legacyStorageKey)).toBe('leave-this-alone')
})

test('keeps the smartphone canvas usable and panels inside the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await gotoPreview4(page)
  const graph = await page.locator('.workspace-graph').boundingBox()
  expect(graph!.y).toBeLessThan(150)
  expect(graph!.height).toBeGreaterThan(600)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  const beforePan = await page.locator('.workspace-graph').getAttribute('viewBox')
  const touch = await page.context().newCDPSession(page)
  await touch.send('Emulation.setTouchEmulationEnabled', { enabled: true })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 190, y: 380 }] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 225, y: 430 }] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(page.locator('.workspace-graph')).not.toHaveAttribute('viewBox', beforePan!)
  await touch.detach()
  await page.getByRole('button', { name: 'Find & filter', exact: true }).click()
  const panel = await page.locator('.workspace-primary-panel-left').boundingBox()
  expect(panel!.x).toBeGreaterThanOrEqual(0)
  expect(panel!.x + panel!.width).toBeLessThanOrEqual(390)
  await page.getByRole('textbox', { name: 'Search people' }).fill('Elrond')
  await page.locator('.workspace-result-card').filter({ has: page.locator('strong', { hasText: /^Elrond$/ }) }).getByRole('button', { name: 'Add A', exact: true }).click()
  await expect(page.locator('.workspace-primary-panel-left')).toHaveCount(0)
  await expect(page.locator('.workspace-primary-panel-right')).toBeVisible()
  await page.keyboard.press('f')
  await expect(page.locator('.workspace-primary-panel-right')).toHaveCount(0)
  await expect(page.getByRole('textbox', { name: 'Search people' })).toBeFocused()
  await page.getByRole('button', { name: 'Tree appearance', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Tree appearance', exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('exports themed PNG and JSON using Preview4 filenames', async ({ page }) => {
  await gotoPreview4(page)
  await setMode(page, 'tree', 'Dark')
  await page.getByRole('button', { name: 'More tree actions', exact: true }).click()
  const pngReady = page.waitForEvent('download')
  await page.getByRole('menuitem', { name: 'Export PNG - current view', exact: true }).click()
  const png = await pngReady
  expect(png.suggestedFilename()).toBe('legendarium-preview4-demo-current.png')
  const pngPath = await png.path()
  const bytes = await readFile(pngPath!)
  expect([...bytes.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10])
  const size = await page.locator('.workspace-graph').boundingBox()
  const scale = Math.min(4, 6400 / Math.max(size!.width, size!.height))
  expect(bytes.readUInt32BE(16)).toBe(Math.round(size!.width * scale))
  expect(bytes.readUInt32BE(20)).toBe(Math.round(size!.height * scale))
  await page.getByRole('button', { name: 'More tree actions', exact: true }).click()
  const jsonReady = page.waitForEvent('download')
  await page.getByRole('menuitem', { name: 'Export JSON', exact: true }).click()
  const json = await jsonReady
  expect(json.suggestedFilename()).toBe('legendarium-preview4-demo.json')
  const payload = JSON.parse(await readFile((await json.path())!, 'utf8'))
  expect(payload).toMatchObject({ datasetName: 'demo', selected: { a: null, b: null }, filters: { houses: [], species: [], genders: [], eras: [] } })
})
