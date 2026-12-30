import { motion } from 'framer-motion'
import { useSyncExternalStore } from 'react'
import { Lock } from 'lucide-react'
import { FuturisticButton } from './FuturisticButton'
import { CLASSIC_OBJECTS as SCENE_OBJECTS, CLASSIC_THEMES as THEMES } from '../types'
import { getPerformanceMetrics, subscribePerformanceMetrics } from '../utils/performanceStore'

export interface HeroStatus {
  active?: boolean
  paused?: boolean
  reduced?: boolean
  webgl?: boolean
  mode?: string
}

export function Hero({ active = false, paused = false, reduced = false, webgl = true, mode = 'Balanced' }: HeroStatus) {
  const metrics = useSyncExternalStore(subscribePerformanceMetrics, getPerformanceMetrics, () => null)
  const measuredFps = metrics && Number.isFinite(metrics.fps) ? Math.round(metrics.fps) : null
  const liveLabel = active
    ? 'LIVE VISUAL SIMULATION'
    : paused
      ? 'SIMULATION PAUSED'
      : reduced
        ? 'REDUCED MOTION'
        : 'SIMULATION STANDBY'

  return (
    <div className="hero-copy" id="experience">
      <motion.div
        className="eyebrow"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05, duration: 0.45 }}
      >
        <span className="eyebrow-line" />
        CYVORA · SPATIAL SECURITY PLATFORM
      </motion.div>
      <motion.h1
        initial={{ opacity: 1, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
      >
        Explore the
        <br />
        <span className="gradient-text">Third Dimension</span>
      </motion.h1>
      <motion.div
        className="hero-badges"
        aria-label="Live interface status"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.16, duration: 0.45 }}
      >
        <span className="hero-badge hero-badge-live" data-state={active ? 'live' : paused ? 'paused' : reduced ? 'reduced' : 'standby'}>
          <i aria-hidden="true" />
          {liveLabel}
        </span>
        <span className="hero-badge" title="Frames per second measured from the active WebGL canvas">
          {active && measuredFps !== null ? `${measuredFps} FPS · MEASURED` : 'FPS · STANDBY'}
        </span>
        <span className="hero-badge" title={webgl ? 'WebGL renderer available' : 'WebGL unavailable'}>
          {webgl ? `${mode.toUpperCase()} · GRAPHICS` : 'WEBGL UNAVAILABLE'}
        </span>
        <span className="hero-badge hero-badge-secure">
          <Lock size={10} strokeWidth={1.8} aria-hidden="true" />
          LOCAL WORKSPACE
        </span>
      </motion.div>
      <motion.p
        className="hero-description"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.14, duration: 0.45 }}
      >
        CYVORA pairs a living 3D threat simulation with defensive security workspaces —
        inspect advisories, rehearse in safe labs, and explore the third dimension.
      </motion.p>
      <motion.div
        className="hero-actions"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.45 }}
      >
        <FuturisticButton
          href="#/explore"
          variant="liquid"
          magnetic
          className="hero-cta hero-cta-primary"
        >
          Start exploring <span className="hero-cta-arrow" aria-hidden="true">↗</span>
        </FuturisticButton>
        <FuturisticButton
          href="#/studio"
          variant="glass"
          magnetic
          className="hero-cta hero-cta-quiet"
        >
          Discover the studio
        </FuturisticButton>
      </motion.div>
      <motion.div
        className="hero-proof"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.24, duration: 0.45 }}
      >
        <div className="proof-stat"><strong>{String(SCENE_OBJECTS.length).padStart(2, '0')}</strong><span>LIVE OBJECTS</span></div>
        <span className="proof-divider" />
        <div className="proof-stat"><strong>{String(THEMES.length).padStart(2, '0')}</strong><span>COLOR SYSTEMS</span></div>
        <span className="hero-proof-note">Hero scene is an illustrative simulation, not live security telemetry.</span>
      </motion.div>
    </div>
  )
}
