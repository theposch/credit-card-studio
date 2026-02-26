import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type {
  PBRMaterialOptions,
  MaterialPresetName,
  SurfaceMaterialOptions,
} from '@/types'
import type { MaterialSurface } from './types'
import { MATERIAL_PRESETS } from '@/lib/materials'
import {
  createTextureSlice,
  DEFAULT_SURFACE_TEXTURE_STATE,
  DEFAULT_LOADED_TEXTURES,
  DEFAULT_TEXTURE_LOADING_STATE,
  snapshotForDisposal,
  scheduleDisposal,
  type TextureSlice,
} from './textureStore'
import {
  createCustomPresetSlice,
  type CustomPresetSlice,
} from './customPresetStore'

/** Clamp a PBR value to its valid range [0, 1] */
function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value))
}

/**
 * Reset all texture state on the Immer draft.
 * Must be called inside an existing set() callback — does NOT call set() itself.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resetTextureState(state: any): void {
  state._textureLoadingId.front++
  state._textureLoadingId.back++

  const oldFront = snapshotForDisposal(state.loadedTextures.front)
  const oldBack = snapshotForDisposal(state.loadedTextures.back)

  state.textures.front = { ...DEFAULT_SURFACE_TEXTURE_STATE }
  state.textures.back = { ...DEFAULT_SURFACE_TEXTURE_STATE }
  Object.assign(state.loadedTextures.front, DEFAULT_LOADED_TEXTURES)
  Object.assign(state.loadedTextures.back, DEFAULT_LOADED_TEXTURES)
  state.textureLoading.front = { ...DEFAULT_TEXTURE_LOADING_STATE }
  state.textureLoading.back = { ...DEFAULT_TEXTURE_LOADING_STATE }

  scheduleDisposal(oldFront)
  scheduleDisposal(oldBack)
}

/**
 * Default material for front/back surfaces.
 * Uses glossy plastic preset directly - no overrides needed.
 */
const defaultFrontBackMaterial: PBRMaterialOptions = {
  ...MATERIAL_PRESETS.glossyPlastic.config,
}

const defaultCoreMaterial: PBRMaterialOptions = {
  color: '#0a0a0a',
  metalness: 0.95,
  roughness: 0.15,
  clearcoat: 0.3,
  clearcoatRoughness: 0.2,
  envMapIntensity: 1.0,
  reflectivity: 0.9,
  ior: 2.5,
}

interface MaterialSlice {
  surfaces: SurfaceMaterialOptions
  currentPreset: MaterialPresetName | null

  setSurfaceColor: (surface: MaterialSurface, color: string) => void
  setSurfaceMetalness: (surface: MaterialSurface, value: number) => void
  setSurfaceRoughness: (surface: MaterialSurface, value: number) => void
  setSurfaceClearcoat: (surface: MaterialSurface, value: number) => void
  setSurfaceClearcoatRoughness: (surface: MaterialSurface, value: number) => void
  applyPreset: (presetName: MaterialPresetName) => void
  reset: () => void
}

type MaterialState = MaterialSlice & TextureSlice & CustomPresetSlice

/**
 * Material Store
 *
 * Unified store for all material, texture, and custom preset state.
 * Uses Zustand slice pattern to organize code across files while
 * maintaining a single store for consistent state updates.
 *
 * Slices:
 * - Material: PBR surface properties (this file)
 * - Texture: Loading, UV transforms, displacement (textureStore.ts)
 * - Custom Presets: IndexedDB persistence, blob URLs (customPresetStore.ts)
 */
export const useMaterialStore = create<MaterialState>()(
  immer((set) => ({
    surfaces: {
      front: { ...defaultFrontBackMaterial },
      back: { ...defaultFrontBackMaterial },
      core: { ...defaultCoreMaterial },
    },
    currentPreset: 'glossyPlastic' as MaterialPresetName | null,

    setSurfaceColor: (surface, color) =>
      set((state) => {
        state.surfaces[surface].color = color
        state.currentPreset = null
      }),

    setSurfaceMetalness: (surface, value) =>
      set((state) => {
        state.surfaces[surface].metalness = value
        state.currentPreset = null
      }),

    setSurfaceRoughness: (surface, value) =>
      set((state) => {
        state.surfaces[surface].roughness = value
        state.currentPreset = null
      }),

    setSurfaceClearcoat: (surface, value) =>
      set((state) => {
        state.surfaces[surface].clearcoat = clamp01(value)
        state.currentPreset = null
      }),

    setSurfaceClearcoatRoughness: (surface, value) =>
      set((state) => {
        state.surfaces[surface].clearcoatRoughness = clamp01(value)
        state.currentPreset = null
      }),

    applyPreset: (presetName) =>
      set((state) => {
        const preset = MATERIAL_PRESETS[presetName]
        if (preset) {
          state.surfaces.front = { ...preset.config }
          state.surfaces.back = { ...preset.config }
          state.currentPreset = presetName
          resetTextureState(state)
        }
      }),

    reset: () =>
      set((state) => {
        state.surfaces = {
          front: { ...defaultFrontBackMaterial },
          back: { ...defaultFrontBackMaterial },
          core: { ...defaultCoreMaterial },
        }
        state.currentPreset = 'glossyPlastic'
        resetTextureState(state)
      }),

    ...createTextureSlice(set as Parameters<typeof createTextureSlice>[0]),

    ...createCustomPresetSlice(set as Parameters<typeof createCustomPresetSlice>[0]),
  })),
)
