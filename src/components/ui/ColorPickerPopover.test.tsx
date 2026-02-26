import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ColorPickerPopover } from './ColorPickerPopover'

describe('ColorPickerPopover', () => {
  it('should render with initial color', () => {
    render(
      <ColorPickerPopover
        value="#4a90e2"
        onChange={vi.fn()}
        label="Front"
      />
    )
    
    expect(screen.getByText('Front')).toBeInTheDocument()
    expect(screen.getByLabelText('Front HEX value')).toHaveValue('#4a90e2')
  })

  it('should display HEX value in uppercase', () => {
    render(
      <ColorPickerPopover
        value="#4a90e2"
        onChange={vi.fn()}
        label="Front"
      />
    )
    
    expect(screen.getByText('#4A90E2')).toBeInTheDocument()
  })

  it('should call onChange when hex input changes with valid color', () => {
    const handleChange = vi.fn()
    render(
      <ColorPickerPopover
        value="#4a90e2"
        onChange={handleChange}
        label="Front"
      />
    )
    
    const input = screen.getByLabelText('Front HEX value')
    fireEvent.change(input, { target: { value: '#ff0000' } })
    
    expect(handleChange).toHaveBeenCalledWith('#ff0000')
  })

  it('should not call onChange with invalid hex', () => {
    const handleChange = vi.fn()
    render(
      <ColorPickerPopover
        value="#4a90e2"
        onChange={handleChange}
        label="Front"
      />
    )
    
    const input = screen.getByLabelText('Front HEX value')
    fireEvent.change(input, { target: { value: 'invalid' } })
    
    // onChange should not be called for invalid hex
    expect(handleChange).not.toHaveBeenCalled()
  })

  it('should add # prefix if not present', () => {
    const handleChange = vi.fn()
    render(
      <ColorPickerPopover
        value="#4a90e2"
        onChange={handleChange}
        label="Front"
      />
    )
    
    const input = screen.getByLabelText('Front HEX value')
    fireEvent.change(input, { target: { value: 'ff0000' } })
    
    expect(handleChange).toHaveBeenCalledWith('#ff0000')
  })

  it('should show validation error for invalid hex', () => {
    render(
      <ColorPickerPopover
        value="#4a90e2"
        onChange={vi.fn()}
        label="Front"
      />
    )
    
    const input = screen.getByLabelText('Front HEX value')
    fireEvent.change(input, { target: { value: 'GGGGGG' } })
    
    expect(screen.getByText('Invalid HEX')).toBeInTheDocument()
  })

  it('should handle disabled state', () => {
    render(
      <ColorPickerPopover
        value="#4a90e2"
        onChange={vi.fn()}
        label="Front"
        disabled={true}
      />
    )
    
    const input = screen.getByLabelText('Front HEX value')
    expect(input).toBeDisabled()
    
    const button = screen.getByRole('button', { name: /Pick Front color/i })
    expect(button).toBeDisabled()
  })

  it('should render color swatch with correct background', () => {
    render(
      <ColorPickerPopover
        value="#ff0000"
        onChange={vi.fn()}
        label="Front"
      />
    )
    
    const button = screen.getByRole('button', { name: /Pick Front color/i })
    expect(button).toHaveStyle({ backgroundColor: '#ff0000' })
  })

  it('should have accessible labels', () => {
    render(
      <ColorPickerPopover
        value="#4a90e2"
        onChange={vi.fn()}
        label="Front Color"
      />
    )
    
    expect(screen.getByLabelText('Front Color HEX value')).toBeInTheDocument()
    expect(screen.getByLabelText('Pick Front Color color')).toBeInTheDocument()
  })

  it('should convert hex input to lowercase on valid change', () => {
    const handleChange = vi.fn()
    render(
      <ColorPickerPopover
        value="#4a90e2"
        onChange={handleChange}
        label="Front"
      />
    )
    
    const input = screen.getByLabelText('Front HEX value')
    fireEvent.change(input, { target: { value: '#FF0000' } })
    
    expect(handleChange).toHaveBeenCalledWith('#ff0000')
  })

  it('should update when value prop changes', () => {
    const { rerender } = render(
      <ColorPickerPopover
        value="#4a90e2"
        onChange={vi.fn()}
        label="Front"
      />
    )
    
    expect(screen.getByLabelText('Front HEX value')).toHaveValue('#4a90e2')
    
    rerender(
      <ColorPickerPopover
        value="#ff0000"
        onChange={vi.fn()}
        label="Front"
      />
    )
    
    expect(screen.getByText('#FF0000')).toBeInTheDocument()
  })
})
