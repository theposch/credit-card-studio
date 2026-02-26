import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type { AspectRatioId } from '@/constants/aspectRatios'
import { DEFAULT_ASPECT_RATIO_ID } from '@/constants/aspectRatios'

/**
 * Viewport store — output format settings for the canvas.
 * Owns aspect ratio now; will own resolution, fps, format, bitrate for video export.
 */
interface ViewportState {
  aspectRatioId: AspectRatioId
  setAspectRatio: (id: AspectRatioId) => void
  reset: () => void
}

export const useViewportStore = create<ViewportState>()(
  immer((set) => ({
    aspectRatioId: DEFAULT_ASPECT_RATIO_ID,

    setAspectRatio: (id) =>
      set((state) => {
        state.aspectRatioId = id
      }),

    reset: () =>
      set((state) => {
        state.aspectRatioId = DEFAULT_ASPECT_RATIO_ID
      }),
  }))
)
