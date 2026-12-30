import { useSyncExternalStore } from 'react'
import {
  getPerformanceMetrics,
  subscribePerformanceMetrics,
} from '../utils/performanceStore'

interface FPSCounterProps {
  active: boolean
}

export function FPSCounter({ active }: FPSCounterProps) {
  const metrics = useSyncExternalStore(
    subscribePerformanceMetrics,
    getPerformanceMetrics,
    getPerformanceMetrics,
  )

  return (
    <span className="fps-readout" aria-live="off" title="Frames per second">
      {!active || metrics === null ? '--' : metrics.fps} <small>FPS</small>
    </span>
  )
}
