import * as THREE from 'three'

/**
 * UV transformation for texture mapping
 * Controls how textures are scaled, positioned, and rotated on surfaces
 */
export interface UVTransform {
  /** Horizontal scale (1.0 = normal, >1 = repeat, <1 = zoom) */
  scaleX: number
  
  /** Vertical scale (1.0 = normal, >1 = repeat, <1 = zoom) */
  scaleY: number
  
  /** Horizontal offset (0-1 range) */
  offsetX: number
  
  /** Vertical offset (0-1 range) */
  offsetY: number
  
  /** Rotation in radians (0-2π) */
  rotation: number
}

/**
 * Texture preset definition (immutable data)
 * Defines a complete PBR texture set with all required maps
 */
export interface TexturePreset {
  /** Unique identifier (kebab-case) */
  id: string
  
  /** Internal name */
  name: string
  
  /** Display name for UI */
  displayName: string
  
  /** Base path to texture directory (or 'blob://' for custom presets) */
  basePath: string
  
  /** Flag indicating user-uploaded custom preset */
  isCustom?: boolean
  
  /** Texture map file names (or blob URLs for custom presets) */
  maps: {
    /** Base color/albedo map (required) */
    color: string
    
    /** Normal map for surface detail (required, use NormalGL for Three.js) */
    normal: string
    
    /** Roughness map for glossiness variation (required) */
    roughness: string
    
    /** Metalness map for metal vs non-metal areas (optional - not all materials are metallic) */
    metalness: string | null
    
    /** Ambient occlusion map for depth/shadows (optional) */
    ao: string | null
    
    /** Displacement map for geometric height detail (optional) */
    displacement: string | null
  }
}

/**
 * Active texture configuration for a surface (mutable state)
 * Tracks user's texture choices and customizations
 */
export interface SurfaceTextureState {
  /** Current texture preset ID (null = solid color mode) */
  presetId: string | null
  
  /** Tint color that multiplies with texture color (white = no tint) */
  tintColor: string
  
  /** Whether displacement map is enabled (for performance) */
  displacementEnabled: boolean
  
  /** Displacement map strength/scale (0.01 = subtle, 0.2 = dramatic) */
  displacementScale: number
  
  /** UV transformation controls */
  uvTransform: UVTransform
}

/**
 * Loaded Three.js texture resources (runtime, not serializable)
 * Holds actual texture objects ready for material application
 */
export interface LoadedTextures {
  /** Loaded color texture */
  color: THREE.Texture | null
  
  /** Loaded normal texture */
  normal: THREE.Texture | null
  
  /** Loaded roughness texture */
  roughness: THREE.Texture | null
  
  /** Loaded metalness texture */
  metalness: THREE.Texture | null
  
  /** Loaded ambient occlusion texture */
  ao: THREE.Texture | null
  
  /** Loaded displacement texture */
  displacement: THREE.Texture | null
}

/**
 * Texture loading state
 * Tracks async texture loading progress and errors
 */
export interface TextureLoadingState {
  /** Whether textures are currently loading */
  isLoading: boolean
  
  /** Error message if loading failed */
  error: string | null
  
  /** Load progress (0-1) */
  progress: number
}

/**
 * Stored representation of custom preset in IndexedDB
 * Contains blob data for persistence across sessions
 */
export interface StoredCustomPreset {
  /** Unique identifier */
  id: string
  
  /** Internal name */
  name: string
  
  /** Display name for UI */
  displayName: string
  
  /** Creation timestamp */
  timestamp: number
  
  /** Blob files for each texture map */
  files: {
    color: Blob
    normal: Blob
    roughness: Blob
    metalness: Blob | null // Optional - not all materials are metallic
    ao: Blob | null
    displacement: Blob | null
  }
}
