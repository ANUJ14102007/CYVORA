import{o as e}from"./rolldown-runtime-DUjHZjTj.js";import{l}from"./vendor-r3f-45hILG2E.js";import{a,t as r}from"./vendor-react-hTeKhK4s.js";import{U as i,ro as o}from"./vendor-three-BkSFlTer.js";import{n}from"./Scene3D-CJQqVwWd.js";var s=e(a(),1),c=r(),t=`
 out vec3 bary;
 void main(){
  int corner=gl_VertexID%3;
  bary=corner==0?vec3(1,0,0):corner==1?vec3(0,1,0):vec3(0,0,1);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`,u=`
 in vec3 bary;
 uniform vec3 ink;
 uniform float strength;
 void main(){
  vec3 dist=bary/max(fwidth(bary),vec3(.00001));
  float pixel=min(dist.x,min(dist.y,dist.z));
  float coverage=1.-smoothstep(.06,.98,pixel);
  gl_FragColor=vec4(ink,coverage*strength*(gl_FrontFacing?1.:.55));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;function d({color:e,opacity:l}){let a=s.useMemo(()=>({ink:{value:new i(e)},strength:{value:l}}),[e,l]);return c.jsx(`shaderMaterial`,{uniforms:a,transparent:!0,side:2,forceSinglePass:!0,depthWrite:!1,vertexShader:t,fragmentShader:u})}var f=`
  uniform float uTime;
  uniform float uDistortion;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying float vPulse;

  void main() {
    vec3 displaced = position;
    float wave = sin(position.x * 7.0 + uTime * 1.4)
      * cos(position.y * 6.0 - uTime * 0.9)
      * sin(position.z * 5.0 + uTime * 0.7);
    displaced += normal * wave * uDistortion * 0.06;
    vPulse = wave;
    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vWorldPosition = worldPosition.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`,p=`
  uniform vec3 uColor;
  uniform float uEnergy;
  uniform float uRim;
  uniform vec3 uLight;
  uniform float uPulse;
  uniform float uTransparency;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying float vPulse;

  void main() {
    vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
    vec3 n=normalize(vNormal);
    float edge=1.0-clamp(dot(n,viewDirection),0.,1.);
    float fresnel=edge*edge;
    float bands = 0.84 + 0.18 * sin(vWorldPosition.y * 24.0 - uTime * 2.0);
    float pulse = uPulse;
    vec3 color = uColor * (0.18 + fresnel * 1.4 + abs(vPulse) * 0.28);
    color+=uColor*fresnel*max(dot(uLight,n),0.)*uRim*.22;
    gl_FragColor = vec4(color * bands * pulse, (0.2 + fresnel * 0.56) * uEnergy * uTransparency);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;function m({radius:e,color:a,tilt:r,speed:i,active:o,direction:t,quality:u}){let d=s.useRef(null);return l((e,l)=>{o&&d.current&&(d.current.rotation.z+=n(l)*i*t)}),c.jsxs(`group`,{ref:d,rotation:r,children:[c.jsxs(`mesh`,{children:[c.jsx(`torusGeometry`,{args:[e,.006,5,Math.max(32,Math.round(96*u))]}),c.jsx(`meshBasicMaterial`,{color:a,transparent:!0,opacity:.66,depthWrite:!1})]}),c.jsxs(`mesh`,{position:[e,0,0],children:[c.jsx(`sphereGeometry`,{args:[.022,8,6]}),c.jsx(`meshBasicMaterial`,{color:a})]})]})}function h({trim:e=0,rim:a=0,settings:r,theme:t,active:u,quality:h}){let g=s.useRef(null),_=s.useRef(null),v=s.useRef(null),y=s.useMemo(()=>new o(1,.65,0).normalize(),[]),b=s.useMemo(()=>new i(r.color),[r.color]);s.useEffect(()=>{let e=_.current?.uniforms;e&&(e.uRim.value=a*r.lightingIntensity,e.uEnergy.value=r.glowIntensity,e.uColor.value.copy(b),e.uDistortion.value=r.distortion,e.uTransparency.value=r.transparency)},[a,r.lightingIntensity,r.distortion,r.glowIntensity,r.transparency,b]),l((e,l)=>{if(!u)return;let i=n(l);if(_.current){let e=_.current.uniforms,l=e.uTime.value+=i*r.animationSpeed;e.uPulse.value=.78+.22*Math.sin(l*1.7),a&&e.uLight.value.set(Math.cos(l*.34),.65,Math.sin(l*.34)).normalize()}let o=r.rotationDirection;if(g.current&&(g.current.rotation.y+=i*r.rotationSpeed*o*.2,g.current.rotation.x+=i*r.rotationSpeed*o*.07),v.current){let e=1+Math.sin((_.current?.uniforms.uTime.value??0)*1.5)*.035;v.current.scale.setScalar(e)}});let x=r.material!==`Original`||r.wireframe&&r.wireframeIntensity>0,S=h<.65?1:h<.9?2:3,C=Math.max(20,Math.round(48*h)),w=Math.max(16,Math.round(36*h));return c.jsxs(`group`,{children:[c.jsxs(`group`,{ref:g,children:[c.jsxs(`mesh`,{visible:x,children:[c.jsx(`icosahedronGeometry`,{args:[.97,S]}),r.material===`Original`?c.jsx(d,{color:r.color,opacity:r.wireframeIntensity*.85}):c.jsx(`meshBasicMaterial`,{color:r.color,wireframe:!0,transparent:!0,opacity:r.wireframe?r.wireframeIntensity*.9:0,depthWrite:!1})]}),c.jsxs(`mesh`,{scale:.99,visible:x&&(e<7||r.material!==`Original`)&&(h>=.8||r.material!==`Original`),children:[c.jsx(`icosahedronGeometry`,{args:[.97,Math.max(1,S-1)]}),c.jsx(`meshBasicMaterial`,{color:r.secondaryColor,wireframe:!0,transparent:!0,opacity:r.wireframe?r.wireframeIntensity*.28:0,depthWrite:!1})]}),c.jsxs(`mesh`,{children:[c.jsx(`sphereGeometry`,{args:[.84,C,w]}),c.jsx(`shaderMaterial`,{ref:_,vertexShader:f,fragmentShader:p,uniforms:{uTime:{value:0},uEnergy:{value:r.glowIntensity},uColor:{value:b},uLight:{value:y},uPulse:{value:.78},uRim:{value:a*r.lightingIntensity},uDistortion:{value:r.distortion},uTransparency:{value:r.transparency}},transparent:!0,depthWrite:!1,blending:2})]}),c.jsxs(`mesh`,{scale:1.13,visible:x&&(h>=1||r.material!==`Original`),children:[c.jsx(`sphereGeometry`,{args:[.84,Math.max(16,Math.round(32*h)),Math.max(12,Math.round(24*h))]}),c.jsx(`meshBasicMaterial`,{color:r.color,wireframe:!0,transparent:!0,opacity:r.wireframe?r.wireframeIntensity*.16:0,depthWrite:!1})]})]}),c.jsx(m,{radius:1.22,color:r.secondaryColor,tilt:[.95,.3,.2],speed:.12*r.orbitSpeed,active:u,direction:r.rotationDirection,quality:h}),c.jsx(m,{radius:1.39,color:t.accent,tilt:[1.25,.5,-.5],speed:-.085*r.orbitSpeed,active:u,direction:r.rotationDirection,quality:h}),c.jsx(m,{radius:1.1,color:r.color,tilt:[.25,.95,.2],speed:.16*r.orbitSpeed,active:u,direction:r.rotationDirection,quality:h}),c.jsx(`group`,{ref:v,visible:e<7&&h>=.6,children:[1.46,1.53].map((e,l)=>c.jsxs(`mesh`,{rotation:[.7+l*.4,.3,l*.5],children:[c.jsx(`torusGeometry`,{args:[e,.0025,4,Math.max(32,Math.round(96*h))]}),c.jsx(`meshBasicMaterial`,{color:r.secondaryColor,transparent:!0,opacity:.22-l*.06,depthWrite:!1})]},e))}),c.jsx(`pointLight`,{color:r.color,intensity:r.glowIntensity*r.lightingIntensity*1.8,distance:4.5})]})}export{h as t};