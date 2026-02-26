import * as THREE from 'three'
import type { ImageFitMode, ImageTransform } from '@/types/environment'

/**
 * Load an image from a URL and create a THREE.Texture
 * @param url - Image URL (data URL or file path)
 * @returns Promise that resolves to a THREE.Texture
 */
export function loadImageTexture(url: string): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    const loader = new THREE.TextureLoader()
    loader.load(
      url,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace
        resolve(texture)
      },
      undefined,
      (error) => {
        const message = error instanceof Error ? error.message : 'Unknown error'
        reject(new Error(`Failed to load image: ${message}`))
      }
    )
  })
}

/**
 * Apply transform settings to a texture (scale, offset, rotation)
 * @param texture - The THREE.Texture to modify
 * @param transform - Transform settings
 * @param fitMode - How the image should fit in the viewport
 * @param aspectRatio - Viewport aspect ratio (width/height)
 */
export function applyImageTransform(
  texture: THREE.Texture,
  transform: ImageTransform,
  fitMode: ImageFitMode,
  aspectRatio: number = 1
): void {
  const { scale, offsetX, offsetY, rotation } = transform

  // Calculate repeat/offset based on fit mode
  let repeatX = 1
  let repeatY = 1
  let centerOffsetX = 0
  let centerOffsetY = 0

  if (texture.image) {
    const imageAspect = texture.image.width / texture.image.height

    switch (fitMode) {
      case 'cover': {
        // Scale to cover, maintaining aspect ratio
        if (imageAspect > aspectRatio) {
          // Image is wider
          repeatX = imageAspect / aspectRatio
          repeatY = 1
          centerOffsetX = (1 - repeatX) / 2
        } else {
          // Image is taller
          repeatX = 1
          repeatY = aspectRatio / imageAspect
          centerOffsetY = (1 - repeatY) / 2
        }
        break
      }
      case 'contain': {
        // Scale to fit inside, maintaining aspect ratio
        if (imageAspect > aspectRatio) {
          // Image is wider
          repeatX = 1
          repeatY = aspectRatio / imageAspect
          centerOffsetY = (1 - 1 / repeatY) / 2
        } else {
          // Image is taller
          repeatX = imageAspect / aspectRatio
          repeatY = 1
          centerOffsetX = (1 - 1 / repeatX) / 2
        }
        break
      }
      case 'stretch': {
        // Stretch to fill (default THREE.js behavior)
        repeatX = 1
        repeatY = 1
        break
      }
      case 'tile': {
        // Repeat texture
        texture.wrapS = THREE.RepeatWrapping
        texture.wrapT = THREE.RepeatWrapping
        repeatX = scale
        repeatY = scale
        break
      }
    }
  }

  // Apply scale
  texture.repeat.set(repeatX / scale, repeatY / scale)

  // Apply offset (centered + user offset)
  texture.offset.set(
    centerOffsetX + offsetX * 0.5,
    centerOffsetY + offsetY * 0.5
  )

  // Apply rotation (in radians)
  texture.rotation = (rotation * Math.PI) / 180

  // Center rotation around texture center
  texture.center.set(0.5, 0.5)

  texture.needsUpdate = true
}
