import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

if (new URLSearchParams(location.search).has('code') && !location.hash)
  location.hash = '/settings'
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const alreadyControlled = !!navigator.serviceWorker.controller
  window.addEventListener(
    'load',
    () =>
      navigator.serviceWorker
        .register('/sw.js')
        .then(async () => {
          if (alreadyControlled) return
          const cache = await caches.open('cyvora-shell-7-5')
          await navigator.serviceWorker.ready
          const assets = new Set([
            ...performance.getEntriesByType('resource').map((e) => e.name),
            ...Array.from(document.scripts, (s) => s.src),
            ...Array.from(
              document.querySelectorAll<HTMLLinkElement>('link[href]'),
              (s) => s.href,
            ),
          ])
          await Promise.allSettled(
            [...assets].map(async (name) => {
              if (!name) return
              const u = new URL(name)
              if (
                u.origin === location.origin &&
                u.pathname.startsWith('/assets/') &&
                !u.search &&
                !(await cache.match(u.href))
              )
                await cache.add(u.href)
            }),
          )
        })
        .catch(() => {}),
    { once: true },
  )
}
