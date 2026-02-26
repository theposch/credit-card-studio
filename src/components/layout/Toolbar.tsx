import { useCallback, useState } from 'react'
import { ExportDialog } from '@/components/ui/ExportDialog'
import { 
  File, 
  FolderOpen, 
  Save, 
  Download,
  Camera,
  RotateCcw,
  FileText,
  Keyboard,
  Clapperboard,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { UnsavedChangesDialog } from '@/components/ui/UnsavedChangesDialog'
import { SaveAsDialog } from '@/components/ui/SaveAsDialog'
import { useProjectStore } from '@/stores/projectStore'
import { useCameraStore } from '@/stores/cameraStore'
import { useSidebarStore } from '@/stores/sidebarStore'
import {
  saveProject,
  saveProjectAs,
  openProject,
  newProject,
} from '@/lib/project/projectActions'
import { useProjectShortcuts } from '@/hooks/useProjectShortcuts'
import { useProjectDirtyTracking } from '@/hooks/useProjectDirtyTracking'
import { useViewShortcuts } from '@/hooks/useViewShortcuts'
import { useAnimationShortcuts } from '@/hooks/useAnimationShortcuts'

function PresetToggle() {
  const activeView = useSidebarStore((s) => s.activeView)
  const previousView = useSidebarStore((s) => s.previousView)
  const setActiveView = useSidebarStore((s) => s.setActiveView)
  const isActive = activeView === 'presets'

  return (
    <Button
      variant="ghost"
      size="sm"
      aria-pressed={isActive}
      className={cn(
        'gap-1.5',
        isActive && 'bg-primary/10 text-primary hover:bg-primary/15'
      )}
      onClick={() => {
        if (isActive) {
          const target = previousView === 'presets' ? 'animation' : previousView
          setActiveView(target)
        } else {
          setActiveView('presets')
        }
      }}
    >
      <Clapperboard className="h-4 w-4" />
      Preset
    </Button>
  )
}

type PendingAction = 'new' | 'open' | null

export function Toolbar() {
  const { name, isDirty } = useProjectStore()
  const [pendingAction, setPendingAction] = useState<PendingAction>(null)
  const [saveAsOpen, setSaveAsOpen] = useState(false)
  const [saveAsPendingAction, setSaveAsPendingAction] = useState<PendingAction>(null)
  const [exportDialogOpen, setExportDialogOpen] = useState(false)

  const handleSaveAs = useCallback(() => {
    setSaveAsOpen(true)
  }, [])

  useProjectDirtyTracking()
  useViewShortcuts()
  useAnimationShortcuts()
  useProjectShortcuts({
    onUnsavedConflict: setPendingAction,
    onSaveAsNeeded: handleSaveAs,
  })

  const handleNew = useCallback(() => {
    if (isDirty) {
      setPendingAction('new')
    } else {
      newProject()
    }
  }, [isDirty])

  const handleOpen = useCallback(async () => {
    if (isDirty) {
      setPendingAction('open')
    } else {
      await openProject()
    }
  }, [isDirty])

  const handleSave = useCallback(async () => {
    const result = await saveProject()
    if (result === 'needs-name') {
      setSaveAsOpen(true)
    }
  }, [])

  const handleSaveAsConfirm = useCallback(async (newName: string) => {
    setSaveAsOpen(false)
    await saveProjectAs(newName)
    const action = saveAsPendingAction
    setSaveAsPendingAction(null)
    if (action === 'new') {
      newProject()
    } else if (action === 'open') {
      await openProject()
    }
  }, [saveAsPendingAction])

  const handleSaveAsCancel = useCallback(() => {
    setSaveAsOpen(false)
    setSaveAsPendingAction(null)
  }, [])

  const handleDialogDiscard = useCallback(async () => {
    const action = pendingAction
    setPendingAction(null)
    if (action === 'new') {
      newProject()
    } else if (action === 'open') {
      await openProject()
    }
  }, [pendingAction])

  const handleDialogSave = useCallback(async () => {
    const action = pendingAction
    setPendingAction(null)
    const saved = await saveProject()
    if (saved === 'needs-name') {
      setSaveAsPendingAction(action)
      setSaveAsOpen(true)
    } else if (saved) {
      if (action === 'new') {
        newProject()
      } else if (action === 'open') {
        await openProject()
      }
    }
  }, [pendingAction])

  const handleDialogCancel = useCallback(() => {
    setPendingAction(null)
  }, [])

  return (
    <>
      <div className="flex h-12 items-center justify-between border-b border-border bg-card px-4">
        {/* Left Section - Menus */}
        <div className="flex items-center gap-1">
          {/* File Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                File
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onClick={handleNew}>
                <File className="mr-2 h-4 w-4" />
                <span>New Project</span>
                <span className="ml-auto text-xs text-muted-foreground">⌘N</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleOpen}>
                <FolderOpen className="mr-2 h-4 w-4" />
                <span>Open Project...</span>
                <span className="ml-auto text-xs text-muted-foreground">⌘O</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSave}>
                <Save className="mr-2 h-4 w-4" />
                <span>Save Project</span>
                <span className="ml-auto text-xs text-muted-foreground">⌘S</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleSaveAs}>
                <span>Save Project As...</span>
                <span className="ml-auto text-xs text-muted-foreground">⌘⇧S</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* View Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                View
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onClick={() => useCameraStore.getState().applyPreset('front')}>
                <Camera className="mr-2 h-4 w-4" />
                <span>Front View</span>
                <span className="ml-auto text-xs text-muted-foreground">1</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => useCameraStore.getState().applyPreset('back')}>
                <Camera className="mr-2 h-4 w-4" />
                <span>Back View</span>
                <span className="ml-auto text-xs text-muted-foreground">2</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => useCameraStore.getState().applyPreset('angle')}>
                <Camera className="mr-2 h-4 w-4" />
                <span>Angle View</span>
                <span className="ml-auto text-xs text-muted-foreground">3</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => useCameraStore.getState().applyPreset('top')}>
                <Camera className="mr-2 h-4 w-4" />
                <span>Top View</span>
                <span className="ml-auto text-xs text-muted-foreground">4</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => useCameraStore.getState().reset()}>
                <RotateCcw className="mr-2 h-4 w-4" />
                <span>Reset View</span>
                <span className="ml-auto text-xs text-muted-foreground">0</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Help Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                Help
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem>
                <FileText className="mr-2 h-4 w-4" />
                <span>Documentation</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Keyboard className="mr-2 h-4 w-4" />
                <span>Keyboard Shortcuts</span>
                <span className="ml-auto text-xs text-muted-foreground">?</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <span>About</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="w-px h-6 bg-border mx-2" />
          
          {/* Export Button (Prominent) */}
          <Button size="sm" onClick={() => setExportDialogOpen(true)}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
        
        {/* Center Section - Project Name + Dirty Indicator */}
        <div className="text-sm font-medium text-muted-foreground">
          {name}
          {isDirty && (
            <span className="ml-1 text-primary" title="Unsaved changes">
              *
            </span>
          )}
        </div>
        
        {/* Right Section - Preset toggle (Rotato-style) */}
        <PresetToggle />
      </div>

      <UnsavedChangesDialog
        open={pendingAction !== null}
        onDiscard={handleDialogDiscard}
        onSave={handleDialogSave}
        onCancel={handleDialogCancel}
      />

      <SaveAsDialog
        open={saveAsOpen}
        defaultName={name}
        onSave={handleSaveAsConfirm}
        onCancel={handleSaveAsCancel}
      />

      <ExportDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
      />
    </>
  )
}
