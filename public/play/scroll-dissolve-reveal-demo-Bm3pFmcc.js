import{a as e,c as t,t as n}from"./index-CUNwdgVc.js";import{i as r,n as i,r as a,t as o}from"./react-three-fiber.esm-VVbJZw_c.js";import{O as s,S as c,ct as l,g as u,it as d,rt as f,ut as p,y as m}from"./three.module-CB9ELfzn.js";import{t as h}from"./extends-CvVTau-c.js";import{t as g}from"./use-scroll-CwBng-6R.js";import{a as _}from"./adapters-C6Bkcq54.js";var v=t(e()),y=e=>e===Object(e)&&!Array.isArray(e)&&typeof e!=`function`;function b(e,t){let n=r(e=>e.gl),i=a(d,y(e)?Object.values(e):e);return(0,v.useLayoutEffect)(()=>{t?.(i)},[t]),(0,v.useEffect)(()=>{if(`initTexture`in n){let e=[];Array.isArray(i)?e=i:i instanceof f?e=[i]:y(i)&&(e=Object.values(i)),e.forEach(e=>{e instanceof f&&n.initTexture(e)})}},[n,i]),(0,v.useMemo)(()=>{if(y(e)){let t={},n=0;for(let r in e)t[r]=i[n++];return t}return i},[e,i])}b.preload=e=>a.preload(d,e),b.clear=e=>a.clear(d,e);function x(e,t,n){let i=r(e=>e.size),a=r(e=>e.viewport),o=typeof e==`number`?e:i.width*a.dpr,l=typeof t==`number`?t:i.height*a.dpr,d=(typeof e==`number`?n:e)||{},{samples:f=0,depth:h,...g}=d,_=h??d.depthBuffer,y=v.useMemo(()=>{let e=new p(o,l,{minFilter:s,magFilter:s,type:c,...g});return _&&(e.depthTexture=new u(o,l,m)),e.samples=f,e},[]);return v.useLayoutEffect(()=>{y.setSize(o,l),f&&(y.samples=f)},[f,y,o,l]),v.useEffect(()=>()=>y.dispose(),[]),y}var S=e=>typeof e==`function`,C=v.forwardRef(({envMap:e,resolution:t=256,frames:n=1/0,children:a,makeDefault:o,...s},c)=>{let l=r(({set:e})=>e),u=r(({camera:e})=>e),d=r(({size:e})=>e),f=v.useRef(null);v.useImperativeHandle(c,()=>f.current,[]);let p=v.useRef(null),m=x(t);v.useLayoutEffect(()=>{s.manual||f.current.updateProjectionMatrix()},[d,s]),v.useLayoutEffect(()=>{f.current.updateProjectionMatrix()}),v.useLayoutEffect(()=>{if(o){let e=u;return l(()=>({camera:f.current})),()=>l(()=>({camera:e}))}},[f,o,l]);let g=0,_=null,y=S(a);return i(t=>{y&&(n===1/0||g<n)&&(p.current.visible=!1,t.gl.setRenderTarget(m),_=t.scene.background,e&&(t.scene.background=e),t.gl.render(t.scene,f.current),t.scene.background=_,t.gl.setRenderTarget(null),p.current.visible=!0,g++)}),v.createElement(v.Fragment,null,v.createElement(`orthographicCamera`,h({left:d.width/-2,right:d.width/2,top:d.height/2,bottom:d.height/-2,ref:f},s),!y&&a),v.createElement(`group`,{ref:p},y&&a(m.texture)))}),w=n(),T=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,E=`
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
`,D=`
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
`,O=({imageFront:e,imageBack:t,scrollYProgress:n})=>{let[a,o]=b([e,t]),s=(0,v.useRef)(null),c=(0,v.useRef)(null),{size:u}=r(),d=r(e=>e.invalidate);(0,v.useEffect)(()=>n.on(`change`,()=>d()),[d,n]);let f=(0,v.useMemo)(()=>({uTexture:{value:a},uResolution:{value:new l(u.width,u.height)},uImageResolution:{value:new l(a.image.width,a.image.height)},uDissolve:{value:0},uCenter:{value:new l(.5,.5)},uTime:{value:0},uGrayscale:{value:0},uEdgeIntensity:{value:0},uEdgeBrightness:{value:1}}),[a,u]),p=(0,v.useMemo)(()=>({uTexture:{value:o},uResolution:{value:new l(u.width,u.height)},uImageResolution:{value:new l(o.image.width,o.image.height)},uDissolve:{value:0},uCenter:{value:new l(.5,.5)},uTime:{value:0},uBrightness:{value:0},uEdgeIntensity:{value:.6},uDarkness:{value:1},uGrayscale:{value:1}}),[o,u]);return i(e=>{let t=e.clock.getElapsedTime(),r=n.get();if(s.current){s.current.uniforms.uTime.value=t,s.current.uniforms.uResolution.value.set(u.width,u.height),s.current.uniforms.uDissolve.value=r;let e=Math.min(1,r/.4);s.current.uniforms.uGrayscale.value=e,s.current.uniforms.uEdgeIntensity.value=r*.5,s.current.uniforms.uEdgeBrightness.value=1-r}if(c.current){c.current.uniforms.uTime.value=t,c.current.uniforms.uResolution.value.set(u.width,u.height);let e=Math.min(1,r*1.1);c.current.uniforms.uEdgeIntensity.value=.6*(1-e),c.current.uniforms.uDarkness.value=1-e,c.current.uniforms.uGrayscale.value=1-e}}),(0,w.jsxs)(w.Fragment,{children:[(0,w.jsxs)(`mesh`,{position:[0,0,-.1],children:[(0,w.jsx)(`planeGeometry`,{args:[2,2]}),(0,w.jsx)(`shaderMaterial`,{ref:c,vertexShader:T,fragmentShader:D,uniforms:p,transparent:!0})]}),(0,w.jsxs)(`mesh`,{position:[0,0,0],children:[(0,w.jsx)(`planeGeometry`,{args:[2,2]}),(0,w.jsx)(`shaderMaterial`,{ref:s,vertexShader:T,fragmentShader:E,uniforms:f,transparent:!0})]})]})};function k({imageFront:e,imageBack:t,className:n,containerClassName:r,scrollContainerRef:i}){let a=(0,v.useRef)(null),{scrollYProgress:s}=g({target:a,offset:[`start start`,`end end`],...i&&{container:i}});return(0,w.jsx)(`div`,{ref:a,className:_(`relative h-[300vh] w-full`,r),children:(0,w.jsx)(`div`,{className:_(`sticky top-0 h-screen w-full`,n),children:(0,w.jsxs)(o,{dpr:1,frameloop:`demand`,gl:{antialias:!1,alpha:!1},children:[(0,w.jsx)(C,{makeDefault:!0,manual:!0,left:-1,right:1,top:1,bottom:-1,near:.1,far:10,position:[0,0,1]}),(0,w.jsx)(v.Suspense,{fallback:null,children:(0,w.jsx)(O,{imageFront:e,imageBack:t,scrollYProgress:s})})]})})})}function A(){let e=(0,v.useRef)(null);return(0,w.jsxs)(`div`,{ref:e,className:`w-full h-full overflow-y-auto relative bg-zinc-950`,children:[(0,w.jsxs)(`div`,{className:`h-full w-full flex items-center justify-center text-white flex-col gap-4`,children:[(0,w.jsx)(`h1`,{className:`text-4xl font-bold tracking-tighter`,children:`Scroll Down`}),(0,w.jsx)(`p`,{className:`text-zinc-500`,children:`To see the dissolve reveal effect`})]}),(0,w.jsx)(k,{scrollContainerRef:e,containerClassName:`h-[300%]`,className:`h-1/3`,imageFront:`/play/scene0.svg`,imageBack:`/play/scene1.svg`}),(0,w.jsxs)(`div`,{className:`h-full w-full flex items-center justify-center text-white flex-col gap-4`,children:[(0,w.jsx)(`h1`,{className:`text-4xl font-bold tracking-tighter`,children:`End of Effect`}),(0,w.jsx)(`p`,{className:`text-zinc-500`,children:`Scroll up to reverse`})]})]})}export{A as default};