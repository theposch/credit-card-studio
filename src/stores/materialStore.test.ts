import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { useMaterialStore } from '@/stores'
import { clearCustomPresets } from '@/lib/storage/textureStorage'

describe('useMaterialStore', () => {
  beforeEach(async () => {
    // Clear IndexedDB before each test
    await clearCustomPresets()

    // Reset store
    useMaterialStore.getState().reset()
  })

  afterEach(async () => {
    // Clear IndexedDB after each test
    await clearCustomPresets()
  })

  it('should initialize with default materials for all surfaces', () => {
    // Front surface (glossy plastic)
    expect(useMaterialStore.getState().surfaces.front.color).toBe('#4a90e2')
    expect(useMaterialStore.getState().surfaces.front.metalness).toBe(0.0)
    expect(useMaterialStore.getState().surfaces.front.roughness).toBe(0.2)

    // Back surface (glossy plastic)
    expect(useMaterialStore.getState().surfaces.back.color).toBe('#4a90e2')
    expect(useMaterialStore.getState().surfaces.back.metalness).toBe(0.0)
    expect(useMaterialStore.getState().surfaces.back.roughness).toBe(0.2)

    // Core surface (dark metallic)
    expect(useMaterialStore.getState().surfaces.core.color).toBe('#0a0a0a')
    expect(useMaterialStore.getState().surfaces.core.metalness).toBe(0.95)
    expect(useMaterialStore.getState().surfaces.core.roughness).toBe(0.15)
  })

  it('should update front surface color', () => {
    useMaterialStore.getState().setSurfaceColor('front','#ff0000')
    expect(useMaterialStore.getState().surfaces.front.color).toBe('#ff0000')
    expect(useMaterialStore.getState().currentPreset).toBeNull() // Manual edit clears preset
  })

  it('should update back surface color independently', () => {
    useMaterialStore.getState().setSurfaceColor('back','#00ff00')
    expect(useMaterialStore.getState().surfaces.back.color).toBe('#00ff00')
    expect(useMaterialStore.getState().surfaces.front.color).toBe('#4a90e2') // Front unchanged
  })

  it('should update core surface color independently', () => {
    useMaterialStore.getState().setSurfaceColor('core','#ffffff')
    expect(useMaterialStore.getState().surfaces.core.color).toBe('#ffffff')
    expect(useMaterialStore.getState().surfaces.front.color).toBe('#4a90e2') // Front unchanged
  })

  it('should update front surface metalness', () => {
    useMaterialStore.getState().setSurfaceMetalness('front',0.8)
    expect(useMaterialStore.getState().surfaces.front.metalness).toBe(0.8)
  })

  it('should update front surface roughness', () => {
    useMaterialStore.getState().setSurfaceRoughness('front',0.5)
    expect(useMaterialStore.getState().surfaces.front.roughness).toBe(0.5)
  })

  it('should apply preset to front and back surfaces', () => {
    useMaterialStore.getState().applyPreset('brushedMetal')

    // Front and back should have metal properties
    expect(useMaterialStore.getState().surfaces.front.metalness).toBe(1.0)
    expect(useMaterialStore.getState().surfaces.back.metalness).toBe(1.0)

    // Core should remain unchanged
    expect(useMaterialStore.getState().surfaces.core.metalness).toBe(0.95)

    expect(useMaterialStore.getState().currentPreset).toBe('brushedMetal')
  })

  it('should clear current preset when manually editing', () => {
    useMaterialStore.getState().applyPreset('brushedMetal')
    useMaterialStore.getState().setSurfaceMetalness('front',0.5)
    expect(useMaterialStore.getState().currentPreset).toBeNull()
  })

  it('should maintain independent surface properties', () => {
    useMaterialStore.getState().setSurfaceColor('front','#ff0000')
    useMaterialStore.getState().setSurfaceColor('back','#0000ff')
    useMaterialStore.getState().setSurfaceColor('core','#00ff00')
    useMaterialStore.getState().setSurfaceMetalness('front',0.0)
    useMaterialStore.getState().setSurfaceMetalness('back',1.0)

    expect(useMaterialStore.getState().surfaces.front.color).toBe('#ff0000')
    expect(useMaterialStore.getState().surfaces.front.metalness).toBe(0.0)

    expect(useMaterialStore.getState().surfaces.back.color).toBe('#0000ff')
    expect(useMaterialStore.getState().surfaces.back.metalness).toBe(1.0)

    expect(useMaterialStore.getState().surfaces.core.color).toBe('#00ff00')
  })
})

describe('Color format handling', () => {
  it('should update all three surface colors independently', () => {
    useMaterialStore.getState().setSurfaceColor('front','#ff0000')
    useMaterialStore.getState().setSurfaceColor('back','#00ff00')
    useMaterialStore.getState().setSurfaceColor('core','#0000ff')

    expect(useMaterialStore.getState().surfaces.front.color).toBe('#ff0000')
    expect(useMaterialStore.getState().surfaces.back.color).toBe('#00ff00')
    expect(useMaterialStore.getState().surfaces.core.color).toBe('#0000ff')
  })

  it('should clear current preset when color is changed', () => {
    useMaterialStore.getState().applyPreset('glossyPlastic')

    expect(useMaterialStore.getState().currentPreset).toBe('glossyPlastic')

    useMaterialStore.getState().setSurfaceColor('front','#custom')

    expect(useMaterialStore.getState().currentPreset).toBeNull()
  })

  it('should preserve colors when resetting', () => {
    useMaterialStore.getState().setSurfaceColor('front','#ff0000')
    useMaterialStore.getState().reset()

    // After reset, colors should return to default preset colors
    expect(useMaterialStore.getState().surfaces.front.color).toBeDefined()
    expect(useMaterialStore.getState().surfaces.back.color).toBeDefined()
    expect(useMaterialStore.getState().surfaces.core.color).toBe('#0a0a0a')
  })
})

describe('Texture State', () => {
  beforeEach(() => {
    useMaterialStore.getState().reset()
  })

  describe('initial texture state', () => {
    it('should have null preset ID by default', () => {
      expect(useMaterialStore.getState().textures.front.presetId).toBeNull()
      expect(useMaterialStore.getState().textures.back.presetId).toBeNull()
    })

    it('should have white tint color by default', () => {
      expect(useMaterialStore.getState().textures.front.tintColor).toBe('#ffffff')
      expect(useMaterialStore.getState().textures.back.tintColor).toBe('#ffffff')
    })

    it('should have displacement disabled by default', () => {
      expect(useMaterialStore.getState().textures.front.displacementEnabled).toBe(false)
      expect(useMaterialStore.getState().textures.back.displacementEnabled).toBe(false)
    })

    it('should have default UV transform', () => {
      const transform = useMaterialStore.getState().textures.front.uvTransform
      expect(transform.scaleX).toBe(1.0)
      expect(transform.scaleY).toBe(1.0)
      expect(transform.offsetX).toBe(0.0)
      expect(transform.offsetY).toBe(0.0)
      expect(transform.rotation).toBe(0.0)
    })
  })

  describe('setTexturePreset', () => {
    it('should set texture preset ID for front surface', () => {
      useMaterialStore.getState().setTexturePreset('front', 'gold-paint-metal')

      expect(useMaterialStore.getState().textures.front.presetId).toBe('gold-paint-metal')
    })

    it('should set texture preset ID for back surface', () => {
      useMaterialStore.getState().setTexturePreset('back', 'metal-057b')

      expect(useMaterialStore.getState().textures.back.presetId).toBe('metal-057b')
    })

    it('should clear current material preset when texture is set', () => {
      useMaterialStore.getState().applyPreset('glossyPlastic')

      expect(useMaterialStore.getState().currentPreset).toBe('glossyPlastic')

      useMaterialStore.getState().setTexturePreset('front', 'gold-paint-metal')

      expect(useMaterialStore.getState().currentPreset).toBeNull()
    })

    it('should allow setting null to clear texture', () => {
      useMaterialStore.getState().setTexturePreset('front', 'gold-paint-metal')
      useMaterialStore.getState().setTexturePreset('front', null)

      expect(useMaterialStore.getState().textures.front.presetId).toBeNull()
    })
  })

  describe('setTextureTint', () => {
    it('should update front tint color', () => {
      useMaterialStore.getState().setTextureTint('front', '#ff0000')

      expect(useMaterialStore.getState().textures.front.tintColor).toBe('#ff0000')
    })

    it('should update back tint color independently', () => {
      useMaterialStore.getState().setTextureTint('front', '#ff0000')
      useMaterialStore.getState().setTextureTint('back', '#00ff00')

      expect(useMaterialStore.getState().textures.front.tintColor).toBe('#ff0000')
      expect(useMaterialStore.getState().textures.back.tintColor).toBe('#00ff00')
    })
  })

  describe('setTextureDisplacement', () => {
    it('should enable displacement for front', () => {
      useMaterialStore.getState().setTextureDisplacement('front', true)

      expect(useMaterialStore.getState().textures.front.displacementEnabled).toBe(true)
    })

    it('should disable displacement for front', () => {
      useMaterialStore.getState().setTextureDisplacement('front', true)
      useMaterialStore.getState().setTextureDisplacement('front', false)

      expect(useMaterialStore.getState().textures.front.displacementEnabled).toBe(false)
    })
  })

  describe('setTextureDisplacementScale', () => {
    it('should update displacement scale for front surface', () => {
      useMaterialStore.getState().setTextureDisplacementScale('front', 0.15)

      expect(useMaterialStore.getState().textures.front.displacementScale).toBe(0.15)
    })

    it('should update displacement scale for back surface', () => {
      useMaterialStore.getState().setTextureDisplacementScale('back', 0.08)

      expect(useMaterialStore.getState().textures.back.displacementScale).toBe(0.08)
    })

    it('should clamp displacement scale to valid range', () => {
      useMaterialStore.getState().setTextureDisplacementScale('front', 0.25) // Above max

      expect(useMaterialStore.getState().textures.front.displacementScale).toBeLessThanOrEqual(0.2)

      useMaterialStore.getState().setTextureDisplacementScale('front', 0.005) // Below min

      expect(useMaterialStore.getState().textures.front.displacementScale).toBeGreaterThanOrEqual(0.01)
    })
  })

  describe('setTextureUVScale', () => {
    it('should update UV scale', () => {
      useMaterialStore.getState().setTextureUVScale('front', 2.0, 1.5)

      expect(useMaterialStore.getState().textures.front.uvTransform.scaleX).toBe(2.0)
      expect(useMaterialStore.getState().textures.front.uvTransform.scaleY).toBe(1.5)
    })
  })

  describe('setTextureUVOffset', () => {
    it('should update UV offset', () => {
      useMaterialStore.getState().setTextureUVOffset('front', 0.5, 0.3)

      expect(useMaterialStore.getState().textures.front.uvTransform.offsetX).toBe(0.5)
      expect(useMaterialStore.getState().textures.front.uvTransform.offsetY).toBe(0.3)
    })
  })

  describe('setTextureUVRotation', () => {
    it('should update UV rotation', () => {
      useMaterialStore.getState().setTextureUVRotation('front', Math.PI / 2)

      expect(useMaterialStore.getState().textures.front.uvTransform.rotation).toBe(Math.PI / 2)
    })
  })

  describe('clearTexture', () => {
    it('should reset texture to default state', () => {
      useMaterialStore.getState().setTexturePreset('front', 'gold-paint-metal')
      useMaterialStore.getState().setTextureTint('front', '#ff0000')
      useMaterialStore.getState().setTextureDisplacement('front', true)
      useMaterialStore.getState().setTextureUVScale('front', 2.0, 2.0)

      useMaterialStore.getState().clearTexture('front')

      expect(useMaterialStore.getState().textures.front.presetId).toBeNull()
      expect(useMaterialStore.getState().textures.front.tintColor).toBe('#ffffff')
      expect(useMaterialStore.getState().textures.front.displacementEnabled).toBe(false)
      expect(useMaterialStore.getState().textures.front.uvTransform.scaleX).toBe(1.0)
    })
  })

  describe('applyPreset with textures', () => {
    it('should clear textures when material preset is applied', () => {
      useMaterialStore.getState().setTexturePreset('front', 'gold-paint-metal')

      expect(useMaterialStore.getState().textures.front.presetId).toBe('gold-paint-metal')

      useMaterialStore.getState().applyPreset('brushedMetal')

      expect(useMaterialStore.getState().textures.front.presetId).toBeNull()
      expect(useMaterialStore.getState().textures.back.presetId).toBeNull()
    })
  })

  describe('custom presets', () => {
    // Helper to create a mock custom preset with unique ID
    const createMockCustomPreset = async (name?: string) => {
      const { createCustomPreset } = await import('@/lib/textures/textureBundleParser')
      const createMockFile = (fileName: string): File => {
        // Use plain Blob instead of File for better fake-indexeddb compatibility
        const blob = new Blob(['test-data'], { type: 'image/png' })
        return new File([blob], fileName, { type: 'image/png' })
      }

      // Use timestamp + random for truly unique IDs
      const uniqueName = name || `Test-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

      const files = {
        color: createMockFile(`${uniqueName}_Color.png`),
        normal: createMockFile(`${uniqueName}_Normal.png`),
        roughness: createMockFile(`${uniqueName}_Roughness.png`),
        metalness: createMockFile(`${uniqueName}_Metalness.png`),
        ao: null,
        displacement: null,
      }

      return await createCustomPreset(files, uniqueName)
    }

    describe('addCustomPreset', () => {
      it('should add custom preset to state', async () => {
        const bundle = await createMockCustomPreset()

        await useMaterialStore.getState().addCustomPreset(bundle.preset, bundle.blobURLs, bundle.storedPreset)

        const added = useMaterialStore.getState().customPresets.find(p => p.id === bundle.preset.id)
        expect(added).toBeDefined()
        if (!added) throw new Error('Preset should be added')
        expect(added.isCustom).toBe(true)
      })

      it('should store blob URLs for custom preset', async () => {
        const bundle = await createMockCustomPreset()

        await useMaterialStore.getState().addCustomPreset(bundle.preset, bundle.blobURLs, bundle.storedPreset)

        expect(useMaterialStore.getState().customPresetBlobURLs[bundle.preset.id]).toBeDefined()
        expect(useMaterialStore.getState().customPresetBlobURLs[bundle.preset.id]?.color).toMatch(/^blob:/)
      })

      it('should save preset to IndexedDB', async () => {
        const bundle = await createMockCustomPreset()

        await useMaterialStore.getState().addCustomPreset(bundle.preset, bundle.blobURLs, bundle.storedPreset)

        // Load from IndexedDB to verify
        const { loadCustomPresets } = await import('@/lib/storage/textureStorage')
        const stored = await loadCustomPresets()

        const savedPreset = stored.find(p => p.id === bundle.preset.id)
        expect(savedPreset).toBeDefined()
        if (!savedPreset) throw new Error('Preset should be saved')
        expect(savedPreset.id).toBe(bundle.preset.id)
      })
    })

    describe('deleteCustomPreset', () => {
      it('should remove custom preset from state', async () => {
        const bundle = await createMockCustomPreset()

        await useMaterialStore.getState().addCustomPreset(bundle.preset, bundle.blobURLs, bundle.storedPreset)

        const added = useMaterialStore.getState().customPresets.find(p => p.id === bundle.preset.id)
        expect(added).toBeDefined()

        await useMaterialStore.getState().deleteCustomPreset(bundle.preset.id)

        const deleted = useMaterialStore.getState().customPresets.find(p => p.id === bundle.preset.id)
        expect(deleted).toBeUndefined()
      })

      it('should remove blob URLs from state', async () => {
        const bundle = await createMockCustomPreset()

        await useMaterialStore.getState().addCustomPreset(bundle.preset, bundle.blobURLs, bundle.storedPreset)

        expect(useMaterialStore.getState().customPresetBlobURLs[bundle.preset.id]).toBeDefined()

        await useMaterialStore.getState().deleteCustomPreset(bundle.preset.id)

        expect(useMaterialStore.getState().customPresetBlobURLs[bundle.preset.id]).toBeUndefined()
      })

      it('should delete preset from IndexedDB', async () => {
        const bundle = await createMockCustomPreset()

        await useMaterialStore.getState().addCustomPreset(bundle.preset, bundle.blobURLs, bundle.storedPreset)

        await useMaterialStore.getState().deleteCustomPreset(bundle.preset.id)

        const { loadCustomPresets } = await import('@/lib/storage/textureStorage')
        const stored = await loadCustomPresets()

        const deletedPreset = stored.find(p => p.id === bundle.preset.id)
        expect(deletedPreset).toBeUndefined()
      })
    })

    describe('loadCustomPresets', () => {
      it('should load custom presets from IndexedDB', async () => {
        const bundle = await createMockCustomPreset()

        // Save directly to IndexedDB
        const { saveCustomPreset } = await import('@/lib/storage/textureStorage')
        await saveCustomPreset(bundle.storedPreset)

        // Load into store
        await useMaterialStore.getState().loadCustomPresets()

        const loaded = useMaterialStore.getState().customPresets.find(p => p.id === bundle.preset.id)
        expect(loaded).toBeDefined()
        if (!loaded) throw new Error('Preset should be loaded')
        expect(loaded.id).toBe(bundle.preset.id)
      })

      it('should recreate blob URLs from stored presets', async () => {
        const bundle = await createMockCustomPreset()

        const { saveCustomPreset } = await import('@/lib/storage/textureStorage')
        await saveCustomPreset(bundle.storedPreset)

        await useMaterialStore.getState().loadCustomPresets()

        expect(useMaterialStore.getState().customPresetBlobURLs[bundle.preset.id]).toBeDefined()
        expect(useMaterialStore.getState().customPresetBlobURLs[bundle.preset.id]?.color).toMatch(/^blob:/)
      })
    })

    describe('setTexturePreset with custom presets', () => {
      it('should be able to set a custom preset as active texture', async () => {
        const bundle = await createMockCustomPreset()

        // Add custom preset
        await useMaterialStore.getState().addCustomPreset(bundle.preset, bundle.blobURLs, bundle.storedPreset)

        // Verify preset was added to store
        const addedPreset = useMaterialStore.getState().customPresets.find(p => p.id === bundle.preset.id)
        expect(addedPreset).toBeDefined()
        expect(addedPreset?.id).toBe(bundle.preset.id)
        expect(addedPreset?.basePath).toBe('blob://')
        expect(addedPreset?.isCustom).toBe(true)

        // Set it as active texture
        useMaterialStore.getState().setTexturePreset('front', bundle.preset.id)

        // Should start loading process
        expect(useMaterialStore.getState().textures.front.presetId).toBe(bundle.preset.id)
        expect(useMaterialStore.getState().textureLoading.front.isLoading).toBe(true)
        expect(useMaterialStore.getState().textureLoading.front.progress).toBe(0)
        expect(useMaterialStore.getState().textureLoading.front.error).toBeNull()

        // The key test: the preset was found and loading started
        // (actual texture loading is tested in textureLoader.test.ts)
      })
    })

    describe('clearAllCustomPresets', () => {
      it('should remove all custom presets from state', async () => {
        const bundle1 = await createMockCustomPreset()

        // Add delay for unique timestamp
        await new Promise(resolve => setTimeout(resolve, 5))
        const bundle2 = await createMockCustomPreset()

        await useMaterialStore.getState().addCustomPreset(bundle1.preset, bundle1.blobURLs, bundle1.storedPreset)

        await useMaterialStore.getState().addCustomPreset(bundle2.preset, bundle2.blobURLs, bundle2.storedPreset)

        const countBefore = useMaterialStore.getState().customPresets.length
        expect(countBefore).toBeGreaterThanOrEqual(2)

        await useMaterialStore.getState().clearAllCustomPresets()

        expect(useMaterialStore.getState().customPresets).toHaveLength(0)
      })

      it('should clear all from IndexedDB', async () => {
        const bundle = await createMockCustomPreset()

        await useMaterialStore.getState().addCustomPreset(bundle.preset, bundle.blobURLs, bundle.storedPreset)

        await useMaterialStore.getState().clearAllCustomPresets()

        const { loadCustomPresets } = await import('@/lib/storage/textureStorage')
        const stored = await loadCustomPresets()

        // Should clear all presets
        expect(stored).toHaveLength(0)
      })
    })
  })
})
