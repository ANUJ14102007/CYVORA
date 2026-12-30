import type { ReactNode } from 'react'

export type BadgeTone = 'neutral' | 'primary' | 'warning' | 'danger' | 'sim'

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'border-border bg-surface text-muted-foreground',
  primary: 'border-primary/30 bg-primary/10 text-primary',
  warning: 'border-warning/40 bg-warning/10 text-warning',
  danger: 'border-danger/40 bg-danger/10 text-danger',
  sim: 'border-warning/50 border-dashed bg-warning/10 text-warning',
}

const dotClasses: Record<BadgeTone, string> = {
  neutral: 'bg-muted-foreground',
  primary: 'bg-primary',
  warning: 'bg-warning',
  danger: 'bg-danger',
  sim: 'bg-warning',
}

export function Badge({
  tone = 'neutral',
  children,
  dot = false,
  className = '',
}: {
  tone?: BadgeTone
  children: ReactNode
  dot?: boolean
  className?: string
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none tracking-wide ${toneClasses[tone]} ${className}`}
    >
      {dot ? <span className={`size-1.5 rounded-full ${dotClasses[tone]}`} aria-hidden="true" /> : null}
      {children}
    </span>
  )
}
