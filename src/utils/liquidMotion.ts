import {Spring,type Movement} from './motion'
import {subscribeLight} from '../hooks/useInterfaceAudio'
import type {Liquid} from './liquid'

// Only the most visible reflective surfaces need a moving caustic.
const surfaces='.navbar,.button-primary,.liquid-preview,.feature-card,.creator-dock,.command-palette'
const targets='button,a[href],.v4 article,input,select,textarea,summary,.futuristic-toggle,.navbar,.liquid-preview,.creator-dock'
const clamp=(v:number)=>Math.max(0,Math.min(1,v))

export type MotionOptions=Pick<Liquid,'audio'|'mode'|'ripple'|'flow'|'speed'|'distortion'|'highlights'|'magnetic'|'trails'>
export function bindLiquid(root:HTMLElement,l:MotionOptions,balanced:boolean,interaction:number,reflection:number,motion:Movement,cursorEnabled:boolean){
 const cursor=cursorEnabled?root.querySelector<HTMLElement>('.custom-cursor'):null
 const ambient=motion.rich&&motion.background?root.querySelectorAll<HTMLElement>('.ambient'):[]
 const sx=new Spring(),sy=new Spring()
 const cx=new Spring(),cy=new Spring(),mx=new Spring(),my=new Spring()
 let goalX=.5,goalY=.5,px=0,py=0,dx=0,dy=0,prior=0,tracking=false,dirty=false
 let bounds:DOMRect|undefined
 const previews=new IntersectionObserver(entries=>{
  for(const entry of entries)entry.target.toggleAttribute('data-in-view',entry.isIntersecting)
 })
 const seen=new Set<Element>()
 const previewSelector='.fd-card,.nx-thumb,.feature-card,.motion-preview,.fd-section,.section-heading,.motion-mark'
 function observeCards(){
  for(const item of seen)if(!root.contains(item)){previews.unobserve(item);seen.delete(item)}
  for(const item of root.querySelectorAll(previewSelector)){
   if(!seen.has(item)){seen.add(item);previews.observe(item)}
  }
 }
 observeCards()
 const visible=new Set<HTMLElement>()
 const observed=new Set<HTMLElement>()
 const reactive=l.mode==='Reactive'
 const limit=balanced?2:4
 const strength=reactive?1.5:1
 let current:HTMLElement|null=null
 let pointer:PointerEvent|null=null
 let raf=0, timer=0, release=0, lastTrail=0, phase=0, last=0
 const flashes=new Map<HTMLElement,number>()
 const overlay=document.createElement('div')
 overlay.className='liquid-sparks'
 overlay.ariaHidden='true'
 root.append(overlay)
 function flash(x:number,y:number,rect?:DOMRect){
  if(!Element.prototype.animate || flashes.size>=(balanced?4:8))return
  const clip=document.createElement('div')
  const light=document.createElement('i')
  if(rect){
   Object.assign(clip.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'})
   x-=rect.left
   y-=rect.top
   light.className='liquid-wave'
  }
  Object.assign(light.style,{left:x+'px',top:y+'px'})
  clip.append(light)
  overlay.append(clip)
  const radius=rect?Math.min(22,Math.hypot(rect.width,rect.height)/8):.1
  const animation=light.animate([
   {opacity:rect?l.ripple:.42*interaction,transform:'translate(-50%,-50%) scale(1)'},
   {opacity:0,transform:'translate(-50%,-50%) scale('+radius+')'}
  ],{duration:(rect?460:245)/motion.speed,easing:'ease-out'})
  const remove=()=>{
   clearTimeout(flashes.get(clip))
   flashes.delete(clip)
   clip.remove()
  }
  // Animation completion events can be delayed on a busy compositor.
  flashes.set(clip,window.setTimeout(remove,(rect?510:290)/motion.speed))
  animation.onfinish=animation.oncancel=remove
 }
 function clear(){
  if(current){
   current.removeAttribute('data-lit')
   for(const k of ['--pointer-x','--pointer-y','--tilt-x','--tilt-y','--gl-x','--gl-y','--gl-dx','--gl-dy','--bend']) current.style.removeProperty(k)
  }
  current=null
  bounds=undefined
  pointer=null
  dx=dy=mx.value=my.value=mx.velocity=my.velocity=0
 }
 function paint(e:PointerEvent,now:number){
  const target=e.target instanceof Element?e.target.closest<HTMLElement>(targets):null
  if(current!==target)clear()
  if(!target||!target.isConnected||target.matches(':disabled')||!interaction)return
  const rect=bounds??(bounds=target.getBoundingClientRect())
  const x=clamp((e.clientX-rect.left)/Math.max(1,rect.width))
  const y=clamp((e.clientY-rect.top)/Math.max(1,rect.height))
  if(current!==target){sx.value=x;sy.value=y;sx.velocity=sy.velocity=0}
  goalX=x;goalY=y
  current=target
  target.dataset.lit=e.pointerType
  const st=target.style
  if(l.highlights){
   st.setProperty('--pointer-x',x*100+'%')
   st.setProperty('--pointer-y',y*100+'%')
  }
  if(e.pointerType==='mouse'){
   if(motion.tilt&&motion.rich){
    st.setProperty('--tilt-x',(0.5-y)*10*Math.min(1,motion.intensity*motion.tiltAmount)+'deg')
    st.setProperty('--tilt-y',(x-0.5)*10*Math.min(1,motion.intensity*motion.tiltAmount)+'deg')
   }
   if(l.magnetic&&!target.hasAttribute('data-fixed')){
    dx=(x-.5)*5*interaction*motion.magnetAmount
    dy=(y-.5)*5*interaction*motion.magnetAmount
   }
  }
  if(l.trails && now-lastTrail>(balanced?78:40)){
   lastTrail=now
   flash(e.clientX,e.clientY)
  }
 }
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(draw)}
 function draw(now:number){
  raf=0
  if(pointer){const event=pointer;pointer=null;paint(event,now)}
  const dt=prior?(now-prior)*.001:.016
  prior=now
  if(cursor&&tracking){
   const x=cx.step(px,dt,42),y=cy.step(py,dt,42)
   cursor.style.transform='translate3d('+(x-9)+'px,'+(y-9)+'px,0)'
   if(Math.abs(px-x)+Math.abs(py-y)>.2)schedule()
  }
  if(current&&l.highlights){
   const x=sx.step(goalX,dt,32*motion.speed),y=sy.step(goalY,dt,32*motion.speed)
   current.style.setProperty('--gl-x',(x*100).toFixed(1)+'%')
   current.style.setProperty('--gl-y',(y*100).toFixed(1)+'%')
   current.style.setProperty('--bend',((x-y)*interaction*l.distortion*strength*58).toFixed(2)+'deg')
   if(Math.abs(goalX-x)+Math.abs(goalY-y)>.002)schedule()
  }
  if(current&&l.magnetic){
   const x=mx.step(dx,dt,26*motion.speed),y=my.step(dy,dt,26*motion.speed)
   current.style.setProperty('--gl-dx',x.toFixed(2)+'px')
   current.style.setProperty('--gl-dy',y.toFixed(2)+'px')
   if(Math.abs(dx-x)+Math.abs(dy-y)>.02)schedule()
  }
  if(dirty){
   dirty=false
   ambient.forEach((el,i)=>{
    const depth=(i?1:-1)*motion.intensity*motion.backgroundRate
    el.style.translate=(((px/innerWidth)-.5)*26*depth)+'px '+(((py/innerHeight-.5)*18+(motion.scroll?Math.min(scrollY,900)*.035:0))*depth)+'px'
   })
  }
  if(!visible.size||!l.flow||!reflection||!l.speed)return
  const interval=balanced?66:40
  if(now-last>=interval-1){
   const dt=last?Math.min(120,now-last):0
   last=now
   phase+=dt*.00054*l.speed*(l.mode==='Cinematic'?.52:l.mode==='Aurora'?1.32:1)
   let i=0
   for(const el of visible){
    if(i++>=limit){if(el.hasAttribute('data-flux'))el.removeAttribute('data-flux');continue}
    const t=phase+i*1.7
    const amount=Math.sin(t)
    if(el.dataset.flux===undefined)el.dataset.flux=''
    el.style.setProperty('--drift', 'translate3d('+(amount*40*motion.liquidAmount).toFixed(2)+'%,0,0) scaleX('+(1+l.distortion*.19*Math.cos(t*2)).toFixed(3)+')')
    el.style.setProperty('--pulse',(.57+.39*Math.cos(t*1.72)).toFixed(3))
   }
  }
  if(!timer)timer=window.setTimeout(()=>{timer=0;schedule()},Math.max(1,interval-(now-last)-8))
 }
 function stopFlow(el:HTMLElement){
  visible.delete(el)
  el.removeAttribute('data-flux')
  el.style.removeProperty('--drift')
  el.style.removeProperty('--pulse')
 }
 const io=l.flow&&reflection&&typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{
  for(const item of entries){
   const el=item.target as HTMLElement
   if(item.isIntersecting && observed.has(el))visible.add(el)
   else stopFlow(el)
  }
  if(visible.size)schedule()
 }):null
 function refresh(){
  if(!io)return
  for(const el of observed)if(!root.contains(el)){
   io.unobserve(el)
   observed.delete(el)
   stopFlow(el)
  }
  for(const el of root.querySelectorAll<HTMLElement>(surfaces)){
   if(!observed.has(el)){io.observe(el);observed.add(el)}
  }
 }
 refresh()
 // Lazy routes and dialogs can mount after the appearance is activated.
 const changes=new MutationObserver(records=>{
  let cards=false,glass=false
  for(const record of records)for(const node of [...record.addedNodes,...record.removedNodes]){
   if(!(node instanceof Element)||record.target===overlay||node.closest('.liquid-sparks'))continue
   if(node.matches(previewSelector)||node.querySelector(previewSelector))cards=true
   if(io&&(node.matches(surfaces)||node.querySelector(surfaces)))glass=true
  }
  if(cards)observeCards()
  if(glass)refresh()
 })
 changes.observe(root,{childList:true,subtree:true})
 function move(e:PointerEvent){
  if(!e.isPrimary)return
  if(e.pointerType==='mouse'){
   px=e.clientX;py=e.clientY
   if(cursor){
    if(!tracking){cx.value=px;cy.value=py;cx.velocity=cy.velocity=0}
    tracking=true
    const node=e.target as Element
    const state=node.closest(':disabled')?'disabled':node.closest('[aria-busy=true]')?'loading':
     node.closest('input:not([type=range]),textarea')?'text':node.closest('canvas')?e.buttons?'drag':'grab':
     e.buttons?'press':node.closest('button,a,summary,select')?'hover':'idle'
    if(cursor.dataset.state!==state)cursor.dataset.state=state
    cursor.classList.add('cursor-visible')
   }
   dirty=true
  }else if(cursor){tracking=false;cursor.classList.remove('cursor-visible')}
  pointer=e
  schedule()
 }
 function leave(){tracking=false;cursor?.classList.remove('cursor-visible');clear()}
 function scroll(){
  if(current)clear()
  bounds=undefined
  if(motion.scroll&&ambient.length&&scrollY<innerHeight*2){dirty=true;schedule()}
 }
 function press(e:PointerEvent){
  if(!e.isPrimary||e.button!==0)return
  clearTimeout(release)
  move(e)
  if(!l.ripple||!(e.target instanceof Element))return
  const action=e.target.closest('button:not(:disabled),a[href],summary,.futuristic-toggle')
  if(action)flash(e.clientX,e.clientY,action.getBoundingClientRect())
 }
 function keyboardPress(e:KeyboardEvent){
  if(e.repeat||!l.ripple||!['Enter',' '].includes(e.key)||!(e.target instanceof Element))return
  const el=e.target.closest('button:not(:disabled),a,summary')
  if(!el)return
  const bounds=el.getBoundingClientRect()
  flash(bounds.left+bounds.width/2,bounds.top+bounds.height/2,bounds)
 }
 function end(e:PointerEvent){
  if(e.pointerType==='mouse')move(e)
  else release=window.setTimeout(clear,220)
 }
 const audio=(level:number)=>root.style.setProperty('--audio-light',level.toFixed(3))
 const unsubscribe=l.audio?subscribeLight(audio):undefined
 root.addEventListener('keydown',keyboardPress)
 root.addEventListener('pointermove',move,{passive:true})
 root.addEventListener('pointerdown',press,{passive:true})
 root.addEventListener('pointerleave',leave)
 window.addEventListener('scroll',scroll,{passive:true,capture:true})
 window.addEventListener('resize',scroll)
 root.addEventListener('pointercancel',clear)
 root.addEventListener('pointerup',end)
 return ()=>{
  root.removeEventListener('keydown',keyboardPress)
  root.removeEventListener('pointermove',move)
  root.removeEventListener('pointerdown',press)
  root.removeEventListener('pointerleave',leave)
  window.removeEventListener('scroll',scroll,true)
  window.removeEventListener('resize',scroll)
  leave()
  previews.disconnect()
  seen.forEach(node=>node.removeAttribute('data-in-view'))
  ambient.forEach(el=>el.style.removeProperty('translate'))
  root.removeEventListener('pointercancel',clear)
  root.removeEventListener('pointerup',end)
  clear()
  clearTimeout(release)
  clearTimeout(timer)
  cancelAnimationFrame(raf)
  changes.disconnect()
  io?.disconnect()
  observed.forEach(stopFlow)
  unsubscribe?.()
  root.style.removeProperty('--audio-light')
  flashes.forEach(timeout=>clearTimeout(timeout))
  flashes.clear()
  overlay.remove()
 }
}
