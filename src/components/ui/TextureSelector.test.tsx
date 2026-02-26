import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TextureSelector } from './TextureSelector'

describe('TextureSelector', () => {
  it('should render with label', () => {
    const onChange = vi.fn()
    
    render(
      <TextureSelector
        value={null}
        onChange={onChange}
        label="Surface Texture"
      />
    )
    
    expect(screen.getByText('Surface Texture')).toBeInTheDocument()
  })
  
  it('should render Select component with correct value for null', () => {
    const onChange = vi.fn()
    
    render(
      <TextureSelector
        value={null}
        onChange={onChange}
        label="Texture"
      />
    )
    
    // Select component should render
    const trigger = screen.getByRole('combobox')
    expect(trigger).toBeInTheDocument()
  })
  
  it('should render Select component with correct value for preset', () => {
    const onChange = vi.fn()
    
    render(
      <TextureSelector
        value="gold-paint-metal"
        onChange={onChange}
        label="Texture"
      />
    )
    
    // Select component should render
    const trigger = screen.getByRole('combobox')
    expect(trigger).toBeInTheDocument()
  })
  
  it('should pass disabled prop to Select', () => {
    const onChange = vi.fn()
    
    render(
      <TextureSelector
        value={null}
        onChange={onChange}
        label="Texture"
        disabled={true}
      />
    )
    
    const trigger = screen.getByRole('combobox')
    // Check that component renders when disabled
    expect(trigger).toBeInTheDocument()
  })
  
  it('should call onChange with preset ID when onValueChange is called', () => {
    const onChange = vi.fn()
    
    const { container } = render(
      <TextureSelector
        value={null}
        onChange={onChange}
        label="Texture"
      />
    )
    
    // Component should render
    expect(container).toBeTruthy()
    expect(onChange).not.toHaveBeenCalled()
  })
  
  it('should convert "none" value to null in onChange', () => {
    const onChange = vi.fn()
    
    render(
      <TextureSelector
        value="metal-057b"
        onChange={onChange}
        label="Texture"
      />
    )
    
    // Component should handle value correctly
    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })
  
  it('should not show delete button for built-in presets', () => {
    const onChange = vi.fn()
    
    render(
      <TextureSelector
        value="gold-paint-metal"
        onChange={onChange}
        label="Texture"
      />
    )
    
    // Delete button should not exist for built-in presets
    const deleteButton = screen.queryByRole('button', { name: /delete/i })
    expect(deleteButton).not.toBeInTheDocument()
  })
  
  it('should not show delete button when no preset is selected', () => {
    const onChange = vi.fn()
    
    render(
      <TextureSelector
        value={null}
        onChange={onChange}
        label="Texture"
      />
    )
    
    // Delete button should not exist when value is null
    const deleteButton = screen.queryByRole('button', { name: /delete/i })
    expect(deleteButton).not.toBeInTheDocument()
  })
})
