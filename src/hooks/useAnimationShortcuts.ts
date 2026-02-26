import { useEffect } from 'react'
import { useKeyframeStore } from '@/stores/keyframeStore'
import { useSceneStore } from '@/stores/sceneStore'
import { useSnapshotBridgeStore, commitActiveEndpointToStore } from '@/stores/snapshotBridgeStore'

const NUDGE_SMALL = 0.1
const NUDGE_LARGE = 0.5

/**
 * Keyboard shortcuts for animation controls.
 *
 * - Space: Toggle play/pause
 * - Delete/Backspace: Delete selected block
 * - K: Add animation block at current time (2s hold block)
 * - Home: Seek to start (0s)
 * - End: Seek to end (duration)
 * - ArrowLeft: Nudge -0.1s (Shift: -0.5s)
 * - ArrowRight: Nudge +0.1s (Shift: +0.5s)
 * - G: Activate translate gizmo
 * - R: Activate rotate gizmo (when not combined with Shift for Redo)
 * - Escape: Deactivate gizmo
 *
 * Shortcuts are disabled when modifier keys (Cmd/Ctrl/Alt) are held
 * or when focus is on an input/textarea.
 */
export function useAnimationShortcuts() {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return

      const target = e.target as HTMLElement
      const isInput =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      if (isInput) return

      const state = useKeyframeStore.getState()

      switch (e.key) {
        case ' ': {
          e.preventDefault()
          if (state.isPlaying) {
            state.pause()
          } else {
            state.play()
          }
          break
        }

        case 'Delete':
        case 'Backspace': {
          if (state.selectedBlockId) {
            e.preventDefault()
            state.removeBlock(state.selectedBlockId)
          }
          break
        }

        case 'k':
        case 'K': {
          e.preventDefault()
          commitActiveEndpointToStore()
          const captureSnapshot = useSnapshotBridgeStore.getState().captureSnapshot
          if (captureSnapshot) {
            const snapshot = captureSnapshot()
            const lastEndTime = state.getDuration()
            const startTime = Math.round(lastEndTime * 10) / 10
            const id = state.addBlock(startTime, startTime + 2, snapshot)
            state.selectBlock(id, 'end')
          }
          break
        }

        case 'Home': {
          e.preventDefault()
          state.setCurrentTime(0)
          break
        }

        case 'End': {
          e.preventDefault()
          state.setCurrentTime(state.getDuration())
          break
        }

        case 'ArrowLeft': {
          e.preventDefault()
          const nudge = e.shiftKey ? NUDGE_LARGE : NUDGE_SMALL
          state.setCurrentTime(Math.max(0, state.currentTime - nudge))
          break
        }

        case 'ArrowRight': {
          e.preventDefault()
          const nudge = e.shiftKey ? NUDGE_LARGE : NUDGE_SMALL
          state.setCurrentTime(state.currentTime + nudge)
          break
        }

        case 'g':
        case 'G': {
          e.preventDefault()
          useSceneStore.getState().setGizmoMode('translate')
          break
        }

        case 'r':
        case 'R': {
          e.preventDefault()
          useSceneStore.getState().setGizmoMode('rotate')
          break
        }

        case 'Escape': {
          if (useSceneStore.getState().gizmoMode !== 'off') {
            e.preventDefault()
            useSceneStore.getState().setGizmoMode('off')
          }
          break
        }
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])
}
