import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { IconButton, Preview3Icon } from '../preview3/ui'
import type { ExportScope } from '../preview3/state'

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
    <div className="preview3-toolbar-row preview4-toolbar" role="toolbar" aria-label="Tree tools">
      <div className="preview4-toolbar-section">
        <button type="button" className="preview3-toolbar-button" aria-label="Find & filter" aria-expanded={props.leftOpen} onClick={props.onLeftToggle}><Preview3Icon name="search" /><span>Find & filter</span></button>
        <button type="button" className="preview3-toolbar-button" aria-label="Inspector & LCA" aria-expanded={props.rightOpen} onClick={props.onRightToggle}><Preview3Icon name="inspect" /><span>Inspector</span>{props.selectedCount ? <span className="preview4-count">{props.selectedCount}</span> : null}</button>
      </div>
      <span className="preview4-workspace-label">Family tree</span>
      <div className="preview4-toolbar-section">
        <IconButton icon="reset" label="Fit tree" onClick={props.onFit} />
        <IconButton icon="theme" label="Tree appearance" onClick={props.onAppearance} />
        <IconButton icon="content-fullscreen" label="Content fullscreen" active={props.fullscreen} onClick={props.onFullscreen} />
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button type="button" className="preview3-toolbar-button icon-only" aria-label="More tree actions" title="More tree actions"><Preview3Icon name="more" /></button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content className="preview3-menu-panel preview4-portal" data-preview4-scope="tree" align="end" sideOffset={8}>
              <DropdownMenu.CheckboxItem className="preview3-menu-item" checked={props.focusMode} onCheckedChange={props.onFocusMode}>Focus mode</DropdownMenu.CheckboxItem>
              <DropdownMenu.Item className="preview3-menu-item" onSelect={props.onBrowserFullscreen}>Browser fullscreen</DropdownMenu.Item>
              <DropdownMenu.Separator className="preview3-menu-divider" />
              <DropdownMenu.Item className="preview3-menu-item" disabled={props.exporting} onSelect={() => props.onPngExport('current')}>Export PNG - current view</DropdownMenu.Item>
              <DropdownMenu.Item className="preview3-menu-item" disabled={props.exporting} onSelect={() => props.onPngExport('all')}>Export PNG - all filtered</DropdownMenu.Item>
              <DropdownMenu.Item className="preview3-menu-item" disabled={props.exporting} onSelect={props.onJsonExport}>Export JSON</DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </div>
  )
}
