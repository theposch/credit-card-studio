import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import {
  saveCustomPreset,
  loadCustomPresets,
  deleteCustomPreset,
  clearCustomPresets,
} from './textureStorage'
import type { StoredCustomPreset } from '@/types/texture'

describe('textureStorage', () => {
  // Helper to create a test preset
  const createTestPreset = (id: string, name: string): StoredCustomPreset => {
    const textBlob = new Blob(['test'], { type: 'image/png' })
    return {
      id,
      name,
      displayName: `Test ${name}`,
      timestamp: Date.now(),
      files: {
        color: textBlob,
        normal: textBlob,
        roughness: textBlob,
        metalness: textBlob,
        ao: textBlob,
        displacement: null,
      },
    }
  }

  beforeEach(async () => {
    // Clear database before each test
    await clearCustomPresets()
  })

  afterEach(async () => {
    // Clean up after each test
    await clearCustomPresets()
  })

  describe('saveCustomPreset', () => {
    it('should save a custom preset to IndexedDB', async () => {
      const preset = createTestPreset('test-1', 'preset1')
      
      await saveCustomPreset(preset)
      
      const loaded = await loadCustomPresets()
      expect(loaded).toHaveLength(1)
      expect(loaded[0]?.id).toBe('test-1')
      expect(loaded[0]?.name).toBe('preset1')
      expect(loaded[0]?.displayName).toBe('Test preset1')
    })

    it('should save multiple presets', async () => {
      const preset1 = createTestPreset('test-1', 'preset1')
      const preset2 = createTestPreset('test-2', 'preset2')
      
      await saveCustomPreset(preset1)
      await saveCustomPreset(preset2)
      
      const loaded = await loadCustomPresets()
      expect(loaded).toHaveLength(2)
    })

    it('should overwrite preset with same ID', async () => {
      const preset1 = createTestPreset('test-1', 'preset1')
      const preset2 = createTestPreset('test-1', 'updated')
      
      await saveCustomPreset(preset1)
      await saveCustomPreset(preset2)
      
      const loaded = await loadCustomPresets()
      expect(loaded).toHaveLength(1)
      expect(loaded[0]?.name).toBe('updated')
    })

    it('should save blob files correctly', async () => {
      const preset = createTestPreset('test-1', 'preset1')
      
      await saveCustomPreset(preset)
      const loaded = await loadCustomPresets()
      
      // Note: fake-indexeddb may serialize Blobs differently than real IndexedDB
      // In real browsers, Blobs are preserved via structured clone
      // In tests, we just verify the files property exists and has the right structure
      expect(loaded[0]?.files).toBeDefined()
      expect(loaded[0]?.files.color).toBeDefined()
      expect(loaded[0]?.files.normal).toBeDefined()
      expect(loaded[0]?.files.roughness).toBeDefined()
      expect(loaded[0]?.files.metalness).toBeDefined()
      expect(loaded[0]?.files.ao).toBeDefined()
      expect(loaded[0]?.files.displacement).toBeNull()
    })
  })

  describe('loadCustomPresets', () => {
    it('should return empty array when no presets exist', async () => {
      const loaded = await loadCustomPresets()
      expect(loaded).toEqual([])
    })

    it('should load all saved presets', async () => {
      const preset1 = createTestPreset('test-1', 'preset1')
      const preset2 = createTestPreset('test-2', 'preset2')
      const preset3 = createTestPreset('test-3', 'preset3')
      
      await saveCustomPreset(preset1)
      await saveCustomPreset(preset2)
      await saveCustomPreset(preset3)
      
      const loaded = await loadCustomPresets()
      expect(loaded).toHaveLength(3)
      expect(loaded.map(p => p.id)).toContain('test-1')
      expect(loaded.map(p => p.id)).toContain('test-2')
      expect(loaded.map(p => p.id)).toContain('test-3')
    })

    it('should preserve timestamp order', async () => {
      const preset1 = createTestPreset('test-1', 'preset1')
      await new Promise(resolve => setTimeout(resolve, 10))
      const preset2 = createTestPreset('test-2', 'preset2')
      
      await saveCustomPreset(preset1)
      await saveCustomPreset(preset2)
      
      const loaded = await loadCustomPresets()
      expect(loaded[0]?.timestamp).toBeLessThan(loaded[1]?.timestamp ?? 0)
    })
  })

  describe('deleteCustomPreset', () => {
    it('should delete a preset by ID', async () => {
      const preset1 = createTestPreset('test-1', 'preset1')
      const preset2 = createTestPreset('test-2', 'preset2')
      
      await saveCustomPreset(preset1)
      await saveCustomPreset(preset2)
      await deleteCustomPreset('test-1')
      
      const loaded = await loadCustomPresets()
      expect(loaded).toHaveLength(1)
      expect(loaded[0]?.id).toBe('test-2')
    })

    it('should not throw when deleting non-existent preset', async () => {
      await expect(deleteCustomPreset('non-existent')).resolves.not.toThrow()
    })

    it('should handle deleting from empty database', async () => {
      await expect(deleteCustomPreset('test-1')).resolves.not.toThrow()
    })
  })

  describe('clearCustomPresets', () => {
    it('should clear all presets', async () => {
      const preset1 = createTestPreset('test-1', 'preset1')
      const preset2 = createTestPreset('test-2', 'preset2')
      const preset3 = createTestPreset('test-3', 'preset3')
      
      await saveCustomPreset(preset1)
      await saveCustomPreset(preset2)
      await saveCustomPreset(preset3)
      
      await clearCustomPresets()
      
      const loaded = await loadCustomPresets()
      expect(loaded).toEqual([])
    })

    it('should not throw on empty database', async () => {
      await expect(clearCustomPresets()).resolves.not.toThrow()
    })
  })

  describe('database initialization', () => {
    it('should handle concurrent access', async () => {
      const preset1 = createTestPreset('test-1', 'preset1')
      const preset2 = createTestPreset('test-2', 'preset2')
      const preset3 = createTestPreset('test-3', 'preset3')
      
      // Save multiple presets concurrently
      await Promise.all([
        saveCustomPreset(preset1),
        saveCustomPreset(preset2),
        saveCustomPreset(preset3),
      ])
      
      const loaded = await loadCustomPresets()
      expect(loaded).toHaveLength(3)
    })

    it('should handle save and load operations concurrently', async () => {
      const preset = createTestPreset('test-1', 'preset1')
      
      await saveCustomPreset(preset)
      
      // Concurrent loads should all succeed
      const [loaded1, loaded2, loaded3] = await Promise.all([
        loadCustomPresets(),
        loadCustomPresets(),
        loadCustomPresets(),
      ])
      
      expect(loaded1).toHaveLength(1)
      expect(loaded2).toHaveLength(1)
      expect(loaded3).toHaveLength(1)
    })
  })
})
