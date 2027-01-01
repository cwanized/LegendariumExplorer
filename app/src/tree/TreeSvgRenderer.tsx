import { useLayoutEffect, useSyncExternalStore, type ReactNode, type RefObject } from 'react'
import { applyConnectorScale, dashPatterns } from './connectorStyles'
import { HouseBanner } from './HouseBanner'
import type { CameraSource } from './camera'
import type { CameraView, LayoutResult, Person, PositionedNode, UUID, ValidationResult } from '../graph'
import type { FadeMode } from '../ui/workspaceTypes'
import type { TreeModeDefinition } from './modes'
import type { R3ConnectorGroupModel } from './r3/connectorModel'
import { R2_RASTER_COLUMN_SIZE, R2_RASTER_OUTER_PADDING, R2_RASTER_ROW_HEIGHT } from './rasterModeR2'
import { canRenderInlineMarriage, type BiologicalChildGroup, type HouseAnchor, type SpouseProjectionNode } from './treeCore'
import type { TreeDebugData, TreeGroupParentAnchor } from './treePipeline'

type LcaAnalysis = { edgeIds: Set<UUID> } | null

export type TreeSvgRendererProps = {
  interactive?: boolean
  strongConnectors?: boolean
  adaptiveConnectors?: boolean
  renderPersonTile?: (person: Person, node: Pick<PositionedNode, 'width' | 'height'>, selected: boolean) => ReactNode
  fadeMode: FadeMode
  focusedPersonId: UUID | null
  filteredOutNodeIds: Set<UUID>
  highlightedEdgeIds: Set<UUID>
  houseAnchors: HouseAnchor[]
  debugData: TreeDebugData | null
  debugOverlaysEnabled: boolean
  cameraView: CameraView | CameraSource
  layout: LayoutResult
  lcaAnalysis: LcaAnalysis
  matchingNodeIds: Set<UUID>
  panelId: string
  selectionA: UUID | null
  selectionB: UUID | null
  selectedSet: Set<UUID>
  shouldDimNode: (personId: UUID) => boolean
  shouldHideNode: (personId: UUID) => boolean
  startCanvasPan: (event: React.PointerEvent<SVGRectElement>) => void
  modeDefinition: TreeModeDefinition
  overlayEnabled: boolean
  validation: ValidationResult
  svgRef: RefObject<SVGSVGElement | null>
  biologicalChildGroups: BiologicalChildGroup[]
  groupParentAnchorsByKey: Map<string, TreeGroupParentAnchor[]>
  r3ConnectorModelByKey: Map<string, R3ConnectorGroupModel>
  overlayRelations: ValidationResult['validOverlayRelations']
  spouseProjection: { nodes: SpouseProjectionNode[] }
  onOpenSpouseContinuation: (relationId: UUID, ownerId: UUID) => void
  onClearSelection: () => void
  onNodeSelect: (event: Pick<React.MouseEvent<SVGGElement>, 'stopPropagation' | 'shiftKey'>, personId: UUID) => void
  onNodeDoubleClick?: (personId: UUID) => void
}

export function TreeSvgRenderer(props: TreeSvgRendererProps) {
  return (
    <TreeViewport {...props}>
      <TreeScene {...props} />
    </TreeViewport>
  )
}

const subscribeStaticCamera = () => () => {}

// Only the viewport subscribes: the scene keeps its React identity during pan and zoom.
function TreeViewport({ cameraView: source, adaptiveConnectors, interactive, modeDefinition, panelId, svgRef, startCanvasPan, onClearSelection, children }: TreeSvgRendererProps & { children: ReactNode }) {
  const cameraView = useSyncExternalStore(
    'subscribe' in source ? source.subscribe : subscribeStaticCamera,
    'getSnapshot' in source ? source.getSnapshot : () => source,
  )
  const ready = Boolean(cameraView)
  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!adaptiveConnectors || !svg) return
    const observer = new ResizeObserver(([entry]) => {
      applyConnectorScale(svg, entry.contentRect.width, entry.contentRect.height)
    })
    observer.observe(svg)
    return () => observer.disconnect()
  }, [adaptiveConnectors, ready, svgRef])
  useLayoutEffect(() => {
    const svg = svgRef.current
    if (adaptiveConnectors && svg) applyConnectorScale(svg, svg.clientWidth, svg.clientHeight)
  }, [adaptiveConnectors, cameraView?.width, cameraView?.height, svgRef])
  if (!cameraView) return null
  const showR2HelperGrid = modeDefinition.id === 'modeR2'
  const helperGridMinX = cameraView.x - 800
  const helperGridMaxX = cameraView.x + cameraView.width + 800
  const helperGridMinY = cameraView.y - 800
  const helperGridMaxY = cameraView.y + cameraView.height + 800
  const helperGridPrimaryOriginX = R2_RASTER_OUTER_PADDING
  const helperGridSecondaryOriginX = helperGridPrimaryOriginX + R2_RASTER_COLUMN_SIZE / 2
  const helperGridCellStepX = R2_RASTER_COLUMN_SIZE / 2
  const helperGridOriginY = R2_RASTER_OUTER_PADDING
  const helperGridVerticalCellLines: number[] = []
  const helperGridVerticalLinesPrimary: number[] = []
  const helperGridVerticalLinesSecondary: number[] = []
  const helperGridHorizontalLines: number[] = []

  if (showR2HelperGrid) {
    const startCellX = helperGridPrimaryOriginX + Math.floor((helperGridMinX - helperGridPrimaryOriginX) / helperGridCellStepX) * helperGridCellStepX
    for (let x = startCellX; x <= helperGridMaxX; x += helperGridCellStepX) {
      helperGridVerticalCellLines.push(x)
    }

    const startPrimaryX = helperGridPrimaryOriginX + Math.floor((helperGridMinX - helperGridPrimaryOriginX) / R2_RASTER_COLUMN_SIZE) * R2_RASTER_COLUMN_SIZE
    for (let x = startPrimaryX; x <= helperGridMaxX; x += R2_RASTER_COLUMN_SIZE) {
      helperGridVerticalLinesPrimary.push(x)
    }

    const startSecondaryX = helperGridSecondaryOriginX + Math.floor((helperGridMinX - helperGridSecondaryOriginX) / R2_RASTER_COLUMN_SIZE) * R2_RASTER_COLUMN_SIZE
    for (let x = startSecondaryX; x <= helperGridMaxX; x += R2_RASTER_COLUMN_SIZE) {
      helperGridVerticalLinesSecondary.push(x)
    }

    const startY = helperGridOriginY + Math.floor((helperGridMinY - helperGridOriginY) / R2_RASTER_ROW_HEIGHT) * R2_RASTER_ROW_HEIGHT
    for (let y = startY; y <= helperGridMaxY; y += R2_RASTER_ROW_HEIGHT) {
      helperGridHorizontalLines.push(y)
    }
  }

  return (
    <svg
      ref={svgRef}
      data-adaptive-connectors={adaptiveConnectors}
      className="workspace-graph"
      viewBox={`${cameraView.x} ${cameraView.y} ${cameraView.width} ${cameraView.height}`}
      role={interactive ? 'group' : 'img'}
      aria-label="Family tree graph"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClearSelection()
        }
      }}
    >
      <defs>
        <pattern id={`${panelId}-grid`} width="80" height="80" patternUnits="userSpaceOnUse">
          <path d="M 80 0 L 0 0 0 80" fill="none" stroke="var(--workspace-tree-border)" strokeOpacity="0.18" strokeWidth="1" />
        </pattern>
      </defs>
      <rect x={cameraView.x - 800} y={cameraView.y - 800} width={cameraView.width + 1600} height={cameraView.height + 1600} fill={`url(#${panelId}-grid)`} />
      {!showR2HelperGrid ? null : (
        <g aria-label="mode-r2-helper-grid" pointerEvents="none">
          {helperGridVerticalCellLines.map((x) => (
            <line key={`r2-grid-cell-${x}`} x1={x} y1={helperGridMinY} x2={x} y2={helperGridMaxY} stroke="#64748b" strokeWidth={0.9} strokeOpacity={0.16} />
          ))}
          {helperGridVerticalLinesPrimary.map((x) => (
            <line key={`r2-grid-primary-${x}`} x1={x} y1={helperGridMinY} x2={x} y2={helperGridMaxY} stroke="#2c7a7b" strokeWidth={1.2} strokeOpacity={0.24} />
          ))}
          {helperGridVerticalLinesSecondary.map((x) => (
            <line key={`r2-grid-secondary-${x}`} x1={x} y1={helperGridMinY} x2={x} y2={helperGridMaxY} stroke="#b45309" strokeWidth={1} strokeDasharray="4 4" strokeOpacity={0.24} />
          ))}
          {helperGridHorizontalLines.map((y) => (
            <line key={`r2-grid-row-${y}`} x1={helperGridMinX} y1={y} x2={helperGridMaxX} y2={y} stroke="#334155" strokeWidth={1} strokeOpacity={0.18} />
          ))}
        </g>
      )}
      <rect x={cameraView.x - 800} y={cameraView.y - 800} width={cameraView.width + 1600} height={cameraView.height + 1600} fill="transparent" onPointerDown={startCanvasPan} />
      {children}
    </svg>
  )
}

function TreeScene({ interactive = false, strongConnectors = false, renderPersonTile, fadeMode, focusedPersonId, filteredOutNodeIds, highlightedEdgeIds, houseAnchors, debugData, debugOverlaysEnabled, layout, lcaAnalysis, matchingNodeIds, selectionA, selectionB, selectedSet, shouldDimNode, shouldHideNode, modeDefinition, overlayEnabled, validation, biologicalChildGroups, groupParentAnchorsByKey, r3ConnectorModelByKey, overlayRelations, spouseProjection, onOpenSpouseContinuation, onNodeSelect, onNodeDoubleClick }: TreeSvgRendererProps) {
  const familyWidth = 'var(--connector-family, 2.2)'
  const pathWidth = 'var(--connector-path, 3.6)'
  const secondaryWidth = 'var(--connector-secondary, 1.8)'
  const ancestorTargets = new Set(validation.validBiologicalRelations.filter((r) => r.type === 'ancestor').map((r) => r.to))
  const renderedProjectionBacklinkKeys = new Set<string>()
  const pathEdges = new Map<UUID, { from: UUID; to: UUID }>()
  if (highlightedEdgeIds.size) {
    for (const relation of validation.validBiologicalRelations) {
      if (!highlightedEdgeIds.has(relation.id)) continue
      pathEdges.set(relation.id, relation)
    }
  }
  return (
    <>
      {debugOverlaysEnabled && debugData ? debugData.houseAnchors.map((entry) => {
        const rootNodes = entry.rootNodeIds
          .map((nodeId) => layout.nodes.get(nodeId))
          .filter((node): node is PositionedNode => node !== undefined)

        if (rootNodes.length === 0) {
          return null
        }

        const topY = entry.anchorY - 28
        const bottomY = entry.anchorY + entry.anchorHeight + 24
        const corridorX = entry.idealCenterX - entry.reservedSpan / 2

        return (
          <g key={`debug:${entry.houseId}`} opacity={0.85}>
            <rect x={corridorX} y={topY} width={entry.reservedSpan} height="14" fill="none" stroke="#d08a25" strokeDasharray="4 3" strokeWidth="1.4" />
            <line x1={entry.idealCenterX} y1={topY - 8} x2={entry.idealCenterX} y2={bottomY} stroke="#d08a25" strokeDasharray="6 4" strokeWidth="1.4" />
            <line x1={entry.placedCenterX} y1={topY - 8} x2={entry.placedCenterX} y2={bottomY} stroke="#2d6fa3" strokeDasharray="2 3" strokeWidth="1.4" />
            {rootNodes.map((node) => (
              <circle key={`debug:${entry.houseId}:${node.id}`} cx={node.x + node.width / 2} cy={node.y - 8} r="4" fill="#d08a25" />
            ))}
          </g>
        )
      }) : null}
      {modeDefinition.render.showHouseAnchors ? houseAnchors.map((anchor) => {
        const rootNodes = anchor.connectorNodeIds.map((memberId) => layout.nodes.get(memberId)).filter((node): node is PositionedNode => node !== undefined)

        if (rootNodes.length === 0) {
          return null
        }

        const renderAnchorAsNode = modeDefinition.id === 'modeR' || modeDefinition.id === 'modeR2' || modeDefinition.id === 'modeR3'
        const anchorRenderWidth = renderAnchorAsNode ? Math.max(anchor.width, 176) : anchor.width
        const anchorRenderHeight = renderAnchorAsNode ? 64 : anchor.height
        const anchorRenderX = renderAnchorAsNode
          ? anchor.x + anchor.width / 2 - anchorRenderWidth / 2
          : anchor.x
        const anchorRenderY = anchor.y

        const anchorCenterX = anchorRenderX + anchorRenderWidth / 2
        const anchorBottomY = anchorRenderY + anchorRenderHeight
        const junctionY = anchorBottomY + 18
        const rootCenters = rootNodes.map((node) => node.x + node.width / 2)
        const connectorLineMinX = Math.min(anchorCenterX, ...rootCenters)
        const connectorLineMaxX = Math.max(anchorCenterX, ...rootCenters)

        return (
          <g key={anchor.houseId}>
            <line x1={anchorCenterX} y1={anchorBottomY} x2={anchorCenterX} y2={junctionY} stroke="var(--workspace-tree-overlay)" strokeWidth={secondaryWidth} strokeOpacity={0.72} />
            <line x1={connectorLineMinX} y1={junctionY} x2={connectorLineMaxX} y2={junctionY} stroke="var(--workspace-tree-overlay)" strokeWidth={secondaryWidth} strokeOpacity={0.72} />
            {rootNodes.map((node) => (
              <line key={`${anchor.houseId}:${node.id}`} x1={node.x + node.width / 2} y1={junctionY} x2={node.x + node.width / 2} y2={node.y} stroke="var(--workspace-tree-overlay)" strokeWidth={secondaryWidth} strokeOpacity={0.72} />
            ))}
            {anchor.banner ? (
              <HouseBanner anchor={anchor} banner={anchor.banner} />
            ) : <g transform={`translate(${anchorRenderX} ${anchorRenderY})`}>
              <rect
                width={anchorRenderWidth}
                height={anchorRenderHeight}
                rx={renderAnchorAsNode ? 18 : 16}
                ry={renderAnchorAsNode ? 18 : 16}
                fill={renderAnchorAsNode ? 'var(--workspace-tree-node-fill)' : 'color-mix(in srgb, var(--workspace-tree-accent-soft) 68%, transparent)'}
                stroke="var(--workspace-tree-border)"
                strokeWidth={renderAnchorAsNode ? 1.8 : 1.2}
              />
              {renderAnchorAsNode ? (
                <>
                  <text x={14} y={24} className="workspace-svg-name">{anchor.displayName}</text>
                  <text x={14} y={44} className="workspace-svg-meta">House Anchor (Person 0)</text>
                </>
              ) : (
                <text x={anchorRenderWidth / 2} y={23} textAnchor="middle" className="workspace-svg-meta">{anchor.displayName}</text>
              )}
            </g>}
          </g>
        )
      }) : null}

      {!overlayEnabled ? null : overlayRelations.map((relation) => {
        const fromNode = layout.nodes.get(relation.from)
        const toNode = layout.nodes.get(relation.to)
        if (!fromNode || !toNode) {
          return null
        }

        const renderInlineMarriage = relation.type === 'marriage' && canRenderInlineMarriage(fromNode, toNode)
        const leftNode = fromNode.x <= toNode.x ? fromNode : toNode
        const rightNode = leftNode.id === fromNode.id ? toNode : fromNode
        const x1 = renderInlineMarriage ? leftNode.x + leftNode.width : fromNode.x + fromNode.width / 2
        const y1 = renderInlineMarriage ? leftNode.y + leftNode.height / 2 : fromNode.y + fromNode.height / 2
        const x2 = renderInlineMarriage ? rightNode.x : toNode.x + toNode.width / 2
        const y2 = renderInlineMarriage ? rightNode.y + rightNode.height / 2 : toNode.y + toNode.height / 2
        const isDimmed = Boolean(lcaAnalysis && fadeMode === 'dim' && !highlightedEdgeIds.has(relation.id))
        const isRigidMarriage = modeDefinition.render.marriageOverlayStyle === 'rigid' && relation.type === 'marriage'
        const eternalRole = relation.type === 'eternal_connection' ? relation.attributes?.role : undefined
        const selectionOnly = eternalRole === 'gave_life' || relation.attributes?.layout?.selectionOnly
        if (selectionOnly && !selectedSet.has(relation.from) && !selectedSet.has(relation.to)) return null
        if (relation.type === 'served' && modeDefinition.id === 'modeR3C') {
          const onRight = fromNode.x >= toNode.x + toNode.width
          if (!selectionOnly && (onRight || fromNode.x + fromNode.width <= toNode.x)) {
            const sourceX = onRight ? fromNode.x : fromNode.x + fromNode.width
            const targetX = onRight ? toNode.x + toNode.width : toNode.x
            return (
              <path key={relation.id} data-served-by={relation.from} data-served={relation.to}
                d={`M ${targetX} ${y2} H ${(sourceX + targetX) / 2} V ${y1} H ${sourceX}`}
                fill="none" stroke={strongConnectors ? '#8edfff' : '#12658a'} strokeWidth="var(--connector-secondary, 2)" strokeOpacity={isDimmed ? 0.22 : 1} />
            )
          }
          return (
            <line key={relation.id} data-served-by={relation.from} data-served={relation.to}
              x1={x1} y1={fromNode.y} x2={x2} y2={toNode.y + toNode.height}
              stroke="var(--workspace-tree-overlay)" strokeWidth={secondaryWidth} strokeDasharray={`var(--dash-served, ${dashPatterns.served})`}
              strokeOpacity={isDimmed ? 0.22 : 0.85} />
          )
        }
        if (relation.type === 'teacher' && modeDefinition.id === 'modeR3C') {
          return (
            <line key={relation.id} data-teacher={relation.from} data-student={relation.to}
              x1={x1} y1={fromNode.y + fromNode.height} x2={x2} y2={toNode.y}
              stroke="var(--workspace-tree-overlay)" strokeWidth="var(--connector-secondary, 2)" strokeDasharray={`var(--dash-teacher, ${dashPatterns.teacher})`}
              strokeOpacity={isDimmed ? 0.22 : 0.9} />
          )
        }
        if (eternalRole && modeDefinition.id === 'modeR3C') {
          const heading = modeDefinition.render.showHouseAnchors
            ? houseAnchors.find((anchor) => anchor.connectorNodeIds.includes(relation.to))
            : undefined
          const startY = fromNode.y + fromNode.height
          const endX = heading ? heading.x + heading.width / 2 : x2
          const endY = heading?.y ?? toNode.y
          const bendY = startY + (endY - startY) * 0.8
          return (
            <path key={relation.id} data-eternal-to={relation.to} data-eternal-role={eternalRole}
              d={`M ${x1} ${startY} C ${x1} ${bendY} ${endX} ${bendY} ${endX} ${endY}`}
              fill="none" pointerEvents="none"
              strokeDasharray={eternalRole === 'gave_life' ? `var(--dash-social, ${dashPatterns.social})` : undefined}
              stroke="#c4c3c3" strokeWidth="var(--connector-eternal, 13)" strokeLinejoin="round" strokeOpacity={isDimmed ? 0.22 : 1} />
          )
        }

        return (
          <line
            key={relation.id}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="var(--workspace-tree-overlay)"
            strokeWidth={isRigidMarriage ? familyWidth : relation.type === 'marriage' ? 'var(--connector-family, 1.6)' : 'var(--connector-secondary, 1.6)'}
            strokeDasharray={isRigidMarriage ? undefined : `var(--dash-social, ${dashPatterns.social})`}
            strokeOpacity={isDimmed ? 0.22 : isRigidMarriage ? 0.9 : 0.74}
          />
        )
      })}

      {biologicalChildGroups.map((group) => {
        const edges = group.relationIds.map((id) => pathEdges.get(id)).filter((edge) => edge !== undefined)
        const highlighted = edges.length > 0
        const pathChildren = new Set(edges.map((edge) => edge.to))
        const pathParents = new Set(edges.map((edge) => edge.from))
        const strokeWidth = highlighted ? pathWidth : familyWidth
        const groupFiltered = [...group.parentIds, ...group.childIds].some((nodeId) => filteredOutNodeIds.has(nodeId))
        const dimBranch = Boolean(lcaAnalysis && fadeMode === 'dim') || groupFiltered
        const faded = !highlighted && dimBranch
        function branchStyle(active: boolean) {
          return {
            stroke: active ? 'var(--workspace-tree-accent)' : 'var(--workspace-tree-edge)',
            strokeWidth: active ? pathWidth : familyWidth,
            strokeOpacity: !active && dimBranch ? 0.22 : 0.92,
          }
        }
        const parentAnchors = groupParentAnchorsByKey.get(group.key) ?? []
        if (parentAnchors.length === 0) {
          return null
        }
        const connectorModel = modeDefinition.id === 'modeR3' || modeDefinition.id === 'modeR3C'
          ? (r3ConnectorModelByKey.get(group.key) ?? null)
          : null

        const childCenters = group.childNodes.map((node) => node.x + node.width / 2)
        const siblingMinX = Math.min(...childCenters)
        const siblingMaxX = Math.max(...childCenters)
        const parentCenters = parentAnchors.map((anchor) => anchor.x + anchor.width / 2)
        const renderedJunctionX = connectorModel
          ? connectorModel.renderedJunctionX
          : parentCenters.length === 1
            ? parentCenters[0]
            : (Math.min(...parentCenters) + Math.max(...parentCenters)) / 2
        const isSingleChildGroup = group.childNodes.length === 1
        const pathXs = highlighted
          ? [renderedJunctionX, ...group.childNodes.filter((node) => pathChildren.has(node.id)).map((node) => node.x + node.width / 2)]
          : []
        function childSegment(childId: string, x1: number, y1: number, x2: number, y2: number, index = 0) {
          const key = `${group.key}:${childId}:segment:${index}`
          const style = branchStyle(highlighted && pathChildren.has(childId))
          // R3C splits the drop at the card approach. Mark only the initial descent.
          if (index !== 0 || !ancestorTargets.has(childId) || x1 !== x2 || y1 === y2) {
            return <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} {...style} />
          }
          const mid = (y1 + y2) / 2
          const step = Math.sign(y2 - y1) * Math.min(5, Math.abs(y2 - y1) / 6)
          const dx = Math.abs(step)
          return (
            <path key={key} data-ancestor-to={childId} {...style} fill="none" strokeLinejoin="round"
              d={`M ${x1} ${y1} V ${mid - 2 * step} l ${dx} ${step} l ${-2 * dx} ${2 * step} l ${dx} ${step} V ${y2}`} />
          )
        }

        return (
          <g key={group.key}>
            {connectorModel
              ? connectorModel.parentSegments.map((segment, index) => (
                <line
                  key={`${group.key}:parent-segment:${index}`}
                  x1={segment.x1}
                  y1={segment.y1}
                  x2={segment.x2}
                  y2={segment.y2}
                  {...branchStyle(highlighted && (!segment.parentId || pathParents.has(segment.parentId)))}
                />
              ))
              : parentAnchors.map((anchor) => {
                const parentCenterX = anchor.x + anchor.width / 2
                const parentBottomY = anchor.y + anchor.height
                const targetX = renderedJunctionX
                const targetY = group.junctionY

                return (
                  <g key={`${group.key}:${anchor.key}:parent`}>
                    <line
                      x1={parentCenterX}
                      y1={parentBottomY}
                      x2={parentCenterX}
                      y2={targetY}
                      {...branchStyle(pathParents.has(anchor.parentId))}
                    />
                    {Math.abs(parentCenterX - targetX) <= 0.5 ? null : (
                      <line
                        x1={parentCenterX}
                        y1={targetY}
                        x2={targetX}
                        y2={targetY}
                        {...branchStyle(pathParents.has(anchor.parentId))}
                      />
                    )}
                  </g>
                )
              })}

            {!overlayEnabled ? null : parentAnchors.map((anchor) => {
              if (!anchor.isProjection) {
                return null
              }

              const backlinkKey = `${anchor.key}:${anchor.parentId}`
              if (renderedProjectionBacklinkKeys.has(backlinkKey)) {
                return null
              }
              renderedProjectionBacklinkKeys.add(backlinkKey)

              const originalParentNode = layout.nodes.get(anchor.parentId)
              if (!originalParentNode) {
                return null
              }

              const originalCenterX = originalParentNode.x + originalParentNode.width / 2
              const originalCenterY = originalParentNode.y + originalParentNode.height / 2
              const projectionCenterX = anchor.x + anchor.width / 2
              const projectionCenterY = anchor.y + anchor.height / 2
              const onPath = pathParents.has(anchor.parentId) && highlighted

              return (
                <line
                  key={`${group.key}:${anchor.key}:projection-link`}
                  x1={originalCenterX}
                  y1={originalCenterY}
                  x2={projectionCenterX}
                  y2={projectionCenterY}
                  stroke={onPath ? 'var(--workspace-tree-accent)' : 'var(--workspace-tree-overlay)'}
                  strokeDasharray={`var(--dash-backlink, ${dashPatterns.backlink})`}
                  strokeWidth={onPath ? pathWidth : 'var(--connector-secondary, 1.4)'}
                  strokeOpacity={onPath ? 0.92 : dimBranch ? 0.2 : 0.62}
                />
              )
            })}

            {connectorModel
              ? (
                <>
                  {!connectorModel.trunkSegment ? null : (
                    <line
                      x1={connectorModel.trunkSegment.x1}
                      y1={connectorModel.trunkSegment.y1}
                      x2={connectorModel.trunkSegment.x2}
                      y2={connectorModel.trunkSegment.y2}
                      stroke={highlighted ? 'var(--workspace-tree-accent)' : 'var(--workspace-tree-edge)'}
                      strokeWidth={strokeWidth}
                      strokeOpacity={faded ? 0.22 : 0.92}
                    />
                  )}
                  {connectorModel.siblingSegment && (
                    <line {...connectorModel.siblingSegment} {...branchStyle(false)} />
                  )}
                  {connectorModel.childConnectors.map((childConnector) => (
                    <g key={`${group.key}:${childConnector.childId}:child`}>
                      {childConnector.segments.map(({ x1, y1, x2, y2 }, index) =>
                        childSegment(childConnector.childId, x1, y1, x2, y2, index))}
                    </g>
                  ))}
                </>
              )
              : (
                <>
                  {!isSingleChildGroup && group.siblingY > group.junctionY ? <line x1={renderedJunctionX} y1={group.junctionY} x2={renderedJunctionX} y2={group.siblingY} stroke={highlighted ? 'var(--workspace-tree-accent)' : 'var(--workspace-tree-edge)'} strokeWidth={strokeWidth} strokeOpacity={faded ? 0.22 : 0.92} /> : null}

                  {group.childNodes.length > 1 ? <line x1={siblingMinX} y1={group.siblingY} x2={siblingMaxX} y2={group.siblingY} {...branchStyle(false)} /> : null}

                  {group.childNodes.map((node) => {
                    const childCenterX = node.x + node.width / 2
                    const childTopY = node.y
                    if (group.childNodes.length > 1) {
                      return childSegment(node.id, childCenterX, group.siblingY, childCenterX, childTopY)
                    }

                    return (
                      <g key={`${group.key}:${node.id}:child`}>
                        {childSegment(node.id, renderedJunctionX, group.junctionY, renderedJunctionX, childTopY)}
                        {Math.abs(childCenterX - renderedJunctionX) <= 0.5 ? null : (
                          <line x1={renderedJunctionX} y1={childTopY} x2={childCenterX} y2={childTopY} stroke={highlighted ? 'var(--workspace-tree-accent)' : 'var(--workspace-tree-edge)'} strokeWidth={strokeWidth} strokeOpacity={faded ? 0.22 : 0.92} />
                        )}
                      </g>
                    )
                  })}
                </>
              )}
            {highlighted && !isSingleChildGroup && (
              <line x1={Math.min(...pathXs)} y1={group.siblingY} x2={Math.max(...pathXs)} y2={group.siblingY} {...branchStyle(true)} />
            )}
          </g>
        )
      })}

      {!overlayEnabled ? null : spouseProjection.nodes.map((projection) => {
        const ownerNode = layout.nodes.get(projection.ownerId)
        const companionPerson = validation.personById.get(projection.companionId)

        if (!ownerNode || !companionPerson) {
          return null
        }

        const isSelected = selectedSet.has(projection.companionId)
        const isHighlighted = projection.sharedChildren.some((childId) => {
          const id = validation.bioRelationByEndpoints.get(`${projection.companionId}|${childId}`)
          return id !== undefined && highlightedEdgeIds.has(id)
        })
        const isFaded = !isHighlighted && ((lcaAnalysis && fadeMode === 'dim') || filteredOutNodeIds.has(projection.ownerId) || filteredOutNodeIds.has(projection.companionId))
        const linkStartX = projection.side === 'right' ? ownerNode.x + ownerNode.width : ownerNode.x
        const linkEndX = projection.side === 'right' ? projection.x : projection.x + projection.width
        const linkY = ownerNode.y + ownerNode.height / 2

        return (
          <g key={`${projection.relationId}:${projection.ownerId}:${projection.companionId}`} opacity={isFaded ? 0.28 : 1}>
            <line x1={linkStartX} y1={linkY} x2={linkEndX} y2={projection.y + projection.height / 2} stroke="var(--workspace-tree-overlay)" strokeWidth="var(--connector-secondary, 1)" strokeDasharray={`var(--dash-spouse, ${dashPatterns.spouse})`} strokeOpacity={0.68} />
            <g
              transform={`translate(${projection.x} ${projection.y})`}
              data-projection-context={`${projection.relationId}:${projection.ownerId}:${projection.companionId}`}
              data-projection-relation-id={projection.relationId}
              data-projection-owner-id={projection.ownerId}
              data-projection-companion-id={projection.companionId}
              data-projection-planned={projection.isPlannedSlot ? 'true' : 'false'}
              onClick={() => onOpenSpouseContinuation(projection.relationId, projection.companionId)}
              role={interactive ? 'button' : undefined}
              tabIndex={interactive ? 0 : undefined}
              aria-label={interactive ? `Continue with ${companionPerson.name}` : undefined}
              onKeyDown={interactive ? (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onOpenSpouseContinuation(projection.relationId, projection.companionId)
                }
              } : undefined}
            >
              {renderPersonTile ? renderPersonTile(companionPerson, projection, isSelected) : <>
                <rect width={projection.width} height={projection.height} rx="16" ry="16" fill="color-mix(in srgb, var(--workspace-tree-accent-soft) 42%, var(--workspace-tree-node-fill) 58%)" stroke={isSelected ? 'var(--workspace-tree-accent)' : 'var(--workspace-tree-border)'} strokeWidth={isSelected ? 'var(--connector-selection, 2.6)' : 1.6} />
                <text x={14} y={22} className="workspace-svg-name">{companionPerson.name}</text>
                <text x={14} y={40} className="workspace-svg-meta">{companionPerson.species ?? companionPerson.houses?.[0] ?? 'Spouse branch'}</text>
              </>}
            </g>
          </g>
        )
      })}

      {validation.persons.map((person) => {
        const node = layout.nodes.get(person.id)
        if (!node || shouldHideNode(person.id)) {
          return null
        }

        const isSelected = selectionA === person.id || selectionB === person.id
        const isFocused = focusedPersonId === person.id
        const isDimmed = shouldDimNode(person.id)
        const isMatched = matchingNodeIds.has(person.id)
        const warningCount = validation.warnings.filter((warning) => warning.personId === person.id).length
        const hasSources = (person.sourceLinks?.length ?? 0) > 0

        return (
          <g
            key={person.id}
            data-person-id={person.id}
            onClick={(event) => onNodeSelect(event, person.id)}
            onDoubleClick={onNodeDoubleClick && (() => onNodeDoubleClick(person.id))}
            className="workspace-node-group"
            role={interactive ? 'button' : undefined}
            tabIndex={interactive ? 0 : undefined}
            aria-label={interactive ? person.name : undefined}
            aria-pressed={interactive ? isSelected : undefined}
            onKeyDown={interactive ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onNodeSelect(event, person.id)
              }
            } : undefined}
          >
            {isMatched ? <rect x={node.x - 4} y={node.y - 4} rx={22} ry={22} width={node.width + 8} height={node.height + 8} fill="none" stroke="var(--workspace-tree-accent)" strokeOpacity={0.65} strokeWidth={2.4} /> : null}
            {renderPersonTile ? <g transform={`translate(${node.x} ${node.y})`} opacity={isDimmed ? 0.28 : 1}>
              {renderPersonTile(person, node, isSelected || isFocused)}
            </g> : <>
              <rect x={node.x} y={node.y} rx={18} ry={18} width={node.width} height={node.height} fill="var(--workspace-tree-node-fill)" stroke={isSelected ? 'var(--workspace-tree-accent)' : 'var(--workspace-tree-border)'} strokeWidth={isSelected ? 'var(--connector-selection, 3.5)' : isFocused ? 3.5 : 1.6} opacity={isDimmed ? 0.28 : 1} />
              <text x={node.x + 14} y={node.y + 24} className="workspace-svg-name">{person.name}</text>
              <text x={node.x + 14} y={node.y + 44} className="workspace-svg-meta">{[person.species ?? 'unknown', (person.houses ?? [])[0] ?? 'no house'].join(' • ')}</text>
            </>}
            {warningCount > 0 ? <circle cx={node.x + node.width - 18} cy={node.y + (renderPersonTile ? node.height - 32 : 18)} r={6} fill="#cc7a2f" opacity={isDimmed ? 0.4 : 1} /> : null}
            {hasSources ? <circle cx={node.x + node.width - 34} cy={node.y + (renderPersonTile ? node.height - 32 : 18)} r={5} fill="#4975a0" opacity={isDimmed ? 0.4 : 1} /> : null}
          </g>
        )
      })}
    </>
  )
}
