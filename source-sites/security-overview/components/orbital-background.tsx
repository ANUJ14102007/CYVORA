'use client'
import { useEffect } from 'react'
export function OrbitalBackground() {
  useEffect(() => {
    const sync = () => { document.documentElement.dataset.hidden = String(document.hidden) }
    sync(); document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [])
  return <div className="defense-atmosphere" aria-hidden="true"><div className="defense-aurora"/><div className="defense-globe"><i/><i/><i/><i/><i/><b/></div><div className="defense-stars"/></div>
}
