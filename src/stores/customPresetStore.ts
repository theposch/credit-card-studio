import type { TexturePreset, StoredCustomPreset } from '@/types'
import { revokeBlobURLs } from '@/lib/textures'
import {
  saveCustomPreset,
  loadCustomPresets as loadCustomPresetsFromDB,
  deleteCustomPreset as deleteCustomPresetFromDB,
  clearCustomPresets as clearCustomPresetsFromDB,
} from '@/lib/storage/textureStorage'

export interface CustomPresetSlice {
  /** User-uploaded custom texture presets */
  customPresets: TexturePreset[]

  /** Blob URLs for custom presets (presetId -> mapType -> blobURL) */
  customPresetBlobURLs: Record<string, Record<string, string>>

  /** Error from last IndexedDB operation (null = no error) */
  customPresetsError: string | null

  /** Add a custom preset (saves to IndexedDB and stores blob URLs) */
  addCustomPreset: (
    preset: TexturePreset,
    blobURLs: Record<string, string>,
    storedPreset: StoredCustomPreset,
  ) => Promise<void>

  /** Delete a custom preset (removes from IndexedDB and revokes blob URLs) */
  deleteCustomPreset: (id: string) => Promise<void>

  /** Load custom presets from IndexedDB (called on app init) */
  loadCustomPresets: () => Promise<void>

  /** Clear all custom presets (useful for testing/reset) */
  clearAllCustomPresets: () => Promise<void>
}

import type { ImmerSet } from './types'

/**
 * Create custom preset slice state and actions
 *
 * Manages user-uploaded custom texture presets with IndexedDB persistence.
 * Separated from material store for single responsibility.
 *
 * Responsibilities:
 * - CRUD operations for custom presets
 * - IndexedDB persistence
 * - Blob URL lifecycle management
 * - Error recovery for failed IndexedDB operations
 */
export function createCustomPresetSlice(set: ImmerSet): CustomPresetSlice {
  return {
    customPresets: [],
    customPresetBlobURLs: {},
    customPresetsError: null,

    addCustomPreset: async (preset, blobURLs, storedPreset) => {
      try {
        await saveCustomPreset(storedPreset)

        set((state) => {
          state.customPresets.push(preset)
          state.customPresetBlobURLs[preset.id] = blobURLs
          state.customPresetsError = null
        })
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to save custom preset'
        set((state) => {
          state.customPresetsError = message
        })
        throw error
      }
    },

    deleteCustomPreset: async (id) => {
      try {
        await deleteCustomPresetFromDB(id)

        set((state) => {
          const urls = state.customPresetBlobURLs[id]
          if (urls) {
            revokeBlobURLs(urls)
          }

          state.customPresets = state.customPresets.filter((p: TexturePreset) => p.id !== id)
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { [id]: _unused, ...remaining } = state.customPresetBlobURLs
          state.customPresetBlobURLs = remaining
          state.customPresetsError = null
        })
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to delete custom preset'
        set((state) => {
          state.customPresetsError = message
        })
        throw error
      }
    },

    loadCustomPresets: async () => {
      set((state) => {
        state.customPresetsError = null
      })

      try {
        const stored = await loadCustomPresetsFromDB()

        const presets: TexturePreset[] = []
        const blobURLs: Record<string, Record<string, string>> = {}
        const invalidIds: string[] = []

        for (const item of stored) {
          try {
            const urls: Record<string, string> = {
              color: URL.createObjectURL(item.files.color),
              normal: URL.createObjectURL(item.files.normal),
              roughness: URL.createObjectURL(item.files.roughness),
            }

            if (item.files.metalness) {
              urls.metalness = URL.createObjectURL(item.files.metalness)
            }
            if (item.files.ao) {
              urls.ao = URL.createObjectURL(item.files.ao)
            }
            if (item.files.displacement) {
              urls.displacement = URL.createObjectURL(item.files.displacement)
            }

            if (!urls.color || !urls.normal || !urls.roughness) {
              invalidIds.push(item.id)
              continue
            }

            const preset: TexturePreset = {
              id: item.id,
              name: item.name,
              displayName: item.displayName,
              basePath: 'blob://',
              isCustom: true,
              maps: {
                color: urls.color,
                normal: urls.normal,
                roughness: urls.roughness,
                metalness: urls.metalness || null,
                ao: urls.ao || null,
                displacement: urls.displacement || null,
              },
            }

            presets.push(preset)
            blobURLs[item.id] = urls
          } catch (itemError) {
            console.error(`Failed to restore custom preset ${item.id}:`, itemError)
            invalidIds.push(item.id)
          }
        }

        // Clean up corrupt presets from IndexedDB (best effort)
        for (const id of invalidIds) {
          await deleteCustomPresetFromDB(id).catch(() => {
            /* best effort cleanup */
          })
        }

        set((state) => {
          state.customPresets = presets
          state.customPresetBlobURLs = blobURLs

          if (invalidIds.length > 0) {
            state.customPresetsError = `Recovered: ${invalidIds.length} corrupt preset(s) removed`
          }
        })
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to load custom textures'
        console.error('[customPresetStore] loadCustomPresets failed:', message)

        set((state) => {
          state.customPresetsError =
            'Failed to load custom textures. Using built-in presets only.'
        })
      }
    },

    clearAllCustomPresets: async () => {
      try {
        await clearCustomPresetsFromDB()

        set((state) => {
          Object.values(state.customPresetBlobURLs as Record<string, Record<string, string>>).forEach((urls) => {
            revokeBlobURLs(urls)
          })

          state.customPresets = []
          state.customPresetBlobURLs = {}
          state.customPresetsError = null
        })
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to clear custom presets'
        set((state) => {
          state.customPresetsError = message
        })
        throw error
      }
    },
  }
}
