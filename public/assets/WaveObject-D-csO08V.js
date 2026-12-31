import{o as e}from"./rolldown-runtime-DUjHZjTj.js";import{l as t}from"./vendor-r3f-CRxCoeT4.js";import{a as n,t as r}from"./vendor-react-B7vOBIP-.js";import{U as i}from"./vendor-three-DYovrwfO.js";import{n as a}from"./Scene3D-DNnsSeNu.js";var o=e(n(),1),s=r(),c=`
  uniform float uTime;
  uniform float uDistortion;
  varying vec2 vUv;
  varying float vHeight;
  void main() {
    vUv = uv;
    vec3 displaced = position;
    float wave = sin(position.x * 4.0 + uTime * 1.4) * cos(position.y * 3.2 - uTime);
    displaced.z += wave * 0.24 * uDistortion;
    vHeight = wave;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`,l=`
  uniform vec3 uColor;
  uniform vec3 uAccent;
  uniform float uEnergy;
  uniform float uTransparency;
  varying vec2 vUv;
  varying float vHeight;
  void main() {
    float grid = step(0.972, fract(vUv.x * 28.0)) + step(0.972, fract(vUv.y * 28.0));
    float line = clamp(grid, 0.0, 1.0);
    vec3 color = mix(uColor, uAccent, clamp(vHeight * 0.8 + 0.5, 0.0, 1.0));
    float alpha = (0.18 + line * 0.48 + abs(vHeight) * 0.15) * uTransparency;
    gl_FragColor = vec4(color * (0.65 + line * uEnergy), alpha);
  }
`;function u({settings:e,active:n,quality:r}){let u=(0,o.useRef)(null),d=(0,o.useMemo)(()=>new i(e.color),[e.color]),f=(0,o.useMemo)(()=>new i(e.secondaryColor),[e.secondaryColor]);(0,o.useEffect)(()=>{let t=u.current?.uniforms;t&&(t.uColor.value.copy(d),t.uAccent.value.copy(f),t.uEnergy.value=e.glowIntensity,t.uTransparency.value=e.transparency)},[f,d,e.glowIntensity,e.transparency]),t((t,r)=>{n&&u.current&&(u.current.uniforms.uTime.value+=a(r)*e.animationSpeed)});let p=Math.max(20,Math.round(56*r)),m=Math.max(16,Math.round(48*r));return(0,s.jsxs)(`mesh`,{rotation:[-.22,0,0],children:[(0,s.jsx)(`planeGeometry`,{args:[3,2.4,p,m]}),(0,s.jsx)(`shaderMaterial`,{ref:u,vertexShader:c,fragmentShader:l,uniforms:{uDistortion:{value:e.distortion},uTime:{value:0},uColor:{value:d},uAccent:{value:f},uEnergy:{value:e.glowIntensity},uTransparency:{value:e.transparency}},transparent:!0,side:2,depthWrite:!1})]})}export{u as default};