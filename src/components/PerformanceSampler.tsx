import {useLayoutEffect,useRef} from 'react'
import {addAfterEffect,useFrame,useThree} from '@react-three/fiber'
import type {PerformanceMetrics} from '../types'
import {trackRenderer,hardware,gpuClock,missed,sample,summarize} from '../utils/telemetry'

export function PerformanceSampler({active,target,onMetrics}:{active:boolean;target:number;onMetrics:(value:PerformanceMetrics)=>void}){
 const gl=useThree(s=>s.gl)
 const begin=useRef<()=>void>(()=>{})
 useFrame(()=>begin.current(),-1000)
 useLayoutEffect(()=>{
  if(!active)return
  const ctx=gl.getContext() as WebGL2RenderingContext
  const clock=gpuClock(ctx),info=hardware(gl)
  const renderer=trackRenderer(gl)
  let start=0,last=0,cpu=0,elapsed=0,gpu=0,count=0,frames=0,index=0
  let reading:ReturnType<typeof clock.begin>
  const windowMs:number[]=[],fpsHistory:number[]=[],frameTimeHistory:number[]=[],gpuHistory:number[]=[]
  const reset=()=>{last=0;elapsed=frames=cpu=gpu=count=0;windowMs.length=index=0}
  document.addEventListener('visibilitychange',reset)
  begin.current=()=>{
   if(gl.xr.isPresenting||document.hidden||ctx.isContextLost()){last=0;return}
   gl.info.reset()
   start=performance.now()
   reading=clock.begin(start)
  }
  const remove=addAfterEffect(()=>{
   if(!start)return
   const at=start,work=performance.now()-start
   start=0;clock.end()
   const ms=at-last
   if(!last||ms<=0){last=at;return}
   last=at
   sample({ms,at,cpu:work,gpu:reading,target,width:ctx.drawingBufferWidth,height:ctx.drawingBufferHeight,triangles:gl.info.render.triangles,calls:gl.info.render.calls})
   if(reading){gpu+=reading.ms;count++}
   windowMs[index]=ms;index=(index+1)%120
   cpu+=work;frames++;elapsed+=ms
   if(elapsed<500)return
   const stats=summarize(windowMs)!
   const fps=Math.round(frames*1000/elapsed)
   const gpuMs=count?gpu/count:undefined
   function push(list:number[],n:number){list.push(n);if(list.length>40)list.shift()}
   push(fpsHistory,fps);push(frameTimeHistory,elapsed/frames)
   if(gpuMs!==undefined)push(gpuHistory,gpuMs)
   onMetrics({...stats,fps,frameTimeHistory:[...frameTimeHistory],fpsHistory:[...fpsHistory],gpuHistory:[...gpuHistory],
    longTasks:renderer.longTasks(),gpuMs,gpuSupported:clock.supported,cpuMs:cpu/frames,hardware:info,deviceRatio:devicePixelRatio,
    spikes:windowMs.filter(v=>v>2000/target).length,missed:windowMs.reduce((a,b)=>a+missed(b,target),0),
    renderWidth:ctx.drawingBufferWidth,renderHeight:ctx.drawingBufferHeight,pixelRatio:gl.getPixelRatio(),
    activeParticles:gl.info.render.points,drawCalls:gl.info.render.calls,triangles:gl.info.render.triangles,
    geometries:gl.info.memory.geometries,textures:gl.info.memory.textures,programs:gl.info.programs?.length})
   elapsed=frames=cpu=gpu=count=0
  })
  return ()=>{remove();clock.dispose();renderer.dispose();begin.current=()=>{};document.removeEventListener('visibilitychange',reset)}
 },[active,gl,target,onMetrics])
 return null
}
