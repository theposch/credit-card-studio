import * as THREE from 'three'
import { CARD_DIMENSIONS } from '@/constants/cardDimensions'
import { createRoundedRectShape } from './createRoundedRectShape'
import type { CardOrientation } from '@/types'

/**
 * Card Geometry Set
 * Contains separate geometries for front face, back face, and card body
 */
export interface CardGeometrySet {
  body: THREE.ExtrudeGeometry
  frontFace: THREE.ShapeGeometry
  backFace: THREE.ShapeGeometry
}

/**
 * Creates credit card geometry set with separate front, back, and body meshes
 * Based on ISO/IEC 7810 ID-1 standard dimensions
 * 
 * Architecture:
 * - Body (ExtrudeGeometry): Card sides/edges only (no caps)
 * - Front Face (ShapeGeometry): Top surface
 * - Back Face (ShapeGeometry): Bottom surface
 * 
 * This approach enables independent front/back materials, which isn't possible
 * with thin ExtrudeGeometry (Three.js merges caps when depth < bevel).
 * 
 * Features:
 * - Rounded corners (3.18mm radius)
 * - Support for horizontal/vertical orientation
 * - Dynamic thickness parameter
 * - Three independent materials (front, back, core)
 * 
 * @param orientation - 'horizontal' (default) or 'vertical'
 * @param thickness - Card thickness in Three.js units (default: 0.025)
 * @returns CardGeometrySet with body, frontFace, and backFace geometries
 */
export function createCardGeometry(
  orientation: CardOrientation = 'horizontal',
  thickness: number = CARD_DIMENSIONS.thickness
): CardGeometrySet {
  // Calculate dimensions based on orientation
  const width = orientation === 'horizontal' 
    ? CARD_DIMENSIONS.LONG_SIDE 
    : CARD_DIMENSIONS.SHORT_SIDE
  
  const height = orientation === 'horizontal'
    ? CARD_DIMENSIONS.SHORT_SIDE
    : CARD_DIMENSIONS.LONG_SIDE
  
  // Create rounded rectangle shape
  const shape = createRoundedRectShape(
    width,
    height,
    CARD_DIMENSIONS.cornerRadius
  )
  
  // 1. Create card body (sides/edges only) using ExtrudeGeometry
  // steps: 0 means no caps - only the extruded sides
  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: thickness,
    bevelEnabled: false,
    bevelThickness: 0,
    bevelSize: 0,
    bevelSegments: 1,
    steps: 0,  // Key: No caps, sides only
  }
  
  const bodyGeometry = new THREE.ExtrudeGeometry(shape, extrudeSettings)
  bodyGeometry.center()
  
  // Helper: Normalize UVs to [0, 1] range for proper texture mapping
  // ShapeGeometry creates UVs in world space, we need texture space
  const normalizeUVs = (geometry: THREE.ShapeGeometry) => {
    const uvAttr = geometry.attributes.uv
    const posAttr = geometry.attributes.position
    
    if (uvAttr && posAttr) {
      const minX = -width / 2
      const maxX = width / 2
      const minY = -height / 2
      const maxY = height / 2
      
      for (let i = 0; i < uvAttr.count; i++) {
        const x = posAttr.getX(i)
        const y = posAttr.getY(i)
        
        const u = (x - minX) / (maxX - minX)
        const v = (y - minY) / (maxY - minY)
        
        uvAttr.setXY(i, u, v)
      }
      
      uvAttr.needsUpdate = true
    }
  }
  
  // 2. Create front face (top cap)
  const frontFaceGeometry = new THREE.ShapeGeometry(shape)
  normalizeUVs(frontFaceGeometry)
  frontFaceGeometry.translate(0, 0, thickness / 2)
  
  // 3. Create back face (bottom cap) - flipped normals
  // IMPORTANT: Normalize UVs BEFORE rotation, since rotateX(PI)
  // changes the Y positions which would break UV calculation
  const backFaceGeometry = new THREE.ShapeGeometry(shape)
  normalizeUVs(backFaceGeometry)
  backFaceGeometry.rotateX(Math.PI) // Flip to face outward
  backFaceGeometry.translate(0, 0, -thickness / 2)
  
  return {
    body: bodyGeometry,
    frontFace: frontFaceGeometry,
    backFace: backFaceGeometry,
  }
}
