import type { Relation, UUID } from '../../graph'

/** Keep the upper rows independent of the horizontal space reserved by bloodlines. */
export function placeCreationRows(
  orderedIds: UUID[],
  rowByPersonId: Map<UUID, number>,
  relations: Relation[],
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
    let x = 0
    for (const id of members) {
      if (offsets.has(id)) continue
      offsets.set(id, x)
      const partner = partners.get(id)
      if (partner && members.has(partner) && !offsets.has(partner)) {
        x += width + partnerGap
        offsets.set(partner, x)
      }
      x += width + groupGap
    }
    const firstCenter = center - (x - width - groupGap) / 2
    for (const [id, offset] of offsets) place(id, firstCenter + offset)
  }
}
