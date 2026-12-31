import type { HouseDefinitions, LayoutResult, PositionedNode, UUID, ValidationResult } from '../../graph'
import { buildBiologicalFamilies } from '../r3/families'
import { createHouseLookup } from '../r3/houses'
import { sortPersonIdsForR3 } from '../r3/sorting'
import { buildGenerationRows } from '../r3/generation'
import { placeCreationRows } from './creationRows'
import type { R3FamilyGroup, R3HouseAnchorPlacement } from '../r3/types'
import { buildR3CProjectionPlan } from './projections'
import { planCompactBranches } from './compactBranches'
import { areBiologicalSiblings } from './familyRelationships'
import type { R3CLayoutArtifacts, R3CFamilyPlacement, R3CVisibleParentSlot } from './types'
import { measureR3CNodes, reserveR3CRows, type R3CNodeSizer } from './geometry'

const TILE_HEIGHT = 64
const ROW_HEIGHT = 192
const HOUSE_ANCHOR_COLUMN_WIDTH = 220
const PARTNER_GAP = 24
const UNCONNECTED_STACK_GAP = TILE_HEIGHT * 0.25
const OUTER_PADDING = 40
const ERA_ORDER = ['Years of the Trees', 'First Age', 'Second Age', 'Third Age', 'Fourth Age']
const artifactsByNodes = new WeakMap<Map<UUID, PositionedNode>, R3CLayoutArtifacts>()

type Footprint = {
  left: number
  right: number
}

type SiblingRowLayout = Footprint & {
  centerOffsets: number[]
}

type FamilyContextPlan = {
  attachedRoot?: { id: UUID; centerOffset: number }
  ownerSlotX: number
  companionSlotX: number | null
  familyAxisX: number
  minX: number
  maxX: number
}

export function buildModeR3CLayout(
  validation: ValidationResult,
  houseDefinitions: HouseDefinitions,
  options?: { getNodeSize?: R3CNodeSizer },
): LayoutResult {
  const { sizes, width: TILE_WIDTH } = measureR3CNodes(validation, options?.getNodeSize)
  const SIBLING_GAP = TILE_WIDTH * 0.25
  const COUSIN_GAP = TILE_WIDTH * 0.9
  const ROOT_GAP = TILE_WIDTH * 0.75
  const orderedPersonIds = sortPersonIdsForR3(validation.persons.map((person) => person.id), validation.personById)
  const biologicalFamilies = buildBiologicalFamilies(validation)
  const branches = planCompactBranches(validation, biologicalFamilies)
  const byHost = new Map([...branches.values()].map((branch) => [branch.hostId, branch]))
  const families = biologicalFamilies.map((group) => {
    // Keep the partner outside the sibling bar; preserve all other siblings' order.
    const host = group.childIds.find((id) => byHost.has(id))
    const family = host && group.childIds[0] !== host
      ? { ...group, childIds: [host, ...group.childIds.filter((id) => id !== host)] }
      : group
    const branch = branches.get(family.key)
    if (branch) return { ...family, ownerId: branch.hostId }
    if (family.parentIds.length !== 2) {
      return family
    }
    const lineageParents = family.parentIds.filter((parentId) => (validation.parentsByChild.get(parentId) ?? []).length > 0)
    return lineageParents.length === 1 && family.ownerId !== lineageParents[0]
      ? { ...family, ownerId: lineageParents[0] }
      : family
  })
  const projectionPlan = buildR3CProjectionPlan(validation, families, branches, sizes)
  const houseLookup = createHouseLookup(houseDefinitions, validation.personById)
  const rowByPersonId = buildGenerationRows({ validation, orderedPersonIds, houseDefinitions, houseLookup })
  const attachedRoots = new Set<UUID>()
  for (const { hostId, partnerId, origin, grandparentId } of branches.values()) {
    const row = rowByPersonId.get(hostId)!
    rowByPersonId.set(partnerId, row)
    if (grandparentId) {
      rowByPersonId.set(grandparentId, row - 2)
      attachedRoots.add(grandparentId)
    }
    for (const id of origin.parentIds) {
      rowByPersonId.set(id, row - 1)
      attachedRoots.add(id)
    }
  }
  // Reserve height only after the attached parents have their final generation.
  const rowTops = reserveR3CRows(rowByPersonId, sizes, projectionPlan, Boolean(options?.getNodeSize))
  const createNode = (personId: UUID, centerX: number, row: number): PositionedNode => ({
    id: personId,
    x: centerX - TILE_WIDTH / 2,
    y: rowTops.get(row) ?? row * ROW_HEIGHT,
    ...sizes.get(personId)!,
  })
  const familiesByOwnerId = new Map<UUID, R3FamilyGroup[]>()

  for (const family of families) {
    const owned = familiesByOwnerId.get(family.ownerId) ?? []
    owned.push(family)
    familiesByOwnerId.set(family.ownerId, owned)
  }

  function siblingRow(childIds: UUID[]) {
    const profiles = childIds.map(resolveFootprint)
    const continuing = childIds.filter((id) => familiesByOwnerId.get(id)?.length)
    if (childIds.length < 2 || continuing.length !== 1 || childIds.some((id) => byHost.has(id))) {
      return layoutSiblingRow(profiles, SIBLING_GAP)
    }

    // Only the local owner needs a narrower profile. Other siblings already reserve just their slots.
    const ownerId = continuing[0]
    const contexts = [...getFamilyContextPlans(ownerId).values()]
    // A child's docked parents also occupy this row, outside the partner slots.
    if (contexts.some((context) => context.attachedRoot)) return layoutSiblingRow(profiles, SIBLING_GAP)
    const slots = contexts.flatMap(({ ownerSlotX, companionSlotX }) => [ownerSlotX, companionSlotX ?? ownerSlotX])
    const mirroredCount = [...projectionPlan.mirroredOwnerSlotsByFamily.values()]
      .filter((slot) => slot.ownerId === ownerId).length
    const rowProfiles = profiles.slice()
    rowProfiles[childIds.indexOf(ownerId)] = {
      left: TILE_WIDTH / 2 - Math.min(0, ...slots),
      right: TILE_WIDTH / 2 + Math.max(mirroredCount * (TILE_WIDTH + PARTNER_GAP), ...slots),
    }
    return layoutSiblingRow(profiles, SIBLING_GAP, rowProfiles)
  }

  const footprintCache = new Map<UUID, Footprint>()
  const familyContextPlansByOwnerId = new Map<UUID, Map<string, FamilyContextPlan>>()
  const mirroredOwnerSlotsByFamily = new Map<string, R3CVisibleParentSlot>()
  const resolvingFootprints = new Set<UUID>()
  const resolveFootprint = (personId: UUID): Footprint => {
    const cached = footprintCache.get(personId)
    if (cached) {
      return cached
    }
    if (resolvingFootprints.has(personId)) {
      return { left: TILE_WIDTH / 2, right: TILE_WIDTH / 2 }
    }

    resolvingFootprints.add(personId)
    const contexts = getFamilyContextPlans(personId)
    const mirroredSlots = [...projectionPlan.mirroredOwnerSlotsByFamily.values()]
      .filter((slot) => slot.ownerId === personId)
      .sort((left, right) => left.familyKey.localeCompare(right.familyKey))
    const minX = Math.min(0, ...[...contexts.values()].map((context) => context.minX))
    const mirroredMaxX = mirroredSlots.map((_, index) => TILE_WIDTH + PARTNER_GAP + index * (TILE_WIDTH + PARTNER_GAP) + TILE_WIDTH)
    const maxX = Math.max(TILE_WIDTH, ...[...contexts.values()].map((context) => context.maxX), ...mirroredMaxX)

    resolvingFootprints.delete(personId)
    const footprint = {
      left: TILE_WIDTH / 2 - minX,
      right: maxX - TILE_WIDTH / 2,
    }
    footprintCache.set(personId, footprint)
    return footprint
  }

  function getFamilyContextPlans(personId: UUID): Map<string, FamilyContextPlan> {
    const cached = familyContextPlansByOwnerId.get(personId)
    if (cached) {
      return cached
    }

    const contexts = new Map<string, FamilyContextPlan>()
    const ownedFamilies = familiesByOwnerId.get(personId) ?? []
    let minX = 0
    let maxX = TILE_WIDTH

    ownedFamilies.forEach((family, familyIndex) => {
      const plannedSlots = projectionPlan.slotsByFamilyKey.get(family.key) ?? []
      const ownerIsProjection = plannedSlots.some((slot) => slot.role === 'owner' && slot.kind === 'projection')
      const hasCompanion = family.parentIds.length === 2
      let ownerSlotX = 0
      let companionSlotX: number | null = null

      if (hasCompanion && ownerIsProjection) {
        const previousFamily = ownedFamilies[familyIndex - 1]
        const contextGap = previousFamily && hasDirectCousinBranches(previousFamily, family, validation, families)
          ? COUSIN_GAP
          : SIBLING_GAP
        ownerSlotX = maxX + contextGap
        companionSlotX = ownerSlotX + TILE_WIDTH + PARTNER_GAP
      } else if (hasCompanion) {
        companionSlotX = -TILE_WIDTH - PARTNER_GAP
      } else if (familyIndex > 0) {
        ownerSlotX = maxX + SIBLING_GAP
      }

      const ownerCenterOffset = ownerSlotX + TILE_WIDTH / 2
      const companionCenterOffset = companionSlotX === null ? null : companionSlotX + TILE_WIDTH / 2
      let familyAxisX = companionCenterOffset === null
        ? ownerCenterOffset
        : (ownerCenterOffset + companionCenterOffset) / 2
      const childBounds = siblingRow(family.childIds)

      if (ownerIsProjection && familyIndex > 0) {
        const hasEarlierCousinContext = ownedFamilies
          .slice(0, familyIndex)
          .some((previousFamily) => hasDirectCousinBranches(previousFamily, family, validation, families))
        const contextGap = hasEarlierCousinContext
          ? COUSIN_GAP
          : SIBLING_GAP
        const requiredChildLeft = maxX + contextGap
        const actualChildLeft = familyAxisX - childBounds.left
        const contextShift = Math.max(0, requiredChildLeft - actualChildLeft)
        ownerSlotX += contextShift
        if (companionSlotX !== null) {
          companionSlotX += contextShift
        }
        familyAxisX += contextShift
      }

      // Reserve the partner's parents beside the host's parents, before any root is placed.
      const branch = byHost.get(family.childIds[0])
      let attachedRoot: FamilyContextPlan['attachedRoot']
      let leftEdge = Math.min(ownerSlotX, companionSlotX ?? ownerSlotX)
      if (branch) {
        const span = (branch.origin.parentIds.length - 1) * (TILE_WIDTH + PARTNER_GAP)
        const partnerCenter = familyAxisX + childBounds.centerOffsets[0] - TILE_WIDTH - PARTNER_GAP
        const axis = Math.min(partnerCenter, leftEdge - SIBLING_GAP - (span + TILE_WIDTH) / 2)
        attachedRoot = { id: branch.grandparentId ?? branch.origin.ownerId, centerOffset: axis + span / 2 }
        leftEdge = axis - (span + TILE_WIDTH) / 2
      }
      const contextMinX = Math.min(leftEdge, familyAxisX - childBounds.left)
      const contextMaxX = Math.max(ownerSlotX + TILE_WIDTH, (companionSlotX ?? ownerSlotX) + TILE_WIDTH, familyAxisX + childBounds.right)
      contexts.set(family.key, {
        attachedRoot,
        ownerSlotX,
        companionSlotX,
        familyAxisX,
        minX: contextMinX,
        maxX: contextMaxX,
      })
      minX = Math.min(minX, contextMinX)
      maxX = Math.max(maxX, contextMaxX)

    })

    const marriageOnlyContexts = projectionPlan.marriageOnlyContextsByOwnerId.get(personId) ?? []
    marriageOnlyContexts.forEach((context, contextIndex) => {
      const companionSlotX = maxX + PARTNER_GAP + contextIndex * (TILE_WIDTH + PARTNER_GAP)
      const contextKey = `marriage:${context.relationId}`
      contexts.set(contextKey, {
        ownerSlotX: 0,
        companionSlotX,
        familyAxisX: (TILE_WIDTH / 2 + companionSlotX + TILE_WIDTH / 2) / 2,
        minX: 0,
        maxX: companionSlotX + TILE_WIDTH,
      })
      maxX = companionSlotX + TILE_WIDTH
    })

    familyContextPlansByOwnerId.set(personId, contexts)
    return contexts
  }

  function getFounderAxisOffset(personId: UUID): number {
    const founderPairFamily = (familiesByOwnerId.get(personId) ?? []).find((family) => (
      family.parentIds.length === 2
      && family.parentIds.every((parentId) => (validation.parentsByChild.get(parentId) ?? []).length === 0)
    ))
    if (!founderPairFamily) {
      return 0
    }
    const familyContext = getFamilyContextPlans(personId).get(founderPairFamily.key)
    return familyContext ? familyContext.familyAxisX - TILE_WIDTH / 2 : 0
  }

  function getSymmetricFootprintRadius(personId: UUID, footprint: Footprint): number {
    const axisOffset = getFounderAxisOffset(personId)
    const leftFromAxis = Math.max(0, footprint.left + axisOffset)
    const rightFromAxis = Math.max(0, footprint.right - axisOffset)
    return Math.max(leftFromAxis, rightFromAxis)
  }

  const rootIds = orderedPersonIds.filter((personId) => (validation.parentsByChild.get(personId) ?? []).length === 0)
  const attachedParentlessPartners = new Set<UUID>()
  for (const family of families) {
    if (family.parentIds.length !== 2) {
      continue
    }
    const companionId = family.parentIds.find((parentId) => parentId !== family.ownerId)
    if (companionId && (validation.parentsByChild.get(companionId) ?? []).length === 0) {
      attachedParentlessPartners.add(companionId)
    }
  }
  for (const contexts of projectionPlan.marriageOnlyContextsByOwnerId.values()) {
    for (const context of contexts) {
      if (context.companionKind === 'real') {
        attachedParentlessPartners.add(context.companionId)
      }
    }
  }
  const overlayConnectedPersonIds = new Set<UUID>()
  for (const relation of validation.validOverlayRelations) {
    overlayConnectedPersonIds.add(relation.from)
    overlayConnectedPersonIds.add(relation.to)
  }
  const isolatedPersonIds = new Set(orderedPersonIds.filter((personId) => (
    (validation.parentsByChild.get(personId) ?? []).length === 0
    && (validation.childrenByParent.get(personId) ?? []).length === 0
    && !overlayConnectedPersonIds.has(personId)
  )))
  const roots = rootIds.filter((rootId) => !attachedRoots.has(rootId) && !attachedParentlessPartners.has(rootId) && !isolatedPersonIds.has(rootId))
  const positionedNodes = new Map<UUID, PositionedNode>()
  const visibleParentSlotsByFamily = new Map<string, R3CVisibleParentSlot[]>()
  const marriageOnlySlotsByContext = new Map<string, R3CVisibleParentSlot>()
  const familyPlacements: R3CFamilyPlacement[] = []
  const placed = new Set<UUID>()

  const placePerson = (personId: UUID, centerX: number): void => {
    const row = rowByPersonId.get(personId) ?? 1
    if (!positionedNodes.has(personId)) {
      positionedNodes.set(personId, createNode(personId, centerX, row))
    }
    if (placed.has(personId)) {
      return
    }
    placed.add(personId)

    const ownerNode = positionedNodes.get(personId)!
    const mirroredSlots = [...projectionPlan.mirroredOwnerSlotsByFamily.values()]
      .filter((slot) => slot.ownerId === personId)
      .sort((left, right) => left.familyKey.localeCompare(right.familyKey))
    mirroredSlots.forEach((slot, index) => {
      mirroredOwnerSlotsByFamily.set(slot.familyKey, {
        ...slot,
        x: ownerNode.x + TILE_WIDTH + PARTNER_GAP + index * (TILE_WIDTH + PARTNER_GAP),
        y: ownerNode.y,
      })
    })
    const ownedFamilies = familiesByOwnerId.get(personId) ?? []
    ownedFamilies.forEach((family) => {
      const relationSlots = projectionPlan.slotsByFamilyKey.get(family.key) ?? []
      const context = getFamilyContextPlans(personId).get(family.key)
      if (!context) {
        return
      }
      const ownerSlotPlan = relationSlots.find((slot) => slot.role === 'owner')
      const ownerSlot = createSlot(
        family,
        personId,
        personId,
        'owner',
        ownerSlotPlan?.kind ?? 'real',
        ownerSlotPlan?.kind === 'projection'
          ? createNode(personId, ownerNode.x + context.ownerSlotX + TILE_WIDTH / 2, row)
          : ownerNode,
      )
      let companionSlot: R3CVisibleParentSlot | null = null
      const companionId = family.parentIds.find((parentId) => parentId !== personId)

      if (companionId) {
        const companionKind = relationSlots.find((slot) => slot.role === 'companion')?.kind ?? 'real'
        const partnerX = ownerNode.x + (context.companionSlotX ?? 0)
        if (companionKind === 'real') {
          const previousCompanionNode = positionedNodes.get(companionId)
          const companionNode = {
            id: companionId,
            x: partnerX,
            y: ownerNode.y,
            width: previousCompanionNode?.width ?? sizes.get(companionId)!.width,
            height: previousCompanionNode?.height ?? sizes.get(companionId)!.height,
          }
          positionedNodes.set(companionId, companionNode)
          companionSlot = createSlot(family, personId, companionId, 'companion', 'real', companionNode)
        } else {
          companionSlot = {
            key: `projection:${family.marriage?.id ?? family.key}:${personId}:${companionId}`,
            familyKey: family.key,
            relationId: family.marriage?.id,
            ownerId: personId,
            companionId,
            personId: companionId,
            role: 'companion',
            kind: 'projection',
            x: partnerX,
            y: ownerNode.y,
            ...sizes.get(companionId)!,
          }
        }
      }

      const slots = companionSlot ? [ownerSlot, companionSlot].sort((left, right) => left.x - right.x) : [ownerSlot]
      visibleParentSlotsByFamily.set(family.key, slots)
      const familyAxisX = slots.length === 2
        ? (slots[0].x + slots[0].width / 2 + slots[1].x + slots[1].width / 2) / 2
        : ownerNode.x + ownerNode.width / 2
      const childLayout = siblingRow(family.childIds)

      family.childIds.forEach((childId, index) => {
        const childCenterX = familyAxisX + childLayout.centerOffsets[index]
        placePerson(childId, childCenterX)
      })
      if (context.attachedRoot) {
        placePerson(context.attachedRoot.id, ownerNode.x + context.attachedRoot.centerOffset)
      }

      const childRows = family.childIds.map((childId) => rowByPersonId.get(childId) ?? row + 1)
      familyPlacements.push({
        key: family.key,
        parentIds: family.parentIds,
        childIds: family.childIds,
        ownerId: family.ownerId,
        axisX: familyAxisX,
        parentRow: row,
        childRow: childRows.length ? Math.min(...childRows) : row + 1,
      })
    })

    const marriageOnlyContexts = projectionPlan.marriageOnlyContextsByOwnerId.get(personId) ?? []
    marriageOnlyContexts.forEach((context) => {
      const familyContext = getFamilyContextPlans(personId).get(`marriage:${context.relationId}`)
      if (!familyContext) {
        return
      }
      if (familyContext.companionSlotX === null) {
        return
      }
      const x = ownerNode.x + familyContext.companionSlotX
      let slot: R3CVisibleParentSlot
      if (context.companionKind === 'real') {
        const previousNode = positionedNodes.get(context.companionId)
        const companionNode = {
          id: context.companionId,
          x,
          y: ownerNode.y,
          width: previousNode?.width ?? sizes.get(context.companionId)!.width,
          height: previousNode?.height ?? sizes.get(context.companionId)!.height,
        }
        positionedNodes.set(context.companionId, companionNode)
        slot = {
          key: `companion:marriage:${context.relationId}:${context.companionId}`,
          familyKey: `marriage:${context.relationId}`,
          relationId: context.relationId,
          ownerId: context.ownerId,
          companionId: context.companionId,
          personId: context.companionId,
          role: 'companion',
          kind: 'real',
          x: companionNode.x,
          y: companionNode.y,
          width: companionNode.width,
          height: companionNode.height,
        }
      } else {
        slot = {
          key: `projection:marriage:${context.relationId}:${context.ownerId}:${context.companionId}`,
          familyKey: `marriage:${context.relationId}`,
          relationId: context.relationId,
          ownerId: context.ownerId,
          companionId: context.companionId,
          personId: context.companionId,
          role: 'companion',
          kind: 'projection',
          x,
          y: ownerNode.y,
          ...sizes.get(context.companionId)!,
        }
      }
      marriageOnlySlotsByContext.set(`${context.relationId}:${context.ownerId}:${context.companionId}`, slot)
    })
  }

  let rootCursor = OUTER_PADDING
  const placedBoxes = () => [
    ...positionedNodes.values(), ...[...visibleParentSlotsByFamily.values()].flat(),
    ...marriageOnlySlotsByContext.values(), ...mirroredOwnerSlotsByFamily.values(),
  ]
  const getPlacedMaxRight = () => Math.max(OUTER_PADDING, ...placedBoxes().map((box) => box.x + box.width))

  const rowsByTop = new Map([...rowTops].map(([row, top]) => [top, row]))
  const rowOf = (y: number) => rowsByTop.get(y) ?? Math.round(y / ROW_HEIGHT)
  let startHouseLeft = OUTER_PADDING
  // Pack the complete root as one unit. Reserve connector corridors as well as card rows.
  function packRoot(rootId: UUID, previousBoxes: Set<PositionedNode | R3CVisibleParentSlot>, firstFamily: number) {
    const boxes = placedBoxes()
    const incoming = boxes.filter((box) => !previousBoxes.has(box))
    const boundary = new Map<number, number>()
    const reserve = (row: number, right: number) => boundary.set(row, Math.max(boundary.get(row) ?? OUTER_PADDING, right))
    for (const box of previousBoxes) reserve(rowOf(box.y), box.x + box.width)
    let shift = -Infinity
    const fit = (row: number, left: number) => {
      shift = Math.max(shift, Math.max(startHouseLeft, (boundary.get(row) ?? OUTER_PADDING) + ROOT_GAP) - left)
    }
    for (const [index, family] of familyPlacements.entries()) {
      for (const id of family.childIds) {
        const child = positionedNodes.get(id)!
        const center = child.x + child.width / 2
        for (let row = family.parentRow; row <= rowOf(child.y); row++) {
          if (index < firstFamily) reserve(row, Math.max(family.axisX, center))
          else fit(row, Math.min(family.axisX, center))
        }
      }
    }
    for (const box of incoming) fit(rowOf(box.y), box.x)
    const founder = positionedNodes.get(rootId)!
    fit(rowOf(founder.y) - 1, founder.x)
    // Extra clearance in tile widths, never reducing the collision-free minimum.
    const extra = houseLookup.getPrimaryStartHouse(rootId)?.layout?.xOffset ?? 0
    if (!Number.isFinite(extra) || extra < 0) throw new Error(`Invalid house xOffset for root ${rootId}`)
    shift += extra * TILE_WIDTH
    for (const box of incoming) box.x += shift
    for (const family of familyPlacements.slice(firstFamily)) family.axisX += shift
  }
  const creationIds = new Set<UUID>()
  for (const relation of validation.validOverlayRelations) {
    if (relation.type !== 'eternal_connection') continue
    for (const id of [relation.from, relation.to]) {
      if ((rowByPersonId.get(id) ?? 1) < 1 && !validation.parentsByChild.get(id)?.length && !validation.childrenByParent.get(id)?.length) {
        creationIds.add(id)
      }
    }
  }
  const globalFirstGenerationY = Math.min(...orderedPersonIds.filter((id) => !creationIds.has(id)).map((personId) => rowTops.get(rowByPersonId.get(personId) ?? 1) ?? ROW_HEIGHT))
  const isolatedByHouseId = new Map<string, UUID[]>()
  const isolatedWithoutHouse: UUID[] = []
  for (const personId of isolatedPersonIds) {
    const houseId = houseLookup.getPrimaryHouse(personId)?.id
    if (houseId) {
      const members = isolatedByHouseId.get(houseId) ?? []
      members.push(personId)
      isolatedByHouseId.set(houseId, members)
    } else {
      isolatedWithoutHouse.push(personId)
    }
  }
  const rootsByHouseKey = new Map<string, { houseId: string | null; rootIds: UUID[] }>()
  for (const rootId of roots) {
    if (creationIds.has(rootId)) continue
    const houseId = houseLookup.getPrimaryHouse(rootId)?.id ?? null
    const key = houseId ?? `root:${rootId}`
    const group = rootsByHouseKey.get(key) ?? { houseId, rootIds: [] }
    group.rootIds.push(rootId)
    rootsByHouseKey.set(key, group)
  }
  const rootGroups = [...rootsByHouseKey.values()].sort((left, right) => {
    const leftOrder = left.houseId
      ? houseDefinitions.houses.find((house) => house.id === left.houseId)?.anchor.order ?? Number.MAX_SAFE_INTEGER
      : Number.MAX_SAFE_INTEGER
    const rightOrder = right.houseId
      ? houseDefinitions.houses.find((house) => house.id === right.houseId)?.anchor.order ?? Number.MAX_SAFE_INTEGER
      : Number.MAX_SAFE_INTEGER
    return leftOrder - rightOrder
      || (left.houseId ?? left.rootIds[0]).localeCompare(right.houseId ?? right.rootIds[0])
  })

  const placeUnconnectedStack = (personIds: UUID[]): void => {
    if (personIds.length === 0) {
      return
    }
    const sortedIds = [...personIds].sort((leftId, rightId) => compareUnconnectedPersons(leftId, rightId, validation))
    const stackX = getPlacedMaxRight() + SIBLING_GAP
    let stackY = globalFirstGenerationY
    sortedIds.forEach((personId) => {
      positionedNodes.set(personId, {
        id: personId,
        x: stackX,
        y: stackY,
        ...sizes.get(personId)!,
      })
      stackY += sizes.get(personId)!.height + UNCONNECTED_STACK_GAP
    })
    rootCursor = Math.max(rootCursor, getPlacedMaxRight() + ROOT_GAP)
  }

  const placedHouseStacks = new Set<string>()
  for (const group of rootGroups) {
    for (const rootId of sortPersonIdsForR3(group.rootIds, validation.personById)) {
      const footprint = resolveFootprint(rootId)
      const axisOffset = getFounderAxisOffset(rootId)
      const radius = getSymmetricFootprintRadius(rootId, footprint)
      const row = rowByPersonId.get(rootId) ?? 1
      if (row > 1 && houseLookup.getPrimaryStartHouse(rootId)?.anchor.enabled) {
        const previousBoxes = new Set(placedBoxes())
        const firstFamily = familyPlacements.length
        placePerson(rootId, 0)
        packRoot(rootId, previousBoxes, firstFamily)
      } else {
        placePerson(rootId, rootCursor + radius - axisOffset)
        // Do not move offset dynasties beneath the earlier, unshifted founder houses.
        startHouseLeft = getPlacedMaxRight() + ROOT_GAP
      }
      rootCursor = Math.max(positionedNodes.get(rootId)!.x + TILE_WIDTH / 2 + axisOffset + radius + ROOT_GAP, getPlacedMaxRight() + ROOT_GAP)
    }
    if (group.houseId) {
      placeUnconnectedStack(isolatedByHouseId.get(group.houseId) ?? [])
      placedHouseStacks.add(group.houseId)
    }
  }

  for (const house of houseDefinitions.houses.slice().sort((left, right) => left.anchor.order - right.anchor.order || left.id.localeCompare(right.id))) {
    if (!placedHouseStacks.has(house.id)) {
      placeUnconnectedStack(isolatedByHouseId.get(house.id) ?? [])
    }
  }
  placeUnconnectedStack(isolatedWithoutHouse)

  if (creationIds.size) {
    const founders = [...positionedNodes.values()].filter((node) => node.y === globalFirstGenerationY)
    const right = Math.max(OUTER_PADDING, ...founders.map((node) => node.x + node.width))
    placeCreationRows(orderedPersonIds.filter((id) => creationIds.has(id)), rowByPersonId,
      validation.validOverlayRelations, positionedNodes, (OUTER_PADDING + right) / 2, TILE_WIDTH, PARTNER_GAP, ROOT_GAP, placePerson)
  }

  for (const personId of orderedPersonIds) {
    if (!positionedNodes.has(personId)) {
      const footprint = resolveFootprint(personId)
      const axisOffset = getFounderAxisOffset(personId)
      const radius = getSymmetricFootprintRadius(personId, footprint)
      placePerson(personId, rootCursor + radius - axisOffset)
      rootCursor = Math.max(
        rootCursor + radius * 2 + ROOT_GAP,
        getPlacedMaxRight() + ROOT_GAP,
      )
    }
  }

  const minX = Math.min(...[...positionedNodes.values()].map((node) => node.x), ...[...visibleParentSlotsByFamily.values()].flat().map((slot) => slot.x), ...[...marriageOnlySlotsByContext.values()].map((slot) => slot.x))
  const minY = Math.min(...[...positionedNodes.values()].map((node) => node.y), ...[...visibleParentSlotsByFamily.values()].flat().map((slot) => slot.y), ...[...marriageOnlySlotsByContext.values()].map((slot) => slot.y))
  const offsetX = OUTER_PADDING - minX
  const offsetY = OUTER_PADDING - minY
  const normalizedNodes = new Map<UUID, PositionedNode>()
  for (const [personId, node] of positionedNodes) {
    normalizedNodes.set(personId, { ...node, x: node.x + offsetX, y: node.y + offsetY })
  }
  for (const [familyKey, slots] of visibleParentSlotsByFamily) {
    visibleParentSlotsByFamily.set(familyKey, slots.map((slot) => ({ ...slot, x: slot.x + offsetX, y: slot.y + offsetY })))
  }
  for (const [contextKey, slot] of marriageOnlySlotsByContext) {
    marriageOnlySlotsByContext.set(contextKey, { ...slot, x: slot.x + offsetX, y: slot.y + offsetY })
  }
  for (const [familyKey, slot] of mirroredOwnerSlotsByFamily) {
    mirroredOwnerSlotsByFamily.set(familyKey, { ...slot, x: slot.x + offsetX, y: slot.y + offsetY })
  }
  for (const placement of familyPlacements) {
    placement.axisX += offsetX
  }

  const finalProjectionSlotsByContext = new Map<string, R3CVisibleParentSlot>()
  for (const slots of visibleParentSlotsByFamily.values()) {
    for (const slot of slots) {
      if (slot.kind === 'projection' && slot.relationId) {
        const ownerId = slot.role === 'owner' ? slot.companionId : slot.ownerId
        const companionId = slot.personId
        if (ownerId && companionId) {
          finalProjectionSlotsByContext.set(`${slot.relationId}:${ownerId}:${companionId}`, slot)
        }
      }
    }
  }
  for (const slot of mirroredOwnerSlotsByFamily.values()) {
    if (slot.relationId && slot.companionId) {
      finalProjectionSlotsByContext.set(`${slot.relationId}:${slot.ownerId}:${slot.companionId}`, slot)
    }
  }
  for (const [contextKey, slot] of marriageOnlySlotsByContext) {
    if (slot.kind === 'projection' && slot.relationId && slot.companionId) {
      finalProjectionSlotsByContext.set(contextKey, slot)
    }
  }
  const houseAnchorPlacements: R3HouseAnchorPlacement[] = houseDefinitions.houses
    .filter((house) => house.anchor.enabled && house.tier === 'start')
    .map((house) => {
      const memberIds = orderedPersonIds.filter((personId) => (
        !isolatedPersonIds.has(personId)
        && !creationIds.has(personId)
        && houseLookup.getPrimaryStartHouse(personId)?.id === house.id
      ))
      if (memberIds.length === 0) {
        return null
      }
      const memberNodes = memberIds
        .map((personId) => normalizedNodes.get(personId))
        .filter((node): node is PositionedNode => node !== undefined)
      if (memberNodes.length === 0) {
        return null
      }
      const topY = Math.min(...memberNodes.map((node) => node.y))
      const founderNodes = memberNodes.filter((node) => Math.abs(node.y - topY) < 1)
      const founderIds = founderNodes.map((node) => node.id)
      const rootRow = Math.min(...founderIds.map((personId) => rowByPersonId.get(personId) ?? Number.MAX_SAFE_INTEGER))
      const founderCenters = founderNodes.map((node) => node.x + node.width / 2)
      const centerX = (Math.min(...founderCenters) + Math.max(...founderCenters)) / 2
      return {
        key: `house:${house.id}`,
        houseId: house.id,
        displayName: house.displayName,
        memberIds: founderIds,
        connectorNodeIds: founderIds,
        centerColumn: centerX / HOUSE_ANCHOR_COLUMN_WIDTH,
        rootRow,
        width: Math.max(TILE_WIDTH, house.displayName.length * 8 + 42),
        height: 34,
      }
    })
    .filter((placement): placement is R3HouseAnchorPlacement => placement !== null)
  const layout = { nodes: normalizedNodes }
  artifactsByNodes.set(normalizedNodes, {
    familyPlacements,
    houseAnchorPlacements,
    rowByPersonId,
    visibleParentSlotsByFamily,
    marriageOnlySlotsByContext,
    finalProjectionSlotsByContext,
    projectionPlan,
    normalizationOffsetX: -offsetX,
    normalizationOffsetY: -offsetY,
  })
  return layout
}

export function getModeR3CLayoutArtifacts(layout: LayoutResult): R3CLayoutArtifacts | null {
  return artifactsByNodes.get(layout.nodes) ?? null
}

export function transferModeR3CLayoutArtifacts(sourceLayout: LayoutResult, targetLayout: LayoutResult): void {
  const artifacts = artifactsByNodes.get(sourceLayout.nodes)
  if (artifacts && targetLayout.nodes !== sourceLayout.nodes) {
    artifactsByNodes.set(targetLayout.nodes, artifacts)
  }
}

function layoutSiblingRow(
  profiles: Footprint[],
  siblingGap: number,
  rowProfiles = profiles,
): SiblingRowLayout {
  if (profiles.length === 0) {
    return { left: 0, right: 0, centerOffsets: [] }
  }

  const rawCenterOffsets = [0]
  for (let index = 1; index < profiles.length; index += 1) {
    // Only the sibling row can share space. Reserve the full descendant bounds below.
    const span = rowProfiles[index - 1].right + rowProfiles[index].left
    rawCenterOffsets.push(rawCenterOffsets[index - 1] + span + siblingGap)
  }
  const centerShift = (rawCenterOffsets[0] + rawCenterOffsets[rawCenterOffsets.length - 1]) / 2
  const centerOffsets = rawCenterOffsets.map((offset) => offset - centerShift)
  const minLeft = Math.min(...centerOffsets.map((offset, index) => offset - profiles[index].left))
  const maxRight = Math.max(...centerOffsets.map((offset, index) => offset + profiles[index].right))

  return {
    left: Math.max(0, -minLeft),
    right: Math.max(0, maxRight),
    centerOffsets,
  }
}

function compareUnconnectedPersons(
  leftId: UUID,
  rightId: UUID,
  validation: ValidationResult,
): number {
  const leftPerson = validation.personById.get(leftId)
  const rightPerson = validation.personById.get(rightId)
  const eraRank = (era: string | undefined) => era ? ERA_ORDER.indexOf(era) : -1
  const leftEra = eraRank(leftPerson?.birth?.era)
  const rightEra = eraRank(rightPerson?.birth?.era)
  const leftYear = leftPerson?.birth?.year
  const rightYear = rightPerson?.birth?.year
  const leftHasBirthOrder = leftEra >= 0 && typeof leftYear === 'number' && Number.isFinite(leftYear)
  const rightHasBirthOrder = rightEra >= 0 && typeof rightYear === 'number' && Number.isFinite(rightYear)

  if (leftHasBirthOrder !== rightHasBirthOrder) {
    return leftHasBirthOrder ? -1 : 1
  }
  if (leftHasBirthOrder && rightHasBirthOrder) {
    if (leftEra !== rightEra) {
      return leftEra - rightEra
    }
    if (leftYear !== rightYear) {
      return (leftYear ?? 0) - (rightYear ?? 0)
    }
  }

  const nameOrder = (leftPerson?.name ?? leftId).localeCompare(rightPerson?.name ?? rightId, 'en')
  return nameOrder || leftId.localeCompare(rightId)
}

function hasDirectCousinBranches(
  leftFamily: R3FamilyGroup,
  rightFamily: R3FamilyGroup,
  validation: ValidationResult,
  families: R3FamilyGroup[],
): boolean {
  for (const leftParentId of leftFamily.childIds) {
    const leftHasChildren = families.some((family) => family.parentIds.includes(leftParentId) && family.childIds.length > 0)
    if (!leftHasChildren) {
      continue
    }

    for (const rightParentId of rightFamily.childIds) {
      if (leftParentId === rightParentId) {
        continue
      }
      const rightHasChildren = families.some((family) => family.parentIds.includes(rightParentId) && family.childIds.length > 0)
      if (rightHasChildren && areBiologicalSiblings(leftParentId, rightParentId, validation.parentsByChild)) {
        return true
      }
    }
  }

  return false
}

function createSlot(
  family: R3FamilyGroup,
  ownerId: UUID,
  personId: UUID,
  role: 'owner' | 'companion',
  kind: 'real' | 'projection',
  node: PositionedNode,
): R3CVisibleParentSlot {
  return {
    key: `${role}:${family.key}:${personId}`,
    familyKey: family.key,
    relationId: family.marriage?.id,
    ownerId,
    companionId: role === 'companion' ? personId : family.parentIds.find((parentId) => parentId !== ownerId),
    personId,
    role,
    kind,
    x: node.x,
    y: node.y,
    width: node.width,
    height: node.height,
  }
}
