import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createFfmpegEncoder } from './ffmpeg'
import type { ExportSettings } from '@/types/export'

// ---------------------------------------------------------------------------
// Mock @ffmpeg/ffmpeg
// ---------------------------------------------------------------------------

const mockFfmpegInstance = {
  load: vi.fn().mockResolvedValue(undefined),
  writeFile: vi.fn().mockResolvedValue(undefined),
  exec: vi.fn().mockResolvedValue(undefined),
  readFile: vi.fn().mockResolvedValue(new Uint8Array([1, 2, 3, 4])),
  deleteFile: vi.fn().mockResolvedValue(undefined),
  terminate: vi.fn(),
  on: vi.fn(),
  off: vi.fn(),
}

vi.mock('@ffmpeg/ffmpeg', () => ({
  FFmpeg: vi.fn().mockImplementation(() => mockFfmpegInstance),
  fetchFile: vi.fn().mockImplementation(async (input: Uint8Array | string) => {
    if (input instanceof Uint8Array) return input
    return new Uint8Array([0])
  }),
}))

vi.mock('@ffmpeg/core-mt', () => ({
  default: { coreURL: 'mock://ffmpeg-core.js', wasmURL: 'mock://ffmpeg-core.wasm' },
}))

// ---------------------------------------------------------------------------
// createImageBitmap mock
// ---------------------------------------------------------------------------
vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue({
  width: 1920,
  height: 1080,
  close: vi.fn(),
}))

// OffscreenCanvas mock (for PNG frame conversion)
const PNG_BYTES = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]) // PNG magic bytes

vi.stubGlobal('OffscreenCanvas', class MockOffscreenCanvas {
  constructor(public width: number, public height: number) {}
  getContext = vi.fn().mockReturnValue({ drawImage: vi.fn() })
  convertToBlob = vi.fn().mockResolvedValue({
    type: 'image/png',
    arrayBuffer: () => Promise.resolve(PNG_BYTES.buffer),
  })
})

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeSettings(overrides: Partial<ExportSettings> = {}): ExportSettings {
  return {
    format: 'prores-4444',
    quality: '1080p',
    fps: 30,
    transparentBackground: true,
    ...overrides,
  }
}

function makeBitmap(): ImageBitmap {
  return {
    width: 1920,
    height: 1080,
    close: vi.fn(),
  } as unknown as ImageBitmap
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('createFfmpegEncoder', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockFfmpegInstance.readFile.mockResolvedValue(new Uint8Array([1, 2, 3, 4]))
    mockFfmpegInstance.load.mockResolvedValue(undefined)
    mockFfmpegInstance.exec.mockResolvedValue(undefined)
    mockFfmpegInstance.writeFile.mockResolvedValue(undefined)
  })

  describe('initialization', () => {
    it('creates encoder without error', async () => {
      const encoder = await createFfmpegEncoder(makeSettings(), 1920, 1080)
      expect(encoder).toBeDefined()
      encoder.close()
    })

    it('loads FFmpeg WASM on creation', async () => {
      await createFfmpegEncoder(makeSettings(), 1920, 1080)
      expect(mockFfmpegInstance.load).toHaveBeenCalled()
    })
  })

  describe('frame writing', () => {
    it('writes each frame as PNG to virtual filesystem', async () => {
      const encoder = await createFfmpegEncoder(makeSettings(), 1920, 1080)
      await encoder.addFrame(makeBitmap())
      await encoder.addFrame(makeBitmap())

      // Should have written 2 PNG files
      const writeCalls = mockFfmpegInstance.writeFile.mock.calls as [string, ...unknown[]][]
      const pngWrites = writeCalls.filter(([filename]) =>
        typeof filename === 'string' && filename.endsWith('.png')
      )
      expect(pngWrites).toHaveLength(2)
      encoder.close()
    })

    it('names frame files with zero-padded indices', async () => {
      const encoder = await createFfmpegEncoder(makeSettings(), 1920, 1080)
      await encoder.addFrame(makeBitmap())
      await encoder.addFrame(makeBitmap())

      const writeCalls = mockFfmpegInstance.writeFile.mock.calls as [string, ...unknown[]][]
      const pngFilenames = writeCalls
        .filter(([filename]) => typeof filename === 'string' && filename.endsWith('.png'))
        .map(([filename]) => filename)

      const [first, second] = pngFilenames
      expect(first).toMatch(/frame_\d+\.png/)
      expect(second).toMatch(/frame_\d+\.png/)
      // Second should be greater than first (sorted order)
      expect(first && second && second > first).toBe(true)
      encoder.close()
    })
  })

  describe('ProRes encoding command', () => {
    it('calls ffmpeg.exec with prores_ks codec', async () => {
      const encoder = await createFfmpegEncoder(makeSettings(), 1920, 1080)
      await encoder.addFrame(makeBitmap())
      await encoder.finalize()

      const execArgs: string[] = mockFfmpegInstance.exec.mock.calls[0]?.[0] ?? []
      expect(execArgs).toContain('-c:v')
      const codecIdx = execArgs.indexOf('-c:v')
      expect(execArgs[codecIdx + 1]).toBe('prores_ks')
    })

    it('uses yuva444p10le pixel format for alpha support', async () => {
      const encoder = await createFfmpegEncoder(makeSettings(), 1920, 1080)
      await encoder.addFrame(makeBitmap())
      await encoder.finalize()

      const execArgs: string[] = mockFfmpegInstance.exec.mock.calls[0]?.[0] ?? []
      expect(execArgs).toContain('-pix_fmt')
      const fmtIdx = execArgs.indexOf('-pix_fmt')
      expect(execArgs[fmtIdx + 1]).toBe('yuva444p10le')
    })

    it('uses prores profile 4444 (-profile:v 4444)', async () => {
      const encoder = await createFfmpegEncoder(makeSettings(), 1920, 1080)
      await encoder.addFrame(makeBitmap())
      await encoder.finalize()

      const execArgs: string[] = mockFfmpegInstance.exec.mock.calls[0]?.[0] ?? []
      expect(execArgs).toContain('-profile:v')
      const profileIdx = execArgs.indexOf('-profile:v')
      expect(execArgs[profileIdx + 1]).toBe('4444')
    })

    it('outputs to a .mov file', async () => {
      const encoder = await createFfmpegEncoder(makeSettings(), 1920, 1080)
      await encoder.addFrame(makeBitmap())
      await encoder.finalize()

      const execArgs: string[] = mockFfmpegInstance.exec.mock.calls[0]?.[0] ?? []
      const outputFile = execArgs[execArgs.length - 1]
      expect(outputFile).toMatch(/\.mov$/)
    })
  })

  describe('finalize', () => {
    it('returns a Blob with video/quicktime MIME type', async () => {
      const encoder = await createFfmpegEncoder(makeSettings(), 1920, 1080)
      await encoder.addFrame(makeBitmap())
      const blob = await encoder.finalize()

      expect(blob).toBeInstanceOf(Blob)
      expect(blob.type).toBe('video/quicktime')
    })

    it('reads the output file from virtual filesystem', async () => {
      const encoder = await createFfmpegEncoder(makeSettings(), 1920, 1080)
      await encoder.addFrame(makeBitmap())
      await encoder.finalize()

      expect(mockFfmpegInstance.readFile).toHaveBeenCalled()
    })
  })

  describe('cancellation', () => {
    it('terminate() is called when close() is invoked', async () => {
      const encoder = await createFfmpegEncoder(makeSettings(), 1920, 1080)
      encoder.close()
      expect(mockFfmpegInstance.terminate).toHaveBeenCalled()
    })

    it('handles AbortSignal abort before finalize', async () => {
      const abortController = new AbortController()
      const encoder = await createFfmpegEncoder(makeSettings(), 1920, 1080, abortController.signal)
      await encoder.addFrame(makeBitmap())

      abortController.abort()

      await expect(encoder.finalize()).rejects.toThrow()
      encoder.close()
    })
  })

  describe('cleanup', () => {
    it('deletes temporary PNG files after encoding', async () => {
      const encoder = await createFfmpegEncoder(makeSettings(), 1920, 1080)
      await encoder.addFrame(makeBitmap())
      await encoder.addFrame(makeBitmap())
      await encoder.finalize()

      const deleteCalls = mockFfmpegInstance.deleteFile.mock.calls
      // Should have deleted the PNG frames
      expect(deleteCalls.length).toBeGreaterThan(0)
      encoder.close()
    })
  })
})
