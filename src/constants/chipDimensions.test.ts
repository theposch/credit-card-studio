import { describe, it, expect } from 'vitest'
import { EMV_CHIP_MM, EMV_CHIP, getChipPosition } from './chipDimensions'
import { CARD_DIMENSIONS } from './cardDimensions'

describe('chipDimensions', () => {
  describe('EMV_CHIP_MM constants', () => {
    it('should have correct visual chip width in mm', () => {
      // 0.4423 inches = 11.234 mm (from reference card measurement)
      expect(EMV_CHIP_MM.WIDTH).toBeCloseTo(11.234, 2)
    })
    
    it('should have correct visual chip height in mm', () => {
      // 0.3298 inches = 8.377 mm (from reference card measurement)
      expect(EMV_CHIP_MM.HEIGHT).toBeCloseTo(8.377, 2)
    })
    
    it('should have correct distance from left edge in mm', () => {
      expect(EMV_CHIP_MM.FROM_LEFT).toBe(10.25)
    })
    
    it('should have correct distance from top edge in mm', () => {
      expect(EMV_CHIP_MM.FROM_TOP).toBe(19.23)
    })
  })
  
  describe('EMV_CHIP Three.js units', () => {
    it('should convert width from mm to Three.js units', () => {
      expect(EMV_CHIP.WIDTH).toBeCloseTo(1.1234, 3)
    })
    
    it('should convert height from mm to Three.js units', () => {
      expect(EMV_CHIP.HEIGHT).toBeCloseTo(0.8377, 3)
    })
    
    it('should convert FROM_LEFT from mm to Three.js units', () => {
      expect(EMV_CHIP.FROM_LEFT).toBeCloseTo(1.025, 3)
    })
    
    it('should convert FROM_TOP from mm to Three.js units', () => {
      expect(EMV_CHIP.FROM_TOP).toBeCloseTo(1.923, 3)
    })
    
    it('should have width greater than height (horizontal rectangle)', () => {
      expect(EMV_CHIP.WIDTH).toBeGreaterThan(EMV_CHIP.HEIGHT)
      
      // Width should be ~34% wider than height
      const aspectRatio = EMV_CHIP.WIDTH / EMV_CHIP.HEIGHT
      expect(aspectRatio).toBeCloseTo(1.341, 2)
    })
  })
  
  describe('getChipPosition', () => {
    it('should calculate correct chip position for horizontal card', () => {
      const [x, y] = getChipPosition('horizontal', CARD_DIMENSIONS.LONG_SIDE, CARD_DIMENSIONS.SHORT_SIDE)
      
      // X: From left edge (-4.28) + 1.025 + (1.1234/2) = -2.693
      expect(x).toBeCloseTo(-2.693, 2)
      
      // Y: From top edge (2.699) - 1.923 - (0.8377/2) = 0.357
      expect(y).toBeCloseTo(0.357, 2)
    })
    
    it('should calculate correct chip position for vertical card', () => {
      const [x, y] = getChipPosition('vertical', CARD_DIMENSIONS.LONG_SIDE, CARD_DIMENSIONS.SHORT_SIDE)
      
      // For vertical, position is rotated 90° clockwise from horizontal position
      // Horizontal position: (-2.693, 0.357)
      // After 90° clockwise rotation: (0.357, 2.693)
      expect(x).toBeCloseTo(0.357, 2)
      expect(y).toBeCloseTo(2.693, 2)
    })
    
    it('should return array with two numbers', () => {
      const [x, y] = getChipPosition('horizontal', 8.56, 5.398)
      
      expect(typeof x).toBe('number')
      expect(typeof y).toBe('number')
      expect(Array.isArray([x, y])).toBe(true)
    })
  })
})
