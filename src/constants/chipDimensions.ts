import type { CardOrientation } from '@/types'

/**
 * EMV Chip Dimensions and Positioning
 * 
 * Visual dimensions based on actual credit card measurements:
 * - Chip size: 11.234mm × 8.377mm (0.4423" × 0.3298" from reference card)
 * - Position from left edge (C1): 10.25mm (ISO/IEC 7816)
 * - Position from top edge: 19.23mm (ISO/IEC 7816)
 * 
 * Note: Visual chip dimensions differ from ISO/IEC 7816 standard (8.62mm × 9.23mm)
 * These measurements match real-world credit card appearance.
 */

/** EMV chip dimensions in millimeters (visual representation on card) */
export const EMV_CHIP_MM = {
  /** Chip width in millimeters (0.4423 inches from reference card) */
  WIDTH: 11.234,
  
  /** Chip height in millimeters (0.3298 inches from reference card) */
  HEIGHT: 8.377,
  
  /** Distance from left edge of card to chip in millimeters */
  FROM_LEFT: 10.25,
  
  /** Distance from top edge of card to chip in millimeters */
  FROM_TOP: 19.23,
  
  /** Chip elevation above card surface in millimeters */
  ELEVATION: 0.05,
  
  /** Corner radius for rounded edges in millimeters */
  CORNER_RADIUS: 0.5,
} as const

/** EMV chip dimensions in Three.js units (1 unit = 10mm) */
export const EMV_CHIP = {
  /** Chip width in Three.js units */
  WIDTH: EMV_CHIP_MM.WIDTH / 10,
  
  /** Chip height in Three.js units */
  HEIGHT: EMV_CHIP_MM.HEIGHT / 10,
  
  /** Distance from left edge of card to chip in Three.js units */
  FROM_LEFT: EMV_CHIP_MM.FROM_LEFT / 10,
  
  /** Distance from top edge of card to chip in Three.js units */
  FROM_TOP: EMV_CHIP_MM.FROM_TOP / 10,
  
  /** Chip elevation above card surface in Three.js units */
  ELEVATION: EMV_CHIP_MM.ELEVATION / 10,
  
  /** Corner radius for rounded edges in Three.js units */
  CORNER_RADIUS: EMV_CHIP_MM.CORNER_RADIUS / 10,
  
  /** Chip thickness/depth in Three.js units */
  DEPTH: 0.002,
} as const

/**
 * Calculate chip position relative to card center
 * 
 * The chip position is calculated from the horizontal card layout, then transformed
 * for vertical orientation. This ensures the chip stays in the same physical location
 * when the card rotates 90 degrees.
 * 
 * @param orientation - Card orientation ('horizontal' or 'vertical')
 * @param longSide - Card's long side dimension in Three.js units (85.6mm = 8.56)
 * @param shortSide - Card's short side dimension in Three.js units (53.98mm = 5.398)
 * @returns [x, y] position for chip center
 */
export function getChipPosition(
  orientation: CardOrientation,
  longSide: number,
  shortSide: number
): [number, number] {
  // Calculate from horizontal card perspective
  // Chip is positioned on left side, upper area
  const horizontalX = (-longSide / 2) + EMV_CHIP.FROM_LEFT + (EMV_CHIP.WIDTH / 2)
  const horizontalY = (shortSide / 2) - EMV_CHIP.FROM_TOP - (EMV_CHIP.HEIGHT / 2)
  
  if (orientation === 'horizontal') {
    return [horizontalX, horizontalY]
  }
  
  // Vertical: rotate position 90° clockwise (y, -x)
  // This simulates physically rotating the card
  return [horizontalY, -horizontalX]
}
