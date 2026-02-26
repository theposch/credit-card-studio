import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, X } from 'lucide-react'
import type { GradientStop } from '@/types/environment'

interface GradientStopEditorProps {
  mode: 'linear' | 'radial'
  stops: GradientStop[]
  angle: number
  onAddStop: () => void
  onRemoveStop: (index: number) => void
  onStopColorChange: (index: number, color: string) => void
  onStopPositionChange: (index: number, position: number) => void
}

function ColorSwatch({
  value,
  onChange,
  label,
}: {
  value: string
  onChange: (color: string) => void
  label: string
}) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <button
      type="button"
      onClick={() => ref.current?.click()}
      className="h-7 w-7 rounded border border-border flex-shrink-0 hover:border-foreground/50"
      style={{ backgroundColor: value }}
      aria-label={label}
    >
      <input
        ref={ref}
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="sr-only"
        aria-hidden="true"
      />
    </button>
  )
}

/**
 * GradientStopEditor
 * 
 * Visual gradient editor with stops that can be added, removed, and configured.
 * Supports 2-10 gradient stops with color and position controls.
 */
export function GradientStopEditor({
  mode,
  stops,
  angle,
  onAddStop,
  onRemoveStop,
  onStopColorChange,
  onStopPositionChange,
}: GradientStopEditorProps) {
  const canAddStop = stops.length < 10
  const canRemoveStop = stops.length > 2

  // Generate gradient CSS for preview
  const gradientCSS =
    mode === 'linear'
      ? `linear-gradient(${angle}deg, ${stops.map((s) => `${s.color} ${s.position * 100}%`).join(', ')})`
      : `radial-gradient(circle, ${stops.map((s) => `${s.color} ${s.position * 100}%`).join(', ')})`

  return (
    <div className="space-y-3">
      {/* Gradient Preview */}
      <div
        className="h-12 rounded border border-border"
        style={{ background: gradientCSS }}
        aria-label="Gradient preview"
      />

      {/* Stops List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs text-muted-foreground">Color Stops</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 text-xs"
            onClick={onAddStop}
            disabled={!canAddStop}
          >
            <Plus size={14} className="mr-1" />
            Add Stop
          </Button>
        </div>

        {stops.map((stop, index) => (
          <div key={index} className="flex items-center gap-2">
            <ColorSwatch
              value={stop.color}
              onChange={(color) => onStopColorChange(index, color)}
              label={`Stop ${index + 1} color`}
            />
            <Input
              type="text"
              value={stop.color}
              onChange={(e) => {
                let v = e.target.value
                if (v && !v.startsWith('#')) v = '#' + v
                if (/^#[0-9a-fA-F]{6}$/.test(v)) {
                  onStopColorChange(index, v.toLowerCase())
                }
              }}
              className="h-7 font-mono text-xs uppercase flex-1"
              maxLength={7}
              placeholder="#000000"
            />
            <div className="flex items-center gap-1 w-20">
              <Input
                type="number"
                value={Math.round(stop.position * 100)}
                onChange={(e) => {
                  const val = parseInt(e.target.value)
                  if (!isNaN(val) && val >= 0 && val <= 100) {
                    onStopPositionChange(index, val / 100)
                  }
                }}
                min={0}
                max={100}
                className="h-7 text-xs w-full"
              />
              <span className="text-[10px] text-muted-foreground">%</span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0"
              onClick={() => onRemoveStop(index)}
              disabled={!canRemoveStop}
              aria-label={`Remove stop ${index + 1}`}
            >
              <X size={14} />
            </Button>
          </div>
        ))}
      </div>

      {!canAddStop && (
        <p className="text-[10px] text-muted-foreground">
          Maximum 10 stops reached
        </p>
      )}
    </div>
  )
}
