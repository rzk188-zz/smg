(function(){let e={attention:{rate:7,angle:.012,glow:.7,seam:.4},ring:{at:.05,rate:9,damping:.82,turn:Math.PI/2,lands:.42},bars:{low:.36,high:.46,takes:.32,power:1.8,bounce:.05,bounceRate:13,bounceSpeed:20},strain:{at:.84,holds:.22,rate:5,angle:.026,tremble:.0016,tremors:[31,47]},swing:{rate:3.1,angle:1.4},walk:{after:.26,rate:2.7,from:-17,to:1.4},cross:{passes:{lobby:.55,mist:.74},takes:{lobby:1.7,mist:1.02},clearFrom:.5,clearTo:1.35,mistFrom:.16,mistTo:1},thin:{takes:1.2,slows:1.6},rush:{farShutter:.012,nearShutter:.026,farEye:-14,nearEye:-6.5,nearest:1.6,arch:.2,most:.085},back:{takes:1.7,walkRate:3.6,swingAfter:.12,swingRate:4.2,clearTo:.55,barsAfter:1.05,ringAfter:1.1,ringRate:9},fill:{rate:5,fullFrom:.996,flash:1.9},light:{eye:.55,seam:1,dawn:1,swell:.75},shake:{fade:9,across:38,up:53,ring:.02,bar:.012,part:.034}},t={pressed:null,parted:null,thinned:null,returned:null,ending:`lobby`};function n(e,t=0,n=1){return Math.min(n,Math.max(t,e))}function r(e,t,r){let i=n((r-e)/(t-e));return i*i*(3-2*i)}function i(t){let{takes:r,slows:i}=e.thin;return 1-(1-n(t/r))**i}function a(e,t,n=1){if(e<=0)return 0;let r=Math.exp(-n*t*e);if(n>=1)return 1-(1+t*e)*r;let i=t*Math.sqrt(1-n*n);return 1-r*(Math.cos(i*e)+n*t/i*Math.sin(i*e))}let o={level:0,speed:0,fullAt:null};function s(e){return{level:e,speed:0,fullAt:e>=1?-1/0:null}}function c(t,n,r,i){let{rate:a,fullFrom:o}=e.fill,s=t.speed+(a*a*(n-t.level)-2*a*t.speed)*i,c=Math.max(t.level,Math.min(1,t.level+Math.max(0,s)*i));return n<1||c<o?{level:c,speed:s,fullAt:null}:{level:1,speed:0,fullAt:t.fullAt??r}}function l(t,n){return t.fullAt===null?0:Math.exp(-e.fill.flash*(n-t.fullAt))}function u(t){let{takes:n,power:r,bounce:i,bounceRate:a,bounceSpeed:o}=e.bars;if(t<=0)return 0;if(t<n)return(t/n)**r;let s=t-n;return 1-i*Math.exp(-a*s)*Math.abs(Math.sin(o*s))}function d(t){let{ring:n,bars:r,shake:i}=e,a=t.pressed===null?[]:[{at:t.pressed+n.lands,power:i.ring},{at:t.pressed+r.low+r.takes,power:i.bar},{at:t.pressed+r.high+r.takes,power:i.bar}];return t.parted===null?a:[...a,{at:t.parted,power:i.part}]}function f(t,n){let{fade:r,across:i,up:a}=e.shake;return d(t).reduce((e,t)=>{let o=n-t.at;if(o<=0)return e;let s=t.power*Math.exp(-r*o);return[e[0]+s*.5*Math.sin(i*o),e[1]+s*Math.sin(a*o)]},[0,0])}function p(t){let{attention:n,walk:r}=e;return{ring:0,low:0,high:0,angle:n.angle*t,eye:r.from,rush:0,across:0,up:0,glow:n.glow*t,seam:n.seam*t,dawn:0,clear:0,mist:0}}function m(t,n,i){let{walk:a,rush:o}=e;if(t<=0)return 0;let s=(a.to-a.from)*n*n*t*Math.exp(-n*t),c=o.farShutter+(o.nearShutter-o.farShutter)*r(o.farEye,o.nearEye,i);return Math.min(o.most,c*s/Math.max(o.nearest,Math.abs(o.arch-i)))}function h(t,n){let{back:i,swing:o,walk:s,ring:c}=e,l=p(n),d=a(t,i.walkRate),f=a(t-i.swingAfter,i.swingRate),h=1-u(t-i.barsAfter),g=s.to+(s.from-s.to)*d;return{...l,ring:c.turn*(1-a(t-i.ringAfter,i.ringRate,c.damping)),low:h,high:h,angle:o.angle*(1-f)+l.angle*f,eye:g,rush:m(t,i.walkRate,g),glow:Math.max(l.glow,1-a(t-i.ringAfter,i.ringRate)),seam:Math.max(l.seam,1-f),dawn:1-f,clear:1-r(0,i.clearTo,t)}}function g(t){let{strain:n}=e,r=a(t,n.rate),[i,o]=n.tremors;return n.angle*r+n.tremble*r*Math.sin(i*t)*Math.sin(o*t)}function _(t,o,s){if(t.returned!==null)return h(o-t.returned,s);let c=p(s);if(t.pressed===null)return c;let{ring:l,bars:d,strain:_,swing:v,walk:y,cross:b,light:x}=e,S=o-t.pressed,C=t.parted===null?0:Math.max(0,o-t.parted),w=a(C,v.rate),[T,E]=f(t,o),D=Math.max(c.angle,g(S-_.at)),O=r(0,_.at,S),k=t.thinned===null?0:i(o-t.thinned),A=y.from+(y.to-y.from)*a(C-y.after,y.rate),j=t.ending===`mist`?n((C-b.mistFrom)/(b.mistTo-b.mistFrom)):0;return{ring:l.turn*a(S-l.at,l.rate,l.damping),low:u(S-d.low),high:u(S-d.high),angle:D+(v.angle-D)*w,eye:A,rush:m(C-y.after,y.rate,A),across:T,up:E,glow:Math.max(c.glow,x.eye+(1-x.eye)*O),seam:Math.max(c.seam,O*x.seam),dawn:x.dawn*r(0,x.swell,C),clear:Math.max(t.ending===`lobby`?r(b.clearFrom,b.clearTo,C):0,k),mist:j*(1-k)}}function v(t,n){let{at:r,holds:i}=e.strain;return t.pressed!==null&&n-t.pressed>=r+i}function y(t,n){return t.parted!==null&&n-t.parted>=e.cross.passes[t.ending]}function b(t){return t.parted===null?null:t.parted+e.cross.takes[t.ending]}function x(e,t){let n=b(e);return n!==null&&t>=n}function S(t,n){return t.returned===null?t.thinned!==null&&n-t.thinned>=e.thin.takes:n-t.returned>=e.back.takes}let C={longestStep:.05,attendRate:7,fire:{takes:.9},storm:{first:5.5,every:13,spread:9,flashes:[0,.11,.34],powers:[.7,1,.45],fade:7}};function w(e){let{flashes:t,powers:n,fade:r}=C.storm;return t.reduce((t,i,a)=>{let o=e-i;return o<0?t:t+(n[a]??0)*Math.min(1,o/.02)*Math.exp(-r*o)},0)}function T(e){let n={level:0,speed:0,target:0},r=0,u=t,d=[0,0,0],f=o,p=0,m=!1,h=C.storm.first,g=/* @__PURE__ */ new Set,T=(t,n)=>{n&&!g.has(t)&&(g=/* @__PURE__ */ new Set([...g,t]),e.say(t))},E=e=>{u=e,g=new Set(g.has(`drawn`)?[`drawn`]:[])},D=e=>{let t=C.attendRate;n.speed+=(t*t*(n.target-n.level)-2*t*n.speed)*e,n.level=Math.min(1,Math.max(0,n.level+n.speed*e))},O=()=>{let t=r-h;return t>1.5&&(h=r+C.storm.every+e.chance()*C.storm.spread),t<0?0:w(t)};return{order(e){switch(e.kind){case`attend`:n.target=+!!e.held;break;case`load`:p=Math.max(p,e.share),r!==0&&m||(f=s(p)),m=!0;break;case`press`:d=e.colour,E({...t,pressed:r,ending:e.ending});break;case`part`:u={...u,parted:r};break;case`thin`:u={...u,thinned:Math.max(r,b(u)??r)};break;case`back`:E({...t,returned:r});break;case`rest`:E(t)}},frame(o){let s=Math.min(C.longestStep,Math.max(0,o));r+=s,D(s),f=c(f,p,r,s);let m=_(u,r,n.level);e.draw({pose:m,time:r,fire:a(r,1/C.fire.takes*4),bolt:O(),fill:f.level,flash:l(f,r),sinceRelease:u.pressed===null?null:r-u.pressed,sincePart:u.parted===null?null:r-u.parted,mistAlone:u.thinned===null||r<u.thinned?null:i(r-u.thinned),mistColour:d}),T(`drawn`,!0),T(`turned`,u.returned!==null),T(`strained`,v(u,r)),T(`passing`,y(u,r)),T(`passed`,x(u,r)),S(u,r)&&(T(`settled`,!0),u.returned!==null&&E(t))}}}let E={size:128,seed:9151},D=[{cells:8,weight:.6},{cells:16,weight:.27},{cells:32,weight:.13}];function O(e,t,n){let r=e.createShader(t);if(r===null)throw Error(`The gate could not make a shader`);return e.shaderSource(r,n),e.compileShader(r),r}function k(e,t,n){let r=e.createProgram(),i=[O(e,e.VERTEX_SHADER,t),O(e,e.FRAGMENT_SHADER,n)];return i.forEach(t=>e.attachShader(r,t)),e.bindAttribLocation(r,0,`a_spot`),e.bindAttribLocation(r,1,`a_seed`),e.linkProgram(r),{program:r,parts:i}}function A(e,t){let{program:n,parts:r}=t;if(e.getProgramParameter(n,e.LINK_STATUS)!==!0){let t=r.map(t=>e.getShaderInfoLog(t));throw Error(`The gate could not build a shader: ${[e.getProgramInfoLog(n),...t].filter(e=>e!==null&&e!==``).join(` `)}`)}r.forEach(t=>e.deleteShader(t));let i=/* @__PURE__ */ new Map;return{program:n,spot(t){let r=i.get(t);if(r!==void 0)return r;let a=e.getUniformLocation(n,t);return i.set(t,a),a}}}function j(e){let t=e.createVertexArray();return e.bindVertexArray(t),t}function M(e,t,n,r,i){e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,r,e.STATIC_DRAW),e.enableVertexAttribArray(t),e.vertexAttribPointer(t,n,e.FLOAT,!1,n*4,0),e.vertexAttribDivisor(t,i)}function ee(e,t){let n=new Float32Array((e+1)*(t+1)*2);for(let r=0;r<=t;r+=1)for(let i=0;i<=e;i+=1){let a=(r*(e+1)+i)*2;n[a]=i/e,n[a+1]=r/t}return n}function te(e,t){let n=new Uint32Array(e*t*6);for(let r=0;r<t;r+=1)for(let t=0;t<e;t+=1){let i=r*(e+1)+t,a=i+e+1;n.set([i,i+1,a+1,i,a+1,a],(r*e+t)*6)}return n}function N(e,t,n){let r=j(e);M(e,0,2,ee(t,n),0),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer());let i=te(t,n);return e.bufferData(e.ELEMENT_ARRAY_BUFFER,i,e.STATIC_DRAW),e.bindVertexArray(null),{array:r,count:i.length}}function ne(e,t){let n=t;return Float32Array.from({length:e*4},()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296))}function P(e,t,n,r){let i=j(e);return r&&M(e,0,2,new Float32Array([0,0,1,0,0,1,1,1]),0),M(e,1,4,ne(t,n),+!!r),e.bindVertexArray(null),{array:i,count:t}}function re(e,t,n,r){let i=e.createTexture();return e.bindTexture(e.TEXTURE_2D,i),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,n?e.R8:e.RGBA8,n?e.RED:e.RGBA,e.UNSIGNED_BYTE,t),r&&e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,r?e.LINEAR_MIPMAP_LINEAR:e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),{texture:i}}function ie(e,t){let n=e.createTexture(),r=[0,0],i=!1,a=()=>{e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,n)};return{resize(e,t){r=[e,t],i=!1},take(){a(),i?e.copyTexSubImage2D(e.TEXTURE_2D,0,0,0,0,0,r[0],r[1]):(e.copyTexImage2D(e.TEXTURE_2D,0,e.RGBA,0,0,r[0],r[1],0),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),i=!0)}}}function ae(e){return e*e*(3-2*e)}function oe(e=E.size){let t=D.map(({cells:e,weight:t},n)=>{let r=ne(e*e,E.seed+n*77),i=(t,n)=>r[n%e*e+t%e]??0;return(n,r)=>{let[a,o]=[Math.floor(n*e),Math.floor(r*e)],[s,c]=[ae(n*e-a),ae(r*e-o)],l=i(a,o)*(1-s)+i(a+1,o)*s,u=i(a,o+1)*(1-s)+i(a+1,o+1)*s;return(l*(1-c)+u*c)*t}});return Uint8Array.from({length:e*e},(n,r)=>{let i=t.reduce((t,n)=>t+n(r%e/e,Math.floor(r/e)/e),0);return Math.round(Math.min(1,Math.max(0,(i-.5)*1.5+.5))*255)})}function se(e){let t=e.createTexture();return e.bindTexture(e.TEXTURE_2D,t),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,e.R8,E.size,E.size,0,e.RED,e.UNSIGNED_BYTE,oe()),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),{texture:t}}let F={exposure:1.6,gamma:2.2,gap:[.62,.82,1],bolt:[.7,.82,1],fire:[1,.47,.17],moon:[.49,.69,1],tint:{least:.25,most:.95,floor:.0015},shed:{soft:.045,share:.7,knee:.9,near:4.5,floor:.004,least:.25,most:1.9,plain:.25},dawn:[.5,.7,.95],mistSettles:.55,crisp:-.5},I=F.crisp.toFixed(2),L=e=>`vec3(${e.map(e=>e.toFixed(4)).join(`, `)})`,R=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
`,z=`
uniform mat4 u_lens;
uniform vec3 u_camera;
uniform vec4 u_window;
uniform vec4 u_doorWindow;
uniform float u_time;
uniform float u_ring;
uniform float u_angle;
uniform float u_glow;
uniform float u_fill;
uniform float u_flash;
uniform float u_seam;
uniform float u_dawn;
uniform float u_fire;
uniform float u_bolt;
uniform float u_clear;
uniform float u_mist;
uniform vec3 u_mistColour;
uniform vec2 u_size;
uniform sampler2D u_noise;
const float REACH = 17.0;
const float EYE = 1.55;
const float PLANE = 1.2;
const float HALF = 3.5;
const float SEAL = 3.17;
const vec3 GAP = ${L(F.gap)};
const vec3 BOLT = ${L(F.bolt)};
const vec3 FIRE = ${L(F.fire)};
const vec3 MOON = ${L(F.moon)};
const vec3 DAWN = ${L(F.dawn)};
vec4 project(vec3 world) {
  return u_lens * vec4(world.x - u_camera.x, world.y - u_camera.y, world.z - u_camera.z, 1.0);
}
vec2 spot(vec4 frame, vec3 world) {
  float share = REACH / (world.y + REACH);
  return vec2((world.x * share - frame.x) / (frame.y - frame.x), (EYE + (world.z - EYE) * share - frame.z) / (frame.w - frame.z));
}
float noise(vec2 at) {
  return texture(u_noise, at).r;
}
float clouds(vec2 at) {
  return noise(at) * 0.55 + noise(at * 2.13 + 0.37) * 0.28 + noise(at * 4.41 + 0.71) * 0.17;
}
vec2 cell(vec2 at, vec2 tile, vec2 tiles) {
  vec2 inset = vec2(0.002);
  return (tile + clamp(at, inset, 1.0 - inset)) / tiles;
}
float misted() {
  return smoothstep(${F.mistSettles.toFixed(2)}, 1.0, u_mist);
}
float gapWidth() {
  return HALF * (1.0 - cos(u_angle));
}
float hole(vec2 plane) {
  float away = 0.2 - u_camera.y;
  if (away < 0.02) return 1.0;
  vec2 wall = plane * away / REACH + u_camera.xz;
  return 1.0 - smoothstep(3.7, 4.0, length(vec2(wall.x, max(wall.y - 3.2, 0.0))));
}
float spill(vec3 at) {
  float share = clamp((PLANE - at.y) / (9.5 - at.y), 0.0, 1.0);
  float middle = at.x * (1.0 - share);
  float reach = HALF * share + 0.02;
  float gap = gapWidth();
  float seen = max(0.0, min(middle + reach, gap) - max(middle - reach, -gap));
  return smoothstep(0.0, 1.0, seen / (2.0 * reach));
}
`,B=`
vec3 unpack(vec3 shown) {
  return -log(1.0 - min(pow(max(shown, vec3(0.0)), vec3(${F.gamma.toFixed(1)})), vec3(0.995))) / ${F.exposure.toFixed(2)};
}
vec3 pack(vec3 light) {
  return pow(max(1.0 - exp(-${F.exposure.toFixed(2)} * max(light, vec3(0.0))), vec3(0.0)), vec3(${(1/F.gamma).toFixed(5)}));
}
vec3 struck(vec3 light, float warm, float bolt) {
  vec3 lamp = mix(MOON, FIRE, clamp(warm, 0.0, 1.0));
  vec3 own = light / lamp + ${F.tint.floor.toFixed(4)};
  own /= max(own.r, max(own.g, own.b));
  return BOLT * bolt * bolt * u_bolt * (${F.tint.least.toFixed(2)} + ${F.tint.most.toFixed(2)} * own);
}
vec4 shown(vec3 light, float alpha) {
  float grain = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  return vec4((pack(light) + grain) * alpha, alpha);
}
`,ce=`${R}${z}
in vec2 a_spot;
uniform sampler2D u_depth;
uniform vec2 u_depthRange;
out vec2 v_spot;
out vec3 v_world;
void main() {
  vec2 stored = texelFetch(u_depth, ivec2(a_spot * vec2(textureSize(u_depth, 0) - 1) + 0.5), 0).rg;
  float near = (stored.r * 65280.0 + stored.g * 255.0) / 65535.0;
  float away = 1.0 / mix(u_depthRange.x, u_depthRange.y, near);
  vec2 flat_ = vec2(mix(u_window.x, u_window.y, a_spot.x), mix(u_window.z, u_window.w, a_spot.y) - EYE);
  vec3 world = vec3(flat_.x * away / REACH, away - REACH, flat_.y * away / REACH + EYE);
  v_spot = a_spot;
  v_world = world;
  gl_Position = project(world);
}
`,V=`
uniform sampler2D u_plate;
uniform sampler2D u_shares;
uniform sampler2D u_posts;
const vec2 FRONT_TILES = vec2(2.0, 2.0);
const float POST = 4.434;
vec2 postCell(vec2 plane) {
  float side = step(0.0, plane.x);
  float across = (plane.x - (side * 2.0 - 1.0) * POST) / 1.6 + 0.5;
  return vec2((clamp(across, 0.004, 0.996) + side) * 0.5, clamp((plane.y + 0.4) / 2.85, 0.004, 0.996));
}
float shed(vec2 at, vec3 light) {
  vec2 off = vec2(${F.shed.soft.toFixed(3)}) / vec2(u_window.y - u_window.x, u_window.w - u_window.z);
  float sharp = texture(u_shares, cell(at, vec2(1.0, 0.0), FRONT_TILES)).r;
  float round_ = texture(u_shares, cell(at + off, vec2(1.0, 0.0), FRONT_TILES)).r + texture(u_shares, cell(at - off, vec2(1.0, 0.0), FRONT_TILES)).r;
  round_ += texture(u_shares, cell(at + vec2(off.x, -off.y), vec2(1.0, 0.0), FRONT_TILES)).r + texture(u_shares, cell(at + vec2(-off.x, off.y), vec2(1.0, 0.0), FRONT_TILES)).r;
  float held = mix(sharp, round_ * 0.25, ${F.shed.share.toFixed(2)});
  float level = held * held;
  const vec3 EYES = vec3(0.3, 0.55, 0.15);
  float around = dot(unpack(textureLod(u_plate, at, ${F.shed.near.toFixed(1)}).rgb), EYES);
  float grain = clamp((dot(light, EYES) + ${F.shed.floor.toFixed(4)}) / (around + ${F.shed.floor.toFixed(4)}), ${F.shed.least.toFixed(2)}, ${F.shed.most.toFixed(2)});
  return level / (1.0 + level * ${F.shed.knee.toFixed(2)}) * mix(grain, 1.0, ${F.shed.plain.toFixed(2)});
}
vec3 lit(vec2 at, vec3 world, vec3 light) {
  float warm = texture(u_shares, cell(at, vec2(0.0, 0.0), FRONT_TILES)).r;
  float gap = u_dawn + u_seam > 0.001 ? shed(at, light) : 0.0;
  float bolt = texture(u_shares, cell(at, vec2(0.0, 1.0), FRONT_TILES)).r;
  float side = world.x < 0.0 ? 0.0 : 0.37;
  float flicker = u_fire * (0.86 + 0.34 * noise(vec2(u_time * 0.21 + side, side)));
  vec3 struckLight = struck(light, warm, bolt) * 1.7;
  light *= 1.0 - warm + warm * flicker;
  light += GAP * gap * 0.62 * spill(world) * u_dawn;
  light += GAP * gap * 0.16 * u_seam * exp(-abs(world.x) * 0.9);
  light += struckLight;
  float low = max(world.z + 0.8, 0.0);
  float drift = clouds(vec2(world.x * 0.045 + u_time * 0.006, world.y * 0.05 + world.z * 0.03 - u_time * 0.003));
  float fog = smoothstep(0.38, 0.78, drift) * exp(-low * 1.25) * 0.34;
  vec3 air = vec3(0.028, 0.045, 0.075) + BOLT * u_bolt * 0.12 + GAP * 0.4 * spill(world) * u_dawn;
  return mix(light, air, fog * smoothstep(0.6, 3.0, world.y - u_camera.y));
}
`,le=`${R}${z}${B}${V}
in vec2 v_spot;
in vec3 v_world;
out vec4 o_colour;
void main() {
  float cover = smoothstep(0.12, 0.88, texture(u_shares, cell(v_spot, vec2(1.0, 1.0), FRONT_TILES)).r);
  if (cover < 0.004) discard;
  vec2 plane = vec2(mix(u_window.x, u_window.y, v_spot.x), mix(u_window.z, u_window.w, v_spot.y));
  vec2 aside = vec2(abs(abs(plane.x) - POST), abs(plane.y - 1.025)) / vec2(0.8, 1.425);
  float behind = (1.0 - smoothstep(0.9, 0.99, aside.x)) * (1.0 - smoothstep(0.93, 0.99, aside.y));
  vec3 painted = mix(texture(u_plate, v_spot, ${I}).rgb, texture(u_posts, postCell(plane), ${I}).rgb, behind);
  o_colour = shown(lit(v_spot, v_world, unpack(painted)), cover * (1.0 - smoothstep(0.8, 1.0, u_clear)));
}
`,ue=`${R}${z}
in vec2 a_spot;
uniform vec2 u_post;
out vec2 v_plane;
out vec3 v_world;
void main() {
  float share = REACH / (u_post.y + REACH);
  vec2 plane = vec2(u_post.x * share + (a_spot.x - 0.5) * 1.6, a_spot.y * 2.85 - 0.4);
  v_plane = plane;
  v_world = vec3(plane.x / share, u_post.y, EYE + (plane.y - EYE) / share);
  gl_Position = project(v_world);
}
`,de=`${R}${z}${B}${V}
in vec2 v_plane;
in vec3 v_world;
out vec4 o_colour;
void main() {
  float cut = texture(u_posts, postCell(v_plane)).a;
  if (cut < 0.004) discard;
  vec2 at = vec2((v_plane.x - u_window.x) / (u_window.y - u_window.x), (v_plane.y - u_window.z) / (u_window.w - u_window.z));
  o_colour = shown(lit(at, v_world, unpack(texture(u_plate, at, ${I}).rgb)), cut * (1.0 - smoothstep(0.8, 1.0, u_clear)));
}
`,H=`${R}
in vec2 a_spot;
out vec2 v_screen;
void main() {
  v_screen = a_spot;
  gl_Position = vec4(a_spot * 2.0 - 1.0, 0.0, 1.0);
}
`,fe=`${R}${z}${B}
in vec2 v_screen;
uniform sampler2D u_sky;
uniform sampler2D u_far;
uniform vec4 u_view;
out vec4 o_colour;
void main() {
  vec2 plane = vec2(mix(u_view.x, u_view.y, v_screen.x), mix(u_view.z, u_view.w, v_screen.y));
  vec2 strip = vec2((plane.x + 13.0) / 26.0, (plane.y - 5.0) / 5.6);
  vec4 far = texture(u_far, strip) * vec4(1.0, 1.0, 1.0, step(strip.y, 1.0));
  vec2 at = vec2((plane.x + 13.0) / 26.0, (plane.y - 1.0) / 15.6);
  float slow = u_time * 0.011;
  vec2 bend = vec2(clouds(at * 0.6 + slow * 0.3), clouds(at * 0.6 + 0.5 - slow * 0.2)) - vec2(clouds(at * 0.6), clouds(at * 0.6 + 0.5));
  vec3 light = unpack(texture(u_sky, at + bend * 0.16).rgb);
  float flash = exp(-length((plane - vec2(5.2, 9.0)) * vec2(0.22, 0.32)));
  light += BOLT * u_bolt * (0.05 + flash * 0.75) * (0.35 + clouds(at * 1.7 + 0.2));
  light = mix(light, unpack(far.rgb) + BOLT * u_bolt * 0.02, far.a);
  o_colour = shown(light, 1.0 - u_clear * hole(plane - vec2(0.0, EYE)));
}
`,pe=`${R}${z}${B}
in vec2 v_screen;
uniform vec4 u_view;
out vec4 o_colour;
void main() {
  vec2 plane = vec2(mix(u_view.x, u_view.y, v_screen.x), mix(u_view.z, u_view.w, v_screen.y) - EYE);
  float away = 5.05 - u_camera.y;
  if (away < 0.05) discard;
  vec2 at = plane * away / REACH + u_camera.xz;
  float roll = clouds(vec2(at.x * 0.05 + u_time * 0.012, at.y * 0.06 - u_time * 0.02));
  float core = exp(-length((at - vec2(0.0, 3.1)) * vec2(0.46, 0.36)));
  float wisp = clouds(vec2(at.x * 0.13 - u_time * 0.02, at.y * 0.09 + u_time * 0.015));
  vec3 light = DAWN * (0.07 + core * 1.7) * (0.24 + roll * 0.85 + wisp * 0.75) * max(u_dawn, u_seam * 0.55);
  light = mix(light, u_mistColour, misted());
  o_colour = shown(light, (1.0 - u_clear) * hole(plane));
}
`,me=`${R}${z}
in vec2 a_spot;
uniform vec4 u_passageWindow;
uniform float u_passageEye;
out vec2 v_spot;
out vec3 v_world;
void main() {
  float round_ = abs(a_spot.x - 0.5) * 2.0;
  float side = a_spot.x < 0.5 ? -1.0 : 1.0;
  float turn = min(round_ / 0.28, 1.0) * 1.5708;
  vec2 at = vec2(sin(turn) * 3.78, 3.2 + cos(turn) * 3.78);
  if (round_ > 0.28) at = vec2(3.78, 3.2 * (1.0 - min((round_ - 0.28) / 0.32, 1.0)));
  if (round_ > 0.6) at = vec2(3.78 * (1.0 - (round_ - 0.6) / 0.4), 0.0);
  vec3 world = vec3(at.x * side, mix(PLANE, 5.05, a_spot.y), at.y);
  float share = -u_passageEye / (world.y - u_passageEye);
  v_spot = vec2((world.x * share - u_passageWindow.x) / (u_passageWindow.y - u_passageWindow.x), (EYE + (world.z - EYE) * share - u_passageWindow.z) / (u_passageWindow.w - u_passageWindow.z));
  v_world = world;
  gl_Position = project(world);
}
`,he=`${R}${z}${B}
in vec2 v_spot;
in vec3 v_world;
uniform sampler2D u_passage;
out vec4 o_colour;
void main() {
  vec3 light = unpack(texture(u_passage, v_spot).rgb) * (0.04 + 0.36 * max(u_dawn, u_seam * 0.3));
  light = mix(light, DAWN * u_dawn * 0.42, 0.35 * smoothstep(1.2, 5.05, v_world.y));
  light = mix(light, u_mistColour, misted());
  o_colour = shown(light, 1.0 - smoothstep(0.35, 1.0, u_clear));
}
`,U=`
uniform float u_side;
uniform sampler2D u_relief;
const vec2 DOOR_TILES = vec2(3.0, 2.0);
const vec2 DOOR_FLAT = vec2(7.0, 6.7);
vec2 turned(vec2 flat_) {
  vec2 from = flat_ - vec2(0.0, SEAL);
  float reach = length(from);
  float inside = step(0.6, reach) * step(reach, 1.01);
  float turn = u_ring * inside;
  float c = cos(turn), s = sin(turn);
  return vec2(c * from.x - s * from.y, s * from.x + c * from.y) + vec2(0.0, SEAL);
}
vec4 part(vec2 flat_, vec2 tile) {
  return texture(u_relief, cell(vec2(flat_.x / DOOR_FLAT.x + 0.5, flat_.y / DOOR_FLAT.y), tile, DOOR_TILES));
}
float relief(vec2 flat_) {
  return part(flat_, vec2(2.0, 0.0)).r * 0.34 - 0.04;
}
vec3 swung(vec3 local) {
  float hinge = u_side * HALF;
  float c = cos(u_angle), s = sin(u_angle);
  vec2 from = vec2(local.x - hinge, local.y - PLANE);
  return vec3(hinge + from.x * c + u_side * s * from.y, PLANE - u_side * s * from.x + from.y * c, local.z);
}
`,ge=`${R}${z}${U}
in vec2 a_spot;
out vec2 v_flat;
out vec3 v_world;
void main() {
  vec2 flat_ = vec2(u_side * HALF * (1.0 - a_spot.x), a_spot.y * DOOR_FLAT.y);
  float high = relief(turned(flat_));
  vec3 world = swung(vec3(flat_.x, PLANE - high, flat_.y));
  v_flat = flat_;
  v_world = world;
  gl_Position = project(world);
}
`,W=`
vec3 facing(vec3 local) {
  float c = cos(u_angle), s = sin(u_angle);
  return vec3(local.x * c + local.y * s * u_side, -local.x * s * u_side + local.y * c, local.z);
}
float flame(vec3 at, vec3 normal) {
  vec3 left = vec3(-3.98, -1.74, 2.05) - at;
  vec3 right = vec3(3.98, -1.74, 2.05) - at;
  return max(dot(normal, normalize(left)), 0.0) / dot(left, left) + max(dot(normal, normalize(right)), 0.0) / dot(right, right);
}
float flicker(vec3 at) {
  float side = at.x < 0.0 ? 0.0 : 0.37;
  return u_fire * (0.86 + 0.34 * noise(vec2(u_time * 0.21 + side, side)));
}
`,_e=`${R}${z}${B}${U}${W}
in vec2 v_flat;
in vec3 v_world;
uniform sampler2D u_doors;
out vec4 o_colour;
void main() {
  vec2 looked = turned(v_flat);
  float high = relief(looked);
  float inside = (1.0 - smoothstep(3.47, 3.52, length(vec2(v_flat.x, max(v_flat.y - 3.2, 0.0)))));
  if (inside < 0.01) discard;
  vec2 at = spot(u_doorWindow, vec3(looked.x, PLANE - high, looked.y));
  vec3 light = unpack(texture(u_doors, at, ${I}).rgb);
  float warm = part(looked, vec2(0.0, 1.0)).r;
  float glow = part(looked, vec2(1.0, 1.0)).r;
  float bolt = part(looked, vec2(2.0, 1.0)).r;
  vec2 tilt = vec2(part(looked, vec2(0.0, 0.0)).r, part(looked, vec2(1.0, 0.0)).r) * 2.0 - 1.0;
  vec2 from = v_flat - vec2(0.0, SEAL);
  float reach = length(from);
  float turn = -u_ring * step(0.6, reach) * step(reach, 1.01);
  tilt = vec2(cos(turn) * tilt.x - sin(turn) * tilt.y, sin(turn) * tilt.x + cos(turn) * tilt.y);
  vec3 still = normalize(vec3(tilt.x, -sqrt(max(1.0 - dot(tilt, tilt), 0.04)), tilt.y));
  vec3 normal = facing(still);
  vec3 closed = vec3(v_flat.x, PLANE - high, v_flat.y);
  float fired = clamp((flame(v_world, normal) + 0.006) / (flame(closed, still) + 0.006), 0.0, 1.8);
  vec3 moon = normalize(vec3(-0.56, -0.72, 0.62));
  float cooled = clamp((max(dot(normal, moon), 0.0) + 0.35) / (max(dot(still, moon), 0.0) + 0.35), 0.0, 1.6);
  vec3 lit = light * ((1.0 - warm) * cooled + warm * fired * flicker(v_world));
  vec3 beyond = vec3(0.0, 9.5, 4.0) - v_world;
  vec3 view = normalize(vec3(u_camera.x, u_camera.y, u_camera.z + EYE) - v_world);
  float graze = max(dot(normal, normalize(beyond)), 0.0);
  float gleam = pow(max(dot(reflect(-view, normal), normalize(beyond)), 0.0), 14.0);
  float strength = dot(light, vec3(0.333)) / (dot(light, vec3(0.333)) + 0.05);
  float open = smoothstep(0.3, 0.8, -still.y);
  lit += GAP * u_dawn * (graze * 0.38 + gleam * 0.5) * (0.2 + strength * 0.8) * open;
  float seam = abs(v_flat.x);
  float leak = exp(-seam * 70.0) * 1.4 + exp(-seam * 9.0) * 0.07;
  float jag = 0.65 + 0.35 * noise(vec2(v_flat.y * 0.31, u_time * 0.35));
  lit += GAP * leak * u_seam * jag * (1.0 - 0.6 * smoothstep(0.5, 1.2, u_angle));
  float pulse = 0.8 + 0.2 * sin(u_time * 1.3 + reach * 5.0);
  float around = fract(atan(from.x, from.y) / 6.2832 + 1.0);
  float channel = smoothstep(0.6, 0.66, reach) * (1.0 - smoothstep(0.96, 1.01, reach));
  float filled = u_fill >= 1.0 ? 1.0 : (1.0 - smoothstep(u_fill - 0.012, u_fill + 0.003, around)) * step(0.0005, u_fill);
  float lead = filled * exp(-max(u_fill - around, 0.0) * 34.0) * (1.0 - smoothstep(0.97, 1.0, u_fill));
  float held = channel * (filled * 0.62 + lead * 1.5) + u_flash;
  lit += vec3(0.24, 0.62, 1.0) * glow * max(u_glow, held) * pulse * 2.2;
  lit += struck(light, warm, bolt) * 1.5;
  o_colour = shown(lit, inside * (1.0 - smoothstep(0.8, 1.0, u_clear)));
}
`,ve=`${R}${z}${U}
in vec2 a_spot;
uniform vec4 u_bar;
uniform float u_slide;
out vec2 v_spot;
out vec3 v_closed;
out vec3 v_world;
void main() {
  vec2 flat_ = vec2(mix(u_bar.x, u_bar.y, a_spot.x), mix(u_bar.z, u_bar.w, a_spot.y));
  float out_ = PLANE - 0.19;
  vec2 share = vec2(REACH / (out_ + REACH));
  vec3 rest = vec3(flat_.x / share.x, out_, EYE + (flat_.y - EYE) / share.y);
  v_spot = a_spot;
  v_closed = rest + vec3(u_side * u_slide, 0.0, 0.0);
  v_world = swung(v_closed);
  gl_Position = project(v_world);
}
`,ye=`${R}${z}${B}
uniform float u_side;
${W}
in vec2 v_spot;
in vec3 v_closed;
in vec3 v_world;
uniform sampler2D u_bars;
uniform vec4 u_barCell;
out vec4 o_colour;
void main() {
  vec4 bar = texture(u_bars, mix(u_barCell.xz, u_barCell.yw, v_spot), ${I});
  if (bar.a < 0.01) discard;
  vec3 still = vec3(0.0, -1.0, 0.0);
  float fired = clamp((flame(v_world, facing(still)) + 0.006) / (flame(v_closed, still) + 0.006), 0.0, 1.8);
  vec3 light = unpack(bar.rgb) * (0.3 + 0.7 * fired * flicker(v_world)) * (1.0 + u_bolt * 1.4);
  o_colour = shown(light, bar.a * (1.0 - smoothstep(0.8, 1.0, u_clear)));
}
`,G={rate:.42,far:.62,octaves:2.1,dawns:.7},K={edge:.5,reach:.85,roll:.32,wisp:.55,door:-.08},q={low:.12,high:.92,dark:.36,gain:1.2},be=K.edge+K.reach+K.roll+K.wisp,xe=`${R}${z}
in vec2 a_spot;
uniform vec2 u_post;
out vec2 v_spot;
void main() {
  vec3 world = vec3(u_post.x + (a_spot.x - 0.5) * 2.6, u_post.y, 0.6 + a_spot.y * 2.7);
  v_spot = a_spot;
  gl_Position = project(world);
}
`,Se=`${R}${z}${B}
in vec2 v_spot;
uniform vec2 u_post;
out vec4 o_colour;
void main() {
  float own = u_post.x * 0.13;
  vec2 at = vec2((v_spot.x - 0.5) * 3.467, v_spot.y * 1.543 - 0.434);
  float rise = u_time * 0.42;
  float sway = (noise(vec2(own, u_time * 0.09)) - 0.5) * at.y * 0.7;
  float torn = (noise(vec2(at.x * 0.13 + own, at.y * 0.16 - rise)) - 0.5) * (0.25 + at.y * 1.15) + (noise(vec2(at.x * 0.31 + own, at.y * 0.36 - rise * 1.9)) - 0.5) * (0.1 + at.y * 0.55);
  float x = at.x - sway + torn * 0.55;
  float tall = 0.62 + 0.26 * noise(vec2(own + 0.4, u_time * 0.16)) + 0.1 * u_dawn;
  float up = at.y / tall;
  float wide = 0.44 * pow(clamp(1.0 - up, 0.0, 1.0), 0.7) * smoothstep(-0.02, 0.16, at.y + 0.06);
  float body = (1.0 - smoothstep(wide * 0.15 - 0.03, wide, abs(x))) * (1.0 - smoothstep(0.35, 1.02, up + torn * 0.6));
  body *= smoothstep(0.0, 0.05, at.y) * (1.0 - smoothstep(0.8, 1.0, at.y));
  body *= 0.62 + 0.75 * noise(vec2(at.x * 0.2 + own, at.y * 0.2 - rise * 1.3));
  float core = smoothstep(0.35, 1.1, body) * (1.0 - smoothstep(0.0, 0.75, up));
  vec3 light = mix(vec3(0.75, 0.13, 0.015), vec3(1.0, 0.42, 0.08), smoothstep(0.1, 0.6, body)) * body * 2.3 + vec3(1.0, 0.72, 0.32) * core * 2.6;
  float halo = exp(-length(vec2(at.x * 1.5, (at.y - 0.24) * 1.9)) * 3.1);
  vec3 glow = FIRE * halo * 0.34 * (0.8 + 0.4 * noise(vec2(u_time * 0.21 + (u_post.x < 0.0 ? 0.0 : 0.37), u_post.x < 0.0 ? 0.0 : 0.37)));
  float kept = 1.0 - smoothstep(0.12, 0.96, length((v_spot - vec2(0.5, 0.463)) * 2.0));
  vec3 colour = pack(light * u_fire) + pack(glow * u_fire) * kept * kept;
  o_colour = vec4(colour, max(colour.r, max(colour.g, colour.b)) * smoothstep(0.2, 0.9, body) * 0.7);
}
`,Ce=`${R}${z}
in vec4 a_seed;
uniform int u_kind;
uniform float u_since;
uniform float u_scale;
out float v_power;
out vec3 v_tint;
void main() {
  vec3 world = vec3(0.0);
  float size = 0.02;
  v_power = 0.0;
  v_tint = FIRE;
  if (u_kind == 0) {
    float life = 1.6 + a_seed.w * 2.2;
    float age = fract(u_time / life + a_seed.z);
    float side = a_seed.x < 0.5 ? -1.0 : 1.0;
    float turn = a_seed.y * 6.2832;
    world = vec3(side * 3.98 + cos(turn) * 0.24 * (1.0 + age * 1.6) + sin(age * 7.0 + a_seed.w * 9.0) * 0.12, -1.74 + sin(turn) * 0.24, 1.7 + age * (1.3 + a_seed.w * 1.9));
    size = mix(0.022, 0.008, age);
    v_power = smoothstep(0.0, 0.12, age) * pow(max(1.0 - age, 0.0), 1.4) * step(0.45, a_seed.y) * u_fire * 1.6;
    v_tint = mix(vec3(1.0, 0.62, 0.22), vec3(1.0, 0.24, 0.05), age);
  } else {
    float wait = a_seed.w * 0.5;
    float age = u_since - wait;
    float fade = 0.9 + a_seed.z * 1.5;
    if (age > 0.0 && age < fade) {
      float share = age / fade;
      if (u_kind == 1) {
        float turn = (a_seed.x - 0.5) * 3.0;
        world = vec3(sin(turn) * 3.6, 0.7 + a_seed.y * 0.7, 3.2 + cos(turn) * 3.6);
        world.z -= 0.35 * age + 1.1 * age * age * (0.4 + a_seed.y * 0.6);
        world.x += (a_seed.z - 0.5) * age * 0.3;
        size = mix(0.012, 0.07, a_seed.y * a_seed.y) * (1.0 + share * 2.2);
        v_power = 0.16;
      } else {
        world = vec3((a_seed.x - 0.5) * 6.4, 1.0 - age * (1.6 + a_seed.y * 2.6) * exp(-share), 0.06 + a_seed.z * 0.5 * share + a_seed.y * 0.3 * age);
        size = mix(0.1, 0.42, a_seed.y) * (0.6 + share * 1.8);
        v_power = 0.07;
      }
      v_power *= smoothstep(0.0, 0.1, share) * pow(max(1.0 - share, 0.0), 1.5);
      v_tint = mix(vec3(0.34, 0.3, 0.28), GAP * 1.5, u_dawn * 0.8);
    }
  }
  gl_Position = v_power > 0.0 ? project(world) : vec4(2.0, 2.0, 2.0, 1.0);
  gl_PointSize = clamp(size * u_scale / max(gl_Position.w, 0.4), 1.5, 220.0);
}
`,we=`${R}
in float v_power;
in vec3 v_tint;
uniform int u_kind;
out vec4 o_colour;
void main() {
  float away = length(gl_PointCoord - 0.5) * 2.0;
  float soft = u_kind == 0 ? exp(-away * away * 5.0) - 0.007 : pow(max(1.0 - away, 0.0), 1.6);
  if (soft <= 0.0) discard;
  float power = soft * v_power;
  o_colour = vec4(v_tint * power, u_kind == 0 ? 0.0 : power * 0.5);
}
`,Te=`${R}${z}
in vec2 a_spot;
in vec4 a_seed;
out float v_power;
out vec2 v_spot;
void main() {
  float y = mix(-15.2, 0.0, pow(a_seed.z, 0.6));
  float away = y + REACH;
  float reach = away * 0.72;
  float speed = 9.0 + a_seed.w * 3.5;
  float fall = fract(a_seed.y + u_time * speed / 16.0);
  vec3 low = vec3((a_seed.x * 2.0 - 1.0) * reach, y, 13.0 - fall * 16.0);
  float tall = 0.42 + a_seed.w * 0.3;
  float wide = 0.0022 + away * 0.00028;
  vec3 world = low + vec3((a_spot.x - 0.5) * wide * 2.0 + a_spot.y * tall * 0.07, 0.0, a_spot.y * tall);
  float fired = exp(-length(vec2(abs(world.x) - 3.98, world.z - 2.0)) * 0.55);
  v_power = 0.05 + fired * 0.16 * u_fire + u_bolt * 0.22 + u_dawn * 0.1 * exp(-abs(world.x) * 0.5);
  v_spot = a_spot;
  gl_Position = project(world);
}
`,Ee=`${R}
in float v_power;
in vec2 v_spot;
out vec4 o_colour;
void main() {
  float power = v_power * smoothstep(0.0, 0.5, v_spot.x) * (1.0 - smoothstep(0.5, 1.0, v_spot.x)) * smoothstep(0.0, 0.3, v_spot.y) * (1.0 - smoothstep(0.4, 1.0, v_spot.y));
  o_colour = vec4(vec3(0.72, 0.82, 1.0) * power, 0.0);
}
`,De=`${R}${z}${B}
in vec2 v_screen;
uniform vec4 u_view;
out vec4 o_colour;
void main() {
  vec2 plane = vec2(mix(u_view.x, u_view.y, v_screen.x), mix(u_view.z, u_view.w, v_screen.y) - EYE) / REACH;
  float sum = 0.0;
  float start = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  for (int index = 0; index < 10; index += 1) {
    float y = PLANE - 0.1 - (float(index) + start) * 0.75;
    float away = y - u_camera.y;
    if (away < 0.3) continue;
    vec3 at = vec3(plane.x * away + u_camera.x, y, plane.y * away + EYE + u_camera.z);
    float tall = 3.2 + sqrt(max(HALF * HALF - at.x * at.x, 0.0)) + (at.y - PLANE) * 0.2;
    float dusty = 0.45 + 1.1 * noise(vec2(at.x * 0.11 + u_time * 0.013, at.z * 0.09 + at.y * 0.05 - u_time * 0.03));
    sum += spill(at) * (1.0 - smoothstep(tall - 1.0, tall + 0.9, at.z)) * dusty * exp((at.y - PLANE) * 0.2);
  }
  vec3 light = pack(GAP * sum * 0.022 * u_dawn * (1.0 - u_clear) * (1.0 - u_mist));
  o_colour = vec4(light, dot(light, vec3(0.3333)));
}
`,Oe=`${R}${z}
in vec2 v_screen;
uniform vec4 u_view;
uniform float u_rush;
uniform sampler2D u_frame;
out vec4 o_colour;
void main() {
  vec2 ahead = vec2(-u_view.x / (u_view.y - u_view.x), (EYE - u_view.z) / (u_view.w - u_view.z));
  float early = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec4 sum = vec4(0.0);
  for (int at = 0; at < 14; at++) {
    float along = (float(at) + early) / 14.0 - 0.5;
    sum += texture(u_frame, mix(ahead, v_screen, 1.0 + along * u_rush));
  }
  o_colour = sum / 14.0;
}
`,ke=`${R}${z}${B}
in vec2 v_screen;
uniform vec4 u_view;
uniform float u_thin;
uniform float u_waited;
out vec4 o_colour;
float streamed(vec2 at) {
  float sum = 0.0;
  float power = 0.0;
  for (int layer = 0; layer < 2; layer++) {
    float age = u_time * ${G.rate.toFixed(3)} + float(layer) * 0.5;
    float share = fract(age);
    float weight = 1.0 - abs(2.0 * share - 1.0);
    vec2 shift = vec2(0.37, 0.61) * floor(age) + float(layer) * 0.29;
    sum += (clouds(at * ${G.far.toFixed(3)} * exp2(-${G.octaves.toFixed(3)} * share) + shift) - 0.5) * weight;
    power += weight * weight;
  }
  return clamp(0.5 + sum / sqrt(power), 0.0, 1.0);
}
float poured(vec2 at, float roll, float wisp) {
  vec2 door = vec2(0.0, ${K.door.toFixed(3)});
  float reach = length(at - door) / length(vec2(0.5 * u_size.x / u_size.y, 0.5) - door);
  float held = reach * ${K.reach.toFixed(3)} + smoothstep(0.25, 0.75, roll) * ${K.roll.toFixed(3)} + wisp * ${K.wisp.toFixed(3)};
  return smoothstep(0.0, ${K.edge.toFixed(3)}, u_mist * ${be.toFixed(3)} - held);
}
void main() {
  vec2 at = (v_screen - 0.5) * vec2(u_size.x / u_size.y, 1.0);
  float settled = u_thin >= 0.0 ? 1.0 : misted();
  float roll = clouds(at * 0.16 + vec2(u_time * 0.02, -u_time * 0.013));
  float wisp = streamed(at);
  float kept = 1.0 - smoothstep(0.0, 0.5, u_thin * 1.7 - max(roll * 0.6 + wisp * 0.35 - 0.25, 0.0) - length(at) * 0.25);
  vec3 bright = DAWN * (0.5 + 0.7 * exp(-dot(at, at) * 2.4));
  float banks = ${q.dark.toFixed(3)} + ${q.gain.toFixed(3)} * smoothstep(${q.low.toFixed(3)}, ${q.high.toFixed(3)}, wisp) * (0.6 + roll);
  vec3 light = mix(bright, u_mistColour * (0.86 + (0.4 + ${G.dawns.toFixed(3)} * (1.0 - exp(-u_waited))) * exp(-dot(at, at) * 2.0)), settled) * mix(0.72 + 0.62 * wisp * (0.6 + roll), banks, settled);
  float alpha = u_thin >= 0.0 ? kept : poured(at, roll, wisp);
  o_colour = shown(light, alpha);
}
`,J={y:-17,z:1.55},Y={wide:{left:-12.6,right:12.6,low:-3.1,high:11.075},tall:{left:-5.3,right:5.3,low:-7.2,high:15.74},door:{left:-3.75,right:3.75,low:-.2,high:7},passage:{left:-3.2,right:3.2,low:.1,high:6.4}},X={tallBelow:.7,near:.2,far:160,keystone:8.88,middle:4.35,head:{from:.155,fades:.08,atAspect:16/9},aside:{above:2.12,lowAbove:1.95,lowBelow:840,head:.07}};function Ae(e,t){let{above:n,lowAbove:r,lowBelow:i}=X.aside,a=e/Math.max(1,t);return a>=n||a>=r&&t<=i}function je(e,t,n){let{keystone:r,middle:i,head:a,aside:o}=X,s=e/Math.max(1,t),c=Ae(e,t)?o.head:a.from-a.fades*(s-a.atAspect);return Math.min(Y.wide.high,r+c*n,i+n/2)}function Me(e,t){let n=e/Math.max(1,t)<X.tallBelow?`tall`:`wide`,r=Y[n],i=r.right-r.left,a=r.high-r.low,o=Math.max(e/i,t/a),s=e/o/2,c=t/o/2,l=n===`tall`?(r.low+r.high)/2+c:je(e,t,c*2);return{name:n,window:{left:-s,right:s,low:l-2*c,high:l}}}function Ne(e){let{near:t,far:n}=X,r=-J.y,i=e.right-e.left,a=e.high-e.low,o=e.high+e.low-2*J.z;return new Float32Array([2*r/i,0,0,0,-(e.right+e.left)/i,-o/a,(n+t)/(n-t),1,0,2*r/a,0,0,0,0,-2*n*t/(n-t),0])}let Z={plateGrid:{wide:[420,238],tall:[210,450]},leafGrid:[120,220],passageGrid:[50,12],embers:90,dust:260,puffs:70,rain:420,slide:1.4,shaftFrom:.02,rushFrom:.002,frameUnit:11,posts:[-3.98,3.98],post:-1.74,depth:[.009,.25],bars:{low:[-1.37,1.37,.94,1.5],high:[-1.37,1.37,4.65,5.21]},barCells:{low:[0,1,0,.5],high:[0,1,.5,1]}},Pe={sky:[H,fe],beyond:[H,pe],passage:[me,he],leaf:[ge,_e],bar:[ve,ye],plate:[ce,le],post:[ue,de],shaft:[H,De],flame:[xe,Se],mote:[Ce,we],rain:[Te,Ee],rush:[H,Oe],mist:[H,ke]},Fe={u_noise:0,u_plate:1,u_shares:2,u_depth:3,u_sky:4,u_doors:5,u_relief:6,u_bars:7,u_passage:8,u_far:9,u_posts:10};function Ie(e){let t=[`sky`,`beyond`,`passage`,`leaf`,`bar`,`plate`,`post`,`shaft`,`flame`,`mote`,`rain`,`rush`,`mist`].map(t=>[t,k(e,Pe[t][0],Pe[t][1])]);return new Map(t.map(([t,n])=>[t,A(e,n)]))}function Le(e,t){let{gl:n,programs:r}=e,i={u_noise:se(n),u_plate:t.plate,u_shares:t.shares,u_depth:t.depth,u_sky:t.sky,u_doors:t.doors,u_relief:t.relief,u_bars:t.bars,u_passage:t.passage,u_far:t.far,u_posts:t.posts},a=[`u_noise`,`u_plate`,`u_shares`,`u_depth`,`u_sky`,`u_doors`,`u_relief`,`u_bars`,`u_passage`,`u_far`,`u_posts`];a.forEach(e=>{n.activeTexture(n.TEXTURE0+Fe[e]),n.bindTexture(n.TEXTURE_2D,i[e].texture)}),r.forEach(e=>{n.useProgram(e.program),a.forEach(t=>n.uniform1i(e.spot(t),Fe[t]))})}function Q(e){return[e.left,e.right,e.low,e.high]}function Re(t,n,r){let i=Ie(t);Le({gl:t,programs:i},n);let[a,o]=Z.plateGrid[r],s=N(t,1,1),c=N(t,a,o),l=N(t,Z.leafGrid[0],Z.leafGrid[1]),u=N(t,Z.passageGrid[0],Z.passageGrid[1]),d=P(t,Z.embers,71,!1),f=P(t,Z.dust,402,!1),p=P(t,Z.puffs,977,!1),m=P(t,Z.rain,1311,!0),h=ie(t,Z.frameUnit),g=[1,1],_=Me(1,1),v=(n,a)=>{let o=i.get(n);if(o===void 0)throw Error(`The gate has no ${n} program`);let{pose:s}=a;return t.useProgram(o.program),t.uniformMatrix4fv(o.spot(`u_lens`),!1,Ne(_.window)),t.uniform3f(o.spot(`u_camera`),s.across,s.eye,J.z+s.up),t.uniform4f(o.spot(`u_window`),...Q(Y[r])),t.uniform4f(o.spot(`u_doorWindow`),...Q(Y.door)),t.uniform4f(o.spot(`u_passageWindow`),...Q(Y.passage)),t.uniform1f(o.spot(`u_passageEye`),-6),t.uniform4f(o.spot(`u_view`),...Q(_.window)),t.uniform2f(o.spot(`u_size`),g[0],g[1]),t.uniform1f(o.spot(`u_time`),a.time),t.uniform1f(o.spot(`u_ring`),s.ring),t.uniform1f(o.spot(`u_angle`),s.angle),t.uniform1f(o.spot(`u_glow`),s.glow),t.uniform1f(o.spot(`u_fill`),a.fill),t.uniform1f(o.spot(`u_flash`),a.flash),t.uniform1f(o.spot(`u_seam`),s.seam),t.uniform1f(o.spot(`u_dawn`),s.dawn),t.uniform1f(o.spot(`u_fire`),a.fire),t.uniform1f(o.spot(`u_bolt`),a.bolt),t.uniform1f(o.spot(`u_clear`),s.clear),t.uniform1f(o.spot(`u_mist`),s.mist),t.uniform1f(o.spot(`u_thin`),a.mistAlone??-1),t.uniform1f(o.spot(`u_waited`),Math.max(0,(a.sincePart??0)-e.cross.takes.mist)),t.uniform3f(o.spot(`u_mistColour`),...a.mistColour),o},y=e=>{t.bindVertexArray(e.array),t.drawElements(t.TRIANGLES,e.count,t.UNSIGNED_INT,0)},b=e=>{e?t.enable(t.DEPTH_TEST):t.disable(t.DEPTH_TEST)},x=e=>{let n=v(`leaf`,e);[-1,1].forEach(e=>{t.uniform1f(n.spot(`u_side`),e),y(l)}),b(!1);let r=v(`bar`,e);[{side:-1,name:`low`,slide:e.pose.low},{side:1,name:`high`,slide:e.pose.high}].forEach(({side:e,name:n,slide:i})=>{t.uniform1f(r.spot(`u_side`),e),t.uniform1f(r.spot(`u_slide`),i*Z.slide),t.uniform4fv(r.spot(`u_bar`),Z.bars[n]),t.uniform4fv(r.spot(`u_barCell`),Z.barCells[n]),y(s)}),b(!0)},S=(e,n)=>{let r=v(e,n);Z.posts.forEach(e=>{t.uniform2f(r.spot(`u_post`),e,Z.post),y(s)})},C=(e,n,r,i)=>{let a=v(`mote`,e);t.uniform1i(a.spot(`u_kind`),n),t.uniform1f(a.spot(`u_since`),i),t.uniform1f(a.spot(`u_scale`),g[0]*-J.y/(_.window.right-_.window.left)),t.bindVertexArray(r.array),t.drawArrays(t.POINTS,0,r.count)},w=e=>{if(e.pose.rush<Z.rushFrom)return;h.take();let n=v(`rush`,e);t.uniform1f(n.spot(`u_rush`),e.pose.rush),t.uniform1i(n.spot(`u_frame`),Z.frameUnit),t.disable(t.BLEND),y(s),t.enable(t.BLEND)},T=e=>{e.pose.dawn>Z.shaftFrom&&e.pose.clear<1&&(v(`shaft`,e),y(s)),S(`flame`,e),C(e,0,d,0),e.sinceRelease!==null&&C(e,1,f,e.sinceRelease),e.sincePart!==null&&C(e,2,p,e.sincePart),v(`rain`,e),t.bindVertexArray(m.array),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,m.count)};return t.disable(t.CULL_FACE),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.depthFunc(t.LEQUAL),t.clearColor(0,0,0,0),{resize(e,n){g=[e,n],_=Me(e,n),h.resize(e,n),t.viewport(0,0,e,n)},draw(e){t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT);let n=t=>v(t,e);if(b(!1),e.mistAlone===null){n(`sky`),y(s),n(`beyond`),y(s),b(!0),n(`passage`),y(u),x(e);let r=n(`plate`);t.uniform2f(r.spot(`u_depthRange`),...Z.depth),y(c),t.depthMask(!1),S(`post`,e),T(e),t.depthMask(!0),b(!1),w(e)}e.pose.mist>0&&(n(`mist`),y(s)),t.bindVertexArray(null)}}}let $={scales:[1,.8,.64,.5],slowMs:24,slowFrames:24,fastFrames:150,hitch:3,longestMs:100,blend:.08,helped:.85,tries:2,givesUp:2};function ze(){let e=$.scales.length-1,t=0,n=0,r=0,i=0,a=0,o=!1,s=0,c=null,l=e=>{let n=e!==t;return t=e,r=0,i=0,n},u=()=>{if(o&&(n=Math.min(e,t+1)),o=!1,(c===null||a<c.mean*$.helped)&&(c={level:t,mean:a}),t-c.level<$.tries&&t<e)return l(t+1);let r=c.level;return c=null,r!==t&&(s+=1),l(r)},d=()=>(c=null,o=t>n,l(Math.max(n,t-1)));return{scale:()=>$.scales[t]??1,frame(e){let n=Math.min(e,$.longestMs),o=n>$.slowMs;return a=a===0?n:a+(n-a)*$.blend,r=o?r+1:Math.max(0,r-1),i=o?Math.max(0,i-$.fastFrames/$.hitch):i+1,r>$.slowFrames?s<$.givesUp?u():l(t):i>$.fastFrames&&d()}}}let Be={context:{alpha:!0,antialias:!0,depth:!0,premultipliedAlpha:!0,powerPreference:`high-performance`,preserveDrawingBuffer:!1}};async function Ve(e){let t=await fetch(e);if(!t.ok)throw Error(`The gate picture ${e} answered ${t.status}`);return t.blob()}async function He(e,t,n,r){let[i,a,o,s,c,l,u,d,f,p]=await Promise.all([t(e.plate),t(e.shares),t(e.depth),t(e.sky),t(e.far),t(e.posts),t(e.doors),t(e.relief),t(e.bars),t(e.passage)]),m=async(e,t,i)=>{let a=await n(e);try{return r(a,t,i)}finally{a.close()}};return{plate:await m(i,!1,!0),shares:await m(a,!0,!1),depth:await m(o,!1,!1),sky:await m(s,!1,!1),far:await m(c,!1,!0),posts:await m(l,!1,!0),doors:await m(u,!1,!0),relief:await m(d,!0,!0),bars:await m(f,!1,!0),passage:await m(p,!1,!0)}}function Ue(e){let t=null,n=null,r=[],i=e=>{t===null||n===null?r=[...r,e]:e.kind===`size`?n(e.width,e.height):t.order(e)},a=(a,o,s,c)=>{let l=[s,c],u=ze(),d=null,f=()=>{a.width=Math.max(1,Math.round(l[0]*u.scale())),a.height=Math.max(1,Math.round(l[1]*u.scale())),o.resize(a.width,a.height)};f(),n=(e,t)=>{l=[e,t],u=ze(),f()};let p=T({draw:e=>o.draw(e),say:e.say,chance:Math.random});t=p;let m=r;r=[],m.forEach(i);let h=t=>{let n=d===null?0:t-d;d=t,n>0&&u.frame(n)&&f(),p.frame(n/1e3),e.nextFrame(h)};e.nextFrame(h)},o=async t=>{let n=t.canvas.getContext(`webgl2`,Be.context);if(n===null)throw Error(`The gate has no WebGL 2`);t.canvas.addEventListener(`webglcontextlost`,()=>e.say(`failed`));let r=await He(t.urls,Ve,e=>createImageBitmap(e,{imageOrientation:`flipY`,premultiplyAlpha:`none`,colorSpaceConversion:`none`}),(e,t,r)=>re(n,e,t,r));a(t.canvas,Re(n,r,t.plate),t.width,t.height)};return{hear(t){t.kind===`start`?o(t).catch(()=>e.say(`failed`)):i(t)}}}let We=Ue({say:e=>self.postMessage(e,{}),nextFrame:e=>void self.requestAnimationFrame(e)});self.addEventListener(`message`,e=>We.hear(e.data))})();