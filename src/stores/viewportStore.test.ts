import { describe, it, expect, beforeEach } from 'vitest'
import { useViewportStore } from './viewportStore'

describe('useViewportStore', () => {
  beforeEach(() => {
    useViewportStore.getState().reset()
  })

  describe('initial state', () => {
    it('defaults to 16:9 aspect ratio', () => {
      expect(useViewportStore.getState().aspectRatioId).toBe('16:9')
    })
  })

  describe('setAspectRatio', () => {
    it('updates aspectRatioId to 9:16', () => {
      useViewportStore.getState().setAspectRatio('9:16')
      expect(useViewportStore.getState().aspectRatioId).toBe('9:16')
    })

    it('updates aspectRatioId to 1:1', () => {
      useViewportStore.getState().setAspectRatio('1:1')
      expect(useViewportStore.getState().aspectRatioId).toBe('1:1')
    })

    it('updates aspectRatioId to 4:3', () => {
      useViewportStore.getState().setAspectRatio('4:3')
      expect(useViewportStore.getState().aspectRatioId).toBe('4:3')
    })
  })

  describe('reset', () => {
    it('restores default aspectRatioId after change', () => {
      useViewportStore.getState().setAspectRatio('1:1')
      expect(useViewportStore.getState().aspectRatioId).toBe('1:1')

      useViewportStore.getState().reset()
      expect(useViewportStore.getState().aspectRatioId).toBe('16:9')
    })
  })
})
