import{a as e,c as t,t as n}from"./index-BEYOFpp9.js";import{J,K,M,N as ee,O,T as te,U as ne,V,Z,ct as l,d,f as re,it as u,r,rt as p,s,w,z}from"./three.module-oatMgX7O.js";import{t as _}from"./gsap-B-kaMygS.js";import{a}from"./adapters-DIU8Oo2V.js";var y=t(e(),1),b=n(),ie=`
precision highp float;

attribute float pindex;
attribute vec3 position;
attribute vec3 offset;
attribute vec2 uv;
attribute float angle;

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;

uniform float uTime;
uniform float uRandom;
uniform float uDepth;
uniform float uSize;
uniform vec2 uTextureSize;
uniform sampler2D uTexture;
uniform sampler2D uTouch;

varying vec2 vPUv;
varying vec2 vUv;


vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m; m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}


float random(float n) {
  return fract(sin(n) * 43758.5453123);
}

void main() {
  vUv = uv;

  vec2 puv = offset.xy / uTextureSize;
  vPUv = puv;

  vec4 colA = texture2D(uTexture, puv);
  float grey = colA.r * 0.21 + colA.g * 0.71 + colA.b * 0.07;

  vec3 displaced = offset;
  displaced.xy += vec2(random(pindex) - 0.5, random(offset.x + pindex) - 0.5) * uRandom;
  float rndz = (random(pindex) + snoise(vec2(pindex * 0.1, uTime * 0.1)));
  displaced.z += rndz * (random(pindex) * 2.0 * uDepth);
  displaced.xy -= uTextureSize * 0.5;

  float t = texture2D(uTouch, puv).r;
  displaced.z += t * 20.0 * rndz;
  displaced.x += cos(angle) * t * 20.0 * rndz;
  displaced.y += sin(angle) * t * 20.0 * rndz;

  float psize = (snoise(vec2(uTime, pindex) * 0.5) + 2.0);
  psize *= max(grey, 0.2);
  psize *= uSize;

  vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
  mvPosition.xyz += position * psize;
  vec4 finalPosition = projectionMatrix * mvPosition;

  gl_Position = finalPosition;
}
`,ae=`
precision highp float;

uniform sampler2D uTexture;
uniform vec3 uColor;

varying vec2 vPUv;
varying vec2 vUv;

void main() {
  vec2 uv = vUv;
  vec2 puv = vPUv;

  vec4 colA = texture2D(uTexture, puv);
  float grey = colA.r * 0.21 + colA.g * 0.71 + colA.b * 0.07;

  // Soft, feathered dot instead of a hard-edged circle.
  float radius = 0.5;
  float border = 0.45;
  float dist = radius - distance(uv, vec2(0.5));
  float t = smoothstep(0.0, border, dist);

  // Tint the greyscale value and let dimmer particles fade so tonal images
  // read as an airy field rather than a solid mass.
  vec3 rgb = vec3(grey) * uColor;
  float alpha = t * (0.35 + 0.65 * grey);

  gl_FragColor = vec4(rgb, alpha);
}
`,oe=class{size=64;maxAge=120;radius;trail=[];canvas;ctx;texture;constructor(e){this.radius=e,this.canvas=document.createElement(`canvas`),this.canvas.width=this.canvas.height=this.size,this.ctx=this.canvas.getContext(`2d`),this.ctx.fillStyle=`black`,this.ctx.fillRect(0,0,this.size,this.size),this.texture=new p(this.canvas)}easeOutSine(e,t,n,J){return n*Math.sin(e/J*(Math.PI/2))+t}addTouch(e,t){let n=0,J=this.trail[this.trail.length-1];if(J){let K=J.x-e,M=J.y-t;n=Math.min((K*K+M*M)*1e4,1)}this.trail.push({x:e,y:t,age:0,force:n})}update(){this.ctx.fillStyle=`black`,this.ctx.fillRect(0,0,this.size,this.size);for(let e=this.trail.length-1;e>=0;e--)this.trail[e].age++,this.trail[e].age>this.maxAge&&this.trail.splice(e,1);for(let e of this.trail)this.drawTouch(e);this.texture.needsUpdate=!0}drawTouch(e){let t={x:e.x*this.size,y:(1-e.y)*this.size},n;n=e.age<this.maxAge*.3?this.easeOutSine(e.age/(this.maxAge*.3),0,1,1):this.easeOutSine(1-(e.age-this.maxAge*.3)/(this.maxAge*.7),0,1,1),n*=e.force;let J=this.size*this.radius*n,K=this.ctx.createRadialGradient(t.x,t.y,J*.25,t.x,t.y,J);K.addColorStop(0,`rgba(255, 255, 255, 0.2)`),K.addColorStop(1,`rgba(0, 0, 0, 0.0)`),this.ctx.beginPath(),this.ctx.fillStyle=K,this.ctx.arc(t.x,t.y,J,0,Math.PI*2),this.ctx.fill()}};function x({src:e,allowUpload:t=!0,uploadLabel:n=`Upload image`,onUpload:p,maxDimension:x=320,className:S,background:C=`#000000`,color:h=`#ffffff`,size:T=1.2,randomness:E=1.8,depth:D=3,touchRadius:o=.15,threshold:k=34}){let A=y.useRef(null),j=y.useRef(null),v=y.useRef(null),N=y.useRef(null),[P,F]=y.useState(null),I=P??e??null,L=e=>{if(!e||!e.type.startsWith(`image/`))return;N.current&&URL.revokeObjectURL(N.current);let t=URL.createObjectURL(e);N.current=t,F(t),p?.(e)};return y.useEffect(()=>()=>{N.current&&URL.revokeObjectURL(N.current)},[]),y.useEffect(()=>{let e=A.current,t=j.current;if(!e||!t||!I)return;let n=!1,p=()=>({width:e.clientWidth||1,height:e.clientHeight||1}),a=p(),y=new Z,b=new V(50,a.width/a.height,1,1e4);b.position.z=300;let S=new r({canvas:t,antialias:!0,alpha:!0});S.setPixelRatio(1),S.setSize(a.width,a.height),S.setClearColor(0,0);let C=2*Math.tan(b.fov*Math.PI/180/2)*b.position.z,v=new d(!0),N=new z;y.add(N);let P=new J,F=new l,L=t.getBoundingClientRect(),R=null,g=null,B=null,m=null,H=0,U=0,W=e=>{if(!g||!B)return;F.x=(e.clientX-L.left)/L.width*2-1,F.y=-((e.clientY-L.top)/L.height)*2+1,P.setFromCamera(F,b);let t=P.intersectObject(g);t.length>0&&t[0].uv&&B.addTouch(t[0].uv.x,t[0].uv.y)};t.addEventListener(`pointermove`,W);let G=new u;G.setCrossOrigin(`anonymous`),G.load(I,e=>{if(n){e.dispose();return}e.minFilter=O,e.magFilter=O;let t=e.image,J=Math.max(t.width,t.height),V=J>x?x/J:1;H=Math.max(1,Math.round(t.width*V)),U=Math.max(1,Math.round(t.height*V));let Z=H*U,d=document.createElement(`canvas`);d.width=H,d.height=U;let u=d.getContext(`2d`);u.scale(1,-1),u.drawImage(t,0,0,H,U*-1);let r=Float32Array.from(u.getImageData(0,0,H,U).data),p=0;for(let e=0;e<Z;e++)r[e*4]>k&&p++;m={uTime:{value:0},uRandom:{value:1},uDepth:{value:2},uSize:{value:0},uTextureSize:{value:new l(H,U)},uTexture:{value:e},uTouch:{value:null},uColor:{value:new re(h)}};let z=new K({uniforms:m,vertexShader:ie,fragmentShader:ae,depthTest:!1,transparent:!0}),a=new te,y=new s(new Float32Array(12),3);y.setXYZ(0,-.5,.5,0),y.setXYZ(1,.5,.5,0),y.setXYZ(2,-.5,-.5,0),y.setXYZ(3,.5,-.5,0),a.setAttribute(`position`,y);let b=new s(new Float32Array(8),2);b.setXY(0,0,0),b.setXY(1,1,0),b.setXY(2,0,1),b.setXY(3,1,1),a.setAttribute(`uv`,b),a.setIndex(new s(new Uint16Array([0,2,1,2,3,1]),1));let S=new Uint16Array(p),C=new Float32Array(p*3),A=new Float32Array(p);for(let e=0,t=0;e<Z;e++)r[e*4]<=k||(C[t*3+0]=e%H,C[t*3+1]=Math.floor(e/H),S[t]=e,A[t]=Math.random()*Math.PI,t++);a.setAttribute(`pindex`,new w(S,1,!1)),a.setAttribute(`offset`,new w(C,3,!1)),a.setAttribute(`angle`,new w(A,1,!1)),R=new M(a,z),N.add(R);let j=new ne(H,U,1,1),v=new ee({color:0xffffff,wireframe:!0,depthTest:!1});v.visible=!1,g=new M(j,v),N.add(g),B=new oe(o),m.uTouch.value=B.texture,i(),_.fromTo(m.uSize,{value:.5},{value:T,duration:1}),_.to(m.uRandom,{value:E,duration:1}),_.fromTo(m.uDepth,{value:40},{value:D,duration:1.5})});let i=()=>{if(!R||!g||!U)return;let e=C/U;R.scale.set(e,e,1),g.scale.set(e,e,1)},q=()=>{a=p(),b.aspect=a.width/a.height,b.updateProjectionMatrix(),C=2*Math.tan(b.fov*Math.PI/180/2)*b.position.z,S.setSize(a.width,a.height),L=t.getBoundingClientRect(),i()},f=new ResizeObserver(q);f.observe(e),window.addEventListener(`resize`,q);let Y=!0,X=0,se=e=>{if(e-X<33.333333333333336)return;X=e;let t=Math.min(v.getDelta(),.05);B&&B.update(),m&&(m.uTime.value+=t),S.render(y,b)},c=()=>{S.setAnimationLoop(!n&&Y&&!document.hidden?se:null)},Q=new IntersectionObserver(([e])=>{Y=e.isIntersecting,c()},{rootMargin:`160px`}),$=()=>c();return Q.observe(e),document.addEventListener(`visibilitychange`,$),c(),()=>{n=!0,S.setAnimationLoop(null),Q.disconnect(),document.removeEventListener(`visibilitychange`,$),t.removeEventListener(`pointermove`,W),window.removeEventListener(`resize`,q),f.disconnect(),m&&_.killTweensOf([m.uSize,m.uRandom,m.uDepth]),R&&(R.geometry.dispose(),R.material.dispose()),g&&(g.geometry.dispose(),g.material.dispose()),B&&B.texture.dispose(),S.dispose()}},[I,h,T,E,D,o,k,x]),b.jsxs(`div`,{ref:A,className:a(`relative h-full w-full overflow-hidden`,S),style:{background:C},children:[b.jsx(`canvas`,{ref:j,className:`block h-full w-full`}),t&&b.jsxs(b.Fragment,{children:[b.jsx(`input`,{ref:v,type:`file`,accept:`image/*`,className:`hidden`,onChange:e=>{L(e.target.files?.[0]),e.target.value=``}}),b.jsxs(`button`,{type:`button`,onClick:()=>v.current?.click(),className:`group absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-white/60 backdrop-blur-sm transition-all duration-200 hover:border-white/20 hover:bg-white/10 hover:text-white/90`,children:[b.jsxs(`svg`,{width:`12`,height:`12`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2`,strokeLinecap:`round`,strokeLinejoin:`round`,"aria-hidden":`true`,children:[b.jsx(`path`,{d:`M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`}),b.jsx(`polyline`,{points:`17 8 12 3 7 8`}),b.jsx(`line`,{x1:`12`,y1:`3`,x2:`12`,y2:`15`})]}),n]})]})]})}function S(){return b.jsxs(`div`,{className:`relative h-[520px] w-full overflow-hidden rounded-xl bg-black`,children:[b.jsx(x,{src:`/play/scene6.svg`,background:`#000000`,allowUpload:!0}),b.jsx(`p`,{className:`pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-center text-xs text-white/50`,children:`Move your cursor across the particles — or upload your own image`})]})}export{S as InteractiveParticlesDemo};