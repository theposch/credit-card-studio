import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type * as ThreeTypes from 'three'
import type { TexturePreset, LoadedTextures } from '@/types/texture'

// Mock THREE.TextureLoader before importing
const mockLoad = vi.fn()
const mockTexture = {
  colorSpace: 3001, // THREE.SRGBColorSpace
  wrapS: 1000, // THREE.RepeatWrapping
  wrapT: 1000,
  minFilter: 1008, // THREE.LinearMipmapLinearFilter
  magFilter: 1006, // THREE.LinearFilter
  anisotropy: 16,
  generateMipmaps: true,
  dispose: vi.fn(),
}

vi.mock('three', async () => {
  const actual = await vi.importActual('three')
  return {
    ...actual,
    TextureLoader: vi.fn(() => ({
      load: mockLoad,
    })),
  }
})

// Now import after mock is set up
const { loadTexture, loadTextureSet, disposeTextureSet } = await import('./textureLoader')
const THREE = await import('three')

describe('textureLoader', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockLoad.mockImplementation((_url, onLoad) => {
      // Simulate successful load
      setTimeout(() => {
        const texture = { ...mockTexture }
        onLoad(texture)
      }, 0)
      return mockTexture
    })
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('loadTexture', () => {
    it('should load texture successfully', async () => {
      const texture = await loadTexture('/test/color.jpg', 'color')
      
      expect(texture).toBeDefined()
      expect(mockLoad).toHaveBeenCalledWith(
        '/test/color.jpg',
        expect.any(Function),
        expect.any(Function),
        expect.any(Function)
      )
    })
    
    it('should set sRGB color space for color maps', async () => {
      mockLoad.mockImplementation((_url, onLoad) => {
        const texture = { ...mockTexture }
        onLoad(texture)
        return texture
      })
      
      const texture = await loadTexture('/test/BaseColor.jpg', 'color')
      
      expect(texture.colorSpace).toBe(THREE.SRGBColorSpace)
    })
    
    it('should set linear color space for roughness maps', async () => {
      mockLoad.mockImplementation((_url, onLoad) => {
        const texture = { ...mockTexture }
        onLoad(texture)
        return texture
      })
      
      const texture = await loadTexture('/test/Roughness.jpg', 'roughness')
      
      expect(texture.colorSpace).toBe(THREE.LinearSRGBColorSpace)
    })
    
    it('should configure texture wrapping for tiling', async () => {
      const texture = await loadTexture('/test/color.jpg', 'color')
      
      expect(texture.wrapS).toBe(THREE.RepeatWrapping)
      expect(texture.wrapT).toBe(THREE.RepeatWrapping)
    })
    
    it('should set anisotropy for quality', async () => {
      const texture = await loadTexture('/test/color.jpg', 'color')
      
      expect(texture.anisotropy).toBe(16)
    })
    
    it('should call progress callback', async () => {
      const onProgress = vi.fn()
      
      mockLoad.mockImplementation((_url, onLoad, onProgressCallback) => {
        onProgressCallback({ loaded: 500, total: 1000, lengthComputable: true })
        onLoad({ ...mockTexture })
        return mockTexture
      })
      
      await loadTexture('/test/color.jpg', 'color', onProgress)
      
      expect(onProgress).toHaveBeenCalledWith(0.5)
    })
    
    it('should reject on error', async () => {
      mockLoad.mockImplementation((_url, _onLoad, _onProgress, onError) => {
        onError(new Error('Load failed'))
        return mockTexture
      })
      
      await expect(loadTexture('/test/invalid.jpg', 'color')).rejects.toThrow()
    })
  })
  
  describe('loadTextureSet', () => {
    const mockPreset: TexturePreset = {
      id: 'test',
      name: 'test',
      displayName: 'Test',
      basePath: '/test',
      maps: {
        color: 'Color.png',
        normal: 'Normal.png',
        roughness: 'Roughness.png',
        metalness: 'Metalness.png',
        ao: 'AO.png',
        displacement: 'Displacement.png',
      },
    }
    
    beforeEach(() => {
      mockLoad.mockImplementation((_url, onLoad) => {
        setTimeout(() => {
          onLoad({ ...mockTexture })
        }, 0)
        return mockTexture
      })
    })
    
    it('should load all texture maps', async () => {
      const textures = await loadTextureSet(mockPreset)
      
      expect(textures.color).toBeDefined()
      expect(textures.normal).toBeDefined()
      expect(textures.roughness).toBeDefined()
      expect(textures.metalness).toBeDefined()
      expect(textures.ao).toBeDefined()
      expect(textures.displacement).toBeDefined()
    })
    
    it('should handle null AO map', async () => {
      const presetWithoutAO: TexturePreset = {
        ...mockPreset,
        maps: { ...mockPreset.maps, ao: null },
      }
      
      const textures = await loadTextureSet(presetWithoutAO)
      
      expect(textures.ao).toBeNull()
      expect(textures.color).toBeDefined()
    })
    
    it('should handle null displacement map', async () => {
      const presetWithoutDisplacement: TexturePreset = {
        ...mockPreset,
        maps: { ...mockPreset.maps, displacement: null },
      }
      
      const textures = await loadTextureSet(presetWithoutDisplacement)
      
      expect(textures.displacement).toBeNull()
      expect(textures.color).toBeDefined()
    })
    
    it('should report progress as maps load', async () => {
      const onProgress = vi.fn()
      
      await loadTextureSet(mockPreset, onProgress)
      
      expect(onProgress).toHaveBeenCalled()
      // Should report 1.0 (100%) at the end
      expect(onProgress).toHaveBeenLastCalledWith(1.0)
    })
    
    it('should load maps in parallel', async () => {
      const startTime = Date.now()
      
      await loadTextureSet(mockPreset)
      
      const duration = Date.now() - startTime
      // If sequential, would take 6x the delay, parallel should be ~1x
      expect(duration).toBeLessThan(100) // Should be very fast with mocks
    })
    
    it('should handle custom presets with blob URLs', async () => {
      const customPreset: TexturePreset = {
        id: 'custom-1',
        name: 'custom-wood',
        displayName: 'Custom Wood',
        basePath: 'blob://',
        isCustom: true,
        maps: {
          color: 'blob:http://localhost:5173/abc123',
          normal: 'blob:http://localhost:5173/def456',
          roughness: 'blob:http://localhost:5173/ghi789',
          metalness: 'blob:http://localhost:5173/jkl012',
          ao: null,
          displacement: null,
        },
      }
      
      await loadTextureSet(customPreset)
      
      // Should use blob URLs directly, not concatenate with basePath
      expect(mockLoad).toHaveBeenCalledWith(
        'blob:http://localhost:5173/abc123',
        expect.any(Function),
        expect.any(Function),
        expect.any(Function)
      )
      expect(mockLoad).toHaveBeenCalledWith(
        'blob:http://localhost:5173/def456',
        expect.any(Function),
        expect.any(Function),
        expect.any(Function)
      )
    })
  })
  
  describe('disposeTextureSet', () => {
    it('should dispose all textures', () => {
      const disposeSpy1 = vi.fn()
      const disposeSpy2 = vi.fn()
      const disposeSpy3 = vi.fn()
      
      const mockTextures: LoadedTextures = {
        color: { dispose: disposeSpy1 } as unknown as ThreeTypes.Texture,
        normal: { dispose: disposeSpy2 } as unknown as ThreeTypes.Texture,
        roughness: { dispose: disposeSpy3 } as unknown as ThreeTypes.Texture,
        metalness: null,
        ao: null,
        displacement: null,
      }
      
      disposeTextureSet(mockTextures)
      
      expect(disposeSpy1).toHaveBeenCalled()
      expect(disposeSpy2).toHaveBeenCalled()
      expect(disposeSpy3).toHaveBeenCalled()
    })
    
    it('should handle null textures gracefully', () => {
      const mockTextures: LoadedTextures = {
        color: null,
        normal: null,
        roughness: null,
        metalness: null,
        ao: null,
        displacement: null,
      }
      
      // Should not throw
      expect(() => disposeTextureSet(mockTextures)).not.toThrow()
    })
  })
})
