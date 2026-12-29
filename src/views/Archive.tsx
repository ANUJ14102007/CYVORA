import { useState } from 'react'
import type { Turn } from '../utils/nexus'
import { seal, unseal } from '../utils/vault'
type Entry = { name: string; body: string; expires: number }
const key = 'cyvora.private.chats.1'
function read() {
  try {
    const list = JSON.parse(localStorage.getItem(key) || '[]')
    if (!Array.isArray(list)) return []
    const valid: Entry[] = list
      .filter(
        (x) =>
          typeof x?.name === 'string' &&
          typeof x.body === 'string' &&
          x.expires > Date.now(),
      )
      .slice(0, 12)
    if (valid.length !== list.length)
      localStorage.setItem(key, JSON.stringify(valid))
    return valid
  } catch {
    return []
  }
}
export default function Archive({
  turns,
  restore,
  busy,
}: {
  turns: Turn[]
  restore: (t: Turn[]) => void
  busy: boolean
}) {
  const [entries, set] = useState(read),
    [name, title] = useState(''),
    [pass, password] = useState(''),
    [msg, say] = useState(''),
    [waiting, wait] = useState(false)
  function save(list: Entry[]) {
    try {
      localStorage.setItem(key, JSON.stringify(list))
      set(list)
      say('Local library updated.')
    } catch {
      say('Device storage unavailable.')
    }
  }
  async function process(item?: Entry) {
    wait(true)
    try {
      if (!item) {
        if (
          !name.trim() ||
          entries.length >= 12 ||
          entries.some((e) => e.name === name.trim())
        ) {
          say('Use a unique title. Up to 12 chats.')
          return
        }
        const body = await seal(pass, JSON.stringify(turns))
        save([
          { name: name.trim(), body, expires: Date.now() + 30 * 86400000 },
          ...entries,
        ])
        title('')
      } else {
        if (item.expires <= Date.now()) throw Error()
        const decoded = JSON.parse(await unseal(pass, item.body))
        if (
          !Array.isArray(decoded) ||
          decoded.length > 8 ||
          !decoded.every((t) =>
            [t.source, t.question, t.answer].every(
              (s) => typeof s === 'string',
            ),
          )
        )
          throw Error()
        if (!turns.length || confirm('Replace the current conversation?')) {
          restore(decoded)
          say('Restored to this tab. No messages were sent.')
        }
      }
    } catch {
      say(
        'Check the passphrase, expiry and size. Maximum 12,000 serialized characters.',
      )
    } finally {
      password('')
      wait(false)
    }
  }
  return (
    <details className="prism">
      <summary>Encrypted conversations · {entries.length}/12</summary>
      <p>
        Only save with permission. Titles are visible on this browser. Message
        contents require your passphrase. Entries expire on the next library
        visit after 30 days.
      </p>
      <fieldset disabled={busy || waiting}>
        <label>
          Title or search
          <input
            maxLength={60}
            value={name}
            onChange={(e) => title(e.target.value)}
          />
        </label>
        <label>
          Archive passphrase
          <input
            type="password"
            autoComplete="off"
            value={pass}
            onChange={(e) => password(e.target.value)}
          />
        </label>
        <button
          disabled={!turns.length || pass.length < 14}
          onClick={() => process()}
        >
          Save chat · 14+ character passphrase
        </button>
        {entries
          .filter((e) => e.name.toLowerCase().includes(name.toLowerCase()))
          .map((e) => (
            <div key={e.name}>
              <p>
                {e.name} · expires {new Date(e.expires).toLocaleDateString()}
              </p>
              <button disabled={pass.length < 14} onClick={() => process(e)}>
                Restore chat
              </button>
              <button
                onClick={() => {
                  const label = prompt('New title', e.name)?.trim().slice(0, 60)
                  if (label && !entries.some((x) => x.name === label))
                    save(
                      entries.map((x) => (x === e ? { ...e, name: label } : x)),
                    )
                }}
              >
                Rename chat
              </button>
              <button
                onClick={() => {
                  if (confirm('Delete this encrypted chat?'))
                    save(entries.filter((x) => x !== e))
                }}
              >
                Delete chat
              </button>
            </div>
          ))}
      </fieldset>
      <p role="status">{msg}</p>
    </details>
  )
}
