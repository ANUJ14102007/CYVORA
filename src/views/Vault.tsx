import { useEffect, useState } from 'react'
import { LockKeyhole } from 'lucide-react'
import { seal, unseal } from '../utils/vault'
const key = 'cyvora.private.v1'
function load() {
  try {
    return localStorage.getItem(key) || ''
  } catch {
    return ''
  }
}
export default function Vault() {
  const [raw, setRaw] = useState(load),
    [pass, password] = useState(''),
    [note, edit] = useState(''),
    [open, show] = useState(false),
    [busy, wait] = useState(false),
    [msg, say] = useState('')
  function lock() {
    edit('')
    password('')
    show(false)
    say('Locked. Unsaved edits cleared.')
  }
  useEffect(() => {
    if (!open) return
    const id = setTimeout(lock, 300000)
    return () => clearTimeout(id)
  }, [open, note])
  async function run(mode: 'save' | 'open' | 'restore', file?: File) {
    wait(true)
    try {
      if (load() !== raw) throw Error()
      if (mode === 'save') {
        const next = await seal(pass, note)
        if (load() !== raw) throw Error()
        localStorage.setItem(key, next)
        setRaw(next)
        lock()
        say('Saved and locked on this browser.')
      } else {
        if (file && file.size > 200000) throw Error()
        const value = file ? await file.text() : raw
        const plain = await unseal(pass, value)
        if (mode === 'restore') {
          if (raw) throw Error()
          localStorage.setItem(key, value)
          setRaw(value)
        }
        edit(plain)
        show(true)
        say('Unlocked. Save before leaving.')
      }
    } catch {
      say(
        'Could not complete. Check your passphrase, backup and storage access. Reload if another tab modified the note.',
      )
    } finally {
      wait(false)
    }
  }
  function backup() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }))
    a.download = 'cyvora-vault.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  return (
    <div className="prism">
      <header>
        <strong>
          <LockKeyhole size={18} /> PRIVATE NOTE
        </strong>
        <small>{open ? 'Unlocked' : raw ? 'Locked' : 'New vault'}</small>
      </header>
      <p>
        One encrypted note per browser profile. Use a unique passphrase. Without
        it, recovery is impossible. Keep an encrypted backup before clearing
        site data. An unlocked device can expose your note.
      </p>
      <label>
        Vault passphrase · 14+ characters
        <input
          disabled={busy || open}
          autoComplete="off"
          type="password"
          value={pass}
          maxLength={256}
          onChange={(e) => password(e.target.value)}
        />
      </label>
      {open ? (
        <>
          <label>
            Private note
            <textarea
              disabled={busy}
              spellCheck={false}
              maxLength={12000}
              value={note}
              onChange={(e) => edit(e.target.value)}
            />
          </label>
          <p>
            Locks after five minutes without edits. Unsaved changes are
            discarded.
          </p>
          <button disabled={busy || !note.trim()} onClick={() => run('save')}>
            Save and lock
          </button>{' '}
          <button disabled={busy} onClick={lock}>
            Discard and lock
          </button>
        </>
      ) : (
        <button
          disabled={busy || pass.length < 14}
          onClick={() => (raw ? run('open') : show(true))}
        >
          {raw ? 'Unlock' : 'Create note'}
        </button>
      )}
      {raw ? (
        <>
          <button disabled={busy} onClick={backup}>
            Download saved backup
          </button>
          {open && (
            <button
              disabled={busy}
              onClick={() => {
                if (
                  load() === raw &&
                  confirm('Permanently delete this local note?')
                ) {
                  localStorage.removeItem(key)
                  setRaw('')
                  lock()
                  say('Deleted from this browser.')
                }
              }}
            >
              Delete note
            </button>
          )}
        </>
      ) : (
        !open && (
          <label>
            Restore encrypted backup after entering passphrase
            <input
              disabled={busy || pass.length < 14}
              type="file"
              accept=".json"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) void run('restore', f)
                e.target.value = ''
              }}
            />
          </label>
        )
      )}
      <p role="status">{busy ? 'Processing locally…' : msg}</p>
    </div>
  )
}
