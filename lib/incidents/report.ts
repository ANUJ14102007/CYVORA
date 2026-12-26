import { formatDate, formatDateTime } from '@/lib/format'
import {
  ENTRY_KIND_LABELS,
  ORIGIN_LABELS,
  SEVERITY_LABELS,
  STATUS_LABELS,
  type Incident,
  type IncidentEntry,
} from './types'

export type AdvisoryContext = {
  id: string
  title: string
  requiredAction: string
  dueDate: string
  catalogUrl: string
  sourceUrl: string
  ransomware: boolean
}

function mdCell(value: string) {
  return value.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim()
}

function singleLine(value: string, max: number) {
  const cleaned = value.replace(/\s+/g, ' ').trim()
  return cleaned.length > max ? `${cleaned.slice(0, max - 1)}…` : cleaned
}

function safeBlock(value: string) {
  return value.replace(/```/g, 'ˋˋˋ').trim()
}

export function buildSuggestedSteps(
  incident: Pick<Incident, 'origin' | 'advisoryRef' | 'simulation'>,
  advisory?: AdvisoryContext | null,
): string[] {
  if (incident.origin === 'public_advisory') {
    const ref = incident.advisoryRef ?? 'the referenced vulnerability'
    return [
      `Confirm whether ${ref} affects a product or version your organisation actually operates.`,
      advisory?.requiredAction
        ? `Apply the required action listed by CISA: ${singleLine(advisory.requiredAction, 220)}`
        : 'Apply the vendor update or published mitigation as soon as it is validated.',
      advisory?.dueDate
        ? `Track the federal remediation due date (${advisory.dueDate}) as an internal deadline, not a guarantee of safety.`
        : 'Set an internal remediation deadline and record the owner.',
      'Review authentication, VPN and internet-facing logs for exploitation indicators on exposed systems.',
      'Attach findings and evidence to this record, then have a human reviewer confirm before closing.',
    ]
  }

  if (incident.origin === 'training_simulation' || incident.simulation) {
    return [
      'Open the matching Learning Lab scenario and re-read the debrief for the reasoning behind each step.',
      'Write down which signals you would verify first in a real event and who you would notify.',
      'Keep this record clearly separated from real incidents — it is a synthetic exercise.',
      'Close the exercise once documentation is complete, and use the report to review your decisions.',
    ]
  }

  return [
    'Write one factual sentence describing what was observed, when, and from which source.',
    'Record immediate containment actions that are safe to take (for example isolating a device or blocking an account) without destroying evidence.',
    'Contact your incident lead or security provider if the event may affect real systems or data.',
    'Add evidence updates as they are verified, keeping guesses clearly labelled as notes.',
    'Have a human reviewer confirm the record before changing status to closed.',
  ]
}

export function buildIncidentReport(
  incident: Incident,
  entries: IncidentEntry[],
  advisory?: AdvisoryContext | null,
) {
  const generatedAt = new Date().toISOString()
  const narrative = entries.filter((entry) => entry.kind !== 'report')
  const findings = narrative.filter((entry) => entry.kind === 'finding' || entry.kind === 'action')
  const lines: string[] = []

  lines.push(`# CYVORA incident summary — ${singleLine(incident.title, 110)}`)
  lines.push('')

  if (incident.simulation) {
    lines.push('> **SYNTHETIC TRAINING INCIDENT.** All details below are simulated and must not be read as real telemetry.')
    lines.push('')
  }

  lines.push(
    `This report was assembled on ${formatDateTime(generatedAt)} from the workspace records listed below. ` +
      'Suggested steps are assistive only and require human review before action.',
  )
  lines.push('')

  lines.push('| Field | Value |')
  lines.push('| --- | --- |')
  lines.push(`| Record ID | ${incident.id} |`)
  lines.push(`| Status | ${STATUS_LABELS[incident.status]} |`)
  lines.push(`| Severity | ${SEVERITY_LABELS[incident.severity]} |`)
  lines.push(`| Origin | ${mdCell(ORIGIN_LABELS[incident.origin])}${incident.advisoryRef ? ` (${mdCell(incident.advisoryRef)})` : ''} |`)
  lines.push(`| Data nature | ${incident.simulation ? 'Synthetic — training simulation' : 'Workspace record — verify before external use'} |`)
  lines.push(`| Created | ${formatDateTime(incident.createdAt)} |`)
  lines.push(`| Last updated | ${formatDateTime(incident.updatedAt)} |`)
  lines.push(`| Evidence entries | ${narrative.length} (${findings.length} finding/action) |`)
  lines.push('')

  lines.push('## Provenance and evidence')
  lines.push('')

  if (incident.origin === 'public_advisory') {
    lines.push('- Source: CISA Known Exploited Vulnerabilities catalog (public advisory).')
    lines.push(`- Reference: ${mdCell(incident.advisoryRef ?? 'not recorded')}`)
    if (advisory) {
      lines.push(`- Advisory title: ${singleLine(advisory.title, 180)}`)
      lines.push(`- Known ransomware campaign use: ${advisory.ransomware ? 'Yes' : 'Not listed'}`)
      lines.push(`- Required action: ${singleLine(advisory.requiredAction, 280)}`)
      lines.push(`- Catalog link: ${advisory.catalogUrl}`)
      lines.push(`- NVD entry: ${advisory.sourceUrl}`)
    } else if (incident.advisoryUrl) {
      lines.push(`- Source link: ${incident.advisoryUrl}`)
    }
    if (incident.advisoryPublishedAt) {
      lines.push(`- Added to catalog: ${formatDate(incident.advisoryPublishedAt)}`)
    }
  } else if (incident.origin === 'training_simulation') {
    lines.push('- Source: CYVORA Learning Lab scenario — synthetic training data.')
    lines.push('- No external telemetry, device, account or network was accessed to create this record.')
  } else {
    lines.push('- Source: manual entry in this workspace. No external evidence is attached by default.')
  }
  lines.push('')

  lines.push('## Summary')
  lines.push('')
  lines.push(safeBlock(incident.summary || 'No summary was recorded.') || 'No summary was recorded.')
  lines.push('')

  lines.push(`## Findings, actions and notes (${narrative.length})`)
  lines.push('')

  if (narrative.length === 0) {
    lines.push('No evidence entries were recorded before this report was generated.')
    lines.push('')
  } else {
    narrative.forEach((entry, index) => {
      lines.push(
        `### ${index + 1}. ${ENTRY_KIND_LABELS[entry.kind]} — ${formatDateTime(entry.createdAt)}`,
      )
      lines.push(`Author: ${singleLine(entry.author, 60)}`)
      lines.push('')
      lines.push(safeBlock(entry.body))
      lines.push('')
    })
  }

  lines.push('## Timeline')
  lines.push('')
  lines.push(`- ${formatDateTime(incident.createdAt)} — Record created (${ORIGIN_LABELS[incident.origin]}).`)
  for (const entry of narrative) {
    lines.push(
      `- ${formatDateTime(entry.createdAt)} — ${ENTRY_KIND_LABELS[entry.kind]}: ${singleLine(entry.body, 120)}`,
    )
  }
  lines.push(`- ${formatDateTime(generatedAt)} — Report generated from recorded entries.`)
  lines.push('')

  lines.push('## Suggested next steps')
  lines.push('')
  lines.push('> Suggestions only. Verify against your own environment; a human reviewer decides what to action.')
  lines.push('')
  buildSuggestedSteps(incident, advisory).forEach((step, index) => {
    lines.push(`${index + 1}. ${step}`)
  })
  lines.push('')

  lines.push('## Review and sign-off')
  lines.push('')
  lines.push('| Role | Name | Date |')
  lines.push('| --- | --- | --- |')
  lines.push(`| Prepared by | Workspace owner | ${formatDateTime(generatedAt)} |`)
  lines.push('| Reviewed by | ____________________ | ______________ |')
  lines.push('')

  lines.push('---')
  lines.push(`Generated by CYVORA at ${formatDateTime(generatedAt)}. AI assistance is assistive only; human review is required.`)

  return lines.join('\n')
}

export function reportFileName(incident: Incident) {
  const slug = incident.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
  return `cyvora-incident-${incident.id.slice(0, 8)}${slug ? `-${slug}` : ''}.md`
}
