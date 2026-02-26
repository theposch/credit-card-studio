import { useState } from 'react'
import { Upload, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
import { TextureSelector } from '@/components/ui/TextureSelector'
import { TextureUploadDialog } from '@/components/ui/TextureUploadDialog'
import { UVTransformControls } from '@/components/ui/UVTransformControls'
import { useMaterialStore } from '@/stores'
import type { TextureBundleResult } from '@/lib/textures/textureBundleParser'

/**
 * Texture Section
 * Texture selection, loading state, UV controls, displacement, custom upload.
 * Textures are applied to both front and back surfaces (locked together).
 */
export function TextureSection() {
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const {
    textures,
    textureLoading,
    setTexturePreset,
    setTextureDisplacement,
    setTextureDisplacementScale,
    setTextureUVScale,
    setTextureUVOffset,
    setTextureUVRotation,
    resetTextureUVTransform,
    clearTexture,
    addCustomPreset,
  } = useMaterialStore()

  const handleUploadComplete = async (result: TextureBundleResult) => {
    await addCustomPreset(result.preset, result.blobURLs, result.storedPreset)
    setTexturePreset('front', result.preset.id)
    setUploadDialogOpen(false)
  }

  const hasTexture = !!textures.front.presetId
  const isLoading = textureLoading.front.isLoading

  return (
    <div>
      <h4 className="text-xs font-medium text-muted-foreground mb-3">
        Texture (Front & Back)
      </h4>
      <div className="space-y-3">
        <TextureSelector
          value={textures.front.presetId}
          onChange={(presetId) => setTexturePreset('front', presetId)}
          label="Texture Preset"
        />

        {/* Upload Custom Texture */}
        <Button
          variant="outline"
          size="sm"
          className="w-full text-xs"
          onClick={() => setUploadDialogOpen(true)}
        >
          <Upload className="h-3 w-3 mr-2" />
          Upload Custom Texture
        </Button>

        {/* Loading indicator with preset name */}
        {isLoading && (
          <div className="text-xs text-muted-foreground animate-pulse">
            Loading texture: {Math.round(textureLoading.front.progress * 100)}%
          </div>
        )}

        {/* Error message */}
        {textureLoading.front.error && (
          <div className="text-xs text-red-500">
            Error: {textureLoading.front.error}
          </div>
        )}

        {/* Texture-specific controls (only when texture active and loaded) */}
        {hasTexture && !isLoading && (
          <>
            {/* Displacement Toggle */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="displacement"
                checked={textures.front.displacementEnabled}
                onCheckedChange={(checked) =>
                  setTextureDisplacement('front', checked as boolean)
                }
              />
              <Label htmlFor="displacement" className="text-xs cursor-pointer">
                Displacement (3D depth)
              </Label>
            </div>

            {/* Displacement Strength Slider */}
            {textures.front.displacementEnabled && (
              <div className="space-y-1.5 pl-6">
                <Label className="text-xs text-muted-foreground">
                  Depth: {(textures.front.displacementScale * 100).toFixed(0)}%
                </Label>
                <Slider
                  value={[textures.front.displacementScale * 100]}
                  min={1}
                  max={20}
                  step={1}
                  onValueChange={(vals) =>
                    setTextureDisplacementScale(
                      'front',
                      (vals[0] ?? 5) / 100,
                    )
                  }
                  className="w-full"
                />
                <div className="flex justify-between text-[10px] text-muted-foreground/70">
                  <span>Subtle</span>
                  <span>Dramatic</span>
                </div>
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs"
              onClick={() => clearTexture('front')}
            >
              Clear Texture
            </Button>

            {/* Divider */}
            <div className="border-t border-border/50 my-2" />

            {/* UV Transform with Reset */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-medium text-muted-foreground">
                  UV Transform
                </h4>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs"
                  onClick={() => resetTextureUVTransform('front')}
                  title="Reset UV transform to defaults"
                >
                  <RotateCcw className="h-3 w-3 mr-1" />
                  Reset
                </Button>
              </div>
              <UVTransformControls
                transform={textures.front.uvTransform}
                onScaleChange={(x, y) => setTextureUVScale('front', x, y)}
                onOffsetChange={(x, y) => setTextureUVOffset('front', x, y)}
                onRotationChange={(r) => setTextureUVRotation('front', r)}
              />
            </div>
          </>
        )}
      </div>

      {/* Upload Dialog */}
      <TextureUploadDialog
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        onUploadComplete={handleUploadComplete}
      />
    </div>
  )
}
