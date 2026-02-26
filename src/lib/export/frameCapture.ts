import * as THREE from 'three'
import type { ExportSettings } from '@/types/export'
import { getFrameTimestamps } from './resolutionUtils'
import { sphericalToCartesian } from '@/lib/animation/spherical'
import type { ViewportSnapshot } from '@/types/animation'

/** A ref-compatible object holding a THREE.Group — matches React.RefObject<THREE.Group> structurally. */
type GroupRef = { current: THREE.Group | null }

/**
 * Encoder interface — implemented by both the WebCodecs and FFmpeg encoders.
 * The capture loop does not know which encoder is in use.
 */
export interface FrameEncoder {
  /** Feed one ImageBitmap frame. The bitmap must be closed by the caller
   *  immediately after this resolves to prevent memory accumulation. */
  addFrame(bitmap: ImageBitmap): Promise<void>
  /** Flush all pending data and return the final encoded file as a Blob. */
  finalize(): Promise<Blob>
  /** Release resources. Always call in finally, even after errors. */
  close(): void
}

/** Parameters for runCaptureLoop. */
export interface CaptureLoopParams {
  renderer: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.Camera
  /** OrbitControls or equivalent — only requires `enabled` property. */
  controls: { enabled: boolean }
  cardGroupRef: GroupRef
  encoder: FrameEncoder
  settings: ExportSettings
  durationSeconds: number
  exportWidth: number
  exportHeight: number
  /** Provided by keyframeStore.getState().getSnapshotAtTime */
  getSnapshotAtTime: (t: number) => ViewportSnapshot | null
  onProgress: (currentFrame: number, totalFrames: number) => void
  signal: AbortSignal
}

/**
 * Apply a ViewportSnapshot to the Three.js camera and card group.
 * Mirrors the logic in AnimationPlayback.tsx.
 */
function applySnapshot(
  snapshot: ViewportSnapshot,
  camera: THREE.Camera,
  cardGroupRef: GroupRef
): void {
  const { cameraPosition, cameraTarget, cameraFov } = sphericalToCartesian(snapshot)

  camera.position.set(cameraPosition[0], cameraPosition[1], cameraPosition[2])

  if ('fov' in camera) {
    const perspCamera = camera as THREE.PerspectiveCamera
    perspCamera.fov = cameraFov
    perspCamera.updateProjectionMatrix()
  }

  camera.lookAt(cameraTarget[0], cameraTarget[1], cameraTarget[2])

  if (cardGroupRef.current) {
    cardGroupRef.current.rotation.set(
      snapshot.cardRotation[0],
      snapshot.cardRotation[1],
      snapshot.cardRotation[2]
    )
    const pos = snapshot.cardPosition ?? [0, 0, 0]
    cardGroupRef.current.position.set(pos[0], pos[1], pos[2])
  }
}

/**
 * runCaptureLoop
 *
 * Drives the frame-by-frame export capture. This is a pure async function
 * that accepts the Three.js renderer, scene, camera, and encoder. It is
 * called by ExportCaptureController which supplies those objects via useThree().
 *
 * Streaming invariant: each ImageBitmap is passed to the encoder then closed
 * immediately. No frame buffer is ever accumulated.
 *
 * Cleanup invariant: renderer size, scene background, and OrbitControls are
 * restored in a finally block — even on error or cancellation.
 *
 * Throws DOMException('AbortError') when signal is aborted.
 */
export async function runCaptureLoop(params: CaptureLoopParams): Promise<void> {
  const {
    renderer,
    scene,
    camera,
    controls,
    cardGroupRef,
    encoder,
    settings,
    durationSeconds,
    exportWidth,
    exportHeight,
    getSnapshotAtTime,
    onProgress,
    signal,
  } = params

  // Snapshot original renderer dimensions for cleanup
  const originalWidth = renderer.domElement.width
  const originalHeight = renderer.domElement.height

  // Snapshot original scene background for cleanup
  const originalBackground = scene.background

  // Snapshot original clear color/alpha for cleanup
  const originalClearColor = renderer.getClearColor(new THREE.Color())
  const originalClearAlpha = renderer.getClearAlpha()

  // Disable orbit controls so user interaction cannot corrupt the capture
  controls.enabled = false

  // Resize renderer to export resolution
  renderer.setSize(exportWidth, exportHeight, false)

  // Configure for transparent background if requested
  if (settings.transparentBackground) {
    scene.background = null
    renderer.setClearColor(0x000000, 0)
  }

  const timestamps = getFrameTimestamps(durationSeconds, settings.fps)
  const totalFrames = timestamps.length

  try {
    for (let i = 0; i < timestamps.length; i++) {
      // Cancellation check at the top of each iteration (plan invariant)
      if (signal.aborted) {
        throw new DOMException('Export cancelled', 'AbortError')
      }

      const t = timestamps[i]
      if (t === undefined) break

      // Apply animation snapshot for this frame
      const snapshot = getSnapshotAtTime(t)
      if (snapshot) {
        applySnapshot(snapshot, camera, cardGroupRef)
      }

      // Synchronous render to the (resized) canvas
      renderer.render(scene, camera)

      // GPU readback — createImageBitmap is async but does not buffer frames
      const bitmap = await createImageBitmap(renderer.domElement)

      // Stream to encoder immediately; do not accumulate
      await encoder.addFrame(bitmap)
      bitmap.close()

      onProgress(i + 1, totalFrames)
    }
  } finally {
    // Restore everything — runs even on error, cancel, or clean completion
    if (settings.transparentBackground) {
      scene.background = originalBackground
      renderer.setClearColor(originalClearColor, originalClearAlpha)
    }

    renderer.setSize(originalWidth, originalHeight, false)
    controls.enabled = true
  }
}
