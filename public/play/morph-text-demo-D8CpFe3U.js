import{a as e,c as t,t as n}from"./index-CUNwdgVc.js";import{a as r}from"./adapters-C6Bkcq54.js";var i=t(e(),1),a=n();function o({words:e=[`CREATE`,`DESIGN`,`DEVELOP`],interval:t=3e3,subtext:n,fontSize:o=`clamp(3rem, 15vw, 10rem)`,fontFamily:s=`"Space Grotesk", sans-serif`,className:c,textClassName:l,subtextClassName:u}){let d=`morph-threshold-${(0,i.useId)().replace(/:/g,``)}`,f=t/1e3*e.length,p=t/1e3,m=e.map((e,t)=>({animationDelay:`${t*p}s`,animationDuration:`${f}s`}));return(0,a.jsxs)(`div`,{className:r(`morph-text-root relative flex flex-col items-center`,c),children:[(0,a.jsx)(`svg`,{"aria-hidden":`true`,focusable:`false`,style:{position:`absolute`,width:0,height:0,pointerEvents:`none`},children:(0,a.jsx)(`defs`,{children:(0,a.jsxs)(`filter`,{id:d,children:[(0,a.jsx)(`feColorMatrix`,{in:`SourceGraphic`,type:`matrix`,values:`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 25 -9`,result:`goo`}),(0,a.jsx)(`feComposite`,{in:`SourceGraphic`,in2:`goo`,operator:`atop`})]})})}),(0,a.jsx)(`div`,{className:r(`morph-text-container relative select-none`,l),style:{fontSize:o,fontWeight:700,filter:`url(#${d})`,fontFamily:s},children:(0,a.jsx)(`div`,{className:`morph-word-rotator relative flex items-center justify-center`,style:{height:`1.2em`,minWidth:`14ch`},children:e.map((e,t)=>(0,a.jsx)(`span`,{className:`morph-word absolute`,style:{top:`50%`,left:`50%`,transform:`translate(-50%, -50%)`,opacity:0,whiteSpace:`nowrap`,animationName:`morph-word-rotate`,animationTimingFunction:`ease-in-out`,animationIterationCount:`infinite`,animationFillMode:`both`,...m[t]},children:e},`${e}-${t}`))})}),n&&(0,a.jsx)(`p`,{className:r(`morph-subtext mt-8 uppercase tracking-[0.2em] text-[#888]`,u),style:{fontSize:`1.2rem`,opacity:0,animation:`morph-fade-up 1s ease-out 1s forwards`,fontFamily:s},children:n}),(0,a.jsx)(`style`,{children:`

        @keyframes morph-word-rotate {
          0% {
            opacity: 0;
            filter: blur(20px);
            transform: translate(-50%, -50%) scale(0.8);
          }
          5% {
            opacity: 0.5;
            filter: blur(10px);
          }
          15%, 35% {
            opacity: 1;
            filter: blur(0px);
            transform: translate(-50%, -50%) scale(1);
          }
          45% {
            opacity: 0.5;
            filter: blur(10px);
          }
          50%, 100% {
            opacity: 0;
            filter: blur(20px);
            transform: translate(-50%, -50%) scale(1.2);
          }
        }

        @keyframes morph-fade-up {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `})]})}function s(){return(0,a.jsx)(`div`,{className:`flex flex-col items-center justify-center w-full h-full min-h-[400px] bg-neutral-950 text-white gap-16 p-10`,children:(0,a.jsx)(o,{subtext:`The Art of Code`})})}export{s as MorphTextDemo};