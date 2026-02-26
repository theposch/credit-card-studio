/**
 * Validate hex color string
 * @param hex - Hex color string to validate
 * @returns true if valid hex color
 */
export function isValidHex(hex: string): boolean {
  return /^#?[0-9A-Fa-f]{6}$/.test(hex)
}
