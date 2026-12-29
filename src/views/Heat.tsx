import { useState } from 'react'
import type { Observation } from '../utils/securityWindow'
import { stats } from '../utils/pulse'
export default function Heat({ rows }: { rows: Observation[] }) {
  const [selected, set] = useState('')
  const [span, zoom] = useState(60)
  const end = Date.parse(rows.at(-1)!.observedAt)
  const width = span * 1000
  const start = Math.floor(end / width) * width - 7 * width
  const bins = Array.from({ length: 8 }, (_, i) => start + i * width)
  const services = Array.from(new Set(rows.map((r) => r.service)))
  const groups = new Map<string, Observation[]>()
  for (const r of rows) {
    const key =
      r.service + '-' + Math.floor(Date.parse(r.observedAt) / width) * width
    const group = groups.get(key) ?? []
    group.push(r)
    groups.set(key, group)
  }
  const events = groups.get(selected) ?? []
  const current = stats(events)
  const time = (t: number) => new Date(t).toLocaleTimeString()
  return (
    <details>
      <summary>Service heatmap · explore HTTP outcomes</summary>
      <label>
        Time per column
        <select
          value={span}
          onChange={(e) => {
            zoom(+e.target.value)
            set('')
          }}
        >
          {[15, 60, 300, 900].map((n) => (
            <option key={n} value={n}>
              {n < 60
                ? n + ' seconds'
                : n === 60
                  ? '1 minute'
                  : n / 60 + ' minutes'}
            </option>
          ))}
        </select>
      </label>
      <header>
        <small>{time(start)}</small>
        <small>Last event {time(end)}</small>
      </header>
      {services.map((service) => (
        <div className="pr-heat" key={service}>
          <span>{service}</span>
          {bins.map((t) => {
            const key = service + '-' + t,
              items = groups.get(key) ?? []
            const peak = items.reduce((n, r) => Math.max(n, r.httpStatus), 0)
            const label =
              service +
              ' · ' +
              time(t) +
              ' · ' +
              items.length +
              ' requests · highest status ' +
              peak
            return (
              <button
                key={key}
                aria-label={label}
                title={label}
                disabled={!peak}
                aria-pressed={selected === key}
                data-band={Math.floor(peak / 100)}
                onClick={() => set(key)}
              >
                {items.length || '·'}
              </button>
            )
          })}
        </div>
      ))}
      <p>
        Counts per interval · teal 2xx/3xx, amber 4xx, coral 5xx. Color shows
        the highest status. Blank intervals indicate no retained samples.
      </p>
      {events.length ? (
        <div role="status">
          <strong>
            {events[0].service} · {events.length} requests · p95{' '}
            {current.p95.toFixed(1)} ms
          </strong>
          <p>
            {current.success} successful · {current.errors.toFixed(1)}% server
            errors
          </p>
          {events.slice(-5).map((e) => (
            <div key={e.id}>
              {time(Date.parse(e.observedAt))} · HTTP {e.httpStatus} ·{' '}
              {e.durationMs.toFixed(1)} ms
            </div>
          ))}
        </div>
      ) : (
        <small>Select a populated cell for its last five events.</small>
      )}
    </details>
  )
}
