import{a,t}from"./index-BEYOFpp9.js";import{a as n}from"./adapters-DIU8Oo2V.js";a();var r=t();function i({title:a=`An awesome title`,className:t,...i}){return``+encodeURIComponent(`
    <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1' color-interpolation-filters='sRGB'>
      <g>
        <rect width='1' height='1' fill='black' />
        <rect width='1' height='1' fill='url(#red)' style='mix-blend-mode:screen' />
        <rect width='1' height='1' fill='url(#green)' style='mix-blend-mode:screen' />
        <rect width='1' height='1' fill='url(#yellow)' style='mix-blend-mode:screen' />
      </g>
      <defs>
        <radialGradient id='yellow' cx='0' cy='0' r='1' >
          <stop stop-color='yellow' />
          <stop stop-color='yellow' offset='1' stop-opacity='0' />
        </radialGradient>
        <radialGradient id='green' cx='1' cy='0' r='1' >
          <stop stop-color='green' />
          <stop stop-color='green' offset='1' stop-opacity='0' />
        </radialGradient>
        <radialGradient id='red' cx='0' cy='1' r='1' >
          <stop stop-color='red' />
          <stop stop-color='red' offset='1' stop-opacity='0' />
        </radialGradient>
      </defs>
    </svg>
  `),r.jsxs(`section`,{className:n(`aurora-hero-wrapper w-full min-h-[400px] h-[500px] sm:h-[600px] relative overflow-hidden`,t),...i,children:[r.jsx(`style`,{children:`
        .aurora-hero-wrapper {
          --stripe-color: #000;
          --bg-filter: blur(10px) opacity(50%) saturate(200%);
          background: var(--stripe-color);
          font-family: Inter, sans-serif;
        }
        :is(.dark) .aurora-hero-wrapper {
          --stripe-color: #fff;
          --bg-filter: blur(10px) invert(100%);
        }
        @keyframes smoothBg {
          from { background-position: 50% 50%, 50% 50%; }
          to { background-position: 350% 50%, 350% 50%; }
        }
        .aurora-hero-bg {
          width: 100%;
          height: 100%;
          position: absolute;
          inset: 0;
          --stripes: repeating-linear-gradient(
            100deg, 
            var(--stripe-color) 0%, 
            var(--stripe-color) 7%, 
            transparent 10%, 
            transparent 12%, 
            var(--stripe-color) 16%
          );
          --rainbow: repeating-linear-gradient(
            100deg, 
            #60a5fa 10%, 
            #e879f9 15%, 
            #60a5fa 20%, 
            #5eead4 25%, 
            #60a5fa 30%
          );
          background-image: var(--stripes), var(--rainbow);
          background-size: 300%, 200%;
          background-position: 50% 50%, 50% 50%;
          filter: var(--bg-filter);
          mask-image: radial-gradient(ellipse at 100% 0%, black 40%, transparent 70%);
          -webkit-mask-image: radial-gradient(ellipse at 100% 0%, black 40%, transparent 70%);
        }
        .aurora-hero-bg::after {
          content: "";
          position: absolute;
          inset: 0;
          background-image: var(--stripes), var(--rainbow);
          background-size: 200%, 100%;
          animation: smoothBg 60s linear infinite;
          background-attachment: fixed;
          mix-blend-mode: difference;
        }
        .aurora-content {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: flex;
          place-content: center;
          place-items: center;
          flex-flow: column;
          gap: 4.5%;
          text-align: center;
          backdrop-filter: contrast(0.9) blur(7px) url(#fluted);
          -webkit-backdrop-filter: contrast(0.9) blur(7px) url(#fluted);
          mix-blend-mode: difference;
          filter: invert(1);
        }
        .h1-scalingSize {
          font-size: calc(1rem - -5vw);
          position: relative;
          isolation: isolate;
          font-weight: 700;
        }
        .h1-scalingSize::first-letter {
          font-size: 300%;
        }
        .h1-scalingSize::before {
          content: attr(data-text);
          position: absolute;
          inset: 0;
          background: white;
          text-shadow: 0 0 1px #ffffff;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          background-color: white;
          -webkit-mask: linear-gradient(#000 0 0) luminance;
          mask: linear-gradient(#000 0 0) luminance, alpha;
          backdrop-filter: blur(19px) brightness(12.5);
          -webkit-text-stroke: 1px white;
          display: flex;
          margin: auto;
          z-index: 1;
          pointer-events: none;
        }
      `}),r.jsx(`div`,{className:`aurora-hero-bg`}),r.jsx(`div`,{className:`aurora-content`,children:r.jsx(`h1`,{className:`h1-scalingSize`,"data-text":a,children:a})}),r.jsx(`svg`,{version:`1.1`,xmlns:`http://www.w3.org/2000/svg`,xmlnsXlink:`http://www.w3.org/1999/xlink`,colorInterpolationFilters:`sRGB`,style:{position:`absolute`,opacity:0,height:0,width:0,pointerEvents:`none`},"aria-hidden":`true`,focusable:`false`,children:r.jsxs(`filter`,{id:`fluted`,primitiveUnits:`objectBoundingBox`,children:[r.jsx(`feImage`,{x:`0`,y:`0`,result:`image_0`,crossOrigin:`anonymous`,href:`data:image/svg+xml,%0A%20%20%20%20%3Csvg%20xmlns%3D'http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg'%20viewBox%3D'0%200%201%201'%20color-interpolation-filters%3D'sRGB'%3E%0A%20%20%20%20%20%20%3Cg%3E%0A%20%20%20%20%20%20%20%20%3Crect%20width%3D'1'%20height%3D'1'%20fill%3D'black'%20%2F%3E%0A%20%20%20%20%20%20%20%20%3Crect%20width%3D'1'%20height%3D'1'%20fill%3D'url(%23red)'%20style%3D'mix-blend-mode%3Ascreen'%20%2F%3E%0A%20%20%20%20%20%20%20%20%3Crect%20width%3D'1'%20height%3D'1'%20fill%3D'url(%23green)'%20style%3D'mix-blend-mode%3Ascreen'%20%2F%3E%0A%20%20%20%20%20%20%20%20%3Crect%20width%3D'1'%20height%3D'1'%20fill%3D'url(%23yellow)'%20style%3D'mix-blend-mode%3Ascreen'%20%2F%3E%0A%20%20%20%20%20%20%3C%2Fg%3E%0A%20%20%20%20%20%20%3Cdefs%3E%0A%20%20%20%20%20%20%20%20%3CradialGradient%20id%3D'yellow'%20cx%3D'0'%20cy%3D'0'%20r%3D'1'%20%3E%0A%20%20%20%20%20%20%20%20%20%20%3Cstop%20stop-color%3D'yellow'%20%2F%3E%0A%20%20%20%20%20%20%20%20%20%20%3Cstop%20stop-color%3D'yellow'%20offset%3D'1'%20stop-opacity%3D'0'%20%2F%3E%0A%20%20%20%20%20%20%20%20%3C%2FradialGradient%3E%0A%20%20%20%20%20%20%20%20%3CradialGradient%20id%3D'green'%20cx%3D'1'%20cy%3D'0'%20r%3D'1'%20%3E%0A%20%20%20%20%20%20%20%20%20%20%3Cstop%20stop-color%3D'green'%20%2F%3E%0A%20%20%20%20%20%20%20%20%20%20%3Cstop%20stop-color%3D'green'%20offset%3D'1'%20stop-opacity%3D'0'%20%2F%3E%0A%20%20%20%20%20%20%20%20%3C%2FradialGradient%3E%0A%20%20%20%20%20%20%20%20%3CradialGradient%20id%3D'red'%20cx%3D'0'%20cy%3D'1'%20r%3D'1'%20%3E%0A%20%20%20%20%20%20%20%20%20%20%3Cstop%20stop-color%3D'red'%20%2F%3E%0A%20%20%20%20%20%20%20%20%20%20%3Cstop%20stop-color%3D'red'%20offset%3D'1'%20stop-opacity%3D'0'%20%2F%3E%0A%20%20%20%20%20%20%20%20%3C%2FradialGradient%3E%0A%20%20%20%20%20%20%3C%2Fdefs%3E%0A%20%20%20%20%3C%2Fsvg%3E%0A%20%20`,preserveAspectRatio:`none meet`,width:`.03`,height:`1`}),r.jsx(`feTile`,{in:`image_0`,result:`tile_0`}),r.jsx(`feGaussianBlur`,{stdDeviation:`.0001`,edgeMode:`none`,in:`tile_0`,result:`bar_smoothness`,x:`0`,y:`0`}),r.jsx(`feDisplacementMap`,{scale:`.08`,xChannelSelector:`R`,yChannelSelector:`G`,in:`SourceGraphic`,in2:`bar_smoothness`,result:`displacement_0`})]})})]})}function e(){return r.jsx(`div`,{className:`w-full h-full`,children:r.jsx(i,{title:``,className:`h-full min-h-[500px] sm:min-h-full`})})}export{e as AuroraHeroDemo};