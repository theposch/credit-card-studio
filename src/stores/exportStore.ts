import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type {
  ExportFormat,
  ExportFps,
  ExportQuality,
  ExportSettings,
  ExportProgress,
  ExportState,
  CaptureFunction,
  ImageFormat,
  ImageExportSettings,
  ImageCaptureFunction,
} from '@/types/export'
import {
  DEFAULT_EXPORT_SETTINGS,
  DEFAULT_IMAGE_EXPORT_SETTINGS,
  ALPHA_FORMATS,
  OPAQUE_ONLY_FORMATS,
  FORMAT_EXTENSIONS,
  IMAGE_OPAQUE_FORMATS,
  IMAGE_FORMAT_EXTENSIONS,
} from '@/types/export'

export type { CaptureFunction }

// ---------------------------------------------------------------------------
// Module-level mutable ref for non-serializable runtime objects.
// AbortController and capture functions are not plain JSON — keeping them in
// Immer state causes proxy-wrapping issues and breaks serialization.
// Only serializable status flags live in the store.
// ---------------------------------------------------------------------------
const _internals: {
  captureFunction: CaptureFunction | null
  imageCaptureFunction: ImageCaptureFunction | null
  abortController: AbortController | null
} = {
  captureFunction: null,
  imageCaptureFunction: null,
  abortController: null,
}

/** State machine for the simpler image capture pipeline (single frame, no abort). */
export type ImageExportState = 'idle' | 'capturing' | 'done' | 'error'

/** Which tab is active in the unified Export Dialog. */
export type ExportTab = 'image' | 'video'

interface ExportStoreState {
  // --- Video export ---
  settings: ExportSettings
  exportState: ExportState
  progress: ExportProgress | null
  error: string | null
  /** True when ExportCaptureController has registered a video capture function. */
  captureRegistered: boolean

  // --- Image export ---
  imageSettings: ImageExportSettings
  imageExportState: ImageExportState
  imageError: string | null
  /** True when ExportCaptureController has registered an image capture function. */
  imageCaptureRegistered: boolean

  // --- Shared UI state ---
  activeExportTab: ExportTab

  // --- Video actions ---
  setFormat: (format: ExportFormat) => void
  setQuality: (quality: ExportQuality) => void
  setFps: (fps: ExportFps) => void
  setTransparentBackground: (transparent: boolean) => void
  registerCaptureFunction: (fn: CaptureFunction | null) => void
  startExport: (settings: ExportSettings) => Promise<void>
  cancelExport: () => void
  dismissExport: () => void

  // --- Image actions ---
  setImageFormat: (format: ImageFormat) => void
  setImageQuality: (quality: ExportQuality) => void
  setImageTransparentBackground: (transparent: boolean) => void
  registerImageCaptureFunction: (fn: ImageCaptureFunction | null) => void
  startImageExport: () => Promise<void>
  dismissImageExport: () => void

  // --- Shared actions ---
  setActiveExportTab: (tab: ExportTab) => void
  reset: () => void
}

const INITIAL_STATE = {
  settings: DEFAULT_EXPORT_SETTINGS,
  exportState: 'idle' as ExportState,
  progress: null as ExportProgress | null,
  error: null as string | null,
  captureRegistered: false,

  imageSettings: DEFAULT_IMAGE_EXPORT_SETTINGS,
  imageExportState: 'idle' as ImageExportState,
  imageError: null as string | null,
  imageCaptureRegistered: false,

  activeExportTab: 'video' as ExportTab,
}

export const useExportStore = create<ExportStoreState>()(
  immer((set, get) => ({
    ...INITIAL_STATE,

    // -----------------------------------------------------------------------
    // Video settings
    // -----------------------------------------------------------------------
    setFormat: (format) =>
      set((state) => {
        state.settings.format = format
        if (ALPHA_FORMATS.has(format)) {
          state.settings.transparentBackground = true
        }
        if (OPAQUE_ONLY_FORMATS.has(format)) {
          state.settings.transparentBackground = false
        }
      }),

    setQuality: (quality) =>
      set((state) => {
        state.settings.quality = quality
      }),

    setFps: (fps) =>
      set((state) => {
        state.settings.fps = fps
      }),

    setTransparentBackground: (transparent) =>
      set((state) => {
        if (transparent && OPAQUE_ONLY_FORMATS.has(state.settings.format)) return
        state.settings.transparentBackground = transparent
      }),

    registerCaptureFunction: (fn) => {
      _internals.captureFunction = fn
      set((state) => {
        state.captureRegistered = fn !== null
      })
    },

    // -----------------------------------------------------------------------
    // Video export lifecycle
    // -----------------------------------------------------------------------
    startExport: async (settings) => {
      const currentState = get().exportState
      if (
        currentState !== 'idle' &&
        currentState !== 'done' &&
        currentState !== 'error' &&
        currentState !== 'cancelled'
      ) {
        return
      }

      const captureFunction = _internals.captureFunction
      if (!captureFunction) {
        set((state) => {
          state.exportState = 'error'
          state.error = 'No capture function registered. Canvas may not have mounted yet.'
        })
        return
      }

      const abortController = new AbortController()
      _internals.abortController = abortController

      set((state) => {
        state.exportState = 'capturing'
        state.settings = settings
        state.progress = null
        state.error = null
      })

      const onProgress = (currentFrame: number, totalFrames: number) => {
        set((state) => {
          state.progress = {
            currentFrame,
            totalFrames,
            ratio: totalFrames > 0 ? currentFrame / totalFrames : 0,
          }
        })
      }

      const onEncodingStart = () => {
        set((state) => {
          if (state.exportState === 'capturing') {
            state.exportState = 'encoding'
          }
        })
      }

      try {
        const blob = await captureFunction(settings, onProgress, onEncodingStart, abortController.signal)

        if (abortController.signal.aborted) {
          _internals.abortController = null
          set((state) => {
            state.exportState = 'cancelled'
          })
          return
        }

        downloadBlob(blob, settings.format, FORMAT_EXTENSIONS)
        _internals.abortController = null
        set((state) => {
          state.exportState = 'done'
        })
      } catch (err) {
        const isAbort = err instanceof DOMException && err.name === 'AbortError'
        _internals.abortController = null
        set((state) => {
          state.exportState = isAbort ? 'cancelled' : 'error'
          state.error = isAbort ? null : (err instanceof Error ? err.message : String(err))
        })
      }
    },

    cancelExport: () => {
      const { exportState } = get()
      if (exportState !== 'capturing' && exportState !== 'encoding') return
      _internals.abortController?.abort()
    },

    dismissExport: () =>
      set((state) => {
        const { exportState } = state
        if (exportState === 'done' || exportState === 'error' || exportState === 'cancelled') {
          state.exportState = 'idle'
          state.progress = null
          state.error = null
        }
      }),

    // -----------------------------------------------------------------------
    // Image settings
    // -----------------------------------------------------------------------
    setImageFormat: (format) =>
      set((state) => {
        state.imageSettings.format = format
        if (IMAGE_OPAQUE_FORMATS.has(format)) {
          state.imageSettings.transparentBackground = false
        }
      }),

    setImageQuality: (quality) =>
      set((state) => {
        state.imageSettings.quality = quality
      }),

    setImageTransparentBackground: (transparent) =>
      set((state) => {
        if (transparent && IMAGE_OPAQUE_FORMATS.has(state.imageSettings.format)) return
        state.imageSettings.transparentBackground = transparent
      }),

    registerImageCaptureFunction: (fn) => {
      _internals.imageCaptureFunction = fn
      set((state) => {
        state.imageCaptureRegistered = fn !== null
      })
    },

    // -----------------------------------------------------------------------
    // Image export lifecycle
    // -----------------------------------------------------------------------
    startImageExport: async () => {
      if (get().imageExportState === 'capturing') return

      const imageCaptureFunction = _internals.imageCaptureFunction
      if (!imageCaptureFunction) {
        set((state) => {
          state.imageExportState = 'error'
          state.imageError = 'No image capture function registered. Canvas may not have mounted yet.'
        })
        return
      }

      const { imageSettings } = get()

      set((state) => {
        state.imageExportState = 'capturing'
        state.imageError = null
      })

      try {
        const blob = await imageCaptureFunction(imageSettings)
        downloadBlob(blob, imageSettings.format, IMAGE_FORMAT_EXTENSIONS)
        set((state) => {
          state.imageExportState = 'done'
        })
      } catch (err) {
        set((state) => {
          state.imageExportState = 'error'
          state.imageError = err instanceof Error ? err.message : String(err)
        })
      }
    },

    dismissImageExport: () =>
      set((state) => {
        if (state.imageExportState === 'done' || state.imageExportState === 'error') {
          state.imageExportState = 'idle'
          state.imageError = null
        }
      }),

    // -----------------------------------------------------------------------
    // Shared
    // -----------------------------------------------------------------------
    setActiveExportTab: (tab) =>
      set((state) => {
        state.activeExportTab = tab
      }),

    reset: () => {
      _internals.abortController?.abort()
      _internals.abortController = null
      // Preserve capture functions across reset — ExportCaptureController stays mounted
      set((state) => {
        state.exportState = INITIAL_STATE.exportState
        state.settings = DEFAULT_EXPORT_SETTINGS
        state.progress = INITIAL_STATE.progress
        state.error = INITIAL_STATE.error
        // captureRegistered reflects the actual runtime state
        state.captureRegistered = _internals.captureFunction !== null

        state.imageExportState = INITIAL_STATE.imageExportState
        state.imageSettings = DEFAULT_IMAGE_EXPORT_SETTINGS
        state.imageError = INITIAL_STATE.imageError
        state.imageCaptureRegistered = _internals.imageCaptureFunction !== null

        state.activeExportTab = INITIAL_STATE.activeExportTab
      })
    },
  }))
)

// ---------------------------------------------------------------------------
// File download helper — pure function, no store dependency
// ---------------------------------------------------------------------------

function downloadBlob(
  blob: Blob,
  format: string,
  extensionMap: Record<string, string>
): void {
  const ext = extensionMap[format] ?? format
  const timestamp = new Date()
    .toISOString()
    .replace(/[:.]/g, '-')
    .slice(0, 19) // "2026-02-23T18-30-00"
  const filename = `cc-studio-export-${timestamp}.${ext}`
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  // Revoke after a short delay to allow the download to start
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
