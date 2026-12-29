import { Component, type ErrorInfo, type ReactNode } from 'react'

interface SceneErrorBoundaryProps {
  children: ReactNode
  onRetry: () => void
}

interface SceneErrorBoundaryState {
  hasError: boolean
}

export class SceneErrorBoundary extends Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  state: SceneErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('The 3D scene failed to initialize.', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="scene-error" role="status">
          <div className="fallback-orb" />
          <strong>3D preview unavailable</strong>
          <span>Your browser or graphics device could not start WebGL.</span>
          <button type="button" className="scene-retry" onClick={this.props.onRetry}>Retry graphics</button>
        </div>
      )
    }

    return this.props.children
  }
}
