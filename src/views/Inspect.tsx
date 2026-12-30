import Research from './Research'
import { useEffect, useRef, useState } from 'react'
import { redact } from '../utils/sentinel'
import { readDocument } from '../utils/sentinelFiles'
async function decode(file: File) {
  if (
    file.size > 5000000 ||
    !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)
  )
    throw Error()
  const jsQR = (await import('jsqr')).default
  const image = await createImageBitmap(file)
  try {
    const scale = Math.min(1, 1600 / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = image.width * scale
    canvas.height = image.height * scale
    const c = canvas.getContext('2d')!
    c.drawImage(image, 0, 0, canvas.width, canvas.height)
    const result = jsQR(
      c.getImageData(0, 0, canvas.width, canvas.height).data,
      canvas.width,
      canvas.height,
    )
    if (!result) throw Error()
    return result.data.slice(0, 4096)
  } finally {
    image.close()
  }
}
export default function Inspect({ qr = false }: { qr?: boolean }) {
  const [text, set] = useState(''),
    [msg, say] = useState(''),
    [busy, wait] = useState(false)
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])
  async function read(files: File[]) {
    if (!files.length || busy) return
    if (files.length > 8 || files.reduce((n, f) => n + f.size, 0) > 16000000) {
      say('Choose up to 8 files totaling 16 MB or less.')
      return
    }
    const task = new AbortController()
    controller.current = task
    wait(true)
    set('')
    say('Reading locally…')
    const previews: string[] = []
    for (const file of files) {
      if (task.signal.aborted) break
      try {
        if (qr) {
          previews.push(await decode(file))
          break
        }
        const doc = await readDocument(file, task.signal, say)
        previews.push(
          [
            doc.name,
            file.size + ' bytes',
            doc.warning ? 'Sensitive patterns masked' : 'Review before sharing',
            doc.text.slice(0, 1500),
          ].join('\n'),
        )
      } catch {
        previews.push(
          qr
            ? 'No readable QR. Try a clear PNG or JPEG under 5 MB.'
            : redact(file.name) + ' · Invalid, unsupported or oversized file.',
        )
      }
    }
    set(task.signal.aborted ? '' : previews.join('\n\n'))
    say(task.signal.aborted ? 'Cancelled' : 'Local review finished')
    wait(false)
  }
  let url: URL | undefined
  try {
    if (qr && text) url = new URL(text)
  } catch {
    /* plain text */
  }
  return (
    <div
      className="prism"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        void read(Array.from(e.dataTransfer.files))
      }}
    >
      <strong>
        {qr ? 'QR & link preview' : 'Guard · Document inspection'}
      </strong>
      <p>
        {qr
          ? 'Drop a QR image or paste a URL. Nothing opens automatically.'
          : 'Drop up to 8 documents or images. Previews stay in this tab. File validation cannot establish safety.'}
      </p>
      <input
        aria-label={qr ? 'QR image' : 'Inspect files'}
        type="file"
        disabled={busy}
        multiple={!qr}
        accept={
          qr
            ? 'image/png,image/jpeg,image/webp'
            : '.txt,.pdf,.json,.md,.csv,.png,.jpg,.jpeg,.webp'
        }
        onChange={(e) => {
          void read(Array.from(e.target.files ?? []))
          e.target.value = ''
        }}
      />
      {busy && !qr && (
        <button onClick={() => controller.current?.abort()}>Cancel</button>
      )}
      <p role="status">{msg}</p>
      {(qr || text) && (
        <textarea
          aria-label={qr ? 'Decoded content or URL' : 'Document previews'}
          spellCheck={false}
          value={text}
          readOnly={!qr}
          onChange={(e) => set(e.target.value.slice(0, 4096))}
        />
      )}
      {url && (
        <p>
          Protocol {url.protocol} · Host {url.hostname || 'none'} ·{' '}
          {url.protocol !== 'https:' ? 'Non-HTTPS destination. ' : ''}
          {url.username || url.password ? 'Embedded credentials. ' : ''}
          {url.hostname.includes('xn--') ? 'Internationalized domain. ' : ''}
          Check the exact host against an official source.
        </p>
      )}
      <button
        disabled={busy}
        onClick={() => {
          set('')
          say('')
        }}
      >
        Clear preview
      </button>{' '}
      {!qr&&<Research/>}
      {!qr && (
        <a className="cy-back" href="#/security/verify">
          Compare file hashes
        </a>
      )}
    </div>
  )
}
