import { Suspense, lazy } from 'react'
import { Grid3x3, MousePointer, Move, RotateCw, Maximize2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CanvasErrorBoundary } from '@/components/canvas/CanvasErrorBoundary'
import { CanvasLoader } from '@/components/canvas/CanvasLoader'
import { useSceneStore, useViewportStore } from '@/stores'
import { useLetterboxSize } from '@/hooks/useLetterboxSize'
import { AspectRatioPicker } from './AspectRatioPicker'
import { cn } from '@/lib/utils'

// Code split the heavy 3D canvas component
const Canvas3D = lazy(() => import('@/components/canvas/Canvas3D').then(m => ({ default: m.Canvas3D })))

const GIZMO_ICONS = {
  off: MousePointer,
  translate: Move,
  rotate: RotateCw,
} as const

export function CanvasArea() {
  const showGrid = useSceneStore((s) => s.showGrid)
  const toggleShowGrid = useSceneStore((s) => s.toggleShowGrid)
  const gizmoMode = useSceneStore((s) => s.gizmoMode)
  const cycleGizmoMode = useSceneStore((s) => s.cycleGizmoMode)
  const aspectRatioId = useViewportStore((s) => s.aspectRatioId)

  const GizmoIcon = GIZMO_ICONS[gizmoMode]

  // ResizeObserver measures the letterbox container and returns the largest
  // rectangle that fits at the current aspect ratio — equivalent to object-fit: contain.
  // CSS aspect-ratio alone cannot do this for non-replaced elements (divs).
  const { containerRef, size } = useLetterboxSize(aspectRatioId)

  return (
    // Letterbox container — fills available space, bg shows as the "bars"
    <div
      ref={containerRef}
      className="flex-1 flex items-center justify-center bg-black/70 relative overflow-hidden"
    >
      {/* Viewport — explicit pixel dimensions ensure Canvas3D gets a defined size */}
      {size.width > 0 && (
        <div
          className="relative flex-shrink-0"
          style={{ width: size.width, height: size.height }}
        >
          <CanvasErrorBoundary>
            <Suspense fallback={<CanvasLoader />}>
              <Canvas3D />
            </Suspense>
          </CanvasErrorBoundary>
        </div>
      )}

      {/* Aspect ratio picker — floats at top-center of the letterbox area */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10">
        <AspectRatioPicker />
      </div>

      {/* Canvas Controls Overlay — top-right */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        <Button
          variant="outline"
          size="icon"
          className={cn('h-10 w-10', showGrid && 'bg-primary/20 border-primary')}
          onClick={toggleShowGrid}
          title="Toggle ground grid"
        >
          <Grid3x3 className="h-4.5 w-4.5" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className={cn('h-10 w-10', gizmoMode !== 'off' && 'bg-primary/20 border-primary')}
          onClick={cycleGizmoMode}
          title={`Transform gizmo: ${gizmoMode}`}
        >
          <GizmoIcon className="h-4.5 w-4.5" />
        </Button>
        <Button variant="outline" size="icon" className="h-10 w-10" title="Fit to view">
          <Maximize2 className="h-4.5 w-4.5" />
        </Button>
      </div>
    </div>
  )
}
