import { Layers, PenTool, Sparkles, Lightbulb, Camera, Film } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSidebarStore, type SidebarView } from '@/stores/sidebarStore'

interface NavItem {
  id: SidebarView
  icon: typeof Layers
  label: string
}

const navItems: NavItem[] = [
  { id: 'surface', icon: Layers, label: 'Surface' },
  { id: 'design', icon: PenTool, label: 'Design' },
  { id: 'rendering', icon: Sparkles, label: 'Render' },
  { id: 'scene', icon: Lightbulb, label: 'Scene' },
  { id: 'camera', icon: Camera, label: 'Camera' },
  { id: 'animation', icon: Film, label: 'Animate' }
]

export function SidebarNavRail() {
  const { activeView, setActiveView } = useSidebarStore()

  return (
    <div className="w-20 bg-muted/30 border-r border-border flex flex-col">
      {navItems.map((item) => {
        const Icon = item.icon
        const isActive = activeView === item.id

        return (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id)}
            className={cn(
              'flex flex-col items-center justify-center py-3 px-2 gap-1 transition-colors',
              isActive
                ? 'bg-card border-r-2 border-primary text-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            )}
          >
            <Icon size={20} />
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        )
      })}
    </div>
  )
}
