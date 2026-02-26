/**
 * Coordinate Conversion Utilities
 * Converts between normalized UI coordinates (0-1) and Three.js world coordinates.
 * Supports both horizontal and vertical card orientations.
 */

import type { ElementPosition, ElementSize, ElementFace, CardOrientation } from '@/types'

// Card dimensions in mm (ISO 7810)
const CARD_LONG_MM = 85.6
const CARD_SHORT_MM = 53.98

// Convert mm to world units (1 unit = 10mm)
const CARD_LONG_WORLD = CARD_LONG_MM / 10 // 8.56 units
const CARD_SHORT_WORLD = CARD_SHORT_MM / 10 // 5.398 units

// Offset to prevent z-fighting with card surface
const Z_OFFSET = 0.005

export interface WorldPosition {
  x: number
  y: number
  z: number
  width: number
  height: number
}

export interface NormalizedResult {
  x: number
  y: number
  width: number
  height: number
}

/**
 * Get card world dimensions based on orientation.
 * Horizontal: width=long, height=short (landscape)
 * Vertical:   width=short, height=long (portrait)
 */
function getOrientedDimensions(orientation: CardOrientation) {
  return orientation === 'horizontal'
    ? { width: CARD_LONG_WORLD, height: CARD_SHORT_WORLD }
    : { width: CARD_SHORT_WORLD, height: CARD_LONG_WORLD }
}

/**
 * Convert normalized coordinates (0-1) to Three.js world coordinates
 *
 * Coordinate systems:
 * - Normalized: (0,0) = top-left, (1,1) = bottom-right
 *   position = top-left corner of element (CSS-style)
 * - World: (0,0,0) = card center, +X right, +Y up, +Z toward viewer
 *   mesh position = center of element
 *
 * @param position - Top-left corner in normalized coords (0-1)
 * @param size - Element size in normalized coords (0-1)
 * @param thickness - Card thickness in world units (from cardStore)
 * @param face - Which face ('front' or 'back')
 * @param orientation - Card orientation ('horizontal' or 'vertical')
 */
export function normalizedToWorld(
  position: ElementPosition,
  size: ElementSize,
  thickness: number,
  face: ElementFace,
  orientation: CardOrientation = 'horizontal'
): WorldPosition {
  const card = getOrientedDimensions(orientation)

  // Calculate element center (position is top-left, Three.js needs center)
  const centerX = position.x + size.width / 2
  const centerY = position.y + size.height / 2

  // Convert to world coords (center at 0.5, 0.5)
  // Back-face elements are mirrored on X axis (viewed from behind the card)
  const rawX = (centerX - 0.5) * card.width
  const worldX = face === 'back' ? -rawX : rawX
  const worldY = (0.5 - centerY) * card.height // Flip Y

  // Z position: thickness is already in world units (from cardStore)
  const worldZ =
    face === 'front' ? thickness / 2 + Z_OFFSET : -(thickness / 2 + Z_OFFSET)

  // Convert size to world units
  const worldWidth = size.width * card.width
  const worldHeight = size.height * card.height

  return {
    x: worldX,
    y: worldY,
    z: worldZ,
    width: worldWidth,
    height: worldHeight,
  }
}

/**
 * Convert Three.js world coordinates back to normalized coordinates (0-1)
 */
export function worldToNormalized(
  position: { x: number; y: number },
  size: { width: number; height: number },
  orientation: CardOrientation = 'horizontal',
  face: ElementFace = 'front'
): NormalizedResult {
  const card = getOrientedDimensions(orientation)

  // Back-face world X is mirrored; undo the mirror to get normalized X
  const effectiveX = face === 'back' ? -position.x : position.x
  const normalizedX = effectiveX / card.width + 0.5
  const normalizedY = 0.5 - position.y / card.height

  const normalizedWidth = size.width / card.width
  const normalizedHeight = size.height / card.height

  return {
    x: normalizedX,
    y: normalizedY,
    width: normalizedWidth,
    height: normalizedHeight,
  }
}

/**
 * Convert font size in points to normalized height relative to card
 */
export function fontSizePtToNormalizedHeight(
  pt: number,
  orientation: CardOrientation = 'horizontal'
): number {
  const cardHeightMM = orientation === 'horizontal' ? CARD_SHORT_MM : CARD_LONG_MM
  const ptInMM = pt * 0.3528
  return ptInMM / cardHeightMM
}

/**
 * Convert normalized height back to font size in points
 */
export function normalizedHeightToFontSizePt(
  normalizedHeight: number,
  orientation: CardOrientation = 'horizontal'
): number {
  const cardHeightMM = orientation === 'horizontal' ? CARD_SHORT_MM : CARD_LONG_MM
  const mm = normalizedHeight * cardHeightMM
  return mm / 0.3528
}

/**
 * Get card dimensions in world units
 */
export function getCardDimensions(orientation: CardOrientation = 'horizontal') {
  const dims = getOrientedDimensions(orientation)
  return {
    width: dims.width,
    height: dims.height,
    widthMM: orientation === 'horizontal' ? CARD_LONG_MM : CARD_SHORT_MM,
    heightMM: orientation === 'horizontal' ? CARD_SHORT_MM : CARD_LONG_MM,
  }
}
