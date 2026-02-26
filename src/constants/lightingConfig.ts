/**
 * 3-Point Lighting Setup
 * - Key Light: Main directional light (5, 10, 5)
 * - Fill Light: Softens shadows (-5, 5, -5)
 * - Rim Light: Edge highlights (-5, 10, 5)
 */
export const LIGHTING_CONFIG = {
  keyLight: {
    color: '#ffffff',
    intensity: 1.5,
    position: [5, 10, 5] as [number, number, number],
    castShadow: true,
    shadowMapSize: [2048, 2048] as [number, number],
    shadowCamera: {
      left: -10,
      right: 10,
      top: 10,
      bottom: -10,
      near: 0.5,
      far: 50,
    },
  },
  fillLight: {
    color: '#ffffff',
    intensity: 0.5,
    position: [-5, 5, -5] as [number, number, number],
    castShadow: false,
  },
  rimLight: {
    color: '#ffffff',
    intensity: 0.8,
    position: [-5, 10, 5] as [number, number, number],
    angle: Math.PI / 6,
    penumbra: 0.2,
    castShadow: false,
  },
  ambient: {
    color: '#ffffff',
    intensity: 0.2,
  },
} as const
