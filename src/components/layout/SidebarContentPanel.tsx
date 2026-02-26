import { useSidebarStore } from '@/stores/sidebarStore'
import { SurfacePanel } from './panels/SurfacePanel'
import { DesignPanel } from './panels/DesignPanel'
import { RenderingPanel } from './panels/RenderingPanel'
import { ScenePanel } from './panels/ScenePanel'
import { CameraPanel } from './panels/CameraPanel'
import { AnimationPanel } from './panels/AnimationPanel'
import { PresetsPanel } from './panels/PresetsPanel'

export function SidebarContentPanel() {
  const { activeView } = useSidebarStore()

  return (
    <div className="flex-1 overflow-y-auto">
      {activeView === 'surface' && <SurfacePanel />}
      {activeView === 'design' && <DesignPanel />}
      {activeView === 'rendering' && <RenderingPanel />}
      {activeView === 'scene' && <ScenePanel />}
      {activeView === 'camera' && <CameraPanel />}
      {activeView === 'animation' && <AnimationPanel />}
      {activeView === 'presets' && <PresetsPanel />}
    </div>
  )
}
