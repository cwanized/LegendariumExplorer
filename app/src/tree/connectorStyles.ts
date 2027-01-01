import { clamp } from '../math/numbers'

export const serviceStroke = 'var(--workspace-tree-edge)'
export const eternalStroke = 'var(--workspace-tree-overlay)'
export const eternalOpacity = 0.6

export const dashPatterns = {
  teacher: '10 4 2 4',
  social: '7 7',
  spouse: '6 6',
  backlink: '5 7',
}

const overviewScale = 0.5
const minLabelScale = 0.1
const eternalBoostStart = 0.2
const strokeFactor = 1.25

export function connectorWidths(scale: number) {
  const closeUp = 1 + clamp((scale - 1) * 0.5, 0, 0.25)
  const base = 2.4 * clamp(scale, overviewScale, 1.5)
  const family = base * closeUp * strokeFactor
  const eternalBoost = clamp((scale - eternalBoostStart) / (overviewScale - eternalBoostStart), 0, 1)
  return {
    family,
    secondary: family * 2 / 3,
    path: clamp(base * 1.75, 2.8, 6) * closeUp * strokeFactor,
    eternal: family * (1 + eternalBoost),
    selection: base,
  }
}

// SVG strokes use scene units. Convert the desired screen sizes back using xMidYMid meet.
export function applyConnectorScale(svg: SVGSVGElement, width: number, height: number) {
  const view = svg.viewBox.baseVal
  if (!width || !height || !view.width || !view.height) return
  const scale = Math.min(width / view.width, height / view.height)
  svg.toggleAttribute('data-tree-overview', scale < minLabelScale)
  const widths = connectorWidths(scale)
  for (const [key, pixels] of Object.entries(widths)) {
    svg.style.setProperty(`--connector-${key}`, String(pixels / scale))
  }
  const unit = widths.family / (2.4 * scale)
  for (const [key, pattern] of Object.entries(dashPatterns)) {
    svg.style.setProperty(`--dash-${key}`, pattern.split(' ').map((n) => Number(n) * unit).join(' '))
  }
}
