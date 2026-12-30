import { useState } from 'react'
import { studioBase } from '../utils/studioApi'
import { download } from '../hooks/useWorkspace'
import './prism.css'
type User = {
  login: string
  name: string
  goal: string
  sessions: { expires: number }[]
}
let token = ''
export default function Account() {
  const [recovery, setCode] = useState(''),
    [generated, display] = useState('')
  const [user, set] = useState<User>(),
    [login, id] = useState(''),
    [password, pass] = useState(''),
    [msg, say] = useState(''),
    [busy, wait] = useState(false)
  async function run(action: string) {
    if (
      action === 'delete' &&
      !confirm('Permanently delete this profile and all its sessions?')
    )
      return
    if (action === 'issue' && !confirm('Replace any existing recovery code?'))
      return
    display('')
    wait(true)
    try {
      const response = await fetch(studioBase + '/account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          login,
          password: [
            'login',
            'register',
            'delete',
            'issue',
            'recover',
          ].includes(action)
            ? password
            : undefined,
          session: token,
          recovery: action === 'recover' ? recovery.trim() : undefined,
          name: user?.name,
          goal: user?.goal,
        }),
        signal: AbortSignal.timeout(12000),
      })
      const data = await response.json()
      if (!response.ok) {
        if (response.status === 401) {
          token = ''
          set(undefined)
        }
        say(data.error)
        return
      }
      if (data.reset) {
        token = ''
        set(undefined)
        setCode('')
        say(
          'Password changed. All sessions ended. Sign in and generate a new recovery code.',
        )
        return
      }
      if (data.code) display(data.code)
      token = data.login ? (data.session ?? token) : ''
      set(
        data.login
          ? {
              login: data.login,
              name: data.name,
              goal: data.goal,
              sessions: data.sessions,
            }
          : undefined,
      )
      say(
        data.login
          ? 'Profile loaded from local API.'
          : action === 'delete'
            ? 'Profile deleted.'
            : 'Signed out.',
      )
    } catch {
      say('Local account service unavailable. Start the API and retry.')
    } finally {
      pass('')
      wait(false)
    }
  }
  return (
    <details className="prism">
      <summary>Local account · {user?.login ?? 'Sign in or register'}</summary>
      <p>
        Profiles live on the local API. Sessions expire after one hour. Browser
        settings, vault and learning history remain device-local and shared
        across local profiles. Generate a single-use recovery code after signing
        in. Keep it separate from your password.
      </p>
      <fieldset disabled={busy}>
        {user ? (
          <>
            <label>
              Display name
              <input
                value={user.name}
                maxLength={60}
                onChange={(e) => set({ ...user, name: e.target.value })}
              />
            </label>
            <label>
              Learning goal
              <input
                maxLength={240}
                value={user.goal}
                onChange={(e) => set({ ...user, goal: e.target.value })}
              />
            </label>
            <button onClick={() => run('update')}>Save profile</button>{' '}
            <button onClick={() => download(user, 'cyvora-profile.json')}>
              Export displayed profile
            </button>
            <p>Active sessions · {user.sessions.length}</p>
            {user.sessions.map((s, i) => (
              <small key={i}>
                Expires {new Date(s.expires).toLocaleString()}{' '}
              </small>
            ))}
            <button onClick={() => run('revoke')}>End other sessions</button>{' '}
            <button onClick={() => run('logout')}>Sign out</button>
          </>
        ) : (
          <>
            {token && (
              <button onClick={() => run('profile')}>Resume session</button>
            )}
            <label>
              Username
              <input
                autoComplete="username"
                value={login}
                onChange={(e) => id(e.target.value.toLowerCase())}
              />
            </label>
          </>
        )}
        <label>
          {user
            ? 'Current password for recovery code or deletion'
            : 'Password · 14+ characters'}
          <input
            type="password"
            maxLength={256}
            value={password}
            onChange={(e) => pass(e.target.value)}
          />
        </label>
        {user ? (
          <>
            <button disabled={!password} onClick={() => run('issue')}>
              Generate recovery code
            </button>
            {generated && (
              <p>
                Keep this private. Shown once. <code>{generated}</code>{' '}
                <button onClick={() => display('')}>Hide code</button>
              </p>
            )}
            <button disabled={!password} onClick={() => run('delete')}>
              Delete profile
            </button>
          </>
        ) : (
          <>
            <button onClick={() => run('login')}>Sign in</button>{' '}
            <button onClick={() => run('register')}>Register</button>
            <details>
              <summary>Recover local account</summary>
              <p>
                Enter your username and a new password above, then use your
                saved recovery code. This ends all active sessions.
              </p>
              <label>
                Single-use code
                <input
                  type="password"
                  autoComplete="off"
                  value={recovery}
                  onChange={(e) => setCode(e.target.value)}
                />
              </label>
              <button onClick={() => run('recover')}>
                Reset local password
              </button>
            </details>
          </>
        )}
      </fieldset>
      <p role="status">{busy ? 'Please wait…' : msg}</p>
    </details>
  )
}
