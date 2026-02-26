import { useMemo } from 'react'
import { useCompositorStore } from '@/stores'
import { ElementMesh } from './ElementMesh'

/**
 * Renders all visible compositor elements as 3D meshes on the card.
 *
 * Subscribes to compositorStore — Zustand+Immer creates new array references
 * on mutations, triggering re-renders automatically.
 */
export function ElementRenderer() {
  const elements = useCompositorStore((state) => state.elements)

  const visibleElements = useMemo(() => elements.filter((el) => el.visible), [elements])

  return (
    <>
      {visibleElements.map((element) => (
        <ElementMesh key={element.id} element={element} />
      ))}
    </>
  )
}
