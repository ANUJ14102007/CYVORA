import{a as e,c as t,t as n}from"./index-CUNwdgVc.js";import{B as r,E as i,F as a,G as o,J as ee,K as s,M as te,N as ne,P as re,Q as c,S as l,U as ie,V as ae,Z as oe,_ as se,a as ce,at as u,c as d,ct as f,d as le,f as p,j as ue,m as de,o as fe,ot as m,p as h,r as pe,ut as g,v as _,w as me,y as he,z as ge}from"./three.module-CB9ELfzn.js";import{a as v}from"./adapters-C6Bkcq54.js";var y=t(e(),1),b={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`},x=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},S=new r(-1,1,1,-1,0,1),C=new class extends d{constructor(){super(),this.setAttribute(`position`,new _([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new _([0,2,0,0,2,0],2))}},w=class{constructor(e){this._mesh=new te(C,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,S)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},_e=class extends x{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof c?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=m.clone(e.uniforms),this.material=new c({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new w(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},T=class extends x{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},ve=class extends x{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},ye=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new f);this._width=n.width,this._height=n.height,t=new g(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:l}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new _e(b),this.copyPass.material.blending=0,this.timer=new u}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}T!==void 0&&(r instanceof T?n=!0:r instanceof ve&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new f);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},be=class extends x{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new p}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},E={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`},xe=class extends x{constructor(){super(),this.isOutputPass=!0,this.uniforms=m.clone(E.uniforms),this.material=new s({name:E.name,uniforms:this.uniforms,vertexShader:E.vertexShader,fragmentShader:E.fragmentShader}),this._fsQuad=new w(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},h.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},D=n(),O=128,Se={uniforms:{tDiffuse:{value:null},shiftAmount:{value:.005},vignetteRadius:{value:.3},vignetteSoftness:{value:.3}},vertexShader:`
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
  `};function Ce(e){return e.replace(`#include <common>`,`#include <common>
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
      }`)}function k({children:e,className:t,gridSize:n=40,colorBase:r=`#ffffff`,colorHigh:s=`#0055ff`,waveAmplitude:c=.4,waveSpeed:l=6,waveFrequency:u=1.2,waveWidth:d=3,waveMaxHeight:m=.4,waveJitter:h=.2,autoAnimate:g=!0,vignette:_=!0}){let b=(0,y.useRef)(null),x=(0,y.useRef)(null),S=(0,y.useRef)({colorBase:r,colorHigh:s,waveAmplitude:c,waveSpeed:l,waveFrequency:u,waveWidth:d,waveMaxHeight:m,waveJitter:h,autoAnimate:g});return(0,y.useEffect)(()=>{S.current={colorBase:r,colorHigh:s,waveAmplitude:c,waveSpeed:l,waveFrequency:u,waveWidth:d,waveMaxHeight:m,waveJitter:h,autoAnimate:g}}),(0,y.useEffect)(()=>{let e=b.current,t=x.current;if(!e||!t)return;let g=.8,v=n*.81,y=()=>({width:e.clientWidth||1,height:e.clientHeight||1,pixelRatio:Math.min(window.devicePixelRatio,2)}),C=y(),w=new oe;w.background=new p(r).multiplyScalar(.5);let T=Math.PI*.03,ve=Math.PI*.05,E=new f(0,0),D=new f(0,0),k=new ae(40,C.width/C.height,.1,500),A=12,we=()=>{let e=ue.degToRad(k.fov)/2,t=Math.atan(Math.tan(e)*k.aspect),n=v/2;A=Math.min(n/Math.tan(e),n/Math.tan(t))*.9+1.5},j=(e,t)=>{let n=t*T,r=e*ve;k.position.set(-A*Math.cos(n)*Math.sin(r),A*Math.cos(n)*Math.cos(r),A*Math.sin(n)),k.up.set(0,0,-1),k.lookAt(0,0,0)};we(),j(0,0),w.add(k);let Te=new ce(`#ffffff`,.5);w.add(Te);let M=new se(`#ffffff`,4);M.position.set(-20,10,6),M.castShadow=!0,M.shadow.mapSize.set(1024,1024),M.shadow.radius=6,M.shadow.camera.near=.1,M.shadow.camera.far=60,M.shadow.camera.left=-22,M.shadow.camera.right=22,M.shadow.camera.top=22,M.shadow.camera.bottom=-22,M.shadow.bias=1e-4,w.add(M);let Ee=new se(`#ffffff`,1);Ee.position.set(10,5,-3),w.add(Ee);let N=new Float32Array(512),P=new de(N,O,1,o,he);P.needsUpdate=!0;let F={uTrailTexture:{value:P},uTrailCount:{value:0},uFadeTime:{value:2},uWaveSpeed:{value:l},uWaveFreq:{value:u},uWaveWidth:{value:d},uAmplitude:{value:c},uJitter:{value:h},uMaxHeight:{value:m}},I={uColorBase:{value:new p(r)},uColorHigh:{value:new p(s)}},L=[],R=null,z=0,B=0,V=!0,H=new te(new ie(v,v),new ne({side:2,visible:!1}));H.rotation.x=-Math.PI/2,H.updateMatrixWorld(!0);let De=new ee,U=new f,Oe=e=>{let n=t.getBoundingClientRect();if(!n.width||!n.height)return;U.set((e.clientX-n.left)/n.width*2-1,-((e.clientY-n.top)/n.height)*2+1),E.copy(U),De.setFromCamera(U,k);let r=De.intersectObject(H);if(r.length===0)return;let{x:i,z:a}=r[0].point,o=0;if(R){let e=i-R.x,t=a-R.z;if(o=Math.sqrt(e*e+t*t),o<.1)return}L.length>=O&&L.shift(),L.push({x:i,z:a,age:0,distDelta:o}),R={x:i,z:a},z=0,V=!1,B=0};t.addEventListener(`pointermove`,Oe);let ke=()=>{E.set(0,0),R=null};t.addEventListener(`pointerleave`,ke);let Ae=()=>{let e=(Math.random()*.5-.25)*v,t=(Math.random()*.5-.25)*v,n=.8+Math.random()*.2;L.length>=O&&L.shift(),L.push({x:e,z:t,age:0,distDelta:n})},je=e=>{for(let t=L.length-1;t>=0;t--)L[t].age+=e,L[t].age>8&&L.splice(t,1);z+=e,z>=3&&!V&&S.current.autoAnimate&&(V=!0,B=0),V&&S.current.autoAnimate&&(B+=e,B>=1.5&&(Ae(),B=0));let t=Math.min(L.length,O);if(t>0||F.uTrailCount.value>0){for(let e=0;e<t;e++){let t=e*4;N[t]=L[e].x,N[t+1]=L[e].z,N[t+2]=L[e].age,N[t+3]=L[e].distDelta}P.needsUpdate=!0,F.uTrailCount.value=t}},Me=n*n,W=new fe(g,3,g),G=new me(new Float32Array(Me*2),2);W.setAttribute(`aOffset`,G);let K=new a({color:0xffffff});K.onBeforeCompile=e=>{Object.assign(e.uniforms,F,I),e.vertexShader=Ce(e.vertexShader),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
          varying float vHeight;
          uniform vec3  uColorBase;
          uniform vec3  uColorHigh;
          uniform float uMaxHeight;`).replace(`#include <color_fragment>`,`#include <color_fragment>
          float t = clamp( vHeight / uMaxHeight, 0.0, 1.0 );
          diffuseColor.rgb = mix( uColorBase, uColorHigh, t );`)};let q=new re;q.onBeforeCompile=e=>{Object.assign(e.uniforms,F),e.vertexShader=Ce(e.vertexShader)};let J=new i(W,K,Me);J.customDepthMaterial=q,J.castShadow=!0,J.receiveShadow=!0,w.add(J);let Y=new ge,X=.81,Ne=(n-1)*X/2;for(let e=0;e<n;e++)for(let t=0;t<n;t++){let r=e*n+t,i=e*X-Ne,a=t*X-Ne;Y.position.set(i,0,a),Y.updateMatrix(),J.setMatrixAt(r,Y.matrix),G.setXY(r,i,a)}J.instanceMatrix.needsUpdate=!0,G.needsUpdate=!0;let Z=new pe({canvas:t,antialias:!0});Z.toneMapping=4,Z.toneMappingExposure=1.95,Z.shadowMap.enabled=!0,Z.shadowMap.type=1,Z.setClearColor(`#808080`),Z.setSize(C.width,C.height),Z.setPixelRatio(C.pixelRatio);let Q=new ye(Z);Q.addPass(new be(w,k));let Pe=new _e(Se);_&&Q.addPass(Pe),Q.addPass(new xe),Q.setSize(C.width,C.height),Q.setPixelRatio(C.pixelRatio);let $=()=>{C=y(),k.aspect=C.width/C.height,k.updateProjectionMatrix(),we(),j(D.x,D.y),Z.setSize(C.width,C.height),Z.setPixelRatio(C.pixelRatio),Q.setSize(C.width,C.height),Q.setPixelRatio(C.pixelRatio)},Fe=new ResizeObserver($);Fe.observe(e),window.addEventListener(`resize`,$);let Ie=new le;return Z.setAnimationLoop(()=>{let e=Ie.getDelta(),t=S.current;F.uWaveSpeed.value=t.waveSpeed,F.uWaveFreq.value=t.waveFrequency,F.uWaveWidth.value=t.waveWidth,F.uAmplitude.value=t.waveAmplitude,F.uJitter.value=t.waveJitter,F.uMaxHeight.value=t.waveMaxHeight,I.uColorBase.value.set(t.colorBase),I.uColorHigh.value.set(t.colorHigh),w.background=new p(t.colorBase).multiplyScalar(.5),je(e),D.x+=(E.x-D.x)*.04,D.y+=(E.y-D.y)*.04,j(D.x,D.y),Q.render()}),()=>{Z.setAnimationLoop(null),window.removeEventListener(`resize`,$),t.removeEventListener(`pointermove`,Oe),t.removeEventListener(`pointerleave`,ke),Fe.disconnect(),W.dispose(),K.dispose(),q.dispose(),H.geometry.dispose(),H.material.dispose(),P.dispose(),Q.dispose(),Z.dispose()}},[n,_]),(0,D.jsxs)(`div`,{ref:b,className:v(`relative h-full w-full overflow-hidden`,t),children:[(0,D.jsx)(`canvas`,{ref:x,className:`block h-full w-full`}),e!=null&&(0,D.jsx)(`div`,{className:`pointer-events-none absolute inset-0`,children:e})]})}function A(){return(0,D.jsx)(`div`,{className:`relative h-full min-h-[360px] w-full overflow-hidden rounded-xl`,children:(0,D.jsx)(k,{colorBase:`#ffffff`,colorHigh:`#0055ff`,children:(0,D.jsxs)(`div`,{className:`pointer-events-none flex h-full w-full flex-col items-center justify-center px-5 text-center`,children:[(0,D.jsx)(`h2`,{className:`text-4xl font-bold tracking-tight text-neutral-950 sm:text-6xl`,children:`Wave Grid`}),(0,D.jsx)(`p`,{className:`mt-3 max-w-md text-sm leading-6 text-neutral-700 sm:text-base`,children:`Move your cursor across the grid to send ripples through the cubes.`})]})})})}export{A as WaveGridBackgroundDemo};