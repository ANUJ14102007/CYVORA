import { useEffect, useRef, useState } from 'react'
import { studioBase, hosted } from '../utils/studioApi'
import type { Observation } from '../utils/securityWindow'
type Reading = {
  rss: number
  heapUsed: number
  connections: number
  database: string
  observedAt: string
}
export function Runtime({
  live,
  latency,
}: {
  live: boolean
  latency?: number
}) {
  const [sample, set] = useState<Reading>()
  useEffect(() => {
    if (!live) return
    const stop = new AbortController()
    async function read() {
      if (document.hidden) return
      try {
        const r = await fetch(studioBase + '/runtime', {
          signal: AbortSignal.any([stop.signal, AbortSignal.timeout(4500)]),
          cache: 'no-store',
        })
        const s = await r.json()
        if (
          !r.ok ||
          ![s.rss, s.heapUsed, s.connections, Date.parse(s.observedAt)].every(
            Number.isFinite,
          ) ||
          !['Connected', 'Not opened', 'Unavailable'].includes(s.database)
        )
          throw Error()
        if (!stop.signal.aborted) set(s)
      } catch {
        if (!stop.signal.aborted) set(undefined)
      }
    }
    void read()
    const id = setInterval(read, 15000)
    return () => {
      stop.abort()
      clearInterval(id)
    }
  }, [live])
  return (
    <details className="prism" open>
      <summary>
        API process ·{' '}
        {live && sample
          ? 'observed ' + new Date(sample.observedAt).toLocaleTimeString()
          : 'metrics unavailable'}
      </summary>
      {live && sample && (
        <>
          <div className="pr-controls">
            {[
              ['Resident memory', (sample.rss / 1048576).toFixed(1) + ' MiB'],
              ['JS heap', (sample.heapUsed / 1048576).toFixed(1) + ' MiB'],
              ...(hosted?[]:[['Event streams',sample.connections],
              ['Profile DB',sample.database]]),
              [
                'Health round trip',
                latency === undefined ? '—' : latency.toFixed(1) + ' ms',
              ],
            ].map(([k, v]) => (
              <div key={k}>
                <small>{k}</small>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
          <small>
            Sampled every 15 seconds. Only the CYVORA server process is
            measured. {hosted?'Hosted function memory can vary between instances.':'Database status uses a local read probe.'}
          </small>
        </>
      )}
    </details>
  )
}
export function Alerts({
  events,
  live,
}: {
  events: Observation[]
  live: boolean
}) {
  const [on, enable] = useState(false),
    [quiet, mute] = useState(false),
    [msg, say] = useState('')
  const seen = useRef(''),
    last = useRef(0)
  const id = events.at(-1)?.id ?? ''
  useEffect(() => {
    if (!live || !on || !id || seen.current === id) return
    seen.current = id
    const latest = events.at(-1)!
    const hour = new Date().getHours()
    if (
      latest.httpStatus < 500 ||
      (quiet && (hour >= 22 || hour < 7)) ||
      Date.now() - last.current < 60000
    )
      return
    try {
      new Notification('CYVORA · API error', {
        body: latest.service + ' returned HTTP ' + latest.httpStatus,
        tag: 'cyvora-api',
      })
      last.current = Date.now()
    } catch {
      queueMicrotask(() => {
        say('Browser delivery unavailable. Check the in-app notices.')
        enable(false)
      })
    }
  }, [events, id, live, on, quiet])
  async function toggle() {
    if (on) {
      enable(false)
      say('Browser alerts off.')
      return
    }
    try {
      if (
        !('Notification' in window) ||
        (await Notification.requestPermission()) !== 'granted'
      )
        throw Error()
      seen.current = id
      enable(true)
      say(
        'Browser alerts active while this live monitor is connected. At most once per minute.',
      )
    } catch {
      say('Notification permission unavailable. In-app notices still work.')
    }
  }
  return (
    <div>
      <button className="cy-back" aria-pressed={on} onClick={toggle}>
        {on ? 'Disable' : 'Enable'} browser 5xx alerts
      </button>
      <label>
        <input
          type="checkbox"
          checked={quiet}
          onChange={(e) => mute(e.target.checked)}
        />{' '}
        Quiet hours · 22:00–07:00 local
      </label>
      <small role="status">{msg}</small>
    </div>
  )
}
