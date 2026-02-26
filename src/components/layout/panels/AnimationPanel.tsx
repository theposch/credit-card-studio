import { useCallback } from 'react'
import { Plus, Trash2, Film, Clock, Repeat } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { useKeyframeStore, useSnapshotBridgeStore, commitActiveEndpointToStore } from '@/stores'
import type { BlockEndpoint, EasingType, ViewportSnapshot } from '@/types/animation'

const EASING_OPTIONS: { value: EasingType; label: string }[] = [
  { value: 'linear', label: 'Linear' },
  { value: 'easeIn', label: 'Ease In' },
  { value: 'easeOut', label: 'Ease Out' },
  { value: 'easeInOut', label: 'Ease In/Out' },
  { value: 'easeInQuad', label: 'Ease In Quad' },
  { value: 'easeOutQuad', label: 'Ease Out Quad' },
  { value: 'easeInOutQuad', label: 'Ease In/Out Quad' },
  { value: 'easeInCubic', label: 'Ease In Cubic' },
  { value: 'easeOutCubic', label: 'Ease Out Cubic' },
  { value: 'easeInOutCubic', label: 'Ease In/Out Cubic' },
]

function formatVec3(v: [number, number, number]): string {
  return `${v[0].toFixed(2)}, ${v[1].toFixed(2)}, ${v[2].toFixed(2)}`
}

function toDegrees(radians: number): string {
  return `${((radians * 180) / Math.PI).toFixed(1)}°`
}

/**
 * Displays a read-only snapshot's camera and card values.
 * When `isActive` is true, shows a highlighted border to communicate
 * that this is the endpoint being edited (commit-on-deselect workflow).
 */
function SnapshotSection({
  label,
  snapshot,
  endpoint,
  isActive,
}: {
  label: string
  snapshot: ViewportSnapshot
  endpoint: BlockEndpoint
  isActive: boolean
}) {
  return (
    <div
      className={cn(
        'rounded-md border transition-colors',
        isActive
          ? 'border-[hsl(var(--playhead)/0.7)] bg-[hsl(var(--playhead)/0.08)]'
          : 'border-border/50 bg-muted/30'
      )}
    >
      {/* Section header */}
      <div
        className={cn(
          'flex items-center justify-between px-2.5 py-1.5 rounded-t-md border-b text-xs font-medium',
          isActive
            ? 'border-[hsl(var(--playhead)/0.4)] text-[hsl(var(--playhead))]'
            : 'border-border/50 text-muted-foreground'
        )}
      >
        <span>
          {label} Pose
        </span>
        {isActive && (
          <span className="text-[10px] font-normal opacity-80">
            Editing — changes auto-saved
          </span>
        )}
        {!isActive && (
          <span className="text-[10px] opacity-50 capitalize">{endpoint} diamond</span>
        )}
      </div>

      {/* Values */}
      <div className="px-2.5 py-2 space-y-2 text-xs">
        <div className="font-medium text-foreground/80">View</div>
        <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
          <span className="text-muted-foreground">Distance</span>
          <span className="font-mono text-foreground">{snapshot.orbitDistance.toFixed(2)}</span>
          <span className="text-muted-foreground">Rotation</span>
          <span className="font-mono text-foreground">{toDegrees(snapshot.orbitAzimuth)}</span>
          <span className="text-muted-foreground">Tilt</span>
          <span className="font-mono text-foreground">{toDegrees(snapshot.orbitPolar)}</span>
          <span className="text-muted-foreground">Focus</span>
          <span className="font-mono text-foreground">{formatVec3(snapshot.orbitTarget)}</span>
          <span className="text-muted-foreground">FOV</span>
          <span className="font-mono text-foreground">{snapshot.cameraFov.toFixed(1)}°</span>
        </div>
      </div>
    </div>
  )
}

export function AnimationPanel() {
  const blocks = useKeyframeStore((s) => s.blocks)
  const selectedBlockId = useKeyframeStore((s) => s.selectedBlockId)
  const selectedEndpoint = useKeyframeStore((s) => s.selectedEndpoint)
  const isLooping = useKeyframeStore((s) => s.isLooping)
  const duration = useKeyframeStore((s) => s.getDuration())
  const captureSnapshot = useSnapshotBridgeStore((s) => s.captureSnapshot)

  const {
    addBlock,
    removeBlock,
    updateBlockTimes,
    updateBlockEasing,
    selectBlock,
  } = useKeyframeStore.getState()

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId)

  // -------------------------------------------------------------------------
  // Add animation block: appends after last block (Rotato-style).
  // Auto-selects end endpoint so user can immediately set the end pose.
  // -------------------------------------------------------------------------
  const handleAddBlock = useCallback(() => {
    if (!captureSnapshot) return
    commitActiveEndpointToStore()

    const state = useKeyframeStore.getState()
    const lastBlock = state.blocks[state.blocks.length - 1]
    const lastEndTime = state.getDuration()
    const startTime = Math.round(lastEndTime * 10) / 10
    const endTime = startTime + 2

    // Chain: new block starts where the previous block ended.
    // First block uses the current camera pose.
    const snapshot = lastBlock ? lastBlock.endSnapshot : captureSnapshot()

    const id = addBlock(startTime, endTime, snapshot)
    selectBlock(id, 'end')
  }, [captureSnapshot, addBlock, selectBlock])

  // -------------------------------------------------------------------------
  // Delete the selected block
  // -------------------------------------------------------------------------
  const handleDeleteBlock = useCallback(() => {
    if (selectedBlockId) {
      removeBlock(selectedBlockId)
    }
  }, [selectedBlockId, removeBlock])

  // -------------------------------------------------------------------------
  // Time editing
  // -------------------------------------------------------------------------
  const handleStartTimeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!selectedBlockId || !selectedBlock) return
      const val = parseFloat(e.target.value)
      if (!isNaN(val) && val >= 0 && val < selectedBlock.endTime) {
        updateBlockTimes(selectedBlockId, val, selectedBlock.endTime)
      }
    },
    [selectedBlockId, selectedBlock, updateBlockTimes]
  )

  const handleEndTimeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!selectedBlockId || !selectedBlock) return
      const val = parseFloat(e.target.value)
      if (!isNaN(val) && val > selectedBlock.startTime) {
        updateBlockTimes(selectedBlockId, selectedBlock.startTime, val)
      }
    },
    [selectedBlockId, selectedBlock, updateBlockTimes]
  )

  // -------------------------------------------------------------------------
  // Overview state — no block selected
  // -------------------------------------------------------------------------
  if (!selectedBlock) {
    const hasBlocks = blocks.length > 0

    return (
      <div className="p-4">
        <div className="space-y-4">
          <div>
            <h4 className="text-xs font-medium text-muted-foreground mb-3">Animation Overview</h4>
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs">
                <Film className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">Blocks:</span>
                <span className="text-foreground font-medium">{blocks.length}</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">Duration:</span>
                <span className="text-foreground font-medium font-mono">
                  {duration.toFixed(2)}s
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Repeat className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">Loop:</span>
                <span className="text-foreground font-medium">
                  {isLooping ? 'On' : 'Off'}
                </span>
              </div>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={handleAddBlock}
            disabled={!captureSnapshot}
          >
            <Plus className="mr-2 h-3.5 w-3.5" />
            Add Animation
          </Button>

          {!hasBlocks && (
            <p className="text-[11px] text-muted-foreground/60 leading-relaxed">
              Position the camera and card, then click "Add Animation". Or click
              the <strong>Preset</strong> button in the toolbar to browse
              ready-made animations.
            </p>
          )}
        </div>
      </div>
    )
  }

  // -------------------------------------------------------------------------
  // Block selected: detail state
  // -------------------------------------------------------------------------
  const blockDuration = selectedBlock.endTime - selectedBlock.startTime

  return (
    <div className="p-4">
      <div className="space-y-4">
        <div>
          <h4 className="text-xs font-medium text-muted-foreground mb-3">Block Details</h4>

          <div className="space-y-3">
            {/* Timing */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label htmlFor="block-start-time" className="text-xs text-muted-foreground">Start (s)</Label>
                <Input
                  id="block-start-time"
                  type="number"
                  min={0}
                  step={0.1}
                  value={selectedBlock.startTime}
                  onChange={handleStartTimeChange}
                  className="h-9 font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="block-end-time" className="text-xs text-muted-foreground">End (s)</Label>
                <Input
                  id="block-end-time"
                  type="number"
                  min={0}
                  step={0.1}
                  value={selectedBlock.endTime}
                  onChange={handleEndTimeChange}
                  className="h-9 font-mono"
                />
              </div>
            </div>

            {/* Duration (read-only) */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              Duration: <span className="font-mono text-foreground">{blockDuration.toFixed(2)}s</span>
            </div>

            {/* Easing */}
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Easing</Label>
              <Select
                value={selectedBlock.easing}
                onValueChange={(v) =>
                  updateBlockEasing(selectedBlock.id, v as EasingType)
                }
              >
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EASING_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Pose snapshots */}
        <div className="space-y-2">
          <h4 className="text-xs font-medium text-muted-foreground">
            Poses
            {selectedEndpoint && (
              <span className="ml-2 text-[hsl(var(--playhead))] font-normal">
                · editing {selectedEndpoint} pose
              </span>
            )}
          </h4>

          {/* Hint when no endpoint is active */}
          {!selectedEndpoint && (
            <p className="text-[11px] text-muted-foreground/60 leading-relaxed">
              Click a diamond on the timeline to edit a pose. Changes are saved automatically.
            </p>
          )}

          <SnapshotSection
            label="Start"
            snapshot={selectedBlock.startSnapshot}
            endpoint="start"
            isActive={selectedEndpoint === 'start'}
          />
          <SnapshotSection
            label="End"
            snapshot={selectedBlock.endSnapshot}
            endpoint="end"
            isActive={selectedEndpoint === 'end'}
          />
        </div>

        {/* Delete */}
        <Button
          variant="outline"
          size="sm"
          className="w-full text-destructive hover:text-destructive"
          onClick={handleDeleteBlock}
        >
          <Trash2 className="mr-2 h-3.5 w-3.5" />
          Delete Block
        </Button>
      </div>
    </div>
  )
}
