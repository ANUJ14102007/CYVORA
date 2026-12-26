'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useTransition,
  type ReactNode,
} from 'react'
import { savePerfPreference } from '@/lib/preferences/actions'

export type PerfMode = 'full' | 'lite'

type PerfModeValue = {
  mode: PerfMode
  lite: boolean
  toggle: () => void
}

const PerfModeContext = createContext<PerfModeValue | null>(null)

export function PerfModeProvider({
  initialMode,
  children,
}: {
  initialMode: PerfMode
  children: ReactNode
}) {
  const [mode, setMode] = useState<PerfMode>(initialMode)
  const [, startTransition] = useTransition()

  useEffect(() => {
    document.documentElement.dataset.perf = mode
  }, [mode])

  function toggle() {
    const next: PerfMode = mode === 'lite' ? 'full' : 'lite'
    setMode(next)
    document.cookie = `cyvora_perf=${next}; path=/; max-age=31536000; samesite=lax`
    startTransition(() => {
      void savePerfPreference(next === 'lite')
    })
  }

  return (
    <PerfModeContext.Provider value={{ mode, lite: mode === 'lite', toggle }}>
      {children}
    </PerfModeContext.Provider>
  )
}

export function usePerfMode(): PerfModeValue {
  return useContext(PerfModeContext) ?? { mode: 'full', lite: false, toggle: () => {} }
}
