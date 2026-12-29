import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import {
  useRef,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from 'react'

type BaseProps = {
  className?: string
  children?: ReactNode
  tilt?: boolean
  spotlight?: boolean
  style?: CSSProperties
  title?: string
  'aria-label'?: string
}

type LiquidGlassProps =
  | (BaseProps & {
      as?: 'div' | 'article' | 'section'
      href?: undefined
      type?: undefined
      onClick?: (event: MouseEvent<HTMLElement>) => void
    })
  | (BaseProps & {
      as: 'a'
      href: string
      target?: string
      rel?: string
      type?: undefined
      onClick?: (event: MouseEvent<HTMLAnchorElement>) => void
    })
  | (BaseProps & {
      as: 'button'
      type?: 'button' | 'submit' | 'reset'
      href?: undefined
      onClick?: (event: MouseEvent<HTMLButtonElement>) => void
    })

const TILT_X = 5
const TILT_Y = 6

export function LiquidGlass(props: LiquidGlassProps) {
  const { className = '', children, tilt = true, spotlight = true, style } = props
  const element = useRef<HTMLElement | null>(null)
  const reduced = useReducedMotion()
  const rotateXTarget = useMotionValue(0)
  const rotateYTarget = useMotionValue(0)
  const rotateX = useSpring(rotateXTarget, { stiffness: 240, damping: 26, mass: 0.6 })
  const rotateY = useSpring(rotateYTarget, { stiffness: 240, damping: 26, mass: 0.6 })

  const resetTilt = () => {
    rotateXTarget.set(0)
    rotateYTarget.set(0)
    const node = element.current
    if (node) {
      node.style.setProperty('--lg-x', '50%')
      node.style.setProperty('--lg-y', '0%')
    }
  }

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const node = element.current
    if (!node || event.pointerType === 'touch') return
    const rect = node.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
    const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
    if (spotlight) {
      node.style.setProperty('--lg-x', `${(px * 100).toFixed(1)}%`)
      node.style.setProperty('--lg-y', `${(py * 100).toFixed(1)}%`)
    }
    if (tilt && !reduced) {
      rotateXTarget.set((0.5 - py) * TILT_X * 2)
      rotateYTarget.set((px - 0.5) * TILT_Y * 2)
    }
  }

  const sharedStyle = {
    '--lg-x': '50%',
    '--lg-y': '0%',
    ...style,
    rotateX: tilt && !reduced ? rotateX : 0,
    rotateY: tilt && !reduced ? rotateY : 0,
    transformPerspective: 1000,
  } as CSSProperties

  const classes = `liquid-glass ${className}`.trim()
  const shared = {
    className: classes,
    style: sharedStyle,
    onPointerMove: handlePointerMove,
    onPointerLeave: resetTilt,
    onPointerCancel: resetTilt,
    onBlur: resetTilt,
    title: props.title,
    'aria-label': props['aria-label'],
  }

  if (props.as === 'a') {
    return (
      <motion.a
        {...shared}
        ref={element as RefObject<HTMLAnchorElement>}
        href={props.href}
        target={props.target}
        rel={props.rel}
        onClick={props.onClick}
      >
        {children}
      </motion.a>
    )
  }

  if (props.as === 'button') {
    return (
      <motion.button
        {...shared}
        ref={element as RefObject<HTMLButtonElement>}
        type={props.type ?? 'button'}
        onClick={props.onClick}
      >
        {children}
      </motion.button>
    )
  }

  if (props.as === 'article') {
    return (
      <motion.article {...shared} ref={element as RefObject<HTMLElement>}>
        {children}
      </motion.article>
    )
  }

  if (props.as === 'section') {
    return (
      <motion.section {...shared} ref={element as RefObject<HTMLElement>}>
        {children}
      </motion.section>
    )
  }

  return (
    <motion.div {...shared} ref={element as RefObject<HTMLDivElement>}>
      {children}
    </motion.div>
  )
}
