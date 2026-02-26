export interface CameraPreset {
  position: [number, number, number]
  target: [number, number, number]
  fov?: number
}

export const CAMERA_PRESETS = {
  front: {
    position: [0, 0, 12] as [number, number, number],
    target: [0, 0, 0] as [number, number, number],
    fov: 45,
  },
  back: {
    position: [0, 0, -12] as [number, number, number],
    target: [0, 0, 0] as [number, number, number],
    fov: 45,
  },
  angle: {
    position: [8, 6, 8] as [number, number, number],
    target: [0, 0, 0] as [number, number, number],
    fov: 45,
  },
  top: {
    position: [0, 15, 0] as [number, number, number],
    target: [0, 0, 0] as [number, number, number],
    fov: 45,
  },
} as const

export type CameraPresetName = keyof typeof CAMERA_PRESETS
