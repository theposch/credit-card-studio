import { Play } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useKeyframeStore } from '@/stores/keyframeStore'
import {
  ANIMATION_PRESETS,
  PRESET_CATEGORIES,
  type AnimationPreset,
  type AnimationPresetCategory,
} from '@/constants/animationPresets'

const PRESETS_BY_CATEGORY: Record<AnimationPresetCategory, AnimationPreset[]> =
  ANIMATION_PRESETS.reduce<Record<AnimationPresetCategory, AnimationPreset[]>>(
    (acc, preset) => {
      acc[preset.category].push(preset)
      return acc
    },
    { orbit: [], flip: [], dramatic: [], product: [] }
  )

function PresetCard({ preset }: { preset: AnimationPreset }) {
  const totalDuration = preset.blocks.reduce((sum, b) => sum + b.duration, 0)

  return (
    <button
      className={cn(
        'w-full text-left rounded-md border border-border/50 p-2.5',
        'hover:border-primary/50 hover:bg-primary/5 transition-colors',
        'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring'
      )}
      onClick={() => useKeyframeStore.getState().applyPreset(preset.blocks)}
    >
      <div className="flex items-start justify-between gap-1">
        <div className="min-w-0">
          <div className="text-xs font-medium text-foreground truncate">
            {preset.name}
          </div>
          <div className="text-[10px] text-muted-foreground/70 leading-snug mt-0.5">
            {preset.description}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0 mt-0.5">
          <span className="text-[10px] text-muted-foreground font-mono">
            {totalDuration.toFixed(1)}s
          </span>
          <Play className="h-3 w-3 text-muted-foreground/50" />
        </div>
      </div>
    </button>
  )
}

export function PresetsPanel() {
  return (
    <div className="p-4 space-y-4">
      <div>
        <h4 className="text-xs font-medium text-muted-foreground mb-1">
          Animation Presets
        </h4>
        <p className="text-[11px] text-muted-foreground/60 leading-relaxed">
          Click a preset to append it to the timeline after existing blocks.
        </p>
      </div>

      {PRESET_CATEGORIES.map((cat) => {
        const presets = PRESETS_BY_CATEGORY[cat.id]
        if (presets.length === 0) return null
        return (
          <div key={cat.id} className="space-y-1.5">
            <h5 className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
              {cat.label}
            </h5>
            <div className="space-y-1">
              {presets.map((preset) => (
                <PresetCard key={preset.id} preset={preset} />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
