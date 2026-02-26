import { useCallback, useRef } from 'react'
import { cn } from '@/lib/utils'
import { useCompositorStore } from '@/stores'
import type { CompositorElement } from '@/types'

type ResizeCorner = 'tl' | 'tr' | 'bl' | 'br'

interface ResizeStart {
  x: number
  y: number
  elX: number
  elY: number
  elW: number
  elH: number
  aspectRatio: number // elW / elH at the start of the resize gesture
}

interface DesignElementProps {
  element: CompositorElement
}

/** Minimum normalized size for either dimension (prevents zero-size elements) */
const MIN_SIZE = 0.02

export function DesignElement({ element }: DesignElementProps) {
  const selectedId = useCompositorStore((s) => s.selectedId)
  const selectElement = useCompositorStore((s) => s.selectElement)
  const updateElement = useCompositorStore((s) => s.updateElement)
  const isSelected = selectedId === element.id

  const isDragging = useRef(false)
  const dragStart = useRef({ x: 0, y: 0, elX: 0, elY: 0 })

  const isResizing = useRef(false)
  const resizeCorner = useRef<ResizeCorner | null>(null)
  const resizeStart = useRef<ResizeStart>({ x: 0, y: 0, elX: 0, elY: 0, elW: 0, elH: 0, aspectRatio: 1 })

  const containerRef = useRef<HTMLDivElement>(null)

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.stopPropagation()
      selectElement(element.id)

      if (element.locked) return

      isDragging.current = true
      dragStart.current = {
        x: e.clientX,
        y: e.clientY,
        elX: element.position.x,
        elY: element.position.y,
      }

      const target = e.currentTarget as HTMLElement
      target.setPointerCapture(e.pointerId)
    },
    [element.id, element.position.x, element.position.y, element.locked, selectElement]
  )

  const handleResizePointerDown = useCallback(
    (corner: ResizeCorner) => (e: React.PointerEvent) => {
      // Prevent the parent drag handler from also firing
      e.stopPropagation()

      if (element.locked) return

      selectElement(element.id)
      isResizing.current = true
      resizeCorner.current = corner
      resizeStart.current = {
        x: e.clientX,
        y: e.clientY,
        elX: element.position.x,
        elY: element.position.y,
        elW: element.size.width,
        elH: element.size.height,
        aspectRatio: element.size.width / element.size.height,
      }

      // Capture on the container so subsequent pointermove/up events reach it
      containerRef.current?.setPointerCapture(e.pointerId)
    },
    [
      element.locked,
      element.id,
      element.position.x,
      element.position.y,
      element.size.width,
      element.size.height,
      selectElement,
    ]
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      const canvas = containerRef.current?.parentElement
      if (!canvas) return

      const rect = canvas.getBoundingClientRect()

      // --- Resize path ---
      if (isResizing.current && resizeCorner.current) {
        const deltaX = (e.clientX - resizeStart.current.x) / rect.width
        const deltaY = (e.clientY - resizeStart.current.y) / rect.height
        const { elX, elY, elW, elH, aspectRatio } = resizeStart.current
        const corner = resizeCorner.current

        let newX = elX
        let newY = elY
        let newW = elW
        let newH = elH

        if (e.shiftKey && aspectRatio > 0) {
          // --- Constrained resize: maintain aspect ratio ---
          // Project the drag delta onto the element's diagonal for the current
          // corner. The diagonal direction tells us how much of the drag should
          // count as "uniform growth". Different corners invert X or Y so that
          // moving away from the fixed edges is always "positive scale".
          const diagSq = elW * elW + elH * elH

          let projDx = deltaX
          let projDy = deltaY
          if (corner === 'tl') { projDx = -deltaX; projDy = -deltaY }
          else if (corner === 'tr') { projDx = deltaX; projDy = -deltaY }
          else if (corner === 'bl') { projDx = -deltaX; projDy = deltaY }
          // br: both positive

          const proj = (projDx * elW + projDy * elH) / diagSq
          const s = Math.max(MIN_SIZE / elW, MIN_SIZE / elH, 1 + proj)

          newW = elW * s
          newH = elH * s

          // Apply canvas boundary — proportional clamp (most restrictive wins)
          if (corner === 'br') {
            const maxS = Math.min((1 - elX) / elW, (1 - elY) / elH)
            const clampedS = Math.min(s, maxS)
            newW = elW * clampedS
            newH = elH * clampedS
            newX = elX
            newY = elY
          } else if (corner === 'tl') {
            const maxS = Math.min(elX + elW, elY + elH) / Math.max(elW, elH)
            const clampedS = Math.min(s, maxS)
            newW = elW * clampedS
            newH = elH * clampedS
            newX = elX + elW - newW
            newY = elY + elH - newH
          } else if (corner === 'tr') {
            const maxS = Math.min((1 - elX) / elW, (elY + elH) / elH)
            const clampedS = Math.min(s, maxS)
            newW = elW * clampedS
            newH = elH * clampedS
            newX = elX
            newY = elY + elH - newH
          } else if (corner === 'bl') {
            const maxS = Math.min((elX + elW) / elW, (1 - elY) / elH)
            const clampedS = Math.min(s, maxS)
            newW = elW * clampedS
            newH = elH * clampedS
            newX = elX + elW - newW
            newY = elY
          }
        } else {
          // --- Free resize (no shift) ---
          if (corner === 'br') {
            // Left + top edges fixed; right + bottom edges move
            newW = Math.min(Math.max(MIN_SIZE, elW + deltaX), 1 - elX)
            newH = Math.min(Math.max(MIN_SIZE, elH + deltaY), 1 - elY)
          } else if (corner === 'bl') {
            // Right edge fixed at elX + elW; top edge fixed
            newX = Math.min(Math.max(0, elX + deltaX), elX + elW - MIN_SIZE)
            newW = elX + elW - newX
            newH = Math.min(Math.max(MIN_SIZE, elH + deltaY), 1 - elY)
          } else if (corner === 'tr') {
            // Left edge fixed; bottom edge fixed at elY + elH
            newW = Math.min(Math.max(MIN_SIZE, elW + deltaX), 1 - elX)
            newY = Math.min(Math.max(0, elY + deltaY), elY + elH - MIN_SIZE)
            newH = elY + elH - newY
          } else if (corner === 'tl') {
            // Right edge fixed at elX + elW; bottom edge fixed at elY + elH
            newX = Math.min(Math.max(0, elX + deltaX), elX + elW - MIN_SIZE)
            newW = elX + elW - newX
            newY = Math.min(Math.max(0, elY + deltaY), elY + elH - MIN_SIZE)
            newH = elY + elH - newY
          }
        }

        updateElement(element.id, {
          position: { x: newX, y: newY },
          size: { width: newW, height: newH },
        })
        return
      }

      // --- Drag / move path ---
      if (!isDragging.current) return

      const deltaX = (e.clientX - dragStart.current.x) / rect.width
      const deltaY = (e.clientY - dragStart.current.y) / rect.height

      const newX = Math.max(0, Math.min(1 - element.size.width, dragStart.current.elX + deltaX))
      const newY = Math.max(0, Math.min(1 - element.size.height, dragStart.current.elY + deltaY))

      updateElement(element.id, {
        position: { x: newX, y: newY },
      })
    },
    [element.id, element.size.width, element.size.height, updateElement]
  )

  const handlePointerUp = useCallback(() => {
    isDragging.current = false
    isResizing.current = false
    resizeCorner.current = null
  }, [])

  return (
    <div
      ref={containerRef}
      data-testid={`design-element-${element.id}`}
      className={cn(
        'absolute cursor-move select-none',
        isSelected && 'ring-2 ring-blue-500 ring-offset-1'
      )}
      style={{
        left: `${element.position.x * 100}%`,
        top: `${element.position.y * 100}%`,
        width: `${element.size.width * 100}%`,
        height: `${element.size.height * 100}%`,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {/* Element content */}
      {element.type === 'text' && element.textData && (
        <div
          className="flex h-full w-full items-center justify-center overflow-hidden text-center"
          style={{
            color: element.material.color,
            fontFamily: element.textData.fontFamily,
            fontWeight: element.textData.fontWeight,
            fontSize: `${Math.max(8, element.textData.fontSize * 0.8)}px`,
            letterSpacing:
              element.textData.letterSpacing > 0
                ? `${element.textData.letterSpacing}em`
                : undefined,
          }}
        >
          {element.textData.content}
        </div>
      )}

      {element.type === 'logo' && element.logoData?.url && (
        <img
          src={element.logoData.url}
          alt={element.name}
          className="h-full w-full object-contain"
          draggable={false}
        />
      )}

      {/* Resize handles (shown when selected) */}
      {isSelected && (
        <>
          <div
            data-testid="resize-handle-tl"
            className="absolute -left-1.5 -top-1.5 h-3 w-3 cursor-nw-resize rounded-full bg-blue-500"
            onPointerDown={handleResizePointerDown('tl')}
          />
          <div
            data-testid="resize-handle-tr"
            className="absolute -right-1.5 -top-1.5 h-3 w-3 cursor-ne-resize rounded-full bg-blue-500"
            onPointerDown={handleResizePointerDown('tr')}
          />
          <div
            data-testid="resize-handle-bl"
            className="absolute -bottom-1.5 -left-1.5 h-3 w-3 cursor-sw-resize rounded-full bg-blue-500"
            onPointerDown={handleResizePointerDown('bl')}
          />
          <div
            data-testid="resize-handle-br"
            className="absolute -bottom-1.5 -right-1.5 h-3 w-3 cursor-se-resize rounded-full bg-blue-500"
            onPointerDown={handleResizePointerDown('br')}
          />
        </>
      )}
    </div>
  )
}
