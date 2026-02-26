/**
 * Video Export Types
 *
 * ExportFormat — the output codec/container
 * ExportQuality — named resolution tier; pixel dimensions are computed from
 *                  the active aspect ratio at export time
 * ExportState — state machine nodes for the exportStore
 */

/** Output codec + container combinations. */
export type ExportFormat = 'mp4' | 'webm' | 'hevc-alpha' | 'prores-4444'

/** Named resolution tiers. Each maps to a reference bounding box; actual
 *  pixel dimensions are derived by fitting the active aspect ratio inside
 *  that box via computeLetterboxSize (same as the viewport letterbox system). */
export type ExportQuality = '720p' | '1080p' | '2k' | '4k'

/** Frames-per-second options. */
export type ExportFps = 24 | 30 | 60

/** Computed pixel dimensions after applying quality + aspect ratio. */
export interface ExportDimensions {
  width: number
  height: number
}

/** All user-configurable export settings. */
export interface ExportSettings {
  format: ExportFormat
  quality: ExportQuality
  fps: ExportFps
  /** When true, scene.background is nulled during capture for alpha export.
   *  Automatically true for hevc-alpha and prores-4444. Always false for mp4. */
  transparentBackground: boolean
}

/** Per-frame progress reported during the capture loop. */
export interface ExportProgress {
  /** Current frame index (0-based). */
  currentFrame: number
  /** Total number of frames to capture. */
  totalFrames: number
  /** Normalised 0–1. */
  ratio: number
}

/** State machine nodes for the export pipeline. */
export type ExportState = 'idle' | 'capturing' | 'encoding' | 'done' | 'error' | 'cancelled'

/**
 * Formats that FORCE alpha / transparent background.
 * These auto-enable and lock the transparentBackground checkbox.
 * Note: 'webm' supports optional alpha (VP9 alpha plane) but does NOT force it —
 * the user can choose to enable or disable transparent background for WebM.
 */
export const ALPHA_FORMATS: ReadonlySet<ExportFormat> = new Set([
  'hevc-alpha',
  'prores-4444',
])

/** Formats that mandate opaque (no-alpha) output. */
export const OPAQUE_ONLY_FORMATS: ReadonlySet<ExportFormat> = new Set(['mp4'])

/** Reference bounding boxes for each quality tier (width × height in px). */
export const QUALITY_REFERENCE_BOXES: Record<ExportQuality, { refW: number; refH: number }> = {
  '720p':  { refW: 1280, refH: 720  },
  '1080p': { refW: 1920, refH: 1080 },
  '2k':    { refW: 2048, refH: 1536 },
  '4k':    { refW: 3840, refH: 2160 },
}

/** Human-readable labels for the ExportDialog dropdowns. */
export const FORMAT_LABELS: Record<ExportFormat, string> = {
  'mp4':        'MP4 (H.264)',
  'webm':       'WebM (VP9)',
  'hevc-alpha': 'HEVC with Alpha',
  'prores-4444':'ProRes 4444',
}

export const QUALITY_LABELS: Record<ExportQuality, string> = {
  '720p':  '720p',
  '1080p': '1080p',
  '2k':    '2K',
  '4k':    '4K',
}

/** Canonical file extension for each format. */
export const FORMAT_EXTENSIONS: Record<ExportFormat, string> = {
  'mp4':        'mp4',
  'webm':       'webm',
  'hevc-alpha': 'mov',
  'prores-4444':'mov',
}

/**
 * CaptureFunction is the bridge between exportStore and ExportCaptureController.
 *
 * ExportCaptureController registers this function on mount. exportStore calls
 * it when startExport fires. The function drives the frame loop internally
 * and must respect the AbortSignal. Returns the final encoded video Blob.
 *
 * onEncodingStart must be called immediately before encoder.finalize() so the
 * store can transition from 'capturing' to 'encoding' and the UI can update.
 */
export type CaptureFunction = (
  settings: ExportSettings,
  onProgress: (currentFrame: number, totalFrames: number) => void,
  onEncodingStart: () => void,
  signal: AbortSignal
) => Promise<Blob>

/** Default export settings applied when the ExportDialog first opens. */
export const DEFAULT_EXPORT_SETTINGS: ExportSettings = {
  format: 'mp4',
  quality: '1080p',
  fps: 30,
  transparentBackground: false,
}

// ---------------------------------------------------------------------------
// Image Export Types
// ---------------------------------------------------------------------------

/** Image output formats. */
export type ImageFormat = 'png' | 'jpg' | 'webp'

/** All user-configurable image export settings. */
export interface ImageExportSettings {
  format: ImageFormat
  quality: ExportQuality
  /** When true, scene.background is nulled during capture.
   *  Automatically forced to false for opaque-only image formats (JPEG). */
  transparentBackground: boolean
}

/**
 * ImageCaptureFunction is the bridge between exportStore and ExportCaptureController
 * for single-frame image export. Captures the current canvas state and returns a Blob.
 */
export type ImageCaptureFunction = (settings: ImageExportSettings) => Promise<Blob>

/**
 * Image formats that do NOT support an alpha channel.
 * When one of these is selected, transparentBackground is forced to false.
 */
export const IMAGE_OPAQUE_FORMATS: ReadonlySet<ImageFormat> = new Set(['jpg'])

/** Human-readable labels for the image format dropdown. */
export const IMAGE_FORMAT_LABELS: Record<ImageFormat, string> = {
  png: 'PNG',
  jpg: 'JPEG',
  webp: 'WebP',
}

/** Canonical file extensions for each image format. */
export const IMAGE_FORMAT_EXTENSIONS: Record<ImageFormat, string> = {
  png: 'png',
  jpg: 'jpg',
  webp: 'webp',
}

/** Default image export settings applied when the Image tab first opens. */
export const DEFAULT_IMAGE_EXPORT_SETTINGS: ImageExportSettings = {
  format: 'png',
  quality: '1080p',
  transparentBackground: false,
}
