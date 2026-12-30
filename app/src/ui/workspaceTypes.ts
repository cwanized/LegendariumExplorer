import type { DatasetName } from '../graph'
import type { PersonTileDesign } from '../tree/personTile/model'

export type PageKey = 'family-tree' | 'impressum' | 'disclaimer'

export type ThemeMode = 'light' | 'dark' | 'thematic'

export type ThemePreset = 'tolkien' | 'gondor' | 'rohan' | 'mirkwood' | 'imladris' | 'custom'

export type ThemeScope = 'page' | 'tree'

export type FilterLogic = 'and' | 'or'

export type FadeMode = 'dim' | 'hide'

export type PanelSide = 'left' | 'right'

export type ExportScope = 'current' | 'all'

export type TreeModeId = 'mode0' | 'mode1' | 'mode2' | 'modeA' | 'modeC' | 'modeD' | 'modeR' | 'modeR2' | 'modeR3' | 'modeR3B' | 'modeR3C'

export type ThemePalette = {
  background: string
  surface: string
  surfaceStrong: string
  border: string
  text: string
  muted: string
  accent: string
  accentSoft: string
  nodeFill?: string
  edge?: string
  overlay?: string
  shadow?: string
}

export type ThemeState = {
  mode: ThemeMode
  preset: ThemePreset
  custom: ThemePalette
  fontBody: string
  fontDisplay: string
}

export type PanelState = {
  collapsed: boolean
  undocked: boolean
  x: number
  y: number
  width: number
  height: number
}

export type FilterState = {
  houses: string[]
  species: string[]
  genders: string[]
  eras: string[]
}

export type PersistedState = {
  version: number
  datasetName: DatasetName
  activePage: PageKey
  treeMode: TreeModeId
  personTileDesign?: PersonTileDesign
  followRulerLine?: boolean
  overlayEnabled?: boolean
  debugOverlaysEnabled?: boolean
  pageTheme: ThemeState
  treeTheme: ThemeState
  leftPanel: PanelState
  rightPanel: PanelState
  legendMinimized: boolean
  wideMode: boolean
  filterLogic: FilterLogic
  showInTree: boolean
  fadeMode: FadeMode
  filters: FilterState
  searchQuery: string
}

export const emptyFilters: FilterState = {
  houses: [],
  species: [],
  genders: [],
  eras: [],
}

export type WorkspaceDefaults = Pick<PersistedState, 'treeMode' | 'pageTheme' | 'treeTheme' | 'leftPanel' | 'rightPanel' | 'legendMinimized'>
