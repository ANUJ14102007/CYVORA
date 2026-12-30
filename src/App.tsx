import './kit/finish'
import './kit/finish.css'
import {voiceAction} from './utils/voiceRegistry'
import {CyvoraLogo,WorkspaceIdentity} from './components/Brand'
import {brand} from './utils/branding'
import {LoadingScreen} from './components/LoadingScreen'
import { lazy, Suspense, useSyncExternalStore, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  Activity,
  AudioLines,
  Camera,
  CircleHelp,
  Dice5,
  Expand,
  Focus,
  RefreshCcw,
  Layers3,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Video,
} from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import type { CSSProperties } from 'react'
import {useWorkspace,validate} from './hooks/useWorkspace'
const Editor=lazy(()=>import('./views/Editor'))
const canRecord=typeof MediaRecorder!=='undefined' && typeof HTMLCanvasElement.prototype.captureStream==='function' && MediaRecorder.isTypeSupported('video/webm')
import { FPSCounter } from './components/FPSCounter'
import { CommandPalette, type PaletteCommand } from './components/CommandPalette'
import { go, useRoute } from './utils/routes'
import Boundary from './views/Boundary'
const Performance = lazy(() => import('./views/Performance'))
const SecurityHub=lazy(()=>import('./views/SecurityHub'))
const AIHub=lazy(()=>import('./views/AIHub'))
const AIStudio=lazy(()=>import('./views/AIStudio'))
const Create=lazy(()=>import('./views/Create'))
const Collection=lazy(()=>import('./views/Collection'))
import {execute} from './utils/commands'
const Settings=lazy(()=>import('./views/Settings'))
const Animation=lazy(()=>import('./views/Animation'))
const Discovery=lazy(()=>import('./views/Discovery'))
import Home from './views/Home'
import DirectorySlot from './views/DirectorySlot'
import { SceneLibrary } from './components/SceneLibrary'
import { FuturisticButton } from './components/FuturisticButton'
import { GraphicsControls } from './components/GraphicsControls'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { Onboarding } from './components/Onboarding'
import { RadialController } from './components/RadialController'
import { SceneErrorBoundary } from './components/SceneErrorBoundary'
import { useInterfaceAudio } from './hooks/useInterfaceAudio'
import { useLocalVoiceCommands } from './hooks/useLocalVoiceCommands'
import {
  defaultPreferences,
  getThemeDefinition,
  loadPreferences,
  modeProfiles,
  PREFERENCE_STORAGE_KEY,
  sceneObjectLabel,
  serializePreferences,
  themeList,
} from './utils/preferences'
import { publishPerformanceMetrics } from './utils/performanceStore'
import {
  CLASSIC_OBJECTS, CLASSIC_THEMES, GRAPHICS_MODES,
  SCENE_OBJECTS,
  THEMES,
  type GraphicsMode,
  type PerformanceMetrics,
  type SceneSettings,
  type ThemeDefinition,
  type UserPreferences,
} from './types'
import './App.css'
import './universe.css'
import './glass.css'
import './liquid.css'
import './navigation.css'
import './motion.css'
import './previewMotion.css'
import './optics.css'
import './brand.css'
import {timing} from './utils/motion'
import {useGlass,useSystemMotion} from './hooks/useGlass'

const Scene3D = lazy(() => import('./components/Scene3D'))
const CyberScene3D = lazy(() => import('./components/CyberScene3D'))
function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas')
    if (!window.WebGLRenderingContext) return false
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

function scrollToSection(id:string){go(id==='home'?'home':id==='settings-panel'?'settings':'studio')}
function observeAtlas(change:()=>void){
  window.addEventListener('hashchange',change)
  return ()=>window.removeEventListener('hashchange',change)
}
function App() {
  const dedicatedScene=useSyncExternalStore(observeAtlas,()=>['#/security/globe','#/security/phishing','#/security/sentinel'].includes(location.hash))
  const {route,previous}=useRoute()
  const [sound,setSound]=useState('Orbit')
  const [tour,setTour]=useState(false)
  const [path,setPath]=useState('Free')
  const classic = route === 'home'
  const [studioVisible, setStudioVisible] = useState(false)
  useEffect(() => {
    if (!classic || !('IntersectionObserver' in window)) return
    const studio = document.getElementById('settings-panel')
    if (!studio) return
    const observer = new IntersectionObserver(([entry]) => setStudioVisible(entry.isIntersecting), {
      rootMargin: '-15% 0px -45% 0px',
    })
    observer.observe(studio)
    return () => observer.disconnect()
  }, [classic])
  const editing=route==='studio'||route==='laboratory'

  const [preferences, setPreferences] = useState<UserPreferences>(loadPreferences)
  const [visible, setVisible] = useState(!document.hidden)
  const [sceneInView, setSceneInView] = useState(true)
  const [webglAvailable] = useState(supportsWebGL)
  const [sceneLost, setSceneLost] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const [sceneRevision, setSceneRevision] = useState(0)
  const [cameraResetToken, setCameraResetToken] = useState(0)
  const [paused, setPaused] = useState(()=>{try{return localStorage.getItem('nexus.paused')==='true'}catch{return false}})
  useEffect(()=>{try{localStorage.setItem('nexus.paused',String(paused))}catch{/* Session only */}},[paused])
  const [cinematic, setCinematic] = useState(false)
  const [focusMode, setFocusMode] = useState(false)
  const [captureHeight, setCaptureHeight] = useState(1080)
  const [recording, setRecording] = useState(false)
  const menuRequest = useRef(0)
  const [commandOpen, setCommandOpen] = useState(false)
  const [performanceOpen, setPerformanceOpen] = useState(false)
  const [messages, setMessages] = useState<string[]>([])
  const returnScroll = useRef(0)
  useLayoutEffect(() => {
    if (!focusMode && !cinematic) return
    const top = returnScroll.current
    return () => {
      window.requestAnimationFrame(() => window.scrollTo({ top, behavior: 'instant' }))
    }
  }, [focusMode, cinematic])

  const sceneStage = useRef<HTMLDivElement>(null)
  const customCursor = useRef<HTMLDivElement>(null)
  const captureScene = useRef<((height: number) => Promise<Blob>) | null>(null)
  const mediaRecorder = useRef<MediaRecorder | null>(null)
  const recordingStream = useRef<MediaStream | null>(null)
  const adaptiveWindow = useRef({
    lastSampleAt: 0,
    slowMs: 0,
    verySlowMs: 0,
    criticalMs: 0,
    stableMs: 0,
    lastModeChangeAt: 0,
  })
  const theme = getThemeDefinition(preferences.theme, preferences.customThemes)
  const parked = ['gallery','profile','help','security'].includes(route) && !focusMode && !cinematic
  const sceneVisible = visible && ((sceneInView && !parked) || route==='performance' || recording)
  const systemReduced=useSystemMotion()
  const sceneActive = !systemReduced && sceneVisible && webglAvailable && !sceneLost && !paused && !preferences.reducedMotion
  const {
    activate: activateAudio,
    play: playSound,
    supported: audioSupported,
  } = useInterfaceAudio(
    preferences.audioEnabled,
    preferences.ambientAudioEnabled,
    preferences.volume,
    sound,
  )

  const notify = useCallback((message: string) => {
    setMessages(queue=>[message,...queue.filter(item=>item!==message)].slice(0,3))
  }, [])
  useEffect(() => {
    const onVisibilityChange = () => {
      setVisible(!document.hidden)
      if (document.hidden && mediaRecorder.current?.state === 'recording') mediaRecorder.current.stop()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])


  useEffect(() => {
    const stage = sceneStage.current
    if (!stage || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => {
      setSceneInView(entry.isIntersecting && entry.intersectionRatio >= 0.05)
    }, { threshold: [0, 0.05] })
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const firstFrame = window.requestAnimationFrame(() => setSceneReady(true))
    return () => {
      window.cancelAnimationFrame(firstFrame)
    }
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFERENCE_STORAGE_KEY, JSON.stringify(preferences))
    } catch (error) {
      console.error('CYVORA preferences could not be saved.', error)
      window.setTimeout(() => notify('Preferences could not be saved in this browser.'), 0)
    }
  }, [notify, preferences])

  useEffect(() => {
    const url = new URL(window.location.href)
    if(url.searchParams.has('nexus')){
      url.searchParams.delete('nexus')
      window.history.replaceState(window.history.state, '', url)
    }
  }, [])

  useEffect(() => {
    const handleUiSound = () => playSound('click')
    window.addEventListener('nexus:ui-click', handleUiSound)
    return () => window.removeEventListener('nexus:ui-click', handleUiSound)
  }, [playSound])

  useEffect(() => {
    const handleKeyboard = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen((open) => !open)
      } else if (event.key === 'Escape') {
        setCommandOpen(false)
        if (cinematic) setCinematic(false)
        if (focusMode) setFocusMode(false)
      }
    }
    window.addEventListener('keydown', handleKeyboard)
    return () => window.removeEventListener('keydown', handleKeyboard)
  }, [cinematic, focusMode])

  useEffect(() => {
    if (!messages.length) return
    const timer = window.setTimeout(() => setMessages([]), 3200)
    return () => window.clearTimeout(timer)
  }, [messages])

  const setMode = useCallback((mode: GraphicsMode, manual = true) => {
    adaptiveWindow.current = {
      lastSampleAt: performance.now(),
      slowMs: 0,
      verySlowMs: 0,
      criticalMs: 0,
      stableMs: 0,
      lastModeChangeAt: performance.now(),
    }
    setPreferences((current) => ({
      ...current,
      mode,
      autoQuality: manual ? false : current.autoQuality,
    }))
    if (!manual) notify(`Performance adapted to ${mode}`)
  }, [notify])

  const setAutomaticQuality = useCallback((autoQuality: boolean) => {
    adaptiveWindow.current = {
      lastSampleAt: performance.now(),
      slowMs: 0,
      verySlowMs: 0,
      criticalMs: 0,
      stableMs: 0,
      lastModeChangeAt: performance.now(),
    }
    setPreferences((current) => ({ ...current, autoQuality }))
  }, [])

  const setTheme = useCallback((themeId: UserPreferences['theme']) => {
    const definition = getThemeDefinition(themeId, preferences.customThemes)
    playSound('theme')
    setPreferences((current) => ({
      ...current,
      theme: themeId,
      settings: {
        ...current.settings,
        color: definition.color,
        secondaryColor: definition.secondary,
      },
    }))
    notify(`${definition.name} theme active`)
  }, [notify, playSound, preferences.customThemes])

  const updateSetting = useCallback(<K extends keyof SceneSettings,>(
    key: K,
    value: SceneSettings[K],
  ) => {
    setPreferences((current) => ({
      ...current,
      settings: { ...current.settings, [key]: value },
    }))
  }, [])

  const resetGraphics = useCallback(() => {
    setPreferences((current) => ({
      ...current,
      mode: 'Balanced',
      autoQuality: true,
      settings: {
        ...defaultPreferences.settings,
        color: getThemeDefinition(current.theme, current.customThemes).color,
        secondaryColor: getThemeDefinition(current.theme, current.customThemes).secondary,
      },
    }))
    adaptiveWindow.current = {
      lastSampleAt: performance.now(),
      slowMs: 0,
      verySlowMs: 0,
      criticalMs: 0,
      stableMs: 0,
      lastModeChangeAt: performance.now(),
    }
    setPaused(false)
    notify('Graphics restored to Balanced defaults')
  }, [notify])

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch (error) {
      console.error('Fullscreen could not be toggled.', error)
      notify('Fullscreen is unavailable in this browser context.')
    }
  }, [notify])

  const toggleCinema = useCallback(() => {
    if (!cinematic && !focusMode) returnScroll.current = window.scrollY
    setCinematic((value) => !value)
    playSound('studio')
  }, [cinematic, focusMode, playSound])

  // Shed decorative work first. Manual quality never inherits the automatic reductions.
  const [pressure,setPressure]=useState(0)
  const trim=preferences.autoQuality?pressure:0
  const handleMetrics = useCallback((next: PerformanceMetrics) => {
    publishPerformanceMetrics(next)
    const now = performance.now()
    const windowState = adaptiveWindow.current
    const elapsed = windowState.lastSampleAt
      ? Math.min(now - windowState.lastSampleAt, 1000)
      : 0
    windowState.lastSampleAt = now

    if (!sceneActive || !preferences.autoQuality || elapsed === 0) {
      windowState.slowMs = 0
      windowState.verySlowMs = 0
      windowState.criticalMs = 0
      windowState.stableMs = 0
      return
    }

    // Allow for timer jitter and refresh-rate quantization at each frame cap.
    const target = modeProfiles[preferences.mode].targetFps
    const budget = 1000 / target
    const slow = next.fps < target * 0.85 || next.frameTimeP95Ms > budget * 1.8
    const verySlow = next.fps < target * 0.72 || next.frameTimeP95Ms > budget * 2.2
    const critical = next.fps < target * 0.55 || next.frameTimeP95Ms > budget * 2.8
    const stable = next.fps >= target * 0.96 && next.frameTimeP95Ms <= budget * 1.7
    windowState.slowMs = slow ? windowState.slowMs + elapsed : 0
    windowState.verySlowMs = verySlow ? windowState.verySlowMs + elapsed : 0
    windowState.criticalMs = critical ? windowState.criticalMs + elapsed : 0
    windowState.stableMs = stable ? windowState.stableMs + elapsed : 0
    if(windowState.slowMs>=(critical?500:verySlow?1000:1500)&&trim<7){
      setPressure(trim+1)
      windowState.slowMs=0
      return
    }
    if(windowState.stableMs>=6000&&trim>0){
      setPressure(trim-1)
      windowState.stableMs=0
      return
    }
    if (now - windowState.lastModeChangeAt < 12_000) return

    const currentIndex = GRAPHICS_MODES.indexOf(preferences.mode)
    let nextMode: GraphicsMode | undefined
    if (windowState.criticalMs >= 2_500) {
      if (currentIndex > GRAPHICS_MODES.indexOf('Performance')) nextMode = GRAPHICS_MODES[currentIndex-1]
      else if (preferences.mode === 'Performance' && windowState.criticalMs >= 6_000) {
        nextMode = 'Battery Saver'
      }
    } else if (windowState.verySlowMs >= 5_000 && currentIndex > 0) {
      nextMode = GRAPHICS_MODES[currentIndex - 1]
    } else if (windowState.slowMs >= 8_000 && currentIndex > 0) {
      nextMode = GRAPHICS_MODES[currentIndex - 1]
    } else if (windowState.stableMs >= 20_000 && currentIndex < GRAPHICS_MODES.length - 1) {
      nextMode = GRAPHICS_MODES[currentIndex + 1]
    }
    if (nextMode){
      const down=GRAPHICS_MODES.indexOf(nextMode)<currentIndex
      if(down&&trim<7)return
      if(!down&&trim>0)return
      setMode(nextMode,false)
    }
  }, [preferences.autoQuality, preferences.mode, sceneActive, setMode,trim])

  const retryScene = useCallback(() => {
    setSceneLost(false)
    setSceneReady(false)
    setSceneRevision((revision) => revision + 1)
    window.requestAnimationFrame(() => setSceneReady(true))
  }, [])

  const setCaptureReady = useCallback((capture: ((height: number) => Promise<Blob>) | null) => {
    captureScene.current = capture
  }, [])
  const markSceneLost = useCallback(() => {
    if (mediaRecorder.current?.state === 'recording') mediaRecorder.current.stop()
    setSceneLost(true)
  }, [])
  const markSceneRestored = useCallback(() => setSceneLost(false), [])

  const takeScreenshot = useCallback(async () => {
    if (mediaRecorder.current) return notify("Stop recording before taking a snapshot.")
    try {
      const capture = captureScene.current
      if (!capture) {
        notify('The 3D scene is still initializing.')
        return
      }
      const anchor = document.createElement('a')
      const url = URL.createObjectURL(await capture(captureHeight))
      anchor.href = url
      window.setTimeout(() => URL.revokeObjectURL(url), 5000)
      anchor.download = `cyvora-${preferences.settings.object}.png`
      anchor.click()
      notify('PNG snapshot captured')
    } catch (error) {
      console.error('The CYVORA scene could not be captured.', error)
      notify('Screenshot export is unavailable for this scene.')
    }
  }, [captureHeight, notify, preferences.settings.object])

  const resetCamera = useCallback(() => {
    setCameraResetToken((token) => token + 1)
    updateSetting('cameraZoom', defaultPreferences.settings.cameraZoom)
    notify('Camera view restored')
  }, [notify, updateSetting])

  const randomizeScene = useCallback(() => {
    const objects = classic ? CLASSIC_OBJECTS : SCENE_OBJECTS
    const object = objects[Math.floor(Math.random() * objects.length)]
    const palette = themeList[Math.floor(Math.random() * (classic ? CLASSIC_THEMES.length : themeList.length))]
    setPreferences((current) => ({
      ...current,
      theme: palette.id,
      settings: {
        ...current.settings,
        object,
        color: palette.color,
        secondaryColor: palette.secondary,
        size: Number((0.7 + Math.random() * 0.7).toFixed(2)),
        rotationSpeed: Number((0.25 + Math.random() * 1.4).toFixed(2)),
        glowIntensity: Number((0.35 + Math.random() * 0.9).toFixed(2)),
      },
    }))
    notify('A new scene configuration is ready')
  }, [classic, notify])

  const exportPreferences = useCallback(() => {
    const blob = new Blob([JSON.stringify(preferences, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'cyvora-settings.json'
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    notify('Settings exported as JSON')
  }, [notify, preferences])

  const importPreferences = useCallback(async (file: File) => {
    try {
      if(file.size>250000) throw Error('Settings file too large')
      const imported: unknown = JSON.parse(await file.text())
      if (typeof imported !== 'object' || imported === null || Array.isArray(imported)) {
        throw new TypeError('The selected file does not contain a CYVORA settings object.')
      }
      const sanitized = validate(imported)
      setPreferences((current) => ({
        ...sanitized,
        audioEnabled: current.audioEnabled,
        ambientAudioEnabled: current.ambientAudioEnabled,
        volume: current.volume,
        onboardingCompleted: current.onboardingCompleted,
      }))
      notify('Settings imported')
    } catch (error) {
      console.error('CYVORA settings could not be imported.', error)
      notify('Could not import that settings file. Choose a valid CYVORA JSON export.')
    }
  }, [notify])

  const createCustomTheme = useCallback((
    draft: Pick<ThemeDefinition, 'name' | 'color' | 'secondary' | 'accent'>,
  ) => {
    const slug = draft.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'custom'
    const id = `custom:${slug}` as const
    if (preferences.customThemes.length >= 6) {
      notify('You can save up to six custom themes.')
      return
    }
    if (preferences.customThemes.some((themeOption) => themeOption.id === id)) {
      notify('A custom theme with that name already exists.')
      return
    }
    const color = draft.color.slice(1)
    const definition: ThemeDefinition = {
      ...draft,
      id,
      glow: [0, 2, 4].map((index) => Number.parseInt(color.slice(index, index + 2), 16)).join(', '),
    }
    setPreferences((current) => ({
      ...current,
      theme: id,
      customThemes: [...current.customThemes, definition],
      settings: {
        ...current.settings,
        color: definition.color,
        secondaryColor: definition.secondary,
      },
    }))
    notify(`${definition.name} theme saved`)
  }, [notify, preferences.customThemes])

  const toggleRecording = useCallback(() => {
    if (mediaRecorder.current?.state === 'recording') {
      mediaRecorder.current.stop()
      return
    }
    if (mediaRecorder.current) return
    if (paused || systemReduced || preferences.reducedMotion) return notify('Resume motion before recording.')
    const canvas = document.querySelector<HTMLCanvasElement>('.scene-wrap canvas')
    if (!canvas || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      notify('Canvas recording is unavailable in this browser.')
      return
    }
    try {
      const stream = canvas.captureStream(30)
      recordingStream.current = stream
      const mimeType = ['video/webm;codecs=vp8', 'video/webm;codecs=vp9', 'video/webm']
        .find((candidate) => MediaRecorder.isTypeSupported(candidate))
      if (!mimeType) throw new Error('WebM encoding is unavailable.')
      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_000_000 })
      let bytes = 0
      const chunks: BlobPart[] = []
      recorder.ondataavailable = (event) => {
        if (!event.data.size) return
        chunks.push(event.data)
        bytes += event.data.size
        if (bytes >= 128 * 1024 * 1024 && recorder.state === 'recording') recorder.stop()
      }
      recorder.onerror = (event) => {
        console.error('CYVORA canvas recording failed.', event)
        notify('Canvas recording failed.')
      }
      recorder.onstop = () => {
        // captureStream(30) already schedules frames. Release tracks before export.
        stream.getTracks().forEach((track) => track.stop())
        const recordingBlob = new Blob(chunks, { type: recorder.mimeType || 'video/webm' })
        if (recordingBlob.size > 0) {
          const url = URL.createObjectURL(recordingBlob)
          const anchor = document.createElement('a')
          anchor.href = url
          anchor.download = `cyvora-${preferences.settings.object}.webm`
          anchor.click()
          window.setTimeout(() => URL.revokeObjectURL(url), 1000)
        }
        recordingStream.current = null
        mediaRecorder.current = null
        setRecording(false)
        notify(recordingBlob.size ? 'Canvas recording saved' : 'No frames captured. Try recording again.')
      }
      mediaRecorder.current = recorder
      recorder.start(500)
      setRecording(true)
      notify('Recording the 3D canvas')
    } catch (error) {
      recordingStream.current?.getTracks().forEach((track) => track.stop())
      recordingStream.current = null
      mediaRecorder.current = null
      console.error('CYVORA canvas recording could not start.', error)
      notify('Canvas recording could not start.')
    }
  }, [notify, paused, systemReduced, preferences.reducedMotion, preferences.settings.object])

  useEffect(() => () => {
    if (mediaRecorder.current?.state === 'recording') mediaRecorder.current.stop()
    recordingStream.current?.getTracks().forEach((track) => track.stop())
  }, [])

  const shareSettings = useCallback(async () => {
    const url = new URL(window.location.href)
    url.searchParams.set('nexus', serializePreferences(preferences))
    try {
      await navigator.clipboard.writeText(url.toString())
      notify('Shareable scene link copied')
    } catch (error) {
      console.error('The scene link could not be copied.', error)
      window.prompt('Copy your shareable scene link',url.toString())
    }
  }, [notify, preferences])

  const toggleAudio = useCallback(() => {
    if (preferences.audioEnabled) {
      setPreferences((current) => ({ ...current, audioEnabled: false, ambientAudioEnabled: false }))
      return
    }
    void activateAudio().then(() => {
      setPreferences((current) => ({ ...current, audioEnabled: true }))
      notify('Interface audio enabled')
    }).catch((error: unknown) => {
      console.error('CYVORA audio could not be enabled.', error)
      notify('Audio could not be enabled in this browser.')
    })
  }, [activateAudio, notify, preferences.audioEnabled])

  const toggleAmbientAudio = useCallback((enabled: boolean) => {
    if (!enabled) {
      setPreferences((current) => ({ ...current, ambientAudioEnabled: false }))
      return
    }
    if (!audioSupported) {
      notify('Web Audio is unavailable in this browser.')
      return
    }
    void activateAudio().then(() => {
      setPreferences((current) => ({ ...current, audioEnabled: true, ambientAudioEnabled: true }))
    }).catch((error: unknown) => {
      console.error('Ambient audio could not be enabled.', error)
      notify('Ambient audio could not be started.')
    })
  }, [activateAudio, audioSupported, notify])

  const completeOnboarding = useCallback(() => {
    setPreferences((current) => ({ ...current, onboardingCompleted: true }))
  }, [])

  const changeObject = useCallback(() => {
    const currentIndex = SCENE_OBJECTS.indexOf(preferences.settings.object)
    const objects = classic ? CLASSIC_OBJECTS : SCENE_OBJECTS
    const next = objects[(currentIndex + 1) % objects.length]
    setPreferences((current) => ({
      ...current,
      settings: { ...current.settings, object: next },
    }))
    notify(sceneObjectLabel(next))
  }, [classic, notify, preferences.settings.object])

  const cycleTheme = useCallback(() => {
    const index = THEMES.findIndex((themeId) => themeId === preferences.theme)
    const themes = classic ? CLASSIC_THEMES : THEMES
    setTheme(themes[(index + 1) % themes.length])
  }, [classic, preferences.theme, setTheme])

  const cycleGraphicsMode = useCallback(() => {
    const index = GRAPHICS_MODES.indexOf(preferences.mode)
    setMode(GRAPHICS_MODES[(index + 1) % GRAPHICS_MODES.length])
  }, [preferences.mode, setMode])

  const toggleFocusMode = useCallback(() => {
    if (!cinematic && !focusMode) returnScroll.current = window.scrollY
    setFocusMode((enabled) => !enabled)
  }, [cinematic, focusMode])

  const runVoiceCommand = useCallback((transcript: string) => {
    const action=voiceAction(transcript)
    if(action?.run){action.run();return}
    if(action?.command==='battery'){setMode('Battery Saver');return}
    if(action?.command==='matrix'){setTheme('matrix-green');return}
    if(action?.command==='quiet'){window.speechSynthesis?.cancel();return}
    if(action?.command==='pause'){setPaused(true);return}
    if(action?.command==='resume'){setPaused(false);return}
    if(action?.command==='theme'){cycleTheme();return}
    const phrase = transcript.toLowerCase().replace(/[.!?]+$/, '').trim()
    if (/^(?:open |toggle |change |take |enable |show )?(studio|laboratory|lab)$/.test(phrase)) {
      scrollToSection('studio')
      playSound('studio')
    } else if (/^(?:open |toggle |change |take |enable |show )?(pause|freeze)$/.test(phrase)) {
      setPaused(true)
    } else if (/^(?:open |toggle |change |take |enable |show )?(resume|continue|play)$/.test(phrase)) {
      setPaused(false)
    } else if (/^(?:open |toggle |change |take |enable |show )?(particles|particle field)$/.test(phrase)) {
      updateSetting('particlesEnabled', !preferences.settings.particlesEnabled)
    } else if (/^(?:open |toggle |change |take |enable |show )?(theme|colors|colours)$/.test(phrase)) {
      cycleTheme()
    } else if (/^(?:open |toggle |change |take |enable |show )?(object|visualization|visualisation)$/.test(phrase)) {
      changeObject()
    } else if (/^(?:open |toggle |change |take |enable |show )?(fullscreen|full screen)$/.test(phrase)) {
      void toggleFullscreen()
    } else if (/^(?:open |toggle |change |take |enable |show )?(cinema|cinematic)$/.test(phrase)) {
      toggleCinema()
    } else if (/^(?:open |toggle |change |take |enable |show )?(screenshot|capture|snapshot)$/.test(phrase)) {
      if(window.confirm("Save a screenshot?"))takeScreenshot()
    } else if (/^(?:open |toggle |change |take |enable |show )?(performance mode|performance quality)$/.test(phrase)) {
      setMode('Performance')
    } else if (/^(?:open |toggle |change |take |enable |show )?(high quality|ultra quality)$/.test(phrase)) {
      setMode('Ultra')
    } else {
      notify('No CYVORA command matched that phrase. Try “open studio” or “change theme”.')
    }
  }, [
    changeObject,
    cycleTheme,
    notify,
    playSound,
    preferences.settings.particlesEnabled,
    setMode,
    setTheme,
    takeScreenshot,
    toggleCinema,
    toggleFullscreen,
    updateSetting,
  ])
  const voice = useLocalVoiceCommands(runVoiceCommand, notify)

  const commands = useMemo<PaletteCommand[]>(() => [
    { id: 'kit-library',title:'Motion library',description:'Components, icons, blocks and templates',icon:<Layers3 size={15}/>,run:()=>go('gallery') },
    { id: 'studio', title: 'Open Object Laboratory', description: 'Jump to object and graphics controls', icon: <Layers3 size={15} />, run: () => { go('laboratory'); playSound('studio') } },
    { id: 'theme', title: 'Change Theme', description: `Current theme: ${theme.name}`, icon: <Sparkles size={15} />, run: cycleTheme },
    { id: 'cinema', title: cinematic ? 'Exit Cinematic Mode' : 'Enable Cinematic Mode', description: 'Expand the scene and start a camera orbit', icon: <Expand size={15} />, run: toggleCinema },
    { id: 'fullscreen', title: 'Toggle Fullscreen', description: 'Use the full display for CYVORA', icon: <Expand size={15} />, run: () => { void toggleFullscreen() } },
    { id: 'quality', title: 'Switch Graphics Quality', description: `Current mode: ${preferences.mode}`, icon: <Activity size={15} />, run: cycleGraphicsMode },
    { id: 'particles', title: 'Toggle Particles', description: 'Show or hide the procedural particle field', icon: <Sparkles size={15} />, run: () => updateSetting('particlesEnabled', !preferences.settings.particlesEnabled) },
    { id: 'object', title: 'Change Object', description: `Current object: ${sceneObjectLabel(preferences.settings.object)}`, icon: <RotateCcw size={15} />, shortcut: '↵', run: changeObject },
    { id: 'camera', title: 'Reset Camera', description: 'Return to the default camera position', icon: <RefreshCcw size={15} />, run: resetCamera },
    { id: 'reset', title: 'Restore Default Settings', description: 'Restore the Balanced scene defaults', icon: <RotateCcw size={15} />, run: resetGraphics },
    { id: 'performance', title: 'Enable Performance Mode', description: 'Reduce rendering cost and particle density', icon: <Activity size={15} />, run: () => setMode('Performance') },
    { id: 'pause', title: paused ? 'Resume Animation' : 'Pause Animation', description: 'Freeze or resume scene motion', icon: <Pause size={15} />, run: () => setPaused((value) => !value) },
    { id: 'capture', title: 'Capture Screenshot', description: 'Export the active 3D view as a PNG', icon: <Camera size={15} />, run: takeScreenshot },
    { id: 'settings', title: 'Open Settings', description: 'Jump to graphics and visualization settings', icon: <Activity size={15} />, run: () => scrollToSection('settings-panel') },
    { id: 'audio', title: 'Toggle Interface Audio', description: 'Enable or mute synthesized interface sounds', icon: <AudioLines size={15} />, run: toggleAudio },
    { id: 'record', title: recording ? 'Stop Recording' : 'Start Recording', description: 'Record the rendered 3D canvas as a WebM clip', icon: <Video size={15} />, run: toggleRecording },
    { id: 'focus', title: 'Enable Focus Mode', description: 'Hide surrounding interface and focus on the scene', icon: <Focus size={15} />, run: toggleFocusMode },
    { id: 'randomize', title: 'Randomize Scene', description: 'Create a new object, color and motion combination', icon: <Dice5 size={15} />, run: randomizeScene },
    { id: 'help', title: 'Open Help & Onboarding', description: 'Review controls and keyboard shortcuts', icon: <CircleHelp size={15} />, run: () => setPreferences((current) => ({ ...current, onboardingCompleted: false })) },
    { id: 'monitor', title: 'Open Performance Monitor', description: 'Inspect live renderer telemetry', icon: <Activity size={15} />, run: () => { setPerformanceOpen(true); scrollToSection('home') } },
    ...(voice.supported ? [{ id: 'voice', title: 'Start Local Voice Command', description: 'Use on-device speech recognition for a CYVORA command', icon: <AudioLines size={15} />, run: voice.toggle }] : []),
  ], [
    changeObject,
    cycleTheme,
    cycleGraphicsMode,
    paused,
    recording,
    preferences.settings.object,
    preferences.settings.particlesEnabled,
    preferences.mode,
    resetGraphics,
    resetCamera,
    randomizeScene,
    setMode,
    setPaused,
    cinematic,
    toggleCinema,
    takeScreenshot,
    theme.name,
    toggleAudio,
    toggleRecording,
    toggleFocusMode,
    toggleFullscreen,
    updateSetting,
    playSound,
    voice.supported,
    voice.toggle,
  ])

  const w=useWorkspace(preferences,setPreferences,{route,previous,path,setPath,tour,setTour,startTour:()=>{setTour(true);setPath('Flyby');go('experience')},active:sceneActive,paused,pause:()=>setPaused(v=>!v),focus:toggleFocusMode,ambient:()=>toggleAmbientAudio(!preferences.ambientAudioEnabled),resetCamera,notify,capture:h=>captureScene.current?.(h),recording,record:toggleRecording,canRecord})
  const openFeature=async (id:string)=>{
            const request=++menuRequest.current
            const origin=location.hash
            try{
              const [{features},{launch}]=await Promise.all([import('./utils/features'),import('./utils/launch')])
              if(request!==menuRequest.current||origin!==location.hash)return
              const item=features.find(f=>f.id===id)
              if(!item)return notify('Tool unavailable')
              launch(item,{w,commands,showCommands:()=>setCommandOpen(true),webgl:webglAvailable&&!sceneLost})
            }catch{notify('Could not open this tool. Please retry.')}
          }
  useEffect(()=>{const timer=setTimeout(()=>setSound(w.profile.sound),0);return ()=>clearTimeout(timer)},[w.profile.sound])
  const rendered=(route==='animation'||route==='create'||route==='ai-studio'||route==='ai-hub')&&w.preview?w.preview:editing&&w.compare?w.baseline:preferences.settings
  const controls = <GraphicsControls classic={classic}
            mode={preferences.mode}
            themeId={preferences.theme}
            customThemes={preferences.customThemes}
            settings={preferences.settings}
            reducedMotion={preferences.reducedMotion}
            highContrast={preferences.highContrast}
            recording={recording}
            captureHeight={captureHeight}
            library={classic ? <SceneLibrary workspace={w}/> : editing?<Suspense fallback={null}><Editor w={w}/></Suspense>:null}
            canRecord={canRecord}
            onPreview={toggleFocusMode}
            onCaptureHeight={setCaptureHeight}
            onCapture={takeScreenshot}
            autoQuality={preferences.autoQuality}
            onModeChange={setMode}
            onAutoQualityChange={setAutomaticQuality}
            onThemeChange={setTheme}
            onSettingChange={updateSetting}
            onReducedMotionChange={(reducedMotion) => setPreferences((current) => ({ ...current, reducedMotion }))}
            onHighContrastChange={(highContrast) => setPreferences((current) => ({ ...current, highContrast }))}
            onReset={resetGraphics}
            onRandomize={randomizeScene}
            onShare={() => { void shareSettings() }}
            onExport={exportPreferences}
            onImport={(file) => { void importPreferences(file) }}
            onCreateCustomTheme={createCustomTheme}
            onRecordingToggle={toggleRecording}
          />
  const glass=useGlass(w,visible,rendered,theme,systemReduced,trim)
  const rootStyle = {
    ...glass.styles,
    '--glass':w.profile.glass, '--gap':w.profile.density==='Compact'?'10px':undefined,
    '--theme-primary': theme.color,
    '--theme-secondary': theme.secondary,
    '--theme-accent': theme.accent,
    '--theme-glow': theme.glow,
    '--scene-brightness': preferences.settings.backgroundBrightness,
  } as CSSProperties

  return (
    <MotionConfig reducedMotion={!glass.movement.enabled ? 'always' : 'user'}>
      <main key="universe"
        className={[
          'app-shell',
          glass.dynamic && 'dynamic-glass',
          !visible && 'tab-hidden',
          !w.profile.cursor && 'no-cursor',
          !w.profile.background && 'no-light',
          (preferences.reducedMotion||glass.reduced) && 'reduce-motion',
          !glass.movement.enabled&&'motion-off',
          classic && 'home-shell',
          classic && studioVisible && !cinematic && !focusMode && 'studio-live',
          !classic && 'workspace route-'+route,
          cinematic && 'cinematic-mode',
          focusMode && 'focus-mode',
          preferences.highContrast && 'high-contrast',
        ].filter(Boolean).join(' ')}
        data-trim={trim} data-motion={glass.movement.rich?'full':glass.movement.enabled?'light':'off'}
        data-tilt={glass.movement.tilt}
        data-paused={paused} data-icons={glass.movement.icons}
        data-scroll={glass.movement.scroll}
        data-look={glass.mode} data-finish={glass.finish}
        data-liquid={glass.effect}
        data-magnetic={glass.magnetic}
        data-graphics-mode={preferences.mode.toLowerCase().replaceAll(' ', '-')}
        style={rootStyle}
        onClickCapture={event=>{
          if(!preferences.audioEnabled)return
          const target=event.target as Element
          if(target.closest('button:not(.futuristic-button),a,summary'))playSound(target.closest('.nav-links a')?'route':target.closest('.fd-main')?'select':'click')
        }}
      >
        <div aria-hidden="true" className="kit-air" />
        <div ref={customCursor} className="custom-cursor" aria-hidden="true" />
        <div className="ambient ambient-blue" />
        <div className="ambient ambient-purple" />

        <Navbar key={'navigation-'+route} route={route}
          hasProjects={w.projects.length>0} canRender={webglAvailable&&!sceneLost}
          cancelPending={()=>{menuRequest.current++}}
          onFeature={openFeature}
          themeId={preferences.theme}
          customThemes={preferences.customThemes}
          mode={preferences.mode}
          performanceOpen={performanceOpen}
          onPerformanceOpenChange={setPerformanceOpen}
          sceneActive={sceneActive}
          audioEnabled={preferences.audioEnabled}
          ambientEnabled={preferences.ambientAudioEnabled}
          audioSupported={audioSupported}
          volume={preferences.volume}
          cinematic={cinematic}
          onThemeChange={setTheme}
          onFullscreen={() => { void toggleFullscreen() }}
          onCinematic={toggleCinema}
          onAudioToggle={toggleAudio}
          onAmbientToggle={toggleAmbientAudio}
          onVolumeChange={(volume) => setPreferences((current) => ({ ...current, volume }))}
          onCommandOpen={() => setCommandOpen(true)}
          onCapture={takeScreenshot}
          voiceActive={voice.active}
          voiceSupported={voice.supported}
          onVoiceToggle={voice.toggle}
        />

        <WorkspaceIdentity route={route} available={webglAvailable&&!sceneLost}/>
        <section className={classic ? 'hero-section cyber-hero' : 'hero-section'} id="home">
          {route==='home' && (
            <Hero
              active={sceneActive}
              paused={paused}
              reduced={systemReduced||preferences.reducedMotion}
              webgl={webglAvailable&&!sceneLost}
              mode={preferences.mode}
            />
          )}

          <div className="visual-stage" aria-label="Interactive 3D visualization">
            <div className="scene-topline">
              {classic ? (
                <>
                  <span><i /> VISUAL SIMULATION · ILLUSTRATIVE</span>
                  <span>THREAT GLOBE · NOT LIVE TELEMETRY</span>
                </>
              ) : (
                <>
                  <span><i /> LIVE SIMULATION</span>
                  <span>{sceneObjectLabel(preferences.settings.object).toUpperCase()}</span>
                </>
              )}
            </div>
            <div className="scene-wrap" ref={sceneStage} onDoubleClick={resetCamera}>
              {(parked && !recording) || (dedicatedScene && route==='security') ? null : webglAvailable && !sceneLost ? (
                sceneReady ? (
                  <SceneErrorBoundary key={sceneRevision} onRetry={retryScene}>
                    <Suspense fallback={<LoadingScreen/>}>
                      {classic ? (
                        <CyberScene3D
                          motion={glass.movement}
                          settings={rendered}
                          theme={theme}
                          mode={preferences.mode}
                          active={sceneActive}
                          visible={sceneVisible}
                          cinematic={cinematic}
                          immersive={cinematic||focusMode}
                          preview={studioVisible&&!cinematic&&!focusMode}
                          cameraResetToken={cameraResetToken}
                          onMetrics={handleMetrics}
                          onCaptureReady={setCaptureReady}
                          onContextLost={markSceneLost}
                          onContextRestored={markSceneRestored}
                        />
                      ) : (
                        <Scene3D motion={glass.movement} classic={false} reactive={w.profile.reactive} path={!['experience','explore','animation','studio','laboratory','create'].includes(route)?'Free':path}
                          settings={rendered}
                          theme={theme}
                          mode={preferences.mode}
                          active={sceneActive}
                          visible={sceneVisible}
                          cinematic={cinematic}
                          cameraResetToken={cameraResetToken}
                          onMetrics={handleMetrics}
                          onCaptureReady={setCaptureReady}
                          onContextLost={markSceneLost}
                          onContextRestored={markSceneRestored}
                        />
                      )}
                    </Suspense>
                  </SceneErrorBoundary>
                ) : (
                  <LoadingScreen/>
                )
              ) : (
                <div className="webgl-fallback" role="status">
                  <div className="fallback-orb" />
                  <strong>{webglAvailable ? 'Graphics context interrupted' : '3D preview unavailable'}</strong>
                  <span>{webglAvailable ? 'The browser lost its WebGL context. Reinitialize the scene to continue.' : 'This browser or device does not expose WebGL. Your settings and 2D experience remain available.'}</span>
                  {webglAvailable && (
                    <FuturisticButton variant="primary" onClick={retryScene}>Retry graphics</FuturisticButton>
                  )}
                </div>
              )}
              <div className="scan-beam" aria-hidden="true" />
              {classic ? (
                <>
                  <div className="scene-label label-left"><span>01</span> THREAT GLOBE</div>
                  <div className="scene-label label-right"><span>∞</span> CYVORA SHIELD</div>
                  <div className="scene-caption">Illustrative defensive simulation — not live security telemetry.</div>
                </>
              ) : (
                <>
                  <div className="scene-label label-left"><span>{String(SCENE_OBJECTS.indexOf(preferences.settings.object) + 1).padStart(2, '0')}</span> {sceneObjectLabel(preferences.settings.object).toUpperCase()}</div>
                  <div className="scene-label label-right"><span>∞</span> CYVORA CORE</div>
                  <div className="scene-caption">A living system, shaped by you.</div>
                </>
              )}
            </div>
            {!classic&&!cinematic&&!focusMode&&<div className="switcher"><button onClick={changeObject}>Next object →</button><button onClick={resetCamera}>Recenter</button><button onClick={toggleFocusMode}>Focus</button></div>}
            <div className="scene-status">
              <div className="status-items">
                <FPSCounter active={sceneActive} />
                <span className="status-dot" />
                <span>{paused ?  'PAUSED' : !sceneVisible ? 'SUSPENDED' : (systemReduced||preferences.reducedMotion) ? 'REDUCED MOTION' : 'SYSTEM ONLINE'}</span>
              </div>
              <div className="scene-tools">
                <FuturisticButton
                  className="scene-tool"
                  variant="icon"
                  icon={paused ? <Play size={14} /> : <Pause size={14} />}
                  aria-label={paused ? 'Resume animation' : 'Pause animation'}
                  title={paused ? 'Resume animation' : 'Pause animation'}
                  onClick={() => setPaused((value) => !value)}
                />
                <FuturisticButton
                  className="scene-tool"
                  variant="icon"
                  icon={<Camera size={14} />}
                  aria-label="Capture 3D scene as PNG"
                  title="Capture PNG"
                  onClick={takeScreenshot}
                />
                <FuturisticButton
                  className="scene-tool"
                  variant="icon"
                  icon={<Expand size={14} />}
                  aria-label="Toggle fullscreen"
                  title="Toggle fullscreen"
                  onClick={() => { void toggleFullscreen() }}
                />
                {cinematic && (
                  <FuturisticButton className="cinema-exit" variant="quiet" onClick={toggleCinema}>
                    Exit cinematic <kbd>ESC</kbd>
                  </FuturisticButton>
                )}
              </div>
            </div>
          </div>

          {classic && <a className="scroll-cue" href="#features" aria-label="Scroll to features">
            <span>SCROLL TO EXPLORE</span>
            <span aria-hidden="true">↓</span>
          </a>}
          <Boundary key={'workspace-'+route}><Suspense fallback={route==='security'?<section className="wide" style={{minHeight:'100svh'}} role="status">Opening security workspace…</section>:<LoadingScreen/>}>

            {['gallery','profile'].includes(route)&&<Collection w={w}/>}
            {['settings','help'].includes(route)&&<Settings w={w} guide={()=>setPreferences(p=>({...p,onboardingCompleted:false}))}/>}
            {route==='create'&&<Create w={w}/>}
            {route==='ai-studio'&&<AIStudio w={w}/>}
            {route==='ai-hub'&&<AIHub w={w} command={runVoiceCommand}/>}
            {route==='security'&&<SecurityHub motion={glass.movement.enabled&&!paused} rich={glass.movement.rich}/>}
            {route==='performance' && <Performance w={w}/>}
            {route==='animation'&&<Animation w={w}/>}
            {['studio','experience','explore'].includes(route)&&<Discovery w={w}/>}
          </Suspense></Boundary>
          {editing&&<div data-entry="tools" className="workspace-bar v4 row">
            <FuturisticButton variant="quiet" onClick={()=>w.move()}>Undo</FuturisticButton>
            <FuturisticButton variant="quiet" onClick={()=>w.move(true)}>Redo</FuturisticButton>
            <FuturisticButton variant="quiet" onClick={randomizeScene}>Randomize</FuturisticButton>
            <FuturisticButton variant="primary" onClick={()=>w.save()}>Save preset</FuturisticButton>
            <button onClick={()=>go('gallery')}>My scenes</button><button onClick={()=>go('animation')}>Animate →</button>
          </div>}
          {route==='studio' ? (
            <details open className="studio-inspector control-details">
              <summary>Scene properties <span>+</span></summary>
              {controls}
            </details>
          ) : (route==='laboratory'||route==='settings') && controls}
        </section>

        {classic && <Home controls={controls} w={w}/>}
        {classic&&<DirectorySlot w={w} commands={commands} showCommands={()=>setCommandOpen(true)} webgl={webglAvailable&&!sceneLost}/>}
        <footer className="site-footer">
          <a className="brand footer-brand" href="#home">
            <CyvoraLogo/>
          </a>
          <span className="cv-signoff">{brand.tagline}<small>{brand.description}</small></span>
          <button type="button" className="footer-help" onClick={() => setPreferences((current) => ({ ...current, onboardingCompleted: false }))}>
            <CircleHelp size={13} /> SYSTEM GUIDE
          </button>
          <a href={classic ? '#home' : location.hash} className="back-top" onClick={classic ? undefined : event => {
            event.preventDefault()
            document.querySelector<HTMLElement>('.brand')?.focus({preventScroll:true})
            window.scrollTo({top:0,behavior:glass.movement.enabled ? 'smooth' : 'instant'})
          }}><RotateCcw size={12} /> BACK TO TOP</a>
        </footer>
        <nav className="cv-rights" aria-label="Legal and support">
          <span>© {new Date().getFullYear()} ANUJ GOYAL · CYVORA</span>
          <a href="/legal.html#terms" target="_blank" rel="noreferrer">Terms</a>
          <a href="/legal.html#privacy" target="_blank" rel="noreferrer">Privacy</a>
          <a href="/legal.html#copyright" target="_blank" rel="noreferrer">Copyright &amp; reports</a>
          <a href="mailto:aunjgoyal1410@gmail.com">Contact</a>
        </nav>

        <AnimatePresence>
          {messages.map((toast,index) => (
            <motion.div
              transition={glass.movement.enabled?timing.toast:{duration:0}}
              key={toast} style={{bottom:23+index*54}} className="nexus-toast"
              role="status"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
            >
              <span className="toast-indicator" />{toast}
            </motion.div>
          ))}
        </AnimatePresence>
        <Onboarding key={'guide-'+preferences.onboardingCompleted}
          open={!preferences.onboardingCompleted}
          onComplete={completeOnboarding}
        />
        <CommandPalette onFeature={openFeature} key={'commands-'+commandOpen} open={commandOpen} executeLocal={s=>execute(s,w,commands)} workspace={w} commands={commands} onClose={() => setCommandOpen(false)} />
        {focusMode && (
          <FuturisticButton
            className="focus-mode-exit"
            variant="quiet"
            icon={<Focus size={14} />}
            onClick={toggleFocusMode}
          >
            Exit focus mode <kbd>ESC</kbd>
          </FuturisticButton>
        )}
        {recording && <button className="record-stop" type="button" onClick={toggleRecording}>● Stop recording</button>}
        <RadialController
          paused={paused}
          cinematic={cinematic}
          onCapture={takeScreenshot}
          onPause={() => setPaused((value) => !value)}
          onRandomize={randomizeScene}
          onCinematic={toggleCinema}
        />
      </main>
    </MotionConfig>
  )
}

export default App
