import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import type { UVTransform } from '@/types/texture'

interface UVTransformControlsProps {
  /** Current UV transform values */
  transform: UVTransform
  
  /** Called when scale changes */
  onScaleChange: (scaleX: number, scaleY: number) => void
  
  /** Called when offset changes */
  onOffsetChange: (offsetX: number, offsetY: number) => void
  
  /** Called when rotation changes */
  onRotationChange: (rotation: number) => void
}

/**
 * UV Transform Controls
 * 
 * Sliders for adjusting texture mapping:
 * - Scale (X/Y): 0.1x - 5.0x (tiling/zoom)
 * - Offset (X/Y): -1.0 to 1.0 (position)
 * - Rotation: 0-360° (angle)
 */
export function UVTransformControls({
  transform,
  onScaleChange,
  onOffsetChange,
  onRotationChange,
}: UVTransformControlsProps) {
  return (
    <div className="space-y-4">
      {/* Scale X */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Label className="text-xs">Scale X</Label>
          <span className="text-xs text-muted-foreground">{transform.scaleX.toFixed(2)}</span>
        </div>
        <Slider
          value={[transform.scaleX]}
          onValueChange={([value]) => onScaleChange(value ?? transform.scaleX, transform.scaleY)}
          min={0.1}
          max={5.0}
          step={0.1}
        />
      </div>
      
      {/* Scale Y */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Label className="text-xs">Scale Y</Label>
          <span className="text-xs text-muted-foreground">{transform.scaleY.toFixed(2)}</span>
        </div>
        <Slider
          value={[transform.scaleY]}
          onValueChange={([value]) => onScaleChange(transform.scaleX, value ?? transform.scaleY)}
          min={0.1}
          max={5.0}
          step={0.1}
        />
      </div>
      
      {/* Offset X */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Label className="text-xs">Offset X</Label>
          <span className="text-xs text-muted-foreground">{transform.offsetX.toFixed(2)}</span>
        </div>
        <Slider
          value={[transform.offsetX]}
          onValueChange={([value]) => onOffsetChange(value ?? transform.offsetX, transform.offsetY)}
          min={-1.0}
          max={1.0}
          step={0.01}
        />
      </div>
      
      {/* Offset Y */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Label className="text-xs">Offset Y</Label>
          <span className="text-xs text-muted-foreground">{transform.offsetY.toFixed(2)}</span>
        </div>
        <Slider
          value={[transform.offsetY]}
          onValueChange={([value]) => onOffsetChange(transform.offsetX, value ?? transform.offsetY)}
          min={-1.0}
          max={1.0}
          step={0.01}
        />
      </div>
      
      {/* Rotation */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Label className="text-xs">Rotation</Label>
          <span className="text-xs text-muted-foreground">{Math.round((transform.rotation * 180) / Math.PI)}°</span>
        </div>
        <Slider
          value={[transform.rotation]}
          onValueChange={([value]) => onRotationChange(value ?? transform.rotation)}
          min={0}
          max={Math.PI * 2}
          step={Math.PI / 180}  // 1 degree
        />
      </div>
    </div>
  )
}
