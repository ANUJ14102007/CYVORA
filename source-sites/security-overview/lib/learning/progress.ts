import 'server-only'

import { getAdminClient } from '@/lib/supabase/admin'

export type ProgressRecord = {
  stepIndex: number
  score: number
  completed: boolean
  updatedAt: string
}

export async function getLearningProgress(
  workspaceId: string | null,
): Promise<{ available: boolean; progress: Record<string, ProgressRecord> }> {
  const supabase = getAdminClient()
  if (!supabase) return { available: false, progress: {} }
  if (!workspaceId) return { available: true, progress: {} }

  try {
    const { data, error } = await supabase
      .from('learning_progress')
      .select('scenario_slug, step_index, score, completed, updated_at')
      .eq('workspace_id', workspaceId)
    if (error) throw error

    const progress: Record<string, ProgressRecord> = {}
    for (const row of data ?? []) {
      progress[row.scenario_slug as string] = {
        stepIndex: Number(row.step_index ?? 0),
        score: Number(row.score ?? 0),
        completed: Boolean(row.completed),
        updatedAt: new Date(row.updated_at as string).toISOString(),
      }
    }
    return { available: true, progress }
  } catch (error) {
    console.error('[cyvora] Could not load learning progress', error)
    return { available: false, progress: {} }
  }
}
