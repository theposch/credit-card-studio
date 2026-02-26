import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { saveBackgroundPreset } from '@/lib/storage/backgroundPresetsDB'
import { useSceneStore } from '@/stores'
import { toast } from 'sonner'
import type { BackgroundPreset } from '@/constants/backgroundPresets'

interface SavePresetDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved?: () => void
}

export function SavePresetDialog({ open, onOpenChange, onSaved }: SavePresetDialogProps) {
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)

  const background = useSceneStore((s) => s.background)

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('Please enter a preset name')
      return
    }

    setSaving(true)

    try {
      // Generate unique ID based on timestamp
      const id = `custom-${Date.now()}`

      const preset: BackgroundPreset = {
        id,
        name: name.trim(),
        category: 'custom',
        background: structuredClone(background),
      }

      await saveBackgroundPreset(preset)
      toast.success(`Saved preset: ${preset.name}`)
      setName('')
      onOpenChange(false)
      onSaved?.()
    } catch (error) {
      console.error('Failed to save preset:', error)
      toast.error('Failed to save preset')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Save Background Preset</DialogTitle>
          <DialogDescription>
            Save your current background settings as a reusable preset.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="preset-name">Preset Name</Label>
            <Input
              id="preset-name"
              placeholder="e.g. Dark Gradient"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSave()
                }
              }}
              autoFocus
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving || !name.trim()}>
            {saving ? 'Saving...' : 'Save Preset'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
