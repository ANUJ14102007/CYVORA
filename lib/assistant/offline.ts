import type { Advisory } from '@/lib/advisories'
import { GLOSSARY, matchGlossary } from '@/lib/glossary'

const CVE_PATTERN = /\bCVE-\d{4}-\d{4,7}\b/gi

export function extractCveIds(text: string): string[] {
  return Array.from(new Set((text.match(CVE_PATTERN) ?? []).map((value) => value.toUpperCase()))).slice(0, 3)
}

export function buildOfflineAnswer(question: string, advisories: Advisory[]): string {
  const lines: string[] = []

  lines.push(
    '**Offline explainer.** The AI service could not be reached, so this answer was assembled locally from CYVORA’s curated glossary and the recent CISA advisory list.',
  )
  lines.push('')

  const cveIds = extractCveIds(question)
  const matchedAdvisories = cveIds
    .map((id) => advisories.find((advisory) => advisory.id.toUpperCase() === id))
    .filter((advisory): advisory is Advisory => Boolean(advisory))

  let provided = false

  for (const advisory of matchedAdvisories) {
    provided = true
    lines.push(`### ${advisory.id}`)
    lines.push(`**Vendor / product:** ${advisory.vendor} — ${advisory.product}`)
    lines.push(
      `**Added to CISA KEV:** ${advisory.dateAdded} · **Known ransomware use:** ${advisory.ransomware ? 'Yes' : 'Not listed'}`,
    )
    lines.push(`**What it is:** ${advisory.description}`)
    lines.push(`**Required action (CISA):** ${advisory.requiredAction || 'Follow the vendor advisory.'}`)
    lines.push('**Safe steps:**')
    lines.push('- Confirm whether your organisation operates the affected product or version.')
    lines.push('- Apply the vendor update or published mitigation as soon as it is validated.')
    lines.push('- Review authentication and internet-facing logs for signs of exploitation.')
    lines.push('- Record what you find in an incident record and have a human reviewer check it.')
    lines.push(`**Source:** ${advisory.catalogUrl}`)
    lines.push('')
  }

  for (const id of cveIds) {
    if (!matchedAdvisories.some((advisory) => advisory.id.toUpperCase() === id)) {
      provided = true
      lines.push(`### ${id}`)
      lines.push(
        'This identifier is not in the recent advisory list available offline. Check the CISA KEV catalog and the vendor advisory directly before acting on it.',
      )
      lines.push('')
    }
  }

  for (const term of matchGlossary(question, 2)) {
    provided = true
    lines.push(`### ${term.term}`)
    lines.push(`**What it is:** ${term.what}`)
    lines.push(`**Why it matters:** ${term.why}`)
    lines.push('**Safe steps:**')
    for (const step of term.safeSteps) {
      lines.push(`- ${step}`)
    }
    lines.push(`**Review note:** ${term.reviewNote}`)
    lines.push('')
  }

  if (!provided) {
    lines.push(
      'I could not match that question to the local knowledge base while the AI service is offline. Here is what the offline explainer can cover right now:',
    )
    lines.push('')
    for (const term of GLOSSARY.slice(0, 10)) {
      lines.push(`- **${term.term}** — ${term.short}`)
    }
    lines.push('')
    lines.push(
      'You can also name a CVE from the Overview advisory feed, for example “What does CVE-2026-… mean for us?”.',
    )
    lines.push('')
  }

  lines.push(
    '**Human review required.** This offline explainer is assembled from public advisories and general guidance. It is not an assessment of your environment — verify against your own systems, policies and incident response plan.',
  )

  return lines.join('\n')
}
