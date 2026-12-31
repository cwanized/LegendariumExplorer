import type { PositionedNode, Relation, UUID } from '../../graph'

/** Keep the upper rows independent of the horizontal space reserved by bloodlines. */
export function placeCreationRows(
  orderedIds: UUID[],
  rowByPersonId: Map<UUID, number>,
  relations: Relation[],
  placedNodes: Map<UUID, PositionedNode>,
  center: number,
  width: number,
  partnerGap: number,
  groupGap: number,
  place: (id: UUID, centerX: number) => void,
) {
  const partners = new Map<UUID, UUID>()
  for (const { type, from, to } of relations) {
    if (type !== 'marriage') continue
    partners.set(from, to)
    partners.set(to, from)
  }

  const rows = new Map<number, Set<UUID>>()
  for (const id of orderedIds) {
    const row = rowByPersonId.get(id)!
    const members = rows.get(row) ?? new Set<UUID>()
    members.add(id)
    rows.set(row, members)
  }
  for (const members of rows.values()) {
    const offsets = new Map<UUID, number>()
    const groupStarts = new Set<UUID>()
    let x = 0
    for (const id of members) {
      if (offsets.has(id)) continue
      groupStarts.add(id)
      offsets.set(id, x)
      const partner = partners.get(id)
      if (partner && members.has(partner) && !offsets.has(partner)) {
        x += width + partnerGap
        offsets.set(partner, x)
      }
      x += width + groupGap
    }
    const minimumSpan = x - width - groupGap
    const lastId = [...offsets.keys()].at(-1)
    const targets = relations
      .filter((link) => link.from === lastId && link.type === 'eternal_connection' && link.attributes?.role === 'formed')
      .flatMap(({ to }) => {
        const node = placedNodes.get(to)
        return node ? [node.x + node.width / 2] : []
      })
    // Mirror the outer creator about the row centre. Only expand gaps between groups.
    const targetCenter = targets.length ? (Math.min(...targets) + Math.max(...targets)) / 2 : center
    const extra = groupStarts.size > 1 ? Math.max(0, 2 * (targetCenter - center) - minimumSpan) : 0
    const firstCenter = center - (minimumSpan + extra) / 2
    // The outermost isolated group gets twice the usual extra separation.
    const gap = extra / groupStarts.size
    let shift = 0
    for (const [id, offset] of offsets) {
      if (groupStarts.has(id) && offset > 0) shift += shift === 0 ? 2 * gap : gap
      place(id, firstCenter + offset + shift)
    }
  }
}
