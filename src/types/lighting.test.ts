import { describe, it, expect } from 'vitest'
import type { LightSettings } from './lighting'
import { DEFAULT_LIGHTING } from './lighting'

describe('LightSettings', () => {
  it('should have stable ID for animation', () => {
    const light: LightSettings = {
      id: 'key-light',
      type: 'directional',
      position: [5, 10, 5],
      intensity: 1.5,
      color: '#ffffff',
      enabled: true
    }
    
    expect(light.id).toBe('key-light')
    expect(light.type).toBe('directional')
    expect(light.position).toEqual([5, 10, 5])
    expect(light.intensity).toBe(1.5)
    expect(light.color).toBe('#ffffff')
    expect(light.enabled).toBe(true)
  })
  
  it('should support directional light with shadows', () => {
    const light: LightSettings = {
      id: 'key-light',
      type: 'directional',
      position: [5, 10, 5],
      intensity: 1.5,
      color: '#ffffff',
      enabled: true,
      castShadow: true,
      shadowMapSize: [2048, 2048]
    }
    
    expect(light.castShadow).toBe(true)
    expect(light.shadowMapSize).toEqual([2048, 2048])
  })
  
  it('should support spot light with angle', () => {
    const light: LightSettings = {
      id: 'rim-light',
      type: 'spot',
      position: [0, 5, -5],
      intensity: 1,
      color: '#ffffff',
      enabled: true,
      angle: Math.PI / 6,
      penumbra: 0.2
    }
    
    expect(light.type).toBe('spot')
    expect(light.angle).toBe(Math.PI / 6)
    expect(light.penumbra).toBe(0.2)
  })
  
  it('should support ambient light', () => {
    const light: LightSettings = {
      id: 'ambient',
      type: 'ambient',
      position: [0, 0, 0],
      intensity: 0.3,
      color: '#ffffff',
      enabled: true
    }
    
    expect(light.type).toBe('ambient')
  })
  
  it('should support point light', () => {
    const light: LightSettings = {
      id: 'fill-light',
      type: 'point',
      position: [-5, 5, 2],
      intensity: 0.5,
      color: '#ffffff',
      enabled: true
    }
    
    expect(light.type).toBe('point')
  })
})

describe('DEFAULT_LIGHTING', () => {
  it('should have 4 lights with stable IDs', () => {
    expect(DEFAULT_LIGHTING).toHaveProperty('key-light')
    expect(DEFAULT_LIGHTING).toHaveProperty('fill-light')
    expect(DEFAULT_LIGHTING).toHaveProperty('rim-light')
    expect(DEFAULT_LIGHTING).toHaveProperty('ambient')
    expect(Object.keys(DEFAULT_LIGHTING)).toHaveLength(4)
  })
  
  it('should have key light as directional with shadows', () => {
    const keyLight = DEFAULT_LIGHTING['key-light']
    expect(keyLight).toBeDefined()
    expect(keyLight?.type).toBe('directional')
    expect(keyLight?.castShadow).toBe(true)
    expect(keyLight?.intensity).toBeGreaterThan(0)
  })
  
  it('should have fill light as point', () => {
    const fillLight = DEFAULT_LIGHTING['fill-light']
    expect(fillLight).toBeDefined()
    expect(fillLight?.type).toBe('point')
    expect(fillLight?.enabled).toBe(true)
  })
  
  it('should have rim light as spot', () => {
    const rimLight = DEFAULT_LIGHTING['rim-light']
    expect(rimLight).toBeDefined()
    expect(rimLight?.type).toBe('spot')
    expect(rimLight?.angle).toBeDefined()
    expect(rimLight?.penumbra).toBeDefined()
  })
  
  it('should have ambient light', () => {
    const ambient = DEFAULT_LIGHTING['ambient']
    expect(ambient).toBeDefined()
    expect(ambient?.type).toBe('ambient')
    expect(ambient?.intensity).toBeGreaterThan(0)
  })
  
  it('should have all lights enabled by default', () => {
    Object.values(DEFAULT_LIGHTING).forEach(light => {
      expect(light.enabled).toBe(true)
    })
  })
})
