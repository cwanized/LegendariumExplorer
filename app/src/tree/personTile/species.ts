export type SpeciesIllustration = 'dwarf' | 'elf' | 'hobbit' | 'human' | 'orc' | 'unknown'
export type TileSymbol = 'birth' | 'death' | 'female' | 'male' | 'unknown'

const speciesAliases: Readonly<Record<string, SpeciesIllustration>> = {
  dwarf: 'dwarf', dwarfs: 'dwarf', dwarves: 'dwarf', zwerg: 'dwarf', zwerge: 'dwarf',
  elf: 'elf', elves: 'elf', elb: 'elf', elben: 'elf',
  hobbit: 'hobbit', hobbits: 'hobbit',
  man: 'human', men: 'human', human: 'human', humans: 'human', mensch: 'human', menschen: 'human',
  orc: 'orc', orcs: 'orc', ork: 'orc', orks: 'orc',
}

export function resolveSpeciesIllustration(species: string | null | undefined): SpeciesIllustration {
  const key = species?.normalize('NFKC').trim().toLowerCase() ?? ''
  return Object.hasOwn(speciesAliases, key) ? speciesAliases[key] : 'unknown'
}

export function resolveGenderSymbol(gender: string | null | undefined): TileSymbol {
  const normalized = gender?.trim().toLowerCase()
  return normalized === 'female' || normalized === 'male' ? normalized : 'unknown'
}
