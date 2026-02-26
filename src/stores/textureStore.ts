import type {
  SurfaceTextureState,
  LoadedTextures,
  TextureLoadingState,
  UVTransform,
  TexturePreset,
} from '@/types'
import { getTexturePreset } from '@/constants/texturePresets'
import { loadTextureSet, disposeTextureSet } from '@/lib/textures'

const DEFAULT_UV_TRANSFORM: UVTransform = {
  scaleX: 1.0,
  scaleY: 1.0,
  offsetX: 0.0,
  offsetY: 0.0,
  rotation: 0.0,
}

export const DEFAULT_SURFACE_TEXTURE_STATE: SurfaceTextureState = {
  presetId: null,
  tintColor: '#ffffff',
  displacementEnabled: false,
  displacementScale: 0.05,
  uvTransform: { ...DEFAULT_UV_TRANSFORM },
}

export const DEFAULT_LOADED_TEXTURES: LoadedTextures = {
  color: null,
  normal: null,
  roughness: null,
  metalness: null,
  ao: null,
  displacement: null,
}

export const DEFAULT_TEXTURE_LOADING_STATE: TextureLoadingState = {
  isLoading: false,
  error: null,
  progress: 0,
}

/**
 * Safely snapshot Immer draft for disposal after state update.
 * Uses generic Record type to avoid WritableDraft incompatibilities
 * with Three.js texture objects across slice boundaries.
 */
export function snapshotForDisposal(
  draftTextures: Record<string, unknown>,
): LoadedTextures {
  return { ...draftTextures } as unknown as LoadedTextures
}

/**
 * Schedule texture disposal after state update (prevents flicker)
 */
export function scheduleDisposal(textures: LoadedTextures): void {
  setTimeout(() => disposeTextureSet(textures), 0)
}

export type TextureSurface = 'front' | 'back'

export interface TextureSlice {
  /** Texture configuration per surface */
  textures: {
    front: SurfaceTextureState
    back: SurfaceTextureState
  }

  /** Loaded Three.js texture objects (runtime, not serializable) */
  loadedTextures: {
    front: LoadedTextures
    back: LoadedTextures
  }

  /** Loading progress per surface */
  textureLoading: {
    front: TextureLoadingState
    back: TextureLoadingState
  }

  /** Loading operation ID for race condition prevention */
  _textureLoadingId: {
    front: number
    back: number
  }

  setTexturePreset: (surface: TextureSurface, presetId: string | null) => void
  setTextureTint: (surface: TextureSurface, color: string) => void
  setTextureDisplacement: (surface: TextureSurface, enabled: boolean) => void
  setTextureDisplacementScale: (surface: TextureSurface, scale: number) => void
  setTextureUVScale: (surface: TextureSurface, scaleX: number, scaleY: number) => void
  setTextureUVOffset: (surface: TextureSurface, offsetX: number, offsetY: number) => void
  setTextureUVRotation: (surface: TextureSurface, rotation: number) => void
  resetTextureUVTransform: (surface: TextureSurface) => void
  clearTexture: (surface: TextureSurface) => void
}

import type { ImmerSet } from './types'

/**
 * Create texture slice state and actions
 *
 * Separated from material store for single responsibility.
 * Manages: texture loading, UV transforms, displacement, tint, GPU lifecycle.
 */
export function createTextureSlice(set: ImmerSet): TextureSlice {
  return {
    textures: {
      front: { ...DEFAULT_SURFACE_TEXTURE_STATE },
      back: { ...DEFAULT_SURFACE_TEXTURE_STATE },
    },
    loadedTextures: {
      front: { ...DEFAULT_LOADED_TEXTURES },
      back: { ...DEFAULT_LOADED_TEXTURES },
    },
    textureLoading: {
      front: { ...DEFAULT_TEXTURE_LOADING_STATE },
      back: { ...DEFAULT_TEXTURE_LOADING_STATE },
    },
    _textureLoadingId: {
      front: 0,
      back: 0,
    },

    setTexturePreset: (surface, presetId) =>
      set((state) => {
        const loadingId = ++state._textureLoadingId[surface]
        state.textures[surface].presetId = presetId
        state.currentPreset = null

        if (presetId) {
          state.textureLoading[surface] = {
            isLoading: true,
            error: null,
            progress: 0,
          }

          const preset =
            getTexturePreset(presetId) ||
            state.customPresets.find((p: TexturePreset) => p.id === presetId)

          if (preset) {
            loadTextureSet(preset, (progress) => {
              set((state) => {
                if (state._textureLoadingId[surface] === loadingId) {
                  state.textureLoading[surface].progress = progress
                }
              })
            })
              .then((newTextures) => {
                set((state) => {
                  if (state._textureLoadingId[surface] === loadingId) {
                    const oldTextures = snapshotForDisposal(state.loadedTextures[surface])
                    Object.assign(state.loadedTextures[surface], newTextures)
                    state.textureLoading[surface] = {
                      isLoading: false,
                      error: null,
                      progress: 1.0,
                    }
                    scheduleDisposal(oldTextures)
                  } else {
                    disposeTextureSet(newTextures)
                  }
                })
              })
              .catch((error) => {
                set((state) => {
                  if (state._textureLoadingId[surface] === loadingId) {
                    state.textureLoading[surface] = {
                      isLoading: false,
                      error: error instanceof Error ? error.message : 'Failed to load texture',
                      progress: 0,
                    }
                  }
                })
              })
          }
        } else {
          const oldTextures = snapshotForDisposal(state.loadedTextures[surface])
          Object.assign(state.loadedTextures[surface], DEFAULT_LOADED_TEXTURES)
          state.textureLoading[surface] = { ...DEFAULT_TEXTURE_LOADING_STATE }
          scheduleDisposal(oldTextures)
        }
      }),

    setTextureTint: (surface, color) =>
      set((state) => {
        state.textures[surface].tintColor = color
      }),

    setTextureDisplacement: (surface, enabled) =>
      set((state) => {
        state.textures[surface].displacementEnabled = enabled
      }),

    setTextureDisplacementScale: (surface, scale) =>
      set((state) => {
        state.textures[surface].displacementScale = Math.max(0.01, Math.min(0.2, scale))
      }),

    setTextureUVScale: (surface, scaleX, scaleY) =>
      set((state) => {
        state.textures[surface].uvTransform.scaleX = scaleX
        state.textures[surface].uvTransform.scaleY = scaleY
      }),

    setTextureUVOffset: (surface, offsetX, offsetY) =>
      set((state) => {
        state.textures[surface].uvTransform.offsetX = offsetX
        state.textures[surface].uvTransform.offsetY = offsetY
      }),

    setTextureUVRotation: (surface, rotation) =>
      set((state) => {
        state.textures[surface].uvTransform.rotation = rotation
      }),

    resetTextureUVTransform: (surface) =>
      set((state) => {
        state.textures[surface].uvTransform = { ...DEFAULT_UV_TRANSFORM }
      }),

    clearTexture: (surface) =>
      set((state) => {
        state._textureLoadingId[surface]++
        const oldTextures = snapshotForDisposal(state.loadedTextures[surface])
        state.textures[surface] = { ...DEFAULT_SURFACE_TEXTURE_STATE }
        Object.assign(state.loadedTextures[surface], DEFAULT_LOADED_TEXTURES)
        state.textureLoading[surface] = { ...DEFAULT_TEXTURE_LOADING_STATE }
        scheduleDisposal(oldTextures)
      }),
  }
}

