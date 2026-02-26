import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SavePresetDialog } from './SavePresetDialog'
import * as backgroundPresetsDB from '@/lib/storage/backgroundPresetsDB'

vi.mock('@/lib/storage/backgroundPresetsDB')

describe('SavePresetDialog', () => {
  const mockOnOpenChange = vi.fn()
  const mockOnSaved = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(backgroundPresetsDB.saveBackgroundPreset).mockResolvedValue()
  })

  it('renders when open', () => {
    render(
      <SavePresetDialog open={true} onOpenChange={mockOnOpenChange} onSaved={mockOnSaved} />
    )
    expect(screen.getByText('Save Background Preset')).toBeInTheDocument()
  })

  it('does not render when closed', () => {
    render(
      <SavePresetDialog open={false} onOpenChange={mockOnOpenChange} onSaved={mockOnSaved} />
    )
    expect(screen.queryByText('Save Background Preset')).not.toBeInTheDocument()
  })

  it('saves preset with valid name', async () => {
    const user = userEvent.setup()
    render(
      <SavePresetDialog open={true} onOpenChange={mockOnOpenChange} onSaved={mockOnSaved} />
    )

    const input = screen.getByLabelText('Preset Name')
    await user.type(input, 'My Preset')

    const saveButton = screen.getByRole('button', { name: /Save Preset/i })
    await user.click(saveButton)

    await waitFor(() => {
      expect(backgroundPresetsDB.saveBackgroundPreset).toHaveBeenCalled()
      expect(mockOnOpenChange).toHaveBeenCalledWith(false)
      expect(mockOnSaved).toHaveBeenCalled()
    })
  })

  it('disables save button when name is empty', () => {
    render(
      <SavePresetDialog open={true} onOpenChange={mockOnOpenChange} onSaved={mockOnSaved} />
    )
    const saveButton = screen.getByRole('button', { name: /Save Preset/i })
    expect(saveButton).toBeDisabled()
  })

  it('closes dialog when cancel is clicked', async () => {
    const user = userEvent.setup()
    render(
      <SavePresetDialog open={true} onOpenChange={mockOnOpenChange} onSaved={mockOnSaved} />
    )

    const cancelButton = screen.getByRole('button', { name: /Cancel/i })
    await user.click(cancelButton)

    expect(mockOnOpenChange).toHaveBeenCalledWith(false)
  })
})
