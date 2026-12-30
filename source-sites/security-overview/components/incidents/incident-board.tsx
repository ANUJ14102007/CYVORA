import Link from 'next/link'
import { OriginBadge, SeverityBadge } from '@/components/incidents/incident-badges'
import { formatRelative } from '@/lib/format'
import {
  INCIDENT_STATUSES,
  STATUS_LABELS,
  type IncidentStatus,
  type IncidentWithCounts,
} from '@/lib/incidents/types'

const COLUMN_HINT: Record<IncidentStatus, string> = {
  triage: 'New records land here. Decide whether each one is real and who owns it.',
  investigating: 'Facts are being verified, evidence is being added.',
  contained: 'Immediate threat is contained; recovery and reporting continue.',
  closed: 'Closed records stay available for review and reporting.',
}

const COLUMN_DOT: Record<IncidentStatus, string> = {
  triage: 'bg-warning',
  investigating: 'bg-primary',
  contained: 'bg-primary',
  closed: 'bg-muted-foreground/60',
}

function IncidentCard({ incident }: { incident: IncidentWithCounts }) {
  return (
    <Link
      href={`/incidents/${incident.id}`}
      className={`focus-ring block rounded-panel border p-4 transition hover:border-border-strong ${
        incident.simulation
          ? 'border-dashed border-warning/40 bg-warning/[0.04] hover:bg-warning/[0.07]'
          : 'border-border bg-background/35 hover:bg-surface'
      }`}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <SeverityBadge severity={incident.severity} />
        <OriginBadge origin={incident.origin} simulation={incident.simulation} />
      </div>
      <h3 className="mt-2.5 text-sm font-semibold leading-snug text-foreground text-pretty">
        {incident.title}
      </h3>
      {incident.summary ? (
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {incident.summary}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
        <span>Updated {formatRelative(incident.updatedAt)}</span>
        <span aria-hidden="true">·</span>
        <span>
          {incident.entryCount} entr{incident.entryCount === 1 ? 'y' : 'ies'}
        </span>
        {incident.reportCount > 0 ? (
          <>
            <span aria-hidden="true">·</span>
            <span>
              {incident.reportCount} report{incident.reportCount === 1 ? '' : 's'}
            </span>
          </>
        ) : null}
        {incident.advisoryRef ? (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{incident.advisoryRef}</span>
          </>
        ) : null}
      </div>
    </Link>
  )
}

export function IncidentBoard({ incidents }: { incidents: IncidentWithCounts[] }) {
  return (
    <section aria-label="Incident board" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {INCIDENT_STATUSES.map((status) => {
        const columnIncidents = incidents.filter((incident) => incident.status === status)
        return (
          <div key={status} className="glass flex min-h-[220px] flex-col rounded-glass p-3.5">
            <div className="flex items-center justify-between gap-2 px-1.5 pb-3">
              <h2 className="flex items-center gap-2 text-[13px] font-semibold text-foreground">
                <span className={`size-2 rounded-full ${COLUMN_DOT[status]}`} aria-hidden="true" />
                {STATUS_LABELS[status]}
                <span className="font-mono text-[11px] font-medium text-muted-foreground">
                  {columnIncidents.length}
                </span>
              </h2>
            </div>
            <p className="px-1.5 pb-3 text-[11px] leading-relaxed text-muted-foreground">
              {COLUMN_HINT[status]}
            </p>
            <div className="flex flex-1 flex-col gap-3">
              {columnIncidents.length === 0 ? (
                <div className="flex flex-1 items-center justify-center rounded-panel border border-dashed border-border px-4 py-6 text-center text-[11px] leading-relaxed text-muted-foreground">
                  Nothing in {STATUS_LABELS[status].toLowerCase()} right now.
                </div>
              ) : (
                columnIncidents.map((incident) => <IncidentCard key={incident.id} incident={incident} />)
              )}
            </div>
          </div>
        )
      })}
    </section>
  )
}
