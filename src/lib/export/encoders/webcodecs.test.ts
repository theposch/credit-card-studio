import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createWebCodecsEncoder, checkHevcSupport } from './webcodecs'
import type { ExportSettings } from '@/types/export'

// ---------------------------------------------------------------------------
// Mock VideoEncoder and muxers
// ---------------------------------------------------------------------------

const mockEncodedChunk = { type: 'key', timestamp: 0, byteLength: 100 }

const mockMp4Muxer = {
  addVideoChunk: vi.fn(),
  addVideoChunkRaw: vi.fn(),
  finalize: vi.fn(),
  target: { buffer: new ArrayBuffer(1000) },
}

const mockWebmMuxer = {
  addVideoChunk: vi.fn(),
  addVideoChunkRaw: vi.fn(),
  finalize: vi.fn(),
  target: { buffer: new ArrayBuffer(1000) },
}

// Muxer constructors
vi.mock('mp4-muxer', () => ({
  Muxer: vi.fn().mockImplementation(() => mockMp4Muxer),
  ArrayBufferTarget: vi.fn().mockImplementation(() => ({ buffer: new ArrayBuffer(1000) })),
}))

vi.mock('webm-muxer', () => ({
  Muxer: vi.fn().mockImplementation(() => mockWebmMuxer),
  ArrayBufferTarget: vi.fn().mockImplementation(() => ({ buffer: new ArrayBuffer(1000) })),
}))

// VideoEncoder mock — fires the output callback synchronously on encode()
let mockVideoEncoderOutput: ((chunk: unknown, meta: unknown) => void) | null = null
let mockVideoEncoderError: ((err: DOMException) => void) | null = null
let lastVideoEncoderInstance: MockVideoEncoder | null = null

class MockVideoEncoder {
  state = 'unconfigured'
  encodeQueueSize = 0
  ondequeue: (() => void) | null = null
  configure = vi.fn().mockImplementation(() => { this.state = 'configured' })
  encode = vi.fn().mockImplementation(() => {
    if (mockVideoEncoderOutput) mockVideoEncoderOutput(mockEncodedChunk, {})
  })
  flush = vi.fn().mockResolvedValue(undefined)
  close = vi.fn().mockImplementation(() => { this.state = 'closed' })

  static isConfigSupported = vi.fn().mockResolvedValue({ supported: true })

  constructor(init: { output: (chunk: unknown, meta: unknown) => void; error: (err: DOMException) => void }) {
    mockVideoEncoderOutput = init.output
    mockVideoEncoderError = init.error
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    lastVideoEncoderInstance = this
  }
}

// VideoFrame mock — captures constructor args for timestamp inspection
let lastVideoFrameInit: { timestamp: number; duration?: number } | null = null

vi.stubGlobal('VideoEncoder', MockVideoEncoder)
vi.stubGlobal('VideoFrame', class MockVideoFrame {
  close = vi.fn()
  constructor(_source: unknown, init: { timestamp: number; duration?: number }) {
    lastVideoFrameInit = init
  }
})

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeSettings(overrides: Partial<ExportSettings> = {}): ExportSettings {
  return {
    format: 'mp4',
    quality: '1080p',
    fps: 30,
    transparentBackground: false,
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

describe('createWebCodecsEncoder', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockVideoEncoderOutput = null
    mockVideoEncoderError = null
    lastVideoEncoderInstance = null
    lastVideoFrameInit = null
  })

  afterEach(() => {
    MockVideoEncoder.isConfigSupported.mockResolvedValue({ supported: true })
  })

  describe('MP4 (H.264)', () => {
    it('creates encoder without error', async () => {
      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'mp4' }), 1920, 1080)
      expect(encoder).toBeDefined()
      encoder.close()
    })

    it('uses AVC Level 4.0 codec string for 720p (1280×720)', async () => {
      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'mp4' }), 1280, 720)
      const configCall = lastVideoEncoderInstance?.configure.mock.calls[0]?.[0]
      expect(configCall?.codec).toBe('avc1.640028') // High Profile Level 4.0
      encoder.close()
    })

    it('uses AVC Level 4.0 codec string for 1080p (1920×1080)', async () => {
      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'mp4' }), 1920, 1080)
      const configCall = lastVideoEncoderInstance?.configure.mock.calls[0]?.[0]
      expect(configCall?.codec).toBe('avc1.640028') // High Profile Level 4.0
      encoder.close()
    })

    it('uses AVC Level 5.0 codec string for 2K (2048×1152)', async () => {
      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'mp4' }), 2048, 1152)
      const configCall = lastVideoEncoderInstance?.configure.mock.calls[0]?.[0]
      expect(configCall?.codec).toBe('avc1.640032') // High Profile Level 5.0
      encoder.close()
    })

    it('uses AVC Level 5.1 codec string for 4K (3840×2160)', async () => {
      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'mp4' }), 3840, 2160)
      const configCall = lastVideoEncoderInstance?.configure.mock.calls[0]?.[0]
      expect(configCall?.codec).toBe('avc1.640033') // High Profile Level 5.1
      encoder.close()
    })

    it('encodes a frame via VideoFrame + VideoEncoder', async () => {
      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'mp4' }), 1920, 1080)
      const bitmap = makeBitmap()
      await encoder.addFrame(bitmap)
      expect(lastVideoEncoderInstance?.encode).toHaveBeenCalledTimes(1)
      encoder.close()
    })

    it('finalize flushes encoder and returns Blob', async () => {
      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'mp4' }), 1920, 1080)
      await encoder.addFrame(makeBitmap())
      const blob = await encoder.finalize()
      expect(blob).toBeInstanceOf(Blob)
      expect(lastVideoEncoderInstance?.flush).toHaveBeenCalled()
      encoder.close()
    })

    it('uses mp4-muxer (not webm-muxer)', async () => {
      const { Muxer: Mp4Muxer } = await import('mp4-muxer')
      const { Muxer: WebmMuxer } = await import('webm-muxer')
      vi.clearAllMocks()

      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'mp4' }), 1920, 1080)
      await encoder.addFrame(makeBitmap())
      await encoder.finalize()

      expect(Mp4Muxer).toHaveBeenCalled()
      expect(WebmMuxer).not.toHaveBeenCalled()
      encoder.close()
    })
  })

  describe('WebM (VP9 with alpha)', () => {
    it('creates encoder without error', async () => {
      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'webm' }), 1920, 1080)
      expect(encoder).toBeDefined()
      encoder.close()
    })

    it('uses webm-muxer (not mp4-muxer)', async () => {
      const { Muxer: Mp4Muxer } = await import('mp4-muxer')
      const { Muxer: WebmMuxer } = await import('webm-muxer')
      vi.clearAllMocks()

      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'webm' }), 1920, 1080)
      await encoder.addFrame(makeBitmap())
      await encoder.finalize()

      expect(WebmMuxer).toHaveBeenCalled()
      expect(Mp4Muxer).not.toHaveBeenCalled()
      encoder.close()
    })

    it('configures VideoEncoder with vp09 codec', async () => {
      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'webm' }), 1920, 1080)
      const configCall = lastVideoEncoderInstance?.configure.mock.calls[0]?.[0]
      expect(configCall?.codec).toMatch(/^vp09/)
      encoder.close()
    })
  })

  describe('HEVC with Alpha', () => {
    it('configures VideoEncoder with hvc1 codec', async () => {
      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'hevc-alpha' }), 1920, 1080)
      const configCall = lastVideoEncoderInstance?.configure.mock.calls[0]?.[0]
      expect(configCall?.codec).toMatch(/^hvc1/)
      encoder.close()
    })

    it('uses mp4-muxer (MOV container)', async () => {
      const { Muxer: Mp4Muxer } = await import('mp4-muxer')
      vi.clearAllMocks()

      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'hevc-alpha' }), 1920, 1080)
      await encoder.finalize()

      expect(Mp4Muxer).toHaveBeenCalled()
      encoder.close()
    })
  })

  describe('streaming invariant', () => {
    it('does not buffer frames — each addFrame immediately calls VideoEncoder.encode', async () => {
      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'mp4' }), 1920, 1080)
      if (!lastVideoEncoderInstance) throw new Error('No VideoEncoder instance was created')
      const instance = lastVideoEncoderInstance
      const encodeCallsBeforeAdd = instance.encode.mock.calls.length

      await encoder.addFrame(makeBitmap())
      expect(instance.encode.mock.calls.length).toBe(encodeCallsBeforeAdd + 1)

      await encoder.addFrame(makeBitmap())
      expect(instance.encode.mock.calls.length).toBe(encodeCallsBeforeAdd + 2)

      encoder.close()
    })
  })

  describe('cleanup', () => {
    it('close() calls VideoEncoder.close()', async () => {
      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'mp4' }), 1920, 1080)
      if (!lastVideoEncoderInstance) throw new Error('No VideoEncoder instance was created')
      const instance = lastVideoEncoderInstance
      encoder.close()
      expect(instance.close).toHaveBeenCalled()
    })
  })

  describe('encoder quality configuration', () => {
    it('bitrate scales proportionally with FPS', async () => {
      await createWebCodecsEncoder(makeSettings({ format: 'mp4', fps: 30 }), 1280, 720)
      const instance30 = lastVideoEncoderInstance
      if (!instance30) throw new Error('No VideoEncoder instance for 30fps')
      const bitrate30 = instance30.configure.mock.calls[0]?.[0]?.bitrate ?? 0

      // vi.clearAllMocks() clears call history on the first instance; the second
      // createWebCodecsEncoder call overwrites lastVideoEncoderInstance with a new instance.
      vi.clearAllMocks()

      await createWebCodecsEncoder(makeSettings({ format: 'mp4', fps: 60 }), 1280, 720)
      const instance60 = lastVideoEncoderInstance
      if (!instance60) throw new Error('No VideoEncoder instance for 60fps')
      const bitrate60 = instance60.configure.mock.calls[0]?.[0]?.bitrate ?? 0

      expect(bitrate60).toBe(bitrate30 * 2)
    })

    it('sets latencyMode to quality for batch encoding', async () => {
      await createWebCodecsEncoder(makeSettings({ format: 'mp4' }), 1920, 1080)
      const config = lastVideoEncoderInstance?.configure.mock.calls[0]?.[0]
      expect(config?.latencyMode).toBe('quality')
    })

    it('prefers hardware acceleration', async () => {
      await createWebCodecsEncoder(makeSettings({ format: 'mp4' }), 1920, 1080)
      const config = lastVideoEncoderInstance?.configure.mock.calls[0]?.[0]
      expect(config?.hardwareAcceleration).toBe('prefer-hardware')
    })
  })

  describe('frame timestamps', () => {
    it('frame 0 has timestamp 0 microseconds', async () => {
      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'mp4', fps: 30 }), 1280, 720)
      await encoder.addFrame(makeBitmap())
      expect(lastVideoFrameInit?.timestamp).toBe(0)
      encoder.close()
    })

    it('frame N timestamp uses integer arithmetic — no floating-point drift at 30fps', async () => {
      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'mp4', fps: 30 }), 1280, 720)
      // Encode 3 frames and verify the last timestamp: frame 2 @ 30fps = 66666µs (not 66666.666...)
      await encoder.addFrame(makeBitmap()) // frame 0 → 0µs
      await encoder.addFrame(makeBitmap()) // frame 1 → 33333µs
      await encoder.addFrame(makeBitmap()) // frame 2 → 66666µs
      expect(lastVideoFrameInit?.timestamp).toBe(Math.round((2 * 1_000_000) / 30))
      encoder.close()
    })
  })

  describe('encoder error escalation', () => {
    it('finalize() rejects when the VideoEncoder reports an error', async () => {
      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'mp4' }), 1280, 720)
      if (!mockVideoEncoderError) throw new Error('mockVideoEncoderError not set')

      // Simulate a hardware encoder error
      mockVideoEncoderError(new DOMException('GPU process crashed', 'EncodingError'))

      await expect(encoder.finalize()).rejects.toThrow('GPU process crashed')
      encoder.close()
    })

    it('addFrame() throws if encoder has already errored', async () => {
      const encoder = await createWebCodecsEncoder(makeSettings({ format: 'mp4' }), 1280, 720)
      if (!mockVideoEncoderError) throw new Error('mockVideoEncoderError not set')

      mockVideoEncoderError(new DOMException('Encoder reset', 'EncodingError'))

      await expect(encoder.addFrame(makeBitmap())).rejects.toThrow('Encoder reset')
      encoder.close()
    })
  })
})

describe('checkHevcSupport', () => {
  it('returns true when VideoEncoder.isConfigSupported resolves with supported:true', async () => {
    MockVideoEncoder.isConfigSupported.mockResolvedValue({ supported: true })
    const result = await checkHevcSupport()
    expect(result).toBe(true)
  })

  it('returns false when VideoEncoder.isConfigSupported resolves with supported:false', async () => {
    MockVideoEncoder.isConfigSupported.mockResolvedValue({ supported: false })
    const result = await checkHevcSupport()
    expect(result).toBe(false)
  })

  it('returns false when VideoEncoder.isConfigSupported throws', async () => {
    MockVideoEncoder.isConfigSupported.mockRejectedValue(new Error('Not supported'))
    const result = await checkHevcSupport()
    expect(result).toBe(false)
  })

  it('returns false when VideoEncoder is not defined in the environment', async () => {
    vi.stubGlobal('VideoEncoder', undefined)
    const result = await checkHevcSupport()
    expect(result).toBe(false)
    vi.stubGlobal('VideoEncoder', MockVideoEncoder)
  })
})
