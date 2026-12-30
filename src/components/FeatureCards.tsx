import {hosted} from '../utils/studioApi'
import { motion } from 'framer-motion'
import { Activity, ArrowUpRight, Crosshair, Radar } from 'lucide-react'
import { LiquidGlass } from './ui/LiquidGlass'
import { MotionMark } from './MotionMark'

const cards = [
  {
    number: '01',
    icon: Radar,
    kind: 'security',
    title: 'Threat Intelligence',
    description: 'Browse public CISA KEV advisories, track additions and review update guidance.',
    tag: 'CISA KEV · ADVISORIES',
    accent: 'cyan',
    href: '#/security/intel',
    action: 'OPEN THREAT INTEL',
  },
  {
    number: '02',
    icon: Crosshair,
    kind: 'focus',
    title: 'Penetration Testing',
    description: 'Rehearse authorised defensive decisions and ethical hacking practice in local labs.',
    tag: 'AUTHORISED LABS · SIMULATION',
    accent: 'purple',
    href: '#/security/arena',
    action: 'OPEN ARENA',
  },
  {
    number: '03',
    icon: Activity,
    kind: 'orbit',
    title: 'Network Monitor',
    description: hosted?'Track health checks from this tab and export response times.':'Follow local API health, replay requests and export observed activity.',
    tag: hosted?'SESSION · HEALTH PROBES':'LOCAL API · LIVE HEALTH',
    accent: 'blue',
    href: '#/security/operations',
    action: 'OPEN COMMAND',
  },
] as const

export function FeatureCards() {
  return (
    <div className="feature-grid">
      {cards.map(({ number, icon, kind, title, description, tag, accent, href, action }, index) => (
        <motion.div
          className="feature-reveal"
          key={number}
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, delay: index * 0.12, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <LiquidGlass
            as="a"
            href={href}
            className={`feature-card feature-${accent}`}
            aria-label={`${title} — ${action.toLowerCase()}`}
          >
            <span className="cyber-grid" aria-hidden="true" />
            <span className="cyber-scan" aria-hidden="true" />
            <div className="feature-card-top">
              <span className="feature-number">{number} / 03</span>
              <ArrowUpRight size={17} />
            </div>
            <div className="feature-icon-wrap"><MotionMark kind={kind} icon={icon} size={22} /></div>
            <div>
              <div className="feature-tag">{tag}</div>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
            <div className="feature-card-bottom">
              <span className="feature-bar"><i /></span>
              <span>{action}</span>
            </div>
          </LiquidGlass>
        </motion.div>
      ))}
    </div>
  )
}
