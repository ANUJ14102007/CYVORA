import { test } from 'node:test'
import assert from 'node:assert/strict'
import { accounts } from './accounts.ts'
import { compare } from '../src/utils/pulse.ts'
import { seal, unseal } from '../src/utils/vault.ts'
import { redact } from '../src/utils/sentinel.ts'
import type { Observation } from '../src/utils/securityWindow.ts'
test('Cortex waits for two windows and describes changes', () => {
  const rows: Observation[] = Array.from({ length: 10 }, (_, i) => ({
    source: 'nexus.local-api',
    id: String(i),
    service: 'jobs',
    outcome: i < 5 ? 'completed' : 'server-error',
    durationMs: i < 5 ? 25 : 100,
    observedAt: new Date().toISOString(),
    httpStatus: i < 5 ? 200 : 503,
  }))
  assert.equal(compare(rows.slice(1), 5, 2, 10).ready, false)
  assert.equal(compare(rows, 5, 2, 10).alerts.length, 2)
  assert.equal(compare(rows.slice().reverse(), 5, 2, 10).alerts.length, 0)
})
test('Local note round trip, randomized encryption and rejected invalid inputs', async () => {
  const pass = 'test fixture phrase'
  const a = await seal(pass, 'नमस्ते'),
    b = await seal(pass, 'नमस्ते')
  assert.notEqual(a, b)
  assert.equal(await unseal(pass, b), 'नमस्ते')
  await assert.rejects(unseal('another phrase', a))
  const modified = JSON.parse(a)
  modified.data[1] ^= 1
  await assert.rejects(unseal(pass, JSON.stringify(modified)))
})
test('Mask common log fields', () => {
  const result = redact(
    'token=hidden-value\nAuthorization: Bearer example\nname@example.com',
  )
  assert.doesNotMatch(result, /hidden-value|example/)
})
test('Account isolation, session revocation and deletion', async () => {
  const users = accounts(':memory:')
  const credentials = { login: 'fixture', password: 'test only secret phrase' }
  const call = async (action: string, extra: Record<string, unknown> = {}) =>
    users.handle({ action, ...credentials, ...extra }) as Promise<{
      session?: string
      name?: string
    }>
  try {
    const a = await call('register')
    await assert.rejects(call('login', { password: 'incorrect phrase here' }))
    const b = await call('login')
    await call('update', { session: b.session, name: 'Review', goal: 'Study' })
    assert.equal((await call('profile', { session: a.session })).name, 'Review')
    await call('revoke', { session: b.session })
    await assert.rejects(call('profile', { session: a.session }))
    await call('delete', { session: b.session })
    await assert.rejects(call('profile', { session: b.session }))
    await assert.rejects(call('login'))
  } finally {
    users.close()
  }
})
test('One-time recovery invalidates sessions and replaces credentials', async () => {
  const db = accounts(':memory:')
  try {
    const login = 'qa_account',
      password = 'local test phrase only'
    const initial = (await db.handle({
      action: 'register',
      login,
      password,
    })) as { session: string }
    const result = (await db.handle({
      action: 'issue',
      session: initial.session,
      password,
    })) as { code: string }
    const request = {
      action: 'recover',
      login,
      password: 'a different local test phrase',
      recovery: result.code,
    }
    await db.handle(request)
    await assert.rejects(db.handle(request))
    await assert.rejects(
      db.handle({ action: 'profile', session: initial.session }),
    )
    await assert.rejects(db.handle({ action: 'login', login, password }))
    await db.handle({ action: 'login', login, password: request.password })
  } finally {
    db.close()
  }
})
