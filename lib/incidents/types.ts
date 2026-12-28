export const INCIDENT_STATUSES = ['triage', 'investigating', 'contained', 'closed'] as const
export type IncidentStatus = (typeof INCIDENT_STATUSES)[number]

export const INCIDENT_SEVERITIES = ['critical', 'high', 'medium', 'low'] as const
export type IncidentSeverity = (typeof INCIDENT_SEVERITIES)[number]

export const INCIDENT_ORIGINS = ['public_advisory', 'training_simulation', 'manual'] as const
export type IncidentOrigin = (typeof INCIDENT_ORIGINS)[number]

export const ENTRY_KINDS = ['finding', 'action', 'decision', 'note', 'report'] as const
export type EntryKind = (typeof ENTRY_KINDS)[number]

export type Incident = {
  id: string
  workspaceId: string
  title: string
  summary: string
  severity: IncidentSeverity
  status: IncidentStatus
  origin: IncidentOrigin
  simulation: boolean
  advisoryRef: string | null
  advisoryUrl: string | null
  advisoryPublishedAt: string | null
  createdAt: string
  updatedAt: string
}

export type IncidentEntry = {
  id: string
  incidentId: string
  kind: EntryKind
  body: string
  author: string
  createdAt: string
}

export type IncidentWithCounts = Incident & {
  entryCount: number
  reportCount: number
}

export const STATUS_LABELS: Record<IncidentStatus, string> = {
  triage: 'Triage',
  investigating: 'Investigating',
  contained: 'Contained',
  closed: 'Closed',
}

export const SEVERITY_LABELS: Record<IncidentSeverity, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

export const ORIGIN_LABELS: Record<IncidentOrigin, string> = {
  public_advisory: 'Public advisory',
  training_simulation: 'Synthetic training',
  manual: 'Manual record',
}

export const ENTRY_KIND_LABELS: Record<EntryKind, string> = {
  finding: 'Finding',
  action: 'Action taken',
  decision: 'Decision',
  note: 'Note',
  report: 'Report snapshot',
}

export const MANUAL_ENTRY_KINDS: EntryKind[] = ['finding', 'action', 'decision', 'note']
