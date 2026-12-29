import { Camera, Dice5, Expand, Pause, Play, Plus, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

interface RadialControllerProps {
  paused: boolean
  cinematic: boolean
  onCapture: () => void
  onPause: () => void
  onRandomize: () => void
  onCinematic: () => void
}

export function RadialController({
  paused,
  cinematic,
  onCapture,
  onPause,
  onRandomize,
  onCinematic,
}: RadialControllerProps) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    root.current?.querySelector<HTMLButtonElement>('.radial-action')?.focus({preventScroll:true})
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])
  const actions = [
    { label: 'Capture scene', icon: <Camera size={15} />, run: onCapture },
    { label: paused ? 'Resume animation' : 'Pause animation', icon: paused ? <Play size={15} /> : <Pause size={15} />, run: onPause },
    { label: 'Randomize scene', icon: <Dice5 size={15} />, run: onRandomize },
    { label: cinematic ? 'Exit cinematic mode' : 'Enter cinematic mode', icon: <Expand size={15} />, run: onCinematic },
  ]

  return (
    <div ref={root} className={`radial-controller${open ? ' radial-open' : ''}`}>
      <div className="radial-actions" role="menu" aria-label="Quick actions" inert={!open}>
        {actions.map((action, index) => (
          <button
            type="button"
            className="radial-action"
            role="menuitem"
            aria-label={action.label}
            title={action.label}
            key={action.label}
            style={{ '--radial-index': index } as CSSProperties}
            onClick={() => {
              trigger.current?.focus()
              action.run()
              setOpen(false)
            }}
          >
            {action.icon}
          </button>
        ))}
      </div>
      <button
        type="button"
        ref={trigger}
        className="radial-trigger"
        aria-label={open ? 'Close quick actions' : 'Open quick actions'}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={18} /> : <Plus size={18} />}
      </button>
    </div>
  )
}
