import * as THREE from 'three'
import type { CardOrientation } from '@/types'
import type { UVTransform } from '@/types/texture'
import { getStripeUVBounds } from '@/constants/magStripeDimensions'
import { CARD_DIMENSIONS } from '@/constants/cardDimensions'

const CANVAS_WIDTH = 1024
const CANVAS_HEIGHT = Math.round(CANVAS_WIDTH / CARD_DIMENSIONS.aspectRatio)

/** Tangent-space "flat" normal: no perturbation (R=128, G=128, B=255) */
const FLAT_NORMAL_CSS = 'rgb(128,128,255)'

/** AO "no occlusion": fully white means no ambient shadowing */
const NO_OCCLUSION_CSS = 'rgb(255,255,255)'

/**
 * Inputs that drive the back-face texture composition.
 * Collected from magStripeStore, materialStore, and cardStore.
 */
export interface MagStripeCompositorInputs {
  stripeVisible: boolean
  stripeColor: string
  stripeRoughness: number
  stripeMetalness: number
  stripeIridescence: number
  stripeIridescenceIOR: number
  stripeIridescenceThicknessRange: [number, number]
  cardBackColor: string
  cardBackRoughness: number
  cardBackMetalness: number
  cardColorTexture: THREE.Texture | null
  cardNormalTexture: THREE.Texture | null
  cardRoughnessTexture: THREE.Texture | null
  cardMetalnessTexture: THREE.Texture | null
  cardAoTexture: THREE.Texture | null
  cardUVTransform: UVTransform
  orientation: CardOrientation
}

/**
 * Persistent canvas + texture set for the back face compositor.
 * Created once via `createMagStripeCanvasSet`, redrawn in-place
 * via `updateMagStripeCanvasSet`, and freed via `disposeMagStripeCanvasSet`.
 */
export interface MagStripeCanvasSet {
  color: { canvas: HTMLCanvasElement; texture: THREE.CanvasTexture }
  normal: { canvas: HTMLCanvasElement; texture: THREE.CanvasTexture }
  roughness: { canvas: HTMLCanvasElement; texture: THREE.CanvasTexture }
  metalness: { canvas: HTMLCanvasElement; texture: THREE.CanvasTexture }
  ao: { canvas: HTMLCanvasElement; texture: THREE.CanvasTexture }
  iridescence: { canvas: HTMLCanvasElement; texture: THREE.CanvasTexture }
  iridescenceThickness: { canvas: HTMLCanvasElement; texture: THREE.CanvasTexture }
}

function makeCanvasTexturePair(
  width: number,
  height: number,
  srgb: boolean,
): { canvas: HTMLCanvasElement; texture: THREE.CanvasTexture } {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const texture = new THREE.CanvasTexture(canvas)
  if (srgb) {
    texture.colorSpace = THREE.SRGBColorSpace
  }
  return { canvas, texture }
}

export function createMagStripeCanvasSet(): MagStripeCanvasSet {
  return {
    color: makeCanvasTexturePair(CANVAS_WIDTH, CANVAS_HEIGHT, true),
    normal: makeCanvasTexturePair(CANVAS_WIDTH, CANVAS_HEIGHT, false),
    roughness: makeCanvasTexturePair(CANVAS_WIDTH, CANVAS_HEIGHT, false),
    metalness: makeCanvasTexturePair(CANVAS_WIDTH, CANVAS_HEIGHT, false),
    ao: makeCanvasTexturePair(CANVAS_WIDTH, CANVAS_HEIGHT, false),
    iridescence: makeCanvasTexturePair(CANVAS_WIDTH, CANVAS_HEIGHT, false),
    iridescenceThickness: makeCanvasTexturePair(CANVAS_WIDTH, CANVAS_HEIGHT, false),
  }
}

export function disposeMagStripeCanvasSet(set: MagStripeCanvasSet): void {
  for (const entry of Object.values(set)) {
    entry.texture.dispose()
  }
}

/**
 * Convert a UV-space rectangle to canvas pixel coordinates.
 *
 * Canvas with flipY=true (default CanvasTexture):
 *   canvasY = 0  -> UV v=1
 *   canvasY = H  -> UV v=0
 *
 * So: canvasY = (1 - v) * canvasHeight
 */
function uvToCanvas(
  uMin: number,
  uMax: number,
  vMin: number,
  vMax: number,
  cw: number,
  ch: number,
): { x: number; y: number; w: number; h: number } {
  const x = uMin * cw
  const y = (1 - vMax) * ch
  const w = (uMax - uMin) * cw
  const h = (vMax - vMin) * ch
  return { x, y, w, h }
}

function isDrawable(
  img: unknown,
): img is HTMLImageElement | HTMLCanvasElement | ImageBitmap {
  return (
    img instanceof HTMLImageElement ||
    img instanceof HTMLCanvasElement ||
    img instanceof ImageBitmap
  )
}

function isIdentityTransform(t: UVTransform): boolean {
  return t.scaleX === 1 && t.scaleY === 1 && t.offsetX === 0 && t.offsetY === 0 && t.rotation === 0
}

function getImageDimensions(img: HTMLImageElement | HTMLCanvasElement | ImageBitmap): { w: number; h: number } {
  if (img instanceof HTMLImageElement) {
    return { w: img.naturalWidth || img.width, h: img.naturalHeight || img.height }
  }
  return { w: img.width, h: img.height }
}

/**
 * Draw a loaded Three.js texture onto a canvas, respecting UV transforms
 * (scale/repeat, offset, rotation). Uses createPattern + setTransform for
 * efficient hardware-accelerated tiling.
 *
 * Falls back to solid fill if the texture's image is not drawable.
 */
function drawTextureOrFill(
  ctx: CanvasRenderingContext2D,
  texture: THREE.Texture | null,
  fallbackColor: string,
  uvTransform?: UVTransform,
): void {
  const { width: cw, height: ch } = ctx.canvas

  if (!texture?.image || !isDrawable(texture.image)) {
    ctx.fillStyle = fallbackColor
    ctx.fillRect(0, 0, cw, ch)
    return
  }

  if (!uvTransform || isIdentityTransform(uvTransform)) {
    ctx.drawImage(texture.image, 0, 0, cw, ch)
    return
  }

  const { scaleX: repeatX, scaleY: repeatY, offsetX, offsetY, rotation } = uvTransform
  const { w: imgW, h: imgH } = getImageDimensions(texture.image)

  if (!imgW || !imgH) {
    ctx.drawImage(texture.image, 0, 0, cw, ch)
    return
  }

  const pattern = ctx.createPattern(texture.image, 'repeat')
  if (!pattern) {
    ctx.drawImage(texture.image, 0, 0, cw, ch)
    return
  }

  ctx.save()

  if (rotation !== 0) {
    ctx.translate(cw / 2, ch / 2)
    ctx.rotate(-rotation)
    ctx.translate(-cw / 2, -ch / 2)
  }

  const sx = cw / (repeatX * imgW)
  const sy = ch / (repeatY * imgH)
  const ox = -offsetX * cw / repeatX
  const oy = offsetY * ch / repeatY

  const matrix = new DOMMatrix()
  matrix.translateSelf(ox, oy)
  matrix.scaleSelf(sx, sy)
  pattern.setTransform(matrix)

  ctx.fillStyle = pattern
  ctx.fillRect(0, 0, cw, ch)
  ctx.restore()
}

function fillGrayscale(ctx: CanvasRenderingContext2D, value: number): void {
  const v = Math.round(Math.max(0, Math.min(1, value)) * 255)
  ctx.fillStyle = `rgb(${v},${v},${v})`
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
}

function fillGrayscaleRect(
  ctx: CanvasRenderingContext2D,
  rect: { x: number; y: number; w: number; h: number },
  value: number,
): void {
  const v = Math.round(Math.max(0, Math.min(1, value)) * 255)
  ctx.fillStyle = `rgb(${v},${v},${v})`
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h)
}

function getCtx(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Failed to get 2D context from compositor canvas')
  return ctx
}

/**
 * Redraw all canvases in the set based on the current inputs, then mark
 * textures as needing GPU upload. This does NOT create new textures --
 * the same CanvasTexture objects are reused across calls, avoiding
 * GPU reallocation during slider drags.
 */
export function updateMagStripeCanvasSet(
  set: MagStripeCanvasSet,
  inputs: MagStripeCompositorInputs,
): void {
  const bounds = getStripeUVBounds(inputs.orientation)
  const cw = CANVAS_WIDTH
  const ch = CANVAS_HEIGHT
  const stripeRect = uvToCanvas(bounds.uMin, bounds.uMax, bounds.vMin, bounds.vMax, cw, ch)
  const uv = inputs.cardUVTransform

  // --- Color map ---
  const colorCtx = getCtx(set.color.canvas)
  drawTextureOrFill(colorCtx, inputs.cardColorTexture, inputs.cardBackColor, uv)
  if (inputs.stripeVisible) {
    colorCtx.fillStyle = inputs.stripeColor
    colorCtx.fillRect(stripeRect.x, stripeRect.y, stripeRect.w, stripeRect.h)
  }
  set.color.texture.needsUpdate = true

  // --- Normal map ---
  // Card region gets the texture's normal map; stripe region gets a flat
  // tangent-space normal so the texture's surface detail does not bleed through.
  const normalCtx = getCtx(set.normal.canvas)
  drawTextureOrFill(normalCtx, inputs.cardNormalTexture, FLAT_NORMAL_CSS, uv)
  if (inputs.stripeVisible) {
    normalCtx.fillStyle = FLAT_NORMAL_CSS
    normalCtx.fillRect(stripeRect.x, stripeRect.y, stripeRect.w, stripeRect.h)
  }
  set.normal.texture.needsUpdate = true

  // --- Roughness map ---
  const roughCtx = getCtx(set.roughness.canvas)
  if (inputs.cardRoughnessTexture?.image) {
    drawTextureOrFill(roughCtx, inputs.cardRoughnessTexture, '', uv)
  } else {
    fillGrayscale(roughCtx, inputs.cardBackRoughness)
  }
  if (inputs.stripeVisible) {
    fillGrayscaleRect(roughCtx, stripeRect, inputs.stripeRoughness)
  }
  set.roughness.texture.needsUpdate = true

  // --- Metalness map ---
  const metalCtx = getCtx(set.metalness.canvas)
  if (inputs.cardMetalnessTexture?.image) {
    drawTextureOrFill(metalCtx, inputs.cardMetalnessTexture, '', uv)
  } else {
    fillGrayscale(metalCtx, inputs.cardBackMetalness)
  }
  if (inputs.stripeVisible) {
    fillGrayscaleRect(metalCtx, stripeRect, inputs.stripeMetalness)
  }
  set.metalness.texture.needsUpdate = true

  // --- AO map ---
  // Card region gets the texture's AO; stripe region gets white (no occlusion).
  const aoCtx = getCtx(set.ao.canvas)
  drawTextureOrFill(aoCtx, inputs.cardAoTexture, NO_OCCLUSION_CSS, uv)
  if (inputs.stripeVisible) {
    aoCtx.fillStyle = NO_OCCLUSION_CSS
    aoCtx.fillRect(stripeRect.x, stripeRect.y, stripeRect.w, stripeRect.h)
  }
  set.ao.texture.needsUpdate = true

  // --- Iridescence map (0 outside stripe, stripe value inside) ---
  const iriCtx = getCtx(set.iridescence.canvas)
  fillGrayscale(iriCtx, 0)
  if (inputs.stripeVisible) {
    fillGrayscaleRect(iriCtx, stripeRect, inputs.stripeIridescence)
  }
  set.iridescence.texture.needsUpdate = true

  // --- Iridescence thickness map ---
  const iriThickCtx = getCtx(set.iridescenceThickness.canvas)
  fillGrayscale(iriThickCtx, 0)
  if (inputs.stripeVisible) {
    fillGrayscaleRect(iriThickCtx, stripeRect, 1.0)
  }
  set.iridescenceThickness.texture.needsUpdate = true
}

/**
 * Apply the compositor's textures to the back face material.
 *
 * IMPORTANT: Call applyTexturesToMaterial() on the material BEFORE this
 * function so that tint color is already set. This function overrides
 * the maps that need per-pixel stripe compositing: color, normal,
 * roughness, metalness, AO, and iridescence.
 */
export function applyCompositorToMaterial(
  material: THREE.MeshPhysicalMaterial,
  set: MagStripeCanvasSet,
  inputs: MagStripeCompositorInputs,
): void {
  material.map = set.color.texture
  material.normalMap = set.normal.texture
  material.normalScale.set(1, 1)
  material.roughnessMap = set.roughness.texture
  material.metalnessMap = set.metalness.texture
  material.aoMap = set.ao.texture
  material.aoMapIntensity = 1.0

  // Displacement doesn't need per-pixel compositing -- null it when the
  // stripe is visible since displacement through the stripe looks wrong.
  if (inputs.stripeVisible) {
    material.displacementMap = null
  }

  if (inputs.stripeVisible && inputs.stripeIridescence > 0) {
    material.iridescence = 1.0
    material.iridescenceMap = set.iridescence.texture
    material.iridescenceIOR = inputs.stripeIridescenceIOR
    material.iridescenceThicknessRange = inputs.stripeIridescenceThicknessRange
    material.iridescenceThicknessMap = set.iridescenceThickness.texture
  } else {
    material.iridescence = 0
    material.iridescenceMap = null
    material.iridescenceThicknessMap = null
  }

  material.needsUpdate = true
}
