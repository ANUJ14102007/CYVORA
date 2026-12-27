import 'server-only'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

declare global {
  // eslint-disable-next-line no-var
  var __cyvoraSupabaseAdmin: SupabaseClient | undefined
}

export function getAdminClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceKey) return null
  try {
    const parsed = new URL(url)
    if (!['https:', 'http:'].includes(parsed.protocol)) return null
  } catch {
    return null
  }

  if (!globalThis.__cyvoraSupabaseAdmin) {
    globalThis.__cyvoraSupabaseAdmin = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }

  return globalThis.__cyvoraSupabaseAdmin
}
