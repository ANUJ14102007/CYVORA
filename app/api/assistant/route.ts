import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  streamText,
  type UIMessage,
} from 'ai'
import { z } from 'zod'
import { getAdvisoryDataset, type Advisory, type AdvisoryDataset } from '@/lib/advisories'
import { detectSensitiveContent, sensitiveBlockMessage } from '@/lib/assistant/guard'
import { buildOfflineAnswer, extractCveIds } from '@/lib/assistant/offline'
import { checkAssistantRateLimit } from '@/lib/assistant/rate-limit'
import { GLOSSARY, matchGlossary, type GlossaryTerm } from '@/lib/glossary'
import { getWorkspaceId } from '@/lib/workspace'

export const maxDuration = 30

const MODEL_ID = 'openai/gpt-5.2'
const MAX_HISTORY_MESSAGES = 12
const MAX_MESSAGE_CHARS = 4000

const requestSchema = z.object({
  messages: z
    .array(
      z.object({
        id: z.string().min(1).max(100),
        role: z.enum(['user', 'assistant', 'system']),
        parts: z.array(z.unknown()).max(40),
      }),
    )
    .min(1)
    .max(60),
})

type IncomingMessage = z.infer<typeof requestSchema>['messages'][number]

function sanitizeMessages(incoming: IncomingMessage[]): UIMessage[] {
  const cleaned: UIMessage[] = []

  for (const message of incoming.slice(-MAX_HISTORY_MESSAGES)) {
    if (message.role === 'system') continue

    const parts: { type: 'text'; text: string }[] = []
    for (const part of message.parts) {
      if (!part || typeof part !== 'object') continue
      const record = part as Record<string, unknown>
      if (record.type === 'text' && typeof record.text === 'string') {
        const text = record.text.trim().slice(0, MAX_MESSAGE_CHARS)
        if (text) parts.push({ type: 'text', text })
      }
    }

    if (parts.length === 0) continue
    cleaned.push({ id: message.id, role: message.role, parts } as UIMessage)
  }

  return cleaned
}

function messageText(message: UIMessage | undefined) {
  if (!message) return ''
  return message.parts
    .filter((part): part is { type: 'text'; text: string } => part.type === 'text' && 'text' in part)
    .map((part) => part.text)
    .join('\n')
    .trim()
}

function textOnlyResponse(text: string) {
  const stream = createUIMessageStream({
    execute({ writer }) {
      const id = 'assistant-notice'
      writer.write({ type: 'start' })
      writer.write({ type: 'text-start', id })
      writer.write({ type: 'text-delta', id, delta: text })
      writer.write({ type: 'text-end', id })
    },
  })
  return createUIMessageStreamResponse({ stream })
}

function advisoryLine(advisory: Advisory) {
  return `- ${advisory.id} | ${advisory.vendor} — ${advisory.product} | added ${advisory.dateAdded} | ransomware-linked: ${
    advisory.ransomware ? 'yes' : 'not listed'
  } | required action: ${advisory.requiredAction.slice(0, 220) || 'see vendor advisory'}`
}

function glossaryDetail(term: GlossaryTerm) {
  return [
    `### ${term.term} (${term.category})`,
    `What: ${term.what}`,
    `Why: ${term.why}`,
    `Safe steps: ${term.safeSteps.join(' | ')}`,
    `Review note: ${term.reviewNote}`,
  ].join('\n')
}

function buildInstructions({
  dataset,
  recentAdvisories,
  mentionedAdvisories,
  mentionedTerms,
}: {
  dataset: AdvisoryDataset
  recentAdvisories: Advisory[]
  mentionedAdvisories: Advisory[]
  mentionedTerms: GlossaryTerm[]
}) {
  const lines: string[] = []

  lines.push(
    'You are CYVORA, a defensive cybersecurity explainer for everyday employees, IT generalists and early-career defenders. You explain concepts in plain language and recommend safe, defensive next steps.',
  )
  lines.push('')
  lines.push('## Rules you must always follow')
  lines.push(
    '- Defensive help only. Never provide exploit steps, attack tooling, malware, credential theft or phishing material, evasion techniques, or instructions for unauthorised access. If asked, decline in one sentence and offer the defensive alternative.',
  )
  lines.push(
    '- Never claim to see, scan, monitor or connect to the user’s devices, network, mailboxes or accounts. CYVORA has no live monitoring. Do not promise that a system is safe.',
  )
  lines.push(
    '- Ground CISA advisory facts only in the context below. Never invent CVE IDs, dates, vendors, due dates or required actions. If a detail is not in the context, say it is not in the provided context and point to the CISA KEV catalog or the vendor advisory.',
  )
  lines.push(
    '- Never ask for passwords, one-time codes, API keys, personal data or confidential logs. If the user wants to share a suspicious message, ask them to remove secrets and personal details first.',
  )
  lines.push(
    '- If the user describes a suspected live incident (ransomware, account takeover, payment sent), urge them to contact their incident lead or security provider now and preserve evidence; do not attempt to direct technical containment beyond safe first-aid actions.',
  )
  lines.push('- Do not give legal advice. Suggest consulting appropriate advisers for legal or regulatory questions.')
  lines.push('- Use short, scannable Markdown: start with one plain-language sentence, then optional headings like "### What it is", "### Why it matters", "### Safe steps" with short bullets. No tables. Prefer under 220 words unless the user asks for more detail.')
  lines.push('- Always finish with a final line beginning "**Human review note.**" reminding the reader to verify against their own environment and policies.')
  lines.push('')
  lines.push('## Grounding context')
  lines.push(
    `Public advisory feed: CISA Known Exploited Vulnerabilities catalog, catalog version ${dataset.catalogVersion}, release dated ${dataset.releasedAt}, ${dataset.totalCount} entries total. ${dataset.added30} were added in the last 30 days; ${dataset.ransomwareTotal} are linked to known ransomware campaigns.`,
  )
  lines.push('Most recent catalog additions (public data):')
  for (const advisory of recentAdvisories) {
    lines.push(advisoryLine(advisory))
  }

  if (mentionedAdvisories.length > 0) {
    lines.push('')
    lines.push('Full records for the CVE IDs the user mentioned:')
    for (const advisory of mentionedAdvisories) {
      lines.push(advisoryLine(advisory))
      lines.push(`Title: ${advisory.title}`)
      lines.push(`Description: ${advisory.description}`)
      lines.push(`Required action: ${advisory.requiredAction || 'See vendor advisory'}`)
      lines.push(`Federal remediation due date: ${advisory.dueDate || 'not listed'}`)
      lines.push(`CWE: ${advisory.cwes.join(', ') || 'not listed'}`)
      lines.push(`Catalog: ${advisory.catalogUrl}`)
      lines.push(`Additional reference: ${advisory.sourceUrl}`)
    }
  }

  if (mentionedTerms.length > 0) {
    lines.push('')
    lines.push('Curated glossary entries likely relevant to this question:')
    for (const term of mentionedTerms) {
      lines.push(glossaryDetail(term))
    }
  } else {
    lines.push('')
    lines.push(
      `Curated glossary topics available: ${GLOSSARY.map((term) => term.term).join('; ')}. If a question matches one of these, prefer the glossary framing.`,
    )
  }

  return lines.join('\n')
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: 'Invalid conversation payload.' }, { status: 400 })
  }

  const messages = sanitizeMessages(parsed.data.messages)
  if (messages.length === 0) {
    return Response.json({ error: 'There is no text message to answer.' }, { status: 400 })
  }

  const lastUserMessage = [...messages].reverse().find((message) => message.role === 'user')
  const question = messageText(lastUserMessage)
  if (!question) {
    return Response.json({ error: 'There is no question to answer.' }, { status: 400 })
  }

  const sensitiveLabel = detectSensitiveContent(question)
  if (sensitiveLabel) {
    return textOnlyResponse(sensitiveBlockMessage(sensitiveLabel))
  }

  const workspaceId = await getWorkspaceId()
  const clientIp =
    request.headers.get('x-real-ip')?.trim() ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  // The workspace cookie is self-issued, so a per-IP limit is the only cap an
  // anonymous caller cannot reset by clearing cookies.
  const limits = [
    { key: `ip:${clientIp}`, limit: 40 },
    ...(workspaceId ? [{ key: `ws:${workspaceId}`, limit: 20 }] : []),
  ]
  for (const { key, limit } of limits) {
    const result = checkAssistantRateLimit(key, limit)
    if (!result.allowed) {
      return textOnlyResponse(
        `The assistant accepts a limited number of questions per minute so it stays available for everyone. Please wait about ${result.retryAfterSeconds} seconds and try again.\n\n**Human review note.** Your question was not sent to the AI model.`,
      )
    }
  }

  const dataset = await getAdvisoryDataset()
  const recentAdvisories = dataset.recent.slice(0, 10)
  const mentionedIds = extractCveIds(question)
  const mentionedAdvisories = mentionedIds
    .map((id) => dataset.all.find((advisory) => advisory.id.toUpperCase() === id))
    .filter((advisory): advisory is Advisory => Boolean(advisory))
  const mentionedTerms = matchGlossary(question, 3)

  const instructions = buildInstructions({
    dataset,
    recentAdvisories,
    mentionedAdvisories,
    mentionedTerms,
  })

  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      const textId = 'assistant-answer'
      let started = false
      let emitted = false

      const writeDelta = (delta: string) => {
        if (!started) {
          writer.write({ type: 'start' })
          writer.write({ type: 'text-start', id: textId })
          started = true
        }
        writer.write({ type: 'text-delta', id: textId, delta })
      }

      try {
        const result = streamText({
          model: MODEL_ID,
          instructions,
          messages: await convertToModelMessages(messages),
        })

        for await (const delta of result.textStream) {
          if (typeof delta === 'string' && delta.length > 0) {
            emitted = true
            writeDelta(delta)
          }
        }

        if (!emitted) {
          writeDelta(buildOfflineAnswer(question, dataset.recent))
        }
      } catch (error) {
        console.error('[cyvora] Assistant model call failed, using local explainer', error)
        if (!emitted) {
          writeDelta(buildOfflineAnswer(question, dataset.recent))
        } else {
          writeDelta(
            '\n\n**Human review note.** The AI service was interrupted before this answer finished. Treat it as incomplete and verify the points above against the sources.',
          )
        }
      }

      if (started) {
        writer.write({ type: 'text-end', id: textId })
      }
    },
    onError: () => 'The assistant could not complete this response. Please try again.',
  })

  return createUIMessageStreamResponse({ stream })
}
