import * as THREE from 'three'
import type { LoadedTextures, SurfaceTextureState } from '@/types/texture'

/**
 * Apply loaded textures to a Three.js material
 * 
 * Strategy:
 * - Color map: Blended with tintColor (multiplied)
 * - Normal map: Always applied (surface detail)
 * - Roughness/Metalness: Slider value acts as MULTIPLIER on texture map
 * - AO: Always at 100% intensity
 * - Displacement: Only if enabled (user toggle for performance)
 * - Clearcoat: Controlled by texture state (disabled by default for realistic textures)
 * 
 * @param material - Three.js material to apply textures to
 * @param textures - Loaded texture objects
 * @param textureState - User's texture configuration
 * @param baseColor - Base color from material state (for fallback)
 */
export function applyTexturesToMaterial(
  material: THREE.MeshPhysicalMaterial,
  textures: LoadedTextures,
  textureState: SurfaceTextureState,
  baseColor: string
): void {
  // Color map with tint
  if (textures.color) {
    material.map = textures.color
    
    // Tint: multiply texture color with tint color (reuse existing Color object)
    material.color.set(textureState.tintColor)
    
    // Apply UV transform
    applyUVTransform(textures.color, textureState.uvTransform)
  } else {
    material.map = null
    material.color.set(baseColor)
  }
  
  // Normal map (surface detail)
  if (textures.normal) {
    material.normalMap = textures.normal
    material.normalScale = new THREE.Vector2(1, 1)
    applyUVTransform(textures.normal, textureState.uvTransform)
  } else {
    material.normalMap = null
  }
  
  // Roughness map with slider as MULTIPLIER
  if (textures.roughness) {
    material.roughnessMap = textures.roughness
    // Slider value acts as multiplier on texture map
    // (materialStore provides the roughness value from slider)
    applyUVTransform(textures.roughness, textureState.uvTransform)
  } else {
    material.roughnessMap = null
    // Use slider value (from base material)
  }
  
  // Metalness map with slider as MULTIPLIER
  if (textures.metalness) {
    material.metalnessMap = textures.metalness
    // Slider value acts as multiplier on texture map
    // (materialStore provides the metalness value from slider)
    applyUVTransform(textures.metalness, textureState.uvTransform)
  } else {
    material.metalnessMap = null
    // Use slider value (from base material)
  }
  
  // Ambient Occlusion (depth/shadows)
  if (textures.ao) {
    material.aoMap = textures.ao
    material.aoMapIntensity = 1.0
    applyUVTransform(textures.ao, textureState.uvTransform)
  } else {
    material.aoMap = null
  }
  
  // Displacement (geometric detail) - only if enabled
  if (textures.displacement && textureState.displacementEnabled) {
    material.displacementMap = textures.displacement
    material.displacementScale = textureState.displacementScale  // User-controlled strength
    material.displacementBias = 0
    applyUVTransform(textures.displacement, textureState.uvTransform)
  } else {
    material.displacementMap = null
  }
  
  // NOTE: Clearcoat is controlled by material properties (not texture properties)
  // See MaterialPropertiesSection for clearcoat controls
  // The material's existing clearcoat/clearcoatRoughness values are preserved
  
  material.needsUpdate = true
}

/**
 * Apply UV transformation to texture
 * 
 * Controls how texture is scaled, positioned, and rotated on surface
 * 
 * @param texture - Three.js texture to transform
 * @param transform - UV transformation parameters
 */
function applyUVTransform(
  texture: THREE.Texture, 
  transform: SurfaceTextureState['uvTransform']
): void {
  texture.repeat.set(transform.scaleX, transform.scaleY)
  texture.offset.set(transform.offsetX, transform.offsetY)
  texture.rotation = transform.rotation
  texture.center.set(0.5, 0.5)  // Rotate around center
  texture.needsUpdate = true
}

/**
 * Clear all textures from material (return to solid color mode)
 * 
 * Critical for memory management and mode switching.
 * Must be called when clearing texture or switching to solid color.
 * 
 * @param material - Three.js material to clear
 */
export function clearMaterialTextures(
  material: THREE.MeshPhysicalMaterial
): void {
  material.map = null
  material.normalMap = null
  material.roughnessMap = null
  material.metalnessMap = null
  material.aoMap = null
  material.displacementMap = null
  material.needsUpdate = true
}
