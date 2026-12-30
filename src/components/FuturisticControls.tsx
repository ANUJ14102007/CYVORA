import { ChevronDown } from 'lucide-react'
import type { ChangeEvent, CSSProperties, ReactNode } from 'react'

interface FuturisticRangeProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  suffix?: string
  icon?: ReactNode
  onChange: (value: number) => void
}

export function FuturisticRange({
  label,
  value,
  min,
  max,
  step,
  suffix = '',
  icon,
  onChange,
}: FuturisticRangeProps) {
  const progress = ((value - min) / (max - min)) * 100
  const inputId = label.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return (
    <div className="futuristic-range">
      <span className="futuristic-range-heading">
        <span>{icon}{label}</span>
        <span className="futuristic-range-value">
          <button
            type="button"
            className="range-stepper"
            aria-label={`Decrease ${label}`}
            disabled={value <= min}
            onClick={() => onChange(Math.max(min, Number((value - step).toFixed(4))))}
          >−</button>
          <output>{value.toFixed(step < 0.1 ? 2 : 1)}{suffix}</output>
          <button
            type="button"
            className="range-stepper"
            aria-label={`Increase ${label}`}
            disabled={value >= max}
            onClick={() => onChange(Math.min(max, Number((value + step).toFixed(4))))}
          >+</button>
        </span>
      </span>
      <input
        id={inputId}
        name={inputId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        style={{ '--range-progress': `${progress}%` } as CSSProperties}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(Number(event.currentTarget.value))}
      />
    </div>
  )
}

interface FuturisticToggleProps {
  label: string
  description?: string
  checked: boolean
  onChange: (value: boolean) => void
}

export function FuturisticToggle({ label, description, checked, onChange }: FuturisticToggleProps) {
  const inputId = label.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return (
    <label className="futuristic-toggle">
      <span className="futuristic-toggle-copy">
        <span>{label}</span>
        {description && <small>{description}</small>}
      </span>
      <input
        id={inputId}
        name={inputId}
        type="checkbox"
        checked={checked}
        aria-label={label}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      <span className="futuristic-toggle-state" aria-hidden="true">{checked ? 'ON' : 'OFF'}</span>
      <span className="futuristic-toggle-track" aria-hidden="true"><i /></span>
    </label>
  )
}

interface FuturisticSelectProps<T extends string> {
  label: string
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
}

export function FuturisticSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: FuturisticSelectProps<T>) {
  const inputId = label.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return (
    <label className="futuristic-select">
      <span className="sr-only">{label}</span>
      <select
        id={inputId}
        name={inputId}
        value={value}
        aria-label={label}
        onChange={(event) => {
          const option = options.find((item) => item.value === event.currentTarget.value)
          if (option) onChange(option.value)
        }}
      >
        {options.map((option) => (
          <option value={option.value} key={option.value}>{option.label}</option>
        ))}
      </select>
      <ChevronDown size={13} aria-hidden="true" />
    </label>
  )
}
