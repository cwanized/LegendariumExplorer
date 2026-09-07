import { useEffect, useMemo, useState } from 'react'

import './Preview3PersonTilePage.css'
import './preview3/persontile-variants/variant-sepia.css'
import './preview3/persontile-variants/variant-simplified.css'
import './preview3/persontile-variants/variant-mono.css'
import './preview3/persontile-variants/variant-pencil.css'
import './preview3/persontile-variants/variant-hybrid-lore.css'
import './preview3/persontile-variants/variant-neo-flux-ultra.css'
import { loadDataset, type Person, type TimeValue } from './graph'

type LoadState = 'loading' | 'ready' | 'error'
type RaceKey = 'dwarf' | 'elf' | 'half-elf' | 'hobbit' | 'orc' | 'men' | 'istari' | 'unknown'

type TileVariant = {
  id: string
  label: string
  className: string
}

type TileVariantWithIndex = TileVariant & {
  visualOffset: number
}

function getAppAssetPath(relativePath: string): string {
  const normalizedBasePath = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`

  return `${normalizedBasePath}${relativePath.replace(/^\/+/, '')}`
}

function withTransparentFallback(relativePath: string): string[] {
  const normalized = relativePath.replace(/^\/+/, '')
  if (!normalized.startsWith('assetts/')) {
    return [getAppAssetPath(normalized)]
  }

  const transparentPath = normalized.replace(/^assetts\//, 'assetts/transparent/')
  return [getAppAssetPath(transparentPath), getAppAssetPath(normalized)]
}

function formatTimeLabel(value: TimeValue): string {
  if (!value) {
    return 'Unknown'
  }

  if (value.year === null) {
    return value.era
  }

  return `${value.year} ${value.era}`
}

function FallbackImage({ srcCandidates, alt, className, ariaHidden = false }: { srcCandidates: string[]; alt: string; className?: string; ariaHidden?: boolean }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const activeSource = srcCandidates[currentIndex]

  useEffect(() => {
    setCurrentIndex(0)
  }, [srcCandidates.join('|')])

  if (!activeSource) {
    return null
  }

  return (
    <img
      className={className}
      src={activeSource}
      alt={alt}
      aria-hidden={ariaHidden}
      onError={() => {
        setCurrentIndex((current) => {
          if (current >= srcCandidates.length - 1) {
            return current
          }

          return current + 1
        })
      }}
    />
  )
}

function toFirstSentence(text: string | undefined): string | null {
  if (!text) {
    return null
  }

  const normalized = text.trim()
  if (!normalized) {
    return null
  }

  const sentence = normalized.split(/[.!?]/)[0]?.trim() ?? normalized
  if (sentence.length <= 74) {
    return sentence
  }

  return `${sentence.slice(0, 71).trimEnd()}...`
}

function getGenderIconPath(gender: string | null | undefined): string[] {
  const normalized = gender?.toLocaleLowerCase() ?? ''

  if (normalized === 'female') {
    return withTransparentFallback('assetts/icons/female.png')
  }

  if (normalized === 'male') {
    return withTransparentFallback('assetts/icons/male.png')
  }

  return withTransparentFallback('assetts/icons/unknown.png')
}

function getRaceKey(person: Person): RaceKey {
  const species = person.species?.toLocaleLowerCase() ?? ''
  const houses = (person.houses ?? []).map((house) => house.toLocaleLowerCase())

  if (species.includes('dwarf')) {
    return 'dwarf'
  }

  if (species.includes('half-elf') || species.includes('half elf')) {
    return 'half-elf'
  }

  if (species.includes('elf')) {
    return 'elf'
  }

  if (species.includes('hobbit')) {
    return 'hobbit'
  }

  if (species.includes('orc')) {
    return 'orc'
  }

  if (houses.some((house) => house.includes('istari')) || species.includes('maia') || species.includes('istari')) {
    return 'istari'
  }

  if (species.includes('human') || houses.some((house) => house.includes('men') || house.includes('dunedain'))) {
    return 'men'
  }

  return 'unknown'
}

function getWatermarkCandidates(race: RaceKey): string[] {
  const map: Record<RaceKey, string[]> = {
    dwarf: ['assetts/sepia/dwarf.png', 'assetts/simplified/dwarf.png', 'assetts/mono/dragon.png'],
    elf: ['assetts/sepia/elf.png', 'assetts/simplified/elf.png', 'assetts/sepia/half-elf.png', 'assetts/mono/ent.png', 'assetts/mono/valar.png'],
    'half-elf': ['assetts/sepia/half-elf.png', 'assetts/sepia/elf.png', 'assetts/simplified/elf.png', 'assetts/mono/maiar.png', 'assetts/mono/valar.png'],
    hobbit: ['assetts/sepia/hobbit.png', 'assetts/simplified/hobbit.png', 'assetts/mono/wolf.png'],
    orc: ['assetts/sepia/orc.png', 'assetts/pencil/orc.png', 'assetts/mono/spider.png'],
    men: ['assetts/sepia/men.png', 'assetts/simplified/men.png', 'assetts/pencil/beorninger.png', 'assetts/mono/beorninger.png', 'assetts/mono/werewolf.png', 'assetts/mono/wolf.png'],
    istari: ['assetts/mono/istari.png', 'assetts/mono/maiar.png', 'assetts/sepia/men.png', 'assetts/simplified/men.png'],
    unknown: ['assetts/icons/unknown2.png', 'assetts/icons/star.png'],
  }

  return map[race].flatMap((entry) => withTransparentFallback(entry))
}

function getBadgeCandidates(race: RaceKey): string[] {
  const map: Record<RaceKey, string[]> = {
    dwarf: ['assetts/mono/dragon.png', 'assetts/sepia/dwarf.png', 'assetts/icons/star.png'],
    elf: ['assetts/sepia/elf.png', 'assetts/simplified/elf.png', 'assetts/mono/ent.png', 'assetts/mono/valar.png', 'assetts/icons/star.png'],
    'half-elf': ['assetts/sepia/half-elf.png', 'assetts/mono/maiar.png', 'assetts/mono/valar.png', 'assetts/icons/star.png'],
    hobbit: ['assetts/mono/wolf.png', 'assetts/sepia/hobbit.png', 'assetts/icons/star.png'],
    orc: ['assetts/mono/spider.png', 'assetts/pencil/orc.png', 'assetts/icons/star.png'],
    men: ['assetts/sepia/men.png', 'assetts/simplified/men.png', 'assetts/pencil/beorninger.png', 'assetts/mono/beorninger.png', 'assetts/mono/werewolf.png', 'assetts/mono/wolf.png', 'assetts/icons/star.png'],
    istari: ['assetts/mono/istari.png', 'assetts/mono/maiar.png', 'assetts/simplified/men.png', 'assetts/icons/star.png'],
    unknown: ['assetts/icons/unknown.png', 'assetts/icons/star.png'],
  }

  return map[race].flatMap((entry) => withTransparentFallback(entry))
}

function rotateCandidates(candidates: string[], offset: number): string[] {
  if (candidates.length <= 1) {
    return candidates
  }

  const normalizedOffset = ((offset % candidates.length) + candidates.length) % candidates.length
  if (normalizedOffset === 0) {
    return candidates
  }

  return [
    ...candidates.slice(normalizedOffset),
    ...candidates.slice(0, normalizedOffset),
  ]
}

function getLineageLabel(person: Person): string {
  const firstHouse = person.houses?.[0]?.trim()
  if (firstHouse) {
    return /^house of\s/i.test(firstHouse)
      ? firstHouse
      : `House of ${firstHouse}`
  }

  return person.species ?? 'Unknown lineage'
}

export default function Preview3PersonTilePage() {
  const [loadState, setLoadState] = useState<LoadState>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [persons, setPersons] = useState<Person[]>([])
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadPersons() {
      setLoadState('loading')
      setErrorMessage('')

      try {
        const dataset = await loadDataset('demo')
        const sorted = [...dataset.persons].sort((left, right) => left.name.localeCompare(right.name))

        if (cancelled) {
          return
        }

        setPersons(sorted)
        setSelectedId((current) => current || sorted[0]?.id || '')
        setLoadState('ready')
      } catch (error) {
        if (cancelled) {
          return
        }

        setErrorMessage(error instanceof Error ? error.message : String(error))
        setLoadState('error')
      }
    }

    void loadPersons()

    return () => {
      cancelled = true
    }
  }, [])

  const filteredPersons = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    if (!normalizedQuery) {
      return persons
    }

    return persons.filter((person) => {
      const haystack = [
        person.name,
        person.species ?? '',
        person.gender ?? '',
        (person.houses ?? []).join(' '),
      ].join(' ').toLocaleLowerCase()

      return haystack.includes(normalizedQuery)
    })
  }, [persons, query])

  useEffect(() => {
    if (filteredPersons.length === 0) {
      return
    }

    const isStillVisible = filteredPersons.some((person) => person.id === selectedId)
    if (!isStillVisible) {
      setSelectedId(filteredPersons[0].id)
    }
  }, [filteredPersons, selectedId])

  const selectedPerson = useMemo(() => {
    if (filteredPersons.length === 0) {
      return null
    }

    return filteredPersons.find((person) => person.id === selectedId) ?? filteredPersons[0]
  }, [filteredPersons, selectedId])

  const selectedRace = selectedPerson ? getRaceKey(selectedPerson) : 'unknown'

  const tileVariants: TileVariantWithIndex[] = useMemo(() => (
    [
      {
        id: 'sepia-classic',
        label: 'Sepia Classic',
        className: 'variant-sepia',
        visualOffset: 0,
      },
      {
        id: 'simplified-clean',
        label: 'Simplified Clean',
        className: 'variant-simplified',
        visualOffset: 1,
      },
      {
        id: 'mono-herald',
        label: 'Mono Herald',
        className: 'variant-mono',
        visualOffset: 2,
      },
      {
        id: 'pencil-etch',
        label: 'Pencil Etch',
        className: 'variant-pencil',
        visualOffset: 3,
      },
      {
        id: 'hybrid-lore',
        label: 'Hybrid Lore',
        className: 'variant-hybrid-a',
        visualOffset: 4,
      },
      {
        id: 'hybrid-contrast',
        label: 'Neo Flux Ultra',
        className: 'variant-hybrid-b',
        visualOffset: 5,
      },
    ]
  ), [])

  if (loadState === 'loading') {
    return (
      <main className="preview3-person-tile-page">
        <section className="preview3-person-tile-shell loading">
          <p>Lade Demo-Personas...</p>
        </section>
      </main>
    )
  }

  if (loadState === 'error') {
    return (
      <main className="preview3-person-tile-page">
        <section className="preview3-person-tile-shell loading">
          <p>Fehler beim Laden des Demo-Datensatzes.</p>
          <pre>{errorMessage}</pre>
        </section>
      </main>
    )
  }

  return (
    <main className="preview3-person-tile-page">
      <section className="preview3-person-tile-shell">
        <header className="preview3-person-tile-header">
          <div>
            <p className="kicker">Legendarium Explorer Preview3</p>
            <h1>PersonTile Demo</h1>
            <p className="subline">Isoliertes Modul fuer spaetere Tree-Node-Integration als PersonaCard-Placeholder.</p>
          </div>
          <p className="count">{filteredPersons.length} / {persons.length} Personas</p>
        </header>

        <section className="preview3-person-tile-controls" aria-label="Persona Auswahl">
          <label>
            <span>Suche</span>
            <input
              type="search"
              placeholder="Name, Spezies, Haus ..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <label>
            <span>Persona</span>
            <select
              value={selectedPerson?.id ?? ''}
              onChange={(event) => setSelectedId(event.target.value)}
              disabled={filteredPersons.length === 0}
            >
              {filteredPersons.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </select>
          </label>
        </section>

        {!selectedPerson ? (
          <section className="preview3-person-tile-empty">
            <p>Keine Persona zur aktuellen Suche gefunden.</p>
          </section>
        ) : (
          <section className="preview3-person-card-grid" aria-label={`6 Varianten fuer ${selectedPerson.name}`}>
            {tileVariants.map((variant) => (
              (() => {
                const watermarkCandidates = rotateCandidates(getWatermarkCandidates(selectedRace), variant.visualOffset)
                const badgeCandidates = rotateCandidates(getBadgeCandidates(selectedRace), variant.visualOffset)

                return (
              <article key={variant.id} className={`preview3-person-card ${variant.className}`} aria-label={`Persona Card Variante ${variant.label} fuer ${selectedPerson.name}`}>
                <p className="preview3-variant-label">{variant.label}</p>
                <FallbackImage
                  className="preview3-person-card-watermark"
                  srcCandidates={watermarkCandidates}
                  alt=""
                  ariaHidden
                />

                <div className="preview3-person-card-meta-top">
                  <span>{getLineageLabel(selectedPerson)}</span>
                  <div className="preview3-person-card-icon-pair">
                    <FallbackImage srcCandidates={badgeCandidates} alt="Role symbol" />
                    <FallbackImage srcCandidates={getGenderIconPath(selectedPerson.gender)} alt={selectedPerson.gender ?? 'unknown'} />
                  </div>
                </div>

                <h2>{selectedPerson.name}</h2>
                <p className="preview3-person-card-subtitle">{toFirstSentence(selectedPerson.metadata?.description) ? `(${toFirstSentence(selectedPerson.metadata?.description)})` : '(No epithet available)'}</p>

                <dl className="preview3-person-card-facts">
                  <div>
                    <dt>
                      <FallbackImage srcCandidates={withTransparentFallback('assetts/icons/star.png')} alt="Birth" />
                    </dt>
                    <dd>{formatTimeLabel(selectedPerson.birth)}</dd>
                  </div>
                  <div>
                    <dt>
                      <FallbackImage srcCandidates={withTransparentFallback('assetts/icons/tomb.png')} alt="Death" />
                    </dt>
                    <dd>{selectedPerson.death ? formatTimeLabel(selectedPerson.death) : 'Unknown'}</dd>
                  </div>
                </dl>
              </article>
                )
              })()
            ))}
          </section>
        )}
      </section>
    </main>
  )
}
