import type {WebGLRenderer} from 'three'
let renderer:WebGLRenderer|undefined
export function bindXR(gl:WebGLRenderer){
 renderer=gl
 return ()=>{renderer=undefined;void gl.xr.getSession()?.end()}
}
export async function handSession(){
 const gl=renderer
 if(!gl||!navigator.xr)throw Error('WebXR unavailable')
 const session=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['hand-tracking']})
 try{
  if(renderer!==gl)throw Error()
  gl.xr.enabled=true
  await gl.xr.setSession(session)
  return session
 }catch{await session.end();throw Error('Hand tracking unavailable')}
}
