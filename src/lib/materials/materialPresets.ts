import type { MaterialPreset, MaterialPresetName, PBRMaterialOptions } from '@/types'

/**
 * Material Presets
 * 
 * Pre-configured PBR materials for common credit card types.
 * Each preset is calibrated for photorealistic appearance.
 * 
 * Available Presets:
 * - Glossy Plastic: Standard credit card with UV coating (Chase, AmEx)
 * - Matte Plastic: Eco-friendly cards with matte finish
 * - Brushed Metal: Premium metal cards (Apple Card, Amex Platinum)
 * - Carbon Fiber: Luxury cards with carbon fiber texture
 * 
 * Usage:
 * ```tsx
 * import { MATERIAL_PRESETS, getMaterialConfig } from '@/lib/materials'
 * 
 * // Get preset configuration
 * const config = getMaterialConfig('brushedMetal')
 * const material = createPBRMaterial(config)
 * 
 * // Or use directly
 * const preset = MATERIAL_PRESETS.glossyPlastic
 * ```
 */
export const MATERIAL_PRESETS: Record<MaterialPresetName, MaterialPreset> = {
  glossyPlastic: {
    name: 'glossyPlastic',
    displayName: 'Glossy Plastic',
    config: {
      color: '#4a90e2',
      metalness: 0.0,
      roughness: 0.2,
      clearcoat: 0.0,        // Clearcoat controlled separately via UI slider
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.2,
      reflectivity: 0.9,
      ior: 1.5,
    },
  },
  
  mattePlastic: {
    name: 'mattePlastic',
    displayName: 'Matte Plastic',
    config: {
      color: '#2c3e50',
      metalness: 0.0,
      roughness: 0.8,
      clearcoat: 0.0,
      envMapIntensity: 0.5,
      reflectivity: 0.3,
      ior: 1.5,
    },
  },
  
  brushedMetal: {
    name: 'brushedMetal',
    displayName: 'Brushed Metal',
    config: {
      color: '#c0c0c0',
      metalness: 1.0,
      roughness: 0.3,
      clearcoat: 0.0,
      envMapIntensity: 1.5,
      reflectivity: 1.0,
      ior: 2.5,
    },
  },
  
  carbonFiber: {
    name: 'carbonFiber',
    displayName: 'Carbon Fiber',
    config: {
      color: '#1a1a1a',
      metalness: 0.7,
      roughness: 0.4,
      clearcoat: 0.5,
      clearcoatRoughness: 0.3,
      envMapIntensity: 1.0,
      reflectivity: 0.8,
      ior: 1.8,
    },
  },
}

/**
 * Get material configuration for a preset
 * 
 * Returns PBR material options for the specified preset.
 * Falls back to glossyPlastic if preset is not found.
 * 
 * @param presetName - Name of the preset ('glossyPlastic' | 'mattePlastic' | 'brushedMetal' | 'carbonFiber')
 * @returns PBR material configuration object
 * 
 * @example
 * const metalConfig = getMaterialConfig('brushedMetal')
 * // Returns: { color: '#c0c0c0', metalness: 1.0, roughness: 0.3, ... }
 */
export function getMaterialConfig(presetName: MaterialPresetName): PBRMaterialOptions {
  return MATERIAL_PRESETS[presetName]?.config ?? MATERIAL_PRESETS.glossyPlastic.config
}
