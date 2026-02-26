import { useMemo, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useCardStore } from '@/stores'
import type { CompositorElement } from '@/types'
import { normalizedToWorld } from '@/lib/elements/coordinateConversion'

interface ElementMeshProps {
  element: CompositorElement
}

/** Minimum geometry dimension to avoid Three.js errors */
const MIN_SIZE = 0.001

/**
 * Renders a single compositor element as a 3D mesh on the card surface.
 *
 * - Text: PlaneGeometry with canvas-based texture
 * - Logo: PlaneGeometry with image texture loaded from logoData.url
 *
 * Texture lifecycle:
 *   Each texture type (text / logo) is managed by its own useEffect.
 *   The effect creates the texture, applies it to the material ref,
 *   and returns a cleanup that disposes the texture and detaches it.
 *   This guarantees no leaks on dep changes or unmount.
 */
export function ElementMesh({ element }: ElementMeshProps) {
  const thickness = useCardStore((state) => state.thickness)
  const orientation = useCardStore((state) => state.orientation)
  const materialRef = useRef<THREE.MeshPhysicalMaterial>(null)

  const worldPos = useMemo(
    () => normalizedToWorld(element.position, element.size, thickness, element.face, orientation),
    [element.position, element.size, thickness, element.face, orientation]
  )

  const rotationZ = useMemo(() => (element.rotation * Math.PI) / 180, [element.rotation])

  // Back-face meshes are rotated PI around Y so the texture reads correctly
  // when viewed from behind the card (prevents horizontal mirror)
  const rotationY = element.face === 'back' ? Math.PI : 0

  // Guard against zero-size geometry
  const safeWidth = Math.max(worldPos.width, MIN_SIZE)
  const safeHeight = Math.max(worldPos.height, MIN_SIZE)

  // Memoize geometry args to avoid recreation per render
  const geometryArgs = useMemo(
    () => [safeWidth, safeHeight] as [number, number],
    [safeWidth, safeHeight]
  )

  // Text texture: create, apply, and dispose in a single effect
  useEffect(() => {
    if (element.type !== 'text' || !element.textData) return
    const mat = materialRef.current
    if (!mat) return

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resolution = 1024
    canvas.width = resolution
    canvas.height = Math.max(1, resolution * (safeHeight / safeWidth))

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    const fontSize = canvas.height * 0.6
    const { fontWeight = 'normal', fontFamily = 'sans-serif', content = '', letterSpacing = 0 } =
      element.textData

    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`
    ctx.fillStyle = '#ffffff' // White text — material color prop handles tinting
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    if (letterSpacing > 0) {
      let totalWidth = 0
      for (let i = 0; i < content.length; i++) {
        totalWidth += ctx.measureText(content[i] || '').width
        if (i < content.length - 1) totalWidth += fontSize * letterSpacing
      }
      let currentX = (canvas.width - totalWidth) / 2
      for (let i = 0; i < content.length; i++) {
        const char = content[i] || ''
        const charWidth = ctx.measureText(char).width
        ctx.fillText(char, currentX + charWidth / 2, canvas.height / 2)
        currentX += charWidth + fontSize * letterSpacing
      }
    } else {
      ctx.fillText(content, canvas.width / 2, canvas.height / 2)
    }

    const texture = new THREE.CanvasTexture(canvas)
    texture.needsUpdate = true

    mat.map = texture
    mat.transparent = true
    mat.needsUpdate = true

    return () => {
      texture.dispose()
      if (mat.map === texture) {
        mat.map = null
        mat.needsUpdate = true
      }
    }
  }, [element.type, element.textData, safeWidth, safeHeight])

  // Logo texture: load async with cancellation, apply, and dispose
  useEffect(() => {
    if (element.type !== 'logo' || !element.logoData?.url) return
    const mat = materialRef.current
    if (!mat) return

    let cancelled = false
    const texture = new THREE.Texture()
    const img = new globalThis.Image()

    img.onload = () => {
      if (cancelled) return
      texture.image = img
      texture.colorSpace = THREE.SRGBColorSpace
      texture.needsUpdate = true

      mat.map = texture
      mat.transparent = true
      mat.needsUpdate = true
    }

    img.crossOrigin = 'anonymous'
    img.src = element.logoData.url

    return () => {
      cancelled = true
      texture.dispose()
      if (mat.map === texture) {
        mat.map = null
        mat.needsUpdate = true
      }
    }
  }, [element.type, element.logoData?.url])

  return (
    <mesh position={[worldPos.x, worldPos.y, worldPos.z]} rotation={[0, rotationY, rotationZ]}>
      <planeGeometry args={geometryArgs} />
      <meshPhysicalMaterial
        ref={materialRef}
        color={element.material.color}
        metalness={element.material.metalness}
        roughness={element.material.roughness}
        clearcoat={element.material.clearcoat}
        clearcoatRoughness={element.material.clearcoatRoughness}
        iridescence={element.material.iridescence}
        iridescenceIOR={element.material.iridescenceIOR}
        iridescenceThicknessRange={element.material.iridescenceThicknessRange}
        side={THREE.DoubleSide}
        transparent
      />
    </mesh>
  )
}
