import { useEffect, useState, useCallback } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useExportStore } from '@/stores/exportStore'
import { useViewportStore } from '@/stores/viewportStore'
import { useKeyframeStore } from '@/stores/keyframeStore'
import { computeExportDimensions, checkHevcSupport } from '@/lib/export'
import {
  FORMAT_LABELS,
  QUALITY_LABELS,
  OPAQUE_ONLY_FORMATS,
  ALPHA_FORMATS,
  IMAGE_FORMAT_LABELS,
  IMAGE_OPAQUE_FORMATS,
} from '@/types/export'
import type { ExportFormat, ExportQuality, ExportFps, ImageFormat } from '@/types/export'

interface ExportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const FPS_OPTIONS: ExportFps[] = [24, 30, 60]
const FORMAT_ORDER: ExportFormat[] = ['mp4', 'webm', 'hevc-alpha', 'prores-4444']
const IMAGE_FORMAT_ORDER: ImageFormat[] = ['png', 'jpg', 'webp']
const QUALITY_ORDER: ExportQuality[] = ['720p', '1080p', '2k', '4k']

/**
 * ExportDialog
 *
 * Unified export dialog with Image and Video tabs. State is owned by
 * exportStore — this component is a pure view layer.
 *
 * Views:
 * - Settings (idle): tabbed Image / Video settings
 * - Progress: frame capture or encoding in progress
 * - Done: success confirmation
 * - Error: failure with retry
 * - Cancelled: cancellation confirmation (video only)
 */
export function ExportDialog({ open, onOpenChange }: ExportDialogProps) {
  // Video state
  const exportState = useExportStore((s) => s.exportState)
  const progress = useExportStore((s) => s.progress)
  const error = useExportStore((s) => s.error)
  const settings = useExportStore((s) => s.settings)
  const hasCaptureFunction = useExportStore((s) => s.captureRegistered)

  // Image state
  const imageExportState = useExportStore((s) => s.imageExportState)
  const imageError = useExportStore((s) => s.imageError)
  const imageSettings = useExportStore((s) => s.imageSettings)
  const hasImageCaptureFunction = useExportStore((s) => s.imageCaptureRegistered)

  // Shared UI state
  const activeTab = useExportStore((s) => s.activeExportTab)

  const {
    setFormat, setQuality, setFps, setTransparentBackground,
    setImageFormat, setImageQuality, setImageTransparentBackground,
    setActiveExportTab,
    startExport, cancelExport, dismissExport,
    startImageExport, dismissImageExport,
  } = useExportStore.getState()

  const aspectRatioId = useViewportStore((s) => s.aspectRatioId)
  const duration = useKeyframeStore((s) => s.getDuration())
  const hasBlocks = useKeyframeStore((s) => s.blocks.length > 0)

  const [hevcSupported, setHevcSupported] = useState<boolean | null>(null)

  useEffect(() => {
    checkHevcSupport().then(setHevcSupported)
  }, [])

  const totalFrames = Math.round(duration * settings.fps)
  const { width: exportW, height: exportH } = computeExportDimensions(settings.quality, aspectRatioId)
  const { width: imageExportW, height: imageExportH } = computeExportDimensions(imageSettings.quality, aspectRatioId)

  const isAlpha = ALPHA_FORMATS.has(settings.format)
  const isOpaque = OPAQUE_ONLY_FORMATS.has(settings.format)
  const isImageOpaque = IMAGE_OPAQUE_FORMATS.has(imageSettings.format)

  const canExportVideo = hasCaptureFunction && hasBlocks && exportState === 'idle'
  const canExportImage = hasImageCaptureFunction && imageExportState === 'idle'

  const handleExportVideo = useCallback(() => {
    void startExport(settings)
  }, [settings, startExport])

  const handleExportImage = useCallback(() => {
    void startImageExport()
  }, [startImageExport])

  const handleVideoDismiss = useCallback(() => {
    dismissExport()
    if (exportState === 'done' || exportState === 'cancelled') {
      onOpenChange(false)
    }
  }, [dismissExport, exportState, onOpenChange])

  const handleImageDismiss = useCallback(() => {
    dismissImageExport()
    if (imageExportState === 'done') {
      onOpenChange(false)
    }
  }, [dismissImageExport, imageExportState, onOpenChange])

  // Determine which export pipeline is active
  const isVideoActive = exportState === 'capturing' || exportState === 'encoding'
  const isImageActive = imageExportState === 'capturing'
  const isAnyActive = isVideoActive || isImageActive

  // ------------------------------------------------------------------
  // VIDEO PROGRESS VIEW
  // ------------------------------------------------------------------
  if (isVideoActive) {
    return (
      <Dialog open={open} onOpenChange={undefined}>
        <DialogContent
          className="sm:max-w-md"
          onInteractOutside={(e) => e.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>
              {exportState === 'encoding' ? 'Encoding Video…' : 'Capturing Frames…'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              {FORMAT_LABELS[settings.format]} · {QUALITY_LABELS[settings.quality]} · {exportW} × {exportH} px
            </p>

            {exportState === 'encoding' ? (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Encoding — this may take a moment…</span>
                  <span>100%</span>
                </div>
                <Progress value={100} className="h-2" />
              </div>
            ) : progress ? (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Frame {progress.currentFrame} of {progress.totalFrames}</span>
                  <span>{Math.round(progress.ratio * 100)}%</span>
                </div>
                <Progress value={progress.ratio * 100} className="h-2" />
              </div>
            ) : (
              <Progress value={0} className="h-2" />
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={cancelExport}
              disabled={exportState === 'encoding'}
            >
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  // ------------------------------------------------------------------
  // IMAGE PROGRESS VIEW
  // ------------------------------------------------------------------
  if (isImageActive) {
    return (
      <Dialog open={open} onOpenChange={undefined}>
        <DialogContent
          className="sm:max-w-md"
          onInteractOutside={(e) => e.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>Capturing Image…</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Progress value={undefined} className="h-2 animate-pulse" />
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  // ------------------------------------------------------------------
  // VIDEO DONE VIEW
  // ------------------------------------------------------------------
  if (exportState === 'done') {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Export Complete</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground py-4">
            Your video has been saved to your downloads folder.
          </p>
          <DialogFooter>
            <Button onClick={handleVideoDismiss}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  // ------------------------------------------------------------------
  // VIDEO ERROR VIEW
  // ------------------------------------------------------------------
  if (exportState === 'error') {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Export Failed</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-destructive py-4">{error}</p>
          <DialogFooter>
            <Button variant="outline" onClick={handleVideoDismiss}>Close</Button>
            <Button onClick={handleExportVideo}>Retry</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  // ------------------------------------------------------------------
  // VIDEO CANCELLED VIEW
  // ------------------------------------------------------------------
  if (exportState === 'cancelled') {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Export Cancelled</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground py-4">
            Export was cancelled before completion.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={handleVideoDismiss}>Close</Button>
            <Button onClick={handleExportVideo}>Export Again</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  // ------------------------------------------------------------------
  // IMAGE DONE VIEW
  // ------------------------------------------------------------------
  if (imageExportState === 'done') {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Image Saved</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground py-4">
            Your image has been saved to your downloads folder.
          </p>
          <DialogFooter>
            <Button onClick={handleImageDismiss}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  // ------------------------------------------------------------------
  // IMAGE ERROR VIEW
  // ------------------------------------------------------------------
  if (imageExportState === 'error') {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Image Export Failed</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-destructive py-4">{imageError}</p>
          <DialogFooter>
            <Button variant="outline" onClick={handleImageDismiss}>Close</Button>
            <Button onClick={handleExportImage}>Retry</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  // ------------------------------------------------------------------
  // SETTINGS VIEW (idle)
  // ------------------------------------------------------------------
  return (
    <Dialog open={open} onOpenChange={isAnyActive ? undefined : onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Export</DialogTitle>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveExportTab(v as 'image' | 'video')}
          className="w-full"
        >
          <TabsList className="w-full">
            <TabsTrigger value="image" className="flex-1">Image</TabsTrigger>
            <TabsTrigger value="video" className="flex-1">Video</TabsTrigger>
          </TabsList>

          {/* ---- IMAGE TAB ---- */}
          <TabsContent value="image">
            <div className="space-y-4 py-4">
              {/* Image Format */}
              <div className="grid grid-cols-3 items-center gap-4">
                <Label htmlFor="image-format">Format</Label>
                <Select
                  value={imageSettings.format}
                  onValueChange={(v) => setImageFormat(v as ImageFormat)}
                >
                  <SelectTrigger id="image-format" className="col-span-2" aria-label="Image Format">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {IMAGE_FORMAT_ORDER.map((fmt) => (
                      <SelectItem key={fmt} value={fmt}>
                        {IMAGE_FORMAT_LABELS[fmt]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Image Quality */}
              <div className="grid grid-cols-3 items-center gap-4">
                <Label htmlFor="image-quality">Quality</Label>
                <div className="col-span-2 flex items-center gap-2">
                  <Select
                    value={imageSettings.quality}
                    onValueChange={(v) => setImageQuality(v as ExportQuality)}
                  >
                    <SelectTrigger id="image-quality" aria-label="Quality">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {QUALITY_ORDER.map((q) => (
                        <SelectItem key={q} value={q}>{QUALITY_LABELS[q]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {imageExportW} × {imageExportH} px
                  </span>
                </div>
              </div>

              {/* Transparent Background — hidden for JPEG */}
              {!isImageOpaque && (
                <div className="flex items-center gap-3">
                  <Checkbox
                    id="image-transparent"
                    checked={imageSettings.transparentBackground}
                    onCheckedChange={(checked) => setImageTransparentBackground(checked === true)}
                    aria-label="Transparent background"
                  />
                  <Label htmlFor="image-transparent" className="cursor-pointer">
                    Transparent Background
                  </Label>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button
                onClick={handleExportImage}
                disabled={!canExportImage}
                aria-label="Export"
              >
                Export
              </Button>
            </DialogFooter>
          </TabsContent>

          {/* ---- VIDEO TAB ---- */}
          <TabsContent value="video">
            <div className="space-y-4 py-4">
              {/* Format */}
              <div className="grid grid-cols-3 items-center gap-4">
                <Label htmlFor="export-format">Format</Label>
                <Select
                  value={settings.format}
                  onValueChange={(v) => setFormat(v as ExportFormat)}
                >
                  <SelectTrigger id="export-format" className="col-span-2" aria-label="Format">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FORMAT_ORDER.map((fmt) => {
                      const isHevc = fmt === 'hevc-alpha'
                      const disabled = isHevc && hevcSupported === false
                      return (
                        <SelectItem key={fmt} value={fmt} disabled={disabled}>
                          {FORMAT_LABELS[fmt]}
                          {isHevc && ' (macOS/Win)'}
                          {disabled && ' — unsupported'}
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              </div>

              {/* Quality */}
              <div className="grid grid-cols-3 items-center gap-4">
                <Label htmlFor="export-quality">Quality</Label>
                <div className="col-span-2 flex items-center gap-2">
                  <Select
                    value={settings.quality}
                    onValueChange={(v) => setQuality(v as ExportQuality)}
                  >
                    <SelectTrigger id="export-quality" aria-label="Quality">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {QUALITY_ORDER.map((q) => (
                        <SelectItem key={q} value={q}>{QUALITY_LABELS[q]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {exportW} × {exportH} px
                  </span>
                </div>
              </div>

              {/* FPS */}
              <div className="grid grid-cols-3 items-center gap-4">
                <Label htmlFor="export-fps">FPS</Label>
                <Select
                  value={String(settings.fps)}
                  onValueChange={(v) => setFps(Number(v) as ExportFps)}
                >
                  <SelectTrigger id="export-fps" className="col-span-2" aria-label="FPS">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FPS_OPTIONS.map((fps) => (
                      <SelectItem key={fps} value={String(fps)}>{fps}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Transparent Background — hidden for opaque-only formats */}
              {!isOpaque && (
                <div className="flex items-center gap-3">
                  <Checkbox
                    id="export-transparent"
                    checked={settings.transparentBackground}
                    onCheckedChange={(checked) => setTransparentBackground(checked === true)}
                    disabled={isAlpha}
                    aria-label="Transparent background"
                  />
                  <Label htmlFor="export-transparent" className="cursor-pointer">
                    Transparent Background
                  </Label>
                </div>
              )}

              {/* Duration info */}
              <p className="text-xs text-muted-foreground">
                {duration.toFixed(1)} s · {totalFrames} frames at {settings.fps} fps
              </p>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button
                onClick={handleExportVideo}
                disabled={!canExportVideo}
                aria-label="Export"
              >
                Export
              </Button>
            </DialogFooter>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
