import { useMemo, useCallback } from 'react'
import { useCompositorStore, useCardStore } from '@/stores'
import { DesignElement } from './DesignElement'

/** Credit card aspect ratios (ISO 7810) */
const HORIZONTAL_ASPECT = 85.6 / 53.98
const VERTICAL_ASPECT = 53.98 / 85.6

export function DesignCanvas() {
  const elements = useCompositorStore((s) => s.elements)
  const activeFace = useCompositorStore((s) => s.activeFace)
  const selectElement = useCompositorStore((s) => s.selectElement)
  const orientation = useCardStore((s) => s.orientation)

  const aspectRatio = orientation === 'horizontal' ? HORIZONTAL_ASPECT : VERTICAL_ASPECT

  const visibleElements = useMemo(
    () => elements.filter((el) => el.visible && el.face === activeFace),
    [elements, activeFace]
  )

  const handleCanvasPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (e.target === e.currentTarget) {
        selectElement(null)
      }
    },
    [selectElement]
  )

  return (
    <div
      data-testid="design-canvas"
      className="relative w-full overflow-hidden rounded-md border border-border bg-muted/30"
      style={{ aspectRatio }}
      onPointerDown={handleCanvasPointerDown}
    >
      {visibleElements.map((element) => (
        <DesignElement key={element.id} element={element} />
      ))}
    </div>
  )
}
