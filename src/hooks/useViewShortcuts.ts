import { useEffect } from 'react'
import { useCameraStore } from '@/stores/cameraStore'
import type { CameraPresetName } from '@/constants/cameraPresets'

const KEY_TO_PRESET: Record<string, CameraPresetName> = {
  '1': 'front',
  '2': 'back',
  '3': 'angle',
  '4': 'top',
}

/**
 * Keyboard shortcuts for camera view presets.
 *
 * - 1: Front View
 * - 2: Back View
 * - 3: Angle View
 * - 4: Top View
 * - 0: Reset View (front)
 *
 * Shortcuts are disabled when modifier keys (Cmd/Ctrl/Alt) are held.
 */
export function useViewShortcuts() {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return

      const target = e.target as HTMLElement
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable
      if (isInput) return

      const preset = KEY_TO_PRESET[e.key]
      if (preset) {
        e.preventDefault()
        useCameraStore.getState().applyPreset(preset)
        return
      }

      if (e.key === '0') {
        e.preventDefault()
        useCameraStore.getState().reset()
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])
}
