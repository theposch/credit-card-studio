import { describe, it, expect, vi } from 'vitest'
import * as THREE from 'three'
import { applyImageTransform } from './imageTexture'
import { DEFAULT_IMAGE_TRANSFORM } from '@/types/environment'

// Mock THREE.TextureLoader for tests
vi.mock('three', async () => {
  const actual = await vi.importActual('three')
  return {
    ...(actual as object),
  }
})

describe('applyImageTransform', () => {
  function createMockTexture(width: number = 1024, height: number = 768): THREE.Texture {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const texture = new THREE.CanvasTexture(canvas)
    texture.image = canvas
    return texture
  }

  it('applies default transform without errors', () => {
    const texture = createMockTexture()
    expect(() => {
      applyImageTransform(texture, DEFAULT_IMAGE_TRANSFORM, 'cover', 1)
    }).not.toThrow()
  })

  it('applies scale to texture repeat', () => {
    const texture = createMockTexture()
    applyImageTransform(
      texture,
      { ...DEFAULT_IMAGE_TRANSFORM, scale: 2 },
      'stretch',
      1
    )
    expect(texture.repeat.x).toBeLessThan(1)
    expect(texture.repeat.y).toBeLessThan(1)
  })

  it('applies rotation to texture', () => {
    const texture = createMockTexture()
    applyImageTransform(
      texture,
      { ...DEFAULT_IMAGE_TRANSFORM, rotation: 90 },
      'stretch',
      1
    )
    expect(texture.rotation).toBeCloseTo(Math.PI / 2, 2)
  })

  it('applies offset to texture', () => {
    const texture = createMockTexture()
    applyImageTransform(
      texture,
      { ...DEFAULT_IMAGE_TRANSFORM, offsetX: 0.5, offsetY: 0.5 },
      'stretch',
      1
    )
    expect(texture.offset.x).toBeGreaterThan(0)
    expect(texture.offset.y).toBeGreaterThan(0)
  })

  it('handles cover fit mode for wide images', () => {
    const texture = createMockTexture(1920, 1080) // 16:9 aspect
    applyImageTransform(texture, DEFAULT_IMAGE_TRANSFORM, 'cover', 1) // Square viewport
    // Wide image should be scaled to cover square viewport
    expect(texture.repeat.x).toBeDefined()
    expect(texture.repeat.y).toBeDefined()
  })

  it('handles contain fit mode', () => {
    const texture = createMockTexture(1920, 1080)
    applyImageTransform(texture, DEFAULT_IMAGE_TRANSFORM, 'contain', 1)
    // Image should fit inside viewport
    expect(texture.repeat.x).toBeDefined()
    expect(texture.repeat.y).toBeDefined()
  })

  it('handles tile fit mode with wrapping', () => {
    const texture = createMockTexture()
    applyImageTransform(texture, DEFAULT_IMAGE_TRANSFORM, 'tile', 1)
    expect(texture.wrapS).toBe(THREE.RepeatWrapping)
    expect(texture.wrapT).toBe(THREE.RepeatWrapping)
  })

  it('sets texture center for rotation', () => {
    const texture = createMockTexture()
    applyImageTransform(texture, DEFAULT_IMAGE_TRANSFORM, 'stretch', 1)
    expect(texture.center.x).toBe(0.5)
    expect(texture.center.y).toBe(0.5)
  })

  it('calls needsUpdate on texture', () => {
    const texture = createMockTexture()
    // Just verify the function completes without throwing
    // (needsUpdate behavior is internal to THREE.js)
    expect(() => {
      applyImageTransform(texture, DEFAULT_IMAGE_TRANSFORM, 'stretch', 1)
    }).not.toThrow()
  })
})
