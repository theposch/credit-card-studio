import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useExportStore } from '@/stores/exportStore'
import { useKeyframeStore } from '@/stores/keyframeStore'
import { createEncoder, computeExportDimensions, runCaptureLoop, captureImageFrame } from '@/lib/export'
import { useViewportStore } from '@/stores/viewportStore'
import type { ExportSettings, ImageExportSettings } from '@/types/export'

interface ExportCaptureControllerProps {
  cardGroupRef: React.RefObject<THREE.Group>
}

/**
 * ExportCaptureController
 *
 * Rendered inside <Canvas>. Registers both a video CaptureFunction and an
 * ImageCaptureFunction with the exportStore on mount, and deregisters them
 * on unmount.
 *
 * This component renders null — it exists only for its side effects.
 */
export function ExportCaptureController({ cardGroupRef }: ExportCaptureControllerProps) {
  const { gl, scene, camera, controls } = useThree()

  useEffect(() => {
    // ------------------------------------------------------------------
    // Video capture function
    // ------------------------------------------------------------------
    const captureFunction = async (
      settings: ExportSettings,
      onProgress: (currentFrame: number, totalFrames: number) => void,
      onEncodingStart: () => void,
      signal: AbortSignal
    ): Promise<Blob> => {
      const aspectRatioId = useViewportStore.getState().aspectRatioId
      const { width: exportWidth, height: exportHeight } = computeExportDimensions(
        settings.quality,
        aspectRatioId
      )

      const durationSeconds = useKeyframeStore.getState().getDuration()
      const encoder = await createEncoder(settings, exportWidth, exportHeight, signal)

      try {
        await runCaptureLoop({
          renderer: gl,
          scene,
          camera,
          controls: controls as unknown as { enabled: boolean },
          cardGroupRef,
          encoder,
          settings,
          durationSeconds,
          exportWidth,
          exportHeight,
          getSnapshotAtTime: (t: number) => useKeyframeStore.getState().getSnapshotAtTime(t),
          onProgress,
          signal,
        })

        onEncodingStart()
        return await encoder.finalize()
      } finally {
        encoder.close()
      }
    }

    // ------------------------------------------------------------------
    // Image capture function
    // ------------------------------------------------------------------
    const imageCaptureFunction = async (settings: ImageExportSettings): Promise<Blob> => {
      const aspectRatioId = useViewportStore.getState().aspectRatioId
      return captureImageFrame(gl, scene, camera, settings, aspectRatioId)
    }

    useExportStore.getState().registerCaptureFunction(captureFunction)
    useExportStore.getState().registerImageCaptureFunction(imageCaptureFunction)

    return () => {
      useExportStore.getState().registerCaptureFunction(null)
      useExportStore.getState().registerImageCaptureFunction(null)
    }
  }, [gl, scene, camera, controls, cardGroupRef])

  return null
}
