/**
 * imageCapture tests
 *
 * Tests for captureImageFrame. All Three.js objects are hand-mocked to keep
 * the test in a Node/jsdom environment (no WebGL context required).
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import * as THREE from 'three'
import { captureImageFrame } from './imageCapture'
import type { ImageExportSettings } from '@/types/export'

// ---------------------------------------------------------------------------
// Mock computeExportDimensions so we don't depend on aspectRatio presets
// ---------------------------------------------------------------------------
vi.mock('./resolutionUtils', () => ({
  computeExportDimensions: vi.fn().mockReturnValue({ width: 1920, height: 1080 }),
}))

// ---------------------------------------------------------------------------
// Three.js mock helpers
// ---------------------------------------------------------------------------

function makeCanvas(width = 100, height = 100): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  // Default toBlob succeeds with a non-null blob
  canvas.toBlob = vi.fn((cb) => {
    cb(new Blob([''], { type: 'image/png' }))
  })
  return canvas
}

function makeRenderer(canvas: HTMLCanvasElement): THREE.WebGLRenderer {
  const renderer = {
    domElement: canvas,
    setSize: vi.fn(),
    render: vi.fn(),
    getClearColor: vi.fn((out: THREE.Color) => out.setHex(0x000000)),
    getClearAlpha: vi.fn(() => 1),
    setClearColor: vi.fn(),
  } as unknown as THREE.WebGLRenderer
  return renderer
}

function makeScene(background: THREE.Color | null = null): THREE.Scene {
  const scene = {
    background,
    environment: null,
  } as unknown as THREE.Scene
  return scene
}

function makeCamera(): THREE.Camera {
  return new THREE.PerspectiveCamera()
}

// ---------------------------------------------------------------------------
// Settings helpers
// ---------------------------------------------------------------------------

const pngSettings: ImageExportSettings = {
  format: 'png',
  quality: '1080p',
  transparentBackground: false,
}

const pngTransparentSettings: ImageExportSettings = {
  format: 'png',
  quality: '1080p',
  transparentBackground: true,
}

const webpTransparentSettings: ImageExportSettings = {
  format: 'webp',
  quality: '1080p',
  transparentBackground: true,
}

const jpgTransparentSettings: ImageExportSettings = {
  format: 'jpg',
  quality: '1080p',
  transparentBackground: true, // should be ignored — JPEG has no alpha
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('captureImageFrame', () => {
  let canvas: HTMLCanvasElement
  let renderer: THREE.WebGLRenderer
  let scene: THREE.Scene
  let camera: THREE.Camera

  beforeEach(() => {
    canvas = makeCanvas(100, 100)
    renderer = makeRenderer(canvas)
    scene = makeScene(new THREE.Color(0xffffff))
    camera = makeCamera()
  })

  it('returns a Blob from the canvas', async () => {
    const blob = await captureImageFrame(renderer, scene, camera, pngSettings, '16:9')
    expect(blob).toBeInstanceOf(Blob)
  })

  it('resizes renderer to export dimensions', async () => {
    await captureImageFrame(renderer, scene, camera, pngSettings, '16:9')
    expect(renderer.setSize).toHaveBeenCalledWith(1920, 1080, false)
  })

  it('restores original renderer dimensions after capture', async () => {
    await captureImageFrame(renderer, scene, camera, pngSettings, '16:9')
    // Second setSize call must restore the original canvas dimensions (100×100)
    const calls = (renderer.setSize as ReturnType<typeof vi.fn>).mock.calls
    expect(calls).toHaveLength(2)
    expect(calls[1]).toEqual([100, 100, false])
  })

  it('calls renderer.render with the scene and camera', async () => {
    await captureImageFrame(renderer, scene, camera, pngSettings, '16:9')
    expect(renderer.render).toHaveBeenCalledWith(scene, camera)
  })

  it('does NOT null scene.background when transparentBackground is false', async () => {
    const originalBg = scene.background
    await captureImageFrame(renderer, scene, camera, pngSettings, '16:9')
    expect(scene.background).toBe(originalBg)
  })

  it('nulls scene.background during capture when transparentBackground is true', async () => {
    let bgDuringCapture: unknown = 'not-checked'
    ;(renderer.render as ReturnType<typeof vi.fn>).mockImplementation(() => {
      bgDuringCapture = scene.background
    })
    await captureImageFrame(renderer, scene, camera, pngTransparentSettings, '16:9')
    expect(bgDuringCapture).toBeNull()
  })

  it('restores scene.background after transparent capture', async () => {
    const originalBg = scene.background
    await captureImageFrame(renderer, scene, camera, pngTransparentSettings, '16:9')
    expect(scene.background).toBe(originalBg)
  })

  it('sets clear alpha to 0 for transparent PNG', async () => {
    await captureImageFrame(renderer, scene, camera, pngTransparentSettings, '16:9')
    expect(renderer.setClearColor).toHaveBeenCalledWith(0x000000, 0)
  })

  it('sets clear alpha to 0 for transparent WebP', async () => {
    await captureImageFrame(renderer, scene, camera, webpTransparentSettings, '16:9')
    expect(renderer.setClearColor).toHaveBeenCalledWith(0x000000, 0)
  })

  it('does NOT enable transparency for JPEG (opaque-only format)', async () => {
    await captureImageFrame(renderer, scene, camera, jpgTransparentSettings, '16:9')
    // setClearColor should NOT have been called (background stays opaque)
    expect(renderer.setClearColor).not.toHaveBeenCalledWith(0x000000, 0)
  })

  it('scene.background is NOT nulled for JPEG even with transparentBackground: true', async () => {
    const originalBg = scene.background
    await captureImageFrame(renderer, scene, camera, jpgTransparentSettings, '16:9')
    expect(scene.background).toBe(originalBg)
  })

  it('calls canvas.toBlob with image/png MIME type for PNG', async () => {
    await captureImageFrame(renderer, scene, camera, pngSettings, '16:9')
    expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), 'image/png', undefined)
  })

  it('calls canvas.toBlob with image/jpeg MIME type and quality for JPEG', async () => {
    const jpgSettings: ImageExportSettings = { format: 'jpg', quality: '1080p', transparentBackground: false }
    await captureImageFrame(renderer, scene, camera, jpgSettings, '16:9')
    expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), 'image/jpeg', 0.95)
  })

  it('calls canvas.toBlob with image/webp MIME type and quality for WebP', async () => {
    const webpSettings: ImageExportSettings = { format: 'webp', quality: '1080p', transparentBackground: false }
    await captureImageFrame(renderer, scene, camera, webpSettings, '16:9')
    expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), 'image/webp', 0.95)
  })

  it('rejects when canvas.toBlob returns null', async () => {
    const mockedToBlob = canvas.toBlob as ReturnType<typeof vi.fn>
    mockedToBlob.mockImplementation((cb: (b: Blob | null) => void) => cb(null))
    await expect(
      captureImageFrame(renderer, scene, camera, pngSettings, '16:9')
    ).rejects.toThrow('Canvas.toBlob returned null')
  })

  it('restores state even when canvas.toBlob rejects', async () => {
    const mockedToBlob = canvas.toBlob as ReturnType<typeof vi.fn>
    mockedToBlob.mockImplementation((cb: (b: Blob | null) => void) => cb(null))
    await captureImageFrame(renderer, scene, camera, pngTransparentSettings, '16:9').catch(() => undefined)
    // Renderer size restored
    const calls = (renderer.setSize as ReturnType<typeof vi.fn>).mock.calls
    expect(calls[calls.length - 1]).toEqual([100, 100, false])
    // Background restored
    expect(scene.background).not.toBeNull()
  })
})
