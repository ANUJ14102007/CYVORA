import { DatabaseSync } from 'node:sqlite'
import { randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { mkdirSync } from 'node:fs'
import { HttpError } from './controller.ts'
const digest = (key: string) => createHash('sha256').update(key).digest('hex')
const hash = (pass: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(
      pass,
      salt,
      64,
      { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 },
      (err, key) => (err ? reject(err) : resolve(key)),
    ),
  )
type Profile = {
  login: string
  name: string
  salt: string
  verifier: string
  goal: string
}
export function accounts(path?: string) {
  let db: DatabaseSync | undefined,
    pending = 0
  function open() {
    if (db) return db
    if (!path) {
      const dir = join(homedir(), '.cyvora')
      mkdirSync(dir, { recursive: true, mode: 0o700 })
      path = join(dir, 'accounts.sqlite')
    }
    const conn = new DatabaseSync(path)
    conn.exec(`PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS profiles(login TEXT PRIMARY KEY,name TEXT NOT NULL,salt TEXT NOT NULL,verifier TEXT NOT NULL,goal TEXT NOT NULL DEFAULT '');
 CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,login TEXT REFERENCES profiles(login) ON DELETE CASCADE,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS recovery(login TEXT PRIMARY KEY REFERENCES profiles(login) ON DELETE CASCADE, proof TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS owners ON sessions(login);`)
    db = conn
    return conn
  }
  async function handle(body: unknown) {
    if (!body || typeof body !== 'object')
      throw new HttpError(400, 'Invalid request')
    const { action, login, password, session, name, goal, recovery } =
      body as Record<string, unknown>
    const conn = open(),
      now = Date.now()
    conn.prepare('DELETE FROM sessions WHERE expires<=?').run(now)
    const profile = (id: string) =>
      conn.prepare('SELECT * FROM profiles WHERE login=?').get(id) as
        Profile | undefined
    function view(id: string) {
      const p = profile(id)!
      return {
        login: id,
        name: p.name,
        goal: p.goal,
        sessions: conn
          .prepare(
            'SELECT expires FROM sessions WHERE login=? ORDER BY expires DESC',
          )
          .all(id),
      }
    }
    if (action === 'recover') {
      if (
        typeof login !== 'string' ||
        typeof password !== 'string' ||
        password.length < 14 ||
        password.length > 256 ||
        typeof recovery !== 'string' ||
        recovery.length !== 48
      )
        throw new HttpError(
          400,
          'Check the username, recovery code and new password length.',
        )
      const proof = digest(recovery)
      if (
        !conn
          .prepare('SELECT 1 FROM recovery WHERE login=? AND proof=?')
          .get(login, proof)
      )
        throw new HttpError(403, 'Recovery unavailable.')
      if (pending >= 2) throw new HttpError(429, 'Retry shortly.')
      const salt = randomBytes(16).toString('hex')
      pending++
      try {
        const next = await hash(password, salt)
        conn.exec('BEGIN IMMEDIATE')
        try {
          if (
            !conn
              .prepare('DELETE FROM recovery WHERE login=? AND proof=?')
              .run(login, proof).changes
          )
            throw new HttpError(403, 'Code no longer valid.')
          conn
            .prepare('UPDATE profiles SET salt=?,verifier=? WHERE login=?')
            .run(salt, next.toString('hex'), login)
          conn.prepare('DELETE FROM sessions WHERE login=?').run(login)
          conn.exec('COMMIT')
        } catch (e) {
          conn.exec('ROLLBACK')
          throw e
        }
      } finally {
        pending--
      }
      return { reset: true }
    }
    if (action === 'register' || action === 'login') {
      if (
        typeof login !== 'string' ||
        !/^[-a-z0-9_]{3,32}$/.test(login) ||
        typeof password !== 'string' ||
        password.length < 14 ||
        password.length > 256
      )
        throw new HttpError(
          400,
          'Use 3–32 lowercase letters, numbers, underscores or hyphens and a 14–256 character password.',
        )
      if (pending >= 2) throw new HttpError(429, 'Please retry shortly')
      const existing = profile(login),
        salt = existing?.salt ?? randomBytes(16).toString('hex')
      pending++
      let result: Buffer
      try {
        result = await hash(password, salt)
      } finally {
        pending--
      }
      if (action === 'register') {
        if (
          existing ||
          !conn
            .prepare(
              'INSERT OR IGNORE INTO profiles(login,name,salt,verifier) VALUES(?,?,?,?)',
            )
            .run(login, login, salt, result.toString('hex')).changes
        )
          throw new HttpError(409, 'Choose another username')
      } else if (
        !existing ||
        !timingSafeEqual(result, Buffer.from(existing.verifier, 'hex')) ||
        profile(login)?.salt !== salt
      )
        throw new HttpError(401, 'Invalid login')
      const token = randomBytes(32).toString('hex')
      conn
        .prepare('INSERT INTO sessions VALUES(?,?,?)')
        .run(digest(token), login, now + 3600000)
      return { ...view(login), session: token }
    }
    const id = digest(typeof session === 'string' ? session : '')
    const user = conn
      .prepare('SELECT login FROM sessions WHERE id=?')
      .get(id)?.login
    if (typeof user !== 'string')
      throw new HttpError(401, 'Session expired. Sign in again.')
    if (action === 'issue') {
      const current = profile(user)!
      if (typeof password !== 'string' || password.length > 256 || pending >= 2)
        throw new HttpError(400, 'Current password required.')
      pending++
      try {
        const test = await hash(password, current.salt)
        if (
          !timingSafeEqual(test, Buffer.from(current.verifier, 'hex')) ||
          !conn
            .prepare('SELECT 1 FROM sessions WHERE id=? AND expires>?')
            .get(id, Date.now())
        )
          throw new HttpError(403, 'Verify your password and session.')
        const code = randomBytes(24).toString('hex')
        conn
          .prepare('INSERT OR REPLACE INTO recovery(login,proof) VALUES(?,?)')
          .run(user, digest(code))
        return { ...view(user), code }
      } finally {
        pending--
      }
    }
    if (action === 'logout') {
      conn.prepare('DELETE FROM sessions WHERE id=?').run(id)
      return {}
    }
    if (action === 'revoke')
      conn.prepare('DELETE FROM sessions WHERE login=? AND id<>?').run(user, id)
    else if (action === 'delete') {
      const p = profile(user)!
      if (typeof password !== 'string' || password.length > 256 || pending >= 2)
        throw new HttpError(400, 'Password required')
      pending++
      try {
        const result = await hash(password, p.salt)
        if (!timingSafeEqual(result, Buffer.from(p.verifier, 'hex')))
          throw new HttpError(403, 'Incorrect password')
        conn
          .prepare(
            'DELETE FROM profiles WHERE login=? AND salt=? AND EXISTS(SELECT 1 FROM sessions WHERE id=?)',
          )
          .run(user, p.salt, id)
        return {}
      } finally {
        pending--
      }
    } else if (action === 'update') {
      if (
        typeof name !== 'string' ||
        !name.trim() ||
        name.length > 60 ||
        typeof goal !== 'string' ||
        goal.length > 240
      )
        throw new HttpError(400, 'Check display name and goal')
      conn
        .prepare('UPDATE profiles SET name=?,goal=? WHERE login=?')
        .run(name.trim(), goal, user)
    } else if (action !== 'profile')
      throw new HttpError(400, 'Unknown operation')
    return view(user)
  }
  return {
    handle,
    close: () => db?.close(),
    health: () => {
      try {
        return db?.prepare('SELECT 1').get() ? 'Connected' : 'Not opened'
      } catch {
        return 'Unavailable'
      }
    },
  }
}
