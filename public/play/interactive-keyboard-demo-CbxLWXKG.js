import{a as e,c,t}from"./index-BEYOFpp9.js";import{a as r}from"./adapters-DIU8Oo2V.js";var i=c(e(),1),a=t(),o={Escape:`esc`,F1:`f1`,F2:`f2`,F3:`f3`,F4:`f4`,F5:`f5`,F6:`f6`,F7:`f7`,F8:`f8`,F9:`f9`,F10:`f10`,F11:`f11`,F12:`f12`,F13:`f13`,F14:`f14`,F15:`f15`,F16:`f16`,F17:`f17`,F18:`f18`,F19:`f19`,Backquote:"`",Digit1:`1`,Digit2:`2`,Digit3:`3`,Digit4:`4`,Digit5:`5`,Digit6:`6`,Digit7:`7`,Digit8:`8`,Digit9:`9`,Digit0:`0`,Minus:`-`,Equal:`=`,Backspace:`delete`,Tab:`tab`,KeyQ:`q`,KeyW:`w`,KeyE:`e`,KeyR:`r`,KeyT:`t`,KeyY:`y`,KeyU:`u`,KeyI:`i`,KeyO:`o`,KeyP:`p`,BracketLeft:`[`,BracketRight:`]`,Backslash:`\\`,CapsLock:`caps lock`,KeyA:`a`,KeyS:`s`,KeyD:`d`,KeyF:`f`,KeyG:`g`,KeyH:`h`,KeyJ:`j`,KeyK:`k`,KeyL:`l`,Semicolon:`;`,Quote:`'`,Enter:`return`,ShiftLeft:`shift`,ShiftRight:`shift`,KeyZ:`z`,KeyX:`x`,KeyC:`c`,KeyV:`v`,KeyB:`b`,KeyN:`n`,KeyM:`m`,Comma:`,`,Period:`.`,Slash:`/`,ControlLeft:`control`,ControlRight:`control`,AltLeft:`option`,AltRight:`option`,MetaLeft:`command`,MetaRight:`command`,Space:`space`,ArrowUp:`up`,ArrowDown:`down`,ArrowLeft:`left`,ArrowRight:`right`,Home:`home`,End:`end`,PageUp:`page up`,PageDown:`page down`,Delete:`forward delete`,NumLock:`clear`,NumpadEqual:`=`,NumpadDivide:`/`,NumpadMultiply:`*`,NumpadSubtract:`numpad -`,NumpadAdd:`numpad +`,NumpadEnter:`numpad enter`,Numpad1:`numpad 1`,Numpad2:`numpad 2`,Numpad3:`numpad 3`,Numpad4:`numpad 4`,Numpad5:`numpad 5`,Numpad6:`numpad 6`,Numpad7:`numpad 7`,Numpad8:`numpad 8`,Numpad9:`numpad 9`,Numpad0:`numpad 0`,NumpadDecimal:`numpad .`},s=new Set([`space`,`tab`,`up`,`down`,`left`,`right`,`page up`,`page down`,`home`,`end`,`delete`]);function n({className:e,onKeyClick:c,onKeyPress:t,onPointerEnter:n,onPointerLeave:l,...u}){let[d,f]=i.useState(!1),[p,m]=i.useState(new Set),h=i.useRef(!1);i.useEffect(()=>{let e=e=>{var c;if(!h.current||(c=e.target)&&(c.isContentEditable||c.tagName===`INPUT`||c.tagName===`TEXTAREA`||c.tagName===`SELECT`))return;let r=o[e.code];r&&(s.has(r)&&e.preventDefault(),e.repeat||(r===`caps lock`?f(e.getModifierState(`CapsLock`)):m(e=>new Set(e).add(r)),t?.(r)))},c=e=>{let c=o[e.code];c&&m(e=>{if(c===`command`)return new Set;if(!e.has(c))return e;let t=new Set(e);return t.delete(c),t})},r=()=>m(new Set);return window.addEventListener(`keydown`,e),window.addEventListener(`keyup`,c),window.addEventListener(`blur`,r),()=>{window.removeEventListener(`keydown`,e),window.removeEventListener(`keyup`,c),window.removeEventListener(`blur`,r)}},[t]);let g=e=>{e===`caps lock`&&f(!d),c?.(e)},_=e=>({onClick:()=>g(e),"data-pressed":p.has(e)||void 0});return a.jsxs(`div`,{className:r(`interactive-keyboard-wrapper`,e),onPointerEnter:e=>{h.current=!0,n?.(e)},onPointerLeave:e=>{h.current=!1,m(new Set),l?.(e)},...u,children:[a.jsx(`style`,{children:`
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
      `}),a.jsxs(`div`,{className:`ikb-keyboard`,children:[a.jsxs(`div`,{className:`ikb-row`,children:[a.jsx(`button`,{type:`button`,className:`ikb-btn-0`,..._(`esc`),children:a.jsx(`span`,{className:`ikb-xs`,children:`esc`})}),a.jsxs(`button`,{type:`button`,className:`ikb-btn-0`,..._(`f1`),children:[a.jsx(`span`,{className:`ikb-xs ikb-noxscale`,children:a.jsx(`span`,{className:`ikb-emoji`,children:`🔅`})}),a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F1`})]}),a.jsxs(`button`,{type:`button`,className:`ikb-btn-0`,..._(`f2`),children:[a.jsx(`span`,{className:`ikb-xs ikb-noxscale`,children:a.jsx(`span`,{className:`ikb-emoji`,children:`🔆`})}),a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F2`})]}),a.jsxs(`button`,{type:`button`,className:`ikb-btn-0`,..._(`f3`),children:[a.jsxs(`span`,{className:`ikb-xs ikb-noxscale`,children:[a.jsx(`span`,{className:`ikb-cascade`}),a.jsx(`span`,{className:`ikb-block`})]}),a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F3`})]}),a.jsxs(`button`,{type:`button`,className:`ikb-btn-0`,..._(`f4`),children:[a.jsx(`span`,{className:`ikb-xxxs ikb-noxscale`,children:a.jsx(`span`,{className:`ikb-apps`})}),a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F4`})]}),a.jsx(`button`,{type:`button`,className:`ikb-btn-0`,..._(`f5`),children:a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F5`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-0`,..._(`f6`),children:a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F6`})}),a.jsxs(`button`,{type:`button`,className:`ikb-btn-0`,..._(`f7`),children:[a.jsxs(`span`,{className:`ikb-sm`,children:[a.jsx(`span`,{className:`ikb-left`}),a.jsx(`span`,{className:`ikb-left`})]}),a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F7`})]}),a.jsxs(`button`,{type:`button`,className:`ikb-btn-0`,..._(`f8`),children:[a.jsxs(`span`,{className:`ikb-sm`,children:[a.jsx(`span`,{className:`ikb-right`}),a.jsx(`span`,{className:`ikb-pause`})]}),a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F8`})]}),a.jsxs(`button`,{type:`button`,className:`ikb-btn-0`,..._(`f9`),children:[a.jsxs(`span`,{className:`ikb-sm`,children:[a.jsx(`span`,{className:`ikb-right`}),a.jsx(`span`,{className:`ikb-right`})]}),a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F9`})]}),a.jsxs(`button`,{type:`button`,className:`ikb-btn-0`,..._(`f10`),children:[a.jsx(`span`,{className:`ikb-xs ikb-noxscale`,children:a.jsx(`span`,{className:`ikb-emoji`,children:`🔈`})}),a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F10`})]}),a.jsxs(`button`,{type:`button`,className:`ikb-btn-0`,..._(`f11`),children:[a.jsx(`span`,{className:`ikb-xs ikb-noxscale`,children:a.jsx(`span`,{className:`ikb-emoji`,children:`🔉`})}),a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F11`})]}),a.jsxs(`button`,{type:`button`,className:`ikb-btn-0`,..._(`f12`),children:[a.jsx(`span`,{className:`ikb-xs ikb-noxscale`,children:a.jsx(`span`,{className:`ikb-emoji`,children:`🔊`})}),a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F12`})]}),a.jsx(`button`,{type:`button`,className:`ikb-btn-0`,..._(`eject`),children:a.jsx(`span`,{className:`ikb-xs ikb-noxscale`,children:`⏏`})})]}),a.jsxs(`div`,{className:`ikb-row`,children:[a.jsx(`button`,{type:`button`,className:`ikb-btn-1`,..._(`f13`),children:a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F13`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-1`,..._(`f14`),children:a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F14`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-1`,..._(`f15`),children:a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F15`})})]}),a.jsxs(`div`,{className:`ikb-row`,children:[a.jsx(`button`,{type:`button`,className:`ikb-btn-1`,..._(`f16`),children:a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F16`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-1`,..._(`f17`),children:a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F17`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-1`,..._(`f18`),children:a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F18`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-1`,..._(`f19`),children:a.jsx(`span`,{className:`ikb-lr ikb-xxxs`,children:`F19`})})]}),a.jsxs(`div`,{className:`ikb-row`,children:[a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._("`"),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`~`,a.jsx(`br`,{}),"`"]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`1`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`!`,a.jsx(`br`,{}),`1`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`2`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`@`,a.jsx(`br`,{}),`2`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`3`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`#`,a.jsx(`br`,{}),`3`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`4`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`$`,a.jsx(`br`,{}),`4`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`5`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`%`,a.jsx(`br`,{}),`5`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`6`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`^`,a.jsx(`br`,{}),`6`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`7`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`&`,a.jsx(`br`,{}),`7`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`8`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`*`,a.jsx(`br`,{}),`8`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`9`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`(`,a.jsx(`br`,{}),`9`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`0`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`)`,a.jsx(`br`,{}),`0`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`-`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`_`,a.jsx(`br`,{}),`-`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`=`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`+`,a.jsx(`br`,{}),`=`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-3`,..._(`delete`),children:a.jsx(`span`,{className:`ikb-lr ikb-xs`,children:`delete`})})]}),a.jsxs(`div`,{className:`ikb-row`,children:[a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`fn`),children:a.jsx(`span`,{className:`ikb-xs`,children:`fn`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`home`),children:a.jsx(`span`,{className:`ikb-xs`,children:`home`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`page up`),children:a.jsx(`span`,{className:`ikb-xs`,children:`page up`})})]}),a.jsxs(`div`,{className:`ikb-row`,children:[a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`clear`),children:a.jsx(`span`,{className:`ikb-xs`,children:`clear`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`=`),children:a.jsx(`span`,{children:`=`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`/`),children:a.jsx(`span`,{children:`/`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`*`),children:a.jsx(`span`,{children:`*`})})]}),a.jsxs(`div`,{className:`ikb-row`,children:[a.jsx(`button`,{type:`button`,className:`ikb-btn-3`,..._(`tab`),children:a.jsx(`span`,{className:`ikb-ll ikb-xs`,children:`tab`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`q`),children:a.jsx(`span`,{children:`Q`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`w`),children:a.jsx(`span`,{children:`W`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`e`),children:a.jsx(`span`,{children:`E`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`r`),children:a.jsx(`span`,{children:`R`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`t`),children:a.jsx(`span`,{children:`T`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`y`),children:a.jsx(`span`,{children:`Y`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`u`),children:a.jsx(`span`,{children:`U`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`i`),children:a.jsx(`span`,{children:`I`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`o`),children:a.jsx(`span`,{children:`O`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`p`),children:a.jsx(`span`,{children:`P`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`[`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`{`,a.jsx(`br`,{}),`[`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`]`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`}`,a.jsx(`br`,{}),`]`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`\\`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`|`,a.jsx(`br`,{}),`\\`]})})]}),a.jsxs(`div`,{className:`ikb-row`,children:[a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`forward delete`),children:a.jsxs(`span`,{className:`ikb-xs flex flex-col items-center leading-tight`,children:[a.jsx(`span`,{children:`del`}),a.jsx(`span`,{className:`text-[1.5em] leading-none mt-0.5`,children:`⌦`})]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`end`),children:a.jsx(`span`,{className:`ikb-xs`,children:`end`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`page down`),children:a.jsx(`span`,{className:`ikb-xs`,children:`page down`})})]}),a.jsxs(`div`,{className:`ikb-row`,children:[a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`numpad 7`),children:a.jsx(`span`,{children:`7`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`numpad 8`),children:a.jsx(`span`,{children:`8`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`numpad 9`),children:a.jsx(`span`,{children:`9`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`numpad -`),children:a.jsx(`span`,{children:`-`})})]}),a.jsxs(`div`,{className:`ikb-row`,children:[a.jsxs(`button`,{type:`button`,className:`ikb-btn-4`,"aria-pressed":d,..._(`caps lock`),children:[a.jsx(`span`,{className:`ikb-ul ikb-xs dot-light`,"aria-hidden":`true`,children:`•`}),a.jsx(`span`,{className:`ikb-ll ikb-xs`,children:`caps lock`})]}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`a`),children:a.jsx(`span`,{children:`A`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`s`),children:a.jsx(`span`,{children:`S`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`d`),children:a.jsx(`span`,{children:`D`})}),a.jsxs(`button`,{type:`button`,className:`ikb-btn-2`,..._(`f`),children:[a.jsx(`span`,{children:`F`}),a.jsx(`span`,{className:`ikb-bump`})]}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`g`),children:a.jsx(`span`,{children:`G`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`h`),children:a.jsx(`span`,{children:`H`})}),a.jsxs(`button`,{type:`button`,className:`ikb-btn-2`,..._(`j`),children:[a.jsx(`span`,{children:`J`}),a.jsx(`span`,{className:`ikb-bump`})]}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`k`),children:a.jsx(`span`,{children:`K`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`l`),children:a.jsx(`span`,{children:`L`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`;`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`:`,a.jsx(`br`,{}),`;`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`'`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`"`,a.jsx(`br`,{}),`'`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-4`,..._(`return`),children:a.jsx(`span`,{className:`ikb-lr ikb-xs`,children:`return`})})]}),a.jsx(`div`,{className:`ikb-row`}),a.jsxs(`div`,{className:`ikb-row`,children:[a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`numpad 4`),children:a.jsx(`span`,{children:`4`})}),a.jsxs(`button`,{type:`button`,className:`ikb-btn-2`,..._(`numpad 5`),children:[a.jsx(`span`,{children:`5`}),a.jsx(`span`,{className:`ikb-bump`})]}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`numpad 6`),children:a.jsx(`span`,{children:`6`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`numpad +`),children:a.jsx(`span`,{children:`+`})})]}),a.jsxs(`div`,{className:`ikb-row`,children:[a.jsx(`button`,{type:`button`,className:`ikb-btn-5`,..._(`shift`),children:a.jsx(`span`,{className:`ikb-ll ikb-xs`,children:`shift`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`z`),children:a.jsx(`span`,{children:`Z`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`x`),children:a.jsx(`span`,{children:`X`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`c`),children:a.jsx(`span`,{children:`C`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`v`),children:a.jsx(`span`,{children:`V`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`b`),children:a.jsx(`span`,{children:`B`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`n`),children:a.jsx(`span`,{children:`N`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`m`),children:a.jsx(`span`,{children:`M`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`,`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`<`,a.jsx(`br`,{}),`,`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`.`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`>`,a.jsx(`br`,{}),`.`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`/`),children:a.jsxs(`span`,{className:`ikb-sm`,children:[`?`,a.jsx(`br`,{}),`/`]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-5`,..._(`shift`),children:a.jsx(`span`,{className:`ikb-lr ikb-xs`,children:`shift`})})]}),a.jsx(`div`,{className:`ikb-row`,children:a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`up`),children:a.jsx(`span`,{children:a.jsx(`span`,{className:`ikb-up`})})})}),a.jsxs(`div`,{className:`ikb-row`,children:[a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`numpad 1`),children:a.jsx(`span`,{children:`1`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`numpad 2`),children:a.jsx(`span`,{children:`2`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`numpad 3`),children:a.jsx(`span`,{children:`3`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-10`,..._(`numpad enter`),children:a.jsx(`span`,{className:`ikb-lr ikb-xs`,children:`enter`})})]}),a.jsxs(`div`,{className:`ikb-row`,children:[a.jsx(`button`,{type:`button`,className:`ikb-btn-7`,..._(`control`),children:a.jsx(`span`,{className:`ikb-ll ikb-xs`,children:`control`})}),a.jsxs(`button`,{type:`button`,className:`ikb-btn-6`,..._(`option`),children:[a.jsx(`span`,{className:`ikb-ul ikb-xxs`,children:`alt`}),a.jsx(`span`,{className:`ikb-ll ikb-xs`,children:`option`})]}),a.jsx(`button`,{type:`button`,className:`ikb-btn-7`,..._(`command`),children:a.jsxs(`span`,{className:`ikb-ll ikb-xs flex items-center gap-[0.3em]`,children:[a.jsx(`span`,{className:`ikb-noxscale text-[1.2em] relative top-[1px]`,children:`⌘`}),a.jsx(`span`,{children:`command`})]})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-longest`,..._(`space`),children:a.jsx(`span`,{})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-7`,..._(`command`),children:a.jsxs(`span`,{className:`ikb-ll ikb-xs flex items-center gap-[0.3em]`,children:[a.jsx(`span`,{className:`ikb-noxscale text-[1.2em] relative top-[1px]`,children:`⌘`}),a.jsx(`span`,{children:`command`})]})}),a.jsxs(`button`,{type:`button`,className:`ikb-btn-6`,..._(`option`),children:[a.jsx(`span`,{className:`ikb-ur ikb-xxs`,children:`alt`}),a.jsx(`span`,{className:`ikb-lr ikb-xs`,children:`option`})]}),a.jsx(`button`,{type:`button`,className:`ikb-btn-7`,..._(`control`),children:a.jsx(`span`,{className:`ikb-lr ikb-xs`,children:`control`})})]}),a.jsxs(`div`,{className:`ikb-row`,children:[a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`left`),children:a.jsx(`span`,{children:a.jsx(`span`,{className:`ikb-left`})})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`down`),children:a.jsx(`span`,{children:a.jsx(`span`,{className:`ikb-down`})})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-2`,..._(`right`),children:a.jsx(`span`,{children:a.jsx(`span`,{className:`ikb-right`})})})]}),a.jsxs(`div`,{className:`ikb-row`,children:[a.jsx(`button`,{type:`button`,className:`ikb-btn-9`,..._(`numpad 0`),children:a.jsx(`span`,{children:`0`})}),a.jsx(`button`,{type:`button`,className:`ikb-btn-8`,..._(`numpad .`),children:a.jsx(`span`,{children:`.`})})]})]})]})}function l(){let[e,c]=i.useState(null),t=e=>{c(e)};return a.jsx(`div`,{className:`w-full min-h-[500px] flex flex-col items-center justify-center p-8 rounded-xl overflow-visible relative`,children:a.jsx(`div`,{className:`w-full pb-8 -mx-8 px-8 flex justify-center items-start`,children:a.jsx(n,{onKeyClick:t,onKeyPress:t})})})}export{l as InteractiveKeyboardDemo};