/**
 * Encoder factory.
 *
 * Returns a FrameEncoder appropriate for the requested format:
 * - mp4, webm, hevc-alpha → WebCodecs encoder (native browser API)
 * - prores-4444           → FFmpeg WASM encoder
 */

import type { ExportSettings } from '@/types/export'
import type { FrameEncoder } from './frameCapture'
import { createWebCodecsEncoder } from './encoders/webcodecs'
import { createFfmpegEncoder } from './encoders/ffmpeg'

export type { FrameEncoder }

export async function createEncoder(
  settings: ExportSettings,
  width: number,
  height: number,
  signal?: AbortSignal
): Promise<FrameEncoder> {
  if (settings.format === 'prores-4444') {
    return createFfmpegEncoder(settings, width, height, signal)
  }
  return createWebCodecsEncoder(settings, width, height)
}

export { checkHevcSupport } from './encoders/webcodecs'
export { computeExportDimensions, computeExportDimensionsFromRatio, getFrameCount, getFrameTimestamps } from './resolutionUtils'
export { runCaptureLoop } from './frameCapture'
export { captureImageFrame } from './imageCapture'
