/**
 * Element Material Presets
 * Predefined PBR material configurations for design elements (text, logos).
 * Each preset maps to a full ElementMaterial object.
 */

import type { ElementMaterial, ElementMaterialPreset } from '@/types'

/** Default material: flat white, non-metallic */
export const DEFAULT_ELEMENT_MATERIAL: ElementMaterial = Object.freeze({
  color: '#ffffff',
  metalness: 0,
  roughness: 0.8,
  clearcoat: 0,
  clearcoatRoughness: 0.5,
  iridescence: 0,
  iridescenceIOR: 1.3,
  iridescenceThicknessRange: [100, 400] as [number, number],
})

/** Named material presets available in the UI */
export const ELEMENT_MATERIAL_PRESETS: Record<ElementMaterialPreset, ElementMaterial> =
  Object.freeze({
    goldFoil: Object.freeze({
      color: '#ffd700',
      metalness: 0.95,
      roughness: 0.15,
      clearcoat: 0.8,
      clearcoatRoughness: 0.05,
      iridescence: 0,
      iridescenceIOR: 1.3,
      iridescenceThicknessRange: [100, 400] as [number, number],
    }),
    silverFoil: Object.freeze({
      color: '#c0c0c0',
      metalness: 0.95,
      roughness: 0.1,
      clearcoat: 0.9,
      clearcoatRoughness: 0.05,
      iridescence: 0,
      iridescenceIOR: 1.3,
      iridescenceThicknessRange: [100, 400] as [number, number],
    }),
    copperFoil: Object.freeze({
      color: '#b87333',
      metalness: 0.9,
      roughness: 0.2,
      clearcoat: 0.7,
      clearcoatRoughness: 0.1,
      iridescence: 0,
      iridescenceIOR: 1.3,
      iridescenceThicknessRange: [100, 400] as [number, number],
    }),
    holographic: Object.freeze({
      color: '#e8e8e8',
      metalness: 0.5,
      roughness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.0,
      iridescence: 1.0,
      iridescenceIOR: 1.8,
      iridescenceThicknessRange: [200, 600] as [number, number],
    }),
  })

/** Display names for the UI */
export const PRESET_LABELS: Record<ElementMaterialPreset, string> = {
  goldFoil: 'Gold Foil',
  silverFoil: 'Silver Foil',
  copperFoil: 'Copper Foil',
  holographic: 'Holographic',
}

/** All available preset keys, in display order */
export const PRESET_KEYS = Object.keys(ELEMENT_MATERIAL_PRESETS) as ElementMaterialPreset[]
