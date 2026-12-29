import {useEffect,useRef,type ReactNode} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import type {Group} from 'three'
import {bindXR} from '../utils/xr'

// The headset supplies articulated joints. Pinch to grab, then drag horizontally.
export function HandSpace({children}:{children:ReactNode}){
 const gl=useThree(s=>s.gl)
 const group=useRef<Group>(null)
 const grip=useRef<{source:XRInputSource;x:number}|null>(null)
 useEffect(()=>bindXR(gl),[gl])
 useFrame(()=>{
  const g=group.current
  if(!g)return
  const session=gl.xr.getSession(),space=gl.xr.getReferenceSpace(),frame=gl.xr.getFrame()
  if(!session){
   if(g.position.z){g.position.set(0,0,0);g.rotation.y=0;grip.current=null}
   return
  }
  g.position.set(0,gl.xr.getCamera().position.y,-3)
  if(!frame?.getJointPose||!space)return
  for(const source of Array.from(session.inputSources)){
   const hand=source.hand
   if(!hand)continue
   const index=frame.getJointPose(hand.get('index-finger-tip')!,space)?.transform.position
   const thumb=frame.getJointPose(hand.get('thumb-tip')!,space)?.transform.position
   const wrist=frame.getJointPose(hand.get('wrist')!,space)?.transform.position
   if(!index||!thumb||!wrist||Math.hypot(index.x-thumb.x,index.y-thumb.y,index.z-thumb.z)>.035)continue
   if(grip.current?.source===source)g.rotation.y+=(wrist.x-grip.current.x)*7
   grip.current={source,x:wrist.x}
   return
  }
  grip.current=null
 })
 return <group ref={group}>{children}</group>
}
