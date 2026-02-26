import { describe, it, expect } from 'vitest'
import { suggestTextureMappings, validateMapping } from './textureMapping'

describe('textureMapping', () => {
  describe('suggestTextureMappings', () => {
    it('should return all candidates for each texture type', () => {
      const files = [
        new File([], 'Wood_Color.jpg'),
        new File([], 'Wood_BaseColor.jpg'), // Another color candidate
        new File([], 'Wood_Normal.jpg'),
        new File([], 'Wood_Roughness.jpg'),
        new File([], 'Wood_Metalness.jpg'),
      ]
      
      const suggestions = suggestTextureMappings(files)
      
      // Should have 2 color candidates
      expect(suggestions.color.candidates).toHaveLength(2)
      expect(suggestions.color.candidates[0]?.name).toBe('Wood_Color.jpg')
      expect(suggestions.color.candidates[1]?.name).toBe('Wood_BaseColor.jpg')
      
      // Should auto-select first candidate
      expect(suggestions.color.selected?.name).toBe('Wood_Color.jpg')
    })
    
    it('should prioritize specific keywords over generic ones', () => {
      const files = [
        new File([], 'Metal048A.png'), // Has "metal" but not specific
        new File([], 'Metal048A_Metalness.jpg'), // Specific metalness map
        new File([], 'Material_Metallic.jpg'), // Another specific one
      ]
      
      const suggestions = suggestTextureMappings(files)
      
      // Should have all 3 as candidates
      expect(suggestions.metalness.candidates).toHaveLength(3)
      
      // Should prioritize the specific ones (with _Metalness or _Metallic)
      expect(suggestions.metalness.selected?.name).toBe('Metal048A_Metalness.jpg')
    })
    
    it('should mark required vs optional slots correctly', () => {
      const files = [
        new File([], 'Tex_Color.jpg'),
        new File([], 'Tex_Normal.jpg'),
        new File([], 'Tex_Roughness.jpg'),
        new File([], 'Tex_Metalness.jpg'),
        new File([], 'Tex_AO.jpg'),
      ]
      
      const suggestions = suggestTextureMappings(files)
      
      // Required: Color, Normal, Roughness
      expect(suggestions.color.required).toBe(true)
      expect(suggestions.normal.required).toBe(true)
      expect(suggestions.roughness.required).toBe(true)
      
      // Optional: Metalness (non-metallic materials), AO, Displacement
      expect(suggestions.metalness.required).toBe(false)
      expect(suggestions.ao.required).toBe(false)
      expect(suggestions.displacement.required).toBe(false)
    })
    
    it('should handle files with no clear type', () => {
      const files = [
        new File([], 'preview.png'), // No texture keyword
        new File([], 'Material_Color.jpg'),
        new File([], 'Material_Normal.jpg'),
        new File([], 'Material_Roughness.jpg'),
        new File([], 'Material_Metalness.jpg'),
      ]
      
      const suggestions = suggestTextureMappings(files)
      
      // preview.png should not appear in any slot
      expect(suggestions.color.candidates.some(f => f.name === 'preview.png')).toBe(false)
    })
    
    it('should detect small preview images and deprioritize them', () => {
      // Create files with size metadata
      const smallPreview = new File(['x'.repeat(100 * 1024)], 'Metal048A.png') // 100KB
      const realTexture = new File(['x'.repeat(500 * 1024)], 'Metal048A_Metalness.jpg') // 500KB
      
      const suggestions = suggestTextureMappings([smallPreview, realTexture])
      
      // Real texture should be selected despite alphabetical order
      expect(suggestions.metalness.selected?.name).toBe('Metal048A_Metalness.jpg')
    })
  })
  
  describe('validateMapping', () => {
    it('should return valid if all required slots are filled', () => {
      const mapping = {
        color: new File([], 'Color.jpg'),
        normal: new File([], 'Normal.jpg'),
        roughness: new File([], 'Roughness.jpg'),
        metalness: new File([], 'Metalness.jpg'),
        ao: null,
        displacement: null,
      }
      
      const result = validateMapping(mapping)
      
      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })
    
    it('should return error if required slot is missing', () => {
      const mapping = {
        color: null, // Missing required
        normal: new File([], 'Normal.jpg'),
        roughness: new File([], 'Roughness.jpg'),
        metalness: new File([], 'Metalness.jpg'),
        ao: null,
        displacement: null,
      }
      
      const result = validateMapping(mapping)
      
      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Color map is required')
    })
    
    it('should allow metalness to be optional (for non-metallic materials)', () => {
      const mapping = {
        color: new File([], 'Color.jpg'),
        normal: new File([], 'Normal.jpg'),
        roughness: new File([], 'Roughness.jpg'),
        metalness: null, // Optional - material might not be metallic
        ao: null,
        displacement: null,
      }
      
      const result = validateMapping(mapping)
      
      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })
    
    it('should allow optional slots (ao, displacement, metalness) to be null', () => {
      const mapping = {
        color: new File([], 'Color.jpg'),
        normal: new File([], 'Normal.jpg'),
        roughness: new File([], 'Roughness.jpg'),
        metalness: null, // Optional
        ao: null, // Optional
        displacement: null, // Optional
      }
      
      const result = validateMapping(mapping)
      
      expect(result.valid).toBe(true)
    })
  })
})
