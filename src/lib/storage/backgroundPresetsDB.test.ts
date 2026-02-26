import { describe, it, expect, beforeEach } from 'vitest'
import 'fake-indexeddb/auto'
import {
  saveBackgroundPreset,
  getBackgroundPreset,
  getAllBackgroundPresets,
  deleteBackgroundPreset,
  clearAllBackgroundPresets,
} from './backgroundPresetsDB'
import type { BackgroundPreset } from '@/constants/backgroundPresets'
import { DEFAULT_IMAGE_TRANSFORM, DEFAULT_BACKGROUND_EFFECTS } from '@/types/environment'

describe('backgroundPresetsDB', () => {
  beforeEach(async () => {
    await clearAllBackgroundPresets()
  })

  const mockPreset: BackgroundPreset = {
    id: 'test-preset',
    name: 'Test Preset',
    category: 'custom',
    background: {
      mode: 'solid',
      color: '#ff0000',
      gradientStops: [],
      gradientAngle: 0,
      imageUrl: null,
      imageFit: 'cover',
      imageTransform: { ...DEFAULT_IMAGE_TRANSFORM },
      effects: { ...DEFAULT_BACKGROUND_EFFECTS },
    },
  }

  it('saves and retrieves a preset', async () => {
    await saveBackgroundPreset(mockPreset)
    const retrieved = await getBackgroundPreset(mockPreset.id)
    expect(retrieved).toEqual(mockPreset)
  })

  it('returns undefined for non-existent preset', async () => {
    const retrieved = await getBackgroundPreset('non-existent')
    expect(retrieved).toBeUndefined()
  })

  it('gets all presets', async () => {
    const preset1 = { ...mockPreset, id: 'preset-1', name: 'Preset 1' }
    const preset2 = { ...mockPreset, id: 'preset-2', name: 'Preset 2' }

    await saveBackgroundPreset(preset1)
    await saveBackgroundPreset(preset2)

    const all = await getAllBackgroundPresets()
    expect(all).toHaveLength(2)
    expect(all).toEqual(expect.arrayContaining([preset1, preset2]))
  })

  it('deletes a preset', async () => {
    await saveBackgroundPreset(mockPreset)
    expect(await getBackgroundPreset(mockPreset.id)).toBeDefined()

    await deleteBackgroundPreset(mockPreset.id)
    expect(await getBackgroundPreset(mockPreset.id)).toBeUndefined()
  })

  it('clears all presets', async () => {
    await saveBackgroundPreset({ ...mockPreset, id: 'preset-1' })
    await saveBackgroundPreset({ ...mockPreset, id: 'preset-2' })

    expect(await getAllBackgroundPresets()).toHaveLength(2)

    await clearAllBackgroundPresets()
    expect(await getAllBackgroundPresets()).toHaveLength(0)
  })

  it('overwrites existing preset with same ID', async () => {
    await saveBackgroundPreset(mockPreset)

    const updated = { ...mockPreset, name: 'Updated Name' }
    await saveBackgroundPreset(updated)

    const retrieved = await getBackgroundPreset(mockPreset.id)
    expect(retrieved?.name).toBe('Updated Name')

    const all = await getAllBackgroundPresets()
    expect(all).toHaveLength(1)
  })
})
