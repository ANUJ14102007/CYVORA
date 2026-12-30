import type { Observation } from './securityWindow.ts'
export function stats(rows: Observation[]) {
  const times = rows.map((r) => r.durationMs).sort((a, b) => a - b)
  const count = rows.length
  return {
    count,
    p95: count ? times[Math.ceil(count * 0.95) - 1] : 0,
    errors: count
      ? (100 * rows.filter((r) => r.httpStatus >= 500).length) / count
      : 0,
    success: rows.filter((r) => r.httpStatus >= 200 && r.httpStatus < 300)
      .length,
  }
}
export function compare(
  rows: Observation[],
  n: number,
  factor: number,
  points: number,
) {
  const current = stats(rows.slice(-n)),
    previous = stats(rows.slice(-2 * n, -n))
  const ready = previous.count === n
  const alerts: string[] = []
  if (ready && current.p95 >= Math.max(50, previous.p95 * factor))
    alerts.push(
      'Latency rose above the selected threshold. Check long streaming requests and upstream response times.',
    )
  if (ready && current.errors - previous.errors >= points)
    alerts.push(
      'Server errors increased. Compare recent service changes with the first failed request.',
    )
  return { current, previous, ready, alerts }
}
