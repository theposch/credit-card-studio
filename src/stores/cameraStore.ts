import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type { CameraPresetName } from '@/constants/cameraPresets'
import { CAMERA_PRESETS } from '@/constants/cameraPresets'
import type { CameraState } from '@/types/scene'

interface CameraStoreState {
  camera: CameraState
  currentPreset: CameraPresetName | null
  
  setPosition: (position: [number, number, number]) => void
  setTarget: (target: [number, number, number]) => void
  applyPreset: (presetName: CameraPresetName) => void
  reset: () => void
}

export const useCameraStore = create<CameraStoreState>()(
  immer((set) => ({
    camera: {
      position: CAMERA_PRESETS.front.position,
      target: CAMERA_PRESETS.front.target,
      fov: CAMERA_PRESETS.front.fov ?? 45,
    },
    currentPreset: 'front',
    
    setPosition: (position) =>
      set((state) => {
        state.camera.position = position
        state.currentPreset = null
      }),
    
    setTarget: (target) =>
      set((state) => {
        state.camera.target = target
        state.currentPreset = null
      }),
    
    applyPreset: (presetName) =>
      set((state) => {
        const preset = CAMERA_PRESETS[presetName]
        state.camera.position = preset.position
        state.camera.target = preset.target
        state.camera.fov = preset.fov ?? 45
        state.currentPreset = presetName
      }),
    
    reset: () =>
      set((state) => {
        state.camera.position = CAMERA_PRESETS.front.position
        state.camera.target = CAMERA_PRESETS.front.target
        state.camera.fov = CAMERA_PRESETS.front.fov ?? 45
        state.currentPreset = 'front'
      }),
  }))
)
