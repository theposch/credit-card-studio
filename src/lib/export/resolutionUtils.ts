import { ASPECT_RATIO_PRESETS } from '@/constants/aspectRatios'
import type { AspectRatioId } from '@/constants/aspectRatios'
import { computeLetterboxSize } from '@/lib/viewport/aspectRatioUtils'
import type { ExportQuality, ExportDimensions, ExportFps } from '@/types/export'
import { QUALITY_REFERENCE_BOXES } from '@/types/export'

/**
 * Snap a value up to the nearest even integer.
 * WebCodecs VideoEncoder requires even width and height for most codecs
 * (H.264, VP9, HEVC). Rounding up rather than down avoids
 * accidentally producing zero when the input is 1.
 */
function toEven(n: number): number {
  const rounded = Math.round(n)
  return rounded % 2 === 0 ? rounded : rounded + 1
}

/**
 * Compute export pixel dimensions from a quality tier and a numeric aspect ratio.
 *
 * The reference bounding box for the quality tier is used as the container,
 * and computeLetterboxSize fits the ratio inside it — identical to the
 * viewport letterbox calculation. Both dimensions are snapped to even integers.
 */
export function computeExportDimensionsFromRatio(
  quality: ExportQuality,
  ratio: number
): ExportDimensions {
  const { refW, refH } = QUALITY_REFERENCE_BOXES[quality]
  const { width, height } = computeLetterboxSize(refW, refH, ratio)
  return { width: toEven(width), height: toEven(height) }
}

/**
 * Compute export pixel dimensions from a quality tier and an AspectRatioId.
 * Looks up the preset w/h to derive the numeric ratio.
 */
export function computeExportDimensions(
  quality: ExportQuality,
  aspectRatioId: AspectRatioId | string
): ExportDimensions {
  const preset = ASPECT_RATIO_PRESETS.find((p) => p.id === aspectRatioId)
  if (!preset) {
    throw new Error(`Unknown aspect ratio id: "${aspectRatioId}"`)
  }
  return computeExportDimensionsFromRatio(quality, preset.w / preset.h)
}

/**
 * Compute the total number of frames for a given duration and frame rate.
 * Returns an integer — fractional frames are rounded to nearest.
 */
export function getFrameCount(durationSeconds: number, fps: ExportFps): number {
  return Math.round(durationSeconds * fps)
}

/**
 * Compute evenly-spaced frame timestamps (in seconds) across the animation
 * duration. The returned array has exactly getFrameCount(duration, fps) entries.
 * The first entry is always 0; the last is duration - 1/fps (not inclusive of
 * the endpoint) to match standard video frame timing.
 */
export function getFrameTimestamps(durationSeconds: number, fps: ExportFps): number[] {
  const count = getFrameCount(durationSeconds, fps)
  if (count <= 0) return []
  const step = 1 / fps
  return Array.from({ length: count }, (_, i) => i * step)
}
