import 'server-only'

import { cookies } from 'next/headers'
import {
  WORKSPACE_COOKIE,
  WORKSPACE_COOKIE_MAX_AGE,
  createWorkspaceToken,
  verifyWorkspaceToken,
} from './workspace-token'

export async function getWorkspaceId(): Promise<string | null> {
  const store = await cookies()
  return verifyWorkspaceToken(store.get(WORKSPACE_COOKIE)?.value)
}

export async function getOrCreateWorkspaceId(): Promise<string> {
  const store = await cookies()
  const existing = verifyWorkspaceToken(store.get(WORKSPACE_COOKIE)?.value)
  if (existing) return existing

  const token = createWorkspaceToken()
  store.set(WORKSPACE_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: WORKSPACE_COOKIE_MAX_AGE,
  })

  const created = verifyWorkspaceToken(token)
  if (!created) throw new Error('Could not establish workspace identity')
  return created
}
