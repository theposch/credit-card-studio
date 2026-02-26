import { useCallback, useMemo, useRef, useState } from 'react'
import {
  Play,
  Pause,
  Square,
  Repeat,
  Plus,
  Trash2,
  SkipBack,
  SkipForward,
  Copy,
  ArrowLeftRight,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu'
import { cn } from '@/lib/utils'
import { useKeyframeStore, useSnapshotBridgeStore, commitActiveEndpointToStore } from '@/stores'
import type { BlockEndpoint } from '@/types/animation'

const BASE_PPS = 80
const MIN_ZOOM = 0.25
const MAX_ZOOM = 4
const ZOOM_STEP = 0.25
const MIN_TIMELINE_DURATION = 4
const SNAP_GRID = 0.1
const EDGE_ZONE_PX = 8 // px on each side that acts as resize handle
const MIN_BLOCK_DURATION = 0.1 // seconds

const PLAYBACK_RATES = [0.25, 0.5, 1, 1.5, 2]

function formatTime(seconds: number): string {
  return `${seconds.toFixed(2)}s`
}

function snapToGrid(time: number, shiftHeld: boolean): number {
  if (shiftHeld) return time
  return Math.round(time / SNAP_GRID) * SNAP_GRID
}

export function Timeline() {
  const blocks = useKeyframeStore((s) => s.blocks)
  const currentTime = useKeyframeStore((s) => s.currentTime)
  const isPlaying = useKeyframeStore((s) => s.isPlaying)
  const isLooping = useKeyframeStore((s) => s.isLooping)
  const playbackRate = useKeyframeStore((s) => s.playbackRate)
  const selectedBlockId = useKeyframeStore((s) => s.selectedBlockId)
  const selectedEndpoint = useKeyframeStore((s) => s.selectedEndpoint)
  const mode = useKeyframeStore((s) => s.mode)

  const {
    addBlock,
    removeBlock,
    duplicateBlock,
    reverseBlock,
    updateBlockTimes,
    selectBlock,
    play,
    pause,
    stop,
    setCurrentTime,
    toggleLoop,
    setPlaybackRate,
    startScrubbing,
    stopScrubbing,
  } = useKeyframeStore.getState()

  const captureSnapshot = useSnapshotBridgeStore((s) => s.captureSnapshot)

  const trackRef = useRef<HTMLDivElement>(null)
  const [isDraggingBlock, setIsDraggingBlock] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(1)

  const pps = BASE_PPS * zoomLevel

  const duration = useKeyframeStore((s) => s.getDuration())
  const timelineDuration = Math.max(duration + 1, MIN_TIMELINE_DURATION)

  const rulerMarks = useMemo(() => {
    const marks: number[] = []
    const step = zoomLevel >= 2 ? 0.5 : zoomLevel >= 1 ? 1 : 2
    for (let t = 0; t <= Math.ceil(timelineDuration); t += step) {
      marks.push(t)
    }
    return marks
  }, [timelineDuration, zoomLevel])

  const handleZoomIn = useCallback(() => {
    setZoomLevel((z) => Math.min(MAX_ZOOM, z + ZOOM_STEP))
  }, [])

  const handleZoomOut = useCallback(() => {
    setZoomLevel((z) => Math.max(MIN_ZOOM, z - ZOOM_STEP))
  }, [])

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (!e.metaKey && !e.ctrlKey) return
    e.preventDefault()
    setZoomLevel((z) => {
      const delta = e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP
      return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z + delta))
    })
  }, [])

  // -----------------------------------------------------------------------
  // Convert pixel X to timeline time
  // -----------------------------------------------------------------------
  const pxToTime = useCallback((px: number): number => {
    if (!trackRef.current) return 0
    const rect = trackRef.current.getBoundingClientRect()
    return Math.max(0, (px - rect.left) / pps)
  }, [pps])

  // -----------------------------------------------------------------------
  // Add animation block: appends after last block (Rotato-style).
  // Auto-selects the end endpoint so user can immediately set the end pose.
  // -----------------------------------------------------------------------
  const handleAddBlock = useCallback(() => {
    if (!captureSnapshot) return
    commitActiveEndpointToStore()

    const state = useKeyframeStore.getState()
    const lastBlock = state.blocks[state.blocks.length - 1]
    const lastEndTime = state.getDuration()
    const startTime = snapToGrid(lastEndTime, false)
    const endTime = startTime + 2

    // Chain: new block starts where the previous block ended.
    // First block uses the current camera pose.
    const snapshot = lastBlock ? lastBlock.endSnapshot : captureSnapshot()

    const id = addBlock(startTime, endTime, snapshot)
    selectBlock(id, 'end')
  }, [captureSnapshot, addBlock, selectBlock])

  // -----------------------------------------------------------------------
  // Delete the selected block
  // -----------------------------------------------------------------------
  const handleDeleteBlock = useCallback(() => {
    if (selectedBlockId) {
      removeBlock(selectedBlockId)
    }
  }, [selectedBlockId, removeBlock])

  // -----------------------------------------------------------------------
  // Toggle play/pause
  // -----------------------------------------------------------------------
  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      pause()
    } else {
      play()
    }
  }, [isPlaying, play, pause])

  // -----------------------------------------------------------------------
  // Click on track background: seek to time (auto-select picks nearest endpoint)
  // -----------------------------------------------------------------------
  const handleTrackClick = useCallback(
    (e: React.MouseEvent) => {
      if (isDraggingBlock) return
      const time = pxToTime(e.clientX)
      setCurrentTime(snapToGrid(Math.max(0, time), e.shiftKey))
    },
    [isDraggingBlock, pxToTime, setCurrentTime]
  )

  // -----------------------------------------------------------------------
  // Playhead scrubbing
  // -----------------------------------------------------------------------
  const handlePlayheadMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      startScrubbing()

      const onMouseMove = (moveEvent: MouseEvent) => {
        const time = pxToTime(moveEvent.clientX)
        setCurrentTime(snapToGrid(Math.max(0, time), moveEvent.shiftKey))
      }

      const onMouseUp = () => {
        stopScrubbing()
        window.removeEventListener('mousemove', onMouseMove)
        window.removeEventListener('mouseup', onMouseUp)
      }

      window.addEventListener('mousemove', onMouseMove)
      window.addEventListener('mouseup', onMouseUp)
    },
    [startScrubbing, stopScrubbing, setCurrentTime, pxToTime]
  )

  // -----------------------------------------------------------------------
  // Block drag helpers: find neighbor boundaries to prevent overlap
  // -----------------------------------------------------------------------

  /**
   * Returns the boundaries a block can occupy without overlapping neighbors.
   * Reads the current sorted blocks array from the store.
   */
  const getNeighborBounds = useCallback((blockId: string) => {
    const allBlocks = useKeyframeStore.getState().blocks
    const idx = allBlocks.findIndex((b) => b.id === blockId)

    // Previous block's endTime is the earliest we can start
    const prevBlock = idx > 0 ? allBlocks[idx - 1] : null
    // Next block's startTime is the latest we can end
    const nextBlock = idx < allBlocks.length - 1 ? allBlocks[idx + 1] : null

    return {
      minStart: prevBlock ? prevBlock.endTime : 0,
      maxEnd: nextBlock ? nextBlock.startTime : Infinity,
    }
  }, [])

  // -----------------------------------------------------------------------
  // Block drag handlers
  // -----------------------------------------------------------------------

  /** Body drag: move both start and end by the same delta, clamped to neighbors */
  const handleBodyDragStart = useCallback(
    (e: React.MouseEvent, blockId: string) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDraggingBlock(true)

      commitActiveEndpointToStore()

      const block = useKeyframeStore.getState().blocks.find((b) => b.id === blockId)
      if (!block) return

      const startX = e.clientX
      const origStart = block.startTime
      const origEnd = block.endTime
      const blockLen = origEnd - origStart

      const onMouseMove = (moveEvent: MouseEvent) => {
        const { minStart, maxEnd } = getNeighborBounds(blockId)
        const deltaTime = (moveEvent.clientX - startX) / pps
        let newStart = snapToGrid(origStart + deltaTime, moveEvent.shiftKey)
        // Clamp: can't go before previous block's end or after next block's start
        newStart = Math.max(minStart, newStart)
        newStart = Math.min(maxEnd - blockLen, newStart)
        newStart = Math.max(0, newStart)
        const newEnd = newStart + blockLen
        updateBlockTimes(blockId, newStart, newEnd)
      }

      const onMouseUp = () => {
        setIsDraggingBlock(false)
        window.removeEventListener('mousemove', onMouseMove)
        window.removeEventListener('mouseup', onMouseUp)
      }

      window.addEventListener('mousemove', onMouseMove)
      window.addEventListener('mouseup', onMouseUp)
    },
    [pps, updateBlockTimes, getNeighborBounds]
  )

  /** Left-edge drag: resize startTime only, clamped to previous block */
  const handleLeftEdgeDragStart = useCallback(
    (e: React.MouseEvent, blockId: string) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDraggingBlock(true)

      commitActiveEndpointToStore()
      selectBlock(blockId, 'start')

      const block = useKeyframeStore.getState().blocks.find((b) => b.id === blockId)
      if (!block) return

      const startX = e.clientX
      const origStart = block.startTime
      const origEnd = block.endTime

      const onMouseMove = (moveEvent: MouseEvent) => {
        const { minStart } = getNeighborBounds(blockId)
        const deltaTime = (moveEvent.clientX - startX) / pps
        let newStart = snapToGrid(origStart + deltaTime, moveEvent.shiftKey)
        // Can't go past end of block minus minimum duration
        newStart = Math.min(newStart, origEnd - MIN_BLOCK_DURATION)
        // Can't overlap with previous block
        newStart = Math.max(minStart, newStart)
        newStart = Math.max(0, newStart)
        updateBlockTimes(blockId, newStart, origEnd)
      }

      const onMouseUp = () => {
        setIsDraggingBlock(false)
        window.removeEventListener('mousemove', onMouseMove)
        window.removeEventListener('mouseup', onMouseUp)
      }

      window.addEventListener('mousemove', onMouseMove)
      window.addEventListener('mouseup', onMouseUp)
    },
    [pps, selectBlock, updateBlockTimes, getNeighborBounds]
  )

  /** Right-edge drag: resize endTime only, clamped to next block */
  const handleRightEdgeDragStart = useCallback(
    (e: React.MouseEvent, blockId: string) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDraggingBlock(true)

      commitActiveEndpointToStore()
      selectBlock(blockId, 'end')

      const block = useKeyframeStore.getState().blocks.find((b) => b.id === blockId)
      if (!block) return

      const startX = e.clientX
      const origStart = block.startTime
      const origEnd = block.endTime

      const onMouseMove = (moveEvent: MouseEvent) => {
        const { maxEnd } = getNeighborBounds(blockId)
        const deltaTime = (moveEvent.clientX - startX) / pps
        let newEnd = snapToGrid(origEnd + deltaTime, moveEvent.shiftKey)
        // Can't go past start of block plus minimum duration
        newEnd = Math.max(newEnd, origStart + MIN_BLOCK_DURATION)
        // Can't overlap with next block
        newEnd = Math.min(maxEnd, newEnd)
        updateBlockTimes(blockId, origStart, newEnd)
      }

      const onMouseUp = () => {
        setIsDraggingBlock(false)
        window.removeEventListener('mousemove', onMouseMove)
        window.removeEventListener('mouseup', onMouseUp)
      }

      window.addEventListener('mousemove', onMouseMove)
      window.addEventListener('mouseup', onMouseUp)
    },
    [pps, selectBlock, updateBlockTimes, getNeighborBounds]
  )

  /** Click on block body (no drag): seek to click position (auto-select picks nearest endpoint) */
  const handleBlockBodyClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      if (isDraggingBlock) return
      const time = pxToTime(e.clientX)
      setCurrentTime(snapToGrid(Math.max(0, time), e.shiftKey))
    },
    [isDraggingBlock, pxToTime, setCurrentTime]
  )

  /** Click on left diamond (no drag): commit previous, select start endpoint */
  const handleLeftDiamondClick = useCallback(
    (e: React.MouseEvent, blockId: string) => {
      e.stopPropagation()
      if (isDraggingBlock) return
      commitActiveEndpointToStore()
      selectBlock(blockId, 'start')
    },
    [isDraggingBlock, selectBlock]
  )

  /** Click on right diamond (no drag): commit previous, select end endpoint */
  const handleRightDiamondClick = useCallback(
    (e: React.MouseEvent, blockId: string) => {
      e.stopPropagation()
      if (isDraggingBlock) return
      commitActiveEndpointToStore()
      selectBlock(blockId, 'end')
    },
    [isDraggingBlock, selectBlock]
  )

  // Track selected block for context bar
  const selectedBlock = blocks.find((b) => b.id === selectedBlockId)

  // Helper to describe which endpoint is active
  const endpointLabel = (ep: BlockEndpoint | null) => {
    if (!ep) return null
    return ep === 'start' ? 'Start' : 'End'
  }

  return (
    <div className="h-44 border-t border-border bg-card flex flex-col">
      {/* ---------------------------------------------------------------- */}
      {/* Header Bar                                                        */}
      {/* ---------------------------------------------------------------- */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border">
        <div className="flex items-center gap-2">
          {/* Playback Controls */}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setCurrentTime(0)}
            title="Go to start"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={handleTogglePlay}
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={stop}
            title="Stop"
          >
            <Square className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setCurrentTime(duration)}
            title="Go to end"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant={isLooping ? 'secondary' : 'ghost'}
            size="icon"
            className="h-7 w-7"
            onClick={toggleLoop}
            title="Toggle loop"
          >
            <Repeat className="h-3.5 w-3.5" />
          </Button>

          {/* Playback Rate */}
          <Select
            value={String(playbackRate)}
            onValueChange={(v) => setPlaybackRate(Number(v))}
          >
            <SelectTrigger className="h-7 w-16 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PLAYBACK_RATES.map((rate) => (
                <SelectItem key={rate} value={String(rate)}>
                  {rate}x
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Time Display */}
        <div className="text-xs font-mono text-muted-foreground">
          {formatTime(currentTime)}{' '}
          <span className="text-muted-foreground/50">of</span>{' '}
          {formatTime(duration)}
        </div>

        <div className="flex items-center gap-1">
          {/* Zoom controls */}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={handleZoomOut}
            disabled={zoomLevel <= MIN_ZOOM}
            title="Zoom out (Ctrl+Scroll)"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </Button>
          <span className="text-[10px] font-mono text-muted-foreground w-8 text-center">
            {Math.round(zoomLevel * 100)}%
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={handleZoomIn}
            disabled={zoomLevel >= MAX_ZOOM}
            title="Zoom in (Ctrl+Scroll)"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </Button>

          <div className="w-px h-4 bg-border/50 mx-1" />

          {/* Add Animation */}
          <Button
            variant="ghost"
            size="sm"
            className="h-auto px-2 py-1 text-xs text-muted-foreground"
            onClick={handleAddBlock}
            disabled={!captureSnapshot}
            title="Add animation block at current time (K)"
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Add Animation
          </Button>
        </div>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Timeline Track Area                                               */}
      {/* ---------------------------------------------------------------- */}
      <div className="flex-1 relative overflow-x-auto overflow-y-hidden" onWheel={handleWheel}>
        {/* Time Ruler */}
        <div className="absolute top-0 left-0 right-0 h-6 border-b border-border/50 bg-background/50">
          <div className="relative h-full">
            {rulerMarks.map((time) => (
              <div
                key={time}
                className="absolute top-0 h-full flex flex-col items-center"
                style={{ left: `${time * pps}px` }}
              >
                <div className="w-px h-2 bg-border" />
                <span className="text-[10px] text-muted-foreground mt-0.5">{time}s</span>
              </div>
            ))}
          </div>
        </div>

        {/* Block Track */}
        <div
          ref={trackRef}
          className="absolute top-6 left-0 right-0 bottom-0 cursor-crosshair"
          style={{ minWidth: `${timelineDuration * pps + 40}px` }}
          onClick={handleTrackClick}
        >
          {/* Track background */}
          <div className="absolute inset-0 bg-muted/10" />

          {/* ============================================================ */}
          {/* Animation Blocks                                              */}
          {/* ============================================================ */}
          {blocks.map((block) => {
            const isSelected = block.id === selectedBlockId
            const leftPx = block.startTime * pps
            const widthPx = (block.endTime - block.startTime) * pps
            const startActive = isSelected && selectedEndpoint === 'start'
            const endActive = isSelected && selectedEndpoint === 'end'

            return (
              <ContextMenu key={block.id}>
                <ContextMenuTrigger asChild>
                  <div
                    className="absolute top-1/2 -translate-y-1/2"
                    style={{
                      left: `${leftPx}px`,
                      width: `${widthPx}px`,
                      height: '28px',
                    }}
                  >
                    {/* Block body */}
                    <div
                      className={cn(
                        'absolute inset-0 rounded cursor-grab active:cursor-grabbing select-none transition-colors',
                        isSelected
                          ? 'bg-primary/30 border border-primary/60'
                          : 'bg-primary/20 border border-primary/30 hover:bg-primary/25 hover:border-primary/50'
                      )}
                      onMouseDown={(e) => handleBodyDragStart(e, block.id)}
                      onClick={(e) => handleBlockBodyClick(e)}
                    />

                    {/* Left edge resize zone + diamond */}
                    <div
                      className="absolute top-0 bottom-0 flex items-center justify-center z-10 cursor-ew-resize"
                      style={{ left: -4, width: `${EDGE_ZONE_PX + 4}px` }}
                      role="button"
                      aria-label="Resize block start"
                      onMouseDown={(e) => handleLeftEdgeDragStart(e, block.id)}
                      onClick={(e) => handleLeftDiamondClick(e, block.id)}
                    >
                      <svg width="14" height="14" viewBox="0 0 14 14" className="shrink-0">
                        <path
                          d="M7 1 L13 7 L7 13 L1 7 Z"
                          className={cn(
                            'transition-colors',
                            startActive
                              ? 'fill-[hsl(var(--playhead))] stroke-[hsl(var(--playhead)/0.5)]'
                              : isSelected
                                ? 'fill-primary stroke-primary-foreground'
                                : 'fill-primary/70 stroke-background hover:fill-primary'
                          )}
                          strokeWidth="1.5"
                        />
                      </svg>
                    </div>

                    {/* Right edge resize zone + diamond */}
                    <div
                      className="absolute top-0 bottom-0 flex items-center justify-center z-10 cursor-ew-resize"
                      style={{ right: -4, width: `${EDGE_ZONE_PX + 4}px` }}
                      role="button"
                      aria-label="Resize block end"
                      onMouseDown={(e) => handleRightEdgeDragStart(e, block.id)}
                      onClick={(e) => handleRightDiamondClick(e, block.id)}
                    >
                      <svg width="14" height="14" viewBox="0 0 14 14" className="shrink-0">
                        <path
                          d="M7 1 L13 7 L7 13 L1 7 Z"
                          className={cn(
                            'transition-colors',
                            endActive
                              ? 'fill-[hsl(var(--playhead))] stroke-[hsl(var(--playhead)/0.5)]'
                              : isSelected
                                ? 'fill-primary stroke-primary-foreground'
                                : 'fill-primary/70 stroke-background hover:fill-primary'
                          )}
                          strokeWidth="1.5"
                        />
                      </svg>
                    </div>
                  </div>
                </ContextMenuTrigger>
                <ContextMenuContent>
                  <ContextMenuItem onClick={() => duplicateBlock(block.id)}>
                    <Copy className="mr-2 h-4 w-4" />
                    Duplicate Block
                  </ContextMenuItem>
                  <ContextMenuItem onClick={() => reverseBlock(block.id)}>
                    <ArrowLeftRight className="mr-2 h-4 w-4" />
                    Reverse Block
                  </ContextMenuItem>
                  <ContextMenuSeparator />
                  <ContextMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={() => removeBlock(block.id)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Block
                  </ContextMenuItem>
                </ContextMenuContent>
              </ContextMenu>
            )
          })}

          {/* ============================================================ */}
          {/* Playhead                                                       */}
          {/* ============================================================ */}
          <div
            className="absolute top-0 bottom-0 z-20 cursor-col-resize"
            style={{ left: `${currentTime * pps}px` }}
            role="slider"
            aria-label="Playhead position"
            aria-valuemin={0}
            aria-valuemax={Math.ceil(duration)}
            aria-valuenow={Math.round(currentTime * 100) / 100}
            onMouseDown={handlePlayheadMouseDown}
          >
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-[hsl(var(--playhead))] rounded-sm cursor-col-resize" />
            <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-0.5 bg-[hsl(var(--playhead))] pointer-events-none" />
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Context Bar                                                       */}
      {/* ---------------------------------------------------------------- */}
      <div className="flex items-center gap-3 px-4 py-1.5 border-t border-border min-h-[36px]">
        {selectedBlock ? (
          <>
            <span className="text-xs text-muted-foreground">
              Block {formatTime(selectedBlock.startTime)} → {formatTime(selectedBlock.endTime)}
              {selectedEndpoint && (
                <span className="ml-2 text-[hsl(var(--playhead))] font-medium">
                  · Editing {endpointLabel(selectedEndpoint)?.toLowerCase()} pose
                </span>
              )}
            </span>

            <div className="flex items-center gap-1 ml-auto">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => selectedBlockId && duplicateBlock(selectedBlockId)}
                title="Duplicate block"
              >
                <Copy className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => selectedBlockId && reverseBlock(selectedBlockId)}
                title="Reverse block (swap start/end)"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-destructive hover:text-destructive"
                onClick={handleDeleteBlock}
                title="Delete block (Delete)"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </>
        ) : (
          <span className="text-xs text-muted-foreground/50">
            {blocks.length === 0
              ? 'No animations — set camera position, then click "+ Add Animation"'
              : `${blocks.length} block${blocks.length !== 1 ? 's' : ''} · Click a block to select, diamonds to edit pose`}
            {mode === 'scrubbing' && ' · Scrubbing'}
          </span>
        )}
      </div>
    </div>
  )
}
