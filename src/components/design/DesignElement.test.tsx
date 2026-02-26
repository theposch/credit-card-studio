/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { act } from '@testing-library/react'
import { DesignElement } from './DesignElement'
import { useCompositorStore } from '@/stores'
import { DEFAULT_ELEMENT_MATERIAL } from '@/constants/elementMaterialPresets'
import type { CompositorElement } from '@/types'

const MAT = { ...DEFAULT_ELEMENT_MATERIAL }

/** Canvas rect used for coordinate normalization (1000×600 pixels) */
const CANVAS_RECT = {
  left: 0,
  top: 0,
  width: 1000,
  height: 600,
  right: 1000,
  bottom: 600,
  x: 0,
  y: 0,
  toJSON: () => ({}),
} as DOMRect

/**
 * jsdom does not expose a global `PointerEvent` constructor and also does not
 * propagate `clientX`/`clientY` through `fireEvent`. We work around both
 * limitations by:
 * 1. Creating a `MouseEvent` (which jsdom fully supports including clientX/Y)
 *    with the pointer event type string so React's onPointerDown/Move/Up
 *    synthetic event handlers fire correctly.
 * 2. Patching `pointerId` onto the event so the `setPointerCapture` polyfill
 *    receives a number rather than undefined.
 */
function firePointerEvent(
  element: Element,
  type: 'pointerdown' | 'pointermove' | 'pointerup',
  coords: { clientX: number; clientY: number; pointerId?: number; shiftKey?: boolean }
) {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX: coords.clientX,
    clientY: coords.clientY,
    shiftKey: coords.shiftKey ?? false,
  }) as MouseEvent & { pointerId: number }
  event.pointerId = coords.pointerId ?? 1
  act(() => {
    element.dispatchEvent(event)
  })
}

const TEST_ELEMENT: CompositorElement = {
  id: 'el-1',
  name: 'Test Logo',
  type: 'logo',
  face: 'front',
  visible: true,
  locked: false,
  position: { x: 0.1, y: 0.1 },
  size: { width: 0.3, height: 0.2 },
  rotation: 0,
  zIndex: 0,
  materialPreset: null,
  material: MAT,
  logoData: { url: 'data:image/png;base64,abc', aspectRatio: 1 },
}

/**
 * Renders DesignElement inside a canvas wrapper div.
 * getBoundingClientRect is mocked on the prototype so the component's
 * coordinate normalisation receives the expected 1000×600 canvas size.
 */
function renderInCanvas(element: CompositorElement) {
  const result = render(
    <div data-testid="canvas-wrapper">
      <DesignElement element={element} />
    </div>
  )
  return result
}

let getBoundingClientRectSpy: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  getBoundingClientRectSpy = vi
    .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
    .mockReturnValue(CANVAS_RECT)
})

afterEach(() => {
  getBoundingClientRectSpy.mockRestore()
})

describe('DesignElement', () => {
  beforeEach(() => {
    act(() => {
      useCompositorStore.setState({
        elements: [TEST_ELEMENT],
        selectedId: 'el-1',
        activeFace: 'front',
        assets: [],
      })
    })
  })

  describe('resize handles', () => {
    it('renders four resize handles when element is selected', () => {
      renderInCanvas(TEST_ELEMENT)

      expect(screen.getByTestId('resize-handle-tl')).toBeInTheDocument()
      expect(screen.getByTestId('resize-handle-tr')).toBeInTheDocument()
      expect(screen.getByTestId('resize-handle-bl')).toBeInTheDocument()
      expect(screen.getByTestId('resize-handle-br')).toBeInTheDocument()
    })

    it('does not render resize handles when element is not selected', () => {
      act(() => {
        useCompositorStore.setState({ selectedId: null })
      })
      renderInCanvas(TEST_ELEMENT)

      expect(screen.queryByTestId('resize-handle-br')).not.toBeInTheDocument()
    })

    it('dragging bottom-right handle increases width and height', () => {
      renderInCanvas(TEST_ELEMENT)

      const handle = screen.getByTestId('resize-handle-br')
      const container = screen.getByTestId('design-element-el-1')

      // Start resize at canvas position (400, 300)
      firePointerEvent(handle, 'pointerdown', { clientX: 400, clientY: 300, pointerId: 1 })
      // Move 100px right and 60px down → +0.1 width, +0.1 height
      firePointerEvent(container, 'pointermove', { clientX: 500, clientY: 360, pointerId: 1 })
      firePointerEvent(container, 'pointerup', { clientX: 500, clientY: 360, pointerId: 1 })

      const { elements } = useCompositorStore.getState()
      const el = elements.find((e) => e.id === 'el-1')!

      expect(el.size.width).toBeCloseTo(0.4, 5)   // 0.3 + 0.1
      expect(el.size.height).toBeCloseTo(0.3, 5)  // 0.2 + 0.1
      expect(el.position.x).toBeCloseTo(0.1, 5)   // unchanged
      expect(el.position.y).toBeCloseTo(0.1, 5)   // unchanged
    })

    it('dragging top-left handle shrinks element from the top-left corner', () => {
      renderInCanvas(TEST_ELEMENT)

      const handle = screen.getByTestId('resize-handle-tl')
      const container = screen.getByTestId('design-element-el-1')

      // Start at the top-left corner of the element
      firePointerEvent(handle, 'pointerdown', { clientX: 100, clientY: 60, pointerId: 1 })
      // Move 50px right and 30px down → +0.05 in both axes
      firePointerEvent(container, 'pointermove', { clientX: 150, clientY: 90, pointerId: 1 })
      firePointerEvent(container, 'pointerup', { clientX: 150, clientY: 90, pointerId: 1 })

      const { elements } = useCompositorStore.getState()
      const el = elements.find((e) => e.id === 'el-1')!

      expect(el.position.x).toBeCloseTo(0.15, 5)  // 0.1 + 0.05
      expect(el.position.y).toBeCloseTo(0.15, 5)  // 0.1 + 0.05
      expect(el.size.width).toBeCloseTo(0.25, 5)   // 0.3 - 0.05 (right edge fixed)
      expect(el.size.height).toBeCloseTo(0.15, 5)  // 0.2 - 0.05 (bottom edge fixed)
    })

    it('dragging bottom-left handle adjusts x position and grows height', () => {
      renderInCanvas(TEST_ELEMENT)

      const handle = screen.getByTestId('resize-handle-bl')
      const container = screen.getByTestId('design-element-el-1')

      // Start at the bottom-left corner
      firePointerEvent(handle, 'pointerdown', { clientX: 100, clientY: 180, pointerId: 1 })
      // Move 50px right and 60px down
      firePointerEvent(container, 'pointermove', { clientX: 150, clientY: 240, pointerId: 1 })
      firePointerEvent(container, 'pointerup', { clientX: 150, clientY: 240, pointerId: 1 })

      const { elements } = useCompositorStore.getState()
      const el = elements.find((e) => e.id === 'el-1')!

      expect(el.position.x).toBeCloseTo(0.15, 5)  // 0.1 + 0.05
      expect(el.size.width).toBeCloseTo(0.25, 5)   // right edge fixed at 0.4; 0.4 - 0.15
      expect(el.size.height).toBeCloseTo(0.3, 5)   // 0.2 + 0.1
      expect(el.position.y).toBeCloseTo(0.1, 5)    // unchanged
    })

    it('dragging top-right handle grows width and adjusts y position', () => {
      renderInCanvas(TEST_ELEMENT)

      const handle = screen.getByTestId('resize-handle-tr')
      const container = screen.getByTestId('design-element-el-1')

      // Start at the top-right corner
      firePointerEvent(handle, 'pointerdown', { clientX: 400, clientY: 60, pointerId: 1 })
      // Move 100px right and 30px down → width grows, top edge moves down
      firePointerEvent(container, 'pointermove', { clientX: 500, clientY: 90, pointerId: 1 })
      firePointerEvent(container, 'pointerup', { clientX: 500, clientY: 90, pointerId: 1 })

      const { elements } = useCompositorStore.getState()
      const el = elements.find((e) => e.id === 'el-1')!

      expect(el.size.width).toBeCloseTo(0.4, 5)    // 0.3 + 0.1
      expect(el.position.y).toBeCloseTo(0.15, 5)   // 0.1 + 0.05
      expect(el.size.height).toBeCloseTo(0.15, 5)  // bottom fixed at 0.3; 0.3 - 0.15
      expect(el.position.x).toBeCloseTo(0.1, 5)    // unchanged
    })

    it('resize handle drag does not trigger element move', () => {
      renderInCanvas(TEST_ELEMENT)

      const handle = screen.getByTestId('resize-handle-br')
      const container = screen.getByTestId('design-element-el-1')

      const initialX = TEST_ELEMENT.position.x
      const initialY = TEST_ELEMENT.position.y

      firePointerEvent(handle, 'pointerdown', { clientX: 400, clientY: 300, pointerId: 1 })
      firePointerEvent(container, 'pointermove', { clientX: 500, clientY: 360, pointerId: 1 })
      firePointerEvent(container, 'pointerup', { clientX: 500, clientY: 360, pointerId: 1 })

      const { elements } = useCompositorStore.getState()
      const el = elements.find((e) => e.id === 'el-1')!

      // Position must not change (br drag only affects size)
      expect(el.position.x).toBeCloseTo(initialX, 5)
      expect(el.position.y).toBeCloseTo(initialY, 5)
    })

  })

  describe('shift+drag aspect ratio lock', () => {
    it('shift+drag br handle maintains aspect ratio', () => {
      renderInCanvas(TEST_ELEMENT)

      const handle = screen.getByTestId('resize-handle-br')
      const container = screen.getByTestId('design-element-el-1')
      const originalRatio = TEST_ELEMENT.size.width / TEST_ELEMENT.size.height // 1.5

      firePointerEvent(handle, 'pointerdown', { clientX: 400, clientY: 300 })
      // Drag diagonally (non-proportional raw deltas)
      firePointerEvent(container, 'pointermove', { clientX: 550, clientY: 390, shiftKey: true })
      firePointerEvent(container, 'pointerup', { clientX: 550, clientY: 390 })

      const { elements } = useCompositorStore.getState()
      const el = elements.find((e) => e.id === 'el-1')!

      expect(el.size.width / el.size.height).toBeCloseTo(originalRatio, 3)
      expect(el.size.width).toBeGreaterThan(TEST_ELEMENT.size.width)
      expect(el.position.x).toBeCloseTo(TEST_ELEMENT.position.x, 5)
      expect(el.position.y).toBeCloseTo(TEST_ELEMENT.position.y, 5)
    })

    it('shift+drag tl handle maintains aspect ratio while shrinking', () => {
      renderInCanvas(TEST_ELEMENT)

      const handle = screen.getByTestId('resize-handle-tl')
      const container = screen.getByTestId('design-element-el-1')
      const originalRatio = TEST_ELEMENT.size.width / TEST_ELEMENT.size.height

      firePointerEvent(handle, 'pointerdown', { clientX: 100, clientY: 60 })
      // Drag right+down (shrinking from top-left)
      firePointerEvent(container, 'pointermove', { clientX: 160, clientY: 90, shiftKey: true })
      firePointerEvent(container, 'pointerup', { clientX: 160, clientY: 90 })

      const { elements } = useCompositorStore.getState()
      const el = elements.find((e) => e.id === 'el-1')!

      expect(el.size.width / el.size.height).toBeCloseTo(originalRatio, 3)
      expect(el.size.width).toBeLessThan(TEST_ELEMENT.size.width)
    })

    it('shift+drag tr handle maintains aspect ratio', () => {
      renderInCanvas(TEST_ELEMENT)

      const handle = screen.getByTestId('resize-handle-tr')
      const container = screen.getByTestId('design-element-el-1')
      const originalRatio = TEST_ELEMENT.size.width / TEST_ELEMENT.size.height

      firePointerEvent(handle, 'pointerdown', { clientX: 400, clientY: 60 })
      firePointerEvent(container, 'pointermove', { clientX: 500, clientY: 90, shiftKey: true })
      firePointerEvent(container, 'pointerup', { clientX: 500, clientY: 90 })

      const { elements } = useCompositorStore.getState()
      const el = elements.find((e) => e.id === 'el-1')!

      expect(el.size.width / el.size.height).toBeCloseTo(originalRatio, 3)
      expect(el.position.x).toBeCloseTo(TEST_ELEMENT.position.x, 5)
    })

    it('shift+drag bl handle maintains aspect ratio', () => {
      renderInCanvas(TEST_ELEMENT)

      const handle = screen.getByTestId('resize-handle-bl')
      const container = screen.getByTestId('design-element-el-1')
      const originalRatio = TEST_ELEMENT.size.width / TEST_ELEMENT.size.height

      firePointerEvent(handle, 'pointerdown', { clientX: 100, clientY: 180 })
      firePointerEvent(container, 'pointermove', { clientX: 150, clientY: 240, shiftKey: true })
      firePointerEvent(container, 'pointerup', { clientX: 150, clientY: 240 })

      const { elements } = useCompositorStore.getState()
      const el = elements.find((e) => e.id === 'el-1')!

      expect(el.size.width / el.size.height).toBeCloseTo(originalRatio, 3)
      expect(el.position.y).toBeCloseTo(TEST_ELEMENT.position.y, 5)
    })

    it('without shift, non-proportional drag does NOT maintain aspect ratio', () => {
      renderInCanvas(TEST_ELEMENT)

      const handle = screen.getByTestId('resize-handle-br')
      const container = screen.getByTestId('design-element-el-1')
      const originalRatio = TEST_ELEMENT.size.width / TEST_ELEMENT.size.height

      // Drag much more in X than Y — without shift
      firePointerEvent(handle, 'pointerdown', { clientX: 400, clientY: 300 })
      firePointerEvent(container, 'pointermove', { clientX: 700, clientY: 330 })
      firePointerEvent(container, 'pointerup', { clientX: 700, clientY: 330 })

      const { elements } = useCompositorStore.getState()
      const el = elements.find((e) => e.id === 'el-1')!

      expect(el.size.width / el.size.height).not.toBeCloseTo(originalRatio, 1)
    })
  })

  describe('resize locked elements', () => {
    it('does not resize a locked element', () => {
      const locked = { ...TEST_ELEMENT, locked: true }
      act(() => {
        useCompositorStore.setState({ elements: [locked] })
      })
      renderInCanvas(locked)

      const handle = screen.getByTestId('resize-handle-br')
      const container = screen.getByTestId('design-element-el-1')

      firePointerEvent(handle, 'pointerdown', { clientX: 400, clientY: 300, pointerId: 1 })
      firePointerEvent(container, 'pointermove', { clientX: 500, clientY: 360, pointerId: 1 })
      firePointerEvent(container, 'pointerup', { clientX: 500, clientY: 360, pointerId: 1 })

      const { elements } = useCompositorStore.getState()
      const el = elements.find((e) => e.id === 'el-1')!

      expect(el.size.width).toBeCloseTo(0.3, 5)   // unchanged
      expect(el.size.height).toBeCloseTo(0.2, 5)  // unchanged
    })
  })
})

