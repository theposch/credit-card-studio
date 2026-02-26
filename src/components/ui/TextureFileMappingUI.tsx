import { useState, useEffect, useRef, useCallback } from 'react'
import { Upload } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { TextureFilePreview } from '@/components/ui/TextureFilePreview'
import { validateFileFormat } from '@/lib/textures/textureValidation'
import type { TextureMappingSuggestion, TextureMapping } from '@/lib/textures/textureMapping'
import type { TextureMapType } from '@/lib/textures/textureLoader'

interface TextureFileMappingUIProps {
  /** Suggested mappings from auto-detection */
  suggestions: TextureMappingSuggestion
  /** Callback when user changes mapping */
  onChange: (mapping: TextureMapping) => void
}

/**
 * Smart File Mapping UI
 * Shows each texture slot with dropdown to select which file to use.
 * When no candidates were auto-detected, allows the user to upload a file
 * directly for that slot without returning to step 1.
 */
export function TextureFileMappingUI({ suggestions, onChange }: TextureFileMappingUIProps) {
  const [mapping, setMapping] = useState<TextureMapping>({
    color: suggestions.color.selected,
    normal: suggestions.normal.selected,
    roughness: suggestions.roughness.selected,
    metalness: suggestions.metalness.selected,
    ao: suggestions.ao.selected,
    displacement: suggestions.displacement.selected,
  })

  // Files added manually per slot (merged with auto-detected candidates)
  const [localCandidates, setLocalCandidates] = useState<Partial<Record<TextureMapType, File[]>>>({})

  // Per-slot upload errors (shown beneath the picker)
  const [uploadErrors, setUploadErrors] = useState<Partial<Record<TextureMapType, string>>>({})

  // Single hidden file input shared across all slots; active slot tracked by ref
  const fileInputRef = useRef<HTMLInputElement>(null)
  const activeSlotTypeRef = useRef<TextureMapType | null>(null)

  // Update parent when mapping changes
  useEffect(() => {
    onChange(mapping)
  }, [mapping, onChange])

  const updateSlot = (type: TextureMapType, file: File | null) => {
    setMapping(prev => ({ ...prev, [type]: file }))
  }

  const handleManualUploadClick = useCallback((type: TextureMapType) => {
    setUploadErrors(prev => ({ ...prev, [type]: undefined }))
    activeSlotTypeRef.current = type
    fileInputRef.current?.click()
  }, [])

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    // Reset input so the same file can be re-selected later
    e.target.value = ''

    if (!file || !activeSlotTypeRef.current) return
    const slotType = activeSlotTypeRef.current

    const formatResult = validateFileFormat(file)
    if (!formatResult.valid) {
      setUploadErrors(prev => ({
        ...prev,
        [slotType]: formatResult.errors[0] ?? 'Unsupported file format',
      }))
      return
    }

    // Add to local candidates and immediately select for this slot
    setLocalCandidates(prev => ({
      ...prev,
      [slotType]: [...(prev[slotType] ?? []), file],
    }))
    setMapping(prev => ({ ...prev, [slotType]: file }))
  }, [])

  const renderSlot = (
    type: TextureMapType,
    label: string,
    slot: TextureMappingSuggestion[TextureMapType]
  ) => {
    const effectiveCandidates = [...slot.candidates, ...(localCandidates[type] ?? [])]
    const selectedFile = mapping[type]
    const hasMultipleCandidates = effectiveCandidates.length > 1
    const isValid = !slot.required || selectedFile !== null
    const slotUploadError = uploadErrors[type]

    return (
      <div key={type} className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">
            {label}
            {slot.required && <span className="text-destructive ml-1">*</span>}
            {!slot.required && <span className="text-muted-foreground text-xs ml-1">(Optional)</span>}
          </Label>
          {isValid ? (
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          ) : (
            <AlertCircle className="h-4 w-4 text-destructive" />
          )}
        </div>

        {effectiveCandidates.length > 0 ? (
          <div className="space-y-3">
            {/* Visual Preview */}
            {selectedFile && (
              <div className="border rounded-lg p-2 bg-muted/5">
                <TextureFilePreview
                  file={selectedFile}
                  className="w-full h-32"
                />
                <p className="text-xs text-muted-foreground mt-2 text-center truncate">
                  {selectedFile.name}
                </p>
              </div>
            )}

            {/* File Selection Dropdown */}
            <Select
              value={selectedFile?.name || 'none'}
              onValueChange={(value) => {
                if (value === 'none') {
                  updateSlot(type, null)
                } else {
                  const file = effectiveCandidates.find(f => f.name === value)
                  updateSlot(type, file || null)
                }
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {!slot.required && (
                  <SelectItem value="none">
                    <span className="text-muted-foreground">None</span>
                  </SelectItem>
                )}
                {effectiveCandidates.map((file) => (
                  <SelectItem key={file.name} value={file.name}>
                    <div className="flex items-center gap-2 w-full">
                      <span className="truncate flex-1 text-left">{file.name}</span>
                      <span className="text-xs text-muted-foreground flex-shrink-0">
                        ({(file.size / 1024).toFixed(0)}KB)
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {hasMultipleCandidates && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  {effectiveCandidates.length} files detected. Review and adjust if needed.
                </AlertDescription>
              </Alert>
            )}
          </div>
        ) : (
          /* No candidates — offer inline upload */
          <div className="p-4 border border-dashed border-border rounded-md bg-muted/10 text-center space-y-3">
            <p className="text-sm text-muted-foreground">
              No {label.toLowerCase()} file detected
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleManualUploadClick(type)}
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload file
            </Button>
            {!slot.required && (
              <p className="text-xs text-muted-foreground">This is optional — continue without it</p>
            )}
            {slotUploadError && (
              <p className="text-xs text-destructive">{slotUploadError}</p>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Hidden file input shared across all slots */}
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".png,.jpg,.jpeg,.exr"
        onChange={handleFileInputChange}
      />

      <div className="border-b pb-2">
        <h4 className="text-sm font-semibold">Texture Map Assignment</h4>
        <p className="text-xs text-muted-foreground mt-1">
          Review and adjust which files are used for each texture slot
        </p>
      </div>

      {renderSlot('color', 'Color / Albedo', suggestions.color)}
      {renderSlot('normal', 'Normal Map', suggestions.normal)}
      {renderSlot('roughness', 'Roughness', suggestions.roughness)}
      {renderSlot('metalness', 'Metalness', suggestions.metalness)}
      {renderSlot('ao', 'Ambient Occlusion', suggestions.ao)}
      {renderSlot('displacement', 'Displacement / Height', suggestions.displacement)}
    </div>
  )
}
