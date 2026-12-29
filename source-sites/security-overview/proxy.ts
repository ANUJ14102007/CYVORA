import { NextResponse, type NextRequest } from 'next/server'
import {
  WORKSPACE_COOKIE,
  WORKSPACE_COOKIE_MAX_AGE,
  createWorkspaceToken,
  verifyWorkspaceToken,
} from '@/lib/workspace-token'

export function proxy(request: NextRequest) {
  const existing = request.cookies.get(WORKSPACE_COOKIE)?.value
  if (verifyWorkspaceToken(existing)) {
    return NextResponse.next()
  }

  const token = createWorkspaceToken()
  request.cookies.set(WORKSPACE_COOKIE, token)

  const response = NextResponse.next({ request })
  response.cookies.set(WORKSPACE_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: WORKSPACE_COOKIE_MAX_AGE,
  })

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg|robots.txt|sitemap.xml).*)'],
}
