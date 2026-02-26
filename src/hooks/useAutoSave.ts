import { useEffect, useRef } from 'react'
import { useProjectStore } from '@/stores/projectStore'
import { createProjectSnapshot } from '@/lib/project/projectSerializer'
import { saveProjectDraft } from '@/lib/storage/projectStorage'

export const AUTO_SAVE_DELAY_MS = 30_000

/**
 * Auto-save the current project to IndexedDB when dirty.
 *
 * Debounces saves to avoid excessive writes. After each save,
 * updates `lastAutoSavedAt` in the project store.
 *
 * @param delayMs - Override debounce delay (for testing)
 */
export function useAutoSave(delayMs: number = AUTO_SAVE_DELAY_MS) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const unsubscribe = useProjectStore.subscribe((state, prevState) => {
      if (state.isDirty && !prevState.isDirty) {
        if (timerRef.current) {
          clearTimeout(timerRef.current)
        }

        timerRef.current = setTimeout(() => {
          timerRef.current = null
          const { name, createdAt } = useProjectStore.getState()
          const snapshot = createProjectSnapshot(name, createdAt ?? undefined)

          saveProjectDraft(snapshot)
            .then(() => {
              useProjectStore.getState().setLastAutoSavedAt(new Date().toISOString())
            })
            .catch((error) => {
              console.error('[useAutoSave] Failed to save draft:', error)
            })
        }, delayMs)
      }

      if (!state.isDirty && prevState.isDirty) {
        if (timerRef.current) {
          clearTimeout(timerRef.current)
          timerRef.current = null
        }
      }
    })

    return () => {
      unsubscribe()
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [delayMs])
}
