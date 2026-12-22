import{Dn as e,F as t,On as n,Pn as r,Pt as i,S as a,at as o,er as s,ir as c,nr as l,o as u,p as d,pn as f,rt as p,s as m,st as h,tr as g}from"./three.core-C--5OK1a.js";import{t as _}from"./three.module-B9Yv0P9M.js";import{ATMOS_SEED as v,GLSL_ATMOS as y,GLSL_BAND as b,GLSL_HASH as x,GLSL_HORIZON as S,WEATHER as C,bandState as w,buildCloudNoise as T,buildCloudShadowTexture as E,computeSkyState as D,evalSkyColor as O,extinctionFor as k,sunLightColor as A}from"./Atmosphere-DKBMUsRN.js";var j=(e=0,t=0,n=0)=>new g(e,t,n),M=e=>e<0?0:e>1?1:e,N=(e,t,n)=>e+(t-e)*n,P={town:[.44,.42,.46],moor:[.36,.4,.46],crypt:[.3,.31,.36],hell:[.56,.32,.24],waste:[.46,.42,.38],default:[.38,.4,.45]},F=`
varying vec3 vWorldDir;
void main() {
  vec4 wp = modelMatrix * vec4( position, 1.0 );
  vWorldDir = wp.xyz - cameraPosition;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
  gl_Position.z = gl_Position.w;
}
`,I=`
precision highp float;
varying vec3 vWorldDir;

uniform vec3 uSunDir, uMoonDir, uBetaR, uBetaM, uTint;
uniform float uSunE, uMieG, uTwilight, uTwilightGain, uNight, uMoonUp, uDesat;
uniform float uTime, uInterior, uShowSunDisc, uDither;
uniform float uStarBright, uMilkyWay, uMoonSize, uMoonBright;
uniform float uSunSize, uSunDiscBright, uSunUp;
uniform vec3 uSunDiscColor, uIntFloor, uIntCeil, uIntWarm;

uniform sampler2D uCloudTex;
uniform vec3 uCloudLight, uCloudAmbTop, uCloudAmbBot, uCloudLightDir;
uniform vec2 uWind;
uniform float uCloudCoverage, uCloudDensity, uCloudAbsorb, uCloudPowder;
uniform float uCloudScale, uCloudMieG, uCloudWarp, uCloudEnable;
uniform float uPlanetR, uShellBot, uShellTop, uMaxMarch, uCloudHorizonFade;

uniform vec3 uHzRock0, uHzRock1, uHzRock2, uHzRim;
uniform float uHzFog, uHzRimGain, uHzMist, uHzEnable, uHzSoft, uHzSpill;

/* sub-horizon aerial band — see GLSL_BAND / bandState() in Atmosphere.js */
uniform vec3 uBandHi, uBandOpp, uBandLo, uBandGlow, uBandStrat;
uniform vec4 uBandCurve;      // x skylineS, y 1/rampSpan, z sidePow, w rampPow
uniform float uBandGlowW, uBandVeil, uBandVeilAmt;
uniform vec2 uKeyAz;

${x}
${y}
${b}
${S}

/* ---------- stars ---------- */
vec3 skStarLayer( vec3 dir, float px, float scale, float thr, float bright, float size ) {
  vec3 p = dir * scale;
  vec3 id = floor( p );
  vec3 r = skHash33( id );
  if ( r.x < thr ) return vec3( 0.0 );
  vec3 f = p - id - 0.5 - ( r - 0.5 ) * 0.54;
  float d = length( f ) / scale;
  float rad = max( ( size / scale ) * ( 0.55 + 1.45 * r.y * r.y ), px * 0.85 );
  float core = exp( - ( d * d ) / ( rad * rad ) );
  float tw = 0.70 + 0.30 * sin( uTime * ( 1.3 + r.y * 2.4 ) + r.z * 6.2831853 );
  vec3 col = mix( vec3( 0.62, 0.74, 1.00 ), vec3( 1.00, 0.80, 0.58 ), r.z );
  return col * core * bright * tw * ( 0.30 + 0.90 * r.y );
}

vec3 skNightSky( vec3 dir, float px ) {
  vec3 acc = vec3( 0.0 );
  vec3 gal = normalize( vec3( 0.36, 0.60, -0.71 ) );
  float gd = dot( dir, gal );
  float band = exp( - gd * gd / 0.052 );
  float dens = 0.0;
  if ( band > 0.004 ) {
    float f1 = skFbm3a( dir * 5.4 );
    float f2 = skFbm3a( dir * 13.7 + vec3( 3.1 ) );
    float dust = smoothstep( 0.34, 0.72, f2 );
    float m = band * ( 0.24 + 1.10 * f1 * f1 ) * ( 1.0 - 0.78 * dust );
    vec3 mwCol = mix( vec3( 0.30, 0.38, 0.66 ), vec3( 0.92, 0.82, 0.66 ), pow( band, 1.9 ) );
    acc += mwCol * m * uMilkyWay;
    dens = band;
  }
  acc += skStarLayer( dir, px,  92.0, 0.9720 - dens * 0.020, 1.00, 0.075 );
  acc += skStarLayer( dir, px, 178.0, 0.9580 - dens * 0.030, 0.40, 0.058 );
  acc += skStarLayer( dir, px, 312.0, 0.9370 - dens * 0.045, 0.15, 0.052 );
  return acc * uStarBright;
}

vec3 skMoon( vec3 dir ) {
  float ca = clamp( dot( dir, uMoonDir ), -1.0, 1.0 );
  float ang = acos( ca );
  vec3 acc = vec3( 0.66, 0.74, 0.95 ) *
             ( exp( - ang / 0.17 ) * 0.045 + exp( - ang * ang / 0.0015 ) * 0.30 ) * uMoonBright;
  if ( ang < uMoonSize * 1.3 ) {
    vec3 upref = abs( uMoonDir.y ) > 0.94 ? vec3( 1.0, 0.0, 0.0 ) : vec3( 0.0, 1.0, 0.0 );
    vec3 tv = normalize( cross( uMoonDir, upref ) );
    vec3 bv = cross( uMoonDir, tv );
    vec2 uvm = vec2( dot( dir, tv ), dot( dir, bv ) ) / uMoonSize;
    float r2 = dot( uvm, uvm );
    if ( r2 < 1.0 ) {
      vec3 n = normalize( tv * uvm.x + bv * uvm.y + uMoonDir * sqrt( max( 1.0 - r2, 0.0 ) ) );
      float lam = max( dot( n, uSunDir ), 0.0 );
      float maria = skFbm3a( n * 3.4 );
      float crat = skFbm3a( n * 15.0 );
      vec3 surf = mix( vec3( 0.32, 0.34, 0.40 ), vec3( 0.90, 0.88, 0.82 ), smoothstep( 0.34, 0.70, maria ) );
      surf *= 1.0 - 0.32 * smoothstep( 0.50, 0.78, crat );
      float limb = pow( max( 1.0 - r2, 0.0 ), 0.20 );
      float edge = 1.0 - smoothstep( 0.955, 1.0, sqrt( r2 ) );
      acc += surf * ( 0.05 + lam * 1.30 ) * limb * edge * uMoonBright * 2.4;
    }
  }
  return acc * uMoonUp;
}

/* ---------- clouds ---------- */
float skRaySphere( vec3 ro, vec3 rd, float R ) {
  float b = dot( ro, rd );
  float c = dot( ro, ro ) - R * R;
  float d = b * b - c;
  if ( d < 0.0 ) return -1.0;
  return - b + sqrt( d );
}

float skCloudDensity( vec3 p, float lod ) {
  float h = clamp( ( length( p ) - uShellBot ) / max( uShellTop - uShellBot, 1e-4 ), 0.0, 1.0 );
  vec2 base = p.xz * uCloudScale + uWind * uTime;

  // stratus <-> cumulus selector and a very low frequency "weather map" so the
  // repeat of the base layer never reads as a tiled pattern
  float type = texture2D( uCloudTex, base * 0.42 + vec2( 0.31, 0.67 ) ).a;
  /* The shape layer necessarily repeats a few times across the visible cloud
     plane. This weather map has a period larger than the whole field, so every
     repeat sits at a different coverage and none of them read as a tile. */
  float wmap = texture2D( uCloudTex, base * 0.06 + vec2( 0.77, 0.19 ) ).r;

  vec2 wv = ( texture2D( uCloudTex, base * 1.35 + vec2( 0.13, 0.71 ) ).ra - 0.5 ) * uCloudWarp;
  float cov = texture2D( uCloudTex, base + wv ).r;

  float prof = smoothstep( 0.0, 0.17, h ) * ( 1.0 - smoothstep( mix( 0.40, 0.88, type ), 1.0, h ) );
  float cvg = clamp( uCloudCoverage + ( wmap - 0.5 ) * 0.42, 0.02, 1.0 );

  // remap into 0..1 against the coverage so density keeps its full range at any
  // coverage setting instead of collapsing to a sliver
  float d = ( cov * prof - ( 1.0 - cvg ) ) / cvg;
  if ( d <= 0.0 ) return 0.0;
  d = min( d, 1.0 );

  vec2 u2 = skRot( 0.87 ) * ( base * 3.7 ) + uWind * uTime * 1.7 + vec2( 0.41, 0.13 );
  float ero = texture2D( uCloudTex, u2 ).g * 0.42;
  if ( lod < 0.5 ) {
    vec2 u3 = skRot( -1.31 ) * ( base * 11.3 ) + uWind * uTime * 2.6;
    ero += texture2D( uCloudTex, u3 ).b * 0.20;
  }
  ero *= 0.30 + 0.70 * ( 1.0 - h );
  d = ( d - ero ) / max( 1.0 - ero, 0.08 );

  return max( d, 0.0 ) * uCloudDensity;
}

vec4 skCloudMarch( vec3 dir ) {
  if ( uCloudEnable < 0.5 || dir.y < 0.004 ) return vec4( 0.0, 0.0, 0.0, 1.0 );
  vec3 ro = vec3( 0.0, uPlanetR + 0.02, 0.0 );
  float t0 = skRaySphere( ro, dir, uShellBot );
  float t1 = skRaySphere( ro, dir, uShellTop );
  if ( t1 <= t0 || t0 < 0.0 ) return vec4( 0.0, 0.0, 0.0, 1.0 );
  t1 = min( t1, t0 + uMaxMarch );
  float stepLen = ( t1 - t0 ) / float( CLOUD_STEPS );
  float lstep0 = ( uShellTop - uShellBot ) / float( CLOUD_LIGHT_STEPS ) * 0.48;
  float cosT = dot( dir, uCloudLightDir );
  float ph = clamp( ( mix( skHG( cosT, uCloudMieG ), skHG( cosT, -0.22 ), 0.32 ) ) * 12.566371, 0.30, 5.5 );

  float T = 1.0;
  vec3 scat = vec3( 0.0 );
  float t = t0 + stepLen * 0.5;
  for ( int i = 0; i < CLOUD_STEPS; i ++ ) {
    if ( T > 0.010 ) {
      vec3 p = ro + dir * t;
      float d = skCloudDensity( p, 0.0 );
      if ( d > 0.0008 ) {
        float ld = 0.0, ls = lstep0, lt = 0.0;
        for ( int j = 0; j < CLOUD_LIGHT_STEPS; j ++ ) {
          lt += ls;
          ld += skCloudDensity( p + uCloudLightDir * lt, 1.0 ) * ls;
          ls *= 1.42;
        }
        float beer = exp( - ld * uCloudAbsorb );
        float powder = 1.0 - exp( - d * 14.0 );
        float sunT = beer * mix( 1.0, powder * 1.8, uCloudPowder );
        float h = clamp( ( length( p ) - uShellBot ) / ( uShellTop - uShellBot ), 0.0, 1.0 );
        vec3 amb = mix( uCloudAmbBot, uCloudAmbTop, h * h );
        vec3 lum = uCloudLight * sunT * ph + amb;
        float ext = exp( - d * stepLen * uCloudAbsorb );
        scat += lum * ( 1.0 - ext ) * T;
        T *= ext;
      }
    }
    t += stepLen;
  }
  float fade = smoothstep( 0.0, uCloudHorizonFade, dir.y );
  return vec4( scat * fade, mix( 1.0, T, fade ) );
}

void main() {
  vec3 dir = normalize( vWorldDir );
  vec3 col;

  if ( uInterior > 0.5 ) {
    /* Dark void: a barely-there vertical gradient with a warm floor bounce so
       torchlight has something to sit against instead of pure black. */
    float g = smoothstep( -0.75, 0.60, dir.y );
    col = mix( uIntFloor, uIntCeil, g );
    float pool = exp( - max( dir.y + 0.10, 0.0 ) / 0.22 );
    col += uIntWarm * pool;
    col *= 0.86 + 0.28 * skFbm2a( vec2( atan( dir.z, dir.x ) * 1.6, dir.y * 3.4 ) );
  } else {
    float px = length( fwidth( dir ) ) + 1e-6;

    /* The sub-horizon aerial band. Computed FIRST because the analytic dome
       needs it: the last few degrees above level are the same air column you
       see below level, so the Preetham term has to be pulled toward the band as
       the view approaches the horizon. Without that veil an overcast horizon
       resolves to 1.38 LINEAR (measured, uSkHorizonSun) against a band at 0.12,
       which is a 10x step across 6 deg — a white rim in any frame that shows the
       horizon, and a hard joint. The veil is applied before skTwilight() so a
       sunset's belt/warm band still reads at full strength. */
    vec3 band = skAerialBand( dir, uKeyAz );

    col = skAtmosphere( dir );
    col = mix( col, band, clamp( exp( - max( dir.y, 0.0 ) / uBandVeil ) * uBandVeilAmt, 0.0, 1.0 ) );
    col += skTwilight( dir );

    if ( uNight > 0.002 ) {
      col += ( skNightBase( dir ) + skNightSky( dir, px ) + skMoon( dir ) ) * uNight;
    }

    col = skKnee( col );

    if ( uShowSunDisc > 0.5 && uSunUp > 0.001 ) {
      float ang = acos( clamp( dot( dir, uSunDir ), -1.0, 1.0 ) );
      vec3 Fex = skExtinction( max( uSunDir.y, 0.0 ) );
      float disc = 1.0 - smoothstep( uSunSize * 0.94, uSunSize * 1.08, ang );
      col += Fex * uSunDiscColor * disc * uSunDiscBright;
      col += Fex * uSunDiscColor * exp( - ang / 0.060 ) * 0.55;
      col += Fex * uSunDiscColor * exp( - ang / 0.30 ) * 0.10;
    }

    col = skGrade( col );

    vec4 cl = skCloudMarch( dir );
    col = col * cl.w + cl.xyz;

    /* Below level the analytic model is meaningless, and on every shipped camera
       rig that is the WHOLE frame (overworld tops out 22 deg down). So this is
       not a fallback — it is the sky. skAerialBand() carries the colour
       temperature split, the value ramp and the horizon warming; the silhouette
       stack composites its receding land over it.
       The ramp is widened from the old 0.02..-0.11 (6.5 deg) to 0.055..-0.14
       (11 deg) so the joint with the veiled dome above cannot read as an edge. */
    float bel = smoothstep( 0.055, -0.14, dir.y );
    if ( bel > 0.0 ) {
      vec3 gh = band;
      if ( uHzEnable > 0.5 ) gh = skHorizonStack( dir, gh, band, uKeyAz );
      col = mix( col, gh, bel );
    }
  }

  /* Ordered-free hash dither scaled by local luminance: a flat amplitude that
     hides banding in a bright daytime gradient is visible grain in a 0.015
     night sky, so it has to track brightness. Stable per pixel, so frames stay
     byte-identical. */
  float dlum = dot( col, vec3( 0.2126, 0.7152, 0.0722 ) );
  col += ( skHash21( gl_FragCoord.xy ) - 0.5 ) * uDither * ( 0.06 + dlum );
  col = max( col, vec3( 0.0 ) );

  gl_FragColor = vec4( col, 1.0 );

  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,L=`
uniform vec3 uSkHazeNear, uSkHazeSun, uSkHazeOpp, uSkSunTint, uSkSunDir;
uniform vec4 uSkFogA;   // x density, y heightFalloff, z baseY, w start
uniform vec4 uSkFogB;   // x maxOpacity, y inscatter, z anisotropy, w noiseAmp
uniform vec4 uSkFogC;   // x rampStart, y rampEnd, z nearScale, w hazeNeutralBase
uniform vec4 uSkAer;    // x aerStart, y aerEnd, z surfaceDesat, w hazeGain
uniform vec4 uSkAer2;   // x hazeChromaDrain, y sidePow, z resultChromaCeiling, w -
uniform float uSkTime;
uniform vec4 uSkCloudShade;  // x strength, y 1/worldSize, z windU, w windV
uniform vec2 uSkCloudCov;    // smoothstep thresholds derived from coverage
varying vec3 vSkWPos;

float skfHash21( vec2 p ) {
  vec3 p3 = fract( vec3( p.xyx ) * 0.1031 );
  p3 += dot( p3, p3.yzx + 33.33 );
  return fract( ( p3.x + p3.y ) * p3.z );
}
float skfNoise2( vec2 x ) {
  vec2 i = floor( x ), f = fract( x );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( skfHash21( i ), skfHash21( i + vec2( 1.0, 0.0 ) ), f.x ),
              mix( skfHash21( i + vec2( 0.0, 1.0 ) ), skfHash21( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
float skfHG( float c, float g ) {
  float g2 = g * g;
  return ( 1.0 - g2 ) / ( 12.566371 * pow( max( 1.0 + g2 - 2.0 * g * c, 1e-4 ), 1.5 ) );
}
/* Moving cloud shadow. Procedural on purpose: an extra sampler on every patched
   material overflows MAX_TEXTURE_IMAGE_UNITS on heavy splat-mapped terrain. */
float skfCloudShade( vec2 xz ) {
  vec2 q = xz * uSkCloudShade.y + vec2( uSkTime * uSkCloudShade.z, uSkTime * uSkCloudShade.w );
  vec2 w = vec2( skfNoise2( q * 0.63 + 3.17 ), skfNoise2( q * 0.63 + 8.71 ) ) - 0.5;
  q += w * 0.90;
  float n = skfNoise2( q ) * 0.52 + skfNoise2( q * 2.17 + 5.30 ) * 0.30 + skfNoise2( q * 4.41 + 1.70 ) * 0.18;
  return 1.0 - smoothstep( uSkCloudCov.x, uSkCloudCov.y, n ) * uSkCloudShade.x;
}
vec3 skApplyFog( vec3 color, vec3 wpos ) {
  vec3 delta = wpos - cameraPosition;
  float dist = length( delta );
  if ( dist < 1e-4 ) return color;
  vec3 dir = delta / dist;
  float ed = dist - uSkFogA.w;
  if ( ed <= 0.0 ) return color;

  float b = uSkFogA.y;
  float base = uSkFogA.x * exp( - b * ( cameraPosition.y - uSkFogA.z ) );
  float bd = b * dir.y;
  float tau = ( abs( bd ) > 1e-5 )
    ? base * ( 1.0 - exp( - clamp( bd * ed, -48.0, 48.0 ) ) ) / bd
    : base * ed;

  vec3 mid = cameraPosition + dir * ( uSkFogA.w + ed * 0.5 );
  float n = skfNoise2( mid.xz * 0.010 + vec2( uSkTime * 0.010, uSkTime * -0.0065 ) ) * 0.65
          + skfNoise2( mid.xz * 0.031 + vec2( -uSkTime * 0.017, uSkTime * 0.009 ) ) * 0.35;
  tau *= 1.0 + ( n - 0.5 ) * uSkFogB.w;

  /* DISTANCE GATE — the reason 60 m of depth used to collapse into one plane.
     A pure height-fog integral is nearly linear across the band an ARPG camera
     frames (33-82 m on the overworld rig): it delivered 17 % at the bottom of
     the frame and 45 % at the top, and since the haze colour sat at the same
     LEVEL as the lit ground, that 28-point spread changed nothing measurable.
     Squashing the near end (uSkFogC.z) and letting the far end run at full
     density turns the same curve into 7 % / 26 % / 56 % at 32 / 50 / 80 m,
     which is a value separation the eye reads as depth. */
  float ramp = smoothstep( uSkFogC.x, uSkFogC.y, dist );
  tau *= mix( uSkFogC.z, 1.0, ramp );
  tau = max( tau, 0.0 );

  /* Opacity ceiling. It used to sit at 0.80, which the height-fog integral
     reaches by ~80 m on this rig — so 80 m and 300 m resolved to IDENTICAL
     values and the far half of the frame was one plane. 0.93 keeps a sliver of
     the surface's own albedo alive at any range while leaving 80 m visibly short
     of the far plateau. The horizon stays readable because the far colour is
     keyed BELOW the sky it silhouettes against (HAZE_SUN / HAZE_OPP in bandState), not
     because the fog was starved. */
  float f = min( 1.0 - exp( - tau ), uSkFogB.x );

  /* ONE monotone ramp in view depth drives BOTH the haze colour and the chroma
     drain, so value and saturation cannot move independently of distance:
     value rises toward the horizon colour, saturation falls, always. */
  /* The shaping used to be a SECOND smoothstep on top of the first, which is a
     quintic in disguise and put the entire useful part of the curve outside the
     frame. MEASURED on the overworld rig, whose terrain spans 30-78 m of view
     depth: aer came out 0.002 / 0.034 / 0.144 at 30 / 50 / 80 m, so the haze
     colour never left uSkHazeNear anywhere on screen and the far target was
     decorative — the fog mix was arithmetically a no-op over the whole visible
     range, which is the real reason 20 m and 80 m read as the same plane.
     pow(.., 0.55) is still monotone in depth (so the value-up / chroma-down
     guarantee below is untouched) but front-loads the walk: 0.10 / 0.24 / 0.46 at
     the same three depths, reaching 0.89 by 145 m and 1.0 past 210 m, so 20 / 80 /
     300 m stay three distinct planes AND the two that are actually on screen
     separate. */
  float aer = pow( smoothstep( uSkAer.x, uSkAer.y, dist ), 0.55 );

  /* Haze colour, keyed to the sky's own horizon: near-field air is dim and
     biome-tinted, the far field converges on the skyline colour of THIS
     time-of-day and weather, split warm/cool about the key light so the fog is
     never one flat wash across the frame. */
  vec2 dl = normalize( vec2( dir.x, dir.z ) + vec2( 1e-5 ) );
  vec2 sl = normalize( vec2( uSkSunDir.x, uSkSunDir.z ) + vec2( 1e-5 ) );
  float side = clamp( dot( dl, sl ) * 0.5 + 0.5, 0.0, 1.0 );
  vec3 farHaze = mix( uSkHazeOpp, uSkHazeSun, pow( side, uSkAer2.y ) );
  vec3 fc = mix( uSkHazeNear, farHaze, aer ) * uSkAer.w;

  /* The haze loses chroma with distance too. Neutralising only the SURFACE (as
     before) meant the far plane converged on the haze's own saturation — an
     overcast ground haze measures sat 0.31, so 300 m of fog RAISED saturation
     instead of dropping it, which is the opposite of aerial perspective. */
  float drain = clamp( uSkFogC.w + ( 1.0 - uSkFogC.w ) * aer * uSkAer2.x, 0.0, 1.0 );
  fc = mix( fc, vec3( dot( fc, vec3( 0.2126, 0.7152, 0.0722 ) ) ), drain );
  fc += uSkSunTint * ( uSkFogB.y * skfHG( dot( dir, uSkSunDir ), uSkFogB.z ) );

  float lum = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) );
  color = mix( color, vec3( lum ), aer * uSkAer.z );

  vec3 mixed = mix( color, fc, f );

  /* CHROMA CEILING — the guarantee, not a tweak.
     Draining the surface and the haze separately still lets total saturation
     rise with distance whenever the two hues OPPOSE: a warm moor fogged toward a
     cool haze passes through neutral and comes out chromatic on the far side.
     Measured on the shipped rig: sat 0.260 at 20 m -> 0.058 at 80 m -> 0.079 at
     160 m. A single monotone ceiling applied to the RESULT cannot do that,
     whatever the two hues are, so saturation now falls at every range by
     construction. */
  float ml = dot( mixed, vec3( 0.2126, 0.7152, 0.0722 ) );
  return mix( vec3( ml ), mixed, 1.0 - aer * uSkAer2.z );
}
`,R=`varying vec3 vSkWPos;
`,z=`
#include <project_vertex>
{
  vec4 skWP = vec4( transformed, 1.0 );
  #ifdef USE_BATCHING
    skWP = batchingMatrix * skWP;
  #endif
  #ifdef USE_INSTANCING
    skWP = instanceMatrix * skWP;
  #endif
  vSkWPos = ( modelMatrix * skWP ).xyz;
}
`,B=`
#include <map_fragment>
if ( uSkCloudShade.x > 0.001 ) {
  diffuseColor.rgb *= skfCloudShade( vSkWPos.xz );
}
`,V=class{static id=`sky`;constructor(e){this.engine=e,this.enabled=!1,this.timeOfDay=.62,this._todTarget=.62,this._todBlend=1,this.weatherKey=`clear`,this.weatherIntensity=1,this.interior=!1,this.fogAmount=.4,this.biome=`moor`,this.state=null,this.sun={dir:j(0,1,0),position:j(0,120,0),color:new d(1,1,1),intensity:0,isNight:!1,moonDir:j(0,1,0),ambientSky:new d(.2,.25,.35),ambientGround:new d(.08,.07,.06),ambientIntensity:.4,fogColor:new d(.3,.33,.38)},this.cloudShadowWorldSize=150,this.cloudShadowMatrix=new o,this.cloudShadowOffset=new s,this.cloudShadowTexture=null,this.cloudShadowStrength=0,this._shadowScroll=.018,this._patched=new WeakSet,this._seen=new WeakSet,this._interiorUp=j(0,1,0),this._scanFrame=0,this._disposables=[],this._sunEmitKey=``,this._forceEmit=3,this._skyRadius=800,this._pmrem=null,this._envRT=null,this._tmpColor=[0,0,0],this._gnd=[0,0,0],this._keyAz=j(0,1,0),this._keyAz2=new s(0,-1),this._tmpV=j(),this._tmpV2=j(),this.band=null,this.sunInShot=0,this._offs=[]}async init(){let e=this.engine;try{let t=e.quality?.tier??`high`,i={low:[8,2],med:[12,3],high:[17,4],ultra:[22,5]}[t]??[17,4],o=new a(new Uint8Array([255,255,255,255]),1,1);o.needsUpdate=!0,o.name=`nona.whiteFallback`,this._white=o,this._disposables.push(o),this.fogU={uSkZenith:{value:j(.2,.26,.4)},uSkHorizonSun:{value:j(.44,.38,.34)},uSkHorizonOpp:{value:j(.24,.28,.38)},uSkGround:{value:j(.12,.13,.16)},uSkHazeNear:{value:j(.04,.043,.05)},uSkHazeSun:{value:j(.07,.068,.062)},uSkHazeOpp:{value:j(.046,.05,.058)},uSkSunTint:{value:j(.6,.5,.4)},uSkSunDir:{value:j(0,1,0)},uSkFogA:{value:new l(.005,.045,0,8)},uSkFogB:{value:new l(.93,.55,.72,.4)},uSkFogC:{value:new l(18,78,.24,.26)},uSkAer:{value:new l(16,210,.6,1)},uSkAer2:{value:new l(.45,1.35,.55,0)},uSkTime:{value:0},uSkCloudShade:{value:new l(0,1/this.cloudShadowWorldSize,.018,.011)},uSkCloudCov:{value:new s(.44,.59)}};let c=t===`low`?128:256;this._noise=T(c,v),this._noise.texture.anisotropy=Math.min(4,e.maxAniso??1),this._skyRadius=Math.max(200,(e.camera?.far??900)*1.6);let u=new r(1,48,24);this._disposables.push(u),this.skyMat=new n({name:`NonaSky`,vertexShader:F,fragmentShader:I,side:1,depthWrite:!1,depthTest:!0,fog:!1,defines:{CLOUD_STEPS:i[0],CLOUD_LIGHT_STEPS:i[1]},uniforms:{uSunDir:{value:j(0,1,0)},uMoonDir:{value:j(0,-1,0)},uBetaR:{value:j()},uBetaM:{value:j()},uTint:{value:j(1,1,1)},uSunE:{value:500},uMieG:{value:.8},uTwilight:{value:0},uTwilightGain:{value:1.8},uNight:{value:0},uMoonUp:{value:0},uDesat:{value:0},uTime:{value:0},uInterior:{value:0},uShowSunDisc:{value:1},uDither:{value:.01},uStarBright:{value:0},uMilkyWay:{value:0},uMoonSize:{value:.029},uMoonBright:{value:1},uSunSize:{value:.021},uSunDiscBright:{value:48},uSunUp:{value:0},uSunDiscColor:{value:j(1,.95,.86)},uBandHi:{value:j(.128,.122,.11)},uBandOpp:{value:j(.08,.085,.096)},uBandLo:{value:j(.032,.034,.039)},uBandGlow:{value:j(.03,.016,.008)},uBandStrat:{value:j(.885,.165,.085)},uBandCurve:{value:new l(.3,1/.85,1.35,.85)},uBandGlowW:{value:.115},uBandVeil:{value:.055},uBandVeilAmt:{value:.85},uKeyAz:{value:new s(0,-1)},uHzEnable:{value:1},uHzRock0:{value:j(.046,.044,.04)},uHzRock1:{value:j(.043,.041,.038)},uHzRock2:{value:j(.04,.038,.035)},uHzRim:{value:j(.055,.03,.016)},uHzFog:{value:.8},uHzRimGain:{value:.8},uHzMist:{value:.3},uHzSoft:{value:.0055},uHzSpill:{value:.3},uIntFloor:{value:j(.012,.01,.009)},uIntCeil:{value:j(.004,.004,.006)},uIntWarm:{value:j(.016,.009,.004)},uCloudTex:{value:this._noise.texture},uCloudLight:{value:j(2.6,2.5,2.3)},uCloudAmbTop:{value:j(.3,.34,.42)},uCloudAmbBot:{value:j(.1,.11,.15)},uCloudLightDir:{value:j(0,1,0)},uWind:{value:new s(.0011,6e-4)},uCloudCoverage:{value:.35},uCloudDensity:{value:.9},uCloudAbsorb:{value:2.8},uCloudPowder:{value:.7},uCloudScale:{value:.05},uCloudMieG:{value:.72},uCloudWarp:{value:.075},uCloudEnable:{value:1},uPlanetR:{value:6371},uShellBot:{value:6372.4},uShellTop:{value:6374.6},uMaxMarch:{value:62},uCloudHorizonFade:{value:.035}}}),this.skyMat.userData.skyNoFog=!0,this.mesh=new h(u,this.skyMat),this.mesh.name=`nona.skyDome`,this.mesh.scale.setScalar(this._skyRadius),this.mesh.frustumCulled=!1,this.mesh.renderOrder=90,this.mesh.matrixAutoUpdate=!0,this.mesh.userData.skyNoFog=!0,e.scene.add(this.mesh),this.rings=[],this._offs.push(e.bus.on(`scene:added`,e=>this._onSceneAdded(e)),e.bus.on(`weather:set`,e=>{e&&this.setWeather(e.kind??e.weather??this.weatherKey,e.intensity??1)}),e.bus.on(`sky:setTimeOfDay`,e=>this.setTimeOfDay(typeof e==`number`?e:e?.t??.5,!0))),e.scene.fog=null,this.enabled=!0,this._rebuild(!0),this.applyFogToScene(),this._buildEnvironment()}catch(e){throw console.error(`[sky] disabled —`,e),this.enabled=!1,e}}setTimeOfDay(e,t=!1){let n=(e%1+1)%1;return this._todTarget=n,t?(this.timeOfDay=n,this._todBlend=1,this._todFrom=n,this.enabled&&this._rebuild(!0)):(this._todFrom=this.timeOfDay,this._todBlend=0),this}setWeather(e,t=1){let n=typeof e==`string`&&C[e]?e:this.weatherKey;return this.weatherKey=n,this.weatherIntensity=M(t),this.enabled&&this._rebuild(!0),this}setInterior(e){return this.interior=!!e,this.enabled&&this._rebuild(!0),this}applyScenario(e,t){if(!this.enabled)return;let n=t?.env??{};this.biome=n.biome??this.biome,this.interior=!!n.interior,this.fogAmount=typeof n.fog==`number`?M(n.fog):this.fogAmount,typeof n.timeOfDay==`number`&&(this.timeOfDay=(n.timeOfDay%1+1)%1,this._todTarget=this.timeOfDay,this._todFrom=this.timeOfDay,this._todBlend=1),typeof n.weather==`string`&&(this.weatherKey=C[n.weather]?n.weather:`clear`),this._rebuild(!0),this.applyFogToScene(),this._buildEnvironment(),this._forceEmit=3}applyFog(e){if(!e||!this.enabled||this._patched.has(e)||e.userData?.skyNoFog||e.isShaderMaterial&&!e.userData?.skyFog||e.isRawShaderMaterial||e.blending!==void 0&&e.blending!==1||e.isSpriteMaterial||e.isPointsMaterial||e.isLineBasicMaterial)return e;this._patched.add(e);let t=this.fogU,n=e.onBeforeCompile;e.onBeforeCompile=function(e,r){try{typeof n==`function`&&n!==p.prototype.onBeforeCompile&&n.call(this,e,r)}catch{}if(!e.fragmentShader.includes(`#include <tonemapping_fragment>`)||!e.vertexShader.includes(`#include <project_vertex>`))return;Object.assign(e.uniforms,t),e.vertexShader=R+e.vertexShader.replace(`#include <project_vertex>`,z);let i=L+e.fragmentShader;i.includes(`#include <map_fragment>`)&&(i=i.replace(`#include <map_fragment>`,B)),i=i.replace(`#include <tonemapping_fragment>`,`gl_FragColor.rgb = skApplyFog( gl_FragColor.rgb, vSkWPos );
	#include <tonemapping_fragment>`),e.fragmentShader=i};let r=e.customProgramCacheKey;return e.customProgramCacheKey=function(){let e=``;try{e=typeof r==`function`?String(r.call(this)):``}catch{e=``}return`${e}|nona-fog-v1`},e.fog=!1,e.needsUpdate=!0,e}applyFogToScene(e){if(!this.enabled)return 0;let t=e??this.engine.scene,n=0,r=e=>{e&&!this._seen.has(e)&&(this._seen.add(e),this.applyFog(e),n++)};try{t.traverse(e=>{if(!e||e.userData?.skyNoFog)return;let t=e.material;if(t){if(Array.isArray(t))for(let e of t)r(e);else r(t)}})}catch{}return n}getCloudShadow(){return{texture:this.cloudShadowTexture??this._white,matrix:this.cloudShadowMatrix,offset:this.cloudShadowOffset,strength:this.cloudShadowStrength,worldSize:this.cloudShadowWorldSize,ownedBySky:this.enabled}}getSkyColor(e,t=new d){if(!this.state)return t.setRGB(.2,.24,.3);let n=O(this.state,e.x,e.y,e.z,this._tmpColor);return t.setRGB(n[0],n[1],n[2])}update(e,t){if(!this.enabled)return;let n=this.engine;if(this._todBlend<1){this._todBlend=Math.min(1,this._todBlend+e/1.2);let t=this._todFrom??this.timeOfDay,n=this._todTarget;n-t>.5?--n:t-n>.5&&(n+=1);let r=this._todBlend,i=r*r*(3-2*r);this.timeOfDay=(N(t,n,i)%1+1)%1,this._rebuild(!1)}let r=n.camera;if(this.skyMat.uniforms.uTime.value=t,this.fogU.uSkTime.value=t,r){let e=Math.max(200,r.far*1.6);Math.abs(e-this._skyRadius)>1&&(this._skyRadius=e,this.mesh.scale.setScalar(e)),this.mesh.position.copy(r.position),this._updateSunInShot(r)}let i=1/this.cloudShadowWorldSize,a=this._shadowScroll,o=t*a*.62,s=t*a;this.cloudShadowOffset.set(o,s),this.cloudShadowMatrix.set(i,0,o,0,i,s,0,0,1),(this._scanFrame=(this._scanFrame+1)%12)==0&&this.applyFogToScene(),this._emitSun()}resize(){}_updateSunInShot(e){let t=this.state;if(!t||this.interior){this.sunInShot=0;return}let n=this._computeLight(t).isNight?t.moonDir:t.sunDir,r=this._tmpV.copy(e.position).addScaledVector(n,Math.min(e.far*.5,400));if(this._tmpV2.copy(r).applyMatrix4(e.matrixWorldInverse).z>-e.near){this.sunInShot=0;return}r.project(e);let i=(1-M((Math.abs(r.x)-.85)/.45))*(1-M((Math.abs(r.y)-.85)/.45));this.sunInShot=i*i*(3-2*i);let a=this.skyMat.uniforms.uBandGlowW;a&&(a.value=N(.085,.145,this.band?.lowSun??0)*N(1,1.45,this.sunInShot))}fogProbe({dists:n=[20,80,300],albedo:r=[.055,.048,.04],dir:a=null}={}){if(!this.enabled)return null;let o=this.engine,s=o.camera;if(!s)return null;let l=n.length,d=(a?a.clone():s.getWorldDirection(new g)).normalize(),p=null,_=null,v=null,y=null;try{let a=new Float32Array(l*6*3),b=new Float32Array(l*6*3);for(let e=0;e<l;e++){let t=e/l*2-1,r=(e+1)/l*2-1,i=[[t,-1],[r,-1],[r,1],[t,-1],[r,1],[t,1]],o=d.clone().multiplyScalar(n[e]).add(s.position);for(let t=0;t<6;t++){let n=(e*6+t)*3;a[n]=i[t][0],a[n+1]=i[t][1],a[n+2]=0,b[n]=o.x,b[n+1]=o.y,b[n+2]=o.z}}v=new m,v.setAttribute(`position`,new u(a,3)),v.setAttribute(`probeWPos`,new u(b,3)),y=new f({vertexShader:`precision highp float;
attribute vec3 position;
attribute vec3 probeWPos;
varying vec3 vSkWPos;
void main() { vSkWPos = probeWPos; gl_Position = vec4( position, 1.0 ); }`,fragmentShader:`precision highp float;
// RawShaderMaterial gets no prefix, so the built-in the fog chunk relies on has
// to be declared here. WebGLRenderer still fills it from camera.matrixWorld.
uniform vec3 cameraPosition;
uniform vec3 uProbeAlbedo;
${L}
void main() { gl_FragColor = vec4( skApplyFog( uProbeAlbedo, vSkWPos ), 1.0 ); }`,uniforms:Object.assign({uProbeAlbedo:{value:new g(r[0],r[1],r[2])}},this.fogU),depthTest:!1,depthWrite:!1}),_=new h(v,y),_.frustumCulled=!1,p=new c(l,1,{type:t,format:i,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1});let x=new e;x.add(_);let S=o.renderer.getRenderTarget(),C=o.renderer.toneMapping;o.renderer.toneMapping=0,o.renderer.setRenderTarget(p),o.renderer.render(x,s);let w=new Float32Array(l*4);o.renderer.readRenderTargetPixels(p,0,0,l,1,w),o.renderer.setRenderTarget(S),o.renderer.toneMapping=C;let T=[];for(let e=0;e<l;e++){let t=w[e*4],r=w[e*4+1],i=w[e*4+2],a=Math.max(t,r,i),o=Math.min(t,r,i);T.push({dist:n[e],rgb:[t,r,i],luma:.2126*t+.7152*r+.0722*i,sat:a>1e-7?(a-o)/a:0})}return T}catch(e){return console.warn(`[sky] fogProbe failed —`,e?.message??e),null}finally{try{p?.dispose(),v?.dispose(),y?.dispose()}catch{}}}_onSceneAdded(e){if(!this.enabled)return;let t=e?.isObject3D?e:e?.object?.isObject3D?e.object:e?.target?.isObject3D?e.target:e?.mesh?.isObject3D?e.mesh:null;this.applyFogToScene(t??void 0)}_rebuild(e){let t=D(this.timeOfDay,this.weatherKey,{interior:this.interior});this.state=t;let n=t.w,r=this.skyMat.uniforms,i=this.weatherIntensity;r.uSunDir.value.copy(t.sunDir),r.uMoonDir.value.copy(t.moonDir),r.uBetaR.value.set(t.betaR[0],t.betaR[1],t.betaR[2]),r.uBetaM.value.set(t.betaM[0],t.betaM[1],t.betaM[2]),r.uSunE.value=t.sunE,r.uMieG.value=t.mieG,r.uTwilight.value=t.twilight,r.uTwilightGain.value=t.twilightGain,r.uNight.value=t.night,r.uMoonUp.value=t.moonUp,r.uDesat.value=t.desat*i,r.uTint.value.set(N(1,n.tint[0],i),N(1,n.tint[1],i),N(1,n.tint[2],i)),r.uInterior.value=+!!this.interior,r.uSunUp.value=t.sunUp;let a=M(n.cloudCoverage*i);r.uStarBright.value=t.night*(1-a*.55)*!this.interior,r.uMilkyWay.value=.055*t.night*(1-a*.75),r.uMoonBright.value=1*(1-a*.35);let o=A(t),s=1-M((t.sunDir.y+.05)/.35);r.uSunDiscColor.value.set(o[0],o[1],o[2]),r.uSunDiscBright.value=48*N(1,.35,s)*N(1,n.sunMul,.5);let c=M(N(.18,n.cloudCoverage,i));r.uCloudCoverage.value=c,r.uCloudDensity.value=N(.7,n.cloudDensity,i),r.uCloudAbsorb.value=N(2.4,n.cloudAbsorb,i),r.uCloudPowder.value=n.cloudPowder,r.uCloudEnable.value=+!this.interior,r.uShowSunDisc.value=+!this.interior,r.uShellTop.value=6372.4+N(1.4,3.2,n.cloudTop);let l=n.cloudSpeed*.35*N(.5,1,i);r.uWind.value.set(l*.82,l*.48),this._shadowScroll=N(.01,.03,M(n.cloudSpeed/.0135));let u=this._computeLight(t).isNight;r.uCloudLightDir.value.copy(u?t.moonDir:t.sunDir);let d=N(.3,1,t.lightUp)*N(1,n.sunMul,.55);if(u)r.uCloudLight.value.set(.3,.36,.52).multiplyScalar(.55+t.moonUp*.7),r.uCloudAmbTop.value.set(.022,.028,.048),r.uCloudAmbBot.value.set(.01,.012,.022);else{r.uCloudLight.value.set(o[0],o[1],o[2]).multiplyScalar(2.85*d);let e=O(t,0,1,0,[0,0,0]);r.uCloudAmbTop.value.set(e[0]*1.35+.05,e[1]*1.35+.06,e[2]*1.35+.09),r.uCloudAmbBot.value.set(e[0]*.42+.012,e[1]*.42+.014,e[2]*.45+.022)}r.uCloudMieG.value=N(.62,.8,1-t.desat),this._rebuildFog(t),r.uHzEnable.value=+!this.interior,r.uHzFog.value=M(.62+(n.fogMul-1)*.11+this.fogAmount*.16),r.uHzMist.value=M(.2+this.fogAmount*.24+(n.fogMul-1)*.06),r.uHzSoft.value=N(.0038,.0115,M(this.fogAmount*.7+(n.fogMul-1)*.26)),r.uHzSpill.value=N(.06,.16,M(this.fogAmount*.8+(n.fogMul-1)*.22)),r.uHzRimGain.value=N(.1,.95,t.lightUp)*N(1,n.sunMul,.6),this.mesh.visible=!0,e&&this._rebuildCloudShadow(c,n),this.cloudShadowStrength=this.interior?0:M(n.shadowStrength*i*N(.1,1,t.lightUp));let f=this.fogU.uSkCloudShade.value;f.x=this.cloudShadowStrength,f.y=1/this.cloudShadowWorldSize,f.z=this._shadowScroll*.62,f.w=this._shadowScroll;let p=.5+(.5-c)*.42;this.fogU.uSkCloudCov.value.set(p-.075,p+.075)}_rebuildFog(e){let t=this.fogU,n=this.skyMat.uniforms,r=e.w,i=this._computeLight(e),a=this._keyAz.set(i.dir.x,.04,i.dir.z);a.lengthSq()<1e-6&&a.set(0,1,0),a.normalize();let o=O(e,0,1,0,[0,0,0]),s=O(e,a.x,a.y,a.z,[0,0,0]),c=O(e,-a.x,a.y,-a.z,[0,0,0]),l=P[this.biome]??P.default,u=[(s[0]+c[0]+2*o[0])*.25,(s[1]+c[1]+2*o[1])*.25,(s[2]+c[2]+2*o[2])*.25],d=(u[0]+u[1]+u[2])/3,f=this._keyAz2;if(f.set(a.x,a.z),f.lengthSq()<1e-9?f.set(0,-1):f.normalize(),n.uKeyAz.value.copy(f),this.interior){let e=N(.014,.042,this.fogAmount),n=this.biome===`hell`?[.055,.026,.016]:[.03,.026,.024];t.uSkZenith.value.set(n[0]*.55,n[1]*.55,n[2]*.62),t.uSkHorizonSun.value.set(n[0],n[1],n[2]),t.uSkHorizonOpp.value.set(n[0]*.72,n[1]*.74,n[2]*.86),t.uSkGround.value.set(n[0]*.5,n[1]*.48,n[2]*.52),t.uSkSunTint.value.set(.1,.055,.022),t.uSkFogA.value.set(e,.055,0,9),t.uSkFogB.value.set(.985,.06,.45,.55),t.uSkFogC.value.set(0,1,1,0),t.uSkAer.value.set(0,1,0,1),t.uSkAer2.value.set(0,1,0,0);let r=[n[0]*.62,n[1]*.6,n[2]*.64];t.uSkHazeNear.value.set(r[0],r[1],r[2]),t.uSkHazeSun.value.set(r[0],r[1],r[2]),t.uSkHazeOpp.value.set(r[0],r[1],r[2])}else{let f=w(e,a,{biomeHaze:l,fogAmount:this.fogAmount,weatherIntensity:this.weatherIntensity});this.band=f,n.uBandHi.value.set(f.hi[0],f.hi[1],f.hi[2]),n.uBandOpp.value.set(f.opp[0],f.opp[1],f.opp[2]),n.uBandLo.value.set(f.lo[0],f.lo[1],f.lo[2]),n.uBandGlow.value.set(f.glow[0],f.glow[1],f.glow[2]),n.uHzRock0.value.set(f.rock[0][0],f.rock[0][1],f.rock[0][2]),n.uHzRock1.value.set(f.rock[1][0],f.rock[1][1],f.rock[1][2]),n.uHzRock2.value.set(f.rock[2][0],f.rock[2][1],f.rock[2][2]),n.uHzRim.value.set(f.rim[0],f.rim[1],f.rim[2]);let p=M(this.fogAmount),m=N(1,r.fogMul,this.weatherIntensity);n.uBandCurve.value.set(.3,1/.85,1.35,N(.92,.74,p)),n.uBandGlowW.value=N(.085,.145,f.lowSun),n.uBandStrat.value.set(.885,N(.135,.185,p),.085),n.uBandVeil.value=N(.045,.075,M((m-1)/1.6)),n.uBandVeilAmt.value=M(N(.78,.92,M((m-1)/1.6)));let h=N(.0055,.028,this.fogAmount)*m*1.95;t.uSkFogA.value.set(h,r.fogFall,0,6),t.uSkZenith.value.set(o[0],o[1],o[2]),t.uSkHorizonSun.value.set(s[0],s[1],s[2]),t.uSkHorizonOpp.value.set(c[0],c[1],c[2]);let g=i.isNight?.011*e.moonUp:0,_=[.55,.66,1];for(let e=0;e<3;e++)this._gnd[e]=N(l[e]*d*2.6,u[e]*.85,.5)*.25+g*_[e];if(t.uSkGround.value.set(this._gnd[0],this._gnd[1],this._gnd[2]),t.uSkHazeNear.value.set(f.hazeNear[0],f.hazeNear[1],f.hazeNear[2]),t.uSkHazeSun.value.set(f.hazeSun[0],f.hazeSun[1],f.hazeSun[2]),t.uSkHazeOpp.value.set(f.hazeOpp[0],f.hazeOpp[1],f.hazeOpp[2]),i.isNight){let n=.055*e.moonUp;t.uSkSunTint.value.set(n*.55,n*.68,n),t.uSkFogB.value.set(.955,.9,.62,.42)}else{let n=k(e,{y:Math.max(e.sunDir.y,0)}),i=r.fogInscatter*N(.1,1,e.lightUp)*(1-e.desat*.5);t.uSkSunTint.value.set(n[0]*.55,n[1]*.42,n[2]*.3),t.uSkFogB.value.set(.93,i*.45,.76,.42)}t.uSkFogC.value.set(N(28,20,p),N(100,80,p),M(N(.46,.36,p)),M(.1+.12*p)),t.uSkAer.value.set(N(22,15,p),N(240,190,p),M(.14+.2*p+.06*(m-1)),N(.94,1.06,p)),t.uSkAer2.value.set(M(.1+.1*p),1.35,M(.09+.07*p+.03*(m-1)),0)}t.uSkSunDir.value.copy(this.interior?this._interiorUp:i.dir)}_rebuildCloudShadow(e,t){try{let n=`${e.toFixed(3)}|${t.cloudDensity.toFixed(2)}`;if(this._shadowKey===n&&this.cloudShadowTexture)return;this._shadowKey=n;let r=this.cloudShadowTexture,i=E(this._noise,e,1);i.anisotropy=Math.min(4,this.engine.maxAniso??1),this.cloudShadowTexture=i,r&&r.dispose(),this.engine.bus.emit(`sky:cloudShadow`,this.getCloudShadow())}catch(e){console.warn(`[sky] cloud shadow build failed —`,e?.message??e)}}_computeLight(e){let t=e.w,n=this.weatherIntensity,r=N(1,1-M(t.cloudCoverage)*.45,n),i=3.25*e.lightUp**1.35*N(1,t.sunMul,n)*r,a=.26*e.moonUp*r,o=a>i,s=this._light??={dir:j(0,1,0),col:[1,1,1],intensity:0,isNight:!1};if(s.isNight=o,s.intensity=this.interior?0:o?a:i,o)s.dir.copy(e.moonDir),s.col[0]=.56,s.col[1]=.66,s.col[2]=1;else{s.dir.copy(e.sunDir);let t=A(e);s.col[0]=t[0],s.col[1]=t[1],s.col[2]=t[2]}let c=o?.075:.055;return s.dir.y<c&&(s.dir.y=c,s.dir.normalize()),s}_emitSun(){let e=this.state;if(!e)return;let t=this._computeLight(e),n=t.isNight,r=this.sun.dir;r.copy(t.dir),this.sun.position.copy(r).multiplyScalar(140),this.sun.color.setRGB(t.col[0],t.col[1],t.col[2]),this.sun.intensity=t.intensity,this.sun.isNight=n,this.sun.moonDir.copy(e.moonDir);let i=t.col[0],a=t.col[2],o=t.intensity,s=this.fogU.uSkZenith.value,c=this.fogU.uSkGround.value;this.sun.ambientSky.setRGB(s.x,s.y,s.z),this.sun.ambientGround.setRGB(c.x,c.y,c.z),this.sun.ambientIntensity=this.interior?.16:N(.3,1.05,e.sunUp)*N(1,1.35,e.desat);let l=this.fogU.uSkHorizonSun.value,u=this.fogU.uSkGround.value,d=.3,f=.022;this.sun.fogColor.setRGB(u.x*d+l.x*f,u.y*d+l.y*f,u.z*d+l.z*f);let p=`${r.x.toFixed(3)},${r.y.toFixed(3)},${r.z.toFixed(3)},${o.toFixed(3)},${i.toFixed(3)},${a.toFixed(3)}`;(p!==this._sunEmitKey||this._forceEmit>0)&&(this._sunEmitKey=p,this._forceEmit>0&&this._forceEmit--,this.engine.bus.emit(`sky:sun`,this.sun))}_buildEnvironment(){let t=this.engine;if((t.quality?.tier??`high`)===`low`)return;let n=t.scene;if(this.interior)n.environment===this._envTex&&(n.environment=null);else try{this._pmrem||=new _(t.renderer);let r=new e,i=new h(this.mesh.geometry,this.skyMat);i.scale.setScalar(900),i.frustumCulled=!1,r.add(i);let a=this.skyMat.uniforms.uShowSunDisc.value;this.skyMat.uniforms.uShowSunDisc.value=0;let o=this._pmrem.fromScene(r,.03,1,4e3);this.skyMat.uniforms.uShowSunDisc.value=a,r.remove(i);let s=this._envTex;this._envRT&&this._envRT.dispose(),this._envRT=o,this._envTex=o.texture,this.environmentTexture=o.texture,n.environment&&n.environment!==s||(n.environment=o.texture),t.bus.emit(`sky:env`,{texture:o.texture})}catch(e){console.warn(`[sky] environment probe skipped —`,e?.message??e)}}dispose(){for(let e of this._offs)try{e?.()}catch{}this._offs.length=0;try{this.mesh&&this.engine.scene.remove(this.mesh);for(let e of this.rings??[])this.engine.scene.remove(e.mesh),e.mat.dispose();this.skyMat?.dispose();for(let e of this._disposables)try{e.dispose?.()}catch{}this.cloudShadowTexture?.dispose(),this._envRT&&this._envRT.dispose(),this._pmrem?.dispose(),this.engine.scene.environment===this._envTex&&(this.engine.scene.environment=null)}catch{}this.enabled=!1}};export{V as Sky};