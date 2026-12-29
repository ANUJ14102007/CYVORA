export function clampFrameDelta(delta: number) {
  return Math.min(delta, 0.05)
}
