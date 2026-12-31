import{a as e,c as t,t as n}from"./index-CUNwdgVc.js";import{a as r}from"./adapters-C6Bkcq54.js";var i=t(e(),1),a=n();function o({size:e=``,accent:t=``}){let n=e?`--${e}`:``,r=t===`b`?` tk-face--b`:t===`o`?` tk-face--o`:``;return(0,a.jsxs)(`div`,{className:`tk-key tk-flex${e?` tk-key${n}`:``}`,children:[(0,a.jsx)(`div`,{className:`tk-key__front tk-face${e?` tk-key__front${n}`:``}${r===` tk-face--b`?` tk-face--b3`:r===` tk-face--o`?` tk-face--o3`:``}`}),(0,a.jsx)(`div`,{className:`tk-key__back tk-face${e?` tk-key__back${n}`:``}${r===` tk-face--b`?` tk-face--b1`:r===` tk-face--o`?` tk-face--o1`:``}`}),(0,a.jsx)(`div`,{className:`tk-key__right tk-face${e?` tk-key__right${n}`:``}${r===` tk-face--b`?` tk-face--b1`:r===` tk-face--o`?` tk-face--o1`:``}`}),(0,a.jsx)(`div`,{className:`tk-key__left tk-face${e?` tk-key__left${n}`:``}${r===` tk-face--b`?` tk-face--b2`:r===` tk-face--o`?` tk-face--o2`:``}`}),(0,a.jsx)(`div`,{className:`tk-key__top tk-face${e?` tk-key__top${n}`:``}${r===` tk-face--b`?` tk-face--b1`:r===` tk-face--o`?` tk-face--o1`:``}`}),(0,a.jsx)(`div`,{className:`tk-key__bottom tk-face${e?` tk-key__bottom${n}`:``}${r===` tk-face--b`?` tk-face--b2`:r===` tk-face--o`?` tk-face--o2`:``}`})]})}var s={81:15,87:16,69:17,82:18,84:19,89:20,85:21,73:22,79:23,80:24,65:29,83:30,68:31,70:32,71:33,72:34,74:35,75:36,76:37,90:41,88:42,67:43,86:44,66:45,78:46,77:47,32:56,13:39,8:27};function c({className:e,autoTypeText:t=`Draco. Fast, private, and beautiful web browser. Built with love by one stubborn developer.       `,typingSpeed:n=[40,120],scale:c=.8,accentColor:l=`#3b82f6`,secondaryAccent:u=`#a855f7`,...d}){let f=(0,i.useRef)(null),p=(0,i.useRef)(null),m=(0,i.useRef)(null);return(0,i.useEffect)(()=>{let e=p.current,r=m.current;if(!e||!r)return;e.style.transform=`perspective(10000px) rotateX(60deg) rotateZ(-35deg)`;let i=e.querySelectorAll(`.tk-key`),a=!0,o=0,c,l=e=>{let t=s[e],n=i[t];n&&(n.classList.add(`tk-key--down`),setTimeout(()=>n.classList.remove(`tk-key--down`),80))},u=()=>{if(!a||!r)return;let e=t[o],i=e===` `?32:e.toUpperCase().charCodeAt(0);if(l(i),r.innerHTML+=e===` `?` `:e,o++,o>=t.length)c=setTimeout(()=>{a&&(r.innerHTML=``,o=0,c=setTimeout(u,1e3))},2e3);else{let e=n[0]+Math.random()*(n[1]-n[0]);c=setTimeout(u,e)}};return c=setTimeout(u,1500),()=>{a=!1,clearTimeout(c)}},[t,n]),(0,a.jsxs)(`div`,{className:r(`tk-container`,e),...d,children:[(0,a.jsx)(`style`,{children:`
        .tk-container * { transform-style: preserve-3d; }
        .tk-container {
          width: 100%; height: 100%;
          display: flex; justify-content: center; align-items: center;
          font-family: sans-serif; font-weight: bolder;
          color: rgba(255,255,251,0.7);
          text-transform: uppercase; letter-spacing: 2px;
        }
        .tk-main {
          width: 800px; height: 600px;
          position: relative; cursor: pointer;
          transform: scale(${c});
          transform-origin: center center;
        }
        .tk-flex { display: flex; justify-content: center; align-items: center; }
        .tk-face { position: absolute; }

        /* Keyboard body */
        .tk-keyboard {
          width: 500px; height: 160px;
          transform: perspective(10000px) rotateX(50deg) rotateZ(-25deg);
        }
        .tk-keyboard__front { width: 500px; height: 25px; transform: rotateX(-90deg) translateZ(80px); background-color: #9C9C9C; }
        .tk-keyboard__back  { width: 500px; height: 25px; transform: rotateX(90deg) translateZ(80px); background-color: #FFFFFB; }
        .tk-keyboard__top   {
          display: flex; flex-direction: column; justify-content: space-around;
          width: 500px; height: 160px;
          transform: rotateY(0deg) translateZ(12.5px);
          background-image: linear-gradient(to bottom, color-mix(in srgb, ${l} 40%, white), color-mix(in srgb, #1a1919 80%, white));
        }
        .tk-keyboard__bottom {
          width: 500px; height: 160px;
          transform: rotateY(180deg) translateZ(12.5px);
          background-color: #EAE7E5;
        }
        .tk-keyboard__right { width: 25px; height: 160px; transform: rotateY(90deg) translateZ(250px); background-color: #FFFFFB; }
        .tk-keyboard__left  { width: 25px; height: 160px; transform: rotateY(90deg) translateZ(-250px); background-color: #EAE7E5; }

        /* Screen */
        .tk-screen {
          width: 303px; height: 240px;
          transform: translateZ(100px) translateY(-200px) translateZ(50px) rotateX(270deg);
          background-color: ${l};
          border-radius: 10px; padding: 16px;
          font-size: 14px; line-height: 1.5;
          word-wrap: break-word; white-space: pre-wrap; overflow: hidden;
          text-transform: none; letter-spacing: 1px; color: #fff;
          align-items: flex-start !important;
          justify-content: flex-start !important;
          box-shadow:
            0 0 5px color-mix(in srgb, ${l} 80%, transparent),
            0 0 10px color-mix(in srgb, ${l} 70%, transparent),
            0 0 15px color-mix(in srgb, ${l} 60%, transparent),
            0 0 20px color-mix(in srgb, ${l} 50%, transparent),
            0 0 40px color-mix(in srgb, ${l} 40%, transparent),
            0 0 60px color-mix(in srgb, ${l} 30%, transparent);
          animation: tk-screen-flicker 1s ease-in alternate infinite;
        }
        @keyframes tk-screen-flicker {
          0%, 90%, 96% { background-color: ${l}; }
          93%, 100%    { background-color: color-mix(in srgb, ${l} 80%, black); }
        }

        /* Keys container */
        .tk-keys {
          display: flex; justify-content: space-between;
          width: 100%;
          transform: translateZ(4px);
          padding: 0 2px;
        }

        /* Individual key — depth is 8px */
        .tk-key { width: 30px; height: 27px; transition: .05s ease; }
        .tk-key--w2 { width: 60px; }
        .tk-key--w3 { width: 90px; }
        .tk-key--w6 { width: 195px; }

        .tk-key__front { width: 30px; height: 8px; transform: rotateX(-90deg) translateZ(13.5px); background-color: #838383; }
        .tk-key__front--w2 { width: 60px; }
        .tk-key__front--w3 { width: 90px; }
        .tk-key__front--w6 { width: 195px; }

        .tk-key__back { width: 30px; height: 8px; transform: rotateX(90deg) translateZ(13.5px); background-color: #FFFFFB; }
        .tk-key__back--w2 { width: 60px; }
        .tk-key__back--w3 { width: 90px; }
        .tk-key__back--w6 { width: 195px; }

        .tk-key__top {
          width: 30px; height: 27px;
          transform: rotateY(0deg) translateZ(4px);
          background-color: #FFFFFB;
          background-image: linear-gradient(to bottom, color-mix(in srgb, ${l} 30%, white), #FFFFFB);
          box-shadow: inset 0 0 0 0.5px rgba(0,0,0,0.12), 0 -1px 2px rgba(0,0,0,0.08);
        }
        .tk-key__top--w2 { width: 60px; }
        .tk-key__top--w3 { width: 90px; }
        .tk-key__top--w6 { width: 195px; }

        .tk-key__bottom { width: 30px; height: 27px; transform: rotateY(180deg) translateZ(4px); background-color: #838383; }
        .tk-key__bottom--w2 { width: 60px; }
        .tk-key__bottom--w3 { width: 90px; }
        .tk-key__bottom--w6 { width: 195px; }

        .tk-key__right { width: 8px; height: 27px; transform: rotateY(90deg) translateZ(15px); background-color: #838383; }
        .tk-key__right--w2 { transform: rotateY(90deg) translateZ(30px); }
        .tk-key__right--w3 { transform: rotateY(90deg) translateZ(45px); }
        .tk-key__right--w6 { transform: rotateY(90deg) translateZ(97.5px); }

        .tk-key__left {
          width: 8px; height: 27px;
          transform: rotateY(90deg) translateZ(-15px);
          background-image: linear-gradient(to bottom, #c4c4c4, #b8b8b8);
        }
        .tk-key__left--w2 { transform: rotateY(90deg) translateZ(-30px); }
        .tk-key__left--w3 { transform: rotateY(90deg) translateZ(-45px); }
        .tk-key__left--w6 { transform: rotateY(90deg) translateZ(-97.5px); }

        /* Accent colors */
        .tk-face--b1 { background: ${l}; }
        .tk-face--b2 { background-image: linear-gradient(to bottom, color-mix(in srgb, ${l} 80%, black), ${l}); }
        .tk-face--b3 { background-color: color-mix(in srgb, ${l} 60%, black); }

        .tk-face--o1 { background: ${u}; }
        .tk-face--o2 { background-image: linear-gradient(to bottom, color-mix(in srgb, ${u} 80%, black), ${u}); }
        .tk-face--o3 { background-color: color-mix(in srgb, ${u} 60%, black); }

        /* Pressed state */
        .tk-key--down {
          display: flex; justify-content: center; align-items: center;
          transform: translateZ(-5px);
          transition: .05s ease;
        }
        .tk-key--down > .tk-key__top {
          background: color-mix(in srgb, ${u} 80%, white) !important;
        }
      `}),(0,a.jsx)(`div`,{className:`tk-main tk-flex`,ref:f,children:(0,a.jsxs)(`div`,{className:`tk-keyboard tk-flex`,ref:p,children:[(0,a.jsx)(`div`,{className:`tk-screen tk-flex`,ref:m}),(0,a.jsx)(`div`,{className:`tk-keyboard__front tk-face`}),(0,a.jsx)(`div`,{className:`tk-keyboard__back tk-face`}),(0,a.jsx)(`div`,{className:`tk-keyboard__right tk-face`}),(0,a.jsx)(`div`,{className:`tk-keyboard__left tk-face`}),(0,a.jsxs)(`div`,{className:`tk-keyboard__top tk-face`,children:[(0,a.jsxs)(`div`,{className:`tk-keys`,children:[(0,a.jsx)(o,{accent:`b`}),Array.from({length:12}).map((e,t)=>(0,a.jsx)(o,{},`r1-${t}`)),(0,a.jsx)(o,{size:`w2`,accent:`b`})]}),(0,a.jsxs)(`div`,{className:`tk-keys`,children:[(0,a.jsx)(o,{size:`w2`,accent:`b`}),Array.from({length:12}).map((e,t)=>(0,a.jsx)(o,{},`r2-${t}`)),(0,a.jsx)(o,{accent:`b`})]}),(0,a.jsxs)(`div`,{className:`tk-keys`,children:[(0,a.jsx)(o,{size:`w3`,accent:`b`}),Array.from({length:10}).map((e,t)=>(0,a.jsx)(o,{},`r3-${t}`)),(0,a.jsx)(o,{size:`w2`,accent:`o`})]}),(0,a.jsxs)(`div`,{className:`tk-keys`,children:[(0,a.jsx)(o,{size:`w2`,accent:`b`}),Array.from({length:11}).map((e,t)=>(0,a.jsx)(o,{},`r4-${t}`)),(0,a.jsx)(o,{size:`w3`,accent:`b`})]}),(0,a.jsxs)(`div`,{className:`tk-keys`,children:[(0,a.jsx)(o,{accent:`b`}),(0,a.jsx)(o,{accent:`o`}),Array.from({length:2}).map((e,t)=>(0,a.jsx)(o,{accent:`b`},`r5a-${t}`)),(0,a.jsx)(o,{size:`w6`}),Array.from({length:5}).map((e,t)=>(0,a.jsx)(o,{accent:`b`},`r5b-${t}`))]})]}),(0,a.jsx)(`div`,{className:`tk-keyboard__bottom tk-face`})]})})]})}function l(){return(0,a.jsx)(`div`,{className:`flex w-full h-[500px] items-center justify-center`,children:(0,a.jsx)(c,{autoTypeText:`Draco. Fast, private, and beautiful web browser. Built with love.`,typingSpeed:[50,130],scale:.75})})}export{l as TypingKeyboardDemo,l as default};