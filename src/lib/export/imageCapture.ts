/**
 * Image Capture
 *
 * Single-frame capture from a Three.js renderer to a Blob.
 * Zero React imports — pure Three.js + DOM, testable in isolation.
 *
 * Handles:
 * - Temporary renderer resize to the requested export resolution
 * - Optional transparent background (disabled for opaque-only formats like JPEG)
 * - Full state restore in a try/finally block (background, clear color, size)
 */
import * as THREE from 'three'
import type { ImageFormat, ImageExportSettings } from '@/types/export'
import { IMAGE_OPAQUE_FORMATS } from '@/types/export'
import { computeExportDimensions } from './resolutionUtils'
import type { AspectRatioId } from '@/constants/aspectRatios'

/**
 * Captures a single rendered frame from the given renderer/scene/camera.
 *
 * @param renderer   - The active WebGLRenderer (must have preserveDrawingBuffer: true)
 * @param scene      - The Three.js Scene
 * @param camera     - The active Camera
 * @param settings   - Image format, quality tier, and transparency flag
 * @param aspectRatioId - Active aspect ratio preset id (used to compute pixel dimensions)
 * @returns          Promise resolving to the captured image as a Blob
 */
export async function captureImageFrame(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  settings: ImageExportSettings,
  aspectRatioId: AspectRatioId | string
): Promise<Blob> {
  const { width, height } = computeExportDimensions(settings.quality, aspectRatioId)

  // Snapshot current renderer/scene state for later restore
  const originalWidth = renderer.domElement.width
  const originalHeight = renderer.domElement.height
  const originalBackground = scene.background
  const originalEnvironment = scene.environment
  const originalClearColor = new THREE.Color()
  renderer.getClearColor(originalClearColor)
  const originalClearAlpha = renderer.getClearAlpha()

  // JPEG cannot encode alpha — guard against misconfigured settings
  const shouldTransparent =
    settings.transparentBackground && !IMAGE_OPAQUE_FORMATS.has(settings.format)

  renderer.setSize(width, height, false)

  if (shouldTransparent) {
    scene.background = null
    scene.environment = null
    renderer.setClearColor(0x000000, 0)
  }

  try {
    renderer.render(scene, camera)
    return await canvasToBlob(renderer.domElement, settings.format)
  } finally {
    if (shouldTransparent) {
      scene.background = originalBackground
      scene.environment = originalEnvironment
      renderer.setClearColor(originalClearColor, originalClearAlpha)
    }
    renderer.setSize(originalWidth, originalHeight, false)
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function canvasToBlob(canvas: HTMLCanvasElement, format: ImageFormat): Promise<Blob> {
  const mimeType = getMimeType(format)
  // PNG uses lossless compression — quality arg is ignored/undefined
  const quality = format === 'png' ? undefined : 0.95
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob)
        } else {
          reject(new Error(`Canvas.toBlob returned null for format "${format}"`))
        }
      },
      mimeType,
      quality
    )
  })
}

function getMimeType(format: ImageFormat): string {
  switch (format) {
    case 'png':  return 'image/png'
    case 'jpg':  return 'image/jpeg'
    case 'webp': return 'image/webp'
  }
}
