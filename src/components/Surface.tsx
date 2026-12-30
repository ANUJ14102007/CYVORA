import {useLayoutEffect,useRef,type ReactNode} from 'react'
import {Color,Mesh,MeshStandardMaterial,MeshPhysicalMaterial,MeshBasicMaterial,
 DataTexture,RepeatWrapping,type DirectionalLight,type Group,type Material} from 'three'
import {useFrame} from '@react-three/fiber'
import type {SceneSettings} from '../types'
import {finishTier} from '../utils/finish'
import {damp,type Movement} from '../utils/motion'
import {supportsSurface} from '../utils/catalog'

const tints:Partial<Record<SceneSettings['material'],string>>={
 Chrome:'#c9dbff',Gold:'#ffc45b',Titanium:'#9796a4',Silver:'#e8efff',
 'Brushed Metal':'#a8b5c8','Polished Metal':'#dbdcdf','Carbon Fiber':'#454b55',Water:'#58bfea'
}

// Small repeating linear albedo maps. Only the chosen finish owns a texture.
function grain(carbon:boolean){
 const bytes=new Uint8Array(64*64*4)
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){
  const i=(64*y+x)*4
  const along=((x>>3)+(y>>3))%2?x:y
  const value=carbon?110+95*Math.sin(Math.PI*(along%8)/8):195+36*Math.sin(y*37+x*.08)
  bytes[i]=bytes[i+1]=bytes[i+2]=value
  bytes[i+3]=255
 }
 const map=new DataTexture(bytes,64,64)
 map.wrapS=map.wrapT=RepeatWrapping
 map.repeat.set(3,3)
 map.needsUpdate=true
 return map
}

type Finish=MeshStandardMaterial|MeshBasicMaterial
export function Surface({children,settings:s,quality,active,motion}:{children:ReactNode;settings:SceneSettings;quality:number;active:boolean;motion:Movement}){
 const ref=useRef<Group>(null)
 const current=useRef<Finish|null>(null)
 const target=useRef(new Color())
 const rim=useRef<DirectionalLight>(null)
 const phase=useRef(0)
 const type=s.material
 const supported=type!=='Original'&&supportsSurface(s.object)
 const {basic,optical,transmissive}=finishTier(type,quality)
 useLayoutEffect(()=>{
  if(!supported)return
  const old=new Map<Mesh,Material>()
  const map=type==='Carbon Fiber'||type==='Brushed Metal'?grain(type==='Carbon Fiber'):null
  const common={transparent:true,wireframe:type==='Wireframe',map}
  const surface={...common,flatShading:type==='Crystal'}
  const mat=basic?new MeshBasicMaterial(common):optical?new MeshPhysicalMaterial({
    ...surface,ior:type==='Crystal'?2.1:1.45,sheen:type==='Glass'?.5:0
  }):new MeshStandardMaterial(surface)
  current.current=mat
  ref.current?.traverse(m=>{
   if(m instanceof Mesh&&!('isInstancedMesh' in m)){
    old.set(m,m.material)
    mat.color.copy(m.material.color??target.current)
    m.material=mat
   }
  })
  return ()=>{
   old.forEach((original,m)=>{if(m.material===mat)m.material=original})
   current.current=null
   map?.dispose()
   mat.dispose()
  }
 },[type,optical,basic,supported,s.object])
 useLayoutEffect(()=>{
  const mat=current.current
  if(!mat)return
  target.current.set(tints[type]??s.color)
  const clear=transmissive&&s.transmission>0
  mat.opacity=s.transparency*(clear?1:type==='Glass'?.34:type==='Hologram'?.57:type==='Water'?.68:type==='Crystal'?.83:1)
  if(!active||!motion.enabled)mat.color.copy(target.current)
  if(mat instanceof MeshStandardMaterial){
   mat.emissive.set(type==='Iridescent'?s.secondaryColor:target.current)
   mat.roughness=s.roughness
   mat.metalness=s.metalness
   mat.emissiveIntensity=s.emission
  }
  if(mat instanceof MeshPhysicalMaterial){
   mat.clearcoat=s.clearcoat
   mat.iridescence=s.iridescence
   mat.reflectivity=s.reflectivity
   mat.transmission=clear?s.transmission:0
   mat.thickness=s.thickness
   mat.attenuationDistance=1.6
   mat.attenuationColor.copy(target.current)
  }
 },[s,type,active,motion.enabled,transmissive,optical,basic])
 useFrame((_,dt)=>{
  if(!active||!current.current)return
  current.current.color.lerp(target.current,damp(10,dt))
  if(rim.current){
   if(motion.lighting)phase.current+=Math.min(.05,dt)*motion.speed*.42
   const k=motion.lighting?motion.intensity:0
   rim.current.position.set(-3,Math.sin(phase.current)*k,1+Math.cos(phase.current)*.5*k)
  }
 })
 return <group ref={ref}>{children}{supported&&!basic&&<>
  <hemisphereLight args={[s.secondaryColor,'#272441',.32*s.lightingIntensity]}/>
  <directionalLight intensity={3*s.lightingIntensity} position={[3,2,4]}/>
  <directionalLight ref={rim} intensity={2*s.lightingIntensity} color={s.secondaryColor} position={[-3,0,1]}/>
 </>}</group>
}
