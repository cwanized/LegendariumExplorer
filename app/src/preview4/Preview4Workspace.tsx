import { useLayoutEffect, useState, useSyncExternalStore, type CSSProperties, type ReactElement, type RefObject } from 'react'
import type { CameraStore } from './cameraStore'
import { connectorWidths, dashPatterns, eternalOpacity, eternalStroke, serviceStroke } from '../tree/connectorStyles'
import { TreeSvgRenderer, type TreeSvgRendererProps } from '../tree/TreeSvgRenderer'

import { IconButton, WorkspaceIcon } from '../ui/controls'
import { UiThemeScope } from '../ui/themeScope'

type Preview4WorkspaceProps = Omit<TreeSvgRendererProps, 'interactive' | 'cameraView'> & {
  cameraView: CameraStore
  toolbar: ReactElement
  workspaceStyle?: CSSProperties
  atmospheric?: boolean
  onZoom: (factor: number) => void
  onPan: (dx: number, dy: number) => void
  onFit: () => void
  contentFullscreen: boolean
  exportMessage: string
  exportState: 'idle' | 'working' | 'error'
  legendMinimized: boolean
  searchOrFilterActive: boolean
  rightPanelShift: number
  wideMode: boolean
  canvasViewportRef: RefObject<HTMLDivElement | null>
  renderPrimaryPanel: (side: 'left' | 'right') => ReactElement | null
  onContentFullscreenClose: () => void
  onLegendToggle: () => void
}

type RelationLegendProps = Pick<Preview4WorkspaceProps, 'modeDefinition' | 'overlayEnabled'> & {
  hasMatch: boolean
  hasPartner: boolean
  hasPath: boolean
  hasDimmed: boolean
}

function RelationLegend({ modeDefinition, overlayEnabled, hasMatch, hasPartner, hasPath, hasDimmed }: RelationLegendProps) {
  const widths = connectorWidths(1)
  const edge = 'var(--workspace-tree-edge)'
  const overlay = 'var(--workspace-tree-overlay)'
  const rigid = modeDefinition.render.marriageOverlayStyle === 'rigid'
  const r3c = modeDefinition.id === 'modeR3C'
  function sample(label: string, stroke: string, width: number, dash?: string, path = 'M0 7H35', opacity = 1) {
    return (
      <p>
        <svg width="35" height="14" aria-hidden="true">
          <path d={path} fill="none" stroke={stroke} strokeOpacity={opacity} strokeWidth={width} strokeLinejoin="round" strokeDasharray={dash} />
        </svg>
        {label}
      </p>
    )
  }
  return (
    <div className="workspace-legend-grid">
      <p>
        <svg width="35" height="18" aria-hidden="true">
          <rect x="2" y="2" width="31" height="14" rx="4" fill="var(--workspace-tree-node-fill)" stroke="var(--workspace-tree-accent)" strokeWidth="2.5" />
        </svg>
        Selected
      </p>
      {hasMatch && (
        <p>
          <svg width="35" height="20" aria-hidden="true">
            <rect x="1" y="1" width="33" height="18" rx="5" fill="none" stroke="var(--workspace-tree-accent)" strokeOpacity="0.65" strokeWidth="1.5" />
            <rect x="4" y="4" width="27" height="12" rx="3" fill="var(--workspace-tree-node-fill)" stroke="var(--workspace-tree-border)" />
          </svg>
          Search or filter match
        </p>
      )}
      {hasPartner && (
        <p>
          <svg width="35" height="18" aria-hidden="true">
            <path d="M0 9H14" stroke={overlay} strokeWidth={widths.secondary} strokeDasharray={dashPatterns.spouse} strokeOpacity="0.68" />
            <rect x="14" y="2" width="20" height="14" rx="4" fill="color-mix(in srgb, var(--workspace-tree-accent-soft) 42%, var(--workspace-tree-node-fill))" stroke="var(--workspace-tree-border)" />
          </svg>
          Spouse link – click to follow
        </p>
      )}
      {hasPath && sample('Path to common ancestor', 'var(--workspace-tree-accent)', widths.path)}
      {hasDimmed && (
        <p>
          <svg width="35" height="18" aria-hidden="true">
            <rect x="2" y="2" width="31" height="14" rx="4" fill="var(--workspace-tree-node-fill)" stroke="var(--workspace-tree-border)" strokeWidth="2" opacity="0.28" />
          </svg>
          Outside current focus
        </p>
      )}
      {sample('Biological parent', edge, widths.family)}
      {sample('Ancestor', edge, widths.family, undefined, 'M0 7H10l4 -4 8 8 4 -4H35')}
      {modeDefinition.render.showHouseAnchors && sample('House', overlay, widths.secondary)}
      {overlayEnabled && modeDefinition.render.showOverlayRelations && (
        <>
          {sample('Marriage', overlay, widths.family, rigid ? undefined : dashPatterns.social)}
          {r3c ? (
            <>
              {sample('Served', serviceStroke, widths.secondary, undefined, 'M0 3H17V11H35')}
              {sample('Teacher', serviceStroke, widths.secondary, dashPatterns.teacher)}
              {sample('Eternal: created / formed', eternalStroke, widths.eternal, undefined, undefined, eternalOpacity)}
              {sample('Eternal: gave life', eternalStroke, widths.eternal, dashPatterns.social, undefined, eternalOpacity)}
            </>
          ) : sample('Served, teacher, eternal connection', overlay, widths.secondary, dashPatterns.social)}
          {sample('Mentor, step-parent, membership, custom', overlay, widths.secondary, dashPatterns.social)}
        </>
      )}
    </div>
  )
}

function ZoomLevel({ cameraView, svgRef }: Pick<Preview4WorkspaceProps, 'cameraView' | 'svgRef'>) {
  const view = useSyncExternalStore(cameraView.subscribe, cameraView.getSnapshot)
  const [size, setSize] = useState<DOMRectReadOnly>()
  const ready = Boolean(view)
  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!ready || !svg) return
    const observer = new ResizeObserver(([entry]) => setSize(entry.contentRect))
    observer.observe(svg)
    return () => observer.disconnect()
  }, [ready, svgRef])
  const scale = view && size && Math.min(size.width / view.width, size.height / view.height)
  return (
    <output className="preview4-zoom-level" aria-label="Zoom level" aria-live="off">
      {scale ? `${(scale * 100).toFixed(1)}%` : '–'}
    </output>
  )
}

function ZoomControls({ cameraView, svgRef, onZoom, onPan, onFit }: Pick<Preview4WorkspaceProps, 'cameraView' | 'svgRef' | 'onZoom' | 'onPan' | 'onFit'>) {
  const canGoBack = useSyncExternalStore(cameraView.subscribe, cameraView.canGoBack)
  const canGoForward = useSyncExternalStore(cameraView.subscribe, cameraView.canGoForward)
  const [expanded, setExpanded] = useState(false)
  const label = expanded ? 'Collapse navigation' : 'Expand navigation'
  return (
    <div className="preview4-zoom-controls" role="group" aria-label="Tree zoom">
      <IconButton icon="arrow-left" label="Previous view" disabled={!canGoBack} onClick={cameraView.back} />
      <IconButton icon="arrow-right" label="Next view" disabled={!canGoForward} onClick={cameraView.forward} />
      <IconButton icon="plus" label="Zoom in" onClick={() => onZoom(0.8)} />
      <ZoomLevel cameraView={cameraView} svgRef={svgRef} />
      <IconButton icon="minus" label="Zoom out" onClick={() => onZoom(1.25)} />
      <IconButton icon={expanded ? 'chevron-down' : 'chevron-up'} label={label} expanded={expanded} onClick={() => setExpanded(!expanded)} />
      {expanded && (
        <div className="preview4-pan-pad">
          <IconButton icon="chevron-up" label="Pan up" onClick={() => onPan(0, -1)} />
          <IconButton icon="chevron-left" label="Pan left" onClick={() => onPan(-1, 0)} />
          <IconButton icon="reset" label="Fit whole tree" onClick={onFit} />
          <IconButton icon="chevron-right" label="Pan right" onClick={() => onPan(1, 0)} />
          <IconButton icon="chevron-down" label="Pan down" onClick={() => onPan(0, 1)} />
        </div>
      )}
    </div>
  )
}

export function Preview4Workspace({
  toolbar,
  workspaceStyle,
  atmospheric,
  onZoom,
  onPan,
  onFit,
  contentFullscreen,
  exportMessage,
  exportState,
  fadeMode,
  focusedPersonId,
  filteredOutNodeIds,
  highlightedEdgeIds,
  houseAnchors,
  debugData,
  debugOverlaysEnabled,
  cameraView,
  layout,
  lcaAnalysis,
  legendMinimized,
  searchOrFilterActive,
  matchingNodeIds,
  panelId,
  rightPanelShift,
  selectionA,
  selectionB,
  selectedSet,
  shouldDimNode,
  shouldHideNode,
  startCanvasPan,
  modeDefinition,
  overlayEnabled,
  validation,
  renderPersonTile,
  wideMode,
  canvasViewportRef,
  svgRef,
  biologicalChildGroups,
  groupParentAnchorsByKey,
  r3ConnectorModelByKey,
  overlayRelations,
  spouseProjection,
  renderPrimaryPanel,
  onContentFullscreenClose,
  onLegendToggle,
  onOpenSpouseContinuation,
  onClearSelection,
  onNodeSelect,
  onNodeDoubleClick
}: Preview4WorkspaceProps) {

  return (
    <UiThemeScope.Provider value={'tree'}>
      <section className={`tree-workspace ${contentFullscreen ? 'content-fullscreen' : ''}`} style={workspaceStyle} data-ui-scope={'tree'} data-atmospheric={atmospheric ? 'true' : undefined} data-focus-mode={wideMode ? 'true' : undefined}>
        {!contentFullscreen ? null : <button type="button" className="workspace-close-fullscreen workspace-close-fullscreen-compact" title="Close content fullscreen" aria-label="Close content fullscreen" onClick={onContentFullscreenClose}><WorkspaceIcon name="close" /></button>}
        {toolbar}

        <div ref={canvasViewportRef} className="workspace-canvas-shell">

          {renderPrimaryPanel('left')}
          {renderPrimaryPanel('right')}
          <TreeSvgRenderer
            adaptiveConnectors
            fadeMode={fadeMode}
            focusedPersonId={focusedPersonId}
            filteredOutNodeIds={filteredOutNodeIds}
            highlightedEdgeIds={highlightedEdgeIds}
            houseAnchors={houseAnchors}
            debugData={debugData}
            debugOverlaysEnabled={debugOverlaysEnabled}
            cameraView={cameraView}
            layout={layout}
            lcaAnalysis={lcaAnalysis}
            matchingNodeIds={matchingNodeIds}
            panelId={panelId}
            selectionA={selectionA}
            selectionB={selectionB}
            selectedSet={selectedSet}
            shouldDimNode={shouldDimNode}
            shouldHideNode={shouldHideNode}
            startCanvasPan={startCanvasPan}
            modeDefinition={modeDefinition}
            overlayEnabled={overlayEnabled}
            validation={validation}
            renderPersonTile={renderPersonTile}
            svgRef={svgRef}
            biologicalChildGroups={biologicalChildGroups}
            groupParentAnchorsByKey={groupParentAnchorsByKey}
            r3ConnectorModelByKey={r3ConnectorModelByKey}
            overlayRelations={overlayRelations}
            spouseProjection={spouseProjection}
            onOpenSpouseContinuation={onOpenSpouseContinuation}
            onClearSelection={onClearSelection}
            onNodeSelect={onNodeSelect}
            onNodeDoubleClick={onNodeDoubleClick}
            interactive={true}
          />
          <ZoomControls cameraView={cameraView} svgRef={svgRef} onZoom={onZoom} onPan={onPan} onFit={onFit} />
          <section className={`workspace-legend ${legendMinimized ? 'minimized' : ''}`} style={{ right: `${16 + rightPanelShift}px` }}>
            <IconButton icon={legendMinimized ? 'chevron-up' : 'chevron-down'} label="Legend" iconOnly={false} expanded={!legendMinimized} onClick={onLegendToggle} />
            {legendMinimized ? null : (
              <RelationLegend
                modeDefinition={modeDefinition}
                overlayEnabled={overlayEnabled}
                hasMatch={searchOrFilterActive && [...matchingNodeIds].some((id) => layout.nodes.has(id) && !shouldHideNode(id))}
                hasPartner={overlayEnabled && spouseProjection.nodes.length > 0}
                hasPath={highlightedEdgeIds.size > 0 && biologicalChildGroups.some((group) => group.relationIds.some((id) => highlightedEdgeIds.has(id)))}
                hasDimmed={Boolean(lcaAnalysis && [...layout.nodes.keys()].some(shouldDimNode)) ||
                  (overlayEnabled && spouseProjection.nodes.some(({ ownerId, companionId }) => filteredOutNodeIds.has(ownerId) || filteredOutNodeIds.has(companionId)))}
              />
            )}
          </section>
        </div>
        <div className="preview4-canvas-footer"><span>Scroll to zoom <span aria-hidden="true">&middot;</span> Drag to pan</span><span>Click selects A <span aria-hidden="true">&middot;</span> Shift+click selects B</span></div>
        {exportState === 'error' ? <p className="workspace-export-error">{exportMessage}</p> : null}
      </section>
    </UiThemeScope.Provider>
  )
}

