import type {PaletteCommand} from '../components/CommandPalette'
import type {Workspace} from '../hooks/useWorkspace'
import type {Destination,Feature} from './features'
import {finishDefaults} from './finish'
import {commandsFor} from './commands'
import {openEntry} from './entry'
import {supportsSurface} from './catalog'
import {worldPreset} from './worlds'
import type {Route} from './routes'

export interface LaunchOptions {
 w:Workspace
 commands:PaletteCommand[]
 showCommands:()=>void
 webgl:boolean
}
export type ObjectAction='explore'|'studio'|'laboratory'|'fullscreen'
export function launch(item:Feature,{w,commands,showCommands}:LaunchOptions,action?:ObjectAction){
 const target:Destination=item.target
 if('security' in target){
  location.hash='/security/'+target.security
  return
 }
 const top=()=>window.scrollTo({top:0,behavior:'instant'})
 const run=(id:string)=>{
  const command=commandsFor(w,commands).find(c=>c.id===id)
  if(command)command.run()
  else w.notify('This action is unavailable in this browser.')
 }
 if('page' in target){
  if(target.panel==='material'&&!supportsSurface(w.settings.object)){
   w.notify('Choose a surface object such as Crystal Cube to edit its material.')
   return openEntry({page:'laboratory',panel:'object-picker'})
  }
  return openEntry(target)
 }
 if('theme' in target)return run(target.theme.id)
 if('command' in target){
  if(['fullscreen','camera','object','particles','randomize'].includes(target.command))top()
  return run(target.command)
 }
 if('object' in target){
  w.patch(item.finish?{object:target.object,material:item.finish,...finishDefaults(item.finish)}:{object:target.object})
  if(action==='fullscreen'&&!document.fullscreenElement)run('fullscreen')
  const page:Route=action==='fullscreen'?'experience':action??'explore'
  return openEntry({page})
 }
 if('simulation' in target){
  w.patch({object:target.simulation})
  return openEntry({page:'laboratory'})
 }
 if('world' in target){
  w.patch(worldPreset(target.world))
  if(action==='laboratory')return openEntry({page:'laboratory',panel:'environment-picker'})
  return openEntry({page:action==='studio'?'studio':'explore'})
 }
 if('liquid' in target){
  w.personal({appearance:'Liquid Glass'})
  return openEntry({page:'settings',panel:target.liquid})
 }
 if('preset' in target){
  try{sessionStorage.setItem('nexus.preset',target.preset)}
  catch{w.notify('Choose the preset in Animation Studio.')}
  return openEntry({page:'animation',panel:'presets'})
 }
 switch(target.action){
  case 'commands':return showCommands()
  case 'guide':return run('help')
  case 'top':return top()
  case 'monitor':
   top()
   if(matchMedia('(max-width:900px)').matches)return openEntry({page:'performance'})
   return run('monitor')
  case 'radial':{
   const trigger=document.querySelector<HTMLButtonElement>('.radial-trigger')
   if(trigger?.getAttribute('aria-expanded')!=='true')trigger?.click()
   trigger?.focus({preventScroll:true})
   return
  }
  case 'library':{
   const library=document.querySelector<HTMLDetailsElement>('.library')
   if(!library)return openEntry({page:'home',panel:'library'})
   if(library){
    library.open=true
    library.querySelector('input')?.focus({preventScroll:true})
    library.scrollIntoView({block:'center',behavior:'instant'})
   }
   return
  }
  case 'tour':return w.reduced?w.notify('Turn off reduced motion to run a tour.'):w.startTour()
 }
}
