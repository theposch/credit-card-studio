/**
 * Project Deserializer
 * Validates a ProjectFile and hydrates all stores from it.
 */

import type { ProjectFile } from '@/types/project'
import { PROJECT_FILE_VERSION } from '@/types/project'
import { DEFAULT_SCENE_BACKGROUND } from '@/types/environment'
import { useCardStore } from '@/stores/cardStore'
import { useChipStore } from '@/stores/chipStore'
import { useMaterialStore } from '@/stores/materialStore'
import { useSceneStore } from '@/stores/sceneStore'
import { useCameraStore } from '@/stores/cameraStore'
import { usePostProcessingStore } from '@/stores/postProcessingStore'
import { useCompositorStore } from '@/stores/compositorStore'
import { useKeyframeStore } from '@/stores/keyframeStore'
import { useViewportStore } from '@/stores/viewportStore'
import type { TextureSurface } from '@/stores/textureStore'
import type { AnimationBlock, EasingType } from '@/types/animation'
import { DEFAULT_ASPECT_RATIO_ID } from '@/constants/aspectRatios'

export interface ValidationResult {
  valid: boolean
  errors: string[]
}

const VALID_EASINGS: EasingType[] = [
  'linear', 'easeIn', 'easeOut', 'easeInOut',
  'easeInQuad', 'easeOutQuad', 'easeInOutQuad',
  'easeInCubic', 'easeOutCubic', 'easeInOutCubic',
]

function isNumericTuple3(val: unknown): val is [number, number, number] {
  return (
    Array.isArray(val) &&
    val.length === 3 &&
    typeof val[0] === 'number' &&
    typeof val[1] === 'number' &&
    typeof val[2] === 'number'
  )
}

function isValidSnapshot(obj: unknown): boolean {
  if (!obj || typeof obj !== 'object') return false
  const s = obj as Record<string, unknown>
  return (
    typeof s.orbitDistance === 'number' &&
    typeof s.orbitAzimuth === 'number' &&
    typeof s.orbitPolar === 'number' &&
    isNumericTuple3(s.orbitTarget) &&
    typeof s.cameraFov === 'number' &&
    isNumericTuple3(s.cardRotation)
  )
}

function isValidBlock(obj: unknown): obj is AnimationBlock {
  if (!obj || typeof obj !== 'object') return false
  const b = obj as Record<string, unknown>
  return (
    typeof b.id === 'string' &&
    typeof b.startTime === 'number' &&
    typeof b.endTime === 'number' &&
    b.startTime <= (b.endTime as number) &&
    isValidSnapshot(b.startSnapshot) &&
    isValidSnapshot(b.endSnapshot) &&
    typeof b.easing === 'string' &&
    VALID_EASINGS.includes(b.easing as EasingType)
  )
}

/**
 * Validate a project file before loading.
 * Checks version compatibility and required sections.
 */
export function validateProjectFile(
  file: unknown
): ValidationResult {
  const errors: string[] = []
  const obj = file as Record<string, unknown>

  if (typeof obj?.version !== 'number') {
    errors.push('Missing or invalid version')
  } else if (obj.version > PROJECT_FILE_VERSION) {
    errors.push(
      `Unsupported version ${obj.version} (max supported: ${PROJECT_FILE_VERSION})`
    )
  }

  if (!obj?.metadata || typeof obj.metadata !== 'object') {
    errors.push('Missing metadata')
  }

  if (!obj?.card || typeof obj.card !== 'object') {
    errors.push('Missing card configuration')
  } else {
    const card = obj.card as Record<string, unknown>
    if (!['horizontal', 'vertical'].includes(card.orientation as string)) {
      errors.push('card.orientation must be "horizontal" or "vertical"')
    }
    if (typeof card.thickness !== 'number' || card.thickness <= 0) {
      errors.push('card.thickness must be a positive number')
    }
  }

  if (!obj?.chip || typeof obj.chip !== 'object') {
    errors.push('Missing chip configuration')
  } else {
    const chip = obj.chip as Record<string, unknown>
    if (!['gold', 'silver', 'black'].includes(chip.color as string)) {
      errors.push('chip.color must be "gold", "silver", or "black"')
    }
    if (typeof chip.visible !== 'boolean') {
      errors.push('chip.visible must be a boolean')
    }
  }

  if (!obj?.materials || typeof obj.materials !== 'object') {
    errors.push('Missing materials configuration')
  } else {
    const materials = obj.materials as Record<string, unknown>
    if (!materials.surfaces || typeof materials.surfaces !== 'object') {
      errors.push('materials.surfaces is missing or invalid')
    } else {
      const surfaces = materials.surfaces as Record<string, unknown>
      for (const face of ['front', 'back', 'core']) {
        if (!surfaces[face] || typeof surfaces[face] !== 'object') {
          errors.push(`materials.surfaces.${face} is missing or invalid`)
        }
      }
    }
  }

  if (!obj?.textures || typeof obj.textures !== 'object') {
    errors.push('Missing textures configuration')
  }

  if (!obj?.environment || typeof obj.environment !== 'object') {
    errors.push('Missing environment configuration')
  }

  if (!obj?.lights || typeof obj.lights !== 'object') {
    errors.push('Missing lights configuration')
  }

  if (!obj?.camera || typeof obj.camera !== 'object') {
    errors.push('Missing camera configuration')
  }

  if (!obj?.postProcessing || typeof obj.postProcessing !== 'object') {
    errors.push('Missing post-processing configuration')
  }

  if (!obj?.compositor || typeof obj.compositor !== 'object') {
    errors.push('Missing compositor configuration')
  } else {
    const compositor = obj.compositor as Record<string, unknown>
    if (!Array.isArray(compositor.elements)) {
      errors.push('compositor.elements must be an array')
    }
    if (!['front', 'back'].includes(compositor.activeFace as string)) {
      errors.push('compositor.activeFace must be "front" or "back"')
    }
  }

  if (obj?.animation !== undefined) {
    if (typeof obj.animation !== 'object' || obj.animation === null) {
      errors.push('animation must be an object')
    } else {
      const anim = obj.animation as Record<string, unknown>
      if (!Array.isArray(anim.blocks)) {
        errors.push('animation.blocks must be an array')
      } else {
        const seenIds = new Set<string>()
        for (let i = 0; i < anim.blocks.length; i++) {
          const block = anim.blocks[i]
          if (!isValidBlock(block)) {
            errors.push(`animation.blocks[${i}] is malformed or missing required fields`)
          } else {
            if (seenIds.has(block.id)) {
              errors.push(`animation.blocks[${i}] has duplicate id "${block.id}"`)
            }
            seenIds.add(block.id)
          }
        }
      }
    }
  }

  return { valid: errors.length === 0, errors }
}

/**
 * Load a validated ProjectFile into all stores.
 *
 * This replaces the current state of every store with the saved state.
 * Runtime-only state (Three.js textures, loading flags) will be
 * reconstructed by the respective store subscribers/effects.
 */
export function loadProjectSnapshot(file: ProjectFile): void {
  // Card
  useCardStore.setState({
    orientation: file.card.orientation,
    thickness: file.card.thickness,
    position: file.card.position ?? [0, 0, 0],
    rotation: file.card.rotation ?? [0, 0, 0],
  })

  // Chip
  useChipStore.setState({
    color: file.chip.color,
    visible: file.chip.visible,
  })

  // Materials: first reset to dispose existing textures, then hydrate
  useMaterialStore.getState().reset()

  useMaterialStore.setState({
    surfaces: structuredClone(file.materials.surfaces),
    currentPreset: file.materials.currentPreset,
    textures: {
      front: structuredClone(file.textures.front),
      back: structuredClone(file.textures.back),
    },
  })

  // Trigger texture loading for any surface that had an active preset.
  // setState() above only sets the serializable config; the actual Three.js
  // texture objects need to be loaded via the setTexturePreset action.
  const { setTexturePreset } = useMaterialStore.getState()
  for (const surface of ['front', 'back'] as TextureSurface[]) {
    const presetId = file.textures[surface].presetId
    if (presetId) {
      setTexturePreset(surface, presetId)
    }
  }

  // Scene (environment + lights + background)
  useSceneStore.setState({
    environment: structuredClone(file.environment),
    lights: structuredClone(file.lights),
    background: file.background
      ? structuredClone(file.background)
      : structuredClone(DEFAULT_SCENE_BACKGROUND),
  })

  // Camera
  useCameraStore.setState({
    camera: structuredClone(file.camera.state),
    currentPreset: file.camera.currentPreset,
  })

  // Post-processing
  usePostProcessingStore.setState({
    settings: structuredClone(file.postProcessing),
  })

  // Compositor
  useCompositorStore.setState({
    elements: structuredClone(file.compositor.elements),
    activeFace: file.compositor.activeFace,
    assets: structuredClone(file.compositor.assets),
    selectedId: null,
  })

  // Viewport (optional — v1/v2 files won't have this)
  useViewportStore.getState().setAspectRatio(
    file.viewport?.aspectRatioId ?? DEFAULT_ASPECT_RATIO_ID
  )

  // Animation (optional — v1 files won't have this)
  useKeyframeStore.getState().reset()
  if (file.animation && Array.isArray(file.animation.blocks)) {
    const blocks = structuredClone(file.animation.blocks).filter(isValidBlock)
    blocks.sort((a, b) => a.startTime - b.startTime)
    const rate = typeof file.animation.playbackRate === 'number'
      ? Math.max(0.25, Math.min(4, file.animation.playbackRate))
      : 1
    useKeyframeStore.setState({
      blocks,
      isLooping: file.animation.isLooping ?? false,
      playbackRate: rate,
    })
  }
}
