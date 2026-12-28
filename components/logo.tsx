import { useId } from 'react'

export function LogoMark({ className = 'size-9' }: { className?: string }) {
  const gradientId = useId()

  return (
    <svg viewBox="0 0 40 40" className={className} role="img" aria-label="CYVORA">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a8f7ee" />
          <stop offset="1" stopColor="#2fa99d" />
        </linearGradient>
      </defs>
      <path
        d="M20 3.5 34 11v18L20 36.5 6 29V11z"
        fill="rgba(98, 230, 210, 0.1)"
        stroke={`url(#${gradientId})`}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M25.2 15.6a7 7 0 1 0 0 8.8"
        fill="none"
        stroke="#eaf6f7"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="25.6" cy="20" r="2" fill="#62e6d2" />
    </svg>
  )
}
