import { findLowestCommonAncestor } from '../graph'
import type { Person, UUID, ValidationResult } from '../graph'

import type { FadeMode, FilterLogic, FilterState } from '../ui/workspaceTypes'

export type TreeLcaAnalysis = ReturnType<typeof findLowestCommonAncestor>

export type TreeViewState = {
  filteredPeople: Person[]
  searchResults: Person[]
  matchingNodeIds: Set<UUID>
  selectedIds: UUID[]
  selectedSet: Set<UUID>
  lcaAnalysis: TreeLcaAnalysis
  highlightedNodeIds: Set<UUID>
  highlightedEdgeIds: Set<UUID>
  filteredOutNodeIds: Set<UUID>
  shouldHideNode: (personId: UUID) => boolean
  shouldDimNode: (personId: UUID) => boolean
  hasBothSelections: boolean
  lcaState: 'idle' | 'connected' | 'disconnected'
}

export function buildTreeViewState({
  validation,
  filters,
  filterLogic,
  searchQuery,
  selectionA,
  selectionB,
  fadeMode,
}: {
  validation: ValidationResult
  filters: FilterState
  filterLogic: FilterLogic
  searchQuery: string
  selectionA: UUID | null
  selectionB: UUID | null
  fadeMode: FadeMode
}): TreeViewState {
  const searchValue = normalizeSearchText(searchQuery)
  const searchWords = searchValue.split(' ')

  const personMatchesFilters = (person: Person) => {
    const matchesByCategory = [
      filters.houses.length === 0 ? null : (person.houses ?? []).some((house) => filters.houses.includes(house)),
      filters.species.length === 0 ? null : (person.species ? filters.species.includes(person.species) : false),
      filters.genders.length === 0 ? null : (person.gender ? filters.genders.includes(person.gender) : false),
      filters.eras.length === 0 ? null : filters.eras.some((era) => era === person.birth?.era || era === person.death?.era),
    ].filter((value): value is boolean => value !== null)

    if (matchesByCategory.length === 0) {
      return true
    }

    return filterLogic === 'and' ? matchesByCategory.every(Boolean) : matchesByCategory.some(Boolean)
  }

  const filteredPeople = validation.persons.filter((person) => personMatchesFilters(person))
  const matchingPeople = searchValue.length === 0 ? filteredPeople : filteredPeople.flatMap((person) => {
    const text = buildSearchText(person)
    if (!searchWords.every((word) => text.includes(word))) return []
    const name = normalizeSearchText(person.name)
    const rank = rankNameMatch(name, searchValue, searchWords)
    return [{ person, name, rank }]
  }).sort((left, right) => left.rank - right.rank
    || left.name.localeCompare(right.name, 'en')
    || left.person.id.localeCompare(right.person.id, 'en')).map(({ person }) => person)
  const searchResults = matchingPeople.slice(0, 40)
  const matchingNodeIds = new Set(matchingPeople.map((person) => person.id))
  const selectedIds = [selectionA, selectionB].filter((value): value is UUID => Boolean(value))
  const selectedSet = new Set(selectedIds)
  const lcaAnalysis = selectionA && selectionB ? findLowestCommonAncestor(selectionA, selectionB, validation) : null
  const highlightedNodeIds = lcaAnalysis?.nodeIds ?? new Set<UUID>()
  const highlightedEdgeIds = lcaAnalysis?.edgeIds ?? new Set<UUID>()
  const filteredOutNodeIds = new Set(validation.persons.filter((person) => !matchingNodeIds.has(person.id)).map((person) => person.id))
  const hiddenBySelection = new Set<UUID>()

  if (lcaAnalysis && fadeMode === 'hide') {
    validation.persons.forEach((person) => {
      if (!lcaAnalysis.nodeIds.has(person.id) && person.id !== selectionA && person.id !== selectionB) {
        hiddenBySelection.add(person.id)
      }
    })
  }

  const shouldHideNode = (personId: UUID) => hiddenBySelection.has(personId)
  const shouldDimNode = (personId: UUID) => Boolean(lcaAnalysis && fadeMode === 'dim' && !lcaAnalysis.nodeIds.has(personId) && personId !== selectionA && personId !== selectionB)
  const hasBothSelections = Boolean(selectionA && selectionB)
  const lcaState: 'idle' | 'connected' | 'disconnected' = lcaAnalysis ? 'connected' : hasBothSelections ? 'disconnected' : 'idle'

  return {
    filteredPeople,
    searchResults,
    matchingNodeIds,
    selectedIds,
    selectedSet,
    lcaAnalysis,
    highlightedNodeIds,
    highlightedEdgeIds,
    filteredOutNodeIds,
    shouldHideNode,
    shouldDimNode,
    hasBothSelections,
    lcaState,
  }
}

function normalizeSearchText(text: string): string {
  return text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/\u00df/g, 'ss').replace(/\u2212/g, '-')
    .replace(/[^\p{L}\p{N}-]+/gu, ' ').replace(/-(?!\d)/g, ' ').replace(/\s+/g, ' ').trim()
}

function rankNameMatch(name: string, query: string, words: string[]): number {
  if (name === query) return 0
  if (name.startsWith(query)) return 1
  if (` ${name} `.includes(` ${query} `)) return 2
  if (name.includes(query)) return 3
  if (words.every((word) => name.includes(word))) return 4
  if (words.some((word) => name.includes(word))) return 5
  return 6
}

function buildSearchText(person: Person): string {
  return normalizeSearchText([
    person.name,
    person.gender ?? '',
    person.species,
    person.houses?.join(' '),
    person.birth?.era,
    person.death?.era,
    person.birth?.year?.toString() ?? '',
    person.death?.year?.toString() ?? '',
    person.metadata?.description ?? '',
  ]
    .join(' '))
}
