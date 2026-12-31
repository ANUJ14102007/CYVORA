import{a as e,c as t,t as n}from"./index-CUNwdgVc.js";import{B as r,M as i,O as a,Q as o,U as s,Z as c,ct as l,it as u,r as d,rt as f,u as p}from"./three.module-CB9ELfzn.js";import{t as m}from"./gsap-DRoLVGD_.js";import{a as h}from"./adapters-C6Bkcq54.js";var g=t(e(),1),_=n(),v=[{title:`Goku`,description:`The Earth's greatest defender. Constantly pushing past his limits to achieve new heights like Ultra Instinct.`,image:`/play/scene4.svg`},{title:`Luffy`,description:`Captain of the Straw Hat Pirates. The Sun God Nika who brings smiles and liberates the seas with Gear 5.`,image:`/play/scene4.svg`},{title:`Naruto`,description:`The Hero of the Hidden Leaf. Wielding the massive power of the Nine-Tails and Six Paths Sage Mode.`,image:`/play/scene7.svg`},{title:`Ichigo`,description:`The Substitute Soul Reaper. Combining Hollow, Quincy, and Soul Reaper powers for an unstoppable True Bankai.`,image:`/play/scene1.svg`},{title:`Zoro`,description:`The King of Hell. Master of the Three Sword Style, cutting through anything with terrifying conqueror's haki.`,image:`/play/scene0.svg`},{title:`Aizen`,description:`The ultimate mastermind. Standing at the pinnacle of power with his terrifying spiritual pressure and illusions.`,image:`/play/scene5.svg`},{title:`Vegeta`,description:`The proud Prince of all Saiyans. Fueled by his rivalry with Goku and his unyielding royal pride.`,image:`/play/scene2.svg`},{title:`Gohan`,description:`Possesses hidden potential that surpasses even his father. When pushed to the edge, the Beast awakens.`,image:`/play/scene3.svg`},{title:`Broly`,description:`A mutant Saiyan of pure, unstoppable rage. His legendary power grows continuously during combat.`,image:`/play/scene6.svg`},{title:`Frieza`,description:`The tyrannical emperor of Universe 7. A ruthless conqueror who always returns with a new, terrifying form.`,image:`/play/scene7.svg`}],y=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,b=`
uniform sampler2D uTexCurrent;
uniform sampler2D uTexNext;
uniform float uProgress;
uniform vec2 uResolution;
uniform vec2 uImageRes;
uniform float uWaveFreq;
uniform float uWavePow;
uniform float uWaveWidth;
uniform float uFalloff;
uniform float uBoostStrength;
uniform float uCrossfadeWidth;
uniform float uMobile;

varying vec2 vUv;

vec2 getImageUv(vec2 uv, vec2 screenRes, vec2 imgRes, vec2 boxMin, vec2 boxMax) {
  vec2 boxUv = (uv - boxMin) / (boxMax - boxMin);
  vec2 boxSize = (boxMax - boxMin) * screenRes;
  float boxAspect = boxSize.x / boxSize.y;
  float imgAspect = imgRes.x / imgRes.y;
  vec2 scale = vec2(1.0);
  if (boxAspect > imgAspect) {
    scale.y = imgAspect / boxAspect;
  } else {
    scale.x = boxAspect / imgAspect;
  }
  return (boxUv - 0.5) * scale + 0.5;
}

bool isInsideBox(vec2 uv, vec2 boxMin, vec2 boxMax) {
  return uv.x >= boxMin.x && uv.x <= boxMax.x && uv.y >= boxMin.y && uv.y <= boxMax.y;
}

void main() {
  vec2 boxMin = mix(vec2(0.25, 0.175), vec2(0.0), uMobile);
  vec2 boxMax = mix(vec2(0.75, 0.825), vec2(1.0), uMobile);

  float aspectRatio = uResolution.y / uResolution.x;
  vec2 coord = vec2(vUv.x, vUv.y * aspectRatio);
  vec2 center = vec2(0.5, 0.5 * aspectRatio);
  
  float dist = distance(coord, center);
  float time = uProgress;

  vec2 displaced = coord;
  float brightness = 0.0;
  float blend = 0.0;

  if (time > 0.001) {
    float trailing = dist - time;
    if (trailing < uWaveWidth && trailing < 0.0) {
      float age = -trailing;
      float decay = exp(-age * uFalloff);
      float wave = sin(age * uWaveFreq) * decay;
      vec2 direction = normalize(coord - center);
      displaced += direction * wave * uWavePow;
      brightness = abs(wave) * uBoostStrength * decay;
    }
    blend = smoothstep(0.0, uCrossfadeWidth, -trailing);
  }
  
  vec2 finalUv = vec2(displaced.x, displaced.y / aspectRatio);
  vec2 imageUv = getImageUv(finalUv, uResolution, uImageRes, boxMin, boxMax);
  
  vec4 currentColor = texture2D(uTexCurrent, imageUv);
  vec4 nextColor = texture2D(uTexNext, imageUv);

  vec4 color = mix(currentColor, nextColor, blend);
  color.rgb += color.rgb * brightness;

  if (!isInsideBox(finalUv, boxMin, boxMax)) {
    color = vec4(0.0);
  }

  gl_FragColor = color;
}
`,x={waveFreq:25,wavePow:.035,waveWidth:.5,falloff:10,boostStrength:.5,crossfadeWidth:.05,duration:1.2,endValue:1,ease:`power2.inOut`};function S({className:e,slides:t=v}){let n=(0,g.useRef)(null),S=(0,g.useRef)(null),C=(0,g.useRef)(null),[w,T]=(0,g.useState)(0),[E,D]=(0,g.useState)(!1),O=(0,g.useRef)(null),k=(0,g.useRef)([]),A=(0,g.useRef)(!1),j=e=>e.split(``).map((e,t)=>(0,_.jsx)(`span`,{className:`inline-block overflow-hidden relative`,children:(0,_.jsx)(`span`,{className:`char inline-block will-change-transform relative`,children:e===` `?`\xA0`:e})},t));(0,g.useEffect)(()=>{if(!S.current||!n.current)return;let e=new c,h=new r(-.5,.5,.5,-.5,.01,10);h.position.z=1;let g=new d({canvas:S.current,antialias:!0,alpha:!0});g.setPixelRatio(Math.min(window.devicePixelRatio,2)),g.setClearColor(0,0);let _=new u;_.setCrossOrigin(`anonymous`),new Promise(e=>{_.load(t[0].image,t=>{t.minFilter=a,t.magFilter=a,t.wrapS=p,t.wrapT=p,e(t)},void 0,t=>{console.error(`Failed to load first texture`,t),e(new f)})}).then(r=>{let c=t.map((e,t)=>{if(t===0)return r;let n=_.load(e.image);return n.minFilter=a,n.magFilter=a,n.wrapS=p,n.wrapT=p,n});k.current=c;let u=n.current.clientWidth,d=n.current.clientHeight,f=u<1e3,v=r.image?.width||1920,S=r.image?.height||1080,w=new o({vertexShader:y,fragmentShader:b,uniforms:{uTexCurrent:{value:c[0]},uTexNext:{value:c[1%t.length]},uProgress:{value:0},uResolution:{value:new l(u,d)},uImageRes:{value:new l(v,S)},uWaveFreq:{value:x.waveFreq},uWavePow:{value:x.wavePow},uWaveWidth:{value:x.waveWidth},uFalloff:{value:x.falloff},uBoostStrength:{value:x.boostStrength},uCrossfadeWidth:{value:x.crossfadeWidth},uMobile:{value:+!!f}},transparent:!0});O.current=w;let T=new s(1,1),E=new i(T,w);e.add(E);let A=()=>{if(!n.current)return;let e=n.current.clientWidth,t=n.current.clientHeight;g.setSize(e,t),w.uniforms.uResolution.value.set(e,t),w.uniforms.uMobile.value=+(e<1e3);let r=t/e,i=.5,a=.5*r;x.endValue=Math.sqrt(i*i+a*a)+x.waveWidth,x.duration=e<=1e3?.9:1.2};A(),window.addEventListener(`resize`,A),m.ticker.add(()=>{g.render(e,h)}),D(!0);let j=m.context(()=>{let e=document.querySelectorAll(`.char`);m.fromTo(e,{y:`100%`},{y:`0%`,duration:.8,stagger:.025,ease:`power2.out`})},C);return()=>{window.removeEventListener(`resize`,A),m.ticker.remove(()=>g.render(e,h)),g.dispose(),T.dispose(),w.dispose(),j.revert()}})},[t]);let M=()=>{if(A.current||!O.current||!k.current.length)return;A.current=!0;let e=(w+1)%t.length,n=C.current?.querySelectorAll(`.char`);m.timeline({onComplete:()=>{T(e),setTimeout(()=>{let e=C.current?.querySelectorAll(`.char`);e&&(m.set(e,{y:`100%`}),m.to(e,{y:`0%`,duration:.5,stagger:.015,ease:`power3.out`}))},50)}}).to(n||[],{y:`-100%`,duration:.3,stagger:.01,ease:`power2.in`});let r=O.current;r.uniforms.uTexNext.value=k.current[e],m.to(r.uniforms.uProgress,{value:x.endValue,duration:x.duration,ease:x.ease,onComplete:()=>{r.uniforms.uTexCurrent.value=k.current[e],r.uniforms.uProgress.value=0,A.current=!1}})};return(0,g.useEffect)(()=>{if(!E)return;let e=setTimeout(()=>{M()},5e3);return()=>clearTimeout(e)},[w,E]),(0,_.jsxs)(`div`,{ref:n,className:h(`slider relative w-full h-full min-h-[600px] overflow-hidden bg-[#e0ddcf] dark:bg-black cursor-pointer`,e),onClick:M,children:[(0,_.jsx)(`canvas`,{ref:S,className:`block w-full h-full absolute inset-0 z-0`}),(0,_.jsx)(`div`,{ref:C,className:`slide-content absolute inset-0 w-full h-full mix-blend-difference select-none pointer-events-none z-[2]`,style:{opacity:+!!E,transition:`opacity 0.5s ease`},children:(0,_.jsx)(`div`,{className:`slide-title absolute top-1/2 left-12 -translate-y-1/2 w-max text-white max-[1000px]:top-1/2 max-[1000px]:left-1/2 max-[1000px]:-translate-x-1/2 max-[1000px]:-translate-y-1/2`,children:(0,_.jsx)(`h1`,{className:`text-[clamp(2rem,4vw,6rem)] font-medium tracking-[-0.02em] leading-tight`,children:j(t[w].title)})})})]})}export{S as RippleDisplacementSlider,S as default};