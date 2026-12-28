'use server'

import { z } from 'zod'
import { getOrCreateWorkspaceId } from '@/lib/workspace'
import { getAdminClient } from '@/lib/supabase/admin'

export async function savePerfPreference(lowResource: boolean) {
  const parsed = z.boolean().safeParse(lowResource)
  if (!parsed.success) return

  const supabase = getAdminClient()
  if (!supabase) return

  try {
    const workspaceId = await getOrCreateWorkspaceId()
    await supabase.from('workspace_preferences').upsert(
      {
        workspace_id: workspaceId,
        low_resource_mode: parsed.data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'workspace_id' },
    )
  } catch (error) {
    console.error('[cyvora] Could not persist performance preference', error)
  }
}
