import { useState } from 'react'
const key = 'cyvora.context.v1'
export default function Memory({
  apply,
  busy,
}: {
  apply: (s: string) => void
  busy: boolean
}) {
  const [draft, edit] = useState(''),
    [msg, say] = useState('')
  function run(action: string) {
    try {
      const raw = localStorage.getItem(key)
      if (raw && JSON.parse(raw).until <= Date.now())
        localStorage.removeItem(key)
      if (action === 'clear') {
        edit('')
        localStorage.removeItem(key)
        say('Deleted. Check any existing prompt separately.')
      } else if (action === 'save') {
        localStorage.setItem(
          key,
          JSON.stringify({ text: draft, until: Date.now() + 7 * 86400000 }),
        )
        say('Saved. Expires on first review after seven days.')
      } else {
        const data = JSON.parse(localStorage.getItem(key) || 'null')
        edit(typeof data?.text === 'string' ? data.text.slice(0, 240) : '')
        say(data ? 'Review before inserting.' : 'No active memory.')
      }
    } catch {
      say('Device storage unavailable.')
    }
  }
  return (
    <details>
      <summary>Local context note</summary>
      <p>
        Optional, unencrypted on this browser. Avoid personal information. Only
        inserted on request. Review the prompt before sending.
      </p>
      <textarea
        aria-label="Context note"
        maxLength={240}
        value={draft}
        onChange={(e) => edit(e.target.value)}
      />
      <button onClick={() => run('load')}>Read saved note</button>{' '}
      <button disabled={!draft.trim()} onClick={() => run('save')}>
        Save for 7 days
      </button>{' '}
      <button disabled={!draft.trim() || busy} onClick={() => apply(draft)}>
        Insert into prompt
      </button>{' '}
      <button onClick={() => run('clear')}>Delete note</button>
      <p role="status">{msg}</p>
    </details>
  )
}
