import { describe, it, expect, vi, beforeEach } from 'vitest'
import { runCaptureLoop } from './frameCapture'
import type { ExportSettings, ExportFps } from '@/types/export'
import type { FrameEncoder, CaptureLoopParams } from './frameCapture'
import * as THREE from 'three'

// ---------------------------------------------------------------------------
// Minimal mock factory helpers
// ---------------------------------------------------------------------------

function makeMockRenderer(width = 1920, height = 1080) {
  return {
    domElement: { width, height } as HTMLCanvasElement,
    setSize: vi.fn(),
    render: vi.fn(),
    setClearColor: vi.fn(),
    getClearColor: vi.fn(() => new THREE.Color(0x000000)),
    getClearAlpha: vi.fn(() => 1),
  }
}

function makeMockScene() {
  return {
    background: new THREE.Color('#111111') as THREE.Color | THREE.Texture | null,
  }
}

function makeMockCamera(): THREE.PerspectiveCamera {
  return new THREE.PerspectiveCamera(60)
}

function makeMockControls() {
  return { enabled: true }
}

function makeMockCardGroup(): THREE.Group {
  return new THREE.Group()
}

function makeMockEncoder(): FrameEncoder {
  return {
    addFrame: vi.fn().mockResolvedValue(undefined),
    finalize: vi.fn().mockResolvedValue(new Blob(['mock'], { type: 'video/mp4' })),
    close: vi.fn(),
  }
}

function makeSettings(overrides: Partial<ExportSettings> = {}): ExportSettings {
  return {
    format: 'mp4',
    quality: '1080p',
    fps: 30,
    transparentBackground: false,
    ...overrides,
  }
}

// Minimal getSnapshotAtTime mock — returns a valid ViewportSnapshot
function makeGetSnapshot() {
  return vi.fn().mockReturnValue({
    orbitDistance: 10,
    orbitAzimuth: 0.5,
    orbitPolar: 1.0,
    orbitTarget: [0, 0, 0] as [number, number, number],
    cameraFov: 60,
    cardRotation: [0, 0, 0] as [number, number, number],
    cardPosition: [0, 0, 0] as [number, number, number],
  })
}

// ---------------------------------------------------------------------------
// createImageBitmap mock — jsdom does not implement it
// ---------------------------------------------------------------------------
vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue({
  width: 1920,
  height: 1080,
  close: vi.fn(),
}))

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('runCaptureLoop', () => {
  let renderer: ReturnType<typeof makeMockRenderer>
  let scene: ReturnType<typeof makeMockScene>
  let camera: THREE.PerspectiveCamera
  let controls: ReturnType<typeof makeMockControls>
  let cardGroup: THREE.Group
  let encoder: FrameEncoder
  let getSnapshotAtTime: ReturnType<typeof makeGetSnapshot>
  let onProgress: ReturnType<typeof vi.fn>
  let abortController: AbortController

  beforeEach(() => {
    renderer = makeMockRenderer()
    scene = makeMockScene()
    camera = makeMockCamera()
    controls = makeMockControls()
    cardGroup = makeMockCardGroup()
    encoder = makeMockEncoder()
    getSnapshotAtTime = makeGetSnapshot()
    onProgress = vi.fn()
    abortController = new AbortController()
  })

  function makeParams(overrides: Partial<CaptureLoopParams> = {}): CaptureLoopParams {
    return {
      renderer: renderer as unknown as THREE.WebGLRenderer,
      scene: scene as unknown as THREE.Scene,
      camera,
      controls: controls as unknown as { enabled: boolean },
      cardGroupRef: { current: cardGroup },
      encoder,
      settings: makeSettings(),
      durationSeconds: 1.0,
      exportWidth: 1920,
      exportHeight: 1080,
      getSnapshotAtTime,
      onProgress,
      signal: abortController.signal,
      ...overrides,
    }
  }

  describe('frame count', () => {
    it('calls renderer.render once per frame at 30fps for 1s duration', async () => {
      await runCaptureLoop(makeParams({ settings: makeSettings({ fps: 30 }), durationSeconds: 1.0 }))
      // 1.0s * 30fps = 30 frames
      expect(renderer.render).toHaveBeenCalledTimes(30)
    })

    it('calls encoder.addFrame once per frame', async () => {
      await runCaptureLoop(makeParams({ settings: makeSettings({ fps: 24 }), durationSeconds: 1.0 }))
      expect(encoder.addFrame).toHaveBeenCalledTimes(24)
    })

    it('calls onProgress for each frame', async () => {
      await runCaptureLoop(makeParams({ settings: makeSettings({ fps: 10 as ExportFps }), durationSeconds: 1.0 }))
      expect(onProgress).toHaveBeenCalledTimes(10)
    })

    it('zero-duration produces zero frames', async () => {
      await runCaptureLoop(makeParams({ durationSeconds: 0 }))
      expect(renderer.render).not.toHaveBeenCalled()
      expect(encoder.addFrame).not.toHaveBeenCalled()
    })
  })

  describe('renderer resize', () => {
    it('sets renderer to export dimensions before capture', async () => {
      await runCaptureLoop(makeParams({ exportWidth: 3840, exportHeight: 2160 }))
      expect(renderer.setSize).toHaveBeenCalledWith(3840, 2160, false)
    })

    it('restores original renderer dimensions after capture', async () => {
      renderer = makeMockRenderer(800, 600) // initial display size
      await runCaptureLoop(makeParams({
        renderer: renderer as unknown as THREE.WebGLRenderer,
        exportWidth: 1920,
        exportHeight: 1080,
      }))
      // Last setSize call should restore original dimensions
      const calls = renderer.setSize.mock.calls
      const lastCall = calls[calls.length - 1]
      expect(lastCall).toEqual([800, 600, false])
    })

    it('restores original dimensions even if capture throws', async () => {
      renderer = makeMockRenderer(800, 600)
      encoder = { ...makeMockEncoder(), addFrame: vi.fn().mockRejectedValue(new Error('encoder fail')) }
      await expect(runCaptureLoop(makeParams({
        renderer: renderer as unknown as THREE.WebGLRenderer,
        encoder,
      }))).rejects.toThrow('encoder fail')

      const calls = renderer.setSize.mock.calls
      const lastCall = calls[calls.length - 1]
      expect(lastCall).toEqual([800, 600, false])
    })
  })

  describe('transparent background', () => {
    it('sets scene.background to null when transparentBackground is true', async () => {
      await runCaptureLoop(makeParams({
        settings: makeSettings({ transparentBackground: true }),
      }))
      // scene.background must be null during the loop — captured via render call
      // We verify the renderer setClearColor was called with transparent alpha
      expect(renderer.setClearColor).toHaveBeenCalledWith(expect.anything(), 0)
    })

    it('restores scene.background after transparent capture', async () => {
      const originalBg = scene.background
      await runCaptureLoop(makeParams({
        scene: scene as unknown as THREE.Scene,
        settings: makeSettings({ transparentBackground: true }),
      }))
      expect(scene.background).toBe(originalBg)
    })

    it('does NOT null scene.background when transparentBackground is false', async () => {
      const originalBg = scene.background
      const setClearColorSpy = renderer.setClearColor

      await runCaptureLoop(makeParams({
        settings: makeSettings({ transparentBackground: false }),
      }))

      // Scene background should be restored (or never nulled)
      expect(scene.background).toBe(originalBg)
      // setClearColor should not have been called with alpha=0
      const calledWithTransparent = setClearColorSpy.mock.calls.some(
        (call) => call[1] === 0
      )
      expect(calledWithTransparent).toBe(false)
    })
  })

  describe('OrbitControls', () => {
    it('disables controls at the start of capture', async () => {
      let capturedDuringRender = true
      renderer.render = vi.fn().mockImplementation(() => {
        capturedDuringRender = controls.enabled
      })

      await runCaptureLoop(makeParams())
      expect(capturedDuringRender).toBe(false)
    })

    it('re-enables controls after capture completes', async () => {
      await runCaptureLoop(makeParams())
      expect(controls.enabled).toBe(true)
    })

    it('re-enables controls even if capture throws', async () => {
      encoder = { ...makeMockEncoder(), addFrame: vi.fn().mockRejectedValue(new Error('fail')) }
      await expect(runCaptureLoop(makeParams({ encoder }))).rejects.toThrow()
      expect(controls.enabled).toBe(true)
    })
  })

  describe('AbortSignal / cancellation', () => {
    it('stops capture when signal is aborted mid-loop', async () => {
      let callCount = 0
      renderer.render = vi.fn().mockImplementation(() => {
        callCount++
        if (callCount === 3) {
          abortController.abort()
        }
      })

      await expect(runCaptureLoop(makeParams({
        settings: makeSettings({ fps: 10 as ExportFps }),
        durationSeconds: 1.0,
      }))).rejects.toThrow()

      // Should have stopped near frame 3, not rendered all 10
      expect(renderer.render.mock.calls.length).toBeLessThan(10)
    })

    it('restores renderer size when aborted', async () => {
      renderer = makeMockRenderer(800, 600)
      abortController.abort() // abort immediately

      await expect(runCaptureLoop(makeParams({
        renderer: renderer as unknown as THREE.WebGLRenderer,
      }))).rejects.toThrow()

      const calls = renderer.setSize.mock.calls
      const lastCall = calls[calls.length - 1]
      expect(lastCall).toEqual([800, 600, false])
    })
  })

  describe('snapshot application', () => {
    it('calls getSnapshotAtTime for each frame timestamp', async () => {
      await runCaptureLoop(makeParams({
        settings: makeSettings({ fps: 5 as ExportFps }),
        durationSeconds: 1.0,
      }))
      expect(getSnapshotAtTime).toHaveBeenCalledTimes(5)
      // First call at t=0
      expect(getSnapshotAtTime).toHaveBeenNthCalledWith(1, 0)
    })
  })

  describe('streaming invariant', () => {
    it('addFrame is called immediately after render, not batched', async () => {
      const callOrder: string[] = []
      renderer.render = vi.fn().mockImplementation(() => callOrder.push('render'))
      encoder.addFrame = vi.fn().mockImplementation(() => {
        callOrder.push('addFrame')
        return Promise.resolve()
      })

      await runCaptureLoop(makeParams({ settings: makeSettings({ fps: 3 as ExportFps }), durationSeconds: 1.0 }))

      // Verify render and addFrame interleave (not all renders then all addFrames)
      expect(callOrder).toEqual([
        'render', 'addFrame',
        'render', 'addFrame',
        'render', 'addFrame',
      ])
    })
  })
})
