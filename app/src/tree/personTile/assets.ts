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
import type { SpeciesIllustration, TileSymbol } from './species'
export type { TileSymbol } from './species'

export const tileSymbols: Record<TileSymbol, string> = { birth, death, female, male, unknown }
export const speciesIllustrations: Record<Exclude<SpeciesIllustration, 'unknown'>, string> = { dwarf, elf, hobbit, human, orc }
