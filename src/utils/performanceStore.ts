import type { PerformanceMetrics } from '../types'

let snapshot: PerformanceMetrics | null = null
const listeners = new Set<() => void>()

export function publishPerformanceMetrics(metrics: PerformanceMetrics) {
  snapshot = metrics
  listeners.forEach((listener) => listener())
}

export function subscribePerformanceMetrics(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getPerformanceMetrics() {
  return snapshot
}
