import{a as e,c as t,t as n}from"./index-CUNwdgVc.js";import{a as r}from"./adapters-C6Bkcq54.js";var i=t(e(),1),a=n();function o({className:e=``,children:t}){let[n,o]=(0,i.useState)(!1),[s,c]=(0,i.useState)(!1);if((0,i.useEffect)(()=>{c(!0);let e=()=>document.documentElement.classList.contains(`dark`);o(e());let t=new MutationObserver(()=>o(e()));return t.observe(document.documentElement,{attributes:!0,attributeFilter:[`class`]}),()=>t.disconnect()},[]),!s)return null;let l=`repeating-linear-gradient(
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
    )`;return(0,a.jsxs)(`section`,{className:r(`relative w-full h-full overflow-hidden`,e),children:[(0,a.jsx)(`div`,{className:`absolute inset-0`,style:{backgroundImage:`${l}, ${u}`,backgroundSize:`300%, 200%`,backgroundPosition:`50% 50%, 50% 50%`,filter:n?`blur(10px) opacity(50%) saturate(200%)`:`blur(10px) invert(100%)`,maskImage:`radial-gradient(ellipse at 100% 0%, black 40%, transparent 70%)`,WebkitMaskImage:`radial-gradient(ellipse at 100% 0%, black 40%, transparent 70%)`},children:(0,a.jsx)(`div`,{className:`absolute inset-0 animate-aurora-bg`,style:{backgroundImage:`${l}, ${u}`,backgroundSize:`200%, 100%`,backgroundAttachment:`fixed`,mixBlendMode:`difference`}})}),t&&(0,a.jsx)(`div`,{className:`absolute inset-0 z-10 flex flex-col items-center justify-center`,children:t})]})}function s(){return(0,a.jsx)(`div`,{className:`relative h-full w-full overflow-hidden`,children:(0,a.jsx)(o,{className:`h-full`})})}export{s as AnimatedRaysDemo};