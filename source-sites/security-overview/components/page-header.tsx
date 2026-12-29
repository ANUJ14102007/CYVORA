import type { ReactNode } from 'react'

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string
  title: string
  description?: ReactNode
  children?: ReactNode
}) {
  return (
    <header className="animate-rise flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl space-y-3">
        <p className="text-eyebrow flex items-center gap-2">
          <span className="h-px w-6 bg-primary/60" aria-hidden="true" />
          {eyebrow}
        </p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-balance sm:text-[2.6rem] sm:leading-[1.08]">
          {title}
        </h1>
        {description ? (
          <p className="max-w-2xl text-[15px] leading-relaxed text-pretty text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2.5">{children}</div> : null}
    </header>
  )
}
