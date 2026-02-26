import { useCallback, useRef } from 'react'
import { Type, ImagePlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCompositorStore, useCardStore } from '@/stores'
import { DEFAULT_ELEMENT_MATERIAL } from '@/constants/elementMaterialPresets'
import { fontSizePtToNormalizedHeight } from '@/lib/elements/coordinateConversion'

/** Accepted image formats */
const ACCEPTED_FORMATS = '.svg,.png,.jpg,.jpeg'
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

export function ElementToolbar() {
  const addElement = useCompositorStore((s) => s.addElement)
  const selectElement = useCompositorStore((s) => s.selectElement)
  const activeFace = useCompositorStore((s) => s.activeFace)
  const orientation = useCardStore((s) => s.orientation)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleAddText = useCallback(() => {
    const defaultPt = 12
    const normalizedHeight = fontSizePtToNormalizedHeight(defaultPt, orientation)

    const id = addElement({
      name: 'New Text',
      type: 'text',
      face: activeFace,
      visible: true,
      locked: false,
      position: { x: 0.3, y: 0.4 },
      size: { width: 0.4, height: normalizedHeight },
      rotation: 0,
      materialPreset: null,
      material: { ...DEFAULT_ELEMENT_MATERIAL },
      textData: {
        content: 'TEXT',
        fontFamily: 'sans-serif',
        fontSize: defaultPt,
        fontWeight: 'normal',
        letterSpacing: 0,
      },
    })
    selectElement(id)
  }, [addElement, selectElement, activeFace, orientation])

  const handleAddImage = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const addImageElement = useCallback(
    (url: string, name: string, aspectRatio: number) => {
      const width = 0.2
      const height = Math.min(width / aspectRatio, 0.3)

      const id = addElement({
        name,
        type: 'logo',
        face: activeFace,
        visible: true,
        locked: false,
        position: { x: 0.3, y: 0.3 },
        size: { width, height },
        rotation: 0,
        materialPreset: null,
        material: { ...DEFAULT_ELEMENT_MATERIAL },
        logoData: { url, aspectRatio },
      })
      selectElement(id)
    },
    [addElement, selectElement, activeFace]
  )

  const loadImageAndAdd = useCallback(
    (url: string, name: string) => {
      const img = new Image()
      img.onload = () => addImageElement(url, name, img.width / img.height)
      img.onerror = () => {
        // Silently skip invalid images
      }
      img.src = url
    },
    [addImageElement]
  )

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      if (file.size > MAX_FILE_SIZE_BYTES) return

      const name = file.name.replace(/\.[^.]+$/, '')

      if (file.type === 'image/svg+xml') {
        const reader = new FileReader()
        reader.onload = () => {
          const svgText = reader.result as string
          if (!svgText) return
          const encoded = encodeURIComponent(svgText)
            .replace(/'/g, '%27')
            .replace(/"/g, '%22')
          loadImageAndAdd(`data:image/svg+xml,${encoded}`, name)
        }
        reader.readAsText(file)
      } else {
        const reader = new FileReader()
        reader.onload = () => {
          const dataUrl = reader.result as string
          if (dataUrl) loadImageAndAdd(dataUrl, name)
        }
        reader.readAsDataURL(file)
      }

      e.target.value = ''
    },
    [loadImageAndAdd]
  )

  return (
    <div>
      <h4 className="mb-2 text-xs font-medium text-muted-foreground">Add Element</h4>
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 text-xs"
          onClick={handleAddText}
        >
          <Type size={14} />
          Text
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 text-xs"
          onClick={handleAddImage}
        >
          <ImagePlus size={14} />
          Image
        </Button>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_FORMATS}
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  )
}
