/**
 * Project Serializer
 * Collects serializable state from all stores into a ProjectFile snapshot.
 */

import type { ProjectFile } from '@/types/project'
import { PROJECT_FILE_VERSION } from '@/types/project'
import { useCardStore } from '@/stores/cardStore'
import { useChipStore } from '@/stores/chipStore'
import { useMaterialStore } from '@/stores/materialStore'
import { useSceneStore } from '@/stores/sceneStore'
import { useCameraStore } from '@/stores/cameraStore'
import { usePostProcessingStore } from '@/stores/postProcessingStore'
import { useCompositorStore } from '@/stores/compositorStore'
import { useKeyframeStore } from '@/stores/keyframeStore'
import { useViewportStore } from '@/stores/viewportStore'

/**
 * Create a complete project snapshot from all store state.
 *
 * Only serializable state is included — runtime objects (Three.js textures,
 * Theatre.js state, loading flags) are excluded.
 *
 * @param name - Project name for metadata
 * @param existingCreatedAt - Preserve original creation date on re-save
 */
export function createProjectSnapshot(
  name: string,
  existingCreatedAt?: string
): ProjectFile {
  const now = new Date().toISOString()

  const card = useCardStore.getState()
  const chip = useChipStore.getState()
  const material = useMaterialStore.getState()
  const scene = useSceneStore.getState()
  const camera = useCameraStore.getState()
  const postProcessing = usePostProcessingStore.getState()
  const compositor = useCompositorStore.getState()
  const keyframes = useKeyframeStore.getState()
  const viewport = useViewportStore.getState()

  return {
    version: PROJECT_FILE_VERSION,
    metadata: {
      name,
      createdAt: existingCreatedAt ?? now,
      updatedAt: now,
    },

    card: {
      orientation: card.orientation,
      thickness: card.thickness,
      position: card.position,
      rotation: card.rotation,
    },

    chip: {
      color: chip.color,
      visible: chip.visible,
    },

    materials: {
      surfaces: structuredClone(material.surfaces),
      currentPreset: material.currentPreset,
    },

    textures: {
      front: structuredClone(material.textures.front),
      back: structuredClone(material.textures.back),
    },

    environment: structuredClone(scene.environment),
    background: structuredClone(scene.background),
    lights: structuredClone(scene.lights),

    camera: {
      state: structuredClone(camera.camera),
      currentPreset: camera.currentPreset,
    },

    postProcessing: structuredClone(postProcessing.settings),

    compositor: {
      elements: structuredClone(compositor.elements),
      activeFace: compositor.activeFace,
      assets: structuredClone(compositor.assets),
    },

    animation: {
      blocks: structuredClone(keyframes.blocks),
      isLooping: keyframes.isLooping,
      playbackRate: keyframes.playbackRate,
    },

    viewport: {
      aspectRatioId: viewport.aspectRatioId,
    },
  }
}
