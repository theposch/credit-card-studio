/**
 * Post-Processing Types and Defaults
 * 
 * Type definitions for visual enhancement effects:
 * - SSAO (Screen Space Ambient Occlusion)
 * - Bloom (Glow for bright materials)
 * - Anti-aliasing (SMAA/FXAA)
 */

/**
 * SSAO (Screen Space Ambient Occlusion) Settings
 * Adds depth by darkening occluded areas
 */
export interface SSAOSettings {
  enabled: boolean
  samples: number        // Quality (11-31, odd numbers)
  radius: number         // Effect radius (0.01-1.0)
  intensity: number      // Effect strength (0-5)
  distanceThreshold?: number
  distanceFalloff?: number
  rangeThreshold?: number
  rangeFalloff?: number
  luminanceInfluence?: number
  bias?: number
}

/**
 * Bloom Settings
 * Makes bright areas glow (metallic highlights)
 */
export interface BloomSettings {
  enabled: boolean
  intensity: number            // Glow strength (0-5)
  luminanceThreshold: number   // Brightness cutoff (0-1)
  luminanceSmoothing: number   // Smoothness (0-1)
  mipmapBlur?: boolean
  kernelSize?: number
}

/**
 * Anti-aliasing Settings
 */
export type AAType = 'none' | 'smaa' | 'fxaa'

export interface AASettings {
  type: AAType
  enabled: boolean
}

/**
 * Combined Post-Processing State
 */
export interface PostProcessingSettings {
  enabled: boolean      // Master toggle (performance escape hatch)
  ssao: SSAOSettings
  bloom: BloomSettings
  antialiasing: AASettings
}

/**
 * Default SSAO Settings
 * Balanced quality/performance for credit card geometry
 */
export const DEFAULT_SSAO: SSAOSettings = {
  enabled: true,
  samples: 31,              // High quality (max for performance)
  radius: 0.1,              // Small radius (card is small)
  intensity: 30,            // Strong effect for chip/edges
  distanceThreshold: 0.5,   // Fade start
  distanceFalloff: 0.1,     // Fade smoothness
  rangeThreshold: 0.0005,   // Depth sensitivity
  rangeFalloff: 0.001,      // Depth fade
  luminanceInfluence: 0.7,  // How much lighting affects AO
  bias: 0.025,              // Prevents acne
}

/**
 * Default Bloom Settings
 * Subtle, realistic glow for metallic materials
 */
export const DEFAULT_BLOOM: BloomSettings = {
  enabled: false,           // Off by default (user choice)
  intensity: 0.3,           // Subtle
  luminanceThreshold: 0.9,  // Only very bright areas
  luminanceSmoothing: 0.9,  // Smooth transition
  mipmapBlur: false,        // Performance
  kernelSize: 3,            // Sharpness
}

/**
 * Default AA Settings
 * SMAA for quality
 */
export const DEFAULT_AA: AASettings = {
  type: 'smaa',
  enabled: true,
}

/**
 * Default Post-Processing State
 * Optimized for photorealistic card rendering
 */
export const DEFAULT_POST_PROCESSING: PostProcessingSettings = {
  enabled: true,
  ssao: DEFAULT_SSAO,
  bloom: DEFAULT_BLOOM,
  antialiasing: DEFAULT_AA,
}
