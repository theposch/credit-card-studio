import { describe, it, expect, beforeEach } from 'vitest'
import { useKeyframeStore } from './keyframeStore'
import type { ViewportSnapshot } from '@/types/animation'
import type { AnimationPresetBlock } from '@/constants/animationPresets'

// ---------------------------------------------------------------------------
// Fixtures (spherical ViewportSnapshot)
// ---------------------------------------------------------------------------

const snapA: ViewportSnapshot = {
  orbitDistance: 12,
  orbitAzimuth: 0,
  orbitPolar: Math.PI / 2,
  orbitTarget: [0, 0, 0],
  cameraFov: 45,
  cardRotation: [0, 0, 0],
  cardPosition: [0, 0, 0],
}

const snapB: ViewportSnapshot = {
  orbitDistance: 12,
  orbitAzimuth: Math.PI / 2,
  orbitPolar: Math.PI / 2,
  orbitTarget: [1, 2, 3],
  cameraFov: 60,
  cardRotation: [0, Math.PI, 0],
  cardPosition: [1, 2, 3],
}

const snapC: ViewportSnapshot = {
  orbitDistance: 12,
  orbitAzimuth: Math.PI / 4,
  orbitPolar: Math.PI / 3,
  orbitTarget: [0, 1, 0],
  cameraFov: 50,
  cardRotation: [0, Math.PI * 2, 0],
  cardPosition: [0, 1, 0],
}

function getState() {
  return useKeyframeStore.getState()
}

function firstBlock() {
  const block = getState().blocks[0]
  if (!block) throw new Error('Expected at least one block')
  return block
}

function blockAt(index: number) {
  const block = getState().blocks[index]
  if (!block) throw new Error(`Expected block at index ${index}`)
  return block
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('keyframeStore (block model)', () => {
  beforeEach(() => {
    getState().reset()
  })

  // -------------------------------------------------------------------------
  // Block CRUD
  // -------------------------------------------------------------------------

  describe('Block CRUD', () => {
    it('starts with no blocks', () => {
      expect(getState().blocks).toEqual([])
    })

    it('addBlock returns an id and inserts a block', () => {
      const id = getState().addBlock(0, 2, snapA)
      expect(typeof id).toBe('string')
      expect(id.length).toBeGreaterThan(0)
      expect(getState().blocks).toHaveLength(1)
      expect(firstBlock().startTime).toBe(0)
      expect(firstBlock().endTime).toBe(2)
    })

    it('addBlock sets both endpoints to the same snapshot (hold block)', () => {
      getState().addBlock(0, 2, snapA)
      expect(firstBlock().startSnapshot).toEqual(snapA)
      expect(firstBlock().endSnapshot).toEqual(snapA)
    })

    it('addBlock defaults easing to easeInOut', () => {
      getState().addBlock(0, 2, snapA)
      expect(firstBlock().easing).toBe('easeInOut')
    })

    it('addBlock accepts custom easing', () => {
      getState().addBlock(0, 2, snapA, 'linear')
      expect(firstBlock().easing).toBe('linear')
    })

    it('blocks are always sorted by startTime', () => {
      getState().addBlock(4, 6, snapC)
      getState().addBlock(0, 2, snapA)
      getState().addBlock(8, 10, snapB)

      const times = getState().blocks.map((b) => b.startTime)
      expect(times).toEqual([0, 4, 8])
    })

    it('removeBlock deletes the block', () => {
      const id = getState().addBlock(0, 2, snapA)
      getState().addBlock(4, 6, snapB)
      expect(getState().blocks).toHaveLength(2)

      getState().removeBlock(id)
      expect(getState().blocks).toHaveLength(1)
      expect(firstBlock().startTime).toBe(4)
    })

    it('removeBlock clears selection if deleted block was selected', () => {
      const id = getState().addBlock(0, 2, snapA)
      getState().selectBlock(id, 'start')
      expect(getState().selectedBlockId).toBe(id)

      getState().removeBlock(id)
      expect(getState().selectedBlockId).toBeNull()
      expect(getState().selectedEndpoint).toBeNull()
    })

    it('updateBlockTimes updates startTime and endTime', () => {
      const id = getState().addBlock(0, 2, snapA)
      getState().updateBlockTimes(id, 1, 5)
      expect(firstBlock().startTime).toBe(1)
      expect(firstBlock().endTime).toBe(5)
    })

    it('updateBlockTimes re-sorts blocks by startTime', () => {
      getState().addBlock(0, 2, snapA)
      const id = getState().addBlock(4, 6, snapB)
      getState().updateBlockTimes(id, 1, 3)

      const times = getState().blocks.map((b) => b.startTime)
      expect(times).toEqual([1, 0].sort((a, b) => a - b))
    })

    it('updateBlockEasing updates the easing', () => {
      const id = getState().addBlock(0, 2, snapA)
      getState().updateBlockEasing(id, 'easeInCubic')
      expect(firstBlock().easing).toBe('easeInCubic')
    })

    it('updateBlockStartSnapshot updates start snapshot only', () => {
      const id = getState().addBlock(0, 2, snapA)
      getState().updateBlockStartSnapshot(id, snapB)
      expect(firstBlock().startSnapshot).toEqual(snapB)
      expect(firstBlock().endSnapshot).toEqual(snapA) // end unchanged
    })

    it('updateBlockEndSnapshot updates end snapshot only', () => {
      const id = getState().addBlock(0, 2, snapA)
      getState().updateBlockEndSnapshot(id, snapB)
      expect(firstBlock().endSnapshot).toEqual(snapB)
      expect(firstBlock().startSnapshot).toEqual(snapA) // start unchanged
    })

    it('clearAllBlocks removes all blocks', () => {
      getState().addBlock(0, 2, snapA)
      getState().addBlock(4, 6, snapB)
      getState().clearAllBlocks()
      expect(getState().blocks).toEqual([])
    })

    it('reset restores all state to defaults', () => {
      getState().addBlock(0, 2, snapA)
      getState().addBlock(4, 6, snapB)
      getState().play()
      getState().setCurrentTime(1.5)
      getState().setPlaybackRate(2)
      getState().toggleLoop()
      getState().selectBlock(blockAt(0).id, 'start')

      getState().reset()
      expect(getState().blocks).toEqual([])
      expect(getState().currentTime).toBe(0)
      expect(getState().isPlaying).toBe(false)
      expect(getState().isLooping).toBe(false)
      expect(getState().playbackRate).toBe(1)
      expect(getState().mode).toBe('idle')
      expect(getState().selectedBlockId).toBeNull()
      expect(getState().selectedEndpoint).toBeNull()
    })
  })

  // -------------------------------------------------------------------------
  // Block selection
  // -------------------------------------------------------------------------

  describe('Block selection', () => {
    it('selectBlock sets selectedBlockId and selectedEndpoint', () => {
      const id = getState().addBlock(0, 2, snapA)
      getState().selectBlock(id, 'start')
      expect(getState().selectedBlockId).toBe(id)
      expect(getState().selectedEndpoint).toBe('start')
    })

    it('selectBlock with end sets endpoint to end', () => {
      const id = getState().addBlock(0, 2, snapA)
      getState().selectBlock(id, 'end')
      expect(getState().selectedEndpoint).toBe('end')
    })

    it('selectBlock with no endpoint sets endpoint to null', () => {
      const id = getState().addBlock(0, 2, snapA)
      getState().selectBlock(id)
      expect(getState().selectedBlockId).toBe(id)
      expect(getState().selectedEndpoint).toBeNull()
    })

    it('selectBlock(null) auto-selects nearest endpoint when blocks exist', () => {
      const id = getState().addBlock(0, 2, snapA)
      getState().selectBlock(id, 'end')
      getState().selectBlock(null)
      // Rotato-style: cannot deselect when blocks exist, auto-selects nearest
      expect(getState().selectedBlockId).toBe(id)
      expect(getState().selectedEndpoint).not.toBeNull()
    })

    it('selectBlock(null) clears selection when no blocks exist', () => {
      getState().selectBlock(null)
      expect(getState().selectedBlockId).toBeNull()
      expect(getState().selectedEndpoint).toBeNull()
    })

    it('selectBlock sets currentTime to startTime when endpoint is start', () => {
      const id = getState().addBlock(3, 7, snapA)
      getState().selectBlock(id, 'start')
      expect(getState().currentTime).toBe(3)
    })

    it('selectBlock sets currentTime to endTime when endpoint is end', () => {
      const id = getState().addBlock(3, 7, snapA)
      getState().selectBlock(id, 'end')
      expect(getState().currentTime).toBe(7)
    })

    it('selectBlock with no endpoint does not change currentTime', () => {
      getState().setCurrentTime(1.5)
      const id = getState().addBlock(3, 7, snapA)
      getState().selectBlock(id)
      expect(getState().currentTime).toBe(1.5)
    })
  })

  // -------------------------------------------------------------------------
  // getDuration
  // -------------------------------------------------------------------------

  describe('getDuration', () => {
    it('returns 0 when no blocks', () => {
      expect(getState().getDuration()).toBe(0)
    })

    it('returns last block endTime', () => {
      getState().addBlock(0, 2, snapA)
      getState().addBlock(4, 7, snapB)
      expect(getState().getDuration()).toBe(7)
    })

    it('updates when blocks are added/removed', () => {
      const id = getState().addBlock(0, 2, snapA)
      getState().addBlock(4, 6, snapB)
      expect(getState().getDuration()).toBe(6)

      getState().removeBlock(id)
      expect(getState().getDuration()).toBe(6)
    })

    it('returns 0 after clearAllBlocks', () => {
      getState().addBlock(0, 2, snapA)
      getState().addBlock(4, 7, snapB)
      getState().clearAllBlocks()
      expect(getState().getDuration()).toBe(0)
    })
  })

  // -------------------------------------------------------------------------
  // getSnapshotAtTime
  // -------------------------------------------------------------------------

  describe('getSnapshotAtTime', () => {
    it('returns null with no blocks', () => {
      expect(getState().getSnapshotAtTime(1)).toBeNull()
    })

    it('returns first block startSnapshot when time is before first block', () => {
      getState().addBlock(2, 4, snapA)
      const result = getState().getSnapshotAtTime(0)
      expect(result).toEqual(snapA)
    })

    it('returns last block endSnapshot when time is after last block', () => {
      getState().addBlock(0, 2, snapA)
      getState().addBlock(4, 6, snapB)
      const result = getState().getSnapshotAtTime(10)
      expect(result).toEqual(snapB)
    })

    it('returns startSnapshot at block start (t=0 within block)', () => {
      getState().addBlock(2, 4, snapA)
      // Override endSnapshot so they differ
      const id = blockAt(0).id
      getState().updateBlockEndSnapshot(id, snapB)
      const result = getState().getSnapshotAtTime(2)
      expect(result).toEqual(snapA)
    })

    it('returns endSnapshot at block end (t=1 within block)', () => {
      getState().addBlock(2, 4, snapA)
      const id = blockAt(0).id
      getState().updateBlockEndSnapshot(id, snapB)
      const result = getState().getSnapshotAtTime(4)
      expect(result).toEqual(snapB)
    })

    it('interpolates inside a block at midpoint', () => {
      getState().addBlock(0, 2, snapA)
      const id = blockAt(0).id
      getState().updateBlockEasing(id, 'linear')
      getState().updateBlockEndSnapshot(id, snapB)
      // snapA.cameraFov = 45, snapB.cameraFov = 60, midpoint linear = 52.5
      const result = getState().getSnapshotAtTime(1)
      expect(result?.cameraFov).toBeCloseTo(52.5, 1)
    })

    it('holds at previous block endSnapshot in a gap between blocks', () => {
      getState().addBlock(0, 2, snapA)
      const id1 = blockAt(0).id
      getState().updateBlockEndSnapshot(id1, snapB)
      getState().addBlock(5, 8, snapC)
      // Time 3 is in the gap between block 1 (ends at 2) and block 2 (starts at 5)
      const result = getState().getSnapshotAtTime(3)
      expect(result).toEqual(snapB)
    })

    it('does not interpolate between blocks — holds at gap', () => {
      getState().addBlock(0, 2, snapA)
      const id1 = blockAt(0).id
      getState().updateBlockEndSnapshot(id1, snapB)
      getState().addBlock(5, 8, snapC)
      // Time 4.9 is still in the gap
      const result = getState().getSnapshotAtTime(4.9)
      expect(result).toEqual(snapB)
    })

    it('handles a single-snapshot hold block (start === end)', () => {
      getState().addBlock(0, 2, snapA)
      // Both start and end are snapA — should return snapA throughout
      const result = getState().getSnapshotAtTime(1)
      expect(result).toEqual(snapA)
    })
  })

  // -------------------------------------------------------------------------
  // Playback state machine (unchanged from previous model)
  // -------------------------------------------------------------------------

  describe('Playback state machine', () => {
    it('starts in idle mode', () => {
      expect(getState().mode).toBe('idle')
      expect(getState().isPlaying).toBe(false)
    })

    it('play sets mode to playing', () => {
      getState().play()
      expect(getState().mode).toBe('playing')
      expect(getState().isPlaying).toBe(true)
    })

    it('pause sets mode to idle', () => {
      getState().play()
      getState().pause()
      expect(getState().mode).toBe('idle')
      expect(getState().isPlaying).toBe(false)
    })

    it('stop pauses and seeks to 0', () => {
      getState().setCurrentTime(2.5)
      getState().play()
      getState().stop()
      expect(getState().mode).toBe('idle')
      expect(getState().isPlaying).toBe(false)
      expect(getState().currentTime).toBe(0)
    })

    it('toggleLoop toggles isLooping', () => {
      expect(getState().isLooping).toBe(false)
      getState().toggleLoop()
      expect(getState().isLooping).toBe(true)
      getState().toggleLoop()
      expect(getState().isLooping).toBe(false)
    })

    it('setPlaybackRate sets the rate', () => {
      getState().setPlaybackRate(0.5)
      expect(getState().playbackRate).toBe(0.5)
      getState().setPlaybackRate(2)
      expect(getState().playbackRate).toBe(2)
    })

    it('startScrubbing sets mode to scrubbing', () => {
      getState().startScrubbing()
      expect(getState().mode).toBe('scrubbing')
    })

    it('stopScrubbing sets mode to idle', () => {
      getState().startScrubbing()
      getState().stopScrubbing()
      expect(getState().mode).toBe('idle')
    })

    it('stopScrubbing auto-selects nearest endpoint when blocks exist', () => {
      getState().addBlock(0, 1, snapA)
      getState().addBlock(2, 3, snapB)
      getState().setCurrentTime(2.8)
      getState().startScrubbing()
      getState().stopScrubbing()

      expect(getState().selectedBlockId).not.toBeNull()
      expect(getState().selectedEndpoint).toBe('end')
    })

    it('setCurrentTime updates currentTime', () => {
      getState().setCurrentTime(1.5)
      expect(getState().currentTime).toBe(1.5)
    })
  })

  describe('Auto-select (Rotato-style proximity)', () => {
    it('setCurrentTime auto-selects nearest endpoint when idle', () => {
      getState().addBlock(0, 2, snapA)
      getState().addBlock(4, 6, snapB)
      // Seek near start of first block
      getState().setCurrentTime(0.3)
      expect(getState().selectedEndpoint).toBe('start')
      // Seek near end of first block
      getState().setCurrentTime(1.8)
      expect(getState().selectedEndpoint).toBe('end')
      // Seek near start of second block
      getState().setCurrentTime(4.2)
      expect(getState().selectedEndpoint).toBe('start')
    })

    it('setCurrentTime does NOT auto-select during playback', () => {
      const id = getState().addBlock(0, 4, snapA)
      getState().selectBlock(id, 'end')
      getState().play()
      getState().setCurrentTime(0.1)
      // Selection should remain on end (not switch to start)
      expect(getState().selectedEndpoint).toBe('end')
    })

    it('pause auto-selects nearest endpoint', () => {
      getState().addBlock(0, 4, snapA)
      getState().play()
      getState().setCurrentTime(0.5)
      getState().pause()
      expect(getState().selectedEndpoint).toBe('start')
    })

    it('stop auto-selects nearest endpoint at time 0', () => {
      getState().addBlock(0, 4, snapA)
      getState().play()
      getState().setCurrentTime(3.5)
      getState().stop()
      expect(getState().selectedEndpoint).toBe('start')
      expect(getState().currentTime).toBe(0)
    })

    it('removeBlock auto-selects nearest remaining block', () => {
      const idA = getState().addBlock(0, 2, snapA)
      getState().addBlock(4, 6, snapB)
      getState().selectBlock(idA, 'end')
      getState().removeBlock(idA)
      // Should auto-select nearest endpoint of remaining block
      expect(getState().selectedBlockId).not.toBeNull()
      expect(getState().selectedEndpoint).not.toBeNull()
    })

    it('removeBlock clears selection when no blocks remain', () => {
      const id = getState().addBlock(0, 2, snapA)
      getState().selectBlock(id, 'end')
      getState().removeBlock(id)
      expect(getState().selectedBlockId).toBeNull()
      expect(getState().selectedEndpoint).toBeNull()
    })
  })

  // -------------------------------------------------------------------------
  // duplicateBlock
  // -------------------------------------------------------------------------

  describe('duplicateBlock', () => {
    it('creates a new block after the original', () => {
      const id = getState().addBlock(0, 2, snapA)
      getState().updateBlockEndSnapshot(id, snapB)

      const newId = getState().duplicateBlock(id)
      expect(newId).not.toBeNull()
      expect(getState().blocks).toHaveLength(2)

      const newBlock = getState().blocks.find((b) => b.id === newId)
      expect(newBlock).toBeDefined()
      expect(newBlock?.startTime).toBe(2)
      expect(newBlock?.endTime).toBe(4)
    })

    it('copies snapshots and easing from the original', () => {
      const id = getState().addBlock(0, 2, snapA, 'easeInCubic')
      getState().updateBlockEndSnapshot(id, snapB)

      const newId = getState().duplicateBlock(id)
      expect(newId).not.toBeNull()
      const newBlock = getState().blocks.find((b) => b.id === newId)
      expect(newBlock).toBeDefined()

      expect(newBlock?.startSnapshot).toEqual(snapA)
      expect(newBlock?.endSnapshot).toEqual(snapB)
      expect(newBlock?.easing).toBe('easeInCubic')
    })

    it('creates a distinct id from the original', () => {
      const id = getState().addBlock(0, 2, snapA)
      const newId = getState().duplicateBlock(id)
      expect(newId).not.toBe(id)
    })

    it('selects the new block end endpoint', () => {
      const id = getState().addBlock(0, 2, snapA)
      const newId = getState().duplicateBlock(id)
      expect(newId).not.toBeNull()

      expect(getState().selectedBlockId).toBe(newId)
      expect(getState().selectedEndpoint).toBe('end')
    })

    it('returns null for non-existent block', () => {
      const result = getState().duplicateBlock('nonexistent')
      expect(result).toBeNull()
      expect(getState().blocks).toHaveLength(0)
    })

    it('preserves original block unchanged', () => {
      const id = getState().addBlock(0, 2, snapA, 'easeOut')
      getState().updateBlockEndSnapshot(id, snapB)

      getState().duplicateBlock(id)
      const original = getState().blocks.find((b) => b.id === id)
      expect(original).toBeDefined()

      expect(original?.startTime).toBe(0)
      expect(original?.endTime).toBe(2)
      expect(original?.startSnapshot).toEqual(snapA)
      expect(original?.endSnapshot).toEqual(snapB)
      expect(original?.easing).toBe('easeOut')
    })
  })

  // -------------------------------------------------------------------------
  // reverseBlock
  // -------------------------------------------------------------------------

  describe('reverseBlock', () => {
    it('swaps start and end snapshots', () => {
      const id = getState().addBlock(0, 2, snapA)
      getState().updateBlockEndSnapshot(id, snapB)

      getState().reverseBlock(id)
      const block = firstBlock()

      expect(block.startSnapshot).toEqual(snapB)
      expect(block.endSnapshot).toEqual(snapA)
    })

    it('does not change times or easing', () => {
      const id = getState().addBlock(1, 5, snapA, 'easeInCubic')
      getState().updateBlockEndSnapshot(id, snapB)

      getState().reverseBlock(id)
      const block = firstBlock()

      expect(block.startTime).toBe(1)
      expect(block.endTime).toBe(5)
      expect(block.easing).toBe('easeInCubic')
    })

    it('does nothing for non-existent block', () => {
      getState().addBlock(0, 2, snapA)
      getState().reverseBlock('nonexistent')
      expect(firstBlock().startSnapshot).toEqual(snapA)
      expect(firstBlock().endSnapshot).toEqual(snapA)
    })

    it('is a no-op on a hold block (start === end)', () => {
      const id = getState().addBlock(0, 2, snapA)
      getState().reverseBlock(id)
      expect(firstBlock().startSnapshot).toEqual(snapA)
      expect(firstBlock().endSnapshot).toEqual(snapA)
    })

    it('double reverse restores original state', () => {
      const id = getState().addBlock(0, 2, snapA)
      getState().updateBlockEndSnapshot(id, snapB)

      getState().reverseBlock(id)
      getState().reverseBlock(id)

      expect(firstBlock().startSnapshot).toEqual(snapA)
      expect(firstBlock().endSnapshot).toEqual(snapB)
    })
  })

  // -------------------------------------------------------------------------
  // applyPreset
  // -------------------------------------------------------------------------

  describe('applyPreset', () => {
    const presetBlocks: AnimationPresetBlock[] = [
      {
        duration: 2,
        startSnapshot: snapA,
        endSnapshot: snapB,
        easing: 'easeInOut',
      },
      {
        duration: 3,
        startSnapshot: snapB,
        endSnapshot: snapC,
        easing: 'easeOutCubic',
      },
    ]

    it('appends preset blocks to existing timeline', () => {
      getState().addBlock(0, 1, snapA)
      getState().addBlock(2, 4, snapB)
      expect(getState().blocks).toHaveLength(2)

      getState().applyPreset(presetBlocks)
      expect(getState().blocks).toHaveLength(4)
    })

    it('chains preset times after the last existing block', () => {
      getState().addBlock(0, 3, snapA)
      getState().applyPreset(presetBlocks)
      // Existing block: 0-3, then preset block 1: 3-5, preset block 2: 5-8
      expect(blockAt(1).startTime).toBe(3)
      expect(blockAt(1).endTime).toBe(5)
      expect(blockAt(2).startTime).toBe(5)
      expect(blockAt(2).endTime).toBe(8)
    })

    it('starts at 0 when timeline is empty', () => {
      getState().applyPreset(presetBlocks)
      expect(blockAt(0).startTime).toBe(0)
      expect(blockAt(0).endTime).toBe(2)
      expect(blockAt(1).startTime).toBe(2)
      expect(blockAt(1).endTime).toBe(5)
    })

    it('preserves easing from preset blocks', () => {
      getState().applyPreset(presetBlocks)
      expect(blockAt(0).easing).toBe('easeInOut')
      expect(blockAt(1).easing).toBe('easeOutCubic')
    })

    it('selects the last appended block end endpoint', () => {
      getState().addBlock(0, 1, snapA)
      getState().applyPreset(presetBlocks)
      const lastBlock = blockAt(2)
      expect(getState().selectedBlockId).toBe(lastBlock.id)
      expect(getState().selectedEndpoint).toBe('end')
    })

    it('stops playback if playing', () => {
      getState().play()
      getState().applyPreset(presetBlocks)
      expect(getState().isPlaying).toBe(false)
      expect(getState().mode).toBe('idle')
    })

    it('handles a single-block preset on empty timeline', () => {
      const single: AnimationPresetBlock[] = [
        { duration: 1.5, startSnapshot: snapA, endSnapshot: snapB, easing: 'linear' },
      ]
      getState().applyPreset(single)
      expect(getState().blocks).toHaveLength(1)
      expect(blockAt(0).startTime).toBe(0)
      expect(blockAt(0).endTime).toBe(1.5)
    })

    it('is a no-op for empty preset array', () => {
      getState().addBlock(0, 2, snapA)
      getState().applyPreset([])
      expect(getState().blocks).toHaveLength(1)
    })

    it('preserves snapshots on empty timeline (no rebase needed)', () => {
      getState().applyPreset(presetBlocks)
      expect(blockAt(0).startSnapshot).toEqual(snapA)
      expect(blockAt(0).endSnapshot).toEqual(snapB)
      expect(blockAt(1).startSnapshot).toEqual(snapB)
      expect(blockAt(1).endSnapshot).toEqual(snapC)
    })

    it('rebases preset snapshots to chain from previous endSnapshot', () => {
      const shifted: ViewportSnapshot = {
        orbitDistance: 15,
        orbitAzimuth: 1,
        orbitPolar: Math.PI / 2,
        orbitTarget: [0, 0, 0],
        cameraFov: 50,
        cardRotation: [0, 0.5, 0],
        cardPosition: [0, 0, 0],
      }
      const id = getState().addBlock(0, 2, snapA)
      getState().updateBlockEndSnapshot(id, shifted)

      getState().applyPreset(presetBlocks)
      const appended = blockAt(1)
      expect(appended.startSnapshot.orbitAzimuth).toBeCloseTo(shifted.orbitAzimuth)
      expect(appended.startSnapshot.orbitDistance).toBeCloseTo(shifted.orbitDistance)
      expect(appended.startSnapshot.cameraFov).toBeCloseTo(shifted.cameraFov)
      expect(appended.startSnapshot.cardRotation[1]).toBeCloseTo(shifted.cardRotation[1])
    })

    it('rebased preset preserves relative motion', () => {
      const orbitPreset: AnimationPresetBlock[] = [
        {
          duration: 2,
          startSnapshot: snapA,
          endSnapshot: { ...snapA, orbitAzimuth: Math.PI / 2 },
          easing: 'linear',
        },
      ]
      const shifted: ViewportSnapshot = { ...snapA, orbitAzimuth: 1 }
      const id = getState().addBlock(0, 2, snapA)
      getState().updateBlockEndSnapshot(id, shifted)

      getState().applyPreset(orbitPreset)
      const appended = blockAt(1)
      expect(appended.startSnapshot.orbitAzimuth).toBeCloseTo(1)
      expect(appended.endSnapshot.orbitAzimuth).toBeCloseTo(1 + Math.PI / 2)
    })
  })
})
