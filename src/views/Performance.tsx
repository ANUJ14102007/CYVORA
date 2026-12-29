import {reportBrand} from '../utils/branding'
import {useEffect,useRef,useState} from 'react'
import {PerformanceMonitor} from '../components/PerformanceMonitor'
import {GRAPHICS_MODES,type GraphicsMode} from '../types'
import {download,type Workspace} from '../hooks/useWorkspace'
import {sceneObjectLabel} from '../utils/preferences'
import {listen,missed,summarize} from '../utils/telemetry'

function run(){
 return {warmup:0,start:0,elapsed:0,intervals:[] as number[],cpu:0,gpu:0,queries:0,spikes:0,misses:0,
  late:0,segments:[] as {mode:GraphicsMode;object:string;target:number;width:number;height:number;triangles:number;calls:number;frames:number;elapsed:number;late:number}[]}
}
function report(b:ReturnType<typeof run>){
 const stats=summarize(b.intervals)
 if(!stats)return null
 const segments=b.segments.slice()
 const last=segments.at(-1)
 const recommendation=last&&last.elapsed>=5000?GRAPHICS_MODES[Math.max(0,GRAPHICS_MODES.indexOf(last.mode)-(last.late>last.frames*.15?1:0))]:null
 return {...reportBrand('Pulse'),...stats,elapsedMs:b.elapsed,warmupMs:b.warmup,spikes:b.spikes,estimatedMissed:b.misses,
  withinBudgetPercent:100*(1-b.late/stats.frames),cpuSubmissionMs:b.cpu/stats.frames,
  gpuMs:b.queries?b.gpu/b.queries:null,gpuSamples:b.queries,recommendation,segments}
}
function csv(result:NonNullable<ReturnType<typeof report>>){
 const {segments,...summary}=result
 const rows=segments.map(segment=>({...summary,...segment,frames:summary.frames,segmentFrames:segment.frames}))
 const lines=[Object.keys(rows[0]),...rows.map(row=>Object.values(row))]
 const url=URL.createObjectURL(new Blob([lines.map(row=>row.join(',')).join('\r\n')],{type:'text/csv'}))
 const a=document.createElement('a');a.href=url;a.download='cyvora-benchmark.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)
}
export default function Performance({w}:{w:Workspace}){
 const [running,setRunning]=useState(false),[seconds,duration]=useState(30)
 const [result,save]=useState<ReturnType<typeof report>>(null)
 const [progress,update]=useState(0)
 const test=useRef(run())
 const mode=w.preferences.mode,object=w.settings.object
 useEffect(()=>{
  if(!running||!w.active)return
  const b=test.current
  let previous=performance.now()
  const from=previous
  return listen(({ms,at,cpu,gpu,target,width,height,triangles,calls})=>{
   if(at-ms<from||document.hidden)return
   if(b.warmup<3000){b.warmup+=ms;return}
   if(!b.start)b.start=at
   b.elapsed+=ms;b.intervals.push(ms);b.cpu+=cpu
   if(gpu&&gpu.at>=b.start){b.gpu+=gpu.ms;b.queries++}
   b.misses+=missed(ms,target)
   if(ms>2000/target)b.spikes++
   // A return to a prior resolution or profile starts a new stability window.
   let s=b.segments.at(-1)
   if(!s||s.mode!==mode||s.object!==object||s.width!==width||s.height!==height||s.target!==target){
    s={mode,object,target,width,height,triangles,calls,frames:0,elapsed:0,late:0}
    b.segments.push(s)
   }
   s.frames++;s.elapsed+=ms
   if(ms>1100/target){b.late++;s.late++}
   if(b.elapsed>=seconds*1000||b.intervals.length>=65536){
    update(b.elapsed);save(report(b));setRunning(false)
   }else if(at-previous>=500){update(b.elapsed);previous=at}
  })
 },[running,w.active,seconds,mode,object])
 function reset(){test.current=run();save(null);update(0);setRunning(false)}
 return <section className="v4">
  <a href="#/security" className="cy-back">← Cybersecurity Hub</a>
  <small>{sceneObjectLabel(object)} / {mode}</small><h1>Performance</h1>
  <PerformanceMonitor inline open active={w.active} mode={mode} onToggle={()=>{}}/>
  <h2 data-entry="benchmark">Benchmark</h2>
  <label>Active test time<select disabled={running} value={seconds} onChange={e=>duration(+e.target.value)}>
   {[15,30,60,120].map((t,i)=><option key={t} value={t}>{t}s · {['Quick','Standard','Advanced','Stability'][i]}</option>)}
  </select></label>
  <div className="row"><button disabled={!running&&!w.active} onClick={()=>{
   if(running){save(report(test.current));setRunning(false)}else{reset();setRunning(true)}
  }}>{running?'Stop':'Start'} benchmark</button>
  <button onClick={reset}>Reset measurements</button>
  <button data-entry="report" disabled={!result} onClick={()=>result&&download(result,'cyvora-benchmark.json')}>Export JSON</button>
  <button disabled={!result} onClick={()=>result&&csv(result)}>Export CSV</button></div>
  <p role="status">{running?(!w.active?'Suspended':progress?(progress/1000).toFixed(1)+' s measured':'Warming up…'):'Stopped'} · Excludes 3 seconds of warm-up and suspended time.</p>
  {result&&<article><h3>{result.averageFps.toFixed(1)} FPS average · {(result.elapsedMs/1000).toFixed(1)} s</h3>
   <p>Range {result.minimumFps.toFixed(1)}–{result.maximumFps.toFixed(1)} FPS · 1% low {result.lowFps.toFixed(1)} FPS</p>
   <p>P95 {result.frameTimeP95Ms.toFixed(2)} ms · P99 {result.p99.toFixed(2)} ms · GPU {result.gpuMs===null?'unavailable':result.gpuMs.toFixed(2)+' ms'}</p>
   <p>{result.withinBudgetPercent.toFixed(1)}% within 110% of target interval · {result.spikes} spikes · {result.estimatedMissed} estimated misses</p>
   {result.segments.map((s,i)=><small key={i}>{s.object} · {s.mode} · {s.width} × {s.height} · {s.triangles} triangles · {s.calls} calls<br/></small>)}
   <p>Recommended quality · {result.recommendation??'Collect at least five seconds at one setting'}</p>
  </article>}
 </section>
}
