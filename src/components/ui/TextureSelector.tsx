import { Trash2 } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TEXTURE_PRESETS } from '@/constants/texturePresets'
import { useMaterialStore } from '@/stores'

interface TextureSelectorProps {
  /** Current texture preset ID (null = solid color mode) */
  value: string | null
  
  /** Called when texture preset changes */
  onChange: (presetId: string | null) => void
  
  /** Label text */
  label: string
  
  /** Disabled state */
  disabled?: boolean
}

/**
 * Texture Preset Selector
 * 
 * Dropdown for selecting texture presets or solid color mode.
 * Displays "None (Solid Color)" + 6 professional texture presets.
 */
export function TextureSelector({
  value,
  onChange,
  label,
  disabled = false,
}: TextureSelectorProps) {
  const { customPresets, deleteCustomPreset } = useMaterialStore()

  // Check if selected value is a custom preset
  const selectedPreset = customPresets.find(p => p.id === value)
  const isCustomPresetSelected = !!selectedPreset

  const handleDeleteCurrentPreset = async () => {
    if (!selectedPreset) return
    
    // Confirm deletion
    if (window.confirm(`Delete "${selectedPreset.displayName}"? This cannot be undone.`)) {
      await deleteCustomPreset(selectedPreset.id)
      // Reset to none after deletion
      onChange(null)
    }
  }

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex items-center gap-2">
        <Select
          value={value ?? 'none'}
          onValueChange={(val) => onChange(val === 'none' ? null : val)}
          disabled={disabled}
        >
          <SelectTrigger className="flex-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None (Solid Color)</SelectItem>
            
            {/* Built-in Presets */}
            <div className="h-px bg-border my-1" />
            <div className="px-2 py-1.5 text-xs text-muted-foreground font-medium">
              Built-in Presets
            </div>
            {TEXTURE_PRESETS.map((preset) => (
              <SelectItem key={preset.id} value={preset.id}>
                {preset.displayName}
              </SelectItem>
            ))}
            
            {/* Custom Presets */}
            {customPresets.length > 0 && (
              <>
                <div className="h-px bg-border my-1" />
                <div className="px-2 py-1.5 text-xs text-muted-foreground font-medium">
                  Custom Presets
                </div>
                {customPresets.map((preset) => (
                  <SelectItem key={preset.id} value={preset.id}>
                    {preset.displayName}
                  </SelectItem>
                ))}
              </>
            )}
          </SelectContent>
        </Select>
        
        {/* Delete button - shown only when custom preset is selected */}
        {isCustomPresetSelected && (
          <Button
            variant="ghost"
            size="icon"
            className="flex-shrink-0 hover:bg-destructive/10"
            onClick={handleDeleteCurrentPreset}
            disabled={disabled}
            aria-label="Delete custom preset"
            title={`Delete "${selectedPreset.displayName}"`}
          >
            <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
          </Button>
        )}
      </div>
    </div>
  )
}
