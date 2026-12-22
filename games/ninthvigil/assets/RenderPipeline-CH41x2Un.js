import{Bn as e,E as t,Gn as n,Jn as r,Kn as i,On as a,P as o,Pt as s,Q as c,S as l,T as u,V as d,Vn as f,Xn as p,Y as m,b as h,bt as g,ct as _,dn as v,dt as y,er as b,f as x,ht as S,ir as C,m as w,ot as T,p as E,pn as D,s as O,st as ee,tr as k,vn as A,w as te}from"./three.core-C--5OK1a.js";import{r as j}from"./index-lx3R796n.js";import{CameraRig as M}from"./CameraRig-oebBquzE.js";var N={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`},P=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},ne=new g(-1,1,1,-1,0,1),re=new class extends O{constructor(){super(),this.setAttribute(`position`,new o([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new o([0,2,0,0,2,0],2))}},F=class{constructor(e){this._mesh=new ee(re,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,ne)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},ie=class extends P{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof a?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=n.clone(e.uniforms),this.material=new a({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new F(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},I=class extends P{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,4294967295),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,4294967295),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},L=class extends P{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},R=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new b);this._width=n.width,this._height=n.height,t=new C(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:d}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new ie(N),this.copyPass.material.blending=0,this.timer=new f}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,4294967295)}this.swapBuffers()}I!==void 0&&(r instanceof I?n=!0:r instanceof L&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new b);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},z=class extends P{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new E}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},ae={name:`GTAOShader`,defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:`x`,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new b},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new T},cameraProjectionMatrixInverse:{value:new T},cameraWorldMatrix:{value:new T},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new k(-1,-1,-1)},sceneBoxMax:{value:new k(1,1,1)}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		varying vec2 vUv;
		uniform highp sampler2D tNormal;
		uniform highp sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform float cameraNear;
		uniform float cameraFar;
		uniform mat4 cameraProjectionMatrix;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform mat4 cameraWorldMatrix;
		uniform float radius;
		uniform float distanceExponent;
		uniform float thickness;
		uniform float distanceFallOff;
		uniform float scale;
		#if SCENE_CLIP_BOX == 1
			uniform vec3 sceneBoxMin;
			uniform vec3 sceneBoxMax;
		#endif

		#include <common>
		#include <packing>

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(vec3(ao), 1.)
		#endif

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).DEPTH_SWIZZLING;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).DEPTH_SWIZZLING;
		}

		float getViewZ(const in float depth) {
			#if PERSPECTIVE_CAMERA == 1
				return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
			#else
				return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ? ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz : -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ? ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz : -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
			#if NORMAL_VECTOR_TYPE == 2
				return normalize(textureLod(tNormal, uv, 0.).rgb);
			#elif NORMAL_VECTOR_TYPE == 1
				return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
			#else
				return computeNormalFromDepth(uv);
			#endif
		}

		vec3 getSceneUvAndDepth(vec3 sampleViewPos) {
			vec4 sampleClipPos = cameraProjectionMatrix * vec4(sampleViewPos, 1.);
			vec2 sampleUv = sampleClipPos.xy / sampleClipPos.w * 0.5 + 0.5;
			float sampleSceneDepth = getDepth(sampleUv);
			return vec3(sampleUv, sampleSceneDepth);
		}

		void main() {
			float depth = getDepth(vUv.xy);

			#ifdef USE_REVERSED_DEPTH_BUFFER
				if (depth <= 0.0) {
					discard;
					return;
				}
			#else
				if (depth >= 1.0) {
					discard;
					return;
				}
			#endif
			
			vec3 viewPos = getViewPosition(vUv, depth);
			vec3 viewNormal = getViewNormal(vUv);

			float radiusToUse = radius;
			float distanceFalloffToUse = thickness;
			#if SCREEN_SPACE_RADIUS == 1
				float radiusScale = getViewPosition(vec2(0.5 + float(SCREEN_SPACE_RADIUS_SCALE) / resolution.x, 0.0), depth).x;
				radiusToUse *= radiusScale;
				distanceFalloffToUse *= radiusScale;
			#endif

			#if SCENE_CLIP_BOX == 1
				vec3 worldPos = (cameraWorldMatrix * vec4(viewPos, 1.0)).xyz;
				float boxDistance = length(max(vec3(0.0), max(sceneBoxMin - worldPos, worldPos - sceneBoxMax)));
				if (boxDistance > radiusToUse) {
					discard;
					return;
				}
			#endif

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
			vec3 randomVec = noiseTexel.xyz * 2.0 - 1.0;
			vec3 tangent = normalize(vec3(randomVec.xy, 0.));
			vec3 bitangent = vec3(-tangent.y, tangent.x, 0.);
			mat3 kernelMatrix = mat3(tangent, bitangent, vec3(0., 0., 1.));

			const int DIRECTIONS = SAMPLES < 30 ? 3 : 5;
			const int STEPS = (SAMPLES + DIRECTIONS - 1) / DIRECTIONS;
			float ao = 0.0;
			for (int i = 0; i < DIRECTIONS; ++i) {

				float angle = float(i) / float(DIRECTIONS) * PI;
				vec4 sampleDir = vec4(cos(angle), sin(angle), 0., 0.5 + 0.5 * noiseTexel.w);
				sampleDir.xyz = normalize(kernelMatrix * sampleDir.xyz);

				vec3 viewDir = normalize(-viewPos.xyz);
				vec3 sliceBitangent = normalize(cross(sampleDir.xyz, viewDir));
				vec3 sliceTangent = cross(sliceBitangent, viewDir);
				vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));

				vec3 tangentToNormalInSlice = cross(normalInSlice, sliceBitangent);
				vec2 cosHorizons = vec2(dot(viewDir, tangentToNormalInSlice), dot(viewDir, -tangentToNormalInSlice));

				for (int j = 0; j < STEPS; ++j) {
					vec3 sampleViewOffset = sampleDir.xyz * radiusToUse * sampleDir.w * pow(float(j + 1) / float(STEPS), distanceExponent);

					vec3 sampleSceneUvDepth = getSceneUvAndDepth(viewPos + sampleViewOffset);
					vec3 sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					vec3 viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.x += max(0., (sampleCosHorizon - cosHorizons.x) * mix(1., 2. / float(j + 2), distanceFallOff));
					}

					sampleSceneUvDepth = getSceneUvAndDepth(viewPos - sampleViewOffset);
					sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.y += max(0., (sampleCosHorizon - cosHorizons.y) * mix(1., 2. / float(j + 2), distanceFallOff));
					}
				}

				vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);
				float nx = dot(normalInSlice, sliceTangent);
				float ny = dot(normalInSlice, viewDir);
				float nxb = 1. / 2. * (acos(cosHorizons.y) - acos(cosHorizons.x) + sinHorizons.x * cosHorizons.x - sinHorizons.y * cosHorizons.y);
				float nyb = 1. / 2. * (2. - cosHorizons.x * cosHorizons.x - cosHorizons.y * cosHorizons.y);
				float occlusion = nx * nxb + ny * nyb;
				ao += occlusion;
			}

			ao = clamp(ao / float(DIRECTIONS), 0., 1.);
		#if SCENE_CLIP_BOX == 1
			ao = mix(ao, 1., smoothstep(0., radiusToUse, boxDistance));
		#endif
			ao = pow(ao, scale);

			gl_FragColor = FRAGMENT_OUTPUT;
		}`},oe={name:`GTAODepthShader`,defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform sampler2D tDepth;
		uniform float cameraNear;
		uniform float cameraFar;
		varying vec2 vUv;

		#include <packing>

		float getLinearDepth( const in vec2 screenPosition ) {
			#if PERSPECTIVE_CAMERA == 1
				float fragCoordZ = texture2D( tDepth, screenPosition ).x;
				float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
				return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
			#else
				return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		void main() {
			float depth = getLinearDepth( vUv );
			gl_FragColor = vec4( vec3( 1.0 - depth ), 1.0 );

		}`},se={name:`GTAOBlendShader`,uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform float intensity;
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		void main() {
			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);
		}`};function ce(e=5){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=le(t),r=n.length,i=new Uint8Array(r*4);for(let e=0;e<r;++e){let t=n[e],a=2*Math.PI*t/r,o=new k(Math.cos(a),Math.sin(a),0).normalize();i[e*4]=(o.x*.5+.5)*255,i[e*4+1]=(o.y*.5+.5)*255,i[e*4+2]=127,i[e*4+3]=255}let a=new l(i,t,t);return a.wrapS=A,a.wrapT=A,a.needsUpdate=!0,a}function le(e){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=t*t,r=Array(n).fill(0),i=Math.floor(t/2),a=t-1;for(let e=1;e<=n;)i===-1&&a===t?(a=t-2,i=0):(a===t&&(a=0),i<0&&(i=t-1)),r[i*t+a]===0?(r[i*t+a]=e++,a++,i--):(a-=2,i++);return r}var B={name:`PoissonDenoiseShader`,defines:{SAMPLES:16,SAMPLE_VECTORS:ue(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new b},cameraProjectionMatrixInverse:{value:new T},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`

		varying vec2 vUv;

		uniform sampler2D tDiffuse;
		uniform sampler2D tNormal;
		uniform sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform float lumaPhi;
		uniform float depthPhi;
		uniform float normalPhi;
		uniform float radius;
		uniform int index;

		#include <common>
		#include <packing>

		#ifndef SAMPLE_LUMINANCE
		#define SAMPLE_LUMINANCE dot(vec3(0.2125, 0.7154, 0.0721), a)
		#endif

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(denoised, 1.)
		#endif

		float getLuminance(const in vec3 a) {
			return SAMPLE_LUMINANCE;
		}

		const vec3 poissonDisk[SAMPLES] = SAMPLE_VECTORS;

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
		#if DEPTH_VALUE_SOURCE == 1
			return textureLod(tDepth, uv.xy, 0.0).a;
		#else
			return textureLod(tDepth, uv.xy, 0.0).r;
		#endif
		}

		float fetchDepth(const ivec2 uv) {
			#if DEPTH_VALUE_SOURCE == 1
				return texelFetch(tDepth, uv.xy, 0).a;
			#else
				return texelFetch(tDepth, uv.xy, 0).r;
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ?  ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz
									: -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ?  ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz
									: -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
		#if NORMAL_VECTOR_TYPE == 2
			return normalize(textureLod(tNormal, uv, 0.).rgb);
		#elif NORMAL_VECTOR_TYPE == 1
			return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
		#else
			return computeNormalFromDepth(uv);
		#endif
		}

		void denoiseSample(in vec3 center, in vec3 viewNormal, in vec3 viewPos, in vec2 sampleUv, inout vec3 denoised, inout float totalWeight) {
			vec4 sampleTexel = textureLod(tDiffuse, sampleUv, 0.0);
			float sampleDepth = getDepth(sampleUv);
			vec3 sampleNormal = getViewNormal(sampleUv);
			vec3 neighborColor = sampleTexel.rgb;
			vec3 viewPosSample = getViewPosition(sampleUv, sampleDepth);

			float normalDiff = dot(viewNormal, sampleNormal);
			float normalSimilarity = pow(max(normalDiff, 0.), normalPhi);
			float lumaDiff = abs(getLuminance(neighborColor) - getLuminance(center));
			float lumaSimilarity = max(1.0 - lumaDiff / lumaPhi, 0.0);
			float depthDiff = abs(dot(viewPos - viewPosSample, viewNormal));
			float depthSimilarity = max(1. - depthDiff / depthPhi, 0.);
			float w = lumaSimilarity * depthSimilarity * normalSimilarity;

			denoised += w * neighborColor;
			totalWeight += w;
		}

		void main() {
			float depth = getDepth(vUv.xy);
			vec3 viewNormal = getViewNormal(vUv);
			if (depth == 1. || dot(viewNormal, viewNormal) == 0.) {
				discard;
				return;
			}
			vec4 texel = textureLod(tDiffuse, vUv, 0.0);
			vec3 center = texel.rgb;
			vec3 viewPos = getViewPosition(vUv, depth);

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
      		vec2 noiseVec = vec2(sin(noiseTexel[index % 4] * 2. * PI), cos(noiseTexel[index % 4] * 2. * PI));
    		mat2 rotationMatrix = mat2(noiseVec.x, -noiseVec.y, noiseVec.x, noiseVec.y);

			float totalWeight = 1.0;
			vec3 denoised = texel.rgb;
			for (int i = 0; i < SAMPLES; i++) {
				vec3 sampleDir = poissonDisk[i];
				vec2 offset = rotationMatrix * (sampleDir.xy * (1. + sampleDir.z * (radius - 1.)) / resolution);
				vec2 sampleUv = vUv + offset;
				denoiseSample(center, viewNormal, viewPos, sampleUv, denoised, totalWeight);
			}

			if (totalWeight > 0.) {
				denoised /= totalWeight;
			}
			gl_FragColor = FRAGMENT_OUTPUT;
		}`};function ue(e,t,n){let r=de(e,t,n),i=`vec3[SAMPLES](`;for(let t=0;t<e;t++){let n=r[t];i+=`vec3(${n.x}, ${n.y}, ${n.z})${t<e-1?`,`:`)`}`}return i}function de(e,t,n){let r=[];for(let i=0;i<e;i++){let a=2*Math.PI*t*i/e,o=(i/(e-1))**n;r.push(new k(Math.cos(a),Math.sin(a),o))}return r}var fe=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let e=0;e<512;e++)this.perm[e]=this.p[e&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let n,r,i,a=.5*(Math.sqrt(3)-1),o=(e+t)*a,s=Math.floor(e+o),c=Math.floor(t+o),l=(3-Math.sqrt(3))/6,u=(s+c)*l,d=s-u,f=c-u,p=e-d,m=t-f,h,g;p>m?(h=1,g=0):(h=0,g=1);let _=p-h+l,v=m-g+l,y=p-1+2*l,b=m-1+2*l,x=s&255,S=c&255,C=this.perm[x+this.perm[S]]%12,w=this.perm[x+h+this.perm[S+g]]%12,T=this.perm[x+1+this.perm[S+1]]%12,E=.5-p*p-m*m;E<0?n=0:(E*=E,n=E*E*this._dot(this.grad3[C],p,m));let D=.5-_*_-v*v;D<0?r=0:(D*=D,r=D*D*this._dot(this.grad3[w],_,v));let O=.5-y*y-b*b;return O<0?i=0:(O*=O,i=O*O*this._dot(this.grad3[T],y,b)),70*(n+r+i)}noise3d(e,t,n){let r,i,a,o,s=(e+t+n)*(1/3),c=Math.floor(e+s),l=Math.floor(t+s),u=Math.floor(n+s),d=1/6,f=(c+l+u)*d,p=c-f,m=l-f,h=u-f,g=e-p,_=t-m,v=n-h,y,b,x,S,C,w;g>=_?_>=v?(y=1,b=0,x=0,S=1,C=1,w=0):g>=v?(y=1,b=0,x=0,S=1,C=0,w=1):(y=0,b=0,x=1,S=1,C=0,w=1):_<v?(y=0,b=0,x=1,S=0,C=1,w=1):g<v?(y=0,b=1,x=0,S=0,C=1,w=1):(y=0,b=1,x=0,S=1,C=1,w=0);let T=g-y+d,E=_-b+d,D=v-x+d,O=g-S+2*d,ee=_-C+2*d,k=v-w+2*d,A=g-1+3*d,te=_-1+3*d,j=v-1+3*d,M=c&255,N=l&255,P=u&255,ne=this.perm[M+this.perm[N+this.perm[P]]]%12,re=this.perm[M+y+this.perm[N+b+this.perm[P+x]]]%12,F=this.perm[M+S+this.perm[N+C+this.perm[P+w]]]%12,ie=this.perm[M+1+this.perm[N+1+this.perm[P+1]]]%12,I=.6-g*g-_*_-v*v;I<0?r=0:(I*=I,r=I*I*this._dot3(this.grad3[ne],g,_,v));let L=.6-T*T-E*E-D*D;L<0?i=0:(L*=L,i=L*L*this._dot3(this.grad3[re],T,E,D));let R=.6-O*O-ee*ee-k*k;R<0?a=0:(R*=R,a=R*R*this._dot3(this.grad3[F],O,ee,k));let z=.6-A*A-te*te-j*j;return z<0?o=0:(z*=z,o=z*z*this._dot3(this.grad3[ie],A,te,j)),32*(r+i+a+o)}noise4d(e,t,n,r){let i=this.grad4,a=this.simplex,o=this.perm,s=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,l,u,d,f,p,m=(e+t+n+r)*s,h=Math.floor(e+m),g=Math.floor(t+m),_=Math.floor(n+m),v=Math.floor(r+m),y=(h+g+_+v)*c,b=h-y,x=g-y,S=_-y,C=v-y,w=e-b,T=t-x,E=n-S,D=r-C,O=w>T?32:0,ee=w>E?16:0,k=T>E?8:0,A=w>D?4:0,te=T>D?2:0,j=+(E>D),M=O+ee+k+A+te+j,N=+(a[M][0]>=3),P=+(a[M][1]>=3),ne=+(a[M][2]>=3),re=+(a[M][3]>=3),F=+(a[M][0]>=2),ie=+(a[M][1]>=2),I=+(a[M][2]>=2),L=+(a[M][3]>=2),R=+(a[M][0]>=1),z=+(a[M][1]>=1),ae=+(a[M][2]>=1),oe=+(a[M][3]>=1),se=w-N+c,ce=T-P+c,le=E-ne+c,B=D-re+c,ue=w-F+2*c,de=T-ie+2*c,fe=E-I+2*c,pe=D-L+2*c,me=w-R+3*c,V=T-z+3*c,H=E-ae+3*c,he=D-oe+3*c,U=w-1+4*c,W=T-1+4*c,ge=E-1+4*c,_e=D-1+4*c,ve=h&255,ye=g&255,be=_&255,G=v&255,K=o[ve+o[ye+o[be+o[G]]]]%32,xe=o[ve+N+o[ye+P+o[be+ne+o[G+re]]]]%32,Se=o[ve+F+o[ye+ie+o[be+I+o[G+L]]]]%32,Ce=o[ve+R+o[ye+z+o[be+ae+o[G+oe]]]]%32,we=o[ve+1+o[ye+1+o[be+1+o[G+1]]]]%32,q=.6-w*w-T*T-E*E-D*D;q<0?l=0:(q*=q,l=q*q*this._dot4(i[K],w,T,E,D));let J=.6-se*se-ce*ce-le*le-B*B;J<0?u=0:(J*=J,u=J*J*this._dot4(i[xe],se,ce,le,B));let Y=.6-ue*ue-de*de-fe*fe-pe*pe;Y<0?d=0:(Y*=Y,d=Y*Y*this._dot4(i[Se],ue,de,fe,pe));let Te=.6-me*me-V*V-H*H-he*he;Te<0?f=0:(Te*=Te,f=Te*Te*this._dot4(i[Ce],me,V,H,he));let Ee=.6-U*U-W*W-ge*ge-_e*_e;return Ee<0?p=0:(Ee*=Ee,p=Ee*Ee*this._dot4(i[we],U,W,ge,_e)),27*(l+u+d+f+p)}_dot(e,t,n){return e[0]*t+e[1]*n}_dot3(e,t,n,r){return e[0]*t+e[1]*n+e[2]*r}_dot4(e,t,n,r,i){return e[0]*t+e[1]*n+e[2]*r+e[3]*i}},pe=class e extends P{constructor(e,t,r=512,i=512,o,s,c){super(),this.width=r,this.height=i,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=ce(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new C(this.width,this.height,{type:d}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new a({defines:Object.assign({},ae.defines),uniforms:n.clone(ae.uniforms),vertexShader:ae.vertexShader,fragmentShader:ae.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=+!!this.camera.isPerspectiveCamera,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new y,this.normalMaterial.blending=0,this.pdMaterial=new a({defines:Object.assign({},B.defines),uniforms:n.clone(B.uniforms),vertexShader:B.vertexShader,fragmentShader:B.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new a({defines:Object.assign({},oe.defines),uniforms:n.clone(oe.uniforms),vertexShader:oe.vertexShader,fragmentShader:oe.fragmentShader,blending:0}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new a({uniforms:n.clone(N.uniforms),vertexShader:N.vertexShader,fragmentShader:N.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this.blendMaterial=new a({uniforms:n.clone(se.uniforms),vertexShader:se.vertexShader,fragmentShader:se.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:5,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this._fsQuad=new F(null),this._originalClearColor=new E,this.setGBuffer(o?o.depthTexture:void 0,o?o.normalTexture:void 0),s!==void 0&&this.updateGtaoMaterial(s),c!==void 0&&this.updatePdMaterial(c)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,n){e===void 0?(this.depthTexture=new t,this.depthTexture.format=u,this.depthTexture.type=r,this.normalRenderTarget=new C(this.width,this.height,{minFilter:S,magFilter:S,type:d,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0):(this.depthTexture=e,this.normalTexture=n,this._renderGBuffer=!1);let i=+!!this.normalTexture,a=this.depthTexture===this.normalTexture?`w`:`x`;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=i,this.gtaoMaterial.defines.DEPTH_SWIZZLING=a,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=i,this.pdMaterial.defines.DEPTH_SWIZZLING=a,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&+!!e.screenSpaceRadius!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=+!!e.screenSpaceRadius,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=ue(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(t,n,r){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(t,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(t,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(t,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case e.OUTPUT.Off:break;case e.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(t,this.depthRenderMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(t,this.blendMaterial,this.renderToScreen?null:n);break;default:console.warn(`THREE.GTAOPass: Unknown output type.`)}}_renderPass(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_renderOverride(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r=t.clearColor||r,i=t.clearAlpha||i,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(e){(e.isPoints||e.isLine||e.isLine2)&&e.visible&&(e.visible=!1,t.push(e))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new fe,n=e*e*4,r=new Uint8Array(n);for(let n=0;n<e;n++)for(let i=0;i<e;i++){let a=n,o=i;r[(n*e+i)*4]=(t.noise(a,o)*.5+.5)*255,r[(n*e+i)*4+1]=(t.noise(a+e,o)*.5+.5)*255,r[(n*e+i)*4+2]=(t.noise(a,o+e)*.5+.5)*255,r[(n*e+i)*4+3]=(t.noise(a+e,o+e)*.5+.5)*255}let a=new l(r,e,e,s,i);return a.wrapS=A,a.wrapT=A,a.needsUpdate=!0,a}};pe.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var me={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new E(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},V=class e extends P{constructor(e,t=1,r,i){super(),this.strength=t,this.radius=r,this.threshold=i,this.resolution=e===void 0?new b(256,256):new b(e.x,e.y),this.clearColor=new E(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let o=Math.round(this.resolution.x/2),s=Math.round(this.resolution.y/2);this.renderTargetBright=new C(o,s,{type:d}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new C(o,s,{type:d});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new C(o,s,{type:d});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),o=Math.round(o/2),s=Math.round(s/2)}let c=me;this.highPassUniforms=n.clone(c.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new a({uniforms:this.highPassUniforms,vertexShader:c.vertexShader,fragmentShader:c.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];o=Math.round(this.resolution.x/2),s=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new b(1/o,1/s),o=Math.round(o/2),s=Math.round(s/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let u=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=u,this.bloomTintColors=[new k(1,1,1),new k(1,1,1),new k(1,1,1),new k(1,1,1),new k(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=n.clone(N.uniforms),this.blendMaterial=new a({uniforms:this.copyUniforms,vertexShader:N.vertexShader,fragmentShader:N.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new E,this._oldClearAlpha=1,this._basic=new _,this._fsQuad=new F(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new b(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);return new a({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new b(.5,.5)},direction:{value:new b(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {

					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;

					for ( int i = 1; i < KERNEL_RADIUS; i ++ ) {

						float x = float( i );
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * w;

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new a({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};V.BlurDirectionX=new b(1,0),V.BlurDirectionY=new b(0,1);var H={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`},he=class extends P{constructor(){super(),this.isOutputPass=!0,this.uniforms=n.clone(H.uniforms),this.material=new D({name:H.name,uniforms:this.uniforms,vertexShader:H.vertexShader,fragmentShader:H.fragmentShader}),this._fsQuad=new F(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},w.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},U={name:`SMAAEdgesShader`,defines:{SMAA_THRESHOLD:`0.1`},uniforms:{tDiffuse:{value:null},resolution:{value:new b(1/1024,1/512)}},vertexShader:`

		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 3 ];

		void SMAAEdgeDetectionVS( vec2 texcoord ) {
			vOffset[ 0 ] = texcoord.xyxy + resolution.xyxy * vec4( -1.0, 0.0, 0.0,  1.0 ); // WebGL port note: Changed sign in W component
			vOffset[ 1 ] = texcoord.xyxy + resolution.xyxy * vec4(  1.0, 0.0, 0.0, -1.0 ); // WebGL port note: Changed sign in W component
			vOffset[ 2 ] = texcoord.xyxy + resolution.xyxy * vec4( -2.0, 0.0, 0.0,  2.0 ); // WebGL port note: Changed sign in W component
		}

		void main() {

			vUv = uv;

			SMAAEdgeDetectionVS( vUv );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;

		varying vec2 vUv;
		varying vec4 vOffset[ 3 ];

		vec4 SMAAColorEdgeDetectionPS( vec2 texcoord, vec4 offset[3], sampler2D colorTex ) {
			vec2 threshold = vec2( SMAA_THRESHOLD, SMAA_THRESHOLD );

			// Calculate color deltas:
			vec4 delta;
			vec3 C = texture2D( colorTex, texcoord ).rgb;

			vec3 Cleft = texture2D( colorTex, offset[0].xy ).rgb;
			vec3 t = abs( C - Cleft );
			delta.x = max( max( t.r, t.g ), t.b );

			vec3 Ctop = texture2D( colorTex, offset[0].zw ).rgb;
			t = abs( C - Ctop );
			delta.y = max( max( t.r, t.g ), t.b );

			// We do the usual threshold:
			vec2 edges = step( threshold, delta.xy );

			// Then discard if there is no edge:
			if ( dot( edges, vec2( 1.0, 1.0 ) ) == 0.0 )
				discard;

			// Calculate right and bottom deltas:
			vec3 Cright = texture2D( colorTex, offset[1].xy ).rgb;
			t = abs( C - Cright );
			delta.z = max( max( t.r, t.g ), t.b );

			vec3 Cbottom  = texture2D( colorTex, offset[1].zw ).rgb;
			t = abs( C - Cbottom );
			delta.w = max( max( t.r, t.g ), t.b );

			// Calculate the maximum delta in the direct neighborhood:
			float maxDelta = max( max( max( delta.x, delta.y ), delta.z ), delta.w );

			// Calculate left-left and top-top deltas:
			vec3 Cleftleft  = texture2D( colorTex, offset[2].xy ).rgb;
			t = abs( C - Cleftleft );
			delta.z = max( max( t.r, t.g ), t.b );

			vec3 Ctoptop = texture2D( colorTex, offset[2].zw ).rgb;
			t = abs( C - Ctoptop );
			delta.w = max( max( t.r, t.g ), t.b );

			// Calculate the final maximum delta:
			maxDelta = max( max( maxDelta, delta.z ), delta.w );

			// Local contrast adaptation in action:
			edges.xy *= step( 0.5 * maxDelta, delta.xy );

			return vec4( edges, 0.0, 0.0 );
		}

		void main() {

			gl_FragColor = SMAAColorEdgeDetectionPS( vUv, vOffset, tDiffuse );

		}`},W={name:`SMAAWeightsShader`,defines:{SMAA_MAX_SEARCH_STEPS:`8`,SMAA_AREATEX_MAX_DISTANCE:`16`,SMAA_AREATEX_PIXEL_SIZE:`( 1.0 / vec2( 160.0, 560.0 ) )`,SMAA_AREATEX_SUBTEX_SIZE:`( 1.0 / 7.0 )`},uniforms:{tDiffuse:{value:null},tArea:{value:null},tSearch:{value:null},resolution:{value:new b(1/1024,1/512)}},vertexShader:`

		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 3 ];
		varying vec2 vPixcoord;

		void SMAABlendingWeightCalculationVS( vec2 texcoord ) {
			vPixcoord = texcoord / resolution;

			// We will use these offsets for the searches later on (see @PSEUDO_GATHER4):
			vOffset[ 0 ] = texcoord.xyxy + resolution.xyxy * vec4( -0.25, 0.125, 1.25, 0.125 ); // WebGL port note: Changed sign in Y and W components
			vOffset[ 1 ] = texcoord.xyxy + resolution.xyxy * vec4( -0.125, 0.25, -0.125, -1.25 ); // WebGL port note: Changed sign in Y and W components

			// And these for the searches, they indicate the ends of the loops:
			vOffset[ 2 ] = vec4( vOffset[ 0 ].xz, vOffset[ 1 ].yw ) + vec4( -2.0, 2.0, -2.0, 2.0 ) * resolution.xxyy * float( SMAA_MAX_SEARCH_STEPS );

		}

		void main() {

			vUv = uv;

			SMAABlendingWeightCalculationVS( vUv );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		#define SMAASampleLevelZeroOffset( tex, coord, offset ) texture2D( tex, coord + float( offset ) * resolution, 0.0 )

		uniform sampler2D tDiffuse;
		uniform sampler2D tArea;
		uniform sampler2D tSearch;
		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[3];
		varying vec2 vPixcoord;

		#if __VERSION__ == 100
		vec2 round( vec2 x ) {
			return sign( x ) * floor( abs( x ) + 0.5 );
		}
		#endif

		float SMAASearchLength( sampler2D searchTex, vec2 e, float bias, float scale ) {
			// Not required if searchTex accesses are set to point:
			// float2 SEARCH_TEX_PIXEL_SIZE = 1.0 / float2(66.0, 33.0);
			// e = float2(bias, 0.0) + 0.5 * SEARCH_TEX_PIXEL_SIZE +
			//     e * float2(scale, 1.0) * float2(64.0, 32.0) * SEARCH_TEX_PIXEL_SIZE;
			e.r = bias + e.r * scale;
			return 255.0 * texture2D( searchTex, e, 0.0 ).r;
		}

		float SMAASearchXLeft( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			/**
				* @PSEUDO_GATHER4
				* This texcoord has been offset by (-0.25, -0.125) in the vertex shader to
				* sample between edge, thus fetching four edges in a row.
				* Sampling with different offsets in each direction allows to disambiguate
				* which edges are active from the four fetched ones.
				*/
			vec2 e = vec2( 0.0, 1.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord -= vec2( 2.0, 0.0 ) * resolution;
				if ( ! ( texcoord.x > end && e.g > 0.8281 && e.r == 0.0 ) ) break;
			}

			// We correct the previous (-0.25, -0.125) offset we applied:
			texcoord.x += 0.25 * resolution.x;

			// The searches are bias by 1, so adjust the coords accordingly:
			texcoord.x += resolution.x;

			// Disambiguate the length added by the last step:
			texcoord.x += 2.0 * resolution.x; // Undo last step
			texcoord.x -= resolution.x * SMAASearchLength(searchTex, e, 0.0, 0.5);

			return texcoord.x;
		}

		float SMAASearchXRight( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			vec2 e = vec2( 0.0, 1.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord += vec2( 2.0, 0.0 ) * resolution;
				if ( ! ( texcoord.x < end && e.g > 0.8281 && e.r == 0.0 ) ) break;
			}

			texcoord.x -= 0.25 * resolution.x;
			texcoord.x -= resolution.x;
			texcoord.x -= 2.0 * resolution.x;
			texcoord.x += resolution.x * SMAASearchLength( searchTex, e, 0.5, 0.5 );

			return texcoord.x;
		}

		float SMAASearchYUp( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			vec2 e = vec2( 1.0, 0.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord += vec2( 0.0, 2.0 ) * resolution; // WebGL port note: Changed sign
				if ( ! ( texcoord.y > end && e.r > 0.8281 && e.g == 0.0 ) ) break;
			}

			texcoord.y -= 0.25 * resolution.y; // WebGL port note: Changed sign
			texcoord.y -= resolution.y; // WebGL port note: Changed sign
			texcoord.y -= 2.0 * resolution.y; // WebGL port note: Changed sign
			texcoord.y += resolution.y * SMAASearchLength( searchTex, e.gr, 0.0, 0.5 ); // WebGL port note: Changed sign

			return texcoord.y;
		}

		float SMAASearchYDown( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			vec2 e = vec2( 1.0, 0.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord -= vec2( 0.0, 2.0 ) * resolution; // WebGL port note: Changed sign
				if ( ! ( texcoord.y < end && e.r > 0.8281 && e.g == 0.0 ) ) break;
			}

			texcoord.y += 0.25 * resolution.y; // WebGL port note: Changed sign
			texcoord.y += resolution.y; // WebGL port note: Changed sign
			texcoord.y += 2.0 * resolution.y; // WebGL port note: Changed sign
			texcoord.y -= resolution.y * SMAASearchLength( searchTex, e.gr, 0.5, 0.5 ); // WebGL port note: Changed sign

			return texcoord.y;
		}

		vec2 SMAAArea( sampler2D areaTex, vec2 dist, float e1, float e2, float offset ) {
			// Rounding prevents precision errors of bilinear filtering:
			vec2 texcoord = float( SMAA_AREATEX_MAX_DISTANCE ) * round( 4.0 * vec2( e1, e2 ) ) + dist;

			// We do a scale and bias for mapping to texel space:
			texcoord = SMAA_AREATEX_PIXEL_SIZE * texcoord + ( 0.5 * SMAA_AREATEX_PIXEL_SIZE );

			// Move to proper place, according to the subpixel offset:
			texcoord.y += SMAA_AREATEX_SUBTEX_SIZE * offset;

			return texture2D( areaTex, texcoord, 0.0 ).rg;
		}

		vec4 SMAABlendingWeightCalculationPS( vec2 texcoord, vec2 pixcoord, vec4 offset[ 3 ], sampler2D edgesTex, sampler2D areaTex, sampler2D searchTex, ivec4 subsampleIndices ) {
			vec4 weights = vec4( 0.0, 0.0, 0.0, 0.0 );

			vec2 e = texture2D( edgesTex, texcoord ).rg;

			if ( e.g > 0.0 ) { // Edge at north
				vec2 d;

				// Find the distance to the left:
				vec2 coords;
				coords.x = SMAASearchXLeft( edgesTex, searchTex, offset[ 0 ].xy, offset[ 2 ].x );
				coords.y = offset[ 1 ].y; // offset[1].y = texcoord.y - 0.25 * resolution.y (@CROSSING_OFFSET)
				d.x = coords.x;

				// Now fetch the left crossing edges, two at a time using bilinear
				// filtering. Sampling at -0.25 (see @CROSSING_OFFSET) enables to
				// discern what value each edge has:
				float e1 = texture2D( edgesTex, coords, 0.0 ).r;

				// Find the distance to the right:
				coords.x = SMAASearchXRight( edgesTex, searchTex, offset[ 0 ].zw, offset[ 2 ].y );
				d.y = coords.x;

				// We want the distances to be in pixel units (doing this here allow to
				// better interleave arithmetic and memory accesses):
				d = d / resolution.x - pixcoord.x;

				// SMAAArea below needs a sqrt, as the areas texture is compressed
				// quadratically:
				vec2 sqrt_d = sqrt( abs( d ) );

				// Fetch the right crossing edges:
				coords.y -= 1.0 * resolution.y; // WebGL port note: Added
				float e2 = SMAASampleLevelZeroOffset( edgesTex, coords, ivec2( 1, 0 ) ).r;

				// Ok, we know how this pattern looks like, now it is time for getting
				// the actual area:
				weights.rg = SMAAArea( areaTex, sqrt_d, e1, e2, float( subsampleIndices.y ) );
			}

			if ( e.r > 0.0 ) { // Edge at west
				vec2 d;

				// Find the distance to the top:
				vec2 coords;

				coords.y = SMAASearchYUp( edgesTex, searchTex, offset[ 1 ].xy, offset[ 2 ].z );
				coords.x = offset[ 0 ].x; // offset[1].x = texcoord.x - 0.25 * resolution.x;
				d.x = coords.y;

				// Fetch the top crossing edges:
				float e1 = texture2D( edgesTex, coords, 0.0 ).g;

				// Find the distance to the bottom:
				coords.y = SMAASearchYDown( edgesTex, searchTex, offset[ 1 ].zw, offset[ 2 ].w );
				d.y = coords.y;

				// We want the distances to be in pixel units:
				d = d / resolution.y - pixcoord.y;

				// SMAAArea below needs a sqrt, as the areas texture is compressed
				// quadratically:
				vec2 sqrt_d = sqrt( abs( d ) );

				// Fetch the bottom crossing edges:
				coords.y -= 1.0 * resolution.y; // WebGL port note: Added
				float e2 = SMAASampleLevelZeroOffset( edgesTex, coords, ivec2( 0, 1 ) ).g;

				// Get the area for this direction:
				weights.ba = SMAAArea( areaTex, sqrt_d, e1, e2, float( subsampleIndices.x ) );
			}

			return weights;
		}

		void main() {

			gl_FragColor = SMAABlendingWeightCalculationPS( vUv, vPixcoord, vOffset, tDiffuse, tArea, tSearch, ivec4( 0.0 ) );

		}`},ge={name:`SMAABlendShader`,uniforms:{tDiffuse:{value:null},tColor:{value:null},resolution:{value:new b(1/1024,1/512)}},vertexShader:`

		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 2 ];

		void SMAANeighborhoodBlendingVS( vec2 texcoord ) {
			vOffset[ 0 ] = texcoord.xyxy + resolution.xyxy * vec4( -1.0, 0.0, 0.0, 1.0 ); // WebGL port note: Changed sign in W component
			vOffset[ 1 ] = texcoord.xyxy + resolution.xyxy * vec4( 1.0, 0.0, 0.0, -1.0 ); // WebGL port note: Changed sign in W component
		}

		void main() {

			vUv = uv;

			SMAANeighborhoodBlendingVS( vUv );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform sampler2D tColor;
		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 2 ];

		vec4 SMAANeighborhoodBlendingPS( vec2 texcoord, vec4 offset[ 2 ], sampler2D colorTex, sampler2D blendTex ) {
			// Fetch the blending weights for current pixel:
			vec4 a;
			a.xz = texture2D( blendTex, texcoord ).xz;
			a.y = texture2D( blendTex, offset[ 1 ].zw ).g;
			a.w = texture2D( blendTex, offset[ 1 ].xy ).a;

			// Is there any blending weight with a value greater than 0.0?
			if ( dot(a, vec4( 1.0, 1.0, 1.0, 1.0 )) < 1e-5 ) {
				return texture2D( colorTex, texcoord, 0.0 );
			} else {
				// Up to 4 lines can be crossing a pixel (one through each edge). We
				// favor blending by choosing the line with the maximum weight for each
				// direction:
				vec2 offset;
				offset.x = a.a > a.b ? a.a : -a.b; // left vs. right
				offset.y = a.g > a.r ? -a.g : a.r; // top vs. bottom // WebGL port note: Changed signs

				// Then we go in the direction that has the maximum weight:
				if ( abs( offset.x ) > abs( offset.y )) { // horizontal vs. vertical
					offset.y = 0.0;
				} else {
					offset.x = 0.0;
				}

				// Fetch the opposite color and lerp by hand:
				vec4 C = texture2D( colorTex, texcoord, 0.0 );
				texcoord += sign( offset ) * resolution;
				vec4 Cop = texture2D( colorTex, texcoord, 0.0 );
				float s = abs( offset.x ) > abs( offset.y ) ? abs( offset.x ) : abs( offset.y );

				// WebGL port note: Added gamma correction
				C.xyz = pow(C.xyz, vec3(2.2));
				Cop.xyz = pow(Cop.xyz, vec3(2.2));
				vec4 mixed = mix(C, Cop, s);
				mixed.xyz = pow(mixed.xyz, vec3(1.0 / 2.2));

				return mixed;
			}
		}

		void main() {

			gl_FragColor = SMAANeighborhoodBlendingPS( vUv, vOffset, tColor, tDiffuse );

		}`},_e=class extends P{constructor(){super(),this._edgesRT=new C(1,1,{depthBuffer:!1,type:d}),this._edgesRT.texture.name=`SMAAPass.edges`,this._weightsRT=new C(1,1,{depthBuffer:!1,type:d}),this._weightsRT.texture.name=`SMAAPass.weights`;let t=this,r=new Image;r.src=this._getAreaTexture(),r.onload=function(){t._areaTexture.needsUpdate=!0},this._areaTexture=new e,this._areaTexture.name=`SMAAPass.area`,this._areaTexture.image=r,this._areaTexture.minFilter=c,this._areaTexture.generateMipmaps=!1,this._areaTexture.flipY=!1;let i=new Image;i.src=this._getSearchTexture(),i.onload=function(){t._searchTexture.needsUpdate=!0},this._searchTexture=new e,this._searchTexture.name=`SMAAPass.search`,this._searchTexture.image=i,this._searchTexture.magFilter=S,this._searchTexture.minFilter=S,this._searchTexture.generateMipmaps=!1,this._searchTexture.flipY=!1,this._uniformsEdges=n.clone(U.uniforms),this._materialEdges=new a({defines:Object.assign({},U.defines),uniforms:this._uniformsEdges,vertexShader:U.vertexShader,fragmentShader:U.fragmentShader}),this._uniformsWeights=n.clone(W.uniforms),this._uniformsWeights.tDiffuse.value=this._edgesRT.texture,this._uniformsWeights.tArea.value=this._areaTexture,this._uniformsWeights.tSearch.value=this._searchTexture,this._materialWeights=new a({defines:Object.assign({},W.defines),uniforms:this._uniformsWeights,vertexShader:W.vertexShader,fragmentShader:W.fragmentShader}),this._uniformsBlend=n.clone(ge.uniforms),this._uniformsBlend.tDiffuse.value=this._weightsRT.texture,this._materialBlend=new a({uniforms:this._uniformsBlend,vertexShader:ge.vertexShader,fragmentShader:ge.fragmentShader}),this._fsQuad=new F(null)}render(e,t,n){this._uniformsEdges.tDiffuse.value=n.texture,this._fsQuad.material=this._materialEdges,e.setRenderTarget(this._edgesRT),this.clear&&e.clear(),this._fsQuad.render(e),this._fsQuad.material=this._materialWeights,e.setRenderTarget(this._weightsRT),this.clear&&e.clear(),this._fsQuad.render(e),this._uniformsBlend.tColor.value=n.texture,this._fsQuad.material=this._materialBlend,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(),this._fsQuad.render(e))}setSize(e,t){this._edgesRT.setSize(e,t),this._weightsRT.setSize(e,t),this._materialEdges.uniforms.resolution.value.set(1/e,1/t),this._materialWeights.uniforms.resolution.value.set(1/e,1/t),this._materialBlend.uniforms.resolution.value.set(1/e,1/t)}dispose(){this._edgesRT.dispose(),this._weightsRT.dispose(),this._areaTexture.dispose(),this._searchTexture.dispose(),this._materialEdges.dispose(),this._materialWeights.dispose(),this._materialBlend.dispose(),this._fsQuad.dispose()}_getAreaTexture(){return`data:image/png;base64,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`}_getSearchTexture(){return`data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEIAAAAhCAAAAABIXyLAAAAAOElEQVRIx2NgGAWjYBSMglEwEICREYRgFBZBqDCSLA2MGPUIVQETE9iNUAqLR5gIeoQKRgwXjwAAGn4AtaFeYLEAAAAASUVORK5CYII=`}},ve={name:`FXAAShader`,uniforms:{tDiffuse:{value:null},resolution:{value:new b(1/1024,1/512)}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec2 resolution;
		varying vec2 vUv;

		#define EDGE_STEP_COUNT 6
		#define EDGE_GUESS 8.0
		#define EDGE_STEPS 1.0, 1.5, 2.0, 2.0, 2.0, 4.0
		const float edgeSteps[EDGE_STEP_COUNT] = float[EDGE_STEP_COUNT]( EDGE_STEPS );

		float _ContrastThreshold = 0.0312;
		float _RelativeThreshold = 0.063;
		float _SubpixelBlending = 1.0;

		vec4 Sample( sampler2D  tex2D, vec2 uv ) {

			return texture( tex2D, uv );

		}

		float SampleLuminance( sampler2D tex2D, vec2 uv ) {

			return dot( Sample( tex2D, uv ).rgb, vec3( 0.3, 0.59, 0.11 ) );

		}

		float SampleLuminance( sampler2D tex2D, vec2 texSize, vec2 uv, float uOffset, float vOffset ) {

			uv += texSize * vec2(uOffset, vOffset);
			return SampleLuminance(tex2D, uv);

		}

		struct LuminanceData {

			float m, n, e, s, w;
			float ne, nw, se, sw;
			float highest, lowest, contrast;

		};

		LuminanceData SampleLuminanceNeighborhood( sampler2D tex2D, vec2 texSize, vec2 uv ) {

			LuminanceData l;
			l.m = SampleLuminance( tex2D, uv );
			l.n = SampleLuminance( tex2D, texSize, uv,  0.0,  1.0 );
			l.e = SampleLuminance( tex2D, texSize, uv,  1.0,  0.0 );
			l.s = SampleLuminance( tex2D, texSize, uv,  0.0, -1.0 );
			l.w = SampleLuminance( tex2D, texSize, uv, -1.0,  0.0 );

			l.ne = SampleLuminance( tex2D, texSize, uv,  1.0,  1.0 );
			l.nw = SampleLuminance( tex2D, texSize, uv, -1.0,  1.0 );
			l.se = SampleLuminance( tex2D, texSize, uv,  1.0, -1.0 );
			l.sw = SampleLuminance( tex2D, texSize, uv, -1.0, -1.0 );

			l.highest = max( max( max( max( l.n, l.e ), l.s ), l.w ), l.m );
			l.lowest = min( min( min( min( l.n, l.e ), l.s ), l.w ), l.m );
			l.contrast = l.highest - l.lowest;
			return l;

		}

		bool ShouldSkipPixel( LuminanceData l ) {

			float threshold = max( _ContrastThreshold, _RelativeThreshold * l.highest );
			return l.contrast < threshold;

		}

		float DeterminePixelBlendFactor( LuminanceData l ) {

			float f = 2.0 * ( l.n + l.e + l.s + l.w );
			f += l.ne + l.nw + l.se + l.sw;
			f *= 1.0 / 12.0;
			f = abs( f - l.m );
			f = clamp( f / l.contrast, 0.0, 1.0 );

			float blendFactor = smoothstep( 0.0, 1.0, f );
			return blendFactor * blendFactor * _SubpixelBlending;

		}

		struct EdgeData {

			bool isHorizontal;
			float pixelStep;
			float oppositeLuminance, gradient;

		};

		EdgeData DetermineEdge( vec2 texSize, LuminanceData l ) {

			EdgeData e;
			float horizontal =
				abs( l.n + l.s - 2.0 * l.m ) * 2.0 +
				abs( l.ne + l.se - 2.0 * l.e ) +
				abs( l.nw + l.sw - 2.0 * l.w );
			float vertical =
				abs( l.e + l.w - 2.0 * l.m ) * 2.0 +
				abs( l.ne + l.nw - 2.0 * l.n ) +
				abs( l.se + l.sw - 2.0 * l.s );
			e.isHorizontal = horizontal >= vertical;

			float pLuminance = e.isHorizontal ? l.n : l.e;
			float nLuminance = e.isHorizontal ? l.s : l.w;
			float pGradient = abs( pLuminance - l.m );
			float nGradient = abs( nLuminance - l.m );

			e.pixelStep = e.isHorizontal ? texSize.y : texSize.x;

			if (pGradient < nGradient) {

				e.pixelStep = -e.pixelStep;
				e.oppositeLuminance = nLuminance;
				e.gradient = nGradient;

			} else {

				e.oppositeLuminance = pLuminance;
				e.gradient = pGradient;

			}

			return e;

		}

		float DetermineEdgeBlendFactor( sampler2D  tex2D, vec2 texSize, LuminanceData l, EdgeData e, vec2 uv ) {

			vec2 uvEdge = uv;
			vec2 edgeStep;
			if (e.isHorizontal) {

				uvEdge.y += e.pixelStep * 0.5;
				edgeStep = vec2( texSize.x, 0.0 );

			} else {

				uvEdge.x += e.pixelStep * 0.5;
				edgeStep = vec2( 0.0, texSize.y );

			}

			float edgeLuminance = ( l.m + e.oppositeLuminance ) * 0.5;
			float gradientThreshold = e.gradient * 0.25;

			vec2 puv = uvEdge + edgeStep * edgeSteps[0];
			float pLuminanceDelta = SampleLuminance( tex2D, puv ) - edgeLuminance;
			bool pAtEnd = abs( pLuminanceDelta ) >= gradientThreshold;

			for ( int i = 1; i < EDGE_STEP_COUNT && !pAtEnd; i++ ) {

				puv += edgeStep * edgeSteps[i];
				pLuminanceDelta = SampleLuminance( tex2D, puv ) - edgeLuminance;
				pAtEnd = abs( pLuminanceDelta ) >= gradientThreshold;

			}

			if ( !pAtEnd ) {

				puv += edgeStep * EDGE_GUESS;

			}

			vec2 nuv = uvEdge - edgeStep * edgeSteps[0];
			float nLuminanceDelta = SampleLuminance( tex2D, nuv ) - edgeLuminance;
			bool nAtEnd = abs( nLuminanceDelta ) >= gradientThreshold;

			for ( int i = 1; i < EDGE_STEP_COUNT && !nAtEnd; i++ ) {

				nuv -= edgeStep * edgeSteps[i];
				nLuminanceDelta = SampleLuminance( tex2D, nuv ) - edgeLuminance;
				nAtEnd = abs( nLuminanceDelta ) >= gradientThreshold;

			}

			if ( !nAtEnd ) {

				nuv -= edgeStep * EDGE_GUESS;

			}

			float pDistance, nDistance;
			if ( e.isHorizontal ) {

				pDistance = puv.x - uv.x;
				nDistance = uv.x - nuv.x;

			} else {

				pDistance = puv.y - uv.y;
				nDistance = uv.y - nuv.y;

			}

			float shortestDistance;
			bool deltaSign;
			if ( pDistance <= nDistance ) {

				shortestDistance = pDistance;
				deltaSign = pLuminanceDelta >= 0.0;

			} else {

				shortestDistance = nDistance;
				deltaSign = nLuminanceDelta >= 0.0;

			}

			if ( deltaSign == ( l.m - edgeLuminance >= 0.0 ) ) {

				return 0.0;

			}

			return 0.5 - shortestDistance / ( pDistance + nDistance );

		}

		vec4 ApplyFXAA( sampler2D  tex2D, vec2 texSize, vec2 uv ) {

			LuminanceData luminance = SampleLuminanceNeighborhood( tex2D, texSize, uv );
			if ( ShouldSkipPixel( luminance ) ) {

				return Sample( tex2D, uv );

			}

			float pixelBlend = DeterminePixelBlendFactor( luminance );
			EdgeData edge = DetermineEdge( texSize, luminance );
			float edgeBlend = DetermineEdgeBlendFactor( tex2D, texSize, luminance, edge, uv );
			float finalBlend = max( pixelBlend, edgeBlend );

			if (edge.isHorizontal) {

				uv.y += edge.pixelStep * finalBlend;

			} else {

				uv.x += edge.pixelStep * finalBlend;

			}

			return Sample( tex2D, uv );

		}

		void main() {

			gl_FragColor = ApplyFXAA( tDiffuse, resolution.xy, vUv );

		}`},ye=class extends ie{constructor(){super(ve)}setSize(e,t){this.material.uniforms.resolution.value.set(1/e,1/t)}},be=class e{constructor(n,r,i,a){this.scene=n,this.camera=r,this.width=Math.max(2,i|0),this.height=Math.max(2,a|0),this.depthTexture=new t(this.width,this.height),this.depthTexture.format=te,this.depthTexture.type=p,this.depthTexture.minFilter=S,this.depthTexture.magFilter=S,this.depthTexture.generateMipmaps=!1,this.depthTexture.name=`Nona.gbufferDepth`,this.target=new C(this.width,this.height,{minFilter:S,magFilter:S,format:s,type:d,depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1,depthTexture:this.depthTexture}),this.target.texture.name=`Nona.gbufferNormal`,this.material=new y,this.material.blending=0,this.material.side=0,this.material.onBeforeCompile=e._guardNormals,this._hidden=[],this._clearColor=new E,this._skipColor=new E(8421631)}get normalTexture(){return this.target.texture}setSize(e,t){let n=Math.max(2,e|0),r=Math.max(2,t|0);(n!==this.width||r!==this.height)&&(this.width=n,this.height=r,this.target.setSize(n,r))}static _guardNormals(e){e.vertexShader=e.vertexShader.replace(`#include <defaultnormal_vertex>`,`#include <defaultnormal_vertex>
{
  float nonaNL2 = dot( transformedNormal, transformedNormal );
  if ( ! ( nonaNL2 > 1.0e-16 && nonaNL2 < 1.0e30 ) ) {
    transformedNormal = vec3( 0.0, 0.0, 1.0 );
  }
}`)}static writesSolidDepth(e){if(!e||e.visible===!1||e.depthWrite===!1)return!1;if(e.transparent!==!0)return!0;let t=e.blending;return t===void 0||t===1}_mask(t){let n=this._hidden;n.length=0;let r=e.writesSolidDepth;t.traverse(e=>{if(e.visible!==!0)return;let t=!1;if(e.isPoints===!0||e.isLine===!0||e.isSprite===!0)t=!0;else if(e.isMesh===!0){let n=e.userData;if(n&&n.noGBuffer===!0)t=!0;else if(n&&n.forceGBuffer===!0)t=!1;else{let n=e.material;if(Array.isArray(n)){t=!0;for(let e=0;e<n.length;e++)if(r(n[e])){t=!1;break}}else t=!r(n)}}t&&(e.visible=!1,n.push(e))})}_unmask(){let e=this._hidden;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}render(e){let t=this.scene,n=e.autoClear,r=t.overrideMaterial,i=t.background,a=e.getClearAlpha();e.getClearColor(this._clearColor);let o=e.shadowMap,s=o.autoUpdate,c=o.needsUpdate;try{this._mask(t),t.background=null,t.overrideMaterial=this.material,o.autoUpdate=!1,o.needsUpdate=!1,e.autoClear=!1,e.setRenderTarget(this.target),e.setClearColor(this._skipColor,1),e.clear(!0,!0,!1),e.render(t,this.camera)}finally{o.autoUpdate=s,o.needsUpdate=c,t.overrideMaterial=r,t.background=i,this._unmask(),e.setClearColor(this._clearColor,a),e.autoClear=n,e.setRenderTarget(null)}}dispose(){this.target.dispose(),this.depthTexture.dispose(),this.material.dispose(),this._hidden.length=0}},G=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`,K=`
#ifndef NONA_COMMON
#define NONA_COMMON

const vec3 LUMA_W = vec3( 0.2126, 0.7152, 0.0722 );
float luma( vec3 c ) { return dot( max( c, vec3( 0.0 ) ), LUMA_W ); }

float sat( float x ) { return clamp( x, 0.0, 1.0 ); }
vec3  sat3( vec3 x ) { return clamp( x, vec3( 0.0 ), vec3( 1.0 ) ); }

// Window-space depth (0..1) -> view-space Z (negative, camera looks down -Z).
float perspDepthToViewZ( float d, float n, float f ) {
  return ( n * f ) / ( ( f - n ) * d - f );
}

// Positive linear distance along the view axis.
float linearDist( float d, float n, float f ) {
  return -perspDepthToViewZ( d, n, f );
}

// Normalised 0..1 linear depth.
float linear01( float d, float n, float f ) {
  return sat( ( linearDist( d, n, f ) - n ) / max( f - n, 1e-4 ) );
}

vec3 viewPosFromDepth( vec2 uv, float d, mat4 invProj ) {
  vec4 clip = vec4( uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0 );
  vec4 v = invProj * clip;
  return v.xyz / ( abs( v.w ) < 1e-6 ? 1e-6 : v.w );
}

// Interleaved gradient noise — spatially stable, zero temporal shimmer.
float ign( vec2 p ) {
  return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) );
}

// Dave Hoskins style hashes — cheap, deterministic, no trig.
float hash12( vec2 p ) {
  vec3 p3 = fract( vec3( p.xyx ) * 0.1031 );
  p3 += dot( p3, p3.yzx + 33.33 );
  return fract( ( p3.x + p3.y ) * p3.z );
}
vec3 hash32( vec2 p ) {
  vec3 p3 = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) );
  p3 += dot( p3, p3.yxz + 33.33 );
  return fract( ( p3.xxy + p3.yzz ) * p3.zyx );
}

// Smooth value noise on a 2D grid (used for puddle breakup).
float vnoise( vec2 p ) {
  vec2 i = floor( p );
  vec2 f = fract( p );
  vec2 u = f * f * ( 3.0 - 2.0 * f );
  float a = hash12( i );
  float b = hash12( i + vec2( 1.0, 0.0 ) );
  float c = hash12( i + vec2( 0.0, 1.0 ) );
  float d = hash12( i + vec2( 1.0, 1.0 ) );
  return mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y );
}

vec3 srgbToLinear( vec3 c ) {
  return mix( c / 12.92, pow( ( c + 0.055 ) / 1.055, vec3( 2.4 ) ), step( vec3( 0.04045 ), c ) );
}
vec3 linearToSrgb( vec3 c ) {
  c = max( c, vec3( 0.0 ) );
  return mix( c * 12.92, 1.055 * pow( c, vec3( 1.0 / 2.4 ) ) - 0.055, step( vec3( 0.0031308 ), c ) );
}

#endif
`,xe=`
#ifndef NONA_GRADE
#define NONA_GRADE

uniform sampler3D uLut;
uniform float uLutSize;
uniform float uLutStrength;
uniform float uBlackPoint;
uniform float uWhitePoint;
uniform float uBlackSoft;
uniform float uBlackKnee;
uniform float uContrast;
uniform float uPivot;
uniform float uContrastToe;
uniform float uShadowLift;
uniform float uShadowKnee;
uniform float uShadowChroma;
uniform vec3  uSlate;
uniform float uToeKnee;
uniform float uToeGamma;
uniform float uSaturation;
uniform float uHighlightDesat;
uniform vec3  uShadowTint;
uniform vec3  uHighlightTint;
uniform float uTintAmount;
uniform float uShoulder;

/**
 * max( x, 0 ) with a C1 quadratic knee of half-width k.
 *
 * Exactly 0 at and below -k, exactly x at and above +k, value and slope
 * continuous at both, and it never overshoots either branch. Used wherever a
 * hard clip would otherwise put a kink in the transfer curve — a kink in the
 * curve is a visible contour in the image.
 */
vec3 softFloor( vec3 x, float k ) {
  float w = max( k, 1e-5 );
  vec3 q = clamp( ( x + w ) / ( 2.0 * w ), vec3( 0.0 ), vec3( 1.0 ) );
  return max( x, w * q * q );
}

/**
 * pivot * (x/pivot)^g, with the exponent relaxed to 1 below the knee (measured
 * in pivot-normalised units). Identical to the plain power law at and above the
 * knee — smoothstep's derivative vanishes there — and unity slope as x -> 0, so
 * the bottom decade is compressed by the *gain* of the chain and not by a
 * runaway exponent. Zero maps to zero.
 */
vec3 contrastToe( vec3 x, float pivot, float g, float knee ) {
  vec3 u = max( x, vec3( 0.0 ) ) / pivot;
  vec3 q = mix( vec3( 1.0 ), vec3( g ), smoothstep( vec3( 0.0 ), vec3( max( knee, 1e-4 ) ), u ) );
  return pivot * pow( max( u, vec3( 1e-9 ) ), q );
}

// Input and output are display-referred (sRGB encoded) values.
vec3 nonaGrade( vec3 c ) {

  // --- 3D LUT look (tetrahedral-free hardware trilinear, half-texel inset) ---
  if ( uLutStrength > 0.0 ) {
    float px = 1.0 / uLutSize;
    vec3 uvw = vec3( 0.5 * px ) + sat3( c ) * ( 1.0 - px );
    vec3 graded = texture( uLut, uvw ).rgb;
    c = mix( c, graded, uLutStrength );
  }

  // --- pedestal + white point, with a C1 soft floor instead of a hard clip ---
  float sc = 1.0 / max( uWhitePoint - uBlackPoint, 1e-3 );
  vec3 x = c * sc;
  float bp = uBlackPoint * sc;
  c = uBlackSoft * x + ( 1.0 - uBlackSoft ) * softFloor( x - vec3( bp ), bp * uBlackKnee );

  // --- contrast around a low pivot so mid-tones stay heavy ---
  c = contrastToe( c, uPivot, uContrast, uContrastToe );

  // --- shadow reconstruction: cold desaturated slate, never crushed black ---
  float l = luma( c );
  float sw = exp( -l / max( uShadowKnee, 1e-3 ) );
  c = mix( c, l * uSlate, uShadowChroma * sw );
  c *= 1.0 + uShadowLift * sw;

  /* --- film toe: near-black keeps code values instead of collapsing ---------
   * Luma-only, so the slate pull above still owns the shadow's colour. The
   * ratio is clamped because a pixel at 1e-9 would otherwise ask for a gain of
   * 10^2: black stays black, and the clamp only ever binds below 1/1000 of a
   * code value. */
  if ( uToeGamma < 0.999 ) {
    float T = max( uToeKnee, 1e-4 );
    float lt = max( luma( c ), 1e-7 );
    float q = mix( uToeGamma, 1.0, smoothstep( 0.0, T, lt ) );
    c *= min( 24.0, T * pow( lt / T, q ) / lt );
  }

  // --- shadow / highlight split tone ---
  l = luma( c );
  float wS = 1.0 - smoothstep( 0.0, 0.42, l );
  float wH = smoothstep( 0.45, 1.0, l );
  c *= mix( vec3( 1.0 ), uShadowTint, uTintAmount * wS );
  c *= mix( vec3( 1.0 ), uHighlightTint, uTintAmount * wH );

  // --- saturation with highlight rolloff (bright things go to white, not neon) ---
  l = luma( c );
  float s = uSaturation * mix( 1.0, uHighlightDesat, smoothstep( 0.55, 1.05, l ) );
  c = mix( vec3( l ), c, s );

  // --- filmic highlight shoulder: a flame is a core with a falloff, not a plate ---
  float k = clamp( uShoulder, 0.05, 1.0 );
  if ( k < 0.999 ) {
    float w = 1.0 - k;
    vec3 over = max( c - vec3( k ), vec3( 0.0 ) );
    c = min( c, vec3( k ) ) + w * ( 1.0 - exp( -over / w ) );
  }

  return max( c, vec3( 0.0 ) );
}

#endif
`,Se=`
#ifndef NONA_GRAIN
#define NONA_GRAIN

uniform float uGrainAmount;
uniform float uGrainSize;
uniform float uGrainChroma;
uniform float uGrainSeed;
uniform float uGrainShadowBias;

vec3 nonaGrain( vec3 c, vec2 fragCoord ) {
  if ( uGrainAmount <= 0.0 ) return c;

  vec2 p = fragCoord / max( uGrainSize, 0.35 );
  vec2 s = vec2( uGrainSeed * 71.13, uGrainSeed * 37.71 );

  vec3 n3 = hash32( p + s ) - 0.5;
  float mono = ( n3.x + n3.y + n3.z ) * 0.3333;
  vec3 n = mix( vec3( mono ), n3, uGrainChroma );

  // Film grain lives in the shadows and the low mids; highlights stay clean.
  float l = luma( c );
  float w = mix( 1.0, 0.18, smoothstep( 0.05, 0.72, l ) );
  w = mix( w, w * uGrainShadowBias, 1.0 - smoothstep( 0.0, 0.16, l ) );

  return c + n * ( uGrainAmount * w );
}

#endif
`,Ce=`
#ifndef NONA_CAVIG
#define NONA_CAVIG

uniform float uCaAmount;
uniform float uCaBarrel;
uniform float uVigStrength;
uniform float uVigInner;
uniform float uVigOuter;
uniform float uVigPower;
uniform float uVigRound;
uniform float uAspect;

vec3 nonaChroma( sampler2D tex, vec2 uv ) {
  vec2 d = uv - 0.5;
  float r2 = dot( d, d ) * 4.0;              // 0 at centre, ~1 at the edge midpoints
  if ( uCaAmount <= 0.0 ) return texture2D( tex, uv ).rgb;

  vec2 dir = d * ( uCaAmount * r2 );
  vec2 bar = d * ( uCaBarrel * r2 * r2 );

  float cr = texture2D( tex, uv + dir + bar ).r;
  float cg = texture2D( tex, uv + bar ).g;
  float cb = texture2D( tex, uv - dir + bar ).b;
  return vec3( cr, cg, cb );
}

float nonaVignette( vec2 uv ) {
  vec2 d = ( uv - 0.5 ) * vec2( mix( 1.0, uAspect, uVigRound ), 1.0 );
  float r = length( d ) * 2.0;
  float v = smoothstep( uVigOuter, uVigInner, r );
  v = pow( sat( v ), uVigPower );
  return mix( 1.0, v, uVigStrength );
}

#endif
`,we=`
#ifndef NONA_BILATERAL
#define NONA_BILATERAL

vec4 bilateralUpsample( sampler2D tLow, sampler2D tDepthTex, vec2 uv, vec2 lowTexel,
                        float centerDist, float sigma, float near, float far ) {
  vec4 acc = vec4( 0.0 );
  float wsum = 0.0;
  for ( int i = 0; i < 4; i ++ ) {
    vec2 o = vec2( float( i / 2 ) - 0.5, float( i - ( i / 2 ) * 2 ) - 0.5 ) * 2.0 * lowTexel;
    vec2 suv = clamp( uv + o, vec2( 0.0 ), vec2( 1.0 ) );
    float sd = linearDist( texture2D( tDepthTex, suv ).x, near, far );
    float w = exp( -abs( sd - centerDist ) * sigma );
    acc += texture2D( tLow, suv ) * w;
    wsum += w;
  }
  if ( wsum < 1e-4 ) return texture2D( tLow, uv );
  return acc / wsum;
}

#endif
`,q=class extends P{constructor(e,t,n={},r=`QuadPass`){super(),this.material=new a({name:r,defines:{...n},uniforms:t,vertexShader:G,fragmentShader:e,depthTest:!1,depthWrite:!1,blending:0}),this.uniforms=this.material.uniforms,this._quad=new F(this.material),this.width=1,this.height=1}beforeRender(){}render(e,t,n,r){this.uniforms.tDiffuse&&(this.uniforms.tDiffuse.value=n.texture),this.beforeRender(e,n,r),e.setRenderTarget(this.renderToScreen?null:t),this._quad.render(e)}setSize(e,t){this.width=e,this.height=t,this.uniforms.uResolution&&this.uniforms.uResolution.value.set(e,t),this.uniforms.uTexel&&this.uniforms.uTexel.value.set(1/Math.max(1,e),1/Math.max(1,t)),this.uniforms.uAspect&&(this.uniforms.uAspect.value=e/Math.max(1,t)),this.onResize?.(e,t)}dispose(){this.material.dispose(),this._quad.material=null}},J=class{constructor(){this._quad=new F(null)}render(e,t,n){this._quad.material=t,e.setRenderTarget(n??null),this._quad.render(e)}dispose(){this._quad.material=null}};function Y(e,t,n,r={}){return new a({name:e,defines:{...r},uniforms:n,vertexShader:G,fragmentShader:t,depthTest:!1,depthWrite:!1,blending:0})}var Te=`
${K}

uniform sampler2D tDepth;
#ifdef NONA_GB_NORMAL
uniform sampler2D tNormal;
#endif

uniform vec2  uTexel;
uniform vec2  uResolution;
uniform vec2  uProjScale;
uniform mat4  uInvProj;
uniform float uNear;
uniform float uFar;
uniform float uCRadius;
uniform float uCBias;
uniform float uCSlope;
uniform float uCRangeMul;
uniform float uCJitter;
uniform vec2  uCPx;
uniform float uCFar;

varying vec2 vUv;


#ifndef CONTACT_TAPS
#define CONTACT_TAPS 16
#endif
const float GOLDEN_ANGLE = 2.39996323;
const float TWO_PI = 6.28318531;

float depthAt( vec2 uv ) { return texture2D( tDepth, uv ).x; }

/* View-space normal. The prepass already rendered geometric view normals, so
 * use them; the depth-derivative fallback exists only for the case where the
 * pass is constructed without a normal target. */
vec3 viewNormal( vec2 uv, vec3 P ) {
#ifdef NONA_GB_NORMAL
  vec3 gn = texture2D( tNormal, uv ).xyz * 2.0 - 1.0;
  float gnl = length( gn );
  return gnl > 1e-4 ? gn / gnl : vec3( 0.0, 0.0, 1.0 );
#else
  // Least-difference central differences: picks the side that is not crossing a
  // silhouette, so edge pixels get a plausible normal instead of a wild one.
  float dl = depthAt( uv - vec2( uTexel.x, 0.0 ) );
  float dr = depthAt( uv + vec2( uTexel.x, 0.0 ) );
  float db = depthAt( uv - vec2( 0.0, uTexel.y ) );
  float dt = depthAt( uv + vec2( 0.0, uTexel.y ) );
  vec3 pl = viewPosFromDepth( uv - vec2( uTexel.x, 0.0 ), dl, uInvProj );
  vec3 pr = viewPosFromDepth( uv + vec2( uTexel.x, 0.0 ), dr, uInvProj );
  vec3 pb = viewPosFromDepth( uv - vec2( 0.0, uTexel.y ), db, uInvProj );
  vec3 pt = viewPosFromDepth( uv + vec2( 0.0, uTexel.y ), dt, uInvProj );
  vec3 dx = ( abs( pl.z - P.z ) < abs( pr.z - P.z ) ) ? ( P - pl ) : ( pr - P );
  vec3 dy = ( abs( pb.z - P.z ) < abs( pt.z - P.z ) ) ? ( P - pb ) : ( pt - P );
  vec3 n = cross( dx, dy );
  float nl = length( n );
  return nl > 1e-6 ? n / nl : vec3( 0.0, 0.0, 1.0 );
#endif
}


/* Normal-oriented obscurance over a very small world radius. 0 = unoccluded.
 *
 * WHY THE RANGE IS A MULTIPLE OF THE DISC RADIUS. The tap disc is a SCREEN
 * space circle, so its world footprint is only "radius" wide on a surface
 * facing the camera. An ARPG floor is seen at 50-60 degrees off the view axis,
 * which stretches that footprint by 1.5-2.5x — the first version of this
 * estimator rejected almost every floor tap for being "out of range" and the
 * whole term measured 0.99 everywhere (visible in shots/_debug/ao_c_only.png:
 * correct structure, no magnitude). uCRangeMul is that stretch factor.
 *
 * WHY THE WEIGHT IS A SMOOTHSTEP AND NOT ndotv * atten^2. Occlusion is binary
 * per direction — a tap either sees geometry above the receiver's tangent plane
 * or it does not — and the useful signal is HOW MANY taps are blocked, not by
 * how much. Weighting each tap by its elevation cosine and a squared falloff
 * multiplied the answer by ~0.05 before it ever reached the power curve. */
void main() {
  float dRaw = depthAt( vUv );
  float dist = linearDist( dRaw, uNear, uFar );

  /* Sky occludes nothing, and past uCFar stage two fades the term out anyway —
   * skipping the taps there is most of the moor and all of the sky. */
  if ( dRaw >= 0.999999 || dist >= uCFar ) {
    gl_FragColor = vec4( 0.0, dist, 0.0, 1.0 );
    return;
  }

  vec3 P = viewPosFromDepth( vUv, dRaw, uInvProj );
  vec3 N = viewNormal( vUv, P );
  float z = max( -P.z, 1e-3 );

  // World radius -> uv radius, clamped in pixels so one setting works for a 3 m
  // portrait and a 28 m isometric camera. R is re-derived from the clamped
  // pixel radius so the range check always describes the disc actually sampled.
  vec2 rUv = ( 0.5 * uCRadius / z ) * uProjScale;
  float rPx = max( rUv.x * uResolution.x, rUv.y * uResolution.y );
  float px = clamp( rPx, uCPx.x, uCPx.y );
  float k = px / max( rPx, 1e-5 );
  rUv *= k;
  float range = uCRadius * k * uCRangeMul;

  /*
   * 2x2 INTERLEAVED ROTATION. The start angle is a function of SCREEN PARITY
   * alone, so it takes exactly four values across the frame and every 2x2 tile
   * holds one of each. Those four values divide one mean azimuthal gap of the
   * spiral (TWO_PI / CONTACT_TAPS), so the tile as a whole samples 4x as many
   * directions as a pixel does, and stage two's tent — which weights the four
   * parity classes equally — reads that full set back out.
   *
   * This is the same decorrelation the old per-pixel ign() rotation was for,
   * with the difference that a per-pixel rotation is unrecoverable: it leaves
   * every pixel holding an independent estimate, which is precisely the dither.
   * uCJitter scales the spread; at 0 the spiral is unrotated and quantises into
   * plateaus, at 1 the four classes tile the gap exactly.
   */
  float cls = mod( floor( gl_FragCoord.x ), 2.0 ) + 2.0 * mod( floor( gl_FragCoord.y ), 2.0 );
  float rot = cls * ( TWO_PI / float( CONTACT_TAPS ) ) * 0.25 * uCJitter;

  float occ = 0.0;

  for ( int i = 0; i < CONTACT_TAPS; i ++ ) {
    float fi = ( float( i ) + 0.5 ) / float( CONTACT_TAPS );
    float a = rot + float( i ) * GOLDEN_ANGLE;
    // pow 0.7 rather than the area-uniform sqrt: taps are pulled toward the
    // centre, where the contact signal lives, which both tightens the seam and
    // cuts the sample variance that shows up as dither on the ground.
    vec2 suv = vUv + vec2( cos( a ), sin( a ) ) * rUv * pow( fi, 0.7 );
    if ( suv.x < 0.0 || suv.x > 1.0 || suv.y < 0.0 || suv.y > 1.0 ) continue;

    float sd = depthAt( suv );
    if ( sd >= 0.999999 ) continue;                 // Sky occludes nothing.

    vec3 v = viewPosFromDepth( suv, sd, uInvProj ) - P;
    float d = length( v );
    if ( d < 1e-5 ) continue;

    // Elevation above the receiver's tangent plane. The bias band is what stops
    // a flat floor (or a noisy heightfield) from occluding itself.
    float ndv = dot( v, N ) / d;
    float w = smoothstep( uCBias, uCBias + uCSlope, ndv );
    if ( w <= 0.0 ) continue;

    // Nothing outside the little sphere may darken this pixel: that range check
    // is what keeps the term halo-free while the radius stays contact-scale.
    w *= 1.0 - smoothstep( range * 0.4, range, d );
    occ += w;
  }

  gl_FragColor = vec4( occ / float( CONTACT_TAPS ), dist, 0.0, 1.0 );
}
`,Ee=`
${K}
${we}

uniform sampler2D tDiffuse;
uniform sampler2D tAO;
// NOTE: three's program prefix already emits "precision highp sampler2D",
// so this is a full-precision depth fetch without an explicit qualifier
// (which would clash with the shared bilateral helper's sampler2D parameter).
uniform sampler2D tDepth;
uniform sampler2D tContact;
#ifdef NONA_GB_NORMAL
uniform sampler2D tNormal;
#endif

uniform vec2  uAoTexel;
uniform vec2  uTexel;
uniform vec2  uResolution;
uniform mat4  uInvProj;
uniform float uNear;
uniform float uFar;
uniform float uIntensity;
uniform float uPower;
uniform float uMinAO;
uniform float uLumaProtect;
uniform float uProtKnee;
uniform float uDepthSigma;
uniform vec3  uAoColor;
uniform float uFloorTotal;   // Bottom stop on ao * cao — see the note at its use.
uniform float uFloorKnee;    // Half-width of that stop's C1 knee.

// --- short-radius contact term ---
uniform float uCOn;          // 0 when the contact target was not rendered.
uniform float uCIntensity;
uniform float uCPower;
uniform float uCKnee;
uniform float uCFloor;
uniform float uCProtect;
uniform float uCProtKnee;
uniform float uCFar;
uniform float uCDenoise;     // 0 = raw per-pixel estimate, 1 = full tent resolve.
uniform float uCTol;         // Resolve depth tolerance, fraction of receiver distance.
uniform int   uDebug;

varying vec2 vUv;

/* Emissive-only occlusion protection. Returns 1 (occlude fully) for everything
 * below the knee — however brightly a DIRECT light is hitting it — and rolls off
 * above it, where the only things that live are flame cores, hot metal, runes and
 * spell VFX. See the header note. */
float protectAt( float l, float knee, float k ) {
  return 1.0 / ( 1.0 + k * max( l - knee, 0.0 ) );
}

/*
 * 3x3 BINOMIAL TENT over the RAW obscurance — the partner of stage one's 2x2
 * interleave, and the whole reason this pass is split in two.
 *
 * The weights are (4,2,1)/16. That is not a taste choice: in a 3x3 window the
 * centre pixel's own parity class appears once, the two x-neighbours share a
 * second class, the two y-neighbours a third and the four corners the fourth,
 * so 4/16 + 2*2/16 + 2*2/16 + 4*1/16 gives every class a total of exactly 1/4.
 * The interleave therefore cancels *identically* rather than leaving a residual
 * 2x2 lattice, and the price is a 0.7 px blur of the occlusion term alone —
 * never of the frame.
 *
 * Taps are weighted down across a depth discontinuity, because a pixel of boot
 * must not lend its occlusion to the flagstone behind it. The tolerance is a
 * FRACTION of the receiver's distance rather than a fixed number of metres: at
 * 2 m on the closeup framing a grazing flagstone moves ~3 mm per pixel and a
 * boot edge ~0.2 m, and at 28 m both scale with the frustum, so one relative
 * number covers every framing the game has. Renormalising by the accepted
 * weight is what keeps the magnitude right where taps are rejected.
 */
/**
 * max( x, 0 ) with a C1 quadratic knee of half-width k — the scalar twin of the
 * grade's softFloor. Used to give occlusion a bottom stop without putting a
 * kink in its transfer curve, because a kink is a visible contour on the floor.
 */
float aoSoftFloor( float x, float k ) {
  float w = max( k, 1e-5 );
  float q = clamp( ( x + w ) / ( 2.0 * w ), 0.0, 1.0 );
  return max( x, w * q * q );
}

float resolveContact( vec2 uv, float dc ) {
  float raw = texture2D( tContact, uv ).x;
  if ( uCDenoise <= 0.0 ) return raw;

  float tol = uCTol * max( dc, 0.5 );
  float acc = 0.0;
  float wsum = 0.0;
  for ( int j = -1; j <= 1; j ++ ) {
    for ( int i = -1; i <= 1; i ++ ) {
      vec2 s = texture2D( tContact, uv + vec2( float( i ), float( j ) ) * uTexel ).xy;
      float tw = ( i == 0 ? 2.0 : 1.0 ) * ( j == 0 ? 2.0 : 1.0 );
      float w = tw * exp( -abs( s.y - dc ) / tol );
      acc += s.x * w;
      wsum += w;
    }
  }
  return mix( raw, acc / max( wsum, 1e-5 ), uCDenoise );
}

void main() {
  vec4 base = texture2D( tDiffuse, vUv );
  float dRaw = texture2D( tDepth, vUv ).x;

  // Sky / cleared depth receives no occlusion at all.
  if ( dRaw >= 0.999999 ) {
    gl_FragColor = uDebug > 0 ? vec4( 1.0, 1.0, 1.0, base.a ) : base;
    return;
  }

  float centerDist = linearDist( dRaw, uNear, uFar );

  // Depth-aware upsample of the half-res GTAO buffer: no bleeding across
  // silhouettes, which is what produces the classic dark halo.
  float ao = bilateralUpsample( tAO, tDepth, vUv, uAoTexel, centerDist, uDepthSigma, uNear, uFar ).r;
  ao = sat( ao );

  ao = pow( ao, uPower );
  ao = mix( 1.0, ao, uIntensity );
  ao = max( ao, uMinAO );

  /*
   * --- contact occlusion, full res, ~0.1-0.2 m ---
   * Resolve FIRST, then the pedestal, then the power curve. Both of those are
   * variance amplifiers — the pedestal divides by 0.88 and the curve is convex,
   * which rectifies noise into a systematic darkening — so the order here is
   * the fix, not an implementation detail.
   */
  float cao = 1.0;
  if ( uCOn > 0.5 ) {
    float o = resolveContact( vUv, centerDist ) * uCIntensity;

    /*
     * PEDESTAL. Any rough surface returns a low, non-zero obscurance everywhere —
     * a moor of broken rock measured a mean 0.88 across the WHOLE terrain, and
     * multiplying an entire frame by 0.88 is a dimmer switch, not grounding.
     * Measured on the overworld moor: without this the frame mean fell 0.299 -> 0.148
     * and its 99th percentile 0.855 -> 0.718, i.e. the term ate the highlights.
     * Subtracting the pedestal and renormalising keeps the strong local seams
     * (a boot, a rock base, a mortar joint) and discards the ambient wash, which
     * is the broad GTAO term's job anyway.
     */
    o = max( o - uCKnee, 0.0 ) / max( 1.0 - uCKnee, 1e-3 );
    cao = pow( sat( 1.0 - o ), uCPower );

    // Fade out with distance: past uCFar the sphere is sub-pixel and all it can
    // add is aliasing on the horizon.
    float far = 1.0 - smoothstep( uCFar * 0.72, uCFar, centerDist );
    cao = mix( 1.0, cao, far );
    cao = max( cao, uCFloor );
  }

  /*
   * EMISSIVES resist occlusion — that stops AO from ringing torches and spell
   * VFX with a dark outline. LIT SURFACES DO NOT: the knee (see header) is what
   * makes this multiply land on the direct lighting instead of being erased by
   * it. A flagstone at scene-linear 0.6 under a point light now keeps 100 % of
   * both terms; a flame core at 5.0 keeps 19 % of the broad term and 30 % of the
   * contact term, so it still reads as a light source and not as a hole.
   *
   * The contact term gets the weaker curve of the two (contactProtect scales its
   * slope, contactProtectKnee pushes its knee higher): a boot standing on a
   * brightly lit flagstone is the exact pixel this whole pass exists for.
   */
  float l = luma( base.rgb );
  ao = mix( 1.0, ao, protectAt( l, uProtKnee, uLumaProtect ) );
  cao = mix( 1.0, cao, protectAt( l, uCProtKnee, uLumaProtect * uCProtect ) );

  /*
   * BOTTOM STOP ON THE COMBINED TERM. The two terms are floored independently
   * (uMinAO, uCFloor) but nothing floored their PRODUCT, so the multiplier the
   * frame actually receives bottomed out at 0.17 * 0.06 = 0.010 — occlusion was
   * allowed to remove 99 % of the light. Measured while walking the crypt with
   * seven enemies inside 4 m: 11.4 % of the play area was resolving to near
   * black against 1.4 % with the pass off, peaking at 21.4 %, and the frame's
   * mean luma jumped 0.102 between consecutive frames against 0.037 with it off.
   * That single-frame jump is the black flashing.
   *
   * The stop is a soft floor rather than a max() for the reason the grade uses
   * one: a hard clamp puts a slope discontinuity at one value, and every surface
   * whose shading crosses it grows a contour line. Above uFloorTotal + uFloorKnee
   * this is the identity, so all the grounding contrast that matters is
   * untouched and only the crush is removed.
   */
  float total = uFloorTotal + aoSoftFloor( ao * cao - uFloorTotal, uFloorKnee );

  if ( uDebug == 1 ) { gl_FragColor = vec4( vec3( total ), base.a ); return; }
  if ( uDebug == 2 ) { gl_FragColor = vec4( vec3( cao ), base.a ); return; }
  if ( uDebug == 3 ) { gl_FragColor = vec4( vec3( ao ), base.a ); return; }
  if ( uDebug == 4 ) {
#ifdef NONA_GB_NORMAL
    vec3 N = texture2D( tNormal, vUv ).xyz * 2.0 - 1.0;
    gl_FragColor = vec4( normalize( N ) * 0.5 + 0.5, base.a );
#else
    gl_FragColor = vec4( 0.5, 0.5, 1.0, base.a );
#endif
    return;
  }

  // Occlusion is tinted cool rather than a flat black multiply: crevices read
  // as bounced indirect shadow instead of dead pixels.
  vec3 occ = mix( uAoColor, vec3( 1.0 ), total );
  gl_FragColor = vec4( base.rgb * occ, base.a );
}
`,X={contactIntensity:1.2,contactRadius:.22,contactPower:2.1,contactBias:.08,contactSlope:.34,contactRangeMul:2.6,contactJitter:1,contactKnee:.12,contactFloor:.06,contactProtect:.55,contactMinPx:2,contactMaxPx:72,contactFar:90,contactDenoise:1,contactResolveTol:.02,aoProtectKnee:.9,contactProtectKnee:1.25,aoFloorTotal:.28,aoFloorKnee:.18,aoDebug:0},De=class extends P{constructor({aoTexture:e,depthTexture:t,normalTexture:n=null,camera:r,params:i,taps:a=16}){super(),this.camera=r,this.params=i,this.needsSwap=!0,this._quad=new J;let o={CONTACT_TAPS:Math.max(4,Math.min(32,a|0))};n&&(o.NONA_GB_NORMAL=1),this.contactTarget=new C(2,2,{minFilter:S,magFilter:S,format:v,type:d,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1}),this.contactTarget.texture.name=`Nona.contactAO`,this.contactMaterial=Y(`Nona.ContactAO`,Te,{tDepth:{value:t},tNormal:{value:n},uTexel:{value:new b(1/1600,1/900)},uResolution:{value:new b(1600,900)},uProjScale:{value:new b(1.5,2.75)},uInvProj:{value:new T},uNear:{value:r.near},uFar:{value:r.far},uCRadius:{value:X.contactRadius},uCBias:{value:X.contactBias},uCSlope:{value:X.contactSlope},uCRangeMul:{value:X.contactRangeMul},uCJitter:{value:X.contactJitter},uCPx:{value:new b(X.contactMinPx,X.contactMaxPx)},uCFar:{value:X.contactFar}},o),this.material=Y(`Nona.AOApply`,Ee,{tDiffuse:{value:null},tAO:{value:e},tDepth:{value:t},tContact:{value:this.contactTarget.texture},tNormal:{value:n},uAoTexel:{value:new b(1/512,1/512)},uTexel:{value:new b(1/1600,1/900)},uResolution:{value:new b(1600,900)},uInvProj:{value:new T},uNear:{value:r.near},uFar:{value:r.far},uIntensity:{value:.9},uPower:{value:1.15},uMinAO:{value:.12},uLumaProtect:{value:.85},uProtKnee:{value:X.aoProtectKnee},uDepthSigma:{value:6},uAoColor:{value:new E(.055,.062,.085)},uFloorTotal:{value:X.aoFloorTotal},uFloorKnee:{value:X.aoFloorKnee},uCOn:{value:1},uCIntensity:{value:X.contactIntensity},uCPower:{value:X.contactPower},uCKnee:{value:X.contactKnee},uCFloor:{value:X.contactFloor},uCProtect:{value:X.contactProtect},uCProtKnee:{value:X.contactProtectKnee},uCFar:{value:X.contactFar},uCDenoise:{value:X.contactDenoise},uCTol:{value:X.contactResolveTol},uDebug:{value:0}},o),this.uniforms=this.material.uniforms}setAoResolution(e,t){this.uniforms.uAoTexel.value.set(1/Math.max(1,e),1/Math.max(1,t))}setSize(e,t){let n=Math.max(2,Math.round(e)),r=Math.max(2,Math.round(t));this.width=n,this.height=r,this.contactTarget.setSize(n,r);for(let e of[this.contactMaterial,this.material])e.uniforms.uResolution.value.set(n,r),e.uniforms.uTexel.value.set(1/n,1/r)}render(e,t,n){let r=this.params,i=this.camera,a=this.contactMaterial.uniforms,o=this.uniforms,s=r.contactIntensity??X.contactIntensity,c=s>0&&(r.contactRadius??X.contactRadius)>0,l=i.projectionMatrix.elements;a.uProjScale.value.set(Math.abs(l[0]),Math.abs(l[5])),a.uInvProj.value.copy(i.projectionMatrixInverse),a.uNear.value=i.near,a.uFar.value=i.far,a.uCRadius.value=r.contactRadius??X.contactRadius,a.uCBias.value=r.contactBias??X.contactBias,a.uCSlope.value=r.contactSlope??X.contactSlope,a.uCRangeMul.value=r.contactRangeMul??X.contactRangeMul,a.uCJitter.value=r.contactJitter??X.contactJitter,a.uCPx.value.set(r.contactMinPx??X.contactMinPx,r.contactMaxPx??X.contactMaxPx),a.uCFar.value=r.contactFar??X.contactFar,o.tDiffuse.value=n.texture,o.uInvProj.value.copy(i.projectionMatrixInverse),o.uNear.value=i.near,o.uFar.value=i.far,o.uIntensity.value=r.aoIntensity,o.uPower.value=r.aoPower,o.uMinAO.value=r.aoFloor,o.uLumaProtect.value=r.aoLumaProtect,o.uProtKnee.value=r.aoProtectKnee??X.aoProtectKnee,o.uAoColor.value.setRGB(r.aoColor[0],r.aoColor[1],r.aoColor[2]),o.uFloorTotal.value=r.aoFloorTotal??X.aoFloorTotal,o.uFloorKnee.value=r.aoFloorKnee??X.aoFloorKnee,o.uCOn.value=+!!c,o.uCIntensity.value=s,o.uCPower.value=r.contactPower??X.contactPower,o.uCKnee.value=r.contactKnee??X.contactKnee,o.uCFloor.value=r.contactFloor??X.contactFloor,o.uCProtect.value=r.contactProtect??X.contactProtect,o.uCProtKnee.value=r.contactProtectKnee??X.contactProtectKnee,o.uCFar.value=r.contactFar??X.contactFar,o.uCDenoise.value=r.contactDenoise??X.contactDenoise,o.uCTol.value=r.contactResolveTol??X.contactResolveTol,o.uDebug.value=r.aoDebug??0,c&&this._quad.render(e,this.contactMaterial,this.contactTarget),this._quad.render(e,this.material,this.renderToScreen?null:t)}dispose(){this.contactTarget.dispose(),this.contactMaterial.dispose(),this.material.dispose(),this._quad.dispose()}},Oe=`
${K}

uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform sampler2D tNormal;

uniform mat4  uProj;
uniform mat4  uInvProj;
uniform mat4  uCamWorld;
uniform float uNear;
uniform float uFar;

uniform float uIntensity;
uniform float uWetness;
uniform float uThickness;
uniform float uMaxDist;
uniform float uPuddleScale;
uniform float uPuddleContrast;
uniform float uFresnelBase;
uniform float uUpLo;
uniform float uUpHi;
uniform float uGloss;
uniform vec2  uGTexel;

varying vec2 vUv;

void main() {

  float dRaw = texture2D( tDepth, vUv ).x;
  if ( dRaw >= 0.999999 ) { gl_FragColor = vec4( 0.0 ); return; }

  vec3 P = viewPosFromDepth( vUv, dRaw, uInvProj );
  vec3 N = normalize( texture2D( tNormal, vUv ).xyz * 2.0 - 1.0 );
  vec3 V = normalize( P );

  // World-space orientation decides what is "wet floor / polished slab".
  vec3 wN = normalize( ( uCamWorld * vec4( N, 0.0 ) ).xyz );
  float upMask = smoothstep( uUpLo, uUpHi, wN.y );
  if ( upMask <= 0.001 ) { gl_FragColor = vec4( 0.0 ); return; }

  // Puddles / polish break-up so the sheen is never a uniform mirror slab.
  vec3 wp = ( uCamWorld * vec4( P, 1.0 ) ).xyz;
  float pud = vnoise( wp.xz * uPuddleScale ) * 0.65 + vnoise( wp.xz * uPuddleScale * 2.7 + 11.3 ) * 0.35;
  pud = sat( ( pud - 0.5 ) * uPuddleContrast + 0.55 );

  // Roughness proxy: how much the normal wobbles in a small neighbourhood.
  // Bumpy stone scatters the reflection away; flat slabs keep it.
  vec3 n0 = normalize( texture2D( tNormal, vUv + vec2( uGTexel.x, 0.0 ) * 2.0 ).xyz * 2.0 - 1.0 );
  vec3 n1 = normalize( texture2D( tNormal, vUv - vec2( uGTexel.x, 0.0 ) * 2.0 ).xyz * 2.0 - 1.0 );
  vec3 n2 = normalize( texture2D( tNormal, vUv + vec2( 0.0, uGTexel.y ) * 2.0 ).xyz * 2.0 - 1.0 );
  vec3 n3 = normalize( texture2D( tNormal, vUv - vec2( 0.0, uGTexel.y ) * 2.0 ).xyz * 2.0 - 1.0 );
  float coherence = 0.25 * ( dot( N, n0 ) + dot( N, n1 ) + dot( N, n2 ) + dot( N, n3 ) );
  float smoothness = smoothstep( 0.965, 0.9995, coherence );

  float mask = upMask * pud * smoothness * uWetness;
  if ( mask <= 0.004 ) { gl_FragColor = vec4( 0.0 ); return; }

  vec3 R = normalize( reflect( V, N ) );
  float fres = uFresnelBase + ( 1.0 - uFresnelBase ) * pow( 1.0 - sat( dot( -V, N ) ), 5.0 );

  float jitter = ign( gl_FragCoord.xy );
  float stepLen = uMaxDist / float( SSR_STEPS ) * 0.8;
  float t = stepLen * ( 0.4 + jitter * 0.7 );
  float tPrev = 0.0;
  float tHit = 0.0;
  vec2 hitUV = vec2( 0.0 );
  float hit = 0.0;

  for ( int i = 0; i < SSR_STEPS; i ++ ) {
    vec3 p = P + R * t;
    if ( p.z > -uNear ) break;
    vec4 clip = uProj * vec4( p, 1.0 );
    vec2 uv = clip.xy / clip.w * 0.5 + 0.5;
    if ( uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0 ) break;

    float sd = texture2D( tDepth, uv ).x;
    if ( sd < 0.999999 ) {
      float sceneZ = linearDist( sd, uNear, uFar );
      float delta = -p.z - sceneZ;
      // A hit only counts inside a thin shell in front of the sampled surface.
      // Anything deeper is geometry the ray passed behind — rejecting it is what
      // stops the classic SSR smear trail.
      float thick = uThickness * ( 1.0 + sceneZ * 0.05 );
      if ( delta > 0.0 && delta < thick ) { hit = 1.0; hitUV = uv; tHit = t; break; }
    }
    tPrev = t;
    t += stepLen;
    stepLen *= 1.17;
  }

  if ( hit < 0.5 ) { gl_FragColor = vec4( 0.0 ); return; }

  // Binary refine so the contact point lands on the silhouette, not a step edge.
  float a = tPrev;
  float b = tHit;
  for ( int k = 0; k < 4; k ++ ) {
    float m = ( a + b ) * 0.5;
    vec3 pm = P + R * m;
    vec4 cm = uProj * vec4( pm, 1.0 );
    vec2 um = cm.xy / cm.w * 0.5 + 0.5;
    float sz = linearDist( texture2D( tDepth, um ).x, uNear, uFar );
    if ( -pm.z > sz ) { b = m; hitUV = um; tHit = m; } else { a = m; }
  }

  // Slight gather so the reflection reads as damp stone, not a chrome mirror.
  float blur = min( 0.006, tHit * 0.0009 ) * ( 1.0 - uGloss );
  float ang = jitter * 6.2831853;
  vec2 o1 = vec2( cos( ang ), sin( ang ) ) * blur;
  vec2 o2 = vec2( -o1.y, o1.x ) * 0.8;
  vec3 col = texture2D( tColor, hitUV ).rgb * 0.5
           + texture2D( tColor, clamp( hitUV + o1, vec2( 0.0 ), vec2( 1.0 ) ) ).rgb * 0.25
           + texture2D( tColor, clamp( hitUV - o2, vec2( 0.0 ), vec2( 1.0 ) ) ).rgb * 0.25;

  float edge = smoothstep( 0.0, 0.13, hitUV.x ) * smoothstep( 1.0, 0.87, hitUV.x )
             * smoothstep( 0.0, 0.09, hitUV.y ) * smoothstep( 1.0, 0.91, hitUV.y );
  float distFade = 1.0 - sat( tHit / uMaxDist );
  distFade *= distFade;
  float backFade = sat( 0.9 - R.z * 0.55 );

  float w = sat( mask * fres * edge * distFade * backFade * uIntensity );
  gl_FragColor = vec4( min( col, vec3( 12.0 ) ), w );
}
`,ke=`
${K}
${we}

uniform sampler2D tDiffuse;
uniform sampler2D tRefl;
uniform sampler2D tDepth;
uniform vec2  uReflTexel;
uniform float uNear;
uniform float uFar;
uniform float uDepthSigma;

varying vec2 vUv;

void main() {
  vec4 base = texture2D( tDiffuse, vUv );
  float dRaw = texture2D( tDepth, vUv ).x;
  if ( dRaw >= 0.999999 ) { gl_FragColor = base; return; }

  float centerDist = linearDist( dRaw, uNear, uFar );
  vec4 r = bilateralUpsample( tRefl, tDepth, vUv, uReflTexel, centerDist, uDepthSigma, uNear, uFar );

  // Blend, never add: additive reflections wash the floor into milk.
  gl_FragColor = vec4( mix( base.rgb, r.rgb, sat( r.a ) ), base.a );
}
`,Ae=class extends P{constructor({camera:e,depthTexture:t,normalTexture:n,params:r,steps:i=20}){super(),this.camera=e,this.params=r,this.needsSwap=!0,this._renderer=new J,this.target=new C(2,2,{minFilter:c,magFilter:c,format:s,type:d,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1}),this.target.texture.name=`Nona.ssr`,this.marchMaterial=Y(`Nona.SSRMarch`,Oe,{tColor:{value:null},tDepth:{value:t},tNormal:{value:n},uProj:{value:new T},uInvProj:{value:new T},uCamWorld:{value:new T},uNear:{value:e.near},uFar:{value:e.far},uIntensity:{value:.6},uWetness:{value:.7},uThickness:{value:.55},uMaxDist:{value:26},uPuddleScale:{value:.11},uPuddleContrast:{value:1.9},uFresnelBase:{value:.075},uUpLo:{value:.72},uUpHi:{value:.965},uGloss:{value:.55},uGTexel:{value:new b(1/1024,1/1024)}},{SSR_STEPS:i}),this.compositeMaterial=Y(`Nona.SSRComposite`,ke,{tDiffuse:{value:null},tRefl:{value:this.target.texture},tDepth:{value:t},uReflTexel:{value:new b(1/512,1/512)},uNear:{value:e.near},uFar:{value:e.far},uDepthSigma:{value:5}}),this.scale=.5}setGBuffer(e,t,n,r){this.marchMaterial.uniforms.tDepth.value=e,this.marchMaterial.uniforms.tNormal.value=t,this.compositeMaterial.uniforms.tDepth.value=e,this.marchMaterial.uniforms.uGTexel.value.set(1/Math.max(1,n),1/Math.max(1,r))}setSize(e,t){let n=Math.max(4,Math.round(e*this.scale)),r=Math.max(4,Math.round(t*this.scale));this.target.setSize(n,r),this.compositeMaterial.uniforms.uReflTexel.value.set(1/n,1/r)}render(e,t,n){let r=this.camera,i=this.params,a=this.marchMaterial.uniforms;a.tColor.value=n.texture,a.uProj.value.copy(r.projectionMatrix),a.uInvProj.value.copy(r.projectionMatrixInverse),a.uCamWorld.value.copy(r.matrixWorld),a.uNear.value=r.near,a.uFar.value=r.far,a.uIntensity.value=i.ssrIntensity,a.uWetness.value=i.ssrWetness,a.uThickness.value=i.ssrThickness,a.uMaxDist.value=i.ssrMaxDistance,a.uPuddleScale.value=i.ssrPuddleScale,a.uGloss.value=i.ssrGloss,a.uFresnelBase.value=i.ssrFresnelBase,this.compositeMaterial.uniforms.tDiffuse.value=n.texture,this.compositeMaterial.uniforms.uNear.value=r.near,this.compositeMaterial.uniforms.uFar.value=r.far,this._renderer.render(e,this.marchMaterial,this.target),this._renderer.render(e,this.compositeMaterial,this.renderToScreen?null:t)}dispose(){this.target.dispose(),this.marchMaterial.dispose(),this.compositeMaterial.dispose(),this._renderer.dispose()}},je=`
${K}
uniform sampler2D tHDR;
uniform vec2 uTexel;
varying vec2 vUv;

void main() {
  vec3 c = texture2D( tHDR, vUv ).rgb;
  c += texture2D( tHDR, vUv + vec2( uTexel.x * 1.5, 0.0 ) ).rgb;
  c += texture2D( tHDR, vUv - vec2( uTexel.x * 1.5, 0.0 ) ).rgb;
  c += texture2D( tHDR, vUv + vec2( 0.0, uTexel.y * 1.5 ) ).rgb;
  c += texture2D( tHDR, vUv - vec2( 0.0, uTexel.y * 1.5 ) ).rgb;
  c *= 0.2;

  float l = clamp( luma( c ), 1.0e-4, 64.0 );

  // Centre-weighted metering: the hero and the action drive exposure, not a
  // bright wall in the corner.
  float d = length( vUv - 0.5 ) * 1.41421356;
  float w = mix( 1.0, 0.25, smoothstep( 0.18, 0.98, d ) );

  gl_FragColor = vec4( log2( l ) * w, w, 0.0, 1.0 );
}
`,Me=`
uniform sampler2D tSrc;
uniform vec2 uSrcTexel;
varying vec2 vUv;

void main() {
  vec4 s = vec4( 0.0 );
  for ( int y = 0; y < 4; y ++ ) {
    for ( int x = 0; x < 4; x ++ ) {
      vec2 o = ( vec2( float( x ), float( y ) ) - 1.5 ) * uSrcTexel;
      s += texture2D( tSrc, vUv + o );
    }
  }
  gl_FragColor = s * 0.0625;
}
`,Ne=`
uniform sampler2D tLum;
uniform sampler2D tPrev;
uniform float uDt;
uniform float uUpRate;
uniform float uDownRate;
uniform float uSeed;
varying vec2 vUv;

void main() {
  vec2 s = texture2D( tLum, vec2( 0.5 ) ).rg;
  float cur = s.r / max( s.g, 1.0e-5 );
  float prev = texture2D( tPrev, vec2( 0.5 ) ).r;

  float rate = cur > prev ? uUpRate : uDownRate;
  float k = clamp( 1.0 - exp( -max( uDt, 0.0 ) * rate ), 0.0, 1.0 );
  float v = mix( prev, cur, k );
  v = mix( v, cur, clamp( uSeed, 0.0, 1.0 ) );

  gl_FragColor = vec4( clamp( v, -14.0, 8.0 ), 0.0, 0.0, 1.0 );
}
`,Pe=`
${K}
uniform sampler2D tDiffuse;
uniform sampler2D tAdapt;
uniform float uKey;
uniform float uMinGain;
uniform float uMaxGain;
uniform float uStrength;
uniform float uBias;
varying vec2 vUv;

void main() {
  float logL = texture2D( tAdapt, vec2( 0.5 ) ).r;
  float avg = exp2( logL );
  // uBias is the scenario's authored exposure, applied downstream by the tone
  // mapper — fold it in here so auto-exposure corrects around the art direction
  // instead of fighting it.
  float gain = uKey / max( avg * uBias, 1.0e-4 );
  gain = clamp( gain, uMinGain, uMaxGain );
  gain = mix( 1.0, gain, uStrength );
  vec4 base = texture2D( tDiffuse, vUv );
  gl_FragColor = vec4( base.rgb * gain, base.a );
}
`;function Fe(e){let t=new C(e,e,{minFilter:c,magFilter:c,format:s,type:d,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1});return t.texture.name=`Nona.lum${e}`,t}var Ie=class extends P{constructor(e){super(),this.params=e,this.needsSwap=!1,this.enabled=!0,this._q=new J,this.rt64=Fe(64),this.rt16=Fe(16),this.rt4=Fe(4),this.rt1=Fe(1),this.adapt=[Fe(1),Fe(1)],this._cur=0,this._seeded=!1,this.lumMaterial=Y(`Nona.Lum`,je,{tHDR:{value:null},uTexel:{value:new b(1/1920,1/1080)}}),this.downMaterial=Y(`Nona.LumDown`,Me,{tSrc:{value:null},uSrcTexel:{value:new b(1/64,1/64)}}),this.adaptMaterial=Y(`Nona.LumAdapt`,Ne,{tLum:{value:this.rt1.texture},tPrev:{value:null},uDt:{value:1/60},uUpRate:{value:1.6},uDownRate:{value:.9},uSeed:{value:1}})}get adaptTexture(){return this.adapt[this._cur].texture}reset(){this._seeded=!1}setSize(e,t){this.lumMaterial.uniforms.uTexel.value.set(1/Math.max(1,e),1/Math.max(1,t))}render(e,t,n,r){let i=this.params,a=this._q;this.lumMaterial.uniforms.tHDR.value=n.texture,a.render(e,this.lumMaterial,this.rt64);let o=this.downMaterial.uniforms;o.tSrc.value=this.rt64.texture,o.uSrcTexel.value.set(1/64,1/64),a.render(e,this.downMaterial,this.rt16),o.tSrc.value=this.rt16.texture,o.uSrcTexel.value.set(1/16,1/16),a.render(e,this.downMaterial,this.rt4),o.tSrc.value=this.rt4.texture,o.uSrcTexel.value.set(1/4,1/4),a.render(e,this.downMaterial,this.rt1);let s=this.adapt[this._cur],c=this.adapt[1-this._cur],l=this.adaptMaterial.uniforms;l.tLum.value=this.rt1.texture,l.tPrev.value=s.texture,l.uDt.value=Number.isFinite(r)?Math.min(Math.max(r,0),.25):1/60,l.uUpRate.value=i.exposureUpRate,l.uDownRate.value=i.exposureDownRate,l.uSeed.value=+!this._seeded,a.render(e,this.adaptMaterial,c),this._cur=1-this._cur,this._seeded=!0}dispose(){this.rt64.dispose(),this.rt16.dispose(),this.rt4.dispose(),this.rt1.dispose(),this.adapt[0].dispose(),this.adapt[1].dispose(),this.lumMaterial.dispose(),this.downMaterial.dispose(),this.adaptMaterial.dispose(),this._q.dispose()}},Le=class extends q{constructor(e,t,n){super(Pe,{tDiffuse:{value:null},tAdapt:{value:null},uKey:{value:.16},uMinGain:{value:.55},uMaxGain:{value:1.9},uStrength:{value:.55},uBias:{value:1}},{},`Nona.ExposureApply`),this.auto=e,this.params=t,this.renderer=n,this.needsSwap=!0}beforeRender(){let e=this.params;this.uniforms.tAdapt.value=this.auto.adaptTexture,this.uniforms.uKey.value=e.exposureKey,this.uniforms.uMinGain.value=e.exposureMinGain,this.uniforms.uMaxGain.value=e.exposureMaxGain,this.uniforms.uStrength.value=e.autoExposure,this.uniforms.uBias.value=this.renderer.toneMappingExposure||1}},Re=`
${K}

uniform sampler2D tColor;
uniform sampler2D tDepth;

uniform vec2  uLightUV;
uniform vec3  uLightColor;
uniform float uDensity;
uniform float uWeight;
uniform float uDecay;
uniform float uThreshold;
uniform float uSkyWeight;
uniform float uSourceGain;
uniform float uOnScreen;
uniform float uFalloff;
uniform float uNearGate;
uniform float uNear;
uniform float uFar;
uniform float uAspect;
uniform float uMaxAdd;
uniform float uSrcRadius;
uniform float uOcclude;

varying vec2 vUv;

void main() {

  if ( uOnScreen <= 0.001 || uWeight <= 0.0 ) { gl_FragColor = vec4( 0.0 ); return; }

  vec2 delta = ( vUv - uLightUV ) * ( uDensity / float( VOL_SAMPLES ) );

  // Dithered start offset kills the concentric banding of a fixed step march.
  // It is spatial only (no frame term) so stepped frames never shimmer.
  float jitter = ign( gl_FragCoord.xy );
  vec2 uv = vUv - delta * jitter;

  float illum = 1.0;
  vec3 acc = vec3( 0.0 );

  for ( int i = 0; i < VOL_SAMPLES; i ++ ) {
    uv -= delta;
    vec2 cuv = clamp( uv, vec2( 0.0 ), vec2( 1.0 ) );

    float d = texture2D( tDepth, cuv ).x;
    vec3 c = texture2D( tColor, cuv ).rgb;

    // A sample only emits if it is open sky or a genuinely bright emitter
    // (torch flame, hellfire, spell core) — never mid-tone geometry.
    float lc = luma( c );
    float sky = step( 0.999999, d ) * uSkyWeight;
    float bright = smoothstep( uThreshold, uThreshold * 3.2, lc );

    /* A radial march smears EVERY bright pixel it crosses along the line back
       to the source. In a torchlit crypt with a dozen practicals on screen that
       produced a dozen straight streaks converging on one point — pure lens
       artefact, and an instant post-processing fail. Point emitters therefore
       only contribute inside a small window around the source the pipeline
       actually chose; open sky (a directional shaft) still emits everywhere. */
    float rs = length( ( cuv - uLightUV ) * vec2( uAspect, 1.0 ) );
    float srcWin = 1.0 - smoothstep( uSrcRadius * 0.55, uSrcRadius, rs );
    float src = max( sky, bright * uSourceGain * srcWin );

    // Take the hue from what is actually glowing so hellfire scatters orange
    // and a moonlit window scatters blue, with the light colour as the anchor.
    vec3 chroma = clamp( c / max( lc, 1.0e-4 ), vec3( 0.0 ), vec3( 2.5 ) );
    acc += mix( uLightColor, chroma, 0.6 ) * src * illum;

    /* Occlusion. A screen-space radial march has no idea that a wall stands
       between the pixel and the sky: with illum decaying at a constant rate,
       every fragment in the frame accumulated the sky samples that happen to lie
       along its line back to the source, and the result was a flat veil over the
       whole image rather than shafts. Measured on boss: mean 0.057 -> 0.283 with
       0.1 % of the frame left at true black, i.e. the milky-blacks instant fail.
       Attenuating hard whenever the march crosses opaque mid-tone geometry is what
       makes a shaft stop at a wall — and what keeps the shadows black. */
    float occ = 1.0 - clamp( max( sky, bright ), 0.0, 1.0 );
    illum *= mix( uDecay, uDecay * uOcclude, occ );
  }

  acc *= uWeight / float( VOL_SAMPLES );

  // Shafts live in the air: geometry right in front of the camera keeps its
  // contrast instead of being washed by inscatter.
  float dist = linearDist( texture2D( tDepth, vUv ).x, uNear, uFar );
  acc *= mix( uNearGate, 1.0, smoothstep( 1.0, 14.0, dist ) );

  // Radial falloff from the source so the glow is a shaft, not a screen wash.
  float r = length( ( vUv - uLightUV ) * vec2( uAspect, 1.0 ) );
  acc *= exp( -r * uFalloff );
  acc *= uOnScreen;

  gl_FragColor = vec4( min( acc, vec3( uMaxAdd ) ), 1.0 );
}
`,ze=`
${K}
${we}

uniform sampler2D tDiffuse;
uniform sampler2D tVol;
uniform sampler2D tDepth;
uniform vec2  uVolTexel;
uniform float uNear;
uniform float uFar;
uniform float uMaxAdd;

varying vec2 vUv;

void main() {
  vec4 base = texture2D( tDiffuse, vUv );

  float dRaw = texture2D( tDepth, vUv ).x;
  float centerDist = linearDist( dRaw, uNear, uFar );
  vec3 shaft = bilateralUpsample( tVol, tDepth, vUv, uVolTexel, centerDist, 1.5, uNear, uFar ).rgb;

  gl_FragColor = vec4( base.rgb + min( shaft, vec3( uMaxAdd ) ), base.a );
}
`,Be=class extends P{constructor({camera:e,depthTexture:t,params:n,samples:r=28}){super(),this.camera=e,this.params=n,this.needsSwap=!0,this.scale=.5,this._q=new J,this.target=new C(2,2,{minFilter:c,magFilter:c,format:s,type:d,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1}),this.target.texture.name=`Nona.godrays`,this.rayMaterial=Y(`Nona.Godrays`,Re,{tColor:{value:null},tDepth:{value:t},uLightUV:{value:new b(.5,.72)},uLightColor:{value:new E(1,.72,.42)},uDensity:{value:.82},uWeight:{value:.42},uDecay:{value:.965},uThreshold:{value:1.05},uSkyWeight:{value:.85},uSourceGain:{value:1},uOnScreen:{value:1},uFalloff:{value:1.35},uNearGate:{value:.45},uNear:{value:e.near},uFar:{value:e.far},uAspect:{value:1.777},uMaxAdd:{value:1.6},uSrcRadius:{value:.12},uOcclude:{value:.55}},{VOL_SAMPLES:r}),this.compositeMaterial=Y(`Nona.GodraysComposite`,ze,{tDiffuse:{value:null},tVol:{value:this.target.texture},tDepth:{value:t},uVolTexel:{value:new b(1/512,1/512)},uNear:{value:e.near},uFar:{value:e.far},uMaxAdd:{value:1.6}})}setDepthTexture(e){this.rayMaterial.uniforms.tDepth.value=e,this.compositeMaterial.uniforms.tDepth.value=e}setSource(e,t,n){this.rayMaterial.uniforms.uLightUV.value.copy(e),this.rayMaterial.uniforms.uLightColor.value.copy(t),this.rayMaterial.uniforms.uOnScreen.value=n}setSize(e,t){let n=Math.max(4,Math.round(e*this.scale)),r=Math.max(4,Math.round(t*this.scale));this.target.setSize(n,r),this.compositeMaterial.uniforms.uVolTexel.value.set(1/n,1/r),this.rayMaterial.uniforms.uAspect.value=e/Math.max(1,t)}render(e,t,n){let r=this.params,i=this.rayMaterial.uniforms;i.tColor.value=n.texture,i.uDensity.value=r.volDensity,i.uWeight.value=r.volWeight,i.uDecay.value=r.volDecay,i.uThreshold.value=r.volThreshold,i.uSkyWeight.value=r.volSkyWeight,i.uSourceGain.value=r.volSourceGain,i.uFalloff.value=r.volFalloff,i.uNearGate.value=r.volNearGate,i.uMaxAdd.value=r.volMaxAdd,i.uSrcRadius.value=r.volSourceRadius??.12,i.uOcclude.value=r.volOcclude??.55,i.uNear.value=this.camera.near,i.uFar.value=this.camera.far;let a=this.compositeMaterial.uniforms;a.tDiffuse.value=n.texture,a.uNear.value=this.camera.near,a.uFar.value=this.camera.far,a.uMaxAdd.value=r.volMaxAdd,this._q.render(e,this.rayMaterial,this.target),this._q.render(e,this.compositeMaterial,this.renderToScreen?null:t)}dispose(){this.target.dispose(),this.rayMaterial.dispose(),this.compositeMaterial.dispose(),this._q.dispose()}},Ve=`
${K}

uniform sampler2D tDiffuse;
uniform sampler2D tDepth;
uniform vec2  uTexel;
uniform float uNear;
uniform float uFar;
uniform float uFocus;
uniform vec3  uFarBand;    // start, end, strength   (view distance, metres)
uniform vec3  uNearBand;   // start, end, strength   (metres in FRONT of focus)
uniform float uMaxRadius;  // pixels

varying vec2 vUv;

float cocAt( float dist ) {
  float c = smoothstep( uFarBand.x, uFarBand.y, dist ) * uFarBand.z;
  c += smoothstep( uNearBand.x, uNearBand.y, uFocus - dist ) * uNearBand.z;
  return clamp( c, 0.0, 1.0 );
}

void main() {
  vec4 base = texture2D( tDiffuse, vUv );
  float dist = linearDist( texture2D( tDepth, vUv ).x, uNear, uFar );
  float coc = cocAt( dist );
  float r = coc * uMaxRadius;

  // Below ~0.4 px there is nothing to gather: leave the pixel alone. In
  // gameplay framings this is most of the frame, so the pass costs almost
  // nothing and — crucially — removes nothing.
  if ( r < 0.4 ) { gl_FragColor = base; return; }

  float rot = ign( gl_FragCoord.xy ) * 6.2831853;
  vec3 acc = base.rgb;
  float wsum = 1.0;

  const float GA = 2.3999632;   // golden angle
  for ( int i = 1; i <= DOF_TAPS; i ++ ) {
    float fi = float( i );
    float a = rot + fi * GA;
    // sqrt distribution => uniform area coverage over the disc
    float rr = r * sqrt( fi / float( DOF_TAPS ) );
    vec2 uv = vUv + vec2( cos( a ), sin( a ) ) * rr * uTexel;
    float sd = linearDist( texture2D( tDepth, uv ).x, uNear, uFar );
    float sc = cocAt( sd );
    // A tap may only contribute if it is at least as out of focus as we are —
    // this is what stops a crisp foreground smearing across the background.
    float w = clamp( sc / max( coc, 1e-3 ), 0.0, 1.0 );
    w *= w;
    acc += texture2D( tDiffuse, uv ).rgb * w;
    wsum += w;
  }

  gl_FragColor = vec4( acc / wsum, base.a );
}
`,He=class extends q{constructor(e,t,n,r,i=22){super(Ve,{tDiffuse:{value:null},tDepth:{value:n},uTexel:{value:new b(1/1280,1/720)},uNear:{value:t.near},uFar:{value:t.far},uFocus:{value:20},uFarBand:{value:new k(48,140,.55)},uNearBand:{value:new k(1e6,1e6+1,0)},uMaxRadius:{value:2}},{DOF_TAPS:Math.max(6,i|0)},`Nona.DOF`),this.camera=t,this.params=r,this.focusDistance=20,this.needsSwap=!0}setDepthTexture(e){this.uniforms.tDepth.value=e}setFocus(e){this.focusDistance=e}beforeRender(){let e=this.params,t=Math.max(.5,this.focusDistance),n=this.uniforms;n.uNear.value=this.camera.near,n.uFar.value=this.camera.far,n.uFocus.value=t;let r=e.dofFarStart??1.8,i=e.dofFarEnd??4.6;n.uFarBand.value.set(t*r,t*Math.max(i,r+.05),e.dofFarStrength??.55);let a=e.dofNearStrength??0;if(a>.001){let r=t*(e.dofNearStart??.1),i=t*Math.max(e.dofNearEnd??.45,(e.dofNearStart??.1)+.02);n.uNearBand.value.set(r,i,a)}else n.uNearBand.value.set(1e6,1e6+1,0);let o=Math.max(0,Math.min(3,e.dofStrength??1));n.uMaxRadius.value=Math.max(0,(e.dofMaxRadius??2)*o)}},Ue=`
${K}

uniform sampler2D tDiffuse;
uniform sampler2D tDepth;
uniform mat4  uInvViewProj;
uniform mat4  uPrevViewProj;
uniform float uIntensity;
uniform float uTicks;
uniform float uMaxRadius;
uniform float uNear;
uniform float uFar;

varying vec2 vUv;

void main() {
  vec4 base = texture2D( tDiffuse, vUv );
  if ( uIntensity <= 0.0 ) { gl_FragColor = base; return; }

  float d = texture2D( tDepth, vUv ).x;

  // Reproject this pixel through last frame's camera to get its screen velocity.
  vec4 clip = vec4( vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0 );
  vec4 world = uInvViewProj * clip;
  world /= ( abs( world.w ) < 1.0e-8 ? 1.0e-8 : world.w );

  vec4 prevClip = uPrevViewProj * world;
  if ( prevClip.w <= 0.0 ) { gl_FragColor = base; return; }
  vec2 prevUv = ( prevClip.xy / prevClip.w ) * 0.5 + 0.5;

  vec2 vel = ( vUv - prevUv ) * ( uIntensity / uTicks );
  float len = length( vel );
  if ( len < 0.0006 ) { gl_FragColor = base; return; }
  if ( len > uMaxRadius ) vel *= uMaxRadius / len;

  // Symmetric shutter sweep, dithered start so 7 taps read as a smear and not
  // as ghost copies.
  float jitter = ign( gl_FragCoord.xy ) - 0.5;
  vec3 acc = base.rgb;
  float wsum = 1.0;
  for ( int i = 1; i < MB_TAPS; i ++ ) {
    float f = ( float( i ) + jitter ) / float( MB_TAPS - 1 ) - 0.5;
    vec2 uv = clamp( vUv + vel * f, vec2( 0.0 ), vec2( 1.0 ) );
    float w = 1.0 - abs( f ) * 0.9;
    acc += texture2D( tDiffuse, uv ).rgb * w;
    wsum += w;
  }

  gl_FragColor = vec4( acc / wsum, base.a );
}
`,We=class extends q{constructor({camera:e,depthTexture:t,params:n,taps:r=7}){super(Ue,{tDiffuse:{value:null},tDepth:{value:t},uInvViewProj:{value:new T},uPrevViewProj:{value:new T},uIntensity:{value:.5},uTicks:{value:1},uMaxRadius:{value:.012},uNear:{value:e.near},uFar:{value:e.far}},{MB_TAPS:r},`Nona.MotionBlur`),this.camera=e,this.params=n,this.needsSwap=!0,this._viewProj=new T,this._prevViewProj=new T,this._invViewProj=new T,this._skip=2,this._primed=!1,this._lastTick=-1,this._ticks=1}setDepthTexture(e){this.uniforms.tDepth.value=e}reset(){this._skip=2,this._primed=!1}updateMatrices(e){Number.isFinite(e)&&(this._ticks=this._lastTick>=0?Math.max(1,e-this._lastTick):1,this._lastTick=e);let t=this.camera;t.updateMatrixWorld(),this._primed&&this._prevViewProj.copy(this._viewProj),this._viewProj.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._invViewProj.copy(this._viewProj).invert(),this._primed||=(this._prevViewProj.copy(this._viewProj),!0),this._skip>0&&(this._skip--,this._prevViewProj.copy(this._viewProj))}beforeRender(){let e=this.params;this.uniforms.uInvViewProj.value.copy(this._invViewProj),this.uniforms.uPrevViewProj.value.copy(this._prevViewProj),this.uniforms.uIntensity.value=e.motionBlur,this.uniforms.uTicks.value=this._ticks,this.uniforms.uMaxRadius.value=e.motionBlurMax,this.uniforms.uNear.value=this.camera.near,this.uniforms.uFar.value=this.camera.far}},Ge={crypt:{wb:[.915,.982,1.112],slope:[1.02,.995,.975],offset:[-.005,-.004,-.001],power:[1.02,1.02,1],contrast:1.19,pivot:.165,tame:.62,tameIn:[.004,.03],tameOut:[.2,.78],shadowTint:[.765,.88,1.235],shadowAmt:.8,midTint:[.9,.972,1.108],midAmt:.52,highTint:[1.19,1.005,.71],highAmt:.64,sat:.66,satHi:.46,satLo:.98,toe:[0,.003,.014],shoulder:[.09,.13,.2],post:{blackPoint:.014,whitePoint:.9,blackSoft:.3,contrast:1.3,pivot:.42,shadowLift:2.3,shadowKnee:.07,shadowChroma:.76,toeKnee:.1,toeGamma:.85,saturation:.54,highlightDesat:.7,tintAmount:.26,shoulder:.64,shadowTint:[.9,.965,1.1],highlightTint:[1.08,1,.91]}},hell:{wb:[.925,.972,1.108],slope:[1.02,.978,.968],offset:[-.003,-.005,-.004],power:[1,1.02,1.02],contrast:1.28,pivot:.15,tame:.78,tameIn:[.005,.034],tameOut:[.3,.9],shadowTint:[.86,.82,1.16],shadowAmt:.72,midTint:[.93,.955,1.075],midAmt:.52,highTint:[1.22,.945,.6],highAmt:.7,sat:.62,satHi:.4,satLo:.92,toe:[.01,.002,.006],shoulder:[.07,.12,.2],post:{blackPoint:.085,whitePoint:.7,blackSoft:.24,contrast:1.34,pivot:.42,shadowLift:1.55,shadowKnee:.055,shadowChroma:.78,toeKnee:.14,toeGamma:.78,saturation:.48,highlightDesat:.34,tintAmount:.24,shoulder:.64,shadowTint:[.92,.95,1.1],highlightTint:[1.1,.99,.87]}},moor:{wb:[.985,.998,1.022],slope:[1,1,1.01],offset:[-.009,-.008,-.005],power:[1.04,1.01,1],contrast:1.3,pivot:.14,tame:.24,tameIn:[.006,.04],tameOut:[.26,.85],shadowTint:[.915,.965,1.095],shadowAmt:.58,midTint:[.98,1,1.025],midAmt:.34,highTint:[1.04,1.02,1],highAmt:.3,sat:.7,satHi:.52,satLo:.72,toe:[0,0,.004],shoulder:[.05,.055,.07],post:{blackPoint:.138,whitePoint:.56,blackSoft:.1,contrast:1.4,pivot:.4,shadowLift:1,shadowKnee:.07,shadowChroma:.82,toeKnee:.16,toeGamma:.7,saturation:.56,highlightDesat:.58,tintAmount:.18,shoulder:.78,shadowTint:[.94,.975,1.07],highlightTint:[1.02,1.01,.99]}},town:{wb:[.955,.99,1.095],slope:[1.02,1,.985],offset:[-.004,-.004,-.002],power:[1,1,1],contrast:1.17,pivot:.175,tame:.54,tameIn:[.005,.032],tameOut:[.22,.8],shadowTint:[.858,.945,1.15],shadowAmt:.72,midTint:[.932,1.018,1.046],midAmt:.5,highTint:[1.2,1.02,.7],highAmt:.62,sat:.78,satHi:.55,satLo:.92,toe:[.003,.003,.01],shoulder:[.09,.12,.19],post:{blackPoint:.028,whitePoint:.72,blackSoft:.26,contrast:1.38,pivot:.44,shadowLift:1.85,shadowKnee:.058,shadowChroma:.76,toeKnee:.11,toeGamma:.84,saturation:.6,highlightDesat:.42,tintAmount:.24,shoulder:.74,shadowTint:[.92,.96,1.11],highlightTint:[1.08,1.01,.91]}},night:{wb:[.945,.985,1.085],slope:[.985,.995,1.025],offset:[-.005,-.005,-.002],power:[1.04,1.02,1],contrast:1.24,pivot:.16,tame:.18,tameIn:[.005,.03],tameOut:[.2,.8],shadowTint:[.8,.9,1.21],shadowAmt:.7,midTint:[.955,.99,1.055],midAmt:.34,highTint:[1.02,1.01,1.015],highAmt:.34,sat:.6,satHi:.46,satLo:.8,toe:[0,.002,.008],shoulder:[.1,.1,.09],post:{blackPoint:.075,whitePoint:.67,blackSoft:.13,contrast:1.65,pivot:.38,shadowLift:1.9,shadowKnee:.065,shadowChroma:.7,toeKnee:.15,toeGamma:.72,slate:[.8919,1.0087,1.2317],saturation:.68,highlightDesat:.52,tintAmount:.26,shoulder:.74,shadowTint:[.9,.955,1.14],highlightTint:[1,1,1.03]}}},Z=[.2126,.7152,.0722];function Ke(e){return e<=.04045?e/12.92:((e+.055)/1.055)**2.4}function qe(e){return e<=0?0:e<=.0031308?e*12.92:1.055*e**(1/2.4)-.055}function Q(e,t,n){let r=Math.min(1,Math.max(0,(n-e)/(t-e||1e-6)));return r*r*(3-2*r)}var Je=.35,Ye=.03,Xe=.03;function Ze(e,t,n,r){let i=Math.max(0,e)/t;return t*i**+(1+(n-1)*Q(0,r,i))}function Qe(e,t=32){let n=Ge[e]??Ge.crypt,r=Math.max(2,t|0),a=new Uint8Array(r*r*r*4),o=1/(r-1),l=[0,0,0],u=n.tame??0,d=n.tameIn??[.005,.032],f=n.tameOut??[.22,.8],p=0;for(let e=0;e<r;e++)for(let t=0;t<r;t++)for(let i=0;i<r;i++){l[0]=Ke(i*o),l[1]=Ke(t*o),l[2]=Ke(e*o);for(let e=0;e<3;e++)l[e]*=n.wb[e];for(let e=0;e<3;e++){let t=n.offset[e],r=Math.max(0,l[e]*n.slope[e]+Math.max(0,t)),i=Math.max(0,-t),a=Je*r+.65*Math.max(r-i,0);l[e]=a**+n.power[e]}for(let e=0;e<3;e++)l[e]=Ze(l[e],n.pivot,n.contrast,Ye);let r=l[0]*Z[0]+l[1]*Z[1]+l[2]*Z[2];if(u>0){let e=Q(d[0],d[1],r)*(1-Q(f[0],f[1],r));if(e>.001){let t=l[0]+l[2],n=t>1e-5?(l[0]-l[2])/t:0;if(n>.04){let t=u*e*Q(.04,.42,n);l[0]+=(r-l[0])*t,l[1]+=(r-l[1])*t*.45,l[2]-=(r-l[2])*t*.55;for(let e=0;e<3;e++)l[e]<0&&(l[e]=0);r=l[0]*Z[0]+l[1]*Z[1]+l[2]*Z[2]}}}let s=1-Q(0,.16,r),c=Q(.16,.9,r),m=1-Math.abs(Q(0,.36,r)*2-1);for(let e=0;e<3;e++)l[e]*=1+(n.shadowTint[e]-1)*n.shadowAmt*s,l[e]*=1+(n.midTint[e]-1)*n.midAmt*m,l[e]*=1+(n.highTint[e]-1)*n.highAmt*c;r=l[0]*Z[0]+l[1]*Z[1]+l[2]*Z[2];let h=Q(.18,1.1,r),g=1-Q(0,.05,r),_=n.sat*(1+(n.satHi-1)*h)*(1+(n.satLo-1)*g);for(let e=0;e<3;e++)l[e]=r+(l[e]-r)*_;for(let e=0;e<3;e++){let t=qe(Math.max(0,l[e])),r=1-t;t+=n.toe[e]*r*r*r*r*Q(0,Xe,t);let i=n.shoulder[e];t=t*(1+i)/(1+i*t),l[e]=Math.min(1,Math.max(0,t))}a[p++]=Math.round(l[0]*255),a[p++]=Math.round(l[1]*255),a[p++]=Math.round(l[2]*255),a[p++]=255}let m=new h(a,r,r,r);return m.format=s,m.type=i,m.minFilter=c,m.magFilter=c,m.wrapS=x,m.wrapT=x,m.wrapR=x,m.colorSpace=``,m.unpackAlignment=1,m.generateMipmaps=!1,m.name=`Nona.LUT.${e}`,m.needsUpdate=!0,m}var $e=`
${K}
${xe}

uniform sampler2D tDiffuse;
varying vec2 vUv;

void main() {
  vec4 base = texture2D( tDiffuse, vUv );
  gl_FragColor = vec4( nonaGrade( base.rgb ), base.a );
}
`,et=[.9216,1.0074,1.1574];function tt(){return{uLut:{value:null},uLutSize:{value:32},uLutStrength:{value:1},uBlackPoint:{value:.01},uWhitePoint:{value:.8},uBlackSoft:{value:.34},uBlackKnee:{value:.45},uContrast:{value:1.15},uPivot:{value:.42},uContrastToe:{value:.1},uShadowLift:{value:1.9},uShadowKnee:{value:.055},uShadowChroma:{value:.72},uSlate:{value:new E(et[0],et[1],et[2])},uToeKnee:{value:.09},uToeGamma:{value:.85},uSaturation:{value:.56},uHighlightDesat:{value:.4},uShadowTint:{value:new E(.88,.955,1.13)},uHighlightTint:{value:new E(1.09,1,.9)},uTintAmount:{value:.28},uShoulder:{value:.72}}}function nt(e,t,n){let r=Ge[t.grade]?t.grade:`crypt`,i=n.get(r);i||(i=Qe(r,32),n.set(r,i)),e.uLut.value=i,e.uLutSize.value=32,e.uLutStrength.value=t.gradeStrength,e.uBlackPoint.value=t.blackPoint,e.uWhitePoint.value=t.whitePoint,e.uBlackSoft.value=t.blackSoft??.34,e.uBlackKnee.value=t.blackKnee??.45,e.uContrast.value=t.gradeContrast,e.uPivot.value=t.gradePivot,e.uContrastToe.value=t.contrastToe??.1,e.uShadowLift.value=t.shadowLift??1.9,e.uShadowKnee.value=t.shadowKnee??.055,e.uShadowChroma.value=t.shadowChroma??.72,e.uToeKnee.value=t.toeKnee??.09,e.uToeGamma.value=t.toeGamma??1,e.uSaturation.value=t.saturation,e.uHighlightDesat.value=t.highlightDesat,e.uTintAmount.value=t.tintAmount,e.uShoulder.value=t.gradeShoulder??.72;let a=t.slate??et;e.uSlate.value.setRGB(a[0],a[1],a[2]);let o=t.shadowTint,s=t.highlightTint;e.uShadowTint.value.setRGB(o[0],o[1],o[2]),e.uHighlightTint.value.setRGB(s[0],s[1],s[2])}var rt=class extends q{constructor(e,t){super($e,{tDiffuse:{value:null},...tt()},{},`Nona.Grade`),this.params=e,this.lutCache=t,this.needsSwap=!0}beforeRender(){nt(this.uniforms,this.params,this.lutCache)}},it=.12,at=[.035,.3],ot=.05,st=[.045,.18],ct=1,lt=.04,ut=.009,dt=.6,ft=`
${K}
${Se}

uniform sampler2D tDiffuse;
uniform vec2 uTexel;
uniform float uGrainChromaFloor;
uniform float uGrainChromaKnee0;
uniform float uGrainChromaKnee1;
uniform float uGrainChromaEdgeFloor;
uniform float uGrainChromaEdge0;
uniform float uGrainChromaEdge1;
uniform float uDespeckle;
uniform float uDespeckleFlat;
uniform float uDespeckleEdge;
uniform float uDespeckleColorK;
varying vec2 vUv;

/*
 * The luma-neutral colour part of a pixel, and the same thing with brightness
 * divided out. luma() of either is exactly 0, which is what makes any correction
 * built out of them provably value-preserving: the pass can change what colour a
 * pixel is and cannot change how bright it is.
 *
 * The floor matters. Chromaticity is the only sane space for the TARGET colour —
 * a dark pixel inside a mortar joint must be pulled toward its neighbourhood's
 * hue at ITS OWN brightness, never toward the absolute chroma of the lit stone
 * beside it. Correcting toward absolute neighbourhood chroma was measured doing
 * exactly that: saturated red and yellow single pixels appeared along the joints
 * where the frame had had dark blue ones, which is trading one speck for a worse
 * one.
 */
#define CHROMA_L_FLOOR 0.06
// Luma-similarity falloff of the bilateral reference, in inverse display units:
// a neighbour 1/12 of the range away from the centre counts e^-1 as much.
#define DESPECKLE_SIGMA 12.0
vec3 chromaOf( vec3 c ) { return c - vec3( luma( c ) ); }
vec3 chromaticity( vec3 c ) { return chromaOf( c ) / max( luma( c ), CHROMA_L_FLOOR ); }

void main() {
  vec4 base = texture2D( tDiffuse, vUv );

  // --- one 3x3 neighbourhood, used for BOTH the gradient and the chroma mean ---
  vec3 t0 = texture2D( tDiffuse, vUv + vec2( -1.0, -1.0 ) * uTexel ).rgb;
  vec3 t1 = texture2D( tDiffuse, vUv + vec2(  0.0, -1.0 ) * uTexel ).rgb;
  vec3 t2 = texture2D( tDiffuse, vUv + vec2(  1.0, -1.0 ) * uTexel ).rgb;
  vec3 t3 = texture2D( tDiffuse, vUv + vec2( -1.0,  0.0 ) * uTexel ).rgb;
  vec3 t4 = texture2D( tDiffuse, vUv + vec2(  1.0,  0.0 ) * uTexel ).rgb;
  vec3 t5 = texture2D( tDiffuse, vUv + vec2( -1.0,  1.0 ) * uTexel ).rgb;
  vec3 t6 = texture2D( tDiffuse, vUv + vec2(  0.0,  1.0 ) * uTexel ).rgb;
  vec3 t7 = texture2D( tDiffuse, vUv + vec2(  1.0,  1.0 ) * uTexel ).rgb;

  // --- 3x3 luma gradient of the image BEFORE grain (see GRAIN_CHROMA_EDGE_*) ---
  float gx = ( luma( t2 ) + 2.0 * luma( t4 ) + luma( t7 ) )
           - ( luma( t0 ) + 2.0 * luma( t3 ) + luma( t5 ) );
  float gy = ( luma( t5 ) + 2.0 * luma( t6 ) + luma( t7 ) )
           - ( luma( t0 ) + 2.0 * luma( t1 ) + luma( t2 ) );
  // 0.25 normalises a clean step edge to its own height in display units.
  float grad = length( vec2( gx, gy ) ) * 0.25;
  float edgeT = smoothstep( uGrainChromaEdge0, uGrainChromaEdge1, grad );

  // --- chroma despeckle, luma-preserving by construction (see DESPECKLE_*) ---
  vec3 rgb = base.rgb;
  if ( uDespeckle > 0.0 ) {
    /*
     * The reference colour: a JOINT BILATERAL mean of the neighbourhood's
     * chromaticity — spatial tent weight times a luma-similarity weight.
     *
     * Every term here exists because a simpler version was measured failing:
     *
     *  - the centre is INCLUDED (tent weight 4). A centre-excluded mean makes the
     *    reference the surround, which INVERTS any 2-pixel-period pattern instead
     *    of smoothing it, and alternating specks along a joint are exactly that:
     *    driving the allowance to zero pushed the >22/255 outlier count UP from
     *    0.686 % to 1.218 % of the frame.
     *  - the support is 4x4, not 3x3. On the ungrained, unfiltered graded frame the
     *    >22/255 chroma outliers survive a 3x3 low-pass almost untouched (10.57 %
     *    -> 10.27 %), so they arrive in 2–3 px clumps. Four bilinear taps at ±1.5
     *    texels are four hardware 2x2 averages, i.e. 4x4 reach for four fetches.
     *  - the luma-similarity weight is what stops the filter creating new specks.
     *    Without it, a dark pixel in a joint takes its colour from the lit stone
     *    beside it, and the joints came back peppered with saturated RED and YELLOW
     *    single pixels where they had had dark blue ones. With it, a dark pixel is
     *    referenced only against other dark pixels, a flame edge only against the
     *    flame, and a stone face only against stone.
     */
    vec3 w0 = texture2D( tDiffuse, vUv + vec2( -1.5, -1.5 ) * uTexel ).rgb;
    vec3 w1 = texture2D( tDiffuse, vUv + vec2(  1.5, -1.5 ) * uTexel ).rgb;
    vec3 w2 = texture2D( tDiffuse, vUv + vec2( -1.5,  1.5 ) * uTexel ).rgb;
    vec3 w3 = texture2D( tDiffuse, vUv + vec2(  1.5,  1.5 ) * uTexel ).rgb;
    float L = luma( rgb );
    float Lc = max( L, CHROMA_L_FLOOR );
    vec3 nqSum = chromaticity( rgb ) * 4.0;
    float nqW = 4.0;
    #define DS_TAP(TX,SW) { float bw = ( SW ) * exp( -abs( luma( TX ) - L ) * DESPECKLE_SIGMA ); \
                            nqSum += chromaticity( TX ) * bw; nqW += bw; }
    DS_TAP( t0, 1.0 ) DS_TAP( t2, 1.0 ) DS_TAP( t5, 1.0 ) DS_TAP( t7, 1.0 )
    DS_TAP( t1, 2.0 ) DS_TAP( t3, 2.0 ) DS_TAP( t4, 2.0 ) DS_TAP( t6, 2.0 )
    DS_TAP( w0, 3.2 ) DS_TAP( w1, 3.2 ) DS_TAP( w2, 3.2 ) DS_TAP( w3, 3.2 )
    vec3 nq = nqSum / nqW;
    // Deviation from the neighbourhood's colour AT THIS PIXEL'S OWN BRIGHTNESS.
    vec3 dq = chromaticity( rgb ) - nq;
    /*
     * The test is on |dq| * Lc, i.e. the deviation measured back in DISPLAY units,
     * because that is what the eye sees and what the artifact metric counts: a
     * blue speck at rgb(2,0,30) inside a near-black joint is a 32/255 chroma error
     * even though it is a dark pixel. Testing in normalised units instead let that
     * exact pixel pass, because a faintly cold joint has a similar *chromaticity*.
     *
     * Three factors on the allowance, each earned by a failed measurement:
     *   - gradient: tightest on high-contrast structure, which is where a
     *     one-pixel colour outlier is aliasing and not content;
     *   - luma: a dark pixel in a cold scene cannot legitimately be saturated, so
     *     the allowance scales with value;
     *   - neighbourhood saturation (|nq| is already a saturation measure): a flame
     *     edge, a rune, or a rim of hellfire sits in genuinely colourful
     *     surroundings and keeps its colour; neutral stone does not.
     */
    float allow = mix( uDespeckleFlat, uDespeckleEdge, edgeT )
                * ( 0.30 + 2.5 * L )
                * ( 1.0 + uDespeckleColorK * length( nq ) );
    float keep = min( 1.0, allow / max( length( dq ) * Lc, 1e-5 ) );
    // Target colour is nq * Lc — the neighbourhood's hue and saturation, this
    // pixel's brightness. dq * Lc is luma-neutral, so value cannot change.
    vec3 delta = dq * ( ( keep - 1.0 ) * uDespeckle * Lc );
    // GAMUT GUARD. Rotating a very dark pixel's colour toward its neighbourhood
    // can drive a channel negative, and a negative channel clipped at zero is a
    // NEW out-of-gamut speck — the first version of this measurably raised the
    // clipped-channel count from 0.237 % to 0.399 % of the frame. Scaling the
    // whole correction back to the gamut boundary keeps it luma-neutral and can
    // never manufacture a clip. The 0.85 keeps it off the boundary rather than
    // landing exactly on zero, which would count as a clip in its own right.
    vec3 room = vec3(
      delta.r < 0.0 ? rgb.r / max( -delta.r, 1e-6 ) : 1.0,
      delta.g < 0.0 ? rgb.g / max( -delta.g, 1e-6 ) : 1.0,
      delta.b < 0.0 ? rgb.b / max( -delta.b, 1e-6 ) : 1.0 );
    float t = min( 1.0, 0.85 * min( room.r, min( room.g, room.b ) ) );
    rgb = max( rgb + delta * t, vec3( 0.0 ) );
  }

  vec3 g = nonaGrain( rgb, gl_FragCoord.xy );
  // Split what the grain added into its monochrome and chroma parts. The
  // monochrome part is film and is kept everywhere; the chroma part is kept only
  // where it cannot manufacture a coloured single pixel — out of the deep
  // shadows (luma knee) and off high-contrast structure (contrast knee).
  vec3 d = g - rgb;
  float mono = ( d.r + d.g + d.b ) * 0.3333;
  float keepLuma = mix(
    uGrainChromaFloor, 1.0,
    smoothstep( uGrainChromaKnee0, uGrainChromaKnee1, luma( rgb ) ) );
  float keepEdge = mix( 1.0, uGrainChromaEdgeFloor, edgeT );
  d = mix( vec3( mono ), d, keepLuma * keepEdge );
  gl_FragColor = vec4( rgb + d, base.a );
}
`;function pt(){return{uGrainAmount:{value:.032},uGrainSize:{value:1.35},uGrainChroma:{value:.04},uGrainSeed:{value:0},uGrainShadowBias:{value:1.3},uGrainChromaFloor:{value:it},uGrainChromaKnee0:{value:at[0]},uGrainChromaKnee1:{value:at[1]},uGrainChromaEdgeFloor:{value:ot},uGrainChromaEdge0:{value:st[0]},uGrainChromaEdge1:{value:st[1]}}}function mt(e,t,n){e.uGrainAmount.value=t.grain,e.uGrainSize.value=t.grainSize,e.uGrainChroma.value=t.grainChroma,e.uGrainShadowBias.value=t.grainShadowBias,e.uGrainChromaFloor&&(e.uGrainChromaFloor.value=t.grainChromaShadowFloor??it),e.uGrainChromaEdgeFloor&&(e.uGrainChromaEdgeFloor.value=t.grainChromaEdgeFloor??ot,e.uGrainChromaEdge0.value=t.grainChromaEdge0??st[0],e.uGrainChromaEdge1.value=t.grainChromaEdge1??st[1]),e.uDespeckle&&(e.uDespeckle.value=t.chromaDespeckle??ct,e.uDespeckleFlat.value=t.chromaDespeckleFlat??lt,e.uDespeckleEdge.value=t.chromaDespeckleEdge??ut,e.uDespeckleColorK.value=t.chromaDespeckleColorK??dt);let r=n%64;e.uGrainSeed.value=r*.6180339887%1*64*t.grainMotion}var ht=class extends q{constructor(e){super(ft,{tDiffuse:{value:null},uTexel:{value:new b(1/1920,1/1080)},uDespeckle:{value:ct},uDespeckleFlat:{value:lt},uDespeckleEdge:{value:ut},uDespeckleColorK:{value:dt},...pt()},{},`Nona.Grain`),this.params=e,this.frame=0,this.needsSwap=!0}beforeRender(){mt(this.uniforms,this.params,this.frame)}},gt=.035,_t=`
${K}
${Ce}

uniform sampler2D tDiffuse;
uniform float uCaClamp;
varying vec2 vUv;

void main() {
  vec3 ref = texture2D( tDiffuse, vUv ).rgb;
  vec3 c = nonaChroma( tDiffuse, vUv );
  // See CA_DEVIATION_CLAMP: bound the per-channel excursion so the fringe
  // survives and the single-pixel rainbow confetti cannot form. The bound is
  // radius-weighted with the same saturated r² the sample offset uses, so the
  // optical axis is exactly free of lateral CA and only the field edge fringes.
  vec2 dv = vUv - 0.5;
  float r2 = sat( dot( dv, dv ) * 4.0 );
  vec3 lim = vec3( uCaClamp * r2 );
  c = ref + clamp( c - ref, -lim, lim );
  c *= nonaVignette( vUv );
  gl_FragColor = vec4( c, 1.0 );
}
`;function vt(){return{uCaAmount:{value:.0011},uCaBarrel:{value:.0016},uCaClamp:{value:gt},uVigStrength:{value:.34},uVigInner:{value:.58},uVigOuter:{value:1.35},uVigPower:{value:1.15},uVigRound:{value:.55},uAspect:{value:1.777}}}function yt(e,t){e.uCaAmount.value=t.chromatic,e.uCaBarrel.value=t.barrel,e.uCaClamp&&(e.uCaClamp.value=t.chromaClamp??gt),e.uVigStrength.value=t.vignette,e.uVigInner.value=t.vignetteInner,e.uVigOuter.value=t.vignetteOuter,e.uVigPower.value=t.vignettePower,e.uVigRound.value=t.vignetteRound}var bt=class extends q{constructor(e){super(_t,{tDiffuse:{value:null},...vt()},{},`Nona.CAVignette`),this.params=e,this.needsSwap=!0}beforeRender(){yt(this.uniforms,this.params)}},xt=`
${K}
${xe}
${Se}
${Ce}

uniform sampler2D tDiffuse;
uniform float uCaClamp;
uniform float uGrainChromaFloor;
uniform float uGrainChromaKnee0;
uniform float uGrainChromaKnee1;
varying vec2 vUv;

void main() {
  // CA, deviation-clamped exactly as CAVignettePass does it — see the note on
  // CA_DEVIATION_CLAMP there for why an unclamped per-channel shift turns this
  // pass into an amplifier for the frame's own aliasing.
  vec3 ref = texture2D( tDiffuse, vUv ).rgb;
  vec3 c = nonaChroma( tDiffuse, vUv );
  vec3 lim = vec3( uCaClamp );
  c = ref + clamp( c - ref, -lim, lim );

  c = nonaGrade( c );

  // Grain, with the chroma component faded out of the deep shadows exactly as
  // GrainPass does it — see GRAIN_CHROMA_SHADOW_FLOOR there.
  vec3 g = nonaGrain( c, gl_FragCoord.xy );
  vec3 d = g - c;
  float mono = ( d.r + d.g + d.b ) * 0.3333;
  float keep = mix(
    uGrainChromaFloor, 1.0,
    smoothstep( uGrainChromaKnee0, uGrainChromaKnee1, luma( c ) ) );
  c += mix( vec3( mono ), d, keep );

  c *= nonaVignette( vUv );
  gl_FragColor = vec4( max( c, vec3( 0.0 ) ), 1.0 );
}
`,St=class extends q{constructor(e,t){super(xt,{tDiffuse:{value:null},...tt(),...pt(),...vt()},{},`Nona.Composite`),this.params=e,this.lutCache=t,this.frame=0,this.needsSwap=!0}beforeRender(){nt(this.uniforms,this.params,this.lutCache),mt(this.uniforms,this.params,this.frame),yt(this.uniforms,this.params)}},Ct={low:{gbuffer:!1,ao:!1,ssr:!1,vol:!1,dof:!1,mb:!1,merged:!0,aa:`fxaa`,gbScale:.5,aoScale:.5,ssrScale:.5,volScale:.5,aoSamples:8,pdSamples:8,ssrSteps:10,volSamples:16,mbTaps:5,bloomScale:.5},med:{gbuffer:!0,ao:!0,ssr:!1,vol:!0,dof:!1,mb:!1,merged:!0,aa:`smaa`,gbScale:.55,aoScale:.45,ssrScale:.45,volScale:.45,aoSamples:8,pdSamples:8,ssrSteps:12,volSamples:20,mbTaps:5,bloomScale:.6,contactTaps:8},high:{gbuffer:!0,ao:!0,ssr:!0,vol:!0,dof:!0,mb:!0,merged:!1,aa:`smaa`,gbScale:1,aoScale:.5,ssrScale:.5,volScale:.5,aoSamples:12,pdSamples:12,ssrSteps:16,volSamples:24,mbTaps:6,bloomScale:.75,contactTaps:12},ultra:{gbuffer:!0,ao:!0,ssr:!0,vol:!0,dof:!0,mb:!0,merged:!1,aa:`smaa`,gbScale:1,aoScale:.5,ssrScale:.5,volScale:.5,aoSamples:16,pdSamples:16,ssrSteps:20,volSamples:28,mbTaps:7,bloomScale:1,contactTaps:16}},$={gameplay:{px:2.2,far:[1.8,4.6,.55],near:null},wide:{px:2.4,far:[1.65,4.2,.6],near:null},interior:{px:1.9,far:[1.9,4.8,.5],near:null},inventory:{px:5,far:[1.25,3,.9],near:null},closeup:{px:6,far:[1.1,2.3,.9],near:[.16,.6,.7]}},wt={hub:{look:`town`,bloom:.085,vol:.85,wet:.42,dof:`gameplay`,grain:.03,vignette:.34,ao:.9,ssr:.55,skyRays:.9,key:.15,gain:2.7,black:.03},overworld:{look:`moor`,bloom:.075,vol:1.35,wet:.55,dof:`wide`,grain:.032,vignette:.46,ao:.85,ssr:.5,skyRays:1,key:.11,gain:2.6},dungeon:{look:`crypt`,bloom:.105,vol:1.15,wet:.85,dof:`interior`,grain:.036,vignette:.42,ao:1,ssr:.7,skyRays:.25,key:.168,gain:2.35,lift:2.6},combat:{look:`crypt`,bloom:.115,vol:1.05,wet:.78,dof:`interior`,grain:.034,vignette:.39,ao:1,ssr:.65,skyRays:.25,key:.172,gain:2.8,lift:3,black:.008},boss:{look:`hell`,bloom:.1,vol:.34,wet:.34,dof:`gameplay`,grain:.034,vignette:.44,ao:.95,ssr:.34,skyRays:.3,key:.138,gain:3.7},night:{look:`night`,bloom:.095,vol:.85,wet:.98,dof:`gameplay`,grain:.042,vignette:.46,ao:.9,ssr:.85,skyRays:.8,key:.115,gain:2.5},closeup:{look:`crypt`,bloom:.075,vol:.7,wet:.55,dof:`closeup`,grain:.03,vignette:.32,ao:1,ssr:.5,skyRays:.25,key:.162,gain:2.3,white:.88},inventory:{look:`town`,bloom:.08,vol:.7,wet:.42,dof:`inventory`,grain:.028,vignette:.35,ao:.9,ssr:.45,skyRays:.9,key:.14,gain:4.6,white:.4,black:.045}},Tt={town:`town`,moor:`moor`,crypt:`crypt`,hell:`hell`},Et=1.85,Dt=1.55/Et,Ot=2/Et,kt=30,At=(e,t,n)=>e<t?t:e>n?n:e,jt=(e,t,n)=>{let r=At((n-e)/(t-e||1e-6),0,1);return r*r*(3-2*r)},Mt=class{static id=`render`;constructor(e){this.engine=e,this.renderer=e.renderer,this.scene=e.scene,this.camera=e.camera;try{typeof e.get==`function`&&!e.get(`camera`)&&e.add(M)}catch(e){console.warn(`[render] camera rig registration failed —`,e)}e.renderPipeline=this,this.__dead=!1,this.tier=Ct[e.quality?.tier]?e.quality.tier:`ultra`,this.scenario=`combat`,this.composer=null,this.gbuffer=null,this.passes={},this._lutCache=new Map,this._lights=[],this._frame=0,this._lightScanAt=-999,this._activeLight=null,this._lightUV=new b(.5,.65),this._lightUVTarget=new b(.5,.65),this._lightColor=new E(1,.78,.5),this._lightColorTarget=new E(1,.78,.5),this._lightWeight=0,this._lightWeightTarget=0,this._focus=20,this._overlayFailed=!1,this.uiLayer=30,e.uiLayer=30,this._uiLayerUsers=0,this._uiTest=new m,this._uiTest.set(30),this._uiFailed=!1,this._compileShimmed=!1,this._origCompile=null,this._prewarmAt=-1,this._v0=new k,this._v1=new k,this._v2=new k,this.params={aoEnabled:!0,aoRadius:.55,aoDistanceExponent:1.7,aoThickness:.55,aoDistanceFallOff:1,aoCurve:1,aoIntensity:.84,aoPower:1,aoFloor:.17,aoFloorTotal:.28,aoFloorKnee:.18,aoLumaProtect:1,aoColor:[.055,.062,.085],aoDenoiseRadius:5,contactIntensity:1.2,contactRadius:.22,contactPower:2.1,contactBias:.08,contactSlope:.34,contactRangeMul:2.6,contactJitter:1,contactDenoise:1,contactResolveTol:.02,contactKnee:.12,contactFloor:.06,contactProtect:.55,contactMinPx:2,contactMaxPx:72,contactFar:90,aoDebug:0,ssrEnabled:!0,ssrIntensity:.62,ssrWetness:.75,ssrThickness:.5,ssrMaxDistance:24,ssrPuddleScale:.115,ssrGloss:.55,ssrFresnelBase:.3,autoExposure:.64,exposureKey:.15,exposureMinGain:.55,exposureMaxGain:2.1,exposureUpRate:1.5,exposureDownRate:.85,bloomEnabled:!0,bloomStrength:.105,bloomRadius:.18,bloomThreshold:1.55,bloomClamp:2,volEnabled:!0,volDensity:.78,volWeight:1.1,volDecay:.968,volThreshold:1.05,volSkyWeight:.8,volSourceGain:.55,volSourceRadius:.13,volFalloff:2,volNearGate:.45,volMaxAdd:.22,volOcclude:.9,dofEnabled:!0,dofProfile:`gameplay`,dofStrength:1,dofMaxRadius:$.gameplay.px,dofFarStart:$.gameplay.far[0],dofFarEnd:$.gameplay.far[1],dofFarStrength:$.gameplay.far[2],dofNearStart:.1,dofNearEnd:.45,dofNearStrength:0,dofFocusLag:.16,motionBlurEnabled:!0,motionBlur:.55,motionBlurMax:.01,grade:`crypt`,gradeStrength:1,blackPoint:.01,whitePoint:.8,blackSoft:.34,blackKnee:.45,gradeContrast:1.15,gradePivot:.42,contrastToe:.1,shadowLift:1.9,shadowKnee:.055,shadowChroma:.72,slate:et.slice(),toeKnee:.09,toeGamma:.85,saturation:.56,highlightDesat:.4,tintAmount:.28,gradeShoulder:.72,shadowTint:[.88,.955,1.13],highlightTint:[1.09,1,.9],grain:.034,grainSize:1.35,grainChroma:.04,grainShadowBias:1.3,grainMotion:1,grainChromaShadowFloor:.12,grainChromaEdgeFloor:.05,grainChromaEdge0:.045,grainChromaEdge1:.18,chromaDespeckle:1,chromaDespeckleFlat:.04,chromaDespeckleEdge:.009,chromaDespeckleColorK:.6,chromatic:16e-5,barrel:.001,vignette:.36,vignetteInner:.58,vignetteOuter:1.35,vignettePower:1.15,vignetteRound:.55,aaEnabled:!0}}async init(){try{this._build(),this.applyLook(this.params.grade),this._syncExposureBudget(),this._syncPasses(),this.resize(this.engine.width||1,this.engine.height||1),this._shimCompile()}catch(e){console.error(`[render] pipeline disabled —`,e),this.__dead=!0,this._teardown()}}_shimCompile(){if(this._compileShimmed)return;let e=this.renderer;if(typeof e.compile!=`function`)return;let t=e.compile.bind(e);this._origCompile=t;let n=this;e.compile=function(r,i,a){let o=e.getRenderTarget(),s=n.composer?.renderTarget1??null;try{return s&&e.setRenderTarget(s),t(r,i,a)}finally{try{e.setRenderTarget(o)}catch{}}},this._compileShimmed=!0}_unshimCompile(){if(this._compileShimmed){try{this.renderer.compile=this._origCompile}catch{}this._compileShimmed=!1,this._origCompile=null}}_settleMaterialHooks(){let e=this.engine;try{let t=e.get(`sky`);t&&!t.__dead&&t.applyFogToScene?.()}catch(e){console.warn(`[render] fog settle skipped —`,e?.message??e)}try{e.bus?.emit?.(`lighting:rescan`,{})}catch(e){console.warn(`[render] lighting settle skipped —`,e?.message??e)}}prewarm(){if(this.__dead||!this.composer)return!1;let e=this.renderer,t=this.scene,n=this.camera,r=this.composer.renderTarget1??null,i=e.getRenderTarget(),a=e.autoClear,o=typeof performance<`u`?performance.now():0,s=e.info.programs?.length??0;try{this._settleMaterialHooks(),n.updateMatrixWorld(),e.compile(t,n),r&&(e.setRenderTarget(r),e.autoClear=!0,e.render(t,n))}catch(e){return console.warn(`[render] prewarm skipped —`,e?.message??e),!1}finally{e.autoClear=a;try{e.setRenderTarget(i)}catch{}}let c=e.info.programs?.length??0,l=(typeof performance<`u`?performance.now():0)-o;return console.info(`[render] prewarm '${this.scenario}' — ${c} programs (+${c-s}) in ${l.toFixed(0)}ms`),!0}_tier(){return Ct[this.tier]??Ct.ultra}effectiveExposureGain(){let e=this.params;return 1+(Math.max(1,e.exposureMaxGain||1)-1)*At(e.autoExposure??0,0,1)}_syncExposureBudget(){let e=this.params,t=this.effectiveExposureGain();e.bloomThreshold=Dt*t,e.bloomClamp=Ot*t,this.exposureGain=t,this.vfxExposureNorm=Et/t,this.engine.exposureGain=t,this.engine.vfxExposureNorm=this.vfxExposureNorm;try{this.engine.bus?.emit?.(`exposure`,{gain:t,norm:this.vfxExposureNorm,ref:Et})}catch{}return t>Et*2.2&&console.warn(`[render] exposure gain ${t.toFixed(2)}x is ${(t/Et).toFixed(2)}x the VFX reference (${Et}x) in scenario '${this.scenario}'. Emissive budgets are normalised, but a gain this far above the reference costs highlight headroom — prefer buying value in the grade.`),t}_clampBloomInput(e){let t=e.materialHighPassFilter;t&&t.fragmentShader&&!t.fragmentShader.includes(`nonaBloomClamp`)&&(t.uniforms.nonaBloomClamp={value:this.params.bloomClamp},t.fragmentShader=t.fragmentShader.replace(`void main()`,`uniform float nonaBloomClamp;
			void main()`).replace(`vec4 texel = texture2D( tDiffuse, vUv );`,`vec4 texel = texture2D( tDiffuse, vUv );
				texel.rgb = min( texel.rgb, vec3( nonaBloomClamp ) );`),t.needsUpdate=!0,this._bloomClampU=t.uniforms.nonaBloomClamp)}_scaled(e,t){let n=Math.max(1,this._dpr||this.renderer.getPixelRatio()||1);return Math.max(8,Math.round(e*t/n))}_build(){let e=this.engine,t=this.renderer,n=this._tier(),r=e.quality??{};this._dpr=t.getPixelRatio()||1;let i=Math.max(2,e.width||t.domElement.width||1280),a=Math.max(2,e.height||t.domElement.height||720),o=Math.max(2,Math.round(i*this._dpr)),s=Math.max(2,Math.round(a*this._dpr));this._pw=o,this._ph=s;let c=new R(t);c.setPixelRatio(this._dpr),c.setSize(i,a),this.composer=c;let l=this.passes;this.camera.layers.disable(30),l.render=new z(this.scene,this.camera),c.addPass(l.render),l.autoExposure=new Ie(this.params),c.addPass(l.autoExposure);let u=n.gbuffer;if(u&&(this.gbuffer=new be(this.scene,this.camera,this._scaled(o,n.gbScale),this._scaled(s,n.gbScale))),u&&n.ao&&r.ssao!==!1){let e=this._scaled(o,n.aoScale),t=this._scaled(s,n.aoScale),r=new pe(this.scene,this.camera,e,t);r.setGBuffer(this.gbuffer.depthTexture,this.gbuffer.normalTexture),r.normalRenderTarget.depthTexture?.dispose(),r.normalRenderTarget.dispose(),r.output=pe.OUTPUT.Off,r.needsSwap=!1,r.updateGtaoMaterial({radius:this.params.aoRadius,distanceExponent:this.params.aoDistanceExponent,thickness:this.params.aoThickness,distanceFallOff:this.params.aoDistanceFallOff,scale:this.params.aoCurve,samples:n.aoSamples,screenSpaceRadius:!1}),r.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3.5,radius:this.params.aoDenoiseRadius,rings:2,samples:n.pdSamples}),this._makeDeterministicNoise(r),r.setSize=(e,t)=>this._resizeGTAO(r,e,t),l.gtao=r,c.addPass(r),l.aoApply=new De({aoTexture:r.gtaoMap,depthTexture:this.gbuffer.depthTexture,normalTexture:this.gbuffer.normalTexture,camera:this.camera,params:this.params,taps:n.contactTaps}),l.aoApply.setAoResolution(e,t),c.addPass(l.aoApply)}if(u&&n.ssr&&r.ssr!==!1){let e=new Ae({camera:this.camera,depthTexture:this.gbuffer.depthTexture,normalTexture:this.gbuffer.normalTexture,params:this.params,steps:n.ssrSteps});e.scale=n.ssrScale/Math.max(1,this._dpr),e.setGBuffer(this.gbuffer.depthTexture,this.gbuffer.normalTexture,this.gbuffer.width,this.gbuffer.height),l.ssr=e,c.addPass(e)}l.exposure=new Le(l.autoExposure,this.params,t),c.addPass(l.exposure);let d=n.bloomScale/Math.max(1,this._dpr),f=new V(new b(Math.max(8,Math.round(o*d)),Math.max(8,Math.round(s*d))),this.params.bloomStrength,this.params.bloomRadius,this.params.bloomThreshold),p=V.prototype.setSize.bind(f);if(f.setSize=(e,t)=>p(Math.max(16,Math.round(e*d)),Math.max(16,Math.round(t*d))),this._clampBloomInput(f),l.bloom=f,c.addPass(f),u&&n.vol&&r.volumetric!==!1){let e=new Be({camera:this.camera,depthTexture:this.gbuffer.depthTexture,params:this.params,samples:n.volSamples});e.scale=n.volScale/Math.max(1,this._dpr),l.volumetric=e,c.addPass(e)}u&&n.dof&&(l.dof=new He(this.scene,this.camera,this.gbuffer.depthTexture,this.params),c.addPass(l.dof)),u&&n.mb&&(l.motionBlur=new We({camera:this.camera,depthTexture:this.gbuffer.depthTexture,params:this.params,taps:n.mbTaps}),c.addPass(l.motionBlur)),l.output=new he,c.addPass(l.output),n.merged?(l.composite=new St(this.params,this._lutCache),c.addPass(l.composite)):(l.grade=new rt(this.params,this._lutCache),c.addPass(l.grade),l.grain=new ht(this.params),c.addPass(l.grain),l.lens=new bt(this.params),c.addPass(l.lens)),n.aa===`smaa`?l.aa=new _e:n.aa===`fxaa`&&(l.aa=new ye),l.aa&&c.addPass(l.aa),this._syncPasses(),this._scanLights()}_teardown(){if(this.composer){for(let e of this.composer.passes.slice())try{e.dispose?.()}catch{}this.composer.passes.length=0;try{this.composer.dispose()}catch{}this.composer=null}if(this.gbuffer){try{this.gbuffer.dispose()}catch{}this.gbuffer=null}this.passes={}}dispose(){this._unshimCompile(),this._teardown();for(let e of this._lutCache.values())try{e.dispose()}catch{}this._lutCache.clear(),this._lights.length=0,this.engine.renderPipeline===this&&(this.engine.renderPipeline=null)}_makeDeterministicNoise(e,t=64){let n=new Uint8Array(t*t*4);for(let e=0;e<t;e++)for(let r=0;r<t;r++){let i=(e*t+r)*4;n[i]=j(r,e,17)*255|0,n[i+1]=j(r+t,e,17)*255|0,n[i+2]=j(r,e+t,17)*255|0,n[i+3]=j(r+t,e+t,17)*255|0}let r=new l(n,t,t,s,i);r.wrapS=A,r.wrapT=A,r.needsUpdate=!0,r.name=`Nona.pdNoise`;try{e.pdNoiseTexture.dispose()}catch{}e.pdNoiseTexture=r,e.pdMaterial.uniforms.tNoise.value=r}_resizeGTAO(e,t,n){let r=this._tier(),i=this._scaled(t,r.aoScale),a=this._scaled(n,r.aoScale);e.width=i,e.height=a,e.gtaoRenderTarget.setSize(i,a),e.pdRenderTarget.setSize(i,a),e.gtaoMaterial.uniforms.resolution.value.set(i,a),e.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),e.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),e.pdMaterial.uniforms.resolution.value.set(i,a),e.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.passes.aoApply?.setAoResolution(i,a)}resize(e,t){if(!this.composer||this.__dead)return;let n=Math.max(2,e|0),r=Math.max(2,t|0);if(this._dpr=this.renderer.getPixelRatio()||1,this._pw=Math.max(2,Math.round(n*this._dpr)),this._ph=Math.max(2,Math.round(r*this._dpr)),this.composer.setPixelRatio(this._dpr),this.composer.setSize(n,r),this.gbuffer){let e=this._tier();this.gbuffer.setSize(this._scaled(this._pw,e.gbScale),this._scaled(this._ph,e.gbScale)),this.passes.ssr?.setGBuffer(this.gbuffer.depthTexture,this.gbuffer.normalTexture,this.gbuffer.width,this.gbuffer.height)}this.passes.autoExposure?.setSize(this._pw,this._ph)}_syncPasses(){let e=this.passes,t=this.params;e.gtao&&(e.gtao.enabled=t.aoEnabled),e.aoApply&&(e.aoApply.enabled=t.aoEnabled),e.ssr&&(e.ssr.enabled=t.ssrEnabled&&t.ssrIntensity>.001&&t.ssrWetness>.001),e.bloom&&(e.bloom.enabled=t.bloomEnabled&&t.bloomStrength>5e-4,e.bloom.strength=t.bloomStrength,e.bloom.radius=t.bloomRadius,this._bloomClampU&&(this._bloomClampU.value=t.bloomClamp),e.bloom.threshold=t.bloomThreshold),e.volumetric&&(e.volumetric.enabled=t.volEnabled&&t.volWeight>.001),e.dof&&(e.dof.enabled=t.dofEnabled&&t.dofMaxRadius*t.dofStrength>.45&&(t.dofFarStrength>.001||t.dofNearStrength>.001)),e.motionBlur&&(e.motionBlur.enabled=t.motionBlurEnabled&&t.motionBlur>.001),e.aa&&(e.aa.enabled=t.aaEnabled),e.gtao&&e.gtao.updateGtaoMaterial({radius:t.aoRadius,distanceExponent:t.aoDistanceExponent,thickness:t.aoThickness,distanceFallOff:t.aoDistanceFallOff,scale:t.aoCurve})}setQuality(e){if(!Ct[e]||this.__dead)return!1;if(e===this.tier&&this.composer)return!0;this.tier=e;try{this._teardown(),this._build(),this.applyLook(this.params.grade),this._syncExposureBudget(),this._syncPasses(),this.resize(this.engine.width||1,this.engine.height||1),this.passes.autoExposure?.reset(),this.passes.motionBlur?.reset()}catch(e){return console.error(`[render] setQuality failed —`,e),this.__dead=!0,this._teardown(),!1}return!0}setParams(e={}){let t=e.bloomThreshold!==void 0||e.bloomClamp!==void 0,n=e.exposureMaxGain!==void 0||e.autoExposure!==void 0;return Object.assign(this.params,e),e.grade&&this.applyLook(e.grade),e.dofProfile!==void 0&&this._applyDofProfile(e.dofProfile),n&&!t&&this._syncExposureBudget(),this._syncPasses(),this.params}_applyDofProfile(e){let t=this.params,n=$[e]??$.gameplay;t.dofProfile=$[e]?e:`gameplay`,t.dofMaxRadius=n.px,t.dofFarStart=n.far[0],t.dofFarEnd=n.far[1],t.dofFarStrength=n.far[2],n.near?(t.dofNearStart=n.near[0],t.dofNearEnd=n.near[1],t.dofNearStrength=n.near[2]):(t.dofNearStart=.1,t.dofNearEnd=.45,t.dofNearStrength=0),t.dofStrength=1}applyLook(e){let t=Ge[e]?e:`crypt`;this.params.grade=t;let n=Ge[t].post;return this.params.blackPoint=n.blackPoint,this.params.whitePoint=n.whitePoint,this.params.blackSoft=n.blackSoft??.34,this.params.gradeContrast=n.contrast,this.params.gradePivot=n.pivot,this.params.shadowLift=n.shadowLift??1.9,this.params.shadowKnee=n.shadowKnee??.055,this.params.shadowChroma=n.shadowChroma??.72,this.params.slate=(n.slate??et).slice(),this.params.toeKnee=n.toeKnee??.09,this.params.toeGamma=n.toeGamma??.85,this.params.saturation=n.saturation,this.params.highlightDesat=n.highlightDesat,this.params.tintAmount=n.tintAmount,this.params.gradeShoulder=n.shoulder??.72,this.params.shadowTint=n.shadowTint.slice(),this.params.highlightTint=n.highlightTint.slice(),t}applyScenario(e,t={}){if(!this.__dead)try{this.scenario=e;let n=Object.hasOwn(wt,e)?wt[e]:wt.combat,r=t.env??{},i=this.params,a=Object.hasOwn(Tt,r.biome)?Tt[r.biome]:n.look;(e===`night`||r.interior!==!0&&typeof r.timeOfDay==`number`&&r.timeOfDay<.08)&&(a=`night`),this.applyLook(a),n.white!==void 0&&(i.whitePoint=n.white),n.black!==void 0&&(i.blackPoint=n.black),n.shoulder!==void 0&&(i.gradeShoulder=n.shoulder),n.contrast!==void 0&&(i.gradeContrast=n.contrast),n.sat!==void 0&&(i.saturation=n.sat),n.lift!==void 0&&(i.shadowLift=n.lift),n.knee!==void 0&&(i.shadowKnee=n.knee),n.soft!==void 0&&(i.blackSoft=n.soft),n.toeGamma!==void 0&&(i.toeGamma=n.toeGamma),n.toeKnee!==void 0&&(i.toeKnee=n.toeKnee),i.bloomStrength=n.bloom,i.volWeight=n.vol,i.exposureKey=n.key??.16,i.exposureMaxGain=n.gain??2.1,i.volSkyWeight=n.skyRays,i.ssrWetness=n.wet,i.ssrIntensity=n.ssr,i.aoIntensity=n.ao*.92,i.grain=n.grain,i.vignette=n.vignette,r.weather===`rain`?(i.ssrWetness=Math.min(1,i.ssrWetness+.2),i.volWeight*=.85):r.weather===`ember`&&(i.volWeight*=1.12),typeof r.fog==`number`&&(i.volWeight*=.75+r.fog*.6),this._applyDofProfile(n.dof),e===`closeup`||e===`inventory`?(i.volFalloff=1.8,i.chromatic=12e-5,i.motionBlur=.25):(i.volFalloff=1.1,i.chromatic=16e-5,i.motionBlur=.55),this._syncExposureBudget(),this._syncPasses(),this._scanLights(),this.passes.autoExposure?.reset(),this.passes.motionBlur?.reset(),this._lightWeight=0,this._focus=this._focusTarget(),this._shimCompile(),this.prewarm(),this._prewarmAt=(this.engine.clock?.frame??0)+24}catch(e){console.warn(`[render] applyScenario —`,e)}}update(){!this.__dead&&this.composer&&(this.engine.clock.frame-this._lightScanAt>30&&this._scanLights(),this._prewarmAt>=0&&this.engine.clock.frame>=this._prewarmAt&&(this._prewarmAt=-1,this.prewarm()))}_scanLights(){this._lightScanAt=this.engine.clock.frame;let e=this._lights;e.length=0;let t=0,n=this._uiTest;this.scene.traverse(r=>{r.layers.test(n)===!0&&(r.isMesh===!0||r.isSprite===!0||r.isPoints===!0||r.isLine===!0)&&t++,r.visible===!0&&(r.isDirectionalLight===!0||r.isPointLight===!0||r.isSpotLight===!0)&&e.push(r)}),this._uiLayerUsers=t}_updateLightSource(){let e=this.passes.volumetric;if(!e||e.enabled===!1)return;let t=this.camera,n=this._v0,r=this._v1,i=this._v2,a=null,o=0,s=.5,c=.65,l=0,u=null,d=0,f=.5,p=.65,m=0;for(let e=0;e<this._lights.length;e++){let h=this._lights[e];if(h.visible!==!0||!(h.intensity>0))continue;let g;if(h.isDirectionalLight===!0){if(n.setFromMatrixPosition(h.matrixWorld),h.target?i.setFromMatrixPosition(h.target.matrixWorld):i.set(0,0,0),r.copy(n).sub(i),r.lengthSq()<1e-8)continue;r.normalize(),n.copy(t.position).addScaledVector(r,Math.min(t.far*.5,350)),g=1.5*Math.min(h.intensity,8)}else{n.setFromMatrixPosition(h.matrixWorld);let e=n.distanceTo(t.position);g=Math.min(h.intensity,60)/(1+e*.16)}if(i.copy(n).applyMatrix4(t.matrixWorldInverse),i.z>-t.near)continue;r.copy(n).project(t);let _=r.x*.5+.5,v=r.y*.5+.5,y=jt(-.5,.02,_)*(1-jt(.98,1.5,_))*jt(-.5,.02,v)*(1-jt(.98,1.5,v));y<=.001||(g*=.3+.7*y,h===this._activeLight&&(u=h,d=g,f=_,p=v,m=y),g>o&&(o=g,a=h,s=_,c=v,l=y))}u&&o<d*1.35&&(a=u,s=f,c=p,l=m),this._activeLight=a,a?(this._lightUVTarget.set(s,c),this._lightColorTarget.copy(a.color),this._lightWeightTarget=l):this._lightWeightTarget=0,this._lightUV.lerp(this._lightUVTarget,.25),this._lightColor.lerp(this._lightColorTarget,.2),this._lightWeight+=(this._lightWeightTarget-this._lightWeight)*.18,this.passes.volumetric?.setSource(this._lightUV,this._lightColor,At(this._lightWeight,0,1))}_heroPosition(e){let t=this.engine.get(`hero`);if(t&&!t.__dead){let n=t.root??t.group??t.model??t.mesh??t.object3D??null;if(n&&n.isObject3D===!0)return e.setFromMatrixPosition(n.matrixWorld),!0;if(t.position&&t.position.isVector3===!0)return e.copy(t.position),!0}let n=this.engine.get(`camera`);if(n&&!n.__dead){let t=n.focus??n.target;if(t&&t.isVector3===!0)return e.copy(t),!0}return!1}_focusTarget(){let e=this.camera,t=this._v0;if(this._heroPosition(t))return At(e.position.distanceTo(t),e.near+.2,e.far*.5);let n=e.getWorldDirection(this._v1);if(Math.abs(n.y)>.001){let t=-e.position.y/n.y;if(t>.5)return At(t,e.near+.2,e.far*.5)}return 20}render(){if(this.__dead||!this.composer){this.camera.layers.enable(30),this.renderer.render(this.scene,this.camera);return}this._prewarmAt>=0&&(this._prewarmAt=-1,this.prewarm());let e=this.engine.profiler;e?.begin(`render`);let t=this.engine.clock.dt||1/60;if(this.camera.updateMatrixWorld(),this.camera.layers.isEnabled(30)&&this.camera.layers.disable(30),this._updateLightSource(),this.passes.dof){let e=this._focusTarget();this._focus+=(e-this._focus)*At(this.params.dofFocusLag,.01,1),this.passes.dof.setFocus(this._focus)}this.passes.motionBlur&&this.passes.motionBlur.updateMatrices(this.engine.clock.frame),this.passes.grain&&(this.passes.grain.frame=this._frame),this.passes.composite&&(this.passes.composite.frame=this._frame);let n=this._cullFailed===!0?null:this.engine.instanceCull;if(n)try{n.setShadowLights(this._lights),n.update(this.camera)}catch(e){this._cullFailed=!0,console.warn(`[render] instance culling disabled —`,e?.message??e);try{n.release()}catch{}}try{this.gbuffer&&this._needsGBuffer()&&this.gbuffer.render(this.renderer),this.composer.render(t),this._frame++,e?.end(),this._renderOverlays()}finally{if(n)try{n.release()}catch{}}}_needsGBuffer(){let e=this.passes;return!!(e.gtao&&e.gtao.enabled||e.ssr&&e.ssr.enabled||e.volumetric&&e.volumetric.enabled||e.dof&&e.dof.enabled||e.motionBlur&&e.motionBlur.enabled)}_renderUILayer(){if(this._uiFailed||this._uiLayerUsers<=0)return;let e=this.camera,t=this.scene,n=e.layers.mask,r=t.background,i=this.renderer.autoClear;try{e.layers.set(30),t.background=null,this.renderer.autoClear=!1,this.renderer.setRenderTarget(null),this.renderer.render(t,e)}catch(e){this._uiFailed=!0,console.warn(`[render] UI layer composite disabled —`,e?.message??e)}finally{e.layers.mask=n,t.background=r,this.renderer.autoClear=i,this.renderer.setRenderTarget(null)}}_renderOverlays(){if(!this._overlayFailed){this._renderUILayer();try{let e=this.engine.get(`hud`);if(e&&!e.__dead&&typeof e.renderOverlay==`function`){let t=this.renderer.autoClear;this.renderer.autoClear=!1,this.renderer.setRenderTarget(null),e.renderOverlay(this.renderer),this.renderer.autoClear=t,this.renderer.setRenderTarget(null)}this.engine.bus.emit(`render:overlay`,{renderer:this.renderer,camera:this.camera})}catch(e){this._overlayFailed=!0,console.warn(`[render] overlay hook disabled —`,e)}}}};export{Mt as RenderPipeline,kt as UI_LAYER};