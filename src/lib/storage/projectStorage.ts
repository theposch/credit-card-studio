/**
 * Project Draft Storage
 *
 * Persists auto-saved project snapshots in IndexedDB for crash recovery.
 * Uses a separate database from texture storage to avoid version conflicts.
 */

import type { ProjectFile } from '@/types/project'

const DB_NAME = 'CreditCardStudio-Projects'
const DB_VERSION = 1
const STORE_NAME = 'projectDrafts'
const DRAFT_KEY = 'current'

interface StoredDraft {
  key: string
  snapshot: ProjectFile
  savedAt: string
}

async function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => {
      reject(new Error(`Failed to open project database: ${request.error?.message}`))
    }

    request.onsuccess = () => {
      resolve(request.result)
    }

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' })
      }
    }
  })
}

/**
 * Save a project snapshot as the current auto-save draft.
 * Overwrites any existing draft.
 */
export async function saveProjectDraft(snapshot: ProjectFile): Promise<void> {
  const db = await openDatabase()

  const draft: StoredDraft = {
    key: DRAFT_KEY,
    snapshot,
    savedAt: new Date().toISOString(),
  }

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.put(draft)

    request.onerror = () => {
      reject(new Error(`Failed to save project draft: ${request.error?.message}`))
    }

    request.onsuccess = () => {
      resolve()
    }

    transaction.oncomplete = () => {
      db.close()
    }
  })
}

/**
 * Load the current auto-save draft, if one exists.
 * Returns null if no draft is stored.
 */
export async function loadProjectDraft(): Promise<{ snapshot: ProjectFile; savedAt: string } | null> {
  const db = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.get(DRAFT_KEY)

    request.onerror = () => {
      reject(new Error(`Failed to load project draft: ${request.error?.message}`))
    }

    request.onsuccess = () => {
      const draft = request.result as StoredDraft | undefined
      if (draft) {
        resolve({ snapshot: draft.snapshot, savedAt: draft.savedAt })
      } else {
        resolve(null)
      }
    }

    transaction.oncomplete = () => {
      db.close()
    }
  })
}

/**
 * Clear the current auto-save draft.
 * Called after explicit save, open, or new project.
 */
export async function clearProjectDraft(): Promise<void> {
  const db = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.delete(DRAFT_KEY)

    request.onerror = () => {
      reject(new Error(`Failed to clear project draft: ${request.error?.message}`))
    }

    request.onsuccess = () => {
      resolve()
    }

    transaction.oncomplete = () => {
      db.close()
    }
  })
}
