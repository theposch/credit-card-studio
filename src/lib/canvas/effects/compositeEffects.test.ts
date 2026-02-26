import { describe, it, expect, vi, beforeAll } from 'vitest'
import * as THREE from 'three'
import { compositeEffects, applyVignette, applyGrain } from './compositeEffects'
import { DEFAULT_BACKGROUND_EFFECTS } from '@/types/environment'

// Mock canvas context for jsdom
function createMockCanvasContext(): CanvasRenderingContext2D {
  const mockGradient = {
    addColorStop: vi.fn(),
  }
  const mockImageData = {
    data: new Uint8ClampedArray(1024 * 1024 * 4),
  }
  return {
    createRadialGradient: vi.fn(() => mockGradient),
    fillRect: vi.fn(),
    getImageData: vi.fn(() => mockImageData),
    putImageData: vi.fn(),
    drawImage: vi.fn(),
    set fillStyle(_v: string | CanvasGradient | CanvasPattern) {},
    set globalCompositeOperation(_v: string) {},
    set filter(_v: string) {},
    set globalAlpha(_v: number) {},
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

describe('applyVignette', () => {
  it('applies vignette without throwing', () => {
    const ctx = createMockCanvasContext()
    expect(() => {
      applyVignette(ctx, 512, 512, 0.5, 0.5)
    }).not.toThrow()
  })

  it('creates radial gradient', () => {
    const ctx = createMockCanvasContext()
    applyVignette(ctx, 512, 512, 0.5, 0.5)
    expect(ctx.createRadialGradient).toHaveBeenCalled()
  })
})

describe('applyGrain', () => {
  it('applies grain without throwing', () => {
    const ctx = createMockCanvasContext()
    expect(() => {
      applyGrain(ctx, 512, 512, 0.2, 2)
    }).not.toThrow()
  })

  it('modifies image data', () => {
    const ctx = createMockCanvasContext()
    applyGrain(ctx, 512, 512, 0.2, 2)
    expect(ctx.getImageData).toHaveBeenCalled()
    expect(ctx.putImageData).toHaveBeenCalled()
  })
})

describe('compositeEffects', () => {
  it('creates CanvasTexture from solid color with no effects', () => {
    const color = new THREE.Color('#ff0000')
    const result = compositeEffects(color, DEFAULT_BACKGROUND_EFFECTS)
    expect(result).toBeInstanceOf(THREE.CanvasTexture)
    result.dispose()
  })

  it('creates CanvasTexture from solid color with vignette', () => {
    const color = new THREE.Color('#ff0000')
    const effects = {
      ...DEFAULT_BACKGROUND_EFFECTS,
      vignette: { enabled: true, amount: 0.5, softness: 0.5 },
    }
    const result = compositeEffects(color, effects)
    expect(result).toBeInstanceOf(THREE.CanvasTexture)
    result.dispose()
  })

  it('creates CanvasTexture from solid color with grain', () => {
    const color = new THREE.Color('#000000')
    const effects = {
      ...DEFAULT_BACKGROUND_EFFECTS,
      grain: { enabled: true, amount: 0.3, scale: 2 },
    }
    const result = compositeEffects(color, effects)
    expect(result).toBeInstanceOf(THREE.CanvasTexture)
    result.dispose()
  })

  it('creates CanvasTexture with both effects enabled', () => {
    const color = new THREE.Color('#ffffff')
    const effects = {
      vignette: { enabled: true, amount: 0.6, softness: 0.4 },
      grain: { enabled: true, amount: 0.2, scale: 3 },
    }
    const result = compositeEffects(color, effects)
    expect(result).toBeInstanceOf(THREE.CanvasTexture)
    result.dispose()
  })

  it('creates CanvasTexture with blur applied', () => {
    const color = new THREE.Color('#ff0000')
    const result = compositeEffects(color, DEFAULT_BACKGROUND_EFFECTS, 5, 1)
    expect(result).toBeInstanceOf(THREE.CanvasTexture)
    result.dispose()
  })

  it('creates CanvasTexture with opacity applied', () => {
    const color = new THREE.Color('#ff0000')
    const result = compositeEffects(color, DEFAULT_BACKGROUND_EFFECTS, 0, 0.5)
    expect(result).toBeInstanceOf(THREE.CanvasTexture)
    result.dispose()
  })

  it('creates CanvasTexture with blur, opacity, and effects', () => {
    const color = new THREE.Color('#ffffff')
    const effects = {
      vignette: { enabled: true, amount: 0.6, softness: 0.4 },
      grain: { enabled: true, amount: 0.2, scale: 3 },
    }
    const result = compositeEffects(color, effects, 3, 0.8)
    expect(result).toBeInstanceOf(THREE.CanvasTexture)
    result.dispose()
  })
})
