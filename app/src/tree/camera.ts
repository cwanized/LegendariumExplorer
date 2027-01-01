import type { CameraView, GraphMvpState, UUID } from '../graph'
import { clamp } from '../ui/numbers'

type CameraUpdate = CameraView | null | ((current: CameraView | null) => CameraView | null)
type Gesture = 'wheel' | 'touch' | 'drag' | 'search'

export function createCameraStore() {
  const ref = { current: null as CameraView | null }
  const listeners = new Set<() => void>()
  const past: CameraView[] = []
  const future: CameraView[] = []
  let gesture: Gesture | undefined
  let lastMove = 0

  function publish(view: CameraView | null) {
    ref.current = view
    listeners.forEach((notify) => notify())
  }

  function navigate(from: CameraView[], to: CameraView[]) {
    if (!ref.current || !from.length) return
    gesture = undefined
    to.push(ref.current)
    publish(from.pop()!)
  }

  return {
    ref,
    getSnapshot: () => ref.current,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    canGoBack: () => past.length > 0,
    canGoForward: () => future.length > 0,
    back: () => navigate(past, future),
    forward: () => navigate(future, past),
    endGesture() { gesture = undefined },
    clearHistory() {
      gesture = undefined
      past.length = future.length = 0
      publish(ref.current)
    },
    setCamera(update: CameraUpdate, group?: Gesture) {
      const current = ref.current
      const next = typeof update === 'function' ? update(current) : update
      if (next === current || (current && next && current.x === next.x && current.y === next.y
        && current.width === next.width && current.height === next.height)) return

      const now = performance.now()
      const continuing = group && group === gesture &&
        (group === 'drag' || group === 'touch' || now - lastMove < 300)
      if (current && !continuing) {
        past.push(current)
        if (past.length > 20) past.shift()
      }
      future.length = 0
      gesture = group
      lastMove = now
      publish(next)
    },
  }
}

export type CameraSource = Pick<ReturnType<typeof createCameraStore>, 'subscribe' | 'getSnapshot'>
export type CameraStore = ReturnType<typeof createCameraStore>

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
