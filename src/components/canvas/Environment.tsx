import { useEffect, useState } from 'react'
import { Environment as DreiEnvironment } from '@react-three/drei'
import { useSceneStore } from '@/stores'
import { getPresetById, getHDRIPath } from '@/constants/environmentPresets'

/**
 * Environment Component
 * 
 * Loads and applies HDRI environment maps for photorealistic reflections.
 * Supports:
 * - Preset HDRIs from public/hdri/ folder
 * - Custom uploaded HDRIs (Phase 1.3.5)
 * - Intensity control (0-200%)
 * - Background visibility toggle
 * - Loading states and error handling
 * 
 * Uses @react-three/drei's Environment helper for HDRI loading.
 * 
 * Note: HDRI rotation was removed as it's not technically feasible
 * with drei's Environment component. Use different presets for
 * different lighting directions instead.
 */
export function Environment() {
  const { environment } = useSceneStore()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Get HDRI file path with fallback
  const hdriPath = (() => {
    try {
      if (environment.type === 'custom' && environment.customHDRI) {
        return environment.customHDRI
      }
      
      if (environment.type === 'preset' && environment.presetId) {
        const preset = getPresetById(environment.presetId)
        if (preset) {
          return getHDRIPath(preset)
        }
      }
      
      // Fallback to Studio if no valid preset
      console.warn('Environment: No valid preset found, falling back to Studio')
      return '/hdri/Studio.hdr'
    } catch (err) {
      console.error('Environment: Error resolving HDRI path', err)
      setError('Failed to resolve environment path')
      return '/hdri/Studio.hdr'
    }
  })()
  
  
  
  // Handle HDRI loading state
  useEffect(() => {
    setIsLoading(true)
    
    // Simulate loading completion (drei handles actual loading)
    // Note: drei doesn't expose onError, errors are caught by React error boundary
    const timer = setTimeout(() => {
      setIsLoading(false)
      setError(null)
    }, 100)
    
    return () => clearTimeout(timer)
  }, [hdriPath])
  
  // Log errors to console for debugging
  useEffect(() => {
    if (error) {
      console.error('Environment component error:', error)
    }
  }, [error])
  
  // If error, render fallback
  if (error) {
    return (
      <>
        {/* Fallback: Simple ambient light instead of HDRI */}
        <ambientLight intensity={0.5} />
        <hemisphereLight intensity={0.3} groundColor="#444444" />
      </>
    )
  }
  
  return (
    <>
      <DreiEnvironment
        files={hdriPath}
        background={environment.backgroundVisible}
        backgroundIntensity={environment.backgroundIntensity}
        environmentIntensity={environment.intensity}
      />
      {environment.fillIntensity > 0 && (
        <ambientLight color="#ffffff" intensity={environment.fillIntensity} />
      )}
      {isLoading && (
        // Optional: Add loading indicator mesh (invisible to user, just for state tracking)
        <mesh visible={false}>
          <boxGeometry args={[0.1, 0.1, 0.1]} />
        </mesh>
      )}
    </>
  )
}
