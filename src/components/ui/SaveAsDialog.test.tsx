import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SaveAsDialog } from './SaveAsDialog'

describe('SaveAsDialog', () => {
  const onSave = vi.fn()
  const onCancel = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders when open', () => {
    render(
      <SaveAsDialog
        open={true}
        defaultName="My Project"
        onSave={onSave}
        onCancel={onCancel}
      />
    )

    expect(screen.getByText('Save Project As')).toBeInTheDocument()
    expect(screen.getByDisplayValue('My Project')).toBeInTheDocument()
  })

  it('does not render when closed', () => {
    render(
      <SaveAsDialog
        open={false}
        defaultName="My Project"
        onSave={onSave}
        onCancel={onCancel}
      />
    )

    expect(screen.queryByText('Save Project As')).not.toBeInTheDocument()
  })

  it('calls onSave with the entered name on submit', async () => {
    const user = userEvent.setup()
    render(
      <SaveAsDialog
        open={true}
        defaultName="My Project"
        onSave={onSave}
        onCancel={onCancel}
      />
    )

    const input = screen.getByDisplayValue('My Project')
    await user.clear(input)
    await user.type(input, 'New Name')
    await user.click(screen.getByRole('button', { name: /save/i }))

    expect(onSave).toHaveBeenCalledWith('New Name')
  })

  it('calls onCancel when Cancel button is clicked', async () => {
    const user = userEvent.setup()
    render(
      <SaveAsDialog
        open={true}
        defaultName="My Project"
        onSave={onSave}
        onCancel={onCancel}
      />
    )

    await user.click(screen.getByRole('button', { name: /cancel/i }))

    expect(onCancel).toHaveBeenCalled()
  })

  it('does not call onSave with empty name', async () => {
    const user = userEvent.setup()
    render(
      <SaveAsDialog
        open={true}
        defaultName="My Project"
        onSave={onSave}
        onCancel={onCancel}
      />
    )

    const input = screen.getByDisplayValue('My Project')
    await user.clear(input)
    await user.click(screen.getByRole('button', { name: /save/i }))

    expect(onSave).not.toHaveBeenCalled()
  })

  it('trims whitespace from the name', async () => {
    const user = userEvent.setup()
    render(
      <SaveAsDialog
        open={true}
        defaultName="My Project"
        onSave={onSave}
        onCancel={onCancel}
      />
    )

    const input = screen.getByDisplayValue('My Project')
    await user.clear(input)
    await user.type(input, '  Trimmed Name  ')
    await user.click(screen.getByRole('button', { name: /save/i }))

    expect(onSave).toHaveBeenCalledWith('Trimmed Name')
  })
})
