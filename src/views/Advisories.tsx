import { useEffect, useRef, useState } from 'react'
type Item = {
  ghsa_id: string
  summary: string
  severity: string
  updated_at: string
  cve_id: string | null
}
export default function Advisories() {
  const [list, set] = useState<Item[]>([]),
    [message, say] = useState(''),
    [busy, wait] = useState(false),
    [query, search] = useState('')
  const task = useRef<AbortController | null>(null),
    next = useRef(0)
  useEffect(() => () => task.current?.abort(), [])
  async function refresh() {
    if (Date.now() < next.current) {
      say('Wait one minute between checks.')
      return
    }
    next.current = Date.now() + 60000
    wait(true)
    task.current = new AbortController()
    try {
      const response = await fetch(
        'https://api.github.com/advisories?type=reviewed&per_page=20&sort=updated&direction=desc',
        {
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          signal: AbortSignal.any([
            task.current.signal,
            AbortSignal.timeout(10000),
          ]),
        },
      )
      if (!response.ok) throw Error()
      const items = await response.json()
      if (
        !Array.isArray(items) ||
        items.length > 20 ||
        items.some(
          (a) =>
            !/^GHSA-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}$/i.test(a.ghsa_id) ||
            typeof a.summary !== 'string' ||
            typeof a.severity !== 'string' ||
            !Number.isFinite(Date.parse(a.updated_at)) ||
            !(a.cve_id === null || typeof a.cve_id === 'string'),
        )
      )
        throw Error()
      set(items)
      say('Retrieved ' + new Date().toLocaleString())
    } catch {
      say(
        'Source unavailable or rate limited. Previously loaded items are historical.',
      )
    } finally {
      wait(false)
    }
  }
  const rows = list.filter((a) =>
    [a.ghsa_id, a.cve_id, a.summary, a.severity]
      .join(' ')
      .toLowerCase()
      .includes(query.toLowerCase()),
  )
  return (
    <details>
      <summary>GitHub Security Advisories</summary>
      <p>
        Fetch up to 20 recently updated public advisories from GitHub. Search
        stays local.
      </p>
      <button disabled={busy} onClick={refresh}>
        {busy ? 'Loading…' : 'Fetch reviewed advisories'}
      </button>
      <p role="status">{message}</p>
      {!!list.length && (
        <label>
          Filter GitHub results
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {rows.length} matches
        </label>
      )}
      {rows.map((a) => (
        <article key={a.ghsa_id}>
          <small>
            {a.severity} · Updated {new Date(a.updated_at).toLocaleDateString()}
          </small>
          <a
            target="_blank"
            rel="noreferrer"
            href={'https://github.com/advisories/' + a.ghsa_id}
          >
            {a.cve_id || a.ghsa_id} · {a.summary}
          </a>
        </article>
      ))}
    </details>
  )
}
