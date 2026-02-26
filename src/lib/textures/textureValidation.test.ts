import { describe, it, expect } from 'vitest'
import {
  validateFileFormat,
  validateFileSize,
  parseTextureFiles,
} from './textureValidation'

describe('textureValidation', () => {
  // Helper to create a mock File
  const createMockFile = (name: string, size: number, type: string): File => {
    const blob = new Blob(['x'.repeat(size)], { type })
    return new File([blob], name, { type })
  }

  describe('validateFileFormat', () => {
    it('should accept .png files', () => {
      const file = createMockFile('texture.png', 1000, 'image/png')
      const result = validateFileFormat(file)
      
      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should accept .jpg files', () => {
      const file = createMockFile('texture.jpg', 1000, 'image/jpeg')
      const result = validateFileFormat(file)
      
      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should accept .jpeg files', () => {
      const file = createMockFile('texture.jpeg', 1000, 'image/jpeg')
      const result = validateFileFormat(file)
      
      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should accept .exr files', () => {
      const file = createMockFile('texture.exr', 1000, 'image/x-exr')
      const result = validateFileFormat(file)
      
      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should reject unsupported formats', () => {
      const file = createMockFile('texture.gif', 1000, 'image/gif')
      const result = validateFileFormat(file)
      
      expect(result.valid).toBe(false)
      expect(result.errors).toContain('Unsupported file format: .gif. Supported: .png, .jpg, .jpeg, .exr')
    })

    it('should reject files without extension', () => {
      const file = createMockFile('texture', 1000, 'application/octet-stream')
      const result = validateFileFormat(file)
      
      expect(result.valid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
    })
  })

  describe('validateFileSize', () => {
    it('should accept small files', () => {
      const file = createMockFile('texture.png', 5 * 1024 * 1024, 'image/png')
      const result = validateFileSize(file)

      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should accept files larger than 10MB (no hard cap)', () => {
      const file = createMockFile('texture.png', 20 * 1024 * 1024, 'image/png')
      const result = validateFileSize(file)

      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('should provide a performance warning for large files', () => {
      const file = createMockFile('texture.png', 9 * 1024 * 1024, 'image/png')
      const result = validateFileSize(file)

      expect(result.valid).toBe(true)
      expect(result.warnings.length).toBeGreaterThan(0)
    })
  })

  describe('parseTextureFiles', () => {
    it('should detect color map variations', () => {
      const files = [
        createMockFile('Material_Color.png', 1000, 'image/png'),
        createMockFile('Material_Normal.png', 1000, 'image/png'),
        createMockFile('Material_Roughness.png', 1000, 'image/png'),
        createMockFile('Material_Metalness.png', 1000, 'image/png'),
      ]
      
      const result = parseTextureFiles(files)
      
      expect(result).not.toBeNull()
      if (!result) throw new Error('Result should not be null')
      expect(result.color).toBeDefined()
      expect(result.color.name).toContain('Color')
    })

    it('should detect BaseColor variation', () => {
      const files = [
        createMockFile('Metal_BaseColor.jpg', 1000, 'image/jpeg'),
        createMockFile('Metal_Normal.jpg', 1000, 'image/jpeg'),
        createMockFile('Metal_Roughness.jpg', 1000, 'image/jpeg'),
        createMockFile('Metal_Metallic.jpg', 1000, 'image/jpeg'),
      ]
      
      const result = parseTextureFiles(files)
      
      expect(result).not.toBeNull()
      if (!result) throw new Error('Result should not be null')
      expect(result.color).toBeDefined()
      expect(result.color.name).toContain('BaseColor')
    })

    it('should detect Albedo variation', () => {
      const files = [
        createMockFile('Surface_Albedo.png', 1000, 'image/png'),
        createMockFile('Surface_Normal.png', 1000, 'image/png'),
        createMockFile('Surface_Roughness.png', 1000, 'image/png'),
        createMockFile('Surface_Metal.png', 1000, 'image/png'),
      ]
      
      const result = parseTextureFiles(files)
      
      expect(result).not.toBeNull()
      if (!result) throw new Error('Result should not be null')
      expect(result.color).toBeDefined()
      expect(result.color.name).toContain('Albedo')
    })

    it('should detect normal map variations', () => {
      const files = [
        createMockFile('Material_Color.png', 1000, 'image/png'),
        createMockFile('Material_NormalGL.png', 1000, 'image/png'),
        createMockFile('Material_Roughness.png', 1000, 'image/png'),
        createMockFile('Material_Metalness.png', 1000, 'image/png'),
      ]
      
      const result = parseTextureFiles(files)
      
      expect(result).not.toBeNull()
      if (!result) throw new Error('Result should not be null')
      expect(result.normal).toBeDefined()
      expect(result.normal.name).toContain('Normal')
    })

    it('should detect metalness/metallic variations', () => {
      const files = [
        createMockFile('Mat_Color.png', 1000, 'image/png'),
        createMockFile('Mat_Normal.png', 1000, 'image/png'),
        createMockFile('Mat_Roughness.png', 1000, 'image/png'),
        createMockFile('Mat_Metallic.png', 1000, 'image/png'),
      ]
      
      const result = parseTextureFiles(files)
      
      expect(result).not.toBeNull()
      if (!result) throw new Error('Result should not be null')
      expect(result.metalness).toBeDefined()
    })

    it('should handle optional AO map', () => {
      const files = [
        createMockFile('Material_Color.png', 1000, 'image/png'),
        createMockFile('Material_Normal.png', 1000, 'image/png'),
        createMockFile('Material_Roughness.png', 1000, 'image/png'),
        createMockFile('Material_Metalness.png', 1000, 'image/png'),
        createMockFile('Material_AO.png', 1000, 'image/png'),
      ]
      
      const result = parseTextureFiles(files)
      
      expect(result).not.toBeNull()
      if (!result) throw new Error('Result should not be null')
      expect(result.ao).toBeDefined()
      expect(result.ao?.name).toContain('AO')
    })

    it('should handle optional displacement map', () => {
      const files = [
        createMockFile('Material_Color.png', 1000, 'image/png'),
        createMockFile('Material_Normal.png', 1000, 'image/png'),
        createMockFile('Material_Roughness.png', 1000, 'image/png'),
        createMockFile('Material_Metalness.png', 1000, 'image/png'),
        createMockFile('Material_Displacement.png', 1000, 'image/png'),
      ]
      
      const result = parseTextureFiles(files)
      
      expect(result).not.toBeNull()
      if (!result) throw new Error('Result should not be null')
      expect(result.displacement).toBeDefined()
      expect(result.displacement?.name).toContain('Displacement')
    })

    it('should return null if color map is missing', () => {
      const files = [
        createMockFile('Material_Normal.png', 1000, 'image/png'),
        createMockFile('Material_Roughness.png', 1000, 'image/png'),
        createMockFile('Material_Metalness.png', 1000, 'image/png'),
      ]
      
      const result = parseTextureFiles(files)
      
      expect(result).toBeNull()
    })

    it('should return null if normal map is missing', () => {
      const files = [
        createMockFile('Material_Color.png', 1000, 'image/png'),
        createMockFile('Material_Roughness.png', 1000, 'image/png'),
        createMockFile('Material_Metalness.png', 1000, 'image/png'),
      ]
      
      const result = parseTextureFiles(files)
      
      expect(result).toBeNull()
    })

    it('should return null if roughness map is missing', () => {
      const files = [
        createMockFile('Material_Color.png', 1000, 'image/png'),
        createMockFile('Material_Normal.png', 1000, 'image/png'),
        createMockFile('Material_Metalness.png', 1000, 'image/png'),
      ]
      
      const result = parseTextureFiles(files)
      
      expect(result).toBeNull()
    })

    it('should allow metalness map to be missing (optional for non-metallic materials)', () => {
      const files = [
        createMockFile('Wood_Color.png', 1000, 'image/png'),
        createMockFile('Wood_Normal.png', 1000, 'image/png'),
        createMockFile('Wood_Roughness.png', 1000, 'image/png'),
      ]
      
      const result = parseTextureFiles(files)
      
      expect(result).not.toBeNull()
      expect(result?.color.name).toBe('Wood_Color.png')
      expect(result?.normal.name).toBe('Wood_Normal.png')
      expect(result?.roughness.name).toBe('Wood_Roughness.png')
      expect(result?.metalness).toBeNull()
    })

    it('should handle files with complete PBR set', () => {
      const files = [
        createMockFile('Metal_BaseColor.jpg', 1000, 'image/jpeg'),
        createMockFile('Metal_Normal.jpg', 1000, 'image/jpeg'),
        createMockFile('Metal_Roughness.jpg', 1000, 'image/jpeg'),
        createMockFile('Metal_Metallic.jpg', 1000, 'image/jpeg'),
        createMockFile('Metal_AO.jpg', 1000, 'image/jpeg'),
        createMockFile('Metal_Displacement.jpg', 1000, 'image/jpeg'),
      ]
      
      const result = parseTextureFiles(files)
      
      expect(result).not.toBeNull()
      if (!result) throw new Error('Result should not be null')
      expect(result.color).toBeDefined()
      expect(result.normal).toBeDefined()
      expect(result.roughness).toBeDefined()
      expect(result.metalness).toBeDefined()
      expect(result.ao).toBeDefined()
      expect(result.displacement).toBeDefined()
    })

    it('should ignore unrecognized files', () => {
      const files = [
        createMockFile('Material_Color.png', 1000, 'image/png'),
        createMockFile('Material_Normal.png', 1000, 'image/png'),
        createMockFile('Material_Roughness.png', 1000, 'image/png'),
        createMockFile('Material_Metalness.png', 1000, 'image/png'),
        createMockFile('README.txt', 1000, 'text/plain'),
        createMockFile('Preview.jpg', 1000, 'image/jpeg'),
      ]
      
      const result = parseTextureFiles(files)
      
      expect(result).not.toBeNull()
      // Should still find the 4 required maps
    })
  })
})
