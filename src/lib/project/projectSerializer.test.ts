import { describe, it, expect, beforeEach } from 'vitest'
import { createProjectSnapshot } from './projectSerializer'
import { useCardStore } from '@/stores/cardStore'
import { useChipStore } from '@/stores/chipStore'
import { useMaterialStore } from '@/stores/materialStore'
import { useSceneStore } from '@/stores/sceneStore'
import { useCameraStore } from '@/stores/cameraStore'
import { usePostProcessingStore } from '@/stores/postProcessingStore'
import { useCompositorStore } from '@/stores/compositorStore'
import { useKeyframeStore } from '@/stores/keyframeStore'
import { PROJECT_FILE_VERSION } from '@/types/project'
import { DEFAULT_SCENE_BACKGROUND } from '@/types/environment'
import type { ViewportSnapshot } from '@/types/animation'

describe('createProjectSnapshot', () => {
  beforeEach(() => {
    useCardStore.getState().reset()
    useMaterialStore.getState().reset()
    useCameraStore.getState().reset()
    usePostProcessingStore.getState().reset()
    useKeyframeStore.getState().reset()
  })

  it('returns a ProjectFile with the correct version', () => {
    const snapshot = createProjectSnapshot('Test Project')
    expect(snapshot.version).toBe(PROJECT_FILE_VERSION)
  })

  it('includes metadata with name and timestamps', () => {
    const snapshot = createProjectSnapshot('My Card Design')
    expect(snapshot.metadata.name).toBe('My Card Design')
    expect(snapshot.metadata.createdAt).toBeTruthy()
    expect(snapshot.metadata.updatedAt).toBeTruthy()
    // Timestamps should be valid ISO strings
    expect(() => new Date(snapshot.metadata.createdAt)).not.toThrow()
    expect(() => new Date(snapshot.metadata.updatedAt)).not.toThrow()
  })

  it('captures card store state', () => {
    useCardStore.getState().setOrientation('vertical')
    useCardStore.getState().setThickness(0.05)

    const snapshot = createProjectSnapshot('Test')
    expect(snapshot.card.orientation).toBe('vertical')
    expect(snapshot.card.thickness).toBe(0.05)
  })

  it('captures card position and rotation', () => {
    useCardStore.getState().setPosition([1, 5, -2])
    useCardStore.getState().setRotation([0.3, 0.6, 0])

    const snapshot = createProjectSnapshot('Test')
    expect(snapshot.card.position).toEqual([1, 5, -2])
    expect(snapshot.card.rotation).toEqual([0.3, 0.6, 0])
  })

  it('captures default card position and rotation as [0,0,0]', () => {
    const snapshot = createProjectSnapshot('Test')
    expect(snapshot.card.position).toEqual([0, 0, 0])
    expect(snapshot.card.rotation).toEqual([0, 0, 0])
  })

  it('captures chip store state', () => {
    useChipStore.setState({ color: 'silver', visible: false })

    const snapshot = createProjectSnapshot('Test')
    expect(snapshot.chip.color).toBe('silver')
    expect(snapshot.chip.visible).toBe(false)
  })

  it('captures material store surfaces and preset', () => {
    const snapshot = createProjectSnapshot('Test')
    expect(snapshot.materials.surfaces).toBeDefined()
    expect(snapshot.materials.surfaces.front).toBeDefined()
    expect(snapshot.materials.surfaces.back).toBeDefined()
    expect(snapshot.materials.surfaces.core).toBeDefined()
    expect(snapshot.materials.currentPreset).toBe('glossyPlastic')
  })

  it('captures texture state without runtime Three.js objects', () => {
    const snapshot = createProjectSnapshot('Test')
    expect(snapshot.textures.front).toBeDefined()
    expect(snapshot.textures.back).toBeDefined()
    expect(snapshot.textures.front.presetId).toBeNull()
    expect(snapshot.textures.front.tintColor).toBe('#ffffff')
    // Should NOT include loadedTextures or textureLoading
    expect((snapshot as unknown as Record<string, unknown>).loadedTextures).toBeUndefined()
  })

  it('captures environment settings', () => {
    const snapshot = createProjectSnapshot('Test')
    expect(snapshot.environment).toBeDefined()
    expect(snapshot.environment.type).toBe('preset')
    expect(snapshot.environment.presetId).toBe('studio')
  })

  it('captures default background settings', () => {
    const snapshot = createProjectSnapshot('Test')
    expect(snapshot.background).toEqual(DEFAULT_SCENE_BACKGROUND)
  })

  it('captures modified background settings', () => {
    useSceneStore.getState().setBackgroundMode('linear-gradient')
    useSceneStore.getState().setGradientAngle(45)
    const snapshot = createProjectSnapshot('Test')
    expect(snapshot.background?.mode).toBe('linear-gradient')
    expect(snapshot.background?.gradientAngle).toBe(45)
  })

  it('captures lighting configuration', () => {
    const snapshot = createProjectSnapshot('Test')
    expect(snapshot.lights).toBeDefined()
    expect(snapshot.lights['key-light']).toBeDefined()
    expect(snapshot.lights['key-light']?.type).toBe('directional')
  })

  it('captures camera state and preset', () => {
    const snapshot = createProjectSnapshot('Test')
    expect(snapshot.camera.state).toBeDefined()
    expect(snapshot.camera.state.position).toBeDefined()
    expect(snapshot.camera.state.fov).toBeDefined()
    expect(snapshot.camera.currentPreset).toBe('front')
  })

  it('captures post-processing settings', () => {
    const snapshot = createProjectSnapshot('Test')
    expect(snapshot.postProcessing).toBeDefined()
    expect(snapshot.postProcessing.enabled).toBe(true)
    expect(snapshot.postProcessing.ssao).toBeDefined()
    expect(snapshot.postProcessing.bloom).toBeDefined()
    expect(snapshot.postProcessing.antialiasing).toBeDefined()
  })

  it('captures compositor elements and assets', () => {
    const snapshot = createProjectSnapshot('Test')
    expect(snapshot.compositor).toBeDefined()
    expect(snapshot.compositor.elements).toEqual([])
    expect(snapshot.compositor.activeFace).toBe('front')
    expect(snapshot.compositor.assets).toEqual([])
  })

  it('captures compositor elements after adding one', () => {
    useCompositorStore.getState().addElement({
      name: 'Test Text',
      type: 'text',
      face: 'front',
      visible: true,
      locked: false,
      position: { x: 0.1, y: 0.2 },
      size: { width: 0.3, height: 0.1 },
      rotation: 0,
      materialPreset: null,
      material: {
        color: '#ffffff',
        metalness: 0,
        roughness: 0.5,
        clearcoat: 0,
        clearcoatRoughness: 0,
        iridescence: 0,
        iridescenceIOR: 1.3,
        iridescenceThicknessRange: [100, 400],
      },
      textData: {
        content: 'Hello',
        fontFamily: 'Inter',
        fontSize: 12,
        fontWeight: 'normal',
        letterSpacing: 0,
      },
    })

    const snapshot = createProjectSnapshot('Test')
    expect(snapshot.compositor.elements).toHaveLength(1)
    expect(snapshot.compositor.elements[0]?.name).toBe('Test Text')
    expect(snapshot.compositor.elements[0]?.textData?.content).toBe('Hello')
  })

  it('captures empty animation state when no blocks exist', () => {
    const snapshot = createProjectSnapshot('Test')
    expect(snapshot.animation).toBeDefined()
    expect(snapshot.animation?.blocks).toEqual([])
    expect(snapshot.animation?.isLooping).toBe(false)
    expect(snapshot.animation?.playbackRate).toBe(1)
  })

  it('captures animation blocks with all snapshot data', () => {
    const testSnapshot: ViewportSnapshot = {
      orbitDistance: 5,
      orbitAzimuth: Math.PI / 4,
      orbitPolar: Math.PI / 3,
      orbitTarget: [0, 0, 0],
      cameraFov: 50,
      cardRotation: [0, 0, 0],
    }
    const endSnapshot: ViewportSnapshot = {
      orbitDistance: 8,
      orbitAzimuth: Math.PI,
      orbitPolar: Math.PI / 2,
      orbitTarget: [1, 2, 0],
      cameraFov: 60,
      cardRotation: [0, Math.PI / 4, 0],
    }

    const blockId = useKeyframeStore.getState().addBlock(0, 2, testSnapshot, 'easeInOut')
    useKeyframeStore.getState().updateBlockEndSnapshot(blockId, endSnapshot)
    useKeyframeStore.getState().toggleLoop()
    useKeyframeStore.getState().setPlaybackRate(0.5)

    const snapshot = createProjectSnapshot('Test')
    expect(snapshot.animation?.blocks).toHaveLength(1)
    expect(snapshot.animation?.blocks[0]?.startSnapshot.orbitDistance).toBe(5)
    expect(snapshot.animation?.blocks[0]?.endSnapshot.orbitAzimuth).toBe(Math.PI)
    expect(snapshot.animation?.blocks[0]?.easing).toBe('easeInOut')
    expect(snapshot.animation?.isLooping).toBe(true)
    expect(snapshot.animation?.playbackRate).toBe(0.5)
  })

  it('produces a JSON-serializable object (no circular refs, no functions)', () => {
    const snapshot = createProjectSnapshot('Test')
    const serialized = JSON.stringify(snapshot)
    expect(serialized).toBeTruthy()
    const parsed = JSON.parse(serialized)
    expect(parsed.version).toBe(PROJECT_FILE_VERSION)
  })
})
