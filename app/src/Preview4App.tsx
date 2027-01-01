import type { CSSProperties, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react'
import { lazy, startTransition, Suspense, useCallback, useEffect, useEffectEvent, useId, useMemo, useRef, useState } from 'react'
import { Rnd } from 'react-rnd'
import type {
  DatasetName,
  Person,
  UUID
} from './graph'
import {
  getGraphBounds
} from './graph'
import { formatPreview4FontFamily, getPreview4DisplayFont, preview4Defaults, preview4StorageKey } from './preview4/defaults'
import { Preview4Appearance } from './preview4/Preview4Appearance'
import { Preview4Dialog } from './preview4/Preview4Dialog'
import { Preview4Header } from './preview4/Preview4Header'
import { Preview4Toolbar } from './preview4/Preview4Toolbar'
import { Preview4Workspace } from './preview4/Preview4Workspace'
import './Preview4App.css'
import { createCameraStore, getPannedCamera, type PanState } from './tree/camera'
import { treeModeOptions } from './tree/modes'
import { downloadText, exportSvgAsPng, exportSvgWithViewBoxAsPng } from './tree/svgExport'
import {
  expandCameraBounds,
} from './tree/treeCore'
import { useTreeModel } from './tree/useTreeModel'
import { buildPersonTileModel, createTextMeasurer, type PersonTileDesign } from './tree/personTile/model'
import { AppSelect, IconButton, WorkspaceIcon } from './ui/controls'
import { clamp } from './ui/numbers'
import { UiThemeScope } from './ui/themeScope'
import { fontOptions, formatTimeLabel, getActivePalette, isFilterActive, readStoredState } from './ui/workspace'
import {
  emptyFilters,
  type ExportScope,
  type FadeMode,
  type FilterLogic,
  type FilterState,
  type PageKey,
  type PanelSide,
  type PanelState,
  type PersistedState,
  type ThemeMode,
  type ThemePalette,
  type ThemePreset,
  type ThemeScope,
  type ThemeState,
  type TreeModeId
} from './ui/workspaceTypes'

type DragState = {
  side: PanelSide
  startX: number
  startY: number
  originX: number
  originY: number
}

type ResizeState = {
  side: PanelSide
  undocked: boolean
  startX: number
  startY: number
  originWidth: number
  originHeight: number
}

const COMPACT_BREAKPOINT = 1024
const IllustratedPersonTile = lazy(() => import('./tree/personTile/PersonTile'))

export default function Preview4App() {
  const storageKey = preview4StorageKey
  const defaults = preview4Defaults
  const [storedState] = useState(() => readStoredState(storageKey, defaults))
  const [activePage, setActivePage] = useState<PageKey>(storedState?.activePage ?? 'family-tree')
  const [datasetName, setDatasetName] = useState<DatasetName>(storedState?.datasetName ?? 'demo')
  const [treeMode, setTreeMode] = useState<TreeModeId>(storedState?.treeMode ?? defaults.treeMode)
  const [personTileDesign, setPersonTileDesign] = useState<PersonTileDesign>(storedState?.personTileDesign ?? defaults.personTileDesign)
  const [followRulerLine, setFollowRulerLine] = useState(storedState?.followRulerLine ?? false)
  const [overlayEnabled, setOverlayEnabled] = useState(storedState?.overlayEnabled ?? true)
  const [debugOverlaysEnabled, setDebugOverlaysEnabled] = useState(Boolean(storedState?.debugOverlaysEnabled))
  const [pageTheme, setPageTheme] = useState<ThemeState>(storedState?.pageTheme ?? defaults.pageTheme)
  const [treeTheme, setTreeTheme] = useState<ThemeState>(storedState?.treeTheme ?? defaults.treeTheme)
  const [leftPanel, setLeftPanel] = useState<PanelState>(storedState?.leftPanel ?? defaults.leftPanel)
  const [rightPanel, setRightPanel] = useState<PanelState>(storedState?.rightPanel ?? defaults.rightPanel)
  const [legendMinimized, setLegendMinimized] = useState(storedState?.legendMinimized ?? defaults.legendMinimized)
  const [wideMode, setWideMode] = useState(storedState?.wideMode ?? false)
  const [contentFullscreen, setContentFullscreen] = useState(false)
  const [, setBrowserFullscreen] = useState(false)
  const [filterLogic, setFilterLogic] = useState<FilterLogic>(storedState?.filterLogic ?? 'and')
  const [showInTree, setShowInTree] = useState(storedState?.showInTree ?? true)
  const [fadeMode, setFadeMode] = useState<FadeMode>(storedState?.fadeMode ?? 'dim')
  const [filters, setFilters] = useState<FilterState>(storedState?.filters ?? emptyFilters)
  const [searchQuery, setSearchQuery] = useState(storedState?.searchQuery ?? '')
  const deletingSearchText = useRef(false)
  const [filtersExpanded, setFiltersExpanded] = useState(() => isFilterActive(storedState?.filters ?? emptyFilters))

  const [cameraStore] = useState(createCameraStore)
  const { ref: latestCameraRef, setCamera } = cameraStore

  const [selectionA, setSelectionA] = useState<UUID | null>(null)
  const [selectionB, setSelectionB] = useState<UUID | null>(null)
  const [spouseOwnerOverrides, setSpouseOwnerOverrides] = useState<Record<string, UUID>>({})
  const [focusedPersonId, setFocusedPersonId] = useState<UUID | null>(null)
  const [inspectedPersonId, setInspectedPersonId] = useState<UUID | null>(null)
  const [themeEditorScope, setThemeEditorScope] = useState<ThemeScope | null>(null)
  const [toolsOpen, setToolsOpen] = useState(false)
  const [compactLayout, setCompactLayout] = useState(typeof window !== 'undefined' ? window.innerWidth < COMPACT_BREAKPOINT : false)
  const [dragState, setDragState] = useState<DragState | null>(null)
  const [panState, setPanState] = useState<PanState | null>(null)
  const [resizeState, setResizeState] = useState<ResizeState | null>(null)
  const [exportState, setExportState] = useState<'idle' | 'working' | 'error'>('idle')
  const [exportMessage, setExportMessage] = useState('')
  const canvasViewportRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const pinchDistanceRef = useRef<number | null>(null)
  const touchPanRef = useRef<PanState | null>(null)
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const preferredFocusIdRef = useRef<UUID | null>(null)
  const panelId = useId().replace(/:/g, '-')

  const rootClassName = 'workspace-root preview4-root'

  useEffect(() => {

    const previousTitle = document.title
    document.title = 'Legendarium Explorer | Preview4'
    return () => { document.title = previousTitle }
  }, [])

  const illustratedEnabled = personTileDesign === 'illustrated' && treeMode === 'modeR3C'
  const tileFontBody = formatPreview4FontFamily(treeTheme.fontBody)
  const tileFontDisplay = getPreview4DisplayFont(treeTheme)
  const measureText = useMemo(createTextMeasurer, [])
  const createIllustratedModel = useCallback((person: Person) => buildPersonTileModel(person, {
    design: 'illustrated', width: 320, fontBody: tileFontBody, fontDisplay: tileFontDisplay, measureText,
  }), [measureText, tileFontBody, tileFontDisplay])
  const getNodeSize = useMemo(() => illustratedEnabled ? (person: Person) => {
    const { width, height } = createIllustratedModel(person)
    return { width, height }
  } : undefined, [createIllustratedModel, illustratedEnabled])
  const { graphState, treeDebugData, errorMessage, isLoading, activeModeDefinition, viewState, renderedTree, sceneBounds } = useTreeModel({ datasetName, treeMode, followRulerLine, overlayEnabled, filters, filterLogic, searchQuery, selectionA, selectionB, fadeMode, spouseOwnerOverrides, latestCameraRef, preferredFocusIdRef, setCamera, getNodeSize })
  const tileModels = useMemo(() => illustratedEnabled && graphState
    ? new Map(graphState.validation.persons.map((person) => [person.id, createIllustratedModel(person)]))
    : undefined, [createIllustratedModel, graphState, illustratedEnabled])

  useEffect(() => {
    setSelectionA(null)
    setSelectionB(null)
    setSpouseOwnerOverrides({})
    setFocusedPersonId(null)
    setInspectedPersonId(null)
  }, [datasetName])

  const zoomCanvasWithFactor = useCallback((factor: number, clientX: number, clientY: number, gesture?: 'wheel' | 'touch') => {
    const rect = (svgRef.current)?.getBoundingClientRect()
    if (!rect) return

    const ratioX = (clientX - rect.left) / rect.width
    const ratioY = (clientY - rect.top) / rect.height

    setCamera((current) => {
      if (!current) return current
      let nextWidth: number
      let nextHeight: number
      if (sceneBounds) {
        const minFactor = Math.min(1, Math.max(420 / current.width, 320 / current.height))
        const maxFactor = Math.max(1, sceneBounds.width / current.width, sceneBounds.height / current.height)
        const nextFactor = clamp(factor, minFactor, maxFactor)
        if (illustratedEnabled && nextFactor === maxFactor) {
          const width = current.width * nextFactor
          const height = current.height * nextFactor
          return {
            x: sceneBounds.x + (sceneBounds.width - width) / 2,
            y: sceneBounds.y + (sceneBounds.height - height) / 2,
            width, height,
          }
        }
        if (nextFactor === 1) return current
        nextWidth = current.width * nextFactor
        nextHeight = current.height * nextFactor
      } else {
        nextWidth = clamp(current.width * factor, 420, 5000)
        nextHeight = clamp(current.height * factor, 320, 4200)
      }
      const focusX = current.x + current.width * ratioX
      const focusY = current.y + current.height * ratioY
      return {
        width: nextWidth,
        height: nextHeight,
        x: focusX - nextWidth * ratioX,
        y: focusY - nextHeight * ratioY,
      }
    }, gesture)
  }, [illustratedEnabled, sceneBounds, setCamera])

  useEffect(() => {
    preferredFocusIdRef.current = focusedPersonId ?? inspectedPersonId ?? selectionA ?? selectionB
  }, [focusedPersonId, inspectedPersonId, selectionA, selectionB])

  useEffect(() => {
    const handleResize = () => {
      const nextCompact = window.innerWidth < COMPACT_BREAKPOINT
      setCompactLayout(nextCompact)

      if (nextCompact) {
        setLeftPanel((current) => ({ ...current, collapsed: true }))
        setRightPanel((current) => ({ ...current, collapsed: true }))
      }
    }

    handleResize()
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  useEffect(() => {
    const handleFullscreenChange = () => {
      setBrowserFullscreen(Boolean(document.fullscreenElement))
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (document.querySelector('.preview4-dialog[open]')) return
      const editing = event.target instanceof HTMLElement && (event.target.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(event.target.tagName))
      if (editing && event.key !== 'Escape' && !(event.ctrlKey && event.key.toLowerCase() === 'f')) return

      if (event.key === 'Escape') {
        setThemeEditorScope(null)

        if (selectionA || selectionB) {
          setSelectionA(null)
          setSelectionB(null)
        } else {
          setFocusedPersonId(null)
          setInspectedPersonId(null)
        }
      }

      if (((event.ctrlKey && event.key.toLocaleLowerCase() === 'f') || (!event.ctrlKey && event.key.toLocaleLowerCase() === 'f' && activePage === 'family-tree'))) {
        if (activePage !== 'family-tree') return
        event.preventDefault()
        {
          setWideMode(false)
          setLeftPanel((current) => ({ ...current, collapsed: false }))
          if (compactLayout) setRightPanel((current) => ({ ...current, collapsed: true }))
          requestAnimationFrame(() => searchInputRef.current?.focus())
        }
      }

      if (event.ctrlKey && event.key === '0' && graphState) {
        event.preventDefault()
        setCamera(getGraphBounds(graphState.layout.nodes))
      }

      if (event.key === 'F11' && activePage === 'family-tree') {
        event.preventDefault()
        void toggleBrowserFullscreen()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [activePage, compactLayout, graphState, selectionA, selectionB, setCamera])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        version: 1,
        datasetName,
        activePage,
        treeMode,
        personTileDesign,
        followRulerLine,
        overlayEnabled,
        debugOverlaysEnabled,
        pageTheme,
        treeTheme,
        leftPanel,
        rightPanel,
        legendMinimized,
        wideMode,
        filterLogic,
        showInTree,
        fadeMode,
        filters,
        searchQuery,
      } satisfies PersistedState),
    )
  }, [activePage, datasetName, debugOverlaysEnabled, fadeMode, filterLogic, filters, followRulerLine, leftPanel, legendMinimized, overlayEnabled, pageTheme, personTileDesign, rightPanel, searchQuery, showInTree, storageKey, treeMode, treeTheme, wideMode])

  useEffect(() => {
    if (!dragState) {
      return
    }

    const handlePointerMove = (event: PointerEvent) => {
      const shellRect = canvasViewportRef.current?.getBoundingClientRect()
      if (!shellRect) {
        return
      }

      const panel = dragState.side === 'left' ? leftPanel : rightPanel
      const nextX = clamp(dragState.originX + (event.clientX - dragState.startX), 12, Math.max(12, shellRect.width - panel.width - 12))
      const nextY = clamp(dragState.originY + (event.clientY - dragState.startY), 64, Math.max(64, shellRect.height - panel.height - 12))

      if (dragState.side === 'left') {
        setLeftPanel((current) => ({ ...current, x: nextX, y: nextY }))
      } else {
        setRightPanel((current) => ({ ...current, x: nextX, y: nextY }))
      }
    }

    const stopDragging = () => {
      setDragState(null)
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', stopDragging)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', stopDragging)
    }
  }, [dragState, leftPanel, rightPanel])

  useEffect(() => {
    if (!resizeState) {
      return
    }

    const handlePointerMove = (event: PointerEvent) => {
      const deltaX = event.clientX - resizeState.startX
      const deltaY = event.clientY - resizeState.startY

      if (resizeState.side === 'left') {
        setLeftPanel((current) => {
          const width = clamp(resizeState.originWidth + deltaX, 280, resizeState.undocked ? 640 : 520)
          const height = resizeState.undocked ? clamp(resizeState.originHeight + deltaY, 320, 900) : current.height
          return { ...current, width, height }
        })
      } else {
        setRightPanel((current) => {
          const width = clamp(resizeState.originWidth - deltaX, 280, resizeState.undocked ? 640 : 520)
          const height = resizeState.undocked ? clamp(resizeState.originHeight + deltaY, 320, 900) : current.height
          return { ...current, width, height }
        })
      }
    }

    const stopResizing = () => {
      setResizeState(null)
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', stopResizing)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', stopResizing)
    }
  }, [resizeState])

  useEffect(() => {
    if (!panState) {
      return
    }

    const handlePointerMove = (event: PointerEvent) => {
      const rect = (svgRef.current)?.getBoundingClientRect()
      if (!rect) {
        return
      }

      setCamera(getPannedCamera(panState, event.clientX, event.clientY, rect), 'drag')
    }

    const stopPanning = () => {
      cameraStore.endGesture()
      setPanState(null)
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', stopPanning)
    window.addEventListener('pointercancel', stopPanning)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', stopPanning)
      window.removeEventListener('pointercancel', stopPanning)
    }
  }, [cameraStore, panState, setCamera])

  useEffect(() => {
    if (isLoading || activePage !== 'family-tree') {
      return
    }

    const shell = canvasViewportRef.current
    if (!shell) {
      return
    }

    const isPanelInteraction = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        return false
      }

      return Boolean(target.closest('.workspace-primary-panel, .workspace-legend, .preview4-dialog, .preview4-zoom-controls'))
    }

    const isInsideTreeShell = (clientX: number, clientY: number) => {
      const rect = (svgRef.current)?.getBoundingClientRect()
      if (!rect) return false
      return clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom
    }

    let wheelFrame: number | null = null
    let wheelSteps = 0
    let wheelX = 0
    let wheelY = 0
    const handleWheel = (event: WheelEvent) => {
      const mode = event.deltaMode
      if (!event.deltaY || isPanelInteraction(event.target) || !isInsideTreeShell(event.clientX, event.clientY)) {
        return
      }

      event.preventDefault()
      // One notch is typically 100 CSS pixels or three lines. Keep fractional trackpad input.
      const units = mode === WheelEvent.DOM_DELTA_LINE ? 3 : mode === WheelEvent.DOM_DELTA_PAGE ? 1 : 100
      wheelSteps += clamp(event.deltaY / units, -4, 4)
      wheelX = event.clientX
      wheelY = event.clientY
      if (wheelFrame !== null) return
      wheelFrame = requestAnimationFrame(() => {
        wheelFrame = null
        const steps = wheelSteps
        wheelSteps = 0
        if (steps) zoomCanvasWithFactor(0.92 ** -steps, wheelX, wheelY, 'wheel')
      })
    }

    const handleTouchMove = (event: TouchEvent) => {
      if (isPanelInteraction(event.target)) {
        return
      }

      if (event.touches.length === 1 && touchPanRef.current) {
        const rect = svgRef.current?.getBoundingClientRect()
        if (rect) {
          event.preventDefault()
          setCamera(getPannedCamera(touchPanRef.current, event.touches[0].clientX, event.touches[0].clientY, rect), 'touch')
        }
        return
      }

      if (event.touches.length < 2) return
      touchPanRef.current = null
      const first = event.touches[0]
      const second = event.touches[1]
      const distance = Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY)
      const centerX = (first.clientX + second.clientX) / 2
      const centerY = (first.clientY + second.clientY) / 2

      if (!isInsideTreeShell(centerX, centerY)) {
        pinchDistanceRef.current = null
        return
      }

      if (pinchDistanceRef.current === null) {
        pinchDistanceRef.current = distance
        event.preventDefault()
        return
      }

      const previousDistance = pinchDistanceRef.current
      const distanceDelta = Math.abs(distance - previousDistance)
      pinchDistanceRef.current = distance
      event.preventDefault()
      if (distanceDelta < 1.5 || distance <= 0) {
        return
      }

      const factor = clamp(previousDistance / distance, 0.92, 1.08)
      zoomCanvasWithFactor(factor, centerX, centerY, 'touch')
    }

    const resetPinch = () => {
      cameraStore.endGesture()
      pinchDistanceRef.current = null
      touchPanRef.current = null
    }

    const handleTouchStart = (event: TouchEvent) => {

      const touch = event.touches[0]
      touchPanRef.current = event.touches.length === 1 && latestCameraRef.current && !isPanelInteraction(event.target) && isInsideTreeShell(touch.clientX, touch.clientY)
        ? { startX: touch.clientX, startY: touch.clientY, origin: latestCameraRef.current }
        : null
    }

    window.addEventListener('wheel', handleWheel, { passive: false, capture: true })
    shell.addEventListener('touchmove', handleTouchMove, { passive: false })
    shell.addEventListener('touchstart', handleTouchStart, { passive: true })
    shell.addEventListener('touchend', resetPinch)
    shell.addEventListener('touchcancel', resetPinch)

    return () => {
      window.removeEventListener('wheel', handleWheel, { capture: true })
      if (wheelFrame !== null) cancelAnimationFrame(wheelFrame)
      shell.removeEventListener('touchmove', handleTouchMove)
      shell.removeEventListener('touchstart', handleTouchStart)
      shell.removeEventListener('touchend', resetPinch)
      shell.removeEventListener('touchcancel', resetPinch)
    }
  }, [activePage, cameraStore, isLoading, latestCameraRef, setCamera, zoomCanvasWithFactor])

  const pagePalette = getActivePalette('page', pageTheme)
  const treePalette = getActivePalette('tree', treeTheme)
  const rootStyle = useMemo(() => ({
    '--workspace-page-bg': pagePalette.background,
    '--workspace-page-surface': pagePalette.surface,
    '--workspace-page-surface-strong': pagePalette.surfaceStrong,
    '--workspace-page-border': pagePalette.border,
    '--workspace-page-text': pagePalette.text,
    '--workspace-page-muted': pagePalette.muted,
    '--workspace-page-accent': pagePalette.accent,
    '--workspace-page-accent-soft': pagePalette.accentSoft,
    '--workspace-page-shadow': pagePalette.shadow ?? 'rgba(0, 0, 0, 0.18)',
    '--workspace-tree-bg': treePalette.background,
    '--workspace-tree-surface': treePalette.surface,
    '--workspace-tree-surface-strong': treePalette.surfaceStrong,
    '--workspace-tree-border': treePalette.border,
    '--workspace-tree-text': treePalette.text,
    '--workspace-tree-muted': treePalette.muted,
    '--workspace-tree-accent': treePalette.accent,
    '--workspace-tree-accent-soft': treePalette.accentSoft,
    '--workspace-tree-node-fill': treePalette.nodeFill ?? treePalette.surfaceStrong,
    '--workspace-tree-edge': treePalette.edge ?? treePalette.accent,
    '--workspace-tree-overlay': treePalette.overlay ?? treePalette.border,
    '--workspace-tree-shadow': treePalette.shadow ?? 'rgba(0, 0, 0, 0.16)',
    '--workspace-font-body': activePage === 'family-tree' ? treeTheme.fontBody : pageTheme.fontBody,
    '--workspace-font-display': activePage === 'family-tree' ? treeTheme.fontDisplay : pageTheme.fontDisplay,
    '--preview4-page-font-body': formatPreview4FontFamily(pageTheme.fontBody),
    '--preview4-page-font-display': getPreview4DisplayFont(pageTheme),
    '--preview4-tree-font-body': formatPreview4FontFamily(treeTheme.fontBody),
    '--preview4-tree-font-display': getPreview4DisplayFont(treeTheme),
  } as CSSProperties), [activePage, pagePalette.accent, pagePalette.accentSoft, pagePalette.background, pagePalette.border, pagePalette.muted, pagePalette.shadow, pagePalette.surface, pagePalette.surfaceStrong, pagePalette.text, pageTheme, treePalette.accent, treePalette.accentSoft, treePalette.background, treePalette.border, treePalette.edge, treePalette.muted, treePalette.nodeFill, treePalette.overlay, treePalette.shadow, treePalette.surface, treePalette.surfaceStrong, treePalette.text, treeTheme])

  useEffect(() => {
    const root = document.documentElement
    const entries = Object.entries(rootStyle).filter(([key, value]) => key.startsWith('--') && typeof value === 'string') as Array<[string, string]>
    const previousValues = new Map<string, string | null>()

    entries.forEach(([key, value]) => {
      previousValues.set(key, root.style.getPropertyValue(key) || null)
      root.style.setProperty(key, value)
    })

    return () => {
      previousValues.forEach((previousValue, key) => {
        if (previousValue === null) {
          root.style.removeProperty(key)
        } else {
          root.style.setProperty(key, previousValue)
        }
      })
    }
  }, [rootStyle])

  const fitSearchResults = useEffectEvent(() => {
    if (!graphState || !viewState) {
      return
    }

    const matchedNodes = new Map(
      viewState.searchResults
        .flatMap((person) => {
          const node = graphState.layout.nodes.get(person.id)
          return node ? [[person.id, node] as const] : []
        }),
    )

    if (matchedNodes.size === 0) {
      return
    }

    setCamera(getGraphBounds(matchedNodes), 'search')
  })

  useEffect(() => {
    // Deleting text broadens the results without requesting a new camera position.
    if (deletingSearchText.current) {
      deletingSearchText.current = false
      return
    }
    if (showInTree && activePage === 'family-tree') {
      fitSearchResults()
    }
  }, [activePage, filterLogic, filters, graphState, searchQuery, showInTree])

  // The initial search fit belongs to the new layout, not its navigation history.
  useEffect(() => {
    cameraStore.clearHistory()
  }, [cameraStore, graphState])

  if (errorMessage) {
    return (
      <main className={`${rootClassName} workspace-loading`} style={rootStyle}>
        <section className="workspace-loading-card">
          <p className="workspace-kicker">Legendarium Explorer</p>
          <h1>{'Preview4'} could not start</h1>
          <p>{errorMessage}</p>
        </section>
      </main>
    )
  }

  if (isLoading || !graphState || !renderedTree) {
    return (
      <main className={`${rootClassName} workspace-loading`} style={rootStyle}>
        <section className="workspace-loading-card">
          <p className="workspace-kicker">Legendarium Explorer</p>
          <h1>Preparing {'Preview4'}</h1>
          <p>Loading the dataset, validating biological relations, and building a deterministic first layout.</p>
        </section>
      </main>
    )
  }

  const { validation, layout } = graphState
  const resolvedViewState = viewState!
  const houseOptions = Array.from(new Set(validation.persons.flatMap((person) => person.houses ?? []))).sort((left, right) => left.localeCompare(right))
  const speciesOptions = Array.from(new Set(validation.persons.map((person) => person.species).filter((value): value is string => Boolean(value)))).sort((left, right) => left.localeCompare(right))
  const genderOptions = Array.from(new Set(validation.persons.map((person) => person.gender).filter((value): value is string => Boolean(value)))).sort((left, right) => left.localeCompare(right))
  const eraOptions = Array.from(new Set(validation.persons.flatMap((person) => [person.birth?.era, person.death?.era].filter((value): value is string => Boolean(value))))).sort((left, right) => left.localeCompare(right))
  const hasActiveFilters = isFilterActive(filters)
  const activeFilterCount = Object.values(filters).reduce((count, values) => count + values.length, 0)
  const { filteredPeople, searchResults, matchingNodeIds, selectedIds, selectedSet, lcaAnalysis, highlightedEdgeIds, filteredOutNodeIds, shouldHideNode, shouldDimNode, hasBothSelections, lcaState } = resolvedViewState

  const {
    spouseProjection,
    houseAnchors,
    overlayRelations,
    biologicalChildGroups,
    groupParentAnchorsByKey,
    r3ConnectorModelByKey,
  } = renderedTree
  const selectedCount = selectedIds.length
  const personA = selectionA ? validation.personById.get(selectionA) ?? null : null
  const personB = selectionB ? validation.personById.get(selectionB) ?? null : null
  const focusPerson = inspectedPersonId ? validation.personById.get(inspectedPersonId) ?? null : null
  const pageTreeThemeLabel = `${pageTheme.mode} / ${treeTheme.mode}`

  function updateThemePreset(scope: ThemeScope, preset: ThemePreset) {
    if (scope === 'page') {
      setPageTheme((current) => ({ ...current, preset, mode: preset === 'custom' ? current.mode : 'thematic' }))

    } else {
      setTreeTheme((current) => ({ ...current, preset, mode: preset === 'custom' ? current.mode : 'thematic' }))

    }
  }

  function updateThemeMode(scope: ThemeScope, mode: ThemeMode) {
    if (scope === 'page') {
      setPageTheme((current) => ({ ...current, mode, preset: mode === 'thematic' && current.preset === 'custom' ? 'tolkien' : current.preset }))
    } else {
      setTreeTheme((current) => ({ ...current, mode, preset: mode === 'thematic' && current.preset === 'custom' ? 'tolkien' : current.preset }))
    }
  }

  function updateCustomTheme(scope: ThemeScope, key: keyof ThemePalette, value: string) {
    if (scope === 'page') {
      setPageTheme((current) => ({ ...current, preset: 'custom', custom: { ...current.custom, [key]: value } }))
    } else {
      setTreeTheme((current) => ({ ...current, preset: 'custom', custom: { ...current.custom, [key]: value } }))
    }
  }

  function updateThemeFont(scope: ThemeScope, key: 'fontBody' | 'fontDisplay', value: string) {
    if (scope === 'page') {
      setPageTheme((current) => ({ ...current, [key]: value }))
    } else {
      setTreeTheme((current) => ({ ...current, [key]: value }))
    }
  }

  function centerPerson(personId: UUID, framing: 'close' | 'wide' = 'close') {
    const node = layout.nodes.get(personId)
    if (!node) {
      return
    }

    setFocusedPersonId(personId)
    setInspectedPersonId(personId)
    revealInspector()

    setCamera((current) => {
      if (!current) {
        return current
      }

      const viewport = svgRef.current?.getBoundingClientRect()
      const aspect = viewport?.width ? viewport.height / viewport.width : current.height / current.width
      const minWidth = illustratedEnabled ? node.height * 1.3 / aspect : 0
      const targetWidth = Math.max(node.width * 3, 600, minWidth) * (framing === 'wide' ? 1.8 : 1)
      const width = Math.max(minWidth, Math.min(current.width, targetWidth))
      const height = viewport?.width ? width * viewport.height / viewport.width : current.height
      return {
        ...current,
        width,
        height,
        x: node.x + node.width / 2 - width / 2,
        y: node.y + node.height / 2 - height / 2,
      }
    })
  }

  function assignSelection(slot: 'a' | 'b', personId: UUID) {
    setFocusedPersonId(personId)
    setInspectedPersonId(personId)
    revealInspector()
    startTransition(() => {
      if (slot === 'a') {
        setSelectionA(personId)
        setSelectionB((current) => current === personId ? null : current)
      } else {
        setSelectionB(personId)
        setSelectionA((current) => current === personId ? null : current)
      }
    })
  }

  function removeSelection(slot: 'a' | 'b') {
    if (slot === 'a') {
      setSelectionA(null)
    } else {
      setSelectionB(null)
    }
  }

  function toggleSelection(slot: 'a' | 'b', personId: UUID) {
    const alreadySelected = slot === 'a' ? selectionA === personId : selectionB === personId
    if (alreadySelected) {
      removeSelection(slot)
      return
    }

    assignSelection(slot, personId)
  }

  function handleNodeSelect(event: Pick<ReactMouseEvent<SVGGElement>, 'stopPropagation' | 'shiftKey'>, personId: UUID) {
    event.stopPropagation()
    startTransition(() => {
      if (event.shiftKey) {
        setSelectionB(personId)
        setSelectionA((current) => current === personId ? null : current)
      } else {
        setSelectionA(personId)
        setSelectionB((current) => current === personId ? null : current)
      }
    })

    setFocusedPersonId(personId)
    setInspectedPersonId(personId)
    revealInspector()
  }

  function clearSelection() {
    setSelectionA(null)
    setSelectionB(null)
    setFocusedPersonId(null)
    setInspectedPersonId(null)
  }

  function centerSelection(slot: 'a' | 'b') {
    const personId = slot === 'a' ? selectionA : selectionB
    if (!personId) {
      return
    }

    centerPerson(personId)
  }

  function swapSelections() {
    if (!selectionA || !selectionB || selectionA === selectionB) {
      return
    }

    setSelectionA(selectionB)
    setSelectionB(selectionA)
  }

  function centerLcaAncestor() {
    if (!lcaAnalysis) {
      return
    }

    centerPerson(lcaAnalysis.ancestorId)
  }

  function openSpouseContinuation(relationId: UUID, ownerId: UUID) {
    setSpouseOwnerOverrides((current) => ({
      ...current,
      [relationId]: ownerId,
    }))

    startTransition(() => {
      setSelectionA(ownerId)
      setSelectionB(null)
    })
  }

  function togglePanelCollapse(side: PanelSide) {
    {
      setWideMode(false)
      if (compactLayout) {
        if (side === 'left') setRightPanel((current) => ({ ...current, collapsed: true }))
        else setLeftPanel((current) => ({ ...current, collapsed: true }))
      }
    }
    if (side === 'left') {
      setLeftPanel((current) => ({ ...current, collapsed: wideMode ? false : !current.collapsed }))
    } else {
      setRightPanel((current) => ({ ...current, collapsed: wideMode ? false : !current.collapsed }))
    }
  }

  function revealInspector() {

    setWideMode(false)
    setRightPanel((current) => ({ ...current, collapsed: false }))
    if (compactLayout) setLeftPanel((current) => ({ ...current, collapsed: true }))
  }

  function togglePanelDock(side: PanelSide) {
    if (side === 'left') {
      setLeftPanel((current) => ({ ...current, undocked: !current.undocked }))
    } else {
      setRightPanel((current) => ({ ...current, undocked: !current.undocked }))
    }
  }

  function startPanelResize(side: PanelSide, undocked: boolean, event: ReactPointerEvent<HTMLDivElement>) {
    event.preventDefault()
    event.stopPropagation()
    const panel = side === 'left' ? leftPanel : rightPanel
    setResizeState({
      side,
      undocked,
      startX: event.clientX,
      startY: event.clientY,
      originWidth: panel.width,
      originHeight: panel.height,
    })
  }

  function startCanvasPan(event: ReactPointerEvent<SVGRectElement>) {
    if (event.pointerType === 'touch') {
      return
    }

    const origin = latestCameraRef.current
    if (origin) setPanState({ startX: event.clientX, startY: event.clientY, origin })
  }

  async function toggleBrowserFullscreen() {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen()
    } else {
      await document.exitFullscreen()
    }
  }

  async function handlePngExport(scope: ExportScope = 'current') {
    if (!svgRef.current) {
      return
    }

    try {
      setExportState('working')
      setExportMessage('')
      if (scope === 'current') {
        await exportSvgAsPng(svgRef.current, `legendarium-preview4-${datasetName}-current.png`, true)
      } else {
        const visibleNodes = new Map(
          validation.persons
            .filter((person) => !shouldHideNode(person.id))
            .flatMap((person) => {
              const node = layout.nodes.get(person.id)
              return node ? [[person.id, node] as const] : []
            }),
        )
        const bounds = expandCameraBounds(getGraphBounds(visibleNodes), overlayEnabled ? spouseProjection.nodes : [], houseAnchors)
        await exportSvgWithViewBoxAsPng(
          svgRef.current,
          `legendarium-${'preview4'}-${datasetName}-all.png`,
          `${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`,
          true,
        )
      }
      setExportState('idle')
    } catch (error) {
      setExportState('error')
      setExportMessage(error instanceof Error ? error.message : String(error))
    }
  }

  function handleJsonExport() {
    downloadText(
      `legendarium-${'preview4'}-${datasetName}.json`,
      JSON.stringify({ datasetName, selected: { a: selectionA, b: selectionB }, filters, filterLogic, warnings: validation.warnings, ignoredRelations: validation.ignoredRelations }, null, 2),
      'application/json',
    )
  }

  function toggleFilterValue(key: keyof FilterState, value: string) {
    setFilters((current) => {
      const values = current[key]
      return {
        ...current,
        [key]: values.includes(value) ? values.filter((entry) => entry !== value) : [...values, value].sort((left, right) => left.localeCompare(right)),
      }
    })
  }

  function clearFilters() {
    setFilters(emptyFilters)
  }

  function resetPreview4Settings() {
    const previewName = 'Preview4'
    const confirmed = window.confirm(`Reset all ${previewName} settings? This only clears local ${previewName} preferences.`)
    if (!confirmed) {
      return
    }

    window.localStorage.removeItem(storageKey)
    setActivePage('family-tree')
    setDatasetName('demo')
    setTreeMode(defaults.treeMode)
    setPersonTileDesign(defaults.personTileDesign)
    setFiltersExpanded(false)
    setFollowRulerLine(false)
    setOverlayEnabled(true)
    setPageTheme(defaults.pageTheme)
    setTreeTheme(defaults.treeTheme)
    setLeftPanel(defaults.leftPanel)
    setRightPanel(defaults.rightPanel)
    setLegendMinimized(defaults.legendMinimized)
    setWideMode(false)
    setContentFullscreen(false)
    setFilterLogic('and')
    setShowInTree(true)
    setFadeMode('dim')
    setFilters(emptyFilters)
    setSearchQuery('')
    setDebugOverlaysEnabled(false)
    setSelectionA(null)
    setSelectionB(null)
    setFocusedPersonId(null)
    setInspectedPersonId(null)
    setThemeEditorScope(null)
    setToolsOpen(false)
    setExportState('idle')
    setExportMessage('')
    setCamera(getGraphBounds(layout.nodes))
  }

  function renderFilterGroup(label: string, options: string[], active: string[], key: keyof FilterState) {
    return (
      <div className="workspace-filter-group">
        <div className="workspace-filter-label-row">
          <span>{label}</span>
          <span className="preview4-count">{active.length}</span>
        </div>
        <div className="workspace-chip-grid">
          {options.map((option) => (
            <button key={option} type="button" className={`workspace-chip ${active.includes(option) ? 'active' : ''}`} aria-pressed={active.includes(option)} onClick={() => toggleFilterValue(key, option)}>
              {option}
            </button>
          ))}
        </div>
      </div>
    )
  }

  function renderLeftPanel() {
    return (
      <div className="workspace-panel-body">
        <section className="workspace-card-block preview4-search-section">
          <div className="workspace-section-heading">
            <h3>Search</h3>
            <span className="preview4-count" role="status" aria-live="polite">{matchingNodeIds.size} found</span>
          </div>
          <div className="preview4-search-field">
            <WorkspaceIcon name="search" />
            <input ref={searchInputRef} className="workspace-search-input" aria-label="Search people" aria-describedby={`${panelId}-search-help`} spellCheck={false} autoComplete="off" autoCapitalize="none" value={searchQuery} onChange={(event) => {
              const { value } = event.currentTarget
              deletingSearchText.current = !value.trim() || (event.nativeEvent instanceof InputEvent && event.nativeEvent.inputType.startsWith('delete'))
              setSearchQuery(value)
            }} placeholder="Name, house, species, era..." />
            {searchQuery ? <IconButton icon="close" label="Clear search" subtle onClick={() => {
              deletingSearchText.current = true
              setSearchQuery('')
              searchInputRef.current?.focus()
            }} /> : null}
          </div>
          <p id={`${panelId}-search-help`} className="workspace-helper-text">
            {searchResults.length < matchingNodeIds.size ? `Showing the first ${searchResults.length} of ${matchingNodeIds.size} matches. ` : ''}
            Name matches first. Accents are optional.
          </p>
          <div className="workspace-search-results">
            {searchResults.map((person) => (
              <article key={person.id} className={`workspace-result-card${focusedPersonId === person.id ? ' is-focused' : ''}`}>
                <button type="button" className="workspace-result-main" aria-current={focusedPersonId === person.id ? true : undefined} onClick={() => centerPerson(person.id)}>
                  <strong>{person.name}</strong>
                  <span>{[person.species, person.gender, (person.houses ?? []).join(', ')].filter(Boolean).join(' • ') || 'No metadata'}</span>
                </button>
                <div className="workspace-result-actions workspace-result-actions-stack">
                  <IconButton
                    icon={selectionA === person.id ? 'remove-a' : 'add-a'}
                    label={selectionA === person.id ? 'Remove A' : 'Add A'}
                    className="workspace-search-action-button"
                    active={selectionA === person.id}
                    onClick={() => toggleSelection('a', person.id)}
                  />
                  <IconButton
                    icon={selectionB === person.id ? 'remove-b' : 'add-b'}
                    label={selectionB === person.id ? 'Remove B' : 'Add B'}
                    className="workspace-search-action-button"
                    active={selectionB === person.id}
                    onClick={() => toggleSelection('b', person.id)}
                  />
                </div>
              </article>
            ))}
            {searchResults.length === 0 ? <p className="workspace-empty">No results in the current filter scope.</p> : null}
          </div>
        </section>

        <details className="workspace-card-block preview4-filter-section" open={filtersExpanded} onToggle={(event) => setFiltersExpanded(event.currentTarget.open)}>
          <summary className="preview4-filter-summary">
            <span><WorkspaceIcon name="settings" />Filters</span>
            <span className="preview4-count">{activeFilterCount ? `${activeFilterCount} active` : 'All'}</span>
          </summary>
          <div className="preview4-filter-content">
            <div className="workspace-section-heading">
              <div className="preview4-segmented" role="group" aria-label="Filter logic">
                <button type="button" className={`workspace-chip ${filterLogic === 'and' ? 'active' : ''}`} aria-pressed={filterLogic === 'and'} onClick={() => setFilterLogic('and')}>AND</button>
                <button type="button" className={`workspace-chip ${filterLogic === 'or' ? 'active' : ''}`} aria-pressed={filterLogic === 'or'} onClick={() => setFilterLogic('or')}>OR</button>
              </div>
              <button type="button" className="workspace-text-button" disabled={!hasActiveFilters} onClick={clearFilters}>Clear filters</button>
            </div>
            <label className="workspace-checkbox-row">
              <input type="checkbox" checked={showInTree} onChange={(event) => setShowInTree(event.target.checked)} />
              Auto-fit matched nodes
            </label>
            {renderFilterGroup('House', houseOptions, filters.houses, 'houses')}
            {renderFilterGroup('Species', speciesOptions, filters.species, 'species')}
            {renderFilterGroup('Gender', genderOptions, filters.genders, 'genders')}
            {renderFilterGroup('Era', eraOptions, filters.eras, 'eras')}
            <p className="workspace-helper-text">{filteredPeople.length} people in the current filter scope.</p>
          </div>
        </details>

        <section className="workspace-card-block">
          <div className="workspace-section-heading">
            <h3>Selection</h3>
            <span className="workspace-selection-summary preview4-count">{selectedCount}/2 selected</span>
          </div>
          <div className="workspace-selection-actions">
            <button type="button" className="workspace-chip" onClick={swapSelections} disabled={!hasBothSelections}>Swap A/B</button>
            <button type="button" className="workspace-chip" onClick={clearSelection} disabled={selectedCount === 0}>Clear</button>
          </div>
          <p className="workspace-selection-row">
            <strong>A</strong>
            <span>{personA?.name ?? 'None selected'}</span>
            <span className="workspace-selection-row-actions">
              <button type="button" className="workspace-text-button" onClick={() => centerSelection('a')} disabled={!personA}>Focus</button>
              <button type="button" className="workspace-text-button" onClick={() => removeSelection('a')} disabled={!personA}>Remove</button>
            </span>
          </p>
          <p className="workspace-selection-row">
            <strong>B</strong>
            <span>{personB?.name ?? 'Use Shift+Click or Add B'}</span>
            <span className="workspace-selection-row-actions">
              <button type="button" className="workspace-text-button" onClick={() => centerSelection('b')} disabled={!personB}>Focus</button>
              <button type="button" className="workspace-text-button" onClick={() => removeSelection('b')} disabled={!personB}>Remove</button>
            </span>
          </p>
          <label className="workspace-field">
            <span>Fade unrelated</span>
            <AppSelect
              value={fadeMode}
              label="Fade unrelated"
              onValueChange={(value) => setFadeMode(value as FadeMode)}
              options={[{ value: 'dim', label: 'Dim' }, { value: 'hide', label: 'Hide' }]}
              className="workspace-toolbar-select"
            />
          </label>
          <p className="workspace-helper-text">Click selects A. Shift+Click assigns B. ESC clears selection or closes overlays.</p>
        </section>
      </div>
    )
  }

  function renderPersonSummary(person: Person | null, slotLabel: string) {
    if (!person) {
      return (
        <div className="workspace-empty-card preview4-inspector-empty">
          <WorkspaceIcon name="inspect" />
          <h3>{slotLabel}</h3>
          <p>Choose a search result or select a person in the tree to inspect their details.</p>
        </div>
      )
    }

    return (
      <div className="workspace-person-card">
        <div className="workspace-section-heading compact">
          <h3>{slotLabel}</h3>
          <div className="workspace-result-actions">
            <IconButton
              icon={selectionA === person.id ? 'remove-a' : 'add-a'}
              label={selectionA === person.id ? 'Remove from A' : 'Add as A'}
              className="workspace-search-action-button"
              active={selectionA === person.id}
              onClick={() => toggleSelection('a', person.id)}
            />
            <IconButton
              icon={selectionB === person.id ? 'remove-b' : 'add-b'}
              label={selectionB === person.id ? 'Remove from B' : 'Add as B'}
              className="workspace-search-action-button"
              active={selectionB === person.id}
              onClick={() => toggleSelection('b', person.id)}
            />
          </div>
        </div>
        <div className="preview4-person-heading">
          <span className="preview4-person-avatar" aria-hidden="true">{person.name.slice(0, 1)}</span>
          <div>
            <strong className="workspace-person-name">{person.name}</strong>
            <span className="preview4-person-subtitle">{[person.species, person.houses?.[0]].filter(Boolean).join(' / ') || 'No metadata'}</span>
          </div>
        </div>
        {person.metadata?.description ? <p className="preview4-person-description">{person.metadata.description}</p> : null}
        <dl className="workspace-meta-grid">
          <div><dt>Gender</dt><dd>{person.gender ?? 'Unknown'}</dd></div>
          <div><dt>Species</dt><dd>{person.species ?? 'Unknown'}</dd></div>
          <div><dt>Birth</dt><dd>{formatTimeLabel(person.birth)}</dd></div>
          <div><dt>Death</dt><dd>{formatTimeLabel(person.death)}</dd></div>
          <div><dt>Houses</dt><dd>{(person.houses ?? []).join(', ') || 'None'}</dd></div>
          <div><dt>Sources</dt><dd>{person.sourceLinks?.length ?? 0}</dd></div>
        </dl>
      </div>
    )
  }

  function renderRightPanel() {
    const showSingleInspect = selectedCount <= 1
    const singlePerson = personA ?? focusPerson

    return (
      <div className="workspace-panel-body">
        {showSingleInspect ? renderPersonSummary(singlePerson, 'Inspector') : (
          <div className="workspace-split-column">
            {renderPersonSummary(personA, 'Person A')}
            {renderPersonSummary(personB, 'Person B')}
          </div>
        )}
        <section className="workspace-card-block preview4-lca-section">
          <div className="workspace-section-heading">
            <h3>LCA</h3>
            <div className="workspace-lca-heading-actions">
              <span className={`workspace-lca-state ${lcaState}`}>{lcaState === 'connected' ? 'Connected' : lcaState === 'disconnected' ? 'No path' : 'Idle'}</span>
              <button type="button" className="workspace-text-button" onClick={centerLcaAncestor} disabled={!lcaAnalysis}>Center ancestor</button>
            </div>
          </div>
          {lcaAnalysis ? (
            <div className="workspace-lca-block">
              <p><strong>Ancestor</strong><span>{validation.personById.get(lcaAnalysis.ancestorId)?.name ?? lcaAnalysis.ancestorId}</span></p>
              <p><strong>Relations</strong><span>{lcaAnalysis.edgeIds.size}</span></p>
              <p><strong>Path</strong><span>{lcaAnalysis.nodeIds.size} highlighted nodes</span></p>
            </div>
          ) : selectionA && selectionB ? (
            <p className="workspace-empty workspace-no-lca">No biological connection between the current A/B selection.</p>
          ) : (
            <p className="workspace-empty">Select two people to compute the biological lowest common ancestor.</p>
          )}
        </section>
      </div>
    )
  }

  function renderPrimaryPanel(side: PanelSide) {
    const state = side === 'left' ? leftPanel : rightPanel
    const title = side === 'left' ? ('Find & filter') : 'Inspector & LCA'
    const panelStyle = state.undocked
      ? ({ left: state.x, top: state.y, width: state.width, height: state.height } as CSSProperties)
      : ({ width: state.width } as CSSProperties)

    if (state.collapsed || (wideMode)) {
      return null
    }

    if (state.undocked) {
      return (
        <Rnd
          key={`undocked-${side}`}
          bounds=".workspace-canvas-shell"
          size={{ width: state.width, height: state.height }}
          position={{ x: state.x, y: state.y }}
          minWidth={280}
          maxWidth={640}
          minHeight={320}
          maxHeight={900}
          dragHandleClassName="workspace-panel-header"
          enableResizing
          onDragStop={(_, data) => {
            if (side === 'left') {
              setLeftPanel((current) => ({ ...current, x: data.x, y: data.y }))
            } else {
              setRightPanel((current) => ({ ...current, x: data.x, y: data.y }))
            }
          }}
          onResizeStop={(_, __, ref, ___, position) => {
            const width = clamp(ref.offsetWidth, 280, 640)
            const height = clamp(ref.offsetHeight, 320, 900)
            if (side === 'left') {
              setLeftPanel((current) => ({ ...current, width, height, x: position.x, y: position.y }))
            } else {
              setRightPanel((current) => ({ ...current, width, height, x: position.x, y: position.y }))
            }
          }}
        >
          <section className={`workspace-primary-panel workspace-primary-panel-${side} is-undocked`} style={{ width: state.width, height: state.height } as CSSProperties}>
            <div className="workspace-panel-header">
              <div className="workspace-panel-title">

                <h2>{title}</h2>
              </div>
              <div className="workspace-panel-actions">
                <IconButton icon="dock" label="Dock" subtle onClick={() => togglePanelDock(side)} />
                <IconButton icon="minimize" label="Minimize" subtle onClick={() => togglePanelCollapse(side)} />
              </div>
            </div>
            {side === 'left' ? renderLeftPanel() : renderRightPanel()}
          </section>
        </Rnd>
      )
    }

    return (
      <section className={`workspace-primary-panel workspace-primary-panel-${side}`} style={panelStyle}>
        <div className="workspace-panel-header">
          <div className="workspace-panel-title">

            <h2>{title}</h2>
          </div>
          <div className="workspace-panel-actions">
            <IconButton icon="float" label="Float" subtle disabled={compactLayout} onClick={() => togglePanelDock(side)} />
            <IconButton icon="minimize" label="Minimize" subtle onClick={() => togglePanelCollapse(side)} />
          </div>
        </div>
        <div className={`workspace-panel-resize-handle ${side}`} onPointerDown={(event) => startPanelResize(side, false, event)} role="presentation" />
        {side === 'left' ? renderLeftPanel() : renderRightPanel()}
      </section>
    )
  }

  function fitTree() {
    setCamera(expandCameraBounds(getGraphBounds(layout.nodes), overlayEnabled ? spouseProjection.nodes : [], houseAnchors))
  }

  function renderTreeCanvas() {
    if (!graphState) {
      return <section className="tree-workspace" />
    }

    return (
      <Preview4Workspace
        toolbar={(
          <Preview4Toolbar
            leftOpen={!leftPanel.collapsed && !wideMode}
            rightOpen={!rightPanel.collapsed && !wideMode}
            selectedCount={selectedCount}
            focusMode={wideMode}
            fullscreen={contentFullscreen}
            exporting={exportState === 'working'}
            onLeftToggle={() => togglePanelCollapse('left')}
            onRightToggle={() => togglePanelCollapse('right')}
            onAppearance={() => setThemeEditorScope('tree')}
            onFit={fitTree}
            onFullscreen={() => setContentFullscreen((current) => !current)}
            onBrowserFullscreen={toggleBrowserFullscreen}
            onFocusMode={() => setWideMode((current) => !current)}
            onPngExport={handlePngExport}
            onJsonExport={handleJsonExport}
          />
        )}
        workspaceStyle={({
          '--preview4-left-width': !leftPanel.collapsed && !leftPanel.undocked && !wideMode ? `${leftPanel.width}px` : '0px',
          '--preview4-right-width': !rightPanel.collapsed && !rightPanel.undocked && !wideMode ? `${rightPanel.width}px` : '0px',
        } as CSSProperties)}
        atmospheric={treeTheme.mode === 'thematic' && treeTheme.preset === 'tolkien'}
        onFit={fitTree}
        onPan={(dx, dy) => setCamera((view) => view && ({
          ...view,
          x: view.x + dx * view.width / 5,
          y: view.y + dy * view.height / 5,
        }))}
        onZoom={(factor) => {
          const rect = svgRef.current?.getBoundingClientRect()
          if (rect) zoomCanvasWithFactor(factor, rect.left + rect.width / 2, rect.top + rect.height / 2)
        }}
        contentFullscreen={contentFullscreen}
        exportMessage={exportMessage}
        exportState={exportState}
        fadeMode={fadeMode}
        focusedPersonId={focusedPersonId}
        filteredOutNodeIds={filteredOutNodeIds}
        highlightedEdgeIds={highlightedEdgeIds}
        houseAnchors={houseAnchors}
        debugData={treeDebugData}
        debugOverlaysEnabled={debugOverlaysEnabled}
        cameraView={cameraStore}
        strongConnectors={treeTheme.mode === 'dark'}
        layout={layout}
        lcaAnalysis={lcaAnalysis}
        legendMinimized={legendMinimized}
        searchOrFilterActive={hasActiveFilters || searchQuery.trim().length > 0}
        matchingNodeIds={matchingNodeIds}
        panelId={panelId}
        rightPanelShift={(!rightPanel.collapsed && !rightPanel.undocked && !wideMode && !compactLayout ? rightPanel.width : 0)}
        selectionA={selectionA}
        selectionB={selectionB}
        selectedSet={selectedSet}
        shouldDimNode={shouldDimNode}
        shouldHideNode={shouldHideNode}
        startCanvasPan={startCanvasPan}
        modeDefinition={activeModeDefinition}
        overlayEnabled={overlayEnabled}
        validation={validation}
        renderPersonTile={tileModels ? (person, node, selected) => {
          const model = tileModels.get(person.id)
          if (!model) throw new Error(`Missing person-tile model for ${person.id}.`)
          return (
            <Suspense fallback={<rect width={node.width} height={node.height} rx={18} fill={treePalette.nodeFill} stroke={treePalette.border} />}>
              <IllustratedPersonTile model={model} palette={treePalette} selected={selected} />
            </Suspense>
          )
        } : undefined}
        wideMode={wideMode}
        canvasViewportRef={canvasViewportRef}
        svgRef={svgRef}
        biologicalChildGroups={biologicalChildGroups}
        groupParentAnchorsByKey={groupParentAnchorsByKey}
        r3ConnectorModelByKey={r3ConnectorModelByKey}
        overlayRelations={overlayRelations}
        spouseProjection={spouseProjection}
        renderPrimaryPanel={renderPrimaryPanel}
        onContentFullscreenClose={() => setContentFullscreen(false)}
        onLegendToggle={() => setLegendMinimized((current) => !current)}
        onOpenSpouseContinuation={openSpouseContinuation}
        onClearSelection={clearSelection}
        onNodeSelect={handleNodeSelect}
        onNodeDoubleClick={(personId) => centerPerson(personId, 'wide')}
      />
    )
  }

  function renderFamilyPage() {
    const statsPanel = (
      <aside className="workspace-page-stats-panel">
        <div className="workspace-section-heading workspace-page-stats-heading">
          <div>

            <h2>Global Statistics</h2>
          </div>
          <span className={`workspace-status-pill ${validation.status}`}>{validation.status}</span>
        </div>
        <div className="workspace-page-stats-grid">
          <article><span>Persons</span><strong>{validation.persons.length}</strong></article>
          <article><span>Connections</span><strong>{validation.validBiologicalRelations.length}</strong></article>
          <article><span>Warnings</span><strong>{validation.warnings.length}</strong></article>
          <article><span>Components</span><strong>{validation.disconnectedComponents}</strong></article>
        </div>
        <section className="workspace-page-card-block stats">
          <div className="workspace-section-heading">
            <h3>Dataset</h3>
            <span>{datasetName}</span>
          </div>
          <label className="workspace-field">
            <span>Scenario source</span>
            <AppSelect
              value={datasetName}
              label={'Dataset'}
              onValueChange={(value) => setDatasetName(value as DatasetName)}
              options={[{ value: 'demo', label: 'Demo' }, { value: 'testing', label: 'Testing' }, { value: 'prod', label: 'Prod' }]}
              className="workspace-toolbar-select"
            />
          </label>
          <p className="workspace-helper-text">{'Preview4 settings are saved separately from Preview3 and shared across datasets.'}</p>
        </section>
        <section className="workspace-page-card-block stats">
          <div className="workspace-section-heading">
            <h3>Workspace State</h3>
            <span>{pageTreeThemeLabel}</span>
          </div>
          <ul className="workspace-inline-list">
            <li>{wideMode ? 'Horizontal space active' : 'Default canvas width'}</li>
            <li>{hasActiveFilters ? 'Filters active' : 'No active filters'}</li>
            <li>{selectedCount} selected person{selectedCount === 1 ? '' : 's'}</li>
          </ul>
          <button type="button" className="workspace-toolbar-button workspace-reset-settings" onClick={resetPreview4Settings}>
            <WorkspaceIcon name="reset" />
            <span>Reset settings</span>
          </button>
        </section>
        {treeDebugData ? (
          <section className="workspace-page-card-block stats">
            <div className="workspace-section-heading">
              <h3>Debug</h3>
              <span>{treeDebugData.modeId}</span>
            </div>
            <label className="workspace-debug-toggle">
              <input
                type="checkbox"
                checked={debugOverlaysEnabled}
                onChange={(event) => setDebugOverlaysEnabled(event.target.checked)}
              />
              <span>Show debug overlays in tree and PNG export</span>
            </label>
            <div className="workspace-debug-summary">
              <p><strong>{treeDebugData.modeLabel}</strong></p>
              <p className="workspace-helper-text">{treeDebugData.modeSummary}</p>
            </div>
            <div className="workspace-debug-group">
              <h4>Strategy summary</h4>
              <ul className="workspace-inline-list">
                {treeDebugData.strategySummary.map((entry) => <li key={entry}>{entry}</li>)}
              </ul>
            </div>
            <div className="workspace-debug-group">
              <h4>Active stages</h4>
              <ul className="workspace-inline-list">
                {treeDebugData.activeStages.map((stage) => <li key={stage}>{stage}</li>)}
              </ul>
            </div>
            <div className="workspace-debug-group">
              <h4>House anchors</h4>
              <div className="workspace-debug-house-list">
                {treeDebugData.houseAnchors.map((entry) => (
                  <article key={entry.houseId} className="workspace-debug-house-card">
                    <div className="workspace-section-heading compact">
                      <h4>{entry.displayName}</h4>
                      <span>{entry.rootNodeIds.length} roots</span>
                    </div>
                    <p>Ideal / placed / drift: {Math.round(entry.idealCenterX)} / {Math.round(entry.placedCenterX)} / {Math.round(entry.driftX)}</p>
                    <p>Reserved span / cluster width: {Math.round(entry.reservedSpan)} / {Math.round(entry.clusterWidth)}</p>
                    <p>House yOffset: {entry.houseYOffset}</p>
                    <p>Root nodes: {entry.rootNodeIds.map((nodeId) => validation.personById.get(nodeId)?.name ?? nodeId).join(', ')}</p>
                  </article>
                ))}
              </div>
            </div>
            <div className="workspace-debug-group">
              <h4>Applied offsets</h4>
              <p>House offsets: {treeDebugData.appliedHouseOffsets.length === 0 ? 'none' : treeDebugData.appliedHouseOffsets.map((entry) => `${entry.displayName} (${entry.yOffset})`).join(', ')}</p>
              <p>Person offsets: {treeDebugData.appliedPersonOffsets.length === 0 ? 'none' : treeDebugData.appliedPersonOffsets.map((entry) => `${entry.name} (${entry.yOffset})`).join(', ')}</p>
            </div>
          </section>
        ) : null}
        <section className="workspace-page-card-block stats">
          <div className="workspace-section-heading">
            <h3>Warnings</h3>
            <span>{validation.warnings.length}</span>
          </div>
          <div className="workspace-warning-list">
            {validation.warnings.slice(0, 8).map((warning) => (
              <article key={`${warning.code}-${warning.relationId ?? warning.personId ?? warning.message}`}>
                <strong>{warning.code}</strong>
                <p>{warning.message}</p>
              </article>
            ))}
            {validation.warnings.length === 0 ? <p className="workspace-empty">No data warnings in this dataset slice.</p> : null}
          </div>
        </section>
      </aside>
    )

    {
      return (
        <>
          {renderTreeCanvas()}
          <Preview4Dialog open={toolsOpen} title="Tools & diagnostics" description="Dataset, layout strategy and data quality. Changes here affect this Preview4 workspace only." onClose={() => setToolsOpen(false)}>
            <section className="preview4-settings-section">
              <h3>Tree interpretation & display</h3>
              <label className="preview4-field">
                <span>Layout mode</span>
                <AppSelect value={treeMode} label="Tree layout mode" onValueChange={(value) => setTreeMode(value as TreeModeId)} options={treeModeOptions} />
              </label>
              <p className="preview4-description">{activeModeDefinition.summary}</p>
              <label className="preview4-field">
                <span>Person tile design</span>
                <AppSelect value={personTileDesign} label="Person tile design" onValueChange={(value) => {
                  if (value !== 'simple' && value !== 'illustrated') throw new Error(`Unsupported person-tile design: ${value}`)
                  setPersonTileDesign(value)
                }} options={[
                  { value: 'simple', label: 'Simple' },
                  { value: 'illustrated', label: 'Illustrated (R3C)', disabled: treeMode !== 'modeR3C' },
                ]} />
              </label>
              {treeMode !== 'modeR3C' ? <p className="preview4-description">Illustrated tiles require R3C. This layout uses Simple tiles; your design preference is kept for R3C.</p> : null}
              <label className="preview4-checkbox"><input type="checkbox" checked={overlayEnabled} onChange={(event) => setOverlayEnabled(event.target.checked)} />Show social overlays</label>
              {treeMode === 'modeR3' ? <label className="preview4-checkbox"><input type="checkbox" checked={followRulerLine} onChange={(event) => setFollowRulerLine(event.target.checked)} />Follow owner ruler-line</label> : null}
            </section>
            {statsPanel}
          </Preview4Dialog>
        </>
      )
    }

  }

  function renderStaticPage(title: string, body: string, secondary: string) {
    return (
      <section className="workspace-static-page">
        <p className="workspace-kicker">Legendarium Explorer</p>
        <h1>{title}</h1>
        <p>{body}</p>
        <article className="workspace-static-card">
          <h2>Current intent</h2>
          <p>{secondary}</p>
          <p>Page theme remains active here to keep the separation between app chrome and tree workspace unambiguous.</p>
        </article>
      </section>
    )
  }

  return (
    <UiThemeScope.Provider value={'page'}>
      <main className={`${rootClassName} ${contentFullscreen && activePage === 'family-tree' ? 'hide-header' : ''}`} style={rootStyle} data-atmospheric={pageTheme.mode === 'thematic' && pageTheme.preset === 'tolkien' ? 'true' : undefined}>
        <Preview4Header activePage={activePage} onPageChange={setActivePage} onAppearance={() => setThemeEditorScope('page')} onTools={() => setToolsOpen(true)} />
        <section className="workspace-content">
          {activePage === 'family-tree' ? renderFamilyPage() : null}
          {activePage === 'impressum' ? renderStaticPage('Impressum', 'This preview rebuild is the controlled exploration surface for static genealogy datasets in Legendarium Explorer.', 'The page exists already so navigation, page theming, and long-term information architecture are exercised before future subpages arrive.') : null}
          {activePage === 'disclaimer' ? renderStaticPage('Disclaimer', 'Dataset quality may vary. Invalid biological relations are ignored deterministically and surfaced as warnings rather than crashing the explorer.', 'This page is intentionally simple in v1, but it already uses the final page shell and theme governance expected by the product contract.') : null}
        </section>
        {themeEditorScope ? (
          <Preview4Appearance
            scope={themeEditorScope}
            theme={themeEditorScope === 'page' ? pageTheme : treeTheme}
            fontOptions={fontOptions}
            onClose={() => setThemeEditorScope(null)}
            onModeChange={(mode) => updateThemeMode(themeEditorScope, mode)}
            onPresetChange={(preset) => updateThemePreset(themeEditorScope, preset)}
            onColorChange={(key, value) => updateCustomTheme(themeEditorScope, key, value)}
            onFontChange={(key, value) => updateThemeFont(themeEditorScope, key, value)}
          />
        ) : null}
      </main>
    </UiThemeScope.Provider>
  )
}
