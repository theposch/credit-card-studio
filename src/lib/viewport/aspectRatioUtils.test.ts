import { describe, it, expect } from 'vitest'
import { ASPECT_RATIO_PRESETS, PRESET_GROUPS } from '@/constants/aspectRatios'
import {
  getPresetById,
  getAspectRatioCssValue,
  getAspectRatioRatio,
  computeLetterboxSize,
} from './aspectRatioUtils'

describe('PRESET_GROUPS coverage', () => {
  it('every ASPECT_RATIO_PRESETS id appears in at least one PRESET_GROUPS group', () => {
    const allGroupedIds = PRESET_GROUPS.flatMap((g) => g.presets)
    for (const preset of ASPECT_RATIO_PRESETS) {
      expect(
        allGroupedIds.includes(preset.id),
        `Preset "${preset.id}" is missing from PRESET_GROUPS — it will not appear in the picker`
      ).toBe(true)
    }
  })
})

describe('getPresetById', () => {
  it('returns the correct preset for 16:9', () => {
    const preset = getPresetById('16:9')
    expect(preset.id).toBe('16:9')
    expect(preset.label).toBe('Screen 16:9')
    expect(preset.cssValue).toBe('16/9')
    expect(preset.w).toBe(16)
    expect(preset.h).toBe(9)
  })

  it('returns the correct preset for 9:16', () => {
    const preset = getPresetById('9:16')
    expect(preset.id).toBe('9:16')
    expect(preset.label).toBe('TikTok / Reels / Story')
    expect(preset.cssValue).toBe('9/16')
    expect(preset.w).toBe(9)
    expect(preset.h).toBe(16)
  })

  it('returns the correct preset for 21:9', () => {
    const preset = getPresetById('21:9')
    expect(preset.id).toBe('21:9')
    expect(preset.label).toBe('Ultrawide 21:9')
    expect(preset.cssValue).toBe('21/9')
    expect(preset.w).toBe(21)
    expect(preset.h).toBe(9)
  })

  it('returns the correct preset for 4:5', () => {
    const preset = getPresetById('4:5')
    expect(preset.id).toBe('4:5')
    expect(preset.label).toBe('Instagram Portrait 4:5')
    expect(preset.cssValue).toBe('4/5')
    expect(preset.w).toBe(4)
    expect(preset.h).toBe(5)
  })

  it('returns the correct preset for 1.91:1', () => {
    const preset = getPresetById('1.91:1')
    expect(preset.id).toBe('1.91:1')
    expect(preset.label).toBe('Facebook / LinkedIn')
    expect(preset.cssValue).toBe('191/100')
    expect(preset.w).toBe(191)
    expect(preset.h).toBe(100)
  })

  it('returns the correct preset for iphone-67', () => {
    const preset = getPresetById('iphone-67')
    expect(preset.id).toBe('iphone-67')
    expect(preset.label).toBe('iPhone 6.7"')
    expect(preset.cssValue).toBe('9/19.5')
    expect(preset.w).toBe(9)
    expect(preset.h).toBe(19.5)
  })

  it('returns the correct preset for 3:4', () => {
    const preset = getPresetById('3:4')
    expect(preset.id).toBe('3:4')
    expect(preset.label).toBe('iPad Portrait 3:4')
    expect(preset.cssValue).toBe('3/4')
    expect(preset.w).toBe(3)
    expect(preset.h).toBe(4)
  })

  it('returns the correct preset for ipad-11', () => {
    const preset = getPresetById('ipad-11')
    expect(preset.id).toBe('ipad-11')
    expect(preset.label).toBe('iPad Pro 11"')
    expect(preset.cssValue).toBe('139/199')
    expect(preset.w).toBe(139)
    expect(preset.h).toBe(199)
  })

  it('returns the correct preset for 1:1', () => {
    const preset = getPresetById('1:1')
    expect(preset.id).toBe('1:1')
    expect(preset.label).toBe('Square')
    expect(preset.cssValue).toBe('1/1')
    expect(preset.w).toBe(1)
    expect(preset.h).toBe(1)
  })

  it('returns the correct preset for 4:3', () => {
    const preset = getPresetById('4:3')
    expect(preset.id).toBe('4:3')
    expect(preset.label).toBe('Screen 4:3')
    expect(preset.cssValue).toBe('4/3')
    expect(preset.w).toBe(4)
    expect(preset.h).toBe(3)
  })
})

describe('getAspectRatioCssValue', () => {
  it('returns "16/9" for 16:9', () => {
    expect(getAspectRatioCssValue('16:9')).toBe('16/9')
  })

  it('returns "9/16" for 9:16', () => {
    expect(getAspectRatioCssValue('9:16')).toBe('9/16')
  })

  it('returns "1/1" for 1:1', () => {
    expect(getAspectRatioCssValue('1:1')).toBe('1/1')
  })

  it('returns "4/3" for 4:3', () => {
    expect(getAspectRatioCssValue('4:3')).toBe('4/3')
  })
})

describe('getAspectRatioRatio', () => {
  it('returns 16/9 for 16:9', () => {
    expect(getAspectRatioRatio('16:9')).toBeCloseTo(16 / 9)
  })

  it('returns 9/16 for 9:16', () => {
    expect(getAspectRatioRatio('9:16')).toBeCloseTo(9 / 16)
  })

  it('returns 1 for 1:1', () => {
    expect(getAspectRatioRatio('1:1')).toBe(1)
  })

  it('returns 4/3 for 4:3', () => {
    expect(getAspectRatioRatio('4:3')).toBeCloseTo(4 / 3)
  })
})

describe('computeLetterboxSize', () => {
  const R_16_9 = 16 / 9
  const R_9_16 = 9 / 16
  const R_1_1 = 1
  const R_4_3 = 4 / 3

  describe('16:9 ratio', () => {
    it('letterboxes when container is squarer than ratio', () => {
      // 800×800 container: width fills, height constrained
      const { width, height } = computeLetterboxSize(800, 800, R_16_9)
      expect(width).toBe(800)
      expect(height).toBe(450) // 800 * 9/16
    })

    it('pillarboxes when container is wider than ratio', () => {
      // 1200×600 container: 2.0 > 1.78 → height fills, width inset
      const { width, height } = computeLetterboxSize(1200, 600, R_16_9)
      expect(height).toBe(600)
      expect(width).toBe(1067) // 600 * 16/9 rounded
    })

    it('fills exactly when container matches ratio', () => {
      const { width, height } = computeLetterboxSize(1600, 900, R_16_9)
      expect(width).toBe(1600)
      expect(height).toBe(900)
    })
  })

  describe('9:16 ratio (portrait)', () => {
    it('pillarboxes in a landscape container', () => {
      // 1200×800 is much wider than 9:16 → height fills, width inset
      const { width, height } = computeLetterboxSize(1200, 800, R_9_16)
      expect(height).toBe(800)
      expect(width).toBe(450) // 800 * 9/16
    })
  })

  describe('1:1 ratio', () => {
    it('uses height in a wider container', () => {
      const { width, height } = computeLetterboxSize(1200, 800, R_1_1)
      expect(width).toBe(800)
      expect(height).toBe(800)
    })

    it('uses width in a taller container', () => {
      const { width, height } = computeLetterboxSize(600, 900, R_1_1)
      expect(width).toBe(600)
      expect(height).toBe(600)
    })
  })

  describe('4:3 ratio', () => {
    it('pillarboxes in a 16:9 container', () => {
      // 1600×900 — wider than 4:3 → height fills
      const { width, height } = computeLetterboxSize(1600, 900, R_4_3)
      expect(height).toBe(900)
      expect(width).toBe(1200) // 900 * 4/3
    })
  })

  describe('edge cases', () => {
    it('returns zero for zero-width container', () => {
      expect(computeLetterboxSize(0, 800, R_16_9)).toEqual({ width: 0, height: 0 })
    })

    it('returns zero for zero-height container', () => {
      expect(computeLetterboxSize(1200, 0, R_16_9)).toEqual({ width: 0, height: 0 })
    })
  })
})
