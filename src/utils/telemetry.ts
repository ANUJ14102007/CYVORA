import type {WebGLRenderer} from 'three'

// A host can inject a read-only bridge after explicit consent. No socket or external process.
export interface NativeTelemetry {
 read(signal:AbortSignal):Promise<Readonly<{timestamp:number;gpuPercent?:number;temperatureC?:number;usedBytes?:number}>>
}
export function summarize(times:number[]){
 if(!times.length)return null
 const sorted=times.slice().sort((a,b)=>a-b)
 const n=sorted.length,mean=times.reduce((a,b)=>a+b,0)/n
 const tail=sorted.slice(-Math.ceil(n/100))
 return {frames:n,frameTimeMs:mean,averageFps:1000/mean,minimumFps:1000/sorted[n-1],maximumFps:1000/sorted[0],
  lowFps:1000*tail.length/tail.reduce((a,b)=>a+b,0),
  frameTimeP95Ms:sorted[Math.ceil(n*.95)-1],p99:sorted[Math.ceil(n*.99)-1]}
}
export function missed(ms:number,target:number){return Math.max(0,Math.round(ms*target/1000)-1)}

export function gpuClock(gl:WebGL2RenderingContext){
 const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
 let current:WebGLQuery|null=null
 const pending:{query:WebGLQuery;at:number}[]=[]
 let next=0,start=0
 function clear(){for(const p of pending)gl.deleteQuery(p.query);pending.length=0}
 function end(){
  if(!current)return
  if(!gl.isContextLost()){
   gl.endQuery(ext.TIME_ELAPSED_EXT)
   pending.push({query:current,at:start})
  }
  current=null
 }
 return {supported:!!ext,end,dispose(){end();clear()},
  begin(now:number){
   if(!ext||gl.isContextLost()||now<next)return
   next=now+100
   const p=pending[0]
   const ready=p&&gl.getQueryParameter(p.query,gl.QUERY_RESULT_AVAILABLE)
   let result
   if(gl.getParameter(ext.GPU_DISJOINT_EXT))clear()
   else if(ready){
    const ms=gl.getQueryParameter(p.query,gl.QUERY_RESULT)/1e6
    if(Number.isFinite(ms)&&ms>0)result={ms,at:p.at}
    gl.deleteQuery(p.query);pending.shift()
   }
   if(pending.length<4&&!gl.getQuery(ext.TIME_ELAPSED_EXT,gl.CURRENT_QUERY)){
    current=gl.createQuery()
    if(current){start=now;gl.beginQuery(ext.TIME_ELAPSED_EXT,current)}
   }
   return result
  }}
}
export function hardware(renderer:WebGLRenderer){
 const gl=renderer.getContext() as WebGL2RenderingContext
 const debug=gl.getExtension('WEBGL_debug_renderer_info')
 const name=debug?String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)):'Unavailable'
 return {vendor:debug?String(gl.getParameter(debug.UNMASKED_VENDOR_WEBGL)):'Unavailable',renderer:name,
  acceleration:/swiftshader|llvmpipe|software|warp\b/i.test(name)?'Software renderer reported':'Not independently exposed',
  version:String(gl.getParameter(gl.VERSION)),maxTexture:renderer.capabilities.maxTextureSize,
  samples:renderer.capabilities.maxSamples,precision:renderer.capabilities.precision,
  vertexTextures:renderer.capabilities.maxVertexTextures}
}
export function trackRenderer(gl:WebGLRenderer){
 const previous=gl.info.autoReset
 gl.info.autoReset=false
 let tasks=0
 const observer=typeof PerformanceObserver!=='undefined'&&PerformanceObserver.supportedEntryTypes.includes('longtask')?
  new PerformanceObserver(list=>{if(!document.hidden)tasks+=list.getEntries().length}):null
 observer?.observe({type:'longtask'})
 return {longTasks:()=>observer?tasks:undefined,dispose(){gl.info.autoReset=previous;observer?.disconnect()}}
}
export type Reading={width:number;height:number;triangles:number;calls:number;ms:number;at:number;cpu:number;gpu?:{at:number;ms:number};target:number}
const observers=new Set<(frame:Reading)=>void>()
export function listen(fn:(frame:Reading)=>void){observers.add(fn);return ()=>{observers.delete(fn)}}
export function sample(frame:Reading){for(const fn of observers)fn(frame)}
