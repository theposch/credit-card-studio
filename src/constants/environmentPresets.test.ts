import { describe, it, expect } from 'vitest'
import { ENVIRONMENT_PRESETS, getPresetById, getHDRIPath } from './environmentPresets'

describe('ENVIRONMENT_PRESETS', () => {
  it('should have 5 presets matching user HDRI files', () => {
    expect(ENVIRONMENT_PRESETS).toHaveLength(5)
  })
  
  it('should have Studio preset', () => {
    const studio = ENVIRONMENT_PRESETS.find(p => p.id === 'studio')
    expect(studio).toBeDefined()
    expect(studio?.name).toBe('Studio')
    expect(studio?.filename).toBe('Studio.hdr')
  })
  
  it('should have Studio Colorful preset', () => {
    const studioColor = ENVIRONMENT_PRESETS.find(p => p.id === 'studio-colorful')
    expect(studioColor).toBeDefined()
    expect(studioColor?.name).toBe('Studio Colorful')
    expect(studioColor?.filename).toBe('Studio-Colorful.hdr')
  })
  
  it('should have Docklands preset', () => {
    const docklands = ENVIRONMENT_PRESETS.find(p => p.id === 'docklands')
    expect(docklands).toBeDefined()
    expect(docklands?.name).toBe('Docklands')
    expect(docklands?.filename).toBe('Docklands.hdr')
  })
  
  it('should have Metro preset', () => {
    const metro = ENVIRONMENT_PRESETS.find(p => p.id === 'metro')
    expect(metro).toBeDefined()
    expect(metro?.name).toBe('Metro')
    expect(metro?.filename).toBe('Metro.hdr')
  })
  
  it('should have Street Evening preset', () => {
    const street = ENVIRONMENT_PRESETS.find(p => p.id === 'street-evening')
    expect(street).toBeDefined()
    expect(street?.name).toBe('Street Evening')
    expect(street?.filename).toBe('Street_Evening.exr')
  })
  
  it('should have valid default values', () => {
    ENVIRONMENT_PRESETS.forEach(preset => {
      expect(preset.id).toBeDefined()
      expect(preset.name).toBeDefined()
      expect(preset.filename).toBeDefined()
      expect(preset.defaultIntensity).toBeGreaterThan(0)
      expect(preset.defaultIntensity).toBeLessThanOrEqual(2)
    })
  })
  
  it('should support both .hdr and .exr formats', () => {
    const hdrPresets = ENVIRONMENT_PRESETS.filter(p => p.filename.endsWith('.hdr'))
    const exrPresets = ENVIRONMENT_PRESETS.filter(p => p.filename.endsWith('.exr'))
    
    expect(hdrPresets.length).toBeGreaterThan(0)
    expect(exrPresets.length).toBeGreaterThan(0)
  })
  
  it('should have unique IDs', () => {
    const ids = ENVIRONMENT_PRESETS.map(p => p.id)
    const uniqueIds = new Set(ids)
    expect(uniqueIds.size).toBe(ids.length)
  })
  
  it('should have unique filenames', () => {
    const filenames = ENVIRONMENT_PRESETS.map(p => p.filename)
    const uniqueFilenames = new Set(filenames)
    expect(uniqueFilenames.size).toBe(filenames.length)
  })
})

describe('getPresetById', () => {
  it('should return preset by ID', () => {
    const studio = getPresetById('studio')
    expect(studio).toBeDefined()
    expect(studio?.id).toBe('studio')
  })
  
  it('should return undefined for invalid ID', () => {
    const invalid = getPresetById('invalid-id')
    expect(invalid).toBeUndefined()
  })
})

describe('getHDRIPath', () => {
  it('should return correct path for preset', () => {
    const studio = ENVIRONMENT_PRESETS.find(p => p.id === 'studio')
    if (!studio) throw new Error('Studio preset not found')
    
    const path = getHDRIPath(studio)
    expect(path).toBe('/hdri/Studio.hdr')
  })
  
  it('should work with .exr files', () => {
    const street = ENVIRONMENT_PRESETS.find(p => p.id === 'street-evening')
    if (!street) throw new Error('Street Evening preset not found')
    
    const path = getHDRIPath(street)
    expect(path).toBe('/hdri/Street_Evening.exr')
  })
  
  it('should return paths starting with /hdri/', () => {
    ENVIRONMENT_PRESETS.forEach(preset => {
      const path = getHDRIPath(preset)
      expect(path).toMatch(/^\/hdri\//)
    })
  })
})
