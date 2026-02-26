import { useEffect } from 'react'
import { useMaterialStore } from '@/stores'

/**
 * Hook to hydrate custom texture presets from IndexedDB on app startup
 * Should be called once at the top level of the app
 */
export function useTextureHydration() {
  const { loadCustomPresets } = useMaterialStore()
  
  useEffect(() => {
    loadCustomPresets().catch((error) => {
      console.error('[useTextureHydration] Failed to load custom textures:', error)
    })
  }, [loadCustomPresets])
}
