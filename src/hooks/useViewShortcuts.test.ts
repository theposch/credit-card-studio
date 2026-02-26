import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useViewShortcuts } from './useViewShortcuts'
import { useCameraStore } from '@/stores/cameraStore'

function pressKey(key: string) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
  })
  window.dispatchEvent(event)
}

describe('useViewShortcuts', () => {
  beforeEach(() => {
    useCameraStore.getState().reset()
  })

  it('applies front preset when 1 is pressed', () => {
    renderHook(() => useViewShortcuts())

    // Move away from front first
    useCameraStore.getState().applyPreset('back')
    expect(useCameraStore.getState().currentPreset).toBe('back')

    act(() => pressKey('1'))

    expect(useCameraStore.getState().currentPreset).toBe('front')
  })

  it('applies back preset when 2 is pressed', () => {
    renderHook(() => useViewShortcuts())

    act(() => pressKey('2'))

    expect(useCameraStore.getState().currentPreset).toBe('back')
  })

  it('applies angle preset when 3 is pressed', () => {
    renderHook(() => useViewShortcuts())

    act(() => pressKey('3'))

    expect(useCameraStore.getState().currentPreset).toBe('angle')
  })

  it('applies top preset when 4 is pressed', () => {
    renderHook(() => useViewShortcuts())

    act(() => pressKey('4'))

    expect(useCameraStore.getState().currentPreset).toBe('top')
  })

  it('resets view when 0 is pressed', () => {
    renderHook(() => useViewShortcuts())

    useCameraStore.getState().applyPreset('top')
    act(() => pressKey('0'))

    expect(useCameraStore.getState().currentPreset).toBe('front')
  })

  it('does not trigger when modifier keys are held', () => {
    renderHook(() => useViewShortcuts())

    const event = new KeyboardEvent('keydown', {
      key: '2',
      ctrlKey: true,
      bubbles: true,
    })

    act(() => {
      window.dispatchEvent(event)
    })

    // Should still be front (default), not back
    expect(useCameraStore.getState().currentPreset).toBe('front')
  })
})
