import{$ as e,B as t,G as n,Nn as r,On as i,Pt as a,Q as o,S as s,W as c,bn as l,k as u,p as d,st as f,tr as p,wt as m}from"./three.core-C--5OK1a.js";import{TIER_COLOR as h,TYPE_COLOR as g}from"./Damage-ubkw3-qT.js";var _=(e,t,n)=>e<t?t:e>n?n:e,v=e=>e<0?0:e>1?1:e,y=(e,t=0)=>typeof e==`number`&&Number.isFinite(e)?e:t,b=e=>{let t=(e|0)*374761393+668265263;return t=(t^t>>>13)*1274126177,((t^t>>>16)>>>0)/4294967296},x=new p,S=new d;function C(e,t,i={}){let a=new m(1,1,1,1);i.ground&&a.rotateX(-Math.PI*.5);let o=new n;o.index=a.index,o.setAttribute(`position`,a.getAttribute(`position`)),o.setAttribute(`uv`,a.getAttribute(`uv`));let s={};for(let[n,r]of t){let t=new Float32Array(e*r),i=new c(t,r);i.setUsage(u),o.setAttribute(n,i),s[n]=i}return o.instanceCount=0,o.boundingSphere=new r(new p,1e5),a.dispose(),{geo:o,attrs:s,count:e}}var w=[`0`,`1`,`2`,`3`,`4`,`5`,`6`,`7`,`8`,`9`,`!`,`+`,`−`,`×`,`%`,` `],T=(()=>{let e=new Map;return w.forEach((t,n)=>e.set(t,n)),e.set(`-`,12),e.set(`x`,13),e})(),E=4,D=128;function O(t){let n=()=>{let e=document.createElement(`canvas`);return e.width=512,e.height=512,e},r=`bold ${Math.round(D*.8)}px "Palatino Linotype", Palatino, "Book Antiqua", Georgia, "Times New Roman", serif`,i=n(),c=n(),l=i.getContext(`2d`,{willReadFrequently:!0}),u=c.getContext(`2d`,{willReadFrequently:!0}),d=new Float32Array(w.length);for(let e of[l,u])e.clearRect(0,0,512,512),e.font=r,e.textAlign=`center`,e.textBaseline=`middle`,e.fillStyle=`#fff`,e.strokeStyle=`#fff`,e.lineJoin=`round`,e.lineCap=`round`,e.miterLimit=2;u.lineWidth=D*.135;for(let e=0;e<w.length;e++){let t=w[e],n=e%E*D+D*.5,r=Math.floor(e/E)*D+D*.52,i=D*.5;try{i=l.measureText(t).width}catch{}d[e]=_(i/D,.16,1),t!==` `&&(l.fillText(t,n,r),u.strokeText(t,n,r),u.fillText(t,n,r))}let f=l.getImageData(0,0,512,512).data,p=u.getImageData(0,0,512,512).data,m=new Uint8Array(1048576);for(let e=0;e<512;e++){let t=e%D/D,n=Math.round(v(1.05-t*1.15)*255);for(let t=0;t<512;t++){let r=(e*512+t)*4,i=f[r+3],a=p[r+3];m[r]=i,m[r+1]=a>i?a-i:0,m[r+2]=n,m[r+3]=255}}let h=new s(m,512,512,a);return h.colorSpace=``,h.minFilter=e,h.magFilter=o,h.generateMipmaps=!0,h.anisotropy=Math.min(4,t?.maxAniso??1),h.needsUpdate=!0,{tex:h,widths:d}}var k=56,A=392,j=class{constructor(e,n){this.engine=e,this.combat=n,this.numbers=[],this._seq=0,this._stack=new Map,this._stops=[],this._shakeBudget=0,this._lastShake=-1,this.group=new t,this.group.name=`combat:numbers`,this.group.matrixAutoUpdate=!1,this.batch=null,this.mat=null,this.atlas=null,this.enabled=!0,this.drawNumbers=!0,this._hudChecked=-1}init(){let{tex:e,widths:t}=O(this.engine);this.atlas=e,this.glyphW=t,this.batch=C(A,[[`aPos`,3],[`aCell`,2],[`aTint`,3],[`aMeta`,4]]),this.mat=new i({transparent:!0,depthTest:!1,depthWrite:!1,blending:1,side:2,uniforms:{uAtlas:{value:e},uRight:{value:new p(1,0,0)},uUp:{value:new p(0,1,0)},uCell:{value:1/E}},vertexShader:`
        attribute vec3 aPos; attribute vec2 aCell; attribute vec3 aTint; attribute vec4 aMeta;
        uniform vec3 uRight; uniform vec3 uUp; uniform float uCell;
        varying vec2 vUv; varying vec3 vTint; varying vec3 vMeta;
        void main() {
          vUv = aCell + uv * uCell;
          vTint = aTint;
          vMeta = aMeta.yzw;
          vec3 wp = aPos + uRight * position.x * aMeta.x + uUp * position.y * aMeta.x;
          gl_Position = projectionMatrix * viewMatrix * vec4( wp, 1.0 );
        }`,fragmentShader:`
        precision highp float;
        uniform sampler2D uAtlas;
        varying vec2 vUv; varying vec3 vTint; varying vec3 vMeta;
        void main() {
          vec3 s = texture2D( uAtlas, vUv ).rgb;
          float body = s.r;
          float line = s.g;
          float a = clamp( body + line * 0.98, 0.0, 1.0 ) * vMeta.x;
          if ( a < 0.008 ) discard;
          // struck-metal read: bright top, warm core, near-black rim
          vec3 lit = vTint * ( 0.62 + s.b * vMeta.z );
          vec3 rim = vTint * 0.045 + vec3( 0.008, 0.006, 0.006 );
          vec3 c = mix( rim, lit, smoothstep( 0.35, 0.72, body ) );
          gl_FragColor = vec4( c, a );
        }`});let n=new f(this.batch.geo,this.mat);n.frustumCulled=!1,n.renderOrder=40,n.userData.noGBuffer=!0,n.userData.occluder=!1,n.userData.noOcclude=!0,this.mesh=n,this.group.add(n),this.engine.scene.add(this.group)}land(e){if(e)try{e.dot||(this.hitstop(e.source,y(e.hitstop,.05)*(e.lethal?1.35:1)),this.hitstop(e.target,y(e.hitstop,.05)*(e.lethal?1.6:1.15)),this.knockback(e),this.shake(e)),this.number(e),!e.dot&&(e.crit||y(e.impact,0)>1.1||e.lethal)&&this.impactPulse(e)}catch(e){console.warn(`[hitfeel] land failed —`,e?.message??e)}}hitstop(e,t){let n=_(y(t,0),0,.16);if(!e||n<=.004)return;let r=this.engine.clock.elapsed+n;if(e.isHero){let t=e.graph?.act;if(!t)return;let n=this._stops.find(e=>e.obj===t);if(n){n.until=Math.max(n.until,r);return}this._stops.push({obj:t,until:r,prev:y(t.speed,1),kind:`anim`}),t.speed=.045;return}let i=e.anim;if(!i||typeof i.speed!=`number`)return;let a=this._stops.find(e=>e.obj===i);a?a.until=Math.max(a.until,r):(this._stops.push({obj:i,until:r,prev:i.speed,kind:`anim`}),i.speed=.05)}knockback(e){let t=e.target;if(!t||t.isHero)return;let n=y(e.knockback,0);if(n<=.02)return;let r=0,i=1,a=e.hitPoint;a&&Number.isFinite(a.x)?(r=y(t.position?.x,0)-a.x,i=y(t.position?.z,0)-a.z):e.source?.position&&(r=y(t.position?.x,0)-y(e.source.position.x,0),i=y(t.position?.z,0)-y(e.source.position.z,0));let o=Math.hypot(r,i);o<1e-4?(r=0,i=1):(r/=o,i/=o);let s=t.def?.isBoss?.05:t.elite?.34:.62;typeof t.kbX==`number`&&(t.kbX+=r*n*s,t.kbZ+=i*n*s);let c=y(e.stagger,0);if(c>.22&&!t.def?.isBoss){let e=this.engine.get(`ai`)?.byEntity?.get?.(t);e&&(e.staggerFor=Math.max(y(e.staggerFor,0),_(c*.9,.18,1.1)))}}shake(e){let t=y(e.shake,0);if(t<.012)return;let n=this.engine.clock.elapsed;if(n-this._lastShake<.045)return;this._lastShake=n;let r=this.engine.camera,i=1,a=e.hitPoint;r&&a&&Number.isFinite(a.x)&&(i=v(1-Math.hypot(a.x-r.position.x,a.z-r.position.z)/52),i=.35+i*i*.65);let o=_(t*i*(e.crit?1.35:1),.012,.85);this.engine.bus.emit(`camera:shake`,{amp:o,freq:_(26-o*22,8,28),duration:_(.16+o*.7,.14,.8)})}number(e){if(!e||!(y(e.amount,0)>0)&&!e.text)return;let t=this.engine.bus,n=e.tier??(e.crit?`crit`:`normal`),r=!!e.target?.isHero,i=h[r?`player`:n]??h.normal;if(S.setHex(i),e.type&&e.type!==`physical`&&g[e.type]&&S.lerp(M(e.type),n===`crit`||n===`brutal`?.35:.62),t.emit(`damage:number`,{amount:e.amount,tier:n,type:e.type,crit:!!e.crit,color:S.getHex(),at:e.hitPoint??e.target?.position??null,target:e.target,dot:!!e.dot}),!this.drawNumbers||!this.batch)return;let a=e.target,o=x.set(0,0,0),s=e.hitPoint,c=y(a?.height,y(a?.stats?.height,1.8));if(s&&Number.isFinite(s.x))o.set(s.x,s.y,s.z);else if(a?.position&&Number.isFinite(a.position.x))o.set(a.position.x,a.position.y+c*.72,a.position.z);else return;let l=this.engine.clock.elapsed,u=this._stack.get(a);(!u||l-u.t>.85)&&(u={n:0,t:l}),u.n=(u.n+1)%6,u.t=l,this._stack.set(a,u);let d=++this._seq,f=b(d*7+11),p=b(d*13+5),m=[],_=String(Math.max(1,Math.round(y(e.amount,1))));for(let e=0;e<_.length&&e<6;e++)m.push(T.get(_[e])??0);e.crit&&m.length<6&&m.push(10),this.numbers.length>=k&&this.numbers.shift();let v=n===`crit`||n===`brutal`||n===`execute`;this.numbers.push({x:o.x+(f-.5)*.5,y:o.y+.18+u.n*.2,z:o.z+(p-.5)*.5,vx:(f-.5)*.55,vz:(p-.5)*.55,vy:v?2.05:1.62,age:0,life:e.dot?.72:v?1.35:1.05,frac:(e.dot?.034:v?.078:.052)*(r?1.15:1),pop:v?1.9:1.4,tint:S.clone(),glyphs:m,seed:d,bevel:v?1.05:.66})}impactPulse(e){let t=this.combat?.groundFX;if(!t)return;let n=e.target,r=y(e.hitPoint?.x,y(n?.position?.x,NaN)),i=y(e.hitPoint?.z,y(n?.position?.z,NaN));if(!Number.isFinite(r)||!Number.isFinite(i))return;let a=e.lethal?1.5:e.crit?1.1:.85;t.pulse(r,i,y(e.impact,1)*1.25*a,e.lethal?16765088:g[e.type]??16769211)}update(e,t){for(let e=this._stops.length-1;e>=0;e--){let n=this._stops[e];if(!(t<n.until)){try{n.obj.speed=n.prev}catch{}this._stops.splice(e,1)}}if(t-this._hudChecked>.5){this._hudChecked=t;let e=this.engine.get(`hud`);e&&!e.__dead&&(e.drawsDamageNumbers===!0||typeof e.damageNumber==`function`||typeof e.combat?.onDamage==`function`)&&(this.drawNumbers=!1,this.numbers.length&&(this.numbers.length=0))}if(!this.batch)return;let n=this.batch.attrs,r=n.aPos.array,i=n.aCell.array,a=n.aTint.array,o=n.aMeta.array,s=1/E,c=0,l=this.engine.camera,u=l?Math.tan((l.fov??46)*Math.PI/360):.42;for(let t=this.numbers.length-1;t>=0;t--){let n=this.numbers[t];if(n.age+=e,n.age>=n.life){this.numbers.splice(t,1);continue}let d=n.age/n.life,f=n.vy*n.age*(1-d*.62),p=Math.sin(n.age*5.2+n.seed*.7)*.055*(1-d),m=n.x+n.vx*n.age*(1-d*.5)+p,h=n.y+f,g=n.z+n.vz*n.age*(1-d*.5),y=v(n.age/.11),b=26;l&&(b=Math.hypot(m-l.position.x,h-l.position.y,g-l.position.z));let x=_(2*b*u,4,90)*n.frac*(1+(n.pop-1)*Math.sin(y*Math.PI*.85)*(1-y*.55)),S=v(y*1.6)*(1-v((d-.62)/.38)**1.5),C=0;for(let e of n.glyphs)C+=(this.glyphW[e]??.5)+.05;let w=-C*.5;for(let e=0;e<n.glyphs.length&&!(c>=A);e++){let t=n.glyphs[e],l=(this.glyphW[t]??.5)+.05,u=(w+l*.5)*x;w+=l;let d=c*3,f=c*2,p=c*4;r[d]=m+u,r[d+1]=h,r[d+2]=g,i[f]=t%E*s,i[f+1]=1-(Math.floor(t/E)+1)*s,a[d]=n.tint.r,a[d+1]=n.tint.g,a[d+2]=n.tint.b,o[p]=x,o[p+1]=S,o[p+2]=n.bevel,o[p+3]=0,c++}}this.batch.geo.instanceCount=c,c>0&&(n.aPos.needsUpdate=!0,n.aCell.needsUpdate=!0,n.aTint.needsUpdate=!0,n.aMeta.needsUpdate=!0),this.mesh.visible=c>0;let d=this.engine.camera;if(d){let e=d.matrixWorld.elements;this.mat.uniforms.uRight.value.set(e[0],e[1],e[2]),this.mat.uniforms.uUp.value.set(e[4],e[5],e[6])}}reset(){this.numbers.length=0,this._stack.clear();for(let e of this._stops)try{e.obj.speed=e.prev}catch{}this._stops.length=0,this.batch&&(this.batch.geo.instanceCount=0)}dispose(){this.reset();try{this.engine.scene.remove(this.group),this.batch?.geo.dispose(),this.mat?.dispose(),this.atlas?.dispose()}catch{}}};function M(e){return N.setHex(g[e]??16777215)}var N=new d,P={CIRCLE:0,RING:1,CONE:2,LINE:3,RETICLE:4,PULSE:5},F=48,I=class{constructor(e){this.engine=e,this.items=[],this._seq=0,this.group=new t,this.group.name=`combat:ground`,this.group.matrixAutoUpdate=!1,this.batch=null,this._terrain=null}init(){this.batch=C(F,[[`aCentre`,3],[`aSize`,2],[`aYaw`,1],[`aColor`,3],[`aParams`,4],[`aFade`,1]],{ground:!0}),this.mat=new i({transparent:!0,depthTest:!0,depthWrite:!1,blending:1,premultipliedAlpha:!0,side:2,uniforms:{uTime:{value:0},uExpNorm:{value:1}},vertexShader:`
        attribute vec3 aCentre; attribute vec2 aSize; attribute float aYaw;
        attribute vec3 aColor;  attribute vec4 aParams; attribute float aFade;
        varying vec2 vL; varying vec3 vC; varying vec4 vP; varying float vF;
        void main() {
          vec2 l = vec2( position.x, position.z ) * 2.0;
          vL = l;
          vC = aColor; vP = aParams; vF = aFade;
          float c = cos( aYaw ), s = sin( aYaw );
          vec2 r = vec2( l.x * c - l.y * s, l.x * s + l.y * c ) * aSize * 0.5;
          vec3 wp = aCentre + vec3( r.x, 0.0, r.y );
          gl_Position = projectionMatrix * viewMatrix * vec4( wp, 1.0 );
        }`,fragmentShader:`
        precision highp float;
        uniform float uTime;
        /* 1.85 / live exposure gain — see the material comment. 1.0 means the
           pipeline is running at the reference gain the ceilings assume. */
        uniform float uExpNorm;
        varying vec2 vL; varying vec3 vC; varying vec4 vP; varying float vF;

        /* Exposure-safe ceilings. See the comment on the material.
           RING_LUM / AREA_LUM replace the old per-channel CEIL: clamping channels
           railed red first, let green climb behind it and resolved every ground
           read as pale cream line art. A LUMINANCE target scales the colour as a
           whole, so the read stays under the hero's lit value AND keeps its hue. */
        /* MEASURED, not authored by eye. The grade pass is strongly expansive —
           the crypt look is blackPoint 0.028 / whitePoint 0.72 / contrast 1.38
           around pivot 0.44, a ~3x lift on midtones — so a value that looks safe
           in the HDR buffer resolves as clipped white on screen. 0.30 HDR luma
           through exposure(1.87) -> ACES -> sRGB -> grade lands at 253/255,
           which is exactly how a 5.4 m ring telegraph became the pure-white
           500 px circle that owned the dungeon frame. Solved for a target
           instead: 0.052 lands at ~140/255 in the crypt, ~180 on the night moor —
           a hot legible rim that sits below the lit flagstones beside it. */
        #define RING_LUM 0.115       /* SAFETY RAIL — see L_RIM for the authored level */
        #define AREA_LUM 0.050       /* safety rail for an area fill */
        #define L_RIM  0.078         /* authored peak LUMINANCE of the bright edge */
        #define WASH   0.13          /* interior tint gain — a cast, not a paint */
        #define SHADE  0.010         /* engraved shadow line gain (near black)   */
        #define FILL_A 0.30          /* interior coverage ceiling                */

        float band( float d, float r, float w ) { return smoothstep( w, 0.0, abs( d - r ) ); }

        /* Value noise — zero textures, a pure function of local position, so the
           frame stays byte-deterministic. This is what stops every ring in the
           game from being a geometrically perfect constant-value stroke. */
        float gHash( vec2 p ) {
          p = fract( p * vec2( 443.8975, 397.2973 ) );
          p += dot( p, p + 19.19 );
          return fract( ( p.x + p.y ) * p.x );
        }
        float gNoise( vec2 p ) {
          vec2 i = floor( p ), f = fract( p );
          f = f * f * ( 3.0 - 2.0 * f );
          return mix( mix( gHash( i ), gHash( i + vec2( 1.0, 0.0 ) ), f.x ),
                      mix( gHash( i + vec2( 0.0, 1.0 ) ), gHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
        }
        float gFbm( vec2 p ) {
          float a = 0.5, s = 0.0, n = 0.0;
          for ( int i = 0; i < 3; i++ ) { s += gNoise( p ) * a; n += a; p *= 2.03; a *= 0.5; }
          return s / n;
        }

        void main() {
          float shape = vP.x;
          float prog  = vP.y;
          float dd    = length( vL );
          float aa    = max( fwidth( dd ), 0.0022 ) * 1.5;
          float ang   = atan( vL.y, vL.x );

          /* Rim half-width in local (normalised-radius) units. Floored at a
             couple of pixels so it never vanishes, and capped so a 20 m ring is
             not outlined with a 2 m band. */
          float rw = clamp( aa * 2.1, 0.007, 0.045 );

          float fill = 0.0;     // wide, tints the floor, never hides it
          float edge = 0.0;     // thin, bright: this is what the player reads
          float dark = 0.0;     // thin, near-black, inset behind the bright edge

          if ( shape < 0.5 ) {
            /* filling disc — the classic ARPG danger read */
            float inside = smoothstep( aa, -aa, dd - 1.0 );
            float swept  = smoothstep( aa, -aa, dd - prog );
            // hatching gives the fill texture so it never reads as flat vinyl
            float hx = sin( ( vL.x + vL.y ) * 34.0 + uTime * 0.4 );
            float hatch = 0.74 + 0.26 * smoothstep( -0.25, 0.35, hx );
            fill = inside * ( 0.50 + swept * 0.50 ) * hatch;
            edge = band( dd, 1.0, rw )
                 + band( dd, prog, rw * 1.7 ) * 0.85 * step( 0.03, prog );
            dark = inside * band( dd, 1.0 - rw * 3.2, rw * 1.5 );
          } else if ( shape < 1.5 ) {
            /* annulus */
            float inner = vP.z;
            float inside = smoothstep( aa, -aa, dd - 1.0 ) * smoothstep( -aa, aa, dd - inner );
            float hatch = 0.70 + 0.30 * sin( ang * 26.0 + uTime * 1.6 );
            fill = inside * ( 0.55 + 0.45 * hatch );
            edge = band( dd, 1.0, rw ) + band( dd, inner, rw ) * 0.85;
            dark = inside * ( band( dd, 1.0 - rw * 3.2, rw * 1.5 )
                            + band( dd, inner + rw * 3.2, rw * 1.5 ) );
          } else if ( shape < 2.5 ) {
            /* cone: local +X is forward. The angular term is converted to arc
               length so the radial edges are the same thickness as the arc. */
            float halfArc = vP.z;
            float dang   = ( abs( ang ) - halfArc ) * max( dd, 0.06 );
            float within = smoothstep( aa, -aa, dang );
            float inside = within * smoothstep( aa, -aa, dd - 1.0 );
            float swept  = within * smoothstep( aa, -aa, dd - prog );
            float hatch = 0.72 + 0.28 * smoothstep( -0.2, 0.4, sin( dd * 30.0 - uTime * 3.0 ) );
            fill = inside * ( 0.48 + 0.52 * swept ) * hatch;
            edge = within * band( dd, 1.0, rw )
                 + within * band( dd, prog, rw * 1.8 ) * 0.9 * step( 0.03, prog )
                 + smoothstep( aa, -aa, dd - 1.0 ) * band( dang, 0.0, rw ) * 0.9;
            dark = inside * ( band( dd, 1.0 - rw * 3.2, rw * 1.5 )
                            + band( dang, -rw * 3.2, rw * 1.5 ) );
          } else if ( shape < 3.5 ) {
            /* rectangle / beam footprint, forward along +X from x = -1.
               across is normalised to the half-width, so it needs its own
               screen-space derivative — reusing the radial one would make the
               lane edges thick on a long thin quad. */
            float across = abs( vL.y );
            float along  = ( vL.x + 1.0 ) * 0.5;
            float ax = max( fwidth( across ), 0.004 ) * 1.5;
            float ay = max( fwidth( along ), 0.002 ) * 1.5;
            float rx = clamp( ax * 2.1, 0.02, 0.16 );
            float inside = smoothstep( ax, -ax, across - 1.0 )
                         * smoothstep( -ay, ay, along ) * smoothstep( ay, -ay, along - 1.0 );
            float swept  = smoothstep( ay, -ay, along - max( prog, 0.02 ) );
            fill = inside * ( 0.48 + 0.52 * swept );
            edge = inside * ( band( across, 1.0, rx ) )
                 + inside * band( across, 0.0, rx * 1.6 ) * 0.55
                 + smoothstep( ax, -ax, across - 1.0 ) * band( along, 1.0, ay * 2.4 ) * 0.8;
            dark = inside * band( across, 1.0 - rx * 2.6, rx * 1.3 );
          } else if ( shape < 4.5 ) {
            /* soft-lock reticle: dashed rotating ring + four chevrons. No fill —
               it is persistent, so it must never compete with the action. */
            float rot = ang + uTime * 0.9;
            float dash = step( 0.34, fract( rot * 2.5 ) );
            float ring = band( dd, 0.94, rw ) * dash;
            float ring2 = band( dd, 0.62, rw * 0.8 ) * 0.30;
            float ch = 0.0;
            for ( int i = 0; i < 4; i++ ) {
              float a0 = float( i ) * 1.5707963;
              float d2 = abs( atan( sin( ang - a0 ), cos( ang - a0 ) ) );
              ch += smoothstep( 0.30, 0.0, d2 ) * band( dd, 1.12 + 0.05 * sin( uTime * 3.4 ), rw * 1.4 );
            }
            edge = ( ring + ring2 + ch ) * 0.62;
          } else {
            /* impact pulse: a thin expanding shock ring */
            float r = mix( 0.12, 1.0, prog );
            float w = rw * 1.6 + 0.09 * ( 1.0 - prog );
            edge = band( dd, r, w ) * ( 1.0 - prog );
            fill = smoothstep( aa, -aa, dd - r ) * ( 1.0 - prog ) * 0.5;
          }

          /* --- erosion + flow -------------------------------------------------
             A ground read is light scouring across stone. Two coupled procedural
             fields make it one, both pure functions of local position (and uTime
             for the scroll), so the frame stays byte-deterministic:

               wear  pits the outline and eats its coverage, so no edge of it is
                     geometrically clean at any zoom,
               flow  scrolls charge along the shape, so the outline is never
                     uniformly lit around its own length.

             Without these, band() returns a constant value along a perfect
             analytic circle — which is the literal definition of 1-bit line art
             and is why every ring in the game read as a debug gizmo. */
          float ero  = gFbm( vL * 5.5 + vec2( 11.0, -7.0 ) );
          float fine = gNoise( vL * 19.0 );
          float flow = gFbm( vL * 3.1 + vec2( uTime * 0.20, -uTime * 0.13 ) );
          float wear = clamp( 0.26 + ero * 1.20 - fine * 0.22, 0.0, 1.0 );
          edge *= ( 0.30 + 0.70 * wear ) * ( 0.44 + 0.64 * flow );
          /* Radial ramp on the fill: it falls away toward the boundary instead of
             ending as a flat plate against a hard rim. */
          fill *= ( 0.34 + 0.66 * ( 1.0 - smoothstep( 0.45, 1.0, dd ) ) ) * ( 0.52 + 0.60 * ero );

          float m = clamp( vF, 0.0, 1.0 );
          // Deepen chroma rather than raise value: saturation is free against a
          // luminance-measured bloom threshold, brightness is not.
          float mx = max( vC.r, max( vC.g, vC.b ) );
          vec3 tint = pow( vC / max( mx, 1e-3 ), vec3( 1.30 ) ) * min( mx, 1.0 );
          // barely any white in the rim: desaturating toward white is what makes
          // an outline read as a blown highlight instead of hot metal
          vec3 hot  = mix( tint, vec3( 1.0 ), 0.04 );
          /* Unit-luminance form of the edge colour, so L_RIM is a display
             luminance rather than "some number times whatever hue was passed".
             A saturated orange carries ~0.59 the luminance of a pale cyan at the
             same channel level, so one gain made one of them three stops hotter.
             It also lets the final ceiling be a safety rail instead of a limiter:
             a limiter flattens everything above it onto a single value, which
             erased the erosion and flow modulation and put the clean
             constant-brightness stroke straight back. */
          float hotL = max( dot( hot, vec3( 0.2126, 0.7152, 0.0722 ) ), 1e-3 );
          vec3 hotN = hot / hotL;

          /* --- SHADOW layers and LIGHT layers are not the same operation ------
             The wash and the inset scribe are SHADOW: they multiply the floor
             down, so their coverage IS their occlusion. The bright edge is LIGHT:
             it has to add on top and leave the flagstone's grain and joints
             readable straight through it. Premultiplied blending resolves as
             dst * ( 1 - A ) + C, so keeping C while holding A low is exactly
             additive and raising A is exactly paint. The old composite ran the
             edge at 0.92 coverage, which erased the stone under it completely —
             that is what made a 5 m ring read as a painted white circle. */
          vec3 acc = vec3( 0.0 );
          float A = 0.0;
          float lightShare = 0.0;
          #define SHDW(LC,LA) { float la = clamp( LA, 0.0, 1.0 );             acc = ( LC ) * la + acc * ( 1.0 - la ); A = la + A * ( 1.0 - la ); }
          #define LGHT(LC,LA,OCC) { float la = clamp( LA, 0.0, 1.0 ); float oa = la * ( OCC );             acc += ( LC ) * la; A = oa + A * ( 1.0 - oa ); lightShare = max( lightShare, la ); }
          SHDW( tint * WASH,  fill * FILL_A * m )
          SHDW( tint * SHADE, dark * 0.52 * m )
          LGHT( hotN * L_RIM, edge * 0.92 * m, 0.26 )
          #undef SHDW
          #undef LGHT

          float a = clamp( A, 0.0, 1.0 );
          if ( a < 0.006 ) discard;
          /* Hold the LUMINANCE under the authored ceiling first, then normalise
             for the live exposure gain, so the cap keeps meaning "this many
             display units" rather than "this many scene units". */
          float cap = mix( AREA_LUM, RING_LUM, clamp( lightShare * 1.7, 0.0, 1.0 ) );
          float lum = dot( acc, vec3( 0.2126, 0.7152, 0.0722 ) );
          /* Max-channel rail on top of the luma cap: a deeply saturated tint has
             a low luminance for a high red channel, so a luma-only cap still
             lets R clip — and a clipped channel is what drags the grade's
             highlight desaturation into turning the read cream-white. */
          float mxc = max( acc.r, max( acc.g, acc.b ) );
          acc *= min( 1.0, min( cap / max( lum, 1e-4 ), cap * 1.9 / max( mxc, 1e-4 ) ) );
          gl_FragColor = vec4( acc * uExpNorm, a );
        }`});let e=new f(this.batch.geo,this.mat);e.frustumCulled=!1,e.renderOrder=3,e.userData.noGBuffer=!0,e.userData.occluder=!1,e.userData.noOcclude=!0,this.mesh=e,this.group.add(e),this.engine.scene.add(this.group)}_groundY(e,t){let n=this.engine.get(`terrain`);if(n&&!n.__dead&&typeof n.heightAt==`function`){let r=n.heightAt(e,t);if(Number.isFinite(r))return r}return 0}show(e){if(!e)return null;let t=e.uid??`g${++this._seq}`,n=this.items.find(e=>e.uid===t);if(!n){if(this.items.length>=F){let e=this.items.findIndex(e=>e.kind===`pulse`);e<0&&(e=0),this.items.splice(e,1)}n={uid:t},this.items.push(n)}return n.kind=e.kind??`telegraph`,n.shape=e.shape??P.CIRCLE,n.x=y(e.x,0),n.z=y(e.z,0),n.y=Number.isFinite(e.y)?e.y:this._groundY(n.x,n.z),n.yaw=y(e.yaw,0),n.radius=Math.max(.2,y(e.radius,1)),n.inner=v(y(e.inner,0)),n.length=y(e.length,n.radius),n.width=Math.max(.1,y(e.width,n.radius)),n.angle=y(e.angle,1.2),n.color=new d(e.color??16734754),n.alpha=_(y(e.alpha,.4),0,.72),n.t0=this.engine.clock.elapsed,n.duration=Math.max(.06,y(e.duration,.6)),n.follow=e.follow??null,n.sweep=e.sweep!==!1,n.fadeIn=y(e.fadeIn,.09),n.hold=y(e.hold,0),n.dead=!1,n.prog=0,n}update2(e,t,n,r,i){let a=this.items.find(t=>t.uid===e);a&&(Number.isFinite(t)&&(a.x=t,a.y=this._groundY(t,n)),Number.isFinite(n)&&(a.z=n),Number.isFinite(r)&&(a.yaw=r),Number.isFinite(i)&&(a.forceProg=i))}hide(e,t=!1){let n=this.items.findIndex(t=>t.uid===e);if(n<0)return;let r=this.items[n];t?(r.kind=`flash`,r.t0=this.engine.clock.elapsed,r.duration=.16,r.forceProg=1):this.items.splice(n,1)}pulse(e,t,n=1.5,r=16765088,i=.34){return this.show({kind:`pulse`,shape:P.PULSE,x:e,z:t,radius:_(n,.4,9),color:r,alpha:.9,duration:i,fadeIn:0})}reticle(e,t,n,r=10476031){return this.show({uid:`__lock`,kind:`lock`,shape:P.RETICLE,x:e,z:t,radius:Math.max(.55,n),color:r,alpha:.62,duration:.35,fadeIn:.12})}clearReticle(){this.hide(`__lock`)}update(e,t){if(!this.batch)return;let n=this.batch.attrs,r=n.aCentre.array,i=n.aSize.array,a=n.aYaw.array,o=n.aColor.array,s=n.aParams.array,c=n.aFade.array,l=0;for(let e=this.items.length-1;e>=0;e--){let n=this.items[e],u=t-n.t0;if(u>n.duration+n.hold){this.items.splice(e,1);continue}if(n.follow){let e=n.follow.position??n.follow;e&&Number.isFinite(e.x)&&(n.x=e.x,n.z=e.z,n.y=this._groundY(n.x,n.z),Number.isFinite(n.follow.yaw)&&n.followYaw!==!1&&(n.yaw=n.follow.yaw))}let d=v(u/n.duration),f=Number.isFinite(n.forceProg)?n.forceProg:n.sweep?d:1,p=n.alpha;if(n.fadeIn>0&&(p*=v(u/n.fadeIn)),n.kind===`pulse`?p=n.alpha:n.kind===`flash`?p=n.alpha*(1-d)*1.15:n.kind===`residual`?p=n.alpha*(1-d)**1.35:u>n.duration&&(p*=v(1-(u-n.duration)/Math.max(.08,n.hold))),n.kind===`telegraph`&&(p*=.78+.34*d+.1*Math.sin(t*13+n.yaw)),p=Math.min(p,.92),p<=.004||l>=F)continue;let m=l*3,h=l*2,g=l*4;r[m]=n.x,r[m+1]=n.y+.055,r[m+2]=n.z;let y=n.radius*2,b=n.radius*2,x=n.yaw,S=n.inner;n.shape===P.CONE?(y=n.length*2,b=n.length*2,S=_(n.angle*.5,.05,Math.PI)):n.shape===P.LINE?(y=n.length,b=n.width,r[m]=n.x+Math.cos(n.yaw)*n.length*.5,r[m+2]=n.z+Math.sin(n.yaw)*n.length*.5,r[m+1]=this._groundY(r[m],r[m+2])+.055,S=1):n.shape===P.RING&&(S=v(n.inner)),i[h]=y,i[h+1]=b,a[l]=x,o[m]=n.color.r,o[m+1]=n.color.g,o[m+2]=n.color.b,s[g]=n.shape,s[g+1]=v(f),s[g+2]=S,s[g+3]=0,c[l]=v(p),l++}this.batch.geo.instanceCount=l,l>0&&(n.aCentre.needsUpdate=!0,n.aSize.needsUpdate=!0,n.aYaw.needsUpdate=!0,n.aColor.needsUpdate=!0,n.aParams.needsUpdate=!0,n.aFade.needsUpdate=!0),this.mesh.visible=l>0,this.mat.uniforms.uTime.value=t;let u=this.engine.vfxExposureNorm;this.mat.uniforms.uExpNorm.value=Number.isFinite(u)?_(u,.25,1):1}reset(){this.items.length=0,this.batch&&(this.batch.geo.instanceCount=0)}dispose(){this.reset();try{this.engine.scene.remove(this.group),this.batch?.geo.dispose(),this.mat?.dispose()}catch{}}},L=12,R=class{constructor(e){this.engine=e,this.group=new t,this.group.name=`combat:fx`,this.group.matrixAutoUpdate=!1,this.projectiles=[],this.beam=null,this.whirl=null,this.enabled=!0}init(){this.projBatch=C(36,[[`aPos`,3],[`aColor`,3],[`aMeta`,4]]),this.projMat=new i({transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:2,uniforms:{uRight:{value:new p(1,0,0)},uUp:{value:new p(0,1,0)}},vertexShader:`
        attribute vec3 aPos; attribute vec3 aColor; attribute vec4 aMeta;
        uniform vec3 uRight; uniform vec3 uUp;
        varying vec2 vUv; varying vec3 vC; varying float vA;
        void main() {
          vUv = uv * 2.0 - 1.0; vC = aColor; vA = aMeta.y;
          float c = cos( aMeta.z ), s = sin( aMeta.z );
          vec2 p = vec2( position.x * c - position.y * s, position.x * s + position.y * c ) * aMeta.x;
          vec3 wp = aPos + uRight * p.x + uUp * p.y;
          gl_Position = projectionMatrix * viewMatrix * vec4( wp, 1.0 );
        }`,fragmentShader:`
        precision highp float;
        varying vec2 vUv; varying vec3 vC; varying float vA;
        void main() {
          // a struck spark: hot elongated core, soft bloom halo
          float d = length( vUv * vec2( 1.0, 2.2 ) );
          float core = smoothstep( 0.55, 0.0, d );
          float halo = smoothstep( 1.15, 0.15, length( vUv ) );
          float a = clamp( core * 1.0 + halo * 0.30, 0.0, 1.0 ) * vA;
          if ( a < 0.004 ) discard;
          gl_FragColor = vec4( vC * ( 0.45 + core * 1.35 ) * a, a );
        }`});let e=new f(this.projBatch.geo,this.projMat);e.frustumCulled=!1,e.renderOrder=12,e.userData.noGBuffer=!0,e.userData.occluder=!1,this.projMesh=e,this.group.add(e);let t=new m(1,2,1,1);t.translate(.5,0,0),this.beamMat=new i({transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:2,uniforms:{uTime:{value:0},uGain:{value:0},uCore:{value:new d(15193343)},uEdge:{value:new d(8007640)}},vertexShader:`
        varying vec2 vUv; varying float vR;
        void main() {
          vUv = uv;
          vR = abs( uv.y * 2.0 - 1.0 );
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,fragmentShader:`
        precision highp float;
        uniform float uTime; uniform float uGain; uniform vec3 uCore; uniform vec3 uEdge;
        varying vec2 vUv; varying float vR;
        void main() {
          float along = vUv.x;                       // 0 at the hand, 1 at the tip
          float radial = clamp( vR, 0.0, 1.0 );
          float body = pow( 1.0 - radial, 2.0 );
          // travelling striations so the channel reads as energy, not a tube
          float flow = 0.72 + 0.28 * sin( along * 46.0 - uTime * 22.0 );
          float taper = smoothstep( 0.0, 0.06, along ) * ( 1.0 - along * 0.42 );
          float a = body * taper * flow * uGain;
          if ( a < 0.004 ) discard;
          vec3 c = mix( uEdge, uCore, body * body );
          gl_FragColor = vec4( c * a * 1.15, a );
        }`}),this.beam=new f(t,this.beamMat),this.beam.frustumCulled=!1,this.beam.visible=!1,this.beam.renderOrder=11,this.beam.userData.noGBuffer=!0,this.beam.userData.occluder=!1,this.group.add(this.beam);let n=new l(.8,1,44,1,0,Math.PI);n.rotateX(-Math.PI*.5),this.whirlMat=new i({transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:2,uniforms:{uGain:{value:0},uTime:{value:0},uCore:{value:new d(14477823)},uEdge:{value:new d(4156328)}},vertexShader:`
        varying float vT; varying float vR;
        void main() {
          vR = length( position.xz );
          vT = clamp( -atan( position.z, position.x ) / 3.14159265, 0.0, 1.0 );
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,fragmentShader:`
        precision highp float;
        uniform float uGain; uniform float uTime; uniform vec3 uCore; uniform vec3 uEdge;
        varying float vT; varying float vR;
        void main() {
          /* A motion smear, not a disc of light. The ribbon is a thin band whose
             brightness collapses toward the tail, so what reads is the blade's
             path over the last ~60° — anything wider blooms into a white plate
             and swallows the silhouette it is supposed to sell. */
          float t = vT;                                     // along the arc
          float band = smoothstep( 0.0, 0.30, vR - 0.80 ) * smoothstep( 1.0, 0.94, vR );
          float head = pow( clamp( t, 0.0, 1.0 ), 4.5 );    // brightest at the blade
          float streak = 0.72 + 0.28 * sin( t * 22.0 + uTime * 26.0 );
          float a = head * ( 0.28 + band * 0.72 ) * streak * uGain * 0.62;
          if ( a < 0.004 ) discard;
          gl_FragColor = vec4( mix( uEdge, uCore, head * 0.8 ) * a * 0.85, a );
        }`}),this.whirl=new f(n,this.whirlMat),this.whirl.frustumCulled=!1,this.whirl.visible=!1,this.whirl.renderOrder=11,this.whirl.userData.noGBuffer=!0,this.whirl.userData.occluder=!1,this.group.add(this.whirl),this.engine.scene.add(this.group)}addProjectile(e){this.projectiles.length>=L&&this.projectiles.shift(),this.projectiles.push(e)}removeProjectile(e){let t=this.projectiles.indexOf(e);t>=0&&this.projectiles.splice(t,1)}setBeam(e,t,n,r,i,a,o,s,c,l){if(!this.beam)return;if(c<=.01||o<=.05){this.beam.visible=!1;return}this.beam.visible=!0;let u=B.set(r,i,a);u.lengthSq()<1e-6&&u.set(0,0,1),u.normalize();let d=this.engine.camera;V.set(0,1,0),d&&V.set(e-d.position.x,t-d.position.y,n-d.position.z).normalize(),H.crossVectors(u,V),H.lengthSq()<1e-6&&H.set(0,1,0).cross(u),H.normalize(),V.crossVectors(H,u).normalize(),this.beam.matrix.set(u.x*o,V.x*s,H.x,e,u.y*o,V.y*s,H.y,t,u.z*o,V.z*s,H.z,n,0,0,0,1),this.beam.matrixAutoUpdate=!1,this.beam.matrixWorldNeedsUpdate=!0,this.beamMat.uniforms.uGain.value=c,l&&(this.beamMat.uniforms.uEdge.value.setHex(l),this.beamMat.uniforms.uCore.value.setHex(l).lerp(z,.62))}setWhirl(e,t,n,r,i,a,o){this.whirl&&(a<=.01?this.whirl.visible=!1:(this.whirl.visible=!0,this.whirl.position.set(e,t,n),this.whirl.rotation.y=i,this.whirl.scale.setScalar(Math.max(.3,r)),this.whirlMat.uniforms.uGain.value=v(a)*.8,o&&(this.whirlMat.uniforms.uEdge.value.setHex(o).multiplyScalar(.3),this.whirlMat.uniforms.uCore.value.setHex(o).lerp(z,.35))))}update(e,t){let n=this.engine.camera;if(n){let e=n.matrixWorld.elements;this.projMat.uniforms.uRight.value.set(e[0],e[1],e[2]),this.projMat.uniforms.uUp.value.set(e[4],e[5],e[6])}this.beamMat.uniforms.uTime.value=t,this.whirlMat.uniforms.uTime.value=t;let r=this.projBatch.attrs,i=r.aPos.array,a=r.aColor.array,o=r.aMeta.array,s=0;for(let e of this.projectiles){S.setHex(e.color??13350143);for(let t=0;t<3&&!(s>=36);t++){let n=t*.055,r=s*3,c=s*4;i[r]=e.x-e.dx*e.speed*n,i[r+1]=e.y-e.dy*e.speed*n,i[r+2]=e.z-e.dz*e.speed*n,a[r]=S.r,a[r+1]=S.g,a[r+2]=S.b,o[c]=(e.size??.55)*(1-t*.24),o[c+1]=v(e.alpha??1)*(1-t*.34),o[c+2]=(e.spin??0)-t*.5,o[c+3]=0,s++}}this.projBatch.geo.instanceCount=s,s>0&&(r.aPos.needsUpdate=!0,r.aColor.needsUpdate=!0,r.aMeta.needsUpdate=!0),this.projMesh.visible=s>0}reset(){this.projectiles.length=0,this.beam&&(this.beam.visible=!1),this.whirl&&(this.whirl.visible=!1),this.projBatch&&(this.projBatch.geo.instanceCount=0)}dispose(){this.reset();try{this.engine.scene.remove(this.group),this.projBatch?.geo.dispose(),this.projMat?.dispose(),this.beam?.geometry.dispose(),this.beamMat?.dispose(),this.whirl?.geometry.dispose(),this.whirlMat?.dispose()}catch{}}},z=new d(16777215),B=new p,V=new p,H=new p;export{R as AbilityFX,I as GroundFX,j as HitFeel,P as SHAPE};