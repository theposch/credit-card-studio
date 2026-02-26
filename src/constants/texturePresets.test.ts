import { describe, it, expect } from 'vitest'
import { 
  TEXTURE_PRESETS, 
  getTexturePreset, 
  getTexturePresetNames 
} from './texturePresets'

describe('Texture Presets', () => {
  it('should have 6 texture presets', () => {
    expect(TEXTURE_PRESETS).toHaveLength(6)
  })
  
  it('should have all required maps for each preset', () => {
    TEXTURE_PRESETS.forEach(preset => {
      expect(preset.id).toBeTruthy()
      expect(preset.name).toBeTruthy()
      expect(preset.displayName).toBeTruthy()
      expect(preset.basePath).toBeTruthy()
      expect(preset.maps.color).toBeTruthy()
      expect(preset.maps.normal).toBeTruthy()
      expect(preset.maps.roughness).toBeTruthy()
      expect(preset.maps.metalness).toBeTruthy()
      // ao and displacement can be null
    })
  })
  
  it('should have unique IDs', () => {
    const ids = TEXTURE_PRESETS.map(p => p.id)
    const uniqueIds = new Set(ids)
    expect(uniqueIds.size).toBe(ids.length)
  })
  
  it('should return preset by ID', () => {
    const preset = getTexturePreset('gold-paint-metal')
    
    expect(preset).toBeDefined()
    expect(preset?.id).toBe('gold-paint-metal')
    expect(preset?.displayName).toBe('Gold Paint Metal')
  })
  
  it('should return undefined for invalid ID', () => {
    const preset = getTexturePreset('invalid-id')
    
    expect(preset).toBeUndefined()
  })
  
  it('should return all preset names for dropdown', () => {
    const names = getTexturePresetNames()
    
    expect(names).toHaveLength(6)
    expect(names[0]).toHaveProperty('id')
    expect(names[0]).toHaveProperty('name')
  })
  
  describe('Gold Paint Metal preset', () => {
    it('should exist and have correct structure', () => {
      const preset = TEXTURE_PRESETS.find(p => p.id === 'gold-paint-metal')
      
      expect(preset).toBeDefined()
      expect(preset?.displayName).toBe('Gold Paint Metal')
      expect(preset?.maps.color).toContain('BaseColor')
      expect(preset?.maps.normal).toContain('Normal')
      expect(preset?.maps.ao).toContain('AmbientOcclusion')
      expect(preset?.maps.displacement).toBeNull()
    })
    
    it('should have Poliigon naming convention', () => {
      const preset = TEXTURE_PRESETS.find(p => p.id === 'gold-paint-metal')
      
      expect(preset?.maps.color).toContain('Poliigon_')
      expect(preset?.maps.metalness).toContain('Metallic') // Poliigon uses "Metallic"
    })
  })
  
  describe('Metal 057B preset', () => {
    it('should exist and have displacement but no AO', () => {
      const preset = TEXTURE_PRESETS.find(p => p.id === 'metal-057b')
      
      expect(preset).toBeDefined()
      expect(preset?.maps.displacement).toBeTruthy()
      expect(preset?.maps.ao).toBeNull()
    })
    
    it('should use NormalGL for Three.js', () => {
      const preset = TEXTURE_PRESETS.find(p => p.id === 'metal-057b')
      
      expect(preset?.maps.normal).toContain('NormalGL')
      expect(preset?.maps.normal).not.toContain('NormalDX')
    })
  })
  
  describe('Metal 058A preset', () => {
    it('should exist', () => {
      const preset = TEXTURE_PRESETS.find(p => p.id === 'metal-058a')
      
      expect(preset).toBeDefined()
      expect(preset?.displayName).toBe('Brushed Metal 058A')
    })
  })
  
  describe('Plastic Metal 057C preset', () => {
    it('should exist', () => {
      const preset = TEXTURE_PRESETS.find(p => p.id === 'plastic-metal-057c')
      
      expect(preset).toBeDefined()
      expect(preset?.displayName).toBe('Plastic Metal 057C')
    })
  })
  
  describe('Plastic Metal 048A preset', () => {
    it('should exist', () => {
      const preset = TEXTURE_PRESETS.find(p => p.id === 'plastic-metal-048a')
      
      expect(preset).toBeDefined()
      expect(preset?.displayName).toBe('Plastic Metal 048A')
    })
  })
  
  describe('Plastic Mold Dry Blast preset', () => {
    it('should exist and have correct structure', () => {
      const preset = TEXTURE_PRESETS.find(p => p.id === 'plastic-mold-dry-blast')
      
      expect(preset).toBeDefined()
      expect(preset?.displayName).toBe('Plastic Mold (Dry Blast)')
      expect(preset?.maps.ao).toBeTruthy()
      expect(preset?.maps.displacement).toBeNull()
    })
  })
})
