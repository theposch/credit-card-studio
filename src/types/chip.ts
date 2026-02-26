/**
 * EMV Chip Types
 */

/**
 * Available chip color options
 */
export type ChipColor = 'gold' | 'silver' | 'black'

/**
 * Chip color to HEX mapping
 */
export const CHIP_COLORS: Record<ChipColor, string> = {
  gold: '#d4af37',    // Metallic gold
  silver: '#c0c0c0',  // Metallic silver
  black: '#1a1a1a',   // Matte black
}
