import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHeader } from '@/components/page-header'
import { Badge, type BadgeTone } from '@/components/ui/badge'
import { buttonClass } from '@/components/ui/button'
import { ArrowRightIcon, CheckIcon, ClockIcon, LearnIcon } from '@/components/icons'
import { getLearningProgress } from '@/lib/learning/progress'
import { SCENARIOS, type ScenarioDifficulty } from '@/lib/learning/scenarios'
import { getWorkspaceId } from '@/lib/workspace'

export const metadata: Metadata = {
  title: 'Learning lab',
  description:
    'Short synthetic cybersecurity scenarios to rehearse defensive decisions: phishing and payment redirection, ransomware triage and MFA fatigue at the helpdesk.',
}

const DIFFICULTY_TONE: Record<ScenarioDifficulty, BadgeTone> = {
  Starter: 'primary',
  Intermediate: 'warning',
  Advanced: 'danger',
}

export default async function LearnPage() {
  const workspaceId = await getWorkspaceId()
  const { available, progress } = await getLearningProgress(workspaceId)

  const totalSteps = SCENARIOS.reduce((sum, scenario) => sum + scenario.steps.length, 0)
  const completedCount = SCENARIOS.filter((scenario) => progress[scenario.slug]?.completed).length
  const correctDecisions = SCENARIOS.reduce((sum, scenario) => {
    const record = progress[scenario.slug]
    return sum + (record ? Math.min(record.score, scenario.steps.length) : 0)
  }, 0)

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        eyebrow="Learning lab"
        title="Practice the decisions, not the panic"
        description="Three short scenarios built around situations people actually face: a payment redirection, a ransomware alert stream and a helpdesk call under pressure. Every detail is synthetic — nothing here touches a real system, account or network."
      >
        <Badge tone="sim" dot>
          All scenarios synthetic
        </Badge>
      </PageHeader>

      <section
        className="glass specular animate-rise flex flex-wrap items-center gap-x-8 gap-y-4 rounded-glass px-5 py-4 sm:px-6"
        aria-label="Your training progress"
        style={{ animationDelay: '60ms' }}
      >
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Scenarios completed
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold leading-none">
            {completedCount}
            <span className="text-base text-muted-foreground"> / {SCENARIOS.length}</span>
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Recommended decisions
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold leading-none">
            {correctDecisions}
            <span className="text-base text-muted-foreground"> / {totalSteps}</span>
          </p>
        </div>
        <div className="min-w-[200px] flex-1">
          <div className="h-2 overflow-hidden rounded-full bg-surface-strong" aria-hidden="true">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${totalSteps > 0 ? Math.round((correctDecisions / totalSteps) * 100) : 0}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            {available
              ? 'Progress is saved to this workspace and resumes where you stopped.'
              : 'Progress storage is unavailable right now — you can still run scenarios, but results will not be saved.'}
          </p>
        </div>
      </section>

      <section aria-label="Scenarios" className="grid gap-5 lg:grid-cols-3">
        {SCENARIOS.map((scenario, index) => {
          const record = progress[scenario.slug]
          const steps = scenario.steps.length
          const answered = Math.min(record?.stepIndex ?? 0, steps)
          const completed = Boolean(record?.completed) || answered >= steps
          const started = answered > 0 && !completed

          return (
            <article
              key={scenario.slug}
              className="glass glass-hover animate-rise flex flex-col rounded-glass p-5 sm:p-6"
              style={{ animationDelay: `${120 + index * 70}ms` }}
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={DIFFICULTY_TONE[scenario.difficulty]}>{scenario.difficulty}</Badge>
                <Badge tone="sim">Synthetic</Badge>
                <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <ClockIcon className="size-3.5" />
                  {scenario.minutes} min
                </span>
              </div>

              <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                {scenario.focus}
              </p>
              <h2 className="mt-1.5 font-serif text-xl font-semibold tracking-tight text-balance">
                {scenario.title}
              </h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{scenario.subtitle}</p>

              <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">{scenario.summary}</p>

              <div className="mt-5">
                {completed ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
                        <CheckIcon className="size-3.5" />
                        Completed
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {Math.min(record?.score ?? 0, steps)}/{steps} recommended
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-surface-strong" aria-hidden="true">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${Math.round((Math.min(record?.score ?? 0, steps) / steps) * 100)}%` }}
                      />
                    </div>
                  </div>
                ) : started ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-foreground">
                        In progress · step {answered + 1} of {steps}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {record?.score ?? 0}/{steps}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-surface-strong" aria-hidden="true">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${Math.round((answered / steps) * 100)}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    {steps} decisions · feedback after each choice
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 pt-1">
                <Link
                  href={`/learn/${scenario.slug}`}
                  className={buttonClass(completed || started ? 'glass' : 'primary', 'md')}
                >
                  {completed ? 'Open debrief' : started ? 'Continue scenario' : 'Start scenario'}
                  <ArrowRightIcon className="size-4" />
                </Link>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <LearnIcon className="size-3.5" />
                  {scenario.objectives.length} objectives
                </span>
              </div>
            </article>
          )
        })}
      </section>

      <section className="glass-soft rounded-glass px-5 py-4 text-[12px] leading-relaxed text-muted-foreground sm:px-6">
        <strong className="font-semibold text-foreground">A note on scope.</strong> These scenarios teach
        recognition, safe first actions and evidence habits for non-specialists and early-career defenders.
        They are not certified training and do not replace your organisation&apos;s own procedures, incident
        response plan or legal advice. No real mailboxes, hosts, accounts or networks are involved.
      </section>
    </div>
  )
}
