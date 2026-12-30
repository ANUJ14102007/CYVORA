import type { Metadata } from 'next'
import Link from 'next/link'
import { IncidentBoard } from '@/components/incidents/incident-board'
import { NewIncidentPanel } from '@/components/incidents/new-incident-panel'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { buttonClass } from '@/components/ui/button'
import { AlertIcon, ArrowRightIcon } from '@/components/icons'
import { listIncidents } from '@/lib/incidents/repository'
import { getWorkspaceId } from '@/lib/workspace'

export const metadata: Metadata = {
  title: 'Incidents',
  description:
    'Document and track incident records in a four-stage board — triage, investigating, contained and closed — with sourced advisories, labelled training simulations and exportable reports.',
}

export default async function IncidentsPage() {
  const workspaceId = await getWorkspaceId()
  const { available, incidents } = await listIncidents(workspaceId)
  const open = incidents.filter((incident) => incident.status !== 'closed').length
  const simulations = incidents.filter((incident) => incident.simulation).length

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        eyebrow="Incidents"
        title="Incident workspace"
        description="A calm place to record what you observed, what you did and what to check next. Move records through triage, investigating, contained and closed — every status change is logged on the record."
      >
        <Badge tone="sim" dot>
          Training records are labelled synthetic
        </Badge>
        <Link href="/" className={buttonClass('glass', 'sm')}>
          Track an advisory
          <ArrowRightIcon className="size-3.5" />
        </Link>
      </PageHeader>

      {!available ? (
        <div
          className="glass-soft flex items-start gap-3 rounded-panel border-danger/40 px-4 py-3 text-[13px] leading-relaxed text-danger"
          role="alert"
        >
          <AlertIcon className="mt-0.5 size-4 shrink-0" />
          <p>
            Workspace record storage is unavailable right now. New records cannot be saved, and existing
            records are not shown. The public advisory feed on the Overview page still works.
          </p>
        </div>
      ) : null}

      <NewIncidentPanel total={incidents.length} open={open} simulations={simulations} />

      {incidents.length === 0 && available ? (
        <section className="glass animate-rise rounded-glass px-5 py-10 text-center sm:px-8">
          <h2 className="font-serif text-xl font-semibold tracking-tight">Start with something real</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Track an exploited vulnerability from the public advisory feed, run a synthetic scenario in the
            Learning Lab and log it as a training incident, or create a manual record above.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className={buttonClass('primary', 'md')}>
              Browse the advisory feed
              <ArrowRightIcon className="size-4" />
            </Link>
            <Link href="/learn" className={buttonClass('glass', 'md')}>
              Open the Learning Lab
            </Link>
          </div>
        </section>
      ) : null}

      <IncidentBoard incidents={incidents} />
    </div>
  )
}
