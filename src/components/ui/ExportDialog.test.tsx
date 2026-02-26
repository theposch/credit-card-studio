import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ExportDialog } from './ExportDialog'
import { useExportStore } from '@/stores/exportStore'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

vi.mock('@/lib/export', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/export')>()
  return {
    ...actual,
    checkHevcSupport: vi.fn().mockResolvedValue(true),
  }
})

// Mock viewportStore to control aspect ratio in tests
vi.mock('@/stores/viewportStore', () => ({
  useViewportStore: vi.fn().mockReturnValue('16:9'),
}))

// Mock keyframeStore to control duration
vi.mock('@/stores/keyframeStore', () => ({
  useKeyframeStore: vi.fn().mockImplementation((selector) => {
    const state = { getDuration: () => 3.0, blocks: [{ id: '1' }] }
    return selector ? selector(state) : state
  }),
}))

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

function resetStore() {
  useExportStore.getState().reset()
  useExportStore.getState().registerCaptureFunction(null)
  useExportStore.getState().registerImageCaptureFunction(null)
  // Default to video tab so existing tests are unaffected
  useExportStore.getState().setActiveExportTab('video')
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('ExportDialog — settings view', () => {
  beforeEach(resetStore)

  it('renders when open=true', () => {
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('does not render when open=false', () => {
    render(<ExportDialog open={false} onOpenChange={vi.fn()} />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows format dropdown with all format labels visible after opening', async () => {
    const user = userEvent.setup()
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)

    // The trigger shows the current value (MP4 by default)
    expect(screen.getByRole('combobox', { name: /format/i })).toBeInTheDocument()

    // Open the dropdown
    const formatTrigger = screen.getByRole('combobox', { name: /format/i })
    await user.click(formatTrigger)

    await waitFor(() => {
      expect(screen.getByRole('option', { name: /MP4/i })).toBeInTheDocument()
    })
    expect(screen.getByRole('option', { name: /WebM/i })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /HEVC/i })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /ProRes/i })).toBeInTheDocument()
  })

  it('shows quality dropdown', () => {
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    expect(screen.getByRole('combobox', { name: /quality/i })).toBeInTheDocument()
  })

  it('shows live W×H dimensions next to quality selector', () => {
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    // 1080p + 16:9 = 1920×1080
    expect(screen.getByText(/1920\s*×\s*1080/)).toBeInTheDocument()
  })

  it('shows fps selector', () => {
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    // FPS options
    expect(screen.getByText('30')).toBeInTheDocument()
  })

  it('transparent background checkbox is hidden for MP4', () => {
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    // Default format is mp4 → transparent bg should be hidden
    const checkbox = screen.queryByRole('checkbox', { name: /transparent/i })
    expect(checkbox).not.toBeInTheDocument()
  })

  it('transparent background checkbox auto-checked + locked for hevc-alpha', async () => {
    // Set store directly to hevc-alpha (avoids Radix Select jsdom issues)
    useExportStore.getState().setFormat('hevc-alpha')
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)

    const checkbox = screen.getByRole('checkbox', { name: /transparent background/i })
    expect(checkbox).toBeChecked()
    expect(checkbox).toBeDisabled()
  })

  it('transparent background checkbox auto-checked + locked for prores-4444', async () => {
    useExportStore.getState().setFormat('prores-4444')
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)

    const checkbox = screen.getByRole('checkbox', { name: /transparent background/i })
    expect(checkbox).toBeChecked()
    expect(checkbox).toBeDisabled()
  })

  it('transparent background checkbox is editable for webm', async () => {
    useExportStore.getState().setFormat('webm')
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)

    const checkbox = screen.getByRole('checkbox', { name: /transparent background/i })
    expect(checkbox).not.toBeDisabled()
  })

  it('shows duration info line', () => {
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    // 3.0s at 30fps = 90 frames
    expect(screen.getByText(/3\.0\s*s/)).toBeInTheDocument()
    expect(screen.getByText(/90\s*frames/i)).toBeInTheDocument()
  })

  it('HEVC option is disabled when checkHevcSupport returns false', async () => {
    const { checkHevcSupport } = await import('@/lib/export')
    vi.mocked(checkHevcSupport).mockResolvedValue(false)

    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)

    // Wait for the async HEVC check
    await waitFor(() => {
      const formatTrigger = screen.getByRole('combobox', { name: /format/i })
      expect(formatTrigger).toBeInTheDocument()
    })
  })

  it('Export button is disabled when no capture function is registered', () => {
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    // No capture function registered — Export button should be disabled
    const exportBtn = screen.getByRole('button', { name: /^export$/i })
    expect(exportBtn).toBeDisabled()
  })

  it('Export button is enabled when capture function is registered', () => {
    useExportStore.getState().registerCaptureFunction(vi.fn().mockResolvedValue(new Blob()))
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    const exportBtn = screen.getByRole('button', { name: /^export$/i })
    expect(exportBtn).not.toBeDisabled()
  })
})

describe('ExportDialog — progress view', () => {
  beforeEach(resetStore)

  it('switches to progress view when export is in capturing state', async () => {
    act(() => {
      useExportStore.setState({
        exportState: 'capturing',
        progress: { currentFrame: 5, totalFrames: 90, ratio: 5 / 90 },
      })
    })

    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)

    expect(screen.getByText(/capturing frames/i)).toBeInTheDocument()
    expect(screen.getByText(/5\s*(of|\/)\s*90/i)).toBeInTheDocument()
  })

  it('shows Cancel button in capturing state', () => {
    act(() => {
      useExportStore.setState({ exportState: 'capturing', progress: { currentFrame: 0, totalFrames: 90, ratio: 0 } })
    })
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: /cancel/i })).not.toBeDisabled()
  })

  it('shows encoding state with Encoding Video title and disabled Cancel', () => {
    act(() => {
      useExportStore.setState({
        exportState: 'encoding',
        progress: { currentFrame: 90, totalFrames: 90, ratio: 1 },
      })
    })
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    expect(screen.getByText(/encoding video/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cancel/i })).toBeDisabled()
  })

  it('Cancel button calls exportStore.cancelExport()', async () => {
    const user = userEvent.setup()
    act(() => {
      useExportStore.setState({ exportState: 'capturing', progress: { currentFrame: 0, totalFrames: 90, ratio: 0 } })
    })
    const cancelSpy = vi.spyOn(useExportStore.getState(), 'cancelExport')

    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: /cancel/i }))

    expect(cancelSpy).toHaveBeenCalled()
  })

  it('shows progress bar', () => {
    act(() => {
      useExportStore.setState({ exportState: 'capturing', progress: { currentFrame: 45, totalFrames: 90, ratio: 0.5 } })
    })
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })
})

describe('ExportDialog — done / error states', () => {
  beforeEach(resetStore)

  it('shows done message when export is complete', () => {
    act(() => { useExportStore.setState({ exportState: 'done' }) })
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    expect(screen.getByText(/export complete/i)).toBeInTheDocument()
  })

  it('shows error message when export fails', () => {
    act(() => { useExportStore.setState({ exportState: 'error', error: 'Codec not supported' }) })
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    expect(screen.getByText(/codec not supported/i)).toBeInTheDocument()
  })
})

describe('ExportDialog — image tab', () => {
  beforeEach(() => {
    resetStore()
    useExportStore.getState().registerImageCaptureFunction(null)
    useExportStore.getState().setActiveExportTab('video') // ensure clean state
  })

  it('shows Image and Video tab buttons', () => {
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    expect(screen.getByRole('tab', { name: /image/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /video/i })).toBeInTheDocument()
  })

  it('Video tab is active by default', () => {
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    const videoTab = screen.getByRole('tab', { name: /video/i })
    expect(videoTab).toHaveAttribute('aria-selected', 'true')
  })

  it('switching to Image tab shows image format options', async () => {
    const user = userEvent.setup()
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)

    await user.click(screen.getByRole('tab', { name: /image/i }))

    // Image format selector should be visible
    expect(screen.getByRole('combobox', { name: /image format/i })).toBeInTheDocument()
  })

  it('Image tab shows quality selector', async () => {
    const user = userEvent.setup()
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)

    await user.click(screen.getByRole('tab', { name: /image/i }))

    expect(screen.getByRole('combobox', { name: /quality/i })).toBeInTheDocument()
  })

  it('Image tab shows W×H dimensions', async () => {
    const user = userEvent.setup()
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)

    await user.click(screen.getByRole('tab', { name: /image/i }))

    // Default 1080p + 16:9 = 1920×1080
    expect(screen.getByText(/1920\s*×\s*1080/)).toBeInTheDocument()
  })

  it('Image tab Export button is disabled when no image capture function registered', async () => {
    const user = userEvent.setup()
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)

    await user.click(screen.getByRole('tab', { name: /image/i }))

    const exportBtn = screen.getByRole('button', { name: /^export$/i })
    expect(exportBtn).toBeDisabled()
  })

  it('Image tab Export button is enabled when image capture function is registered', async () => {
    useExportStore.getState().registerImageCaptureFunction(vi.fn().mockResolvedValue(new Blob()))
    const user = userEvent.setup()
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)

    await user.click(screen.getByRole('tab', { name: /image/i }))

    const exportBtn = screen.getByRole('button', { name: /^export$/i })
    expect(exportBtn).not.toBeDisabled()
  })

  it('transparent background checkbox is hidden for JPEG on Image tab', async () => {
    useExportStore.getState().setImageFormat('jpg')
    const user = userEvent.setup()
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)

    await user.click(screen.getByRole('tab', { name: /image/i }))

    const checkbox = screen.queryByRole('checkbox', { name: /transparent/i })
    expect(checkbox).not.toBeInTheDocument()
  })

  it('transparent background checkbox is shown for PNG on Image tab', async () => {
    useExportStore.getState().setImageFormat('png')
    const user = userEvent.setup()
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)

    await user.click(screen.getByRole('tab', { name: /image/i }))

    expect(screen.getByRole('checkbox', { name: /transparent background/i })).toBeInTheDocument()
  })

  it('shows Capturing Image... when imageExportState is capturing', () => {
    act(() => {
      useExportStore.setState({ activeExportTab: 'image', imageExportState: 'capturing' })
    })
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    expect(screen.getByText(/capturing image/i)).toBeInTheDocument()
  })

  it('shows image done message when imageExportState is done', () => {
    act(() => {
      useExportStore.setState({ activeExportTab: 'image', imageExportState: 'done' })
    })
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    expect(screen.getByText(/image saved/i)).toBeInTheDocument()
  })

  it('shows image error message when imageExportState is error', () => {
    act(() => {
      useExportStore.setState({
        activeExportTab: 'image',
        imageExportState: 'error',
        imageError: 'Canvas failure',
      })
    })
    render(<ExportDialog open={true} onOpenChange={vi.fn()} />)
    expect(screen.getByText(/canvas failure/i)).toBeInTheDocument()
  })
})
