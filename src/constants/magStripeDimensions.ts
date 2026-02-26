import type { CardOrientation } from '@/types'
import { CARD_DIMENSIONS } from './cardDimensions'

/** Default magnetic stripe color — near-black, realistic magnetic stripe appearance */
export const MAG_STRIPE_DEFAULT_COLOR = '#1a1a1a'

/** Available finish types for the magnetic stripe */
export type MagStripeFinish = 'standard' | 'metallic' | 'holographic'

/** PBR material properties for each finish preset */
export interface MagStripeFinishProps {
  displayName: string
  metalness: number
  roughness: number
  iridescence: number
  iridescenceIOR: number
  iridescenceThicknessRange: [number, number]
}

export const MAG_STRIPE_FINISHES: Record<MagStripeFinish, MagStripeFinishProps> = {
  standard: {
    displayName: 'Standard',
    metalness: 0.15,
    roughness: 0.75,
    iridescence: 0,
    iridescenceIOR: 1.3,
    iridescenceThicknessRange: [100, 400],
  },
  metallic: {
    displayName: 'Metallic',
    metalness: 0.85,
    roughness: 0.25,
    iridescence: 0,
    iridescenceIOR: 1.3,
    iridescenceThicknessRange: [100, 400],
  },
  holographic: {
    displayName: 'Holographic',
    metalness: 0.7,
    roughness: 0.15,
    iridescence: 1.0,
    iridescenceIOR: 1.3,
    iridescenceThicknessRange: [100, 400],
  },
}

/**
 * Magnetic Stripe Dimensions and Positioning
 *
 * Based on ISO/IEC 7811 and physical reference image (85.5mm × 12.7mm).
 * Positioned on the back face of the card, near the top edge.
 *
 * Position: ~5.5mm from the top edge of the card
 * Width: full card width (matches long side in horizontal orientation)
 */

/** Magnetic stripe dimensions in millimeters */
export const MAG_STRIPE_MM = {
  /** Stripe width — matches full card width (ISO 7811) */
  WIDTH: 85.6,

  /** Stripe height in millimeters */
  HEIGHT: 12.7,

  /** Distance from top edge of card to top of stripe in millimeters */
  FROM_TOP: 5.5,
} as const

/** Magnetic stripe dimensions in Three.js units (1 unit = 10mm) */
export const MAG_STRIPE = {
  WIDTH: MAG_STRIPE_MM.WIDTH / 10,
  HEIGHT: MAG_STRIPE_MM.HEIGHT / 10,
  FROM_TOP: MAG_STRIPE_MM.FROM_TOP / 10,
} as const

/**
 * UV-space bounds for the magnetic stripe on the back face.
 *
 * The back face ShapeGeometry has UVs normalized to [0,1] BEFORE rotateX(PI).
 * After the flip: UV v=0 maps to the TOP of the visible back face, and
 * v=1 maps to the BOTTOM. U is not affected by rotateX.
 *
 * For horizontal cards the stripe is a full-width horizontal band near the
 * top of the back face. For vertical cards the stripe becomes a vertical
 * band (full height, positioned near one edge) — same physical location as
 * if the horizontal card was rotated 90° clockwise.
 */
export interface StripeUVBounds {
  uMin: number
  uMax: number
  vMin: number
  vMax: number
}

/**
 * Compute the magnetic stripe region in back-face UV space.
 *
 * @param orientation - Card orientation ('horizontal' or 'vertical')
 * @returns UV rectangle { uMin, uMax, vMin, vMax } in [0,1] range
 */
export function getStripeUVBounds(orientation: CardOrientation): StripeUVBounds {
  const fromTopRatio = MAG_STRIPE.FROM_TOP / CARD_DIMENSIONS.SHORT_SIDE
  const heightRatio = MAG_STRIPE.HEIGHT / CARD_DIMENSIONS.SHORT_SIDE

  if (orientation === 'horizontal') {
    return {
      uMin: 0,
      uMax: 1,
      vMin: fromTopRatio,
      vMax: fromTopRatio + heightRatio,
    }
  }

  // Vertical: stripe band runs along the v axis (full height), positioned in u.
  // The horizontal "from top" measurement maps to the u axis after 90° CW rotation.
  // u is inverted relative to the horizontal v because the rotation flips the axis.
  return {
    uMin: 1 - fromTopRatio - heightRatio,
    uMax: 1 - fromTopRatio,
    vMin: 0,
    vMax: 1,
  }
}
