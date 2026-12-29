import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'

export const WORKSPACE_COOKIE = 'cyvora_ws'
export const WORKSPACE_COOKIE_MAX_AGE = 60 * 60 * 24 * 180

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

let ephemeralSecret: string | null = null

function signingKey() {
  const secret =
    process.env.SUPABASE_JWT_SECRET ||
    process.env.AUTH0_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    (ephemeralSecret ??= randomBytes(32).toString('hex'))

  return createHash('sha256').update(`cyvora-workspace:${secret}`).digest()
}

function sign(workspaceId: string) {
  return createHmac('sha256', signingKey()).update(workspaceId).digest('base64url')
}

export function createWorkspaceToken() {
  const workspaceId = randomUUID()
  return `${workspaceId}.${sign(workspaceId)}`
}

export function verifyWorkspaceToken(token: string | undefined | null): string | null {
  if (!token) return null

  const [workspaceId, signature, ...rest] = token.split('.')
  if (!workspaceId || !signature || rest.length > 0 || !UUID_RE.test(workspaceId)) {
    return null
  }

  const expected = sign(workspaceId)
  const provided = Buffer.from(signature)
  const wanted = Buffer.from(expected)
  if (provided.length !== wanted.length || !timingSafeEqual(provided, wanted)) {
    return null
  }

  return workspaceId
}
