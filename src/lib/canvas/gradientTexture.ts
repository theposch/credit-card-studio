import * as THREE from 'three'
import type { BackgroundMode, GradientStop } from '@/types/environment'

const GRADIENT_SIZE = 512

/**
 * Creates a CanvasTexture from gradient parameters.
 * Used by SceneBackgroundSync to render gradient backgrounds.
 */
export function createGradientTexture(
  mode: BackgroundMode,
  stops: GradientStop[],
  angle: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = GRADIENT_SIZE
  canvas.height = GRADIENT_SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Failed to get 2D canvas context')
  }

  let gradient: CanvasGradient

  if (mode === 'radial-gradient') {
    const cx = GRADIENT_SIZE / 2
    const cy = GRADIENT_SIZE / 2
    const radius = GRADIENT_SIZE / 2
    gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius)
  } else {
    const rad = (angle * Math.PI) / 180
    const cx = GRADIENT_SIZE / 2
    const cy = GRADIENT_SIZE / 2
    const dx = Math.cos(rad) * cx
    const dy = Math.sin(rad) * cy
    gradient = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy)
  }

  for (const stop of stops) {
    gradient.addColorStop(stop.position, stop.color)
  }

  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, GRADIENT_SIZE, GRADIENT_SIZE)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
