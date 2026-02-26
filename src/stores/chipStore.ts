import { create } from 'zustand'
import type { ChipColor } from '@/types/chip'

/**
 * Chip Store State Interface
 * 
 * Manages EMV chip appearance and visibility:
 * - Color selection (gold, silver, black)
 * - Visibility toggle
 */
interface ChipState {
  /** Current chip color */
  color: ChipColor
  
  /** Whether chip is visible on card */
  visible: boolean
  
  /** Set chip color */
  setColor: (color: ChipColor) => void
  
  /** Toggle chip visibility */
  toggleVisible: () => void
  
  /** Reset to default values */
  reset: () => void
}

/**
 * Chip Store
 * 
 * Manages EMV chip state for the credit card.
 * Default: gold color, visible
 */
export const useChipStore = create<ChipState>((set) => ({
  // State
  color: 'gold',
  visible: true,
  
  // Actions
  setColor: (color) => set({ color }),
  
  toggleVisible: () => set((state) => ({ visible: !state.visible })),
  
  reset: () => set({ color: 'gold', visible: true }),
}))
