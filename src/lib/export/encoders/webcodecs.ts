/**
 * WebCodecs Encoder
 *
 * Handles MP4 (H.264), WebM (VP9 with alpha), and HEVC with Alpha export
 * using the browser's native VideoEncoder API.
 *
 * Streaming: encoded chunks flow directly to the muxer as they are produced.
 * No frame buffer is accumulated.
 */

import { Muxer as Mp4Muxer, ArrayBufferTarget as Mp4ArrayBufferTarget } from 'mp4-muxer'
import { Muxer as WebmMuxer, ArrayBufferTarget as WebmArrayBufferTarget } from 'webm-muxer'
import type { FrameEncoder } from '../frameCapture'
import type { ExportSettings, ExportFormat } from '@/types/export'

// ---------------------------------------------------------------------------
// Codec strings per format
// ---------------------------------------------------------------------------

/**
 * Select an H.264 High Profile codec string at the lowest AVC level that
 * supports the given coded area.
 *
 * H.264 spec MaxFS limits (16×16 macroblocks × 256 = max pixels):
 *   Level 4.0 → 2,097,152 px  — covers 720p (921,600) and 1080p (2,073,600)
 *   Level 5.0 → 5,652,480 px  — covers up to ~2K
 *   Level 5.1 → 9,437,184 px  — covers 4K (8,294,400)
 */
function getH264CodecString(width: number, height: number): string {
  const pixels = width * height
  if (pixels > 5_652_480) return 'avc1.640033' // High Profile Level 5.1
  if (pixels > 2_097_152) return 'avc1.640032' // High Profile Level 5.0
  return 'avc1.640028'                          // High Profile Level 4.0
}

/** Codec string for formats with a static codec string. */
const STATIC_CODEC_STRINGS: Partial<Record<ExportFormat, string>> = {
  'webm':        'vp09.00.10.08', // VP9 Profile 0
  'hevc-alpha':  'hvc1.1.6.L150.B0', // HEVC Main Profile
}

/** Resolve the codec string for the given format and dimensions. Returns null for unsupported formats. */
function resolveCodecString(format: ExportFormat, width: number, height: number): string | null {
  if (format === 'mp4') return getH264CodecString(width, height)
  if (format === 'prores-4444') return null
  return STATIC_CODEC_STRINGS[format] ?? null
}

// ---------------------------------------------------------------------------
// HEVC runtime capability check
// ---------------------------------------------------------------------------

/**
 * Check whether the current browser/platform supports HEVC encoding via
 * the WebCodecs API. On macOS/Windows this is typically true via
 * VideoToolbox / DXVA. Returns false on any error or if VideoEncoder is
 * unavailable.
 */
export async function checkHevcSupport(): Promise<boolean> {
  try {
    if (typeof VideoEncoder === 'undefined') return false
    const result = await VideoEncoder.isConfigSupported({
      codec: 'hvc1.1.6.L150.B0', // HEVC Main Profile — same value as CODEC_STRINGS['hevc-alpha']
      width: 1280,
      height: 720,
    })
    return result.supported === true
  } catch {
    return false
  }
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Place a keyframe every N frames. ~2 s at 30 fps; gives decoders regular seek points. */
const KEYFRAME_INTERVAL_FRAMES = 60

/**
 * Bits per pixel per frame (BPPF) — controls bitrate quality.
 * 0.15 bppf is a good balance: noticeably higher quality than 0.1 while
 * still producing manageable file sizes for 4K.
 *
 * Resulting bitrates at 30fps:
 *   720p  (921,600 px)  → ~4.1 Mbps
 *   1080p (2,073,600)   → ~9.3 Mbps
 *   2K    (2,359,296)   → ~10.6 Mbps
 *   4K    (8,294,400)   → ~37.3 Mbps
 */
const BITS_PER_PIXEL_PER_FRAME = 0.15

/**
 * Maximum frames allowed in the VideoEncoder internal queue before
 * backpressure kicks in. Keeps memory bounded when encoding is slower
 * than capture (e.g., software fallback).
 */
const MAX_ENCODE_QUEUE_DEPTH = 4

// ---------------------------------------------------------------------------
// Muxer factory
// ---------------------------------------------------------------------------

type AnyMuxer = {
  addVideoChunk: (chunk: EncodedVideoChunk, meta?: EncodedVideoChunkMetadata) => void
  finalize: () => void
  target: { buffer: ArrayBuffer }
}

function createMuxer(
  format: ExportFormat,
  width: number,
  height: number,
  fps: number
): AnyMuxer {
  if (format === 'webm') {
    const target = new WebmArrayBufferTarget()
    const muxer = new WebmMuxer({
      target,
      video: {
        codec: 'V_VP9',
        width,
        height,
        frameRate: fps,
        alpha: true,
      },
    })
    return {
      addVideoChunk: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      finalize: () => muxer.finalize(),
      target,
    }
  }

  // mp4 and hevc-alpha both use mp4-muxer (MOV container for HEVC)
  const target = new Mp4ArrayBufferTarget()
  // mp4-muxer codec values: 'avc' for H.264, 'hevc' for H.265/HEVC
  const videoCodec = format === 'hevc-alpha' ? 'hevc' : 'avc'
  const muxer = new Mp4Muxer({
    target,
    fastStart: false,
    video: {
      codec: videoCodec,
      width,
      height,
      frameRate: fps,
    },
    firstTimestampBehavior: 'offset',
  })
  return {
    addVideoChunk: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    finalize: () => muxer.finalize(),
    target,
  }
}

// ---------------------------------------------------------------------------
// Queue backpressure
// ---------------------------------------------------------------------------

/**
 * Wait until the VideoEncoder's internal queue drops below MAX_ENCODE_QUEUE_DEPTH.
 * Prevents unbounded memory growth when the encoder is slower than capture
 * (e.g., software-fallback path on low-end hardware).
 */
function waitForQueueDrain(encoder: VideoEncoder): Promise<void> {
  if (encoder.encodeQueueSize <= MAX_ENCODE_QUEUE_DEPTH) return Promise.resolve()
  return new Promise<void>((resolve) => {
    const check = () => {
      if (encoder.encodeQueueSize <= MAX_ENCODE_QUEUE_DEPTH) {
        encoder.ondequeue = null
        resolve()
      }
    }
    encoder.ondequeue = check
  })
}

// ---------------------------------------------------------------------------
// Encoder factory
// ---------------------------------------------------------------------------

/**
 * Create a streaming FrameEncoder backed by the browser's WebCodecs API.
 *
 * Supports: mp4, webm, hevc-alpha
 * Does NOT support: prores-4444 (use the FFmpeg encoder instead)
 *
 * Quality settings applied:
 * - latencyMode: 'quality'  — encoder can buffer more frames for better compression
 * - hardwareAcceleration: 'prefer-hardware' — GPU encoding (VideoToolbox, DXVA) when available
 * - Bitrate: width × height × fps × BITS_PER_PIXEL_PER_FRAME
 * - Timestamps: integer arithmetic to avoid floating-point drift across long videos
 * - Error escalation: encoder errors propagate to addFrame/finalize (not silently logged)
 * - Backpressure: addFrame waits when encoder queue is full
 */
export async function createWebCodecsEncoder(
  settings: ExportSettings,
  width: number,
  height: number
): Promise<FrameEncoder> {
  const { format, fps } = settings
  const codecString = resolveCodecString(format, width, height)

  if (!codecString) {
    throw new Error(`Format "${format}" is not supported by the WebCodecs encoder. Use the FFmpeg encoder.`)
  }

  const muxer = createMuxer(format, width, height, fps)
  let frameIndex = 0

  // Pre-compute frame duration in microseconds using integer arithmetic
  const frameDurationMicros = Math.round(1_000_000 / fps)

  // Encoder errors are captured and re-thrown in addFrame / finalize
  let pendingError: Error | null = null

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => {
      muxer.addVideoChunk(chunk, meta ?? undefined)
    },
    error: (err) => {
      pendingError = err
    },
  })

  videoEncoder.configure({
    codec: codecString,
    width,
    height,
    bitrate: computeBitrate(width, height, fps),
    framerate: fps,
    latencyMode: 'quality',
    hardwareAcceleration: 'prefer-hardware',
  })

  return {
    addFrame: async (bitmap: ImageBitmap): Promise<void> => {
      // Escalate any prior encoder error before accepting the next frame
      if (pendingError) throw pendingError

      // Backpressure — yield until the encoder has room in its queue
      await waitForQueueDrain(videoEncoder)

      // Re-check after yield — error may have arrived while draining
      if (pendingError) throw pendingError

      const frame = new VideoFrame(bitmap, {
        // Integer arithmetic avoids floating-point drift for long videos
        timestamp: Math.round((frameIndex * 1_000_000) / fps),
        duration: frameDurationMicros,
      })
      const isKeyframe = frameIndex % KEYFRAME_INTERVAL_FRAMES === 0
      videoEncoder.encode(frame, { keyFrame: isKeyframe })
      frame.close()
      frameIndex++
    },

    finalize: async (): Promise<Blob> => {
      if (pendingError) throw pendingError
      await videoEncoder.flush()
      if (pendingError) throw pendingError
      muxer.finalize()
      return new Blob([muxer.target.buffer], { type: getBlobMimeType(format) })
    },

    close: (): void => {
      if (videoEncoder.state !== 'closed') {
        videoEncoder.close()
      }
    },
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Compute a target bitrate in bits per second.
 * Formula: pixels × fps × BITS_PER_PIXEL_PER_FRAME
 * This ensures bitrate scales correctly with both resolution AND frame rate.
 */
function computeBitrate(width: number, height: number, fps: number): number {
  return Math.round(width * height * fps * BITS_PER_PIXEL_PER_FRAME)
}

function getBlobMimeType(format: ExportFormat): string {
  switch (format) {
    case 'mp4':        return 'video/mp4'
    case 'webm':       return 'video/webm'
    case 'hevc-alpha': return 'video/quicktime'
    default:           return 'application/octet-stream'
  }
}
