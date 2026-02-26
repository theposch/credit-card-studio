import { describe, it, expect } from 'vitest'
import { interpolateSnapshots, lerpAngle, rebasePresetBlocks } from './interpolate'
import type { ViewportSnapshot } from '@/types/animation'
import type { AnimationPresetBlock } from '@/constants/animationPresets'

// Camera on Z-axis looking at origin, distance 12
const snapshotA: ViewportSnapshot = {
  orbitDistance: 12,
  orbitAzimuth: 0, // facing along +Z
  orbitPolar: Math.PI / 2, // equator
  orbitTarget: [0, 0, 0],
  cameraFov: 45,
  cardRotation: [0, 0, 0],
}

// Camera on X-axis looking at origin, distance 12
const snapshotB: ViewportSnapshot = {
  orbitDistance: 12,
  orbitAzimuth: Math.PI / 2, // 90 degrees right
  orbitPolar: Math.PI / 2, // equator
  orbitTarget: [0, 0, 0],
  cameraFov: 60,
  cardRotation: [Math.PI, Math.PI / 2, 0],
}

describe('interpolateSnapshots', () => {
  it('t=0 returns snapshot A exactly', () => {
    const result = interpolateSnapshots(snapshotA, snapshotB, 0)
    expect(result.orbitDistance).toBe(snapshotA.orbitDistance)
    expect(result.orbitAzimuth).toBe(snapshotA.orbitAzimuth)
    expect(result.orbitPolar).toBe(snapshotA.orbitPolar)
    expect(result.orbitTarget).toEqual(snapshotA.orbitTarget)
    expect(result.cameraFov).toBe(snapshotA.cameraFov)
    expect(result.cardRotation).toEqual(snapshotA.cardRotation)
  })

  it('t=1 returns snapshot B exactly', () => {
    const result = interpolateSnapshots(snapshotA, snapshotB, 1)
    expect(result.orbitDistance).toBe(snapshotB.orbitDistance)
    expect(result.orbitAzimuth).toBe(snapshotB.orbitAzimuth)
    expect(result.orbitPolar).toBe(snapshotB.orbitPolar)
    expect(result.orbitTarget).toEqual(snapshotB.orbitTarget)
    expect(result.cameraFov).toBe(snapshotB.cameraFov)
    expect(result.cardRotation).toEqual(snapshotB.cardRotation)
  })

  it('t=0.5 with same distance → orbitDistance stays constant (fixes zoom bug)', () => {
    const result = interpolateSnapshots(snapshotA, snapshotB, 0.5)
    expect(result.orbitDistance).toBe(12)
  })

  it('t=0.5 midpoint values are correct for all fields', () => {
    const result = interpolateSnapshots(snapshotA, snapshotB, 0.5)

    expect(result.orbitDistance).toBe(12)
    expect(result.orbitAzimuth).toBeCloseTo(Math.PI / 4, 5)
    expect(result.orbitPolar).toBeCloseTo(Math.PI / 2, 5)
    expect(result.orbitTarget[0]).toBeCloseTo(0, 5)
    expect(result.orbitTarget[1]).toBeCloseTo(0, 5)
    expect(result.orbitTarget[2]).toBeCloseTo(0, 5)
    expect(result.cameraFov).toBeCloseTo(52.5, 5)
    expect(result.cardRotation[0]).toBeCloseTo(Math.PI / 2, 5)
    expect(result.cardRotation[1]).toBeCloseTo(Math.PI / 4, 5)
    expect(result.cardRotation[2]).toBeCloseTo(0, 5)
  })

  it('returns a new object (not reference to inputs)', () => {
    const result = interpolateSnapshots(snapshotA, snapshotB, 0.5)
    expect(result).not.toBe(snapshotA)
    expect(result).not.toBe(snapshotB)
    expect(result.orbitTarget).not.toBe(snapshotA.orbitTarget)
    expect(result.orbitTarget).not.toBe(snapshotB.orbitTarget)
    expect(result.cardRotation).not.toBe(snapshotA.cardRotation)
    expect(result.cardRotation).not.toBe(snapshotB.cardRotation)
  })

  it('identical snapshots return equal values at any t', () => {
    const result = interpolateSnapshots(snapshotA, snapshotA, 0.73)
    expect(result.orbitDistance).toBe(snapshotA.orbitDistance)
    expect(result.orbitAzimuth).toBe(snapshotA.orbitAzimuth)
    expect(result.orbitPolar).toBe(snapshotA.orbitPolar)
    expect(result.orbitTarget).toEqual(snapshotA.orbitTarget)
    expect(result.cameraFov).toBe(snapshotA.cameraFov)
    expect(result.cardRotation).toEqual(snapshotA.cardRotation)
  })

  // --- cardPosition interpolation ---

  it('lerps cardPosition when both snapshots have it', () => {
    const a: ViewportSnapshot = { ...snapshotA, cardPosition: [0, 0, 0] }
    const b: ViewportSnapshot = { ...snapshotB, cardPosition: [10, 6, -4] }
    const result = interpolateSnapshots(a, b, 0.5)
    expect(result.cardPosition).toEqual([5, 3, -2])
  })

  it('defaults to [0,0,0] when cardPosition is missing on both sides', () => {
    const result = interpolateSnapshots(snapshotA, snapshotB, 0.5)
    expect(result.cardPosition).toEqual([0, 0, 0])
  })

  it('defaults missing cardPosition on snapshot A to [0,0,0]', () => {
    const b: ViewportSnapshot = { ...snapshotB, cardPosition: [6, 4, 2] }
    const result = interpolateSnapshots(snapshotA, b, 1)
    expect(result.cardPosition).toEqual([6, 4, 2])
  })

  it('defaults missing cardPosition on snapshot B to [0,0,0]', () => {
    const a: ViewportSnapshot = { ...snapshotA, cardPosition: [6, 4, 2] }
    const result = interpolateSnapshots(a, snapshotB, 0)
    expect(result.cardPosition).toEqual([6, 4, 2])
  })

  it('angle wrapping: azimuth crossing 2*PI boundary takes shortest path', () => {
    // 350° to 10° should go through 360° (forward ~20°), not backward (~340°)
    const deg350 = (350 * Math.PI) / 180
    const deg10 = (10 * Math.PI) / 180
    const snapshotNearZero: ViewportSnapshot = {
      ...snapshotA,
      orbitAzimuth: deg350,
    }
    const snapshotPastZero: ViewportSnapshot = {
      ...snapshotA,
      orbitAzimuth: deg10,
    }
    const result = interpolateSnapshots(snapshotNearZero, snapshotPastZero, 0.5)
    // Midpoint should be ~0° (or 360°), i.e. 2*PI
    expect(result.orbitAzimuth).toBeCloseTo(2 * Math.PI, 2)
  })
})

describe('lerpAngle', () => {
  it('350° to 10° interpolates through 360° (shortest path)', () => {
    const deg350 = (350 * Math.PI) / 180
    const deg10 = (10 * Math.PI) / 180
    const mid = lerpAngle(deg350, deg10, 0.5)
    expect(mid).toBeCloseTo(2 * Math.PI, 2)
  })

  it('simple case: 0 to PI/2 at t=0.5 gives PI/4', () => {
    const result = lerpAngle(0, Math.PI / 2, 0.5)
    expect(result).toBeCloseTo(Math.PI / 4, 10)
  })
})

// ---------------------------------------------------------------------------
// rebasePresetBlocks
// ---------------------------------------------------------------------------

describe('rebasePresetBlocks', () => {
  const FRONT: ViewportSnapshot = {
    orbitDistance: 12,
    orbitAzimuth: 0,
    orbitPolar: Math.PI / 2,
    orbitTarget: [0, 0, 0],
    cameraFov: 45,
    cardRotation: [0, 0, 0],
    cardPosition: [0, 0, 0],
  }

  function snap(overrides: Partial<ViewportSnapshot>): ViewportSnapshot {
    return { ...FRONT, ...overrides }
  }

  it('returns identical blocks when anchor matches preset origin', () => {
    const blocks: AnimationPresetBlock[] = [
      {
        duration: 2,
        startSnapshot: snap({ orbitAzimuth: 0 }),
        endSnapshot: snap({ orbitAzimuth: Math.PI }),
        easing: 'easeInOut',
      },
    ]
    const result = rebasePresetBlocks(blocks, snap({ orbitAzimuth: 0 }))
    expect(result[0]?.startSnapshot.orbitAzimuth).toBeCloseTo(0)
    expect(result[0]?.endSnapshot.orbitAzimuth).toBeCloseTo(Math.PI)
  })

  it('shifts azimuth by the delta between anchor and preset origin', () => {
    const blocks: AnimationPresetBlock[] = [
      {
        duration: 2,
        startSnapshot: snap({ orbitAzimuth: 0 }),
        endSnapshot: snap({ orbitAzimuth: Math.PI }),
        easing: 'easeInOut',
      },
    ]
    const anchor = snap({ orbitAzimuth: Math.PI / 4 })
    const result = rebasePresetBlocks(blocks, anchor)
    expect(result[0]?.startSnapshot.orbitAzimuth).toBeCloseTo(Math.PI / 4)
    expect(result[0]?.endSnapshot.orbitAzimuth).toBeCloseTo(Math.PI + Math.PI / 4)
  })

  it('shifts orbitDistance by the delta', () => {
    const blocks: AnimationPresetBlock[] = [
      {
        duration: 2,
        startSnapshot: snap({ orbitDistance: 12 }),
        endSnapshot: snap({ orbitDistance: 8 }),
        easing: 'linear',
      },
    ]
    const anchor = snap({ orbitDistance: 15 })
    const result = rebasePresetBlocks(blocks, anchor)
    expect(result[0]?.startSnapshot.orbitDistance).toBeCloseTo(15)
    expect(result[0]?.endSnapshot.orbitDistance).toBeCloseTo(11)
  })

  it('shifts cameraFov by the delta', () => {
    const blocks: AnimationPresetBlock[] = [
      {
        duration: 1,
        startSnapshot: snap({ cameraFov: 45 }),
        endSnapshot: snap({ cameraFov: 30 }),
        easing: 'linear',
      },
    ]
    const anchor = snap({ cameraFov: 60 })
    const result = rebasePresetBlocks(blocks, anchor)
    expect(result[0]?.startSnapshot.cameraFov).toBeCloseTo(60)
    expect(result[0]?.endSnapshot.cameraFov).toBeCloseTo(45)
  })

  it('shifts tuple properties (cardRotation, cardPosition, orbitTarget)', () => {
    const blocks: AnimationPresetBlock[] = [
      {
        duration: 1,
        startSnapshot: snap({ cardRotation: [0, 0, 0], cardPosition: [0, 0, 0] }),
        endSnapshot: snap({ cardRotation: [0, Math.PI, 0], cardPosition: [0, 1, 0] }),
        easing: 'linear',
      },
    ]
    const anchor = snap({
      cardRotation: [0.1, 0.2, 0.3],
      cardPosition: [1, 2, 3],
    })
    const result = rebasePresetBlocks(blocks, anchor)
    expect(result[0]?.startSnapshot.cardRotation).toEqual([0.1, 0.2, 0.3])
    expect(result[0]?.endSnapshot.cardRotation[1]).toBeCloseTo(Math.PI + 0.2)
    expect(result[0]?.startSnapshot.cardPosition).toEqual([1, 2, 3])
    expect(result[0]?.endSnapshot.cardPosition).toEqual([1, 3, 3])
  })

  it('rebases multi-block presets consistently', () => {
    const blocks: AnimationPresetBlock[] = [
      {
        duration: 2,
        startSnapshot: snap({ orbitAzimuth: 0 }),
        endSnapshot: snap({ orbitAzimuth: Math.PI }),
        easing: 'easeInOut',
      },
      {
        duration: 2,
        startSnapshot: snap({ orbitAzimuth: Math.PI }),
        endSnapshot: snap({ orbitAzimuth: Math.PI * 2 }),
        easing: 'easeInOut',
      },
    ]
    const anchor = snap({ orbitAzimuth: 1 })
    const result = rebasePresetBlocks(blocks, anchor)
    expect(result[0]?.startSnapshot.orbitAzimuth).toBeCloseTo(1)
    expect(result[0]?.endSnapshot.orbitAzimuth).toBeCloseTo(Math.PI + 1)
    expect(result[1]?.startSnapshot.orbitAzimuth).toBeCloseTo(Math.PI + 1)
    expect(result[1]?.endSnapshot.orbitAzimuth).toBeCloseTo(Math.PI * 2 + 1)
  })

  it('preserves duration and easing unchanged', () => {
    const blocks: AnimationPresetBlock[] = [
      {
        duration: 3.5,
        startSnapshot: snap({}),
        endSnapshot: snap({ orbitAzimuth: 1 }),
        easing: 'easeOutCubic',
      },
    ]
    const result = rebasePresetBlocks(blocks, snap({ orbitAzimuth: 2 }))
    expect(result[0]?.duration).toBe(3.5)
    expect(result[0]?.easing).toBe('easeOutCubic')
  })

  it('clamps orbitPolar to [0.01, PI-0.01] after rebasing', () => {
    const blocks: AnimationPresetBlock[] = [
      {
        duration: 1,
        startSnapshot: snap({ orbitPolar: Math.PI / 2 }),
        endSnapshot: snap({ orbitPolar: 0.3 }),
        easing: 'linear',
      },
    ]
    const anchor = snap({ orbitPolar: 0.1 })
    const result = rebasePresetBlocks(blocks, anchor)
    expect(result[0]?.endSnapshot.orbitPolar).toBeGreaterThanOrEqual(0.01)
    expect(result[0]?.endSnapshot.orbitPolar).toBeLessThanOrEqual(Math.PI - 0.01)
  })

  it('returns empty array for empty input', () => {
    expect(rebasePresetBlocks([], FRONT)).toEqual([])
  })
})
