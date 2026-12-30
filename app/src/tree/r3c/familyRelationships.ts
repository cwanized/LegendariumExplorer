import type { UUID } from '../../graph'

export function areBiologicalSiblings(
  leftPersonId: UUID,
  rightPersonId: UUID,
  parentsByChild: Map<UUID, UUID[]>,
): boolean {
  if (leftPersonId === rightPersonId) {
    return false
  }

  const leftParents = parentsByChild.get(leftPersonId) ?? []
  const rightParents = new Set(parentsByChild.get(rightPersonId) ?? [])
  return leftParents.some((parentId) => rightParents.has(parentId))
}
