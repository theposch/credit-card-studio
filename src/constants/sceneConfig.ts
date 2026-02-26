/**
 * Scene Configuration Constants
 *
 * Centralized constants for 3D scene configuration including
 * camera controls, grid, and rendering parameters.
 */

/**
 * Camera Control Configuration
 */
export const CAMERA_CONTROLS = {
  /** Damping factor for smooth camera movement (0 = instant, 1 = very slow) */
  DAMPING_FACTOR: 0.05,
  
  /** Minimum camera distance from target (Three.js units) */
  MIN_DISTANCE: 5,
  
  /** Maximum camera distance from target (Three.js units) */
  MAX_DISTANCE: 50,
  
  /** Maximum polar angle (prevents camera going below ground) */
  MAX_POLAR_ANGLE: Math.PI / 2,
} as const

/** Y-coordinate of the visual floor used for the ground grid */
export const SCENE_FLOOR_Y = -3

/**
 * Ground Grid Configuration
 */
export const GROUND_GRID = {
  /** World-space size of the grid (units × units) */
  SIZE: 20,
  /** Number of grid cell divisions per axis */
  DIVISIONS: 20,
  /** Color of the center axis lines */
  CENTER_COLOR: '#555555',
  /** Color of the grid cell lines */
  CELL_COLOR: '#333333',
} as const

/**
 * Renderer Configuration
 */
export const RENDERER = {
  /** Adaptive pixel ratio: [min, max] */
  DPR: [1, 2] as [number, number],
  
  /** Minimum performance quality (0.5 = 50% quality) */
  MIN_PERFORMANCE: 0.5,
  
  /** Tone mapping exposure */
  TONE_MAPPING_EXPOSURE: 1.2,
} as const
