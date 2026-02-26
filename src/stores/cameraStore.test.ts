import { describe, it, expect, beforeEach } from 'vitest'
import { useCameraStore } from '@/stores'
import { CAMERA_PRESETS } from '@/constants/cameraPresets'

describe('useCameraStore', () => {
  beforeEach(() => {
    useCameraStore.getState().reset()
  })

  it('should initialize with front preset', () => {
    expect(useCameraStore.getState().camera.position).toEqual(CAMERA_PRESETS.front.position)
    expect(useCameraStore.getState().camera.target).toEqual(CAMERA_PRESETS.front.target)
    expect(useCameraStore.getState().currentPreset).toBe('front')
  })

  it('should update position', () => {
    const newPosition: [number, number, number] = [5, 5, 5]
    useCameraStore.getState().setPosition(newPosition)
    expect(useCameraStore.getState().camera.position).toEqual(newPosition)
  })

  it('should update target', () => {
    const newTarget: [number, number, number] = [1, 1, 1]
    useCameraStore.getState().setTarget(newTarget)
    expect(useCameraStore.getState().camera.target).toEqual(newTarget)
  })

  it('should apply preset', () => {
    useCameraStore.getState().applyPreset('top')
    expect(useCameraStore.getState().camera.position).toEqual(CAMERA_PRESETS.top.position)
    expect(useCameraStore.getState().currentPreset).toBe('top')
  })

  it('should clear current preset when manually editing', () => {
    useCameraStore.getState().applyPreset('angle')
    useCameraStore.getState().setPosition([1, 1, 1])
    expect(useCameraStore.getState().currentPreset).toBeNull()
  })
})
