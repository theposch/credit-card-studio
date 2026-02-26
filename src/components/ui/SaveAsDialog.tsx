import { useState, useEffect } from 'react'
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

interface SaveAsDialogProps {
  open: boolean
  defaultName: string
  onSave: (name: string) => void
  onCancel: () => void
}

/**
 * Dialog for naming a project before saving.
 * Replaces window.prompt with a proper themed dialog.
 */
export function SaveAsDialog({
  open,
  defaultName,
  onSave,
  onCancel,
}: SaveAsDialogProps) {
  const [name, setName] = useState(defaultName)

  useEffect(() => {
    if (open) {
      setName(defaultName)
    }
  }, [open, defaultName])

  const handleSave = () => {
    const trimmed = name.trim()
    if (trimmed === '') return
    onSave(trimmed)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSave()
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Save Project As</DialogTitle>
          <DialogDescription>
            Enter a name for your project file.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Label htmlFor="project-name" className="mb-2 block">
            Project name
          </Label>
          <Input
            id="project-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
          />
        </div>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
