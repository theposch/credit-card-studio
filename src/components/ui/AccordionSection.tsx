import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AccordionSectionProps {
  icon: React.ReactNode
  title: string
  isOpen: boolean
  onToggle: () => void
  children: React.ReactNode
}

/**
 * Reusable accordion section component
 * Used in sidebar panels for collapsible sections
 */
export function AccordionSection({ icon, title, isOpen, onToggle, children }: AccordionSectionProps) {
  return (
    <div className="border-b border-border">
      {/* Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-0 py-3 hover:opacity-80 transition-opacity"
      >
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-medium">{title}</span>
        </div>
        <ChevronDown
          size={16}
          className={cn(
            'transition-transform duration-200',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {/* Content */}
      {isOpen && (
        <div className="pb-4">
          {children}
        </div>
      )}
    </div>
  )
}
