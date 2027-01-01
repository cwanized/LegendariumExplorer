import { expect, test } from '@playwright/test'
import { validateDataset, type HouseDefinitions, type ValidationResult } from '../src/graph'
import { areBiologicalSiblings } from '../src/tree/r3c/familyRelationships'
import { buildModeR3CLayout, getModeR3CLayoutArtifacts } from '../src/tree/r3c/placement'
import type { BiologicalChildGroup } from '../src/tree/treeCore'
import { buildModeR3CConnectorModel } from '../src/tree/r3c/renderModel'

const STORAGE_KEY = 'legendarium.preview3.preferences.v1'

function buildStoredPreferences() {
  return {
    version: 1,
    datasetName: 'demo',
    activePage: 'family-tree',
    treeMode: 'modeR3C',
    followRulerLine: false,
    overlayEnabled: true,
    debugOverlaysEnabled: false,
    pageTheme: {
      mode: 'light',
      preset: 'custom',
      custom: {},
      fontBody: 'Aptos, Segoe UI Variable, Trebuchet MS, sans-serif',
      fontDisplay: 'Iowan Old Style, Palatino Linotype, Book Antiqua, serif',
    },
    treeTheme: {
      mode: 'light',
      preset: 'custom',
      custom: {},
      fontBody: 'Aptos, Segoe UI Variable, Trebuchet MS, sans-serif',
      fontDisplay: 'Iowan Old Style, Palatino Linotype, Book Antiqua, serif',
    },
    leftPanel: { collapsed: false, undocked: false, x: 24, y: 84, width: 336, height: 640 },
    rightPanel: { collapsed: false, undocked: false, x: 820, y: 84, width: 336, height: 640 },
    legendMinimized: false,
    wideMode: false,
    filterLogic: 'or',
    showInTree: true,
    fadeMode: 'dim',
    filters: { houses: [], species: [], genders: [], eras: [] },
    searchQuery: '',
  }
}

async function gotoR3C(page: import('@playwright/test').Page) {
  await page.addInitScript(({ key, payload }) => {
    window.localStorage.setItem(key, JSON.stringify(payload))
  }, { key: STORAGE_KEY, payload: buildStoredPreferences() })
  await page.goto('/preview3', { waitUntil: 'networkidle' })
}

async function findCanonicalNode(page: import('@playwright/test').Page, name: string) {
  return page.locator('svg.workspace-graph g[data-person-id]').evaluateAll((groups, expectedName) => {
    for (const group of groups) {
      const label = group.querySelector('text.workspace-svg-name')
      if ((label?.textContent ?? '').trim() !== expectedName) {
        continue
      }
      const rect = group.querySelector('rect[rx="18"]') as SVGRectElement | null
      if (!rect) {
        continue
      }
      return {
        x: Number(rect.getAttribute('x')),
        y: Number(rect.getAttribute('y')),
        width: Number(rect.getAttribute('width')),
      }
    }
    return null
  }, name)
}

test('shares descendant space with a sibling and their partner but not a second local branch', () => {
  function gap(extra: 'none' | 'child' | 'partner') {
    const edges = [['root', 'a'], ['root', 'b'], ['a', 'c'], ['a', 'd'], ['a', 'e']]
    if (extra === 'child') edges.push(['b', 'f'])
    const houseDefinitions = { version: 1, houses: [] }
    const validation = validateDataset({
      persons: [...new Set([...edges.flat(), 'partner'])].map((id) => ({ id, name: id, birth: null, death: null })),
      relations: [
        ...edges.map(([from, to]) => ({ from, to, id: `${from}-${to}`, type: 'biological_parent' as const })),
        ...(extra === 'partner' ? [{ id: 'pair', from: 'b', to: 'partner', type: 'marriage' as const }] : []),
      ],
      houseDefinitions, events: [], manifest: { scenarios: [] },
    })
    const { nodes } = buildModeR3CLayout(validation, houseDefinitions)
    const a = nodes.get('a')!
    const b = nodes.get('b')!
    expect(nodes.get('root')!.x).toBeCloseTo((a.x + b.x) / 2)
    return b.x - a.x - a.width
  }
  expect(gap('none')).toBeCloseTo(44)
  expect(gap('child')).toBeGreaterThan(44)
  expect(gap('partner')).toBeCloseTo(44)
})

test('creation does not imply shared ancestry or siblinghood', () => {
  const validation = validateDataset({
    persons: ['creator', 'a', 'b'].map((id) => ({ id, name: id, birth: null, death: null })),
    relations: ['a', 'b'].map((to) => ({
      id: `creates-${to}`, from: 'creator', to, type: 'eternal_connection', attributes: { role: 'created' },
    })),
    houseDefinitions: { version: 1, houses: [] }, events: [], manifest: { scenarios: [] },
  })
  expect(validation.validOverlayRelations).toHaveLength(2)
  expect(validation.validBiologicalRelations).toHaveLength(0)
  expect(validation.parentsByChild.size).toBe(0)
})

test('places an ancestor gap as one parent step without changing the relation type', () => {
  function build(type: 'ancestor' | 'biological_parent') {
    const houseDefinitions = { version: 1, houses: [] }
    const validation = validateDataset({
      persons: ['a', 'b', 'c'].map((id) => ({ id, name: id, birth: null, death: null })),
      relations: [
        { id: 'ab', type, from: 'a', to: 'b' },
        { id: 'bc', type: 'biological_parent', from: 'b', to: 'c' },
      ],
      houseDefinitions, events: [], manifest: { scenarios: [] },
    })
    expect(validation.validBiologicalRelations.find((r) => r.id === 'ab')?.type).toBe(type)
    const { nodes } = buildModeR3CLayout(validation, houseDefinitions)
    expect(nodes.get('a')!.y).toBeLessThan(nodes.get('b')!.y)
    return ['a', 'b', 'c'].map((id) => [nodes.get(id)!.x, nodes.get(id)!.y])
  }
  expect(build('ancestor')).toEqual(build('biological_parent'))
})

test('docks a short lineage but restores both projections for a sibling or a tie', () => {
  function build(extra: 'none' | 'sibling' | 'tie') {
    const edges = [['parent', 'host'], ['left', 'partner'], ['right', 'partner'], ['host', 'child'], ['partner', 'child']]
    if (extra !== 'tie') edges.push(['ancestor', 'parent'])
    if (extra === 'sibling') edges.push(['left', 'sibling'])
    const houseDefinitions = { version: 1, houses: [] }
    const validation = validateDataset({
      persons: [...new Set(edges.flat())].map((id) => ({ id, name: id, birth: null, death: null })),
      relations: [
        ...edges.map(([from, to]) => ({ from, to, id: `${from}-${to}`, type: 'biological_parent' as const })),
        { id: 'pair', type: 'marriage', from: 'partner', to: 'host' },
        { id: 'parents', type: 'marriage', from: 'left', to: 'right' },
      ],
      houseDefinitions, events: [], manifest: { scenarios: [] },
    })
    const layout = buildModeR3CLayout(validation, houseDefinitions)
    const artifacts = getModeR3CLayoutArtifacts(layout)!
    return { nodes: layout.nodes, projections: [...artifacts.finalProjectionSlotsByContext.values()].map((slot) => slot.personId).sort() }
  }
  const { nodes, projections } = build('none')
  expect(projections).toEqual([])
  expect(nodes.get('partner')!.y).toBe(nodes.get('host')!.y)
  expect(nodes.get('child')!.y).toBeGreaterThan(nodes.get('host')!.y)
  for (const id of ['left', 'right']) {
    const node = nodes.get(id)!
    expect(node.y).toBe(nodes.get('parent')!.y)
    expect(node.x + node.width).toBeLessThan(nodes.get('parent')!.x)
  }
  expect(build('sibling').projections).toEqual(['host', 'partner'])
  expect(build('tie').projections).toEqual(['host', 'partner'])
})

test.describe('Mode R3C smoke', () => {
  test.beforeEach(async ({ page }) => {
    await gotoR3C(page)
  })

  test('centres Eru over the Ainur and uses the same double bend for all eternal connections', async ({ page }) => {
    const eru = await findCanonicalNode(page, 'Eru Ilúvatar')
    const manwe = await findCanonicalNode(page, 'Manwë')
    await page.locator('g[data-person-id]').filter({ has: page.getByText('Eru Ilúvatar', { exact: true }) }).dispatchEvent('click')
    await expect(page.locator('path[data-eternal-role="created"]')).toHaveCount(36)
    await expect(page.locator('path[data-eternal-role="gave_life"]')).toHaveCount(7)
    const curves = await page.locator('path[data-eternal-role]').evaluateAll((links) => links.map((element) => {
      const path = element as SVGPathElement
      const { x, y } = path.getPointAtLength(0)
      const length = path.getTotalLength()
      const end = path.getPointAtLength(length)
      const mid = path.getPointAtLength(length / 2)
      return { role: path.dataset.eternalRole, x, y, target: end.x, top: end.y, midX: mid.x, midY: mid.y }
    }))
    const lines = curves.filter((line) => line.role === 'created' && Math.abs(line.top - manwe!.y) < 0.01)
    expect(lines).toHaveLength(15)
    const targets = lines.map((line) => line.target)
    expect(new Set(targets).size).toBe(15)
    const center = eru!.x + eru!.width / 2
    expect((Math.min(...targets) + Math.max(...targets)) / 2).toBeCloseTo(center)
    for (const line of lines) {
      expect(line.x).toBeCloseTo(center)
      expect(line.y).toBeGreaterThan(eru!.y)
      expect(line.y).toBeLessThan(line.top)
    }
    const formed = curves.filter((line) => line.role === 'formed')
    expect(formed).toHaveLength(7)
    for (const line of curves) {
      if (line.target !== line.x) {
        const progressX = (line.midX - line.x) / (line.target - line.x)
        const progressY = (line.midY - line.y) / (line.top - line.y)
        expect(progressY).toBeGreaterThan(progressX + 0.1)
      }
    }
    for (const pair of [['Manwë', 'Varda'], ['Aulë', 'Yavanna'], ['Oromë', 'Vána'], ['Námo', 'Vairë'], ['Irmo', 'Estë'], ['Tulkas', 'Nessa']]) {
      const [a, b] = await Promise.all(pair.map((name) => findCanonicalNode(page, name)))
      expect(a!.y).toBe(b!.y)
      expect(Math.abs(a!.x - b!.x)).toBeLessThan(a!.width * 1.25)
    }
  })

  test('connects Eru to each Elf-father and Edain representative at the centre of the house heading', async ({ page }) => {
    const graph = page.locator('svg.workspace-graph')
    const eru = await findCanonicalNode(page, 'Eru Ilúvatar')
    for (const [name, label] of [
      ['Imin', 'Minyar and Vanyar line'], ['Tata', 'Tatyar and Noldor line'], ['Enel', 'Nelyar and Teleri line'],
      ['Beor', 'House of Beor'], ['Marach', 'House of Hador'], ['Haldad', 'House of Haleth'],
    ]) {
      const id = await graph.locator('g[data-person-id]').filter({ has: page.getByText(name, { exact: true }) }).getAttribute('data-person-id')
      const line = graph.locator(`path[data-eternal-role="created"][data-eternal-to="${id}"]`)
      await expect(line).toHaveCount(1)
      const heading = await graph.getByText(label, { exact: true }).evaluate((text) => {
        const rect = text.parentElement!.querySelector('rect')!
        const box = rect.getBBox()
        const point = new DOMPoint(box.x + box.width / 2, box.y).matrixTransform(rect.getScreenCTM()!)
        return { x: point.x, y: point.y }
      })
      const end = await line.evaluate((element) => {
        const link = element as SVGPathElement
        const point = link.getPointAtLength(link.getTotalLength()).matrixTransform(link.getScreenCTM()!)
        return { x: point.x, y: point.y, startX: link.getPointAtLength(0).x }
      })
      expect(end.startX).toBeCloseTo(eru!.x + eru!.width / 2)
      expect(end.x).toBeCloseTo(heading.x)
      expect(end.y).toBeCloseTo(heading.y)
    }
  })

  test('aligns Maiar with their Valar and reveals creation separately from service', async ({ page }) => {
    const [manwe, varda, ulmo, eonwe, ilmare, osse, uinen, salmar, gandalf] = await Promise.all(
      ['Manwë', 'Varda', 'Ulmo', 'Eönwë', 'Ilmarë', 'Ossë', 'Uinen', 'Salmar', 'Olórin (Gandalf)'].map((name) => findCanonicalNode(page, name)),
    )
    expect(eonwe!.y).toBeGreaterThan(manwe!.y)
    expect(gandalf!.x).toBeCloseTo((manwe!.x + varda!.x) / 2)
    expect(eonwe!.x + eonwe!.width).toBeLessThan(manwe!.x)
    expect(ilmare!.x).toBeGreaterThan(varda!.x + varda!.width)
    expect(osse!.x).toBeGreaterThan(ulmo!.x + ulmo!.width)
    expect(osse!.x).toBeCloseTo(uinen!.x)
    expect(uinen!.x).toBeCloseTo(salmar!.x)
    expect(osse!.y).toBeLessThan(uinen!.y)
    expect(uinen!.y).toBeLessThan(salmar!.y)
    const service = page.locator('[data-served]')
    await expect(page.locator('path[data-served]')).toHaveCount(14)
    await expect(service).toHaveCount(16)
    const card = page.locator('g[data-person-id]').filter({ has: page.getByText('Eönwë', { exact: true }) })
    const creation = page.locator(`path[data-eternal-to="${await card.getAttribute('data-person-id')}"]`)
    await expect(creation).toHaveCount(0)
    await card.dispatchEvent('click')
    await expect(creation).toHaveCount(1)
    await expect(service).toHaveCount(16)
  })

  test('reveals Nienna as Olórin’s teacher without adding a third patron', async ({ page }) => {
    const cards = page.locator('g[data-person-id]')
    const teacher = cards.filter({ has: page.getByText('Nienna', { exact: true }) })
    const student = cards.filter({ has: page.getByText('Olórin (Gandalf)', { exact: true }) })
    const studentId = await student.getAttribute('data-person-id')
    const link = page.locator(`line[data-teacher="${await teacher.getAttribute('data-person-id')}"][data-student="${studentId}"]`)
    await expect(link).toHaveCount(0)
    await student.dispatchEvent('click')
    await expect(link).toHaveCount(1)
    await expect(page.locator(`line[data-served-by="${studentId}"]`)).toHaveCount(2)
  })

  test('keeps the Istari with their patrons instead of a separate order anchor', async ({ page }) => {
    const [yavanna, aule, radagast, saruman, orome, alatar, pallando] = await Promise.all(
      ['Yavanna', 'Aulë', 'Aiwendil (Radagast)', 'Curumo (Saruman)', 'Oromë', 'Alatar', 'Pallando'].map((name) => findCanonicalNode(page, name)),
    )
    expect(radagast!.x + radagast!.width).toBeLessThan(yavanna!.x)
    expect(saruman!.x).toBeGreaterThan(aule!.x + aule!.width)
    expect(saruman!.x - aule!.x).toBeLessThan(2 * aule!.width)
    for (const wizard of [alatar!, pallando!]) {
      expect(Math.abs(wizard.x - orome!.x)).toBeLessThan(2 * orome!.width)
    }
    await expect(page.locator('svg.workspace-graph').getByText('Istari', { exact: true })).toHaveCount(0)
  })

  test('places the seven clans beyond Rohan with Aulë above Durin and Melkor apart', async ({ page }) => {
    const [melkor, namo, vaire, irmo, aule, durin, eowyn] = await Promise.all(
      ['Melkor', 'Námo', 'Vairë', 'Irmo', 'Aulë', 'Durin I', 'Éowyn'].map((name) => findCanonicalNode(page, name)),
    )
    expect(aule!.x).toBeCloseTo(durin!.x)
    const imin = await findCanonicalNode(page, 'Imin')
    expect(durin!.y).toBe(imin!.y)
    expect(namo!.x - melkor!.x).toBeGreaterThan(irmo!.x - vaire!.x)
    const ends = await page.locator('path[data-eternal-role="formed"]').evaluateAll((lines) =>
      lines.map((element) => {
        const path = element as SVGPathElement
        return path.getPointAtLength(path.getTotalLength()).x
      }).sort((a, b) => a - b))
    expect(ends[0]).toBeGreaterThan(eowyn!.x + eowyn!.width)
    expect(ends[3]).toBeCloseTo(durin!.x + durin!.width / 2)
    for (const clan of ['Broadbeams', 'Firebeards', 'Ironfists', 'Longbeards', 'Stiffbeards', 'Blacklocks', 'Stonefoots']) {
      await expect(page.locator('svg.workspace-graph').getByText(clan, { exact: true }).first()).toBeVisible()
    }
  })

  test('shows formation continuously and the gift of life only for selected endpoints', async ({ page }) => {
    const formed = page.locator('path[data-eternal-role="formed"]')
    const life = page.locator('path[data-eternal-role="gave_life"]')
    await expect(formed).toHaveCount(7)
    await expect(life).toHaveCount(0)
    const cards = page.locator('g[data-person-id]')
    const durin = cards.filter({ has: page.getByText('Durin I', { exact: true }) })
    await durin.dispatchEvent('click')
    await expect(life).toHaveCount(1)
    await expect(life).toHaveAttribute('data-eternal-to', (await durin.getAttribute('data-person-id'))!)
    await cards.filter({ has: page.getByText('Eru Ilúvatar', { exact: true }) }).dispatchEvent('click')
    await expect(life).toHaveCount(7)
    await expect(formed).toHaveCount(7)
  })

  test('marks the ancestor gap above the shared father of Eärendur and Lindórië', async ({ page }) => {
    const gap = page.locator('svg.workspace-graph path[data-ancestor-to="7da5d831-da4a-4b92-847b-980329130cbb"]')
    const [father, brother, sister] = await Promise.all(
      ['14th Lord of Andúnië', 'Eärendur (Lord of Andúnië)', 'Lindórië'].map((name) => findCanonicalNode(page, name)),
    )
    expect(brother!.y).toBe(sister!.y)
    expect(sister!.y).toBeGreaterThan(father!.y)
    await expect(gap).toHaveCount(1)
    const points = await gap.evaluate((element) => {
      const path = element as SVGPathElement
      const card = document.querySelector<SVGRectElement>(`g[data-person-id="${path.dataset.ancestorTo}"] rect[rx="18"]`)!.getBBox()
      const box = path.getBBox()
      const end = path.getPointAtLength(path.getTotalLength())
      const tail = path.parentElement!.lastElementChild!
      const bottom = tail === path ? end.y : Number(tail.getAttribute('y2'))
      return { left: end.x - box.x, right: box.x + box.width - end.x, offset: bottom - card.y }
    })
    expect(points.left).toBeGreaterThan(0)
    expect(points.right).toBeCloseTo(points.left)
    expect(points.left).toBeLessThanOrEqual(6)
    expect(points.offset).toBeCloseTo(0)
  })

  test('renders as an independently selectable mode', async ({ page }) => {
    await expect(page.locator('.workspace-mode-summary strong')).toHaveText('Mode R3C: Reserved Family Placement')
    await expect(page.locator('svg.workspace-graph g[data-person-id]')).not.toHaveCount(0)
  })

  test('does not make sibling relationships transitive', () => {
    const parentsByChild = new Map([
      ['A', ['P-ab', 'P-a']],
      ['B', ['P-ab', 'P-bc']],
      ['C', ['P-bc', 'P-c']],
    ])

    expect(areBiologicalSiblings('A', 'B', parentsByChild)).toBe(true)
    expect(areBiologicalSiblings('B', 'C', parentsByChild)).toBe(true)
    expect(areBiologicalSiblings('A', 'C', parentsByChild)).toBe(false)
    expect(areBiologicalSiblings('A', 'A', parentsByChild)).toBe(false)
  })

  test('packs isolated people by House and chronology on the first generation', () => {
    const rootId = 'house-root'
    const childId = 'house-child'
    const houseOldId = 'house-years-of-the-trees'
    const houseFirstAgeId = 'house-first-age'
    const houseUnknownId = 'house-no-birth'
    const noHouseOldId = 'no-house-years-of-the-trees'
    const noHouseFirstAgeId = 'no-house-first-age'
    const biologicalRelation = {
      id: 'house-root-child',
      type: 'biological_parent' as const,
      from: rootId,
      to: childId,
    }
    const persons = [
      { id: rootId, name: 'Founder', houses: ['sample-house'], birth: null, death: null },
      { id: childId, name: 'Descendant', birth: null, death: null },
      { id: houseOldId, name: 'House Old', houses: ['sample-house'], birth: { era: 'Years of the Trees', year: 100 }, death: null },
      { id: houseFirstAgeId, name: 'House First Age', houses: ['sample-house'], birth: { era: 'First Age', year: 1 }, death: null },
      { id: houseUnknownId, name: 'House Unknown', houses: ['sample-house'], birth: null, death: null },
      { id: noHouseOldId, name: 'No House Old', birth: { era: 'Years of the Trees', year: 200 }, death: null },
      { id: noHouseFirstAgeId, name: 'No House First Age', birth: { era: 'First Age', year: 1 }, death: null },
    ] as ValidationResult['persons']
    const validation = {
      persons,
      personById: new Map(persons.map((person) => [person.id, person])),
      relations: [biologicalRelation],
      events: [],
      validBiologicalRelations: [biologicalRelation],
      validOverlayRelations: [],
      ignoredRelations: [],
      warnings: [],
      parentsByChild: new Map([[childId, [rootId]]]),
      childrenByParent: new Map([[rootId, [childId]]]),
      bioRelationByEndpoints: new Map([[`${rootId}|${childId}`, biologicalRelation.id]]),
      disconnectedComponents: 1,
      status: 'ok' as const,
    } as unknown as ValidationResult
    const houseDefinitions: HouseDefinitions = {
      version: 1,
      houses: [{
        id: 'sample-house',
        displayName: 'Sample House',
        tier: 'start',
        anchor: { enabled: true, order: 10 },
      }],
    }

    const layout = buildModeR3CLayout(validation, houseDefinitions)
    const getNode = (id: string) => layout.nodes.get(id)
    const root = getNode(rootId)
    const child = getNode(childId)
    const houseStack = [houseOldId, houseFirstAgeId, houseUnknownId].map(getNode)
    const noHouseStack = [noHouseOldId, noHouseFirstAgeId].map(getNode)

    expect(root).toBeDefined()
    expect(child).toBeDefined()
    expect(houseStack.every((node) => node !== undefined)).toBe(true)
    expect(noHouseStack.every((node) => node !== undefined)).toBe(true)

    const houseNodes = houseStack as NonNullable<(typeof houseStack)[number]>[]
    const noHouseNodes = noHouseStack as NonNullable<(typeof noHouseStack)[number]>[]
    expect(houseNodes.map((node) => node.id)).toEqual([houseOldId, houseFirstAgeId, houseUnknownId])
    expect(noHouseNodes.map((node) => node.id)).toEqual([noHouseOldId, noHouseFirstAgeId])
    expect(houseNodes[0].y).toBe(root?.y)
    expect(houseNodes[1].y - houseNodes[0].y).toBe(80)
    expect(houseNodes[2].y - houseNodes[1].y).toBe(80)
    expect(houseNodes.every((node) => node.x === houseNodes[0].x)).toBe(true)
    expect(houseNodes[0].x).toBeGreaterThanOrEqual((child?.x ?? 0) + (child?.width ?? 0) + 43)
    expect(noHouseNodes.every((node) => node.x === noHouseNodes[0].x)).toBe(true)
    expect(noHouseNodes[0].x).toBeGreaterThan(houseNodes[0].x + houseNodes[0].width)
  })

  test('attaches a parentless spouse without a shared child family during initial placement', () => {
    const rootId = 'ancestor'
    const ownerId = 'lineage-owner'
    const spouseId = 'parentless-spouse'
    const biologicalRelation = {
      id: 'ancestor-owner',
      type: 'biological_parent' as const,
      from: rootId,
      to: ownerId,
    }
    const marriage = {
      id: 'owner-spouse-marriage',
      type: 'marriage' as const,
      from: ownerId,
      to: spouseId,
      attributes: { layout: { continuationOwner: 'from' as const } },
    }
    const persons = [
      { id: rootId, name: 'Ancestor', birth: null, death: null },
      { id: ownerId, name: 'Lineage Owner', gender: 'female', birth: null, death: null },
      { id: spouseId, name: 'Parentless Spouse', gender: 'male', birth: null, death: null },
    ]
    const validation = {
      persons,
      personById: new Map(persons.map((person) => [person.id, person])),
      relations: [biologicalRelation, marriage],
      events: [],
      validBiologicalRelations: [biologicalRelation],
      validOverlayRelations: [marriage],
      ignoredRelations: [],
      warnings: [],
      parentsByChild: new Map([[ownerId, [rootId]]]),
      childrenByParent: new Map([[rootId, [ownerId]]]),
      bioRelationByEndpoints: new Map([[`${rootId}|${ownerId}`, biologicalRelation.id]]),
      disconnectedComponents: 1,
      status: 'ok' as const,
    } as unknown as ValidationResult
    const houseDefinitions: HouseDefinitions = { version: 1, houses: [] }

    const layout = buildModeR3CLayout(validation, houseDefinitions)
    const artifacts = getModeR3CLayoutArtifacts(layout)
    const owner = layout.nodes.get(ownerId)
    const spouse = layout.nodes.get(spouseId)
    const marriageSlot = artifacts?.marriageOnlySlotsByContext.get(`${marriage.id}:${ownerId}:${spouseId}`)

    expect(owner).toBeDefined()
    expect(spouse).toBeDefined()
    expect(marriageSlot?.kind).toBe('real')
    expect(spouse?.y).toBe(owner?.y)
    expect(spouse?.x).toBeGreaterThanOrEqual((owner?.x ?? 0) + (owner?.width ?? 0))
    expect(artifacts?.finalProjectionSlotsByContext.has(`${marriage.id}:${ownerId}:${spouseId}`)).toBe(false)
  })

  test('routes Gildis and Hador into Galdor through a vertical centered child ingress', () => {
    const childGroup: BiologicalChildGroup = {
      key: 'gidlis-hador-galdor',
      parentIds: ['gidlis', 'hador'],
      childIds: ['galdor'],
      relationIds: [],
      junctionX: 260,
      junctionY: 160,
      siblingY: 220,
      parentNodes: [],
      childNodes: [{ id: 'galdor', x: 420, y: 280, width: 176, height: 64 }],
    }
    const parentAnchors = new Map([['gidlis-hador-galdor', [
      { key: 'gidlis', parentId: 'gidlis', x: 80, y: 40, width: 176, height: 64, isProjection: false },
      { key: 'hador', parentId: 'hador', x: 264, y: 40, width: 176, height: 64, isProjection: false },
    ]]])

    const connector = buildModeR3CConnectorModel([childGroup], parentAnchors).get(childGroup.key)
    expect(connector).toBeDefined()
    const childSegments = connector?.childConnectors[0].segments ?? []
    const finalSegment = childSegments[childSegments.length - 1]
    expect(finalSegment).toBeDefined()
    expect(finalSegment?.x1).toBe(508)
    expect(finalSegment?.x2).toBe(508)
    expect(finalSegment?.y2).toBe(280)
    expect(childSegments.some((segment) => segment.y1 === 280 || segment.y2 === 280 && segment.x1 !== segment.x2)).toBe(false)
  })

  test('renders Galdor with a vertical final parent connector segment', async ({ page }) => {
    const galdor = await findCanonicalNode(page, 'Galdor')
    expect(galdor).not.toBeNull()
    const connectorState = await page.locator('svg.workspace-graph').evaluate((svg, child) => {
      const centerX = child.x + child.width / 2
      const ingressY = child.y
      const lines = Array.from(svg.querySelectorAll('line')).map((line) => ({
        x1: Number(line.getAttribute('x1')),
        y1: Number(line.getAttribute('y1')),
        x2: Number(line.getAttribute('x2')),
        y2: Number(line.getAttribute('y2')),
      }))
      return {
        verticalIngress: lines.some((line) => Math.abs(line.x1 - centerX) < 0.5
          && Math.abs(line.x2 - centerX) < 0.5
          && Math.abs(line.y2 - ingressY) < 0.5
          && line.y1 < ingressY),
        horizontalIngress: lines.some((line) => Math.abs(line.y1 - ingressY) < 0.5
          && Math.abs(line.y2 - ingressY) < 0.5
          && Math.min(line.x1, line.x2) <= centerX
          && Math.max(line.x1, line.x2) >= centerX),
      }
    }, galdor)

    expect(connectorState).toEqual({ verticalIngress: true, horizontalIngress: false })
  })

  test('keeps docked couples together and their parent connectors outside the host sibling bar', async ({ page }) => {
    const projections = await page.locator('g[data-projection-context] text.workspace-svg-name').allTextContents()
    expect(projections).toContain('Arwen')
    for (const [partner, host, parent, hostParent] of [
      ['Gilraen', 'Arathorn II', 'Dírhael', 'Arador'],
      ['Nerdanel', 'Fëanor', 'Mahtan', 'Finwë'],
    ]) {
      const [a, b, c, d] = await Promise.all([partner, host, parent, hostParent].map((name) => findCanonicalNode(page, name)))
      expect(projections).not.toContain(partner)
      expect(projections).not.toContain(host)
      expect(a!.y).toBe(b!.y)
      expect(a!.x + a!.width).toBeLessThan(b!.x)
      expect(c!.y).toBe(d!.y)
      expect(c!.y).toBeLessThan(a!.y)
    }
  })

  test('keeps a single grandparent above the docked Gilraen branch', async ({ page }) => {
    const [gilbarad, ivorwen, gilraen] = await Promise.all(
      ['Gilbarad', 'Ivorwen', 'Gilraen'].map((name) => findCanonicalNode(page, name)),
    )
    expect(ivorwen!.y - gilbarad!.y).toBe(192)
    expect(gilraen!.y - ivorwen!.y).toBe(192)
    expect(gilbarad!.x).toBeCloseTo(ivorwen!.x)
  })

  test('keeps both sibling groups independent at the Edain double wedding', async ({ page }) => {
    const couples = ['Galdor', 'Hareth', 'Glóredhel', 'Haldir']
    const projections = await page.locator('g[data-projection-context] text.workspace-svg-name').allTextContents()
    expect(projections).toEqual(expect.arrayContaining(couples))
    const originals = await Promise.all(couples.map((name) => findCanonicalNode(page, name)))
    expect(new Set(originals.map((node) => node!.y)).size).toBe(1)
    const [galdor, , gloredhel] = originals
    const gundor = await findCanonicalNode(page, 'Gundor')
    expect(galdor!.x - gloredhel!.x).toBeCloseTo(620)
    expect(gundor!.x - galdor!.x).toBeCloseTo(220)
  })

  test('aligns the Edain parents one row above their children', async ({ page }) => {
    for (const [father, mother, ...children] of [['Huor', 'Rían', 'Tuor'], ['Hurin', 'Morwen', 'Turin', 'Nienor']]) {
      const [a, b, ...descendants] = await Promise.all([father, mother, ...children].map((name) => findCanonicalNode(page, name)))
      expect(a!.y).toBe(b!.y)
      for (const child of descendants) expect(child!.y - a!.y).toBe(192)
    }
  })

  test('packs Bëor, Hador and Haleth so Elwing and Eärendil meet without displacing the later Stewards', async ({ page }) => {
    const [beor, hador, haleth, haldir, gloredhel, elwing, earendil, king, steward] = await Promise.all(
      ['Beor', 'Marach', 'Haldad', 'Haldir', 'Glóredhel', 'Elwing', 'Eärendil', 'Ondoher', 'Pelendur']
        .map((name) => findCanonicalNode(page, name)),
    )
    expect(beor!.x).toBeLessThan(hador!.x)
    expect(hador!.x).toBeLessThan(haleth!.x)
    expect(Math.abs(gloredhel!.x - haldir!.x)).toBeLessThan(haldir!.width * 18)
    expect(elwing!.x).toBeLessThan(earendil!.x)
    expect(earendil!.x - elwing!.x).toBeLessThan(elwing!.width * 4)
    expect(steward!.x - king!.x).toBeLessThan(king!.width * 5)
  })

  test('aligns the two Éothéod branches without closing the gap before Frumgar', async ({ page }) => {
    const [vidugavia, vidumavi, valacar, marhari, forthwini, frumgar, fram, leod, eorl] = await Promise.all(
      ['Vidugavia', 'Vidumavi', 'Valacar', 'Marhari', 'Forthwini', 'Frumgar', 'Fram', 'Léod', 'Eorl the Young']
        .map((name) => findCanonicalNode(page, name)),
    )
    const step = vidumavi!.y - vidugavia!.y
    expect(vidumavi!.y).toBe(valacar!.y)
    expect(marhari!.y - vidugavia!.y).toBeGreaterThan(step)
    expect(Math.abs(forthwini!.x - frumgar!.x)).toBeLessThan(frumgar!.width / 4)
    expect(frumgar!.y - forthwini!.y).toBe(2 * step)
    expect(leod!.y - fram!.y).toBeGreaterThan(step)
    expect(eorl!.y - leod!.y).toBe(step)
  })

  test('packs late houses beside Gondor and aligns the Rohan marriages', async ({ page }) => {
    await gotoR3C(page)
    const [king, steward, faramir, eowyn, eomer, lothiriel] = await Promise.all(
      ['Ondoher', 'Pelendur', 'Faramir', 'Éowyn', 'Éomer', 'Lothíriel'].map((name) => findCanonicalNode(page, name)),
    )
    expect(steward!.y).toBe(king!.y)
    expect(steward!.x - king!.x).toBeGreaterThan(king!.width)
    expect(steward!.x - king!.x).toBeLessThan(king!.width * 8)
    expect(eowyn!.y).toBe(faramir!.y)
    expect(eomer!.y).toBe(lothiriel!.y)
    expect(lothiriel!.x).toBeGreaterThan(faramir!.x)
    expect(eomer!.x).toBeGreaterThan(lothiriel!.x)
  })

  test('centres Elros above equally spaced children in birth order', async ({ page }) => {
    const [parent, ...children] = await Promise.all(
      ['Elros', 'Vardamir Nólimon', 'Tindómiel', 'Manwendil', 'Atanalcar'].map((name) => findCanonicalNode(page, name)),
    )
    for (const [index, child] of children.entries()) {
      expect(child!.y).toBe(children[0]!.y)
      expect(child!.x).toBeCloseTo(parent!.x + (index - 1.5) * child!.width * 1.25)
    }
  })

  test('keeps biological siblings on one row without overlap', async ({ page }) => {
    const elrond = await findCanonicalNode(page, 'Elrond')
    const elros = await findCanonicalNode(page, 'Elros')

    expect(elrond).not.toBeNull()
    expect(elros).not.toBeNull()
    expect(Math.abs((elrond as { y: number }).y - (elros as { y: number }).y)).toBeLessThanOrEqual(1)

    const ordered = [elrond, elros].sort((left, right) => (left as { x: number }).x - (right as { x: number }).x)
    expect((ordered[1] as { x: number }).x).toBeGreaterThanOrEqual((ordered[0] as { x: number }).x + (ordered[0] as { width: number }).width)
  })

  test('centers the Tatyar house block on its founder couple', async ({ page }) => {
    const geometry = await page.locator('svg.workspace-graph').evaluate((svg) => {
      const personBounds = (name: string) => {
        const label = Array.from(svg.querySelectorAll('g[data-person-id] text.workspace-svg-name'))
          .find((candidate) => (candidate.textContent ?? '').trim() === name)
        const group = label?.closest('g[data-person-id]')
        const rect = group?.querySelector(':scope > rect[rx="18"]')
        if (!rect) {
          return null
        }
        return {
          x: Number(rect.getAttribute('x')),
          y: Number(rect.getAttribute('y')),
          width: Number(rect.getAttribute('width')),
          height: Number(rect.getAttribute('height')),
        }
      }

      const anchorLabel = Array.from(svg.querySelectorAll('text.workspace-svg-meta'))
        .find((candidate) => (candidate.textContent ?? '').trim() === 'Tatyar and Noldor line')
      const anchorGroup = anchorLabel?.parentElement
      const anchorRect = anchorGroup?.querySelector(':scope > rect')
      const transform = /translate\(([-\d.]+)\s+([-\d.]+)\)/.exec(anchorGroup?.getAttribute('transform') ?? '')
      if (!anchorRect || !transform) {
        return null
      }

      const tata = personBounds('Tata')
      const tatie = personBounds('Tatië')
      const finwe = personBounds('Finwë')
      const descent = svg.querySelector<SVGPathElement>('path[data-ancestor-to="a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c01"]')
      if (!tata || !tatie || !finwe || !descent) {
        return null
      }
      const tataCenter = tata.x + tata.width / 2
      const tatieCenter = tatie.x + tatie.width / 2
      const founderPairCenter = (tataCenter + tatieCenter) / 2
      const start = descent.getPointAtLength(0)
      const end = descent.getPointAtLength(descent.getTotalLength())
      return {
        founderPairCenter,
        anchorCenter: Number(transform[1]) + Number(anchorRect.getAttribute('width')) / 2,
        descendantCenter: finwe.x + finwe.width / 2,
        connectorJoined: Math.abs(start.x - founderPairCenter) < 0.5
          && Math.abs(end.x - founderPairCenter) < 0.5
          && (Math.abs(end.y - finwe.y) < 0.5 || Array.from(svg.querySelectorAll('line')).some((line) =>
            Math.abs(line.x1.baseVal.value - end.x) < 0.5 && Math.abs(line.y1.baseVal.value - end.y) < 0.5
            && Math.abs(line.x2.baseVal.value - end.x) < 0.5 && Math.abs(line.y2.baseVal.value - finwe.y) < 0.5)),
      }
    })

    if (!geometry) throw new Error('Missing Tatyar founders, anchor or Finwë ancestry connector')
    expect(Math.abs(geometry.founderPairCenter - geometry.anchorCenter)).toBeLessThanOrEqual(1)
    expect(Math.abs(geometry.founderPairCenter - geometry.descendantCenter)).toBeLessThanOrEqual(1)
    expect(geometry.connectorJoined).toBe(true)
  })

  test('keeps the Minyar anchor on actual top-row founders, not spouse-placed Indis', async ({ page }) => {
    const state = await page.locator('svg.workspace-graph').evaluate((svg) => {
      const boundsByName = new Map<string, { x: number; y: number; width: number; height: number }>()
      for (const group of Array.from(svg.querySelectorAll('g[data-person-id]'))) {
        const name = group.querySelector(':scope > text.workspace-svg-name')?.textContent?.trim() ?? ''
        const rect = group.querySelector(':scope > rect[rx="18"]')
        if (rect) {
          boundsByName.set(name, {
            x: Number(rect.getAttribute('x')),
            y: Number(rect.getAttribute('y')),
            width: Number(rect.getAttribute('width')),
            height: Number(rect.getAttribute('height')),
          })
        }
      }
      const houseLabel = Array.from(svg.querySelectorAll('text.workspace-svg-meta'))
        .find((text) => (text.textContent ?? '').trim() === 'Minyar and Vanyar line')
      const houseNode = houseLabel?.parentElement
      const houseGroup = houseNode?.parentElement
      const houseRect = houseNode?.querySelector(':scope > rect')
      const houseTransform = /translate\(([-\d.]+)\s+([-\d.]+)\)/.exec(houseNode?.getAttribute('transform') ?? '')
      const houseLines = Array.from(houseGroup?.querySelectorAll('line') ?? []).map((line) => ({
        x1: Number(line.getAttribute('x1')),
        y1: Number(line.getAttribute('y1')),
        x2: Number(line.getAttribute('x2')),
        y2: Number(line.getAttribute('y2')),
      }))
      const founderNames = ['Imin', 'Iminyë', 'Indis']
      const connectedFounders = founderNames.filter((name) => {
        const bounds = boundsByName.get(name)
        if (!bounds) {
          return false
        }
        const centerX = bounds.x + bounds.width / 2
        return houseLines.some((line) => Math.abs(line.x1 - centerX) < 0.5
          && Math.abs(line.x2 - centerX) < 0.5
          && Math.abs(line.y2 - bounds.y) < 0.5
          && line.y1 < bounds.y)
      })
      const horizontalConnector = houseLines.find((line) => Math.abs(line.y1 - line.y2) < 0.5)
      const noldorLabel = Array.from(svg.querySelectorAll('text.workspace-svg-meta'))
        .find((text) => (text.textContent ?? '').trim() === 'Tatyar and Noldor line')
      const noldorNode = noldorLabel?.parentElement
      const noldorRect = noldorNode?.querySelector(':scope > rect')
      const noldorTransform = /translate\(([-\d.]+)\s+([-\d.]+)\)/.exec(noldorNode?.getAttribute('transform') ?? '')
      if (!houseRect || !houseTransform || !horizontalConnector || !noldorRect || !noldorTransform) {
        return null
      }
      const founderCenters = ['Imin', 'Iminyë']
        .map((name) => boundsByName.get(name))
        .filter((bounds): bounds is NonNullable<typeof bounds> => bounds !== undefined)
        .map((bounds) => bounds.x + bounds.width / 2)
      return {
        connectedFounders,
        anchorCenter: Number(houseTransform[1]) + Number(houseRect.getAttribute('width')) / 2,
        founderPairCenter: (Math.min(...founderCenters) + Math.max(...founderCenters)) / 2,
        minyarConnectorRight: Math.max(horizontalConnector.x1, horizontalConnector.x2),
        noldorAnchorLeft: Number(noldorTransform[1]),
      }
    })

    expect(state).not.toBeNull()
    expect((state as { connectedFounders: string[] }).connectedFounders.sort()).toEqual(['Imin', 'Iminyë'].sort())
    expect(Math.abs((state as { anchorCenter: number }).anchorCenter - (state as { founderPairCenter: number }).founderPairCenter)).toBeLessThanOrEqual(1)
    expect((state as { minyarConnectorRight: number }).minyarConnectorRight).toBeLessThan((state as { noldorAnchorLeft: number }).noldorAnchorLeft)
  })

  test('reserves a cousin gap between separate family blocks on the same row', async ({ page }) => {
    const rowState = await page.locator('svg.workspace-graph').evaluate((svg) => {
      const siblingNames = ['Maedhros', 'Maglor', 'Celegorm', 'Caranthir', 'Curufin', 'Amrod', 'Amras']
      const allNodes = Array.from(svg.querySelectorAll('g[data-person-id]'))
        .map((group) => {
          const rect = group.querySelector('rect[rx="18"]') as SVGRectElement | null
          const label = group.querySelector('text.workspace-svg-name')
          if (!rect || !label) {
            return null
          }
          const x = Number(rect.getAttribute('x'))
          const y = Number(rect.getAttribute('y'))
          const width = Number(rect.getAttribute('width'))
          return Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(width)
            ? { name: (label.textContent ?? '').trim(), x, y, width }
            : null
        })
        .filter((node): node is { name: string; x: number; y: number; width: number } => node !== null)
      const siblings = allNodes.filter((node) => siblingNames.includes(node.name)).sort((left, right) => left.x - right.x)
      const cousin = allNodes.find((node) => node.name === 'Fingon' && Math.abs(node.y - (siblings[0]?.y ?? Number.NaN)) < 1)
      if (siblings.length !== siblingNames.length || !cousin) {
        return null
      }

      const minX = Math.min(...siblings.map((node) => node.x))
      const maxRight = Math.max(...siblings.map((node) => node.x + node.width))
      const cousinGap = cousin.x >= maxRight
        ? cousin.x - maxRight
        : minX >= cousin.x + cousin.width
          ? minX - (cousin.x + cousin.width)
          : -Math.min(maxRight, cousin.x + cousin.width) + Math.max(minX, cousin.x)
      const siblingGaps = siblings.slice(1).map((node, index) => node.x - (siblings[index].x + siblings[index].width))
      const intruders = allNodes
        .filter((node) => !siblingNames.includes(node.name))
        .filter((node) => Math.abs(node.y - siblings[0].y) < 1)
        .filter((node) => node.x + node.width > minX && node.x < maxRight)
        .map((node) => node.name)
      return {
        siblingGaps,
        cousinGap,
        intruders,
      }
    })

    expect(rowState).not.toBeNull()
    expect((rowState as { intruders: string[] }).intruders).toEqual([])
    expect(Math.max(...(rowState as { siblingGaps: number[] }).siblingGaps)).toBeLessThan(160)
    expect((rowState as { cousinGap: number }).cousinGap).toBeGreaterThanOrEqual(158)
  })

  test('reserves cousin spacing when one family block has only one child', async ({ page }) => {
    const elrondChildren = await Promise.all([
      findCanonicalNode(page, 'Elladan'),
      findCanonicalNode(page, 'Elrohir'),
      findCanonicalNode(page, 'Arwen'),
    ])
    const vardamir = await findCanonicalNode(page, 'Vardamir Nólimon')

    expect(elrondChildren.every((node) => node !== null)).toBe(true)
    expect(vardamir).not.toBeNull()
    const children = elrondChildren as Array<{ x: number; y: number; width: number }>
    const singleChild = vardamir as { x: number; y: number; width: number }
    expect(children.every((node) => Math.abs(node.y - singleChild.y) <= 1)).toBe(true)

    const siblingsLeft = Math.min(...children.map((node) => node.x))
    const siblingsRight = Math.max(...children.map((node) => node.x + node.width))
    const cousinGap = singleChild.x >= siblingsRight
      ? singleChild.x - siblingsRight
      : siblingsLeft - (singleChild.x + singleChild.width)
    expect(cousinGap).toBeGreaterThanOrEqual(158)
  })

  test('places a projected spouse beside the canonical owner', async ({ page }) => {
    const pair = await page.locator('svg.workspace-graph g[data-projection-context]').evaluateAll((groups) => {
      const projection = groups.find((group) => (group.querySelector('text.workspace-svg-name')?.textContent ?? '').trim() === 'Arwen')
      if (!projection) {
        return null
      }
      const ownerId = projection.getAttribute('data-projection-owner-id')
      const projectionTransform = projection.getAttribute('transform') ?? ''
      const projectionMatch = projectionTransform.match(/translate\(([-\d.]+)\s+([-\d.]+)\)/)
      const projectionRect = projection.querySelector('rect') as SVGRectElement | null
      const owner = ownerId ? document.querySelector(`svg.workspace-graph g[data-person-id="${ownerId}"]`) : null
      const ownerRect = owner?.querySelector('rect[rx="18"]') as SVGRectElement | null
      if (!projectionMatch || !projectionRect || !ownerRect) {
        return null
      }
      const projectionX = Number(projectionMatch[1])
      const projectionWidth = Number(projectionRect.getAttribute('width'))
      const ownerX = Number(ownerRect.getAttribute('x'))
      const ownerWidth = Number(ownerRect.getAttribute('width'))
      return {
        projectionX,
        projectionY: Number(projectionMatch[2]),
        projectionWidth,
        ownerX,
        ownerY: Number(ownerRect.getAttribute('y')),
        ownerWidth,
        planned: projection.getAttribute('data-projection-planned'),
        noOverlap: projectionX + projectionWidth <= ownerX || ownerX + ownerWidth <= projectionX,
      }
    })

    expect(pair).not.toBeNull()
    expect((pair as { planned: string }).planned).toBe('true')
    expect(Math.abs((pair as { projectionY: number }).projectionY - (pair as { ownerY: number }).ownerY)).toBeLessThanOrEqual(1)
    expect((pair as { noOverlap: boolean }).noOverlap).toBe(true)
  })

  test('keeps parentless Elatan as one real tile beside Silmariën', async ({ page }) => {
    const silmarien = await findCanonicalNode(page, 'Silmariën')
    const elatan = await findCanonicalNode(page, 'Elatan')
    const state = await page.locator('svg.workspace-graph').evaluate((svg) => {
      const projectionCount = Array.from(svg.querySelectorAll('g[data-projection-context]'))
        .filter((group) => group.getAttribute('data-projection-relation-id') === '62b3b611-464d-4632-b02e-02a4e9c5b68f')
        .length
      const projectionContexts = Array.from(svg.querySelectorAll('g[data-projection-context]'))
        .filter((group) => group.getAttribute('data-projection-relation-id') === '62b3b611-464d-4632-b02e-02a4e9c5b68f')
        .map((group) => ({
          ownerId: group.getAttribute('data-projection-owner-id'),
          companionId: group.getAttribute('data-projection-companion-id'),
          label: group.querySelector('text.workspace-svg-name')?.textContent?.trim(),
        }))
      const elatanTiles = Array.from(svg.querySelectorAll('g[data-person-id] text.workspace-svg-name'))
        .filter((label) => (label.textContent ?? '').trim() === 'Elatan')
        .length
      return { projectionCount, projectionContexts, elatanTiles }
    })

    expect(silmarien).not.toBeNull()
    expect(elatan).not.toBeNull()
    expect(state, JSON.stringify(state.projectionContexts)).toEqual({ projectionCount: 0, projectionContexts: [], elatanTiles: 1 })
    expect(Math.abs((silmarien as { y: number }).y - (elatan as { y: number }).y)).toBeLessThanOrEqual(1)

    const pair = [silmarien, elatan].sort((left, right) => (left as { x: number }).x - (right as { x: number }).x)
    expect((pair[1] as { x: number }).x).toBeGreaterThanOrEqual(
      (pair[0] as { x: number }).x + (pair[0] as { width: number }).width,
    )
  })

  test('places parentless Eöl beside Aredhel without a projection', async ({ page }) => {
    const eol = await findCanonicalNode(page, 'Eöl')
    const aredhel = await findCanonicalNode(page, 'Aredhel')
    const maeglin = await findCanonicalNode(page, 'Maeglin')
    const marriageId = 'dd85524f-1299-41e4-8c8c-4baa3aa13803'
    const relationships = await page.locator('svg.workspace-graph g[data-projection-context]').evaluateAll((groups, expectedMarriageId) => {
      return groups
        .filter((group) => group.getAttribute('data-projection-relation-id') === expectedMarriageId)
        .map((group) => group.querySelector('text.workspace-svg-name')?.textContent?.trim())
    }, marriageId)

    expect(eol).not.toBeNull()
    expect(aredhel).not.toBeNull()
    expect(maeglin).not.toBeNull()
    expect(relationships).toEqual([])
    expect(Math.abs((eol as { y: number }).y - (aredhel as { y: number }).y)).toBeLessThanOrEqual(1)
    const parentsCenterX = (
      (eol as { x: number; width: number }).x + (eol as { width: number }).width / 2
      + (aredhel as { x: number; width: number }).x + (aredhel as { width: number }).width / 2
    ) / 2
    expect(Math.abs((maeglin as { x: number; width: number }).x + (maeglin as { width: number }).width / 2 - parentsCenterX)).toBeLessThanOrEqual(1)
    expect((maeglin as { y: number }).y).toBeGreaterThan((aredhel as { y: number }).y)
    const pair = [eol, aredhel].sort((left, right) => (left as { x: number }).x - (right as { x: number }).x)
    expect((pair[1] as { x: number }).x).toBeGreaterThanOrEqual(
      (pair[0] as { x: number }).x + (pair[0] as { width: number }).width,
    )
  })

  test('keeps both Elrond and Celebrian projection contexts independently addressable', async ({ page }) => {
    const projectionContexts = await page.locator('svg.workspace-graph').evaluate((svg) => {
      type Box = { id: string; label: string; x: number; y: number; width: number; height: number }
      const readNumber = (element: Element, attribute: string) => Number(element.getAttribute(attribute) ?? 'NaN')
      const mainById = new Map<string, Box>()
      for (const group of Array.from(svg.querySelectorAll('g[data-person-id]'))) {
        const rect = group.querySelector(':scope > rect[rx="18"]')
        const id = group.getAttribute('data-person-id')
        const label = group.querySelector(':scope > text.workspace-svg-name')?.textContent?.trim() ?? ''
        if (!rect || !id) {
          continue
        }
        mainById.set(id, {
          id,
          label,
          x: readNumber(rect, 'x'),
          y: readNumber(rect, 'y'),
          width: readNumber(rect, 'width'),
          height: readNumber(rect, 'height'),
        })
      }

      return Array.from(svg.querySelectorAll('g[data-projection-context]')).flatMap((group) => {
        const rect = group.querySelector(':scope > rect[rx="16"]')
        const transform = /translate\(([-\d.]+)\s+([-\d.]+)\)/.exec(group.getAttribute('transform') ?? '')
        const ownerId = group.getAttribute('data-projection-owner-id') ?? ''
        const companionId = group.getAttribute('data-projection-companion-id') ?? ''
        const owner = mainById.get(ownerId)
        const companion = mainById.get(companionId)
        if (!rect || !transform) {
          return []
        }
        return [{
          context: group.getAttribute('data-projection-context'),
          planned: group.getAttribute('data-projection-planned'),
          ownerLabel: owner?.label ?? ownerId,
          companionLabel: companion?.label ?? companionId,
          owner,
          companion,
          projected: group.querySelector(':scope > text.workspace-svg-name')?.textContent?.trim() ?? '',
          x: Number(transform[1]),
          y: Number(transform[2]),
          width: readNumber(rect, 'width'),
          height: readNumber(rect, 'height'),
        }]
      })
    })

    const pairContexts = projectionContexts.filter((context) => (
      ['Elrond', 'Celebrian'].includes(context.ownerLabel)
      && ['Elrond', 'Celebrian'].includes(context.companionLabel)
    ))
    expect(pairContexts, JSON.stringify(projectionContexts.map(({ ownerLabel, companionLabel, projected }) => ({ ownerLabel, companionLabel, projected })))).toHaveLength(2)
    expect(new Set(pairContexts.map((context) => context.context)).size).toBe(2)
    expect(pairContexts.map((context) => context.planned)).toEqual(['true', 'true'])
    expect(pairContexts.map((context) => `${context.ownerLabel}->${context.companionLabel}`).sort()).toEqual([
      'Celebrian->Elrond',
      'Elrond->Celebrian',
    ])

    for (const context of pairContexts) {
      const horizontalGap = context.x >= context.owner.x + context.owner.width
        ? context.x - (context.owner.x + context.owner.width)
        : context.owner.x - (context.x + context.width)
      const ownerRowDelta = Math.abs(context.y - context.owner.y)
      expect(Number.isFinite(ownerRowDelta), JSON.stringify(context)).toBe(true)
      expect(ownerRowDelta).toBeLessThanOrEqual(1)
      expect(horizontalGap).toBeGreaterThanOrEqual(20)
    }

    const [first, second] = pairContexts
    expect(first.x < second.x + second.width && second.x < first.x + first.width
      && first.y < second.y + second.height && second.y < first.y + first.height).toBe(false)
  })

  test('has no same-row overlaps between canonical and projected tiles', async ({ page }) => {
    const overlaps = await page.locator('svg.workspace-graph').evaluate((svg) => {
      type TileBounds = { label: string; x: number; y: number; width: number; height: number }
      const tiles: TileBounds[] = []

      for (const group of Array.from(svg.querySelectorAll('g[data-person-id]'))) {
        const rect = group.querySelector(':scope > rect[rx="18"]')
        const label = group.querySelector(':scope > text.workspace-svg-name')?.textContent?.trim() ?? ''
        if (!rect) {
          continue
        }
        tiles.push({
          label,
          x: Number(rect.getAttribute('x')),
          y: Number(rect.getAttribute('y')),
          width: Number(rect.getAttribute('width')),
          height: Number(rect.getAttribute('height')),
        })
      }

      for (const group of Array.from(svg.querySelectorAll('g[data-projection-context]'))) {
        const rect = group.querySelector(':scope > rect[rx="16"]')
        const transform = /translate\(([-\d.]+)\s+([-\d.]+)\)/.exec(group.getAttribute('transform') ?? '')
        const label = group.querySelector(':scope > text.workspace-svg-name')?.textContent?.trim() ?? ''
        if (!rect || !transform) {
          continue
        }
        tiles.push({
          label: `${label} (projection)`,
          x: Number(transform[1]),
          y: Number(transform[2]),
          width: Number(rect.getAttribute('width')),
          height: Number(rect.getAttribute('height')),
        })
      }

      const collisions: Array<{ left: TileBounds; right: TileBounds }> = []
      for (let leftIndex = 0; leftIndex < tiles.length; leftIndex += 1) {
        for (let rightIndex = leftIndex + 1; rightIndex < tiles.length; rightIndex += 1) {
          const left = tiles[leftIndex]
          const right = tiles[rightIndex]
          const sameRow = Math.abs(left.y - right.y) < Math.min(left.height, right.height)
          const overlapsX = left.x < right.x + right.width && right.x < left.x + left.width
          if (sameRow && overlapsX) {
            collisions.push({ left, right })
          }
        }
      }
      const relatedNames = new Set([
        'Elwë (Thingol)', 'Thingol', 'Enel', 'Enelyë', 'Melian',
        'Arathorn II', 'Gilraen', 'Elatan', 'Silmariën',
        'Finwë', 'Fëanor', 'Míriel', 'Nerdanel',
        'Imin', 'Iminyë', 'Ingwë', 'Ilwen',
      ])
      return {
        collisions,
        relatedTiles: tiles.filter((tile) => relatedNames.has(tile.label.replace(' (projection)', ''))),
      }
    })

    expect(overlaps.collisions, JSON.stringify(overlaps.relatedTiles)).toEqual([])
  })
})
