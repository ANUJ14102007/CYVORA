'use client'

import { useActionState, useMemo, useState } from 'react'
import { useFormStatus } from 'react-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  CloseIcon,
  ExternalLinkIcon,
  PlusIcon,
  SearchIcon,
} from '@/components/icons'
import { formatAgeDays, formatDate } from '@/lib/format'
import { trackAdvisoryAction, type FormState } from '@/lib/incidents/actions'

export type FeedAdvisory = {
  id: string
  title: string
  vendor: string
  product: string
  description: string
  dateAdded: string
  dueDate: string
  requiredAction: string
  ransomware: boolean
  sourceUrl: string
  catalogUrl: string
  ageDays: number
}

export type FeedBulletin = {
  id: string
  title: string
  link: string
  publishedAt: string
  summary: string
  ageDays: number
}

const PAGE_SIZE = 10

function TrackSubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" variant="glass" size="sm" disabled={pending} className="shrink-0">
      <PlusIcon className="size-3.5" />
      {pending ? 'Saving…' : 'Track'}
    </Button>
  )
}

function TrackAdvisoryForm({ advisoryId }: { advisoryId: string }) {
  const [state, formAction] = useActionState<FormState, FormData>(trackAdvisoryAction, {})

  return (
    <div className="flex flex-col items-end gap-1.5">
      <form action={formAction}>
        <input type="hidden" name="advisoryId" value={advisoryId} />
        <TrackSubmitButton />
      </form>
      {state.error ? (
        <p className="max-w-[220px] text-right text-[11px] leading-snug text-danger" role="alert">
          {state.error}
        </p>
      ) : null}
    </div>
  )
}

export function AdvisoryFeed({
  advisories,
  bulletins,
  totalCount,
  loadedCount,
  origin,
  bulletinsOrigin,
  releasedLabel,
}: {
  advisories: FeedAdvisory[]
  bulletins: FeedBulletin[]
  totalCount: number
  loadedCount: number
  origin: 'live' | 'snapshot'
  bulletinsOrigin: 'live' | 'snapshot'
  releasedLabel: string
}) {
  const [tab, setTab] = useState<'kev' | 'bulletins'>('kev')
  const [query, setQuery] = useState('')
  const [ransomwareOnly, setRansomwareOnly] = useState(false)
  const [visible, setVisible] = useState(PAGE_SIZE)

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return advisories.filter((advisory) => {
      if (ransomwareOnly && !advisory.ransomware) return false
      if (!needle) return true
      return (
        advisory.id.toLowerCase().includes(needle) ||
        advisory.vendor.toLowerCase().includes(needle) ||
        advisory.product.toLowerCase().includes(needle) ||
        advisory.title.toLowerCase().includes(needle)
      )
    })
  }, [advisories, query, ransomwareOnly])

  const shown = filtered.slice(0, visible)
  const hasFilters = query.trim().length > 0 || ransomwareOnly

  function clearFilters() {
    setQuery('')
    setRansomwareOnly(false)
    setVisible(PAGE_SIZE)
  }

  return (
    <section
      className="glass specular animate-rise rounded-glass p-5 sm:p-6"
      aria-labelledby="advisory-feed-title"
      style={{ animationDelay: '200ms' }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-eyebrow">Sourced public data</p>
          <h2 id="advisory-feed-title" className="mt-1 font-serif text-xl font-semibold tracking-tight">
            Exploitation feed
          </h2>
        </div>
        <Badge tone={origin === 'live' ? 'primary' : 'warning'} dot>
          {origin === 'live' ? 'CISA KEV feed live' : 'Bundled snapshot'}
        </Badge>
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-b border-border/70">
        <div role="tablist" aria-label="Feed source" className="flex gap-1">
          <button
            type="button"
            role="tab"
            id="tab-kev"
            aria-selected={tab === 'kev'}
            aria-controls="panel-kev"
            onClick={() => setTab('kev')}
            className={`focus-ring -mb-px rounded-t-xl border-b-2 px-3 pb-2.5 pt-1 text-sm font-semibold transition ${
              tab === 'kev'
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Exploited vulnerabilities
            <span className="ml-1.5 font-mono text-[11px] font-medium text-muted-foreground">{totalCount}</span>
          </button>
          <button
            type="button"
            role="tab"
            id="tab-bulletins"
            aria-selected={tab === 'bulletins'}
            aria-controls="panel-bulletins"
            onClick={() => setTab('bulletins')}
            className={`focus-ring -mb-px rounded-t-xl border-b-2 px-3 pb-2.5 pt-1 text-sm font-semibold transition ${
              tab === 'bulletins'
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            CISA bulletins
            <span className="ml-1.5 font-mono text-[11px] font-medium text-muted-foreground">{bulletins.length}</span>
          </button>
        </div>
        <p className="pb-2 text-[11px] text-muted-foreground">
          Catalog release {releasedLabel} · cached up to 1 hour
        </p>
      </div>

      {tab === 'kev' ? (
        <div id="panel-kev" role="tabpanel" aria-labelledby="tab-kev" className="pt-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <label htmlFor="advisory-search" className="sr-only">
                Search advisories by CVE, vendor, product or title
              </label>
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="advisory-search"
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setVisible(PAGE_SIZE)
                }}
                placeholder="Search CVE, vendor or product"
                className="focus-ring w-full rounded-full border border-border bg-background-elevated/70 py-2.5 pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="focus-ring absolute right-2.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-surface hover:text-foreground"
                >
                  <CloseIcon className="size-3.5" />
                </button>
              ) : null}
            </div>
            <button
              type="button"
              aria-pressed={ransomwareOnly}
              onClick={() => {
                setRansomwareOnly((value) => !value)
                setVisible(PAGE_SIZE)
              }}
              className={`focus-ring inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2.5 text-xs font-semibold transition ${
                ransomwareOnly
                  ? 'border-warning/50 bg-warning/10 text-warning'
                  : 'border-border bg-surface text-muted-foreground hover:text-foreground'
              }`}
            >
              <span
                aria-hidden="true"
                className={`size-2 rounded-full ${ransomwareOnly ? 'bg-warning' : 'bg-muted-foreground/60'}`}
              />
              Ransomware-linked only
            </button>
          </div>

          <p className="mt-3 text-[11px] text-muted-foreground" aria-live="polite">
            Showing {shown.length} of {filtered.length} matching · {loadedCount} most recent entries loaded
            from {totalCount} catalogued
          </p>

          {shown.length === 0 ? (
            <div className="glass-inset mt-4 rounded-panel px-4 py-8 text-center">
              <p className="text-sm font-semibold text-foreground">No advisories match those filters.</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try a vendor name such as “Microsoft”, or clear the filters.
              </p>
              {hasFilters ? (
                <Button variant="glass" size="sm" className="mt-4" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : null}
            </div>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {shown.map((advisory) => (
                <li key={advisory.id} className="glass-inset glass-hover rounded-panel px-4 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-primary">{advisory.id}</span>
                        {advisory.ransomware ? (
                          <Badge tone="warning">Known ransomware use</Badge>
                        ) : (
                          <Badge tone="neutral">Actively exploited</Badge>
                        )}
                        <span className="text-[11px] text-muted-foreground">
                          Added {formatAgeDays(advisory.ageDays)} · {formatDate(advisory.dateAdded)}
                        </span>
                      </div>
                      <h3 className="mt-2 text-[15px] font-semibold leading-snug text-foreground">
                        {advisory.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-muted-foreground">
                        {advisory.vendor} · {advisory.product}
                      </p>
                    </div>
                    <TrackAdvisoryForm advisoryId={advisory.id} />
                  </div>

                  <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">{advisory.description}</p>

                  {advisory.requiredAction ? (
                    <div className="mt-3 rounded-xl border border-border/70 bg-background/40 px-3 py-2.5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        Required action (CISA)
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed text-foreground">{advisory.requiredAction}</p>
                      {advisory.dueDate ? (
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          Federal remediation due date: {formatDate(advisory.dueDate)}
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                    <a
                      href={advisory.catalogUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="focus-ring inline-flex items-center gap-1 rounded font-medium text-primary hover:underline"
                    >
                      CISA KEV catalog
                      <ExternalLinkIcon className="size-3.5" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                    {advisory.sourceUrl && advisory.sourceUrl !== advisory.catalogUrl ? (
                      <a
                        href={advisory.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="focus-ring inline-flex items-center gap-1 rounded font-medium text-muted-foreground hover:text-foreground hover:underline"
                      >
                        NVD entry
                        <ExternalLinkIcon className="size-3.5" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    ) : null}
                    <span className="text-muted-foreground">“Track” opens a workspace incident pre-filled from this entry.</span>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {visible < filtered.length ? (
            <div className="mt-4 flex justify-center">
              <Button variant="glass" onClick={() => setVisible((value) => value + PAGE_SIZE)}>
                Show {Math.min(PAGE_SIZE, filtered.length - visible)} more
                <span className="font-mono text-[11px] text-muted-foreground">
                  ({filtered.length - visible} remaining)
                </span>
              </Button>
            </div>
          ) : null}
        </div>
      ) : (
        <div id="panel-bulletins" role="tabpanel" aria-labelledby="tab-bulletins" className="pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] text-muted-foreground">
              Latest cybersecurity advisories and alerts published by CISA.
            </p>
            <Badge tone={bulletinsOrigin === 'live' ? 'primary' : 'warning'} dot>
              {bulletinsOrigin === 'live' ? 'RSS live' : 'Bundled snapshot'}
            </Badge>
          </div>

          {bulletins.length === 0 ? (
            <p className="glass-inset mt-4 rounded-panel px-4 py-8 text-center text-sm text-muted-foreground">
              No bulletins are available right now. The source may be temporarily unreachable.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {bulletins.map((bulletin) => (
                <li key={bulletin.id} className="glass-inset glass-hover rounded-panel px-4 py-4">
                  <p className="text-[11px] text-muted-foreground">
                    {formatAgeDays(bulletin.ageDays)} · {formatDate(bulletin.publishedAt)}
                  </p>
                  <h3 className="mt-1.5 text-[15px] font-semibold leading-snug text-foreground">
                    <a
                      href={bulletin.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="focus-ring rounded underline-offset-4 hover:text-primary hover:underline"
                    >
                      {bulletin.title}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </h3>
                  {bulletin.summary ? (
                    <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{bulletin.summary}</p>
                  ) : null}
                  <a
                    href={bulletin.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring mt-3 inline-flex items-center gap-1 rounded text-xs font-medium text-primary hover:underline"
                  >
                    Read on CISA.gov
                    <ExternalLinkIcon className="size-3.5" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}
