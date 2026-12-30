import type { Person, UUID, ValidationResult } from '../../graph'
import type { R3CProjectionPlan } from './types'

export type R3CNodeSize = { width: number; height: number }
export type R3CNodeSizer = (person: Person) => R3CNodeSize

/** Evaluate once, before any reservations, so canonical and projected cards agree. */
export function measureR3CNodes(validation: ValidationResult, getNodeSize?: R3CNodeSizer) {
  const sizes = new Map<UUID, R3CNodeSize>()
  let width: number | undefined
  for (const person of validation.persons) {
    const size = getNodeSize ? getNodeSize(person) : { width: 176, height: 64 }
    if (!size || !Number.isFinite(size.width) || !Number.isFinite(size.height) || size.width <= 0 || size.height <= 0) {
      throw new Error(`Invalid R3C node size for ${person.id}: width and height must be finite positive numbers.`)
    }
    if (width !== undefined && size.width !== width) {
      throw new Error('R3C node sizes must use a uniform width.')
    }
    width = size.width
    sizes.set(person.id, { width: size.width, height: size.height })
  }
  return { sizes, width: width ?? 176 }
}

/** Rows are top aligned; reserve the tallest visible card plus a routing corridor. */
export function reserveR3CRows(
  rows: Map<UUID, number>,
  sizes: Map<UUID, R3CNodeSize>,
  plan: R3CProjectionPlan,
  dynamic: boolean,
): Map<number, number> {
  const heights = new Map<number, number>()
  const reserve = (personId: UUID, row: number) => {
    heights.set(row, Math.max(heights.get(row) ?? 0, sizes.get(personId)?.height ?? 64))
  }
  for (const [id, row] of rows) reserve(id, row)
  for (const slots of plan.slotsByFamilyKey.values()) {
    for (const slot of slots) reserve(slot.personId, rows.get(slot.ownerId) ?? 1)
  }
  for (const slot of plan.mirroredOwnerSlotsByFamily.values()) {
    reserve(slot.personId, rows.get(slot.ownerId) ?? 1)
  }
  for (const contexts of plan.marriageOnlyContextsByOwnerId.values()) {
    for (const context of contexts) reserve(context.companionId, rows.get(context.ownerId) ?? 1)
  }
  const tops = new Map<number, number>()
  const orderedRows = [...heights.keys()].sort((a, b) => a - b)
  let previousRow: number | undefined
  let top = (orderedRows[0] ?? 1) * 192
  for (const row of orderedRows) {
    if (previousRow !== undefined) {
      top += Math.max((row - previousRow) * 192, (heights.get(previousRow) ?? 64) + 128)
    }
    tops.set(row, dynamic ? top : row * 192)
    previousRow = row
  }
  return tops
}
