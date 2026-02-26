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
import { toast } from 'sonner'
import { loadProjectDraft, clearProjectDraft } from '@/lib/storage/projectStorage'
import { loadProjectSnapshot } from '@/lib/project/projectDeserializer'
import { useProjectStore } from '@/stores/projectStore'
import type { ProjectFile } from '@/types/project'

/**
 * On mount, checks IndexedDB for an auto-saved draft.
 * If found, shows a dialog offering to recover or discard.
 */
export function RecoveryDialog() {
  const [draft, setDraft] = useState<{ snapshot: ProjectFile; savedAt: string } | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    loadProjectDraft()
      .then((result) => {
        if (result) {
          setDraft(result)
          setOpen(true)
        }
      })
      .catch((error) => {
        console.error('[RecoveryDialog] Failed to check for draft:', error)
      })
  }, [])

  const handleRecover = () => {
    if (!draft) return

    loadProjectSnapshot(draft.snapshot)

    useProjectStore.getState().setName(draft.snapshot.metadata.name)
    useProjectStore.getState().setCreatedAt(draft.snapshot.metadata.createdAt)
    useProjectStore.getState().markDirty()

    setOpen(false)

    toast.info('Project recovered from auto-save')
  }

  const handleDiscard = () => {
    setOpen(false)
    void clearProjectDraft()
  }

  if (!draft) return null

  const savedDate = new Date(draft.savedAt)
  const timeStr = savedDate.toLocaleTimeString()
  const dateStr = savedDate.toLocaleDateString()

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleDiscard()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Recover Unsaved Project?</DialogTitle>
          <DialogDescription>
            An auto-saved draft of &ldquo;{draft.snapshot.metadata.name}&rdquo; was
            found from {dateStr} at {timeStr}. Would you like to recover it?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={handleDiscard}>
            Discard
          </Button>
          <Button onClick={handleRecover}>
            Recover
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
