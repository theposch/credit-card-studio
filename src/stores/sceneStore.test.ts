import { describe, it, expect, beforeEach } from 'vitest'
import { useSceneStore } from '@/stores'
import { DEFAULT_SCENE_BACKGROUND } from '@/types/environment'

describe('useSceneStore', () => {
  beforeEach(() => {
    // Reset store to initial state before each test
    useSceneStore.setState(useSceneStore.getState(), true)
  })
  
  describe('initial state', () => {
    it('should have default environment state', () => {
      const { environment } = useSceneStore.getState()
      
      expect(environment.type).toBe('preset')
      expect(environment.presetId).toBe('studio')
      expect(environment.intensity).toBe(1)
      expect(environment.backgroundVisible).toBe(false)
      expect(environment.backgroundIntensity).toBe(1)
    })

    it('should have default background state', () => {
      const { background } = useSceneStore.getState()
      
      expect(background).toEqual(DEFAULT_SCENE_BACKGROUND)
      expect(background.mode).toBe('solid')
      expect(background.color).toBe('#000000')
      expect(background.gradientStops).toHaveLength(2)
      expect(background.gradientAngle).toBe(180)
    })
    
    it('should have default lighting state with 4 lights', () => {
      const { lights } = useSceneStore.getState()
      
      expect(Object.keys(lights)).toHaveLength(4)
      expect(lights['key-light']).toBeDefined()
      expect(lights['fill-light']).toBeDefined()
      expect(lights['rim-light']).toBeDefined()
      expect(lights['ambient']).toBeDefined()
    })
  })
  
  describe('environment actions', () => {
    it('should have fillIntensity defaulting to 0', () => {
      const { environment } = useSceneStore.getState()
      expect(environment.fillIntensity).toBe(0)
    })

    it('should update fill intensity', () => {
      const { setFillIntensity } = useSceneStore.getState()

      setFillIntensity(1.5)

      const { environment } = useSceneStore.getState()
      expect(environment.fillIntensity).toBe(1.5)
    })

    it('should update environment intensity', () => {
      const { setEnvironmentIntensity } = useSceneStore.getState()
      
      setEnvironmentIntensity(1.5)
      
      const { environment } = useSceneStore.getState()
      expect(environment.intensity).toBe(1.5)
    })
    
    it('should update background intensity', () => {
      const { setBackgroundIntensity } = useSceneStore.getState()
      
      setBackgroundIntensity(0.5)
      
      const { environment } = useSceneStore.getState()
      expect(environment.backgroundIntensity).toBe(0.5)
    })
    
    it('should toggle background visibility', () => {
      const { toggleBackgroundVisible } = useSceneStore.getState()
      
      const initialValue = useSceneStore.getState().environment.backgroundVisible
      toggleBackgroundVisible()
      
      const { environment } = useSceneStore.getState()
      expect(environment.backgroundVisible).toBe(!initialValue)
    })
    
    it('should apply environment preset', () => {
      const { applyEnvironmentPreset } = useSceneStore.getState()
      
      applyEnvironmentPreset('docklands')
      
      const { environment } = useSceneStore.getState()
      expect(environment.type).toBe('preset')
      expect(environment.presetId).toBe('docklands')
      expect(environment.intensity).toBe(1.2) // From preset default
    })
    
    it('should handle invalid preset gracefully', () => {
      const { applyEnvironmentPreset } = useSceneStore.getState()
      
      const beforeState = useSceneStore.getState().environment
      applyEnvironmentPreset('invalid-preset-id')
      const afterState = useSceneStore.getState().environment
      
      // State should remain unchanged
      expect(afterState).toEqual(beforeState)
    })
  })
  
  describe('lighting actions', () => {
    it('should update light intensity', () => {
      const { setLightIntensity } = useSceneStore.getState()
      
      setLightIntensity('key-light', 2.0)
      
      const { lights } = useSceneStore.getState()
      expect(lights['key-light']?.intensity).toBe(2.0)
    })
    
    it('should toggle light enabled state', () => {
      const { toggleLightEnabled } = useSceneStore.getState()
      
      const initialValue = useSceneStore.getState().lights['key-light']?.enabled
      toggleLightEnabled('key-light')
      
      const { lights } = useSceneStore.getState()
      expect(lights['key-light']?.enabled).toBe(!initialValue)
    })
    
    it('should handle invalid light ID gracefully', () => {
      const { setLightIntensity } = useSceneStore.getState()
      
      const beforeState = useSceneStore.getState().lights
      setLightIntensity('invalid-light-id', 5.0)
      const afterState = useSceneStore.getState().lights
      
      // State should remain unchanged
      expect(afterState).toEqual(beforeState)
    })
    
    it('should not affect other lights when updating one', () => {
      const { setLightIntensity } = useSceneStore.getState()
      
      const fillLightBefore = useSceneStore.getState().lights['fill-light']
      expect(fillLightBefore).toBeDefined()
      
      setLightIntensity('key-light', 2.0)
      
      const fillLightAfter = useSceneStore.getState().lights['fill-light']
      expect(fillLightAfter).toBeDefined()
      expect(fillLightAfter).toEqual(fillLightBefore)
    })
  })
  
  describe('background actions', () => {
    it('should set background mode', () => {
      useSceneStore.getState().setBackgroundMode('linear-gradient')
      expect(useSceneStore.getState().background.mode).toBe('linear-gradient')
    })

    it('should set background color', () => {
      useSceneStore.getState().setBackgroundColor('#ff0000')
      expect(useSceneStore.getState().background.color).toBe('#ff0000')
    })

    it('should set gradient stops', () => {
      const stops = [
        { color: '#ff0000', position: 0 },
        { color: '#00ff00', position: 0.5 },
        { color: '#0000ff', position: 1 },
      ]
      useSceneStore.getState().setGradientStops(stops)
      expect(useSceneStore.getState().background.gradientStops).toEqual(stops)
    })

    it('should set gradient angle', () => {
      useSceneStore.getState().setGradientAngle(45)
      expect(useSceneStore.getState().background.gradientAngle).toBe(45)
    })

    it('should add gradient stop', () => {
      useSceneStore.getState().reset()
      useSceneStore.getState().addGradientStop({ color: '#00ff00', position: 0.5 })
      const stops = useSceneStore.getState().background.gradientStops
      expect(stops).toHaveLength(3)
      expect(stops[1]).toEqual({ color: '#00ff00', position: 0.5 })
    })

    it('should remove gradient stop', () => {
      // Reset to ensure we have exactly 2 stops
      useSceneStore.getState().reset()
      
      // Start with 2 stops, can't remove below 2
      useSceneStore.getState().removeGradientStop(0)
      expect(useSceneStore.getState().background.gradientStops).toHaveLength(2)
      
      // Add a third, then can remove
      useSceneStore.getState().addGradientStop({ color: '#ff0000', position: 0.5 })
      expect(useSceneStore.getState().background.gradientStops).toHaveLength(3)
      useSceneStore.getState().removeGradientStop(1)
      expect(useSceneStore.getState().background.gradientStops).toHaveLength(2)
    })

    it('should update gradient stop', () => {
      useSceneStore.getState().updateGradientStop(0, { color: '#ff0000' })
      expect(useSceneStore.getState().background.gradientStops[0]?.color).toBe('#ff0000')
      
      useSceneStore.getState().updateGradientStop(1, { position: 0.75 })
      expect(useSceneStore.getState().background.gradientStops[1]?.position).toBe(0.75)
    })

    it('should set background image URL', () => {
      useSceneStore.getState().setBackgroundImage('data:image/png;base64,abc')
      expect(useSceneStore.getState().background.imageUrl).toBe('data:image/png;base64,abc')
    })

    it('should set image fit mode', () => {
      useSceneStore.getState().setImageFit('contain')
      expect(useSceneStore.getState().background.imageFit).toBe('contain')
    })

    it('should set image transform', () => {
      useSceneStore.getState().setImageTransform({ scale: 1.5, rotation: 45 })
      const transform = useSceneStore.getState().background.imageTransform
      expect(transform.scale).toBe(1.5)
      expect(transform.rotation).toBe(45)
    })

    it('should toggle vignette', () => {
      expect(useSceneStore.getState().background.effects.vignette.enabled).toBe(false)
      useSceneStore.getState().toggleVignette()
      expect(useSceneStore.getState().background.effects.vignette.enabled).toBe(true)
    })

    it('should set vignette settings', () => {
      useSceneStore.getState().setVignetteSettings({ amount: 0.8, softness: 0.3 })
      const { vignette } = useSceneStore.getState().background.effects
      expect(vignette.amount).toBe(0.8)
      expect(vignette.softness).toBe(0.3)
    })

    it('should toggle grain', () => {
      expect(useSceneStore.getState().background.effects.grain.enabled).toBe(false)
      useSceneStore.getState().toggleGrain()
      expect(useSceneStore.getState().background.effects.grain.enabled).toBe(true)
    })

    it('should set grain settings', () => {
      useSceneStore.getState().setGrainSettings({ amount: 0.5, scale: 5 })
      const { grain } = useSceneStore.getState().background.effects
      expect(grain.amount).toBe(0.5)
      expect(grain.scale).toBe(5)
    })
  })

  describe('reset', () => {
    it('should reset environment and lights to defaults', () => {
      const { setEnvironmentIntensity, setLightIntensity, reset } = useSceneStore.getState()
      
      setEnvironmentIntensity(2.0)
      setLightIntensity('key-light', 5.0)
      
      reset()
      
      const { environment, lights } = useSceneStore.getState()
      expect(environment.type).toBe('preset')
      expect(environment.presetId).toBe('studio')
      expect(environment.intensity).toBe(1.0)
      expect(environment.backgroundVisible).toBe(false)
      expect(lights['key-light']?.intensity).toBe(1.5)
    })

    it('should reset background to defaults', () => {
      const { setBackgroundMode, setBackgroundColor, setGradientAngle, reset } = useSceneStore.getState()
      
      setBackgroundMode('radial-gradient')
      setBackgroundColor('#ff0000')
      setGradientAngle(45)
      
      reset()
      
      expect(useSceneStore.getState().background).toEqual(DEFAULT_SCENE_BACKGROUND)
    })
  })

  describe('state isolation', () => {
    it('should allow multiple sequential environment intensity updates', () => {
      const { setEnvironmentIntensity } = useSceneStore.getState()
      
      setEnvironmentIntensity(0.5)
      expect(useSceneStore.getState().environment.intensity).toBe(0.5)
      
      setEnvironmentIntensity(1.0)
      expect(useSceneStore.getState().environment.intensity).toBe(1.0)
      
      setEnvironmentIntensity(2.0)
      expect(useSceneStore.getState().environment.intensity).toBe(2.0)
    })
    
    it('should allow multiple light intensity updates', () => {
      const { setLightIntensity } = useSceneStore.getState()
      
      setLightIntensity('key-light', 2.0)
      expect(useSceneStore.getState().lights['key-light']?.intensity).toBe(2.0)
      
      setLightIntensity('key-light', 3.0)
      expect(useSceneStore.getState().lights['key-light']?.intensity).toBe(3.0)
    })
  })

  describe('grid & gizmo', () => {
    it('should default showGrid to false', () => {
      expect(useSceneStore.getState().showGrid).toBe(false)
    })

    it('should toggle showGrid', () => {
      useSceneStore.getState().toggleShowGrid()
      expect(useSceneStore.getState().showGrid).toBe(true)
      useSceneStore.getState().toggleShowGrid()
      expect(useSceneStore.getState().showGrid).toBe(false)
    })

    it('should default gizmoMode to off', () => {
      expect(useSceneStore.getState().gizmoMode).toBe('off')
    })

    it('should set gizmoMode', () => {
      useSceneStore.getState().setGizmoMode('translate')
      expect(useSceneStore.getState().gizmoMode).toBe('translate')
      useSceneStore.getState().setGizmoMode('rotate')
      expect(useSceneStore.getState().gizmoMode).toBe('rotate')
      useSceneStore.getState().setGizmoMode('off')
      expect(useSceneStore.getState().gizmoMode).toBe('off')
    })

    it('should cycle gizmoMode: off → translate → rotate → off', () => {
      const { cycleGizmoMode } = useSceneStore.getState()
      expect(useSceneStore.getState().gizmoMode).toBe('off')
      cycleGizmoMode()
      expect(useSceneStore.getState().gizmoMode).toBe('translate')
      useSceneStore.getState().cycleGizmoMode()
      expect(useSceneStore.getState().gizmoMode).toBe('rotate')
      useSceneStore.getState().cycleGizmoMode()
      expect(useSceneStore.getState().gizmoMode).toBe('off')
    })
  })
})
