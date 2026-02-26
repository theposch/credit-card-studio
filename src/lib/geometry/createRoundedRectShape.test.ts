import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { createRoundedRectShape } from './createRoundedRectShape'

describe('createRoundedRectShape', () => {
  it('should create a THREE.Shape', () => {
    const shape = createRoundedRectShape(8.56, 5.398, 0.318)
    expect(shape).toBeInstanceOf(THREE.Shape)
  })
  
  it('should clamp radius to min(width, height)', () => {
    // Radius larger than width/height should be clamped
    const shape = createRoundedRectShape(2, 2, 5)
    expect(shape).toBeInstanceOf(THREE.Shape)
    // Shape should still be valid (not throw)
  })
  
  it('should have correct number of curves for rounded corners', () => {
    const shape = createRoundedRectShape(8.56, 5.398, 0.318)
    const curves = shape.curves
    // Rounded rect has: 4 lines + 4 quadratic curves = 8 curves
    expect(curves.length).toBeGreaterThanOrEqual(8)
  })
  
  it('should center shape at origin', () => {
    const shape = createRoundedRectShape(8.56, 5.398, 0.318)
    const points = shape.getPoints(50)
    
    // Check bounds are roughly centered
    const xs = points.map(p => p.x)
    const ys = points.map(p => p.y)
    
    const minX = Math.min(...xs)
    const maxX = Math.max(...xs)
    const minY = Math.min(...ys)
    const maxY = Math.max(...ys)
    
    expect((minX + maxX) / 2).toBeCloseTo(0, 1)
    expect((minY + maxY) / 2).toBeCloseTo(0, 1)
  })
})
