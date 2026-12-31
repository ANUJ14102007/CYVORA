import{a,t}from"./index-BEYOFpp9.js";import{a as n}from"./adapters-DIU8Oo2V.js";a();var r=t();function i({className:a,text:t=`Loading`,...i}){let e=t.split(``);return r.jsxs(`div`,{className:n(`relative flex items-center justify-center font-light`,a),style:{fontFamily:`'Roboto', sans-serif`},...i,children:[r.jsx(`style`,{children:`
        
        @keyframes ktl-dotMove {
          0%, 100% { transform: rotate(180deg) translate(-80px, -10px) rotate(-180deg); }
          50% { transform: rotate(0deg) translate(-81px, 10px) rotate(0deg); }
        }
        @keyframes ktl-letterStretch {
          0%, 100% { transform: scale(1, 0.35); transform-origin: 100% 75%; }
          8%, 28% { transform: scale(1, 1.4); transform-origin: 100% 67%; }
          37% { transform: scale(1, 0.875); transform-origin: 100% 75%; }
          46% { transform: scale(1, 1.03); transform-origin: 100% 75%; }
          50%, 97% { transform: scale(1); transform-origin: 100% 75%; }
        }
        @keyframes ktl-l-bounce {
          0%, 45%, 70%, 100% { transform: scaleY(1.11); }
          49% { transform: scaleY(0.31); }
          50% { transform: scaleY(0.16); }
          53% { transform: scaleY(0.63); }
          60% { transform: scaleY(1.275); }
          68% { transform: scaleY(1.04); }
        }
      `}),r.jsxs(`div`,{className:`relative scale-75 md:scale-90 lg:scale-100`,children:[r.jsx(`div`,{className:`absolute z-10 top-[40px] left-[85px] w-[6px] h-[6px] bg-neutral-800 dark:bg-neutral-200 rounded-full`,style:{animation:`ktl-dotMove 1800ms cubic-bezier(0.25,0.25,0.75,0.75) infinite`}}),r.jsx(`p`,{className:`relative m-0 whitespace-nowrap text-[3.75rem] text-neutral-800 dark:text-neutral-200`,"aria-label":t,children:e.map((a,t)=>t===0&&a.toUpperCase()===`L`?r.jsx(`span`,{className:`inline-block relative tracking-[8px] transform origin-[100%_70%]`,style:{animation:`ktl-l-bounce 1800ms cubic-bezier(0.25,0.25,0.75,0.75) infinite`},children:a},t):t===4&&a.toLowerCase()===`i`?r.jsx(`span`,{className:`inline-block relative tracking-[8px] transform origin-[100%_70%]`,style:{animation:`ktl-letterStretch 1800ms cubic-bezier(0.25,0.23,0.73,0.75) infinite`},children:a===`i`?`ı`:a},t):r.jsx(`span`,{className:`inline-block relative tracking-[8px]`,children:a},t))})]})]})}function e(){return r.jsx(`div`,{className:`flex w-full h-[400px] flex-col items-center justify-center`,children:r.jsx(i,{})})}export{e as KineticTextLoaderDemo};