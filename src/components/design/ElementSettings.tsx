import { useCallback, useRef } from 'react'
import {
  Bold,
  Trash2,
  MoveHorizontal,
  MoveVertical,
  Scaling,
  Space,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { isValidHex } from '@/lib/colors'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { useCompositorStore, useCardStore } from '@/stores'
import {
  ELEMENT_MATERIAL_PRESETS,
  PRESET_LABELS,
  PRESET_KEYS,
} from '@/constants/elementMaterialPresets'
import {
  fontSizePtToNormalizedHeight,
  normalizedHeightToFontSizePt,
} from '@/lib/elements/coordinateConversion'
import type { ElementMaterial, ElementMaterialPreset } from '@/types'

export function ElementSettings() {
  const elements = useCompositorStore((s) => s.elements)
  const selectedId = useCompositorStore((s) => s.selectedId)
  const updateElement = useCompositorStore((s) => s.updateElement)
  const deleteElement = useCompositorStore((s) => s.deleteElement)
  const orientation = useCardStore((s) => s.orientation)
  const colorInputRef = useRef<HTMLInputElement>(null)

  const element = elements.find((el) => el.id === selectedId)

  // All hooks must be called unconditionally (before any return)
  const handleLetterSpacingChange = useCallback(
    (spacing: number) => {
      if (!element?.textData) return
      updateElement(element.id, {
        textData: { ...element.textData, letterSpacing: spacing },
      })
    },
    [element, updateElement]
  )

  const handleMaterialPropChange = useCallback(
    (prop: keyof ElementMaterial, value: number) => {
      if (!element) return
      updateElement(element.id, {
        material: { ...element.material, [prop]: value },
        materialPreset: null,
      })
    },
    [element, updateElement]
  )

  const handleIridescenceThicknessChange = useCallback(
    (index: 0 | 1, value: number) => {
      if (!element) return
      const range = [...element.material.iridescenceThicknessRange] as [number, number]
      range[index] = value
      updateElement(element.id, {
        material: { ...element.material, iridescenceThicknessRange: range },
        materialPreset: null,
      })
    },
    [element, updateElement]
  )

  if (!element) return null

  // --- Text handlers ---

  const handleTextChange = (content: string) => {
    if (!element.textData) return
    updateElement(element.id, {
      textData: { ...element.textData, content },
    })
  }

  const applyFontSize = (pt: number) => {
    if (!element.textData) return
    const clampedPt = Math.max(1, Math.min(200, pt))
    updateElement(element.id, {
      textData: { ...element.textData, fontSize: clampedPt },
      size: { ...element.size, height: fontSizePtToNormalizedHeight(clampedPt, orientation) },
    })
  }

  const handleFontWeightToggle = () => {
    if (!element.textData) return
    updateElement(element.id, {
      textData: {
        ...element.textData,
        fontWeight: element.textData.fontWeight === 'normal' ? 'bold' : 'normal',
      },
    })
  }

  // --- Material handlers ---

  const handleColorChange = (color: string) => {
    if (!isValidHex(color)) return
    updateElement(element.id, {
      material: { ...element.material, color: color.toLowerCase() },
      materialPreset: null,
    })
  }

  const handleHexInputChange = (raw: string) => {
    const value = raw.startsWith('#') ? raw : `#${raw}`
    if (isValidHex(value)) {
      handleColorChange(value)
    }
  }

  const handlePresetSelect = (preset: ElementMaterialPreset) => {
    const mat = ELEMENT_MATERIAL_PRESETS[preset]
    updateElement(element.id, {
      material: { ...mat },
      materialPreset: preset,
    })
  }

  // --- Position / Size handlers ---

  const handlePositionChange = (axis: 'x' | 'y', pct: number) => {
    updateElement(element.id, {
      position: { ...element.position, [axis]: Math.max(0, Math.min(100, pct)) / 100 },
    })
  }

  const handleSizeChange = (dim: 'width' | 'height', pct: number) => {
    updateElement(element.id, {
      size: { ...element.size, [dim]: Math.max(1, Math.min(100, pct)) / 100 },
    })
  }

  const handleDelete = () => deleteElement(element.id)

  // Current font size in points
  const currentPt = element.textData
    ? Math.round(normalizedHeightToFontSizePt(element.size.height, orientation))
    : 0

  return (
    <div className="space-y-4">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-medium text-foreground">{element.name}</h4>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 text-destructive hover:bg-destructive/10"
          onClick={handleDelete}
        >
          <Trash2 size={12} />
        </Button>
      </div>

      {/* ── Text Controls ── */}
      {element.type === 'text' && element.textData && (
        <>
          {/* Content */}
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Content</Label>
            <Input
              value={element.textData.content}
              onChange={(e) => handleTextChange(e.target.value)}
              className="h-8 text-xs"
              aria-label="Content"
            />
          </div>

          {/* Font size + Bold */}
          <div className="flex items-end gap-2">
            <div className="flex-1 space-y-1.5">
              <Label className="text-xs text-muted-foreground">Size (pt)</Label>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 w-7 p-0 text-xs"
                  onClick={() => applyFontSize(currentPt - 1)}
                >
                  −
                </Button>
                <Input
                  type="number"
                  min={1}
                  max={200}
                  step={1}
                  value={currentPt}
                  onChange={(e) => applyFontSize(Number(e.target.value))}
                  className="h-7 text-center text-xs font-mono"
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 w-7 p-0 text-xs"
                  onClick={() => applyFontSize(currentPt + 1)}
                >
                  +
                </Button>
              </div>
            </div>
            <Button
              variant={element.textData.fontWeight === 'bold' ? 'default' : 'outline'}
              size="sm"
              className="h-7 w-7 p-0"
              onClick={handleFontWeightToggle}
            >
              <Bold size={14} />
            </Button>
          </div>

          {/* Letter Spacing — matches MaterialPropertiesSection slider pattern */}
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              <Space size={12} className="mr-1 inline-block align-text-bottom text-muted-foreground/60" />
              Letter Spacing: {(element.textData.letterSpacing * 100).toFixed(0)}%
            </Label>
            <Slider
              value={[element.textData.letterSpacing * 100]}
              min={0}
              max={30}
              step={1}
              onValueChange={([v]) => handleLetterSpacingChange((v ?? 0) / 100)}
            />
            <div className="flex justify-between text-[10px] text-muted-foreground/70">
              <span>None</span>
              <span>Wide</span>
            </div>
          </div>

          <div className="border-t border-border/50" />
        </>
      )}

      {/* ── Color ── */}
      <div className="space-y-1.5">
        <Label className="text-xs text-muted-foreground">Color</Label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => colorInputRef.current?.click()}
            className={cn(
              'h-8 w-8 rounded-md border border-border transition-colors flex-shrink-0',
              'hover:border-foreground/50',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
            )}
            style={{ backgroundColor: element.material.color }}
            aria-label="Pick element color"
          >
            <input
              ref={colorInputRef}
              type="color"
              value={element.material.color}
              onChange={(e) => handleColorChange(e.target.value)}
              className="sr-only"
              aria-hidden="true"
            />
          </button>
          <Input
            value={element.material.color}
            onChange={(e) => handleHexInputChange(e.target.value)}
            placeholder="#000000"
            maxLength={7}
            className={cn(
              'h-8 flex-1 font-mono text-xs uppercase',
              !isValidHex(element.material.color) && 'border-destructive'
            )}
          />
        </div>
      </div>

      {/* ── Material Preset (circle swatches) ── */}
      <div className="space-y-1.5">
        <h4 className="text-xs font-medium text-muted-foreground">Material Preset</h4>
        <div className="flex items-center gap-3">
          {PRESET_KEYS.map((key) => {
            const preset = ELEMENT_MATERIAL_PRESETS[key]
            const isSelected = element.materialPreset === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => handlePresetSelect(key)}
                className={cn(
                  'group relative flex flex-col items-center gap-1',
                  'focus-visible:outline-none'
                )}
                title={PRESET_LABELS[key]}
              >
                {/* Circle swatch — matches ColorPickerPopover sizing/border pattern */}
                <div
                  className={cn(
                    'h-8 w-8 rounded-full border-2 transition-all',
                    isSelected
                      ? 'border-primary ring-2 ring-primary/30 scale-110'
                      : 'border-border hover:border-foreground/50 hover:scale-105'
                  )}
                  style={{ backgroundColor: preset.color }}
                />
                <span
                  className={cn(
                    'text-[9px] leading-none transition-colors',
                    isSelected ? 'text-primary font-medium' : 'text-muted-foreground/70'
                  )}
                >
                  {PRESET_LABELS[key]}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Material Properties (PBR sliders) ── */}
      {/* Matches MaterialPropertiesSection pattern exactly: space-y-1.5, Label with value, Slider, range labels */}
      <div>
        <h4 className="text-xs font-medium text-muted-foreground mb-3">
          Material Properties
        </h4>
        <div className="space-y-3">
          {/* Metalness */}
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              Metalness: {Math.round(element.material.metalness * 100)}%
            </Label>
            <Slider
              value={[element.material.metalness * 100]}
              max={100}
              step={1}
              onValueChange={([v]) => handleMaterialPropChange('metalness', (v ?? 0) / 100)}
            />
            <div className="flex justify-between text-[10px] text-muted-foreground/70">
              <span>Plastic</span>
              <span>Metal</span>
            </div>
          </div>

          {/* Roughness */}
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              Roughness: {Math.round(element.material.roughness * 100)}%
            </Label>
            <Slider
              value={[element.material.roughness * 100]}
              max={100}
              step={1}
              onValueChange={([v]) => handleMaterialPropChange('roughness', (v ?? 0) / 100)}
            />
            <div className="flex justify-between text-[10px] text-muted-foreground/70">
              <span>Mirror</span>
              <span>Matte</span>
            </div>
          </div>

          {/* Clearcoat */}
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              Clearcoat: {Math.round(element.material.clearcoat * 100)}%
            </Label>
            <Slider
              value={[element.material.clearcoat * 100]}
              max={100}
              step={1}
              onValueChange={([v]) => handleMaterialPropChange('clearcoat', (v ?? 0) / 100)}
            />
            <div className="flex justify-between text-[10px] text-muted-foreground/70">
              <span>None</span>
              <span>Glossy</span>
            </div>
          </div>

          {/* Clearcoat Roughness — progressive disclosure with pl-4 indent */}
          {element.material.clearcoat > 0 && (
            <div className="space-y-1.5 pl-4">
              <Label className="text-xs text-muted-foreground">
                Clearcoat Roughness: {Math.round(element.material.clearcoatRoughness * 100)}%
              </Label>
              <Slider
                value={[element.material.clearcoatRoughness * 100]}
                max={100}
                step={1}
                onValueChange={([v]) => handleMaterialPropChange('clearcoatRoughness', (v ?? 0) / 100)}
              />
              <div className="flex justify-between text-[10px] text-muted-foreground/70">
                <span>Mirror</span>
                <span>Diffuse</span>
              </div>
            </div>
          )}

          {/* Iridescence */}
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              Iridescence: {Math.round(element.material.iridescence * 100)}%
            </Label>
            <Slider
              value={[element.material.iridescence * 100]}
              max={100}
              step={1}
              onValueChange={([v]) => handleMaterialPropChange('iridescence', (v ?? 0) / 100)}
            />
            <div className="flex justify-between text-[10px] text-muted-foreground/70">
              <span>None</span>
              <span>Full</span>
            </div>
          </div>

          {/* Iridescence details — progressive disclosure with pl-4 indent */}
          {element.material.iridescence > 0 && (
            <>
              <div className="space-y-1.5 pl-4">
                <Label className="text-xs text-muted-foreground">
                  Iridescence IOR: {element.material.iridescenceIOR.toFixed(2)}
                </Label>
                <Slider
                  value={[element.material.iridescenceIOR * 100]}
                  min={100}
                  max={233}
                  step={1}
                  onValueChange={([v]) => handleMaterialPropChange('iridescenceIOR', (v ?? 130) / 100)}
                />
                <div className="flex justify-between text-[10px] text-muted-foreground/70">
                  <span>1.00</span>
                  <span>2.33</span>
                </div>
              </div>

              <div className="space-y-1.5 pl-4">
                <Label className="text-xs text-muted-foreground">
                  Thin Film Thickness (nm)
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    min={0}
                    max={800}
                    step={10}
                    value={element.material.iridescenceThicknessRange[0]}
                    onChange={(e) => handleIridescenceThicknessChange(0, Number(e.target.value))}
                    className="h-7 text-xs"
                  />
                  <Input
                    type="number"
                    min={0}
                    max={800}
                    step={10}
                    value={element.material.iridescenceThicknessRange[1]}
                    onChange={(e) => handleIridescenceThicknessChange(1, Number(e.target.value))}
                    className="h-7 text-xs"
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Transform (Position & Size) ── */}
      <div>
        <h4 className="text-xs font-medium text-muted-foreground mb-2">Transform</h4>
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-1">
              <MoveHorizontal size={12} className="flex-shrink-0 text-muted-foreground/60" />
              <Input
                type="number"
                min={0}
                max={100}
                step={1}
                value={Math.round(element.position.x * 100)}
                onChange={(e) => handlePositionChange('x', Number(e.target.value))}
                className="h-7 text-xs"
              />
            </div>
            <div className="flex items-center gap-1">
              <MoveVertical size={12} className="flex-shrink-0 text-muted-foreground/60" />
              <Input
                type="number"
                min={0}
                max={100}
                step={1}
                value={Math.round(element.position.y * 100)}
                onChange={(e) => handlePositionChange('y', Number(e.target.value))}
                className="h-7 text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-1">
              <Scaling size={12} className="flex-shrink-0 text-muted-foreground/60" />
              <span className="text-[10px] text-muted-foreground/70">W</span>
              <Input
                type="number"
                min={1}
                max={100}
                step={1}
                value={Math.round(element.size.width * 100)}
                onChange={(e) => handleSizeChange('width', Number(e.target.value))}
                className="h-7 text-xs"
              />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-muted-foreground/70">H</span>
              <Input
                type="number"
                min={1}
                max={100}
                step={1}
                value={Math.round(element.size.height * 100)}
                onChange={(e) => handleSizeChange('height', Number(e.target.value))}
                className="h-7 text-xs"
              />
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}
