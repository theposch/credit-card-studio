import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { usePostProcessingStore } from '@/stores'

/**
 * Post-Processing Controls UI
 * User controls for SSAO, Bloom, and Anti-Aliasing
 * 
 * Features:
 * - Quality presets for easy configuration
 * - Per-effect toggles and fine-tuning
 * - Reset buttons for each effect
 * - Master on/off toggle
 */
export function PostProcessingControls() {
  const {
    settings,
    togglePostProcessing,
    toggleSSAO,
    setSSAOIntensity,
    setSSAORadius,
    resetSSAO,
    toggleBloom,
    setBloomIntensity,
    setBloomThreshold,
    resetBloom,
    setAAType,
    applyQualityPreset,
  } = usePostProcessingStore()
  
  return (
    <div className="space-y-4">
      {/* Master Toggle */}
      <div className="flex items-center justify-between">
        <Label htmlFor="pp-enabled">Post-Processing</Label>
        <Checkbox
          id="pp-enabled"
          checked={settings.enabled}
          onCheckedChange={togglePostProcessing}
        />
      </div>
      
      {/* Quality Preset */}
      {settings.enabled && (
        <div className="space-y-2">
          <Label>Quality Preset</Label>
          <Select
            onValueChange={(value) => applyQualityPreset(value as 'low' | 'medium' | 'high' | 'ultra')}
            defaultValue="high"
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low (Fast)</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="ultra">Ultra (Slow)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
      
      {settings.enabled && (
        <>
          {/* SSAO Section */}
          <div className="space-y-3 pt-2 border-t">
            <div className="flex items-center justify-between">
              <Label htmlFor="ssao-enabled">Ambient Occlusion</Label>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetSSAO}
                >
                  Reset
                </Button>
                <Checkbox
                  id="ssao-enabled"
                  checked={settings.ssao.enabled}
                  onCheckedChange={toggleSSAO}
                />
              </div>
            </div>
            
            {settings.ssao.enabled && (
              <>
                <div className="space-y-2">
                  <Label>Intensity: {settings.ssao.intensity}</Label>
                  <Slider
                    value={[settings.ssao.intensity]}
                    onValueChange={([v]) => setSSAOIntensity(v ?? 30)}
                    min={0}
                    max={50}
                    step={1}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Radius: {settings.ssao.radius.toFixed(2)}</Label>
                  <Slider
                    value={[settings.ssao.radius]}
                    onValueChange={([v]) => setSSAORadius(v ?? 0.1)}
                    min={0.01}
                    max={0.5}
                    step={0.01}
                  />
                </div>
              </>
            )}
          </div>
          
          {/* Bloom Section */}
          <div className="space-y-3 pt-2 border-t">
            <div className="flex items-center justify-between">
              <Label htmlFor="bloom-enabled">Bloom (Glow)</Label>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetBloom}
                >
                  Reset
                </Button>
                <Checkbox
                  id="bloom-enabled"
                  checked={settings.bloom.enabled}
                  onCheckedChange={toggleBloom}
                />
              </div>
            </div>
            
            {settings.bloom.enabled && (
              <>
                <div className="space-y-2">
                  <Label>Intensity: {settings.bloom.intensity.toFixed(1)}</Label>
                  <Slider
                    value={[settings.bloom.intensity]}
                    onValueChange={([v]) => setBloomIntensity(v ?? 0.3)}
                    min={0}
                    max={3}
                    step={0.1}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Threshold: {settings.bloom.luminanceThreshold.toFixed(2)}</Label>
                  <Slider
                    value={[settings.bloom.luminanceThreshold]}
                    onValueChange={([v]) => setBloomThreshold(v ?? 0.9)}
                    min={0}
                    max={1}
                    step={0.05}
                  />
                </div>
              </>
            )}
          </div>
          
          {/* Anti-Aliasing Section */}
          <div className="space-y-2 pt-2 border-t">
            <Label>Anti-Aliasing</Label>
            <Select
              value={settings.antialiasing.type}
              onValueChange={(value) => setAAType(value as 'none' | 'smaa' | 'fxaa')}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None (Fastest)</SelectItem>
                <SelectItem value="fxaa">FXAA (Fast)</SelectItem>
                <SelectItem value="smaa">SMAA (Quality)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </>
      )}
    </div>
  )
}
