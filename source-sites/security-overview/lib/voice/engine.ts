export type VoicePhase = 'idle' | 'requesting' | 'listening' | 'paused' | 'error' | 'unsupported'
export type VoiceSnapshot = {
  phase: VoicePhase
  message: string
  level: number
  activity: 'quiet' | 'sound' | 'silent'
  elapsed: number
  devices: { id: string; label: string }[]
  settings: { echoCancellation?: boolean; noiseSuppression?: boolean; autoGainControl?: boolean }
}

export const initialVoiceSnapshot: VoiceSnapshot = {
  phase: 'idle', message: 'Microphone is off. Start when you are ready.', level: 0,
  activity: 'quiet', elapsed: 0, devices: [], settings: {},
}

function explain(error: unknown): string {
  const name = error instanceof Error ? error.name : ''
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'Microphone access was blocked. Allow microphone access in site settings, then retry. Embedded browsers may require opening this page directly.'
  if (name === 'NotFoundError') return 'No microphone was found. Connect an audio input and retry.'
  if (name === 'NotReadableError') return 'The microphone is busy or unavailable. Close other audio apps and retry.'
  if (name === 'OverconstrainedError') return 'The selected microphone is unavailable. Choose System default and retry.'
  return 'Audio could not start. Check your device and site permissions, then retry.'
}

/** One local stream, no recording, storage, speech service or upload. */
export class VoiceEngine {
  private snapshot: VoiceSnapshot = { ...initialVoiceSnapshot }
  private listeners = new Set<(value: VoiceSnapshot) => void>()
  private stream: MediaStream | null = null
  private context: AudioContext | null = null
  private source: MediaStreamAudioSourceNode | null = null
  private analyser: AnalyserNode | null = null
  private timer: ReturnType<typeof setInterval> | null = null
  private generation = 0
  private pending = false
  private disposed = false
  private startedAt = 0
  private lastSound = 0
  private media: MediaDevices | null = null
  private permission: PermissionStatus | null = null

  subscribe(listener: (value: VoiceSnapshot) => void) {
    this.listeners.add(listener)
    listener(this.snapshot)
    return () => { this.listeners.delete(listener) }
  }

  private update(patch: Partial<VoiceSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch }
    for (const listener of this.listeners) listener(this.snapshot)
  }

  async initialize() {
    if (this.disposed) return
    if (!globalThis.isSecureContext || !navigator.mediaDevices?.getUserMedia || typeof AudioContext === 'undefined') {
      this.update({ phase: 'unsupported', message: 'Local audio needs HTTPS and a browser with microphone and Web Audio support. Open this page in current Chrome, Edge, Firefox or Safari; text chat remains available.' })
      return
    }
    this.media = navigator.mediaDevices
    this.media.addEventListener('devicechange', this.devicesChanged)
    await this.refreshDevices()
    try {
      const permission = await navigator.permissions.query({ name: 'microphone' as PermissionName })
      if (this.disposed) return
      this.permission = permission
      permission.addEventListener('change', this.permissionChanged)
    } catch { /* Permission queries are optional; getUserMedia remains authoritative. */ }
  }

  private permissionChanged = () => {
    if (this.permission?.state === 'denied') this.fail('Microphone permission was revoked. Allow access in site settings before retrying.')
  }

  private devicesChanged = () => { void this.refreshDevices() }

  private async refreshDevices() {
    try {
      const inputs = (await this.media?.enumerateDevices() ?? []).filter(d => d.kind === 'audioinput')
      if (this.disposed) return
      this.update({ devices: inputs.filter(d => d.deviceId && d.deviceId !== 'default').map((d, i) => ({ id: d.deviceId, label: d.label || `Microphone ${i + 1}` })) })
      const selected = this.stream?.getAudioTracks()[0]?.getSettings().deviceId
      if (selected && !inputs.some(d => d.deviceId === selected)) this.fail('The active microphone was disconnected. Reconnect it or select another device, then retry.')
    } catch { /* Hidden device names or enumeration failures do not prevent default capture. */ }
  }

  async start(deviceId = '') {
    if (this.disposed || this.pending || this.snapshot.phase === 'unsupported' || this.stream) return
    if (!this.media) await this.initialize()
    if (!this.media || this.disposed) return
    const generation = ++this.generation
    this.pending = true
    this.update({ phase: 'requesting', message: 'Waiting for your browser’s microphone permission…', level: 0, elapsed: 0, settings: {} })
    try {
      const supported = this.media.getSupportedConstraints()
      const stream = await this.media.getUserMedia({ video: false, audio: {
        ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
        ...(supported.echoCancellation ? { echoCancellation: true } : {}),
        ...(supported.noiseSuppression ? { noiseSuppression: true } : {}),
        ...(supported.autoGainControl ? { autoGainControl: true } : {}),
      } })
      if (this.disposed || generation !== this.generation) {
        stream.getTracks().forEach(track => track.stop())
        return
      }
      this.stream = stream
      const track = stream.getAudioTracks()[0]
      if (!track) throw new Error('No audio track')
      track.onended = () => this.fail('Microphone disconnected or permission ended. Select an available input and retry.')
      track.onmute = () => this.update({ level: 0, activity: 'quiet', message: 'The microphone is temporarily muted by your device or browser.' })
      track.onunmute = () => { if (this.snapshot.phase === 'listening') this.update({ message: 'Input restored. Audio is processed only in this tab.' }) }
      const context = new AudioContext()
      this.context = context
      await context.resume()
      if (this.disposed || generation !== this.generation) return
      this.source = context.createMediaStreamSource(stream)
      this.analyser = context.createAnalyser()
      this.analyser.fftSize = 512
      this.source.connect(this.analyser)
      // Deliberately never connect to destination: no speaker feedback.
      const settings = track.getSettings()
      this.startedAt = performance.now()
      this.lastSound = this.startedAt
      this.update({ phase: 'listening', activity: 'quiet', message: 'Listening locally. Audio is neither recorded nor uploaded.', settings: {
        echoCancellation: settings.echoCancellation,
        noiseSuppression: settings.noiseSuppression,
        autoGainControl: settings.autoGainControl,
      } })
      const samples = new Float32Array(512)
      this.timer = setInterval(() => {
        if (this.snapshot.phase !== 'listening' || !this.analyser) return
        this.analyser.getFloatTimeDomainData(samples)
        const rms = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length)
        const now = performance.now()
        if (rms >= 0.015) this.lastSound = now
        this.update({ level: Math.min(1, rms * 5), elapsed: Math.floor((now - this.startedAt) / 1000),
          activity: rms >= 0.015 ? 'sound' : now - this.lastSound >= 3000 ? 'silent' : 'quiet' })
        if (now - this.startedAt >= 10 * 60 * 1000) this.stop('Session ended after 10 minutes. Start a new session when ready.')
      }, 80)
      await this.refreshDevices()
    } catch (error) {
      if (generation === this.generation && !this.disposed) this.fail(explain(error))
    } finally {
      this.pending = false
      if (!this.disposed && this.snapshot.phase === 'requesting' && generation !== this.generation) this.update({ phase: 'idle' })
    }
  }

  pause() {
    if (this.snapshot.phase !== 'listening') return
    this.stream?.getTracks().forEach(track => { track.enabled = false })
    void this.context?.suspend().catch(() => this.fail('Audio pause failed. The microphone has been released; retry when ready.'))
    this.update({ phase: 'paused', level: 0, activity: 'quiet', message: 'Paused. Input is muted; the device remains reserved. Stop releases it.' })
  }

  async resume() {
    if (this.snapshot.phase !== 'paused') return
    const generation = this.generation
    try {
      await this.context?.resume()
      if (generation !== this.generation || this.disposed) return
      this.stream?.getTracks().forEach(track => { track.enabled = true })
      this.lastSound = performance.now()
      this.update({ phase: 'listening', message: 'Listening locally. Audio is neither recorded nor uploaded.' })
    } catch { this.fail('Audio could not resume. The microphone has been released. Try starting again.') }
  }

  private release() {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
    this.stream?.getTracks().forEach(track => { track.onended = null; track.onmute = null; track.onunmute = null; track.stop() })
    this.stream = null
    this.source?.disconnect()
    this.analyser?.disconnect()
    this.source = null
    this.analyser = null
    if (this.context && this.context.state !== 'closed') void this.context.close().catch(() => {})
    this.context = null
  }

  private fail(message: string) {
    ++this.generation
    this.release()
    this.update({ phase: 'error', message, level: 0, activity: 'quiet' })
  }

  stop(message = 'Microphone released. No audio was saved.') {
    ++this.generation
    this.release()
    this.update({ phase: this.pending ? 'requesting' : 'idle', message: this.pending ? 'Cancelled. Dismiss the browser permission prompt; any late stream will be released immediately.' : message, level: 0, activity: 'quiet' })
  }

  reset() {
    this.stop()
    this.update({ elapsed: 0, settings: {} })
  }

  dispose() {
    this.stop()
    this.disposed = true
    this.media?.removeEventListener('devicechange', this.devicesChanged)
    this.permission?.removeEventListener('change', this.permissionChanged)
    this.listeners.clear()
  }
}
