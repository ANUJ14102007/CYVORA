import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageHeader } from '@/components/page-header'
import { Badge, type BadgeTone } from '@/components/ui/badge'
import { ArrowLeftIcon, ClockIcon } from '@/components/icons'
import { ScenarioRunner } from '@/components/learning/scenario-runner'
import { getLearningProgress } from '@/lib/learning/progress'
import { getScenario, SCENARIOS, type ScenarioDifficulty } from '@/lib/learning/scenarios'
import { getWorkspaceId } from '@/lib/workspace'

const DIFFICULTY_TONE: Record<ScenarioDifficulty, BadgeTone> = {
  Starter: 'primary',
  Intermediate: 'warning',
  Advanced: 'danger',
}

export function generateStaticParams() {
  return SCENARIOS.map((scenario) => ({ slug: scenario.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const scenario = getScenario(slug)
  if (!scenario) return { title: 'Scenario not found' }
  return {
    title: `${scenario.title} — Learning lab`,
    description: scenario.summary,
  }
}

export default async function ScenarioPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const scenario = getScenario(slug)
  if (!scenario) notFound()

  const workspaceId = await getWorkspaceId()
  const { available, progress } = await getLearningProgress(workspaceId)
  const record = progress[scenario.slug]

  return (
    <div className="space-y-6 lg:space-y-8">
      <div>
        <Link
          href="/learn"
          className="focus-ring inline-flex items-center gap-1.5 rounded-full text-xs font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeftIcon className="size-3.5" />
          Learning lab
        </Link>
      </div>

      <PageHeader
        eyebrow={`Simulation · ${scenario.focus}`}
        title={scenario.title}
        description={scenario.subtitle}
      >
        <Badge tone={DIFFICULTY_TONE[scenario.difficulty]}>{scenario.difficulty}</Badge>
        <Badge tone="sim" dot>
          Synthetic scenario
        </Badge>
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <ClockIcon className="size-3.5" />
          about {scenario.minutes} minutes
        </span>
      </PageHeader>

      <ScenarioRunner
        scenario={scenario}
        progressAvailable={available}
        initial={{
          stepIndex: Math.min(record?.stepIndex ?? 0, scenario.steps.length),
          score: record?.score ?? 0,
          completed: Boolean(record?.completed),
        }}
      />
    </div>
  )
}
