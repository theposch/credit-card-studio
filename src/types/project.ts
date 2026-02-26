/**
 * Project File Types
 * Defines the schema for saving/loading Credit Card Studio projects (.ccs)
 */

import type { CardOrientation } from './card'
import type { ChipColor } from './chip'
import type { SurfaceMaterialOptions, MaterialPresetName } from './material'
import type { SurfaceTextureState } from './texture'
import type { EnvironmentSettings, SceneBackground } from './environment'
import type { LightSettings } from './lighting'
import type { CameraState } from './scene'
import type { PostProcessingSettings } from './postProcessing'
import type { CompositorElement, LibraryAsset } from './compositor'
import type { CameraPresetName } from '@/constants/cameraPresets'
import type { AnimationBlock } from './animation'
import type { AspectRatioId } from '@/constants/aspectRatios'

/** Current project file format version */
export const PROJECT_FILE_VERSION = 3

/** File extension for Credit Card Studio project files */
export const PROJECT_FILE_EXTENSION = '.ccs'

/** MIME type for project files (JSON-based) */
export const PROJECT_FILE_MIME = 'application/json'

/**
 * Project metadata stored alongside project data
 */
export interface ProjectMetadata {
  /** User-assigned project name */
  name: string
  /** ISO 8601 creation timestamp */
  createdAt: string
  /** ISO 8601 last-modified timestamp */
  updatedAt: string
}

/**
 * Complete project file schema
 *
 * Contains a versioned snapshot of all serializable store state.
 * Non-serializable runtime state (Three.js textures, Theatre.js, loading flags)
 * is excluded and reconstructed on load.
 */
export interface ProjectFile {
  /** Schema version for forward compatibility */
  version: number
  /** Project metadata */
  metadata: ProjectMetadata

  /** Card geometry (orientation, thickness) and transform */
  card: {
    orientation: CardOrientation
    thickness: number
    position?: [number, number, number]
    rotation?: [number, number, number]
  }

  /** EMV chip appearance */
  chip: {
    color: ChipColor
    visible: boolean
  }

  /** PBR material settings for front/back/core surfaces */
  materials: {
    surfaces: SurfaceMaterialOptions
    currentPreset: MaterialPresetName | null
  }

  /** Texture preset references and UV settings (per surface) */
  textures: {
    front: SurfaceTextureState
    back: SurfaceTextureState
  }

  /** Environment HDRI settings */
  environment: EnvironmentSettings

  /** Scene background (solid/gradient) when HDRI background is hidden */
  background?: SceneBackground

  /** Scene lighting configuration */
  lights: Record<string, LightSettings>

  /** Camera position, target, FOV, and preset */
  camera: {
    state: CameraState
    currentPreset: CameraPresetName | null
  }

  /** Post-processing effects (SSAO, Bloom, AA) */
  postProcessing: PostProcessingSettings

  /** Design compositor elements and assets */
  compositor: {
    elements: CompositorElement[]
    activeFace: 'front' | 'back'
    assets: LibraryAsset[]
  }

  /** Animation blocks (optional for v1 backward compatibility) */
  animation?: {
    blocks: AnimationBlock[]
    isLooping: boolean
    playbackRate: number
  }

  /** Viewport output format settings (optional for v1/v2 backward compatibility) */
  viewport?: {
    aspectRatioId: AspectRatioId
  }
}
