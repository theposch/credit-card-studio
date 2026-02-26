import { useState, useRef } from 'react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { isValidHex } from '@/lib/colors'

interface ColorPickerPopoverProps {
  value: string           // Current color (HEX format: '#4a90e2')
  onChange: (color: string) => void  // Callback with HEX format
  label: string          // Label text (e.g., 'Front Color')
  disabled?: boolean
}

/**
 * Color Picker Popover Component
 * 
 * Combines native HTML color input with hex text input for precise control.
 * Supports RGB and HEX formats with real-time preview.
 */
export function ColorPickerPopover({ 
  value, 
  onChange, 
  label,
  disabled = false 
}: ColorPickerPopoverProps) {
  const [hexInput, setHexInput] = useState(value)
  const colorInputRef = useRef<HTMLInputElement>(null)

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newColor = e.target.value
    setHexInput(newColor)
    onChange(newColor)
  }

  const handleHexInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let inputValue = e.target.value
    
    // Add # if not present
    if (inputValue && !inputValue.startsWith('#')) {
      inputValue = '#' + inputValue
    }
    
    setHexInput(inputValue)
    
    // Only update if valid hex
    if (isValidHex(inputValue)) {
      onChange(inputValue.toLowerCase())
    }
  }

  const handleColorSwatchClick = () => {
    colorInputRef.current?.click()
  }

  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">
        {label}
      </Label>
      
      <div className="flex gap-2">
        {/* Color swatch button */}
        <button
          type="button"
          disabled={disabled}
          onClick={handleColorSwatchClick}
          className={cn(
            "h-9 w-9 rounded-md border border-border transition-colors flex-shrink-0",
            "hover:border-foreground/50",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            "disabled:opacity-50 disabled:cursor-not-allowed"
          )}
          style={{ backgroundColor: value }}
          aria-label={`Pick ${label} color`}
        >
          {/* Hidden native color input */}
          <input
            ref={colorInputRef}
            type="color"
            value={value}
            onChange={handleColorChange}
            disabled={disabled}
            className="sr-only"
            aria-hidden="true"
          />
        </button>
        
        {/* HEX input */}
        <Input
          type="text"
          value={hexInput}
          onChange={handleHexInputChange}
          disabled={disabled}
          placeholder="#000000"
          maxLength={7}
          className={cn(
            "h-9 font-mono text-xs uppercase",
            !isValidHex(hexInput) && hexInput && "border-destructive"
          )}
          aria-label={`${label} HEX value`}
        />
      </div>
      
      {/* HEX display and validation message */}
      <div className="flex items-center justify-between">
        <div className="text-[10px] font-mono text-muted-foreground">
          {isValidHex(value) ? value.toUpperCase() : 'INVALID'}
        </div>
        {!isValidHex(hexInput) && hexInput && (
          <div className="text-[10px] text-destructive">
            Invalid HEX
          </div>
        )}
      </div>
    </div>
  )
}
