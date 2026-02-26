import { useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useSceneStore } from '@/stores'
import { createGradientTexture } from '@/lib/canvas/gradientTexture'
import { loadImageTexture, applyImageTransform } from '@/lib/canvas/imageTexture'
import { compositeEffects } from '@/lib/canvas/effects/compositeEffects'

/**
 * SceneBackgroundSync
 *
 * Manages scene.background when the HDRI background is not shown.
 * - solid: THREE.Color
 * - linear-gradient / radial-gradient: CanvasTexture from offscreen canvas
 * - image: THREE.Texture loaded from URL with transform support
 *
 * When HDRI background is visible, this component defers to drei's Environment.
 */
export function SceneBackgroundSync() {
  const { scene } = useThree()
  const textureRef = useRef<THREE.Texture | null>(null)
  const baseTextureRef = useRef<THREE.Texture | null>(null) // Store base texture for transforms
  const loadingRef = useRef(false)
  const currentImageUrlRef = useRef<string | null>(null)
  
  // Track last composited values to avoid unnecessary regeneration
  const lastCompositedRef = useRef<{
    blur: number
    opacity: number
    vignetteEnabled: boolean
    vignetteAmount: number
    vignetteSoftness: number
    grainEnabled: boolean
    grainAmount: number
    grainScale: number
  } | null>(null)

  const backgroundVisible = useSceneStore((s) => s.environment.backgroundVisible)
  const background = useSceneStore((s) => s.background)

  useEffect(() => {
    // Helper to check if expensive recompositing is needed
    const needsRecomposite = (mode: string): boolean => {
      if (mode !== 'image') return false
      
      const current = {
        blur: background.imageTransform.blur,
        opacity: background.imageTransform.opacity,
        vignetteEnabled: background.effects.vignette.enabled,
        vignetteAmount: background.effects.vignette.amount,
        vignetteSoftness: background.effects.vignette.softness,
        grainEnabled: background.effects.grain.enabled,
        grainAmount: background.effects.grain.amount,
        grainScale: background.effects.grain.scale,
      }
      
      if (!lastCompositedRef.current) return true
      
      const last = lastCompositedRef.current
      return (
        current.blur !== last.blur ||
        current.opacity !== last.opacity ||
        current.vignetteEnabled !== last.vignetteEnabled ||
        current.vignetteAmount !== last.vignetteAmount ||
        current.vignetteSoftness !== last.vignetteSoftness ||
        current.grainEnabled !== last.grainEnabled ||
        current.grainAmount !== last.grainAmount ||
        current.grainScale !== last.grainScale
      )
    }

    // HDRI is shown - clear custom background
    if (backgroundVisible) {
      if (textureRef.current) {
        textureRef.current.dispose()
        textureRef.current = null
      }
      if (baseTextureRef.current) {
        baseTextureRef.current.dispose()
        baseTextureRef.current = null
      }
      currentImageUrlRef.current = null
      lastCompositedRef.current = null
      return
    }

    // Check if any effects or transforms require compositing
    const needsCompositing =
      background.effects.vignette.enabled ||
      background.effects.grain.enabled ||
      (background.mode === 'image' && background.imageTransform.blur > 0) ||
      (background.mode === 'image' && background.imageTransform.opacity < 1)

    // Solid color
    if (background.mode === 'solid') {
      if (textureRef.current) {
        textureRef.current.dispose()
        textureRef.current = null
      }
      if (baseTextureRef.current) {
        baseTextureRef.current.dispose()
        baseTextureRef.current = null
      }
      currentImageUrlRef.current = null
      lastCompositedRef.current = null

      const baseColor = new THREE.Color(background.color)
      if (needsCompositing) {
        const tex = compositeEffects(baseColor, background.effects, 0, 1)
        textureRef.current = tex
        scene.background = tex
      } else {
        scene.background = baseColor
      }
      return
    }

    // Gradient modes
    if (background.mode === 'linear-gradient' || background.mode === 'radial-gradient') {
      if (textureRef.current) {
        textureRef.current.dispose()
      }
      if (baseTextureRef.current) {
        baseTextureRef.current.dispose()
        baseTextureRef.current = null
      }
      currentImageUrlRef.current = null
      lastCompositedRef.current = null

      const baseTex = createGradientTexture(
        background.mode,
        background.gradientStops,
        background.gradientAngle
      )

      if (needsCompositing) {
        const composited = compositeEffects(baseTex, background.effects, 0, 1)
        baseTex.dispose() // Dispose intermediate texture
        textureRef.current = composited
        scene.background = composited
      } else {
        textureRef.current = baseTex
        scene.background = baseTex
      }
      return
    }

    // Image mode
    if (background.mode === 'image' && background.imageUrl) {
      const needsReload =
        currentImageUrlRef.current !== background.imageUrl ||
        !baseTextureRef.current

      if (needsReload) {
        // Prevent concurrent loads
        if (loadingRef.current) return
        loadingRef.current = true
        currentImageUrlRef.current = background.imageUrl

        loadImageTexture(background.imageUrl)
          .then((texture) => {
            // Store base texture
            if (baseTextureRef.current) {
              baseTextureRef.current.dispose()
            }
            baseTextureRef.current = texture

            // Get fresh state to avoid race condition
            const currentBackground = useSceneStore.getState().background
            
            // Apply transform settings
            applyImageTransform(
              texture,
              currentBackground.imageTransform,
              currentBackground.imageFit,
              window.innerWidth / window.innerHeight
            )

            // Dispose old composite
            if (textureRef.current) {
              textureRef.current.dispose()
            }

            // Recompute with fresh state
            const freshNeedsCompositing =
              currentBackground.effects.vignette.enabled ||
              currentBackground.effects.grain.enabled ||
              currentBackground.imageTransform.blur > 0 ||
              currentBackground.imageTransform.opacity < 1

            // Apply effects and transforms if needed
            if (freshNeedsCompositing) {
              const composited = compositeEffects(
                texture,
                currentBackground.effects,
                currentBackground.imageTransform.blur,
                currentBackground.imageTransform.opacity
              )
              textureRef.current = composited
              scene.background = composited
              
              // Cache composited values
              lastCompositedRef.current = {
                blur: currentBackground.imageTransform.blur,
                opacity: currentBackground.imageTransform.opacity,
                vignetteEnabled: currentBackground.effects.vignette.enabled,
                vignetteAmount: currentBackground.effects.vignette.amount,
                vignetteSoftness: currentBackground.effects.vignette.softness,
                grainEnabled: currentBackground.effects.grain.enabled,
                grainAmount: currentBackground.effects.grain.amount,
                grainScale: currentBackground.effects.grain.scale,
              }
            } else {
              textureRef.current = texture
              scene.background = texture
              lastCompositedRef.current = null
            }
          })
          .catch((error) => {
            console.error('Failed to load background image:', error)
            scene.background = new THREE.Color('#000000')
          })
          .finally(() => {
            loadingRef.current = false
          })
      } else if (baseTextureRef.current) {
        // Image already loaded, check if we need expensive recomposite or just cheap transforms
        const texture = baseTextureRef.current
        const shouldRecomposite = needsRecomposite('image')

        // Always apply transform settings (cheap operation)
        applyImageTransform(
          texture,
          background.imageTransform,
          background.imageFit,
          window.innerWidth / window.innerHeight
        )

        if (shouldRecomposite || !lastCompositedRef.current) {
          // Expensive path: regenerate composite
          // Dispose old composite
          if (textureRef.current && textureRef.current !== baseTextureRef.current) {
            textureRef.current.dispose()
          }

          if (needsCompositing) {
            const composited = compositeEffects(
              texture,
              background.effects,
              background.imageTransform.blur,
              background.imageTransform.opacity
            )
            textureRef.current = composited
            scene.background = composited
            
            // Cache composited values
            lastCompositedRef.current = {
              blur: background.imageTransform.blur,
              opacity: background.imageTransform.opacity,
              vignetteEnabled: background.effects.vignette.enabled,
              vignetteAmount: background.effects.vignette.amount,
              vignetteSoftness: background.effects.vignette.softness,
              grainEnabled: background.effects.grain.enabled,
              grainAmount: background.effects.grain.amount,
              grainScale: background.effects.grain.scale,
            }
          } else {
            textureRef.current = texture
            scene.background = texture
            lastCompositedRef.current = null
          }
        } else {
          // Fast path: just mark texture as needing update
          // Transforms already applied above, just ensure scene uses it
          if (needsCompositing && textureRef.current) {
            scene.background = textureRef.current
          } else {
            scene.background = texture
          }
        }
      }

      return
    }

    // Cleanup
    return () => {
      if (textureRef.current) {
        textureRef.current.dispose()
        textureRef.current = null
      }
      if (baseTextureRef.current) {
        baseTextureRef.current.dispose()
        baseTextureRef.current = null
      }
      currentImageUrlRef.current = null
      lastCompositedRef.current = null
    }
  }, [scene, backgroundVisible, background])

  return null
}
