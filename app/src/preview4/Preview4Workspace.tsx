import type { CSSProperties, ReactElement, RefObject } from 'react'
import { TreeSvgRenderer, type TreeSvgRendererProps } from '../tree/TreeSvgRenderer'

import { IconButton, WorkspaceIcon } from '../ui/controls'
import { UiThemeScope } from '../ui/themeScope'

type Preview4WorkspaceProps = Omit<TreeSvgRendererProps, 'interactive'> & {
  toolbar: ReactElement
  workspaceStyle?: CSSProperties
  atmospheric?: boolean
  onZoom?: (factor: number) => void
  contentFullscreen: boolean
  exportMessage: string
  exportState: 'idle' | 'working' | 'error'
  legendMinimized: boolean
  rightPanelShift: number
  wideMode: boolean
  canvasViewportRef: RefObject<HTMLDivElement | null>
  renderPrimaryPanel: (side: 'left' | 'right') => ReactElement | null
  onContentFullscreenClose: () => void
  onLegendToggle: () => void
}

export function Preview4Workspace({
  toolbar,
  workspaceStyle,
  atmospheric,
  onZoom,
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
  onNodeSelect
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
            interactive={true}
          />
          <div className="preview4-zoom-controls" role="group" aria-label="Tree zoom">
            <IconButton icon="plus" label="Zoom in" onClick={() => onZoom?.(0.8)} />
            <IconButton icon="minus" label="Zoom out" onClick={() => onZoom?.(1.25)} />
          </div>
          <section className={`workspace-legend ${legendMinimized ? 'minimized' : ''}`} style={{ right: `${16 + rightPanelShift}px` }}>
            <div className="workspace-section-heading compact">
              <h3>Legend</h3>
              <button type="button" className="workspace-text-button" aria-expanded={!legendMinimized} aria-label={'Toggle legend'} onClick={onLegendToggle}>{(legendMinimized ? 'Show' : 'Hide')}</button>
            </div>
            {legendMinimized ? null : (
              <div className="workspace-legend-grid">
                <p><span className="workspace-legend-swatch node" />Person node</p>
                <p><span className="workspace-legend-swatch bio" />Biological parent edge</p>
                <p><span className="workspace-legend-swatch overlay" />Social overlay edge</p>
                <p><span className="workspace-legend-swatch warning" />Warning marker</p>
                <p><span className="workspace-legend-swatch source" />Source available</p>
                <p><span className="workspace-legend-swatch selected" />Selected or focused</p>
              </div>
            )}
          </section>
        </div>
        <div className="preview4-canvas-footer"><span>Scroll to zoom <span aria-hidden="true">&middot;</span> Drag to pan</span><span>Click selects A <span aria-hidden="true">&middot;</span> Shift+click selects B</span></div>
        {exportState === 'error' ? <p className="workspace-export-error">{exportMessage}</p> : null}
      </section>
    </UiThemeScope.Provider>
  )
}

