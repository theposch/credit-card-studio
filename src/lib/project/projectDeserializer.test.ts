import { describe, it, expect, beforeEach } from 'vitest'
import { loadProjectSnapshot, validateProjectFile } from './projectDeserializer'
import { createProjectSnapshot } from './projectSerializer'
import { useCardStore } from '@/stores/cardStore'
import { useChipStore } from '@/stores/chipStore'
import { useMaterialStore } from '@/stores/materialStore'
import { useSceneStore } from '@/stores/sceneStore'
import { useCameraStore } from '@/stores/cameraStore'
import { usePostProcessingStore } from '@/stores/postProcessingStore'
import { useCompositorStore } from '@/stores/compositorStore'
import { useKeyframeStore } from '@/stores/keyframeStore'
import type { ProjectFile } from '@/types/project'
import { DEFAULT_SCENE_BACKGROUND } from '@/types/environment'
import type { ViewportSnapshot } from '@/types/animation'

function makeTestSnapshot(overrides?: Partial<ProjectFile>): ProjectFile {
  return {
    ...createProjectSnapshot('Test'),
    ...overrides,
  }
}

describe('validateProjectFile', () => {
  it('accepts a valid project file', () => {
    const file = makeTestSnapshot()
    const result = validateProjectFile(file)
    expect(result.valid).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('rejects a file without version', () => {
    const file = makeTestSnapshot()
    delete (file as unknown as Record<string, unknown>).version
    const result = validateProjectFile(file)
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('Missing or invalid version')
  })

  it('rejects a file with unsupported version', () => {
    const file = makeTestSnapshot({ version: 999 })
    const result = validateProjectFile(file)
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.includes('version'))).toBe(true)
  })

  it('rejects a file without metadata', () => {
    const file = makeTestSnapshot()
    delete (file as unknown as Record<string, unknown>).metadata
    const result = validateProjectFile(file)
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('Missing metadata')
  })

  it('rejects a file without card section', () => {
    const file = makeTestSnapshot()
    delete (file as unknown as Record<string, unknown>).card
    const result = validateProjectFile(file)
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('Missing card configuration')
  })

  it('rejects invalid card.orientation', () => {
    const file = makeTestSnapshot()
    ;(file.card as Record<string, unknown>).orientation = 'diagonal'
    const result = validateProjectFile(file)
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('card.orientation must be "horizontal" or "vertical"')
  })

  it('rejects invalid card.thickness', () => {
    const file = makeTestSnapshot()
    ;(file.card as Record<string, unknown>).thickness = -1
    const result = validateProjectFile(file)
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('card.thickness must be a positive number')
  })

  it('rejects missing chip section', () => {
    const file = makeTestSnapshot()
    delete (file as unknown as Record<string, unknown>).chip
    const result = validateProjectFile(file)
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('Missing chip configuration')
  })

  it('rejects invalid chip.color', () => {
    const file = makeTestSnapshot()
    ;(file.chip as Record<string, unknown>).color = 'purple'
    const result = validateProjectFile(file)
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('chip.color must be "gold", "silver", or "black"')
  })

  it('rejects missing materials.surfaces', () => {
    const file = makeTestSnapshot()
    ;(file as unknown as Record<string, unknown>).materials = {}
    const result = validateProjectFile(file)
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('materials.surfaces is missing or invalid')
  })

  it('rejects missing materials.surfaces.front', () => {
    const file = makeTestSnapshot()
    ;(file.materials as Record<string, unknown>).surfaces = { back: {}, core: {} }
    const result = validateProjectFile(file)
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('materials.surfaces.front is missing or invalid')
  })

  it('rejects invalid compositor.elements', () => {
    const file = makeTestSnapshot()
    ;(file.compositor as Record<string, unknown>).elements = 'not-an-array'
    const result = validateProjectFile(file)
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('compositor.elements must be an array')
  })

  it('rejects invalid compositor.activeFace', () => {
    const file = makeTestSnapshot()
    ;(file.compositor as Record<string, unknown>).activeFace = 'top'
    const result = validateProjectFile(file)
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('compositor.activeFace must be "front" or "back"')
  })

  it('accepts a file without animation (v1 compat)', () => {
    const file = makeTestSnapshot()
    delete (file as unknown as Record<string, unknown>).animation
    const result = validateProjectFile(file)
    expect(result.valid).toBe(true)
  })

  it('accepts a file with valid animation', () => {
    const file = makeTestSnapshot()
    const result = validateProjectFile(file)
    expect(result.valid).toBe(true)
  })

  it('rejects non-object animation', () => {
    const file = makeTestSnapshot()
    ;(file as unknown as Record<string, unknown>).animation = 'invalid'
    const result = validateProjectFile(file)
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('animation must be an object')
  })

  it('rejects animation with non-array blocks', () => {
    const file = makeTestSnapshot()
    ;(file as unknown as Record<string, unknown>).animation = { blocks: 'not-array' }
    const result = validateProjectFile(file)
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('animation.blocks must be an array')
  })

  it('rejects malformed animation blocks', () => {
    const file = makeTestSnapshot()
    ;(file as unknown as Record<string, unknown>).animation = {
      blocks: [{ startTime: 0 }, null, 'bad'],
      isLooping: false,
      playbackRate: 1,
    }
    const result = validateProjectFile(file)
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.includes('animation.blocks[0]'))).toBe(true)
    expect(result.errors.some((e) => e.includes('animation.blocks[1]'))).toBe(true)
    expect(result.errors.some((e) => e.includes('animation.blocks[2]'))).toBe(true)
  })

  it('rejects duplicate block IDs', () => {
    const snap: ViewportSnapshot = {
      orbitDistance: 5, orbitAzimuth: 0, orbitPolar: Math.PI / 2,
      orbitTarget: [0, 0, 0], cameraFov: 50, cardRotation: [0, 0, 0],
    }
    const file = makeTestSnapshot()
    ;(file as unknown as Record<string, unknown>).animation = {
      blocks: [
        { id: 'dup', startTime: 0, endTime: 1, startSnapshot: snap, endSnapshot: snap, easing: 'linear' },
        { id: 'dup', startTime: 1, endTime: 2, startSnapshot: snap, endSnapshot: snap, easing: 'linear' },
      ],
      isLooping: false,
      playbackRate: 1,
    }
    const result = validateProjectFile(file)
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.includes('duplicate id'))).toBe(true)
  })

  it('rejects block with invalid easing', () => {
    const snap: ViewportSnapshot = {
      orbitDistance: 5, orbitAzimuth: 0, orbitPolar: Math.PI / 2,
      orbitTarget: [0, 0, 0], cameraFov: 50, cardRotation: [0, 0, 0],
    }
    const file = makeTestSnapshot()
    ;(file as unknown as Record<string, unknown>).animation = {
      blocks: [
        { id: 'b1', startTime: 0, endTime: 1, startSnapshot: snap, endSnapshot: snap, easing: 'bounceHard' },
      ],
      isLooping: false,
      playbackRate: 1,
    }
    const result = validateProjectFile(file)
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.includes('animation.blocks[0]'))).toBe(true)
  })
})

describe('loadProjectSnapshot', () => {
  beforeEach(() => {
    useCardStore.getState().reset()
    useMaterialStore.getState().reset()
    useCameraStore.getState().reset()
    usePostProcessingStore.getState().reset()
    useKeyframeStore.getState().reset()
  })

  it('hydrates card store', () => {
    const file = makeTestSnapshot()
    file.card.orientation = 'vertical'
    file.card.thickness = 0.08

    loadProjectSnapshot(file)

    expect(useCardStore.getState().orientation).toBe('vertical')
    expect(useCardStore.getState().thickness).toBe(0.08)
  })

  it('hydrates card position and rotation', () => {
    const file = makeTestSnapshot()
    file.card.position = [2, 5, -1]
    file.card.rotation = [0.5, 1.0, 0]

    loadProjectSnapshot(file)

    expect(useCardStore.getState().position).toEqual([2, 5, -1])
    expect(useCardStore.getState().rotation).toEqual([0.5, 1.0, 0])
  })

  it('defaults card position and rotation to [0,0,0] for old files', () => {
    const file = makeTestSnapshot()
    delete (file.card as Record<string, unknown>).position
    delete (file.card as Record<string, unknown>).rotation

    loadProjectSnapshot(file)

    expect(useCardStore.getState().position).toEqual([0, 0, 0])
    expect(useCardStore.getState().rotation).toEqual([0, 0, 0])
  })

  it('hydrates chip store', () => {
    const file = makeTestSnapshot()
    file.chip.color = 'black'
    file.chip.visible = false

    loadProjectSnapshot(file)

    expect(useChipStore.getState().color).toBe('black')
    expect(useChipStore.getState().visible).toBe(false)
  })

  it('hydrates material store surfaces and preset', () => {
    const file = makeTestSnapshot()
    file.materials.surfaces.front.color = '#ff0000'
    file.materials.currentPreset = null

    loadProjectSnapshot(file)

    expect(useMaterialStore.getState().surfaces.front.color).toBe('#ff0000')
    expect(useMaterialStore.getState().currentPreset).toBeNull()
  })

  it('hydrates texture state', () => {
    const file = makeTestSnapshot()
    file.textures.front.tintColor = '#aabbcc'
    file.textures.front.displacementEnabled = true

    loadProjectSnapshot(file)

    expect(useMaterialStore.getState().textures.front.tintColor).toBe('#aabbcc')
    expect(useMaterialStore.getState().textures.front.displacementEnabled).toBe(true)
  })

  it('triggers texture reload when loaded project has a texture preset', () => {
    const file = makeTestSnapshot()
    file.textures.front.presetId = 'gold-paint'

    loadProjectSnapshot(file)

    const state = useMaterialStore.getState()
    // Texture state should be set
    expect(state.textures.front.presetId).toBe('gold-paint')
    // Loading should have been triggered (isLoading or progress > 0)
    expect(state.textureLoading.front.isLoading).toBe(true)
  })

  it('does NOT trigger texture reload when project has no texture preset', () => {
    const file = makeTestSnapshot()
    file.textures.front.presetId = null

    loadProjectSnapshot(file)

    const state = useMaterialStore.getState()
    expect(state.textures.front.presetId).toBeNull()
    expect(state.textureLoading.front.isLoading).toBe(false)
  })

  it('hydrates scene background', () => {
    const file = makeTestSnapshot()
    file.background = {
      mode: 'linear-gradient',
      color: '#ff0000',
      gradientStops: [
        { color: '#00ff00', position: 0 },
        { color: '#0000ff', position: 1 },
      ],
      gradientAngle: 90,
      imageUrl: null,
      imageFit: 'cover',
      imageTransform: {
        scale: 1,
        offsetX: 0,
        offsetY: 0,
        rotation: 0,
        blur: 0,
        opacity: 1,
      },
      effects: {
        vignette: { enabled: false, amount: 0.5, softness: 0.5 },
        grain: { enabled: false, amount: 0.2, scale: 2 },
      },
    }

    loadProjectSnapshot(file)

    const bg = useSceneStore.getState().background
    expect(bg.mode).toBe('linear-gradient')
    expect(bg.color).toBe('#ff0000')
    expect(bg.gradientAngle).toBe(90)
  })

  it('falls back to default background for old project files', () => {
    const file = makeTestSnapshot()
    delete (file as unknown as Record<string, unknown>).background

    loadProjectSnapshot(file)

    expect(useSceneStore.getState().background).toEqual(DEFAULT_SCENE_BACKGROUND)
  })

  it('hydrates scene store environment', () => {
    const file = makeTestSnapshot()
    file.environment.intensity = 1.5
    file.environment.backgroundVisible = false

    loadProjectSnapshot(file)

    expect(useSceneStore.getState().environment.intensity).toBe(1.5)
    expect(useSceneStore.getState().environment.backgroundVisible).toBe(false)
  })

  it('hydrates fillIntensity from project file', () => {
    const file = makeTestSnapshot()
    file.environment.fillIntensity = 1.5

    loadProjectSnapshot(file)

    expect(useSceneStore.getState().environment.fillIntensity).toBe(1.5)
  })

  it('hydrates scene store lights', () => {
    const file = makeTestSnapshot()
    if (file.lights['key-light']) {
      file.lights['key-light'].intensity = 2.0
    }

    loadProjectSnapshot(file)

    expect(useSceneStore.getState().lights['key-light']?.intensity).toBe(2.0)
  })

  it('hydrates camera store', () => {
    const file = makeTestSnapshot()
    file.camera.state.fov = 60
    file.camera.currentPreset = null

    loadProjectSnapshot(file)

    expect(useCameraStore.getState().camera.fov).toBe(60)
    expect(useCameraStore.getState().currentPreset).toBeNull()
  })

  it('hydrates post-processing settings', () => {
    const file = makeTestSnapshot()
    file.postProcessing.enabled = false
    file.postProcessing.bloom.enabled = true

    loadProjectSnapshot(file)

    expect(usePostProcessingStore.getState().settings.enabled).toBe(false)
    expect(usePostProcessingStore.getState().settings.bloom.enabled).toBe(true)
  })

  it('hydrates compositor elements', () => {
    useCompositorStore.getState().addElement({
      name: 'Pre-existing',
      type: 'text',
      face: 'front',
      visible: true,
      locked: false,
      position: { x: 0.5, y: 0.5 },
      size: { width: 0.2, height: 0.1 },
      rotation: 0,
      materialPreset: null,
      material: {
        color: '#000000',
        metalness: 0,
        roughness: 0.5,
        clearcoat: 0,
        clearcoatRoughness: 0,
        iridescence: 0,
        iridescenceIOR: 1.3,
        iridescenceThicknessRange: [100, 400],
      },
      textData: {
        content: 'Old',
        fontFamily: 'Inter',
        fontSize: 12,
        fontWeight: 'normal',
        letterSpacing: 0,
      },
    })

    const file = makeTestSnapshot()
    // Replace with different elements
    file.compositor.elements = [
      {
        id: 'test-id',
        name: 'Loaded Text',
        type: 'text',
        face: 'back',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.2 },
        size: { width: 0.3, height: 0.1 },
        rotation: 45,
        zIndex: 0,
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
          content: 'New',
          fontFamily: 'Inter',
          fontSize: 14,
          fontWeight: 'bold',
          letterSpacing: 0.02,
        },
      },
    ]
    file.compositor.activeFace = 'back'

    loadProjectSnapshot(file)

    const state = useCompositorStore.getState()
    expect(state.elements).toHaveLength(1)
    expect(state.elements[0]?.name).toBe('Loaded Text')
    expect(state.elements[0]?.textData?.content).toBe('New')
    expect(state.activeFace).toBe('back')
  })

  it('hydrates animation blocks from v2 file', () => {
    const startSnap: ViewportSnapshot = {
      orbitDistance: 5,
      orbitAzimuth: 0,
      orbitPolar: Math.PI / 2,
      orbitTarget: [0, 0, 0],
      cameraFov: 50,
      cardRotation: [0, 0, 0],
    }
    const endSnap: ViewportSnapshot = {
      orbitDistance: 8,
      orbitAzimuth: Math.PI,
      orbitPolar: Math.PI / 3,
      orbitTarget: [1, 2, 0],
      cameraFov: 60,
      cardRotation: [0, Math.PI / 4, 0],
    }

    const file = makeTestSnapshot({
      animation: {
        blocks: [
          {
            id: 'block-1',
            startTime: 0,
            endTime: 2,
            startSnapshot: startSnap,
            endSnapshot: endSnap,
            easing: 'easeInOut',
          },
        ],
        isLooping: true,
        playbackRate: 0.5,
      },
    })

    loadProjectSnapshot(file)

    const state = useKeyframeStore.getState()
    expect(state.blocks).toHaveLength(1)
    expect(state.blocks[0]?.id).toBe('block-1')
    expect(state.blocks[0]?.startTime).toBe(0)
    expect(state.blocks[0]?.endTime).toBe(2)
    expect(state.blocks[0]?.startSnapshot.orbitDistance).toBe(5)
    expect(state.blocks[0]?.endSnapshot.orbitAzimuth).toBe(Math.PI)
    expect(state.blocks[0]?.easing).toBe('easeInOut')
    expect(state.isLooping).toBe(true)
    expect(state.playbackRate).toBe(0.5)
  })

  it('handles v1 files without animation gracefully', () => {
    const file = makeTestSnapshot()
    delete (file as unknown as Record<string, unknown>).animation

    loadProjectSnapshot(file)

    const state = useKeyframeStore.getState()
    expect(state.blocks).toHaveLength(0)
    expect(state.isLooping).toBe(false)
    expect(state.playbackRate).toBe(1)
  })

  it('clamps extreme playbackRate values on load', () => {
    const snap: ViewportSnapshot = {
      orbitDistance: 5, orbitAzimuth: 0, orbitPolar: Math.PI / 2,
      orbitTarget: [0, 0, 0], cameraFov: 50, cardRotation: [0, 0, 0],
    }
    const file = makeTestSnapshot({
      animation: {
        blocks: [{ id: 'b1', startTime: 0, endTime: 1, startSnapshot: snap, endSnapshot: snap, easing: 'linear' }],
        isLooping: false,
        playbackRate: 100,
      },
    })

    loadProjectSnapshot(file)
    expect(useKeyframeStore.getState().playbackRate).toBe(4)

    const file2 = makeTestSnapshot({
      animation: {
        blocks: [{ id: 'b2', startTime: 0, endTime: 1, startSnapshot: snap, endSnapshot: snap, easing: 'linear' }],
        isLooping: false,
        playbackRate: 0.01,
      },
    })

    loadProjectSnapshot(file2)
    expect(useKeyframeStore.getState().playbackRate).toBe(0.25)
  })

  it('filters out invalid blocks during load', () => {
    const snap: ViewportSnapshot = {
      orbitDistance: 5, orbitAzimuth: 0, orbitPolar: Math.PI / 2,
      orbitTarget: [0, 0, 0], cameraFov: 50, cardRotation: [0, 0, 0],
    }
    const file = makeTestSnapshot({
      animation: {
        blocks: [
          { id: 'good', startTime: 0, endTime: 1, startSnapshot: snap, endSnapshot: snap, easing: 'linear' },
          { id: 'bad', startTime: 0 } as never,
          null as never,
        ],
        isLooping: false,
        playbackRate: 1,
      },
    })

    loadProjectSnapshot(file)
    const state = useKeyframeStore.getState()
    expect(state.blocks).toHaveLength(1)
    expect(state.blocks[0]?.id).toBe('good')
  })

  it('clears existing animation blocks when loading a file without animation', () => {
    const snap: ViewportSnapshot = {
      orbitDistance: 5,
      orbitAzimuth: 0,
      orbitPolar: Math.PI / 2,
      orbitTarget: [0, 0, 0],
      cameraFov: 50,
      cardRotation: [0, 0, 0],
    }
    useKeyframeStore.getState().addBlock(0, 2, snap)

    expect(useKeyframeStore.getState().blocks).toHaveLength(1)

    const file = makeTestSnapshot()
    delete (file as unknown as Record<string, unknown>).animation

    loadProjectSnapshot(file)

    expect(useKeyframeStore.getState().blocks).toHaveLength(0)
  })

  it('roundtrips animation blocks: serialize then deserialize', () => {
    const snap: ViewportSnapshot = {
      orbitDistance: 5,
      orbitAzimuth: Math.PI / 4,
      orbitPolar: Math.PI / 3,
      orbitTarget: [1, 0.5, 0],
      cameraFov: 55,
      cardRotation: [0.1, 0.2, 0.3],
    }
    const endSnap: ViewportSnapshot = {
      orbitDistance: 10,
      orbitAzimuth: -Math.PI / 2,
      orbitPolar: Math.PI / 4,
      orbitTarget: [0, 0, 0],
      cameraFov: 45,
      cardRotation: [0, 0, 0],
    }

    useKeyframeStore.getState().addBlock(0, 3, snap, 'easeOutCubic')
    const blockId = useKeyframeStore.getState().blocks[0]?.id
    if (blockId) {
      useKeyframeStore.getState().updateBlockEndSnapshot(blockId, endSnap)
    }
    useKeyframeStore.getState().toggleLoop()
    useKeyframeStore.getState().setPlaybackRate(2)

    const snapshot = createProjectSnapshot('Roundtrip Animation')

    useKeyframeStore.getState().reset()
    expect(useKeyframeStore.getState().blocks).toHaveLength(0)

    loadProjectSnapshot(snapshot)

    const state = useKeyframeStore.getState()
    expect(state.blocks).toHaveLength(1)
    expect(state.blocks[0]?.startSnapshot.orbitDistance).toBe(5)
    expect(state.blocks[0]?.endSnapshot.orbitDistance).toBe(10)
    expect(state.blocks[0]?.easing).toBe('easeOutCubic')
    expect(state.isLooping).toBe(true)
    expect(state.playbackRate).toBe(2)
  })

  it('roundtrips: serialize then deserialize produces equivalent state', () => {
    // Mutate some stores
    useCardStore.getState().setOrientation('vertical')
    useChipStore.setState({ color: 'silver', visible: false })

    const snapshot = createProjectSnapshot('Roundtrip Test')

    // Reset stores
    useCardStore.getState().reset()
    useChipStore.setState({ color: 'gold', visible: true })

    // Load the snapshot back
    loadProjectSnapshot(snapshot)

    expect(useCardStore.getState().orientation).toBe('vertical')
    expect(useChipStore.getState().color).toBe('silver')
    expect(useChipStore.getState().visible).toBe(false)
  })
})
