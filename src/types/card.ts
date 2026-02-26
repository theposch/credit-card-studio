/**
 * Credit Card Type Definitions
 * Types for card orientation and dimensions
 */

export type CardOrientation = 'horizontal' | 'vertical'

export interface CardDimensions {
  width: number
  height: number
  thickness: number
  cornerRadius: number
}
