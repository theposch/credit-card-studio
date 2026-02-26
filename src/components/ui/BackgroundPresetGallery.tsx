import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Trash2 } from 'lucide-react'
import { BACKGROUND_PRESETS, type BackgroundPreset } from '@/constants/backgroundPresets'
import {
  getAllBackgroundPresets,
  deleteBackgroundPreset,
} from '@/lib/storage/backgroundPresetsDB'
import { useSceneStore } from '@/stores'
import { toast } from 'sonner'

interface BackgroundPresetGalleryProps {
  onClose?: () => void
}

export function BackgroundPresetGallery({ onClose }: BackgroundPresetGalleryProps) {
  const [customPresets, setCustomPresets] = useState<BackgroundPreset[]>([])
  const [loading, setLoading] = useState(true)

  const {
    setBackgroundMode,
    setBackgroundColor,
    setGradientStops,
    setGradientAngle,
    setBackgroundImage,
    setImageFit,
    setImageTransform,
  } = useSceneStore()

  // Load custom presets from IndexedDB
  useEffect(() => {
    const loadCustomPresets = async () => {
      try {
        const presets = await getAllBackgroundPresets()
        setCustomPresets(presets)
      } catch (error) {
        console.error('Failed to load custom presets:', error)
        toast.error('Failed to load custom presets')
      } finally {
        setLoading(false)
      }
    }
    loadCustomPresets()
  }, [])

  const applyPreset = (preset: BackgroundPreset) => {
    const { background } = preset
    setBackgroundMode(background.mode)
    setBackgroundColor(background.color)
    setGradientStops(background.gradientStops)
    setGradientAngle(background.gradientAngle)
    setBackgroundImage(background.imageUrl)
    setImageFit(background.imageFit)
    setImageTransform(background.imageTransform)
    toast.success(`Applied preset: ${preset.name}`)
    onClose?.()
  }

  const handleDeleteCustomPreset = async (id: string) => {
    try {
      await deleteBackgroundPreset(id)
      setCustomPresets((prev) => prev.filter((p) => p.id !== id))
      toast.success('Preset deleted')
    } catch (error) {
      console.error('Failed to delete preset:', error)
      toast.error('Failed to delete preset')
    }
  }

  const renderPresetCard = (preset: BackgroundPreset, isCustom = false) => {
    const { background } = preset

    // Generate preview style
    const previewStyle: React.CSSProperties = {}
    if (background.mode === 'solid') {
      previewStyle.backgroundColor = background.color
    } else if (background.mode === 'linear-gradient') {
      const stops = background.gradientStops
        .map((s) => `${s.color} ${s.position * 100}%`)
        .join(', ')
      previewStyle.background = `linear-gradient(${background.gradientAngle}deg, ${stops})`
    } else if (background.mode === 'radial-gradient') {
      const stops = background.gradientStops
        .map((s) => `${s.color} ${s.position * 100}%`)
        .join(', ')
      previewStyle.background = `radial-gradient(circle, ${stops})`
    } else if (background.mode === 'image' && background.imageUrl) {
      previewStyle.backgroundImage = `url(${background.imageUrl})`
      previewStyle.backgroundSize = 'cover'
      previewStyle.backgroundPosition = 'center'
    }

    return (
      <div
        key={preset.id}
        className="group relative rounded-lg border border-border overflow-hidden hover:border-foreground/50 transition-colors"
      >
        <button
          type="button"
          onClick={() => applyPreset(preset)}
          className="w-full text-left"
        >
          {/* Preview */}
          <div className="h-20 w-full" style={previewStyle} />

          {/* Name */}
          <div className="p-2 bg-card">
            <p className="text-xs font-medium text-foreground truncate">{preset.name}</p>
          </div>
        </button>

        {/* Delete button (custom presets only) */}
        {isCustom && (
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-1 right-1 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity bg-background/80 hover:bg-destructive hover:text-destructive-foreground"
            onClick={(e) => {
              e.stopPropagation()
              handleDeleteCustomPreset(preset.id)
            }}
          >
            <Trash2 size={12} />
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <h2 className="text-sm font-semibold text-foreground">Background Presets</h2>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* Built-in Presets */}
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Built-in
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {BACKGROUND_PRESETS.map((preset) => renderPresetCard(preset, false))}
            </div>
          </div>

          {/* Custom Presets */}
          {!loading && customPresets.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                Custom
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {customPresets.map((preset) => renderPresetCard(preset, true))}
              </div>
            </div>
          )}

          {/* Empty state */}
          {!loading && customPresets.length === 0 && (
            <div className="text-center py-8">
              <p className="text-xs text-muted-foreground">
                No custom presets yet. Save your current background to create one!
              </p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
