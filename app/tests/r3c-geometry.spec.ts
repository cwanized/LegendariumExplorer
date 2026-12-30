import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { validateDataset, type LoadedDataset, type Person, type Relation } from '../src/graph'
import { buildModeR3CLayout, getModeR3CLayoutArtifacts } from '../src/tree/r3c/placement'
import { buildRenderedTree, buildTreePipeline } from '../src/tree/treePipeline'
import { getTreeModeDefinition } from '../src/tree/modes'

function fixture(): LoadedDataset {
  const persons: Person[] = ['a', 'b', 'p', 'q', 'c', 'd', 'e', 'isolated1', 'isolated2'].map((id) => ({
    id, name: id, birth: null, death: null, houses: ['house'],
  }))
  const relations: Relation[] = [
    ...[['a', 'p'], ['b', 'q'], ['p', 'c'], ['q', 'c'], ['p', 'd'], ['q', 'd'], ['c', 'e']].map(([from, to]) => ({
      id: `${from}-${to}`, from, to, type: 'biological_parent' as const,
    })),
    { id: 'p-q', from: 'p', to: 'q', type: 'marriage' },
  ]
  return {
    persons, relations, events: [], manifest: { scenarios: [] },
    houseDefinitions: { version: 1, houses: [{ id: 'house', displayName: 'House', tier: 'start', anchor: { enabled: true, order: 1 } }] },
  }
}

const heights: Record<string, number> = { a: 180, b: 200, p: 210, q: 400, c: 260, d: 180, e: 340, isolated1: 400, isolated2: 180 }
const size = (person: Person) => ({ width: 320, height: heights[person.id] })
const mode = getTreeModeDefinition('modeR3C')

test('reserves variable canonical and projected heights before placement and routes exact card endpoints', async () => {
  const dataset = fixture()
  const result = await buildTreePipeline(dataset, mode, { getNodeSize: size })
  const { validation, layout } = result.graphState
  const rendered = buildRenderedTree({
    validation, layout, houseDefinitions: dataset.houseDefinitions, selectedIds: [],
    spouseOwnerOverrides: {}, shouldHideNode: () => false, modeDefinition: mode, overlayEnabled: true,
  })
  expect(rendered.spouseProjection.nodes.length).toBeGreaterThan(0)
  for (const node of layout.nodes.values()) {
    expect(node.width).toBe(320)
    expect(node.height).toBe(heights[node.id])
  }
  for (const projection of rendered.spouseProjection.nodes) {
    expect(projection.width).toBe(320)
    expect(projection.height).toBe(heights[projection.companionId])
  }
  const cards = [...layout.nodes.values(), ...rendered.spouseProjection.nodes]
  for (let i = 0; i < cards.length; i++) {
    for (let j = i + 1; j < cards.length; j++) {
      const a = cards[i], b = cards[j]
      expect(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y).toBe(true)
    }
  }
  for (const group of rendered.biologicalChildGroups) {
    const anchors = rendered.groupParentAnchorsByKey.get(group.key)!
    const model = rendered.r3ConnectorModelByKey.get(group.key)!
    const parentBottom = Math.max(...anchors.map((anchor) => anchor.y + anchor.height))
    expect(Math.min(...group.childNodes.map((node) => node.y)) - parentBottom).toBeGreaterThanOrEqual(128)
    for (const anchor of anchors) {
      expect(model.parentSegments).toContainEqual({
        x1: anchor.x + anchor.width / 2, y1: anchor.y + anchor.height,
        x2: anchor.x + anchor.width / 2, y2: group.junctionY,
      })
    }
    for (const child of group.childNodes) {
      const segments = model.childConnectors.find((connector) => connector.childId === child.id)!.segments
      expect(segments.at(-1)).toMatchObject({ x2: child.x + child.width / 2, y2: child.y })
    }
  }
  const repeated = (await buildTreePipeline(dataset, mode, { getNodeSize: size })).graphState.layout
  expect([...layout.nodes]).toEqual([...repeated.nodes])
  expect(getModeR3CLayoutArtifacts(layout)).toEqual(getModeR3CLayoutArtifacts(repeated))
  expect(rendered.houseAnchors[0].width).toBeGreaterThanOrEqual(320)
})

test('omitting sizing preserves the complete fixed geometry and artifacts', () => {
  const dataset = fixture()
  const validation = validateDataset(dataset)
  const baseline = buildModeR3CLayout(validation, dataset.houseDefinitions)
  const explicit = buildModeR3CLayout(validation, dataset.houseDefinitions, { getNodeSize: () => ({ width: 176, height: 64 }) })
  expect([...explicit.nodes]).toEqual([...baseline.nodes])
  expect(getModeR3CLayoutArtifacts(explicit)).toEqual(getModeR3CLayoutArtifacts(baseline))
})

test('marriage-only real and projected companions use their own measured height', async () => {
  const dataset = fixture()
  dataset.persons.push(
    { id: 'x', name: 'x', birth: null, death: null },
    { id: 'y', name: 'y', birth: null, death: null },
  )
  dataset.relations.push(
    { id: 'a-x', from: 'a', to: 'x', type: 'marriage' },
    { id: 'p-x', from: 'p', to: 'x', type: 'marriage' },
    { id: 'p-y', from: 'p', to: 'y', type: 'marriage' },
  )
  const getNodeSize = (person: Person) => ({ width: 320, height: person.id === 'x' ? 390 : person.id === 'y' ? 370 : heights[person.id] })
  const { graphState } = await buildTreePipeline(dataset, mode, { getNodeSize })
  const artifacts = getModeR3CLayoutArtifacts(graphState.layout)!
  const slots = [...artifacts.marriageOnlySlotsByContext.values()]
  expect(slots.find((slot) => slot.personId === 'x')).toMatchObject({ kind: 'projection', width: 320, height: 390 })
  expect(slots.find((slot) => slot.personId === 'y')).toMatchObject({ kind: 'real', width: 320, height: 370 })
  const owner = graphState.layout.nodes.get('p')!
  expect(slots.every((slot) => slot.y === owner.y)).toBe(true)
  const visibleCards = [...graphState.layout.nodes.values(), ...artifacts.finalProjectionSlotsByContext.values()]
  for (let i = 0; i < visibleCards.length; i++) {
    for (let j = i + 1; j < visibleCards.length; j++) {
      const a = visibleCards[i], b = visibleCards[j]
      expect(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y).toBe(true)
    }
  }
})

test('rejects invalid, nonuniform and non-R3C sizing explicitly', async () => {
  for (const invalid of [0, -1, NaN, Infinity]) {
    await expect(buildTreePipeline(fixture(), mode, { getNodeSize: () => ({ width: 320, height: invalid }) })).rejects.toThrow('Invalid R3C node size')
    await expect(buildTreePipeline(fixture(), mode, { getNodeSize: () => ({ width: invalid, height: 200 }) })).rejects.toThrow('Invalid R3C node size')
  }
  await expect(buildTreePipeline(fixture(), mode, { getNodeSize: (person) => ({ width: person.id === 'a' ? 320 : 321, height: 200 }) })).rejects.toThrow('uniform width')
  await expect(buildTreePipeline(fixture(), getTreeModeDefinition('modeR3B'), { getNodeSize: size })).rejects.toThrow('only by Mode R3C')
})

test('demo reserves all visible boxes with varied heights deterministically', async () => {
  const root = path.resolve(process.cwd(), '../datasets/demo')
  const json = (relative: string) => JSON.parse(readFileSync(path.join(root, relative), 'utf8'))
  const items = (kind: string) => json(`${kind}/index.json`).items.map((file: string) => json(`${kind}/${file}`))
  const dataset: LoadedDataset = {
    persons: items('persons'), relations: items('relations'), events: items('events'),
    manifest: json('scenario-manifest.json'), houseDefinitions: json('house-definitions.json'),
  }
  const getNodeSize = (person: Person) => ({ width: 320, height: 180 + person.name.length % 12 * 20 })
  const { graphState } = await buildTreePipeline(dataset, mode, { getNodeSize })
  const rendered = buildRenderedTree({
    validation: graphState.validation, layout: graphState.layout, houseDefinitions: dataset.houseDefinitions,
    selectedIds: [], spouseOwnerOverrides: {}, shouldHideNode: () => false, modeDefinition: mode, overlayEnabled: true,
  })
  const cards = [...graphState.layout.nodes.values(), ...rendered.spouseProjection.nodes]
  for (let i = 0; i < cards.length; i++) {
    for (let j = i + 1; j < cards.length; j++) {
      const a = cards[i], b = cards[j]
      expect(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y).toBe(true)
    }
  }
  expect([...graphState.layout.nodes]).toEqual([...(await buildTreePipeline(dataset, mode, { getNodeSize })).graphState.layout.nodes])
})
