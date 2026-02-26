import { useState, useCallback, useEffect } from 'react'
import { Upload, X, AlertCircle, CheckCircle2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  validateFileFormat, 
  validateFileSize,
} from '@/lib/textures/textureValidation'
import { 
  suggestTextureMappings, 
  validateMapping, 
  type TextureMapping, 
  type TextureMappingSuggestion 
} from '@/lib/textures/textureMapping'
import { createCustomPreset } from '@/lib/textures/textureBundleParser'
import type { TextureBundleResult } from '@/lib/textures/textureBundleParser'
import { TextureFileMappingUI } from '@/components/ui/TextureFileMappingUI'

interface TextureUploadDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onUploadComplete: (result: TextureBundleResult) => void
}

interface FileValidationState {
  file: File
  valid: boolean
  errors: string[]
  warnings: string[]
}

type DialogStep = 'upload' | 'review'

export function TextureUploadDialog({
  open,
  onOpenChange,
  onUploadComplete,
}: TextureUploadDialogProps) {
  const [currentStep, setCurrentStep] = useState<DialogStep>('upload')
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [presetName, setPresetName] = useState('')
  const [validationState, setValidationState] = useState<FileValidationState[]>([])
  const [mappingSuggestions, setMappingSuggestions] = useState<TextureMappingSuggestion | null>(null)
  const [userMapping, setUserMapping] = useState<TextureMapping | null>(null)
  const [mappingError, setMappingError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  // Reset to initial state when dialog opens/closes
  useEffect(() => {
    if (!open) {
      setCurrentStep('upload')
      setSelectedFiles([])
      setPresetName('')
      setValidationState([])
      setMappingSuggestions(null)
      setUserMapping(null)
      setMappingError(null)
    }
  }, [open])

  const handleFiles = useCallback((files: FileList | File[]) => {
    const fileArray = Array.from(files)
    setSelectedFiles(fileArray)
    setMappingError(null)

    // Validate each file
    const validated: FileValidationState[] = fileArray.map(file => {
      const formatResult = validateFileFormat(file)
      const sizeResult = validateFileSize(file)
      
      return {
        file,
        valid: formatResult.valid && sizeResult.valid,
        errors: [...formatResult.errors, ...sizeResult.errors],
        warnings: [...formatResult.warnings, ...sizeResult.warnings],
      }
    })

    setValidationState(validated)

    // Generate mapping suggestions
    const suggestions = suggestTextureMappings(fileArray)
    setMappingSuggestions(suggestions)
    
    // Auto-validate suggested mapping
    const autoMapping: TextureMapping = {
      color: suggestions.color.selected,
      normal: suggestions.normal.selected,
      roughness: suggestions.roughness.selected,
      metalness: suggestions.metalness.selected,
      ao: suggestions.ao.selected,
      displacement: suggestions.displacement.selected,
    }
    setUserMapping(autoMapping)
    
    const mappingValidation = validateMapping(autoMapping)
    if (!mappingValidation.valid) {
      setMappingError(mappingValidation.errors.join(', '))
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files)
    }
  }, [handleFiles])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
  }, [])

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files)
    }
  }, [handleFiles])

  const handleUpload = async () => {
    if (!presetName.trim()) {
      setMappingError('Please enter a preset name')
      return
    }

    if (!userMapping) {
      setMappingError('No texture mapping available')
      return
    }

    // Validate mapping
    const mappingValidation = validateMapping(userMapping)
    if (!mappingValidation.valid) {
      setMappingError(mappingValidation.errors.join(', '))
      return
    }

    const hasErrors = validationState.some(v => !v.valid)
    if (hasErrors) {
      setMappingError('Please fix validation errors before uploading')
      return
    }

    setUploading(true)
    try {
      // Convert TextureMapping to TextureFileGroup format
      // Validated above via validateMapping – these fields are guaranteed present
      if (!userMapping.color || !userMapping.normal || !userMapping.roughness || !userMapping.metalness) {
        return
      }
      const fileGroup = {
        color: userMapping.color,
        normal: userMapping.normal,
        roughness: userMapping.roughness,
        metalness: userMapping.metalness,
        ao: userMapping.ao,
        displacement: userMapping.displacement,
      }
      
      const result = await createCustomPreset(fileGroup, presetName.trim())
      onUploadComplete(result)
      
      // Reset state
      setSelectedFiles([])
      setPresetName('')
      setValidationState([])
      setMappingSuggestions(null)
      setUserMapping(null)
      setMappingError(null)
    } catch (error) {
      setMappingError(`Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setUploading(false)
    }
  }

  const removeFile = (index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index)
    setSelectedFiles(newFiles)
    if (newFiles.length === 0) {
      setValidationState([])
      setMappingSuggestions(null)
      setUserMapping(null)
      setMappingError(null)
    } else {
      handleFiles(newFiles)
    }
  }

  const handleMappingChange = useCallback((mapping: TextureMapping) => {
    setUserMapping(mapping)
    const validation = validateMapping(mapping)
    if (!validation.valid) {
      setMappingError(validation.errors.join(', '))
    } else {
      setMappingError(null)
    }
  }, [])

  const handleNext = () => {
    if (canProceedToReview) {
      setCurrentStep('review')
    }
  }

  const handleBack = () => {
    setCurrentStep('upload')
  }

  const canProceedToReview = 
    selectedFiles.length >= 4 && 
    validationState.every(v => v.valid)

  const canUpload = 
    currentStep === 'review' &&
    presetName.trim().length > 0 && 
    !mappingError && 
    userMapping !== null &&
    !uploading

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {currentStep === 'upload' ? 'Upload Texture Files' : 'Review & Adjust Mapping'}
          </DialogTitle>
          <DialogDescription>
            {currentStep === 'upload' 
              ? 'Select or drag-and-drop your PBR texture files. Minimum 4 required maps: Color, Normal, Roughness, Metalness.'
              : 'Review the auto-detected mapping and adjust as needed. Visual previews help you identify the correct files.'
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">{currentStep === 'upload' ? (
          /* STEP 1: Upload Files */
          <>

            {/* Drag and Drop Zone */}
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive ? 'border-primary bg-primary/5' : 'border-border'
              }`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground mb-2">
                Drag and drop texture files here, or click to browse
              </p>
              <input
                type="file"
                id="file-upload"
                className="hidden"
                multiple
                accept=".png,.jpg,.jpeg,.exr"
                onChange={handleFileInput}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => document.getElementById('file-upload')?.click()}
              >
                Select Files
              </Button>
            </div>

            {/* File List with Validation */}
            {selectedFiles.length > 0 && (
              <div className="space-y-2">
                <Label>Selected Files ({selectedFiles.length})</Label>
                <div className="border rounded-lg divide-y max-h-60 overflow-y-auto">
                  {validationState.map((state, index) => (
                    <div key={index} className="p-3 flex items-center gap-3">
                      {state.valid ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-destructive flex-shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{state.file.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {(state.file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                        {state.errors.length > 0 && (
                          <p className="text-xs text-destructive mt-1">
                            {state.errors.join(', ')}
                          </p>
                        )}
                        {state.warnings.length > 0 && (
                          <p className="text-xs text-yellow-600 mt-1">
                            {state.warnings.join(', ')}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="flex-shrink-0"
                        onClick={() => removeFile(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ready to Continue Message */}
            {canProceedToReview && (
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>
                  {selectedFiles.length} files ready. Click Next to review and assign texture maps.
                </AlertDescription>
              </Alert>
            )}
          </>
        ) : (
          /* STEP 2: Review & Adjust */
          <>
            {/* Preset Name Input */}
            <div className="space-y-2">
              <Label htmlFor="preset-name">Preset Name *</Label>
              <Input
                id="preset-name"
                placeholder="e.g. Gold Brushed Metal"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                disabled={uploading}
              />
            </div>

            {/* Smart File Mapping UI with Previews */}
            {mappingSuggestions && (
              <div className="border rounded-lg p-4 bg-muted/10">
                <TextureFileMappingUI
                  suggestions={mappingSuggestions}
                  onChange={handleMappingChange}
                />
              </div>
            )}

            {/* Mapping Error */}
            {mappingError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{mappingError}</AlertDescription>
              </Alert>
            )}

            {/* Success Message */}
            {!mappingError && userMapping && presetName.trim() && (
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>
                  Ready to upload! All required maps assigned.
                </AlertDescription>
              </Alert>
            )}
          </>
        )}
        </div>

        <DialogFooter>
          {currentStep === 'upload' ? (
            <>
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleNext}
                disabled={!canProceedToReview}
              >
                Next: Review Mapping
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={uploading}
              >
                Back
              </Button>
              <Button
                onClick={handleUpload}
                disabled={!canUpload}
              >
                {uploading ? 'Uploading...' : 'Upload'}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
