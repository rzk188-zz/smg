import{$ as e,B as t,Ct as n,Kn as r,On as i,P as a,Pt as o,Q as s,S as c,St as l,Un as u,V as d,Wn as f,er as p,f as m,ft as h,ir as g,nr as _,o as v,ot as y,p as b,pt as x,s as S,st as C,tr as w,vn as T}from"./three.core-C--5OK1a.js";import{i as E}from"./index-lx3R796n.js";var D=90210,O=8,k=26,A=6,j=6,M=new w,N=new w,P=new w,F=new y,I=new n,L=new _,R=new _;function z(e,t,n){let r=[],i=0,a=!1,o=function(e,n){if(!a){a=!0;try{t.call(this,e,n);for(let t=0;t<r.length;t++)try{r[t].call(this,e,n)}catch(e){console.warn(`[water] chained onBeforeCompile failed —`,e?.message??e)}}finally{a=!1}}};Object.defineProperty(e,"onBeforeCompile",{configurable:!0,get(){return o},set(t){t!==o&&typeof t==`function`&&r.indexOf(t)===-1&&(r.push(t),i++,e.needsUpdate=!0)}}),e.customProgramCacheKey=function(){return`nona-${n}-${i}-${r.length}`}}var B=`
vec2 lqSlope( sampler2D tex, vec2 uv ) {
  return texture2D( tex, uv ).xy * 2.0 - 1.0;
}
void lqRipples( vec2 p, float t, inout vec2 slope ) {
  for ( int i = 0; i < ${O}; i++ ) {
    vec4 R = uLqRipple[ i ];
    if ( R.w <= 0.0001 ) continue;
    float age = t - R.z;
    if ( age < 0.0 || age > 3.4 ) continue;
    vec2 d = p - R.xy;
    float r = length( d ) + 1e-4;
    if ( r > 5.2 ) continue;
    float front = age * 1.65;
    float x = r - front;
    float k = 13.0;
    float env = exp( -x * x * 3.2 ) * exp( -age * 0.78 ) * ( 1.0 - smoothstep( 0.4, 5.0, r ) );
    slope += ( d / r ) * ( R.w * 0.055 * k * env * cos( x * k ) );
  }
}
`,V=`
attribute float aDepth;
uniform float uLqTime;
uniform vec4 uLqWaveDir[ 4 ];
uniform vec4 uLqWaveSpd;
varying vec3 vLqPos;
varying float vLqDepth;
varying vec2 vLqGrad;
`,H=`
#include <begin_vertex>
{
  vec2 wp = transformed.xz;
  float df = smoothstep( 0.0, 0.55, aDepth );
  float h = 0.0;
  vec2 g = vec2( 0.0 );
  for ( int i = 0; i < 4; i++ ) {
    vec2 dir = uLqWaveDir[ i ].xy;
    float k = uLqWaveDir[ i ].z;
    float a = uLqWaveDir[ i ].w;
    float ph = dot( dir, wp ) * k + uLqTime * uLqWaveSpd[ i ];
    h += a * sin( ph );
    g += dir * ( a * k * cos( ph ) );
  }
  transformed.y += h * df;
  vLqGrad = g * df;
  vLqDepth = aDepth;
  vLqPos = transformed;
}
`,U=`
uniform sampler2D tLqWave;
uniform sampler2D tLqDetail;
uniform sampler2D tLqRefl;
uniform mat4 uLqReflMtx;
uniform vec4 uLqNrmScale;
uniform vec4 uLqNrmVel;
uniform vec4 uLqNrmAmp;
uniform vec4 uLqAbs;
uniform vec4 uLqFoam;
uniform vec4 uLqTint;
uniform vec3 uLqShallow;
uniform vec3 uLqDeep;
uniform vec3 uLqSky;
uniform float uLqTime;
uniform vec4 uLqRipple[ ${O} ];
varying vec3 vLqPos;
varying float vLqDepth;
varying vec2 vLqGrad;

vec3 gLqN;
vec3 gLqBody;
float gLqAlpha;
float gLqRough;
float gLqFoam;
float gLqWet;

${B}

void lqSurface() {
  vec2 p = vLqPos.xz;
  float d = vLqDepth;
  float dist = length( cameraPosition - vLqPos );

  // Detail LOD: high-frequency slope is the main source of specular crawl at
  // range, so the fine layers fade out well before the pixel footprint eats them.
  float f2 = 1.0 - smoothstep( 24.0, 58.0, dist );
  float f3 = 1.0 - smoothstep( 8.0, 26.0, dist );

  vec2 sl = vLqGrad;
  sl += lqSlope( tLqWave, p * uLqNrmScale.x + uLqNrmVel.xy * uLqTime ) * uLqNrmAmp.x;
  sl += lqSlope( tLqWave, p * uLqNrmScale.y - uLqNrmVel.zw * uLqTime ) * ( uLqNrmAmp.y * f2 );
  sl += lqSlope( tLqWave, p.yx * uLqNrmScale.z + vec2( -uLqNrmVel.y, uLqNrmVel.x ) * uLqTime * 1.9 ) * ( uLqNrmAmp.z * f3 );

  vec4 det = texture2D( tLqDetail, p * uLqFoam.y );
  vec4 det2 = texture2D( tLqDetail, p * uLqFoam.y * 3.7 + vec2( 0.31, 0.62 ) );

  // rain stipple — dense fine chop plus expanding micro-rings
  if ( uLqNrmScale.w > 0.001 ) {
    float rt = fract( uLqTime * 1.7 + det2.a );
    float ring = exp( -pow( ( det2.b - rt ) * 7.0, 2.0 ) );
    sl += ( vec2( det2.r, det2.g ) - 0.5 ) * ( uLqNrmScale.w * ( 0.55 + 1.35 * ring ) ) * f3;
  }

  lqRipples( p, uLqTime, sl );

  float shoreFade = smoothstep( -0.02, 0.30, d );
  sl *= 0.20 + 0.80 * shoreFade;
  gLqN = normalize( vec3( -sl.x, 1.0, -sl.y ) );

  // ---- shoreline: noise-broken waterline, then a wet-stone band beyond it ----
  float edgeN = ( det.r - 0.5 ) * uLqFoam.w + ( det2.g - 0.5 ) * uLqFoam.w * 0.45;
  float band = uLqFoam.z;
  if ( d < -band + edgeN * band * 1.6 ) discard;

  float dd = max( d, 0.0 );
  gLqWet = 1.0 - smoothstep( 0.0, 0.045, dd );

  // ---- depth absorption: shallow reads as a tint, deep goes near-black ----
  float ext = 1.0 - exp( -dd * uLqAbs.x );
  gLqBody = mix( uLqShallow, uLqDeep, ext );
  float alpha = 1.0 - exp( -dd * uLqAbs.y );

  // ---- foam: shoreline wash + wave-crest whitecaps ----
  float shoreT = 1.0 - smoothstep( 0.0, uLqFoam.x, dd );
  float wash = 0.5 + 0.5 * sin( uLqTime * 0.62 + det.r * 7.4 + p.x * 0.11 - p.y * 0.07 );
  float fn = det.g * 0.7 + ( 1.0 - det.b ) * 0.5 + det2.g * 0.35;
  /* fn spans roughly 0.0-1.55 and the wash term 0.72-1.27, so the product sits
     above 1.04 nearly everywhere the shore band reaches — the old thresholds
     saturated foam to 1.0 around the ENTIRE waterline and drew a hard white
     outline round every pool. Pushing the knee up into the top of the noise
     range makes the wash patchy, which is what surf scum actually looks like. */
  float foam = smoothstep( 0.98, 1.46, shoreT * ( 0.42 + 0.86 * fn ) * ( 0.72 + 0.55 * wash ) );
  // Whitecaps need a real fetch. 0.55 caught ordinary ripple slope on a
  // sheltered tarn and speckled the whole body with white.
  float crest = smoothstep( 0.90, 1.75, length( sl ) ) * smoothstep( 0.35, 1.1, dd ) * det2.g;
  /* Was written as an expression whose && was actually a multiply feeding a
     comparison — it happened to evaluate correctly but read as a bug. Explicit. */
  foam = uLqFoam.x > 0.0 ? clamp( max( foam, crest * 0.42 ), 0.0, 1.0 ) : 0.0;
  gLqFoam = foam;

  // wet stone: darken and gloss the ground just above the waterline
  gLqBody = mix( gLqBody, uLqShallow * 0.34, gLqWet );
  alpha = mix( alpha, uLqTint.w, gLqWet * 0.9 );
  gLqBody = mix( gLqBody, uLqTint.xyz, foam );
  gLqAlpha = clamp( max( alpha, foam * 0.94 ), 0.0, 1.0 );

  /* A 0.030 floor is a mirror, and a mirror under four CSM cascade lights sharing
     one direction returns four stacked sun lobes: the glitter field blew to pure
     white across half the tarn. 0.038 keeps the lobe TIGHT — which is what makes
     the surviving glints small, hot and legible as sun on water rather than a
     milky sheet — while the range term spreads it enough to stop specular crawl
     at the far shore. */
  float rough = mix( 0.038, 0.150, smoothstep( 6.0, 62.0, dist ) );
  rough = mix( rough, 0.74, foam );
  // Wet stone above the waterline is DAMP, not varnished: at 0.115 the band round
  // every pool caught a full sky reflection and outlined it in white.
  rough = mix( rough, 0.34, gLqWet * 0.75 );
  gLqRough = rough;
}
`,W=`
{
  vec3 V = normalize( cameraPosition - vLqPos );
  vec3 refl = uLqSky;
  #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
    vec3 rdir = reflect( -V, gLqN );
    rdir.y = max( rdir.y, 0.012 );
    refl = textureCubeUV( envMap, rdir, 0.055 ).rgb * envMapIntensity;
  #endif
  if ( uLqTint.w > 0.001 ) {
    vec4 rc = uLqReflMtx * vec4( vLqPos, 1.0 );
    if ( rc.w > 0.001 ) {
      vec2 ruv = rc.xy / rc.w;
      ruv += gLqN.xz * uLqNrmAmp.w;
      vec2 cl = clamp( ruv, vec2( 0.002 ), vec2( 0.998 ) );
      float inside = 1.0 - smoothstep( 0.0, 0.035, length( ruv - cl ) );
      vec3 planar = texture2D( tLqRefl, cl ).rgb;
      refl = mix( refl, planar, clamp( uLqReflAmt * inside, 0.0, 1.0 ) );
    }
  }
  float F = 0.02 + 0.98 * pow( clamp( 1.0 - dot( V, gLqN ), 0.0, 1.0 ), 5.0 );
  F = clamp( F * uLqAbs.z + uLqAbs.w, 0.0, 1.0 ) * ( 1.0 - gLqFoam * 0.85 );
  outgoingLight = mix( totalDiffuse, refl, F ) + totalSpecular + totalEmissiveRadiance;
  gl_FragColor = vec4( outgoingLight, clamp( max( diffuseColor.a, F * 0.92 ), 0.0, 1.0 ) );
}
`,G=`
attribute vec4 aPool;
attribute float aSeed;
varying vec3 vBlPos;
varying vec4 vBlPool;
varying float vBlSeed;
`,K=`
#include <begin_vertex>
{
  float rr = clamp( length( transformed.xz - aPool.xy ) / max( aPool.z, 0.05 ), 0.0, 1.0 );
  transformed.y += ( 1.0 - rr * rr ) * 0.008;
  vBlPos = transformed;
  vBlPool = aPool;
  vBlSeed = aSeed;
}
`,q=`
uniform sampler2D tLqDetail;
uniform float uBlTime;
uniform vec4 uBlParams;
varying vec3 vBlPos;
varying vec4 vBlPool;
varying float vBlSeed;

vec3 gBlN;
vec3 gBlCol;
float gBlAlpha;
float gBlRough;
float gBlDry;

void blSurface() {
  vec2 l = vBlPos.xz - vBlPool.xy;
  float rl = length( l );
  float r = rl / max( vBlPool.z, 0.05 );
  vec2 dir = rl > 1e-4 ? l / rl : vec2( 0.0, 1.0 );

  float age = max( uBlTime - vBlPool.w, 0.0 );
  float grow = 1.0 - exp( -age * uBlParams.x );
  gBlDry = smoothstep( uBlParams.y, uBlParams.z, age );

  vec2 uv = vBlPos.xz * 0.42 + vec2( vBlSeed, vBlSeed * 1.7 );
  vec4 d1 = texture2D( tLqDetail, uv );
  vec4 d2 = texture2D( tLqDetail, uv * 4.3 + 0.37 );

  // boundary: surface tension pushes a lobed, noisy edge — never a circle
  float bn = ( d1.r - 0.5 ) * 0.86 + ( d1.g - 0.5 ) * 0.34 + ( d2.r - 0.5 ) * 0.16;
  float edge = mix( 0.26, 1.0, grow ) * ( 1.0 + bn * 0.34 );
  float a = 1.0 - smoothstep( edge - 0.17, edge, r );
  if ( a < 0.015 ) discard;

  float rim = smoothstep( edge - 0.38, edge - 0.02, r );

  // coagulated rim rises; the pool interior is a nearly flat film
  vec2 sl = dir * ( rim * rim * 0.85 * ( 1.0 - gBlDry * 0.4 ) );
  sl += ( vec2( d2.r, d2.g ) - 0.5 ) * ( 0.10 + 0.26 * gBlDry );
  sl += ( vec2( d1.b, d1.a ) - 0.5 ) * 0.05;
  gBlN = normalize( vec3( -sl.x, 1.0, -sl.y ) );

  vec3 wetCol = vec3( 0.0490, 0.00520, 0.00430 );
  vec3 rimCol = vec3( 0.0255, 0.00700, 0.00560 );
  vec3 dryCol = vec3( 0.0175, 0.00700, 0.00560 );
  vec3 col = mix( wetCol, rimCol, rim * 0.82 );
  col = mix( col, dryCol, gBlDry );
  col *= 0.82 + 0.36 * d1.g;
  gBlCol = col;

  float rough = mix( 0.048, 0.60, gBlDry );
  rough = mix( rough, min( 1.0, rough + 0.26 ), rim * 0.75 );
  rough = mix( rough, min( 1.0, rough + 0.18 ), d2.b * 0.5 * gBlDry );
  gBlRough = rough;
  gBlAlpha = a * mix( 0.985, 0.86, gBlDry );
}
`,J=`
{
  outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
  gl_FragColor = vec4( outgoingLight, diffuseColor.a );
}
`,Y=`
attribute float aDepth;
uniform float uLvTime;
varying vec3 vLvPos;
varying float vLvDepth;
`,X=`
#include <begin_vertex>
{
  vec2 wp = transformed.xz;
  float df = smoothstep( 0.0, 0.7, aDepth );
  // very slow, very long swell — molten rock is viscous
  float h = sin( wp.x * 0.16 + uLvTime * 0.13 ) * 0.055
          + sin( wp.y * 0.21 - uLvTime * 0.097 ) * 0.042
          + sin( ( wp.x + wp.y ) * 0.09 + uLvTime * 0.061 ) * 0.075;
  transformed.y += h * df;
  vLvPos = transformed;
  vLvDepth = aDepth;
}
`,Z=`
uniform sampler2D tLvCrust;
uniform sampler2D tLvNormal;
uniform sampler2D tLvORM;
uniform sampler2D tLvEmis;
uniform sampler2D tLqDetail;
uniform float uLvTime;
uniform vec4 uLvFlow;
uniform vec4 uLvHeat;
uniform vec3 uLvCool;
uniform vec3 uLvHot;
varying vec3 vLvPos;
varying float vLvDepth;

vec3 gLvN;
vec3 gLvCol;
vec3 gLvEmis;
float gLvRough;

void lvSurface() {
  vec2 p = vLvPos.xz * uLvFlow.x;
  float t = uLvTime;

  // domain-warped advection: two warp layers creeping at different rates make
  // the crust visibly flow instead of sliding as a rigid texture
  vec4 w1 = texture2D( tLqDetail, p * 0.21 + vec2( t * 0.0042, -t * 0.0031 ) );
  vec4 w2 = texture2D( tLqDetail, p * 0.63 - vec2( t * 0.0088, t * 0.0061 ) );
  vec2 warp = ( vec2( w1.r, w1.g ) - 0.5 ) * uLvFlow.y
            + ( vec2( w2.g, w2.r ) - 0.5 ) * uLvFlow.y * 0.42;
  vec2 drift = vec2( t * uLvFlow.z, t * uLvFlow.z * 0.55 );

  vec2 uv = p + warp + drift;
  vec2 uv2 = p * 2.9 + warp * 1.8 - drift * 1.7;

  vec3 alb = texture2D( tLvCrust, uv ).rgb;
  vec3 orm = texture2D( tLvORM, uv ).rgb;
  vec3 emA = texture2D( tLvEmis, uv ).rgb;
  vec3 emB = texture2D( tLvEmis, uv2 ).rgb;

  vec2 nA = texture2D( tLvNormal, uv ).xy * 2.0 - 1.0;
  vec2 nB = texture2D( tLvNormal, uv2 ).xy * 2.0 - 1.0;
  vec2 sl = nA * 1.0 + nB * 0.45;
  gLvN = normalize( vec3( -sl.x, 1.0, -sl.y ) );

  // temperature: baked crack emissive, modulated by the flow field so some
  // stretches have chilled over and others are freshly split open
  float band = 0.55 + 0.45 * sin( ( vLvPos.x * 0.07 + vLvPos.z * 0.05 ) - t * 0.11 + w1.r * 4.0 );
  float heat = max( emA.r, emA.g ) * ( 0.42 + 0.85 * band );
  heat += max( emB.r, emB.g ) * 0.30 * ( 0.5 + 0.7 * w2.g );
  // molten pools sit lowest: deep lava runs hotter than the thin crusted edge
  heat *= 0.34 + 0.9 * smoothstep( 0.02, 0.55, vLvDepth );
  heat = clamp( heat, 0.0, 1.6 );

  float hot = clamp( heat * uLvHeat.x, 0.0, 1.0 );
  float hot2 = hot * hot;
  vec3 grad = mix( uLvCool, uLvHot, pow( hot, 1.45 ) );
  grad = mix( grad, vec3( 1.0, 0.93, 0.76 ), smoothstep( 0.72, 1.0, hot ) * 0.75 );
  gLvEmis = grad * ( uLvHeat.y * hot2 * ( 0.14 + uLvHeat.z * hot2 ) );

  gLvCol = alb * ( 0.55 + 0.6 * orm.r ) + grad * hot2 * 0.05;
  gLvRough = clamp( mix( orm.g, 0.34, hot2 * 0.85 ), 0.06, 1.0 );

  // chilled rim where the flow laps against cold rock
  float rim = 1.0 - smoothstep( 0.0, 0.26, vLvDepth );
  gLvCol *= 1.0 - rim * 0.45;
  gLvEmis *= 1.0 - rim * 0.72;
  if ( vLvDepth < -0.02 - ( w2.r - 0.5 ) * 0.16 ) discard;
}
`,Q=`
{
  outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
  gl_FragColor = vec4( outgoingLight, 1.0 );
}
`,$=`
attribute float aDepth;
varying vec3 vPos;
varying float vDepth;
void main() {
  vPos = position;
  vDepth = aDepth;
  gl_Position = projectionMatrix * viewMatrix * vec4( position, 1.0 );
}
`,ee=`
precision highp float;
uniform sampler2D tDetail;
uniform vec3 uColor;
uniform vec4 uParams;   // x scale, y speed, z depth falloff, w gain
uniform vec2 uFade;     // near/far distance fade
uniform float uTime;
varying vec3 vPos;
varying float vDepth;

float web( vec2 uv ) {
  float e = texture2D( tDetail, uv ).b;
  return pow( clamp( 1.0 - e, 0.0, 1.0 ), 5.5 );
}

void main() {
  if ( vDepth <= 0.005 ) discard;
  vec2 p = vPos.xz * uParams.x;
  float t = uTime * uParams.y;
  // two counter-drifting worley webs interfere — the classic caustic shimmer
  float c1 = web( p + vec2( t * 0.13, t * 0.09 ) );
  float c2 = web( p * 1.47 - vec2( t * 0.11, t * 0.16 ) );
  float c3 = web( p * 0.61 + vec2( -t * 0.07, t * 0.05 ) );
  float c = ( c1 * 0.75 + c2 * 0.6 ) * ( 0.35 + 0.9 * c3 );

  float depthAtt = exp( -vDepth * uParams.z ) * smoothstep( 0.0, 0.14, vDepth );
  float d = length( cameraPosition - vPos );
  float distFade = 1.0 - smoothstep( uFade.x, uFade.y, d );
  gl_FragColor = vec4( uColor * ( c * uParams.w * depthAtt * distFade ), 1.0 );
}
`,te=`
attribute float aDepth;
uniform float uTime;
uniform float uLift;
varying vec3 vPos;
varying float vDepth;
void main() {
  vec3 pos = position;
  float sway = sin( pos.x * 0.35 + uTime * 0.7 ) * cos( pos.z * 0.29 - uTime * 0.53 );
  pos.y += uLift + sway * uLift * 0.35;
  pos.xz += vec2( sway, -sway ) * 0.22 * uLift;
  vPos = pos;
  vDepth = aDepth;
  gl_Position = projectionMatrix * viewMatrix * vec4( pos, 1.0 );
}
`,ne=`
precision highp float;
uniform sampler2D tDetail;
uniform vec3 uColor;
uniform vec3 uParams;  // x scale, y rise speed, z gain
uniform vec2 uFade;
uniform float uTime;
varying vec3 vPos;
varying float vDepth;
void main() {
  if ( vDepth <= 0.02 ) discard;
  vec2 p = vPos.xz * uParams.x;
  float t = uTime * uParams.y;
  vec4 a = texture2D( tDetail, p + vec2( 0.0, -t ) );
  vec4 b = texture2D( tDetail, p * 2.3 + vec2( t * 0.31, -t * 1.6 ) );
  float n = a.r * 0.7 + b.g * 0.55;
  n = pow( clamp( n * 1.25 - 0.35, 0.0, 1.0 ), 1.9 );
  float body = smoothstep( 0.05, 0.55, vDepth );
  float d = length( cameraPosition - vPos );
  float fade = 1.0 - smoothstep( uFade.x, uFade.y, d );
  gl_FragColor = vec4( uColor * ( n * uParams.z * body * fade ), 1.0 );
}
`;function re(t,n){let i=E(n),a=new Int32Array(30),l=new Int32Array(30),u=new Float32Array(30),d=new Float32Array(30);for(let e=0;e<30;e++){let t=e/29,n=1+Math.round(t**1.6*13),r=i()*Math.PI*2,o=Math.cos(r)*.55+.45,s=Math.sin(r),c=Math.hypot(o,s)||1,f=Math.round(o/c*n),p=Math.round(s/c*n);f===0&&p===0&&(f=1),a[e]=f,l[e]=p,u[e]=1/Math.hypot(f,p)**1.35,d[e]=i()*Math.PI*2}let f=Math.PI*2,p=new Float32Array(30*t),m=new Float32Array(30*t);for(let e=0;e<30;e++)for(let n=0;n<t;n++){let r=f*a[e]*((n+.5)/t);p[e*t+n]=Math.sin(r),m[e*t+n]=Math.cos(r)}let h=new Float32Array(30),g=new Float32Array(30),_=t*t,v=new Float32Array(_),y=new Float32Array(_),b=new Float32Array(_),x=1e-6;for(let e=0;e<t;e++){let n=(e+.5)/t;for(let e=0;e<30;e++){let t=f*l[e]*n+d[e];h[e]=Math.sin(t),g[e]=Math.cos(t)}let r=e*t;for(let e=0;e<t;e++){let n=0,i=0,o=0;for(let r=0;r<30;r++){let s=r*t+e,c=p[s]*g[r]+m[s]*h[r],d=m[s]*g[r]-p[s]*h[r],_=u[r];n+=_*c,i+=_*f*a[r]*d,o+=_*f*l[r]*d}let s=r+e;v[s]=n,y[s]=i,b[s]=o;let c=i*i+o*o;c>x&&(x=c)}}let S=1/(Math.sqrt(x)*.55),C=1/0,w=-1/0;for(let e=0;e<_;e++)v[e]<C&&(C=v[e]),v[e]>w&&(w=v[e]);let D=1/Math.max(1e-5,w-C),O=new Uint8Array(_*4);for(let e=0,t=0;e<_;e++,t+=4){let n=Math.max(-1,Math.min(1,y[e]*S)),r=Math.max(-1,Math.min(1,b[e]*S));O[t]=(n*.5+.5)*255,O[t+1]=(r*.5+.5)*255,O[t+2]=(v[e]-C)*D*255,O[t+3]=(v[e]-C)*D*3.37%1*255}let k=new c(O,t,t,o,r);return k.wrapS=k.wrapT=T,k.colorSpace=``,k.generateMipmaps=!0,k.minFilter=e,k.magFilter=s,k.flipY=!1,k.needsUpdate=!0,k.name=`nona.waveSlope`,k}function ie(t,n){let i=E(n),a=t*t,s=new Uint8Array(a*4),l=new Float32Array(64);for(let e=0;e<l.length;e++)l[e]=i();let u=(e,t,n)=>{let r=e*n,i=t*n,a=Math.floor(r),o=Math.floor(i),s=r-a,c=i-o,u=s*s*(3-2*s),d=c*c*(3-2*c),f=(e,t)=>l[(t%8+8)%8*8+(e%8+8)%8],p=f(a,o),m=f(a+1,o),h=f(a,o+1),g=f(a+1,o+1);return p+(m-p)*u+(h+(g-h)*u-(p+(m-p)*u))*d};for(let e=0,n=0;e<t;e++){let r=(e+.5)/t;for(let e=0;e<t;e++,n++){let i=(e+.5)/t,a=n*4;s[a]=(u(i,r,4)*.6+u(i,r,8)*.4)*255,s[a+1]=u(i,r,8)*255,s[a+2]=Math.abs(u(i,r,8)-.5)*2*255,s[a+3]=u(i,r,8)*255}}let d=new c(s,t,t,o,r);return d.wrapS=d.wrapT=T,d.colorSpace=``,d.generateMipmaps=!0,d.minFilter=e,d.flipY=!1,d.needsUpdate=!0,d.name=`nona.lqDetailFallback`,d}function ae(e,t){let{size:n,n:r,seed:i}=e,a=e.params,[o,s,c,l,u]=t.fieldN(n,2,5,(e,n,r)=>{t.warpT(e*6,n*6,6,6,i+17,.85,3);let a=t.WP.x,o=t.WP.y;t.worleyT(a,o,6,6,i+3),r[0]=t.WK.edge,r[1]=t.WK.id,t.worleyT(a*3.1667+.31,o*3.1667-.19,19,19,i+41),r[2]=t.WK.edge,r[3]=t.fbmT(e*2.2,n*2.2,2,2,4,.52,i+77),r[4]=t.fbmT(e*26,n*26,26,26,3,.6,i+131)}),d=e.h,f=e.cr,p=e.cg,m=e.cb,h=e.rg,g=e.gm,_=e.emissive();for(let n=0;n<r;n++){let r=1-t.smoothstep(0,.115,o[n]),i=1-t.smoothstep(0,.085,c[n]),a=l[n],v=u[n],y=.52+s[n]*.26+v*.12-r*.62-i*.2;y-=t.smoothstep(.55,1,v)*.06,d[n]=y;let b=r*(.55+.55*t.smoothstep(.3,.85,a));b+=i*.42*t.smoothstep(.42,.95,a),b=t.clamp01(b);let x=b**1.35,S=.017+v*.016+s[n]*.01;f[n]=S*1.1+x*.075,p[n]=S*.94+x*.016,m[n]=S*1.02+x*.006,h[n]=.94-x*.52-v*.06,e.mt[n]=0,g[n]=t.clamp01((y-.35)*1.8)*(1-b)*.9;let C=n*3,w=t.clamp01(b*1.15);_[C]=(.42+.58*w)*w,_[C+1]=(.055+.62*w*w)*w,_[C+2]=(.008+.3*w**4)*w}a.normalStrength=1.5,a.aoStrength=1.05,a.cavity1=1.15,a.cavity2=.9,a.grimeAmount=.42,a.grimeCavity=0,a.grimeColor=[.075,.07,.068],a.grimeRough=.97,a.grimeFill=.22,a.cavityTint=.3,a.roughMin=.14,a.displacement=.22}var oe=class{static id=`water`;constructor(e){this.engine=e,this.enabled=!1,this.kind=`none`,this.group=new t,this.group.name=`Liquids`,this.group.matrixAutoUpdate=!1,this.bodies=[],this.pools=[],this._tex={wave:null,detail:null,lava:null},this._mats={water:null,caustic:null,blood:null,lava:null,haze:null},this._meshes={water:null,caustic:null,blood:null,lava:null,haze:[]},this._geo={water:null,caustic:null,blood:null,lava:null},this._ripples=[];for(let e=0;e<O;e++)this._ripples.push(new _(0,0,-99,0));this._rippleNext=0,this._refl=null,this._shadowsOk=!1,this._reflCam=new l,this._reflMtx=new y,this._reflLevel=0,this._reflFade=0,this._reflWant=!1,this._reflFrame=-1,this._torches=[],this._actors=[],this._samplePts=[],this._ambientSlot=-1,this._rain=0,this._offs=[],this._registered=new Set,this._deathCount=0,this.__dead=!1}async init(){let e=this.engine;try{let t=e.quality?.tier===`low`;this._tex.wave=re(t?128:256,90221),this._tex.detail=this._detailTexture(t?128:256);try{e.assets?.register?.(`nonaLavaCrust`,ae)}catch{}this._mats.water=this._makeWaterMaterial(),this._mats.caustic=this._makeCausticMaterial(),this._mats.blood=this._makeBloodMaterial(),e.scene.add(this.group),this._offs.push(e.bus.on(`death`,e=>this._onDeath(e))),this._offs.push(e.bus.on(`weather:set`,e=>this._onWeather(e))),this.enabled=!0}catch(e){console.error(`[water] init failed, module disabled —`,e),this.__dead=!0,this.enabled=!1}}dispose(){for(let e of this._offs)try{e?.()}catch{}this._offs.length=0,this._clearTorches();try{this.group.removeFromParent()}catch{}for(let e in this._geo)try{this._geo[e]?.dispose()}catch{}for(let e in this._mats){let t=this._mats[e];try{this.engine.get(`lighting`)?.unregisterMaterial?.(t)}catch{}try{t?.dispose()}catch{}}for(let e in this._tex)try{this._tex[e]?.dispose?.()}catch{}try{this._refl?.dispose()}catch{}this._refl=null,this.enabled=!1}resize(e,t){if(!this._refl||!e||!t)return;let n=this._reflBase(),r=Math.max(128,Math.min(n,Math.round(n*t/e)));(this._refl.width!==n||this._refl.height!==r)&&(this._refl.setSize(n,r),this._reflFade=0)}_reflBase(){let e=this.engine.quality?.tier??`ultra`;return e===`low`?0:e===`med`?256:512}applyScenario(e,t){if(this.__dead||!this.enabled)return;let n=t?.env??{},r=n.biome??`moor`;this._rain=+(n.weather===`rain`||n.weather===`storm`);try{this._clearLiquid(),this._clearBlood(),r===`moor`||r===`town`?(this.kind=`water`,this._buildWater(r,e)):r===`hell`?(this.kind=`lava`,this._buildLava(e)):this.kind=`none`,r===`crypt`&&this._seedBlood(e),this._tuneWaterLook(r,n,e)}catch(e){console.error(`[water] applyScenario failed —`,e),this._clearLiquid(),this.kind=`none`}}update(e,t){if(this.__dead||!this.enabled)return;let n=t;if(this._mats.water){let e=this._mats.water.userData.lqU;e.uLqTime.value=n,e.uLqNrmScale.value.w=this._rain*.5}this._mats.lava&&(this._mats.lava.userData.lqU.uLvTime.value=n),this._mats.blood&&(this._mats.blood.userData.lqU.uBlTime.value=n),this._mats.caustic&&(this._mats.caustic.uniforms.uTime.value=n),this._mats.haze&&(this._mats.haze.uniforms.uTime.value=n),this.kind===`water`&&this.bodies.length&&(this._trackActors(n),this._ambientRipple(n),this._renderReflection()),this._tickTorches(n)}levelAt(e,t){let n=null;for(let r=0;r<this.bodies.length;r++){let i=this.bodies[r],a=e-i.cx,o=t-i.cz;a*a+o*o>i.r2||(n===null||i.level>n)&&(n=i.level)}return n}depthAt(e,t){let n=this.levelAt(e,t);if(n===null)return 0;let r=this.engine.get(`terrain`),i=0;try{i=r?.heightAt?r.heightAt(e,t):0}catch{i=0}return Math.max(0,n-i)}isLiquid(e,t,n=.02){return this.depthAt(e,t)>n}addRipple(e,t,n=1,r=null){if(!this._ripples.length)return;let i=r===null?this.engine.clock.elapsed:r,a=this._ripples[this._rippleNext%this._ripples.length];this._rippleNext++,a.set(e,t,i,Math.max(0,Math.min(1.6,n)))}addBloodPool(e,t=.9){if(this.__dead||!this._mats.blood)return null;try{let n=e?.x??e?.[0]??0,r=e?.z??e?.[2]??0,i=Math.max(.25,Math.min(3.2,t)),a=this.engine.clock.elapsed;for(let e=0;e<this.pools.length;e++){let t=this.pools[e],o=t.x-n,s=t.z-r;if(o*o+s*s<(t.r*.75)**2)return t.r=Math.min(3.4,Math.max(t.r,i)*1.12),t.birth=Math.min(t.birth,a-.4),this._rebuildBlood(),t}let o=this.engine.get(`terrain`),s=e?.y??0;try{o?.heightAt&&(s=o.heightAt(n,r))}catch{}let c={x:n,y:s,z:r,r:i,birth:a,seed:(this.pools.length*37+11)%97/97};return this.pools.length>=k&&this.pools.shift(),this.pools.push(c),this._rebuildBlood(),c}catch(e){return console.warn(`[water] addBloodPool —`,e?.message??e),null}}get bloodCount(){return this.pools.length}_onDeath(e){if(!this.__dead)try{let t=e?.entity,n=e?.hitPoint??t?.position??t?.root?.position??t?.group?.position??null;if(!n)return;this._deathCount++;let r=t?.scale?.x??t?.size??1,i=.62+Math.min(1.6,Math.max(.4,r))*.5;this.addBloodPool(n,i)}catch(e){console.warn(`[water] death handler —`,e?.message??e)}}_onWeather(e){let t=e?.kind??`clear`,n=typeof e?.intensity==`number`?Math.max(0,Math.min(1,e.intensity)):1;this._rain=t===`rain`||t===`storm`?n:0}_detailTexture(e){try{let t=this.engine.assets?.noiseTexture?.(e,90215);if(t&&t.isTexture)return t.wrapS=t.wrapT=T,t}catch{}return ie(e,90215)}_lavaMaps(){if(this._tex.lava)return this._tex.lava;let e=null;try{e=this.engine.assets?.pbr?.({kind:`nonaLavaCrust`,size:this.engine.quality?.tier===`low`?256:512,seed:90233,tiling:1})}catch(e){console.warn(`[water] lava crust generation failed —`,e?.message??e)}if(!e||!e.map){let t=this._tex.detail;e={map:t,normalMap:t,ormMap:t,emissiveMap:t}}for(let t of[`map`,`normalMap`,`ormMap`,`emissiveMap`]){let n=e[t];n&&n.isTexture&&(n.wrapS=n.wrapT=T,n.needsUpdate=!0)}return this._tex.lava=e,e}_makeWaterMaterial(){let e={tLqWave:{value:this._tex.wave},tLqDetail:{value:this._tex.detail},tLqRefl:{value:null},uLqReflMtx:{value:this._reflMtx},uLqReflAmt:{value:0},uLqTime:{value:0},uLqNrmScale:{value:new _(1/A,1/(A*.28),1/(A*.085),0)},uLqNrmVel:{value:new _(.0075,.0042,-.0135,.0091)},uLqNrmAmp:{value:new _(.3,.2,.11,.03)},uLqAbs:{value:new _(2.6,3.1,1,.1)},uLqFoam:{value:new _(.22,1/5.5,.055,.55)},uLqTint:{value:new _(.28,.28,.265,.42)},uLqShallow:{value:new b(.085,.098,.08)},uLqDeep:{value:new b(.0055,.009,.0105)},uLqSky:{value:new b(.055,.065,.085)},uLqWaveDir:{value:[new _(.94,.34,1.35,.048),new _(-.52,.85,2.3,.026),new _(.36,-.93,3.9,.014),new _(-.88,-.47,6.3,.007)]},uLqWaveSpd:{value:new _(1.05,-1.45,2.1,-2.85)},uLqRipple:{value:this._ripples}},t=new x({color:16777215,roughness:.05,metalness:0,transparent:!0,depthWrite:!1,side:0,envMapIntensity:.12,dithering:!0,fog:!0,premultipliedAlpha:!1});return t.name=`NonaWater`,z(t,t=>{Object.assign(t.uniforms,e),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>\n${V}`).replace(`#include <begin_vertex>`,H),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>\nuniform float uLqReflAmt;\n${U}`).replace(`#include <map_fragment>`,`#include <map_fragment>
  lqSurface();
  diffuseColor.rgb = gLqBody;
  diffuseColor.a = gLqAlpha;`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
  roughnessFactor = gLqRough;`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
  normal = normalize( ( viewMatrix * vec4( gLqN, 0.0 ) ).xyz );`).replace(`#include <opaque_fragment>`,W)},`water`),t.userData.lqU=e,t}_makeBloodMaterial(){let e={tLqDetail:{value:this._tex.detail},uBlTime:{value:0},uBlParams:{value:new _(.62,16,78,0)}},t=new h({color:16777215,roughness:.06,metalness:0,clearcoat:1,clearcoatRoughness:.07,transparent:!0,depthWrite:!1,envMapIntensity:1.4,dithering:!0,fog:!0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});return t.name=`NonaBlood`,z(t,t=>{Object.assign(t.uniforms,e),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>\n${G}`).replace(`#include <begin_vertex>`,K),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>\n${q}`).replace(`#include <map_fragment>`,`#include <map_fragment>
  blSurface();
  diffuseColor.rgb = gBlCol;
  diffuseColor.a = gBlAlpha;`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
  roughnessFactor = gBlRough;`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
  normal = normalize( ( viewMatrix * vec4( gBlN, 0.0 ) ).xyz );`).replace(`#include <clearcoat_normal_fragment_maps>`,`#include <clearcoat_normal_fragment_maps>
  clearcoatNormal = normal;`).replace(`#include <lights_physical_fragment>`,`#include <lights_physical_fragment>
  material.clearcoatRoughness = mix( 0.055, 0.55, gBlDry );`).replace(`#include <opaque_fragment>`,J)},`blood`),t.userData.lqU=e,t}_makeLavaMaterial(){let e=this._lavaMaps(),t={tLvCrust:{value:e.map},tLvNormal:{value:e.normalMap},tLvORM:{value:e.ormMap??e.roughnessMap},tLvEmis:{value:e.emissiveMap??e.map},tLqDetail:{value:this._tex.detail},uLvTime:{value:0},uLvFlow:{value:new _(1/j,.085,.0032,0)},uLvHeat:{value:new _(1.35,.75,8.5,0)},uLvCool:{value:new b(.55,.075,.018)},uLvHot:{value:new b(1,.52,.115)}},n=new x({color:16777215,roughness:.85,metalness:0,emissive:16777215,emissiveIntensity:1,envMapIntensity:.35,dithering:!0,fog:!0});return n.name=`NonaLava`,z(n,e=>{Object.assign(e.uniforms,t),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\n${Y}`).replace(`#include <begin_vertex>`,X),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\n${Z}`).replace(`#include <map_fragment>`,`#include <map_fragment>
  lvSurface();
  diffuseColor.rgb = gLvCol;`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
  roughnessFactor = gLvRough;`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
  normal = normalize( ( viewMatrix * vec4( gLvN, 0.0 ) ).xyz );`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
  totalEmissiveRadiance = gLvEmis;`).replace(`#include <opaque_fragment>`,Q)},`lava`),n.userData.lqU=t,n}_makeCausticMaterial(){return new i({name:`NonaCaustics`,vertexShader:$,fragmentShader:ee,uniforms:{tDetail:{value:this._tex.detail},uColor:{value:new b(.3,.36,.34)},uParams:{value:new _(1/3.2,.85,1.55,1)},uFade:{value:new p(30,66)},uTime:{value:0}},transparent:!0,blending:2,depthWrite:!1,depthTest:!0,fog:!1,userData:{skyNoFog:!0,noCSM:!0}})}_makeHazeMaterial(){return new i({name:`NonaHeatHaze`,vertexShader:te,fragmentShader:ne,uniforms:{tDetail:{value:this._tex.detail},uColor:{value:new b(.55,.2,.055)},uParams:{value:new w(1/5.5,.055,.55)},uFade:{value:new p(34,78)},uTime:{value:0},uLift:{value:.6}},transparent:!0,blending:2,depthWrite:!1,depthTest:!0,side:2,fog:!1,userData:{skyNoFog:!0,noCSM:!0}})}_integrate(e){if(e&&!this._registered.has(e)){this._registered.add(e);try{this.engine.get(`lighting`)?.registerMaterial?.(e)}catch(e){console.warn(`[water] lighting.registerMaterial —`,e?.message??e)}try{this.engine.get(`sky`)?.applyFog?.(e)}catch(e){console.warn(`[water] sky.applyFog —`,e?.message??e)}}}_terrainHeight(e,t){let n=this._terrain;if(!n)return 0;let r=n.heightAt(e,t);return Number.isFinite(r)?r:0}_grabTerrain(){let e=this.engine.get(`terrain`);return this._terrain=e&&!e.__dead&&typeof e.heightAt==`function`?e:null,this._terrain}_percentileHeight(e,t,n=2){let r=[];for(let t=-e;t<=e;t+=n)for(let i=-e;i<=e;i+=n)i*i+t*t>e*e||r.push(this._terrainHeight(i,t));return r.length?(r.sort((e,t)=>e-t),r[Math.max(0,Math.min(r.length-1,Math.round(t*(r.length-1))))]):0}_findHollows(e,t,n,r){let i=this._terrain,a=[];if(!i)return a;let o=(e,t)=>{let n=this._terrainHeight(e,t),i=0,a=0,o=-1e9;for(let n=0;n<8;n++){let s=n/8*Math.PI*2,c=this._terrainHeight(e+Math.cos(s)*r,t+Math.sin(s)*r);i+=c,a++,c>o&&(o=c)}let s=i/a;return s-n<.045?null:{c:n,rise:Math.min(o-n,s-n+.14)}},s=[];try{s=i.sampleScatterPoints?.(e*6,t,(e,t)=>t.slope<.3&&t.walkable)??[]}catch{s=[]}if(!s.length){let n=this.engine.freshRand(t);for(let t=0;t<e*8;t++)s.push(new w((n()-.5)*70,0,(n()-.5)*70))}for(let t of s){if(a.length>=e)break;if(Math.hypot(t.x,t.z)>52)continue;let r=!0;for(let e of a)if((e.cx-t.x)**2+(e.cz-t.z)**2<n*n){r=!1;break}if(!r)continue;let i=o(t.x,t.z);if(!i)continue;let s=1.9+i.rise*6.5;a.push({cx:t.x,cz:t.z,r:Math.min(5.4,s),r2:Math.min(5.4,s)**2,level:i.c+Math.min(.2,.055+i.rise*.45)})}return a}_buildClippedGrid(e,t,n,r=.22){if(!e.length)return null;let i=1/0,o=-1/0,s=1/0,c=-1/0;for(let t of e)t.cx-t.r<i&&(i=t.cx-t.r),t.cx+t.r>o&&(o=t.cx+t.r),t.cz-t.r<s&&(s=t.cz-t.r),t.cz+t.r>c&&(c=t.cz+t.r);let l=t*2;i-=l,o+=l,s-=l,c+=l;let d=t,p=Math.ceil((o-i)/d),m=Math.ceil((c-s)/d);for(;(p+1)*(m+1)>32e4;)d*=1.35,p=Math.ceil((o-i)/d),m=Math.ceil((c-s)/d);let h=p+1,g=m+1,_=h*g,v=d*2.2,y=new Float32Array(_),b=new Float32Array(_),x=new Float32Array(_),C=new Uint8Array(_);for(let t=0;t<g;t++){let n=s+t*d;for(let r=0;r<h;r++){let a=i+r*d,o=-1e30;for(let t=0;t<e.length;t++){let r=e[t],i=a-r.cx,s=n-r.cz,c=r.r+v;i*i+s*s>c*c||r.level>o&&(o=r.level)}let s=t*h+r;if(o<-1e29){C[s]=0;continue}let c=this._terrainHeight(a,n);C[s]=1,x[s]=c,y[s]=o,b[s]=o-c}}let w=new Int32Array(_).fill(-1),T=n?new Int32Array(_).fill(-1):null,E=[],D=[],O=[],k=[],A=[],j=[],M=(e,t)=>{let n=t*h+e,r=w[n];return r>=0||(r=E.length/3,w[n]=r,E.push(i+e*d,y[n],s+t*d),D.push(Math.max(-.9,b[n]))),r},N=(e,t)=>{let n=t*h+e,r=T[n];return r>=0||(r=k.length/3,T[n]=r,k.push(i+e*d,x[n]+.035,s+t*d),A.push(Math.max(0,b[n]))),r},P=0,F=d*d;for(let e=0;e<m;e++)for(let t=0;t<p;t++){let i=e*h+t,a=i+1,o=i+h,s=o+1;if(!(C[i]&&C[a]&&C[o]&&C[s]))continue;let c=Math.max(b[i],b[a],b[o],b[s]);if(c<=-r)continue;let l=M(t,e),u=M(t+1,e),d=M(t,e+1),f=M(t+1,e+1);if(O.push(l,d,u,u,d,f),Math.min(b[i],b[a],b[o],b[s])>0&&(P+=F),n&&c>.015){let n=N(t,e),r=N(t+1,e),i=N(t,e+1),a=N(t+1,e+1);j.push(n,i,r,r,i,a)}}if(!O.length)return null;let I=(e,t,n)=>{let r=new S;r.setAttribute(`position`,new a(e,3)),r.setAttribute(`aDepth`,new a(t,1));let i=new Float32Array(e.length);for(let e=1;e<i.length;e+=3)i[e]=1;return r.setAttribute(`normal`,new a(i,3)),r.setIndex(e.length/3>65535?new f(n,1):new u(n,1)),r.computeBoundingSphere(),r.computeBoundingBox(),r},L=[];for(let e=0;e<D.length;e+=Math.max(1,Math.floor(D.length/220)))D[e]>.22&&L.push([E[e*3],E[e*3+1],E[e*3+2],D[e]]);return{surface:I(E,D,O),bed:n&&j.length?I(k,A,j):null,area:P,samples:L,verts:E.length/3}}_buildWater(e,t){if(!this._grabTerrain())return;let n=[];if(e===`moor`){let e=this._terrain.waterBasins?.()??[];for(let t of e)n.push({cx:t.x,cz:t.z,r:t.r,r2:t.r*t.r,level:t.level});if(!n.length){let e=Math.min(40,(this._terrain.size??140)*.29),t=this._percentileHeight(e,.2);n.push({cx:0,cz:0,r:e,r2:e*e,level:t})}}else{let e=this._findHollows(9,90301,9,1.8);for(let t of e)n.push(t);if(!e.length){let e=this._percentileHeight(30,.06);n.push({cx:0,cz:0,r:22,r2:484,level:e})}}if(!n.length)return;let r=e===`moor`?1.05:.42,i=this._buildClippedGrid(n,r,!0,.24);if(!i)return;this.bodies=n,this._geo.water=i.surface,this._geo.caustic=i.bed,this._samplePts=i.samples;let a=new C(i.surface,this._mats.water);if(a.name=`water.surface`,a.matrixAutoUpdate=!1,a.frustumCulled=!0,a.receiveShadow=!0,a.castShadow=!1,a.renderOrder=3,this.group.add(a),this._meshes.water=a,this._integrate(this._mats.water),i.bed){let e=new C(i.bed,this._mats.caustic);e.name=`water.caustics`,e.matrixAutoUpdate=!1,e.renderOrder=2,this.group.add(e),this._meshes.caustic=e}let o=n[0];for(let e of n)e.r>o.r&&(o=e);this._reflLevel=o.level,this._reflWant=this._reflBase()>0&&i.area>6,this._reflWant&&this._ensureReflection(),console.info(`[water] ${e} standing water — ${n.length} bodies, ${i.verts} verts, ${i.area.toFixed(0)} m², level ${this._reflLevel.toFixed(2)}`)}_buildLava(e){if(!this._grabTerrain())return;let t=this._percentileHeight(58,.2),n=Math.min(66,(this._terrain.size??190)*.35),r=[{cx:0,cz:0,r:n,r2:n*n,level:t}],i=this._buildClippedGrid(r,.78,!1,.14);if(!i)return;this.bodies=r,this._geo.lava=i.surface,this._samplePts=i.samples,this._mats.lava||(this._mats.lava=this._makeLavaMaterial()),this._mats.haze||(this._mats.haze=this._makeHazeMaterial());let a=new C(i.surface,this._mats.lava);a.name=`lava.surface`,a.matrixAutoUpdate=!1,a.receiveShadow=!1,a.castShadow=!1,this.group.add(a),this._meshes.lava=a,this._integrate(this._mats.lava);for(let e=0;e<2;e++){let t=this._mats.haze.clone();t.uniforms.uLift.value=.55+e*1.15,t.uniforms.uParams.value=new w(1/(5.5+e*3),.055+e*.02,.46-e*.19),t.uniforms.uColor.value=new b(.55-e*.12,.2-e*.05,.055),t.uniforms.uTime=this._mats.haze.uniforms.uTime,t.uniforms.tDetail=this._mats.haze.uniforms.tDetail;let n=new C(i.surface,t);n.name=`lava.haze${e}`,n.matrixAutoUpdate=!1,n.renderOrder=6+e,this.group.add(n),this._meshes.haze.push(n)}this._placeLavaLights(i.samples),console.info(`[water] lava — ${i.verts} verts, ${i.area.toFixed(0)} m², level ${t.toFixed(2)}, ${this._torches.length} practicals`)}_placeLavaLights(e){this._clearTorches();let t=this.engine.get(`lighting`);if(!t||t.__dead||typeof t.addTorch!=`function`||!e.length)return;let n=e.slice().sort((e,t)=>t[3]-e[3]),r=[];for(let e of n){if(r.length>=8)break;let t=!0;for(let n of r)if((n[0]-e[0])**2+(n[2]-e[2])**2<121){t=!1;break}t&&r.push(e)}for(let e=0;e<r.length;e++){let n=r[e];try{let r=t.addTorch({position:[n[0],n[1]+.35+n[3]*.2,n[2]],type:`lava`,kelvin:1450,saturation:1.3,intensity:26+e%3*7,radius:17+e%4*3.5,flicker:.85,shadow:e<2,priority:1.15,glow:!1});r&&this._torches.push(r)}catch(e){console.warn(`[water] addTorch —`,e?.message??e);break}}}_clearTorches(){let e=this.engine.get(`lighting`);for(let t of this._torches)try{e?.removeTorch?.(t)}catch{}this._torches.length=0}_tickTorches(){}_tuneWaterLook(e,t,n){let r=this._mats.water?.userData.lqU,i=this._mats.caustic?.uniforms,a=typeof t.timeOfDay==`number`&&(t.timeOfDay<.12||t.timeOfDay>.9);if(r&&(e===`moor`?(r.uLqShallow.value.setRGB(.0215,.025,.018),r.uLqDeep.value.setRGB(.003,.0052,.0058),r.uLqAbs.value.set(5.6,7.4,1,a?.03:.012),r.uLqFoam.value.set(.09,1/5.5,.03,.88),r.uLqTint.value.set(.098,.095,.082,.24),r.uLqNrmAmp.value.set(.212,.138,.088,.03),r.uLqSky.value.setRGB(a?.02:.052,a?.026:.062,a?.042:.082)):(r.uLqShallow.value.setRGB(.052,.056,.06),r.uLqDeep.value.setRGB(.0075,.009,.0115),r.uLqAbs.value.set(5.5,6.5,1.15,.14),r.uLqFoam.value.set(.1,1/3.2,.035,.42),r.uLqTint.value.set(.2,.2,.19,.5),r.uLqNrmAmp.value.set(.16,.13,.085,.018),r.uLqSky.value.setRGB(.075,.07,.072)),this._rain>0&&(r.uLqFoam.value.x*=.8,r.uLqNrmAmp.value.z+=.05)),i){let t=new b(.3,.34,.3);try{let e=this.engine.get(`lighting`)?.sun;e?.color&&(t=e.color.clone().multiplyScalar(.55))}catch{}a&&t.multiplyScalar(.45),i.uColor.value.copy(t),i.uParams.value.set(e===`town`?1/1.9:1/3.4,.85,e===`town`?3.4:1.65,e===`town`?.85:1.15),i.uFade.value.set(e===`town`?20:32,e===`town`?46:70)}}_seedBlood(e){if(!this._grabTerrain())return;let t=this.engine.clock.elapsed,n=e===`combat`?11:e===`closeup`?3:7,r=[];try{r=this._terrain.sampleScatterPoints?.(n*3,90521,(e,t)=>t.macro>.42&&t.slope<.3&&Math.hypot(e.x,e.z)<26)??[]}catch{r=[]}if(r.length<n)try{let e=this._terrain.sampleScatterPoints?.(n*3,90523,(e,t)=>t.slope<.26&&Math.hypot(e.x,e.z)<20)??[];r=r.concat(e)}catch{}let i=this.engine.freshRand(90611),a=0;for(let e of r){if(a>=n)break;let r=!0;for(let t of this.pools)if((t.x-e.x)**2+(t.z-e.z)**2<2.6){r=!1;break}if(!r)continue;let o=6+i()*46;this.pools.push({x:e.x,y:e.y,z:e.z,r:.55+i()*1.35,birth:t-o,seed:i()}),a++}this.pools.length&&this._rebuildBlood()}_rebuildBlood(){if(!this.pools.length){this._clearBlood();return}let e=this.pools.length*73,t=new Float32Array(e*3),n=new Float32Array(e*3),r=new Float32Array(e*4),i=new Float32Array(e),a=[],o=this._grabTerrain(),s=0;for(let e of this.pools){let c=s,l=o?this._terrainHeight(e.x,e.z):e.y;t[s*3]=e.x,t[s*3+1]=l+.012,t[s*3+2]=e.z,n[s*3+1]=1,r[s*4]=e.x,r[s*4+1]=e.z,r[s*4+2]=e.r,r[s*4+3]=e.birth,i[s]=e.seed,s++;for(let a=1;a<=4;a++){let c=e.r*1.18*(a/4);for(let a=0;a<18;a++){let l=a/18*Math.PI*2+e.seed*1.7,u=e.x+Math.cos(l)*c,d=e.z+Math.sin(l)*c,f=o?this._terrainHeight(u,d):e.y;t[s*3]=u,t[s*3+1]=f+.012,t[s*3+2]=d,n[s*3+1]=1,r[s*4]=e.x,r[s*4+1]=e.z,r[s*4+2]=e.r,r[s*4+3]=e.birth,i[s]=e.seed,s++}}for(let e=0;e<18;e++)a.push(c,c+1+e,c+1+(e+1)%18);for(let e=1;e<4;e++){let t=c+1+(e-1)*18,n=c+1+e*18;for(let e=0;e<18;e++){let r=(e+1)%18;a.push(t+e,n+e,t+r),a.push(t+r,n+e,n+r)}}}let c=new S;c.setAttribute(`position`,new v(t,3)),c.setAttribute(`normal`,new v(n,3)),c.setAttribute(`aPool`,new v(r,4)),c.setAttribute(`aSeed`,new v(i,1)),c.setIndex(e>65535?new f(a,1):new u(a,1)),c.computeBoundingSphere(),c.computeBoundingBox();let l=this._geo.blood;if(this._geo.blood=c,this._meshes.blood)this._meshes.blood.geometry=c;else{let e=new C(c,this._mats.blood);e.name=`blood.pools`,e.matrixAutoUpdate=!1,e.receiveShadow=!0,e.castShadow=!1,e.renderOrder=1,this.group.add(e),this._meshes.blood=e,this._integrate(this._mats.blood)}try{l?.dispose()}catch{}}_clearBlood(){this.pools.length=0,this._meshes.blood&&(this.group.remove(this._meshes.blood),this._meshes.blood=null);try{this._geo.blood?.dispose()}catch{}this._geo.blood=null}_clearLiquid(){for(let e of[`water`,`caustic`,`lava`]){let t=this._meshes[e];t&&(this.group.remove(t),this._meshes[e]=null);try{this._geo[e]?.dispose()}catch{}this._geo[e]=null}for(let e of this._meshes.haze){this.group.remove(e);try{e.material.dispose()}catch{}}this._meshes.haze.length=0,this._clearTorches(),this.bodies=[],this._samplePts=[],this._reflWant=!1,this._reflFade=0;for(let e of this._ripples)e.set(0,0,-99,0)}_collectActors(){let e=[],t=t=>{if(!t||e.length>=24)return;let n=null;t.isObject3D===!0||t.position?.isVector3?n=t.position:t.root?.position?n=t.root.position:t.group?.position?n=t.group.position:t.mesh?.position&&(n=t.mesh.position),n&&Number.isFinite(n.x)&&e.push({ref:t,pos:n})};try{let e=this.engine.get(`hero`);e&&!e.__dead&&t(e.root??e.group??e.model??e.mesh??e)}catch{}try{let e=this.engine.get(`bestiary`);if(e&&!e.__dead){let n=[e.entities,e.enemies,e.list,e.actors,e.units,e.alive];for(let e of n){if(!e)continue;let n=Array.isArray(e)?e:typeof e.values==`function`?Array.from(e.values()):null;if(n){for(let e of n)t(e);break}}}}catch{}return e}_trackActors(e){if(this.engine.clock.frame&3)return;let t=this._collectActors();if(!t.length)this._actors.length=0;else for(let n=0;n<t.length;n++){let r=t[n],i=this._actors[n];i&&i.ref===r.ref||(i=this._actors[n]={ref:r.ref,x:r.pos.x,z:r.pos.z,last:-99,splash:-99});let a=r.pos.x-i.x,o=r.pos.z-i.z,s=Math.hypot(a,o);if(i.x=r.pos.x,i.z=r.pos.z,!(this.depthAt(r.pos.x,r.pos.z)<.03)&&(s>.05&&e-i.last>.2&&(i.last=e,this.addRipple(r.pos.x,r.pos.z,Math.min(1.5,.45+s*5.5),e)),s>.12&&e-i.splash>.34)){i.splash=e;try{this.engine.bus.emit(`impact`,{point:M.set(r.pos.x,this.levelAt(r.pos.x,r.pos.z)??r.pos.y,r.pos.z).clone(),normal:N.set(0,1,0).clone(),kind:`water`,magnitude:Math.min(1,.25+s*3.2)})}catch{}}}}_ambientRipple(e){if(!this._samplePts.length)return;let t=Math.floor(e/1.15);if(t===this._ambientSlot)return;this._ambientSlot=t;let n=this.engine.freshRand(D+t*7919),r=this._samplePts[n()*this._samplePts.length|0];r&&this.addRipple(r[0],r[2],.32+n()*.4,e)}_ensureReflection(){let e=this._reflBase();if(e<=0)return null;if(!this._refl){let t=this.engine.width||1600,n=this.engine.height||900,r=Math.max(128,Math.min(e,Math.round(e*n/t)));this._refl=new g(e,r,{type:d,depthBuffer:!0,stencilBuffer:!1,samples:0}),this._refl.texture.name=`nona.waterReflection`,this._refl.texture.minFilter=s,this._refl.texture.magFilter=s,this._refl.texture.generateMipmaps=!1,this._refl.texture.wrapS=this._refl.texture.wrapT=m;let i=this._mats.water?.userData.lqU;i&&(i.tLqRefl.value=this._refl.texture)}return this._refl}_shadowsReady(){if(this._shadowsOk)return!0;if(!this.engine.renderer.shadowMap.enabled)return this._shadowsOk=!0,!0;let e=!0;return this.engine.scene.traverse(t=>{e&&t.isLight&&t.castShadow&&t.visible&&(t.intensity<=0||t.shadow&&t.shadow.map||(e=!1))}),this._shadowsOk=e,e}_renderReflection(){if(!this._reflWant)return;let e=this.engine,t=e.camera,n=this._reflLevel,r=this._mats.water?.userData.lqU;if(!r)return;if(t.position.y<n+.25){r.uLqReflAmt.value=0;return}let i=e.clock.frame;if(i-this._reflFrame<2&&this._reflFade>0){r.uLqReflAmt.value=this._reflFade*.92;return}if(!this._shadowsReady()){r.uLqReflAmt.value=0;return}let a=this._ensureReflection();if(!a){r.uLqReflAmt.value=0;return}let o=e.renderer,s=o.getRenderTarget(),c=o.shadowMap.autoUpdate,l=o.xr?o.xr.enabled:!1,u=this.group.visible;try{let s=this._reflCam;s.fov=t.fov,s.aspect=t.aspect,s.near=t.near,s.far=t.far,s.zoom=t.zoom??1,t.updateMatrixWorld(),M.setFromMatrixPosition(t.matrixWorld),F.extractRotation(t.matrixWorld),N.set(0,0,-1).applyMatrix4(F).add(M),s.position.set(M.x,2*n-M.y,M.z),P.set(N.x,2*n-N.y,N.z),s.up.set(0,1,0).applyMatrix4(F),s.up.y=-s.up.y,s.lookAt(P),s.updateMatrixWorld(),s.projectionMatrix.copy(t.projectionMatrix),this._reflMtx.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),this._reflMtx.multiply(s.projectionMatrix),this._reflMtx.multiply(s.matrixWorldInverse),I.setFromNormalAndCoplanarPoint(N.set(0,1,0),P.set(0,n,0)),I.applyMatrix4(s.matrixWorldInverse),L.set(I.normal.x,I.normal.y,I.normal.z,I.constant);let c=s.projectionMatrix;R.x=(Math.sign(L.x)+c.elements[8])/c.elements[0],R.y=(Math.sign(L.y)+c.elements[9])/c.elements[5],R.z=-1,R.w=(1+c.elements[10])/c.elements[14];let l=L.dot(R);Math.abs(l)>1e-6&&(L.multiplyScalar(2/l),c.elements[2]=L.x,c.elements[6]=L.y,c.elements[10]=L.z+1-.0035,c.elements[14]=L.w),s.projectionMatrixInverse.copy(c).invert(),this.group.visible=!1,o.xr&&(o.xr.enabled=!1),o.shadowMap.autoUpdate=!1,o.setRenderTarget(a),o.clear(!0,!0,!1),o.render(e.scene,s),this._reflFrame=i,this._reflFade=Math.min(1,this._reflFade+.34),r.uLqReflAmt.value=this._reflFade*.92}catch(e){console.warn(`[water] planar reflection disabled —`,e?.message??e),this._reflWant=!1,r.uLqReflAmt.value=0}finally{this.group.visible=u,o.shadowMap.autoUpdate=c,o.xr&&(o.xr.enabled=l),o.setRenderTarget(s)}}stats(){return{kind:this.kind,bodies:this.bodies.length,pools:this.pools.length,reflection:this._refl?`${this._refl.width}x${this._refl.height}`:`off`,torches:this._torches.length,deaths:this._deathCount}}};export{oe as Water};