import Incidents from './Incidents'
import { useState } from 'react'
import { useSecurityFeed } from '../hooks/useSecurityFeed'
import { stats } from '../utils/pulse'
import { download } from '../hooks/useWorkspace'
import { useIntel } from '../hooks/useIntel'
import { validCatalog } from '../utils/kev'
const key = 'cyvora.snapshots.1'
type Snapshot = {
  time: string
  source: string
  count: number
  p95: number
  errors: number
  success: number
  advisories: number | null
  lessons: number
}
function load(): Snapshot[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]')
    if (Array.isArray(value))
      return value
        .slice(0, 20)
        .filter(
          (r) =>
            r &&
            Number.isFinite(Date.parse(r.time)) &&
            typeof r.source === 'string' &&
            [r.count, r.p95, r.errors, r.success, r.lessons].every(
              Number.isFinite,
            ) &&
            (r.advisories === null || Number.isFinite(r.advisories)),
        )
  } catch {
    /* no history */
  }
  return []
}
function completed() {
  try {
    const a = JSON.parse(localStorage.getItem('cyvora.academy.v7') || '[]')
    return Array.isArray(a)
      ? new Set(a.filter((n) => Number.isInteger(n) && n >= 0 && n < 54)).size
      : 0
  } catch {
    return 0
  }
}
export default function Reports() {
  const { state, sample, retry } = useSecurityFeed()
  const [attempt, refresh] = useState(0)
  const intel = useIntel('', validCatalog, attempt)
  const [list, put] = useState(load),
    [selected, select] = useState(''),
    [base, against] = useState(''),
    [msg, say] = useState('')
  const current: Snapshot = {
    ...stats(sample?.events ?? []),
    time: sample?.observedAt ?? '',
    source: state,
    advisories: intel.catalog?.entries.length ?? null,
    lessons: completed(),
  }
  const view = list.find((x) => x.time === selected) ?? current
  const old = list.find((x) => x.time === base)
  const fields = [
    ['Requests', 'count'],
    ['2xx responses', 'success'],
    ['Latency p95 (ms)', 'p95'],
    ['Server errors (%)', 'errors'],
    ['CISA records', 'advisories'],
    ['Practice completed', 'lessons'],
  ] as const
  function change(rows: Snapshot[]) {
    try {
      localStorage.setItem(key, JSON.stringify(rows))
      put(rows)
      say('Browser history updated.')
    } catch {
      say('Storage unavailable. Export a file instead.')
    }
  }
  function csv() {
    const rows = [
      ['Observed UTC', ...fields.map((f) => f[0])],
      [
        new Date(view.time).toISOString(),
        ...fields.map(([, k]) => view[k] ?? ''),
      ],
    ]
    download(
      new Blob([rows.map((r) => r.join(',')).join('\r\n')], {
        type: 'text/csv',
      }),
      'CYVORA-report.csv',
    )
  }
  const options = list.map((x) => (
    <option key={x.time} value={x.time}>
      {new Date(x.time).toLocaleString()}
    </option>
  ))
  return (
    <div className="prism report-page">
      <header>
        <strong>CYVORA / REVIEW</strong>
        <small>
          {selected ? 'Saved snapshot' : state} ·{' '}
          {view.time ? new Date(view.time).toLocaleString() : 'Waiting for API'}
        </small>
      </header>
      <Incidents/>
      <h2>Service and learning report</h2>
      <p>
        Includes the last {view.count} retained API events, your device progress
        and the public CISA catalogue count. Advisory totals do not indicate
        incidents. Comparisons use separate request windows.
      </p>
      <div className="pr-controls">
        <label>
          View
          <select value={selected} onChange={(e) => select(e.target.value)}>
            <option value="">Current window</option>
            {options}
          </select>
        </label>
        <label>
          Compare with
          <select value={base} onChange={(e) => against(e.target.value)}>
            <option value="">No comparison</option>
            {options}
          </select>
        </label>
      </div>
      <div className="review-grid">
        {fields.map(([label, k]) => {
          const v = view[k],
            prior = old?.[k]
          const diff =
            typeof v === 'number' && typeof prior === 'number'
              ? v - prior
              : null
          return (
            <article key={k}>
              <small>{label}</small>
              <strong>
                {v === null || (!view.count && ['p95', 'errors'].includes(k))
                  ? '—'
                  : +v.toFixed(2)}
              </strong>
              {diff !== null && (
                <span>
                  {diff > 0 ? '+' : ''}
                  {+diff.toFixed(2)} {k === 'errors' ? 'points' : ''} vs saved
                </span>
              )}
            </article>
          )
        })}
      </div>
      <p>
        {view.errors > 0
          ? 'Review server errors in Live Monitor. Check whether individual routes account for most failures.'
          : view.count
            ? 'No 5xx responses in this sample.'
            : 'Waiting for requests.'}{' '}
        {view.lessons < 54
          ? 'Continue Academy to finish ' + (54 - view.lessons) + ' exercises.'
          : 'All 54 exercises completed.'}
      </p>
      {!selected && (
        <p>
          Intel · {intel.state}{' '}
          {intel.catalog && new Date(intel.catalog.checked).toLocaleString()}
        </p>
      )}
      <button
        onClick={() => {
          retry()
          refresh((x) => x + 1)
        }}
      >
        Refresh feeds
      </button>
      <button
        disabled={!current.time || !!selected || state !== 'Live'}
        onClick={() =>
          change(
            [current, ...list.filter((x) => x.time !== current.time)].slice(
              0,
              20,
            ),
          )
        }
      >
        Save snapshot
      </button>
      <button disabled={!view.time} onClick={csv}>
        Download CSV
      </button>
      <button
        disabled={!view.time}
        onClick={() =>
          download(
            { platform: 'CYVORA', view, comparison: old },
            'CYVORA-report.json',
          )
        }
      >
        Download JSON
      </button>
      <button disabled={!view.time} onClick={() => window.print()}>
        Print / Save PDF
      </button>
      {selected && (
        <button
          onClick={() => {
            change(list.filter((x) => x.time !== selected))
            select('')
            against('')
          }}
        >
          Delete snapshot
        </button>
      )}
      <p role="status">{msg}</p>
      <small>
        Up to 20 snapshots on this browser. Saving a snapshot replaces the
        oldest when full. No raw request bodies or documents are retained.
      </small>
    </div>
  )
}
export function Awareness() {
  const topics = [
    [
      'Deepfakes',
      'A familiar voice or video is insufficient proof of identity. Verify payment changes with an independently sourced callback number and a second approver.',
      'https://www.ftc.gov/business-guidance/blog/2023/03/scammers-use-ai-enhance-their-family-emergency-schemes',
    ],
    [
      'AI and private data',
      'Remove personal and confidential details before sharing excerpts. Treat generated citations as claims to check against primary sources.',
      'https://www.nist.gov/itl/ai-risk-management-framework',
    ],
    [
      'Cloud access',
      'Review inherited access, retire unused accounts, and confirm that shared resources expire. Test that recovery procedures restore only the intended access.',
      'https://www.cisa.gov/secure-our-world',
    ],
    [
      'Identity and passkeys',
      'Prefer origin-bound sign-in. Review recovery methods and keep a backup authenticator. Remove retired devices from active sessions.',
      'https://fidoalliance.org/passkeys/',
    ],
    [
      'Privacy by design',
      'Collect only fields necessary for a stated purpose. Set explicit retention periods and validate deletion from copies and backups.',
      'https://www.nist.gov/privacy-framework',
    ],
    [
      'Post-quantum planning',
      'Maintain a dependency inventory. Check supported standards with vendors and schedule compatibility tests before replacing existing libraries.',
      'https://csrc.nist.gov/projects/post-quantum-cryptography',
    ],
  ]
  return (
    <div className="prism">
      <strong>CYVORA / AWARENESS</strong>
      <h2>Decisions you can verify</h2>
      <div className="review-grid">
        {topics.map(([name, text, url]) => (
          <article key={name}>
            <h3>{name}</h3>
            <p>{text}</p>
            <a href={url} target="_blank" rel="noreferrer">
              Read at {new URL(url).hostname} ↗
            </a>
          </article>
        ))}
      </div>
      <a className="cy-back" href="#/security/academy">
        Practise in Academy
      </a>
    </div>
  )
}
