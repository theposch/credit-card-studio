import * as THREE from 'three'

export interface PBRMaterialOptions {
  color?: string
  metalness?: number
  roughness?: number
  clearcoat?: number
  clearcoatRoughness?: number
  envMapIntensity?: number
  reflectivity?: number
  ior?: number
  side?: THREE.Side
}

export interface MaterialPreset {
  name: string
  displayName: string
  config: PBRMaterialOptions
}

export type MaterialPresetName = 
  | 'glossyPlastic'
  | 'mattePlastic'
  | 'brushedMetal'
  | 'carbonFiber'

/**
 * Multi-surface material configuration
 * Supports independent materials for front, back, and core surfaces
 */
export interface SurfaceMaterialOptions {
  front: PBRMaterialOptions
  back: PBRMaterialOptions
  core: PBRMaterialOptions
}
