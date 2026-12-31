import{a as e,c as t,t as n}from"./index-CUNwdgVc.js";import{a as r}from"./adapters-C6Bkcq54.js";var i=t(e(),1),a=n(),o={Escape:`esc`,F1:`f1`,F2:`f2`,F3:`f3`,F4:`f4`,F5:`f5`,F6:`f6`,F7:`f7`,F8:`f8`,F9:`f9`,F10:`f10`,F11:`f11`,F12:`f12`,F13:`f13`,F14:`f14`,F15:`f15`,F16:`f16`,F17:`f17`,F18:`f18`,F19:`f19`,Backquote:"`",Digit1:`1`,Digit2:`2`,Digit3:`3`,Digit4:`4`,Digit5:`5`,Digit6:`6`,Digit7:`7`,Digit8:`8`,Digit9:`9`,Digit0:`0`,Minus:`-`,Equal:`=`,Backspace:`delete`,Tab:`tab`,KeyQ:`q`,KeyW:`w`,KeyE:`e`,KeyR:`r`,KeyT:`t`,KeyY:`y`,KeyU:`u`,KeyI:`i`,KeyO:`o`,KeyP:`p`,BracketLeft:`[`,BracketRight:`]`,Backslash:`\\`,CapsLock:`caps lock`,KeyA:`a`,KeyS:`s`,KeyD:`d`,KeyF:`f`,KeyG:`g`,KeyH:`h`,KeyJ:`j`,KeyK:`k`,KeyL:`l`,Semicolon:`;`,Quote:`'`,Enter:`return`,ShiftLeft:`shift`,ShiftRight:`shift`,KeyZ:`z`,KeyX:`x`,KeyC:`c`,KeyV:`v`,KeyB:`b`,KeyN:`n`,KeyM:`m`,Comma:`,`,Period:`.`,Slash:`/`,ControlLeft:`control`,ControlRight:`control`,AltLeft:`option`,AltRight:`option`,MetaLeft:`command`,MetaRight:`command`,Space:`space`,ArrowUp:`up`,ArrowDown:`down`,ArrowLeft:`left`,ArrowRight:`right`,Home:`home`,End:`end`,PageUp:`page up`,PageDown:`page down`,Delete:`forward delete`,NumLock:`clear`,NumpadEqual:`=`,NumpadDivide:`/`,NumpadMultiply:`*`,NumpadSubtract:`numpad -`,NumpadAdd:`numpad +`,NumpadEnter:`numpad enter`,Numpad1:`numpad 1`,Numpad2:`numpad 2`,Numpad3:`numpad 3`,Numpad4:`numpad 4`,Numpad5:`numpad 5`,Numpad6:`numpad 6`,Numpad7:`numpad 7`,Numpad8:`numpad 8`,Numpad9:`numpad 9`,Numpad0:`numpad 0`,NumpadDecimal:`numpad .`},s=new Set([`space`,`tab`,`up`,`down`,`left`,`right`,`page up`,`page down`,`home`,`end`,`delete`]);function c(e){let t=e;return!!t&&(t.isContentEditable||t.tagName===`INPUT`||t.tagName===`TEXTAREA`||t.tagName===`SELECT`)}function l({className:e,onKeyClick:t,onKeyPress:n,onPointerEnter:l,onPointerLeave:u,...d}){let[f,p]=(0,i.useState)(!1),[m,h]=(0,i.useState)(new Set),g=(0,i.useRef)(!1);(0,i.useEffect)(()=>{let e=e=>{if(!g.current||c(e.target))return;let t=o[e.code];t&&(s.has(t)&&e.preventDefault(),e.repeat||(t===`caps lock`?p(e.getModifierState(`CapsLock`)):h(e=>new Set(e).add(t)),n?.(t)))},t=e=>{let t=o[e.code];t&&h(e=>{if(t===`command`)return new Set;if(!e.has(t))return e;let n=new Set(e);return n.delete(t),n})},r=()=>h(new Set);return window.addEventListener(`keydown`,e),window.addEventListener(`keyup`,t),window.addEventListener(`blur`,r),()=>{window.removeEventListener(`keydown`,e),window.removeEventListener(`keyup`,t),window.removeEventListener(`blur`,r)}},[n]);let _=e=>{e===`caps lock`&&p(!f),t?.(e)},v=e=>({onClick:()=>_(e),"data-pressed":m.has(e)||void 0});return(0,a.jsxs)(`div`,{className:r(`interactive-keyboard-wrapper`,e),onPointerEnter:e=>{g.current=!0,l?.(e)},onPointerLeave:e=>{g.current=!1,h(new Set),u?.(e)},...d,children:[(0,a.jsx)(`style`,{children:`
        .interactive-keyboard-wrapper {
          --kb-key-top: hsl(0,0%,99%);
          --kb-key-bottom: hsl(0,0%,93%);
          --kb-text: hsl(0,0%,40%);
          --kb-key-shadow:
            0 0 0.02em 0.01em hsla(0,0%,0%,0.45),
            0 0.05em 0.06em hsla(0,0%,0%,0.28),
            0 0.03em 0.02em hsla(0,0%,100%,0.95) inset,
            0 -0.04em 0.05em hsla(0,0%,0%,0.12) inset;
          --kb-key-shadow-pressed:
            0 0 0.02em 0.01em hsla(0,0%,0%,0.5),
            0 0.01em 0.02em hsla(0,0%,0%,0.2),
            0 0.02em 0.04em hsla(0,0%,0%,0.18) inset,
            0 -0.02em 0.03em hsla(0,0%,100%,0.4) inset;
          --kb-press-brightness: 0.96;
          --kb-focus-bg: hsl(0,0%,100%);
          --kb-focus-text: hsl(0,0%,54%);

          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, "Helvetica Neue", sans-serif;
          display: flex;
          width: 100%;
          justify-content: center;
          padding: 4em;
        }

        :is(.dark) .interactive-keyboard-wrapper {
          --kb-key-top: #18181b;
          --kb-key-bottom: #0c0b10;
          --kb-text: #b4b4bc;
          --kb-key-shadow:
            0 0 0.02em 0.01em rgba(0,0,0,0.9),
            0 0.05em 0.07em rgba(0,0,0,0.55),
            0 0.03em 0.02em rgba(255,255,255,0.09) inset,
            0 -0.04em 0.06em rgba(0,0,0,0.6) inset;
          --kb-key-shadow-pressed:
            0 0 0.02em 0.01em rgba(0,0,0,0.95),
            0 0.01em 0.02em rgba(0,0,0,0.5),
            0 0.03em 0.05em rgba(0,0,0,0.8) inset,
            0 -0.02em 0.02em rgba(255,255,255,0.05) inset;
          --kb-press-brightness: 1.25;
          --kb-focus-bg: #222224;
          --kb-focus-text: #ffffff;
        }

        .interactive-keyboard-wrapper button {
          background-image: linear-gradient(180deg, var(--kb-key-top), var(--kb-key-bottom));
          border-radius: 0.15em;
          box-shadow: var(--kb-key-shadow);
          color: var(--kb-text);
          display: block;
          font-size: 1em;
          outline: transparent;
          position: relative;
          transition: transform 60ms ease, box-shadow 60ms ease, filter 60ms ease;
          -webkit-appearance: none;
          appearance: none;
          -webkit-tap-highlight-color: transparent;
          user-select: none;
          border: 0;
          margin: 0;
          padding: 0;
          cursor: pointer;
        }

        .interactive-keyboard-wrapper button:active,
        .interactive-keyboard-wrapper button[data-pressed] {
          box-shadow: var(--kb-key-shadow-pressed);
          transform: translateY(0.04em) scale(0.97);
          filter: brightness(var(--kb-press-brightness));
        }
        .interactive-keyboard-wrapper button:focus-visible {
          background-color: var(--kb-focus-bg);
          color: var(--kb-focus-text);
        }
        .interactive-keyboard-wrapper button span {
          display: inline-flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: center;
        }
        .interactive-keyboard-wrapper button > span {
          margin: auto;
          padding: 0.2em 0.375em;
          position: absolute;
          top: 50%;
          left: 0;
          font-size: 0.5em;
          line-height: 2;
          transform: translateY(-50%) scaleX(0.875);
          width: 100%;
        }
        .interactive-keyboard-wrapper button[aria-pressed="true"] .dot-light {
          color: hsl(88,100%,50%);
          text-shadow: 0 0 2px hsl(88,100%,27%);
        }

        /* Keyboard */
        .ikb-keyboard {
          background-image: linear-gradient(90deg,hsl(0,0%,53%),hsl(0,0%,80%));
          border-radius: 0.5em;
          box-shadow:
            -1em -1em 1.5em hsla(0,0%,0%,0.6),
            0 0 0 1px hsl(0,0%,67%) inset;
          display: grid;
          gap: 0.375em 0.875em;
          grid-template-columns: 21.25em 4.125em 5.65em;
          grid-template-rows: 0.75em 1.125em 1.125em 1.125em 1.125em 1.375em;
          font-size: clamp(8px, 2.5vw, 24px);
          margin: auto;
          padding: 0.25em;
          width: 33.25em;
          height: 9em;
        }

        :is(.dark) .interactive-keyboard-wrapper .ikb-keyboard {
           background-image: linear-gradient(135deg, #1b1b1e, #070708);
           box-shadow:
             0 2em 4em -1em rgba(0,0,0,0.6),
             0 0 0 1px rgba(255,255,255,0.07) inset,
             0 1px 1px rgba(255,255,255,0.12) inset;
        }

        .ikb-row {
          display: flex;
          gap: 0.35em;
        }
        .ikb-row:nth-of-type(14) {
          margin: auto;
        }
        .ikb-row:nth-of-type(n + 14):nth-of-type(-3n + 17) {
          transform: translateY(0.25em);
        }
        .interactive-keyboard-wrapper button > span.ikb-bump {
          border-radius: 0.1em;
          box-shadow: -0.05em -0.02em 0 0.05em hsla(0,0%,0%,0.3);
          padding: 0;
          top: 85%;
          left: calc(50% - 0.4em);
          width: 0.8em;
          height: 0.15em;
          transform: none;
        }

        /* Button size */
        .ikb-btn-0 { width: 1.19em; height: 0.75em; }
        .ikb-btn-1 { width: 1.125em; height: 0.75em; }
        .ikb-btn-2 { width: 1.125em; height: 1.125em; }
        .ikb-btn-3 { width: 2em; height: 1.125em; }
        .ikb-btn-4 { width: 2.3em; height: 1.125em; }
        .ikb-btn-5 { width: 3.05em; height: 1.125em; }
        .ikb-btn-6 { width: 1.5625em; height: 1.375em; }
        .ikb-btn-7 { width: 1.8375em; height: 1.375em; }
        .ikb-btn-8 { width: 1.125em; height: 1.375em; }
        .ikb-btn-9 { width: 2.6875em; height: 1.375em; }
        .ikb-btn-10 { width: 1.125em; height: 2.875em; }
        .ikb-btn-longest { width: 8.625em; height: 1.375em; }

        /* Alignment */
        .interactive-keyboard-wrapper button > span.ikb-ul, 
        .interactive-keyboard-wrapper button > span.ikb-ll, 
        .interactive-keyboard-wrapper button > span.ikb-ur, 
        .interactive-keyboard-wrapper button > span.ikb-lr { top: 0; transform: scaleX(0.875); }
        .interactive-keyboard-wrapper button > span.ikb-ul, 
        .interactive-keyboard-wrapper button > span.ikb-ll { justify-content: flex-start; transform-origin: 0 50%; }
        .interactive-keyboard-wrapper button > span.ikb-ur, 
        .interactive-keyboard-wrapper button > span.ikb-lr { justify-content: flex-end; transform-origin: 100% 50%; }
        .interactive-keyboard-wrapper button > span.ikb-ll, 
        .interactive-keyboard-wrapper button > span.ikb-lr { top: auto; bottom: 0; }
        .interactive-keyboard-wrapper button > span.ikb-noxscale { transform: translateY(-50%) scaleX(1); }
        .interactive-keyboard-wrapper button > span.ikb-ll.ikb-noxscale, 
        .interactive-keyboard-wrapper button > span.ikb-lr.ikb-noxscale { transform: scaleX(1); }

        /* Fonts */
        .interactive-keyboard-wrapper button > span.ikb-xxxs { font-size: 0.2em; line-height: 1.5; }
        .interactive-keyboard-wrapper button > span.ikb-xxs { font-size: 0.25em; line-height: 1.5; }
        .interactive-keyboard-wrapper button > span.ikb-xs { font-size: 0.3em; line-height: 1.125; }
        .interactive-keyboard-wrapper button > span.ikb-sm { font-size: 0.4em; line-height: 1.25; }

        /* Icons */
        .ikb-up, .ikb-right, .ikb-down, .ikb-left { width: 0; height: 0; vertical-align: 0.1em; }
        .ikb-up { border-left: 0.25em solid transparent; border-right: 0.25em solid transparent; border-bottom: 0.5em solid currentColor; }
        .ikb-right { border-left: 0.5em solid currentColor; border-top: 0.25em solid transparent; border-bottom: 0.25em solid transparent; }
        .ikb-down { border-left: 0.25em solid transparent; border-right: 0.25em solid transparent; border-top: 0.5em solid currentColor; }
        .ikb-left { border-right: 0.5em solid currentColor; border-top: 0.25em solid transparent; border-bottom: 0.25em solid transparent; }
        
        .ikb-pause { border-left: 0.2em solid; border-right: 0.2em solid; vertical-align: 0.1em; width: 0.475em; height: 0.5em; }
        .ikb-emoji { filter: saturate(0); -webkit-filter: saturate(0); }
        
        .ikb-block { margin-left: 0.1em; height: 0.8em; width: 0.6em; vertical-align: 0.1em; }
        .ikb-cascade { position: relative; height: 1em; width: 1.2em; }
        .ikb-cascade:before, .ikb-cascade:after { content: ""; position: absolute; height: 0.45em; width: 0.8em; }
        .ikb-cascade:before { top: 0; left: 0; }
        .ikb-cascade:after { right: 0; bottom: 0; }
        
        .ikb-block, .ikb-cascade:before, .ikb-cascade:after { border: 1px solid; }
        .ikb-apps:before, .ikb-apps:after { font-weight: bold; display: block; content: "\\25A1\\25A1\\25A1"; line-height: 0.875; }
        
        .interactive-keyboard-wrapper button > span.ikb-noxpad { padding: 0.2em 0; }
      `}),(0,a.jsxs)(`div`,{className:`ikb-keyboard`,children:[(0,a.jsxs)(`div`,{className:`ikb-row`,children:[(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-0`,...v(`esc`),children:(0,a.jsx)(`span`,{className:`ikb-xs`,children:`esc`})}),(0,a.jsxs)(`button`,{type:`button`,className:`ikb-btn-0`,...v(`f1`),children:[(0,a.jsx)(`span`,{className:`ikb-xs ikb-noxscale`,children:(0,a.jsx)(`span`,{className:`ikb-emoji`,children:`🔅`})}),(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F1`})]}),(0,a.jsxs)(`button`,{type:`button`,className:`ikb-btn-0`,...v(`f2`),children:[(0,a.jsx)(`span`,{className:`ikb-xs ikb-noxscale`,children:(0,a.jsx)(`span`,{className:`ikb-emoji`,children:`🔆`})}),(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F2`})]}),(0,a.jsxs)(`button`,{type:`button`,className:`ikb-btn-0`,...v(`f3`),children:[(0,a.jsxs)(`span`,{className:`ikb-xs ikb-noxscale`,children:[(0,a.jsx)(`span`,{className:`ikb-cascade`}),(0,a.jsx)(`span`,{className:`ikb-block`})]}),(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F3`})]}),(0,a.jsxs)(`button`,{type:`button`,className:`ikb-btn-0`,...v(`f4`),children:[(0,a.jsx)(`span`,{className:`ikb-xxxs ikb-noxscale`,children:(0,a.jsx)(`span`,{className:`ikb-apps`})}),(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F4`})]}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-0`,...v(`f5`),children:(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F5`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-0`,...v(`f6`),children:(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F6`})}),(0,a.jsxs)(`button`,{type:`button`,className:`ikb-btn-0`,...v(`f7`),children:[(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[(0,a.jsx)(`span`,{className:`ikb-left`}),(0,a.jsx)(`span`,{className:`ikb-left`})]}),(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F7`})]}),(0,a.jsxs)(`button`,{type:`button`,className:`ikb-btn-0`,...v(`f8`),children:[(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[(0,a.jsx)(`span`,{className:`ikb-right`}),(0,a.jsx)(`span`,{className:`ikb-pause`})]}),(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F8`})]}),(0,a.jsxs)(`button`,{type:`button`,className:`ikb-btn-0`,...v(`f9`),children:[(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[(0,a.jsx)(`span`,{className:`ikb-right`}),(0,a.jsx)(`span`,{className:`ikb-right`})]}),(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F9`})]}),(0,a.jsxs)(`button`,{type:`button`,className:`ikb-btn-0`,...v(`f10`),children:[(0,a.jsx)(`span`,{className:`ikb-xs ikb-noxscale`,children:(0,a.jsx)(`span`,{className:`ikb-emoji`,children:`🔈`})}),(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F10`})]}),(0,a.jsxs)(`button`,{type:`button`,className:`ikb-btn-0`,...v(`f11`),children:[(0,a.jsx)(`span`,{className:`ikb-xs ikb-noxscale`,children:(0,a.jsx)(`span`,{className:`ikb-emoji`,children:`🔉`})}),(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F11`})]}),(0,a.jsxs)(`button`,{type:`button`,className:`ikb-btn-0`,...v(`f12`),children:[(0,a.jsx)(`span`,{className:`ikb-xs ikb-noxscale`,children:(0,a.jsx)(`span`,{className:`ikb-emoji`,children:`🔊`})}),(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F12`})]}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-0`,...v(`eject`),children:(0,a.jsx)(`span`,{className:`ikb-xs ikb-noxscale`,children:`⏏`})})]}),(0,a.jsxs)(`div`,{className:`ikb-row`,children:[(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-1`,...v(`f13`),children:(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F13`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-1`,...v(`f14`),children:(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F14`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-1`,...v(`f15`),children:(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F15`})})]}),(0,a.jsxs)(`div`,{className:`ikb-row`,children:[(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-1`,...v(`f16`),children:(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F16`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-1`,...v(`f17`),children:(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F17`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-1`,...v(`f18`),children:(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F18`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-1`,...v(`f19`),children:(0,a.jsx)(`span`,{className:`ikb-lr ikb-xxxs`,children:`F19`})})]}),(0,a.jsxs)(`div`,{className:`ikb-row`,children:[(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v("`"),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`~`,(0,a.jsx)(`br`,{}),"`"]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`1`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`!`,(0,a.jsx)(`br`,{}),`1`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`2`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`@`,(0,a.jsx)(`br`,{}),`2`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`3`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`#`,(0,a.jsx)(`br`,{}),`3`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`4`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`$`,(0,a.jsx)(`br`,{}),`4`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`5`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`%`,(0,a.jsx)(`br`,{}),`5`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`6`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`^`,(0,a.jsx)(`br`,{}),`6`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`7`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`&`,(0,a.jsx)(`br`,{}),`7`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`8`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`*`,(0,a.jsx)(`br`,{}),`8`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`9`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`(`,(0,a.jsx)(`br`,{}),`9`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`0`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`)`,(0,a.jsx)(`br`,{}),`0`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`-`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`_`,(0,a.jsx)(`br`,{}),`-`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`=`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`+`,(0,a.jsx)(`br`,{}),`=`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-3`,...v(`delete`),children:(0,a.jsx)(`span`,{className:`ikb-lr ikb-xs`,children:`delete`})})]}),(0,a.jsxs)(`div`,{className:`ikb-row`,children:[(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`fn`),children:(0,a.jsx)(`span`,{className:`ikb-xs`,children:`fn`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`home`),children:(0,a.jsx)(`span`,{className:`ikb-xs`,children:`home`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`page up`),children:(0,a.jsx)(`span`,{className:`ikb-xs`,children:`page up`})})]}),(0,a.jsxs)(`div`,{className:`ikb-row`,children:[(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`clear`),children:(0,a.jsx)(`span`,{className:`ikb-xs`,children:`clear`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`=`),children:(0,a.jsx)(`span`,{children:`=`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`/`),children:(0,a.jsx)(`span`,{children:`/`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`*`),children:(0,a.jsx)(`span`,{children:`*`})})]}),(0,a.jsxs)(`div`,{className:`ikb-row`,children:[(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-3`,...v(`tab`),children:(0,a.jsx)(`span`,{className:`ikb-ll ikb-xs`,children:`tab`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`q`),children:(0,a.jsx)(`span`,{children:`Q`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`w`),children:(0,a.jsx)(`span`,{children:`W`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`e`),children:(0,a.jsx)(`span`,{children:`E`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`r`),children:(0,a.jsx)(`span`,{children:`R`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`t`),children:(0,a.jsx)(`span`,{children:`T`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`y`),children:(0,a.jsx)(`span`,{children:`Y`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`u`),children:(0,a.jsx)(`span`,{children:`U`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`i`),children:(0,a.jsx)(`span`,{children:`I`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`o`),children:(0,a.jsx)(`span`,{children:`O`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`p`),children:(0,a.jsx)(`span`,{children:`P`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`[`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`{`,(0,a.jsx)(`br`,{}),`[`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`]`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`}`,(0,a.jsx)(`br`,{}),`]`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`\\`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`|`,(0,a.jsx)(`br`,{}),`\\`]})})]}),(0,a.jsxs)(`div`,{className:`ikb-row`,children:[(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`forward delete`),children:(0,a.jsxs)(`span`,{className:`ikb-xs flex flex-col items-center leading-tight`,children:[(0,a.jsx)(`span`,{children:`del`}),(0,a.jsx)(`span`,{className:`text-[1.5em] leading-none mt-0.5`,children:`⌦`})]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`end`),children:(0,a.jsx)(`span`,{className:`ikb-xs`,children:`end`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`page down`),children:(0,a.jsx)(`span`,{className:`ikb-xs`,children:`page down`})})]}),(0,a.jsxs)(`div`,{className:`ikb-row`,children:[(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`numpad 7`),children:(0,a.jsx)(`span`,{children:`7`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`numpad 8`),children:(0,a.jsx)(`span`,{children:`8`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`numpad 9`),children:(0,a.jsx)(`span`,{children:`9`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`numpad -`),children:(0,a.jsx)(`span`,{children:`-`})})]}),(0,a.jsxs)(`div`,{className:`ikb-row`,children:[(0,a.jsxs)(`button`,{type:`button`,className:`ikb-btn-4`,"aria-pressed":f,...v(`caps lock`),children:[(0,a.jsx)(`span`,{className:`ikb-ul ikb-xs dot-light`,"aria-hidden":`true`,children:`•`}),(0,a.jsx)(`span`,{className:`ikb-ll ikb-xs`,children:`caps lock`})]}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`a`),children:(0,a.jsx)(`span`,{children:`A`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`s`),children:(0,a.jsx)(`span`,{children:`S`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`d`),children:(0,a.jsx)(`span`,{children:`D`})}),(0,a.jsxs)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`f`),children:[(0,a.jsx)(`span`,{children:`F`}),(0,a.jsx)(`span`,{className:`ikb-bump`})]}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`g`),children:(0,a.jsx)(`span`,{children:`G`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`h`),children:(0,a.jsx)(`span`,{children:`H`})}),(0,a.jsxs)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`j`),children:[(0,a.jsx)(`span`,{children:`J`}),(0,a.jsx)(`span`,{className:`ikb-bump`})]}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`k`),children:(0,a.jsx)(`span`,{children:`K`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`l`),children:(0,a.jsx)(`span`,{children:`L`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`;`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`:`,(0,a.jsx)(`br`,{}),`;`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`'`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`"`,(0,a.jsx)(`br`,{}),`'`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-4`,...v(`return`),children:(0,a.jsx)(`span`,{className:`ikb-lr ikb-xs`,children:`return`})})]}),(0,a.jsx)(`div`,{className:`ikb-row`}),(0,a.jsxs)(`div`,{className:`ikb-row`,children:[(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`numpad 4`),children:(0,a.jsx)(`span`,{children:`4`})}),(0,a.jsxs)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`numpad 5`),children:[(0,a.jsx)(`span`,{children:`5`}),(0,a.jsx)(`span`,{className:`ikb-bump`})]}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`numpad 6`),children:(0,a.jsx)(`span`,{children:`6`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`numpad +`),children:(0,a.jsx)(`span`,{children:`+`})})]}),(0,a.jsxs)(`div`,{className:`ikb-row`,children:[(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-5`,...v(`shift`),children:(0,a.jsx)(`span`,{className:`ikb-ll ikb-xs`,children:`shift`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`z`),children:(0,a.jsx)(`span`,{children:`Z`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`x`),children:(0,a.jsx)(`span`,{children:`X`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`c`),children:(0,a.jsx)(`span`,{children:`C`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`v`),children:(0,a.jsx)(`span`,{children:`V`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`b`),children:(0,a.jsx)(`span`,{children:`B`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`n`),children:(0,a.jsx)(`span`,{children:`N`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`m`),children:(0,a.jsx)(`span`,{children:`M`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`,`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`<`,(0,a.jsx)(`br`,{}),`,`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`.`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`>`,(0,a.jsx)(`br`,{}),`.`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`/`),children:(0,a.jsxs)(`span`,{className:`ikb-sm`,children:[`?`,(0,a.jsx)(`br`,{}),`/`]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-5`,...v(`shift`),children:(0,a.jsx)(`span`,{className:`ikb-lr ikb-xs`,children:`shift`})})]}),(0,a.jsx)(`div`,{className:`ikb-row`,children:(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`up`),children:(0,a.jsx)(`span`,{children:(0,a.jsx)(`span`,{className:`ikb-up`})})})}),(0,a.jsxs)(`div`,{className:`ikb-row`,children:[(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`numpad 1`),children:(0,a.jsx)(`span`,{children:`1`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`numpad 2`),children:(0,a.jsx)(`span`,{children:`2`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`numpad 3`),children:(0,a.jsx)(`span`,{children:`3`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-10`,...v(`numpad enter`),children:(0,a.jsx)(`span`,{className:`ikb-lr ikb-xs`,children:`enter`})})]}),(0,a.jsxs)(`div`,{className:`ikb-row`,children:[(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-7`,...v(`control`),children:(0,a.jsx)(`span`,{className:`ikb-ll ikb-xs`,children:`control`})}),(0,a.jsxs)(`button`,{type:`button`,className:`ikb-btn-6`,...v(`option`),children:[(0,a.jsx)(`span`,{className:`ikb-ul ikb-xxs`,children:`alt`}),(0,a.jsx)(`span`,{className:`ikb-ll ikb-xs`,children:`option`})]}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-7`,...v(`command`),children:(0,a.jsxs)(`span`,{className:`ikb-ll ikb-xs flex items-center gap-[0.3em]`,children:[(0,a.jsx)(`span`,{className:`ikb-noxscale text-[1.2em] relative top-[1px]`,children:`⌘`}),(0,a.jsx)(`span`,{children:`command`})]})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-longest`,...v(`space`),children:(0,a.jsx)(`span`,{})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-7`,...v(`command`),children:(0,a.jsxs)(`span`,{className:`ikb-ll ikb-xs flex items-center gap-[0.3em]`,children:[(0,a.jsx)(`span`,{className:`ikb-noxscale text-[1.2em] relative top-[1px]`,children:`⌘`}),(0,a.jsx)(`span`,{children:`command`})]})}),(0,a.jsxs)(`button`,{type:`button`,className:`ikb-btn-6`,...v(`option`),children:[(0,a.jsx)(`span`,{className:`ikb-ur ikb-xxs`,children:`alt`}),(0,a.jsx)(`span`,{className:`ikb-lr ikb-xs`,children:`option`})]}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-7`,...v(`control`),children:(0,a.jsx)(`span`,{className:`ikb-lr ikb-xs`,children:`control`})})]}),(0,a.jsxs)(`div`,{className:`ikb-row`,children:[(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`left`),children:(0,a.jsx)(`span`,{children:(0,a.jsx)(`span`,{className:`ikb-left`})})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`down`),children:(0,a.jsx)(`span`,{children:(0,a.jsx)(`span`,{className:`ikb-down`})})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-2`,...v(`right`),children:(0,a.jsx)(`span`,{children:(0,a.jsx)(`span`,{className:`ikb-right`})})})]}),(0,a.jsxs)(`div`,{className:`ikb-row`,children:[(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-9`,...v(`numpad 0`),children:(0,a.jsx)(`span`,{children:`0`})}),(0,a.jsx)(`button`,{type:`button`,className:`ikb-btn-8`,...v(`numpad .`),children:(0,a.jsx)(`span`,{children:`.`})})]})]})]})}function u(){let[e,t]=(0,i.useState)(null),n=e=>{t(e)};return(0,a.jsx)(`div`,{className:`w-full min-h-[500px] flex flex-col items-center justify-center p-8 rounded-xl overflow-visible relative`,children:(0,a.jsx)(`div`,{className:`w-full pb-8 -mx-8 px-8 flex justify-center items-start`,children:(0,a.jsx)(l,{onKeyClick:n,onKeyPress:n})})})}export{u as InteractiveKeyboardDemo,u as default};