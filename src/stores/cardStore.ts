import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type { CardOrientation } from '@/types'

/**
 * Card Store State Interface
 * Manages credit card geometry properties (orientation, thickness)
 */
type Vec3 = [number, number, number]

interface CardState {
  // State
  /** Current card orientation: 'horizontal' (default) or 'vertical' */
  orientation: CardOrientation
  
  /** Card thickness in Three.js units (1 unit = 10mm) */
  thickness: number

  /** Card group position in world space [x, y, z] */
  position: Vec3

  /** Card group Euler rotation in radians [x, y, z] */
  rotation: Vec3
  
  // Actions
  /** Set card orientation (horizontal or vertical) */
  setOrientation: (orientation: CardOrientation) => void
  
  /** Toggle between horizontal and vertical orientation */
  toggleOrientation: () => void
  
  /** Set card thickness (default: 0.025 units = 0.25mm visual) */
  setThickness: (thickness: number) => void

  /** Set card position [x, y, z] */
  setPosition: (pos: Vec3) => void

  /** Set card rotation [x, y, z] in radians */
  setRotation: (rot: Vec3) => void
  
  /** Reset to default values */
  reset: () => void
}

const DEFAULT_ORIENTATION: CardOrientation = 'horizontal'
const DEFAULT_THICKNESS = 0.025 // Optimized from visual testing for realistic appearance
const DEFAULT_POSITION: Vec3 = [0, 0, 0]
const DEFAULT_ROTATION: Vec3 = [0, 0, 0]

/**
 * Card Store
 * 
 * Manages credit card geometry properties:
 * - Orientation (horizontal/vertical)
 * - Thickness (visual optimization)
 * 
 * Usage:
 * ```tsx
 * const { orientation, setOrientation, toggleOrientation } = useCardStore()
 * 
 * // Set orientation
 * setOrientation('vertical')
 * 
 * // Toggle orientation
 * toggleOrientation() // horizontal ↔ vertical
 * ```
 * 
 * @example
 * // Get orientation for geometry calculation
 * const orientation = useCardStore(state => state.orientation)
 * const geometry = createCardGeometry(orientation, thickness)
 */
export const useCardStore = create<CardState>()(
  immer((set) => ({
    // Initial state
    orientation: DEFAULT_ORIENTATION,
    thickness: DEFAULT_THICKNESS,
    position: DEFAULT_POSITION,
    rotation: DEFAULT_ROTATION,
    
    // Actions
    setOrientation: (orientation) =>
      set((state) => {
        state.orientation = orientation
      }),
    
    toggleOrientation: () =>
      set((state) => {
        state.orientation = state.orientation === 'horizontal' ? 'vertical' : 'horizontal'
      }),
    
    setThickness: (thickness) =>
      set((state) => {
        state.thickness = thickness
      }),

    setPosition: (pos) =>
      set((state) => {
        state.position = pos
      }),

    setRotation: (rot) =>
      set((state) => {
        state.rotation = rot
      }),
    
    reset: () =>
      set((state) => {
        state.orientation = DEFAULT_ORIENTATION
        state.thickness = DEFAULT_THICKNESS
        state.position = DEFAULT_POSITION
        state.rotation = DEFAULT_ROTATION
      }),
  }))
)
