import { useMemo, useState, type CSSProperties } from 'react'
import type { Person } from '../graph'
import PersonTile from '../tree/personTile/PersonTile'
import { buildPersonTileModel, type PersonTileModel, type TextMeasurer } from '../tree/personTile/model'
import { fontOptions, getActivePalette, readStoredState } from '../ui/workspace'
import type { ThemeState } from '../ui/workspaceTypes'
import { formatPreview4FontFamily, getPreview4DisplayFont, preview4Defaults, preview4StorageKey } from './defaults'
import './PersonTilePage.css'

const specimens = [
  { species: 'Dwarf', name: 'Dwarf example', gender: 'Male' },
  { species: 'Elf', name: 'Elf example', gender: 'Female' },
  { species: 'Hobbit', name: 'Hobbit example', gender: 'Male' },
  { species: 'Man', name: 'Human example', gender: 'Female' },
  { species: 'Orc', name: 'Orc example', gender: 'Male' },
  { species: 'Half-elf', name: 'Half-elf example', gender: 'Female' },
  { species: 'Maia', name: 'Maia example', gender: 'Unknown' },
  { species: '', name: 'Unknown example', gender: 'Unknown' },
]
type ContentCase = 'standard' | 'long' | 'missing'
type LabStyle = CSSProperties & Record<`--lab-${string}`, string>

function makeSpecimen(index: number, content: ContentCase): Person {
  const specimen = specimens[index]
  return {
    id: `tile-lab-${index}`,
    name: content === 'long' ? 'An extraordinarily long sample name for testing narrow person cards' : specimen.name,
    species: content === 'missing' ? null : specimen.species,
    gender: content === 'missing' ? null : specimen.gender,
    houses: content === 'missing' ? [] : content === 'long' ? ['A very long example house name', 'Another example lineage'] : ['Example house'],
    birth: content === 'missing' ? null : { era: 'TA', year: 1200 },
    death: null,
    metadata: content === 'missing' ? undefined : {
      description: content === 'long'
        ? 'This deliberately lengthy sample description exercises wrapping and bounded text without changing any genealogy records. The full text remains available in the SVG title.'
        : 'A keeper of stories and a traveller through distant lands.',
    },
  }
}

function createTextMeasurer(): TextMeasurer {
  const context = document.createElement('canvas').getContext('2d')
  if (!context) throw new Error('Cannot measure person-tile text without a canvas context.')
  return (text, font) => {
    context.font = font
    return context.measureText(text).width
  }
}

function TilePreview({ model, theme, selected, scale = 1 }: { model: PersonTileModel; theme: ThemeState; selected: boolean; scale?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${model.width} ${model.height}`}
      width={model.width * scale}
      height={model.height * scale}
      role="img"
      aria-label={`${model.design} card: ${model.person.name}`}
      className="person-tile-lab-svg"
    >
      <PersonTile model={model} palette={getActivePalette('tree', theme)} selected={selected} />
    </svg>
  )
}

export default function PersonTilePage() {
  const [savedTheme] = useState(() => readStoredState(preview4StorageKey, preview4Defaults)?.treeTheme ?? preview4Defaults.treeTheme)
  const [treeTheme, setTreeTheme] = useState(savedTheme)
  const [pageMode, setPageMode] = useState<'light' | 'dark'>('light')
  const [specimenIndex, setSpecimenIndex] = useState(0)
  const [content, setContent] = useState<ContentCase>('standard')
  const [width, setWidth] = useState(320)
  const [fontScale, setFontScale] = useState(1)
  const [displayScale, setDisplayScale] = useState(1)
  const [selected, setSelected] = useState(false)
  const measureText = useMemo(createTextMeasurer, [])
  const palette = getActivePalette('tree', treeTheme)
  const pagePalette = getActivePalette('page', { ...preview4Defaults.pageTheme, mode: pageMode })
  const style: LabStyle = {
    '--lab-bg': pagePalette.background, '--lab-surface': pagePalette.surfaceStrong,
    '--lab-border': pagePalette.border, '--lab-text': pagePalette.text,
    '--lab-muted': pagePalette.muted, '--lab-accent': pagePalette.accent,
    fontFamily: formatPreview4FontFamily(preview4Defaults.pageTheme.fontBody),
  }
  const options = {
    width, fontScale, measureText,
    fontBody: formatPreview4FontFamily(treeTheme.fontBody),
    fontDisplay: getPreview4DisplayFont(treeTheme),
  }
  const person = makeSpecimen(specimenIndex, content)
  const illustrated = buildPersonTileModel(person, { ...options, design: 'illustrated' })
  const simple = buildPersonTileModel(person, { ...options, design: 'simple' })
  const compact = buildPersonTileModel(makeSpecimen(specimenIndex, 'missing'), { ...options, design: 'illustrated' })
  const long = buildPersonTileModel(makeSpecimen(specimenIndex, 'long'), { ...options, design: 'illustrated' })
  const treeChoices = ['Saved', 'Custom', 'Light', 'Dark', 'Tolkien', 'Gondor', 'Rohan', 'Mirkwood', 'Imladris'] as const
  const [themeChoice, setThemeChoice] = useState<string>('Saved')

  function chooseTheme(choice: string) {
    setThemeChoice(choice)
    if (choice === 'Saved') setTreeTheme(savedTheme)
    else if (choice === 'Custom') setTreeTheme({ ...treeTheme, preset: 'custom' })
    else if (choice === 'Light' || choice === 'Dark') {
      setTreeTheme({ ...preview4Defaults.treeTheme, mode: choice === 'Dark' ? 'dark' : 'light' })
    } else {
      const preset = choice.toLowerCase()
      if (preset === 'tolkien' || preset === 'gondor' || preset === 'rohan' || preset === 'mirkwood' || preset === 'imladris') {
        setTreeTheme({ ...preview4Defaults.treeTheme, mode: 'thematic', preset })
      } else throw new Error(`Unknown tree theme: ${choice}`)
    }
  }

  return (
    <main className="person-tile-lab" style={style} data-page-mode={pageMode}>
      <header className="person-tile-lab-header">
        <div><span className="person-tile-lab-eyebrow">LEGENDARIUM EXPLORER / PREVIEW4</span><h1>Person tile lab</h1><p>First visual checkpoint. Card design only; tree placement is unchanged.</p></div>
        <a href={`${import.meta.env.BASE_URL}preview4`}>Back to Preview4</a>
      </header>
      <section className="person-tile-lab-controls" aria-label="Tile preview controls">
        <label>Specimen<select value={specimenIndex} onChange={(event) => setSpecimenIndex(Number(event.target.value))}>{specimens.map((item, index) => <option key={index} value={index}>{item.species || 'Unknown'}</option>)}</select></label>
        <label>Content<select value={content} onChange={(event) => {
          const value = event.target.value
          if (value === 'standard' || value === 'long' || value === 'missing') setContent(value)
        }}><option value="standard">Standard</option><option value="long">Long names and text</option><option value="missing">Missing information</option></select></label>
        <label>Tree theme<select value={themeChoice} onChange={(event) => chooseTheme(event.target.value)}>{treeChoices.map((choice) => <option key={choice}>{choice}</option>)}</select></label>
        <label>Page theme<select value={pageMode} onChange={(event) => setPageMode(event.target.value === 'dark' ? 'dark' : 'light')}><option value="light">Light</option><option value="dark">Dark</option></select></label>
        <label>Illustrated width: {width}px<input type="range" min={240} max={440} step={10} value={width} onChange={(event) => setWidth(Number(event.target.value))} aria-label="Illustrated width" /></label>
        <label>Text size: {Math.round(fontScale * 100)}%<input type="range" min={0.8} max={1.4} step={0.1} value={fontScale} onChange={(event) => setFontScale(Number(event.target.value))} aria-label="Text size" /></label>
        <label>Tree font<select value={treeTheme.fontBody} onChange={(event) => setTreeTheme({ ...treeTheme, fontBody: event.target.value, fontDisplay: event.target.value })}>{[...new Set([...fontOptions, treeTheme.fontBody])].map((font) => <option key={font}>{font}</option>)}</select></label>
        <label>Display scale<select value={displayScale} onChange={(event) => setDisplayScale(Number(event.target.value))}><option value={0.5}>50%</option><option value={1}>100%</option><option value={1.5}>150%</option></select></label>
        <label className="person-tile-lab-check"><input type="checkbox" checked={selected} onChange={(event) => setSelected(event.target.checked)} />Selected card</label>
        <label>Custom tree base color<input type="color" value={treeTheme.custom.accent} onChange={(event) => {
          setThemeChoice('Custom')
          setTreeTheme({ ...treeTheme, preset: 'custom', custom: { ...treeTheme.custom, accent: event.target.value } })
        }} /></label>
      </section>
      <div className="person-tile-lab-note">
        <span className="person-tile-lab-swatch" style={{ background: palette.accent }} />
        Main card color = active Tree theme accent. Illustrations retain their sepia artwork.
        <span>Local experiments only; saved workspace preferences are never overwritten.</span>
      </div>
      <section className="person-tile-lab-comparison" aria-label="Card design comparison" style={{ background: palette.background, borderColor: palette.border }}>
        <article><h2 style={{ color: palette.text }}>Simple</h2><p style={{ color: palette.muted }}>Current compact visual baseline</p><TilePreview model={simple} theme={treeTheme} selected={selected} scale={displayScale} /><output style={{ color: palette.muted }}>176 x 64</output></article>
        <article><h2 style={{ color: palette.text }}>Illustrated</h2><p style={{ color: palette.muted }}>Species watermark and richer information</p><TilePreview model={illustrated} theme={treeTheme} selected={selected} scale={displayScale} /><output data-testid="illustrated-dimensions" style={{ color: palette.muted }}>{illustrated.width} x {illustrated.height}</output></article>
      </section>
      <section className="person-tile-lab-stress" aria-label="Content size comparison" style={{ background: palette.background, borderColor: palette.border }}>
        <article><h2 style={{ color: palette.text }}>Missing information</h2><TilePreview model={compact} theme={treeTheme} selected={selected} /><output style={{ color: palette.muted }}>{compact.width} x {compact.height}</output></article>
        <article><h2 style={{ color: palette.text }}>Long content</h2><TilePreview model={long} theme={treeTheme} selected={selected} /><output style={{ color: palette.muted }}>{long.width} x {long.height}</output></article>
      </section>
      <footer>Synthetic content fixtures, not genealogy records. Images illustrate a species, not an individual person. Half-elf, Maia and unknown species intentionally use a neutral fallback. Tolkien uses its literary heading font. Original PNG/Drawio references are preserved under docs/mocks.</footer>
    </main>
  )
}
