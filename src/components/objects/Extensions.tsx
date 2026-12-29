import {useEffect,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {BufferGeometry,Float32BufferAttribute,type Group,type BufferAttribute} from 'three'
import type {VisualizationProps} from './types'

function ribbon(n:number){
 const g=new BufferGeometry(),vertices:number[]=[],indices:number[]=[]
 for(let i=0;i<=n;i++){
  const a=i/n*Math.PI*2
  for(const b of [-.36,.36])vertices.push((1+b*Math.cos(a/2))*Math.cos(a),(1+b*Math.cos(a/2))*Math.sin(a),b*Math.sin(a/2))
  const k=i*2
  if(i<n)indices.push(k,k+1,k+2,k+1,k+3,k+2)
 }
 g.setAttribute('position',new Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals()
 return g
}
function project(t:number,points:Float32Array){
 let i=0
 for(let v=0;v<16;v++)for(let bit=1;bit<16;bit*=2)if(!(v&bit)){
  for(const k of [v,v|bit]){
   const x=k&1?1:-1,w=k&8?1:-1,d=1.9/(3.6+w*Math.cos(t)-x*Math.sin(t))
   points[i++]=(x*Math.cos(t)+w*Math.sin(t))*d
   points[i++]=(k&2?1:-1)*d
   points[i++]=(k&4?1:-1)*d
  }
 }
}
export default function Extensions({settings:s,active,quality}:VisualizationProps){
 const group=useRef<Group>(null),attr=useRef<BufferAttribute>(null),time=useRef(0)
 const id=s.object,n=Math.round(92*quality)
 const points=useMemo(()=>{
  if(id==='tesseract'){const a=new Float32Array(192);project(.5,a);return a}
  if(id!=='tornado')return new Float32Array()
  const a=new Float32Array(s.particleDensity*3)
  for(let i=0;i<a.length;i+=3){
   const f=i/a.length,r=.12+f*f+.1*Math.sin(i*13)
   a.set([r*Math.cos(f*49+i%5),2.6*f-1.3,r*Math.sin(f*49+i%5)],i)
  }
  return a
 },[id,s.particleDensity])
 const strip=useMemo(()=>id==='mobius'?ribbon(n):undefined,[id,n])
 useEffect(()=>()=>strip?.dispose(),[strip])
 useFrame((_,dt)=>{
  if(!active||!group.current)return
  time.current+=Math.min(dt,.05)*s.animationSpeed*s.rotationDirection
  if(id==='tesseract'&&attr.current){project(time.current+.5,points);attr.current.needsUpdate=true}
  if(id==='tornado')group.current.rotation.y=time.current*1.8
  if(id==='reactor')group.current.scale.setScalar(1+.07*Math.sin(time.current*4))
  if(id==='rings')group.current.rotation.z=time.current*.43
 })
 const mat=(i:number)=><meshBasicMaterial transparent opacity={s.transparency} color={i%2?s.secondaryColor:s.color} wireframe={s.wireframe} side={2}/>
 return <group ref={group} rotation={[.26,.3,0]}>
 {id==='tesseract'?<lineSegments><bufferGeometry><bufferAttribute ref={attr} attach="attributes-position" args={[points,3]}/></bufferGeometry><lineBasicMaterial color={s.color} transparent opacity={s.transparency}/></lineSegments>:
 id==='tornado'?<points><bufferGeometry><bufferAttribute attach="attributes-position" args={[points,3]}/></bufferGeometry><pointsMaterial color={s.color} size={.034*s.particleSize} transparent opacity={s.transparency}/></points>:
 id==='mobius'?<mesh geometry={strip}>{mat(0)}</mesh>:
 id==='fractal'?Array.from({length:27},(_,i)=><mesh key={i} position={[i%3-1,Math.floor(i/3)%3-1,Math.floor(i/9)-1].map(v=>v*.71) as [number,number,number]} scale={i%3===1?.21:.43}><octahedronGeometry/>{mat(i)}</mesh>):
 id==='cluster'?Array.from({length:9},(_,i)=><mesh key={i} position={[.6*Math.sin(i*4),0,.6*Math.cos(i*4)]} scale={[.32,1+i*.05,.32]} rotation={[i*.06,0,Math.sin(i)*.5]}><octahedronGeometry args={[1]}/>{mat(i)}</mesh>):
 <>{id==='reactor'&&<mesh><icosahedronGeometry args={[.55,1]}/>{mat(1)}</mesh>}
 {Array.from({length:id==='magnetic'?14:6},(_,i)=><group key={i} rotation={[0,i*Math.PI/7,0]}>
 <mesh position={[id==='magnetic'?.59:0,0,0]} rotation={[id==='rings'?i*.52:0,0,0]} scale={id==='magnetic'?[.65,1.3,1]:1}><torusGeometry args={[id==='magnetic'?.88:.7+i*.13,id==='reactor'?.045:.015,5,58]}/>{mat(i)}</mesh></group>)}</>}
 </group>
}
