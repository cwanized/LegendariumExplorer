import { useId } from 'react'
import type { ThemePalette } from '../../ui/workspaceTypes'
import { speciesIllustrations, tileSymbols, type TileSymbol } from './assets'
import type { PersonTileModel } from './model'

function SymbolIcon({ symbol, x, y, size, color }: { symbol: TileSymbol; x: number; y: number; size: number; color: string }) {
  const id = useId()
  return (
    <g aria-hidden="true">
      <defs>
        <mask id={id} x={x} y={y} width={size} height={size} maskUnits="userSpaceOnUse" style={{ maskType: 'alpha' }}>
          <image href={tileSymbols[symbol]} x={x} y={y} width={size} height={size} />
        </mask>
      </defs>
      <rect x={x} y={y} width={size} height={size} fill={color} mask={`url(#${id})`} data-tile-symbol={symbol} />
    </g>
  )
}

export default function PersonTile({ model, palette, houseColor, selected = false }: { model: PersonTileModel; palette: ThemePalette; houseColor?: string; selected?: boolean }) {
  const clipId = useId()
  const fadeId = useId()
  const imageMaskId = useId()
  const { width, height, person } = model
  const primary = palette.accent
  const base = palette.nodeFill ?? palette.surfaceStrong
  const background = houseColor ? `color-mix(in srgb, ${houseColor} 38%, ${base})` : base
  return (
    <g data-tile-design={model.design} data-species-key={model.species} data-tile-width={width} data-tile-height={height}>
      <title>{[person.name, person.species, ...(person.houses ?? []), person.metadata?.description].filter(Boolean).join(' - ')}</title>
      <defs>
        <clipPath id={clipId}><rect x={1} y={1} width={width - 2} height={height - 2} rx={18} /></clipPath>
        <linearGradient id={fadeId}>
          <stop offset="0%" stopColor="white" stopOpacity={0.12} />
          <stop offset="66%" stopColor="white" stopOpacity={0.12} />
          <stop offset="90%" stopColor="white" stopOpacity={1} />
        </linearGradient>
        <mask id={imageMaskId} x={0} y={0} width={width} height={height} maskUnits="userSpaceOnUse" style={{ maskType: 'alpha' }}>
          <rect width={width} height={height} fill={`url(#${fadeId})`} />
        </mask>
      </defs>
      <rect x={1} y={1} width={width - 2} height={height - 2} rx={18} fill={background} stroke={selected ? primary : palette.border} strokeWidth={selected ? 'var(--connector-selection, 3)' : 1.6} data-tile-background />
      {model.design === 'simple' ? (
        <g clipPath={`url(#${clipId})`}>
          <text x={14} y={24} fontFamily={model.fontDisplay} fontSize={13} fontWeight={600} fill={palette.text}>{model.nameLines[0]}</text>
          <text x={14} y={44} fontFamily={model.fontBody} fontSize={11} fill={palette.muted}>{[person.species ?? 'unknown', person.houses?.[0] ?? 'no house'].join(' \u2022 ')}</text>
        </g>
      ) : (
        <g clipPath={`url(#${clipId})`}>
          <rect width={width} height={height} fill={primary} opacity={0.035} />
          <rect x={6} y={6} width={width - 12} height={height - 12} rx={14} fill="none" stroke={primary} strokeOpacity={0.42} strokeWidth={0.8} data-tile-primary />
          <path d={`M 12 30 V 17 Q 12 12 17 12 H 30 M ${width - 35} ${height - 18} H ${width - 23} Q ${width - 18} ${height - 18} ${width - 18} ${height - 23} V ${height - 35}`} stroke={primary} strokeWidth={1.4} fill="none" />
          {model.species !== 'unknown' ? (
            <image href={speciesIllustrations[model.species]} x={width * 0.12} y={height - width * 0.62} width={width * 0.93} height={width * 0.62} opacity={0.3} mask={`url(#${imageMaskId})`} data-species-illustration={model.species} />
          ) : (
            <g opacity={0.12}><SymbolIcon symbol="unknown" x={width * 0.65} y={height - 105} size={85} color={primary} /></g>
          )}
          <SymbolIcon symbol={model.gender} x={width - 40} y={18} size={24} color={palette.text} />
          <g fontFamily={model.fontBody} fontSize={model.smallSize} fill={palette.muted}>
            {(model.houseLines.length ? model.houseLines : ['No house recorded']).map((line, index) => <text key={index} x={20} y={28 + index * model.smallSize * 1.3}>{line}</text>)}
          </g>
          <g fontFamily={model.fontDisplay} fontSize={model.nameSize} fontWeight={600} fill={palette.text} data-tile-name>
            {model.nameLines.map((line, index) => <text key={index} x={20} y={model.nameY + index * model.nameSize * 1.15}>{line}</text>)}
          </g>
          <text x={20} y={model.speciesY} fontFamily={model.fontBody} fontSize={model.bodySize} fill={palette.muted}>{model.speciesLabel}</text>
          <g fontFamily={model.fontBody} fontSize={model.bodySize} fill={palette.text} data-tile-description>
            {model.descriptionLines.map((line, index) => <text key={index} x={20} y={model.descriptionY + index * model.bodySize * 1.45}>{line}</text>)}
          </g>
          <g fontFamily={model.fontBody} fontSize={model.smallSize} fill={palette.text}>
            <SymbolIcon symbol="birth" x={18} y={model.datesY - 13} size={18} color={palette.text} />
            <text x={42} y={model.datesY}>{model.birthLabel}</text>
            <SymbolIcon symbol="death" x={18} y={model.datesY + model.smallSize * 2.1 - 13} size={18} color={palette.text} />
            <text x={42} y={model.datesY + model.smallSize * 2.1}>{model.deathLabel}</text>
          </g>
        </g>
      )}
    </g>
  )
}
