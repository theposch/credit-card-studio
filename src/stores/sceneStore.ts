import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type { EnvironmentSettings, SceneBackground, BackgroundMode, GradientStop, ImageFitMode, ImageTransform } from '@/types/environment'
import { DEFAULT_SCENE_BACKGROUND } from '@/types/environment'
import type { LightSettings } from '@/types/lighting'
import { DEFAULT_LIGHTING } from '@/types/lighting'
import { getPresetById } from '@/constants/environmentPresets'

/**
 * Scene state for environment and lighting
 * All properties are animation-ready (capturable by timeline)
 */
type GizmoMode = 'off' | 'translate' | 'rotate'

interface SceneState {
  // State
  environment: EnvironmentSettings
  lights: Record<string, LightSettings>
  background: SceneBackground
  showGrid: boolean
  gizmoMode: GizmoMode
  
  // Environment actions
  setEnvironmentIntensity: (intensity: number) => void
  setFillIntensity: (intensity: number) => void
  setBackgroundIntensity: (intensity: number) => void
  toggleBackgroundVisible: () => void
  applyEnvironmentPreset: (presetId: string) => void
  
  // Background actions
  setBackgroundMode: (mode: BackgroundMode) => void
  setBackgroundColor: (color: string) => void
  setGradientStops: (stops: GradientStop[]) => void
  addGradientStop: (stop: GradientStop) => void
  removeGradientStop: (index: number) => void
  updateGradientStop: (index: number, changes: Partial<GradientStop>) => void
  setGradientAngle: (angle: number) => void
  setBackgroundImage: (url: string | null) => void
  setImageFit: (mode: ImageFitMode) => void
  setImageTransform: (transform: Partial<ImageTransform>) => void
  toggleVignette: () => void
  setVignetteSettings: (settings: Partial<{ amount: number; softness: number }>) => void
  toggleGrain: () => void
  setGrainSettings: (settings: Partial<{ amount: number; scale: number }>) => void
  
  // Lighting actions
  setLightIntensity: (lightId: string, intensity: number) => void
  toggleLightEnabled: (lightId: string) => void

  // Viewport helpers
  toggleShowGrid: () => void
  setGizmoMode: (mode: GizmoMode) => void
  cycleGizmoMode: () => void
  
  /** Reset to default values */
  reset: () => void
}

/**
 * Default environment settings
 * Start with 'studio' preset
 */
const defaultEnvironment: EnvironmentSettings = {
  type: 'preset',
  presetId: 'studio',
  intensity: 1.0,
  fillIntensity: 0,
  backgroundVisible: false,
  backgroundIntensity: 1.0
}

/**
 * Scene store
 * Manages environment (HDRI) and lighting state
 * Uses Immer for immutable updates
 */
export const useSceneStore = create<SceneState>()(
  immer((set) => ({
    // Initial state
    environment: defaultEnvironment,
    lights: { ...DEFAULT_LIGHTING },
    background: structuredClone(DEFAULT_SCENE_BACKGROUND),
    showGrid: false,
    gizmoMode: 'off' as GizmoMode,
    
    // Environment actions
    setEnvironmentIntensity: (intensity) =>
      set((state) => {
        state.environment.intensity = intensity
      }),

    setFillIntensity: (intensity) =>
      set((state) => {
        state.environment.fillIntensity = intensity
      }),
    
    setBackgroundIntensity: (intensity) =>
      set((state) => {
        state.environment.backgroundIntensity = intensity
      }),
    
    toggleBackgroundVisible: () =>
      set((state) => {
        state.environment.backgroundVisible = !state.environment.backgroundVisible
      }),
    
    applyEnvironmentPreset: (presetId) =>
      set((state) => {
        const preset = getPresetById(presetId)
        if (preset) {
          state.environment.type = 'preset'
          state.environment.presetId = presetId
          state.environment.intensity = preset.defaultIntensity
        }
      }),
    
    // Background actions
    setBackgroundMode: (mode) =>
      set((state) => {
        state.background.mode = mode
      }),
    
    setBackgroundColor: (color) =>
      set((state) => {
        state.background.color = color
      }),
    
    setGradientStops: (stops) =>
      set((state) => {
        state.background.gradientStops = stops
      }),
    
    setGradientAngle: (angle) =>
      set((state) => {
        state.background.gradientAngle = angle
      }),
    
    addGradientStop: (stop) =>
      set((state) => {
        // Add and sort by position
        state.background.gradientStops.push(stop)
        state.background.gradientStops.sort((a, b) => a.position - b.position)
      }),
    
    removeGradientStop: (index) =>
      set((state) => {
        // Minimum 2 stops required
        if (state.background.gradientStops.length > 2) {
          state.background.gradientStops.splice(index, 1)
        }
      }),
    
    updateGradientStop: (index, changes) =>
      set((state) => {
        if (state.background.gradientStops[index]) {
          Object.assign(state.background.gradientStops[index], changes)
          // Re-sort if position changed
          if ('position' in changes) {
            state.background.gradientStops.sort((a, b) => a.position - b.position)
          }
        }
      }),
    
    setBackgroundImage: (url) =>
      set((state) => {
        state.background.imageUrl = url
      }),
    
    setImageFit: (mode) =>
      set((state) => {
        state.background.imageFit = mode
      }),
    
    setImageTransform: (transform) =>
      set((state) => {
        Object.assign(state.background.imageTransform, transform)
      }),
    
    toggleVignette: () =>
      set((state) => {
        state.background.effects.vignette.enabled = !state.background.effects.vignette.enabled
      }),
    
    setVignetteSettings: (settings) =>
      set((state) => {
        Object.assign(state.background.effects.vignette, settings)
      }),
    
    toggleGrain: () =>
      set((state) => {
        state.background.effects.grain.enabled = !state.background.effects.grain.enabled
      }),
    
    setGrainSettings: (settings) =>
      set((state) => {
        Object.assign(state.background.effects.grain, settings)
      }),
    
    // Lighting actions
    setLightIntensity: (lightId, intensity) =>
      set((state) => {
        if (state.lights[lightId]) {
          state.lights[lightId].intensity = intensity
        }
      }),
    
    toggleLightEnabled: (lightId) =>
      set((state) => {
        if (state.lights[lightId]) {
          state.lights[lightId].enabled = !state.lights[lightId].enabled
        }
      }),
    
    toggleShowGrid: () =>
      set((state) => {
        state.showGrid = !state.showGrid
      }),

    setGizmoMode: (mode) =>
      set((state) => {
        state.gizmoMode = mode
      }),

    cycleGizmoMode: () =>
      set((state) => {
        const cycle: GizmoMode[] = ['off', 'translate', 'rotate']
        const idx = cycle.indexOf(state.gizmoMode)
        const next = cycle[(idx + 1) % cycle.length]
        state.gizmoMode = next ?? 'off'
      }),

    reset: () =>
      set((state) => {
        state.environment = { ...defaultEnvironment }
        state.lights = structuredClone(DEFAULT_LIGHTING)
        state.background = structuredClone(DEFAULT_SCENE_BACKGROUND)
        state.showGrid = false
        state.gizmoMode = 'off'
      }),
  }))
)
