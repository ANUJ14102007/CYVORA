'use client'

import { usePerfMode } from '@/components/perf-mode'
import { BoltIcon } from '@/components/icons'

export function PerfToggle({ compact = false }: { compact?: boolean }) {
  const { lite, toggle } = usePerfMode()

  if (compact) {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={lite}
        aria-label="Low-resource mode"
        onClick={toggle}
        className={`focus-ring inline-flex size-9 items-center justify-center rounded-full border transition ${
          lite
            ? 'border-primary/50 bg-primary/15 text-primary'
            : 'border-border bg-surface text-muted-foreground'
        }`}
      >
        <BoltIcon className="size-[18px]" />
      </button>
    )
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={lite}
      onClick={toggle}
      className="focus-ring glass-inset flex w-full items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left transition hover:border-border-strong"
    >
      <span
        className={`flex size-7 shrink-0 items-center justify-center rounded-lg border transition ${
          lite
            ? 'border-primary/50 bg-primary/15 text-primary'
            : 'border-border bg-surface text-muted-foreground'
        }`}
      >
        <BoltIcon className="size-3.5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block whitespace-nowrap text-[12px] font-semibold leading-tight text-foreground">
          Low-resource mode
        </span>
        <span className="mt-0.5 block truncate text-[10.5px] leading-tight text-muted-foreground">
          {lite ? 'Effects paused' : 'Pause blur & 3D motion'}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`relative h-[18px] w-8 shrink-0 rounded-full border transition ${
          lite ? 'border-primary/60 bg-primary/30' : 'border-border bg-surface-strong'
        }`}
      >
        <span
          className={`absolute top-[2px] size-3 rounded-full transition-all ${
            lite ? 'left-[16px] bg-primary' : 'left-[3px] bg-muted-foreground'
          }`}
        />
      </span>
    </button>
  )
}
