import type { TexturePreset } from '@/types/texture'

/**
 * Professional PBR texture presets
 * 
 * Naming conventions:
 * - Poliigon textures: _BaseColor, _Normal, _Roughness, _Metallic, _AmbientOcclusion
 * - Generic textures: _Color, _NormalGL, _Roughness, _Metalness, _Displacement
 * 
 * Note: Always use NormalGL (not NormalDX) for Three.js OpenGL convention
 */
export const TEXTURE_PRESETS: TexturePreset[] = [
  {
    id: 'gold-paint-metal',
    name: 'gold-paint-metal',
    displayName: 'Gold Paint Metal',
    basePath: '/textures/Gold Paint Metal Texture/2K',
    maps: {
      color: 'Poliigon_MetalGoldPaint_7253_BaseColor.jpg',
      normal: 'Poliigon_MetalGoldPaint_7253_Normal.png',
      roughness: 'Poliigon_MetalGoldPaint_7253_Roughness.jpg',
      metalness: 'Poliigon_MetalGoldPaint_7253_Metallic.jpg',
      ao: 'Poliigon_MetalGoldPaint_7253_AmbientOcclusion.jpg',
      displacement: null,  // Not provided
    },
  },
  
  {
    id: 'metal-057b',
    name: 'metal-057b',
    displayName: 'Brushed Metal 057B',
    basePath: '/textures/Metal 057B 2K PNG',
    maps: {
      color: 'Metal057B_2K-PNG_Color.png',
      normal: 'Metal057B_2K-PNG_NormalGL.png',
      roughness: 'Metal057B_2K-PNG_Roughness.png',
      metalness: 'Metal057B_2K-PNG_Metalness.png',
      ao: null,  // Not provided
      displacement: 'Metal057B_2K-PNG_Displacement.png',
    },
  },
  
  {
    id: 'metal-058a',
    name: 'metal-058a',
    displayName: 'Brushed Metal 058A',
    basePath: '/textures/Metal 058A 2K PNG',
    maps: {
      color: 'Metal058A_2K-PNG_Color.png',
      normal: 'Metal058A_2K-PNG_NormalGL.png',
      roughness: 'Metal058A_2K-PNG_Roughness.png',
      metalness: 'Metal058A_2K-PNG_Metalness.png',
      ao: null,  // Not provided
      displacement: 'Metal058A_2K-PNG_Displacement.png',
    },
  },
  
  {
    id: 'plastic-metal-057c',
    name: 'plastic-metal-057c',
    displayName: 'Plastic Metal 057C',
    basePath: '/textures/Plastic Metal 057C 2K',
    maps: {
      color: 'Metal057C_2K-PNG_Color.png',
      normal: 'Metal057C_2K-PNG_NormalGL.png',
      roughness: 'Metal057C_2K-PNG_Roughness.png',
      metalness: 'Metal057C_2K-PNG_Metalness.png',
      ao: null,  // Not provided
      displacement: 'Metal057C_2K-PNG_Displacement.png',
    },
  },
  
  {
    id: 'plastic-metal-048a',
    name: 'plastic-metal-048a',
    displayName: 'Plastic Metal 048A',
    basePath: '/textures/Plastic Metal 2K PNG',
    maps: {
      color: 'Metal048A_2K-PNG_Color.png',
      normal: 'Metal048A_2K-PNG_NormalGL.png',
      roughness: 'Metal048A_2K-PNG_Roughness.png',
      metalness: 'Metal048A_2K-PNG_Metalness.png',
      ao: null,  // Not provided
      displacement: 'Metal048A_2K-PNG_Displacement.png',
    },
  },
  
  {
    id: 'plastic-mold-dry-blast',
    name: 'plastic-mold-dry-blast',
    displayName: 'Plastic Mold (Dry Blast)',
    basePath: '/textures/Plastic Mold Dry Blast 7495/2K',
    maps: {
      color: 'Poliigon_PlasticMoldDryBlast_7495_BaseColor.jpg',
      normal: 'Poliigon_PlasticMoldDryBlast_7495_Normal.png',
      roughness: 'Poliigon_PlasticMoldDryBlast_7495_Roughness.jpg',
      metalness: 'Poliigon_PlasticMoldDryBlast_7495_Metallic.jpg',
      ao: 'Poliigon_PlasticMoldDryBlast_7495_AmbientOcclusion.jpg',
      displacement: null,  // Not provided
    },
  },
]

/**
 * Get texture preset by ID
 * 
 * @param id - Preset ID (e.g., 'gold-paint-metal')
 * @returns TexturePreset if found, undefined otherwise
 */
export function getTexturePreset(id: string): TexturePreset | undefined {
  return TEXTURE_PRESETS.find(preset => preset.id === id)
}

/**
 * Get all texture preset names for dropdown UI
 * 
 * @returns Array of {id, name} objects for UI rendering
 */
export function getTexturePresetNames(): Array<{ id: string; name: string }> {
  return TEXTURE_PRESETS.map(preset => ({
    id: preset.id,
    name: preset.displayName,
  }))
}
