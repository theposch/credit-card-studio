import { describe, it, expect } from 'vitest'
import { validatePBRConfig, PBR_CONSTRAINTS } from './validation'

describe('validatePBRConfig', () => {
  it('should pass through valid values unchanged', () => {
    const config = {
      metalness: 0.5,
      roughness: 0.3,
      clearcoat: 0.7,
    }

    const result = validatePBRConfig(config)

    expect(result.metalness).toBe(0.5)
    expect(result.roughness).toBe(0.3)
    expect(result.clearcoat).toBe(0.7)
  })

  it('should clamp metalness to [0, 1]', () => {
    expect(validatePBRConfig({ metalness: -0.5 }).metalness).toBe(0)
    expect(validatePBRConfig({ metalness: 1.5 }).metalness).toBe(1)
  })

  it('should clamp roughness to [0, 1]', () => {
    expect(validatePBRConfig({ roughness: -0.1 }).roughness).toBe(0)
    expect(validatePBRConfig({ roughness: 2.0 }).roughness).toBe(1)
  })

  it('should clamp clearcoat to [0, 1]', () => {
    expect(validatePBRConfig({ clearcoat: -1 }).clearcoat).toBe(0)
    expect(validatePBRConfig({ clearcoat: 5 }).clearcoat).toBe(1)
  })

  it('should clamp clearcoatRoughness to [0, 1]', () => {
    expect(validatePBRConfig({ clearcoatRoughness: -0.5 }).clearcoatRoughness).toBe(0)
    expect(validatePBRConfig({ clearcoatRoughness: 1.5 }).clearcoatRoughness).toBe(1)
  })

  it('should clamp envMapIntensity to [0, 5]', () => {
    expect(validatePBRConfig({ envMapIntensity: -1 }).envMapIntensity).toBe(0)
    expect(validatePBRConfig({ envMapIntensity: 10 }).envMapIntensity).toBe(5)
  })

  it('should clamp reflectivity to [0, 1]', () => {
    expect(validatePBRConfig({ reflectivity: -0.5 }).reflectivity).toBe(0)
    expect(validatePBRConfig({ reflectivity: 1.5 }).reflectivity).toBe(1)
  })

  it('should clamp ior to [1.0, 3.0]', () => {
    expect(validatePBRConfig({ ior: 0 }).ior).toBe(1.0)
    expect(validatePBRConfig({ ior: 5 }).ior).toBe(3.0)
  })

  it('should not mutate the input object', () => {
    const original = { metalness: 5.0 }
    validatePBRConfig(original)

    expect(original.metalness).toBe(5.0)
  })

  it('should preserve non-numeric properties like color', () => {
    const result = validatePBRConfig({ color: '#ff0000', metalness: 0.5 })

    expect(result.color).toBe('#ff0000')
    expect(result.metalness).toBe(0.5)
  })

  it('should handle empty config', () => {
    const result = validatePBRConfig({})
    expect(result).toEqual({})
  })
})

describe('PBR_CONSTRAINTS', () => {
  it('should define valid ranges for all numeric PBR properties', () => {
    expect(PBR_CONSTRAINTS.metalness).toEqual({ min: 0, max: 1 })
    expect(PBR_CONSTRAINTS.roughness).toEqual({ min: 0, max: 1 })
    expect(PBR_CONSTRAINTS.clearcoat).toEqual({ min: 0, max: 1 })
    expect(PBR_CONSTRAINTS.clearcoatRoughness).toEqual({ min: 0, max: 1 })
    expect(PBR_CONSTRAINTS.envMapIntensity).toEqual({ min: 0, max: 5 })
    expect(PBR_CONSTRAINTS.reflectivity).toEqual({ min: 0, max: 1 })
    expect(PBR_CONSTRAINTS.ior).toEqual({ min: 1.0, max: 3.0 })
  })
})
