import {useFrame} from '@react-three/fiber'
import {useRef} from 'react'
import {Color,type ShaderMaterial} from 'three'
import type {VisualizationProps} from './types'

const vertex = `
varying vec3 location3, direction;
void main(){
 location3=normalize(position);
 direction=normalMatrix*normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragment = `
varying vec3 location3,direction;
uniform vec3 sea,air;
uniform float time,alpha,energy,lightPower;
float terrain(vec3 v){
 vec3 f=sin(v+cos(v.zxy*1.6));
 return dot(f,vec3(.47,.32,.21));
}
void main(){
 vec3 p=normalize(location3),n=normalize(direction);
 float h=terrain(p*5.)+.44*terrain(p*13.)+.2*terrain(p*32.)+.1*terrain(p*74.);
 float land=smoothstep(.02,.06,h);
 vec3 water=mix(sea*.19,air*.9,smoothstep(-.48,.06,h));
 vec3 ground=mix(vec3(.08,.27,.13),vec3(.58,.46,.27),smoothstep(.14,.68,h));
 vec3 base=mix(water,ground,land);
 base=mix(base,vec3(.92,.97,1.),smoothstep(.76,.94,abs(p.y)+.08*h));
 float cloud=terrain(p*8.+vec3(time*.09,0.,0.))+.36*terrain(p*25.);
 base=mix(base,vec3(.95),.74*smoothstep(.33,.69,cloud));
 vec3 sun=normalize(vec3(-.85,.52,.62));
 float diffuse=smoothstep(-.12,.89,dot(n,sun));
 float reflection=pow(max(dot(n,normalize(sun+vec3(0.,0.,1.))),0.),44.)*(1.-land);
 float rim=pow(1.-max(n.z,0.),3.);
 gl_FragColor=vec4(base*(.035+diffuse*lightPower)+air*energy*rim+reflection*.4,alpha);
 #include <colorspace_fragment>
}`
export default function OceanPlanet({settings:s,active,quality}:VisualizationProps){
 const shader=useRef<ShaderMaterial>(null)
 useFrame((_,dt)=>{
  if(active&&shader.current)shader.current.uniforms.time.value+=Math.min(.05,dt)*s.animationSpeed
 })
 const n=Math.round(64*quality)
 return <mesh rotation={[0,0,.3]}>
  <sphereGeometry args={[1.15,n,Math.round(n*.65)]}/>
  <shaderMaterial ref={shader} vertexShader={vertex} fragmentShader={fragment} transparent
    uniforms={{sea:{value:new Color(s.color)},air:{value:new Color(s.secondaryColor)},time:{value:0},
     energy:{value:s.glowIntensity},alpha:{value:s.transparency},lightPower:{value:s.lightingIntensity}}}/>
 </mesh>
}
