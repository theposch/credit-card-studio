import type { TextureMapType } from './textureLoader'

/**
 * Validation result with errors and warnings
 */
export interface ValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
}

/**
 * Grouped texture files by map type
 * 
 * Required: color, normal, roughness
 * Optional: metalness (non-metallic materials), ao, displacement
 */
export interface TextureFileGroup {
  color: File
  normal: File
  roughness: File
  metalness: File | null // Optional - not all materials are metallic
  ao: File | null
  displacement: File | null
}

/**
 * Size above which a performance advisory warning is shown.
 * There is no hard file-size limit.
 */
const WARNING_SIZE = 8 * 1024 * 1024

/**
 * Supported file formats
 */
const SUPPORTED_FORMATS = ['.png', '.jpg', '.jpeg', '.exr']

/**
 * Validate file format
 * Checks if file extension is in supported list
 */
export function validateFileFormat(file: File): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  const extension = file.name.toLowerCase().match(/\.[^.]+$/)?.[0] || ''

  if (!SUPPORTED_FORMATS.includes(extension)) {
    errors.push(
      `Unsupported file format: ${extension}. Supported: ${SUPPORTED_FORMATS.join(', ')}`
    )
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Validate file size
 * No hard cap — warns when file is large for performance reasons.
 */
export function validateFileSize(file: File): ValidationResult {
  const warnings: string[] = []

  if (file.size > WARNING_SIZE) {
    warnings.push('File size is large (> 8MB). Consider using smaller textures for better performance.')
  }

  return {
    valid: true,
    errors: [],
    warnings,
  }
}

/**
 * Detect texture map type from filename
 * Uses naming convention patterns
 */
function detectTextureType(filename: string): TextureMapType | null {
  const lower = filename.toLowerCase()

  // Color map patterns
  if (lower.includes('color') || lower.includes('basecolor') || 
      lower.includes('albedo') || lower.includes('diffuse')) {
    return 'color'
  }

  // Normal map patterns
  if (lower.includes('normal') || lower.includes('nrm')) {
    return 'normal'
  }

  // Roughness map patterns
  if (lower.includes('roughness') || lower.includes('rough')) {
    return 'roughness'
  }

  // Metalness map patterns
  if (lower.includes('metalness') || lower.includes('metallic') || 
      lower.includes('metal')) {
    return 'metalness'
  }

  // AO map patterns
  if (lower.includes('ao') || lower.includes('ambientocclusion') || 
      lower.includes('occlusion')) {
    return 'ao'
  }

  // Displacement map patterns
  if (lower.includes('displacement') || lower.includes('height') || 
      lower.includes('disp')) {
    return 'displacement'
  }

  return null
}

/**
 * Parse and group texture files by type
 * Returns null if required maps (Color, Normal, Roughness) are missing
 * 
 * Note: Metalness is optional (not all materials are metallic)
 */
export function parseTextureFiles(files: File[]): TextureFileGroup | null {
  const filesByType: Partial<Record<TextureMapType, File>> = {}

  // Categorize files by detected type
  for (const file of files) {
    const type = detectTextureType(file.name)
    if (type) {
      // Use first occurrence of each type
      if (!filesByType[type]) {
        filesByType[type] = file
      }
    }
  }

  // Check for required maps (Color, Normal, Roughness)
  // Note: metalness is optional - not all materials are metallic (wood, fabric, plastic, etc.)
  if (!filesByType.color || !filesByType.normal || !filesByType.roughness) {
    return null
  }

  return {
    color: filesByType.color,
    normal: filesByType.normal,
    roughness: filesByType.roughness,
    metalness: filesByType.metalness || null, // Optional
    ao: filesByType.ao || null,
    displacement: filesByType.displacement || null,
  }
}
