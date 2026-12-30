import { AppSelect, WorkspaceIcon } from '../ui/controls'
import type { ThemeMode, ThemePalette, ThemePreset, ThemeScope, ThemeState } from '../ui/workspaceTypes'
import { Preview4Dialog } from './Preview4Dialog'

type Preview4AppearanceProps = {
  scope: ThemeScope
  theme: ThemeState
  fontOptions: string[]
  onClose: () => void
  onModeChange: (mode: ThemeMode) => void
  onPresetChange: (preset: ThemePreset) => void
  onColorChange: (key: keyof ThemePalette, value: string) => void
  onFontChange: (key: 'fontBody' | 'fontDisplay', value: string) => void
}

const modes = [
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
  { value: 'thematic', label: 'Thematic', icon: 'sparkle' },
] as const

const commonFields: { key: keyof ThemePalette; label: string }[] = [
  { key: 'background', label: 'Background' },
  { key: 'surface', label: 'Surface' },
  { key: 'surfaceStrong', label: 'Raised surface' },
  { key: 'border', label: 'Border' },
  { key: 'text', label: 'Text' },
  { key: 'muted', label: 'Secondary text' },
  { key: 'accent', label: 'Accent' },
  { key: 'accentSoft', label: 'Soft accent' },
]

export function Preview4Appearance({ scope, theme, fontOptions, onClose, onModeChange, onPresetChange, onColorChange, onFontChange }: Preview4AppearanceProps) {
  const fields = scope === 'tree'
    ? [...commonFields, { key: 'nodeFill' as const, label: 'Person cards' }, { key: 'edge' as const, label: 'Biological connections' }, { key: 'overlay' as const, label: 'Social connections' }]
    : commonFields

  return (
    <Preview4Dialog
      open
      scope={scope}
      title={scope === 'page' ? 'Page appearance' : 'Tree appearance'}
      description={scope === 'page' ? 'Navigation, page chrome, diagnostics and information pages. Your tree stays independent.' : 'Canvas, person cards, connections, tools, filters, inspector and legend. Your page stays independent.'}
      onClose={onClose}
    >
      <section className="preview4-settings-section">
        <h3>Color mode</h3>
        <div className="preview4-segmented" role="group" aria-label={`${scope} theme mode`}>
          {modes.map((mode) => (
            <button key={mode.value} type="button" aria-pressed={theme.mode === mode.value} onClick={() => onModeChange(mode.value)}>
              <WorkspaceIcon name={mode.icon} />{mode.label}
            </button>
          ))}
        </div>
        <p className="preview4-description">Light and Dark use neutral colors, or your Custom palette. Thematic uses the selected world-inspired preset.</p>
        <label className="preview4-field">
          <span>Palette</span>
          <AppSelect
            value={theme.preset}
            onValueChange={(value) => onPresetChange(value as ThemePreset)}
            options={[
              { value: 'tolkien', label: 'Tolkien - Parchment' },
              { value: 'gondor', label: 'Gondor' },
              { value: 'rohan', label: 'Rohan' },
              { value: 'mirkwood', label: 'Mirkwood' },
              { value: 'imladris', label: 'Imladris' },
              { value: 'custom', label: 'Custom' },
            ]}
            label={`${scope} palette`}
          />
        </label>
        <button type="button" className="preview4-theme-demo" onClick={() => onPresetChange('tolkien')}>
          <span className="preview4-parchment-swatch" aria-hidden="true"><WorkspaceIcon name="sparkle" /></span>
          <span><strong>Visit the archives</strong><small>Try Tolkien: warm parchment, ink-blue details and literary headings.</small></span>
          <span aria-hidden="true">&rarr;</span>
        </button>
      </section>
      {theme.preset === 'custom' ? (
        <section className="preview4-settings-section">
          <h3>Custom colors</h3>
          <p className="preview4-description">Edit the base palette. Dark mode derives a dark version of these colors.</p>
          <div className="preview4-color-grid">
            {fields.map((field) => (
              <label key={field.key} className="preview4-color-field">
                <input type="color" aria-label={field.label} value={theme.custom[field.key] ?? '#ffffff'} onChange={(event) => onColorChange(field.key, event.target.value)} />
                <span>{field.label}<small>{theme.custom[field.key]}</small></span>
              </label>
            ))}
          </div>
        </section>
      ) : null}
      <section className="preview4-settings-section">
        <h3>Typography</h3>
        <div className="preview4-settings-grid">
          {(['fontBody', 'fontDisplay'] as const).map((key) => (
            <label key={key} className="preview4-field">
              <span>{key === 'fontBody' ? 'Body font' : 'Heading font'}</span>
              <AppSelect
                value={theme[key]}
                onValueChange={(value) => onFontChange(key, value)}
                options={fontOptions.map((font) => ({ value: font, label: font.split(',')[0] }))}
                label={`${scope} ${key === 'fontBody' ? 'body' : 'heading'} font`}
              />
            </label>
          ))}
        </div>
        {theme.mode === 'thematic' && theme.preset === 'tolkien' ? <p className="preview4-description">The Tolkien demo uses literary serif headings. Your chosen heading font returns in other modes.</p> : null}
      </section>
    </Preview4Dialog>
  )
}
