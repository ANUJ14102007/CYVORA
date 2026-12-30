import { ArrowDownUp, Dice5, Download, Gauge, RotateCw, SlidersHorizontal, Sparkles, Upload, Video } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import {
  GRAPHICS_MODES,
  SCENE_OBJECTS,
  type GraphicsMode,
  type SceneObject,
  type SceneSettings,
  type ThemeDefinition,
  type ThemeSelection,
} from '../types'
import { sceneObjectLabel, getThemeDefinition, modeProfiles, themeList } from '../utils/preferences'
import { FuturisticButton } from './FuturisticButton'
import { FuturisticRange, FuturisticSelect, FuturisticToggle } from './FuturisticControls'

interface GraphicsControlsProps {
  mode: GraphicsMode
  autoQuality: boolean
  themeId: ThemeSelection
  customThemes: ThemeDefinition[]
  settings: SceneSettings
  reducedMotion: boolean
  highContrast: boolean
  classic?:boolean
  canRecord:boolean
  recording: boolean
  library: ReactNode
  onPreview: () => void
  captureHeight: number
  onCaptureHeight: (height: number) => void
  onCapture: () => void
  onModeChange: (mode: GraphicsMode) => void
  onAutoQualityChange: (enabled: boolean) => void
  onThemeChange: (theme: ThemeSelection) => void
  onSettingChange: <K extends keyof SceneSettings>(key: K, value: SceneSettings[K]) => void
  onReducedMotionChange: (value: boolean) => void
  onHighContrastChange: (value: boolean) => void
  onReset: () => void
  onRandomize: () => void
  onShare: () => void
  onExport: () => void
  onImport: (file: File) => void
  onCreateCustomTheme: (theme: Pick<ThemeDefinition, 'name' | 'color' | 'secondary' | 'accent'>) => void
  onRecordingToggle: () => void
}

const objectOptions: Array<{ value: SceneObject; label: string }> = SCENE_OBJECTS.map((object) => ({
  value: object,
  label: sceneObjectLabel(object),
}))

const cameraPresets = [
  { label: 'Studio', zoom: 5.15, orbit: 0.35 },
  { label: 'Close-up', zoom: 7.2, orbit: 0.2 },
  { label: 'Wide', zoom: 3.6, orbit: 0.5 },
  { label: 'Orbit', zoom: 5.15, orbit: 1.2 },
]

export function GraphicsControls({
  mode,
  autoQuality,
  themeId,
  customThemes,
  settings,
  reducedMotion,
  highContrast,
  classic=false, canRecord, recording,
  library,
  onPreview,
  captureHeight,
  onCaptureHeight,
  onCapture,
  onModeChange,
  onAutoQualityChange,
  onThemeChange,
  onSettingChange,
  onReducedMotionChange,
  onHighContrastChange,
  onReset,
  onRandomize,
  onShare,
  onExport,
  onImport,
  onCreateCustomTheme,
  onRecordingToggle,
}: GraphicsControlsProps) {
  const wireframe = settings.material==='Original' && ['sphere', 'planet', 'cube', 'torus', 'liquid', 'blackhole', 'atom','rings','reactor','magnetic','fractal','cluster','mobius'].includes(settings.object)
  const distortion = ['sphere', 'planet', 'liquid', 'wave'].includes(settings.object)
  const glow = settings.particlesEnabled || ['sphere', 'planet', 'liquid', 'wave','world','blackhole'].includes(settings.object)
  const density = Math.min(settings.particleDensity, modeProfiles[mode].particles)
  const importRef = useRef<HTMLInputElement>(null)
  const [customName, setCustomName] = useState('')
  const [customPrimary, setCustomPrimary] = useState('#2563ff')
  const [customSecondary, setCustomSecondary] = useState('#00e5ff')
  const [customAccent, setCustomAccent] = useState('#9333ea')
  const choices = objectOptions.filter((o,i)=>!classic||i<12||o.value===settings.object)
  const themes = [...themeList.filter((t,i)=>!classic||i<10||t.id===themeId), ...customThemes]

  return (
    <div className="controls-panel" id="settings-panel">
      <div className="controls-header">
        <div className="controls-title">
          <span className="controls-icon"><SlidersHorizontal size={16} /></span>
          <div><h3>Scene controls</h3><span>MAKE YOUR SPACE YOURS</span></div>
        </div>
        <button type="button" className="preview-focus" onClick={onPreview}>⛶ Preview</button>
      </div>

      {library}
      <div data-entry="graphics" className="control-group">
        <div className="control-label"><span><Gauge size={14} /> Graphics quality</span><small>MODE</small></div>
        <div className="mode-selector" role="group" aria-label="Graphics quality">
          {GRAPHICS_MODES.map((item) => (
            <button
              type="button"
              key={item}
              className={mode === item ? 'mode-button active' : 'mode-button'}
              aria-pressed={mode === item}
              onClick={() => onModeChange(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <small data-entry="auto-quality" className="quality-cap">{modeProfiles[mode].particles.toLocaleString()} particle cap at this mode</small>
        <FuturisticToggle
          label="Automatic quality"
          description={autoQuality ? 'Adapts after sustained frame drops' : 'Manual quality override'}
          checked={autoQuality}
          onChange={onAutoQualityChange}
        />
      </div>

      <div data-entry="object-picker" className="control-group object-control">
        <div className="control-label"><span><Sparkles size={14} /> Object laboratory</span><small>{String(choices.findIndex(o=>o.value===settings.object) + 1).padStart(2, '0')} / {choices.length}</small></div>
        <FuturisticSelect
          label="3D object"
          value={settings.object}
          options={choices}
          onChange={(object) => onSettingChange('object', object)}
        />
      </div>

      <div data-entry="themes" className="control-group theme-control">
        <div className="control-label"><span><Sparkles size={14} /> Theme engine</span><small>{themes.length} THEMES</small></div>
        <div className="theme-swatches" role="group" aria-label="Choose theme">
          {themes.map((theme) => (
            <button
              type="button"
              className={themeId === theme.id ? 'theme-swatch selected' : 'theme-swatch'}
              key={theme.id}
              aria-label={theme.name}
              aria-pressed={themeId === theme.id}
              title={theme.name}
              style={{ '--swatch': theme.color } as CSSProperties}
              onClick={() => onThemeChange(theme.id)}
            />
          ))}
        </div>
        <span className="theme-name">{getThemeDefinition(themeId, customThemes).name}</span>
        <div data-entry="theme-editor" className="custom-theme-editor">
          <label>
            <span>Custom theme name</span>
            <input
              id="custom-theme-name"
              name="custom-theme-name"
              type="text"
              maxLength={24}
              value={customName}
              placeholder="My theme"
              onChange={(event) => setCustomName(event.currentTarget.value)}
            />
          </label>
          <div className="custom-theme-colors">
            <ColorInput label="Primary color" value={customPrimary} onChange={setCustomPrimary} />
            <ColorInput label="Secondary color" value={customSecondary} onChange={setCustomSecondary} />
            <ColorInput label="Accent color" value={customAccent} onChange={setCustomAccent} />
          </div>
          <FuturisticButton
            variant="quiet"
            disabled={!customName.trim() || customThemes.length >= 6}
            onClick={() => {
              onCreateCustomTheme({
                name: customName.trim(),
                color: customPrimary,
                secondary: customSecondary,
                accent: customAccent,
              })
              setCustomName('')
            }}
          >
            Save custom theme {customThemes.length >= 6 && '(limit reached)'}
          </FuturisticButton>
        </div>
      </div>

      <details data-entry="motion" className="control-details" open>
        <summary>Motion and form <span>+</span></summary>
        <div className="control-range-grid">
          <FuturisticRange
            label="Object size"
            min={0.55}
            max={1.55}
            step={0.05}
            value={settings.size}
            suffix="×"
            onChange={(value) => onSettingChange('size', value)}
          />
          <FuturisticRange
            label="Rotation speed"
            min={0}
            max={2}
            step={0.1}
            value={settings.rotationSpeed}
            suffix="×"
            icon={<RotateCw size={13} />}
            onChange={(value) => onSettingChange('rotationSpeed', value)}
          />
          <FuturisticRange
            label="Animation speed"
            min={0}
            max={2}
            step={0.1}
            value={settings.animationSpeed}
            suffix="×"
            onChange={(value) => onSettingChange('animationSpeed', value)}
          />
          {(settings.particlesEnabled || !['wave', 'neural', 'torus'].includes(settings.object)) && <FuturisticRange
            label="Orbit speed"
            min={0}
            max={2}
            step={0.1}
            value={settings.orbitSpeed}
            suffix="×"
            icon={<ArrowDownUp size={13} />}
            onChange={(value) => onSettingChange('orbitSpeed', value)}
          />}
          <FuturisticToggle
            label="Reverse rotation"
            description="Invert the object's spin"
            checked={settings.rotationDirection === -1}
            onChange={(reverse) => onSettingChange('rotationDirection', reverse ? -1 : 1)}
          />
          {wireframe && <FuturisticToggle
            label="Wireframe"
            description="Show the holographic mesh"
            checked={settings.wireframe}
            onChange={(enabled) => onSettingChange('wireframe', enabled)}
          />}
        </div>
      </details>

      <details data-entry="render" className="control-details">
        <summary>Environment and rendering <span>+</span></summary>
        <div className="control-range-grid">
          {(settings.particlesEnabled || ['galaxy','tornado','gravity'].includes(settings.object)) && <FuturisticRange
            label="Particle density"
            min={100}
            max={modeProfiles[mode].particles}
            step={5}
            value={density}
            onChange={(value) => onSettingChange('particleDensity', value)}
          />}
          {(settings.particlesEnabled || ['galaxy', 'neural','tornado','gravity'].includes(settings.object)) && <FuturisticRange
            label="Particle size"
            min={0.5}
            max={2}
            step={0.1}
            value={settings.particleSize}
            suffix="×"
            onChange={(value) => onSettingChange('particleSize', value)}
          />}
          {glow && <FuturisticRange
            label="Glow intensity"
            min={0}
            max={1.5}
            step={0.05}
            value={settings.glowIntensity}
            onChange={(value) => onSettingChange('glowIntensity', value)}
          />}
          {distortion && <FuturisticRange
            label="Surface distortion"
            min={0}
            max={1}
            step={0.05}
            value={settings.distortion}
            onChange={(value) => onSettingChange('distortion', value)}
          />}
          {wireframe && !['rings','reactor','magnetic','fractal','cluster','mobius'].includes(settings.object) && settings.wireframe && <FuturisticRange
            label="Wireframe intensity"
            min={0}
            max={1}
            step={0.05}
            value={settings.wireframeIntensity}
            onChange={(value) => onSettingChange('wireframeIntensity', value)}
          />}
          <FuturisticRange
            label="Object transparency"
            min={0.1}
            max={1}
            step={0.05}
            value={settings.transparency}
            onChange={(value) => onSettingChange('transparency', value)}
          />
          {(settings.object === 'liquid'||settings.object==='world'||!['Original','Wireframe'].includes(settings.material)) && <FuturisticRange
            label="Lighting intensity"
            min={0}
            max={2}
            step={0.1}
            value={settings.lightingIntensity}
            onChange={(value) => onSettingChange('lightingIntensity', value)}
          />}
          <div data-entry="colors" className="settings-colors">
            <ColorInput
              label="Primary color"
              value={settings.color}
              onChange={(value) => onSettingChange('color', value)}
            />
            <ColorInput
              label="Secondary color"
              value={settings.secondaryColor}
              onChange={(value) => onSettingChange('secondaryColor', value)}
            />
          </div>
          <FuturisticRange
            label="Background brightness"
            min={0.1}
            max={1}
            step={0.05}
            value={settings.backgroundBrightness}
            onChange={(value) => onSettingChange('backgroundBrightness', value)}
          />
          <FuturisticRange
            label="Camera zoom"
            min={3.2}
            max={8}
            step={0.1}
            value={settings.cameraZoom}
            onChange={(value) => onSettingChange('cameraZoom', value)}
          />
          <div data-entry="camera" className="camera-preset-control">
            <span>Camera preset</span>
            <div className="camera-preset-buttons" role="group" aria-label="Camera presets">
              {cameraPresets.map((preset) => (
                <button
                  type="button"
                  key={preset.label}
                  aria-pressed={settings.cameraZoom === preset.zoom && settings.orbitSpeed === preset.orbit}
                  onClick={() => {
                    onSettingChange('cameraZoom', preset.zoom)
                    onSettingChange('orbitSpeed', preset.orbit)
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
          <FuturisticToggle
            label="Particle field"
            description={`${settings.particlesEnabled ? density.toLocaleString() : 0} background particles`}
            checked={settings.particlesEnabled}
            onChange={(enabled) => onSettingChange('particlesEnabled', enabled)}
          />
          <FuturisticToggle
            label="Reduced motion"
            description="Pause ambient movement and transitions"
            checked={reducedMotion}
            onChange={onReducedMotionChange}
          />
          <FuturisticToggle
            label="High contrast"
            description="Increase text and control contrast"
            checked={highContrast}
            onChange={onHighContrastChange}
          />
        </div>
      </details>

      <div data-entry="snapshot" className="capture-row">
        <span>PNG · 16∶9</span>
        <FuturisticSelect
          label="Snapshot resolution"
          value={String(captureHeight)}
          options={[{ value: '720', label: '720p' }, { value: '1080', label: '1080p' }, { value: '2160', label: '4K UHD' }]}
          onChange={(value) => onCaptureHeight(Number(value))}
        />
        <FuturisticButton disabled={recording} onClick={onCapture}>Save PNG</FuturisticButton>
      </div>
      <div data-entry="transfer" className="controls-footer">
        <span>Preferences save locally</span>
        <div>
          <FuturisticButton variant="quiet" icon={<Dice5 size={12} />} onClick={onRandomize}>Randomize</FuturisticButton>
          <FuturisticButton variant="quiet" icon={<SlidersHorizontal size={12} />} data-entry="share" onClick={onShare}>Share</FuturisticButton>
          <FuturisticButton variant="quiet" icon={<Download size={12} />} data-entry="export-config" onClick={onExport}>Export</FuturisticButton>
          <FuturisticButton variant="quiet" icon={<Upload size={12} />} data-entry="import-config" onClick={() => importRef.current?.click()}>Import</FuturisticButton>
          {canRecord && <FuturisticButton variant={recording ? 'danger' : 'quiet'} icon={<Video size={12} />} onClick={onRecordingToggle}>
            {recording ? 'Stop recording' : 'Record'}
          </FuturisticButton>}
          <FuturisticButton variant="quiet" icon={<RotateCw size={12} />} data-entry="reset-config" onClick={onReset}>Reset</FuturisticButton>
        </div>
        <input
          id="import-settings"
          name="import-settings"
          ref={importRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label="Import CYVORA settings JSON"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0]
            if (file) onImport(file)
            event.currentTarget.value = ''
          }}
        />
      </div>
    </div>
  )
}

function ColorInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  const inputId = useId()

  return (
    <label className="custom-color-input">
      <span>{label}</span>
      <input
        id={inputId}
        name={inputId}
        type="color"
        value={value}
        aria-label={label}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
    </label>
  )
}
