import { create } from 'zustand'
import { MAG_STRIPE_DEFAULT_COLOR, MAG_STRIPE_FINISHES } from '@/constants/magStripeDimensions'
import type { MagStripeFinish } from '@/constants/magStripeDimensions'

const DEFAULTS = MAG_STRIPE_FINISHES.standard

/**
 * Magnetic Stripe Store
 *
 * Manages magnetic stripe appearance and visibility on the back of the card:
 * - Color (free-form hex)
 * - Finish preset (standard, metallic, holographic) — or null for custom
 * - PBR material values (metalness, roughness)
 * - Iridescence properties for holographic effect (MeshPhysicalMaterial)
 * - Visibility toggle
 *
 * Presets populate all material values; individual sliders override them and
 * clear the finish to null.
 */
interface MagStripeState {
  color: string
  finish: MagStripeFinish | null
  metalness: number
  roughness: number
  iridescence: number
  iridescenceIOR: number
  iridescenceThicknessRange: [number, number]
  visible: boolean

  setColor: (color: string) => void
  setFinish: (finish: MagStripeFinish) => void
  setMetalness: (metalness: number) => void
  setRoughness: (roughness: number) => void
  toggleVisible: () => void
  reset: () => void
}

export const useMagStripeStore = create<MagStripeState>((set) => ({
  color: MAG_STRIPE_DEFAULT_COLOR,
  finish: 'standard',
  metalness: DEFAULTS.metalness,
  roughness: DEFAULTS.roughness,
  iridescence: DEFAULTS.iridescence,
  iridescenceIOR: DEFAULTS.iridescenceIOR,
  iridescenceThicknessRange: DEFAULTS.iridescenceThicknessRange,
  visible: true,

  setColor: (color) => set({ color }),

  setFinish: (finish) => {
    const preset = MAG_STRIPE_FINISHES[finish]
    set({
      finish,
      metalness: preset.metalness,
      roughness: preset.roughness,
      iridescence: preset.iridescence,
      iridescenceIOR: preset.iridescenceIOR,
      iridescenceThicknessRange: preset.iridescenceThicknessRange,
    })
  },

  setMetalness: (metalness) => set({ metalness, finish: null }),

  setRoughness: (roughness) => set({ roughness, finish: null }),

  toggleVisible: () => set((state) => ({ visible: !state.visible })),

  reset: () => set({
    color: MAG_STRIPE_DEFAULT_COLOR,
    finish: 'standard',
    metalness: DEFAULTS.metalness,
    roughness: DEFAULTS.roughness,
    iridescence: DEFAULTS.iridescence,
    iridescenceIOR: DEFAULTS.iridescenceIOR,
    iridescenceThicknessRange: DEFAULTS.iridescenceThicknessRange,
    visible: true,
  }),
}))
