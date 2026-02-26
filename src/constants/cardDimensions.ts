import type { CardOrientation, CardDimensions } from '@/types'

/**
 * Credit Card Physical Dimensions (ISO/IEC 7810 ID-1)
 * Standard dimensions: 85.6mm × 53.98mm × 0.76mm
 * 
 * Conversion: 1 Three.js unit = 10mm (for easier viewing at default camera distance)
 */

/**
 * Thickness presets for different visual styles
 * HERO: Optimized from visual testing for realistic appearance
 * ISO_STANDARD: Real-world credit card specification
 * METAL: Thicker metal card style (Apple Card, Amex Platinum)
 */
export const CARD_THICKNESS_PRESETS = {
  HERO: 0.025,         // Optimal visual (from testing) - minimal edge visibility
  ISO_STANDARD: 0.076, // Real-world spec (0.76mm)
  METAL: 0.090,        // Apple Card style (0.90mm)
} as const

export const CARD_DIMENSIONS = {
  // Real-world dimensions (mm)
  REAL_WIDTH_MM: 85.6,
  REAL_HEIGHT_MM: 53.98,
  REAL_THICKNESS_MM: 0.76,
  REAL_CORNER_RADIUS_MM: 3.18,
  
  // Three.js units (1 unit = 10mm)
  // For horizontal orientation
  LONG_SIDE: 8.56,      // Width when horizontal
  SHORT_SIDE: 5.398,    // Height when horizontal
  
  // Optimized defaults from testing
  thickness: CARD_THICKNESS_PRESETS.HERO,  // 0.025 - looks realistic
  cornerRadius: 0.318,
  
  // Aspect ratio
  aspectRatio: 1.586,
  
  // Extrude settings - minimized for thinner appearance
  bevelEnabled: true,
  bevelThickness: 0.0005,  // Reduced from 0.005
  bevelSize: 0.0005,       // Reduced from 0.005
  bevelSegments: 2,        // Reduced from 3
} as const

/**
 * Get card dimensions based on orientation
 * 
 * Returns width/height values appropriate for the given orientation.
 * For vertical cards, width and height are swapped.
 * 
 * @param orientation - Card orientation ('horizontal' or 'vertical')
 * @returns CardDimensions object with width, height, thickness, cornerRadius
 * 
 * @example
 * // Horizontal: 85.6mm × 53.98mm
 * const hDims = getCardDimensions('horizontal')
 * // Returns: { width: 8.56, height: 5.398, ... }
 * 
 * // Vertical: 53.98mm × 85.6mm (swapped)
 * const vDims = getCardDimensions('vertical')
 * // Returns: { width: 5.398, height: 8.56, ... }
 */
export function getCardDimensions(orientation: CardOrientation): CardDimensions {
  if (orientation === 'horizontal') {
    return {
      width: CARD_DIMENSIONS.LONG_SIDE,
      height: CARD_DIMENSIONS.SHORT_SIDE,
      thickness: CARD_DIMENSIONS.thickness,
      cornerRadius: CARD_DIMENSIONS.cornerRadius,
    }
  } else {
    // Vertical: swap width and height
    return {
      width: CARD_DIMENSIONS.SHORT_SIDE,
      height: CARD_DIMENSIONS.LONG_SIDE,
      thickness: CARD_DIMENSIONS.thickness,
      cornerRadius: CARD_DIMENSIONS.cornerRadius,
    }
  }
}
