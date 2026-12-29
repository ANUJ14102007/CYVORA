import {MotionTrace} from './MotionTrace'
import {duration,previewMotion} from '../utils/previewMotion'
import type {securityProducts} from '../utils/branding'
import {memo,useCallback,useRef,useSyncExternalStore,type CSSProperties} from 'react'
import {getPerformanceMetrics,subscribePerformanceMetrics} from '../utils/performanceStore'
import {ENVIRONMENTS} from '../types'
import {skyTint} from '../utils/skyTint'
import type {Feature,World} from '../utils/features'
import {drawing} from '../utils/preview'

type SecurityProduct = typeof securityProducts[keyof typeof securityProducts] | 'Pulse'
// Illustrations only. Neither the paths nor the motion represent observed events.
const securityArt:Record<SecurityProduct,[string,number,string,string]> = {
  Command:['signal',5,'M5 18V7H18M62 7H75V18M5 32V43H18M62 43H75V32M21 14H59V36H21Z','M8 25H29L34 19L46 31L51 25H72'],
  Intel:['lift',6,'M10 5V45M10 12H72M10 25H60M10 38H48','M18 8H25V16H18ZM36 21H43V29H36ZM24 34H31V42H24Z'],
  Guard:['send',5,'M40 4L61 12V24Q61 37 40 46Q19 37 19 24V12ZM7 16V32M73 16V32','M30 24L37 31L51 17'],
  Verify:['shine',4,'M60 25A20 20 0 1 1 40 5M45 5L57 8L61 18M5 19H14M5 25H12M5 31H14','M29 24L37 32L53 16'],
  Sentinel:['pulse',4,'M40 4L59 12V25Q59 36 40 46Q21 36 21 25V12ZM2 25H13M67 25H78','M31 24L40 15L49 24L40 33ZM13 17L31 24M49 24L67 17'],
  Shield:['lock',6,'M40 5A20 20 0 1 1 39.99 5M40 10A15 15 0 1 1 39.99 10M4 25H15M65 25H76','M40 16L49 19V25L40 35L31 25V19Z'],
  Vault:['turn',8,'M21 21H59V44H21ZM28 21V16A12 12 0 0 1 52 16V21M7 26H16M64 26H73','M40 34V39M40 26A4 4 0 1 0 40.01 26'],
  Trace:['signal',4,'M4 7H20V19H4ZM60 31H76V43H60ZM4 31H20V43H4ZM60 7H76V19H60ZM33 25L40 18L47 25L40 32Z','M20 13L33 25L20 37M60 13L47 25L60 37'],
  Atlas:['orbit',9,'M20 25A20 20 0 1 0 60 25A20 20 0 1 0 20 25M40 5Q18 25 40 45Q62 25 40 5M20 25H60M24 13Q40 19 56 13M24 37Q40 31 56 37','M8 37Q16 43 50 24T72 13'],
  Academy:['lift',7,'M5 38H23L34 25H48L58 12H75','M13 34H21V42H13ZM36 21H44V29H36ZM61 8H69V16H61Z'],
  Arena:['bounce',6,'M23 6H57Q57 30 40 34Q23 30 23 6ZM23 12H12Q11 25 28 25M57 12H68Q69 25 52 25M40 34V42M29 43H51','M40 11L43 16L49 17L44 21L45 27L40 24L35 27L36 21L31 17L37 16Z'],
  Reports:['scan',4,'M8 40H72M14 34V20H24V34ZM34 34V8H44V34ZM54 34V15H64V34Z','M5 6H74'],
  Awareness:['split',3,'M40 4L70 15V29L40 46L10 29V15Z','M40 14V26M40 30V34'],
  Cortex:['scan',5,'M9 12L29 7L51 15L71 8M9 38L29 43L51 35L71 42M9 12L29 43L51 15L71 42M9 38L29 7L51 35L71 8','M29 3L33 7L29 11L25 7ZM51 31L55 35L51 39L47 35ZM40 19L46 25L40 31L34 25Z'],
  Labs:['split',7,'M4 15H22V35H4ZM32 25L42 15L52 25L42 35ZM61 5H76V17H61ZM61 33H76V45H61Z','M22 25H32M52 25L61 11M52 25L61 39'],
  Pulse:['compass',5,'M10 36A30 30 0 0 1 70 36M17 36A23 23 0 0 1 63 36M40 6V14M18 16L23 21M62 16L57 21','M37 36A3 3 0 1 0 43 36A3 3 0 1 0 37 36M42 34L54 20']
}
export function SecurityArt({id}:{id:SecurityProduct}){
 if(id==='Pulse')return <Trace security/>
 const [motion,seconds,outline,detail]=securityArt[id]
 return <svg viewBox="0 0 80 50" className="nx-thumb cy-art" data-art={motion}
   style={duration(motion,seconds)} fill="none" stroke="currentColor" strokeWidth="1.5"
   strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
   <path d={outline}/>
   <path className="nx-subject" d={detail}/>
   <MotionTrace path={detail}/>
 </svg>
}

// Two paths share all the dots in each preview without separate SVG nodes per star.
const artwork:Record<string,string>={
  paths:'M7 33Q18 0 40 25T73 16M5 7H16M5 7V18M75 43H64M75 43V32',
  keys:'M4 25H76M13 19L19 25L13 31L7 25ZM40 17L48 25L40 33L32 25ZM67 19L73 25L67 31L61 25Z',
  animation:'M3 40H77M9 35V44M68 35V44M38 6V46M8 30C30 30 34 8 68 8M34 12L38 8L42 12L38 16Z',
  material:'M58 25A18 18 0 1 1 22 25A18 18 0 1 1 58 25M24 26Q42 0 54 15Q42 13 24 32M28 38Q46 39 56 20',
  lighting:'M8 8H24L36 20H20ZM20 20L8 42M36 20L58 42M30 32L44 26L60 32L45 39ZM30 32V40L45 47L60 40V32M45 39V47',
  camera:'M8 19V7H23M57 7H72V19M72 31V43H57M23 43H8V31M29 25A11 11 0 1 0 51 25A11 11 0 1 0 29 25M35 25H45M40 20V30',
  reactive:'M4 23V27M10 18V32M16 12V38M22 20V30M28 6V44M34 14V36M40 19V31M46 9V41M52 5V45M58 15V35M64 20V30M70 14V36M76 23V27',
  gallery:'M5 12H47V42H5ZM5 36L20 23L32 34L38 29L47 36M26 12V6H75V36H47M49 26L61 15L75 29M31 19H34V22H31Z'
}
const stars=[false,true].map(bright=>{
 const d=Array.from({length:27},(_,i)=>(i%5===0)===bright?'M'+(i*73+3)%260+' '+(i*i*13+7)%82+'h.01':'').join('')
 return <path key={String(bright)} d={d} stroke="currentColor" strokeLinecap="round" strokeWidth={bright?2:1.1} opacity={bright ? .83 : .52}/>
})
function Sky({world,path}:{world:World;path?:string}){
 const n=ENVIRONMENTS.indexOf(world)
 const color='rgb('+skyTint(world).map(v=>Math.round(255*v)).join(' ')+')'
 const cx=60+n*67%140
 const style={'--sky':color,'--sun':cx/2.6+'%'} as CSSProperties
 return <svg className="fd-sky" style={style} viewBox="0 0 260 82" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <g color="#fff">{stars}</g>
  <g className="nx-subject" fill="none" stroke="currentColor" strokeWidth=".85">
   {Array.from({length:9},(_,i)=>{
    const y=36+i*5
    const path=/Grid|Laboratory/.test(world)?'M0 '+(45+i*i*.6)+'H260 M130 42L'+(i*60-110)+' 86':
     /City|Metropolis/.test(world)?'M'+(i*30)+' 82v-'+(20+(n*i*7)%38)+'h24V82':
     /Crystal|Mirror/.test(world)?'M'+(i*32-25)+' 82l39 -'+(24+i*n%43)+'L'+(i*32+30)+' 82Z':
     /Magnetic|Solar|Quantum/.test(world)?null:
     'M-20 '+y+' Q'+(60+n*3)+' '+(y-58+n*2+i*3)+' 137 '+(45+Math.sin(i*.29+n)*20)+' T310 '+(y-14)
    return path?<path key={i} d={path} opacity={.7-i*.049}/>:<ellipse key={i} cx={cx} cy="42" rx={35+i*10} ry={8+i*3} transform={'rotate('+(n*3-i*4)+' '+cx+' 42)'} opacity={.66-i*.05}/>
   })}
  </g>
  <MotionTrace path={path}/>
  <circle cx={cx} cy="31" r={9+n%8} fill="currentColor" opacity=".85"/>
  <circle cx={cx+3} cy="33" r={8+n%8} fill="#060d21" opacity=".94"/>
 </svg>
}
// Reuse the sampler's real history. Scrolling the scene offscreen freezes the last measured trace.
function Trace({security=false}:{security?:boolean}){
 const ref=useRef<SVGSVGElement>(null)
 const subscribe=useCallback((refresh:()=>void)=>{
  const off=subscribePerformanceMetrics(()=>{
   if(ref.current?.closest('[data-in-view]'))refresh()
  })
  return ()=>{off()}
 },[])
 const m=useSyncExternalStore(subscribe,getPerformanceMetrics)
 const series=m?.fpsHistory??[]
 const peak=Math.max(1,...series)
 return <svg className={security?'nx-thumb cy-art':'fd-sketch'} ref={ref} viewBox="0 0 86 48" aria-hidden="true" fill="none" stroke="currentColor">
  <path d="M6 5V42H81" opacity=".55"/>
  {series.length>1?<polyline className="nx-subject" points={series.map((n,i)=>(7+72*i/(series.length-1))+','+(40-33*n/peak)).join(' ')} strokeWidth="2"/>:
   <path className="nx-subject" d="M26 30a16 16 0 1 1 32 0M42 28l9 -10"/>}
 </svg>
}
export default memo(function FeatureArt({item}:{item:Feature}){
 const {target,icon:Icon}=item
 const path=previewMotion(item)[2]
 if(item.id==='performance')return <Trace/>
 if(item.id==='create')return <svg className="fd-shape" viewBox="0 0 180 100" aria-hidden="true">
  {stars}
  <g className="nx-subject">
   <path d={drawing('cube')} stroke="currentColor" fill="none" opacity=".7"/>
   <path className="nx-seeds" d={drawing('cube')} fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeDasharray=".1 12"/>
  </g>
 </svg>
 if('world' in target)return <Sky world={target.world} path={path}/>
 if('object' in target||'simulation' in target){
  const id='object' in target?target.object:target.simulation
  return <svg className="fd-shape" viewBox="0 0 180 100" aria-hidden="true">
   {stars}
   {id==='blackhole'&&<ellipse cx="90" cy="50" rx="22" ry="22" fill="#010310" stroke="currentColor"/>}
   {id==='tornado'&&<path className="nx-seeds" d={path} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray=".1 13"/>}
   {'simulation' in target&&<path d="M16 18H5V82H16M164 18H175V82H164M5 50H20M160 50H175" stroke="currentColor" strokeDasharray="3 2" fill="none"/>}
   <g className="nx-subject"><path d={drawing(id)} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth=".9"/><MotionTrace path={path}/></g>
  </svg>
 }
 if(Object.hasOwn(artwork,item.id))return <svg className="fd-sketch" viewBox="0 0 80 50" aria-hidden="true">
  <path className="nx-subject" d={artwork[item.id]} stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
  <MotionTrace path={path}/>
  {item.id==='lighting'&&<path className="nx-beam" d="M20 20H36L62 42H8Z" stroke="none" fill="currentColor" opacity=".18"/>}
  {item.id==='material'&&<ellipse className="nx-gloss" cx="36" cy="17" rx="7" ry="3" fill="currentColor" opacity=".6"/>}
  {item.id==='gallery'&&<path className="nx-gloss" d="M27 6H74V36H50V11H27Z" fill="currentColor" opacity=".22"/>}
  {(item.id==='animation'||item.id==='keys')&&<path className="nx-head" d="M9 5V44" stroke="currentColor" strokeWidth="2"/>}
 </svg>
 return <span className="fd-symbol" aria-hidden="true"><Icon className="nx-subject" size={20} strokeWidth={1.6}/></span>
})
