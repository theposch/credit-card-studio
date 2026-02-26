import { Button } from '@/components/ui/button'
import { useMaterialStore } from '@/stores'
import { MATERIAL_PRESETS } from '@/lib/materials'
import type { MaterialPresetName } from '@/types'

/**
 * Material Presets Section
 * Displays grid of material preset buttons (Glossy Plastic, Brushed Metal, etc.)
 */
export function MaterialPresetsSection() {
  const { currentPreset, applyPreset } = useMaterialStore()

  return (
    <div>
      <h4 className="text-xs font-medium text-muted-foreground mb-2">Presets</h4>
      <div className="grid grid-cols-2 gap-2">
        {Object.entries(MATERIAL_PRESETS).map(([key, preset]) => (
          <Button
            key={key}
            variant={currentPreset === key ? 'default' : 'outline'}
            className="aspect-square text-xs font-medium"
            onClick={() => applyPreset(key as MaterialPresetName)}
          >
            {preset.displayName}
          </Button>
        ))}
      </div>
    </div>
  )
}
