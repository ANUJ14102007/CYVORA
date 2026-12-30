import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react'

export type InterfaceSound = 'click' | 'theme' | 'studio' | 'route' | 'select'

// The tiny spectrum meter averages across frequency bins and can miss quiet bass.
 // Read the waveform on its existing tick only while glass lighting is subscribed.
const lightListeners = new Set<(level:number)=>void>()
export function subscribeLight(listener:(level:number)=>void){
  lightListeners.add(listener)
  return ()=>lightListeners.delete(listener)
}

let audioLevel = 0
const audioLevelListeners = new Set<() => void>()

function publishAudioLevel(level: number) {
  if (Math.abs(level - audioLevel) < 0.005) return
  audioLevel = level
  audioLevelListeners.forEach((listener) => listener())
}

function subscribeAudioLevel(listener: () => void) {
  audioLevelListeners.add(listener)
  return () => audioLevelListeners.delete(listener)
}

function useAudioLevel() {
  return useSyncExternalStore(subscribeAudioLevel, () => audioLevel, () => 0)
}

export function useInterfaceAudio(enabled: boolean, ambientEnabled: boolean, volume: number, sound:string) {
  const context = useRef<AudioContext | null>(null)
  const master = useRef<GainNode | null>(null)
  const analyser = useRef<AnalyserNode | null>(null)
  const supported = typeof window.AudioContext === 'function'

  const getContext = useCallback(() => {
    if (!supported) throw new Error('Web Audio is not supported in this browser.')
    if (!context.current) {
      const audioContext = new AudioContext()
      const output = audioContext.createGain()
      const meter = audioContext.createAnalyser()
      meter.fftSize = 128
      output.gain.value = volume
      output.connect(meter)
      meter.connect(audioContext.destination)
      context.current = audioContext
      master.current = output
      analyser.current = meter
    }
    return context.current
  }, [supported, volume])

  const activate = useCallback(async () => {
    const audioContext = getContext()
    if (audioContext.state !== 'running') await audioContext.resume()
  }, [getContext])

  const play = useCallback((sound: InterfaceSound) => {
    if (!enabled) return
    try {
      const audioContext = getContext()
      if (audioContext.state !== 'running') void audioContext.resume()
      const oscillator = audioContext.createOscillator()
      const envelope = audioContext.createGain()
      const start = audioContext.currentTime
      const tones: Record<InterfaceSound, { frequency: number; duration: number; type: OscillatorType }> = {
        route: {frequency:380,duration:.1,type:'sine'},
        select: {frequency:740,duration:.09,type:'sine'},
        click: { frequency: 620, duration: 0.075, type: 'sine' },
        theme: { frequency: 880, duration: 0.16, type: 'triangle' },
        studio: { frequency: 440, duration: 0.24, type: 'sine' },
      }
      const tone = tones[sound]
      oscillator.type = tone.type
      oscillator.frequency.setValueAtTime(tone.frequency, start)
      oscillator.frequency.exponentialRampToValueAtTime(tone.frequency * 0.68, start + tone.duration)
      envelope.gain.setValueAtTime(0.0001, start)
      envelope.gain.exponentialRampToValueAtTime(0.16, start + 0.012)
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + tone.duration)
      oscillator.connect(envelope)
      envelope.connect(master.current ?? audioContext.destination)
      oscillator.addEventListener('ended', () => {
        oscillator.disconnect()
        envelope.disconnect()
      }, { once: true })
      oscillator.start(start)
      oscillator.stop(start + tone.duration)
    } catch (error) {
      console.error('CYVORA interface audio could not be played.', error)
    }
  }, [enabled, getContext])

  useEffect(() => {
    if (!master.current || !context.current) return
    master.current.gain.setTargetAtTime(volume, context.current.currentTime, 0.08)
  }, [volume])

  useEffect(() => {
    if (!enabled || !ambientEnabled || !context.current || !master.current) {
      publishAudioLevel(0)
      return
    }

    const audioContext = context.current
    const oscillatorA = audioContext.createOscillator()
    const oscillatorB = audioContext.createOscillator()
    const ambientGain = audioContext.createGain()
    const meter = analyser.current
    if (!meter) return
    oscillatorA.type = 'sine'
    oscillatorA.frequency.value = sound==='Deep'?40:sound==='Aurora'?110:52
    oscillatorB.type = 'sine'
    oscillatorB.frequency.value = oscillatorA.frequency.value * 1.496
    oscillatorB.detune.value = 4
    ambientGain.gain.value = 0.018
    oscillatorA.connect(ambientGain)
    oscillatorB.connect(ambientGain)
    const spatial=sound==='Spatial orbit'?audioContext.createPanner():null
    const orbit=spatial?[audioContext.createOscillator(),audioContext.createOscillator()]:[]
    if(spatial){
      spatial.panningModel='HRTF'
      orbit[1].setPeriodicWave(audioContext.createPeriodicWave([0,-1],[0,0]))
      spatial.positionZ.value=0
      const now=audioContext.currentTime
      orbit.forEach((node,i)=>{
       node.frequency.value=1/12
       node.connect(i?spatial.positionZ:spatial.positionX)
       node.start(now)
      })
      ambientGain.connect(spatial);spatial.connect(master.current)
    }else ambientGain.connect(master.current)
    oscillatorA.start()
    oscillatorB.start()

    let timer = 0
    const samples = new Uint8Array(meter.frequencyBinCount)
    const wave = new Float32Array(meter.fftSize)
    const sampleLevel = () => {
      meter.getByteFrequencyData(samples)
      const average = samples.reduce((sum, sample) => sum + sample, 0) / samples.length / 255
      publishAudioLevel(average)
      if (lightListeners.size) {
        meter.getFloatTimeDomainData(wave)
        let energy = 0
        for (const sample of wave) energy += sample * sample
        const rms = Math.sqrt(energy / wave.length)
        lightListeners.forEach(listener => listener(Math.min(1, rms * 64)))
      }
      timer = window.setTimeout(sampleLevel, 250)
    }
    sampleLevel()

    return () => {
      window.clearTimeout(timer)
      lightListeners.forEach(listener => listener(0))
      oscillatorA.stop()
      oscillatorB.stop()
      oscillatorA.disconnect()
      oscillatorB.disconnect()
      orbit.forEach(node=>{node.stop();node.disconnect()})
      spatial?.disconnect()
      ambientGain.disconnect()
      publishAudioLevel(0)
    }
  }, [enabled, ambientEnabled,sound])

  useEffect(() => () => {
    const audioContext = context.current
    context.current = null
    master.current = null
    analyser.current = null
    if (audioContext && audioContext.state !== 'closed') {
      void audioContext.close().catch((error: unknown) => {
        console.error('CYVORA audio context could not be closed.', error)
      })
    }
  }, [])

  return { activate, play, supported }
}

export { useAudioLevel }
export const getLevel=()=>audioLevel
