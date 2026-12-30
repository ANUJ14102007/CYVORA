'use client'
import { useEffect, useState } from 'react'
type Check = { name: string; url: string; status: number | null; reachable: boolean; latencyMs: number | null; checkedAt: string }
export default function MonitoringPage() {
  const [checks, setChecks] = useState<Check[]>([])
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    let disposed = false
    let running = false
    const controller = new AbortController()
    async function refresh() {
      if (running || document.hidden) return
      running = true; setBusy(true)
      try {
        const response = await fetch('/api/monitoring', { signal: controller.signal })
        if (!response.ok) throw new Error('unavailable')
        const data = await response.json()
        if (!disposed) { setChecks(data.checks); setError(false) }
      } catch { if (!disposed) setError(true) }
      finally { running = false; if (!disposed) setBusy(false) }
    }
    void refresh()
    const timer = setInterval(refresh, 60000)
    document.addEventListener('visibilitychange', refresh)
    return () => { disposed = true; controller.abort(); clearInterval(timer); document.removeEventListener('visibilitychange', refresh) }
  }, [])
  return <div className="mx-auto max-w-5xl space-y-8 p-4 sm:p-8">
    <header><p className="text-eyebrow">Defense operations / availability</p><h1 className="mt-3 font-serif text-4xl font-semibold">Live website monitoring</h1><p className="mt-4 max-w-2xl text-muted-foreground">Real HTTP checks for your two public websites. Refreshes every minute while this page is visible; results may be cached for 30 seconds. This is not continuous uptime history or endpoint threat detection.</p></header>
    <p role="status" className="text-sm text-primary">{error ? 'Check service unavailable. Previous results may be stale.' : busy ? 'Checking websites…' : 'Latest observations'}</p>
    <div className="grid gap-5 md:grid-cols-2">{checks.map(check => <article key={check.name} className="glass glass-hover rounded-glass p-7">
      <p className="text-eyebrow">HTTPS / public endpoint</p><h2 className="mt-3 text-2xl font-semibold">{check.name}</h2>
      <p className={`mt-5 text-xl ${check.reachable ? 'text-primary' : 'text-warning'}`}>{check.reachable ? 'Responding' : 'Needs attention'}</p>
      <dl className="mt-6 grid grid-cols-2 gap-4 text-sm"><div><dt className="text-muted-foreground">HTTP status</dt><dd>{check.status ?? 'No response'}</dd></div><div><dt className="text-muted-foreground">Response time</dt><dd>{check.latencyMs === null ? 'Unavailable' : `${check.latencyMs} ms`}</dd></div></dl>
      <p className="mt-5 text-xs text-muted-foreground">Observed {new Date(check.checkedAt).toLocaleString()}</p><a className="mt-5 inline-block text-primary underline" href={check.url} target="_blank" rel="noopener noreferrer">Open website ↗</a>
    </article>)}</div>
    <aside className="glass-inset rounded-panel p-6"><h2 className="font-semibold">Device monitoring requires a connected sensor</h2><p className="mt-2 text-sm text-muted-foreground">To monitor your own computers or security events, connect an authorized telemetry source such as Wazuh or an existing SIEM. No device, mailbox or private network is currently being monitored.</p></aside>
  </div>
}
