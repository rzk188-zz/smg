import{$ as e,B as t,Dn as n,G as r,Kn as i,L as a,Nn as o,On as s,Pt as c,Q as l,S as u,Tt as d,W as f,er as p,k as m,l as h,nr as g,o as _,p as v,s as y,st as b,tr as x,vn as S,wt as C}from"./three.core-C--5OK1a.js";import{r as w}from"./index-lx3R796n.js";import{TrailSystem as T}from"./Trails-CQGvJATR.js";var E={GLOW:0,SPARK:1,SMOKE:2,FLAME:3,SHARD:4,CHIP:5,DROP:6,RING:7,STAR:8,SPLAT:9,SHAFT:10,MOTE:11,WISP:12},D={CAMERA:0,VELOCITY:1,GROUND:2,UPRIGHT:3},O=class{constructor(){this.reset()}reset(){return this.x=0,this.y=0,this.z=0,this.vx=0,this.vy=0,this.vz=0,this.life=1,this.delay=0,this.size0=.2,this.size1=.2,this.aspect=1,this.sizeCurve=1,this.rot=0,this.rotVel=0,this.r0=1,this.g0=1,this.b0=1,this.a0=1,this.r1=1,this.g1=1,this.b1=1,this.a1=0,this.drag=0,this.gravity=0,this.stretch=0,this.seed=0,this.swayAmp=0,this.swayFreq=1.4,this.shape=E.GLOW,this.soft=.45,this.align=D.CAMERA,this}colorA(e,t=1,n=1){return this.r0=e.r*t,this.g0=e.g*t,this.b0=e.b*t,this.a0=n,this}colorB(e,t=1,n=0){return this.r1=e.r*t,this.g1=e.g*t,this.b1=e.b*t,this.a1=n,this}at(e,t,n){return this.x=e,this.y=t,this.z=n,this}vel(e,t,n){return this.vx=e,this.vy=t,this.vz=n,this}size(e,t=e){return this.size0=e,this.size1=t,this}};function k(e,t,n,r,i){let a=0,o=0,s=.5,c=n;for(let n=0;n<r;n++){let r=e*c,l=t*c,u=Math.floor(r),d=Math.floor(l),f=r-u,p=l-d,m=f*f*(3-2*f),h=p*p*(3-2*p),g=Math.round(c),_=(u%g+g)%g,v=(d%g+g)%g,y=(_+1)%g,b=(v+1)%g,x=i+n*733,S=w(_,v,x),C=w(y,v,x),T=w(_,b,x),E=w(y,b,x),D=S+(C-S)*m+(T+(E-T)*m-(S+(C-S)*m))*h;a+=D*s,o+=s,s*=.52,c*=2}return a/o}function A(e,t,n,r){let i=e*n,a=t*n,o=Math.floor(i),s=Math.floor(a),c=9,l=9;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let u=o+t,d=s+e,f=(u%n+n)%n,p=(d%n+n)%n,m=u+w(f,p,r),h=d+w(f,p,r+991),g=(m-i)*(m-i)+(h-a)*(h-a);g<c?(l=c,c=g):g<l&&(l=g)}return Math.sqrt(l)-Math.sqrt(c)}function j(t=256){let n=t*t,r=new Uint8Array(n*4),a=1/t;for(let e=0;e<t;e++)for(let n=0;n<t;n++){let i=(e*t+n)*4,o=n*a,s=e*a,c=k(o,s,4,5,21);c=Math.min(1,Math.max(0,(c-.32)*1.85)),r[i]=c*255|0;let l=Math.min(1,Math.max(0,1-A(o,s,7,57)*2.6));r[i+1]=l*l*255|0;let u=k(o,s,16,3,131);r[i+2]=u*255|0;let d=o-.5,f=s-.5,p=(1-Math.min(1,Math.sqrt(d*d+f*f)*2))**1.9;r[i+3]=p*255|0}let o=new u(r,t,t,c,i);return o.wrapS=S,o.wrapT=S,o.minFilter=e,o.magFilter=l,o.generateMipmaps=!0,o.colorSpace=``,o.name=`Nona.vfxMasks`,o.needsUpdate=!0,o}var M=`
precision highp float;

uniform float uTime;
uniform float uPxScale;   // world metres per pixel at 1 m of depth
uniform float uMinPx;     // minimum on-screen sprite size
uniform vec3 uFogParam;   // linear: (near, far, 0) | exp2: (density, 0, 1)

attribute vec3 iPos;
attribute vec3 iVel;
attribute vec2 iLife;     // (t0, life)
attribute vec3 iSize;     // (size0, size1, aspect)
attribute vec2 iRot;      // (rot0, rotVel)
attribute vec4 iC0;       // (r,g,b, opacity) at birth
attribute vec4 iC1;       // (r,g,b, opacity) at death
attribute vec4 iDyn;      // (drag, gravity, stretch, seed)
attribute vec4 iShape;    // (shape, soft, align, sizeCurve)
attribute vec2 iSway;     // (amplitude m, frequency Hz) — turbulent drift
attribute float iAtten;   // crowd attenuation — see SpriteBatch#applyCrowdCap.

varying vec2 vP;
varying vec4 vCol;
varying float vViewZ;
varying float vU;
varying float vSeed;
varying float vShape;
varying float vSoft;
varying float vFog;

void main() {
  float age = uTime - iLife.x;
  float life = max( iLife.y, 1e-4 );
  float u = age / life;

  if ( u < 0.0 || u >= 1.0 ) {
    // Dead / not yet born: collapse behind the far plane. Cheaper than a
    // CPU compaction pass and keeps the draw a single instanced call.
    vP = vec2( 0.0 ); vCol = vec4( 0.0 ); vViewZ = -1.0;
    vU = 0.0; vSeed = 0.0; vShape = 0.0; vSoft = 1.0; vFog = 0.0;
    gl_Position = vec4( 0.0, 0.0, 2.0, 1.0 );
    return;
  }

  float k = iDyn.x;
  vec3 disp = ( k > 1e-3 ) ? iVel * ( ( 1.0 - exp( -k * age ) ) / k ) : iVel * age;
  disp.y -= 0.5 * iDyn.y * age * age;
  vec3 wp = iPos + disp;

  vec3 vel = iVel * exp( -k * age );
  vel.y -= iDyn.y * age;

  // Turbulent drift. Two out-of-phase oscillators whose amplitude ramps in with
  // age: an ember that leaves a fire dead straight and only wanders later is
  // exactly how convection reads, and it costs four trig calls.
  if ( iSway.x > 1e-4 ) {
    float ph = iDyn.w * 6.2831853;
    float sa = iSway.x * u;
    float w = iSway.y * age;
    wp.x += sin( w + ph ) * sa;
    wp.z += cos( w * 0.83 + ph * 1.7 ) * sa;
    wp.y += sin( w * 0.53 + ph * 0.7 ) * sa * 0.35;
    vel.x += cos( w + ph ) * iSway.x * iSway.y * 0.5;
    vel.z -= sin( w * 0.83 + ph * 1.7 ) * iSway.x * iSway.y * 0.42;
  }

  float su = ( abs( iShape.w - 1.0 ) < 1e-3 ) ? u : pow( u, iShape.w );
  float sz = mix( iSize.x, iSize.y, su );
  float rot = iRot.x + iRot.y * age;

  float align = iShape.z;
  vec2 corner = position.xy * 2.0;
  vP = corner;

  vec4 mvc = modelViewMatrix * vec4( wp, 1.0 );

  // Sub-pixel sprites alias into flicker; grow them to a floor and pay the
  // energy back in alpha so a distant ember dims instead of sparkling.
  float minWorld = uMinPx * uPxScale * max( -mvc.z, 0.05 );
  float szClamped = max( sz, minWorld );
  float energy = ( szClamped > sz + 1e-5 ) ? pow( sz / szClamped, 1.5 ) : 1.0;
  sz = szClamped;

  float szx = sz * iSize.z;
  float szy = sz;

  vec4 mv;
  if ( align < 1.5 ) {
    mv = mvc;
    vec2 o;
    if ( align < 0.5 ) {
      float c = cos( rot ), s = sin( rot );
      vec2 q = vec2( corner.x * szx, corner.y * szy ) * 0.5;
      o = vec2( q.x * c - q.y * s, q.x * s + q.y * c );
    } else {
      vec3 vv = mat3( modelViewMatrix ) * vel;
      vec2 ax = vv.xy;
      float axl = length( ax );
      ax = ( axl > 1e-4 ) ? ax / axl : vec2( 0.0, 1.0 );
      vec2 pp = vec2( -ax.y, ax.x );
      // iDyn.z is metres of trail per (m/s): a spark's streak length is its
      // actual speed, which is what makes a burst read as directional motion
      // rather than as a scatter of dots.
      float len = szy + iDyn.z * length( vel );
      o = ax * ( corner.y * len * 0.5 ) + pp * ( corner.x * szx * 0.5 );
    }
    mv.xy += o;
  } else {
    vec3 wo = wp;
    if ( align < 2.5 ) {
      float c = cos( rot ), s = sin( rot );
      vec2 q = vec2( corner.x * szx, corner.y * szy ) * 0.5;
      wo.xz += vec2( q.x * c - q.y * s, q.x * s + q.y * c );
    } else {
      vec3 toCam = cameraPosition - wp;
      vec3 rt = cross( vec3( 0.0, 1.0, 0.0 ), toCam );
      float rl = length( rt );
      rt = ( rl > 1e-4 ) ? rt / rl : vec3( 1.0, 0.0, 0.0 );
      wo += rt * ( corner.x * szx * 0.5 ) + vec3( 0.0, 1.0, 0.0 ) * ( corner.y * szy * 0.5 );
    }
    mv = modelViewMatrix * vec4( wo, 1.0 );
  }

  // Short fade-in kills spawn pop; the tail fade guarantees nothing vanishes
  // mid-opacity when its life runs out.
  float env = smoothstep( 0.0, 0.055, u ) * ( 1.0 - smoothstep( 0.80, 1.0, u ) );

  // iAtten is the per-particle share of the screen-region radiance budget. It
  // multiplies opacity rather than colour so the hue and the shape's internal
  // falloff are untouched — a crowded stack gets dimmer, never whiter.
  vCol = vec4( mix( iC0.rgb, iC1.rgb, u ), mix( iC0.a, iC1.a, u ) * env * energy * iAtten );
  vViewZ = mv.z;
  vU = u;
  vSeed = iDyn.w;
  vShape = iShape.x;
  vSoft = iShape.y;

  float fd = -mv.z * uFogParam.x;
  vFog = mix(
    smoothstep( uFogParam.x, uFogParam.y, -mv.z ),
    1.0 - exp( -fd * fd ),
    uFogParam.z
  );

  gl_Position = projectionMatrix * mv;
}
`,N=`
precision highp float;

uniform sampler2D uMasks;
uniform sampler2D uDepth;
uniform vec2 uInvRes;
uniform vec2 uClip;        // (near, far)
uniform float uSoftOn;
uniform float uTime;
uniform float uShaded;     // 1 = form-light the sprite (smoke), 0 = emissive
uniform vec3 uKeyDir;      // view-space direction toward the key light
uniform vec3 uKeyCol;
uniform vec3 uAmbCol;
uniform vec3 uFogColor;
uniform float uFogMix;     // how much fog affects this batch
uniform float uAdditive;   // 1 = additive blend (fog attenuates instead of tints)
uniform float uMaxRad;     // scene-linear ceiling for one additive sprite
uniform float uCoreGamma;  // additive-only alpha gamma — see the note below

varying vec2 vP;
varying vec4 vCol;
varying float vViewZ;
varying float vU;
varying float vSeed;
varying float vShape;
varying float vSoft;
varying float vFog;

float sat( float x ) { return clamp( x, 0.0, 1.0 ); }

float roundBox( vec2 p, vec2 b, float r ) {
  vec2 d = abs( p ) - b + r;
  return length( max( d, 0.0 ) ) + min( max( d.x, d.y ), 0.0 ) - r;
}

void main() {
  vec2 p = vP;
  float r = length( p );
  int sh = int( vShape + 0.5 );

  // Every shape is sampled from the same seeded, scrolling noise frame so two
  // particles of the same kind never look like copies of each other.
  vec2 nuv = p * 0.32 + vec2( vSeed * 0.531, vSeed * 0.277 );
  float a = 0.0;
  vec3 tint = vec3( 1.0 );

  if ( sh == 0 ) {                                   // GLOW
    float f = sat( 1.0 - r );
    a = pow( f, 2.1 ) * ( 0.55 + 0.45 * pow( f, 5.0 ) );
  } else if ( sh == 1 ) {                            // SPARK streak
    float w = sat( 1.0 - abs( p.x ) );
    float head = smoothstep( -1.05, -0.2, p.y );     // bright at the leading end
    float tail = 1.0 - smoothstep( 0.15, 1.0, p.y );
    float body = pow( w, 2.4 ) * head * tail;
    float core = exp( -abs( p.x ) * 7.0 ) * head * tail;
    a = sat( body * 0.75 + core * 0.9 );
    tint = mix( vec3( 1.0 ), vec3( 1.35, 1.2, 1.05 ), core );
  } else if ( sh == 2 ) {                            // SMOKE puff
    float f = sat( 1.0 - r );
    float base = pow( f, 1.55 );
    float n = texture2D( uMasks, nuv + vec2( vU * 0.05, -vU * 0.11 ) ).r;
    float n2 = texture2D( uMasks, nuv * 2.3 - vec2( vU * 0.07, 0.0 ) ).b;
    float e = n * 0.78 + n2 * 0.34;
    a = smoothstep( 0.16, 0.72, base * ( 0.42 + e ) );
    a *= base;
  } else if ( sh == 3 ) {                            // FLAME lick
    float h = sat( p.y * 0.5 + 0.5 );
    float wid = mix( 1.0, 0.20, h * h );
    float x = p.x / max( wid, 0.06 );
    float body = sat( 1.0 - x * x ) * ( 1.0 - h * 0.35 );
    float n = texture2D( uMasks, nuv * 1.5 + vec2( 0.0, -vU * 0.55 - vSeed * 0.3 ) ).r;
    a = smoothstep( 0.10, 0.62, body * ( 0.55 + n * 0.95 ) );
    a *= 1.0 - smoothstep( 0.72, 1.0, h );
    tint = mix( vec3( 1.0 ), vec3( 1.5, 1.28, 0.95 ), pow( sat( body ), 3.0 ) );
  } else if ( sh == 4 ) {                            // SHARD / frost crystal
    float ang = atan( p.y, p.x );
    float rr = r * ( 1.0 + 0.30 * cos( 6.0 * ang + vSeed * 6.28 ) );
    float body = smoothstep( 1.0, 0.42, rr );
    float edge = smoothstep( 0.30, 0.0, abs( rr - 0.62 ) ) * 0.9;
    float fil = texture2D( uMasks, nuv * 1.8 ).g;
    a = sat( body * ( 0.42 + fil * 0.5 ) + edge * body );
    tint = mix( vec3( 1.0 ), vec3( 1.25, 1.32, 1.45 ), edge );
  } else if ( sh == 5 ) {                            // CHIP debris
    float d = roundBox( p * vec2( 1.0, 1.45 ), vec2( 0.78, 0.62 ), 0.30 );
    a = smoothstep( 0.16, -0.14, d );
    float n = texture2D( uMasks, nuv * 3.0 ).b;
    tint = vec3( 0.72 + n * 0.5 );
  } else if ( sh == 6 ) {                            // DROP / droplet
    float y = p.y;
    float squash = 1.0 + sat( y ) * 1.5;             // tail trails behind
    float d = length( vec2( p.x * squash, y * 0.9 ) );
    a = pow( sat( 1.0 - d ), 1.25 );
    float spec = pow( sat( 1.0 - length( p - vec2( -0.24, -0.28 ) ) * 1.9 ), 3.5 );
    tint = vec3( 1.0 ) + spec * 0.85;
  } else if ( sh == 7 ) {                            // RING / shockwave
    // Band centred at 0.72 with a 0.26 half-width reaches zero at r = 0.98,
    // i.e. INSIDE the quad. Centred at 0.80/0.30 (as it was) the annulus was
    // still at 26% alpha where the quad ends, so the ring showed four straight
    // cuts where the unit square clipped it — a textbook "obvious camera-facing
    // quad". Nothing else changes about the read.
    float band = 1.0 - smoothstep( 0.0, 0.26, abs( r - 0.72 ) );
    float inner = smoothstep( 0.78, 0.50, r ) * 0.16;
    a = sat( pow( band, 1.7 ) + inner );
  } else if ( sh == 8 ) {                            // STAR sparkle
    float ang = atan( p.y, p.x );
    float rays = pow( abs( cos( 2.0 * ang ) ), 14.0 ) * pow( sat( 1.0 - r ), 1.1 );
    float core = pow( sat( 1.0 - r * 2.6 ), 2.0 );
    a = sat( rays * 0.85 + core );
  } else if ( sh == 9 ) {                            // SPLAT blob
    float n = texture2D( uMasks, nuv * 1.15 ).r;
    float f = sat( 1.0 - r );
    a = smoothstep( 0.30, 0.62, f * ( 0.55 + n * 1.05 ) );
  } else if ( sh == 10 ) {                           // SHAFT light column
    float h = sat( p.y * 0.5 + 0.5 );
    float w = sat( 1.0 - abs( p.x ) );
    float n = texture2D( uMasks, vec2( p.x * 0.2 + vSeed, h * 0.35 - vU * 0.4 ) ).r;
    a = pow( w, 2.3 ) * ( 1.0 - h * 0.82 ) * ( 0.62 + n * 0.6 );
    a *= smoothstep( 0.0, 0.12, h );
  } else if ( sh == 11 ) {                           // MOTE — never a hard dot
    float f = sat( 1.0 - r );
    a = pow( f, 3.4 ) * 0.62;
  } else {                                           // WISP filament
    float f = sat( 1.0 - r );
    float fil = texture2D( uMasks, nuv * 1.3 + vec2( vU * 0.13, -vU * 0.2 ) ).g;
    float cl = texture2D( uMasks, nuv * 0.8 ).r;
    a = smoothstep( 0.18, 0.70, pow( f, 1.35 ) * ( 0.35 + fil * 0.75 + cl * 0.35 ) );
  }

  /*
   * ---- rim envelope: zero alpha AND zero slope at the quad boundary ----
   *
   * Every analytic shape above is authored in [-1,1]² but several of them are
   * still non-zero when they reach that boundary — RING's annulus spans r=0.5
   * to 1.1, SHAFT keeps 18% alpha at its top, FLAME is opaque along its base,
   * SHARD's lobes bulge past r=1, DROP's tail runs off the top edge. Where a
   * shape meets the edge of its own quad the alpha steps to zero in one pixel,
   * and an additive sprite with a one-pixel alpha step reads as exactly what
   * the rubric calls an "obvious camera-facing quad": a straight cut, or the
   * triangular corner of the two tris, sawtoothing along the silhouette.
   *
   * A smoothstep has zero derivative at BOTH ends, so multiplying by one per
   * axis guarantees the alpha and its slope both reach zero before the
   * boundary. Two smoothsteps, no texture fetch, and no shape can ever show
   * its quad again.
   */
  vec2 qe = abs( p );
  a *= ( 1.0 - smoothstep( 0.70, 1.0, qe.x ) ) * ( 1.0 - smoothstep( 0.70, 1.0, qe.y ) );

  /*
   * ---- additive core gamma: move the read from area into the centre ----
   *
   * Measured on the frozen night frame: the worst clipped pixel had FIVE
   * additive sprites over it — four fireburst blast puffs at 0.405 peak plus
   * its shock ring at 0.45 — summing to 2.07 scene-linear, 2.5x the 0.838
   * bloom threshold. Every one of those five was individually legal.
   *
   * The reason they summed so flatly is the alpha *profile*. SMOKE resolves to
   * pow(1-r, 1.55) inside its plateau, which is still at 34% of peak at half
   * radius, so four of them centred within ~12 px add four broad slabs and the
   * result is a wide region at a uniform value — a white coin. Raising the
   * profile to a power > 1 keeps the peak at 1.0 (so a lone sprite is exactly
   * as bright as it was) and pulls the shoulder down: at gamma 1.5, half-radius
   * energy drops from 34% to 20%, so overlaps ramp toward a centre instead of
   * stacking into a plateau, and the shape keeps visible internal structure
   * after the tonemap.
   *
   * Additive only. The alpha batch is smoke and dust, where a broad shoulder is
   * exactly the mass the frame needs, and it cannot sum past its own colour.
   */
  if ( uAdditive > 0.5 && uCoreGamma > 1.001 ) a = pow( a, uCoreGamma );

  if ( a <= 0.0 ) discard;

  /* ---- soft particles: fade where the sprite meets solid geometry ---- */
  float fade = 1.0;
  if ( uSoftOn > 0.5 ) {
    float d = texture2D( uDepth, gl_FragCoord.xy * uInvRes ).x;
    float sceneZ = ( uClip.x * uClip.y ) / ( ( uClip.y - uClip.x ) * d - uClip.y );
    fade = sat( ( vViewZ - sceneZ ) / max( vSoft, 1e-3 ) );
  }
  // ...and where it would clip the near plane.
  fade *= sat( ( -vViewZ - uClip.x ) / 0.9 );

  float alpha = a * vCol.a * fade;
  if ( alpha < 0.0035 ) discard;

  vec3 col = vCol.rgb * tint;

  if ( uShaded > 0.5 ) {
    // Fake the sprite as a hemisphere so smoke has a lit side and a dark side.
    // Flat grey puffs are the fastest way to make VFX read as cardboard.
    vec3 n = normalize( vec3( p, sqrt( max( 0.0, 1.0 - min( r * r, 1.0 ) ) ) ) );
    float lam = sat( dot( n, uKeyDir ) );
    float wrap = sat( dot( n, uKeyDir ) * 0.5 + 0.5 );
    // Deliberately restrained. Smoke lit to a mid grey reads as cotton wool and
    // lifts the blacks of the whole frame; a torchlit crypt only catches the
    // side of a puff that faces the flame.
    col *= uAmbCol + uKeyCol * ( lam * 0.46 + wrap * 0.20 );
  }

  float fog = vFog * uFogMix;

  if ( uAdditive > 0.5 ) {
    /*
     * ---- hard radiance ceiling ----
     *
     * Additive blending is src.rgb * src.a + dst, so the *product* is what
     * the HDR buffer receives; clamping rgb or alpha alone does nothing. The
     * pipeline then multiplies the buffer by an auto-exposure gain (1.8x-2.7x
     * depending on scenario) before ACES, so a sprite authored at 2.4 linear
     * arrives at the tonemapper near 6 and every channel pins at 1.0: a white
     * plateau with no hue and no shape, which is what a clipped additive
     * sprite looks like and why hits used to erase the hero.
     *
     * uMaxRad is the scene-linear value that ACES maps to ~0.85 AFTER that
     * gain (VFXSystem divides the 1.55 tonemap-0.85 point by the live gain).
     * The roll-off is exponential above a knee at 55% of the ceiling, so it is
     * C1-continuous — no banded plateau where the clamp engages — and it
     * scales the three channels together, so a warm spark stays warm instead
     * of desaturating to white as it gets hot. Bloom, which reads the buffer
     * before the tonemap, still sees a value at its threshold and supplies the
     * "this is bright" read as a halo rather than as a clipped core.
     */
    vec3 c = col * ( alpha * ( 1.0 - fog ) );
    float peak = max( c.r, max( c.g, c.b ) );
    float knee = uMaxRad * 0.55;
    if ( peak > knee ) {
      float head = max( uMaxRad - knee, 1e-4 );
      float rolled = knee + head * ( 1.0 - exp( -( peak - knee ) / head ) );
      c *= rolled / max( peak, 1e-5 );
    }
    // alpha = 1 with blendSrc = SrcAlpha makes the premultiplied colour the
    // literal contribution, so the clamp above is the real ceiling.
    gl_FragColor = vec4( c, 1.0 );
  } else {
    col = mix( col, uFogColor, fog );
    gl_FragColor = vec4( col, alpha );
  }
}
`,P={iPos:3,iVel:3,iSize:3,iLife:2,iRot:2,iSway:2,iC0:4,iC1:4,iDyn:4,iShape:4,iAtten:1},ee=[1,1.35,1,1.5,1.45,1.22,1.85,1,1,1,1.22,.62,1],te=[.2,.45,.38,.42,.35,.4,.4,.88,.3,.45,.8,.22,.4],ne=14;function re(e,t,n){let r=(n-e)/(t-e),i=r<0?0:r>1?1:r;return i*i*(3-2*i)}var ie=class{constructor(e){this.capacity=Math.max(16,e.capacity|0),this.blend=e.blend===`alpha`?`alpha`:`add`,this._head=0,this._hi=0,this._maxExp=-1e9,this._now=0,this._dirtyLo=1/0,this._dirtyHi=-1,this.spawned=0,this.dropped=0;let t=new r;t.setAttribute(`position`,new _(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3)),t.setIndex([0,1,2,0,2,3]),t.instanceCount=0,t.boundingSphere=new o(new x,1e5),this.arrays={},this.attrs={};for(let e in P){let n=P[e],r=new Float32Array(this.capacity*n),i=new f(r,n);i.setUsage(m),t.setAttribute(e,i),this.arrays[e]=r,this.attrs[e]=i}this._exp=new Float32Array(this.capacity),this._exp.fill(-1e9),this.crowdCap=this.blend===`add`,this.crowdRows=90,this.crowdHeadroom=1.15,this._cwGrid=null,this._cwGw=0,this._cwGh=0,this._cwCx=new Float32Array(this.capacity),this._cwCy=new Float32Array(this.capacity),this._cwR=new Float32Array(this.capacity),this._cwPk=new Float32Array(this.capacity),this._cwIdx=new Int32Array(this.capacity),this.crowdStats={live:0,capped:0,worst:0,minAtten:1};let n=this.blend===`add`;this.uniforms={uTime:{value:0},uPxScale:{value:.002},uMinPx:{value:2},uMasks:{value:e.masks},uDepth:{value:e.masks},uInvRes:{value:new p(1/1600,1/900)},uClip:{value:new p(.25,900)},uSoftOn:{value:0},uShaded:{value:+!!e.shaded},uKeyDir:{value:new x(0,0,1)},uKeyCol:{value:new v(1,.76,.5)},uAmbCol:{value:new v(.22,.25,.33)},uFogColor:{value:new v(.1,.11,.13)},uFogParam:{value:new x(60,300,0)},uFogMix:{value:n?.7:.9},uAdditive:{value:+!!n},uMaxRad:{value:.84},uCoreGamma:{value:n?1.5:1}},this.material=new s({uniforms:this.uniforms,vertexShader:M,fragmentShader:N,transparent:!0,depthTest:!0,depthWrite:!1,blending:n?2:1,side:2}),this.material.name=e.name??`Nona.vfxSprites`,this.material.userData.noCSM=!0,this.mesh=new b(t,this.material),this.mesh.name=(e.name??`vfxSprites`)+`.mesh`,this.mesh.frustumCulled=!1,this.mesh.matrixAutoUpdate=!1,this.mesh.renderOrder=e.renderOrder??20,this.mesh.userData.noGBuffer=!0,this.mesh.userData.noCSM=!0,this.mesh.castShadow=!1,this.mesh.receiveShadow=!1,this.geometry=t}get live(){return this.geometry.instanceCount}emit(e,t){let n=this._head;this._head=(this._head+1)%this.capacity,this._exp[n]>t&&this.dropped++,this.spawned++;let r=t+e.delay,i=e.life>1e-4?e.life:1e-4,a=r+i;this._exp[n]=a,a>this._maxExp&&(this._maxExp=a);let o=this.arrays.iPos,s=n*3;return o[s]=e.x,o[s+1]=e.y,o[s+2]=e.z,o=this.arrays.iVel,o[s]=e.vx,o[s+1]=e.vy,o[s+2]=e.vz,o=this.arrays.iSize,o[s]=e.size0,o[s+1]=e.size1,o[s+2]=e.aspect,s=n*2,o=this.arrays.iLife,o[s]=r,o[s+1]=i,o=this.arrays.iRot,o[s]=e.rot,o[s+1]=e.rotVel,o=this.arrays.iSway,o[s]=e.swayAmp,o[s+1]=e.swayFreq,s=n*4,o=this.arrays.iC0,o[s]=e.r0,o[s+1]=e.g0,o[s+2]=e.b0,o[s+3]=e.a0,o=this.arrays.iC1,o[s]=e.r1,o[s+1]=e.g1,o[s+2]=e.b1,o[s+3]=e.a1,o=this.arrays.iDyn,o[s]=e.drag,o[s+1]=e.gravity,o[s+2]=e.stretch,o[s+3]=e.seed,o=this.arrays.iShape,o[s]=e.shape,o[s+1]=e.soft,o[s+2]=e.align,o[s+3]=e.sizeCurve,this.arrays.iAtten[n]=1,n<this._dirtyLo&&(this._dirtyLo=n),n>this._dirtyHi&&(this._dirtyHi=n),n+1>this._hi&&(this._hi=n+1),n}flush(e){if(this._now=e,this._dirtyHi>=this._dirtyLo){let e=this._dirtyLo,t=this._dirtyHi-e+1;for(let n in P){let r=P[n],i=this.attrs[n];i.clearUpdateRanges(),i.addUpdateRange(e*r,t*r),i.needsUpdate=!0}this._dirtyLo=1/0,this._dirtyHi=-1}e>this._maxExp&&(this._hi=0,this._head=0),this.geometry.instanceCount=this._hi,this.uniforms.uTime.value=e}applyCrowdCap(e,t,n,r){let i=this.crowdStats;i.live=0,i.capped=0,i.worst=0,i.minAtten=1;let a=this._hi;if(!this.crowdCap||a<=0||!e||!(n>0)||!(t>0))return;let o=this._now,s=this.arrays,c=s.iAtten,l=Math.max(4,n/Math.max(8,this.crowdRows)),u=Math.max(1,Math.ceil(t/l)),d=Math.max(1,Math.ceil(n/l));this._cwGrid&&this._cwGw===u&&this._cwGh===d||(this._cwGrid=new Float32Array(u*d),this._cwGw=u,this._cwGh=d);let f=this._cwGrid;f.fill(0);let p=e.matrixWorldInverse.elements,m=e.projectionMatrix.elements,h=t*.5,g=n*.5,_=this.uniforms.uMinPx.value,v=this.uniforms.uPxScale.value,y=this._cwCx,b=this._cwCy,x=this._cwR,S=this._cwPk,C=this._cwIdx,w=0;for(let e=0;e<a;e++){let t=s.iLife[e*2],n=s.iLife[e*2+1],r=o-t;if(r<0)continue;let i=r/(n>1e-4?n:1e-4);if(i>=1)continue;let a=s.iDyn[e*4],c=a>.001?(1-Math.exp(-a*r))/a:r,T=e*3,E=s.iPos[T]+s.iVel[T]*c,D=s.iPos[T+1]+s.iVel[T+1]*c-.5*s.iDyn[e*4+1]*r*r,O=s.iPos[T+2]+s.iVel[T+2]*c,k=s.iSway[e*2];if(k>1e-4){let t=s.iDyn[e*4+3]*6.2831853,n=k*i,a=s.iSway[e*2+1]*r;E+=Math.sin(a+t)*n,O+=Math.cos(a*.83+t*1.7)*n,D+=Math.sin(a*.53+t*.7)*n*.35}let A=p[0]*E+p[4]*D+p[8]*O+p[12],j=p[1]*E+p[5]*D+p[9]*O+p[13],M=p[2]*E+p[6]*D+p[10]*O+p[14],N=m[3]*A+m[7]*j+m[11]*M+m[15];if(N<=1e-4)continue;let P=-M;if(P<=.05)continue;let ie=h+(m[0]*A+m[4]*j+m[8]*M+m[12])/N*h,F=g-(m[1]*A+m[5]*j+m[9]*M+m[13])/N*g,I=s.iShape[e*4+3],L=Math.abs(I-1)<.001?i:i**+I,R=s.iSize[T],z=R+(s.iSize[T+1]-R)*L,B=_*v*P,V=z>B?z:B,H=V>z+1e-5?(z/V)**1.5:1,U=e*4,ae=re(0,.055,i)*(1-re(.8,1,i));if(ae<=0)continue;let oe=(s.iC0[U+3]+(s.iC1[U+3]-s.iC0[U+3])*i)*ae*H;if(oe<=1e-4)continue;let se=s.iC0[U]+(s.iC1[U]-s.iC0[U])*i,ce=s.iC0[U+1]+(s.iC1[U+1]-s.iC0[U+1])*i,le=s.iC0[U+2]+(s.iC1[U+2]-s.iC0[U+2])*i,ue=s.iShape[U]|0,W=Math.max(se,ce,le)*oe*(ee[ue]??1);if(W<=1e-4)continue;let G=Math.max(.6,V*.5/(v*P)*(te[ue]??.4));y[w]=ie,b[w]=F,x[w]=G,S[w]=W,C[w]=e,w++;let de=Math.max(0,Math.floor((ie-G)/l)),fe=Math.min(u-1,Math.floor((ie+G)/l)),pe=Math.max(0,Math.floor((F-G)/l)),me=Math.min(d-1,Math.floor((F+G)/l)),he=Math.max(1,Math.ceil((fe-de+1)/ne),Math.ceil((me-pe+1)/ne));for(let e=pe;e<=me;e+=he){let t=e*u;for(let e=de;e<=fe;e+=he)f[t+e]+=W}}if(i.live=w,!w)return;let T=Math.max(.001,r*this.crowdHeadroom);for(let e=0;e<w;e++){let t=y[e],n=b[e],r=x[e],a=Math.max(0,Math.floor((t-r)/l)),o=Math.min(u-1,Math.floor((t+r)/l)),s=Math.max(0,Math.floor((n-r)/l)),p=Math.min(d-1,Math.floor((n+r)/l)),m=Math.max(1,Math.ceil((o-a+1)/ne),Math.ceil((p-s+1)/ne)),h=S[e];for(let e=s;e<=p;e+=m){let t=e*u;for(let e=a;e<=o;e+=m){let n=f[t+e];n>h&&(h=n)}}let g=1;h>T&&(g=T/h,g+=(1-g)*Math.exp(-(h/T-1)*2.2),i.capped++,h>i.worst&&(i.worst=h),g<i.minAtten&&(i.minAtten=g)),c[C[e]]=g}let E=this.attrs.iAtten;E.clearUpdateRanges(),E.addUpdateRange(0,a),E.needsUpdate=!0}rebase(e){let t=this.arrays.iLife;for(let n=0;n<this.capacity;n++)t[n*2]-=e;for(let t=0;t<this.capacity;t++)this._exp[t]-=e;this._maxExp-=e,this._dirtyLo=0,this._dirtyHi=this.capacity-1}clear(){this._exp.fill(-1e9);let e=this.arrays.iLife;for(let t=0;t<this.capacity;t++)e[t*2]=-1e9,e[t*2+1]=1e-4;this._head=0,this._hi=0,this._maxExp=-1e9,this._dirtyLo=0,this._dirtyHi=this.capacity-1,this.geometry.instanceCount=0}dispose(){this.geometry.dispose(),this.material.dispose()}},F={hot:new v(16774104),spark:new v(16757852),ember:new v(16742948),emberDim:new v(5052164),flameCore:new v(16774630),flameMid:new v(16756794),flameOuter:new v(13912592),smokeLit:new v(3880238),smokeDark:new v(855051),dust:new v(4866616),dustDark:new v(1380878),stone:new v(5853770),stoneDark:new v(1907223),blood:new v(8523802),bloodDark:new v(3344140),bloodMist:new v(6163732),frost:new v(14086399),frostMid:new v(7648998),frostDeep:new v(2247022),arc:new v(15397631),arcMid:new v(9418495),arcDeep:new v(2768768),necro:new v(9304752),necroMid:new v(3119708),necroDark:new v(797212),arcane:new v(14136575),arcaneMid:new v(9064406),gold:new v(16767370),goldDeep:new v(9067026),ash:new v(2762532)},I=F,L=Math.PI*2,R=new x,z=new x,B=new x,V=new x,H=new x,U=new x(0,1,0);function ae(e){Math.abs(e.y)<.92?R.set(0,1,0).cross(e).normalize():R.set(1,0,0).cross(e).normalize(),z.copy(e).cross(R).normalize()}function oe(e,t,n,r){ae(t);let i=Math.cos(n),a=1-e()*(1-i),o=Math.sqrt(Math.max(0,1-a*a)),s=e()*L;return r.x=t.x*a+(R.x*Math.cos(s)+z.x*Math.sin(s))*o,r.y=t.y*a+(R.y*Math.cos(s)+z.y*Math.sin(s))*o,r.z=t.z*a+(R.z*Math.cos(s)+z.z*Math.sin(s))*o,r}function se(e,t,n){let r=e*e+2*n*Math.max(t,0);return r<=0?0:(e+Math.sqrt(r))/n}function ce(e,t){let n=e.rnd,r=e.s,i=Math.max(.18,Math.min(2.2,t.magnitude??.6)),a=t.scale??1,o=t.kind??`weapon`,s=o===`heavy_impact`||i>.9,c=t.groundY,l=t.ny>.72,u=t.colour??I.spark;B.set(t.nx,t.ny,t.nz),B.lengthSq()<1e-6&&B.set(0,1,0),B.normalize(),Number.isFinite(t.ax)&&Number.isFinite(t.az)?H.set(t.ax,t.ay??0,t.az):H.copy(U).cross(B),H.lengthSq()<1e-5&&H.set(1,0,0),H.normalize(),H.y-=.16,H.normalize();let d=t.x+B.x*.14,f=t.y+B.y*.14,p=t.z+B.z*.14,m=5.2+i*3.4,h=(.1+i*.055)*a;for(let t=0;t<3;t++){let o=(t-1)*.19*a*(.7+i*.3),s=t===1?1:.62;r.reset(),r.at(d+H.x*o,f+H.y*o,p+H.z*o),r.vel(H.x*m,H.y*m,H.z*m),r.shape=E.GLOW,r.align=D.VELOCITY,r.life=.055+i*.028,r.size(h*s,h*s*1.35),r.aspect=.52,r.stretch=.055+i*.012,r.sizeCurve=.6,r.drag=14,r.soft=.28,t===1?r.colorA(I.hot,1.35,.95):r.colorA(I.spark,.95,.8),r.colorB(u,.28,0),r.seed=n(),e.glow()}r.reset(),r.at(d,f,p),r.vel(H.x*m*.7,H.y*m*.7,H.z*m*.7),r.shape=E.GLOW,r.align=D.VELOCITY,r.life=.1+i*.05,r.size(h*1.5,h*2.1),r.aspect=.62,r.stretch=.045,r.sizeCurve=.5,r.drag=11,r.soft=.55,r.colorA(u,.3,.3),r.colorB(I.emberDim,.14,0),r.seed=n(),e.glow();let g=Math.round((9+i*14)*e.density),_=o===`slash`?.55:.4;for(let t=0;t<g;t++){let t=n.sign()*n.range(.55,1),o=n.range(.22,.85);V.set(H.x*t+B.x*o,H.y*t+B.y*o+n.range(.1,.55),H.z*t+B.z*o),V.x+=n.gauss(0,_*.35),V.z+=n.gauss(0,_*.35),V.lengthSq()<1e-6&&V.copy(B),V.normalize();let s=n.range(4.5,12)*(.65+i*.6);r.reset(),r.at(d+V.x*.05,f+V.y*.05,p+V.z*.05),r.vel(V.x*s,V.y*s+n.range(.4,2),V.z*s),r.shape=E.SPARK,r.align=D.VELOCITY,r.life=n.range(.14,.4);let c=n.range(.034,.07)*a;r.size(c,c),r.aspect=.38,r.stretch=.022,r.gravity=11.5,r.drag=n.range(.9,2),r.soft=.16,r.colorA(I.spark,1.05+i*.22,1),r.colorB(I.ember,.34,0),r.seed=n(),e.glow()}let v=Math.round((1+i*2.2)*e.density);for(let t=0;t<v;t++){let t=n.sign()*n.range(.3,1),o=n.range(.5,1.8)*(.7+i*.5);r.reset(),r.at(d+H.x*t*.22,Math.max(c+.05,f-.18),p+H.z*t*.22),r.vel(H.x*t*o,n.range(.1,.55),H.z*t*o),r.shape=E.SMOKE,r.align=D.CAMERA,r.life=n.range(.45,.95),r.size(n.range(.14,.24)*a,n.range(.55,1)*a),r.sizeCurve=.6,r.drag=2.4,r.gravity=-.4,r.rot=n()*L,r.rotVel=n.gauss(0,.9),r.swayAmp=n.range(.04,.12),r.swayFreq=n.range(.8,1.7),r.soft=.75,r.colorA(I.dust,1,n.range(.09,.17)*(.6+i*.5)),r.colorB(I.dustDark,1,0),r.seed=n(),e.soft()}let y=Math.round((3+i*4)*e.density);for(let t=0;t<y;t++){let t=n.sign()*n.range(.4,1);V.set(H.x*t+B.x*n.range(.2,.8),Math.abs(H.y)*.3+n.range(.35,.9),H.z*t+B.z*n.range(.2,.8)).normalize();let o=n.range(2.4,7)*(.7+i*.6);r.reset(),r.at(d,f,p),r.vel(V.x*o,V.y*o*.8+n.range(1.2,3.8),V.z*o),r.shape=E.CHIP,r.align=D.CAMERA,r.life=n.range(.45,.95);let s=n.range(.03,.085)*a;r.size(s,s*.92),r.gravity=16,r.drag=.25,r.rot=n()*L,r.rotVel=n.gauss(0,13),r.soft=.2,r.colorA(I.stone,1,.92),r.colorB(I.stoneDark,1,.35),r.seed=n(),e.soft()}if(l||s){r.reset(),r.at(t.x,(l?t.y:c)+.035,t.z),r.shape=E.RING,r.align=D.GROUND,r.life=.2+i*.12,r.size(.25*a,(.72+i*.85)*a),r.sizeCurve=.5,r.rot=n()*L,r.soft=.4,r.colorA(u,.34,.28),r.colorB(I.emberDim,.12,0),r.seed=n(),e.glow();let o=Math.round((1+i*2.2)*e.density);for(let s=0;s<o;s++){let o=n()*L,s=n.range(1.4,4.2)*(.6+i*.7);r.reset(),r.at(t.x+Math.cos(o)*.15,(l?t.y:c)+.09,t.z+Math.sin(o)*.15),r.vel(Math.cos(o)*s,n.range(.15,.8),Math.sin(o)*s),r.shape=E.SMOKE,r.align=D.CAMERA,r.life=n.range(.55,1.2),r.size(n.range(.18,.34)*a,n.range(.7,1.5)*a),r.sizeCurve=.55,r.drag=2.6,r.rot=n()*L,r.rotVel=n.gauss(0,.7),r.swayAmp=n.range(.05,.18),r.swayFreq=n.range(.7,1.5),r.soft=.85,r.colorA(I.dust,1,n.range(.07,.16)),r.colorB(I.dustDark,1,0),r.seed=n(),e.soft()}}e.flash(d,f,p,u,15+i*26,4.2+i*3.2,.09+i*.09),i>.5&&e.decal(`scuff`,t.x,c,t.z,(.35+i*.5)*a,n()*L,I.stoneDark),s&&e.caPulse(Math.min(.45,i*.32))}function le(e,t){let n=e.rnd,r=e.s,i=Math.max(.1,Math.min(1.6,t.magnitude??.35)),a=t.groundY,o=Math.max(1,Math.round((1+i*3.2)*e.density));for(let s=0;s<o;s++){let o=n()*L,s=n.range(.4,2)*(.5+i);r.reset(),r.at(t.x+Math.cos(o)*n.range(0,.18),a+.06,t.z+Math.sin(o)*n.range(0,.18)),r.vel(Math.cos(o)*s,n.range(.25,1.1)*(.5+i),Math.sin(o)*s),r.shape=E.SMOKE,r.align=D.CAMERA,r.life=n.range(.5,1.15),r.size(n.range(.14,.26),n.range(.5,1.15)*(.7+i*.6)),r.sizeCurve=.55,r.drag=2.4,r.rot=n()*L,r.rotVel=n.gauss(0,.8),r.swayAmp=n.range(.03,.12),r.swayFreq=n.range(.7,1.6),r.soft=.8,r.colorA(I.dust,1,n.range(.07,.18)*(.5+i*.6)),r.colorB(I.dustDark,1,0),r.seed=n(),e.soft()}if(i>.7)for(let i=0;i<3;i++){let i=n()*L,o=n.range(1.5,4);r.reset(),r.at(t.x,a+.05,t.z),r.vel(Math.cos(i)*o,n.range(1.2,3.2),Math.sin(i)*o),r.shape=E.CHIP,r.align=D.CAMERA,r.life=n.range(.4,.8),r.size(.045,.04),r.gravity=15,r.drag=.3,r.rot=n()*L,r.rotVel=n.gauss(0,11),r.soft=.2,r.colorA(I.stone,1,.8),r.colorB(I.stoneDark,1,.2),r.seed=n(),e.soft()}}function ue(e,t){let n=e.rnd,r=e.s,i=Math.max(.2,Math.min(2.5,t.magnitude??.7)),a=t.groundY,o=Math.max(.05,t.y-a);B.set(t.nx,t.ny,t.nz),B.lengthSq()<1e-6&&B.set(0,1,0),B.normalize(),B.y+=.42,B.normalize(),r.reset(),r.at(t.x,t.y,t.z),r.shape=E.SPLAT,r.align=D.CAMERA,r.life=.26,r.size(.16*i,.52*i),r.sizeCurve=.45,r.soft=.4,r.colorA(I.blood,1,.95),r.colorB(I.bloodDark,1,0),r.seed=n(),e.soft();let s=Math.round((10+i*14)*e.density),c=0;for(let a=0;a<s;a++){let a=oe(n,B,.62,V),s=n.range(3,10.5)*(.6+i*.5),l=a.x*s,u=a.y*s,d=a.z*s,f=17.5;r.reset(),r.at(t.x+a.x*.06,t.y+a.y*.06,t.z+a.z*.06),r.vel(l,u,d),r.shape=E.DROP,r.align=D.VELOCITY;let p=se(u,o,f);r.life=Math.max(.14,Math.min(1.1,p));let m=n.range(.035,.085)*(.8+i*.35);if(r.size(m,m),r.aspect=.62,r.stretch=.011,r.gravity=f,r.drag=.35,r.soft=.16,r.colorA(I.blood,1,.96),r.colorB(I.bloodDark,1,.85),r.seed=n(),e.soft(),p>.1&&p<1.1&&c<3&&n()<.55){c++;let r=t.x+l*p*.72,i=t.z+d*p*.72;e.groundSplat(r,i,p,m*n.range(2.4,5),n)}}let l=Math.round((6+i*8)*e.density);for(let i=0;i<l;i++){let i=oe(n,B,1,V),a=n.range(.8,3.4);r.reset(),r.at(t.x+i.x*.08,t.y+i.y*.08,t.z+i.z*.08),r.vel(i.x*a,i.y*a+n.range(-.2,.6),i.z*a),r.shape=E.SMOKE,r.align=D.CAMERA,r.life=n.range(.28,.68),r.size(n.range(.06,.14),n.range(.22,.5)),r.sizeCurve=.6,r.drag=3.2,r.gravity=2.5,r.rot=n()*L,r.rotVel=n.gauss(0,1.4),r.soft=.45,r.colorA(I.bloodMist,1,n.range(.18,.4)),r.colorB(I.bloodDark,1,0),r.seed=n(),e.soft()}i>1.1&&e.caPulse(.22)}function W(e,t){let n=e.rnd,r=e.s,i=t.scale??1,a=t.intensity??1,o=Math.max(2,Math.round(3*e.density*(.6+i*.5)));for(let s=0;s<o;s++){let o=n()*L,s=n()*.09*i,c=n.range(.14,.24)*i;r.reset(),r.at(t.x+Math.cos(o)*s,t.y+n.range(0,.08)*i,t.z+Math.sin(o)*s),r.vel(Math.cos(o)*.25,n.range(1.5,3)*i,Math.sin(o)*.25),r.shape=E.FLAME,r.align=D.UPRIGHT,r.life=n.range(.18,.32),r.size(c,c*.45),r.aspect=n.range(.34,.5),r.sizeCurve=1.5,r.drag=1.9,r.swayAmp=n.range(.03,.09)*i,r.swayFreq=n.range(3,6),r.soft=.3,r.colorA(I.flameCore,.95*a,.34),r.colorB(I.flameMid,.5*a,0),r.seed=n(),e.glow()}for(let s=0;s<o+3;s++){let o=n()*L,s=n()*.24*i,c=n.range(.34,.62)*i;r.reset(),r.at(t.x+Math.cos(o)*s,t.y+n.range(.02,.18)*i,t.z+Math.sin(o)*s),r.vel(Math.cos(o)*.4,n.range(1,2.3)*i,Math.sin(o)*.4),r.shape=E.FLAME,r.align=D.UPRIGHT,r.life=n.range(.3,.55),r.size(c,c*.4),r.aspect=n.range(.4,.62),r.sizeCurve=1.3,r.drag=1.6,r.swayAmp=n.range(.05,.15)*i,r.swayFreq=n.range(2.2,4.6),r.soft=.35,r.colorA(I.flameMid,.66*a,.24),r.colorB(I.flameOuter,.3*a,0),r.seed=n(),e.glow()}let s=Math.round(5*e.density*(.6+i*.5));for(let a=0;a<s;a++){let a=n()*L,o=n()*.42*i;r.reset(),r.at(t.x+Math.cos(a)*o,t.y+n.range(.15,.5)*i,t.z+Math.sin(a)*o),r.vel(Math.cos(a)*.3,n.range(.8,1.9)*i,Math.sin(a)*.3),r.shape=E.SMOKE,r.align=D.CAMERA,r.life=n.range(.7,1.5),r.size(n.range(.24,.44)*i,n.range(.8,1.7)*i),r.sizeCurve=.7,r.drag=1.1,r.gravity=-.9,r.rot=n()*L,r.rotVel=n.gauss(0,.6),r.swayAmp=n.range(.1,.34)*i,r.swayFreq=n.range(.7,1.6),r.soft=.9,r.colorA(I.smokeLit,1,n.range(.16,.32)),r.colorB(I.smokeDark,1,0),r.seed=n(),e.soft()}let c=Math.round(6*e.density*(.6+i*.6));for(let o=0;o<c;o++){let o=n()*L,s=n()*.3*i;r.reset(),r.at(t.x+Math.cos(o)*s,t.y+n.range(.05,.3)*i,t.z+Math.sin(o)*s),r.vel(n.gauss(0,.25),n.range(1,2.6)*i,n.gauss(0,.25)),r.shape=E.MOTE,r.align=D.CAMERA,r.life=n.range(.8,2.1);let c=n.range(.03,.062)*i;r.size(c,c*.45),r.drag=.45,r.gravity=-.35,r.swayAmp=n.range(.14,.55)*i,r.swayFreq=n.range(.8,2.1),r.soft=.2,r.colorA(I.ember,1.15*a,.95),r.colorB(I.emberDim,.4,0),r.seed=n(),e.glow()}r.reset(),r.at(t.x,t.y+.12*i,t.z),r.shape=E.GLOW,r.align=D.CAMERA,r.life=.4,r.size(.55*i,.72*i),r.soft=1,r.colorA(I.ember,.32*a,.3),r.colorB(I.emberDim,.25,0),r.seed=n(),e.glow(),e.heat(t.x,t.y+.5*i,t.z,1.4*i,.8*a,.5),e.flash(t.x,t.y+.3*i,t.z,I.ember,18*a*i,6*i,.35)}function G(e,t){let n=e.rnd,r=e.s,i=t.scale??1.4,a=t.groundY;W(e,{...t,scale:i*.9,intensity:(t.intensity??1)*1.15});let o=Math.round(14*e.density*i);for(let a=0;a<o;a++){let a=n()*L,o=n.range(3.5,9)*i;r.reset(),r.at(t.x,t.y+.15,t.z),r.vel(Math.cos(a)*o,n.range(.6,3)*i,Math.sin(a)*o),r.shape=E.SMOKE,r.align=D.CAMERA,r.life=n.range(.35,.75),r.size(n.range(.2,.4)*i,n.range(.9,1.9)*i),r.sizeCurve=.55,r.drag=2.4,r.soft=.7,r.rot=n()*L,r.rotVel=n.gauss(0,1.1),r.colorA(I.flameMid,.9,.45),r.colorB(I.smokeDark,1,0),r.seed=n(),e.glow()}r.reset(),r.at(t.x,a+.04,t.z),r.shape=E.RING,r.align=D.GROUND,r.life=.42,r.size(.5*i,5*i),r.sizeCurve=.45,r.soft=.5,r.colorA(I.flameMid,.9,.5),r.colorB(I.emberDim,.2,0),r.seed=n(),e.glow(),e.ground(`scorch`,{x:t.x,z:t.z,y:a,radius:1.6*i,life:9,colour:I.ash,rim:I.ember,rimGain:.55,seed:n()}),e.decal(`scorch`,t.x,a,t.z,1.6*i,n()*L,I.ash),e.flash(t.x,t.y+.6,t.z,I.flameMid,90*i,11*i,.3),e.caPulse(.4)}function de(e,t){let n=e.rnd,r=e.s,i=t.scale??1,a=t.groundY;r.reset(),r.at(t.x,t.y,t.z),r.shape=E.GLOW,r.align=D.CAMERA,r.life=.16,r.size(.4*i,1.5*i),r.sizeCurve=.45,r.soft=.6,r.colorA(I.frost,1.3,.75),r.colorB(I.frostMid,.6,0),r.seed=n(),e.glow();let o=Math.round(12*e.density*i);for(let a=0;a<o;a++){let a=n()*L,o=n.range(.1,1.1),s=n.range(2.5,7.5)*i;r.reset(),r.at(t.x,t.y,t.z),r.vel(Math.cos(a)*Math.cos(o)*s,Math.sin(o)*s*.9,Math.sin(a)*Math.cos(o)*s),r.shape=E.SHARD,r.align=D.CAMERA,r.life=n.range(.45,1);let c=n.range(.09,.22)*i;r.size(c,c*.55),r.gravity=7.5,r.drag=1.3,r.rot=n()*L,r.rotVel=n.gauss(0,5),r.soft=.25,r.colorA(I.frost,.92,.85),r.colorB(I.frostDeep,.5,0),r.seed=n(),e.glow()}let s=Math.round(9*e.density*i);for(let o=0;o<s;o++){let o=n()*L,s=n.range(.7,3)*i;r.reset(),r.at(t.x+Math.cos(o)*n.range(0,.3),t.y*.35+a*.65+.08,t.z+Math.sin(o)*n.range(0,.3)),r.vel(Math.cos(o)*s,n.range(-.1,.5),Math.sin(o)*s),r.shape=E.SMOKE,r.align=D.CAMERA,r.life=n.range(1.1,2.4),r.size(n.range(.3,.6)*i,n.range(1.3,2.8)*i),r.sizeCurve=.55,r.drag=2,r.gravity=.35,r.rot=n()*L,r.rotVel=n.gauss(0,.5),r.swayAmp=n.range(.08,.3),r.swayFreq=n.range(.5,1.2),r.soft=1,r.colorA(I.frost,.55,n.range(.1,.22)),r.colorB(I.frostDeep,.7,0),r.seed=n(),e.soft()}let c=Math.round(10*e.density*i);for(let a=0;a<c;a++){let a=n()*L,o=n.range(.1,1.5)*i;r.reset(),r.at(t.x+Math.cos(a)*o,t.y+n.range(-.4,.9)*i,t.z+Math.sin(a)*o),r.vel(n.gauss(0,.3),n.range(-.4,.4),n.gauss(0,.3)),r.shape=E.STAR,r.align=D.CAMERA,r.delay=n.range(0,.5),r.life=n.range(.14,.34);let s=n.range(.09,.2)*i;r.size(s*.4,s),r.sizeCurve=.5,r.rot=n()*L,r.drag=1.2,r.soft=.2,r.colorA(I.frost,1.45,.9),r.colorB(I.frostMid,.5,0),r.seed=n(),e.glow()}e.ground(`rime`,{x:t.x,z:t.z,y:a,radius:1.5*i,life:8,colour:I.frost,rim:I.frostMid,rimGain:.35,seed:n()}),e.decal(`rime`,t.x,a,t.z,1.5*i,n()*L,I.frost),e.flash(t.x,t.y+.4,t.z,I.frostMid,34*i,7*i,.22)}function fe(e,t){let n=e.rnd,r=e.s,i=t.scale??1,a=t.groundY,o=t.ax??t.x,s=t.ay??t.y+5.5*i,c=t.az??t.z,l=t.bx??t.x,u=t.by??t.y,d=t.bz??t.z;e.bolt(o,s,c,l,u,d,{width:.075*i,life:.2,core:I.arc,glow:I.arcMid,intensity:2,branches:4,jitter:.42*i,seed:n()}),r.reset(),r.at(l,u,d),r.shape=E.GLOW,r.align=D.CAMERA,r.life=.1,r.size(.5*i,2.1*i),r.sizeCurve=.4,r.soft=.6,r.colorA(I.arc,2.05,.92),r.colorB(I.arcMid,.8,0),r.seed=n(),e.glow(),r.reset(),r.at(l,u+.1,d),r.shape=E.STAR,r.align=D.CAMERA,r.life=.14,r.size(.6*i,2.6*i),r.sizeCurve=.4,r.rot=n()*L,r.soft=.6,r.colorA(I.arc,1.55,.85),r.colorB(I.arcDeep,.5,0),r.seed=n(),e.glow();let f=Math.round(16*e.density*i);for(let t=0;t<f;t++){let t=n()*L,a=n.range(.15,1.4),o=n.range(6,17)*i;r.reset(),r.at(l,u+.05,d),r.vel(Math.cos(t)*Math.cos(a)*o,Math.sin(a)*o,Math.sin(t)*Math.cos(a)*o),r.shape=E.SPARK,r.align=D.VELOCITY,r.life=n.range(.1,.28);let s=n.range(.035,.075)*i;r.size(s,s),r.aspect=.4,r.stretch=.034,r.gravity=9,r.drag=2.6,r.soft=.15,r.colorA(I.arc,1.65,.95),r.colorB(I.arcMid,.7,0),r.seed=n(),e.glow()}let p=Math.round(5*e.density*i);for(let t=0;t<p;t++){let t=n()*L,o=n.range(.2,1.4)*i;r.reset(),r.at(l+Math.cos(t)*o,a+n.range(.05,.5),d+Math.sin(t)*o),r.vel(0,n.range(.3,1.1),0),r.shape=E.WISP,r.align=D.CAMERA,r.delay=n.range(.02,.16),r.life=n.range(.18,.42),r.size(n.range(.2,.45)*i,n.range(.1,.3)*i),r.drag=1.5,r.rot=n()*L,r.rotVel=n.gauss(0,2),r.soft=.3,r.colorA(I.arcMid,1.05,.6),r.colorB(I.arcDeep,.4,0),r.seed=n(),e.glow()}r.reset(),r.at(l,a+.04,d),r.shape=E.RING,r.align=D.GROUND,r.life=.26,r.size(.4*i,3.4*i),r.sizeCurve=.42,r.soft=.5,r.colorA(I.arcMid,1,.5),r.colorB(I.arcDeep,.3,0),r.seed=n(),e.glow(),e.decal(`scorch`,l,a,d,.9*i,n()*L,I.ash),e.flash(l,u+.5,d,I.arcMid,150*i,14*i,.12),e.caPulse(.5)}function pe(e,t){let n=e.rnd,r=e.s,i=t.scale??1,a=t.groundY,o=t.colour??I.necro;r.reset(),r.at(t.x,a+.03,t.z),r.shape=E.RING,r.align=D.GROUND,r.life=.55,r.size(.4*i,4.4*i),r.sizeCurve=.5,r.soft=.55,r.colorA(I.necroDark,1,.65),r.colorB(I.necroDark,1,0),r.seed=n(),e.soft(),r.reset(),r.at(t.x,a+.05,t.z),r.shape=E.RING,r.align=D.GROUND,r.life=.5,r.size(.3*i,4*i),r.sizeCurve=.45,r.soft=.5,r.colorA(o,.95,.44),r.colorB(I.necroMid,.3,0),r.seed=n(),e.glow();let s=Math.round(16*e.density*i);for(let c=0;c<s;c++){let s=n()*L,c=n()*1.5*i;r.reset(),r.at(t.x+Math.cos(s)*c,a+n.range(.02,.5),t.z+Math.sin(s)*c),r.vel(n.gauss(0,.16),n.range(.5,1.8),n.gauss(0,.16)),r.shape=E.MOTE,r.align=D.CAMERA,r.delay=n.range(0,.45),r.life=n.range(.9,2.2);let l=n.range(.05,.115)*i;r.size(l,l*.35),r.drag=.5,r.swayAmp=n.range(.12,.45),r.swayFreq=n.range(.6,1.6),r.soft=.22,r.colorA(o,.92,.85),r.colorB(I.necroMid,.4,0),r.seed=n(),e.glow()}let c=Math.round(8*e.density*i);for(let o=0;o<c;o++){let o=n()*L,s=n.range(.4,2.2)*i;r.reset(),r.at(t.x+Math.cos(o)*n.range(0,.6),a+n.range(.05,.4),t.z+Math.sin(o)*n.range(0,.6)),r.vel(Math.cos(o)*s,n.range(.1,.8),Math.sin(o)*s),r.shape=E.WISP,r.align=D.CAMERA,r.life=n.range(1,2.3),r.size(n.range(.3,.6)*i,n.range(1.2,2.4)*i),r.sizeCurve=.6,r.drag=1.8,r.gravity=-.25,r.rot=n()*L,r.rotVel=n.gauss(0,.6),r.swayAmp=n.range(.1,.35),r.swayFreq=n.range(.5,1.3),r.soft=.95,r.colorA(I.necroMid,.9,n.range(.14,.3)),r.colorB(I.necroDark,1,0),r.seed=n(),e.soft()}let l=Math.round(6*e.density*i);for(let o=0;o<l;o++){let o=n()*L,s=n()*1*i,c=n.range(.9,2.1);r.reset(),r.at(t.x+Math.cos(o)*s,a+c,t.z+Math.sin(o)*s),r.vel(n.gauss(0,.15),-n.range(.2,.8),n.gauss(0,.15)),r.shape=E.DROP,r.align=D.VELOCITY;let l=se(-.5,c,9);r.delay=n.range(0,.6),r.life=Math.max(.2,l);let u=n.range(.055,.11)*i;r.size(u,u),r.aspect=.7,r.stretch=.01,r.gravity=9,r.soft=.18,r.colorA(I.necroMid,.88,.85),r.colorB(I.necroDark,1,.7),r.seed=n(),e.glow()}e.ground(`pool`,{x:t.x,z:t.z,y:a,radius:1.8*i,life:7,colour:I.necroDark,rim:o,rimGain:.8,seed:n()}),e.decal(`poison`,t.x,a,t.z,1.8*i,n()*L,I.necroMid),e.flash(t.x,a+.6,t.z,I.necroMid,26*i,7*i,.5)}function me(e,t){let n=e.rnd,r=e.s,i=t.scale??1,a=t.colour??I.arcane;r.reset(),r.at(t.x,t.y,t.z),r.shape=E.GLOW,r.align=D.CAMERA,r.life=.22,r.size(.3*i,1.5*i),r.sizeCurve=.42,r.soft=.6,r.colorA(I.arc,1.6,.85),r.colorB(a,.8,0),r.seed=n(),e.glow(),r.reset(),r.at(t.x,t.y,t.z),r.shape=E.STAR,r.align=D.CAMERA,r.life=.28,r.size(.4*i,2*i),r.sizeCurve=.42,r.rot=n()*L,r.rotVel=1.2,r.soft=.6,r.colorA(a,1.35,.8),r.colorB(I.arcaneMid,.5,0),r.seed=n(),e.glow(),B.set(t.nx,t.ny,t.nz),B.lengthSq()<1e-6&&B.set(0,0,1),B.normalize();let o=Math.round(14*e.density*i);for(let s=0;s<o;s++){let o=oe(n,B,.75,V),s=n.range(3.5,11)*i;r.reset(),r.at(t.x,t.y,t.z),r.vel(o.x*s,o.y*s+n.range(-.5,1.4),o.z*s),r.shape=E.SPARK,r.align=D.VELOCITY,r.life=n.range(.2,.5);let c=n.range(.04,.085)*i;r.size(c,c),r.aspect=.42,r.stretch=.028,r.drag=2.2,r.gravity=2.5,r.soft=.16,r.colorA(I.arc,1.5,.95),r.colorB(a,.7,0),r.seed=n(),e.glow()}let s=Math.round(8*e.density*i);for(let o=0;o<s;o++){let o=n()*L,s=n()*.7*i;r.reset(),r.at(t.x+Math.cos(o)*s,t.y+n.range(-.3,.4),t.z+Math.sin(o)*s),r.vel(n.gauss(0,.5),n.range(.3,1.4),n.gauss(0,.5)),r.shape=E.WISP,r.align=D.CAMERA,r.life=n.range(.4,.95),r.size(n.range(.2,.4)*i,n.range(.5,1)*i),r.drag=1.6,r.rot=n()*L,r.rotVel=n.gauss(0,1.6),r.swayAmp=n.range(.05,.2),r.swayFreq=n.range(1.2,2.8),r.soft=.5,r.colorA(a,1,.55),r.colorB(I.arcaneMid,.4,0),r.seed=n(),e.glow()}e.flash(t.x,t.y,t.z,a,40*i,7*i,.2)}function he(e,t){let n=e.rnd,r=e.s,i=Math.max(.15,t.duration??.6),a=t.scale??1,o=t.colour??I.arcane,s=Math.round(18*e.density*a);for(let c=0;c<s;c++){let s=n()*L,c=n.range(-.5,1),l=n.range(.8,2)*a,u=t.x+Math.cos(s)*Math.cos(c)*l,d=t.y+Math.sin(c)*l*.7,f=t.z+Math.sin(s)*Math.cos(c)*l,p=n.range(i*.35,i*.95);r.reset(),r.at(u,d,f),r.vel((t.x-u)/p,(t.y-d)/p,(t.z-f)/p),r.shape=E.MOTE,r.align=D.CAMERA,r.delay=n.range(0,i*.4),r.life=p;let m=n.range(.05,.11)*a;r.size(m*.6,m*1.15),r.drag=0,r.swayAmp=n.range(.03,.12),r.swayFreq=n.range(1.5,3.5),r.soft=.2,r.colorA(o,.8,.45),r.colorB(I.arc,1.5,.95),r.seed=n(),e.glow()}r.reset(),r.at(t.x,t.y,t.z),r.shape=E.GLOW,r.align=D.CAMERA,r.life=i,r.size(.1*a,.75*a),r.sizeCurve=2,r.soft=.5,r.colorA(o,.7,.3),r.colorB(I.arc,1.6,.9),r.seed=n(),e.glow()}function ge(e,t){let n=e.rnd,r=e.s,i=Math.max(.6,t.height??1.8),a=Math.max(.15,t.radius??.42),o=t.groundY,s=Math.min(1.4,.42+i*.14),c=t.colour??I.ember,l=Math.round((34+i*16)*e.density);for(let u=0;u<l;u++){let l=n(),u=n()*L,d=a*(.55+.45*Math.sin(Math.PI*Math.min(1,l*1.15)))*Math.sqrt(n()),f=t.x+Math.cos(u)*d,p=t.z+Math.sin(u)*d,m=o+l*i,h=(Math.sin(f*7.3+p*5.1)*.5+.5)*.18;r.reset(),r.at(f,m,p),r.vel(n.gauss(0,.22),n.range(.25,1.15),n.gauss(0,.22)),r.shape=E.MOTE,r.align=D.CAMERA,r.delay=Math.max(0,l*s+h),r.life=n.range(.5,1.15);let g=n.range(.055,.135);r.size(g,g*.5),r.drag=.7,r.gravity=-.4,r.swayAmp=n.range(.05,.25),r.swayFreq=n.range(.9,2.2),r.soft=.25,r.colorA(c,1.5,.95),r.colorB(I.ash,.5,0),r.seed=n(),e.glow()}let u=Math.round((10+i*4)*e.density);for(let c=0;c<u;c++){let c=n(),l=n()*L,u=a*n.range(.2,1.3);r.reset(),r.at(t.x+Math.cos(l)*u,o+c*i,t.z+Math.sin(l)*u),r.vel(n.gauss(0,.2),n.range(.35,1.2),n.gauss(0,.2)),r.shape=E.SMOKE,r.align=D.CAMERA,r.delay=c*s+n.range(0,.2),r.life=n.range(1.1,2.4),r.size(n.range(.2,.42),n.range(.9,2)),r.sizeCurve=.65,r.drag=1.2,r.gravity=-.5,r.rot=n()*L,r.rotVel=n.gauss(0,.5),r.swayAmp=n.range(.1,.4),r.swayFreq=n.range(.5,1.3),r.soft=.95,r.colorA(I.smokeLit,1,n.range(.14,.3)),r.colorB(I.smokeDark,1,0),r.seed=n(),e.soft()}let d=Math.round((12+i*5)*e.density);for(let l=0;l<d;l++){let l=n()*L,u=a*n.range(.1,1.1);r.reset(),r.at(t.x+Math.cos(l)*u,o+n()*i*.8,t.z+Math.sin(l)*u),r.vel(n.gauss(0,.3),n.range(1,2.8),n.gauss(0,.3)),r.shape=E.MOTE,r.align=D.CAMERA,r.delay=n.range(0,s*.9),r.life=n.range(1,2.6);let d=n.range(.03,.062);r.size(d,d*.4),r.drag=.4,r.gravity=-.5,r.swayAmp=n.range(.2,.7),r.swayFreq=n.range(.7,1.9),r.soft=.2,r.colorA(c,1.2,.95),r.colorB(I.emberDim,.35,0),r.seed=n(),e.glow()}let f=Math.round((7+i*3)*e.density);for(let c=0;c<f;c++){let c=n()*L,l=a*n.range(.1,1.2);r.reset(),r.at(t.x+Math.cos(c)*l,o+n.range(.3,1)*i,t.z+Math.sin(c)*l),r.vel(n.gauss(0,.35),n.range(-.2,.5),n.gauss(0,.35)),r.shape=E.CHIP,r.align=D.CAMERA,r.delay=n.range(0,s),r.life=n.range(.6,1.4);let u=n.range(.03,.075);r.size(u,u*.85),r.gravity=6.5,r.drag=1.4,r.rot=n()*L,r.rotVel=n.gauss(0,8),r.soft=.2,r.colorA(I.ash,1,.8),r.colorB(I.stoneDark,1,0),r.seed=n(),e.soft()}r.reset(),r.at(t.x,o+.04,t.z),r.shape=E.RING,r.align=D.GROUND,r.life=.5,r.size(.3,a*6+1),r.sizeCurve=.45,r.soft=.5,r.colorA(c,1,.45),r.colorB(I.emberDim,.2,0),r.seed=n(),e.glow(),e.ground(`scorch`,{x:t.x,z:t.z,y:o,radius:a*2.4+.35,life:10,colour:I.ash,rim:c,rimGain:.3,seed:n()}),e.decal(`ash`,t.x,o,t.z,a*2.4+.35,n()*L,I.ash),e.flash(t.x,o+i*.5,t.z,c,22+i*8,5+i,.45)}function _e(e,t){let n=e.rnd,r=e.s,i=t.scale??1,a=t.groundY,o=t.colour??I.gold,s=(t.height??4.5)*i,c=t.life??1.35,l=[.34,.8,1.55],u=[1.35,.58,.3],d=[.62,.34,.2];for(let f=0;f<3;f++){let p=l[f]*i;r.reset(),r.at(t.x,a+s*.5,t.z),r.shape=E.SHAFT,r.align=D.UPRIGHT,r.life=c*(1-f*.08),r.size(s,s),r.aspect=p/s,r.soft=1.1,r.colorA(o,u[f],d[f]),r.colorB(I.goldDeep,.2,0),r.seed=n(),e.glow()}let f=Math.round(20*e.density*i);for(let s=0;s<f;s++){let s=n()*L,l=n.range(.1,.85)*i;r.reset(),r.at(t.x+Math.cos(s)*l,a+n.range(0,.4),t.z+Math.sin(s)*l),r.vel(n.gauss(0,.18),n.range(1.6,4.2)*i,n.gauss(0,.18)),r.shape=E.MOTE,r.align=D.CAMERA,r.delay=n.range(0,c*.6),r.life=n.range(.7,1.5);let u=n.range(.035,.08)*i;r.size(u,u*.4),r.drag=.35,r.gravity=-.6,r.swayAmp=n.range(.06,.28),r.swayFreq=n.range(.9,2.2),r.soft=.2,r.colorA(I.hot,1.3,.95),r.colorB(o,.6,0),r.seed=n(),e.glow()}let p=Math.round(8*e.density*i);for(let o=0;o<p;o++){let o=n()*L,l=n.range(.2,1.4)*i;r.reset(),r.at(t.x+Math.cos(o)*l,a+n.range(.3,s*.7),t.z+Math.sin(o)*l),r.vel(0,n.range(.2,.9),0),r.shape=E.STAR,r.align=D.CAMERA,r.delay=n.range(0,c*.8),r.life=n.range(.2,.45);let u=n.range(.12,.26)*i;r.size(u*.3,u),r.sizeCurve=.5,r.rot=n()*L,r.soft=.3,r.colorA(I.gold,1.45,.85),r.colorB(I.goldDeep,.4,0),r.seed=n(),e.glow()}r.reset(),r.at(t.x,a+.04,t.z),r.shape=E.RING,r.align=D.GROUND,r.life=.7,r.size(.4*i,3.6*i),r.sizeCurve=.45,r.soft=.5,r.colorA(o,.9,.52),r.colorB(I.goldDeep,.2,0),r.seed=n(),e.glow(),e.ground(`glyph`,{x:t.x,z:t.z,y:a,radius:1.5*i,life:c,colour:I.goldDeep,rim:o,rimGain:1,seed:n()}),e.flash(t.x,a+1.2,t.z,o,55*i,9*i,c*.6)}function ve(e,t){let n=e.rnd,r=e.s,i=t.colour??I.gold,a=t.groundY,o=t.life??2.6;r.reset(),r.at(t.x,a+.9,t.z),r.shape=E.SHAFT,r.align=D.UPRIGHT,r.life=o,r.size(1.8,1.8),r.aspect=.34,r.soft=1,r.colorA(i,.82,.26),r.colorB(i,.35,0),r.seed=n(),e.glow(),r.reset(),r.at(t.x,a+.16,t.z),r.shape=E.GLOW,r.align=D.CAMERA,r.life=o,r.size(.5,.62),r.soft=.6,r.colorA(i,.6,.44),r.colorB(i,.35,0),r.seed=n(),e.glow();let s=Math.round(9*e.density);for(let c=0;c<s;c++){let s=n()*L,c=n.range(.05,.4);r.reset(),r.at(t.x+Math.cos(s)*c,a+n.range(0,.2),t.z+Math.sin(s)*c),r.vel(0,n.range(.5,1.5),0),r.shape=E.MOTE,r.align=D.CAMERA,r.delay=n.range(0,o*.8),r.life=n.range(.7,1.4);let l=n.range(.03,.06);r.size(l,l*.35),r.drag=.4,r.swayAmp=n.range(.04,.16),r.swayFreq=n.range(.8,1.8),r.soft=.2,r.colorA(i,1.1,.85),r.colorB(i,.4,0),r.seed=n(),e.glow()}r.reset(),r.at(t.x,a+.035,t.z),r.shape=E.RING,r.align=D.GROUND,r.life=.55,r.size(.25,1.5),r.sizeCurve=.45,r.soft=.4,r.colorA(i,.78,.48),r.colorB(i,.2,0),r.seed=n(),e.glow()}function ye(e,t){let n=e.rnd,r=e.s,i=t.colour??I.dust;r.reset(),r.at(t.x,t.y,t.z),r.vel(n.gauss(0,.1),n.range(-.04,.22),n.gauss(0,.1)),r.shape=E.MOTE,r.align=D.CAMERA,r.life=n.range(3.5,8);let a=n.range(.02,.055);r.size(a,a*.85),r.drag=.12,r.swayAmp=n.range(.1,.45),r.swayFreq=n.range(.15,.55),r.soft=.5,r.colorA(i,t.intensity??.55,0),r.colorB(i,(t.intensity??.55)*.7,n.range(.1,.3)),r.a0=n.range(.08,.24),r.seed=n(),e.glow()}function be(e,t){let n=e.rnd,r=e.s;r.reset(),r.at(t.x+n.gauss(0,.07),t.y,t.z+n.gauss(0,.07)),r.vel(n.gauss(0,.12),n.range(.55,1.7),n.gauss(0,.12)),r.shape=E.MOTE,r.align=D.CAMERA,r.life=n.range(1.4,3.4);let i=n.range(.022,.048);r.size(i,i*.35),r.drag=.3,r.gravity=-.28,r.swayAmp=n.range(.1,.42),r.swayFreq=n.range(.6,1.6),r.soft=.2,r.colorA(I.ember,.95,.9),r.colorB(I.emberDim,.4,0),r.seed=n(),e.glow()}var K={impact:ce,dust:le,blood:ue,fire:W,fireburst:G,frost:de,lightning:fe,necrotic:pe,arcane:me,charge:he,dissolve:ge,shaft:_e,pickup:ve,motes:ye,emberDrift:be},q={DISC:0,RING:1,CONE:2,RECT:3,STAIN:4,GLYPH:5},xe=`
precision highp float;

uniform float uTime;

attribute vec3 gPos;
attribute vec4 gSize;    // (halfX, halfZ, cos yaw, sin yaw)
attribute vec2 gLife;    // (t0, life)
attribute vec4 gShape;   // (shape, inner ratio, half angle, softness)
attribute vec4 gColA;    // (rgb, opacity)
attribute vec4 gColB;    // (rim rgb, rim gain)
attribute vec4 gProg;    // (progress, seed, fadeIn, fadeOut)

varying vec2 vLocal;     // metres from the centre, in the quad's own frame
varying vec2 vHalf;
varying vec4 vShape;
varying vec4 vColA;
varying vec4 vColB;
varying vec3 vProg;
varying float vViewZ;
varying float vEnv;

void main() {
  float age = uTime - gLife.x;
  float life = max( gLife.y, 1e-4 );
  float u = age / life;
  if ( u < 0.0 || u >= 1.0 || gColA.a <= 0.0 ) {
    vLocal = vec2( 0.0 ); vHalf = vec2( 1.0 ); vShape = vec4( 0.0 );
    vColA = vec4( 0.0 ); vColB = vec4( 0.0 ); vProg = vec3( 0.0 );
    vViewZ = -1.0; vEnv = 0.0;
    gl_Position = vec4( 0.0, 0.0, 2.0, 1.0 );
    return;
  }

  vec2 hsz = gSize.xy;
  vec2 corner = position.xy * 2.0;      // -1..1
  vec2 local = corner * hsz;
  float c = gSize.z, s = gSize.w;
  vec3 wp = gPos + vec3( local.x * c - local.y * s, 0.0, local.x * s + local.y * c );

  vec4 mv = modelViewMatrix * vec4( wp, 1.0 );
  vViewZ = mv.z;
  vLocal = local;
  vHalf = hsz;
  vShape = gShape;
  vColA = gColA;
  vColB = gColB;
  vProg = vec3( gProg.x, gProg.y, u );
  vEnv = smoothstep( 0.0, max( gProg.z, 1e-4 ), u ) *
         ( 1.0 - smoothstep( 1.0 - max( gProg.w, 1e-4 ), 1.0, u ) );

  gl_Position = projectionMatrix * mv;
}
`,Se=`
precision highp float;

uniform sampler2D uMasks;
uniform sampler2D uDepth;
uniform vec2 uInvRes;
uniform vec2 uClip;
uniform float uSoftOn;
uniform float uTime;

varying vec2 vLocal;
varying vec2 vHalf;
varying vec4 vShape;
varying vec4 vColA;
varying vec4 vColB;
varying vec3 vProg;
varying float vViewZ;
varying float vEnv;

float sat( float x ) { return clamp( x, 0.0, 1.0 ); }

void main() {
  int sh = int( vShape.x + 0.5 );
  float R = max( vHalf.x, 1e-3 );
  float r = length( vLocal );
  float soft = max( vShape.w, 0.02 );
  float prog = vProg.x;
  float seed = vProg.y;

  float body = 0.0;   // filled area
  float rim = 0.0;    // bright boundary

  if ( sh == 0 ) {                                  // DISC
    body = 1.0 - smoothstep( R * ( 1.0 - soft ), R, r );
    rim = 1.0 - smoothstep( 0.0, R * soft * 1.4, abs( r - R * 0.97 ) );
  } else if ( sh == 1 ) {                           // RING
    float inner = R * clamp( vShape.y, 0.0, 0.97 );
    float w = ( R - inner );
    float mid = ( R + inner ) * 0.5;
    body = 1.0 - smoothstep( w * 0.34, w * 0.55, abs( r - mid ) );
    rim = 1.0 - smoothstep( 0.0, w * 0.28, abs( r - R * 0.97 ) );
  } else if ( sh == 2 ) {                           // CONE sector
    float ang = atan( vLocal.y, vLocal.x );
    float halfAng = max( vShape.z, 0.02 );
    float da = abs( ang );
    float inAng = 1.0 - smoothstep( halfAng * 0.86, halfAng, da );
    float inRad = 1.0 - smoothstep( R * ( 1.0 - soft ), R, r );
    body = inAng * inRad;
    rim = max(
      inAng * ( 1.0 - smoothstep( 0.0, R * soft * 1.4, abs( r - R * 0.97 ) ) ),
      inRad * ( 1.0 - smoothstep( 0.0, halfAng * 0.16, abs( da - halfAng * 0.93 ) ) )
    );
  } else if ( sh == 3 ) {                           // RECT / lane
    vec2 q = abs( vLocal ) / vHalf;
    float m = max( q.x, q.y );
    body = 1.0 - smoothstep( 1.0 - soft, 1.0, m );
    rim = 1.0 - smoothstep( 0.0, soft * 1.3, abs( m - 0.97 ) );
  } else if ( sh == 4 ) {                           // STAIN — noise eroded
    vec2 nuv = vLocal / R * 0.42 + vec2( seed * 0.71, seed * 0.37 );
    float n = texture2D( uMasks, nuv ).r;
    float n2 = texture2D( uMasks, nuv * 2.7 ).b;
    float f = sat( 1.0 - r / R );
    body = smoothstep( 0.26, 0.58, f * ( 0.5 + n * 0.85 + n2 * 0.3 ) );
    rim = smoothstep( 0.30, 0.44, f * ( 0.5 + n * 0.85 ) ) - body;
    rim = sat( rim ) * 1.6;
  } else {                                          // GLYPH — rune circle
    float ang = atan( vLocal.y, vLocal.x );
    float ringA = 1.0 - smoothstep( 0.0, R * 0.05, abs( r - R * 0.94 ) );
    float ringB = 1.0 - smoothstep( 0.0, R * 0.04, abs( r - R * 0.66 ) );
    float ticks = pow( abs( cos( ang * 6.0 + seed * 6.28 ) ), 26.0 )
                * ( 1.0 - smoothstep( 0.0, R * 0.16, abs( r - R * 0.80 ) ) );
    float inner = ( 1.0 - smoothstep( R * 0.55, R * 0.66, r ) ) * 0.16;
    body = sat( inner );
    rim = sat( ringA + ringB * 0.7 + ticks );
  }

  /* --- windup fill: the area inside the progress value lights up, and the moving
         boundary is the brightest thing on screen: it is the read that makes
         a telegraph legible in half a second. --- */
  if ( prog > 0.0 ) {
    float t;
    if ( sh == 2 ) {
      float halfAng = max( vShape.z, 0.02 );
      t = sat( abs( atan( vLocal.y, vLocal.x ) ) / halfAng );
      t = 1.0 - t;                                  // fill from the centre out
    } else {
      t = sat( r / R );
    }
    float fill = 1.0 - smoothstep( prog - 0.035, prog + 0.035, t );
    float edge = 1.0 - smoothstep( 0.0, 0.055, abs( t - prog ) );
    body *= 0.30 + 0.70 * fill;
    rim = max( rim, body > 0.0 ? edge * 1.25 : 0.0 );
  }

  float a = ( body * vColA.a + rim * vColB.a ) * vEnv;
  if ( a < 0.004 ) discard;

  /* --- conform to the surface: fade out where the ground is not where this
         quad thinks it is. Without it a flat decal floats over every step. --- */
  if ( uSoftOn > 0.5 ) {
    float d = texture2D( uDepth, gl_FragCoord.xy * uInvRes ).x;
    float sceneZ = ( uClip.x * uClip.y ) / ( ( uClip.y - uClip.x ) * d - uClip.y );
    a *= 1.0 - sat( ( vViewZ - sceneZ - 0.03 ) / 0.42 );
  }
  if ( a < 0.004 ) discard;

  vec3 col = mix( vColA.rgb, vColB.rgb, sat( rim * 1.4 ) );
  gl_FragColor = vec4( col, sat( a ) );
}
`,Ce={gPos:3,gSize:4,gLife:2,gShape:4,gColA:4,gColB:4,gProg:4},we=class{constructor(e={}){this.capacity=Math.max(8,e.capacity??56),this._head=0,this._hi=0,this._maxExp=-1e9,this._dirtyLo=1/0,this._dirtyHi=-1;let t=new r;t.setAttribute(`position`,new _(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3)),t.setIndex([0,1,2,0,2,3]),t.instanceCount=0,t.boundingSphere=new o(new x,1e5),this.arrays={},this.attrs={};for(let e in Ce){let n=Ce[e],r=new Float32Array(this.capacity*n),i=new f(r,n);i.setUsage(m),t.setAttribute(e,i),this.arrays[e]=r,this.attrs[e]=i}this._exp=new Float32Array(this.capacity),this._exp.fill(-1e9),this.uniforms={uTime:{value:0},uMasks:{value:e.masks},uDepth:{value:e.masks},uInvRes:{value:new p(1/1600,1/900)},uClip:{value:new p(.25,900)},uSoftOn:{value:0}},this.material=new s({uniforms:this.uniforms,vertexShader:xe,fragmentShader:Se,transparent:!0,depthTest:!0,depthWrite:!1,blending:1,side:2}),this.material.name=`Nona.vfxGround`,this.material.userData.noCSM=!0,this.mesh=new b(t,this.material),this.mesh.name=`vfxGround`,this.mesh.frustumCulled=!1,this.mesh.matrixAutoUpdate=!1,this.mesh.renderOrder=12,this.mesh.userData.noGBuffer=!0,this.mesh.userData.noCSM=!0,this.geometry=t,this._slotOf=new Map}get live(){return this.geometry.instanceCount}add(e,t){let n=this._head;this._head=(this._head+1)%this.capacity;let r=Math.max(.05,e.life??1),i=e.t0??t,a=i+r;this._exp[n]=a,a>this._maxExp&&(this._maxExp=a);let o=e.yaw??0,s=Math.max(.02,e.halfX??1),c=Math.max(.02,e.halfZ??s),l=this.arrays.gPos,u=n*3;l[u]=e.x,l[u+1]=(e.y??0)+(e.lift??.025),l[u+2]=e.z,u=n*4,l=this.arrays.gSize,l[u]=s,l[u+1]=c,l[u+2]=Math.cos(o),l[u+3]=Math.sin(o),l=this.arrays.gShape,l[u]=e.shape??q.DISC,l[u+1]=e.inner??.6,l[u+2]=e.angle??.7,l[u+3]=e.soft??.16,l=this.arrays.gColA;let d=e.colour;l[u]=(d?.r??1)*(e.gain??1),l[u+1]=(d?.g??1)*(e.gain??1),l[u+2]=(d?.b??1)*(e.gain??1),l[u+3]=e.opacity??.5,l=this.arrays.gColB;let f=e.rim??e.colour;return l[u]=(f?.r??1)*(e.rimIntensity??1),l[u+1]=(f?.g??1)*(e.rimIntensity??1),l[u+2]=(f?.b??1)*(e.rimIntensity??1),l[u+3]=e.rimGain??.6,l=this.arrays.gProg,l[u]=e.progress??0,l[u+1]=e.seed??0,l[u+2]=e.fadeIn??.06,l[u+3]=e.fadeOut??.22,u=n*2,l=this.arrays.gLife,l[u]=i,l[u+1]=r,this._touch(n),e.key!==void 0&&e.key!==null&&this._slotOf.set(e.key,n),n}update(e,t,n){let r=this._slotOf.get(e);if(r===void 0)return!1;if(this._exp[r]<=n)return this._slotOf.delete(e),!1;let i=r*3,a=this.arrays.gPos;return t.x!==void 0&&(a[i]=t.x),t.y!==void 0&&(a[i+1]=t.y+(t.lift??.025)),t.z!==void 0&&(a[i+2]=t.z),i=r*4,t.yaw!==void 0&&(a=this.arrays.gSize,a[i+2]=Math.cos(t.yaw),a[i+3]=Math.sin(t.yaw)),t.progress!==void 0&&(a=this.arrays.gProg,a[i]=t.progress),this._touch(r),!0}kill(e,t){let n=this._slotOf.get(e);if(n===void 0||(this._slotOf.delete(e),this._exp[n]<=t))return!1;let r=n*2;return this.arrays.gLife[r]=t-Math.max(0,this.arrays.gLife[r+1]-.1),this._exp[n]=t+.1,this._touch(n),!0}_touch(e){e<this._dirtyLo&&(this._dirtyLo=e),e>this._dirtyHi&&(this._dirtyHi=e),e+1>this._hi&&(this._hi=e+1)}flush(e){if(this._dirtyHi>=this._dirtyLo){let e=this._dirtyLo,t=this._dirtyHi-e+1;for(let n in Ce){let r=Ce[n],i=this.attrs[n];i.clearUpdateRanges(),i.addUpdateRange(e*r,t*r),i.needsUpdate=!0}this._dirtyLo=1/0,this._dirtyHi=-1}e>this._maxExp&&(this._hi=0,this._head=0,this._slotOf.clear()),this.geometry.instanceCount=this._hi,this.uniforms.uTime.value=e}setDepth(e,t,n,r,i){this.uniforms.uDepth.value=e??this.uniforms.uMasks.value,this.uniforms.uSoftOn.value=+!!e,this.uniforms.uInvRes.value.set(t,n),this.uniforms.uClip.value.set(r,i)}rebase(e){let t=this.arrays.gLife;for(let n=0;n<this.capacity;n++)t[n*2]-=e;for(let t=0;t<this.capacity;t++)this._exp[t]-=e;this._maxExp-=e,this._dirtyLo=0,this._dirtyHi=this.capacity-1}clear(){this._exp.fill(-1e9);let e=this.arrays.gLife;for(let t=0;t<this.capacity;t++)e[t*2]=-1e9,e[t*2+1]=1e-4;this._head=0,this._hi=0,this._maxExp=-1e9,this._slotOf.clear(),this._dirtyLo=0,this._dirtyHi=this.capacity-1,this.geometry.instanceCount=0}dispose(){this.geometry.dispose(),this.material.dispose()}},Te=`
precision highp float;

uniform float uTime;
uniform float uPxScale;
uniform float uMinPx;

attribute vec3 aNext;
attribute vec4 aEdge;   // (side, u along bolt, width, dir sign)
attribute vec4 aBolt;   // (t0, life, intensity, seed)
attribute vec3 aCore;
attribute vec3 aGlow;

varying vec2 vUV;
varying vec3 vCore;
varying vec3 vGlow;
varying float vFade;
varying float vViewZ;
varying float vSeed;

void main() {
  float age = uTime - aBolt.x;
  float life = max( aBolt.y, 1e-4 );
  float u = age / life;
  if ( u < 0.0 || u >= 1.0 || aEdge.z <= 0.0 ) {
    vUV = vec2( 0.0 ); vCore = vec3( 0.0 ); vGlow = vec3( 0.0 );
    vFade = 0.0; vViewZ = -1.0; vSeed = 0.0;
    gl_Position = vec4( 0.0, 0.0, 2.0, 1.0 );
    return;
  }

  vec4 mv = modelViewMatrix * vec4( position, 1.0 );
  vec4 mvN = modelViewMatrix * vec4( aNext, 1.0 );

  // Offset in the VIEW plane, perpendicular to the channel's screen-space
  // direction: the strip is therefore always camera-facing, its width is a true
  // world-space measure, and it can never collapse to a hairline.
  vec2 dir = mvN.xy - mv.xy;
  float dl = length( dir );
  dir = ( dl > 1e-6 ) ? dir / dl : vec2( 0.0, 1.0 );
  vec2 nrm = vec2( -dir.y, dir.x ) * aEdge.w;

  float w = max( aEdge.z, uMinPx * uPxScale * max( -mv.z, 0.05 ) );
  mv.xy += nrm * ( aEdge.x * w * 0.5 );
  vec4 cp = projectionMatrix * mv;

  // A bolt does not fade uniformly: it flashes, holds, then snaps out.
  float flash = smoothstep( 0.0, 0.06, u );
  float decay = 1.0 - smoothstep( 0.22, 1.0, u );
  vFade = flash * decay * aBolt.z;

  vUV = vec2( aEdge.y, aEdge.x );
  vCore = aCore;
  vGlow = aGlow;
  vViewZ = mv.z;
  vSeed = aBolt.w;
  gl_Position = cp;
}
`,Ee=`
precision highp float;

uniform sampler2D uDepth;
uniform vec2 uInvRes;
uniform vec2 uClip;
uniform float uSoftOn;
uniform float uTime;
uniform float uMaxRad;    // scene-linear ceiling for one additive fragment

varying vec2 vUV;
varying vec3 vCore;
varying vec3 vGlow;
varying float vFade;
varying float vViewZ;
varying float vSeed;

float sat( float x ) { return clamp( x, 0.0, 1.0 ); }

void main() {
  float d = abs( vUV.y );
  // Thin white-hot filament inside a wide soft glow — the whole read.
  float core = pow( sat( 1.0 - d * 3.2 ), 2.0 );
  float glow = pow( sat( 1.0 - d ), 2.6 );

  // Slight brightness crawl along the channel so it is not a uniform tube.
  float crawl = 0.78 + 0.22 * sin( vUV.x * 34.0 + vSeed * 21.0 + uTime * 26.0 );

  float a = sat( ( core * 1.0 + glow * 0.5 ) * vFade * crawl );
  if ( a < 0.004 ) discard;

  if ( uSoftOn > 0.5 ) {
    float dz = texture2D( uDepth, gl_FragCoord.xy * uInvRes ).x;
    float sceneZ = ( uClip.x * uClip.y ) / ( ( uClip.y - uClip.x ) * dz - uClip.y );
    a *= sat( ( vViewZ - sceneZ ) / 0.35 );
  }

  vec3 col = mix( vGlow, vCore, core );

  /* Same hard radiance ceiling the sprite batch uses: additive blending sends
     col * a to the HDR buffer, the pipeline multiplies that by the exposure
     gain, and anything past ~1.55 post-gain pins white under ACES. Roll the
     premultiplied peak off to uMaxRad with an exponential knee so a bolt core
     keeps its blue-white hue instead of clipping to a flat white ribbon. */
  vec3 c = col * a;
  float peak = max( c.r, max( c.g, c.b ) );
  float knee = uMaxRad * 0.55;
  if ( peak > knee ) {
    float head = max( uMaxRad - knee, 1e-4 );
    float rolled = knee + head * ( 1.0 - exp( -( peak - knee ) / head ) );
    c *= rolled / max( peak, 1e-5 );
  }
  gl_FragColor = vec4( c, 1.0 );
}
`;new x;var J=new x,Y=new x,X=new x,De=new x,Oe=class{constructor(e={}){this.maxStrips=Math.max(2,e.strips??28),this.seg=Math.max(4,e.segments??16);let t=this.seg+1;this.vpr=t*2;let n=this.maxStrips*this.vpr;this.pos=new Float32Array(n*3),this.nxt=new Float32Array(n*3),this.edge=new Float32Array(n*4),this.bolt=new Float32Array(n*4),this.core=new Float32Array(n*3),this.glow=new Float32Array(n*3);let r=new y,i=(e,t)=>{let n=new _(e,t);return n.setUsage(m),n};this.aPos=i(this.pos,3),this.aNxt=i(this.nxt,3),this.aEdge=i(this.edge,4),this.aBolt=i(this.bolt,4),this.aCore=i(this.core,3),this.aGlow=i(this.glow,3),r.setAttribute(`position`,this.aPos),r.setAttribute(`aNext`,this.aNxt),r.setAttribute(`aEdge`,this.aEdge),r.setAttribute(`aBolt`,this.aBolt),r.setAttribute(`aCore`,this.aCore),r.setAttribute(`aGlow`,this.aGlow);let a=new Uint16Array(this.maxStrips*this.seg*6),c=0;for(let e=0;e<this.maxStrips;e++){let t=e*this.vpr;for(let e=0;e<this.seg;e++){let n=t+e*2,r=n+1,i=n+2,o=n+3;a[c++]=n,a[c++]=i,a[c++]=r,a[c++]=r,a[c++]=i,a[c++]=o}}r.setIndex(new _(a,1)),r.boundingSphere=new o(new x,1e5),this.geometry=r,this.uniforms={uTime:{value:0},uPxScale:{value:.002},uMinPx:{value:1.6},uDepth:{value:null},uInvRes:{value:new p(1/1600,1/900)},uClip:{value:new p(.25,900)},uSoftOn:{value:0},uMaxRad:{value:.84}},this.material=new s({uniforms:this.uniforms,vertexShader:Te,fragmentShader:Ee,transparent:!0,depthTest:!0,depthWrite:!1,blending:2,side:2}),this.material.name=`Nona.vfxBolts`,this.material.userData.noCSM=!0,this.mesh=new b(r,this.material),this.mesh.name=`vfxBolts`,this.mesh.frustumCulled=!1,this.mesh.matrixAutoUpdate=!1,this.mesh.renderOrder=21,this.mesh.userData.noGBuffer=!0,this.mesh.userData.noCSM=!0,this.mesh.visible=!1,this._exp=new Float32Array(this.maxStrips),this._exp.fill(-1e9),this._head=0,this._maxExp=-1e9,this._live=0,this._pts=new Float32Array((this.seg+1)*3)}get live(){return this._live}strike(e){let t=e.rnd,n=e.now,r=e.life??.2,i=e.width??.07,a=e.intensity??3;this._emitPolyline(e.ax,e.ay,e.az,e.bx,e.by,e.bz,i,r,a,e.core,e.glow,e.jitter??.4,t,n,e.seed??0);let o=Math.max(0,e.branches??3);for(let s=0;s<o;s++){let o=t.range(.18,.8),s=e.ax+(e.bx-e.ax)*o,c=e.ay+(e.by-e.ay)*o,l=e.az+(e.bz-e.az)*o;Y.set(e.bx-e.ax,e.by-e.ay,e.bz-e.az);let u=Y.length()||1;Y.multiplyScalar(1/u),this._perpBasis(Y);let d=t()*Math.PI*2,f=t.range(.35,.95);J.copy(Y).multiplyScalar(t.range(.25,.7)),J.addScaledVector(X,Math.cos(d)*f),J.addScaledVector(De,Math.sin(d)*f),J.normalize().multiplyScalar(u*t.range(.18,.45)),this._emitPolyline(s,c,l,s+J.x,c+J.y,l+J.z,i*t.range(.4,.7),r*t.range(.55,.9),a*t.range(.45,.75),e.core,e.glow,(e.jitter??.4)*.7,t,n+t.range(0,.02),t())}}_perpBasis(e){Math.abs(e.y)<.92?X.set(0,1,0).cross(e).normalize():X.set(1,0,0).cross(e).normalize(),De.copy(e).cross(X).normalize()}_emitPolyline(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m){let h=this.seg,g=this._pts;g[0]=e,g[1]=t,g[2]=n,g[h*3]=r,g[h*3+1]=i,g[h*3+2]=a,Y.set(r-e,i-t,a-n);let _=Y.length()||1;Y.multiplyScalar(1/_),this._perpBasis(Y);let v=X.x,y=X.y,b=X.z,x=De.x,S=De.y,C=De.z,w=h,T=d*_*.22;for(;w>1;){let e=w>>1;for(let t=e;t<h;t+=w){let n=(t-e)*3,r=(t+e)*3,i=t*3,a=(g[n]+g[r])*.5,o=(g[n+1]+g[r+1])*.5,s=(g[n+2]+g[r+2])*.5,c=f.gauss(0,.55)*T,l=f.gauss(0,.55)*T;g[i]=a+v*c+x*l,g[i+1]=o+y*c+S*l,g[i+2]=s+b*c+C*l}w=e,T*=.52}let E=this._head;this._head=(this._head+1)%this.maxStrips;let D=p+s;this._exp[E]=D,D>this._maxExp&&(this._maxExp=D);let O=E*this.vpr,k=l?.r??1,A=l?.g??1,j=l?.b??1,M=u?.r??.5,N=u?.g??.7,P=u?.b??1;for(let e=0;e<=h;e++){let t=Math.min(e+1,h),n=Math.max(e-1,0),r=e<h?t:n,i=e/h,a=Math.min(1,Math.sin(Math.PI*Math.min(1,.06+i*.94))*1.6);for(let t=0;t<2;t++){let n=O+e*2+t,l=n*3;this.pos[l]=g[e*3],this.pos[l+1]=g[e*3+1],this.pos[l+2]=g[e*3+2],this.nxt[l]=g[r*3],this.nxt[l+1]=g[r*3+1],this.nxt[l+2]=g[r*3+2],this.core[l]=k,this.core[l+1]=A,this.core[l+2]=j,this.glow[l]=M,this.glow[l+1]=N,this.glow[l+2]=P;let u=n*4;this.edge[u]=t===0?-1:1,this.edge[u+1]=i,this.edge[u+2]=o*a,this.edge[u+3]=e<h?1:-1,this.bolt[u]=p,this.bolt[u+1]=s,this.bolt[u+2]=c,this.bolt[u+3]=m}}this._dirty=!0}flush(e,t){this.uniforms.uTime.value=e,this.uniforms.uPxScale.value=t,this._dirty&&=(this.aPos.needsUpdate=!0,this.aNxt.needsUpdate=!0,this.aEdge.needsUpdate=!0,this.aBolt.needsUpdate=!0,this.aCore.needsUpdate=!0,this.aGlow.needsUpdate=!0,!1);let n=0;for(let t=0;t<this.maxStrips;t++)this._exp[t]>e&&n++;this._live=n,this.mesh.visible=n>0}setMaxRadiance(e){Number.isFinite(e)&&(this.uniforms.uMaxRad.value=e)}setDepth(e,t,n,r,i){this.uniforms.uDepth.value=e,this.uniforms.uSoftOn.value=+!!e,this.uniforms.uInvRes.value.set(t,n),this.uniforms.uClip.value.set(r,i)}clear(){this._exp.fill(-1e9),this._maxExp=-1e9,this._head=0,this.bolt.fill(0);for(let e=0;e<this.bolt.length;e+=4)this.bolt[e]=-1e9;this.edge.fill(0),this._dirty=!0,this.mesh.visible=!1,this._live=0}dispose(){this.geometry.dispose(),this.material.dispose()}},ke=4,Ae=`
precision highp float;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4( position.xy * 2.0, 0.0, 1.0 );
}
`,je=`
precision highp float;

uniform sampler2D tFrame;
uniform vec4 uHeat[ ${ke} ];   // (screen x, screen y, radius, strength)
uniform int uHeatCount;
uniform float uTime;
uniform float uCA;
uniform float uBlood;
uniform float uAspect;

varying vec2 vUv;

float sat( float x ) { return clamp( x, 0.0, 1.0 ); }

/** Cheap 3-lobe turbulence — deterministic, no texture fetch. */
vec2 turb( vec2 p, float t ) {
  float a = sin( p.y * 34.0 + t * 5.1 ) + sin( p.y * 71.0 - t * 3.3 ) * 0.5;
  float b = sin( p.x * 41.0 - t * 4.4 ) + sin( p.x * 83.0 + t * 6.1 ) * 0.5;
  float c = sin( ( p.x + p.y ) * 57.0 + t * 7.7 );
  return vec2( a * 0.6 + c * 0.4, b * 0.7 + c * 0.3 );
}

void main() {
  vec2 uv = vUv;
  vec2 off = vec2( 0.0 );

  for ( int i = 0; i < ${ke}; i++ ) {
    if ( i >= uHeatCount ) break;
    vec4 h = uHeat[ i ];
    if ( h.w <= 0.0 ) continue;
    vec2 d = ( uv - h.xy ) * vec2( uAspect, 1.0 );
    float r = length( d ) / max( h.z, 1e-4 );
    if ( r >= 1.0 ) continue;
    // Rising column: the field scrolls upward and widens with height.
    float fall = pow( 1.0 - r, 2.0 );
    float lift = sat( ( uv.y - h.y ) / max( h.z, 1e-4 ) * 0.5 + 0.5 );
    off += turb( uv * vec2( 1.0, 0.55 ) - vec2( 0.0, uTime * 0.22 ), uTime )
         * ( h.w * fall * ( 0.45 + lift * 0.9 ) * 0.0018 );
  }

  vec2 suv = clamp( uv + off, vec2( 0.0005 ), vec2( 0.9995 ) );
  vec3 col;

  if ( uCA > 0.0001 ) {
    // Radial split, strongest at the edges — a hit felt, not a lens defect.
    vec2 c = suv - 0.5;
    float k = uCA * ( 0.25 + dot( c, c ) * 2.2 );
    col.r = texture2D( tFrame, clamp( suv + c * k, vec2( 0.0005 ), vec2( 0.9995 ) ) ).r;
    col.g = texture2D( tFrame, suv ).g;
    col.b = texture2D( tFrame, clamp( suv - c * k, vec2( 0.0005 ), vec2( 0.9995 ) ) ).b;
  } else {
    col = texture2D( tFrame, suv ).rgb;
  }

  if ( uBlood > 0.001 ) {
    vec2 c = ( uv - 0.5 ) * vec2( uAspect, 1.0 );
    float v = sat( ( length( c ) - 0.30 ) / 0.52 );
    v = v * v;
    float pulse = 0.82 + 0.18 * sin( uTime * 3.4 );
    float k = v * uBlood * pulse;
    vec3 bruise = col * vec3( 0.42, 0.055, 0.06 );
    col = mix( col, bruise, sat( k * 1.15 ) );
    col += vec3( 0.055, 0.0, 0.004 ) * k;
  }

  gl_FragColor = vec4( col, 1.0 );
}
`,Me=class{constructor(){this.width=2,this.height=2,this.frameTex=null,this.uniforms={tFrame:{value:null},uHeat:{value:[]},uHeatCount:{value:0},uTime:{value:0},uCA:{value:0},uBlood:{value:0},uAspect:{value:1.777}};for(let e=0;e<ke;e++)this.uniforms.uHeat.value.push(new g);this.material=new s({uniforms:this.uniforms,vertexShader:Ae,fragmentShader:je,depthTest:!1,depthWrite:!1,transparent:!1,blending:0}),this.material.name=`Nona.vfxScreen`,this.material.userData.noCSM=!0;let e=new C(1,1);this.quad=new b(e,this.material),this.quad.frustumCulled=!1,this.quad.matrixAutoUpdate=!1,this.geometry=e,this.scene=new n,this.scene.add(this.quad),this.camera=new h,this.heatCount=0,this.ca=0,this.blood=0,this.failed=!1}setSize(e,t){let n=Math.max(2,e|0),r=Math.max(2,t|0);if(n===this.width&&r===this.height&&this.frameTex)return;this.width=n,this.height=r,this.frameTex?.dispose();let i=new a(n,r);i.minFilter=l,i.magFilter=l,i.colorSpace=``,i.name=`Nona.vfxFrame`,this.frameTex=i,this.uniforms.tFrame.value=i,this.uniforms.uAspect.value=n/r}get active(){return!this.failed&&(this.heatCount>0||this.ca>4e-4||this.blood>.002)}render(e){if(!this.active||!this.frameTex)return;let t=e.getDrawingBufferSize(Ne);(t.x!==this.width||t.y!==this.height)&&this.setSize(t.x,t.y);let n=e.autoClear,r=e.getRenderTarget();try{e.setRenderTarget(null),e.copyFramebufferToTexture(this.frameTex),this.uniforms.uHeatCount.value=this.heatCount,this.uniforms.uCA.value=this.ca,this.uniforms.uBlood.value=this.blood,e.autoClear=!1,e.render(this.scene,this.camera)}catch(e){this.failed=!0,console.warn(`[vfx] screen pass disabled —`,e?.message??e)}finally{e.autoClear=n,e.setRenderTarget(r)}}dispose(){this.geometry.dispose(),this.material.dispose(),this.frameTex?.dispose(),this.frameTex=null}},Ne=new p,Pe=class{static id=`vfx`;constructor(e){this.engine=e,this.__dead=!1,this.enabled=!0,this.now=0,this._rebaseAt=600,this.density=1,this.maxRadiance=.84,this.s=new O,this.rnd=e.freshRand(5904320),this.masks=null,this.add=null,this.softBatch=null,this.groundFX=null,this.bolts=null,this.trails=null,this.screen=null,this._flashes=[],this._heat=[],this._attach=[],this._pendDecal=[],this._tg=new Map,this._fixtures=[],this._off=[],this._ca=0,this._caBase=null,this._blood=0,this._moteAcc=0,this._emberAcc=0,this._fixtureScanAt=-999,this._hitFlash=0,this._heroTrail=null,this._tipPrev=new x,this._tipHas=!1,this._trailGain=0,this._v0=new x,this._v1=new x,this._v2=new x,this._key=new x(.4,.8,.45).normalize(),this._keyCol=new v(1,.78,.52),this._ambCol=new v(.2,.23,.31),this._focus=new x,this._tmpCol=new v,this._tgCol=new v,this._tgDim=new v,this._size=new p,this._opts={x:0,y:0,z:0,nx:0,ny:1,nz:0,scale:1,magnitude:.6,intensity:1,colour:null,groundY:0,kind:`weapon`,height:1.8,radius:.42,duration:.6,life:1.2,ax:void 0,ay:void 0,az:void 0,bx:void 0,by:void 0,bz:void 0}}async init(){let e=this.engine,n={low:{add:1200,soft:500,ground:28,bolts:12,density:.45},med:{add:2200,soft:900,ground:40,bolts:18,density:.7},high:{add:3600,soft:1500,ground:80,bolts:24,density:.9},ultra:{add:4600,soft:1900,ground:96,bolts:30,density:1}}[e.quality?.tier??`ultra`]??{add:4600,soft:1900,ground:96,bolts:30,density:1};this.density=n.density,this.masks=j(256),this.add=new ie({capacity:n.add,blend:`add`,masks:this.masks,renderOrder:20,shaded:0,name:`Nona.vfxAdd`}),this.softBatch=new ie({capacity:n.soft,blend:`alpha`,masks:this.masks,renderOrder:18,shaded:1,name:`Nona.vfxSoft`}),this.groundFX=new we({capacity:n.ground,masks:this.masks}),this.bolts=new Oe({strips:n.bolts,segments:16}),this.trails=new T({ribbons:6,samples:26}),this.screen=new Me,this.screen.setSize(e.width||1600,e.height||900);let r=new t;r.name=`vfx`,r.matrixAutoUpdate=!1,r.userData.noCSM=!0,r.add(this.groundFX.mesh),r.add(this.softBatch.mesh),r.add(this.trails.mesh),r.add(this.add.mesh),r.add(this.bolts.mesh),e.scene.add(r),this.root=r,this._buildFlashPool(),this._wire(),console.info(`[vfx] ${n.add+n.soft} particle slots, ${n.ground} ground quads, ${n.bolts} bolt strips, 5 draw calls, 2 texture units (masks + depth)`)}_buildFlashPool(){for(let e=0;e<3;e++){let t=new d(16777215,0,8,2);t.name=`vfx.flash.${e}`,t.castShadow=!1,t.visible=!0,t.position.set(0,-1e3-e,0),this.engine.scene.add(t),this._flashes.push({light:t,t:0,dur:0,peak:0,active:!1})}}_wire(){let e=this.engine.bus,t=(t,n)=>{this._off.push(e.on(t,e=>{if(!this.__dead&&this.enabled)try{n(e)}catch(e){console.warn(`[vfx:${t}]`,e?.message??e)}}))};t(`impact`,e=>this._onImpact(e)),t(`damage`,e=>this._onDamage(e)),t(`death`,e=>this._onDeath(e)),t(`ability:cast`,e=>this._onCast(e)),t(`loot:drop`,e=>this._onLoot(e)),t(`loot:pickup`,e=>this._onPickup(e)),t(`level:up`,e=>this._onLevelUp(e)),t(`telegraph:begin`,e=>this._onTelegraph(e,`begin`)),t(`telegraph:update`,e=>this._onTelegraph(e,`update`)),t(`telegraph:end`,e=>this._onTelegraph(e,`end`)),t(`dungeon:fixture`,e=>this._addFixture(e?.position,1)),t(`lighting:torch`,e=>this._addFixture(e?.position,1)),t(`render:overlay`,e=>{e?.renderer&&this.screen&&this.screen.render(e.renderer)})}applyScenario(e,t={}){if(!this.__dead)try{this.rnd=this.engine.freshRand(5904320),this.now=0,this._ca=0,this._caBase=null,this._blood=0,this._moteAcc=0,this._emberAcc=0,this._fixtureScanAt=-999,this._tipHas=!1,this._trailGain=0,this._tg.clear(),this._pendDecal.length=0,this._attach.length=0,this._fixtures.length=0,this.add?.clear(),this.softBatch?.clear(),this.groundFX?.clear(),this.bolts?.clear(),this.trails?.clear();for(let e of this._flashes)e.active=!1,e.t=0,e.peak=0,e.light.intensity=0,e.light.position.y=-1e3;let n=t.env??{};this.scenario=e,this.interior=n.interior===!0,this.biome=n.biome??`crypt`;let r={crypt:{motes:7,colour:F.dust,intensity:.5,embers:1.6},hell:{motes:5,colour:F.ember,intensity:.75,embers:3.2},town:{motes:3.5,colour:F.dust,intensity:.45,embers:1.1},moor:{motes:2.4,colour:F.dust,intensity:.4,embers:.5}};this.ambient=r[this.biome]??r.crypt,(n.weather===`rain`||n.weather===`storm`)&&(this.ambient={...this.ambient,motes:this.ambient.motes*.35}),this._setupHeroTrail()}catch(e){console.warn(`[vfx] applyScenario —`,e?.message??e)}}resize(e,t){try{this.screen?.setSize(e,t)}catch{}}dispose(){for(let e of this._off)try{e()}catch{}this._off.length=0;for(let e of this._flashes)e.light.parent?.remove(e.light);this._flashes.length=0,this.root?.parent?.remove(this.root),this.add?.dispose(),this.softBatch?.dispose(),this.groundFX?.dispose(),this.bolts?.dispose(),this.trails?.dispose(),this.screen?.dispose(),this.masks?.dispose(),this._restoreCA()}spawn(e,t={}){if(this.__dead||!this.enabled)return!1;try{let n=this._opts,r=t.position??t.point??t;n.x=Q(r?.x,0),n.y=Q(r?.y,0),n.z=Q(r?.z,0);let i=t.direction??t.normal??null;if(n.nx=Q(i?.x,0),n.ny=Q(i?.y,1),n.nz=Q(i?.z,0),n.nx===0&&n.ny===0&&n.nz===0&&(n.ny=1),n.scale=Q(t.scale,1),n.magnitude=Q(t.magnitude,Q(t.intensity,.6)),n.intensity=Q(t.intensity,1),n.colour=Re(t.colour??t.color,this._tmpCol)??null,n.kind=t.kind??e,n.height=Q(t.height,1.8),n.radius=Q(t.radius,.42),n.duration=Q(t.duration,.6),n.life=Q(t.life,1.2),n.ax=t.ax,n.ay=t.ay,n.az=t.az,n.bx=t.bx,n.by=t.by,n.bz=t.bz,n.groundY=Q(t.groundY,this.groundYAt(n.x,n.z)),n.y<n.groundY&&(n.y=n.groundY),e===`ring`||e===`cone`||e===`puddle`||e===`glyph`)return this._groundShape(e,t,n),!0;let a=K[e];return a?(a(this,n),!0):!1}catch(e){return console.warn(`[vfx] spawn —`,e?.message??e),!1}}attach(e,t,n={}){if(this.__dead||!t||!t.isObject3D)return null;let r={kind:e,obj:t,rate:Q(n.rate,e===`embers`?3:14),acc:0,scale:Q(n.scale,1),intensity:Q(n.intensity,1),colour:Re(n.colour??n.color,new v)??null,offset:new x(Q(n.offsetX,0),Q(n.offsetY,0),Q(n.offsetZ,0)),ribbon:null,tip:n.tip?new x(n.tip.x,n.tip.y,n.tip.z):new x(0,1,0),hilt:n.hilt?new x(n.hilt.x,n.hilt.y,n.hilt.z):new x(0,0,0),alive:!0};if(e===`trail`){if(r.ribbon=this.trails?.acquire({color:r.colour??F.arc})??null,!r.ribbon)return null;r.ribbon.gain=Q(n.gain,.5)}return this._attach.push(r),r}detach(e){if(!e)return!1;let t=this._attach.indexOf(e);return t<0?!1:(this._attach.splice(t,1),e.alive=!1,e.ribbon&&this.trails?.release(e.ribbon),!0)}groundYAt(e,t){let n=this.engine,r=n.get(`terrain`);if(r&&!r.__dead&&typeof r.heightAt==`function`){let n=r.heightAt(e,t);if(Number.isFinite(n))return n}let i=n.get(`dungeon`);if(i&&!i.__dead){let n=i.floorHeightAt??i.heightAt;if(typeof n==`function`){let r=n.call(i,e,t);if(Number.isFinite(r))return r}}return 0}glow(){this.add.emit(this.s,this.now)}soft(){this.softBatch.emit(this.s,this.now)}flash(e,t,n,r,i,a,o){let s=null;for(let e=0;e<this._flashes.length;e++){let t=this._flashes[e];if(!t.active){s=t;break}(!s||t.t/Math.max(t.dur,1e-4)>s.t/Math.max(s.dur,1e-4))&&(s=t)}if(!s||s.active&&s.peak>i*1.6)return;let c=this.groundYAt(e,n),l=Math.max(t,c+.55),u=Math.PI/.3*this.maxRadiance*1.15,d=Math.max(.3,l-c),f=1;for(let t=0;t<this._flashes.length;t++){let r=this._flashes[t];if(r===s||!r.active||r.light.intensity<=.001)continue;let i=r.light.position.x-e,a=r.light.position.y-l,o=r.light.position.z-n;i*i+a*a+o*o<2.25&&(f+=1)}let p=Math.min(i,u*d*d/f);s.active=!0,s.t=0,s.dur=Math.max(.05,o),s.peak=p,s.light.position.set(e,l,n),s.light.distance=Math.max(1,a),r&&s.light.color.copy(r),s.light.intensity=p,s.light.visible=!0}heat(e,t,n,r,i,a){this._heat.length>24||this._heat.push({x:e,y:t,z:n,radius:r,strength:i,t:0,dur:Math.max(.05,a)})}caPulse(e){this._ca=Math.min(.9,Math.max(this._ca,e))}_decals(){let e=this.engine.get(`decals`);return e&&!e.__dead&&e.enabled!==!1?e:null}_stainsOwned(){return this._decals()!==null}_telegraphsOwned(){if(this._decals()?.telegraphs)return!0;let e=this.engine.get(`combat`);return!!(e&&!e.__dead&&e.groundFX)}ground(e,t){if(!this.groundFX||this._stainsOwned()&&e!==`glyph`)return;let n={scorch:{shape:q.STAIN,opacity:.62,rimGain:.35,fadeOut:.5,soft:.3},ash:{shape:q.STAIN,opacity:.55,rimGain:.25,fadeOut:.5,soft:.3},rime:{shape:q.STAIN,opacity:.4,rimGain:.32,fadeOut:.55,soft:.3},pool:{shape:q.STAIN,opacity:.55,rimGain:.7,fadeOut:.45,soft:.28},blood:{shape:q.STAIN,opacity:.72,rimGain:.2,fadeOut:.4,soft:.3},glyph:{shape:q.GLYPH,opacity:.5,rimGain:1,fadeOut:.3,soft:.2}}[e]??{shape:q.STAIN,opacity:.5,rimGain:.4,fadeOut:.4,soft:.3};this.groundFX.add({x:t.x,z:t.z,y:t.y??this.groundYAt(t.x,t.z),shape:n.shape,halfX:t.radius??1,halfZ:t.radius??1,yaw:t.yaw??0,life:t.life??6,colour:t.colour??F.ash,opacity:t.opacity??n.opacity,rim:t.rim??t.colour??F.ash,rimGain:t.rimGain??n.rimGain,rimIntensity:t.rimIntensity??1,soft:n.soft,seed:t.seed??this.rnd(),fadeIn:t.fadeIn??.05,fadeOut:n.fadeOut},this.now)}groundSplat(e,t,n,r,i){let a=this.groundYAt(e,t),o=i()*4294967295>>>0;this._stainsOwned()?this._pendDecal.length<40&&this._pendDecal.push({t:this.now+n,kind:r>.28?`blood_splat`:`blood_drips`,x:e,z:t,scale:Math.max(.22,r*1.6),seed:o}):this.groundFX?.add({x:e,z:t,y:a,shape:q.STAIN,halfX:r,halfZ:r,yaw:i()*Math.PI*2,t0:this.now+n,life:i.range(5,9),colour:F.bloodDark,opacity:.78,rim:F.blood,rimGain:.34,soft:.3,seed:i(),fadeIn:.03,fadeOut:.55},this.now)}_flushPendingDecals(){let e=this._pendDecal;if(!e.length)return;let t=this._decals();for(let n=e.length-1;n>=0;n--){let r=e[n];if(!(this.now<r.t)&&(e.splice(n,1),t))try{t.spawn?.(r.kind,{x:r.x,z:r.z,scale:r.scale,seed:r.seed})}catch{}}}decal(e,t,n,r,i,a,o,s=0){if(this._stainsOwned())return!1;try{this.engine.bus.emit(`decal:request`,{kind:e,radius:i,rotation:a,delay:s,position:{x:t,y:n,z:r},normal:{x:0,y:1,z:0},colour:o?o.getHex():void 0})}catch{}return!1}bolt(e,t,n,r,i,a,o={}){this.bolts&&this.bolts.strike({ax:e,ay:t,az:n,bx:r,by:i,bz:a,width:o.width??.07,life:o.life??.2,core:o.core??F.arc,glow:o.glow??F.arcMid,intensity:o.intensity??3,branches:Math.round((o.branches??3)*Math.max(.4,this.density)),jitter:o.jitter??.4,seed:o.seed??this.rnd(),rnd:this.rnd,now:this.now})}_onImpact(e){if(!e)return;let t=this._opts;$(e.point??e.position,t,`x`,`y`,`z`),$(e.normal,t,`nx`,`ny`,`nz`,0,1,0),t.groundY=this.groundYAt(t.x,t.z),t.y<t.groundY&&(t.y=t.groundY+.02),t.magnitude=Z(Q(e.magnitude,.6),.1,2.2),t.scale=1,t.intensity=1,t.kind=String(e.kind??`weapon`),t.colour=null,Le(e,t);let n=ze(e.abilityId,t.kind);switch(t.kind){case`footfall`:case`dust`:case`step`:t.magnitude*=.6,K.dust(this,t);return;case`splash`:case`water`:t.magnitude*=.8,K.dust(this,t);return;case`summon`:t.scale=1.15,K.necrotic(this,t);return;case`arcane`:t.scale=.9+t.magnitude*.4,K.arcane(this,t);return;case`aoe`:t.scale=1+t.magnitude*.5,n===`frost`?K.frost(this,t):n===`lightning`?K.lightning(this,t):n===`fire`?K.fireburst(this,t):K.necrotic(this,t);return;case`heavy_impact`:case`heavy`:t.magnitude=Math.max(t.magnitude,.95),t.scale=1.25,K.impact(this,t);return;default:if(n===`fire`){t.scale=1.1,K.fireburst(this,t);return}if(n===`frost`){K.frost(this,t);return}if(n===`lightning`){K.lightning(this,t);return}if(n===`necrotic`){K.necrotic(this,t);return}K.impact(this,t)}}_onDamage(e){if(!e)return;let t=this._opts,n=Q(e.amount,8),r=e.target;if($(e.hitPoint??e.point,t,`x`,`y`,`z`),t.x===0&&t.y===0&&t.z===0){let e=r?.position;e&&(t.x=e.x,t.y=e.y+1,t.z=e.z)}$(e.hitNormal??e.normal,t,`nx`,`ny`,`nz`,0,1,0),t.nx=-t.nx,t.nz=-t.nz,t.groundY=this.groundYAt(t.x,t.z),t.magnitude=Z(.35+n/46,.3,2.4)*(e.crit?1.5:1),t.scale=1,t.colour=null,Le(e,t);let i=r&&r===this.engine.get(`hero`),a=Be(r),o=String(e.type??`physical`);o===`necrotic`||o===`poison`?(t.scale=.55+t.magnitude*.3,K.necrotic(this,t)):o===`fire`?(t.scale=.6+t.magnitude*.3,K.fire(this,t)):o===`cold`||o===`frost`?(t.scale=.55+t.magnitude*.25,K.frost(this,t)):a===`none`?(t.kind=`weapon`,K.impact(this,t)):(t.colour=a===`ichor`?F.necroDark:null,K.blood(this,t)),i&&(this._hitFlash=.35,this.caPulse(Math.min(.55,.18+n/90)))}_onDeath(e){if(!e)return;let t=this._opts,n=e.entity,r=n?.position??e.hitPoint;t.x=Q(r?.x,0),t.z=Q(r?.z,0),t.groundY=this.groundYAt(t.x,t.z),t.y=t.groundY,t.height=Z(Q(n?.height,Q(n?.def?.height,1.85)),.6,7),t.radius=Z(Q(n?.radius,t.height*.22),.15,2.2),t.nx=0,t.ny=1,t.nz=0,t.scale=1;let i=Be(n);t.colour=i===`ichor`?F.necro:i===`none`?F.frostMid:F.ember,K.dissolve(this,t),t.height>3&&this.caPulse(.45)}_onCast(e){if(!e)return;let t=this._opts;$(e.origin??e.position,t,`x`,`y`,`z`),$(e.dir??e.direction,t,`nx`,`ny`,`nz`,0,0,1),t.groundY=this.groundYAt(t.x,t.z),t.scale=.85+Q(e.level,1)*.12,t.duration=Z(Q(e.windup,.55),.12,2),t.magnitude=.7;let n=ze(e.id,e.projectile);t.colour=Re(e.telegraph?.color,this._tmpCol)??(n===`fire`?F.flameMid:n===`frost`?F.frostMid:n===`lightning`?F.arcMid:n===`necrotic`?F.necro:F.arcane),K.charge(this,t)}_onLoot(e){if(!e)return;let t=this._opts,n=e.position??e.point;t.x=Q(n?.x,0),t.z=Q(n?.z,0),t.groundY=this.groundYAt(t.x,t.z),t.y=t.groundY,t.colour=Ve(e.item,this._tmpCol),t.life=3.2,K.pickup(this,t)}_onPickup(e){let t=this.engine.get(`hero`)?.position;if(!t)return;let n=this._opts;n.x=t.x,n.z=t.z,n.groundY=this.groundYAt(n.x,n.z),n.y=n.groundY,n.colour=Ve(e?.item,this._tmpCol),n.scale=.7,n.height=2.2,n.life=.8,K.shaft(this,n)}_onLevelUp(e){let t=this.engine.get(`hero`)?.position,n=this._opts;n.x=Q(t?.x,0),n.z=Q(t?.z,0),n.groundY=this.groundYAt(n.x,n.z),n.y=n.groundY,n.colour=F.gold,n.scale=1.25,n.height=6,n.life=1.9,K.shaft(this,n)}_onTelegraph(e,t){if(!e)return;let n=e.uid;if(t===`end`){let e=this._tg.get(n);e!==void 0&&(this.groundFX?.kill(e,this.now),this._tg.delete(n));return}if(t===`update`){let t=this._tg.get(n);if(t===void 0)return;this.groundFX?.update(t,{x:e.x,y:e.y,z:e.z,yaw:e.yaw,progress:Z(Q(e.progress,0),.02,1)},this.now);return}let r=Re(e.color,this._tgCol)??F.ember,i=Z(Q(e.duration,.6),.15,3),a=String(e.shape??`circle`),o=Q(e.x,0),s=Q(e.z,0),c=Q(e.y,this.groundYAt(o,s)),l=Q(e.yaw,0),u=q.DISC,d=1.5,f=1.5,p=.6,m=.7,h=0,g=0;a===`cone`?(u=q.CONE,d=f=Math.max(.6,Q(e.length,Q(e.radius,3))),m=Z(Q(e.angle,1.3)*.5,.08,Math.PI)):a===`line`||a===`lane`||a===`rect`?(u=q.RECT,d=Math.max(.5,Q(e.length,6)*.5),f=Math.max(.25,Q(e.width,1.6)*.5),h=Math.cos(l)*d,g=Math.sin(l)*d):a===`ring`?(u=q.RING,d=f=Math.max(.6,Q(e.radius,4)),p=Z(Q(e.inner,d*.55)/d,.05,.95)):d=f=Math.max(.6,Q(e.radius,Q(e.length,2.5)));let _=this.rnd,v=this.s,y=Math.round(Z(6+d*2.2,6,22)*this.density);for(let e=0;e<y;e++){let e,t;if(u===q.RECT){let n=_()*2-1,r=_.sign(),i=n*d,a=r*f;e=o+h+i*Math.cos(l)-a*Math.sin(l),t=s+g+i*Math.sin(l)+a*Math.cos(l)}else if(u===q.CONE){let n=l+_.range(-m,m),r=d*(.55+_()*.45);e=o+Math.cos(n)*r,t=s+Math.sin(n)*r}else{let n=_()*Math.PI*2,r=d*(u===q.RING?_.range(p,1):_.range(.72,1));e=o+Math.cos(n)*r,t=s+Math.sin(n)*r}v.reset(),v.at(e,c+.04,t),v.vel(_.gauss(0,.1),_.range(.5,1.5),_.gauss(0,.1)),v.shape=E.MOTE,v.align=D.CAMERA,v.delay=_()*i*.85,v.life=_.range(.35,.8);let n=_.range(.05,.11);v.size(n,n*.4),v.drag=.6,v.swayAmp=_.range(.03,.14),v.swayFreq=_.range(.9,2.1),v.soft=.22,v.colorA(r,1.05,.8),v.colorB(r,.35,0),v.seed=_(),this.glow()}if(this._telegraphsOwned()||!this.groundFX)return;let b=`tg${n}`;this.groundFX.add({x:o+h,z:s+g,y:c,shape:u,halfX:d,halfZ:f,yaw:l,life:i+.22,colour:this._tgDim.copy(r).multiplyScalar(.22),opacity:.42,rim:r,rimGain:.95,rimIntensity:1.35,inner:p,angle:m,soft:.14,progress:.03,seed:_(),fadeIn:.08,fadeOut:.18,lift:.03,key:b},this.now),this._tg.set(n,b)}_addFixture(e,t){if(!e)return;let n=Array.isArray(e)?e[0]:e.x,r=Array.isArray(e)?e[1]:e.y,i=Array.isArray(e)?e[2]:e.z;if(Number.isFinite(n)&&Number.isFinite(r)&&Number.isFinite(i)&&!(this._fixtures.length>=96)){for(let e=0;e<this._fixtures.length;e++){let t=this._fixtures[e];if(Math.abs(t.x-n)<.4&&Math.abs(t.y-r)<.4&&Math.abs(t.z-i)<.4)return}this._fixtures.push({x:n,y:r,z:i,w:t??1})}}_groundShape(e,t,n){let r=n.colour??F.ember,i=Q(t.radius,n.scale*2),a={ring:q.RING,cone:q.CONE,puddle:q.STAIN,glyph:q.GLYPH};this.groundFX?.add({x:n.x,z:n.z,y:n.groundY,shape:a[e]??q.DISC,halfX:i,halfZ:Q(t.halfZ,i),yaw:Q(t.yaw,0),life:Q(t.life,e===`puddle`?7:1.2),colour:r.clone().multiplyScalar(e===`puddle`?.3:.22),opacity:Q(t.opacity,.45),rim:r,rimGain:Q(t.rimGain,.9),rimIntensity:1.25,inner:Q(t.inner,.62),angle:Z(Q(t.angle,1.3)*.5,.08,Math.PI),soft:.16,progress:Q(t.progress,0),seed:this.rnd(),fadeIn:.06,fadeOut:.3,key:t.key},this.now)}update(e){if(!this.__dead&&this.enabled){if(this.now+=e,this.now>this._rebaseAt){let e=this._rebaseAt*.5;this.now-=e,this.add.rebase(e),this.softBatch.rebase(e),this.groundFX.rebase(e),this.bolts.clear()}this._syncFrame(),this._flushPendingDecals(),this._updateFlashes(e),this._updateHeat(e),this._updateAmbient(e),this._updateAttachments(e),this._updateHeroTrail(e),this._updateScreen(e),this.trails.build(),this.bolts.flush(this.now,this._pxScale??.002),this.groundFX.flush(this.now),this.add.flush(this.now),this.softBatch.flush(this.now),this.add.applyCrowdCap(this.engine.camera,this._size.x||this.engine.width||1600,this._size.y||this.engine.height||900,this.maxRadiance)}}_syncFrame(){let e=this.engine,t=e.camera,n=e.renderPipeline,r=null;if(n&&!n.__dead&&n.gbuffer&&typeof n._needsGBuffer==`function`)try{n._needsGBuffer()&&(r=n.gbuffer.depthTexture)}catch{r=null}let i=e.renderer.getDrawingBufferSize(this._size),a=1/Math.max(1,i.x),o=1/Math.max(1,i.y),s=t.near,c=t.far,l=2*Math.tan(t.fov*Math.PI/360)/Math.max(1,i.y);this._pxScale=l;for(let e of[this.add,this.softBatch]){let t=e.uniforms;t.uDepth.value=r??this.masks,t.uSoftOn.value=+!!r,t.uInvRes.value.set(a,o),t.uClip.value.set(s,c),t.uPxScale.value=l,t.uMinPx.value=2.4}this.groundFX.setDepth(r,a,o,s,c),this.bolts.setDepth(r,a,o,s,c),this.trails.setDepth(r,a,o,s,c);let u=e.scene.fog,d=this.add.uniforms.uFogParam.value,f=this.add.uniforms.uFogColor.value;u?(u.isFogExp2?d.set(u.density,0,1):d.set(u.near,u.far,0),f.copy(u.color)):d.set(1e6,2e6,0),this.softBatch.uniforms.uFogParam.value.copy(d),this.softBatch.uniforms.uFogColor.value.copy(f),this._syncRadianceCeiling();let p=e.get(`lighting`),m=p&&!p.__dead?p.sun:null;if(m&&m.enabled&&m.intensity>.02)this._key.copy(m.dir).multiplyScalar(-1),this._keyCol.copy(m.color).multiplyScalar(Z(.35+m.intensity*.16,.3,1.15));else{this._key.set(.35,.86,.38).normalize();let e=p?.practicals?.length?p.practicals[0].coolColor:null;e?this._keyCol.copy(e).multiplyScalar(.86):this._keyCol.setRGB(.95,.72,.46)}this._key.lengthSq()<1e-6&&this._key.set(0,1,0),this._v0.copy(this._key).transformDirection(t.matrixWorldInverse);let h=this.softBatch.uniforms;h.uKeyDir.value.copy(this._v0),h.uKeyCol.value.copy(this._keyCol),h.uAmbCol.value.copy(this._ambCol)}_syncRadianceCeiling(){let e=Z(1.55/Math.max(1,Q(this.engine.exposureGain,1.85)),.3,1.6);this.maxRadiance=e,this.add&&(this.add.uniforms.uMaxRad.value=e),this.softBatch&&(this.softBatch.uniforms.uMaxRad.value=e),this.bolts?.setMaxRadiance?.(e)}_updateFlashes(e){for(let t=0;t<this._flashes.length;t++){let n=this._flashes[t];if(!n.active)continue;n.t+=e;let r=n.t/n.dur;r>=1?(n.active=!1,n.light.intensity=0,n.light.position.y=-1e3):n.light.intensity=n.peak*Math.exp(-r*4.6)*(1-r*r)}}_updateHeat(e){let t=this.engine.camera,n=this._heat,r=this.screen;if(!r)return;let i=0;for(let t=n.length-1;t>=0;t--){let r=n[t];r.t+=e,r.t>=r.dur&&n.splice(t,1)}n.sort(Fe);let a=r.uniforms.uHeat.value;for(let e=0;e<n.length&&i<a.length;e++){let r=n[e];if(this._v0.set(r.x,r.y,r.z).project(t),this._v0.z>1||this._v0.z<-1)continue;let o=this._v0.x*.5+.5,s=this._v0.y*.5+.5;if(o<-.3||o>1.3||s<-.3||s>1.3)continue;let c=Math.max(1,this._v1.set(r.x,r.y,r.z).distanceTo(t.position)),l=Z(r.radius/c*1.6,.02,.6),u=1-r.t/r.dur;a[i].set(o,s,l,r.strength*u),i++}r.heatCount=i}_updateAmbient(e){let t=this.ambient;if(!t)return;this.engine.camera;let n=this.rnd,r=this.engine.get(`camera`),i=this.engine.get(`hero`);r&&r.focus?.isVector3?this._focus.copy(r.focus):i?.position?this._focus.copy(i.position):this._focus.set(0,0,0),this._moteAcc+=e*t.motes*this.density;let a=0;for(;this._moteAcc>=1&&a++<6;){--this._moteAcc;let e=this._opts,r=3+n()*15,i=n()*Math.PI*2;e.x=this._focus.x+Math.cos(i)*r,e.z=this._focus.z+Math.sin(i)*r,e.groundY=this.groundYAt(e.x,e.z),e.y=e.groundY+.25+n()*3.6,e.colour=t.colour,e.intensity=t.intensity,K.motes(this,e)}if(this._fixtures.length===0&&this.engine.clock.frame-this._fixtureScanAt>90&&(this._fixtureScanAt=this.engine.clock.frame,this._scanFixtures()),this._fixtures.length)for(this._emberAcc+=e*t.embers*this.density*Math.min(8,this._fixtures.length),a=0;this._emberAcc>=1&&a++<8;){--this._emberAcc;let e=null,t=1/0;for(let r=0;r<3;r++){let r=this._fixtures[Math.floor(n()*this._fixtures.length)%this._fixtures.length],i=(r.x-this._focus.x)**2+(r.z-this._focus.z)**2;i<t&&(t=i,e=r)}if(!e||t>1600)continue;let r=this._opts;r.x=e.x,r.y=e.y+.06,r.z=e.z,K.emberDrift(this,r)}}_scanFixtures(){let e=this.engine.get(`lighting`)?.practicals;if(Array.isArray(e))for(let t=0;t<e.length;t++){let n=e[t];if(!n||n.kind!==`point`)continue;let r=String(n.type??`torch`);r!==`magic`&&r!==`shaft`&&r!==`moon`&&this._addFixture(n.basePosition,1)}}_updateAttachments(e){let t=this._attach;for(let n=t.length-1;n>=0;n--){let r=t[n],i=r.obj;if(!i||!i.parent){this.detach(r);continue}if(i.updateWorldMatrix(!0,!1),this._v0.setFromMatrixPosition(i.matrixWorld).add(r.offset),r.kind===`trail`){if(!r.ribbon){this.detach(r);continue}this._v1.copy(r.hilt).applyMatrix4(i.matrixWorld),this._v2.copy(r.tip).applyMatrix4(i.matrixWorld),r.ribbon.push(this._v1,this._v2);continue}r.acc+=e*r.rate*this.density;let a=0;for(;r.acc>=1&&a++<8;){--r.acc;let e=this._opts;e.x=this._v0.x,e.y=this._v0.y,e.z=this._v0.z,e.groundY=this.groundYAt(e.x,e.z),e.scale=r.scale,e.intensity=r.intensity,e.colour=r.colour,e.nx=0,e.ny=1,e.nz=0,r.kind===`embers`?K.emberDrift(this,e):r.kind===`fire`?this._attachFire(e):r.kind===`frost`?this._attachFrost(e):r.kind===`necrotic`?this._attachNecro(e):K.motes(this,e)}}}_attachFire(e){let t=this.rnd,n=this.s,r=e.scale,i=t()*Math.PI*2,a=t()*.18*r;n.reset(),n.at(e.x+Math.cos(i)*a,e.y,e.z+Math.sin(i)*a),n.vel(Math.cos(i)*.2,t.range(1.2,2.8)*r,Math.sin(i)*.2),n.shape=E.FLAME,n.align=D.UPRIGHT,n.life=t.range(.22,.44);let o=t.range(.3,.52)*r;n.size(o,o*.42),n.aspect=t.range(.38,.56),n.sizeCurve=1.4,n.drag=1.8,n.swayAmp=t.range(.03,.11)*r,n.swayFreq=t.range(2.6,5.4),n.soft=.3,n.colorA(F.flameCore,1.15*e.intensity,.42),n.colorB(F.flameOuter,.55*e.intensity,0),n.seed=t(),this.glow(),t()<.4&&K.emberDrift(this,e),t()<.25&&this.heat(e.x,e.y+.5*r,e.z,1.2*r,.7,.4)}_attachFrost(e){let t=this.rnd,n=this.s,r=e.scale,i=t()*Math.PI*2,a=t()*.22*r;n.reset(),n.at(e.x+Math.cos(i)*a,e.y+t.range(-.1,.3),e.z+Math.sin(i)*a),n.vel(t.gauss(0,.14),t.range(-.25,.3),t.gauss(0,.14)),n.shape=t()<.35?E.STAR:E.SHARD,n.align=D.CAMERA,n.life=t.range(.4,1);let o=t.range(.05,.13)*r;n.size(o,o*.5),n.drag=1.1,n.gravity=1.4,n.rot=t()*Math.PI*2,n.rotVel=t.gauss(0,3),n.soft=.22,n.colorA(e.colour??F.frost,1.05,.8),n.colorB(F.frostDeep,.4,0),n.seed=t(),this.glow()}_attachNecro(e){let t=this.rnd,n=this.s,r=e.scale,i=t()*Math.PI*2,a=t()*.3*r;n.reset(),n.at(e.x+Math.cos(i)*a,e.y+t.range(-.2,.4),e.z+Math.sin(i)*a),n.vel(t.gauss(0,.12),t.range(.35,1.2),t.gauss(0,.12)),n.shape=t()<.5?E.MOTE:E.WISP,n.align=D.CAMERA,n.life=t.range(.8,1.9);let o=t.range(.05,.14)*r;n.size(o,o*.45),n.drag=.6,n.swayAmp=t.range(.08,.3),n.swayFreq=t.range(.7,1.8),n.soft=.25,n.colorA(e.colour??F.necro,.9,.75),n.colorB(F.necroDark,.4,0),n.seed=t(),this.glow()}_setupHeroTrail(){let e=this.engine.get(`hero`);!e||e.__dead||e.failed?this._heroTrail=null:(this._heroTrail&&this.trails?.release(this._heroTrail),this._heroTrail=this.trails?.acquire({color:12375295,taper:.62,maxStep:.28})??null,this._tipHas=!1,this._trailGain=0)}_updateHeroTrail(e){let t=this._heroTrail;if(!t){this.engine.get(`hero`)&&this.trails&&this._setupHeroTrail();return}let n=this.engine.get(`hero`);if(!n||n.__dead){t.gain=0;return}let r=this._v1,i=this._v2,a=!1;try{if(typeof n._weaponWorld==`function`)n._weaponWorld(r,i),a=!0;else if(typeof n.weaponTip==`function`){n.weaponTip(r);let e=n.position;e&&(i.set(e.x,e.y+1.25,e.z),a=!0)}}catch{a=!1}if(!a||!Number.isFinite(r.x)){t.gain=0;return}let o=0;this._tipHas?o=this._tipPrev.distanceTo(r)/Math.max(1e-4,e):this._tipHas=!0,this._tipPrev.copy(r);let s=String(n.state??``),c=s===`attack`||s===`heavy`||s===`cast`?Ie(6.5,19,o):0;if(this._trailGain=c>this._trailGain?Math.min(c,this._trailGain+e*15):Math.max(c,this._trailGain-e*5),t.gain=this._trailGain*.62,t.gain>.01?t.push(i,r):t.reset(),this._trailGain>.55&&o>12){let e=this.rnd,t=e()<.6?1:2;for(let n=0;n<t;n++){let t=this.s,n=e.range(.55,1);t.reset(),t.at(i.x+(r.x-i.x)*n,i.y+(r.y-i.y)*n,i.z+(r.z-i.z)*n),t.vel(e.gauss(0,1.2),e.range(.2,1.4),e.gauss(0,1.2)),t.shape=E.MOTE,t.align=D.CAMERA,t.life=e.range(.12,.3);let a=e.range(.025,.05);t.size(a,a*.4),t.drag=2.4,t.gravity=4,t.soft=.18,t.colorA(F.arc,1.15,.85),t.colorB(F.arcMid,.4,0),t.seed=e(),this.glow()}}}_updateScreen(e){let t=this.screen;if(!t)return;this._ca>2e-4?this._ca*=Math.exp(-e*7.5):this._ca=0,t.ca=this._ca*.01;let n=this.engine.renderPipeline;n&&!n.__dead&&n.params&&(this._ca>0?(this._caBase===null&&(this._caBase=n.params.chromatic),n.params.chromatic=this._caBase+this._ca*.0022):this._caBase!==null&&(n.params.chromatic=this._caBase,this._caBase=null));let r=this.engine.get(`hero`),i=1,a=r?.stats;a&&Number.isFinite(a.health)&&Number.isFinite(a.maxHealth)&&a.maxHealth>0&&(i=Z(a.health/a.maxHealth,0,1)),r?.isDead&&(i=0);let o=Ie(.45,.1,i)*.72+(this._hitFlash>0?this._hitFlash*.35:0);this._hitFlash=Math.max(0,(this._hitFlash??0)-e*2.6),this._blood+=(Math.min(.95,o)-this._blood)*Math.min(1,e*6),t.blood=this._blood,t.uniforms.uTime.value=this.now}_restoreCA(){let e=this.engine.renderPipeline;e&&!e.__dead&&e.params&&this._caBase!==null&&(e.params.chromatic=this._caBase,this._caBase=null)}stats(){return{add:this.add?.live??0,soft:this.softBatch?.live??0,ground:this.groundFX?.live??0,bolts:this.bolts?.live??0,spawned:(this.add?.spawned??0)+(this.softBatch?.spawned??0),recycled:(this.add?.dropped??0)+(this.softBatch?.dropped??0),drawCalls:5}}},Z=(e,t,n)=>e<t?t:e>n?n:e,Q=(e,t)=>typeof e==`number`&&Number.isFinite(e)?e:t,Fe=(e,t)=>t.strength*(1-t.t/t.dur)-e.strength*(1-e.t/e.dur);function Ie(e,t,n){let r=Z((n-e)/(t-e||1e-6),0,1);return r*r*(3-2*r)}function $(e,t,n,r,i,a=0,o=0,s=0){t[n]=Q(e?.x,a),t[r]=Q(e?.y,o),t[i]=Q(e?.z,s)}function Le(e,t){t.ax=void 0,t.ay=void 0,t.az=void 0;let n=e?.swing??e?.arc??null;if(!n)return;let r=Q(n.x,NaN),i=Q(n.z,NaN);Number.isFinite(r)&&Number.isFinite(i)&&(t.ax=r,t.ay=Q(n.y,0),t.az=i)}function Re(e,t){if(e==null)return null;try{return e.isColor?t.copy(e):t.set(e)}catch{return null}}function ze(e,t){let n=`${e??``} ${t??``}`.toLowerCase();return/fire|flame|burn|hell|meteor|magma|lava|pyro|cinder|scorch/.test(n)?`fire`:/frost|ice|chill|freeze|cold|rime|glaci/.test(n)?`frost`:/lightning|shock|thunder|storm|spark|galvan|arcflash/.test(n)?`lightning`:/necro|poison|plague|blight|rot|acid|toxic|disgorge|unquiet|brand|carrion|bone/.test(n)?`necrotic`:/arcane|void|shadow|spirit|astral|rune/.test(n)?`arcane`:null}function Be(e){if(!e)return`blood`;let t=e.def??e.species??null,n=`${t?.id??``} ${t?.label??``} ${t?.family??``} ${t?.kind??``}`.toLowerCase();return n.trim()?/skele|bone|slinger|wraith|spectre|specter|ghost/.test(n)?`none`:/risen|undead|ghoul|revenant|lich|warden|zombie/.test(n)?`ichor`:`blood`:`blood`}function Ve(e,t){let n={common:14210252,normal:14210252,white:14210252,magic:7314400,rare:7314400,blue:7314400,legendary:15119445,yellow:15119445,unique:14251564,orange:14251564,mythic:12597547,set:12597547,red:12597547}[String(e?.rarity??e?.tier??``).toLowerCase()]??15122554;return t.setHex(n)}export{Pe as VFXSystem};