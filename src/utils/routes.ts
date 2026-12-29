import {flushSync} from 'react-dom'
import {revealEntry} from './entry'
import { useLayoutEffect, useState } from 'react'
export const routes = ['home','explore','experience','laboratory','studio','create','ai-studio','ai-hub','security','animation','gallery','performance','settings','profile','help'] as const
export type Route = typeof routes[number]
export function go(route: Route) { location.hash = '/' + route }

// V3 anchors such as #studio are sections. #/studio opens the full editor.
function current(): Route {
  if(location.hash.startsWith('#/security/'))return 'security'
  return routes.find(r => location.hash === '#/' + r) ?? 'home'
}
const scroll = new Map<Route, number>()
export function useRoute() {
  const [route, set] = useState(current)
  const [previous, remember] = useState<Route>('home')
  useLayoutEffect(() => {
    history.scrollRestoration = 'manual'
    let moving=false
    const change = () => {
      if (current() === route) return
      scroll.set(route, window.scrollY)
      // Let a single workspace panel crossfade. Leave the canvas and header live.
      const shell=document.querySelector('main.workspace[data-motion=full]:is([data-graphics-mode=high],[data-graphics-mode=ultra])')
      if(moving)return
      if(shell&&current()!=='home'&&document.startViewTransition&&!document.hidden){
        moving=true
        document.startViewTransition(()=>flushSync(()=>{
          moving=false
          if(current()!==route){remember(route);set(current())}
        }))
      }else{
        remember(route)
        set(current())
      }
    }
    // A scene edit also replaces ?nexus. Traversing entries whose queries differ
    // dispatches popstate even when the browser omits hashchange.
    window.addEventListener('popstate', change)
    window.addEventListener('hashchange', change)
    let cancelEntry:(()=>void)|undefined
    const id = requestAnimationFrame(() => {
      const section = route === 'home' && document.getElementById(location.hash.slice(1))
      if (section) section.scrollIntoView()
      else window.scrollTo({ top: scroll.get(route) ?? 0, behavior: 'instant' })
      cancelEntry=revealEntry(route)
    })
    return () => {
      cancelEntry?.()
      cancelAnimationFrame(id)
      window.removeEventListener('popstate', change)
      window.removeEventListener('hashchange', change)
    }
  }, [route])
  return {route, previous}
}
