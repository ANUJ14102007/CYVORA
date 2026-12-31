import{a,c,t}from"./index-BEYOFpp9.js";import{B,J as i,M,N,Q as s,U,Z as d,ct as u,l,lt as f,r}from"./three.module-oatMgX7O.js";import{a as m}from"./adapters-DIU8Oo2V.js";var h=c(a(),1),g=t(),_=(a,c,t,B)=>{let i=document.createElement(`canvas`);i.width=2048,i.height=2048;let M=i.getContext(`2d`);if(!M)return new l(i);M.clearRect(0,0,i.width,i.height),M.font=`bold ${c}px ${t}`,M.fillStyle=B,M.textAlign=`center`,M.textBaseline=`middle`,M.fillText(a,i.width/2,i.height/2);let N=new l(i);return N.needsUpdate=!0,N},v=`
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
`;function b({text:a=`Liquid Text`,fontSize:c=200,font:t=`Inter, sans-serif`,color:l,lightColor:b=`#000000`,darkColor:x=`#ffffff`,className:S}){let C=h.useRef(null);return h.useEffect(()=>{let m=C.current;if(!m)return;let h=m.getBoundingClientRect(),g=h.width||1,S=h.height||1;if(S===0)return;let w=new d;w.background=null;let T=g/S,E=new B(-8*T,8*T,8,-8,.01,1e3);E.position.set(0,-10,5),E.lookAt(0,0,0);let D;try{D=new r({antialias:!0,alpha:!0})}catch{let c=document.createElement(`div`);return c.className=`flex h-full w-full items-center justify-center text-5xl font-bold text-neutral-950 dark:text-white md:text-7xl`,c.textContent=a,m.appendChild(c),()=>{c.remove()}}D.setClearColor(0,0),D.setPixelRatio(Math.min(window.devicePixelRatio,2)),D.setSize(g,S,!1),D.domElement.style.width=`100%`,D.domElement.style.height=`100%`,m.appendChild(D.domElement);let O=new U(15,15,100,100),k=()=>l||(document.documentElement.classList.contains(`dark`)?x:b),A=k(),j=_(a,c,t,A),e=new s({uniforms:{uTexture:{value:j},uDisplacement:{value:new f(0,0,0)}},vertexShader:v,fragmentShader:y,transparent:!0,depthWrite:!1,side:2}),o=new M(O,e);o.rotation.z=Math.PI/4,w.add(o);let P=new U(500,500),F=new N({transparent:!0,opacity:0}),I=new M(P,F);w.add(I);let L=new i,R=new u,z=a=>{let c=m.getBoundingClientRect();R.x=(a.clientX-c.left)/c.width*2-1,R.y=-((a.clientY-c.top)/c.height)*2+1,L.setFromCamera(R,E);let[t]=L.intersectObject(I);t&&e.uniforms.uDisplacement.value.copy(t.point)};m.addEventListener(`pointermove`,z);let p=()=>{let a=m.getBoundingClientRect();if(a.height===0)return;let c=a.width/a.height;E.left=-8*c,E.right=8*c,E.updateProjectionMatrix(),D.setSize(a.width,a.height,!1)};window.addEventListener(`resize`,p);let V=0,H=()=>{V=requestAnimationFrame(H),D.render(w,E)};H();let n=new MutationObserver(()=>{let B=k();if(B!==A){let i=_(a,c,t,B);e.uniforms.uTexture.value=i,j.dispose(),j=i,A=B}});return l||n.observe(document.documentElement,{attributes:!0,attributeFilter:[`class`]}),()=>{window.removeEventListener(`resize`,p),m.removeEventListener(`pointermove`,z),cancelAnimationFrame(V),n.disconnect(),D.domElement.parentNode===m&&m.removeChild(D.domElement),D.renderLists.dispose(),D.dispose(),D.forceContextLoss(),j.dispose(),O.dispose(),P.dispose(),F.dispose(),e.dispose()}},[a,c,t,l,b,x]),g.jsx(`div`,{ref:C,className:m(`relative w-full h-[600px]`,S)})}function x(){return g.jsx(`div`,{className:`relative flex h-full w-full items-center justify-center overflow-hidden`,children:g.jsx(b,{text:`Hover Me`,fontSize:220})})}export{x as LiquidTextDemo};