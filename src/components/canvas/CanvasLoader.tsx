/**
 * Loading state for 3D canvas
 * Shown while Three.js and R3F are being loaded
 */
export function CanvasLoader() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        {/* Animated spinner */}
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 border-4 border-muted rounded-full" />
          <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
        
        {/* Loading text */}
        <div className="text-sm text-muted-foreground font-medium">
          Loading 3D Canvas...
        </div>
        
        {/* Hint text */}
        <div className="text-xs text-muted-foreground/60 max-w-xs text-center">
          This may take a moment on the first load
        </div>
      </div>
    </div>
  )
}
