import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { IconButton } from '../ui/controls'
import type { PageKey } from '../ui/workspaceTypes'

type Preview4HeaderProps = {
  activePage: PageKey
  onPageChange: (page: PageKey) => void
  onAppearance: () => void
  onTools: () => void
}

export function Preview4Header({ activePage, onPageChange, onAppearance, onTools }: Preview4HeaderProps) {
  return (
    <header className="workspace-header preview4-header">
      <div className="preview4-brand">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button type="button" className="preview4-brand-mark" aria-label="Open navigation" title="Open navigation">
              <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M14 24V10m0 7-7-5m7 1 7-5M14 9l-4-4m4 5 4-5M7 12V8m14 0V4" /><circle cx="7" cy="7" r="2" /><circle cx="10" cy="4" r="2" /><circle cx="18" cy="4" r="2" /><path d="M7 24h14" /></svg>
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content className="workspace-menu-panel workspace-portal" data-ui-scope="page" align="start" sideOffset={10}>
              <DropdownMenu.Item className="workspace-menu-item" onSelect={() => onPageChange('family-tree')}>Family Tree</DropdownMenu.Item>
              <DropdownMenu.Item className="workspace-menu-item" disabled>Timeline</DropdownMenu.Item>
              <DropdownMenu.Item className="workspace-menu-item" disabled>Map View</DropdownMenu.Item>
              <DropdownMenu.Separator className="workspace-menu-divider" />
              <DropdownMenu.Item className="workspace-menu-item" onSelect={() => onPageChange('impressum')}>Impressum</DropdownMenu.Item>
              <DropdownMenu.Item className="workspace-menu-item" onSelect={() => onPageChange('disclaimer')}>Disclaimer</DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
        <div><strong>Legendarium</strong><span>Explore the connections.</span></div>
        <span className="preview4-preview-badge">Preview 04</span>
      </div>
      <nav className="preview4-page-nav" aria-label="Current page">
        <button type="button" aria-current={activePage === 'family-tree' ? 'page' : undefined} onClick={() => onPageChange('family-tree')}>Family tree</button>
        {activePage !== 'family-tree' ? <span>{activePage === 'impressum' ? 'Impressum' : 'Disclaimer'}</span> : null}
      </nav>
      <div className="preview4-header-actions">
        <a className="preview4-compare-link" href={`${import.meta.env.BASE_URL}preview3`} target="_blank" rel="noreferrer">Compare Preview3 <span aria-hidden="true">&#8599;</span></a>
        <IconButton icon="theme" label="Page appearance" onClick={onAppearance} iconOnly={false} />
        <IconButton icon="settings" label="Tools & diagnostics" onClick={onTools} disabled={activePage !== 'family-tree'} />
      </div>
    </header>
  )
}
