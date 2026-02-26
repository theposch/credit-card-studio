/**
 * Project File I/O
 * Handles downloading and reading .ccs project files.
 */

import type { ProjectFile } from '@/types/project'
import { PROJECT_FILE_EXTENSION, PROJECT_FILE_MIME } from '@/types/project'
import { validateProjectFile } from './projectDeserializer'

type ParseResult =
  | { success: true; data: ProjectFile }
  | { success: false; error: string }

/**
 * Download a ProjectFile as a .ccs JSON file.
 *
 * Creates a temporary anchor element, triggers a browser download,
 * and cleans up the object URL.
 */
export function downloadProjectFile(
  project: ProjectFile,
  name: string
): void {
  const json = JSON.stringify(project, null, 2)
  const blob = new Blob([json], { type: PROJECT_FILE_MIME })
  const url = URL.createObjectURL(blob)

  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `${name}${PROJECT_FILE_EXTENSION}`
  anchor.click()

  URL.revokeObjectURL(url)
}

/**
 * Parse a JSON string into a validated ProjectFile.
 *
 * Returns a discriminated union: `{ success: true, data }` or
 * `{ success: false, error }`.
 */
export function parseProjectFile(json: string): ParseResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    return { success: false, error: 'Failed to parse project file: invalid JSON' }
  }

  const validation = validateProjectFile(parsed)
  if (!validation.valid) {
    return {
      success: false,
      error: `Invalid project file: ${validation.errors.join(', ')}`,
    }
  }

  return { success: true, data: parsed as ProjectFile }
}

/**
 * Show a file picker and read the selected .ccs file (legacy fallback).
 *
 * Returns the file contents as a string, or null if cancelled.
 */
export function openFileDialog(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = `${PROJECT_FILE_EXTENSION},.json`

    input.addEventListener('change', () => {
      const file = input.files?.[0]
      if (!file) {
        resolve(null)
        return
      }

      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = () => resolve(null)
      reader.readAsText(file)
    })

    input.addEventListener('cancel', () => resolve(null))

    input.click()
  })
}

// ─── File System Access API ────────────────────────────────────────

const CCS_FILE_TYPE = {
  description: 'Credit Card Studio Project',
  accept: { [PROJECT_FILE_MIME]: [PROJECT_FILE_EXTENSION as `.${string}`] },
}

/**
 * Check whether the browser supports the File System Access API.
 */
export function supportsFileSystemAccess(): boolean {
  return (
    typeof window !== 'undefined' &&
    'showSaveFilePicker' in window &&
    'showOpenFilePicker' in window
  )
}

/**
 * Write a ProjectFile to an existing file handle (silent save, no dialog).
 */
export async function saveToFileHandle(
  handle: FileSystemFileHandle,
  project: ProjectFile
): Promise<void> {
  const writable = await handle.createWritable()
  await writable.write(JSON.stringify(project, null, 2))
  await writable.close()
}

/**
 * Show the native save file picker, write the project, and return the handle.
 * Returns null if the user cancels.
 */
export async function showSavePicker(
  project: ProjectFile,
  suggestedName: string
): Promise<FileSystemFileHandle | null> {
  try {
    const handle = await window.showSaveFilePicker({
      suggestedName: `${suggestedName}${PROJECT_FILE_EXTENSION}`,
      types: [CCS_FILE_TYPE],
    })

    await saveToFileHandle(handle, project)
    return handle
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return null
    }
    throw err
  }
}

/**
 * Show the native open file picker and return the file content + handle.
 * Returns null if the user cancels.
 */
export async function showOpenPicker(): Promise<{
  json: string
  handle: FileSystemFileHandle
} | null> {
  try {
    const handles = await window.showOpenFilePicker({
      types: [CCS_FILE_TYPE],
      multiple: false,
    })

    const handle = handles[0]
    if (!handle) return null

    const file = await handle.getFile()
    const json = await file.text()

    return { json, handle }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return null
    }
    throw err
  }
}
