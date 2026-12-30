import {CyvoraLogo} from './Brand'
import {brand} from '../utils/branding'
import {useDialogFocus} from '../hooks/useDialogFocus'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Command, Orbit, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { FuturisticButton } from './FuturisticButton'

interface OnboardingProps {
  open: boolean
  onComplete: () => void
}

const steps = [
  {
    icon: <Orbit size={20} />,
    eyebrow: '01 / EXPLORE',
    title: 'A new dimension awaits.',
    body: 'Drag the 3D core to orbit. Switch between live visualizations in the Studio.',
  },
  {
    icon: <Sparkles size={20} />,
    eyebrow: '02 / PERSONALIZE',
    title: 'Tune every layer.',
    body: 'Choose a theme, set your graphics quality, and dial in motion, particles, glow, and camera.',
  },
  {
    icon: <Command size={20} />,
    eyebrow: '03 / TAKE CONTROL',
    title: 'Your command centre.',
    body: 'Press Ctrl + K to search actions. Performance data comes directly from the WebGL renderer.',
  },
]

export function Onboarding({ open, onComplete }: OnboardingProps) {
  useDialogFocus(open,'.onboarding-card')
  const [step, setStep] = useState(0)
  const current = steps[step]

  const next = () => {
    if (step < steps.length - 1) setStep((value) => value + 1)
    else onComplete()
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="onboarding-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onComplete()
          }}
        >
          <motion.section
            className="onboarding-card"
            role="dialog"
            onKeyDown={event=>{if(event.key==='Escape'){event.stopPropagation();onComplete()}}}
            aria-modal="true"
            aria-labelledby="onboarding-title"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ type: 'spring', stiffness: 340, damping: 30 }}
          >
            <button type="button" className="onboarding-skip" onClick={onComplete}>Skip</button>
            {step===0&&<div className="cv-intro"><div className="brand"><CyvoraLogo/></div><strong>{brand.tagline}</strong></div>}
            <div className="onboarding-icon">{current.icon}</div>
            <div className="panel-kicker">{current.eyebrow}</div>
            <h2 id="onboarding-title">{current.title}</h2>
            <p>{current.body}</p>
            <div className="onboarding-bottom">
              <div className="onboarding-dots" aria-label={`Step ${step + 1} of ${steps.length}`}>
                {steps.map((item, index) => (
                  <i key={item.eyebrow} className={index === step ? 'active' : ''} />
                ))}
              </div>
              <FuturisticButton
                variant="primary"
                icon={<ArrowRight size={14} />}
                onClick={next}
              >
                {step === steps.length - 1 ? 'Enter experience' : 'Continue'}
              </FuturisticButton>
            </div>
            {step > 0 && (
              <button
                className="onboarding-back"
                type="button"
                aria-label="Previous tutorial step"
                onClick={() => setStep((value) => Math.max(0, value - 1))}
              >
                <ArrowLeft size={13} /> BACK
              </button>
            )}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
