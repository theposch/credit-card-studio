import { describe, it, expect } from 'vitest'
import { createCardGeometry } from './createCardGeometry'
import { CARD_DIMENSIONS } from '@/constants/cardDimensions'

describe('createCardGeometry', () => {
  it('should return geometry set with body, frontFace, and backFace', () => {
    const geometrySet = createCardGeometry('horizontal', 0.025)
    
    expect(geometrySet).toBeDefined()
    expect(geometrySet.body).toBeDefined()
    expect(geometrySet.frontFace).toBeDefined()
    expect(geometrySet.backFace).toBeDefined()
    
    expect(geometrySet.body.type).toBe('ExtrudeGeometry')
    expect(geometrySet.frontFace.type).toBe('ShapeGeometry')
    expect(geometrySet.backFace.type).toBe('ShapeGeometry')
  })
  
  it('should create body with sides only (no caps)', () => {
    const geometrySet = createCardGeometry('horizontal', 0.025)
    
    // Body should have groups for sides
    expect(geometrySet.body.groups).toBeDefined()
    expect(geometrySet.body.groups.length).toBeGreaterThan(0)
  })
  
  it('should have correct horizontal dimensions', () => {
    const geometrySet = createCardGeometry('horizontal', 0.025)
    
    // Check front face dimensions (representative of overall card size)
    geometrySet.frontFace.computeBoundingBox()
    const bbox = geometrySet.frontFace.boundingBox
    
    expect(bbox).toBeDefined()
    if (bbox) {
      const width = bbox.max.x - bbox.min.x
      const height = bbox.max.y - bbox.min.y
      
      expect(width).toBeCloseTo(CARD_DIMENSIONS.LONG_SIDE, 1)
      expect(height).toBeCloseTo(CARD_DIMENSIONS.SHORT_SIDE, 1)
    }
  })
  
  it('should have correct vertical dimensions', () => {
    const geometrySet = createCardGeometry('vertical', 0.025)
    
    // Check front face dimensions (representative of overall card size)
    geometrySet.frontFace.computeBoundingBox()
    const bbox = geometrySet.frontFace.boundingBox
    
    expect(bbox).toBeDefined()
    if (bbox) {
      const width = bbox.max.x - bbox.min.x
      const height = bbox.max.y - bbox.min.y
      
      // Vertical: width and height are swapped
      expect(width).toBeCloseTo(CARD_DIMENSIONS.SHORT_SIDE, 1)
      expect(height).toBeCloseTo(CARD_DIMENSIONS.LONG_SIDE, 1)
    }
  })
  
  it('should use custom thickness parameter', () => {
    const customThickness = 0.076
    const geometrySet = createCardGeometry('horizontal', customThickness)
    
    // Check that front and back faces are separated by thickness
    geometrySet.frontFace.computeBoundingBox()
    geometrySet.backFace.computeBoundingBox()
    
    const frontZ = geometrySet.frontFace.boundingBox?.max.z ?? 0
    const backZ = geometrySet.backFace.boundingBox?.max.z ?? 0
    
    const actualThickness = Math.abs(frontZ - backZ)
    expect(actualThickness).toBeCloseTo(customThickness, 2)
  })
  
  it('should default to horizontal orientation and default thickness', () => {
    const geometrySet = createCardGeometry()
    
    geometrySet.frontFace.computeBoundingBox()
    const bbox = geometrySet.frontFace.boundingBox
    
    expect(bbox).toBeDefined()
    if (bbox) {
      const width = bbox.max.x - bbox.min.x
      const height = bbox.max.y - bbox.min.y
      
      expect(width).toBeCloseTo(CARD_DIMENSIONS.LONG_SIDE, 1)
      expect(height).toBeCloseTo(CARD_DIMENSIONS.SHORT_SIDE, 1)
    }
  })
  
  it('should have UV coordinates for texture mapping', () => {
    const geometrySet = createCardGeometry('horizontal', 0.025)
    
    // All three geometries should have UV coordinates
    expect(geometrySet.body.attributes.uv).toBeDefined()
    expect(geometrySet.frontFace.attributes.uv).toBeDefined()
    expect(geometrySet.backFace.attributes.uv).toBeDefined()
    
    if (geometrySet.frontFace.attributes.uv) {
      expect(geometrySet.frontFace.attributes.uv.count).toBeGreaterThan(0)
    }
  })

  it('should have front face UVs normalized to [0, 1] range', () => {
    const geometrySet = createCardGeometry('horizontal', 0.025)
    const uv = geometrySet.frontFace.attributes.uv

    expect(uv).toBeDefined()
    if (!uv) return

    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i)
      const v = uv.getY(i)
      expect(u).toBeGreaterThanOrEqual(-0.01) // Small tolerance for rounding
      expect(u).toBeLessThanOrEqual(1.01)
      expect(v).toBeGreaterThanOrEqual(-0.01)
      expect(v).toBeLessThanOrEqual(1.01)
    }
  })

  it('should have back face UVs normalized to [0, 1] range', () => {
    const geometrySet = createCardGeometry('horizontal', 0.025)
    const uv = geometrySet.backFace.attributes.uv

    expect(uv).toBeDefined()
    if (!uv) return

    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i)
      const v = uv.getY(i)
      expect(u).toBeGreaterThanOrEqual(-0.01)
      expect(u).toBeLessThanOrEqual(1.01)
      expect(v).toBeGreaterThanOrEqual(-0.01)
      expect(v).toBeLessThanOrEqual(1.01)
    }
  })

  it('should have matching UV ranges for front and back faces', () => {
    const geometrySet = createCardGeometry('horizontal', 0.025)
    const frontUV = geometrySet.frontFace.attributes.uv
    const backUV = geometrySet.backFace.attributes.uv

    expect(frontUV).toBeDefined()
    expect(backUV).toBeDefined()
    if (!frontUV || !backUV) return

    // Both should span approximately the same [0, 1] range
    let frontMinU = Infinity, frontMaxU = -Infinity
    let backMinU = Infinity, backMaxU = -Infinity

    for (let i = 0; i < frontUV.count; i++) {
      const u = frontUV.getX(i)
      frontMinU = Math.min(frontMinU, u)
      frontMaxU = Math.max(frontMaxU, u)
    }

    for (let i = 0; i < backUV.count; i++) {
      const u = backUV.getX(i)
      backMinU = Math.min(backMinU, u)
      backMaxU = Math.max(backMaxU, u)
    }

    // Both should span [~0, ~1]
    expect(frontMinU).toBeCloseTo(0, 0)
    expect(frontMaxU).toBeCloseTo(1, 0)
    expect(backMinU).toBeCloseTo(0, 0)
    expect(backMaxU).toBeCloseTo(1, 0)
  })
  
  it('should be centered at origin', () => {
    const geometrySet = createCardGeometry('horizontal', 0.025)
    
    geometrySet.frontFace.computeBoundingBox()
    const bbox = geometrySet.frontFace.boundingBox
    
    expect(bbox).toBeDefined()
    if (bbox) {
      const centerX = (bbox.min.x + bbox.max.x) / 2
      const centerY = (bbox.min.y + bbox.max.y) / 2
      
      expect(centerX).toBeCloseTo(0, 1)
      expect(centerY).toBeCloseTo(0, 1)
    }
  })
  
  it('should position front and back faces at correct z-coordinates', () => {
    const thickness = 0.05
    const geometrySet = createCardGeometry('horizontal', thickness)
    
    geometrySet.frontFace.computeBoundingBox()
    geometrySet.backFace.computeBoundingBox()
    
    const frontBBox = geometrySet.frontFace.boundingBox
    const backBBox = geometrySet.backFace.boundingBox
    
    expect(frontBBox).toBeDefined()
    expect(backBBox).toBeDefined()
    
    if (frontBBox && backBBox) {
      // Front face should be at +thickness/2
      expect(frontBBox.max.z).toBeCloseTo(thickness / 2, 2)
      
      // Back face should be at -thickness/2
      expect(backBBox.max.z).toBeCloseTo(-thickness / 2, 2)
    }
  })
})
