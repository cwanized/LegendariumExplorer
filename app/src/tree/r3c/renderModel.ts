import type { HouseDefinitions, LayoutResult, PositionedNode, Relation, UUID, ValidationResult } from '../../graph'
import type { R3ConnectorAnchor, R3ConnectorGroupModel, R3ConnectorSegment } from '../r3/connectorModel'
import { buildHouseAnchors } from '../treeCore'
import type { BiologicalChildGroup, HouseAnchor, SpouseProjectionState } from '../treeCore'
import { getModeR3CLayoutArtifacts } from './placement'
import { buildR3CSpouseProjectionState } from './projections'
import type { R3CVisibleParentSlot } from './types'

const HOUSE_ANCHOR_COLUMN_WIDTH = 220

export function buildModeR3CHouseAnchors(
  validation: ValidationResult,
  layout: LayoutResult,
  houseDefinitions: HouseDefinitions,
): HouseAnchor[] {
  const houseAnchorPlacements = getModeR3CLayoutArtifacts(layout)?.houseAnchorPlacements ?? []
  if (houseAnchorPlacements.length > 0) {
    return houseAnchorPlacements
      .map((placement) => {
        const anchorNodes = placement.connectorNodeIds
          .map((personId) => layout.nodes.get(personId))
          .filter((node): node is PositionedNode => node !== undefined)
        if (anchorNodes.length === 0) {
          return null
        }
        const centerX = placement.centerColumn * HOUSE_ANCHOR_COLUMN_WIDTH
        return {
          houseId: placement.houseId,
          displayName: placement.displayName,
          memberIds: placement.memberIds,
          connectorNodeIds: placement.connectorNodeIds,
          x: centerX - placement.width / 2,
          y: Math.min(...anchorNodes.map((node) => node.y)) - 86,
          width: placement.width,
          height: placement.height,
        }
      })
      .filter((anchor): anchor is HouseAnchor => anchor !== null)
  }

  return buildHouseAnchors(validation, layout, houseDefinitions, {
    strategy: 'enhanced',
    applyHouseLayoutYOffset: false,
    preserveIdealCenterX: true,
    verticalAlignment: 'global-top-row',
    includeLaterTiers: false,
  })
}

export function buildModeR3CBiologicalChildGroups(
  relations: Relation[],
  layout: LayoutResult,
): BiologicalChildGroup[] {
  const artifacts = getModeR3CLayoutArtifacts(layout)
  if (!artifacts) {
    return []
  }

  const relationIdsByParentChild = new Map<string, UUID[]>()
  for (const relation of relations) {
    const key = `${relation.from}|${relation.to}`
    const relationIds = relationIdsByParentChild.get(key) ?? []
    relationIds.push(relation.id)
    relationIdsByParentChild.set(key, relationIds)
  }

  return artifacts.familyPlacements
    .map((placement) => {
      const slots = artifacts.visibleParentSlotsByFamily.get(placement.key) ?? []
      const parentNodes = slots
        .map((slot) => slotAsNode(slot))
        .sort((left, right) => left.x - right.x || left.id.localeCompare(right.id))
      const childNodes = placement.childIds
        .map((childId) => layout.nodes.get(childId))
        .filter((node): node is PositionedNode => node !== undefined)
        .sort((left, right) => left.x - right.x || left.id.localeCompare(right.id))
      if (parentNodes.length === 0 || childNodes.length === 0) {
        return null
      }

      const parentBottomY = Math.max(...parentNodes.map((node) => node.y + node.height))
      const childTopY = Math.min(...childNodes.map((node) => node.y))
      const junctionY = Math.min(childTopY - 52, parentBottomY + 48)
      const siblingY = Math.max(junctionY + 18, childTopY - 20)
      const relationIds = placement.childIds.flatMap((childId) => placement.parentIds.flatMap((parentId) => relationIdsByParentChild.get(`${parentId}|${childId}`) ?? []))

      return {
        key: placement.key,
        parentIds: placement.parentIds,
        childIds: placement.childIds,
        relationIds: [...new Set(relationIds)].sort((left, right) => left.localeCompare(right)),
        junctionX: parentNodes.length === 1
          ? parentNodes[0].x + parentNodes[0].width / 2
          : (Math.min(...parentNodes.map((node) => node.x + node.width / 2)) + Math.max(...parentNodes.map((node) => node.x + node.width / 2))) / 2,
        junctionY,
        siblingY,
        parentNodes,
        childNodes,
      }
    })
    .filter((group): group is BiologicalChildGroup => group !== null)
    .sort((left, right) => left.junctionY - right.junctionY || left.key.localeCompare(right.key))
}

export function buildModeR3CSpouseProjectionState(
  layout: LayoutResult,
): SpouseProjectionState {
  const artifacts = getModeR3CLayoutArtifacts(layout)
  return artifacts
    ? buildR3CSpouseProjectionState(layout, artifacts)
    : { hiddenChildEdgeKeys: new Set<string>(), projectedMarriageIds: new Set<UUID>(), nodes: [] }
}

export function buildModeR3CParentAnchorsByKey({
  biologicalChildGroups,
  layout,
  overlayEnabled,
}: {
  biologicalChildGroups: BiologicalChildGroup[]
  layout: LayoutResult
  overlayEnabled: boolean
}): Map<string, R3ConnectorAnchor[]> {
  const artifacts = getModeR3CLayoutArtifacts(layout)
  const anchorsByKey = new Map<string, R3ConnectorAnchor[]>()

  for (const group of biologicalChildGroups) {
    const slots = overlayEnabled ? artifacts?.visibleParentSlotsByFamily.get(group.key) : undefined
    if (slots && slots.length === group.parentIds.length) {
      anchorsByKey.set(group.key, slots.map((slot) => slotAsAnchor(slot)))
      continue
    }

    anchorsByKey.set(group.key, group.parentIds.flatMap((parentId) => {
      const node = layout.nodes.get(parentId)
      return node ? [nodeAsAnchor(node)] : []
    }))
  }

  return anchorsByKey
}

export function buildModeR3CConnectorModel(
  biologicalChildGroups: BiologicalChildGroup[],
  parentAnchorsByKey: Map<string, R3ConnectorAnchor[]>,
): Map<string, R3ConnectorGroupModel> {
  const modelsByGroupKey = new Map<string, R3ConnectorGroupModel>()

  for (const group of biologicalChildGroups) {
    const parentAnchors = parentAnchorsByKey.get(group.key) ?? []
    if (parentAnchors.length === 0 || group.childNodes.length === 0) {
      continue
    }

    const childCenters = group.childNodes.map((node) => node.x + node.width / 2)
    const parentCenters = parentAnchors.map((anchor) => anchor.x + anchor.width / 2)
    const renderedJunctionX = parentCenters.length === 1
      ? parentCenters[0]
      : (Math.min(...parentCenters) + Math.max(...parentCenters)) / 2
    const parentSegments = parentAnchors.flatMap((anchor) => {
      const parentCenterX = anchor.x + anchor.width / 2
      const segments: R3ConnectorSegment[] = [{
        x1: parentCenterX,
        y1: anchor.y + anchor.height,
        x2: parentCenterX,
        y2: group.junctionY,
      }]
      if (Math.abs(parentCenterX - renderedJunctionX) > 0.5) {
        segments.push({
          x1: parentCenterX,
          y1: group.junctionY,
          x2: renderedJunctionX,
          y2: group.junctionY,
        })
      }
      return segments.map((segment) => ({ ...segment, parentId: anchor.parentId }))
    })

    const hasMultipleChildren = group.childNodes.length > 1
    const trunkSegment = hasMultipleChildren && group.siblingY > group.junctionY
      ? {
          x1: renderedJunctionX,
          y1: group.junctionY,
          x2: renderedJunctionX,
          y2: group.siblingY,
        }
      : null
    const siblingSegment = hasMultipleChildren
      ? {
          x1: Math.min(...childCenters),
          y1: group.siblingY,
          x2: Math.max(...childCenters),
          y2: group.siblingY,
        }
      : null

    const childConnectors = group.childNodes.map((node) => {
      const childCenterX = node.x + node.width / 2
      if (hasMultipleChildren) {
        return {
          childId: node.id,
          segments: [{
            x1: childCenterX,
            y1: group.siblingY,
            x2: childCenterX,
            y2: node.y,
          }],
        }
      }

      const approachY = Math.max(group.junctionY + 1, Math.min(group.siblingY, node.y - 1))
      const segments: R3ConnectorSegment[] = []
      if (approachY > group.junctionY) {
        segments.push({
          x1: renderedJunctionX,
          y1: group.junctionY,
          x2: renderedJunctionX,
          y2: approachY,
        })
      }
      if (Math.abs(childCenterX - renderedJunctionX) > 0.5) {
        segments.push({
          x1: renderedJunctionX,
          y1: approachY,
          x2: childCenterX,
          y2: approachY,
        })
      }
      segments.push({
        x1: childCenterX,
        y1: approachY,
        x2: childCenterX,
        y2: node.y,
      })
      return { childId: node.id, segments }
    })

    modelsByGroupKey.set(group.key, {
      renderedJunctionX,
      parentSegments,
      trunkSegment,
      siblingSegment,
      childConnectors,
    })
  }

  return modelsByGroupKey
}

function slotAsNode(slot: R3CVisibleParentSlot): PositionedNode {
  return {
    id: slot.personId,
    x: slot.x,
    y: slot.y,
    width: slot.width,
    height: slot.height,
  }
}

function slotAsAnchor(slot: R3CVisibleParentSlot): R3ConnectorAnchor {
  return {
    key: `${slot.kind}:${slot.key}`,
    parentId: slot.personId,
    x: slot.x,
    y: slot.y,
    width: slot.width,
    height: slot.height,
    isProjection: slot.kind === 'projection',
  }
}

function nodeAsAnchor(node: PositionedNode): R3ConnectorAnchor {
  return {
    key: `main:${node.id}`,
    parentId: node.id,
    x: node.x,
    y: node.y,
    width: node.width,
    height: node.height,
    isProjection: false,
  }
}
