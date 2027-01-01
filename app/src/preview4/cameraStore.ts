import type { CameraView } from '../graph'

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

export type CameraStore = ReturnType<typeof createCameraStore>
