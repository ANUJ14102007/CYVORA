import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { GenerateReportButton } from '@/components/incidents/incident-forms'
import { PrintButton } from '@/components/incidents/print-button'
import { ReportSheet } from '@/components/incidents/report-sheet'
import { buttonClass } from '@/components/ui/button'
import { ArrowLeftIcon, DownloadIcon, ReportIcon } from '@/components/icons'
import { getLatestReport } from '@/lib/incidents/repository'
import { getWorkspaceId } from '@/lib/workspace'

export const metadata: Metadata = {
  title: 'Incident report',
  description: 'Provenance, timeline, findings and suggested next steps assembled into a shareable report.',
}

export default async function IncidentReportPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const workspaceId = await getWorkspaceId()
  const data = await getLatestReport(workspaceId, id)
  if (!data) notFound()

  const { incident, report } = data

  return (
    <div className="space-y-5">
      <div data-print-hide className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/incidents/${incident.id}`}
          className="focus-ring inline-flex items-center gap-1.5 rounded-full text-xs font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeftIcon className="size-3.5" />
          Incident record
        </Link>
        <div className="flex flex-wrap items-center gap-2.5">
          {report ? <PrintButton /> : null}
          {report ? (
            <a
              href={`/api/incidents/${incident.id}/report`}
              download
              className={buttonClass('glass', 'md')}
            >
              <DownloadIcon className="size-4" />
              Download .md
            </a>
          ) : null}
        </div>
      </div>

      {report ? (
        <>
          <article
            className="glass rounded-glass p-5 sm:p-8 lg:p-10"
            aria-label="Generated incident summary report"
          >
            <ReportSheet markdown={report.body} />
          </article>
          <div data-print-hide className="flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-xl text-[11px] leading-relaxed text-muted-foreground">
              This is a snapshot assembled when the report was generated. Add new entries to the record and
              regenerate to keep the report current. AI assistance is assistive only — a human reviewer must
              confirm before the record is used externally or closed.
            </p>
            <GenerateReportButton incidentId={incident.id} hasReport />
          </div>
        </>
      ) : (
        <section className="glass rounded-glass px-5 py-12 text-center sm:px-8">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-border bg-surface text-primary">
            <ReportIcon className="size-5" />
          </span>
          <h1 className="mt-4 font-serif text-2xl font-semibold tracking-tight">
            No report generated yet
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
            Generate a report to capture the record as it stands: provenance, timeline, findings and
            suggested next steps, with a review and sign-off block.
          </p>
          <div className="mt-6 flex justify-center">
            <GenerateReportButton incidentId={incident.id} hasReport={false} />
          </div>
        </section>
      )}
    </div>
  )
}
