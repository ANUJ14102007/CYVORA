'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { getAdminClient } from '@/lib/supabase/admin'
import { getOrCreateWorkspaceId } from '@/lib/workspace'
import { getScenario } from './scenarios'

const stepInputSchema = z.object({
  slug: z.string().min(1).max(80),
  stepIndex: z.number().int().min(0).max(20),
  optionId: z.string().min(1).max(60),
})

export type SubmitStepResult =
  | {
      ok: true
      correct: boolean
      nextStep: number
      score: number
      completed: boolean
      stale?: boolean
    }
  | { ok: false; error: string }

export async function submitScenarioStep(input: {
  slug: string
  stepIndex: number
  optionId: string
}): Promise<SubmitStepResult> {
  const parsed = stepInputSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'Invalid step submission.' }

  const scenario = getScenario(parsed.data.slug)
  if (!scenario) return { ok: false, error: 'Unknown scenario.' }

  const step = scenario.steps[parsed.data.stepIndex]
  if (!step) return { ok: false, error: 'Unknown scenario step.' }

  const option = step.options.find((item) => item.id === parsed.data.optionId)
  if (!option) return { ok: false, error: 'Unknown answer option.' }

  const supabase = getAdminClient()
  if (!supabase) return { ok: false, error: 'Persistence is not configured for this workspace.' }

  try {
    const workspaceId = await getOrCreateWorkspaceId()

    const { data: existing, error: existingError } = await supabase
      .from('learning_progress')
      .select('step_index, score, completed')
      .eq('workspace_id', workspaceId)
      .eq('scenario_slug', scenario.slug)
      .maybeSingle()
    if (existingError) throw existingError

    const storedStep = Number(existing?.step_index ?? 0)
    const storedScore = Number(existing?.score ?? 0)
    const storedCompleted = Boolean(existing?.completed)

    if (storedCompleted) {
      return {
        ok: true,
        correct: option.correct,
        nextStep: scenario.steps.length,
        score: storedScore,
        completed: true,
        stale: true,
      }
    }

    if (parsed.data.stepIndex !== storedStep) {
      return {
        ok: true,
        correct: option.correct,
        nextStep: storedStep,
        score: storedScore,
        completed: false,
        stale: true,
      }
    }

    const nextScore = storedScore + (option.correct ? 1 : 0)
    const nextStep = parsed.data.stepIndex + 1
    const completed = nextStep >= scenario.steps.length
    const now = new Date().toISOString()

    const { error: upsertError } = await supabase.from('learning_progress').upsert(
      {
        workspace_id: workspaceId,
        scenario_slug: scenario.slug,
        step_index: nextStep,
        score: nextScore,
        completed,
        updated_at: now,
      },
      { onConflict: 'workspace_id,scenario_slug' },
    )
    if (upsertError) throw upsertError

    revalidatePath('/learn')
    revalidatePath(`/learn/${scenario.slug}`)
    revalidatePath('/')

    return {
      ok: true,
      correct: option.correct,
      nextStep,
      score: nextScore,
      completed,
    }
  } catch (error) {
    console.error('[cyvora] Could not save scenario progress', error)
    return { ok: false, error: 'Progress could not be saved. Check your connection and try again.' }
  }
}

export async function resetScenarioProgress(slug: string): Promise<{ ok: boolean; error?: string }> {
  const parsedSlug = z.string().min(1).max(80).safeParse(slug)
  if (!parsedSlug.success) return { ok: false, error: 'Unknown scenario.' }

  const scenario = getScenario(parsedSlug.data)
  if (!scenario) return { ok: false, error: 'Unknown scenario.' }

  const supabase = getAdminClient()
  if (!supabase) return { ok: false, error: 'Persistence is not configured for this workspace.' }

  try {
    const workspaceId = await getOrCreateWorkspaceId()
    const { error } = await supabase
      .from('learning_progress')
      .delete()
      .eq('workspace_id', workspaceId)
      .eq('scenario_slug', scenario.slug)
    if (error) throw error

    revalidatePath('/learn')
    revalidatePath(`/learn/${scenario.slug}`)
    revalidatePath('/')
    return { ok: true }
  } catch (error) {
    console.error('[cyvora] Could not reset scenario progress', error)
    return { ok: false, error: 'Progress could not be reset. Please try again.' }
  }
}
