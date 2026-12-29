import {hosted} from '../utils/studioApi'
import Heat from './Heat'
import { useState } from 'react'
import { Activity, Download, Printer } from 'lucide-react'
import { compare, stats } from '../utils/pulse'
import type { Observation } from '../utils/securityWindow'
import { useSecurityFeed } from '../hooks/useSecurityFeed'
export function Cortex() {
  const { state, sample, retry } = useSecurityFeed()
  return (
    <>
      <Pulse rows={sample?.events ?? []} status={state} />
      <button className="cy-back" onClick={retry}>
        Reconnect
      </button>{' '}
      <a className="cy-back" href="#/security/operations">
        Open live monitor
      </a>
    </>
  )
}
export function Pulse({
  rows,
  status,
}: {
  rows: Observation[]
  status: string
}) {
  const [logScale, scale] = useState(false)
  const [size, setSize] = useState(10),
    [factor, setFactor] = useState(2),
    [points, setPoints] = useState(10),
    [service, setService] = useState('all'),
    [dismiss, setDismiss] = useState('')
  const data = rows.filter((r) => service === 'all' || service === r.service)
  const { current, previous, ready, alerts } = compare(
    data,
    size,
    factor,
    points,
  )
  const windowRows = data.slice(-2 * size)
  const max = Math.max(0, ...windowRows.map((x) => x.durationMs))
  const key = [
    service,
    size,
    factor,
    points,
    alerts.join(),
    data.at(-1)?.id.split(':')[0],
  ].join('/')
  const services = [...new Set(rows.map((r) => r.service))]
  function save() {
    const url = URL.createObjectURL(
      new Blob(
        [
          JSON.stringify(
            {
              product: 'CYVORA Cortex',
              status,
              service,
              size,
              factor,
              points,
              current,
              previous,
              ready,
              alerts,
              observations: windowRows,
            },
            null,
            2,
          ),
        ],
        { type: 'application/json' },
      ),
    )
    const a = document.createElement('a')
    a.download = 'cyvora-cortex.json'
    a.href = url
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <div className="prism">
      <header>
        <strong>
          <Activity size={18} /> CORTEX · {status.toUpperCase()}
        </strong>
        <span>{hosted?'Session probes':'Local API'} / {data.length} requests</span>
      </header>
      <h2>Response time</h2>
      <div className="pr-controls">
        <label>
          Service
          <select value={service} onChange={(e) => setService(e.target.value)}>
            {[...new Set(['all', ...services, service])].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Requests per window
          <select value={size} onChange={(e) => setSize(+e.target.value)}>
            {[5, 10, 20, 50, 100].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Latency multiplier
          <select value={factor} onChange={(e) => setFactor(+e.target.value)}>
            {[1.5, 2, 3, 5].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          5xx increase (points)
          <select value={points} onChange={(e) => setPoints(+e.target.value)}>
            {[5, 10, 20, 30].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      {current.count ? (
        <>
          <header>
            <h3>{current.p95.toFixed(1)} ms · p95</h3>
            <span>
              {current.success}/{current.count} successful ·{' '}
              {current.errors.toFixed(1)}% 5xx
            </span>
          </header>
          <label style={{ display: 'block' }}>
            <input
              type="checkbox"
              style={{ minHeight: 0 }}
              checked={logScale}
              onChange={(e) => scale(e.target.checked)}
            />{' '}
            Log scale · reveal short requests
          </label>
          <div
            className="pr-bars"
            role="img"
            aria-label="Request duration in time order. Exact values in request details."
          >
            {windowRows.map((r, i) => (
              <i
                key={r.id}
                title={r.service + ' · ' + r.durationMs.toFixed(1) + ' ms'}
                style={{
                  height:
                    Math.max(
                      2,
                      100 *
                        (logScale
                          ? Math.log1p(r.durationMs) / (Math.log1p(max) || 1)
                          : r.durationMs / (max || 1)),
                    ) + '%',
                  opacity: i < windowRows.length - size ? 0.45 : 1,
                  background: r.httpStatus >= 500 ? '#ff978c' : undefined,
                }}
              />
            ))}
          </div>
          <header>
            <small>
              {new Date(windowRows[0].observedAt).toLocaleTimeString()}
            </small>
            <small>Peak {max.toFixed(1)} ms</small>
            <small>
              {new Date(windowRows.at(-1)!.observedAt).toLocaleTimeString()}
            </small>
          </header>
          {ready ? (
            <p>
              Previous {size} requests · {previous.p95.toFixed(1)} ms p95 ·{' '}
              {previous.errors.toFixed(1)}% 5xx
            </p>
          ) : (
            <p>
              Collecting baseline · {2 * size - data.length} more requests
              needed.
            </p>
          )}
          {ready && (
            <div role="status">
              {alerts.length ? (
                dismiss === key ? (
                  <button onClick={() => setDismiss('')}>
                    Restore dismissed warning
                  </button>
                ) : (
                  <>
                    {alerts.map((a) => (
                      <p key={a}>{a}</p>
                    ))}
                    <button onClick={() => setDismiss(key)}>
                      Mark as expected for this session
                    </button>
                  </>
                )
              ) : (
                <p>No threshold crossed.</p>
              )}
            </div>
          )}
          <p>
            Comparing adjacent request groups. Latency alerts have a 50 ms
            floor. Streaming time and health checks can affect results. A change
            alone does not establish an incident.
          </p>
          <details>
            <summary>Request details · {windowRows.length}</summary>
            {windowRows.map((r) => (
              <p key={r.id}>
                {r.observedAt} · {r.service} · HTTP {r.httpStatus} ·{' '}
                {r.durationMs.toFixed(2)} ms · #{r.id.split(':')[1]}
              </p>
            ))}
          </details>
          <div className="pr-controls">
            {services.map((s) => {
              const v = stats(rows.filter((r) => r.service === s))
              return (
                <button key={s} onClick={() => setService(s)}>
                  {s} · {v.count} requests · {v.errors.toFixed(1)}% 5xx
                </button>
              )
            })}
          </div>
          <Heat rows={data} />
          <button onClick={save}>
            <Download size={15} /> Export comparison
          </button>{' '}
          <button onClick={() => window.print()}>
            <Printer size={15} /> Print / PDF
          </button>
        </>
      ) : (
        <p>
          Waiting for matching API observations. Service buttons use the full
          retained window.
        </p>
      )}
    </div>
  )
}
