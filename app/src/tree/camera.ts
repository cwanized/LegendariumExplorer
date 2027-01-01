import type { CameraView, GraphMvpState, UUID } from '../graph'
import { clamp } from '../math/numbers'

export type CameraSource = {
  getSnapshot: () => CameraView | null
  subscribe: (listener: () => void) => () => void
}

export type PanState = {
  startX: number
  startY: number
  origin: CameraView
}

export function getPannedCamera(pan: PanState, clientX: number, clientY: number, viewport: Pick<DOMRect, 'width' | 'height'>): CameraView {
  return {
    ...pan.origin,
    x: pan.origin.x - ((clientX - pan.startX) / viewport.width) * pan.origin.width,
    y: pan.origin.y - ((clientY - pan.startY) / viewport.height) * pan.origin.height,
  }
}

function clampCameraToBounds(camera: CameraView, bounds: CameraView): CameraView {
  const x = bounds.width <= camera.width
    ? bounds.x + (bounds.width - camera.width) / 2
    : clamp(camera.x, bounds.x, bounds.x + bounds.width - camera.width)
  const y = bounds.height <= camera.height
    ? bounds.y + (bounds.height - camera.height) / 2
    : clamp(camera.y, bounds.y, bounds.y + bounds.height - camera.height)

  return {
    ...camera,
    x,
    y,
  }
}

export function preserveCameraForTreeRebuild({
  previousCamera,
  preferredPersonId,
  nextLayout,
  bounds,
}: {
  previousCamera: CameraView | null
  preferredPersonId: UUID | null
  nextLayout: GraphMvpState['layout']
  bounds: CameraView
}): CameraView {
  if (!previousCamera) {
    return bounds
  }

  if (preferredPersonId) {
    const focusedNode = nextLayout.nodes.get(preferredPersonId)

    if (focusedNode) {
      return clampCameraToBounds({
        x: focusedNode.x + focusedNode.width / 2 - previousCamera.width / 2,
        y: focusedNode.y + focusedNode.height / 2 - previousCamera.height / 2,
        width: previousCamera.width,
        height: previousCamera.height,
      }, bounds)
    }
  }

  const previousCenterX = previousCamera.x + previousCamera.width / 2
  const previousCenterY = previousCamera.y + previousCamera.height / 2

  return clampCameraToBounds({
    x: previousCenterX - previousCamera.width / 2,
    y: previousCenterY - previousCamera.height / 2,
    width: previousCamera.width,
    height: previousCamera.height,
  }, bounds)
}
