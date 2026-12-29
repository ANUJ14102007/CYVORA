const targets = [
  { name: 'CYVORA', url: 'https://anuj-goyal-cyvora.vercel.app' },
  { name: 'Portfolio', url: 'https://anujgoyal-blue.vercel.app' },
]
// Fixed owned targets only: never accept user-supplied fetch destinations.
export async function GET() {
  const checks = await Promise.all(targets.map(async target => {
    const started = performance.now()
    try {
      const response = await fetch(target.url, { method: 'HEAD', redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(8000) })
      return { ...target, status: response.status, reachable: response.ok, latencyMs: Math.round(performance.now() - started), checkedAt: new Date().toISOString() }
    } catch {
      return { ...target, status: null, reachable: false, latencyMs: null, checkedAt: new Date().toISOString() }
    }
  }))
  return Response.json({ checks, scope: 'Public website HTTP availability. Not device security or intrusion detection.' }, { headers: { 'Cache-Control': 'public, s-maxage=30, max-age=0' } })
}
