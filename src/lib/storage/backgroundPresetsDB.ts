import { openDB, type IDBPDatabase } from 'idb'
import type { BackgroundPreset } from '@/constants/backgroundPresets'

const DB_NAME = 'credit-card-studio'
const STORE_NAME = 'background-presets'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase> | null = null

/**
 * Open/create the IndexedDB database
 */
async function getDB(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        }
      },
    })
  }
  return dbPromise
}

/**
 * Save a custom background preset
 */
export async function saveBackgroundPreset(preset: BackgroundPreset): Promise<void> {
  const db = await getDB()
  await db.put(STORE_NAME, preset)
}

/**
 * Get a background preset by ID
 */
export async function getBackgroundPreset(id: string): Promise<BackgroundPreset | undefined> {
  const db = await getDB()
  return db.get(STORE_NAME, id)
}

/**
 * Get all custom background presets
 */
export async function getAllBackgroundPresets(): Promise<BackgroundPreset[]> {
  const db = await getDB()
  return db.getAll(STORE_NAME)
}

/**
 * Delete a background preset by ID
 */
export async function deleteBackgroundPreset(id: string): Promise<void> {
  const db = await getDB()
  await db.delete(STORE_NAME, id)
}

/**
 * Clear all custom background presets
 */
export async function clearAllBackgroundPresets(): Promise<void> {
  const db = await getDB()
  await db.clear(STORE_NAME)
}
