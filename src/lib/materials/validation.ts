import type { PBRMaterialOptions } from '@/types'

/**
 * PBR Material Property Constraints
 *
 * Defines valid ranges for each PBR property based on
 * physical realism and Three.js MeshPhysicalMaterial limits.
 */
export const PBR_CONSTRAINTS = {
  metalness: { min: 0, max: 1 },
  roughness: { min: 0, max: 1 },
  clearcoat: { min: 0, max: 1 },
  clearcoatRoughness: { min: 0, max: 1 },
  envMapIntensity: { min: 0, max: 5 },
  reflectivity: { min: 0, max: 1 },
  ior: { min: 1.0, max: 3.0 },
} as const

/**
 * Clamp a value to the specified range
 */
function clampRange(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

/**
 * Validate and clamp a PBR material configuration to valid ranges.
 *
 * Ensures all numeric PBR properties are within physically valid bounds.
 * Returns a new object with clamped values (does not mutate input).
 *
 * @param options - Raw PBR options (potentially out of range)
 * @returns Validated PBR options with all values clamped to valid ranges
 */
export function validatePBRConfig(options: PBRMaterialOptions): PBRMaterialOptions {
  const validated = { ...options }

  if (validated.metalness !== undefined) {
    validated.metalness = clampRange(validated.metalness, PBR_CONSTRAINTS.metalness.min, PBR_CONSTRAINTS.metalness.max)
  }
  if (validated.roughness !== undefined) {
    validated.roughness = clampRange(validated.roughness, PBR_CONSTRAINTS.roughness.min, PBR_CONSTRAINTS.roughness.max)
  }
  if (validated.clearcoat !== undefined) {
    validated.clearcoat = clampRange(validated.clearcoat, PBR_CONSTRAINTS.clearcoat.min, PBR_CONSTRAINTS.clearcoat.max)
  }
  if (validated.clearcoatRoughness !== undefined) {
    validated.clearcoatRoughness = clampRange(validated.clearcoatRoughness, PBR_CONSTRAINTS.clearcoatRoughness.min, PBR_CONSTRAINTS.clearcoatRoughness.max)
  }
  if (validated.envMapIntensity !== undefined) {
    validated.envMapIntensity = clampRange(validated.envMapIntensity, PBR_CONSTRAINTS.envMapIntensity.min, PBR_CONSTRAINTS.envMapIntensity.max)
  }
  if (validated.reflectivity !== undefined) {
    validated.reflectivity = clampRange(validated.reflectivity, PBR_CONSTRAINTS.reflectivity.min, PBR_CONSTRAINTS.reflectivity.max)
  }
  if (validated.ior !== undefined) {
    validated.ior = clampRange(validated.ior, PBR_CONSTRAINTS.ior.min, PBR_CONSTRAINTS.ior.max)
  }

  return validated
}
