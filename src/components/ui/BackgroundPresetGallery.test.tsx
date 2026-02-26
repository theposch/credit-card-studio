import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BackgroundPresetGallery } from './BackgroundPresetGallery'
import * as backgroundPresetsDB from '@/lib/storage/backgroundPresetsDB'

vi.mock('@/lib/storage/backgroundPresetsDB')

describe('BackgroundPresetGallery', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(backgroundPresetsDB.getAllBackgroundPresets).mockResolvedValue([])
  })

  it('renders without crashing', async () => {
    render(<BackgroundPresetGallery />)
    expect(await screen.findByText('Background Presets')).toBeInTheDocument()
  })

  it('displays built-in presets', async () => {
    render(<BackgroundPresetGallery />)
    expect(await screen.findByText('Pure Black')).toBeInTheDocument()
    expect(screen.getByText('Studio White')).toBeInTheDocument()
  })

  it('displays custom presets when available', async () => {
    const mockCustomPreset = {
      id: 'custom-1',
      name: 'My Custom Preset',
      category: 'custom' as const,
      background: {
        mode: 'solid' as const,
        color: '#123456',
        gradientStops: [],
        gradientAngle: 0,
        imageUrl: null,
        imageFit: 'cover' as const,
        imageTransform: {
          scale: 1,
          offsetX: 0,
          offsetY: 0,
          rotation: 0,
          blur: 0,
          opacity: 1,
        },
        effects: {
          vignette: { enabled: false, amount: 0.5, softness: 0.5 },
          grain: { enabled: false, amount: 0.2, scale: 2 },
        },
      },
    }

    vi.mocked(backgroundPresetsDB.getAllBackgroundPresets).mockResolvedValue([
      mockCustomPreset,
    ])

    render(<BackgroundPresetGallery />)

    expect(await screen.findByText('My Custom Preset')).toBeInTheDocument()
    expect(screen.getByText('Custom')).toBeInTheDocument()
  })

  it('shows empty state when no custom presets', async () => {
    render(<BackgroundPresetGallery />)
    expect(
      await screen.findByText(/No custom presets yet/i)
    ).toBeInTheDocument()
  })
})
