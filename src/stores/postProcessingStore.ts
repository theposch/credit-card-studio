import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type {
  PostProcessingSettings,
  AAType
} from '@/types/postProcessing'
import { DEFAULT_POST_PROCESSING, DEFAULT_SSAO, DEFAULT_BLOOM } from '@/types/postProcessing'

/**
 * Post-Processing State
 * Manages visual enhancement effects (SSAO, Bloom, AA)
 * 
 * Follows existing store pattern:
 * - Zustand for state management
 * - Immer middleware for immutable updates
 * - Granular actions for UI controls
 */
interface PostProcessingState {
  // State
  settings: PostProcessingSettings
  
  // Master Controls
  togglePostProcessing: () => void
  
  // SSAO Actions
  toggleSSAO: () => void
  setSSAOSamples: (samples: number) => void
  setSSAORadius: (radius: number) => void
  setSSAOIntensity: (intensity: number) => void
  resetSSAO: () => void
  
  // Bloom Actions
  toggleBloom: () => void
  setBloomIntensity: (intensity: number) => void
  setBloomThreshold: (threshold: number) => void
  setBloomSmoothing: (smoothing: number) => void
  resetBloom: () => void
  
  // Anti-aliasing Actions
  setAAType: (type: AAType) => void
  toggleAA: () => void
  
  // Presets
  applyQualityPreset: (quality: 'low' | 'medium' | 'high' | 'ultra') => void
  reset: () => void
}

/**
 * Quality presets for easy configuration
 * 
 * Low: Preview, low-end devices
 * Medium: Most users, good balance
 * High: Final renders, modern GPUs (recommended)
 * Ultra: Hero shots, export only
 */
const QUALITY_PRESETS = {
  low: {
    ssao: { ...DEFAULT_SSAO, samples: 11, radius: 0.15 },
    bloom: DEFAULT_BLOOM,
    antialiasing: { type: 'fxaa' as AAType, enabled: true },
  },
  medium: {
    ssao: { ...DEFAULT_SSAO, samples: 21, radius: 0.1 },
    bloom: DEFAULT_BLOOM,
    antialiasing: { type: 'smaa' as AAType, enabled: true },
  },
  high: {
    ssao: { ...DEFAULT_SSAO, samples: 31, radius: 0.1 },
    bloom: DEFAULT_BLOOM,
    antialiasing: { type: 'smaa' as AAType, enabled: true },
  },
  ultra: {
    ssao: { ...DEFAULT_SSAO, samples: 31, radius: 0.08, intensity: 35 },
    bloom: { ...DEFAULT_BLOOM, enabled: true },
    antialiasing: { type: 'smaa' as AAType, enabled: true },
  },
}

/**
 * Post-Processing Store
 * Manages all post-processing effect settings
 * 
 * Usage:
 * ```tsx
 * const { settings, toggleSSAO } = usePostProcessingStore()
 * ```
 */
export const usePostProcessingStore = create<PostProcessingState>()(
  immer((set) => ({
    // Initial state
    settings: { ...DEFAULT_POST_PROCESSING },
    
    // Master toggle (performance escape hatch)
    togglePostProcessing: () =>
      set((state) => {
        state.settings.enabled = !state.settings.enabled
      }),
    
    // SSAO actions
    toggleSSAO: () =>
      set((state) => {
        state.settings.ssao.enabled = !state.settings.ssao.enabled
      }),
    
    setSSAOSamples: (samples) =>
      set((state) => {
        state.settings.ssao.samples = samples
      }),
    
    setSSAORadius: (radius) =>
      set((state) => {
        state.settings.ssao.radius = radius
      }),
    
    setSSAOIntensity: (intensity) =>
      set((state) => {
        state.settings.ssao.intensity = intensity
      }),
    
    resetSSAO: () =>
      set((state) => {
        state.settings.ssao = { ...DEFAULT_SSAO }
      }),
    
    // Bloom actions
    toggleBloom: () =>
      set((state) => {
        state.settings.bloom.enabled = !state.settings.bloom.enabled
      }),
    
    setBloomIntensity: (intensity) =>
      set((state) => {
        state.settings.bloom.intensity = intensity
      }),
    
    setBloomThreshold: (threshold) =>
      set((state) => {
        state.settings.bloom.luminanceThreshold = threshold
      }),
    
    setBloomSmoothing: (smoothing) =>
      set((state) => {
        state.settings.bloom.luminanceSmoothing = smoothing
      }),
    
    resetBloom: () =>
      set((state) => {
        state.settings.bloom = { ...DEFAULT_BLOOM }
      }),
    
    // AA actions
    setAAType: (type) =>
      set((state) => {
        state.settings.antialiasing.type = type
      }),
    
    toggleAA: () =>
      set((state) => {
        state.settings.antialiasing.enabled = !state.settings.antialiasing.enabled
      }),
    
    // Presets
    applyQualityPreset: (quality) =>
      set((state) => {
        const preset = QUALITY_PRESETS[quality]
        state.settings.ssao = { ...preset.ssao }
        state.settings.bloom = { ...preset.bloom }
        state.settings.antialiasing = { ...preset.antialiasing }
      }),
    
    // Reset all to defaults
    reset: () =>
      set((state) => {
        state.settings = { ...DEFAULT_POST_PROCESSING }
      }),
  }))
)
