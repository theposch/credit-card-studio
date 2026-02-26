import React from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Props {
  children: React.ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

/**
 * Error boundary for 3D canvas
 * Catches WebGL initialization failures and rendering errors
 */
export class CanvasErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Canvas Error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-background">
          <div className="flex flex-col items-center gap-4 max-w-md text-center p-8">
            {/* Error icon */}
            <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-destructive" />
            </div>
            
            {/* Error title */}
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">3D Canvas Failed to Load</h3>
              <p className="text-sm text-muted-foreground">
                Your browser may not support WebGL, or there was an error initializing the 3D renderer.
              </p>
            </div>
            
            {/* Error details (collapsible) */}
            {this.state.error && (
              <details className="w-full">
                <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground">
                  Technical Details
                </summary>
                <pre className="mt-2 p-2 bg-muted rounded text-xs text-left overflow-auto max-h-32">
                  {this.state.error.message}
                </pre>
              </details>
            )}
            
            {/* Actions */}
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.location.reload()}
              >
                Reload Page
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.open('https://get.webgl.org/', '_blank')}
              >
                Check WebGL Support
              </Button>
            </div>
            
            {/* Help text */}
            <p className="text-xs text-muted-foreground">
              Try updating your browser or graphics drivers. If the issue persists, contact support.
            </p>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
