const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./Bench-DItHLgNv.js","./game-DwGHaaOv.js"])))=>i.map(i=>d[i]);
import{Ct as e,Dt as t,It as n,Nt as r,Ot as i,Rt as a,a as o,at as s,c,d as l,dn as u,dt as d,et as f,fn as p,g as m,gt as h,ht as g,i as _,it as v,jt as y,l as ee,ln as b,lt as x,m as te,mt as ne,n as re,nt as S,o as ie,on as C,p as ae,pt as w,r as oe,rn as T,s as se,sn as E,t as ce,tt as le,u as ue,wt as D,xt as O}from"./game-DwGHaaOv.js";import{n as de,r as fe,t as pe}from"./ui-BlJWYMuW.js";import{a as me,c as he,d as ge,f as _e,i as ve,l as ye,m as be,n as xe,o as Se,p as Ce,r as we,s as Te,t as Ee,u as De}from"./world-BnCJGdk5.js";import{C as Oe,E as ke,S as Ae,T as je,a as Me,c as Ne,d as Pe,f as Fe,i as Ie,l as Le,m as Re,n as ze,o as Be,p as Ve,r as He,s as Ue,t as We,u as Ge,w as Ke,x as qe}from"./ocean-DBjTCye4.js";if((function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})(),matchMedia(`(pointer:coarse)`).matches){let e=document.createElement(`style`);e.textContent=`#mt{position:fixed;inset:0;z-index:90;pointer-events:none;font-family:system-ui}
  #mt button{pointer-events:auto;border:1px solid rgba(255,255,255,.5);background:rgba(8,30,45,.55);color:#fff;border-radius:50%;width:54px;height:54px;font-size:13px;backdrop-filter:blur(4px);touch-action:none}
  #mt button:active{background:rgba(40,140,190,.75)}
  #mtJoy{position:absolute;left:14px;bottom:16px;width:110px;height:110px;border-radius:50%;background:rgba(8,30,45,.35);border:1px solid rgba(255,255,255,.4);pointer-events:auto;touch-action:none}
  #mtKnob{position:absolute;left:32px;top:32px;width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.75)}
  #mtBtns{position:absolute;right:12px;bottom:14px;display:grid;grid-template-columns:54px 54px 68px;gap:7px;align-items:end;justify-items:end}
  #mtCast{width:68px!important;height:68px!important;font-size:14px!important;background:rgba(190,90,20,.65)!important}
  #mtHint{position:absolute;top:8px;left:12px;color:#fff;background:rgba(8,30,45,.55);padding:5px 12px;border-radius:99px;font-size:13px;white-space:nowrap;pointer-events:auto;transition:opacity .6s}
  #mtHint.is-gone{opacity:0;pointer-events:none}
  /* 手機 HUD 瘦身：右側設定列與品牌/模式牌隱藏（設定用觸控「設定」鈕開），金錢保冷箱縮小 */
  .tw-rail,.tw-brand,.tw-mode{display:none!important}
  .gm-purse{top:8px!important;right:130px!important;padding:4px 10px!important;font-size:12px!important;gap:8px!important}
  .gm-cooler{font-size:11px!important;gap:5px!important}
  .gm-cooler-bar{width:36px!important}`,document.head.appendChild(e);let t=document.createElement(`div`);t.id=`mt`,t.innerHTML=`<div id="mtHint">左搖桿移動・拖畫面轉視角・點地圖放大</div>
    <div id="mtJoy"><div id="mtKnob"></div></div>
    <div id="mtBtns">
      <button data-k="KeyI">魚簍</button><button data-k="KeyR">釣竿</button><button data-k="KeyH">設定</button>
      <button data-k="Space">跳/游</button><button data-k="KeyE">互動</button><button id="mtCast">拋竿/收線</button>
    </div>`,document.body.appendChild(t);let n=t.querySelector(`#mtHint`),r=()=>n.classList.add(`is-gone`);setTimeout(r,6e3),n.addEventListener(`touchstart`,e=>{e.preventDefault(),r()},{passive:!1});let i=(e,t)=>window.dispatchEvent(new KeyboardEvent(t?`keydown`:`keyup`,{code:e,bubbles:!0})),a=()=>document.querySelector(`#app canvas`),o=(e,t,n=innerWidth/2,r=innerHeight/2,i=0,o=0)=>{let s=new MouseEvent(e,{button:t,clientX:n,clientY:r,bubbles:!0});Object.defineProperty(s,"movementX",{value:i}),Object.defineProperty(s,"movementY",{value:o}),(e===`mousedown`?a():window)?.dispatchEvent(s)};t.querySelectorAll(`[data-k]`).forEach(e=>{e.addEventListener(`touchstart`,t=>{t.preventDefault(),i(e.dataset.k,!0)},{passive:!1}),e.addEventListener(`touchend`,t=>{t.preventDefault(),i(e.dataset.k,!1)},{passive:!1})});let s=t.querySelector(`#mtCast`);s.addEventListener(`touchstart`,e=>{e.preventDefault(),o(`mousedown`,0)},{passive:!1}),s.addEventListener(`touchend`,e=>{e.preventDefault(),o(`mouseup`,0)},{passive:!1});let c=t.querySelector(`#mtJoy`),l=t.querySelector(`#mtKnob`),u=new Set,d=e=>{for(let t of u)e.has(t)||(i(t,!1),u.delete(t));for(let t of e)u.has(t)||(i(t,!0),u.add(t))},f=null;c.addEventListener(`touchstart`,e=>{f=e.changedTouches[0].identifier},{passive:!0}),c.addEventListener(`touchmove`,e=>{e.preventDefault();let t=[...e.changedTouches].find(e=>e.identifier===f);if(!t)return;let n=c.getBoundingClientRect(),r=t.clientX-(n.left+55),i=t.clientY-(n.top+55),a=Math.min(34,Math.hypot(r,i)),o=Math.atan2(i,r);l.style.transform=`translate(${Math.cos(o)*a}px,${Math.sin(o)*a}px)`;let s=new Set;i<-14&&s.add(`KeyW`),i>14&&s.add(`KeyS`),r<-14&&s.add(`KeyA`),r>14&&s.add(`KeyD`),d(s)},{passive:!1});let p=()=>{f=null,l.style.transform=``,d(new Set)};c.addEventListener(`touchend`,p),c.addEventListener(`touchcancel`,p);let m=null,h=0,g=0;document.addEventListener(`touchstart`,e=>{let t=e.changedTouches[0];e.target.closest(`#mt`)||m!==null||(m=t.identifier,h=t.clientX,g=t.clientY,o(`mousedown`,2,h,g))},{passive:!0}),document.addEventListener(`touchmove`,e=>{let t=[...e.changedTouches].find(e=>e.identifier===m);t&&(o(`mousemove`,2,t.clientX,t.clientY,(t.clientX-h)*2.2,(t.clientY-g)*2.2),h=t.clientX,g=t.clientY)},{passive:!0});let _=e=>{[...e.changedTouches].some(e=>e.identifier===m)&&(m=null,o(`mouseup`,2))};document.addEventListener(`touchend`,_),document.addEventListener(`touchcancel`,_)}if(typeof location<`u`&&/[?&]bench\b/.test(location.search)){let e=2654435769;Math.random=()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}var Je=class{constructor(e){this.dom=e,this.keys=new Set,this.pressed=new Set,this.look={x:0,y:0},this.wheel=0,this.mouseDown=!1,this.rightDown=!1,this.locked=!1,this.enabled=!0,window.addEventListener(`keydown`,e=>{(!e.target||e.target.tagName!==`INPUT`&&e.target.tagName!==`SELECT`&&e.target.tagName!==`TEXTAREA`)&&(this.keys.has(e.code)||this.pressed.add(e.code),this.keys.add(e.code),[`Space`,`ArrowUp`,`ArrowDown`,`Tab`].includes(e.code)&&e.preventDefault())}),window.addEventListener(`keyup`,e=>this.keys.delete(e.code)),window.addEventListener(`blur`,()=>this.keys.clear()),e.addEventListener(`mousedown`,e=>{e.button===0&&(this.mouseDown=!0),e.button===2&&(this.rightDown=!0)}),window.addEventListener(`mouseup`,e=>{e.button===0&&(this.mouseDown=!1),e.button===2&&(this.rightDown=!1)}),e.addEventListener(`contextmenu`,e=>e.preventDefault()),window.addEventListener(`mousemove`,e=>{(this.locked||this.mouseDown||this.rightDown)&&(this.look.x+=e.movementX,this.look.y+=e.movementY)}),e.addEventListener(`wheel`,e=>{this.wheel+=Math.sign(e.deltaY),e.preventDefault()},{passive:!1}),document.addEventListener(`pointerlockchange`,()=>{this.locked=document.pointerLockElement===e})}requestLock(){this.locked||this.dom.requestPointerLock?.()?.catch?.(()=>{})}down(e){return this.enabled&&this.keys.has(e)}hit(e){return this.enabled&&this.pressed.has(e)}consumeLook(){let e={x:this.look.x,y:this.look.y};return this.look.x=0,this.look.y=0,e}consumeWheel(){let e=this.wheel;return this.wheel=0,e}endFrame(){this.pressed.clear()}},Ye=128,Xe=class{constructor(e,{enabled:t=null}={}){this.renderer=e;let n=t??(typeof location<`u`&&/(^|[?&])profile\b/.test(location.search||``));this.enabled=!!n&&y.hasTimestamp,this.nodes=new Map,this.result={compute:0,render:0,items:[]},this._t=0,this._busy=!1,this._slots=[],this.enabled&&(this.querySet=y.device.createQuerySet({type:`timestamp`,count:256}),this.resolveBuffer=y.device.createBuffer({label:`profiler resolve`,size:2048,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC}),this.ring=[0,1,2].map(()=>({buffer:y.device.createBuffer({label:`profiler read`,size:2048,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),busy:!1})),this._last=new Map)}track(e,t){if(!t||(this.nodes.set(e,t),!this.enabled))return;let n=this._slots.length;n>=Ye||(this._slots.push({name:e,node:t}),t.timestampWrites={querySet:this.querySet,beginningOfPassWriteIndex:n*2,endOfPassWriteIndex:n*2+1})}_record(){let e=this._slots.length;if(!e)return;let t=this.ring.find(e=>!e.busy);if(!t)return;t.busy=!0;let n=y.getEncoder();n.resolveQuerySet(this.querySet,0,e*2,this.resolveBuffer,0),n.copyBufferToBuffer(this.resolveBuffer,0,t.buffer,0,e*16);let r=this._slots.map(e=>e.name),i=this._slots.map(e=>e.node.dispatch||(e.node.handle?e.node.handle.kind===`compute`:e.node.pipeline&&/Compute/.test(e.node.pipeline.constructor.name))?`compute`:`render`);y.onSubmit(null,()=>{t.buffer.mapAsync(GPUMapMode.READ).then(()=>{let e=new BigInt64Array(t.buffer.getMappedRange().slice(0));t.buffer.unmap(),t.busy=!1;let n=[];this.debugRaw&&console.log(`raw`,Array.from(e.slice(0,r.length*2),t=>Number(t-e[0])/1e6).map(e=>e.toFixed(3)).join(` `));let a=0,o=0,s=[];for(let t=0;t<r.length;t++){let n=e[t*2],r=e[t*2+1];r>0n&&r>=n&&s.push({i:t,a:n,b:r})}s.sort((e,t)=>e.b<t.b?-1:+(e.b>t.b));let c=new Map,l=null;for(let e of s){let t=l!==null&&l>e.a?l:e.a;c.set(e.i,Number(e.b-t)/1e6),l=e.b}for(let e=0;e<r.length;e++){let t=c.get(e)||0;(t>1e3||t<0)&&(t=0),t>0?this._last.set(r[e],t):t=this._last.get(r[e])||0,n.push({name:r[e],ms:t,kind:i[e]}),i[e]===`compute`?a+=t:o+=t}n.sort((e,t)=>t.ms-e.ms),this.result={compute:a,render:o,items:n}}).catch(()=>{t.busy=!1})})}update(e){this.enabled&&(this._t+=e,this._t>.5&&(this._t=0,this._record()))}summary(e=12){return this.result.items.slice(0,e).map(e=>`${e.name} ${e.ms.toFixed(2)}`).join(` · `)}},k={beach:{p:[15,3,-58],yaw:Math.PI,pitch:-.08,time:16.2},surf:{p:[12,1.7,-44],yaw:Math.PI+.25,pitch:-.02,time:16.2},surfSide:{p:[40,2.2,-36],yaw:Math.PI*.62,pitch:-.08,time:10.5},swash:{p:[10,1.6,-49],yaw:Math.PI+.1,pitch:-.35,time:16.2},sunGlitter:{p:[0,12,120],yaw:Math.PI*.5,pitch:-.1,time:16.2},deepBlue:{p:[0,3,200],yaw:-Math.PI*.5,pitch:-.06,time:12.5},aerial:{p:[60,95,140],yaw:Math.PI*.08,pitch:-.55,time:15},shallowSeabed:{p:[8,1.6,-30],yaw:Math.PI,pitch:-.75,time:13},underwater:{p:[-70,-2.5,50],yaw:Math.PI*.8,pitch:.25,time:13},waterline:{p:[5,.02,-10],yaw:Math.PI,pitch:0,time:14},sunset:{p:[20,2.5,-50],yaw:Math.PI*1.35,pitch:.02,time:18.35},sunsetWest:{p:[20,2.5,-50],yaw:2.02,pitch:.03,time:18.05},pier:{p:[75,4,-10],yaw:Math.PI*1.15,pitch:-.1,time:15.5},village:{p:[62,7,-62],yaw:.34,pitch:-.12,time:15.5},pierShallows:{p:[53.4,3.92,5],yaw:1.2,pitch:-.45,time:9},pierShallowsE:{p:[56.6,3.92,5],yaw:-1.2,pitch:-.45,time:16.5},sunFlare:{p:[15,3,-58],yaw:0,pitch:0,time:11,lookSun:[.18,-.08]},swashFilm:{p:[10,1.7,-44],yaw:0,pitch:0,time:16.2,lookSun:[-.5,-1]},swashFilmE:{p:[30,1.7,-39],yaw:0,pitch:0,time:16.2,lookSun:[-.5,-.9]},swashAbove:{p:[46.08,23.35,-53.27],yaw:1.87,pitch:-.57,time:16.2},palms:{p:[-30,3.2,-58],yaw:Math.PI*.42,pitch:-.1,time:9.5},tHeadW:{p:[-150,6,40],yaw:1.156,pitch:.02,time:15},tLowSun:{p:[60,95,140],yaw:Math.PI*.08,pitch:-.35,time:17.6},tValley:{p:[35,16,-175],yaw:.1,pitch:.12,time:10},tSummit:{p:[-60,300,-470],yaw:Math.PI*1.02,pitch:-.35,time:16},tStacks:{p:[-240,8,300],yaw:.15,pitch:-.05,time:16.5},tCove:{p:[-160,2.2,-30],yaw:1.35,pitch:-.08,time:10.5},tMorning:{p:[18,3,-60],yaw:.2,pitch:.05,time:7.2}};function Ze(e){window.__views=Object.keys(k),window.__pose=()=>{let t=e.camera,n=new b().setFromMatrixColumn(t.matrixWorld,2).negate(),r=e=>Math.round(e*100)/100;return JSON.stringify({p:[r(t.position.x),r(t.position.y),r(t.position.z)],yaw:r(Math.atan2(-n.x,-n.z)),pitch:r(Math.asin(n.y)),time:r(e.settings.timeOfDay)})},window.__view=t=>{let n=k[t];return n?(n.time!==void 0&&(e.settings.timeOfDay=n.time),e.setFreeCam&&e.setFreeCam(!0),e.fly.setPose(new b(...n.p),n.yaw,n.pitch),e.fly.velocity.set(0,0,0),t):`unknown view`}}var Qe=class{constructor({fft:e,query:i=null,count:o=12e3,box:s=8}){this.fft=e,this.box=s;let c=new r(1,1),l=new a;l.index=c.index,l.setAttribute(`position`,c.getAttribute(`position`)),l.setAttribute(`uv`,c.getAttribute(`uv`)),l.instanceCount=o,this.flashBlock=new t(`SnowFlash`,{pos:[`vec3f`,new b],on:[`f32`,0],dir:[`vec3f`,new b(0,0,-1)],col:[`vec3f`,new b],cone:[`vec2f`,new u(.99,.82)]},{label:`snow flash`});let d=new D({name:`snowFlash`,uniforms:this.flashBlock,uniformName:`snowFlash`,code:`
// spot profile shared by the shading, the beam and the snow: hot centre, soft edge, faint spill
// (LocalLights spotProfile)
fn snowSpotProfile( cd: f32, cosInner: f32, cosOuter: f32 ) -> f32 {
	let m = smoothstep( cosOuter, cosInner, cd );
	return max( m * m, smoothstep( cosOuter - 0.55, cosOuter, cd ) * 0.05 );
}
`}),f=``;for(let t=0;t<Math.min(2,e.cascades??2);t++)f+=`\tsway += textureSampleLevel( oceanDisplacement, smpLinearRepeat, p.xz / ocean.sizes[ ${t} ].x, ${t}, 3.0 ).xyz * exp( depth * ( - TWO_PI / ocean.sizes[ ${t} ].x ) );\n`;let p=[e.module,d];i&&i.module&&p.push(i.module);let m=new w({name:`MarineSnow`,lit:!1,modules:p,uniforms:{camPos:[`vec3f`,new b],snowOpacity:[`f32`,1],box:[`f32`,s]},varyings:{vFade:`f32`,vDepth:`f32`,vTorch:`vec3f`},vertex:`
	let id = f32( v.instance );
	let h = snowHash3( id * 0.7131 );
	let h2 = snowHash3( id * 1.3917 + 5.1 );
	let B = mat.box;
	// slow current + sinking, wrapped into the camera box
	let drift = vec3f( 0.05, - 0.012, 0.03 ) * frame.time + ( h2 - 0.5 ) * ( frame.time * 0.02 );
	let local = ( fract( h + drift / B - mat.camPos / B ) - 0.5 ) * B;
	var p = mat.camPos + local;
	// orbital sway from the passing swell (decays ~exp(-k z) with depth)
	let depth = max( frame.seaLevel - p.y, 0.0 );
	var sway = vec3f( 0.0 );
${f}	p += vec3f( sway.x, sway.y * 0.5, sway.z ) * 0.8;

	// camera-facing quad, 3-8 mm (a few flecks larger)
	let size = mix( 0.003, 0.008, h2.x * h2.x ) + select( 0.0, 0.008, h2.y > 0.98 );
	let pv0 = frame.view * vec4f( p, 1.0 );
	// fade in the box edges and right in front of the lens (by shrinking)
	let dist = length( local );
	var fade = smoothstep( B * 0.5, B * 0.3, dist ) * smoothstep( 0.08, 0.3, - pv0.z );
${i&&i.module?`	fade *= smoothstep( 0.0, 0.04, waterQueryHeightAtXZ( p.xz ) - p.y );
`:``}	// (view-space offset: along the camera's right / up axes in world space)
	let right = vec3f( frame.view[ 0 ][ 0 ], frame.view[ 1 ][ 0 ], frame.view[ 2 ][ 0 ] );
	let up = vec3f( frame.view[ 0 ][ 1 ], frame.view[ 1 ][ 1 ], frame.view[ 2 ][ 1 ] );
	let q = v.position.xy * size * fade;
	o.vFade = fade;
	o.vDepth = depth;
	// flashlight on the speck (per vertex): the backscatter sparkle of a diver's torch; the
	// view leg is attenuated by the underwater composite
	let tv = p - snowFlash.pos;
	let tr2 = max( dot( tv, tv ), 1e-4 );
	let tr = sqrt( tr2 );
	let tspot = snowSpotProfile( dot( tv / tr, snowFlash.dir ), snowFlash.cone.x, snowFlash.cone.y );
	let sigT = frame.waterAbsorption + frame.waterScattering;
	o.vTorch = snowFlash.col * exp( - sigT * tr ) * ( tspot / ( tr2 + 0.15 ) * snowFlash.on * 0.35 );
	// nearly still in the world: camera-only motion vectors (no previous position)
	v.useWorld = true;
	v.worldPos = p + right * q.x + up * q.y;
	v.worldNormal = - normalize( vec3f( frame.view[ 0 ][ 2 ], frame.view[ 1 ][ 2 ], frame.view[ 2 ][ 2 ] ) );
`,surface:`
	let r = length( in.uv - 0.5 ) * 2.0;
	if ( r > 1.0 || in.vs.vFade < 0.02 ) { discard; }
	// lit by the light that reaches this depth, slightly greenish-white (organic matter)
	let sigT = frame.waterAbsorption + frame.waterScattering;
	let light = ( frame.sunColor * 0.1 + frame.skyIrradiance * 1.2 ) * exp( - sigT * in.vs.vDepth );
	s.albedo = ( light + in.vs.vTorch ) * vec3f( 0.9, 1.0, 0.95 ) * mix( 1.3, 0.8, r ) * mat.snowOpacity;
	s.emissive = vec3f( 0.0 );
	s.alpha = 1.0;
`});m.modules.push(new D({name:`snowHash`,code:`
fn snowHash3( n: f32 ) -> vec3f { return fract( sin( vec3f( n, n + 17.13, n + 43.71 ) ) * vec3f( 43758.5453, 22578.1459, 19642.3490 ) ); }
`})),this.material=m,this.camPos=m.uniforms.camPos,this.opacity=m.uniforms.snowOpacity,this.mesh=new n(l,m),this.mesh.frustumCulled=!1,this.mesh.castShadow=!1,this.mesh.layers.set(S.OPAQUE),this.mesh.visible=!1,x(()=>import(`./game-DwGHaaOv.js`).then(e=>e.f).then(e=>{e.FLASH&&this.setFlash(e.FLASH)}),[],import.meta.url).catch(()=>{})}setFlash(e){let t=this.flashBlock.fields;for(let n of[`on`,`pos`,`dir`,`col`,`cone`])e[n]&&`value`in e[n]&&(t[n]=e[n])}update(e,t){this.mesh.visible=t,t&&this.camPos.value.copy(e.position)}},$e=12,et=8,A=e=>{let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:t+`.0`},tt=class{constructor({terrain:e,clouds:i=null,csm:a=null,reversedDepth:o=!0,count:s=3e3,box:c=12}){this.terrain=e,this.csm=a,this.box=c,this.reversedDepth=o,this.uniforms=new t(`AirMotesParams`,{camPos:[`vec3f`,new b],intensity:[`f32`,1],drift:[`vec2f`,new u]},{label:`airMotes`}),this.camPos=this.uniforms.fields.camPos,this.drift=this.uniforms.fields.drift,this.intensity=this.uniforms.fields.intensity,this.windScale=.25;let l=!!(e&&e.module),d=!!(i&&i.module),f=new D({name:`airMotesParams`,uniforms:this.uniforms,uniformName:`air`,code:`
fn airHash3( n: f32 ) -> vec3f { return fract( sin( vec3f( n, n + 17.13, n + 43.71 ) ) * vec3f( 43758.5453, 22578.1459, 19642.3490 ) ); }
// Henyey-Greenstein phase (1/sr)
fn airPhaseHG( cosT: f32, g: f32 ) -> f32 { return ( ( 1.0 - g * g ) / ( 4.0 * PI ) ) / pow( max( 1.0 + g * g - cosT * 2.0 * g, 1e-4 ), 1.5 ); }
`}),p=A(c),m=new w({name:`AirMotes`,modules:[f,l&&e.module,d&&(i.shadowModule||i.module)].filter(Boolean),lit:!1,transparent:!0,depthWrite:!0,depthTest:!0,side:`double`,blending:`premultiplied`,defines:{VELOCITY_OPAQUE:1},varyings:{vAirCol:`vec4f`,vAirUV:`vec2f`},vertex:`
	let id = f32( v.instance );
	let h = airHash3( id * 0.7131 + 0.37 );
	let h2 = airHash3( id * 1.3917 + 5.1 );
	let h3 = airHash3( id * 2.1733 + 11.7 );
	let isGnat = id < ${A(48)};
	let isSeed = id >= ${A(48)} && id < ${A(96)};
	let t = frame.time;
	let L = frame.sunDir;
	let Bx = ${p};

	// ---- where: wrapped around the camera. Gnats: a swarm home fixed in the world (no drift)
	let sid = floor( id / ${A($e)} );
	let hs = airHash3( sid * 3.917 + 1.3 );
	let home = select( h.xz, hs.xz, isGnat );
	let drift = select( air.drift, vec2f( 0.0 ), isGnat );
	let local = ( fract( home + ( drift - air.camPos.xz ) / Bx ) - 0.5 ) * Bx;
	let xz0 = air.camPos.xz + local;
	let ht = ${l?`terrainHeightAt( xz0 )`:`-90.0`};
	let hA = ht - frame.seaLevel;

	// ---- motion: slow swirl (two octaves, random phases) + wind; gnats dart in loops
	let ph = h3 * 6.2832;
	let w1 = h2 * 0.5 + 0.35; // rad/s
	let w2 = h2.zxy * 1.4 + 1.5;
	let A1 = vec3f( 0.45, 0.22, 0.45 ) * select( 1.0, 1.6, isSeed );
	let A2 = vec3f( 0.07, 0.05, 0.07 );
	let a1 = w1 * t + ph; let a2 = w2 * t + ph.zxy;
	let swirl = sin( a1 ) * A1 + sin( a2 ) * A2;
	let swirlV = cos( a1 ) * ( A1 * w1 ) + cos( a2 ) * ( A2 * w2 );
	let gw = h2 * 2.2 + 1.8;
	let gA = vec3f( 0.3, 0.2, 0.3 ) * ( h3.x * 0.6 + 0.6 );
	let g1 = gw * t + ph; let g2 = gw.zxy * ( t * 1.7 ) + ph.yzx;
	let gnatOff = ( h - 0.5 ) * vec3f( 0.9, 0.6, 0.9 ) + sin( g1 ) * gA + sin( g2 ) * ( gA * 0.45 );
	let gnatV = cos( g1 ) * ( gA * gw ) + cos( g2 ) * ( gA * 0.45 * gw.zxy * 1.7 );
	let off = select( swirl, gnatOff, isGnat );
	let windV = vec3f( frame.windDir.x, 0.0, frame.windDir.y ) * ( frame.windSpeed * ${A(this.windScale)} );
	let vel = select( swirlV + windV, gnatV, isGnat );

	// height above the ground (or the sea): mostly low down, seeds and gnats in the first metres
	let ground = max( ht, frame.seaLevel + 0.25 );
	let yMote = pow( h.y, 1.8 ) * 6.5 + 0.2;
	let ySeed = h.y * 2.5 + 0.3;
	let yGnat = hs.y * 1.4 + 0.8;
	let y = ground + select( select( yMote, ySeed, isSeed ), yGnat, isGnat );
	let p = vec3f( xz0.x, y, xz0.y ) + off;

	// ---- how many live here: most over the beach and the plants, very few far out over the sea,
	// fewer at night; gnats only inland over the vegetation, in a few places (per world tile)
	let land = smoothstep( 0.3, 1.5, hA );
	let shore = smoothstep( -7.0, -2.0, hA );
	let day = 1.0 - frame.night * 0.75;
	let tile = floor( xz0 / Bx );
	let tileHash = fract( sin( dot( tile, vec2f( 12.9898, 78.233 ) ) + sid * 7.31 ) * 43758.5453 );
	let dMote = max( max( land * 0.85, shore ), 0.06 ) * day;
	let dSeed = land * day;
	let dGnat = smoothstep( 1.5, 4.0, hA ) * select( 0.0, 1.0, tileHash < 0.3 ) * ( 1.0 - frame.night );
	let density = select( select( dMote, dSeed, isSeed ), dGnat, isGnat );
	let keep = sat( ( density - select( h3.y, 0.5, isGnat ) ) * 8.0 );

	// ---- what: salt aerosol near the surf / over the sea, dust and pollen over the land
	let salt = smoothstep( 0.8, -0.5, hA );
	// (the size of what catches the eye in film: lint, pollen clumps, bits of plant, sea salt crystals)
	let rMote = mix( 0.00015, 0.0005, h2.x * h2.x ) * mix( 1.0, 0.6, salt ) * select( 1.0, 2.2, h2.y > 0.96 );
	let r = select( select( rMote, mix( 0.0025, 0.0045, h2.x ), isSeed ), mix( 0.0008, 0.0011, h2.x ), isGnat );

	// ---- lighting (per particle): forward-scattering phase, sun visibility at the particle
	let toCam = frame.cameraPos - p;
	let dist = max( length( toCam ), 0.05 );
	let Vd = toCam / dist;
	let cosT = - dot( Vd, L ); // 1 = looking toward the sun through the particle
	var vis = select( 1.0, sunShadowCascadeHard( p, 0 ), shadowParams.enabled > 0.5 );
${d?`	vis *= cloudsShadow( p.xz );`:``}
${l?`	vis *= terrainSunShadowAt( p );`:``}
	let sun = frame.sunColor * vis;
	// diffraction + refraction: a strong forward lobe with a narrow glint core, a weak broad part
	// (the broad part keeps sunlit motes faintly visible from the side against shade)
	let phDust = airPhaseHG( cosT, 0.93 ) * 0.22 + airPhaseHG( cosT, 0.7 ) * 0.43 + airPhaseHG( cosT, 0.15 ) * 0.35;
	let phSalt = airPhaseHG( cosT, 0.93 ) * 0.35 + airPhaseHG( cosT, 0.75 ) * 0.5 + airPhaseHG( cosT, 0.2 ) * 0.15;
	let phMote = mix( phDust, phSalt, salt );
	let albMote = mix( vec3f( 0.95, 0.85, 0.66 ), vec3f( 1.0 ), salt );
	let cMote = albMote * ( sun * phMote + frame.skyIrradiance * 0.2 );
	// seed tufts: white fluff, diffuse from any side plus a forward glow
	let cSeed = sun * ( airPhaseHG( cosT, 0.55 ) * 0.8 + 0.05 ) + frame.skyIrradiance * 0.35;
	// gnats: dark bodies (specks against the sky), wings that catch the light when backlit
	let cGnat = sun * ( airPhaseHG( cosT, 0.9 ) * 0.12 ) + frame.skyIrradiance * 0.02;
	let col = select( select( cMote, cSeed, isSeed ), cGnat, isGnat );

	// ---- footprint: at least ~1.2 px wide, opacity = the real particle's coverage of it
	let p11 = frame.proj[ 1 ][ 1 ];
	let pixel = dist * 2.0 / ( p11 * frame.resolution.y );
	let size = max( r, pixel * 1.2 );
	// (x VISIBILITY: in film these read larger than they are, defocused and bloomed)
	let rs = r / size;
	let cover = min( rs * rs * ${A(3.5*et)}, 1.0 );
	// fades: box edges (before the wrap), right in front of the lens, near the water surface
	let edge = smoothstep( Bx * 0.5, Bx * 0.36, max( abs( p.x - air.camPos.x ), abs( p.z - air.camPos.z ) ) );
	let fade = edge * smoothstep( Bx * 0.5, Bx * 0.3, dist ) * smoothstep( 0.12, 0.5, dist ) * smoothstep( 0.25, 0.9, p.y - frame.seaLevel );
	let a = cover * fade * keep * air.intensity;

	// camera-facing quad
	let right = normalize( cross( vec3f( 0.0, 1.0, 0.0 ), Vd ) + vec3f( 1e-5, 0.0, 0.0 ) );
	let up = cross( Vd, right );
	let corner = v.position.xy; // plane is 2 x 2: half-width = size
	let world = p + right * ( corner.x * size ) + up * ( corner.y * size );

	o.vAirCol = vec4f( col, a );
	o.vAirUV = corner;
	// nothing to draw: collapse the quad off-screen
	v.useWorld = true;
	v.worldPos = select( vec3f( 0.0, -1e5, 0.0 ), world, a > 2e-4 );
	v.worldNormal = Vd;
	// own motion over the last frame (the template adds the camera's)
	v.prevWorldPos = v.worldPos - vel * frame.dt;
`,surface:`
	let uvq = in.vs.vAirUV;
	let g = exp( dot( uvq, uvq ) * -3.5 );
	let a = min( in.vs.vAirCol.w * g / 0.65, 1.0 );
	if ( g < 0.35 || a < 0.003 ) { discard; }
	s.albedo = in.vs.vAirCol.rgb * a;
	s.emissive = vec3f( 0.0 );
	s.alpha = a;
`,output:`r.color = vec4f( s.albedo, s.alpha );`}),h=new r(2,2);h.instanceCount=s,this.material=m,this.mesh=new n(h,m),this.mesh.name=`AirMotes`,this.mesh.frustumCulled=!1,this.mesh.castShadow=!1,this.mesh.receiveShadow=!1,this.mesh.renderOrder=21,this.mesh.layers.set(S.TRANSPARENT)}update(e,t,n=0){let r=this.intensity.value>0&&t.position.y>n;if(this.mesh.visible=r,!r)return;this.camPos.value.copy(t.position);let i=h.windSpeed.value*this.windScale*e,a=this.drift.value;a.x=(a.x+h.windDir.value.x*i)%this.box,a.y=(a.y+h.windDir.value.y*i)%this.box}},j=[0,0,0,0],M=16,N=2500,nt=900,rt=6e4,P=8,it=[.9,.97,1],at=3.5,F={sigma:15e-5,H:110},I={sigma:32e-6,H:1400},L=e=>{let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:t+`.0`},ot=new D({name:`haze-shadow-hard`,deps:[O],code:`
fn sunShadowHard( P: vec3f ) -> f32 {
	if ( shadowParams.enabled < 0.5 ) { return 1.0; }
	let dist = dot( P - frame.cameraPos, - vec3f( frame.view[ 0 ][ 2 ], frame.view[ 1 ][ 2 ], frame.view[ 2 ][ 2 ] ) );
	let c = shadowCascadeOf( dist );
	if ( c < 0 ) { return 1.0; }
	let sc = shadowParams.matrices[ c ] * vec4f( P, 1.0 );
	let uvz = vec3f( sc.x * 0.5 + 0.5, 0.5 - sc.y * 0.5, sc.z );
	if ( any( uvz.xy < vec2f( 0.0 ) ) || any( uvz.xy > vec2f( 1.0 ) ) || uvz.z > 1.0 ) { return 1.0; }
	return select( 1.0, 0.0, _shadowDepth( uvz.xy, c ) < uvz.z - 2e-5 );
}
`}),st=class{constructor({depthTexture:e,underwater:n,atmosphere:r,sky:a=null,clouds:o=null,terrain:s=null,csm:c=null}){this.depthTexture=e,this.uw=n,this.atmosphere=r,this.sky=a,this.clouds=o,this.terrain=s,this.csm=c,this.uniforms=new t(`HazeParams`,{density:[`f32`,1.6],shafts:[`f32`,1],enabled:[`f32`,1],frame:[`f32`,0],sunUV:[`vec2f`,new u(.5,.5)],ssFade:[`f32`,0],hasMedium:[`f32`,0],histValid:[`f32`,0]},{label:`haze`});let l=this.uniforms.fields;this.density=l.density,this.shafts=l.shafts,this.enabled=l.enabled,this.frame=l.frame,this.sunUV=l.sunUV,this.ssFade=l.ssFade,this.mediumTexture=null,this.low=new i(1,1,{colors:[`rgba16float`],label:`hazeShafts`}),this.hist=[0,1].map(e=>new i(1,1,{colors:[`rgba16float`],label:`hazeShaftsHistory`+e})),this._hc=0,this._histValid=!1,this.ssTargets=[0,1,2,3].map(e=>new i(1,1,{colors:[`r16float`],label:`hazeSS`+e})),this.ssShafts=this.ssTargets[3],this.godRays=!0,this.scale=1,this._module=null,this._passes=null}setScale(e){this.scale=e}setSize(e,t){let n=this.scale;this.low.setSize(Math.round(e*.5*n),Math.round(t*.5*n));for(let r of this.hist)r.setSize(Math.round(e*.5*n),Math.round(t*.5*n));this._histValid=!1;for(let r of this.ssTargets)r.setSize(Math.round(e*.25*n),Math.round(t*.25*n))}update(){this.frame.value=(this.frame.value+1)%1024;let e=this.uw.camWorld.value.elements,t=h.sunDir.value,n=this.uw.proj.value,r=e[0]*t.x+e[1]*t.y+e[2]*t.z,i=e[4]*t.x+e[5]*t.y+e[6]*t.z,a=e[8]*t.x+e[9]*t.y+e[10]*t.z,o=p.smoothstep,s=0;if(a<-.02){let e=.5+.5*(r/-a)*n.x,c=.5-.5*(i/-a)*n.y;this.sunUV.value.set(e,c),s=(1-o(Math.max(Math.abs(e-.5),Math.abs(c-.5)),.6,1.15))*o(-a,.02,.25)*(1-o(t.y,.3,.75))}(h.cameraUnderwater.value>.5||this.enabled.value<.5||this.shafts.value<=0||!this.godRays)&&(s=0),this.ssFade.value=s,this.uniforms.fields.hasMedium.value=+!!this.mediumTexture}render(){this._passes||this._build();let e=this._passes;e.march.render({colorViews:[this.low.texture],clear:j});let t=this.enabled.value>.5&&this.shafts.value>0;if(this.uniforms.fields.histValid.value=this._histValid&&t?1:0,e.temporal[this._hc].render({colorViews:[this.hist[1-this._hc].texture],clear:j}),this._hc=1-this._hc,this._histValid=t,this.ssFade.value>.001){e.mask.render({colorViews:[this.ssTargets[0].texture],clear:j});for(let t=0;t<3;t++)e.blur[t].render({colorViews:[this.ssTargets[t+1].texture],clear:j})}}_deps(){let t=O.code.includes(`fn sunShadowHard`)?O:ot;return[e,this.uw.module,this.atmosphere&&this.atmosphere.module,this.sky&&this.sky.module,this.clouds&&this.clouds.module,this.terrain&&this.terrain.module,t]}_defines(){return{HZ_CLOUDS:this.clouds&&this.clouds.module?1:0,HZ_TERRAIN:this.terrain&&this.terrain.module?1:0,HZ_MOON:this.sky&&this.sky.module?1:0}}get module(){return this._module||=new D({name:`haze`,deps:this._deps(),uniforms:this.uniforms,uniformName:`hazeParams`,bindings:{hazeDepth:{texture:()=>this.depthTexture}},code:`
const HZ_MARINE_SIGMA: f32 = ${L(F.sigma)};
const HZ_MARINE_H: f32 = ${L(F.H)};
const HZ_AEROSOL_SIGMA: f32 = ${L(I.sigma)};
const HZ_AEROSOL_H: f32 = ${L(I.H)};
const HZ_FAR_CLAMP: f32 = ${L(rt)};
const HZ_NEAR: f32 = ${L(nt)};

// optical depth of one exponential layer from height hc along a ray with direction y component
// vy over distance d
fn hazeLayerDepth( sigma: f32, H: f32, hc: f32, vy: f32, d: f32 ) -> f32 {
	let base = exp( hc / - H ) * sigma;
	let k = vy * d / H;
	let fk = select( H * ( 1.0 - exp( - k ) ) / vy, d, abs( k ) < 1e-3 );
	return base * fk;
}

// unshadowed in-scatter depth of both layers from height hc along a ray (direction y component vy)
// over distance d: 1 - their transmittance
fn hazeInScatter( hc: f32, vy: f32, d: f32 ) -> f32 {
	return 1.0 - exp( - ( hazeLayerDepth( HZ_MARINE_SIGMA, HZ_MARINE_H, hc, vy, d ) + hazeLayerDepth( HZ_AEROSOL_SIGMA, HZ_AEROSOL_H, hc, vy, d ) ) * hazeParams.density );
}

// Cornette-Shanks (strong forward lobe) plus a little isotropic scattering
// (a softer lobe than coastal aerosol's ~0.76: toward the sun the haze glared over everything
// in front of it and washed distant foliage out to white)
fn hazePhase( cosT: f32 ) -> f32 {
	let g = 0.62; let g2 = g * g;
	let cs = 3.0 * ( 1.0 - g2 ) / ( 8.0 * PI * ( 2.0 + g2 ) ) * ( cosT * cosT + 1.0 ) / pow( max( 1.0 + g2 - cosT * 2.0 * g, 1e-4 ), 1.5 );
	return cs * 0.7 + 0.3 / ( 4.0 * PI );
}

struct HazeRay { dist: f32, dir: vec3f, sky: bool, rayLen: f32 };

// view distance of the pixel (reversed-Z depth, sky = 0) and its world direction
fn hazeRay( uv: vec2f ) -> HazeRay {
	let size = vec2f( textureDimensions( hazeDepth ) );
	let d = textureLoad( hazeDepth, vec2i( clamp( uv, vec2f( 0.0 ), vec2f( 0.9999 ) ) * size ), 0 );
	let ray = underwaterViewRay( uv );
	var r: HazeRay;
	r.rayLen = length( ray );
	r.sky = d < 1e-7;
	r.dist = select( min( - underwaterViewZ( max( d, 1e-9 ) ) * r.rayLen, HZ_FAR_CLAMP ), HZ_FAR_CLAMP, r.sky );
	r.dir = normalize( ( underwaterParams.camWorld * vec4f( ray, 0.0 ) ).xyz );
	return r;
}

// the march's hill shadow: terrainSunShadowAt with one filtered fetch instead of four loads (the
// texture is half float, filterable; the materials keep the loads: they are short of samplers)
fn hazeTerrainSun( P: vec3f ) -> f32 {
#if HZ_TERRAIN
	let s = textureSampleLevel( terrainSunShadowTex, smpLinearClamp, terrainUvOf( P.xz ), 0.0 );
	let w = s.y * 0.012 + 0.35;
	return mix( 1.0, smoothstep( -w, w, P.y - s.x ), terrainParams.sunBaked );
#else
	return 1.0;
#endif
}

// the march's sun visibility after the shadow map (hills, clouds), only where light is left
fn hazeVisibilityRest( P: vec3f, v0: f32 ) -> f32 {
	var v = v0;
#if HZ_TERRAIN
	if ( v > 0.0 ) { v *= hazeTerrainSun( P ); }
#endif
#if HZ_CLOUDS
	if ( v > 0.0 ) {
		let L = frame.sunDir;
		let g = P.xz - L.xz * ( max( P.y, 0.0 ) / max( L.y, 0.08 ) );
		v *= cloudsShadow( g );
	}
#endif
	return v;
}

// sun visibility at world position P: shadow cascades, hills, clouds
fn hazeVisibility( P: vec3f ) -> f32 {
	// (each lookup only where the ones before left some light)
	var v = sunShadowHard( P );
#if HZ_TERRAIN
	if ( v > 0.0 ) { v *= terrainSunShadowAt( P ); }
#endif
#if HZ_CLOUDS
	if ( v > 0.0 ) {
		// the cloud shadow map is the ground's shadow along the key light: follow the light down
		let L = frame.sunDir;
		let g = P.xz - L.xz * ( max( P.y, 0.0 ) / max( L.y, 0.08 ) );
		v *= cloudsShadow( g );
	}
#endif
	return v;
}

`}),this._module}get compositeModule(){return this._compositeModule||=new D({name:`haze-composite`,deps:[this.module],bindings:{hazeLow:{texture:()=>this.hist[this._hc].texture},hazeSS:{texture:()=>this.ssShafts.texture},hazeMedium:{texture:()=>this.mediumTexture||this.low.texture}},code:`
// c: the scene colour at uv. Returns the hazed colour.
//   geometry: c T + (1 - T) fog (1 - fSun (1 - h)) + (1 - h) E p(θ) lit - h fSun fog (all - lit)
//   sky:      c - fSun fog (all - lit)
// fog: sky radiance just above the horizon in the view direction; fSun: its sunlit share (phase
// weighted); lit / all: shadowed / unshadowed in-scatter depth from the march; h: 0 near the
// camera (explicit, shadowed sun single scattering: bright shafts) -> 1 far away and for the sky
// (only the shadowed share of the sky-coloured haze is removed: consistent with the sky)
fn hazeApply( uv: vec2f, c: vec4f ) -> vec4f {
	var out = c.rgb;
	let isActive = hazeParams.enabled > 0.5 && frame.cameraUnderwater < 0.5;
	if ( isActive ) {
		var inAir = 1.0;
		if ( hazeParams.hasMedium > 0.5 ) {
			let ms = vec2i( textureDimensions( hazeMedium ) );
			inAir = select( 1.0, 0.0, textureLoad( hazeMedium, clamp( vec2i( uv * vec2f( ms ) ), vec2i( 0 ), ms - 1 ), 0 ).r > 0.5 );
		}
		if ( inAir > 0.5 ) {
			let R = hazeRay( uv );
			let dist = R.dist; let dir = R.dir; let sky = R.sky;
			let camH = max( underwaterParams.camPos.y - frame.seaLevel, 0.0 );

			// the haze looks like the sky just above the horizon in this direction
			let vh = normalize( vec3f( dir.x, max( dir.y, 0.02 ), dir.z ) );
			var fog = atmosphereSkyLuminance( vh );
#if HZ_MOON
			fog += skyMoonSky( vh );
#endif

			// sun (moon) light scattered toward the eye, and its share of the haze radiance
			let Ep = frame.sunColor * hazePhase( dot( dir, frame.sunDir ) );
			let eL = luminance( Ep );
			let fSun = eL / ( eL + luminance( frame.skyIrradiance ) + 1e-5 ) * min( hazeParams.shafts, 1.0 );
			let h = select( smoothstep( 0.0, HZ_NEAR, dist ), 1.0, sky );

			// ---- aerial perspective / marine haze on geometry (the water surface included)
			if ( ! sky ) {
				let tau = ( hazeLayerDepth( HZ_MARINE_SIGMA, HZ_MARINE_H, camH, dir.y, dist ) + hazeLayerDepth( HZ_AEROSOL_SIGMA, HZ_AEROSOL_H, camH, dir.y, dist ) ) * hazeParams.density;
				let T = exp( - tau );
				out = out * T + fog * ( 1.0 - T ) * ( 1.0 - fSun * ( 1.0 - h ) );
			}

			// ---- sun shafts: depth-aware upsample of the half resolution march
			if ( hazeParams.shafts > 0.0 ) {
				let ls = vec2i( textureDimensions( hazeLow ) );
				let pa = uv * vec2f( ls ) - 0.5;
				let i0 = floor( pa );
				let fr = pa - i0;
				var acc = vec2f( 0.0 );
				var wSum = 1e-6;
				for ( var k = 0; k < 4; k++ ) {
					let o = vec2i( k & 1, k >> 1u );
					let s = textureLoad( hazeLow, clamp( vec2i( i0 ) + o, vec2i( 0 ), ls - 1 ), 0 );
					let wb = select( 1.0 - fr.x, fr.x, o.x == 1 ) * select( 1.0 - fr.y, fr.y, o.y == 1 );
					let rel = abs( s.z - dist ) / max( dist, 0.5 );
					let wd = 1.0 / pow2( rel * 10.0 + 1.0 );
					let wt = wb * wd + 1e-5;
					acc += s.xy * wt;
					wSum += wt;
				}
				// The upsample carries the lit share of the in-scatter and the march's ratio to the exact
				// in-scatter; the exact in-scatter is then taken over this pixel's own ray. Upsampling the
				// in-scatter itself gave a thin frond in front of the low sun, whose half resolution
				// neighbours all lie far behind it, their long rays' in-scatter: bright, flickering specks.
				let sh = acc / wSum;
				let all = sh.y * hazeInScatter( camH, dir.y, min( dist, ${L(N)} ) );
				let lit = sat( sh.x ) * all;
				let near = Ep * lit * ( 1.0 - h ) * hazeParams.shafts;
				let deficit = fog * fSun * ( all - lit ) * h;
				out = max( out + near - deficit, vec3f( 0.0 ) );
			}

			// ---- screen-space god rays: sun colour x phase x the near air's haze depth
			if ( hazeParams.ssFade > 0.001 ) {
				let rays = textureSampleLevel( hazeSS, smpLinearClamp, uv, 0.0 ).r;
				let k = 1.0 - exp( - HZ_MARINE_SIGMA * 300.0 * hazeParams.density );
				out += Ep * rays * k * hazeParams.shafts * hazeParams.ssFade * ${L(at)};
			}
		}
	}
	return vec4f( out, c.a );
}
`}),this._compositeModule}_build(){let e=this.module,t=this._defines(),n=new s({label:`haze march`,modules:[e],defines:t,colorFormats:[`rgba16float`],code:`
fn fragment( in: FSIn ) -> vec4f {
	let uv = in.uv;
	let R = hazeRay( uv );
	var out = vec4f( 0.0, 0.0, R.dist, 1.0 );
	if ( hazeParams.enabled > 0.5 && frame.cameraUnderwater < 0.5 && hazeParams.shafts > 0.0 ) {
		let cam = underwaterParams.camPos;
		let tMax = min( R.dist, ${L(N)} );
		// interleaved gradient noise, decorrelated per frame (golden ratio sequence)
		let jitter = fract( interleavedGradientNoise( in.pos.xy ) + hazeParams.frame * 0.61803398875 );
		let sigM = HZ_MARINE_SIGMA * hazeParams.density;
		let sigA = HZ_AEROSOL_SIGMA * hazeParams.density;
		var lit = 0.0; var all = 0.0; var tau = 0.0; var tPrev = 0.0;
		// the ray in each cascade's light space is linear in t: its end points, once
		let fwd = - vec3f( frame.view[ 0 ][ 2 ], frame.view[ 1 ][ 2 ], frame.view[ 2 ][ 2 ] );
		var sc0: array<vec4f, 4>; var scd: array<vec4f, 4>;
		for ( var c = 0; c < i32( shadowParams.count ); c++ ) {
			sc0[ c ] = shadowParams.matrices[ c ] * vec4f( cam, 1.0 );
			scd[ c ] = shadowParams.matrices[ c ] * vec4f( R.dir, 0.0 );
		}
		for ( var i = 0; i < ${M}; i++ ) {
			// quadratic spacing: dense near the camera (palm and pier shafts), sparse far out (clouds, hills)
			let u = ( f32( i ) + jitter ) / ${L(M)};
			let t = u * u * tMax;
			let dt = u * ${L(2/M)} * tMax;
			let P = cam + R.dir * t;
			let h = max( P.y - frame.seaLevel, 0.0 );
			let sig = exp( h / - HZ_MARINE_H ) * sigM + exp( h / - HZ_AEROSOL_H ) * sigA;
			tau += sig * ( t - tPrev );
			tPrev = t;
			let Tr = exp( - tau );
			let w = sig * Tr * dt;
			// sunShadowHard( P ) with the hoisted light-space ray
			var v = 1.0;
			if ( shadowParams.enabled > 0.5 ) {
				let c = shadowCascadeOf( dot( P - frame.cameraPos, fwd ) );
				if ( c >= 0 ) {
					let sc = sc0[ c ] + scd[ c ] * t;
					let suv = vec2f( sc.x * 0.5 + 0.5, 0.5 - sc.y * 0.5 );
					if ( ! ( any( suv <= vec2f( 0.0 ) ) || any( suv >= vec2f( 1.0 ) ) || sc.z > 1.0 ) ) {
						v = select( 0.0, 1.0, sc.z - 2e-5 <= _shadowDepth( suv, c ) );
					}
				}
			}
			lit += w * hazeVisibilityRest( P, v );
			all += w;
		}
		// The lit share of the in-scatter (0..1) and the ratio of the marched in-scatter to its exact
		// value over this ray: both smooth across depth edges, unlike the in-scatter itself, which
		// grows with the distance (see the composite)
		let exact = hazeInScatter( max( cam.y - frame.seaLevel, 0.0 ), R.dir.y, tMax );
		out = vec4f( lit / max( all, 1e-12 ), all / max( exact, 1e-12 ), R.dist, 1.0 );
	}
	return out;
}
`}),r=new s({label:`haze sun mask`,modules:[e],defines:t,colorFormats:[`r16float`],code:`
fn fragment( in: FSIn ) -> vec4f {
	var out = vec4f( 0.0 );
	if ( hazeParams.ssFade > 0.001 ) {
		let uv = in.uv;
		let dir = underwaterWorldDir( uv );
#if HZ_CLOUDS
		let cloudT = cloudsSunTransmittance( cloudsSampleView( dir ).a );
#else
		let cloudT = 1.0;
#endif
		let size = vec2f( textureDimensions( hazeDepth ) );
		let d = textureLoad( hazeDepth, vec2i( clamp( uv, vec2f( 0.0 ), vec2f( 0.9999 ) ) * size ), 0 );
		let c = dot( dir, frame.sunDir );
		let glow = exp( ( c - 1.0 ) * 600.0 ) + exp( ( c - 1.0 ) * 50.0 ) * 0.25;
		out = vec4f( select( 0.0, glow * cloudT, d < 1e-7 ), 0.0, 0.0, 1.0 );
	}
	return out;
}
`}),i=[0,1,2].map(t=>{let n=.95/P**+t,r=it[t],i=``,a=0;for(let e=0;e<P;e++){let t=r**+e;i+=`\t\tacc += textureSampleLevel( hzSrc, smpLinearClamp, uv + step * ( ${L(e)} + jit ), 0.0 ).r * ${L(t)};\n`,a+=t}return new s({label:`haze god rays `+t,modules:[e],bindings:{hzSrc:{texture:()=>this.ssTargets[t].texture}},colorFormats:[`r16float`],code:`
fn fragment( in: FSIn ) -> vec4f {
	var out = vec4f( 0.0 );
	if ( hazeParams.ssFade > 0.001 ) {
		let uv = in.uv;
		let step = ( hazeParams.sunUV - uv ) * ${L(n/P)};
		// taps shifted by a per pixel, per frame fraction of a step: the fixed taps drew hard radial
		// streaks through cloud gaps and foliage; jittered, the temporal resolve blends them
		// (centred on 0: the average over frames keeps the fixed taps' result)
		let jit = fract( interleavedGradientNoise( in.pos.xy ) + hazeParams.frame * 0.61803398875 + ${L(t*.37)} ) - 0.5;
		var acc = 0.0;
${i}
		out = vec4f( acc / ${L(a)}, 0.0, 0.0, 1.0 );
	}
	return out;
}
`})}),a=[0,1].map(n=>new s({label:`haze shafts temporal`,modules:[e],defines:t,bindings:{hzCur:{texture:()=>this.low.texture},hzPrev:{texture:()=>this.hist[n].texture}},colorFormats:[`rgba16float`],code:`
fn fragment( in: FSIn ) -> vec4f {
	let size = vec2i( textureDimensions( hzCur ) );
	let p = vec2i( in.pos.xy );
	let cur = textureLoad( hzCur, p, 0 );
	var out = cur;
	if ( hazeParams.histValid > 0.5 ) {
		var lo = cur.xy; var hi = cur.xy;
		for ( var k = 0; k < 9; k++ ) {
			let s = textureLoad( hzCur, clamp( p + vec2i( k % 3 - 1, k / 3 - 1 ), vec2i( 0 ), size - 1 ), 0 ).xy;
			lo = min( lo, s ); hi = max( hi, s );
		}
		let R = hazeRay( in.uv );
		let world = underwaterParams.camPos + R.dir * cur.z;
		let clip = frame.prevViewProjNoJitter * vec4f( world, 1.0 );
		if ( clip.w > 1e-4 ) {
			let puv = clip.xy / clip.w * vec2f( 0.5, -0.5 ) + 0.5;
			if ( all( puv >= vec2f( 0.0 ) ) && all( puv <= vec2f( 1.0 ) ) ) {
				let prev = textureSampleLevel( hzPrev, smpLinearClamp, puv, 0.0 );
				let expect = length( world - frame.prevCameraPos );
				if ( abs( prev.z - expect ) < expect * 0.05 + 0.3 ) {
					out = vec4f( mix( clamp( prev.xy, lo, hi ), cur.xy, 0.12 ), cur.z, 1.0 );
				}
			}
		}
	}
	return out;
}
`}));this._passes={march:n,mask:r,blur:i,temporal:a}}},R={surf_far:{file:`surf_far.ogg`,loop:!0,lufs:-23},wind:{file:`wind.ogg`,loop:!0,lufs:-23.6},palms:{file:`palms.ogg`,loop:!0,lufs:-23.3},crickets:{file:`crickets.ogg`,loop:!0,lufs:-23},pier_lap:{file:`pier_lap.ogg`,loop:!0,lufs:-30.7},under_reef:{file:`under_reef.ogg`,loop:!0,lufs:-23},boat_engine:{file:`boat_engine.ogg`,loop:!0,lufs:-23},boat_lap:{file:`boat_lap.ogg`,loop:!0,lufs:-32.2},boat_rush:{file:`boat_rush.ogg`,loop:!0,lufs:-23.4},birds_dawn:{file:`birds_dawn.ogg`,loop:!0,lufs:-23.3},whale_song:{file:`whale_song.ogg`,loop:!0,lufs:-25.5},step_sand:{file:`step_sand.ogg`,slices:[[.08,.191],[.351,.3153],[.7463,.2237],[1.05,.516],[1.646,.436]],lufs:[-25,-25.4,-27,-22.5,-19.8]},step_wetsand:{file:`step_wetsand.ogg`,slices:[[.08,.171],[.331,.376],[.787,.226],[1.093,.246],[1.419,.221]],lufs:[-27.4,-19.6,-21.7,-20.9,-20.1]},surf_crash:{file:`surf_crash.ogg`,slices:[[.08,3.254],[3.414,2.504],[5.998,2.554],[8.632,1.304],[10.016,2.804],[12.9,2.204],[15.184,2.7493]],lufs:[-13,-13.4,-14.1,-17,-13,-14,-12.7]},surf_wash:{file:`surf_wash.ogg`,slices:[[.08,1.404],[1.564,2.054],[3.698,1.504],[5.282,1.354],[6.716,1.904],[8.7,1.154]],lufs:[-12.4,-11.3,-16.5,-13.7,-14.5,-22.3]},surf_backwash:{file:`surf_backwash.ogg`,slices:[[.08,1.804],[1.964,1.904],[3.948,3.804],[7.832,2.254],[10.166,2.394],[12.64,2.404]],lufs:[-13.1,-17.7,-22.1,-16.6,-14.4,-15.9]},step_wood:{file:`step_wood.ogg`,slices:[[.08,.4267],[.5867,.424],[1.0907,.424],[1.5947,.417],[2.0917,.4326]],lufs:[-22.5,-20.9,-20.8,-20.2,-20.8]},step_water:{file:`step_water.ogg`,slices:[[.08,.854],[1.014,.704],[1.798,.624],[2.502,.624],[3.206,.854]],lufs:[-17.5,-16,-19.5,-23,-14.9]},step_grass:{file:`step_grass.ogg`,slices:[[.08,.304],[.464,.3553],[.8993,.284],[1.2633,.254],[1.5973,.2473]],lufs:[-20.7,-18,-19.3,-19.5,-18.6]},step_rock:{file:`step_rock.ogg`,slices:[[.08,.504],[.664,.504],[1.248,.504],[1.832,.504],[2.416,.504]],lufs:[-27.1,-24.8,-24.7,-24.8,-25.6]},swim:{file:`swim.ogg`,slices:[[.08,.754],[.914,.5547],[1.5487,.604],[2.2327,.804]],lufs:[-18.5,-21.2,-15.6,-23.2]},uw_swim:{file:`uw_swim.ogg`,slices:[[.08,.626],[.786,.836],[1.702,.786],[2.568,1.1053]],lufs:[-16,-23.9,-25.6,-18.6]},submerge:{file:`submerge.ogg`,slices:[[.08,.804],[.964,.754]],lufs:[-24.7,-26.6]},emerge:{file:`emerge.ogg`,slices:[[.08,.904]],lufs:[-18.8]},splash:{file:`splash.ogg`,slices:[[.08,1.604],[1.764,2.2067],[4.0507,2.2133],[6.344,1.906]],lufs:[-19,-18,-14.1,-15.5]},hull_slap:{file:`hull_slap.ogg`,slices:[[.08,.554],[.714,.754],[1.548,.404],[2.032,.5087],[2.6207,.406]],lufs:[-20.7,-18.4,-20.2,-17.7,-16.4]},gull:{file:`gull.ogg`,slices:[[.08,1.001],[1.161,1.404],[2.645,.904],[3.629,1.114],[4.823,1.044],[5.947,.5267]],lufs:[-15.9,-16.2,-18.1,-11.8,-12.8,-12.8]},bird_forest:{file:`bird_forest.ogg`,slices:[[.08,1.47],[1.63,1.45],[3.16,1.23],[4.47,1.59],[6.14,1.55],[7.77,1.38],[9.23,1.16],[10.47,1.3],[11.85,1.12],[13.05,1.45],[14.58,1.99],[16.65,1.2],[17.93,1.06]],lufs:[-12.8,-12,-10.9,-11.8,-12,-11.3,-11.9,-13.4,-13.7,-11.9,-7.7,-12.1,-11]},bird_dove:{file:`bird_dove.ogg`,slices:[[.08,3.12],[3.28,3.18],[6.54,3.13],[9.75,3.36],[13.19,3.31]],lufs:[-7.7,-7.3,-7.2,-7.4,-7.6]},tern:{file:`tern.ogg`,slices:[[.08,2.1097],[2.2697,1.85],[4.1997,2.4098],[6.6894,1.3657],[8.1351,1.02],[9.2351,1.99]],lufs:[-9.8,-10.7,-12.4,-12,-9,-12.9]},whale_blow:{file:`whale_blow.ogg`,slices:[[.08,2.0057],[2.1657,1.3331],[3.5789,1.5137]],lufs:[-13.3,-14.2,-14.4]},big_splash:{file:`big_splash.ogg`,slices:[[.08,2.1477],[2.3077,1.7777]],lufs:[-15.6,-18.7]},reel_wind:{file:`reel_wind.ogg`,loop:!0,lufs:-23},reel_drag:{file:`reel_drag.ogg`,loop:!0,lufs:-22.6},line_strain:{file:`line_strain.ogg`,loop:!0,lufs:-24.4},rod_swish:{file:`rod_swish.ogg`,slices:[[.08,.404],[.564,.4453],[1.0893,.604],[1.7733,.424],[2.2773,.604]],lufs:[-18.3,-22.1,-20.9,-18.4,-16]},bail_click:{file:`bail_click.ogg`,slices:[[.08,.164],[.324,.174],[.578,.144],[.802,.184]],lufs:[-30,-29.8,-31.1,-29.3]},line_out:{file:`line_out.ogg`,slices:[[.08,.644]],lufs:[-15.9]},plop:{file:`plop.ogg`,slices:[[.08,.624],[.784,.264]],lufs:[-21.4,-20.7]},line_snap:{file:`line_snap.ogg`,slices:[[.08,.554],[.714,.504],[1.298,.504],[1.882,.504]],lufs:[-17.9,-23.4,-20.8,-23.2]},fish_splash:{file:`fish_splash.ogg`,slices:[[.08,.464],[.624,.324],[1.028,.504],[1.612,1.204],[2.896,1.304]],lufs:[-16,-14.2,-16.6,-17,-15.8]},fish_flop:{file:`fish_flop.ogg`,slices:[[.08,1.354],[1.514,.304],[1.898,.304],[2.282,.324]],lufs:[-24.6,-23.9,-23,-17]},coins:{file:`coins.ogg`,slices:[[.08,1.604]],lufs:[-16.5]}},z=(e,t,n)=>e<t?t:e>n?n:e,B=(e,t,n)=>e+(t-e)*n,V=(e,t)=>typeof e==`number`&&Number.isFinite(e)?e:t,H=(e,t,n)=>{let r=z((n-e)/(t-e),0,1);return r*r*(3-2*r)},U=e=>10**(e/20),ct=U(-3),W={crash:-15,wash:-20,backwash:-23,surfFar:-31,wind:-36,palms:-39,crickets:-33,pierLap:-32,reef:-43,engineIdle:-30,engineRun:-22,boatRush:-27,boatLap:-34,hullSlap:-24,spray:-30,step:-56,swim:-43,uwSwim:-43,splashSoft:-38,splash:-30,submerge:-36,emerge:-38,gull:-21,tern:-25,bird:-31,dove:-34,birdChorus:-35,whaleSong:-26,whaleBlow:-20,whaleBurst:-17,whaleSplash:-11,whaleDrip:-30,whaleFluke:-22,rodSwish:-30,bail:-40,lineOut:-38,plop:-30,reelWind:-36,reelDrag:-29,lineStrain:-44,lineSnap:-24,fishSplash:-24,fishFlop:-32,coins:-30},lt=[`reel_wind`,`reel_drag`,`line_strain`,`rod_swish`,`bail_click`,`line_out`,`plop`,`line_snap`,`fish_splash`,`fish_flop`],ut=[[0,1,2,3,4,5,6],[7,8,9,10,11,12]],dt=[`whale_blow`,`big_splash`,`emerge`],G=100,K={sand:[`step_sand`,0],wetsand:[`step_wetsand`,0],wood:[`step_wood`,2],water:[`step_water`,0],grass:[`step_grass`,2],rock:[`step_rock`,1]},ft={step:3,swim:2,splash:3,trans:2,hull:3,gull:2,crash:7,wash:5,back:5,bird:4,tern:2,whale:4,rod:4,fish:3,coin:1},pt=[`surf_crash`,`surf_wash`,`surf_backwash`,`surf_far`,`wind`,`palms`,`step_sand`,`step_wetsand`,`step_wood`,`step_water`,`step_grass`,`splash`,`swim`],mt=9,ht=11,q=110,gt=.4,J={},_t=class{constructor({baseUrl:e=`https://dgreenheck.github.io/tidewater/audio/`,shore:t=null}={}){this.baseUrl=e,this.ctx=null,this._failed=!1,this._muted=!1,this._volume=.8,this._buffers=new Map,this._loading=new Map,this._beds=new Map,this._voices={},this._last={},this._acc=0,this._gullT=6,this._ternT=4,this._birdT=2,this._singers=[],this._wh={blow:!1,breaches:-1,splashes:-1,fluke:0,sing:1},this._slapT=0,this._engine=0,this._engineOn=!1,this._gust={v:.4,target:.6,t:0},this._shore=t,this._stations=null,this._stAt={x:1e9,z:1e9,t:-1e9},this._fakeT=3,this._warned=new Set,this.env={lx:0,ly:1.7,lz:0,fx:0,fy:0,fz:-1,ux:0,uy:1,uz:0,u:0,depth:0,surf:.5,shoreDist:60,onLand:!0,wind:7,day:1,nearPier:!1,hour:null,shoreX:0,shoreZ:1,boat:{active:!1,rpm:0,speed:0,x:0,y:0,z:0,inside:!1}};let n=f.swellDir||{x:-.12,y:-1},r=Math.hypot(n.x,n.y)||1;this._swell={x:n.x/r,z:n.y/r}}attachShore({shore:e,field:t,terrain:n}){this._shore=e&&t&&n?{shore:e,field:t,terrain:n}:null,this._stations=null}async resume(){if(this._failed)return!1;if(!this.ctx){let e=globalThis.AudioContext||globalThis.webkitAudioContext;if(typeof e!=`function`)return this._failed=!0,!1;try{this.ctx=new e({latencyHint:`balanced`}),this._build()}catch(e){return this._warn(e),this._failed=!0,!1}for(let e of pt)this._want(e)}try{this.ctx.state===`suspended`&&await Promise.race([this.ctx.resume(),new Promise(e=>setTimeout(e,1500))])}catch(e){this._warn(e)}return this.enabled}get enabled(){return!!this.ctx&&!this._failed&&this.ctx.state===`running`}get muted(){return this._muted}get volume(){return this._volume}setMuted(e){this._muted=!!e,this._applyVolume()}setMasterVolume(e){this._volume=z(V(e,this._volume),0,1),this._applyVolume()}update(e,t){if(this.ctx&&!this._failed)try{if(this._readState(t&&typeof t==`object`?t:J),this.ctx.state!==`running`||(this._acc+=z(V(e,1/60),0,.25),this._acc<1/30))return;let n=Math.min(this._acc,.25);this._acc=0;let r=this.ctx.currentTime;this._placeListener(),this._mix(r,n),this._surf(n),this._life(n),this._birds(r,n),this._whale(r,n),this._reel(r)}catch(e){this._warn(e)}}footstep(e){let[t,n]=K[e]||K.sand;this._shot(t,`step`,this.foot,W.step+n+(Math.random()-.5)*3,.94+Math.random()*.12)}splash(e){let t=z(V(e,.5),0,1);t<.6?this._shot(`swim`,`splash`,this.above,W.splashSoft+t*6,.9+Math.random()*.1):this._shot(`splash`,`splash`,this.above,W.splash-(1-t)*8,.95+Math.random()*.1)}swimStroke(){this.env.u>.5?this._shot(`uw_swim`,`swim`,this.under,W.uwSwim+(Math.random()-.5)*3,.9+Math.random()*.2):this._shot(`swim`,`swim`,this.above,W.swim+(Math.random()-.5)*3,.92+Math.random()*.16)}submerge(){this._shot(`submerge`,`trans`,this.near,W.submerge,.95+Math.random()*.1)}emerge(){this._shot(`emerge`,`trans`,this.near,W.emerge,.95+Math.random()*.1)}engineStart(){this._engineOn=!0;for(let e of[`boat_engine`,`boat_rush`,`boat_lap`,`hull_slap`])this._want(e)}engineStop(){this._engineOn=!1}hullSlap(e){let t=z(V(e,.5),0,1);this._shot(`hull_slap`,`hull`,this.boatSum,W.hullSlap-(1-t)*10,.85+Math.random()*.2),t>.45&&this._shot(`splash`,`hull`,this.boatSum,W.spray-(1-t)*6,1.15+Math.random()*.2)}rodReady(){for(let e of lt)this._want(e)}whoosh(e=1){let t=z(V(e,1),0,1);this._shot(`rod_swish`,`rod`,this.rod,W.rodSwish-(1-t)*9,.9+t*.2+Math.random()*.06)}bail(e){this._shot(`bail_click`,`rod`,this.rod,W.bail+(e?0:2),e?1.08+Math.random()*.06:.92+Math.random()*.06)}lineOut(e=1){let t=z(V(e,1),0,1);this._shot(`line_out`,`rod`,this.rod,W.lineOut-(1-t)*6,1.25-t*.35)}plop(e){e&&this._shotAt(`plop`,`fish`,e.x,e.y,e.z,W.plop,.95+Math.random()*.15,0,4,1)}fishSplash(e,t=.5){if(!e)return;let n=z(V(t,.5),0,1);this._shotAt(`fish_splash`,`fish`,e.x,e.y,e.z,W.fishSplash-(1-n)*10,.9+Math.random()*.2+(1-n)*.15,0,6,1)}fishFlop(){this._shot(`fish_flop`,`rod`,this.near,W.fishFlop,.9+Math.random()*.2)}lineSnap(){this._shot(`line_snap`,`rod`,this.rod,W.lineSnap,.95+Math.random()*.1)}coin(){this._shot(`coins`,`coin`,this.near,W.coins,.97+Math.random()*.06)}rodLoop(e,t,n){let r=this._rod||={crank:0,drag:0,tension:0};r.crank=z(V(e,0),0,3),r.drag=z(V(t,0),0,5),r.tension=z(V(n,0),0,2)}_reel(e){let t=this._rod;if(!t)return;let n=H(.05,.35,t.crank);(n>0||this._beds.has(`reel_wind`))&&this._bed(`reel_wind`,U(W.reelWind)*n*(.8+.2*Math.min(1,t.crank))/U(R.reel_wind.lufs),e,.08,z(t.crank/1.4,.45,1.3));let r=H(.05,.7,t.drag);(r>0||this._beds.has(`reel_drag`))&&this._bed(`reel_drag`,U(W.reelDrag)*r/U(R.reel_drag.lufs),e,.06,z(.7+t.drag*.25,.7,1.25));let i=H(.7,1,t.tension);(i>0||this._beds.has(`line_strain`))&&this._bed(`line_strain`,U(W.lineStrain)*i/U(R.line_strain.lufs),e,.1,.9+.2*i)}bubbles(){}waveBreak(){}dispose(){if(this.ctx){try{let e=this.ctx.close();e&&e.catch&&e.catch(()=>{})}catch{}this.ctx=null,this._failed=!0}}_build(){let e=this.ctx,t=(t,n)=>{let r=e.createGain();return r.gain.value=t,n&&r.connect(n),r},n=(t,n,r)=>{let i=e.createBiquadFilter();return i.type=`lowpass`,i.frequency.value=t,i.Q.value=n,r&&i.connect(r),i},r=(t,n,r)=>{let i=e.createPanner();return i.panningModel=`HRTF`,i.distanceModel=`inverse`,i.refDistance=n,i.rolloffFactor=r,i.maxDistance=1e4,i.connect(t),i};this._panner=r,this.limiter=e.createDynamicsCompressor(),this.limiter.threshold.value=-4,this.limiter.knee.value=4,this.limiter.ratio.value=16,this.limiter.attack.value=.003,this.limiter.release.value=.25,this.limiter.connect(e.destination),this.master=t(0,this.limiter),this._applyVolume(),this.aboveOut=t(1,this.master);let i=n(2e4,.54,this.aboveOut),a=n(2e4,.707,i);this.muffle=[a,i],this.above=t(1,a),this.under=t(0,this.master),this.near=t(1,this.master),this.foot=t(1,this.above),this.surfPan=r(this.above,1,0),this.surfFar=t(1,this.surfPan),this.boatPan=r(this.above,3,1),this.boatOut=t(1,this.boatPan),this.boatIn=t(0,this.above),this.boatSum=t(1,this.boatOut),this.boatSum.connect(this.boatIn),this.engineLP=n(1200,.6,this.boatSum),this.pierPan=r(this.above,3,1.3),this.windLP=n(1400,.5,this.above),this.rodPan=e.createStereoPanner?e.createStereoPanner():null,this.rodPan&&(this.rodPan.pan.value=.25,this.rodPan.connect(this.above)),this.rod=t(1,this.rodPan||this.above),this.songOut=t(U(-20),this.master),this.songLP=n(420,.6,this.songOut),this.songPan=r(this.songLP,30,.5),this._dest={surf_far:this.surfFar,wind:this.windLP,palms:this.above,crickets:this.above,pier_lap:this.pierPan,under_reef:this.under,birds_dawn:this.above,whale_song:this.songPan,boat_engine:this.engineLP,boat_rush:this.boatSum,boat_lap:this.boatSum,reel_wind:this.rod,reel_drag:this.rod,line_strain:this.rod}}_applyVolume(){if(!this.master)return;let e=this._muted?0:this._volume*this._volume;this._ramp(this.master.gain,e,.05)}_want(e){let t=this._buffers.get(e);if(t)return t;if(!this._loading.has(e)&&R[e]&&this.ctx){let t=fetch(this.baseUrl+R[e].file).then(t=>{if(!t.ok)throw Error(`audio ${e}: HTTP ${t.status}`);return t.arrayBuffer()}).then(e=>this.ctx.decodeAudioData(e)).then(t=>(this._buffers.set(e,t),t)).catch(e=>this._warn(e));this._loading.set(e,t)}return null}_bed(e,t,n,r=.25,i=1){let a=this._beds.get(e);if(!a){if(t<1e-4)return;let o=this._want(e);if(!o)return;let s=this.ctx,c=s.createBufferSource();c.buffer=o,c.loop=!0,c.playbackRate.value=i;let l=s.createGain();l.gain.value=0,c.connect(l).connect(this._dest[e]),c.start(n+.02,Math.random()*o.duration),a={src:c,gain:l,trim:o.numberOfChannels===1?ct:1},this._beds.set(e,a),this._dest[e]!==this.rod&&(r=Math.max(r,.8))}this._ramp(a.gain.gain,t*a.trim,r),this._ramp(a.src.playbackRate,i,.15)}_shot(e,t,n,r,i=1,a=0,o=-1){if(!this.enabled||!n)return null;let s=R[e],c=this._want(e);if(!c||!s)return null;let l=s.slices.length,u=o>=0&&o<l?o:Math.floor(Math.random()*l);o<0&&l>1&&u===this._last[e]&&(u=(u+1+Math.floor(Math.random()*(l-1)))%l),this._last[e]=u;let[d,f]=s.slices[u],p=this.ctx,m=Math.max(p.currentTime+.005,a),h=p.createBufferSource();h.buffer=c,h.playbackRate.value=i;let g=p.createGain();g.gain.value=U(z(r-s.lufs[u],-80,24))*(c.numberOfChannels===1?ct:1),h.connect(g).connect(n),h.start(m,d,f);let _=this._voices[t]||(this._voices[t]=[]),v={src:h,gain:g,end:m+f/i,extra:null};for(_.push(v),h.onended=()=>{let e=_.indexOf(v);if(e>=0&&_.splice(e,1),g.disconnect(),v.extra)for(let e of v.extra)e.disconnect()};_.length>(ft[t]||3);){let e=_.shift();e.gain.gain.setTargetAtTime(0,p.currentTime,.05);try{e.src.stop(p.currentTime+.3)}catch{}}return v}_shotAt(e,t,n,r,i,a,o,s,c,l=1,u=-1){if(!this.enabled||!this._want(e))return null;let d=this.ctx,f=this.env,p=Math.hypot(n-f.lx,r-f.ly,i-f.lz),m=this._panner(this.above,c,l);m.positionX.value=n,m.positionY.value=r,m.positionZ.value=i;let h=d.createBiquadFilter();h.type=`lowpass`,h.frequency.value=z(18e3/(1+p/45),1500,18e3),h.connect(m);let g=this._shot(e,t,h,a,o,s,u);return g?(g.extra=[h,m],g):(h.disconnect(),m.disconnect(),null)}_gull(){let e=this.env,t=Math.atan2(e.shoreZ,e.shoreX)+(Math.random()-.5)*2.4,n=25+Math.random()*55;this._shotAt(`gull`,`gull`,e.lx+Math.cos(t)*n,e.ly+6+Math.random()*19,e.lz+Math.sin(t)*n,W.gull+(Math.random()-.5)*4,.93+Math.random()*.14,0,10)}_shoreSrc(){if(this._shore)return this._shore;let e=globalThis.__app;return e&&e.shore&&e.shoreField&&e.shoreField.data&&e.terrainData&&(this._shore={shore:e.shore,field:e.shoreField,terrain:e.terrainData}),this._shore}_field(e,t,n){let{field:r,terrain:i}=this._shore,a=r.res,o=r.data,s=z((e-i.origin)/i.size*a-.5,0,a-1.001),c=z((t-i.origin)/i.size*a-.5,0,a-1.001),l=Math.floor(s),u=Math.floor(c),d=s-l,f=c-u,p=(u*a+l)*4,m=p+a*4;for(let e=0;e<4;e++){let t=o[p+e],r=o[p+4+e],i=o[m+e],a=o[m+4+e];n[e]=(t*(1-d)+r*d)*(1-f)+(i*(1-d)+a*d)*f}return n}_wobble(e){return Math.sin(e*.029+.7)*.07+Math.sin(e*.083+2.1)*.035}_waveAmp(e,t){let n=this._shore.shore,r=n.amplitude.value,i=n.variation.value,a=Math.abs(Math.sin(e*Math.PI/7))*.6+.55,o=Math.sin(e*127.1+311.7)*43758.5453,s=(o-Math.floor(o)-.5)*2,c=Math.sin(t*.016+e*.9)*1.6,l=Math.sin(t*.062+e*1.7+c),u=Math.sin(t*.13+e*4.1+1.3-c*.7),d=l*.6+u*.4;return Math.max(.02,r*a*(1+s*i*.5+d*i*.7))}_buildStations(){let e=this.env,{terrain:t}=this._shore,n=[0,0,0,0],r=(e,n)=>t.heightAt(e,n)-0;this._field(e.lx,e.lz,n);let i=Math.hypot(n[1],n[2]),a=i>.001?n[1]/i:this._swell.x,o=i>.001?n[2]/i:this._swell.z,s=r(e.lx,e.lz),c=s>0?-1:1,l=null;for(let t=1;t<400;t+=1.5){let n=e.lx+a*c*t,i=e.lz+o*c*t;if(r(n,i)>0!=s>0){l={x:n,z:i};break}}let u=[];if(l)for(let e=0;e<mt;e++){let t=(e-4)*ht,s=l.x-o*t,c=l.z+a*t;if(this._field(s,c,n),i=Math.hypot(n[1],n[2]),i<.03)continue;let d=n[1]/i,f=n[2]/i,p=r(s,c)>0?-1:1,m=!1;for(let e=0;e<60;e+=.5){let t=s+d*p*e,n=c+f*p*e;if(r(t,n)>0!=p<0){s=t,c=n,m=!0;break}}if(!m)continue;this._field(s,c,n);let h={x:s,z:c,dx:d,dz:f,Ts:n[3],exposure:z(i*1.4,0,1),along:-s*f+c*d,depth:new Float32Array(q),T:new Float32Array(q),last:{crash:-1e9,wash:-1e9,back:-1e9}};for(let e=0;e<q;e++){let t=s-d*e,i=c-f*e;h.depth[e]=-r(t,i),h.T[e]=this._field(t,i,n)[0]}h.T[0]<1e4&&h.Ts<1e4&&u.push(h)}this._stations=u}_surf(e){let t=this.env,n=this._shoreSrc();if(!n||!n.shore.enabled||n.shore.enabled.value<.5){this._fakeSurf(e,+!n);return}let r=n.shore,i=Math.hypot(t.lx-this._stAt.x,t.lz-this._stAt.z);(!this._stations||i>12)&&(this._stAt.x=t.lx,this._stAt.z=t.lz,this._buildStations());let a=Math.max(1,r.period.value),o=r.time.value,s=r.gamma.value,c=this.ctx.currentTime,l=.2,u=Math.max(.05,r.amplitude.value);for(let e of this._stations){let n=Math.hypot(e.x-t.lx,e.z-t.lz);if(n>160)continue;let r=this._wobble(e.along),i=Math.floor((o-e.Ts)/a+r);for(let d=i;d<=i+2;d++){let i=this._waveAmp(d,e.along),f=i/u,p=16*Math.log10(z(f*e.exposure,.05,3)),m=(i*3.556/s)**.8*.92,h=0;for(;h<109&&e.depth[h]<m;)h++;let g=e.T[h]+(d-r)*a;if(d>e.last.crash&&g>=o-.1&&g<o+l){e.last.crash=d;let n=e.x-e.dx*h,r=e.z-e.dz*h;Math.hypot(n-t.lx,r-t.lz)<150&&i>.06&&this._shotAt(`surf_crash`,`crash`,n,.4,r,W.crash+p+(Math.random()-.5)*3,z(1.06-.25*f,.82,1.08)*(.96+Math.random()*.08),c+Math.max(0,g-o),10,.65)}let _=e.Ts+(d-r)*a,v=_+gt*a;d>e.last.wash&&_>=o-.1&&_<o+l&&(e.last.wash=d,n<70&&this._shotAt(`surf_wash`,`wash`,e.x-e.dx,.1,e.z-e.dz,W.wash+p+(Math.random()-.5)*3,.95+Math.random()*.1,c+Math.max(0,_-o),5,.8)),d>e.last.back&&v>=o-.1&&v<o+l&&(e.last.back=d,n<60&&this._shotAt(`surf_backwash`,`back`,e.x-e.dx*2,0,e.z-e.dz*2,W.backwash+p+(Math.random()-.5)*3,.95+Math.random()*.1,c+Math.max(0,v-o),5,.8))}}}_fakeSurf(e,t){if(!t)return;let n=this.env;if(this._fakeT-=e,this._fakeT>0)return;this._fakeT=2.5+Math.random()*4;let r=Math.max(6,n.shoreDist),i=(Math.random()-.5)*60,a=n.lx+n.shoreX*(r+12)-n.shoreZ*i,o=n.lz+n.shoreZ*(r+12)+n.shoreX*i,s=this.ctx.currentTime;this._shotAt(`surf_crash`,`crash`,a,.4,o,W.crash+(Math.random()-.5)*6,.92+Math.random()*.12,s,10);let c=n.lx+n.shoreX*r-n.shoreZ*i,l=n.lz+n.shoreZ*r+n.shoreX*i;r<70&&(this._shotAt(`surf_wash`,`wash`,c,.1,l,W.wash+(Math.random()-.5)*4,1,s+3.5,5),this._shotAt(`surf_backwash`,`back`,c,0,l,W.backwash+(Math.random()-.5)*4,1,s+7,5))}_readState(e){let t=this.env,n=e.listener||J,r=n.position||J,i=n.forward||J,a=n.up||J;t.lx=V(r.x,t.lx),t.ly=V(r.y,t.ly),t.lz=V(r.z,t.lz);let o=V(i.x,0),s=V(i.y,0),c=V(i.z,-1),l=Math.hypot(o,s,c)||1;o/=l,s/=l,c/=l;let u=V(a.x,0),d=V(a.y,1),f=V(a.z,0),p=Math.hypot(u,d,f)||1;u/=p,d/=p,f/=p,t.fx=o,t.fy=s,t.fz=c,t.ux=u,t.uy=d,t.uz=f,t.u=z(V(e.underwater,0),0,1),t.depth=Math.max(0,V(e.depthBelowSurface,0)),t.surf=z(V(e.surfIntensity,.5),0,1),t.shoreDist=Math.max(0,V(e.distanceToShore,60)),t.wind=z(V(e.windSpeed,7),0,40),t.day=z(V(e.daylight,1),0,1),t.nearPier=!!e.nearPier,t.hour=typeof e.timeOfDay==`number`&&Number.isFinite(e.timeOfDay)?(e.timeOfDay%24+24)%24:null;let m=e.boat||J,h=m.position||J,g=t.boat;g.active=!!m.active,g.rpm=z(V(m.rpm,0),0,1),g.speed=Math.abs(V(m.speed,0)),g.x=V(h.x,g.x),g.y=V(h.y,g.y),g.z=V(h.z,g.z),g.inside=!!m.listenerInside,t.onLand=typeof e.coastDistance==`number`&&Number.isFinite(e.coastDistance)?e.coastDistance<0:!0,(t.u>.01||g.active)&&(t.onLand=!1);let _=this._swell,v=t.lx*_.x+(t.lz+42)*_.z>0;t.shoreX=v?-_.x:_.x,t.shoreZ=v?-_.z:_.z}_placeListener(){let e=this.ctx.listener,t=this.env;e.positionX?(this._ramp(e.positionX,t.lx,.03),this._ramp(e.positionY,t.ly,.03),this._ramp(e.positionZ,t.lz,.03),this._ramp(e.forwardX,t.fx,.02),this._ramp(e.forwardY,t.fy,.02),this._ramp(e.forwardZ,t.fz,.02),this._ramp(e.upX,t.ux,.02),this._ramp(e.upY,t.uy,.02),this._ramp(e.upZ,t.uz,.02)):(e.setPosition(t.lx,t.ly,t.lz),e.setOrientation(t.fx,t.fy,t.fz,t.ux,t.uy,t.uz)),this._pos(this.surfPan,t.lx+t.shoreX*40,t.ly-1.5,t.lz+t.shoreZ*40),this._pos(this.boatPan,t.boat.x,t.boat.y+.3,t.boat.z),this._ramp(this.boatIn.gain,+!!t.boat.inside,.1),this._ramp(this.boatOut.gain,+!t.boat.inside,.1);let n=f.pier;this._pos(this.pierPan,n.x,0,z(t.lz,Math.max(n.zStart,-40),n.zEnd))}_mix(e,t){let n=this.env,r=n.u,i=n.shoreDist,a=n.boat,o=z(n.depth/12,0,1),s=Math.exp(B(Math.log(2e4),Math.log(B(520,260,o)),r));this._ramp(this.muffle[0].frequency,s,.04),this._ramp(this.muffle[1].frequency,Math.min(2e4,s*1.4),.04),this._ramp(this.aboveOut.gain,B(1,.4/(1+n.depth/5),r),.05),this._ramp(this.under.gain,r,.06);let c=r>0||!n.onLand&&n.ly<2.5;this._bed(`under_reef`,c?U(W.reef)*(.8+.3*o)/U(R.under_reef.lufs):0,e,.5),c&&(this._want(`uw_swim`),this._want(`submerge`),this._want(`emerge`));let l=.6+.7*n.surf;this._bed(`surf_far`,U(W.surfFar)*1.25/(1+i/200)*l/U(R.surf_far.lufs),e,.5);let u=this._gust;u.t-=t,u.t<=0&&(u.target=Math.random()<.35?.03+Math.random()*.12:.3+Math.random()*.7,u.t=2+Math.random()*6),u.v+=(u.target-u.v)*(1-Math.exp(-t/1.4));let d=Math.hypot(n.wind,a.active?a.speed*.9:0),f=a.active&&a.speed>3?Math.max(u.v,.5):u.v;this._bed(`wind`,U(W.wind)*z(d/7,0,2.5)*f/U(R.wind.lufs),e,.3),this._ramp(this.windLP.frequency,400+(80+60*f)*d,.4);let p=n.onLand?H(6,30,i):0;this._bed(`palms`,U(W.palms)*p*z(n.wind/7,.2,1.8)*u.v*(.3+.7*n.day)/U(R.palms.lufs),e,.5);let m=H(.3,.12,n.day);this._bed(`crickets`,U(W.crickets)*m*(n.onLand?.35+.65*H(5,40,i):.1)/U(R.crickets.lufs),e,1),this._bed(`pier_lap`,(n.nearPier?U(W.pierLap):0)/U(R.pier_lap.lufs),e,.6),this._engine+=(+!!this._engineOn-this._engine)*(1-Math.exp(-t*(this._engineOn?3:1.2)));let h=Math.hypot(a.x-n.lx,a.z-n.lz),g=a.active||h<60,_=this._engine,v=a.rpm;this._bed(`boat_engine`,U(B(W.engineIdle,W.engineRun,v**.8))*_/U(R.boat_engine.lufs),e,.12,(.8+.85*v)*B(.75,1,_)),this._ramp(this.engineLP.frequency,900+6500*v**1.3,.12);let y=a.speed;if(this._bed(`boat_rush`,g?U(W.boatRush)*H(.4,9,y)/U(R.boat_rush.lufs):0,e,.3,.85+.02*Math.min(y,12)),this._bed(`boat_lap`,g?U(W.boatLap)*(1-H(1.5,5,y))/U(R.boat_lap.lufs):0,e,.5),g&&y>1.2&&n.u<.5&&(this._slapT-=t,this._slapT<=0)){let e=H(1.2,9,y);this._slapT=.3+Math.random()*(2.2-1.6*e),this._shot(`hull_slap`,`hull`,this.boatSum,W.hullSlap-14+8*e+(Math.random()-.5)*4,.85+Math.random()*.3)}}_life(e){let t=this.env;if(t.day<.35||t.u>.5)return;let n=this._flock();if(this._gullT-=e,this._gullT<=0){if(n){let e=this._pickBird(n,`gull`,170);if(this._gullT=e?5+Math.random()*15:3,e){let t=e.f.P.pos;this._shotAt(`gull`,`gull`,t[0],t[1],t[2],W.gull+(Math.random()-.5)*4,.93+Math.random()*.14,0,10)}}else t.shoreDist<300&&(this._gullT=7+Math.random()*18+t.shoreDist*.05,this._want(`gull`)&&this._gull())}if(this._ternT-=e,this._ternT<=0){let e=n?this._pickBird(n,`tern`,190):null;if(this._ternT=e?7+Math.random()*18:4,e){let t=e.f.P.pos;this._shotAt(`tern`,`tern`,t[0],t[1],t[2],W.tern+(Math.random()-.5)*4,.95+Math.random()*.1,0,10)}}}_flock(){let e=globalThis.__app,t=e&&e.wildlife,n=t&&t.birds;return n&&Array.isArray(n.agents)&&n.agents.length?n.agents:null}_pickBird(e,t,n){let r=this.env,i=this._cand||=[];i.length=0;let a=0;for(let o of e){if(o.kind!==t||o.visible===!1||!o.f||!o.f.P||!o.f.P.pos)continue;let e=o.f.P.pos,s=Math.hypot(e[0]-r.lx,e[1]-r.ly,e[2]-r.lz);if(!(s<n))continue;let c=1/(15+s);i.push(o,c),a+=c}if(a<=0)return null;let o=Math.random()*a;for(let e=0;e<i.length;e+=2)if(o-=i[e+1],o<=0)return i[e];return i[i.length-2]}_hour(){if(this.env.hour!==null)return this.env.hour;let e=globalThis.__app,t=e&&e.settings&&e.settings.timeOfDay;return typeof t==`number`&&Number.isFinite(t)?(t%24+24)%24:null}_birdActivity(){let e=this._hour();if(e===null)return{act:H(.35,.6,this.env.day),chorus:0,lull:0};let t=H(4.9,5.7,e)*(1-H(18.2,19.3,e)),n=H(5,5.8,e)*(1-H(6.6,7.9,e)),r=H(10.5,12,e)*(1-H(14.5,16,e)),i=H(17.2,18.6,e);return{act:t*Math.max(0,1+2.5*n-.6*r-.55*i),chorus:t*n,lull:r}}_perch(){let e=this.env,t=globalThis.__app,n=this._shore&&this._shore.terrain||t&&t.terrainData;for(let t=0;t<8;t++){let t=Math.random()*Math.PI*2,r=10+Math.random()*70,i=e.lx+Math.cos(t)*r,a=e.lz+Math.sin(t)*r,o,s;if(n&&n.coastDistance&&n.heightAt){let e=n.coastDistance(i,a);o=-V(e&&e.d,1),s=V(n.heightAt(i,a),0)}else o=e.onLand?e.shoreDist+(Math.random()-.5)*r:-1,s=e.ly-1.7;if(!(o<8||Math.random()>.25+.75*H(8,45,o)))return{x:i,y:s+3+Math.random()*9,z:a}}return null}_birds(e,t){let n=this.env,{act:r,chorus:i,lull:a}=this._birdActivity(),o=n.onLand?H(0,45,n.shoreDist):0,s=n.onLand?.25+.75*o:.25*(1-H(20,90,n.shoreDist)),c=i*(n.onLand?.3+.7*o:.3*(1-H(20,150,n.shoreDist)))*(1-n.u);this._bed(`birds_dawn`,U(W.birdChorus)*c/U(R.birds_dawn.lufs),e,2),this._birdT-=t;let l=r*s;if(this._birdT<=0&&(this._birdT=l>.02?(4+Math.random()*20)/l:3,l>.02&&n.u<.5&&this._singers.length<3)){let e=this._perch();if(e){let t=Math.random()<.15+.25*a,n=t?`bird_dove`:`bird_forest`,r=t?null:ut[Math.floor(Math.random()*ut.length)];this._want(n),e.bank=n,e.group=r,e.n=1+Math.floor(Math.random()*(t?2:4)),e.t=Math.random()*.5,e.rate=.93+Math.random()*.14,e.lvl=(t?W.dove:W.bird)+(Math.random()-.5)*6,this._singers.push(e)}}for(let e=this._singers.length-1;e>=0;e--){let i=this._singers[e];if(i.t-=t,i.t>0)continue;if(i.n<=0||n.u>.5||r<.01){this._singers.splice(e,1);continue}let a=R[i.bank];if(!this._want(i.bank)){i.t=1;continue}let o=-1;i.group&&(o=i.group[Math.floor(Math.random()*i.group.length)],o===this._last[i.bank]&&(o=i.group[(i.group.indexOf(o)+1)%i.group.length]));let s=this._shotAt(i.bank,`bird`,i.x,i.y,i.z,i.lvl+(Math.random()-.5)*2,i.rate*(.98+Math.random()*.04),0,10,1,o)?a.slices[this._last[i.bank]][1]/i.rate:0;i.n--,i.t=s+.8+Math.random()*4.5}}_whale(e,t){let n=this.env,r=this._wh,i=globalThis.__app,a=i&&i.whale,o=a&&a.ready&&a.brain;if(!o||!o.position){this._beds.has(`whale_song`)&&this._bed(`whale_song`,0,e,1);return}let s=o.position,c=n.u,l=Math.hypot(s.x-n.lx,s.y-n.ly,s.z-n.lz);r.sing+=((o.state===`cruise`?1:.1)-r.sing)*(1-Math.exp(-t/4));let u=l<G;(u||this._beds.has(`whale_song`))&&(this._pos(this.songPan,s.x,s.y,s.z),this._ramp(this.songLP.frequency,Math.exp(B(Math.log(420),Math.log(16e3),c)),.08),this._ramp(this.songOut.gain,B(U(-20),1,c),.08),this._bed(`whale_song`,u?U(W.whaleSong)*r.sing*(1-H(70,G,l))/U(R.whale_song.lufs):0,e,1.5));let d=V(o.water,0),f=Math.sin(V(o.yaw,0)),p=Math.cos(V(o.yaw,0)),m=o.blow>0,h=V(o.flukeUp,0),g=l<G;if(l<G*1.5)for(let e of dt)this._want(e);if(g&&r.breaches>=0){m&&!r.blow&&this._shotAt(`whale_blow`,`whale`,s.x+f*4,d+1,s.z+p*4,W.whaleBlow+(Math.random()-.5)*3,.72+Math.random()*.12,0,10),o.breaches>r.breaches&&this._shotAt(`big_splash`,`whale`,s.x,d+1,s.z,W.whaleBurst,.6+Math.random()*.1,0,10),o.splashes>r.splashes&&(this._shotAt(`big_splash`,`whale`,s.x,d+.5,s.z,W.whaleSplash,.5+Math.random()*.08,0,12),this._shotAt(`surf_crash`,`whale`,s.x+f*3,d+.5,s.z+p*3,W.whaleSplash-4,.72+Math.random()*.08,e+.06,12));let t=s.x-f*9,n=s.z-p*9;h>.05&&r.fluke<=.05&&this._shotAt(`emerge`,`whale`,t,d+2,n,W.whaleDrip,.7+Math.random()*.1,0,8),h===0&&r.fluke>.8&&this._shotAt(`big_splash`,`whale`,t,d,n,W.whaleFluke,.78+Math.random()*.1,0,10)}r.blow=m,r.fluke=h,r.breaches=V(o.breaches,0),r.splashes=V(o.splashes,0)}_ramp(e,t,n){if(!Number.isFinite(t))return;let r=e._t;r!==void 0&&Math.abs(t-r)<=Math.abs(r)*.004+1e-6||(e._t=t,e.setTargetAtTime(t,this.ctx.currentTime,n))}_pos(e,t,n,r){e.positionX?(this._ramp(e.positionX,t,.05),this._ramp(e.positionY,n,.05),this._ramp(e.positionZ,r,.05)):e.setPosition(t,n,r)}_warn(e){let t=e&&e.message||String(e);this._warned.has(t)||this._warned.size>20||(this._warned.add(t),console.warn(`[SoundScape]`,e))}},vt={value:new E},yt=new E,Y=new E,X=!1;function bt(e){e.updateMatrixWorld(),e.matrixWorldInverse&&e.matrixWorldInverse.copy(e.matrixWorld).invert(),Y.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),X?vt.value.copy(yt):vt.value.copy(Y),yt.copy(Y),X=!0}function Z(e){e.traverse(e=>{e.staticVelocity=!0})}var xt=new b(0,1,0),St=class{constructor(){this.settings={timeOfDay:16.2,sunAzimuth:0,timeSpeed:0,exposure:.55,renderScale:1},this.qs=new URLSearchParams(location.search)}async init(e=()=>{}){let t=this.qs,r=async(t,n,r)=>{e(t,n,r),typeof requestAnimationFrame==`function`&&await new Promise(e=>requestAnimationFrame(()=>setTimeout(e,0)))};await r(.02,`啟動 WebGPU…`);let i=this.engine=new d(document.getElementById(`app`));await i.init();let a=i,{scene:s,camera:u}=i;u.near=.1,u.updateProjectionMatrix(),this.renderer=a,this.scene=s,this.camera=u,this.input=new Je(i.domElement),this.fly=new se(u,i.domElement,this.input),this.fly.setPose(new b(20,6,-20),Math.PI*.9,-.12),await r(.04,`建造大氣…`),this.atmosphere=new ke(a),this.sky=new Ke(this.atmosphere),t.has(`noClouds`)||(this.clouds=t.has(`oldClouds`)?new Oe(a,this.atmosphere):new Ae(a,this.atmosphere),this.clouds.ready&&await this.clouds.ready,this.sky.clouds=this.clouds),this.csm=this.shadows=new ne({size:2048,splits:[10,60,400],lightMargin:200,normalBias:[.015,.06,.3],bias:2e-5}),this.shadows.layerMask=1<<S.OPAQUE|1<<S.TRANSPARENT,this.environment=new qe(a,s,this.sky),await r(.06,`塑造島嶼…`),this.terrainData=new Ce,this.colliders=new ye,await r(.12,`建造村莊…`),this.village=new he({scene:s,terrain:this.terrainData,colliders:this.colliders}),t.has(`noVeg`)||(await r(.14,`在島上種植物…`),this.vegetation=new Ee({scene:s,terrain:this.terrainData,village:this.village}),Z(this.vegetation.group)),await r(.19,`讓海浪湧進來…`),this.shoreField=De(this.terrainData,{res:512,swellDir:[f.swellDir.x,f.swellDir.y]}),this.terrainGPU=new _e(this.terrainData,this.shoreField),this.terrain=new ge({scene:s,terrainData:this.terrainData,terrainGPU:this.terrainGPU,renderer:a}),this.rocks=new me({scene:s,terrain:this.terrain,village:this.village,colliders:this.colliders}),this.debris=new ve({scene:s,terrain:this.terrain,village:this.village,vegetation:this.vegetation,rocks:this.rocks,colliders:this.colliders}),this.terrain.mesh.material.appliesHillShadow=!0,this.rocks.material.appliesHillShadow=!0,await r(.23,`讓珊瑚礁生長…`),this.reef=new Te({scene:s,terrain:this.terrainData,shoreField:this.shoreField}),this.boat=new Se,s.add(this.boat.group),this.boat.group.position.copy(f.boatDock.position),this.boat.group.rotation.y=f.boatDock.heading,await r(.3,`模擬海洋…`),this.fft=new Re(a),this.reef.setOcean&&this.reef.setOcean(this.fft),this.foamTexture=Ge(a),this.oceanLOD=new be({gridSize:Number(t.get(`G`)||32),leafSize:8,levels:12,minY:-25,maxY:25}),this.surface=new Ve({fft:this.fft,cdlod:this.oceanLOD,foamTexture:this.foamTexture}),this.surface.terrain=this.terrainGPU,this.seaDetail=new ze,this.surface.detail=this.seaDetail,this.shore=new Le(this.terrainGPU),this.surface.shore=this.shore,this.caustics=t.has(`noCaustics`)?null:new Be(a,this.fft),this.caustics&&(this.caustics.detail=this.seaDetail),t.has(`noSim`)||(this.shoreSim=new Ue(a,{terrainGPU:this.terrainGPU,shore:this.shore}),this.surface.shoreSim=this.shoreSim,this.terrain.wetness={modules:[this.shoreSim.module],code:`
fn terrainWetness( xz: vec2f, h: f32 ) -> vec2f {
	let s = shoreSimSample( xz );
	let inside = shoreSimInside( shoreSimUvOf( xz ) );
	// outside the simulated region fall back to a static damp band
	let band = smoothstep( 0.45, 0.0, h );
	// foam left on the sand: the lace the water carried, stranded and popping (ShoreSim.sandFoam)
	return vec2f( max( s.y, band * ( 1.0 - inside ) ), shoreSimSandFoam( xz, s, h ) );
}`},this.terrain.finalizeMaterial(),this.surfFoam=new Ne({shoreSim:this.shoreSim}),this.surface.foamShading=e=>this.surfFoam.shading(e));let p=(e,t)=>e&&e.traverse(e=>{if(e.material)for(let n of Array.isArray(e.material)?e.material:[e.material])n.underwaterLighting=t});p(this.village.group,`lite`),p(this.boat.group,`lite`),this.vegetation&&p(this.vegetation.group,`none`),this.underwaterLighting=Me({fft:this.fft,caustics:this.caustics,clouds:this.clouds,terrain:this.terrainGPU,shore:this.shore,surface:this.surface,shoreSim:this.shoreSim}),fe({terrain:this.terrainGPU,clouds:this.clouds}),this.sceneRenderer=new v(i.meshRenderer,s,u),this.refraction=new Fe({meshRenderer:i.meshRenderer,scene:s,camera:u,sceneRenderer:this.sceneRenderer,scale:.5}),this.sceneRenderer.onBeforeWater=()=>this.refraction.render(h.seaLevel.value),this.sky.background&&(this.sceneRenderer.background=this.sky.background),this.localLights=new l,te(this.localLights,this.village),ae(this.localLights,this.boat);for(let e of[this.terrain.mesh,this.rocks.group,this.debris&&this.debris.group,this.vegetation&&this.vegetation.group])e&&e.traverse(e=>{if(e.material)for(let t of Array.isArray(e.material)?e.material:[e.material])t.localLightsCheap=!0});this.sceneRenderer.addHullMask(this.boat.createHullVolumeGeometry(),this.boat.group),this.waterMaterial=new Pe({surface:this.surface,sky:this.sky,sceneCopy:this.sceneRenderer.opaqueCopy,sceneDepthHalf:this.sceneRenderer.opaqueDepthHalf.texture,refraction:this.refraction,hullMask:this.sceneRenderer.hullMaskRT.texture,hullMaskActive:this.sceneRenderer.hullMaskActive}),this.waterMaterial.clouds=this.clouds,this.ocean=new n(this.oceanLOD.geometry,this.waterMaterial),this.ocean.frustumCulled=!1,this.ocean.receiveShadow=!0,this.ocean.layers.set(S.WATER),this.scene.traverse(e=>{e.isMesh&&(e.name===`village_fabric`||e.name===`village_nets`||e.name===`boat-trap`||e.name===`boat-glass`)&&e.layers.set(S.TRANSPARENT)}),Z(this.terrain.mesh),Z(this.rocks.group),s.add(this.ocean),this.query=new Ie(a,this.surface),this.marineSnow=new Qe({fft:this.fft,query:this.query}),s.add(this.marineSnow.mesh),this.spray=new m(a,{query:this.query,terrain:this.terrainGPU,sceneCopy:this.sceneRenderer.opaqueCopy,clouds:this.clouds}),s.add(this.spray.mesh),this.reef.setSpray&&this.reef.setSpray(this.spray),this.breakers=new He(a,{surface:this.surface,shore:this.shore,terrainData:this.terrainData,sky:this.sky,spray:this.spray,clouds:this.clouds}),s.add(this.breakers.mesh),this.airMotes=new tt({terrain:this.terrainGPU,clouds:this.clouds,csm:this.csm,reversedDepth:!0}),s.add(this.airMotes.mesh),this.boatCtl=new re({model:this.boat,query:this.query,terrain:this.terrainData,colliders:this.colliders}),this.boatSpray=new ce({boat:this.boatCtl,spray:this.spray}),this.whale=new xe({scene:s,terrain:this.terrainData,query:this.query,spray:this.spray});try{await this.whale.load(),this.reef&&this.reef.setWhale&&this.reef.setWhale(this.whale)}catch(e){console.warn(`whale model failed to load`,e),this.whale=null}this.wake=new We(a,{terrainGPU:this.terrainGPU,boat:this.boatCtl,colliders:this.colliders}),this.surface.wake=this.wake,this.player=new ie({camera:u,input:this.input,terrain:this.terrainData,colliders:this.colliders,query:this.query,boat:this.boatCtl,reef:this.reef}),this.wildlife=new we({scene:s,renderer:a,terrain:this.terrainData,terrainGPU:this.terrainGPU,shore:this.shore,village:this.village,colliders:this.colliders,vegetation:this.vegetation,boat:this.boatCtl,boatModel:this.boat,query:this.query,spray:this.spray,csm:this.csm}),this.freeCam=t.has(`fly`),await r(.34,`準備著色器…`),this.underwater=new ue({depthTexture:this.sceneRenderer.sceneRT.depthTexture,maskTexture:this.sceneRenderer.waterMaskTexture,query:this.query,caustics:this.caustics,fft:this.fft}),this.waterMaterial.cameraWaterHeightNode=this.query.cameraState().x,this.haze=t.has(`noHaze`)?null:new st({depthTexture:this.sceneRenderer.sceneRT.depthTexture,underwater:this.underwater,atmosphere:this.atmosphere,sky:this.sky,clouds:this.clouds,terrain:this.terrainGPU,csm:this.csm}),this.post=new c(a,{sceneRenderer:this.sceneRenderer,camera:u,underwater:this.underwater,clouds:this.clouds,sunDir:this.atmosphere.sunDir,haze:this.haze}),h.exposure.value=this.settings.exposure,t.has(`scale`)&&(this.settings.renderScale=Number(t.get(`scale`))||1),this.setRenderScale(this.settings.renderScale),this.audio=t.has(`noAudio`)?null:new _t,this.player.audio=this.audio,this.game=new oe(this);for(let[e,t,n,r]of[[o,-.9,1.85,.1],[_,-.75,1.58,-1.45]]){let i=Math.cos(e.yaw),a=Math.sin(e.yaw),o=e.x+t*i+r*a,s=e.z-t*a+r*i;this.localLights.add({position:new b(o,this.terrainData.heightAt(e.x,e.z)+n,s),color:new T(1,.72,.42),intensity:7.5,range:11,kind:`lantern`,flicker:.08})}this.boatCtl.onSlam=e=>this.audio&&this.audio.hullSlap(e),i.domElement.addEventListener(`click`,()=>{window.__ui&&window.__ui.isPointerOverUI||(this.input.requestLock(),this.audio&&this.audio.resume())}),this.profiler=new Xe(a),this.profiler.track(`fft rows`,this.fft.rowKernel),this.profiler.track(`fft columns`,this.fft.columnKernel),this.profiler.track(`sky view`,this.atmosphere.skyViewKernel),this.updateSun(),Ze(this),window.__app=this,this.gpu=y,await r(.36,`編譯著色器…`,.95),await this.precompile(),await r(.96,`暖機中…`);for(let e=0;e<2;e++)this.frame(1/60),await y.queue.onSubmittedWorkDone()}async precompile(){let e=this.engine.meshRenderer,t=this.refraction.enabled;this.post._built||(this.post._build(),this.post._outW=0),await y.pipelinesReady(),e.precompiling=!0,this.refraction.enabled=!0;let n=this.sceneRenderer,r=n.hullMaskRT;n.hullMasks.length&&e.render(n.hullMaskScene,{label:`hull mask`,kind:`color`,camera:this.camera,colorViews:[r.texture.view()],colorFormats:r.formats,clearColors:[[0,0,0,0]],depthView:r.depthTexture.view(),depthFormat:le,clearDepth:0,cull:!1});try{for(let e of[0,1])this.waterMaterial.hullOverride=e,this.frame(1/60)}catch(e){console.warn(`precompile failed`,e)}this.waterMaterial.hullOverride=null,e.precompiling=!1,this.refraction.enabled=t,await y.pipelinesReady(),await y.queue.onSubmittedWorkDone()}updateSun(){let e=this.settings,t=je(e.timeOfDay).applyAxisAngle(xt,p.degToRad(e.sunAzimuth||0));this.atmosphere.sunDir.value.copy(t);let n=p.smoothstep(-t.y,.02,.18);h.night.value=n,this.sky.starIntensity.value=n;let r=new b(-t.x,Math.abs(t.y)*.8+.25,-t.z).normalize();this.sky.moonDir.value.copy(r);let i=t.y>-.07?t:r;h.sunDir.value.copy(i)}applyAtmosphereReadback(){let e=this.atmosphere;if(!e.sunTransmittance)return;let t=e.sunDir.value,n=t.y>-.07,r=e.sunTransmittance,i=p.smoothstep(t.y,-.03,.02),a;a=n?new T(r[0],r[1],r[2]).multiplyScalar(11*i):new T(.6,.7,1).multiplyScalar(.12*h.night.value),h.sunColor.value.copy(a);let o=e.skyIrradiance,s=.012*h.night.value;h.skyIrradiance.value.setRGB(o[0]+s*.6,o[1]+s*.7,o[2]+s),h.horizonColor.value.setRGB(e.horizon[0],e.horizon[1],e.horizon[2])}toggleTime(){let e=this.settings;e.timeSpeed===0?e.timeSpeed=this._timeSpeed||.05:(this._timeSpeed=e.timeSpeed,e.timeSpeed=0),this.ui&&(this.ui.s.advance=e.timeSpeed!==0,this.ui.ui.refresh(),this.ui.ui.toast(e.timeSpeed===0?`時間暫停`:`時間流動中`))}setFreeCam(e){if(e!==this.freeCam){if(this.freeCam=e,e){let e=new C().setFromQuaternion(this.camera.quaternion,`YXZ`);this.fly.setPose(this.camera.position.clone(),e.y,e.x),this.fly.velocity.set(0,0,0)}else this.player.mode!==`boat`&&this.player.mode!==`deck`&&this.dropPlayerAtCamera()}}dropPlayerAtCamera(){let e=this.player,t=this.camera.position,n=new C().setFromQuaternion(this.camera.quaternion,`YXZ`);e.yaw=n.y,e.pitch=p.clamp(n.x,-1.5,1.5),e.velocity.set(0,0,0);let r=Math.max(this.terrainData.heightAt(t.x,t.z),this.colliders.groundHeightAt(t.x,t.z,t.y)),i=this.cameraWaterHeight??0;t.y<i?(e.mode=`swim`,e.position.set(t.x,Math.max(t.y-.16,r+.3),t.z)):(e.mode=`walk`,e.position.set(t.x,Math.max(t.y-1.62,r),t.z),e.grounded=!1),e.waterH=i,e.waterMean=i}start(){this.engine.start((e,t)=>this.frame(e,t))}updateFPS(e){let t=this._fps||={el:document.getElementById(`fps`),acc:0,n:0,worst:0};if(t.acc+=e,t.n++,t.worst=Math.max(t.worst,e),t.acc>=.5){let e=t.n/t.acc,n=`${e.toFixed(0)} fps · ${(1e3*t.acc/t.n).toFixed(1)} ms · max ${(t.worst*1e3).toFixed(1)} ms`;if(this.profiler&&this.profiler.enabled){let e=this.profiler.result;n+=` · GPU c ${e.compute.toFixed(2)} r ${e.render.toFixed(2)}`}t.el&&(t.el.textContent=n),this.fps=e,t.acc=0,t.n=0,t.worst=0}}frame(e){let t=performance.now();this._frame(e);let n=performance.now()-t;this.cpuMs=this.cpuMs===void 0?n:this.cpuMs*.95+n*.05}_frame(e){y.beginFrame(),g.fields.frameIndex.value=y.frame;let t=this.settings;if(this.updateFPS(e),h.dt.value=e,h.time.value+=e,t.timeSpeed!==0&&(t.timeOfDay=(t.timeOfDay+e*t.timeSpeed+24)%24),this.input.hit(`KeyF`)&&this.setFreeCam(!this.freeCam),this.input.hit(`KeyT`)&&this.toggleTime(),this.input.hit(`KeyL`)){let e=this.localLights.toggleFlashlight();this.ui&&this.ui.ui.toast(e?`手電筒開啟`:`手電筒關閉`)}if(this.input.hit(`KeyM`)&&this.audio&&(this.audio.setMuted(!this.audio.muted),this.ui&&this.ui.ui.toast(this.audio.muted?`聲音關閉`:`聲音開啟`)),this.boatCtl.update(e),this.boatSpray.update(e),this.wake.update(e),this.freeCam?this.fly.update(e):this.player.update(e),this.game.update(e),this.updateSun(),this.atmosphere.update(e,this.camera.position.y),this.applyAtmosphereReadback(),this.fft.update(e),this.seaDetail.update(e),this.query.setCamera(this.camera.position.x,this.camera.position.z),this.boatCtl.queueQueries(),this.query.update(),this.query.cpuValid){let e=this.query.cpu[0],t=Number.isFinite(e)?e:this.cameraWaterHeight??0;h.cameraUnderwater.value=+(this.camera.position.y<t-.35),h.cameraWaterHeight.value=t,this.cameraWaterHeight=t}this.caustics&&this.caustics.update(),this.marineSnow.update(this.camera,this.camera.position.y<(this.cameraWaterHeight??0)+ee),this.airMotes.update(e,this.camera,this.cameraWaterHeight??0),this.shoreSim&&this.shoreSim.update(),this.underwaterLighting.update(this.camera),this.breakers.update(this.camera),this.spray.update(),this.clouds&&this.clouds.update(e,this.camera),this.environment.update(e),this.oceanLOD.update(this.camera),this.terrain.update(this.camera),this.rocks.update(this.camera),this.debris.update(this.camera),this.reef.update(e,this.camera.position),this.village.update(e),this.vegetation&&this.vegetation.update(e,this.camera),this.whale&&this.whale.update(e,this.camera),this.boat.update(e),this.wildlife.update(e,this.camera,this.freeCam?null:this.player),this.localLights.update(this.camera,e),h.exposure.value=t.exposure,bt(this.camera),this.post.lens.update(e,this.camera.position.y<(this.cameraWaterHeight??0)),this.post.flare&&(this.post.flare.setDepthHeight(this.sceneRenderer.sceneRT.height),this.post.flare.update(this.camera,e,{aboveWater:this.camera.position.y>(this.cameraWaterHeight??0)-.02})),this.post.beginFrame(),this.underwater.updateCamera(this.camera),this.shadows.render(this.scene,this.engine.meshRenderer,this.shadows.update(this.camera,h.sunDir.value)),this.sceneRenderer.render(),this.post.flare&&this.post.flare.kernel.dispatch(1),this.post.render(),this.post.endFrame(),y.submit(),this.profiler.update(e),this.updateAudio(e),this.ui&&this.ui.update(e),this.input.endFrame()}setRenderScale(e){let t=p.clamp(Math.round(e*20)/20,.5,1);this.settings.renderScale=t,this.post.setScale(t),this.clouds&&(this.clouds.resolutionScale=t)}updateAudio(e){if(!this.audio||!this.audio.enabled)return;let t=this.camera,n=t.position,r=this._af||={fwd:new b,up:new b};t.getWorldDirection(r.fwd),r.up.set(0,1,0).applyQuaternion(t.quaternion);let i=this.cameraWaterHeight??0,a=this.terrainData.coastDistance(n.x,n.z).d;this.audio.update(e,{listener:{position:n,forward:r.fwd,up:r.up},underwater:+(n.y<i),depthBelowSurface:Math.max(0,i-n.y),surfIntensity:Math.min(1,this.shore.amplitude.value/.6),distanceToShore:Math.abs(a),coastDistance:a,waveHeight:this.shore.amplitude.value*2,windSpeed:h.windSpeed.value,windDir:h.windDir.value,daylight:1-h.night.value,nearPier:Math.abs(n.x-f.pier.x)<12&&n.z>f.pier.zStart-5&&n.z<f.pier.zEnd+8,boat:{active:this.boatCtl.driven,rpm:this.boatCtl.rpm,throttle:this.boatCtl.throttle,speed:this.boatCtl.velocity.length(),position:this.boat.group.position,listenerInside:this.player.mode===`boat`&&this.player.camMode===`first`}})}};if(/[?&]bench\b/.test(location.search)){let e=window.requestAnimationFrame.bind(window),t=window.cancelAnimationFrame.bind(window);window.requestAnimationFrame=t=>document.visibilityState===`hidden`?setTimeout(()=>t(performance.now()),16):e(t),window.cancelAnimationFrame=e=>(clearTimeout(e),t(e))}var Q=new de;if(!navigator.gpu)throw Q.setLoadingError(`這台裝置的瀏覽器不支援 WebGPU，喵喵海島釣魚跑不起來。請用新版 Safari／Chrome，或換電腦玩。`),Error(`no-webgpu`);var $=new St;window.__ui=Q,$.init((e,t,n)=>Q.setLoading(e,t,n)).then(async()=>{$.ui=new pe($,Q),Q.setLoading(1,`準備好了`),await Q.hideLoader(),$.qs.has(`bench`)?(window.__bench=new(await(x(async()=>{let{Bench:e}=await import(`./Bench-DItHLgNv.js`);return{Bench:e}},__vite__mapDeps([0,1]),import.meta.url))).Bench($),$.qs.has(`auto`)&&(window.__job=window.__bench.auto($.qs.get(`auto`),{runs:Number($.qs.get(`runs`))||1})),$.qs.has(`wdbg`)&&$.waterMaterial&&($.waterMaterial.debugMode.value=Number($.qs.get(`wdbg`))),$.qs.has(`shots`)&&(window.__job=window.__bench.shots($.qs.get(`shots`).split(`,`),{tag:$.qs.get(`tag`)||`shot`,dt:Number($.qs.get(`dt`))||0,seq:Number($.qs.get(`seq`))||1,every:Number($.qs.get(`every`))||1}))):$.start(),Q.showStartOverlay(()=>{$.input.requestLock(),$.audio&&$.audio.resume()})}).catch(e=>{console.error(e),Q.setLoadingError(`出了點問題：`+e.message)});export{k as t};