import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import type { ReactElement } from 'react'

import { AppSelect, WorkspaceIcon } from '../../ui/controls'
import type { ThemePreset, ThemeScope, ThemeState } from '../../ui/workspaceTypes'

type TreeHeaderProps = {
  activePage: 'family-tree' | 'impressum' | 'disclaimer'
  menuOpen: boolean
  pageTheme: ThemeState
  themeEditorScope: ThemeScope | null
  onMenuOpenChange: (open: boolean) => void
  onPageChange: (page: 'family-tree' | 'impressum' | 'disclaimer') => void
  onPageThemePresetChange: (preset: ThemePreset) => void
  onPageThemeEditorToggle: () => void
  renderThemeModeToggle: (scope: ThemeScope, theme: ThemeState) => ReactElement
}

export function Preview3Header({ activePage, menuOpen, pageTheme, themeEditorScope, onMenuOpenChange, onPageChange, onPageThemePresetChange, onPageThemeEditorToggle, renderThemeModeToggle }: TreeHeaderProps) {
  return (
    <header className="workspace-header">
      <div className="workspace-brand-row">
        <DropdownMenu.Root open={menuOpen} onOpenChange={onMenuOpenChange}>
          <DropdownMenu.Trigger asChild>
            <button type="button" className="workspace-hamburger workspace-hamburger-icon" title={menuOpen ? 'Close menu' : 'Open menu'} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
              <WorkspaceIcon name="menu" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content className="workspace-menu-panel" align="start" sideOffset={8}>
              <DropdownMenu.Item className={`workspace-menu-item ${activePage === 'family-tree' ? 'active' : ''}`} onSelect={() => onPageChange('family-tree')}>Family Tree</DropdownMenu.Item>
              <DropdownMenu.Item className="workspace-menu-item disabled" disabled>Timeline</DropdownMenu.Item>
              <DropdownMenu.Item className="workspace-menu-item disabled" disabled>Map View</DropdownMenu.Item>
              <div className="workspace-menu-divider" />
              <DropdownMenu.Item className={`workspace-menu-item ${activePage === 'impressum' ? 'active' : ''}`} onSelect={() => onPageChange('impressum')}>Impressum</DropdownMenu.Item>
              <DropdownMenu.Item className={`workspace-menu-item ${activePage === 'disclaimer' ? 'active' : ''}`} onSelect={() => onPageChange('disclaimer')}>Disclaimer</DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
        <div>
          <p className="workspace-kicker">Legendarium Explorer</p>
          <strong className="workspace-brand-title">Legendarium Explorer</strong>
        </div>
      </div>
      <div className="workspace-header-controls">
        {renderThemeModeToggle('page', pageTheme)}
        <AppSelect
          className="workspace-toolbar-select"
          value={pageTheme.preset}
          onValueChange={(value) => onPageThemePresetChange(value as ThemePreset)}
          options={[
            { value: 'tolkien', label: 'Tolkien' },
            { value: 'gondor', label: 'Gondor' },
            { value: 'rohan', label: 'Rohan' },
            { value: 'mirkwood', label: 'Mirkwood' },
            { value: 'imladris', label: 'Imladris' },
            { value: 'custom', label: 'Custom' },
          ]}
        />
          <button type="button" className="workspace-toolbar-button" disabled={pageTheme.preset !== 'custom'} onClick={onPageThemeEditorToggle}>
          <WorkspaceIcon name="editor" />
          <span>{themeEditorScope === 'page' ? 'Close Editor' : 'Editor'}</span>
        </button>
      </div>
    </header>
  )
}

