import {useFrame} from '@react-three/fiber'
import {useMemo,useRef} from 'react'
import type {BufferAttribute,Group} from 'three'
import type {VisualizationProps} from './types'

// Test particles in a softened, equal-mass circular binary potential.
function seed(count:number){
 const position=new Float32Array(count*3)
 const velocity=new Float32Array(count*2)
 for(let i=0;i<count;i++){
  const a=i*2.39996, r=1.04+.48*((i*137)%257)/257
  const speed=Math.sqrt(.5/r)
  position.set([r*Math.cos(a),r*Math.sin(a),.05*Math.sin(i)],3*i)
  velocity.set([-speed*Math.sin(a),speed*Math.cos(a)],2*i)
 }
 return {position,velocity,time:0}
}
export default function BinaryGravity({settings:s,active,quality}:VisualizationProps){
 const count=Math.min(s.particleDensity,Math.round(900*quality))
 const state=useMemo(()=>seed(count),[count])
 const simulation=useRef(state)
 const stars=useRef<Group>(null),attr=useRef<BufferAttribute>(null)
 useFrame((_,dt)=>{
  if(!active||!stars.current||!attr.current)return
  const h=Math.min(.04,dt)*s.animationSpeed*.5
  const sim=simulation.current
  if(!sim||sim.position!==state.position)simulation.current=state
  const data=simulation.current!
  const p=data.position,v=data.velocity
  for(let step=0;step<2;step++){
   data.time+=h
   const a=data.time*.99, cx=.4*Math.cos(a),cy=.4*Math.sin(a)
   for(let i=0;i<count;i++){
    const j=i*3,k=i*2,x=p[j],y=p[j+1]
    for(let sign=-1;sign<=1;sign+=2){
     const dx=sign*cx-x,dy=sign*cy-y
     const d=dx*dx+dy*dy+.009
     const factor=.25*h/(d*Math.sqrt(d))
     v[k]+=dx*factor;v[k+1]+=dy*factor
    }
    p[j]+=h*v[k];p[j+1]+=h*v[k+1]
    if(x*x+y*y>4.4){
     const b=i*2.4+a
     p[j]=1.45*Math.cos(b);p[j+1]=1.45*Math.sin(b)
     v[k]=-.56*Math.sin(b);v[k+1]=.56*Math.cos(b)
    }
   }
   stars.current.rotation.z=a
  }
  attr.current.needsUpdate=true
 })
 return <group rotation={[.55,0,.18]}>
  <group ref={stars}>{[-1,1].map(sign=><mesh key={sign} position={[sign*.4,0,0]}>
   <sphereGeometry args={[.11,16,12]}/><meshBasicMaterial color={sign===1?s.color:s.secondaryColor} transparent opacity={s.transparency}/>
  </mesh>)}</group>
  <points frustumCulled={false}><bufferGeometry><bufferAttribute ref={attr} attach="attributes-position" args={[state.position,3]}/></bufferGeometry>
   <pointsMaterial size={s.particleSize*.027} color={s.secondaryColor} transparent opacity={s.transparency} depthWrite={false}/>
  </points>
 </group>
}
