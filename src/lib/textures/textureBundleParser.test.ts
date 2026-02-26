import { describe, it, expect, afterEach, vi } from 'vitest'
import {
  createCustomPreset,
  revokeBlobURLs,
} from './textureBundleParser'
import type { TextureFileGroup } from './textureValidation'

describe('textureBundleParser', () => {
  // Track created blob URLs for cleanup
  const createdBlobURLs: string[] = []

  // Helper to create a mock File
  const createMockFile = (name: string): File => {
    const blob = new Blob(['test'], { type: 'image/png' })
    return new File([blob], name, { type: 'image/png' })
  }

  // Helper to create a complete texture file group
  const createTextureFileGroup = (): TextureFileGroup => ({
    color: createMockFile('Test_Color.png'),
    normal: createMockFile('Test_Normal.png'),
    roughness: createMockFile('Test_Roughness.png'),
    metalness: createMockFile('Test_Metalness.png'),
    ao: createMockFile('Test_AO.png'),
    displacement: null,
  })

  afterEach(() => {
    // Clean up any created blob URLs
    createdBlobURLs.forEach(url => {
      try {
        URL.revokeObjectURL(url)
      } catch (e) {
        // Ignore errors
      }
    })
    createdBlobURLs.length = 0
  })

  describe('createCustomPreset', () => {
    it('should create a custom preset from texture files', async () => {
      const files = createTextureFileGroup()
      const name = 'My Custom Texture'
      
      const result = await createCustomPreset(files, name)
      
      expect(result.preset).toBeDefined()
      expect(result.storedPreset).toBeDefined()
      expect(result.blobURLs).toBeDefined()
    })

    it('should generate unique preset ID with timestamp', async () => {
      const files = createTextureFileGroup()
      const name = 'Test Texture'
      
      const result = await createCustomPreset(files, name)
      
      expect(result.preset.id).toMatch(/^custom-\d+-test-texture$/)
      expect(result.preset.isCustom).toBe(true)
    })

    it('should sanitize preset name in ID', async () => {
      const files = createTextureFileGroup()
      const name = 'My Cool Texture!!!'
      
      const result = await createCustomPreset(files, name)
      
      // Should remove special characters and convert to kebab-case
      expect(result.preset.id).toMatch(/^custom-\d+-my-cool-texture$/)
    })

    it('should set preset display name correctly', async () => {
      const files = createTextureFileGroup()
      const name = 'Beautiful Metal'
      
      const result = await createCustomPreset(files, name)
      
      expect(result.preset.displayName).toBe('Beautiful Metal')
      expect(result.preset.name).toBe('beautiful-metal')
    })

    it('should create blob URLs for all required maps', async () => {
      const files = createTextureFileGroup()
      const name = 'Test'
      
      const result = await createCustomPreset(files, name)
      
      expect(result.blobURLs.color).toMatch(/^blob:/)
      expect(result.blobURLs.normal).toMatch(/^blob:/)
      expect(result.blobURLs.roughness).toMatch(/^blob:/)
      expect(result.blobURLs.metalness).toMatch(/^blob:/)
    })

    it('should create blob URL for optional AO map', async () => {
      const files = createTextureFileGroup()
      const name = 'Test'
      
      const result = await createCustomPreset(files, name)
      
      expect(result.blobURLs.ao).toMatch(/^blob:/)
    })

    it('should handle null displacement map', async () => {
      const files = createTextureFileGroup()
      files.displacement = null
      const name = 'Test'
      
      const result = await createCustomPreset(files, name)
      
      expect(result.blobURLs.displacement).toBeUndefined()
      expect(result.preset.maps.displacement).toBeNull()
    })

    it('should set basePath to blob:// for custom presets', async () => {
      const files = createTextureFileGroup()
      const name = 'Test'
      
      const result = await createCustomPreset(files, name)
      
      expect(result.preset.basePath).toBe('blob://')
    })

    it('should store blobs in storedPreset', async () => {
      const files = createTextureFileGroup()
      const name = 'Test'
      
      const result = await createCustomPreset(files, name)
      
      expect(result.storedPreset.files.color).toBeInstanceOf(Blob)
      expect(result.storedPreset.files.normal).toBeInstanceOf(Blob)
      expect(result.storedPreset.files.roughness).toBeInstanceOf(Blob)
      expect(result.storedPreset.files.metalness).toBeInstanceOf(Blob)
    })

    it('should set timestamp on storedPreset', async () => {
      const before = Date.now()
      const files = createTextureFileGroup()
      const name = 'Test'
      
      const result = await createCustomPreset(files, name)
      const after = Date.now()
      
      expect(result.storedPreset.timestamp).toBeGreaterThanOrEqual(before)
      expect(result.storedPreset.timestamp).toBeLessThanOrEqual(after)
    })

    it('should handle files without AO map', async () => {
      const files = createTextureFileGroup()
      files.ao = null
      const name = 'Test'
      
      const result = await createCustomPreset(files, name)
      
      expect(result.storedPreset.files.ao).toBeNull()
      expect(result.preset.maps.ao).toBeNull()
      expect(result.blobURLs.ao).toBeUndefined()
    })
  })

  describe('revokeBlobURLs', () => {
    it('should revoke all blob URLs', () => {
      // Create some blob URLs
      const blob1 = new Blob(['test'])
      const blob2 = new Blob(['test'])
      const url1 = URL.createObjectURL(blob1)
      const url2 = URL.createObjectURL(blob2)
      
      const urls = { color: url1, normal: url2 }
      
      // Mock URL.revokeObjectURL to verify it's called
      const spy = vi.spyOn(URL, 'revokeObjectURL')
      
      revokeBlobURLs(urls)
      
      expect(spy).toHaveBeenCalledWith(url1)
      expect(spy).toHaveBeenCalledWith(url2)
      
      spy.mockRestore()
    })

    it('should handle empty object', () => {
      expect(() => revokeBlobURLs({})).not.toThrow()
    })

    it('should handle undefined values', () => {
      const urls = { color: 'blob://test', normal: undefined as unknown as string }
      expect(() => revokeBlobURLs(urls)).not.toThrow()
    })

    it('should skip null values', () => {
      const urls = { color: 'blob://test', normal: null as unknown as string }
      expect(() => revokeBlobURLs(urls)).not.toThrow()
    })
  })
})
