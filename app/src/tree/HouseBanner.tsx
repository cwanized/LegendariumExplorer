import { useId } from 'react'
import type { HouseAnchor } from './treeCore'

type Banner = NonNullable<HouseAnchor['banner']>

const emblems: Record<NonNullable<Banner['emblem']>, string> = {
  star: 'M0 -11 L2 -3 8 -7 4 -1 11 0 4 2 7 8 2 4 0 11 -2 4 -7 8 -4 2 -11 0 -4 -1 -8 -7 -2 -3 Z',
  mountain: 'M-12 6 L-5 -5 -3 -2 1 -10 12 6 5 2 2 -4 -1 3 -5 0 Z M-6 8 L0 4 6 8 Z',
  leaf: 'M-8 10 Q-4 4 -6 -1 Q-8 -7 9 -10 Q10 7 -3 6 L6 -6 Q-2 -1 -8 10 Z',
  sun: 'M0 -11 L3 -6 8 -8 6 -3 11 0 6 3 8 8 3 6 0 11 -3 6 -8 8 -6 3 -11 0 -6 -3 -8 -8 -3 -6 Z M-4 0 A4 4 0 1 0 4 0 A4 4 0 1 0 -4 0',
  crystal: 'M0 -12 L7 -4 5 6 0 12 -5 6 -7 -4 Z M0 -9 L-4 -3 -1 7 Z M2 -6 L2 7 5 -3 Z',
  swanShip: 'M-12 2 Q-6 6 5 3 C10 2 5 -7 9 -8 L12 -6 9 -6 Q12 6 4 8 H-5 Z M-1 -11 V2 H-10 Q-4 -2 -1 -11 M1 -9 Q7 -5 6 1 L1 2 Z M-9 10 Q-4 8 0 10 T10 9 Q4 13 0 11 T-9 10',
  flame: 'M-1 11 C-12 8 -8 -2 -5 -4 Q-6 2 -3 2 C-6 -4 3 -6 0 -12 Q8 -6 5 1 L9 -3 Q12 7 2 11 Q6 6 1 1 Q2 5 -2 6 Q-4 9 -1 11',
  hammer: 'M-10 -9 H6 L11 -5 V-3 H-10 Z M-2 -2 H2 L3 10 H-3 Z M-3 -11 H3 V-10 H-3 Z',
  anvil: 'M-12 -6 H0 V-8 H11 V-2 H8 Q2 2 7 6 H9 V9 H-7 V6 H-5 Q0 1 -5 -1 Q-10 -2 -12 -6 Z',
  helm: 'M-10 1 Q-9 -8 -2 -9 L0 -12 2 -9 Q9 -8 10 1 H2 V8 L0 11 -2 8 V1 Z M-9 2 L-4 4 V10 L-9 7 Z M9 2 L4 4 V10 L9 7 Z M-1 -7 H1 V-1 H-1 Z',
  raven: 'M-11 10 L-5 1 -11 -8 -3 -5 1 -1 Q2 -11 8 -8 L12 -5 8 -5 Q7 5 0 6 L-6 11 -4 7 Z M4 -6 h2 v1 H4 Z',
  gem: 'M-11 -3 L-6 -8 H6 L11 -3 0 10 Z M-8 -2 L-3 -2 0 7 Z M8 -2 H3 L0 7 Z M-3 -4 H3 L0 -7 Z',
  crescent: 'M6 -10 A11 11 0 1 0 6 10 A10 10 0 0 1 6 -10 M6 -5 L7 -1 11 0 7 1 6 5 5 1 1 0 5 -1 Z',
  wolf: 'M-10 -11 L-4 -7 H4 L10 -11 8 -3 11 3 6 2 3 9 0 11 -3 9 -6 2 -11 3 -8 -3 Z M-7 -3 L-2 -1 -2 1 -5 0 Z M7 -3 L2 -1 2 1 5 0 Z M-2 6 H2 L0 8 Z',
  spear: 'M0 -12 L4 -3 1 -1 1 11 H-1 V-1 L-4 -3 Z M-8 -3 L-4 1 -4 4 -8 2 Z M8 -3 L4 1 4 4 8 2 Z',
  horseHead: 'M-10 10 L-5 2 -10 4 -6 -3 -10 -2 Q-6 -9 0 -8 L1 -12 4 -7 11 1 9 5 3 3 1 0 Q-2 5 5 10 Z M3 -4 h2 v2 H3 Z',
  tower: 'M-9 -10 H-5 V-6 H-2 V-10 H2 V-6 H5 V-10 H9 V-3 L6 -1 8 10 H-8 L-6 -1 -9 -3 Z M-2 9 V5 A2 2 0 0 1 2 5 V9 Z M-1 -3 H1 V1 H-1 Z',
  swan: 'M-12 0 Q-3 4 5 2 C10 -1 0 -10 7 -10 L12 -7 7 -8 C5 -6 14 2 5 7 Q-5 11 -12 0 Z M-8 -1 L-11 -9 Q1 -7 4 1 Z',
}

function labelLines(name: string) {
  if (name.length <= 18) return [name]
  const breaks = [...name.matchAll(/[\s/]/g)].map((match) => match.index + 1)
  if (!breaks.length) return [name]
  const middle = name.length / 2
  const split = breaks.reduce((a, b) => Math.abs(a - middle) <= Math.abs(b - middle) ? a : b)
  return [name.slice(0, split).trim(), name.slice(split).trim()]
}

export function HouseBanner({ anchor, banner }: { anchor: HouseAnchor; banner: Banner }) {
  const id = useId()
  const { width, displayName, houseId } = anchor
  const { color = '#174456', emblem = 'star', shape = 'ribbon' } = banner
  const gold = '#e9c37a'
  const mid = width / 2
  const silhouettes: Record<NonNullable<Banner['shape']>, string> = {
    ribbon: `M28 26 Q${mid} -22 ${width - 28} 26 V224 Q${mid} 198 28 224 Z`,
    shield: `M12 26 Q${mid} -22 ${width - 12} 26 V119 Q${width - 12} 213 ${mid} 250 Q12 213 12 119 Z`,
    pennant: `M24 8 H${width - 24} V193 L${mid} 250 24 193 Z`,
    lozenge: `M${mid} 2 L${width - 6} 126 ${mid} 250 6 126 Z`,
    roundel: `M${mid} 2 a${mid - 10} 124 0 1 1 0 248 a${mid - 10} 124 0 1 1 0 -248 Z`,
    stoneTablet: `M42 2 H${width - 42} L${width - 9} 35 V217 L${width - 42} 250 H42 L9 217 V35 Z`,
    gate: `M16 250 V95 Q16 2 ${mid} 2 Q${width - 16} 2 ${width - 16} 95 V250 Z`,
    swallowtail: `M24 8 H${width - 24} V249 L${mid} 203 24 249 Z`,
    gonfalon: `M24 8 H${width - 24} V203 l-32 31 -32 -31 L${mid} 250 88 203 56 234 24 203 Z`,
    kiteShield: `M${mid} 2 L${width - 10} 39 ${width - 30} 174 ${mid} 250 30 174 10 39 Z`,
    sail: `M${mid} 2 Q${width - 60} 17 ${width - 32} 8 Q${width + 22} 134 ${width - 36} 244 Q${mid} 210 16 250 Q66 130 16 25 Z`,
    scroll: `M30 2 H${width - 30} q42 0 20 40 h-13 V210 h13 q22 40 -20 40 H30 q-42 0 -20 -40 h13 V42 H10 Q-12 2 30 2 Z`,
    cartouche: `M${mid} 2 Q${width - 28} 2 ${width - 28} 72 L${width - 4} 126 ${width - 28} 180 Q${width - 28} 250 ${mid} 250 Q28 250 28 180 L4 126 28 72 Q28 2 ${mid} 2 Z`,
  }
  const outline = silhouettes[shape]
  if (!outline || !emblems[emblem]) throw new Error(`Invalid banner shape or emblem for ${houseId}`)
  const lines = labelLines(displayName)
  const labelWidth = shape === 'lozenge' ? width * 0.62 : width - 90
  const fontSize = Math.min(28, labelWidth / (Math.max(...lines.map((line) => line.length)) * 0.57))
  return (
    <g transform={`translate(${anchor.x} ${anchor.y})`} data-house-banner={houseId} data-emblem={emblem} data-shape={shape}
      role="img" aria-label={displayName} pointerEvents="none">
      <defs>
        <linearGradient id={id}>
          <stop stopColor="#060d19" stopOpacity=".68" />
          <stop offset=".12" stopColor="#fff2cc" stopOpacity=".09" />
          <stop offset=".32" stopColor="#070d18" stopOpacity=".16" />
          <stop offset=".68" stopColor="#070d18" stopOpacity=".16" />
          <stop offset=".88" stopColor="#fff2cc" stopOpacity=".09" />
          <stop offset="1" stopColor="#060d19" stopOpacity=".68" />
        </linearGradient>
      </defs>
      {shape === 'ribbon' && [false, true].map((right) => (
        <g key={String(right)} transform={right ? `translate(${width} 0) scale(-1 1)` : undefined}>
          <path d="M2 57 L68 44 V249 L2 234 19 145 Z" fill={color} stroke={gold} strokeWidth="3" />
          <path d="M9 64 L25 145 9 227 61 240" stroke={gold} fill="none" />
          <path d="M28 224 L68 249 68 205 Z" fill="#10121b" stroke={gold} />
        </g>
      ))}
      {['pennant', 'swallowtail', 'gonfalon'].includes(shape) && (
        <g fill={gold} stroke="#815b28">
          <rect x="8" y="1" width={width - 16} height="9" rx="4" />
          <circle cx="9" cy="6" r="6" />
          <circle cx={width - 9} cy="6" r="6" />
        </g>
      )}
      <path d={outline} fill={color} stroke={gold} strokeWidth="4" strokeLinejoin="round" />
      <path d={outline} fill={`url(#${id})`} />
      <path d={outline} transform={`translate(${mid} 126) scale(.94 .93) translate(${-mid} -126)`}
        fill="none" stroke={gold} strokeWidth="1.5" />
      {shape === 'lozenge' && (
        <path d={`M26 137 H${width - 26} l14 27 -14 27 H26 l-14 -27 Z`} fill={color} stroke={gold} strokeWidth="2" />
      )}
      {shape === 'scroll' && <path d={`M14 39 H${width - 14} M14 213 H${width - 14}`} stroke={gold} strokeWidth="3" />}
      {shape === 'gate' && [27, width - 27].map((x) => (
        <path key={x} transform={`translate(${x} 0)`} d="M0 99 V241 M-9 99 H9 M-9 241 H9" stroke={gold} strokeWidth="5" />
      ))}
      {shape === 'stoneTablet' && [36, width - 36].map((x) => (
        <g key={x} fill={gold}><circle cx={x} cy="32" r="5" /><circle cx={x} cy="220" r="5" /></g>
      ))}
      <g transform={`translate(${mid} 73)`} fill={gold}>
        <path d="M-105 0 Q-70 -3 -44 -16 L44 -16 Q70 -3 105 0 L44 5 H-44 Z" />
        <circle r="51" fill={color} stroke={gold} strokeWidth="3" />
        <circle r="45" fill="#0b1323" fillOpacity=".36" stroke={gold} strokeDasharray="2 4" />
        <path d={emblems[emblem]} transform="scale(3.25)" fill={banner.emblemColor ?? gold} fillRule="evenodd" />
        <path d="M0 43 L7 51 0 59 -7 51 Z" />
      </g>
      <text textAnchor="middle" dominantBaseline="central" fill="#fff6db"
        fontFamily="Georgia, serif" fontWeight="bold" fontSize={fontSize}>
        {lines.map((line, index) => (
          <tspan key={index} x={mid} y={164 + (index - (lines.length - 1) / 2) * 29}
            textLength={Math.min(labelWidth, line.length * fontSize * 0.59)} lengthAdjust="spacingAndGlyphs">
            {line}
          </tspan>
        ))}
      </text>
      {shape === 'ribbon' && <path d={`M${mid} 211 l14 12 -14 27 -14 -27 Z`} fill={color} stroke={gold} strokeWidth="3" />}
      <path transform={`translate(${mid} ${shape === 'ribbon' ? 225 : shape === 'swallowtail' ? 191 : 215})`} d="M0 -9 L6 0 0 9 -6 0 Z" fill={gold} />
    </g>
  )
}
