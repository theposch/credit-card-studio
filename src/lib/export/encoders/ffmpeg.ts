/**
 * FFmpeg WASM Encoder — ProRes 4444 with Alpha only
 *
 * Uses @ffmpeg/ffmpeg + @ffmpeg/core-mt (multi-threaded) for encoding.
 * Requires SharedArrayBuffer → Cross-Origin-Opener-Policy: same-origin +
 * Cross-Origin-Embedder-Policy: require-corp headers in the server.
 *
 * Strategy:
 * 1. On addFrame: convert ImageBitmap to PNG bytes via OffscreenCanvas and
 *    write to FFmpeg's virtual filesystem.  PNG is lossless and supports alpha.
 * 2. On finalize: run the prores_ks encode pass, read the output .mov, return Blob.
 * 3. On close / abort: terminate the FFmpeg worker.
 *
 * Streaming note: PNG frames are written to the virtual FS one at a time as
 * they are captured, so they are not buffered in main-thread memory as a batch.
 * However the VFS itself is in the FFmpeg Worker's WASM memory — this is
 * unavoidable with FFmpeg WASM. For long sequences (>500 frames at 4K) users
 * should use the WebCodecs path where possible.
 */

import { FFmpeg } from '@ffmpeg/ffmpeg'
import type { FrameEncoder } from '../frameCapture'
import type { ExportSettings } from '@/types/export'

// Lazy import — only pulled in when the FFmpeg encoder is actually used,
// to avoid loading the large WASM bundle for WebCodecs-only exports.
async function loadCoreUrls() {
  const core = await import('@ffmpeg/core-mt')
  return core.default as { coreURL: string; wasmURL: string }
}

const OUTPUT_FILENAME = 'output.mov'
const FRAME_PATTERN = 'frame_%06d.png'

function frameFilename(index: number): string {
  return `frame_${String(index).padStart(6, '0')}.png`
}

/**
 * Convert an ImageBitmap to PNG bytes using an OffscreenCanvas.
 * OffscreenCanvas is available in all modern browsers in Worker and main thread.
 */
async function bitmapToPngBytes(bitmap: ImageBitmap): Promise<Uint8Array> {
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Failed to get OffscreenCanvas 2d context')
  ctx.drawImage(bitmap, 0, 0)
  const blob = await canvas.convertToBlob({ type: 'image/png' })
  const arrayBuffer = await blob.arrayBuffer()
  return new Uint8Array(arrayBuffer)
}

/**
 * Create a streaming FrameEncoder backed by FFmpeg WASM.
 * Only supports ProRes 4444 with Alpha (prores-4444 format).
 *
 * @param settings - Export settings (only 'prores-4444' format is valid here)
 * @param width    - Export width in pixels (even number required)
 * @param height   - Export height in pixels (even number required)
 * @param signal   - AbortSignal to cancel mid-encode
 */
export async function createFfmpegEncoder(
  settings: ExportSettings,
  _width: number,
  _height: number,
  signal?: AbortSignal
): Promise<FrameEncoder> {
  if (settings.format !== 'prores-4444') {
    throw new Error(`FFmpeg encoder only supports prores-4444 format, got "${settings.format}"`)
  }

  const ffmpeg = new FFmpeg()

  // Load the WASM core
  const coreUrls = await loadCoreUrls()
  await ffmpeg.load({
    coreURL: coreUrls.coreURL,
    wasmURL: coreUrls.wasmURL,
  })

  let frameIndex = 0
  const writtenFiles: string[] = []

  return {
    addFrame: async (bitmap: ImageBitmap): Promise<void> => {
      const pngBytes = await bitmapToPngBytes(bitmap)
      const filename = frameFilename(frameIndex)
      await ffmpeg.writeFile(filename, pngBytes)
      writtenFiles.push(filename)
      frameIndex++
    },

    finalize: async (): Promise<Blob> => {
      if (signal?.aborted) {
        throw new DOMException('Export cancelled before encoding', 'AbortError')
      }

      const fps = settings.fps

      // Build the FFmpeg command for ProRes 4444 with alpha
      const args = [
        '-framerate', String(fps),
        '-i', FRAME_PATTERN,
        '-c:v', 'prores_ks',
        '-profile:v', '4444',
        '-pix_fmt', 'yuva444p10le',
        '-vendor', 'apl0',
        '-bits_per_mb', '8000',
        '-y', // overwrite without asking
        OUTPUT_FILENAME,
      ]

      await ffmpeg.exec(args)

      // Read the encoded output
      const outputData = await ffmpeg.readFile(OUTPUT_FILENAME)

      // Cleanup: delete frame PNGs and output file from virtual FS
      await Promise.all([
        ...writtenFiles.map((f) => ffmpeg.deleteFile(f).catch(() => undefined)),
        ffmpeg.deleteFile(OUTPUT_FILENAME).catch(() => undefined),
      ])

      if (!(outputData instanceof Uint8Array)) {
        throw new Error('[FfmpegEncoder] readFile returned unexpected string data; expected binary video output')
      }

      // Copy into a plain ArrayBuffer to satisfy Blob's strict BlobPart typing
      const safeBuffer = new ArrayBuffer(outputData.byteLength)
      new Uint8Array(safeBuffer).set(outputData)
      return new Blob([safeBuffer], { type: 'video/quicktime' })
    },

    close: (): void => {
      ffmpeg.terminate()
    },
  }
}
