import 'server-only'

import { randomUUID } from 'node:crypto'
import { getAdminClient } from '@/lib/supabase/admin'
import { findAdvisoryByCve, getAdvisoryDataset } from '@/lib/advisories'
import { getScenario } from '@/lib/learning/scenarios'
import { buildIncidentReport, reportFileName, type AdvisoryContext } from './report'
import type {
  EntryKind,
  Incident,
  IncidentEntry,
  IncidentOrigin,
  IncidentSeverity,
  IncidentStatus,
  IncidentWithCounts,
} from './types'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const AUTHOR = 'CYVORA workspace'

export function isUuid(value: string) {
  return UUID_RE.test(value)
}

function normalizeTimestamp(value: string | null): string | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

type IncidentRow = {
  id: string
  workspace_id: string
  title: string
  summary: string
  severity: string
  status: string
  origin: string
  simulation: boolean
  advisory_ref: string | null
  advisory_url: string | null
  advisory_published_at: string | null
  created_at: string
  updated_at: string
}

type EntryRow = {
  id: string
  incident_id: string
  kind: string
  body: string
  author: string
  created_at: string
}

function mapIncident(row: IncidentRow): Incident {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    title: row.title,
    summary: row.summary,
    severity: row.severity as IncidentSeverity,
    status: row.status as IncidentStatus,
    origin: row.origin as IncidentOrigin,
    simulation: Boolean(row.simulation),
    advisoryRef: row.advisory_ref,
    advisoryUrl: row.advisory_url,
    advisoryPublishedAt: normalizeTimestamp(row.advisory_published_at),
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  }
}

function mapEntry(row: EntryRow): IncidentEntry {
  return {
    id: row.id,
    incidentId: row.incident_id,
    kind: row.kind as EntryKind,
    body: row.body,
    author: row.author,
    createdAt: new Date(row.created_at).toISOString(),
  }
}

export async function listIncidents(
  workspaceId: string | null,
): Promise<{ available: boolean; incidents: IncidentWithCounts[] }> {
  const supabase = getAdminClient()
  if (!supabase) return { available: false, incidents: [] }
  if (!workspaceId) return { available: true, incidents: [] }

  try {
    const { data: rows, error } = await supabase
      .from('incidents')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('updated_at', { ascending: false })
    if (error) throw error

    const { data: entryRows, error: entryError } = await supabase
      .from('incident_entries')
      .select('incident_id, kind')
      .eq('workspace_id', workspaceId)
    if (entryError) throw entryError

    const counts = new Map<string, { total: number; reports: number }>()
    for (const entry of entryRows ?? []) {
      const key = entry.incident_id as string
      const current = counts.get(key) ?? { total: 0, reports: 0 }
      current.total += 1
      if (entry.kind === 'report') current.reports += 1
      counts.set(key, current)
    }

    return {
      available: true,
      incidents: (rows ?? []).map((row) => {
        const incident = mapIncident(row as IncidentRow)
        const count = counts.get(incident.id)
        return { ...incident, entryCount: count?.total ?? 0, reportCount: count?.reports ?? 0 }
      }),
    }
  } catch (error) {
    console.error('[cyvora] Could not list incidents', error)
    return { available: false, incidents: [] }
  }
}

export type IncidentDetailResult =
  | { status: 'ok'; detail: { incident: Incident; entries: IncidentEntry[] } }
  | { status: 'not_found' }
  | { status: 'unavailable' }

export async function getIncidentDetail(
  workspaceId: string | null,
  incidentId: string,
): Promise<IncidentDetailResult> {
  const supabase = getAdminClient()
  if (!supabase) return { status: 'unavailable' }
  if (!workspaceId || !isUuid(incidentId)) return { status: 'not_found' }

  try {
    const { data: row, error } = await supabase
      .from('incidents')
      .select('*')
      .eq('id', incidentId)
      .eq('workspace_id', workspaceId)
      .maybeSingle()
    if (error) throw error
    if (!row) return { status: 'not_found' }

    const { data: entryRows, error: entryError } = await supabase
      .from('incident_entries')
      .select('*')
      .eq('incident_id', incidentId)
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: true })
    if (entryError) throw entryError

    return {
      status: 'ok',
      detail: {
        incident: mapIncident(row as IncidentRow),
        entries: (entryRows ?? []).map((entry) => mapEntry(entry as EntryRow)),
      },
    }
  } catch (error) {
    console.error('[cyvora] Could not load incident', error)
    return { status: 'unavailable' }
  }
}

function toAdvisoryContext(advisory: {
  id: string
  title: string
  requiredAction: string
  dueDate: string
  catalogUrl: string
  sourceUrl: string
  ransomware: boolean
}): AdvisoryContext {
  return {
    id: advisory.id,
    title: advisory.title,
    requiredAction: advisory.requiredAction,
    dueDate: advisory.dueDate,
    catalogUrl: advisory.catalogUrl,
    sourceUrl: advisory.sourceUrl,
    ransomware: advisory.ransomware,
  }
}

function advisorySeverity(ransomware: boolean, ageDays: number): IncidentSeverity {
  if (ransomware) return 'high'
  if (ageDays <= 14) return 'high'
  if (ageDays <= 45) return 'medium'
  return 'low'
}

export type CreateIncidentResult =
  | { ok: true; incidentId: string; created: boolean }
  | { ok: false; error: string }

export async function createIncidentFromAdvisory(
  workspaceId: string,
  advisoryId: string,
): Promise<CreateIncidentResult> {
  const supabase = getAdminClient()
  if (!supabase) return { ok: false, error: 'Persistence is not configured for this workspace.' }

  const normalizedId = advisoryId.trim().slice(0, 40).toUpperCase()
  const dataset = await getAdvisoryDataset()
  const advisory = findAdvisoryByCve(dataset, normalizedId)
  if (!advisory) {
    return { ok: false, error: 'That CVE could not be found in the current advisory catalog.' }
  }

  try {
    const { data: existing, error: existingError } = await supabase
      .from('incidents')
      .select('id')
      .eq('workspace_id', workspaceId)
      .eq('advisory_ref', advisory.id)
      .neq('status', 'closed')
      .limit(1)
      .maybeSingle()
    if (existingError) throw existingError

    if (existing?.id) {
      return { ok: true, incidentId: existing.id as string, created: false }
    }

    const now = new Date().toISOString()
    const incidentId = randomUUID()
    const { error: insertError } = await supabase.from('incidents').insert({
      id: incidentId,
      workspace_id: workspaceId,
      title: `${advisory.id}: ${advisory.title}`.slice(0, 180),
      summary: advisory.description.slice(0, 1200),
      severity: advisorySeverity(advisory.ransomware, advisory.ageDays),
      status: 'triage',
      origin: 'public_advisory',
      simulation: false,
      advisory_ref: advisory.id,
      advisory_url: advisory.sourceUrl,
      advisory_published_at: `${advisory.dateAdded}T00:00:00.000Z`,
      created_at: now,
      updated_at: now,
    })
    if (insertError) throw insertError

    const entryBody = [
      'Tracked from the CISA Known Exploited Vulnerabilities catalog.',
      `Required action: ${advisory.requiredAction || 'Apply vendor mitigations.'}`,
      `Federal remediation due date: ${advisory.dueDate || 'not listed'}`,
      `Known ransomware campaign use: ${advisory.ransomware ? 'Known' : 'Not listed'}`,
      `Catalog: ${advisory.catalogUrl}`,
    ].join('\n')

    const { error: entryError } = await supabase.from('incident_entries').insert({
      id: randomUUID(),
      incident_id: incidentId,
      workspace_id: workspaceId,
      kind: 'finding',
      body: entryBody.slice(0, 6000),
      author: AUTHOR,
      created_at: now,
    })
    if (entryError) throw entryError

    return { ok: true, incidentId, created: true }
  } catch (error) {
    console.error('[cyvora] Could not create incident from advisory', error)
    return { ok: false, error: 'The incident could not be saved. Please try again.' }
  }
}

export async function createTrainingIncident(
  workspaceId: string,
  scenarioSlug: string,
): Promise<CreateIncidentResult> {
  const supabase = getAdminClient()
  if (!supabase) return { ok: false, error: 'Persistence is not configured for this workspace.' }

  const scenario = getScenario(scenarioSlug)
  if (!scenario) return { ok: false, error: 'Unknown training scenario.' }

  try {
    const now = new Date().toISOString()
    const incidentId = randomUUID()

    const { error: insertError } = await supabase.from('incidents').insert({
      id: incidentId,
      workspace_id: workspaceId,
      title: `Training: ${scenario.title}`.slice(0, 180),
      summary:
        `Synthetic training incident based on the Learning Lab scenario "${scenario.title}". ` +
        'All details are simulated. Not real telemetry.',
      severity: 'medium',
      status: 'triage',
      origin: 'training_simulation',
      simulation: true,
      advisory_ref: null,
      advisory_url: null,
      advisory_published_at: null,
      created_at: now,
      updated_at: now,
    })
    if (insertError) throw insertError

    const body = [
      `Synthetic exercise created from Learning Lab scenario: ${scenario.title}.`,
      'SIMULATION ONLY — no device, account or network was accessed.',
      '',
      'Learning objectives:',
      ...scenario.objectives.map((objective) => `- ${objective}`),
    ].join('\n')

    const { error: entryError } = await supabase.from('incident_entries').insert({
      id: randomUUID(),
      incident_id: incidentId,
      workspace_id: workspaceId,
      kind: 'finding',
      body: body.slice(0, 6000),
      author: AUTHOR,
      created_at: now,
    })
    if (entryError) throw entryError

    return { ok: true, incidentId, created: true }
  } catch (error) {
    console.error('[cyvora] Could not create training incident', error)
    return { ok: false, error: 'The training record could not be saved. Please try again.' }
  }
}

export async function createManualIncident(
  workspaceId: string,
  input: { title: string; summary: string; severity: IncidentSeverity },
): Promise<CreateIncidentResult> {
  const supabase = getAdminClient()
  if (!supabase) return { ok: false, error: 'Persistence is not configured for this workspace.' }

  try {
    const now = new Date().toISOString()
    const incidentId = randomUUID()
    const { error } = await supabase.from('incidents').insert({
      id: incidentId,
      workspace_id: workspaceId,
      title: input.title,
      summary: input.summary,
      severity: input.severity,
      status: 'triage',
      origin: 'manual',
      simulation: false,
      advisory_ref: null,
      advisory_url: null,
      advisory_published_at: null,
      created_at: now,
      updated_at: now,
    })
    if (error) throw error

    return { ok: true, incidentId, created: true }
  } catch (error) {
    console.error('[cyvora] Could not create manual incident', error)
    return { ok: false, error: 'The incident could not be saved. Please try again.' }
  }
}

export type EntryResult = { ok: true; entry: IncidentEntry } | { ok: false; error: string }

export async function addIncidentEntry(
  workspaceId: string,
  incidentId: string,
  kind: EntryKind,
  body: string,
): Promise<EntryResult> {
  const supabase = getAdminClient()
  if (!supabase) return { ok: false, error: 'Persistence is not configured for this workspace.' }
  if (!isUuid(incidentId)) return { ok: false, error: 'Incident not found.' }

  try {
    const { data: owns, error: ownsError } = await supabase
      .from('incidents')
      .select('id')
      .eq('id', incidentId)
      .eq('workspace_id', workspaceId)
      .maybeSingle()
    if (ownsError) throw ownsError
    if (!owns) return { ok: false, error: 'Incident not found.' }

    const now = new Date().toISOString()
    const { data: inserted, error } = await supabase
      .from('incident_entries')
      .insert({
        id: randomUUID(),
        incident_id: incidentId,
        workspace_id: workspaceId,
        kind,
        body,
        author: AUTHOR,
        created_at: now,
      })
      .select('*')
      .single()
    if (error) throw error

    await supabase
      .from('incidents')
      .update({ updated_at: now })
      .eq('id', incidentId)
      .eq('workspace_id', workspaceId)

    return { ok: true, entry: mapEntry(inserted as EntryRow) }
  } catch (error) {
    console.error('[cyvora] Could not add incident entry', error)
    return { ok: false, error: 'The entry could not be saved. Please try again.' }
  }
}

export type UpdateIncidentResult = { ok: true; message: string } | { ok: false; error: string }

export async function updateIncident(
  workspaceId: string,
  incidentId: string,
  updates: { status?: IncidentStatus; severity?: IncidentSeverity },
): Promise<UpdateIncidentResult> {
  const supabase = getAdminClient()
  if (!supabase) return { ok: false, error: 'Persistence is not configured for this workspace.' }
  if (!isUuid(incidentId)) return { ok: false, error: 'Incident not found.' }

  try {
    const { data: existingRow, error: existingError } = await supabase
      .from('incidents')
      .select('*')
      .eq('id', incidentId)
      .eq('workspace_id', workspaceId)
      .maybeSingle()
    if (existingError) throw existingError
    if (!existingRow) return { ok: false, error: 'Incident not found.' }

    const existing = mapIncident(existingRow as IncidentRow)
    const nextStatus = updates.status ?? existing.status
    const nextSeverity = updates.severity ?? existing.severity

    if (nextStatus === existing.status && nextSeverity === existing.severity) {
      return { ok: true, message: 'No changes to save.' }
    }

    const now = new Date().toISOString()
    const { error } = await supabase
      .from('incidents')
      .update({ status: nextStatus, severity: nextSeverity, updated_at: now })
      .eq('id', incidentId)
      .eq('workspace_id', workspaceId)
    if (error) throw error

    const changeNotes: string[] = []
    if (nextStatus !== existing.status) {
      changeNotes.push(`Status changed from ${existing.status} to ${nextStatus}.`)
    }
    if (nextSeverity !== existing.severity) {
      changeNotes.push(`Severity changed from ${existing.severity} to ${nextSeverity}.`)
    }

    await supabase.from('incident_entries').insert({
      id: randomUUID(),
      incident_id: incidentId,
      workspace_id: workspaceId,
      kind: 'decision',
      body: changeNotes.join(' '),
      author: AUTHOR,
      created_at: now,
    })

    return { ok: true, message: 'Incident updated.' }
  } catch (error) {
    console.error('[cyvora] Could not update incident', error)
    return { ok: false, error: 'The update could not be saved. Please try again.' }
  }
}

export type ReportResult =
  | { ok: true; markdown: string; fileName: string }
  | { ok: false; error: string }

export async function generateIncidentReport(
  workspaceId: string,
  incidentId: string,
): Promise<ReportResult> {
  const supabase = getAdminClient()
  if (!supabase) return { ok: false, error: 'Persistence is not configured for this workspace.' }

  const detailResult = await getIncidentDetail(workspaceId, incidentId)
  if (detailResult.status === 'not_found') return { ok: false, error: 'Incident not found.' }
  if (detailResult.status === 'unavailable') {
    return { ok: false, error: 'Incident could not be loaded right now.' }
  }

  const { incident, entries } = detailResult.detail

  let advisory: AdvisoryContext | null = null
  if (incident.origin === 'public_advisory' && incident.advisoryRef) {
    const dataset = await getAdvisoryDataset()
    const match = findAdvisoryByCve(dataset, incident.advisoryRef)
    advisory = match ? toAdvisoryContext(match) : null
  }

  const markdown = buildIncidentReport(incident, entries, advisory)

  try {
    const now = new Date().toISOString()
    const { error } = await supabase.from('incident_entries').insert({
      id: randomUUID(),
      incident_id: incident.id,
      workspace_id: workspaceId,
      kind: 'report',
      body: markdown,
      author: AUTHOR,
      created_at: now,
    })
    if (error) throw error

    await supabase
      .from('incidents')
      .update({ updated_at: now })
      .eq('id', incident.id)
      .eq('workspace_id', workspaceId)

    return { ok: true, markdown, fileName: reportFileName(incident) }
  } catch (error) {
    console.error('[cyvora] Could not store incident report', error)
    return { ok: false, error: 'The report could not be generated. Please try again.' }
  }
}

export async function getLatestReport(
  workspaceId: string | null,
  incidentId: string,
): Promise<{ incident: Incident; entries: IncidentEntry[]; report: IncidentEntry | null } | null> {
  const result = await getIncidentDetail(workspaceId, incidentId)
  if (result.status !== 'ok') return null
  const reports = result.detail.entries.filter((entry) => entry.kind === 'report')
  return {
    incident: result.detail.incident,
    entries: result.detail.entries,
    report: reports.length > 0 ? reports[reports.length - 1] : null,
  }
}
