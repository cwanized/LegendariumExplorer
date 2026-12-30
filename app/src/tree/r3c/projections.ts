import type { LayoutResult, UUID, ValidationResult } from '../../graph'
import type { CompactBranch } from './compactBranches'
import type { R3FamilyGroup } from '../r3/types'
import type { SpouseProjectionState } from '../treeCore'
import type { R3CLayoutArtifacts, R3CProjectionPlan, R3CProjectionRequirement } from './types'
import type { R3CNodeSize } from './geometry'

export function buildR3CProjectionPlan(
  validation: ValidationResult,
  families: R3FamilyGroup[],
  branches: ReadonlyMap<string, CompactBranch>,
  sizes?: Map<UUID, R3CNodeSize>,
): R3CProjectionPlan {
  const requirementsByMarriageId = new Map<UUID, R3CProjectionRequirement>()
  const slotsByFamilyKey = new Map<string, R3CProjectionPlan['slotsByFamilyKey'] extends Map<string, infer T> ? T : never>()
  const mirroredOwnerSlotsByFamily = new Map<string, R3CProjectionPlan['mirroredOwnerSlotsByFamily'] extends Map<string, infer T> ? T : never>()
  const marriageOnlyContextsByOwnerId = new Map<UUID, R3CProjectionPlan['marriageOnlyContextsByOwnerId'] extends Map<UUID, infer T> ? T : never>()
  const marriages = validation.validOverlayRelations
    .filter((relation) => relation.type === 'marriage')
    .sort((left, right) => {
      const leftYear = left.attributes?.date?.year ?? Number.MAX_SAFE_INTEGER
      const rightYear = right.attributes?.date?.year ?? Number.MAX_SAFE_INTEGER
      return leftYear - rightYear || left.id.localeCompare(right.id)
    })
  const primaryMarriageIdByPersonId = new Map<UUID, UUID>()
  for (const relation of marriages) {
    if (!primaryMarriageIdByPersonId.has(relation.from)) {
      primaryMarriageIdByPersonId.set(relation.from, relation.id)
    }
    if (!primaryMarriageIdByPersonId.has(relation.to)) {
      primaryMarriageIdByPersonId.set(relation.to, relation.id)
    }
  }

  for (const relation of marriages) {
    const relationFamilies = families.filter((family) => (
      family.parentIds.length === 2
      && family.parentIds.includes(relation.from)
      && family.parentIds.includes(relation.to)
      && family.childIds.length > 0
    ))
    if (relationFamilies.length === 0) {
      const fromHasLineage = (validation.parentsByChild.get(relation.from) ?? []).length > 0
      const toHasLineage = (validation.parentsByChild.get(relation.to) ?? []).length > 0
      if (fromHasLineage === toHasLineage) {
        continue
      }

      const ownerId = fromHasLineage ? relation.from : relation.to
      const companionId = ownerId === relation.from ? relation.to : relation.from
      const companionKind = primaryMarriageIdByPersonId.get(companionId) === relation.id ? 'real' : 'projection'
      const contexts = marriageOnlyContextsByOwnerId.get(ownerId) ?? []
      contexts.push({ relationId: relation.id, ownerId, companionId, companionKind })
      contexts.sort((left, right) => left.relationId.localeCompare(right.relationId))
      marriageOnlyContextsByOwnerId.set(ownerId, contexts)
      requirementsByMarriageId.set(relation.id, {
        relationId: relation.id,
        ownerId,
        companionId,
        familyKeys: [],
        sharedChildren: [],
        companionHasOwnLineage: false,
      })
      continue
    }

    const ownerId = relationFamilies[0].ownerId
    const companionId = relation.from === ownerId ? relation.to : relation.from
    const sharedChildren = [...new Set(relationFamilies.flatMap((family) => family.childIds))]
    const requirement = {
      relationId: relation.id,
      ownerId,
      companionId,
      familyKeys: relationFamilies.map((family) => family.key),
      sharedChildren,
      companionHasOwnLineage: (validation.parentsByChild.get(companionId) ?? []).length > 0,
    }
    requirementsByMarriageId.set(relation.id, requirement)

  }

  for (const family of families) {
    if (family.parentIds.length !== 2) {
      continue
    }
    const ownerId = family.ownerId
    const companionId = family.parentIds.find((parentId) => parentId !== ownerId)
    if (!companionId) {
      continue
    }
    const relationId = family.marriage?.id
    const ownerUsesProjection = Boolean(relationId && primaryMarriageIdByPersonId.get(ownerId) !== relationId)
    const ownerHasLineage = (validation.parentsByChild.get(ownerId) ?? []).length > 0
    const companionHasLineage = !branches.has(family.key)
      && (validation.parentsByChild.get(companionId) ?? []).length > 0
    const companionUsesProjection = companionHasLineage
      || Boolean(relationId && primaryMarriageIdByPersonId.get(companionId) !== relationId)
    slotsByFamilyKey.set(family.key, [
      {
        key: `${ownerUsesProjection ? 'projection' : 'owner'}:${family.key}:${ownerId}`,
        familyKey: family.key,
        relationId,
        ownerId,
        companionId,
        personId: ownerId,
        role: 'owner',
        kind: ownerUsesProjection ? 'projection' : 'real',
        x: 0,
        y: 0,
        ...(sizes?.get(ownerId) ?? { width: 176, height: 64 }),
      },
      {
        key: `${companionUsesProjection ? 'projection' : 'companion'}:${family.key}:${companionId}`,
        familyKey: family.key,
        relationId,
        ownerId,
        companionId,
        personId: companionId,
        role: 'companion',
        kind: companionUsesProjection ? 'projection' : 'real',
        x: 0,
        y: 0,
        ...(sizes?.get(companionId) ?? { width: 176, height: 64 }),
      },
    ])

    if (relationId && ownerHasLineage && companionHasLineage) {
      mirroredOwnerSlotsByFamily.set(family.key, {
        key: `projection:${family.key}:${companionId}:${ownerId}`,
        familyKey: family.key,
        relationId,
        ownerId: companionId,
        companionId: ownerId,
        personId: ownerId,
        role: 'companion',
        kind: 'projection',
        x: 0,
        y: 0,
        ...(sizes?.get(ownerId) ?? { width: 176, height: 64 }),
      })
    }
  }

  return {
    requirementsByMarriageId,
    slotsByFamilyKey,
    primaryMarriageIdByPersonId,
    mirroredOwnerSlotsByFamily,
    marriageOnlyContextsByOwnerId,
  }
}

export function buildR3CSpouseProjectionState(
  layout: LayoutResult,
  artifacts: R3CLayoutArtifacts,
): SpouseProjectionState {
  const nodes: SpouseProjectionState['nodes'] = []
  const hiddenChildEdgeKeys = new Set<string>()
  const projectedMarriageIds = new Set<UUID>()

  const projectionSlots = [...artifacts.finalProjectionSlotsByContext.values()]
  for (const slot of projectionSlots) {
      if (!slot.relationId || !slot.companionId) {
        continue
      }
      const requirement = artifacts.projectionPlan.requirementsByMarriageId.get(slot.relationId)
      if (!requirement) {
        continue
      }
      const projectionOwnerId = slot.role === 'owner' ? slot.companionId : slot.ownerId
      const projectedCompanionId = slot.personId
      const ownerNode = layout.nodes.get(projectionOwnerId)
      const side: 'left' | 'right' = ownerNode && slot.x < ownerNode.x ? 'left' : 'right'
      nodes.push({
        relationId: requirement.relationId,
        ownerId: projectionOwnerId,
        companionId: projectedCompanionId,
        sharedChildren: [...requirement.sharedChildren],
        x: slot.x,
        y: slot.y,
        width: slot.width,
        height: slot.height,
        side,
        isPlannedSlot: true,
      })
      projectedMarriageIds.add(requirement.relationId)
      for (const childId of requirement.sharedChildren) {
        hiddenChildEdgeKeys.add(`${projectedCompanionId}|${childId}`)
      }
  }

  return { hiddenChildEdgeKeys, projectedMarriageIds, nodes }
}
