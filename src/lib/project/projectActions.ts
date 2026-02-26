/**
 * Project Actions
 *
 * High-level orchestrators for Save, Save As, Open, and New Project.
 * These compose the serializer, deserializer, file I/O, and project store.
 */

import { useProjectStore, DEFAULT_PROJECT_NAME } from '@/stores/projectStore'
import { useCardStore } from '@/stores/cardStore'
import { useChipStore } from '@/stores/chipStore'
import { useMaterialStore } from '@/stores/materialStore'
import { useSceneStore } from '@/stores/sceneStore'
import { useCameraStore } from '@/stores/cameraStore'
import { usePostProcessingStore } from '@/stores/postProcessingStore'
import { useCompositorStore } from '@/stores/compositorStore'
import { useSidebarStore } from '@/stores/sidebarStore'
import { useKeyframeStore } from '@/stores/keyframeStore'
import { useViewportStore } from '@/stores/viewportStore'
import { toast } from 'sonner'
import { createProjectSnapshot } from './projectSerializer'
import { loadProjectSnapshot } from './projectDeserializer'
import {
  downloadProjectFile,
  parseProjectFile,
  openFileDialog,
  supportsFileSystemAccess,
  saveToFileHandle,
  showSavePicker,
  showOpenPicker,
} from './projectFileIO'
import { clearProjectDraft } from '@/lib/storage/projectStorage'

/**
 * Save the current project.
 *
 * When FSAA is available and a fileHandle exists, writes silently (no dialog).
 * When FSAA is available but untitled, returns 'needs-name' for the dialog.
 * Falls back to download when FSAA is unavailable.
 *
 * @returns The project name used, 'needs-name' if name is needed, or null on error
 */
export async function saveProject(): Promise<string | 'needs-name' | null> {
  const { name, createdAt, fileHandle } = useProjectStore.getState()

  if (name === DEFAULT_PROJECT_NAME && !fileHandle) {
    return 'needs-name'
  }

  const snapshot = createProjectSnapshot(name, createdAt ?? undefined)

  if (supportsFileSystemAccess() && fileHandle) {
    await saveToFileHandle(fileHandle, snapshot)
  } else if (supportsFileSystemAccess()) {
    const handle = await showSavePicker(snapshot, name)
    if (!handle) return null
    useProjectStore.getState().setFileHandle(handle)
  } else {
    downloadProjectFile(snapshot, name)
  }

  useProjectStore.getState().markClean()
  useProjectStore.getState().setCreatedAt(snapshot.metadata.createdAt)
  void clearProjectDraft()

  toast.success('Project saved', { description: name })

  return name
}

/**
 * Save the project with a specific name.
 * Called by the SaveAsDialog after the user enters a name.
 * Uses FSAA showSavePicker when available, otherwise falls back to download.
 *
 * @param newName - The name to save as
 * @returns The name used, or null if empty/cancelled
 */
export async function saveProjectAs(newName: string): Promise<string | null> {
  const trimmedName = newName.trim()
  if (trimmedName === '') return null

  const { createdAt } = useProjectStore.getState()
  const snapshot = createProjectSnapshot(trimmedName, createdAt ?? undefined)

  if (supportsFileSystemAccess()) {
    const handle = await showSavePicker(snapshot, trimmedName)
    if (!handle) return null
    useProjectStore.getState().setFileHandle(handle)
  } else {
    downloadProjectFile(snapshot, trimmedName)
  }

  useProjectStore.getState().setName(trimmedName)
  useProjectStore.getState().markClean()
  useProjectStore.getState().setCreatedAt(snapshot.metadata.createdAt)
  void clearProjectDraft()

  toast.success('Project saved', { description: trimmedName })

  return trimmedName
}

/**
 * Open a project file.
 * Uses FSAA showOpenPicker when available, otherwise falls back to file input.
 * Parses, validates, and hydrates all stores.
 *
 * @returns true if a project was loaded, false if cancelled or invalid
 */
export async function openProject(): Promise<boolean> {
  let json: string | null = null
  let handle: FileSystemFileHandle | null = null

  if (supportsFileSystemAccess()) {
    const picked = await showOpenPicker()
    if (!picked) return false
    json = picked.json
    handle = picked.handle
  } else {
    json = await openFileDialog()
    if (!json) return false
  }

  const result = parseProjectFile(json)
  if (!result.success) {
    toast.error('Failed to open project', { description: result.error })
    return false
  }

  const file = result.data

  loadProjectSnapshot(file)

  useProjectStore.getState().setName(file.metadata.name)
  useProjectStore.getState().setCreatedAt(file.metadata.createdAt)
  useProjectStore.getState().setFileHandle(handle)
  useProjectStore.getState().markClean()
  void clearProjectDraft()

  toast.success('Project opened', { description: file.metadata.name })

  return true
}

/**
 * Create a new (blank) project.
 * Resets all stores to their defaults.
 */
export function newProject(): void {
  useCardStore.getState().reset()
  useChipStore.getState().reset()
  useMaterialStore.getState().reset()
  useSceneStore.getState().reset()
  useCameraStore.getState().reset()
  usePostProcessingStore.getState().reset()
  useCompositorStore.getState().reset()
  useKeyframeStore.getState().reset()
  useViewportStore.getState().reset()
  useSidebarStore.getState().reset()
  useProjectStore.getState().reset()
  void clearProjectDraft()
}
