import { cn } from '@/lib/utils'
import { useCompositorStore } from '@/stores'
import type { ElementFace } from '@/types'

const faces: { id: ElementFace; label: string }[] = [
  { id: 'front', label: 'Front' },
  { id: 'back', label: 'Back' },
]

export function FaceToggle() {
  const activeFace = useCompositorStore((s) => s.activeFace)
  const setActiveFace = useCompositorStore((s) => s.setActiveFace)

  return (
    <div className="flex gap-1 rounded-md bg-muted p-1">
      {faces.map((face) => (
        <button
          key={face.id}
          onClick={() => setActiveFace(face.id)}
          className={cn(
            'flex-1 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors',
            activeFace === face.id
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {face.label}
        </button>
      ))}
    </div>
  )
}
