import { useEffect } from 'react'
import { useProjectStore } from '@/stores/projectStore'
import {
  saveProject,
  openProject,
  newProject,
} from '@/lib/project/projectActions'

interface ShortcutCallbacks {
  onUnsavedConflict: (action: 'new' | 'open') => void
  onSaveAsNeeded: () => void
}

/**
 * Keyboard shortcuts for project operations.
 *
 * - Cmd/Ctrl + S: Save (opens Save As dialog if untitled)
 * - Cmd/Ctrl + Shift + S: Save As (always opens dialog)
 * - Cmd/Ctrl + O: Open
 * - Cmd/Ctrl + N: New
 */
export function useProjectShortcuts({
  onUnsavedConflict,
  onSaveAsNeeded,
}: ShortcutCallbacks) {
  useEffect(() => {
    const handler = async (e: KeyboardEvent) => {
      const isMod = e.metaKey || e.ctrlKey

      if (!isMod) return

      switch (e.key.toLowerCase()) {
        case 's': {
          e.preventDefault()
          if (e.shiftKey) {
            onSaveAsNeeded()
          } else {
            const result = await saveProject()
            if (result === 'needs-name') {
              onSaveAsNeeded()
            }
          }
          break
        }

        case 'o': {
          e.preventDefault()
          const { isDirty } = useProjectStore.getState()
          if (isDirty) {
            onUnsavedConflict('open')
          } else {
            void openProject()
          }
          break
        }

        case 'n': {
          e.preventDefault()
          const { isDirty } = useProjectStore.getState()
          if (isDirty) {
            onUnsavedConflict('new')
          } else {
            newProject()
          }
          break
        }
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onUnsavedConflict, onSaveAsNeeded])
}
