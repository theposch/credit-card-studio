/**
 * Easing Functions
 *
 * Pure (t: number) => number functions built on cubic-bezier evaluation.
 * The cubicBezier factory is exported for future custom curve support.
 *
 * No dependencies — pure math only.
 */

import type { EasingType } from '@/types/animation'

export type EasingFn = (t: number) => number

/**
 * CSS-style cubic-bezier evaluator.
 *
 * Given control points (x1, y1, x2, y2), returns a function that maps
 * input t ∈ [0, 1] to output y ∈ [0, 1] along the bezier curve.
 *
 * Uses Newton-Raphson iteration to solve for the parametric t that
 * corresponds to the input x, then evaluates y at that parameter.
 */
export function cubicBezier(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): EasingFn {
  return (t: number): number => {
    if (t <= 0) return 0
    if (t >= 1) return 1

    // Solve for parametric parameter `s` where bezierX(s) = t
    let s = t
    for (let i = 0; i < 8; i++) {
      const x = sampleBezier(s, x1, x2) - t
      if (Math.abs(x) < 1e-6) break
      const dx = sampleBezierDerivative(s, x1, x2)
      if (Math.abs(dx) < 1e-6) break
      s -= x / dx
    }

    return sampleBezier(s, y1, y2)
  }
}

function sampleBezier(t: number, p1: number, p2: number): number {
  return ((1 - 3 * p2 + 3 * p1) * t + (3 * p2 - 6 * p1)) * t * t + 3 * p1 * t
}

function sampleBezierDerivative(t: number, p1: number, p2: number): number {
  return (3 * (1 - 3 * p2 + 3 * p1) * t + 2 * (3 * p2 - 6 * p1)) * t + 3 * p1
}

/**
 * Named easing presets mapped to cubic-bezier control points.
 */
export const easingFunctions: Record<EasingType, EasingFn> = {
  linear:         cubicBezier(0, 0, 1, 1),
  easeIn:         cubicBezier(0.42, 0, 1, 1),
  easeOut:        cubicBezier(0, 0, 0.58, 1),
  easeInOut:      cubicBezier(0.42, 0, 0.58, 1),
  easeInQuad:     cubicBezier(0.55, 0.085, 0.68, 0.53),
  easeOutQuad:    cubicBezier(0.25, 0.46, 0.45, 0.94),
  easeInOutQuad:  cubicBezier(0.455, 0.03, 0.515, 0.955),
  easeInCubic:    cubicBezier(0.55, 0.055, 0.675, 0.19),
  easeOutCubic:   cubicBezier(0.215, 0.61, 0.355, 1),
  easeInOutCubic: cubicBezier(0.645, 0.045, 0.355, 1),
}
