import { describe, it, expect, beforeEach } from 'vitest'
import { useSidebarStore } from './sidebarStore'

describe('useSidebarStore', () => {
  beforeEach(() => {
    useSidebarStore.getState().reset()
  })

  it('defaults to surface view', () => {
    expect(useSidebarStore.getState().activeView).toBe('surface')
  })

  it('changes active view', () => {
    useSidebarStore.getState().setActiveView('design')
    expect(useSidebarStore.getState().activeView).toBe('design')
  })

  it('tracks previousView on view change', () => {
    useSidebarStore.getState().setActiveView('design')
    useSidebarStore.getState().setActiveView('scene')
    expect(useSidebarStore.getState().previousView).toBe('design')
  })

  describe('reset', () => {
    it('resets to default surface view', () => {
      useSidebarStore.getState().setActiveView('scene')
      useSidebarStore.getState().reset()
      expect(useSidebarStore.getState().activeView).toBe('surface')
    })

    it('resets previousView', () => {
      useSidebarStore.getState().setActiveView('design')
      useSidebarStore.getState().setActiveView('scene')
      useSidebarStore.getState().reset()
      expect(useSidebarStore.getState().previousView).toBe('surface')
    })
  })
})
