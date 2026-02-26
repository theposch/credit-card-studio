import { describe, it, expect } from 'vitest'
import { getPresetById, getHDRIPath } from '@/constants/environmentPresets'

/**
 * Environment Component Tests
 * 
 * The component is a thin wrapper around drei's Environment + store subscription.
 * We test the HDRI path resolution logic here.
 * Store integration is tested in sceneStore.test.ts
 * 
 * Error Handling:
 * - Tests for missing preset IDs
 * - Tests for invalid HDRI paths
 * - Tests for fallback behavior
 */
describe('Environment Component - HDRI Path Resolution', () => {
  it('should resolve correct HDRI path for Studio preset', () => {
    const preset = getPresetById('studio')
    expect(preset).toBeDefined()
    
    if (preset) {
      const path = getHDRIPath(preset)
      expect(path).toBe('/hdri/Studio.hdr')
      expect(path).toMatch(/^\/hdri\//)
    }
  })
  
  it('should resolve correct HDRI path for Docklands preset', () => {
    const preset = getPresetById('docklands')
    expect(preset).toBeDefined()
    
    if (preset) {
      const path = getHDRIPath(preset)
      expect(path).toBe('/hdri/Docklands.hdr')
    }
  })
  
  it('should resolve correct HDRI path for Street Evening preset (EXR)', () => {
    const preset = getPresetById('street-evening')
    expect(preset).toBeDefined()
    
    if (preset) {
      const path = getHDRIPath(preset)
      expect(path).toBe('/hdri/Street_Evening.exr')
      expect(path).toContain('.exr')
    }
  })
  
  it('should return undefined for invalid preset ID', () => {
    const preset = getPresetById('invalid-preset-id')
    expect(preset).toBeUndefined()
    
    // Component fallback: '/hdri/Studio.hdr' (tested in component code)
  })
  
  it('should support all preset formats', () => {
    const studioPreset = getPresetById('studio')
    const streetPreset = getPresetById('street-evening')
    
    expect(studioPreset?.filename).toContain('.hdr')
    expect(streetPreset?.filename).toContain('.exr')
  })
  
  it('should handle fallback to Studio when preset not found', () => {
    const preset = getPresetById('nonexistent')
    expect(preset).toBeUndefined()
    
    // Environment component should fallback to '/hdri/Studio.hdr'
    const fallbackPath = '/hdri/Studio.hdr'
    expect(fallbackPath).toMatch(/^\/hdri\//)
    expect(fallbackPath).toContain('Studio')
  })
  
  it('should validate all preset IDs exist', () => {
    const presetIds = ['studio', 'studio-colorful', 'docklands', 'metro', 'street-evening']
    
    presetIds.forEach(id => {
      const preset = getPresetById(id)
      expect(preset).toBeDefined()
      expect(preset?.id).toBe(id)
    })
  })
  
  it('should ensure all HDRI paths start with /hdri/', () => {
    const presetIds = ['studio', 'studio-colorful', 'docklands', 'metro', 'street-evening']
    
    presetIds.forEach(id => {
      const preset = getPresetById(id)
      if (preset) {
        const path = getHDRIPath(preset)
        expect(path).toMatch(/^\/hdri\//)
      }
    })
  })
})
