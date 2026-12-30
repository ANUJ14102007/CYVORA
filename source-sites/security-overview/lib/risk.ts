export type RiskBand = 'Calm' | 'Guarded' | 'Elevated' | 'Critical'

export type RiskComponent = {
  key: string
  label: string
  weight: number
  rawScore: number
  points: number
  evidence: string
}

export type WorkspaceRisk = {
  score: number
  band: RiskBand
  components: RiskComponent[]
  openIncidentCount: number
}

export type IncidentSeverityLike = 'critical' | 'high' | 'medium' | 'low'

const SEVERITY_WEIGHT: Record<string, number> = {
  critical: 100,
  high: 70,
  medium: 40,
  low: 15,
}

export function severityWeight(severity: string) {
  return SEVERITY_WEIGHT[severity] ?? 40
}

export function riskBand(score: number): RiskBand {
  if (score < 25) return 'Calm'
  if (score < 50) return 'Guarded'
  if (score < 75) return 'Elevated'
  return 'Critical'
}

function clampScore(value: number) {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(100, value))
}

export function computeWorkspaceRisk(
  signals: {
    added30: number
    addedPrev30: number
    ransomwareTotal: number
    totalCount: number
  },
  incidents: { severity: string; status: string }[],
): WorkspaceRisk {
  const open = incidents.filter((incident) => incident.status !== 'closed')

  const pressureRaw = clampScore((signals.added30 / 90) * 100)
  const pressurePoints = pressureRaw * 0.3

  const ransomwareRaw = clampScore((signals.ransomwareTotal / 800) * 100)
  const ransomwarePoints = ransomwareRaw * 0.15
  const ransomwareShare =
    signals.totalCount > 0 ? (signals.ransomwareTotal / signals.totalCount) * 100 : 0

  const growthRatio = signals.addedPrev30 > 0 ? signals.added30 / signals.addedPrev30 : signals.added30 > 0 ? 2 : 0
  const growthRaw = clampScore((growthRatio / 2) * 100)
  const growthPoints = growthRaw * 0.1

  const exposureRaw =
    open.length > 0
      ? open.reduce((sum, incident) => sum + severityWeight(incident.severity), 0) / open.length
      : 0
  const exposurePoints = exposureRaw * 0.45

  const highest = open.reduce<string>((top, incident) => {
    return severityWeight(incident.severity) > severityWeight(top) ? incident.severity : top
  }, 'low')

  const components: RiskComponent[] = [
    {
      key: 'public-pressure',
      label: 'Public exploitation pressure',
      weight: 30,
      rawScore: Math.round(pressureRaw),
      points: pressurePoints,
      evidence: `${signals.added30} vulnerabilities were added to CISA's exploited catalog in the last 30 days, versus ${signals.addedPrev30} in the prior 30 days.`,
    },
    {
      key: 'ransomware',
      label: 'Known ransomware linkage',
      weight: 15,
      rawScore: Math.round(ransomwareRaw),
      points: ransomwarePoints,
      evidence: `${signals.ransomwareTotal} of ${signals.totalCount} catalogued vulnerabilities are tied to known ransomware campaigns (${ransomwareShare.toFixed(1)}%).`,
    },
    {
      key: 'growth',
      label: 'Catalog growth pace',
      weight: 10,
      rawScore: Math.round(growthRaw),
      points: growthPoints,
      evidence:
        signals.addedPrev30 > 0
          ? `Recent additions are ${growthRatio.toFixed(2)}x the prior 30-day window (full marks at 2x).`
          : `${signals.added30} additions with no comparable prior window — treated as fast growth.`,
    },
    {
      key: 'workspace',
      label: 'Workspace incident exposure',
      weight: 45,
      rawScore: Math.round(exposureRaw),
      points: exposurePoints,
      evidence:
        open.length > 0
          ? `${open.length} open incident${open.length === 1 ? '' : 's'} in this workspace; highest severity is ${highest}. Closed incidents do not count.`
          : 'No open incidents in this workspace.',
    },
  ]

  const score = Math.round(components.reduce((sum, component) => sum + component.points, 0))

  return {
    score,
    band: riskBand(score),
    components,
    openIncidentCount: open.length,
  }
}
