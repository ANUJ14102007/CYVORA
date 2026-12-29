import {useState} from 'react'
import type {Workspace} from '../hooks/useWorkspace'
import {FuturisticRange,FuturisticToggle} from '../components/FuturisticControls'
import {colorKeys, effects, liquidDefaults, palettes, ranges, switches, type Effect, type Liquid, type Palette} from '../utils/liquid'
import {defaults} from '../hooks/useGlass'

function randomColors():Palette {
 const base=Math.random()*360
 function hsl(h:number,s:number,l:number) {
  const channel=(n:number)=>{
   const k=(n+h/30)%12
   const c=l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1))
   return Math.round(255*c).toString(16).padStart(2,'0')
  }
  return '#'+channel(0)+channel(8)+channel(4)
 }
 return {primary:hsl(base,.79,.54),secondary:hsl(base+326,.8,.7),accent:hsl(base+40+Math.random()*32,.76,.65)}
}

export default function LiquidColors({w}:{w:Workspace}){
 const {profile:p,personal,notify}=w
 const l=p.liquid
 const [name,setName]=useState('')
 const update=(patch:Partial<Liquid>)=>personal({liquid:{...l,...patch}})
 const choices=[...palettes,...p.swatches]
 const selected=choices.findIndex(item=>colorKeys.every(k=>item[k]===l[k]))
 const custom=selected>=palettes.length
 const reduced=w.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches
 const limited=['Battery Saver','Performance'].includes(w.preferences.mode)
 function save(){
  const title=name.trim()
  if(!title || choices.some(item=>item.name.toLowerCase()===title.toLowerCase()))return notify('Choose a unique palette name')
  if(p.swatches.length>=16)return notify('Remove a saved palette to make room')
  if(selected>=0)return notify('These colors already have a palette')
  const {primary,secondary,accent}=l
  personal({swatches:[...p.swatches,{name:title,primary,secondary,accent}]})
  setName('')
  notify('Palette saved on this device')
 }
 return <section data-entry="liquid" className="liquid-editor" aria-label="Liquid colors">
  <div className="liquid-preview">
    <div><small>Live preview</small><strong>{choices[selected]?.name??'Custom colors'}</strong></div>
    <span aria-hidden="true"><i/><i/><i/></span>
  </div>
  <div className="liquid-pair">
   <label data-entry="palette">Palette<select value={selected} onChange={e=>{
    const {primary,secondary,accent}=choices[+e.target.value]
    update({primary,secondary,accent})
   }}>
    <option disabled value={-1}>Custom colors</option>
    {choices.map(({name},i)=><option key={i} value={i}>{name}</option>)}
   </select></label>
   <label>Effect mode<select value={l.mode} onChange={e=>update({mode:e.target.value as Effect})}>
    {effects.map(mode=><option key={mode}>{mode}</option>)}
   </select></label>
  </div>
  <div className="liquid-pickers">{colorKeys.map(k=>
   <label key={k}>{k}<input type="color" aria-label={k+' color'} value={l[k]} onChange={e=>update({[k]:e.target.value})}/><small>{l[k]}</small></label>
  )}</div>
  <div className="row">
   <button onClick={()=>update(randomColors())}>Randomize palette</button>
   <button onClick={()=>personal({liquid:liquidDefaults,reflection:defaults.reflection,glass:defaults.glass,interaction:defaults.interaction,edge:defaults.edge,tint:defaults.tint,brightness:defaults.brightness,blur:defaults.blur,thickness:defaults.thickness,finish:defaults.finish,glassIntensity:defaults.glassIntensity,timing:defaults.timing})}>Reset liquid glass</button>
  </div>
  <div className="row liquid-save">
   <input aria-label="Palette name" placeholder="Palette name" value={name} maxLength={32} onChange={e=>setName(e.target.value)}/>
   <button disabled={!name.trim()||selected>=0} onClick={save}>Save palette</button>
   {custom&&<button onClick={()=>{
    if(confirm('Remove '+choices[selected].name+' from saved palettes?')) personal({swatches:p.swatches.filter((_,i)=>i!==selected-palettes.length)})
   }}>Remove palette</button>}
  </div>
  <div data-entry="sync"><FuturisticToggle label="Sync with scene" description="Blend these colors with your theme, object and lighting." checked={l.sync} onChange={sync=>update({sync})}/></div>
  {(limited||reduced||l.mode==='Static Glass'||w.preferences.highContrast)&&<p role="status">Motion is paused by {reduced?'reduced motion':limited?w.preferences.mode:w.preferences.highContrast?'high contrast':'Static Glass'}. Your effects stay saved.</p>}
  <details data-entry="light"><summary>Light and movement</summary>
   {ranges.map(([key,label,min,max,step,suffix])=>
    <div key={key} className="optical-control"><FuturisticRange label={label} value={l[key]} min={min} max={max} step={step} suffix={suffix} onChange={value=>update({[key]:value})}/><button type="button" aria-label={"Reset "+label} disabled={l[key]===liquidDefaults[key]} onClick={()=>update({[key]:liquidDefaults[key]})}>↺</button></div>)}
   <FuturisticRange label="Transparency" min={0} max={40} step={1} suffix="%" value={Math.round((1-p.glass)*100)} onChange={v=>personal({glass:1-v/100})}/>
   {switches.slice(1).map(([key,label])=>
    <FuturisticToggle key={key} label={label} checked={l[key]} onChange={v=>update({[key]:v})}/>)}
   {l.audio&&<button aria-pressed={w.ambientOn} onClick={w.ambient}>{w.ambientOn?'Stop ambient sound':'Start ambient sound'}</button>}
   <small>Set ripple, glow or iridescence to zero to turn it off. Audio lighting follows ambient sound.</small>
  </details>
 </section>
}
