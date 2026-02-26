import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useExportStore } from './exportStore'
import type { ExportSettings, ImageExportSettings } from '@/types/export'

const DEFAULT_SETTINGS: ExportSettings = {
  format: 'mp4',
  quality: '1080p',
  fps: 30,
  transparentBackground: false,
}

function resetStore() {
  useExportStore.getState().reset()
  // reset() preserves the capture function intentionally for production use
  // (ExportCaptureController stays mounted). In tests we clear it for isolation.
  useExportStore.getState().registerCaptureFunction(null)
}

describe('exportStore — initial state', () => {
  beforeEach(resetStore)

  it('starts in idle state', () => {
    expect(useExportStore.getState().exportState).toBe('idle')
  })

  it('has no progress initially', () => {
    expect(useExportStore.getState().progress).toBeNull()
  })

  it('has no error initially', () => {
    expect(useExportStore.getState().error).toBeNull()
  })
})

describe('exportStore — settings', () => {
  beforeEach(resetStore)

  it('setFormat updates format', () => {
    useExportStore.getState().setFormat('webm')
    expect(useExportStore.getState().settings.format).toBe('webm')
  })

  it('setFormat to mp4 disables transparentBackground', () => {
    useExportStore.getState().setFormat('webm')
    useExportStore.getState().setTransparentBackground(true)
    useExportStore.getState().setFormat('mp4')
    expect(useExportStore.getState().settings.transparentBackground).toBe(false)
  })

  it('setFormat to hevc-alpha enables transparentBackground', () => {
    useExportStore.getState().setFormat('hevc-alpha')
    expect(useExportStore.getState().settings.transparentBackground).toBe(true)
  })

  it('setFormat to prores-4444 enables transparentBackground', () => {
    useExportStore.getState().setFormat('prores-4444')
    expect(useExportStore.getState().settings.transparentBackground).toBe(true)
  })

  it('setQuality updates quality', () => {
    useExportStore.getState().setQuality('4k')
    expect(useExportStore.getState().settings.quality).toBe('4k')
  })

  it('setFps updates fps', () => {
    useExportStore.getState().setFps(60)
    expect(useExportStore.getState().settings.fps).toBe(60)
  })

  it('setTransparentBackground updates flag (on compatible format)', () => {
    // mp4 (default) blocks transparent — switch to webm first
    useExportStore.getState().setFormat('webm')
    useExportStore.getState().setTransparentBackground(true)
    expect(useExportStore.getState().settings.transparentBackground).toBe(true)
  })
})

describe('exportStore — state machine', () => {
  beforeEach(resetStore)

  it('transitions idle→capturing when startExport is called with a registered capture function', async () => {
    const mockCapture = vi.fn().mockResolvedValue(undefined)
    useExportStore.getState().registerCaptureFunction(mockCapture)

    const exportPromise = useExportStore.getState().startExport(DEFAULT_SETTINGS)
    // Should be in capturing state immediately after call
    expect(useExportStore.getState().exportState).toBe('capturing')

    await exportPromise
  })

  it('transitions to done after successful export', async () => {
    const mockCapture = vi.fn().mockResolvedValue(undefined)
    useExportStore.getState().registerCaptureFunction(mockCapture)

    await useExportStore.getState().startExport(DEFAULT_SETTINGS)

    expect(useExportStore.getState().exportState).toBe('done')
  })

  it('transitions to error when capture function throws', async () => {
    const error = new Error('Capture failed')
    const mockCapture = vi.fn().mockRejectedValue(error)
    useExportStore.getState().registerCaptureFunction(mockCapture)

    await useExportStore.getState().startExport(DEFAULT_SETTINGS)

    expect(useExportStore.getState().exportState).toBe('error')
    expect(useExportStore.getState().error).toBe('Capture failed')
  })

  it('double-start guard: ignores startExport when not idle', async () => {
    let resolveCapture!: () => void
    const blockingCapture = vi.fn().mockReturnValue(
      new Promise<void>((r) => { resolveCapture = r })
    )
    useExportStore.getState().registerCaptureFunction(blockingCapture)

    // Start first export (not awaited — intentionally blocking)
    const firstExport = useExportStore.getState().startExport(DEFAULT_SETTINGS)
    expect(useExportStore.getState().exportState).toBe('capturing')

    // Second startExport should be a no-op
    await useExportStore.getState().startExport(DEFAULT_SETTINGS)
    expect(blockingCapture).toHaveBeenCalledTimes(1)

    resolveCapture()
    await firstExport
  })

  it('cancelExport transitions to cancelled while capturing', async () => {
    let resolveCapture!: () => void
    const blockingCapture = vi.fn().mockImplementation(
      (_settings: ExportSettings, _onProgress: unknown, _onEncodingStart: unknown, signal: AbortSignal) => {
        return new Promise<void>((resolve, reject) => {
          resolveCapture = resolve
          signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
        })
      }
    )
    useExportStore.getState().registerCaptureFunction(blockingCapture)

    const exportPromise = useExportStore.getState().startExport(DEFAULT_SETTINGS)
    expect(useExportStore.getState().exportState).toBe('capturing')

    useExportStore.getState().cancelExport()

    await exportPromise

    expect(useExportStore.getState().exportState).toBe('cancelled')
    void resolveCapture // unused
  })

  it('cancelExport is no-op when idle', () => {
    expect(() => useExportStore.getState().cancelExport()).not.toThrow()
    expect(useExportStore.getState().exportState).toBe('idle')
  })

  it('progress is updated via onProgress callback', async () => {
    const mockCapture = vi.fn().mockImplementation(
      (_settings: ExportSettings, onProgress: (current: number, total: number) => void) => {
        onProgress(5, 10)
        return Promise.resolve()
      }
    )
    useExportStore.getState().registerCaptureFunction(mockCapture)

    // Capture the progress during export
    let capturedProgress: ReturnType<typeof useExportStore.getState>['progress'] = null
    const unsubscribe = useExportStore.subscribe((state) => {
      if (state.progress !== null) {
        capturedProgress = state.progress
      }
    })

    await useExportStore.getState().startExport(DEFAULT_SETTINGS)
    unsubscribe()

    expect(capturedProgress).toEqual({ currentFrame: 5, totalFrames: 10, ratio: 0.5 })
  })

  it('throws when startExport is called with no registered capture function', async () => {
    // No capture function registered
    await useExportStore.getState().startExport(DEFAULT_SETTINGS)
    expect(useExportStore.getState().exportState).toBe('error')
    expect(useExportStore.getState().error).toContain('No capture function registered')
  })

  it('dismissExport resets to idle from done', async () => {
    const mockCapture = vi.fn().mockResolvedValue(undefined)
    useExportStore.getState().registerCaptureFunction(mockCapture)
    await useExportStore.getState().startExport(DEFAULT_SETTINGS)
    expect(useExportStore.getState().exportState).toBe('done')

    useExportStore.getState().dismissExport()
    expect(useExportStore.getState().exportState).toBe('idle')
  })

  it('dismissExport resets to idle from error', async () => {
    const mockCapture = vi.fn().mockRejectedValue(new Error('fail'))
    useExportStore.getState().registerCaptureFunction(mockCapture)
    await useExportStore.getState().startExport(DEFAULT_SETTINGS)
    expect(useExportStore.getState().exportState).toBe('error')

    useExportStore.getState().dismissExport()
    expect(useExportStore.getState().exportState).toBe('idle')
  })

  it('dismissExport resets to idle from cancelled', async () => {
    const blockingCapture = vi.fn().mockImplementation(
      (_settings: ExportSettings, _onProgress: unknown, _onEncodingStart: unknown, signal: AbortSignal) =>
        new Promise<void>((_, reject) => {
          signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
        })
    )
    useExportStore.getState().registerCaptureFunction(blockingCapture)
    const p = useExportStore.getState().startExport(DEFAULT_SETTINGS)
    useExportStore.getState().cancelExport()
    await p
    expect(useExportStore.getState().exportState).toBe('cancelled')

    useExportStore.getState().dismissExport()
    expect(useExportStore.getState().exportState).toBe('idle')
  })
})

describe('exportStore — onEncodingStart', () => {
  beforeEach(resetStore)

  it('transitions from capturing to encoding when onEncodingStart callback is called', async () => {
    let capturedOnEncodingStart!: () => void

    const blockingCapture = vi.fn().mockImplementation(
      async (_settings: ExportSettings, _onProgress: unknown, onEncodingStart: () => void) => {
        capturedOnEncodingStart = onEncodingStart
        return new Promise<Blob>((resolve) => {
          // unblock after we call onEncodingStart in the test
          setTimeout(() => resolve(new Blob()), 100)
        })
      }
    )

    useExportStore.getState().registerCaptureFunction(blockingCapture)
    const exportPromise = useExportStore.getState().startExport(DEFAULT_SETTINGS)

    // At this point captureFunction has been called; onEncodingStart captured
    capturedOnEncodingStart()
    expect(useExportStore.getState().exportState).toBe('encoding')

    await exportPromise
    expect(useExportStore.getState().exportState).toBe('done')
  })
})

describe('exportStore — image export initial state', () => {
  beforeEach(() => {
    useExportStore.getState().reset()
    useExportStore.getState().registerCaptureFunction(null)
    useExportStore.getState().registerImageCaptureFunction(null)
  })

  it('starts with video tab active', () => {
    expect(useExportStore.getState().activeExportTab).toBe('video')
  })

  it('starts with image export in idle state', () => {
    expect(useExportStore.getState().imageExportState).toBe('idle')
  })

  it('has no image error initially', () => {
    expect(useExportStore.getState().imageError).toBeNull()
  })

  it('has default PNG format in image settings', () => {
    expect(useExportStore.getState().imageSettings.format).toBe('png')
  })
})

describe('exportStore — image tab switching', () => {
  beforeEach(() => {
    useExportStore.getState().reset()
    useExportStore.getState().registerCaptureFunction(null)
    useExportStore.getState().registerImageCaptureFunction(null)
  })

  it('setActiveExportTab switches to image tab', () => {
    useExportStore.getState().setActiveExportTab('image')
    expect(useExportStore.getState().activeExportTab).toBe('image')
  })

  it('setActiveExportTab switches back to video tab', () => {
    useExportStore.getState().setActiveExportTab('image')
    useExportStore.getState().setActiveExportTab('video')
    expect(useExportStore.getState().activeExportTab).toBe('video')
  })
})

describe('exportStore — image settings', () => {
  beforeEach(() => {
    useExportStore.getState().reset()
    useExportStore.getState().registerCaptureFunction(null)
    useExportStore.getState().registerImageCaptureFunction(null)
  })

  it('setImageFormat updates the image format', () => {
    useExportStore.getState().setImageFormat('webp')
    expect(useExportStore.getState().imageSettings.format).toBe('webp')
  })

  it('setImageFormat to jpg forces transparentBackground to false', () => {
    // Enable transparency first
    useExportStore.getState().setImageFormat('png')
    useExportStore.getState().setImageTransparentBackground(true)
    // Switch to JPEG
    useExportStore.getState().setImageFormat('jpg')
    expect(useExportStore.getState().imageSettings.transparentBackground).toBe(false)
  })

  it('setImageQuality updates the image quality', () => {
    useExportStore.getState().setImageQuality('4k')
    expect(useExportStore.getState().imageSettings.quality).toBe('4k')
  })

  it('setImageTransparentBackground toggles transparency', () => {
    useExportStore.getState().setImageTransparentBackground(true)
    expect(useExportStore.getState().imageSettings.transparentBackground).toBe(true)
  })

  it('setImageTransparentBackground is blocked for jpg', () => {
    useExportStore.getState().setImageFormat('jpg')
    useExportStore.getState().setImageTransparentBackground(true)
    expect(useExportStore.getState().imageSettings.transparentBackground).toBe(false)
  })
})

describe('exportStore — image capture registration', () => {
  beforeEach(() => {
    useExportStore.getState().reset()
    useExportStore.getState().registerCaptureFunction(null)
    useExportStore.getState().registerImageCaptureFunction(null)
  })

  it('imageCaptureRegistered is false by default', () => {
    expect(useExportStore.getState().imageCaptureRegistered).toBe(false)
  })

  it('imageCaptureRegistered becomes true when a function is registered', () => {
    useExportStore.getState().registerImageCaptureFunction(vi.fn().mockResolvedValue(new Blob()))
    expect(useExportStore.getState().imageCaptureRegistered).toBe(true)
  })

  it('imageCaptureRegistered becomes false when null is registered', () => {
    useExportStore.getState().registerImageCaptureFunction(vi.fn().mockResolvedValue(new Blob()))
    useExportStore.getState().registerImageCaptureFunction(null)
    expect(useExportStore.getState().imageCaptureRegistered).toBe(false)
  })
})

describe('exportStore — startImageExport', () => {
  const imageSettings: ImageExportSettings = {
    format: 'png',
    quality: '1080p',
    transparentBackground: false,
  }

  beforeEach(() => {
    useExportStore.getState().reset()
    useExportStore.getState().registerCaptureFunction(null)
    useExportStore.getState().registerImageCaptureFunction(null)
  })

  it('transitions to capturing immediately after startImageExport is called', async () => {
    const mockBlob = new Blob([''], { type: 'image/png' })
    useExportStore.getState().registerImageCaptureFunction(vi.fn().mockResolvedValue(mockBlob))

    const promise = useExportStore.getState().startImageExport()
    expect(useExportStore.getState().imageExportState).toBe('capturing')

    await promise
  })

  it('transitions to done after successful image capture', async () => {
    const mockBlob = new Blob([''], { type: 'image/png' })
    useExportStore.getState().registerImageCaptureFunction(vi.fn().mockResolvedValue(mockBlob))

    await useExportStore.getState().startImageExport()

    expect(useExportStore.getState().imageExportState).toBe('done')
  })

  it('transitions to error when image capture throws', async () => {
    useExportStore.getState().registerImageCaptureFunction(
      vi.fn().mockRejectedValue(new Error('Canvas failure'))
    )

    await useExportStore.getState().startImageExport()

    expect(useExportStore.getState().imageExportState).toBe('error')
    expect(useExportStore.getState().imageError).toBe('Canvas failure')
  })

  it('transitions to error when no image capture function is registered', async () => {
    await useExportStore.getState().startImageExport()

    expect(useExportStore.getState().imageExportState).toBe('error')
    expect(useExportStore.getState().imageError).toContain('No image capture function registered')
  })

  it('calls the image capture function with current imageSettings', async () => {
    const mockCapture = vi.fn().mockResolvedValue(new Blob())
    useExportStore.getState().registerImageCaptureFunction(mockCapture)
    useExportStore.getState().setImageFormat('webp')

    await useExportStore.getState().startImageExport()

    expect(mockCapture).toHaveBeenCalledWith(
      expect.objectContaining({ format: 'webp' })
    )
  })

  it('double-start guard: ignores startImageExport when already capturing', async () => {
    let resolveCapture!: (b: Blob) => void
    const blockingCapture = vi.fn().mockReturnValue(
      new Promise<Blob>((r) => { resolveCapture = r })
    )
    useExportStore.getState().registerImageCaptureFunction(blockingCapture)

    const first = useExportStore.getState().startImageExport()
    await useExportStore.getState().startImageExport()
    expect(blockingCapture).toHaveBeenCalledTimes(1)

    resolveCapture(new Blob())
    await first
  })

  it('dismissImageExport resets to idle from done', async () => {
    useExportStore.getState().registerImageCaptureFunction(vi.fn().mockResolvedValue(new Blob()))
    await useExportStore.getState().startImageExport()
    expect(useExportStore.getState().imageExportState).toBe('done')

    useExportStore.getState().dismissImageExport()
    expect(useExportStore.getState().imageExportState).toBe('idle')
  })

  it('dismissImageExport resets to idle from error', async () => {
    useExportStore.getState().registerImageCaptureFunction(vi.fn().mockRejectedValue(new Error()))
    await useExportStore.getState().startImageExport()
    expect(useExportStore.getState().imageExportState).toBe('error')

    useExportStore.getState().dismissImageExport()
    expect(useExportStore.getState().imageExportState).toBe('idle')
    expect(useExportStore.getState().imageError).toBeNull()
  })

  void imageSettings // used by eslint
})

describe('exportStore — reset', () => {
  it('reset returns everything to initial state', async () => {
    const mockCapture = vi.fn().mockResolvedValue(undefined)
    useExportStore.getState().registerCaptureFunction(mockCapture)
    useExportStore.getState().setFormat('webm')
    await useExportStore.getState().startExport(DEFAULT_SETTINGS)

    useExportStore.getState().reset()

    const state = useExportStore.getState()
    expect(state.exportState).toBe('idle')
    expect(state.progress).toBeNull()
    expect(state.error).toBeNull()
    expect(state.settings.format).toBe('mp4')
  })
})
