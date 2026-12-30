// Unified incident workflow adapted from source-sites/security-overview.
export const statuses = ['triage', 'investigating', 'contained', 'closed'] as const
export const severities = ['low', 'medium', 'high', 'critical'] as const
export const origins = ['manual', 'public_advisory', 'training_simulation'] as const
export const kinds = ['finding', 'action', 'decision', 'note', 'status', 'report'] as const
export type Incident = {
  id: string; title: string; summary: string
  severity: typeof severities[number]; status: typeof statuses[number]
  origin: typeof origins[number]; advisoryUrl: string
  createdAt: string; updatedAt: string
  entries: {id: string; kind: typeof kinds[number]; body: string; createdAt: string}[]
}
const validDate = (v: unknown): v is string => typeof v === 'string' && Number.isFinite(Date.parse(v))
const text = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max
export function decodeIncidents(value: unknown): Incident[] {
  if (!Array.isArray(value) || value.length > 100) throw Error('Expected at most 100 incident records.')
  const ids = new Set<string>()
  return value.map((r: Incident) => {
    if (!r || !text(r.id, 64) || !r.id || ids.has(r.id) || !text(r.title, 160) || !r.title.trim() ||
        !text(r.summary, 6000) || !statuses.includes(r.status) || !severities.includes(r.severity) ||
        !origins.includes(r.origin) || !text(r.advisoryUrl, 2048) ||
        (r.advisoryUrl && !/^https:\/\//i.test(r.advisoryUrl)) ||
        !validDate(r.createdAt) || !validDate(r.updatedAt) || !Array.isArray(r.entries) || r.entries.length > 200)
      throw Error('Invalid incident record. Existing records were preserved.')
    ids.add(r.id)
    const entryIds = new Set<string>()
    const entries = r.entries.map(e => {
      if (!e || !text(e.id, 64) || !e.id || entryIds.has(e.id) || !kinds.includes(e.kind) || !text(e.body, 12000) || !validDate(e.createdAt))
        throw Error('Invalid incident history.')
      entryIds.add(e.id)
      return {id:e.id, kind:e.kind, body:e.body, createdAt:e.createdAt}
    })
    return {id:r.id, title:r.title, summary:r.summary, severity:r.severity, status:r.status,
      origin:r.origin, advisoryUrl:r.advisoryUrl, createdAt:r.createdAt, updatedAt:r.updatedAt, entries}
  })
}
export function addEntry(record: Incident, kind: typeof kinds[number], body: string): Incident {
  if (!body.trim()) throw Error('Enter a history note.')
  if (record.entries.length >= 200) throw Error('History limit reached. Export this record.')
  const now = new Date().toISOString()
  return decodeIncidents([{...record, updatedAt:now, entries:[...record.entries,
    {id:crypto.randomUUID(), kind, body:body.trim(), createdAt:now}]}])[0]
}
export function incidentReport(r: Incident) {
  return ['CYVORA — Incident review', r.title, 'Origin: '+r.origin, 'Severity: '+r.severity,
    'Status: '+r.status, 'Created: '+r.createdAt, 'Updated: '+r.updatedAt,
    r.origin === 'training_simulation' ? 'SIMULATED: training record, not an observed attack.' : 'User-maintained record; not independently verified telemetry.',
    r.advisoryUrl ? 'Reference: '+r.advisoryUrl : '', '', r.summary, '', 'History',
    ...r.entries.map(e => `${e.createdAt} | ${e.kind}\n${e.body}`)].join('\n')
}
export function mergeIncidents(local: Incident[], incoming: Incident[]) {
  const map = new Map(local.map(r => [r.id,r]))
  let conflicts=0
  for (const r of decodeIncidents(incoming)) {
    if (!map.has(r.id)) map.set(r.id,r)
    else if (JSON.stringify(map.get(r.id)) !== JSON.stringify(r)) conflicts++
  }
  const records = decodeIncidents([...map.values()])
  return {records, conflicts}
}
