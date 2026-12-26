import type { Metadata } from 'next'
import Link from 'next/link'
import { AdvisoryFeed } from '@/components/overview/advisory-feed'
import { DefenseField } from '@/components/overview/defense-field'
import { RiskPanel } from '@/components/overview/risk-panel'
import { KpiCard, StatusRail } from '@/components/overview/status-rail'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import {
  AlertIcon,
  ArrowRightIcon,
  ExternalLinkIcon,
  IncidentsIcon,
  RadioIcon,
} from '@/components/icons'
import { getAdvisoryDataset } from '@/lib/advisories'
import { formatDate, formatNumber, formatRelative } from '@/lib/format'
import { listIncidents } from '@/lib/incidents/repository'
import { computeWorkspaceRisk } from '@/lib/risk'
import { getWorkspaceId } from '@/lib/workspace'

export const metadata: Metadata = {
  title: 'Overview',
  description:
    'Public exploitation data from the CISA KEV catalog, a transparent workspace risk index, labelled training readiness and incident documentation in one defensive overview.',
}

const KEV_FEED_URL = 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json'
const CISA_RSS_URL = 'https://www.cisa.gov/cybersecurity-advisories/all.xml'

export default async function OverviewPage() {
  const workspaceId = await getWorkspaceId()
  const [dataset, incidentResult] = await Promise.all([
    getAdvisoryDataset(),
    listIncidents(workspaceId),
  ])

  const incidents = incidentResult.incidents
  const risk = computeWorkspaceRisk(dataset, incidents)

  const openIncidents = incidents.filter((incident) => incident.status !== 'closed')
  const openReal = openIncidents.filter((incident) => !incident.simulation).length
  const openTraining = openIncidents.filter((incident) => incident.simulation).length

  const ransomwareShare =
    dataset.totalCount > 0 ? (dataset.ransomwareTotal / dataset.totalCount) * 100 : 0
  const delta =
    dataset.addedPrev30 > 0
      ? Math.round(((dataset.added30 - dataset.addedPrev30) / dataset.addedPrev30) * 100)
      : null
  const releasedLabel = formatDate(dataset.releasedAt)
  const maxAdded = Math.max(dataset.added30, dataset.addedPrev30, 1)

  const fieldNodes = dataset.recent90.map((advisory) => ({
    id: advisory.id,
    title: advisory.title,
    vendor: advisory.vendor,
    product: advisory.product,
    dateAdded: advisory.dateAdded,
    ransomware: advisory.ransomware,
    ageDays: advisory.ageDays,
  }))
  const fieldRansomware = fieldNodes.filter((node) => node.ransomware).length

  const feedAdvisories = dataset.recent.map((advisory) => ({
    id: advisory.id,
    title: advisory.title,
    vendor: advisory.vendor,
    product: advisory.product,
    description: advisory.description,
    dateAdded: advisory.dateAdded,
    dueDate: advisory.dueDate,
    requiredAction: advisory.requiredAction,
    ransomware: advisory.ransomware,
    sourceUrl: advisory.sourceUrl,
    catalogUrl: advisory.catalogUrl,
    ageDays: advisory.ageDays,
  }))

  const feedBulletins = dataset.bulletins.map((bulletin) => ({
    id: bulletin.id,
    title: bulletin.title,
    link: bulletin.link,
    publishedAt: bulletin.publishedAt,
    summary: bulletin.summary,
    ageDays: bulletin.ageDays,
  }))

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        eyebrow="Overview"
        title="Defensive overview"
        description="Confirmed exploitation in the wild, a transparent view of workspace exposure, and the training and records that sit behind it. Every figure shows where it came from."
      >
        <Badge tone={dataset.origin === 'live' ? 'primary' : 'warning'} dot>
          {dataset.origin === 'live' ? 'Public feed live' : 'Bundled snapshot'}
        </Badge>
        <span className="text-xs text-muted-foreground">
          CISA KEV · release {releasedLabel} ({formatRelative(dataset.releasedAt)})
        </span>
      </PageHeader>

      {dataset.origin === 'snapshot' ? (
        <div
          className="glass-soft flex items-start gap-3 rounded-panel border-warning/30 px-4 py-3 text-[13px] leading-relaxed text-warning"
          role="status"
        >
          <AlertIcon className="mt-0.5 size-4 shrink-0" />
          <p>
            The live CISA feed could not be reached, so this page is showing a bundled snapshot of the
            catalog released {releasedLabel}. Values will refresh automatically when the feed is available.
          </p>
        </div>
      ) : null}

      <section aria-label="Risk and exploitation field" className="grid gap-5 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <RiskPanel risk={risk} />
        </div>
        <div className="xl:col-span-7">
          <DefenseField
            nodes={fieldNodes}
            releasedLabel={releasedLabel}
            ransomwareCount={fieldRansomware}
          />
        </div>
      </section>

      <section aria-label="Key figures" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Exploited catalog"
          value={formatNumber(dataset.totalCount)}
          hint={`Vulnerabilities CISA confirmed as exploited in the wild · catalog version ${dataset.catalogVersion}.`}
          icon={RadioIcon}
        />

        <KpiCard
          label="Added in last 30 days"
          value={formatNumber(dataset.added30)}
          hint={
            delta === null
              ? `${dataset.addedPrev30} entries in the prior 30 days — no comparable window.`
              : `${delta >= 0 ? '+' : ''}${delta}% versus ${dataset.addedPrev30} entries in the prior 30 days.`
          }
          icon={AlertIcon}
        >
          <div className="space-y-2" aria-hidden="true">
            <div>
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                <span>Last 30 days</span>
                <span className="font-mono">{dataset.added30}</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-strong">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.max(4, (dataset.added30 / maxAdded) * 100)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                <span>Prior 30 days</span>
                <span className="font-mono">{dataset.addedPrev30}</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-strong">
                <div
                  className="h-full rounded-full bg-muted-foreground/50"
                  style={{ width: `${Math.max(4, (dataset.addedPrev30 / maxAdded) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </KpiCard>

        <KpiCard
          label="Ransomware-linked"
          value={formatNumber(dataset.ransomwareTotal)}
          hint={`${ransomwareShare.toFixed(1)}% of the catalog is tied to known ransomware campaigns · ${dataset.ransomware30} in the last 30 days.`}
          icon={AlertIcon}
          accent
        />

        <KpiCard
          label="Open workspace incidents"
          value={formatNumber(risk.openIncidentCount)}
          hint={
            risk.openIncidentCount === 0
              ? 'Nothing open. Track an advisory or log a training exercise to start documenting.'
              : `${openReal} workspace record${openReal === 1 ? '' : 's'} · ${openTraining} training simulation${openTraining === 1 ? '' : 's'} · closed incidents are excluded.`
          }
          icon={IncidentsIcon}
        >
          <Link
            href="/incidents"
            className="focus-ring inline-flex items-center gap-1.5 rounded text-xs font-semibold text-primary hover:underline"
          >
            Open incident board
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </KpiCard>
      </section>

      <section aria-label="Exploitation feed and signal boundary" className="grid gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <AdvisoryFeed
            advisories={feedAdvisories}
            bulletins={feedBulletins}
            totalCount={dataset.totalCount}
            loadedCount={dataset.recent.length}
            origin={dataset.origin}
            bulletinsOrigin={dataset.bulletinsOrigin}
            releasedLabel={releasedLabel}
          />
        </div>

        <aside className="flex flex-col gap-5 xl:col-span-4">
          <StatusRail
            kevOrigin={dataset.origin}
            releasedLabel={releasedLabel}
            bulletinOrigin={dataset.bulletinsOrigin}
            bulletinCount={dataset.bulletins.length}
            persistenceAvailable={incidentResult.available}
            openIncidents={risk.openIncidentCount}
          />

          <section className="glass-soft rounded-glass p-5 text-[12px] leading-relaxed text-muted-foreground">
            <h2 className="text-eyebrow">How to read this page</h2>
            <ul className="mt-3 space-y-2.5">
              <li>
                <strong className="font-semibold text-foreground">Risk index</strong> is a visible formula:
                30% public pressure, 15% ransomware linkage, 10% growth pace, 45% open workspace incidents.
                Read the evidence lines before trusting the number.
              </li>
              <li>
                <strong className="font-semibold text-foreground">Defense field</strong> plots the 90 days
                before the catalog release. Colour marks ransomware linkage and dot size marks recency;
                rotation is decorative.
              </li>
              <li>
                <strong className="font-semibold text-foreground">Times</strong> are shown in UTC. Feed data
                is cached for up to one hour; the release date tells you how fresh the catalog itself is.
              </li>
            </ul>
            <div className="mt-4 flex flex-col gap-1.5 border-t border-border/60 pt-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Sources
              </span>
              <a
                href={KEV_FEED_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring inline-flex items-center gap-1.5 rounded font-medium text-primary hover:underline"
              >
                CISA KEV JSON feed
                <ExternalLinkIcon className="size-3" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <a
                href={CISA_RSS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring inline-flex items-center gap-1.5 rounded font-medium text-primary hover:underline"
              >
                CISA cybersecurity advisories RSS
                <ExternalLinkIcon className="size-3" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </section>
        </aside>
      </section>
    </div>
  )
}
