import type { ThemeState, WorkspaceDefaults } from '../ui/workspaceTypes'
import type { PersonTileDesign } from '../tree/personTile/model'

export const preview4StorageKey = 'legendarium.preview4.preferences.v1'

const bodyFont = 'Aptos, Segoe UI Variable, Trebuchet MS, sans-serif'

export const preview4Defaults: WorkspaceDefaults & { personTileDesign: PersonTileDesign } = {
  personTileDesign: 'simple',
  treeMode: 'modeR3C',
  legendMinimized: true,
  leftPanel: { collapsed: true, undocked: false, x: 16, y: 16, width: 320, height: 600 },
  rightPanel: { collapsed: true, undocked: false, x: 700, y: 16, width: 340, height: 600 },
  pageTheme: {
    mode: 'light',
    preset: 'custom',
    fontBody: bodyFont,
    fontDisplay: bodyFont,
    custom: {
      background: '#f4f6f8',
      surface: '#f8fafc',
      surfaceStrong: '#ffffff',
      border: '#cbd3dd',
      text: '#202c3b',
      muted: '#566579',
      accent: '#315f7d',
      accentSoft: '#e4eef5',
      shadow: 'rgba(24, 39, 59, 0.10)',
    },
  },
  treeTheme: {
    mode: 'light',
    preset: 'custom',
    fontBody: bodyFont,
    fontDisplay: bodyFont,
    custom: {
      background: '#f8fafc',
      surface: '#f1f5f9',
      surfaceStrong: '#ffffff',
      border: '#c3ceda',
      text: '#243448',
      muted: '#53667b',
      accent: '#2f648a',
      accentSoft: '#deedf7',
      nodeFill: '#ffffff',
      edge: '#567590',
      overlay: '#937347',
      shadow: 'rgba(24, 39, 59, 0.12)',
    },
  },
}

export function formatPreview4FontFamily(value: string): string {
  const genericFamilies = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded'])
  return value.split(',').map((entry) => {
    const family = entry.trim().replace(/^(['"])(.*)\1$/, '$2')
    return genericFamilies.has(family) ? family : JSON.stringify(family)
  }).join(', ')
}

export function getPreview4DisplayFont(theme: ThemeState): string {
  return formatPreview4FontFamily(theme.mode === 'thematic' && theme.preset === 'tolkien'
    ? 'Iowan Old Style, Palatino Linotype, Book Antiqua, serif'
    : theme.fontDisplay)
}
