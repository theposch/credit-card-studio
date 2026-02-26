import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { createPBRMaterial } from './createPBRMaterial'

describe('createPBRMaterial', () => {
  it('should create MeshPhysicalMaterial', () => {
    const material = createPBRMaterial({})
    expect(material.type).toBe('MeshPhysicalMaterial')
  })
  
  it('should apply color', () => {
    const material = createPBRMaterial({ color: '#ff0000' })
    expect(material.color.getHexString()).toBe('ff0000')
  })
  
  it('should apply PBR properties', () => {
    const material = createPBRMaterial({
      metalness: 0.8,
      roughness: 0.3,
      clearcoat: 0.5,
    })
    expect(material.metalness).toBe(0.8)
    expect(material.roughness).toBe(0.3)
    expect(material.clearcoat).toBe(0.5)
  })
  
  it('should set DoubleSide rendering', () => {
    const material = createPBRMaterial({})
    expect(material.side).toBe(THREE.DoubleSide)
  })
  
  it('should have default values', () => {
    const material = createPBRMaterial({})
    expect(material.color.getHexString()).toBe('cccccc')
    expect(material.metalness).toBe(0)
    expect(material.roughness).toBe(0.5)
  })
})
