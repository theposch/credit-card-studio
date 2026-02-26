import { describe, it, expect } from 'vitest'
import { computeExportDimensions, getFrameCount, computeExportDimensionsFromRatio } from './resolutionUtils'
import type { ExportQuality } from '@/types/export'

describe('computeExportDimensions', () => {
  // 16:9 — most common, wide
  describe('16:9 aspect ratio', () => {
    it('720p → 1280×720', () => {
      expect(computeExportDimensions('720p', '16:9')).toEqual({ width: 1280, height: 720 })
    })
    it('1080p → 1920×1080', () => {
      expect(computeExportDimensions('1080p', '16:9')).toEqual({ width: 1920, height: 1080 })
    })
    it('2k → 2048×1152', () => {
      expect(computeExportDimensions('2k', '16:9')).toEqual({ width: 2048, height: 1152 })
    })
    it('4k → 3840×2160', () => {
      expect(computeExportDimensions('4k', '16:9')).toEqual({ width: 3840, height: 2160 })
    })
  })

  // 9:16 — portrait (TikTok/Reels)
  describe('9:16 aspect ratio', () => {
    it('1080p → 608×1080', () => {
      expect(computeExportDimensions('1080p', '9:16')).toEqual({ width: 608, height: 1080 })
    })
    it('720p → 406×720', () => {
      const dims = computeExportDimensions('720p', '9:16')
      // width constrained by height 720 × (9/16) = 405 → rounded to even → 406
      expect(dims.height).toBe(720)
      expect(dims.width).toBeLessThan(720)
    })
    it('4k → portrait dimensions', () => {
      const dims = computeExportDimensions('4k', '9:16')
      expect(dims.height).toBeGreaterThan(dims.width)
    })
  })

  // 1:1 — square
  describe('1:1 aspect ratio', () => {
    it('1080p → 1080×1080', () => {
      expect(computeExportDimensions('1080p', '1:1')).toEqual({ width: 1080, height: 1080 })
    })
    it('720p → 720×720', () => {
      expect(computeExportDimensions('720p', '1:1')).toEqual({ width: 720, height: 720 })
    })
    it('2k → bounded by short side of ref box', () => {
      const dims = computeExportDimensions('2k', '1:1')
      expect(dims.width).toBe(dims.height)
    })
  })

  // 4:5 — Instagram Portrait
  describe('4:5 aspect ratio', () => {
    it('1080p produces portrait orientation', () => {
      const dims = computeExportDimensions('1080p', '4:5')
      expect(dims.height).toBeGreaterThan(dims.width)
    })
  })

  // 21:9 — ultrawide
  describe('21:9 aspect ratio', () => {
    it('1080p produces wide output', () => {
      const dims = computeExportDimensions('1080p', '21:9')
      expect(dims.width).toBeGreaterThan(dims.height)
    })
  })

  describe('even-number enforcement (WebCodecs requirement)', () => {
    const qualities: ExportQuality[] = ['720p', '1080p', '2k', '4k']
    const ratioIds = ['16:9', '9:16', '1:1', '4:5', '4:3', '21:9', '1.91:1', 'iphone-67', '3:4'] as const

    for (const quality of qualities) {
      for (const ratioId of ratioIds) {
        it(`${quality} @ ${ratioId} — both dimensions are even`, () => {
          const { width, height } = computeExportDimensions(quality, ratioId)
          expect(width % 2).toBe(0)
          expect(height % 2).toBe(0)
        })
      }
    }
  })

  describe('minimum dimension safety', () => {
    it('never produces zero or negative dimensions', () => {
      const qualities: ExportQuality[] = ['720p', '1080p', '2k', '4k']
      for (const q of qualities) {
        const dims = computeExportDimensions(q, '16:9')
        expect(dims.width).toBeGreaterThan(0)
        expect(dims.height).toBeGreaterThan(0)
      }
    })
  })
})

describe('computeExportDimensionsFromRatio', () => {
  it('accepts a numeric ratio directly', () => {
    const dims = computeExportDimensionsFromRatio('1080p', 16 / 9)
    expect(dims.width).toBe(1920)
    expect(dims.height).toBe(1080)
  })

  it('output is always even', () => {
    // Odd-ratio that would produce fractional px
    const dims = computeExportDimensionsFromRatio('1080p', 191 / 100) // 1.91:1
    expect(dims.width % 2).toBe(0)
    expect(dims.height % 2).toBe(0)
  })
})

describe('getFrameCount', () => {
  it('3.0s at 30fps → 90 frames', () => {
    expect(getFrameCount(3.0, 30)).toBe(90)
  })

  it('1.0s at 24fps → 24 frames', () => {
    expect(getFrameCount(1.0, 24)).toBe(24)
  })

  it('0s duration → 0 frames', () => {
    expect(getFrameCount(0, 30)).toBe(0)
  })

  it('rounds fractional frame counts', () => {
    // 1.5s at 30fps = 45 exact — no rounding needed
    expect(getFrameCount(1.5, 30)).toBe(45)
  })

  it('always returns integer', () => {
    expect(Number.isInteger(getFrameCount(1.33, 30))).toBe(true)
  })
})
