import type { ReactElement } from 'react'
import { Group, Panel, Separator } from 'react-resizable-panels'

type TreeFamilyPageProps = {
  wideMode: boolean
  contentFullscreen: boolean
  compactLayout: boolean
  statsHidden: boolean
  renderTreeCanvas: () => ReactElement
  statsPanel: ReactElement
}

export function Preview3FamilyPage({ wideMode, contentFullscreen, compactLayout, statsHidden, renderTreeCanvas, statsPanel }: TreeFamilyPageProps) {
  if (statsHidden) {
    return (
      <div className={`workspace-family-layout workspace-family-shell ${wideMode ? 'wide-mode' : ''} ${contentFullscreen ? 'content-fullscreen' : ''} ${compactLayout ? 'compact-layout' : ''}`}>
        {renderTreeCanvas()}
      </div>
    )
  }

  return (
    <div className={`workspace-family-layout workspace-family-shell ${wideMode ? 'wide-mode' : ''} ${contentFullscreen ? 'content-fullscreen' : ''} ${compactLayout ? 'compact-layout' : ''}`}>
      <Group orientation="horizontal" className="workspace-panel-group">
        <Panel defaultSize="72%" minSize="58%">
          {renderTreeCanvas()}
        </Panel>
        <Separator className="workspace-panel-resize" />
        <Panel defaultSize="28%" minSize="22%" maxSize="42%">
          {statsPanel}
        </Panel>
      </Group>
    </div>
  )
}
