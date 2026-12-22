import{Nn as e,On as t,er as n,k as r,o as i,p as a,s as o,st as s,tr as c}from"./three.core-C--5OK1a.js";var l=`
precision highp float;

uniform float uTime;

attribute vec3 aColor;     // per-vertex tint * gain
attribute vec3 aParam;     // (u along length, v across width, alpha)

varying vec3 vColor;
varying vec2 vUV;
varying float vAlpha;
varying float vViewZ;

void main() {
  vColor = aColor;
  vUV = aParam.xy;
  vAlpha = aParam.z;
  vec4 mv = modelViewMatrix * vec4( position, 1.0 );
  vViewZ = mv.z;
  gl_Position = projectionMatrix * mv;
}
`,u=`
precision highp float;

uniform sampler2D uDepth;
uniform vec2 uInvRes;
uniform vec2 uClip;
uniform float uSoftOn;
uniform float uGain;

varying vec3 vColor;
varying vec2 vUV;
varying float vAlpha;
varying float vViewZ;

float sat( float x ) { return clamp( x, 0.0, 1.0 ); }

void main() {
  // Across the width: bright toward the tip edge, soft to nothing at the hilt.
  float v = vUV.y;
  float radial = smoothstep( 0.0, 0.62, v ) * ( 1.0 - smoothstep( 0.93, 1.0, v ) );
  float core = pow( sat( ( v - 0.55 ) / 0.45 ), 2.2 );
  // Along the length: taper the old end out entirely.
  float along = pow( 1.0 - vUV.x, 1.75 );

  float a = ( radial * 0.62 + core * 0.75 ) * along * vAlpha * uGain;
  if ( a < 0.004 ) discard;

  if ( uSoftOn > 0.5 ) {
    float d = texture2D( uDepth, gl_FragCoord.xy * uInvRes ).x;
    float sceneZ = ( uClip.x * uClip.y ) / ( ( uClip.y - uClip.x ) * d - uClip.y );
    a *= sat( ( vViewZ - sceneZ ) / 0.30 );
  }

  vec3 col = vColor * ( 0.55 + core * 1.35 );
  gl_FragColor = vec4( col, sat( a ) );
}
`,d=new c,f=new c,p=new c,m=new c,h=new c,g=new c,_=class{constructor(e){this.n=e,this.inner=new Float32Array(e*3),this.outer=new Float32Array(e*3),this.count=0,this.head=0,this.active=!1,this.gain=0,this.taper=.55,this.maxStep=.34,this.color=new a(13623551),this.id=0,this.idle=0,this.bladeLen=0}reset(){this.count=0,this.head=0,this.gain=0,this.idle=0,this.bladeLen=0}_write(e,t,n,r,i,a){let o=this.head*3;this.inner[o]=e,this.inner[o+1]=t,this.inner[o+2]=n,this.outer[o]=r,this.outer[o+1]=i,this.outer[o+2]=a,this.head=(this.head+1)%this.n,this.count<this.n&&this.count++}_idx(e){return((this.head-1-e)%this.n+this.n)%this.n}_seed(e,t){this.count=0,this.head=0;for(let n=0;n<this.n;n++)this._write(e.x,e.y,e.z,t.x,t.y,t.z);this.bladeLen=e.distanceTo(t),this.gain=0}push(e,t){if(this.count===0){this._seed(e,t);return}let n=this._idx(0)*3;d.set(this.inner[n],this.inner[n+1],this.inner[n+2]),f.set(this.outer[n],this.outer[n+1],this.outer[n+2]);let r=d.distanceTo(e),i=e.distanceTo(t),a=this.bladeLen||i||1e-4;if(!Number.isFinite(r)||!Number.isFinite(i)||r>this.maxStep*3||i>a*1.6||i<a*.62){this._seed(e,t);return}this.bladeLen=i;let o=Math.max(1.6,i*4),s=o*o,c=0;for(;this.count>2&&c++<this.n;){let e=this._idx(this.count-1)*3,n=this.outer[e]-t.x,r=this.outer[e+1]-t.y,i=this.outer[e+2]-t.z;if(n*n+r*r+i*i<=s)break;this.count--}let l=f.distanceTo(t),u=l>this.maxStep?Math.min(4,Math.ceil(l/this.maxStep)):1;if(u===1){this._write(e.x,e.y,e.z,t.x,t.y,t.z);return}p.copy(f).sub(d),m.copy(t).sub(e);let _=p.length()||1e-4,v=m.length()||1e-4;p.multiplyScalar(1/_),m.multiplyScalar(1/v);for(let t=1;t<=u;t++){let n=t/u;g.copy(d).lerp(e,n),h.copy(p).lerp(m,n);let r=h.length();r<1e-5?h.copy(m):h.multiplyScalar(1/r);let i=_+(v-_)*n;this._write(g.x,g.y,g.z,g.x+h.x*i,g.y+h.y*i,g.z+h.z*i)}}},v=class{constructor(a={}){this.maxRibbons=Math.max(1,a.ribbons??6),this.samples=Math.max(6,a.samples??26);let d=this.samples-1,f=this.samples*2,p=this.maxRibbons*f;this.pos=new Float32Array(p*3),this.col=new Float32Array(p*3),this.par=new Float32Array(p*3);let m=new o;this.aPos=new i(this.pos,3),this.aCol=new i(this.col,3),this.aPar=new i(this.par,3),this.aPos.setUsage(r),this.aCol.setUsage(r),this.aPar.setUsage(r),m.setAttribute(`position`,this.aPos),m.setAttribute(`aColor`,this.aCol),m.setAttribute(`aParam`,this.aPar);let h=new Uint16Array(this.maxRibbons*d*6),g=0;for(let e=0;e<this.maxRibbons;e++){let t=e*f;for(let e=0;e<d;e++){let n=t+e*2,r=n+1,i=n+2,a=n+3;h[g++]=n,h[g++]=i,h[g++]=r,h[g++]=r,h[g++]=i,h[g++]=a}}m.setIndex(new i(h,1)),m.setDrawRange(0,0),m.boundingSphere=new e(new c,1e5),this.geometry=m,this.uniforms={uTime:{value:0},uDepth:{value:null},uInvRes:{value:new n(1/1600,1/900)},uClip:{value:new n(.25,900)},uSoftOn:{value:0},uGain:{value:1}},this.material=new t({uniforms:this.uniforms,vertexShader:l,fragmentShader:u,transparent:!0,depthTest:!0,depthWrite:!1,blending:2,side:2}),this.material.name=`Nona.vfxTrails`,this.material.userData.noCSM=!0,this.mesh=new s(m,this.material),this.mesh.name=`vfxTrails`,this.mesh.frustumCulled=!1,this.mesh.matrixAutoUpdate=!1,this.mesh.renderOrder=19,this.mesh.userData.noGBuffer=!0,this.mesh.userData.noCSM=!0,this.mesh.visible=!1,this.ribbons=[];for(let e=0;e<this.maxRibbons;e++){let t=new _(this.samples);t.id=e,this.ribbons.push(t)}this._segs=d,this._vpr=f}acquire(e={}){for(let t=0;t<this.ribbons.length;t++){let n=this.ribbons[t];if(!n.active)return n.active=!0,n.reset(),e.color!==void 0&&n.color.set(e.color),n.taper=e.taper??.55,n.maxStep=e.maxStep??.34,n}return null}release(e){e&&(e.active=!1,e.reset())}clear(){for(let e of this.ribbons)e.active=!1,e.reset();this.geometry.setDrawRange(0,0),this.mesh.visible=!1}build(){let e=this.pos,t=this.col,n=this.par,r=0,i=0;for(let a=0;a<this.ribbons.length;a++){let o=this.ribbons[a],s=a,c=s*this._vpr;if(!o.active||o.gain<=.008||o.count<2){for(let t=0;t<this._vpr;t++){let r=(c+t)*3;n[r]=0,n[r+1]=0,n[r+2]=0,e[r]=0,e[r+1]=-9999,e[r+2]=0}continue}r++;let l=o.count,u=o.color.r*o.gain,d=o.color.g*o.gain,f=o.color.b*o.gain;for(let r=0;r<this.samples;r++){let i=Math.min(r,l-1),a=o._idx(i)*3,s=r/(this.samples-1),p=1-o.taper*s,m=o.inner[a],h=o.inner[a+1],g=o.inner[a+2],_=o.outer[a],v=o.outer[a+1],y=o.outer[a+2],b=m+(_-m)*p,x=h+(v-h)*p,S=g+(y-g)*p,C=Math.abs(_-m)+Math.abs(v-h)+Math.abs(y-g)<.01?0:1,w=(c+r*2)*3;e[w]=m,e[w+1]=h,e[w+2]=g,t[w]=u,t[w+1]=d,t[w+2]=f,n[w]=s,n[w+1]=0,n[w+2]=C,w+=3,e[w]=b,e[w+1]=x,e[w+2]=S,t[w]=u,t[w+1]=d,t[w+2]=f,n[w]=s,n[w+1]=1,n[w+2]=C}i=Math.max(i,(s+1)*this._segs*6)}this.aPos.needsUpdate=!0,this.aCol.needsUpdate=!0,this.aPar.needsUpdate=!0,this.geometry.setDrawRange(0,i),this.mesh.visible=r>0}setDepth(e,t,n,r,i){this.uniforms.uDepth.value=e,this.uniforms.uSoftOn.value=+!!e,this.uniforms.uInvRes.value.set(t,n),this.uniforms.uClip.value.set(r,i)}dispose(){this.geometry.dispose(),this.material.dispose()}};export{v as TrailSystem};