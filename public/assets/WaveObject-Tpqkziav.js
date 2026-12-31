import{o}from"./rolldown-runtime-DUjHZjTj.js";import{l}from"./vendor-r3f-45hILG2E.js";import{a,t}from"./vendor-react-hTeKhK4s.js";import{U as i}from"./vendor-three-BkSFlTer.js";import{n}from"./Scene3D-BhohX8Ry.js";var e=o(a(),1),s=t(),c=`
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
`,r=`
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
`;function u({settings:o,active:a,quality:t}){let u=e.useRef(null),d=e.useMemo(()=>new i(o.color),[o.color]),f=e.useMemo(()=>new i(o.secondaryColor),[o.secondaryColor]);e.useEffect(()=>{let l=u.current?.uniforms;l&&(l.uColor.value.copy(d),l.uAccent.value.copy(f),l.uEnergy.value=o.glowIntensity,l.uTransparency.value=o.transparency)},[f,d,o.glowIntensity,o.transparency]),l((l,t)=>{a&&u.current&&(u.current.uniforms.uTime.value+=n(t)*o.animationSpeed)});let p=Math.max(20,Math.round(56*t)),m=Math.max(16,Math.round(48*t));return s.jsxs(`mesh`,{rotation:[-.22,0,0],children:[s.jsx(`planeGeometry`,{args:[3,2.4,p,m]}),s.jsx(`shaderMaterial`,{ref:u,vertexShader:c,fragmentShader:r,uniforms:{uDistortion:{value:o.distortion},uTime:{value:0},uColor:{value:d},uAccent:{value:f},uEnergy:{value:o.glowIntensity},uTransparency:{value:o.transparency}},transparent:!0,side:2,depthWrite:!1})]})}export{u as default};