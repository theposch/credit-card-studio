import { useMemo, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useMaterialStore, useCardStore, useMagStripeStore } from '@/stores'
import { createCardGeometry } from '@/lib/geometry'
import { createPBRMaterial, updatePBRMaterial } from '@/lib/materials'
import { applyTexturesToMaterial, clearMaterialTextures } from '@/lib/textures'
import {
  createMagStripeCanvasSet,
  updateMagStripeCanvasSet,
  applyCompositorToMaterial,
  disposeMagStripeCanvasSet,
} from '@/lib/canvas/magStripeCompositor'
import type { MagStripeCanvasSet } from '@/lib/canvas/magStripeCompositor'
import { EMVChip } from './EMVChip'
import { ElementRenderer } from './ElementRenderer'

interface CreditCardProps {
  meshRef?: React.RefObject<THREE.Mesh>
  groupRef?: React.RefObject<THREE.Group>
}

/**
 * Credit card 3D mesh component
 *
 * Architecture:
 * - Multi-mesh approach with 3 separate meshes in a group:
 *   1. Body (ExtrudeGeometry) - Card sides/edges with core material
 *   2. Front face (ShapeGeometry) - Top surface with front material
 *   3. Back face (ShapeGeometry) - Bottom surface with back material
 * - Materials created ONCE and updated in-place (no GPU reallocation on slider changes)
 * - Textures applied via useEffect when loaded textures change
 * - Magnetic stripe composited into the back face material via canvas textures
 * - Geometry recreated only when orientation/thickness changes
 */
export function CreditCard({ meshRef, groupRef: externalGroupRef }: CreditCardProps) {
  const internalRef = useRef<THREE.Mesh>(null)
  const ref = meshRef || internalRef

  const internalGroupRef = useRef<THREE.Group>(null)
  const groupRef = externalGroupRef || internalGroupRef

  const orientation = useCardStore((state) => state.orientation)
  const thickness = useCardStore((state) => state.thickness)
  const position = useCardStore((state) => state.position)

  const surfaces = useMaterialStore((state) => state.surfaces)
  const textures = useMaterialStore((state) => state.textures)
  const loadedTextures = useMaterialStore((state) => state.loadedTextures)

  const stripeColor = useMagStripeStore((state) => state.color)
  const stripeMetalness = useMagStripeStore((state) => state.metalness)
  const stripeRoughness = useMagStripeStore((state) => state.roughness)
  const stripeIridescence = useMagStripeStore((state) => state.iridescence)
  const stripeIridescenceIOR = useMagStripeStore((state) => state.iridescenceIOR)
  const stripeIridescenceThicknessRange = useMagStripeStore((state) => state.iridescenceThicknessRange)
  const stripeVisible = useMagStripeStore((state) => state.visible)

  const geometrySet = useMemo(() => {
    return createCardGeometry(orientation, thickness)
  }, [orientation, thickness])

  const materials = useMemo(() => {
    return {
      front: createPBRMaterial(surfaces.front),
      back: createPBRMaterial(surfaces.back),
      core: createPBRMaterial(surfaces.core),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const canvasSetRef = useRef<MagStripeCanvasSet | null>(null)

  useEffect(() => {
    updatePBRMaterial(materials.front, surfaces.front)
    updatePBRMaterial(materials.back, surfaces.back)
    updatePBRMaterial(materials.core, surfaces.core)

    const hasTexture = textures.front.presetId && loadedTextures.front.color

    // Front face: apply card textures normally
    if (hasTexture) {
      applyTexturesToMaterial(
        materials.front,
        loadedTextures.front,
        textures.front,
        surfaces.front.color ?? '#ffffff',
      )
    } else {
      clearMaterialTextures(materials.front)
    }

    // Back face: apply card textures first (sets normal, AO, displacement, UV, tint),
    // then overlay the compositor for color/roughness/metalness/iridescence maps
    // which need per-pixel stripe compositing.
    if (hasTexture) {
      applyTexturesToMaterial(
        materials.back,
        loadedTextures.front,
        textures.front,
        surfaces.back.color ?? '#ffffff',
      )
    } else {
      clearMaterialTextures(materials.back)
    }

    if (!canvasSetRef.current) {
      canvasSetRef.current = createMagStripeCanvasSet()
    }

    const compositorInputs = {
      stripeVisible,
      stripeColor,
      stripeRoughness,
      stripeMetalness,
      stripeIridescence,
      stripeIridescenceIOR,
      stripeIridescenceThicknessRange,
      cardBackColor: surfaces.back.color ?? '#ffffff',
      cardBackRoughness: surfaces.back.roughness ?? 0.5,
      cardBackMetalness: surfaces.back.metalness ?? 0,
      cardColorTexture: hasTexture ? (loadedTextures.front.color ?? null) : null,
      cardNormalTexture: hasTexture ? (loadedTextures.front.normal ?? null) : null,
      cardRoughnessTexture: hasTexture ? (loadedTextures.front.roughness ?? null) : null,
      cardMetalnessTexture: hasTexture ? (loadedTextures.front.metalness ?? null) : null,
      cardAoTexture: hasTexture ? (loadedTextures.front.ao ?? null) : null,
      cardUVTransform: textures.front.uvTransform,
      orientation,
    }

    updateMagStripeCanvasSet(canvasSetRef.current, compositorInputs)
    applyCompositorToMaterial(materials.back, canvasSetRef.current, compositorInputs)
  }, [
    surfaces, textures.front, loadedTextures.front, materials, orientation,
    stripeVisible, stripeColor, stripeRoughness, stripeMetalness,
    stripeIridescence, stripeIridescenceIOR, stripeIridescenceThicknessRange,
  ])

  useEffect(() => {
    return () => {
      geometrySet.body.dispose()
      geometrySet.frontFace.dispose()
      geometrySet.backFace.dispose()
      materials.front.dispose()
      materials.back.dispose()
      materials.core.dispose()
      if (canvasSetRef.current) {
        disposeMagStripeCanvasSet(canvasSetRef.current)
        canvasSetRef.current = null
      }
    }
  }, [geometrySet, materials])

  return (
    <group ref={groupRef} position={position}>
      <mesh
        geometry={geometrySet.body}
        material={materials.core}
        castShadow
        receiveShadow
      />

      <mesh
        geometry={geometrySet.frontFace}
        material={materials.front}
        castShadow
        receiveShadow
      />

      <mesh
        ref={ref}
        geometry={geometrySet.backFace}
        material={materials.back}
        castShadow
        receiveShadow
      />

      <EMVChip />

      <ElementRenderer />
    </group>
  )
}
