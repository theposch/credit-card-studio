import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { MATERIAL_PRESETS, getMaterialConfig } from './materialPresets'
import { createPBRMaterial, updatePBRMaterial } from './createPBRMaterial'
import type { MaterialPresetName } from '@/types'

describe('MATERIAL_PRESETS', () => {
  it('should have glossyPlastic preset', () => {
    const preset = MATERIAL_PRESETS.glossyPlastic
    expect(preset.displayName).toBe('Glossy Plastic')
    expect(preset.config.metalness).toBeLessThan(0.1)
    expect(preset.config.roughness).toBeLessThan(0.3)
  })
  
  it('should have mattePlastic preset', () => {
    const preset = MATERIAL_PRESETS.mattePlastic
    expect(preset.displayName).toBe('Matte Plastic')
    expect(preset.config.metalness).toBeLessThan(0.1)
    expect(preset.config.roughness).toBeGreaterThan(0.7)
  })
  
  it('should have brushedMetal preset', () => {
    const preset = MATERIAL_PRESETS.brushedMetal
    expect(preset.displayName).toBe('Brushed Metal')
    expect(preset.config.metalness).toBeGreaterThan(0.9)
  })
  
  it('should have carbonFiber preset', () => {
    const preset = MATERIAL_PRESETS.carbonFiber
    expect(preset.displayName).toBe('Carbon Fiber')
    expect(preset.config.color).toBeDefined()
  })
})

describe('getMaterialConfig', () => {
  it('should return config for valid preset', () => {
    const config = getMaterialConfig('glossyPlastic')
    expect(config).toBeDefined()
    expect(config.metalness).toBeLessThan(0.1)
  })
  
  it('should return glossyPlastic as default', () => {
    const config = getMaterialConfig('invalid' as unknown as MaterialPresetName)
    expect(config).toEqual(MATERIAL_PRESETS.glossyPlastic.config)
  })
})

describe('updatePBRMaterial', () => {
  it('should update color without creating a new material', () => {
    const material = createPBRMaterial({ color: '#ff0000' })
    const same = updatePBRMaterial(material, { color: '#00ff00' })

    expect(same).toBe(material) // Same object reference
    expect(material.color.getHexString()).toBe('00ff00')
  })

  it('should update metalness in place', () => {
    const material = createPBRMaterial({ metalness: 0.0 })
    updatePBRMaterial(material, { metalness: 0.8 })

    expect(material.metalness).toBe(0.8)
  })

  it('should update roughness in place', () => {
    const material = createPBRMaterial({ roughness: 0.5 })
    updatePBRMaterial(material, { roughness: 0.1 })

    expect(material.roughness).toBe(0.1)
  })

  it('should update clearcoat in place', () => {
    const material = createPBRMaterial({ clearcoat: 0.0 })
    updatePBRMaterial(material, { clearcoat: 0.7, clearcoatRoughness: 0.3 })

    expect(material.clearcoat).toBe(0.7)
    expect(material.clearcoatRoughness).toBe(0.3)
  })

  it('should update envMapIntensity and reflectivity in place', () => {
    const material = createPBRMaterial({ envMapIntensity: 1.0, reflectivity: 0.5 })
    updatePBRMaterial(material, { envMapIntensity: 1.5, reflectivity: 0.9 })

    expect(material.envMapIntensity).toBe(1.5)
    expect(material.reflectivity).toBeCloseTo(0.9)
  })

  it('should update ior in place', () => {
    const material = createPBRMaterial({ ior: 1.5 })
    updatePBRMaterial(material, { ior: 2.0 })

    expect(material.ior).toBe(2.0)
  })

  it('should return the same material reference', () => {
    const material = createPBRMaterial()
    const result = updatePBRMaterial(material, { metalness: 0.5 })

    expect(result).toBe(material)
  })

  it('should only update provided properties, leaving others unchanged', () => {
    const material = createPBRMaterial({
      color: '#ff0000',
      metalness: 0.0,
      roughness: 0.2,
      clearcoat: 0.5,
    })

    updatePBRMaterial(material, { metalness: 1.0 })

    expect(material.metalness).toBe(1.0)
    expect(material.roughness).toBe(0.2) // unchanged
    expect(material.clearcoat).toBe(0.5) // unchanged
    expect(material.color.getHexString()).toBe('ff0000') // unchanged
  })

  it('should preserve existing texture maps', () => {
    const material = createPBRMaterial({ color: '#ff0000' })
    const mockTexture = new THREE.Texture()
    material.map = mockTexture

    updatePBRMaterial(material, { color: '#00ff00' })

    expect(material.map).toBe(mockTexture) // texture preserved
    mockTexture.dispose()
  })
})
