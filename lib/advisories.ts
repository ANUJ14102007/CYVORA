import 'server-only'

import { cache } from 'react'
import kevSnapshot from './data/kev-snapshot.json'
import bulletinsSnapshot from './data/bulletins-snapshot.json'

const KEV_FEED_URL = 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json'
const CISA_RSS_URL = 'https://www.cisa.gov/cybersecurity-advisories/all.xml'
const DAY_MS = 86_400_000

export type Advisory = {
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
  cwes: string[]
  ageDays: number
}

export type Bulletin = {
  id: string
  title: string
  link: string
  publishedAt: string
  summary: string
  ageDays: number
}

export type VendorCount = { name: string; count: number }

export type AdvisoryDataset = {
  origin: 'live' | 'snapshot'
  sourceName: string
  catalogVersion: string
  releasedAt: string
  referenceDate: string
  totalCount: number
  added30: number
  addedPrev30: number
  ransomwareTotal: number
  ransomware30: number
  topVendors: VendorCount[]
  recent: Advisory[]
  recent90: Advisory[]
  all: Advisory[]
  bulletins: Bulletin[]
  bulletinsOrigin: 'live' | 'snapshot'
}

type RawKev = {
  cveID: string
  vulnerabilityName: string
  dateAdded: string
  shortDescription: string
  requiredAction: string
  dueDate: string
  knownRansomwareCampaignUse?: string
  vendorProject: string
  product: string
  notes?: string
  cwes?: string[]
}

type RawKevFeed = {
  catalogVersion: string
  dateReleased: string
  count?: number
  vulnerabilities: RawKev[]
}

function clampText(value: unknown, max: number) {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim()
  if (trimmed.length <= max) return trimmed
  const slice = trimmed.slice(0, max)
  const lastSpace = slice.lastIndexOf(' ')
  const cut = lastSpace > max * 0.6 ? slice.slice(0, lastSpace) : slice
  return `${cut.replace(/[,;:.\s]+$/, '')}…`
}

function safeHttpUrl(value: unknown, fallback: string) {
  if (typeof value === 'string') {
    try {
      const url = new URL(value)
      if (url.protocol === 'https:' || url.protocol === 'http:') return url.toString()
    } catch {
      // ignore malformed URL
    }
  }
  return fallback
}

function normalizeAdvisory(raw: RawKev, referenceDate: number): Advisory {
  const catalogUrl = 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog'
  const dateAdded = /^\d{4}-\d{2}-\d{2}$/.test(raw.dateAdded ?? '') ? raw.dateAdded : '1970-01-01'
  const added = new Date(`${dateAdded}T00:00:00Z`).getTime()
  const cve = clampText(raw.cveID, 32).toUpperCase()

  return {
    id: cve,
    title: clampText(raw.vulnerabilityName, 220),
    vendor: clampText(raw.vendorProject, 120),
    product: clampText(raw.product, 140),
    description: clampText(raw.shortDescription, 700),
    dateAdded,
    dueDate: /^\d{4}-\d{2}-\d{2}$/.test(raw.dueDate ?? '') ? raw.dueDate : '',
    requiredAction: clampText(raw.requiredAction, 480),
    ransomware: raw.knownRansomwareCampaignUse === 'Known',
    sourceUrl: /^CVE-\d{4}-\d{4,}$/i.test(cve)
      ? `https://nvd.nist.gov/vuln/detail/${cve.toUpperCase()}`
      : catalogUrl,
    catalogUrl,
    cwes: Array.isArray(raw.cwes) ? raw.cwes.filter((c) => typeof c === 'string').slice(0, 6) : [],
    ageDays: Number.isFinite(added) ? Math.max(0, Math.floor((referenceDate - added) / DAY_MS)) : 9999,
  }
}

function buildDataset(
  feed: RawKevFeed,
  origin: 'live' | 'snapshot',
  bulletins: { items: Bulletin[]; origin: 'live' | 'snapshot' },
): AdvisoryDataset {
  const releasedAt = /^\d{4}-\d{2}-\d{2}T/.test(feed.dateReleased)
    ? feed.dateReleased
    : `${feed.dateReleased}T00:00:00Z`
  const referenceDate = new Date(releasedAt).getTime() || Date.now()

  const all = (feed.vulnerabilities ?? [])
    .filter((raw) => typeof raw?.cveID === 'string')
    .map((raw) => normalizeAdvisory(raw, referenceDate))
    .sort((a, b) => (a.dateAdded === b.dateAdded ? b.id.localeCompare(a.id) : b.dateAdded.localeCompare(a.dateAdded)))

  const cut30 = new Date(referenceDate - 30 * DAY_MS).toISOString().slice(0, 10)
  const cut60 = new Date(referenceDate - 60 * DAY_MS).toISOString().slice(0, 10)
  const cut90 = new Date(referenceDate - 90 * DAY_MS).toISOString().slice(0, 10)

  const added30 = all.filter((a) => a.dateAdded > cut30)
  const addedPrev30 = all.filter((a) => a.dateAdded > cut60 && a.dateAdded <= cut30)
  const ransomwareTotal = all.filter((a) => a.ransomware).length
  const ransomware30 = added30.filter((a) => a.ransomware).length

  const vendorCounts = new Map<string, number>()
  for (const advisory of all) {
    const key = advisory.vendor || 'Unknown'
    vendorCounts.set(key, (vendorCounts.get(key) ?? 0) + 1)
  }
  const topVendors = [...vendorCounts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 6)

  return {
    origin,
    sourceName: 'CISA Known Exploited Vulnerabilities catalog',
    catalogVersion: clampText(feed.catalogVersion, 40) || 'unknown',
    releasedAt,
    referenceDate: new Date(referenceDate).toISOString(),
    totalCount: all.length,
    added30: added30.length,
    addedPrev30: addedPrev30.length,
    ransomwareTotal,
    ransomware30,
    topVendors,
    recent: all.slice(0, 240),
    recent90: all.filter((a) => a.dateAdded > cut90),
    all,
    bulletins: bulletins.items,
    bulletinsOrigin: bulletins.origin,
  }
}

function snapshotDataset(): AdvisoryDataset {
  const feed = kevSnapshot as unknown as RawKevFeed
  const items = (bulletinsSnapshot as { id: string; title: string; link: string; publishedAt: string; summary: string }[]).map(
    (item) => ({
      ...item,
      ageDays: Math.max(0, Math.floor((Date.now() - new Date(item.publishedAt).getTime()) / DAY_MS)),
    }),
  )
  return buildDataset(feed, 'snapshot', { items, origin: 'snapshot' })
}

function decodeEntities(value: string) {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}

function stripTags(value: string) {
  return decodeEntities(value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

function parseRssDate(value: string): string | null {
  const match = value.match(/(\d{1,2})\s+([A-Za-z]{3})\s+(\d{2,4})\s+(\d{2}):(\d{2})(?::(\d{2}))?\s*([+-]\d{2})(\d{2})?/)
  if (!match) return null
  const [, day, mon, yearRaw, hh, mm, ss = '00', tzH, tzM = '00'] = match
  const monthIndex = MONTHS.indexOf(mon.toLowerCase())
  if (monthIndex < 0) return null
  const yearNum = Number(yearRaw)
  const year = yearRaw.length === 2 ? 2000 + yearNum : yearNum
  const offsetMinutes = (tzH.startsWith('-') ? -1 : 1) * (Math.abs(Number(tzH)) * 60 + Number(tzM))
  const utc = Date.UTC(year, monthIndex, Number(day), Number(hh), Number(mm), Number(ss)) - offsetMinutes * 60_000
  return new Date(utc).toISOString()
}

function parseBulletins(xml: string): Bulletin[] {
  const items: Bulletin[] = []
  const now = Date.now()
  const blocks = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? []

  for (const block of blocks.slice(0, 12)) {
    const title = block.match(/<title>([\s\S]*?)<\/title>/i)?.[1]
    const link = block.match(/<link>([\s\S]*?)<\/link>/i)?.[1]
    const pubDate = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i)?.[1]
    const description = block.match(/<description>([\s\S]*?)<\/description>/i)?.[1]

    if (!title || !link) continue
    const cleanLink = safeHttpUrl(stripTags(link), '')
    if (!cleanLink) continue
    const publishedAt = parseRssDate(stripTags(pubDate ?? '')) ?? new Date(now).toISOString()

    items.push({
      id: cleanLink,
      title: stripTags(title).slice(0, 200),
      link: cleanLink,
      publishedAt,
      summary: stripTags(description ?? '').slice(0, 280),
      ageDays: Math.max(0, Math.floor((now - new Date(publishedAt).getTime()) / DAY_MS)),
    })
  }

  return items
}

type KevResult = { feed: RawKevFeed; origin: 'live' | 'snapshot' }
type BulletinsResult = { items: Bulletin[]; origin: 'live' | 'snapshot' }

type CacheSlot<T> = { data: T | null; expiresAt: number; pending: Promise<T> | null }

type FeedCacheState = {
  kev: CacheSlot<KevResult> | null
  bulletins: CacheSlot<BulletinsResult> | null
}

declare global {
  // eslint-disable-next-line no-var
  var __cyvoraFeedCache: FeedCacheState | undefined
}

function feedCache() {
  if (!globalThis.__cyvoraFeedCache) {
    globalThis.__cyvoraFeedCache = { kev: null, bulletins: null }
  }
  return globalThis.__cyvoraFeedCache
}

function snapshotKev(): KevResult {
  return { feed: kevSnapshot as unknown as RawKevFeed, origin: 'snapshot' }
}

function snapshotBulletins(): BulletinsResult {
  const items = (
    bulletinsSnapshot as { id: string; title: string; link: string; publishedAt: string; summary: string }[]
  ).map((item) => ({
    ...item,
    ageDays: Math.max(0, Math.floor((Date.now() - new Date(item.publishedAt).getTime()) / DAY_MS)),
  }))
  return { items, origin: 'snapshot' }
}

async function fetchKevFeed(): Promise<KevResult> {
  const cache = feedCache()
  const now = Date.now()
  if (cache.kev?.data && cache.kev.expiresAt > now) return cache.kev.data
  if (cache.kev?.pending) return cache.kev.pending

  const pending = (async (): Promise<KevResult> => {
    try {
      const response = await fetch(KEV_FEED_URL, {
        cache: 'no-store',
        headers: { accept: 'application/json' },
      })
      if (!response.ok) throw new Error(`KEV feed responded ${response.status}`)
      const data = (await response.json()) as RawKevFeed
      if (!Array.isArray(data.vulnerabilities) || data.vulnerabilities.length === 0) {
        throw new Error('KEV feed returned no vulnerabilities')
      }
      return { feed: data, origin: 'live' }
    } catch (error) {
      console.error('[cyvora] CISA KEV feed unavailable, using bundled snapshot', error)
      return snapshotKev()
    }
  })()

  cache.kev = { data: cache.kev?.data ?? null, expiresAt: cache.kev?.expiresAt ?? 0, pending }
  const result = await pending
  cache.kev = {
    data: result,
    expiresAt: Date.now() + (result.origin === 'live' ? 3_600_000 : 300_000),
    pending: null,
  }
  return result
}

async function fetchBulletins(): Promise<BulletinsResult> {
  const cache = feedCache()
  const now = Date.now()
  if (cache.bulletins?.data && cache.bulletins.expiresAt > now) return cache.bulletins.data
  if (cache.bulletins?.pending) return cache.bulletins.pending

  const pending = (async (): Promise<BulletinsResult> => {
    try {
      const response = await fetch(CISA_RSS_URL, {
        cache: 'no-store',
        headers: { accept: 'application/rss+xml, application/xml, text/xml' },
      })
      if (!response.ok) throw new Error(`CISA RSS responded ${response.status}`)
      const xml = await response.text()
      const parsed = parseBulletins(xml)
      if (parsed.length === 0) throw new Error('CISA RSS returned no items')
      return { items: parsed, origin: 'live' }
    } catch (error) {
      console.error('[cyvora] CISA advisory RSS unavailable, using bundled snapshot', error)
      return snapshotBulletins()
    }
  })()

  cache.bulletins = { data: cache.bulletins?.data ?? null, expiresAt: cache.bulletins?.expiresAt ?? 0, pending }
  const result = await pending
  cache.bulletins = {
    data: result,
    expiresAt: Date.now() + (result.origin === 'live' ? 1_800_000 : 300_000),
    pending: null,
  }
  return result
}

export const getAdvisoryDataset = cache(async (): Promise<AdvisoryDataset> => {
  const [kev, bulletins] = await Promise.all([fetchKevFeed(), fetchBulletins()])

  try {
    return buildDataset(kev.feed, kev.origin, bulletins)
  } catch (error) {
    console.error('[cyvora] Live advisory data could not be normalized, using snapshot', error)
    return snapshotDataset()
  }
})

export function findAdvisoryByCve(dataset: AdvisoryDataset, query: string) {
  const normalized = query.trim().toUpperCase()
  if (!normalized) return null
  return dataset.all.find((advisory) => advisory.id.toUpperCase() === normalized) ?? null
}
