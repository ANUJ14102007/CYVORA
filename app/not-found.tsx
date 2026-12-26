import Link from 'next/link'
import { buttonClass } from '@/components/ui/button'
import { ArrowRightIcon } from '@/components/icons'

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <section className="glass specular w-full max-w-lg rounded-glass p-8 text-center">
        <p className="text-eyebrow">404 · not found</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight">This record is not here</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
          The page or incident record you asked for does not exist in this workspace, or it belongs to a
          different browser session&apos;s workspace.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className={buttonClass('primary', 'md')}>
            Defensive overview
            <ArrowRightIcon className="size-4" />
          </Link>
          <Link href="/incidents" className={buttonClass('glass', 'md')}>
            Incident board
          </Link>
        </div>
      </section>
    </div>
  )
}
