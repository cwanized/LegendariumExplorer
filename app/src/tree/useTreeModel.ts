import type { Dispatch, RefObject, SetStateAction } from 'react'
import { useEffect, useMemo, useState } from 'react'
import type { CameraView, DatasetName, GraphMvpState, LoadedDataset, Person, UUID } from '../graph'
import { getGraphBounds, loadDataset } from '../graph'
import type { FadeMode, FilterLogic, FilterState, TreeModeId } from '../ui/workspaceTypes'
import { buildTreeViewState } from './analysis'
import { preserveCameraForTreeRebuild } from './camera'
import { getTreeModeDefinition } from './modes'
import { expandCameraBounds, type HouseAnchor } from './treeCore'
import { buildRenderedTree, buildTreePipeline, type TreeDebugData } from './treePipeline'

type TreeModelOptions = {
  datasetName: DatasetName
  treeMode: TreeModeId
  followRulerLine: boolean
  getNodeSize?: (person: Person) => { width: number; height: number }
  illustratedBanners?: boolean
  overlayEnabled: boolean
  filters: FilterState
  filterLogic: FilterLogic
  searchQuery: string
  selectionA: UUID | null
  selectionB: UUID | null
  fadeMode: FadeMode
  spouseOwnerOverrides: Record<string, UUID>
  latestCameraRef: RefObject<CameraView | null>
  preferredFocusIdRef: RefObject<UUID | null>
  setCamera: Dispatch<SetStateAction<CameraView | null>>
}

export function useTreeModel({ datasetName, treeMode, followRulerLine, getNodeSize, illustratedBanners, overlayEnabled, filters, filterLogic, searchQuery, selectionA, selectionB, fadeMode, spouseOwnerOverrides, latestCameraRef, preferredFocusIdRef, setCamera }: TreeModelOptions) {
  const [loadedDataset, setLoadedDataset] = useState<LoadedDataset | null>(null)

  const [graphState, setGraphState] = useState<(GraphMvpState & { houseAnchors: HouseAnchor[] }) | null>(null)

  const [treeDebugData, setTreeDebugData] = useState<TreeDebugData | null>(null)

  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const [isLoading, setIsLoading] = useState(true)

  const activeModeDefinition = useMemo(() => getTreeModeDefinition(treeMode), [treeMode])

  const viewState = useMemo(() => {
    if (!graphState) {
      return null
    }

    return buildTreeViewState({
      validation: graphState.validation,
      filters,
      filterLogic,
      searchQuery,
      selectionA,
      selectionB,
      fadeMode,
    })
  }, [fadeMode, filterLogic, filters, graphState, searchQuery, selectionA, selectionB])

  const renderedTree = useMemo(() => {
    if (!graphState || !viewState) return null
    return buildRenderedTree({
      validation: graphState.validation,
      layout: graphState.layout,
      houseDefinitions: graphState.dataset.houseDefinitions,
      preparedHouseAnchors: graphState.houseAnchors,
      selectedIds: viewState.selectedIds,
      spouseOwnerOverrides,
      shouldHideNode: viewState.shouldHideNode,
      modeDefinition: activeModeDefinition,
      overlayEnabled,
    })
  }, [activeModeDefinition, graphState, overlayEnabled, spouseOwnerOverrides, viewState])

  const sceneBounds = useMemo(() => {
    if (!graphState || !renderedTree) return null
    return expandCameraBounds(
      getGraphBounds(graphState.layout.nodes),
      overlayEnabled ? renderedTree.spouseProjection.nodes : [],
      renderedTree.houseAnchors,
    )
  }, [graphState, overlayEnabled, renderedTree])

  useEffect(() => {
    let isMounted = true

    async function loadCurrentDataset() {
      setIsLoading(true)
      setErrorMessage(null)

      try {
        const dataset = await loadDataset(datasetName)

        if (!isMounted) {
          return
        }

        setLoadedDataset(dataset)
      } catch (error) {
        if (!isMounted) {
          return
        }

        setErrorMessage(error instanceof Error ? error.message : String(error))
        setIsLoading(false)
      }
    }

    void loadCurrentDataset()

    return () => {
      isMounted = false
    }
  }, [datasetName])

  useEffect(() => {
    let isMounted = true

    async function rebuildTree() {
      if (!loadedDataset) {
        return
      }

      setErrorMessage(null)

      try {
        const { graphState: nextGraphState, initialCamera, debugData, houseAnchors } = await buildTreePipeline(loadedDataset, activeModeDefinition, {
          followRulerLine,
          getNodeSize,
          illustratedBanners,
        })

        if (!isMounted) {
          return
        }

        setGraphState({ ...nextGraphState, houseAnchors })
        setTreeDebugData(debugData)
        setCamera(
          preserveCameraForTreeRebuild({
            previousCamera: latestCameraRef.current,
            preferredPersonId: preferredFocusIdRef.current,
            nextLayout: nextGraphState.layout,
            bounds: initialCamera,
          }),
        )
        setIsLoading(false)
      } catch (error) {
        if (!isMounted) {
          return
        }

        setErrorMessage(error instanceof Error ? error.message : String(error))
        setIsLoading(false)
      }
    }

    void rebuildTree()

    return () => {
      isMounted = false
    }
  }, [activeModeDefinition, followRulerLine, getNodeSize, illustratedBanners, latestCameraRef, loadedDataset, preferredFocusIdRef, setCamera])
  return { graphState, treeDebugData, errorMessage, isLoading, activeModeDefinition, viewState, renderedTree, sceneBounds }
}
