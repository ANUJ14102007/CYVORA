import { createClient, type SupabaseClient } from '@supabase/supabase-js'
let connection: Promise<SupabaseClient> | undefined
export function connectCloud() {
  if (connection) return connection
  connection = fetch('/cloud.json', { cache: 'no-store' })
    .then(async (response) => {
      if (!response.ok) throw Error('Cloud configuration unavailable.')
      const { url, key } = await response.json()
      if (!url || !key) throw Error('Cloud configuration incomplete.')
      return createClient(url, key, {
        auth: {
          flowType: 'pkce',
          storage: sessionStorage,
          detectSessionInUrl: true,
          storageKey: 'cyvora-cloud-v7',
        },
      })
    })
    .catch((error: unknown) => {
      connection = undefined
      throw error
    })
  return connection
}
