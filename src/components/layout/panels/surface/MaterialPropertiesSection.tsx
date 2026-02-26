import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { useMaterialStore } from '@/stores'
import { MATERIAL_PRESETS } from '@/lib/materials'

/**
 * Material Properties Section
 *
 * Controls PBR properties applied to both front and back surfaces:
 * - Metalness (0% = plastic, 100% = metal)
 * - Roughness (0% = mirror, 100% = matte)
 * - Clearcoat (0% = none, 100% = glossy coating)
 * - Clearcoat Roughness (visible only when clearcoat > 0)
 *
 * When a texture is active, metalness/roughness act as multipliers on the texture maps.
 */
export function MaterialPropertiesSection() {
  const {
    surfaces,
    textures,
    currentPreset,
    setSurfaceMetalness,
    setSurfaceRoughness,
    setSurfaceClearcoat,
    setSurfaceClearcoatRoughness,
  } = useMaterialStore()

  const hasTexture = !!textures.front.presetId

  const setMetalness = (value: number) => {
    setSurfaceMetalness('front', value)
    setSurfaceMetalness('back', value)
  }

  const setRoughness = (value: number) => {
    setSurfaceRoughness('front', value)
    setSurfaceRoughness('back', value)
  }

  const setClearcoat = (value: number) => {
    setSurfaceClearcoat('front', value)
    setSurfaceClearcoat('back', value)
    setSurfaceClearcoat('core', value)
  }

  const setClearcoatRoughness = (value: number) => {
    setSurfaceClearcoatRoughness('front', value)
    setSurfaceClearcoatRoughness('back', value)
    setSurfaceClearcoatRoughness('core', value)
  }

  const handleReset = () => {
    // Reset to current preset defaults, or glossy plastic if no preset
    const presetConfig = currentPreset
      ? MATERIAL_PRESETS[currentPreset]?.config
      : MATERIAL_PRESETS.glossyPlastic.config

    if (presetConfig) {
      setMetalness(presetConfig.metalness ?? 0)
      setRoughness(presetConfig.roughness ?? 0.5)
      setClearcoat(presetConfig.clearcoat ?? 0)
      setClearcoatRoughness(presetConfig.clearcoatRoughness ?? 0.1)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-medium text-muted-foreground">
          Material Properties{' '}
          {hasTexture && (
            <span className="text-blue-500">(Multiplier)</span>
          )}
        </h4>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 px-2 text-xs"
          onClick={handleReset}
          title="Reset to preset defaults"
        >
          <RotateCcw className="h-3 w-3 mr-1" />
          Reset
        </Button>
      </div>
      <div className="space-y-3">
        {/* Metalness */}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">
            Metalness: {((surfaces.front.metalness ?? 0) * 100).toFixed(0)}%
            {hasTexture && (
              <span className="ml-2 text-xs text-blue-500">x map</span>
            )}
          </Label>
          <Slider
            value={[(surfaces.front.metalness ?? 0) * 100]}
            max={hasTexture ? 200 : 100}
            step={1}
            onValueChange={(vals) => setMetalness((vals[0] ?? 0) / 100)}
          />
          <div className="flex justify-between text-[10px] text-muted-foreground/70">
            <span>Plastic</span>
            <span>{hasTexture ? '200%' : 'Metal'}</span>
          </div>
        </div>

        {/* Roughness */}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">
            Roughness: {((surfaces.front.roughness ?? 0.5) * 100).toFixed(0)}%
            {hasTexture && (
              <span className="ml-2 text-xs text-blue-500">x map</span>
            )}
          </Label>
          <Slider
            value={[(surfaces.front.roughness ?? 0.5) * 100]}
            max={hasTexture ? 200 : 100}
            step={1}
            onValueChange={(vals) => setRoughness((vals[0] ?? 0) / 100)}
          />
          <div className="flex justify-between text-[10px] text-muted-foreground/70">
            <span>Mirror</span>
            <span>{hasTexture ? '200%' : 'Matte'}</span>
          </div>
        </div>

        {/* Clearcoat */}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">
            Clearcoat: {((surfaces.front.clearcoat ?? 0) * 100).toFixed(0)}%
          </Label>
          <Slider
            value={[(surfaces.front.clearcoat ?? 0) * 100]}
            max={100}
            step={1}
            onValueChange={(vals) => setClearcoat((vals[0] ?? 0) / 100)}
          />
          <div className="flex justify-between text-[10px] text-muted-foreground/70">
            <span>None</span>
            <span>Glossy</span>
          </div>
        </div>

        {/* Clearcoat Roughness (progressive disclosure) */}
        {(surfaces.front.clearcoat ?? 0) > 0 && (
          <div className="space-y-1.5 pl-4">
            <Label className="text-xs text-muted-foreground">
              Clearcoat Roughness:{' '}
              {(
                (surfaces.front.clearcoatRoughness ?? 0.1) * 100
              ).toFixed(0)}
              %
            </Label>
            <Slider
              value={[(surfaces.front.clearcoatRoughness ?? 0.1) * 100]}
              max={100}
              step={1}
              onValueChange={(vals) =>
                setClearcoatRoughness((vals[0] ?? 0) / 100)
              }
            />
            <div className="flex justify-between text-[10px] text-muted-foreground/70">
              <span>Mirror</span>
              <span>Diffuse</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
