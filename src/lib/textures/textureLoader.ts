import * as THREE from 'three'
import type { TexturePreset, LoadedTextures } from '@/types/texture'

/**
 * Singleton texture loader (Three.js caches internally)
 */
const loader = new THREE.TextureLoader()

/**
 * Texture map types for explicit color space handling
 */
export type TextureMapType = 'color' | 'normal' | 'roughness' | 'metalness' | 'ao' | 'displacement'

/**
 * Get correct color space for a texture map type
 * 
 * @param mapType - Type of texture map
 * @returns Appropriate color space (sRGB for display, Linear for data)
 */
function getColorSpaceForMapType(mapType: TextureMapType): THREE.ColorSpace {
  // Color maps are display colors (sRGB)
  // All other maps are data maps (Linear)
  return mapType === 'color' ? THREE.SRGBColorSpace : THREE.LinearSRGBColorSpace
}

/**
 * Load a single texture with proper Three.js configuration
 * 
 * Color Space Strategy:
 * - sRGB for display colors (Color, BaseColor maps)
 * - Linear for data maps (Roughness, Metalness, Normal, AO, Displacement)
 * 
 * @param url - Texture file URL
 * @param mapType - Type of texture map (for color space)
 * @param onProgress - Optional progress callback (0-1)
 * @returns Configured THREE.Texture
 */
export async function loadTexture(
  url: string,
  mapType: TextureMapType,
  onProgress?: (progress: number) => void
): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    loader.load(
      url,
      
      // onLoad
      (texture) => {
        // Configure color space based on map type (explicit, not URL parsing)
        texture.colorSpace = getColorSpaceForMapType(mapType)
        
        // Configure wrapping for tiling
        texture.wrapS = THREE.RepeatWrapping
        texture.wrapT = THREE.RepeatWrapping
        
        // Configure filtering for quality
        texture.minFilter = THREE.LinearMipmapLinearFilter
        texture.magFilter = THREE.LinearFilter
        
        // Maximum anisotropy for quality at oblique angles
        texture.anisotropy = 16
        
        // Enable mipmaps
        texture.generateMipmaps = true
        
        resolve(texture)
      },
      
      // onProgress
      (xhr) => {
        if (onProgress && xhr.lengthComputable) {
          const progress = xhr.loaded / xhr.total
          onProgress(progress)
        }
      },
      
      // onError
      () => {
        reject(new Error(`Failed to load texture: ${url}`))
      }
    )
  })
}

/**
 * Load all textures for a preset in parallel
 * 
 * Loads all maps (color, normal, roughness, metalness, ao, displacement)
 * in parallel for performance. Handles nullable maps (ao, displacement).
 * 
 * @param preset - Texture preset definition
 * @param onProgress - Optional progress callback (0-1)
 * @returns LoadedTextures object with all maps
 */
export async function loadTextureSet(
  preset: TexturePreset,
  onProgress?: (progress: number) => void
): Promise<LoadedTextures> {
  const totalMaps = Object.values(preset.maps).filter(Boolean).length
  let loadedCount = 0
  
  const updateProgress = () => {
    loadedCount++
    if (onProgress) {
      onProgress(loadedCount / totalMaps)
    }
  }
  
  // Build full URLs
  // For custom presets with blob URLs, use them directly without concatenation
  const buildUrl = (mapPath: string): string => {
    return mapPath.startsWith('blob:') ? mapPath : `${preset.basePath}/${mapPath}`
  }
  
  const colorUrl = buildUrl(preset.maps.color)
  const normalUrl = buildUrl(preset.maps.normal)
  const roughnessUrl = buildUrl(preset.maps.roughness)
  const metalnessUrl = preset.maps.metalness ? buildUrl(preset.maps.metalness) : null
  const aoUrl = preset.maps.ao ? buildUrl(preset.maps.ao) : null
  const displacementUrl = preset.maps.displacement ? buildUrl(preset.maps.displacement) : null
  
  // Load all maps in parallel with explicit map types
  const [color, normal, roughness, metalness, ao, displacement] = 
    await Promise.all([
      loadTexture(colorUrl, 'color').then(tex => { updateProgress(); return tex }),
      loadTexture(normalUrl, 'normal').then(tex => { updateProgress(); return tex }),
      loadTexture(roughnessUrl, 'roughness').then(tex => { updateProgress(); return tex }),
      metalnessUrl
        ? loadTexture(metalnessUrl, 'metalness').then(tex => { updateProgress(); return tex })
        : Promise.resolve(null),
      aoUrl
        ? loadTexture(aoUrl, 'ao').then(tex => { updateProgress(); return tex })
        : Promise.resolve(null),
      displacementUrl
        ? loadTexture(displacementUrl, 'displacement').then(tex => { updateProgress(); return tex })
        : Promise.resolve(null),
    ])
  
  return { color, normal, roughness, metalness, ao, displacement }
}

/**
 * Dispose a texture set and free GPU memory
 * 
 * Critical for performance - must be called when switching textures
 * or clearing texture state to avoid memory leaks.
 * 
 * @param textures - LoadedTextures to dispose
 */
export function disposeTextureSet(textures: LoadedTextures): void {
  Object.values(textures).forEach(texture => {
    if (texture) {
      texture.dispose()
    }
  })
}
