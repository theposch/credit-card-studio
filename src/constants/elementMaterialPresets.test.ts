import { describe, it, expect } from 'vitest'
import {
  DEFAULT_ELEMENT_MATERIAL,
  ELEMENT_MATERIAL_PRESETS,
  PRESET_LABELS,
  PRESET_KEYS,
} from './elementMaterialPresets'

describe('elementMaterialPresets', () => {
  it('should have a default material with all required properties', () => {
    expect(DEFAULT_ELEMENT_MATERIAL).toHaveProperty('color')
    expect(DEFAULT_ELEMENT_MATERIAL).toHaveProperty('metalness')
    expect(DEFAULT_ELEMENT_MATERIAL).toHaveProperty('roughness')
    expect(DEFAULT_ELEMENT_MATERIAL).toHaveProperty('clearcoat')
    expect(DEFAULT_ELEMENT_MATERIAL).toHaveProperty('clearcoatRoughness')
    expect(DEFAULT_ELEMENT_MATERIAL).toHaveProperty('iridescence')
    expect(DEFAULT_ELEMENT_MATERIAL).toHaveProperty('iridescenceIOR')
    expect(DEFAULT_ELEMENT_MATERIAL).toHaveProperty('iridescenceThicknessRange')
  })

  it('should have four named presets', () => {
    expect(PRESET_KEYS).toHaveLength(4)
    expect(PRESET_KEYS).toContain('goldFoil')
    expect(PRESET_KEYS).toContain('silverFoil')
    expect(PRESET_KEYS).toContain('copperFoil')
    expect(PRESET_KEYS).toContain('holographic')
  })

  it('should have display labels for all presets', () => {
    for (const key of PRESET_KEYS) {
      expect(PRESET_LABELS[key]).toBeTruthy()
    }
  })

  it('should have metallic properties for foil presets', () => {
    expect(ELEMENT_MATERIAL_PRESETS.goldFoil.metalness).toBeGreaterThan(0.8)
    expect(ELEMENT_MATERIAL_PRESETS.silverFoil.metalness).toBeGreaterThan(0.8)
    expect(ELEMENT_MATERIAL_PRESETS.copperFoil.metalness).toBeGreaterThan(0.8)
  })

  it('should have iridescence enabled for holographic preset', () => {
    expect(ELEMENT_MATERIAL_PRESETS.holographic.iridescence).toBeGreaterThan(0)
    expect(ELEMENT_MATERIAL_PRESETS.holographic.iridescenceIOR).toBeGreaterThan(1.0)
  })

  it('should have frozen default material to prevent mutation', () => {
    expect(Object.isFrozen(DEFAULT_ELEMENT_MATERIAL)).toBe(true)
  })

  it('should have frozen preset materials to prevent mutation', () => {
    for (const key of PRESET_KEYS) {
      expect(Object.isFrozen(ELEMENT_MATERIAL_PRESETS[key])).toBe(true)
    }
  })

  it('default material should have non-metallic properties', () => {
    expect(DEFAULT_ELEMENT_MATERIAL.metalness).toBe(0)
    expect(DEFAULT_ELEMENT_MATERIAL.iridescence).toBe(0)
  })
})
