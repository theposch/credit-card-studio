import { create } from 'zustand'

/**
 * Project Store
 *
 * Tracks project-level metadata: name, dirty state, creation timestamp.
 * Used by the toolbar to display the project name and unsaved indicator.
 */

interface ProjectState {
  /** Current project name */
  name: string

  /** Whether the project has unsaved changes */
  isDirty: boolean

  /** ISO 8601 timestamp of when the project was originally created (null = new) */
  createdAt: string | null

  /** ISO 8601 timestamp of last auto-save to IndexedDB */
  lastAutoSavedAt: string | null

  /** Runtime-only file handle from File System Access API (not serializable) */
  fileHandle: FileSystemFileHandle | null

  setName: (name: string) => void
  markDirty: () => void
  markClean: () => void
  setCreatedAt: (ts: string) => void
  setLastAutoSavedAt: (ts: string | null) => void
  setFileHandle: (handle: FileSystemFileHandle | null) => void
  reset: () => void
}

export const DEFAULT_PROJECT_NAME = 'Untitled Project'

export const useProjectStore = create<ProjectState>((set) => ({
  name: DEFAULT_PROJECT_NAME,
  isDirty: false,
  createdAt: null,
  lastAutoSavedAt: null,
  fileHandle: null,

  setName: (name) => set({ name }),
  markDirty: () => set({ isDirty: true }),
  markClean: () => set({ isDirty: false }),
  setCreatedAt: (ts) => set({ createdAt: ts }),
  setLastAutoSavedAt: (ts) => set({ lastAutoSavedAt: ts }),
  setFileHandle: (handle) => set({ fileHandle: handle }),

  reset: () =>
    set({
      name: DEFAULT_PROJECT_NAME,
      isDirty: false,
      createdAt: null,
      lastAutoSavedAt: null,
      fileHandle: null,
    }),
}))
