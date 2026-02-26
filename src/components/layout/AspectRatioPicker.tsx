import { Fragment } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useViewportStore } from '@/stores'
import { PRESET_GROUPS } from '@/constants/aspectRatios'
import { getPresetById } from '@/lib/viewport/aspectRatioUtils'

export function AspectRatioPicker() {
  const aspectRatioId = useViewportStore((s) => s.aspectRatioId)
  const setAspectRatio = useViewportStore((s) => s.setAspectRatio)

  const activePreset = getPresetById(aspectRatioId)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 px-3 text-xs font-medium"
        >
          {activePreset.label}
          <ChevronDown className="h-3 w-3 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="w-56 max-h-80 overflow-y-auto">
        {PRESET_GROUPS.map((group, i) => (
          <Fragment key={group.label}>
            {i > 0 && <DropdownMenuSeparator />}
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              {group.label}
            </DropdownMenuLabel>
            {group.presets.map((id) => {
              const preset = getPresetById(id)
              return (
                <DropdownMenuItem
                  key={id}
                  onClick={() => setAspectRatio(id)}
                  className="flex items-center justify-between"
                >
                  {preset.label}
                  {id === aspectRatioId && <Check className="h-3.5 w-3.5" />}
                </DropdownMenuItem>
              )
            })}
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
