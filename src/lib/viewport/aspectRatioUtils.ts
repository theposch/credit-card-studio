import { ASPECT_RATIO_PRESETS } from '@/constants/aspectRatios'
import type { AspectRatioId, AspectRatioPreset } from '@/constants/aspectRatios'

/**
 * Look up an aspect ratio preset by its id.
 * Throws if the id is not found (indicates a programming error).
 */
export function getPresetById(id: AspectRatioId): AspectRatioPreset {
  const preset = ASPECT_RATIO_PRESETS.find((p) => p.id === id)
  if (!preset) {
    throw new Error(`Unknown aspect ratio id: ${id}`)
  }
  return preset
}

/**
 * Returns the CSS `aspect-ratio` value string for a given id.
 * e.g. '16:9' → '16/9'
 */
export function getAspectRatioCssValue(id: AspectRatioId): string {
  return getPresetById(id).cssValue
}

/**
 * Returns the numeric ratio (width / height) for a given id.
 * e.g. '16:9' → 1.777...
 */
export function getAspectRatioRatio(id: AspectRatioId): number {
  const preset = getPresetById(id)
  return preset.w / preset.h
}

/**
 * Compute the largest rectangle that fits inside (containerW × containerH)
 * while maintaining the given ratio — equivalent to CSS `object-fit: contain`
 * for arbitrary DOM elements.
 *
 * Accepts a pre-computed numeric ratio so the caller controls how the ratio
 * is sourced; this function is a pure math operation with no preset lookup.
 */
export function computeLetterboxSize(
  containerW: number,
  containerH: number,
  ratio: number
): { width: number; height: number } {
  if (containerW <= 0 || containerH <= 0) return { width: 0, height: 0 }

  if (containerW / containerH > ratio) {
    // Container wider than target → height fills, width inset (pillarbox)
    return { width: Math.round(containerH * ratio), height: containerH }
  } else {
    // Container taller/equal → width fills, height inset (letterbox)
    return { width: containerW, height: Math.round(containerW / ratio) }
  }
}
