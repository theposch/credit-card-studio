import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { GradientStopEditor } from './GradientStopEditor'
import type { GradientStop } from '@/types/environment'

describe('GradientStopEditor', () => {
  const defaultStops: GradientStop[] = [
    { color: '#ff0000', position: 0 },
    { color: '#0000ff', position: 1 },
  ]

  const defaultProps = {
    mode: 'linear' as const,
    stops: defaultStops,
    angle: 180,
    onAddStop: vi.fn(),
    onRemoveStop: vi.fn(),
    onStopColorChange: vi.fn(),
    onStopPositionChange: vi.fn(),
  }

  it('renders gradient preview', () => {
    render(<GradientStopEditor {...defaultProps} />)
    const preview = screen.getByLabelText('Gradient preview')
    expect(preview).toBeInTheDocument()
  })

  it('renders all gradient stops', () => {
    render(<GradientStopEditor {...defaultProps} />)
    expect(screen.getAllByPlaceholderText('#000000')).toHaveLength(2)
  })

  it('renders add stop button', () => {
    render(<GradientStopEditor {...defaultProps} />)
    expect(screen.getByRole('button', { name: /add stop/i })).toBeInTheDocument()
  })

  it('disables add button when max stops reached', () => {
    const manyStops: GradientStop[] = Array.from({ length: 10 }, (_, i) => ({
      color: '#000000',
      position: i / 9,
    }))
    render(<GradientStopEditor {...defaultProps} stops={manyStops} />)
    expect(screen.getByRole('button', { name: /add stop/i })).toBeDisabled()
  })

  it('disables remove buttons when minimum stops', () => {
    render(<GradientStopEditor {...defaultProps} />)
    const removeButtons = screen.getAllByRole('button', { name: /remove stop/i })
    removeButtons.forEach((btn) => {
      expect(btn).toBeDisabled()
    })
  })

  it('enables remove buttons when more than 2 stops', () => {
    const threeStops: GradientStop[] = [
      { color: '#ff0000', position: 0 },
      { color: '#00ff00', position: 0.5 },
      { color: '#0000ff', position: 1 },
    ]
    render(<GradientStopEditor {...defaultProps} stops={threeStops} />)
    const removeButtons = screen.getAllByRole('button', { name: /remove stop/i })
    removeButtons.forEach((btn) => {
      expect(btn).not.toBeDisabled()
    })
  })
})
