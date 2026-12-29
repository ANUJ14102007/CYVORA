import AtlasLearning from './AtlasLearning'
import {useState,useEffect,useMemo,useRef} from 'react'
import {atlas,type Country} from '../utils/atlas'
import {useSecurityFeed} from '../hooks/useSecurityFeed'
import type {Observation} from '../utils/securityWindow'

import AtlasDesk from './AtlasDesk'
import Assistant from './AtlasAssistant'
import {localList,remember} from '../utils/hubHistory'
import './atlas.css'

function LocalTimeline({motion,onTime}:{motion:boolean;onTime:(t?:number)=>void}){
  const {state,sample,latency,retry}=useSecurityFeed()
  const [speed,pace]=useState(1)
  const [history,freeze]=useState<Observation[]>()
  const [index,seek]=useState(0)
  const [playing,play]=useState(false)
  const item=history?history[index]:sample?.events.at(-1)
  const running=history&&index<history.length-1&&motion&&playing
  useEffect(()=>{
    if(!running)return
    const t=setInterval(()=>{if(!document.hidden)seek(i=>Math.min(i+1,history.length-1))},1300/speed)
    return ()=>clearInterval(t)
  },[running,speed,history])
  useEffect(()=>{onTime(history&&item?Date.parse(item.observedAt):undefined)},[history,item,onTime])
  const events=history?.slice(0,index+1)??sample?.events??[]
  const probes=events.filter(e=>e.service==='health')
  const ok=probes.filter(e=>e.httpStatus===200).length
  const failed=events.filter(e=>e.httpStatus>=400).length
  const minutes=new Map<string,number>()
  for(const e of events){
    const m=e.observedAt.slice(0,16)
    minutes.set(m,(minutes.get(m)??0)+1)
  }
  const summary=events.length+' local HTTP responses, '+failed+' HTTP errors. '+ok+' of '+probes.length+' health probes returned 200. No incident classification.'
  return <article><h3>Local API · {history?'Historical':state}</h3>
    <p>Local requests have no geographic attribution.</p>
    <p>Connection · {state} · {sample?'Latest sample '+new Date(sample.observedAt).toLocaleString():'Awaiting measurements'}</p>
    <small>Last measured API round trip · {latency===undefined?'Unavailable':latency.toFixed(1)+' ms'}</small>
    <button onClick={retry}>Reconnect telemetry</button>
    {item&&<p>{!history&&state!=='Live'?'Last known · ':''}{new Date(item.observedAt).toLocaleString()} · {item.service} · HTTP {item.httpStatus} · {item.durationMs} ms</p>}
    {events.length>0&&<>
      <p>{summary} Error rate · {(100*failed/events.length).toFixed(1)}% of displayed responses.</p>
      <small>Health success in this sample · {probes.length?Math.round(100*ok/probes.length)+'%':'Unavailable'} · Excludes connection failures</small>
      <details><summary>Request frequency · UTC</summary>
      {[...minutes].reverse().map(([m,n])=><div key={m}>{m.replace('T',' ')} · {n}<progress value={n} max={Math.max(...minutes.values())}/></div>)}</details>
      <p>{failed?'Review HTTP errors in Command. A failed request alone does not prove an incident.':'No HTTP errors in the displayed sample.'}</p>
    </>}
    {history?<>{motion&&<label>Event speed<select value={speed} onChange={e=>pace(+e.target.value)}>{[.5,1,2,4].map(n=><option key={n} value={n}>{n}×</option>)}</select></label>}
    <input type="range" aria-label="Historical request" min={0} max={history.length-1} value={index} onChange={e=>{play(false);seek(+e.target.value)}}/>
    <div className="cy-row">{motion&&history.length>1&&<button onClick={()=>{if(index===history.length-1)seek(0);play(!running)}}>{running?'Pause':'Play'}</button>}
    <button onClick={()=>freeze(undefined)}>Exit playback</button></div></>:<button disabled={!sample?.events.length} onClick={()=>{freeze(sample?.events);seek(0);play(motion)}}>Replay history</button>}
    {history&&item&&<Assistant key={index} evidence={summary+' Last event '+item.observedAt+' HTTP '+item.httpStatus} title="Historical API timeline"/>}
  </article>
}

export default function CyberGlobe({motion,rich}:{motion:boolean;rich:boolean}){
  const [mode,switchMode]=useState('Advisories')
  const [stamp,time]=useState<number>()
  const [grid,lines]=useState(()=>!localList('cyvora.atlas.layers').includes('no-grid'))
  const [flat,fallback]=useState(false)
  const [attempt,retry]=useState(0)
  const canvas=useRef<HTMLCanvasElement>(null)
  const engine=useRef<ReturnType<typeof atlas>|null>(null)
  const [countries,load]=useState<Country[]>([])
  const [table,show]=useState(false)
  const [countryQuery,findCountry]=useState('')
  const [region,filter]=useState('')
  const [selected,pick]=useState<Country>()
  const [origin,link]=useState<Country>()
  const [zoom,scale]=useState(1)
  const [spin,rotate]=useState(true)
  const [night,shade]=useState(()=>!localList('cyvora.atlas.layers').includes('no-sun'))
  const [error,warn]=useState('')
  const [full,expand]=useState(false)
  useEffect(()=>{
    const ac=new AbortController()
    fetch('/earth-110m.json',{signal:ac.signal}).then(r=>r.json()).then((data:Country[])=>load(data.sort((a,b)=>a.name.localeCompare(b.name)))).catch(()=>{if(!ac.signal.aborted)warn('Map unavailable. Check the local boundary asset.')})
    const change=()=>expand(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange',change)
    return ()=>{ac.abort();document.removeEventListener('fullscreenchange',change)}
  },[attempt])
  useEffect(()=>{remember('cyvora.atlas.layers',[grid?'grid':'no-grid',night?'sun':'no-sun'])},[grid,night])
  useEffect(()=>{
    if(!countries.length||!canvas.current)return
    let view:ReturnType<typeof atlas>
    try{
      view=atlas(canvas.current,countries,rich,c=>{pick(c);filter('');findCountry('');rotate(false)},()=>fallback(true),n=>scale(Math.round(n*10)/10),flat)
    }catch{
      const retryFrame=requestAnimationFrame(()=>{
        if(!flat)fallback(true)
        else warn('Rendering unavailable. Use the country table below.')
      })
      return ()=>cancelAnimationFrame(retryFrame)
    }
    engine.current=view
    return ()=>{view.dispose();engine.current=null}
  },[countries,rich,flat])
  useEffect(()=>engine.current?.update(selected,motion,spin,zoom,night,mode==='Simulation'?origin:undefined,grid,stamp),[selected,motion,spin,zoom,night,origin,countries,rich,flat,grid,stamp,mode])
  const options=useMemo(()=>countries.filter(c=>(!region||region===c.region)&&c.name.toLowerCase().includes(countryQuery.trim().toLowerCase())),[countries,region,countryQuery])
  const menu=useMemo(()=>options.map(c=><option key={c.name}>{c.name}</option>),[options])
  return <div className="cy-grid atlas">
    <nav className="cy-row" aria-label="Atlas modes">{['Advisories','Local telemetry','History','Simulation','Awareness'].map(m=>
      <button key={m} aria-pressed={m===mode} onClick={()=>{switchMode(m);time(undefined)}}>{m}</button>)}</nav>
    <section className="at-map"><div className="soc-line"><strong>CYVORA Atlas</strong><small>{mode==='Simulation'?'SIMULATION · Illustrative route':'GEOGRAPHY · No event locations'}</small></div>
    <canvas key={String(flat)} className="cy-map" ref={canvas} aria-label="Rotating Earth. Drag to orbit or use the country selector below."/>
    <p role="status">{error||(!countries.length?'Loading boundaries…':flat?'2D fallback · Drag to rotate. Select land to focus.':'Drag to rotate. Select land to focus.')}</p>
    <div className="cy-row">
    <button onClick={()=>{engine.current?.reset();pick(undefined);link(undefined);filter('');findCountry('');scale(1);rotate(false);shade(true);lines(true)}}>Reset view</button>
    <button aria-pressed={grid} onClick={()=>lines(!grid)}>Grid</button>
    {flat&&<button onClick={()=>fallback(false)}>Retry 3D</button>}
    {error&&<button onClick={()=>{warn('');retry(n=>n+1)}}>Retry map</button>}
    {motion&&<button onClick={()=>rotate(!spin)}>{spin?'Stop rotation':'Rotate'}</button>}
    <button aria-pressed={night} onClick={()=>shade(!night)}>Day / night</button>
    {document.fullscreenEnabled&&<button onClick={e=>{
      const panel=e.currentTarget.closest<HTMLElement>('.cy-grid')!
      void (full?document.exitFullscreen():panel.requestFullscreen()).catch(()=>warn('Fullscreen unavailable.'))
    }}>{full?'Exit fullscreen':'Fullscreen'}</button>}</div>
    <label>Zoom · {zoom}×<input type="range" min="1" max="4" step=".1" value={zoom} onChange={e=>scale(+e.target.value)}/></label>
    <small>{stamp?'Historical sunlight · '+new Date(stamp).toLocaleString():'Current sunlight'} · Approximate when enabled</small>
    <details onToggle={e=>show(e.currentTarget.open)}><summary>Map legend &amp; country table</summary>
      <p>Teal land · Emerald selection · Amber simulated route. Geography never filters advisories or identifies threats.</p>
      <table><thead><tr><th>Location</th><th>Region</th></tr></thead><tbody>{table&&options.map(c=><tr key={c.name}><td><button onClick={()=>{pick(c);rotate(false)}}>{c.name}</button></td><td>{c.region}</td></tr>)}</tbody></table>
    </details>
    <small>Geography · Approximate solar lighting</small><h2>{selected?.name||'Explore Earth'}</h2>
    <label>Search country<input type="search" maxLength={70} value={countryQuery} onChange={e=>{findCountry(e.target.value);pick(undefined)}}/></label>
    {countryQuery&&<small role="status">{options.length} matching locations</small>}
    <label>Region<select value={region} onChange={e=>{filter(e.target.value);pick(undefined)}}>
    <option value="">All regions</option>{Array.from(new Set(countries.map(c=>c.region))).sort().map(r=><option key={r}>{r}</option>)}</select></label>
    <label>Country or territory<select value={selected?.name||''} onChange={e=>{pick(options.find(c=>c.name===e.target.value));rotate(false)}}>
    <option value="">Choose a location</option>{menu}</select></label>
    {selected&&<p>{selected.area} · {selected.region}<br/>Map label · {selected.lat.toFixed(2)}°, {selected.lon.toFixed(2)}°</p>}
    {mode==='Simulation'&&<><button disabled={!origin&&!selected} onClick={()=>link(origin?undefined:selected)}>{origin?'Clear connection':'Set route origin'}</button>
    {origin&&<p>Simulation · {origin.name} → {selected&&selected!==origin?selected.name:'Choose another location'}. Illustrative path only.</p>}</>}
    <p><a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth</a> · 1:110m generalized boundaries. Small territories may be absent.</p>
    </section>
    <section>
    {mode==='Local telemetry'?<LocalTimeline motion={motion} onTime={time}/>:
      mode==='Simulation'?<><small>SIMULATION · Fictional exercise</small><h2>Compare two locations</h2>
      <p>Select a country, set the route origin and select another country. This connection illustrates geography only. Neither endpoint represents an attacker.</p>
      <AtlasLearning simulation replay={()=>{engine.current?.reset();pick(undefined);link(undefined);filter('');findCountry('');scale(1);rotate(false)}}/>
      <details><summary>Can an advisory identify an attack origin?</summary><p>No. A public listing alone provides no location evidence. Leave the observation unmapped.</p></details></>:
      <AtlasDesk key={mode} mode={mode} onTime={time} motion={motion}/>}
    </section></div>
}
