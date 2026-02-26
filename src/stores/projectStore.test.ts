import { describe, it, expect, beforeEach } from 'vitest'
import { useProjectStore, DEFAULT_PROJECT_NAME } from './projectStore'

describe('useProjectStore', () => {
  beforeEach(() => {
    useProjectStore.getState().reset()
  })

  describe('initial state', () => {
    it('has a default project name', () => {
      expect(useProjectStore.getState().name).toBe(DEFAULT_PROJECT_NAME)
    })

    it('starts clean (not dirty)', () => {
      expect(useProjectStore.getState().isDirty).toBe(false)
    })

    it('has no createdAt initially', () => {
      expect(useProjectStore.getState().createdAt).toBeNull()
    })
  })

  describe('setName', () => {
    it('updates the project name', () => {
      useProjectStore.getState().setName('My Card Design')
      expect(useProjectStore.getState().name).toBe('My Card Design')
    })
  })

  describe('markDirty', () => {
    it('sets isDirty to true', () => {
      useProjectStore.getState().markDirty()
      expect(useProjectStore.getState().isDirty).toBe(true)
    })
  })

  describe('markClean', () => {
    it('sets isDirty to false', () => {
      useProjectStore.getState().markDirty()
      expect(useProjectStore.getState().isDirty).toBe(true)

      useProjectStore.getState().markClean()
      expect(useProjectStore.getState().isDirty).toBe(false)
    })
  })

  describe('setCreatedAt', () => {
    it('stores the creation timestamp', () => {
      const ts = '2025-01-01T00:00:00.000Z'
      useProjectStore.getState().setCreatedAt(ts)
      expect(useProjectStore.getState().createdAt).toBe(ts)
    })
  })

  describe('setLastAutoSavedAt', () => {
    it('stores the auto-save timestamp', () => {
      const ts = '2025-06-15T12:00:00.000Z'
      useProjectStore.getState().setLastAutoSavedAt(ts)
      expect(useProjectStore.getState().lastAutoSavedAt).toBe(ts)
    })

    it('can be cleared to null', () => {
      useProjectStore.getState().setLastAutoSavedAt('2025-06-15T12:00:00.000Z')
      useProjectStore.getState().setLastAutoSavedAt(null)
      expect(useProjectStore.getState().lastAutoSavedAt).toBeNull()
    })
  })

  describe('setFileHandle', () => {
    it('stores the file handle', () => {
      const mockHandle = {} as FileSystemFileHandle
      useProjectStore.getState().setFileHandle(mockHandle)
      expect(useProjectStore.getState().fileHandle).toBe(mockHandle)
    })

    it('can be cleared to null', () => {
      useProjectStore.getState().setFileHandle({} as FileSystemFileHandle)
      useProjectStore.getState().setFileHandle(null)
      expect(useProjectStore.getState().fileHandle).toBeNull()
    })
  })

  describe('reset', () => {
    it('resets all state to defaults', () => {
      useProjectStore.getState().setName('Custom')
      useProjectStore.getState().markDirty()
      useProjectStore.getState().setCreatedAt('2025-01-01T00:00:00.000Z')
      useProjectStore.getState().setLastAutoSavedAt('2025-06-15T12:00:00.000Z')
      useProjectStore.getState().setFileHandle({} as FileSystemFileHandle)

      useProjectStore.getState().reset()

      const state = useProjectStore.getState()
      expect(state.name).toBe(DEFAULT_PROJECT_NAME)
      expect(state.isDirty).toBe(false)
      expect(state.createdAt).toBeNull()
      expect(state.lastAutoSavedAt).toBeNull()
      expect(state.fileHandle).toBeNull()
    })
  })
})
