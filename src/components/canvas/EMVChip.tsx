import { useMemo } from 'react'
import * as THREE from 'three'
import { EMV_CHIP, getChipPosition } from '@/constants/chipDimensions'
import { CARD_DIMENSIONS } from '@/constants/cardDimensions'
import { useCardStore, useChipStore } from '@/stores'
import { CHIP_COLORS } from '@/types/chip'

/**
 * EMV Chip Component
 * 
 * Renders an EMV chip on the front of the credit card with customizable color.
 * 
 * Dimensions (visual, from reference card):
 * - 11.234mm × 8.377mm (0.4423" × 0.3298")
 * 
 * Positioning (ISO/IEC 7816):
 * - 10.25mm from left edge
 * - 19.23mm from top edge
 * 
 * Behavior:
 * - Stays in same physical location when card rotates (horizontal ↔ vertical)
 * - Rotates with card orientation for realistic appearance
 * - Slightly elevated above card surface
 * - Color and visibility controlled via chipStore
 */
export function EMVChip() {
  const orientation = useCardStore((state) => state.orientation)
  const thickness = useCardStore((state) => state.thickness)
  
  const chipColor = useChipStore((state) => state.color)
  const visible = useChipStore((state) => state.visible)
  
  // Calculate chip position relative to card center
  // Position rotates with card orientation to stay in same physical location
  const [chipX, chipY] = useMemo(() => {
    return getChipPosition(orientation, CARD_DIMENSIONS.LONG_SIDE, CARD_DIMENSIONS.SHORT_SIDE)
  }, [orientation])
  
  // Z position: slightly above front face
  const chipZ = (thickness / 2) + EMV_CHIP.ELEVATION
  
  // Create rounded rectangle geometry for chip
  const geometry = useMemo(() => {
    const shape = new THREE.Shape()
    const w = EMV_CHIP.WIDTH / 2
    const h = EMV_CHIP.HEIGHT / 2
    const r = EMV_CHIP.CORNER_RADIUS
    
    // Draw rounded rectangle
    shape.moveTo(-w + r, -h)
    shape.lineTo(w - r, -h)
    shape.quadraticCurveTo(w, -h, w, -h + r)
    shape.lineTo(w, h - r)
    shape.quadraticCurveTo(w, h, w - r, h)
    shape.lineTo(-w + r, h)
    shape.quadraticCurveTo(-w, h, -w, h - r)
    shape.lineTo(-w, -h + r)
    shape.quadraticCurveTo(-w, -h, -w + r, -h)
    
    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: EMV_CHIP.DEPTH,
      bevelEnabled: false,
    }
    
    return new THREE.ExtrudeGeometry(shape, extrudeSettings)
  }, [])
  
  // Create material based on selected chip color
  const material = useMemo(() => {
    const hexColor = CHIP_COLORS[chipColor]
    
    return new THREE.MeshStandardMaterial({
      color: hexColor,
      metalness: chipColor === 'black' ? 0.1 : 0.8,  // Black is matte, others are metallic
      roughness: chipColor === 'black' ? 0.8 : 0.3,
      envMapIntensity: chipColor === 'black' ? 0.3 : 1.2,
    })
  }, [chipColor])
  
  // Rotation for vertical orientation
  const rotation = useMemo(() => {
    // Rotate chip 90° counter-clockwise for vertical cards
    return orientation === 'vertical' ? [0, 0, Math.PI / 2] as [number, number, number] : [0, 0, 0] as [number, number, number]
  }, [orientation])
  
  // Don't render if not visible
  if (!visible) {
    return null
  }
  
  return (
    <mesh
      geometry={geometry}
      material={material}
      position={[chipX, chipY, chipZ]}
      rotation={rotation}
      castShadow
      receiveShadow
    />
  )
}
