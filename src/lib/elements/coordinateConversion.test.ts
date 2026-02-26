import { describe, it, expect } from 'vitest'
import { normalizedToWorld, worldToNormalized } from './coordinateConversion'

describe('coordinateConversion', () => {
  // Card store thickness is in world units (not mm)
  const CARD_THICKNESS = 0.025

  // Card dimensions (mm) converted to world units (/10)
  const CARD_WIDTH_WORLD = 85.6 / 10 // 8.56
  const CARD_HEIGHT_WORLD = 53.98 / 10 // 5.398

  describe('normalizedToWorld', () => {
    it('should convert center position (0.5, 0.5) with zero-size to world origin', () => {
      const result = normalizedToWorld(
        { x: 0.5, y: 0.5 },
        { width: 0, height: 0 },
        CARD_THICKNESS,
        'front'
      )

      expect(result.x).toBeCloseTo(0, 5)
      expect(result.y).toBeCloseTo(0, 5)
    })

    it('should center mesh position at element center, not top-left', () => {
      // Element at top-left (0,0) with size 0.2x0.1
      // Center of element is at (0.1, 0.05) in normalized coords
      const result = normalizedToWorld(
        { x: 0, y: 0 },
        { width: 0.2, height: 0.1 },
        CARD_THICKNESS,
        'front'
      )

      // Center of element: (0+0.2/2 - 0.5) * cardWidth = (0.1 - 0.5) * 8.56 = -3.424
      expect(result.x).toBeCloseTo((0.1 - 0.5) * CARD_WIDTH_WORLD, 4)
      // Center of element: (0.5 - (0+0.1/2)) * cardHeight = (0.5 - 0.05) * 5.398 = 2.429
      expect(result.y).toBeCloseTo((0.5 - 0.05) * CARD_HEIGHT_WORLD, 4)
    })

    it('should place front face elements just above card surface (positive z)', () => {
      const result = normalizedToWorld(
        { x: 0.5, y: 0.5 },
        { width: 0.2, height: 0.12 },
        CARD_THICKNESS,
        'front'
      )

      // thickness is already in world units, z = thickness/2 + offset
      expect(result.z).toBeGreaterThan(CARD_THICKNESS / 2)
      expect(result.z).toBeCloseTo(CARD_THICKNESS / 2 + 0.005, 4)
    })

    it('should place back face elements just below card surface (negative z)', () => {
      const result = normalizedToWorld(
        { x: 0.5, y: 0.5 },
        { width: 0.2, height: 0.12 },
        CARD_THICKNESS,
        'back'
      )

      expect(result.z).toBeLessThan(-CARD_THICKNESS / 2)
      expect(result.z).toBeCloseTo(-(CARD_THICKNESS / 2 + 0.005), 4)
    })

    it('should convert normalized size to world units', () => {
      const result = normalizedToWorld(
        { x: 0.5, y: 0.5 },
        { width: 0.2, height: 0.1 },
        CARD_THICKNESS,
        'front'
      )

      expect(result.width).toBeCloseTo(0.2 * CARD_WIDTH_WORLD, 5)
      expect(result.height).toBeCloseTo(0.1 * CARD_HEIGHT_WORLD, 5)
    })
  })

  describe('worldToNormalized', () => {
    it('should convert world origin (0, 0) to center position (0.5, 0.5)', () => {
      const result = worldToNormalized(
        { x: 0, y: 0 },
        { width: 1.712, height: 1.0796 }
      )

      expect(result.x).toBeCloseTo(0.5, 5)
      expect(result.y).toBeCloseTo(0.5, 5)
    })

    it('should convert world size to normalized size', () => {
      const worldWidth = 0.2 * CARD_WIDTH_WORLD
      const worldHeight = 0.1 * CARD_HEIGHT_WORLD

      const result = worldToNormalized(
        { x: 0, y: 0 },
        { width: worldWidth, height: worldHeight }
      )

      expect(result.width).toBeCloseTo(0.2, 5)
      expect(result.height).toBeCloseTo(0.1, 5)
    })

    it('should mirror X for back face (roundtrip with normalizedToWorld)', () => {
      const origPos = { x: 0.2, y: 0.3 }
      const origSize = { width: 0.1, height: 0.05 }

      const world = normalizedToWorld(origPos, origSize, CARD_THICKNESS, 'back')
      const backResult = worldToNormalized(
        { x: world.x, y: world.y },
        { width: world.width, height: world.height },
        'horizontal',
        'back'
      )

      // The center of the element in normalized coords
      const expectedCenterX = origPos.x + origSize.width / 2
      const expectedCenterY = origPos.y + origSize.height / 2
      expect(backResult.x).toBeCloseTo(expectedCenterX, 4)
      expect(backResult.y).toBeCloseTo(expectedCenterY, 4)
    })
  })

  describe('coordinate system consistency', () => {
    it('should maintain Y-axis flip (normalized Y down, world Y up)', () => {
      const top = normalizedToWorld(
        { x: 0.5, y: 0 },
        { width: 0, height: 0 },
        CARD_THICKNESS,
        'front'
      )
      const bottom = normalizedToWorld(
        { x: 0.5, y: 1 },
        { width: 0, height: 0 },
        CARD_THICKNESS,
        'front'
      )

      expect(top.y).toBeGreaterThan(bottom.y)
    })

    it('should maintain X-axis direction (normalized X right, world X right)', () => {
      const left = normalizedToWorld(
        { x: 0, y: 0.5 },
        { width: 0, height: 0 },
        CARD_THICKNESS,
        'front'
      )
      const right = normalizedToWorld(
        { x: 1, y: 0.5 },
        { width: 0, height: 0 },
        CARD_THICKNESS,
        'front'
      )

      expect(right.x).toBeGreaterThan(left.x)
    })

    it('should mirror X-axis for back face elements (viewed from behind)', () => {
      const frontPos = normalizedToWorld(
        { x: 0.2, y: 0.3 },
        { width: 0.1, height: 0.05 },
        CARD_THICKNESS,
        'front'
      )
      const backPos = normalizedToWorld(
        { x: 0.2, y: 0.3 },
        { width: 0.1, height: 0.05 },
        CARD_THICKNESS,
        'back'
      )

      // Same normalized X position should produce mirrored world X for back face
      expect(backPos.x).toBeCloseTo(-frontPos.x, 5)
      // Y should remain the same (top is still top from behind)
      expect(backPos.y).toBeCloseTo(frontPos.y, 5)
    })

    it('should keep back face center element at world X=0', () => {
      const result = normalizedToWorld(
        { x: 0.5, y: 0.5 },
        { width: 0, height: 0 },
        CARD_THICKNESS,
        'back'
      )

      expect(result.x).toBeCloseTo(0, 5)
    })
  })
})
