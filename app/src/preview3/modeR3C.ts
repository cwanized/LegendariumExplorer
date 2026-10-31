import type { Preview3ModeDefinition } from './modes'

export function createModeR3CDefinition(): Preview3ModeDefinition {
  return {
    id: 'modeR3C',
    shortLabel: 'Mode R3C',
    label: 'Mode R3C: Reserved Family Placement',
    summary: 'Independent first-placement tree core with reserved spouse footprints and explicit sibling and cousin spacing.',
    pipeline: {
      stages: [
        'validate-dataset',
        'base-layout',
        'house-anchor-placement',
        'render-tree-preparation',
      ],
      layoutStrategy: 'enhanced',
      houseAnchorStrategy: 'enhanced',
      applyMarriagePairAlignment: false,
      applyCuratedPersonOrder: false,
      applyCuratedPersonOffsets: false,
      layoutComponentSpacing: 96,
      layoutXScale: 1,
      layoutYScale: 1,
      applyHouseSubtreeOffsets: false,
      applyHouseSubtreeVerticalOffset: false,
      applyHouseAnchorYOffset: false,
      houseYOffsetUnit: 1,
      houseYOffsetUnitSource: 'generation',
      houseAnchorVerticalAlignment: 'global-top-row',
      strictAnchorCentering: true,
      applyHouseOrderXResolution: false,
      applyHorizontalDeoverlap: false,
      applyDisconnectedComponentPacking: false,
    },
    render: {
      spouseProjection: {
        enabled: true,
        collapseChildEdges: true,
        duplicateStrategy: 'double-sided',
        parentlessStrategy: 'allow',
        preferSameRowPlacement: true,
      },
      showOverlayRelations: true,
      marriageOverlayStyle: 'rigid',
      showHouseAnchors: true,
    },
  }
}
