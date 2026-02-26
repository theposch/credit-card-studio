import { create } from 'zustand'
import type { ViewportSnapshot } from '@/types/animation'
import { useKeyframeStore } from '@/stores/keyframeStore'

/**
 * Snapshot Bridge Store
 *
 * Minimal bridge between the 3D layer and the UI layer.
 * The 3D layer registers capture and apply functions on mount;
 * the UI layer calls them to read/write the current viewport state.
 *
 * This is the only crossing point between the two layers.
 */

interface SnapshotBridgeState {
  captureSnapshot: (() => ViewportSnapshot) | null
  setCaptureSnapshot: (fn: (() => ViewportSnapshot) | null) => void
  applySnapshot: ((snapshot: ViewportSnapshot) => void) | null
  setApplySnapshot: (fn: ((snapshot: ViewportSnapshot) => void) | null) => void
}

export const useSnapshotBridgeStore = create<SnapshotBridgeState>((set) => ({
  captureSnapshot: null,
  setCaptureSnapshot: (fn) => set({ captureSnapshot: fn }),
  applySnapshot: null,
  setApplySnapshot: (fn) => set({ applySnapshot: fn }),
}))

/**
 * Commit the current viewport to whatever endpoint is selected.
 * Shared between Timeline, AnimationPanel, and useAnimationShortcuts.
 */
export function commitActiveEndpointToStore() {
  const capture = useSnapshotBridgeStore.getState().captureSnapshot
  if (!capture) return

  const {
    selectedBlockId,
    selectedEndpoint,
    updateBlockStartSnapshot,
    updateBlockEndSnapshot,
  } = useKeyframeStore.getState()
  if (!selectedBlockId || !selectedEndpoint) return

  const snapshot = capture()
  if (selectedEndpoint === 'start') {
    updateBlockStartSnapshot(selectedBlockId, snapshot)
  } else {
    updateBlockEndSnapshot(selectedBlockId, snapshot)
  }
}
