/**
 * Lighting system types for 3D scene
 */

export type LightType = 'ambient' | 'directional' | 'point' | 'spot'

/**
 * Light settings for scene
 * Each light has a stable ID for animation tracking
 */
export interface LightSettings {
  id: string                    // Stable ID for animation (e.g., 'key-light')
  type: LightType               // Type of light
  position: [number, number, number] // 3D position [x, y, z]
  intensity: number             // Light intensity (0+)
  color: string                 // Hex color (e.g., '#ffffff')
  enabled: boolean              // Is light active
  
  // Directional light shadows
  castShadow?: boolean
  shadowMapSize?: [number, number]
  shadowBias?: number           // Prevents shadow acne (-0.0001)
  shadowNormalBias?: number     // Smoother shadows (0.02)
  shadowCameraNear?: number     // Shadow frustum near (0.1)
  shadowCameraFar?: number      // Shadow frustum far (50)
  
  // Spot light specific
  angle?: number                // Cone angle in radians
  penumbra?: number             // Edge softness (0-1)
}

/**
 * Default 3-point lighting setup
 * Matches existing LIGHTING_CONFIG from Phase 1.2
 */
export const DEFAULT_LIGHTING: Record<string, LightSettings> = {
  'key-light': {
    id: 'key-light',
    type: 'directional',
    position: [5, 10, 5],
    intensity: 1.5,
    color: '#ffffff',
    enabled: true,
    castShadow: true,
    shadowMapSize: [2048, 2048],
    shadowBias: -0.0001,        // Prevents shadow acne
    shadowNormalBias: 0.02,     // Smoother shadows
    shadowCameraNear: 0.1,      // Shadow frustum tuning
    shadowCameraFar: 50,        // Shadow frustum tuning
  },
  'fill-light': {
    id: 'fill-light',
    type: 'point',
    position: [-5, 5, 2],
    intensity: 0.5,
    color: '#ffffff',
    enabled: true
  },
  'rim-light': {
    id: 'rim-light',
    type: 'spot',
    position: [0, 5, -5],
    intensity: 1,
    color: '#ffffff',
    enabled: true,
    angle: Math.PI / 6,
    penumbra: 0.2
  },
  'ambient': {
    id: 'ambient',
    type: 'ambient',
    position: [0, 0, 0],
    intensity: 0.3,
    color: '#ffffff',
    enabled: true
  }
}
