import Link from 'next/link'
import { Badge, type BadgeTone } from '@/components/ui/badge'
import {
  AlertIcon,
  ArrowRightIcon,
  AssistantIcon,
  ClockIcon,
  LearnIcon,
  LockIcon,
  RadioIcon,
  ReportIcon,
} from '@/components/icons'

type RailRow = {
  key: string
  icon: typeof RadioIcon
  title: string
  detail: string
  status: string
  tone: BadgeTone
  href?: string
  linkLabel?: string
}

export function StatusRail({
  kevOrigin,
  releasedLabel,
  bulletinOrigin,
  bulletinCount,
  persistenceAvailable,
  openIncidents,
}: {
  kevOrigin: 'live' | 'snapshot'
  releasedLabel: string
  bulletinOrigin: 'live' | 'snapshot'
  bulletinCount: number
  persistenceAvailable: boolean
  openIncidents: number
}) {
  const rows: RailRow[] = [
    {
      key: 'kev',
      icon: RadioIcon,
      title: 'Public advisories',
      detail: `CISA Known Exploited Vulnerabilities catalog, release dated ${releasedLabel}. Cached for up to one hour.`,
      status: kevOrigin === 'live' ? 'Live feed' : 'Bundled snapshot',
      tone: kevOrigin === 'live' ? 'primary' : 'warning',
    },
    {
      key: 'bulletins',
      icon: ReportIcon,
      title: 'CISA bulletins',
      detail: `${bulletinCount} recent advisory headlines from the CISA RSS feed.`,
      status: bulletinOrigin === 'live' ? 'Live feed' : 'Bundled snapshot',
      tone: bulletinOrigin === 'live' ? 'primary' : 'warning',
    },
    {
      key: 'workspace',
      icon: persistenceAvailable ? ReportIcon : AlertIcon,
      title: 'Workspace records',
      detail: persistenceAvailable
        ? `Private to this browser session's workspace cookie. ${openIncidents} open incident${openIncidents === 1 ? '' : 's'}.`
        : 'Record storage is unavailable right now. Reading the feed still works; saving will retry on the next action.',
      status: persistenceAvailable ? 'Connected' : 'Degraded',
      tone: persistenceAvailable ? 'primary' : 'danger',
      href: '/incidents',
      linkLabel: 'Incident board',
    },
    {
      key: 'training',
      icon: LearnIcon,
      title: 'Training data',
      detail: 'Every Learning Lab scenario is synthetic and labelled inside the exercise.',
      status: 'Synthetic',
      tone: 'sim',
      href: '/learn',
      linkLabel: 'Learning lab',
    },
    {
      key: 'assistant',
      icon: AssistantIcon,
      title: 'AI assistant',
      detail: 'Grounded in the glossary and recent public advisories. Answers need human review.',
      status: 'Assistive',
      tone: 'neutral',
      href: '/assistant',
      linkLabel: 'Open assistant',
    },
    {
      key: 'monitoring',
      icon: LockIcon,
      title: 'Website monitoring',
      detail: 'Open live HTTP checks for CYVORA and your portfolio. Device telemetry is not connected.',
      status: 'On-demand checks',
      href: '/monitoring',
      linkLabel: 'Open live checks',
      tone: 'warning',
    },
  ]

  return (
    <section
      className="glass specular animate-rise rounded-glass p-5 sm:p-6"
      aria-labelledby="signal-status-title"
      style={{ animationDelay: '260ms' }}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-eyebrow">Boundary</p>
          <h2 id="signal-status-title" className="mt-1 font-serif text-lg font-semibold tracking-tight">
            Signal status
          </h2>
        </div>
        <ClockIcon className="size-5 text-muted-foreground" />
      </div>

      <ul className="mt-5 flex flex-col divide-y divide-border/60">
        {rows.map((row) => {
          const Icon = row.icon
          return (
            <li key={row.key} className="flex gap-3 py-3.5 first:pt-0 last:pb-0">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground">
                <Icon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[13px] font-semibold text-foreground">{row.title}</p>
                  <Badge tone={row.tone} dot>
                    {row.status}
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{row.detail}</p>
                {row.href ? (
                  <Link
                    href={row.href}
                    className="focus-ring mt-1.5 inline-flex items-center gap-1 rounded text-[11px] font-semibold text-primary hover:underline"
                  >
                    {row.linkLabel}
                    <ArrowRightIcon className="size-3" />
                  </Link>
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = false,
  children,
}: {
  label: string
  value: string
  hint: string
  icon: typeof RadioIcon
  accent?: boolean
  children?: React.ReactNode
}) {
  return (
    <article className="glass glass-hover animate-rise flex flex-col rounded-panel p-5" style={{ animationDelay: '160ms' }}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
        <span
          className={`flex size-8 items-center justify-center rounded-xl border ${
            accent ? 'border-warning/30 bg-warning/10 text-warning' : 'border-border bg-surface text-primary'
          }`}
        >
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 font-serif text-4xl font-semibold leading-none tracking-tight text-foreground">
        {value}
      </p>
      <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">{hint}</p>
      {children ? <div className="mt-auto pt-4">{children}</div> : null}
    </article>
  )
}
