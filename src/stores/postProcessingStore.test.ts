import { describe, it, expect, beforeEach } from 'vitest'
import { usePostProcessingStore } from './postProcessingStore'
import { DEFAULT_POST_PROCESSING } from '@/types/postProcessing'

describe('postProcessingStore', () => {
  beforeEach(() => {
    // Reset store to defaults before each test
    usePostProcessingStore.getState().reset()
  })
  
  describe('Initial State', () => {
    it('should initialize with defaults', () => {
      const { settings } = usePostProcessingStore.getState()
      expect(settings).toEqual(DEFAULT_POST_PROCESSING)
    })
    
    it('should have post-processing enabled', () => {
      const { settings } = usePostProcessingStore.getState()
      expect(settings.enabled).toBe(true)
    })
    
    it('should have SSAO enabled', () => {
      const { settings } = usePostProcessingStore.getState()
      expect(settings.ssao.enabled).toBe(true)
    })
    
    it('should have Bloom disabled', () => {
      const { settings } = usePostProcessingStore.getState()
      expect(settings.bloom.enabled).toBe(false)
    })
  })
  
  describe('Master Toggle', () => {
    it('should toggle post-processing enabled', () => {
      const { togglePostProcessing, settings } = usePostProcessingStore.getState()
      const initialState = settings.enabled
      
      togglePostProcessing()
      expect(usePostProcessingStore.getState().settings.enabled).toBe(!initialState)
      
      togglePostProcessing()
      expect(usePostProcessingStore.getState().settings.enabled).toBe(initialState)
    })
  })
  
  describe('SSAO Actions', () => {
    it('should toggle SSAO', () => {
      const { toggleSSAO } = usePostProcessingStore.getState()
      const initialState = usePostProcessingStore.getState().settings.ssao.enabled
      
      toggleSSAO()
      expect(usePostProcessingStore.getState().settings.ssao.enabled).toBe(!initialState)
      
      toggleSSAO()
      expect(usePostProcessingStore.getState().settings.ssao.enabled).toBe(initialState)
    })
    
    it('should set SSAO intensity', () => {
      const { setSSAOIntensity } = usePostProcessingStore.getState()
      
      setSSAOIntensity(42)
      expect(usePostProcessingStore.getState().settings.ssao.intensity).toBe(42)
      
      setSSAOIntensity(0)
      expect(usePostProcessingStore.getState().settings.ssao.intensity).toBe(0)
    })
    
    it('should set SSAO radius', () => {
      const { setSSAORadius } = usePostProcessingStore.getState()
      
      setSSAORadius(0.25)
      expect(usePostProcessingStore.getState().settings.ssao.radius).toBe(0.25)
    })
    
    it('should set SSAO samples', () => {
      const { setSSAOSamples } = usePostProcessingStore.getState()
      
      setSSAOSamples(21)
      expect(usePostProcessingStore.getState().settings.ssao.samples).toBe(21)
    })
    
    it('should reset SSAO to defaults', () => {
      const { setSSAOIntensity, setSSAORadius, resetSSAO } = usePostProcessingStore.getState()
      
      // Change values
      setSSAOIntensity(99)
      setSSAORadius(0.99)
      expect(usePostProcessingStore.getState().settings.ssao.intensity).toBe(99)
      expect(usePostProcessingStore.getState().settings.ssao.radius).toBe(0.99)
      
      // Reset
      resetSSAO()
      expect(usePostProcessingStore.getState().settings.ssao.intensity).toBe(
        DEFAULT_POST_PROCESSING.ssao.intensity
      )
      expect(usePostProcessingStore.getState().settings.ssao.radius).toBe(
        DEFAULT_POST_PROCESSING.ssao.radius
      )
    })
  })
  
  describe('Bloom Actions', () => {
    it('should toggle bloom', () => {
      const { toggleBloom } = usePostProcessingStore.getState()
      const initialState = usePostProcessingStore.getState().settings.bloom.enabled
      
      toggleBloom()
      expect(usePostProcessingStore.getState().settings.bloom.enabled).toBe(!initialState)
      
      toggleBloom()
      expect(usePostProcessingStore.getState().settings.bloom.enabled).toBe(initialState)
    })
    
    it('should set bloom intensity', () => {
      const { setBloomIntensity } = usePostProcessingStore.getState()
      
      setBloomIntensity(1.5)
      expect(usePostProcessingStore.getState().settings.bloom.intensity).toBe(1.5)
    })
    
    it('should set bloom threshold', () => {
      const { setBloomThreshold } = usePostProcessingStore.getState()
      
      setBloomThreshold(0.75)
      expect(usePostProcessingStore.getState().settings.bloom.luminanceThreshold).toBe(0.75)
    })
    
    it('should set bloom smoothing', () => {
      const { setBloomSmoothing } = usePostProcessingStore.getState()
      
      setBloomSmoothing(0.5)
      expect(usePostProcessingStore.getState().settings.bloom.luminanceSmoothing).toBe(0.5)
    })
    
    it('should reset bloom to defaults', () => {
      const { setBloomIntensity, setBloomThreshold, resetBloom } = usePostProcessingStore.getState()
      
      // Change values
      setBloomIntensity(2.5)
      setBloomThreshold(0.5)
      
      // Reset
      resetBloom()
      expect(usePostProcessingStore.getState().settings.bloom.intensity).toBe(
        DEFAULT_POST_PROCESSING.bloom.intensity
      )
      expect(usePostProcessingStore.getState().settings.bloom.luminanceThreshold).toBe(
        DEFAULT_POST_PROCESSING.bloom.luminanceThreshold
      )
    })
  })
  
  describe('Anti-Aliasing Actions', () => {
    it('should set AA type', () => {
      const { setAAType } = usePostProcessingStore.getState()
      
      setAAType('fxaa')
      expect(usePostProcessingStore.getState().settings.antialiasing.type).toBe('fxaa')
      
      setAAType('smaa')
      expect(usePostProcessingStore.getState().settings.antialiasing.type).toBe('smaa')
      
      setAAType('none')
      expect(usePostProcessingStore.getState().settings.antialiasing.type).toBe('none')
    })
    
    it('should toggle AA', () => {
      const { toggleAA } = usePostProcessingStore.getState()
      const initialState = usePostProcessingStore.getState().settings.antialiasing.enabled
      
      toggleAA()
      expect(usePostProcessingStore.getState().settings.antialiasing.enabled).toBe(!initialState)
    })
  })
  
  describe('Quality Presets', () => {
    it('should apply low quality preset', () => {
      const { applyQualityPreset } = usePostProcessingStore.getState()
      
      applyQualityPreset('low')
      const { settings } = usePostProcessingStore.getState()
      
      expect(settings.ssao.samples).toBe(11)
      expect(settings.antialiasing.type).toBe('fxaa')
      expect(settings.bloom.enabled).toBe(false)
    })
    
    it('should apply medium quality preset', () => {
      const { applyQualityPreset } = usePostProcessingStore.getState()
      
      applyQualityPreset('medium')
      const { settings } = usePostProcessingStore.getState()
      
      expect(settings.ssao.samples).toBe(21)
      expect(settings.antialiasing.type).toBe('smaa')
    })
    
    it('should apply high quality preset', () => {
      const { applyQualityPreset } = usePostProcessingStore.getState()
      
      applyQualityPreset('high')
      const { settings } = usePostProcessingStore.getState()
      
      expect(settings.ssao.samples).toBe(31)
      expect(settings.antialiasing.type).toBe('smaa')
      expect(settings.bloom.enabled).toBe(false)
    })
    
    it('should apply ultra quality preset', () => {
      const { applyQualityPreset } = usePostProcessingStore.getState()
      
      applyQualityPreset('ultra')
      const { settings } = usePostProcessingStore.getState()
      
      expect(settings.ssao.samples).toBe(31)
      expect(settings.bloom.enabled).toBe(true)
      expect(settings.antialiasing.type).toBe('smaa')
    })
    
    it('should update all relevant settings for each preset', () => {
      const { applyQualityPreset } = usePostProcessingStore.getState()
      
      // Apply ultra
      applyQualityPreset('ultra')
      expect(usePostProcessingStore.getState().settings.bloom.enabled).toBe(true)
      
      // Switch to low
      applyQualityPreset('low')
      expect(usePostProcessingStore.getState().settings.bloom.enabled).toBe(false)
      expect(usePostProcessingStore.getState().settings.ssao.samples).toBe(11)
    })
  })
  
  describe('Reset', () => {
    it('should reset all settings to defaults', () => {
      const { setSSAOIntensity, setBloomIntensity, setAAType, reset } = usePostProcessingStore.getState()
      
      // Change multiple values
      setSSAOIntensity(50)
      setBloomIntensity(3)
      setAAType('fxaa')
      
      // Reset
      reset()
      
      // Verify all are back to defaults
      const { settings } = usePostProcessingStore.getState()
      expect(settings).toEqual(DEFAULT_POST_PROCESSING)
    })
  })
  
  describe('State Immutability', () => {
    it('should not mutate state directly', () => {
      const initialState = usePostProcessingStore.getState().settings
      const { setSSAOIntensity } = usePostProcessingStore.getState()
      
      setSSAOIntensity(50)
      
      // Initial state reference should remain unchanged (Immer creates new state)
      expect(initialState.ssao.intensity).not.toBe(50)
    })
  })
})
