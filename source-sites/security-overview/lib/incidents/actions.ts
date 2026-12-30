'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { getOrCreateWorkspaceId } from '@/lib/workspace'
import {
  addIncidentEntry,
  createIncidentFromAdvisory,
  createManualIncident,
  createTrainingIncident,
  generateIncidentReport,
  isUuid,
  updateIncident,
} from './repository'
import {
  ENTRY_KINDS,
  INCIDENT_SEVERITIES,
  INCIDENT_STATUSES,
  MANUAL_ENTRY_KINDS,
  type EntryKind,
  type IncidentSeverity,
  type IncidentStatus,
} from './types'

export type FormState = { ok?: boolean; error?: string; message?: string; stamp?: number }

function revalidateIncidentPaths(incidentId?: string) {
  revalidatePath('/')
  revalidatePath('/incidents')
  if (incidentId && isUuid(incidentId)) {
    revalidatePath(`/incidents/${incidentId}`)
    revalidatePath(`/incidents/${incidentId}/report`)
  }
}

const advisoryFormSchema = z.object({
  advisoryId: z.string().trim().min(4).max(40),
})

export async function trackAdvisoryAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = advisoryFormSchema.safeParse({ advisoryId: formData.get('advisoryId') })
  if (!parsed.success) return { error: 'That advisory reference is not valid.' }

  const workspaceId = await getOrCreateWorkspaceId()
  const result = await createIncidentFromAdvisory(workspaceId, parsed.data.advisoryId)
  if (!result.ok) return { error: result.error }

  revalidateIncidentPaths(result.incidentId)
  redirect(`/incidents/${result.incidentId}`)
}

const manualIncidentSchema = z.object({
  title: z
    .string()
    .trim()
    .min(4, 'Give the incident a short, specific title (at least 4 characters).')
    .max(140, 'Keep the title under 140 characters.'),
  summary: z.string().trim().max(1200, 'Keep the summary under 1,200 characters.').optional().default(''),
  severity: z.enum(INCIDENT_SEVERITIES, { message: 'Choose a valid severity.' }),
})

export async function createIncidentAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = manualIncidentSchema.safeParse({
    title: formData.get('title') ?? '',
    summary: formData.get('summary') ?? '',
    severity: formData.get('severity') ?? '',
  })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Please check the incident details.' }
  }

  const workspaceId = await getOrCreateWorkspaceId()
  const result = await createManualIncident(workspaceId, {
    title: parsed.data.title,
    summary: parsed.data.summary,
    severity: parsed.data.severity as IncidentSeverity,
  })
  if (!result.ok) return { error: result.error }

  revalidateIncidentPaths(result.incidentId)
  redirect(`/incidents/${result.incidentId}`)
}

const trainingIncidentSchema = z.object({
  slug: z.string().trim().min(1).max(80),
})

export async function createTrainingIncidentAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = trainingIncidentSchema.safeParse({ slug: formData.get('slug') })
  if (!parsed.success) return { error: 'Unknown training scenario.' }

  const workspaceId = await getOrCreateWorkspaceId()
  const result = await createTrainingIncident(workspaceId, parsed.data.slug)
  if (!result.ok) return { error: result.error }

  revalidateIncidentPaths(result.incidentId)
  redirect(`/incidents/${result.incidentId}`)
}

const updateIncidentSchema = z.object({
  incidentId: z.string().min(1),
  status: z.enum(INCIDENT_STATUSES),
  severity: z.enum(INCIDENT_SEVERITIES),
})

export async function updateIncidentAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = updateIncidentSchema.safeParse({
    incidentId: formData.get('incidentId'),
    status: formData.get('status'),
    severity: formData.get('severity'),
  })
  if (!parsed.success) return { error: 'Choose a valid status and severity.' }
  if (!isUuid(parsed.data.incidentId)) return { error: 'Incident not found.' }

  const workspaceId = await getOrCreateWorkspaceId()
  const result = await updateIncident(workspaceId, parsed.data.incidentId, {
    status: parsed.data.status as IncidentStatus,
    severity: parsed.data.severity as IncidentSeverity,
  })
  if (!result.ok) return { error: result.error }

  revalidateIncidentPaths(parsed.data.incidentId)
  return { ok: true, message: result.message, stamp: Date.now() }
}

const entrySchema = z.object({
  incidentId: z.string().min(1),
  kind: z.enum(ENTRY_KINDS),
  body: z
    .string()
    .trim()
    .min(4, 'Write at least a short sentence so the record is useful.')
    .max(4000, 'Keep each entry under 4,000 characters.'),
})

export async function addEntryAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = entrySchema.safeParse({
    incidentId: formData.get('incidentId'),
    kind: formData.get('kind'),
    body: formData.get('body') ?? '',
  })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Please check the entry.' }
  }
  if (!isUuid(parsed.data.incidentId)) return { error: 'Incident not found.' }
  if (!MANUAL_ENTRY_KINDS.includes(parsed.data.kind as EntryKind)) {
    return { error: 'Reports are generated separately from the record.' }
  }

  const workspaceId = await getOrCreateWorkspaceId()
  const result = await addIncidentEntry(
    workspaceId,
    parsed.data.incidentId,
    parsed.data.kind as EntryKind,
    parsed.data.body,
  )
  if (!result.ok) return { error: result.error }

  revalidateIncidentPaths(parsed.data.incidentId)
  return { ok: true, message: 'Entry saved.', stamp: Date.now() }
}

const reportSchema = z.object({ incidentId: z.string().min(1) })

export async function generateReportAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = reportSchema.safeParse({ incidentId: formData.get('incidentId') })
  if (!parsed.success || !isUuid(parsed.data.incidentId)) {
    return { error: 'Incident not found.' }
  }

  const workspaceId = await getOrCreateWorkspaceId()
  const result = await generateIncidentReport(workspaceId, parsed.data.incidentId)
  if (!result.ok) return { error: result.error }

  revalidateIncidentPaths(parsed.data.incidentId)
  redirect(`/incidents/${parsed.data.incidentId}/report`)
}
