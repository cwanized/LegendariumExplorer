import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { IconButton, WorkspaceIcon } from '../ui/controls'
import type { ExportScope } from '../ui/workspaceTypes'

type Preview4ToolbarProps = {
  leftOpen: boolean
  rightOpen: boolean
  selectedCount: number
  focusMode: boolean
  fullscreen: boolean
  exporting: boolean
  onLeftToggle: () => void
  onRightToggle: () => void
  onAppearance: () => void
  onFit: () => void
  onFullscreen: () => void
  onBrowserFullscreen: () => void
  onFocusMode: () => void
  onPngExport: (scope: ExportScope) => void
  onJsonExport: () => void
}

export function Preview4Toolbar(props: Preview4ToolbarProps) {
  return (
    <div className="workspace-toolbar-row preview4-toolbar" role="toolbar" aria-label="Tree tools">
      <div className="preview4-toolbar-section">
        <button type="button" className="workspace-toolbar-button" aria-label="Find & filter" aria-expanded={props.leftOpen} onClick={props.onLeftToggle}><WorkspaceIcon name="search" /><span>Find & filter</span></button>
        <button type="button" className="workspace-toolbar-button" aria-label="Inspector & LCA" aria-expanded={props.rightOpen} onClick={props.onRightToggle}><WorkspaceIcon name="inspect" /><span>Inspector</span>{props.selectedCount ? <span className="preview4-count">{props.selectedCount}</span> : null}</button>
      </div>
      <span className="preview4-workspace-label">Family tree</span>
      <div className="preview4-toolbar-section">
        <IconButton icon="reset" label="Fit tree" onClick={props.onFit} />
        <IconButton icon="theme" label="Tree appearance" onClick={props.onAppearance} />
        <IconButton icon="content-fullscreen" label="Content fullscreen" active={props.fullscreen} onClick={props.onFullscreen} />
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button type="button" className="workspace-toolbar-button icon-only" aria-label="More tree actions" title="More tree actions"><WorkspaceIcon name="more" /></button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content className="workspace-menu-panel workspace-portal" data-ui-scope="tree" align="end" sideOffset={8}>
              <DropdownMenu.CheckboxItem className="workspace-menu-item" checked={props.focusMode} onCheckedChange={props.onFocusMode}>Focus mode</DropdownMenu.CheckboxItem>
              <DropdownMenu.Item className="workspace-menu-item" onSelect={props.onBrowserFullscreen}>Browser fullscreen</DropdownMenu.Item>
              <DropdownMenu.Separator className="workspace-menu-divider" />
              <DropdownMenu.Item className="workspace-menu-item" disabled={props.exporting} onSelect={() => props.onPngExport('current')}>Export PNG - current view</DropdownMenu.Item>
              <DropdownMenu.Item className="workspace-menu-item" disabled={props.exporting} onSelect={() => props.onPngExport('all')}>Export PNG - all filtered</DropdownMenu.Item>
              <DropdownMenu.Item className="workspace-menu-item" disabled={props.exporting} onSelect={props.onJsonExport}>Export JSON</DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </div>
  )
}
