import { describe, it, expect, beforeEach } from 'vitest'
import 'fake-indexeddb/auto'
import {
  saveProjectDraft,
  loadProjectDraft,
  clearProjectDraft,
} from './projectStorage'
import type { ProjectFile } from '@/types/project'

function makeTestSnapshot(): ProjectFile {
  return {
    version: 1,
    metadata: {
      name: 'Test Project',
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-01T00:00:00.000Z',
    },
    card: { orientation: 'horizontal', thickness: 0.025 },
    chip: { color: 'gold', visible: true },
    materials: {
      surfaces: {
        front: { color: '#ffffff', metalness: 0, roughness: 0.5, clearcoat: 0, clearcoatRoughness: 0, envMapIntensity: 1, reflectivity: 0.5, ior: 1.5 },
        back: { color: '#ffffff', metalness: 0, roughness: 0.5, clearcoat: 0, clearcoatRoughness: 0, envMapIntensity: 1, reflectivity: 0.5, ior: 1.5 },
        core: { color: '#ffffff', metalness: 0, roughness: 0.5, clearcoat: 0, clearcoatRoughness: 0, envMapIntensity: 1, reflectivity: 0.5, ior: 1.5 },
      },
      currentPreset: null,
    },
    textures: {
      front: { presetId: null, tintColor: '#ffffff', displacementEnabled: false, displacementScale: 0.05, uvTransform: { scaleX: 1, scaleY: 1, offsetX: 0, offsetY: 0, rotation: 0 } },
      back: { presetId: null, tintColor: '#ffffff', displacementEnabled: false, displacementScale: 0.05, uvTransform: { scaleX: 1, scaleY: 1, offsetX: 0, offsetY: 0, rotation: 0 } },
    },
    environment: { type: 'preset', presetId: 'studio', intensity: 1.0, fillIntensity: 0, backgroundVisible: true, backgroundIntensity: 1.0 },
    lights: {},
    camera: { state: { position: [0, 0, 5], target: [0, 0, 0], fov: 45 }, currentPreset: null },
    postProcessing: {
      enabled: true,
      ssao: { enabled: true, samples: 21, radius: 0.05, intensity: 1.5, bias: 0.025 },
      bloom: { enabled: false, intensity: 0.5, luminanceThreshold: 0.9, luminanceSmoothing: 0.025 },
      antialiasing: { enabled: true, type: 'smaa' as const },
    },
    compositor: { elements: [], activeFace: 'front', assets: [] },
  }
}

describe('projectStorage', () => {
  beforeEach(async () => {
    await clearProjectDraft()
  })

  describe('saveProjectDraft', () => {
    it('saves a draft without throwing', async () => {
      await expect(saveProjectDraft(makeTestSnapshot())).resolves.not.toThrow()
    })
  })

  describe('loadProjectDraft', () => {
    it('returns null when no draft exists', async () => {
      const result = await loadProjectDraft()
      expect(result).toBeNull()
    })

    it('returns the saved draft with savedAt timestamp', async () => {
      const snapshot = makeTestSnapshot()
      await saveProjectDraft(snapshot)

      const result = await loadProjectDraft()
      expect(result).not.toBeNull()
      expect(result?.snapshot.metadata.name).toBe('Test Project')
      expect(result?.savedAt).toBeTruthy()
    })

    it('overwrites previous draft on re-save', async () => {
      const snapshot1 = makeTestSnapshot()
      snapshot1.metadata.name = 'First'
      await saveProjectDraft(snapshot1)

      const snapshot2 = makeTestSnapshot()
      snapshot2.metadata.name = 'Second'
      await saveProjectDraft(snapshot2)

      const result = await loadProjectDraft()
      expect(result?.snapshot.metadata.name).toBe('Second')
    })
  })

  describe('clearProjectDraft', () => {
    it('removes saved draft', async () => {
      await saveProjectDraft(makeTestSnapshot())
      await clearProjectDraft()
      const result = await loadProjectDraft()
      expect(result).toBeNull()
    })

    it('does not throw when no draft exists', async () => {
      await expect(clearProjectDraft()).resolves.not.toThrow()
    })
  })
})
