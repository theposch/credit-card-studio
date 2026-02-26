import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { GradientStopEditor } from '@/components/ui/GradientStopEditor'
import { BackgroundPresetGallery } from '@/components/ui/BackgroundPresetGallery'
import { SavePresetDialog } from '@/components/ui/SavePresetDialog'
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog'
import { useSceneStore } from '@/stores'
import { ENVIRONMENT_PRESETS } from '@/constants/environmentPresets'
import { Upload, Library, Save } from 'lucide-react'
import { toast } from 'sonner'
import type { BackgroundMode } from '@/types/environment'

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

export function ScenePanel() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [showPresetGallery, setShowPresetGallery] = useState(false)
  const [showSavePresetDialog, setShowSavePresetDialog] = useState(false)

  const {
    environment,
    background,
    setEnvironmentIntensity,
    setFillIntensity,
    toggleBackgroundVisible,
    applyEnvironmentPreset,
    setBackgroundMode,
    setBackgroundColor,
    addGradientStop,
    removeGradientStop,
    updateGradientStop,
    setGradientAngle,
    setBackgroundImage,
    setImageFit,
    setImageTransform,
    toggleVignette,
    setVignetteSettings,
    toggleGrain,
    setGrainSettings,
  } = useSceneStore()

  const handleImageUpload = async () => {
    const file = fileInputRef.current?.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.match(/^image\/(jpeg|png|webp)$/)) {
      toast.error('Unsupported format. Use JPG, PNG, or WebP.')
      return
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image too large (max 5MB)')
      return
    }

    // Convert to data URL
    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string
      setBackgroundImage(dataUrl)
      toast.success('Background image loaded')
    }
    reader.onerror = () => {
      toast.error('Failed to load image')
    }
    reader.readAsDataURL(file)
  }

  const modeOptions: { value: BackgroundMode; label: string }[] = [
    { value: 'solid', label: 'Solid' },
    { value: 'linear-gradient', label: 'Linear' },
    { value: 'radial-gradient', label: 'Radial' },
    { value: 'image', label: 'Image' },
  ]

  const showBackgroundControls = !environment.backgroundVisible

  return (
    <div className="p-4 space-y-6">
      {/* Environment Section */}
      <div className="space-y-4">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Environment
        </h3>

        {/* HDRI Presets */}
        <div>
          <Label className="text-xs text-muted-foreground mb-2 block">
            HDRI Presets
          </Label>
          <div className="grid grid-cols-2 gap-2">
            {ENVIRONMENT_PRESETS.map((preset) => (
              <Button
                key={preset.id}
                variant={environment.presetId === preset.id ? 'default' : 'outline'}
                className="text-xs font-medium h-9"
                onClick={() => applyEnvironmentPreset(preset.id)}
              >
                {preset.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Intensity */}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">
            Intensity: {environment.intensity.toFixed(2)}
          </Label>
          <Slider
            value={[environment.intensity * 100]}
            min={0}
            max={200}
            step={1}
            onValueChange={([value]) => setEnvironmentIntensity((value ?? 100) / 100)}
          />
        </div>

        {/* Fill */}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">
            Fill: {environment.fillIntensity.toFixed(2)}
          </Label>
          <Slider
            value={[environment.fillIntensity * 100]}
            min={0}
            max={300}
            step={1}
            onValueChange={([value]) => setFillIntensity((value ?? 0) / 100)}
          />
        </div>

        {/* Show HDRI background */}
        <div className="flex items-center space-x-2">
          <Checkbox
            id="bg-visible"
            checked={environment.backgroundVisible}
            onCheckedChange={toggleBackgroundVisible}
          />
          <Label htmlFor="bg-visible" className="text-xs cursor-pointer">
            Show HDRI Background
          </Label>
        </div>
      </div>

      {/* Background Section - only when HDRI background is OFF */}
      {showBackgroundControls && (
        <div className="space-y-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Background
          </h3>

          {/* Preset Actions */}
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              className="text-xs h-8"
              onClick={() => setShowPresetGallery(true)}
            >
              <Library size={14} className="mr-1.5" />
              Presets
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-xs h-8"
              onClick={() => setShowSavePresetDialog(true)}
            >
              <Save size={14} className="mr-1.5" />
              Save
            </Button>
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-4 gap-1">
            {modeOptions.map((opt) => (
              <Button
                key={opt.value}
                variant={background.mode === opt.value ? 'default' : 'outline'}
                size="sm"
                className="text-xs h-8"
                onClick={() => setBackgroundMode(opt.value)}
              >
                {opt.label}
              </Button>
            ))}
          </div>

          {/* Solid Color */}
          {background.mode === 'solid' && (
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Color</Label>
              <div className="flex items-center gap-2">
                <ColorSwatch
                  value={background.color}
                  onChange={setBackgroundColor}
                  label="Background color"
                />
                <Input
                  type="text"
                  value={background.color}
                  onChange={(e) => {
                    let v = e.target.value
                    if (v && !v.startsWith('#')) v = '#' + v
                    if (/^#[0-9a-fA-F]{6}$/.test(v)) setBackgroundColor(v.toLowerCase())
                  }}
                  className="h-7 font-mono text-xs uppercase"
                  maxLength={7}
                  placeholder="#000000"
                />
              </div>
            </div>
          )}

          {/* Gradient Controls */}
          {(background.mode === 'linear-gradient' || background.mode === 'radial-gradient') && (
            <GradientStopEditor
              mode={background.mode === 'linear-gradient' ? 'linear' : 'radial'}
              stops={background.gradientStops}
              angle={background.gradientAngle}
              onAddStop={() => {
                const lastStop = background.gradientStops[background.gradientStops.length - 1]
                addGradientStop({
                  color: lastStop?.color || '#ffffff',
                  position: 0.5,
                })
              }}
              onRemoveStop={(index) => removeGradientStop(index)}
              onStopColorChange={(index, color) => updateGradientStop(index, { color })}
              onStopPositionChange={(index, position) => updateGradientStop(index, { position })}
            />
          )}

          {/* Angle Slider (linear only) */}
          {background.mode === 'linear-gradient' && (
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">
                Angle: {background.gradientAngle}°
              </Label>
              <Slider
                value={[background.gradientAngle]}
                min={0}
                max={360}
                step={1}
                onValueChange={([value]) => setGradientAngle(value ?? 180)}
              />
            </div>
          )}

          {/* Image Controls */}
          {background.mode === 'image' && (
            <div className="space-y-3">
              {/* File Upload */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Image</Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  className="w-full h-9 text-xs"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={14} className="mr-2" />
                  {background.imageUrl ? 'Change Image' : 'Choose Image'}
                </Button>
              </div>

              {/* Fit Mode */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Fit</Label>
                <Select value={background.imageFit} onValueChange={setImageFit}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cover">Cover</SelectItem>
                    <SelectItem value="contain">Contain</SelectItem>
                    <SelectItem value="stretch">Stretch</SelectItem>
                    <SelectItem value="tile">Tile</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Transform Controls */}
              {background.imageUrl && (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">
                      Scale: {background.imageTransform.scale.toFixed(2)}x
                    </Label>
                    <Slider
                      value={[background.imageTransform.scale * 100]}
                      min={10}
                      max={300}
                      step={1}
                      onValueChange={([value]) =>
                        setImageTransform({ scale: (value ?? 100) / 100 })
                      }
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">
                      Offset X: {background.imageTransform.offsetX.toFixed(2)}
                    </Label>
                    <Slider
                      value={[background.imageTransform.offsetX * 100]}
                      min={-100}
                      max={100}
                      step={1}
                      onValueChange={([value]) =>
                        setImageTransform({ offsetX: (value ?? 0) / 100 })
                      }
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">
                      Offset Y: {background.imageTransform.offsetY.toFixed(2)}
                    </Label>
                    <Slider
                      value={[background.imageTransform.offsetY * 100]}
                      min={-100}
                      max={100}
                      step={1}
                      onValueChange={([value]) =>
                        setImageTransform({ offsetY: (value ?? 0) / 100 })
                      }
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">
                      Rotation: {background.imageTransform.rotation}°
                    </Label>
                    <Slider
                      value={[background.imageTransform.rotation]}
                      min={0}
                      max={360}
                      step={1}
                      onValueChange={([value]) =>
                        setImageTransform({ rotation: value ?? 0 })
                      }
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">
                      Blur: {background.imageTransform.blur.toFixed(1)}
                    </Label>
                    <Slider
                      value={[background.imageTransform.blur * 10]}
                      min={0}
                      max={100}
                      step={1}
                      onValueChange={([value]) =>
                        setImageTransform({ blur: (value ?? 0) / 10 })
                      }
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">
                      Opacity: {Math.round(background.imageTransform.opacity * 100)}%
                    </Label>
                    <Slider
                      value={[background.imageTransform.opacity * 100]}
                      min={0}
                      max={100}
                      step={1}
                      onValueChange={([value]) =>
                        setImageTransform({ opacity: (value ?? 100) / 100 })
                      }
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Effects Section - always visible when HDRI is off */}
      {showBackgroundControls && (
        <div className="space-y-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Effects
          </h3>

          {/* Vignette */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="vignette-enabled"
                checked={background.effects.vignette.enabled}
                onCheckedChange={toggleVignette}
              />
              <Label htmlFor="vignette-enabled" className="text-xs cursor-pointer">
                Vignette
              </Label>
            </div>

            {background.effects.vignette.enabled && (
              <div className="space-y-3 pl-6">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">
                    Amount: {Math.round(background.effects.vignette.amount * 100)}%
                  </Label>
                  <Slider
                    value={[background.effects.vignette.amount * 100]}
                    min={0}
                    max={100}
                    step={1}
                    onValueChange={([value]) =>
                      setVignetteSettings({ amount: (value ?? 50) / 100 })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">
                    Softness: {Math.round(background.effects.vignette.softness * 100)}%
                  </Label>
                  <Slider
                    value={[background.effects.vignette.softness * 100]}
                    min={0}
                    max={100}
                    step={1}
                    onValueChange={([value]) =>
                      setVignetteSettings({ softness: (value ?? 50) / 100 })
                    }
                  />
                </div>
              </div>
            )}
          </div>

          {/* Grain */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="grain-enabled"
                checked={background.effects.grain.enabled}
                onCheckedChange={toggleGrain}
              />
              <Label htmlFor="grain-enabled" className="text-xs cursor-pointer">
                Grain
              </Label>
            </div>

            {background.effects.grain.enabled && (
              <div className="space-y-3 pl-6">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">
                    Amount: {Math.round(background.effects.grain.amount * 100)}%
                  </Label>
                  <Slider
                    value={[background.effects.grain.amount * 100]}
                    min={0}
                    max={100}
                    step={1}
                    onValueChange={([value]) =>
                      setGrainSettings({ amount: (value ?? 20) / 100 })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">
                    Scale: {background.effects.grain.scale.toFixed(1)}
                  </Label>
                  <Slider
                    value={[background.effects.grain.scale * 10]}
                    min={10}
                    max={100}
                    step={1}
                    onValueChange={([value]) =>
                      setGrainSettings({ scale: (value ?? 20) / 10 })
                    }
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Preset Gallery Dialog */}
      <Dialog open={showPresetGallery} onOpenChange={setShowPresetGallery}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <BackgroundPresetGallery onClose={() => setShowPresetGallery(false)} />
        </DialogContent>
      </Dialog>

      {/* Save Preset Dialog */}
      <SavePresetDialog
        open={showSavePresetDialog}
        onOpenChange={setShowSavePresetDialog}
        onSaved={() => {
          // Refresh gallery if it's open
          if (showPresetGallery) {
            setShowPresetGallery(false)
            setTimeout(() => setShowPresetGallery(true), 100)
          }
        }}
      />
    </div>
  )
}
