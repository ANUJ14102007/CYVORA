import {useCallback,useEffect,useRef,useState,type Dispatch,type SetStateAction} from 'react'
import {SCENE_OBJECTS,type SceneObject,type SceneSettings,type UserPreferences,type ThemeDefinition} from '../types'
import {sanitizePreferences,getThemeDefinition} from '../utils/preferences'
import {go,type Route} from '../utils/routes'
type Options={
 tour:boolean;setTour:(value:boolean)=>void;startTour:()=>void
 route:Route;previous:Route;active:boolean;paused:boolean;path:string;setPath:(v:string)=>void
 pause:()=>void;focus:()=>void;resetCamera:()=>void;ambient:()=>void
 notify:(message:string)=>void;capture:(height:number)=>Promise<Blob>|undefined
 recording:boolean;record:()=>void;canRecord:boolean
}
import {readLiquid,readSwatches,type Swatch} from '../utils/liquid'
import {readMotion} from '../utils/motion'
import {finishDefaults} from '../utils/finish'
import {defaults} from './useGlass'
const initial={...defaults,swatches:[] as Swatch[],name:'',bio:'',avatar:'◈',favoriteTheme:'cyber-blue',favorites:[] as SceneObject[],recent:[] as SceneObject[],opened:[] as string[],density:'Comfortable',sound:'Orbit',reactive:false}
export interface Project {name:string;settings:SceneSettings;palette:ThemeDefinition;favorite?:boolean;created?:number;updated?:number;image?:string;previewId?:string}
const storageKey='nexus3d.scenes.v1'
export function validate(value:unknown){
 if(!value||typeof value!=='object'||!('settings' in value)||!value.settings||typeof value.settings!=='object'||!('object' in value.settings)||!SCENE_OBJECTS.includes(value.settings.object as SceneObject))throw Error('Invalid CYVORA scene')
 const clean=sanitizePreferences(value)
 for(const [key,raw] of Object.entries(value.settings)){
   const valid=clean.settings[key as keyof SceneSettings]
   if(valid!==undefined && (typeof valid!==typeof raw || (typeof raw==='string'&&valid!==raw))) throw Error('Invalid field '+key)
 }
 return clean
}
export function decode(item:Project):Project{
 const clean=validate({...item,theme:item.palette?.id,customThemes:[item.palette]})
 if(typeof item.name!=='string'||!item.name.trim())throw Error()
 return {name:item.name.trim().slice(0,80),settings:clean.settings,palette:getThemeDefinition(clean.theme,clean.customThemes),
 previewId:typeof item.previewId==='string'&&/^[a-f0-9-]{36}$/.test(item.previewId)?item.previewId:undefined,
 created:item.created,updated:item.updated,favorite:!!item.favorite,image:typeof item.image==='string'&&item.image.startsWith('data:image/jpeg;base64,')&&item.image.length<80000?item.image:undefined}
}
export function download(data:unknown,name:string){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
export function useWorkspace(p:UserPreferences,set:Dispatch<SetStateAction<UserPreferences>>,options:Options){
 const {notify}=options
 const [profile,write]=useState<typeof initial>(()=>{try{
  const saved=JSON.parse(localStorage.getItem('nexus.profile')||'{}')
  return {...initial,...saved,motion:readMotion(saved.motion),liquid:readLiquid(saved.liquid),swatches:readSwatches(saved.swatches)}
 }catch{return initial}})
 const personal=useCallback((value:Partial<typeof initial>)=>write(old=>({...old,...value})),[])
 useEffect(()=>{try{localStorage.setItem('nexus.profile',JSON.stringify(profile))}catch{notify('Profile storage unavailable')}},[profile,notify])
 const settings=p.settings
 useEffect(()=>{
  const id=settings.object
  const timer=window.setTimeout(()=>write(old=>old.recent[0]===id?old:{...old,recent:[id,...old.recent.filter(v=>v!==id)].slice(0,8)}),150)
  return ()=>window.clearTimeout(timer)
 },[settings.object])
 const patch=useCallback((change:Partial<SceneSettings>)=>set(old=>({...old,settings:{...old.settings,...(change.material&&change.material!==old.settings.material?finishDefaults(change.material):{}),...change}})),[set])
 const [preview,show]=useState<SceneSettings|null>(null)
 const [compare,view]=useState(false)
 const [baseline,mark]=useState(settings)
 const past=useRef<SceneSettings[]>([]),future=useRef<SceneSettings[]>([]),last=useRef(settings),time=useRef(0)
 useEffect(()=>{
  if(last.current===settings)return
  if(Date.now()-time.current>300||last.current.object!==settings.object)past.current=[...past.current.slice(-49),last.current]
  time.current=Date.now();future.current=[];last.current=settings
 },[settings])
 const move=useCallback((redo=false)=>{
  const value=(redo?future:past).current.pop()
  if(!value)return notify('No more changes')
  ;(redo?past:future).current.push(last.current)
  last.current=value;time.current=0;view(false);set(old=>({...old,settings:value}))
 },[notify,set])
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!(e.target as HTMLElement).closest('input,textarea,select')){
    e.preventDefault();move(e.shiftKey)
   }
  }
  window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)
 },[move])
 const [projects,replace]=useState<Project[]|null>(()=>{try{return JSON.parse(localStorage.getItem(storageKey)||'[]').map(decode)}catch{return null}})
 const latest=useRef(projects)
 function store(next:Project[]){
  if(latest.current!==projects)return notify('Gallery changed. Please retry.')
  if(!projects||next.length>Math.max(48,projects.length))return notify('Library unavailable or full. Export your work first.')
  if(new Set(next.map(i=>i.name)).size!==next.length)return notify('Choose a unique scene name')
  const images=new Map<string,string>()
  const records=next.map(item=>{
    if(!item.image||!globalThis.indexedDB||!crypto.randomUUID)return item
    const id=item.previewId??crypto.randomUUID()
    if(!item.previewId)images.set(id,item.image)
    return {...item,image:undefined,previewId:id}
  })
  const removed=projects.flatMap(p=>p.previewId&&!records.some(item=>item.previewId===p.previewId)?[p.previewId]:[])
  try{
    localStorage.setItem(storageKey,JSON.stringify(records))
    const shown=records.map((item,i)=>({...item,image:next[i].image}))
    latest.current=shown
    replace(shown)
    if(images.size||removed.length)void import('../utils/thumbnails')
      .then(db=>db.updatePreviews(images,removed))
      .catch(()=>notify('Scene saved. Preview storage unavailable.'))
    return true
  }catch{notify('Storage full. Export your work first.')}
 }
 async function save(title?:string){
  const name=(title??prompt('Scene name',settings.object+' '+((projects?.length??0)+1)))?.trim().slice(0,60)
  if(!name||!projects)return
  const now=Date.now()
  const item:Project={name,settings,palette:getThemeDefinition(p.theme,p.customThemes),created:now,updated:now}
  if(!options.recording&&options.route!=='gallery'&&!compare)try{
   const blob=await options.capture(144)
   if(blob){
    const bitmap=await createImageBitmap(blob)
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=144
    canvas.getContext('2d')?.drawImage(bitmap,0,0);bitmap.close()
    item.image=canvas.toDataURL('image/jpeg',.72)
   }
  }catch{notify('Thumbnail unavailable')}
  if(store([item,...projects])){notify('Scene saved on this device');return true}
 }
 function open(item:Project, navigate=true){
  const palette=item.palette
  const custom=palette.id.startsWith('custom:')&&!p.customThemes.some(v=>v.id===palette.id)
  const missing=custom&&p.customThemes.length>=6
  options.resetCamera()
  set(old=>({...old,settings:item.settings,theme:missing?old.theme:palette.id,customThemes:custom&&!missing?[...old.customThemes,palette]:old.customThemes}))
  personal({opened:[item.name,...profile.opened.filter(n=>n!==item.name)].slice(0,6)})
  view(false);mark(item.settings);if(navigate)go('studio')
  notify(missing?'Theme slots full. Scene colors restored.':'Loaded '+item.name)
 }
 return {...options,settings,patch,profile,personal,preferences:p,set,projects:projects??[],available:!!projects,open,store,save,move,compare,view,baseline,mark,preview,show,reduced:p.reducedMotion,ambientOn:p.ambientAudioEnabled}
}
export type Workspace=ReturnType<typeof useWorkspace>
