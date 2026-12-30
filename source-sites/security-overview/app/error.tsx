'use client'

import { Button } from '@/components/ui/button'
import { RefreshIcon } from '@/components/icons'

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <section className="glass specular w-full max-w-lg rounded-glass p-8 text-center" role="alert">
        <p className="text-eyebrow">Something went wrong</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight">This view could not load</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Your workspace data is safe. The page hit an unexpected error — try again, or return to the
          overview while the issue clears.
        </p>
        <div className="mt-6 flex justify-center">
          <Button variant="primary" onClick={() => reset()}>
            <RefreshIcon className="size-4" />
            Try again
          </Button>
        </div>
      </section>
    </div>
  )
}
