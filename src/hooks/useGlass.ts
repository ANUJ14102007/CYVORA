import {useEffect, useMemo, useSyncExternalStore, type CSSProperties} from 'react'
import type {Workspace} from './useWorkspace'

import type {SceneSettings,ThemeDefinition} from '../types'
import {motionDefaults,resolveMotion,timing} from '../utils/motion'
import {bindLiquid} from '../utils/liquidMotion'
import {liquidDefaults,resolveColors} from '../utils/liquid'
export {appearances} from '../utils/liquid'
export const defaults={
 finish:'Frosted Glass',glassIntensity:1,motion:motionDefaults,liquid:liquidDefaults, appearance:'Original', thickness:2, reflection:.13, edge:.26, blur:16, brightness:1, tint:'#76bbff',
 interaction:.65, cursor:true, background:true, timing:1, glass:.9
}
const motion=matchMedia('(prefers-reduced-motion: reduce)')
function subscribe(fn:()=>void){
 motion.addEventListener('change',fn)
 return ()=>motion.removeEventListener('change',fn)
}
export function useSystemMotion(){return useSyncExternalStore(subscribe,()=>motion.matches)}
export function useGlass(w:Workspace,visible:boolean,scene:SceneSettings,theme:ThemeDefinition,reduced:boolean,trim:number){
 const p=w.profile
 const mode=p.appearance
 const movement=useMemo(()=>resolveMotion(p.motion,w.preferences.mode,reduced||w.reduced||w.paused,trim),[trim,w.paused,p.motion,w.preferences.mode,reduced,w.reduced])
 const cheap=['Performance','Battery Saver'].includes(w.preferences.mode)
 const optical=mode==='Liquid Glass'||mode==='Liquid Crystal'
 const liquid=optical?p.liquid:null
 const balanced=w.preferences.mode==='Balanced'
 const enabled=visible&&movement.enabled&&!w.preferences.highContrast
 const {audio,mode:effect,ripple,flow,speed,distortion,highlights,magnetic,trails}=p.liquid
 const colors=useMemo(()=>liquid?resolveColors(liquid,scene,theme):null,[liquid,scene,theme])
 useEffect(()=>{
  if(!enabled)return
  const root=document.querySelector<HTMLElement>('main.app-shell')
  if(!root)return
  const glass=optical
  const rich=movement.rich&&mode!=='Minimal'&&(!glass||effect!=='Static Glass')
  return bindLiquid(root,{
   audio:glass&&audio,mode:effect,ripple:movement.ripples&&(!glass||effect!=='Static Glass')?Math.min(1,(glass?ripple:.22)*movement.rippleAmount):0,
   flow:trim<2&&glass&&rich&&flow&&movement.reflections,speed:speed*movement.speed*movement.reflectionRate*(p.finish==='Aurora Glass'?.62:1),
   distortion:distortion*movement.liquidAmount,highlights:movement.reflections&&(!glass||(rich&&highlights)),
   magnetic:rich&&movement.magnetic&&(!glass||magnetic),trails:trim<3&&rich&&p.cursor&&glass&&trails
  },balanced,p.interaction*movement.intensity,p.reflection,movement,p.cursor)
 },[p.finish,trim,enabled,mode,optical,movement,audio,effect,ripple,flow,speed,distortion,highlights,magnetic,trails,balanced,p.interaction,p.reflection,p.cursor,w.route])
 const dynamic=enabled&&movement.rich&&mode!=='Minimal'&&liquid?.mode!=='Static Glass'
 const styles={
  ...(colors&&liquid?{
   '--lc-a':colors.primary,'--lc-b':colors.secondary,'--lc-c':colors.accent,
   '--lc-angle':liquid.angle+'deg','--lc-glow':liquid.glow,'--lc-iris':liquid.iris,
   '--lc-warp':liquid.distortion,'--lc-input':dynamic&&movement.reflections&&liquid.highlights?p.interaction:0,
  }:{}),
  '--hover-level':movement.intensity*movement.hoverAmount,'--motion-intensity':movement.intensity,'--motion-speed':movement.speed,
  '--motion-card':timing.card/movement.speed+'ms','--motion-press':timing.button/movement.speed+'ms',
  '--motion-menu':timing.dropdown/movement.speed+'ms','--motion-nav':timing.navigation/movement.speed+'ms',
  '--motion-control':timing.control/movement.speed+'ms','--motion-page':timing.page/movement.speed+'ms',
  '--gl-edge':p.edge,'--gl-light':p.reflection*(cheap?.4:1)*(optical?p.glassIntensity:1),'--gl-thickness':p.thickness+'px',
  '--gl-blur':(cheap?0:optical&&p.finish==='Clear Glass'?Math.min(6,p.blur):p.blur)+'px','--gl-tint':p.tint,'--gl-luma':p.brightness,
  '--gl-rate':p.timing,'--gl-speed':(180/p.timing)+'ms'
 } as CSSProperties
 useEffect(()=>{
  if(!visible||!movement.scroll||!movement.rich)return
  const root=document.querySelector('main')
  const scroll=()=>root?.classList.toggle('compact-glass',scrollY>90)
  scroll()
  window.addEventListener('scroll',scroll,{passive:true})
  return ()=>{root?.classList.remove('compact-glass');window.removeEventListener('scroll',scroll)}
 },[visible,movement.scroll,movement.rich])
 return {styles,movement,reduced,finish:optical?p.finish:undefined,effect:liquid?.mode,magnetic:liquid?enabled&&liquid.magnetic&&p.interaction>0:undefined,mode:mode.toLowerCase().replace(' ','-'),dynamic}
}
