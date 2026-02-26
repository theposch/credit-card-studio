import { describe, it, expect, beforeEach } from 'vitest'
import { useMagStripeStore } from './magStripeStore'
import { MAG_STRIPE_DEFAULT_COLOR, MAG_STRIPE_FINISHES } from '@/constants/magStripeDimensions'

describe('useMagStripeStore', () => {
  beforeEach(() => {
    useMagStripeStore.getState().reset()
  })

  describe('initial state', () => {
    it('should have default color', () => {
      const state = useMagStripeStore.getState()
      expect(state.color).toBe(MAG_STRIPE_DEFAULT_COLOR)
    })

    it('should be visible by default', () => {
      const state = useMagStripeStore.getState()
      expect(state.visible).toBe(true)
    })

    it('should have standard finish by default', () => {
      const state = useMagStripeStore.getState()
      expect(state.finish).toBe('standard')
    })

    it('should have PBR values matching standard preset', () => {
      const state = useMagStripeStore.getState()
      const standard = MAG_STRIPE_FINISHES.standard
      expect(state.metalness).toBe(standard.metalness)
      expect(state.roughness).toBe(standard.roughness)
    })

    it('should have zero iridescence by default (standard has none)', () => {
      const state = useMagStripeStore.getState()
      expect(state.iridescence).toBe(0)
      expect(state.iridescenceIOR).toBe(MAG_STRIPE_FINISHES.standard.iridescenceIOR)
    })
  })

  describe('setColor', () => {
    it('should update color to a custom hex value', () => {
      const { setColor } = useMagStripeStore.getState()

      setColor('#ff0000')

      const state = useMagStripeStore.getState()
      expect(state.color).toBe('#ff0000')
    })

    it('should update color to dark brown', () => {
      const { setColor } = useMagStripeStore.getState()

      setColor('#3b2a1a')

      const state = useMagStripeStore.getState()
      expect(state.color).toBe('#3b2a1a')
    })
  })

  describe('toggleVisible', () => {
    it('should hide the stripe when visible', () => {
      const { toggleVisible } = useMagStripeStore.getState()

      toggleVisible()

      const state = useMagStripeStore.getState()
      expect(state.visible).toBe(false)
    })

    it('should show the stripe when hidden', () => {
      useMagStripeStore.setState({ visible: false })
      const { toggleVisible } = useMagStripeStore.getState()

      toggleVisible()

      const state = useMagStripeStore.getState()
      expect(state.visible).toBe(true)
    })
  })

  describe('setFinish', () => {
    it('should update finish to metallic', () => {
      const { setFinish } = useMagStripeStore.getState()

      setFinish('metallic')

      const state = useMagStripeStore.getState()
      expect(state.finish).toBe('metallic')
    })

    it('should update finish to holographic', () => {
      const { setFinish } = useMagStripeStore.getState()

      setFinish('holographic')

      const state = useMagStripeStore.getState()
      expect(state.finish).toBe('holographic')
    })

    it('should populate PBR values from the preset', () => {
      const { setFinish } = useMagStripeStore.getState()

      setFinish('metallic')

      const state = useMagStripeStore.getState()
      const metallic = MAG_STRIPE_FINISHES.metallic
      expect(state.metalness).toBe(metallic.metalness)
      expect(state.roughness).toBe(metallic.roughness)
    })

    it('should populate iridescence values from holographic preset', () => {
      const { setFinish } = useMagStripeStore.getState()

      setFinish('holographic')

      const state = useMagStripeStore.getState()
      const holo = MAG_STRIPE_FINISHES.holographic
      expect(state.iridescence).toBe(holo.iridescence)
      expect(state.iridescenceIOR).toBe(holo.iridescenceIOR)
      expect(state.iridescence).toBeGreaterThan(0)
    })

    it('should clear iridescence when switching back to standard', () => {
      const { setFinish } = useMagStripeStore.getState()
      setFinish('holographic')
      setFinish('standard')

      const state = useMagStripeStore.getState()
      expect(state.iridescence).toBe(0)
    })
  })

  describe('setMetalness', () => {
    it('should update metalness value', () => {
      const { setMetalness } = useMagStripeStore.getState()

      setMetalness(0.6)

      expect(useMagStripeStore.getState().metalness).toBe(0.6)
    })

    it('should clear finish to null (custom value)', () => {
      const { setFinish, setMetalness } = useMagStripeStore.getState()
      setFinish('metallic')

      setMetalness(0.6)

      expect(useMagStripeStore.getState().finish).toBeNull()
    })
  })

  describe('setRoughness', () => {
    it('should update roughness value', () => {
      const { setRoughness } = useMagStripeStore.getState()

      setRoughness(0.3)

      expect(useMagStripeStore.getState().roughness).toBe(0.3)
    })

    it('should clear finish to null (custom value)', () => {
      const { setFinish, setRoughness } = useMagStripeStore.getState()
      setFinish('holographic')

      setRoughness(0.3)

      expect(useMagStripeStore.getState().finish).toBeNull()
    })
  })

  describe('reset', () => {
    it('should restore default color', () => {
      const { setColor, reset } = useMagStripeStore.getState()
      setColor('#abcdef')

      reset()

      const state = useMagStripeStore.getState()
      expect(state.color).toBe(MAG_STRIPE_DEFAULT_COLOR)
    })

    it('should restore visibility to true', () => {
      useMagStripeStore.setState({ visible: false })
      const { reset } = useMagStripeStore.getState()

      reset()

      const state = useMagStripeStore.getState()
      expect(state.visible).toBe(true)
    })

    it('should restore finish to standard', () => {
      const { setFinish, reset } = useMagStripeStore.getState()
      setFinish('metallic')

      reset()

      const state = useMagStripeStore.getState()
      expect(state.finish).toBe('standard')
    })

    it('should restore PBR values to standard defaults', () => {
      const { setMetalness, setRoughness, reset } = useMagStripeStore.getState()
      setMetalness(0.99)
      setRoughness(0.01)

      reset()

      const state = useMagStripeStore.getState()
      const standard = MAG_STRIPE_FINISHES.standard
      expect(state.metalness).toBe(standard.metalness)
      expect(state.roughness).toBe(standard.roughness)
    })

    it('should restore iridescence to zero after holographic', () => {
      const { setFinish, reset } = useMagStripeStore.getState()
      setFinish('holographic')

      reset()

      const state = useMagStripeStore.getState()
      expect(state.iridescence).toBe(0)
    })
  })
})
