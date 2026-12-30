import {CyvoraLogo} from './Brand'
import icons from '../kit/navigation-icons.js'
import {
  AudioLines,
  ChevronDown,
  Command,
  Maximize2,
  Mic,
  Menu,
  Search,
  Radio,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { GraphicsMode, ThemeDefinition, ThemeSelection } from '../types'
import { useAudioLevel } from '../hooks/useInterfaceAudio'
import { themeList } from '../utils/preferences'
import { FuturisticButton } from './FuturisticButton'
import { FuturisticSelect, FuturisticToggle } from './FuturisticControls'
import { PerformanceMonitor } from './PerformanceMonitor'

import {go, type Route} from '../utils/routes'
interface NavbarProps {
  onFeature: (id:string)=>void
  cancelPending: () => void
  hasProjects:boolean
  canRender:boolean
  route: Route
  themeId: ThemeSelection
  customThemes: ThemeDefinition[]
  mode: GraphicsMode
  performanceOpen: boolean
  onPerformanceOpenChange: (open: boolean) => void
  sceneActive: boolean
  audioEnabled: boolean
  ambientEnabled: boolean
  audioSupported: boolean
  volume: number
  cinematic: boolean
  onThemeChange: (theme: ThemeSelection) => void
  onFullscreen: () => void
  onCinematic: () => void
  onAudioToggle: () => void
  onAmbientToggle: (enabled: boolean) => void
  onVolumeChange: (volume: number) => void
  onCommandOpen: () => void
  onCapture: () => void
  voiceActive: boolean
  voiceSupported: boolean
  onVoiceToggle: () => void
}

const SettingsIcon = icons['icon-settings']

let lastLink:{center:number;width:number}|undefined
export function Navbar({
  onFeature,hasProjects,canRender,cancelPending,
  route,
  themeId,
  customThemes,
  mode,
  performanceOpen,
  onPerformanceOpenChange,
  sceneActive,
  audioEnabled,
  ambientEnabled,
  audioSupported,
  volume,
  cinematic,
  onThemeChange,
  onFullscreen,
  onCinematic,
  onAudioToggle,
  onAmbientToggle,
  onVolumeChange,
  onCommandOpen,
  onCapture,
  voiceActive,
  voiceSupported,
  onVoiceToggle,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [audioPanelOpen, setAudioPanelOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const moreRef = useRef<HTMLDivElement>(null)
  const audioLevel = useAudioLevel()

  const closeMenu = () => {setMenuOpen(false);setMoreOpen(false);setAudioPanelOpen(false)}
  const [monitor,atMonitor]=useState(()=>location.hash==='#/security/operations')
  useEffect(()=>{const sync=()=>atMonitor(location.hash==='#/security/operations');window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync)},[])
  const headerRef=useRef<HTMLElement>(null)
  useLayoutEffect(()=>{
    const link=headerRef.current?.querySelector<HTMLElement>('.nav-links a[aria-current]')
    if(!link||!link.offsetWidth||!link.closest('[data-motion=full]')){lastLink=undefined;return}
    const rect=link.getBoundingClientRect()
    const center=rect.x+rect.width/2
    if(lastLink&&lastLink.width===innerWidth&&Math.abs(lastLink.center-center)>1){
      link.animate?.([{translate:(lastLink.center-center)+'px 0',opacity:.45},{translate:'0px 0',opacity:1}],
        {pseudoElement:'::after',duration:230,easing:'cubic-bezier(.18,.82,.28,1)'})
    }
    lastLink={center,width:innerWidth}
  },[route])
  useEffect(()=>{
    if(!menuOpen)return
    const initial=headerRef.current?.querySelector<HTMLElement>('.nav-open a[aria-current], .nav-open a')
    if(!moreOpen&&!headerRef.current?.querySelector('.more-trigger:focus'))initial?.focus({preventScroll:true})
    function outside(event:PointerEvent){
      if(!headerRef.current?.contains(event.target as Node))closeMenu()
    }
    function escape(event:KeyboardEvent){
      if(event.key!=='Escape'||moreOpen)return
      closeMenu()
      headerRef.current?.querySelector<HTMLButtonElement>('.mobile-menu-toggle')?.focus()
    }
    document.addEventListener('pointerdown',outside)
    document.addEventListener('keydown',escape)
    return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
  },[menuOpen,moreOpen])
  useEffect(() => {
    if (!moreOpen) return
    const onPointer = (event: PointerEvent) => {
      if (!moreRef.current?.contains(event.target as Node)) setMoreOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {setMoreOpen(false);moreRef.current?.querySelector('button')?.focus()}
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [moreOpen])

  const openDirectory = () => {
    closeMenu()
    if(location.hash!=='#directory')location.hash='#directory'
    else window.dispatchEvent(new Event('nexus:search'))
  }
  const moreGroups = [
    ['CREATION', [
      ['AI Tools', 'examples'],
      ['Environments', 'choose-world'],
      ['Physics · Binary gravity', 'sim-gravity'],
      ['Scene Creation', 'create'],
      ['Object Editor', 'laboratory'],
      ['Material Editor', 'material'],
      ['Lighting Editor', 'lighting'],
      ['Animation Tools', 'animation'],
    ]],
    ['INTERACTION', [
      ['Voice Controls', 'speak'],
      ['Gesture Controls', 'gesture'],
      ['Audio Visualizer', 'reactive'],
      ['Camera Controls', 'camera'],
      ['Cinematic Experience', 'tour'],
    ]],
    ['WORKSPACE', [
      ['Gallery', 'gallery'],
      ['Saved Projects', 'search-projects'],
      ['Favorites', 'gallery-favorites'],
      ['Import', 'import'],
      ['Export', 'export-project'],
      ['Recent Projects', 'opened'],
    ]],
    ['SYSTEM', [
      ['Performance Monitor', 'performance'],
      ['Benchmark', 'benchmark'],
      ['Graphics Settings', 'graphics'],
      ['Appearance', 'settings'],
      ['Accessibility', 'accessibility'],
      ['Profile', 'profile'],
      ['Help and Shortcuts', 'help'],
    ]],
  ] as const

  return (
    <header ref={headerRef} onClickCapture={cancelPending} className={menuOpen ? 'navbar navbar-menu-open' : 'navbar'}>
      <a className="brand" href="#home" aria-label="CYVORA home · Powered by ANUJ GOYAL" onClick={closeMenu}>
        <CyvoraLogo/>
      </a>
      <FuturisticButton
          className="nav-icon-control nav-search"
          variant="icon"
          icon={<Search size={14} />}
          aria-label="Search all features"
          title="Search features"
          onClick={openDirectory}
        />
      <div className="nav-drawer">
      <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'} aria-label="Main navigation">
        <a href="#/home" aria-current={route === 'home' ? 'page' : undefined} onClick={()=>{closeMenu();window.scrollTo({top:0})}}>Home</a>
        <a href="#/ai-hub" aria-current={route === 'ai-hub' ? 'page' : undefined} onClick={closeMenu}>AI Hub</a>
        <a href="#/security" aria-current={route === 'security' && !monitor ? 'page' : undefined} onClick={closeMenu}>Cybersecurity</a>
        <a href="#/security/operations" aria-current={monitor ? 'page' : undefined} onClick={closeMenu}>Live Monitor</a>
        <a href="#/explore" aria-current={route === 'explore' ? 'page' : undefined} onClick={closeMenu}>Explore</a>
        <a href="#/experience" aria-current={route === 'experience' ? 'page' : undefined} onClick={closeMenu}>Experience</a>
        <a href="#/laboratory" aria-current={route === 'laboratory' ? 'page' : undefined} onClick={closeMenu}>Laboratory</a>
        <a href="#/studio" aria-current={route === 'studio' ? 'page' : undefined} onClick={closeMenu}>Studio</a>
        <a href="#/create" aria-current={route === 'create' ? 'page' : undefined} onClick={closeMenu}>Create</a>
        <a href="#/animation" aria-current={route === 'animation' ? 'page' : undefined} onClick={closeMenu}>Animation</a>
        <a href="#/gallery" aria-current={route === 'gallery' ? 'page' : undefined} onClick={closeMenu}>Gallery</a>
        <div className="more-nav" ref={moreRef}>
          <button
            type="button"
            className="more-trigger"
            aria-controls={moreOpen?'nexus-more':undefined}
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen((open) => !open)}
          >
            More <ChevronDown size={12} />
          </button>
          {moreOpen && (
            <div className="more-mega LiquidGlassPanel" id="nexus-more" role="group" aria-label="More destinations">
              {moreGroups.map(([title, items]) => (
                <div className="more-column" key={title}>
                  <small>{title}</small>
                  {items.filter(([,id])=> {
                    if(id==='speak')return voiceSupported
                    if(id==='gesture')return typeof navigator.mediaDevices?.getUserMedia==='function'
                    if(id==='reactive')return typeof AudioContext==='function'
                    if(id==='export-project')return hasProjects
                    if(id==='benchmark')return canRender
                    return true
                  }).map(([label, destination]) => (
                    <button type="button" key={`${title}-${label}`} onClick={() => {
                      setMoreOpen(false)
                      closeMenu()
                      onFeature(destination)
                    }}>{label}</button>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      </nav>
      <div className="nav-actions">
        <PerformanceMonitor
          open={performanceOpen}
          mode={mode}
          active={sceneActive}
          onToggle={() => onPerformanceOpenChange(!performanceOpen)}
        />
        <FuturisticButton
          className="nav-icon-control"
          variant="icon"
          icon={<SettingsIcon size={18} />}
          aria-label="Open studio settings"
          title="Settings"
          onClick={() => {closeMenu(); if(route==='home')document.getElementById('studio')?.scrollIntoView({behavior:'smooth'});else go('settings')}}
        >
          <span className="nav-action-label">Settings</span>
        </FuturisticButton>
        <FuturisticButton
          className="nav-icon-control"
          variant="icon"
          icon={<User size={14} />}
          aria-label="Open creator profile"
          title="Profile"
          onClick={() => {closeMenu();go('profile')}}
        />
        <FuturisticButton
          className="nav-icon-control"
          variant="icon"
          icon={<Maximize2 size={14} />}
          aria-label="Toggle fullscreen"
          title="Fullscreen"
          onClick={() => {closeMenu();onFullscreen()}}
        />
        <FuturisticButton
          className="nav-icon-control screenshot-control"
          variant="icon"
          icon={<span className="camera-glyph">◉</span>}
          aria-label="Capture 3D scene as PNG"
          title="Capture PNG"
          onClick={() => {closeMenu();onCapture()}}
        />
        <div className="audio-toolbar">
          <FuturisticButton
            className="nav-icon-control audio-trigger"
            variant="icon"
            icon={audioEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            aria-label={audioEnabled ? 'Mute interface audio' : 'Enable interface audio'}
            aria-pressed={audioEnabled}
            title={audioEnabled ? 'Mute audio' : 'Enable audio'}
            onClick={onAudioToggle}
            disabled={!audioSupported}
          />
          <button
            type="button"
            className={audioPanelOpen ? 'audio-panel-toggle active' : 'audio-panel-toggle'}
            title="Audio settings" aria-label="Open audio settings"
            aria-expanded={audioPanelOpen}
            onClick={() => setAudioPanelOpen((open) => !open)}
          >
            <AudioLines size={12} />
          </button>
          {audioPanelOpen && (
            <div className="audio-popover">
              <div className="audio-popover-title"><Radio size={13} /> AUDIO INTERFACE</div>
              <label className="audio-volume">
                <span>Interface volume</span>
                <input
                  id="interface-volume"
                  name="interface-volume"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  aria-label="Interface audio volume"
                  onChange={(event) => onVolumeChange(Number(event.currentTarget.value))}
                />
              </label>
              <FuturisticToggle
                label="Ambient space tone"
                description="Soft synthesized background"
                checked={ambientEnabled}
                onChange={onAmbientToggle}
              />
              <div
                className="audio-reactive-meter"
                style={{ '--audio-level': `${Math.max(3, audioLevel * 100)}%` } as CSSProperties}
                aria-label={`Audio visualization level ${Math.round(audioLevel * 100)} percent`}
              ><i /></div>
              {!audioEnabled && <small className="audio-hint">Enable audio to hear interface tones.</small>}
            </div>
          )}
        </div>
        <FuturisticButton
          className={voiceActive ? 'nav-icon-control voice-trigger active' : 'nav-icon-control voice-trigger'}
          variant="icon"
          icon={<Mic size={14} />}
          aria-label={voiceSupported ? (voiceActive ? 'Stop local voice command' : 'Start local voice command') : 'On-device voice commands unavailable'}
          aria-pressed={voiceActive}
          title={voiceSupported ? 'Local voice command' : 'Local-only speech recognition is unavailable'}
          onClick={onVoiceToggle}
          disabled={!voiceSupported}
        />
        <FuturisticSelect
          label="Interface theme"
          value={themeId}
          options={[...themeList.filter((t,i)=>route!=='home'||i<10||t.id===themeId), ...customThemes].map(({ id, name }) => ({ value: id, label: name }))}
          onChange={onThemeChange}
        />
        <FuturisticButton
          className="command-trigger"
          variant="quiet"
          icon={<Command size={13} />}
          title="Command palette (Ctrl K)" aria-label="Open command palette"
          onClick={() => {closeMenu();onCommandOpen()}}
        >
          <span className="command-trigger-label">Command</span><kbd>Ctrl K</kbd>
        </FuturisticButton>
        <FuturisticButton
          className={cinematic ? 'cinema-trigger active' : 'cinema-trigger'}
          variant="quiet"
          icon={<span className="cinema-glyph">◫</span>}
          title="Cinema" aria-pressed={cinematic}
          onClick={() => {closeMenu();onCinematic()}}
        >
          Cinema
        </FuturisticButton>
      </div>
      </div>
      <button
        type="button"
        className="mobile-menu-toggle"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        onClick={() => menuOpen?closeMenu():setMenuOpen(true)}
      >
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
    </header>
  )
}
