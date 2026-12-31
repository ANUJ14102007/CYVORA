import{a as e,c as t,t as n}from"./index-CUNwdgVc.js";import{J as r,K as i,M as a,N as ee,O as o,T as te,U as ne,V as s,Z as c,ct as l,d as u,f as re,it as d,r as f,rt as p,s as m,w as h,z as g}from"./three.module-CB9ELfzn.js";import{t as _}from"./gsap-DRoLVGD_.js";import{a as v}from"./adapters-C6Bkcq54.js";var y=t(e(),1),b=n(),ie=`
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
`,oe=class{size=64;maxAge=120;radius;trail=[];canvas;ctx;texture;constructor(e){this.radius=e,this.canvas=document.createElement(`canvas`),this.canvas.width=this.canvas.height=this.size,this.ctx=this.canvas.getContext(`2d`),this.ctx.fillStyle=`black`,this.ctx.fillRect(0,0,this.size,this.size),this.texture=new p(this.canvas)}easeOutSine(e,t,n,r){return n*Math.sin(e/r*(Math.PI/2))+t}addTouch(e,t){let n=0,r=this.trail[this.trail.length-1];if(r){let i=r.x-e,a=r.y-t;n=Math.min((i*i+a*a)*1e4,1)}this.trail.push({x:e,y:t,age:0,force:n})}update(){this.ctx.fillStyle=`black`,this.ctx.fillRect(0,0,this.size,this.size);for(let e=this.trail.length-1;e>=0;e--)this.trail[e].age++,this.trail[e].age>this.maxAge&&this.trail.splice(e,1);for(let e of this.trail)this.drawTouch(e);this.texture.needsUpdate=!0}drawTouch(e){let t={x:e.x*this.size,y:(1-e.y)*this.size},n;n=e.age<this.maxAge*.3?this.easeOutSine(e.age/(this.maxAge*.3),0,1,1):this.easeOutSine(1-(e.age-this.maxAge*.3)/(this.maxAge*.7),0,1,1),n*=e.force;let r=this.size*this.radius*n,i=this.ctx.createRadialGradient(t.x,t.y,r*.25,t.x,t.y,r);i.addColorStop(0,`rgba(255, 255, 255, 0.2)`),i.addColorStop(1,`rgba(0, 0, 0, 0.0)`),this.ctx.beginPath(),this.ctx.fillStyle=i,this.ctx.arc(t.x,t.y,r,0,Math.PI*2),this.ctx.fill()}};function x({src:e,allowUpload:t=!0,uploadLabel:n=`Upload image`,onUpload:p,maxDimension:x=320,className:S,background:C=`#000000`,color:w=`#ffffff`,size:T=1.2,randomness:E=1.8,depth:D=3,touchRadius:O=.15,threshold:k=34}){let A=(0,y.useRef)(null),j=(0,y.useRef)(null),M=(0,y.useRef)(null),N=(0,y.useRef)(null),[P,F]=(0,y.useState)(null),I=P??e??null,L=e=>{if(!e||!e.type.startsWith(`image/`))return;N.current&&URL.revokeObjectURL(N.current);let t=URL.createObjectURL(e);N.current=t,F(t),p?.(e)};return(0,y.useEffect)(()=>()=>{N.current&&URL.revokeObjectURL(N.current)},[]),(0,y.useEffect)(()=>{let e=A.current,t=j.current;if(!e||!t||!I)return;let n=!1,p=()=>({width:e.clientWidth||1,height:e.clientHeight||1}),v=p(),y=new c,b=new s(50,v.width/v.height,1,1e4);b.position.z=300;let S=new f({canvas:t,antialias:!0,alpha:!0});S.setPixelRatio(1),S.setSize(v.width,v.height),S.setClearColor(0,0);let C=2*Math.tan(b.fov*Math.PI/180/2)*b.position.z,M=new u(!0),N=new g;y.add(N);let P=new r,F=new l,L=t.getBoundingClientRect(),R=null,z=null,B=null,V=null,H=0,U=0,W=e=>{if(!z||!B)return;F.x=(e.clientX-L.left)/L.width*2-1,F.y=-((e.clientY-L.top)/L.height)*2+1,P.setFromCamera(F,b);let t=P.intersectObject(z);t.length>0&&t[0].uv&&B.addTouch(t[0].uv.x,t[0].uv.y)};t.addEventListener(`pointermove`,W);let G=new d;G.setCrossOrigin(`anonymous`),G.load(I,e=>{if(n){e.dispose();return}e.minFilter=o,e.magFilter=o;let t=e.image,r=Math.max(t.width,t.height),s=r>x?x/r:1;H=Math.max(1,Math.round(t.width*s)),U=Math.max(1,Math.round(t.height*s));let c=H*U,u=document.createElement(`canvas`);u.width=H,u.height=U;let d=u.getContext(`2d`);d.scale(1,-1),d.drawImage(t,0,0,H,U*-1);let f=Float32Array.from(d.getImageData(0,0,H,U).data),p=0;for(let e=0;e<c;e++)f[e*4]>k&&p++;V={uTime:{value:0},uRandom:{value:1},uDepth:{value:2},uSize:{value:0},uTextureSize:{value:new l(H,U)},uTexture:{value:e},uTouch:{value:null},uColor:{value:new re(w)}};let g=new i({uniforms:V,vertexShader:ie,fragmentShader:ae,depthTest:!1,transparent:!0}),v=new te,y=new m(new Float32Array(12),3);y.setXYZ(0,-.5,.5,0),y.setXYZ(1,.5,.5,0),y.setXYZ(2,-.5,-.5,0),y.setXYZ(3,.5,-.5,0),v.setAttribute(`position`,y);let b=new m(new Float32Array(8),2);b.setXY(0,0,0),b.setXY(1,1,0),b.setXY(2,0,1),b.setXY(3,1,1),v.setAttribute(`uv`,b),v.setIndex(new m(new Uint16Array([0,2,1,2,3,1]),1));let S=new Uint16Array(p),C=new Float32Array(p*3),A=new Float32Array(p);for(let e=0,t=0;e<c;e++)f[e*4]<=k||(C[t*3+0]=e%H,C[t*3+1]=Math.floor(e/H),S[t]=e,A[t]=Math.random()*Math.PI,t++);v.setAttribute(`pindex`,new h(S,1,!1)),v.setAttribute(`offset`,new h(C,3,!1)),v.setAttribute(`angle`,new h(A,1,!1)),R=new a(v,g),N.add(R);let j=new ne(H,U,1,1),M=new ee({color:0xffffff,wireframe:!0,depthTest:!1});M.visible=!1,z=new a(j,M),N.add(z),B=new oe(O),V.uTouch.value=B.texture,K(),_.fromTo(V.uSize,{value:.5},{value:T,duration:1}),_.to(V.uRandom,{value:E,duration:1}),_.fromTo(V.uDepth,{value:40},{value:D,duration:1.5})});let K=()=>{if(!R||!z||!U)return;let e=C/U;R.scale.set(e,e,1),z.scale.set(e,e,1)},q=()=>{v=p(),b.aspect=v.width/v.height,b.updateProjectionMatrix(),C=2*Math.tan(b.fov*Math.PI/180/2)*b.position.z,S.setSize(v.width,v.height),L=t.getBoundingClientRect(),K()},J=new ResizeObserver(q);J.observe(e),window.addEventListener(`resize`,q);let Y=!0,X=0,se=e=>{if(e-X<33.333333333333336)return;X=e;let t=Math.min(M.getDelta(),.05);B&&B.update(),V&&(V.uTime.value+=t),S.render(y,b)},Z=()=>{S.setAnimationLoop(!n&&Y&&!document.hidden?se:null)},Q=new IntersectionObserver(([e])=>{Y=e.isIntersecting,Z()},{rootMargin:`160px`}),$=()=>Z();return Q.observe(e),document.addEventListener(`visibilitychange`,$),Z(),()=>{n=!0,S.setAnimationLoop(null),Q.disconnect(),document.removeEventListener(`visibilitychange`,$),t.removeEventListener(`pointermove`,W),window.removeEventListener(`resize`,q),J.disconnect(),V&&_.killTweensOf([V.uSize,V.uRandom,V.uDepth]),R&&(R.geometry.dispose(),R.material.dispose()),z&&(z.geometry.dispose(),z.material.dispose()),B&&B.texture.dispose(),S.dispose()}},[I,w,T,E,D,O,k,x]),(0,b.jsxs)(`div`,{ref:A,className:v(`relative h-full w-full overflow-hidden`,S),style:{background:C},children:[(0,b.jsx)(`canvas`,{ref:j,className:`block h-full w-full`}),t&&(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)(`input`,{ref:M,type:`file`,accept:`image/*`,className:`hidden`,onChange:e=>{L(e.target.files?.[0]),e.target.value=``}}),(0,b.jsxs)(`button`,{type:`button`,onClick:()=>M.current?.click(),className:`group absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-white/60 backdrop-blur-sm transition-all duration-200 hover:border-white/20 hover:bg-white/10 hover:text-white/90`,children:[(0,b.jsxs)(`svg`,{width:`12`,height:`12`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2`,strokeLinecap:`round`,strokeLinejoin:`round`,"aria-hidden":`true`,children:[(0,b.jsx)(`path`,{d:`M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`}),(0,b.jsx)(`polyline`,{points:`17 8 12 3 7 8`}),(0,b.jsx)(`line`,{x1:`12`,y1:`3`,x2:`12`,y2:`15`})]}),n]})]})]})}function S(){return(0,b.jsxs)(`div`,{className:`relative h-[520px] w-full overflow-hidden rounded-xl bg-black`,children:[(0,b.jsx)(x,{src:`/play/scene6.svg`,background:`#000000`,allowUpload:!0}),(0,b.jsx)(`p`,{className:`pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-center text-xs text-white/50`,children:`Move your cursor across the particles — or upload your own image`})]})}export{S as InteractiveParticlesDemo};