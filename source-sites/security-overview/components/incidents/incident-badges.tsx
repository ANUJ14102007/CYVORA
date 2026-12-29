import { Badge, type BadgeTone } from '@/components/ui/badge'
import {
  ORIGIN_LABELS,
  SEVERITY_LABELS,
  STATUS_LABELS,
  type IncidentOrigin,
  type IncidentSeverity,
  type IncidentStatus,
} from '@/lib/incidents/types'

const SEVERITY_TONE: Record<IncidentSeverity, BadgeTone> = {
  critical: 'danger',
  high: 'warning',
  medium: 'primary',
  low: 'neutral',
}

const STATUS_TONE: Record<IncidentStatus, BadgeTone> = {
  triage: 'warning',
  investigating: 'primary',
  contained: 'primary',
  closed: 'neutral',
}

export function SeverityBadge({ severity }: { severity: IncidentSeverity }) {
  return (
    <Badge tone={SEVERITY_TONE[severity]} dot>
      {SEVERITY_LABELS[severity]}
    </Badge>
  )
}

export function StatusBadge({ status }: { status: IncidentStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{STATUS_LABELS[status]}</Badge>
}

export function OriginBadge({
  origin,
  simulation,
}: {
  origin: IncidentOrigin
  simulation: boolean
}) {
  if (simulation || origin === 'training_simulation') {
    return (
      <Badge tone="sim" dot>
        Synthetic training
      </Badge>
    )
  }
  return <Badge tone={origin === 'public_advisory' ? 'primary' : 'neutral'}>{ORIGIN_LABELS[origin]}</Badge>
}
