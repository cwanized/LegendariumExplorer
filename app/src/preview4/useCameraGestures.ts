import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'
import type { CameraView } from '../graph'
import { clamp } from '../math/numbers'
import { getPannedCamera, type PanState } from '../tree/camera'
import type { CameraStore } from './cameraStore'

type CameraGestureOptions = {
  cameraStore: CameraStore
  canvasViewportRef: RefObject<HTMLDivElement | null>
  svgRef: RefObject<SVGSVGElement | null>
  sceneBounds: CameraView | null
  illustratedEnabled: boolean
  enabled: boolean
}

export function useCameraGestures({ cameraStore, canvasViewportRef, svgRef, sceneBounds, illustratedEnabled, enabled }: CameraGestureOptions) {
  const { ref: latestCameraRef, setCamera } = cameraStore

  const [panState, setPanState] = useState<PanState | null>(null)
  const pinchDistanceRef = useRef<number | null>(null)
  const touchPanRef = useRef<PanState | null>(null)

  const zoomCanvasWithFactor = useCallback((factor: number, clientX: number, clientY: number, gesture?: 'wheel' | 'touch') => {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect) return

    const ratioX = (clientX - rect.left) / rect.width
    const ratioY = (clientY - rect.top) / rect.height

    setCamera((current) => {
      if (!current) return current
      let nextWidth: number
      let nextHeight: number
      if (sceneBounds) {
        const minFactor = Math.min(1, Math.max(420 / current.width, 320 / current.height))
        const maxFactor = Math.max(1, sceneBounds.width / current.width, sceneBounds.height / current.height)
        const nextFactor = clamp(factor, minFactor, maxFactor)
        if (illustratedEnabled && nextFactor === maxFactor) {
          const width = current.width * nextFactor
          const height = current.height * nextFactor
          return {
            x: sceneBounds.x + (sceneBounds.width - width) / 2,
            y: sceneBounds.y + (sceneBounds.height - height) / 2,
            width, height,
          }
        }
        if (nextFactor === 1) return current
        nextWidth = current.width * nextFactor
        nextHeight = current.height * nextFactor
      } else {
        nextWidth = clamp(current.width * factor, 420, 5000)
        nextHeight = clamp(current.height * factor, 320, 4200)
      }
      const focusX = current.x + current.width * ratioX
      const focusY = current.y + current.height * ratioY
      return {
        width: nextWidth,
        height: nextHeight,
        x: focusX - nextWidth * ratioX,
        y: focusY - nextHeight * ratioY,
      }
    }, gesture)
  }, [illustratedEnabled, sceneBounds, setCamera, svgRef])

  useEffect(() => {
    if (!panState) {
      return
    }

    const handlePointerMove = (event: PointerEvent) => {
      const rect = svgRef.current?.getBoundingClientRect()
      if (!rect) {
        return
      }

      setCamera(getPannedCamera(panState, event.clientX, event.clientY, rect), 'drag')
    }

    const stopPanning = () => {
      cameraStore.endGesture()
      setPanState(null)
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', stopPanning)
    window.addEventListener('pointercancel', stopPanning)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', stopPanning)
      window.removeEventListener('pointercancel', stopPanning)
    }
  }, [cameraStore, panState, setCamera, svgRef])

  useEffect(() => {
    if (!enabled) {
      return
    }

    const shell = canvasViewportRef.current
    if (!shell) {
      return
    }

    const isPanelInteraction = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        return false
      }

      return Boolean(target.closest('.workspace-primary-panel, .workspace-legend, .preview4-dialog, .preview4-zoom-controls'))
    }

    const isInsideTreeShell = (clientX: number, clientY: number) => {
      const rect = svgRef.current?.getBoundingClientRect()
      if (!rect) return false
      return clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom
    }

    let wheelFrame: number | null = null
    let wheelSteps = 0
    let wheelX = 0
    let wheelY = 0
    const handleWheel = (event: WheelEvent) => {
      const mode = event.deltaMode
      if (!event.deltaY || isPanelInteraction(event.target) || !isInsideTreeShell(event.clientX, event.clientY)) {
        return
      }

      event.preventDefault()
      // One notch is typically 100 CSS pixels or three lines. Keep fractional trackpad input.
      const units = mode === WheelEvent.DOM_DELTA_LINE ? 3 : mode === WheelEvent.DOM_DELTA_PAGE ? 1 : 100
      wheelSteps += clamp(event.deltaY / units, -4, 4)
      wheelX = event.clientX
      wheelY = event.clientY
      if (wheelFrame !== null) return
      wheelFrame = requestAnimationFrame(() => {
        wheelFrame = null
        const steps = wheelSteps
        wheelSteps = 0
        if (steps) zoomCanvasWithFactor(0.92 ** -steps, wheelX, wheelY, 'wheel')
      })
    }

    const handleTouchMove = (event: TouchEvent) => {
      if (isPanelInteraction(event.target)) {
        return
      }

      if (event.touches.length === 1 && touchPanRef.current) {
        const rect = svgRef.current?.getBoundingClientRect()
        if (rect) {
          event.preventDefault()
          setCamera(getPannedCamera(touchPanRef.current, event.touches[0].clientX, event.touches[0].clientY, rect), 'touch')
        }
        return
      }

      if (event.touches.length < 2) return
      touchPanRef.current = null
      const first = event.touches[0]
      const second = event.touches[1]
      const distance = Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY)
      const centerX = (first.clientX + second.clientX) / 2
      const centerY = (first.clientY + second.clientY) / 2

      if (!isInsideTreeShell(centerX, centerY)) {
        pinchDistanceRef.current = null
        return
      }

      if (pinchDistanceRef.current === null) {
        pinchDistanceRef.current = distance
        event.preventDefault()
        return
      }

      const previousDistance = pinchDistanceRef.current
      const distanceDelta = Math.abs(distance - previousDistance)
      pinchDistanceRef.current = distance
      event.preventDefault()
      if (distanceDelta < 1.5 || distance <= 0) {
        return
      }

      const factor = clamp(previousDistance / distance, 0.92, 1.08)
      zoomCanvasWithFactor(factor, centerX, centerY, 'touch')
    }

    const resetPinch = () => {
      cameraStore.endGesture()
      pinchDistanceRef.current = null
      touchPanRef.current = null
    }

    const handleTouchStart = (event: TouchEvent) => {

      const touch = event.touches[0]
      touchPanRef.current = event.touches.length === 1 && latestCameraRef.current && !isPanelInteraction(event.target) && isInsideTreeShell(touch.clientX, touch.clientY)
        ? { startX: touch.clientX, startY: touch.clientY, origin: latestCameraRef.current }
        : null
    }

    window.addEventListener('wheel', handleWheel, { passive: false, capture: true })
    shell.addEventListener('touchmove', handleTouchMove, { passive: false })
    shell.addEventListener('touchstart', handleTouchStart, { passive: true })
    shell.addEventListener('touchend', resetPinch)
    shell.addEventListener('touchcancel', resetPinch)

    return () => {
      window.removeEventListener('wheel', handleWheel, { capture: true })
      if (wheelFrame !== null) cancelAnimationFrame(wheelFrame)
      shell.removeEventListener('touchmove', handleTouchMove)
      shell.removeEventListener('touchstart', handleTouchStart)
      shell.removeEventListener('touchend', resetPinch)
      shell.removeEventListener('touchcancel', resetPinch)
    }
  }, [cameraStore, canvasViewportRef, enabled, latestCameraRef, setCamera, svgRef, zoomCanvasWithFactor])

  function startCanvasPan(event: ReactPointerEvent<SVGRectElement>) {
    if (event.pointerType === 'touch') {
      return
    }

    const origin = latestCameraRef.current
    if (origin) setPanState({ startX: event.clientX, startY: event.clientY, origin })
  }

  function panByStep(dx: number, dy: number) {
    setCamera((view) => view && ({
      ...view,
      x: view.x + dx * view.width / 5,
      y: view.y + dy * view.height / 5,
    }))
  }

  function zoomAtCenter(factor: number) {
    const rect = svgRef.current?.getBoundingClientRect()
    if (rect) zoomCanvasWithFactor(factor, rect.left + rect.width / 2, rect.top + rect.height / 2)
  }

  return { startCanvasPan, panByStep, zoomAtCenter }
}
