import {Component,lazy,Suspense,useEffect,useRef,useState,type ReactNode} from 'react'
import {Orbit} from 'lucide-react'
import './metal-action.css'
const Shader=lazy(async()=>({default:(await import('@paper-design/shaders-react')).LiquidMetal}))
class ChromeFallback extends Component<{children:ReactNode}>{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?null:this.props.children}
}
const ranges={
 size:[1,3,1,2],borderWidth:[1,7,1,4],speed:[0.1,2,0.1,0.4],
 repetition:[1,10,1,4],distortion:[0,1,0.05,0.15],scale:[0.25,3,0.05,1]
}
const names=Object.keys(ranges) as (keyof typeof ranges)[]
const defaults={size:2,borderWidth:4,speed:0.4,repetition:4,distortion:0.15,scale:1,colorBack:'#888888',colorTint:'#ffffff',animate:true}
const key='cyvora.metal.1'
function read(){
 try{
 const x=JSON.parse(localStorage.getItem(key)||'null')
 if(x&&names.every(n=>Number.isFinite(x[n])&&x[n]>=ranges[n][0]&&x[n]<=ranges[n][1])&&[x.colorBack,x.colorTint].every(c=>/^#[0-9a-f]{6}$/i.test(c))&&typeof x.animate==='boolean')return x as typeof defaults
 }catch{ /* Storage may be blocked */ }
 return defaults
}
export default function MetalAction({busy,disabled,children,icon=<Orbit size={19}/>,className=''}:{busy:boolean;disabled:boolean;children:ReactNode;icon?:ReactNode;className?:string}){
 const [config,set]=useState(read)
 const [visible,show]=useState(false)
 const ref=useRef<HTMLButtonElement>(null)
 useEffect(()=>{
 const node=ref.current!
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let onscreen=false
 function sync(){show(onscreen&&!document.hidden&&!motion.matches&&!!window.WebGL2RenderingContext)}
 const observer=new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;sync()})
 observer.observe(node)
 document.addEventListener('visibilitychange',sync)
 motion.addEventListener('change',sync)
 return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync);motion.removeEventListener('change',sync)}
 },[])
 useEffect(()=>{
 const id=setTimeout(()=>{try{localStorage.setItem(key,JSON.stringify(config))}catch{/* private mode */}},150)
 return ()=>clearTimeout(id)
 },[config])
 const {size,borderWidth,speed,repetition,distortion,scale,colorBack,colorTint,animate}=config
 return <div className="metal-control">
 <button ref={ref} type="submit" aria-busy={busy} disabled={disabled||busy} className={'metal-action '+className} style={{padding:borderWidth,fontSize:12+size*2,background:'conic-gradient(from 18deg,'+colorBack+',#222533,'+colorTint+',#8ea8ff,#14121d,'+colorTint+','+colorBack+')'}}>
 {visible&&animate&&<span className="metal-film" aria-hidden="true"><ChromeFallback><Suspense fallback={null}><Shader shape="none" speed={busy?1.6:speed} {...{repetition,distortion,scale,colorBack,colorTint}} style={{width:'100%',height:'100%'}}/></Suspense></ChromeFallback></span>}
 <span className="metal-core">{icon&&<i aria-hidden="true">{icon}</i>}{busy?'Processing…':children}</span>
 </button>
 <details><summary>Liquid metal</summary>
 <label><input type="checkbox" checked={animate} onChange={e=>set({...config,animate:e.target.checked})}/>Animate when visible</label>
 {(['colorBack','colorTint'] as const).map(k=><label key={k}>{k==='colorBack'?'Base':'Highlight'}<input type="color" value={config[k]} onChange={e=>set({...config,[k]:e.target.value})}/></label>)}
 {names.map(k=><label key={k}>{k==='borderWidth'?'Border width':k} · {config[k]}<input type="range" min={ranges[k][0]} max={ranges[k][1]} step={ranges[k][2]} value={config[k]} onChange={e=>set({...config,[k]:e.target.valueAsNumber})}/></label>)}
 <button type="button" onClick={()=>set(defaults)}>Reset finish</button>
 </details></div>
}
