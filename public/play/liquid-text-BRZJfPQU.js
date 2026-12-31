import{a as e,c as t,t as n}from"./index-CUNwdgVc.js";import{B as r,J as i,M as a,N as o,Q as s,U as c,Z as l,ct as u,l as d,lt as f,r as p}from"./three.module-CB9ELfzn.js";import{a as m}from"./adapters-C6Bkcq54.js";var h=t(e(),1),g=n(),_=(e,t,n,r)=>{let i=document.createElement(`canvas`);i.width=2048,i.height=2048;let a=i.getContext(`2d`);if(!a)return new d(i);a.clearRect(0,0,i.width,i.height),a.font=`bold ${t}px ${n}`,a.fillStyle=r,a.textAlign=`center`,a.textBaseline=`middle`,a.fillText(e,i.width/2,i.height/2);let o=new d(i);return o.needsUpdate=!0,o},v=`
    varying vec2 vUv;
    uniform vec3 uDisplacement;

    float easeInOutCubic(float x) {
        return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0;
    }

    float map(float value, float min1, float max1, float min2, float max2) {
        return min2 + (value - min1) * (max2 - min2) / (max1 - min1);
    }

    void main() {
        vUv = uv;
        vec3 displaced = position;
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        float dist = length(uDisplacement - worldPosition.rgb);
        float minDistance = 3.0;

        if (dist < minDistance) {
            float mapped = map(dist, 0.0, minDistance, 1.0, 0.0);
            displaced.z += easeInOutCubic(mapped);
        }

        gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
    }
`,y=`
    varying vec2 vUv;
    uniform sampler2D uTexture;

    void main() {
        gl_FragColor = texture2D(uTexture, vUv);
    }
`;function b({text:e=`Liquid Text`,fontSize:t=200,font:n=`Inter, sans-serif`,color:d,lightColor:b=`#000000`,darkColor:x=`#ffffff`,className:S}){let C=(0,h.useRef)(null);return(0,h.useEffect)(()=>{let m=C.current;if(!m)return;let h=m.getBoundingClientRect(),g=h.width||1,S=h.height||1;if(S===0)return;let w=new l;w.background=null;let T=g/S,E=new r(-8*T,8*T,8,-8,.01,1e3);E.position.set(0,-10,5),E.lookAt(0,0,0);let D;try{D=new p({antialias:!0,alpha:!0})}catch{let t=document.createElement(`div`);return t.className=`flex h-full w-full items-center justify-center text-5xl font-bold text-neutral-950 dark:text-white md:text-7xl`,t.textContent=e,m.appendChild(t),()=>{t.remove()}}D.setClearColor(0,0),D.setPixelRatio(Math.min(window.devicePixelRatio,2)),D.setSize(g,S,!1),D.domElement.style.width=`100%`,D.domElement.style.height=`100%`,m.appendChild(D.domElement);let O=new c(15,15,100,100),k=()=>d||(document.documentElement.classList.contains(`dark`)?x:b),A=k(),j=_(e,t,n,A),M=new s({uniforms:{uTexture:{value:j},uDisplacement:{value:new f(0,0,0)}},vertexShader:v,fragmentShader:y,transparent:!0,depthWrite:!1,side:2}),N=new a(O,M);N.rotation.z=Math.PI/4,w.add(N);let P=new c(500,500),F=new o({transparent:!0,opacity:0}),I=new a(P,F);w.add(I);let L=new i,R=new u,z=e=>{let t=m.getBoundingClientRect();R.x=(e.clientX-t.left)/t.width*2-1,R.y=-((e.clientY-t.top)/t.height)*2+1,L.setFromCamera(R,E);let[n]=L.intersectObject(I);n&&M.uniforms.uDisplacement.value.copy(n.point)};m.addEventListener(`pointermove`,z);let B=()=>{let e=m.getBoundingClientRect();if(e.height===0)return;let t=e.width/e.height;E.left=-8*t,E.right=8*t,E.updateProjectionMatrix(),D.setSize(e.width,e.height,!1)};window.addEventListener(`resize`,B);let V=0,H=()=>{V=requestAnimationFrame(H),D.render(w,E)};H();let U=new MutationObserver(()=>{let r=k();if(r!==A){let i=_(e,t,n,r);M.uniforms.uTexture.value=i,j.dispose(),j=i,A=r}});return d||U.observe(document.documentElement,{attributes:!0,attributeFilter:[`class`]}),()=>{window.removeEventListener(`resize`,B),m.removeEventListener(`pointermove`,z),cancelAnimationFrame(V),U.disconnect(),D.domElement.parentNode===m&&m.removeChild(D.domElement),D.renderLists.dispose(),D.dispose(),D.forceContextLoss(),j.dispose(),O.dispose(),P.dispose(),F.dispose(),M.dispose()}},[e,t,n,d,b,x]),(0,g.jsx)(`div`,{ref:C,className:m(`relative w-full h-[600px]`,S)})}function x(){return(0,g.jsx)(`div`,{className:`relative flex h-full w-full items-center justify-center overflow-hidden`,children:(0,g.jsx)(b,{text:`Hover Me`,fontSize:220})})}export{x as LiquidTextDemo};