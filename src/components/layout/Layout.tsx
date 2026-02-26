import { Toolbar } from './Toolbar'
import { Sidebar } from './Sidebar'
import { CanvasArea } from './CanvasArea'
import { Timeline } from './Timeline'

export function Layout() {
  return (
    <div className="flex h-screen flex-col bg-background text-foreground overflow-hidden">
      {/* Toolbar */}
      <Toolbar />
      
      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Canvas Area */}
        <CanvasArea />
        
        {/* Single Right Sidebar with Accordion */}
        <Sidebar />
      </div>
      
      {/* Timeline */}
      <Timeline />
    </div>
  )
}
