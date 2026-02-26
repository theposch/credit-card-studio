/**
 * Environment & HDRI types for 3D scene lighting
 */

export type EnvironmentType = 'preset' | 'custom'

/**
 * Environment settings for scene
 * Controls HDRI environment map, intensity, and background visibility
 * Note: Rotation was removed as it's not technically feasible with @react-three/drei's Environment component
 */
export interface EnvironmentSettings {
  type: EnvironmentType
  presetId?: string           // ID of preset (e.g., 'studio', 'docklands')
  customHDRI?: string         // Path for custom uploaded HDRI
  intensity: number           // 0-2 multiplier
  fillIntensity: number       // 0-3 neutral white fill light (dilutes IBL color bleed)
  backgroundVisible: boolean  // Show environment as background
  backgroundIntensity: number // 0-1 opacity for background
}

/**
 * Environment preset definition
 * Maps to actual .hdr/.exr files in public/hdri/ folder
 */
export interface EnvironmentPreset {
  id: string                  // Unique ID (e.g., 'studio', 'docklands')
  name: string                // Display name (e.g., 'Studio', 'Street Evening')
  filename: string            // File in public/hdri/ (e.g., 'Studio.hdr')
  defaultIntensity: number    // Default intensity multiplier
}

/**
 * Scene background types
 */
export type BackgroundMode = 'solid' | 'linear-gradient' | 'radial-gradient' | 'image'

export type ImageFitMode = 'cover' | 'contain' | 'stretch' | 'tile'

export interface GradientStop {
  color: string    // hex color
  position: number // 0-1
}

/**
 * Image background transform settings
 */
export interface ImageTransform {
  scale: number     // 0.1-3.0 (zoom level)
  offsetX: number   // -1 to 1 (horizontal position, percentage)
  offsetY: number   // -1 to 1 (vertical position, percentage)
  rotation: number  // 0-360 (degrees)
  blur: number      // 0-10 (blur radius)
  opacity: number   // 0-1 (transparency)
}

/**
 * Background effects (vignette, grain)
 */
export interface BackgroundEffects {
  vignette: {
    enabled: boolean
    amount: number   // 0-1 (darkness/lightness)
    softness: number // 0-1 (edge feather)
  }
  grain: {
    enabled: boolean
    amount: number   // 0-1 (opacity)
    scale: number    // 1-10 (noise frequency)
  }
}

export interface SceneBackground {
  mode: BackgroundMode
  color: string                 // hex, used for 'solid' mode
  gradientStops: GradientStop[] // used for linear/radial modes (dynamic length)
  gradientAngle: number         // degrees, linear-gradient only
  imageUrl: string | null       // data URL or path for 'image' mode
  imageFit: ImageFitMode        // how image fits in viewport
  imageTransform: ImageTransform // scale, position, rotation, etc.
  effects: BackgroundEffects    // vignette, grain overlays
}

export const DEFAULT_IMAGE_TRANSFORM: ImageTransform = {
  scale: 1.0,
  offsetX: 0,
  offsetY: 0,
  rotation: 0,
  blur: 0,
  opacity: 1.0,
}

export const DEFAULT_BACKGROUND_EFFECTS: BackgroundEffects = {
  vignette: {
    enabled: false,
    amount: 0.5,
    softness: 0.5,
  },
  grain: {
    enabled: false,
    amount: 0.2,
    scale: 2,
  },
}

export const DEFAULT_SCENE_BACKGROUND: SceneBackground = {
  mode: 'solid',
  color: '#000000',
  gradientStops: [
    { color: '#1a1a2e', position: 0 },
    { color: '#000000', position: 1 },
  ],
  gradientAngle: 180,
  imageUrl: null,
  imageFit: 'cover',
  imageTransform: { ...DEFAULT_IMAGE_TRANSFORM },
  effects: structuredClone(DEFAULT_BACKGROUND_EFFECTS),
}
