/**
 * Animation System Type Definitions
 *
 * Core types for the block-based animation system.
 * Pure TypeScript — no React, no Three.js, no DOM dependencies.
 */

/**
 * Easing function types for block interpolation
 */
export type EasingType =
  | 'linear'
  | 'easeIn'
  | 'easeOut'
  | 'easeInOut'
  | 'easeInQuad'
  | 'easeOutQuad'
  | 'easeInOutQuad'
  | 'easeInCubic'
  | 'easeOutCubic'
  | 'easeInOutCubic'

/**
 * Animation mode determines UI behavior
 */
export type AnimationMode = 'idle' | 'playing' | 'scrubbing'

/**
 * Snapshot of the viewport state at a given moment.
 * Uses spherical coordinates (OrbitControls convention) for smooth arc interpolation.
 * Captures everything needed to restore a camera pose + card orientation.
 */
export interface ViewportSnapshot {
  /** Spherical distance from orbit target to camera */
  orbitDistance: number
  /** Horizontal orbit angle in radians (azimuth / theta) */
  orbitAzimuth: number
  /** Vertical orbit angle in radians (polar / phi). 0 = top, PI/2 = equator, PI = bottom */
  orbitPolar: number
  /** Look-at point for the orbit camera */
  orbitTarget: [number, number, number]
  /** Camera field of view in degrees */
  cameraFov: number
  /** Card group Euler rotation in radians [x, y, z] */
  cardRotation: [number, number, number]
  /** Card group world position [x, y, z]. Optional for backward compat (defaults to [0,0,0]). */
  cardPosition?: [number, number, number]
}

/**
 * A block in the animation timeline, encapsulating a start and end pose.
 * Easing controls the interpolation curve over the entire block duration.
 * Blocks are non-contiguous — gaps between blocks hold at the previous endSnapshot.
 */
export interface AnimationBlock {
  id: string
  startTime: number         // seconds
  endTime: number           // seconds
  startSnapshot: ViewportSnapshot
  endSnapshot: ViewportSnapshot
  easing: EasingType
}

/**
 * Which endpoint of a block is currently selected for editing.
 * Drives the commit-on-deselect snapshot capture workflow.
 */
export type BlockEndpoint = 'start' | 'end'
