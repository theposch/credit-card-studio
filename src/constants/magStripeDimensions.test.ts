import { describe, it, expect } from 'vitest'
import { getStripeUVBounds, MAG_STRIPE, MAG_STRIPE_MM } from './magStripeDimensions'
import { CARD_DIMENSIONS } from './cardDimensions'

describe('MAG_STRIPE constants', () => {
  it('should not contain ELEVATION or DEPTH (mesh-era constants removed)', () => {
    expect(MAG_STRIPE).not.toHaveProperty('ELEVATION')
    expect(MAG_STRIPE).not.toHaveProperty('DEPTH')
    expect(MAG_STRIPE_MM).not.toHaveProperty('ELEVATION')
  })

  it('should retain physical dimensions', () => {
    expect(MAG_STRIPE.WIDTH).toBeCloseTo(8.56, 2)
    expect(MAG_STRIPE.HEIGHT).toBeCloseTo(1.27, 2)
    expect(MAG_STRIPE.FROM_TOP).toBeCloseTo(0.55, 2)
  })
})

describe('getStripeUVBounds', () => {
  describe('horizontal orientation', () => {
    it('should span the full u range (full card width)', () => {
      const bounds = getStripeUVBounds('horizontal')
      expect(bounds.uMin).toBe(0)
      expect(bounds.uMax).toBe(1)
    })

    it('should position stripe near the top of the back face (low v values)', () => {
      const bounds = getStripeUVBounds('horizontal')
      expect(bounds.vMin).toBeGreaterThan(0)
      expect(bounds.vMin).toBeLessThan(0.2)
      expect(bounds.vMax).toBeGreaterThan(bounds.vMin)
      expect(bounds.vMax).toBeLessThan(0.5)
    })

    it('should compute correct v bounds from ISO dimensions', () => {
      const bounds = getStripeUVBounds('horizontal')
      const expectedVMin = MAG_STRIPE.FROM_TOP / CARD_DIMENSIONS.SHORT_SIDE
      const expectedVMax = (MAG_STRIPE.FROM_TOP + MAG_STRIPE.HEIGHT) / CARD_DIMENSIONS.SHORT_SIDE
      expect(bounds.vMin).toBeCloseTo(expectedVMin, 10)
      expect(bounds.vMax).toBeCloseTo(expectedVMax, 10)
    })

    it('should produce bounds within [0,1] range', () => {
      const bounds = getStripeUVBounds('horizontal')
      expect(bounds.uMin).toBeGreaterThanOrEqual(0)
      expect(bounds.uMax).toBeLessThanOrEqual(1)
      expect(bounds.vMin).toBeGreaterThanOrEqual(0)
      expect(bounds.vMax).toBeLessThanOrEqual(1)
    })
  })

  describe('vertical orientation', () => {
    it('should span the full v range (full card height)', () => {
      const bounds = getStripeUVBounds('vertical')
      expect(bounds.vMin).toBe(0)
      expect(bounds.vMax).toBe(1)
    })

    it('should position the stripe band near one edge of the u axis', () => {
      const bounds = getStripeUVBounds('vertical')
      expect(bounds.uMin).toBeGreaterThan(0.5)
      expect(bounds.uMax).toBeLessThanOrEqual(1)
    })

    it('should match the horizontal stripe height as a fraction of the short side', () => {
      const h = getStripeUVBounds('horizontal')
      const v = getStripeUVBounds('vertical')
      const hBandHeight = h.vMax - h.vMin
      const vBandWidth = v.uMax - v.uMin
      expect(vBandWidth).toBeCloseTo(hBandHeight, 10)
    })

    it('should produce bounds within [0,1] range', () => {
      const bounds = getStripeUVBounds('vertical')
      expect(bounds.uMin).toBeGreaterThanOrEqual(0)
      expect(bounds.uMax).toBeLessThanOrEqual(1)
      expect(bounds.vMin).toBeGreaterThanOrEqual(0)
      expect(bounds.vMax).toBeLessThanOrEqual(1)
    })
  })
})
