import { useCallback, useEffect, useRef, useState } from 'react'

interface LocalSpeechRecognitionResult {
  results: ArrayLike<ArrayLike<{ transcript: string }>>
  resultIndex: number
}

interface LocalSpeechRecognitionError extends Event {
  error?: string
}

interface LocalSpeechRecognition extends EventTarget {
  lang: string
  continuous: boolean
  interimResults: boolean
  processLocally?: boolean
  onresult: ((event: LocalSpeechRecognitionResult) => void) | null
  onerror: ((event: LocalSpeechRecognitionError) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

interface LocalSpeechRecognitionConstructor {
  new (): LocalSpeechRecognition
}

type SpeechWindow = Window & {
  SpeechRecognition?: LocalSpeechRecognitionConstructor
  webkitSpeechRecognition?: LocalSpeechRecognitionConstructor
}

// The global navbar and Creator use the same physical microphone.
let cancelMicrophone: (() => void) | null = null

export function claimVoice(cancel:()=>void){
  cancelMicrophone?.()
  cancelMicrophone=cancel
  return ()=>{if(cancelMicrophone===cancel)cancelMicrophone=null}
}

function detach(session: LocalSpeechRecognition) {
  session.onresult = null
  session.onerror = null
  session.onend = null
}

function abortSafely(session: LocalSpeechRecognition) {
  try { session.abort() } catch { /* The browser may have already ended recognition. */ }
}

export function useLocalVoiceCommands(
  onCommand: (transcript: string) => void,
  onUnavailable: (message: string) => void,
) {
  const [active, setActive] = useState(false)
  const recognition = useRef<LocalSpeechRecognition | null>(null)
  const cancelSession = useRef<(() => void) | null>(null)
  const deadline = useRef<number | undefined>(undefined)
  const SpeechRecognitionConstructor = (
    window as SpeechWindow
  ).SpeechRecognition ?? (window as SpeechWindow).webkitSpeechRecognition
  const [supported] = useState(() => {
    if (!window.isSecureContext || !SpeechRecognitionConstructor) return false
    try {
      return 'processLocally' in new SpeechRecognitionConstructor()
    } catch {
      return false
    }
  })

  const release = useCallback((session: LocalSpeechRecognition, abort: boolean) => {
    if (recognition.current !== session) return
    window.clearTimeout(deadline.current)
    recognition.current = null
    if (cancelMicrophone === cancelSession.current) cancelMicrophone = null
    cancelSession.current = null
    detach(session)
    if (abort) abortSafely(session)
    setActive(false)
  }, [])

  const stop = useCallback(() => {
    const session = recognition.current
    if (session) release(session, true)
  }, [release])

  const toggle = useCallback(() => {
    if (recognition.current) {
      stop()
      return
    }
    if (!supported || !SpeechRecognitionConstructor) {
      onUnavailable('On-device speech recognition is unavailable. Use Ctrl+K or the scene controls.')
      return
    }
    let session: LocalSpeechRecognition | undefined
    try {
      session = new SpeechRecognitionConstructor()
      if (!('processLocally' in session)) {
        onUnavailable('This browser cannot guarantee local-only voice processing.')
        return
      }
      const current = session
      current.processLocally = true
      if (current.processLocally !== true) {
        onUnavailable('Local recognition could not be enabled. Type your command instead.')
        return
      }
      current.lang = 'en-US'
      current.continuous = false
      current.interimResults = false
      current.onresult = (event) => {
        if (recognition.current !== current) return
        const transcript = event.results[event.resultIndex]?.[0]?.transcript.trim()
        if (!transcript) return
        release(current, true)
        onCommand(transcript)
      }
      current.onerror = (event) => {
        if (recognition.current !== current) return
        release(current, true)
        switch (event.error) {
          case 'aborted': return
          case 'not-allowed':
            onUnavailable('Microphone permission denied. Allow local microphone access or type your command.')
            return
          case 'service-not-allowed':
          case 'language-not-supported':
          case 'language-unavailable':
            onUnavailable('English on-device recognition is unavailable. Check your browser language pack or type your command.')
            return
          case 'audio-capture':
            onUnavailable('No microphone is available. Check the selected input device or type your command.')
            return
          default:
            onUnavailable(`Local voice command unavailable${event.error ? `: ${event.error}` : '.'}`)
        }
      }
      current.onend = () => release(current, false)
      cancelMicrophone?.()
      recognition.current = current
      cancelSession.current = () => release(current, true)
      cancelMicrophone = cancelSession.current
      setActive(true)
      deadline.current = window.setTimeout(() => {
        if (recognition.current !== current) return
        release(current, true)
        onUnavailable('Voice command timed out. Try again or type your command.')
      }, 30000)
      current.start()
    } catch {
      if (session) release(session, true)
      onUnavailable('Local voice commands could not start. Check microphone permission and on-device language support.')
    }
  }, [SpeechRecognitionConstructor, onCommand, onUnavailable, release, stop, supported])

  useEffect(() => {
    const cancelWhenHidden = () => { if (document.hidden) stop() }
    document.addEventListener('visibilitychange', cancelWhenHidden)
    window.addEventListener('pagehide', stop)
    return () => {
      window.removeEventListener('pagehide', stop)
      window.clearTimeout(deadline.current)
      document.removeEventListener('visibilitychange', cancelWhenHidden)
      const current = recognition.current
      if (current) {
        recognition.current = null
        if (cancelMicrophone === cancelSession.current) cancelMicrophone = null
        cancelSession.current = null
        detach(current)
        abortSafely(current)
      }
    }
  }, [stop])

  return { active, supported, toggle, stop }
}
