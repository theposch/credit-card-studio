import type { TextureMapType } from './textureLoader'

/**
 * Texture slot with candidates and selection
 */
export interface TextureSlot {
  /** All files that could work for this slot */
  candidates: File[]
  /** Currently selected file (auto-suggested) */
  selected: File | null
  /** Whether this slot is required */
  required: boolean
}

/**
 * Complete mapping suggestion for all texture slots
 */
export interface TextureMappingSuggestion {
  color: TextureSlot
  normal: TextureSlot
  roughness: TextureSlot
  metalness: TextureSlot
  ao: TextureSlot
  displacement: TextureSlot
}

/**
 * User's final texture mapping
 */
export interface TextureMapping {
  color: File | null
  normal: File | null
  roughness: File | null
  metalness: File | null
  ao: File | null
  displacement: File | null
}

/**
 * Validation result for mapping
 */
export interface MappingValidationResult {
  valid: boolean
  errors: string[]
}

/**
 * Preview image detection threshold (files smaller than this might be previews)
 */
const PREVIEW_SIZE_THRESHOLD = 200 * 1024 // 200KB

/**
 * Detect all possible texture types for a file with scoring
 * Returns array of [type, score] pairs sorted by confidence
 */
function detectTextureTypes(filename: string, fileSize: number): Array<[TextureMapType, number]> {
  const lower = filename.toLowerCase()
  const results: Array<[TextureMapType, number]> = []
  
  // Penalize small files (likely previews)
  const sizePenalty = fileSize < PREVIEW_SIZE_THRESHOLD ? -10 : 0
  
  // Color map patterns (specific first, generic last)
  if (lower.match(/_(color|basecolor|albedo|diffuse)\./)) {
    results.push(['color', 100 + sizePenalty])
  } else if (lower.includes('color') || lower.includes('basecolor') || 
             lower.includes('albedo') || lower.includes('diffuse')) {
    results.push(['color', 50 + sizePenalty])
  }
  
  // Normal map patterns
  if (lower.match(/_(normal|nrm|normalgl|normaldx)\./)) {
    results.push(['normal', 100 + sizePenalty])
  } else if (lower.includes('normal') || lower.includes('nrm')) {
    results.push(['normal', 50 + sizePenalty])
  }
  
  // Roughness map patterns
  if (lower.match(/_(roughness|rough)\./)) {
    results.push(['roughness', 100 + sizePenalty])
  } else if (lower.includes('roughness') || lower.includes('rough')) {
    results.push(['roughness', 50 + sizePenalty])
  }
  
  // Metalness map patterns (most specific first)
  if (lower.match(/_(metalness|metallic)\./)) {
    results.push(['metalness', 100 + sizePenalty])
  } else if (lower.includes('metalness') || lower.includes('metallic')) {
    results.push(['metalness', 80 + sizePenalty])
  } else if (lower.includes('metal')) {
    // Generic "metal" in name - low confidence, likely material name
    results.push(['metalness', 20 + sizePenalty])
  }
  
  // AO map patterns
  if (lower.match(/_(ao|ambientocclusion|occlusion)\./)) {
    results.push(['ao', 100 + sizePenalty])
  } else if (lower.includes('ao') || lower.includes('ambientocclusion') || 
             lower.includes('occlusion')) {
    results.push(['ao', 50 + sizePenalty])
  }
  
  // Displacement map patterns
  if (lower.match(/_(displacement|height|disp)\./)) {
    results.push(['displacement', 100 + sizePenalty])
  } else if (lower.includes('displacement') || lower.includes('height') || 
             lower.includes('disp')) {
    results.push(['displacement', 50 + sizePenalty])
  }
  
  return results.sort((a, b) => b[1] - a[1])
}

/**
 * Suggest texture mappings from uploaded files
 * Returns all candidates for each slot with auto-selected best match
 */
export function suggestTextureMappings(files: File[]): TextureMappingSuggestion {
  // Group files by texture type with scores
  const candidatesByType: Record<TextureMapType, Array<[File, number]>> = {
    color: [],
    normal: [],
    roughness: [],
    metalness: [],
    ao: [],
    displacement: [],
  }
  
  for (const file of files) {
    const types = detectTextureTypes(file.name, file.size)
    for (const [type, score] of types) {
      candidatesByType[type].push([file, score])
    }
  }
  
  // Sort candidates by score and create slots
  const createSlot = (type: TextureMapType, required: boolean): TextureSlot => {
    const sorted = candidatesByType[type]
      .sort((a, b) => b[1] - a[1])
      .map(([file]) => file)
    
    return {
      candidates: sorted,
      selected: sorted[0] || null,
      required,
    }
  }
  
  return {
    color: createSlot('color', true),
    normal: createSlot('normal', true),
    roughness: createSlot('roughness', true),
    metalness: createSlot('metalness', false), // Optional - not all materials are metallic
    ao: createSlot('ao', false),
    displacement: createSlot('displacement', false),
  }
}

/**
 * Validate that required texture slots are filled
 * 
 * Required: Color, Normal, Roughness
 * Optional: Metalness (non-metallic materials), AO, Displacement
 */
export function validateMapping(mapping: TextureMapping): MappingValidationResult {
  const errors: string[] = []
  
  if (!mapping.color) errors.push('Color map is required')
  if (!mapping.normal) errors.push('Normal map is required')
  if (!mapping.roughness) errors.push('Roughness map is required')
  // Note: metalness is optional (not all materials are metallic: wood, fabric, plastic, etc.)
  
  return {
    valid: errors.length === 0,
    errors,
  }
}
