import{a as e,c as t,t as n}from"./index-BEYOFpp9.js";import{B as r,E as i,F,G,J as ee,K,M as te,N as ne,P as re,Q,S,U as ie,V as ae,Z as oe,_ as se,a as ce,at as u,c,ct as h,d as le,f,j as ue,m as de,o as et,ot as m,p,r as tt,ut as g,v,w as nt,y as rt,z as it}from"./three.module-oatMgX7O.js";import{a}from"./adapters-DIU8Oo2V.js";var y=t(e(),1),b={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},x=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},l=new r(-1,1,1,-1,0,1),C=new class extends c{constructor(){super(),this.setAttribute(`position`,new v([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new v([0,2,0,0,2,0],2))}},w=class{constructor(e){this._mesh=new te(C,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,l)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},T=class extends x{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof Q?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=m.clone(e.uniforms),this.material=new Q({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new w(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?e.setRenderTarget(null):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil)),this._fsQuad.render(e)}dispose(){this.material.dispose(),this._fsQuad.dispose()}},E=class extends x{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state,F,G;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0),this.inverse?(F=0,G=1):(F=1,G=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,F,0xffffffff),i.buffers.stencil.setClear(G),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},D=class extends x{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},at=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new h);this._width=n.width,this._height=n.height,t=new g(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:S}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new T(b),this.copyPass.material.blending=0,this.timer=new u}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}E!==void 0&&(r instanceof E?n=!0:r instanceof D&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new h);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,(e=this.renderTarget1.clone()).setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},ot=class extends x{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new f}render(e,t,n){let r=e.autoClear,i,F;e.autoClear=!1,this.overrideMaterial!==null&&(F=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=F),e.autoClear=r}},O={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},st=class extends x{constructor(){super(),this.isOutputPass=!0,this.uniforms=m.clone(O.uniforms),this.material=new K({name:O.name,uniforms:this.uniforms,vertexShader:O.vertexShader,fragmentShader:O.fragmentShader}),this._fsQuad=new w(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},p.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?e.setRenderTarget(null):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil)),this._fsQuad.render(e)}dispose(){this.material.dispose(),this._fsQuad.dispose()}},k=n(),A=128,ct={uniforms:{tDiffuse:{value:null},shiftAmount:{value:.005},vignetteRadius:{value:.3},vignetteSoftness:{value:.3}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float shiftAmount;
    uniform float vignetteRadius;
    uniform float vignetteSoftness;
    varying vec2 vUv;

    void main() {
      vec2 center = vec2(0.5);
      float dist = distance(vUv, center);
      float horzQuadrant = sign(vUv.x - center.x);
      float vertQuadrant = sign(vUv.y - center.y);

      float vignetteFactor = smoothstep(vignetteRadius, vignetteRadius + vignetteSoftness, dist);
      float currentShift = shiftAmount * vignetteFactor;

      float r = texture2D(tDiffuse, vUv + vec2(currentShift * horzQuadrant, currentShift * vertQuadrant)).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - vec2(currentShift * horzQuadrant, currentShift * vertQuadrant)).b;

      float darken = 1.0 - vignetteFactor * 0.5;
      gl_FragColor = vec4(vec3(r, g, b) * darken, 1.0);
    }
  `};function lt(e){return e.replace(`#include <common>`,`#include <common>
      varying float vHeight;
      attribute vec2 aOffset;
      uniform sampler2D uTrailTexture;
      uniform int       uTrailCount;
      uniform float     uWaveSpeed;
      uniform float     uWaveFreq;
      uniform float     uWaveWidth;
      uniform float     uFadeTime;
      uniform float     uAmplitude;
      uniform float     uJitter;
      uniform float     uMaxHeight;

      vec2 hash2( vec2 p ) {
        p = vec2( dot( p, vec2( 127.1, 311.7 ) ), dot( p, vec2( 269.5, 183.3 ) ) );
        return fract( sin( p ) * 43758.5453123 ) - 0.5;
      }`).replace(`#include <begin_vertex>`,`#include <begin_vertex>

      vHeight = 0.0;

      if ( position.y > 0.0 ) {
        vec2 jitter  = hash2( aOffset ) * uJitter;
        vec2 worldXZ = aOffset + jitter;
        float waveHeight  = 0.0;
        float totalWeight = 0.0;

        for ( int i = 0; i < uTrailCount; i++ ) {
          vec4 td = texture2D( uTrailTexture, vec2( ( float(i) + 0.5 ) / 128.0, 0.5 ) );
          float dist      = length( worldXZ - td.rg );
          float wavefront = uWaveSpeed * td.b;
          float relDist   = dist - wavefront;

          float window = exp( -( relDist * relDist ) / ( uWaveWidth * uWaveWidth ) );
          float fade   = exp( -td.b / uFadeTime );
          float atten  = 1.0 / ( 1.0 + dist * 0.1 );
          float weight = fade * window * atten * td.a;

          waveHeight  += weight * cos( uWaveFreq * relDist );
          totalWeight += weight;
        }

        waveHeight /= max( totalWeight, 1.0 );

        float displacement = clamp( waveHeight * uAmplitude, -uMaxHeight, uMaxHeight );
        transformed.y += displacement;
        vHeight = displacement;
      }`)}function j({children:e,className:t,gridSize:n=40,colorBase:r=`#ffffff`,colorHigh:K=`#0055ff`,waveAmplitude:Q=.4,waveSpeed:S=6,waveFrequency:u=1.2,waveWidth:c=3,waveMaxHeight:m=.4,waveJitter:p=.2,autoAnimate:g=!0,vignette:v=!0}){let b=y.useRef(null),x=y.useRef(null),l=y.useRef({colorBase:r,colorHigh:K,waveAmplitude:Q,waveSpeed:S,waveFrequency:u,waveWidth:c,waveMaxHeight:m,waveJitter:p,autoAnimate:g});return y.useEffect(()=>{l.current={colorBase:r,colorHigh:K,waveAmplitude:Q,waveSpeed:S,waveFrequency:u,waveWidth:c,waveMaxHeight:m,waveJitter:p,autoAnimate:g}}),y.useEffect(()=>{let e=b.current,t=x.current;if(!e||!t)return;let g=n*.81,a=()=>({width:e.clientWidth||1,height:e.clientHeight||1,pixelRatio:Math.min(window.devicePixelRatio,2)}),y=a(),C=new oe;C.background=new f(r).multiplyScalar(.5);let w=Math.PI*.03,E=Math.PI*.05,D=new h(0,0),O=new h(0,0),k=new ae(40,y.width/y.height,.1,500),j=12,M=()=>{let e=ue.degToRad(k.fov)/2,t=Math.atan(Math.tan(e)*k.aspect),n=g/2;j=Math.min(n/Math.tan(e),n/Math.tan(t))*.9+1.5},N=(e,t)=>{let n=t*w,r=e*E;k.position.set(-j*Math.cos(n)*Math.sin(r),j*Math.cos(n)*Math.cos(r),j*Math.sin(n)),k.up.set(0,0,-1),k.lookAt(0,0,0)};M(),N(0,0),C.add(k);let ut=new ce(`#ffffff`,.5);C.add(ut);let P=new se(`#ffffff`,4);P.position.set(-20,10,6),P.castShadow=!0,P.shadow.mapSize.set(1024,1024),P.shadow.radius=6,P.shadow.camera.near=.1,P.shadow.camera.far=60,P.shadow.camera.left=-22,P.shadow.camera.right=22,P.shadow.camera.top=22,P.shadow.camera.bottom=-22,P.shadow.bias=1e-4,C.add(P);let dt=new se(`#ffffff`,1);dt.position.set(10,5,-3),C.add(dt);let _=new Float32Array(512),I=new de(_,A,1,G,rt);I.needsUpdate=!0;let L={uTrailTexture:{value:I},uTrailCount:{value:0},uFadeTime:{value:2},uWaveSpeed:{value:S},uWaveFreq:{value:u},uWaveWidth:{value:c},uAmplitude:{value:Q},uJitter:{value:p},uMaxHeight:{value:m}},R={uColorBase:{value:new f(r)},uColorHigh:{value:new f(K)}},z=[],B=null,en=0,V=0,H=!0,U=new te(new ie(g,g),new ne({side:2,visible:!1}));U.rotation.x=-Math.PI/2,U.updateMatrixWorld(!0);let tn=new ee,W=new h,nn=e=>{let n=t.getBoundingClientRect();if(!n.width||!n.height)return;W.set((e.clientX-n.left)/n.width*2-1,-((e.clientY-n.top)/n.height)*2+1),D.copy(W),tn.setFromCamera(W,k);let r=tn.intersectObject(U);if(r.length===0)return;let{x:i,z:F}=r[0].point,G=0;if(B){let e=i-B.x,t=F-B.z;if((G=Math.sqrt(e*e+t*t))<.1)return}z.length>=A&&z.shift(),z.push({x:i,z:F,age:0,distDelta:G}),B={x:i,z:F},en=0,H=!1,V=0};t.addEventListener(`pointermove`,nn);let rn=()=>{D.set(0,0),B=null};t.addEventListener(`pointerleave`,rn);let an=()=>{let e=(Math.random()*.5-.25)*g,t=(Math.random()*.5-.25)*g,n=.8+Math.random()*.2;z.length>=A&&z.shift(),z.push({x:e,z:t,age:0,distDelta:n})},on=e=>{for(let t=z.length-1;t>=0;t--)z[t].age+=e,z[t].age>8&&z.splice(t,1);(en+=e)>=3&&!H&&l.current.autoAnimate&&(H=!0,V=0),H&&l.current.autoAnimate&&(V+=e)>=1.5&&(an(),V=0);let t=Math.min(z.length,A);if(t>0||L.uTrailCount.value>0){for(let e=0;e<t;e++){let t=e*4;_[t]=z[e].x,_[t+1]=z[e].z,_[t+2]=z[e].age,_[t+3]=z[e].distDelta}I.needsUpdate=!0,L.uTrailCount.value=t}},sn=n*n,o=new et(.8,3,.8),s=new nt(new Float32Array(sn*2),2);o.setAttribute(`aOffset`,s);let q=new F({color:0xffffff});q.onBeforeCompile=e=>{Object.assign(e.uniforms,L,R),e.vertexShader=lt(e.vertexShader),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
          varying float vHeight;
          uniform vec3  uColorBase;
          uniform vec3  uColorHigh;
          uniform float uMaxHeight;`).replace(`#include <color_fragment>`,`#include <color_fragment>
          float t = clamp( vHeight / uMaxHeight, 0.0, 1.0 );
          diffuseColor.rgb = mix( uColorBase, uColorHigh, t );`)};let J=new re;J.onBeforeCompile=e=>{Object.assign(e.uniforms,L),e.vertexShader=lt(e.vertexShader)};let Y=new i(o,q,sn);Y.customDepthMaterial=J,Y.castShadow=!0,Y.receiveShadow=!0,C.add(Y);let X=new it,cn=(n-1)*.81/2;for(let e=0;e<n;e++)for(let t=0;t<n;t++){let r=e*n+t,i=e*.81-cn,F=t*.81-cn;X.position.set(i,0,F),X.updateMatrix(),Y.setMatrixAt(r,X.matrix),s.setXY(r,i,F)}Y.instanceMatrix.needsUpdate=!0,s.needsUpdate=!0;let Z=new tt({canvas:t,antialias:!0});Z.toneMapping=4,Z.toneMappingExposure=1.95,Z.shadowMap.enabled=!0,Z.shadowMap.type=1,Z.setClearColor(`#808080`),Z.setSize(y.width,y.height),Z.setPixelRatio(y.pixelRatio);let d=new at(Z);d.addPass(new ot(C,k));let ln=new T(ct);v&&d.addPass(ln),d.addPass(new st),d.setSize(y.width,y.height),d.setPixelRatio(y.pixelRatio);let $=()=>{y=a(),k.aspect=y.width/y.height,k.updateProjectionMatrix(),M(),N(O.x,O.y),Z.setSize(y.width,y.height),Z.setPixelRatio(y.pixelRatio),d.setSize(y.width,y.height),d.setPixelRatio(y.pixelRatio)},un=new ResizeObserver($);un.observe(e),window.addEventListener(`resize`,$);let dn=new le;return Z.setAnimationLoop(()=>{let e=dn.getDelta(),t=l.current;L.uWaveSpeed.value=t.waveSpeed,L.uWaveFreq.value=t.waveFrequency,L.uWaveWidth.value=t.waveWidth,L.uAmplitude.value=t.waveAmplitude,L.uJitter.value=t.waveJitter,L.uMaxHeight.value=t.waveMaxHeight,R.uColorBase.value.set(t.colorBase),R.uColorHigh.value.set(t.colorHigh),C.background=new f(t.colorBase).multiplyScalar(.5),on(e),O.x+=(D.x-O.x)*.04,O.y+=(D.y-O.y)*.04,N(O.x,O.y),d.render()}),()=>{Z.setAnimationLoop(null),window.removeEventListener(`resize`,$),t.removeEventListener(`pointermove`,nn),t.removeEventListener(`pointerleave`,rn),un.disconnect(),o.dispose(),q.dispose(),J.dispose(),U.geometry.dispose(),U.material.dispose(),I.dispose(),d.dispose(),Z.dispose()}},[n,v]),k.jsxs(`div`,{ref:b,className:a(`relative h-full w-full overflow-hidden`,t),children:[k.jsx(`canvas`,{ref:x,className:`block h-full w-full`}),e!=null&&k.jsx(`div`,{className:`pointer-events-none absolute inset-0`,children:e})]})}function M(){return k.jsx(`div`,{className:`relative h-full min-h-[360px] w-full overflow-hidden rounded-xl`,children:k.jsx(j,{colorBase:`#ffffff`,colorHigh:`#0055ff`,children:k.jsxs(`div`,{className:`pointer-events-none flex h-full w-full flex-col items-center justify-center px-5 text-center`,children:[k.jsx(`h2`,{className:`text-4xl font-bold tracking-tight text-neutral-950 sm:text-6xl`,children:`Wave Grid`}),k.jsx(`p`,{className:`mt-3 max-w-md text-sm leading-6 text-neutral-700 sm:text-base`,children:`Move your cursor across the grid to send ripples through the cubes.`})]})})})}export{M as WaveGridBackgroundDemo};