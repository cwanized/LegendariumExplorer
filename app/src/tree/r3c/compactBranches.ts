import type { UUID, ValidationResult } from '../../graph'
import type { R3FamilyGroup } from '../r3/types'

export type CompactBranch = {
  hostId: UUID
  partnerId: UUID
  origin: R3FamilyGroup
  grandparentId?: UUID
}

// Decide on the complete validated graph, never on the filtered set of visible cards.
export function planCompactBranches(validation: ValidationResult, families: R3FamilyGroup[]) {
  const originByChild = new Map<UUID, R3FamilyGroup>()
  for (const family of families) {
    for (const id of family.childIds) originByChild.set(id, family)
  }
  const overlays = new Map<UUID, ValidationResult['validOverlayRelations']>()
  for (const relation of validation.validOverlayRelations) {
    for (const id of [relation.from, relation.to]) {
      const links = overlays.get(id) ?? []
      links.push(relation)
      overlays.set(id, links)
    }
  }

  const branches = new Map<string, CompactBranch>()
  for (const family of families) {
    const marriage = family.marriage
    if (!marriage || family.parentIds.length !== 2) continue
    if (!family.parentIds.every((id) =>
      (overlays.get(id) ?? []).filter((link) => link.type === 'marriage').length === 1
      && validation.childrenByParent.get(id)?.length === family.childIds.length
    )) continue

    for (const partnerId of family.parentIds) {
      const hostId = partnerId === marriage.from ? marriage.to : marriage.from
      const origin = originByChild.get(partnerId)
      const hostOrigin = originByChild.get(hostId)
      if (!origin || !hostOrigin || origin.childIds.length !== 1) continue
      if (marriage.attributes?.layout?.continuationOwner && family.ownerId !== hostId) continue
      if ((overlays.get(partnerId) ?? []).some((link) => link.id !== marriage.id)) continue
      if (!origin.parentIds.every((id) =>
        validation.childrenByParent.get(id)?.length === 1
        && (overlays.get(id) ?? []).every((link) => link.id === origin.marriage?.id)
      )) continue

      // A single closed grandparent can sit directly over the parent who owns the branch.
      const ancestors = origin.parentIds.flatMap((id) => originByChild.get(id)?.parentIds ?? [])
      if (ancestors.length > 1) continue
      const grandparentId = ancestors[0]
      if (grandparentId && (
        originByChild.has(grandparentId)
        || validation.childrenByParent.get(grandparentId)?.length !== 1
        || overlays.has(grandparentId)
        || !hostOrigin.parentIds.some((id) =>
          originByChild.get(id)?.parentIds.some((parent) => originByChild.has(parent))
        )
      )) continue

      // Two short founder families are a tie, not a reason to pick a new main line.
      if (hostOrigin.childIds.length === 1 && !hostOrigin.parentIds.some((id) => originByChild.has(id))) continue
      branches.set(family.key, { hostId, partnerId, origin, grandparentId })
    }
  }
  // Only one branch can occupy the outside edge of a given sibling row.
  const hostsByOrigin = new Map<string, string[]>()
  for (const [key, branch] of branches) {
    const origin = originByChild.get(branch.hostId)!
    const keys = hostsByOrigin.get(origin.key) ?? []
    keys.push(key)
    hostsByOrigin.set(origin.key, keys)
  }
  for (const keys of hostsByOrigin.values()) {
    if (keys.length > 1) for (const key of keys) branches.delete(key)
  }
  return branches
}
