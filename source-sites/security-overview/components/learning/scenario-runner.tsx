'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useActionState, useState, useTransition } from 'react'
import { useFormStatus } from 'react-dom'
import { Badge, type BadgeTone } from '@/components/ui/badge'
import { Button, buttonClass } from '@/components/ui/button'
import {
  AlertIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CloseIcon,
  LearnIcon,
  RefreshIcon,
  ReportIcon,
} from '@/components/icons'
import { resetScenarioProgress, submitScenarioStep } from '@/lib/learning/actions'
import type { Scenario, ScenarioArtifact } from '@/lib/learning/scenarios'
import { createTrainingIncidentAction, type FormState } from '@/lib/incidents/actions'
import { findGlossaryTerm } from '@/lib/glossary'

export type RunnerProgress = {
  stepIndex: number
  score: number
  completed: boolean
}

type AnswerRecord = { optionId: string; correct: boolean }

const DIFFICULTY_TONE: Record<Scenario['difficulty'], BadgeTone> = {
  Starter: 'primary',
  Intermediate: 'warning',
  Advanced: 'danger',
}

function ArtifactView({ artifact }: { artifact: ScenarioArtifact }) {
  return (
    <figure className="sim-frame overflow-hidden rounded-panel">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-warning/25 bg-warning/5 px-4 py-2.5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-warning">
          {artifact.label}
        </span>
        <Badge tone="sim">Synthetic data</Badge>
      </figcaption>
      <div className="space-y-2.5 px-4 py-4">
        {artifact.lines.map((line, index) =>
          line.label ? (
            <div key={index} className="grid gap-1 sm:grid-cols-[92px_1fr] sm:gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                {line.label}
              </span>
              <span className="whitespace-pre-wrap break-words font-mono text-[12.5px] leading-relaxed text-foreground">
                {line.text}
              </span>
            </div>
          ) : (
            <p
              key={index}
              className="whitespace-pre-wrap break-words border-t border-warning/15 pt-2.5 font-mono text-[12.5px] leading-relaxed text-foreground first:border-t-0 first:pt-0"
            >
              {line.text}
            </p>
          ),
        )}
      </div>
    </figure>
  )
}

function LogTrainingSubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" variant="primary" disabled={pending}>
      <ReportIcon className="size-4" />
      {pending ? 'Creating record…' : 'Log as training incident'}
    </Button>
  )
}

function LogTrainingIncidentForm({ slug }: { slug: string }) {
  const [state, formAction] = useActionState<FormState, FormData>(createTrainingIncidentAction, {})

  return (
    <div className="flex flex-col gap-2">
      <form action={formAction}>
        <input type="hidden" name="slug" value={slug} />
        <LogTrainingSubmitButton />
      </form>
      {state.error ? (
        <p className="text-xs text-danger" role="alert">
          {state.error}
        </p>
      ) : null}
    </div>
  )
}

function ConceptLink({ conceptSlug }: { conceptSlug: string }) {
  const term = findGlossaryTerm(conceptSlug)
  if (!term) return null
  return (
    <Link
      href={`/assistant?q=${encodeURIComponent(`Explain ${term.term} in plain language`)}`}
      className="focus-ring inline-flex items-center gap-1.5 rounded text-xs font-semibold text-primary hover:underline"
    >
      <LearnIcon className="size-3.5" />
      Concept: {term.term} — ask the assistant
    </Link>
  )
}

export function ScenarioRunner({
  scenario,
  initial,
  progressAvailable,
}: {
  scenario: Scenario
  initial: RunnerProgress
  progressAvailable: boolean
}) {
  const router = useRouter()
  const totalSteps = scenario.steps.length
  const startingStep = Math.min(initial.stepIndex, totalSteps)

  const [stepIndex, setStepIndex] = useState(startingStep)
  const [score, setScore] = useState(initial.score)
  const [completed, setCompleted] = useState(initial.completed || startingStep >= totalSteps)
  const [answers, setAnswers] = useState<Record<number, AnswerRecord>>({})
  const [selected, setSelected] = useState<string | null>(null)
  const [revealed, setRevealed] = useState<{ optionId: string; correct: boolean } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const [resetting, startReset] = useTransition()

  const step = scenario.steps[Math.min(stepIndex, totalSteps - 1)]
  const hasSavedProgress = stepIndex > 0 || score > 0 || completed

  function checkReasoning() {
    if (!selected || pending || revealed) return
    setError(null)
    const currentStepIndex = stepIndex
    const chosen = selected
    const chosenOption = scenario.steps[currentStepIndex]?.options.find((option) => option.id === chosen)

    startTransition(async () => {
      const result = await submitScenarioStep({
        slug: scenario.slug,
        stepIndex: currentStepIndex,
        optionId: chosen,
      })

      if (!result.ok) {
        setError(result.error)
        return
      }

      setScore(result.score)

      if (result.stale) {
        setStepIndex(Math.min(result.nextStep, totalSteps))
        setSelected(null)
        setRevealed(null)
        if (result.completed) setCompleted(true)
        setError('Your saved progress was out of date and has been refreshed. Review the current state and continue.')
        router.refresh()
        return
      }

      setAnswers((previous) => ({
        ...previous,
        [currentStepIndex]: { optionId: chosen, correct: result.correct },
      }))
      setRevealed({ optionId: chosen, correct: result.correct ?? Boolean(chosenOption?.correct) })
    })
  }

  function advance() {
    if (!revealed) return
    if (stepIndex + 1 >= totalSteps) {
      setCompleted(true)
      router.refresh()
      return
    }
    setStepIndex((value) => value + 1)
    setSelected(null)
    setRevealed(null)
    setError(null)
  }

  function handleReset() {
    setError(null)
    startReset(async () => {
      const result = await resetScenarioProgress(scenario.slug)
      if (!result.ok) {
        setError(result.error ?? 'Progress could not be reset.')
        return
      }
      setStepIndex(0)
      setScore(0)
      setCompleted(false)
      setAnswers({})
      setSelected(null)
      setRevealed(null)
      router.refresh()
    })
  }

  if (completed) {
    const percent = totalSteps > 0 ? Math.round((score / totalSteps) * 100) : 0
    const summary =
      score === totalSteps
        ? 'Every decision matched the recommended path. Try explaining the reasoning out loud to someone else.'
        : score >= Math.ceil(totalSteps * 0.66)
          ? 'Strong run. Read the steps you missed below — the reasoning matters more than the score.'
          : 'Worth revisiting. Read each takeaway, then run the scenario again and notice what you would do differently.'
    const allAnswered = Object.keys(answers).length === totalSteps

    return (
      <div className="space-y-5">
        <section className="glass specular animate-rise rounded-glass p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-eyebrow">Debrief</p>
              <h2 className="mt-1 font-serif text-2xl font-semibold tracking-tight">
                {score === totalSteps ? 'Clean run' : 'Your debrief'}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">{summary}</p>
            </div>
            <div className="text-right">
              <p className="font-serif text-5xl font-semibold leading-none text-primary text-shadow-glow">
                {score}
                <span className="text-2xl text-muted-foreground">/{totalSteps}</span>
              </p>
              <p className="mt-2 text-xs text-muted-foreground">{percent}% recommended decisions</p>
            </div>
          </div>

          <div className="mt-5 h-2 overflow-hidden rounded-full bg-surface-strong" aria-hidden="true">
            <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <LogTrainingIncidentForm slug={scenario.slug} />
            <Button variant="glass" onClick={handleReset} disabled={resetting}>
              <RefreshIcon className="size-4" />
              {resetting ? 'Resetting…' : 'Run this scenario again'}
            </Button>
            <Link href="/learn" className={buttonClass('quiet')}>
              <ArrowLeftIcon className="size-4" />
              Back to Learning lab
            </Link>
          </div>
          {error ? (
            <p className="mt-3 text-xs text-danger" role="alert">
              {error}
            </p>
          ) : null}
          <p className="mt-3 text-[11px] text-muted-foreground">
            {progressAvailable
              ? 'Your result is saved to this workspace. Logging a training incident creates a record that is clearly marked synthetic.'
              : 'Result saving is unavailable right now, so this debrief only exists on this screen.'}
          </p>
        </section>

        <section className="glass rounded-glass p-5 sm:p-6" aria-labelledby="debrief-review-title">
          <p className="text-eyebrow">Step review</p>
          <h2 id="debrief-review-title" className="mt-1 font-serif text-xl font-semibold tracking-tight">
            Recommended reasoning, step by step
          </h2>
          <ol className="mt-5 space-y-4">
            {scenario.steps.map((scenarioStep, index) => {
              const best = scenarioStep.options.find((option) => option.correct)
              const answer = answers[index]
              return (
                <li key={scenarioStep.id} className="glass-inset rounded-panel px-4 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-muted-foreground">
                      Step {index + 1}
                    </span>
                    <p className="text-sm font-semibold text-foreground">{scenarioStep.heading}</p>
                    {answer ? (
                      <Badge tone={answer.correct ? 'primary' : 'danger'} className="ml-auto">
                        {answer.correct ? 'You chose the recommended path' : 'Another option was recommended'}
                      </Badge>
                    ) : !allAnswered ? null : (
                      <Badge tone="neutral" className="ml-auto">
                        Completed earlier
                      </Badge>
                    )}
                  </div>
                  {best ? (
                    <p className="mt-2.5 flex items-start gap-2 text-[13px] leading-relaxed text-foreground">
                      <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>
                        <span className="font-semibold">Recommended: </span>
                        {best.label}
                      </span>
                    </p>
                  ) : null}
                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                    {scenarioStep.takeaway}
                  </p>
                  <div className="mt-2.5">
                    <ConceptLink conceptSlug={scenarioStep.conceptSlug} />
                  </div>
                </li>
              )
            })}
          </ol>
        </section>

        <section className="glass rounded-glass p-5 sm:p-6" aria-labelledby="debrief-notes-title">
          <p className="text-eyebrow">Why it matters</p>
          <h2 id="debrief-notes-title" className="mt-1 font-serif text-xl font-semibold tracking-tight">
            Debrief notes
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {scenario.debrief.map((note) => (
              <div key={note.heading} className="glass-soft rounded-panel p-4">
                <h3 className="text-sm font-semibold text-foreground">{note.heading}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{note.body}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="grid gap-5 xl:grid-cols-12">
      <div className="space-y-5 xl:col-span-8">
        <section
          className="glass specular animate-rise rounded-glass p-5 sm:p-6"
          aria-labelledby="scenario-step-title"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-eyebrow">
              Step {stepIndex + 1} of {totalSteps}
            </p>
            <div className="flex items-center gap-2" aria-hidden="true">
              {scenario.steps.map((item, index) => (
                <span
                  key={item.id}
                  className={`h-1.5 rounded-full transition-all ${
                    index < stepIndex
                      ? 'w-5 bg-primary/70'
                      : index === stepIndex
                        ? 'w-8 bg-primary'
                        : 'w-5 bg-surface-strong'
                  }`}
                />
              ))}
            </div>
          </div>

          <h2 id="scenario-step-title" className="mt-3 font-serif text-2xl font-semibold tracking-tight">
            {step.heading}
          </h2>
          <p className="mt-1.5 text-[15px] leading-relaxed text-foreground">{step.prompt}</p>

          {step.artifact ? (
            <div className="mt-5">
              <ArtifactView artifact={step.artifact} />
            </div>
          ) : null}

          <fieldset className="mt-5" disabled={Boolean(revealed) || pending}>
            <legend className="sr-only">{step.prompt}</legend>
            <div className="flex flex-col gap-2.5">
              {step.options.map((option) => {
                const isSelected = selected === option.id
                const isRevealed = Boolean(revealed)
                const isCorrectOption = option.correct
                const showCorrect = isRevealed && isCorrectOption
                const showWrong = isRevealed && isSelected && !isCorrectOption

                return (
                  <label
                    key={option.id}
                    className={`focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background flex cursor-pointer items-start gap-3 rounded-panel border px-4 py-3.5 transition ${
                      showCorrect
                        ? 'border-primary/60 bg-primary/10'
                        : showWrong
                          ? 'border-danger/60 bg-danger/10'
                          : isSelected
                            ? 'border-primary/50 bg-primary/8'
                            : 'border-border bg-background/30 hover:border-border-strong hover:bg-surface'
                    } ${isRevealed && !showCorrect && !showWrong ? 'opacity-60' : ''}`}
                  >
                    <input
                      type="radio"
                      name={`step-${step.id}`}
                      value={option.id}
                      checked={isSelected}
                      onChange={() => setSelected(option.id)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border transition ${
                        showCorrect
                          ? 'border-primary bg-primary text-primary-foreground'
                          : showWrong
                            ? 'border-danger bg-danger text-danger-foreground'
                            : isSelected
                              ? 'border-primary bg-primary'
                              : 'border-border-strong bg-transparent'
                      }`}
                    >
                      {showCorrect ? (
                        <CheckIcon className="size-3" />
                      ) : showWrong ? (
                        <CloseIcon className="size-3" />
                      ) : isSelected ? (
                        <span className="size-1.5 rounded-full bg-primary-foreground" />
                      ) : null}
                    </span>
                    <span className="min-w-0 flex-1 text-sm leading-relaxed text-foreground">
                      {option.label}
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          {revealed ? (
            <div
              role="status"
              className={`mt-5 rounded-panel border px-4 py-4 ${
                revealed.correct
                  ? 'border-primary/40 bg-primary/8'
                  : 'border-warning/40 bg-warning/8'
              }`}
            >
              <div className="flex items-center gap-2">
                {revealed.correct ? (
                  <CheckIcon className="size-4 text-primary" />
                ) : (
                  <AlertIcon className="size-4 text-warning" />
                )}
                <p className="text-sm font-semibold text-foreground">
                  {revealed.correct ? 'Recommended reasoning' : 'Not the recommended path'}
                </p>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-foreground">
                {step.options.find((option) => option.id === revealed.optionId)?.feedback}
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                <span className="font-semibold text-foreground">Takeaway: </span>
                {step.takeaway}
              </p>
              <div className="mt-3">
                <ConceptLink conceptSlug={step.conceptSlug} />
              </div>
            </div>
          ) : null}

          {error ? (
            <p className="mt-4 text-xs text-danger" role="alert">
              {error}
            </p>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {revealed ? (
              <Button variant="primary" onClick={advance}>
                {stepIndex + 1 >= totalSteps ? 'Finish & see debrief' : 'Next step'}
                <ArrowRightIcon className="size-4" />
              </Button>
            ) : (
              <Button variant="primary" onClick={checkReasoning} disabled={!selected || pending}>
                {pending ? 'Checking…' : 'Check reasoning'}
                <ArrowRightIcon className="size-4" />
              </Button>
            )}
            {hasSavedProgress ? (
              <Button variant="quiet" size="sm" onClick={handleReset} disabled={resetting || pending}>
                <RefreshIcon className="size-3.5" />
                {resetting ? 'Resetting…' : 'Restart scenario'}
              </Button>
            ) : null}
          </div>
          {!revealed && !selected ? (
            <p className="mt-3 text-[11px] text-muted-foreground">
              Choose the option you would actually take. Feedback arrives after you check your reasoning.
            </p>
          ) : null}
        </section>
      </div>

      <aside className="flex flex-col gap-5 xl:col-span-4">
        <section className="glass rounded-glass p-5">
          <p className="text-eyebrow">Scenario brief</p>
          <h2 className="mt-1 font-serif text-lg font-semibold tracking-tight">{scenario.title}</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{scenario.summary}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone={DIFFICULTY_TONE[scenario.difficulty]}>{scenario.difficulty}</Badge>
            <Badge tone="neutral">{scenario.focus}</Badge>
            <Badge tone="sim">Synthetic</Badge>
          </div>
          <h3 className="mt-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            You will practise
          </h3>
          <ul className="mt-2.5 space-y-2">
            {scenario.objectives.map((objective) => (
              <li key={objective} className="flex items-start gap-2 text-[13px] leading-relaxed text-foreground">
                <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                {objective}
              </li>
            ))}
          </ul>
        </section>

        <section className="glass rounded-glass p-5" aria-labelledby="scenario-steps-title">
          <div className="flex items-center justify-between">
            <h2 id="scenario-steps-title" className="text-eyebrow">
              Your walkthrough
            </h2>
            <span className="font-mono text-[11px] text-muted-foreground">
              {score} correct so far
            </span>
          </div>
          <ol className="mt-3 space-y-1.5">
            {scenario.steps.map((item, index) => {
              const done = index < stepIndex
              const current = index === stepIndex
              return (
                <li
                  key={item.id}
                  aria-current={current ? 'step' : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] ${
                    current
                      ? 'bg-primary/10 font-semibold text-foreground'
                      : 'text-muted-foreground'
                  }`}
                >
                  <span
                    className={`flex size-6 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] ${
                      done
                        ? 'border-primary/50 bg-primary/15 text-primary'
                        : current
                          ? 'border-primary text-primary'
                          : 'border-border text-muted-foreground'
                    }`}
                  >
                    {done ? <CheckIcon className="size-3" /> : index + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{item.heading}</span>
                </li>
              )
            })}
          </ol>
          {!progressAvailable ? (
            <p className="mt-4 rounded-xl border border-warning/40 bg-warning/10 px-3 py-2 text-[11px] leading-relaxed text-warning">
              Progress storage is unavailable right now. You can still complete the scenario, but results
              will not be saved.
            </p>
          ) : null}
        </section>
      </aside>
    </div>
  )
}
