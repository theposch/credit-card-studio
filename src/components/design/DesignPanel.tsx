import { FaceToggle } from './FaceToggle'
import { ElementToolbar } from './ElementToolbar'
import { DesignCanvas } from './DesignCanvas'
import { ElementSettings } from './ElementSettings'

/**
 * Design Panel
 *
 * Sidebar panel for the DESIGN tab. Composes:
 * - FaceToggle: front/back card face switch
 * - DesignCanvas: 2D card preview with draggable elements
 * - ElementToolbar: add text/image buttons
 * - ElementSettings: property editor for selected element
 */
export function DesignPanel() {
  return (
    <div className="flex flex-col gap-3 p-4">
      <FaceToggle />
      <DesignCanvas />
      <ElementToolbar />
      <ElementSettings />
    </div>
  )
}
