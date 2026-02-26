/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { act } from '@testing-library/react'
import { DesignPanel } from './DesignPanel'
import { useCompositorStore } from '@/stores'
import { DEFAULT_ELEMENT_MATERIAL } from '@/constants/elementMaterialPresets'

/** Shorthand material for tests */
const MAT = { ...DEFAULT_ELEMENT_MATERIAL }

describe('DesignPanel', () => {
  beforeEach(() => {
    act(() => {
      useCompositorStore.setState({
        elements: [],
        selectedId: null,
        activeFace: 'front',
        assets: [],
      })
    })
  })

  describe('Face Toggle', () => {
    it('should render front/back face toggle', () => {
      render(<DesignPanel />)

      expect(screen.getByText('Front')).toBeInTheDocument()
      expect(screen.getByText('Back')).toBeInTheDocument()
    })

    it('should switch active face when toggle is clicked', () => {
      render(<DesignPanel />)

      expect(useCompositorStore.getState().activeFace).toBe('front')

      act(() => {
        fireEvent.click(screen.getByText('Back'))
      })

      expect(useCompositorStore.getState().activeFace).toBe('back')

      act(() => {
        fireEvent.click(screen.getByText('Front'))
      })

      expect(useCompositorStore.getState().activeFace).toBe('front')
    })
  })

  describe('Element Toolbar', () => {
    it('should render Text and Image buttons', () => {
      render(<DesignPanel />)

      expect(screen.getByText('Text')).toBeInTheDocument()
      expect(screen.getByText('Image')).toBeInTheDocument()
    })

    it('should add a text element when Text is clicked', () => {
      render(<DesignPanel />)

      act(() => {
        fireEvent.click(screen.getByText('Text'))
      })

      const { elements } = useCompositorStore.getState()
      expect(elements).toHaveLength(1)
      expect(elements[0]!.type).toBe('text')
      expect(elements[0]!.textData?.content).toBe('TEXT')
      expect(elements[0]!.face).toBe('front')
    })

    it('should add element to the active face', () => {
      render(<DesignPanel />)

      act(() => {
        fireEvent.click(screen.getByText('Back'))
      })

      act(() => {
        fireEvent.click(screen.getByText('Text'))
      })

      const { elements } = useCompositorStore.getState()
      expect(elements[0]!.face).toBe('back')
    })

    it('should auto-select newly added element', () => {
      render(<DesignPanel />)

      act(() => {
        fireEvent.click(screen.getByText('Text'))
      })

      const { selectedId, elements } = useCompositorStore.getState()
      expect(selectedId).toBe(elements[0]!.id)
    })
  })

  describe('Design Canvas', () => {
    it('should show card preview area', () => {
      render(<DesignPanel />)

      expect(screen.getByTestId('design-canvas')).toBeInTheDocument()
    })

    it('should render elements on the active face', () => {
      act(() => {
        useCompositorStore.getState().addElement({
          name: 'Test Text',
          type: 'text',
          face: 'front',
          visible: true,
          locked: false,
          position: { x: 0.1, y: 0.1 },
          size: { width: 0.3, height: 0.08 },
          rotation: 0,
          materialPreset: null,
          material: MAT,
          textData: {
            content: 'Hello',
            fontFamily: 'sans-serif',
            fontSize: 0.04,
            fontWeight: 'normal',
            letterSpacing: 0,
          },
        })
      })

      render(<DesignPanel />)

      expect(screen.getByText('Hello')).toBeInTheDocument()
    })

    it('should not render elements from the other face', () => {
      act(() => {
        useCompositorStore.getState().addElement({
          name: 'Back Text',
          type: 'text',
          face: 'back',
          visible: true,
          locked: false,
          position: { x: 0.1, y: 0.1 },
          size: { width: 0.3, height: 0.08 },
          rotation: 0,
          materialPreset: null,
          material: MAT,
          textData: {
            content: 'Back Only',
            fontFamily: 'sans-serif',
            fontSize: 0.04,
            fontWeight: 'normal',
            letterSpacing: 0,
          },
        })
      })

      render(<DesignPanel />)

      // Active face is 'front', so back element should not appear
      expect(screen.queryByText('Back Only')).not.toBeInTheDocument()
    })

    it('should select element when clicked in canvas', () => {
      act(() => {
        useCompositorStore.getState().addElement({
          name: 'Clickable',
          type: 'text',
          face: 'front',
          visible: true,
          locked: false,
          position: { x: 0.1, y: 0.1 },
          size: { width: 0.3, height: 0.08 },
          rotation: 0,
          materialPreset: null,
          material: MAT,
          textData: {
            content: 'Click Me',
            fontFamily: 'sans-serif',
            fontSize: 0.04,
            fontWeight: 'normal',
            letterSpacing: 0,
          },
        })
      })

      render(<DesignPanel />)

      act(() => {
        fireEvent.pointerDown(screen.getByText('Click Me'))
      })

      const { selectedId, elements } = useCompositorStore.getState()
      expect(selectedId).toBe(elements[0]!.id)
    })

    it('should deselect when clicking empty canvas area', () => {
      act(() => {
        const store = useCompositorStore.getState()
        store.addElement({
          name: 'Test',
          type: 'text',
          face: 'front',
          visible: true,
          locked: false,
          position: { x: 0.1, y: 0.1 },
          size: { width: 0.3, height: 0.08 },
          rotation: 0,
          materialPreset: null,
          material: MAT,
          textData: {
            content: 'Test',
            fontFamily: 'sans-serif',
            fontSize: 0.04,
            fontWeight: 'normal',
            letterSpacing: 0,
          },
        })
        const { elements } = useCompositorStore.getState()
        store.selectElement(elements[0]!.id)
      })

      render(<DesignPanel />)

      expect(useCompositorStore.getState().selectedId).toBeTruthy()

      act(() => {
        fireEvent.pointerDown(screen.getByTestId('design-canvas'))
      })

      expect(useCompositorStore.getState().selectedId).toBeNull()
    })
  })

  describe('Element Settings', () => {
    it('should show settings when element is selected', () => {
      act(() => {
        const store = useCompositorStore.getState()
        store.addElement({
          name: 'Selected Text',
          type: 'text',
          face: 'front',
          visible: true,
          locked: false,
          position: { x: 0.1, y: 0.1 },
          size: { width: 0.3, height: 0.08 },
          rotation: 0,
          materialPreset: null,
          material: MAT,
          textData: {
            content: 'Editable',
            fontFamily: 'sans-serif',
            fontSize: 12,
            fontWeight: 'normal',
            letterSpacing: 0,
          },
        })
        const { elements } = useCompositorStore.getState()
        store.selectElement(elements[0]!.id)
      })

      render(<DesignPanel />)

      expect(screen.getByLabelText('Content')).toBeInTheDocument()
      expect(screen.getByText('Selected Text')).toBeInTheDocument()
    })

    it('should not show settings when no element is selected', () => {
      render(<DesignPanel />)

      expect(screen.queryByLabelText('Content')).not.toBeInTheDocument()
    })

    it('should show material preset buttons when element is selected', () => {
      act(() => {
        const store = useCompositorStore.getState()
        store.addElement({
          name: 'With Presets',
          type: 'text',
          face: 'front',
          visible: true,
          locked: false,
          position: { x: 0.1, y: 0.1 },
          size: { width: 0.3, height: 0.08 },
          rotation: 0,
          materialPreset: null,
          material: MAT,
          textData: {
            content: 'Test',
            fontFamily: 'sans-serif',
            fontSize: 12,
            fontWeight: 'normal',
            letterSpacing: 0,
          },
        })
        const { elements } = useCompositorStore.getState()
        store.selectElement(elements[0]!.id)
      })

      render(<DesignPanel />)

      expect(screen.getByText('Gold Foil')).toBeInTheDocument()
      expect(screen.getByText('Silver Foil')).toBeInTheDocument()
      expect(screen.getByText('Copper Foil')).toBeInTheDocument()
      expect(screen.getByText('Holographic')).toBeInTheDocument()
    })

    it('should apply material preset when clicked', () => {
      act(() => {
        const store = useCompositorStore.getState()
        store.addElement({
          name: 'Preset Test',
          type: 'text',
          face: 'front',
          visible: true,
          locked: false,
          position: { x: 0.1, y: 0.1 },
          size: { width: 0.3, height: 0.08 },
          rotation: 0,
          materialPreset: null,
          material: MAT,
          textData: {
            content: 'Gold',
            fontFamily: 'sans-serif',
            fontSize: 12,
            fontWeight: 'normal',
            letterSpacing: 0,
          },
        })
        const { elements } = useCompositorStore.getState()
        store.selectElement(elements[0]!.id)
      })

      render(<DesignPanel />)

      act(() => {
        fireEvent.click(screen.getByText('Gold Foil'))
      })

      const el = useCompositorStore.getState().elements[0]!
      expect(el.materialPreset).toBe('goldFoil')
      expect(el.material.metalness).toBeGreaterThan(0.8)
    })
  })
})
