import type { TreeModeId } from '../ui/workspaceTypes'
import { createModeCDefinition } from './modeC'
import { createModeDDefinition } from './modeD'
import { createModeRDefinition } from './modeR'
import { createModeR2Definition } from './modeR2'
import { createModeR3Definition } from './modeR3'
import { createModeR3BDefinition } from './modeR3B'
import { createModeR3CDefinition } from './modeR3C'

export type TreePipelineStage =
  | 'validate-dataset'
  | 'base-layout'
  | 'single-child-centering'
  | 'two-parent-child-axis-alignment'
  | 'marriage-pair-alignment'
  | 'curated-person-order'
  | 'curated-person-offsets'
  | 'house-subtree-offsets'
  | 'house-anchor-placement'
  | 'render-tree-preparation'

export type TreeLayoutStrategy = 'legacy' | 'enhanced'
export type TreeHouseAnchorStrategy = 'legacy' | 'enhanced'
export type TreeMarriageOverlayStyle = 'dashed' | 'rigid'
export type TreeHouseYOffsetUnitSource = 'fixed' | 'generation'
export type TreeHouseAnchorVerticalAlignment = 'global-top-row' | 'founder-top-row'
export type TreeProjectionDuplicateStrategy = 'none' | 'single-sided' | 'double-sided'
export type TreeProjectionParentlessStrategy = 'allow' | 'suppress'

export type TreeSpouseProjectionPolicy = {
  enabled: boolean
  collapseChildEdges: boolean
  duplicateStrategy: TreeProjectionDuplicateStrategy
  parentlessStrategy: TreeProjectionParentlessStrategy
  preferSameRowPlacement: boolean
}

export type TreeModeDefinition = {
  id: TreeModeId
  shortLabel: string
  label: string
  summary: string
  pipeline: {
    stages: TreePipelineStage[]
    layoutStrategy: TreeLayoutStrategy
    houseAnchorStrategy: TreeHouseAnchorStrategy
    applyMarriagePairAlignment: boolean
    applyCuratedPersonOrder: boolean
    applyCuratedPersonOffsets: boolean
    layoutComponentSpacing: number
    layoutXScale: number
    layoutYScale: number
    applyHouseSubtreeOffsets: boolean
    applyHouseSubtreeVerticalOffset: boolean
    applyHouseAnchorYOffset: boolean
    houseYOffsetUnit: number
    houseYOffsetUnitSource: TreeHouseYOffsetUnitSource
    houseAnchorVerticalAlignment: TreeHouseAnchorVerticalAlignment
    strictAnchorCentering: boolean
    applyHouseOrderXResolution: boolean
    applyHorizontalDeoverlap: boolean
    applyDisconnectedComponentPacking: boolean
  }
  render: {
    spouseProjection: TreeSpouseProjectionPolicy
    showOverlayRelations: boolean
    marriageOverlayStyle: TreeMarriageOverlayStyle
    showHouseAnchors: boolean
  }
}

export type TreeModeOption = {
  value: TreeModeId
  label: string
}

const treeModeDefinitions: TreeModeDefinition[] = [
  createModeR2Definition(),
  createModeR3Definition(),
  createModeR3BDefinition(),
  createModeR3CDefinition(),
  createModeRDefinition(),
  createModeCDefinition(),
  createModeDDefinition(),
  {
    id: 'mode0',
    shortLabel: 'Mode 0',
    label: 'Mode 0: Frozen Reference',
    summary: 'Legacy reference path for comparison only.',
    pipeline: {
      stages: [
        'validate-dataset',
        'base-layout',
        'single-child-centering',
        'marriage-pair-alignment',
        'house-anchor-placement',
        'render-tree-preparation',
      ],
      layoutStrategy: 'legacy',
      houseAnchorStrategy: 'legacy',
      applyMarriagePairAlignment: true,
      applyCuratedPersonOrder: false,
      applyCuratedPersonOffsets: false,
      layoutComponentSpacing: 220,
      layoutXScale: 1,
      layoutYScale: 1,
      applyHouseSubtreeOffsets: true,
      applyHouseSubtreeVerticalOffset: true,
      applyHouseAnchorYOffset: false,
      houseYOffsetUnit: 72,
      houseYOffsetUnitSource: 'fixed',
      houseAnchorVerticalAlignment: 'global-top-row',
      strictAnchorCentering: false,
      applyHouseOrderXResolution: false,
      applyHorizontalDeoverlap: false,
      applyDisconnectedComponentPacking: false,
    },
    render: {
      spouseProjection: {
        enabled: true,
        collapseChildEdges: true,
        duplicateStrategy: 'single-sided',
        parentlessStrategy: 'allow',
        preferSameRowPlacement: false,
      },
      showOverlayRelations: true,
      marriageOverlayStyle: 'dashed',
      showHouseAnchors: true,
    },
  },
  {
    id: 'modeA',
    shortLabel: 'Mode A',
    label: 'Mode A: Family Line',
    summary: 'Family-centered layout with stable partner cards and no house reflow.',
    pipeline: {
      stages: [
        'validate-dataset',
        'base-layout',
        'single-child-centering',
        'marriage-pair-alignment',
        'house-anchor-placement',
        'render-tree-preparation',
      ],
      layoutStrategy: 'legacy',
      houseAnchorStrategy: 'legacy',
      applyMarriagePairAlignment: true,
      applyCuratedPersonOrder: true,
      applyCuratedPersonOffsets: false,
      layoutComponentSpacing: 220,
      layoutXScale: 1,
      layoutYScale: 1,
      applyHouseSubtreeOffsets: false,
      applyHouseSubtreeVerticalOffset: false,
      applyHouseAnchorYOffset: false,
      houseYOffsetUnit: 18,
      houseYOffsetUnitSource: 'fixed',
      houseAnchorVerticalAlignment: 'founder-top-row',
      strictAnchorCentering: true,
      applyHouseOrderXResolution: false,
      applyHorizontalDeoverlap: false,
      applyDisconnectedComponentPacking: false,
    },
    render: {
      spouseProjection: {
        enabled: false,
        collapseChildEdges: true,
        duplicateStrategy: 'none',
        parentlessStrategy: 'allow',
        preferSameRowPlacement: false,
      },
      showOverlayRelations: true,
      marriageOverlayStyle: 'rigid',
      showHouseAnchors: true,
    },
  },
  {
    id: 'mode1',
    shortLabel: 'Mode 1',
    label: 'Mode 1: Partner Projection',
    summary: 'Legacy baseline geometry with house start-anchor and subtree Y semantics.',
    pipeline: {
      stages: [
        'validate-dataset',
        'base-layout',
        'single-child-centering',
        'marriage-pair-alignment',
        'house-anchor-placement',
        'render-tree-preparation',
      ],
      layoutStrategy: 'legacy',
      houseAnchorStrategy: 'legacy',
      applyMarriagePairAlignment: true,
      applyCuratedPersonOrder: false,
      applyCuratedPersonOffsets: false,
      layoutComponentSpacing: 220,
      layoutXScale: 1,
      layoutYScale: 1,
      applyHouseSubtreeOffsets: false,
      applyHouseSubtreeVerticalOffset: false,
      applyHouseAnchorYOffset: false,
      houseYOffsetUnit: 72,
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
        duplicateStrategy: 'single-sided',
        parentlessStrategy: 'allow',
        preferSameRowPlacement: false,
      },
      showOverlayRelations: true,
      marriageOverlayStyle: 'dashed',
      showHouseAnchors: true,
    },
  },
  {
    id: 'mode2',
    shortLabel: 'Mode 2',
    label: 'Mode 2: Bloodline Rigid',
    summary: 'Marriage shown as direct overlay without reflow.',
    pipeline: {
      stages: [
        'validate-dataset',
        'base-layout',
        'single-child-centering',
        'marriage-pair-alignment',
        'curated-person-order',
        'curated-person-offsets',
        'house-subtree-offsets',
        'house-anchor-placement',
        'render-tree-preparation',
      ],
      layoutStrategy: 'enhanced',
      houseAnchorStrategy: 'enhanced',
      applyMarriagePairAlignment: true,
      applyCuratedPersonOrder: true,
      applyCuratedPersonOffsets: true,
      layoutComponentSpacing: 220,
      layoutXScale: 1,
      layoutYScale: 1,
      applyHouseSubtreeOffsets: true,
      applyHouseSubtreeVerticalOffset: true,
      applyHouseAnchorYOffset: false,
      houseYOffsetUnit: 170,
      houseYOffsetUnitSource: 'fixed',
      houseAnchorVerticalAlignment: 'global-top-row',
      strictAnchorCentering: false,
      applyHouseOrderXResolution: false,
      applyHorizontalDeoverlap: true,
      applyDisconnectedComponentPacking: false,
    },
    render: {
      spouseProjection: {
        enabled: false,
        collapseChildEdges: true,
        duplicateStrategy: 'none',
        parentlessStrategy: 'allow',
        preferSameRowPlacement: false,
      },
      showOverlayRelations: true,
      marriageOverlayStyle: 'rigid',
      showHouseAnchors: true,
    },
  },
]

const treeModeDefinitionById = new Map(treeModeDefinitions.map((definition) => [definition.id, definition]))

export const treeModeOptions: TreeModeOption[] = treeModeDefinitions.map((definition) => ({
  value: definition.id,
  label: definition.shortLabel,
}))

export function getTreeModeDefinition(mode: TreeModeId): TreeModeDefinition {
  return treeModeDefinitionById.get(mode) ?? treeModeDefinitions[0]
}