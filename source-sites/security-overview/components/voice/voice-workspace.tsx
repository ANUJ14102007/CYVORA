'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { VoiceEngine, initialVoiceSnapshot } from '@/lib/voice/engine'
import { Button } from '@/components/ui/button'

const phaseNames = { idle: 'Ready when you are', requesting: 'Permission pending', listening: 'Listening locally', paused: 'Session paused', error: 'Needs attention', unsupported: 'Audio unavailable' }

export function VoiceWorkspace() {
  const engine = useRef<VoiceEngine | null>(null)
  const [snapshot, setSnapshot] = useState(initialVoiceSnapshot)
  const [device, setDevice] = useState('')
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const voice = new VoiceEngine()
    engine.current = voice
    const unsubscribe = voice.subscribe(setSnapshot)
    void voice.initialize().then(() => setReady(true))
    const release = () => voice.stop('Microphone released when this tab became inactive. Start again when ready.')
    const visibility = () => { if (document.hidden) release() }
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', release)
    return () => {
      unsubscribe()
      voice.dispose()
      engine.current = null
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', release)
    }
  }, [])

  const { phase, level, activity } = snapshot
  const active = phase === 'listening' || phase === 'paused'
  const locked = active || phase === 'requesting'
  const levelPercent = Math.round(level * 100)
  const signal = phase === 'listening' ? activity === 'sound' ? 'Sound detected' : activity === 'silent' ? 'Silence detected' : 'Quiet input' : 'No active input'
  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[1.25fr_1fr]">
        <section className="glass voice-stage overflow-hidden rounded-glass p-6 sm:p-8" aria-labelledby="voice-session-title" data-phase={phase}>
          <div className="flex items-start justify-between gap-4">
            <div><p className="text-eyebrow">CYVORA Voice / Local audio</p><h2 id="voice-session-title" className="mt-2 font-serif text-xl">{phaseNames[phase]}</h2></div>
            <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary">On device</span>
          </div>
          <div className="voice-orbit" aria-hidden="true" style={{ '--voice-level': level } as CSSProperties}>
            <div className="voice-orbit-ring" /><div className="voice-orbit-core"><span /><span /></div>
          </div>
          <div className="text-center"><p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">{signal}</p><p className="mt-2 text-xs text-muted-foreground">Signal amplitude · not speech recognition</p></div>
          <div className="mt-6 space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground"><span>Input level</span><span aria-hidden="true">{levelPercent}%</span></div>
            <div role="meter" aria-label="Microphone input level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={levelPercent} className="h-2 overflow-hidden rounded-full bg-surface-strong"><div className="h-full rounded-full bg-primary transition-[width] duration-75" style={{ width: `${levelPercent}%` }} /></div>
          </div>
          <p role="status" aria-live="polite" className="mt-5 min-h-12 text-sm leading-relaxed text-muted-foreground">{snapshot.message}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="primary" disabled={!ready || locked || phase === 'unsupported'} onClick={() => void engine.current?.start(device)}>{phase === 'error' ? 'Retry microphone' : 'Start microphone'}</Button>
            {phase === 'listening' && <Button onClick={() => engine.current?.pause()}>Pause</Button>}
            {phase === 'paused' && <Button onClick={() => void engine.current?.resume()}>Resume</Button>}
            {locked && <Button variant="danger" onClick={() => engine.current?.stop()}>{phase === 'requesting' ? 'Cancel request' : 'Stop microphone'}</Button>}
            <Button variant="quiet" disabled={phase === 'requesting' || phase === 'unsupported'} onClick={() => engine.current?.reset()}>Reset session</Button>
          </div>
        </section>
        <div className="space-y-5">
          <section className="glass rounded-glass p-6" aria-labelledby="input-title">
            <p className="text-eyebrow">Input configuration</p><h2 id="input-title" className="mt-2 font-serif text-xl">Your microphone. Your control.</h2>
            <label htmlFor="voice-device" className="mt-6 block text-sm font-semibold">Audio input</label>
            <select id="voice-device" value={device} disabled={locked || phase === 'unsupported'} onChange={event => setDevice(event.target.value)} aria-describedby="device-help" className="focus-ring mt-2 w-full min-w-0 rounded-xl border border-border bg-background-elevated p-3 text-sm">
              <option value="">System default</option>{snapshot.devices.map(input => <option key={input.id} value={input.id}>{input.label}</option>)}
            </select>
            <p id="device-help" className="mt-2 text-xs leading-relaxed text-muted-foreground">Device names may appear only after permission. Stop before changing input. This setting is not saved.</p>
            <dl className="mt-6 space-y-3 text-sm">
              {([['Echo cancellation', 'echoCancellation'], ['Noise suppression', 'noiseSuppression'], ['Automatic gain', 'autoGainControl']] as const).map(([label, key]) => <div key={key} className="flex justify-between gap-3 border-b border-border pb-3"><dt className="text-muted-foreground">{label}</dt><dd>{snapshot.settings[key] === true ? 'Enabled' : snapshot.settings[key] === false ? 'Disabled' : 'Not reported'}</dd></div>)}
              <div className="flex justify-between"><dt className="text-muted-foreground">Session duration</dt><dd className="font-mono">{Math.floor(snapshot.elapsed / 60)}:{String(snapshot.elapsed % 60).padStart(2, '0')}</dd></div>
            </dl>
          </section>
          <section className="glass-soft rounded-glass p-6">
            <h2 className="font-serif text-base font-semibold">Private by design</h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground"><li>Starts only after your click and browser permission.</li><li>No recordings, transcripts, uploads or stored audio.</li><li>Stop, navigation or an inactive tab releases the microphone. Sessions end after 10 minutes.</li><li>Sound detection uses signal amplitude; background noise can trigger it.</li></ul>
          </section>
        </div>
      </div>
      <section className="glass-soft rounded-glass p-6">
        <div className="flex flex-wrap items-start justify-between gap-4"><div className="max-w-2xl"><h2 className="font-serif text-lg font-semibold">Voice foundation, with a clear boundary</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">This workspace measures real microphone input locally. It does not transcribe, recognize language or send audio to AI. Multilingual dictation and spoken conversation are separate roadmap batches. You can already use the text assistant.</p></div><Link href="/assistant" onClick={() => engine.current?.stop()} className="focus-ring rounded-full border border-border px-4 py-2 text-sm font-semibold text-primary">Open text assistant ↗</Link></div>
        <details className="mt-5 border-t border-border pt-4 text-sm"><summary className="cursor-pointer font-semibold">Microphone not working?</summary><p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">Open this page directly over HTTPS. Check your browser’s site permissions and operating system microphone privacy settings. Connect an input, close apps that hold it exclusively, select System default, then retry. Browser permission dialogs cannot be dismissed by CYVORA. Physical microphone quality must be checked on your device.</p></details>
      </section>
    </div>
  )
}
