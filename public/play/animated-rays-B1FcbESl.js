import{a,c,t}from"./index-BEYOFpp9.js";import{a as r}from"./adapters-DIU8Oo2V.js";var i=c(a(),1),e=t();function o({className:a=``,children:c}){let[t,o]=i.useState(!1),[s,n]=i.useState(!1);if(i.useEffect(()=>{n(!0);let a=()=>document.documentElement.classList.contains(`dark`);o(a());let c=new MutationObserver(()=>o(a()));return c.observe(document.documentElement,{attributes:!0,attributeFilter:[`class`]}),()=>c.disconnect()},[]),!s)return null;let l=`repeating-linear-gradient(
        100deg,
        var(--stripe-color) 0%,
        var(--stripe-color) 7%,
        transparent 10%,
        transparent 12%,
        var(--stripe-color) 16%
    )`,u=`repeating-linear-gradient(
        100deg,
        #60a5fa 10%,
        #e879f9 15%,
        #60a5fa 20%,
        #5eead4 25%,
        #60a5fa 30%
    )`;return e.jsxs(`section`,{className:r(`relative w-full h-full overflow-hidden`,a),children:[e.jsx(`div`,{className:`absolute inset-0`,style:{backgroundImage:`${l}, ${u}`,backgroundSize:`300%, 200%`,backgroundPosition:`50% 50%, 50% 50%`,filter:t?`blur(10px) opacity(50%) saturate(200%)`:`blur(10px) invert(100%)`,maskImage:`radial-gradient(ellipse at 100% 0%, black 40%, transparent 70%)`,WebkitMaskImage:`radial-gradient(ellipse at 100% 0%, black 40%, transparent 70%)`},children:e.jsx(`div`,{className:`absolute inset-0 animate-aurora-bg`,style:{backgroundImage:`${l}, ${u}`,backgroundSize:`200%, 100%`,backgroundAttachment:`fixed`,mixBlendMode:`difference`}})}),c&&e.jsx(`div`,{className:`absolute inset-0 z-10 flex flex-col items-center justify-center`,children:c})]})}function s(){return e.jsx(`div`,{className:`relative h-full w-full overflow-hidden`,children:e.jsx(o,{className:`h-full`})})}export{s as AnimatedRaysDemo};