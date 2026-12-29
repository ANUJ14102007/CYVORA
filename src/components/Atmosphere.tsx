import {useFrame} from '@react-three/fiber'
import {useLayoutEffect,useMemo, useRef} from 'react'
import type {ShaderMaterial} from 'three'
import {ENVIRONMENTS,type SceneSettings} from '../types'

import {skyTint} from '../utils/skyTint'
import {skies} from './skies'
const fragmentShader=`
uniform float t,light,mode,fade;
uniform vec3 tint;
varying vec2 p;
float hash(vec2 n){return fract(sin(dot(n,vec2(41.3,17.1)))*4234.3);}
void main(){
 vec2 q=p*3.;
 float r=length(q);
 float a=atan(q.y,q.x+.0001);
 float glow=.08+.4*exp(-r*1.8);
 vec2 st=q*62.+vec2(t*.3,0.);
 if(mode==1.)glow+=.18*pow(abs(cos(r*32.-sin(5.*a+t)-t)),10.);
 if(mode==2.||mode==4.){
  vec2 uv=q;
  if(mode==4.)uv.y+=.06*sin(uv.x*8.+t);
  vec2 grid=abs(fract(vec2(uv.x,1.)*4./max(.16,abs(uv.y)))-.5);
  glow+=.5*smoothstep(.45,.5,max(grid.x,grid.y))*smoothstep(.15,1.,-uv.y);
 }
 if(mode==3.)glow+=(.25+.08*sin(t*.6+q.x*3.))*abs(fract(q.x*3.)-fract(q.y*3.+q.x*2.));
 if(mode==5.)glow+=.5*exp(-abs(q.y+.4*sin(q.x*3.+t*.2))*4.)*(.6+.4*cos(q.x*9.-t));
 if(mode==6.)st=vec2(a*20.+r*15.-t*2.,r*50.);
 if(mode==7. && q.y<hash(vec2(floor(q.x*18.),1.))*.45-.3)glow+=(.42+.06*sin(t+floor(q.x*18.)))*step(.67,hash(floor(q*vec2(50.,65.))))*step(.32,fract(q.y*65.));
 if(mode==8.) {
  st=q*(48.+6.*sin(t*.35))+vec2(t*.7,t*.2);
  glow+=.25*exp(-abs(q.y+sin(q.x+t*.12)) * 3.);
 }
 if(mode==9.) {
  float lines=sin(a)*sin(a)/(.25+r);
  glow+=.34*pow(.5+.5*cos(lines*90.-t),8.)/(1.+r);
 }
 if(mode==10.) {
  vec2 orbit=q*vec2(1.,1.45);
  glow+=.22*(1.-smoothstep(.0,.03,abs(fract(length(orbit)*1.7)-.5)));
  for(int i=1;i<=4;i++){
   float n=float(i),angle=t*.6/n+n;
   vec2 planet=vec2(cos(angle),sin(angle))*(n+.5)/1.7;
   glow+=1.-smoothstep(.03,.08,length(orbit-planet));
  }
 }
 /*sky*/
 float star=step(.97,hash(floor(st)))*(1.-smoothstep(0.,.19,length(fract(st)-.5)));
 gl_FragColor=vec4((tint*glow+vec3(star))*light*fade,1.);
}`
export function Atmosphere({settings,active,speed}:{settings:SceneSettings;active:boolean;speed:number}){
 const shader=useRef<ShaderMaterial>(null)
 const uniforms=useMemo(()=>({t:{value:0},fade:{value:1},light:{value:1},mode:{value:ENVIRONMENTS.indexOf(settings.environment)},tint:{value:skyTint(settings.environment)}}),[settings.environment])
 useLayoutEffect(()=>{
  if(shader.current)shader.current.uniforms.light.value=settings.backgroundBrightness
 },[settings.backgroundBrightness,settings.environment])
 useLayoutEffect(()=>{
  if(shader.current)shader.current.uniforms.fade.value=active?.68:1
 },[active,settings.environment])
 useFrame((_,dt)=>{
   if (!active || !shader.current) return
   const values = shader.current.uniforms
   values.t.value += Math.min(dt,.05)*speed
   values.fade.value = Math.min(1,values.fade.value+Math.min(dt,.05)*2)
 })
 return <mesh frustumCulled={false} renderOrder={-10}><planeGeometry args={[2,2]}/><shaderMaterial ref={shader} key={settings.environment} depthTest={false} depthWrite={false} uniforms={uniforms} vertexShader="varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,1.,1.);}" fragmentShader={fragmentShader.replace('/*sky*/',skies[ENVIRONMENTS.indexOf(settings.environment)-11]??'')}/></mesh>
}
