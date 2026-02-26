import * as THREE from 'three'
import type { PBRMaterialOptions } from '@/types'

/**
 * Factory function for creating PBR (Physically Based Rendering) materials
 *
 * Creates THREE.MeshPhysicalMaterial with realistic lighting and reflections.
 * Call once per surface, then use updatePBRMaterial for property changes.
 *
 * @param options - PBR material configuration
 * @returns THREE.MeshPhysicalMaterial configured for realistic rendering
 */
export function createPBRMaterial(
  options: PBRMaterialOptions = {},
): THREE.MeshPhysicalMaterial {
  const {
    color = '#cccccc',
    metalness = 0,
    roughness = 0.5,
    clearcoat = 0,
    clearcoatRoughness = 0,
    envMapIntensity = 1,
    reflectivity = 0.5,
    ior = 1.5,
    side,
  } = options

  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color),
    metalness,
    roughness,
    clearcoat,
    clearcoatRoughness,
    envMapIntensity,
    reflectivity,
    ior,
    side: side ?? THREE.DoubleSide,
  })
}

/**
 * Update an existing PBR material's properties in-place
 *
 * Avoids creating a new material (GPU allocation) by modifying
 * properties directly. Preserves texture maps, geometry bindings,
 * and other state that would be lost by recreating the material.
 *
 * @param material - Existing material to update
 * @param options - Properties to change (only provided properties are updated)
 * @returns The same material reference (for chaining)
 */
export function updatePBRMaterial(
  material: THREE.MeshPhysicalMaterial,
  options: PBRMaterialOptions,
): THREE.MeshPhysicalMaterial {
  if (options.color !== undefined) {
    material.color.set(options.color)
  }
  if (options.metalness !== undefined) {
    material.metalness = options.metalness
  }
  if (options.roughness !== undefined) {
    material.roughness = options.roughness
  }
  if (options.clearcoat !== undefined) {
    material.clearcoat = options.clearcoat
  }
  if (options.clearcoatRoughness !== undefined) {
    material.clearcoatRoughness = options.clearcoatRoughness
  }
  if (options.envMapIntensity !== undefined) {
    material.envMapIntensity = options.envMapIntensity
  }
  if (options.reflectivity !== undefined) {
    material.reflectivity = options.reflectivity
  }
  if (options.ior !== undefined) {
    material.ior = options.ior
  }

  material.needsUpdate = true
  return material
}
