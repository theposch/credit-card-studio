import type { EnvironmentPreset } from '@/types/environment'

/**
 * Environment presets based on user's HDRI files in public/hdri/
 * 
 * User Files:
 * - Docklands.hdr
 * - Metro.hdr
 * - Street_Evening.exr
 * - Studio-Colorful.hdr
 * - Studio.hdr
 */
export const ENVIRONMENT_PRESETS: EnvironmentPreset[] = [
  {
    id: 'studio',
    name: 'Studio',
    filename: 'Studio.hdr',
    defaultIntensity: 1.0
  },
  {
    id: 'studio-colorful',
    name: 'Studio Colorful',
    filename: 'Studio-Colorful.hdr',
    defaultIntensity: 1.0
  },
  {
    id: 'docklands',
    name: 'Docklands',
    filename: 'Docklands.hdr',
    defaultIntensity: 1.2
  },
  {
    id: 'metro',
    name: 'Metro',
    filename: 'Metro.hdr',
    defaultIntensity: 1.0
  },
  {
    id: 'street-evening',
    name: 'Street Evening',
    filename: 'Street_Evening.exr',
    defaultIntensity: 1.3
  }
]

/**
 * Get preset by ID
 * @param id - Preset ID (e.g., 'studio', 'docklands')
 * @returns Preset or undefined if not found
 */
export function getPresetById(id: string): EnvironmentPreset | undefined {
  return ENVIRONMENT_PRESETS.find(p => p.id === id)
}

/**
 * Get HDRI file path for preset
 * @param preset - Environment preset
 * @returns Path to HDRI file in public/hdri/ folder
 */
export function getHDRIPath(preset: EnvironmentPreset): string {
  return `/hdri/${preset.filename}`
}
