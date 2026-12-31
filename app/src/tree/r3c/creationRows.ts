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
  for (const [, members] of [...rows].sort(([a], [b]) => a - b)) {
    const attendants = planAttendants(members, relations, placedNodes, width + partnerGap)
    for (const { id, x } of attendants) {
      place(id, x)
      members.delete(id)
    }
    if (!members.size) continue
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

function planAttendants(members: Set<UUID>, relations: Relation[], nodes: Map<UUID, PositionedNode>, step: number) {
  const patrons = new Map<UUID, number[]>()
  const verticalAxes = new Set<number>()
  for (const { type, from, to, attributes } of relations) {
    const target = nodes.get(to)
    if (!target || attributes?.layout?.selectionOnly) continue
    const center = target.x + target.width / 2
    if (type === 'eternal_connection' && attributes?.role === 'formed') {
      const source = nodes.get(from)
      if (source && Math.abs(source.x + source.width / 2 - center) < 0.01) verticalAxes.add(center)
    }
    if (type !== 'served' || !members.has(from)) continue
    const centers = patrons.get(from) ?? []
    centers.push(center)
    patrons.set(from, centers)
  }

  // Centre shared attendants between their patrons, leaving vertical formation lines clear.
  const ordered = [...members].flatMap((id) => {
    const xs = patrons.get(id)
    if (!xs) return []
    let x = (Math.min(...xs) + Math.max(...xs)) / 2
    for (const axis of verticalAxes) {
      if (Math.abs(x - axis) < step / 2) x = axis + step / 2
    }
    return [{ id, x }]
  }).sort((a, b) => a.x - b.x)

  // Merge neighbouring groups only when their centred cards would overlap.
  const groups: { ids: UUID[]; center: number }[] = []
  for (const { id, x } of ordered) {
    let group = { ids: [id], center: x }
    while (groups.length) {
      const left = groups[groups.length - 1]
      const count = left.ids.length + group.ids.length
      if (group.center - left.center >= count * step / 2) break
      groups.pop()
      group = {
        ids: [...left.ids, ...group.ids],
        center: (left.center * left.ids.length + group.center * group.ids.length) / count,
      }
    }
    groups.push(group)
  }
  return groups.flatMap(({ ids, center }) => ids.map((id, i) => ({
    id, x: center + (i - (ids.length - 1) / 2) * step,
  })))
}
