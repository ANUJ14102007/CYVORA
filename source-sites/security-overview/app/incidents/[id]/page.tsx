import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  OriginBadge,
  SeverityBadge,
  StatusBadge,
} from '@/components/incidents/incident-badges'
import {
  AddEntryForm,
  GenerateReportButton,
  IncidentStatusForm,
} from '@/components/incidents/incident-forms'
import { Badge, type BadgeTone } from '@/components/ui/badge'
import { buttonClass } from '@/components/ui/button'
import {
  AlertIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  ExternalLinkIcon,
  ReportIcon,
} from '@/components/icons'
import { findAdvisoryByCve, getAdvisoryDataset } from '@/lib/advisories'
import { formatDate, formatDateTime } from '@/lib/format'
import { buildSuggestedSteps, type AdvisoryContext } from '@/lib/incidents/report'
import { getIncidentDetail } from '@/lib/incidents/repository'
import {
  ENTRY_KIND_LABELS,
  ORIGIN_LABELS,
  type EntryKind,
} from '@/lib/incidents/types'
import { getWorkspaceId } from '@/lib/workspace'

export const metadata: Metadata = {
  title: 'Incident record',
  description: 'A documented incident record with evidence timeline, suggested next steps and exportable report.',
}

const KIND_TONE: Record<EntryKind, BadgeTone> = {
  finding: 'primary',
  action: 'primary',
  decision: 'warning',
  note: 'neutral',
  report: 'neutral',
}

export default async function IncidentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const workspaceId = await getWorkspaceId()
  const result = await getIncidentDetail(workspaceId, id)

  if (result.status === 'not_found') notFound()

  if (result.status === 'unavailable') {
    return (
      <div className="space-y-5">
        <Link
          href="/incidents"
          className="focus-ring inline-flex items-center gap-1.5 rounded-full text-xs font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeftIcon className="size-3.5" />
          Incident board
        </Link>
        <section className="glass rounded-glass p-6" role="alert">
          <h1 className="font-serif text-2xl font-semibold">This record cannot be loaded right now</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Workspace record storage did not respond. Nothing was changed. Try again in a moment — the
            public advisory feed on the Overview page remains available.
          </p>
          <Link href="/incidents" className={buttonClass('glass', 'md', 'mt-4')}>
            Back to incident board
          </Link>
        </section>
      </div>
    )
  }

  const { incident, entries } = result.detail
  const narrative = entries.filter((entry) => entry.kind !== 'report')
  const reports = entries.filter((entry) => entry.kind === 'report')

  let advisory: AdvisoryContext | null = null
  if (incident.origin === 'public_advisory' && incident.advisoryRef) {
    const dataset = await getAdvisoryDataset()
    const match = findAdvisoryByCve(dataset, incident.advisoryRef)
    if (match) {
      advisory = {
        id: match.id,
        title: match.title,
        requiredAction: match.requiredAction,
        dueDate: match.dueDate,
        catalogUrl: match.catalogUrl,
        sourceUrl: match.sourceUrl,
        ransomware: match.ransomware,
      }
    }
  }

  const suggestions = buildSuggestedSteps(incident, advisory)
  const latestReport = reports.length > 0 ? reports[reports.length - 1] : null

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/incidents"
          className="focus-ring inline-flex items-center gap-1.5 rounded-full text-xs font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeftIcon className="size-3.5" />
          Incident board
        </Link>
        <span className="font-mono text-[11px] text-muted-foreground">
          Record {incident.id.slice(0, 8)} · updated {formatDateTime(incident.updatedAt)}
        </span>
      </div>

      <header className="animate-rise space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <SeverityBadge severity={incident.severity} />
          <StatusBadge status={incident.status} />
          <OriginBadge origin={incident.origin} simulation={incident.simulation} />
          {incident.advisoryRef ? (
            <span className="font-mono text-xs font-semibold text-primary">{incident.advisoryRef}</span>
          ) : null}
        </div>
        <h1 className="max-w-4xl font-serif text-3xl font-semibold tracking-tight text-balance sm:text-[2.4rem] sm:leading-[1.1]">
          {incident.title}
        </h1>
        <p className="text-xs text-muted-foreground">
          Created {formatDateTime(incident.createdAt)} · {ORIGIN_LABELS[incident.origin]} ·{' '}
          {narrative.length} timeline entr{narrative.length === 1 ? 'y' : 'ies'}
        </p>
      </header>

      {incident.simulation ? (
        <div className="sim-frame flex items-start gap-3 rounded-panel px-4 py-3.5" role="note">
          <AlertIcon className="mt-0.5 size-4 shrink-0 text-warning" />
          <div>
            <p className="text-sm font-semibold text-warning">Synthetic training incident</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              This record was created from a Learning Lab scenario. Every detail is simulated — no device,
              account, mailbox or network was accessed. Keep it separate from real incident metrics.
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-7">
          <section className="glass rounded-glass p-5 sm:p-6" aria-labelledby="timeline-title">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-eyebrow">Evidence trail</p>
                <h2 id="timeline-title" className="mt-1 font-serif text-xl font-semibold tracking-tight">
                  Timeline
                </h2>
              </div>
              <Badge tone="neutral">
                {narrative.length} {narrative.length === 1 ? 'entry' : 'entries'}
              </Badge>
            </div>

            {incident.summary ? (
              <div className="glass-inset mt-4 rounded-panel px-4 py-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Initial summary
                </p>
                <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                  {incident.summary}
                </p>
              </div>
            ) : null}

            {narrative.length === 0 ? (
              <div className="glass-inset mt-4 rounded-panel px-4 py-6 text-center">
                <p className="text-sm font-semibold text-foreground">No entries yet</p>
                <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
                  Add the first observation below — what you saw, when, and where it came from. Guesses can
                  go in as notes and be upgraded once verified.
                </p>
              </div>
            ) : (
              <ol className="mt-5 space-y-4">
                {narrative.map((entry) => (
                  <li key={entry.id} className="border-l border-border/70 pl-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={KIND_TONE[entry.kind]}>{ENTRY_KIND_LABELS[entry.kind]}</Badge>
                      <span className="text-[11px] text-muted-foreground">
                        {formatDateTime(entry.createdAt)}
                      </span>
                      <span className="text-[11px] text-muted-foreground">· {entry.author}</span>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                      {entry.body}
                    </p>
                  </li>
                ))}
              </ol>
            )}

            <div className="mt-6">
              <AddEntryForm incidentId={incident.id} />
            </div>
          </section>
        </div>

        <aside className="flex flex-col gap-5 xl:col-span-5">
          <IncidentStatusForm
            incidentId={incident.id}
            status={incident.status}
            severity={incident.severity}
          />

          <section className="glass rounded-glass p-5" aria-labelledby="next-steps-title">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-eyebrow">Guidance</p>
                <h2 id="next-steps-title" className="mt-1 font-serif text-lg font-semibold tracking-tight">
                  Suggested next steps
                </h2>
              </div>
              <Badge tone="sim">Assistive</Badge>
            </div>
            <ul className="mt-4 space-y-3">
              {suggestions.map((step) => (
                <li key={step} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-foreground">
                  <span
                    className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border border-border-strong text-muted-foreground"
                    aria-hidden="true"
                  >
                    <CheckIcon className="size-2.5 opacity-0" />
                  </span>
                  {step}
                </li>
              ))}
            </ul>
            <p className="mt-4 rounded-xl border border-border/70 bg-background/40 px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
              Suggestions only — verify against your own environment. CYVORA cannot access devices, networks
              or accounts, and a human reviewer confirms closure.
            </p>
          </section>

          <section className="glass rounded-glass p-5" aria-labelledby="provenance-title">
            <p className="text-eyebrow">Provenance</p>
            <h2 id="provenance-title" className="mt-1 font-serif text-lg font-semibold tracking-tight">
              Where this record comes from
            </h2>

            {incident.origin === 'public_advisory' ? (
              <dl className="mt-4 space-y-3 text-[13px] leading-relaxed">
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Source
                  </dt>
                  <dd className="mt-0.5 text-foreground">
                    CISA Known Exploited Vulnerabilities catalog
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Reference
                  </dt>
                  <dd className="mt-0.5 font-mono text-primary">{incident.advisoryRef ?? 'Not recorded'}</dd>
                </div>
                {incident.advisoryPublishedAt ? (
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      Added to catalog
                    </dt>
                    <dd className="mt-0.5 text-foreground">
                      {formatDate(incident.advisoryPublishedAt)}
                    </dd>
                  </div>
                ) : null}
                {advisory ? (
                  <>
                    <div>
                      <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        Known ransomware use
                      </dt>
                      <dd className="mt-0.5 text-foreground">
                        {advisory.ransomware ? 'Known' : 'Not listed'}
                      </dd>
                    </div>
                    {advisory.requiredAction ? (
                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                          Required action (CISA)
                        </dt>
                        <dd className="mt-0.5 text-foreground">{advisory.requiredAction}</dd>
                      </div>
                    ) : null}
                  </>
                ) : null}
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-border/60 pt-3 text-xs">
                  {advisory ? (
                    <a
                      href={advisory.catalogUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="focus-ring inline-flex items-center gap-1 rounded font-semibold text-primary hover:underline"
                    >
                      CISA KEV catalog
                      <ExternalLinkIcon className="size-3.5" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  ) : null}
                  {advisory?.sourceUrl || incident.advisoryUrl ? (
                    <a
                      href={advisory?.sourceUrl ?? incident.advisoryUrl ?? undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="focus-ring inline-flex items-center gap-1 rounded font-semibold text-muted-foreground hover:text-foreground hover:underline"
                    >
                      NVD entry
                      <ExternalLinkIcon className="size-3.5" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  ) : null}
                </div>
              </dl>
            ) : incident.origin === 'training_simulation' ? (
              <div className="mt-4 space-y-3 text-[13px] leading-relaxed text-muted-foreground">
                <p>
                  Source: CYVORA Learning Lab scenario. All content in this record is synthetic training
                  material, not evidence from a real system.
                </p>
                <Link
                  href="/learn"
                  className="focus-ring inline-flex items-center gap-1.5 rounded text-xs font-semibold text-primary hover:underline"
                >
                  Open the Learning Lab
                  <ArrowRightIcon className="size-3.5" />
                </Link>
              </div>
            ) : (
              <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
                Manual entry in this workspace. No external evidence is attached by default — add findings
                and source references as entries so the record can stand on its own.
              </p>
            )}
          </section>

          <section className="glass rounded-glass p-5" aria-labelledby="report-card-title">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-eyebrow">Reporting</p>
                <h2 id="report-card-title" className="mt-1 font-serif text-lg font-semibold tracking-tight">
                  Summary report
                </h2>
              </div>
              <ReportIcon className="size-5 text-muted-foreground" />
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
              Assemble provenance, timeline, findings and suggested next steps into a Markdown report with a
              sign-off block. Every report carries a human-review reminder and a provenance section.
            </p>
            {latestReport ? (
              <p className="mt-3 text-[11px] text-muted-foreground">
                Last generated {formatDateTime(latestReport.createdAt)} · {reports.length} snapshot
                {reports.length === 1 ? '' : 's'} stored
              </p>
            ) : null}
            <div className="mt-4 flex flex-wrap items-start gap-2.5">
              <GenerateReportButton incidentId={incident.id} hasReport={Boolean(latestReport)} />
              {latestReport ? (
                <Link href={`/incidents/${incident.id}/report`} className={buttonClass('glass', 'md')}>
                  View latest report
                  <ArrowRightIcon className="size-4" />
                </Link>
              ) : null}
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
