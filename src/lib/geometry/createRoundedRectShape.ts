import * as THREE from 'three'

/**
 * Creates a centered rounded rectangle shape
 * Reused from POC: credit card studio/src/components/card/CardGeometry.tsx
 * 
 * @param width - Rectangle width
 * @param height - Rectangle height
 * @param radius - Corner radius (clamped to min(width, height))
 * @returns THREE.Shape centered at origin
 */
export function createRoundedRectShape(
  width: number,
  height: number,
  radius: number
): THREE.Shape {
  const shape = new THREE.Shape()
  
  // Clamp radius
  const r = Math.min(radius, width / 2, height / 2)
  const x = width / 2
  const y = height / 2
  
  // Start at bottom-left corner, move clockwise
  shape.moveTo(-x + r, -y)
  
  // Bottom edge
  shape.lineTo(x - r, -y)
  // Bottom-right corner
  shape.quadraticCurveTo(x, -y, x, -y + r)
  
  // Right edge
  shape.lineTo(x, y - r)
  // Top-right corner
  shape.quadraticCurveTo(x, y, x - r, y)
  
  // Top edge
  shape.lineTo(-x + r, y)
  // Top-left corner
  shape.quadraticCurveTo(-x, y, -x, y - r)
  
  // Left edge
  shape.lineTo(-x, -y + r)
  // Bottom-left corner
  shape.quadraticCurveTo(-x, -y, -x + r, -y)
  
  return shape
}
