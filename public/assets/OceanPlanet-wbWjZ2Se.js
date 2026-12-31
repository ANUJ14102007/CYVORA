import{o}from"./rolldown-runtime-DUjHZjTj.js";import{l}from"./vendor-r3f-45hILG2E.js";import{a,t}from"./vendor-react-hTeKhK4s.js";import{U as i}from"./vendor-three-BkSFlTer.js";var n=o(a(),1),e=t(),s=`
varying vec3 location3, direction;
void main(){
 location3=normalize(position);
 direction=normalMatrix*normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`,c=`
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
}`;function r({settings:o,active:a,quality:t}){let r=n.useRef(null);l((l,t)=>{a&&r.current&&(r.current.uniforms.time.value+=Math.min(.05,t)*o.animationSpeed)});let u=Math.round(64*t);return e.jsxs(`mesh`,{rotation:[0,0,.3],children:[e.jsx(`sphereGeometry`,{args:[1.15,u,Math.round(u*.65)]}),e.jsx(`shaderMaterial`,{ref:r,vertexShader:s,fragmentShader:c,transparent:!0,uniforms:{sea:{value:new i(o.color)},air:{value:new i(o.secondaryColor)},time:{value:0},energy:{value:o.glowIntensity},alpha:{value:o.transparency},lightPower:{value:o.lightingIntensity}}})]})}export{r as default};