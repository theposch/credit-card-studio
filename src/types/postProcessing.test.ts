import { describe, it, expect } from 'vitest'
import {
  DEFAULT_SSAO,
  DEFAULT_BLOOM,
  DEFAULT_AA,
  DEFAULT_POST_PROCESSING,
  type SSAOSettings,
  type BloomSettings,
  type AASettings,
  type PostProcessingSettings,
} from './postProcessing'

describe('PostProcessing Types', () => {
  describe('DEFAULT_SSAO', () => {
    it('should have valid default values', () => {
      expect(DEFAULT_SSAO.enabled).toBe(true)
      expect(DEFAULT_SSAO.samples).toBeGreaterThan(0)
      expect(DEFAULT_SSAO.radius).toBeGreaterThan(0)
      expect(DEFAULT_SSAO.intensity).toBeGreaterThan(0)
    })
    
    it('should match SSAOSettings type', () => {
      const settings: SSAOSettings = DEFAULT_SSAO
      expect(settings).toBeDefined()
      expect(settings.samples).toBe(31)
      expect(settings.radius).toBe(0.1)
    })
    
    it('should have reasonable sample count (odd number)', () => {
      expect(DEFAULT_SSAO.samples).toBeGreaterThanOrEqual(11)
      expect(DEFAULT_SSAO.samples).toBeLessThanOrEqual(31)
      expect(DEFAULT_SSAO.samples % 2).toBe(1) // Odd number
    })
    
    it('should have optional tuning parameters', () => {
      expect(DEFAULT_SSAO.distanceThreshold).toBeDefined()
      expect(DEFAULT_SSAO.distanceFalloff).toBeDefined()
      expect(DEFAULT_SSAO.rangeThreshold).toBeDefined()
      expect(DEFAULT_SSAO.rangeFalloff).toBeDefined()
      expect(DEFAULT_SSAO.luminanceInfluence).toBeDefined()
      expect(DEFAULT_SSAO.bias).toBeDefined()
    })
  })
  
  describe('DEFAULT_BLOOM', () => {
    it('should be disabled by default', () => {
      expect(DEFAULT_BLOOM.enabled).toBe(false)
    })
    
    it('should have reasonable intensity', () => {
      expect(DEFAULT_BLOOM.intensity).toBeGreaterThan(0)
      expect(DEFAULT_BLOOM.intensity).toBeLessThan(5)
    })
    
    it('should match BloomSettings type', () => {
      const settings: BloomSettings = DEFAULT_BLOOM
      expect(settings).toBeDefined()
      expect(settings.luminanceThreshold).toBe(0.9)
      expect(settings.luminanceSmoothing).toBe(0.9)
    })
    
    it('should have high threshold for subtle effect', () => {
      expect(DEFAULT_BLOOM.luminanceThreshold).toBeGreaterThan(0.8)
    })
  })
  
  describe('DEFAULT_AA', () => {
    it('should be enabled by default', () => {
      expect(DEFAULT_AA.enabled).toBe(true)
    })
    
    it('should default to SMAA for quality', () => {
      expect(DEFAULT_AA.type).toBe('smaa')
    })
    
    it('should match AASettings type', () => {
      const settings: AASettings = DEFAULT_AA
      expect(settings).toBeDefined()
    })
    
    it('should have valid AA type', () => {
      const validTypes = ['none', 'smaa', 'fxaa']
      expect(validTypes).toContain(DEFAULT_AA.type)
    })
  })
  
  describe('DEFAULT_POST_PROCESSING', () => {
    it('should be enabled by default', () => {
      expect(DEFAULT_POST_PROCESSING.enabled).toBe(true)
    })
    
    it('should include all subsystems', () => {
      expect(DEFAULT_POST_PROCESSING.ssao).toBeDefined()
      expect(DEFAULT_POST_PROCESSING.bloom).toBeDefined()
      expect(DEFAULT_POST_PROCESSING.antialiasing).toBeDefined()
    })
    
    it('should match PostProcessingSettings type', () => {
      const settings: PostProcessingSettings = DEFAULT_POST_PROCESSING
      expect(settings).toBeDefined()
    })
    
    it('should have SSAO enabled but Bloom disabled', () => {
      expect(DEFAULT_POST_PROCESSING.ssao.enabled).toBe(true)
      expect(DEFAULT_POST_PROCESSING.bloom.enabled).toBe(false)
    })
    
    it('should have AA enabled', () => {
      expect(DEFAULT_POST_PROCESSING.antialiasing.enabled).toBe(true)
    })
  })
})
