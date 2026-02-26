import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  downloadProjectFile,
  parseProjectFile,
  supportsFileSystemAccess,
  saveToFileHandle,
  showSavePicker,
  showOpenPicker,
} from './projectFileIO'
import { createProjectSnapshot } from './projectSerializer'
import { PROJECT_FILE_VERSION, PROJECT_FILE_EXTENSION } from '@/types/project'

describe('downloadProjectFile', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('creates an anchor element and triggers download', () => {
    const createElementSpy = vi.spyOn(document, 'createElement')
    const clickSpy = vi.fn()
    const revokeURLSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test-url')

    createElementSpy.mockReturnValue({
      click: clickSpy,
      set href(_: string) { /* noop */ },
      get href() { return '' },
      set download(_: string) { /* noop */ },
      get download() { return '' },
    } as unknown as HTMLAnchorElement)

    const snapshot = createProjectSnapshot('My Design')
    downloadProjectFile(snapshot, 'My Design')

    expect(createElementSpy).toHaveBeenCalledWith('a')
    expect(clickSpy).toHaveBeenCalled()
    expect(revokeURLSpy).toHaveBeenCalledWith('blob:test-url')
  })

  it('uses the project name as the filename with .ccs extension', () => {
    let downloadAttr = ''
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test-url')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})

    vi.spyOn(document, 'createElement').mockReturnValue({
      click: vi.fn(),
      set href(_: string) { /* noop */ },
      get href() { return '' },
      set download(val: string) { downloadAttr = val },
      get download() { return downloadAttr },
    } as unknown as HTMLAnchorElement)

    const snapshot = createProjectSnapshot('Cool Card')
    downloadProjectFile(snapshot, 'Cool Card')

    expect(downloadAttr).toBe(`Cool Card${PROJECT_FILE_EXTENSION}`)
  })
})

describe('parseProjectFile', () => {
  it('parses valid JSON string into a ProjectFile', () => {
    const snapshot = createProjectSnapshot('Test')
    const json = JSON.stringify(snapshot)

    const result = parseProjectFile(json)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.version).toBe(PROJECT_FILE_VERSION)
      expect(result.data.metadata.name).toBe('Test')
    }
  })

  it('rejects invalid JSON', () => {
    const result = parseProjectFile('not json at all{{{')
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error).toContain('parse')
    }
  })

  it('rejects JSON without version', () => {
    const result = parseProjectFile(JSON.stringify({ foo: 'bar' }))
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error).toBeTruthy()
    }
  })

  it('rejects unsupported version', () => {
    const snapshot = createProjectSnapshot('Test')
    const modified = { ...snapshot, version: 999 }
    const result = parseProjectFile(JSON.stringify(modified))
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error).toContain('version')
    }
  })
})

describe('supportsFileSystemAccess', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns false when API is not available', () => {
    expect(supportsFileSystemAccess()).toBe(false)
  })

  it('returns true when both pickers are available', () => {
    vi.stubGlobal('showSaveFilePicker', vi.fn())
    vi.stubGlobal('showOpenFilePicker', vi.fn())
    expect(supportsFileSystemAccess()).toBe(true)
  })
})

describe('saveToFileHandle', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('writes project JSON to the file handle', async () => {
    const writeFn = vi.fn()
    const closeFn = vi.fn()
    const mockHandle = {
      createWritable: vi.fn().mockResolvedValue({
        write: writeFn,
        close: closeFn,
      }),
    } as unknown as FileSystemFileHandle

    const snapshot = createProjectSnapshot('Test')
    await saveToFileHandle(mockHandle, snapshot)

    expect(mockHandle.createWritable).toHaveBeenCalled()
    expect(writeFn).toHaveBeenCalledWith(JSON.stringify(snapshot, null, 2))
    expect(closeFn).toHaveBeenCalled()
  })
})

describe('showSavePicker', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('calls showSaveFilePicker and returns the handle', async () => {
    const mockHandle = { kind: 'file' } as unknown as FileSystemFileHandle
    const writeFn = vi.fn()
    const closeFn = vi.fn()
    Object.assign(mockHandle, {
      createWritable: vi.fn().mockResolvedValue({ write: writeFn, close: closeFn }),
    })

    vi.stubGlobal('showSaveFilePicker', vi.fn().mockResolvedValue(mockHandle))

    const snapshot = createProjectSnapshot('Test')
    const handle = await showSavePicker(snapshot, 'Test')

    expect(handle).toBe(mockHandle)
  })

  it('returns null when user cancels', async () => {
    const abortError = new DOMException('User cancelled', 'AbortError')
    vi.stubGlobal('showSaveFilePicker', vi.fn().mockRejectedValue(abortError))

    const snapshot = createProjectSnapshot('Test')
    const handle = await showSavePicker(snapshot, 'Test')

    expect(handle).toBeNull()
  })
})

describe('showOpenPicker', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns file content and handle', async () => {
    const mockFile = {
      text: vi.fn().mockResolvedValue('{"version": 1}'),
    }
    const mockHandle = {
      kind: 'file',
      getFile: vi.fn().mockResolvedValue(mockFile),
    } as unknown as FileSystemFileHandle

    vi.stubGlobal('showOpenFilePicker', vi.fn().mockResolvedValue([mockHandle]))

    const result = await showOpenPicker()
    expect(result).not.toBeNull()
    expect(result?.handle).toBe(mockHandle)
    expect(result?.json).toBe('{"version": 1}')
  })

  it('returns null when user cancels', async () => {
    const abortError = new DOMException('User cancelled', 'AbortError')
    vi.stubGlobal('showOpenFilePicker', vi.fn().mockRejectedValue(abortError))

    const result = await showOpenPicker()
    expect(result).toBeNull()
  })
})
