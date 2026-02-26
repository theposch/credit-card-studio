import * as THREE from 'three'
import type { BackgroundEffects } from '@/types/environment'

const EFFECT_SIZE = 1024

/**
 * Apply vignette effect to a canvas
 * @param ctx - Canvas 2D context
 * @param width - Canvas width
 * @param height - Canvas height
 * @param amount - Darkness amount (0-1)
 * @param softness - Edge softness (0-1)
 */
export function applyVignette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  amount: number,
  softness: number
): void {
  const centerX = width / 2
  const centerY = height / 2
  const maxRadius = Math.sqrt(centerX * centerX + centerY * centerY)

  // Create radial gradient for vignette
  const gradient = ctx.createRadialGradient(
    centerX,
    centerY,
    maxRadius * (1 - amount) * softness,
    centerX,
    centerY,
    maxRadius
  )

  gradient.addColorStop(0, 'rgba(0, 0, 0, 0)')
  gradient.addColorStop(1, `rgba(0, 0, 0, ${amount})`)

  // Apply vignette with multiply blend
  ctx.globalCompositeOperation = 'multiply'
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
  ctx.globalCompositeOperation = 'source-over'
}

/**
 * Apply grain/noise effect to a canvas
 * @param ctx - Canvas 2D context
 * @param width - Canvas width
 * @param height - Canvas height
 * @param amount - Grain opacity (0-1)
 * @param scale - Noise frequency (1-10) - currently unused but reserved for future pattern-based grain
 */
export function applyGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  amount: number,
  _scale: number // eslint-disable-line @typescript-eslint/no-unused-vars
): void {
  const imageData = ctx.getImageData(0, 0, width, height)
  const data = imageData.data

  // Simple random noise
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * amount * 255
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    if (r !== undefined) data[i] = r + noise
    if (g !== undefined) data[i + 1] = g + noise
    if (b !== undefined) data[i + 2] = b + noise
  }

  ctx.putImageData(imageData, 0, 0)
}

/**
 * Composite effects onto a base background
 * @param base - Base background (Color or Texture)
 * @param effects - Effects settings
 * @param blur - Blur amount (0-10)
 * @param opacity - Opacity (0-1)
 * @returns CanvasTexture with effects applied
 */
export function compositeEffects(
  base: THREE.Color | THREE.Texture,
  effects: BackgroundEffects,
  blur: number = 0,
  opacity: number = 1
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = EFFECT_SIZE
  canvas.height = EFFECT_SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Failed to get 2D canvas context')
  }

  // Apply blur filter
  if (blur > 0) {
    ctx.filter = `blur(${blur}px)`
  }

  // Apply opacity
  ctx.globalAlpha = opacity

  // Draw base background
  if (base instanceof THREE.Color) {
    ctx.fillStyle = `#${base.getHexString()}`
    ctx.fillRect(0, 0, EFFECT_SIZE, EFFECT_SIZE)
  } else {
    // Draw texture to canvas
    const img = base.image
    if (img) {
      ctx.drawImage(img, 0, 0, EFFECT_SIZE, EFFECT_SIZE)
    }
  }

  // Reset filter and alpha for effects
  ctx.filter = 'none'
  ctx.globalAlpha = 1

  // Apply effects
  if (effects.vignette.enabled) {
    applyVignette(
      ctx,
      EFFECT_SIZE,
      EFFECT_SIZE,
      effects.vignette.amount,
      effects.vignette.softness
    )
  }

  if (effects.grain.enabled) {
    applyGrain(ctx, EFFECT_SIZE, EFFECT_SIZE, effects.grain.amount, effects.grain.scale)
  }

  // Create texture from composited canvas
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
