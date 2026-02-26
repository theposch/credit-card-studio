import { useRef, useState, useLayoutEffect } from 'react'
import type { AspectRatioId } from '@/constants/aspectRatios'
import { getAspectRatioRatio, computeLetterboxSize } from '@/lib/viewport/aspectRatioUtils'

export interface LetterboxSize {
  width: number
  height: number
}

/**
 * Measures a container element and returns the exact pixel dimensions for a
 * letterboxed viewport that maintains the given aspect ratio.
 *
 * Updates on both container resize (ResizeObserver) and aspect ratio change.
 * Uses useLayoutEffect so Canvas3D receives correct dimensions on first paint.
 */
export function useLetterboxSize(aspectRatioId: AspectRatioId) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<LetterboxSize>({ width: 0, height: 0 })

  const ratio = getAspectRatioRatio(aspectRatioId)

  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return

    const update = (w: number, h: number) => {
      setSize(computeLetterboxSize(w, h, ratio))
    }

    // Synchronous initial sizing — prevents a 0×0 flash on first paint
    update(el.clientWidth, el.clientHeight)

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry) update(entry.contentRect.width, entry.contentRect.height)
    })
    observer.observe(el)

    return () => observer.disconnect()
  }, [ratio])

  return { containerRef, size }
}
