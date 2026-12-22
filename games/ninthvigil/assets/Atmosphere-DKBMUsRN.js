import{$ as e,Kn as t,Pt as n,Q as r,S as i,tr as a,vn as o}from"./three.core-C--5OK1a.js";import{r as s}from"./index-lx3R796n.js";var c=Math.PI*2,l=(e,t,n)=>e<t?t:e>n?n:e,u=(e,t,n)=>e+(t-e)*n,d=(e,t,n)=>{let r=l((n-e)/(t-e||1e-6),0,1);return r*r*(3-2*r)},f=e=>e*e*e*(e*(e*6-15)+10),p={clear:{turbidity:2.4,rayleigh:2.35,mieCoefficient:.0042,mieG:.795,cloudCoverage:.47,cloudDensity:.85,cloudAbsorb:2.6,cloudPowder:.75,cloudSpeed:.0042,cloudTop:.62,skyGain:1,sunMul:1,fogMul:1,fogFall:.045,fogInscatter:1,desat:0,tint:[1,1,1],shadowStrength:.3,twilightGain:1.85},fair:{turbidity:3.4,rayleigh:2.1,mieCoefficient:.006,mieG:.78,cloudCoverage:.58,cloudDensity:.95,cloudAbsorb:3,cloudPowder:.75,cloudSpeed:.005,cloudTop:.66,skyGain:.98,sunMul:.92,fogMul:1.15,fogFall:.043,fogInscatter:1.05,desat:.04,tint:[1,.99,.98],shadowStrength:.34,twilightGain:1.8},overcast:{turbidity:8.5,rayleigh:1.35,mieCoefficient:.0135,mieG:.735,cloudCoverage:.8,cloudDensity:1.15,cloudAbsorb:4.4,cloudPowder:.45,cloudSpeed:.0068,cloudTop:.8,skyGain:.8,sunMul:.36,fogMul:1.75,fogFall:.036,fogInscatter:.55,desat:.38,tint:[.9,.93,.99],shadowStrength:.22,twilightGain:1.25},rain:{turbidity:10.5,rayleigh:1.15,mieCoefficient:.0165,mieG:.7,cloudCoverage:.88,cloudDensity:1.3,cloudAbsorb:5.2,cloudPowder:.35,cloudSpeed:.0092,cloudTop:.86,skyGain:.7,sunMul:.24,fogMul:2.05,fogFall:.032,fogInscatter:.42,desat:.48,tint:[.86,.91,1],shadowStrength:.18,twilightGain:1},storm:{turbidity:15,rayleigh:.95,mieCoefficient:.0225,mieG:.63,cloudCoverage:.96,cloudDensity:1.55,cloudAbsorb:6.4,cloudPowder:.25,cloudSpeed:.0135,cloudTop:.95,skyGain:.56,sunMul:.14,fogMul:2.55,fogFall:.028,fogInscatter:.3,desat:.56,tint:[.8,.86,.95],shadowStrength:.14,twilightGain:.8},mist:{turbidity:5.5,rayleigh:1.8,mieCoefficient:.011,mieG:.76,cloudCoverage:.52,cloudDensity:.85,cloudAbsorb:3.2,cloudPowder:.6,cloudSpeed:.0032,cloudTop:.7,skyGain:.92,sunMul:.6,fogMul:3.1,fogFall:.07,fogInscatter:1.15,desat:.3,tint:[.95,.96,1],shadowStrength:.2,twilightGain:1.5},snow:{turbidity:6.5,rayleigh:1.6,mieCoefficient:.0125,mieG:.74,cloudCoverage:.86,cloudDensity:1.05,cloudAbsorb:3.6,cloudPowder:.6,cloudSpeed:.0058,cloudTop:.78,skyGain:.88,sunMul:.42,fogMul:2.1,fogFall:.04,fogInscatter:.85,desat:.42,tint:[.94,.96,1.02],shadowStrength:.2,twilightGain:1.3},ember:{turbidity:11,rayleigh:.85,mieCoefficient:.019,mieG:.845,cloudCoverage:.74,cloudDensity:1.25,cloudAbsorb:4.8,cloudPowder:.5,cloudSpeed:.0075,cloudTop:.88,skyGain:.72,sunMul:.45,fogMul:1.9,fogFall:.038,fogInscatter:1.6,desat:.1,tint:[1.22,.74,.52],shadowStrength:.24,twilightGain:2.3}};p.none=p.clear,p.sunny=p.clear,p.cloudy=p.overcast,p.fog=p.mist,p.ash=p.ember,p.thunder=p.storm;function m(e){return p[e]??p.clear}var h=[5804542996261093e-21,13562911419845635e-21,30265902468824876e-21],g=[183999185144339.78,277980239196605.28,407904795438610.94],_=8400,v=1250,y=780,b=.12,x=3.2;function S(e){let t=Math.max(e[0],e[1],e[2]);if(t<=0)return e;let n=1/(1+t/x);return e[0]*=n,e[1]*=n,e[2]*=n,e}function C(e){let t=(e-.25)*c,n=.4,r=-.62,i=Math.cos(t),o=Math.sin(t),s=Math.cos(n),l=Math.sin(n),u=o*s,d=o*l,f=Math.cos(r),p=Math.sin(r),m=i*f+d*p,h=-i*p+d*f;return new a(m,u,h).normalize()}function w(e){let t=(e-.25)*c+Math.PI+.62,n=-.28,r=-.27,i=Math.cos(t),o=Math.sin(t),s=Math.cos(n),l=Math.sin(n),u=o*s,d=o*l,f=Math.cos(r),p=Math.sin(r);return new a(i*f+d*p,u,-i*p+d*f).normalize()}function T(e,t){let n=.2*e*1e-17;return t[0]=.434*n*g[0],t[1]=.434*n*g[1],t[2]=.434*n*g[2],t}function E(e,t,n={}){let r=m(t),i=C(e),a=w(e),o=i.y,s=y*d(-.26,.09,o)**1.28*r.skyGain,c=1-d(-.05,.3,o),u=r.rayleigh*(1+.55*c),f=r.turbidity*(1+.35*c),p=r.mieCoefficient*(1+.85*c),g=1-l(1-Math.exp(o*4e5/45e4),0,1),_=Math.max(u-(1-g),.02),v=[h[0]*_,h[1]*_,h[2]*_],b=T(f,[0,0,0]),x=[b[0]*p,b[1]*p,b[2]*p],S=d(.055,-.145,o),E=Math.exp(-(((o+.015)/.175)**2)),D=d(-.06,.1,a.y);return{timeOfDay:e,weather:t,w:r,sunDir:i,moonDir:a,sunY:o,betaR:v,betaM:x,sunE:s,mieG:r.mieG,turbidity:f,rayleigh:_,night:S,twilight:E,twilightGain:r.twilightGain,moonUp:D,sunUp:d(-.09,.07,o),lightUp:d(-.26,.05,o),desat:r.desat,tint:r.tint,interior:!!n.interior}}function D(e){return .05968310365946075*(1+(e*.5+.5)*(e*.5+.5))}function O(e,t){let n=t*t;return .07957747154594767*((1-n)/Math.max(1-2*t*e+n,1e-4)**1.5)}function k(e,t=[1,1,1]){let n=V(e,{y:Math.max(e.sunDir.y,-.05)}),r=Math.max(n[0],n[1],n[2],1e-6);t[0]=n[0]/r,t[1]=Math.max(n[1]/r,.48*t[0]),t[2]=Math.max(n[2]/r,.26*t[0]);let i=1-l((e.sunDir.y+.05)/.35,0,1);return t[1]=u(t[1],t[1]*.95,i),t[2]=u(t[2],t[2]*.8,i),t}var A=.118,j=.62,ee=.71,te=4.9,M=.52,N=.3,ne=1,re=.82,ie=.8,ae=.76,P=.22,oe=.5,F=e=>.2126*e[0]+.7152*e[1]+.0722*e[2];function I(e,t,n){let r=F(e),i=r>1e-7?t/r:0;return n[0]=e[0]*i,n[1]=e[1]*i,n[2]=e[2]*i,n}function L(e,t){let n=Math.max(e[0],e[1],e[2]);if(n<=1e-7)return e;let r=(n-Math.min(e[0],e[1],e[2]))/n;if(r<=t)return e;let i=F(e),a=1-t/r;return e[0]=u(e[0],i,a),e[1]=u(e[1],i,a),e[2]=u(e[2],i,a),e}function R(e,t,n,r){return r[0]=u(e[0],t[0],n),r[1]=u(e[1],t[1],n),r[2]=u(e[2],t[2],n),r}function z(e,t){let n=Math.max(e[0],e[1],e[2],1e-7);return t[0]=e[0]/n,t[1]=e[1]/n,t[2]=e[2]/n,t}function B(e,t,n={}){let r=n.biomeHaze??[.38,.4,.45],i=l(n.fogAmount??.4,0,1),a=t.x,o=t.y,s=t.z,c=H(e,0,1,0,[0,0,0]),d=H(e,a,o,s,[0,0,0]),f=H(e,-a,o,-s,[0,0,0]),p=Math.max(F([(d[0]+f[0]+2*c[0])*.25,(d[1]+f[1]+2*c[1])*.25,(d[2]+f[2]+2*c[2])*.25]),1e-5),m=A*p**+j,h=1-l((e.sunDir.y+.05)/.35,0,1),g=z(V(e,{y:.06}),[0,0,0]);g[1]=Math.max(g[1],.46*g[0]),g[2]=Math.max(g[2],.25*g[0]);let _=z(d,[0,0,0]),v=z(f,[0,0,0]),y=z(r,[0,0,0]),b=L(R(_,g,.2+.44*h,[0,0,0]),.34),x=L(R(v,y,.3,[0,0,0]),.3),S=L(R(v,y,.58,[0,0,0]),.26),C=L(R(S,y,.35,[0,0,0]),.2),w=l(n.weatherIntensity??1,0,1),T=l((u(1,e.w.fogMul,w)-1)/1.6,0,1),E=u(u(ee,.8,T*.6),.9,e.sunUp),D=u(M,.42,T*.55+i*.18),O=I(b,m,[0,0,0]),k=I(x,m*E,[0,0,0]),B=I(S,m*D,[0,0,0]),U=N*u(.6,1,h)*u(1,.55,e.desat)*(1-.55*e.night),W=I(L(R(b,g,.3+.7*h,[0,0,0]),.34),m*U,[0,0,0]),G=L(R(b,g,.26,[0,0,0]),P),K=L(R(x,G,.62,[0,0,0]),P),q=L(R(S,G,.66,[0,0,0]),P),J=u(1,te*ie,e.sunUp),Y=I(G,m*J*ne,[0,0,0]),X=I(K,m*J*re,[0,0,0]),Z=I(q,m*ae*u(.8,1.25,i),[0,0,0]),Q=m*oe;return{skyline:m,skyLum:p,hi:O,opp:k,lo:B,glow:W,hazeNear:Z,hazeSun:Y,hazeOpp:X,rock:[I(C,Q*1,[0,0,0]),I(C,Q*.94,[0,0,0]),I(C,Q*.87,[0,0,0])],rim:I(g,m*.42,[0,0,0]),lowSun:h}}function V(e,t){let n=Math.max(0,t.y),r=Math.acos(l(n,-1,1)),i=1/(Math.cos(r)+.15*Math.max(93.885-r*180/Math.PI,.001)**-1.253),a=_*i,o=v*i;return[Math.exp(-(e.betaR[0]*a+e.betaM[0]*o)),Math.exp(-(e.betaR[1]*a+e.betaM[1]*o)),Math.exp(-(e.betaR[2]*a+e.betaM[2]*o))]}function H(e,t,n,r,i=[0,0,0]){let a=Math.hypot(t,n,r)||1;t/=a,n/=a,r/=a;let o=V(e,{y:n}),s=t*e.sunDir.x+n*e.sunDir.y+r*e.sunDir.z,c=D(s),f=O(s,e.mieG),p=l(e.sunDir.y,-1,1),m=l(Math.max(1-p,0)**5,0,1);for(let t=0;t<3;t++){let n=(e.betaR[t]*c+e.betaM[t]*f)/(e.betaR[t]+e.betaM[t]),r=Math.max(e.sunE*n*(1-o[t]),0)**1.5,a=Math.max(e.sunE*n*o[t],0)**.5;r*=u(1,a,m);let s=.1*o[t];i[t]=(r+s)*.04*b}i[1]+=3e-4,i[2]+=75e-5;let h=Math.exp(-Math.max(n,0)/.135),g=d(-.17,.005,n),_=e.sunDir.x,v=e.sunDir.z,y=Math.hypot(_,v)||1e-5,x=Math.hypot(t,r)||1e-5,C=l((t*_+r*v)/(x*y)*.5+.5,0,1)**2.4,w=e.twilight*e.twilightGain,T=[1,.335,.095],E=[.63,.255,.3],k=[.155,.17,.345],A=Math.exp(-(((n-.105)/.095)**2))*(1-C)*e.twilight*.55*e.twilightGain;for(let e=0;e<3;e++){let t=u(E[e],T[e],C*C);i[e]+=u(k[e],t,C)*w*h*g,i[e]+=[.3,.155,.215][e]*A}if(e.night>.001){let a=Math.exp(-Math.max(n,0)/.26),o=[u(.0062,.0268,a),u(.0086,.0312,a),u(.0232,.047,a)],s=l(t*e.moonDir.x+n*e.moonDir.y+r*e.moonDir.z,-1,1),c=Math.max(s,0)**5*.055*e.moonUp;for(let t=0;t<3;t++)i[t]+=(o[t]+c*[.72,.8,1][t])*e.night}S(i);let j=i[0]*.2126+i[1]*.7152+i[2]*.0722;for(let t=0;t<3;t++)i[t]=u(i[t],j,e.desat)*e.tint[t],i[t]>=0||(i[t]=0);return i}var U=(e,t)=>(e%t+t)%t;function W(e,t,n,r){let i=Math.floor(e),a=Math.floor(t),o=e-i,l=t-a,d=f(o),p=f(l),m=(e,t,i,a)=>{let o=s(U(e,n),U(t,n),r)*c;return Math.cos(o)*i+Math.sin(o)*a};return u(u(m(i,a,o,l),m(i+1,a,o-1,l),d),u(m(i,a+1,o,l-1),m(i+1,a+1,o-1,l-1),d),p)*.7071+.5}function G(e,t,n,r,i,a=.5,o=!1){let s=.5,c=n,l=0,u=0;for(let n=0;n<r;n++){let r=W(e*c,t*c,c,i+n*131);o&&(r=1-Math.abs(r*2-1)),l+=r*s,u+=s,s*=a,c*=2}return l/u}function K(e,t,n,r){let i=e*n,a=t*n,o=Math.floor(i),c=Math.floor(a),u=1e9;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let l=o+t,d=c+e,f=U(l,n),p=U(d,n),m=l+s(f,p,r),h=d+s(f,p,r+977),g=m-i,_=h-a,v=g*g+_*_;v<u&&(u=v)}return l(Math.sqrt(u),0,1)}function q(e,t,n,r,i=3){return i<=1?1-K(e,t,n,r):i===2?(1-K(e,t,n,r))*.66+(1-K(e,t,n*2,r+31))*.34:(1-K(e,t,n,r))*.55+(1-K(e,t,n*2,r+31))*.3+(1-K(e,t,n*4,r+67))*.15}var J=(e,t,n,r,i)=>r+(l(e,Math.min(t,n),Math.max(t,n))-t)/(n-t||1e-6)*(i-r),Y=new Map;function X(a=256,s=20873){let c=`${a}:${s}`,u=Y.get(c);if(u)return u;let d=new Uint8Array(a*a*4),f=new Float32Array(a*a),p=1/a,m=1/0,h=-1/0;for(let e=0;e<a;e++){let t=e*p;for(let n=0;n<a;n++){let r=n*p,i=(G(r,t,3,3,s+5)-.5)*.38,o=(G(r,t,3,3,s+71)-.5)*.38,c=J(G(r+i,t+o,4,5,s),q(r+i*.5,t+o*.5,5,s+211,3)-1,1,0,1);c=l(c**1.12,0,1);let u=q(r,t,9,s+401,2),g=q(r,t,26,s+733,1),_=G(r,t,2,4,s+909,.55,!0),v=(e*a+n)*4;d[v+1]=l(u,0,1)*255|0,d[v+2]=l(g,0,1)*255|0,d[v+3]=l(_,0,1)*255|0,f[e*a+n]=c,c<m&&(m=c),c>h&&(h=c)}}let g=1/Math.max(h-m,1e-4);for(let e=0;e<f.length;e++){let t=l((f[e]-m)*g,0,1);f[e]=t,d[e*4]=t*255|0}let _=new i(d,a,a,n,t);_.wrapS=_.wrapT=o,_.magFilter=r,_.minFilter=e,_.generateMipmaps=!0,_.colorSpace=``,_.needsUpdate=!0,_.name=`nona.cloudNoise`;let v={texture:_,field:f,size:a};return Y.set(c,v),v}function Z(a,s,c=1){let{field:u,size:d}=a,f=d*d,p=new Float32Array(f),m=Math.max(1,Math.round(2+c*3)),h=new Float32Array(f),g=1/(m*2+1);for(let e=0;e<d;e++)for(let t=0;t<d;t++){let n=0;for(let r=-m;r<=m;r++)n+=u[e*d+U(t+r,d)];h[e*d+t]=n*g}for(let e=0;e<d;e++)for(let t=0;t<d;t++){let n=0;for(let r=-m;r<=m;r++)n+=h[U(e+r,d)*d+t];p[e*d+t]=n*g}let _=new Uint8Array(f*4),v=l(s,0,1),y=1-v,b=Math.max(v*.55,.12);for(let e=0;e<f;e++){let t=l((p[e]-y)/b,0,1),n=l(1-t*t*(3-2*t),0,1)*255|0,r=e*4;_[r]=n,_[r+1]=n,_[r+2]=n,_[r+3]=255}let x=new i(_,d,d,n,t);return x.wrapS=x.wrapT=o,x.magFilter=r,x.minFilter=e,x.generateMipmaps=!0,x.colorSpace=``,x.needsUpdate=!0,x.name=`nona.cloudShadow`,x}var Q=`
float skHash11( float p ) {
  p = fract( p * 0.1031 );
  p *= p + 33.33;
  p *= p + p;
  return fract( p );
}
float skHash21( vec2 p ) {
  vec3 p3 = fract( vec3( p.xyx ) * 0.1031 );
  p3 += dot( p3, p3.yzx + 33.33 );
  return fract( ( p3.x + p3.y ) * p3.z );
}
float skHash13( vec3 p3 ) {
  p3 = fract( p3 * 0.1031 );
  p3 += dot( p3, p3.zyx + 31.32 );
  return fract( ( p3.x + p3.y ) * p3.z );
}
vec3 skHash33( vec3 p3 ) {
  p3 = fract( p3 * vec3( 0.1031, 0.1030, 0.0973 ) );
  p3 += dot( p3, p3.yxz + 33.33 );
  return fract( ( p3.xxy + p3.yxx ) * p3.zyx );
}
float skNoise2( vec2 x ) {
  vec2 i = floor( x ), f = fract( x );
  f = f * f * ( 3.0 - 2.0 * f );
  float a = skHash21( i );
  float b = skHash21( i + vec2( 1.0, 0.0 ) );
  float c = skHash21( i + vec2( 0.0, 1.0 ) );
  float d = skHash21( i + vec2( 1.0, 1.0 ) );
  return mix( mix( a, b, f.x ), mix( c, d, f.x ), f.y );
}
float skNoise3( vec3 x ) {
  vec3 i = floor( x ), f = fract( x );
  f = f * f * ( 3.0 - 2.0 * f );
  float n000 = skHash13( i );
  float n100 = skHash13( i + vec3( 1.0, 0.0, 0.0 ) );
  float n010 = skHash13( i + vec3( 0.0, 1.0, 0.0 ) );
  float n110 = skHash13( i + vec3( 1.0, 1.0, 0.0 ) );
  float n001 = skHash13( i + vec3( 0.0, 0.0, 1.0 ) );
  float n101 = skHash13( i + vec3( 1.0, 0.0, 1.0 ) );
  float n011 = skHash13( i + vec3( 0.0, 1.0, 1.0 ) );
  float n111 = skHash13( i + vec3( 1.0, 1.0, 1.0 ) );
  return mix(
    mix( mix( n000, n100, f.x ), mix( n010, n110, f.x ), f.y ),
    mix( mix( n001, n101, f.x ), mix( n011, n111, f.x ), f.y ), f.z );
}
float skFbm3a( vec3 p ) {
  return skNoise3( p ) * 0.5333 + skNoise3( p * 2.03 + 17.1 ) * 0.2667
       + skNoise3( p * 4.11 + 5.7 ) * 0.1333 + skNoise3( p * 8.33 + 29.3 ) * 0.0667;
}
float skFbm2a( vec2 p ) {
  return skNoise2( p ) * 0.5161 + skNoise2( p * 2.07 + 13.1 ) * 0.2581
       + skNoise2( p * 4.13 + 7.3 ) * 0.1290 + skNoise2( p * 8.21 + 31.7 ) * 0.0645
       + skNoise2( p * 16.7 + 3.9 ) * 0.0323;
}
mat2 skRot( float a ) { float c = cos( a ), s = sin( a ); return mat2( c, -s, s, c ); }
`,se=`
const float SK_PI = 3.141592653589793;
float skRayleighPhase( float c ) { float k = c * 0.5 + 0.5; return 0.05968310365946075 * ( 1.0 + k * k ); }
float skHG( float c, float g ) {
  float g2 = g * g;
  return 0.07957747154594767 * ( ( 1.0 - g2 ) / pow( max( 1.0 + g2 - 2.0 * g * c, 1e-4 ), 1.5 ) );
}
vec3 skExtinction( float dirY ) {
  float zA = acos( max( 0.0, dirY ) );
  float inv = 1.0 / ( cos( zA ) + 0.15 * pow( max( 93.885 - degrees( zA ), 1e-3 ), -1.253 ) );
  return exp( - ( uBetaR * ( 8.4e3 * inv ) + uBetaM * ( 1.25e3 * inv ) ) );
}
vec3 skAtmosphere( vec3 dir ) {
  vec3 Fex = skExtinction( dir.y );
  float cosT = dot( dir, uSunDir );
  vec3 bR = uBetaR * skRayleighPhase( cosT );
  vec3 bM = uBetaM * skHG( cosT, uMieG );
  vec3 ratio = ( bR + bM ) / ( uBetaR + uBetaM );
  vec3 Lin = pow( max( uSunE * ratio * ( 1.0 - Fex ), vec3( 0.0 ) ), vec3( 1.5 ) );
  float t = clamp( pow( max( 1.0 - uSunDir.y, 0.0 ), 5.0 ), 0.0, 1.0 );
  Lin *= mix( vec3( 1.0 ), pow( max( uSunE * ratio * Fex, vec3( 0.0 ) ), vec3( 0.5 ) ), t );
  vec3 L0 = vec3( 0.1 ) * Fex;
  return ( Lin + L0 ) * ( 0.04 * ${b.toFixed(5)} ) + vec3( 0.0, 0.0003, 0.00075 );
}
vec3 skTwilight( vec3 dir ) {
  float horiz = exp( - max( dir.y, 0.0 ) / 0.135 );
  float below = smoothstep( -0.17, 0.005, dir.y );
  vec2 dl = normalize( vec2( dir.x, dir.z ) + vec2( 1e-5 ) );
  vec2 sl = normalize( vec2( uSunDir.x, uSunDir.z ) + vec2( 1e-5 ) );
  float az = pow( clamp( dot( dl, sl ) * 0.5 + 0.5, 0.0, 1.0 ), 2.4 );
  vec3 warm = vec3( 1.00, 0.335, 0.095 );
  vec3 midc = vec3( 0.63, 0.255, 0.30 );
  vec3 cold = vec3( 0.155, 0.170, 0.345 );
  vec3 band = mix( cold, mix( midc, warm, az * az ), az ) * ( uTwilight * uTwilightGain ) * horiz * below;
  float bov = exp( - pow( ( dir.y - 0.105 ) / 0.095, 2.0 ) ) * ( 1.0 - az ) * uTwilight * 0.55 * uTwilightGain;
  return band + vec3( 0.30, 0.155, 0.215 ) * bov;
}
vec3 skNightBase( vec3 dir ) {
  float hz = exp( - max( dir.y, 0.0 ) / 0.26 );
  vec3 nb = vec3( mix( 0.0062, 0.0268, hz ), mix( 0.0086, 0.0312, hz ), mix( 0.0232, 0.0470, hz ) );
  float mWash = pow( max( dot( dir, uMoonDir ), 0.0 ), 5.0 ) * 0.055 * uMoonUp;
  return nb + mWash * vec3( 0.72, 0.80, 1.0 );
}
vec3 skKnee( vec3 c ) {
  float m = max( max( c.r, c.g ), c.b );
  return c / ( 1.0 + m * ${(1/x).toFixed(6)} );
}
vec3 skGrade( vec3 c ) {
  float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
  return mix( c, vec3( l ), uDesat ) * uTint;
}
`,ce=`
vec3 skAerialBand( vec3 dir, vec2 keyAz ) {
  float hl = max( length( dir.xz ), 1e-4 );
  float s = -dir.y / hl;                                   // tan(depression)
  vec2 dl = normalize( dir.xz + vec2( 1e-5 ) );
  float side = clamp( dot( dl, keyAz ) * 0.5 + 0.5, 0.0, 1.0 );

  vec3 hi = mix( uBandOpp, uBandHi, pow( side, uBandCurve.z ) );
  float d = clamp( ( s - uBandCurve.x ) * uBandCurve.y, 0.0, 1.0 );
  vec3 col = mix( hi, uBandLo, pow( d, uBandCurve.w ) );

  col += uBandGlow * exp( - max( s - uBandCurve.x, 0.0 ) / uBandGlowW ) * pow( side, 2.6 );

  float azp = atan( dir.z, dir.x );
  float st1 = skFbm2a( vec2( azp * 0.92, s * 3.6 ) );
  float st2 = skNoise2( vec2( azp * 2.70, s * 9.1 ) + 11.3 );
  col *= uBandStrat.x + uBandStrat.y * st1 + uBandStrat.z * st2;
  return max( col, vec3( 0.0 ) );
}
`,le=`
/* Ridged azimuthal profile — five octaves, explicit seed / frequency / power.
   The frequencies are high on purpose. A 48 deg FOV spans roughly 40 deg of
   azimuth, so a fundamental of 3-6 cycles per full turn puts less than half a
   crest in frame and the silhouette reads as one smooth wave rather than as a
   range. 15-29 cycles per turn puts 2-4 crests plus their octaves in shot. */
float skHzRidge( float az, float freq, float seed, float pw ) {
  vec2 c = vec2( cos( az ), sin( az ) );
  float h = 0.0, amp = 0.5, fr = freq, nrm = 0.0;
  for ( int i = 0; i < 5; i ++ ) {
    float n = skNoise2( c * fr + seed );
    n = 1.0 - abs( n * 2.0 - 1.0 );
    h += n * amp; nrm += amp;
    amp *= 0.52; fr *= 2.07;
  }
  return pow( clamp( h / nrm, 0.0, 1.0 ), pw );
}

/**
 * One receding silhouette layer. Returns rgb in .xyz and coverage in .w, and
 * writes its skyline (in tan(depression)) to 'topOut' so the caller can spill
 * haze above the crest.
 *
 * base/amp are in tan(depression); the skyline sits at base - ridge * amp, so a
 * bigger ridge value reads HIGHER in the frame.
 */
vec4 skHzLayer(
  float az, float s, float aa,
  float base, float amp, float bodySpan, float freq, float seed, float pw,
  vec3 rock, vec3 haze, float fogMix, float poolMix, float mist,
  float spireCount, vec3 rimCol, float rimGain, vec2 sunAz,
  float bandStep, float bandAmp, float bandCount, vec2 bandHaze,
  out float topOut
) {
  float ridge = skHzRidge( az, freq, seed, pw );
  float top = base - ridge * amp;

  /* Broken crenellated spires on the farthest ridge only (spireCount > 0).
     The lift is capped well under amp on purpose: the crest is authored just
     inside the top scanline, so a tall spire would be guillotined by the frame
     edge instead of breaking the skyline. */
  if ( spireCount > 0.5 ) {
    float u = az * 0.15915494 + 0.5;
    float sec = floor( u * spireCount );
    float a1 = skHash11( sec * 1.13 + seed * 7.7 );
    float a2 = skHash11( sec * 2.71 + 5.3 + seed * 7.7 );
    float a3 = skHash11( sec * 4.37 + 9.1 + seed * 7.7 );
    if ( a1 > 0.60 ) {
      float w = ( 0.09 + 0.22 * a2 ) * 0.5;
      float cen = ( sec + 0.5 + ( a2 - 0.5 ) * 0.45 ) / spireCount;
      float dd = abs( fract( u - cen + 0.5 ) - 0.5 ) * spireCount;
      if ( dd < w ) {
        float lift = ( 0.22 + 0.62 * a1 ) * amp * 0.30;
        lift *= 0.70 + 0.30 * skHash11( floor( dd * 10.0 ) * 3.7 + sec * 31.0 + a3 );
        top = min( top, base - amp - lift );
      }
    }
  }

  topOut = top;
  float cov = smoothstep( top - aa, top + aa, s );
  if ( cov < 0.002 ) return vec4( 0.0 );

  /* Value falls from the crest down into the body of the range, and haze pools
     at its foot — that vertical gradient is what stops a silhouette reading as
     a flat paper cut-out.
     'bodySpan' is DECOUPLED from 'amp' on purpose. It used to be amp * 3.2, and
     for a broad low-amplitude layer that is 0.05 of tan(depression) while the
     layer's visible extent in frame is 0.10-0.14 — so depthT clamped to 1 across
     the whole thing and the body resolved to ONE value. That is measurable: the
     top band of the frame came out sd 0.013 over a 180x40 px window, i.e.
     literally the featureless rectangle the review named. bodySpan is now set to
     each layer's actual visible extent so its gradient lands inside the frame. */
  float depthT = clamp( ( s - top ) / max( bodySpan, 1e-3 ), 0.0, 1.0 );
  vec3 body = rock * ( 0.58 + 0.42 * ( 1.0 - depthT ) );
  /* Broad azimuthal shading — spurs and shaded flanks across the range. Without
     it a layer is a constant along every horizontal scanline, which no amount of
     fine grain disguises. */
  body *= 0.80 + 0.40 * skNoise2( vec2( az * 6.3, s * 9.0 ) + seed * 0.61 );
  /* Fine grain. The old term ran at 88 cycles per unit s, which over the 0.18 of
     s the frame spans is one cycle every ~10 px — mottled blocking, not rock.
     230 puts it under 4 px and it reads as material. */
  body *= 0.91 + 0.18 * skNoise2( vec2( az * 128.0, s * 230.0 ) + seed );
  float pool = smoothstep( 0.04, 0.96, depthT );
  vec3 col = mix( body, haze, clamp( fogMix + pool * poolMix, 0.0, 1.0 ) );

  /* Sub-ridges further down the same layer: extra breaks of slope so one layer
     reads as several receding spurs rather than one wall. */
  int nb = int( bandCount + 0.5 );
  for ( int k = 0; k < 3; k ++ ) {
    if ( k >= nb ) break;
    float fk = float( k );
    float rr = skHzRidge( az, freq * ( 1.42 + 0.95 * fk ), seed + 21.37 * ( fk + 1.0 ), 1.30 );
    float edge = top + bandStep * ( fk + 1.0 ) + ( rr - 0.5 ) * bandAmp * ( 0.7 + 0.5 * fk );
    float m = smoothstep( edge - aa, edge + aa, s );
    float t = nb > 1 ? fk / float( nb - 1 ) : 0.0;
    float hz = mix( bandHaze.x, bandHaze.y, t );
    vec3 band = mix( rock * ( 0.68 + 0.52 * t ), haze, clamp( hz, 0.0, 1.0 ) );
    col = mix( col, band, m );
    // a break of slope LIGHTENS toward the haze in real aerial perspective
    float lip = 1.0 - clamp( abs( s - edge ) / max( aa * 8.0, 0.004 ), 0.0, 1.0 );
    col = mix( col, haze * 0.96, lip * lip * 0.34 * mist );
  }

  // sun-side rim on the skyline — the only earned highlight this far out
  float side = clamp( dot( normalize( vec2( cos( az ), sin( az ) ) ), sunAz ) * 0.5 + 0.5, 0.0, 1.0 );
  float rim = 1.0 - smoothstep( 0.0, amp * 0.26, s - top );
  col += rimCol * rim * pow( side, 2.2 ) * rimGain;

  // low mist bank riding the foot of the range
  col = mix( col, haze * 0.94, smoothstep( 0.58, 1.0, depthT ) * mist );

  return vec4( col, cov );
}

/**
 * The whole stack. 'sky' is what the dome already resolved to in this direction
 * (the sub-horizon aerial band); layers composite over it far-to-near, each one
 * spilling haze up over its own crest so no crest is a hard line.
 *
 * Requires uniforms uHzRock0/1/2, uHzFog, uHzRim, uHzRimGain, uHzMist, uHzSoft,
 * uHzSpill.
 */
/* Composite one layer over the stack, then spill haze UP over its own crest.
   The spill is the seam fix: a crest whose only transition is a 1-2 px coverage
   smoothstep reads as cut paper (or, as the last review put it, as a hard
   cloud-layer geometry seam). A real range through 0.5-0.8 of optical depth
   bleeds haze into the sky above it over a visible angular distance, and the
   bleed is strongest on the layer with the most air in front of it. */
vec3 skHzOver( vec3 col, vec4 L, vec3 haze, float top, float s, float aa, float spill ) {
  col = mix( col, L.xyz, L.w );
  col += haze * ( uHzSpill * spill )
       * exp( - max( top - s, 0.0 ) / max( aa * 3.2, 1e-4 ) ) * ( 1.0 - L.w );
  return col;
}

vec3 skHorizonStack( vec3 dir, vec3 sky, vec3 haze, vec2 sunAz ) {
  float hl = max( length( dir.xz ), 1e-4 );
  float s = -dir.y / hl;
  if ( s <= 0.310 ) return sky;
  float az = atan( dir.z, dir.x );
  float px = fwidth( s ) * 1.25 + 3e-4;

  vec3 col = sky;
  vec4 L;
  float top = 1.0;

  /* Bases MEASURED against the wedge the shipped overworld rig actually leaves
     open above the terrain: raycast through the live camera puts unoccluded sky
     at s = 0.373-0.421 at x = 1250 and s = 0.387-0.440 at x = 350, with the moor
     itself taking over at s = 0.458 (x = 1250) and s = 0.497 (x = 350). So the
     WHOLE stack has to live inside s = 0.36 .. 0.47 — a window 0.11 wide.
     Bases at 0.368/0.410/0.456 put the farthest crest above the window (top of
     frame was that layer's flat body, skyline never in shot); bases at
     0.408/0.442/0.478/0.518 pushed the nearest two BEHIND the moor. 0.390 /
     0.415 / 0.440 / 0.465 with amplitudes near 0.027 packs four crests into the
     window with a few pixels of bare band above the farthest one at the corners. */

  /* 0 — LANDMASS. Broad, low frequency, almost fully hazed: a continuous
     readable horizon at every azimuth so the ridge gaps never fall through to
     bare band. Two sub-ridges give it internal breaks of slope; no spires. */
  float aa0 = px + uHzSoft * 1.00;
  L = skHzLayer( az, s, aa0, 0.3900, 0.0280, 0.075, 9.0, 41.09, 0.92,
                 uHzRock0, haze, clamp( uHzFog * 1.00, 0.0, 1.0 ), 0.10, uHzMist * 1.10,
                 0.0, uHzRim, uHzRimGain * 0.45, sunAz,
                 0.0100, 0.0062, 2.0, vec2( 0.78, 0.86 ),
                 top );
  col = skHzOver( col, L, haze, top, s, aa0, 1.00 );

  /* 1 — farthest RIDGE: spires, most haze of the three. */
  float aa1 = px + uHzSoft * 0.74;
  L = skHzLayer( az, s, aa1, 0.4150, 0.0260, 0.060, 15.0, 3.17, 1.18,
                 uHzRock0, haze, clamp( uHzFog * 0.82, 0.0, 1.0 ), 0.15, uHzMist * 1.00,
                 44.0, uHzRim, uHzRimGain * 0.62, sunAz,
                 0.0085, 0.0052, 2.0, vec2( 0.62, 0.72 ),
                 top );
  col = skHzOver( col, L, haze, top, s, aa1, 0.78 );

  float aa2 = px + uHzSoft * 0.48;
  L = skHzLayer( az, s, aa2, 0.4400, 0.0260, 0.055, 21.0, 11.73, 1.38,
                 uHzRock1, haze, clamp( uHzFog * 0.64, 0.0, 1.0 ), 0.19, uHzMist * 0.78,
                 0.0, uHzRim, uHzRimGain * 0.84, sunAz,
                 0.0080, 0.0050, 2.0, vec2( 0.42, 0.56 ),
                 top );
  col = skHzOver( col, L, haze, top, s, aa2, 0.52 );

  /* 3 — nearest: darkest, least haze. This is the value the eye reads as "land",
     and it still has to sit ABOVE the fully-fogged terrain in front of it —
     see HAZE_SUN / HAZE_OPP in bandState(). */
  float aa3 = px + uHzSoft * 0.28;
  L = skHzLayer( az, s, aa3, 0.4650, 0.0280, 0.055, 29.0, 27.41, 1.58,
                 uHzRock2, haze, clamp( uHzFog * 0.46, 0.0, 1.0 ), 0.24, uHzMist * 0.58,
                 0.0, uHzRim, uHzRimGain * 1.05, sunAz,
                 0.0080, 0.0052, 3.0, vec2( 0.16, 0.32 ),
                 top );
  col = skHzOver( col, L, haze, top, s, aa3, 0.30 );

  return col;
}
`,$=20873;export{b as ATMOS_GAIN,$ as ATMOS_SEED,se as GLSL_ATMOS,ce as GLSL_BAND,Q as GLSL_HASH,le as GLSL_HORIZON,x as SKY_KNEE,p as WEATHER,B as bandState,X as buildCloudNoise,Z as buildCloudShadowTexture,E as computeSkyState,H as evalSkyColor,V as extinctionFor,w as moonDirectionFor,m as resolveWeather,S as skyKnee,C as sunDirectionFor,k as sunLightColor};