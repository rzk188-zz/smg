import{$ as e,B as t,K as n,Kn as r,Nn as i,On as a,Pt as o,Q as s,Rn as c,S as l,W as u,er as d,k as f,nr as p,o as m,ot as h,p as g,s as _,tr as v,vn as y}from"./three.core-C--5OK1a.js";import{a as b,n as x,r as S}from"./index-lx3R796n.js";var C=8,w=.05,ee={low:.28,med:.55,high:.8,ultra:1},T={rain:3200,splash:160,snow:2400,ash:1200,ember:560,dust:480,fog:14},E=[{frac:.26,half:[15,13,15],fall:[7.5,10.5],width:[.03,.046],alpha:[.115,.19]},{frac:.38,half:[26,13,26],fall:[8.5,12],width:[.02,.03],alpha:[.08,.13]},{frac:.36,half:[40,14,40],fall:[9.5,13],width:[.013,.021],alpha:[.045,.085]}],D={snow:{half:[30,13,30],lift:7.5},ash:{half:[28,12,28],lift:6.5},ember:{half:[24,9.5,24],lift:4.6},dust:{half:[15,4.6,15],lift:2.7}},O={none:{rain:0,snow:0,ash:0,ember:0,fog:.85,wet:.06,snowAcc:0,lightning:0,wind:.55,dir:.35},clear:{rain:0,snow:0,ash:0,ember:0,fog:.75,wet:.05,snowAcc:0,lightning:0,wind:1.05,dir:.2},fair:{rain:0,snow:0,ash:0,ember:0,fog:.8,wet:.06,snowAcc:0,lightning:0,wind:1.3,dir:.55},overcast:{rain:0,snow:0,ash:.06,ember:0,fog:1.25,wet:.3,snowAcc:0,lightning:0,wind:2.2,dir:.8},mist:{rain:0,snow:0,ash:0,ember:0,fog:1.7,wet:.42,snowAcc:0,lightning:0,wind:.7,dir:.1},rain:{rain:.8,snow:0,ash:0,ember:0,fog:1.15,wet:1,snowAcc:0,lightning:.7,wind:2.6,dir:1.1},storm:{rain:1,snow:0,ash:0,ember:0,fog:1.3,wet:1,snowAcc:0,lightning:1,wind:4.1,dir:1.55},snow:{rain:0,snow:.9,ash:0,ember:0,fog:1.1,wet:.28,snowAcc:1,lightning:0,wind:1.6,dir:.75},ember:{rain:0,snow:0,ash:.85,ember:.9,fog:1.05,wet:0,snowAcc:0,lightning:0,wind:1.35,dir:.3},ash:{rain:0,snow:0,ash:1,ember:.22,fog:1,wet:0,snowAcc:0,lightning:0,wind:1.2,dir:.3}},k={thunder:`storm`,drizzle:`rain`,showers:`rain`,sleet:`snow`,blizzard:`snow`,fog:`mist`,haze:`mist`,cloudy:`overcast`,sunny:`clear`,ashfall:`ash`,hellfire:`ember`,off:`none`},A=new v,j=new v,M=new g,N=(e,t,n)=>e<t?t:e>n?n:e,P=e=>e<0?0:e>1?1:e,F=(e,t,n)=>e+(t-e)*n,I=`
#define WLIGHTS ${C}
uniform float uTime;
uniform vec3  uCentre;
uniform vec3  uCamPos;
uniform vec2  uResolution;
uniform vec2  uNearFar;
uniform vec3  uWind;
uniform float uFlash;
uniform float uSoftOn;
uniform sampler2D uDepth;
uniform vec4  uLightPos[WLIGHTS];   // xyz world position, w cutoff radius
uniform vec3  uLightCol[WLIGHTS];   // linear colour * intensity * LIGHT_UNIT
uniform vec4  uLightDir[WLIGHTS];   // xyz cone axis, w cos(outer) (< -0.5 = omni)

/* integer-free float hash: no transcendentals, identical on every driver */
float wHash(float n){ n = fract(n * 0.1031); n *= n + 33.33; n *= n + n; return fract(n); }

/* Anchor a world-space path into the cell surrounding the camera. The particle
   keeps a real world trajectory; only its cell image jumps, one cell at a time,
   outside the visible region. */
vec3 wrapCell(vec3 world, vec3 centre, vec3 halfExt){
  vec3 d = world - centre;
  d = mod(d + halfExt, 2.0 * halfExt) - halfExt;
  return centre + d;
}

vec3 gatherLight(vec3 p, int count){
  vec3 sum = vec3(0.0);
  for (int i = 0; i < WLIGHTS; i++){
    if (i >= count) break;
    vec3 dl = uLightPos[i].xyz - p;
    float d2 = dot(dl, dl);
    float r = uLightPos[i].w;
    float att = 1.0 / (1.0 + d2 * 0.55);
    att *= 1.0 - smoothstep(r * r * 0.30, r * r, d2);
    float cone = 1.0;
    if (uLightDir[i].w > -0.5){
      float cd = dot(uLightDir[i].xyz, -normalize(dl + vec3(1e-5)));
      cone = smoothstep(uLightDir[i].w, mix(uLightDir[i].w, 1.0, 0.42), cd);
    }
    sum += uLightCol[i] * (att * cone);
  }
  return sum;
}

/* camera basis straight out of the view matrix — no extra uniforms */
vec3 camRight(){ return vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); }
vec3 camUp(){    return vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); }
`,L=`
uniform float uSoftK;              // 1 / soft distance in metres
float softFade(float viewDist){
  if (uSoftOn < 0.5) return 1.0;
  vec2 duv = gl_FragCoord.xy / uResolution;
  float dz = texture2D(uDepth, duv).x;
  if (dz >= 0.999999) return 1.0;
  float vz = (uNearFar.x * uNearFar.y) / ((uNearFar.y - uNearFar.x) * dz - uNearFar.y);
  return clamp((-vz - viewDist) * uSoftK, 0.0, 1.0);
}
`,te=`
${I}
attribute vec4 aBase;    // xyz world seed position, w phase
attribute vec4 aParam;   // fall speed, streak length, width, alpha
attribute vec4 aVol;     // wrap half-extents, w shell index
uniform float uFall;
uniform float uSlant;
uniform float uYLift;
varying vec2  vUv;
varying float vAlpha;
varying vec3  vLit;
varying float vDist;

void main(){
  vec3 vel = vec3(uWind.x * uSlant, -aParam.x * uFall, uWind.z * uSlant);
  vec3 path = aBase.xyz + vel * uTime;
  vec3 centre = vec3(uCentre.x, uCentre.y + uYLift, uCentre.z);
  vec3 wp = wrapCell(path, centre, aVol.xyz);

  vec3 toCam = uCamPos - wp;
  float dist = length(toCam);
  toCam /= max(dist, 1e-4);
  vec3 dir = normalize(vel);
  vec3 side = cross(dir, toCam);
  float sl = length(side);
  side = sl > 1e-4 ? side / sl : camRight();

  /* stretch along velocity: uv.y 0 = leading head, 1 = trailing tail */
  vec3 offset = side * (position.x * aParam.z) - dir * ((uv.y - 0.5) * aParam.y);
  vec3 world = wp + offset;

  vUv = uv;
  vLit = gatherLight(wp, WLIGHTS);
  /* thin out the very near field so drops never smear across the lens */
  float near = smoothstep(1.2, 4.0, dist);
  float far = 1.0 - smoothstep(aVol.x * 1.35, aVol.x * 2.0, dist);
  vAlpha = aParam.w * near * far;

  vec4 mv = viewMatrix * vec4(world, 1.0);
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`,R=`
${I}
${L}
uniform vec3  uTint;
uniform float uOpacity;
varying vec2  vUv;
varying float vAlpha;
varying vec3  vLit;
varying float vDist;

void main(){
  /* rounded cross-section: a hard-edged rectangle is what makes cheap rain read
     as a screensaver, so the width falls off like a cylinder */
  float across = 1.0 - abs(vUv.x - 0.5) * 2.0;
  float shape = pow(max(across, 0.0), 1.35);
  float along = pow(1.0 - vUv.y, 1.25);
  float a = shape * along * vAlpha * uOpacity * softFade(vDist);
  if (a <= 0.0015) discard;
  vec3 col = uTint * (1.0 + uFlash * 3.5) + vLit * 1.25;
  gl_FragColor = vec4(col, a);
}
`,z=`
${I}
attribute vec4 aRip;     // xyz ground point, w start time
attribute vec4 aRipN;    // xyz surface normal, w size scale
uniform float uLife;
uniform float uMaxR;
varying vec2  vQ;
varying float vAge;
varying vec3  vLit;
varying float vDist;

void main(){
  vAge = (uTime - aRip.w) / uLife;
  if (aRip.w < -0.5 || vAge < 0.0 || vAge > 1.0){
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);   // clipped
    vQ = vec2(0.0); vLit = vec3(0.0); vDist = 1.0;
    return;
  }
  vec3 n = normalize(aRipN.xyz);
  vec3 t = cross(vec3(1.0, 0.0, 0.0), n);
  float tl = length(t);
  t = tl > 1e-3 ? t / tl : vec3(0.0, 0.0, 1.0);
  vec3 b = cross(n, t);

  float R = uMaxR * aRipN.w;
  vQ = position.xy * 2.0;
  vec3 world = aRip.xyz + n * 0.012 + (t * position.x + b * position.y) * (R * 2.2);
  vLit = gatherLight(aRip.xyz, WLIGHTS);
  vec4 mv = viewMatrix * vec4(world, 1.0);
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`,B=`
${I}
${L}
uniform vec3  uTint;
uniform float uOpacity;
varying vec2  vQ;
varying float vAge;
varying vec3  vLit;
varying float vDist;

void main(){
  float r = length(vQ);
  if (r > 1.0) discard;
  float u = clamp(vAge, 0.0, 1.0);
  float ring = sqrt(u) * 0.92;
  float w = 0.055 + 0.16 * u;
  float d = (r - ring) / w;
  float crest = exp(-d * d);
  /* the impact itself: a tight bright kick in the first few frames */
  float pop = exp(-r * r * 26.0) * (1.0 - smoothstep(0.0, 0.16, u));
  float fade = (1.0 - u) * (1.0 - u);
  float a = (crest * fade * 0.85 + pop * 0.9) * uOpacity * softFade(vDist);
  if (a <= 0.0015) discard;
  vec3 col = uTint * (1.0 + uFlash * 2.5) + vLit * 1.9;
  gl_FragColor = vec4(col, a);
}
`,V=`
${I}
attribute vec4 aBase;    // xyz world seed position, w phase
attribute vec4 aParam;   // fall speed, size, spin, alpha
uniform vec3  uHalf;
uniform float uYLift;
uniform float uSway;
uniform float uSpin;
uniform float uDrift;
varying vec2  vUv;
varying float vAlpha;
varying vec3  vLit;
varying float vDist;

void main(){
  float ph = aBase.w * 6.2831853;
  vec3 vel = vec3(uWind.x * uDrift, -aParam.x, uWind.z * uDrift);
  vec3 path = aBase.xyz + vel * uTime;
  /* lateral sway: a flake never falls straight, it slides off its own edges */
  path.x += sin(uTime * (0.55 + aParam.z * 0.6) + ph) * uSway;
  path.z += cos(uTime * (0.47 + aParam.z * 0.5) + ph * 1.7) * uSway * 0.85;
  path.y += sin(uTime * (0.9 + aParam.z) + ph * 2.3) * uSway * 0.12;

  vec3 centre = vec3(uCentre.x, uCentre.y + uYLift, uCentre.z);
  vec3 wp = wrapCell(path, centre, uHalf);

  float ang = uTime * aParam.z * uSpin + ph;
  vec2 q = position.xy * aParam.y;
  q.y *= mix(0.22, 1.0, abs(cos(ang * 0.77)));      // tumbling edge-on squash
  float c = cos(ang), s = sin(ang);
  q = mat2(c, -s, s, c) * q;
  vec3 world = wp + camRight() * q.x + camUp() * q.y;

  vUv = uv;
  vLit = gatherLight(wp, WLIGHTS);
  float dist = length(uCamPos - wp);
  vAlpha = aParam.w * smoothstep(0.8, 3.0, dist) * (1.0 - smoothstep(uHalf.x * 1.3, uHalf.x * 1.9, dist));

  vec4 mv = viewMatrix * vec4(world, 1.0);
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`,H=`
${I}
${L}
uniform vec3  uTint;
uniform float uOpacity;
uniform float uLightMul;
uniform float uStar;
varying vec2  vUv;
varying float vAlpha;
varying vec3  vLit;
varying float vDist;

void main(){
  vec2 c = vUv * 2.0 - 1.0;
  float r = length(c);
  if (r > 1.0) discard;
  float body = 1.0 - smoothstep(0.18, 1.0, r);
  if (uStar > 0.001){
    float lob = 1.0 + uStar * cos(atan(c.y, c.x) * 6.0);
    body *= mix(1.0, lob, 0.55);
  }
  float a = body * vAlpha * uOpacity * softFade(vDist);
  if (a <= 0.0015) discard;
  vec3 col = uTint * (0.55 + uFlash * 2.0) + vLit * uLightMul;
  gl_FragColor = vec4(col * a, a);   // premultiplied: flakes occlude as well as glow
}
`,U=`
${I}
attribute vec4 aBase;    // xyz world seed position, w phase
attribute vec4 aParam;   // rise speed, size, 1/life, turbulence
uniform vec3  uHalf;
uniform float uYLift;
varying vec2  vUv;
varying float vAge;
varying float vHeat;
varying float vDist;

void main(){
  float tt = uTime * aParam.z + aBase.w;
  float cyc = floor(tt);
  vAge = fract(tt);

  /* re-roll the launch offset every life so the same spark never retraces */
  float h1 = wHash(cyc * 1.73 + aBase.w * 37.1);
  float h2 = wHash(cyc * 2.19 + aBase.w * 61.7 + 9.3);
  vec3 jitter = (vec3(h1, 0.0, h2) - 0.5) * 7.0;

  float rise = aParam.x * vAge / max(aParam.z, 1e-4);
  vec3 path = aBase.xyz + jitter + vec3(uWind.x * 0.35, 0.0, uWind.z * 0.35) * (vAge / max(aParam.z, 1e-4));
  /* turbulence: two decorrelated lobes, amplitude growing as the spark climbs */
  float turb = aParam.w * (0.35 + vAge);
  float ph = aBase.w * 6.2831853 + cyc;
  path.x += sin(uTime * 1.9 + ph) * turb + sin(uTime * 4.3 + ph * 2.7) * turb * 0.4;
  path.z += cos(uTime * 1.7 + ph * 1.3) * turb + cos(uTime * 3.9 + ph * 3.1) * turb * 0.4;

  vec3 centre = vec3(uCentre.x, uCentre.y + uYLift, uCentre.z);
  vec3 wp = wrapCell(vec3(path.x, path.y, path.z), centre, uHalf);
  wp.y += rise;

  /* cooling: white-hot at birth, blood red at death */
  vHeat = 1.0 - pow(vAge, 0.65);

  float sz = aParam.y * (0.55 + 0.45 * sin(vAge * 3.14159));
  vec3 right = camRight() * (position.x * sz);
  vec3 up = camUp() * (position.y * sz * (1.0 + aParam.x * 0.16));
  vec3 world = wp + right + up;

  vUv = uv;
  vec4 mv = viewMatrix * vec4(world, 1.0);
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`,W=`
${I}
${L}
uniform vec3  uHot;
uniform vec3  uCool;
uniform float uOpacity;
uniform float uGlow;
varying vec2  vUv;
varying float vAge;
varying float vHeat;
varying float vDist;

void main(){
  vec2 c = vUv * 2.0 - 1.0;
  float r2 = dot(c, c);
  if (r2 > 1.0) discard;
  float core = exp(-r2 * 26.0);
  float halo = exp(-r2 * 4.2);
  float life = smoothstep(0.0, 0.07, vAge) * (1.0 - smoothstep(0.55, 1.0, vAge));
  float a = (core * 1.0 + halo * 0.30) * life * uOpacity * softFade(vDist);
  if (a <= 0.0015) discard;
  vec3 col = mix(uCool, uHot, vHeat) * (uGlow * (0.45 + 0.55 * vHeat));
  gl_FragColor = vec4(col, a);
}
`,G=`
${I}
attribute vec4 aBase;    // xyz world seed position, w phase
attribute vec4 aParam;   // size, orbit radius, orbit rate, alpha
uniform vec3  uHalf;
uniform float uYLift;
uniform float uGate;
uniform float uPeak;
uniform float uLightMul;
uniform float uAngular;
varying vec2  vUv;
varying float vAlpha;
varying vec3  vCol;
varying float vDist;

void main(){
  float ph = aBase.w * 6.2831853;
  float k = aParam.z;
  /* three decorrelated slow orbits read as convection, not as a scroll */
  vec3 wob = vec3(
    sin(uTime * 0.31 * k + ph) + 0.45 * sin(uTime * 0.83 * k + ph * 2.3),
    0.55 * sin(uTime * 0.24 * k + ph * 1.7) + 0.35 * sin(uTime * 0.61 * k + ph),
    cos(uTime * 0.27 * k + ph * 0.7) + 0.45 * cos(uTime * 0.91 * k + ph * 3.1)
  ) * aParam.y;
  vec3 path = aBase.xyz + wob + uWind * (uTime * 0.05);
  vec3 centre = vec3(uCentre.x, uCentre.y + uYLift, uCentre.z);
  vec3 wp = wrapCell(path, centre, uHalf);

  vec3 lit = gatherLight(wp, WLIGHTS) * uLightMul;
  float b = max(lit.r, max(lit.g, lit.b));

  /* --- 2. gate: no light, no mote.  Squared so the gate's own falloff is soft
     at the top and hard at the bottom: the pool of visible motes has a fuzzy
     interior and a decisive outer edge, exactly like a light cone. --- */
  float gate = smoothstep(uGate, uGate * 6.0, b);
  gate *= gate;

  /* --- 3. hue from the light, value from uPeak alone.  Pulled a little toward
     the light's own chroma so a torch mote is amber rather than a white speck
     that happens to sit near a torch. --- */
  vec3 hue = lit / max(b, 1.0e-4);
  hue = mix(hue, hue * hue, 0.35);
  vCol = hue * (uPeak * (0.22 + 0.78 * gate));

  float dist = max(0.3, length(uCamPos - wp));
  /* Never right on the lens, and gone before the wrap boundary shows. */
  vAlpha = aParam.w * gate
         * smoothstep(1.4, 4.2, dist)
         * (1.0 - smoothstep(uHalf.x * 1.05, uHalf.x * 1.6, dist));

  /* Constant-angular-size cap: uAngular radians, whatever the framing. A mote
     that subtends more than a few pixels has stopped being dust. */
  float sz = aParam.x * (1.0 + 0.22 * sin(uTime * 1.7 + ph));
  sz = min(sz, dist * uAngular);
  vec3 world = wp + camRight() * (position.x * sz) + camUp() * (position.y * sz);
  vUv = uv;
  vec4 mv = viewMatrix * vec4(world, 1.0);
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`,K=`
${I}
${L}
uniform float uOpacity;
varying vec2  vUv;
varying float vAlpha;
varying vec3  vCol;
varying float vDist;

void main(){
  vec2 c = vUv * 2.0 - 1.0;
  float r2 = dot(c, c);
  if (r2 > 1.0) discard;
  /* --- 4. C2-continuous profile: value, slope AND curvature reach zero at the
     rim, so there is no edge to alias and nothing that can read as a dot. The
     gaussian is deliberately loose (2.0, not 3.1) so most of the sprite is a
     gradient rather than a core. --- */
  float rim = 1.0 - r2;
  float body = exp(-r2 * 2.0) * rim * rim * rim;
  float a = body * vAlpha * uOpacity * softFade(vDist);
  if (a <= 0.0008) discard;
  gl_FragColor = vec4(vCol * (1.0 + uFlash * 0.5), a);
}
`,q=`
${I}
attribute vec4 aSlab;    // xyz world centre (CPU placed on the heightfield), w size
attribute vec4 aSlab2;   // alpha, noise scale, rotation, height above the floor (m)
varying vec2  vQ;
varying vec3  vWorld;
varying float vAlpha;
varying float vNoise;
varying float vDist;
varying float vGap;

void main(){
  float c = cos(aSlab2.z), s = sin(aSlab2.z);
  vGap = aSlab2.w;
  vec2 q = position.xy * aSlab.w;
  q = mat2(c, -s, s, c) * q;
  vec3 world = aSlab.xyz + vec3(q.x, 0.0, q.y);
  vQ = position.xy * 2.0;
  vWorld = world;
  vAlpha = aSlab2.x;
  vNoise = aSlab2.y;
  vec4 mv = viewMatrix * vec4(world, 1.0);
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`,J=`
${I}
${L}
uniform sampler2D uNoise;
uniform vec3  uTint;
uniform vec3  uWarm;
uniform float uOpacity;
uniform float uContrast;
uniform float uLightMul;
uniform vec2  uScroll;
uniform sampler2D uNormal;
uniform float uFloorOn;
varying vec2  vQ;
varying vec3  vWorld;
varying float vAlpha;
varying float vNoise;
varying float vDist;
varying float vGap;

void main(){
  /* domain-warped fbm: one low-frequency fetch warps a higher one, which is
     what stops a fog card reading as a texture on a quad */
  vec2 p = vWorld.xz * vNoise;
  vec2 w = texture2D(uNoise, p * 0.35 + uScroll * 0.55).rg - 0.5;
  float n1 = texture2D(uNoise, p + uScroll + w * 0.45).r;
  float n2 = texture2D(uNoise, p * 2.7 - uScroll * 1.6 + w * 0.30).g;
  float d = clamp(n1 * 1.45 - 0.30 + (n2 - 0.5) * 0.55, 0.0, 1.0);
  d = pow(d, uContrast);

  float radial = 1.0 - smoothstep(0.42, 1.0, length(vQ));
  float soft = softFade(vDist);
  /* Over the FLOOR, thin the bank by the card's height above the smooth floor,
     one number per card, instead of by the depth gap to whatever lies behind each
     pixel. The crypt's flagstones stand up to a third of a metre above or below
     that floor, and with the depth gap faded over 1.7 m every slab took its own
     fog density, so the bank printed the slab grid in steps of light and dark
     that moved with the banks around the hero. Only a surface that faces up AND
     sits within slab relief of the smooth floor takes the floor gap; anything
     else — a wall, a leg, a rubble top, a column cap — keeps the depth fade. */
  if (uFloorOn > 0.5 && uSoftOn > 0.5) {
    vec2 fuv = gl_FragCoord.xy / uResolution;
    float fz = texture2D(uDepth, fuv).x;
    if (fz < 0.999999) {
      float fvz = (uNearFar.x * uNearFar.y) / ((uNearFar.y - uNearFar.x) * fz - uNearFar.y);
      float depthGap = -fvz - vDist;                     // what softFade measures
      /* The same gap for a flat floor at the smooth height: height over the drop
         of the view ray gives the distance along it, and the card's own
         view-depth-to-distance ratio turns that into view depth. */
      vec3 ray = vWorld - cameraPosition;
      float len = max(length(ray), 1e-3);
      float drop = max(abs(ray.y) / len, 0.05);
      float floorGap = vGap / drop * (vDist / len);
      vec3 fn = texture2D(uNormal, fuv).xyz * 2.0 - 1.0;
      float up = smoothstep(0.55, 0.85, (fn * mat3(viewMatrix)).y);
      float onFloor = up * (1.0 - smoothstep(0.35, 0.60, abs(depthGap - floorGap)));
      soft = mix(soft, clamp(floorGap * uSoftK, 0.0, 1.0), onFloor);
    }
  }
  float depth = 1.0 - smoothstep(58.0, 105.0, vDist);
  float a = d * radial * vAlpha * uOpacity * soft * depth;
  if (a <= 0.0015) discard;

  vec3 lit = gatherLight(vWorld + vec3(0.0, 0.45, 0.0), 4);
  vec3 col = uTint + uWarm * (1.0 + uFlash * 2.0) * 0.35 + lit * uLightMul;
  gl_FragColor = vec4(col * a, a);   // premultiplied
}
`,Y=class{static id=`weather`;constructor(e){this.engine=e,this.__dead=!1,this.ready=!1,this.kind=`clear`,this.intensity=1,this.interior=!1,this.fogAmount=.4,this.biome=`moor`,this.wetness=.05,this.snowAmount=0,this.flash=0,this._flashPower=1,this._wetTarget=.05,this._snowTarget=0,this._camDist=26,this._lightCount=0,this.wind=new v(.94,0,.34),this.windSpeed=1.1,this.gust=1,this._windAngle=.34,this._windSeed=90210,this.level={rain:0,splash:0,snow:0,ash:0,ember:0,dust:.25,fog:.5},this._target={...this.level},this.group=new t,this.group.name=`Weather`,this.group.matrixAutoUpdate=!1,this.group.userData.skyNoFog=!0,this.group.userData.noGBuffer=!0,this.systems={},this._focus=new v,this._centre=new v,this._lights=[],this._sceneLights=[],this._sceneScanAt=-999,this._softOn=0,this._depthTex=null,this._dummyDepth=null,this._noiseTex=null,this._ownsNoise=!1,this._strikeIndex=0,this._nextStrike=1e9,this._flashAt=-1e9,this._thunder=[],this._flashBase=null,this._offs=[],this._muteBus=!1,this._lastWetEmit=-1,this._lastSnowEmit=-1,this._pendingScenario=null,this._rippleCycle=null,this._rippleDirty=!1,this.U={uTime:{value:0},uCentre:{value:new v},uCamPos:{value:new v},uResolution:{value:new d(1280,720)},uNearFar:{value:new d(.25,900)},uWind:{value:new v},uFlash:{value:0},uSoftOn:{value:0},uDepth:{value:null},uLightPos:{value:[]},uLightCol:{value:[]},uLightDir:{value:[]}};for(let e=0;e<C;e++)this.U.uLightPos.value.push(new p(0,-9999,0,1)),this.U.uLightCol.value.push(new v(0,0,0)),this.U.uLightDir.value.push(new p(0,-1,0,-1))}async init(){let e=this.engine;try{if(this._dummyDepth=new l(new Uint8Array([255,255,255,255]),1,1,o,r),this._dummyDepth.needsUpdate=!0,this.U.uDepth.value=this._dummyDepth,this._noiseTex=this._makeNoise(),this._buildRain(),this._buildSplash(),this._buildFlakes(`snow`),this._buildFlakes(`ash`),this._buildEmber(),this._buildDust(),this._buildFog(),e.scene.add(this.group),this._offs.push(e.bus.on(`weather:set`,e=>{if(!this._muteBus)try{this.setWeather(e?.kind??e?.weather,e?.intensity,!1)}catch(e){console.warn(`[weather] weather:set —`,e?.message??e)}})),this._offs.push(e.bus.on(`weather:lightning`,e=>{if(!this._muteBus)try{this.strike(e?.intensity??1)}catch{}})),this._syncResolution(),this.ready=!0,this._pendingScenario){let[e,t]=this._pendingScenario;this._pendingScenario=null,this.applyScenario(e,t)}else this._applyKind(this.kind,this.intensity,!0);console.info(`[weather] ready — 7 instanced systems, soft-particle depth pending`)}catch(e){console.error(`[weather] init failed, module disabled —`,e),this.__dead=!0;try{this.dispose()}catch{}throw e}}dispose(){for(let e of this._offs)try{e()}catch{}this._offs.length=0,this._restoreFlash(!0);try{this.group.removeFromParent()}catch{}for(let e in this.systems){let t=this.systems[e];try{t.geo.dispose()}catch{}try{t.mat.dispose()}catch{}try{t.mesh.dispose?.()}catch{}}this.systems={};try{this._dummyDepth?.dispose()}catch{}if(this._ownsNoise)try{this._noiseTex?.dispose()}catch{}this._dummyDepth=null,this._noiseTex=null,this.ready=!1}resize(){this._syncResolution()}windAt(e,t=this.engine.clock.elapsed,n=new v){let r=e?.x??0,i=e?.z??0,a=this._windSeed,o=this.wind.x,s=this.wind.z,c=r-o*t*.55,l=i-s*t*.55,u=x(c*.028,l*.028,{octaves:2,seed:a,gain:.55})-.5,d=b(c*.11+t*.21,l*.11,a+4177)-.5,f=this.windSpeed*(1+u*.85),p=this._windAngle+u*.55+d*.32,m=(b(c*.09,l*.09+t*.17,a+811)-.5)*this.windSpeed*.22;return n.set(Math.cos(p)*f,m,Math.sin(p)*f)}setWeather(e,t,n=!0){let r=this._resolveKind(e),i=typeof t==`number`&&Number.isFinite(t)?P(t):this.intensity;if(this.kind=r,this.intensity=i,this._applyKind(r,i,!1),n){this._muteBus=!0;try{this.engine.bus.emit(`weather:set`,{kind:r,intensity:i})}finally{this._muteBus=!1}}return this}strike(e=1){if(!this.ready)return!1;let t=this.engine.clock.elapsed;this._flashAt=t,this._flashPower=N(e,.2,1.6),this._captureFlashBase();let n=this._rand(20757+this._strikeIndex*977).range(280,1600),r=n/343;return this._thunder.push({at:t+r,gain:P(1.15-n/1900)*this._flashPower}),this.engine.bus.emit(`weather:flash`,{intensity:this._flashPower,delay:r,distance:n}),this._strikeIndex++,!0}stats(){let e={};for(let t in this.systems)e[t]=this.systems[t].mesh.count;return{kind:this.kind,intensity:+this.intensity.toFixed(2),wet:+this.wetness.toFixed(2),snow:+this.snowAmount.toFixed(2),wind:+this.windSpeed.toFixed(2),gust:+this.gust.toFixed(2),soft:this._softOn>.5,counts:e}}applyScenario(e,t={}){if(!this.ready)this._pendingScenario=[e,t];else try{let n=t.env??{};this.interior=!!n.interior,this.biome=n.biome??this.biome,this.fogAmount=typeof n.fog==`number`?P(n.fog):.4;let r=this._resolveKind(n.weather??(this.interior?`none`:`clear`));this.kind=r,this.intensity=1,this._applyKind(r,1,!0);let i=O[r];if(i.lightning>0&&!this.interior){let t=this._rand(7855+ie(e));this._strikeIndex=0,this._nextStrike=5.5+t.range(0,7.5)/Math.max(.35,i.lightning)}else this._nextStrike=1e9;this._thunder.length=0,this._restoreFlash(!0),this.flash=0,this.U.uFlash.value=0,this._seedRipples(!0),this._emitSignals(!0)}catch(e){console.error(`[weather:applyScenario]`,e)}}_applyKind(e,t,n){let r=O[e]??O.clear,i=P(t),a=this.interior,o=.25+this.fogAmount*1.15,s=this._target;s.rain=a?0:r.rain*i,s.splash=s.rain>.02?P(s.rain*1.1):0,s.snow=a?0:r.snow*i,s.ash=r.ash*i,s.ember=r.ember*i,s.fog=P(r.fog*o*(a?.85:1)),s.dust=a?1:.26+r.ash*.3,this.windSpeed=r.wind*(.55+i*.55)*(a?.22:1),this._windAngle=r.dir*3.14159+.3;let c=P(r.wet*i),l=P(r.snowAcc*i);if(n){for(let e in s)this.level[e]=s[e];this.wetness=c,this.snowAmount=l,this._syncCounts()}this._wetTarget=c,this._snowTarget=l}update(e,t){if(!this.ready||this.__dead)return;let n=b(t*.085,11.7,this._windSeed+33)-.5,r=b(t*.31,4.1,this._windSeed+91)-.5;this.gust=N(1+n*.9+r*.28,.3,2.2);let i=this._windAngle+n*.42,a=this.windSpeed*this.gust;this.wind.set(Math.cos(i)*a,0,Math.sin(i)*a);let o=Math.min(1,e*1.6),s=!1;for(let e in this._target){let t=this._target[e]-this.level[e];Math.abs(t)>1e-4&&(this.level[e]+=t*o,s=!0)}s&&this._syncCounts(),this.wetness+=(this._wetTarget-this.wetness)*Math.min(1,e*.8),this.snowAmount+=(this._snowTarget-this.snowAmount)*Math.min(1,e*.25),this._emitSignals(!1),this._updateFocus(),this._gatherLights(),this._updateUniforms(t),this._updateRipples(t),this._updateFogSlabs(t),this._updateLightning(t)}_updateFocus(){let e=this.engine.camera,t=this.engine.get?.(`camera`),n=this._focus,r=t&&!t.__dead?t.focus??t.target:null;if(r&&r.isVector3&&Number.isFinite(r.x))n.copy(r);else{e.getWorldDirection(A);let t=this._groundAt(e.position.x,e.position.z);if(A.y<-.001){let r=N((t-e.position.y)/A.y,0,400);n.copy(e.position).addScaledVector(A,r)}else n.set(e.position.x,t,e.position.z)}Number.isFinite(n.x)&&Number.isFinite(n.z)||n.set(0,0,0),n.y=this._groundAt(n.x,n.z),this._centre.copy(n),this._camDist=e.position.distanceTo(n)}_updateUniforms(e){let t=this.U,n=this.engine.camera;t.uTime.value=e,t.uCentre.value.copy(this._centre),t.uCamPos.value.copy(n.position),t.uNearFar.value.set(n.near,n.far),t.uWind.value.copy(this.wind),t.uFlash.value=this.flash,(!(this.engine.clock.frame&31)||this._softOn<.5)&&this._probeDepth(),this.engine.clock.frame&63||this._syncResolution();let r=this.engine.get?.(`sky`),i=this.engine.scene.fog;i?.color?M.copy(i.color):r&&!r.__dead&&r.sun?.fogColor?M.copy(r.sun.fogColor):M.setRGB(.11,.12,.15);let a=this.systems.fog?.mat;if(a){let t=a.uniforms;t.uTint.value.setRGB(M.r*.55+.012,M.g*.56+.013,M.b*.6+.018),t.uScroll.value.set(e*.0042*(1+this.gust*.2),e*.0031)}let o=this.systems.rain?.mat;o&&(o.uniforms.uTint.value.setRGB(.055+M.r*.3,.07+M.g*.33,.105+M.b*.38),o.uniforms.uSlant.value=.55+this.gust*.3,o.uniforms.uFall.value=1,o.uniforms.uYLift.value=8);let s=this.systems.splash?.mat;s&&s.uniforms.uTint.value.setRGB(.1+M.r*.45,.125+M.g*.48,.17+M.b*.55);let c=this.systems.dust;if(c){let e=N((this._camDist||26)/26,.32,1.7);c.mat.uniforms.uHalf.value.set(D.dust.half[0]*e,D.dust.half[1]*e,D.dust.half[2]*e),c.mat.uniforms.uYLift.value=D.dust.lift*e}}_probeDepth(){let e=null,t=null;try{let n=this.engine.get?.(`render`);n&&!n.__dead&&(e=n.gbuffer?.depthTexture??null,t=n.gbuffer?.normalTexture??null),!e&&this.engine.renderPipeline&&!this.engine.renderPipeline.__dead&&(e=this.engine.renderPipeline.gbuffer?.depthTexture??null,t=this.engine.renderPipeline.gbuffer?.normalTexture??null)}catch{e=null,t=null}this._bindFogFloor(e&&e.isTexture?t:null),e&&e.isTexture?(this._depthTex!==e&&(this._depthTex=e,this.U.uDepth.value=e),this._softOn=1):(this._depthTex=null,this.U.uDepth.value=this._dummyDepth,this._softOn=0),this.U.uSoftOn.value=this._softOn}_bindFogFloor(e){let t=this.systems?.fog?.mat;if(!t)return;let n=!!(e&&e.isTexture);t.uniforms.uNormal.value=n?e:this._dummyDepth,t.uniforms.uFloorOn.value=+!!n,t.depthTest===n&&(t.depthTest=!n,t.needsUpdate=!0)}_syncResolution(){try{this.engine.renderer.getDrawingBufferSize(X),X.x>1&&X.y>1&&this.U.uResolution.value.set(X.x,X.y)}catch{}}_gatherLights(){let e=this._lights;e.length=0;let t=this._focus,n=this.engine.get?.(`lighting`),r=n&&!n.__dead?n.practicals:null;if(Array.isArray(r)&&r.length)for(let n=0;n<r.length;n++){let i=r[n];if(!i||i.enabled===!1)continue;let a=i.intensity??0;if(!(a>.02))continue;let o=i.position??i.basePosition;if(!o)continue;let s=o.distanceToSquared(t);e.push({pos:o,col:i.color,inten:a,radius:i.radius>.5?i.radius:12,dir:i.kind===`spot`?i.direction:null,cosOuter:i.kind===`spot`?Math.cos(Math.min(1.52,(i.angle??.42)*(1+(i.penumbra??.6)*.55))):-1,score:a/(1+s*.018)})}if(!e.length){this.engine.clock.frame-this._sceneScanAt>45&&this._scanSceneLights();let n=this._sceneLights;for(let r=0;r<n.length;r++){let i=n[r];if(!i.visible||!(i.intensity>.02))continue;j.setFromMatrixPosition(i.matrixWorld);let a=j.distanceToSquared(t),o=i.distance>.5?i.distance:14;e.push({pos:j.clone(),col:i.color,inten:i.intensity,radius:o,dir:i.isSpotLight?this._spotDir(i,new v):null,cosOuter:i.isSpotLight?Math.cos(Math.min(1.52,i.angle*(1+i.penumbra*.5))):-1,score:i.intensity/(1+a*.018)})}}e.sort(re);let i=this.U.uLightPos.value,a=this.U.uLightCol.value,o=this.U.uLightDir.value,s=Math.min(C,e.length);for(let t=0;t<C;t++)if(t<s){let n=e[t];i[t].set(n.pos.x,n.pos.y,n.pos.z,n.radius);let r=n.inten*w;a[t].set(n.col.r*r,n.col.g*r,n.col.b*r),n.dir?o[t].set(n.dir.x,n.dir.y,n.dir.z,n.cosOuter):o[t].set(0,-1,0,-1)}else i[t].set(0,-9999,0,1),a[t].set(0,0,0),o[t].set(0,-1,0,-1);this._lightCount=s}_scanSceneLights(){this._sceneScanAt=this.engine.clock.frame;let e=this._sceneLights;e.length=0;try{this.engine.scene.traverse(t=>{(t.isPointLight===!0||t.isSpotLight===!0)&&e.push(t)})}catch{}}_spotDir(e,t){return A.setFromMatrixPosition(e.matrixWorld),e.target?t.setFromMatrixPosition(e.target.matrixWorld):t.set(0,0,0),t.sub(A),t.lengthSq()<1e-8&&t.set(0,-1,0),t.normalize()}_updateLightning(e){if(e>=this._nextStrike){let t=O[this.kind]??O.clear;this.strike(.6+t.lightning*.55);let n=this._rand(11019+this._strikeIndex*5171),r=F(19,5.5,t.lightning)*n.range(.65,1.5);this._nextStrike=e+r}let t=e-this._flashAt,n=0;t>=0&&t<1.1&&(n=Q(t,0,1,.075)+Q(t,.055,.52,.045)+Q(t,.15,.86,.17)+Q(t,.42,.24,.11),n=P(n*(this._flashPower??1))),n!==this.flash&&(this.flash=n,this.U.uFlash.value=n,this._driveFlash(n)),n<=0&&this._flashBase&&this._restoreFlash(!1);for(let t=this._thunder.length-1;t>=0;t--){let n=this._thunder[t];if(e>=n.at){this._thunder.splice(t,1);let e={id:`thunder`,gain:n.gain,kind:this.kind,rolloff:1-n.gain};this.engine.bus.emit(`audio:cue`,e),this.engine.bus.emit(`audio:sfx`,e),this.engine.bus.emit(`weather:thunder`,e)}}}_captureFlashBase(){if(this._flashBase)return;let e=this.engine.scene,t=this.engine.get?.(`lighting`),n={env:e.environmentIntensity??1,hemi:null,hemiI:0,sun:null,sunI:0,sunCol:null};t&&!t.__dead&&(t.hemi&&(n.hemi=t.hemi,n.hemiI=t.hemi.intensity),t.sun?.enabled&&typeof t.setSun==`function`&&(n.sun=t,n.sunI=t.sun.intensity,n.sunCol=t.sun.color.clone())),this._flashBase=n}_driveFlash(e){let t=this._flashBase;if(!t)return;let n=this.engine.scene;try{n.environmentIntensity=t.env*(1+e*3.2),t.hemi&&(t.hemi.intensity=t.hemiI+e*1.35),t.sun&&(M.copy(t.sunCol).lerp(Z,P(e*.85)),t.sun.setSun({color:M,intensity:t.sunI+e*3.4},!1))}catch(e){console.warn(`[weather] lightning drive failed —`,e?.message??e),this._restoreFlash(!0)}}_restoreFlash(e){let t=this._flashBase;if(t){this._flashBase=null;try{this.engine.scene.environmentIntensity=t.env,t.hemi&&(t.hemi.intensity=t.hemiI),t.sun&&t.sun.setSun({color:t.sunCol,intensity:t.sunI},!1)}catch{}e&&(this.flash=0,this.U.uFlash.value=0)}}_emitSignals(e){let t=this.engine.bus;(e||Math.abs(this.wetness-this._lastWetEmit)>.012)&&(this._lastWetEmit=this.wetness,t.emit(`weather:wet`,{amount:this.wetness,wetness:this.wetness,wet:this.wetness})),(e||Math.abs(this.snowAmount-this._lastSnowEmit)>.012)&&(this._lastSnowEmit=this.snowAmount,t.emit(`weather:snow`,{amount:this.snowAmount,snow:this.snowAmount}))}_quad(){let e=new _;return e.setAttribute(`position`,new m(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3)),e.setAttribute(`uv`,new m(new Float32Array([0,0,1,0,1,1,0,1]),2)),e.setIndex([0,1,2,0,2,3]),e.boundingSphere=new i(new v,.75),e}_system(e,{vert:t,frag:r,uniforms:i,count:o,blend:s,order:c,star:l=0}){let u=this._quad(),d=new a({name:`Weather.${e}`,vertexShader:t,fragmentShader:r,uniforms:Object.assign({},this.U,i),transparent:!0,depthTest:!0,depthWrite:!1,side:2,fog:!1,toneMapped:!0});s===`add`?d.blending=2:(d.blending=5,d.blendSrc=201,d.blendDst=205,d.blendSrcAlpha=201,d.blendDstAlpha=205,d.blendEquation=100),d.userData.skyNoFog=!0,d.userData.noCSM=!0;let f=new n(u,d,o);f.name=`weather.${e}`,f.frustumCulled=!1,f.matrixAutoUpdate=!1,f.castShadow=!1,f.receiveShadow=!1,f.renderOrder=c,f.visible=!1,f.userData.noGBuffer=!0,f.userData.skyNoFog=!0,f.userData.noCSM=!0,f.raycast=ne;let p=new h;for(let e=0;e<o;e++)f.setMatrixAt(e,p);return f.instanceMatrix.needsUpdate=!0,this.group.add(f),this.systems[e]={mesh:f,mat:d,geo:u,max:o,star:l},this.systems[e]}_instAttr(e,t,n){let r=new u(new Float32Array(e.max*n),n);return r.setUsage(c),e.mesh.geometry.setAttribute(t,r),r}_buildRain(){let e=this._count(T.rain),t=this._system(`rain`,{vert:te,frag:R,count:e,blend:`add`,order:6,uniforms:{uSoftK:{value:1/.55},uTint:{value:new g(.09,.11,.16)},uOpacity:{value:1},uFall:{value:1},uSlant:{value:.8},uYLift:{value:8}}}),n=this._instAttr(t,`aBase`,4),r=this._instAttr(t,`aParam`,4),i=this._instAttr(t,`aVol`,4),a=this._rand(31248),o=[],s=0;for(let e of E)s+=e.frac,o.push(s);for(let t=0;t<e;t++){let e=t*.6180339887498949%1,c=0;for(;c<o.length-1&&e>o[c]/s;)c++;let l=E[c],u=l.half[0],d=l.half[1],f=l.half[2],p=a.range(l.fall[0],l.fall[1]);n.setXYZW(t,a.range(-u,u),a.range(-d,d),a.range(-f,f),a()),r.setXYZW(t,p,p*a.range(.042,.058),a.range(l.width[0],l.width[1]),a.range(l.alpha[0],l.alpha[1])),i.setXYZW(t,u,d,f,c)}n.needsUpdate=r.needsUpdate=i.needsUpdate=!0}_buildSplash(){let e=this._count(T.splash),t=this._system(`splash`,{vert:z,frag:B,count:e,blend:`add`,order:4,uniforms:{uSoftK:{value:1/.22},uTint:{value:new g(.16,.19,.26)},uOpacity:{value:1},uLife:{value:.62},uMaxR:{value:.2}}});t.rip=this._instAttr(t,`aRip`,4),t.ripN=this._instAttr(t,`aRipN`,4),t.rip.setUsage(f),t.ripN.setUsage(f),this._rippleCycle=new Int32Array(e).fill(-99999);for(let n=0;n<e;n++)t.rip.setXYZW(n,0,0,0,-1),t.ripN.setXYZW(n,0,1,0,1);t.rip.needsUpdate=t.ripN.needsUpdate=!0}_seedRipples(e){this.systems.splash&&this._rippleCycle&&e&&this._rippleCycle.fill(-99999)}_updateRipples(e){let t=this.systems.splash;if(!t)return;let n=t.mesh.count;if(n<=0)return;let r=this.engine.get?.(`terrain`),i=!(!r||r.__dead||typeof r.heightAt!=`function`),a=this._rippleCycle,o=t.rip,s=t.ripN,c=this._focus.x,l=this._focus.z,u=17+(this._camDist||26)*.32,d=!1;for(let t=0;t<n;t++){let n=.42+S(t,7,5501)*.55,f=S(t,11,6607)*n,p=Math.floor((e+f)/n);if(p===a[t])continue;a[t]=p;let m=S(t,p,1337)*6.283185307,h=Math.sqrt(S(t,p,4211))*u,g=c+Math.cos(m)*h,_=l+Math.sin(m)*h,v=0,y=0,b=1,x=0;i&&(v=r.heightAt(g,_),Number.isFinite(v)||(v=0),typeof r.normalAt==`function`&&(r.normalAt(g,_,A),Number.isFinite(A.x)&&(y=A.x,b=A.y,x=A.z)));let C=p*n-f;o.setXYZW(t,g,v,_,C),s.setXYZW(t,y,b,x,.62+S(t,p,9109)*.85),d=!0}d&&(o.needsUpdate=!0,s.needsUpdate=!0)}_buildFlakes(e){let t=e===`snow`,n=this._count(t?T.snow:T.ash),r=t?D.snow:D.ash,i=this._system(e,{vert:V,frag:H,count:n,blend:`over`,order:6,uniforms:{uSoftK:{value:1/(t?.35:.45)},uHalf:{value:new v(r.half[0],r.half[1],r.half[2])},uYLift:{value:r.lift},uTint:{value:t?new g(.86,.9,1):new g(.15,.135,.13)},uOpacity:{value:1},uLightMul:{value:t?1.5:2.4},uStar:{value:t?.3:0},uSway:{value:t?1.15:1.6},uSpin:{value:t?2.4:1.5},uDrift:{value:t?1:1.35}}}),a=this._instAttr(i,`aBase`,4),o=this._instAttr(i,`aParam`,4),s=this._rand(t?21511:19032),c=r.half[0],l=r.half[1],u=r.half[2];for(let e=0;e<n;e++)a.setXYZW(e,s.range(-c,c),s.range(-l,l),s.range(-u,u),s()),t?o.setXYZW(e,s.range(.55,1.35),s.range(.055,.155),s.range(.4,1.8),s.range(.35,.85)):o.setXYZW(e,s.range(.28,.85),s.range(.03,.105),s.range(.3,1.4),s.range(.22,.62));a.needsUpdate=o.needsUpdate=!0}_buildEmber(){let e=this._count(T.ember),t=D.ember,n=this._system(`ember`,{vert:U,frag:W,count:e,blend:`add`,order:7,uniforms:{uSoftK:{value:1/.3},uHalf:{value:new v(t.half[0],t.half[1],t.half[2])},uYLift:{value:t.lift},uHot:{value:new g(1,.72,.34)},uCool:{value:new g(.86,.13,.028)},uOpacity:{value:1},uGlow:{value:3.4}}}),r=this._instAttr(n,`aBase`,4),i=this._instAttr(n,`aParam`,4),a=this._rand(58302),o=t.half[0],s=t.half[1],c=t.half[2];for(let t=0;t<e;t++){let e=-s+a()**1.9*s*1.5;r.setXYZW(t,a.range(-o,o),e,a.range(-c,c),a()),i.setXYZW(t,a.range(.55,1.9),a.range(.03,.085),1/a.range(2.4,5.6),a.range(.1,.42))}r.needsUpdate=i.needsUpdate=!0}_buildDust(){let e=this._count(T.dust),t=D.dust,n=this._system(`dust`,{vert:G,frag:K,count:e,blend:`add`,order:8,uniforms:{uSoftK:{value:1/.28},uHalf:{value:new v(t.half[0],t.half[1],t.half[2])},uYLift:{value:t.lift},uLightMul:{value:2.2},uGate:{value:.075},uPeak:{value:.26},uAngular:{value:.0055},uOpacity:{value:1}}}),r=this._instAttr(n,`aBase`,4),i=this._instAttr(n,`aParam`,4),a=this._rand(53335),o=t.half[0],s=t.half[1],c=t.half[2];for(let t=0;t<e;t++){r.setXYZW(t,a.range(-o,o),a.range(-s,s),a.range(-c,c),a());let e=a();i.setXYZW(t,.018+e**2.1*.09,a.range(.1,.62),a.range(.5,1.7),.055+a()**1.8*.3)}r.needsUpdate=i.needsUpdate=!0}_buildFog(){let e=T.fog,t=this._system(`fog`,{vert:q,frag:J,count:e,blend:`over`,order:5,uniforms:{uSoftK:{value:1/1.7},uNoise:{value:this._noiseTex},uTint:{value:new g(.075,.085,.105)},uWarm:{value:new g(.1,.075,.055)},uOpacity:{value:1},uContrast:{value:1.5},uLightMul:{value:1.15},uScroll:{value:new d},uNormal:{value:this._dummyDepth},uFloorOn:{value:0}}});t.slab=this._instAttr(t,`aSlab`,4),t.slab2=this._instAttr(t,`aSlab2`,4),t.slab.setUsage(f),t.slab2.setUsage(f);let n=this._rand(61547);t.slabDef=[];for(let r=0;r<e;r++)t.slabDef.push({ox:n.range(-1,1),oz:n.range(-1,1),size:n.range(11,26),h:n()**1.6*1.45+.06,alpha:n.range(.42,1),noise:n.range(.012,.032),rot:n.range(0,6.283),spin:n.range(-.045,.045),drift:n.range(.55,1.35),phase:n()}),t.slab.setXYZW(r,0,-9999,0,1),t.slab2.setXYZW(r,0,.02,0,0);t.slab.needsUpdate=t.slab2.needsUpdate=!0}_updateFogSlabs(e){let t=this.systems.fog;if(!t)return;let n=t.mesh.count;if(n<=0)return;let r=t.slabDef,i=t.slab,a=t.slab2,o=this._focus.x,s=this._focus.z,c=34+(this._camDist||26)*.55,l=this.wind.x,u=this.wind.z;for(let t=0;t<n;t++){let n=r[t],d=n.ox*c+l*e*.11*n.drift,f=n.oz*c+u*e*.11*n.drift,p=o+$(d-o,c),m=s+$(f-s,c),h=this._groundAt(p,m),g=Math.sin(e*.21+n.phase*6.283)*.12,_=h+n.h+g;i.setXYZW(t,p,_,m,n.size),a.setXYZW(t,n.alpha*Math.exp(-n.h*.85),n.noise,n.rot+e*n.spin,_-this._floorAt(p,m))}i.needsUpdate=!0,a.needsUpdate=!0}_count(e,t=1){let n=ee[this.engine.quality?.tier]??1;return Math.max(8,Math.round(e*n*t))}_syncCounts(){let e=this.level;this._setLevel(`rain`,e.rain,1),this._setLevel(`splash`,e.splash,1),this._setLevel(`snow`,e.snow,1),this._setLevel(`ash`,e.ash,1),this._setLevel(`ember`,e.ember,1),this._setLevel(`dust`,e.dust,1),this._setLevel(`fog`,e.fog,1)}_setLevel(e,t,n){let r=this.systems[e];if(!r)return;let i=P(t),a=Math.round(r.max*Math.min(1,i*1.08));r.mesh.count=a,r.mesh.visible=a>0&&i>.004,r.mat.uniforms.uOpacity.value=n*Math.min(1,i*3.2)}_floorAt(e,t){let n=this.engine.get?.(`dungeon`);if(n&&!n.__dead&&n.active&&typeof n.floorHeightAt==`function`){let r=n.floorHeightAt(e,t);if(Number.isFinite(r))return r}return this._groundAt(e,t)}_groundAt(e,t){let n=this.engine.get?.(`terrain`);if(n&&!n.__dead&&typeof n.heightAt==`function`){let r=n.heightAt(e,t);if(Number.isFinite(r))return r}return 0}_resolveKind(e){if(typeof e!=`string`)return this.kind;let t=e.toLowerCase();return O[t]?t:k[t]&&O[k[t]]?k[t]:`clear`}_rand(e){let t=this.engine;return t.freshRand?t.freshRand(e):t.rand(e)}_makeNoise(){try{let e=this.engine.assets??this.engine.get?.(`assets`);if(e&&typeof e.noiseTexture==`function`){let t=e.noiseTexture(256,4177);if(t?.isTexture)return this._ownsNoise=!1,t}}catch{}let t=new Uint8Array(65536);for(let e=0;e<128;e++)for(let n=0;n<128;n++){let r=(e*128+n)*4,i=n/128,a=e/128;t[r]=x(i*6,a*6,{octaves:4,seed:17})*255,t[r+1]=x(i*14,a*14,{octaves:3,seed:91})*255,t[r+2]=x(i*3,a*3,{octaves:2,seed:411})*255,t[r+3]=255}let n=new l(t,128,128,o,r);return n.wrapS=n.wrapT=y,n.minFilter=e,n.magFilter=s,n.generateMipmaps=!0,n.needsUpdate=!0,this._ownsNoise=!0,n}},X=new d,Z=new g(.78,.86,1),ne=()=>{},re=(e,t)=>t.score-e.score;function Q(e,t,n,r){return e<t?0:n*Math.exp(-(e-t)/r)}function $(e,t){let n=t*2;return((e+t)%n+n)%n-t}function ie(e){let t=2166136261,n=String(e??``);for(let e=0;e<n.length;e++)t^=n.charCodeAt(e),t=Math.imul(t,16777619);return t>>>0}export{Y as Weather};