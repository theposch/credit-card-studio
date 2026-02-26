/**
 * Animation Presets
 *
 * Pre-built animation block sequences that users can apply to the timeline
 * with one click. Each preset defines one or more blocks with start/end
 * ViewportSnapshots and easing.
 *
 * Spherical coordinate conventions (OrbitControls):
 *   orbitAzimuth = 0        → camera behind +Z (front view)
 *   orbitAzimuth = PI/2     → camera at +X (right side)
 *   orbitAzimuth = PI       → camera behind -Z (back view)
 *   orbitPolar = PI/2       → equator (eye level)
 *   orbitPolar < PI/2       → looking down
 *   orbitPolar > PI/2       → looking up
 *   cardRotation [x, y, z]  → Euler radians on the card group
 */

import type { EasingType, ViewportSnapshot } from '@/types/animation'

export type AnimationPresetCategory = 'orbit' | 'flip' | 'dramatic' | 'product'

export interface AnimationPresetBlock {
  duration: number
  startSnapshot: ViewportSnapshot
  endSnapshot: ViewportSnapshot
  easing: EasingType
}

export interface AnimationPreset {
  id: string
  name: string
  description: string
  category: AnimationPresetCategory
  blocks: AnimationPresetBlock[]
}

const FRONT: ViewportSnapshot = {
  orbitDistance: 12,
  orbitAzimuth: 0,
  orbitPolar: Math.PI / 2,
  orbitTarget: [0, 0, 0],
  cameraFov: 45,
  cardRotation: [0, 0, 0],
  cardPosition: [0, 0, 0],
}

function snap(overrides: Partial<ViewportSnapshot>): ViewportSnapshot {
  return { ...FRONT, ...overrides }
}

export const ANIMATION_PRESETS: AnimationPreset[] = [
  // ---------------------------------------------------------------------------
  // Orbit
  // ---------------------------------------------------------------------------
  {
    id: 'slow-orbit',
    name: 'Slow Orbit',
    description: 'Gentle 90° arc around the card',
    category: 'orbit',
    blocks: [
      {
        duration: 3,
        startSnapshot: snap({ orbitAzimuth: -Math.PI / 4 }),
        endSnapshot: snap({ orbitAzimuth: Math.PI / 4 }),
        easing: 'easeInOut',
      },
    ],
  },
  {
    id: 'full-spin',
    name: 'Full Spin',
    description: '360° orbit around the card',
    category: 'orbit',
    blocks: [
      {
        duration: 2,
        startSnapshot: snap({ orbitAzimuth: 0 }),
        endSnapshot: snap({ orbitAzimuth: Math.PI }),
        easing: 'easeInOut',
      },
      {
        duration: 2,
        startSnapshot: snap({ orbitAzimuth: Math.PI }),
        endSnapshot: snap({ orbitAzimuth: Math.PI * 2 }),
        easing: 'easeInOut',
      },
    ],
  },
  {
    id: 'showcase-sweep',
    name: 'Showcase Sweep',
    description: 'Orbit with a slight vertical rise',
    category: 'orbit',
    blocks: [
      {
        duration: 4,
        startSnapshot: snap({ orbitAzimuth: -Math.PI / 3, orbitPolar: Math.PI / 2 }),
        endSnapshot: snap({ orbitAzimuth: Math.PI / 3, orbitPolar: Math.PI / 2.5 }),
        easing: 'easeInOutCubic',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // Flip
  // ---------------------------------------------------------------------------
  {
    id: 'front-to-back',
    name: 'Front to Back',
    description: 'Card flips to reveal the back',
    category: 'flip',
    blocks: [
      {
        duration: 1.5,
        startSnapshot: snap({ cardRotation: [0, 0, 0] }),
        endSnapshot: snap({ cardRotation: [0, Math.PI, 0] }),
        easing: 'easeInOutCubic',
      },
    ],
  },
  {
    id: 'back-to-front',
    name: 'Back to Front',
    description: 'Card flips from back to front',
    category: 'flip',
    blocks: [
      {
        duration: 1.5,
        startSnapshot: snap({ cardRotation: [0, Math.PI, 0] }),
        endSnapshot: snap({ cardRotation: [0, 0, 0] }),
        easing: 'easeInOutCubic',
      },
    ],
  },
  {
    id: 'double-flip',
    name: 'Double Flip',
    description: 'Front → back → front',
    category: 'flip',
    blocks: [
      {
        duration: 1,
        startSnapshot: snap({ cardRotation: [0, 0, 0] }),
        endSnapshot: snap({ cardRotation: [0, Math.PI, 0] }),
        easing: 'easeInOutCubic',
      },
      {
        duration: 1,
        startSnapshot: snap({ cardRotation: [0, Math.PI, 0] }),
        endSnapshot: snap({ cardRotation: [0, Math.PI * 2, 0] }),
        easing: 'easeInOutCubic',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // Dramatic
  // ---------------------------------------------------------------------------
  {
    id: 'hero-zoom',
    name: 'Hero Zoom',
    description: 'Dramatic zoom from far to close',
    category: 'dramatic',
    blocks: [
      {
        duration: 3,
        startSnapshot: snap({
          orbitDistance: 22,
          orbitAzimuth: Math.PI / 6,
          orbitPolar: Math.PI / 2.2,
          cameraFov: 55,
        }),
        endSnapshot: snap({
          orbitDistance: 10,
          orbitAzimuth: 0,
          orbitPolar: Math.PI / 2,
          cameraFov: 40,
        }),
        easing: 'easeOutCubic',
      },
    ],
  },
  {
    id: 'reveal',
    name: 'Reveal',
    description: 'Swoops from top-down to eye level',
    category: 'dramatic',
    blocks: [
      {
        duration: 2.5,
        startSnapshot: snap({
          orbitDistance: 16,
          orbitAzimuth: -Math.PI / 6,
          orbitPolar: 0.6,
          cameraFov: 50,
        }),
        endSnapshot: snap({
          orbitDistance: 12,
          orbitAzimuth: Math.PI / 8,
          orbitPolar: Math.PI / 2,
          cameraFov: 45,
        }),
        easing: 'easeOutCubic',
      },
    ],
  },
  {
    id: 'close-up',
    name: 'Close-Up',
    description: 'Zooms in tight on the card center',
    category: 'dramatic',
    blocks: [
      {
        duration: 2,
        startSnapshot: snap({ orbitDistance: 12, cameraFov: 45 }),
        endSnapshot: snap({ orbitDistance: 7, cameraFov: 30 }),
        easing: 'easeInOutCubic',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // Product
  // ---------------------------------------------------------------------------
  {
    id: 'product-turntable',
    name: 'Product Turntable',
    description: 'Smooth 360° card rotation (front-facing)',
    category: 'product',
    blocks: [
      {
        duration: 2,
        startSnapshot: snap({ cardRotation: [0, 0, 0] }),
        endSnapshot: snap({ cardRotation: [0, Math.PI, 0] }),
        easing: 'linear',
      },
      {
        duration: 2,
        startSnapshot: snap({ cardRotation: [0, Math.PI, 0] }),
        endSnapshot: snap({ cardRotation: [0, Math.PI * 2, 0] }),
        easing: 'linear',
      },
    ],
  },
  {
    id: 'tilt-and-shine',
    name: 'Tilt & Shine',
    description: 'Subtle tilt to catch light reflections',
    category: 'product',
    blocks: [
      {
        duration: 2,
        startSnapshot: snap({ cardRotation: [-0.15, -0.1, 0] }),
        endSnapshot: snap({ cardRotation: [0.15, 0.1, 0] }),
        easing: 'easeInOut',
      },
    ],
  },
  {
    id: 'float-up',
    name: 'Float Up',
    description: 'Card rises from resting position',
    category: 'product',
    blocks: [
      {
        duration: 1.5,
        startSnapshot: snap({ cardPosition: [0, -0.3, 0] }),
        endSnapshot: snap({ cardPosition: [0, 0.3, 0] }),
        easing: 'easeOutCubic',
      },
    ],
  },
]

export const PRESET_CATEGORIES: { id: AnimationPresetCategory; label: string }[] = [
  { id: 'orbit', label: 'Orbit' },
  { id: 'flip', label: 'Flip' },
  { id: 'dramatic', label: 'Dramatic' },
  { id: 'product', label: 'Product' },
]
