/**
 * Snapshot Interpolation
 *
 * Lerps between two ViewportSnapshots in spherical coordinates.
 * The input `t` should already be eased (0..1).
 *
 * All modes (idle, playing, scrubbing) use camera-orbit interpolation:
 * the camera moves around the target and card stays at origin.
 *
 * orbitAzimuth uses shortest-path angle interpolation — prevents
 * full 360° spins. For full rotations, split into multiple blocks.
 *
 * Pure math, no dependencies.
 */

import type { ViewportSnapshot } from '@/types/animation'
import type { AnimationPresetBlock } from '@/constants/animationPresets'

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/**
 * Shortest-path angle interpolation. Ensures rotation takes the shorter
 * arc (e.g., 350° to 10° goes through 360° not backwards through 180°).
 */
export function lerpAngle(a: number, b: number, t: number): number {
  const delta = ((b - a) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI
  return a + delta * t
}

function lerpTuple3(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
}

const DEFAULT_POSITION: [number, number, number] = [0, 0, 0]

function addTuple3(
  a: [number, number, number],
  delta: [number, number, number]
): [number, number, number] {
  return [a[0] + delta[0], a[1] + delta[1], a[2] + delta[2]]
}

function subtractTuple3(
  a: [number, number, number],
  b: [number, number, number]
): [number, number, number] {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

const POLAR_MIN = 0.01
const POLAR_MAX = Math.PI - 0.01

function clampPolar(value: number): number {
  return Math.min(POLAR_MAX, Math.max(POLAR_MIN, value))
}

function rebaseSnapshot(
  snapshot: ViewportSnapshot,
  origin: ViewportSnapshot,
  anchor: ViewportSnapshot
): ViewportSnapshot {
  const posA = snapshot.cardPosition ?? DEFAULT_POSITION
  const posOrigin = origin.cardPosition ?? DEFAULT_POSITION
  const posAnchor = anchor.cardPosition ?? DEFAULT_POSITION

  return {
    orbitDistance: snapshot.orbitDistance + (anchor.orbitDistance - origin.orbitDistance),
    orbitAzimuth: snapshot.orbitAzimuth + (anchor.orbitAzimuth - origin.orbitAzimuth),
    orbitPolar: clampPolar(
      snapshot.orbitPolar + (anchor.orbitPolar - origin.orbitPolar)
    ),
    orbitTarget: addTuple3(
      snapshot.orbitTarget,
      subtractTuple3(anchor.orbitTarget, origin.orbitTarget)
    ),
    cameraFov: snapshot.cameraFov + (anchor.cameraFov - origin.cameraFov),
    cardRotation: addTuple3(
      snapshot.cardRotation,
      subtractTuple3(anchor.cardRotation, origin.cardRotation)
    ),
    cardPosition: addTuple3(posA, subtractTuple3(posAnchor, posOrigin)),
  }
}

/**
 * Rebase preset blocks so they chain smoothly from `anchor`.
 *
 * Computes the delta between the preset's original first startSnapshot
 * and the anchor, then applies that offset to every snapshot in the preset.
 * This preserves the relative motion (arc, zoom, tilt) while shifting
 * the whole preset to start from the current viewport state.
 */
export function rebasePresetBlocks(
  blocks: AnimationPresetBlock[],
  anchor: ViewportSnapshot
): AnimationPresetBlock[] {
  if (blocks.length === 0) return []

  const first = blocks[0]
  if (!first) return []
  const origin = first.startSnapshot

  return blocks.map((block) => ({
    duration: block.duration,
    easing: block.easing,
    startSnapshot: rebaseSnapshot(block.startSnapshot, origin, anchor),
    endSnapshot: rebaseSnapshot(block.endSnapshot, origin, anchor),
  }))
}

export function interpolateSnapshots(
  a: ViewportSnapshot,
  b: ViewportSnapshot,
  t: number
): ViewportSnapshot {
  return {
    orbitDistance: lerp(a.orbitDistance, b.orbitDistance, t),
    orbitAzimuth: lerpAngle(a.orbitAzimuth, b.orbitAzimuth, t),
    orbitPolar: lerp(a.orbitPolar, b.orbitPolar, t),
    orbitTarget: lerpTuple3(a.orbitTarget, b.orbitTarget, t),
    cameraFov: lerp(a.cameraFov, b.cameraFov, t),
    cardRotation: lerpTuple3(a.cardRotation, b.cardRotation, t),
    cardPosition: lerpTuple3(
      a.cardPosition ?? DEFAULT_POSITION,
      b.cardPosition ?? DEFAULT_POSITION,
      t,
    ),
  }
}
