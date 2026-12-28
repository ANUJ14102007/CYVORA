'use client'

import { useActionState, useEffect, useRef } from 'react'
import { useFormStatus } from 'react-dom'
import { Button } from '@/components/ui/button'
import { CheckIcon, PlusIcon, ReportIcon } from '@/components/icons'
import {
  addEntryAction,
  generateReportAction,
  updateIncidentAction,
  type FormState,
} from '@/lib/incidents/actions'
import {
  ENTRY_KIND_LABELS,
  INCIDENT_SEVERITIES,
  INCIDENT_STATUSES,
  MANUAL_ENTRY_KINDS,
  SEVERITY_LABELS,
  STATUS_LABELS,
  type IncidentSeverity,
  type IncidentStatus,
} from '@/lib/incidents/types'

function SaveStatusButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" variant="primary" size="sm" disabled={pending}>
      {pending ? 'Saving…' : 'Save changes'}
    </Button>
  )
}

export function IncidentStatusForm({
  incidentId,
  status,
  severity,
}: {
  incidentId: string
  status: IncidentStatus
  severity: IncidentSeverity
}) {
  const [state, formAction] = useActionState<FormState, FormData>(updateIncidentAction, {})

  return (
    <section className="glass rounded-glass p-5" aria-labelledby="update-record-title">
      <p className="text-eyebrow">Triage</p>
      <h2 id="update-record-title" className="mt-1 font-serif text-lg font-semibold tracking-tight">
        Status &amp; severity
      </h2>
      <form action={formAction} key={`${status}-${severity}`} className="mt-4">
        <input type="hidden" name="incidentId" value={incidentId} />
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="record-status" className="block text-xs font-semibold text-foreground">
              Status
            </label>
            <select
              id="record-status"
              name="status"
              defaultValue={status}
              className="focus-ring mt-1.5 w-full rounded-xl border border-border bg-background-elevated px-3 py-2 text-sm text-foreground"
            >
              {INCIDENT_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {STATUS_LABELS[value]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="record-severity" className="block text-xs font-semibold text-foreground">
              Severity
            </label>
            <select
              id="record-severity"
              name="severity"
              defaultValue={severity}
              className="focus-ring mt-1.5 w-full rounded-xl border border-border bg-background-elevated px-3 py-2 text-sm text-foreground"
            >
              {INCIDENT_SEVERITIES.map((value) => (
                <option key={value} value={value}>
                  {SEVERITY_LABELS[value]}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
          <SaveStatusButton />
          {state.ok && state.message ? (
            <p className="inline-flex items-center gap-1.5 text-[11px] text-primary" role="status">
              <CheckIcon className="size-3.5" />
              {state.message}
            </p>
          ) : null}
          {state.error ? (
            <p className="text-[11px] text-danger" role="alert">
              {state.error}
            </p>
          ) : null}
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
          Status and severity changes are written to the timeline automatically as decision entries.
        </p>
      </form>
    </section>
  )
}

function SaveEntryButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" variant="primary" size="md" disabled={pending}>
      <PlusIcon className="size-4" />
      {pending ? 'Saving entry…' : 'Add to record'}
    </Button>
  )
}

export function AddEntryForm({ incidentId }: { incidentId: string }) {
  const [state, formAction] = useActionState<FormState, FormData>(addEntryAction, {})
  const formRef = useRef<HTMLFormElement | null>(null)

  useEffect(() => {
    if (state.ok && state.stamp) {
      formRef.current?.reset()
    }
  }, [state.ok, state.stamp])

  return (
    <form action={formAction} ref={formRef} className="border-t border-border/60 pt-5">
      <input type="hidden" name="incidentId" value={incidentId} />
      <label htmlFor="entry-body" className="block text-sm font-semibold text-foreground">
        Add to the record
      </label>
      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
        Record facts separately from guesses: use Findings for observations, Actions for what you did,
        Decisions for approvals or status calls, and Notes for open questions. Never paste passwords, keys
        or personal data.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-[170px_1fr]">
        <div>
          <label htmlFor="entry-kind" className="block text-xs font-semibold text-foreground">
            Entry type
          </label>
          <select
            id="entry-kind"
            name="kind"
            defaultValue="finding"
            className="focus-ring mt-1.5 w-full rounded-xl border border-border bg-background-elevated px-3 py-2 text-sm text-foreground"
          >
            {MANUAL_ENTRY_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {ENTRY_KIND_LABELS[kind]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="entry-body" className="sr-only">
            Entry details
          </label>
          <textarea
            id="entry-body"
            name="body"
            rows={4}
            required
            minLength={4}
            maxLength={4000}
            placeholder="What did you observe or do? Include time and source where you can."
            className="focus-ring w-full resize-y rounded-xl border border-border bg-background-elevated/70 px-3.5 py-2.5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground"
          />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <SaveEntryButton />
        {state.ok && state.message ? (
          <p className="inline-flex items-center gap-1.5 text-[11px] text-primary" role="status">
            <CheckIcon className="size-3.5" />
            {state.message}
          </p>
        ) : null}
        {state.error ? (
          <p className="text-[11px] text-danger" role="alert">
            {state.error}
          </p>
        ) : null}
      </div>
    </form>
  )
}

function GenerateReportSubmit({ hasReport }: { hasReport: boolean }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" variant={hasReport ? 'glass' : 'primary'} disabled={pending}>
      <ReportIcon className="size-4" />
      {pending ? 'Generating…' : hasReport ? 'Regenerate report' : 'Generate report'}
    </Button>
  )
}

export function GenerateReportButton({
  incidentId,
  hasReport,
}: {
  incidentId: string
  hasReport: boolean
}) {
  const [state, formAction] = useActionState<FormState, FormData>(generateReportAction, {})

  return (
    <div className="flex flex-col gap-2">
      <form action={formAction}>
        <input type="hidden" name="incidentId" value={incidentId} />
        <GenerateReportSubmit hasReport={hasReport} />
      </form>
      {state.error ? (
        <p className="text-[11px] text-danger" role="alert">
          {state.error}
        </p>
      ) : null}
    </div>
  )
}
