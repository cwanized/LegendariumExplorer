import type { Person } from '../../graph'
import { formatTimeLabel } from '../../ui/workspace'
import { resolveGenderSymbol, resolveSpeciesIllustration, type SpeciesIllustration, type TileSymbol } from './species'

export type PersonTileDesign = 'simple' | 'illustrated'
export type TextMeasurer = (text: string, font: string) => number

export function createTextMeasurer(): TextMeasurer {
  const context = document.createElement('canvas').getContext('2d')
  if (!context) throw new Error('Cannot measure person-tile text without a canvas context.')
  return (text, font) => {
    context.font = font
    return context.measureText(text).width
  }
}

type TileOptions = {
  design: PersonTileDesign
  width?: number
  fontScale?: number
  fontBody: string
  fontDisplay: string
  measureText: TextMeasurer
}

export type PersonTileModel = {
  design: PersonTileDesign
  person: Person
  width: number
  height: number
  species: SpeciesIllustration
  speciesLabel: string
  gender: TileSymbol
  houseLines: string[]
  nameLines: string[]
  descriptionLines: string[]
  birthLabel: string
  deathLabel: string
  fontBody: string
  fontDisplay: string
  nameSize: number
  bodySize: number
  smallSize: number
  nameY: number
  speciesY: number
  descriptionY: number
  datesY: number
  contentWidth: number
}

function fitLine(text: string, width: number, font: string, measure: TextMeasurer): string {
  if (measure(text, font) <= width) return text
  let end = text.length
  while (end > 0 && measure(`${text.slice(0, end)}...`, font) > width) end -= 1
  return `${text.slice(0, end).trimEnd()}...`
}

function wrapText(text: string, width: number, font: string, maxLines: number, measure: TextMeasurer): string[] {
  const remaining = text.trim().split(/\s+/).filter(Boolean)
  const lines: string[] = []
  while (remaining.length > 0 && lines.length < maxLines) {
    if (lines.length === maxLines - 1) {
      lines.push(fitLine(remaining.join(' '), width, font, measure))
      break
    }
    let line = remaining.shift()!
    if (measure(line, font) > width) {
      let end = 1
      while (end < line.length && measure(line.slice(0, end + 1), font) <= width) end += 1
      remaining.unshift(line.slice(end))
      line = line.slice(0, end)
    }
    while (remaining.length > 0 && measure(`${line} ${remaining[0]}`, font) <= width) {
      line += ` ${remaining.shift()}`
    }
    lines.push(line)
  }
  return lines
}

export function buildPersonTileModel(person: Person, options: TileOptions): PersonTileModel {
  const width = options.design === 'simple' ? 176 : options.width ?? 320
  const scale = options.fontScale ?? 1
  if (!Number.isFinite(width) || width < 240 && options.design === 'illustrated' || width > 480) {
    throw new Error('Illustrated tile width must be between 240 and 480.')
  }
  if (!Number.isFinite(scale) || scale < 0.8 || scale > 1.4) {
    throw new Error('Tile font scale must be between 0.8 and 1.4.')
  }
  const nameSize = options.design === 'simple' ? 13 : 23 * scale
  const bodySize = 12 * scale
  const smallSize = 11 * scale
  const contentWidth = options.design === 'simple' ? width - 28 : width * 0.64 - 16
  const nameFont = `600 ${nameSize}px ${options.fontDisplay}`
  const bodyFont = `400 ${bodySize}px ${options.fontBody}`
  const smallFont = `400 ${smallSize}px ${options.fontBody}`
  const houseLines = wrapText((person.houses ?? []).join(' / '), width - 64, smallFont, 2, options.measureText)
  const nameLines = wrapText(person.name, contentWidth, nameFont, options.design === 'simple' ? 1 : 4, options.measureText)
  const descriptionLines = wrapText(person.metadata?.description ?? '', contentWidth, bodyFont, 4, options.measureText)
  const nameY = 26 + Math.max(1, houseLines.length) * smallSize * 1.3 + nameSize
  const speciesY = nameY + (nameLines.length - 1) * nameSize * 1.15 + bodySize * 1.8
  const descriptionY = speciesY + bodySize * 1.9
  const datesY = descriptionY + descriptionLines.length * bodySize * 1.45 + 15
  const speciesLabel = person.species?.trim() || 'Unknown species'
  return {
    design: options.design, person, width,
    height: options.design === 'simple' ? 64 : Math.ceil(Math.max(180, datesY + smallSize * 2.1 + 24)),
    species: resolveSpeciesIllustration(person.species),
    speciesLabel: fitLine(speciesLabel, contentWidth, bodyFont, options.measureText),
    gender: resolveGenderSymbol(person.gender),
    houseLines, nameLines, descriptionLines,
    birthLabel: fitLine(formatTimeLabel(person.birth), contentWidth - 22, smallFont, options.measureText),
    deathLabel: fitLine(formatTimeLabel(person.death), contentWidth - 22, smallFont, options.measureText),
    fontBody: options.fontBody, fontDisplay: options.fontDisplay,
    nameSize, bodySize, smallSize, nameY, speciesY, descriptionY, datesY, contentWidth,
  }
}
