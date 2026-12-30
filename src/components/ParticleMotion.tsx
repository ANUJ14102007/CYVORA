import {useFrame} from '@react-three/fiber'
import {useRef,type ReactNode} from 'react'
import type {Group} from 'three'
import type {SceneSettings} from '../types'
export function ParticleMotion({children,s,active}:{children:ReactNode;s:SceneSettings;active:boolean}){
 const ref=useRef<Group>(null),elapsed=useRef(0)
 useFrame((_,dt)=>{
  const g=ref.current
  if(!g)return
  if(active)elapsed.current+=s.particleSpeed*s.animationSpeed*Math.min(.05,dt)
  const t=elapsed.current
  g.rotation.z=s.particleMotion==='Spiral'?t*.22:0
  g.position.y=s.particleMotion==='Rise'?.75*Math.sin(t*.7):0
  g.scale.setScalar(s.spread)
 })
 return <group ref={ref}>{children}</group>
}
