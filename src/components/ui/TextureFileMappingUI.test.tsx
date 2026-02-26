/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { TextureFileMappingUI } from './TextureFileMappingUI'
import type { TextureMappingSuggestion } from '@/lib/textures/textureMapping'

/** Build a minimal File object for testing */
function makeFile(name: string, type = 'image/png', size = 1024): File {
  return new File(['x'.repeat(size)], name, { type })
}

/** A suggestions object with NO auto-detected files */
const emptySuggestions: TextureMappingSuggestion = {
  color:        { candidates: [], selected: null, required: true },
  normal:       { candidates: [], selected: null, required: true },
  roughness:    { candidates: [], selected: null, required: true },
  metalness:    { candidates: [], selected: null, required: false },
  ao:           { candidates: [], selected: null, required: false },
  displacement: { candidates: [], selected: null, required: false },
}

/** Suggestions where only color is missing */
const missingColorSuggestions: TextureMappingSuggestion = {
  color:        { candidates: [], selected: null, required: true },
  normal:       { candidates: [makeFile('mat_normal.png')], selected: makeFile('mat_normal.png'), required: true },
  roughness:    { candidates: [makeFile('mat_roughness.png')], selected: makeFile('mat_roughness.png'), required: true },
  metalness:    { candidates: [makeFile('mat_metalness.png')], selected: makeFile('mat_metalness.png'), required: false },
  ao:           { candidates: [], selected: null, required: false },
  displacement: { candidates: [], selected: null, required: false },
}

describe('TextureFileMappingUI', () => {
  describe('manual upload for missing slots', () => {
    it('shows an "Upload file" button when a required slot has no candidates', () => {
      render(<TextureFileMappingUI suggestions={emptySuggestions} onChange={() => {}} />)

      // All required slots show the upload button
      const uploadButtons = screen.getAllByRole('button', { name: /upload file/i })
      expect(uploadButtons.length).toBeGreaterThanOrEqual(3) // color, normal, roughness
    })

    it('shows an "Upload file" button for optional slots with no candidates too', () => {
      render(<TextureFileMappingUI suggestions={emptySuggestions} onChange={() => {}} />)

      const uploadButtons = screen.getAllByRole('button', { name: /upload file/i })
      expect(uploadButtons.length).toBeGreaterThanOrEqual(5) // all 5 missing slots
    })

    /**
     * Simulates the full "Upload file" interaction for a slot:
     * 1. Clicks the n-th Upload button (which sets activeSlotTypeRef)
     * 2. Fires a change event on the shared hidden input with the provided file
     */
    function uploadToSlot(buttonIndex: number, file: File) {
      const buttons = screen.getAllByRole('button', { name: /upload file/i })
      act(() => { fireEvent.click(buttons[buttonIndex]!) })

      const input = document.querySelector('input[type="file"]') as HTMLInputElement
      act(() => { fireEvent.change(input, { target: { files: [file] } }) })
    }

    it('calls onChange with the manually uploaded file once picked', () => {
      const onChange = vi.fn()
      render(<TextureFileMappingUI suggestions={missingColorSuggestions} onChange={onChange} />)

      // color slot is the first (index 0) Upload button
      const newFile = makeFile('my_color.png', 'image/png')
      uploadToSlot(0, newFile)

      // The last onChange call should include the color file
      const calls = onChange.mock.calls
      const lastCall = calls[calls.length - 1]![0]
      expect(lastCall.color).toBe(newFile)
    })

    it('shows preview and dropdown after manual upload, replacing the upload button', () => {
      render(<TextureFileMappingUI suggestions={missingColorSuggestions} onChange={() => {}} />)

      const newFile = makeFile('my_color.png', 'image/png')
      uploadToSlot(0, newFile)

      // The file name should now appear at least once (preview label and/or dropdown)
      expect(screen.getAllByText('my_color.png').length).toBeGreaterThan(0)
    })

    it('shows a format error and does not update mapping for unsupported file types', () => {
      const onChange = vi.fn()
      render(<TextureFileMappingUI suggestions={missingColorSuggestions} onChange={onChange} />)

      const badFile = makeFile('my_color.gif', 'image/gif')
      uploadToSlot(0, badFile)

      // Error message should be shown in the slot
      expect(screen.getByText(/unsupported file format/i)).toBeInTheDocument()

      // Mapping should not have been updated with the bad file
      const callsWithBadFile = onChange.mock.calls.filter(call => call[0].color === badFile)
      expect(callsWithBadFile).toHaveLength(0)
    })
  })
})
