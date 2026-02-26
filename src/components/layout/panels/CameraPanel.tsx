import { useCallback, useEffect, useRef, useState } from 'react'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Input } from '@/components/ui/input'
import { useSnapshotBridgeStore, commitActiveEndpointToStore } from '@/stores/snapshotBridgeStore'
import { useKeyframeStore } from '@/stores/keyframeStore'
import type { ViewportSnapshot } from '@/types/animation'

const RAD_TO_DEG = 180 / Math.PI
const DEG_TO_RAD = Math.PI / 180

function toDeg(rad: number): number {
  return Math.round(rad * RAD_TO_DEG * 10) / 10
}

function toRad(deg: number): number {
  return deg * DEG_TO_RAD
}

export function CameraPanel() {
  const applySnapshot = useSnapshotBridgeStore((s) => s.applySnapshot)
  const mode = useKeyframeStore((s) => s.mode)

  const [snapshot, setSnapshot] = useState<ViewportSnapshot | null>(null)
  const pollRef = useRef<ReturnType<typeof setInterval>>()

  useEffect(() => {
    const poll = () => {
      const cap = useSnapshotBridgeStore.getState().captureSnapshot
      if (cap && useKeyframeStore.getState().mode === 'idle') {
        setSnapshot(cap())
      }
    }
    poll()
    pollRef.current = setInterval(poll, 200)
    return () => clearInterval(pollRef.current)
  }, [])

  const pushChange = useCallback(
    (partial: Partial<ViewportSnapshot>) => {
      if (!snapshot || !applySnapshot || mode !== 'idle') return
      const next: ViewportSnapshot = { ...snapshot, ...partial }
      setSnapshot(next)
      applySnapshot(next)
    },
    [snapshot, applySnapshot, mode]
  )

  const commitToKeyframe = useCallback(() => {
    commitActiveEndpointToStore()
  }, [])

  const isDisabled = mode !== 'idle' || !snapshot

  if (!snapshot) {
    return (
      <div className="p-4 text-xs text-muted-foreground/50">
        Viewport not available — waiting for 3D canvas...
      </div>
    )
  }

  return (
    <div className="p-4">
      <div className="space-y-4">
        {/* Camera Orbit */}
        <div>
          <h4 className="text-xs font-medium text-muted-foreground mb-3">
            Camera Orbit
          </h4>
          <div className="space-y-2">
            <ValueSlider
              label="Distance"
              value={Math.round(snapshot.orbitDistance * 100) / 100}
              min={1}
              max={50}
              step={0.1}
              disabled={isDisabled}
              onChange={(v) => pushChange({ orbitDistance: v })}
              onCommit={commitToKeyframe}
            />
            <ValueSlider
              label="Rotation"
              value={toDeg(snapshot.orbitAzimuth)}
              min={-360}
              max={360}
              step={1}
              disabled={isDisabled}
              onChange={(v) => pushChange({ orbitAzimuth: toRad(v) })}
              onCommit={commitToKeyframe}
            />
            <ValueSlider
              label="Tilt"
              value={toDeg(snapshot.orbitPolar)}
              min={1}
              max={179}
              step={1}
              disabled={isDisabled}
              onChange={(v) => pushChange({ orbitPolar: toRad(v) })}
              onCommit={commitToKeyframe}
            />
          </div>
        </div>

        <div className="border-t border-border/50" />

        {/* FOV */}
        <div>
          <h4 className="text-xs font-medium text-muted-foreground mb-3">
            Lens
          </h4>
          <div className="space-y-2">
            <ValueSlider
              label="FOV"
              value={Math.round(snapshot.cameraFov * 10) / 10}
              min={10}
              max={120}
              step={1}
              disabled={isDisabled}
              onChange={(v) => pushChange({ cameraFov: v })}
              onCommit={commitToKeyframe}
            />
          </div>
        </div>

        <div className="border-t border-border/50" />

        {/* Card Rotation */}
        <div>
          <h4 className="text-xs font-medium text-muted-foreground mb-3">
            Card Rotation
          </h4>
          <div className="space-y-2">
            <ValueSlider
              label="X"
              value={toDeg(snapshot.cardRotation[0])}
              min={-180}
              max={180}
              step={1}
              disabled={isDisabled}
              onChange={(v) =>
                pushChange({
                  cardRotation: [toRad(v), snapshot.cardRotation[1], snapshot.cardRotation[2]],
                })
              }
              onCommit={commitToKeyframe}
            />
            <ValueSlider
              label="Y"
              value={toDeg(snapshot.cardRotation[1])}
              min={-360}
              max={360}
              step={1}
              disabled={isDisabled}
              onChange={(v) =>
                pushChange({
                  cardRotation: [snapshot.cardRotation[0], toRad(v), snapshot.cardRotation[2]],
                })
              }
              onCommit={commitToKeyframe}
            />
            <ValueSlider
              label="Z"
              value={toDeg(snapshot.cardRotation[2])}
              min={-180}
              max={180}
              step={1}
              disabled={isDisabled}
              onChange={(v) =>
                pushChange({
                  cardRotation: [snapshot.cardRotation[0], snapshot.cardRotation[1], toRad(v)],
                })
              }
              onCommit={commitToKeyframe}
            />
          </div>
        </div>

        {/* Target */}
        <div className="border-t border-border/50" />
        <div>
          <h4 className="text-xs font-medium text-muted-foreground mb-3">
            Orbit Target
          </h4>
          <div className="space-y-2">
            {([0, 1, 2] as const).map((i) => (
              <ValueSlider
                key={i}
                label={(['X', 'Y', 'Z'] as const)[i]}
                value={Math.round(snapshot.orbitTarget[i] * 100) / 100}
                min={-10}
                max={10}
                step={0.01}
                disabled={isDisabled}
                onChange={(v) => {
                  const t: [number, number, number] = [...snapshot.orbitTarget]
                  t[i] = v
                  pushChange({ orbitTarget: t })
                }}
                onCommit={commitToKeyframe}
              />
            ))}
          </div>
        </div>

        {mode !== 'idle' && (
          <p className="text-[10px] text-muted-foreground/50 mt-2">
            Controls disabled during playback
          </p>
        )}
      </div>
    </div>
  )
}

interface ValueSliderProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  disabled: boolean
  onChange: (value: number) => void
  onCommit?: () => void
}

function ValueSlider({ label, value, min, max, step, disabled, onChange, onCommit }: ValueSliderProps) {
  return (
    <div className="flex items-center gap-2">
      <Label className="text-[10px] text-muted-foreground w-14 flex-shrink-0 truncate">
        {label}
      </Label>
      <Slider
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={(vals) => {
          if (vals[0] !== undefined) onChange(vals[0])
        }}
        onValueCommit={() => onCommit?.()}
        disabled={disabled}
        className="flex-1"
      />
      <Input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => {
          const val = parseFloat(e.target.value)
          if (!isNaN(val)) onChange(Math.min(max, Math.max(min, val)))
        }}
        onBlur={() => onCommit?.()}
        disabled={disabled}
        className="w-16 h-7 px-1.5 text-[11px] font-mono text-right"
      />
    </div>
  )
}
