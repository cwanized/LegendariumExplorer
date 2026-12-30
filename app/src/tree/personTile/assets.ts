import dwarf from '../../assets/person-tile/species/dwarf.png?inline'
import elf from '../../assets/person-tile/species/elf.png?inline'
import hobbit from '../../assets/person-tile/species/hobbit.png?inline'
import human from '../../assets/person-tile/species/human.png?inline'
import orc from '../../assets/person-tile/species/orc.png?inline'
import birth from '../../assets/person-tile/symbols/birth.png?inline'
import death from '../../assets/person-tile/symbols/death.png?inline'
import female from '../../assets/person-tile/symbols/female.png?inline'
import male from '../../assets/person-tile/symbols/male.png?inline'
import unknown from '../../assets/person-tile/symbols/unknown.png?inline'

export type SpeciesIllustration = 'dwarf' | 'elf' | 'hobbit' | 'human' | 'orc' | 'unknown'
export type TileSymbol = 'birth' | 'death' | 'female' | 'male' | 'unknown'

export const tileSymbols: Record<TileSymbol, string> = { birth, death, female, male, unknown }
export const speciesIllustrations: Record<Exclude<SpeciesIllustration, 'unknown'>, string> = { dwarf, elf, hobbit, human, orc }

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
