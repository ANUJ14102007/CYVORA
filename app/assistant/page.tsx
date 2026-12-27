import type { Metadata } from 'next'
import Link from 'next/link'
import { AssistantChat } from '@/components/assistant/chat'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { AlertIcon, ExternalLinkIcon, LockIcon, RadioIcon } from '@/components/icons'
import { getAdvisoryDataset } from '@/lib/advisories'
import { formatDate } from '@/lib/format'
import { GLOSSARY } from '@/lib/glossary'

export const metadata: Metadata = {
  title: 'AI assistant',
  description:
    'A grounded defensive cybersecurity explainer: ask about a CISA advisory, a term or a suspicious message. Answers cite public data, refuse offensive requests and always need human review.',
}

const KEV_URL = 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog'

export default async function AssistantPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>
}) {
  const params = await searchParams
  const rawQuestion = Array.isArray(params.q) ? params.q[0] : params.q
  const initialQuestion = typeof rawQuestion === 'string' ? rawQuestion.slice(0, 300) : ''

  const dataset = await getAdvisoryDataset()
  const contextAdvisories = dataset.recent.slice(0, 5)
  const topAdvisory = contextAdvisories[0]

  const suggestedQuestions = [
    topAdvisory
      ? `What does ${topAdvisory.id} mean for my organisation?`
      : 'What does the latest CISA KEV addition mean for my organisation?',
    'Explain business email compromise in plain language',
    'What should I do about repeated MFA prompts I did not start?',
    'How do I document a suspicious email as evidence?',
  ]

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        eyebrow="AI assistant"
        title="A grounded defensive explainer"
        description="Ask about an exploited vulnerability, a security term or a suspicious message. Answers draw on CYVORA's curated glossary and the public CISA advisory list — and always end with a human-review reminder."
      >
        <Badge tone="sim" dot>
          Assistive · human review required
        </Badge>
      </PageHeader>

      <Link href="/voice" className="glass glass-hover focus-ring flex flex-wrap items-center justify-between gap-3 rounded-glass p-5">
        <span><strong className="text-primary">CYVORA Voice</strong><span className="ml-3 text-sm text-muted-foreground">Private microphone setup · real input levels · session controls</span></span>
        <span className="text-sm font-semibold">Open voice workspace ↗</span>
      </Link>
      <div className="grid gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <AssistantChat initialQuestion={initialQuestion} suggestedQuestions={suggestedQuestions} />
        </div>

        <aside className="flex flex-col gap-5 xl:col-span-4">
          <section className="glass rounded-glass p-5" aria-labelledby="assistant-guardrails-title">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-eyebrow">Guardrails</p>
                <h2 id="assistant-guardrails-title" className="mt-1 font-serif text-lg font-semibold tracking-tight">
                  How this assistant behaves
                </h2>
              </div>
              <LockIcon className="size-5 text-muted-foreground" />
            </div>
            <ul className="mt-4 space-y-3 text-[12.5px] leading-relaxed text-muted-foreground">
              <li className="flex gap-2.5">
                <AlertIcon className="mt-0.5 size-4 shrink-0 text-warning" />
                <span>
                  <strong className="font-semibold text-foreground">Secrets are blocked locally.</strong>{' '}
                  Passwords, one-time codes, API keys and similar values are refused before any message
                  reaches the AI provider.
                </span>
              </li>
              <li className="flex gap-2.5">
                <AlertIcon className="mt-0.5 size-4 shrink-0 text-warning" />
                <span>
                  <strong className="font-semibold text-foreground">Defensive scope only.</strong> No
                  exploit steps, malware, phishing material or ways around security controls.
                </span>
              </li>
              <li className="flex gap-2.5">
                <AlertIcon className="mt-0.5 size-4 shrink-0 text-warning" />
                <span>
                  <strong className="font-semibold text-foreground">No live monitoring.</strong> Answers
                  cannot see your devices, mailboxes, network or logs, and are not a security assessment.
                </span>
              </li>
            </ul>
          </section>

          <section className="glass rounded-glass p-5" aria-labelledby="assistant-context-title">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-eyebrow">Grounding</p>
                <h2 id="assistant-context-title" className="mt-1 font-serif text-lg font-semibold tracking-tight">
                  What the assistant can see
                </h2>
              </div>
              <RadioIcon className="size-5 text-muted-foreground" />
            </div>

            <dl className="mt-4 space-y-3 text-[12.5px] leading-relaxed">
              <div>
                <dt className="font-semibold text-foreground">Your conversation</dt>
                <dd className="text-muted-foreground">
                  The messages in this chat plus your current question are sent to the AI model.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">
                  Curated glossary · {GLOSSARY.length} terms
                </dt>
                <dd className="text-muted-foreground">
                  Defensive explanations written for this workspace, matched to your question.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Recent public advisories</dt>
                <dd className="mt-1.5">
                  <ul className="space-y-1.5">
                    {contextAdvisories.map((advisory) => (
                      <li key={advisory.id} className="flex items-start gap-2 text-[12px]">
                        <span
                          className={`mt-1.5 size-1.5 shrink-0 rounded-full ${
                            advisory.ransomware ? 'bg-warning' : 'bg-primary'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="min-w-0">
                          <span className="font-mono text-primary">{advisory.id}</span>{' '}
                          <span className="text-muted-foreground">
                            {advisory.vendor} · added {formatDate(advisory.dateAdded)}
                            {advisory.ransomware ? ' · ransomware-linked' : ''}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    Catalog release {formatDate(dataset.releasedAt)} ·{' '}
                    {dataset.origin === 'live' ? 'live feed cached up to 1 hour' : 'bundled snapshot'}
                  </p>
                </dd>
              </div>
              <div className="rounded-xl border border-border/70 bg-background/40 px-3 py-2.5">
                <dt className="font-semibold text-foreground">Not visible to the model</dt>
                <dd className="text-muted-foreground">
                  Your workspace incident records, training progress and any device or network telemetry.
                  CYVORA has none of the latter.
                </dd>
              </div>
            </dl>

            <a
              href={KEV_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring mt-4 inline-flex items-center gap-1.5 rounded text-xs font-semibold text-primary hover:underline"
            >
              CISA KEV catalog
              <ExternalLinkIcon className="size-3.5" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </section>

          <section className="glass-soft rounded-glass p-5 text-[12px] leading-relaxed text-muted-foreground">
            <p>
              Need the sources behind a claim? The{' '}
              <Link href="/" className="focus-ring rounded font-semibold text-primary hover:underline">
                Overview feed
              </Link>{' '}
              lists every recent catalog entry with its required action and links to CISA. If the AI service is
              unreachable, the assistant automatically falls back to a local explainer built from the same
              glossary and advisories.
            </p>
          </section>
        </aside>
      </div>
    </div>
  )
}
