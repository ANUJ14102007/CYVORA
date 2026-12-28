'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { useFormStatus } from 'react-dom'
import { Badge } from '@/components/ui/badge'
import { Button, buttonClass } from '@/components/ui/button'
import { CloseIcon, InfoIcon, PlusIcon } from '@/components/icons'
import { createIncidentAction, type FormState } from '@/lib/incidents/actions'
import { INCIDENT_SEVERITIES, SEVERITY_LABELS } from '@/lib/incidents/types'

function SubmitIncidentButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" variant="primary" disabled={pending}>
      <PlusIcon className="size-4" />
      {pending ? 'Creating record…' : 'Create incident'}
    </Button>
  )
}

export function NewIncidentPanel({
  total,
  open,
  simulations,
}: {
  total: number
  open: number
  simulations: number
}) {
  const [openForm, setOpenForm] = useState(false)
  const [state, formAction] = useActionState<FormState, FormData>(createIncidentAction, {})
  const firstFieldRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (openForm) firstFieldRef.current?.focus()
  }, [openForm])

  return (
    <section
      className="glass specular animate-rise rounded-glass p-5 sm:p-6"
      aria-label="Create an incident record"
      style={{ animationDelay: '60ms' }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && openForm) setOpenForm(false)
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Records
            </p>
            <p className="mt-0.5 font-serif text-2xl font-semibold leading-none">{total}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Open
            </p>
            <p className="mt-0.5 font-serif text-2xl font-semibold leading-none">{open}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Synthetic
            </p>
            <p className="mt-0.5 font-serif text-2xl font-semibold leading-none text-warning">
              {simulations}
            </p>
          </div>
          <p className="max-w-xs text-[11px] leading-relaxed text-muted-foreground">
            Manual records have no attached evidence. Track an advisory from the Overview, or finish a
            scenario in the Learning Lab, to create sourced or synthetic records automatically.
          </p>
        </div>

        <button
          type="button"
          className={buttonClass('primary', 'md')}
          onClick={() => setOpenForm((value) => !value)}
          aria-expanded={openForm}
          aria-controls="new-incident-form"
        >
          {openForm ? <CloseIcon className="size-4" /> : <PlusIcon className="size-4" />}
          {openForm ? 'Close form' : 'Log an incident'}
        </button>
      </div>

      {openForm ? (
        <form
          id="new-incident-form"
          action={formAction}
          className="glass-inset animate-rise mt-5 grid gap-4 rounded-panel p-4 sm:p-5 md:grid-cols-2"
        >
          <div className="md:col-span-2">
            <label htmlFor="incident-title" className="block text-xs font-semibold text-foreground">
              Title
            </label>
            <input
              ref={firstFieldRef}
              id="incident-title"
              name="title"
              type="text"
              required
              minLength={4}
              maxLength={140}
              placeholder="e.g. Suspicious invoice email from new supplier domain"
              className="focus-ring mt-1.5 w-full rounded-xl border border-border bg-background-elevated/70 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground"
              aria-describedby="incident-title-hint"
            />
            <p id="incident-title-hint" className="mt-1.5 text-[11px] text-muted-foreground">
              One sentence describing what was observed. Avoid names and personal data.
            </p>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="incident-summary" className="block text-xs font-semibold text-foreground">
              What do you know so far? <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <textarea
              id="incident-summary"
              name="summary"
              rows={3}
              maxLength={1200}
              placeholder="Facts only: what happened, when you noticed, which systems or people may be involved."
              className="focus-ring mt-1.5 w-full resize-y rounded-xl border border-border bg-background-elevated/70 px-3.5 py-2.5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <div>
            <label htmlFor="incident-severity" className="block text-xs font-semibold text-foreground">
              Initial severity
            </label>
            <select
              id="incident-severity"
              name="severity"
              defaultValue="medium"
              className="focus-ring mt-1.5 w-full rounded-xl border border-border bg-background-elevated px-3.5 py-2.5 text-sm text-foreground"
            >
              {INCIDENT_SEVERITIES.map((severity) => (
                <option key={severity} value={severity}>
                  {SEVERITY_LABELS[severity]}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              Severity can be changed later — changes are logged on the record.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 md:col-span-2">
            <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <InfoIcon className="size-3.5 shrink-0" />
              This record will start in Triage and belongs only to this workspace.
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <button type="button" className={buttonClass('quiet', 'md')} onClick={() => setOpenForm(false)}>
                Cancel
              </button>
              <SubmitIncidentButton />
            </div>
          </div>

          {state.error ? (
            <p className="text-xs text-danger md:col-span-2" role="alert">
              {state.error}
            </p>
          ) : null}
        </form>
      ) : null}
    </section>
  )
}
