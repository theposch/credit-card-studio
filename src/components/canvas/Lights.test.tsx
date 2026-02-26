import { describe, it, expect } from 'vitest'
import { useSceneStore } from '@/stores'

/**
 * Lights Component Tests
 * 
 * The component reads lights from sceneStore and renders them.
 * We test the store integration here.
 */
describe('Lights Component - Store Integration', () => {
  it('should have 4 lights in store by default', () => {
    const { lights } = useSceneStore.getState()
    
    expect(Object.keys(lights)).toHaveLength(4)
    expect(lights['key-light']).toBeDefined()
    expect(lights['fill-light']).toBeDefined()
    expect(lights['rim-light']).toBeDefined()
    expect(lights['ambient']).toBeDefined()
  })
  
  it('should have key light as directional with shadows', () => {
    const { lights } = useSceneStore.getState()
    const keyLight = lights['key-light']
    
    expect(keyLight).toBeDefined()
    expect(keyLight?.type).toBe('directional')
    expect(keyLight?.castShadow).toBe(true)
    expect(keyLight?.intensity).toBeGreaterThan(0)
    expect(keyLight?.enabled).toBe(true)
  })
  
  it('should have fill light as point', () => {
    const { lights } = useSceneStore.getState()
    const fillLight = lights['fill-light']
    
    expect(fillLight).toBeDefined()
    expect(fillLight?.type).toBe('point')
    expect(fillLight?.enabled).toBe(true)
  })
  
  it('should have rim light as spot with angle', () => {
    const { lights } = useSceneStore.getState()
    const rimLight = lights['rim-light']
    
    expect(rimLight).toBeDefined()
    expect(rimLight?.type).toBe('spot')
    expect(rimLight?.angle).toBeDefined()
    expect(rimLight?.penumbra).toBeDefined()
  })
  
  it('should have ambient light', () => {
    const { lights } = useSceneStore.getState()
    const ambient = lights['ambient']
    
    expect(ambient).toBeDefined()
    expect(ambient?.type).toBe('ambient')
    expect(ambient?.intensity).toBeGreaterThan(0)
  })
  
  it('should respect enabled state', () => {
    const { lights } = useSceneStore.getState()
    
    // All lights enabled by default
    Object.values(lights).forEach(light => {
      expect(light.enabled).toBe(true)
    })
  })
  
  it('should have stable light IDs for animation', () => {
    const { lights } = useSceneStore.getState()
    
    Object.values(lights).forEach(light => {
      expect(light.id).toBeDefined()
      expect(typeof light.id).toBe('string')
      expect(light.id.length).toBeGreaterThan(0)
    })
  })
})
