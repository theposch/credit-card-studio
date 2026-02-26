import { describe, it, expect } from 'vitest'
import { CARD_DIMENSIONS, CARD_THICKNESS_PRESETS, getCardDimensions } from './cardDimensions'

describe('CARD_DIMENSIONS', () => {
  it('should match ISO/IEC 7810 ID-1 standard', () => {
    expect(CARD_DIMENSIONS.REAL_WIDTH_MM).toBe(85.6)
    expect(CARD_DIMENSIONS.REAL_HEIGHT_MM).toBe(53.98)
    expect(CARD_DIMENSIONS.REAL_THICKNESS_MM).toBe(0.76)
  })
  
  it('should convert to Three.js units correctly (1 unit = 10mm)', () => {
    expect(CARD_DIMENSIONS.LONG_SIDE).toBeCloseTo(8.56, 2)
    expect(CARD_DIMENSIONS.SHORT_SIDE).toBeCloseTo(5.398, 3)
  })
  
  it('should use optimized thickness by default', () => {
    // Default thickness should be HERO preset (0.025) for visual quality
    expect(CARD_DIMENSIONS.thickness).toBe(CARD_THICKNESS_PRESETS.HERO)
    expect(CARD_DIMENSIONS.thickness).toBeCloseTo(0.025, 3)
  })
  
  it('should have correct aspect ratio', () => {
    const ratio = CARD_DIMENSIONS.REAL_WIDTH_MM / CARD_DIMENSIONS.REAL_HEIGHT_MM
    expect(ratio).toBeCloseTo(CARD_DIMENSIONS.aspectRatio, 3)
  })
})

describe('CARD_THICKNESS_PRESETS', () => {
  it('should have HERO thickness for optimal visual', () => {
    expect(CARD_THICKNESS_PRESETS.HERO).toBeCloseTo(0.025, 3)
  })
  
  it('should have ISO_STANDARD thickness matching spec', () => {
    expect(CARD_THICKNESS_PRESETS.ISO_STANDARD).toBeCloseTo(0.076, 3)
  })
  
  it('should have METAL thickness for premium cards', () => {
    expect(CARD_THICKNESS_PRESETS.METAL).toBeCloseTo(0.090, 3)
  })
})

describe('getCardDimensions', () => {
  it('should return horizontal dimensions when orientation is horizontal', () => {
    const dims = getCardDimensions('horizontal')
    expect(dims.width).toBe(CARD_DIMENSIONS.LONG_SIDE)
    expect(dims.height).toBe(CARD_DIMENSIONS.SHORT_SIDE)
    expect(dims.thickness).toBe(CARD_DIMENSIONS.thickness)
    expect(dims.cornerRadius).toBe(CARD_DIMENSIONS.cornerRadius)
  })
  
  it('should return vertical dimensions when orientation is vertical', () => {
    const dims = getCardDimensions('vertical')
    expect(dims.width).toBe(CARD_DIMENSIONS.SHORT_SIDE)
    expect(dims.height).toBe(CARD_DIMENSIONS.LONG_SIDE)
    expect(dims.thickness).toBe(CARD_DIMENSIONS.thickness)
    expect(dims.cornerRadius).toBe(CARD_DIMENSIONS.cornerRadius)
  })
  
  it('should swap width and height for vertical orientation', () => {
    const horizontal = getCardDimensions('horizontal')
    const vertical = getCardDimensions('vertical')
    expect(vertical.width).toBe(horizontal.height)
    expect(vertical.height).toBe(horizontal.width)
  })
})
