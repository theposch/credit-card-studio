import type { StoredCustomPreset } from '@/types/texture'

/**
 * IndexedDB configuration for custom texture storage
 */
const DB_NAME = 'CreditCardStudio'
const DB_VERSION = 1
const STORE_NAME = 'customTextures'

/**
 * Open IndexedDB connection with proper versioning
 * Creates object store if it doesn't exist
 */
async function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => {
      reject(new Error(`Failed to open database: ${request.error?.message}`))
    }

    request.onsuccess = () => {
      resolve(request.result)
    }

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result

      // Create object store if it doesn't exist
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
  })
}

/**
 * Save a custom preset to IndexedDB
 * Overwrites if a preset with the same ID already exists
 * 
 * @param preset - Custom preset to save
 */
export async function saveCustomPreset(preset: StoredCustomPreset): Promise<void> {
  const db = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.put(preset)

    request.onerror = () => {
      reject(new Error(`Failed to save preset: ${request.error?.message}`))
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
 * Load all custom presets from IndexedDB
 * Returns empty array if no presets exist
 * 
 * @returns Array of stored custom presets
 */
export async function loadCustomPresets(): Promise<StoredCustomPreset[]> {
  const db = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.getAll()

    request.onerror = () => {
      reject(new Error(`Failed to load presets: ${request.error?.message}`))
    }

    request.onsuccess = () => {
      resolve(request.result || [])
    }

    transaction.oncomplete = () => {
      db.close()
    }
  })
}

/**
 * Delete a custom preset from IndexedDB by ID
 * Does not throw if preset doesn't exist
 * 
 * @param id - Preset ID to delete
 */
export async function deleteCustomPreset(id: string): Promise<void> {
  const db = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.delete(id)

    request.onerror = () => {
      reject(new Error(`Failed to delete preset: ${request.error?.message}`))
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
 * Clear all custom presets from IndexedDB
 * Useful for testing or resetting the application
 */
export async function clearCustomPresets(): Promise<void> {
  const db = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.clear()

    request.onerror = () => {
      reject(new Error(`Failed to clear presets: ${request.error?.message}`))
    }

    request.onsuccess = () => {
      resolve()
    }

    transaction.oncomplete = () => {
      db.close()
    }
  })
}
