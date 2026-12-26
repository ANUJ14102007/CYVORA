import type { ComponentProps } from 'react'

export type ButtonVariant = 'primary' | 'glass' | 'quiet' | 'danger'
export type ButtonSize = 'sm' | 'md'

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-primary-foreground shadow-[0_10px_30px_-12px_rgba(98,230,210,0.65)] hover:brightness-110',
  glass:
    'border border-border bg-surface text-foreground hover:border-border-strong hover:bg-surface-strong',
  quiet: 'text-muted-foreground hover:bg-surface hover:text-foreground',
  danger:
    'border border-danger/40 bg-danger/10 text-danger hover:border-danger/70 hover:bg-danger/20',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
}

export function buttonClass(
  variant: ButtonVariant = 'glass',
  size: ButtonSize = 'md',
  extra = '',
) {
  return [
    'focus-ring inline-flex items-center justify-center rounded-full font-semibold tracking-tight transition disabled:cursor-not-allowed disabled:opacity-50',
    variantClasses[variant],
    sizeClasses[size],
    extra,
  ]
    .filter(Boolean)
    .join(' ')
}

export function Button({
  variant = 'glass',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: ComponentProps<'button'> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />
}
