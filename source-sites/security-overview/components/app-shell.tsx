'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import {
  AssistantIcon,
  IncidentsIcon,
  LearnIcon,
  OverviewIcon,
  ShieldCheckIcon,
} from '@/components/icons'
import { LogoMark } from '@/components/logo'
import { PerfModeProvider, type PerfMode } from '@/components/perf-mode'
import { PerfToggle } from '@/components/perf-toggle'

const NAV = [
  { href: '/monitoring', label: 'Live monitoring', hint: 'Website availability', icon: ShieldCheckIcon },
  { href: '/', label: 'Overview', hint: 'Signals & readiness', icon: OverviewIcon },
  { href: '/learn', label: 'Learning lab', hint: 'Synthetic scenarios', icon: LearnIcon },
  { href: '/incidents', label: 'Incidents', hint: 'Document & respond', icon: IncidentsIcon },
  { href: '/assistant', label: 'AI assistant', hint: 'Grounded explainer', icon: AssistantIcon },
]

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function AppShell({
  children,
  initialPerf = 'full',
}: {
  children: ReactNode
  initialPerf?: PerfMode
}) {
  const pathname = usePathname() ?? '/'

  return (
    <PerfModeProvider initialMode={initialPerf}>
      <div className="relative min-h-dvh">
      <aside
        data-app-chrome
        className="fixed inset-y-0 left-0 z-40 hidden w-[272px] flex-col gap-6 border-r border-border/70 bg-[#041018]/60 px-5 py-6 backdrop-blur-2xl lg:flex"
      >
        <Link href="/" className="focus-ring group flex items-center gap-3 rounded-2xl px-1 py-1">
          <LogoMark className="size-10 shrink-0 transition group-hover:scale-[1.04]" />
          <span className="flex flex-col">
            <span className="font-serif text-lg font-semibold leading-none tracking-[0.24em] text-foreground">
              CYVORA
            </span>
            <span className="mt-1.5 text-[11px] font-medium tracking-[0.08em] text-muted-foreground">
              Defensive security workspace
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="flex flex-col gap-1.5">
          <p className="text-eyebrow mb-2 px-1">Workspace</p>
          {NAV.map((item) => {
            const active = isActive(pathname, item.href)
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`focus-ring group flex items-center gap-3 rounded-2xl px-3 py-2.5 transition ${
                  active
                    ? 'glass text-foreground'
                    : 'text-muted-foreground hover:bg-surface hover:text-foreground'
                }`}
              >
                <span
                  className={`flex size-8 shrink-0 items-center justify-center rounded-xl border transition ${
                    active
                      ? 'border-primary/40 bg-primary/12 text-primary'
                      : 'border-border bg-surface text-muted-foreground group-hover:text-foreground'
                  }`}
                >
                  <Icon className="size-[18px]" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-semibold leading-tight">{item.label}</span>
                  <span className="text-[11px] leading-tight text-muted-foreground">{item.hint}</span>
                </span>
                {active ? (
                  <span className="animate-pulse-soft size-1.5 rounded-full bg-primary" aria-hidden="true" />
                ) : null}
              </Link>
            )
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-3">
          <div className="glass-inset rounded-2xl px-3.5 py-3">
            <div className="flex items-center gap-2 text-[12px] font-semibold text-foreground">
              <ShieldCheckIcon className="size-4 text-primary" />
              Evidence-led by design
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
              Simulations are labelled synthetic. Public advisories are attributed to their source.
              CYVORA does not connect to live networks.
            </p>
          </div>
          <PerfToggle />
          <p className="px-1 text-[10px] uppercase tracking-[0.16em] text-muted-foreground/80">
            UNIVION 2027 · Concept build
          </p>
        </div>
      </aside>

      <header
        data-app-chrome
        className="sticky top-0 z-40 flex items-center justify-between border-b border-border/70 bg-[#041018]/70 px-4 py-3 backdrop-blur-2xl sm:px-6 lg:hidden"
      >
        <Link href="/" className="focus-ring flex items-center gap-2.5 rounded-xl">
          <LogoMark className="size-8" />
          <span className="font-serif text-base font-semibold tracking-[0.22em]">CYVORA</span>
        </Link>
        <PerfToggle compact />
      </header>

      <div className="lg:pl-[272px]">
        <main
          id="main"
          className="mx-auto w-full max-w-[1280px] px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pb-20 lg:pt-10"
        >
          <nav aria-label="More CYVORA tools" className="mb-5 flex flex-wrap gap-3 text-sm">
            <a className="focus-ring rounded-xl border border-border px-4 py-2 text-primary" href="/workspace/cyvora.html">All 20 tools · Atlas · 3D Studio</a>
            <a className="focus-ring rounded-xl border border-border px-4 py-2 text-muted-foreground" href="https://anujgoyal-blue.vercel.app">Anuj’s portfolio ↗</a>
          </nav>
          {children}
        </main>
      </div>

      <nav
        data-app-chrome
        aria-label="Primary mobile"
        className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 gap-1 rounded-3xl border border-border/80 bg-[#041018]/85 p-1.5 backdrop-blur-2xl lg:hidden"
      >
        {NAV.map((item) => {
          const active = isActive(pathname, item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={`focus-ring flex flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[10px] font-semibold transition ${
                active ? 'bg-primary/12 text-primary' : 'text-muted-foreground'
              }`}
            >
              <Icon className="size-5" />
              {item.href === "/monitoring" ? "Monitor" : item.label}
            </Link>
          )
        })}
      </nav>
      </div>
    </PerfModeProvider>
  )
}
