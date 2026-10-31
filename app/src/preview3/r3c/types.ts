import type { PositionedNode, UUID } from '../../graph'
import type { R3HouseAnchorPlacement } from '../r3/types'

export type R3CVisibleParentSlot = {
  key: string
  familyKey: string
  relationId?: UUID
  ownerId: UUID
  companionId?: UUID
  personId: UUID
  role: 'owner' | 'companion'
  kind: 'real' | 'projection'
  x: number
  y: number
  width: number
  height: number
}

export type R3CFamilyPlacement = {
  key: string
  parentIds: UUID[]
  childIds: UUID[]
  ownerId: UUID
  axisX: number
  parentRow: number
  childRow: number
}

export type R3CProjectionRequirement = {
  relationId: UUID
  ownerId: UUID
  companionId: UUID
  familyKeys: string[]
  sharedChildren: UUID[]
  companionHasOwnLineage: boolean
}

export type R3CMarriageOnlyContext = {
  relationId: UUID
  ownerId: UUID
  companionId: UUID
  companionKind: 'real' | 'projection'
}

export type R3CProjectionPlan = {
  requirementsByMarriageId: Map<UUID, R3CProjectionRequirement>
  slotsByFamilyKey: Map<string, R3CVisibleParentSlot[]>
  primaryMarriageIdByPersonId: Map<UUID, UUID>
  mirroredOwnerSlotsByFamily: Map<string, R3CVisibleParentSlot>
  marriageOnlyContextsByOwnerId: Map<UUID, R3CMarriageOnlyContext[]>
}

export type R3CLayoutArtifacts = {
  familyPlacements: R3CFamilyPlacement[]
  houseAnchorPlacements: R3HouseAnchorPlacement[]
  rowByPersonId: Map<UUID, number>
  visibleParentSlotsByFamily: Map<string, R3CVisibleParentSlot[]>
  marriageOnlySlotsByContext: Map<string, R3CVisibleParentSlot>
  finalProjectionSlotsByContext: Map<string, R3CVisibleParentSlot>
  projectionPlan: R3CProjectionPlan
  normalizationOffsetX: number
  normalizationOffsetY: number
}

export type R3CProjectionPlacement = {
  relationId: UUID
  ownerId: UUID
  companionId: UUID
  sharedChildren: UUID[]
  x: number
  y: number
  width: number
  height: number
  side: 'left' | 'right'
  isPlannedSlot: true
}

export type R3CLayoutResult = {
  nodes: Map<UUID, PositionedNode>
  artifacts: R3CLayoutArtifacts
}
