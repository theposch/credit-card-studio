import { describe, it, expect } from 'vitest'
import type { EnvironmentSettings, EnvironmentPreset } from './environment'

describe('EnvironmentSettings', () => {
  it('should have required properties for preset type', () => {
    const settings: EnvironmentSettings = {
      type: 'preset',
      presetId: 'studio',
      intensity: 1,
      fillIntensity: 0,
      backgroundVisible: true,
      backgroundIntensity: 1
    }
    
    expect(settings.type).toBe('preset')
    expect(settings.presetId).toBe('studio')
    expect(settings.intensity).toBe(1)
    expect(settings.backgroundVisible).toBe(true)
    expect(settings.backgroundIntensity).toBe(1)
  })
  
  it('should support custom HDRI type', () => {
    const settings: EnvironmentSettings = {
      type: 'custom',
      customHDRI: '/path/to/custom.hdr',
      intensity: 1.5,
      fillIntensity: 0,
      backgroundVisible: false,
      backgroundIntensity: 0.5
    }
    
    expect(settings.type).toBe('custom')
    expect(settings.customHDRI).toBe('/path/to/custom.hdr')
    expect(settings.intensity).toBe(1.5)
    expect(settings.backgroundVisible).toBe(false)
    expect(settings.backgroundIntensity).toBe(0.5)
  })
  
  it('should support intensity range from 0 to 2', () => {
    const settings: EnvironmentSettings = {
      type: 'preset',
      presetId: 'docklands',
      intensity: 1.5,
      fillIntensity: 0,
      backgroundVisible: true,
      backgroundIntensity: 1
    }
    
    expect(settings.intensity).toBeGreaterThanOrEqual(0)
    expect(settings.intensity).toBeLessThanOrEqual(2)
  })
})

describe('EnvironmentPreset', () => {
  it('should have all required properties', () => {
    const preset: EnvironmentPreset = {
      id: 'studio',
      name: 'Studio',
      filename: 'Studio.hdr',
      defaultIntensity: 1.0
    }
    
    expect(preset.id).toBe('studio')
    expect(preset.name).toBe('Studio')
    expect(preset.filename).toBe('Studio.hdr')
    expect(preset.defaultIntensity).toBe(1.0)
  })
  
  it('should support different file formats', () => {
    const hdrPreset: EnvironmentPreset = {
      id: 'studio',
      name: 'Studio',
      filename: 'Studio.hdr',
      defaultIntensity: 1.0
    }
    
    const exrPreset: EnvironmentPreset = {
      id: 'street-evening',
      name: 'Street Evening',
      filename: 'Street_Evening.exr',
      defaultIntensity: 1.3
    }
    
    expect(hdrPreset.filename).toContain('.hdr')
    expect(exrPreset.filename).toContain('.exr')
  })
})
