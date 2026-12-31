import{a as e,c as t,t as n}from"./index-BEYOFpp9.js";import{i as $,n as i,r as a,t as o}from"./react-three-fiber.esm-MSyC8ae7.js";import{O as s,S as c,ct as l,g,it as d,rt as f,ut as T,y}from"./three.module-oatMgX7O.js";import{t as C}from"./extends-B6me3CKG.js";import{n as u,t as b}from"./microtask-DDKW2Af6.js";import{n as v,t as m}from"./scroll-timeline-QzH4j834.js";import{_,a as x,c as S,d as ee,h,i as te,n as w,p,u as ne}from"./value-BigE9NXb.js";import{a as re,d as ie,h as E,i as ae,l as oe,o as se,p as ce,r as D,s as le,t as ue}from"./resolve-elements-uJ-ZDU8Z.js";import{n as de,t as et}from"./use-isomorphic-effect-ViPjujHA.js";import{a as O}from"./adapters-DIU8Oo2V.js";function tt(e,t,n){let{factory:r,keyframes:i,times:a,ease:o,duration:s}=n,c=p(s),l=e=>e&&le()?S(e,c):`ease-out`,g=Array.isArray(o),d=g?o.map(l):l(o),f={[t]:i,offset:a};g&&(f.easing=d);let T=ie(e,f,{duration:c,easing:g?`linear`:d,fill:`both`});T.onfinish=()=>{ce(e,t,i[i.length-1]),T.cancel()};let y={attachTimeline({timeline:e,onAttach:t,observe:n}){return T.onfinish=null,e&&m()?(T.timeline=e,t?.(T),h):n(y)},pause:()=>T.pause(),set time(e){T.currentTime=p(e)},iterationDuration:s,cancel(){T.onfinish=null;try{T.cancel()}catch{}}};oe(y,{element:e,name:t,keyframes:i,times:a,ease:o,duration:c});let C=r(y);return()=>{C(),y.cancel()}}var k=new WeakMap,A,j=(e,t)=>re(e)&&`getBBox`in e?e.getBBox()[t]:e[t===`width`?`offsetWidth`:`offsetHeight`],nt=e=>e.forEach(({target:e,borderBoxSize:t})=>{let n=t?.[0];k.get(e)?.forEach(t=>{t(e,{get width(){return n?n.inlineSize:j(e,`width`)},get height(){return n?n.blockSize:j(e,`height`)}})})}),M=new Set,N=()=>{let e={get width(){return window.innerWidth},get height(){return window.innerHeight}};M.forEach(t=>t(e))};function P(e,t){return D(typeof e==`function`?function(e){return M.add(e),window.addEventListener(`resize`,N),()=>{M.delete(e),M.size||window.removeEventListener(`resize`,N)}}(e):function(e,t){!A&&typeof ResizeObserver<`u`&&(A=new ResizeObserver(nt));let n=ue(e);return n.forEach(e=>{let n=k.get(e);n||(n=new Set,k.set(e,n)),n.add(t),A?.observe(e)}),()=>{n.forEach(e=>{let n=k.get(e);n.delete(t),n.size||A?.unobserve(e)})}}(e,t))}var rt=50,F=()=>({current:0,offset:[],progress:0,scrollLength:0,targetOffset:0,targetLength:0,containerLength:0,velocity:0}),I=()=>({time:0,x:F(),y:F()}),L={x:{length:`Width`,position:`Left`},y:{length:`Height`,position:`Top`}},R=new WeakMap;function it(e,t,n,r){let i=n[t],{length:a,position:o}=L[t],s=i.current,c=n.time,l=e[`scroll${o}`];i.current=l&&function(e,t){let n=e===document.scrollingElement,r=n&&document.body||e,i=R.get(r);i||R.set(r,i=getComputedStyle(r));let{writingMode:a,flexDirection:o}=i,s=t===`x`!==/^[vs]/.test(a);return(s?i.direction===`rtl`!=(a===`sideways-lr`):a.endsWith(`rl`))!==(!n&&i.display.includes(`flex`)&&(s===(o[0]===`c`)?i.flexWrap:o).endsWith(`reverse`))}(e,t)?-l:l,i.containerLength=e[`client${a}`],i.targetLength=e[`scroll${a}`],i.scrollLength=i.targetLength-i.containerLength,i.offset.length=0,i.offset[0]=0,i.offset[1]=i.scrollLength,i.progress=_(0,1,E(0,i.scrollLength,i.current));let g=r-c;i.velocity=g>rt?0:ee(i.current-s,g)}var z={start:0,center:.5,end:1};function B(e,t,n=0){let r=0;if(e in z&&(e=z[e]),typeof e==`string`){let t=parseFloat(e);e.endsWith(`px`)?r=t:e.endsWith(`%`)?e=t/100:e.endsWith(`vw`)?r=t/100*document.documentElement.clientWidth:e.endsWith(`vh`)?r=t/100*document.documentElement.clientHeight:e=t}return typeof e==`number`&&(r=t*e),n+r}function V(e,t,n,r){let i=0,a=0;if(typeof e==`string`){let t=e.trim().split(` `);i=t[0],a=t[1]??(i in z?i:0)}else Array.isArray(e)?(i=e[0],a=e[1]):typeof e==`number`&&(i=a=e);return B(i,n,r)-B(a,t)}var H={All:[[0,0],[1,1]]};function at(e,t){let n=e.length-1;if(n<1)return 0;let r=e[0]>e[n],i=t=>e[r?n-t:t];if(e[0]===e[1]&&t<i(0))return+!!r;let a=0;for(;a<n-1&&t>=i(a+1);)a++;let o=(a+E(i(a),i(a+1),t))/n;return r?1-o:o}function ot(e,{offset:t=H.All}){for(let n in L){let r=e[n];r.offset.length=0;for(let e=0;e<t.length;e++)r.offset[e]=V(t[e],r.containerLength,r.targetLength,r.targetOffset);r.progress=_(0,1,at(r.offset,r.current))}}function st(e,t,n=new Map){let r=n.get(e);if(r)return r;let i={x:0,y:0},a;if(e===t)return i;if(n.set(e,i),se(e))i.x=e.offsetLeft,i.y=e.offsetTop,a=e.offsetParent;else if(e.tagName===`svg`){a=e.parentElement;let t=e.getBoundingClientRect(),n=a.getBoundingClientRect();i.x=t.left-n.left,i.y=t.top-n.top}else if(e instanceof SVGGraphicsElement){let t=e.getBBox();i.x=t.x,i.y=t.y,a=e.ownerSVGElement}if(a){let e=st(a,t,n);i.x+=e.x,i.y+=e.y}return i}function ct(e,t,n,r={}){let{target:i}=r;return{measure:(t,a)=>{if(n!==t){n.time=t.time;for(let e in L){let r=n[e],{offset:i}=r;Object.assign(r,t[e]),r.offset=i}if(i&&i!==e){let t=st(i,e,a),r=function(e){return`getBBox`in e&&e.tagName!==`svg`?e.getBBox():{width:e.clientWidth,height:e.clientHeight}}(i);n.x.targetOffset=t.x,n.y.targetOffset=t.y,n.x.targetLength=r.width,n.y.targetLength=r.height}ot(n,r)}},notify:()=>t(n)}}var U=new WeakMap;function W(e,{container:t=document.scrollingElement,trackContentSize:n=!1,...r}={}){if(!t)return h;let i=U.get(t);i||U.set(t,i=function(e){let t=new Set,n=I(),r=()=>{{let t=e,r=n,i=ne.timestamp;for(let e in L)it(t,e,r,i);r.time=i}let r=new Map;for(let e of t)e.measure(n,r);x.preUpdate(i)},i=()=>{for(let e of t)e.notify()},a=()=>x.read(r),o=e===document.scrollingElement?window:e;window.addEventListener(`resize`,a);let s=e!==document.documentElement&&P(e,a);return o.addEventListener(`scroll`,a),a(),{info:n,handlers:t,listener:a,numTracking:0,stop:()=>{o.removeEventListener(`scroll`,a),s&&s(),window.removeEventListener(`resize`,a)}}}(t));let{handlers:a,listener:o}=i,s=ct(t,e,r.target||r.offset?I():i.info,r);if(a.add(s),n&&!i.numTracking++){let{scrollWidth:e,scrollHeight:n}=t;i.checkSize=x.read(()=>{let r=t.scrollWidth,i=t.scrollHeight;(e!==r||n!==i)&&(o(),e=r,n=i)},!0)}return x.read(o,!1,!0),()=>{te(o),a.delete(s)&&(n&&!--i.numTracking&&te(i.checkSize),a.size||(U.delete(t),i.stop()))}}var G=new Map;function lt({container:e,target:t,axis:n}){let r=G.get(e);r||(r=new Map,G.set(e,r));let i=t??`self`,a=r.get(i);return a||(a={},r.set(i,a)),a[n]||(a[n]=t?new ViewTimeline({subject:t,axis:n}):new ScrollTimeline({source:e,axis:n}))}var ut=e=>{if(/v/u.test(e))return[];let t=V(e,0,0,0);return[V(e,0,1,0)-t,t-V(e,1,0,0),t]},K=([e,t,n])=>!n&&(t===0||t===1)&&`${t?`entry`:`exit`}-crossing ${e*100}%`;function dt(e=H.All){if(e.length!==2)return;let[t,n]=e.map(ut),r=[K(t),K(n)],i=n[0]-t[0],a=t[1]-n[1];if(r[0]&&r[1]&&(i||a))return{points:r,a:i,b:a,cover:!t[0]&&i===1&&a===1}}function en(e,{axis:t=`y`,source:n,container:r=document.scrollingElement,...i}={}){if(!r)return h;let a={axis:t,container:n||r,...i};if(typeof e==`function`){let n=ae(e);return D(W(e=>n(e[t].progress,e),a))}return D(function(e,t){let{target:n,container:r,axis:i}=t,a=n&&dt(t.offset),o=function(e){return typeof window>`u`?!1:e?v():m()}(n)&&(n?!!a:!t.offset),s=new Map,c=new Set,l,g=!1,d=(e,t)=>{let[n,r]=a.points;t.effect.updateTiming({direction:g?e===`normal`?`reverse`:`alternate-reverse`:e}),Object.assign(t,{rangeStart:g?r:n,rangeEnd:g?n:r}),t.play()},f=[e.attachTimeline({get timeline(){return o?lt(t):void 0},onAttach:a&&(e=>{let t=e.effect.getTiming().direction;s.set(e,t),d(t,e)}),observe:e=>(e.pause(),c.add(e),l||=W(e=>{c.forEach(t=>{t.time=t.iterationDuration*e[i].progress})},t),()=>c.delete(e))})];if(o&&a){let{a:e,b:t}=a,o=i===`y`?`clientHeight`:`clientWidth`,c=()=>{g!==(g=e*n[o]+t*r[o]<0)&&s.forEach(d)};c(),e*t<0&&f.push(P(c),P([n,r],c))}return()=>{f.forEach(e=>e()),l?.()}}(e,a))}var q=t(e(),1),J=t(e()),tn=()=>({scrollX:w(0),scrollY:w(0),scrollXProgress:w(0),scrollYProgress:w(0),scrollXLength:w(0),scrollYLength:w(0)}),Y=e=>!!e&&!e.current,nn=(e,{container:t,target:n,...r})=>en(e,{...r,container:t?.current||void 0,target:n?.current||void 0});function rn(e,t){let{container:n,target:r}=t;return{bind:tt,factory:i=>{let a,o=()=>{Y(n)||Y(r)?u.read(o):a=nn(i,{...t,axis:e})};return u.read(o),()=>{b(o),a?.()}},times:[0,1],keyframes:[0,1],ease:e=>e,duration:1}}function an(e={}){let{container:t,target:n,offset:r}=e,i=de(tn);(function(e,t){return typeof window>`u`?!1:e?v()&&!!dt(t):m()&&!t})(n,r)&&(i.scrollXProgress.accelerate=rn(`x`,e),i.scrollYProgress.accelerate=rn(`y`,e));let a=q.useRef(!1),o=[t,n,JSON.stringify(r)],s=()=>nn((e,{x:t,y:n})=>{i.scrollX.set(t.current),i.scrollXProgress.set(t.progress),i.scrollXLength.set(t.scrollLength),i.scrollY.set(n.current),i.scrollYProgress.set(n.progress),i.scrollYLength.set(n.scrollLength)},e);return et(()=>{if(a.current=Y(t)||Y(n),!a.current)return s()},o),q.useEffect(()=>{if(!a.current)return;let e,r=()=>{let r=Y(t),i=Y(n);!r&&!i&&(e=s())};return u.read(r),()=>{b(r),e?.()}},o),i}var X=e=>e===Object(e)&&!Array.isArray(e)&&typeof e!=`function`;function Z(e,t){let n=$(e=>e.gl),r=a(d,X(e)?Object.values(e):e);return J.useLayoutEffect(()=>{t?.(r)},[t]),J.useEffect(()=>{if(`initTexture`in n){let e=[];Array.isArray(r)?e=r:r instanceof f?e=[r]:X(r)&&(e=Object.values(r)),e.forEach(e=>{e instanceof f&&n.initTexture(e)})}},[n,r]),J.useMemo(()=>{if(X(e)){let t={},n=0;for(let i in e)t[i]=r[n++];return t}return r},[e,r])}Z.preload=e=>a.preload(d,e),Z.clear=e=>a.clear(d,e);var on=J.forwardRef(({envMap:e,resolution:t=256,frames:n=1/0,children:r,makeDefault:a,...o},l)=>{let d=$(({set:e})=>e),f=$(({camera:e})=>e),u=$(({size:e})=>e),b=J.useRef(null);J.useImperativeHandle(l,()=>b.current,[]);let v=J.useRef(null),m=function(e,t,n){let r=$(e=>e.size),i=$(e=>e.viewport),a=typeof e==`number`?e:r.width*i.dpr,o=r.height*i.dpr,l=(typeof e==`number`?n:e)||{},{samples:d=0,depth:f,...C}=l,u=f??l.depthBuffer,b=J.useMemo(()=>{let e=new T(a,o,{minFilter:s,magFilter:s,type:c,...C});return u&&(e.depthTexture=new g(a,o,y)),e.samples=d,e},[]);return J.useLayoutEffect(()=>{b.setSize(a,o),d&&(b.samples=d)},[d,b,a,o]),J.useEffect(()=>()=>b.dispose(),[]),b}(t);J.useLayoutEffect(()=>{o.manual||b.current.updateProjectionMatrix()},[u,o]),J.useLayoutEffect(()=>{b.current.updateProjectionMatrix()}),J.useLayoutEffect(()=>{if(a){let e=f;return d(()=>({camera:b.current})),()=>d(()=>({camera:e}))}},[b,a,d]);let _=0,x=null,S=(e=>typeof e==`function`)(r);return i(t=>{S&&(n===1/0||_<n)&&(v.current.visible=!1,t.gl.setRenderTarget(m),x=t.scene.background,e&&(t.scene.background=e),t.gl.render(t.scene,b.current),t.scene.background=x,t.gl.setRenderTarget(null),v.current.visible=!0,_++)}),J.createElement(J.Fragment,null,J.createElement(`orthographicCamera`,C({left:u.width/-2,right:u.width/2,top:u.height/2,bottom:u.height/-2,ref:b},o),!S&&r),J.createElement(`group`,{ref:v},S&&r(m.texture)))}),Q=n(),sn=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,cn=`
  uniform sampler2D uTexture;
  uniform vec2 uResolution;
  uniform vec2 uImageResolution;
  uniform float uDissolve;
  uniform vec2 uCenter;
  uniform float uTime;
  uniform float uGrayscale;
  uniform float uEdgeIntensity;
  uniform float uEdgeBrightness;
  varying vec2 vUv;

  mat3 sobelX = mat3(
    -1.0, 0.0, 1.0,
    -2.0, 0.0, 2.0,
    -1.0, 0.0, 1.0
  );

  mat3 sobelY = mat3(
    -1.0, -2.0, -1.0,
     0.0,  0.0,  0.0,
     1.0,  2.0,  1.0
  );

  float getLuminance(vec3 color) {
    return dot(color, vec3(0.299, 0.587, 0.114));
  }

  float sobel(sampler2D tex, vec2 uv, vec2 texelSize) {
    float gx = 0.0;
    float gy = 0.0;

    for (int i = -1; i <= 1; i++) {
      for (int j = -1; j <= 1; j++) {
        vec2 offset = vec2(float(i), float(j)) * texelSize;
        float lum = getLuminance(texture2D(tex, uv + offset).rgb);
        gx += lum * sobelX[i + 1][j + 1];
        gy += lum * sobelY[i + 1][j + 1];
      }
    }

    return sqrt(gx * gx + gy * gy);
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    float frequency = 1.0;
    
    for (int i = 0; i < 5; i++) {
      value += amplitude * noise(p * frequency);
      amplitude *= 0.5;
      frequency *= 2.0;
    }
    
    return value;
  }

  void main() {
    vec2 ratio = vec2(
      min((uResolution.x / uResolution.y) / (uImageResolution.x / uImageResolution.y), 1.0),
      min((uResolution.y / uResolution.x) / (uImageResolution.y / uImageResolution.x), 1.0)
    );

    vec2 uv = vec2(
      vUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
      vUv.y * ratio.y + (1.0 - ratio.y) * 0.5
    );

    vec4 texColor = texture2D(uTexture, uv);
    
    float gray = getLuminance(texColor.rgb);
    vec3 grayscaleColor = vec3(gray);
    texColor.rgb = mix(texColor.rgb, grayscaleColor, uGrayscale);
    
    vec2 centeredUv = vUv - uCenter;
    float aspect = uResolution.x / uResolution.y;
    centeredUv.x *= aspect;
    float dist = length(centeredUv);
    
    float angle = atan(centeredUv.y, centeredUv.x);
    
    float noiseScale = 6.0;
    vec2 pixelatedUv = floor(vUv * uResolution / noiseScale) * noiseScale / uResolution;
    float blockNoise = fbm(pixelatedUv * 100.0) * 0.15;
    
    float angularNoise = fbm(vec2(angle * 5.0, 0.0)) * 0.15;
    
    float totalNoise = blockNoise + angularNoise;
    float noisyDist = dist + totalNoise;
    
    float maxDist = length(vec2(aspect * 0.5, 0.5));
    float normalizedDist = noisyDist / maxDist;
    
    float dissolveThreshold = uDissolve * 1.5; 
    
    vec2 texelSize = 1.0 / uResolution;
    float edge = sobel(uTexture, uv, texelSize);
    
    edge = pow(edge, 0.7) * 2.0;
    edge = clamp(edge, 0.0, 1.0);
    
    float dissolveMask = smoothstep(dissolveThreshold - 0.03, dissolveThreshold, normalizedDist);
    
    vec3 edgeColor = vec3(1.0, 1.0, 1.0);
    
    vec3 baseColor = mix(texColor.rgb, vec3(0.0), uGrayscale);
    vec3 finalColor = baseColor;
    
    float edgeGlowIntensity = uEdgeIntensity * 2.0;
    float edgeGlow = edge * edgeGlowIntensity * (1.0 + uGrayscale * 3.0);
    finalColor += edgeColor * edgeGlow * uEdgeBrightness;
    
    float edgeZoneWidth = 0.15 * (1.0 - uDissolve) + 0.02;
    float edgeZone = smoothstep(dissolveThreshold - edgeZoneWidth, dissolveThreshold - edgeZoneWidth + 0.04, normalizedDist) * 
                     smoothstep(dissolveThreshold + 0.02, dissolveThreshold - 0.02, normalizedDist);
    float sparkle = hash(floor(vUv * uResolution / 4.0)) * edgeZone;
    
    float edgeBrightness = (1.0 - uDissolve) * uEdgeBrightness * (1.0 + uGrayscale * 2.0);
    finalColor += vec3(sparkle * 3.0 * edgeBrightness);
    
    float alpha = dissolveMask * texColor.a;

    gl_FragColor = vec4(finalColor, alpha);
  }
`,ln=`
  uniform sampler2D uTexture;
  uniform vec2 uResolution;
  uniform vec2 uImageResolution;
  uniform float uDissolve;
  uniform vec2 uCenter;
  uniform float uTime;
  uniform float uBrightness;
  uniform float uEdgeIntensity;
  uniform float uDarkness;
  uniform float uGrayscale;
  varying vec2 vUv;

  mat3 sobelX = mat3(
    -1.0, 0.0, 1.0,
    -2.0, 0.0, 2.0,
    -1.0, 0.0, 1.0
  );

  mat3 sobelY = mat3(
    -1.0, -2.0, -1.0,
     0.0,  0.0,  0.0,
     1.0,  2.0,  1.0
  );

  float getLuminance(vec3 color) {
    return dot(color, vec3(0.299, 0.587, 0.114));
  }

  float sobel(sampler2D tex, vec2 uv, vec2 texelSize) {
    float gx = 0.0;
    float gy = 0.0;

    for (int i = -1; i <= 1; i++) {
      for (int j = -1; j <= 1; j++) {
        vec2 offset = vec2(float(i), float(j)) * texelSize;
        float lum = getLuminance(texture2D(tex, uv + offset).rgb);
        gx += lum * sobelX[i + 1][j + 1];
        gy += lum * sobelY[i + 1][j + 1];
      }
    }

    return sqrt(gx * gx + gy * gy);
  }

  void main() {
    vec2 ratio = vec2(
      min((uResolution.x / uResolution.y) / (uImageResolution.x / uImageResolution.y), 1.0),
      min((uResolution.y / uResolution.x) / (uImageResolution.y / uImageResolution.x), 1.0)
    );

    vec2 uv = vec2(
      vUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
      vUv.y * ratio.y + (1.0 - ratio.y) * 0.5
    );

    vec4 texColor = texture2D(uTexture, uv);
    
    float gray = getLuminance(texColor.rgb);
    vec3 grayscaleColor = vec3(gray);
    texColor.rgb = mix(texColor.rgb, grayscaleColor, uGrayscale);
    
    vec2 texelSize = 1.0 / uResolution;
    float edge = sobel(uTexture, uv, texelSize);
    
    edge = pow(edge, 0.7) * 2.0;
    edge = clamp(edge, 0.0, 1.0);
    
    vec3 edgeColor = vec3(1.0, 1.0, 1.0);
    
    vec3 darkBase = vec3(0.0);
    vec3 baseColor = mix(texColor.rgb, darkBase, uDarkness);
    
    float edgeGlow = edge * uEdgeIntensity * 2.0;
    baseColor += edgeColor * edgeGlow;
    
    vec3 finalColor = clamp(baseColor, 0.0, 1.0);

    gl_FragColor = vec4(finalColor, texColor.a);
  }
`,un=({imageFront:e,imageBack:t,scrollYProgress:n})=>{let[r,a]=Z([e,t]),o=q.useRef(null),s=q.useRef(null),{size:c}=$(),g=$(e=>e.invalidate);q.useEffect(()=>n.on(`change`,()=>g()),[g,n]);let d=q.useMemo(()=>({uTexture:{value:r},uResolution:{value:new l(c.width,c.height)},uImageResolution:{value:new l(r.image.width,r.image.height)},uDissolve:{value:0},uCenter:{value:new l(.5,.5)},uTime:{value:0},uGrayscale:{value:0},uEdgeIntensity:{value:0},uEdgeBrightness:{value:1}}),[r,c]),f=q.useMemo(()=>({uTexture:{value:a},uResolution:{value:new l(c.width,c.height)},uImageResolution:{value:new l(a.image.width,a.image.height)},uDissolve:{value:0},uCenter:{value:new l(.5,.5)},uTime:{value:0},uBrightness:{value:0},uEdgeIntensity:{value:.6},uDarkness:{value:1},uGrayscale:{value:1}}),[a,c]);return i(e=>{let t=e.clock.getElapsedTime(),r=n.get();if(o.current){o.current.uniforms.uTime.value=t,o.current.uniforms.uResolution.value.set(c.width,c.height),o.current.uniforms.uDissolve.value=r;let e=Math.min(1,r/.4);o.current.uniforms.uGrayscale.value=e,o.current.uniforms.uEdgeIntensity.value=r*.5,o.current.uniforms.uEdgeBrightness.value=1-r}if(s.current){s.current.uniforms.uTime.value=t,s.current.uniforms.uResolution.value.set(c.width,c.height);let e=Math.min(1,r*1.1);s.current.uniforms.uEdgeIntensity.value=.6*(1-e),s.current.uniforms.uDarkness.value=1-e,s.current.uniforms.uGrayscale.value=1-e}}),Q.jsxs(Q.Fragment,{children:[Q.jsxs(`mesh`,{position:[0,0,-.1],children:[Q.jsx(`planeGeometry`,{args:[2,2]}),Q.jsx(`shaderMaterial`,{ref:s,vertexShader:sn,fragmentShader:ln,uniforms:f,transparent:!0})]}),Q.jsxs(`mesh`,{position:[0,0,0],children:[Q.jsx(`planeGeometry`,{args:[2,2]}),Q.jsx(`shaderMaterial`,{ref:o,vertexShader:sn,fragmentShader:cn,uniforms:d,transparent:!0})]})]})};function dn({imageFront:e,imageBack:t,className:n,containerClassName:r,scrollContainerRef:i}){let a=q.useRef(null),{scrollYProgress:s}=an({target:a,offset:[`start start`,`end end`],...i&&{container:i}});return Q.jsx(`div`,{ref:a,className:O(`relative h-[300vh] w-full`,r),children:Q.jsx(`div`,{className:O(`sticky top-0 h-screen w-full`,n),children:Q.jsxs(o,{dpr:1,frameloop:`demand`,gl:{antialias:!1,alpha:!1},children:[Q.jsx(on,{makeDefault:!0,manual:!0,left:-1,right:1,top:1,bottom:-1,near:.1,far:10,position:[0,0,1]}),Q.jsx(q.Suspense,{fallback:null,children:Q.jsx(un,{imageFront:e,imageBack:t,scrollYProgress:s})})]})})})}function r(){let e=q.useRef(null);return Q.jsxs(`div`,{ref:e,className:`w-full h-full overflow-y-auto relative bg-zinc-950`,children:[Q.jsxs(`div`,{className:`h-full w-full flex items-center justify-center text-white flex-col gap-4`,children:[Q.jsx(`h1`,{className:`text-4xl font-bold tracking-tighter`,children:`Scroll Down`}),Q.jsx(`p`,{className:`text-zinc-500`,children:`To see the dissolve reveal effect`})]}),Q.jsx(dn,{scrollContainerRef:e,containerClassName:`h-[300%]`,className:`h-1/3`,imageFront:`/play/scene0.svg`,imageBack:`/play/scene1.svg`}),Q.jsxs(`div`,{className:`h-full w-full flex items-center justify-center text-white flex-col gap-4`,children:[Q.jsx(`h1`,{className:`text-4xl font-bold tracking-tighter`,children:`End of Effect`}),Q.jsx(`p`,{className:`text-zinc-500`,children:`Scroll up to reverse`})]})]})}export{r as default};