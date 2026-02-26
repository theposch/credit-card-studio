import type { TexturePreset, StoredCustomPreset } from '@/types/texture'
import type { TextureFileGroup } from './textureValidation'

/**
 * Result of creating a custom preset
 * Contains preset definition, stored data, and blob URLs
 */
export interface TextureBundleResult {
  /** TexturePreset for use in materialStore */
  preset: TexturePreset
  
  /** StoredCustomPreset for IndexedDB */
  storedPreset: StoredCustomPreset
  
  /** Blob URLs for immediate texture loading */
  blobURLs: Record<string, string>
}

/**
 * Sanitize a string for use in IDs and filenames
 * Converts to lowercase kebab-case, removes special characters
 */
function sanitizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Create blob URLs from texture file group
 * Returns map of texture type to blob URL
 */
function createBlobURLs(files: TextureFileGroup): Record<string, string> {
  const urls: Record<string, string> = {}

  urls.color = URL.createObjectURL(files.color)
  urls.normal = URL.createObjectURL(files.normal)
  urls.roughness = URL.createObjectURL(files.roughness)

  if (files.metalness) {
    urls.metalness = URL.createObjectURL(files.metalness)
  }

  if (files.ao) {
    urls.ao = URL.createObjectURL(files.ao)
  }

  if (files.displacement) {
    urls.displacement = URL.createObjectURL(files.displacement)
  }

  return urls
}

/**
 * Create a custom preset from uploaded texture files
 * Generates unique ID, creates blob URLs, and prepares storage data
 * 
 * @param files - Validated texture file group
 * @param name - User-provided name for the preset
 * @returns Complete preset data ready for storage and use
 */
export async function createCustomPreset(
  files: TextureFileGroup,
  name: string
): Promise<TextureBundleResult> {
  const timestamp = Date.now()
  const sanitizedName = sanitizeName(name)
  const id = `custom-${timestamp}-${sanitizedName}`

  // Create blob URLs for immediate use
  const blobURLs = createBlobURLs(files)

  // Validate required maps exist (color, normal, roughness)
  if (!blobURLs.color || !blobURLs.normal || !blobURLs.roughness) {
    throw new Error('Failed to create blob URLs for required texture maps')
  }

  // Create TexturePreset
  const preset: TexturePreset = {
    id,
    name: sanitizedName,
    displayName: name,
    basePath: 'blob://',
    isCustom: true,
    maps: {
      color: blobURLs.color,
      normal: blobURLs.normal,
      roughness: blobURLs.roughness,
      metalness: blobURLs.metalness || null,
      ao: blobURLs.ao || null,
      displacement: blobURLs.displacement || null,
    },
  }

  // Create StoredCustomPreset with blobs
  // Convert File objects to plain Blobs for better IndexedDB compatibility
  const storedPreset: StoredCustomPreset = {
    id,
    name: sanitizedName,
    displayName: name,
    timestamp,
    files: {
      color: new Blob([files.color], { type: files.color.type }),
      normal: new Blob([files.normal], { type: files.normal.type }),
      roughness: new Blob([files.roughness], { type: files.roughness.type }),
      metalness: files.metalness ? new Blob([files.metalness], { type: files.metalness.type }) : null,
      ao: files.ao ? new Blob([files.ao], { type: files.ao.type }) : null,
      displacement: files.displacement ? new Blob([files.displacement], { type: files.displacement.type }) : null,
    },
  }

  return {
    preset,
    storedPreset,
    blobURLs,
  }
}

/**
 * Revoke blob URLs to free memory
 * Should be called when custom preset is deleted
 * 
 * @param urls - Record of blob URLs to revoke
 */
export function revokeBlobURLs(urls: Record<string, string>): void {
  Object.values(urls).forEach(url => {
    if (url) {
      try {
        URL.revokeObjectURL(url)
      } catch (e) {
        // Ignore errors (URL may already be revoked)
      }
    }
  })
}
