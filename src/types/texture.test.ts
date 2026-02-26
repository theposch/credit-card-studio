import { describe, it, expect } from 'vitest'
import type { 
  UVTransform, 
  TexturePreset, 
  SurfaceTextureState,
  LoadedTextures,
  TextureLoadingState
} from './texture'

describe('Texture Types', () => {
  describe('UVTransform', () => {
    it('should have all required transform properties', () => {
      const transform: UVTransform = {
        scaleX: 1.0,
        scaleY: 1.0,
        offsetX: 0.0,
        offsetY: 0.0,
        rotation: 0.0,
      }
      
      expect(transform.scaleX).toBe(1.0)
      expect(transform.scaleY).toBe(1.0)
      expect(transform.offsetX).toBe(0.0)
      expect(transform.offsetY).toBe(0.0)
      expect(transform.rotation).toBe(0.0)
    })
  })
  
  describe('TexturePreset', () => {
    it('should allow nullable AO and displacement maps', () => {
      const preset: TexturePreset = {
        id: 'test',
        name: 'test',
        displayName: 'Test',
        basePath: '/test',
        maps: {
          color: 'color.png',
          normal: 'normal.png',
          roughness: 'roughness.png',
          metalness: 'metalness.png',
          ao: null,              // Should compile
          displacement: null,    // Should compile
        },
      }
      
      expect(preset.maps.ao).toBeNull()
      expect(preset.maps.displacement).toBeNull()
    })
    
    it('should allow non-null AO and displacement maps', () => {
      const preset: TexturePreset = {
        id: 'test',
        name: 'test',
        displayName: 'Test',
        basePath: '/test',
        maps: {
          color: 'color.png',
          normal: 'normal.png',
          roughness: 'roughness.png',
          metalness: 'metalness.png',
          ao: 'ao.png',
          displacement: 'displacement.png',
        },
      }
      
      expect(preset.maps.ao).toBe('ao.png')
      expect(preset.maps.displacement).toBe('displacement.png')
    })
  })
  
  describe('SurfaceTextureState', () => {
    it('should have all texture state properties', () => {
      const state: SurfaceTextureState = {
        presetId: 'gold-paint-metal',
        tintColor: '#ffffff',
        displacementEnabled: false,
        displacementScale: 0.05,
        uvTransform: {
          scaleX: 1.0,
          scaleY: 1.0,
          offsetX: 0.0,
          offsetY: 0.0,
          rotation: 0.0,
        },
      }
      
      expect(state.presetId).toBe('gold-paint-metal')
      expect(state.tintColor).toBe('#ffffff')
      expect(state.displacementEnabled).toBe(false)
      expect(state.displacementScale).toBe(0.05)
      expect(state.uvTransform).toBeDefined()
    })
    
    it('should allow null preset ID', () => {
      const state: SurfaceTextureState = {
        presetId: null,
        tintColor: '#ffffff',
        displacementEnabled: false,
        displacementScale: 0.05,
        uvTransform: {
          scaleX: 1.0,
          scaleY: 1.0,
          offsetX: 0.0,
          offsetY: 0.0,
          rotation: 0.0,
        },
      }
      
      expect(state.presetId).toBeNull()
    })
  })
  
  describe('LoadedTextures', () => {
    it('should allow all null textures', () => {
      const textures: LoadedTextures = {
        color: null,
        normal: null,
        roughness: null,
        metalness: null,
        ao: null,
        displacement: null,
      }
      
      expect(textures.color).toBeNull()
      expect(textures.normal).toBeNull()
      expect(textures.roughness).toBeNull()
      expect(textures.metalness).toBeNull()
      expect(textures.ao).toBeNull()
      expect(textures.displacement).toBeNull()
    })
  })
  
  describe('TextureLoadingState', () => {
    it('should have loading flag, error, and progress', () => {
      const loadingState: TextureLoadingState = {
        isLoading: true,
        error: null,
        progress: 0.5,
      }
      
      expect(loadingState.isLoading).toBe(true)
      expect(loadingState.error).toBeNull()
      expect(loadingState.progress).toBe(0.5)
    })
    
    it('should allow error message', () => {
      const loadingState: TextureLoadingState = {
        isLoading: false,
        error: 'Failed to load texture',
        progress: 0,
      }
      
      expect(loadingState.error).toBe('Failed to load texture')
    })
  })
})
