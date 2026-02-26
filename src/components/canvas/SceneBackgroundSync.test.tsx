import { describe, it, expect, beforeEach, vi, beforeAll } from 'vitest'
import * as THREE from 'three'
import { useSceneStore } from '@/stores'
import { DEFAULT_SCENE_BACKGROUND } from '@/types/environment'

// Mock canvas 2D context for jsdom environment
function createMockCanvasContext(): CanvasRenderingContext2D {
  const mockGradient = {
    addColorStop: vi.fn(),
  }
  return {
    createLinearGradient: vi.fn(() => mockGradient),
    createRadialGradient: vi.fn(() => mockGradient),
    fillRect: vi.fn(),
    set fillStyle(_v: string | CanvasGradient | CanvasPattern) {},
  } as unknown as CanvasRenderingContext2D
}

const originalCreateElement = document.createElement.bind(document)

beforeAll(() => {
  vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
    const el = originalCreateElement(tag)
    if (tag === 'canvas') {
      const canvasEl = el as HTMLCanvasElement
      canvasEl.getContext = vi.fn(() => createMockCanvasContext()) as unknown as typeof canvasEl.getContext
    }
    return el
  })
})

// Import after mocks are set up
const { createGradientTexture } = await import('@/lib/canvas/gradientTexture')

describe('createGradientTexture', () => {
  it('should create a CanvasTexture for linear-gradient', () => {
    const stops = [
      { color: '#ff0000', position: 0 },
      { color: '#0000ff', position: 1 },
    ]
    const texture = createGradientTexture('linear-gradient', stops, 180)
    expect(texture).toBeInstanceOf(THREE.CanvasTexture)
    texture.dispose()
  })

  it('should create a CanvasTexture for radial-gradient', () => {
    const stops = [
      { color: '#ffffff', position: 0 },
      { color: '#000000', position: 1 },
    ]
    const texture = createGradientTexture('radial-gradient', stops, 0)
    expect(texture).toBeInstanceOf(THREE.CanvasTexture)
    texture.dispose()
  })

  it('should handle multiple gradient stops', () => {
    const stops = [
      { color: '#ff0000', position: 0 },
      { color: '#00ff00', position: 0.5 },
      { color: '#0000ff', position: 1 },
    ]
    const texture = createGradientTexture('linear-gradient', stops, 90)
    expect(texture).toBeInstanceOf(THREE.CanvasTexture)
    texture.dispose()
  })
})

describe('SceneBackgroundSync store integration', () => {
  beforeEach(() => {
    useSceneStore.getState().reset()
  })

  it('should have backgroundVisible false by default', () => {
    expect(useSceneStore.getState().environment.backgroundVisible).toBe(false)
  })

  it('should have default background settings', () => {
    expect(useSceneStore.getState().background).toEqual(DEFAULT_SCENE_BACKGROUND)
  })

  it('should update background mode for sync', () => {
    useSceneStore.getState().setBackgroundMode('linear-gradient')
    expect(useSceneStore.getState().background.mode).toBe('linear-gradient')
  })
})
