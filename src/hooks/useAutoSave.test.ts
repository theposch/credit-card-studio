import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import 'fake-indexeddb/auto'
import { useAutoSave } from './useAutoSave'
import { useProjectStore } from '@/stores/projectStore'
import { loadProjectDraft, clearProjectDraft } from '@/lib/storage/projectStorage'
import { PROJECT_FILE_VERSION } from '@/types/project'

vi.mock('@/stores/cardStore', () => ({
  useCardStore: { getState: () => ({ orientation: 'horizontal', thickness: 0.025 }) },
}))
vi.mock('@/stores/chipStore', () => ({
  useChipStore: { getState: () => ({ color: 'gold', visible: true }) },
}))
vi.mock('@/stores/materialStore', () => ({
  useMaterialStore: {
    getState: () => ({
      surfaces: { front: {}, back: {}, core: {} },
      currentPreset: null,
      textures: {
        front: { presetId: null, tintColor: '#fff', displacementEnabled: false, displacementScale: 0.05, uvTransform: { scaleX: 1, scaleY: 1, offsetX: 0, offsetY: 0, rotation: 0 } },
        back: { presetId: null, tintColor: '#fff', displacementEnabled: false, displacementScale: 0.05, uvTransform: { scaleX: 1, scaleY: 1, offsetX: 0, offsetY: 0, rotation: 0 } },
      },
    }),
  },
}))
vi.mock('@/stores/sceneStore', () => ({
  useSceneStore: {
    getState: () => ({
      environment: { type: 'preset', presetId: 'studio', intensity: 1.0, backgroundVisible: true, backgroundIntensity: 1.0 },
      lights: {},
    }),
  },
}))
vi.mock('@/stores/cameraStore', () => ({
  useCameraStore: {
    getState: () => ({
      camera: { position: [0, 0, 5], target: [0, 0, 0], fov: 45 },
      currentPreset: null,
    }),
  },
}))
vi.mock('@/stores/postProcessingStore', () => ({
  usePostProcessingStore: {
    getState: () => ({
      settings: {
        ssao: { enabled: true, radius: 0.05, intensity: 1.5, bias: 0.025 },
        bloom: { enabled: false, intensity: 0.5, luminanceThreshold: 0.9, luminanceSmoothing: 0.025 },
        antiAliasing: { enabled: true, method: 'smaa' },
      },
    }),
  },
}))
vi.mock('@/stores/compositorStore', () => ({
  useCompositorStore: {
    getState: () => ({
      elements: [],
      activeFace: 'front',
      assets: [],
    }),
  },
}))

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

const TEST_DELAY = 50

describe('useAutoSave', () => {
  beforeEach(async () => {
    useProjectStore.getState().reset()
    await clearProjectDraft()
  })

  it('saves a draft after the debounce period when dirty', async () => {
    renderHook(() => useAutoSave(TEST_DELAY))

    act(() => {
      useProjectStore.getState().markDirty()
    })

    await act(async () => {
      await wait(TEST_DELAY + 100)
    })

    const draft = await loadProjectDraft()
    expect(draft).not.toBeNull()
    expect(draft?.snapshot.version).toBe(PROJECT_FILE_VERSION)
  })

  it('does not save when not dirty', async () => {
    renderHook(() => useAutoSave(TEST_DELAY))

    await act(async () => {
      await wait(TEST_DELAY + 100)
    })

    const draft = await loadProjectDraft()
    expect(draft).toBeNull()
  })

  it('updates lastAutoSavedAt in projectStore after saving', async () => {
    renderHook(() => useAutoSave(TEST_DELAY))

    act(() => {
      useProjectStore.getState().markDirty()
    })

    await act(async () => {
      await wait(TEST_DELAY + 100)
    })

    expect(useProjectStore.getState().lastAutoSavedAt).not.toBeNull()
  })
})
