import WorkflowButton from '../components/WorkflowButton'
import LearningCloud from './LearningCloud'
import StudioCloud from './StudioCloud'
import type {Workspace} from '../hooks/useWorkspace'
import { useState, useEffect } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { connectCloud } from '../utils/cloud'
const callback = () => location.origin + '/'
export default function Cloud({w}:{w:Workspace}) {
  const [providers,setProviders]=useState<Record<string,boolean>>({})
  const [client, ready] = useState<SupabaseClient>(),
    [message, say] = useState('Checking configuration…'),
    [email, setEmail] = useState(''),
    [pass, setPass] = useState(''),
    [account, user] = useState(''),
    [busy, wait] = useState(false),
    [code, setCode] = useState(''),
    [factor, select] = useState(''),
    [qr, image] = useState(''),
    [setupKey, setSetupKey] = useState(''),
    [verified, verify] = useState(false)
  useEffect(() => {
    let active = true
    let unsubscribe: (() => void) | undefined
    connectCloud()
      .then(async (c) => {
        if (!active) return
        const subscription = c.auth.onAuthStateChange((event, session) => {
          if (!active) return
          user(session?.user.email || '')
          if (!session) { verify(false); select(''); image(''); setSetupKey(''); setCode('') }
          if (event === 'PASSWORD_RECOVERY') say('Recovery link accepted. Set your new password below.')
        })
        unsubscribe = () => subscription.data.subscription.unsubscribe()
        const result = await c.auth.getSession()
        if (result.error) throw result.error
        if (!active) return
        const assurance=await c.auth.mfa.getAuthenticatorAssuranceLevel()
        if(!active)return
        verify(assurance.data?.currentLevel==='aal2')
        ready(c)
        void fetch('/cloud.json').then(r=>r.json()).then(({url,key})=>fetch(url+'/auth/v1/settings',{headers:{apikey:key}})).then(r=>r.json()).then(settings=>{if(active)setProviders(settings.external||{})}).catch(()=>{})
        user(result.data.session?.user.email || '')
        say(
          'Connected. Verify your authenticator before transferring progress.',
        )
      })
      .catch(() => {
        if (active)
          say(
            'Cloud is off. Set the two public Supabase configuration values as described in CLOUD.md. Local features remain available.',
          )
      })
    return () => {
      active = false
      unsubscribe?.()
    }
  }, [])
  async function run(action: string) {
    if (!client) return
    const { auth } = client
    wait(true)
    say('Working…')
    try {
      if (action === 'google' || action === 'github') {
        const r = await auth.signInWithOAuth({
          provider: action,
          options: { redirectTo: callback() },
        })
        if (r.error) throw r.error
        return
      }
      if (action === 'create') {
        const r = await auth.signUp({
          email,
          password: pass,
          options: { emailRedirectTo: callback() },
        })
        if (r.error) throw r.error
        if (!r.data.session) {
          say('Check your email for the verification link.')
          return
        }
      } else if (action === 'login') {
        const r = await auth.signInWithPassword({ email, password: pass })
        if (r.error) throw r.error
      } else if (action === 'reset') {
        const r = await auth.resetPasswordForEmail(email, {
          redirectTo: callback(),
        })
        if (r.error) throw r.error
        say(
          'Check your inbox. Open the recovery link in this browser and set a new password.',
        )
        return
      } else if (action === 'change') {
        const r = await auth.updateUser({ password: pass })
        if (r.error) throw r.error
      } else if (action === 'registerKey' || action === 'key') {
        const r =
          action === 'key'
            ? await auth.signInWithPasskey()
            : await auth.registerPasskey()
        if (r.error) throw r.error
      } else if (action === 'logout') {
        const r = await auth.signOut({ scope: 'local' })
        if (r.error) throw r.error
        user('')
        select('')
        image(''); setSetupKey(''); setCode('')
        verify(false)
        say('Signed out.')
        return
      } else if (action === 'setup') {
        const r = await auth.mfa.listFactors()
        if (r.error) throw r.error
        if (r.data.totp.length) {
          select(r.data.totp[0].id)
          say('Enter the current authenticator code.')
          return
        }
        // Only discard unfinished enrollments; never remove a verified authenticator.
        for (const pending of r.data.all.filter(f => f.factor_type === 'totp' && f.status === 'unverified')) {
          const removed = await auth.mfa.unenroll({ factorId: pending.id })
          if (removed.error) throw removed.error
        }
        const add = await auth.mfa.enroll({
          factorType: 'totp',
          issuer: 'CYVORA',
        })
        if (add.error) throw add.error
        image(add.data.totp.qr_code)
        setSetupKey(add.data.totp.secret)
        select(add.data.id)
        say('Scan the QR with your authenticator. Keep the setup private.')
        return
      } else if (action === 'verify') {
        const r = await auth.mfa.challengeAndVerify({ factorId: factor, code })
        if (r.error) throw r.error
        image(''); setSetupKey(''); setCode('')
        select('')
      } else if (['upload', 'restore', 'remove'].includes(action)) {
        const u = await auth.getUser()
        if (!u.data.user) throw Error('Sign in again.')
        const owner = u.data.user.id
        const table = client.from('cyvora_progress_v7')
        if (action === 'upload') {
          const lessons = JSON.parse(
            localStorage.getItem('cyvora.academy.v7') || '[]',
          )
          if (
            !Array.isArray(lessons) ||
            !lessons.every((n) => Number.isInteger(n) && n >= 0 && n < 54)
          )
            throw Error('Invalid device progress.')
          if (
            !confirm(
              'Replace your cloud copy with ' +
                lessons.length +
                ' completed lesson IDs?',
            )
          )
            return
          const r = await table.upsert({
            owner,
            lessons,
            saved_at: new Date().toISOString(),
          })
          if (r.error) throw r.error
        } else if (action === 'restore') {
          const r = await table
            .select('lessons,saved_at')
            .eq('owner', owner)
            .single()
          if (r.error) throw r.error
          const a = r.data.lessons
          if (
            !Array.isArray(a) ||
            !a.every((n) => Number.isInteger(n) && n >= 0 && n < 54)
          )
            throw Error('Invalid progress.')
          if (
            !confirm(
              'Replace shared browser progress with ' +
                a.length +
                ' lessons from ' +
                r.data.saved_at +
                '?',
            )
          )
            return
          localStorage.setItem('cyvora.academy.v7', JSON.stringify(a))
        } else {
          if (!confirm('Delete your cloud learning snapshot?')) return
          const r = await table.delete().eq('owner', owner)
          if (r.error) throw r.error
        }
        say('Learning snapshot operation completed.')
        return
      }
      const s = await auth.getSession()
      user(s.data.session?.user.email || '')
      const assurance = await auth.mfa.getAuthenticatorAssuranceLevel()
      verify(assurance.data?.currentLevel === 'aal2')
      say('Done. Cloud progress requires a verified second factor.')
    } catch (e) {
      say(
        e && typeof e === 'object' && 'message' in e && typeof e.message === 'string'
          ? e.message
          : 'Action failed. Check connection and provider configuration.',
      )
    } finally {
      wait(false)
      setPass('')
      setCode('')
    }
  }
  const button = (action: string, label: string) => (
    <WorkflowButton symbol={action==='logout'?'log-out':action==='upload'?'upload':action==='restore'?'download':['setup','verify','key','registerKey'].includes(action)?'key':'log-in'} disabled={busy} onClick={() => void run(action)}>
      {label}
    </WorkflowButton>
  )
  return (
    <div className="prism">
      <small>Cloud sign-in uses Supabase. Read the <a href="/legal.html#privacy" target="_blank" rel="noreferrer">privacy notice</a> before continuing.</small><br/>
      <strong>Cloud account · {account || 'Optional'}</strong>
      <p role="status">{message}</p>
      {client && (
        <fieldset disabled={busy}>
          {!account && (
            <label>
              Email
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
          )}
          <label>
            {account ? 'New password' : 'Password'}
            <input
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
            />
          </label>
          {!account ? (
            <>
              {button('login', 'Sign in with email')}
              {button('create', 'Create cloud account')}
              {button('reset', 'Send recovery link')}
              {providers.google?button('google','Continue with Google'):<small>Google login unavailable · </small>}
              {providers.github?button('github','Continue with GitHub'):<small>GitHub login unavailable · </small>}
              {button('key', 'Use a passkey')}
            </>
          ) : (
            <>
              {button('change', 'Update password')}
              {button('registerKey', 'Register passkey')}
              {button('logout', 'Sign out of cloud')}
              <p>
                Learning progress and Studio scenes transfer only on request. Incident records have separate backup controls in Reports.
                Your vault, messages and files remain separate.
              </p>
              {!verified &&
                !factor &&
                button('setup', 'Set up or verify authenticator')}
              {qr && (
                <div>
                  <img width="256" height="256" style={{background:'#fff',padding:16,maxWidth:'100%',height:'auto',boxSizing:'border-box'}} src={qr} alt="Authenticator enrollment QR" />
                  {setupKey && <details>
                    <summary>Can’t scan? Enter setup key manually</summary>
                    <p>In your authenticator, choose Enter a setup key. Account name: CYVORA. Key type: Time based.</p>
                    <label>Setup key (private)
                      <input readOnly value={setupKey} autoComplete="off" spellCheck={false} onFocus={e=>e.currentTarget.select()} />
                    </label>
                    <p>Keep this key private. Enter the six-digit code below to finish setup.</p>
                  </details>}
                </div>
              )}
              {factor && (
                <>
                  <label>
                    Six-digit code
                    <input
                      inputMode="numeric"
                      maxLength={6}
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                    />
                  </label>
                  {button('verify', 'Verify code')}
                </>
              )}
              {verified && (
                <>
                  {button('upload', 'Back up learning')}
                  {button('restore', 'Restore learning')}
                  {button('remove', 'Delete learning snapshot')}
                  <LearningCloud key={account+'-learning'} client={client}/><StudioCloud key={account} client={client} w={w}/>
                </>
              )}
            </>
          )}
        </fieldset>
      )}
    </div>
  )
}
