import type {Route} from './routes'

export type Panel = 'library'|'interaction'|'map'|'compare'|'object-search'|'tour'|'paths'|'gestures'|'environment'|
 'prompt'|'examples'|'suggestions'|'history'|'material'|'transform'|'depth'|'movement'|'motion'|
 'render'|'colors'|'presets'|'camera'|'keys'|'key-properties'|'timeline'|'speed'|'record'|
 'projects'|'import'|'manage'|'opened'|'personal-export'|'favorites'|'appearance'|'layout'|
 'sound'|'accessibility'|'privacy'|'liquid'|'light'|'benchmark'|'graphics'|'themes'|'theme-editor'|
 'snapshot'|'transfer'|'object-picker'|'tools'|'environment-picker'|'before'|
 'steps'|'zoom'|'speak'|'suggest-material'|'suggest-world'|'suggest-light'|'suggest-color'|'suggest-animation'|'variation'|
 'share'|'export-config'|'import-config'|'reset-config'|'auto-quality'|'interpolation'|'save-timeline'|'load-timeline'|'move-key'|
 'export-project'|'duplicate-project'|'rename-project'|'reactive'|'tint'|'palette'|'sync'|'report'|'resolution'

export interface PageEntry {
 page:Route
 panel?:Panel
 filter?:'Favorites'|'Recent'
}
let pending:PageEntry|undefined
export function initialFilter(page:Route):string{
 return pending?.page===page ? pending.filter??'All' : 'All'
}
export function openEntry(entry:PageEntry){
 pending=entry
 if(location.hash==='#/'+entry.page){
  window.dispatchEvent(new CustomEvent('nexus:entry',{detail:entry}))
  requestAnimationFrame(()=>{if(pending===entry)revealEntry(entry.page)})
  return
 }
 location.hash='/'+entry.page
}

// Preserve the public hash routes. Wait for the destination's lazy component, including
// nested inspectors, before scrolling. A later navigation cancels the one-shot request.
export function revealEntry(page:Route){
 const entry=pending
 if(!entry||entry.page!==page){pending=undefined;return}
 const observer=new MutationObserver(reveal)
 const timeout=window.setTimeout(stop,30000)
 function stop(){
  observer.disconnect()
  window.clearTimeout(timeout)
  if(pending===entry)pending=undefined
 }
 function reveal(){
  if(pending!==entry)return stop()
  const el=entry?.panel==='library'?document.querySelector<HTMLElement>('.library'):entry?.panel?document.querySelector<HTMLElement>('.hero-section [data-entry="'+entry.panel+'"]'):document.querySelector<HTMLElement>('.hero-section')
  if(!el)return
  stop()
  for(let p:HTMLElement|null=el;p;p=p.parentElement)if(p instanceof HTMLDetailsElement)p.open=true
  if(!entry?.panel){window.scrollTo({top:0,behavior:'instant'});return}
  const field=entry.panel==='auto-quality'?document.getElementById('automatic-quality'):
   el.matches('label, .library')?el.querySelector<HTMLElement>('input,select,textarea'):null
  const focus=field??(el.matches(':disabled')?el.parentElement:el)??el
  if(!focus.matches('button,input,textarea,select,[tabindex]'))focus.tabIndex=-1
  focus.focus({preventScroll:true})
  el.scrollIntoView({block:el.offsetHeight>innerHeight*.65?'start':'center',behavior:'instant'})
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.querySelector('.reduce-motion'))
   el.animate?.([{outline:'1px solid var(--theme-secondary)'},{outline:'1px solid transparent'}],{duration:1100})
 }
 observer.observe(entry.panel==='library'?document.body:document.querySelector('.hero-section')??document.body,{childList:true,subtree:true})
 reveal()
 return stop
}
