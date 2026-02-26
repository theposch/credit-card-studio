import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type {
  AnimationBlock,
  AnimationMode,
  BlockEndpoint,
  EasingType,
  ViewportSnapshot,
} from '@/types/animation'
import type { AnimationPresetBlock } from '@/constants/animationPresets'
import { easingFunctions } from '@/lib/animation/easing'
import { interpolateSnapshots, rebasePresetBlocks } from '@/lib/animation/interpolate'

/**
 * Keyframe Store (Block Model)
 *
 * Single source of truth for all animation data and playback state.
 * Pure Zustand store — no React, no Three.js, no DOM.
 *
 * Architecture:
 * - Blocks are always sorted by startTime
 * - getDuration() is computed (not stored) to avoid sync issues
 * - getSnapshotAtTime() is a pure helper called imperatively by the 3D layer
 * - Gaps between blocks hold at the previous block's endSnapshot
 * - Auto-select: when blocks exist, an endpoint is always selected (Rotato-style).
 *   Proximity determines which: setCurrentTime auto-selects the nearest endpoint.
 */

interface KeyframeState {
  // Animation data
  blocks: AnimationBlock[]

  // Playback
  currentTime: number
  isPlaying: boolean
  isLooping: boolean
  playbackRate: number

  // UI state
  mode: AnimationMode
  selectedBlockId: string | null
  selectedEndpoint: BlockEndpoint | null

  // Computed
  getDuration: () => number
  getSnapshotAtTime: (time: number) => ViewportSnapshot | null

  // Block CRUD
  addBlock: (
    startTime: number,
    endTime: number,
    snapshot: ViewportSnapshot,
    easing?: EasingType
  ) => string
  removeBlock: (id: string) => void
  updateBlockTimes: (id: string, startTime: number, endTime: number) => void
  updateBlockEasing: (id: string, easing: EasingType) => void
  updateBlockStartSnapshot: (id: string, snapshot: ViewportSnapshot) => void
  updateBlockEndSnapshot: (id: string, snapshot: ViewportSnapshot) => void
  selectBlock: (id: string | null, endpoint?: BlockEndpoint) => void
  duplicateBlock: (id: string) => string | null
  reverseBlock: (id: string) => void
  clearAllBlocks: () => void
  applyPreset: (presetBlocks: AnimationPresetBlock[]) => void

  // Playback
  play: () => void
  pause: () => void
  stop: () => void
  setCurrentTime: (t: number) => void
  toggleLoop: () => void
  setPlaybackRate: (rate: number) => void
  startScrubbing: () => void
  stopScrubbing: () => void

  // Reset
  reset: () => void
}

/**
 * Find the nearest block endpoint to a given time.
 * Returns { blockId, endpoint } or null if no blocks exist.
 * Used by setCurrentTime to auto-select the closest endpoint (Rotato-style).
 */
function findNearestEndpoint(
  blocks: AnimationBlock[],
  time: number
): { blockId: string; endpoint: BlockEndpoint } | null {
  if (blocks.length === 0) return null

  const first = blocks[0]
  if (!first) return null

  let bestId = first.id
  let bestEndpoint: BlockEndpoint = 'start'
  let bestDist = Infinity

  for (const block of blocks) {
    const startDist = Math.abs(time - block.startTime)
    const endDist = Math.abs(time - block.endTime)

    if (startDist < bestDist) {
      bestDist = startDist
      bestId = block.id
      bestEndpoint = 'start'
    }
    // Use <= so that when equidistant, 'end' wins (more common edit target)
    if (endDist <= bestDist) {
      bestDist = endDist
      bestId = block.id
      bestEndpoint = 'end'
    }
  }

  return { blockId: bestId, endpoint: bestEndpoint }
}

const INITIAL_STATE = {
  blocks: [] as AnimationBlock[],
  currentTime: 0,
  isPlaying: false,
  isLooping: false,
  playbackRate: 1,
  mode: 'idle' as AnimationMode,
  selectedBlockId: null as string | null,
  selectedEndpoint: null as BlockEndpoint | null,
}

export const useKeyframeStore = create<KeyframeState>()(
  immer((set, get) => ({
    ...INITIAL_STATE,

    getDuration: () => {
      const { blocks } = get()
      const last = blocks[blocks.length - 1]
      return last?.endTime ?? 0
    },

    addBlock: (startTime, endTime, snapshot, easing = 'easeInOut') => {
      const id = crypto.randomUUID()
      const newBlock: AnimationBlock = {
        id,
        startTime,
        endTime,
        startSnapshot: snapshot,
        endSnapshot: snapshot, // hold block — both endpoints start identical
        easing,
      }
      set((state) => {
        state.blocks.push(newBlock)
        state.blocks.sort((a, b) => a.startTime - b.startTime)
      })
      return id
    },

    removeBlock: (id) => {
      set((state) => {
        state.blocks = state.blocks.filter((b) => b.id !== id)
        if (state.selectedBlockId === id) {
          // Auto-select nearest remaining block, or clear if none left
          const nearest = findNearestEndpoint(state.blocks, state.currentTime)
          state.selectedBlockId = nearest?.blockId ?? null
          state.selectedEndpoint = nearest?.endpoint ?? null
        }
      })
    },

    updateBlockTimes: (id, startTime, endTime) => {
      // Enforce: endTime must be at least MIN_BLOCK_DURATION ahead of startTime
      const MIN_BLOCK_DURATION = 0.1
      const clampedEnd = Math.max(endTime, startTime + MIN_BLOCK_DURATION)
      set((state) => {
        const block = state.blocks.find((b) => b.id === id)
        if (block) {
          block.startTime = startTime
          block.endTime = clampedEnd
        }
        state.blocks.sort((a, b) => a.startTime - b.startTime)
      })
    },

    updateBlockEasing: (id, easing) => {
      set((state) => {
        const block = state.blocks.find((b) => b.id === id)
        if (block) block.easing = easing
      })
    },

    updateBlockStartSnapshot: (id, snapshot) => {
      set((state) => {
        const block = state.blocks.find((b) => b.id === id)
        if (block) block.startSnapshot = snapshot
      })
    },

    updateBlockEndSnapshot: (id, snapshot) => {
      set((state) => {
        const block = state.blocks.find((b) => b.id === id)
        if (block) block.endSnapshot = snapshot
      })
    },

    selectBlock: (id, endpoint) => {
      set((state) => {
        // When blocks exist, prevent full deselection (Rotato-style: always selected)
        if (id === null && state.blocks.length > 0) {
          const nearest = findNearestEndpoint(state.blocks, state.currentTime)
          if (nearest) {
            state.selectedBlockId = nearest.blockId
            state.selectedEndpoint = nearest.endpoint
          }
          return
        }
        state.selectedBlockId = id
        state.selectedEndpoint = endpoint ?? null
        // If an endpoint was selected, move currentTime to that endpoint's time
        // so the viewport shows the correct pose for editing.
        if (id !== null && endpoint !== undefined) {
          const block = state.blocks.find((b) => b.id === id)
          if (block) {
            state.currentTime = endpoint === 'start' ? block.startTime : block.endTime
          }
        }
      })
    },

    duplicateBlock: (id) => {
      const source = get().blocks.find((b) => b.id === id)
      if (!source) return null

      const duration = source.endTime - source.startTime
      const newId = crypto.randomUUID()
      const newBlock: AnimationBlock = {
        id: newId,
        startTime: source.endTime,
        endTime: source.endTime + duration,
        startSnapshot: { ...source.startSnapshot },
        endSnapshot: { ...source.endSnapshot },
        easing: source.easing,
      }
      set((state) => {
        state.blocks.push(newBlock)
        state.blocks.sort((a, b) => a.startTime - b.startTime)
        state.selectedBlockId = newId
        state.selectedEndpoint = 'end'
        state.currentTime = newBlock.endTime
      })
      return newId
    },

    reverseBlock: (id) => {
      set((state) => {
        const block = state.blocks.find((b) => b.id === id)
        if (!block) return
        const temp = block.startSnapshot
        block.startSnapshot = block.endSnapshot
        block.endSnapshot = temp
      })
    },

    clearAllBlocks: () => {
      set((state) => {
        state.blocks = []
        state.selectedBlockId = null
        state.selectedEndpoint = null
      })
    },

    applyPreset: (presetBlocks) => {
      if (presetBlocks.length === 0) return

      set((state) => {
        state.isPlaying = false
        state.mode = 'idle'

        const lastExisting = state.blocks[state.blocks.length - 1]
        let cursor = lastExisting?.endTime ?? 0

        const resolved = lastExisting
          ? rebasePresetBlocks(presetBlocks, lastExisting.endSnapshot)
          : presetBlocks

        let lastNewId: string | null = null
        for (const pb of resolved) {
          const id = crypto.randomUUID()
          state.blocks.push({
            id,
            startTime: cursor,
            endTime: cursor + pb.duration,
            startSnapshot: { ...pb.startSnapshot },
            endSnapshot: { ...pb.endSnapshot },
            easing: pb.easing,
          })
          cursor += pb.duration
          lastNewId = id
        }

        state.blocks.sort((a, b) => a.startTime - b.startTime)

        if (lastNewId) {
          const lastNew = state.blocks.find((b) => b.id === lastNewId)
          if (lastNew) {
            state.selectedBlockId = lastNew.id
            state.selectedEndpoint = 'end'
            state.currentTime = lastNew.endTime
          }
        }
      })
    },

    play: () => {
      set((state) => {
        state.mode = 'playing'
        state.isPlaying = true
      })
    },

    pause: () => {
      set((state) => {
        state.mode = 'idle'
        state.isPlaying = false
        // Auto-select nearest endpoint where playback stopped
        if (state.blocks.length > 0) {
          const nearest = findNearestEndpoint(state.blocks, state.currentTime)
          if (nearest) {
            state.selectedBlockId = nearest.blockId
            state.selectedEndpoint = nearest.endpoint
          }
        }
      })
    },

    stop: () => {
      set((state) => {
        state.mode = 'idle'
        state.isPlaying = false
        state.currentTime = 0
        // Auto-select nearest endpoint (first block's start at time 0)
        if (state.blocks.length > 0) {
          const nearest = findNearestEndpoint(state.blocks, 0)
          if (nearest) {
            state.selectedBlockId = nearest.blockId
            state.selectedEndpoint = nearest.endpoint
          }
        }
      })
    },

    setCurrentTime: (t) => {
      set((state) => {
        state.currentTime = t
        // Auto-select nearest endpoint when not playing (Rotato-style proximity)
        if (state.mode !== 'playing' && state.blocks.length > 0) {
          const nearest = findNearestEndpoint(state.blocks, t)
          if (nearest) {
            state.selectedBlockId = nearest.blockId
            state.selectedEndpoint = nearest.endpoint
          }
        }
      })
    },

    toggleLoop: () => {
      set((state) => {
        state.isLooping = !state.isLooping
      })
    },

    setPlaybackRate: (rate) => {
      set((state) => {
        state.playbackRate = rate
      })
    },

    startScrubbing: () => {
      set((state) => {
        state.mode = 'scrubbing'
      })
    },

    stopScrubbing: () => {
      set((state) => {
        state.mode = 'idle'
        if (state.blocks.length > 0) {
          const nearest = findNearestEndpoint(state.blocks, state.currentTime)
          if (nearest) {
            state.selectedBlockId = nearest.blockId
            state.selectedEndpoint = nearest.endpoint
          }
        }
      })
    },

    reset: () => {
      set((state) => {
        // Spread INITIAL_STATE but override blocks with a fresh array
        // to avoid sharing the INITIAL_STATE.blocks reference across resets.
        Object.assign(state, { ...INITIAL_STATE, blocks: [] })
      })
    },

    getSnapshotAtTime: (time) => {
      /**
       * Overlapping blocks are allowed but not validated.
       * When blocks overlap, the first block by startTime wins:
       * the iteration order means the earlier block's range is checked first.
       * Timeline drag constraints (MIN_BLOCK_DURATION) prevent zero-width blocks.
       */
      const { blocks } = get()

      if (blocks.length === 0) return null

      const first = blocks[0]
      const last = blocks[blocks.length - 1]

      if (!first || !last) return null

      // Before the first block — hold at its startSnapshot
      if (time <= first.startTime) return first.startSnapshot

      // After the last block — hold at its endSnapshot
      if (time >= last.endTime) return last.endSnapshot

      // Find which block the time falls in (or detect a gap)
      for (let i = 0; i < blocks.length; i++) {
        const block = blocks[i]
        if (!block) continue

        // Inside this block
        if (time >= block.startTime && time <= block.endTime) {
          const blockDuration = block.endTime - block.startTime
          if (blockDuration <= 0) return block.startSnapshot

          if (time === block.startTime) return block.startSnapshot
          if (time === block.endTime) return block.endSnapshot

          const rawT = (time - block.startTime) / blockDuration
          const easedT = easingFunctions[block.easing](rawT)
          return interpolateSnapshots(block.startSnapshot, block.endSnapshot, easedT)
        }

        // In a gap between this block and the next
        const nextBlock = blocks[i + 1]
        if (nextBlock && time > block.endTime && time < nextBlock.startTime) {
          // Hold at the end of the previous block
          return block.endSnapshot
        }
      }

      // Fallback (should not be reached)
      return last.endSnapshot
    },
  }))
)
