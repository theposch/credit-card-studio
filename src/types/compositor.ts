/**
 * Compositor / Design Mode Types
 * Domain types for element composition on credit cards
 */

export type ElementType = 'logo' | 'text'
export type ElementFace = 'front' | 'back'
export type ElementMaterialPreset = 'goldFoil' | 'silverFoil' | 'copperFoil' | 'holographic'

export interface ElementPosition {
  x: number // Normalized 0-1 (0 = left, 1 = right)
  y: number // Normalized 0-1 (0 = top, 1 = bottom)
}

export interface ElementSize {
  width: number // Normalized 0-1
  height: number // Normalized 0-1
}

export interface ElementMaterial {
  color: string
  metalness: number // 0-1
  roughness: number // 0-1
  clearcoat: number // 0-1
  clearcoatRoughness: number // 0-1
  iridescence: number // 0-1
  iridescenceIOR: number // 1.0-2.333
  iridescenceThicknessRange: [number, number] // [min, max] in nanometers
}

export interface LogoData {
  assetId?: string
  url: string // Data URL or blob URL for the image
  aspectRatio: number
}

export interface TextData {
  content: string
  fontFamily: string
  fontSize: number // Normalized relative to card height
  fontWeight: 'normal' | 'bold'
  letterSpacing: number
}

export interface CompositorElement {
  id: string
  name: string
  type: ElementType
  face: ElementFace
  visible: boolean
  locked: boolean
  position: ElementPosition
  size: ElementSize
  rotation: number // Degrees
  zIndex: number // Layer order (higher = on top)
  materialPreset: ElementMaterialPreset | null
  material: ElementMaterial
  logoData?: LogoData
  textData?: TextData
}

export interface LibraryAsset {
  id: string
  name: string
  type: 'logo'
  url: string // Data URL or Blob URL
  thumbnail: string // Data URL for preview
  createdAt: number
}
