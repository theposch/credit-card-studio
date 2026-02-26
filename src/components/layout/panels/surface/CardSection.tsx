import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { useCardStore, useChipStore } from '@/stores'

/**
 * Card Section
 * Card orientation and EMV chip controls
 */
export function CardSection() {
  const { orientation, setOrientation } = useCardStore()
  const { color: chipColor, visible: chipVisible, setColor: setChipColor, toggleVisible: toggleChipVisible } = useChipStore()

  return (
    <div className="space-y-4">
      {/* Orientation */}
      <div>
        <Label className="text-xs text-muted-foreground mb-2 block">
          Orientation
        </Label>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant={orientation === 'horizontal' ? 'default' : 'outline'}
            onClick={() => setOrientation('horizontal')}
            className="text-xs h-9"
          >
            Horizontal
          </Button>
          <Button
            variant={orientation === 'vertical' ? 'default' : 'outline'}
            onClick={() => setOrientation('vertical')}
            className="text-xs h-9"
          >
            Vertical
          </Button>
        </div>
      </div>

      <div className="border-t border-border/50" />

      {/* EMV Chip */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <Label className="text-xs text-muted-foreground">
            EMV Chip
          </Label>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="chip-visible"
              checked={chipVisible}
              onCheckedChange={toggleChipVisible}
            />
            <Label htmlFor="chip-visible" className="text-[10px] cursor-pointer">
              Visible
            </Label>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <Button
            variant={chipColor === 'gold' ? 'default' : 'outline'}
            onClick={() => setChipColor('gold')}
            className="text-xs h-9"
            disabled={!chipVisible}
          >
            Gold
          </Button>
          <Button
            variant={chipColor === 'silver' ? 'default' : 'outline'}
            onClick={() => setChipColor('silver')}
            className="text-xs h-9"
            disabled={!chipVisible}
          >
            Silver
          </Button>
          <Button
            variant={chipColor === 'black' ? 'default' : 'outline'}
            onClick={() => setChipColor('black')}
            className="text-xs h-9"
            disabled={!chipVisible}
          >
            Black
          </Button>
        </div>
      </div>
    </div>
  )
}
