import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import type { CSSProperties, ReactElement, RefObject } from 'react'
import { TreeSvgRenderer, type TreeSvgRendererProps } from '../../tree/TreeSvgRenderer'

import type { TreeModeOption } from '../../tree/modes'
import { AppSelect, IconButton, WorkspaceIcon } from '../../ui/controls'
import { UiThemeScope } from '../../ui/themeScope'
import type { ExportScope, ThemePreset, ThemeScope, ThemeState, TreeModeId } from '../../ui/workspaceTypes'

type Preview3TreeCanvasProps = Omit<TreeSvgRendererProps, 'interactive'> & {
  workspaceStyle?: CSSProperties
  atmospheric?: boolean
  browserFullscreen: boolean
  contentFullscreen: boolean
  exportMessage: string
  exportState: 'idle' | 'working' | 'error'
  legendMinimized: boolean
  leftPanelCollapsed: boolean
  rightPanelCollapsed: boolean
  rightPanelShift: number
  treeTheme: ThemeState
  treeMode: TreeModeId
  modeOptions: TreeModeOption[]
  followRulerLine: boolean
  wideMode: boolean
  canvasViewportRef: RefObject<HTMLDivElement | null>
  renderPrimaryPanel: (side: 'left' | 'right') => ReactElement | null
  renderThemeModeToggle: (scope: ThemeScope, theme: ThemeState) => ReactElement
  onResetView: () => void
  onBrowserFullscreenToggle: () => void
  onContentFullscreenToggle: () => void
  onContentFullscreenClose: () => void
  onExportJson: () => void
  onExportPng: (scope: ExportScope) => void
  onLegendToggle: () => void
  onPanelCollapse: (side: 'left' | 'right') => void
  onTreeModeChange: (mode: TreeModeId) => void
  onFollowRulerLineToggle: () => void
  onOverlayToggle: () => void
  onTreeThemeEditorToggle: () => void
  onTreeThemePresetChange: (preset: ThemePreset) => void
  onWideModeToggle: () => void
}

export function Preview3TreeCanvas({
  workspaceStyle,
  atmospheric,
  browserFullscreen,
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
  leftPanelCollapsed,
  rightPanelCollapsed,
  panelId,
  rightPanelShift,
  selectionA,
  selectionB,
  selectedSet,
  shouldDimNode,
  shouldHideNode,
  startCanvasPan,
  treeTheme,
  treeMode,
  modeDefinition,
  modeOptions,
  followRulerLine,
  overlayEnabled,
  validation,
  wideMode,
  canvasViewportRef,
  svgRef,
  biologicalChildGroups,
  groupParentAnchorsByKey,
  r3ConnectorModelByKey,
  overlayRelations,
  spouseProjection,
  renderPrimaryPanel,
  renderThemeModeToggle,
  onResetView,
  onBrowserFullscreenToggle,
  onContentFullscreenToggle,
  onContentFullscreenClose,
  onExportJson,
  onExportPng,
  onLegendToggle,
  onOpenSpouseContinuation,
  onPanelCollapse,
  onTreeModeChange,
  onFollowRulerLineToggle,
  onOverlayToggle,
  onTreeThemeEditorToggle,
  onTreeThemePresetChange,
  onWideModeToggle,
  onClearSelection,
  onNodeSelect
}: Preview3TreeCanvasProps) {
  const treeThemePresetOptions = [{ value: 'tolkien', label: 'Tolkien' }, { value: 'gondor', label: 'Gondor' }, { value: 'rohan', label: 'Rohan' }, { value: 'mirkwood', label: 'Mirkwood' }, { value: 'imladris', label: 'Imladris' }, { value: 'custom', label: 'Custom' }]

  return (
    <UiThemeScope.Provider value={null}>
      <section className={`tree-workspace ${contentFullscreen ? 'content-fullscreen' : ''}`} style={workspaceStyle} data-ui-scope={undefined} data-atmospheric={atmospheric ? 'true' : undefined} data-focus-mode={undefined}>
        {!contentFullscreen ? null : <button type="button" className="workspace-close-fullscreen workspace-close-fullscreen-compact" title="Close content fullscreen" aria-label="Close content fullscreen" onClick={onContentFullscreenClose}><WorkspaceIcon name="close" /></button>}
        <div className="workspace-toolbar-row">
          <div className="workspace-toolbar-group">
            <IconButton icon="reset" label="Reset View" onClick={onResetView} />
            <IconButton icon="horizontal" label="Horizontal Space" active={wideMode} onClick={onWideModeToggle} />
            <IconButton icon="content-fullscreen" label="Content Fullscreen" active={contentFullscreen} onClick={onContentFullscreenToggle} />
            <IconButton icon="browser-fullscreen" label="F11" active={browserFullscreen} title="Browser Fullscreen" onClick={onBrowserFullscreenToggle} />
          </div>
          <WorkspaceIcon name="separator" />
          <div className="workspace-toolbar-group">
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button type="button" className="workspace-toolbar-button workspace-toolbar-button icon-only" disabled={exportState === 'working'} aria-label={exportState === 'working' ? 'Exporting PNG' : 'Export PNG'} title={exportState === 'working' ? 'Exporting PNG' : 'Export PNG'}>
                  <WorkspaceIcon name="image" />
                  <span className="workspace-sr-only workspace-sr-only">{exportState === 'working' ? 'Exporting PNG' : 'Export PNG'}</span>
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content className="workspace-menu-panel" align="start" sideOffset={8}>
                  <DropdownMenu.Item className="workspace-menu-item" onSelect={() => onExportPng('current')}>Current view</DropdownMenu.Item>
                  <DropdownMenu.Item className="workspace-menu-item" onSelect={() => onExportPng('all')}>All filtered</DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
            <IconButton icon="json" label="Export JSON" disabled={exportState === 'working'} onClick={onExportJson} />
          </div>
          <WorkspaceIcon name="separator" />
          <div className="workspace-toolbar-group">
            <AppSelect
              className="workspace-toolbar-select workspace-toolbar-select"
              value={treeMode}
              onValueChange={(value) => onTreeModeChange(value as TreeModeId)}
              options={modeOptions}
            />
            <label className="workspace-toolbar-toggle" title="Toggle overlays">
              <input type="checkbox" checked={overlayEnabled} onChange={onOverlayToggle} />
              <span>Overlay</span>
            </label>
            {modeDefinition.id !== 'modeR3' ? null : (
              <label className="workspace-toolbar-toggle" title="Follow owner ruler-line for child axis placement">
                <input type="checkbox" checked={followRulerLine} onChange={onFollowRulerLineToggle} />
                <span>FollowRulerLine</span>
              </label>
            )}
          </div>
          <WorkspaceIcon name="separator" />
          <div className="workspace-toolbar-group align-end">
            {renderThemeModeToggle('tree', treeTheme)}
            <AppSelect
              className="workspace-toolbar-select workspace-toolbar-select"
              value={treeTheme.preset}
              onValueChange={(value) => onTreeThemePresetChange(value as ThemePreset)}
              options={treeThemePresetOptions}
            />
            <IconButton icon="editor" label="Editor" disabled={treeTheme.preset !== 'custom'} onClick={onTreeThemeEditorToggle} />
          </div>
        </div>
        <div className="workspace-mode-summary" role="status" aria-live="polite">
          <strong>{modeDefinition.label}</strong>
          <span>{modeDefinition.summary}</span>
        </div>
        <div ref={canvasViewportRef} className="workspace-canvas-shell">
          {leftPanelCollapsed ? <button type="button" className="workspace-restore-button left" onClick={() => onPanelCollapse('left')}><WorkspaceIcon name="restore-left" /><span>Restore Filter</span></button> : null}
          {rightPanelCollapsed ? <button type="button" className="workspace-restore-button right" onClick={() => onPanelCollapse('right')}><WorkspaceIcon name="restore-right" /><span>Restore Inspect</span></button> : null}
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
            svgRef={svgRef}
            biologicalChildGroups={biologicalChildGroups}
            groupParentAnchorsByKey={groupParentAnchorsByKey}
            r3ConnectorModelByKey={r3ConnectorModelByKey}
            overlayRelations={overlayRelations}
            spouseProjection={spouseProjection}
            onOpenSpouseContinuation={onOpenSpouseContinuation}
            onClearSelection={onClearSelection}
            onNodeSelect={onNodeSelect}
            interactive={false}
          />

          <section className={`workspace-legend ${legendMinimized ? 'minimized' : ''}`} style={{ right: `${16 + rightPanelShift}px` }}>
            <div className="workspace-section-heading compact">
              <h3>Legend</h3>
              <button type="button" className="workspace-text-button" aria-expanded={undefined} aria-label={undefined} onClick={onLegendToggle}>{(legendMinimized ? 'Open' : 'Min')}</button>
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

        {exportState === 'error' ? <p className="workspace-export-error">{exportMessage}</p> : null}
      </section>
    </UiThemeScope.Provider>
  )
}

