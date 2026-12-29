import { LoaderCircle } from 'lucide-react'
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  CSSProperties,
  MouseEvent,
  PointerEvent,
  ReactNode,
} from 'react'

export interface FuturisticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode
  loading?: boolean
  magnetic?: boolean
  variant?: 'primary' | 'quiet' | 'icon' | 'danger' | 'liquid' | 'glass'
  href?: string
}

function resetPointer(target: HTMLElement) {
  target.style.setProperty('--pointer-x', '50%')
  target.style.setProperty('--pointer-y', '50%')
  target.style.setProperty('--magnet-x', '0px')
  target.style.setProperty('--magnet-y', '0px')
}

export function FuturisticButton({
  icon,
  loading = false,
  magnetic = true,
  variant = 'quiet',
  className = '',
  children,
  onMouseMove,
  onMouseLeave,
  onPointerMove,
  onPointerLeave,
  onClick,
  disabled,
  href,
  ...props
}: FuturisticButtonProps) {
  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const target = event.currentTarget
    const rect = target.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const localX = event.clientX - rect.left
    const localY = event.clientY - rect.top
    target.style.setProperty('--pointer-x', `${localX.toFixed(1)}px`)
    target.style.setProperty('--pointer-y', `${localY.toFixed(1)}px`)
    const allowMagnet =
      magnetic &&
      event.pointerType !== 'touch' &&
      !target.closest('.reduce-motion, .motion-off') &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!allowMagnet) return
    const dx = (localX / rect.width - 0.5) * 2
    const dy = (localY / rect.height - 0.5) * 2
    target.style.setProperty('--magnet-x', `${(dx * 5).toFixed(2)}px`)
    target.style.setProperty('--magnet-y', `${(dy * 3.5).toFixed(2)}px`)
  }

  const spawnRipple = (target: HTMLElement, clientX: number, clientY: number) => {
    if (target.closest('.reduce-motion, .motion-off')) return
    const rect = target.getBoundingClientRect()
    const ripple = document.createElement('span')
    ripple.className = 'futuristic-ripple'
    ripple.setAttribute('aria-hidden', 'true')
    ripple.style.left = `${(clientX - rect.left).toFixed(1)}px`
    ripple.style.top = `${(clientY - rect.top).toFixed(1)}px`
    target.appendChild(ripple)
    window.setTimeout(() => ripple.remove(), 560)
  }

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    window.dispatchEvent(new Event('nexus:ui-click'))
    if (event.detail > 0) spawnRipple(event.currentTarget, event.clientX, event.clientY)
    if (!href) onClick?.(event as MouseEvent<HTMLButtonElement>)
  }

  const classes = `futuristic-button futuristic-${variant} ${className}`.trim()
  const buttonStyle = {
    '--pointer-x': '50%',
    '--pointer-y': '50%',
    ...props.style,
  } as CSSProperties

  const content = (
    <>
      <span className="futuristic-button-sheen" aria-hidden="true" />
      {loading ? <LoaderCircle className="button-spinner" size={15} /> : icon}
      {children && <span className="futuristic-button-label">{children}</span>}
    </>
  )

  if (href) {
    const anchorProps = props as unknown as AnchorHTMLAttributes<HTMLAnchorElement>
    return (
      <a
        {...anchorProps}
        href={href}
        data-fixed={!magnetic || undefined}
        className={classes}
        style={buttonStyle}
        aria-busy={loading || undefined}
        aria-disabled={loading || undefined}
        onPointerMove={handlePointerMove}
        onPointerLeave={(event) => resetPointer(event.currentTarget)}
        onClick={handleClick}
      >
        {content}
      </a>
    )
  }

  return (
    <button
      data-fixed={!magnetic || undefined}
      {...props}
      type={props.type ?? 'button'}
      className={classes}
      style={buttonStyle}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onPointerMove={(event) => {
        handlePointerMove(event)
        onPointerMove?.(event)
      }}
      onPointerLeave={(event) => {
        resetPointer(event.currentTarget)
        onPointerLeave?.(event)
      }}
      onMouseMove={onMouseMove}
      onMouseLeave={(event) => {
        resetPointer(event.currentTarget)
        onMouseLeave?.(event)
      }}
      onClick={handleClick}
    >
      {content}
    </button>
  )
}
