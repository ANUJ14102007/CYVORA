import { Badge, type BadgeTone } from '@/components/ui/badge'
import type { WorkspaceRisk } from '@/lib/risk'

const BAND_TONE: Record<string, BadgeTone> = {
  Calm: 'primary',
  Guarded: 'primary',
  Elevated: 'warning',
  Critical: 'danger',
}

function barTone(rawScore: number) {
  if (rawScore >= 75) return 'bg-danger'
  if (rawScore >= 50) return 'bg-warning'
  return 'bg-primary'
}

export function RiskPanel({ risk }: { risk: WorkspaceRisk }) {
  const score = Math.max(0, Math.min(100, risk.score))
  const totalWeight = risk.components.reduce((sum, component) => sum + component.weight, 0)

  return (
    <section
      className="glass specular animate-rise flex h-full flex-col rounded-glass p-5 sm:p-6"
      aria-labelledby="risk-index-title"
      style={{ animationDelay: '60ms' }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-eyebrow">Workspace risk index</p>
          <h2 id="risk-index-title" className="mt-1 font-serif text-xl font-semibold tracking-tight">
            How exposed things look today
          </h2>
        </div>
        <Badge tone={BAND_TONE[risk.band] ?? 'primary'} dot>
          {risk.band}
        </Badge>
      </div>

      <div className="mt-6 flex items-end gap-4">
        <p
          className="font-serif text-6xl font-semibold leading-none tracking-tight text-shadow-glow sm:text-7xl"
          aria-hidden="true"
        >
          {risk.score}
        </p>
        <div className="pb-1">
          <p className="text-base font-semibold text-foreground">{risk.band}</p>
          <p className="text-xs text-muted-foreground">out of 100 · recalculated on each visit</p>
        </div>
      </div>
      <p className="sr-only">
        Workspace risk index: {risk.score} out of 100, band {risk.band}.
      </p>

      <div className="mt-5">
        <div
          className="relative h-2.5 overflow-hidden rounded-full"
          role="img"
          aria-label={`Scale showing a score of ${risk.score} out of 100, within the ${risk.band} band`}
        >
          <div className="absolute inset-0 flex">
            <span className="h-full w-1/4 bg-primary/20" />
            <span className="h-full w-1/4 bg-primary/40" />
            <span className="h-full w-1/4 bg-warning/45" />
            <span className="h-full w-1/4 bg-danger/55" />
          </div>
          <span
            className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-foreground shadow-[0_0_18px_rgba(234,246,247,0.6)]"
            style={{ left: `${score}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          <span>0 Calm</span>
          <span>25</span>
          <span>50</span>
          <span>75</span>
          <span>Critical 100</span>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {risk.components.map((component) => (
          <div key={component.key}>
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-[13px] font-semibold leading-snug text-foreground">
                {component.label}
                <span className="ml-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                  weight {component.weight}%
                </span>
              </p>
              <p className="shrink-0 font-mono text-[11px] text-muted-foreground">
                +{component.points.toFixed(1)} pts
              </p>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-strong" aria-hidden="true">
              <div
                className={`h-full rounded-full ${barTone(component.rawScore)}`}
                style={{ width: `${Math.max(2, Math.min(100, component.rawScore))}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">{component.evidence}</p>
          </div>
        ))}
      </div>

      <p className="glass-inset mt-6 rounded-panel px-3.5 py-3 text-[11px] leading-relaxed text-muted-foreground">
        Transparent heuristic, not a prediction or audit result. Weights total {totalWeight}%: public
        exploitation pressure, known ransomware linkage, catalog growth pace and open incidents recorded in
        this workspace. Closed incidents do not count.
      </p>
    </section>
  )
}
