import { SidebarNavRail } from './SidebarNavRail'
import { SidebarContentPanel } from './SidebarContentPanel'

export function Sidebar() {
  return (
    <div className="w-[380px] border-l border-border bg-card flex overflow-hidden">
      <SidebarNavRail />
      <SidebarContentPanel />
    </div>
  )
}
