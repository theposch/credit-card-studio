import { describe, it, expect } from 'vitest'
import { easingFunctions, cubicBezier } from './easing'
import type { EasingType } from '@/types/animation'

const ALL_EASINGS: EasingType[] = [
  'linear',
  'easeIn',
  'easeOut',
  'easeInOut',
  'easeInQuad',
  'easeOutQuad',
  'easeInOutQuad',
  'easeInCubic',
  'easeOutCubic',
  'easeInOutCubic',
]

describe('easing functions', () => {
  describe('boundary values', () => {
    it.each(ALL_EASINGS)('%s: f(0) === 0', (name) => {
      const fn = easingFunctions[name]
      expect(fn(0)).toBeCloseTo(0, 5)
    })

    it.each(ALL_EASINGS)('%s: f(1) === 1', (name) => {
      const fn = easingFunctions[name]
      expect(fn(1)).toBeCloseTo(1, 5)
    })
  })

  describe('monotonicity', () => {
    it.each(ALL_EASINGS)('%s: output increases as input increases', (name) => {
      const fn = easingFunctions[name]
      const steps = 20
      let prev = fn(0)
      for (let i = 1; i <= steps; i++) {
        const t = i / steps
        const current = fn(t)
        expect(current).toBeGreaterThanOrEqual(prev - 1e-10)
        prev = current
      }
    })
  })

  describe('midpoint sanity', () => {
    it('linear: f(0.5) === 0.5', () => {
      expect(easingFunctions.linear(0.5)).toBeCloseTo(0.5, 5)
    })

    it('easeInOut: f(0.5) === 0.5 (symmetric curve)', () => {
      expect(easingFunctions.easeInOut(0.5)).toBeCloseTo(0.5, 2)
    })

    it('easeIn: f(0.5) < 0.5 (starts slow)', () => {
      expect(easingFunctions.easeIn(0.5)).toBeLessThan(0.5)
    })

    it('easeOut: f(0.5) > 0.5 (ends slow)', () => {
      expect(easingFunctions.easeOut(0.5)).toBeGreaterThan(0.5)
    })
  })

  describe('cubicBezier factory', () => {
    it('returns a function', () => {
      const fn = cubicBezier(0, 0, 1, 1)
      expect(typeof fn).toBe('function')
    })

    it('linear bezier: f(t) ≈ t for all t', () => {
      const fn = cubicBezier(0, 0, 1, 1)
      for (let i = 0; i <= 10; i++) {
        const t = i / 10
        expect(fn(t)).toBeCloseTo(t, 3)
      }
    })
  })

  describe('all easing types have functions', () => {
    it('easingFunctions has an entry for every EasingType', () => {
      for (const name of ALL_EASINGS) {
        expect(easingFunctions[name]).toBeDefined()
        expect(typeof easingFunctions[name]).toBe('function')
      }
    })
  })
})
