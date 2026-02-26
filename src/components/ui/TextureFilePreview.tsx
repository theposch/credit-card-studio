import { useState, useEffect } from 'react'
import { ImageIcon } from 'lucide-react'

interface TextureFilePreviewProps {
  file: File
  className?: string
}

/**
 * Displays a thumbnail preview of an image file
 * Creates blob URL and shows image preview
 */
export function TextureFilePreview({ file, className = '' }: TextureFilePreviewProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    // Create blob URL for preview
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)

    // Cleanup on unmount
    return () => {
      URL.revokeObjectURL(url)
    }
  }, [file])

  if (error || !previewUrl) {
    return (
      <div className={`bg-muted rounded flex items-center justify-center ${className}`}>
        <ImageIcon className="h-8 w-8 text-muted-foreground" />
      </div>
    )
  }

  return (
    <img
      src={previewUrl}
      alt={file.name}
      className={`rounded object-cover ${className}`}
      onError={() => setError(true)}
    />
  )
}
