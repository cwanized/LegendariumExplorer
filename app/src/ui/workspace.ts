import type { DatasetName, Person } from '../graph'
import { clamp } from '../math/numbers'
import { emptyFilters, type FadeMode, type FilterLogic, type FilterState, type PageKey, type PanelState, type PersistedState, type ThemeMode, type ThemePalette, type ThemePreset, type ThemeScope, type ThemeState, type TreeModeId, type WorkspaceDefaults } from './workspaceTypes'

export const fontOptions = [
  'Aptos, Segoe UI Variable, Trebuchet MS, sans-serif',
  'Source Sans 3, Aptos, Segoe UI Variable, sans-serif',
  'Iowan Old Style, Palatino Linotype, Book Antiqua, serif',
  'Cormorant Garamond, Palatino Linotype, serif',
]

function getPresetPalette(scope: ThemeScope, preset: Exclude<ThemePreset, 'custom'>, mode: ThemeMode): ThemePalette {
  const normalizedMode = mode === 'dark' ? 'dark' : 'light'
  const pagePalettes: Record<Exclude<ThemePreset, 'custom'>, { light: ThemePalette; dark: ThemePalette }> = {
    tolkien: {
      light: { background: '#ece4d3', surface: '#f8f2e6', surfaceStrong: '#fffcf5', border: '#a39176', text: '#1f1b16', muted: '#675949', accent: '#305870', accentSoft: '#d9e5ec', shadow: 'rgba(41, 32, 19, 0.16)' },
      dark: { background: '#1d2024', surface: '#2a2f35', surfaceStrong: '#343b43', border: '#59626b', text: '#f0ebe0', muted: '#c5bbaa', accent: '#8ab0ca', accentSoft: '#3a4653', shadow: 'rgba(0, 0, 0, 0.28)' },
    },
    gondor: {
      light: { background: '#e6eaed', surface: '#f6f8fa', surfaceStrong: '#ffffff', border: '#8b98a3', text: '#18222b', muted: '#536471', accent: '#2a4a66', accentSoft: '#dbe5ee', shadow: 'rgba(24, 34, 43, 0.16)' },
      dark: { background: '#1a2128', surface: '#27323d', surfaceStrong: '#31404a', border: '#67727d', text: '#edf3f7', muted: '#c1cad3', accent: '#8cb1cd', accentSoft: '#3b4957', shadow: 'rgba(0, 0, 0, 0.28)' },
    },
    rohan: {
      light: { background: '#ede4cf', surface: '#f9f3e5', surfaceStrong: '#fffdf5', border: '#9f8a61', text: '#251d12', muted: '#6e5d43', accent: '#6c4e23', accentSoft: '#ebddbf', shadow: 'rgba(37, 29, 18, 0.16)' },
      dark: { background: '#211d18', surface: '#302921', surfaceStrong: '#3a3127', border: '#77664d', text: '#f3e7d3', muted: '#d3c3aa', accent: '#c9a369', accentSoft: '#4b3c2a', shadow: 'rgba(0, 0, 0, 0.28)' },
    },
    mirkwood: {
      light: { background: '#dde6dc', surface: '#eef4eb', surfaceStrong: '#fafdf8', border: '#7b8d76', text: '#1b241b', muted: '#526150', accent: '#315845', accentSoft: '#d6e5dc', shadow: 'rgba(27, 36, 27, 0.16)' },
      dark: { background: '#1a201c', surface: '#263029', surfaceStrong: '#303b34', border: '#607467', text: '#edf3ee', muted: '#c0cbc2', accent: '#86b394', accentSoft: '#39463e', shadow: 'rgba(0, 0, 0, 0.28)' },
    },
    imladris: {
      light: { background: '#e8e8ee', surface: '#f6f6fb', surfaceStrong: '#ffffff', border: '#9d97ad', text: '#201c2b', muted: '#5e566f', accent: '#4b5c8a', accentSoft: '#dfe5f5', shadow: 'rgba(32, 28, 43, 0.16)' },
      dark: { background: '#1b1e26', surface: '#272c37', surfaceStrong: '#313746', border: '#6a7187', text: '#f1f2f8', muted: '#cdd1dd', accent: '#9caee0', accentSoft: '#404a5d', shadow: 'rgba(0, 0, 0, 0.28)' },
    },
  }

  const treePalettes: Record<Exclude<ThemePreset, 'custom'>, { light: ThemePalette; dark: ThemePalette }> = {
    tolkien: {
      light: { background: '#f5f1e6', surface: '#fffaf1', surfaceStrong: '#ffffff', border: '#9d8b72', text: '#1f1912', muted: '#615646', accent: '#305870', accentSoft: '#d7e5ed', nodeFill: '#fff9ee', edge: '#41617d', overlay: '#8f6537', shadow: 'rgba(35, 27, 18, 0.16)' },
      dark: { background: '#1b2026', surface: '#28303a', surfaceStrong: '#323b46', border: '#63707c', text: '#f2edde', muted: '#c7bdab', accent: '#93bad5', accentSoft: '#3b4754', nodeFill: '#37414d', edge: '#94bcda', overlay: '#d2a86f', shadow: 'rgba(0, 0, 0, 0.28)' },
    },
    gondor: {
      light: { background: '#edf3f8', surface: '#fbfdff', surfaceStrong: '#ffffff', border: '#8b98a4', text: '#18242d', muted: '#5d6b77', accent: '#274c69', accentSoft: '#dce7ef', nodeFill: '#f5f9fc', edge: '#345a79', overlay: '#70859b', shadow: 'rgba(24, 36, 45, 0.16)' },
      dark: { background: '#1a232d', surface: '#263240', surfaceStrong: '#31404f', border: '#657588', text: '#eef4f8', muted: '#c4cdd6', accent: '#95b8d3', accentSoft: '#3b4b5d', nodeFill: '#394a59', edge: '#94bcdc', overlay: '#c0cfdd', shadow: 'rgba(0, 0, 0, 0.28)' },
    },
    rohan: {
      light: { background: '#f1e8d5', surface: '#fff8eb', surfaceStrong: '#fffdf7', border: '#9f8b64', text: '#231c11', muted: '#67563d', accent: '#785b28', accentSoft: '#ecdfbf', nodeFill: '#fff7e6', edge: '#8c6b33', overlay: '#58734f', shadow: 'rgba(35, 28, 17, 0.16)' },
      dark: { background: '#221d17', surface: '#312920', surfaceStrong: '#3a3127', border: '#78684c', text: '#f5e9d5', muted: '#d1c0a4', accent: '#d0a96b', accentSoft: '#4c3d2a', nodeFill: '#403428', edge: '#d3ab6d', overlay: '#95ae76', shadow: 'rgba(0, 0, 0, 0.28)' },
    },
    mirkwood: {
      light: { background: '#e4ece2', surface: '#f5faf2', surfaceStrong: '#fbfef9', border: '#7e8e79', text: '#1a2419', muted: '#556452', accent: '#335946', accentSoft: '#d7e4da', nodeFill: '#f3faef', edge: '#487260', overlay: '#6f5b37', shadow: 'rgba(26, 36, 25, 0.16)' },
      dark: { background: '#1a211c', surface: '#263029', surfaceStrong: '#303b33', border: '#62766a', text: '#edf3ed', muted: '#c0cbc2', accent: '#92bc9f', accentSoft: '#39473e', nodeFill: '#39453c', edge: '#90bb9d', overlay: '#cfb173', shadow: 'rgba(0, 0, 0, 0.28)' },
    },
    imladris: {
      light: { background: '#eef0f8', surface: '#fbfbff', surfaceStrong: '#ffffff', border: '#9b98ad', text: '#201d2e', muted: '#625b70', accent: '#4a5f91', accentSoft: '#dee5f5', nodeFill: '#f7f8ff', edge: '#5c6fa4', overlay: '#7a698f', shadow: 'rgba(32, 29, 46, 0.16)' },
      dark: { background: '#1b1f28', surface: '#282f3b', surfaceStrong: '#333b4a', border: '#6c7489', text: '#f1f3fa', muted: '#ced2de', accent: '#9baddf', accentSoft: '#414c61', nodeFill: '#3a4455', edge: '#9eb0e2', overlay: '#d8cdef', shadow: 'rgba(0, 0, 0, 0.28)' },
    },
  }

  return scope === 'page' ? pagePalettes[preset][normalizedMode] : treePalettes[preset][normalizedMode]
}

function getNeutralPalette(scope: ThemeScope, mode: Extract<ThemeMode, 'light' | 'dark'>): ThemePalette {
  if (scope === 'page') {
    return mode === 'dark'
      ? {
        background: '#1b1f24',
        surface: '#252c34',
        surfaceStrong: '#2f3842',
        border: '#5f6a77',
        text: '#edf1f5',
        muted: '#c0c8d2',
        accent: '#8fb2d1',
        accentSoft: '#3c4a59',
        shadow: 'rgba(0, 0, 0, 0.28)',
      }
      : {
        background: '#e9edf2',
        surface: '#f5f8fb',
        surfaceStrong: '#ffffff',
        border: '#95a2af',
        text: '#1b2632',
        muted: '#566473',
        accent: '#365a78',
        accentSoft: '#dce5ee',
        shadow: 'rgba(27, 38, 50, 0.16)',
      }
  }

  return mode === 'dark'
    ? {
      background: '#484a4d',
      surface: '#242f3a',
      surfaceStrong: '#2f3c49',
      border: '#607080',
      text: '#edf2f6',
      muted: '#bfccd6',
      accent: '#94b8d8',
      accentSoft: '#3b4d60',
      nodeFill: '#374657',
      edge: '#d2eaff',
      overlay: '#ffe2b5',
      shadow: 'rgba(0, 0, 0, 0.28)',
    }
    : {
      background: '#edf2f7',
      surface: '#f9fbfd',
      surfaceStrong: '#ffffff',
      border: '#97a7b6',
      text: '#1c2b36',
      muted: '#5a6e7f',
      accent: '#3d6281',
      accentSoft: '#dce7f2',
      nodeFill: '#f6f9fc',
      edge: '#4f6f8b',
      overlay: '#7b93aa',
      shadow: 'rgba(28, 43, 54, 0.16)',
    }
}

function getCustomPalette(scope: ThemeScope, theme: ThemeState): ThemePalette {
  if (theme.mode !== 'dark') {
    return theme.custom
  }

  const source = theme.custom
  const tree = scope === 'tree'
  return {
    background: tree ? `color-mix(in srgb, ${source.background} 29%, #000205)` : `color-mix(in srgb, ${source.background} 18%, black 82%)`,
    surface: `color-mix(in srgb, ${source.surface} 22%, black 78%)`,
    surfaceStrong: `color-mix(in srgb, ${source.surfaceStrong} 30%, black 70%)`,
    border: `color-mix(in srgb, ${source.border} 48%, white 52%)`,
    text: `color-mix(in srgb, ${source.text} ${tree ? 4 : 12}%, white)`,
    muted: `color-mix(in srgb, ${source.muted} ${tree ? 14 : 28}%, white)`,
    accent: `color-mix(in srgb, ${source.accent} ${tree ? 50 : 68}%, white)`,
    accentSoft: `color-mix(in srgb, ${source.accentSoft} 38%, black 62%)`,
    nodeFill: `color-mix(in srgb, ${source.nodeFill || source.surfaceStrong} ${tree ? '34%, #0a1726' : '30%, black'})`,
    edge: tree ? `color-mix(in srgb, ${source.edge || source.accent} 18%, #eff9ff)` : `color-mix(in srgb, ${source.edge || source.accent} 70%, white)`,
    overlay: tree ? `color-mix(in srgb, ${source.overlay || source.border} 16%, #fff3d4)` : `color-mix(in srgb, ${source.overlay || source.border} 68%, white)`,
    shadow: 'rgba(0, 0, 0, 0.38)',
  }
}

export function getActivePalette(scope: ThemeScope, theme: ThemeState) {
  if (theme.preset === 'custom') {
    return getCustomPalette(scope, theme)
  }

  if (theme.mode === 'thematic') {
    return getPresetPalette(scope, theme.preset, 'light')
  }

  return getNeutralPalette(scope, theme.mode)
}

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'thematic'
}

function isThemePreset(value: unknown): value is ThemePreset {
  return value === 'tolkien' || value === 'gondor' || value === 'rohan' || value === 'mirkwood' || value === 'imladris' || value === 'custom'
}

function isFilterLogic(value: unknown): value is FilterLogic {
  return value === 'and' || value === 'or'
}

function isFadeMode(value: unknown): value is FadeMode {
  return value === 'dim' || value === 'hide'
}

function isTreeMode(value: unknown): value is TreeModeId {
  return value === 'mode0' || value === 'mode1' || value === 'mode2' || value === 'modeA' || value === 'modeC' || value === 'modeD' || value === 'modeR' || value === 'modeR2' || value === 'modeR3' || value === 'modeR3B' || value === 'modeR3C'
}

function sanitizeThemeState(input: unknown, fallback: ThemeState): ThemeState {
  if (!input || typeof input !== 'object') {
    return fallback
  }

  const raw = input as Partial<ThemeState>
  const mode = isThemeMode(raw.mode) ? raw.mode : fallback.mode
  const preset = isThemePreset(raw.preset) ? raw.preset : fallback.preset
  const custom = typeof raw.custom === 'object' && raw.custom
    ? { ...fallback.custom, ...(raw.custom as Partial<ThemePalette>) }
    : fallback.custom

  return {
    mode,
    preset,
    custom,
    fontBody: typeof raw.fontBody === 'string' && raw.fontBody.length > 0 ? raw.fontBody : fallback.fontBody,
    fontDisplay: typeof raw.fontDisplay === 'string' && raw.fontDisplay.length > 0 ? raw.fontDisplay : fallback.fontDisplay,
  }
}

function sanitizePanelState(input: unknown, fallback: PanelState): PanelState {
  if (!input || typeof input !== 'object') {
    return fallback
  }

  const raw = input as Partial<PanelState>
  return {
    collapsed: typeof raw.collapsed === 'boolean' ? raw.collapsed : fallback.collapsed,
    undocked: typeof raw.undocked === 'boolean' ? raw.undocked : fallback.undocked,
    x: typeof raw.x === 'number' ? raw.x : fallback.x,
    y: typeof raw.y === 'number' ? raw.y : fallback.y,
    width: clamp(typeof raw.width === 'number' ? raw.width : fallback.width, 280, 640),
    height: clamp(typeof raw.height === 'number' ? raw.height : fallback.height, 320, 900),
  }
}

function sanitizeFilterState(input: unknown): FilterState {
  if (!input || typeof input !== 'object') {
    return emptyFilters
  }

  const raw = input as Partial<FilterState>
  const pick = (value: unknown) => Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : []

  return {
    houses: pick(raw.houses),
    species: pick(raw.species),
    genders: pick(raw.genders),
    eras: pick(raw.eras),
  }
}

function normalizePersistedState(input: PersistedState, defaults: WorkspaceDefaults): PersistedState {
  const datasetName: DatasetName = input.datasetName === 'demo' || input.datasetName === 'testing' || input.datasetName === 'prod' ? input.datasetName : 'demo'
  const activePage: PageKey = input.activePage === 'family-tree' || input.activePage === 'impressum' || input.activePage === 'disclaimer' ? input.activePage : 'family-tree'
  if (input.personTileDesign !== undefined && input.personTileDesign !== 'simple' && input.personTileDesign !== 'illustrated') {
    console.warn('Unsupported saved person-tile design; restoring the Simple design.')
  }

  return {
    version: 1,
    datasetName,
    activePage,
    treeMode: isTreeMode(input.treeMode) ? input.treeMode : defaults.treeMode,
    ...(input.personTileDesign === 'simple' || input.personTileDesign === 'illustrated' ? { personTileDesign: input.personTileDesign } : {}),
    followRulerLine: typeof input.followRulerLine === 'boolean' ? input.followRulerLine : false,
    overlayEnabled: typeof input.overlayEnabled === 'boolean' ? input.overlayEnabled : true,
    debugOverlaysEnabled: Boolean(input.debugOverlaysEnabled),
    pageTheme: sanitizeThemeState(input.pageTheme, defaults.pageTheme),
    treeTheme: sanitizeThemeState(input.treeTheme, defaults.treeTheme),
    leftPanel: sanitizePanelState(input.leftPanel, defaults.leftPanel),
    rightPanel: sanitizePanelState(input.rightPanel, defaults.rightPanel),
    legendMinimized: typeof input.legendMinimized === 'boolean' ? input.legendMinimized : defaults.legendMinimized,
    wideMode: Boolean(input.wideMode),
    filterLogic: isFilterLogic(input.filterLogic) ? input.filterLogic : 'and',
    showInTree: typeof input.showInTree === 'boolean' ? input.showInTree : true,
    fadeMode: isFadeMode(input.fadeMode) ? input.fadeMode : 'dim',
    filters: sanitizeFilterState(input.filters),
    searchQuery: typeof input.searchQuery === 'string' ? input.searchQuery : '',
  }
}

export function readStoredState(storageKey: string, defaults: WorkspaceDefaults): PersistedState | null {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const rawValue = window.localStorage.getItem(storageKey)
    if (!rawValue) {
      return null
    }

    const parsed = JSON.parse(rawValue) as PersistedState
    return parsed.version === 1 ? normalizePersistedState(parsed, defaults) : null
  } catch (error) {
    console.warn(`Could not restore preferences from ${storageKey}.`, error)
    return null
  }
}

export function formatTimeLabel(value: Person['birth']) {
  return value ? `${value.era} ${value.year}` : 'Unknown'
}

export function isFilterActive(filters: FilterState) {
  return filters.houses.length > 0 || filters.species.length > 0 || filters.genders.length > 0 || filters.eras.length > 0
}
