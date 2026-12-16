import{$ as e,$t as t,A as n,At as r,B as i,Bt as a,C as o,Ct as s,D as c,Dt as l,E as u,F as d,Ft as f,G as p,Gt as m,H as h,Ht as g,I as _,It as v,J as y,Jt as b,K as x,Kt as S,L as C,Lt as w,M as T,Mt as E,N as D,Nt as O,O as k,P as A,Pt as j,Q as ee,R as M,Rt as N,S as te,T as P,U as F,Ut as I,V as ne,Vt as re,W as ie,Wt as ae,X as L,Xt as oe,Y as se,Yt as ce,Z as le,Zt as ue,_ as de,_t as fe,an as pe,at as me,b as he,cn as R,dn as ge,en as _e,et as z,fn as ve,ft as ye,gt as be,h as xe,ht as Se,in as Ce,j as we,jt as Te,k as Ee,kt as De,ln as B,nn as Oe,nt as ke,on as Ae,ot as je,pt as Me,q as Ne,qt as Pe,rn as Fe,sn as Ie,st as Le,tn as Re,un as ze,ut as Be,v as Ve,vt as He,w as Ue,wt as We,x as Ge,y as Ke,yt as qe,z as Je,zt as Ye}from"./game-DihLduhO.js";import{_ as Xe,b as V,g as Ze,h as Qe,v as $e,y as et}from"./ocean-DVhYuwi9.js";var tt=class{constructor({gridSize:e=64,leafSize:t=8,levels:n=12,rangeFactor:r=2.5,morphStartRatio:i=.66,maxInstances:a=1500,minY:o=-20,maxY:s=20,heightBounds:c=null,center:u=null,prefix:d=`cdlod`}={}){this.G=e,this.leafSize=t,this.levels=n,this.minY=o,this.maxY=s,this.heightBounds=c,this.fixedRoot=u,this.ranges=[];let f=[],p=0;for(let e=0;e<n;e++){let n=t*2**e*r;this.ranges.push(n);let a=p+(n-p)*i;f.push(new ge(a,1/Math.max(.001,n-a))),p=n}let m=[];for(let r=0;r<n;r++)m.push(t*2**r/e);this.uMorph={array:f},this.uSpacing={array:m};let h=d,g=h[0].toUpperCase()+h.slice(1);this.params=new l(g+`Params`,{morph:[`vec4f[${n}]`,f.map((e,t)=>new R(e.x,e.y,m[t],0))]},{label:h}),this.module=new We({name:h,uniforms:this.params,uniformName:h,code:`
struct ${g}Vertex { worldXZ: vec2f, spacing: f32, morphK: f32, lod: f32, size: f32 };

// Morph in world space on the LOD's own vertex lattice (spacing h). Quarter nodes of a
// partially subdivided parent carry the parent's LOD, so their extra vertices first snap
// onto that lattice; every node covering a point then computes the same position.
fn ${h}Snapped( node: vec4f, grid: vec2f ) -> vec2f {
	let h = ${h}.morph[ i32( node.w ) ].z;
	let p = node.xy + grid * node.z;
	return floor( p / h + 1e-3 ) * h;
}

fn ${h}Morph( node: vec4f, grid: vec2f, viewPos: vec3f, y0: f32 ) -> ${g}Vertex {
	let lod = i32( node.w );
	let m = ${h}.morph[ lod ];
	let h = m.z;
	let p = node.xy + grid * node.z;
	let idx = floor( p / h + 1e-3 );
	let snapped = idx * h;
	let dist = length( viewPos - vec3f( snapped.x, y0, snapped.y ) );
	let morphK = clamp( ( dist - m.x ) * m.y, 0.0, 1.0 );
	let odd = fract( idx * 0.5 ) * 2.0;
	var o: ${g}Vertex;
	o.worldXZ = snapped - odd * h * morphK;
	o.spacing = h * ( morphK + 1.0 );
	o.morphK = morphK;
	o.lod = node.w;
	o.size = node.z;
	return o;
}
`});let _=e,v=new Float32Array((_+1)*(_+1)*3),y=0;for(let e=0;e<=_;e++)for(let t=0;t<=_;t++)v[y++]=t/_,v[y++]=0,v[y++]=e/_;let b=new Uint32Array(_*_*6);y=0;for(let e=0;e<_;e+=8)for(let t=0;t<_;t++)for(let n=e;n<Math.min(e+8,_);n++){let e=t*(_+1)+n,r=e+1,i=e+(_+1),a=i+1;(n+t)%2==0?(b[y++]=e,b[y++]=i,b[y++]=r,b[y++]=r,b[y++]=i,b[y++]=a):(b[y++]=e,b[y++]=i,b[y++]=a,b[y++]=e,b[y++]=a,b[y++]=r)}let x=new N;x.setAttribute(`position`,new Ye(v,3)),x.setIndex(new Ye(b,1)),this.nodeArray=new Float32Array(a*4),this.nodeAttr=new re(this.nodeArray,4),x.setAttribute(`nodeData`,this.nodeAttr),x.instanceCount=0,x.boundingSphere=new Re(new B,1e7),x.boundingBox=new Oe(new B(-1e7,-1e7,-1e7),new B(1e7,1e7,1e7)),this.geometry=x,this.maxInstances=a,this.count=0,this._box=new Oe,this._frustum=new _e,this._mat=new Ie,this._cam=new B,this.lodCounts=Array(n).fill(0)}vertexNodes(e=null,{out:t=`lod`,viewPos:n=`frame.cameraPos`}={}){let r=this.module.name;return`let ${t} = ${r}Morph( v.nodeData, v.position.xz, ${n}, ${e?`${e}( ${r}Snapped( v.nodeData, v.position.xz ) )`:`0.0`} );`}update(e){e.updateMatrixWorld(),this._mat.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(this._mat,e.coordinateSystem,e.reversedDepth),e.getWorldPosition(this._cam),this.count=0,this.lodCounts.fill(0);let t=this.levels-1,n=this.leafSize*2**t;if(this.fixedRoot){let{x:e,z:r,size:i}=this.fixedRoot,a=Math.ceil(i/n);for(let i=0;i<a;i++)for(let o=0;o<a;o++)this._select(e+o*n,r+i*n,n,t)}else{let e=Math.floor(this._cam.x/n),r=Math.floor(this._cam.z/n);for(let i=-1;i<=1;i++)for(let a=-1;a<=1;a++)this._select((e+a)*n,(r+i)*n,n,t)}let r=this.count,i=this._order||=[];i.length=r;let a=this.nodeArray,o=this._cam;for(let e=0;e<r;e++){let t=a[e*4+2],n=Math.max(a[e*4]-o.x,0,o.x-a[e*4]-t),r=Math.max(a[e*4+1]-o.z,0,o.z-a[e*4+1]-t);i[e]={d:n*n+r*r,x:a[e*4],z:a[e*4+1],s:t,l:a[e*4+3]}}i.sort((e,t)=>e.d-t.d);for(let e=0;e<r;e++){let t=i[e];a[e*4]=t.x,a[e*4+1]=t.z,a[e*4+2]=t.s,a[e*4+3]=t.l}this.geometry.instanceCount=this.count,this.nodeAttr.clearUpdateRanges(),this.nodeAttr.addUpdateRange(0,this.count*4),this.nodeAttr.needsUpdate=!0}_bounds(e,t,n){if(this.heightBounds){let[r,i]=this.heightBounds(e,t,e+n,t+n);this._box.min.set(e,r,t),this._box.max.set(e+n,i,t+n)}else this._box.min.set(e,this.minY,t),this._box.max.set(e+n,this.maxY,t+n);return this._box}_intersectsSphere(e,t){let n=this._cam,r=Math.max(e.min.x-n.x,0,n.x-e.max.x),i=Math.max(e.min.y-n.y,0,n.y-e.max.y),a=Math.max(e.min.z-n.z,0,n.z-e.max.z);return r*r+i*i+a*a<=t*t}_add(e,t,n,r){if(this.count>=this.maxInstances)return;let i=this.count*4;this.nodeArray[i]=e,this.nodeArray[i+1]=t,this.nodeArray[i+2]=n,this.nodeArray[i+3]=r,this.count++,this.lodCounts[r]++}_select(e,t,n,r){let i=this._bounds(e,t,n);if(!this._intersectsSphere(i,this.ranges[r]))return!1;if(!this._frustum.intersectsBox(i))return!0;if(r===0||!this._intersectsSphere(i,this.ranges[r-1]))return this._add(e,t,n,r),!0;let a=n*.5,o=[[e,t],[e+a,t],[e,t+a],[e+a,t+a]];for(let[e,t]of o)if(!this._select(e,t,a,r-1)){let n=this._bounds(e,t,a);this._frustum.intersectsBox(n)&&this._add(e,t,a,r)}return!0}};function nt(e,t,n){let r=Math.imul(e,374761393)+Math.imul(t,668265263)+Math.imul(n,1274126177);return r=Math.imul(r^r>>>13,1274126177),r^=r>>>16,(r>>>0)/4294967296}var rt=(e,t)=>e<=0?0:e<2*t?e*e/(4*t):e-t,it=Math.PI*2,at=new Float64Array(2);function ot(e){e-=it*Math.round(e/it);let t=e*.5,n=t*t,r=t*(1-n*(1/6-n*(1/120-n*(1/5040-n/362880)))),i=1-n*(.5-n*(1/24-n*(1/720-n/40320)));at[0]=1-2*r*r,at[1]=2*r*i}var st={octaves:5,cell:160,amp:36,gain:.5,lac:2,slope:1.1,branch:1,maxSlope:.9};function ct(e,t,n,r,i=st.octaves,a=st.cell,o=st.amp){let s=0,c=0,l=0,u=o,d=a,f=1.5625;for(let a=0;a<i;a++){let i=n+c*st.branch,o=r+l*st.branch,p=Math.sqrt(i*i+o*o);p>st.maxSlope&&(i*=st.maxSlope/p,o*=st.maxSlope/p);let m=o*st.slope,h=-i*st.slope,g=e/d,_=t/d,v=Math.floor(g),y=Math.floor(_),b=g-v,x=_-y,S=0,C=0,w=0,T=0;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=v+t,r=y+e,i=b-t-.25-nt(n,r,11+a)*.5,o=x-e-.25-nt(n,r,57+a)*.5,s=i*i+o*o;if(s>=f)continue;let c=1-s/f,l=c*c*c;ot((i*m+o*h)*it),S+=at[0]*l,C-=at[1]*m*l,w-=at[1]*h*l,T+=l}T>1e-6?(S/=T,C/=T,w/=T):S=1;let E=Math.exp(-3.4*(m*m+h*h));s+=u*(S-E),c+=u*C*it/d,l+=u*w*it/d,u*=st.gain,d/=st.lac}return s*.5}function lt(e,t,n,r,i,a){let o=(i-n)/r-.5,s=(a-n)/r-.5;o=o<0?0:o>t-1.001?t-1.001:o,s=s<0?0:s>t-1.001?t-1.001:s;let c=o|0,l=s|0,u=o-c,d=s-l,f=l*t+c;return(e[f]*(1-u)+e[f+1]*u)*(1-d)+(e[f+t]*(1-u)+e[f+t+1]*u)*d}function ut(e,t,n=!0){let r=t*2,i=new Float32Array(r*t),a=new Float32Array(r*r),o=n?dt:ft,s=o(.75),c=o(.25),l=e=>e<0?0:e>=t?t-1:e;for(let n=0;n<t;n++){let a=n*t;for(let t=0;t<r;t++){let o=t&1?t-1>>1:(t>>1)-1,u=t&1?c:s;i[n*r+t]=e[a+l(o-1)]*u[0]+e[a+l(o)]*u[1]+e[a+l(o+1)]*u[2]+e[a+l(o+2)]*u[3]}}for(let e=0;e<r;e++){let t=e&1?e-1>>1:(e>>1)-1,n=e&1?c:s,o=l(t-1)*r,u=l(t)*r,d=l(t+1)*r,f=l(t+2)*r,p=e*r;for(let e=0;e<r;e++)a[p+e]=i[o+e]*n[0]+i[u+e]*n[1]+i[d+e]*n[2]+i[f+e]*n[3]}return a}function dt(e){let t=e*e,n=t*e;return[-.5*n+t-.5*e,1.5*n-2.5*t+1,-1.5*n+2*t+.5*e,.5*n-.5*t]}function ft(e){return[0,1-e,e,0]}function pt(e,t,n,r,i=new Float32Array(t*n)){let a=new Float32Array(t*n),o=1/(2*r+1);for(let i=0;i<n;i++){let n=i*t,s=0;for(let i=-r;i<=r;i++)s+=e[n+Math.min(t-1,Math.max(0,i))];for(let i=0;i<t;i++)a[n+i]=s*o,s+=e[n+Math.min(t-1,i+r+1)]-e[n+Math.max(0,i-r)]}for(let e=0;e<t;e++){let s=0;for(let i=-r;i<=r;i++)s+=a[Math.min(n-1,Math.max(0,i))*t+e];for(let c=0;c<n;c++)i[c*t+e]=s*o,s+=a[Math.min(n-1,c+r+1)*t+e]-a[Math.max(0,c-r)*t+e]}return i}var mt=[[[-480,-360,40],[-380,-410,110],[-250,-460,150],[-120,-495,178],[-35,-510,215],[50,-495,176],[150,-470,168],[270,-430,124],[400,-360,60],[470,-320,25]],[[-250,-460,140],[-262,-340,100],[-272,-200,66],[-278,-70,48,120],[-274,60,36,100],[-264,165,20,70]],[[150,-470,155],[240,-340,108],[284,-190,70],[294,-50,50,125],[294,80,36,105],[290,190,18,70]],[[-35,-505,195],[-15,-410,138],[8,-330,80,180],[22,-275,38,110]],[[-150,-485,160],[-135,-370,104],[-118,-280,44,120]],[[105,-485,162],[140,-370,110],[162,-275,42,120]],[[-110,-500,170],[-160,-640,110],[-200,-770,38]],[[50,-495,168],[115,-630,112],[165,-765,38]],[[-380,-410,100],[-440,-560,56]],[[270,-430,115],[390,-550,52]]];for(let e of mt)for(let t of e)t.length<4&&t.push(2.5*t[2]+50);var ht=6,gt=.07,_t=Math.sqrt(1.0049)-gt;function vt(e,t){let n=0;for(let r=0;r<mt.length;r++){let i=mt[r],a=0;for(let n=0;n<i.length-1;n++){let r=i[n],o=i[n+1],s=o[0]-r[0],c=o[1]-r[1],l=((e-r[0])*s+(t-r[1])*c)/(s*s+c*c);l=l<0?0:l>1?1:l;let u=e-(r[0]+s*l),d=t-(r[1]+c*l),f=r[3]+(o[3]-r[3])*l,p=Math.sqrt(u*u+d*d)/f;if(p>=1)continue;let m=(Math.sqrt(p*p+gt*gt)-gt)/_t,h=1-m,g=(r[2]+(o[2]-r[2])*l)*h*h*(1+.5*m);g>a&&(a=g)}if(a>0){let e=a*a;n+=e*e*e}}return n>0?n**(1/ht):0}var yt=[[-272,216,9,17],[-300,196,6,11],[-244,240,5.5,8],[-316,152,7,13],[-286,238,4,6],[298,252,10,19],[262,246,6,10],[328,228,7,12],[322,186,5,9],[280,272,4.5,7]],bt=[{w:1.1,pts:[[21,-56],[20,-68],[18.5,-80],[16.5,-92],[15.5,-100],[20,-102.5],[28,-104.5],[35.5,-108.5]]},{w:.6,pts:[[42,-116.5],[45.5,-126],[48,-138],[49,-150],[49.5,-162],[47,-175],[41,-188],[36,-199],[31,-212],[33,-224],[26,-236],[20,-247],[24,-258],[16,-270],[11,-283],[15,-296],[8,-309],[4,-322]]},{w:.9,pts:[[88,-62],[80,-72],[70,-80],[60,-86],[54.5,-90]]},{w:.8,pts:[[18,-62],[5,-68],[-12,-73],[-30,-77],[-50,-80],[-72,-84]]}];function xt(e,t,n){let r=1/0,i=0,a=0;for(let o=0;o<e.length-1;o++){let s=e[o],c=e[o+1],l=c[0]-s[0],u=c[1]-s[1],d=l*l+u*u,f=((t-s[0])*l+(n-s[1])*u)/d;f=f<0?0:f>1?1:f;let p=t-(s[0]+l*f),m=n-(s[1]+u*f),h=p*p+m*m,g=Math.sqrt(d);h<r&&(r=h,a=i+f*g),i+=g}return[Math.sqrt(r),a]}var St=(e,t,n)=>{let r=Xe(.5+.5*(t-e)/n,0,1);return $e(t,e,r)-n*r*(1-r)},Ct=(e,t,n,r,i,a)=>{let o=(e-n)/i,s=(t-r)/a;return(Math.sqrt(o*o+s*s)-1)*Math.min(i,a)},wt=(e,t)=>(1-V(120,205,Math.abs(e-10)))*(1-V(40,140,t+40))*V(-260,-120,t),Tt=2048,Et=[[-42,-505,72,62],[152,-466,46,38],[-238,-458,40,26]],Dt=z.village.center,Ot=class{constructor(e=7){this.size=z.terrainSize,this.res=Tt,this.texel=this.size/this.res,this.origin=-this.size/2,this.noise=new Ze(e),this.noise2=new Ze(e*31+5),this.noise3=new Ze(e*131+17);let t=this.res*this.res;this.heights=new Float32Array(t),this.rock=new Float32Array(t),this.sand=new Uint8Array(t),this.path=new Uint8Array(t),this.gully=new Uint8Array(t),this.seagrass=new Uint8Array(t),this.rubble=new Uint8Array(t),this.scarp=new Uint8Array(t),this.rockSites=[],this.pads=[],this.paths=bt,this.timings={},this._F={wx:0,wz:0,f170:0,und:0,deep:0,E:0,gx:0,gz:0},this._out={h:0,rock:0,d:0,bz:0,carve:0},this.generate(),this.buildMinMax()}coastDistance(e,t){let n=this._fields(e,t,!1),r=wt(e,t);return{d:this._coast(e,t,n,r),beachZone:r}}heightFn(e,t){let n=this._fields(e,t,!0),r=this._base(e,t,n,this._out);return{h:r.h,rock:r.rock}}_fields(e,t,n,r=this._F){let i=this.noise,a=i.fbm(e/300,t/300,3)*60,o=i.fbm(e/300+7.1,t/300-3.3,3)*60;return r.wx=e+a,r.wz=t+o,r.f170=i.fbm(r.wx/170,r.wz/170,4),r.und=i.fbm(e/260,t/90,2),r.deep=i.fbm(e/220,t/220,4),n&&(r.E=this._envelope(e,t),r.gx=(this._envelope(e+8,t)-this._envelope(e-8,t))/16,r.gz=(this._envelope(e,t+8)-this._envelope(e,t-8))/16),r}_envelope(e,t){let n=this.noise,r=this.noise3;return vt(e+n.fbm(e/300,t/300,3)*60+r.fbm(e/130,t/130,2)*28,t+n.fbm(e/300+7.1,t/300-3.3,3)*60+r.fbm(e/130+5.2,t/130-1.7,2)*28)}_coast(e,t,n,r){let i=St(Ct(e,t,0,-442,565,400),St(Ct(e,t,-272,-25,92,205),Ct(e,t,288,-12,108,228),40),75);return i+=n.f170*34*(1-.9*r),r<1&&(i+=this.noise.fbm(e/38,t/38,3)*7*(1-r)),i+=n.und*5*r,i}_base(e,t,n,r){let i=this.noise,a=this.noise2,o=wt(e,t),s=this._coast(e,t,n,o),c=Math.max(1-V(60,140,Math.hypot((e+272)*.9,(t+25)*.45)),1-V(60,150,Math.hypot((e-288)*.9,(t+12)*.45))),l=Math.max(c,1-o*1.4),u=0;l>.35&&(u=V(.35,.75,Xe(l*(.55+.45*a.fbm(e/60,t/60,3)),0,1)));let d,f=0;if(s>=0){let r;r=s<70?s*.05:s<260?3.5+(s-70)*.06:s<700?14.9+(s-260)*.07:45.7+(s-700)*.05,r=Math.min(r,85),r*=$e(1,2.4,u*(1-V(150,400,s)));let o=s<420?i.fbm(e/45,t/45,3)*.6*(1-V(380,420,s)):0,c=n.deep*6*V(60,400,s);d=-r+o*V(8,40,s)+c,u>0&&s<300&&(d+=u*a.ridged(e/25,t/25,4)*5*V(0,20,s)*(1-V(120,300,s)));let l=z.reef.center,f=Math.hypot(e-l.x,t-l.z),p=1-V(z.reef.radius*.35,z.reef.radius,f);if(p>0){let n=a.ridged(e/11,t/11,4)*2.8+i.fbm(e/5,t/5,2)*.5;d+=p*(1.2+n),d=Math.min(d,-1.4)}let m=z.pier.x,h=(1-V(6,16,Math.abs(e-m-4)))*V(-60,-20,t);h>0&&(d=$e(d,-r+o*.3,h*.8))}else{let r=-s,c;c=r<38?r*.068:r<70?2.584+(r-38)*.03:r<230?3.544+(r-70)*.075:15.544+(r-230)*.04;let l=r>25&&r<240?V(25,60,r)*(1-V(120,240,r))*a.fbm(e/30,t/30,3)*.9:0;d=c+l;let p=u*(1-V(90,170,r));if(p>0){let n=Math.min(r*1.6,18+a.ridged(e/70,t/70,4)*22)+a.fbm(e/12,t/12,3)*2.5;d=$e(d,Math.max(d,n),p)}let m=(1-V(120,230,Math.abs(e-22-(t+100)*.08+i.noise(t/120,3.7)*30)))*(1-V(70,340,r+i.noise(e/80,t/80)*30));if(n.E>.01&&m<1){let s=n.E;Math.sqrt(n.gx*n.gx+n.gz*n.gz)>.005&&(f=ct(e+i.noise(e/45,t/45)*14,t+i.noise(e/45+9.1,t/45-4.3)*14,n.gx,n.gz,5,160,Math.min(30,.16*n.E)),s+=f);for(let[n,r,o,c]of Et){let l=e-n,u=t-r,d=l*l+u*u;if(d>o*o*1.8)continue;let f=Math.atan2(u,l),p=Math.cos(f),m=Math.sin(f),h=Math.abs(a.noise(p*4.5+n*.1,m*4.5))*.14,g=o*(1+.2*i.noise(p*1.3+n,m*1.3+r)+.08*a.noise(e/17,t/17)-h),_=Math.sqrt(d)/g,v=V(1,.72,_),y=(1-V(.9,1.3,_))*.12,b=1-.35*_*_+a.ridged(e/19,t/19,3)*.35-.15;s+=c*(v*b+y)}let c=2.4-1.9*o;s*=1-m,s-=rt(s-r*c-a.fbm(e/9,t/9,2)*1.5*(1-o),3),d+=rt(s-d,6)}}return r.h=d,r.rock=u,r.d=s,r.bz=o,r.carve=f,r}generate(){let e=this.timings,t=performance.now(),n=n=>{let r=performance.now();e[n]=Math.round(r-t),t=r},{origin:r}=this,i=this.noise,a=this.noise3,o=this.size/256,s=new Float32Array(65536),c=new Float32Array(65536),l=new Float32Array(65536),u=new Float32Array(65536),d=new Float32Array(65536),f=new Float32Array(65536);for(let e=0;e<256;e++){let t=r+(e+.5)*o;for(let n=0;n<256;n++){let p=r+(n+.5)*o,m=e*256+n,h=i.fbm(p/300,t/300,3)*60,g=i.fbm(p/300+7.1,t/300-3.3,3)*60,_=p+h,v=t+g;s[m]=h,c[m]=g,l[m]=i.fbm(_/170,v/170,4),u[m]=i.fbm(p/260,t/90,2),d[m]=i.fbm(p/220,t/220,4),(Ct(p,t,0,-442,640,470)<0||Ct(p,t,-272,-25,160,280)<0||Ct(p,t,288,-12,170,300)<0)&&(f[m]=vt(_+a.fbm(p/130,t/130,2)*28,v+a.fbm(p/130+5.2,t/130-1.7,2)*28))}}let p=new Float32Array(65536),m=new Float32Array(65536);for(let e=1;e<255;e++)for(let t=1;t<255;t++){let n=e*256+t;p[n]=(f[n+1]-f[n-1])/(2*o),m[n]=(f[n+256]-f[n-256])/(2*o)}n(`gridA`);let h=Tt/2,g=this.size/h,_=new Float32Array(h*h),v=new Float32Array(h*h),y=new Float32Array(h*h),b=new Float32Array(h*h),x=new Float32Array(h*h),S={wx:0,wz:0,f170:0,und:0,deep:0,E:0,gx:0,gz:0},C={h:0,rock:0,d:0,bz:0,carve:0};for(let e=0;e<h;e++){let t=r+(e+.5)*g;for(let n=0;n<h;n++){let i=r+(n+.5)*g;S.wx=i+lt(s,256,r,o,i,t),S.wz=t+lt(c,256,r,o,i,t),S.f170=lt(l,256,r,o,i,t),S.und=lt(u,256,r,o,i,t),S.deep=lt(d,256,r,o,i,t),S.E=lt(f,256,r,o,i,t),S.E>.01&&(S.gx=lt(p,256,r,o,i,t),S.gz=lt(m,256,r,o,i,t)),this._base(i,t,S,C);let a=e*h+n;_[a]=C.h,v[a]=C.rock,y[a]=C.d,b[a]=C.bz,x[a]=C.carve}}n(`gridB`);let w=ut(_,h,!0),T=ut(y,h,!1),E=ut(v,h,!1),D=ut(b,h,!1),O=ut(x,h,!1);this.heights=w,n(`upsample`),this._detail(w,T,E,D),n(`detail`),this._features(w,T,E,D),n(`features`),this._scarp(w,T,E,D),n(`scarp`),this._seabed(w,E),n(`seabed`),this._masks(w,T,E,D,O),this.rock=pt(this.rock,Tt,Tt,1),n(`masks`);let k=Tt;for(let e=0;e<k;e++)if(Math.min(e,2047-e)>121){for(let t=0;t<122;t++)this._fadeBorder(w,t,e);for(let t=1926;t<k;t++)this._fadeBorder(w,t,e)}else for(let t=0;t<k;t++)this._fadeBorder(w,t,e);n(`border`),e.total=Object.values(e).reduce((e,t)=>e+t,0)}_fadeBorder(e,t,n){let r=Tt,i=Math.min(t,n,2047-t,2047-n)*this.texel,a=V(0,120,i),o=n*r+t;e[o]=$e(-90,e[o],a)}_detail(e,t,n,r){let i=Tt,a=this.origin,o=this.noise2,s=this.noise3;for(let c=1;c<2047;c++){let l=a+c+.5;if(!(l>320||l<-900))for(let u=1;u<2047;u++){let d=c*i+u,f=e[d];if(f<-6)continue;let p=a+u+.5,m=-t[d],h=r[d],g=Math.hypot(p-Dt.x,l-Dt.z),_=1-Math.max(h*(1-V(70,130,m)),1-V(105,150,g));if(_<=.01)continue;let v=e[d+1]-e[d-1],y=e[d+i]-e[d-i],b=Math.sqrt(v*v+y*y)*.5,x=0;m>4&&(x+=s.fbm(p/17,l/17,2)*.28*V(4,30,m));let S=n[d];if(S>.35&&m>-25&&m<40){let e=(o.ridged(p/11+1.3,l/11-4.4,3)-.45)*1.6+(s.ridged(p/4.3+8.8,l/4.3,2)-.45)*.5;x+=e*V(.35,.7,S)*V(-3,1.5,f)*(1-V(15,38,m))}let C=V(.45,.9,b)*S*(1-V(60,140,m))*V(1,5,f)*V(-.1,.35,s.noise(p/53+4.1,l/53));if(C>.02){let e=o.noise(p/41,l/41)*5+s.noise(p/17,l/17)*1.5,t=6+5*(.5+.5*s.noise(p/97,l/97)),n=(f+e)/t,r=Math.floor(n),i=n-r,a=(r+V(.25,.9,i))*t-e;x+=(a-f)*.3*C}let w=Math.max(V(.35,.8,b),S*.8);if(w>.05){let e=o.fbm(p/24+3.1,l/24-7.7,3)+s.noise(p/6.3,l/6.3)*.08,t=V(.3,.36,e);if(t>0){let n=V(.36,.6,e),r=1-V(.03,.09,Math.abs(s.noise(p/4.6+7.3,l/4.6-1.9)));x+=w*(1.5+1.5*S)*(t*.7+n*.45)*(1-.3*r*t)}}e[d]=f+x*_}}}_features(e,t,n,r){let i=Tt,a=this.origin,o=this.noise,s=this.noise2,c=this.noise3;for(let[t,r,o,l]of yt){let u=o*2.4,d=Math.max(1,Math.floor(t-u-a)),f=Math.min(2046,Math.ceil(t+u-a)),p=Math.max(1,Math.floor(r-u-a)),m=Math.min(2046,Math.ceil(r+u-a));for(let u=p;u<=m;u++)for(let p=d;p<=f;p++){let d=a+p+.5,f=a+u+.5,m=d-t,h=f-r,g=Math.atan2(h,m),_=o*(1+.22*c.noise(Math.cos(g)*1.7+t,Math.sin(g)*1.7+r)+.08*s.noise(d/2.5,f/2.5)),v=Math.hypot(m,h)/_,y=u*i+p,b=V(1,.82,v),x=l*(1-.25*v*v)+s.ridged(d/6,f/6,3)*2.2,S=(1-V(.9,2.4,v))*(1.6+s.ridged(d/4,f/4,2)*1.4),C=e[y]+S;C=$e(C,Math.max(C,x),b),e[y]=C,n[y]=Math.max(n[y],1-V(1.6,2.4,v))}this.rockSites.push({x:t,z:r,r:o,h:l,kind:`stack`})}for(let r=1;r<2047;r++){let l=a+r+.5;if(!(l>330||l<-880))for(let u=1;u<2047;u++){let d=r*i+u,f=t[d];if(f<-4||f>26)continue;let p=n[d];if(p<.3)continue;let m=a+u+.5,h=9+12*(.5+.5*c.fbm(m/45,l/45,2)),g=(1-V(h*.7,h,f))*V(.3,.6,p);if(g<=0)continue;let _=V(.2,.45,s.noise(m/3.1,l/3.1))*.35,v=-.35+.35*o.fbm(m/7,l/7,2)+s.ridged(m/3,l/3,2)*.25-_,y=e[d];v>y&&(e[d]=$e(y,v,g),n[d]=Math.max(n[d],g))}}{let n=Math.floor(-200-a),l=Math.ceil(230-a),u=Math.floor(-170-a),d=Math.ceil(160-a);for(let f=u;f<=d;f++)for(let u=n;u<=l;u++){let n=f*i+u,l=r[n];if(l<.05)continue;let d=a+u+.5,p=a+f+.5,m=t[n],h=e[n],g=0;if(m<0){let e=-m,t=Math.sin((d+o.noise(d/60,3.3)*9)*(2*Math.PI/24));g+=t*.09*V(4,12,e)*(1-V(20,32,e)),g+=.14*Math.exp(-(((e-38)/5)**2));let n=Math.hypot((d-Dt.x)*.8,p-Dt.z),r=V(85,125,n)*V(14,30,Math.abs(d-z.pier.x));if(r>0&&e>40&&e<130){let t=1-Math.abs(s.noise(d/34,e/15+11.3)),n=c.fbm(d/9,p/9,2);g+=r*V(44,60,e)*(1-V(95,128,e))*(t*t*1.3+n*.35)}}else{let e=Math.exp(-(((m-44)/10)**2))*.28-Math.exp(-(((m-26)/9)**2))*.31;g+=e*(.7+.3*o.noise(d/50,7.7))*V(5,15,m)}e[n]=h+g*l}}for(let t of bt){let n=1/0,r=-1/0,o=1/0,c=-1/0;for(let[e,i]of t.pts)n=Math.min(n,e),r=Math.max(r,e),o=Math.min(o,i),c=Math.max(c,i);let l=t.w*2+2,u=Math.floor(n-l-a),d=Math.ceil(r+l-a),f=Math.floor(o-l-a),p=Math.ceil(c+l-a);for(let n=f;n<=p;n++)for(let r=u;r<=d;r++){let o=a+r+.5,c=a+n+.5,[l]=xt(t.pts,o,c),u=t.w*(1+.25*s.noise(o/6,c/6)),d=1-V(u*.6,u*1.9,l);if(d<=0)continue;let f=n*i+r,p=Math.round(d*255);p>this.path[f]&&(this.path[f]=p);let m=.08*(1-V(u*.4,u*1.2,l))*V(1.5,3,e[f]);e[f]-=m}}}_scarp(e,t,n,r){let i=Tt,a=this.origin,o=this.noise,s=this.noise2,c=this.noise3,l=this.scarp,u=Math.floor(-200-a),d=Math.ceil(230-a),f=Math.floor(-190-a),p=Math.ceil(0-a);for(let m=f;m<=p;m++)for(let f=u;f<=d;f++){let u=m*i+f,d=r[u];if(d<.3)continue;let p=-t[u];if(p<36||p>95)continue;let h=a+f+.5,g=a+m+.5,_=Math.hypot((h-Dt.x)*.8,g-Dt.z),v=V(45,70,_)*V(10,22,Math.abs(h-z.pier.x))*(1-V(.15,.4,n[u]));for(let e of bt){let[t]=xt(e.pts,h,g);v*=V(e.w+1.5,e.w+6,t)}let y=(.5+.7*V(-.4,.4,c.noise(h/38,4.1)))*v*V(.3,.7,d);if(y<.02)continue;let b=V(.15,.6,o.noise(h/23,9.1)),x=1.1+b*1.8,S=y*(1-b*.35),C=p-Math.max(44+x*.5,49+o.noise(h/45,1.7)*5+s.noise(h/11,g/11)*1.5),w=V(-x*.5,x*.5,C),T=1-V(6,24+s.noise(h/30,3.3)*6,C),E=V(-4.5,-2.5,C)*(1-V(-x*.5-.4,-x*.5+.3,C)),D=E*Math.max(0,c.noise(h/1.4,g/1.4)+s.noise(h/3.1,g/3.1)*.5)*.22*S;e[u]+=S*w*T+D;let O=V(-x*.5-.35,-x*.5+.25,C)*(1-V(x*.5-.1,x*.5+.7,C)),k=.55+.45*V(-x*.5,x*.5,C),A=Math.max(O*k*V(.12,.35,S),E*V(.02,.1,D)*.3);l[u]=Math.max(l[u],Math.round(Xe(A,0,1)*255))}}_seabed(e,t){let n=Tt,r=this.origin,i=this.noise,a=this.noise2,o=this.noise3,s=this.seagrass,c=this.rubble,l=z.reef.center,u=z.reef.radius,d=z.pier.x;for(let f=1;f<2047;f++){let p=r+f+.5;if(!(p<-900||p>420))for(let m=1;m<2047;m++){let h=f*n+m,g=e[h];if(g>-1.2||g<-14)continue;let _=r+m+.5,v=-g,y=t[h],b=a.noise(_/9,p/9)*5+o.noise(_/3.1,p/3.1)*1.5,x=1-V(u*.6,u*.8,Math.hypot(_-l.x,p-l.z)+b*2),S=(1-V(9,13,Math.abs(_-d-4)+b))*V(-70,-55,p)*(1-V(45,60,p+b*2)),C=(1-x)*(1-S);if(C<=0)continue;let w=_+o.fbm(_/60,p/60,2)*26,T=p+o.fbm(_/60+3.7,p/60-8.1,2)*26,E=v+i.noise(_/23+5.5,p/23)*1.1+o.noise(_/7,p/7)*.3,D=V(1.7,2.8,E)*(1-V(8.5,12.5,E))*V(1.2,1.6,v),O=i.fbm(w/85,T/85,3)+a.noise(_/17,p/17)*.22+o.noise(_/6,p/6)*.08+.12*(1-Math.abs(v-5.5)/4)-.2*y,k=V(.1,.3,O)*D*C;if(k>0){let t=V(.42,.62,a.noise(_/7.5+4.4,p/7.5)+o.noise(_/2.7,p/2.7)*.15);k*=1-t*.95,s[h]=Math.round(k*255),e[h]=g+.12*k*V(2.2,3.2,v)}let A=V(1.8,3,v)*(1-V(11,14,v))*C;if(A>0){let t=o.noise(_/13+9.1,p/13-2.2)+i.noise(_/4.3,p/4.3)*.3+y*.35,n=V(.52,.66,t)*A*(1-k*.6);if(n>0){c[h]=Math.round(n*255);let t=.5+.5*a.ridged(_/2.3,p/2.3,2);e[h]=e[h]+.38*n*t*V(2.4,3.4,v)}}}}}_masks(e,t,n,r,i){let a=Tt,o=this.origin,s=this.noise2,c=this.noise3,l=this.rock,u=this.sand,d=this.gully;for(let f=1;f<2047;f++){let p=o+f+.5;for(let m=1;m<2047;m++){let h=f*a+m,g=e[h],_=t[h],v=n[h];if(g<-14){l[h]=v*(1-V(80,260,_)),u[h]=255;continue}let y=o+m+.5,b=e[h+1]-e[h-1],x=e[h+a]-e[h-a],S=Math.sqrt(b*b+x*x)*.5,C=r[h],w=s.noise(y/23,p/23)*.5+c.noise(y/7,p/7)*.25,T=1.45-.75*(_<0?v*(1-V(6,38,-_)):0)+w*.35,E=V(T,T+.35,S);if(E>0&&f>5&&m>5&&f<2042&&m<2042){let t=(e[h+5]+e[h-5]+e[h+5*a]+e[h-5*a]-4*g)/25;E*=1-.85*V(.01,.08,t)}let D=_<0?v*(1-V(2,16+w*12,-_)):v*(1-V(80,260,_)),O=Math.max(E,D*(.75+w*.5));if(f>3&&m>3&&f<2044&&m<2044){let t=(e[h+3]+e[h-3]+e[h+3*a]+e[h-3*a]-4*g)/9;O=Math.max(O,V(.55,.9,S)*V(-.12,-.3,t)*(1-C)*.8)}l[h]=Xe(O*(1-this.scarp[h]/255),0,1);let k;if(_>=0)k=1-V(.4,.8,O);else{let e=-_,t=C*(1-V(36+w*10,50+w*14,e)),n=C*.45*(1-V(60+w*20,100+w*20,e)),r=Math.hypot((y-Dt.x)*.8,p-Dt.z),i=C*(V(80,120,r)*V(14,30,Math.abs(y-z.pier.x)))*(1-V(4.5+w*2,7+w*2,g))*(1-V(110,140,e)),a=(1-V(6,16,e))*(1-V(.25,.5,O))*(1-V(1.8,3.2,g))*(1-V(.12,.3,S));k=Math.max(t,n,i,a)*(1-V(.3,.6,S))}u[h]=Math.round(Xe(k,0,1)*255),d[h]=Math.round(V(4,18,-i[h])*255)}}}flatten(e,t,n,r,i=4){let{res:a,texel:o,origin:s}=this,c=n+i;this.pads.push({x:e,z:t,radius:n,height:r});let l=Math.max(0,Math.floor((e-c-s)/o)),u=Math.min(a-1,Math.ceil((e+c-s)/o)),d=Math.max(0,Math.floor((t-c-s)/o)),f=Math.min(a-1,Math.ceil((t+c-s)/o));for(let i=d;i<=f;i++)for(let d=l;d<=u;d++){let l=s+(d+.5)*o,u=s+(i+.5)*o,f=Math.hypot(l-e,u-t),p=1-V(n,c,f),m=i*a+d;this.heights[m]=$e(this.heights[m],r,p),this.rock[m]*=1-p}}heightAt(e,t){let{res:n,texel:r,origin:i,heights:a}=this,o=(e-i)/r-.5,s=(t-i)/r-.5;if(o<0||s<0||o>=n-1||s>=n-1)return-90;let c=Math.floor(o),l=Math.floor(s),u=o-c,d=s-l,f=l*n+c,p=a[f],m=a[f+1],h=a[f+n],g=a[f+n+1];return(p*(1-u)+m*u)*(1-d)+(h*(1-u)+g*u)*d}normalAt(e,t,n){let r=this.texel,i=this.heightAt(e+r,t)-this.heightAt(e-r,t),a=this.heightAt(e,t+r)-this.heightAt(e,t-r);return n.set(-i,2*r,-a).normalize(),n}pathDistance(e,t){let n=1/0;for(let r of bt)n=Math.min(n,xt(r.pts,e,t)[0]-r.w);return n}buildMinMax(){let e=this.res/8;this.mmTile=8,this.mmN=e;let t=new Float32Array(e*e),n=new Float32Array(e*e),r=this.heights,i=this.res;for(let a=0;a<e;a++)for(let o=0;o<e;o++){let s=1/0,c=-1/0,l=Math.min(i-1,(a+1)*8),u=Math.min(i-1,(o+1)*8);for(let e=a*8;e<=l;e++){let t=e*i;for(let e=o*8;e<=u;e++){let n=r[t+e];n<s&&(s=n),n>c&&(c=n)}}t[a*e+o]=s,n[a*e+o]=c}this.mmMin=t,this.mmMax=n,this.mmLevels=[{n:e,min:t,max:n}];let a=this.mmLevels[0];for(;a.n>1;){let e=a.n>>1,t=new Float32Array(e*e),n=new Float32Array(e*e);for(let r=0;r<e;r++)for(let i=0;i<e;i++){let o=2*r*a.n+2*i,s=o+a.n;t[r*e+i]=Math.min(a.min[o],a.min[o+1],a.min[s],a.min[s+1]),n[r*e+i]=Math.max(a.max[o],a.max[o+1],a.max[s],a.max[s+1])}a={n:e,min:t,max:n},this.mmLevels.push(a)}}boundsFor(e,t,n,r){let{origin:i,texel:a,mmTile:o}=this,s=Math.max(n-e,r-t)/(a*o),c=Math.max(0,Math.min(this.mmLevels.length-1,Math.ceil(Math.log2(Math.max(1,s/2))))),l=this.mmLevels[c],u=a*o*(1<<c),d=Math.floor((e-i)/u),f=Math.floor((n-i)/u),p=Math.floor((t-i)/u),m=Math.floor((r-i)/u),h=1/0,g=-1/0,_=!1;for(let e=p;e<=m;e++)for(let t=d;t<=f;t++){if(t<0||e<0||t>=l.n||e>=l.n){_=!0;continue}let n=e*l.n+t;l.min[n]<h&&(h=l.min[n]),l.max[n]>g&&(g=l.max[n])}return _&&(h=Math.min(h,-90),g=Math.max(g,-90)),[h-1,g+2]}},kt=[4,8,13,19,27,38,52,72,100],At=8;function jt(e){let t=performance.now(),{res:n,heights:r,rock:i,texel:a,origin:o}=e,s=n/4,c=a*4,l=new Float32Array(s*s);for(let e=0;e<s;e++)for(let t=0;t<s;t++){let i=0;for(let a=0;a<4;a++){let o=(e*4+a)*n+t*4;for(let e=0;e<4;e++)i+=r[o+e]}l[e*s+t]=i/16}let u=new Float32Array(s*s).fill(1),d=[];for(let e=0;e<At;e++){let t=(e+.5)/At*Math.PI*2;d.push([Math.cos(t),Math.sin(t)])}for(let e=1;e<s-1;e++)for(let t=1;t<s-1;t++){let n=l[e*s+t];if(n<-25)continue;let r=0;for(let i=0;i<At;i++){let[a,o]=d[i],u=0;for(let r=0;r<kt.length;r++){let i=kt[r],d=Math.round(t+a*i/c),f=Math.round(e+o*i/c);if(d<0||f<0||d>=s||f>=s)break;let p=(l[f*s+d]-n-.3)/i;p>u&&(u=p)}r+=1/(1+u*u)}u[e*s+t]=r/At}let f=performance.now(),p=new Uint8Array(n*n*4),m=new Uint8Array(n*n*4),h=e.sand,g=e.path,_=e.gully,v=e.seagrass,y=e.rubble,b=e.scarp,x=1/(2*a);for(let e=0;e<n;e++){let t=e>0?e-1:0,a=e<n-1?e+1:n-1,o=e>1?e-2:0,c=e<n-2?e+2:n-1,l=(e+.5)/4-.5;l=l<0?0:l>s-1.001?s-1.001:l;let d=l|0,f=l-d;for(let l=0;l<n;l++){let S=e*n+l,C=l>0?l-1:0,w=l<n-1?l+1:n-1,T=(r[e*n+w]-r[e*n+C])*x,E=(r[a*n+l]-r[t*n+l])*x,D=1/Math.sqrt(T*T+1+E*E),O=-T*D,k=-E*D,A=l>1?l-2:0,j=l<n-2?l+2:n-1,ee=r[S],M=.5+(r[e*n+A]+r[e*n+j]+r[o*n+l]+r[c*n+l]-4*ee)*.25*.9;M=M<0?0:M>1?1:M;let N=(l+.5)/4-.5;N=N<0?0:N>s-1.001?s-1.001:N;let te=N|0,P=N-te,F=d*s+te,I=((u[F]*(1-P)+u[F+1]*P)*(1-f)+(u[F+s]*(1-P)+u[F+s+1]*P)*f)*(1-Math.max(0,M-.5)*.7);I=I<0?0:I;let ne=S*4;p[ne]=(O*.5+.5)*255+.5,p[ne+1]=(k*.5+.5)*255+.5,p[ne+2]=i[S]*255+.5,p[ne+3]=I*255+.5,m[ne]=h[S],m[ne+1]=g[S],m[ne+2]=v?Math.max(_[S],v[S]):_[S],m[ne+3]=Math.max(y?y[S]:0,b?b[S]:0)}}if(e.pads)for(let t of e.pads){let e=t.radius+3.5,r=Math.max(0,Math.floor((t.x-e-o)/a)),i=Math.min(n-1,Math.ceil((t.x+e-o)/a)),s=Math.max(0,Math.floor((t.z-e-o)/a)),c=Math.min(n-1,Math.ceil((t.z+e-o)/a));for(let e=s;e<=c;e++)for(let s=r;s<=i;s++){let r=o+(s+.5)*a,i=o+(e+.5)*a,c=Math.hypot(r-t.x,i-t.z),l=Math.atan2(i-t.z,r-t.x),u=1.2+1.8*(.5+.5*Math.sin(l*3+t.x)*Math.sin(l*5-t.z)),d=c<t.radius?1:Math.max(0,1-(c-t.radius)/u),f=(e*n+s)*4+1,p=Math.round(d*d*150);p>m[f]&&(m[f]=p)}}return{normal:p,splat:m,ms:{ao:f-t,maps:performance.now()-f}}}function Mt(e,t=4){let{res:n,heights:r}=e,i=n/t,a=new Float32Array(i*i),o=-1/0,s=1/(t*t);for(let e=0;e<i;e++)for(let c=0;c<i;c++){let l=0;for(let i=0;i<t;i++){let a=(e*t+i)*n+c*t;for(let e=0;e<t;e++)l+=r[a+e]}let u=l*s;a[e*i+c]=u,u>o&&(o=u)}let c=e=>{let t=new Uint16Array(e.length);for(let n=0;n<e.length;n++)t[n]=ue.toHalfFloat(e[n]);return t},l=[{data:c(a),width:i,height:i}],u=i;for(;u>1;){let e=u>>1,t=new Float32Array(e*e);for(let n=0;n<e;n++)for(let r=0;r<e;r++){let i=2*n*u+2*r;t[n*e+r]=Math.max(a[i],a[i+1],a[i+u],a[i+u+1])}l.push({data:c(t),width:e,height:e}),a=t,u=e}return{levels:l,texel:e.texel*t,maxHeight:o}}var Nt=512;function Pt(e,t){let n=new Float32Array(e*e),r=new Float32Array(e*e);for(let i=0;i<e;i++)for(let a=0;a<e;a++){let o=nt(a,i,t)*6.2831853;n[i*e+a]=Math.cos(o),r[i*e+a]=Math.sin(o)}return(t,i)=>{let a=Math.floor(t),o=Math.floor(i),s=t-a,c=i-o,l=(a%e+e)%e,u=(o%e+e)%e,d=l+1===e?0:l+1,f=u+1===e?0:u+1,p=u*e+l,m=u*e+d,h=f*e+l,g=f*e+d,_=n[p]*s+r[p]*c,v=n[m]*(s-1)+r[m]*c,y=n[h]*s+r[h]*(c-1),b=n[g]*(s-1)+r[g]*(c-1),x=s*s*s*(s*(s*6-15)+10),S=c*c*c*(c*(c*6-15)+10);return(_+(v-_)*x+(y-_+(_-v-y+b)*x)*S)*1.414}}function Ft(e,t,n){let r=[];for(let i=0;i<t;i++)r.push(Pt(e<<i,n+i*17));return(e,n)=>{let i=0,a=1,o=0,s=1;for(let c=0;c<t;c++)i+=r[c](e*s,n*s)*a,o+=a,a*=.5,s*=2;return i/o}}function It(e,t){let n=e+4,r=new Float32Array(n*n),i=new Float32Array(n*n),a=new Float32Array(n*n);for(let o=0;o<n;o++)for(let s=0;s<n;s++){let c=(s-2+e)%e,l=(o-2+e)%e;r[o*n+s]=nt(c,l,t)+s-2,i[o*n+s]=nt(c,l,t+1)+o-2,a[o*n+s]=nt(c,l,t+2)}let o={f1:0,edge:0,id:0};return(e,t,s=2)=>{let c=Math.floor(e),l=Math.floor(t),u=99,d=0,f=0;for(let o=-1;o<=1;o++){let s=(l+o+2)*n+2+c;for(let n=-1;n<=1;n++){let o=s+n,c=r[o]-e,l=i[o]-t,p=c*c+l*l;p<u&&(u=p,d=a[o],f=o)}}let p=99;if(s>1){let a=r[f],o=i[f];for(let s=-2;s<=2;s++){let u=(l+s+2)*n+2+c;for(let n=-2;n<=2;n++){let s=u+n;if(s===f)continue;let c=r[s],l=i[s],d=c-a,m=l-o,h=Math.sqrt(d*d+m*m),g=((a+c)*.5-e)*d/h+((o+l)*.5-t)*m/h;g<p&&(p=g)}}}return o.f1=Math.sqrt(u),o.edge=p,o.id=d,o.dx=e-r[f],o.dy=t-i[f],o}}var Lt=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},Rt=null;function zt(){if(Rt)return Rt;let e=performance.now(),t=Ft(4,2,11),n=Ft(4,2,23),i=It(7,101),a=It(23,211),o=Ft(16,3,307),s=It(26,401),c=It(12,601),l=Ft(10,3,503),u=Pt(180,701),d=Pt(90,709),f=It(18,801),p=Ft(4,5,907),m=new Uint8Array(Nt*Nt*4);for(let e=0;e<Nt;e++){let r=e/Nt;for(let h=0;h<Nt;h++){let g=h/Nt,_=(e*Nt+h)*4,v=g+t(g*4,r*4)*.035,y=r+n(g*4,r*4)*.035;v-=Math.floor(v),y-=Math.floor(y);let b=i(v*7,y*7),x=b.id*40,S=Lt(0,.2,b.edge),C=((b.dx*Math.cos(x)+b.dy*Math.sin(x))*.5+(b.id-.5)*.22)*S,w=Lt(0,.1+.08*b.id,b.edge),T=a(v*23,y*23,2),E=T.id*40,D=Lt(0,.14,T.edge),O=((T.dx*Math.cos(E)+T.dy*Math.sin(E))*.22+(T.id-.5)*.1)*D,k=o(g*16,r*16),A=(.45+C+O*.6+.16*k)*(.66+.34*w)*(.94+.06*D);b=s(g*26,r*26,1);let j=b.id<.6?(1-Lt(.1+.15*b.id,.45,b.f1))*(.4+.6*b.id):0,ee=l(g*10,r*10),M=c(g*12,r*12,1),N=M.id<.15?1-Lt(.06,.28,M.f1):0,te=.34+.3*ee+.26*j+.45*N,P=u(g*180,r*180)*.55+d(g*90,r*90)*.45,F=f(g*18,r*18,1),I=F.id<.2?Math.max(0,1-(F.f1/(.14+.12*F.id*5))**2):0,ne=.45+.2*P+.5*Math.sqrt(I),re=.5+.55*p(g*4,r*4);A=A<0?0:A>1?1:A,te=te<0?0:te>1?1:te,ne=ne<0?0:ne>1?1:ne,re=re<0?0:re>1?1:re,m[_]=A*255,m[_+1]=te*255,m[_+2]=ne*255,m[_+3]=re*255}}let h=new r({label:`terrainDetail`,width:Nt,height:Nt,format:`rgba8unorm`,mips:!0,usage:[`sample`,`copyDst`],sampler:`aniso4Repeat`,data:m});return h.getGPU(),je(h),h.userData={},h.image={width:Nt,height:Nt,data:m},h.userData.ms=performance.now()-e,Rt=h,h}var H=(e,t,n)=>{let r=new Fe().setRGB(e,t,n,Ce);return`vec3f( ${Vt(r.r)}, ${Vt(r.g)}, ${Vt(r.b)} )`},Bt=(e,t)=>{let n=Math.cos(t),r=Math.sin(t);return`( mat2x2f( ${Vt(n)}, ${Vt(r)}, ${Vt(-r)}, ${Vt(n)} ) * ( ${e} ) )`};function Vt(e){let t=Number(e).toPrecision(9);return t.includes(`.`)||t.includes(`e`)?t:t+`.0`}var Ht={rockDark:H(.15,.145,.135),rockMid:H(.3,.285,.265),rockLight:H(.48,.455,.42),rockWarm:H(.44,.37,.3),lichenPale:H(.7,.7,.64),lichenOrange:H(.78,.5,.2),blackZone:H(.075,.075,.07),barnacle:H(.78,.76,.7),algae:H(.2,.27,.1),coralline:H(.62,.44,.46),moss:H(.19,.29,.08),mossDry:H(.3,.34,.14)},Ut={lush:H(.13,.2,.05),green:H(.25,.32,.1),olive:H(.36,.37,.14),yellow:H(.5,.46,.2),straw:H(.62,.54,.33),soil:H(.17,.13,.08)},Wt=(e,t)=>Object.entries(t).map(([t,n])=>`const ${e}${t}: vec3f = ${n};`).join(`
`),Gt=`
${Wt(`PAL_`,Ht)}
${Wt(`MEADOW_`,Ut)}

struct RockGrad {
	dpdx: vec3f,
	dpdy: vec3f,
	fwY: f32,
	useGrad: bool,
};

// implicit-derivative RockGrad for a world position (call in uniform control flow)
fn terrainImplicitGrad( p: vec3f ) -> RockGrad {
	var g: RockGrad;
	g.dpdx = dpdx( p ); g.dpdy = dpdy( p ); g.fwY = 0.0; g.useGrad = false;
	return g;
}

// Mikkelsen surface-gradient bump: perturb world normal N by the scalar height field hd
// (screen-space derivatives, so any mix of projections / scales works). Robustness for terrain:
//  - the tilt is limited to ~55 degrees (at grazing angles |det| collapses and the unclamped
//    gradient would swing the normal into the tangent plane: 'chrome' patches on steep faces)
//  - the bump fades out where the screen-space frame is degenerate (the thin sliver triangles
//    of CDLOD geomorphing, which otherwise light up as bright lines along the grid) or where the
//    rendered facet disagrees with N (sub-texel crags)
fn terrainPerturbNormal( p: vec3f, N: vec3f, hd: f32, scale: f32 ) -> vec3f {
	let dpx = dpdx( p ); let dpy = dpdy( p );
	let dhdx = dpdx( hd ) * scale; let dhdy = dpdy( hd ) * scale;
	let r1 = cross( dpy, N );
	let r2 = cross( N, dpx );
	let det = dot( dpx, r1 );
	let ad = abs( det );
	let grad = ( r1 * dhdx + r2 * dhdy ) * sign( det );
	let area = length( cross( dpx, dpy ) );
	let fr = area / max( length( dpx ) * length( dpy ), 1e-20 ); // sin of the footprint angle
	let facet = ad / max( area, 1e-20 ); // cos between the facet and N
	let k = smoothstep( 0.12, 0.35, fr ) * smoothstep( 0.3, 0.6, facet );
	let g = grad * min( 1.0, ad * 1.4 / max( length( grad ), 1e-20 ) ) * k;
	return normalize( N * max( ad, 1e-20 ) - g );
}

// triplanar blend weights (sharp)
fn terrainTriWeights( N: vec3f ) -> vec3f {
	let a = abs( N );
	let w = a * a * ( a * a );
	return w / ( w.x + w.y + w.z );
}

fn terrainDetailGrad( uv: vec2f, gx: vec2f, gy: vec2f ) -> vec4f {
	return textureSampleGrad( terrainDetailTex, smpAniso4Repeat, uv, gx, gy );
}

// one channel-set of the detail texture, triplanar. The samples use explicit gradients (the
// derivatives of the world position in g), so they may run in non-uniform control flow.
fn terrainTriplanar( p: vec3f, w: vec3f, tile: f32, g: RockGrad ) -> vec4f {
	let s = 1.0 / tile;
	let x = terrainDetailGrad( p.zy * s, g.dpdx.zy * s, g.dpdy.zy * s );
	let y = terrainDetailGrad( p.xz * s + 0.37, g.dpdx.xz * s, g.dpdy.xz * s );
	let z = terrainDetailGrad( p.xy * s + 0.71, g.dpdx.xy * s, g.dpdy.xy * s );
	return x * w.x + y * w.y + z * w.z;
}

struct RockSurface {
	albedo: vec3f,
	rough: f32,
	hd: f32,     // bump height (m)
	moss: f32,   // 0..1
	wet: f32,
	height: f32,
};

// Weathered volcanic rock seen on the headlands, sea stacks and boulders.
//   p world position, N world normal (geometric / mcr), h height above sea level
//   mcr: 0..1 large scale variation, seed: per object variation (0..1)
// With g.useGrad every sample uses the gradients in g (branch safe).
fn terrainRockSurface( p: vec3f, N: vec3f, h: f32, mcr: f32, seed: f32, mossAmount: f32, g: RockGrad ) -> RockSurface {
	let w = terrainTriWeights( N );
	// big blocks (4 m cells), plates (0.9 m) and grain / chips
	let big = terrainTriplanar( p, w, 27.0, g );
	let mid = terrainTriplanar( p, w, 6.1, g );
	let fine = terrainTriplanar( p, w, 1.3, g );
	// pixel footprint (m): features smaller than a few pixels fade out instead of sparkling
	let px = select( length( abs( g.dpdx ) + abs( g.dpdy ) ), max( length( g.dpdx ), length( g.dpdy ) ), g.useGrad );
	let fineK = 1.0 - smoothstep( 0.006, 0.02, px );
	let midK = 1.0 - smoothstep( 0.03, 0.1, px );
	let hr = big.x * 0.45 + mid.x * 0.35 + ( ( fine.x - 0.5 ) * fineK + 0.5 ) * 0.2;

	// layered lava flows / bedding on steep faces: irregular bands (1D lookup of the fbm channel
	// along the height, warped), faded out once a band gets thinner than a few pixels
	let steep = 1.0 - smoothstep( 0.55, 0.85, N.y );
	let bandY = p.y + mid.w * 2.5 + mcr * 6.0;
	var fwY = g.fwY;
	if ( ! g.useGrad ) { fwY = fwidth( bandY ); }
	let bandUV = vec2f( bandY / 14.0, seed * 0.37 + 0.13 );
	var strata: f32;
	if ( g.useGrad ) {
		strata = terrainDetailGrad( bandUV, vec2f( fwY / 14.0, 0.0 ), vec2f( 0.0 ) ).w;
	} else {
		strata = textureSample( terrainDetailTex, smpAniso4Repeat, bandUV ).w;
	}
	let strataAA = 1.0 - smoothstep( 0.15, 0.6, fwY );
	let tone = hr * 0.9 + ( mcr - 0.5 ) * 0.7 + ( strata - 0.5 ) * 0.8 * steep * strataAA + ( seed - 0.5 ) * 0.3;
	var col = mix( PAL_rockDark, PAL_rockMid, smoothstep( 0.1, 0.5, tone ) );
	col = mix( col, PAL_rockLight, smoothstep( 0.5, 0.85, tone ) );
	// iron staining / warm weathering in patches
	col = mix( col, PAL_rockWarm, smoothstep( 0.62, 0.8, mid.w + mcr * 0.3 ) * 0.18 );
	// joints between the big blocks, fainter between plates
	col = col * ( smoothstep( 0.05, 0.25, big.x ) * 0.35 + 0.65 ) * ( smoothstep( 0.05, 0.25, mid.x ) * 0.15 + 0.85 );
	// rain streaks: dark stains running down steep faces, paler bands between (the fbm channel
	// stretched vertically on the two vertical projection planes)
	let sUVa = vec2f( p.z / 3.1, p.y / 41.0 );
	let sUVb = vec2f( p.x / 3.1 + 0.5, p.y / 41.0 + 0.3 );
	let sa = terrainDetailGrad( sUVa, vec2f( g.dpdx.z / 3.1, g.dpdx.y / 41.0 ), vec2f( g.dpdy.z / 3.1, g.dpdy.y / 41.0 ) );
	let sb = terrainDetailGrad( sUVb, vec2f( g.dpdx.x / 3.1, g.dpdx.y / 41.0 ), vec2f( g.dpdy.x / 3.1, g.dpdy.y / 41.0 ) );
	let sw4 = pow( abs( N.xz ), vec2f( 4.0 ) );
	let stainS = ( sa.w * sw4.x + sb.w * sw4.y ) / ( sw4.x + sw4.y + 1e-5 );
	let stain = smoothstep( 0.52, 0.72, stainS ) * steep;
	col = col * ( 1.0 - stain * 0.4 ) * ( smoothstep( 0.35, 0.2, stainS ) * steep * 0.12 + 1.0 );

	// lichens on the dry upper faces
	let dry = smoothstep( 2.6, 4.0, h );
	let lichen = smoothstep( 0.6, 0.78, mid.y ) * smoothstep( 0.2, 0.7, N.y ) * dry * smoothstep( 0.45, 0.65, mcr );
	col = mix( col, PAL_lichenPale, lichen * 0.45 );
	col = mix( col, PAL_lichenOrange, smoothstep( 0.8, 0.88, mid.y ) * dry * smoothstep( 0.5, 0.8, N.y ) * 0.3 );

	// moss / grass on ledges and tops, ferns hanging along the bedding planes of steep faces
	let ledge = smoothstep( 0.55, 0.7, strata ) * steep * strataAA * smoothstep( 0.4, 0.6, mid.w + ( mcr - 0.5 ) * 0.4 );
	let moss = max( smoothstep( 0.62, 0.9, N.y + ( big.x - 0.5 ) * 0.5 + ( mcr - 0.5 ) * 0.3 ), ledge * 0.8 )
		* smoothstep( 2.5, 5.0, h ) * mossAmount;
	col = mix( col, mix( PAL_moss, PAL_mossDry, mid.w ), moss * 0.9 );

	// shoreline zonation: black lichen band (splash zone), barnacles and algae in the intertidal
	let splash = smoothstep( 0.5, 1.0, h ) * smoothstep( 2.8, 1.8, h + mid.w * 1.2 ) * smoothstep( 0.35, 0.6, mcr + mid.w * 0.3 );
	col = mix( col, PAL_blackZone, splash * 0.55 );
	// sun-bleached, weathered upper faces
	col = mix( col, PAL_rockLight, smoothstep( 0.35, 0.95, N.y ) * smoothstep( 1.5, 3.0, h ) * 0.3 );
	let inter = smoothstep( -0.7, -0.2, h ) * smoothstep( 0.7, 0.2, h );
	let barn = smoothstep( 0.62, 0.72, fine.z ) * inter * fineK;
	col = mix( col, PAL_algae, inter * smoothstep( 0.4, 0.6, mid.y ) * 0.6 );
	col = mix( col, PAL_barnacle, barn * 0.8 );
	// below the water: algae films and pink coralline crusts
	let sub = smoothstep( -0.3, -1.2, h );
	col = mix( col, mix( PAL_algae, PAL_coralline, smoothstep( 0.45, 0.7, mid.w ) ), sub * 0.55 );

	// wet below the swash line (dark, glossy)
	let wet = smoothstep( 1.0, 0.25, h + mid.w * 0.3 );
	col = col * mix( 1.0, 0.55, wet );

	var r: RockSurface;
	r.albedo = col;
	r.rough = mix( mix( 0.88, 0.8, steep ), 0.45, wet ) + moss * 0.06;
	// relief (m): tilted blocks and plates with bevelled joints, then grain
	r.hd = big.x * 0.25 + mid.x * 0.07 * ( midK * 0.6 + 0.4 ) + fine.x * 0.012 * fineK * ( 1.0 - wet * 0.6 ) + barn * 0.005;
	r.moss = moss;
	r.wet = wet;
	r.height = hr;
	return r;
}

// saturation helper
fn terrainSaturation( c: vec3f, s: f32 ) -> vec3f {
	return mix( vec3f( luminance( c ) ), c, s );
}

struct MeadowTone {
	tone: vec3f,
	dry: f32,
	lush: f32,
};

//   mA, mB: detail fbm channel at the 173 m / 47 m scales (~0.5 +- 0.1): the samples at
//   rot2( xz, 0.7 ) / 173 and rot2( xz, 2.1 ) / 47 that the terrain takes anyway; slope: 1 - N.y;
//   south: N.z (the sun side); detail: optional finer fbm (~0.5 +- 0.1) that breaks up the patches
//   (hasDetail = false: none)
// Returns { tone, dry, lush }: mostly fresh green grass with olive, sun-bleached yellow and a few
// straw-dry patches (more on exposed slopes), darker lush grass in the damp patches (the hollows
// are darkened further by the AO).
fn terrainMeadowTone( mA: f32, mB: f32, slope: f32, south: f32, detail: f32, hasDetail: bool ) -> MeadowTone {
	var m = mA * 0.55 + mB * 0.45 + slope * 0.25 + south * 0.04;
	let dd = select( 0.0, detail - 0.5, hasDetail );
	m += dd * 0.28;
	let olive = smoothstep( 0.52, 0.6, m );
	let yellow = smoothstep( 0.6, 0.67, m );
	let straw = smoothstep( 0.66, 0.73, m + ( mB - 0.5 ) * 0.2 );
	let lush = smoothstep( 0.46, 0.37, mB * 0.7 + mA * 0.3 + slope * 0.2 + dd * 0.2 );
	var c = mix( MEADOW_green, MEADOW_olive, olive );
	c = mix( c, MEADOW_yellow, yellow * 0.8 );
	c = mix( c, MEADOW_straw, straw * 0.55 );
	c = mix( c, MEADOW_lush, lush * 0.75 );
	var o: MeadowTone;
	o.tone = c;
	o.dry = olive * 0.4 + yellow * 0.6;
	o.lush = lush;
	return o;
}
`,Kt=null,qt=null;function Jt(){return qt||={texture:zt()}}function Yt(){return Kt||(Kt=new We({name:`terrainShading`,deps:[s],bindings:{terrainDetailTex:Jt()},code:Gt}),Kt)}var Xt=512,Zt=24,Qt=6,$t=1.22,en=24;function tn(e,t,n,i,a,o=!1){let s=new r({label:a,width:t,height:n,format:i,mips:o,usage:[`sample`,`copyDst`],data:e});return s.getGPU(),o===!0&&je(s),s}var nn=class{constructor(e,t){this.terrain=e;let n=e.res,i=performance.now();this.heightTexture=tn(e.heights,n,n,`r32float`,`terrainHeights`);let a=jt(e);this.normalTexture=tn(a.normal,n,n,`rgba8unorm`,`terrainNormalRockAO`,!0),this.splatTexture=tn(a.splat,n,n,`rgba8unorm`,`terrainSplat`,!0),this.detailTexture=zt();let o=Mt(e,4),c=new r({label:`terrainShadowHeights`,width:o.levels[0].width,height:o.levels[0].height,format:`r16float`,mips:o.levels.length,usage:[`sample`,`copyDst`]});c.getGPU(),o.levels.forEach((e,t)=>c.upload(e.data,{mip:t,width:e.width,height:e.height})),this.shadowHeightTexture=c,this.shadowTexel=o.texel,this.maxHeight=o.maxHeight,this.size=e.size,this.origin=e.origin,this.res=n,this.uniforms=new l(`TerrainParams`,{origin:[`f32`,e.origin],size:[`f32`,e.size],res:[`f32`,n],shoreRes:[`f32`,1],sunBake:[`vec3f`,new B(0,1,0)],sunBaked:[`f32`,0]},{label:`terrainParams`}),this.uOrigin=this.uniforms.fields.origin,this.uSize=this.uniforms.fields.size,this.shoreTexture=tn(new Float32Array([1e4,0,0,0]),1,1,`rgba32float`,`terrainShoreField`),t&&this.setShoreField(t),this._initSunShadow(),this.module=new We({name:`terrain`,deps:[s],uniforms:this.uniforms,bindings:{terrainHeightTex:{texture:this.heightTexture,sampleType:`unfilterable-float`},terrainNormalTex:{texture:this.normalTexture},terrainSplatTex:{texture:this.splatTexture},terrainDetailTex:Jt(),terrainShoreTex:{texture:()=>this.shoreTexture,sampleType:`unfilterable-float`},terrainSunShadowTex:{texture:this.sunShadowTexture}},code:rn}),this.sunModulationModule=new We({name:`terrainSunModulation`,deps:[this.module],code:`fn materialSunModulation( P: vec3f, N: vec3f ) -> vec3f { return vec3f( terrainSunShadowAt( P ) ); }`}),this.timings={...a.ms,detail:this.detailTexture.userData.ms,total:performance.now()-i}}_initSunShadow(){this.sunShadowTexture=new r({label:`terrainSunShadow`,width:Xt,height:Xt,format:`rgba16float`,usage:[`sample`,`storage`]}),this.uSunBake=this.uniforms.fields.sunBake,this.uSunBaked=this.uniforms.fields.sunBaked,this._sunBaked=!1;let e=1/this.shadowTexel;this.sunShadowKernel=new Be({label:`Terrain Sun Shadow`,modules:[s],bindings:{terrainParams:{uniform:this.uniforms},terrainShadowHeights:{texture:this.shadowHeightTexture},terrainSunShadowOut:{storageTexture:this.sunShadowTexture,access:`write`}},workgroupSize:[8,8,1],code:`
@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	if ( gid.x >= ${Xt}u || gid.y >= ${Xt}u ) { return; }
	let ij = vec2f( gid.xy );
	let xz = ( ij + 0.5 ) / ${Xt}.0 * terrainParams.size + terrainParams.origin;
	let L = terrainParams.sunBake;
	let lxz = max( length( L.xz ), 1e-4 );
	let dir = L.xz / lxz;
	let tanEl = L.y / lxz;
	var top = -1e4;
	var occ = 0.0;
	var t = f32( ${Zt} );
	var dt = f32( ${Qt} );
	for ( var i = 0; i < ${en}; i++ ) {
		let q = xz + dir * t;
		let uv = ( q - terrainParams.origin ) / terrainParams.size;
		let hq = textureSampleLevel( terrainShadowHeights, smpLinearClamp, uv, log2( max( dt * ${e.toFixed(8)}, 1.0 ) ) ).x;
		let v = hq - t * tanEl;
		if ( v > top ) {
			top = v;
			occ = t;
		}
		dt *= ${$t};
		t += dt;
	}
	textureStore( terrainSunShadowOut, vec2u( gid.xy ), vec4f( top, occ, 0.0, 1.0 ) );
}
`})}updateSunShadow(e,t=!1){let n=be.sunDir.value;return!t&&this._sunBaked&&n.angleTo(this.uSunBake.value)<.0015?!1:(this.uSunBake.value.copy(n),this.sunShadowKernel.dispatch([Xt/8,Xt/8,1]),this._sunBaked=!0,this.uSunBaked.value=1,!0)}setShoreField(e){this.shoreRes=e.res,this.shoreTexture.width===e.res?this.shoreTexture.upload(e.data):(this.shoreTexture.destroy(),this.shoreTexture=tn(e.data,e.res,e.res,`rgba32float`,`terrainShoreField`)),this.uniforms.fields.shoreRes.value=e.res}},rn=`
fn terrainUvOf( xz: vec2f ) -> vec2f {
	return ( xz - terrainParams.origin ) / terrainParams.size;
}

// exact bilinear height at world xz (matches TerrainData.heightAt)
fn terrainHeightAt( xz: vec2f ) -> f32 {
	let res = terrainParams.res;
	let f = ( xz - terrainParams.origin ) / terrainParams.size * res - 0.5;
	let fc = clamp( f, vec2f( 0.0 ), vec2f( res - 1.001 ) );
	let i = floor( fc );
	let t = fract( fc );
	let ii = vec2i( i );
	let a = textureLoad( terrainHeightTex, ii, 0 ).x;
	let b = textureLoad( terrainHeightTex, ii + vec2i( 1, 0 ), 0 ).x;
	let c = textureLoad( terrainHeightTex, ii + vec2i( 0, 1 ), 0 ).x;
	let d = textureLoad( terrainHeightTex, ii + vec2i( 1, 1 ), 0 ).x;
	let h = mix( mix( a, b, t.x ), mix( c, d, t.x ), t.y );
	// outside the domain: deep ocean floor
	let outside = f.x < 0.0 || f.y < 0.0 || f.x > res - 1.0 || f.y > res - 1.0;
	return select( h, -90.0, outside );
}

// filtered normal (xz components), rock mask, ambient occlusion
fn terrainNormalRock( xz: vec2f ) -> vec4f {
	let s = textureSample( terrainNormalTex, smpLinearClamp, terrainUvOf( xz ) );
	return vec4f( s.xy * 2.0 - 1.0, s.z, s.w );
}
// explicit mip (e.g. in the vertex stage)
fn terrainNormalRockLevel( xz: vec2f, level: f32 ) -> vec4f {
	let s = textureSampleLevel( terrainNormalTex, smpLinearClamp, terrainUvOf( xz ), level );
	return vec4f( s.xy * 2.0 - 1.0, s.z, s.w );
}
fn terrainNormalAt( xz: vec2f ) -> vec3f {
	let nr = terrainNormalRockLevel( xz, 0.0 );
	return normalize( vec3f( nr.x, sqrt( max( 1.0 - nr.x * nr.x - nr.y * nr.y, 0.0025 ) ), nr.y ) );
}

// loose sand, worn ground / paths, gullies (land) or seagrass (seabed), seabed rubble (the
// eroded beach scarp face on land)
fn terrainSplat( xz: vec2f ) -> vec4f {
	return textureSample( terrainSplatTex, smpLinearClamp, terrainUvOf( xz ) );
}
fn terrainSplatLevel( xz: vec2f, level: f32 ) -> vec4f {
	return textureSampleLevel( terrainSplatTex, smpLinearClamp, terrainUvOf( xz ), level );
}

// shore field: (T, dirX, dirZ, exposure), bilinear via loads (float32 data)
fn terrainShoreSample( xz: vec2f ) -> vec4f {
	let res = terrainParams.shoreRes;
	let f = ( xz - terrainParams.origin ) / terrainParams.size * res - 0.5;
	let fc = clamp( f, vec2f( 0.0 ), vec2f( max( res - 1.001, 0.0 ) ) );
	let i = floor( fc );
	let t = fract( fc );
	let ii = vec2i( i );
	let mx = vec2i( max( i32( res ) - 1, 0 ) );
	let a = textureLoad( terrainShoreTex, ii, 0 );
	let b = textureLoad( terrainShoreTex, min( ii + vec2i( 1, 0 ), mx ), 0 );
	let c = textureLoad( terrainShoreTex, min( ii + vec2i( 0, 1 ), mx ), 0 );
	let d = textureLoad( terrainShoreTex, min( ii + vec2i( 1, 1 ), mx ), 0 );
	return mix( mix( a, b, t.x ), mix( c, d, t.x ), t.y );
}

// 0 (in the terrain's shadow) .. 1 (lit) for a world position, soft penumbra that widens with the
// occluder distance
fn terrainSunShadowAt( P: vec3f ) -> f32 {
	let N = f32( textureDimensions( terrainSunShadowTex ).x );
	let st = clamp( terrainUvOf( P.xz ) * N - 0.5, vec2f( 0.0 ), vec2f( N - 1.001 ) );
	let i = vec2i( floor( st ) );
	let t = fract( st );
	let s = mix(
		mix( textureLoad( terrainSunShadowTex, i, 0 ), textureLoad( terrainSunShadowTex, i + vec2i( 1, 0 ), 0 ), t.x ),
		mix( textureLoad( terrainSunShadowTex, i + vec2i( 0, 1 ), 0 ), textureLoad( terrainSunShadowTex, i + vec2i( 1, 1 ), 0 ), t.x ),
		t.y
	);
	let w = s.y * 0.012 + 0.35;
	return mix( 1.0, smoothstep( -w, w, P.y - s.x ), terrainParams.sunBaked );
}
`,an=[62,87],on=class{constructor({scene:t,terrainData:n,terrainGPU:r,gridSize:i=40,rangeFactor:a=2,sunShadow:o=!0,renderer:s=null}){this.data=n,this.gpu=r;let c=n.size/2;this.lod=new tt({gridSize:i,leafSize:8,levels:9,heightBounds:(e,t,r,i)=>n.boundsFor(e,t,r,i),center:{x:-c,z:-c,size:n.size},rangeFactor:a,prefix:`terrainLod`}),this.wetness=null,this.sunShadow=o,this.renderer=s,this.uViewPos={value:new B},this.gustOffset=new ge;let l=this.material=e({name:`Terrain`,roughness:.9,metalness:0,uniforms:{viewPos:[`vec3f`,this.uViewPos.value],wetDarken:[`f32`,.58],gustOffset:[`vec2f`,this.gustOffset]},attributes:{nodeData:`vec4f`}});this.params={wetDarken:l.uniforms.wetDarken},this.uViewPos=l.uniforms.viewPos,l.vertex=`
	// CDLOD vertex (same lattice snapping and geomorph as the CDLOD module) morphing toward viewPos
	let snapped = terrainLodSnapped( v.nodeData, v.position.xz );
	let y0 = terrainHeightAt( snapped );
	let cv = terrainLodMorph( v.nodeData, v.position.xz, mat.viewPos, y0 );
	v.useWorld = true;
	v.worldPos = vec3f( cv.worldXZ.x, terrainHeightAt( cv.worldXZ ), cv.worldXZ.y );
	v.worldNormal = vec3f( 0.0, 1.0, 0.0 );
`,this.finalizeMaterial(),this.mesh=new v(this.lod.geometry,l),this.mesh.frustumCulled=!1,this.mesh.receiveShadow=!0,this.mesh.castShadow=!0,this.mesh.staticVelocity=!0,this.mesh.name=`Terrain`,t.add(this.mesh)}finalizeMaterial(){let e=this.material,t=[this.gpu.module,Yt(),this.lod.module];this.wetness&&(t.push(...this.wetness.modules||[]),t.push(new We({name:`terrainWetness`,deps:[this.gpu.module,...this.wetness.modules||[]],code:this.wetness.code}))),t.push(new We({name:`terrainMaterial`,deps:[this.gpu.module,Yt()],code:sn})),e.modules=t,e.defines.HAS_WETNESS=+!!this.wetness,e.defines.MATERIAL_SUN_MODULATION=+!!this.sunShadow,e.surface=cn,e.needsUpdate=!0}update(e){e.getWorldPosition(this.uViewPos.value),this.lod.update(e);let t=be.windDir.value,n=.7*be.windSpeed.value+1.5,r=be.dt.value;this.gustOffset.x+=t.x*n*r,this.gustOffset.y+=t.y*n*r,this.gpu.updateSunShadow(this.renderer)}},U=H,sn=`
// meadow weight of the current fragment (written by the surface, read by the sun modulation)
var<private> terMeadowW: f32 = 0.0;

// tall grass shades itself when the sun is low (the meadow darkens and gains contrast)
fn materialSunModulation( P: vec3f, N: vec3f ) -> vec3f {
	let grass = mix( 1.0, smoothstep( -0.05, 0.45, frame.sunDir.y ) * 0.35 + 0.62, terMeadowW );
	return vec3f( terrainSunShadowAt( P ) * grass );
}

// Travelling gust field in [0, 1] (VegNodes gustAt): noise of (worldXZ - windDir * t * speed),
// where the time-integrated offset comes from mat.gustOffset. Two fetches of the detail texture's
// fbm channel (~35 m and ~15 m gust cells).
fn terGustAt( xz: vec2f, offset: vec2f ) -> f32 {
	let p = xz - offset;
	let n = textureSampleLevel( terrainDetailTex, smpLinearRepeat, p / 140.0, 0.0 ).w * 0.62
		+ textureSampleLevel( terrainDetailTex, smpLinearRepeat, p / 61.0 + 0.37, 0.0 ).w * 0.38;
	return smoothstep( 0.46, 0.6, n );
}

// ---- wetness (swash zone) from the shore system, else a static damp band
fn terWetFoam( xz: vec2f, h: f32 ) -> vec2f {
#if HAS_WETNESS
	return terrainWetness( xz, h );
#else
	return vec2f( smoothstep( 0.5, 0.0, h ), 0.0 );
#endif
}

fn terDetail( uv: vec2f ) -> vec4f {
	return textureSample( terrainDetailTex, smpAniso4Repeat, uv );
}
`,cn=`
	let p = in.P;
	let xz = p.xz;
	let h = p.y;
	var outRough = 0.9;
	var outN = vec3f( 0.0, 1.0, 0.0 );
	var outAO = 1.0;
	var albedoOut = vec3f( 0.0 );

	// ---- data maps
	let nr = terrainNormalRock( xz );
	let N0 = normalize( vec3f( nr.x, sqrt( max( 1.0 - nr.x * nr.x - nr.y * nr.y, 0.0025 ) ), nr.y ) );
	let sp = terrainSplat( xz );
	let slope = 1.0 - N0.y;
	let camDist = length( frame.cameraPos - p );
	let dpx = dpdx( p ); let dpy = dpdy( p );
	let fwY = fwidth( h );

	// ---- deep seabed (seen through the water: no rock, land cover, swash or wind ripples),
	// the same colour / relief / AO as the full path below, from 6 detail samples instead of ~17
	// detail samples shared by both paths (sampled in uniform control flow: no derivative seams
	// where the paths meet)
	let macroA = terDetail( ${Bt(`xz`,.7)} / 173.0 ).w;
	let macroB = terDetail( ${Bt(`xz`,2.1)} / 47.0 ).w;
	let mcr = macroA * 0.6 + macroB * 0.4;
	let dN = terDetail( xz / 1.9 );
	let dM = terDetail( ${Bt(`xz`,1.3)} / 6.7 + 0.21 );
	let dF = terDetail( ${Bt(`xz`,2.4)} / 0.63 + 0.53 );
	let grain = min( dN.z, 0.62 );
	let grainF = min( dF.z, 0.62 );
#if REFRACTION_CLIP
	// the refraction source (half resolution, seen blurred through the water): every non-rock
	// fragment under the water takes the cheap seabed path
	let seabedPath = h < 0.4 && nr.z < 0.05;
#else
	let seabedPath = h < -0.8 && nr.z < 0.05 && slope < 0.18;
#endif
	let sw = vec2f( ${z.swellDir.x}, ${z.swellDir.y} );
	let swDir = sw;
	let rc = vec2f( ${z.reef.center.x.toFixed(3)}, ${z.reef.center.z.toFixed(3)} );
	// ripple phases of both paths (identical there), differentiated in uniform control flow
	let ph2 = dot( xz, swDir ) * ( 6.2832 / 0.75 ) + dM.w * 16.0 + macroB * 24.0;
	let fade2 = 1.0 - smoothstep( 0.5, 2.0, fwidth( ph2 ) );
	let rip2 = pow( sin( ph2 ) * 0.5 + 0.5, 1.4 );
	let ph3 = dot( xz, swDir ) * ( 6.2832 / 0.16 ) + dM.w * 26.0 + dN.w * 5.0;
	let fade3 = 1.0 - smoothstep( 0.6, 2.2, fwidth( ph3 ) );
	let rip3 = pow( sin( ph3 ) * 0.5 + 0.5, 1.5 );
	// bump height of either path: the surface-gradient bump runs after the branch (its screen-space
	// derivatives would be undefined in quads that straddle the two paths)
	var hdOut = 0.0;
	if ( seabedPath ) {

		let underW = 1.0;
		let sandW = smoothstep( 0.3, 0.72, sp.x + ( dM.z - 0.5 ) * 0.5 + ( mcr - 0.5 ) * 0.35 );
		// ---- seabed: sand with ripple fields, seagrass meadows, rubble heads
		let depth = -h;
		let reefD = length( xz - rc );
		let reefW = 1.0 - smoothstep( ${z.reef.radius*.5}, ${z.reef.radius*1.15}, reefD + ( mcr - 0.5 ) * 30.0 );
		var under = mix( ${U(.84,.78,.64)}, ${U(.72,.7,.58)}, smoothstep( 1.0, 9.0, depth ) );
		under = under * ( ( dM.w - 0.5 ) * 0.14 + 1.0 ) * ( ( grain - 0.45 ) * 0.25 + 1.0 );
		// megaripple fields (~0.75 m) across the swell, troughs collect darker shell hash; not in
		// the swash zone or the first metre of depth
		let fieldW = smoothstep( 0.42, 0.62, macroB + ( dM.w - 0.5 ) * 0.35 ) * smoothstep( 0.9, 2.0, depth ) * ( 1.0 - reefW );
		under = under * ( ( rip2 - 0.55 ) * 0.22 * fieldW * fade2 + 1.0 );
		// small wave ripples (~0.16 m) everywhere below the swash
		// seagrass meadows: ragged edges, blade streaks leaning with the wave surge, epiphyte tips
		// (the fringe breaks up into clumps: noise at three scales thresholds the soft splat edge)
		let clumps = ( dM.w - 0.5 ) * 0.5 + ( dN.y - 0.45 ) * 0.4 + ( macroB - 0.5 ) * 0.3;
		let seagrassW = smoothstep( 0.3, 0.55, sp.z + clumps ) * underW * smoothstep( 0.3, 0.9, depth );
		let swPerp = vec2f( -swDir.y, swDir.x );
		let blades = terDetail( vec2f( dot( xz, swDir ) / 2.6, dot( xz, swPerp ) / 0.35 ) ).y;
		var meadow = mix( ${U(.12,.16,.07)}, ${U(.27,.29,.15)}, smoothstep( 0.35, 0.75, blades ) );
		meadow = mix( meadow, ${U(.24,.2,.11)}, smoothstep( 0.55, 0.8, dM.y + ( macroB - 0.5 ) * 0.4 ) * 0.5 );
		// sparse at the fringe: sand shows between the blades; thinner, paler patches inside
		meadow = mix( under, meadow, smoothstep( 0.3, 0.85, sp.z + clumps * 0.5 ) * 0.35 + 0.65 );
		meadow = mix( meadow, mix( meadow, under, 0.45 ), smoothstep( 0.58, 0.8, macroB + ( dM.w - 0.5 ) * 0.4 ) );
		under = mix( under, meadow, seagrassW );
		// rubble heads: coral rubble and rock turfed with algae, pink coralline crusts
		let rubbleW = smoothstep( 0.3, 0.6, sp.w + ( dN.x - 0.5 ) * 0.4 + ( dM.w - 0.5 ) * 0.3 ) * underW;
		var rubble = mix( ${U(.2,.19,.15)}, ${U(.36,.33,.26)}, smoothstep( 0.3, 0.7, dN.x ) );
		rubble = mix( rubble, ${U(.2,.24,.1)}, smoothstep( 0.5, 0.7, dF.y ) * 0.6 );
		rubble = mix( rubble, ${U(.58,.38,.44)}, smoothstep( 0.62, 0.74, dM.x ) * 0.6 );
		under = mix( under, rubble, rubbleW );
		// reef flat: coral rubble and pink crusts toward the reef
		under = mix( under, mix( ${U(.56,.5,.44)}, ${U(.6,.43,.46)}, smoothstep( 0.45, 0.7, dM.x ) ), reefW * 0.7 * smoothstep( 0.4, 0.6, dN.x ) );

		// damp sand below the berm (wet = 0 under water)
		let dampMottle = smoothstep( 0.3, 0.7, dM.w + ( dN.y - 0.45 ) * 0.6 + ( macroB - 0.5 ) * 0.4 );
		let wetK = smoothstep( 1.7, 0.5, h + dM.w * 0.3 ) * sandW * mix( 0.22, 0.5, dampMottle );
		let wetAlbedo = terrainSaturation( under * mat.wetDarken, 1.15 ) * vec3f( 0.97, 0.98, 1.0 );
		albedoOut = mix( under, wetAlbedo, wetK );
		outRough = 0.75;
		let waveR = rip3 * 0.012 * fade3 * smoothstep( -0.3, -0.9, h ) * ( 1.0 - seagrassW );
		let megaR = rip2 * 0.035 * fade2 * fieldW * ( 1.0 - seagrassW );
		let sandH = grain * 0.004 + grainF * 0.003 + waveR + megaR;
		let seabedH = seagrassW * ( blades * 0.05 + 0.08 ) + rubbleW * ( dN.x * 0.07 + dF.x * 0.015 );
		hdOut = sandH + seabedH;
		outAO = nr.w * ( 1.0 - seagrassW * 0.3 ) * ( 1.0 - rubbleW * smoothstep( 0.55, 0.2, dN.x ) * 0.35 );
		terMeadowW = 0.0;

	} else {

		// ---- detail samples (tileable heights: x rock, y soil, z sand, w fbm)
		// sand grain without the pebble peaks (pebbles are drawn separately where they belong)

		// ---- downslope streaks (rock flutes, hanging vegetation, landslide scars): the detail
		// texture stretched vertically on the two vertical projection planes
		let sw4 = pow( abs( N0.xz ), vec2f( 4.0 ) );
		let swN = sw4 / ( sw4.x + sw4.y + 1e-5 );
		// (everything they shape is weighted by the slope and vanishes at 0.28 or less: explicit
		// gradients in the branch, the same as the implicit ones of the full-screen quad)
		var streak = 0.5; var scar = 0.5;
		if ( slope > 0.28 ) {
			let stA = textureSampleGrad( terrainDetailTex, smpAniso4Repeat, vec2f( p.z / 9.3, h / 37.0 ), vec2f( dpx.z / 9.3, dpx.y / 37.0 ), vec2f( dpy.z / 9.3, dpy.y / 37.0 ) );
			let stB = textureSampleGrad( terrainDetailTex, smpAniso4Repeat, vec2f( p.x / 9.3 + 0.5, h / 37.0 + 0.3 ), vec2f( dpx.x / 9.3, dpx.y / 37.0 ), vec2f( dpy.x / 9.3, dpy.y / 37.0 ) );
			streak = stA.w * swN.x + stB.w * swN.y;
			scar = stA.y * swN.x + stB.y * swN.y;
		}

		// ---- rock: only evaluated where the rock mask or the slope allow it. Exposure follows the
		// form: steep faces, convex spurs and ridges (high AO) go bare, gully floors (low AO,
		// drainage lines) keep soil and plants; noise and fall-line streaks break the outline up.
		// Around the bare rock a band of scree / dark soil and moss; plants creep over it.
		let gully = sp.z * smoothstep( -0.5, 0.5, h );
		var rockAlbedo = vec3f( 0.2 ); var rockRough = 0.8; var rockHd = 0.0;
		var rockW = 0.0; var screeW = 0.0;
		let cliffK = smoothstep( 0.28, 0.55, slope );
		let convex = smoothstep( 0.5, 0.85, nr.w );
		// rv below, without the rock's own relief term, which adds at most 0.1925 (R.height <= 1): where
		// even that can't reach the scree band (0.28), rock and scree weigh 0 and the rock isn't shaded
		let rvBound = nr.z * 0.7 + smoothstep( 0.3, 0.62, slope ) * 0.5 + convex * 0.14 - gully * 0.4
			+ ( dM.w - 0.5 ) * 0.34 + ( dN.w - 0.5 ) * 0.22 + ( streak - 0.5 ) * 1.0 * cliffK + 0.2;
		if ( ( nr.z > 0.06 || slope > 0.3 ) && rvBound > 0.28 ) {

			var g: RockGrad;
			g.dpdx = dpx; g.dpdy = dpy; g.fwY = fwY; g.useGrad = true;
			let R = terrainRockSurface( p, N0, h, mcr, 0.5, 1.0, g );
			let rv = nr.z * 0.7 + smoothstep( 0.3, 0.62, slope ) * 0.5 + convex * 0.14 - gully * 0.4
				+ ( R.height - 0.45 ) * 0.35 + ( dM.w - 0.5 ) * 0.34 + ( dN.w - 0.5 ) * 0.22
				+ ( streak - 0.5 ) * 1.0 * cliffK;
			// fades to 0 at the branch boundary: no step along the slope / mask iso-lines
			let branchK = max( smoothstep( 0.06, 0.18, nr.z ), smoothstep( 0.3, 0.42, slope ) );
			rockW = smoothstep( 0.5, 0.68, rv ) * branchK;
			screeW = smoothstep( 0.28, 0.52, rv ) * branchK * ( 1.0 - rockW );
			// weathered basalt: darker and browner than the sea-cliff palette, streaked; moss and
			// ferns on the ledges and on the less steep parts of the faces
			// dark wet stains down the fall line, paler dry ribs between them
			let stain = smoothstep( 0.5, 0.7, streak ) * cliffK;
			// dark, weathered basalt (the island's inland rock is darker and browner than the pale
			// sea-cliff palette), stained down the fall line
			var basalt = R.albedo * vec3f( 0.36, 0.34, 0.31 ) * ( 1.0 - stain * 0.45 ) * ( smoothstep( 0.42, 0.25, streak ) * cliffK * 0.15 + 1.0 );
			// soil and humus caught in the joints and hollows of the rock (low relief), so the face
			// reads as fractured stone instead of a smooth plate
			let joints = smoothstep( 0.42, 0.22, R.height + ( dN.w - 0.5 ) * 0.25 );
			basalt = mix( basalt, mix( ${U(.13,.1,.07)}, ${U(.2,.2,.1)}, dF.y ), joints * 0.7 );
			// moss / small plants on every ledge and on the less steep parts, more near the edges
			let ledgeMoss = smoothstep( 0.4, 0.75, N0.y + ( dN.y - 0.45 ) * 0.6 ) * smoothstep( 0.25, 0.55, macroB + dM.y * 0.4 );
			let fringe = smoothstep( 0.5, 0.58, rv ) * smoothstep( 0.8, 0.6, rv ) * smoothstep( 0.3, 0.6, dM.w + dN.y * 0.4 );
			let mossK = sat( max( ledgeMoss * 0.75, fringe * 0.8 ) + R.moss * 0.3 + joints * 0.25 );
			rockAlbedo = mix( basalt, mix( ${U(.12,.17,.05)}, ${U(.22,.26,.09)}, dF.y ), mossK );
			rockRough = R.rough;
			// craggier than the boulders: the big blocks and plates stand out from afar
			rockHd = R.hd * 2.2 + R.height * 0.6;

		}

		// ---- weights
		let notRock = 1.0 - rockW;
		let underW = smoothstep( 0.12, -0.6, h );
		let landW = 1.0 - underW;
		let sandW = smoothstep( 0.3, 0.72, sp.x + ( dM.z - 0.5 ) * 0.5 + ( mcr - 0.5 ) * 0.35 ) * notRock;
		let pathW = smoothstep( 0.28, 0.62, sp.y + ( dN.y - 0.45 ) * 0.4 + ( dM.w - 0.5 ) * 0.25 ) * notRock * landW
			* ( 1.0 - smoothstep( 50.0, 220.0, camDist ) * 0.85 );
		// forest on the higher / steeper ground and in the gullies, tall-grass meadow on the valley
		// floor and around the village (same classification as the vegetation's land cover)
		let jungleW = sat( smoothstep( 9.0, 24.0, h + ( mcr - 0.5 ) * 18.0 ) + smoothstep( 0.18, 0.36, slope ) + gully * 0.6 );
		// landslide scars: raw red-brown laterite in streaks down steep slopes, rare
		let lateriteW = smoothstep( 0.62, 0.74, scar + ( macroB - 0.5 ) * 0.3 ) * smoothstep( 0.3, 0.42, slope )
			* smoothstep( 0.52, 0.66, mcr ) * notRock * 0.85;

		// ---- beach sand: pale coral sand, drifts of warmer / coarser sand, grain
		let dryK = smoothstep( 0.8, 3.0, h );
		var sand = mix( ${U(.83,.75,.6)}, ${U(.9,.84,.72)}, smoothstep( 0.3, 0.72, mcr + dryK * 0.2 ) );
		sand = mix( sand, ${U(.84,.72,.55)}, smoothstep( 0.55, 0.8, dM.w + ( macroB - 0.5 ) * 0.6 ) * 0.45 );
		sand = sand * ( ( dM.w - 0.5 ) * 0.16 + 1.0 ) * ( ( dN.w - 0.5 ) * 0.1 + 1.0 );
		sand = sand * ( ( grain - 0.45 ) * 0.3 + 0.97 ) * ( ( grainF - 0.45 ) * 0.2 + 1.0 );
		// disturbed / trodden patches: slightly darker, coarser sand (footfall, crabs, wind scour)
		let trod = smoothstep( 0.52, 0.7, dN.y + ( dM.y - 0.5 ) * 0.6 ) * dryK;
		sand = sand * ( 1.0 - trod * 0.07 );
		// the high-water band collects shell grit, coral bits and dried seaweed
		let hw = h + ( dM.w - 0.5 ) * 0.5;
		let wrackBand = smoothstep( 1.15, 1.4, hw ) * smoothstep( 2.1, 1.7, hw );
		let pebDensity = smoothstep( 0.62, 0.85, macroB + dM.w * 0.3 ) * 0.2 + wrackBand * smoothstep( 0.3, 0.6, dM.y );
		let pebW = smoothstep( 0.66, 0.8, dN.z ) * sat( pebDensity ) * smoothstep( 0.6, 0.9, sp.x ) * landW
			* ( 1.0 - smoothstep( 12.0, 35.0, camDist ) );
		let pebCol = mix( mix( ${U(.86,.82,.74)}, ${U(.78,.64,.6)}, smoothstep( 0.45, 0.75, dM.x ) ), ${U(.36,.33,.3)}, smoothstep( 0.74, 0.82, dM.y ) );
		sand = mix( sand, pebCol, pebW * 0.75 );
		let wrack = wrackBand * smoothstep( 0.58, 0.72, dN.y ) * smoothstep( 0.4, 0.6, macroB );
		sand = mix( sand, ${U(.24,.18,.11)}, wrack * 0.8 );
		// trampled sand along the paths
		sand = sand * ( 1.0 - pathW * 0.07 );

		// wind ripples on the dry sand: crests across the wind (bent by the fbm), wavelength
		// ~10.5 cm, fading where trodden; visible in the albedo too (finer sand on the crests).
		// (A wavelength varying in space must not divide the absolute coordinate: the phase then
		// swings by x * dλ / λ², which at 100 m from the origin turned the ripples into patches
		// of random direction and spacing with seams and moiré, and made fwidth switch them off
		// in blotches. The spacing varies through the smooth warp instead.)
		let wd = frame.windDir;
		let ph1 = dot( xz, wd ) * ( 6.2832 / 0.105 ) + dM.w * 24.0 + dN.w * 7.0 + macroB * 30.0;
		let fade1 = 1.0 - smoothstep( 0.6, 2.2, fwidth( ph1 ) );
		let rip1 = pow( sin( ph1 ) * 0.5 + 0.5, 1.6 );
		let windK = fade1 * smoothstep( 1.5, 2.2, h ) * ( 1.0 - pathW ) * ( 1.0 - trod * 0.7 )
			* smoothstep( 0.2, 0.5, macroB + dM.w * 0.3 );
		sand = sand * ( ( rip1 - 0.5 ) * 0.12 * windK + 1.0 );

		// ---- seabed: sand with ripple fields, seagrass meadows, rubble heads (only below the berm:
		// everything here is weighted by underW, 0 on land)
		let depth = -h;
		var fieldW = 0.0; var seagrassW = 0.0; var blades = 0.0; var rubbleW = 0.0;
		var under = sand;
		if ( underW > 0.0 ) {
			let reefD = length( xz - rc );
			let reefW = 1.0 - smoothstep( ${z.reef.radius*.5}, ${z.reef.radius*1.15}, reefD + ( mcr - 0.5 ) * 30.0 );
			under = mix( ${U(.84,.78,.64)}, ${U(.72,.7,.58)}, smoothstep( 1.0, 9.0, depth ) );
			under = under * ( ( dM.w - 0.5 ) * 0.14 + 1.0 ) * ( ( grain - 0.45 ) * 0.25 + 1.0 );
			// megaripple fields (~0.75 m) across the swell, troughs collect darker shell hash; not in
			// the swash zone or the first metre of depth
			fieldW = smoothstep( 0.42, 0.62, macroB + ( dM.w - 0.5 ) * 0.35 ) * smoothstep( 0.9, 2.0, depth ) * ( 1.0 - reefW );
			under = under * ( ( rip2 - 0.55 ) * 0.22 * fieldW * fade2 + 1.0 );
			// small wave ripples (~0.16 m) everywhere below the swash
			// seagrass meadows: ragged edges, blade streaks leaning with the wave surge, epiphyte tips
			// (the fringe breaks up into clumps: noise at three scales thresholds the soft splat edge)
			let clumps = ( dM.w - 0.5 ) * 0.5 + ( dN.y - 0.45 ) * 0.4 + ( macroB - 0.5 ) * 0.3;
			seagrassW = smoothstep( 0.3, 0.55, sp.z + clumps ) * underW * smoothstep( 0.3, 0.9, depth );
			let swPerp = vec2f( -swDir.y, swDir.x );
			blades = terDetail( vec2f( dot( xz, swDir ) / 2.6, dot( xz, swPerp ) / 0.35 ) ).y;
			var meadow = mix( ${U(.12,.16,.07)}, ${U(.27,.29,.15)}, smoothstep( 0.35, 0.75, blades ) );
			meadow = mix( meadow, ${U(.24,.2,.11)}, smoothstep( 0.55, 0.8, dM.y + ( macroB - 0.5 ) * 0.4 ) * 0.5 );
			// sparse at the fringe: sand shows between the blades; thinner, paler patches inside
			meadow = mix( under, meadow, smoothstep( 0.3, 0.85, sp.z + clumps * 0.5 ) * 0.35 + 0.65 );
			meadow = mix( meadow, mix( meadow, under, 0.45 ), smoothstep( 0.58, 0.8, macroB + ( dM.w - 0.5 ) * 0.4 ) );
			under = mix( under, meadow, seagrassW );
			// rubble heads: coral rubble and rock turfed with algae, pink coralline crusts
			rubbleW = smoothstep( 0.3, 0.6, sp.w + ( dN.x - 0.5 ) * 0.4 + ( dM.w - 0.5 ) * 0.3 ) * underW;
			var rubble = mix( ${U(.2,.19,.15)}, ${U(.36,.33,.26)}, smoothstep( 0.3, 0.7, dN.x ) );
			rubble = mix( rubble, ${U(.2,.24,.1)}, smoothstep( 0.5, 0.7, dF.y ) * 0.6 );
			rubble = mix( rubble, ${U(.58,.38,.44)}, smoothstep( 0.62, 0.74, dM.x ) * 0.6 );
			under = mix( under, rubble, rubbleW );
			// reef flat: coral rubble and pink crusts toward the reef
			under = mix( under, mix( ${U(.56,.5,.44)}, ${U(.6,.43,.46)}, smoothstep( 0.45, 0.7, dM.x ) ), reefW * 0.7 * smoothstep( 0.4, 0.6, dN.x ) );
		}
		sand = mix( sand, under, underW );

		// ---- ground: tall-grass meadow (tone shared with the grass field), forest floor and, from
		// afar, the forest canopy; laterite scars
		let V = normalize( frame.cameraPos - p );
		let NdV = sat( dot( N0, V ) );
		let mt = terrainMeadowTone( macroA, macroB, slope, N0.z, dM.w * 0.65 + dN.w * 0.35, true );
		// clumps (1-3 m) and tussocks, blade-scale grain
		let clump = dM.w * 0.6 + dN.y * 0.4;
		// seen from afar the tussocks and their shadowed gaps are what makes tall grass read as
		// grass (not lawn): the clump contrast grows with distance as the blades fade out
		let clumpK = mix( 0.34, 0.95, smoothstep( 40.0, 140.0, camDist ) );
		var lawn = mt.tone * ( ( clump - 0.5 ) * clumpK + 1.0 ) * ( ( dF.y - 0.4 ) * 0.22 + 1.0 );
		lawn = lawn * mix( 1.0, smoothstep( 0.25, 0.55, dN.y * 0.5 + dM.y * 0.5 ) * 0.35 + 0.72, smoothstep( 50.0, 160.0, camDist ) );
		// grass combed along the wind: long streaks (anisotropic sample of the fbm channel)
		// (comb and gust only where the lawn shows: not under full forest, sand or water)
		let lawnShows = jungleW < 1.0 && landW > 0.0 && sandW < 1.0;
		var comb = 0.5;
		if ( lawnShows ) {
			let combUV = vec2f( dot( xz, frame.windDir ) / 7.5, dot( xz, vec2f( -frame.windDir.y, frame.windDir.x ) ) / 0.9 );
			comb = terDetail( combUV + vec2f( 0.31, 0.77 ) ).w;
			lawn = lawn * ( ( comb - 0.5 ) * 0.3 + 1.0 );
		}
		// seen from above the dark soil shows between the clumps; at grazing angles blade sides
		// cover everything (lighter, more saturated)
		let gapK = smoothstep( 0.3, 0.95, NdV ) * smoothstep( 0.62, 0.3, clump );
		lawn = mix( lawn, MEADOW_soil, gapK * 0.45 );
		lawn = mix( lawn, terrainSaturation( lawn * 1.12, 1.15 ), smoothstep( 0.45, 0.1, NdV ) * 0.6 );
		// travelling gusts flatten the grass: the paler blade backs show as waves (same gust
		// field as the grass blades)
		let windStrength = max( frame.windSpeed * 0.1, 0.03 );
		if ( lawnShows ) {
			let gust = terGustAt( xz, mat.gustOffset ) * sat( windStrength * 0.5 );
			lawn = mix( lawn, lawn * vec3f( 1.25, 1.22, 1.06 ) + 0.01, gust * 0.6 );
		}
		// bare trodden soil in places, sandy soil toward the beach
		lawn = mix( lawn, ${U(.4,.33,.23)}, smoothstep( 0.72, 0.84, dN.y + ( dM.y - 0.5 ) * 0.5 ) * 0.25 );
		lawn = mix( lawn, ${U(.6,.52,.38)}, sat( sp.x * 1.6 ) * smoothstep( 0.45, 0.62, dN.z + dM.y * 0.3 ) * 0.7 );
		// inside the geometric grass field (GrassField) the ground is only seen between the blades:
		// the shaded base of the sward, dark and brownish with dead leaves; it hands over to the
		// sward's own look (above) where the blades thin out
		let grassHere = smoothstep( 2.5, 4.5, h ) * ( 1.0 - smoothstep( 0.45, 0.85, jungleW ) ) * ( 1.0 - sat( sp.x * 1.6 ) );
		let fieldK = ( 1.0 - smoothstep( ${an[0].toFixed(1)}, ${an[1].toFixed(1)}, length( p.xz - frame.cameraPos.xz ) ) ) * grassHere;
		let swardBase = mix( mt.tone * 0.4, MEADOW_soil, 0.4 ) * ( ( dN.y - 0.45 ) * 0.6 + 1.0 ) * ( ( dF.y - 0.4 ) * 0.3 + 1.0 );
		lawn = mix( lawn, swardBase, fieldK * 0.85 );
		let litter = mix( ${U(.2,.15,.09)}, ${U(.34,.25,.13)}, dF.y );
		var jungle = mix( ${U(.1,.16,.05)}, litter, smoothstep( 0.52, 0.7, dN.y ) );
		jungle = mix( jungle, ${U(.12,.1,.06)}, gully * 0.3 );
		let far = smoothstep( 40.0, 160.0, camDist );
		var cover = mix( ${U(.08,.13,.04)}, ${U(.17,.24,.07)}, smoothstep( 0.3, 0.7, mcr ) );
		cover = mix( cover, ${U(.27,.29,.12)}, smoothstep( 0.66, 0.84, macroB + dM.w * 0.2 ) * 0.45 );
		jungle = mix( jungle, cover, far * 0.8 );
		jungle = jungle * ( ( mcr - 0.5 ) * 0.3 + 1.0 );
		// canopy: seen from a distance (or on slopes too steep for the trees) the forest reads as
		// a carpet of lumpy crowns with dark gaps
		let canopyW = jungleW * max( smoothstep( 0.2, 0.4, slope ), smoothstep( 90.0, 260.0, camDist ) ) * smoothstep( 25.0, 70.0, camDist ) * notRock * ( 1.0 - screeW * 0.7 );
		var canopyH = 0.0;
		if ( canopyW > 0.0 ) {
			let crowns = terDetail( ${Bt(`xz`,.9)} / 61.0 ).w;
			let crownsB = terDetail( ${Bt(`xz`,2.3)} / 13.0 + 0.37 ).w;
			canopyH = smoothstep( 0.32, 0.7, crowns * 0.45 + crownsB * 0.4 + dM.w * 0.15 );
			var canopy = mix( ${U(.05,.08,.025)}, mix( ${U(.14,.21,.06)}, ${U(.22,.27,.09)}, macroB ), canopyH );
			// steep faces: the canopy hangs in streaks down the fall line
			canopy = canopy * ( ( streak - 0.5 ) * 0.5 * smoothstep( 0.3, 0.5, slope ) + 1.0 );
			jungle = mix( jungle, canopy, canopyW );
		}
		var ground = mix( lawn, jungle, jungleW );
		// around the bare rock: dark humus, stones and moss, with the surrounding plants creeping
		// in (a soft, noisy band; no speckle)
		let creepIn = smoothstep( 0.4, 0.75, dM.w + ( dN.y - 0.45 ) * 0.5 + ( macroB - 0.5 ) * 0.3 );
		var scree = mix( ${U(.16,.13,.1)}, ${U(.27,.24,.2)}, smoothstep( 0.45, 0.75, dM.x + ( dN.x - 0.5 ) * 0.3 ) );
		scree = mix( scree, mix( ${U(.13,.18,.06)}, ${U(.22,.26,.09)}, dF.y ), smoothstep( 0.45, 0.7, dM.y + ( dN.y - 0.45 ) * 0.5 ) * 0.7 );
		ground = mix( ground, scree, screeW * ( 1.0 - creepIn * 0.7 ) );
		let laterite = mix( ${U(.42,.25,.16)}, ${U(.52,.36,.24)}, dM.w ) * ( ( dN.y - 0.4 ) * 0.3 + 1.0 );
		ground = mix( ground, laterite, lateriteW );

		// ---- worn dirt paths / trampled ground (darker, redder soil in the forest)
		var dirt = mix( ${U(.38,.31,.23)}, ${U(.5,.43,.32)}, dM.w ) * ( ( dN.y - 0.4 ) * 0.35 + 0.95 );
		dirt = mix( dirt, ${U(.3,.22,.15)}, jungleW * 0.7 );
		dirt = mix( dirt, ${U(.56,.53,.48)}, smoothstep( 0.72, 0.82, dN.z ) * 0.5 );
		// grass creeping onto the trail, a grassy strip between the two worn ruts
		let creep = smoothstep( 0.45, 0.7, dN.y + ( dF.y - 0.45 ) * 0.5 ) * smoothstep( 0.9, 0.5, sp.y );
		dirt = mix( dirt, lawn, creep * 0.8 );

		// ---- combine
		let meadowW = ( 1.0 - jungleW ) * ( 1.0 - pathW ) * notRock * ( 1.0 - sandW ) * landW * ( 1.0 - screeW );
		terMeadowW = meadowW;
		var albedo = mix( ground, dirt, pathW );
		albedo = mix( albedo, sand, max( sandW, underW * notRock ) );
		albedo = mix( albedo, rockAlbedo, rockW );

		// ---- eroded beach scarp (splat alpha on land): storm-cut face of the foredune. Layered
		// sandy soil (laminae of paler and darker sand, darker humus-stained patches), live roots
		// and pale dead-root tangles hanging out of the face, damp darker sand at the toe.
		let scarpW = sat( sp.w * 1.6 ) * landW * notRock;
		var scarpH = 0.0;
		if ( scarpW > 0.003 ) {

			// laminae: thin storm layers, warped and wedging out, with a set of cross-beds at a low angle
			let tanF = normalize( vec2f( -N0.z, N0.x ) + vec2f( 1e-4, 0.0 ) );
			let alongF = dot( xz, tanF );
			let hw = h + ( dM.w - 0.5 ) * 0.5 + ( dN.w - 0.5 ) * 0.12 + ( macroB - 0.5 ) * 0.35;
			let lam = sin( hw * ( 6.2832 / 0.11 ) + dN.x * 2.0 ) * 0.5 + 0.5;
			let cross = sin( ( hw + alongF * 0.09 ) * ( 6.2832 / 0.075 ) ) * 0.5 + 0.5;
			let lamB = smoothstep( 0.3, 0.7, sin( ( hw + dM.y * 0.4 ) * ( 6.2832 / 0.43 ) ) * 0.5 + 0.5 );
			let layerMix = mix( lam, cross, smoothstep( 0.4, 0.6, dM.x ) );
			var soil = mix( ${U(.5,.42,.31)}, ${U(.68,.6,.46)}, smoothstep( 0.3, 0.8, layerMix ) * 0.45 + lamB * 0.2 + ( grain - 0.45 ) * 0.5 + ( dM.w - 0.5 ) * 0.3 );
			// humus-stained, rootier soil in patches (the old dune surface caught in the cut)
			soil = mix( soil, ${U(.26,.2,.14)}, smoothstep( 0.55, 0.8, dM.y + ( macroB - 0.5 ) * 0.5 ) * 0.55 );
			// roots: horizontal coordinate along the face, stretched down the fall line
			let ru = terDetail( vec2f( dot( xz, tanF ) / 0.8, h / 0.5 ) + vec2f( 0.37, 0.11 ) );
			let rv = terDetail( vec2f( dot( xz, tanF ) / 1.7 + h * 0.6, h / 0.9 ) + vec2f( 0.71, 0.29 ) );
			let rootLive = smoothstep( 0.035, 0.0, abs( ru.x - 0.5 ) ) * smoothstep( 0.45, 0.62, ru.w );
			let rootDead = smoothstep( 0.03, 0.0, abs( rv.z - 0.52 ) ) * smoothstep( 0.5, 0.66, rv.y );
			soil = mix( soil, ${U(.17,.12,.08)}, rootLive * 0.85 );
			soil = mix( soil, ${U(.8,.75,.66)}, rootDead * 0.75 );
			// damp, darker sand toward the toe and in seepage streaks
			let seep = smoothstep( 0.6, 0.8, terDetail( vec2f( dot( xz, tanF ) / 2.3, h / 6.0 ) ).w ) * 0.35;
			soil = soil * ( 1.0 - seep - smoothstep( 0.5, 1.0, sp.w ) * 0.08 );
			// under the lip: the dark, rooty topsoil the grass grows in, overhanging the cut
			let lip = smoothstep( 0.86, 0.97, sp.w + ( dN.y - 0.45 ) * 0.1 );
			soil = mix( soil, ${U(.2,.15,.1)} * ( dN.x * 0.4 + 0.8 ), lip * 0.85 );
			// foot of the face: undercut by the swash of storm waves, in its own shadow
			soil *= 1.0 - ( 1.0 - smoothstep( 0.6, 0.78, sp.w ) ) * smoothstep( 0.35, 0.55, sp.w ) * 0.25;
			// slumped sand and fallen chunks at the toe: damp beach sand rather than soil
			soil = mix( ${U(.63,.56,.44)} * ( grain * 0.3 + 0.85 ), soil, smoothstep( 0.35, 0.75, sp.w ) );
			albedo = mix( albedo, soil, scarpW );
			scarpH = ( lip * 0.03 + layerMix * 0.012 + lamB * 0.018 + rootLive * 0.012 + rootDead * 0.009 + dN.x * 0.025 );

		}

		// ---- wetness (swash zone) from the shore system, else a static damp band
		let wetFoam = terWetFoam( xz, h );
		let wet = sat( wetFoam.x ) * ( 1.0 - jungleW * 0.8 ) * landW;
		// damp sand below the berm: darker in mottled, drying patches even when the swash has not
		// reached it lately
		let dampMottle = smoothstep( 0.3, 0.7, dM.w + ( dN.y - 0.45 ) * 0.6 + ( macroB - 0.5 ) * 0.4 );
		let damp = smoothstep( 1.7, 0.5, h + dM.w * 0.3 ) * sandW * mix( 0.22, 0.5, dampMottle );
		// sand dries in mottled patches; backwash leaves faint rills down the slope
		let mottle = smoothstep( 0.25, 0.75, dM.w + ( dN.y - 0.45 ) * 0.5 );
		let dryEdge = smoothstep( 0.0, 0.6, wet ) * smoothstep( 1.0, 0.6, wet );
		let wetK = max( wet, damp ) * ( 1.0 - dryEdge * mottle * 0.6 ) * notRock;
		let slopeDir = normalize( N0.xz + vec2f( 1e-4, 0.0 ) );
		let rillK = smoothstep( 0.2, 0.9, wet ) * smoothstep( 0.05, 0.6, h ) * sandW;
		var rill = 0.5;
		if ( rillK > 0.0 ) { rill = terDetail( vec2f( dot( xz, slopeDir ) / 3.2, dot( xz, vec2f( -slopeDir.y, slopeDir.x ) ) / 0.3 ) ).w; }
		let wetAlbedo = terrainSaturation( albedo * mat.wetDarken, 1.15 ) * vec3f( 0.97, 0.98, 1.0 ) * ( ( rill - 0.5 ) * 0.25 * rillK + 1.0 );
		albedo = mix( albedo, wetAlbedo, wetK );
		// swash marks: thin wavy lines of grit left at the limits of earlier uprushes
		let sl = ( h + dM.w * 0.18 + dN.w * 0.05 ) / 0.13;
		let slD = abs( fract( sl ) - 0.5 );
		let slW = fwidth( sl ) + 1e-4;
		let swashLine = smoothstep( slW * 1.5 + 0.04, 0.0, slD ) * smoothstep( 0.2, 0.4, h ) * smoothstep( 1.6, 1.2, h )
			* smoothstep( 0.45, 0.65, dM.y + ( macroB - 0.5 ) * 0.4 ) * sandW * ( 1.0 - smoothstep( 0.8, 2.0, slW * 10.0 ) );
		albedo = mix( albedo * ( 1.0 - swashLine * 0.3 ), ${U(.9,.88,.84)}, swashLine * smoothstep( 0.6, 0.75, dF.z ) * 0.5 );
		// foam residue: lacy patterns stranded on the sand
		var residue = sat( wetFoam.y ) * landW * notRock;
		if ( residue > 0.0 ) { residue *= smoothstep( 0.42, 0.18, terDetail( ${Bt(`xz`,.4)} / 0.9 ).x ) * 0.7 + 0.3; }
		albedo = mix( albedo, ${U(.88,.9,.9)}, residue );

		// ---- roughness
		var rough = mix( 0.88, 0.93, sandW );
		rough = mix( rough, 0.9, pathW );
		rough = mix( rough, rockRough, rockW );
		// wet sand has a film of water: glossy while fresh, satin as it drains
		rough = mix( rough, mix( 0.42, 0.16, wet ), wetK );
		rough = mix( rough, 0.7, residue );
		rough = mix( rough, 0.75, underW );
		rough = mix( rough, 0.94, scarpW );
		outRough = rough;

		// ---- micro relief for the normal
		let windR = rip1 * 0.005 * windK;
		let waveR = rip3 * 0.012 * fade3 * smoothstep( -0.3, -0.9, h ) * ( 1.0 - seagrassW );
		let megaR = rip2 * 0.035 * fade2 * fieldW * ( 1.0 - seagrassW );
		let sandH = ( grain * 0.004 + grainF * 0.003 + pebW * 0.004 + windR + waveR + megaR ) * ( 1.0 - wet * 0.6 )
			+ rill * 0.006 * rillK;
		// seagrass canopy stands proud of the sand with a ragged scarp; rubble is knobbly
		let seabedH = seagrassW * ( blades * 0.05 + 0.08 ) + rubbleW * ( dN.x * 0.07 + dF.x * 0.015 );
		let groundH = dN.y * mix( 0.05, 0.035, jungleW ) + dF.y * 0.012 + dM.y * 0.045 + canopyH * canopyW * 2.5
			+ clump * 0.12 * ( 1.0 - jungleW ) + comb * 0.03 * ( 1.0 - jungleW );
		let screeH = dN.z * 0.04 + dM.x * 0.06;
		let dirtH = dN.z * 0.012 + dN.y * 0.01;
		var hd = mix( mix( groundH, screeH, screeW ), dirtH, pathW );
		hd = mix( hd, sandH + seabedH, max( sandW, underW * notRock ) );
		hd = mix( hd, rockHd, rockW );
		hd = mix( hd, scarpH, scarpW );
		hdOut = hd;

		// ---- ambient occlusion: baked horizon + cavity, plus litter / crevices / seagrass canopy
		let aoDetail = mix( 1.0, dN.y * 0.5 + 0.7, jungleW * ( 1.0 - sandW ) * notRock * landW )
			* mix( 1.0, smoothstep( 0.2, 0.7, clump ) * 0.35 + 0.65, meadowW );
		outAO = nr.w * aoDetail * ( 1.0 - seagrassW * 0.3 ) * ( 1.0 - rubbleW * smoothstep( 0.55, 0.2, dN.x ) * 0.35 )
			* mix( 1.0, smoothstep( 0.15, 0.6, canopyH ) * 0.6 + 0.4, canopyW );

		albedoOut = albedo;

	}

	outN = terrainPerturbNormal( p, N0, hdOut, 1.0 );

	s.albedo = albedoOut;
	s.roughness = outRough;
	s.normal = outN;
	s.ao = sat( outAO );
`,ln=class{constructor(e){this.keys=new Float64Array(e),this.vals=new Int32Array(e),this.size=0}push(e,t){let n=this.size++,r=this.keys,i=this.vals;for(;n>0;){let t=n-1>>1;if(r[t]<=e)break;r[n]=r[t],i[n]=i[t],n=t}r[n]=e,i[n]=t}pop(){let e=this.keys,t=this.vals,n=t[0],r=e[--this.size],i=t[this.size],a=0,o=this.size;for(;;){let n=2*a+1;if(n>=o||(n+1<o&&e[n+1]<e[n]&&n++,e[n]>=r))break;e[a]=e[n],t[a]=t[n],a=n}return e[a]=r,t[a]=i,n}};function un(e,{res:t=512,swellDir:n=[0,-1],seaLevel:r=0,maxDepth:i=25,minDepth:a=.25}={}){let o=e.size,s=e.origin,c=o/t,l=t*t,u=new Float32Array(l),d=new Float32Array(l);for(let n=0;n<t;n++){let o=s+(n+.5)*c;for(let l=0;l<t;l++){let f=s+(l+.5)*c,p=r-e.heightAt(f,o);u[n*t+l]=p,d[n*t+l]=p>0?Math.sqrt(fe*Math.min(Math.max(p,a),i)):0}}let f=new Float32Array(l).fill(1/0),p=new Uint8Array(l),m=new ln(l*4),[h,g]=n,_=Math.sqrt(fe*i);for(let e=0;e<t;e++)for(let n=0;n<t;n++){if(n!==0&&e!==0&&n!==t-1&&e!==t-1)continue;let r=e*t+n;if(d[r]<=0)continue;let i=s+(n+.5)*c,a=s+(e+.5)*c;f[r]=(i*h+a*g)/_+o,p[r]=1,m.push(f[r],r)}let v=(e,n)=>{let r=n*t+e,i=d[r];if(i<=0)return 1/0;let a=c/i,o=Math.min(e>0&&p[r-1]===2?f[r-1]:1/0,e<t-1&&p[r+1]===2?f[r+1]:1/0),s=Math.min(n>0&&p[r-t]===2?f[r-t]:1/0,n<t-1&&p[r+t]===2?f[r+t]:1/0),l=Math.min(o,s),u=Math.max(o,s);return!isFinite(u)||u-l>=a?l+a:.5*(l+u+Math.sqrt(2*a*a-(l-u)*(l-u)))};for(;m.size>0;){let e=m.pop();if(p[e]===2)continue;p[e]=2;let n=e%t,r=e/t|0,i=[[n-1,r],[n+1,r],[n,r-1],[n,r+1]];for(let[e,n]of i){if(e<0||n<0||e>=t||n>=t)continue;let r=n*t+e;if(p[r]===2||d[r]<=0)continue;let i=v(e,n);i<f[r]&&(f[r]=i,p[r]=1,m.push(i,r))}}let y=(e,n,r)=>{let i=new Float32Array(l);for(let a=0;a<n;a++){i.set(e);let n=!1;for(let a=0;a<t;a++)for(let o=0;o<t;o++){let s=a*t+o;if(isFinite(i[s]))continue;let c=0,l=0;o>0&&isFinite(i[s-1])&&(c+=i[s-1],l++),o<t-1&&isFinite(i[s+1])&&(c+=i[s+1],l++),a>0&&isFinite(i[s-t])&&(c+=i[s-t],l++),a<t-1&&isFinite(i[s+t])&&(c+=i[s+t],l++),l>0&&(e[s]=c/l+r,n=!0)}if(!n)break}},b=new Float32Array(f);y(b,40,0);let x=new Float32Array(f);y(x,24,c/1.5);let S=x;for(let e=0;e<3;e++){let e=new Float32Array(l);for(let n=0;n<t;n++)for(let r=0;r<t;r++){let i=n*t+r;if(!isFinite(S[i])){e[i]=S[i];continue}let a=S[i]*4,o=4;for(let[e,i]of[[-1,0],[1,0],[0,-1],[0,1]]){let s=r+e,c=n+i;if(s<0||c<0||s>=t||c>=t)continue;let l=S[c*t+s];isFinite(l)&&(a+=l,o++)}e[i]=a/o}S=e}let C=new Float32Array(l*4),w=Math.hypot(h,g);for(let e=0;e<t;e++)for(let n=0;n<t;n++){let r=e*t+n,i=S[r],a=(e,t)=>isFinite(e)&&isFinite(t)?e-t:0,o=n>0?S[r-1]:i,s=n<t-1?S[r+1]:i,c=e>0?S[r-t]:i,l=e<t-1?S[r+t]:i,u=a(s,o),d=a(l,c);u===0&&isFinite(s)&&isFinite(i)&&(u=s-i),d===0&&isFinite(l)&&isFinite(i)&&(d=l-i);let f=Math.hypot(u,d)||1,p=u/f,m=d/f,_=(p*h+m*g)/w,v=Math.min(1,Math.max(.02,_*1.4+.1));C[r*4]=isFinite(i)?i:1e5,C[r*4+1]=p*v,C[r*4+2]=m*v,C[r*4+3]=isFinite(b[r])?b[r]:isFinite(i)?i:1e5}return{data:C,res:t,cellSize:c,origin:s,size:o,depth:u}}var dn=class{constructor(){this.boxes=[],this.cylinders=[],this._v=new B}addBox(e,t,n=0,{walkable:r=!1,solid:i=!0,tag:a=``}={}){let o={center:e.clone(),half:t.clone(),rotY:n,cos:Math.cos(n),sin:Math.sin(n),walkable:r,solid:i,tag:a,top:e.y+t.y,bottom:e.y-t.y,radius:Math.hypot(t.x,t.z)};return this.boxes.push(o),o}addCylinder(e,t,n,r,i,{tag:a=``}={}){let o={x:e,z:t,radius:n,yMin:r,yMax:i,tag:a};return this.cylinders.push(o),o}_toLocal(e,t,n){let r=t-e.center.x,i=n-e.center.z;return[r*e.cos-i*e.sin,r*e.sin+i*e.cos]}_toWorldDir(e,t,n){return[t*e.cos+n*e.sin,-t*e.sin+n*e.cos]}groundHeightAt(e,t,n,r=0){let i=-1/0;for(let a of this.boxes){if(!a.walkable||a.top>n||Math.abs(e-a.center.x)>a.radius+r+.01||Math.abs(t-a.center.z)>a.radius+r+.01)continue;let[o,s]=this._toLocal(a,e,t);Math.abs(o)<=a.half.x+r&&Math.abs(s)<=a.half.z+r&&(i=Math.max(i,a.top))}return i}resolveCapsule(e,t,n,r=.35){let i=!1;for(let a of this.boxes){if(!a.solid||e.y+n<a.bottom||e.y+r>a.top||Math.abs(e.x-a.center.x)>a.radius+t||Math.abs(e.z-a.center.z)>a.radius+t)continue;let[o,s]=this._toLocal(a,e.x,e.z),c=Math.max(-a.half.x,Math.min(a.half.x,o)),l=Math.max(-a.half.z,Math.min(a.half.z,s)),u=o-c,d=s-l,f=u*u+d*d;if(f>=t*t)continue;let p,m,h;if(f>1e-8){let e=Math.sqrt(f);p=u/e,m=d/e,h=t-e}else{let e=a.half.x-Math.abs(o),n=a.half.z-Math.abs(s);e<n?(p=Math.sign(o)||1,m=0,h=e+t):(p=0,m=Math.sign(s)||1,h=n+t)}let[g,_]=this._toWorldDir(a,p,m);e.x+=g*h,e.z+=_*h,i=!0}for(let a of this.cylinders){if(e.y+n<a.yMin||e.y+r>a.yMax)continue;let o=e.x-a.x,s=e.z-a.z,c=a.radius+t,l=o*o+s*s;if(l>=c*c)continue;let u=Math.sqrt(l)||1e-4;e.x=a.x+o/u*c,e.z=a.z+s/u*c,i=!0}return i}raycast(e,t,n){let r=n;for(let n of this.boxes){if(!n.solid)continue;let i=e.x-n.center.x,a=e.z-n.center.z,o=e.y-n.center.y,s=i*n.cos-a*n.sin,c=i*n.sin+a*n.cos,l=t.x*n.cos-t.z*n.sin,u=t.x*n.sin+t.z*n.cos,d=0,f=r,p=(e,t,n)=>{if(Math.abs(t)<1e-8)return Math.abs(e)<=n;let r=(-n-e)/t,i=(n-e)/t;if(r>i){let e=r;r=i,i=e}return d=Math.max(d,r),f=Math.min(f,i),d<=f};p(s,l,n.half.x)&&p(o,t.y,n.half.y)&&p(c,u,n.half.z)&&(r=Math.min(r,d))}return r}},fn=new Ie,pn=new pe,mn=new ze,hn=new Ae(0,0,0,`YXZ`),gn=new B,_n=new B(1,1,1),vn=new B,yn=new B,bn=new B,xn=new B,Sn=new B(1,0,0),Cn=new B(0,1,0),wn=1e3,Tn=2e3,En={wood:1,hard:1,stone:2,thatch:1,roofMetal:.84,roofMetalSwap:1.68},Dn=(e,t)=>t>0?Math.max(1,Math.round(e/t))*t/e:1,On=class{constructor(e,t,n,r){this.p=e instanceof Float32Array?e:new Float32Array(e),this.n=t instanceof Float32Array?t:new Float32Array(t),this.uv=n instanceof Float32Array?n:new Float32Array(n),this.idx=r}get vertexCount(){return this.p.length/3}},kn=new Map;function An(e,t){let n=kn.get(e);return n===void 0&&(n=t(),kn.set(e,n)),n}function jn(e,t,n,r=-1,i=0){return An(`b${e.toFixed(4)},${t.toFixed(4)},${n.toFixed(4)},${r},${i}`,()=>{let a=[e,t,n],o=r;o<0&&(o=e>=t&&e>=n?0:t>=n?1:2);let s=[],c=[],l=[],u=[],d=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let e=0;e<3;e++)for(let t=0;t<2;t++){let n=t===0?1:-1;if(i&1<<e*2+t)continue;let r=(e+1)%3,f=(e+2)%3,p=r,m=f;o===f&&(p=f,m=r);let h=s.length/3,g=e===o?wn:0;for(let[t,i]of d){let o=[0,0,0];o[e]=n*a[e]/2,o[r]=t*a[r]/2,o[f]=i*a[f]/2,s.push(o[0],o[1],o[2]);let u=[0,0,0];u[e]=n,c.push(u[0],u[1],u[2]),l.push(o[p]+a[p]/2+g,o[m]+a[m]/2)}n>0?u.push(h,h+1,h+2,h,h+2,h+3):u.push(h,h+2,h+1,h,h+3,h+2)}return new On(s,c,l,u)})}function Mn(e,t,n){let r=[],i=[],a=[],o=[];for(let o=0;o<=t;o++)for(let t=0;t<=e;t++){let e=n(t,o);r.push(e.p[0],e.p[1],e.p[2]),i.push(e.n[0],e.n[1],e.n[2]),a.push(e.uv[0],e.uv[1])}let s=e+1;for(let n=0;n<t;n++)for(let t=0;t<e;t++){let e=n*s+t,a=e+1,c=e+s,l=c+1;vn.fromArray(r,e*3),yn.fromArray(r,a*3),bn.fromArray(r,l*3),xn.fromArray(r,c*3);let u=yn.clone().sub(vn),d=bn.clone().sub(vn),f=xn.clone().sub(vn),p=u.clone().cross(d).add(d.clone().cross(f)),m=i[e*3]+i[a*3]+i[c*3]+i[l*3],h=i[e*3+1]+i[a*3+1]+i[c*3+1]+i[l*3+1],g=i[e*3+2]+i[a*3+2]+i[c*3+2]+i[l*3+2];p.x*m+p.y*h+p.z*g>=0?o.push(e,a,l,e,l,c):o.push(e,l,a,e,c,l)}return new On(r,i,a,o)}function Nn(e,t,n,r=8,i=!0,a=!1,o=!1,s=0){return An(`c${e.toFixed(4)},${t.toFixed(4)},${n.toFixed(4)},${r},${i},${a},${o},${s}`,()=>{let c=[],l=[],u=[],d=[],f=(t-e)/n,p=Math.hypot(1,f),m=(e+t)/2,h=Dn(Math.PI*2*m,s);for(let i=0;i<=r;i++){let a=i/r*Math.PI*2,s=Math.cos(a),d=Math.sin(a);for(let r=0;r<2;r++){let i=r?e:t,g=r?n:0;c.push(s*i,g,d*i),l.push(s/p,f/p,d/p);let _=g,v=a*m*h;o?u.push(v,_):u.push(_,v)}}for(let e=0;e<r;e++){let t=e*2,n=t+1,r=t+2,i=t+3;d.push(t,n,r,n,i,r)}let g=(e,t,n)=>{if(t<=0)return;let i=c.length/3;c.push(0,e,0),l.push(0,n?1:-1,0),u.push(Tn,0);for(let i=0;i<=r;i++){let a=i/r*Math.PI*2;c.push(Math.cos(a)*t,e,Math.sin(a)*t),l.push(0,n?1:-1,0),u.push(Math.cos(a)*t+Tn,Math.sin(a)*t)}for(let e=0;e<r;e++)n?d.push(i,i+2+e,i+1+e):d.push(i,i+1+e,i+2+e)};return i&&g(n,e,!0),a&&g(0,t,!1),new On(c,l,u,d)})}function Pn(e,t=12,n=null,r=0){return An(`l`+e.map(e=>e[0].toFixed(3)+`:`+e[1].toFixed(3)).join(`,`)+`|`+t+`|`+n+`|`+r,()=>{let i=e.length,a=n??Math.max(...e.map(e=>e[0])),o=a*Dn(Math.PI*2*a,r),s=[],c=t=>{let n=e[t+1][0]-e[t][0],r=e[t+1][1]-e[t][1],i=Math.hypot(n,r)||1;return[r/i,-n/i]},l=(t,n)=>t>=0&&n<i&&e[t][0]===e[n][0]&&e[t][1]===e[n][1];for(let e=0;e<i;e++){let t=0,n=0;if(l(e,e+1)){if(e>0){let r=c(e-1);t=r[0],n=r[1]}}else if(l(e-1,e)){if(e<i-1){let r=c(e);t=r[0],n=r[1]}}else{if(e<i-1){let r=c(e);t+=r[0],n+=r[1]}if(e>0){let r=c(e-1);t+=r[0],n+=r[1]}}let r=Math.hypot(t,n)||1;s.push([t/r,n/r])}let u=[0];for(let t=1;t<i;t++)u.push(u[t-1]+Math.hypot(e[t][0]-e[t-1][0],e[t][1]-e[t-1][1]));return Mn(i-1,t,(n,r)=>{let i=r/t*Math.PI*2,a=Math.cos(i),c=Math.sin(i),[l,d]=e[n],[f,p]=s[n];return{p:[a*l,d,c*l],n:[a*f,p,c*f],uv:[u[n],i*o]}})})}function Fn(e,t,n=6,r=16,i=Math.PI*2){return An(`t${e.toFixed(4)},${t.toFixed(4)},${n},${r},${i.toFixed(3)}`,()=>Mn(r,n,(a,o)=>{let s=a/r*i,c=o/n*Math.PI*2,l=Math.cos(s),u=Math.sin(s),d=Math.cos(c),f=Math.sin(c);return{p:[(e+t*d)*l,t*f,(e+t*d)*u],n:[d*l,f,d*u],uv:[s*e,c*t]}}))}function In(e,t,n=5){let r=e.length,i=[],a=[],o=[];for(let t=0;t<r;t++){let n=e[Math.max(0,t-1)],a=e[Math.min(r-1,t+1)];i.push(a.clone().sub(n).normalize())}let s=Math.abs(i[0].y)<.9?new B(0,1,0):new B(1,0,0);s=s.sub(i[0].clone().multiplyScalar(s.dot(i[0]))).normalize(),a.push(s),o.push(i[0].clone().cross(s));for(let e=1;e<r;e++){let t=a[e-1],n=t.clone().sub(i[e].clone().multiplyScalar(t.dot(i[e])));n.lengthSq()<1e-8&&n.copy(t),n.normalize(),a.push(n),o.push(i[e].clone().cross(n))}let c=[0];for(let t=1;t<r;t++)c.push(c[t-1]+e[t].distanceTo(e[t-1]));return Mn(n,r-1,(r,i)=>{let s=r/n*Math.PI*2,l=Math.cos(s),u=Math.sin(s),d=a[i].x*l+o[i].x*u,f=a[i].y*l+o[i].y*u,p=a[i].z*l+o[i].z*u,m=e[i];return{p:[m.x+d*t,m.y+f*t,m.z+p*t],n:[d,f,p],uv:[c[i],s*t]}})}function Ln(e,t){return An(`q${e.toFixed(3)},${t.toFixed(3)}`,()=>new On([-e/2,-t/2,0,e/2,-t/2,0,e/2,t/2,0,-e/2,t/2,0],[0,0,1,0,0,1,0,0,1,0,0,1],[0,0,1,0,1,1,0,1],[0,1,2,0,2,3]))}function Rn(e,t,n=null,r=null){let i=e.length,a=new B;for(let t=0;t<i;t++){let n=e[t],r=e[(t+1)%i];a.x+=(n.y-r.y)*(n.z+r.z),a.y+=(n.z-r.z)*(n.x+r.x),a.z+=(n.x-r.x)*(n.y+r.y)}a.normalize(),r&&a.dot(r)<0&&(e=e.slice().reverse(),a.negate());let o=n?n.clone():e[1].clone().sub(e[0]);o.sub(a.clone().multiplyScalar(o.dot(a))).normalize();let s=a.clone().cross(o),c=a.clone().multiplyScalar(-t),l=[],u=[],d=[],f=[],p=1/0,m=1/0;for(let t of e)p=Math.min(p,t.dot(o)),m=Math.min(m,t.dot(s));let h=o.clone().multiplyScalar(p).add(s.clone().multiplyScalar(m)),g=0;for(let t of e)l.push(t.x,t.y,t.z),u.push(a.x,a.y,a.z),gn.copy(t).sub(h),d.push(gn.dot(o),gn.dot(s));for(let e=1;e<i-1;e++)f.push(g,g+e,g+e+1);if(t>0){g=l.length/3;for(let t of e)l.push(t.x+c.x,t.y+c.y,t.z+c.z),u.push(-a.x,-a.y,-a.z),gn.copy(t).sub(h),d.push(gn.dot(o),gn.dot(s));for(let e=1;e<i-1;e++)f.push(g,g+e+1,g+e)}if(t>0)for(let n=0;n<i;n++){let r=e[n],o=e[(n+1)%i],s=o.clone().sub(r),p=s.length(),m=s.clone().cross(a).normalize();g=l.length/3,l.push(r.x,r.y,r.z,o.x,o.y,o.z,o.x+c.x,o.y+c.y,o.z+c.z,r.x+c.x,r.y+c.y,r.z+c.z);for(let e=0;e<4;e++)u.push(m.x,m.y,m.z);d.push(0,0,0,p,t,p,t,0),f.push(g,g+2,g+1,g,g+3,g+2)}let _=new On(l,u,d,f);return zn(_),_}function zn(e){let{p:t,n,idx:r}=e;for(let e=0;e<r.length;e+=3){let i=r[e],a=r[e+1],o=r[e+2];vn.fromArray(t,i*3),yn.fromArray(t,a*3),bn.fromArray(t,o*3),yn.sub(vn),bn.sub(vn),yn.cross(bn);let s=n[i*3]+n[a*3]+n[o*3],c=n[i*3+1]+n[a*3+1]+n[o*3+1],l=n[i*3+2]+n[a*3+2]+n[o*3+2];yn.x*s+yn.y*c+yn.z*l<0&&(r[e+1]=o,r[e+2]=a)}return e}var Bn=class{constructor(){this.pos=[],this.nrm=[],this.uv=[],this.tint=[],this.data=[],this.idx=[],this.vcount=0}get triangles(){return this.idx.length/3}add(e,t,n,r){pn.getNormalMatrix(t);let i=t.elements,a=pn.elements,o=e.p,s=e.n,c=e.uv,l=this.vcount,u=typeof n==`function`,d=typeof r==`function`,f=o.length/3;for(let e=0;e<f;e++){let t=o[e*3],l=o[e*3+1],f=o[e*3+2];this.pos.push(i[0]*t+i[4]*l+i[8]*f+i[12],i[1]*t+i[5]*l+i[9]*f+i[13],i[2]*t+i[6]*l+i[10]*f+i[14]);let p=s[e*3],m=s[e*3+1],h=s[e*3+2],g=a[0]*p+a[3]*m+a[6]*h,_=a[1]*p+a[4]*m+a[7]*h,v=a[2]*p+a[5]*m+a[8]*h,y=Math.hypot(g,_,v)||1;this.nrm.push(g/y,_/y,v/y),this.uv.push(c[e*2],c[e*2+1]);let b=u?n(t,l,f,e):n;this.tint.push(b[0],b[1],b[2]);let x=d?r(t,l,f,e):r;this.data.push(x[0],x[1],x[2],x[3])}let p=t.determinant()<0,m=e.idx;for(let e=0;e<m.length;e+=3)p?this.idx.push(l+m[e],l+m[e+2],l+m[e+1]):this.idx.push(l+m[e],l+m[e+1],l+m[e+2]);this.vcount+=f}addBatch(e,t,n=null,r=0){pn.getNormalMatrix(t);let i=t.elements,a=pn.elements,o=this.vcount,s=e.pos,c=e.nrm,l=e.vcount;for(let t=0;t<l;t++){let o=s[t*3],l=s[t*3+1],u=s[t*3+2];this.pos.push(i[0]*o+i[4]*l+i[8]*u+i[12],i[1]*o+i[5]*l+i[9]*u+i[13],i[2]*o+i[6]*l+i[10]*u+i[14]);let d=c[t*3],f=c[t*3+1],p=c[t*3+2],m=a[0]*d+a[3]*f+a[6]*p,h=a[1]*d+a[4]*f+a[7]*p,g=a[2]*d+a[5]*f+a[8]*p,_=Math.hypot(m,h,g)||1;this.nrm.push(m/_,h/_,g/_),this.uv.push(e.uv[t*2],e.uv[t*2+1]);let v=e.tint;n?this.tint.push(v[t*3]*n[0],v[t*3+1]*n[1],v[t*3+2]*n[2]):this.tint.push(v[t*3],v[t*3+1],v[t*3+2]);let y=e.data;this.data.push(y[t*4]+r,y[t*4+1],y[t*4+2],y[t*4+3])}let u=t.determinant()<0,d=e.idx;for(let e=0;e<d.length;e+=3)u?this.idx.push(o+d[e],o+d[e+2],o+d[e+1]):this.idx.push(o+d[e],o+d[e+1],o+d[e+2]);this.vcount+=l}append(e,t=null){let n=this.vcount;for(let t=0;t<e.pos.length;t++)this.pos.push(e.pos[t]);for(let t=0;t<e.nrm.length;t++)this.nrm.push(e.nrm[t]);for(let t=0;t<e.uv.length;t++)this.uv.push(e.uv[t]);for(let t=0;t<e.tint.length;t++)this.tint.push(e.tint[t]);for(let n=0;n<e.vcount;n++){let r=[e.data[n*4],e.data[n*4+1],e.data[n*4+2],e.data[n*4+3]],i=t?t(r):r;this.data.push(i[0],i[1],i[2],i[3])}for(let t=0;t<e.idx.length;t++)this.idx.push(n+e.idx[t]);this.vcount+=e.vcount}build(){let e=new w;e.setAttribute(`position`,new a(this.pos,3)),e.setAttribute(`normal`,new a(this.nrm,3)),e.setAttribute(`uv`,new a(this.uv,2)),e.setAttribute(`tint`,new a(this.tint,3)),e.setAttribute(`vdata`,new a(this.data,4));let t=this.vcount>65535?S:m;return e.setIndex(new t(this.idx,1)),e.computeBoundingBox(),e.computeBoundingSphere(),e}},Vn=(e,t)=>{let n=Array.isArray(e)?e:[0,0,0,0];return[n[0],t,n[2],n[3]]},Hn=e=>e==null?[1,1,1]:Array.isArray(e)||typeof e==`function`?e:[e.r,e.g,e.b];function Un(e=0,t=0,n=0,r=0,i=0,a=0,o=new Ie){return hn.set(i,r,a,`YXZ`),mn.setFromEuler(hn),gn.set(e,t,n),o.compose(gn,mn,_n)}function Wn(e,t,n,r){return hn.set(r.rx||0,r.ry||0,r.rz||0,`YXZ`),mn.setFromEuler(hn),gn.set(e,t,n),xn.set(r.sx??1,r.sy??1,r.sz??1),new Ie().compose(gn,mn,xn)}var Gn=class{constructor(){this.batches={},this.frame=new Ie,this.stack=[]}batch(e){return this.batches[e]||(this.batches[e]=new Bn)}push(e){return this.stack.push(this.frame),this.frame=this.frame.clone().multiply(e),this}pushAt(e,t,n,r=0,i=0,a=0){return this.push(Un(e,t,n,r,i,a))}pop(){return this.frame=this.stack.pop(),this}toWorld(e,t,n,r=new B){return r.set(e,t,n).applyMatrix4(this.frame)}add(e,t,n,r,i){fn.multiplyMatrices(this.frame,n),this.batch(e).add(t,fn,Hn(r),i||[0,0,0,0])}box(e,t,n,r,i,a,o,s={}){let c=jn(i,a,o,s.grain??-1,s.skip??0);this.add(e,c,Wn(t,n,r,s),s.tint,s.data)}cyl(e,t,n,r,i,a,o,s={}){let c=s.swapUV??!1,l=En[e===`roofMetal`&&c?`roofMetalSwap`:e]??0,u=Nn(i,a,o,s.segs??8,s.capTop??!0,s.capBot??!1,c,l);this.add(e,u,Wn(t,n,r,s),s.tint,s.data)}lathe(e,t,n,r,i,a={}){let o=Pn(i,a.segs??12,a.rRef??null,En[e]??0);this.add(e,o,Wn(t,n,r,a),a.tint,a.data)}torus(e,t,n,r,i,a,o={}){let s=Fn(i,a,o.radial??6,o.tubular??16,o.arc??Math.PI*2);this.add(e,s,Wn(t,n,r,o),o.tint,e===`rope`?Vn(o.data,a):o.data)}part(e,t,n,r,i,a={}){this.add(e,t,Wn(n,r,i,a),a.tint,a.data)}beam(e,t,n,r,i,a={}){vn.set(n[0]-t[0],n[1]-t[1],n[2]-t[2]);let o=vn.length();if(o<1e-5)return;vn.divideScalar(o);let s=Math.abs(vn.y)>.98?Sn:Cn;if(bn.crossVectors(vn,s).normalize(),yn.crossVectors(bn,vn).normalize(),a.roll){let e=Math.cos(a.roll),t=Math.sin(a.roll),n=yn.clone(),r=bn.clone();yn.copy(n).multiplyScalar(e).addScaledVector(r,t),bn.copy(r).multiplyScalar(e).addScaledVector(n,-t)}let c=new Ie().makeBasis(vn,yn,bn);c.setPosition((t[0]+n[0])/2,(t[1]+n[1])/2,(t[2]+n[2])/2);let l=jn(o+(a.extend||0),i,r,0,a.skip??0);this.add(e,l,c,a.tint,a.data)}rod(e,t,n,r,i=r,a={}){vn.set(n[0]-t[0],n[1]-t[1],n[2]-t[2]);let o=vn.length();if(o<1e-5)return;vn.divideScalar(o),mn.setFromUnitVectors(Cn,vn);let s=new Ie().compose(gn.set(t[0],t[1],t[2]),mn,_n),c=Nn(i,r,o,a.segs??6,a.capTop??!0,a.capBot??!1,!1,En[e]??0);this.add(e,c,s,a.tint,a.data)}tube(e,t,n,r={}){let i=In(t,n,r.radial??5);this.add(e,i,new Ie,r.tint,e===`rope`?Vn(r.data,n):r.data)}slab(e,t,n,r={}){let i=Rn(t,n,r.uDir||null,r.up||null);this.add(e,i,new Ie,r.tint,r.data)}get triangles(){let e=0;for(let t in this.batches)e+=this.batches[t].triangles;return e}};function Kn(e,t,n,r=8){let i=[];for(let a=0;a<=r;a++){let o=a/r;i.push(new B(e[0]+(t[0]-e[0])*o,e[1]+(t[1]-e[1])*o-n*4*o*(1-o),e[2]+(t[2]-e[2])*o))}return i}var qn=Math.PI*2,Jn=new We({name:`villageBakeNoise`,code:`
const VLG_TAU: f32 = ${qn};

fn vlgHashU( x: f32, y: f32, s: f32 ) -> u32 {
	return ( u32( x ) * 1597334677u ) ^ ( u32( y ) * 3812015801u ) ^ ( u32( s ) * 2654435761u + 1013904223u );
}

// three.js TSL hash() (pcg), [0, 1)
fn vlgPcg( seed: u32 ) -> f32 {
	let state = seed * 747796405u + 2891336453u;
	let word = ( ( state >> ( ( state >> 28u ) + 4u ) ) ^ state ) * 277803737u;
	return f32( ( word >> 22u ) ^ word ) * ( 1.0 / 4294967296.0 );
}

// three independent 10-bit randoms from one hash
fn vlgHash3( x: f32, y: f32, s: f32 ) -> vec3f {
	let h = u32( vlgPcg( vlgHashU( x, y, s ) ) * 1073741823.0 );
	return vec3f( f32( h & 1023u ), f32( ( h >> 10u ) & 1023u ), f32( ( h >> 20u ) & 1023u ) ) / 1023.0;
}

fn vlgWrapP( i: vec2f, per: vec2f ) -> vec2f { return i - per * floor( i / per ); }

fn vlgGrad( gx: f32, gy: f32, s: f32, f: vec2f, ox: f32, oy: f32 ) -> f32 {
	let h = vlgHash3( gx, gy, s ).xy - 0.5;
	return h.x * ( f.x - ox ) + h.y * ( f.y - oy );
}

// periodic 2D gradient noise, roughly in [-1, 1]
fn vlgPNoise( p: vec2f, per: vec2f, s: f32 ) -> f32 {
	let i = floor( p );
	let f = fract( p );
	let u = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 );
	let i0 = vlgWrapP( i, per );
	let i1 = vlgWrapP( i + 1.0, per );
	let n00 = vlgGrad( i0.x, i0.y, s, f, 0.0, 0.0 );
	let n10 = vlgGrad( i1.x, i0.y, s, f, 1.0, 0.0 );
	let n01 = vlgGrad( i0.x, i1.y, s, f, 0.0, 1.0 );
	let n11 = vlgGrad( i1.x, i1.y, s, f, 1.0, 1.0 );
	return mix( mix( n00, n10, u.x ), mix( n01, n11, u.x ), u.y ) * 3.4;
}

// periodic fBm (octave loop inside the shader)
fn vlgPFbm( p: vec2f, per: vec2f, oct: i32, s: f32, gain: f32 ) -> f32 {
	var sum = 0.0;
	var amp = 1.0;
	var norm = 0.0;
	var q = p;
	var pp = per;
	for ( var o = 0; o < oct; o++ ) {
		sum += vlgPNoise( q, pp, s + f32( o ) * 17.0 ) * amp;
		norm += amp;
		amp *= gain;
		q *= 2.0;
		pp *= 2.0;
	}
	return sum / norm;
}

// periodic cellular noise: returns vec4( F1, F2, cellId, 0 )
fn vlgPWorley( p: vec2f, per: vec2f, s: f32, jit: f32 ) -> vec4f {
	let i = floor( p );
	let f = fract( p );
	var d1 = 9.0;
	var d2 = 9.0;
	var id = 0.0;
	for ( var cy = -1; cy < 2; cy++ ) {
		for ( var cx = -1; cx < 2; cx++ ) {
			let o = vec2f( f32( cx ), f32( cy ) );
			let c = vlgWrapP( i + o, per );
			let h = vlgHash3( c.x, c.y, s );
			let d = length( o + ( h.xy - 0.5 ) * jit + 0.5 - f );
			if ( d < d1 ) {
				d2 = d1;
				d1 = d;
				id = h.z;
			} else if ( d < d2 ) {
				d2 = d;
			}
		}
	}
	return vec4f( d1, d2, id, 0.0 );
}

// periodic cellular noise returning the offset to the nearest feature: vec4( rel.x, rel.y, F1, cellId )
fn vlgPWorleyRel( p: vec2f, per: vec2f, s: f32, jit: f32 ) -> vec4f {
	let i = floor( p );
	let f = fract( p );
	var d1 = 9.0;
	var rel = vec2f( 0.0 );
	var id = 0.0;
	for ( var cy = -1; cy < 2; cy++ ) {
		for ( var cx = -1; cx < 2; cx++ ) {
			let o = vec2f( f32( cx ), f32( cy ) );
			let c = vlgWrapP( i + o, per );
			let h = vlgHash3( c.x, c.y, s );
			let dv = f - ( o + ( h.xy - 0.5 ) * jit + 0.5 );
			let d = length( dv );
			if ( d < d1 ) {
				d1 = d;
				rel = dv;
				id = h.z;
			}
		}
	}
	return vec4f( rel, d1, id );
}

// convenience wrappers (fx, fy: integer frequencies over the tile)
fn vlgPn( X: f32, Y: f32, fx: f32, fy: f32, s: f32 ) -> f32 { return vlgPNoise( vec2f( X * fx, Y * fy ), vec2f( fx, fy ), s ); }
fn vlgPf( X: f32, Y: f32, fx: f32, fy: f32, oct: i32, s: f32, gain: f32 ) -> f32 { return vlgPFbm( vec2f( X * fx, Y * fy ), vec2f( fx, fy ), oct, s, gain ); }
fn vlgPw( X: f32, Y: f32, fx: f32, fy: f32, s: f32, jit: f32 ) -> vec4f { return vlgPWorley( vec2f( X * fx, Y * fy ), vec2f( fx, fy ), s, jit ); }
fn vlgPwr( X: f32, Y: f32, fx: f32, fy: f32, s: f32, jit: f32 ) -> vec4f { return vlgPWorleyRel( vec2f( X * fx, Y * fy ), vec2f( fx, fy ), s, jit ); }
fn vlgN01( n: f32 ) -> f32 { return n * 0.5 + 0.5; }
fn vlgHf( a: f32, b: f32 ) -> f32 { return fract( sin( a * 12.9898 + b * 78.233 ) * 43758.5453 ); }
fn vlgBand( x: f32, a: f32, b: f32, c: f32, d: f32 ) -> f32 { return smoothstep( a, b, x ) * ( 1.0 - smoothstep( c, d, x ) ); }

struct VlgOut {
	fields: vec4f,  // height, roughness, occlusion, 0
	albedo: vec4f,  // albedo / mask map
};
`}),Yn={wood:`
fn vlgGen( X: f32, Y: f32 ) -> VlgOut {
	// knots with grain flowing around them
	let kw = vlgPwr( X, Y, 6.0, 10.0, 11.0, 0.7 );
	let kHas = step( 0.9, kw.w );
	let kRad = 0.01 + vlgHf( kw.w, 3.3 ) * 0.013;
	let kdm = length( vec2f( kw.x * ( 2.0 / 6.0 ), kw.y * ( 1.0 / 10.0 ) ) );
	let kInfl = exp( - ( kdm / ( kRad * 2.4 ) ) ) * kHas;

	// growth rings with uneven spacing and per-ring width / contrast
	let warpA = vlgPf( X, Y, 2.0, 4.0, 3, 21.0, 0.5 );
	let warpB = vlgPf( X, Y, 1.0, 2.0, 2, 23.0, 0.5 );
	let r = Y * 110.0 + warpA * 5.0 + warpB * 14.0 + kInfl * 14.0;
	let ringId = floor( r );
	let ringIdW = ringId - floor( ringId / 110.0 ) * 110.0;
	let w = fract( r );
	let lw = mix( 0.09, 0.32, vlgHf( ringIdW, 5.1 ) );
	let late = smoothstep( 0.93 - lw, 1.0 - lw, w ) * ( 1.0 - smoothstep( 0.9, 0.995, w ) );
	let ringDark = mix( 0.65, 1.15, vlgHf( ringIdW, 9.7 ) );

	// dense fibre streaks along the grain (the signature of sun-weathered timber)
	let fA = vlgN01( vlgPn( X, Y, 12.0, 300.0, 53.0 ) );
	let fB = vlgN01( vlgPn( X, Y, 5.0, 140.0, 55.0 ) );
	let fC = vlgN01( vlgPn( X, Y, 16.0, 400.0, 57.0 ) );
	let streak = fA * 0.5 + fB * 0.3 + fC * 0.2;
	let erosion = ( 1.0 - late ) * ( fB * 0.6 + 0.4 );

	// checks / cracks along the grain, tapering at the ends
	let crN = abs( vlgPn( X, Y, 6.0, 60.0, 71.0 ) );
	let crMask = smoothstep( 0.1, 0.45, vlgPf( X, Y, 3.0, 4.0, 2, 73.0, 0.5 ) );
	let crack = ( 1.0 - smoothstep( 0.012, 0.055, crN / ( crMask + 0.05 ) ) ) * step( 0.05, crMask );

	let kCore = ( 1.0 - smoothstep( kRad * 0.72, kRad, kdm ) ) * kHas;
	let kRing = vlgBand( kdm, kRad * 0.92, kRad * 1.02, kRad * 1.05, kRad * 1.3 ) * kHas;

	let height = 0.46 + late * 0.22 * ringDark - erosion * 0.09 + ( streak - 0.5 ) * 0.14
		- crack * 0.36 + kCore * 0.08 - kRing * 0.22;

	// silver grey surface, brown-grey eroded grooves, fibre streaks, stains and bleaching
	let blotch = vlgN01( vlgPf( X, Y, 2.0, 3.0, 3, 81.0, 0.5 ) );
	let bleach = smoothstep( 0.5, 0.82, vlgN01( vlgPf( X, Y, 3.0, 2.0, 3, 83.0, 0.5 ) ) );
	let stain = smoothstep( 0.58, 0.86, vlgN01( vlgPf( X, Y, 4.0, 5.0, 3, 85.0, 0.5 ) ) );
	// sun-bleached driftwood grey (linear albedo ~0.2 in the grooves, ~0.45 on the latewood)
	let grooveC = vec3f( 0.2, 0.186, 0.168 );
	let silverC = vec3f( 0.45, 0.445, 0.428 );
	var col = mix( grooveC, silverC, clamp( late * ringDark * 0.55 + streak * 0.75 - 0.12, 0.0, 1.0 ) );
	col = col * ( fA * 0.34 + 0.83 );
	col = col * ( 1.0 - smoothstep( 0.7, 0.95, fC ) * 0.3 );
	col = col * ( blotch * 0.24 + 0.88 );
	col = mix( col, vec3f( 0.55, 0.54, 0.51 ), bleach * 0.3 );
	col = mix( col, col * vec3f( 0.8, 0.68, 0.54 ), stain * 0.6 );
	col = mix( col, vec3f( 0.035, 0.03, 0.026 ), crack * 0.92 );
	col = mix( col, mix( vec3f( 0.13, 0.085, 0.05 ), vec3f( 0.07, 0.045, 0.03 ), fract( kdm * 900.0 ) ), kCore );
	col = mix( col, vec3f( 0.05, 0.04, 0.03 ), kRing * 0.8 );

	// paint chip field (A): paint lets go in grain-aligned flakes, first at cracks, knots and eroded grain
	let flake = vlgPw( X, Y, 30.0, 80.0, 91.0, 0.9 );
	let chipLarge = vlgN01( vlgPf( X, Y, 4.0, 8.0, 4, 97.0, 0.5 ) );
	let chip = chipLarge * 0.62 + flake.z * 0.3 + late * 0.06 - erosion * 0.04
		- crack * 0.4 - kCore * 0.1;

	let rough = clamp( 0.82 + erosion * 0.1 + fA * 0.04 + crack * 0.08 - kCore * 0.15, 0.0, 1.0 );
	let occ = 1.0 - crack * 0.65 - kRing * 0.4 - erosion * 0.08;
	return VlgOut( vec4f( height, rough, occ, 0.0 ), vec4f( col, clamp( chip, 0.0, 1.0 ) ) );
}
`,paint:`
fn vlgGen( X: f32, Y: f32 ) -> VlgOut {
	let strokes = vlgPn( X, Y, 4.0, 60.0, 701.0 ) * 0.25 + vlgPn( X, Y, 16.0, 160.0, 703.0 ) * 0.12 + vlgPn( X, Y, 2.0, 12.0, 704.0 ) * 0.2;
	let cz = vlgPw( X, Y, 34.0, 40.0, 705.0, 1.0 );
	let crazeMask = smoothstep( 0.62, 0.85, vlgN01( vlgPf( X, Y, 3.0, 2.0, 3, 707.0, 0.5 ) ) );
	let craze = ( 1.0 - smoothstep( 0.015, 0.04, cz.y - cz.x ) ) * crazeMask;
	let height = 0.5 + strokes - craze * 0.12;
	let rough = clamp( 0.5 + strokes * 0.35 + craze * 0.15, 0.0, 1.0 );
	let occ = 1.0 - craze * 0.18;
	return VlgOut( vec4f( height, rough, occ, 0.0 ), vec4f( 0.0 ) );
}
`,grime:`
fn vlgGen( X: f32, Y: f32 ) -> VlgOut {
	let streak = smoothstep( 0.55, 0.9, vlgN01( vlgPn( X, Y, 26.0, 2.0, 601.0 ) ) ) * smoothstep( 0.35, 0.7, vlgN01( vlgPf( X, Y, 4.0, 3.0, 2, 603.0, 0.5 ) ) );
	let drip = smoothstep( 0.6, 0.95, vlgN01( vlgPn( X, Y, 70.0, 4.0, 604.0 ) ) ) * 0.5;
	let salt = smoothstep( 0.52, 0.8, vlgN01( vlgPf( X, Y, 4.0, 4.0, 5, 605.0, 0.5 ) ) ) * ( vlgN01( vlgPn( X, Y, 120.0, 120.0, 607.0 ) ) * 0.5 + 0.5 );
	let mw = vlgPw( X, Y, 60.0, 60.0, 609.0, 1.0 );
	let mildew = ( 1.0 - smoothstep( 0.05, 0.22, mw.x ) ) * step( 0.6, vlgN01( vlgPf( X, Y, 3.0, 3.0, 3, 611.0, 0.5 ) ) );
	let macroV = vlgN01( vlgPf( X, Y, 2.0, 2.0, 3, 613.0, 0.5 ) );
	return VlgOut( vec4f( 0.0 ), vec4f( clamp( streak + drip, 0.0, 1.0 ), salt, mildew, macroV ) );
}
`,roof:`
fn vlgGen( X: f32, Y: f32 ) -> VlgOut {
	let corr = sin( ( X * 8.0 - 0.25 ) * VLG_TAU ) * 0.5 + 0.5;
	let valley = 1.0 - corr;
	// screws with washers on every second crest at each purlin
	let sx = ( fract( X * 4.0 - 0.25 + 0.5 ) - 0.5 ) * ( 0.84 / 4.0 );
	let sy = ( fract( Y * 3.0 - 0.5 + 0.5 ) - 0.5 ) * ( 1.68 / 3.0 );
	let ds = length( vec2f( sx, sy ) );
	let washer = 1.0 - smoothstep( 0.0095, 0.0115, ds );
	let hq = ds / 0.0065;
	let head = sqrt( max( 1.0 - hq * hq, 0.0 ) );
	// dents, rust pitting
	let dw = vlgPw( X, Y, 5.0, 10.0, 13.0, 0.9 );
	let dent = step( 0.7, dw.z ) * ( 1.0 - smoothstep( 0.0, 0.5, dw.x ) );
	let blot = vlgN01( vlgPf( X, Y, 3.0, 5.0, 5, 31.0, 0.5 ) );
	let vstreak = vlgN01( vlgPn( X, Y, 48.0, 3.0, 33.0 ) );
	let sq = sx / 0.007;
	let screwStreak = exp( - ( sq * sq ) ) * smoothstep( - 0.35, - 0.01, sy ) * step( sy, 0.004 )
		* ( vlgN01( vlgPn( X, Y, 16.0, 6.0, 35.0 ) ) * 0.8 + 0.2 );
	let edge = 1.0 - smoothstep( 0.0, 0.05, min( X, 1.0 - X ) * 0.84 );
	let streakLong = smoothstep( 0.55, 0.85, vlgN01( vlgPn( X, Y, 64.0, 2.0, 39.0 ) ) ) * vlgN01( vlgPf( X, Y, 4.0, 6.0, 2, 45.0, 0.5 ) );
	let rust = clamp( blot * 0.42 + vstreak * valley * 0.25 + streakLong * 0.35 + screwStreak * 0.7 + washer * 0.45 + edge * 0.3 + dent * 0.15 - 0.05, 0.0, 1.0 );
	let pit = vlgPn( X, Y, 150.0, 300.0, 37.0 ) * smoothstep( 0.45, 0.8, rust );
	let lapLine = 1.0 - smoothstep( 0.0012, 0.0028, abs( X * 0.84 - 0.028 ) );
	let lapTop = 1.0 - smoothstep( 0.026, 0.03, X * 0.84 );
	let height = corr * 0.9 + washer * 0.035 + head * 0.05 - dent * 0.1 + pit * 0.012 + lapTop * 0.012;

	let rustVar = vlgN01( vlgPf( X, Y, 10.0, 20.0, 3, 41.0, 0.5 ) );
	let fade = clamp( vlgN01( vlgPf( X, Y, 2.0, 4.0, 4, 43.0, 0.5 ) ) * 0.8 + corr * 0.25, 0.0, 1.0 );
	let grime = clamp( valley * vlgN01( vlgPn( X, Y, 32.0, 2.0, 47.0 ) ) * 0.8 + blot * 0.2, 0.0, 1.0 );
	let rough = clamp( 0.5 + ( vlgN01( vlgPn( X, Y, 20.0, 40.0, 49.0 ) ) - 0.5 ) * 0.25 + fade * 0.1, 0.0, 1.0 );
	let occ = 1.0 - lapLine * 0.7 - vlgBand( ds, 0.0095, 0.011, 0.012, 0.016 ) * 0.35;
	return VlgOut( vec4f( height, rough, occ, 0.0 ), vec4f( rust, rustVar, fade, grime ) );
}
`,thatch:`
struct VlgRow { tip: f32, sf: f32, rnd: f32 };

const VLG_R: f32 = 5.0;

fn vlgRow( X: f32, rowF: f32, k: f32 ) -> VlgRow {
	let kk = k - floor( k / VLG_R ) * VLG_R;
	let warp = vlgPNoise( vec2f( X * 7.0, kk * 3.1 ), vec2f( 7.0, 1000.0 ), 131.0 );
	// strands lean a little, in coherent groups, so they are not perfectly parallel
	let lean = vlgPNoise( vec2f( X * 9.0, kk * 5.3 ), vec2f( 9.0, 1000.0 ), 133.0 );
	let s = max( rowF - k, - 0.5 );
	let sc = X * 110.0 + warp * 1.3 + lean * s * 2.2;
	let sid = floor( sc );
	let sidW = sid - floor( sid / 110.0 ) * 110.0;
	let sf = fract( sc );
	let rnd = vlgHf( sidW + kk * 211.0, kk * 7.3 + 1.0 );
	let lump = vlgN01( vlgPNoise( vec2f( X * 5.0, kk * 2.3 ), vec2f( 5.0, 1000.0 ), 137.0 ) );
	let lump2 = vlgN01( vlgPNoise( vec2f( X * 2.0, kk * 1.7 ), vec2f( 2.0, 1000.0 ), 139.0 ) );
	let hang = 0.06 + lump * 0.14 + lump2 * 0.16 + rnd * rnd * 0.22;
	return VlgRow( k - hang, sf, rnd );
}

fn vlgGen( X: f32, Y: f32 ) -> VlgOut {
	// rows wave up and down along the eave and are unevenly spaced
	let rowWarp = vlgPn( X, Y, 3.0, 1.0, 143.0 ) * 0.22 + vlgPn( X, Y, 7.0, 2.0, 145.0 ) * 0.1;
	let rowF = Y * VLG_R + rowWarp;
	let k0 = floor( rowF );

	let r0 = vlgRow( X, rowF, k0 );
	let r1 = vlgRow( X, rowF, k0 + 1.0 );
	let r2 = vlgRow( X, rowF, k0 + 2.0 );
	let in1 = step( r1.tip, rowF );
	let tip = mix( r0.tip, r1.tip, in1 );
	let nextTip = mix( r1.tip, r2.tip, in1 );
	let sf = mix( r0.sf, r1.sf, in1 );
	let rnd = mix( r0.rnd, r1.rnd, in1 );
	let s = rowF - tip;
	let dNext = nextTip - rowF;

	let bulge = sin( sf * ${Math.PI} );
	let tipZone = 1.0 - smoothstep( 0.0, 0.16, s );
	// frayed tips and gaps between strands reveal the darker layer underneath
	let gapW = mix( 0.43, 0.3, tipZone ) - vlgHf( rnd, 2.2 ) * 0.06;
	let gap = smoothstep( gapW, gapW + 0.05, abs( sf - 0.5 ) );
	let fibre = vlgPn( X, Y, 330.0, 6.0, 139.0 );
	let fibre2 = vlgPn( X, Y, 160.0, 3.0, 141.0 );
	let height = 0.92 - min( s, 1.3 ) / 1.3 * 0.55 + bulge * 0.08 + fibre * 0.03 - gap * 0.32;

	let golden = vec3f( 0.42, 0.3, 0.13 );
	let pale = vec3f( 0.5, 0.43, 0.27 );
	let brown = vec3f( 0.24, 0.165, 0.09 );
	let grey = vec3f( 0.34, 0.31, 0.26 );
	var col = mix( golden, pale, smoothstep( 0.25, 0.75, rnd ) );
	col = mix( col, brown, step( 0.85, rnd ) * 0.75 );
	col = mix( col, grey, smoothstep( 0.1, 0.5, vlgHf( rnd, 9.1 ) ) * 0.4 );
	col = col * ( vlgN01( fibre ) * 0.38 + 0.8 ) * ( vlgN01( fibre2 ) * 0.2 + 0.9 );
	col = mix( col, grey * 1.18, tipZone * 0.4 );
	col = col * ( 1.0 - smoothstep( 0.55, 1.25, s ) * 0.3 );
	col = mix( col, vec3f( 0.07, 0.055, 0.035 ), gap * 0.85 );
	let occ = ( smoothstep( 0.0, 0.32, dNext ) * 0.7 + 0.3 ) * ( bulge * 0.25 + 0.75 ) * ( 1.0 - gap * 0.6 );
	let rough = 0.88 + fibre * 0.05;
	return VlgOut( vec4f( height, rough, occ, 0.0 ), vec4f( col, tipZone ) );
}
`,stone:`
fn vlgGen( X: f32, Y: f32 ) -> VlgOut {
	let wx = vlgPf( X, Y, 4.0, 4.0, 2, 213.0, 0.5 ) * 0.45;
	let wy = vlgPf( X, Y, 4.0, 4.0, 2, 215.0, 0.5 ) * 0.45;
	let W = vlgPWorley( vec2f( X * 7.0 + wx, Y * 12.0 + wy ), vec2f( 7.0, 12.0 ), 201.0, 0.85 );
	let edge = W.y - W.x;
	let mortar = 1.0 - smoothstep( 0.035, 0.085, edge );
	let dome = pow( smoothstep( 0.02, 0.5, edge ), 0.7 );
	let surf = vlgPf( X, Y, 24.0, 24.0, 4, 203.0, 0.5 );
	let pits = vlgPw( X, Y, 70.0, 70.0, 207.0, 1.0 );
	let porous = step( 0.55, vlgHf( W.z, 4.2 ) );
	let pitSize = mix( 0.1, 0.19, vlgHf( pits.z, 1.7 ) );
	let pit = ( 1.0 - smoothstep( pitSize * 0.6, pitSize, pits.x ) ) * step( 0.4, pits.z ) * ( porous * 0.75 + 0.25 );
	let sandy = vlgPn( X, Y, 140.0, 140.0, 209.0 );
	let height = 0.2 + dome * 0.46 + surf * 0.11 + vlgPn( X, Y, 200.0, 200.0, 229.0 ) * 0.025 - pit * 0.16 - mortar * 0.12 + sandy * 0.02;

	let id = W.z;
	// coral stone / limestone: warm beiges with the odd darker basalt and pale block
	let c0 = vec3f( 0.55, 0.5, 0.41 );
	let c1 = vec3f( 0.47, 0.45, 0.41 );
	let c2 = vec3f( 0.42, 0.37, 0.3 );
	let c3 = vec3f( 0.3, 0.29, 0.27 );
	let c4 = vec3f( 0.64, 0.6, 0.52 );
	var col = mix( c0, c1, smoothstep( 0.2, 0.4, id ) );
	col = mix( col, c2, smoothstep( 0.5, 0.62, id ) );
	col = mix( col, c3, smoothstep( 0.8, 0.86, id ) * 0.8 );
	col = mix( col, c4, smoothstep( 0.9, 0.97, id ) );
	// mottling, veins and weathering inside each stone
	let mott = vlgN01( vlgPf( X, Y, 10.0, 10.0, 4, 217.0, 0.5 ) );
	let vein = ( 1.0 - smoothstep( 0.0, 0.035, abs( vlgPf( X, Y, 6.0, 6.0, 3, 219.0, 0.5 ) ) ) ) * step( 0.6, vlgHf( id, 6.6 ) );
	let speck = vlgN01( vlgPn( X, Y, 300.0, 300.0, 225.0 ) );
	let grain = vlgN01( vlgPn( X, Y, 120.0, 120.0, 227.0 ) );
	col = col * ( mott * 0.6 + 0.68 ) * ( vlgN01( surf ) * 0.3 + 0.85 ) * ( speck * 0.34 + 0.83 ) * ( grain * 0.22 + 0.89 );
	col = col * mix( 0.66, 1.0, smoothstep( 0.04, 0.28, edge ) );
	col = mix( col, col * 1.25, vein * 0.5 );
	// lichen: pale grey-green and dark specks
	let lich = smoothstep( 0.62, 0.8, vlgN01( vlgPf( X, Y, 8.0, 8.0, 3, 221.0, 0.5 ) ) ) * smoothstep( 0.4, 0.6, vlgN01( vlgPn( X, Y, 60.0, 60.0, 223.0 ) ) );
	col = mix( col, vec3f( 0.42, 0.44, 0.36 ), lich * 0.45 );
	col = col * ( 1.0 - pit * 0.5 );
	col = mix( col, vec3f( 0.5, 0.47, 0.41 ) * ( vlgN01( sandy ) * 0.3 + 0.85 ), mortar );
	col = col * ( 1.0 - vlgBand( edge, 0.03, 0.06, 0.08, 0.16 ) * 0.3 );
	let plaster = clamp( vlgN01( vlgPf( X, Y, 3.0, 3.0, 5, 211.0, 0.5 ) ) - mortar * 0.08, 0.0, 1.0 );
	let rough = 0.84 + surf * 0.06 + mortar * 0.1 - lich * 0.05;
	let occ = 1.0 - pit * 0.55 - mortar * 0.3;
	return VlgOut( vec4f( height, rough, occ, 0.0 ), vec4f( col, plaster ) );
}
`,hard:`
fn vlgGen( X: f32, Y: f32 ) -> VlgOut {
	let base = vlgN01( vlgPf( X, Y, 4.0, 4.0, 5, 401.0, 0.5 ) );
	let sp = vlgPw( X, Y, 16.0, 16.0, 403.0, 1.0 );
	let spots = ( 1.0 - smoothstep( 0.1, 0.38, sp.x ) ) * step( 0.5, sp.z );
	let rust = clamp( base * 0.8 + spots * 0.35 - 0.08, 0.0, 1.0 );
	let sMask = smoothstep( 0.2, 0.6, vlgN01( vlgPf( X, Y, 3.0, 3.0, 2, 413.0, 0.5 ) ) );
	let s1 = 1.0 - smoothstep( 0.008, 0.03, abs( vlgPn( X, Y, 3.0, 90.0, 405.0 ) ) );
	let s2 = 1.0 - smoothstep( 0.008, 0.03, abs( vlgPn( X, Y, 90.0, 3.0, 407.0 ) ) );
	let scratch = max( s1, s2 ) * sMask;
	let grime = vlgN01( vlgPf( X, Y, 3.0, 3.0, 3, 409.0, 0.5 ) );
	let pw2 = vlgPw( X, Y, 90.0, 90.0, 411.0, 1.0 );
	let pit = ( 1.0 - smoothstep( 0.1, 0.28, pw2.x ) ) * smoothstep( 0.4, 0.8, rust );
	let bump = vlgPn( X, Y, 40.0, 40.0, 415.0 ) * 0.04 * rust;
	let height = 0.5 - pit * 0.3 - scratch * 0.12 + bump;
	let rough = clamp( 0.5 + rust * 0.3 - scratch * 0.25 + grime * 0.08, 0.0, 1.0 );
	let occ = 1.0 - pit * 0.5;
	return VlgOut( vec4f( height, rough, occ, 0.0 ), vec4f( rust, scratch, grime, 0.0 ) );
}
`,rope:`
fn vlgRopeH( q: vec2f ) -> f32 {
	let phi = ( q.x + q.y ) * 3.0;
	let sf = fract( phi );
	let a = sf * 2.0 - 1.0;
	let prof = sqrt( max( 1.0 - a * a, 0.0 ) );
	let yarn = fract( sf * 3.0 + ( q.x - q.y ) * 6.0 );
	let b = yarn * 2.0 - 1.0;
	let yprof = sqrt( max( 1.0 - b * b, 0.0 ) );
	let fuzz = vlgPNoise( q * 64.0, vec2f( 64.0 ), 801.0 );
	return prof * 0.8 + yprof * prof * 0.2 + fuzz * 0.03;
}

fn vlgGen( X: f32, Y: f32 ) -> VlgOut {
	let q = vec2f( X, Y );
	let e = 1.0 / 256.0;
	let hx = vlgRopeH( q + vec2f( e, 0.0 ) ) - vlgRopeH( q - vec2f( e, 0.0 ) );
	let hy = vlgRopeH( q + vec2f( 0.0, e ) ) - vlgRopeH( q - vec2f( 0.0, e ) );
	let n = normalize( vec3f( hx * ( - 0.09 / ( 2.0 * e ) ), hy * ( - 0.09 / ( 2.0 * e ) ), 1.0 ) );
	let h = vlgRopeH( q );
	let fib = vlgN01( vlgPNoise( vec2f( ( X + Y ) * 40.0, ( X - Y ) * 160.0 ), vec2f( 40.0, 160.0 ), 803.0 ) );
	let lum = 0.45 + h * 0.4 + fib * 0.15;
	let ao = 0.3 + smoothstep( 0.0, 0.7, h ) * 0.7;
	return VlgOut( vec4f( 0.0 ), vec4f( lum, ao, n.x * 0.5 + 0.5, n.y * 0.5 + 0.5 ) );
}
`,net:`
fn vlgNetH( q: vec2f ) -> f32 {
	let a = ( q.x + q.y ) * 4.0;
	let b = ( q.x - q.y ) * 4.0;
	let da = 0.5 - abs( fract( a ) - 0.5 );
	let db = 0.5 - abs( fract( b ) - 0.5 );
	let w = 0.055;
	let qa = da / w;
	let qb = db / w;
	let la = sqrt( max( 1.0 - qa * qa, 0.0 ) ) * ( abs( fract( b * 14.0 ) - 0.5 ) * 0.25 + 0.8 );
	let lb = sqrt( max( 1.0 - qb * qb, 0.0 ) ) * ( abs( fract( a * 14.0 ) - 0.5 ) * 0.25 + 0.8 );
	let qk = length( vec2f( da, db ) ) / 0.1;
	let knot = sqrt( max( 1.0 - qk * qk, 0.0 ) ) * 1.35;
	return max( max( la, lb ), knot );
}

fn vlgGen( X: f32, Y: f32 ) -> VlgOut {
	let q = vec2f( X, Y );
	let e = 1.0 / 256.0;
	let h = vlgNetH( q );
	let hx = vlgNetH( q + vec2f( e, 0.0 ) ) - vlgNetH( q - vec2f( e, 0.0 ) );
	let hy = vlgNetH( q + vec2f( 0.0, e ) ) - vlgNetH( q - vec2f( 0.0, e ) );
	let n = normalize( vec3f( hx * ( - 0.012 / ( 2.0 * e ) ), hy * ( - 0.012 / ( 2.0 * e ) ), 1.0 ) );
	let alpha = smoothstep( 0.0, 0.18, h );
	let shade = 0.45 + min( h, 1.0 ) * 0.55;
	return VlgOut( vec4f( 0.0 ), vec4f( alpha, shade, n.x * 0.5 + 0.5, n.y * 0.5 + 0.5 ) );
}
`};function Xn(e){let t=e=>{let t=Number(e).toPrecision(9);return t.includes(`.`)||t.includes(`e`)?t:t+`.0`},n=[e.hs/(e.mx/e.w),e.hs/(e.my/e.h)],r=[e.ao,e.hs/((e.mx/e.w+e.my/e.h)*.5)],i=``;for(let e=0;e<8;e++){let n=e/8*qn+.3;for(let e of[3,9])i+=`\tocc += clamp( ( vlgTap( px, vec2f( ${t(Math.cos(n)*e)}, ${t(Math.sin(n)*e)} ) ).x - c.x ) * AO.y / ${t(e)} * 1.6, 0.0, 1.0 );\n`}return`
const SLOPE = vec2f( ${t(n[0])}, ${t(n[1])} );
const AO = vec2f( ${t(r[0])}, ${t(r[1])} );

fn vlgTap( px: vec2f, o: vec2f ) -> vec4f {
	let dim = vec2i( textureDimensions( vlgFields ) );
	let p = vec2i( floor( px + o ) );
	return textureLoad( vlgFields, ( ( p % dim ) + dim ) % dim, 0 );
}

@compute @workgroup_size( WG_X, WG_Y, 1 )
fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	let dim = textureDimensions( vlgFields );
	if ( gid.x >= dim.x || gid.y >= dim.y ) { return; }
	let px = vec2f( gid.xy ) + 0.5;
	let tl = vlgTap( px, vec2f( -1.0, 1.0 ) ).x;
	let t = vlgTap( px, vec2f( 0.0, 1.0 ) ).x;
	let tr = vlgTap( px, vec2f( 1.0, 1.0 ) ).x;
	let l = vlgTap( px, vec2f( -1.0, 0.0 ) ).x;
	let r = vlgTap( px, vec2f( 1.0, 0.0 ) ).x;
	let bl = vlgTap( px, vec2f( -1.0, -1.0 ) ).x;
	let b = vlgTap( px, vec2f( 0.0, -1.0 ) ).x;
	let br = vlgTap( px, vec2f( 1.0, -1.0 ) ).x;
	let c = vlgTap( px, vec2f( 0.0 ) );
	let dX = ( tr + r * 2.0 + br - ( tl + l * 2.0 + bl ) ) / 8.0;
	let dY = ( tl + t * 2.0 + tr - ( bl + b * 2.0 + br ) ) / 8.0;
	let n = normalize( vec3f( - dX * SLOPE.x, - dY * SLOPE.y, 1.0 ) );
	// horizon based occlusion: 8 directions x 2 radii
	var occ = 0.0;
${i}
	let ao = clamp( 1.0 - occ / 16.0 * AO.x, 0.0, 1.0 ) * c.z;
	textureStore( vlgNRA, vec2i( gid.xy ), vec4f( n.x * 0.5 + 0.5, n.y * 0.5 + 0.5, c.y, ao ) );
}
`}var Zn=[{name:`wood`,w:1024,h:1024,mx:2,my:1,hs:.0022,ao:1.2,out:`woodA`,nra:`woodN`},{name:`paint`,w:512,h:512,mx:1,my:.5,hs:.0016,ao:.6,out:null,nra:`paintN`},{name:`roof`,w:512,h:1024,mx:.84,my:1.68,hs:.022,ao:.9,out:`roofA`,nra:`roofN`},{name:`thatch`,w:1024,h:1024,mx:1,my:1,hs:.035,ao:1.3,out:`thatchA`,nra:`thatchN`},{name:`stone`,w:1024,h:1024,mx:2,my:2,hs:.02,ao:1.1,out:`stoneA`,nra:`stoneN`},{name:`hard`,w:512,h:512,mx:1,my:1,hs:.0012,ao:.8,out:`hardA`,nra:`hardN`},{name:`grime`,w:512,h:512,out:`grime`,nra:null},{name:`rope`,w:256,h:256,out:`rope`,nra:null},{name:`net`,w:256,h:256,out:`net`,nra:null}];function Qn(e,t,n){return new r({label:e,width:t,height:n,format:`rgba8unorm`,mips:!0,usage:[`sample`,`storage`,`copyDst`],sampler:`anisoRepeat`})}var $n=class{constructor(){this.baked=!1,this.bakeMs=0,this.textures={},this.jobs=[],this._bytes=0;for(let e of Zn){let t={set:e,fields:null,albedo:null,nra:null};e.nra&&(t.fields=new r({label:`vlgFields_`+e.name,width:e.w,height:e.h,format:`rgba16float`,usage:[`sample`,`storage`]})),e.out&&(t.albedo=Qn(e.out,e.w,e.h),this.textures[e.out]=t.albedo,this._bytes+=e.w*e.h*4*4/3),e.nra&&(t.nra=Qn(e.nra,e.w,e.h),this.textures[e.nra]=t.nra,this._bytes+=e.w*e.h*4*4/3),this.jobs.push(t)}this.trigger=null}get bytes(){return this._bytes}bake(){if(this.baked)return;this.baked=!0;let e=performance.now(),t=[];for(let e of this.jobs){let{set:n}=e,r={};e.fields&&(r.vlgOutFields={storageTexture:e.fields,access:`write`}),e.albedo&&(r.vlgOutAlbedo={storageTexture:e.albedo,access:`write`});let i=new Be({label:`VillageBakeFields `+n.name,modules:[Jn],bindings:r,workgroupSize:[8,8,1],code:Yn[n.name]+`
@compute @workgroup_size( WG_X, WG_Y, 1 )
fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	let dim = vec2u( ${n.w}u, ${n.h}u );
	if ( gid.x >= dim.x || gid.y >= dim.y ) { return; }
	let t = ( vec2f( gid.xy ) + 0.5 ) / vec2f( dim );
	let r = vlgGen( t.x, t.y );
	${e.fields?`textureStore( vlgOutFields, vec2i( gid.xy ), r.fields );`:``}
	${e.albedo?`textureStore( vlgOutAlbedo, vec2i( gid.xy ), r.albedo );`:``}
}
`});if(i.dispatch(i.groups(n.w,n.h)),e.nra){let r=new Be({label:`VillageBakeDerive `+n.name,bindings:{vlgFields:{texture:e.fields,sampleType:`unfilterable-float`},vlgNRA:{storageTexture:e.nra,access:`write`}},workgroupSize:[8,8,1],code:Xn(n)});r.dispatch(r.groups(n.w,n.h)),je(e.nra),t.push(e.fields),e.fields=null}e.albedo&&je(e.albedo)}Te.onSubmit(null,()=>{for(let e of t)e.destroy()}),this.bakeMs=performance.now()-e}dispose(){for(let e of this.jobs)e.albedo&&e.albedo.destroy(),e.nra&&e.nra.destroy(),e.fields&&e.fields.destroy()}},er=new We({name:`villageMaterials`,deps:[s],code:`
const VLM_TAU: f32 = ${Math.PI*2};

fn vlmHash21( x: f32, y: f32 ) -> f32 { return fract( sin( x * 12.9898 + y * 78.233 ) * 43758.5453 ); }
fn vlmN01( n: f32 ) -> f32 { return n * 0.5 + 0.5; }

// baked normal (RG = xy of a unit normal) -> surface slope ( -dh/du, -dh/dv )
fn vlmSlopeOf( t: vec4f ) -> vec2f {
	let xy = t.xy * 2.0 - 1.0;
	return xy / sqrt( max( 1.0 - dot( xy, xy ), 0.04 ) );
}

fn vlmBand01( p: f32, k: f32 ) -> f32 { return step( k - 0.5, p ) * step( p, k + 0.5 ); }

// three normalMap( packN( vec3( s, 1 ) ) ): tangent frame from the mesh uv derivatives
fn vlmNormalFromSlope( P: vec3f, N: vec3f, uv: vec2f, s: vec2f ) -> vec3f {
	return perturbNormalByMap( P, N, uv, normalize( vec3f( s, 1.0 ) ) );
}

`}),tr=new We({name:`villageTidal`,deps:[er],code:`
struct VlmTidal { col: vec3f, rough: f32, wet: f32 };

// Tidal zone: algae / barnacles / wet darkening driven by world height above sea level.
fn vlmTidal( pw: vec3f, col: vec3f, rough: f32 ) -> VlmTidal {
	let q = vec2f( pw.x + pw.z * 0.7, pw.y );
	let Gt = textureSample( vlgGrime, smpAnisoRepeat, q * vec2f( 0.6, 1.2 ) );
	let y = pw.y + ( Gt.a - 0.5 ) * 0.3;
	let wet = 1.0 - smoothstep( 0.3, 0.75, y );
	let damp = ( 1.0 - smoothstep( 0.7, 1.5, y ) ) * 0.4;
	let algae = mix( vec3f( 0.028, 0.042, 0.02 ), vec3f( 0.11, 0.105, 0.05 ), Gt.a * 0.6 + Gt.r * 0.4 );
	let Gb = textureSample( vlgGrime, smpAnisoRepeat, q * 3.1 );
	let barn = Gb.b * smoothstep( - 1.6, - 0.35, y ) * ( 1.0 - smoothstep( 0.25, 0.6, y ) );
	var c = col * ( 1.0 - damp );
	c = mix( c, algae, wet );
	c = mix( c, vec3f( 0.52, 0.5, 0.44 ), barn * 0.9 );
	var r = mix( rough, 0.3, wet * 0.9 );
	r = mix( r, 0.55, damp );
	r = mix( r, 0.9, barn );
	return VlmTidal( c, r, wet );
}
`}),nr={vTint:`vec3f`,vData:`vec4f`},rr={tint:`vec3f`,vdata:`vec4f`},ir=`	o.vTint = v.tint;
	o.vData = v.vdata;
`;function ar(t,n,r,{surface:i,vertex:a=``}){let o={};for(let e of r)o[`vlg`+e[0].toUpperCase()+e.slice(1)]=n[e];let c=e({...t,modules:[s,er],attributes:rr,varyings:nr,textures:o,vertex:ir+a});return c.surface=i,c}function or(e){let t=ar({roughness:.85,metalness:0},e,[`woodA`,`woodN`,`paintN`,`grime`],{surface:`
	let aTint = in.vs.vTint;
	let aData = in.vs.vData;
	let seed = aData.x;
	let paint = aData.y;
	let pattern = aData.z;
	let weather = aData.w;
	let uv0 = in.uv;
	let isCap = step( 1500.0, uv0.x );
	let isEnd = step( 500.0, uv0.x ) * ( 1.0 - isCap );
	let endAny = max( isCap, isEnd );
	let uvS = uv0 - vec2f( isCap * 2000.0 + isEnd * 1000.0, 0.0 );
	let fw = fwidth( uvS );
	let px = max( fw.x, fw.y );
	let near = 1.0 - smoothstep( 0.0012, 0.005, px );

	let mLap = vlmBand01( pattern, 1.0 );
	let mBB = vlmBand01( pattern, 2.0 );
	let mTG = vlmBand01( pattern, 3.0 );
	let mLv = vlmBand01( pattern, 4.0 );
	let mPk = vlmBand01( pattern, 5.0 );
	let mHz = vlmBand01( pattern, 6.0 );
	let mNail = step( 6.5, pattern );
	let isVert = mBB + mTG;
	let g = mix( uvS, uvS.yx, isVert ); // g.x along the grain

	// every board of siding / planking gets its own piece of the wood texture
	let boardIdx = floor( uvS.y / 0.2 ) * mLap + floor( uvS.y / 0.16 ) * mHz
		+ floor( uvS.x / 0.42 ) * mBB + floor( uvS.x / 0.14 ) * mTG + floor( uvS.y / 0.105 ) * mPk;
	let pieceSeed = seed * 131.0 + boardIdx * 7.13;
	let off = vec2f( vlmHash21( pieceSeed, 1.7 ), vlmHash21( pieceSeed, 9.2 ) );
	let tuv = g * vec2f( 0.5, 1.0 ) + off;
	let A = textureSample( vlgWoodA, smpAnisoRepeat, tuv );
	let N = textureSample( vlgWoodN, smpAnisoRepeat, tuv );
	let D = textureSample( vlgWoodN, smpAnisoRepeat, tuv * vec2f( 3.0, 4.0 ) + vec2f( 0.37, 0.61 ) );

	// grime / salt / macro variation in mesh space
	let Gm = textureSample( vlgGrime, smpAnisoRepeat, uvS * 0.5 + off.yx * 0.5 );
	let macroV = textureSample( vlgGrime, smpAnisoRepeat, uvS * 0.07 + vec2f( seed * 0.37, seed * 0.71 ) ).a;
	let hasPaint = step( 0.001, paint );
	// raw timber weathers along the grain: the same grime map stretched ~15x along the board, so
	// dirt, salt and tone vary in long streaks and change gradually from one end to the other
	let Gs = textureSample( vlgGrime, smpAnisoRepeat, g * vec2f( 0.035, 0.55 ) + off * 0.5 );
	let rawK = 1.0 - hasPaint;

	// end grain: polar remap of the side-grain texture -> growth rings become arcs (plank ends) or circles (post tops)
	let pith = mix(
		vec2f( vlmHash21( seed, 5.3 ) * 0.4 - 0.6, vlmHash21( seed, 6.1 ) * 0.3 + 0.25 ),
		vec2f( ( vlmHash21( seed, 3.1 ) - 0.5 ) * 0.02, ( vlmHash21( seed, 4.7 ) - 0.5 ) * 0.02 ),
		isCap
	);
	let ev = uvS - pith;
	let er = length( ev );
	let eUV = vec2f( atan2( ev.y, ev.x ) / VLM_TAU * 3.0 + off.x, er + off.y );
	let eLod = log2( max( fwidth( er ) * 1024.0, 1.0 ) );
	let E = textureSampleLevel( vlgWoodA, smpAnisoRepeat, eUV, eLod );

	// raw timber colour: the baked map is fully weathered silver; less weathered pieces shift to warm brown
	let wW = clamp( weather + ( macroV - 0.5 ) * 0.35, 0.0, 1.0 );
	// wood exposed under chipped paint was protected until recently: lighter and warmer
	let wWx = wW * mix( 1.0, 0.6, hasPaint );
	let sideCol = mix( A.rgb * vec3f( 1.26, 1.02, 0.78 ) * 1.04, A.rgb, smoothstep( 0.12, 0.6, wWx ) );
	let endCol = mix( E.rgb * vec3f( 1.3, 1.0, 0.7 ), E.rgb, wW ) * 0.66;
	let woodTone = mix( aTint, vec3f( 1.2 ), hasPaint );
	let boardTone = ( vlmHash21( pieceSeed, 3.3 ) - 0.5 ) * 0.16 + ( Gs.a - 0.5 ) * 0.14;
	let wood = mix( sideCol, endCol, endAny ) * woodTone * ( macroV * 0.2 + 0.9 ) * ( 1.0 + boardTone * rawK );

	// paint film: chips follow the baked chip field; the film has thickness at the chip edges
	// chip field quantiles: 5% 0.26, 10% 0.31, 20% 0.35, 30% 0.39 -> paint 0.7 leaves ~8% bare wood,
	// 0.6 ~14%, 0.5 ~22%; lap drip edges and the splash zone near wall bottoms wear faster
	let chip = A.a;
	let lapEdge = ( 1.0 - smoothstep( 0.0, 0.18, fract( uvS.y / 0.2 ) ) ) * mLap;
	let lowWall = ( 1.0 - smoothstep( 0.0, 0.7, uvS.y ) ) * ( mLap + mBB + mTG );
	let thr = clamp( 0.395 - ( paint - 0.4 ) * 0.32 + lapEdge * 0.05 + lowWall * 0.05, 0.15, 0.55 );
	let painted = smoothstep( thr - 0.012, thr + 0.012, chip ) * hasPaint * ( 1.0 - endAny );
	let e = 1.0 / 1024.0;
	let cX = textureSample( vlgWoodA, smpAnisoRepeat, tuv + vec2f( e, 0.0 ) ).a - textureSample( vlgWoodA, smpAnisoRepeat, tuv - vec2f( e, 0.0 ) ).a;
	let cY = textureSample( vlgWoodA, smpAnisoRepeat, tuv + vec2f( 0.0, e ) ).a - textureSample( vlgWoodA, smpAnisoRepeat, tuv - vec2f( 0.0, e ) ).a;
	let edge = ( 1.0 - smoothstep( 0.0, 0.025, abs( chip - thr ) ) ) * hasPaint * near;
	let edgeSlope = vec2f( cX, cY ) * edge * - 9.0;
	let P = textureSample( vlgPaintN, smpAnisoRepeat, g * vec2f( 1.0, 2.0 ) + off * 3.7 );

	let fade = clamp( Gm.a * 0.55 + wW * 0.25 + macroV * 0.2, 0.0, 1.0 );
	let chalk = aTint * 0.64 + vec3f( 0.27, 0.265, 0.25 );
	// bright paints (white trim, cream siding) never stay white out here: dusty, yellowed, grey
	let aged = mix( aTint, aTint * vec3f( 0.86, 0.84, 0.77 ), smoothstep( 0.45, 0.8, luminance( aTint ) ) * ( 0.6 + Gm.a * 0.4 ) );
	let paintCol = mix( aged, chalk, fade * 0.5 ) * ( ( P.b - 0.5 ) * 0.16 + 1.0 );

	// siding / plank patterns (shading and slope in mesh space)
	let fvLap = fract( uvS.y / 0.2 );
	let lapFade = 1.0 - smoothstep( 0.02, 0.07, fw.y );
	let lapShade = mix( 0.92, mix( 0.45, 1.03, smoothstep( 0.0, 0.09, fvLap ) ) - fvLap * 0.07, lapFade );
	let lapSy = mix( 0.0, select( - 0.14, - 2.4, fvLap < 0.07 ), lapFade );

	let fuBB = fract( uvS.x / 0.42 );
	let bbFade = 1.0 - smoothstep( 0.03, 0.09, fw.x );
	let inBatten = step( fuBB, 0.12 );
	let bbShade = mix( 0.95, mix( 1.0, 0.7, ( 1.0 - smoothstep( 0.12, 0.2, fuBB ) ) * ( 1.0 - inBatten ) ) * ( inBatten * 0.06 + 1.0 ), bbFade );
	let bbSx = select( select( 0.0, 2.0, abs( fuBB - 0.112 ) < 0.012 ), - 2.0, fuBB < 0.015 ) * bbFade;

	let fuTG = fract( uvS.x / 0.14 );
	let tgFade = 1.0 - smoothstep( 0.015, 0.05, fw.x );
	let tgShade = mix( 0.96, mix( 0.6, 1.0, smoothstep( 0.0, 0.06, fuTG ) ), tgFade );
	let tgSx = select( select( 0.0, 1.0, fuTG < 0.06 ), - 1.0, fuTG < 0.03 ) * tgFade;

	let fvLv = fract( uvS.y / 0.07 );
	let lvFade = 1.0 - smoothstep( 0.008, 0.03, fw.y );
	let lvShade = mix( 0.8, mix( 0.42, 1.05, smoothstep( 0.0, 0.8, fvLv ) ), lvFade );
	let lvSy = mix( 0.0, select( - 1.0, 1.2, fvLv > 0.85 ), lvFade );

	let fvPk = fract( uvS.y / 0.105 );
	let pkFade = 1.0 - smoothstep( 0.012, 0.04, fw.y );
	let pkShade = mix( 0.95, mix( 0.58, 1.0, smoothstep( 0.0, 0.07, fvPk ) ), pkFade );
	let pkSy = select( select( 0.0, 1.0, fvPk < 0.07 ), - 1.0, fvPk < 0.035 ) * pkFade;

	let fvHz = fract( uvS.y / 0.16 );
	let hzFade = 1.0 - smoothstep( 0.015, 0.05, fw.y );
	let hzShade = mix( 0.95, mix( 0.5, 1.0, smoothstep( 0.0, 0.05, fvHz ) ), hzFade );

	let shade = 1.0
		+ mLap * ( lapShade - 1.0 ) + mBB * ( bbShade - 1.0 ) + mTG * ( tgShade - 1.0 )
		+ mLv * ( lvShade - 1.0 ) + mPk * ( pkShade - 1.0 ) + mHz * ( hzShade - 1.0 );

	// nail heads with rust bleed on deck planks
	let nu = ( fract( ( uvS.x - 0.1 ) / 0.8 + 0.5 ) - 0.5 ) * 0.8;
	let nv = min( abs( uvS.y - 0.045 ), abs( uvS.y - 0.155 ) );
	let nearN = 1.0 - smoothstep( 0.0015, 0.004, px );
	let nail = ( 1.0 - smoothstep( 0.0045, 0.0075, length( vec2f( nu, nv ) ) ) ) * mNail * nearN;
	let stain = ( 1.0 - smoothstep( 0.0, 0.05, length( vec2f( nu * 0.3, nv * 1.4 ) ) ) ) * mNail;

	// ---- colour
	var col = mix( wood * ( stain * - 0.4 + 1.0 ), paintCol, painted );
	col = mix( col, vec3f( 0.04, 0.032, 0.028 ), nail );
	let dirt = mix( 0.22, 0.5, wW );
	let Gd = mix( Gm, Gs, rawK );
	col = col * ( 1.0 - Gd.r * dirt * mix( 0.75, 0.35, rawK ) );
	col = mix( col, vec3f( 0.62, 0.61, 0.57 ), Gd.g * mix( 0.28, 0.16, rawK ) * ( painted * 0.5 + 0.5 ) );
	col = col * ( 1.0 - Gm.b * 0.3 * hasPaint );
	let isWall = mLap + mBB + mTG;
	// splash-back along the bottom of walls: rain throws sand and soil up the boards, and green
	// mildew grows where they stay damp; a ragged upper edge
	let splashH = 0.55 + ( Gm.a - 0.5 ) * 0.5 + ( macroV - 0.5 ) * 0.3;
	let splash = ( 1.0 - smoothstep( 0.0, splashH, uvS.y ) ) * isWall;
	col = col * ( 1.0 - splash * 0.5 );
	col = mix( col, col * vec3f( 0.78, 0.9, 0.62 ), splash * smoothstep( 0.4, 0.7, Gm.a + Gm.b * 0.5 ) * 0.7 );
	let ao = mix( N.a, mix( 1.0, N.a, 0.35 ) * P.a, painted );
	col = col * shade * mix( 1.0, ao, 0.5 );

	// ---- world-space weathering
	let Ng = in.N;
	let upF = sat( Ng.y );
	let sideF = 1.0 - abs( Ng.y );
	// worn walking path down the middle of deck boards: fibres worn off (paler, warmer, smoother),
	// grey dirt ground into the grain and dark scuffs
	let walkC = - paint - 1.0;
	let wd = ( uvS.x - walkC + ( macroV - 0.5 ) * 0.5 ) / 0.6;
	let walkK = step( paint, - 0.5 ) * smoothstep( 0.6, 0.9, upF ) * exp( - wd * wd ) * ( 1.0 - endAny );
	// the path is worn brown-grey: the silver skin scuffed off, grime trodden into the grain
	let trodden = col * vec3f( 0.8, 0.76, 0.72 );
	col = mix( col, trodden, walkK * 0.55 );
	// grit and dirt packed along the edges of deck boards (the gaps collect it)
	let bev = min( uvS.y, 0.18 - uvS.y );
	let edgeDirt = mNail * smoothstep( 0.6, 0.9, upF ) * ( 1.0 - smoothstep( 0.004, 0.03, bev ) ) * ( 1.0 - endAny );
	col = col * ( 1.0 - edgeDirt * ( 0.18 + Gs.r * 0.15 ) );
	// water that pools along the board edges keeps them damp and darker in broad, gradual bands
	// (no blotches: it follows the boards); sun and salt bleach the open middle of the deck
	let damp = smoothstep( 0.6, 0.9, upF ) * rawK * ( 1.0 - endAny ) * smoothstep( 0.45, 0.75, macroV );
	col = col * ( 1.0 - damp * ( 1.0 - smoothstep( 0.0, 0.06, bev ) ) * 0.18 );
	// rain and rust streaks running down vertical faces (from nails, bolts, sills and roof edges)
	let sqA = textureSample( vlgGrime, smpAnisoRepeat, vec2f( ( in.P.x + in.P.z ) * 2.3 + seed * 5.0, in.P.y * 0.12 ) );
	let sqB = textureSample( vlgGrime, smpAnisoRepeat, vec2f( ( in.P.x - in.P.z ) * 5.1, in.P.y * 0.3 + 0.37 ) );
	let streak = sideF * sideF * clamp( smoothstep( 0.45, 0.85, sqB.r ) + smoothstep( 0.6, 0.7, sqA.a ) * 0.35, 0.0, 1.0 ) * ( 0.45 + wW * 0.55 ) * ( 1.0 - endAny );
	let rustS = streak * smoothstep( 0.5, 0.6, sqA.a );
	col = col * ( 1.0 - streak * 0.24 );
	col = mix( col, col * vec3f( 1.04, 0.78, 0.6 ), rustS * 0.6 );
	// bird droppings: sparse splats on upward faces above head height (rails, posts, cap beams, sills)
	let bq = in.P.xz / 0.3;
	let bc = floor( bq );
	let bh = vlmHash21( bc.x + seed, bc.y );
	let bo = fract( bq ) - 0.5 - ( vec2f( vlmHash21( bc.x + 3.1, bc.y ), vlmHash21( bc.x, bc.y + 7.7 ) ) - 0.5 ) * 0.45;
	let bd = length( bo * vec2f( 1.0, 1.35 ) ) + ( Gm.a - 0.5 ) * 0.08;
	let dropK = step( 0.93, bh ) * smoothstep( 0.75, 0.95, upF ) * step( 2.6, in.P.y ) * ( 1.0 - smoothstep( 0.1, 0.15, bd ) );
	let dropCore = dropK * ( 1.0 - smoothstep( 0.02, 0.07, bd ) );
	col = mix( col, mix( vec3f( 0.62, 0.61, 0.56 ), vec3f( 0.8, 0.79, 0.74 ), dropCore ), dropK * 0.6 );

	// ---- normal (grain space -> mesh space) + analytic pattern relief
	let sWood = vlmSlopeOf( N ) + vlmSlopeOf( D ) * near * 0.5;
	let sPaint = vlmSlopeOf( N ) * 0.3 + vlmSlopeOf( P );
	let sG = ( mix( sWood, sPaint, painted ) + edgeSlope ) * ( 1.0 - endAny * 0.6 ) * ( 1.0 - walkK * 0.45 ) * ( 1.0 - dropK * 0.7 );
	let sM = mix( sG, sG.yx, isVert );
	let sPat = vec2f(
		mBB * bbSx + mTG * tgSx,
		mLap * lapSy + mLv * lvSy + mPk * pkSy
	);
	// ---- roughness: satin-ish paint vs dry raw timber; grime and salt dull it
	let roughRaw = N.b + wW * 0.03;
	let roughPaint = mix( 0.4, 0.7, P.b ) + fade * 0.12;
	let rough = mix( roughRaw, roughPaint, painted ) + Gm.r * 0.06 + Gm.g * 0.08 - nail * 0.3 - walkK * 0.1 + streak * 0.05 - dropCore * 0.2;
	let res = vlmTidal( in.P, col, rough );

	// ---- glass mode (windows and lanterns share this material to save a draw call)
	let isGlass = step( 8.5, pattern );
	let glass = vlmGlass( in.uv, aTint, seed, paint, weather );
	s.albedo = mix( res.col, glass.color, isGlass );
	s.roughness = clamp( mix( res.rough, glass.rough, isGlass ), 0.03, 1.0 );
	s.ao = mix( ao, 1.0, isGlass );
	s.emissive = glass.emissive * isGlass;
	s.normal = vlmNormalFromSlope( in.P, in.N, in.uv, ( sM + sPat ) * ( 1.0 - isGlass ) );
`});return t.name=`VillageWood`,t.modules.push(tr,ur),t}function sr(e){let t=ar({roughness:.5,metalness:.2},e,[`roofA`,`roofN`,`hardN`],{surface:`
	let aTint = in.vs.vTint;
	let aData = in.vs.vData;
	let seed = aData.x;
	let rustAmt = aData.y;
	let galv = aData.z;
	let uvm = in.uv;
	let fw = fwidth( uvm );
	let near = 1.0 - smoothstep( 0.0015, 0.006, max( fw.x, fw.y ) );
	let sheetF = uvm.y / 0.84 + floor( seed * 13.0 );
	let sheetId = floor( sheetF );
	let sheetR = vlmHash21( sheetId, seed * 91.0 );
	let tuv = vec2f( sheetF, uvm.x / 1.68 + sheetR * 5.37 );
	let M = textureSample( vlgRoofA, smpAnisoRepeat, tuv );
	let N = textureSample( vlgRoofN, smpAnisoRepeat, tuv );
	let macroV = textureSample( vlgRoofA, smpAnisoRepeat, tuv * vec2f( 0.13, 0.09 ) + vec2f( seed, seed * 1.7 ) );

	let eave = 1.0 - smoothstep( 0.0, 0.9, uvm.x );
	let replaced = step( 0.86, sheetR );
	let rustIn = clamp( rustAmt + 0.15 + replaced * 0.2 + ( macroV.r - 0.4 ) * 0.5, 0.0, 1.0 );
	// rust channel quantiles: 50% 0.25, 70% 0.31, 90% 0.42 -> rust 0.4 ~10%, 0.6 ~25%, 0.8 ~45%
	let thr = mix( 0.62, 0.23, rustIn ) - eave * 0.2;
	let rust = smoothstep( thr - 0.04, thr + 0.04, M.r );
	let fade = clamp( M.b * 0.7 + macroV.b * 0.3, 0.0, 1.0 );

	let paintCol = mix( aTint, aTint * 0.7 + vec3f( 0.12, 0.1, 0.085 ), fade * 0.55 ) * ( sheetR * 0.16 + 0.9 );
	let patchCol = paintCol * vec3f( 0.72, 0.68, 0.66 ) + vec3f( 0.03, 0.025, 0.02 );
	let galvCol = vec3f( 0.34, 0.35, 0.35 ) * ( fade * 0.35 + 0.78 );
	let base = mix( mix( paintCol, patchCol, replaced ), galvCol, galv );
	let rustCol = mix( vec3f( 0.12, 0.045, 0.02 ), vec3f( 0.4, 0.17, 0.065 ), M.g );
	var col = mix( base, rustCol, rust );
	col = col * ( 1.0 - M.a * 0.45 );
	col = col * mix( 1.0, N.a, 0.55 );

	// texture X runs along the eave (mesh v), texture Y up the slope (mesh u)
	let sT = vlmSlopeOf( N );
	let Hd = textureSample( vlgHardN, smpAnisoRepeat, uvm * 1.7 );
	let sl = vec2f( sT.y, sT.x ) + vlmSlopeOf( Hd ) * ( rust * 0.8 + 0.2 ) * near;
	s.normal = vlmNormalFromSlope( in.P, in.N, in.uv, sl );

	s.albedo = col;
	s.metalness = mix( mix( 0.04, 0.5, galv ), 0.0, rust );
	s.roughness = clamp( mix( mix( 0.55, 0.42, galv ) + ( N.b - 0.5 ) * 0.4 + fade * 0.15, 0.9, rust ) + M.a * 0.08, 0.05, 1.0 );
	s.ao = N.a;
`});return t.name=`VillageRoofMetal`,t}function cr(e){let t=ar({roughness:.95,metalness:0},e,[`thatchA`,`thatchN`,`grime`],{surface:`
	let aData = in.vs.vData;
	let seed = aData.x;
	let age = aData.y;
	let uvm = in.uv;
	let tuv = vec2f( uvm.y + vlmHash21( seed, 1.3 ) * 7.0, uvm.x );
	let A = textureSample( vlgThatchA, smpAnisoRepeat, tuv );
	let N = textureSample( vlgThatchN, smpAnisoRepeat, tuv );
	// macro variation: patches of newer / older thatch and rain streaks down the slope
	let Gm = textureSample( vlgGrime, smpAnisoRepeat, vec2f( tuv.x * 0.23, tuv.y * 0.19 ) + seed );
	let Gs = textureSample( vlgGrime, smpAnisoRepeat, vec2f( tuv.x * 0.5, tuv.y * 0.25 ) + seed * 1.7 );

	let lum = dot( A.rgb, vec3f( 0.3, 0.59, 0.11 ) );
	let greyed = vec3f( lum ) * vec3f( 0.95, 0.9, 0.8 );
	let ageL = clamp( age + ( Gm.a - 0.5 ) * 0.9, 0.0, 1.0 );
	var col = mix( A.rgb, greyed, ageL * 0.8 ) * ( Gm.a * 0.35 + 0.82 ) * ( 1.0 - ageL * 0.2 );
	col = col * ( 1.0 - Gs.r * 0.25 ) * ( 1.0 - Gs.b * 0.35 );
	col = col * mix( 1.0, N.a, 0.55 );
	let sT = vlmSlopeOf( N );
	s.normal = vlmNormalFromSlope( in.P, in.N, in.uv, vec2f( sT.y, sT.x ) );
	s.albedo = col;
	s.roughness = N.b;
	s.ao = N.a;
`});return t.name=`VillageThatch`,t}function lr(e){let t=ar({roughness:.5,metalness:.5},e,[`hardA`,`hardN`,`rope`,`grime`],{surface:`
	let aTint = in.vs.vTint;
	let aData = in.vs.vData;
	let seed = aData.x;
	let rustAmt = aData.y;
	let isRope = step( 1.5, aData.w );
	let uv0 = in.uv;
	let off = vec2f( vlmHash21( seed, 2.3 ), vlmHash21( seed, 8.9 ) );
	let tuv = uv0 + off;
	let HA = textureSample( vlgHardA, smpAnisoRepeat, tuv );
	let HN = textureSample( vlgHardN, smpAnisoRepeat, tuv );
	let hasRust = step( 0.001, rustAmt );
	let thr = mix( 0.95, 0.3, rustAmt );
	let rust = smoothstep( thr - 0.06, thr + 0.06, HA.r ) * hasRust;
	var base = aTint * ( 1.0 - HA.b * 0.2 ) * ( ( HA.r - 0.5 ) * 0.1 + 1.0 );
	base = mix( base, vec3f( 0.3, 0.3, 0.29 ), HA.g * 0.55 * hasRust * ( 1.0 - rust ) );
	let rustCol = mix( vec3f( 0.12, 0.045, 0.02 ), vec3f( 0.4, 0.17, 0.06 ), smoothstep( 0.3, 0.9, HA.r ) );
	let hardCol = mix( base, rustCol, rust ) * mix( 1.0, HN.a, 0.5 );
	let hardRough = mix( clamp( aData.w + ( HN.b - 0.5 ) * 0.35 - HA.g * 0.15 * hasRust, 0.04, 1.0 ), 0.88, rust );
	let hardS = vlmSlopeOf( HN ) * ( rust * 0.8 + 0.25 );

	// rope: uvs normalised by the circumference so the three strands wrap seamlessly
	let ropeR = max( aData.w - 2.0, 0.004 );
	let R = textureSample( vlgRope, smpAnisoRepeat, uv0 / ( ropeR * VLM_TAU ) + vec2f( aData.x * 3.1, 0.0 ) );
	let ropeCol = aTint * mix( 0.45, 1.25, R.r ) * mix( 1.0, R.g, 0.6 );
	let rn = R.ba * 2.0 - 1.0;
	let ropeS = rn / sqrt( max( 1.0 - dot( rn, rn ), 0.04 ) );

	let res = vlmTidal( in.P, mix( hardCol, ropeCol, isRope ), mix( hardRough, 0.93, isRope ) );
	s.normal = vlmNormalFromSlope( in.P, in.N, in.uv, mix( hardS, ropeS, isRope ) );
	s.albedo = res.col;
	s.roughness = res.rough;
	s.metalness = aData.z * ( 1.0 - max( rust, res.wet ) ) * ( 1.0 - isRope );
	s.ao = mix( HN.a, R.g, isRope );
`});return t.name=`VillageHard`,t.modules.push(tr),t}var ur=new We({name:`villageGlass`,deps:[er],code:`
struct VlmGlass { color: vec3f, rough: f32, emissive: vec3f };

fn vlmGlass( uvm: vec2f, aTint: vec3f, seed: f32, kind: f32, lit: f32 ) -> VlmGlass {
	// grime map channels: R streaks, G salt, B spots, A macro
	let Gl = textureSample( vlgGrime, smpAnisoRepeat, uvm * 0.45 + vec2f( seed * 3.7, seed * 1.3 ) );
	let edgeD = min( min( uvm.x, 1.0 - uvm.x ), min( uvm.y, 1.0 - uvm.y ) );
	let frameDirt = 1.0 - smoothstep( 0.0, 0.07, edgeD );
	let curtain = ( 1.0 - smoothstep( 0.18, 0.3, uvm.x ) + smoothstep( 0.7, 0.82, uvm.x ) ) * step( 0.35, seed );
	let folds = vlmN01( sin( uvm.x * 70.0 + seed * 20.0 ) );
	let interior = vec3f( 0.012, 0.014, 0.017 ) * ( Gl.a * 0.8 + 0.6 );
	var winCol = mix( interior, aTint * 0.16 * ( folds * 0.4 + 0.6 ), curtain );
	winCol = winCol + vec3f( 0.05, 0.05, 0.045 ) * Gl.g + vec3f( 0.03, 0.026, 0.02 ) * ( Gl.b + frameDirt );
	let lanternCol = aTint * 0.55 * ( 1.0 - Gl.b * 0.25 );
	let isLantern = step( 0.5, kind );
	let color = mix( winCol, lanternCol, isLantern );
	let rough = mix( 0.035 + Gl.r * 0.22 + Gl.g * 0.18 + Gl.b * 0.1 + frameDirt * 0.25, 0.32 + Gl.r * 0.15, isLantern );

	let nightOn = smoothstep( 0.15, 0.75, frame.night );
	let warm = vec3f( 1.0, 0.56, 0.24 );
	let center = 1.0 - smoothstep( 0.1, 0.75, abs( uvm.x - 0.5 ) * 1.4 + abs( uvm.y - 0.62 ) );
	let winGlow = mix( warm * ( center * 0.6 + 0.5 ), ( aTint * 0.5 + warm * 0.5 ) * ( folds * 0.3 + 0.45 ), curtain )
		* ( vlmHash21( seed, 3.1 ) * 0.5 + 0.75 ) * 3.2 * ( 1.0 - Gl.r * 0.25 );
	let flicker = sin( frame.time * 9.0 + seed * 40.0 ) * sin( frame.time * 5.3 + seed * 13.0 ) * 0.12 + 0.9;
	let lanternGlow = vec3f( 1.0, 0.64, 0.3 ) * 6.0 * flicker;
	let emissive = mix( winGlow, lanternGlow, isLantern ) * nightOn * max( lit, isLantern );
	return VlmGlass( color, rough, emissive );
}
`});function dr(e){let t=ar({roughness:.92,metalness:0},e,[`stoneA`,`stoneN`,`paintN`,`grime`],{surface:`
	let aTint = in.vs.vTint;
	let aData = in.vs.vData;
	let seed = aData.x;
	let style = aData.y;
	let uv0 = in.uv;
	let isCap = step( 1500.0, uv0.x );
	let isEnd = step( 500.0, uv0.x ) * ( 1.0 - isCap );
	let uvS = uv0 - vec2f( isCap * 2000.0 + isEnd * 1000.0, 0.0 );
	let isRubble = step( 1.5, style );
	let isPlaster = vlmBand01( style, 1.0 );
	let off = vec2f( vlmHash21( seed, 4.1 ), vlmHash21( seed, 7.7 ) );
	let tuv = uvS * mix( 0.5, 0.8, isRubble ) + off;
	let A = textureSample( vlgStoneA, smpAnisoRepeat, tuv );
	let N = textureSample( vlgStoneN, smpAnisoRepeat, tuv );
	// lime plaster: trowel marks from the paint film set, stains / dust from the grime map
	let puv = uvS + off * 3.0;
	let PN = textureSample( vlgPaintN, smpAnisoRepeat, puv * vec2f( 0.7, 1.4 ) );
	let PA = textureSample( vlgGrime, smpAnisoRepeat, puv * 0.5 );

	// plaster survives where the baked plaster field is high; the plaster edge has thickness
	let pf = A.a + ( PA.a - 0.5 ) * 0.12;
	let pm = smoothstep( 0.3, 0.33, pf ) * isPlaster;
	let e = 1.0 / 1024.0;
	let gX = textureSample( vlgStoneA, smpAnisoRepeat, tuv + vec2f( e, 0.0 ) ).a - textureSample( vlgStoneA, smpAnisoRepeat, tuv - vec2f( e, 0.0 ) ).a;
	let gY = textureSample( vlgStoneA, smpAnisoRepeat, tuv + vec2f( 0.0, e ) ).a - textureSample( vlgStoneA, smpAnisoRepeat, tuv - vec2f( 0.0, e ) ).a;
	let pEdge = ( 1.0 - smoothstep( 0.0, 0.03, abs( pf - 0.315 ) ) ) * isPlaster;

	let stoneCol = A.rgb * mix( vec3f( 1.0 ), aTint * 1.1, 0.15 );
	var plasterCol = aTint * ( 1.0 - PA.r * 0.3 ) * ( 1.0 - PA.b * 0.25 ) * ( ( PA.a - 0.5 ) * 0.16 + 1.0 );
	plasterCol = plasterCol * mix( 1.0, PN.a, 0.6 ) * ( ( PN.b - 0.5 ) * 0.12 + 1.0 );
	var col = mix( stoneCol * mix( 1.0, N.a, 0.5 ), plasterCol, pm );
	// sand dust and splash dirt near the ground
	let low = 1.0 - smoothstep( 0.05, 0.75, uvS.y );
	let dust = low * smoothstep( 0.25, 0.7, PA.a ) * 0.8;
	col = mix( col, vec3f( 0.46, 0.4, 0.3 ), dust );
	col = col * ( 1.0 - low * 0.18 );

	let sl = mix( vlmSlopeOf( N ), vlmSlopeOf( PN ) * 2.5, pm ) + vec2f( gX, gY ) * pEdge * - 6.0;
	s.normal = vlmNormalFromSlope( in.P, in.N, in.uv, sl );
	s.albedo = col;
	s.roughness = clamp( mix( N.b, PN.b * 0.3 + 0.66, pm ) + dust * 0.05, 0.05, 1.0 );
	s.ao = mix( N.a, PN.a, pm );
`});return t.name=`VillageStone`,t}var fr=`
	let w = v.vdata.y;
	let ph = frame.time * 1.7 + v.position.x * 0.6 + v.position.z * 0.45 + v.vdata.x * 20.0;
	let gust = sin( ph ) * 0.6 + sin( ph * 2.3 + 1.7 ) * 0.3 + 0.55;
	let flutter = sin( frame.time * 7.0 + v.position.y * 9.0 + v.vdata.x * 50.0 ) * 0.25;
	let swayPos = v.position + vec3f( frame.windDir.x, flutter * 0.3, frame.windDir.y ) * ( ( gust + flutter ) * ( frame.windSpeed * 0.011 * w ) );
`;function pr(e){let t=ar({roughness:.88,metalness:0,side:2,alphaTest:.5},e,[`net`,`grime`],{vertex:fr+`
	let aData = v.vdata;
	let isFlag = step( 5000.0, aData.z );
	// flag: oriented downwind around its pole
	let a = aData.y;
	let dir = normalize( vec3f( frame.windDir.x, 0.0, frame.windDir.y ) );
	let perp = vec3f( - dir.z, 0.0, dir.x );
	let strength = smoothstep( 0.5, 9.0, frame.windSpeed );
	let phase = frame.time * 7.5 - a * 5.0 + aData.x * 30.0;
	let wave = sin( phase ) * ( a * 0.09 ) * ( strength * 0.7 + 0.3 );
	let droop = ( 1.0 - strength ) * a * 0.55;
	let flagPos = vec3f( aData.z - 10000.0, v.position.y - droop, aData.w ) + dir * ( a * ( 1.0 - droop * 0.4 ) ) + perp * wave;
	v.position = mix( swayPos, flagPos, isFlag );
`,surface:`
	let aTint = in.vs.vTint;
	let aData = in.vs.vData;
	let isFlag = step( 5000.0, aData.z );
	let isNet = step( 0.001, aData.z ) * ( 1.0 - isFlag );
	let uvm = in.uv;

	// net
	let tile = max( aData.z, 0.02 ) * 4.0;
	let nuv = uvm / tile;
	let Nt = textureSample( vlgNet, smpAnisoRepeat, nuv );
	let fwn = fwidth( nuv );
	let far = smoothstep( 0.05, 0.1, max( fwn.x, fwn.y ) );
	let sc = in.pixel;
	let ign = fract( fract( sc.x * 0.06711056 + sc.y * 0.00583715 ) * 52.9829189 );
	let netAlpha = mix( Nt.r, step( ign, 0.55 ), far );
	let netCol = aTint * mix( 0.5, 1.05, Nt.g ) * mix( 1.0, 0.8, far );
	let nn = Nt.ba * 2.0 - 1.0;
	let netS = nn / sqrt( max( 1.0 - dot( nn, nn ), 0.04 ) ) * ( 1.0 - far );

	// cloth: woven canvas, sun faded
	let weave = vlmN01( sin( uvm.x * 900.0 ) ) * vlmN01( sin( uvm.y * 900.0 ) );
	let wf = 1.0 - smoothstep( 0.0005, 0.002, fwidth( uvm.x ) );
	let fadeN = textureSample( vlgGrime, smpAnisoRepeat, uvm * 0.8 + aData.x ).a;
	let clothCol = mix( aTint, aTint * 0.6 + vec3f( 0.3 ), fadeN * 0.5 ) * ( weave * 0.12 * wf + 0.94 );

	// flag normal (the cloth swings downwind around its pole, see the vertex snippet)
	let a = aData.y;
	let dir = normalize( vec3f( frame.windDir.x, 0.0, frame.windDir.y ) );
	let perp = vec3f( - dir.z, 0.0, dir.x );
	let strength = smoothstep( 0.5, 9.0, frame.windSpeed );
	let phase = frame.time * 7.5 - a * 5.0 + aData.x * 30.0;
	let slopeW = cos( phase ) * 0.45 * ( a + 0.2 ) * ( strength * 0.7 + 0.3 );
	let flagN = normalize( perp - dir * slopeW ) * select( - 1.0, 1.0, in.front );

	s.normal = normalize( mix( vlmNormalFromSlope( in.P, in.N, in.uv, netS * isNet ), flagN, isFlag ) );
	s.alpha = mix( 1.0, netAlpha, isNet );
	s.albedo = mix( mix( clothCol, netCol, isNet ), aTint * ( fadeN * 0.15 + 0.88 ), isFlag );
`});return t.name=`VillageFabric`,t}function mr(e){let t=ar({roughness:.9,metalness:0,side:2,transparent:!0,depthWrite:!1},e,[`net`],{vertex:fr+`	v.position = swayPos;
`,surface:`
	let aTint = in.vs.vTint;
	let aData = in.vs.vData;
	let uvm = in.uv;
	let tile = max( aData.z, 0.02 ) * 4.0;
	let nuv = uvm / tile;
	let Nt = textureSample( vlgNet, smpAnisoRepeat, nuv );
	let fwn = fwidth( nuv );
	let far = smoothstep( 0.05, 0.1, max( fwn.x, fwn.y ) );
	let nn = Nt.ba * 2.0 - 1.0;
	let netS = nn / sqrt( max( 1.0 - dot( nn, nn ), 0.04 ) ) * ( 1.0 - far );

	s.normal = normalize( vlmNormalFromSlope( in.P, in.N, in.uv, netS ) );
	// strands up close; average coverage of the knotted mesh (~0.4) once they are sub-pixel
	s.alpha = mix( Nt.r, 0.4, far ) * 0.95;
	s.albedo = aTint * mix( 0.5, 1.05, Nt.g ) * mix( 1.0, 0.85, far );
`});return t.name=`VillageNet`,t}function hr(e=new $n){let t=e.textures;return{wood:or(t),roofMetal:sr(t),thatch:cr(t),hard:lr(t),stone:dr(t),fabric:pr(t),net:mr(t)}}var gr=new Fe,_r=new B,W=e=>(gr.setHex(e),[gr.r,gr.g,gr.b]),vr=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],G=(e,t=.7,n=0,r=0)=>[e,n,r,t],K=(e,t=0,n=0,r=.5)=>[e,t,n,r],q={iron:W(1907739),galv:W(10133666),rubber:W(1315860),brass:W(11570506),rope:W(11836012),ropeDark:W(8219210),ropeBlue:W(4091790),white:W(15921126),orange:W(15229482),red:W(12729134),yellow:W(15778362),green:W(4161365),blue:W(3108776),black:W(2105376),fishSilver:W(10135213),fishDry:W(9071173),glassWarm:W(16773328),straw:W(13218426)},yr=class{constructor(e){this.fn=e}next(){return this.fn()}range(e,t){return e+(t-e)*this.fn()}int(e,t){return Math.floor(this.range(e,t+1))}pick(e){return e[Math.floor(this.fn()*e.length)%e.length]}chance(e){return this.fn()<e}};function br(e,t,n,r,i=.5){e.lathe(`hard`,t,n,r,[[0,0],[.21,0],[.21,.045],[.21,.045],[.14,.075],[.115,.14],[.11,.3],[.125,.37],[.175,.41],[.18,.45],[.14,.49],[0,.5]],{segs:14,tint:q.iron,data:K(i,.3,.35,.5)});for(let a=0;a<4;a++){let o=a/4*Math.PI*2+Math.PI/4;e.cyl(`hard`,t+Math.cos(o)*.17,n+.045,r+Math.sin(o)*.17,.018,.022,.025,{segs:6,tint:q.iron,data:K(i,.8,.4,.6)})}}function xr(e,t,n,r,i=0,a=.5){let o=q.iron,s=K(a,.5,.4,.5);e.pushAt(t,n,r,i),e.box(`hard`,0,.012,0,.26,.024,.09,{tint:o,data:s}),e.box(`hard`,-.065,.055,0,.05,.07,.055,{tint:o,data:s}),e.box(`hard`,.065,.055,0,.05,.07,.055,{tint:o,data:s}),e.rod(`hard`,[0,.1,0],[.2,.1,0],.026,.013,{segs:8,tint:o,data:s}),e.rod(`hard`,[0,.1,0],[-.2,.1,0],.026,.013,{segs:8,tint:o,data:s}),e.pop()}function Sr(e,t,n,r,i=0,a=.7,o=.5){e.pushAt(t,0,r,i);let s=n-a;e.torus(`hard`,.12,s,0,.27,.1,{rz:Math.PI/2,radial:7,tubular:16,tint:q.rubber,data:K(o,0,0,.82)}),e.tube(`rope`,Kn([-.05,n+.02,0],[.12,s+.33,0],.02,4),.016,{tint:q.rope,data:[o,0,0,0]}),e.pop()}function Cr(e,t,n,r,i=.09,a=.32,o=5,s=.5,c=q.rope){let l=[],u=o*12;for(let e=0;e<=u;e++){let s=e/u,c=s*o*Math.PI*2,d=i+(a-i)*s;l.push(new B(t+Math.cos(c)*d,n+.02+Math.sin(c*3.1)*.004,r+Math.sin(c)*d))}let d=l[l.length-1];l.push(new B(d.x+.25,n+.02,d.z+.3)),e.tube(`rope`,l,.02,{radial:4,tint:c,data:[s,0,0,0]});let f=[];for(let e=0;e<=24;e++){let o=e/24*Math.PI*4+1.3,s=i+.05+(a-i-.1)*e/24;f.push(new B(t+Math.cos(o)*s,n+.055,r+Math.sin(o)*s))}e.tube(`rope`,f,.02,{radial:4,tint:c,data:[s+.3,0,0,0]})}function wr(e,t,n,r,i,a=null,o=.5){e.torus(`rope`,t,n,r,i,.022,{rx:.18,rz:.1,radial:5,tubular:14,tint:q.rope,data:[o,0,0,0]}),a&&e.tube(`rope`,Kn([t+i*.8,n-.02,r],a,.15,8),.022,{tint:q.rope,data:[o,0,0,0]})}function Tr(e,t,n,r,i=0,a=.5){let o=q.orange,s=q.white;e.pushAt(t,n,r,i),e.torus(`hard`,0,0,0,.29,.06,{rx:Math.PI/2,radial:8,tubular:24,tint:(e,t,n)=>Math.floor((Math.atan2(n,e)+Math.PI)/(Math.PI/4)+.5)%2?s:o,data:K(a,0,0,.55)}),e.torus(`rope`,0,0,0,.345,.012,{rx:Math.PI/2,radial:4,tubular:24,tint:q.white,data:[a,0,0,0]}),e.pop()}function Er(e,t,n,r,i=.5,a=1){let o=a,s=q.iron,c=K(i,.35,.5,.45);e.torus(`hard`,t,n-.02*o,r,.02*o,.005*o,{rx:Math.PI/2,radial:3,tubular:6,tint:s,data:c}),e.cyl(`hard`,t,n-.13*o,r,.02*o,.12*o,.1*o,{segs:6,capTop:!0,capBot:!0,tint:s,data:c}),e.cyl(`hard`,t,n-.155*o,r,.125*o,.125*o,.025*o,{segs:6,capBot:!0,tint:s,data:c});let l=n-.355*o;e.cyl(`glass`,t,l,r,.085*o,.075*o,.2*o,{segs:6,capTop:!1,tint:q.glassWarm,data:[i,1,1,0]});for(let n=0;n<4;n++){let i=n/4*Math.PI*2+Math.PI/4;e.box(`hard`,t+Math.cos(i)*.085*o,l+.1*o,r+Math.sin(i)*.085*o,.014*o,.2*o,.014*o,{skip:12,tint:s,data:c})}return e.cyl(`hard`,t,l-.04*o,r,.1*o,.07*o,.04*o,{segs:6,capBot:!0,tint:s,data:c}),[t,l+.1*o,r]}function Dr(e,t,n,r,i=.5){let a=q.iron,o=K(i,.3,.5,.45);e.box(`hard`,t,n,r+.01,.08,.16,.02,{tint:a,data:o}),e.rod(`hard`,[t,n+.02,r+.01],[t,n+.05,r+.2],.01,.01,{segs:5,tint:a,data:o});let s=Er(e,t,n+.05,r+.2,i,.75);return e.toWorld(s[0],s[1],s[2])}function Or(e,t,n,r,i,a=3.2,o=.5){let s=G(o,.75,.62,0),c=W(14077885);e.box(`wood`,t,n+a/2,r,.14,a,.14,{grain:1,tint:c,data:s}),e.box(`wood`,t,n+a+.03,r,.18,.06,.18,{grain:0,tint:c,data:s}),e.pushAt(t,n,r,i);let l=q.iron,u=K(o,.35,.5,.45),d=a-.18;e.box(`hard`,0,d,.35,.035,.035,.62,{tint:l,data:u}),e.rod(`hard`,[0,d-.35,.075],[0,d-.01,.4],.012,.012,{segs:5,tint:l,data:u}),e.torus(`hard`,0,d-.08,.2,.08,.008,{ry:Math.PI/2,rz:Math.PI/2,radial:3,tubular:8,tint:l,data:u});let f=Er(e,0,d-.02,.6,o),p=e.toWorld(f[0],f[1],f[2]);return e.pop(),p}function kr(e,t,n,r,i=.5){let a=G(i,.8,0,0);e.box(`wood`,t,n+.55,r,.12,1.1,.12,{grain:1,tint:[1,1,1],data:a}),e.box(`wood`,t,n+1.12,r,.16,.04,.16,{grain:0,tint:[1,1,1],data:a});let o=q.iron,s=K(i,.35,.5,.45),c=n+1.14;return e.cyl(`hard`,t,c,r,.07,.07,.03,{segs:8,capBot:!0,tint:o,data:s}),e.cyl(`glass`,t,c+.03,r,.06,.06,.15,{segs:8,capTop:!1,tint:q.glassWarm,data:[i,1,1,0]}),e.cyl(`hard`,t,c+.18,r,.015,.1,.07,{segs:8,capBot:!0,tint:o,data:s}),e.toWorld(t,c+.1,r)}function Ar(e,t,n,r,i=0,a=1.6,o=.5,s=null){e.pushAt(t,n,r,i);let c=s||[1,1,1],l=e=>G(e,.8,s?.55:0,0);for(let t=0;t<3;t++)e.box(`wood`,0,.44,-.13+t*.13,a,.04,.11,{grain:0,tint:c,data:l(o+t*.1)});for(let t of[-a/2+.15,a/2-.15])e.box(`wood`,t,.21,-.13,.07,.42,.07,{grain:1,tint:c,data:l(o+.5)}),e.box(`wood`,t,.21,.13,.07,.42,.07,{grain:1,tint:c,data:l(o+.6)}),e.box(`wood`,t,.4,0,.06,.05,.4,{grain:2,tint:c,data:l(o+.7)}),e.beam(`wood`,[t,.42,-.2],[t,.9,-.28],.06,.05,{tint:c,data:l(o+.8)});e.box(`wood`,0,.68,-.245,a,.1,.03,{grain:0,rx:-.16,tint:c,data:l(o+.3)}),e.box(`wood`,0,.84,-.27,a,.1,.03,{grain:0,rx:-.16,tint:c,data:l(o+.4)}),e.pop()}function jr(e,t,n,r,i=q.blue,a=.5){e.lathe(`hard`,t,n,r,[[0,0],[.1,0],[.1,0],[.135,.28],[.142,.295],[.13,.29],[.095,.03],[0,.03]],{segs:12,tint:i,data:K(a,0,0,.5)}),e.torus(`hard`,t,n+.29,r,.14,.006,{rz:Math.PI/2,arc:Math.PI,radial:4,tubular:10,tint:q.galv,data:K(a,.2,.8,.4)})}var Mr=new Ie,Nr=e=>e.fishProps||=new ie;function Pr(e,t,n,r,i={}){let a=i.species||`redSnapper`,o=i.len||.4,s=i.kind||`whole`,c=i.pose||`side`,l=[0,0,0],u=n;c===`tail`?(l=ie.tailAnchor(a),s===`split`&&(c=`tailFlat`)):c===`gill`?l=ie.gillAnchor(a):(u+=s===`split`?.012:ie.restHeight(a,o),i.flip&&(c=`sideFlip`)),Un(t,u,r,i.ry||0,i.rx||0,i.rz||0,Mr),Mr.premultiply(e.frame),Nr(e).add(s,a,Mr,c,o,{...i,anchor:l})}function Fr(e,t,n,r,i,a=.5){Un(t,n,r,a*6.28,0,0,Mr),Mr.premultiply(e.frame),Nr(e).add(`ice`,null,Mr,`flat`,i,{seed:a,flags:0})}function Ir(e,t,n,r,i=0,a=.9,o=.5,s=0){Un(t,n,r,i,0,s,Mr),Mr.premultiply(e.frame),Nr(e).add(`leaf`,null,Mr,`flat`,a,{seed:o,anchor:[0,0,0]})}function Lr(e,t,n,r,i=0,a=.3,o=.5,s=0){Un(t,n+a*.035,r,i,s,0,Mr),Mr.premultiply(e.frame),Nr(e).add(`lobster`,null,Mr,`flat`,a,{seed:o})}function Rr(e,t,n,r=.5,i=.018){e.tube(`rope`,[new B(t[0],t[1],t[2]),new B(n[0],n[1]+i*.5,n[2])],.0035,{radial:3,tint:q.rope,data:[r,0,0,0]});let a=[];for(let e=0;e<=8;e++){let t=e/8*Math.PI*2;a.push(new B(n[0]+Math.cos(t)*i,n[1]+Math.sin(t*2)*.003,n[2]+Math.sin(t)*i*.6))}e.tube(`rope`,a,.003,{radial:3,tint:q.rope,data:[r,0,0,0]})}function zr(e,t,n,r,i=.06,a=.5){let o=K(a,.35,.85,.35),s=i+.012;e.torus(`hard`,t,n,r,s,.0045,{ry:Math.PI/2,arc:Math.PI*1.25,rz:-Math.PI*.1,radial:4,tubular:8,tint:q.galv,data:o});let c=n-s;return e.rod(`hard`,[t,c+.004,r-.004],[t,c-.08,r],.0045,.0045,{segs:4,tint:q.galv,data:o}),e.torus(`hard`,t,c-.1,r,.022,.0045,{ry:Math.PI/2,rz:Math.PI,arc:Math.PI*1.2,radial:4,tubular:8,tint:q.galv,data:o}),c-.12}function Br(e,t,n,r,i=0,a=.5){e.pushAt(t,n,r,i);let o=e=>G(e,.75,0,0);for(let t=0;t<5;t++)e.box(`wood`,0,.88,-.26+t*.13,1.35,.045,.12,{grain:0,data:o(a+t*.13)});for(let t of[-.6,.6])for(let n of[-.27,.27])e.box(`wood`,t,.43,n,.07,.86,.07,{grain:1,data:o(a+t+n)});e.box(`wood`,0,.25,0,1.25,.03,.5,{grain:0,data:o(a+.9)}),e.box(`wood`,0,.8,-.28,1.25,.1,.03,{grain:0,data:o(a+.4)}),e.box(`wood`,.2,.915,.02,.56,.025,.34,{grain:0,tint:[1.25,1.2,1.1],data:G(a+.2,.25,0,0)});let s=.928,c={species:`redSnapper`,len:.44,ry:.12,sag:.08,blood:1,cloudy:.5,seed:a,jaw:.25};Pr(e,.17,s,.02,{...c,kind:`trunk`}),Pr(e,.21,s,.035,{...c,kind:`head`,ry:.4}),e.pushAt(.26,.93,.13,-.45);let l=[[0,.011],[.13,.009],[.175,.002],[.19,-.004],[.12,-.009],[0,-.01]].map(e=>new B(e[0],0,e[1]));e.slab(`hard`,l,.0016,{up:new B(0,1,0),tint:W(13159632),data:K(a,.05,.95,.18)}),e.box(`wood`,-.055,.009,0,.11,.018,.024,{grain:0,tint:q.black,data:G(a,.2,.8,0)});for(let t of[-.085,-.03])e.cyl(`hard`,t,.0175,0,.0035,.0035,.002,{segs:5,tint:W(11570490),data:K(a,.1,.9,.3)});e.pop();let u=[];for(let e=0;e<9;e++){let t=e/9*Math.PI*2;u.push(new B(.215+Math.cos(t)*.05*(1+.25*Math.sin(t*3+a*9)),.9285,.04+Math.sin(t)*.028))}e.slab(`hard`,u,8e-4,{up:new B(0,1,0),tint:W(4851720),data:K(a,0,0,.15)}),Pr(e,-.33,.9025,-.06,{species:`tuna`,len:.52,ry:2.75,sag:-.12,curl:.05,jaw:.3,seed:a+.3}),jr(e,-.3,.265,.05,q.white,a),e.pop()}function Vr(e,t,n,r,i,a,o=0,s=.5,c={}){e.pushAt(t,n,r,c.ry||0,c.rx||0,c.rz||0);let l=K(s,0,0,.42);o===0?(e.lathe(`hard`,0,0,0,[[0,0],[.08,.025],[.125,.12],[.1,.25],[.04,.305],[0,.31]],{segs:8,tint:(e,t)=>t>.15?i:a,data:l}),e.torus(`hard`,0,.335,0,.025,.008,{rx:Math.PI/2,radial:3,tubular:6,tint:q.black,data:l})):o===1?(e.lathe(`hard`,0,0,0,[[0,0],[.05,0],[.09,.08],[.09,.32],[.05,.4],[0,.4]],{segs:8,tint:(e,t)=>t>.14&&t<.26?a:i,data:l}),e.cyl(`wood`,0,.38,0,.012,.014,.5,{segs:5,data:G(s,.8,0,0)}),e.cyl(`wood`,0,-.12,0,.014,.012,.14,{segs:5,data:G(s,.8,0,0)})):e.lathe(`hard`,0,0,0,[[0,0],[.08,.03],[.09,.12],[0,.2]],{segs:7,tint:i,data:l}),e.pop()}function Hr(e,t,n,r,i,a=.25){let o=Kn(t,n,a,10);e.tube(`rope`,o,.01,{radial:4,tint:q.rope,data:[i.next(),0,0,0]});let s=[[q.orange,q.white],[q.red,q.white],[q.yellow,q.black],[q.white,q.blue],[q.green,q.yellow],[q.orange,q.orange]];for(let t=0;t<r;t++){let n=(t+.5)/r,a=o[Math.round(n*10)],[c,l]=i.pick(s),u=i.chance(.5)?0:2;Vr(e,a.x,a.y-.34,a.z,c,l,u,i.next(),{rz:i.range(-.15,.15)})}}function Ur(e,t,n,r=.5,i=null){_r.set(n[0]-t[0],n[1]-t[1],n[2]-t[2]);let a=_r.length();_r.divideScalar(a);let o=a-.55,s=[t[0]+_r.x*o,t[1]+_r.y*o,t[2]+_r.z*o];e.rod(`wood`,t,s,.022,.024,{segs:6,data:G(r,.55,0,0)}),e.beam(`wood`,s,n,.14,.018,{tint:i||[1,1,1],data:G(r+.2,.5,i?.6:0,0)})}function Wr(e,t,n,r){let i=e<.42?.7+.3*Math.sin(Math.PI/2*e/.42):Math.cos(Math.PI/2*(e-.42)/.58)**.85;return{halfB:n/2*i,sheer:r+.09*(2*e-1)**2+.1*e*e,keel:.05*(Math.max(0,.45-e)/.45)**2+.42*(Math.max(0,e-.62)/.38)**2.2,z:(e-.5)*t}}function Gr(e,t,n,r,i=0,a={}){let o=a.length??4.1,s=a.beam??1.38,c=a.depth??.52,l=a.seed??.5,u=a.hull??W(3112847),d=a.bottom??W(9386538),f=a.trim??q.white,p=!!a.upsideDown;e.pushAt(t,n,r,i,a.rx||0,(p?Math.PI:0)+(a.rz||0)),p&&e.push(Un(0,-(c+.035),0));let m=(e,t)=>{let n=Wr(e,o,s,c),r=Math.abs(t)*Math.PI/2;return[n.halfB*Math.sign(t)*Math.sin(r)**.85,n.keel+(n.sheer-n.keel)*(1-Math.cos(r)**1.25),n.z]},h=[],g=[],_=.001,v=(e,t)=>{for(let n=0;n<=10;n++)for(let r=0;r<=16;r++){let i=.02+.96*r/16,a=-1+2*n/10,o=m(i,a),s=m(Math.min(1,i+_),a),l=m(Math.max(0,i-_),a),u=m(i,Math.min(1,a+_)),d=m(i,Math.max(-1,a-_)),f=new B(s[0]-l[0],s[1]-l[1],s[2]-l[2]),p=new B(u[0]-d[0],u[1]-d[1],u[2]-d[2]),h=f.clone().cross(p).normalize(),g=o[0],v=o[1]-c*.9;h.x*g+h.y*v<0&&h.negate(),t.push({p:[o[0]-h.x*e,o[1]-h.y*e,o[2]-h.z*e],n:h.toArray(),s:a,t:i})}};v(0,h);let y=e=>Math.abs(-1+2*e/10)*(s*.5+c)*.9,b=(e,t)=>Mn(16,10,(n,r)=>{let i=e[r*17+n];return{p:i.p,n:t?[-i.n[0],-i.n[1],-i.n[2]]:i.n,uv:[i.t*o,y(r)]}}),x=c*.42;e.add(`wood`,b(h,!1),new Ie,(e,t)=>t<x?d:u,G(l,.5,.7,1)),(!p||a.interior!==!1)&&(v(.03,g),e.add(`wood`,b(g,!0),new Ie,W(14209728),G(l+.3,.55,.6,5)));for(let t of[-1,1]){let n=[];for(let e=0;e<=16;e++){let r=m(.02+.96*e/16,t);n.push(new B(r[0]-t*.012,r[1]+.01,r[2]))}e.tube(`wood`,n,.028,{radial:4,tint:f,data:G(l+.1,.6,.65,0)})}let S=[];for(let e=0;e<=16;e++){let t=m(.02+.96*e/16,0);S.push(new B(0,t[1]-.015,t[2]))}e.tube(`wood`,S,.028,{radial:4,tint:d,data:G(l+.2,.6,.6,0)});let C=[];for(let e=0;e<=10;e++){let t=m(.02,-1+2*e/10);C.push(new B(t[0],t[1],t[2]))}if(e.add(`wood`,Rn(C,.035,new B(1,0,0),new B(0,0,-1)),new Ie,u,G(l+.4,.55,.7,6)),!p){for(let t of[.3,.62]){let n=Wr(t,o,s,c);e.box(`wood`,0,n.sheer-.17,n.z,n.halfB*1.85,.035,.22,{grain:0,tint:f,data:G(l+t,.6,.6,0)})}a.oars!==!1&&(Ur(e,[-.3,c*.55,-1.2],[-.35,c*.4,1.35],l+.1),Ur(e,[.32,c*.55,-1.1],[.28,c*.45,1.4],l+.7))}p&&e.pop(),e.pop()}function Kr(e,t,n,r,i,a,o={}){let s=o.length??7.5,c=o.beam??2.6,l=o.depth??1.3;e.pushAt(t,n,r,i,o.rx||0,o.rz||0);let u=()=>G(a.next(),a.range(.9,1)),d=[.78,.74,.7],f=[];for(let e=0;e<=10;e++){let t=e/10;f.push(new B(0,.12*(2*t-1)**4+(t>.85?(t-.85)*3.5:0),(t-.5)*s))}e.tube(`wood`,f,.1,{radial:5,tint:d,data:u()});for(let t=1;t<11;t++){let n=t/11,r=c/2*Math.sin(Math.PI*(.08+.84*n))**.7,i=(n-.5)*s;for(let t of[-1,1]){if(a.chance(.18))continue;let n=a.chance(.35)?a.range(.35,.8):1,o=[];for(let e=0;e<=6;e++){let s=e/6*n*Math.PI/2;o.push(new B(t*r*Math.sin(s),l*(1-Math.cos(s))*1.05+.05,i+a.range(-.02,.02)))}e.tube(`wood`,o,.055,{radial:4,tint:d,data:u()})}}for(let t=0;t<3;t++){let n=(.25+t*.14)*Math.PI/2,r=.2+a.range(0,.1),i=.55+a.range(0,.2),o=[c/2*.95*Math.sin(n)+.05,l*(1-Math.cos(n))+.05,(r-.5)*s],f=[c/2*.95*Math.sin(n)+.05,l*(1-Math.cos(n))+.05,(i-.5)*s];e.beam(`wood`,o,f,.035,.2,{roll:-n,tint:d,data:u()})}e.pop()}function qr(e,t,n,r,i,a=3.2,o=W(4157279),s=.5,c=null){e.pushAt(t,0,r,i);let l=1.95,u=G(s,.85,0,0);for(let t of[-a/2,a/2]){let r=c?c(t,0):n;e.cyl(`wood`,t,r-.4,0,.055,.065,2.4,{segs:6,data:u}),e.box(`wood`,t,r+l-.02,0,.08,.08,.6,{grain:2,data:u})}let d=c?(c(-a/2,0)+c(a/2,0))/2:n;e.rod(`wood`,[-a/2-.2,d+l+.05,0],[a/2+.2,d+l+.05,0],.04,.04,{segs:6,data:G(s+.3,.8,0,0)});let f=d+l+.09,p=1.6,m=Mn(18,12,(e,t)=>{let n=e/18,r=t/12,i=(n-.5)*(a-.3),o=r<.5?1:-1,s=Math.abs(r-.5)*2,c=Math.sin(n*23+r*3)*.04+Math.sin(n*7.3)*.05;return{p:[i,f-s*p+Math.sin(n*Math.PI)*s*.1,o*(.04+s*.22+c*s)],n:[0,.2,o],uv:[i,r*p*2]}});e.add(`net`,m,new Ie,o,(e,t)=>[s,Math.min(1,Math.max(0,(f-t)/p))*.8,.045,0]);for(let t of[-1,1])for(let n=0;n<5;n++)Vr(e,((n+.5)/5-.5)*(a-.4),f-p-.06,t*.27,q.orange,q.orange,2,s+n*.1,{rx:t*.2});e.pop()}function Jr(e,t,n,r,i,a=2.6,o=.5,s=null){e.pushAt(t,n,r,i);let c=G(o,.9,0,0);for(let t of[-a/2,a/2])e.rod(`wood`,[t,-.2,-.7],[t,2.05,.05],.035,.03,{segs:5,data:c}),e.rod(`wood`,[t,-.2,.7],[t,2.05,-.05],.035,.03,{segs:5,data:c});let l=[`jack`,`mullet`,`redSnapper`,`mullet`],u=new yr(et(Math.floor(o*4294967296)));for(let[t,n]of[[1.95,0],[1.25,-.36],[1.25,.36]]){e.rod(`wood`,[-a/2-.15,t,n],[a/2+.15,t,n],.025,.025,{segs:5,data:G(o+t,.85,0,0)});let r=Math.floor(a/.22);for(let i=0;i<r;i++){if(s&&s.chance(.4))continue;let c=(s?s.range(.3,.42):.36)*1.35,d=-a/2+.15+i*(a-.3)/(r-1)+u.range(-.03,.03),f=u.range(.05,.1),p=o+i*.07+t,m=n<0||n===0&&i%2?Math.PI:0;Rr(e,[d,t-.02,n],[d,t-f,n],p,.012),Pr(e,d,t-f,n,{species:l[(i+Math.round(t*3))%l.length],kind:`split`,pose:`tail`,len:c,ry:m+u.range(-.25,.25),sag:u.range(-.25,.25),curl:u.range(-.35,.1),dried:1,wet:0,seed:p%1})}}e.pop()}function Yr(e,t,n,r=`picket`,i=q.white,a=.5,o=null,s=null){let c=r===`picket`;for(let r=0;r<t.length-1;r++){let[l,u]=t[r],[d,f]=t[r+1],p=Math.hypot(d-l,f-u),m=Math.max(1,Math.round(p/2)),h=Math.atan2(d-l,f-u);for(let t=0;t<=m;t++){if(r>0&&t===0)continue;let o=t/m,s=l+(d-l)*o,p=u+(f-u)*o,h=n(s,p);e.box(`wood`,s,h+.42,p,.09,1.1,.09,{grain:1,tint:c?i:[1,1,1],data:G(a+t*.1,.8,c?.5:0,0)})}for(let t=0;t<m;t++){let r=t/m,o=(t+1)/m,s=l+(d-l)*r,p=u+(f-u)*r,g=l+(d-l)*o,_=u+(f-u)*o,v=n(s,p),y=n(g,_);for(let n of c?[.25,.7]:[.35,.78])e.beam(`wood`,[s,v+n,p],[g,y+n,_],.03,.08,{tint:c?i:[1,1,1],data:G(a+n+t,.8,c?.45:0,0)});if(c){let n=Math.hypot(g-s,_-p),r=Math.floor(n/.14);for(let n=0;n<r;n++){let o=(n+.5)/r,c=s+(g-s)*o,l=p+(_-p)*o,u=v+(y-v)*o,d=.9+(n*7+t*3)%5*.012;e.box(`wood`,c,u+d/2-.05,l,.075,d,.022,{grain:1,ry:h+Math.PI/2,tint:i,data:G(a+n*.37,.8,.45,0)}),e.box(`wood`,c,u+d-.03,l,.053,.053,.022,{grain:1,ry:h+Math.PI/2,rz:Math.PI/4,tint:i,data:G(a+n*.37,.8,.45,0)})}}}if(o&&s){let e=s(l,u),t=s(d,f),r=(e.x+t.x)/2,i=(e.z+t.z)/2,a=Math.max(n(l,u),n(d,f));o.addBox(new B(r,a+.5,i),new B(.06,.6,p/2),Math.atan2(t.x-e.x,t.z-e.z),{tag:`fence`})}}}function Xr(e,t,n,r,i=.5,a=!0){let o=G(i,.85,0,0),s=1.7,c=.62;for(let i of[-.62,c])for(let a of[-.62,c])e.box(`wood`,t+i,n+s/2-.2,r+a,.12,2.1,.12,{grain:1,data:o});for(let i of[-.62,c])e.beam(`wood`,[t-c,n+.3,r+i],[t+c,n+s-.2,r+i],.04,.12,{data:o});for(let a=0;a<9;a++)e.box(`wood`,t,n+s+.02,r-.7+a*.175,1.5,.045,.16,{grain:0,data:G(i+a*.1,.85,0,0)});let l=n+s+.045;return a?(e.cyl(`roofMetal`,t,l,r,.6,.6,1.25,{segs:20,capTop:!1,swapUV:!0,tint:q.galv,data:[i,.55,1,0]}),e.cyl(`roofMetal`,t,l+1.25,r,.08,.62,.22,{segs:20,swapUV:!1,tint:q.galv,data:[i+.5,.6,1,0]})):(e.cyl(`hard`,t,l,r,.6,.6,1.25,{segs:20,capTop:!1,tint:W(2764332),data:K(i,0,0,.55)}),e.cyl(`hard`,t,l+1.25,r,.1,.6,.15,{segs:20,tint:W(2764332),data:K(i,0,0,.55)})),e.rod(`hard`,[t+.5,l+.1,r],[t+.8,l+.1,r],.03,.03,{segs:6,tint:q.galv,data:K(i,.4,.8,.4)}),e.rod(`hard`,[t+.8,l+.1,r],[t+.8,n+.6,r],.03,.03,{segs:6,tint:q.galv,data:K(i,.4,.8,.4)}),l}function Zr(e,t,n,r,i=0,a){e.pushAt(t,n,r,i);for(let t=0;t<4;t++){let n=6-(t>2);for(let r=0;r<n;r++){let n=a.range(.055,.075),i=-.5+r*.16+t%2*.08;e.cyl(`wood`,i,n+t*.13,-.25,n,n,.5+a.range(-.05,.05),{segs:7,capTop:!0,capBot:!0,rx:Math.PI/2,ry:a.range(-.05,.05),tint:[1.05,.95,.85],data:G(a.next(),.35,0,0)})}}e.pop()}function Qr(e,t,n,r,i=5,a=q.red,o=.5){e.cyl(`wood`,t,n-.3,r,.035,.06,i+.3,{segs:7,tint:q.white,data:G(o,.6,.6,0)}),e.lathe(`hard`,t,n+i,r,[[0,0],[.05,.02],[.05,.06],[0,.09]],{segs:8,tint:q.brass,data:K(o,.2,.9,.35)});let s=e.toWorld(t,0,r),c=.55,l=Mn(10,3,(e,t)=>{let r=e/10*1.3,a=c*(1-.75*e/10);return{p:[r,n+i-.1-(t/3-.5)*a-c/2,0],n:[0,0,1],uv:[r,t/3*a]}}),u=e.frame.clone().invert().multiply(new Ie().makeTranslation(s.x,0,s.z));e.add(`flag`,l,u,a,e=>[o,e,s.x,s.z])}function $r(e,t,n,r,i){let a=Kn(t,n,.18,10);e.tube(`rope`,a,.006,{radial:3,tint:q.white,data:[r.next(),0,0,0]});let o=new B(n[0]-t[0],0,n[2]-t[2]).normalize(),s=Math.atan2(o.x,o.z)-Math.PI/2,c=r.int(3,5);for(let t=0;t<c;t++){let n=(t+.7)/(c+.6),o=a[Math.round(n*10)],l=r.range(.4,.75),u=r.range(.45,.8),d=Mn(3,4,(e,t)=>{let n=(e/3-.5)*l,r=-t/4*u;return{p:[n,r,Math.sin(e*1.9+t)*.02],n:[0,0,1],uv:[n+l/2,-r]}}),f=Un(o.x,o.y+.01,o.z,s),p=r.next();e.add(`cloth`,d,f,r.pick(i),(e,t)=>[p,Math.min(1,-t/.8),0,0])}}function ei(e){let t=[];for(let e=0;e<=6;e++){let n=e/6*.88;t.push([.25+.035*Math.sin(Math.PI*n/.88),n])}e.lathe(`wood`,0,0,0,t,{segs:14,rRef:.27,tint:[1,1,1],data:G(.3,.55,0,5)}),e.cyl(`wood`,0,.82,0,.255,.255,.01,{segs:14,capTop:!0,tint:[.95,.9,.85],data:G(.7,.6,0,6)});for(let t of[.08,.26,.62,.8]){let n=.25+.035*Math.sin(Math.PI*t/.88)+.004;e.cyl(`hard`,0,t-.025,0,n,n,.05,{segs:14,capTop:!1,tint:q.iron,data:K(.4,.45,.45,.55)})}}function ti(e){let t=.62,n=.42,r=.4,i=e=>G(e,.65,0,0);for(let a of[-1,1])for(let o of[-1,1])e.box(`wood`,a*(t/2-.02),r/2,o*(n/2-.02),.04,r,.04,{grain:1,data:i(.1+a*.2+o*.3)});for(let r=0;r<3;r++){let a=.07+r*.13;for(let t of[-1,1])e.box(`wood`,0,a,t*(n/2-.005),.6,.09,.012,{grain:0,data:i(.2+r*.1+t*.05)});for(let n of[-1,1])e.box(`wood`,n*(t/2-.005),a,0,.012,.09,.39999999999999997,{grain:2,data:i(.5+r*.1+n*.05)})}e.box(`wood`,0,.015,0,.59,.02,.39,{grain:0,data:i(.8)});for(let n=0;n<3;n++)e.box(`wood`,0,.39,-.13+n*.13,t,.018,.09,{grain:0,skip:8,data:i(.9+n*.1)})}function ni(e){let t=.9,n=e=>G(e,.8,0,0);for(let r of[-1,1])e.box(`wood`,0,.025,r*(.5/2-.02),t,.05,.04,{grain:0,data:n(.1+r*.1)});for(let t=0;t<5;t++)e.box(`wood`,0,.052,-.19+t*.095,.86,.012,.06,{grain:0,data:n(.3+t*.05)});for(let r of[-.9/2+.03,0,t/2-.03])e.torus(`wood`,r,.05,0,.24,.014,{rx:-Math.PI/2,rz:Math.PI/2,arc:Math.PI,radial:3,tubular:8,tint:[.9,.85,.8],data:n(.6+r)});for(let t=0;t<7;t++){let r=(t+.5)/7*Math.PI,i=.05+Math.sin(r)*.245,a=Math.cos(r)*.245;e.box(`wood`,0,i,a,.88,.012,.045,{grain:0,rx:-(r-Math.PI/2),data:n(.7+t*.05)})}for(let n of[-.9/2+.03,t/2-.03]){let t=[];for(let e=0;e<=10;e++){let r=e/10*Math.PI;t.push(new B(n,.05+Math.sin(r)*.24,Math.cos(r)*.24))}e.add(`net`,Rn(t,0,new B(0,0,1),new B(1,0,0)),new Ie,W(4876888),[.5,0,.035,0])}e.tube(`rope`,Kn([-.1,.3,0],[.1,.3,0],-.12,6),.01,{radial:4,tint:q.ropeBlue,data:[.3,0,0,0]})}var ri=class{constructor(e){this.target=e,this.protos={barrel:this._proto(ei),crate:this._proto(ti),trap:this._proto(ni)},this.counts={barrel:0,crate:0,trap:0},this._m=new Ie}_proto(e){let t=new Gn;return e(t),t}add(e,t,n,r,i=0,a=null,o=0,s=0){let c=this.protos[e],l=(this.counts[e]++*.6180339887+e.length*.137)%1*7;Un(t,n,r,i,o,s,this._m);for(let e in c.batches)this.target.batch(e).addBatch(c.batches[e],this._m,a,l)}get count(){let e=0;for(let t in this.counts)e+=this.counts[t];return e}build(){return[]}},ii=new B(0,1,0),J=(e,t,n)=>new B(e,t,n),ai=new B,oi=new B,si=new Fe(1,.68,.38);function ci(e,t,n,r){let i=Math.cos(r),a=Math.sin(r),o=(e,r)=>({x:t+e*i+r*a,z:n-e*a+r*i});return{toW:o,gAt:(t,n)=>{let r=o(t,n);return e.heightAt(r.x,r.z)}}}function li(e,t,n){let r=[];if(n<=1)return[(e+t)/2];for(let i=0;i<n;i++)r.push(e+(t-e)*i/(n-1));return r}function ui(e,t,n,r){return Rn([J(-e/2,0,r/2),J(e/2,0,r/2),J(e/2,t,r/2),J(0,n,r/2),J(-e/2,t,r/2)],r,J(1,0,0),J(0,0,1))}function di(e,t,n,r,i,a,o){let s=.085,c=.035,l=o.trim,u=()=>[t.next(),o.trimPaint,0,o.weather];if(e.box(`wood`,n-i/2-s/2,r+a/2,c/2,s,a+.02,c,{grain:1,skip:44,tint:l,data:u()}),e.box(`wood`,n+i/2+s/2,r+a/2,c/2,s,a+.02,c,{grain:1,skip:44,tint:l,data:u()}),e.box(`wood`,n,r+a+.06,.021500000000000002,i+2*s+.05,.12,.043000000000000003,{grain:0,skip:32,tint:l,data:u()}),e.box(`wood`,n,r+a+.13,.04,i+2*s+.1,.025,.075,{grain:0,tint:l,data:u()}),e.box(`wood`,n,r-.025,.045,i+2*s+.08,.045,.09,{grain:0,rx:.1,tint:l,data:u()}),o.closed){for(let s of[-1,1])e.box(`wood`,n+s*i/4,r+a/2,.018,i/2-.006,a,.03,{grain:0,tint:o.accent,data:[t.next(),o.paint,o.closedPattern??3,o.weather]});return null}e.box(`wood`,n,r+.03,.012,i,.06,.024,{grain:0,skip:35,tint:l,data:u()}),e.box(`wood`,n,r+a-.03,.012,i,.06,.024,{grain:0,skip:35,tint:l,data:u()}),e.box(`wood`,n,r+a/2,.016,i,.045,.03,{grain:0,skip:35,tint:l,data:u()}),e.box(`wood`,n-i/2+.025,r+a/2,.012,.05,a,.024,{grain:1,skip:44,tint:l,data:u()}),e.box(`wood`,n+i/2-.025,r+a/2,.012,.05,a,.024,{grain:1,skip:44,tint:l,data:u()}),e.box(`wood`,n,r+a/2,.01,.022,a-.1,.018,{grain:1,skip:44,tint:l,data:u()});let d=+!!t.chance(o.litChance??.6);if(e.part(`glass`,Ln(i-.05,a-.05),n,r+a/2,.004,{tint:o.curtain,data:[t.next(),0,d,0]}),o.shutters===`louver`||o.shutters===`board`){let c=i/2+.03,l=a+.05,u=o.shutters===`louver`?4:3;for(let d of[-1,1]){let f=n+d*(i/2+s),p=t.range(.02,.45);if(e.pushAt(f,0,.03,-d*p),e.box(`wood`,d*(c/2+.01),r+a/2,.016,c,l,.028,{grain:0,tint:o.accent,data:[t.next(),o.paint,u,o.weather]}),u===4){for(let n of[r+a/2-l/2+.035,r+a/2+l/2-.035])e.box(`wood`,d*(c/2+.01),n,.033,c,.06,.012,{grain:0,skip:32,tint:o.accent,data:[t.next(),o.paint,0,o.weather]});for(let n of[.03,c-.03])e.box(`wood`,d*(n+.01),r+a/2,.033,.055,l-.12,.012,{grain:1,skip:44,tint:o.accent,data:[t.next(),o.paint,0,o.weather]})}e.pop()}}else if(o.shutters===`bahama`){let c=i+2*s+.08,l=a+.12,u=r+a+.14,d=t.range(.45,.75);e.pushAt(n,u,.05,0,-d),e.box(`wood`,0,-l/2,.015,c,l,.03,{grain:0,tint:o.accent,data:[t.next(),o.paint,4,o.weather]}),e.box(`wood`,0,-l+.03,.035,c,.06,.015,{grain:0,tint:o.accent,data:[t.next(),o.paint,0,o.weather]}),e.pop();let f=u-Math.cos(d)*l,p=.05+Math.sin(d)*l;for(let i of[-1,1])e.rod(`wood`,[n+i*(c/2-.08),r-.02,.07],[n+i*(c/2-.08),f+.02,p-.02],.012,.012,{segs:4,data:G(t.next(),.8)})}return d?{x:n,y:r+a/2}:null}function fi(e,t,n,r,i){let a=.92,o=2.08,s=.09,c=i.trim,l=()=>[t.next(),i.trimPaint,0,i.weather];e.box(`wood`,n,r+o/2,.012,a,o,.045,{grain:1,tint:i.accent,data:[t.next(),i.paint,i.doorPattern??3,i.weather]}),e.box(`wood`,n-a/2-s/2,r+o/2+.02,.02,s,2.12,.04,{grain:1,tint:c,data:l()}),e.box(`wood`,n+a/2+s/2,r+o/2+.02,.02,s,2.12,.04,{grain:1,tint:c,data:l()}),e.box(`wood`,n,r+o+.1,.024,1.1+.06,.14,.048,{grain:0,tint:c,data:l()}),e.box(`wood`,n,r+o+.18,.045,1.1+.12,.025,.09,{grain:0,tint:c,data:l()}),e.box(`wood`,n,r+.015,.05,1.04,.03,.1,{grain:0,data:G(t.next(),.7)}),i.doorGlass&&(e.box(`wood`,n,r+1.55,.04,.56,.5,.012,{grain:0,tint:c,data:l()}),e.part(`glass`,Ln(.46,.4),n,r+1.55,.047,{tint:i.curtain,data:[t.next(),0,+!!t.chance(.5),0]}),e.box(`wood`,n,r+1.55,.049,.02,.4,.006,{grain:1,tint:c,data:l()})),e.lathe(`hard`,n+a/2-.1,r+.98,.035,[[0,0],[.012,0],[.012,.03],[.028,.045],[0,.065]],{segs:8,rx:Math.PI/2,tint:q.brass,data:K(t.next(),.1,.9,.35)})}function pi(e,t,n,r,i,a,o){let{B:s,colliders:c,rand:l}=e,u=.28,d=.2,f=t.gAt(n,r+.8),p=Math.max(1,Math.ceil((i-f)/d));f=t.gAt(n,r+p*u),p=Math.max(1,Math.ceil((i-f)/d)),f=Math.min(f,t.gAt(n,r+p*u));let m=(i-f)/p;for(let e=1;e<p;e++){let c=i-e*m,d=r+(e-.5)*u;s.box(`wood`,n,c-.02,d,a,.04,.30000000000000004,{grain:0,tint:o.stepTint||[1,1,1],data:G(l.next(),.75,o.stepPaint||0,0)});let f=Math.min(t.gAt(n,d),c-.1);t.addBoxL(n,(c+f-.4)/2,d,a/2,(c-f+.4)/2,.14500000000000002,{walkable:!0,solid:!0,tag:`stairs`})}let h=p*u;for(let e of[-1,1]){let c=n+e*(a/2+.025);s.beam(`wood`,[c,i-.1,r-.02],[c,f-.02,r+h+.05],.05,.24,{tint:o.trim,data:G(l.next(),.75,o.trimPaint*.8,0)}),p>=5&&(s.box(`wood`,c,f+.5,r+h-.1,.07,1.3,.07,{grain:1,tint:o.trim,data:G(l.next(),.75,o.trimPaint,0)}),s.beam(`wood`,[c,i+.9,r+.05],[c,f+.95,r+h-.1],.06,.05,{tint:o.trim,data:G(l.next(),.75,o.trimPaint,0)})),t.checks.push(t.worldPt(c,f-.02,r+h))}return{g:f,run:h,n:p}}function mi(e,t){let{B:n,terrain:r,colliders:i,rand:a,lights:o,checks:s}=e,{x:c,z:l,yaw:u,w:d,d:f}=t,{toW:p,gAt:m}=ci(r,c,l,u),h={toW:p,gAt:m,checks:s,worldPt:(e,t,n)=>{let r=p(e,n);return{x:r.x,y:t,z:r.z}},addBoxL:(e,t,n,r,a,o,s)=>{let c=p(e,n);return i.addBox(ai.set(c.x,t,c.z),oi.set(r,a,o),u,s)}},g=t.stories||1,_=t.storyH||(g>1?2.75:2.95),v=g*_,y=.14,b=t.porch||null,x=b?b.depth:0,S=b?Math.min(d,b.width||d):0,C=b&&b.offset||0,w=t.annex?t.annex.d??2.2:0,T=1/0,E=-1/0;for(let e=0;e<=4;e++)for(let t=0;t<=6;t++){let n=m((e/4-.5)*d,-f/2-w+t/6*(f+x+w));T=Math.min(T,n),E=Math.max(E,n)}let D=t.floorY??E+(t.clearance??.55),O=D+v,k={trim:t.trim,accent:t.accent,curtain:t.curtain||W(14207144),paint:t.paint??.7,trimPaint:Math.min(1,(t.paint??.7)+.16),weather:t.weather??.6,shutters:t.shutters||`louver`,doorGlass:!!t.doorGlass,litChance:t.litChance??.6,stepTint:t.porchPaint||null,stepPaint:t.porchPaint?.5:0},A=()=>[a.next(),k.paint,t.siding??1,k.weather],j=()=>[a.next(),k.trimPaint,0,k.weather],ee=(t.siding??1)===1?2:1;n.pushAt(c,0,l,u);let M=.24,N=t.foundation||`posts`;if(N===`stone`){let e=T-.35,r=D-M+.03-e,i=.32,o=t.plaster||W(15130575),c=()=>[a.next(),t.stoneStyle??1,0,0];n.box(`stone`,0,e+r/2,f/2-i/2+.03,d+.06,r,i,{grain:0,tint:o,data:c()}),n.box(`stone`,0,e+r/2,-f/2+i/2-.03,d+.06,r,i,{grain:0,tint:o,data:c()}),n.box(`stone`,d/2-i/2+.03,e+r/2,0,i,r,f-2*i+.06,{grain:2,tint:o,data:c()}),n.box(`stone`,-d/2+i/2-.03,e+r/2,0,i,r,f-2*i+.06,{grain:2,tint:o,data:c()});for(let[t,n]of[[-d/2,-f/2],[d/2,-f/2],[d/2,f/2],[-d/2,f/2],[0,f/2],[0,-f/2]])s.push(h.worldPt(t,e,n))}else{let e=N===`stilts`,r=Math.max(2,Math.ceil(d/2.1)+1),o=Math.max(2,Math.ceil(f/2.1)+1),c=li(-d/2+.14,d/2-.14,r),l=li(-f/2+.14,f/2-.14,o),u=[];for(let t=0;t<r;t++)for(let n=0;n<o;n++){let i=t===0||n===0||t===r-1||n===o-1;!i&&!e&&(t+n)%2||u.push([c[t],l[n],i])}for(let[r,o,c]of u){let l=m(r,o),u=D-M+.02;if(e){let e=l-.9;n.cyl(`wood`,r,e,o,.1,.12,u-e,{segs:8,rx:a.range(-.015,.015),rz:a.range(-.015,.015),tint:[.95,.92,.9],data:G(a.next(),a.range(.75,1))});let t=p(r,o);i.addCylinder(t.x,t.z,.14,e,u,{tag:`stilt`}),s.push({x:t.x,y:e,z:t.z})}else if(c||(t.clearance??.55)>.3){let e=l-.3;n.box(`wood`,r,(e+u)/2,o,.16,u-e,.16,{grain:1,data:G(a.next(),.85)}),n.box(`stone`,r,l-.06,o,.34,.26,.34,{grain:0,tint:W(13617336),data:[a.next(),0,0,0]}),s.push(h.worldPt(r,l-.19,o))}}if(e&&D-T>1.2){let e=D-M-.15;for(let[t,i,s,u]of[[c[0],l[0],c[r-1],l[0]],[c[0],l[o-1],c[r-1],l[o-1]],[c[0],l[0],c[0],l[o-1]],[c[r-1],l[0],c[r-1],l[o-1]]]){let r=m(t,i),o=m(s,u),c=Math.max(r,o)+.35;if(e-c<.8)continue;let l=i===u?0:t<0?-1:1,d=i===u?i<0?-1:1:0,f=.13;n.beam(`wood`,[t+l*f,e,i+d*f],[s+l*f,c,u+d*f],.045,.16,{data:G(a.next(),.9)}),n.beam(`wood`,[t+l*f*1.4,c,i+d*f*1.4],[s+l*f*1.4,e,u+d*f*1.4],.045,.16,{data:G(a.next(),.9)})}}}let te=D-M/2,P=t.rimRaw?[1,1,1]:k.trim,F=()=>[a.next(),t.rimRaw?0:k.trimPaint,0,k.weather];n.box(`wood`,0,te,f/2+.01,d+.08,M,.06,{grain:0,tint:P,data:F()}),n.box(`wood`,0,te,-f/2-.01,d+.08,M,.06,{grain:0,tint:P,data:F()}),n.box(`wood`,d/2+.01,te,0,.06,M,f+.02,{grain:2,tint:P,data:F()}),n.box(`wood`,-d/2-.01,te,0,.06,M,f+.02,{grain:2,tint:P,data:F()});let I=D+v/2;n.box(`wood`,0,I,f/2-y/2,d,v,y,{grain:0,tint:t.wall,data:A()}),n.box(`wood`,0,I,-f/2+y/2,d,v,y,{grain:0,tint:t.wall,data:A()}),n.box(`wood`,d/2-y/2,I,0,y,v,f-2*y,{grain:2,tint:t.wall,data:A()}),n.box(`wood`,-d/2+y/2,I,0,y,v,f-2*y,{grain:2,tint:t.wall,data:A()});for(let e of[-1,1])for(let t of[-1,1])n.box(`wood`,e*(d/2-.05),I,t*(f/2-.05),.135,v+.01,.135,{grain:1,tint:k.trim,data:j()});let ne=(e,t,r)=>{n.box(`wood`,0,e,f/2+r/2,d+.02,t,r,{grain:0,tint:k.trim,data:j()}),n.box(`wood`,0,e,-f/2-r/2,d+.02,t,r,{grain:0,tint:k.trim,data:j()}),n.box(`wood`,d/2+r/2,e,0,r,t,f+.02,{grain:2,tint:k.trim,data:j()}),n.box(`wood`,-d/2-r/2,e,0,r,t,f+.02,{grain:2,tint:k.trim,data:j()})};ne(O-.1,.2,.025),g>1&&ne(D+_,.16,.03);let re=t.roof||`gable`,ie=t.roofMat===`thatch`,ae=t.pitch??(ie?.68:.44),L=Math.tan(ae),oe=.12,se=ie?.28:.06,ce=t.ovE??(ie?.6:.45),le=t.ovR??(ie?.45:.32),ue=ie?`thatch`:`roofMetal`,de=ie?[1,1,1]:t.roofColor||W(10831151),fe=()=>ie?[a.next(),t.thatchAge??.4,0,0]:[a.next(),t.rust??.4,+!!t.galv,0],pe=(e,t)=>n.slab(ue,e,se,{uDir:t.normalize(),up:ii,tint:de,data:fe()}),me=se/Math.cos(ae),he=O,R=null,ge=(e,t,r,i,a,o)=>{ie||n.beam(`wood`,[e,t-.1,r],[i,a-.1,o],.032,.2,{tint:k.trim,data:j()})},_e=(e,t,r,i,o,s,c)=>{let l=Math.floor((c-s)/.6);for(let u=0;u<=l;u++){let d=s+(c-s)*u/Math.max(1,l);n.beam(`wood`,[d,i-me-.055,e-r*.08],[d,o-me-.055,t-r*.05],.05,.1,{data:G(a.next(),.7)})}},z=(e,r,i,o)=>{let s=oe+o/2*L-.03;return n.part(`wood`,ui(o,.09,s,y),e,O,r,{ry:i,tint:t.wall,data:[a.next(),k.paint,ee,k.weather]}),s},ve=(e,t,r,i)=>{n.pushAt(0,0,e,i);let o=r+.45;n.box(`wood`,0,o,.02,.5,.5,.04,{grain:0,tint:k.trim,data:j()}),n.box(`wood`,0,o,.03,.38,.38,.03,{grain:0,tint:k.accent,data:[a.next(),k.paint,4,k.weather]}),n.pop()},ye=(e,r,i)=>{if(ie){n.rod(`thatch`,[e.x,e.y-.06,e.z],[r.x,r.y-.06,r.z],.2,.2,{segs:8,tint:[.9,.88,.85],data:[a.next(),(t.thatchAge??.4)+.2,0,0]});return}let o=.2,s=o*Math.tan(ae*.85);for(let c of[-1,1]){let l=i.clone().multiplyScalar(c*o),u=[J(e.x,e.y+.02,e.z),J(r.x,r.y+.02,r.z),J(r.x+l.x,r.y+.02-s,r.z+l.z),J(e.x+l.x,e.y+.02-s,e.z+l.z)];n.slab(`roofMetal`,u,.01,{up:ii,uDir:l.clone().normalize().negate().setY(.3),tint:de,data:[a.next(),(t.rust??.4)+.2,+!!t.galv,0]})}},be=b&&g===1&&re!==`gableFront`;if(re===`gable`){let e=d/2+le,t=O+oe+f/2*L,n=f/2+ce,r=O+oe-ce*L;pe([J(-e,r,n),J(e,r,n),J(e,t,0),J(-e,t,0)],J(0,t-r,-n)),pe([J(e,r,-n),J(-e,r,-n),J(-e,t,0),J(e,t,0)],J(0,t-r,n)),ye(J(-e,t,0),J(e,t,0),J(0,0,1));for(let i of[-1,1])z(i*(d/2-y/2),0,Math.PI/2,f),ge(i*(e-.016),r,n,i*(e-.016),t,0),ge(i*(e-.016),r,-n,i*(e-.016),t,0);ge(-e,r,n-.016,e,r,n-.016),ge(-e,r,-n+.016,e,r,-n+.016),ie||(_e(f/2,n,1,O+oe,r,-d/2+.1,d/2-.1),_e(-f/2,-n,-1,O+oe,r,-d/2+.1,d/2-.1)),he=t+.2,R={y:t,axis:`x`,ta:L,yF:r,zf:n}}else if(re===`gableFront`){let e=f/2+le,n=O+oe+d/2*L,r=d/2+ce,i=O+oe-ce*L;pe([J(r,i,e),J(r,i,-e),J(0,n,-e),J(0,n,e)],J(-r,n-i,0)),pe([J(-r,i,-e),J(-r,i,e),J(0,n,e),J(0,n,-e)],J(r,n-i,0)),ye(J(0,n,-e),J(0,n,e),J(1,0,0));for(let a of[-1,1])z(0,a*(f/2-y/2),a>0?0:Math.PI,d)>1&&!t.noVent&&ve(f/2*a,a,O,a>0?0:Math.PI),ge(r,i,a*(e-.016),0,n,a*(e-.016)),ge(-r,i,a*(e-.016),0,n,a*(e-.016));ge(r-.016,i,-e,r-.016,i,e),ge(-r+.016,i,-e,-r+.016,i,e),he=n+.2,R={y:n,axis:`z`,ta:L,yF:i,xe:r}}else{let e=ce,r=O+oe+f/2*L,i=O+oe-e*L,o=d/2+e,s=f/2+e,c=Math.max(0,(d-f)/2);c>.02?(pe([J(-o,i,s),J(o,i,s),J(c,r,0),J(-c,r,0)],J(0,r-i,-s)),pe([J(o,i,-s),J(-o,i,-s),J(-c,r,0),J(c,r,0)],J(0,r-i,s)),ye(J(-c,r,0),J(c,r,0),J(0,0,1))):(pe([J(-o,i,s),J(o,i,s),J(0,r,0)],J(0,r-i,-s)),pe([J(o,i,-s),J(-o,i,-s),J(0,r,0)],J(0,r-i,s))),pe([J(o,i,s),J(o,i,-s),J(c,r,0)],J(-o+c,r-i,0)),pe([J(-o,i,-s),J(-o,i,s),J(-c,r,0)],J(o-c,r-i,0));for(let e of[-1,1])for(let l of[-1,1]){let u=[e*o,i+.02,l*s],d=[e*c,r+.02,0];ie?n.rod(`thatch`,[u[0],u[1]-.05,u[2]],[d[0],d[1]-.05,d[2]],.14,.17,{segs:6,tint:[.9,.88,.85],data:[a.next(),(t.thatchAge??.4)+.2,0,0]}):n.rod(`roofMetal`,u,d,.045,.045,{segs:6,tint:de,data:[a.next(),(t.rust??.4)+.2,+!!t.galv,0]})}ge(-o,i,s-.016,o,i,s-.016),ge(-o,i,-s+.016,o,i,-s+.016),ge(o-.016,i,-s,o-.016,i,s),ge(-o+.016,i,-s,-o+.016,i,s),ie||(_e(f/2,s,1,O+oe,i,-d/2+.1,d/2-.1),_e(-f/2,-s,-1,O+oe,i,-d/2+.1,d/2-.1)),he=r+.2,R={y:r,axis:`x`,ta:L,yF:i,zf:s}}if(ie){let e=(e,r,i,o,s,c,l)=>{let u=Math.hypot(i-e,o-r),d=Math.max(4,Math.round(u/.05)),f=Mn(d,1,(t,n)=>{let a=t/d,f=Math.abs(Math.sin(t*12.9898+e*78.233+r*37.719)*43758.5453)%1,p=.04+.16*f*f*(t%2?1:.6),m=e+(i-e)*a,h=r+(o-r)*a,g=n===0?s-se*.95-p:s-se*.3,_=n===0?.05:0;return{p:[m+c*_,g,h+l*_],n:[c,.2,l],uv:[n===0?-p:.2,a*u]}});n.add(`thatch`,f,new Ie,[.95,.92,.88],[a.next(),(t.thatchAge??.4)+.1,0,0])};if(re===`gable`){let t=d/2+le,n=f/2+ce,r=O+oe-ce*L;e(-t,n,t,n,r,0,1),e(t,-n,-t,-n,r,0,-1)}else if(re===`gableFront`){let t=f/2+le,n=d/2+ce,r=O+oe-ce*L;e(n,t,n,-t,r,1,0),e(-n,-t,-n,t,r,-1,0)}else{let t=d/2+ce,n=f/2+ce,r=O+oe-ce*L;e(-t,n,t,n,r,0,1),e(t,-n,-t,-n,r,0,-1),e(t,n,t,-n,r,1,0),e(-t,-n,-t,n,r,-1,0)}}let xe=t.winW??.86,Se=t.winH??1.2,Ce=t.doorX??0,we=[],Te=(e,t,n=1.9)=>{let r=Math.max(1,Math.floor((e-.9)/n)),i=[];for(let n=0;n<r;n++){let a=-e/2+e*(n+.5)/r;t.every(e=>Math.abs(a-e)>1.05)&&i.push(a)}return i},Ee=[{L:d,fx:0,fz:f/2,ry:0,front:!0},{L:d,fx:0,fz:-f/2,ry:Math.PI},{L:f,fx:d/2,fz:0,ry:Math.PI/2},{L:f,fx:-d/2,fz:0,ry:-Math.PI/2}],De=(t.roof||`gable`)===`gableFront`?-f*.25:0;for(let e=0;e<4;e++){let r=Ee[e];n.pushAt(r.fx,0,r.fz,r.ry);for(let i=0;i<g;i++){let o=D+i*_,s;s=r.front?i===0?Te(r.L,[Ce]):Te(r.L,[]):e===1?Te(r.L,[],2.3):Te(r.L,e===2&&t.chimney===1?[-De]:e===3&&t.chimney===-1?[De]:[],2.2),!r.front&&t.fewWindows&&s.length>1&&(s=[s[Math.floor(a.next()*s.length)]]);for(let e of s){let i=a.chance(t.closedChance??.12),s=di(n,a,e,o+.88,xe,Se,{...k,closed:i,closedPattern:k.shutters===`louver`?4:3});s&&r.front&&we.push(n.toWorld(s.x,s.y,.35))}}if(r.front&&(fi(n,a,Ce,D,k),t.lantern!==!1)){let e=Dr(n,Ce+.78,D+1.95,0,a.next());o.push({position:e,color:si.clone(),intensity:3.5,kind:`lantern`})}n.pop()}we.length&&o.push({position:we[0],color:new Fe(1,.62,.32),intensity:1.6,kind:`window`});let B=t.porchPaint||null;if(b){let r=D-.05,i=f/2,o=f/2+x,c=C-S/2,l=C+S/2,u=Math.max(2,Math.floor(x/.145));for(let e=0;e<u;e++){let t=i+.01+(e+.5)*(x-.01)/u;n.box(`wood`,C+a.range(-.012,.012),r-.02,t,S+.06,.04,.13,{grain:0,ry:a.range(-.004,.004),tint:B||[1,1,1],data:G(a.next(),a.range(.55,.9),B?.68:0,0)})}n.box(`wood`,C,r-.15,o-.03,S+.08,.22,.06,{grain:0,tint:P,data:F()});for(let e of[c,l])n.box(`wood`,e+(e<C?.03:-.03),r-.15,(i+o)/2,.06,.22,x,{grain:2,tint:P,data:F()});for(let e of li(c+.1,l-.1,Math.max(2,Math.ceil(S/2.2)+1))){let t=m(e,o-.12),i=r-.26;i-t>.05&&(n.box(`wood`,e,(i+t-.3)/2,o-.12,.14,i-t+.3,.14,{grain:1,data:G(a.next(),.85)}),s.push(h.worldPt(e,t-.3,o-.12)))}let d=t.porchPitch??.26,p=ie?.24:.06,v;if(g>1)v=D+_-.02;else if(!be)v=O-.03;else{let e=ce,t=O+oe-e*L-(ie?se/Math.cos(ae)+.16:.22);v=Math.min(O-.03,t-.03+e*Math.tan(d))}let y=o+.32,w=v-(y-i)*Math.tan(d),E=o-.12,A=v-(E-i)*Math.tan(d)-p/Math.cos(d)-.005,ee=.18,M=A-ee,N=c-.22,te=l+.22,I=ie?`thatch`:`roofMetal`;if(n.slab(I,[J(N,w,y),J(te,w,y),J(te,v,i),J(N,v,i)],p,{up:ii,uDir:J(0,v-w,i-y).normalize(),tint:de,data:fe()}),!ie)n.box(`wood`,C,w-.1,y-.016,te-N,.18,.032,{grain:0,tint:k.trim,data:j()}),n.box(`wood`,C,v-.02,i+.03,te-N,.06,.05,{grain:0,tint:k.trim,data:j()});else{let e=Math.round((te-N)/.07),r=Mn(e,1,(t,n)=>{let r=t/e,i=Math.abs(Math.sin(t*12.9898+N*78.233)*43758.5453)%1,a=.04+.13*i*i*(t%2?1:.6),o=N+(te-N)*r;return{p:[o,n===0?w-p-a:w-p*.3,y+(n===0?.04:0)],n:[0,.2,1],uv:[n===0?-a:.2,o]}});n.add(`thatch`,r,new Ie,[.95,.92,.88],[a.next(),(t.thatchAge??.4)+.1,0,0])}n.box(`wood`,C,A-ee/2,E,S+.1,ee,.12,{grain:0,tint:k.trim,data:j()});let ne=li(c+.08,l-.08,Math.max(2,Math.ceil(S/2.6)+1));for(let e of ne){n.box(`wood`,e,(r+M)/2,E,.12,M-r,.12,{grain:1,tint:k.trim,data:j()}),n.box(`wood`,e,r+.05,E,.16,.1,.16,{grain:0,tint:k.trim,data:j()}),n.box(`wood`,e,M-.03,E,.16,.06,.16,{grain:0,tint:k.trim,data:j()});for(let t of[-1,1])e<=c+.1&&t<0||e>=l-.1&&t>0||n.beam(`wood`,[e+t*.04,M-.34,E],[e+t*.36,M-.02,E],.05,.06,{tint:k.trim,data:j()})}let re=b.stairX??Ce,le=b.rail||`balusters`,ue=(e,t,i,a)=>{let o=Math.hypot(i-e,a-t);if(o<.2)return;n.beam(`wood`,[e,r+.86,t],[i,r+.86,a],.1,.045,{tint:k.trim,data:j()}),n.beam(`wood`,[e,r+.13,t],[i,r+.13,a],.07,.045,{tint:k.trim,data:j()});let s=(i-e)/o,c=(a-t)/o;if(le===`balusters`){let i=Math.floor(o/.12);for(let a=1;a<i;a++){let l=a/i;n.box(`wood`,e+s*o*l,r+.495,t+c*o*l,.034,.71,.034,{grain:1,skip:12,tint:k.trim,data:j()})}}else{let i=Math.max(1,Math.round(o/1.1));for(let a=0;a<i;a++){let l=a/i,u=(a+1)/i,d=[e+s*o*l,t+c*o*l],f=[e+s*o*u,t+c*o*u];n.beam(`wood`,[d[0],r+.16,d[1]],[f[0],r+.83,f[1]],.035,.07,{tint:k.trim,data:j()}),n.beam(`wood`,[d[0],r+.83,d[1]],[f[0],r+.16,f[1]],.03,.07,{tint:k.trim,data:j()})}}h.addBoxL((e+i)/2,r+.55,(t+a)/2,Math.abs(s)>.5?o/2:.06,.55,Math.abs(s)>.5?.06:o/2,{tag:`porchRail`})},pe=re-.68,me=re+.68;if(t.railNet&&pe-c>1){let e=c+.2,i=pe-.12-e,o=Mn(10,8,(t,n)=>{let a=t/10,o=n/8,s=e+a*i,c=Math.sin(a*17+o*2)*.035,l=o<.35,u=l?(.35-o)/.35:(o-.35)/.65;return{p:[s,r+.9-u*(l?.35:.78)-Math.sin(a*Math.PI)*.06*u,E+(l?-.05-u*.05:.06+u*.1)+c*u],n:[0,.3,l?-1:1],uv:[a*i,o*1.2]}}),s=a.next();n.add(`net`,o,new Ie,t.railNet,(e,t)=>[s,Math.min(1,Math.max(0,r+.9-t))*.5,.04,0])}ue(c+.08,E,pe,E),ue(me,E,l-.08,E),ue(c+.08,i+.08,c+.08,E),ue(l-.08,i+.08,l-.08,E);for(let e of[pe,me])n.box(`wood`,e,r+.5,E,.1,1,.1,{grain:1,tint:k.trim,data:j()});let R=pi(e,h,re,o,r,1.2,{...k,trim:k.trim}),ge=Math.min(T,R.g);h.addBoxL(C,(r+ge-.5)/2,(i+o)/2,S/2,(r-ge+.5)/2,x/2,{walkable:!0,solid:!0,tag:`porch`}),he=Math.max(he,v),t.porchBench!==!1&&hi(n,a,re>C?c+1.1:l-1.1,r,i+.45,k)}else{let t=D-.04,r=1.5;for(let e=0;e<7;e++)n.box(`wood`,Ce,t-.02,f/2+.02+(e+.5)*1/7,r,.04,1/7-.012,{grain:0,data:G(a.next(),.8)});let i=m(Ce,f/2+1);for(let e of[-1,1])n.box(`wood`,Ce+e*(r/2-.06),(t+i-.3)/2,f/2+1-.06,.12,t-i+.3,.12,{grain:1,data:G(a.next(),.85)}),s.push(h.worldPt(Ce+e*(r/2-.06),i-.3,f/2+1-.06));let o=pi(e,h,Ce,f/2+1,t,1.1,k);h.addBoxL(Ce,(t+Math.min(i,o.g)-.4)/2,f/2+1/2,r/2,(t-Math.min(i,o.g)+.4)/2,1/2,{walkable:!0,solid:!0,tag:`stoop`});let c=D+2.5;n.slab(ue,[J(Ce-.85,c-.22,f/2+.75),J(Ce+.85,c-.22,f/2+.75),J(Ce+.85,c,f/2),J(Ce-.85,c,f/2)],ie?.14:.04,{up:ii,uDir:J(0,.22,-.75).normalize(),tint:de,data:fe()});for(let e of[-1,1])n.beam(`wood`,[Ce+e*.75,c-.5,f/2+.02],[Ce+e*.75,c-.2,f/2+.65],.05,.07,{tint:k.trim,data:j()})}if(t.stovepipe&&R){let e=R.axis===`x`?d*.22:-d*.22,t=R.axis===`x`?-f*.22:f*.18,r=R.axis===`x`?R.y-Math.abs(t)*L:R.y-Math.abs(e)*L,i=K(a.next(),.75,.6,.55);n.cyl(`hard`,e,r-.3,t,.08,.08,R.y-r+1,{segs:10,capTop:!1,tint:W(3814962),data:i}),n.cyl(`hard`,e,R.y+.72,t,.02,.2,.14,{segs:10,capBot:!0,tint:W(3814962),data:i}),n.cyl(`hard`,e,r-.02,t,.1,.2,.08,{segs:10,tint:W(3814962),data:i})}if(t.chimney){let e=t.chimney*(d/2+.36),r=re===`gableFront`?-f*.25:0,i=m(e,r),o=re===`gable`?R.y+.7:R.y+.3,c=o-(i-.3);n.box(`stone`,e,i-.3+c/2,r,.72,c,.82,{grain:0,tint:W(14209216),data:[a.next(),2,0,0]}),n.box(`stone`,e,o+.04,r,.84,.08,.94,{grain:0,tint:W(13156528),data:[a.next(),0,0,0]}),n.cyl(`stone`,e,o+.08,r,.1,.12,.3,{segs:8,tint:W(11037258),data:[a.next(),1,0,0]}),s.push(h.worldPt(e,i-.3,r)),h.addBoxL(e,i+c/2-.3,r,.36,c/2,.41,{tag:`chimney`})}if(t.antenna&&R){let e=R.axis===`x`?-d*.3:0,t=R.axis===`x`?0:-f*.3,r=K(a.next(),.5,.8,.4);n.rod(`hard`,[e,R.y-.1,t],[e,R.y+2.4,t],.025,.02,{segs:6,tint:q.galv,data:r});for(let[i,a]of[[2.2,1.2],[1.9,1],[1.6,.8]])n.rod(`hard`,[e,R.y+i,t-a/2],[e,R.y+i,t+a/2],.008,.008,{segs:4,tint:q.galv,data:r});n.rod(`hard`,[e,R.y+2.25,t],[e+.9,R.y+2.25,t],.012,.012,{segs:4,tint:q.galv,data:r})}if(t.gutter&&!ie&&R&&R.axis===`x`){let t=R.zf+.06,r=R.yF-.12,o=d/2+le,s=K(a.next(),.55,.8,.4);n.rod(`hard`,[-o+.1,r,-t],[o-.1,r,-t],.06,.06,{segs:8,capTop:!0,tint:q.galv,data:s});let c=o-.25;n.rod(`hard`,[c,r,-t],[c,m(c,-t)+.95,-t],.04,.04,{segs:6,tint:q.galv,data:s});let l=p(c,-t-.05);e.inst.add(`barrel`,l.x,m(c,-t-.05)-.02,l.z,a.range(0,6),[.9,.85,.8]),i.addCylinder(l.x,l.z,.32,m(c,-t)-.1,m(c,-t)+.9,{tag:`barrel`})}if(t.annex){let e=t.annex,r=Math.min(d-.6,e.w??d*.62),i=w,o=e.x??0,c=-f/2,l=-f/2-i,u=.3,p=ie?.22:.05,v;if(g>1)v=D+_-.02;else if(re===`gableFront`)v=O-.03;else{let e=O+oe-ce*L-(ie?se/Math.cos(ae)+.16:.22);v=Math.min(O-.03,e-.03+ce*Math.tan(u))}let b=l-.3,x=v-(c-b)*Math.tan(u),S=p/Math.cos(u)+.01,C=v-(c-l)*Math.tan(u)-S,E=C-D,A=e.wall||t.wall,ee=Math.max(.3,k.paint-.12),N=()=>[a.next(),ee,t.siding??1,Math.min(1,k.weather+.1)];n.box(`wood`,o,D+E/2,l+y/2,r,E,y,{grain:0,tint:A,data:N()});for(let e of[-1,1]){let t=o+e*r/2,u=[J(t,D,c-.01),J(t,D,l),J(t,C,l),J(t,v-S,c-.01)];n.slab(`wood`,u,y,{up:J(e,0,0),uDir:J(0,0,-e),tint:A,data:N()}),n.box(`wood`,t-e*.05,D+E/2,l+.05,.13,E+.01,.13,{grain:1,tint:k.trim,data:j()});let d=o+e*(r/2-.12),f=l+.12,p=m(d,f);n.box(`wood`,d,(p-.3+D-M)/2,f,.15,D-M-p+.3,.15,{grain:1,data:G(a.next(),.85)}),s.push(h.worldPt(d,p-.3,f)),n.box(`wood`,t+e*.02,te,(c+l)/2,.06,M,i,{grain:2,tint:P,data:F()})}n.box(`wood`,o,te,l-.02,r+.08,M,.06,{grain:0,tint:P,data:F()}),n.box(`wood`,o,C-.08,l-.012,r,.16,.025,{grain:0,tint:k.trim,data:j()});let I=o-r/2-.22,ne=o+r/2+.22;n.slab(ue,[J(I,x,b),J(ne,x,b),J(ne,v,c),J(I,v,c)],p,{up:ii,uDir:J(0,v-x,c-b).normalize(),tint:de,data:fe()}),ie||n.box(`wood`,o,x-.09,b+.016,ne-I,.16,.03,{grain:0,tint:k.trim,data:j()}),n.pushAt(o,0,l,Math.PI),di(n,a,0,D+1,.7,.85,{...k,closed:a.chance(.25),closedPattern:3}),n.pop(),h.addBoxL(o,(T-.3+v)/2,(c+l)/2,r/2+.05,(v-T+.3)/2,i/2,{tag:`house`})}if(t.buoys){let e=t.buoys;n.pushAt(e*(d/2+.02),0,0,e*Math.PI/2),Hr(n,[-f/2+.5,D+2.3,.05],[f/2-.9,D+2.3,.05],Math.max(3,Math.floor(f/.8)),a,.3),n.pop()}if(n.pop(),t.tank){let e=p(t.tank*(d/2+1.25),-f/4),o=r.heightAt(e.x,e.z);Xr(n,e.x,o,e.z,a.next(),a.chance(.6)),i.addBox(ai.set(e.x,o+1.5,e.z),oi.set(.75,1.5,.75),0,{tag:`tank`}),s.push({x:e.x,y:o-.2,z:e.z})}if(t.woodpile){let e=p(-t.woodpile*(d/2+.45),-f/4);Zr(n,e.x,r.heightAt(e.x,e.z),e.z,u+Math.PI/2,a),i.addBox(ai.set(e.x,r.heightAt(e.x,e.z)+.3,e.z),oi.set(.3,.3,.6),u,{tag:`woodpile`})}let Oe=T-.3;return h.addBoxL(0,(Oe+he)/2,0,d/2+.06,(he-Oe)/2,f/2+.06,{tag:`house`}),{floorY:D,roofTop:he,footprint:{x:c,z:l,r:Math.hypot(d,f+Math.max(x,w)*2)/2+.8,kind:`building`}}}function hi(e,t,n,r,i,a){let o=()=>G(t.next(),.8,a.trimPaint*.8,0);for(let t=0;t<2;t++)e.box(`wood`,n,r+.43,i-.06+t*.13,1.3,.035,.11,{grain:0,tint:a.accent,data:o()});for(let t of[-.55,.55])e.box(`wood`,n+t,r+.21,i,.06,.42,.3,{grain:1,tint:a.accent,data:o()});e.box(`wood`,n,r+.72,i-.17,1.3,.12,.03,{grain:0,rx:-.12,tint:a.accent,data:o()});for(let t of[-.55,.55])e.box(`wood`,n+t,r+.6,i-.15,.05,.36,.03,{grain:1,rx:-.12,tint:a.accent,data:o()})}function gi(e,t){let{B:n,terrain:r,colliders:i,rand:a,lights:o,checks:s}=e,{x:c,z:l,yaw:u}=t,d=t.w??5.4,f=t.d??7.2,{toW:p,gAt:m}=ci(r,c,l,u),h=(e,t,n,r,a,o,s)=>{let c=p(e,n);i.addBox(ai.set(c.x,t,c.z),oi.set(r,a,o),u,s)},g=1/0,_=-1/0;for(let e=0;e<=4;e++)for(let t=0;t<=4;t++){let n=m((e/4-.5)*d,(t/4-.5)*f);g=Math.min(g,n),_=Math.max(_,n)}let v=_+2.7,y=t.wall||W(10467760),b=t.paint??.55,x=e=>[a.next(),b,e,.8];n.pushAt(c,0,l,u);let S=[-d/2+.09,d/2-.09],C=li(-f/2+.09,f/2-.09,4);for(let e of S)for(let t of C){let r=m(e,t);n.box(`wood`,e,(r-.5+v)/2,t,.18,v-r+.5,.18,{grain:1,data:G(a.next(),.9)}),s.push({...p(e,t),y:r-.5})}let w=g-.15,T=v-w;n.box(`wood`,0,w+T/2,-f/2+.05,d,T,.08,{grain:0,tint:y,data:x(2)});for(let e of[-1,1])n.box(`wood`,e*(d/2-.05),w+T/2,0,.08,T,f-.1,{grain:2,tint:y,data:x(2)});h(0,w+T/2,-f/2+.05,d/2,T/2,.08,{tag:`boathouse`});for(let e of[-1,1])h(e*(d/2-.05),w+T/2,0,.08,T/2,f/2,{tag:`boathouse`});n.box(`wood`,0,v-.14,f/2-.09,d,.28,.16,{grain:0,data:G(a.next(),.85)});let E=Math.tan(.5),D=.1,O=v+D+d/2*E,k=.4,A=f/2+.45,j=d/2+k,ee=v+D-k*E,M=()=>[a.next(),.75,0,0],N=t.roofColor||W(7176070);n.slab(`roofMetal`,[J(j,ee,A),J(j,ee,-A),J(0,O,-A),J(0,O,A)],.05,{up:ii,uDir:J(-j,O-ee,0).normalize(),tint:N,data:M()}),n.slab(`roofMetal`,[J(-j,ee,-A),J(-j,ee,A),J(0,O,A),J(0,O,-A)],.05,{up:ii,uDir:J(j,O-ee,0).normalize(),tint:N,data:M()});for(let e of[-1,1])n.part(`wood`,ui(d,.07,D+d/2*E-.03,.08),0,v,e*(f/2-.05),{ry:e>0?0:Math.PI,tint:y,data:x(2)});n.box(`wood`,0,O-.14,0,.1,.18,f+.8,{grain:2,data:G(a.next(),.8)});for(let e of li(-f/2+.3,f/2-.3,5)){for(let t of[-1,1])n.beam(`wood`,[0,O-.12,e],[t*(d/2+k-.05),ee-.1,e],.05,.12,{data:G(a.next(),.75)});n.box(`wood`,0,v-.05,e,d-.1,.1,.07,{grain:0,data:G(a.next(),.8)})}let te=m(.3,0);Gr(n,.35,te+.28,.1,0,{seed:a.next(),hull:W(14275263),bottom:W(3104634),trim:W(3104634),length:4.2});for(let e of[-1.1,1.2])n.box(`wood`,.35,te+.12,e,1.1,.24,.14,{grain:0,data:G(a.next(),.9)});h(.35,te+.5,.1,.8,.5,2.2,{tag:`boat`}),Ur(n,[-d/2+.12,m(-d/2+.2,-1.5)+.4,-1.6],[-d/2+.12,m(-d/2+.2,-1.5)+2.55,-1.35],a.next(),W(12729134)),Ur(n,[-d/2+.12,m(-d/2+.2,-1)+.4,-.9],[-d/2+.12,m(-d/2+.2,-1)+2.55,-.7],a.next(),W(12729134));let P=d/2-.45,F=m(P,-1.5);for(let e=0;e<3;e++)n.box(`wood`,P-.2+e*.2,F+.9,-1.5,.19,.05,2,{grain:2,data:G(a.next(),.7)});for(let e of[-2.4,-.6])for(let t of[P-.25,P+.25])n.box(`wood`,t,F+.43,e,.07,.9,.07,{grain:1,data:G(a.next(),.8)});jr(n,P,F+.925,-2.1,W(14211280),a.next()),Pr(n,P,F+.925,-1.2,{species:`mullet`,len:.4,ry:1.9,sag:.15,jaw:.2,wet:.6,cloudy:.6,seed:a.next()}),h(P,F+.45,-1.5,.35,.45,1,{tag:`bench`});let I=Mn(10,8,(e,t)=>{let n=e/10,r=t/8,i=-.2+n*2.4,a=Math.sin(n*Math.PI)*.35*r;return{p:[-d/2+.16+Math.sin(n*12+r*3)*.03,v-.35-r*1.6+a*.3,i+Math.sin(r*5)*.05],n:[1,0,0],uv:[n*2.4,r*1.6]}});n.add(`net`,I,new Ie,W(5208682),(e,t)=>[.3,Math.min(1,Math.max(0,(v-.35-t)/1.6))*.4,.04,0]);let ne=Er(n,0,O-.25,.8,a.next());o.push({position:n.toWorld(ne[0],ne[1],ne[2]),color:si.clone(),intensity:3,kind:`lantern`});for(let e of[-.55,1.25]){let t=f/2-.3,r=f/2+6.5,i=m(e,t),o=m(e,r);n.beam(`wood`,[e,i+.04,t],[e,o+.02,r],.14,.12,{data:G(a.next(),.95)});for(let i of li(t+.5,r-.3,5)){let t=m(e,i);n.box(`wood`,e+.35,t-.02,i,1.1,.09,.16,{grain:0,data:G(a.next(),.95)})}}n.pop(),Qr(n,p(-d/2-.6,f/2-.3).x,m(-d/2-.6,f/2-.3),p(-d/2-.6,f/2-.3).z,5.5,W(3108784),a.next());{let e=p(-d/2-.6,f/2-.3);i.addCylinder(e.x,e.z,.08,m(-d/2-.6,f/2-.3)-.3,m(-d/2-.6,f/2-.3)+5.5,{tag:`flagpole`})}return{footprint:{x:c,z:l,r:Math.hypot(d,f)/2+1,kind:`building`}}}function _i(e,t){let{B:n,terrain:r,colliders:i,rand:a,lights:o,checks:s}=e,{x:c,z:l,yaw:u}=t,d=3.4,f=2.4,{toW:p,gAt:m}=ci(r,c,l,u),h=(e,t,n,r,a,o,s)=>{let c=p(e,n);i.addBox(ai.set(c.x,t,c.z),oi.set(r,a,o),u,s)};n.pushAt(c,0,l,u);let g=m(0,0),_=g+2.55;for(let e of[-3.4/2,d/2])for(let t of[-2.4/2,f/2]){let r=m(e,t);n.cyl(`wood`,e,r-.4,t,.065,.075,_-r+.45,{segs:7,data:G(a.next(),.9)});let o=p(e,t);i.addCylinder(o.x,o.z,.1,r-.4,_,{tag:`stall`}),s.push({x:o.x,y:r-.4,z:o.z})}for(let e of[-2.4/2,f/2])n.rod(`wood`,[-3.4/2-.2,_,e],[1.9,_,e],.06,.06,{segs:6,data:G(a.next(),.85)});let v=Math.tan(.62),y=2.2,b=1.7,x=1/2,S=_+.08,C=S+b*v,w=()=>[a.next(),.5,0,0],T=.2;n.slab(`thatch`,[J(-2.2,S,b),J(y,S,b),J(x,C,0),J(-.5,C,0)],T,{up:ii,uDir:J(0,C-S,-1.7).normalize(),data:w()}),n.slab(`thatch`,[J(y,S,-1.7),J(-2.2,S,-1.7),J(-.5,C,0),J(x,C,0)],T,{up:ii,uDir:J(0,C-S,b).normalize(),data:w()}),n.slab(`thatch`,[J(y,S,b),J(y,S,-1.7),J(x,C,0)],T,{up:ii,uDir:J(-1.7000000000000002,C-S,0).normalize(),data:w()}),n.slab(`thatch`,[J(-2.2,S,-1.7),J(-2.2,S,b),J(-.5,C,0)],T,{up:ii,uDir:J(1.7000000000000002,C-S,0).normalize(),data:w()}),n.rod(`thatch`,[-.55,C-.04,0],[.55,C-.04,0],.15,.15,{segs:7,data:[a.next(),.7,0,0]});let E=g+.92;for(let e=0;e<4;e++)n.box(`wood`,0,E,f/2-.55+e*.13-.2,3.1999999999999997,.045,.12,{grain:0,data:G(a.next(),.75)});for(let e of[-1.45,d/2-.25])for(let t of[f/2-.3,f/2-.85])n.box(`wood`,e,g+.45,t,.07,.9,.07,{grain:1,data:G(a.next(),.8)});n.box(`wood`,0,g+.5,f/2-.26,3.1,.6,.03,{grain:0,tint:W(5941152),data:[a.next(),.55,3,.7]}),h(0,g+.5,f/2-.55,d/2-.05,.5,.35,{tag:`stall`});let D=new yr(et(Math.floor(a.next()*4294967296)));for(let e=1;e<58;e++)a.next();let O=[{bx:-1.05,bed:`ice`,fish:[[`redSnapper`,.4],[`redSnapper`,.36],[`yellowtail`,.36],[`redSnapper`,.38],[`yellowtail`,.34]]},{bx:0,bed:`leaf`,fish:[[`parrot`,.42],[`grunt`,.3],[`grunt`,.28],[`parrot`,.38],[`grunt`,.3]]},{bx:1.05,bed:`ice`,fish:[[`jack`,.4],[`mullet`,.36],[`jack`,.38]],lobsters:2}],k=f/2-.58;for(let e of O){let{bx:t}=e;n.lathe(`wood`,t,E+.02,k,[[0,0],[.21,0],[.21,0],[.3,.16],[.315,.17],[.29,.165],[.2,.03],[0,.03]],{segs:14,tint:W(13215338),data:G(D.next(),.2,0,5)});let r=E+.05,i=r;if(e.bed===`ice`)Fr(n,t,E+.12,k,.25,D.next()),i=E+.15;else{for(let e=0;e<4;e++){let i=e*Math.PI/2+D.range(-.3,.3);Ir(n,t+Math.cos(i)*.02,r+.004+e*.002,k+Math.sin(i)*.02,-i,.36,D.next(),.5)}i=r+.02}e.fish.forEach(([e,r],a)=>{let o=a*2.4+D.range(-.4,.4),s=D.range(0,.07);Pr(n,t+Math.cos(o)*s,i+Math.floor(a/2)*.04,k+Math.sin(o)*s,{species:e,len:r,ry:o+(a%2?Math.PI:0)+D.range(-.3,.3),rx:D.range(-.12,.12),rz:D.range(-.1,.1),flip:D.chance(.3),sag:D.range(.35,.8)*(D.chance(.5)?1:-1),curl:D.range(-.25,.15),jaw:D.range(.15,.5),cloudy:D.range(.2,.6),blood:D.range(.3,1),seed:D.next()})});for(let r=0;r<(e.lobsters||0);r++){let e=r*Math.PI+.6;Lr(n,t+Math.cos(e)*.09,i+.07,k+Math.sin(e)*.1,e+Math.PI*.5,.26,D.next(),D.range(-.15,.15))}}for(let e of[-.52,.52]){Ir(n,e-.22,E+.025,.6,D.range(-.12,.12),.44,D.next());for(let t=0;t<3;t++)Pr(n,e+D.range(-.04,.04),E+.035+t*.012,.56+t*.05,{species:D.pick([`grunt`,`yellowtail`,`mullet`]),len:D.range(.2,.26),ry:D.range(-.4,.4)+(t%2?Math.PI:0),sag:D.range(-.4,.4),jaw:D.range(.1,.4),seed:D.next()})}for(let[e,t,r,i]of[[-1.42,`mahi`,.9,`tail`],[-.9,`redSnapper`,.46,`gill`],[-.45,`grouper`,.62,`tail`],[.05,`barracuda`,.95,`tail`],[.52,`tuna`,.58,`tail`],[.95,`redSnapper`,.42,`gill`],[1.4,`yellowtail`,.4,`gill`]]){let a={species:t,len:r,pose:i,ry:D.range(-.15,.15),sag:D.range(-.2,.2),curl:D.range(-.25,.25),jaw:i===`tail`?D.range(.35,.6):D.range(.1,.3),cloudy:D.range(.2,.5),blood:D.range(.4,1),seed:D.next()};if(i===`tail`){let t=_-.2-D.range(0,.08);Rr(n,[e,_-.05,f/2],[e,t,f/2],D.next(),.012+r*.01),Pr(n,e,t,f/2,a)}else Pr(n,e,zr(n,e,_,f/2,.06,D.next()),f/2,a)}let A=Er(n,0,_-.02,-2.4/2,a.next());o.push({position:n.toWorld(A[0],A[1],A[2]),color:si.clone(),intensity:3,kind:`lantern`}),n.pop();for(let[t,n]of[[-1.3,-.4],[-.7,-.6],[1.2,-.5]]){let r=p(t,n);e.inst.add(`crate`,r.x,m(t,n),r.z,u+a.range(-.3,.3),[a.range(.85,1.05),.95,.9])}return{footprint:{x:c,z:l,r:Math.hypot(d,f)/2+1.2,kind:`building`}}}function vi(e,t){let{B:n,terrain:r,colliders:i,rand:a,checks:o}=e,{x:s,z:c,yaw:l}=t,u=t.w??1.9,d=t.d??1.7,{toW:f,gAt:p}=ci(r,s,c,l),m=1/0,h=-1/0;for(let[e,t]of[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]]){let n=p(e*u/2,t*d/2);m=Math.min(m,n),h=Math.max(h,n)}let g=h+.22,_=2.3,v=1.95,y=.05,b=t.wall||W(10135456),x=t.paint??.45,S=e=>[a.next(),x,e,.9];n.pushAt(s,0,c,l);for(let e of[-1,1])for(let t of[-1,1]){let r=e*(u/2-.05),i=t*(d/2-.05),s=p(r,i),c=g+(t>0?_:v);n.box(`wood`,r,(s-.3+c)/2,i,.1,c-s+.3,.1,{grain:1,data:G(a.next(),.9)}),o.push({...f(r,i),y:s-.3})}let C=g-m+.1;n.box(`wood`,0,g-C/2+_/2,d/2-y/2,u,_+C,y,{grain:0,tint:b,data:S(2)}),n.box(`wood`,0,g-C/2+v/2,-d/2+y/2,u,v+C,y,{grain:0,tint:b,data:S(2)});for(let e of[-1,1]){let t=e*u/2,r=[J(t,g-C,d/2-y),J(t,g-C,-d/2+y),J(t,g+v,-d/2+y),J(t,g+_,d/2-y)];n.slab(`wood`,r,y,{up:J(e,0,0),uDir:J(0,0,-e),tint:b,data:S(2)})}let w=t.door||W(2981754);n.box(`wood`,.15,g+.92,d/2+.012,.8,1.8,.03,{grain:1,tint:w,data:[a.next(),.55,3,.8]}),n.beam(`wood`,[-.2,g+.25,d/2+.035],[.5,g+1.55,d/2+.035],.02,.1,{tint:w,data:[a.next(),.55,0,.8]});for(let e of[.3,1.5])n.box(`hard`,-.13,g+e,d/2+.03,.25,.04,.01,{tint:q.iron,data:K(a.next(),.8,.5,.6)});let T=[J(-u/2-.2,g+v+.02,-d/2-.25),J(u/2+.2,g+v+.02,-d/2-.25),J(u/2+.2,g+_+.08,d/2+.3),J(-u/2-.2,g+_+.08,d/2+.3)];n.slab(`roofMetal`,T,.04,{up:ii,uDir:J(0,.34999999999999987,d+.55).normalize(),tint:t.roof||W(9067072),data:[a.next(),.8,+!!t.galv,0]}),n.pop();let E=f(0,0);return i.addBox(ai.set(E.x,(m-.3+g+_)/2,E.z),oi.set(u/2+.05,(g+_-m+.3)/2,d/2+.05),l,{tag:`shed`}),{floorY:g,roofTop:g+_+.1,footprint:{x:s,z:c,r:Math.hypot(u,d)/2+.6,kind:`building`}}}var yi=new B,bi=new B;function xi(e,n,r={}){let{B:i,terrain:a,colliders:o,rand:s,lights:c,checks:l}=e,u=r.width??1.8,d=r.lift??.26,f=new t(n.map(e=>new B(e[0],0,e[1])),!1,`centripetal`),p=f.getLength(),m=.2,h=Math.floor(p/m),g=[];for(let e=0;e<=h;e++){let t=e/h,n=f.getPointAt(t),r=f.getTangentAt(t);r.y=0,r.normalize();let i=-r.z,o=r.x,s=-1/0,c=1/0;for(let e of[-u/2-.1,-u/4,0,u/4,u/2+.1]){let t=a.heightAt(n.x+i*e,n.z+o*e);s=Math.max(s,t),c=Math.min(c,t)}g.push({p:n,tan:r,nx:i,nz:o,g:s,gLow:c,yaw:Math.atan2(r.x,r.z)})}let _=g.map((e,t)=>{let n=-1/0;for(let e=Math.max(0,t-4);e<=Math.min(h,t+4);e++)n=Math.max(n,g[e].g);return n+d}).slice();for(let e=0;e<3;e++){let e=_.slice();for(let t=0;t<=h;t++){let n=0,r=0;for(let e=Math.max(0,t-6);e<=Math.min(h,t+6);e++)n+=_[e],r++;e[t]=Math.max(n/r,g[t].g+.12)}_=e}if(r.startY!==void 0)for(let e=0;e<=Math.min(h,12);e++){let t=e/12;_[e]=Math.max(g[e].g+.1,r.startY*(1-t)+_[e]*t)}for(let e=0;e<=h;e++){let t=g[e],n=_[Math.max(0,e-1)],r=(_[Math.min(h,e+1)]-n)/(m*(Math.min(h,e+1)-Math.max(0,e-1))),a=s.chance(.05);i.box(`wood`,t.p.x+s.range(-.02,.02)*t.nx,_[e]-.021-s.range(0,.005),t.p.z+s.range(-.02,.02)*t.nz,u+s.range(-.04,.03),.042,.182,{grain:0,skip:8,ry:t.yaw+s.range(-.01,.01),rx:-Math.atan(r),tint:a?[1.06,1,.93]:((e,t)=>[e*(1+t),e,e*(1-t)])(s.range(.86,1.08),s.range(-.01,.04)),data:G(s.next(),a?.35:s.range(.6,1),0,7)})}for(let e=0;e<h;e+=6){let t=Math.min(h,e+6);for(let n of[-u/2+.18,u/2-.18]){let r=g[e],a=g[t];i.beam(`wood`,[r.p.x+r.nx*n,_[e]-.042-.07,r.p.z+r.nz*n],[a.p.x+a.nx*n,_[t]-.042-.07,a.p.z+a.nz*n],.08,.14,{extend:.06,data:G(s.next(),.85)})}}for(let e=0;e<=h;e+=9){let t=g[e];for(let n of[-u/2+.18,u/2-.18]){let r=t.p.x+t.nx*n,o=t.p.z+t.nz*n,c=a.heightAt(r,o),u=_[e]-.18;u-c>-.05&&(i.box(`wood`,r,(u+c-.3)/2,o,.11,u-c+.3,.11,{grain:1,ry:t.yaw,data:G(s.next(),.9)}),l.push({x:r,y:c-.3,z:o}))}}for(let e=0;e<h;e+=6){let t=Math.min(h,e+6);for(let n of[-1,1]){let r=n*(u/2+.01),a=g[e],o=g[t];i.beam(`wood`,[a.p.x+a.nx*r,_[e]-.1,a.p.z+a.nz*r],[o.p.x+o.nx*r,_[t]-.1,o.p.z+o.nz*r],.03,.12,{extend:.03,data:G(s.next(),.8)})}}for(let e=0;e<h;e+=5){let t=Math.min(h,e+5),n=g[e],r=g[t],i=-1/0,a=1/0;for(let n=e;n<=t;n++)i=Math.max(i,_[n]),a=Math.min(a,g[n].gLow);let s=(n.p.x+r.p.x)/2,c=(n.p.z+r.p.z)/2,l=Math.hypot(r.p.x-n.p.x,r.p.z-n.p.z),d=a-.3;o.addBox(yi.set(s,(i+d)/2,c),bi.set(u/2,(i-d)/2,l/2+.02),Math.atan2(r.p.x-n.p.x,r.p.z-n.p.z),{walkable:!0,solid:!0,tag:`boardwalk`})}let v=r.lightEvery??60,y=1;for(let e=Math.floor(v*.4);e<h-10;e+=v){let t=g[e],n=y*(u/2+.2),r=t.p.x+t.nx*n,d=t.p.z+t.nz*n,f=a.heightAt(r,d),p=kr(i,r,f-.25,d,s.next());c.push({position:p,color:new Fe(1,.7,.4),intensity:2.5,kind:`pathLight`}),o.addCylinder(r,d,.1,f-.25,f+.95,{tag:`pathLight`}),l.push({x:r,y:f-.25,z:d}),y=-y}return{samples:g,deck:_,length:p,width:u}}var Si=z.pier,Ci=2.75,Y={x:Si.x,zStart:Si.zStart,zEnd:Si.zEnd,deck:Si.deckHeight,width:Si.width,halfW:Si.width/2,headZ0:Si.zEnd-Si.headDepth,headX0:Si.x-Si.headWidth/2,headX1:Si.x+Si.headWidth/2,plankT:.055,pileR:.15,pileOff:Si.width/2+.17,stringerH:.22,capH:.26},wi=new B,Ti=new B;function Ei({B:e,terrain:t,colliders:n,rand:r,lights:i,inst:a,signB:o=null,hang:s=null}){let c=Y.x,l=Y.deck,u=Y.halfW,d=Y.zStart,f=Y.headZ0,p=Y.zEnd,m=Y.headX0,h=Y.headX1,g=Y.plankT,_=l-g,v=_-Y.stringerH,y=v-Y.capH,b=(e,n)=>t.heightAt(e,n),x=(e=.6,t=.95)=>G(r.next(),r.range(e,t),0,0),S=()=>{let e=r.range(.84,1.1),t=r.next();t<.1?e*=r.range(.7,.82):t>.94&&(e*=r.range(1.1,1.2));let n=r.range(-.02,.06);return[e*(1+n),e,e*(1-n*1.2)]},C=()=>[r.range(1.04,1.1),r.range(.98,1.02),r.range(.9,.95)],w={lamps:[],bollards:[],hung:[]},T=(e,t,r,i,a,o,s)=>n.addBox(wi.set(e,t,r),Ti.set(i,a,o),0,s),E=(t,i,a,o={})=>{let s=b(t,i),c=s-1.5,u=o.r??Y.pileR*r.range(.84,1.16),d=a>l,f=a-c,p=d?.008:.028,m=G(r.next(),r.range(.8,1),0,0),h=r.range(-p,p),g=r.range(-p,p);if(e.cyl(`wood`,t,c,i,u*r.range(.86,.95),u*1.06,f,{segs:10,capTop:!d||!!o.flatTop,rx:h,rz:g,tint:S(),data:m}),!d&&r.chance(.18)&&a-s>2.5){let n=r.range(0,Math.PI*2),o=u+.08,l=t+Math.cos(n)*o,d=i+Math.sin(n)*o,f=Math.max(s-.5,c),p=a-r.range(.05,.4);e.cyl(`wood`,l,f,d,.075,.085,p-f,{segs:7,rx:r.range(-.01,.01),rz:r.range(-.01,.01),tint:C(),data:G(r.next(),r.range(.2,.45),0,0)});for(let a of[.6,p-.3])a<f+.2||e.cyl(`hard`,(t+l)/2,a,(i+d)/2,.012,.012,o+.1,{segs:5,rx:Math.PI/2,ry:-n+Math.PI/2,tint:q.iron,data:K(r.next(),.95,.4,.7)})}if(!d&&r.chance(.1)){let n=0+r.range(.7,1.4);for(let a=0;a<3;a++)e.torus(`rope`,t,n+a*.035,i,u+.02,.018,{rx:r.range(-.08,.08),radial:5,tubular:14,tint:r.chance(.5)?q.rope:q.ropeDark,data:[r.next(),.8,0,0]})}else!d&&r.chance(.05)&&e.torus(`hard`,t,0+r.range(.3,.9),i,u+.2,.1,{rx:r.range(-.25,.25),rz:r.range(-.2,.2),radial:6,tubular:14,tint:q.rubber,data:K(r.next(),0,0,.85)});return d&&!o.flatTop&&e.cyl(`wood`,t,a,i,u*.5,u*.93,.07,{segs:10,tint:S(),data:m}),n.addCylinder(t,i,u+.02,c,a,{tag:`pile`}),{bottom:c,g:s}},D=(t,n,i,a)=>{e.cyl(`hard`,t,n,i,.022,.026,.022,{segs:5,rx:a*Math.PI/2,tint:q.iron,data:K(r.next(),.85,.4,.6)})},O=(t,n,r,i)=>{let a=Y.pileR+.05;for(let o of[-1,1]){e.box(`wood`,(n+r)/2,y+Y.capH/2,t+o*a,r-n,Y.capH,.09,{grain:0,tint:S(),data:x(.7,.95)});for(let e of i)D(e,y+Y.capH/2,t+o*(a+.045),o)}T((n+r)/2,y+Y.capH/2,t,(r-n)/2,Y.capH/2,a+.05,{tag:`pierCap`})},k=(t,n,i,a)=>{let o=y-.12,s=Math.max(a+.35,o-4.2);if(o-s<.9)return;let c=Y.pileR+.035,l=r.next(),u=()=>r.range(-.18,.18),d=()=>r.chance(.2)?{tint:C(),data:G(r.next(),r.range(.25,.5),0,0)}:{tint:S(),data:x(.8,1)};l>.12&&e.beam(`wood`,[t,o+u(),i+c],[n,s+u(),i+c],.05,r.range(.17,.22),d()),l<.84&&e.beam(`wood`,[t,s+u(),i-c],[n,o+u(),i-c],.05,r.range(.17,.22),d()),r.chance(.25)&&e.beam(`wood`,[t-.1,s+.3,i+c+.05],[n+.1,s+.3+r.range(-.06,.06),i+c+.05],.05,.18,{tint:S(),data:x(.85,1)})},A=[],j=d+.35,ee=f+.25,M=Math.round((ee-j)/3);for(let e=0;e<=M;e++)A.push(j+e*(ee-j)/M);let N=A.length-1,te={"-1":[9,10,20],1:[14,15,26]},P=(e,t)=>t>=1&&t<N&&!te[e].includes(t);for(let t=0;t<A.length;t++){let n=A[t];for(let e of[-1,1]){let r=c+e*Y.pileOff,i=P(e,t)||P(e,t-1)||t===0||t===N,a=v;i?a=l+(t===0?3:.95):t%3==1&&(a=l+.45),E(r,n,a,{flatTop:i&&t!==0,r:t===0?.17:void 0})}if(t!==N){O(n,c-Y.pileOff-.3,c+Y.pileOff+.3,[c-Y.pileOff,c+Y.pileOff]);let e=Math.min(b(c-Y.pileOff,n),b(c+Y.pileOff,n));k(c-Y.pileOff,c+Y.pileOff,n,e)}if(t<N&&t%2==0){let i=A[t+1];for(let t of[-1,1]){let a=c+t*(Y.pileOff+Y.pileR+.03),o=Math.max(b(c+t*Y.pileOff,n),b(c+t*Y.pileOff,i)),s=y-.2,l=Math.max(o+.4,s-3.2);if(s-l>.9&&r.chance(.85)){let t=r.chance(.3);e.beam(`wood`,[a,t?l:s,n+.25+r.range(0,.2)],[a,t?s:l,i-.25-r.range(0,.2)],.05,r.range(.17,.22),{tint:S(),data:x(.8,1)})}}}}let F=[-1.2,-.42,.42,1.2];for(let t=0;t<N;t++){let n=t===0?d+.02:A[t],r=A[t+1];for(let t of F)e.box(`wood`,c+t,_-Y.stringerH/2,(n+r)/2,.1,Y.stringerH,r-n+.04,{grain:2,tint:S(),data:x(.7,.95)})}function I(t,n,i,a){if(r.chance(a?.006:.012))return;let o=r.chance(.07),s=o?r.range(.25,.45):r.range(.55,1),u=o?C():S(),d=r.range(.198,.206),f=r.range(0,.014)+(r.chance(.08)?r.range(.006,.016):0),p=r.range(-.06,.05),m=r.range(-.05,.06),h=t-i/2+p,_=t+i/2+m,v=()=>({grain:0,ry:r.range(-.012,.012),rx:r.range(-.022,.022),rz:r.range(-.006,.006),tint:u}),y=e=>a?0:-(1+(c-e)),b=n+r.range(-.004,.004);if(!o&&r.chance(.05)){let t=r.range(h+.4,_-.4);e.box(`wood`,(h+t-.01)/2,l-g/2-f,b,t-h-.01,g,d,{...v(),data:G(r.next(),s,y(h),7)}),e.box(`wood`,(t+.012+_)/2,l-g/2-f-.004,b+r.range(-.004,.004),_-t-.012,g,d*r.range(.92,1),{...v(),data:G(r.next(),s,y(t+.012),7)});return}e.box(`wood`,(h+_)/2,l-g/2-f,b,_-h,g,d,{...v(),data:G(r.next(),s,y(h),7)})}let ne=.215,re=Math.floor((f-d)/ne);for(let e=0;e<re;e++)I(c,d+(e+.5)*(f-d)/re,Y.width,!1);T(c,l-.04,(d+f)/2,u,.04,(f-d)/2,{walkable:!0,solid:!0,tag:`pierDeck`});let ie=l+.95;for(let t=0;t<N;t++)for(let n of[-1,1]){if(!P(n,t))continue;let i=A[t],a=A[t+1],o=c+n*Y.pileOff,s=a-i,u=r.chance(.12);e.box(`wood`,o+r.range(-.01,.01),ie+.022+r.range(-.012,.01),(i+a)/2,.2,.045,s+.16,{grain:2,rx:r.range(-.006,.006),rz:r.range(-.01,.01),tint:u?C():S(),data:u?G(r.next(),.3,0,0):x(.7,1)});let d=o-n*(Y.pileR+.03),f=r.next();if(f>.04){let t=f<.1?r.range(.15,.35):0,n=r.chance(.5);e.beam(`wood`,[d,l+.48+r.range(-.012,.012)-(n?t:0),i-.05],[d,l+.48+r.range(-.012,.012)-(n?0:t),a+.05],.05,.14,{tint:S(),data:x(.7,1)})}T(o,l+.55,(i+a)/2,.09,.55,s/2,{tag:`pierRail`})}for(let[t,a]of[[3,-1],[8,1],[13,-1],[18,1],[23,-1],[28,1]]){if(t>=N)continue;let o=c+a*(u-.1),d=A[t]+.32,f=s?Di(e,s,w,o,l,d,-a*Math.PI/2,3.1,r.next()):Or(e,o,l,d,-a*Math.PI/2,3.1,r.next());i.push({position:f,color:new Fe(1,.72,.42),intensity:5,kind:`lantern`}),w.lamps.push(f),n.addCylinder(o,d,.1,l,l+3.2,{tag:`lampPost`})}{let t=A[0],n=l+Ci,a=()=>G(r.next(),.7,.6,0),u=W(15722972),d=W(3116940),f=W(14711391);e.box(`wood`,c,n,t,Y.width+1.1,.24,.16,{grain:0,tint:u,data:a()}),e.box(`wood`,c,n+.2,t,Y.width+1.35,.06,.22,{grain:0,tint:u,data:a()});for(let r of[-1,1])e.beam(`wood`,[c+r*(Y.pileOff-.12),n-.62,t],[c+r*(Y.pileOff-.62),n-.1,t],.1,.09,{tint:u,data:a()});let p=o||e,m=n-.52;w.signPivot=new B(c,n-.12,t+.02),p.box(`wood`,c,m,t+.02,1.9,.52,.05,{grain:0,tint:d,data:G(r.next(),.6,.72,6)}),p.box(`wood`,c,m,t+.02,1.98,.6,.03,{grain:0,tint:u,data:a()});for(let e of[-.7,.7])p.rod(`hard`,[c+e,m+.26,t+.02],[c+e,n-.12,t+.02],.008,.008,{segs:4,tint:q.iron,data:K(r.next(),.6,.6,.5)});for(let e of[1,-1]){let n=t+.02+e*.032,i=[];for(let e=0;e<14;e++){let t=e/14*Math.PI*2;i.push(new B(c-.1+Math.cos(t)*.5,m+Math.sin(t)*.17,n))}p.slab(`wood`,i,.01,{up:new B(0,0,e),uDir:new B(1,0,0),tint:f,data:G(r.next(),.6,.75,0)}),p.slab(`wood`,[new B(c+.36,m,n),new B(c+.72,m+.2,n),new B(c+.66,m,n),new B(c+.72,m-.2,n)].slice(0,3),.01,{up:new B(0,0,e),tint:f,data:G(r.next(),.6,.75,0)}),p.slab(`wood`,[new B(c+.36,m,n),new B(c+.66,m,n),new B(c+.72,m-.2,n)],.01,{up:new B(0,0,e),tint:f,data:G(r.next(),.6,.75,0)}),p.cyl(`hard`,c-.42,m+.04,n+e*.006,.035,.035,.008,{segs:8,rx:e*Math.PI/2,tint:q.black,data:K(r.next(),0,0,.4)})}for(let a of[-1,1]){let o=c+a*(Y.pileOff+.3),l=t-.07,u;if(s)e.torus(`hard`,o,n-.125,l,.02,.005,{rx:Math.PI/2,radial:3,tubular:6,tint:q.iron,data:K(.5,.35,.5,.45)}),u=Oi(s,w,new B(o,n-.12,l),r.next(),.9,.1);else{let t=Er(e,o,n-.12,l,r.next(),.9);u=new B(t[0],t[1],t[2])}i.push({position:u,color:new Fe(1,.72,.42),intensity:4,kind:`lantern`})}T(c,n,t,Y.width/2+.6,.15,.1,{tag:`pierArch`})}{let t=l-b(c,d-.7),n=Math.max(2,Math.ceil(t/.22)),r=t/n,i=.32,a=(n-1)*i;for(let t=1;t<n;t++){let n=l-t*r,a=d-(t-.5)*i;for(let t of[-.078,.078])e.box(`wood`,c,n-.024,a+t,Y.width-.1,.048,.15,{grain:0,tint:S(),data:x(.5,.9)});let o=b(c,a);T(c,(n+o-.4)/2,a,u,(n-o+.4)/2,.165,{walkable:!0,solid:!0,tag:`pierStep`})}for(let t of[-1,1]){let n=c+t*(u-.04),r=b(n,d-a-.2);e.beam(`wood`,[n,l-.12,d+.15],[n,r-.05,d-a-.25],.07,.26,{tint:S(),data:x(.7,.95)})}w.stepFoot=new B(c,b(c,d-a-.3),d-a-.3)}let ae=[f+.25,(f+p)/2,p-.25],L=[];for(let e=0;e<5;e++)L.push(m+.3+e*(h-m-.6)/4);for(let e=0;e<3;e++){let t=ae[e],n=[];for(let r=0;r<5;r++){let i=L[r];if(e===0&&r===2)continue;let a=(e===0||e===2||r===0)&&(r!==4||e!==1);E(i,t,a?l+.95:v,{flatTop:a}),n.push(i)}e===0&&n.push(c-Y.pileOff,c+Y.pileOff),O(t,m-.08,h+.08,n);for(let n=0;n<4;n++){if(e===0&&(n===1||n===2))continue;let r=Math.min(b(L[n],t),b(L[n+1],t));k(L[n],L[n+1],t,r)}}for(let t=m+.25;t<h-.1;t+=.78)e.box(`wood`,t,_-Y.stringerH/2,(f+p)/2,.1,Y.stringerH,p-f-.05,{grain:2,tint:S(),data:x(.7,.95)});let oe=Math.floor((p-f)/ne);for(let e=0;e<oe;e++){let t=f+(e+.5)*(p-f)/oe,n=[m],r=m+2.1+e%3*1.45;for(;r<h-1.2;)n.push(r),r+=4.35;n.push(h);for(let e=0;e<n.length-1;e++){let r=n[e]+.004,i=n[e+1]-.004;I((r+i)/2,t,i-r-.1,!0)}}T(c,l-.04,(f+p)/2,(h-m)/2,.04,(p-f)/2,{walkable:!0,solid:!0,tag:`pierDeck`});let se=(t,n,r,i)=>{let a=Math.hypot(r-t,i-n),o=Math.abs(r-t)>Math.abs(i-n),s=(t+r)/2,c=(n+i)/2;e.box(`wood`,s,ie+.022,c,o?a+.16:.2,.045,o?.2:a+.16,{grain:o?0:2,tint:S(),data:x(.65,.9)}),e.box(`wood`,s,l+.48,c,o?a:.05,.14,o?.05:a,{grain:o?0:2,tint:S(),data:x(.65,.95)}),T(s,l+.55,c,o?a/2:.09,.55,o?.09:a/2,{tag:`pierRail`})};for(let e=0;e<4;e++)se(L[e],ae[2],L[e+1],ae[2]);se(L[0],ae[0],L[0],ae[1]),se(L[0],ae[1],L[0],ae[2]),se(L[0],ae[0],L[1],ae[0]),se(L[1],ae[0],c-Y.pileOff,ae[0]),se(c+Y.pileOff,ae[0],L[3],ae[0]),se(L[3],ae[0],L[4],ae[0]);let ce=h;for(let t of[34.3,38.7]){let i=ce-.45;br(e,i,l,t,r.next()),wr(e,i,l+.36,t,.155,null,r.next()),Cr(e,i-.75,l,t+(t<36?.35:-.35),.08,.3,4,r.next()),n.addCylinder(i,t,.22,l,l+.5,{tag:`bollard`}),w.bollards.push(new B(i,l+.45,t))}xr(e,ce-.22,l,36.5,Math.PI/2,r.next()),w.bollards.push(new B(ce-.22,l+.1,36.5));for(let t of[33.75,36,37.35,39.25])Sr(e,ce,l-.04,t,0,r.range(.65,.85),r.next());{let t=35.1,i=ce+.07,a=l+.85,o=q.galv,s=K(r.next(),.45,.85,.4);for(let n of[-1,1]){let r=t+n*.24;e.rod(`hard`,[i,-2.2,r],[i,a-.15,r],.024,.024,{segs:7,tint:o,data:s});let c=[];for(let e=0;e<=6;e++){let t=e/6*Math.PI;c.push(new B(i-.25+Math.cos(t)*.25,a-.15+Math.sin(t)*.15,r))}e.tube(`hard`,c,.024,{radial:6,tint:o,data:s}),e.rod(`hard`,[i-.5,a-.15,r],[i-.5,l,r],.024,.024,{segs:7,tint:o,data:s}),e.box(`hard`,i-.5,l+.004,r,.12,.008,.12,{tint:o,data:s}),e.box(`hard`,i-.1,y+.12,r,.2,.05,.03,{tint:o,data:s})}let c=[];for(let t=-1.9500000000000002;t<l-.1;t+=.3)e.rod(`hard`,[i,t,34.86],[i,t,35.34],.018,.018,{segs:6,tint:o,data:s}),c.push(t);for(let e of c)e<-.4||n.addBox(wi.set(i+.25,e-.15,t),Ti.set(.27,.15,.3),0,{walkable:!0,solid:!1,tag:`ladder`});w.ladder=new B(i,l,t)}Ar(e,52.4,l,p-.95,0,1.7,r.next()),T(52.4,l+.45,p-1,.85,.45,.3,{tag:`bench`}),Tr(e,55.8,l+.58,ae[2]+.12,0,r.next()),Br(e,58.3,l,p-.9,0,r.next()),T(58.3,l+.45,p-.9,.7,.45,.35,{tag:`table`}),jr(e,59.3,l,p-.75,q.blue,r.next());for(let[t,n]of[[56.55,.35],[56.9,.28]]){let i=[t,l+.01,ae[2]-.25],a=[t+.25,l+2.6,ae[2]+2.6*Math.tan(n)];e.rod(`hard`,i,a,.016,.005,{segs:5,tint:W(2763306),data:K(r.next(),0,.3,.35)}),e.cyl(`hard`,t+.02,l+.35,ae[2]-.18,.04,.04,.05,{segs:8,rz:Math.PI/2,capBot:!0,tint:q.galv,data:K(r.next(),0,.8,.35)})}let le=(e,t,n,i)=>a.add(`crate`,e,t,n,i,[r.range(.85,1.1),r.range(.85,1.05),r.range(.82,1)]);le(49.25,l,34.35,.05),le(49.25,l,34.8,-.04),le(49.95,l,34.55,1.57),le(49.3,l+.4,34.55,.2),T(49.55,l+.4,34.6,.55,.4,.45,{tag:`crates`});let ue=(e,t,n,i)=>a.add(`trap`,e,t,n,i,[r.range(.85,1.05),r.range(.85,1),r.range(.8,.95)]);ue(50.1,l,38.55,.02),ue(50.1,l,39.1,-.03),ue(51.05,l,38.6,.05),ue(50.3,l+.31,38.8,.12),ue(50.5,l+.31,38.75,1.2),T(50.55,l+.35,38.8,.75,.35,.5,{tag:`traps`}),a.add(`barrel`,48.75,l,36.1,.3,[.9,.85,.8]),a.add(`barrel`,49.4,l,36.75,1.1,[1.05,1,.95]),n.addCylinder(48.75,36.1,.32,l,l+.9,{tag:`barrel`}),n.addCylinder(49.4,36.75,.32,l,l+.9,{tag:`barrel`}),Hr(e,[m+.12,ie+.02,34],[m+.12,ie+.02,35.9],4,r,.22),Hr(e,[m+.12,ie+.02,37.1],[m+.12,ie+.02,38.9],3,r,.18);for(let[t,a,o]of[[m+.55,p-.55,3*Math.PI/4],[h-.6,p-.55,-3*Math.PI/4],[m+.55,f+.6,Math.PI/4]]){let c=s?Di(e,s,w,t,l,a,o,3.1,r.next()):Or(e,t,l,a,o,3.1,r.next());i.push({position:c,color:new Fe(1,.72,.42),intensity:5,kind:`lantern`}),w.lamps.push(c),n.addCylinder(t,a,.1,l,l+3.2,{tag:`lampPost`})}jr(e,c+.9,l,-21.3,q.white,r.next()),jr(e,c-.95,l,12.6,q.orange,r.next()),Cr(e,c+.85,l,-33,.07,.24,3,r.next(),q.ropeDark),Cr(e,c-.85,l,21.5,.06,.22,4,r.next());for(let[t,n]of[[-47.3,1],[-15.4,-1],[27.8,1]]){let i=c+n*(u-.18);xr(e,i,l,t,0,r.next()),wr(e,i,l+.06,t,.08,[c+n*(u+.35),l-1.4,t+r.range(-.4,.4)],r.next())}return a.add(`crate`,c-.95,l,-3.1,1.4,[.9,.85,.8]),a.add(`crate`,c-.92,l+.4,-3.05,1.2,[1,.95,.9]),n.addBox(wi.set(c-.95,l+.4,-3.1),Ti.set(.3,.4,.35),0,{tag:`crate`}),a.add(`trap`,c+.8,l,30.4,.05,[.9,.9,.85]),n.addBox(wi.set(c+.8,l+.25,30.4),Ti.set(.48,.3,.28),.05,{tag:`trap`}),Cr(e,c-.8,l,4.5,.07,.26,4,r.next(),q.ropeBlue),a.add(`crate`,c+.95,l,-40.2,.1,[1,.95,.9]),n.addBox(wi.set(c+.95,l+.2,-40.2),Ti.set(.33,.2,.24),.1,{tag:`crate`}),w}function Di(e,t,n,r,i,a,o,s,c){let l=G(c,.75,.62,0),u=W(14077885);e.box(`wood`,r,i+s/2,a,.14,s,.14,{grain:1,tint:u,data:l}),e.box(`wood`,r,i+s+.03,a,.18,.06,.18,{grain:0,tint:u,data:l}),e.pushAt(r,i,a,o);let d=q.iron,f=K(c,.35,.5,.45),p=s-.18;e.box(`hard`,0,p,.35,.035,.035,.62,{tint:d,data:f}),e.rod(`hard`,[0,p-.35,.075],[0,p-.01,.4],.012,.012,{segs:5,tint:d,data:f}),e.torus(`hard`,0,p-.08,.2,.08,.008,{ry:Math.PI/2,rz:Math.PI/2,radial:3,tubular:8,tint:d,data:f}),e.torus(`hard`,0,p-.03,.6,.014,.004,{ry:Math.PI/2,radial:3,tubular:6,tint:d,data:f});let m=e.toWorld(0,p-.04,.6);return e.pop(),Oi(t,n,m,c,1,.16)}function Oi(e,t,n,r,i,a){let o=e(),s=q.iron,c=K(r,.3,.55,.45),l=.03,u=Math.max(2,Math.round(a/l));for(let e=0;e<u;e++)o.torus(`hard`,n.x,n.y-.012-e*l,n.z,.012,.0032,{ry:e%2?Math.PI/2:0,radial:3,tubular:6,tint:s,data:c});let d=Er(o,n.x,n.y-u*l,n.z,r,i),f=new B(d[0],d[1],d[2]);return t.hung.push({B:o,pivot:n.clone(),rest:f.clone(),live:f}),f}var ki={turquoise:W(6143152),coral:W(15502198),cream:W(15721154),sky:W(9224928),yellow:W(15781756),mint:W(11132095),pink:W(15905706),white:W(15855074),lavender:W(12432346),sea:W(6989496)},Ai={white:W(15986662),cream:W(15327174),navy:W(3034995),teal:W(2981754),red:W(11028026),green:W(5012812),yellow:W(14726469),blue:W(4159918)},ji={red:W(10897973),green:W(6261354),blue:W(5208216),teal:W(4164230),rust:W(9067072),grey:W(9212566)},Mi=[W(15259312),W(14257274),W(10272984),W(15788248),W(13228186)],Ni=new Ae,Pi=class{constructor({scene:e,terrain:t,colliders:n}){this.scene=e,this.terrain=t,this.colliders=n,this.lights=[],this.footprints=[],this.foundationChecks=[],this.buildings=[],this.group=new ce,this.group.name=`Village`;let r=new yr(et(90210));this.rand=r,this.textures=new $n,this.materials=hr(this.textures),this.B=new Gn,this.harbor=this.B,this.town=this.B,this.inst=new ri(this.B);let i=this._layout(r);this._flattenPads(i);let a=e=>({B:e,terrain:t,colliders:n,rand:r,lights:this.lights,inst:this.inst,checks:this.foundationChecks});this.signB=new Gn,this.pierInfo=Ei({B:this.harbor,terrain:t,colliders:n,rand:r,lights:this.lights,inst:this.inst,signB:this.signB,hang:()=>new Gn});let o=this.pierInfo.stepFoot;this.path=xi(a(this.harbor),[[o.x,o.z+.05],[54.6,-72],[52.4,-82],[48.4,-92],[44.8,-100.5],[42.6,-107.2]],{width:1.8,startY:o.y+.24,lightEvery:70}),this._plaza(a(this.town));for(let e of i.houses){let t=mi(a(e.harbor?this.harbor:this.town),e);this.buildings.push({name:e.name,x:e.x,z:e.z,floorY:t.floorY,roofTop:t.roofTop,stilts:e.foundation===`stilts`,footprint:t.footprint}),this.footprints.push(t.footprint)}for(let e of i.sheds){let t=vi(a(this.town),e);this.buildings.push({name:e.name,x:e.x,z:e.z,floorY:t.floorY,roofTop:t.roofTop,stilts:!1,footprint:t.footprint}),this.footprints.push(t.footprint)}this.sidePaths=[xi(a(this.town),[[36.8,-110.6],[32,-109.3],[27.4,-107.6]],{width:1.1,lift:.2,lightEvery:1e9}),xi(a(this.town),[[46.8,-97.8],[53.5,-98.5],[61.7,-99.1]],{width:1.1,lift:.2,lightEvery:1e9})],this.footprints.push(gi(a(this.harbor),i.boathouse).footprint),this.footprints.push(_i(a(this.town),i.stall).footprint),this._beachProps(a(this.harbor)),this._villageProps(a(this.town)),this._assemble(),this._buildSign(),this._buildLanterns(),e.add(this.group)}_layout(e){let t=ki,n=Ai,r=ji,i=()=>e.pick(Mi),a=[{name:`A`,x:13.5,z:-106.5,yaw:.12,w:6.2,d:5,roof:`gable`,roofMat:`metal`,roofColor:r.red,wall:t.turquoise,trim:n.white,accent:n.navy,siding:1,porch:{depth:2.1,rail:`balusters`},paint:.62,stovepipe:!0,buoys:-1,porchPaint:W(9083552)},{name:`B`,x:26.5,z:-112,yaw:-.08,w:5.2,d:4.5,roof:`hip`,roofMat:`thatch`,wall:t.coral,trim:n.cream,accent:n.teal,siding:2,shutters:`bahama`,paint:.55,thatchAge:.35,annex:{w:3,d:2,wall:W(15721154)}},{name:`C`,x:62.5,z:-106,yaw:-.1,w:7,d:5.8,stories:2,roof:`gableFront`,roofMat:`metal`,galv:!0,rust:.55,wall:t.cream,trim:n.white,accent:n.blue,siding:1,porch:{depth:2.2,rail:`x`},paint:.7,antenna:!0,tank:1,doorGlass:!0},{name:`D`,x:79,z:-110.5,yaw:-.18,w:6,d:5,roof:`gable`,roofMat:`metal`,roofColor:r.green,wall:t.sky,trim:n.white,accent:n.yellow,siding:2,porch:{depth:1.9,width:4.4,offset:-.6,rail:`balusters`},doorX:-.6,paint:.66,gutter:!0,woodpile:1},{name:`E`,x:96,z:-115.5,yaw:-.3,w:5.4,d:4.6,roof:`hip`,roofMat:`metal`,roofColor:r.teal,wall:t.yellow,trim:n.white,accent:n.green,siding:1,shutters:`louver`,paint:.58,buoys:1,annex:{w:3.2,d:2}},{name:`F`,x:-3,z:-125,yaw:.22,w:5.6,d:5,roof:`gableFront`,roofMat:`thatch`,wall:t.mint,trim:n.white,accent:n.red,siding:2,porch:{depth:1.9,rail:`x`},paint:.5,thatchAge:.55,shutters:`board`},{name:`G`,x:16.5,z:-130,yaw:.1,w:6.6,d:5.6,stories:2,roof:`gable`,roofMat:`metal`,roofColor:r.blue,wall:t.pink,trim:n.white,accent:n.teal,siding:1,porch:{depth:2.2,rail:`balusters`},paint:.72,chimney:-1,doorGlass:!0},{name:`H`,x:57.5,z:-128.5,yaw:-.05,w:6,d:5.2,roof:`gableFront`,roofMat:`thatch`,wall:t.turquoise,trim:n.cream,accent:n.yellow,siding:2,porch:{depth:2,rail:`x`},paint:.55,thatchAge:.3,shutters:`board`,woodpile:-1,annex:{w:3.4,d:2.2,x:.6,wall:W(9224928)}},{name:`I`,x:75.5,z:-132.5,yaw:-.2,w:5.4,d:4.6,roof:`gable`,roofMat:`metal`,roofColor:r.red,rust:.6,wall:t.cream,trim:n.red,accent:n.red,siding:1,paint:.6,tank:-1,stovepipe:!0},{name:`J`,x:96.5,z:-135,yaw:-.32,w:6.2,d:5,roof:`hip`,roofMat:`metal`,roofColor:r.grey,galv:!0,rust:.7,wall:t.sky,trim:n.white,accent:n.navy,siding:2,porch:{depth:1.9,rail:`balusters`},paint:.6,annex:{w:3.6,d:2,x:-.8}},{name:`K`,x:3.5,z:-151,yaw:.18,w:6,d:5.2,roof:`gable`,roofMat:`metal`,roofColor:r.green,wall:t.yellow,trim:n.white,accent:n.blue,siding:1,porch:{depth:2,rail:`x`},paint:.64,gutter:!0},{name:`L`,x:30.5,z:-149,yaw:.04,w:7.4,d:5.6,stories:2,roof:`hip`,roofMat:`metal`,roofColor:r.red,wall:t.white,trim:n.white,accent:n.green,siding:1,porch:{depth:2.3,rail:`balusters`},paint:.78,antenna:!0,chimney:1,doorGlass:!0},{name:`M`,x:55,z:-152.5,yaw:-.06,w:5.2,d:4.8,roof:`gableFront`,roofMat:`thatch`,wall:t.coral,trim:n.white,accent:n.teal,siding:1,paint:.52,thatchAge:.45,shutters:`bahama`,annex:{w:3,d:1.8}},{name:`N`,x:78.5,z:-156,yaw:-.22,w:6,d:5,roof:`gable`,roofMat:`metal`,roofColor:r.teal,wall:t.lavender,trim:n.white,accent:n.navy,siding:2,porch:{depth:1.9,rail:`balusters`},paint:.62,tank:1}],o=[{name:`S1`,harbor:!0,x:67.8,z:-64.6,yaw:.05,w:4,d:4.2,floorY:3,foundation:`stilts`,roof:`gableFront`,roofMat:`metal`,roofColor:ji.rust,rust:.8,wall:t.sea,trim:n.white,accent:n.red,siding:2,paint:.52,weather:.85,porch:{depth:1.6,rail:`x`},shutters:`board`,closedChance:.3,fewWindows:!0,rimRaw:!0,buoys:1,porchBench:!1,railNet:W(4157279)},{name:`S2`,harbor:!0,x:79.8,z:-70.4,yaw:-.12,w:4.4,d:4,floorY:3.05,foundation:`stilts`,roof:`gableFront`,roofMat:`thatch`,thatchAge:.6,wall:t.coral,trim:n.cream,accent:n.teal,siding:2,paint:.48,weather:.9,porch:{depth:1.6,rail:`x`},shutters:`board`,closedChance:.25,fewWindows:!0,rimRaw:!0,porchBench:!1,railNet:W(10111544)},{name:`S3`,harbor:!0,x:37.2,z:-72.4,yaw:.18,w:4,d:4,floorY:3.15,foundation:`stilts`,roof:`gable`,roofMat:`thatch`,thatchAge:.5,wall:t.yellow,trim:n.white,accent:n.blue,siding:2,paint:.5,weather:.85,porch:{depth:1.6,rail:`x`},shutters:`board`,closedChance:.2,fewWindows:!0,rimRaw:!0,buoys:-1,porchBench:!1}];for(let t of[...a,...o])t.curtain=t.curtain||i(),t.foundation===void 0&&(t.foundation=e.chance(.5)?`stone`:`posts`),t.foundation===`stone`&&(t.stoneStyle=+!!e.chance(.6));let s=[{name:`shed1`,x:21.5,z:-119.5,yaw:.1,wall:W(12175792),door:Ai.red},{name:`shed2`,x:68,z:-124,yaw:-.2,wall:W(14203040),door:Ai.teal,galv:!0},{name:`shed3`,x:89,z:-146,yaw:-.3,wall:W(11060436),door:Ai.yellow},{name:`shed4`,x:43.5,z:-155.5,yaw:0,wall:W(15259816),door:Ai.blue}];return{houses:[...a,...o],sheds:s,boathouse:{x:92.5,z:-57.5,yaw:-.08,wall:W(9417640),paint:.58},stall:{x:40.2,z:-113.2,yaw:.05}}}_flattenPads(e){let t=this.terrain;if(typeof t.flatten==`function`){for(let n of e.houses){if(n.foundation===`stilts`)continue;let e=n.porch?n.porch.depth:1,r=Math.cos(n.yaw),i=Math.sin(n.yaw),a=e/2,o=n.x+a*i,s=n.z+a*r,c=0,l=0;for(let r=-2;r<=2;r++)for(let i=-2;i<=2;i++)c+=t.heightAt(o+r*n.w/5,s+i*(n.d+e)/5),l++;let u=Math.hypot(n.w,n.d+e)/2+.3;t.flatten(o,s,u,c/l,3.5)}{let e=41.5,n=-111,r=0,i=0;for(let a=-2;a<=2;a++)for(let o=-2;o<=2;o++)r+=t.heightAt(e+a,n+o),i++;t.flatten(e,n,5.5,r/i,4)}typeof t.buildMinMax==`function`&&t.buildMinMax()}}_plaza(e){let{B:t,terrain:n,colliders:r,rand:i,lights:a}=e,o=(e,t)=>n.heightAt(e,t);Ar(t,36.2,o(36.2,-108.2),-108.2,.9,1.6,i.next(),W(5214112)),r.addBox(new B(36.2,o(36.2,-108.2)+.45,-108.2),new B(.85,.45,.3),.9,{tag:`bench`}),Ar(t,45.8,o(45.8,-108.6),-108.6,-.85,1.6,i.next(),W(11557445)),r.addBox(new B(45.8,o(45.8,-108.6)+.45,-108.6),new B(.85,.45,.3),-.85,{tag:`bench`});let s=Or(t,44.3,o(44.3,-106.2),-106.2,-2.4,3.3,i.next());a.push({position:s,color:new Fe(1,.72,.42),intensity:5,kind:`lantern`}),r.addCylinder(44.3,-106.2,.1,o(44.3,-106.2),o(44.3,-106.2)+3.4,{tag:`lampPost`}),this.foundationChecks.push({x:44.3,y:o(44.3,-106.2),z:-106.2});for(let[e,t]of[[37.4,-115.6],[38.1,-116.1]])this.inst.add(`barrel`,e,o(e,t)-.02,t,i.range(0,6),[i.range(.85,1.05),.92,.85]),r.addCylinder(e,t,.32,o(e,t),o(e,t)+.9,{tag:`barrel`});this.footprints.push({x:41.5,z:-111,r:6,kind:`plaza`})}_beachProps(e){let{B:t,terrain:n,colliders:r,rand:i}=e,a=(e,t)=>n.heightAt(e,t),o=(e,t,n,i,a,o,s,c)=>r.addBox(new B(e,t,n),new B(i,a,o),s,{tag:c}),s=[{x:20.799999999999997,z:-57.2,ry:.35,up:!0,hull:W(3116954),bottom:W(10502190)},{x:17.9,z:-59.8,ry:.55,up:!0,hull:W(15328470),bottom:W(3039110)},{x:63.5,z:-55.6,ry:-.35,up:!1,hull:W(14205786),bottom:W(4091738),rz:.14}];for(let e of s){let n=a(e.x,e.z);Gr(t,e.x,n+(e.up?0:.05),e.z,e.ry,{upsideDown:e.up,seed:i.next(),hull:e.hull,bottom:e.bottom,trim:q.white,rz:e.rz||0}),o(e.x,n+.4,e.z,.72,.45,2,e.ry,`rowboat`),this.footprints.push({x:e.x,z:e.z,r:2.4,kind:`prop`})}{let e=84.6,n=-53.2,r=a(e,n);Gr(t,e,r+.03,n,.45,{seed:i.next(),hull:W(13690090),bottom:W(11553328),trim:W(3104634),rz:-.16,oars:!1}),o(e,r+.4,n,.72,.45,2,.45,`rowboat`),this.footprints.push({x:e,z:n,r:2.4,kind:`prop`});let s=102.5,c=-49.8;Kr(t,s,a(s,c)-.12,c,.95,i,{rz:.22,beam:3.1,depth:1.05}),o(s,a(s,c)+.4,c,1.3,.6,3.6,.95,`wreck`),this.footprints.push({x:s,z:c,r:4,kind:`prop`})}Ur(t,[22.1,a(22.1,-55.7)+.03,-55.7],[23.6,a(23.6,-57.9)+.05,-57.9],i.next(),W(12729134)),Ur(t,[22.4,a(22.4,-55.4)+.03,-55.4],[23.9,a(23.9,-57.6)+.06,-57.6],i.next(),W(12729134));let c=[[41.8,-64.2,.25,W(4157279)],[74.6,-58.6,-.12,W(3104650)],[86.4,-64,.3,W(11556154)]];for(let[e,n,o,s]of c){let c=Math.cos(o),l=Math.sin(o);qr(t,e,a(e,n),n,o,3.2,s,i.next(),(t,r)=>a(e+t*c+r*l,n-t*l+r*c));for(let t of[-1.6,1.6]){let i=e+t*c,o=n-t*l;r.addCylinder(i,o,.1,a(i,o)-.4,a(i,o)+2,{tag:`rack`}),this.foundationChecks.push({x:i,y:a(i,o)-.4,z:o})}this.footprints.push({x:e,z:n,r:2.2,kind:`prop`})}Jr(t,73.8,a(73.8,-69.5),-69.5,.2,2.6,i.next(),i),o(73.8,a(73.8,-69.5)+1,-69.5,1.45,1,.75,.2,`rack`),this.foundationChecks.push({x:73.8,y:a(73.8,-69.5)-.2,z:-69.5});let l=Y.x;(e=>{for(let[t,n,s,c,l]of e){let e=a(n,s),u=e+(l||0)-.02,d=[i.range(.82,1.08),i.range(.84,1.02),i.range(.8,.98)];this.inst.add(t,n,u,s,c,d),l||(t===`barrel`?r.addCylinder(n,s,.32,e,e+.9,{tag:`barrel`}):o(n,e+.25,s,t===`trap`?.48:.33,.3,t===`trap`?.28:.24,c,t))}})([[`barrel`,l+2.4,-62.4,.4],[`barrel`,l+3.05,-62.9,1.9],[`crate`,l+2.6,-61.2,.1],[`crate`,l+2.65,-61.25,.4,.4],[`trap`,l-2.6,-61,.05],[`trap`,l-2.65,-61.6,.08],[`trap`,l-2.6,-61.3,.2,.31],[`crate`,l-3.4,-62.4,.6],[`trap`,64.5,-61.6,.3],[`trap`,65.3,-61.2,.15],[`trap`,64.9,-61.4,.5,.31],[`trap`,64.6,-61.5,1.9,.62],[`barrel`,71.3,-62.3,.1],[`crate`,71.1,-61.2,.3],[`crate`,71.9,-61.4,1.3],[`trap`,83.2,-67.4,.4],[`trap`,83.9,-67.9,.2],[`barrel`,82.6,-68.9,.7],[`crate`,88,-53,.2],[`crate`,88.1,-53,.6,.4],[`barrel`,89,-52.2,.3],[`trap`,34.6,-68.6,.3],[`trap`,35.3,-68.2,.1],[`crate`,39.6,-68.9,.5]]);let u=[[q.orange,q.white],[q.red,q.white],[q.yellow,q.black],[q.white,q.blue]];for(let[e,n]of[[60.8,-60.3],[61.3,-60.9],[66.2,-58.4],[89.6,-51.2],[45.2,-62.3]]){let[r,o]=i.pick(u);Vr(t,e,a(e,n)-.02,n,r,o,i.chance(.5)?0:2,i.next(),{rz:1.4,ry:i.range(0,6)})}Cr(t,59.6,a(59.6,-59.2),-59.2,.08,.34,5,i.next()),Cr(t,90.4,a(90.4,-52.4),-52.4,.08,.28,4,i.next(),q.ropeBlue);for(let e=0;e<5;e++){let n=57.8+e*1.6,o=-67.8-e*.25;if(t.cyl(`wood`,n,a(n,o)-.4,o,.06,.07,1.65,{segs:6,data:G(i.next(),.95)}),r.addCylinder(n,o,.08,a(n,o)-.4,a(n,o)+1.25,{tag:`post`}),this.foundationChecks.push({x:n,y:a(n,o)-.4,z:o}),e>0){let r=57.8+(e-1)*1.6,s=-67.8-(e-1)*.25;t.tube(`rope`,[new B(r,a(r,s)+1.15,s),new B((r+n)/2,(a(r,s)+a(n,o))/2+.95,(s+o)/2),new B(n,a(n,o)+1.15,o)],.014,{radial:4,tint:q.rope,data:[i.next(),0,0,0]})}}}_villageProps(e){let{B:t,terrain:n,colliders:r,rand:i,lights:a}=e,o=(e,t)=>n.heightAt(e,t),s=(e,n,a)=>{Yr(t,e,o,n,a,i.next(),r,(e,t)=>new B(e,0,t));for(let[t,n]of e)this.foundationChecks.push({x:t,y:o(t,n)-.13,z:n})};s([[5.2,-101.5],[5.6,-108.5],[9,-111.2]],`picket`,Ai.white),s([[21.5,-124],[23.6,-131.5],[22.8,-135.5]],`rail`),s([[70,-102.5],[72.5,-106]],`picket`,Ai.cream),s([[86.5,-150],[87.8,-158.5]],`rail`);let c=[W(15921386),W(14242634),W(5214144),W(15779920),W(8372127),W(15243952)],l=(e,n)=>(t.cyl(`wood`,e,o(e,n)-.3,n,.04,.05,2.5,{segs:6,data:G(i.next(),.9)}),r.addCylinder(e,n,.06,o(e,n)-.3,o(e,n)+2.2,{tag:`pole`}),this.foundationChecks.push({x:e,y:o(e,n)-.3,z:n}),[e,o(e,n)+2.1,n]);$r(t,l(7.8,-112.8),l(12.6,-114.6),i,c),$r(t,l(21,-136.8),l(25.2,-137.6),i,c),$r(t,l(83.2,-138.2),l(87.4,-140),i,c),Jr(t,67,o(67,-118.5),-118.5,-.25,2.4,i.next(),i),r.addBox(new B(67,o(67,-118.5)+1,-118.5),new B(1.35,1,.75),-.25,{tag:`rack`}),this.foundationChecks.push({x:67,y:o(67,-118.5)-.2,z:-118.5}),qr(t,5.5,o(5.5,-136.5),-136.5,.35,3,W(6969994),i.next(),(e,t)=>o(5.5+e*Math.cos(.35)+t*Math.sin(.35),-136.5-e*Math.sin(.35)+t*Math.cos(.35)));for(let e of[-1.5,1.5]){let t=5.5+e*Math.cos(.35),n=-136.5-e*Math.sin(.35);r.addCylinder(t,n,.1,o(t,n)-.4,o(t,n)+2,{tag:`rack`}),this.foundationChecks.push({x:t,y:o(t,n)-.4,z:n})}for(let[e,t,n,a,s]of[[`barrel`,20.4,-105.2,.3],[`crate`,21.2,-104.6,.8],[`crate`,21.25,-104.65,1.1,.4],[`trap`,69.2,-110.8,.2],[`trap`,69.3,-111.4,.1],[`trap`,69.25,-111.1,.3,.31],[`barrel`,86.6,-118.8,.2],[`crate`,85.9,-119.6,.4],[`crate`,64.6,-134.2,.3],[`barrel`,63.9,-133.4,1],[`trap`,47.9,-150.2,.6],[`trap`,48.2,-150.8,.4],[`barrel`,25.4,-157.4,.5],[`barrel`,26.1,-157.8,1.5],[`crate`,9.8,-145.4,.2],[`crate`,91.6,-128.5,.9]]){let c=o(t,n);this.inst.add(e,t,c+(s||0)-.02,n,a,[i.range(.82,1.08),i.range(.84,1.02),i.range(.8,.98)]),s||(e===`barrel`?r.addCylinder(t,n,.32,c,c+.9,{tag:`barrel`}):r.addBox(new B(t,c+.25,n),new B(e===`trap`?.48:.33,.3,e===`trap`?.28:.24),a,{tag:e}))}Gr(t,88.2,o(88.2,-124.5)+.55,-124.5,1.2,{upsideDown:!0,seed:i.next(),hull:W(13190714),bottom:W(2960685),trim:q.white});for(let e of[-1.2,1.2]){let n=88.2+e*Math.sin(1.2),r=-124.5+e*Math.cos(1.2);t.box(`wood`,n,o(n,r)+.26,r,1.1,.07,.09,{grain:0,ry:1.2+Math.PI/2,data:G(i.next(),.85)});for(let e of[-.4,.4]){let a=n+e*Math.cos(1.2+Math.PI/2),s=r-e*Math.sin(1.2+Math.PI/2);t.box(`wood`,a,o(a,s)+.08,s,.07,.5,.07,{grain:1,data:G(i.next(),.85)})}}r.addBox(new B(88.2,o(88.2,-124.5)+.6,-124.5),new B(.75,.6,2),1.2,{tag:`rowboat`}),this.foundationChecks.push({x:88.2,y:o(88.2,-124.5)-.17,z:-124.5}),jr(t,86.9,o(86.9,-122.6),-122.6,q.blue,i.next());for(let[e,n]of[[33.5,-125.5],[48,-130.5],[42,-142]]){let s=kr(t,e,o(e,n)-.25,n,i.next());a.push({position:s,color:new Fe(1,.7,.4),intensity:2.5,kind:`pathLight`}),r.addCylinder(e,n,.1,o(e,n)-.25,o(e,n)+.95,{tag:`pathLight`}),this.foundationChecks.push({x:e,y:o(e,n)-.25,z:n})}}_assemble(){let e=this.B,t=this.materials,n=t=>{let n=e.batches[t];return delete e.batches[t],n},r=e.batch(`wood`),i=e.batch(`hard`),a=e.batch(`fabric`),o=n(`glass`),s=n(`rope`),c=n(`cloth`),l=n(`net`),u=n(`flag`);o&&r.append(o,e=>[e[0],e[1],9,e[2]]),s&&i.append(s,e=>[e[0],0,0,2+e[1]]),c&&a.append(c,e=>[e[0],e[1],0,0]);let d=new Bn;l&&d.append(l,e=>[e[0],e[1],Math.max(.02,e[2]),0]),u&&a.append(u,e=>[e[0],e[1],e[2]+1e4,e[3]]);let f=new Bn,p={};for(let t of[`wood`,`hard`,`roofMetal`,`thatch`,`stone`]){let n=e.batches[t];if(!n||n.vcount===0)continue;let r=f.idx.length;f.append(n),p[t]={start:r,count:f.idx.length-r}}let m=f.build(),h=m.index.count;this.meshes=[];for(let e in p){let n=new w;for(let e in m.attributes)n.setAttribute(e,m.attributes[e]);n.setIndex(m.index),n.boundingBox=m.boundingBox,n.boundingSphere=m.boundingSphere;let r=p[e];n.setDrawRange(r.start,r.count);let i=new v(n,t[e]);if(i.name=`village_`+e,i.receiveShadow=!0,i.castShadow=e===`wood`,e===`wood`){let e=n.drawRange;i.onBeforeRender=(t,n,i)=>{this.textures.bake();let a=!!i&&(i.isShadowCamera===!0||i.reversedDepth===!1);e.start=a?0:r.start,e.count=a?h:r.count}}this.meshes.push(i)}if(this.shadowTriangles=h/3,a.vcount>0){let e=new v(a.build(),t.fabric);e.name=`village_fabric`,e.receiveShadow=!0,e.castShadow=!1,this.meshes.push(e)}if(d.vcount>0){let e=new v(d.build(),t.net);e.name=`village_nets`,e.receiveShadow=!0,e.castShadow=!1,this.meshes.push(e)}e.fishProps&&this.group.add(e.fishProps.build());let g=()=>this.textures.bake();for(let e of this.meshes)e.onBeforeRender||=g;for(let e of this.meshes)e.frustumCulled=!1,e.matrixAutoUpdate=!1,e.updateMatrix(),this.group.add(e);this.B=this.harbor=this.town=null,this.inst=null}_buildSign(){let e=this.signB,t=this.pierInfo.signPivot;if(this.signB=null,e&&t){this.sign=new ce,this.sign.name=`village_sign`,this.sign.position.copy(t),this.sign.rotation.order=`YXZ`;for(let n of[`wood`,`hard`]){let r=e.batches[n];if(!r||r.vcount===0)continue;let i=r.build();i.translate(-t.x,-t.y,-t.z);let a=new v(i,this.materials[n]);a.name=`village_sign_`+n,a.castShadow=!0,a.receiveShadow=!0,this.sign.add(a)}this.group.add(this.sign),this._swing={t:0,a:0,av:0,b:0,bv:0}}}_buildLanterns(){let e=this.pierInfo.hung||[];this.lanterns=[];let t=this.materials;for(let n of e){let e=n.B;n.B=null;let r=new ce;r.name=`village_lantern`,r.position.copy(n.pivot);let i=e.batches.glass;delete e.batches.glass,i&&e.batch(`wood`).append(i,e=>[e[0],e[1],9,e[2]]);for(let i of[`wood`,`hard`]){let a=e.batches[i];if(!a||a.vcount===0)continue;let o=a.build();o.translate(-n.pivot.x,-n.pivot.y,-n.pivot.z),o.computeBoundingSphere();let s=new v(o,t[i]);s.name=`village_lantern_`+i,s.castShadow=!1,s.receiveShadow=!0,r.add(s)}this.group.add(r),this.lanterns.push({obj:r,pivot:n.pivot,rest:n.rest,live:n.live,t:Math.random()*50,ph:Math.random()*6.28,x:0,z:0,vx:0,vz:0})}}_updateLanterns(e){if(!this.lanterns||!this.lanterns.length)return;let t=be.windSpeed.value,n=be.windDir.value.x,r=be.windDir.value.y,i=Math.max(1,Math.ceil(Math.min(e,.1)/(1/120))),a=Math.min(e,.1)/i,o=5.4,s=.05;for(let e of this.lanterns){for(let c=0;c<i;c++){let i=e.t+=a,c=e.ph,l=1+.4*Math.sin(i*.73+c)*Math.sin(i*.31+c*.5)+.25*Math.sin(i*2.3+Math.sin(i*.9+c)*1.5),u=.0011*t*t*l*n+.0012*t*Math.sin(i*1.9+c+Math.sin(i*.53)*2),d=.0011*t*t*l*r+.0012*t*Math.sin(i*1.6+c*1.7+Math.sin(i*.41)*2);e.vx+=(o*o*(u-e.x)-2*s*o*e.vx)*a,e.x+=e.vx*a,e.vz+=(o*o*(d-e.z)-2*s*o*e.vz)*a,e.z+=e.vz*a}e.obj.rotation.set(e.z,0,-e.x),Ni.set(e.z,0,-e.x),e.live.copy(e.rest).sub(e.pivot).applyEuler(Ni).add(e.pivot)}}update(e=1/60){this._updateLanterns(e);let t=this._swing;if(!t)return;let n=be.windSpeed.value,r=be.windDir.value.x,i=be.windDir.value.y,a=Math.max(1,Math.ceil(Math.min(e,.1)/(1/120))),o=Math.min(e,.1)/a,s=4.9,c=10.5;for(let e=0;e<a;e++){let e=t.t+=o,a=1+.35*Math.sin(e*.73+1.3)*Math.sin(e*.31)+.22*Math.sin(e*2.1+Math.sin(e*.9))+.1*Math.sin(e*5.3+2),l=-.0033*n*n*a*i*Math.abs(i)-9e-4*n*Math.sin(e*1.7+Math.sin(e*.43)*2);t.av+=(s*s*(l*Math.cos(t.a)-Math.sin(t.a))-.14*s*t.av)*o,t.a+=t.av*o;let u=.004*n*n*r*i*a+.0015*n*Math.sin(e*2.9+1.1);t.bv+=(c*c*(u-t.b)-.24*c*t.bv)*o,t.b+=t.bv*o}this.sign.rotation.set(t.a,t.b,0)}getLightSources(){return this.lights}getFootprints(){return this.footprints}getStats(){let e=0,t=0;for(let n of this.meshes){let r=n.geometry.index?n.geometry.index.count:n.geometry.attributes.position.count;e+=Math.min(r,n.geometry.drawRange.count)/3,t++}let n=this.meshes.filter(e=>e.castShadow).length;return{triangles:e,drawCalls:t,shadowCasters:n,shadowTriangles:this.shadowTriangles,lights:this.lights.length,textureMB:this.textures.bytes/1048576,bakeMs:this.textures.bakeMs,baked:this.textures.baked}}dispose(){for(let e of this.meshes)e.geometry.dispose();for(let e in this.materials)this.materials[e].dispose();this.textures.dispose(),this.scene.remove(this.group)}},Fi=new B,Ii=new B,Li=new B,Ri=new B(0,1,0),zi=new B(1,0,0),Bi=Math.PI*2,X=(e,t,n)=>t+(n-t)*e(),Vi=(e,t,n)=>Math.max(t,Math.min(n,e)),Hi=(e,t,n)=>{let r=Vi((n-e)/(t-e),0,1);return r*r*(3-2*r)};function Ui(e,t=new B){return t.crossVectors(e,Math.abs(e.y)<.9?Ri:zi),t.normalize()}function Wi(e,t=new B){let n=e()*2-1,r=e()*Bi,i=Math.sqrt(1-n*n);return t.set(i*Math.cos(r),n,i*Math.sin(r))}function Gi(e,t,n,r){let i=[],a=0;for(let o=0;o<t;o++){let t=Wi(e).multiplyScalar(X(e,n,r)),s=1/(1+o*.5);a+=s*s,i.push(t.x,t.y,t.z,e()*Bi,s)}return a=1/Math.sqrt(a*.5),(e,t,n)=>{let r=0;for(let a=0;a<i.length;a+=5)r+=Math.sin(e*i[a]+t*i[a+1]+n*i[a+2]+i[a+3])*i[a+4];return r*a}}var Ki=class{constructor(){this.position=[],this.normal=[],this.data=[],this.index=[]}get count(){return this.position.length/3}vertex(e,t,n=0,r=1,i=0,a=0){return this.position.push(e.x,e.y,e.z),this.normal.push(t.x,t.y,t.z),this.data.push(n,r,i,a),this.count-1}tri(e,t,n){this.index.push(e,t,n)}quad(e,t,n,r){this.index.push(e,t,n,e,n,r)}backfaces(e,t){let n=this.count,r=this.index.length,i=new Map;for(let t=e;t<n;t++){i.set(t,this.count),Fi.fromArray(this.position,t*3),Ii.fromArray(this.normal,t*3).negate();let e=this.data;this.vertex(Fi,Ii,e[t*4],e[t*4+1],e[t*4+2],e[t*4+3])}for(let e=t;e<r;e+=3)this.tri(i.get(this.index[e]),i.get(this.index[e+2]),i.get(this.index[e+1]))}build({normals:e=!1,ao:t=null}={}){let n=new w;return n.setAttribute(`position`,new a(this.position,3)),n.setAttribute(`normal`,new a(this.normal,3)),n.setAttribute(`aData`,new a(this.data,4)),n.setIndex(this.index),e&&n.computeVertexNormals(),t&&qi(n,t.radius,t.strength??1,t.ground??!0),n.computeBoundingBox(),n.computeBoundingSphere(),n}};function qi(e,t,n=1,r=!0){let i=e.attributes.position.array,a=e.attributes.normal.array,o=e.index.array,s=e.attributes.aData.array,c=o.length/3,l=i.length/3,u=new Float32Array(c),d=new Float32Array(c),f=new Float32Array(c),p=new Float32Array(c),m=new Float32Array(c),h=new Float32Array(c),g=new Float32Array(c),_=t,v=new Map,y=(e,t,n)=>(e+512)*1048576+(t+512)*1024+(n+512);for(let e=0;e<c;e++){let t=o[e*3]*3,n=o[e*3+1]*3,r=o[e*3+2]*3,a=i[n]-i[t],s=i[n+1]-i[t+1],c=i[n+2]-i[t+2],l=i[r]-i[t],b=i[r+1]-i[t+1],x=i[r+2]-i[t+2],S=s*x-c*b,C=c*l-a*x,w=a*b-s*l,T=Math.hypot(S,C,w)||1e-9;g[e]=T*.5,S/=T,C/=T,w/=T,p[e]=S,m[e]=C,h[e]=w,u[e]=(i[t]+i[n]+i[r])/3,d[e]=(i[t+1]+i[n+1]+i[r+1])/3,f[e]=(i[t+2]+i[n+2]+i[r+2])/3;let E=y(Math.floor(u[e]/_),Math.floor(d[e]/_),Math.floor(f[e]/_)),D=v.get(E);D||v.set(E,D=[]),D.push(e)}let b=t*t;for(let e=0;e<l;e++){let o=i[e*3],c=i[e*3+1],l=i[e*3+2],x=a[e*3],S=a[e*3+1],C=a[e*3+2],w=o+x*t*.02,T=c+S*t*.02,E=l+C*t*.02,D=Math.floor(w/_),O=Math.floor(T/_),k=Math.floor(E/_),A=0;for(let e=D-1;e<=D+1;e++)for(let t=O-1;t<=O+1;t++)for(let n=k-1;n<=k+1;n++){let r=v.get(y(e,t,n));if(r)for(let e=0;e<r.length;e++){let t=r[e],n=u[t]-w,i=d[t]-T,a=f[t]-E,o=n*n+i*i+a*a;if(o>b||o<1e-10)continue;let s=Math.sqrt(o),c=(n*x+i*S+a*C)/s;if(c<=.05)continue;let l=Math.abs(n*p[t]+i*m[t]+a*h[t])/s,_=g[t];A+=c*Math.min(1,4*l+.25)*_/(Math.PI*o+_)*(1-o/b)}}if(r&&S<.9){let e=Math.max(c,.002);A+=Math.max(0,-S*.8+.35)*Math.exp(-e/(t*.6))*.6}s[e*4+1]*=Vi(1-A*n,.05,1)}}function Ji(e,t,n,r={}){let i=r.sides??6,a=t.length,o=r.ellipse??1,s=[0];for(let e=1;e<a;e++)s.push(s[e-1]+t[e].distanceTo(t[e-1]));let c=s[a-1]||1,l=[],u=[],d=[];for(let e=0;e<a;e++){let n=t[Math.max(0,e-1)],r=t[Math.min(a-1,e+1)];l.push(new B().subVectors(r,n).normalize())}let f=null;for(let e=0;e<a;e++){let t;t=r.axis?typeof r.axis==`function`?r.axis(e):r.axis:f??Ui(l[e]);let n=t.clone().addScaledVector(l[e],-t.dot(l[e]));n.lengthSq()<1e-8&&Ui(l[e],n),n.normalize(),u.push(n),d.push(new B().crossVectors(l[e],n)),f=n}let p=e.count,m=r.twist??0;for(let f=0;f<a;f++){let p=n[f],h=Math.max(0,f-1),g=Math.min(a-1,f+1),_=(n[h]-n[g])/Math.max(1e-5,s[g]-s[h]),v=r.data?r.data(f,s[f]/c):[s[f]/c,0,0];for(let n=0;n<i;n++){let r=n/i*Bi+m*f,a=Math.cos(r),s=Math.sin(r);Fi.copy(t[f]).addScaledVector(u[f],a*p).addScaledVector(d[f],s*p*o),Ii.copy(u[f]).multiplyScalar(a*o).addScaledVector(d[f],s).normalize().addScaledVector(l[f],_).normalize(),e.vertex(Fi,Ii,v[0],1,v[1],v[2])}}for(let t=0;t<a-1;t++)for(let n=0;n<i;n++){let r=p+t*i+n,a=p+t*i+(n+1)%i;e.tri(r,a,r+i),e.tri(a,a+i,r+i)}if(r.cap){let s=a-1,c=n[s],f=r.data?r.data(s,1):[1,0,0],h=p+s*i,g=e.count,_=r.capLength??.95;for(let n=0;n<i;n++){let r=n/i*Bi+m*s,a=Math.cos(r),p=Math.sin(r);Fi.copy(t[s]).addScaledVector(l[s],c*_*.63).addScaledVector(u[s],a*c*.75).addScaledVector(d[s],p*c*.75*o),Ii.copy(u[s]).multiplyScalar(a*o).addScaledVector(d[s],p).normalize().multiplyScalar(.7).addScaledVector(l[s],.72).normalize(),e.vertex(Fi,Ii,f[0],1,f[1],f[2])}for(let t=0;t<i;t++){let n=(t+1)%i;e.tri(h+t,h+n,g+t),e.tri(h+n,g+n,g+t)}Fi.copy(t[s]).addScaledVector(l[s],c*_);let v=e.vertex(Fi,l[s],f[0],1,f[1],f[2]);for(let t=0;t<i;t++)e.tri(g+t,g+(t+1)%i,v)}return{T:l,N:u,B:d,length:c}}function Yi(e,t,n,r=null,i=0,a=0){let o=e.count;for(let o=0;o<t.length;o++){let{r:s,y:c,d:l=[0,0,0]}=t[o];for(let t=0;t<n;t++){let u=t/n*Bi,d=r?r(u,o):1;Fi.set(i+s*d*Math.cos(u),c,a-s*d*Math.sin(u)),e.vertex(Fi,Ri,l[0],1,l[1],l[2])}}for(let r=0;r<t.length-1;r++)for(let t=0;t<n;t++){let i=o+r*n+t,a=o+r*n+(t+1)%n;e.tri(i,a,i+n),e.tri(a,a+n,i+n)}}var Xi=new Map;function Zi(e){if(Xi.has(e))return Xi.get(e);let t=(1+Math.sqrt(5))/2,n=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(e=>new B(e[0],e[1],e[2]).normalize()),r=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];for(let t=0;t<e;t++){let e=new Map,t=(t,r)=>{let i=t<r?t*1e5+r:r*1e5+t,a=e.get(i);return a===void 0&&(a=n.length,n.push(n[t].clone().add(n[r]).normalize()),e.set(i,a)),a},i=[];for(let[e,n,a]of r){let r=t(e,n),o=t(n,a),s=t(a,e);i.push([e,r,s],[n,o,r],[a,s,o],[r,o,s])}r=i}let i=new B,a=new B,o=new B;for(let e of r)if(i.subVectors(n[e[1]],n[e[0]]),a.subVectors(n[e[2]],n[e[0]]),o.crossVectors(i,a),o.dot(n[e[0]])<0){let t=e[1];e[1]=e[2],e[2]=t}let s={verts:n,faces:r};return Xi.set(e,s),s}function Qi(e,t,n){let{verts:r,faces:i}=Zi(t),a=e.count,o=new B;for(let t of r){let r=n(t,o)??[0,0,0];e.vertex(o,t,r[0],1,r[1],r[2])}for(let t of i)e.tri(a+t[0],a+t[1],a+t[2])}function $i(e,t,n,r,i=!0){let a=e.count,o=e.index.length,s=new B;for(let i=0;i<=n;i++)for(let a=0;a<=t;a++){let o=r(a/t,i/n,s)??[0,0,0];e.vertex(s,Ri,o[0],1,o[1],o[2])}for(let r=0;r<n;r++)for(let n=0;n<t;n++){let i=a+r*(t+1)+n;e.quad(i,i+1,i+t+2,i+t+1)}let c=e.position,l=e.normal,u=(e,r)=>a+Vi(r,0,n)*(t+1)+Vi(e,0,t);for(let e=0;e<=n;e++)for(let n=0;n<=t;n++){let t=u(n-1,e),r=u(n+1,e),i=u(n,e-1),a=u(n,e+1);Li.set(c[r*3]-c[t*3],c[r*3+1]-c[t*3+1],c[r*3+2]-c[t*3+2]),Fi.set(c[a*3]-c[i*3],c[a*3+1]-c[i*3+1],c[a*3+2]-c[i*3+2]),Ii.crossVectors(Li,Fi).normalize();let o=u(n,e);l[o*3]=Ii.x,l[o*3+1]=Ii.y,l[o*3+2]=Ii.z}i&&e.backfaces(a,o)}function ea(e,t=0,n=0){let r=e.position,i=e.normal,a=e.index;for(let n=t;n<e.count;n++)i[n*3]=i[n*3+1]=i[n*3+2]=0;let o=new B,s=new B,c=new B;for(let e=n;e<a.length;e+=3){let t=a[e],n=a[e+1],l=a[e+2];o.fromArray(r,t*3),s.fromArray(r,n*3).sub(o),c.fromArray(r,l*3).sub(o),s.cross(c);for(let e of[t,n,l])i[e*3]+=s.x,i[e*3+1]+=s.y,i[e*3+2]+=s.z}for(let n=t;n<e.count;n++)o.fromArray(i,n*3).normalize(),i[n*3]=o.x,i[n*3+1]=o.y,i[n*3+2]=o.z}function ta(e,t,n){let r=e.slice(),i=0;for(;r.length>0&&i<t;){let e=r.shift();i++;let t=n(e);if(t)for(let e of t)r.push(e)}}function na(e,t,n,r,i){let a=[e.clone()],o=t.clone().normalize(),s=n/r;for(let e=1;e<=r;e++)i&&i(e,o),o.normalize(),a.push(a[e-1].clone().addScaledVector(o,s));return a}var ra=[3,2,1];function ia(e,t,n){let r=n;for(let n=0;n<t.length;n+=6){let i=t[n],a=t[n+1],o=t[n+2],s=t[n+3],c=t[n+4],l=t[n+5],u=e.x/s,d=e.y/c,f=e.z/l,p=i/s,m=a/c,h=o/l,g=u*u+d*d+f*f,_=-2*(u*p+d*m+f*h),v=p*p+m*m+h*h-1,y=_*_-4*g*v;if(y<0)continue;let b=(-_+Math.sqrt(y))/(2*g);b>r&&(r=b)}return r}function aa(e,t,n=`boulder`){let r={rock:{n:[4,7],spread:.24,size:[.18,.32],flat:[.55,.85],lift:.12,bumps:.1,bumpF:[5,11],fine:.04,undercut:.35,ridged:!0},slab:{n:[10,16],spread:.4,size:[.12,.22],flat:[.3,.55],lift:.02,bumps:.06,bumpF:[5,11],fine:.03,undercut:.1,ico:[4,3,2,1]},boulder:{n:[3,6],spread:.18,size:[.24,.38],flat:[.6,.9],lift:.08,bumps:.06,bumpF:[3,7],fine:.012,undercut:.25},knobby:{n:[7,12],spread:.26,size:[.12,.2],flat:[.8,1],lift:.1,bumps:.03,bumpF:[8,14],fine:.01,undercut:.1},smooth:{n:[1,2],spread:.05,size:[.45,.5],flat:[.7,.95],lift:.04,bumps:.02,bumpF:[3,5],fine:.004,undercut:.05}}[n],i=[],a=r.n[0]+Math.floor(e()*(r.n[1]-r.n[0]+1));for(let t=0;t<a;t++){let n=e()*Bi,a=Math.sqrt(e())*r.spread*(t===0?.3:1),o=X(e,r.size[0],r.size[1])*(t===0?1.15:1),s=X(e,r.flat[0],r.flat[1]);i.push(Math.cos(n)*a,r.lift+X(e,-.05,.06),Math.sin(n)*a,o*X(e,.85,1.2),o*s*1.6,o*X(e,.85,1.2))}let o=Gi(e,7,r.bumpF[0],r.bumpF[1]),s=Gi(e,8,14,26),c=new B,l=new Ki,u=0;Qi(l,(r.ico??ra)[t],(e,n)=>{c.set(e.x,e.y>=0?e.y:e.y*.3,e.z).normalize();let a=ia(c,i,.12),l=o(e.x,e.y,e.z);a*=1+r.bumps*(r.ridged?.6-1.6*l*l:l)+(t===0?r.fine*s(e.x,e.y,e.z):0),n.copy(c).multiplyScalar(a);let d=1-Hi(0,.14,n.y);return n.x*=1-r.undercut*d*.5,n.z*=1-r.undercut*d*.5,e.y<0&&(n.y=Math.max(n.y,-.05)),u=Math.max(u,n.y),[0,0,o(e.x*.5,e.y*.5,e.z*.5)*.5+.5]});for(let e=0;e<l.count;e++)l.data[e*4]=Vi(l.position[e*3+1]/u,0,1);return ea(l),l.build({ao:{radius:.16,strength:.55}})}function oa(e,t){if(t===2)return aa(e,2,`knobby`);let n=new Ki,r=t===0?11:6,i=5+Math.floor(e()*5),a=[];for(let t=0;t<i*8&&a.length<i;t++){let t=e()*Bi,n=Math.sqrt(e())*.36,r=Math.cos(t)*n,i=Math.sin(t)*n,o=X(e,.07,.12);a.some(e=>Math.hypot(e.x-r,e.z-i)<(e.rad+o)*.8)||a.push({x:r,z:i,rad:o,h:X(e,.18,.3)+.28*(1-n/.36),w:e()})}let o=Math.max(...a.map(e=>e.h+e.rad));for(let i of a){let a=.25/Math.max(.1,Math.hypot(i.x,i.z)+.1),s=i.x*a*.3,c=i.z*a*.3,l=[],u=t===0?5:3;for(let e=0;e<=u;e++){let t=e/u;l.push({r:i.rad*(1.25-.25*Hi(0,.4,t)+.12*Hi(.6,.95,t)),y:-.03+t*i.h})}let d=t===0?3:2;for(let e=1;e<=d;e++){let t=e/d*Math.PI*.5;l.push({r:i.rad*1.12*Math.cos(t)+.001,y:i.h+i.rad*.9*Math.sin(t)})}let f=n.count,p=n.index.length,m=Gi(e,4,8,16);Yi(n,l.map(e=>({...e,d:[0,0,i.w]})),r,(e,t)=>1+.06*m(Math.cos(e),t*.3,Math.sin(e)),i.x,i.z);for(let e=f;e<n.count;e++){let t=n.position[e*3+1],r=Vi(t/i.h,0,1.2);n.position[e*3]+=s*r*.3,n.position[e*3+2]+=c*r*.3,n.data[e*4]=Vi(t/o,0,1)}ea(n,f,p)}let s=n.count,c=n.index.length,l=Gi(e,4,2,4);return Qi(n,t===0?2:1,(e,t)=>{let n=.44*(1+.12*l(e.x,e.y,e.z));return t.set(e.x*n,Math.max(e.y>=0?e.y*.16:e.y*.02,-.03),e.z*n),[t.y/o,0,0]}),ea(n,s,c),n.build({ao:{radius:.14,strength:1.3}})}function sa(e,t){let n=new Ki,r=[30,12,7][t],i=[10,5,2][t],a=X(e,.42,.58),o=Gi(e,5,1.5,3.5),s=[{r:.5,y:-.03},{r:.515,y:0}];for(let e=1;e<=i;e++){let t=e/i*Math.PI*.5,n=Math.cos(t)**.8,r=Math.sin(t)**1.15;s.push({r:.5*n+.001,y:a*r})}let c=n.count;Yi(n,s,r,e=>1+.05*o(Math.cos(e),0,Math.sin(e)));for(let e=c;e<n.count;e++){let t=n.position[e*3],r=n.position[e*3+1],i=n.position[e*3+2];n.position[e*3+1]=r*(1+.08*o(t*2,.5,i*2)),n.data[e*4]=Vi(r/a,0,1)}return ea(n),n.build({ao:{radius:.1,strength:.6}})}function ca(e,t){let n=new Ki,r=[12,7,5][t],i=3+Math.floor(e()*4);for(let a=0;a<i;a++){let o=a/i*Bi+e()*.8,s=a===0?0:X(e,.1,.22),c=Math.cos(o)*s,l=Math.sin(o)*s,u=X(e,.05,.085),d=a===0?X(e,.75,1):X(e,.3,.8),f=[],p=[8,4,2][t];for(let e=0;e<=p;e++){let t=e/p;f.push({r:u*(1.3-.3*Hi(0,.2,t)+.05*Math.sin(t*9+a)),y:-.02+t*d,d:[0,0,a/i]})}for(let e=1;e<=(t===2?1:3);e++){let n=e/(t===2?1:3)*Math.PI*.5;f.push({r:u*Math.cos(n)+.001,y:d+u*.8*Math.sin(n),d:[0,0,a/i]})}let m=n.count,h=n.index.length;Yi(n,f,r,null,c,l);for(let e=m;e<n.count;e++)n.data[e*4]=Vi(n.position[e*3+1],0,1);ea(n,m,h)}return n.build({ao:{radius:.12,strength:1}})}function la(e,t){let n=new Ki,r=[8,5,4][t],i=[4,2,1][t],a=new B(0,1,0),o=new B(X(e,-.03,.03),X(e,.12,.18),X(e,-.03,.03));Ji(n,[new B(0,-.03,0),new B(0,.06,0),o],[.11,.08,.065],{sides:r,ellipse:.8,data:(e,t)=>[t*.15,0,0]});let s=[],c=3+Math.floor(e()*2),l=e()*Bi;for(let t=0;t<c;t++){let n=l+t/c*Bi+X(e,-.3,.3),r=X(e,.35,.75),i=new B(Math.cos(n)*Math.cos(r),Math.sin(r),Math.sin(n)*Math.cos(r));s.push({p:o.clone().addScaledVector(i,-.02),dir:i,w:.055,len:X(e,.2,.3),depth:0,t0:.15})}let u=t===2?1:2;return ta(s,40,t=>{let o=new B().crossVectors(t.dir,a);o.lengthSq()<1e-4&&o.set(1,0,0),o.normalize();let s=na(t.p,t.dir,t.len,i,(t,n)=>{n.y-=.03,n.addScaledVector(o,(e()-.5)*.12)}),c=t.depth>=u,l=t.w*(c?1.6:1.35),d=s.map((e,n)=>t.w+(l-t.w)*(n/i)),f=Vi(.55-t.depth*.12,.3,.55),p=Math.min(1,t.t0+t.len/.75),m=e();if(Ji(n,s,d,{sides:r,ellipse:f,cap:c,capLength:.4,axis:o,data:(e,n)=>[t.t0+(p-t.t0)*n,c&&n>.9?1:0,m]}),c)return null;let h=s[s.length-1],g=h.clone().sub(s[s.length-2]).normalize(),_=[],v=e()<.3?3:2,y=X(e,.9,1.4);for(let n=0;n<v;n++){let r=(n/(v-1)-.5)*y,i=g.clone().applyAxisAngle(a,r).addScaledVector(a,X(e,0,.25)).normalize();_.push({p:h.clone().addScaledVector(g,-t.w*.4),dir:i,w:l*X(e,.62,.75),len:t.len*X(e,.75,1.05),depth:t.depth+1,t0:p})}return _}),ea(n),n.build({ao:{radius:.18,strength:1.1}})}function ua(e,t){let n=new Ki,r=[5,4,3][t],i=[3,2,1][t],a=[1,1.15,1.9][t],o=[56,30,14][t],s=new B(0,1,0),c=[],l=4+Math.floor(e()*3);for(let t=0;t<l;t++){let n=t/l*Bi+e()*.9,r=X(e,.55,1.2),i=new B(Math.cos(n)*Math.cos(r),Math.sin(r),Math.sin(n)*Math.cos(r)),a=X(e,0,.12);c.push({p:new B(Math.cos(n)*a,-.02,Math.sin(n)*a),dir:i,r:.016,len:X(e,.18,.3),depth:0,t0:0})}return ta(c,o,t=>{let o=na(t.p,t.dir,t.len,i,(t,n)=>{n.y+=.12,n.x+=(e()-.5)*.25,n.z+=(e()-.5)*.25}),c=t.depth>=3||t.len<.07,l=Math.max(.0075,t.r*.78),u=o.map((e,n)=>(t.r+(l-t.r)*(n/i))*a),d=Math.min(1,t.t0+t.len/.55);if(Ji(n,o,u,{sides:r,cap:c,data:(n,r)=>[t.t0+(d-t.t0)*r,c&&r>.8?1:0,e()]}),c)return null;let f=[],p=o[o.length-1].clone().sub(o[o.length-2]).normalize();f.push({p:o[o.length-1].clone(),dir:p,r:l,len:t.len*X(e,.7,.95),depth:t.depth+1,t0:d});let m=t.depth<2?2:1;for(let n=0;n<m;n++){let n=X(e,.35,.85),r=Math.min(i-1,Math.floor(n*i)),a=o[r].clone().lerp(o[r+1],n*i-r),c=Ui(p).applyAxisAngle(p,e()*Bi),l=p.clone().multiplyScalar(.6).addScaledVector(c,.8).addScaledVector(s,.25).normalize();f.push({p:a,dir:l,r:t.r*.8,len:t.len*X(e,.5,.8),depth:t.depth+1,t0:t.t0+(d-t.t0)*n})}return f}),n.build({ao:{radius:.12,strength:1.4}})}function da(e,t){let n=new Ki,r=[6,4,3][t],i=[3,1,1][t],a=[28,14,7][t];for(let o=0;o<a;o++){let a=e()*Bi,o=Math.sqrt(e())*.15,s=1.45-o/.15*.55+X(e,-.15,.15),c=new B(Math.cos(a)*Math.cos(s),Math.sin(s),Math.sin(a)*Math.cos(s)),l=na(new B(Math.cos(a)*o,-.01,Math.sin(a)*o),c,X(e,.08,.17)*(1.15-o*2.5),i,(t,n)=>{n.x+=(e()-.5)*.25,n.z+=(e()-.5)*.25,n.y+=.05}),u=X(e,.012,.018)*(t===2?1.4:1),d=e();Ji(n,l,l.map((e,t)=>u*(1+t/i*.3)),{sides:r,cap:!0,data:(e,t)=>[t,+(t>.75),d]})}return n.build({ao:{radius:.06,strength:1.2}})}function fa(e,t){let n=new Ki,r=[9,6,4][t],i=[6,4,2][t],a=[3,1,1][t];for(let t=0;t<r;t++){let t=X(e,-.16,.16),r=X(e,-.16,.16),o=Math.floor(e()*3)/3*Math.PI+X(e,-.2,.2),s=X(e,.1,.18),c=X(e,.08,.2),l=Gi(e,3,10,25),u=Gi(e,2,15,30),d=X(e,-.03,.03),f=Math.cos(o),p=Math.sin(o),m=e(),h=(e,n,i,a)=>{let o=(e-.5)*s,h=Math.abs(e-.5)*2,g=n*(c*(.85+.15*l(o,0,0))*(.4+.6*Math.sqrt(Math.max(0,1-h**3)))),_=i*.011*(1-.6*n)*(1-.5*h*h)+d*h*h+.012*u(o*3,g*3,0)*n;return a.set(t+o*f-_*p,g-.01,r+o*p+_*f),[n,+(n>.8),m]},g=n.count,_=n.index.length;$i(n,i,a,(e,t,n)=>h(e,t,1,n),!1),$i(n,i,a,(e,t,n)=>h(1-e,t,-1,n),!1);let v=[];for(let e=0;e<=i;e++){let t=e/i,r=new B,a=new B;h(t,1,1,r),h(t,1,-1,a),v.push(n.vertex(r,Ri,1,1,1,m),n.vertex(a,Ri,1,1,1,m))}for(let e=0;e<i;e++)n.quad(v[e*2],v[e*2+2],v[e*2+3],v[e*2+1]);ea(n,g,_)}return n.build({ao:{radius:.05,strength:.6}})}function pa(e,t){let n=new Ki,r=[4,2,1][t],i=[12,8,4][t],a=2+Math.floor(e()*2),o=e()*Bi,s=[.05];for(let t=1;t<a;t++)s.push(s[t-1]+X(e,.09,.13));let c=s[a-1]+.01;Yi(n,[{r:.07,y:-.02,d:[0,0,0]},{r:.05,y:c*.5,d:[.2,0,0]},{r:.04,y:c,d:[.3,0,0]},{r:.002,y:c+.015,d:[.3,0,0]}],t===0?8:5);for(let t=0;t<a;t++){let a=X(e,.26,.38)*(1-t*.18),c=s[t],l=o+X(e,-.5,.5)+t*.4,u=X(e,2,3.2),d=X(e,.05,.2),f=Gi(e,3,2,4),p=e(),m=(e,t,n,r)=>{let i=l+(e-.5)*u,o=1-.35*(Math.abs(e-.5)*2)**2,s=.03+t*a*o*(1+.08*f(Math.cos(i),0,Math.sin(i))),m=c+t*a*d-.06*t*t*a+.012*t*f(Math.cos(i)*2,1,Math.sin(i)*2)+n*.006*(1-t*.5);return r.set(Math.cos(i)*s,m,Math.sin(i)*s),[t,+(n>0),p]},h=n.count,g=n.index.length;$i(n,i,r,(e,t,n)=>m(e,t,1,n),!1),$i(n,i,r,(e,t,n)=>m(1-e,t,-1,n),!1);let _=[];for(let e=0;e<=i;e++){let t=new B,r=new B;m(e/i,1,1,t),m(e/i,1,-1,r),_.push(n.vertex(t,Ri,1,1,1,p),n.vertex(r,Ri,1,1,1,p))}for(let e=0;e<i;e++)n.quad(_[e*2],_[e*2+2],_[e*2+3],_[e*2+1]);ea(n,h,g)}let l=n.count,u=n.index.length;return Qi(n,[2,1,0][t],(e,t)=>(t.set(e.x*.1,Math.max(e.y>=0?e.y*.12:e.y*.02,-.02),e.z*.1),[0,0,0])),ea(n,l,u),n.build({ao:{radius:.1,strength:1.1}})}function ma(e,t){let n=new Ki,r=[5,4,3][t],i=[3,2,1][t],a=[1,1.2,2][t],o=.85,s=new B(0,1,0),c=X(e,0,Bi),l=new B(Math.cos(c),0,Math.sin(c));return ta([{p:new B(0,-.02,0),dir:new B(X(e,-.1,.1),1,X(e,-.1,.1)),r:.02,len:X(e,.1,.16),depth:0}],[36,20,10][t],t=>{let c=na(t.p,t.dir,t.len,i,(t,n)=>{n.y+=.08,n.addScaledVector(l,(e()-.5)*.2)}),u=t.depth>=5||c[c.length-1].y>o*.92,d=t.r*.9,f=e();if(Ji(n,c,c.map((e,n)=>(t.r+(d-t.r)*n/i)*a),{sides:r,cap:u,data:(e,t)=>[Vi(c[e].y/o,0,1),0,f]}),u)return null;let p=c[c.length-1],m=p.clone().sub(c[c.length-2]).normalize(),h=[];for(let n of[-1,1]){let r=n*X(e,.3,.6),i=new B().crossVectors(m,l).normalize();i.lengthSq()<.1&&i.set(1,0,0);let a=m.clone().applyAxisAngle(i,r).applyAxisAngle(m,X(e,-.5,.5)).addScaledVector(s,.3).normalize();h.push({p:p.clone(),dir:a,r:Math.max(.011,d*.92),len:X(e,.09,.19),depth:t.depth+1})}return h}),n.build({ao:{radius:.08,strength:1}})}function ha(e,t){let n=new Ki,r=[6,4,3][t],i=[10,5,3][t],a=3+Math.floor(e()*4);for(let o=0;o<a;o++){let a=e()*Bi,o=X(e,.05,.4),s=new B(Math.cos(a)*o,1,Math.sin(a)*o),c=X(e,-.06,.06),l=na(new B(0,-.02,0),s,X(e,.6,1.1),i,(e,t)=>{t.x+=c,t.y+=.02}),u=X(e,.006,.009)*(t===2?1.8:1),d=e();Ji(n,l,l.map((e,t)=>u*(1-.4*t/i)),{sides:r,cap:!0,data:(e,t)=>[Vi(l[e].y,0,1),0,d]})}return n.build()}function ga(e,t){let n=new Ki,r=[48,24,12][t],i=9+Math.floor(e()*6),a=e()*Bi,o=Gi(e,5,8,16),s=X(e,.65,.9),c=X(e,.28,.34),l=[[.16,-.02],[.24,.1],[.33,.3],[.35,.5],[c+.01,.75],[c,1]],u=[],d=t===2?2:1;for(let e=0;e<l.length;e+=d)u.push({r:l[e][0],y:l[e][1]*s,d:[l[e][1],0,0]});t===2&&u.push({r:c,y:s,d:[1,0,0]}),u.push({r:c-.035,y:s-.01,d:[1,1,0]}),u.push({r:c-.06,y:s*.7,d:[.7,1,0]}),t<2&&u.push({r:c-.1,y:s*.35,d:[.35,1,0]}),u.push({r:.02,y:s*.18,d:[.2,1,0]});let f=u.findIndex(e=>e.d[1]===1);return Yi(n,u,r,(e,t)=>{if(t>=f)return 1;let n=u[t].y/s;return 1+(.1*Math.abs(Math.cos(e*i/2+a))**2.5-.04)*Hi(.05,.3,n)+.04*o(Math.cos(e),n*2,Math.sin(e))}),ea(n),n.build({ao:{radius:.2,strength:1.2}})}function _a(e,t,n=!1){let r=new Ki,i=[12,6,4][t],a=n?1+Math.floor(e()*3):2+Math.floor(e()*5);for(let o=0;o<a;o++){let a=e()*Bi,s=o===0?0:X(e,.03,.09),c=Math.cos(a)*s,l=Math.sin(a)*s,u=n?X(e,.25,.4):X(e,.15,.42),d=n?X(e,.05,.08):X(e,.022,.04),f=n?X(e,1.8,2.6):X(e,1,1.25),p=X(e,.05,.25),m=Math.atan2(l,c)+X(e,-.4,.4),h=e(),g=[4,2,1][t],_=[];for(let e=0;e<=g;e++){let t=e/g;_.push({r:d*(.8+(f-.8)*t**(n?1.6:1)),y:-.02+t*u,d:[t,0,h]})}let v=_[_.length-1],y=n?.006:d*.28;t<2?(_.push({r:v.r-y,y:v.y-.004,d:[1,1,h]}),_.push({r:(v.r-y)*.85,y:v.y-u*.3,d:[.7,1,h]}),_.push({r:.004,y:v.y-u*.6,d:[.4,1,h]})):_.push({r:.002,y:v.y-u*.15,d:[1,1,h]});let b=r.count,x=r.index.length,S=Gi(e,3,10,20);Yi(r,_,i,(e,t)=>1+.05*S(Math.cos(e),t*.4,Math.sin(e)),0,0);for(let e=b;e<r.count;e++){let t=Math.max(0,r.position[e*3+1]);r.position[e*3]+=c+Math.cos(m)*p*t,r.position[e*3+2]+=l+Math.sin(m)*p*t}ea(r,b,x)}return r.build({ao:{radius:.08,strength:1.2}})}function va(e,t){let n=new Ki,r=[6,4,3][t],i=[8,4,2][t],a=2+Math.floor(e()*4);for(let t=0;t<a;t++){let t=e()*Bi,a=new B(Math.cos(t),X(e,.6,1.4),Math.sin(t)),o=na(new B(0,-.01,0),a,X(e,.3,.6),i,(t,n)=>{n.y-=.18,n.x+=(e()-.5)*.3,n.z+=(e()-.5)*.3});for(let e of o)e.y=Math.max(e.y,.01);let s=X(e,.014,.022),c=e();Ji(n,o,o.map(()=>s),{sides:r,cap:!0,data:(e,t)=>[t,0,c]})}return n.build({ao:{radius:.06,strength:1}})}function ya(e,t){let n=new Ki;Qi(n,t===0?2:1,(e,t)=>(t.set(e.x*.045,.035+e.y*(e.y>0?.035:.02),e.z*.045),[0,0,0])),ea(n);let r=t===0?56:18,i=new B,a=new B,o=new B;for(let t=0;t<r;t++){Wi(e,i),i.y=Math.abs(i.y)*.9+.1,i.normalize();let t=X(e,.12,.22)*(.6+.4*i.y),r=new B(0,.035,0).addScaledVector(i,.04);Ui(i,a),o.crossVectors(i,a);let s=e(),c=[];for(let e=0;e<3;e++){let t=e/3*Bi;Ii.copy(a).multiplyScalar(Math.cos(t)).addScaledVector(o,Math.sin(t)),Fi.copy(r).addScaledVector(Ii,.0032),c.push(n.vertex(Fi,Ii,0,1,1,s))}Fi.copy(r).addScaledVector(i,t);let l=n.vertex(Fi,i,1,1,1,s);for(let e=0;e<3;e++)n.tri(c[e],c[(e+1)%3],l)}return n.build()}function ba(e,t){let n=new Ki;Yi(n,[{r:.045,y:-.01},{r:.04,y:.03},{r:.05,y:.05},{r:.03,y:.058},{r:.002,y:.06}],t===0?12:7),ea(n);let r=t===0?44:18,i=t===0?4:3,a=t===0?4:2;for(let t=0;t<r;t++){let o=t/r*Bi*3.1+e()*.3,s=t%3/3,c=.018+s*.025,l=X(e,.5,1.2)-s*.4,u=new B(Math.cos(o)*Math.cos(l),Math.sin(l),Math.sin(o)*Math.cos(l)),d=na(new B(Math.cos(o)*c,.055,Math.sin(o)*c),u,X(e,.08,.14),a,(e,t)=>{t.y-=.12,t.x+=Math.cos(o)*.1,t.z+=Math.sin(o)*.1}),f=e();Ji(n,d,d.map((e,t)=>.0065*(1-.35*t/a)),{sides:i,cap:!0,data:(e,t)=>[t,1,f]})}return n.build({ao:{radius:.04,strength:.8}})}function xa(e,t){let n=new Ki,r=[12,6,3][t];for(let i=0;i<r;i++){let r=e()*Bi,i=Math.sqrt(e())*.28,a=Math.cos(r)*i,o=Math.sin(r)*i,s=e(),c=+(e()<.4);if(e()<.55){let r=e()*Bi,i=X(e,.05,.14),l=X(e,.008,.014),u=new B(Math.cos(r),X(e,-.1,.25),Math.sin(r)),d=new B(a,l*.7,o);Ji(n,[d,d.clone().addScaledVector(u.normalize(),i)],[l,l*.8],{sides:t===0?5:3,cap:!0,data:()=>[0,c,s]})}else{let r=X(e,.025,.07),i=Gi(e,3,2,4),l=n.count,u=n.index.length;Qi(n,+(t===0),(e,t)=>{let n=1+.3*i(e.x,e.y,e.z);return t.set(a+e.x*r*n,Math.max(.3*r+e.y*r*.6*n,-.01),o+e.z*r*n),[0,c*.5,s]}),ea(n,l,u)}}return n.build({ao:{radius:.05,strength:1}})}function Sa(e,t){let n=new Ki,r=[10,6,3][t],i=[5,3,2][t];for(let a=0;a<r;a++){let r=e()*Bi,a=e()*.05,o=Math.cos(r)*a,s=Math.sin(r)*a,c=e()*Math.PI,l=X(e,.15,.32),u=X(e,.008,.011)*(t===2?1.6:1),d=Math.cos(c),f=Math.sin(c),p=X(e,-.15,.15),m=e(),h=n.count,g=n.index.length;for(let e=0;e<=i;e++){let t=e/i,r=t*l,a=p*r*t,c=u*(e===i?.4:1);Ii.set(-f,0,d);for(let e of[-1,1])Fi.set(o+d*e*c*.5-f*a,r,s+f*e*c*.5+d*a),n.vertex(Fi,Ii,t,.6+.4*t,e,m)}for(let e=0;e<i;e++)n.quad(h+e*2,h+e*2+1,h+e*2+3,h+e*2+2);n.backfaces(h,g)}return n.build()}function Ca(e,t){let n=new Ki,r=[18,10,6][t],i=[10,5,3][t],a=X(e,1,1.25),o=Gi(e,5,2,6),s=Gi(e,4,3,7),c=X(e,-.25,.25),l=e();return $i(n,r,i,(e,t,n)=>{let r=(e-.5)*2*a,i=.02+t*(.8*(.88+.12*o(Math.sin(r),Math.cos(r),0))*(1-.22*(Math.abs(r)/a)**3)-.02),u=Math.sin(r)*i*1.1,d=.06+Math.cos(r)*i,f=c*u*u+.03*t*s(u*2,d*2,0);return n.set(u,d,f),[t,0,l]},!1),Ji(n,[new B(0,-.02,0),new B(0,.08,0)],[.018,.012],{sides:t===0?5:3,data:()=>[0,1,l]}),n.build()}function wa(e,t){let n=new Ki,r=[9,5,3][t],i=[7,5,3][t]+Math.floor(e()*3),a=new B(X(e,-.02,.02),X(e,.08,.14),X(e,-.02,.02));Ji(n,[new B(0,-.02,0),a],[.012,.008],{sides:4,data:()=>[0,4,0]});let o=e()*Bi;for(let t=0;t<i;t++){let s=o+(t/Math.max(1,i-1)-.5)*X(e,1.4,2.2)+X(e,-.2,.2)+(e()<.3?Math.PI:0),c=X(e,.2,.6),l=new B(Math.cos(s)*c,1,Math.sin(s)*c).normalize(),u=X(e,.5,.95),d=X(e,.02,.08),f=na(a,l,u,r,(e,t)=>{t.y-=d*e/r}),p=X(e,.05,.08),m=e(),h=e()*Math.PI;for(let e=0;e<2;e++){let t=n.count;for(let t=0;t<=r;t++){let i=t/r,a=f[t],o=f[Math.min(r,t+1)].clone().sub(f[Math.max(0,t-1)]).normalize(),s=Ui(o).applyAxisAngle(o,h+e*Math.PI*.5),c=p*(e===0?1:.6)*Math.sin(Math.min(1,i*6)*Math.PI*.5)*(1-.55*i);Ii.crossVectors(o,s).normalize();for(let e of[-1,1])Fi.copy(a).addScaledVector(s,e*c),n.vertex(Fi,Ii,i,1,e,m)}for(let e=0;e<r;e++)n.quad(t+e*2,t+e*2+1,t+e*2+3,t+e*2+2)}}return n.build()}function Ta(e,t,n,r,i,a,o,s,c,l,u=.45){let d=e.count,f=e.index.length,p=new B().crossVectors(n,r).normalize(),m=[];for(let e=0;e<=s;e++){let a=e/s;m.push(t.clone().addScaledVector(n,a*i).addScaledVector(r,o*a*a))}for(let t=0;t<=s;t++){let n=t/s,r=m[Math.min(s,t+1)].clone().sub(m[Math.max(0,t-1)]).normalize();Ii.crossVectors(p,r).normalize();let i=a*(t===s?.35:1-.25*n);for(let r of[-1,1])Fi.copy(m[t]).addScaledVector(p,r*i*.5),e.vertex(Fi,Ii,n,u+(1-u)*n,r,l)}for(let t=0;t<s;t++)e.quad(d+t*2,d+t*2+1,d+t*2+3,d+t*2+2);e.backfaces(d,f)}function Ea(e,t){let n=new Ki,r=[];for(let t=0;t<140;t++){let t=e()*Bi,n=Math.sqrt(e())*.97,i=e()<.2,a=2+Math.floor(e()*3),o=e()*Math.PI,s=[];for(let t=0;t<4;t++)s.push([e(),e(),e(),e()]);r.push({x:Math.cos(t)*n,z:Math.sin(t)*n,manatee:i,nb:a,yaw:o,blades:s})}let i=[140,46,16][t],a=[2,1,1][t],o=[1,1.45,2.3][t],s=[4,2,1][t],c=new B(0,1,0),l=new B,u=new B,d=new B;for(let e=0;e<i;e++){let t=r[e],i=Math.min(t.nb,s);for(let e=0;e<i;e++){let[r,s,f,p]=t.blades[e],m=t.manatee?.22+r*.26:.1+r*.26,h=(t.manatee?.0035:.008+s*.005)*o,g=e-(i-1)/2;l.set(Math.cos(t.yaw),0,Math.sin(t.yaw)),u.copy(c).addScaledVector(l,g*.14+(f-.5)*.1).normalize();let _=(p-.3)*.35*m*Math.sign(g||1);d.set(t.x+l.x*.003*g,-.01,t.z+l.z*.003*g),Ta(n,d,u,l,m,h,_,a,0,f)}}return n.build()}function Da(e,t){let n=new Ki,r=3+Math.floor(e()*3),i=[28,11,4][t],a=[1,1.4,2.2][t],o=t===0?7:5,s=.25;for(let t=0;t<r;t++){let t=e()*Bi,r=Math.sqrt(e())*.13,c=e();ta([{p:new B(Math.cos(t)*r,0,Math.sin(t)*r),dir:new B(X(e,-.3,.3),1,X(e,-.3,.3)).normalize(),n:0}],i,t=>{let r=X(e,.011,.016)*a*(1-.25*t.p.y/s),i=t.p.clone().addScaledVector(t.dir,r),l=new B(Math.cos(c*20+t.n),.25,Math.sin(c*20+t.n)).normalize(),u=new B().crossVectors(l,t.dir).normalize(),d=new B().crossVectors(u,l).normalize(),f=n.count,p=n.index.length,m=Vi(i.y/s,0,1),h=e(),g=n.vertex(i,l,m,1,0,h);for(let e=0;e<o;e++){let t=e/o*Bi,a=1-.25*Math.max(0,Math.cos(t));Fi.copy(i).addScaledVector(u,Math.sin(t)*r*1.15).addScaledVector(d,Math.cos(t)*r*a),n.vertex(Fi,l,m,.9,0,h)}for(let e=0;e<o;e++)n.tri(g,f+1+e,f+1+(e+1)%o);if(n.backfaces(f,p),i.y>s||t.n>9)return null;let _=[],v=t.n>1&&e()<.35?2:1;for(let n=0;n<v;n++){let n=t.dir.clone().add(new B(X(e,-.35,.35),.15,X(e,-.35,.35))).normalize();_.push({p:i.clone().addScaledVector(t.dir,r*.35),dir:n,n:t.n+1})}return _})}return n.build()}function Oa(e,t){let n=new Ki,r=2+Math.floor(e()*4);for(let i=0;i<r;i++){let r=e()*Bi,a=i===0?0:X(e,.03,.1),o=Math.cos(r)*a,s=Math.sin(r)*a,c=X(e,.05,.1),l=new B(X(e,-.15,.15),1,X(e,-.15,.15)).normalize(),u=new B(o,-.01,s).addScaledVector(l,c),d=e();Ji(n,[new B(o,-.01,s),u],[.004,.0035],{sides:t===0?4:3,data:()=>[.5,0,d]});let f=n.count,p=n.index.length,m=X(e,.014,.022)*(t===2?1.2:1);Qi(n,+(t===0),(e,t)=>(t.set(u.x+e.x*m,u.y+m*.9+e.y*m*1.25,u.z+e.z*m),[1,1,d])),ea(n,f,p)}return n.build()}function ka(e,t){let n=new Ki,r=2+Math.floor(e()*3),i=.45,a=[7,4,2][t],o=[1,.4,.15][t],s=[1,1.5,2.2][t],c=new B(0,1,0);for(let l=0;l<r;l++){let r=e()*Bi,l=X(e,.1,.4),u=new B(Math.cos(r)*l,1,Math.sin(r)*l),d=X(e,.3,.5),f=X(e,.1,.25),p=na(new B(X(e,-.02,.02),-.01,X(e,-.02,.02)),u,d,a,(t,n)=>{n.x+=(e()-.5)*f,n.z+=(e()-.5)*f}),m=e();Ji(n,p,p.map((e,t)=>.0028*s*(1-.3*t/a)),{sides:3,cap:!1,data:e=>[Vi(p[e].y/i,0,1),0,m]});for(let r=0;r<14;r++){let l=(.15+.85*(r+e())/14)*a,u=Math.min(a-1,Math.floor(l)),d=p[u].clone().lerp(p[u+1],l-u),f=e()*Bi,h=X(e,.3,1.1),g=X(e,.025,.045),_=X(e,.005,.009),v=e()<.35;if(!(e()<o))continue;let y=new B(Math.cos(f)*Math.cos(h),Math.sin(h),Math.sin(f)*Math.cos(h)),b=new B().crossVectors(y,c).normalize();b.lengthSq()<.1&&b.set(1,0,0);let x=Vi(d.y/i,0,1);Ta(n,d,y,b,g,_*s,g*.3,1,1,e(),.7);for(let e=n.count-8;e<n.count;e++)n.data[e*4]=x,n.data[e*4+2]=1;if(v&&t===0){let e=n.count,t=n.index.length,r=d.clone().addScaledVector(y,-.004).addScaledVector(b,.006);Qi(n,0,(e,t)=>(t.copy(r).addScaledVector(e,.0035),[x,2,m])),ea(n,e,t)}}}return n.build()}function Aa(e,t){let n=new Ki,r=[16,10,6][t],i=[6,3,2][t],a=[3,1,1][t];for(let t=0;t<r;t++){let t=e()*Bi,r=Math.sqrt(e())*.2,o=Math.cos(t)*r,s=Math.sin(t)*r,c=e()*Math.PI,l=X(e,.08,.16),u=X(e,.1,.24)*(1-r*1.5),d=Gi(e,3,12,28),f=X(e,-.9,.9),p=e(),m=(e,t,n,r)=>{let i=(e-.5)*l,a=Math.abs(e-.5)*2,m=t*(u*(.8+.2*d(i,0,0))*(.45+.55*Math.sqrt(Math.max(0,1-a**2.5)))),h=c+f*t,g=n*.005*(1-.5*t)+.04*a*a*t+.01*d(i*4,m*4,0),_=Math.cos(h),v=Math.sin(h);return r.set(o+i*_-g*v,m-.01,s+i*v+g*_),[t,+(t>.8),p]},h=n.count,g=n.index.length;$i(n,i,a,(e,t,n)=>m(e,t,1,n),!1),$i(n,i,a,(e,t,n)=>m(1-e,t,-1,n),!1),ea(n,h,g)}return n.build({ao:{radius:.06,strength:.8}})}function ja(e,t){let n=new Ki,r=[5,3,1][t],i=[16,9,6][t],a=1+ +(e()<.55);for(let t=0;t<a;t++){let a=X(e,.4,.62)*(1-t*.3),o=.1+t*X(e,.14,.22),s=e()*Bi,c=X(e,2.6,3.8),l=X(e,0,.12),u=Gi(e,4,2,5),d=e(),f=(e,t,n,r)=>{let i=s+(e-.5)*c,f=1-.3*(Math.abs(e-.5)*2)**2,p=.03+t*a*f*(1+.1*u(Math.cos(i),0,Math.sin(i))),m=o+t*a*l-.08*t*t*t*a+.03*t*t*u(Math.cos(i)*3,2,Math.sin(i)*3)+n*.005*(1-t*.6);return r.set(Math.cos(i)*p,m,Math.sin(i)*p),[t,+(n>0),d]},p=n.count,m=n.index.length;$i(n,i,r,(e,t,n)=>f(e,t,1,n),!1),$i(n,i,r,(e,t,n)=>f(1-e,t,-1,n),!1);let h=[];for(let e=0;e<=i;e++){let t=new B,r=new B;f(e/i,1,1,t),f(e/i,1,-1,r),h.push(n.vertex(t,Ri,1,1,1,d),n.vertex(r,Ri,1,1,1,d))}for(let e=0;e<i;e++)n.quad(h[e*2],h[e*2+2],h[e*2+3],h[e*2+1]);ea(n,p,m)}let o=n.count,s=n.index.length;return Yi(n,[{r:.13,y:-.03,d:[0,0,0]},{r:.1,y:.06,d:[.1,0,0]},{r:.07,y:.14+(a-1)*.16,d:[.2,0,0]},{r:.002,y:.16+(a-1)*.16,d:[.2,0,0]}],t===0?9:6),ea(n,o,s),n.build({ao:{radius:.12,strength:1}})}function Ma(e,t){let n=new Ki,r=[4,3,3][t],i=[24,12,6][t],a=e()<.3?2:1;for(let o=0;o<a;o++){let a=e()*Bi,o=X(e,.3,.8),s=new B(Math.cos(a)*o,1,Math.sin(a)*o),c=X(e,1.1,1.8),l=X(e,.25,.45)*(e()<.5?1:-1),u=na(new B(0,-.01,0),s,c,i,(e,t)=>{let n=e/i;t.y+=.02,n>.45&&t.applyAxisAngle(Ri,l*(n-.45)*2)}),d=.0045*(t===2?1.8:1),f=e();Ji(n,u,u.map((e,t)=>d*(1-.5*t/i)),{sides:r,cap:!0,data:(e,t)=>[t,0,f]})}return n.build()}function Na(e,t){let n=new Ki,r=[4,3,3][t],i=.8,a=new B(0,1,0);return ta([{p:new B(0,-.02,0),dir:new B(X(e,-.1,.1),1,X(e,-.1,.1)),r:.014,len:X(e,.12,.18),depth:0}],[80,34,12][t],o=>{let s=na(o.p,o.dir,o.len,2,(t,n)=>{n.y+=.05,n.x+=(e()-.5)*.25,n.z+=(e()-.5)*.25}),c=o.depth>=6||s[2].y>i,l=o.r*.78,u=e(),d=s.map((e,n)=>Math.max(.0025,o.r+(l-o.r)*n/2)*(t===2?1.6:1));if(Ji(n,s,d,{sides:r,cap:c,data:e=>[Vi(s[e].y/i,0,1),0,u]}),c)return null;let f=s[2],p=f.clone().sub(s[1]).normalize(),m=[],h=o.depth<2?2:2+ +(e()<.4);for(let t=0;t<h;t++){let t=p.clone().add(Wi(e,new B).multiplyScalar(.75)).addScaledVector(a,.35).normalize();m.push({p:f.clone(),dir:t,r:l,len:o.len*X(e,.7,.95),depth:o.depth+1})}return m}),n.build({ao:{radius:.08,strength:.8}})}function Pa(e,t){let n=new Ki,r=[12,7,4][t],i=[7,4,2][t],a=X(e,.65,.9),o=X(e,.55,.75),s=X(e,.025,.04),c=Gi(e,4,3,8),l=Gi(e,4,4,9),u=X(e,.3,.8),d=e(),f=(e,t,n,r)=>{let i=(e-.5)*2,f=i*(a*.5*(.18+.82*Math.sin(Math.min(1,t*1.4)*Math.PI*.5))),p=Math.abs(i),m=t*(o*(.8+.2*c(f,0,0))*(.55+.45*Math.sqrt(Math.max(0,1-p*p)))),h=u*f*f+.05*l(f*2,m*2,0)*t+n*s*.5*(1-.4*t);return r.set(f,m-.02,h),[t,0,d]},p=n.count,m=n.index.length;$i(n,r,i,(e,t,n)=>f(e,t,1,n),!1),$i(n,r,i,(e,t,n)=>f(1-e,t,-1,n),!1);let h=[];for(let e=0;e<=r;e++){let t=new B,i=new B;f(e/r,1,1,t),f(e/r,1,-1,i),h.push(n.vertex(t,Ri,1,1,0,d),n.vertex(i,Ri,1,1,0,d))}for(let e=0;e<r;e++)n.quad(h[e*2],h[e*2+2],h[e*2+3],h[e*2+1]);for(let e of[0,1]){let t=[];for(let r=0;r<=i;r++){let a=new B,o=new B;f(e,r/i,1,a),f(e,r/i,-1,o),t.push(n.vertex(a,Ri,r/i,1,0,d),n.vertex(o,Ri,r/i,1,0,d))}for(let r=0;r<i;r++)e===0?n.quad(t[r*2],t[r*2+1],t[r*2+3],t[r*2+2]):n.quad(t[r*2],t[r*2+2],t[r*2+3],t[r*2+1])}return ea(n,p,m),n.build({ao:{radius:.15,strength:1}})}function Fa(e,t){let n=new Ki,r=[],i=new B(0,.03,0),a=new B(0,.002,0),o=e(),s=n.vertex(i,Ri,0,1,0,o);for(let t=0;t<10;t++){let i=t/10*Bi+e()*.08,a=t%2?.045:.12*X(e,.9,1.05),s=t%2?.022:.008;r.push(n.vertex(new B(Math.cos(i)*a,s,Math.sin(i)*a),Ri,1,1,0,o))}let c=n.vertex(a,new B(0,-1,0),0,1,0,o);for(let e=0;e<10;e++)n.tri(s,r[(e+1)%10],r[e]),n.tri(c,r[e],r[(e+1)%10]);return ea(n),n.build()}function Ia(e,t){let n=new Ki,r=Gi(e,3,3,6),i=X(e,-.3,.3);return Qi(n,t===0?2:1,(t,n)=>{let a=1+.12*r(t.x,t.y,t.z);return n.set(t.x*.13,.028+t.y*.026*a,t.z*.034*a+i*t.x*t.x*.1),[0,0,e()*.2]}),ea(n),n.build()}function La(e,t){let n=new Ki;return Qi(n,t===0?2:1,(e,t)=>{let n=e.x,r=Math.max(0,-n),i=.05*(1-.75*r*r)*(1+.12*Math.sin(Math.atan2(e.z,e.y)*7)*r),a=Math.max(0,e.z)*Math.max(0,1-Math.abs(n+.1))*.035;return t.set(n*.1,.04+e.y*i*.9,e.z*(i+a)),[0,1,0]}),ea(n),n.build()}var Ra=2.55;function za(e=64,t=8,n=90210){let i=et(n),a=t,o=a*a*a,s=new Uint8Array(e*e*e*4),c=e=>e*e*e*(e*(e*6-15)+10),l=new Int32Array(e),u=new Int32Array(e),d=new Float32Array(e),f=new Float32Array(e);for(let t=0;t<e;t++){let n=(t+.5)*a/e,r=Math.floor(n);l[t]=r%a,u[t]=(r+1)%a,d[t]=n-r,f[t]=c(n-r)}let p=new Float32Array(o),m=new Float32Array(o),h=new Float32Array(o);for(let t=0;t<4;t++){for(let e=0;e<o;e++){let t=i()*2-1,n=i()*Math.PI*2,r=Math.sqrt(1-t*t);p[e]=r*Math.cos(n),m[e]=r*Math.sin(n),h[e]=t}let n=(e,t,n,r,i,o)=>{let s=(n*a+t)*a+e;return p[s]*r+m[s]*i+h[s]*o};for(let r=0;r<e;r++){let i=l[r],a=u[r],o=d[r],c=f[r];for(let p=0;p<e;p++){let m=l[p],h=u[p],g=d[p],_=f[p];for(let v=0;v<e;v++){let y=l[v],b=u[v],x=d[v],S=f[v],C=n(y,m,i,x,g,o),w=n(b,m,i,x-1,g,o),T=n(y,h,i,x,g-1,o),E=n(b,h,i,x-1,g-1,o),D=n(y,m,a,x,g,o-1),O=n(b,m,a,x-1,g,o-1),k=n(y,h,a,x,g-1,o-1),A=n(b,h,a,x-1,g-1,o-1),j=C+(w-C)*S,ee=T+(E-T)*S,M=D+(O-D)*S,N=k+(A-k)*S,te=j+(ee-j)*_,P=te+(M+(N-M)*_-te)*c;s[((r*e+p)*e+v)*4+t]=Math.max(0,Math.min(255,Math.round((P*.55+.5)*255)))}}}}return new r({label:`reefNoise`,width:e,height:e,depth:e,dimension:`3d`,format:`rgba8unorm`,data:s,sampler:`linearRepeat`})}var Ba={rock:0,star:1,brain:2,brainWide:3,porites:4,acropora:5,finger:6,fire:7,plate:8,pillar:9,gorgonian:10,sponge:11,urchin:12,anemone:13,rubble:14,grass:15,fan:16,plume:17,lettuce:18,algae:19,sargassum:20},Va=new ge(z.swellDir.x,z.swellDir.y).normalize(),Ha=Math.PI*2,Ua=e=>{let t=String(e);return/[.e]/.test(t)?t:t+`.0`},Wa=e=>{let t=new Fe(e);return`vec3f( ${Ua(t.r)}, ${Ua(t.g)}, ${Ua(t.b)} )`},Ga=e=>e.getHex(),Ka=new We({name:`reefCommon`,deps:[s],code:`
fn reefUnpackColor( f: f32 ) -> vec3f {
	let u = u32( f + 0.5 ); // the value is exact, but interpolation may leave it a hair below
	let c = vec3f( f32( ( u >> 16u ) & 255u ), f32( ( u >> 8u ) & 255u ), f32( u & 255u ) ) / 255.0;
	return pow( c, vec3f( 2.2 ) );
}

fn rotateQ( q: vec4f, v: vec3f ) -> vec3f { return v + cross( q.xyz, cross( q.xyz, v ) + v * q.w ) * 2.0; }

// bump mapping from a scalar height field (Mikkelsen's surface gradient; the TSL version worked in
// view space, this one in world space: the construction is invariant under the view rotation)
fn bumpNormal( P: vec3f, N: vec3f, height: f32 ) -> vec3f {
	let dpx = dpdx( P ); let dpy = dpdy( P );
	let dhdx = dpdx( height ); let dhdy = dpdy( height );
	let r1 = cross( dpy, N ); let r2 = cross( N, dpx );
	let det = dot( dpx, r1 );
	let grad = sign( det ) * ( dhdx * r1 + dhdy * r2 );
	return normalize( abs( det ) * N - grad );
}
`});function qa(e){let t=e?e():null,n=``,r=[s];if(t&&t.module){r.push(t.module);for(let e=0;e<Math.min(2,t.cascades);e++){let r=Ua(t.sizes[e]);n+=`\t{ let smp = textureSampleLevel( oceanDisplacement, smpLinearRepeat, xz / ${r}, ${e}, 3.0 ); d += vec2f( smp.x, smp.z ) * exp( depth * ( - ${Ua(Ha)} / ${r} ) ); }\n`}}return{module:new We({name:`reefSurge`+(n?`-fft`:``),deps:r,code:`
const REEF_SWELL_DIR = vec2f( ${Ua(Va.x)}, ${Ua(Va.y)} );
const REEF_SWELL_SIDE = vec2f( ${Ua(-Va.y)}, ${Ua(Va.x)} );
fn reefSwell( xz: vec2f, t: f32 ) -> vec2f {
	let along = dot( xz, REEF_SWELL_DIR ); let across = dot( xz, REEF_SWELL_SIDE );
	let a = sin( t * ${Ua(Ha/8.2)} - along * ${Ua(Ha/70)} + sin( across * 0.021 ) * 1.5 ) * 0.3;
	let b = sin( t * ${Ua(Ha/5.3)} - along * ${Ua(Ha/34)} + across * 0.09 ) * 0.1;
	let c = sin( t * ${Ua(Ha/11.7)} + across * ${Ua(Ha/45)} ) * 0.07;
	return REEF_SWELL_DIR * ( a + b ) + REEF_SWELL_SIDE * c;
}
fn reefSurge( xz: vec2f, depth: f32, t: f32 ) -> vec2f {
	var d = vec2f( 0.0 );
${n}	return reefSwell( xz, t ) + d;
}
`}),call:(e,t,n)=>`reefSurge( ${e}, ${t}, ${n} )`}}var Ja={vReefColors:`vec2f`,vReefLocal:`vec3f`,vReefData:`vec4f`,vReefInfo:`vec3f`};function Ya(){return new l(`ReefView`,{position:[`vec3f`],range:[`f32`,45]})}function Xa(e,t,n,r=!1){let i=e.prefix,a=e.record(`index`);return`
	let kind = u32( v.aKind );
${r?`	let e = ${i}FadeEntry( kind, v.instance );
	o.vReefFade = vec2f( e.fade, e.outgoing );
	let index = e.index;`:`	let index = ${i}RecordIndex( kind, v.instance );`}
	let r0 = ${a[0]}; let q = ${a[1]}; let r2 = ${a[2]}; let r3 = ${a[3]};
	let seed = fract( r2.z ); // integer part: the instance's draw distance (m)
	let fadeEnd = min( floor( r2.z ), reefView.range );
	let grow = 1.0 - smoothstep( fadeEnd * 0.75, fadeEnd * 0.95, length( r0.xyz - reefView.position ) );
	let scale = r3.xyz * r0.w;
	var p = v.position * scale;
	o.vReefLocal = p;
	o.vReefData = v.aData;
	o.vReefColors = r2.xy;
	o.vReefInfo = vec3f( seed, r2.w, r0.w );
	let nrm = normalize( rotateQ( q, v.normal / scale ) );
	let flex = r3.w;
	if ( flex < 0.0 ) {
		// massive forms: a smooth per-colony warp so no two look cloned (the base stays put)
		let w = v.position * 3.1 + seed * 17.0;
		let off = vec3f( sin( w.y * 1.7 + w.z ), sin( w.z * 1.3 + w.x * 1.1 ) * 0.6, sin( w.x * 1.9 + w.y * 0.7 ) );
		p += off * ( - flex * r0.w * ( v.aData.x * 0.8 + 0.2 ) );
	}
	var world = rotateQ( q, p * grow ) + r0.xyz;
	var prev = world;
	if ( flex > 0.0 ) {
		// bend grows with the square of the position along the organism; tips lag behind
		let t = v.aData.x;
		let h = max( world.y - r0.y, 0.0 );
		let depth = max( frame.seaLevel - world.y, 0.0 );
		let sxz = r0.xz - REEF_SWELL_DIR * ( h * 4.0 );
		let sNow = ${t.call(`sxz`,`depth`,`frame.time`)};
		let sPrev = ${t.call(`sxz`,`depth`,`frame.time - frame.dt`)};
		let ph = frame.time * 1.7 + seed * 40.0 + v.aData.w * 12.0;
		let phPrev = ph - frame.dt * 1.7;
		let bend = flex * t * t * grow;
		let dNow = ( sNow + vec2f( sin( ph ), cos( ph * 0.77 ) ) * 0.06 ) * bend;
		let now = vec3f( dNow.x, - dot( dNow, dNow ) / ( max( h, 0.1 ) * 2.0 ), dNow.y );
		let dPrev = ( sPrev + vec2f( sin( phPrev ), cos( phPrev * 0.77 ) ) * 0.06 ) * bend;
		let before = vec3f( dPrev.x, - dot( dPrev, dPrev ) / ( max( h, 0.1 ) * 2.0 ), dPrev.y );
		world += now;
		prev = world - now + before;
	}
	v.useWorld = true;
	v.worldPos = world;
	v.worldNormal = nrm;
	v.prevWorldPos = prev;
`}var Za=new We({name:`reefFrag`,deps:[s,Ka],code:`
// pixel footprint in meters (computed once per pixel as reefPixel( in.P ) at the top), and a
// 1 -> 0 fade for patterns of the given spacing
fn reefPixel( P: vec3f ) -> f32 { return length( fwidth( ( frame.view * vec4f( P, 1.0 ) ).xyz ) ) * 0.7; }
fn reefFade( spacing: f32, px: f32 ) -> f32 { return 1.0 - smoothstep( 0.25, 0.6, px / spacing ); }

fn reefHue( c: vec3f, n: f32, amount: f32 ) -> vec3f { return c * ( vec3f( 1.0 ) + vec3f( n, n * 0.5, n * -0.5 ) * amount ); }

// cheap packed polyp / corallite bumps (0..1) with about \`spacing\` meters between them
fn reefPolyps( p: vec3f, spacing: f32 ) -> f32 {
	let q = p * ( PI / spacing );
	let w = q + sin( q.yzx * 0.47 ) * 1.4 + sin( q.zxy * 0.29 + 1.7 ) * 1.1;
	return abs( sin( w.x ) * sin( w.y ) * sin( w.z ) );
}

// Round features on a jittered 3D grid of \`size\` meters (one hash per pixel): distance from
// the cell's feature point (0 .. ~0.9) and a random value per cell. The surface slices the
// cells at random heights, so the cups / pits / pores vary in size. Returns ( d, h ).
fn reefCells( p: vec3f, size: f32 ) -> vec2f {
	let q = p / size;
	let h = mx_cell_noise_float3( floor( q ) );
	let c = vec3f( h, fract( h * 7.13 ), fract( h * 3.71 ) ) * 0.3 + 0.35;
	return vec2f( length( fract( q ) - c ), h );
}

// four noise values per fetch; the tile holds 8 noise cells, so sampling at p * k gives
// features of 1 / ( 8 k ) m
fn reefVol( p: vec3f ) -> vec4f { return ( textureSample( reefNoise, smpLinearRepeat, p ) - 0.5 ) * ${Ua(Ra)}; }
`}),Qa=Ba,$a=`
	// everything shared by the branches is computed up front
	let c1 = reefUnpackColor( in.vs.vReefColors.x );
	let c2 = reefUnpackColor( in.vs.vReefColors.y );
	let L = in.vs.vReefLocal; let D = in.vs.vReefData;
	let seed = in.vs.vReefInfo.x; let stype = floor( in.vs.vReefInfo.y + 0.5 );
	let t = D.x; let ao = D.y; let part = D.z; let rnd = D.w;
	let px = reefPixel( in.P );
	let P = L + seed * 17.0;
	let A = reefVol( P * 0.4 ); // ~30 cm features
	let B = reefVol( P * 1.25 + 0.37 ); // ~10 cm features
	let n1 = A.x; let n2 = B.x; // colony-scale mottling, blotches
	let base = reefHue( c1, n1, 0.18 ) * ( 1.0 + n2 * 0.12 );
	var albedo = base;
	var occl = ao;
	var height = 0.0;
	var rough = 0.8;
	var spec = 0.3;
	// light passing through thin tissue (blades, fronds, rods)
	var thin = select( select( 0.0, 0.3, stype == ${Ua(Qa.gorgonian)} || stype == ${Ua(Qa.lettuce)} || stype == ${Ua(Qa.algae)} ), 0.55, stype == ${Ua(Qa.grass)} || stype == ${Ua(Qa.sargassum)} );

	// turf-covered dead base where a colony meets the seabed
	let turf = mix( ${Wa(6181428)}, ${Wa(7494726)}, smoothstep( -0.3, 0.4, n2 ) );
	let up = sat( in.N.y );

	if ( stype == ${Ua(Qa.rock)} ) {

		// dead coral framework: algal turf with a sediment veneer on the tops, crustose coralline
		// algae (pink / lavender) spreading over sides and edges, small encrusting colonies and
		// sponges, bio-eroded pits and cracks
		let n3 = A.y; let n4 = B.y;
		// fine speckle and grain (turf filaments, coralline bumps, pores), fetched only where
		// they are resolved (most reef pixels are distant)
		var speck = 0.0; var grainF = 0.0;
		let fs = reefFade( 0.04, px );
		if ( fs > 0.001 ) {
			speck = reefVol( P * 3.2 + 0.71 ).x * fs;
			let fg = reefFade( 0.012, px );
			if ( fg > 0.001 ) {
				let gv = reefVol( P * 12.0 + 1.7 );
				grainF = ( gv.x + gv.y * 0.5 ) * fg;
			}
		}
		let turfC = mix( ${Wa(6970436)}, ${Wa(8811598)}, smoothstep( -0.4, 0.4, n2 + speck * 0.6 ) );
		var c = mix( base, turfC, smoothstep( -0.3, 0.3, n1 + up * 0.3 ) * 0.7 );
		// sediment veneer on flat tops
		c = mix( c, ${Wa(11050632)}, smoothstep( 0.82, 0.97, up ) * smoothstep( -0.1, 0.3, A.z ) * 0.55 );
		// coralline crusts
		let cca = smoothstep( 0.05, 0.3, n3 * 0.7 + n4 * 0.5 ) * ( 1.0 - up * 0.5 );
		c = mix( c, c2 * ( 0.88 + speck * 0.2 + grainF * 0.25 ), cca * 0.8 );
		// small encrusting colonies (mustard / brown / olive) with corallites
		let col = smoothstep( 0.18, 0.26, B.z + A.w * 0.25 );
		let colC = mix( mix( ${Wa(11046984)}, ${Wa(9071176)}, smoothstep( -0.3, 0.3, A.w ) ), ${Wa(8027210)}, smoothstep( 0.2, 0.5, A.x ) );
		let colPol = reefPolyps( P, 0.006 ) * reefFade( 0.006, px ) * col;
		c = mix( c, colC * ( 0.8 + colPol * 0.35 + grainF * 0.2 ), col * 0.75 );
		// encrusting sponges on the sides
		let sp = smoothstep( 0.3, 0.38, B.w + A.z * 0.3 ) * ( 1.0 - up * 0.7 );
		let spC = mix( mix( ${Wa(12609068)}, ${Wa(11024944)}, smoothstep( -0.2, 0.2, A.y ) ), mix( ${Wa(8010370)}, ${Wa(13148204)}, smoothstep( 0.1, 0.3, B.y ) ), smoothstep( 0.2, 0.4, A.w ) );
		c = mix( c, spC, sp * 0.9 );
		// bio-eroded pits of varied size, coral recruits here and there
		let pc = reefCells( P, 0.03 );
		let pitR = pc.y * 0.16 + 0.06;
		let pit = ( 1.0 - smoothstep( pitR, pitR + 0.08, pc.x ) ) * step( 0.55, fract( pc.y * 5.3 ) ) * smoothstep( 0.0, 0.3, - A.w ) * reefFade( 0.045, px );
		let rc = reefCells( P, 0.08 );
		let recruit = ( 1.0 - smoothstep( 0.2, 0.3, rc.x ) ) * step( 0.93, rc.y );
		c = mix( c, mix( ${Wa(11048520)}, ${Wa(11565648)}, fract( rc.y * 11.3 ) ), recruit * 0.9 );
		// rugged relief: ridged creases at two scales, rough grain; crevices stay dark
		let r3 = ( 1.0 - abs( n3 ) ) * 2.0 - 1.0;
		let r4 = ( 1.0 - abs( n4 ) ) * 2.0 - 1.0;
		let grain = speck * 1.4;
		let cav = smoothstep( -0.9, 0.2, r4 + grain * 0.4 + grainF * 0.3 );
		c = c * ( 0.88 + speck * 0.25 + grainF * 0.3 ) * ( 1.0 - pit * mix( 0.35, 0.7, pc.y ) ) * mix( 0.72, 1.0, cav );
		albedo = c;
		height = n1 * 0.04 + r3 * 0.016 + r4 * 0.008 + grain * 0.003 + grainF * 0.0018 + col * 0.003
			+ colPol * 0.0008 + sp * 0.002 + recruit * 0.004 - pit * 0.008;
		occl = occl * ( 1.0 - pit * 0.5 ) * mix( 0.65, 1.0, cav );
		rough = 0.95;

	} else if ( stype == ${Ua(Qa.star)} ) {

		// star coral: packed corallite cups with raised walls, mottled colony tissue
		let fz = reefFade( 0.006, px );
		let cup = reefCells( P, 0.0055 );
		let rim = smoothstep( 0.3, 0.55, cup.x ) * fz;
		let lump = B.z * reefFade( 0.05, px );
		let tone = mix( base, c2, smoothstep( 0.0, 0.3, n1 + n2 * 0.4 ) * 0.7 ) * ( 0.9 + lump * 0.15 );
		albedo = mix( tone * 0.7, tone * 1.12, rim + ( 1.0 - fz ) * 0.5 );
		height = rim * 0.0018 + n2 * 0.004 + lump * 0.004 + n1 * 0.01;
		rough = 0.78;

	} else if ( stype == ${Ua(Qa.brain)} || stype == ${Ua(Qa.brainWide)} ) {

		// brain corals: meandering valleys (the zero set of warped noise); wide-valley species
		// have a pale groove along the ridge
		let wide = stype == ${Ua(Qa.brainWide)};
		let freq = select( 52.0, 28.0, wide ) * mix( 0.85, 1.15, fract( seed * 7.3 ) );
		let q = P * freq;
		let wq = q + reefVol( q * ${Ua(.31/8)} + seed ).xyz * 0.9;
		let mn = mx_noise_float3( wq );
		let aa = max( px * freq * 2.2, 1e-4 ); // ~ fwidth( mn ): no derivatives in divergent branches
		let width = select( 0.075, 0.12, wide );
		let ridge = mix( 0.55, smoothstep( width - aa, width + aa, abs( mn ) ), reefFade( 1.0 / freq, px ) );
		let valley = mix( c2, base * 0.55, 0.35 );
		let top = base * 1.15;
		let groove = smoothstep( 0.3, 0.34, abs( mn ) ) * ( 1.0 - smoothstep( 0.36, 0.4, abs( mn ) ) ) * reefFade( 0.5 / freq, px ) * select( 0.7, 1.0, wide );
		albedo = mix( valley, top, ridge ) * ( 1.0 - groove * 0.25 );
		height = ridge * select( 0.0035, 0.006, wide ) - groove * 0.001 + n1 * 0.006;
		rough = 0.7;

	} else if ( stype == ${Ua(Qa.porites)} ) {

		// mustard hill / starlet corals: fine pitted surface, knobby, mottled
		let pit = reefPolyps( P, 0.004 ) * reefFade( 0.004, px );
		let knob = reefPolyps( P + 3.3, 0.025 ) * reefFade( 0.025, px );
		let tone = mix( base, c2, smoothstep( 0.1, 0.4, n1 ) * 0.5 );
		albedo = tone * ( 0.74 + pit * 0.22 + knob * 0.28 );
		height = pit * 0.0008 + knob * 0.006 + n2 * 0.008 + B.z * 0.004;
		rough = 0.75;

	} else if ( stype == ${Ua(Qa.acropora)} ) {

		// elkhorn / staghorn: protruding corallites (a rough, bumpy surface), mottled
		// golden-brown tissue, a thin pale growing margin at the very tips
		let fz = reefFade( 0.005, px );
		let bump = reefPolyps( P, 0.005 ) * fz;
		let rough2 = reefVol( P * 4.75 ).x * reefFade( 0.04, px );
		let tip = smoothstep( 0.6, 1.0, part ) * smoothstep( 0.9, 1.0, t );
		let mott = mix( base, base * vec3f( 1.1, 0.95, 0.8 ), smoothstep( -0.3, 0.4, n2 ) );
		albedo = mix( mott, c2, tip * 0.8 ) * ( 0.84 + bump * 0.2 + rough2 * 0.14 );
		height = bump * 0.0016 + rough2 * 0.0025 + n2 * 0.002;
		rough = 0.8;

	} else if ( stype == ${Ua(Qa.finger)} || stype == ${Ua(Qa.pillar)} ) {

		// finger / pillar corals: fuzzy with extended polyps, blunt pale tips
		let fzv = reefVol( P * 18.0 );
		let fz = fzv.x * reefFade( 0.008, px ) + fzv.y * reefFade( 0.03, px ) * 0.6;
		let tip = smoothstep( 0.5, 1.0, part );
		albedo = mix( base, c2, tip * 0.6 ) * ( 0.88 + fz * 0.25 );
		height = fz * 0.002;
		rough = 0.95;

	} else if ( stype == ${Ua(Qa.fire)} ) {

		// fire coral: smooth, finely porous, mottled mustard with white growing edges
		let edge = smoothstep( 0.86, 1.0, t ) * ( part * 0.5 + 0.5 );
		let mott = mix( base, base * vec3f( 1.1, 1.0, 0.75 ), smoothstep( -0.3, 0.3, n2 ) );
		let pore = reefPolyps( P, 0.003 ) * reefFade( 0.003, px );
		albedo = mix( mott, c2, edge * 0.85 ) * ( 0.92 + pore * 0.12 );
		height = n2 * 0.004 + B.z * 0.002 + pore * 0.0004;
		rough = 0.6;

	} else if ( stype == ${Ua(Qa.plate)} ) {

		// plate corals: concentric ridges on top, pale growing margin, darker underside
		let r = length( L.xz );
		let ridges = sin( r * 260.0 + n1 * 3.0 ) * reefFade( 0.025, px ) * part;
		let margin = smoothstep( 0.85, 1.0, t );
		albedo = mix( base * mix( 0.55, 1.0, part ), c2, margin * 0.7 ) * ( 1.0 + ridges * 0.08 );
		height = ridges * 0.0012;
		rough = 0.7;

	} else if ( stype == ${Ua(Qa.gorgonian)} ) {

		// sea rods / whips: fuzzy with polyps; tips a little paler
		let fz = reefVol( P * 27.0 ).x * reefFade( 0.006, px );
		albedo = mix( base, c2, smoothstep( 0.6, 1.0, t ) * 0.5 ) * ( 0.85 + fz * 0.25 );
		height = fz * 0.001;
		rough = 0.95;

	} else if ( stype == ${Ua(Qa.sponge)} ) {

		// sponges: pores and oscula, a dark inner cavity
		let fz = reefFade( 0.008, px );
		let pc = reefCells( P, 0.009 );
		let pore = ( 1.0 - smoothstep( 0.1, 0.25, pc.x ) ) * fz;
		let inner = part;
		albedo = base * ( 1.0 - pore * 0.45 ) * mix( 1.0, 0.3, inner );
		height = pore * -0.0015 + n2 * 0.004;
		occl = ao * mix( 1.0, 0.45, inner );
		rough = 0.92;

	} else if ( stype == ${Ua(Qa.urchin)} ) {

		// long-spined urchin: glossy black spines with faint bands, dark purple test
		let band = ( sin( t * 40.0 ) * 0.5 + 0.5 ) * part * 0.15;
		albedo = mix( c2, c1, part ) + band * 0.02;
		rough = 0.35;
		spec = 1.0;

	} else if ( stype == ${Ua(Qa.anemone)} ) {

		// anemone: pale translucent tentacles with coloured tips
		albedo = mix( c1, c2, smoothstep( 0.6, 1.0, t ) * part );
		rough = 0.6;
		spec = 0.6;

	} else if ( stype == ${Ua(Qa.rubble)} ) {

		// rubble: bleached fragments and turf-covered pieces
		let bleached = mix( ${Wa(13946044)}, ${Wa(12168600)}, n2 * 0.5 + 0.5 );
		let turfed = mix( turf, c2, smoothstep( 0.2, 0.6, n1 ) * 0.6 );
		albedo = mix( turfed, bleached, part );
		height = reefPolyps( P, 0.004 ) * 0.0008 * reefFade( 0.004, px );
		rough = 0.9;

	} else if ( stype == ${Ua(Qa.lettuce)} ) {

		// lettuce coral: thin brown blades with fine ridges running up to a pale, growing edge
		let r = reefFade( 0.004, px );
		let ridges = sin( ( L.x + L.z ) * 700.0 + n1 * 4.0 ) * r;
		let edgeK = smoothstep( 0.82, 1.0, t );
		albedo = mix( base * ( 0.9 + ridges * 0.08 ), c2, edgeK * 0.75 );
		height = ridges * 0.0007 + n2 * 0.002;
		rough = 0.7;

	} else if ( stype == ${Ua(Qa.algae)} ) {

		// calcareous green algae: segments / tufts dusted with lime, paler at the edges
		let lime = smoothstep( 0.0, 0.6, n2 + t * 0.4 ) * 0.35;
		let tuft = part;
		albedo = mix( base, c2, lime + tuft * 0.2 ) * mix( 0.85, 1.05, rnd );
		rough = 0.85;

	} else if ( stype == ${Ua(Qa.sargassum)} ) {

		// Sargassum: olive-golden fronds, darker wiry axes, amber gas bladders
		let leaf = select( 0.0, 1.0, part > 0.5 && part < 1.5 );
		let bladder = select( 0.0, 1.0, part > 1.5 );
		let tone = base * mix( 0.8, 1.15, rnd ) * mix( 0.75, 1.05, t );
		albedo = mix( mix( tone * 0.6, tone, leaf ), ${Wa(11041328)}, bladder * 0.7 );
		rough = 0.55;
		spec = 0.45;

	} else {

		// seagrass: dark bases, epiphyte-covered older tips
		let aged = mix( base, ${Wa(9075784)}, 0.6 );
		let tip = smoothstep( 0.5, 1.0, t ) * ( fract( rnd * 13.7 ) * 0.7 + 0.3 );
		albedo = mix( base * mix( 0.55, 1.0, smoothstep( 0.0, 0.4, t ) ), aged, tip );
		rough = 0.6;

	}

	// the attached base of colonies is dead, turf-covered skeleton, with a paler growing
	// margin of living tissue just above it
	let colonyK = select( 0.0, 1.0, stype > 0.5 && stype < 9.5 );
	let edge = t + n2 * 0.03;
	let deadBase = ( 1.0 - smoothstep( 0.0, 0.06, edge ) ) * colonyK;
	let margin = smoothstep( 0.04, 0.07, edge ) * ( 1.0 - smoothstep( 0.07, 0.12, edge ) ) * colonyK;
	albedo = mix( albedo, turf, deadBase * 0.9 ) * ( 1.0 + margin * 0.25 );
	// crevices also receive less direct light
	s.albedo = albedo * mix( 0.6, 1.0, occl );
	s.normal = bumpNormal( in.P, in.N, height );
	s.roughness = rough;
	s.ao = occl;
	s.specularIntensity = spec;
	let back = sat( dot( - in.N, frame.sunDir ) ) * 0.8 + 0.2;
	s.translucency = albedo * ( thin * back );
`,eo=`
	let c1 = reefUnpackColor( in.vs.vReefColors.x );
	let c2 = reefUnpackColor( in.vs.vReefColors.y );
	let L = in.vs.vReefLocal; let D = in.vs.vReefData;
	let seed = in.vs.vReefInfo.x; let stype = floor( in.vs.vReefInfo.y + 0.5 ); let sc = in.vs.vReefInfo.z;
	let t = D.x; let part = D.z; let rnd = D.w;
	let px = reefPixel( in.P );
	let dither = interleavedGradientNoise( in.pixel + fract( frame.time * 7.3 ) * 97.0 );
	var mask = 1.0;
	var fanAlbedo = vec3f( 0.0 );
	if ( stype == ${Ua(Qa.fan)} ) {

		// fine net of anastomosing branchlets (~7 mm mesh, cells stretched along the radial
		// veins) and main veins forking outward from the stalk. Where the mesh gets too fine
		// to resolve the holes fill in (a solid silhouette): holes cost overdraw.
		let q = L.xy + seed * 3.1;
		let cell = 0.007;
		let resolve = smoothstep( 0.3, 1.0, px / cell );
		let rel = L.xy - vec2f( 0.0, sc * 0.06 );
		let r = length( rel ) / sc;
		let th = atan2( rel.x, rel.y );
		let forks = select( select( 20.0, 10.0, r < 0.48 ), 5.0, r < 0.22 );
		let wv = reefVol( vec3f( r * 0.75, seed * 1.1, q.x * 0.5 ) );
		let vv = abs( fract( th * forks / PI + wv.x * 0.35 ) - 0.5 ) * 2.0;
		let veinW = mix( 0.12, 0.035, r );
		let vein = 1.0 - smoothstep( veinW, veinW + 0.03, vv );
		var strand = select( 0.0, 1.0, dither < 0.72 );
		if ( resolve < 0.98 ) {
			let net = mx_worley_noise_vec2_2( vec2f( q.x, q.y * 0.55 ) / cell, 0.9 );
			let edge = sqrt( net.y ) - sqrt( net.x );
			strand = select( 0.0, 1.0, edge < 0.16 || dither < resolve * 0.72 );
		}
		mask = select( 0.0, 1.0, strand > 0.5 || vein > 0.5 || part > 0.5 || t < 0.05 );
		let tone = wv.y * 0.5 + 0.5;
		// a filled-in (distant) fan is darker: holes let the background through
		let col = mix( c1 * mix( 0.8, 1.1, tone ), c2, vein * 0.35 );
		fanAlbedo = mix( col, vec3f( dot( col, vec3f( 0.3, 0.5, 0.2 ) ) ), resolve * 0.45 ) * mix( 1.0, 0.7, resolve );

	} else {

		// plume: pinnules angled toward the branch tip on both sides of the rachis, of
		// uneven length; filled in where they can't be resolved
		let a = abs( part );
		let stem = part > 3.0;
		let k = t * 150.0 - a * 2.4 + rnd * 5.0;
		let lines = fract( k );
		let reach = 0.55 + fract( floor( k ) * 0.618 + rnd ) * 0.45;
		let pin = lines < 0.32 && a < reach;
		let resolve = smoothstep( 0.3, 1.0, px / ( sc * 0.0045 ) );
		let edge = a < mix( 1.0, 0.75, resolve );
		let solid = stem || a < 0.07 || pin || ( dither < resolve && edge );
		mask = select( 0.0, 1.0, solid );
		fanAlbedo = mix( c1, c2, a * 0.5 ) * mix( 0.8, 1.1, rnd ) * mix( 1.0, 0.8, resolve );

	}
	s.alpha = mask;
	s.albedo = fanAlbedo;
	s.specularIntensity = 0.2;
	// light shining through the thin tissue
	let back = sat( dot( - in.N, frame.sunDir ) );
	s.translucency = fanAlbedo * ( back * 0.4 + 0.05 );
`;function to({hard:e,soft:t,getOcean:n,noise:r,view:i,fade:a=!1}){let o=qa(n),c=i&&i.structName?i:i.block,l={modules:[s,Ka,Za,o.module,Ne],textures:{reefNoise:r},bindings:{reefView:{uniform:c}},attributes:{aKind:`f32`,aData:`vec4f`},varyings:a?{...Ja,vReefFade:`vec2f`}:{...Ja},roughness:.8,metalness:0},u=a?`
	if ( ! lodFadeVisible( in.pixel, in.vs.vReefFade.x, in.vs.vReefFade.y > 0.5 ) ) { discard; }
`:``;return{hard:new Me({...l,modules:[...l.modules,e.module],name:a?`ReefFade`:`Reef`,vertex:Xa(e,o,c,a),surface:u+$a}),soft:new Me({...l,modules:[...l.modules,t.module],name:a?`ReefSoftFade`:`ReefSoft`,roughness:.85,side:`double`,alphaTest:.5,vertex:Xa(t,o,c,a),surface:u+eo})}}var no=Math.PI*2,ro=class{constructor(){this.pos=[],this.dat=[],this.idx=[]}v(e,t,n,r,i,a,o){return this.pos.push(e,t,n),this.dat.push(r,i,a,o),this.pos.length/3-1}build(){let e=new w;return e.setAttribute(`position`,new a(this.pos,3)),e.setAttribute(`aData`,new a(this.dat,4)),e.setIndex(this.idx),e.computeVertexNormals(),e.computeBoundingSphere(),e}};function io(e,t,n,r,i,a=!0){let o=[];for(let a=0;a<t.length;a++){let s=t[a],c=t[Math.min(a+1,t.length-1)],l=t[Math.max(a-1,0)],u=new B(c[0]-l[0],c[1]-l[1],c[2]-l[2]).normalize(),d=new B(0,1,0).cross(u);d.lengthSq()<1e-6&&d.set(1,0,0),d.normalize();let f=new B().crossVectors(u,d),p=[],m=a/(t.length-1),[h,g]=i(a,m);for(let t=0;t<n;t++){let i=t/n*no,a=s[3];p.push(e.v(s[0]+(d.x*Math.cos(i)+f.x*Math.sin(i))*a,s[1]+(d.y*Math.cos(i)+f.y*Math.sin(i))*a*(s[4]??1),s[2]+(d.z*Math.cos(i)+f.z*Math.sin(i))*a,.5-s[2],r,h,g))}o.push(p)}for(let t=0;t<o.length-1;t++)for(let r=0;r<n;r++){let i=o[t][r],a=o[t][(r+1)%n],s=o[t+1][(r+1)%n],c=o[t+1][r];e.idx.push(i,c,a,a,c,s)}if(a){let a=o[o.length-1],s=t[t.length-1],c=e.v(s[0],s[1],s[2],.5-s[2],r,...i(t.length-1,1));for(let t=0;t<n;t++)e.idx.push(a[t],c,a[(t+1)%n])}}function ao({lod:e=0,eagle:t=!1}={}){let n=new ro,r=e?20:44,i=e?4:9,a=t?[[0,.27],[.05,.25],[.07,.19],[.2,.12],[.36,.04],[.5,-.07],[.42,-.09],[.26,-.11],[.13,-.17],[.04,-.2],[0,-.2]]:[[0,.43],[.08,.37],[.3,.17],[.47,.02],[.5,-.03],[.44,-.12],[.26,-.3],[.12,-.4],[0,-.42]],o=[...a,...a.slice(1,-1).reverse().map(e=>[-e[0],e[1]])],s=e=>{let t=Math.sin(e),n=Math.cos(e),r=0;for(let e=0;e<o.length;e++){let i=o[e],a=o[(e+1)%o.length],s=a[0]-i[0],c=a[1]-i[1],l=t*c-n*s;if(Math.abs(l)<1e-9)continue;let u=(i[0]*c-i[1]*s)/l,d=(i[0]*n-i[1]*t)/l;u>0&&d>=0&&d<=1&&(r=Math.max(r,u))}return r},c=t?.23:.07,l=t?.07:.06;for(let e of[1,-1]){let a=[],o=n.v(0,e*l*(e>0?1:.4),c,.5-c,y.DISC,0,e);for(let o=1;o<=i;o++){let u=o/i,d=[];for(let i=0;i<r;i++){let a=i/r*no,o=s(a)*u,f=Math.sin(a)*o,p=c+Math.cos(a)*o*1,m=e*(l*Math.exp(-(f*f)/(t?.012:.02)-((p-c)/.28)**2)*(e>0?1:.45)+.004*(1-u));d.push(n.v(f,m,p,.5-p,y.DISC,Math.abs(f)/.5,e))}a.push(d)}for(let t=0;t<r;t++){let s=(t+1)%r;e>0?n.idx.push(o,a[0][t],a[0][s]):n.idx.push(o,a[0][s],a[0][t]);for(let r=0;r<i-1;r++){let i=a[r][t],o=a[r][s],c=a[r+1][s],l=a[r+1][t];e>0?n.idx.push(i,l,o,o,l,c):n.idx.push(i,o,l,o,c,l)}}}if(e===0)for(let e of[1,-1]){let r=e*(t?.09:.06),i=c+(t?.13:.16);io(n,[[r,l*.7,i+.012,.004],[r,l*.85,i,.013],[r,l*.9,i-.012,.004]],6,y.EYE,()=>[0,0])}let u=t?1:.62,d=c-(t?.19:.4),f=[],p=e?4:10;for(let e=0;e<=p;e++){let n=e/p;f.push([0,.01-n*.01,d-n*u,(t?.014:.026)*(1-n)+.002,.8])}return io(n,f,e?3:5,y.WHIP,()=>[0,1]),n.build()}function oo({lod:e=0}={}){let t=new ro,n=.72,r=.56,i=.2,a=-.02,o=e?14:30,s=e?3:7,c=e=>{let t=Math.sin(e),i=Math.cos(e);return 1/Math.sqrt(t*t/(r*r/4)+i*i/(n*n/4))*(1-.12*Math.max(0,-i)**3)*(1+.04*Math.max(0,i))};for(let e of[!0,!1]){let l=[],u=t.v(0,e?i:-.07,a,.52,e?y.CARAPACE:y.SKIN,0,e?0:2);for(let u=1;u<=s;u++){let d=u/s,f=[];for(let s=0;s<o;s++){let l=s/o*no,u=c(l)*d,p=Math.sin(l)*u,m=a+Math.cos(l)*u,h=e?i*(1-d*d)**.6*(1-.1*Math.cos(l))-.02*d*d:-.07*(1-d*d*d)-.015;f.push(t.v(p,h,m,.5-m,e?y.CARAPACE:y.SKIN,p/(r/2),e?(m-a)/(n/2):2))}l.push(f)}for(let n=0;n<o;n++){let r=(n+1)%o;e?t.idx.push(u,l[0][n],l[0][r]):t.idx.push(u,l[0][r],l[0][n]);for(let i=0;i<s-1;i++){let a=l[i][n],o=l[i][r],s=l[i+1][r],c=l[i+1][n];e?t.idx.push(a,c,o,o,c,s):t.idx.push(a,o,c,o,s,c)}}}if(io(t,[[0,0,.25999999999999995,.075,.75],[0,.01,.36,.065,.8],[0,.02,.43999999999999995,.07,.85],[0,.02,.5,.06,.8],[0,0,.54,.03,.7]],e?5:9,y.SKIN,()=>[0,1]),e===0)for(let e of[1,-1]){let n=e*.052;io(t,[[n,.035,.482,.004],[n*1.08,.037,.47,.013],[n,.035,.45799999999999996,.004]],6,y.EYE,()=>[0,0])}let l=(n,r,i,a,o,s)=>{let c=[],l=e?4:8;for(let e=0;e<=l;e++){let t=e/l,n=s*(.55+.9*Math.sin(Math.PI*Math.min(1,.15+t*.95)))*(1-.7*t*t),u=r+a[0]*o*t,d=i+a[2]*o*t-o*.25*t*t;c.push([u,-.03-t*.02,d,n,.22])}io(t,c,e?4:7,y.FLIPPER,(e,t)=>[t,n])},u=Math.SQRT1_2;return l(0,.2,.18000000000000002,[u*1.2,0,u*.2],.48,.07),l(1,-.2,.18000000000000002,[-u*1.2,0,u*.2],.48,.07),l(2,.16,-.30000000000000004,[.8,0,-.6],.2,.06),l(3,-.16,-.30000000000000004,[-.8,0,-.6],.2,.06),io(t,[[0,-.02,-.36,.035,.6],[0,-.03,a-n/2-.08,.004,.6]],e?3:5,y.SKIN,()=>[0,1]),t.build()}var so=Math.PI*2,co=-.7,lo=.18,uo=45,fo=65,po=9.81,mo=[320,80,22],ho=1.15,go={cruise:1,max:2.5,burst:6,accel:4,sep:2,nbr:5,wSep:5,wAli:1,wCoh:.8,wGoal:1,flee:3.5,depth:[.1,.5],homeRadius:6,amp:.08,freq:[1.6,.9],ceiling:co,minDepth:1.2,band:[1.5,20]},_o={bait:{model:`silverside`,length:[.06,.09],mode:`bait`,cruise:1.8,max:4,burst:10,accel:7,flee:3,depth:[.35,.75],amp:.1,freq:[3,1.1]},silverside:{model:`silverside`,length:[.06,.09],mode:`school`,cruise:1.6,max:3.5,burst:9,accel:6,sep:1.8,nbr:7,wSep:7,wAli:2.6,wCoh:1.4,wGoal:.7,flee:4.5,depth:[.35,.8],homeRadius:18,amp:.1,freq:[3,1.1],band:[4,20]},chromis:{model:`chromis`,length:[.08,.11],mode:`hover`,cruise:.8,max:2.5,burst:7,accel:5,sep:2.2,nbr:6,wAli:.5,wCoh:.5,flee:3,depth:[.12,.45],homeRadius:3,freq:[2.5,.9],amp:.1,band:[4,16]},grunt:{model:`grunt`,length:[.16,.24],mode:`mill`,cruise:.45,max:1.8,burst:5,accel:3,sep:1.6,nbr:4,wAli:1.8,wCoh:1,wGoal:.9,depth:[.04,.2],homeRadius:1.5,band:[2.5,10]},yellowtail:{model:`yellowtail`,length:[.25,.36],mode:`school`,cruise:.8,max:2.2,burst:5,accel:3,sep:1.8,wAli:1.6,wGoal:.7,flee:5,depth:[.15,.5],homeRadius:16,freq:[1.5,.9],band:[3,14]},tang:{model:`tang`,length:[.15,.24],mode:`forage`,cruise:.7,max:2,burst:5,accel:3,sep:1.8,wAli:1,wCoh:.7,wGoal:.9,flee:4,depth:[.03,.2],homeRadius:14,amp:.07,band:[2,9]},sergeant:{model:`sergeant`,length:[.12,.17],mode:`hover`,cruise:.6,max:2,burst:6,accel:4,wAli:.6,wCoh:.6,flee:3.2,depth:[.08,.3],homeRadius:2,amp:.09,freq:[2,.9],band:[1.5,6]},wrasse:{model:`wrasse`,length:[.07,.12],mode:`forage`,cruise:1.3,max:3,burst:7,accel:6,wAli:.5,wCoh:.6,wGoal:1.2,flee:2.5,depth:[.02,.1],homeRadius:5,amp:.1,freq:[2.5,1],band:[1.5,9]},parrot:{model:`parrot`,length:[.3,.45],mode:`forage`,cruise:.55,max:1.6,burst:4,accel:2,sep:2.2,nbr:6,wSep:4,wAli:.6,wCoh:.5,flee:4.5,depth:[.02,.1],homeRadius:18,amp:.05,freq:[1,.6],band:[2,12]},angel:{model:`angel`,length:[.25,.35],mode:`pair`,cruise:.45,max:1.4,burst:3.5,accel:2,sep:1.5,nbr:4,wSep:3,wAli:.8,wCoh:1.2,depth:[.04,.15],homeRadius:3,amp:.05,freq:[1,.6],band:[5,16]},grouper:{model:`grouper`,length:[.6,.85],mode:`lurk`,cruise:.15,max:1.2,burst:3,accel:1.5,sep:1,nbr:2,wSep:1,wAli:0,wCoh:0,wGoal:.8,flee:3,depth:[0,.05],homeRadius:2.5,amp:.04,freq:[.6,.6],band:[5,16]},barracuda:{model:`barracuda`,length:[1,1.35],mode:`solo`,cruise:.15,max:1.2,burst:3,accel:1.2,sep:1,nbr:2,wSep:1,wAli:0,wCoh:0,wGoal:.6,depth:[.3,.6],homeRadius:10,amp:.035,freq:[.5,.8],band:[4,16]},jack:{model:`jack`,length:[.4,.6],mode:`patrol`,cruise:1.1,max:2.6,burst:5,accel:3,sep:2,nbr:5,wAli:1.4,wCoh:.9,wGoal:.9,flee:4,depth:[.25,.6],homeRadius:20,amp:.07,freq:[1.6,.8],band:[6,20]},eagleRay:{model:`eagleRay`,length:[1.6,2],mode:`cruise`,cruise:.35,max:.9,burst:1.8,accel:.8,sep:1,nbr:2,wSep:1,wAli:0,wCoh:0,wGoal:.8,flee:5,depth:[.25,.55],homeRadius:30,amp:.13,freq:[.45,.2],band:[6,20]},stingray:{model:`stingray`,length:[.9,1.3],mode:`glide`,cruise:.3,max:.8,burst:1.6,accel:.8,sep:1,nbr:2,wSep:1,wAli:0,wCoh:0,wGoal:.8,flee:3.5,depth:[0,0],homeRadius:14,amp:.05,freq:[.9,.5],band:[2.5,16]},turtle:{model:`turtle`,length:[.9,1.1],mode:`turtle`,cruise:.3,max:.8,burst:1.4,accel:.6,sep:1,nbr:2,wSep:1,wAli:0,wCoh:0,wGoal:.7,flee:4,depth:[.15,.6],homeRadius:25,amp:0,freq:[.3,.25],ceiling:-.25,band:[3,12]},tarpon:{model:`tarpon`,length:[1.3,1.8],mode:`cruise`,cruise:.3,max:1.2,burst:3,accel:1,sep:1.5,nbr:3,wSep:2,wAli:.8,wCoh:.5,wGoal:.7,flee:5,depth:[.3,.7],homeRadius:25,amp:.04,freq:[.5,.7],band:[4,14]},needlefish:{model:`needlefish`,length:[.5,.8],mode:`surface`,cruise:.9,max:2.5,burst:6,accel:3,sep:3,nbr:4,wSep:3,wAli:1,wCoh:.5,wGoal:.9,flee:4,homeRadius:25,amp:.05,freq:[1.2,.7],ceiling:-.12,minDepth:1,band:[1.8,12]},mullet:{model:`mullet`,length:[.3,.4],mode:`jumper`,cruise:.8,max:2.2,burst:5,accel:3,sep:1.8,nbr:5,wAli:1.5,wCoh:1,wGoal:.8,flee:4,depth:[.3,.9],homeRadius:14,amp:.07,freq:[1.5,.9],ceiling:-.25,minDepth:1.2,band:[1.8,4.5]},fry:{model:`silverside`,length:[.045,.065],mode:`fry`,cruise:2,max:4,burst:14,accel:9,sep:1.6,nbr:8,wSep:7,wAli:2.4,wCoh:1.6,wGoal:.9,flee:3.2,depth:[.3,.8],homeRadius:6,amp:.11,freq:[3.5,1.2],ceiling:-.2,minDepth:.5,band:[.5,3.5]},pierGrunt:{model:`grunt`,length:[.16,.26],mode:`pile`,cruise:.45,max:1.8,burst:5,accel:3,sep:1.6,nbr:4,wAli:1.4,wCoh:.9,depth:[.1,.5],homeRadius:1.6,band:[2,6]},pierSnapper:{model:`yellowtail`,length:[.25,.34],mode:`pile`,cruise:.6,max:2.2,burst:5,accel:3,sep:1.8,wAli:1.4,wCoh:.8,flee:4.5,depth:[.3,.8],homeRadius:2.5,freq:[1.5,.9],band:[2,6]},pilot:{model:`jack`,length:[.25,.4],mode:`escort`,cruise:1.2,max:3.5,burst:7,accel:5,flee:2,amp:.07,freq:[1.8,.9],ceiling:-.3,minDepth:2,band:[0,1e9]},juvenile:{model:`jack`,length:[.1,.16],mode:`escort`,cruise:1.5,max:4,burst:9,accel:7,flee:1.5,amp:.1,freq:[2.5,1],ceiling:-.3,minDepth:2,band:[0,1e9]},remora:{model:`mullet`,length:[.35,.55],mode:`remora`,cruise:.5,max:3,burst:3,accel:3,flee:0,amp:.03,freq:[.8,.3],ceiling:5,minDepth:0,band:[0,1e9]},pierSergeant:{model:`sergeant`,length:[.12,.17],mode:`pile`,cruise:.6,max:2,burst:6,accel:4,wAli:.6,wCoh:.6,flee:3.2,depth:[.3,.9],homeRadius:1.2,amp:.09,freq:[2,.9],band:[2,6]}};for(let e in _o)_o[e]={name:e,...go,..._o[e]};function vo(e){let t=[],n={};for(let r of e){n[r]=t.length;let e;if(r===`stingray`||r===`eagleRay`){let t=r===`eagleRay`,n=ao({lod:1,eagle:t});e=[ao({lod:0,eagle:t}),n,n,n]}else if(r===`turtle`){let t=oo({lod:1});e=[oo({lod:0}),t,t,t]}else{let t=L[r];e=[0,1,2,3].map(e=>se(t,{lod:e,pose:`swim`}))}for(let n=0;n<4;n++)t.push({geometry:e[n],model:r,lod:n})}return{kinds:t,first:n}}var yo=class{constructor(e,t,n,r,i){this.sp=e,this.count=t,this.offset=n,this.zone=r,this.home=new B(r.x,0,r.z),this.goal=this.home.clone(),this.center=this.home.clone(),this.heading=new B(1,0,0),this.timer=0,this.alarm=0,this.spin=i()<.5?1:-1,this.rng=i,this.active=!1,this.radius=4,this.ball=0,this.rest=0,this.breath=30+i()*40,this.jumpTimer=3+i()*6,this.pathIndex=0,this.pathDir=1}},bo=new ze,xo=new B,So=new B,Co=new B,wo=new _e,To=new Re,Eo=new Ie,Do=class{constructor({parent:e,terrain:t,floorAt:n=null,center:r,radius:i,anchors:a=[],seed:o=23,bay:s=!0,shoreField:c=null}){this.terrain=t,this.floorAt=n??((e,n)=>t.heightAt(e,n)),this.center=r.clone(),this.radius=i,this.anchors=a.length?a:[[r.x,r.z]],this.shoreField=c,this.rng=et(o),this.time=0,this.spray=null,this.group=new ce,this.group.name=`Fish`,e.add(this.group),this.groups=[],this.n=0,this.layout(s);let{kinds:l,first:u}=vo([...new Set(this.groups.map(e=>e.sp.model))]);this.modelKind=u;let d=this.n;this.pos=new Float32Array(d*3),this.vel=new Float32Array(d*3),this.head=new Float32Array(d*3),this.roll=new Float32Array(d),this.bend=new Float32Array(d),this.phase=new Float32Array(d),this.size=new Float32Array(d),this.speedMul=new Float32Array(d),this.panic=new Float32Array(d),this.seed=new Float32Array(d),this.kind=new Uint16Array(d),this.pattern=new Uint8Array(d),this.slot=new Float32Array(d*4),this.jump=new Float32Array(d),this.floorC=new Float32Array(d).fill(-1e3),this.shallowC=new Uint8Array(d),this.prev=new Float32Array(d*3),this.tmpA=new Float32Array(d*9),this.tmpC=new Uint16Array(d);for(let e of this.groups)this.initGroup(e);this.batch=new le(`Fish`,l,{maxInstances:d,dynamic:!0,fade:!0}),this.material=p(this.batch),this.fadeMaterial=p(this.batch,{fade:!0}),this.mesh=this.batch.createMesh(this.material),this.group.add(this.batch.createFadeMesh(this.fadeMaterial)),this.viewHeight=1267;let f=this.mesh.onBeforeRender;this.mesh.onBeforeRender=(e,t,n,r,i,a)=>{n.isPerspectiveCamera&&(this.viewHeight=e?.domElement?.height||Se.fields.resolution.value.y||this.viewHeight,this.cull(n)),f(e,t,n,r,i,a)},this.group.add(this.mesh),this._frame=0,this._cullFrame=-1,this.dt=1/60,this.warmUp()}get fishCount(){return this.n}depthAt(e,t){return-this.terrain.heightAt(e,t)}breakDepth(e,t){let n=1,r=this.shoreField;if(r){let i=Math.floor((e-r.origin)/r.cellSize),a=Math.floor((t-r.origin)/r.cellSize);if(i>=0&&a>=0&&i<r.res&&a<r.res){let e=(a*r.res+i)*4;n=Math.min(1,Math.hypot(r.data[e+1],r.data[e+2]))}}return(.546*n*3.556/.78)**.8}fits(e,t,n,r){let i=this.depthAt(n,r);return i<t.band[0]||i>t.band[1]||i<this.breakDepth(n,r)+.3?!1:-Math.max(this.terrain.heightAt(n,r),this.floorAt(n,r))>e.minDepth+.3}addGroup(e,t,n){let r=_o[e],i=new yo(r,t,this.n,n,et(Math.floor(this.rng()*1e9)));return this.n+=t,this.groups.push(i),i}pickSpot(e,t,n,r){let i=this.rng,a=null,o=-1/0;for(let s=0;s<160;s++){let s,c;if(r&&t.anchors&&t.anchors.length){let e=t.anchors[Math.floor(i()*t.anchors.length)],n=i()*so,r=i()*2;s=e[0]+Math.cos(n)*r,c=e[1]+Math.sin(n)*r}else{let e=i()*so,n=Math.sqrt(i())*t.r;s=t.x+Math.cos(e)*n,c=t.z+Math.sin(e)*n}if(!this.fits(e,t,s,c))continue;let l=i();for(let e of n){let t=Math.hypot(e[0]-s,e[1]-c);t<10&&(l-=(10-t)*.3)}l>o&&(o=l,a=[s,c])}return a}layout(e){let t={x:this.center.x,z:this.center.z,r:this.radius*.75,anchors:this.anchors},n=[],r=(e,t,r,i=!1)=>{let a=_o[e],o={...r,band:r.band||a.band},s=this.pickSpot(a,o,n,i);return s?(n.push(s),this.addGroup(e,t,{...o,x:s[0],z:s[1],r:Math.min(o.r,a.homeRadius*1.5+4)})):null};for(let e of[14,12,10,12])r(`sergeant`,e,t,!0);for(let e of[26,22,20,24,18,22])r(`chromis`,e,t,!0);for(let e of[28,22,20,16,16])r(`grunt`,e,t,!0);for(let e of[16,12])r(`yellowtail`,e,t);for(let e of[18,12])r(`tang`,e,t);for(let e of[16,12,12,14])r(`wrasse`,e,t);for(let e of[4,3,3,3])r(`parrot`,e,t);for(let e=0;e<3;e++)r(`angel`,2,t,!0);for(let e=0;e<2;e++)r(`grouper`,1,t,!0);for(let e=0;e<2;e++)r(`barracuda`,1,t);for(let e of[150,120])r(`silverside`,e,t);let i=this.dropOff();this.dropPath=i;let a=i[Math.floor(i.length/2)]||[t.x,t.z+t.r],o={x:a[0],z:a[1],r:30,path:i},s=r(`bait`,900,{...o,r:14});this.baitGroups=s?[s]:[];for(let e of[9,6]){let t=r(`jack`,e,o);t&&(t.zone.path=i)}let c=r(`eagleRay`,1,o);c&&(c.zone.path=i);for(let e=0;e<2;e++)r(`stingray`,1,{...t,r:this.radius,band:[3,12],sand:!0});if(r(`turtle`,1,{...t,r:this.radius,band:[3,10]}),!e)return;let l={x:45,z:70,r:45};r(`tarpon`,3,{...l,band:[5,14]}),r(`jack`,5,{x:z.pier.x,z:z.pier.zEnd,r:20,band:[3,10]}),r(`stingray`,1,{...l,band:[3,9],sand:!0}),r(`barracuda`,1,{x:z.pier.x+6,z:z.pier.zEnd-4,r:8,band:[3,8]});for(let e of[3,2,1])r(`needlefish`,e,{x:30,z:30,r:60,band:[2,12]});for(let e of[9,7])r(`mullet`,e,{x:20,z:5,r:70});for(let[e,t]of[[90,-60],[70,-10],[80,30],[60,110],[70,150]])r(`fry`,e,{x:t,z:0,r:30});let u=[],d=z.pier,f=d.width/2+.17;for(let e=d.zStart+1.5;e<d.zEnd-d.headDepth;e+=3)for(let t of[-1,1])u.push([d.x+t*f,e]);for(let e=0;e<5;e++)for(let t of[d.zEnd-d.headDepth+.25,d.zEnd-d.headDepth/2,d.zEnd-.25])u.push([d.x-d.headWidth/2+.3+e*(d.headWidth-.6)/4,t]);this.escort=[[`pilot`,12],[`juvenile`,6],[`remora`,4]].map(([e,t])=>this.addGroup(e,t,{x:0,z:200,r:5,band:[0,1e9]}));let p=u.filter(e=>this.depthAt(e[0],e[1])>2.2),m={x:d.x,z:d.zEnd-8,r:18,anchors:p,piles:p};for(let[e,t]of[[`pierGrunt`,14],[`pierSnapper`,10],[`pierSergeant`,12]]){let n=r(e,t,m,!0);n&&(n.zone.piles=p.filter(e=>Math.hypot(e[0]-n.home.x,e[1]-n.home.z)<5)),n&&!n.zone.piles.length&&(n.zone.piles=[[n.home.x,n.home.z]])}}setWhale(e){this.whale=e}dropOff(){let e=[],t=this.center;for(let n=0;n<64;n++){let r=n/64*so,i=Math.cos(r),a=Math.sin(r);for(let n=10;n<this.radius*1.4;n+=2){let o=t.x+i*n,s=t.z+a*n,c=this.depthAt(o,s);if(c>=11){c<18&&e.push([o,s,r]);break}}}return e.sort((e,t)=>e[2]-t[2]),e.map(e=>[e[0],e[1]])}initGroup(e){let t=e.sp,n=e.rng,r=n()*so;e.heading.set(Math.cos(r),0,Math.sin(r));let i=t.mode===`school`||t.mode===`fry`||t.mode===`jumper`?1.5:t.mode===`bait`?3:[`solo`,`lurk`,`glide`,`turtle`,`cruise`].includes(t.mode)?0:1.2;e.home.y=this.depthFor(t,e.home.x,e.home.z,.5),e.goal.copy(e.home),e.center.copy(e.home);let a=this.modelKind[t.model],o=L[t.model].pattern;for(let s=0;s<e.count;s++){let c=e.offset+s,l=e.home.x,u=e.home.z;for(let r=0;r<10;r++){let r=e.home.x+(n()-.5)*i*2,a=e.home.z+(n()-.5)*i*2;if(this.depthAt(r,a)>t.minDepth+.3){l=r,u=a;break}}let d=this.clampY(t,l,u,e.home.y+(n()-.5)*i*.5),f=t.length[0]+(t.length[1]-t.length[0])*n();this.size[c]=f,this.pos.set([l,d,u],c*3),this.prev.set([l,d,u],c*3);let p=t.cruise*f,m=r+(n()-.5)*.5;this.vel.set([Math.cos(m)*p,0,Math.sin(m)*p],c*3),this.head.set([Math.cos(m),0,Math.sin(m)],c*3),this.phase[c]=n()*so,this.speedMul[c]=.85+n()*.3,this.seed[c]=n(),this.kind[c]=a,this.pattern[c]=o;let h=n()*2-1,g=n()*so,_=Math.sqrt(1-h*h);this.slot.set([_*Math.cos(g),h,_*Math.sin(g),.45+.55*Math.cbrt(n())],c*4),t.mode===`pile`&&e.zone.piles&&(this.slot[c*4+3]=Math.floor(n()*e.zone.piles.length))}this.retarget(e,null)}depthFor(e,t,n,r){let i=Math.max(this.terrain.heightAt(t,n),this.floorAt(t,n)),a=e.ceiling;if(e.mode===`surface`)return a-.08;if(e.mode===`glide`)return i+lo+.15;let o=e.depth[0]+(e.depth[1]-e.depth[0])*r;return Math.min(a-.2,i+lo+.1+Math.max(0,a-i)*o)}clampY(e,t,n,r){let i=Math.max(this.terrain.heightAt(t,n),this.floorAt(t,n));return Math.min(e.ceiling-.02,Math.max(i+lo+.02,r))}retarget(e,t){let n=e.sp,r=e.rng,i=e.zone,a=n.mode===`solo`||n.mode===`lurk`?[12,25]:n.mode===`forage`?[3,7]:n.mode===`surface`?[10,20]:[6,12];if(!t&&i.path&&i.path.length>1&&(n.mode===`patrol`||n.mode===`cruise`)){let t=e.pathIndex+e.pathDir*(2+Math.floor(r()*3));(t<0||t>=i.path.length)&&(e.pathDir=-e.pathDir,t=Math.max(0,Math.min(i.path.length-1,e.pathIndex+e.pathDir*2))),e.pathIndex=t;let o=i.path[t];e.goal.set(o[0],this.depthFor(n,o[0],o[1],r()),o[1]),e.timer=a[0]+(a[1]-a[0])*r();return}for(let o=0;o<24;o++){let s,c;if(t&&o<16){let n=Math.atan2(t.z,t.x)+(r()-.5)*(.6+o*.15),i=6+r()*6;s=e.center.x+Math.cos(n)*i,c=e.center.z+Math.sin(n)*i}else if(n.mode===`surface`){let t=Math.atan2(e.heading.z,e.heading.x)+(r()-.5)*1.6,n=15+r()*20;if(s=e.center.x+Math.cos(t)*n,c=e.center.z+Math.sin(t)*n,Math.hypot(s-i.x,c-i.z)>i.r)continue}else{let t=r()*so,a=Math.sqrt(r())*Math.max(n.homeRadius,i.r*.8);s=e.home.x+Math.cos(t)*a,c=e.home.z+Math.sin(t)*a}if(this.fits(n,i,s,c)&&!(i.sand&&this.floorAt(s,c)>this.terrain.heightAt(s,c)+.1)){e.goal.set(s,this.depthFor(n,s,c,r()),c),e.timer=a[0]+(a[1]-a[0])*r();return}}e.goal.copy(e.home),e.timer=4}warmUp(){let e=[this.pos.slice(),this.vel.slice(),this.head.slice(),this.panic.slice(),this.jump.slice()],t=this.groups.map(e=>[e.goal.clone(),e.timer,e.alarm,e.ball,e.rest,e.breath,e.jumpTimer]),n=new B;for(let e=0;e<40;e++)for(let t of this.groups)n.copy(t.center),n.x+=1.5,this.stepGroup(t,1/60,e%2?n:null);this.pos.set(e[0]),this.prev.set(e[0]),this.vel.set(e[1]),this.head.set(e[2]),this.panic.set(e[3]),this.jump.set(e[4]),this.groups.forEach((e,n)=>{let r=t[n];e.goal.copy(r[0]),[,e.timer,e.alarm,e.ball,e.rest,e.breath,e.jumpTimer]=r,e.center.copy(e.home)})}update(e,t){this._frame++,this.time+=e,this.dt=e||1/60,this.whale&&this.whale.ready&&(this.whaleWater||=new Qe).update(this.whale,e,this.spray);let n=null;if(t){if(t.y<-.1)n=t;else{let e=this.terrain.heightAt(t.x,t.z);e<-.2&&t.y-e<2.4&&(n=Co.set(t.x,Math.max(e+.3,Math.min(-.3,t.y-1.3)),t.z))}}let r=!1;for(let e of this.groups){let n=e.active;if(e.sp.mode===`escort`||e.sp.mode===`remora`){let r=this.whale;e.active=!!(r&&r.ready)&&(!t||r.brain.position.distanceTo(t)<85),e.active&&!n&&this.attachEscort(e)}else e.active=!t||Math.hypot(e.center.x-t.x,e.center.z-t.z)<fo+e.radius;e.active&&!n&&this.resume(e),r||=e.active}if(this.mesh.visible=r,r||(this.batch.fadeMesh.visible=!1),!r)return;this.prev.set(this.pos);let i=e>1/30?Math.min(3,Math.ceil(e*30)):1,a=e/i;if(e>0)for(let e=0;e<i;e++)for(let e of this.groups)e.active&&this.stepGroup(e,a,n)}resume(e){for(let t=0;t<e.count;t++){let n=(e.offset+t)*3;this.prev[n]=this.pos[n],this.prev[n+1]=this.pos[n+1],this.prev[n+2]=this.pos[n+2]}}stepGroup(e,t,n){let r=e.sp,i=e.count,a=e.offset,o=this.pos,s=this.vel,c=this.tmpA,l=this.tmpC,u=0,d=0,f=0;for(let e=0;e<i;e++){let t=(a+e)*3;u+=o[t],d+=o[t+1],f+=o[t+2]}e.center.set(u/i,d/i,f/i);let p=0;for(let t=0;t<i;t+=Math.max(1,i>>4)){let n=(a+t)*3;p=Math.max(p,(o[n]-e.center.x)**2+(o[n+1]-e.center.y)**2+(o[n+2]-e.center.z)**2)}if(e.radius=Math.sqrt(p)+2,e.timer-=t,e.alarm=Math.max(0,e.alarm-t),r.mode===`bait`)return this.stepBait(e,t,n);if(r.mode===`escort`||r.mode===`remora`){this.whale&&this.whale.ready&&e.attached&&this.stepEscort(e,t);return}let m=e.goal.x-e.center.x,h=e.goal.z-e.center.z,g=r.mode!==`mill`&&r.mode!==`hover`&&r.mode!==`pile`&&r.mode!==`lurk`;(e.timer<=0||g&&m*m+h*h<1.5)&&this.retarget(e,null);let _=null;if(r.mode===`patrol`)for(let t of this.baitGroups)t.active&&Math.hypot(t.center.x-e.center.x,t.center.z-e.center.z)<30&&(_=t);r.mode===`turtle`&&(e.breath-=t,e.breath<0&&e.breath+t>=0&&(e.goal.set(e.center.x+e.heading.x*4,r.ceiling,e.center.z+e.heading.z*4),e.timer=14),e.breath<-12&&(e.breath=40+e.rng()*50,this.retarget(e,null))),r.mode===`glide`&&(e.rest>0?e.rest-=t:e.rng()<t*.02&&(e.rest=6+e.rng()*12));let v=0,y=0,b=0,x=!1;if(n){v=n.x,y=n.y,b=n.z;let t=e.center.x-v,i=e.center.y-y,a=e.center.z-b,o=t*t+i*i+a*a,s=r.flee+4;x=o<(s+20+e.radius)**2,x&&e.alarm<=0&&o<s*s&&g&&(e.alarm=4,e.rest=0,this.retarget(e,{x:t,z:a}))}let S=(r.nbr*r.length[1])**2,C=r.sep*r.length[1],w=C*C,T=a*9;if(c.fill(0,T,T+i*9),l.fill(0,a,a+i),i>1&&(r.wAli>0||r.wCoh>0||r.wSep>0)){let e=i>60?7:1;for(let t=0;t<i;t++){let n=a+t,r=o[n*3],u=o[n*3+1],d=o[n*3+2];for(let f=t+1;f<i;f+=e){let e=a+f,t=o[e*3]-r,i=o[e*3+1]-u,p=o[e*3+2]-d,m=t*t+i*i+p*p;if(m>S)continue;l[n]++,l[e]++;let h=n*9,g=e*9;if(c[h+3]+=s[e*3],c[h+4]+=s[e*3+1],c[h+5]+=s[e*3+2],c[g+3]+=s[n*3],c[g+4]+=s[n*3+1],c[g+5]+=s[n*3+2],c[h+6]+=t,c[h+7]+=i,c[h+8]+=p,c[g+6]-=t,c[g+7]-=i,c[g+8]-=p,m<w){let e=Math.sqrt(m)+1e-4,n=(C-e)/(C*e);c[h]-=t*n,c[h+1]-=i*n,c[h+2]-=p*n,c[g]+=t*n,c[g+1]+=i*n,c[g+2]+=p*n}}}}let E=this.time,D=r.flee*r.flee,O=e.zone.piles;for(let n=0;n<i;n++){let i=a+n,u=i*3,d=i*9,f=this.size[i],p=o[u],m=o[u+1],h=o[u+2],g=s[u],S=s[u+1],C=s[u+2];if(this.jump[i]>1.5){S-=po*t,p+=g*t,m+=S*t,h+=C*t,m<-.05&&S<0&&(this.jump[i]=0,this.splash(p,h,g,C,f,1.4),g*=.5,C*=.5,S*=.3),o[u]=p,o[u+1]=m,o[u+2]=h,s[u]=g,s[u+1]=S,s[u+2]=C;continue}let w=r.cruise*f*this.speedMul[i],T=c[d]*r.wSep,k=c[d+1]*r.wSep,A=c[d+2]*r.wSep,j=l[i];if(j>0){let e=1/j;T+=(c[d+3]*e-g)*r.wAli+c[d+6]*e*r.wCoh,k+=(c[d+4]*e-S)*r.wAli+c[d+7]*e*r.wCoh,A+=(c[d+5]*e-C)*r.wAli+c[d+8]*e*r.wCoh}let ee=e.goal.x,M=e.goal.y,N=e.goal.z,te=w,P=this.seed[i];if(r.mode===`mill`||r.mode===`pair`){let t=E*(r.mode===`pair`?.25:.12)*e.spin+P*.8,n=r.homeRadius*(.5+.5*P);ee=e.home.x+Math.cos(t)*n,N=e.home.z+Math.sin(t)*n,M=e.home.y+(P-.5)*.4}else if(r.mode===`hover`){let t=P*so+Math.sin(E*.3+P*9)*.4,n=r.homeRadius*Math.sqrt(P);ee=e.home.x+Math.cos(t)*n,N=e.home.z+Math.sin(t)*n,M=e.home.y+(P*7.3%1-.5)*.8,te=w*(.3+.7*Math.max(0,Math.sin(E*.8+P*20)))}else if(r.mode===`pile`&&O){let t=O[this.slot[i*4+3]|0]||O[0],n=E*.2*e.spin*(.7+P*.6)+P*so,a=.5+r.homeRadius*(.4+.6*P);ee=t[0]+Math.cos(n)*a,N=t[1]+Math.sin(n)*a;let o=this.terrain.heightAt(ee,N);M=o+lo+.3+(r.ceiling-o)*(r.depth[0]+(r.depth[1]-r.depth[0])*(P*5.7%1))}else if(r.mode===`lurk`)ee=e.home.x+Math.cos(E*.05+P*6)*r.homeRadius,N=e.home.z+Math.sin(E*.05+P*6)*r.homeRadius,M=e.home.y,te=w*.6;else if(_){let t=E*.35*e.spin+P*so,n=Math.sin(E*.4+P*11)>.8,r=n?.5:5+2*P;ee=_.center.x+Math.cos(t)*r,N=_.center.z+Math.sin(t)*r,M=_.center.y+(P-.5)*2,te=w*(n?2.2:1.3)}else r.mode===`glide`&&e.rest>0&&(ee=p,N=h,M=Math.max(this.terrain.heightAt(p,h),this.floorAt(p,h))+.04,te=0);let F=ee-p,I=M-m,ne=N-h,re=Math.sqrt(F*F+I*I+ne*ne)+1e-6,ie=Math.min(1,re/Math.max(.3,f*4));T+=(F/re*te*ie-g)*r.wGoal,k+=(I/re*te*ie-S)*r.wGoal,A+=(ne/re*te*ie-C)*r.wGoal;let ae=Math.max(0,this.panic[i]-t*.5);if(x){F=p-v,I=m-y,ne=h-b;let t=F*F+I*I+ne*ne;if(t<D){re=Math.sqrt(t)+1e-4;let n=1-re/r.flee,i=(n*n*12+n*3)*r.accel;T+=F/re*i,k+=I/re*i*.4,A+=ne/re*i,ae=Math.max(ae,Math.min(1,n*1.8)),e.rest=0}}if(this.panic[i]=ae,!(this._frame+i&3)||this.floorC[i]<-999){let e=p+g*.7,t=h+C*.7;this.floorC[i]=Math.max(this.floorAt(p,h),this.floorAt(e,t));let n=-this.terrain.heightAt(e,t);this.shallowC[i]=+(n<r.minDepth||n<this.breakDepthFast(e,t))}let L=r.mode===`glide`?.03:lo+f*.8,oe=this.floorC[i]+L;m<oe&&(k+=(oe-m)*8),this.shallowC[i]&&(T-=g*3,A-=C*3);let se=r.ceiling;m>se-.3&&!(r.mode===`jumper`&&this.jump[i]>.5)&&(k-=(m-(se-.3))*8),r.mode!==`turtle`&&(k-=S*1.5),this.jump[i]>.5&&(k+=6,te=w*2.5);let ce=r.accel*f*4*(1+ae*3)*(this.jump[i]>.5?3:1),le=Math.sqrt(T*T+k*k+A*A);if(le>ce){let e=ce/le;T*=e,k*=e,A*=e}g+=T*t,S+=k*t,C+=A*t;let ue=Math.sqrt(g*g+S*S+C*C)+1e-6,de=(r.max+(r.burst-r.max)*ae)*f*(this.jump[i]>.5?2:1),fe=r.mode===`hover`||r.mode===`solo`||r.mode===`mill`||r.mode===`lurk`||r.mode===`pile`||r.mode===`glide`?0:w*.3,pe=ue>de?de/ue:ue<fe?fe/ue:1;if(g*=pe,S*=pe,C*=pe,this.jump[i]<.5){let e=Math.sqrt(g*g+C*C),t=(r.mode===`turtle`?.3:.15)+e*.4;S=Math.max(-t,Math.min(t,S))}let me=p+g*t,he=h+C*t;this.shallowC[i]&&-this.terrain.heightAt(me,he)<r.minDepth&&(me=p,he=h,g*=-.5,C*=-.5);let R=this.floorC[i]+(r.mode===`glide`?.02:lo),ge=m+S*t;if(this.jump[i]>.5&&ge>-.25){this.jump[i]=2;let t=Math.sqrt(g*g+C*C)+1e-6,n=(1.8+e.rng()*.8)/t;g*=n,C*=n,S=3+e.rng()*.8,this.splash(me,he,g,C,f,.6)}else ge>se&&(ge=se,S>0&&(S=0));ge<R&&(ge=R,S<0&&(S=0)),o[u]=me,o[u+1]=ge,o[u+2]=he,s[u]=g,s[u+1]=S,s[u+2]=C}if(r.mode===`jumper`&&(e.jumpTimer-=t,e.jumpTimer<=0)){e.jumpTimer=4+e.rng()*10;let t=a+Math.floor(e.rng()*i);this.jump[t]===0&&this.pos[t*3+1]>-2.5&&(this.jump[t]=1)}let k=e.goal.x-e.center.x,A=e.goal.z-e.center.z,j=Math.hypot(k,A);j>.5&&e.heading.set(k/j,0,A/j)}breakDepthFast(e,t){if(t>=40||t<=-64)return 0;if(!this.breakGrid){let e=this.breakGrid=new Float32Array(13312);for(let t=0;t<52;t++)for(let n=0;n<256;n++)e[t*256+n]=this.breakDepth(-256+n*2+1,-64+t*2+1)}let n=Math.floor((e+256)*.5),r=Math.floor((t+64)*.5);return n<0||n>255?0:this.breakGrid[r*256+n]}stepBait(e,t,n){let r=e.sp,i=e.count,a=e.offset,o=this.pos,s=this.vel,c=this.slot,l=e.rng,u=!1,d=0,f=0,p=1/0;if(n){let t=n.distanceTo(e.center);t<14+e.radius&&(u=!0,d=n.x,n.y,f=n.z,p=t)}for(let t of this.groups)t.sp.mode===`patrol`&&t.active&&t.center.distanceTo(e.center)<12+e.radius&&(u=!0);e.ball+=(+!!u-e.ball)*Math.min(1,t*(u?.8:.15)),(e.timer<=0||e.center.distanceTo(e.goal)<3)&&this.retarget(e,u&&p<8?{x:e.center.x-d,z:e.center.z-f}:null);let m=r.length[1],h=r.cruise*m*(1-.75*e.ball)*3;xo.subVectors(e.goal,e.center);let g=xo.length();g>.1&&(xo.multiplyScalar(1/g),e.heading.lerp(xo,Math.min(1,t*.5)).normalize());let _=e.center.x+e.heading.x*h*1.5,v=e.center.y+e.heading.y*h,y=e.center.z+e.heading.z*h*1.5,b=.8+Math.cbrt(i)*.09,x=e.heading.x,S=e.heading.z,C=this.time*.9*e.spin,w=Math.cos(C),T=Math.sin(C),E=2.5,D=2.2,O=r.flee,k=-1/0;for(let e=0;e<5;e++){let t=e/5*so,n=e===0?0:b*2;k=Math.max(k,this.floorAt(_+Math.cos(t)*n,y+Math.sin(t)*n))}k+=.6;for(let u=0;u<i;u++){let i=a+u,d=i*3,f=i*4,p=c[f],g=c[f+1],C=c[f+2],A=c[f+3],j=p*2.4,ee=C*1.1,M=g*.55,N=_+(x*j-S*ee)*b,te=v+M*b,P=y+(S*j+x*ee)*b,F=(p*w-C*T)*A*b,I=(p*T+C*w)*A*b,ne=e.center.x+F,re=e.center.y+g*A*b*.8,ie=e.center.z+I,ae=e.ball,L=N+(ne-N)*ae,oe=te+(re-te)*ae,se=P+(ie-P)*ae,ce=.9*e.spin*A*b,le=x*h*(1-ae)+-I*ce*ae/(b+.001),ue=S*h*(1-ae)+F*ce*ae/(b+.001),de=o[d],fe=o[d+1],pe=o[d+2],me=s[d],he=s[d+1],R=s[d+2],ge=Math.max(0,this.panic[i]-t);if(n){let e=de-n.x,t=fe-n.y,i=pe-n.z,a=e*e+t*t+i*i;if(a<O*O){let n=Math.sqrt(a)+.001,o=1-n/O;L+=e/n*o*2.2,oe+=t/n*o*1.2,se+=i/n*o*2.2,le+=e/n*o*r.burst*m,ue+=i/n*o*r.burst*m,ge=Math.max(ge,o)}}this.panic[i]=ge,oe=Math.min(r.ceiling-.2,Math.max(k,oe));let _e=(L-de)*E+(le-me)*D+(l()-.5)*.6,z=(oe-fe)*E+(0-he)*D,ve=(se-pe)*E+(ue-R)*D+(l()-.5)*.6;me+=_e*t,he+=z*t,R+=ve*t;let ye=(r.max+(r.burst-r.max)*ge)*m,be=Math.sqrt(me*me+he*he+R*R);be>ye&&(me*=ye/be,he*=ye/be,R*=ye/be),o[d]=de+me*t,o[d+1]=fe+he*t,o[d+2]=pe+R*t,s[d]=me,s[d+1]=he,s[d+2]=R}}attachEscort(e){let t=this.whale,n=e.rng,r=this.slot,i=t.zHead-t.manifest.notchZ,a=e=>{let n=Math.min(Math.max((t.zHead-e)/t.dz,0),t.rest.length-1.001),r=Math.floor(n),i=n-r;return t.rest[r].y+(t.rest[r+1].y-t.rest[r].y)*i},o=null;if(e.sp.mode===`remora`){let n=t.meshes[t.meshes.length-1].geometry,r=n.attributes.position,a=n.attributes.normal;o=[];for(let e=0;e<r.count;e++){let n=r.getZ(e);a.getY(e)<-.75&&n<t.zHead-.18*i&&n>t.zHead-.6*i&&o.push(e)}e.skin={P:r,N:a}}for(let s=0;s<e.count;s++){let c=(e.offset+s)*4,l=n()<.5?-1:1;if(o&&o.length){let t=o[Math.floor(n()*o.length)],{P:i,N:a}=e.skin;r[c]=i.getX(t)+a.getX(t)*.12,r[c+1]=i.getY(t)+a.getY(t)*.12,r[c+2]=i.getZ(t)+a.getZ(t)*.12,r[c+3]=-1}else if(e.sp.name===`juvenile`)r[c]=l*(.3+n()*.9),r[c+1]=a(t.zHead)+(n()-.6)*1.2,r[c+2]=t.zHead,r[c+3]=.6+n()*1.2;else if(n()<.55)r[c]=l*(.4+n()*1.8),r[c+1]=a(t.zHead)+(n()-.5)*1.6,r[c+2]=t.zHead,r[c+3]=1.2+n()*2.8;else{let e=t.zHead-i*(.24+n()*.14);r[c]=l*(4.6+n()*2.2),r[c+1]=a(e)+(n()-.5)*1.4,r[c+2]=e,r[c+3]=0}this.escortTarget(c/4,xo),this.pos.set([xo.x,xo.y,xo.z],(e.offset+s)*3),this.prev.set([xo.x,xo.y,xo.z],(e.offset+s)*3),this.vel.set([0,0,0],(e.offset+s)*3)}e.ball=0,e.attached=!0}escortTarget(e,t){let n=this.whale,r=this.slot;n.toWorld(So.set(r[e*4],r[e*4+1],r[e*4+2]),t);let i=r[e*4+3];return i>0&&t.add(Co.set(0,0,i).applyQuaternion(n.rot[0])),t}stepEscort(e,t){let n=this.whale,r=n.brain,i=this.pos,a=this.vel,o=this.slot,s=e.count,c=e.offset,l=+(r.state===`surface`&&r.water-r.position.y<3);e.ball+=(l-e.ball)*Math.min(1,t*(l?1.5:.3));let u=e.sp;for(let l=0;l<s;l++){let s=c+l,d=s*3;if(this.escortTarget(s,xo),o[s*4+3]<0){a[d]=(xo.x-i[d])/Math.max(t,.001),a[d+1]=(xo.y-i[d+1])/Math.max(t,.001),a[d+2]=(xo.z-i[d+2])/Math.max(t,.001),i[d]=xo.x,i[d+1]=xo.y,i[d+2]=xo.z;continue}if(e.ball>.01){n.toWorld(So.set(0,o[s*4+1],o[s*4+2]),Co);let t=xo.x-Co.x,r=xo.z-Co.z,i=Math.hypot(t,r)+.001,a=e.ball*(3+3*this.seed[s]);xo.x+=t/i*a,xo.z+=r/i*a,xo.y-=e.ball*(1.5+2*this.seed[s])}xo.y=Math.min(xo.y,r.water-.45);let f=this.size[s],p=a[d],m=a[d+1],h=a[d+2],g=1.8,_=1.6;p+=((xo.x-i[d])*g+(r.velocity.x-p)*_)*t,m+=((xo.y-i[d+1])*g+(r.velocity.y-m)*_)*t,h+=((xo.z-i[d+2])*g+(r.velocity.z-h)*_)*t;let v=u.burst*f+r.velocity.length(),y=Math.hypot(p,m,h);y>v&&(p*=v/y,m*=v/y,h*=v/y),i[d]+=p*t,i[d+1]=Math.min(i[d+1]+m*t,r.water-.35),i[d+2]+=h*t,a[d]=p,a[d+1]=m,a[d+2]=h}}splash(e,t,n,r,i,a){this.spray&&(xo.set(e,.02,t),So.set(n*.2,1.2*a,r*.2),this.spray.emit(xo,So,Math.round(10+18*a),.012+i*.02,0,{spread:.9,life:1.1}))}cull(e){if(this._cullFrame===this._frame)return;this._cullFrame=this._frame;let t=this.dt;e.updateMatrixWorld(),Eo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),wo.setFromProjectionMatrix(Eo,e.coordinateSystem,e.reversedDepth);let n=e.position,r=e.projectionMatrix.elements[5]*this.viewHeight*.5,i=this.batch,a=i.data,o=this.pos,s=this.vel,c=this.head,l=this.prev,u=1-Math.exp(-t*6),d=1-Math.exp(-t*3);i.begin();for(let e of this.groups){if(!e.active)continue;let f=e.sp;if(Math.hypot(e.center.x-n.x,e.center.y-n.y,e.center.z-n.z)>uo+e.radius||(To.center.copy(e.center),To.radius=e.radius+2,!wo.intersectsSphere(To)))continue;let p=f.mode===`turtle`,m=f.model===`stingray`||f.model===`eagleRay`;for(let h=0;h<e.count;h++){let g=e.offset+h,_=g*3,v=this.size[g],y=o[_],b=o[_+1],S=o[_+2],C=s[_],w=s[_+1],T=s[_+2],E=Math.sqrt(C*C+w*w+T*T)+1e-6,D=this.jump[g]>1.5,O=D?1:u*Math.min(1,E/(v*.5)+.15),k=c[_],A=c[_+2],j=k+(C/E-k)*O,ee=c[_+1]+(w/E-c[_+1])*O,M=A+(T/E-A)*O,N=D?1.2:m||p?.3:.45;ee=Math.max(-N,Math.min(N,ee));let te=Math.hypot(j,ee,M)||1;j/=te,ee/=te,M/=te,c[_]=j,c[_+1]=ee,c[_+2]=M;let P=(A*j-k*M)/t,F=m?.45:p?.35:.12;this.roll[g]+=(Math.max(-.5,Math.min(.5,P*F))-this.roll[g])*d,this.bend[g]+=(Math.max(-.25,Math.min(.25,P*.06))-this.bend[g])*d;let I=E/v,ne=f.mode===`glide`&&e.rest>0,re=ne?.15:Math.min(10,f.freq[0]+f.freq[1]*I)*(D?2.5:1),ie=t*so*re;this.phase[g]=(this.phase[g]+ie)%(so*64);let ae=ne?f.amp*.2:f.amp*(.55+.45*Math.min(2.5,I/Math.max(.2,f.cruise))+this.panic[g]*.5),L=y-n.x,oe=b-n.y,se=S-n.z,ce=Math.sqrt(L*L+oe*oe+se*se);if(ce>uo+v)continue;let le=v*r/Math.max(ce,.1);if(le<1.2||(To.center.set(y,b,S),To.radius=v*.7,!wo.intersectsSphere(To)))continue;Oo(Math.atan2(j,M),-Math.asin(ee),this.roll[g],bo);let ue=g*16;a[ue]=y,a[ue+1]=b,a[ue+2]=S,a[ue+3]=v,a[ue+4]=bo.x,a[ue+5]=bo.y,a[ue+6]=bo.z,a[ue+7]=bo.w,a[ue+8]=this.phase[g],a[ue+9]=ae,a[ue+10]=this.bend[g],a[ue+11]=this.pattern[g]+this.seed[g]*.9,a[ue+12]=y-l[_],a[ue+13]=b-l[_+1],a[ue+14]=S-l[_+2],a[ue+15]=ie;let de=le>mo[0]?0:le>mo[1]?1:le>mo[2]?2:3,fe=this.kind[g]+de,pe=uo*.9;if(ce>pe)i.addFade(fe,g,1-x(ce,pe,uo+v),!1);else if(de<3&&le<mo[de]*ho){let e=x(-le,-mo[de]*ho,-mo[de]);i.addFade(fe,g,e,!0),i.addFade(fe+1,g,e,!1)}else i.add(fe,g)}}i.commit(),i.dataAttr.needsUpdate=!0}dispose(){this.batch.dispose(),this.material.dispose(),this.fadeMaterial.dispose(),this.group.removeFromParent()}};function Oo(e,t,n,r){let i=Math.sin(e*.5),a=Math.cos(e*.5),o=Math.sin(t*.5),s=Math.cos(t*.5),c=Math.sin(n*.5),l=Math.cos(n*.5),u=a*o,d=i*s,f=-i*o,p=a*s;return r.set(u*l+d*c,-u*c+d*l,p*c+f*l,p*l-f*c),r}var ko=Math.PI*2,Ao=-.6,jo=new ge(z.swellDir.x,z.swellDir.y).normalize(),Mo=8,No=45,Po=35,Fo=110,Io=40,Lo=22,Ro=.6,zo=.25,Bo={x0:-200,x1:135,z0:-48,z1:175},Vo={rock:{gen:(e,t)=>aa(e,t,`rock`),variants:2,shadow:!0},slab:{gen:(e,t)=>aa(e,t,`slab`),variants:2,lods:4,shadow:!0},boulder:{gen:(e,t)=>aa(e,t,`boulder`),variants:1,shadow:!0},knobby:{gen:(e,t)=>aa(e,t,`knobby`),variants:1},dome:{gen:sa,variants:1,shadow:!0},lobes:{gen:oa,variants:1,shadow:!0},pillars:{gen:ca,variants:1,shadow:!0},elkhorn:{gen:la,variants:2,shadow:!0},staghorn:{gen:ua,variants:2},fingers:{gen:da,variants:1},blades:{gen:fa,variants:1,lods:2},plates:{gen:pa,variants:1,shadow:!0},rod:{gen:ma,variants:2},whip:{gen:ha,variants:1},barrel:{gen:ga,variants:1,shadow:!0},tubes:{gen:(e,t)=>_a(e,t,!1),variants:1},vase:{gen:(e,t)=>_a(e,t,!0),variants:1},rope:{gen:va,variants:1},urchin:{gen:ya,variants:1,lods:2},anemone:{gen:ba,variants:1,lods:2},rubble:{gen:xa,variants:1},grass:{gen:Sa,variants:1,lods:2},fan:{gen:Ca,variants:2,soft:!0},plume:{gen:wa,variants:2,soft:!0},lettuce:{gen:Aa,variants:2},wallPlates:{gen:ja,variants:2,shadow:!0},wire:{gen:Ma,variants:2},blackCoral:{gen:Na,variants:1},ear:{gen:Pa,variants:2},meadow:{gen:Ea,variants:3},halimeda:{gen:Da,variants:2},penicillus:{gen:Oa,variants:1,lods:2},sargassum:{gen:ka,variants:2},starfish:{gen:Fa,variants:2,lods:2},cucumber:{gen:Ia,variants:2,lods:2},conch:{gen:La,variants:1,lods:2}},Ho={slab:{warp:.04,model:`slab`,surface:Ba.rock,scale:[2.2,4.8],sy:[.6,1.1],sxz:[.75,1.3],lod:[1.5,4,10,200],solid:!0,align:.6,sink:.12,flat:.4,c1:[9337962,8811106,9863792,8285280,9205866],c2:[11565714,12224672,10776714,12883624,11038856]},rock:{warp:.05,model:`rock`,surface:Ba.rock,scale:[1,3.6],sy:[.6,1.1],sxz:[.8,1.25],lod:[3,10,200],solid:!0,align:.3,sink:.14,flat:.45,c1:[9206376,8548448,9731692,8022620,8942692],c2:[11565714,12356258,10513542,13146284,10779794]},boulder:{warp:.1,model:`boulder`,surface:Ba.star,scale:[.8,2.6],sy:[.6,1.1],sxz:[.85,1.2],lod:[3,10,200],solid:!0,align:.6,sink:.05,flat:.5,c1:[11439702,10782810,9996378,11834976,10388048,9339990],c2:[9212008,8685674,11837560]},lobes:{warp:.06,model:`lobes`,surface:Ba.star,scale:[.8,1.8],sy:[.8,1.3],sxz:[.85,1.2],lod:[3.5,12,200],solid:!0,align:.4,sink:.03,flat:.6,c1:[11572320,12098664,10783324,11308632],c2:[9343080,12627078]},brain:{warp:.12,model:`dome`,surface:Ba.brain,scale:[.35,1.3],sy:[.75,1.15],sxz:[.85,1.2],lod:[6,20,110],solid:!0,align:.7,sink:.04,flat:.55,c1:[12098656,11309656,12625e3,10523228,11834976],c2:[7237196,8022604,6580818]},brainWide:{warp:.1,model:`dome`,surface:Ba.brainWide,scale:[.8,2],sy:[.6,1],sxz:[.85,1.2],lod:[5,18,160],solid:!0,align:.6,sink:.05,flat:.5,c1:[10122832,11043930,9202766,10255446],c2:[8029288,9342064,11049588]},starlet:{warp:.1,model:`dome`,surface:Ba.porites,scale:[.25,.8],sy:[.7,1.1],sxz:[.85,1.2],lod:[6,20,80],solid:!0,align:.7,sink:.05,flat:.5,c1:[11040856,11567714,10121304,10779228],c2:[8806986]},knobby:{warp:.08,model:`knobby`,surface:Ba.porites,scale:[.25,.85],sy:[.6,1.1],sxz:[.8,1.25],lod:[6,20,80],solid:!0,align:.7,sink:.05,flat:.5,c1:[10256964,9730624,9207878,10651724,9468482],c2:[8287808]},pillar:{model:`pillars`,surface:Ba.pillar,scale:[.8,1.4],sy:[.8,1.2],sxz:[.9,1.1],lod:[5,18,200],solid:!0,align:.1,sink:.02,c1:[11572336,12098680,10783336],c2:[14207144]},elkhorn:{model:`elkhorn`,surface:Ba.acropora,scale:[1,2.4],sy:[.7,1],sxz:[.85,1.2],lod:[5,18,200],solid:!0,align:.2,sink:.03,c1:[11830336,11303994,10515512,12357196,11041344],c2:[14207136,14733996]},staghorn:{model:`staghorn`,surface:Ba.acropora,scale:[.8,1.5],sy:[.8,1.2],sxz:[.85,1.2],lod:[5,18,120],align:.15,sink:.03,c1:[12096610,11307610,12622954,10782814,11572328],c2:[15788248,14998728]},finger:{model:`fingers`,surface:Ba.finger,scale:[.9,1.9],sy:[.8,1.3],sxz:[.85,1.2],lod:[6,20,70],align:.5,sink:.02,c1:[11573888,12099716,10785418,11575420],c2:[14208184,13681864]},fire:{model:`blades`,surface:Ba.fire,scale:[.7,1.5],sy:[.8,1.2],sxz:[.85,1.2],lod:[6,20,70],align:.4,sink:.02,c1:[13674584,12885584,13938788,12622418],c2:[16051412]},plate:{warp:.05,model:`plates`,surface:Ba.plate,scale:[.8,1.8],sy:[.8,1.2],sxz:[.85,1.2],lod:[5,18,120],solid:!0,align:.5,sink:.02,c1:[10124376,9203792,10781790,9599572],c2:[13680804]},rod:{model:`rod`,surface:Ba.gorgonian,flex:.25,scale:[.65,1.6],sy:[.8,1.2],sxz:[.8,1.2],lod:[4,16,60],align:.15,sink:.01,c1:[10123878,11045472,9202800,11570274,9731168,10122374,11311208,9067148,8014974,12623970],c2:[12628128,13154452,12097728]},whip:{model:`whip`,surface:Ba.gorgonian,flex:.5,scale:[.6,1.3],sy:[.8,1.2],sxz:[.8,1.2],lod:[5,18,90],align:.1,sink:.01,c1:[10121800,8804414,10780234,8014424],c2:[11045984]},barrel:{warp:.06,model:`barrel`,surface:Ba.sponge,scale:[.7,1.5],sy:[.8,1.2],sxz:[.9,1.1],lod:[5,18,200],solid:!0,align:.2,sink:.04,c1:[9195584,10117200,8148040,9069144],c2:[6304810]},tube:{model:`tubes`,surface:Ba.sponge,scale:[.8,1.6],sy:[.8,1.3],sxz:[.9,1.1],lod:[6,20,70],align:.2,sink:.02,c1:[13676608,10117184,13660208,10786390,13148224,11569744,9067168],c2:[5914656]},vase:{warm:0,model:`vase`,surface:Ba.sponge,scale:[.8,1.5],sy:[.8,1.2],sxz:[.9,1.1],lod:[6,20,70],align:.2,sink:.02,c1:[10523340,9601728,11178168],c2:[6970008]},rope:{warm:0,model:`rope`,surface:Ba.sponge,scale:[.8,1.5],sy:[.9,1.1],sxz:[.9,1.1],lod:[6,20,60],align:.5,sink:0,c1:[8798330,9977920,7614054],c2:[5909072]},urchin:{warm:0,model:`urchin`,surface:Ba.urchin,scale:[.8,1.2],sy:[.9,1.1],sxz:[.9,1.1],lod:[8,30,60],align:.6,sink:0,c1:[1314836,1578008,1051664],c2:[2759210]},anemone:{model:`anemone`,surface:Ba.anemone,flex:.35,scale:[.9,1.5],sy:[.9,1.1],sxz:[.9,1.1],lod:[8,30,50],align:.7,sink:0,c1:[14470312,13680800,14207168],c2:[13136036,11035832,14192808]},rubble:{emerge:!0,model:`rubble`,surface:Ba.rubble,scale:[.8,1.8],sy:[.8,1.2],sxz:[.8,1.2],lod:[6,20,50],align:1,sink:0,c1:[10523780],c2:[11565714,12356258,9868384]},grass:{warm:0,model:`grass`,surface:Ba.grass,flex:.6,scale:[.8,1.3],sy:[.8,1.2],sxz:[.9,1.1],lod:[6,20,70],align:0,sink:0,c1:[5006892,5926962,4347946,5400110],c2:[8812618]},fan:{warm:0,model:`fan`,surface:Ba.fan,flex:.38,scale:[.4,1.2],sy:[.85,1.15],sxz:[.85,1.15],lod:[5,18,130],align:.1,sink:.01,fan:!0,c1:[8014464,9066640,6961762,10119826,11048024,9075272],c2:[6172256,7224944,8022592]},plume:{warm:0,model:`plume`,surface:Ba.plume,flex:.55,scale:[.65,1.6],sy:[.85,1.2],sxz:[.85,1.15],lod:[5,18,110],align:.1,sink:.01,c1:[9079368,8026688,10127952,9073736,7224942,8014434],c2:[11182176,10123872]},lettuce:{warp:.03,model:`lettuce`,surface:Ba.lettuce,scale:[.7,1.7],sy:[.8,1.25],sxz:[.85,1.2],lod:[5,16,90],align:.4,sink:.02,c1:[10123848,11045456,9204292,11572312,8155208],c2:[14208168,13154448]},wallPlate:{warp:.03,model:`wallPlates`,surface:Ba.plate,scale:[.8,1.9],sy:[.8,1.15],sxz:[.85,1.2],lod:[5,18,160],solid:!0,align:.7,sink:.02,c1:[9072208,8152136,9730138,8415828,10124886],c2:[13943972,13154460]},wire:{warm:.2,model:`wire`,surface:Ba.gorgonian,flex:.35,scale:[.7,1.3],sy:[.9,1.1],sxz:[.9,1.1],lod:[4,14,70],align:.55,sink:.01,c1:[9075280,8022596,10123850,6974024],c2:[11049064]},blackCoral:{warm:.2,model:`blackCoral`,surface:Ba.gorgonian,flex:.2,scale:[.6,1.4],sy:[.85,1.15],sxz:[.85,1.15],lod:[4,14,80],align:.4,sink:.01,c1:[6974010,8021046,5921336,8810556],c2:[10127952]},ear:{warm:0,model:`ear`,surface:Ba.sponge,scale:[.6,1.4],sy:[.85,1.2],sxz:[.9,1.1],lod:[5,18,120],align:.35,sink:.03,c1:[12607532,12079146,13135924,11028528,12085820],c2:[6957594]},barrelDeep:{warp:.06,model:`barrel`,surface:Ba.sponge,scale:[1.2,2.3],sy:[.85,1.25],sxz:[.9,1.1],lod:[5,18,250],solid:!0,align:.25,sink:.04,c1:[9195584,10117200,8148040,9069144,9726552],c2:[6304810]},fanDeep:{warm:0,model:`fan`,surface:Ba.fan,flex:.22,scale:[.9,1.7],sy:[.85,1.15],sxz:[.85,1.15],lod:[5,18,160],align:.2,sink:.01,fan:!0,c1:[8014464,9066640,10119826,11048024,11573850,10111584],c2:[6172256,7224944,8022592]},meadow:{warm:0,model:`meadow`,surface:Ba.grass,flex:.55,scale:[.85,1.2],sy:[.75,1.2],sxz:[.85,1.15],lod:[5,13,30],align:.8,sink:0,c1:[6982202,7902782,6192692,8558655,7243832],c2:[10127954]},halimeda:{warm:0,model:`halimeda`,surface:Ba.algae,flex:.12,scale:[.8,1.5],sy:[.8,1.3],sxz:[.85,1.15],lod:[6,18,50],align:.3,sink:0,c1:[9088586,8299588,10139730,7774278],c2:[14212272]},penicillus:{warm:0,model:`penicillus`,surface:Ba.algae,flex:.1,scale:[.8,1.4],sy:[.8,1.3],sxz:[.9,1.1],lod:[8,40],align:.2,sink:0,c1:[8034890,8953936,7245380],c2:[13684912]},bayRock:{far:!0,warp:.06,model:`rock`,surface:Ba.rock,scale:[.9,3.2],sy:[.5,1],sxz:[.75,1.3],lod:[3,10,400],solid:!0,align:.3,sink:.3,flat:.45,c1:[9206376,8285790,9732208,7759962,8812138],c2:[10124910,10521200,9340006]},baySlab:{far:!0,warp:.04,model:`slab`,surface:Ba.rock,scale:[1.8,4.2],sy:[.45,.8],sxz:[.75,1.3],lod:[1.5,4,10,400],solid:!0,align:.7,sink:.2,flat:.4,c1:[9337962,8680034,8023134,9206374],c2:[10127472,10521208,9079400]},bayBoulder:{far:!0,emerge:!0,warp:.1,model:`boulder`,surface:Ba.rock,scale:[.25,1.1],sy:[.55,1],sxz:[.8,1.25],lod:[3,10,300],solid:!0,align:.5,sink:.35,flat:.5,c1:[9074790,8154204,9864308,8548962],c2:[10128498,9208936]},shoreRock:{far:!0,emerge:!0,warp:.06,model:`rock`,surface:Ba.rock,scale:[1,2.8],sy:[.55,1],sxz:[.75,1.3],lod:[3,10,400],solid:!0,align:.3,sink:.25,flat:.45,c1:[8023134,7234132,8680548,6970962,7759962],c2:[7238736,8026712,8812634]},starfish:{emerge:!0,warm:.9,model:`starfish`,surface:Ba.anemone,scale:[.8,1.3],sy:[.9,1.1],sxz:[.9,1.1],lod:[10,60],align:1,sink:0,c1:[13656106,13135916,14188602,12079146,13144128],c2:[14725232]},cucumber:{warm:.3,model:`cucumber`,surface:Ba.sponge,scale:[.8,1.4],sy:[.9,1.1],sxz:[.8,1.2],lod:[10,60],align:1,sink:.05,c1:[3811870,4863012,3023904,5917232],c2:[2760216]},conch:{emerge:!0,warm:.5,model:`conch`,surface:Ba.rubble,scale:[.8,1.3],sy:[.9,1.1],sxz:[.9,1.1],lod:[10,60],align:1,sink:.15,c1:[10523780],c2:[14196880,14725272]},sargassum:{warm:0,model:`sargassum`,surface:Ba.sargassum,flex:.9,scale:[.7,1.5],sy:[.8,1.3],sxz:[.85,1.15],lod:[5,16,60],align:.2,sink:0,c1:[9071146,10123826,8019494,10518582,8413736],c2:[6969894]}},Uo=[{mode:`structure`,occ:0,spacing:2,allow:.45,types:{slab:[1.5,1.2,1.5,1.5,.8],rock:[1.8,1.8,1.6,2,1.2],boulder:[1.2,3,.7,1.8,2],lobes:[.4,2.4,.4,1.2,1.8],brainWide:[1,1.5,.5,1,.8],elkhorn:[5,.3,0,0,0],barrel:[0,.5,0,.1,.3],barrelDeep:[0,0,0,0,1.4],pillar:[.05,.2,.02,.05,0],plate:[0,.35,0,.15,.4],wallPlate:[0,.1,0,0,1.6],ear:[0,.1,0,.05,.4]}},{mode:`colony`,occ:1,spacing:.55,allow:.25,types:{brain:[1.2,.9,.5,.8,.5],knobby:[1.4,.7,.7,.7,.3],starlet:[.3,.5,1,.5,.3],staghorn:[.8,4,.5,1.2,.3],finger:[.5,.4,2,.6,0],fire:[1.2,.15,.2,.2,0],plate:[0,.25,0,.1,.6],lobes:[.2,.8,.2,.5,.7],elkhorn:[2.5,.15,0,0,0],lettuce:[.3,.9,.9,.6,.8],wallPlate:[0,0,0,0,1],rod:[.6,1,.6,.8,.3],fan:[.8,.5,.2,.5,.2],plume:[.2,.6,.3,.4,.2],tube:[.4,1.6,.2,.7,1.4],vase:[.1,.8,0,.3,1],rope:[.2,.7,.2,.4,.8],ear:[0,.3,0,.1,.9],anemone:[.2,.2,.15,.15,.05],sargassum:[1.6,.15,.5,.2,0]}},{mode:`cover`,occ:1,spacing:.65,allow:.32,types:{brain:[1,1,.8,1,.6],brainWide:[.3,.5,.2,.4,.4],knobby:[1.2,.8,.8,.8,.4],starlet:[.3,.5,.8,.5,.4],lobes:[.3,1.2,.3,.8,1.2],lettuce:[.3,.9,.6,.6,.9],fire:[1,.2,.2,.2,0],plate:[0,.3,0,.1,.8],wallPlate:[0,0,0,0,1.4],tube:[.3,1.2,.2,.6,1.2],vase:[.1,.6,0,.3,.9],rope:[.2,.6,.2,.4,.6],ear:[0,.2,0,.1,.7],sargassum:[1.4,.1,.4,.1,0]}},{mode:`forest`,occ:4,spacing:.75,allow:.3,types:{rod:[2.2,3.6,1.4,2.4,1.2],plume:[.8,2.4,.8,1.4,1],whip:[.5,1.3,.6,1,1],fan:[2,1.2,.3,.9,.3],fanDeep:[0,.2,0,.1,2.2],wire:[0,.05,0,0,1.2],blackCoral:[0,0,0,0,.8]}},{mode:`small`,occ:2,spacing:.4,allow:.25,types:{urchin:[.3,.15,.4,.2,.05],rubble:[.5,.8,1,.7,.4],knobby:[.3,.15,.2,.15,.1],brain:[.15,.15,.1,.1,.1],rod:[.4,.6,.3,.4,.3],fan:[.3,.2,.1,.2,.2],finger:[.2,.2,.6,.2,0],starlet:[.1,.15,.3,.15,.1],plume:[.2,.3,.2,.2,.2],staghorn:[.2,.8,.1,.2,0],tube:[.1,.35,.05,.15,.4],lettuce:[.1,.3,.3,.2,.2],sargassum:[1.4,.1,.4,.1,0],halimeda:[.3,.25,1.4,.5,.2],penicillus:[.1,.05,.6,.2,0]}}],Wo=(e,t,n=0)=>{let r=new Fe(e).offsetHSL((t()-.5)*.04,(t()-.5)*.1,(t()-.5)*.1);return r.r*=1+.35*n,r.g*=1-.08*n,r.b*=1-.2*n,r},Go=new ze,Ko=new ze,qo=new B,Jo=new B,Yo=new B(0,1,0),Xo=new Ie,Zo=new _e,Qo=new Oe,$o=class{constructor({scene:e,terrain:t,shoreField:n=null}){let r=performance.now();this.terrain=t,this.center=z.reef.center.clone(),this.radius=z.reef.radius,this.group=new ce,this.group.name=`Reef`,e.add(this.group),this.rng=et(20260923),this.noise=new Ze(4242),this.noise2=new Ze(977),this.fft=null,this.timings={},this.buildKinds(),this.initFields(),this.items={hard:[],soft:[]},this.placeLayers(),this.timings.place=performance.now()-r,this.buildBatches(),this.buildCells(),this.fish=new Do({parent:this.group,terrain:t,center:this.center,radius:this.radius+10,floorAt:(e,t)=>this.floorHeightAt(e,t),anchors:this.anchors,shoreField:n}),this.camera=null,this._cullPos=new B(1/0,0,0),this._cullQuat=new ze,this._cullFrame=-1,this.frame=0,this.timings.total=performance.now()-r}setOcean(e){this.fft=e}setSpray(e){this.fish.spray=e}setWhale(e){this.fish.setWhale(e)}buildKinds(){this.kinds={hard:[],soft:[]},this.models={};let e=1;for(let[t,n]of Object.entries(Vo)){let r=this.kinds[n.soft?`soft`:`hard`],i=n.lods??3;this.models[t]=[];for(let a=0;a<n.variants;a++){let a=e++*7919,o=r.length,s=null,c=null;for(let e=0;e<i;e++){let i=n.gen(et(a),e);e===0&&(s=i),c=i,r.push({geometry:i,type:t,lod:e})}s.computeBoundingBox();let l=s.boundingBox,u={kind0:o,lods:i,radius:Math.max(l.max.x,-l.min.x,l.max.z,-l.min.z,l.max.y),top:l.max.y,proxy:-1,stamp:c};n.shadow&&(u.proxy=r.length,r.push({geometry:c,type:t,lod:-1,shadow:!0,shadowOnly:!0})),this.models[t].push(u)}}}initFields(){let e=this.center;this.x0=e.x-120,this.z0=e.z-70,this.x1=e.x+120,this.z1=e.z+115,this.hx0=this.x0,this.hz0=Math.min(this.z0,Bo.z0),this.hfW=Math.ceil((Math.max(this.x1,Bo.x1)-this.hx0)/zo),this.hfH=Math.ceil((this.z1-this.hz0)/zo),this.hf=new Float32Array(this.hfW*this.hfH).fill(-1/0),this.occ=[new Map,new Map,new Map,new Map,new Map],this.occMax=[0,0,0,0,0],this.anchors=[],this.fields=[],this.fW=Math.ceil(this.x1-this.x0),this.fH=Math.ceil(this.z1-this.z0)}frameUV(e,t){let n=e-this.center.x,r=t-this.center.z;return[-(n*jo.x+r*jo.y),-n*jo.y+r*jo.x]}habitat(e,t,n={}){let r=this.noise,i=this.noise2,a=-this.terrain.heightAt(e,t),[o,s]=this.frameUV(e,t),c=r.fbm(e/26,t/26,3)*18+i.fbm(e/8,t/8,2)*4,l=o>0?o/72:-o/42,u=s/92,d=1-V(.5,1,Math.hypot(l,u)+c/90),f=((s+r.fbm(o/26+3.1,s/26,2)*10+i.noise(o/9,s/9)*2.5)/(12+i.noise(s/40,7.7)*3)%1+1)%1,p=.1+.07*r.noise(o/11+9,s/11),m=1-V(p,p+.07,Math.abs(f-.5)),h=V(3,14,o+c*.4),g=V(-4,-20,o+c*.4),_=V(0,.3,r.fbm(e/12+7.7,t/12-3.3,3)+.1),v=d*(1-h*m)*(1-g*(1-_)),y=V(.38,.58,i.fbm(e/16-11,t/16+5,3))*(1-d)*(1-V(95,130,Math.hypot(o*.9,s*.7)));v=Math.max(v,y*.85);let b=a+i.noise(e/9+1.3,t/9)*.35,x=V(7.5,10.5,b)*(1-g),S=1-V(1,1.4,Math.hypot(l,u*1.1)+c/90);v=Math.max(v,x*S*V(-.35,.05,r.fbm(e/14-21,t/14+4,3))*.95),v*=V(1.2,1.75,b)*(1-V(16,21,b)),v*=V(0,14,Math.min(e-this.x0,this.x1-e,t-this.z0,this.z1-t)),n.f=Math.max(0,Math.min(1,v)),n.depth=a;let C=(1-V(2.6,4.2,b))*(1-g)*d;return n.w0=C,n.w1=d*(1-C)*(1-g*.8)*(1-x),n.w2=d*g*(1-C*.5),n.w3=(1-d)*(1-x)+.001,n.w4=x,n.u=o,n.v=s,n}hfIndex(e,t){let n=Math.floor((e-this.hx0)/zo),r=Math.floor((t-this.hz0)/zo);return n<0||r<0||n>=this.hfW||r>=this.hfH?-1:r*this.hfW+n}structureAt(e,t){let n=this.hfIndex(e,t);return n<0?-1/0:this.hf[n]}groundAt(e,t){return Math.max(this.terrain.heightAt(e,t),this.structureAt(e,t))}groundNormal(e,t,n){let r=.35,i=this.groundAt(e+r,t)-this.groundAt(e-r,t),a=this.groundAt(e,t+r)-this.groundAt(e,t-r);return n.set(-i,2*r,-a).normalize()}stamp(e,t){let n=e.attributes.position.array,r=e.attributes.aData.array,i=e.index.array;Xo.compose(qo.set(t.x,t.y,t.z),t.q,Jo.set(1,1,1));let a=Xo.elements,o=n.length/3,s=this._stampX||=new Float32Array(8192),c=this._stampY||=new Float32Array(8192),l=this._stampZ||=new Float32Array(8192),u=t.flex<0?-t.flex*t.s:0,d=t.seed*17,f=t.s*t.sx,p=t.s*t.sy,m=t.s*t.sz;for(let e=0;e<o;e++){let t=n[e*3],i=n[e*3+1],o=n[e*3+2],h=t*f,g=i*p,_=o*m;if(u>0){let n=u*(r[e*4]*.8+.2),a=t*3.1+d,s=i*3.1+d,c=o*3.1+d;h+=Math.sin(s*1.7+c)*n,g+=Math.sin(c*1.3+a*1.1)*.6*n,_+=Math.sin(a*1.9+s*.7)*n}s[e]=a[0]*h+a[4]*g+a[8]*_+a[12],c[e]=a[1]*h+a[5]*g+a[9]*_+a[13],l[e]=a[2]*h+a[6]*g+a[10]*_+a[14]}let h=this.hf,g=this.hfW,_=this.hfH,v=zo,y=this.hx0,b=this.hz0;for(let e=0;e<i.length;e+=3){let t=i[e],n=i[e+1],r=i[e+2],a=s[t],o=l[t],u=s[n],d=l[n],f=s[r],p=l[r],m=Math.max(0,Math.floor((Math.min(a,u,f)-y)/v)),x=Math.min(g-1,Math.floor((Math.max(a,u,f)-y)/v)),S=Math.max(0,Math.floor((Math.min(o,d,p)-b)/v)),C=Math.min(_-1,Math.floor((Math.max(o,d,p)-b)/v)),w=(d-p)*(a-f)+(f-u)*(o-p);if(!(Math.abs(w)<1e-9))for(let e=S;e<=C;e++){let i=b+(e+.5)*v;for(let s=m;s<=x;s++){let l=y+(s+.5)*v,m=((d-p)*(l-f)+(f-u)*(i-p))/w,_=((p-o)*(l-f)+(a-f)*(i-p))/w,b=1-m-_;if(m<-1e-4||_<-1e-4||b<-1e-4)continue;let x=m*c[t]+_*c[n]+b*c[r],S=e*g+s;x>h[S]&&(h[S]=x)}}}}occupied(e,t,n,r,i){let a=this.occ[e],o=r+this.occMax[e],s=Math.floor((t-o)/2),c=Math.floor((t+o)/2),l=Math.floor((n-o)/2),u=Math.floor((n+o)/2);for(let e=s;e<=c;e++)for(let o=l;o<=u;o++){let s=a.get(e*65536+o);if(s)for(let e=0;e<s.length;e+=3){let a=s[e]-t,o=s[e+1]-n,c=(s[e+2]+r)*(1-i);if(a*a+o*o<c*c)return!0}}return!1}occupy(e,t,n,r){let i=Math.floor(t/2)*65536+Math.floor(n/2),a=this.occ[e];this.occMax[e]=Math.max(this.occMax[e],r);let o=a.get(i);o||a.set(i,o=[]),o.push(t,n,r)}place(e,t,n,r,{layer:i=1,allow:a=.25,onGround:o=!1}={}){let s=Ho[e],c=this.models[s.model],l=c[Math.floor(r()*c.length)],u=s.scale[0]+(s.scale[1]-s.scale[0])*r()**1.3,d=s.sxz[0]+(s.sxz[1]-s.sxz[0])*r(),f=s.sy[0]+(s.sy[1]-s.sy[0])*r(),p=u,m=l.radius*p*.8;if(this.occupied(i,t,n,m,a)||this.terrain.heightAt(t,n)>(s.emerge?-.35:-.8999999999999999))return!1;let h=o?(e,t)=>this.terrain.heightAt(e,t):(e,t)=>this.groundAt(e,t),g=h(t,n),_=m*(.6-.45*s.align);for(let e=0;e<5;e++){let r=e*ko/5+.3;g=Math.min(g,h(t+Math.cos(r)*_,n+Math.sin(r)*_))}o?this.terrain.normalAt(t,n,Jo):this.groundNormal(t,n,Jo),qo.copy(Yo).lerp(Jo,s.align).normalize(),Go.setFromUnitVectors(Yo,qo);let v=r()*ko;s.fan&&(v=Math.atan2(jo.x,jo.y)+(r()-.5)*.7),Ko.setFromAxisAngle(Yo,v),Go.multiply(Ko);let y=qo.y,b=g+l.top*p*f*y-s.sink*l.top*p*f;if(b>Ao&&!s.emerge){let e=(Ao-g+s.sink*l.top*p*f)/(l.top*p*f*y);if(s.flat&&f*e>=s.sy[0]*s.flat?f*=e:(s.flat&&(e=e*f/(s.sy[0]*s.flat),f=s.sy[0]*s.flat),p*=e),p<u*.4||p<s.scale[0]*.4||(b=g+l.top*p*f*y-s.sink*l.top*p*f,b>-.59))return!1}let x=g-s.sink*l.top*p*f,S=Wo(s.c1[Math.floor(r()*s.c1.length)],r,s.warm??.5),C=Wo(s.c2[Math.floor(r()*s.c2.length)],r,s.warm??.5),w={name:e,model:l,x:t,y:x,z:n,s:p,sx:d,sy:f,sz:1/d,q:Go.clone(),c1:Ga(S),c2:Ga(C),seed:r(),flex:s.flex?s.flex*(.8+r()*.4):-(s.warp??0)*(.6+r()*.8),radius:l.radius*p*Math.max(d,1/d,f)};return this.items[Vo[s.model].soft?`soft`:`hard`].push(w),this.occupy(i,t,n,m),s.solid&&l.stamp&&this.stamp(l.stamp,w),!0}placeFramework(e,t){let n={},r=1.9,i=0;for(let t=this.z0;t<this.z1;t+=r)for(let a=this.x0;a<this.x1;a+=r){let o=a+(e()-.5)*r,s=t+(e()-.5)*r;this.habitat(o,s,n);let c=n.f;c<.3||e()>V(.3,.7,c)||this.place(`slab`,o,s,e,{layer:0,allow:.72,onGround:!0})&&i++}t.framework=i}placeLayers(){let e=this.rng,t={},n=[`w0`,`w1`,`w2`,`w3`,`w4`],r=this.x1-this.x0,i=this.z1-this.z0,a={},o=performance.now(),s=e=>{let t=performance.now();this.timings[e]=t-o,o=t};this.buildSkipGrid(),s(`skip`),this.placeFramework(e,a),s(`framework`),Uo.forEach((o,c)=>{let l=Object.keys(o.types),u=l.map(e=>o.types[e]),d=Math.floor(r*i/(o.spacing*o.spacing)*1.6),f=new Float32Array(l.length);for(let s=0;s<d;s++){let s=this.x0+e()*r,c=this.z0+e()*i;if(this.skipAt(s,c)<=.02)continue;this.habitatCached(s,c,t);let d=t.f;if(d<=.02)continue;let p=o.mode!==`structure`&&this.structureAt(s,c)>this.terrain.heightAt(s,c)+.05,m;switch(o.mode){case`structure`:m=d**.8;break;case`colony`:m=d**.6*(p?1:.7);break;case`cover`:m=p?d**.5:0;break;case`forest`:m=d**.7*Math.min(1,t.w0+t.w1+t.w4*.8+t.w3*.6+t.w2*.25);break;default:m=d**.5*.9*(p?1:.7)}if(e()>m)continue;let h=0;for(let e=0;e<l.length;e++){let r=0;for(let i=0;i<5;i++)r+=u[e][i]*t[n[i]];r*=this.clusterWeight(l[e],s,c,t),f[e]=r,h+=r}if(h<=0)continue;let g=e()*h,_=0;for(;_<l.length-1&&g>f[_];)g-=f[_++];let v=l[_];this.suits(v,t)&&this.place(v,s,c,e,{layer:o.occ,allow:v===`slab`?.6:o.allow})&&(a[v]=(a[v]||0)+1)}s(o.mode)}),this.placeBay(e,a),s(`bay`),this.placeMeadows(e,a),s(`meadows`),this.placeAnchors(),this.counts=a,this.fields=null,this.skip=null,this.hc=null}field(e,t,n){let r=this.fields[e];r||=this.fields[e]=new Float32Array(this.fW*this.fH).fill(NaN);let i=Math.min(this.fW-1,Math.max(0,Math.floor(t-this.x0))),a=Math.min(this.fH-1,Math.max(0,Math.floor(n-this.z0))),o=a*this.fW+i,s=r[o];if(s!==s){let t=this.x0+i+.5,n=this.z0+a+.5,c=this.noise;switch(e){case 0:s=c.fbm(t/13+31,n/13-7,2);break;case 1:s=c.fbm(t/15-17,n/15+2,2);break;case 2:s=c.fbm(t/10+5,n/10+9,2);break;case 3:s=c.fbm(t/7-3,n/7+13,2);break;case 4:s=c.fbm(t/9+41,n/9-17,2);break;case 5:s=c.fbm(t/6-27,n/6+31,2);break;default:s=c.fbm(t/5+13,n/5+57,2)}r[o]=s}return s}clusterWeight(e,t,n,r){switch(e){case`staghorn`:return V(.05,.35,this.field(0,t,n))*2.5+.05;case`elkhorn`:return V(-.1,.3,this.field(1,t,n))*2+.1;case`rod`:case`plume`:case`whip`:return V(-.2,.3,this.field(2,t,n))*1.6+.3;case`barrel`:return V(5,8,r.depth);case`vase`:case`tube`:return V(3,5,r.depth)+.1;case`finger`:return V(-.1,.3,this.field(3,t,n))*2+.1;case`lettuce`:return V(0,.3,this.field(4,t,n))*2.2+.05;case`sargassum`:return V(-.05,.3,this.field(5,t,n))*2.5+.02;case`halimeda`:case`penicillus`:return V(-.1,.3,this.field(6,t,n))*2+.05;case`wire`:case`blackCoral`:return V(9,13,r.depth);case`barrelDeep`:return V(8,12,r.depth);default:return 1}}buildSkipGrid(){let e=Math.ceil((this.x1-this.x0)/2)+1,t=Math.ceil((this.z1-this.z0)/2)+1,n=new Float32Array(e*t),r={};for(let i=0;i<t;i++)for(let t=0;t<e;t++)n[i*e+t]=this.habitat(this.x0+t*2,this.z0+i*2,r).f;let i=new Float32Array(e*t);for(let r=0;r<t;r++)for(let a=0;a<e;a++){let o=0;for(let i=Math.max(0,r-2);i<=Math.min(t-1,r+2);i++)for(let t=Math.max(0,a-2);t<=Math.min(e-1,a+2);t++)o=Math.max(o,n[i*e+t]);i[r*e+a]=o}this.skip={W:e,H:t,c:2,d:i}}habitatCached(e,t,n){let r=.5,i=this.hcW||=Math.ceil((this.x1-this.x0)/r),a=this.hcH||=Math.ceil((this.z1-this.z0)/r),o=this.hc||=new Float32Array(i*a*8).fill(NaN),s=Math.min(i-1,Math.max(0,Math.floor((e-this.x0)/r))),c=Math.min(a-1,Math.max(0,Math.floor((t-this.z0)/r))),l=(c*i+s)*8;return o[l]===o[l]?(n.f=o[l],n.depth=o[l+1],n.w0=o[l+2],n.w1=o[l+3],n.w2=o[l+4],n.w3=o[l+5],n.w4=o[l+6],n.u=o[l+7],n):(this.habitat(this.x0+(s+.5)*r,this.z0+(c+.5)*r,n),o[l]=n.f,o[l+1]=n.depth,o[l+2]=n.w0,o[l+3]=n.w1,o[l+4]=n.w2,o[l+5]=n.w3,o[l+6]=n.w4,o[l+7]=n.u,n)}skipAt(e,t){let n=this.skip,r=Math.round((e-this.x0)/n.c),i=Math.round((t-this.z0)/n.c);return r<0||i<0||r>=n.W||i>=n.H?0:n.d[i*n.W+r]}suits(e,t){let n=t.depth;switch(e){case`elkhorn`:return n>1.4&&n<5.5;case`fire`:return n>1.3&&n<6;case`staghorn`:return n>2;case`barrel`:return n>4.5;case`pillar`:return n>3;case`plate`:return n>4;case`vase`:return n>3;case`plume`:case`whip`:return n>1.8;case`lettuce`:return n>1.8;case`wallPlate`:case`fanDeep`:return n>7;case`wire`:case`barrelDeep`:return n>8;case`blackCoral`:return n>11;case`ear`:return n>5.5;case`sargassum`:return n<4.5;case`halimeda`:return n<13;case`penicillus`:return n<7;default:return!0}}placeBay(e,t){let n=this.terrain,r=this.noise,i=this.noise2,a=z.pier,o={},s=e=>t[e]=(t[e]||0)+1,c=(e,t)=>Math.abs(e-a.x)<3.2&&t>a.zStart-2&&t<a.zEnd+1||Math.abs(e-a.x)<a.headWidth/2+1.5&&t>a.zEnd-a.headDepth-1.5&&t<a.zEnd+1.5,l=(e,t)=>{let s=-n.heightAt(e,t);if(s<.7||c(e,t)||e>this.x0&&e<this.x1&&t>this.z0&&t<this.z1&&this.habitatCached(e,t,o).f>.1)return 0;let l=V(.5,3.2,s)*(1-V(16,22,s)),u=e-a.x,d=Math.exp(-(u*u)/512)*V(a.zStart,a.zStart+20,t);return l*V(-.12,.4,r.fbm(e/30+17.3,t/30-8.1,3)+.3*i.fbm(e/8-4.4,t/8+2.2,2))*(.55+1.3*d)},u=Bo.x1-Bo.x0,d=Bo.z1-Bo.z0,f=[`brain`,`brain`,`starlet`,`knobby`,`knobby`,`tube`,`rope`,`rod`,`rod`,`fan`,`plume`,`urchin`,`urchin`,`anemone`,`vase`,`finger`],p=(t,r,i,a,o,l,u)=>{let d=e()*ko,f=i+(a-i)*e(),p=t+Math.cos(d)*f,m=r+Math.sin(d)*f;return c(p,m)||-n.heightAt(p,m)<.45||!this.suits(o,{depth:-n.heightAt(p,m)})?!1:this.place(o,p,m,e,{layer:l,allow:u})?(s(`bay_`+o),!0):!1},m=Math.floor(u*d/7);for(let t=0;t<m;t++){let t=Bo.x0+e()*u,r=Bo.z0+e()*d,a=l(t,r);if(a<=0||e()>a**.7)continue;let o=-n.heightAt(t,r);if(i.fbm(t/22+3.3,r/22-5.7,2)>-.12||o<2.4){let n=e(),i=n<.45?`bayRock`:n<.65?`baySlab`:`bayBoulder`;if(!this.place(i,t,r,e,{layer:0,allow:.35,onGround:!0}))continue;s(i);let c=1+Math.floor(e()*4*a+e()*2);for(let e=0;e<c;e++)p(t,r,.8,3.5,`bayBoulder`,0,.4);for(let n=0;n<2+Math.floor(e()*3);n++)p(t,r,1,4.5,`rubble`,2,.5);let l=Math.floor((1+e()*5)*Math.min(1,o/3));for(let n=0;n<l;n++)p(t,r,0,2.2,f[Math.floor(e()*f.length)],1,.3)}else if(o>2.4){let n=3+Math.floor(e()*7);for(let e=0;e<n;e++)p(t,r,0,1.2+n*.35,`meadow`,3,.45);for(let n=0;n<2;n++)e()<.6&&p(t,r,.5,3,e()<.7?`halimeda`:`penicillus`,2,.3);e()<.5&&p(t,r,.5,3,e()<.6?`cucumber`:`conch`,2,.3)}}for(let t=0,r=Math.floor(u*d/16);t<r;t++){let t=Bo.x0+e()*u,r=Bo.z0+e()*d,i=l(t,r);if(i<=0||e()>i*.5)continue;let a=[`brain`,`starlet`,`knobby`,`brainWide`,`tube`,`finger`,`staghorn`][Math.floor(e()*7)];this.suits(a,{depth:-n.heightAt(t,r)})&&this.place(a,t,r,e,{layer:1,allow:.3,onGround:!0})&&s(`bay_`+a)}for(let t=0,a=Math.floor(u*d/2.5);t<a;t++){let t=Bo.x0+e()*u,a=Bo.z0+e()*d,l=-n.heightAt(t,a);if(l<.45||l>3.2||c(t,a)||t>this.x0&&t<this.x1&&a>this.z0&&a<this.z1&&this.habitatCached(t,a,o).f>.1)continue;let f=V(.02,.38,i.fbm(t/18-31.7,a/18+12.9,3)+.25*r.fbm(t/6+5.5,a/6-1.1,2));if(e()>f*.9)continue;let m=e();if(m<.22){if(this.place(`shoreRock`,t,a,e,{layer:0,allow:.3,onGround:!0})){s(`shoreRock`);for(let n=0;n<1+Math.floor(e()*3);n++)p(t,a,.8,2.8,`bayBoulder`,0,.4);e()<.6&&p(t,a,.6,3,`rubble`,2,.5),l>1.2&&e()<.5&&p(t,a,0,1.6,e()<.5?`urchin`:`knobby`,1,.3)}}else if(m<.45)for(let n=0;n<2+Math.floor(e()*3);n++)p(t,a,0,2.2,`bayBoulder`,0,.4);else if(m<.65){for(let n=0;n<2+Math.floor(e()*3);n++)p(t,a,0,2.5,`rubble`,2,.5);e()<.5&&p(t,a,0,2,e()<.5?`conch`:`starfish`,2,.3)}else if(m<.78)p(t,a,0,1,e()<.4?`conch`:e()<.5?`starfish`:`urchin`,2,.3);else if(m<.9){if(l>1.1)for(let n=0;n<1+Math.floor(e()*2);n++)p(t,a,0,1.4,[`brain`,`starlet`,`knobby`,`knobby`][Math.floor(e()*4)],1,.3);l>1.5&&e()<.4&&p(t,a,.5,2,e()<.6?`tube`:`rope`,1,.3)}else if(l>2.4){for(let n=0;n<3+Math.floor(e()*3);n++)p(t,a,0,1.8,`meadow`,3,.45);e()<.5&&p(t,a,.5,2,`halimeda`,2,.3)}else p(t,a,0,1.2,e()<.5?`halimeda`:`penicillus`,2,.3)}for(let t=0,n=Math.floor(u*d/4);t<n;t++){let t=Bo.x0+e()*u,n=Bo.z0+e()*d,r=l(t,n);if(r<=0||e()>Math.sqrt(r)*.22)continue;let i=e(),a=i<.3?`starfish`:i<.5?`cucumber`:i<.62?`conch`:i<.8?`urchin`:`rubble`;this.place(a,t,n,e,{layer:2,allow:.3,onGround:a!==`urchin`})&&s(`bay_`+a)}}placeMeadows(e,t){let n=this.terrain;if(!n.seagrass)return;let r=n.res,i=(e,t)=>{let i=Math.floor(e-n.origin),a=Math.floor(t-n.origin);return i<0||a<0||i>=r||a>=r?0:n.seagrass[a*r+i]/255},a=this._hab||={},o=1.5,s=0,c=0;for(let t=-40;t<210;t+=o)for(let r=-210;r<130;r+=o){let l=r+(e()-.5)*o,u=t+(e()-.5)*o,d=e(),f=e(),p=-n.heightAt(l,u);if(p<2||p>11)continue;let m=V(.2,.65,i(l,u))*V(2,2.8,p)*(1-V(9,11,p)),h=V(.02,.3,this.noise.fbm(l/24+5.3,u/24-9.1,3))*V(3,3.8,p)*(1-V(7,9,p)),g=Math.abs(l-z.pier.x)<4&&u<z.pier.zEnd+3?0:1;if(!(d>Math.max(m,h*.9)*g*(.75+.25*this.noise2.noise(l/5,u/5)))&&!(this.structureAt(l,u)>n.heightAt(l,u)+.05)&&!(l>this.x0&&l<this.x1&&u>this.z0&&u<this.z1&&this.habitat(l,u,a).f>.15)&&(this.place(`meadow`,l,u,e,{layer:3,allow:.45,onGround:!0})&&s++,f<.07)){let t=f<.045?`halimeda`:f<.062?`penicillus`:`urchin`;this.place(t,l+(e()-.5)*1.2,u+(e()-.5)*1.2,e,{layer:2,allow:.3,onGround:!0})&&c++}}t.meadow=s,t.meadowAlgae=c}placeAnchors(){let e=e=>Math.hypot(e.x-this.center.x,e.z-this.center.z)<42,t=this.items.hard.filter(t=>Ho[t.name].solid&&t.radius>1&&e(t)).sort((e,t)=>t.radius-e.radius);for(let e of t){if(this.anchors.length>=40)break;this.anchors.some(t=>Math.hypot(t[0]-e.x,t[1]-e.z)<7)||this.anchors.push([e.x,e.z])}}buildBatches(){this.batches={};for(let e of[`hard`,`soft`]){let t=this.items[e],n=new le(`Reef.`+e,this.kinds[e],{maxInstances:t.length+1,fade:!0}),r=n.data;t.forEach((t,n)=>{let i=Ho[t.name];t.range=this.drawDistance(t,e),r[n*16]=t.x,r[n*16+1]=t.y,r[n*16+2]=t.z,r[n*16+3]=t.s,r[n*16+4]=t.q.x,r[n*16+5]=t.q.y,r[n*16+6]=t.q.z,r[n*16+7]=t.q.w,r[n*16+8]=t.c1,r[n*16+9]=t.c2,r[n*16+10]=t.range+t.seed,r[n*16+11]=i.surface,r[n*16+12]=t.sx,r[n*16+13]=t.sy,r[n*16+14]=t.sz,r[n*16+15]=t.flex}),n.upload(),this.batches[e]=n}this.noise3D=za(),this.viewBlock=Ya(),this.view=this.viewBlock.fields,this.view.position.value=new B,this.view.range.value=No;let e=to({hard:this.batches.hard,soft:this.batches.soft,getOcean:()=>this.fft,noise:this.noise3D,view:this.viewBlock});this.materials=e;let t=to({hard:this.batches.hard,soft:this.batches.soft,getOcean:()=>this.fft,noise:this.noise3D,view:this.viewBlock,fade:!0});this.fadeMaterials=t,this.group.add(this.batches.hard.createFadeMesh(t.hard),this.batches.soft.createFadeMesh(t.soft));let n=this.batches.hard.createMesh(e.hard,{castShadow:!0}),r=this.batches.soft.createMesh(e.soft);for(let e of[n,r]){let t=e.onBeforeRender;e.onBeforeRender=(e,n,r,i,a,o)=>{r.isPerspectiveCamera&&(this.camera=r,this.cull(r)),t(e,n,r,i,a,o)},this.group.add(e)}}drawDistance(e,t){let n=Ho[e.name].lod,r=t===`soft`?Io:Ho[e.name].far||e.radius>.5?Fo:No;return Math.floor(Math.min(r,n[n.length-1]*e.radius))}buildCells(){this.cells=new Map;for(let e of[`hard`,`soft`]){let t=this.items[e],n=t.length,r=this[e+`Cull`]={x:new Float32Array(n),y:new Float32Array(n),z:new Float32Array(n),r:new Float32Array(n),d0:new Float32Array(n),d1:new Float32Array(n),d2:new Float32Array(n),dmax:new Float32Array(n),kind0:new Uint16Array(n),lods:new Uint8Array(n),proxy:new Int16Array(n)};t.forEach((t,n)=>{let i=Ho[t.name],a=t.radius;r.x[n]=t.x,r.y[n]=t.y+a*.4,r.z[n]=t.z,r.r[n]=a;let o=i.lod.length===4;r.d0[n]=i.lod[0]*a,r.d1[n]=i.lod[1]*a,r.d2[n]=o?i.lod[2]*a:1/0,r.dmax[n]=t.range,r.kind0[n]=t.model.kind0,r.lods[n]=t.model.lods,r.proxy[n]=t.model.proxy;let s=Math.floor(t.x/Mo)*4096+Math.floor(t.z/Mo),c=this.cells.get(s);c||this.cells.set(s,c={x:(Math.floor(t.x/Mo)+.5)*Mo,z:(Math.floor(t.z/Mo)+.5)*Mo,ymin:1/0,ymax:-1/0,r:0,hard:[],soft:[]}),c[e].push(n),c.ymin=Math.min(c.ymin,t.y),c.ymax=Math.max(c.ymax,t.y+a*2),c.r=Math.max(c.r,a)})}this.cellList=[...this.cells.values()],this.extent={x0:1/0,x1:-1/0,z0:1/0,z1:-1/0};for(let e of this.cellList)e.hard=Uint32Array.from(e.hard),e.soft=Uint32Array.from(e.soft),this.extent.x0=Math.min(this.extent.x0,e.x-Mo),this.extent.x1=Math.max(this.extent.x1,e.x+Mo),this.extent.z0=Math.min(this.extent.z0,e.z-Mo),this.extent.z1=Math.max(this.extent.z1,e.z+Mo)}update(e,t){if(this.frame++,this.fish.update(e,t??null),!t)return;let n=t,r=this.extent,i=Math.max(r.x0-n.x,0,n.x-r.x1),a=Math.max(r.z0-n.z,0,n.z-r.z1),o=Math.hypot(i,a)<120&&n.y<100,s=this.batches.hard,c=this.batches.soft,l=this.fish,u=this.camera;o&&u?(this.cull(u),s.mesh.visible=s.visibleInstances>0,c.mesh.visible=c.visibleInstances>0,s.mesh.castShadow=s.shadowOffsets.length>0):(s.mesh.visible=o,c.mesh.visible=o,o||(s.fadeMesh.visible=c.fadeMesh.visible=!1)),u&&l.mesh.visible&&(l.cull(u),l.mesh.visible=l.batch.visibleInstances>0)}cull(e){if(this._cullFrame===this.frame)return;this._cullFrame=this.frame;let t=e.position;if(t.distanceToSquared(this._cullPos)<.0025&&e.quaternion.angleTo(this._cullQuat)<.002)return;this._cullPos.copy(t),this._cullQuat.copy(e.quaternion),e.updateMatrixWorld(),Xo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),Zo.setFromProjectionMatrix(Xo,e.coordinateSystem,e.reversedDepth);let n=t.y<.3?No:Math.min(Fo,Po+Math.max(0,t.y)*1.4);this.view.position.value.copy(t),this.view.range.value=n;let r=n+Mo,i=t.x,a=t.y,o=t.z,s=this.batches.hard,c=this.batches.soft;s.begin(),c.begin();for(let e of this.cellList){let t=e.x-i,l=e.z-o;if(t*t+l*l>r*r)continue;let u=e.r+1;Qo.min.set(e.x-Mo*.5-u,e.ymin-.5,e.z-Mo*.5-u),Qo.max.set(e.x+Mo*.5+u,e.ymax+.5,e.z+Mo*.5+u);let d=Zo.intersectsBox(Qo),f=t*t+l*l<900;(d||f)&&(this.cullList(e.hard,this.hardCull,s,i,a,o,n,d),d&&this.cullList(e.soft,this.softCull,c,i,a,o,n,!0))}s.commit(),c.commit()}cullList(e,t,n,r,i,a,o,s){for(let c=0;c<e.length;c++){let l=e[c],u=t.x[l]-r,d=t.y[l]-i,f=t.z[l]-a,p=Math.sqrt(u*u+d*d+f*f);t.proxy[l]>=0&&p<Lo+t.r[l]&&t.r[l]>Ro&&n.add(t.proxy[l],l);let m=Math.min(t.dmax[l],o);if(!s||p>m)continue;let h=Math.min(p<t.d0[l]?0:p<t.d1[l]?1:p<t.d2[l]?2:3,t.lods[l]-1),g=t.kind0[l]+h;if(p>m*.9){n.addFade(g,l,1-x(p,m*.9,m),!1);continue}let _=h===0?t.d0[l]:h===1?t.d1[l]:t.d2[l];if(h<t.lods[l]-1&&p>_*.88){let e=x(p,_*.88,_);n.addFade(g,l,e,!0),n.addFade(g+1,l,e,!1)}else n.add(g,l)}}floorHeightAt(e,t){return this.groundAt(e,t)}get stats(){let e=this.batches;return{instances:{hard:this.items.hard.length,soft:this.items.soft.length},visible:{hard:e.hard.visibleInstances,soft:e.soft.visibleInstances},triangles:e.hard.visibleTriangles+e.soft.visibleTriangles,shadowTriangles:e.hard.shadowTriangles,drawCalls:+!!e.hard.mesh.visible+ +!!e.soft.mesh.visible+ +!!this.fish.mesh.visible,subDraws:e.hard.mainOffsets.length+e.soft.mainOffsets.length,shadowSubDraws:e.hard.shadowOffsets.length,kinds:{hard:this.kinds.hard.length,soft:this.kinds.soft.length},counts:this.counts,timings:this.timings,fish:this.fish.fishCount}}dispose(){for(let e of Object.values(this.batches))e.dispose();for(let e of[...Object.values(this.materials),...Object.values(this.fadeMaterials)])e.dispose();this.noise3D.destroy(),this.fish.dispose(),this.group.removeFromParent()}},es=new We({name:`boatMaterials`,deps:[s],code:`
fn boatIsPattern( auxZ: f32, id: f32 ) -> f32 { return step( abs( auxZ - id ), 0.5 ); }
fn boatHash21( p: vec2f ) -> f32 { return fract( sin( dot( p, vec2f( 127.1, 311.7 ) ) ) * 43758.5453 ); }
// a < b always (WGSL requires ordered edges)
fn boatLstep( a: f32, b: f32, x: f32 ) -> f32 { return smoothstep( a, b, x ); }
fn boatInvstep( a: f32, b: f32, x: f32 ) -> f32 { return 1.0 - smoothstep( a, b, x ); }

// Mikkelsen surface-gradient bump mapping from a procedural height in meters.
// (TSL worked in view space with faceDirection; here P / N are world space and N already faces
// the viewer on double-sided materials, so faceDirection is folded into N.)
fn boatBumpNormal( P: vec3f, N: vec3f, height: f32 ) -> vec3f {
	let dPdx = dpdx( P );
	let dPdy = dpdy( P );
	let n = N;
	let r1 = cross( dPdy, n );
	let r2 = cross( n, dPdx );
	let det = dot( dPdx, r1 );
	let grad = sign( det ) * ( dpdx( height ) * r1 + dpdy( height ) * r2 );
	return normalize( abs( det ) * n - grad + n * 1e-12 );
}

// Molded non-skid: jittered pebbles on a ~1.8 cm lattice (uv in meters), faded when sub-pixel.
fn boatNonSkidHeight( uv: vec2f ) -> f32 {
	let q = uv * 55.0;
	let c = floor( q );
	let f = fract( q ) - 0.5;
	let j = ( vec2f( boatHash21( c ), boatHash21( c + 17.31 ) ) - 0.5 ) * 0.3;
	let d = length( f - j );
	let pebble = boatInvstep( 0.16, 0.36, d );
	let fade = boatInvstep( 0.3, 0.8, fwidth( q.x ) );
	return pebble * fade;
}
`}),ts=`
	o.vAux = v.aux;
	o.vLocal = v.position;
`,ns=()=>({vertexColors:!0,modules:[es],attributes:{aux:`vec4f`},varyings:{vAux:`vec4f`,vLocal:`vec3f`},vertex:ts});function rs(e){let t=e=>(e/=255,e<=.04045?e/12.92:((e+.055)/1.055)**2.4);return`vec3f( ${is(t(e>>16&255))}, ${is(t(e>>8&255))}, ${is(t(e&255))} )`}function is(e){let t=String(+e.toPrecision(9));return t.includes(`.`)||t.includes(`e`)?t:t+`.0`}var as=class{constructor(e){this.hull=this.createHull(e),this.gelcoat=this.createGelcoat(),this.wood=this.createWood(),this.fittings=this.createFittings(),this.glass=this.createGlass(),this.glow=this.createGlow(),this.trap=this.createTrap(),this.navOn=this.glow.uniforms.navOn,this.flagPivot=this.fittings.uniforms.flagPivot,this.flagDir=this.fittings.uniforms.flagDir,this.flagWind=this.fittings.uniforms.flagWind}createHull(e){let t=ee({roughness:.25,metalness:0,clearcoat:1,clearcoatRoughness:.1,...ns()});return t.name=`boatHull`,t.surface=`
	let p = in.vs.vLocal;
	let tS = sat( ( p.z - ${is(e.zAft)} ) / ${is(e.length)} );
	let sheer = pow( tS, 2.2 ) * 0.62 + 0.98 + pow( max( 1.0 - tS / 0.2, 0.0 ), 2.0 ) * 0.04;

	// boot top sweeps up slightly toward the bow
	let boot = p.y - boatLstep( 0.8, 4.3, p.z ) * 0.06;
	let aaB = fwidth( boot ) + 1e-4;
	let aboveBottom = boatLstep( -aaB, aaB, boot - 0.05 );
	let aboveStripe = boatLstep( -aaB, aaB, boot - 0.15 );

	let below = sheer - p.y;
	let aaS = fwidth( below ) + 1e-4;
	let cove = boatLstep( -aaS, aaS, below - 0.1 ) * boatInvstep( -aaS, aaS, below - 0.122 );

	let n1 = mx_fractal_noise_float3( p * vec3f( 0.9, 2.4, 0.9 ), 3, 2.0, 0.5 );
	let streakN = mx_noise_float3( vec3f( p.z * 7.0, p.y * 0.45, p.x * 7.0 ) );
	let scuffN = mx_noise_float3( vec3f( p.z * 2.2, p.y * 34.0, p.x * 2.2 ) );

	var c = mix( ${rs(8002837)}, ${rs(989744)}, aboveBottom );
	c = mix( c, ${rs(15921126)}, aboveStripe );
	c = mix( c, ${rs(989744)}, cove );

	// waterline scum on the white, algae on the antifouling just below the boot top
	let scum = boatInvstep( 0.16, n1 * 0.09 + 0.42, boot ) * aboveStripe * sat( n1 * 0.6 + 0.7 );
	c = mix( c, ${rs(9141079)}, scum * 0.32 );
	let algae = boatLstep( -0.35, 0.03, boot ) * ( 1.0 - aboveBottom ) * sat( n1 + 0.45 );
	c = mix( c, ${rs(2898463)}, algae * 0.45 );

	// faint vertical weathering streaks under the gunwale
	let streak = boatLstep( 0.3, 0.75, streakN ) * boatLstep( 0.05, 0.2, below ) * boatInvstep( 0.4, 0.95, below ) * aboveStripe;
	c = mix( c, ${rs(10655097)}, streak * 0.2 );

	// scuffs where traps come over the rail (starboard, aft of the wheelhouse)
	let side = boatLstep( -0.2, 0.2, -p.x ) * boatInvstep( -0.6, 0.2, p.z ) * boatLstep( -3.7, -2.8, p.z );
	let scuff = boatLstep( 0.45, 0.8, scuffN ) * boatLstep( 0.13, 0.18, below ) * boatInvstep( 0.45, 0.7, below ) * ( side * 0.8 + 0.2 );
	c = mix( c, ${rs(6250073)}, scuff * 0.55 );

	s.albedo = c;
	s.roughness = mix( mix( 0.75, 0.35, aboveBottom ), 0.2, aboveStripe ) + scum * 0.25 + scuff * 0.3;
	s.clearcoat = aboveBottom * ( 1.0 - scum * 0.5 ) * ( 1.0 - scuff * 0.6 );
	s.clearcoatRoughness = 0.08 + scum * 0.3;
`,t}createGelcoat(){let t=e({roughness:.35,metalness:0,...ns()});return t.name=`boatGelcoat`,t.surface=`
	let aux = in.vs.vAux;
	let vColor = in.color.rgb;
	let grip = boatIsPattern( aux.z, 1.0 );
	let h = boatNonSkidHeight( in.uv ) * grip;
	let p = in.vs.vLocal;
	let dirtN = mx_noise_float3( p * 1.7 );
	// worked deck: trodden grime, blotchy oil / bait / water stains
	let blot = boatLstep( 0.2, 0.55, mx_fractal_noise_float3( p * vec3f( 2.2, 2.2, 2.2 ) + vec3f( 7.7, 0.0, 3.1 ), 3, 2.0, 0.5 ) );
	let dirt = ( sat( dirtN * 0.5 + 0.35 ) * 0.22 + blot * 0.2 ) * grip;
	// a little grime where walls meet the sole
	let corner = boatInvstep( 0.35, 0.5, p.y ) * 0.08 * ( 1.0 - grip );

	// old gelcoat everywhere (not the non-skid): chalky yellowed patches, grime settling low down and
	// faint rust / dirt streaks running down from fittings
	let plainK = 1.0 - grip;
	let wear = mx_fractal_noise_float3( p * vec3f( 1.1, 1.6, 1.1 ) + vec3f( 5.3, 1.1, 2.9 ), 3, 2.0, 0.5 );
	let streakN = mx_noise_float3( vec3f( p.x * 14.0, p.y * 1.2, p.z * 14.0 ) );
	let streaks = boatLstep( 0.3, 0.7, streakN ) * 0.7 * plainK;
	// (deck / sole at 0.35 m)
	let lowDirt = boatInvstep( 0.38, 1.15, p.y ) * sat( wear + 0.7 ) * 0.34 * plainK;
	var base = vColor * ( 1.0 - h * 0.07 ) * ( 1.0 - dirt - corner * 1.8 - lowDirt );
	base = mix( base, base * vec3f( 0.94, 0.89, 0.78 ), boatLstep( -0.15, 0.35, wear ) * 0.45 * plainK );
	base = mix( base, base * vec3f( 0.78, 0.7, 0.6 ), streaks * 0.25 );
	var rough = mix( aux.x, 0.72, grip ) + h * 0.1 + ( sat( wear + 0.3 ) * 0.18 + lowDirt * 0.5 ) * plainK;
	var metal = aux.y;
	var groove = 0.0;
	var interiorAO = 1.0;
	var fill = vec3f( 0.0 );
	// wheelhouse interior (2) and headliner (3) only: the rest of the gelcoat skips the noise
	if ( aux.z > 1.5 ) {
		let mottle = mx_fractal_noise_float3( p * vec3f( 2.3, 3.1, 2.3 ), 3, 2.0, 0.5 );

		// ---- painted panels with screwed seams, grime and water stains
		let panel = boatIsPattern( aux.z, 2.0 );
		// seams: vertical every 0.61 m along the boat, horizontal at the rail height and below the windows
		let sz = ( p.z + 0.13 ) / 0.61;
		let seamDz = 0.305 - abs( fract( sz ) - 0.5 ) * 0.61; // distance to the nearest vertical seam (m)
		let dyA = abs( p.y - 1.17 );
		let dyB = abs( p.y - 1.52 );
		let seamD = min( seamDz, min( dyA, dyB ) );
		let aa = fwidth( seamD ) + 1e-4;
		let seam = boatInvstep( 0.0015, 0.0015 + aa * 1.5, seamD ) * panel;
		// pan-head screws every 0.15 m along the seams, 12 mm off the joint
		let screwV = length( vec2f( ( fract( p.y / 0.15 ) - 0.5 ) * 0.15, seamDz - 0.012 ) );
		let screwH = length( vec2f( ( fract( p.z / 0.15 ) - 0.5 ) * 0.15, min( dyA, dyB ) - 0.012 ) );
		let screwD = min( screwV, screwH );
		let screw = boatInvstep( 0.0035, 0.0035 + fwidth( screwD ) + 1e-4, screwD ) * panel;
		// grime: darker toward the sole and along the seams (hands, boots, salt), mottled
		// (the panels start at the rail, 1.17 m: grime collects on their lower part and the bottom seam)
		let low = boatInvstep( 1.15, 1.6, p.y );
		let grime = sat( low * ( 0.35 + mottle * 0.3 ) + boatInvstep( 0.0, 0.035, seamD ) * 0.18 + mottle * 0.08 ) * panel;
		// years of sun and diesel: blotchy yellowing over whole panels
		let age = mx_fractal_noise_float3( p * vec3f( 0.9, 1.4, 0.9 ) + vec3f( 3.1, 0.0, 1.7 ), 3, 2.0, 0.5 );
		// hand smudges at grab height, boot scuffs (streaks along the boat) just above the sole
		let smudge = boatLstep( 0.25, 0.6, mx_noise_float3( p * vec3f( 7.0, 5.0, 7.0 ) + vec3f( 9.0 ) ) ) * boatLstep( 1.05, 1.25, p.y ) * boatInvstep( 1.5, 1.75, p.y );
		let scuffN = mx_noise_float3( vec3f( p.z * 3.0, p.y * 60.0, p.x * 3.0 ) );
		let scuff = boatLstep( 0.45, 0.7, scuffN ) * boatInvstep( 0.9, 1.15, p.y ) * boatLstep( 0.2, 0.35, mottle + 0.5 );
		// water stains running down from the window sills, brown at their ends
		let run = mx_noise_float3( vec3f( p.z * 9.0, p.y * 0.8, p.x * 9.0 ) );
		let stain = boatLstep( 0.25, 0.7, run ) * boatLstep( 0.9, 1.35, p.y ) * boatInvstep( 1.3, 1.56, p.y ) * panel;
		// warm, yellowed off-white paint
		var pc = vColor * vec3f( 0.97, 0.94, 0.87 );
		pc = mix( pc, pc * vec3f( 0.9, 0.82, 0.64 ), boatLstep( -0.1, 0.35, age ) * 0.7 );
		pc = pc * ( 1.0 - grime * 0.6 ) * ( 1.0 - smudge * 0.12 * panel ) * ( 1.0 - scuff * 0.25 * panel );
		pc = mix( pc, pc * vec3f( 0.66, 0.54, 0.4 ), stain * 0.6 );
		pc = mix( pc, pc * 0.3, seam );
		// pan-head screws, some rusted with a short streak below
		let rustK = step( 0.55, boatHash21( floor( vec2f( p.y / 0.15, p.z / 0.15 ) + 0.5 ) ) );
		let screwCol = mix( vec3f( 0.55, 0.55, 0.53 ), vec3f( 0.32, 0.17, 0.08 ), rustK );
		pc = mix( pc, screwCol, screw );

		// ---- headliner: off-white perforated vinyl, quilted between the battens
		let head = boatIsPattern( aux.z, 3.0 );
		let hq = p.xz / 0.006;
		let perf = boatInvstep( 0.12, 0.3, length( fract( hq ) - 0.5 ) ) * boatInvstep( 0.3, 0.7, fwidth( hq.x ) );
		let quilt = sin( ( p.z + 0.1 ) / 0.5 * 3.14159 ) * 0.5 + 0.5;
		let hc = vec3f( 0.72, 0.69, 0.63 ) * ( 1.0 - perf * 0.18 ) * ( quilt * 0.12 + 0.88 ) * ( mottle * 0.08 + 0.96 );

		base = mix( mix( base, pc, panel ), hc, head );
		rough = mix( mix( rough, 0.5 + grime * 0.3 + age * 0.08 - smudge * 0.12 - screw * 0.2, panel ), 0.8, head );
		metal = metal + screw * 0.8 * ( 1.0 - rustK );
		// inside an enclosed wheelhouse most of the sky and sea is hidden: dim the ambient (the sun
		// through the windows is direct light and unaffected). Darker into the corners and overhead.
		interiorAO = mix( mix( 1.0, 0.55 - low * 0.12 - boatLstep( 1.9, 2.3, p.y ) * 0.1, panel ), 0.12, head );
		// the headliner faces the sole, not the sea: its light is the sun and sky bounced off the
		// deck, the sole and the walls (warm, neutral) - a small fill in place of the hidden IBL
		let skyL = dot( frame.skyIrradiance, vec3f( 0.3, 0.5, 0.2 ) );
		let sunL = dot( frame.sunColor, vec3f( 0.3, 0.5, 0.2 ) ) * sat( frame.sunDir.y );
		fill = hc * vec3f( 1.0, 0.95, 0.86 ) * ( skyL * 0.5 + sunL * 0.004 ) * head;
		groove = seam * -0.0006 + screw * 0.0004 + ( perf * -0.0002 + quilt * 0.002 ) * head;
	}
	s.albedo = base;
	s.roughness = rough;
	s.metalness = metal;
	s.ao = interiorAO;
	s.emissive = fill;
	s.normal = boatBumpNormal( in.P, in.N, h * 0.0008 + groove );
`,t}createWood(){let t=e({roughness:.35,metalness:0,...ns()});return t.name=`boatWood`,t.surface=`
	let aux = in.vs.vAux;
	let w = in.uv;
	let g1 = mx_noise_float3( vec3f( w.x * 0.8, w.y * 30.0, 0.37 ) );
	let g2 = mx_noise_float3( vec3f( w.x * 10.0, w.y * 170.0, 5.1 ) );
	let rings = sin( w.y * 150.0 + g1 * 5.0 + w.x * 0.6 ) * 0.5 + 0.5;
	let grain = sat( rings * 0.45 + g2 * 0.22 + g1 * 0.22 + 0.28 );
	let plain = boatIsPattern( aux.z, 1.0 );
	var wood = mix( ${rs(4858639)}, ${rs(10246955)}, grain );
	var rough = aux.x + g2 * 0.04 * ( 1.0 - plain );

	// teak and holly: per-plank tone, holly strip between planks, butt joints, worn traffic lane
	let sole = boatIsPattern( aux.z, 2.0 );
	let pv = w.y / 0.1;
	let plankI = floor( pv );
	let pf = abs( fract( pv ) - 0.5 );
	let aaP = fwidth( pv ) + 1e-4;
	let holly = boatLstep( 0.5 - 0.06 - aaP, 0.5 - 0.06, pf );
	let caulk = boatLstep( 0.5 - 0.012 - aaP, 0.5 - 0.012, pf );
	let butt = boatInvstep( 0.0, 0.004 + fwidth( w.x ), abs( fract( w.x / 1.8 + boatHash21( vec2f( plankI, 3.0 ) ) ) - 0.5 ) * 1.8 );
	let tone = boatHash21( vec2f( plankI, 7.0 ) ) * 0.25 + 0.85;
	let lane = mx_noise_float3( vec3f( w.x * 1.3, w.y * 1.3, 2.0 ) ) * 0.5 + 0.5;
	var teak = mix( ${rs(7028509)}, ${rs(11039813)}, grain ) * tone;
	teak = mix( teak, teak * vec3f( 1.12, 1.08, 1.02 ), lane * 0.5 ); // worn, sun-bleached
	teak = mix( teak, ${rs(14272934)}, holly * ( 1.0 - caulk ) );
	teak = mix( teak, ${rs(1840142)}, max( caulk, butt ) );
	wood = mix( wood, teak, sole );
	rough = mix( rough, 0.45 + lane * 0.25, sole );

	s.albedo = mix( wood, vec3f( 1.0 ), plain ) * in.color.rgb;
	s.roughness = rough;
	s.metalness = aux.y;
	s.normal = boatBumpNormal( in.P, in.N, ( g2 * 0.0002 - max( caulk, butt ) * 0.0012 ) * sole );
	// the sole is inside the wheelhouse: most of the sky is hidden (ambient only)
	s.ao = mix( 1.0, 0.6, sole );
`,t}createFittings(){let t=e({roughness:.5,metalness:0,...ns(),uniforms:{flagPivot:[`vec3f`,new B],flagDir:[`vec3f`,new B(0,0,-1)],flagWind:[`f32`,.5]}});return t.name=`boatFittings`,t.surface=`
	let aux = in.vs.vAux;
	let vColor = in.color.rgb;
	let u = in.uv;

	let strand = sin( ( u.x / 0.07 + u.y ) * ( TWO_PI * 3.0 ) );
	let ropeShade = boatLstep( -0.7, 0.7, strand ) * 0.4 + 0.6;

	let stripeIdx = floor( sat( u.y ) * 12.999 );
	let red = 1.0 - ( stripeIdx - 2.0 * floor( stripeIdx / 2.0 ) );
	let canton = step( u.x, 0.4 ) * step( ${is(6/13)}, u.y );
	let sx = fract( u.x / 0.4 * 6.0 ) - 0.5;
	let sy = fract( ( u.y - ${is(6/13)} ) / ${is(7/13)} * 5.0 ) - 0.5;
	let star = boatInvstep( 0.16, 0.24, length( vec2f( sx, sy ) ) );
	let stripes = mix( ${rs(16052714)}, ${rs(11736874)}, red );
	let flag = mix( stripes, mix( ${rs(1845852)}, ${rs(16052714)}, star ), canton );

	var c = mix( vColor, vColor * ropeShade, boatIsPattern( aux.z, 1.0 ) );
	c = mix( c, flag, boatIsPattern( aux.z, 2.0 ) );
	var rough = aux.x;
	var bump = 0.0;
	// interior props (patterns 4..9) only: ordinary fittings skip the noise
	if ( aux.z > 3.5 ) {
		let p = in.vs.vLocal;

		// wrinkle finish: fine crinkle bump, pale scuffs on the edges people touch
		let wrinkle = boatIsPattern( aux.z, 4.0 );
		let wn = mx_noise_float3( p * 380.0 );
		let scuffN = mx_fractal_noise_float3( p * vec3f( 6.0, 14.0, 6.0 ), 3, 2.0, 0.5 );
		let scuff = boatLstep( 0.35, 0.6, scuffN ) * wrinkle;
		c = mix( c, mix( c * ( 1.0 + wn * 0.08 ), c + vec3f( 0.05 ), scuff * 0.6 ), wrinkle );
		rough = mix( rough, rough + wn * 0.08 - scuff * 0.15, wrinkle );
		bump += wn * 0.00015 * wrinkle;

		// printed page: margins, header block, rows of type, a table grid, coffee ring
		let page = boatIsPattern( aux.z, 5.0 );
		let row = fract( u.y * 34.0 );
		let word = boatHash21( floor( vec2f( u.x * 16.0, u.y * 34.0 ) ) );
		let inText = step( 0.08, u.x ) * step( u.x, 0.92 ) * step( 0.06, u.y ) * step( u.y, 0.82 );
		let typeK = boatLstep( 0.35, 0.45, row ) * boatInvstep( 0.7, 0.8, row ) * step( 0.18, word ) * inText;
		let header = step( 0.86, u.y ) * step( u.y, 0.93 ) * step( 0.08, u.x ) * step( u.x, 0.6 );
		let grid = boatLstep( 0.478, 0.49, abs( fract( u.x * 4.0 ) - 0.5 ) ) * inText;
		let ring = boatInvstep( 0.0, 0.02, abs( length( u - vec2f( 0.7, 0.3 ) ) - 0.16 ) ) * 0.5;
		let paper = mix( vec3f( 0.86, 0.84, 0.78 ), vec3f( 0.1, 0.1, 0.12 ), max( max( typeK * 0.7, header * 0.85 ), grid * 0.5 ) );
		c = mix( c, mix( paper, vec3f( 0.45, 0.3, 0.18 ), ring ), page );
		rough = mix( rough, 0.9, page );

		// folded paper chart: sea and land tints, depth contours, fold creases, pencilled course
		let chartK = boatIsPattern( aux.z, 6.0 );
		let cn = mx_fractal_noise_float3( vec3f( u * 3.0 + vec2f( 1.3, 4.2 ), 0.7 ), 4, 2.0, 0.5 );
		let shore = cn + ( u.x - 0.55 ) * 1.4;
		let landK = boatLstep( 0.0, 0.02, shore );
		let contour = boatInvstep( 0.03, 0.06, abs( fract( shore * 7.0 ) - 0.5 ) ) * ( 1.0 - landK );
		let crease = boatInvstep( 0.0, 0.006, abs( u.x - 0.5 ) ) + boatInvstep( 0.0, 0.006, abs( u.y - 0.5 ) );
		let course = boatInvstep( 0.001, 0.004, abs( u.y - 0.2 - u.x * 0.45 ) ) * step( 0.1, u.x ) * step( u.x, 0.7 );
		var chart = mix( vec3f( 0.72, 0.8, 0.84 ), vec3f( 0.86, 0.78, 0.58 ), landK );
		chart = chart * ( 1.0 - contour * 0.25 ) * ( 1.0 - crease * 0.2 );
		chart = mix( chart, vec3f( 0.2, 0.2, 0.22 ), course * 0.8 );
		c = mix( c, chart, chartK );
		rough = mix( rough, 0.85, chartK );

		// photo print: white border, a sunlit boat / sea / sky picture
		let photo = boatIsPattern( aux.z, 7.0 );
		let inPic = step( 0.07, u.x ) * step( u.x, 0.93 ) * step( 0.07, u.y ) * step( u.y, 0.8 );
		let horizon = 0.45 + sin( u.x * 3.0 + aux.w * 6.0 ) * 0.03;
		var pic = mix( vec3f( 0.08, 0.22, 0.35 ), vec3f( 0.45, 0.65, 0.85 ), step( horizon, u.y ) );
		pic = mix( pic, vec3f( 0.85, 0.25, 0.12 ), boatInvstep( 0.06, 0.08, length( ( u - vec2f( 0.4 + aux.w * 0.2, horizon ) ) * vec2f( 1.0, 3.0 ) ) ) );
		pic = mix( vec3f( 0.92, 0.9, 0.86 ), pic * ( mx_noise_float3( vec3f( u * 20.0, aux.w * 9.0 ) ) * 0.15 + 0.9 ), inPic );
		c = mix( c, pic, photo );
		rough = mix( rough, 0.3, photo );

		// label tape: white with blocks of black type
		let label = boatIsPattern( aux.z, 8.0 );
		let lt = step( 0.3, fract( u.x * 7.0 ) ) * step( 0.3, boatHash21( floor( vec2f( u.x * 28.0, 3.0 ) ) ) ) * step( 0.25, u.y ) * step( u.y, 0.75 );
		c = mix( c, mix( vec3f( 0.85, 0.85, 0.82 ), vec3f( 0.05 ), lt ), label );

		// heavy fabric: soft folds, stitched seams, grime
		let fabric = boatIsPattern( aux.z, 9.0 );
		let fold = mx_fractal_noise_float3( p * vec3f( 9.0, 4.0, 9.0 ), 2, 2.0, 0.5 );
		// stitched seams every 0.31 m (dashed)
		let stitch = boatLstep( 0.486, 0.494, abs( fract( p.y / 0.31 ) - 0.5 ) ) * step( 0.5, fract( p.x * 160.0 + p.z * 160.0 ) );
		c = mix( c, c * ( fold * 0.35 + 0.8 ) * ( 1.0 - stitch * 0.3 ), fabric );
		rough = mix( rough, 0.65 + fold * 0.1, fabric );
		bump += fold * 0.004 * fabric;
	}

	s.albedo = c;
	s.roughness = rough;
	s.metalness = aux.y;
	s.normal = boatBumpNormal( in.P, in.N, bump );
	// patterns 4..9 are wheelhouse interior pieces: most of the sky is hidden (ambient only)
	s.ao = select( 1.0, 0.6, aux.z > 3.5 );
`,t.vertex=ts+`
	let aux = v.aux;
	let p = v.position;
	let t = frame.time;
	let wA = aux.w * aux.w;
	let phase = p.x * 3.1 + p.z * 1.7;
	let gust = frame.windSpeed * 0.06 + 0.5;
	let sway = vec3f( sin( t * 1.9 + phase ), 0.0, sin( t * 1.37 + phase * 1.3 ) * 0.6 ) * ( wA * 0.12 * gust );

	let rel = p - mat.flagPivot;
	let along = max( -rel.z, 0.0 );
	let fu = aux.w; // 0 at the hoist .. 1 at the fly
	let droop = ( 1.0 - mat.flagWind ) * 1.15 * ( fu * 0.5 + 0.5 );
	let lat = vec3f( mat.flagDir.z, 0.0, -mat.flagDir.x );
	let flutter = sin( fu * 9.0 - t * ( mat.flagWind * 9.0 + 4.0 ) + rel.y * 4.0 ) * fu * ( mat.flagWind * 0.05 + 0.015 );
	let flagPos = vec3f( mat.flagPivot.x, 0.0, mat.flagPivot.z )
		+ mat.flagDir * ( along * cos( droop ) )
		+ vec3f( 0.0, rel.y - along * sin( droop ), 0.0 )
		+ lat * flutter;

	v.position = mix( p + sway * boatIsPattern( aux.z, 3.0 ), flagPos, boatIsPattern( aux.z, 2.0 ) );
`,t}createGlass(){let e=ee({color:11124420,roughness:.05,metalness:0,ior:1.5,transparent:!0,opacity:.25,side:2,depthWrite:!1,velocityWeight:0,...ns()});return e.name=`boatGlass`,e.surface=`
	let u = in.uv;
	let spots = boatLstep( 0.45, 0.85, mx_noise_float3( vec3f( u * 38.0, 3.3 ) ) );
	let haze = sat( mx_noise_float3( vec3f( u * 4.0, 9.1 ) ) * 0.5 + 0.5 );
	let edge = boatInvstep( 0.0, 0.18, u.y );
	let salt = sat( ( spots * 0.6 + haze * 0.25 ) * ( edge * 0.8 + 0.35 ) );
	s.albedo = mat.color; // no vertex colours on the glass (three: vertexColors off)
	s.alpha = 0.16 + salt * 0.22;
	s.roughness = 0.03 + salt * 0.35;
`,e.output=`
	r.velocity = vec4f( 0.0 );
`,e}createGlow(){let t=e({color:0,roughness:.3,metalness:0,...ns(),uniforms:{navOn:[`f32`,1]}});return t.name=`boatGlow`,t.surface=`
	let aux = in.vs.vAux;
	let vColor = in.color.rgb;
	let mode = aux.z;
	let t = frame.time;
	let night = frame.night;
	let u = in.uv;

	// radar: head-up PPI with a 24 rpm sweep
	let q = ( u - 0.5 ) * 2.0;
	let r = length( q );
	let ang = atan2( q.x, q.y );
	let da = fract( ( t * 2.513 - ang ) / TWO_PI );
	let trail = exp( da * -5.0 );
	let beam = boatInvstep( 0.0, 0.01, da );
	let ringD = abs( fract( r * 3.0 + 0.5 ) - 0.5 );
	let ring = boatInvstep( 0.012, 0.03, ringD );
	let landN = mx_fractal_noise_float3( vec3f( q * 2.3 + vec2f( 1.7, 0.4 ), 0.5 ), 3, 2.0, 0.5 );
	let land = boatLstep( 0.18, 0.4, landN + q.x * 0.35 ) * boatLstep( 0.3, 0.45, r );
	let cell = floor( q * 7.0 );
	let blip = step( 0.93, boatHash21( cell ) ) * boatInvstep( 0.1, 0.3, length( fract( q * 7.0 ) - 0.5 ) ) * boatLstep( 0.2, 0.3, r );
	let heading = boatInvstep( 0.004, 0.012, abs( q.x ) ) * step( 0.0, q.y );
	let inside = boatInvstep( 0.96, 0.99, r );
	let echoes = sat( land + blip ) * ( trail * 0.75 + 0.25 );
	let radar = ( ( vec3f( 0.0, 0.012, 0.04 )
		+ vec3f( 0.05, 0.22, 0.28 ) * ( ring * 0.5 + heading * 0.6 )
		+ vec3f( 1.0, 0.72, 0.12 ) * echoes
		+ vec3f( 0.15, 0.9, 0.35 ) * ( beam * 0.8 + trail * 0.08 ) )
		* inside + vec3f( 0.01, 0.015, 0.02 ) ) * 1.3;

	// chart plotter
	let cp = u * vec2f( 1.35, 1.0 );
	let cn = mx_fractal_noise_float3( vec3f( cp * 2.6 + vec2f( 3.1, 1.2 ), 2.2 ), 4, 2.0, 0.5 );
	let shore = cn + ( u.x - 0.62 ) * 1.1;
	let isLand = boatLstep( 0.0, 0.015, shore );
	let shallow = boatLstep( -0.25, 0.0, shore );
	let contour = boatInvstep( 0.02, 0.05, abs( fract( shore * 9.0 ) - 0.5 ) ) * ( 1.0 - isLand );
	let water = mix( vec3f( 0.2, 0.42, 0.78 ), vec3f( 0.62, 0.82, 0.97 ), shallow );
	let track = boatInvstep( 0.003, 0.007, abs( u.x - 0.5 - ( u.y - 0.5 ) * 0.25 ) ) * step( 0.5, u.y );
	let boatIcon = boatInvstep( 0.012, 0.022, length( u - vec2f( 0.5, 0.5 ) ) );
	let chart = ( mix( water, vec3f( 0.88, 0.8, 0.55 ), isLand ) * ( 1.0 - contour * 0.35 )
		+ vec3f( 0.9, 0.1, 0.8 ) * track
		+ vec3f( 1.0, 0.35, 0.05 ) * boatIcon ) * 0.85;

	// gauge dial (backlit ticks + needle)
	let gq = ( u - 0.5 ) * 2.0;
	let gr = length( gq );
	let ga = atan2( gq.x, gq.y );
	let tickF = abs( fract( ga / TWO_PI * 24.0 ) - 0.5 );
	let ticks = boatInvstep( 0.08, 0.15, tickF ) * boatLstep( 0.72, 0.76, gr ) * boatInvstep( 0.86, 0.9, gr ) * boatInvstep( 2.3, 2.4, abs( ga ) );
	let lx = in.vs.vLocal.x; // positionLocal.x
	let needleA = sin( t * 0.7 + lx * 13.0 ) * 0.06 + lx * 3.7 + 0.3;
	let nd = vec2f( sin( needleA ), cos( needleA ) );
	let along = dot( gq, nd );
	let perp = length( gq - nd * along );
	let needle = boatInvstep( 0.025, 0.045, perp ) * step( -0.1, along ) * boatInvstep( 0.68, 0.72, along );
	let backlight = night * 1.4 + 0.25;
	let gauge = ( vec3f( 0.9, 0.95, 1.0 ) * ticks + vec3f( 1.0, 0.45, 0.08 ) * needle ) * backlight + vec3f( 0.004 );

	let nav = vColor * mat.navOn * ( night * 7.0 + 1.5 );
	let flood = vColor * ( night * 9.0 + 0.02 );
	let dome = vColor * ( night * 2.2 + 0.02 );
	let lcd = vColor * ( night * 0.5 + 0.45 );

	s.albedo = vColor * 0.06;
	s.emissive = nav * boatIsPattern( mode, 0.0 )
		+ radar * boatIsPattern( mode, 1.0 )
		+ chart * boatIsPattern( mode, 2.0 )
		+ gauge * boatIsPattern( mode, 3.0 )
		+ flood * boatIsPattern( mode, 4.0 )
		+ dome * boatIsPattern( mode, 5.0 )
		+ lcd * boatIsPattern( mode, 6.0 );
	s.roughness = aux.x;
`,t}createTrap(){let t=e({roughness:.55,metalness:0,side:2,alphaTest:.5,...ns()});return t.name=`boatTrap`,t.surface=`
	let aux = in.vs.vAux;
	let u = in.uv;
	let net = boatIsPattern( aux.z, 1.0 );
	let diag = vec2f( u.x + u.y, u.x - u.y ) * 0.7071;
	let q = mix( u / 0.038, diag / 0.05, net );
	let fr = abs( fract( q ) - 0.5 );
	let fw = fwidth( q );
	let half = mix( ${is(.5-.0045/.038)}, ${is(.5-.002/.05)}, net );
	let lineX = boatLstep( half - fw.x, half, fr.x );
	let lineY = boatLstep( half - fw.y, half, fr.y );
	let b = 0.014;
	let inner = step( b, u.x ) * step( b, u.y ) * step( u.x, aux.x - b ) * step( u.y, aux.y - b );
	let border = ( 1.0 - inner ) * ( 1.0 - net );
	s.alpha = max( max( lineX, lineY ), border );
	s.albedo = in.color.rgb * mix( 1.0, 0.8, border );
`,t}setNavLights(e){this.navOn.value=+!!e}dispose(){for(let e of[`hull`,`gelcoat`,`wood`,`fittings`,`glass`,`glow`,`trap`])this[e].dispose()}},os=(e,t,n)=>new B(e,t,n),ss={position:os(0,-.53,-3.3),radius:.21,blades:4,pitch:.42},cs={pivot:os(0,-.52,-3.58),top:-.33,bottom:-.72,lead:.08,trail:-.27,maxAngle:.61},ls={color:13144154,rough:.3,metal:1};function us(){let{radius:e,blades:t,pitch:n}=ss,r=[],a=C([[0,-.09],[.015,-.085],[.03,-.068],[.043,-.04],[.048,0],[.047,.04],[.042,.06],[0,.06]],18);a.applyMatrix4(new Ie().makeRotationX(Math.PI/2)),r.push(i(a,ls));let o=.042;for(let a=0;a<t;a++){let s=a*Math.PI*2/t,c=[];for(let t=0;t<9;t++){let r=t/8,i=o+(e-o)*r,a=.15*Math.sqrt(Math.max(0,1-r**2.4))*(.62+.38*Math.sin(Math.PI*Math.min(1,r*1.4)))+.002,l=Math.atan2(n,2*Math.PI*i),u=.32*r*r,d=[];for(let e=0;e<9;e++){let t=(-1+2*e/8)*a*.5,n=s-u+t*Math.cos(l)/i;d.push(os(Math.cos(n)*i,Math.sin(n)*i,t*Math.sin(l)))}c.push(d)}let l=[],u=[];for(let e=0;e<9;e++){let t=e/8,n=[],r=[];for(let i=0;i<9;i++){let a=-1+2*i/8,o=c[Math.min(8,e+1)][i].clone().sub(c[Math.max(0,e-1)][i]),s=c[e][Math.min(8,i+1)].clone().sub(c[e][Math.max(0,i-1)]),l=o.cross(s).normalize(),u=.013*(1-.8*t)*Math.sqrt(Math.max(0,1-a*a))*(1-t**8);n.push(c[e][i].clone().addScaledVector(l,u*.5)),r.push(c[e][i].clone().addScaledVector(l,-u*.5))}l.push(n),u.push(r)}let d=_(l),f=_(u,{flip:!0}),p=l[4][4].clone().sub(u[4][4]);Je(d,p),Je(f,p.clone().negate()),d.computeVertexNormals(),f.computeVertexNormals(),r.push(i(d,ls),i(f,ls))}return M(r)}function ds(){let{pivot:e,top:t,bottom:n,lead:r,trail:a}=cs,o=t-e.y,s=n-e.y,c=(e,t)=>{let n=(r-a)*e,i=r*e,o=[];for(let e=0;e<=12;e++){let t=1-Math.cos(Math.PI*e/12)*.5-.5,r=5*.14*(.2969*Math.sqrt(t)-.126*t-.3516*t*t+.2843*t**3-.1036*t**4);o.push([i-t*n,r*n])}let s=[];for(let e=0;e<=12;e++)s.push(os(o[e][1],t,o[e][0]));for(let e=11;e>=1;e--)s.push(os(-o[e][1],t,o[e][0]));return s},l=c(.92,s),u=c(1,o),f=[l.concat([l[0].clone()]),u.concat([u[0].clone()])],p=_(f),m=p.attributes.position,h=p.attributes.normal,g=0,v=os(0,0,0),y=os(0,0,0);for(let e=0;e<m.count;e++)v.fromBufferAttribute(m,e),y.fromBufferAttribute(h,e),g+=y.x*v.x;if(g<0){let e=Array.from(p.index.array);for(let t=0;t<e.length;t+=3){let n=e[t+1];e[t+1]=e[t+2],e[t+2]=n}p.setIndex(e),p.computeVertexNormals()}let b={color:k.antifouling,rough:.75},x=[i(p,b),i(d(l,os(0,-1,0)),b),i(d(u,os(0,1,0)),b)],S=A(.022,.022,.3,10);S.translate(0,o+.15,0),x.push(i(S,ls));let C=A(.012,.012,.05,8);return C.translate(0,s-.015,0),x.push(i(C,ls)),M(x)}var fs=[`hull`,`gelcoat`,`wood`,`fittings`,`trap`,`glow`,`glass`],ps=.75,ms=.6,hs=24,gs=5,_s=new B,vs=new B,ys=new B,bs=new ze;function xs(e){let t=0,n=e.wlStart,r=(e.wlEnd-e.wlStart)/800;for(let i=0;i<800;i++)t+=2/3*e.halfBeamAt(n+(i+.5)*r)**3*r;return t}var Ss=class{constructor(){let e=this.lines=new h,t=this.materials=new as(e),n=new D,r={};Ee(n,e),Ve(n,e,r),u(n,e,r),this.group=new ce,this.group.name=`LobsterBoat`,this.meshes={};for(let e of fs){let r=n.merged(e);if(!r)continue;let i=new v(r,t[e]);i.name=`boat-`+e,i.castShadow=e!==`glass`,i.receiveShadow=!0,e===`glass`&&(i.renderOrder=1),this.group.add(i),this.meshes[e]=i}let i=(e,t,n,r,i=this.group)=>{let a=new v(t,n);return a.name=`boat-`+e,a.castShadow=!0,a.receiveShadow=!0,a.position.copy(r),i.add(a),this.meshes[e]=a,a};this.wheelPivot=new oe,this.wheelPivot.name=`boat-wheel-pivot`,this.wheelPivot.position.copy(r.wheelCenter),this.wheelPivot.quaternion.setFromUnitVectors(new B(0,0,1),r.wheelAxis),this.group.add(this.wheelPivot),this.wheelMesh=i(`wheel`,te(),t.wood,new B,this.wheelPivot),this.throttleMesh=i(`throttle`,Ge(),t.fittings,r.throttlePivot),this.radarMesh=i(`radar`,Ke(),t.fittings,r.radarPivot),this.propMesh=i(`propeller`,us(),t.fittings,ss.position),this.rudderMesh=i(`rudder`,ds(),t.fittings,cs.pivot),t.flagPivot.value.copy(r.flagPivot);let a=T(e),o=e.canoeVolume+a,s=0;for(let t=0;t<=200;t++)s=Math.max(s,e.sheerX(t/200));let l=1/0;for(let t=0;t<=200;t++)l=Math.min(l,e.sheerY(t/200));this.dimensions={length:e.length,beam:s*2,draft:-c.bottom,freeboard:l,freeboardBow:e.sheerY(1),deckHeight:e.deckY,hullDepth:e.draftAt(e.centerOfFlotationZ),waterlineLength:e.wlEnd-e.wlStart,waterlineBeam:2*this._maxHalfBeam(),houseRoofHeight:he(0)},this.hydro={waterplaneArea:e.waterplaneArea,canoeVolume:e.canoeVolume,keelVolume:a,displacedVolume:o,suggestedMass:Math.round(F*e.canoeVolume),massWithKeel:Math.round(F*o),centerOfBuoyancy:e.centerOfBuoyancy.clone(),centerOfFlotationZ:e.centerOfFlotationZ,waterlineStart:e.wlStart,waterlineEnd:e.wlEnd,seawaterDensity:F};let d=this.hydro.suggestedMass,f=.36*this.dimensions.beam,p=.26*e.length,m=.27*e.length;this.hydro.centerOfMass=new B(0,.3,e.centerOfBuoyancy.z),this.hydro.inertia=new B(d*p*p,d*m*m,d*f*f),this.hydro.metacentricRadius=xs(e)/e.canoeVolume,this.helmEye=new B(de.helmX,1.85,.3),this.boardPoint=new B(0,e.deckY,-1.75),this.exitPoints=[];for(let t of[-3,-2,-1.2]){let n=e.tAtSheerZ(t);for(let r of[1,-1])this.exitPoints.push(new B(r*(e.sheerX(n)-.035),e.sheerY(n)+.05,t))}this.propeller=ss.position.clone(),this.rudder=cs.pivot.clone(),this.bowSprayPoints=[];for(let t of[2,2.6,3.2,3.8]){let n=e.halfBeamAt(t);for(let e of[1,-1])this.bowSprayPoints.push(new B(e*(n+.01),.05,t))}this.hullSamples=e.buildHullSamples(8),this.colliders=this._buildColliders(),this._steer=0,this._throttle=0,this._rpm=0,this._propAngle=0,this._radarAngle=0,this._time=0,this._lastPos=new B,this._hasLastPos=!1,this._vel=new B,this._flagDir=new B(0,0,-1),this._flagWind=.5,this.setSteering(0),this.setThrottle(0)}createHullVolumeGeometry(){return n(this.lines)}_maxHalfBeam(){let e=0;for(let t=this.lines.wlStart;t<=this.lines.wlEnd;t+=.02)e=Math.max(e,this.lines.halfBeamAt(t));return e}halfBeamAt(e){return this.lines.halfBeamAt(e)}draftAt(e){return this.lines.draftAt(e)}setSteering(e){let t=ve.clamp(e,-1,1);this._steer=t,this.wheelMesh.rotation.z=-t*ps*Math.PI*2,this.rudderMesh.rotation.y=-t*cs.maxAngle}setThrottle(e){this._throttle=ve.clamp(e,-1,1),this.throttleMesh.rotation.x=this._throttle*ms}setPropellerRPM(e){this._rpm=e}setNavLights(e){this.materials.setNavLights(e)}update(e){if(!(e>0))return;this._time+=e;let t=this._rpm/60,n=gs*Math.tanh(t/gs);this._propAngle=(this._propAngle+n*Math.PI*2*e)%(Math.PI*2),this.propMesh.rotation.z=this._propAngle,this._radarAngle=(this._radarAngle+hs/60*Math.PI*2*e)%(Math.PI*2),this.radarMesh.rotation.y=this._radarAngle,this.group.updateWorldMatrix(!0,!1),this.group.matrixWorld.decompose(vs,bs,ys),this._hasLastPos&&(_s.subVectors(vs,this._lastPos).divideScalar(e),_s.lengthSq()<900&&this._vel.lerp(_s,1-Math.exp(-e*4))),this._lastPos.copy(vs),this._hasLastPos=!0;let r=be.windDir.value,i=be.windSpeed.value;_s.set(r.x*i,0,r.y*i).sub(this._vel).applyQuaternion(bs.invert()),_s.y=0;let a=_s.length();a>.001&&(_s.divideScalar(a),this._flagDir.lerp(_s,1-Math.exp(-e*3)),this._flagDir.lengthSq()<1e-4&&this._flagDir.copy(_s),this._flagDir.normalize()),this._flagWind+=(ve.clamp(a/9,0,1)-this._flagWind)*(1-Math.exp(-e*2)),this.materials.flagDir.value.copy(this._flagDir),this.materials.flagWind.value=this._flagWind}dispose(){for(let e of Object.values(this.meshes))e.geometry.dispose();this.materials.dispose()}get triangleCount(){let e=0;for(let t of Object.values(this.meshes))e+=ne(t.geometry);return e}_buildColliders(){let e=this.lines,t=[],n=(e,n,r,i=!1,a=!0)=>{let o=new B().addVectors(n,r).multiplyScalar(.5),s=new B().subVectors(r,n).multiplyScalar(.5);t.push({tag:e,center:o,half:s,walkable:i,solid:a})},r=(e,t,n)=>new B(e,t,n),i=t=>e.halfBreadth(e.tAtSheerZ(t),e.deckY)-e.shell;n(`deck`,r(-i(-1.5),e.deckY-.1,e.zAft+e.shell),r(i(-1.5),e.deckY,de.dash.zFace),!0,!1);for(let[t,a]of[[e.zAft,-2.3],[-2.3,-.7],[-.7,e.houseFront]]){let o=e.tAtSheerZ(t),s=e.tAtSheerZ(a),c=Math.max(e.sheerY(o),e.sheerY(s))+.045,l=Math.max(e.sheerX(o),e.sheerX(s)),u=Math.min(i(t),i(a));for(let i of[1,-1])n(`bulwark`,r(Math.min(i*u,i*l),e.deckY,t),r(Math.max(i*u,i*l),c,a))}n(`transom`,r(-e.sheerX(0),e.deckY,e.zAft),r(e.sheerX(0),e.sheerY(0)+.045,e.zAft+e.shell));for(let t of[1,-1]){let i=we(e,e.houseBack)-de.wallT,a=we(e,e.houseBack);n(`houseWall`,r(Math.min(t*i,t*a),e.sheerY(e.tAtSheerZ(e.houseBack)),e.houseBack),r(Math.max(t*i,t*a),de.roofUnderY,e.houseFront))}let a=de.dash;n(`console`,r(-a.halfW,e.deckY,a.zFace),r(a.halfW,a.yTop,e.houseFront)),n(`helmSeat`,r(de.helmX-.23,e.deckY,de.seatZ-.24),r(de.helmX+.23,1.05,de.seatZ+.21)),n(`bench`,r(.65,e.deckY,.075),r(1.07,e.deckY+.47,.825),!0),n(`roof`,r(-1.25,de.roofUnderY,de.roofZ0),r(1.25,he(0),de.roofZ1),!0);for(let[t,i,a]of P){let o=e.deckY+.03+i*(Ue.H+.035);n(`trap`,r(t-Ue.W/2,o,a-Ue.L/2),r(t+Ue.W/2,o+Ue.H,a+Ue.L/2),!0)}n(`hauler`,r(o.x-.2,e.deckY,o.z-.08),r(o.x+.2,o.y+.2,o.z+.25)),n(`baitBarrel`,r(.6,e.deckY,-1.06),r(1.12,e.deckY+.8,-.54));for(let[t,i]of[[e.houseFront,2.4],[2.4,3.3],[3.3,4.15]]){let a=e.tAtSheerZ(t),o=e.tAtSheerZ(i),s=e.sheerX(a)-e.shell;n(`foredeck`,r(-s,e.deckY,t),r(s,(e.sheerY(a)+e.sheerY(o))/2+.06,i),!0)}return t}};function Cs(e,t,n,r){return nt(e*73+n*19349663,t*31+n*83492791,r)}function ws(e,t,n,r){let i=Math.floor(e),a=Math.floor(t),o=Math.floor(n),s=e-i,c=t-a,l=n-o,u=s*s*(3-2*s),d=c*c*(3-2*c),f=l*l*(3-2*l),p=(e,t,n)=>Cs(i+e,a+t,o+n,r),m=p(0,0,0)+(p(1,0,0)-p(0,0,0))*u,h=p(0,1,0)+(p(1,1,0)-p(0,1,0))*u,g=p(0,0,1)+(p(1,0,1)-p(0,0,1))*u,_=p(0,1,1)+(p(1,1,1)-p(0,1,1))*u,v=m+(h-m)*d;return(v+(g+(_-g)*d-v)*f)*2-1}function Ts(e,t,n,r,i){let a=1,o=1,s=0,c=0;for(let l=0;l<r;l++)s+=ws(e*o,t*o,n*o,i+l*7)*a,c+=a,a*=.5,o*=2.03;return s/c}function Es(e){let t=(1+Math.sqrt(5))/2,n=[-1,t,0,1,t,0,-1,-t,0,1,-t,0,0,-1,t,0,1,t,0,-1,-t,0,1,-t,t,0,-1,t,0,1,-t,0,-1,-t,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],i=e=>{let t=Math.hypot(n[e*3],n[e*3+1],n[e*3+2]);n[e*3]/=t,n[e*3+1]/=t,n[e*3+2]/=t};for(let e=0;e<n.length/3;e++)i(e);for(let t=0;t<e;t++){let e=new Map,t=(t,r)=>{let a=t<r?t*1e5+r:r*1e5+t,o=e.get(a);return o===void 0?(o=n.length/3,n.push((n[t*3]+n[r*3])/2,(n[t*3+1]+n[r*3+1])/2,(n[t*3+2]+n[r*3+2])/2),i(o),e.set(a,o),o):o},a=[];for(let e=0;e<r.length;e+=3){let n=r[e],i=r[e+1],o=r[e+2],s=t(n,i),c=t(i,o),l=t(o,n);a.push(n,s,l,i,c,s,o,l,c,s,c,l)}r=a}return{verts:new Float32Array(n),faces:r}}var Ds=[{name:`boulder`,scale:[1,.8,.9],planes:10,cut:[.62,.88],soft:.08,rough:.06},{name:`block`,scale:[1.1,.9,.95],planes:13,cut:[.58,.8],soft:.04,rough:.045},{name:`slab`,scale:[1.35,.55,1],planes:11,cut:[.6,.86],soft:.05,rough:.045},{name:`spire`,scale:[.75,1.45,.8],planes:12,cut:[.58,.84],soft:.05,rough:.05}];function Os(e,t){let n=[];for(let r=0;r<e.planes;r++){let i=nt(t,r,1)*Math.PI*2,a=(nt(t,r,2)*2-1)*.85,o=Math.sqrt(1-a*a),s=e.cut[0]+(e.cut[1]-e.cut[0])*nt(t,r,3);n.push([Math.cos(i)*o,a,Math.sin(i)*o,s])}n.push([0,-1,0,.62+.15*nt(t,99,4)]);let[r,i,a]=e.scale;return(o,s,c)=>{let l=1.6;for(let[e,t,r,i]of n){let n=o*e+s*t+c*r;n>.001&&(l=Math.min(l,i/n))}let u=e.soft,d=Math.max(u-Math.abs(1-l),0)/u,f=Math.min(1,l)-d*d*u*.25;return f+=Ts(o*2.1+t,s*2.1,c*2.1,4,t)*e.rough,f-=Math.abs(ws(o*5.3,s*5.3+t,c*5.3,t+3))*e.rough*.35,[o*f*r,s*f*i,c*f*a]}}function ks(e,t,n){let r=Ds[e],i=Os(r,t),{verts:a,faces:o}=Es(n),s=a.length/3,c=new Float32Array(s*3),l=new Float32Array(s);for(let e=0;e<s;e++){let t=i(a[e*3],a[e*3+1],a[e*3+2]);c[e*3]=t[0],c[e*3+1]=t[1],c[e*3+2]=t[2],l[e]=Math.hypot(t[0],t[1],t[2])}let u=new Float32Array(s),d=new Uint16Array(s);for(let e=0;e<o.length;e+=3)for(let t=0;t<3;t++){let n=o[e+t],r=o[e+(t+1)%3];u[n]+=l[r],d[n]++,u[r]+=l[n],d[r]++}let f=new Float32Array(s);for(let e=0;e<s;e++){let t=u[e]/d[e]-l[e];f[e]=Math.max(.35,Math.min(1,1-t*9))}let p=new w;return p.setAttribute(`position`,new Ye(c,3)),p.setAttribute(`ao`,new Ye(f,1)),p.setIndex(o),p.computeVertexNormals(),p.computeBoundingSphere(),p}var As=3,js=2,Ms=60,Ns=700,Ps=.12,Fs=class{constructor({scene:e,terrain:t,village:n=null,colliders:r=null,seed:i=4242,castShadow:a=!0,sunShadow:o=!0}){this.scene=e,this.terrainData=t.data||t,this.terrainGPU=t.gpu||null,this.village=n,this.group=new ce,this.group.name=`Rocks`;let s=performance.now();this.instances=this._place(et(i));let c=performance.now();if(r)for(let e of this.instances){let t=e.y+e.size*e.sy*.8;e.size<.9||t<-.3||r.addCylinder(e.x,e.z,e.size*.75,e.y-e.size*.5,t,{tag:`rock`})}this.material=this._createMaterial(o),this.meshes=[],this.buckets=[];for(let e=0;e<Ds.length;e++){let t=this.instances.filter(t=>t.style===e),n=ks(e,17+e*101,As),r=ks(e,17+e*101,js),i=(e,n)=>{let r=e.clone(),i=new re(new Float32Array(Math.max(1,t.length)*2),2);i.setUsage(Pe),r.setAttribute(`iLod`,i);let o=new f(r,this.material,Math.max(1,t.length));return o.name=n,o.count=0,o.castShadow=a&&n.endsWith(`near`),o.receiveShadow=!0,o.frustumCulled=!1,o.staticVelocity=!0,o.instanceMatrix.setUsage(Pe),this.group.add(o),this.meshes.push(o),o};this.buckets.push({members:t,near:i(n,`rocks-${Ds[e].name}-near`),far:i(r,`rocks-${Ds[e].name}-far`),nearTris:n.index.count/3,farTris:r.index.count/3})}this.timings={place:c-s,build:performance.now()-c},this._lastCam=new B(1e9,0,0),this._frustum=new _e,this._m4=new Ie,this._sphere=new Re,this._lastQuat=new ze,e.add(this.group)}_place(e){let t=this.terrainData,n=[],r=new Ze(913),i=2.5,a=new Map,o=(e,t)=>e*73856093^t*19349663,s=(e,t,n)=>{let r=Math.floor((e-n-6)/i),s=Math.floor((e+n+6)/i),c=Math.floor((t-n-6)/i),l=Math.floor((t+n+6)/i);for(let i=c;i<=l;i++)for(let c=r;c<=s;c++){let r=a.get(o(c,i));if(r){for(let i of r)if(Math.hypot(i.x-e,i.z-t)<(i.r+n)*.9)return!1}}return!0},c=(e,t,n)=>{let r=o(Math.floor(e/i),Math.floor(t/i)),s=a.get(r);s||a.set(r,s=[]),s.push({x:e,z:t,r:n})},l=(e,n)=>{let r=(e-t.origin)/t.texel-.5,i=(n-t.origin)/t.texel-.5,a=Math.max(0,Math.min(t.res-2,Math.floor(r))),o=Math.max(0,Math.min(t.res-2,Math.floor(i)));return t.rock[o*t.res+a]},u=new B,d=(e,n)=>{let r=1.5,i=t.heightAt(e+r,n)-t.heightAt(e-r,n),a=t.heightAt(e,n+r)-t.heightAt(e,n-r);return Math.hypot(i,a)/(2*r)},f=this.village&&this.village.getFootprints?this.village.getFootprints():[],p=z.pier,m=z.spawn.position,h=z.reef,g=[[55,-65],[54.6,-72],[52.4,-82],[48.4,-92],[44.8,-100.5],[42.6,-107.2]],_=(e,t,n)=>{let r=1/0;for(let i=0;i<e.length-1;i++){let a=e[i],o=e[i+1],s=o[0]-a[0],c=o[1]-a[1],l=Math.max(0,Math.min(1,((t-a[0])*s+(n-a[1])*c)/(s*s+c*c)));r=Math.min(r,Math.hypot(t-a[0]-s*l,n-a[1]-c*l))}return r},v=(e,n,r,i)=>{for(let t of f)if(Math.hypot(e-t.x,n-t.z)<t.r+r+2)return!0;return!!(_(g,e,n)<r+4||Math.abs(e-p.x)<r+9&&n>p.zStart-8&&n<p.zEnd+12||Math.hypot(e-m.x,n-m.z)<r+10||Math.hypot(e-h.center.x,n-h.center.z)<h.radius+r+12||t.pathDistance&&t.pathDistance(e,n)<r+1.5||e>-125&&e<155&&n>-125&&i>-1.2&&n<40)},y=(r,i,a,o,{sink:l=.3,tilt:d=.25,align:f=.5,tumble:p=0}={})=>{let m=t.heightAt(r,i);if(v(r,i,a,m)||!s(r,i,a))return!1;t.normalAt(r,i,u);let h=Ds[o].scale,g=a*(.8+.4*e()),_=a*(.75+.5*e()),y=a*(.8+.4*e()),b=m;for(let e=0;e<6;e++)b=Math.min(b,t.heightAt(r+Math.cos(e)*a*.7,i+Math.sin(e)*a*.7));let x=b-_*h[1]*l,S=new ze().setFromAxisAngle(new B(0,1,0),e()*Math.PI*2),C=new ze().setFromUnitVectors(new B(0,1,0),new B(0,1,0).lerp(u,f).normalize()),w=e()<p?2.2:d,T=new ze().setFromEuler(new Ae((e()-.5)*w,0,(e()-.5)*w));S.premultiply(T).premultiply(C);let E=new Ie().compose(new B(r,x,i),S,new B(g,_,y));return n.push({x:r,y:x,z:i,size:a,sy:_/a,style:o,matrix:E,radius:Math.max(g,_,y)*1.5}),c(r,i,a),!0},b=t=>{let n=0;for(let e of t)n+=e;let r=e()*n;for(let e=0;e<t.length;e++)if(r-=t[e],r<=0)return e;return t.length-1};for(let n of t.rockSites||[]){if(n.kind!==`stack`)continue;let t=Math.round(6+n.r*1.2);for(let r=0;r<t*3&&r<80;r++){let t=e()*Math.PI*2,r=n.r*(.9+e()*1.4);y(n.x+Math.cos(t)*r,n.z+Math.sin(t)*r,.8+e()*e()*3.5,b([3,3,1,1]),{sink:.25,tilt:.6,tumble:.4})}}let x=2.2;for(let n=-880;n<330;n+=x)for(let i=-640;i<640;i+=x){let a=i+(e()-.5)*x,o=n+(e()-.5)*x,s=t.heightAt(a,o);if(s<-7||s>250)continue;let c=l(a,o),u=e();if(s<3.5){if(c<.45)continue;let t=V(-.05,.45,r.noise(a/23,o/23)),n=Math.abs(a-10)<210&&o>-130&&o<80?.35:1;if(u>.09*t*n*V(.45,.8,c)*(s>-2.5?1:.35))continue;y(a,o,.6+e()*e()*3.4,b([4,3,2,1]),{sink:s<0?.2:.22,tilt:.7,align:.3,tumble:.45});continue}let f=d(a,o);if(c>.35&&f<.75){if(u>.03*V(.35,.7,c)*(1-V(.5,.75,f)))continue;let t=e()<.25;y(a,o,t?1.6+e()*3.2:.4+e()*e()*1.6,b(t?[1,3,2,1]:[4,2,1,.5]),{sink:t?.45:.3,tilt:.5,align:t?.8:.4})}else if(c<.35&&f>.25&&f<.9&&s>6){if(u>.0016)continue;y(a,o,1.5+e()*3.5,b([1,2,3,.5]),{sink:.55,tilt:.3,align:.9})}}for(let n of[-1,1]){let r=[];for(let i=0;i<400&&r.length<3;i++){let i=n<0?-195+e()*60:145+e()*60,a=-70+e()*90,o=t.heightAt(i,a);o<-1.5||o>2.5||l(i,a)<.25||r.some(e=>Math.hypot(e[0]-i,e[1]-a)<14)||r.push([i,a])}for(let[n,i]of r){y(n,i,1.8+e()*1.4,b([3,2,1,0]),{sink:.3,tilt:.4,align:.4,tumble:.3});let r=3+Math.floor(e()*5);for(let a=0;a<r*3;a++){let r=e()*Math.PI*2,a=2.5+e()*5,o=n+Math.cos(r)*a,s=i+Math.sin(r)*a,c=t.heightAt(o,s);c<-2||c>3||y(o,s,.4+e()*e()*1.4,b([4,2,1,0]),{sink:.2,tilt:.6,align:.4,tumble:.5})}}}if(t.rubble){let n=t.res;for(let r=-120;r<360;r+=3)for(let i=-420;i<420;i+=3){let a=i+(e()-.5)*3,o=r+(e()-.5)*3,s=Math.floor(a-t.origin),c=Math.floor(o-t.origin);if(s<0||c<0||s>=n||c>=n||t.rubble[c*n+s]<170||e()>.12)continue;let l=t.heightAt(a,o);l>-2||l<-10||y(a,o,.45+e()*e()*1.1,b([3,3,1,0]),{sink:.4,tilt:.5,align:.6,tumble:.5})}}return n}_createMaterial(t){let n=this.terrainGPU,r=e({name:`Rocks`,roughness:.8,metalness:0});if(!n)return r;r.modules=[n.module,Yt(),Ne,...t?[n.sunModulationModule]:[]],t&&(r.defines.MATERIAL_SUN_MODULATION=1),r.attributes={iLod:`vec2f`,ao:`f32`},r.varyings={vLod:`vec2f`,vCav:`f32`},r.vertex=`o.vLod = v.iLod; o.vCav = v.ao;`;let i=`if ( ! lodFadeVisible( in.pixel, in.vs.vLod.x, in.vs.vLod.y > 0.5 ) ) { discard; }`;return r.shadow=`${i}\n\treturn true;`,r.surface=`
	let p = in.P;
	let N = in.N;
	let g = terrainImplicitGrad( p );
	let mcr = textureSample( terrainDetailTex, smpAniso4Repeat, ${Bt(`p.xz`,.9)} / 61.0 ).w * 0.6
		+ textureSample( terrainDetailTex, smpAniso4Repeat, ${Bt(`p.xz`,2.3)} / 17.0 ).w * 0.4;
	let R = terrainRockSurface( p, N, p.y, mcr, 0.5, 1.0, g );
	// contact with the ground: sand / soil drifted against the base, darker crevice
	let ground = terrainHeightAt( p.xz );
	let above = p.y - ground;
	let sp = terrainSplat( p.xz );
	let contact = ( 1.0 - smoothstep( 0.0, 0.22, above + ( R.height - 0.5 ) * 0.15 ) ) * smoothstep( -0.2, 0.3, ground );
	let drift = mix( ${H(.33,.27,.18)}, ${H(.8,.72,.56)}, sp.x );
	let nb = terrainPerturbNormal( p, N, R.hd, 1.0 );
	${i}
	s.albedo = mix( R.albedo, drift, contact * 0.8 );
	s.roughness = mix( R.rough, 0.9, contact );
	s.normal = nb;
	s.ao = sat( in.vs.vCav * ( 1.0 - contact * 0.35 ) * ( smoothstep( 0.0, 0.35, R.height ) * 0.35 + 0.65 ) );
`,r}update(e){let t=e.getWorldPosition(this._tmpV||=new B);if(!(t.distanceToSquared(this._lastCam)>1||!e.quaternion.equals(this._lastQuat)))return;this._lastCam.copy(t),this._lastQuat.copy(e.quaternion),e.updateMatrixWorld(),this._m4.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(this._m4,e.coordinateSystem,e.reversedDepth);let n=this._sphere;for(let e of this.buckets){let r=0,i=0,a=e.near.geometry.attributes.iLod,o=e.far.geometry.attributes.iLod;for(let s of e.members){if(n.center.set(s.x,s.y,s.z),n.radius=s.radius,!this._frustum.intersectsSphere(n)&&(n.radius=s.radius+12,!this._frustum.intersectsSphere(n)))continue;let c=Math.hypot(s.x-t.x,s.y-t.y,s.z-t.z),l=Ms+s.size*6,u=Ns+s.size*60,d=x(c,l*(1-Ps/2),l*1.06),f=x(c,u*.88,u);f>=1||(d<1&&(a.array[r*2]=d,a.array[r*2+1]=1,e.near.setMatrixAt(r++,s.matrix)),d>0&&(o.array[i*2]=d*(1-f),o.array[i*2+1]=0,e.far.setMatrixAt(i++,s.matrix)))}e.near.count=r,e.far.count=i;for(let[e,t]of[[a,r],[o,i]])e.clearUpdateRanges(),e.addUpdateRange(0,Math.max(1,t)*2),e.needsUpdate=!0;e.near.instanceMatrix.clearUpdateRanges(),e.near.instanceMatrix.addUpdateRange(0,r*16),e.near.instanceMatrix.needsUpdate=!0,e.far.instanceMatrix.clearUpdateRanges(),e.far.instanceMatrix.addUpdateRange(0,i*16),e.far.instanceMatrix.needsUpdate=!0}}stats(){let e=0,t=0;for(let n of this.buckets)e+=n.near.count*n.nearTris+n.far.count*n.farTris,t+=n.near.count+n.far.count;return{rocks:this.instances.length,visible:t,triangles:e,drawCalls:this.meshes.length,timings:this.timings}}dispose(){for(let e of this.meshes)e.geometry.dispose();this.material.dispose(),this.scene.remove(this.group)}},Is={STONE:0,COCONUT:1,WEED:2,SHELL:3,CORAL:4,FROND:5,DRIFT:6},Ls=(e,t,n=0,r=.1)=>[e,t,n,r],Rs=Math.PI*2;new B,new B;var zs=new Ie;function Bs(e){let t=Math.sin(e*127.1+311.7)*43758.5453;return t-Math.floor(t)}function Vs(e,t,n,r){let i=e*374761393+t*668265263+n*1440662683+r*2147483647|0;return i=Math.imul(i^i>>>13,1274126177),i^=i>>>16,(i>>>0)/4294967296}function Hs(e,t,n,r=0){let i=Math.floor(e),a=Math.floor(t),o=Math.floor(n),s=e-i,c=t-a,l=n-o,u=s*s*(3-2*s),d=c*c*(3-2*c),f=l*l*(3-2*l),p=(e,t,n)=>e+(t-e)*n,m=(e,t,n)=>Vs(i+e,a+t,o+n,r);return p(p(p(m(0,0,0),m(1,0,0),u),p(m(0,1,0),m(1,1,0),u),d),p(p(m(0,0,1),m(1,0,1),u),p(m(0,1,1),m(1,1,1),u),d),f)*2-1}function Us(e,t,n,r=null){let i=e.length,a=e[0].length,o=[];for(let e=0;e<i;e++){o.push([]);for(let t=0;t<a;t++)o[e].push([0,0,0])}let s=t?a:a-1,c=(e,t)=>{e[0]+=t[0],e[1]+=t[1],e[2]+=t[2]},l=(e,t,n)=>{let r=t[0]-e[0],i=t[1]-e[1],a=t[2]-e[2],o=n[0]-e[0],s=n[1]-e[1],c=n[2]-e[2];return[i*c-a*s,a*o-r*c,r*s-i*o]};for(let t=0;t<i-1;t++)for(let n=0;n<s;n++){let r=(n+1)%a,i=e[t][n],s=e[t][r],u=e[t+1][n],d=e[t+1][r],f=l(i,u,s),p=l(s,u,d);c(o[t][n],f),c(o[t+1][n],f),c(o[t][r],f),c(o[t][r],p),c(o[t+1][n],p),c(o[t+1][r],p)}let u=0;for(let n=0;n<i;n++){let i=0,s=0,c=0;for(let t=0;t<a;t++)i+=e[n][t][0],s+=e[n][t][1],c+=e[n][t][2];i/=a,s/=a,c/=a;for(let l=0;l<a;l++){let a=e[n][l],d=o[n][l],f=r?r(n,l,a):t?[a[0]-i,a[1]-s,a[2]-c]:[0,1,0];u+=d[0]*f[0]+d[1]*f[1]+d[2]*f[2]}}let d=u<0?-1:1,f=[],p=[],m=[],h=[],g=t?a+1:a;for(let t=0;t<i;t++)for(let r=0;r<g;r++){let i=r%a,s=e[t][i],c=o[t][i],l=(Math.hypot(c[0],c[1],c[2])||1)*d;f.push(s[0],s[1],s[2]),p.push(c[0]/l,c[1]/l,c[2]/l);let u=n(r,t);m.push(u[0],u[1])}for(let e=0;e<i-1;e++)for(let t=0;t<g-1;t++){let n=e*g+t,r=n+1,i=n+g,a=i+1;h.push(n,i,r,r,i,a)}return zn(new On(f,p,m,h))}function Ws(e,t,n=6,r=null,i=1){let a=e.length,o=[],s=[],c=[];for(let t=0;t<a;t++){let n=e[Math.max(0,t-1)],r=e[Math.min(a-1,t+1)];o.push(new B(r[0]-n[0],r[1]-n[1],r[2]-n[2]).normalize())}let l=Math.abs(o[0].y)<.9?new B(0,1,0):new B(1,0,0);l.sub(o[0].clone().multiplyScalar(l.dot(o[0]))).normalize(),s.push(l),c.push(o[0].clone().cross(l));for(let e=1;e<a;e++){let t=s[e-1],n=t.clone().sub(o[e].clone().multiplyScalar(t.dot(o[e])));n.lengthSq()<1e-8&&n.copy(t),n.normalize(),s.push(n),c.push(o[e].clone().cross(n))}let u=[0];for(let t=1;t<a;t++)u.push(u[t-1]+Math.hypot(e[t][0]-e[t-1][0],e[t][1]-e[t-1][1],e[t][2]-e[t-1][2]));let d=[];for(let i=0;i<a;i++){let a=[];for(let o=0;o<n;o++){let l=o/n*Rs,u=Math.cos(l),d=Math.sin(l),f=t[i]*(r?r(i,l):1);a.push([e[i][0]+(s[i].x*u+c[i].x*d)*f,e[i][1]+(s[i].y*u+c[i].y*d)*f,e[i][2]+(s[i].z*u+c[i].z*d)*f])}d.push(a)}let f=t.reduce((e,t)=>e+t,0)/a;return{part:Us(d,!0,(e,t)=>[u[t]*i,e/n*Rs*f]),rings:d,T:o,len:u}}function Gs(e){let t=(1+Math.sqrt(5))/2,n=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(e=>{let t=Math.hypot(e[0],e[1],e[2]);return[e[0]/t,e[1]/t,e[2]/t]}),r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];for(let t=0;t<e;t++){let e=new Map,t=(t,r)=>{let i=t<r?t*1e5+r:r*1e5+t,a=e.get(i);if(a===void 0){let o=[n[t][0]+n[r][0],n[t][1]+n[r][1],n[t][2]+n[r][2]],s=Math.hypot(o[0],o[1],o[2]);n.push([o[0]/s,o[1]/s,o[2]/s]),a=n.length-1,e.set(i,a)}return a},i=[];for(let e=0;e<r.length;e+=3){let n=r[e],a=r[e+1],o=r[e+2],s=t(n,a),c=t(a,o),l=t(o,n);i.push(n,s,l,a,c,s,o,l,c,s,c,l)}r=i}return{V:n,F:r}}var Ks=[Gs(0),Gs(1),Gs(2)];function qs(e,t){let n=new Float32Array(e.length);for(let r=0;r<t.length;r+=3){let i=t[r]*3,a=t[r+1]*3,o=t[r+2]*3,s=e[a]-e[i],c=e[a+1]-e[i+1],l=e[a+2]-e[i+2],u=e[o]-e[i],d=e[o+1]-e[i+1],f=e[o+2]-e[i+2],p=c*f-l*d,m=l*u-s*f,h=s*d-c*u;for(let e of[i,a,o])n[e]+=p,n[e+1]+=m,n[e+2]+=h}for(let e=0;e<n.length;e+=3){let t=Math.hypot(n[e],n[e+1],n[e+2])||1;n[e]/=t,n[e+1]/=t,n[e+2]/=t}return n}var Js=new Map;function Ys(e,t=1,n=0){let r=e+`|`+t+`|`+n,i=Js.get(r);if(i)return i;let{V:a,F:o}=Ks[t],s=e*17+3,c=[];for(let e=0;e<Math.round(n*6);e++){let t=Bs(s+e*3.1)*2-1,n=Bs(s+e*5.7)*Rs,r=Math.sqrt(1-t*t);c.push([r*Math.cos(n),t*.7,r*Math.sin(n),.68+Bs(s+e*9.3)*.22])}let l=[];for(let e of a){let t=1+.13*Hs(e[0]*1.3+s,e[1]*1.3,e[2]*1.3,s)+.05*Hs(e[0]*3.1,e[1]*3.1+s,e[2]*3.1,s+1);for(let n of c){let r=e[0]*n[0]+e[1]*n[1]+e[2]*n[2];if(r>.05){let e=n[3]/r,i=.08,a=Math.max(0,Math.min(1,.5+.5*(e-t)/i));t=e+(t-e)*a-i*a*(1-a)}}l.push(e[0]*t,e[1]*t,e[2]*t)}let u=o.slice(),d=qs(l,u),f=[];for(let e=0;e<l.length;e+=3)f.push(l[e]*.5+l[e+1]*.2,l[e+2]*.5);return i=zn(new On(l,Array.from(d),f,u)),Js.set(r,i),i}function Xs(e,t,n,r,i,a,o,s,c={}){let l=(c.y??Zs(t,n,r,Math.max(i,o)*.7))+a*(1-(c.sink??.35)*2),u=Ys(Math.floor(s()*12),c.detail??1,c.angular??0);return e.part(`nature`,u,n,l,r,{ry:s()*Rs,rx:(s()-.5)*(c.tilt??.3),rz:(s()-.5)*(c.tilt??.3),sx:i,sy:a,sz:o,tint:c.tint||[1,1,1],data:Ls(s(),Is.STONE,c.palette??s(),Math.max(i,a,o)*2)}),l+a}function Zs(e,t,n,r){let i=e(t,n);for(let a=0;a<5;a++)i=Math.min(i,e(t+Math.cos(a*1.2566)*r,n+Math.sin(a*1.2566)*r));return i}function Qs(e,t,n,r,i,a,o,s,c={}){let l=s(),u=Math.max(3,Math.min(10,Math.round(a/.18))),d=Math.cos(i),f=-Math.sin(i),p=(s()-.5)*.6,m=[],h=[],g=n-d*a/2,_=r-f*a/2,v=i-p*.5;for(let e=0;e<=u;e++){let n=o*(1-e/u*.7);m.push([g,t(g,_)+n*.7,_]),h.push(n),v+=p/u+(s()-.5)*.25,g+=Math.cos(v)*a/u,_-=Math.sin(v)*a/u}let y=Ls(l,Is.DRIFT,.1,o*2),b=c.tone||[1,1,1],x=Ws(m,h,o>.03?6:5);e.add(`nature`,x.part,zs,b,y);let S=c.twigs??Math.floor(s()*3);for(let n=0;n<S;n++){let n=1+Math.floor(s()*(u-1)),r=v+(s()<.5?1:-1)*(.4+s()*.7),i=a*(.15+s()*.3),o=m[n],c=o[0]+Math.cos(r)*i,l=o[2]-Math.sin(r)*i,d=(o[0]+c)/2,f=(o[2]+l)/2,p=h[n]*.5,g=Ws([o,[d,t(d,f)+p*.9,f],[c,t(c,l)+p*.4,l]],[p,p*.7,p*.3],4);e.add(`nature`,g.part,zs,b,y)}return m}function $s(e,t,n,r,i,a,o,s,c,l={}){let u=c(),d=Math.cos(i),f=-Math.sin(i),p=t(n-d*a*.4,r-f*a*.4),m=t(n+d*a*.4,r+f*a*.4),h=t(n-f*o*.4,r+d*o*.4),g=t(n+f*o*.4,r-d*o*.4),_=Math.atan2(m-p,a*.8)+(l.lift??0),v=Math.atan2(h-g,o*.8),y=(l.y??(p+m)/2)+s/2-s*(l.sink??.3),b=l.paint??0;return e.pushAt(n,y,r,i,v,_),e.box(`wood`,0,0,0,a,s,o,{grain:0,tint:l.tint||[1.02,1,.96],data:G(u,l.weather??.95,b,0)}),e.pop(),y}var ec=new Map;function tc(e){let t=ec.get(e);if(t)return t;let n=.25,r=.098,i=Bs(e*3.3)*Rs,a=[];for(let t=0;t<=6;t++){let o=t/6,s=.015+.97*o,c=r*Math.sin(Math.PI*s)**.62*(1.06-.22*o)*(t===0||t===6?.12:1),l=[];for(let t=0;t<8;t++){let r=t/8*Rs,a=1+.075*Math.cos(3*(r+i))*Math.sin(Math.PI*o),s=1+.03*Hs(Math.cos(r)*2,Math.sin(r)*2,o*3,e);l.push([Math.cos(r)*c*a*s,o*n-n/2,Math.sin(r)*c*a*s])}a.push(l)}return t=Us(a,!0,(e,t)=>[t/6*n,e/8*Rs*r]),ec.set(e,t),t}function nc(e,t,n,r,i,a={}){let o=(a.scale??1)*(.85+i()*.3),s=t(n,r),c=a.age??i(),l=Math.PI/2+(i()-.5)*.5;e.part(`nature`,tc(Math.floor(i()*6)),n,s+.098*o*.72,r,{ry:i()*Rs,rz:l,rx:(i()-.5)*.3,sx:o,sy:o,sz:o,tint:[1,1,1],data:Ls(i(),Is.COCONUT,c,.2*o)})}var rc=new Map;function ic(e){let t=rc.get(e);if(t)return t;let n=.085,r=.075,i=.022,a=[],o=[];for(let t=0;t<8;t++)o.push(.012*(Bs(e*13+t)-.5));for(let e=0;e<=9;e++){let t=[];for(let a=0;a<8;a++){let s=a/8*Rs,c,l;if(e<=4){let t=e/4;c=n*Math.sin(t*Math.PI/2)*(1+.04*Math.cos(3*s)),l=r*(1-Math.cos(t*Math.PI/2))+(e===4?o[a]:0)}else{let t=1-(e-4-1)/4;c=.063*Math.sin(t*Math.PI/2)*(1+.04*Math.cos(3*s)),l=i*.8+(r-i*.8)*(1-Math.cos(t*Math.PI/2))+(e===5?o[a]:0)}t.push([Math.cos(s)*Math.max(c,.002),l,Math.sin(s)*Math.max(c,.002)])}a.push(t)}return t=Us(a,!0,(e,t)=>[t*.02,e/8*Rs*n],(e,t,n)=>e<=4?[n[0],0,n[2]]:[-n[0],.3,-n[2]]),rc.set(e,t),t}function ac(e,t,n,r,i,a={}){let o=.85+i()*.35,s=i()<.5,c=t(n,r);e.part(`nature`,ic(Math.floor(i()*4)),n,c+(s?-.012:.072*o),r,{ry:i()*Rs,rx:(s?0:Math.PI)+(i()-.5)*.5,rz:(i()-.5)*.5,sx:o,sy:o*(.8+i()*.3),sz:o,tint:[1,1,1],data:Ls(i(),Is.COCONUT,1.5+i()*.5,.17*o)})}function oc(e,t,n,r,i,a,o,s={}){let c=o(),l=i>.35?10:7,u=s.aspect??1+o()*.8,d=s.rot??o()*Rs,f=Math.cos(d),p=Math.sin(d),m=[];for(let e=0;e<l;e++)m.push(.62+.55*Bs(c*91+e*1.7));let h=[];for(let e=0;e<=3;e++){let o=e/3,s=[];for(let e=0;e<l;e++){let d=e/l*Rs,h=m[e]*.6+m[(e+1)%l]*.2+m[(e+l-1)%l]*.2,g=i*Math.max(o,.04)*h,_=Math.cos(d)*g*u,v=Math.sin(d)*g,y=n+_*f-v*p,b=r+_*p+v*f,x=.55+.9*(Hs(y*9,b*9,c*50,7)*.5+.5),S=a*Math.max(0,1-o*o)**.6*x;s.push([y,t(y,b)+S-.012*o,b])}h.push(s)}let g=Us(h,!0,(e,t)=>[h[t][e%l][0]-n,h[t][e%l][2]-r],()=>[0,1,0]),_=s.dry??o();e.add(`nature`,g,zs,s.tint||[1,1,1],Ls(c,Is.WEED,_,i*2)),s.fringe!==!1&&sc(e,t,n,r,i*.95,o,{count:Math.round(2+i*6),dry:Math.min(1,_+.2),lift:a*.5,minLen:i*.6});let v=s.strands??Math.floor(o()*2);for(let a=0;a<v;a++){let s=o()*Rs,l=n+Math.cos(s)*i*.7,u=r+Math.sin(s)*i*.7,d=s+(o()-.5)*.8,f=i*(.8+o()*1.5),p=[],m=[];for(let e=0;e<=5;e++){let n=.006*(1-.5*e/5);p.push([l,t(l,u)+n*.8,u]),m.push(n),d+=(o()-.5)*.7,l+=Math.cos(d)*f/5,u+=Math.sin(d)*f/5}e.add(`nature`,Ws(p,m,4).part,zs,[1,1,1],Ls(c+a,Is.WEED,_,.05))}}function sc(e,t,n,r,i,a,o={}){let s=a(),c=o.count??Math.round(8+i*45),l=o.dir??a()*Rs,u=o.lift??0;for(let d=0;d<c;d++){let c=i*Math.sqrt(a()),f=a()*Rs,p=n+Math.cos(f)*c,m=r+Math.sin(f)*c,h=l+(a()-.5)*1.6+(a()<.5?Math.PI:0),g=(o.minLen??.1)+a()*.34,_=.008+a()*.007,v=.003+d%5*.003+u*Math.max(0,1-c/i)*a()+(1-c/i)*.012,y=[];for(let e=0;e<=3;e++){let e=Math.sin(h)*_*.5,n=-Math.cos(h)*_*.5,r=t(p-e,m-n)+v,i=t(p+e,m+n)+v;y.push([[p-e,r,m-n],[p+e,i,m+n]]),h+=(a()-.5)*.5,p+=Math.cos(h)*g/3,m+=Math.sin(h)*g/3}let b=Us(y,!1,(e,t)=>[t/3*g,e*_]);for(let e=0;e<b.n.length;e+=3){b.n[e]*=.2,b.n[e+1]=Math.abs(b.n[e+1])+.8,b.n[e+2]*=.2;let t=Math.hypot(b.n[e],b.n[e+1],b.n[e+2]);b.n[e]/=t,b.n[e+1]/=t,b.n[e+2]/=t}cc(b);let x=.75+a()*.5;e.add(`nature`,b,zs,[x,x,x],Ls(s+d*.013,Is.WEED,Math.min(1,(o.dry??.7)+(a()-.5)*.5),.03))}}function cc(e){let{p:t,n,idx:r}=e;for(let e=0;e<n.length;e+=3)n[e+1]<0&&(n[e]=-n[e],n[e+1]=-n[e+1],n[e+2]=-n[e+2]);for(let e=0;e<r.length;e+=3){let n=r[e]*3,i=r[e+1]*3,a=r[e+2]*3,o=t[i]-t[n],s=t[i+2]-t[n+2],c=t[a]-t[n],l=t[a+2]-t[n+2];if(s*c-o*l<0){let t=r[e+1];r[e+1]=r[e+2],r[e+2]=t}}}function lc(e,t,n,r,i,a,o,s={}){let c=o(),l=s.dry??.5+o()*.5,u=Ls(c,Is.FROND,l,.4),d=[],f=[],p=[],m=i,h=n,g=r,_=(o()-.5)*.5;for(let e=0;e<=9;e++){let n=e/9,r=.035*(1-n*.85)+.004,i=r*.8+Math.sin(Math.PI*Math.min(1,n*1.3))*.06*(s.arch??1);d.push([h,t(h,g)+i,g]),f.push(r),p.push(m),m+=_/9+(o()-.5)*.12,h+=Math.cos(m)*a/9,g-=Math.sin(m)*a/9}e.add(`nature`,Ws(d,f,4).part,zs,[1,1,1],Ls(c,Is.FROND,l,.3));{let a=n-Math.cos(i)*.25,o=r+Math.sin(i)*.25,s=[];for(let e=0;e<=2;e++){let c=e/2,l=a+(n-a)*c,u=o+(r-o)*c,d=.16*(1-c*.7),f=Math.sin(i)*d,p=Math.cos(i)*d;s.push([[l-f,t(l-f,u-p)+.012,u-p],[l,t(l,u)+.03,u],[l+f,t(l+f,u+p)+.012,u+p]])}let c=Us(s,!1,(e,t)=>[t*.12,e*.08]);cc(c),e.add(`nature`,c,zs,[.85,.8,.75],u)}let v=s.leaflets??14;for(let n=0;n<v;n++){let r=.12+.86*n/v,i=r*9,u=Math.min(8,Math.floor(i)),f=i-u,m=d[u][0]+(d[u+1][0]-d[u][0])*f,h=d[u][2]+(d[u+1][2]-d[u][2])*f,g=d[u][1]+(d[u+1][1]-d[u][1])*f,_=p[u];for(let i of[-1,1]){if(o()<(s.broken??.3))continue;let u=a*(.34-.2*Math.abs(r-.4))*(.6+o()*.5)*(o()<.15?.4:1),d=_+i*(.75+o()*.35)-.15*i,f=.028+o()*.012,p=[],v=m,y=h,b=d;for(let e=0;e<=3;e++){let r=e/3,a=f*(e===3?.15:1-r*.4),s=Math.sin(b)*a*.5,c=Math.cos(b)*a*.5,l=t(v,y)+.006+n%3*.002,d=e===0?Math.max(g,l):Math.max(l,g+(l-g)*Math.min(1,r*2.5));p.push([[v-s,d+a*.15,y-c],[v+s,d+a*.15,y+c]]),b+=i*(o()-.3)*.2,v+=Math.cos(b)*u/3,y-=Math.sin(b)*u/3}let x=Us(p,!1,(e,t)=>[t/3*u,e*f]);cc(x),e.add(`nature`,x,zs,[1,1,1],Ls(c+n*.07,Is.FROND,Math.min(1,l+(o()-.5)*.3),.4))}}}function uc(e,t,n,r,i,a,o={}){let s=t(n,r),c=o.type??(a()<.65?0:1),l=a(),u=a();if(c===0){let t=a()<.55;e.lathe(`nature`,n,s+(t?.003:i*.19),r,[[0,0],[.35,.1],[.72,.26],[1,.38],[.93,.36],[.66,.24],[.3,.1],[.001,.05]],{segs:6,ry:a()*Rs,rx:t?(a()-.5)*.3:Math.PI+(a()-.5)*.3,sx:i*.5,sy:i*.5,sz:i*.43,tint:[1,1,1],data:Ls(l,Is.SHELL,u,i)})}else e.lathe(`nature`,n,s+i*.3,r,[[.001,0],[.42,.05],[.5,.22],[.4,.45],[.27,.66],[.13,.86],[.001,1]].map(([e,t])=>[e,t-.4]),{segs:7,ry:a()*Rs,rz:Math.PI/2-.35+(a()-.5)*.3,sx:i,sy:i,sz:i,tint:[1,1,1],data:Ls(l,Is.SHELL,1+u,i)})}function dc(e,t,n,r,i,a,o={}){let s=t(n,r),c=a(),l=o.bleach??.6+a()*.4;if(o.head||a()<.15){let t=Ys(Math.floor(a()*12),1,0);e.part(`nature`,t,n,s+i*.25,r,{ry:a()*Rs,sx:i*.5,sy:i*.38,sz:i*.45,tint:[1,1,1],data:Ls(c,Is.CORAL,l+2,i)});return}let u=a()*Rs,d=i,f=i*(.07+a()*.04),p=[];for(let e=0;e<=3;e++){let t=e/3-.5,i=n+Math.cos(u)*t*d,a=r-Math.sin(u)*t*d;p.push([i,s+f*.8+(e===1?f*.3:0),a])}let m=Ls(c,Is.CORAL,l,i);e.add(`nature`,Ws(p,[f,f*1.05,f*.95,f*.7],6).part,zs,[1,1,1],m);let h=1+Math.floor(a()*3);for(let t=0;t<h;t++){let t=1+Math.floor(a()*2),n=u+(a()<.5?1:-1)*(.5+a()*.6),r=d*(.25+a()*.3),i=p[t],o=[i[0]+Math.cos(n)*r,i[1]+(a()-.3)*r*.4,i[2]-Math.sin(n)*r];e.rod(`nature`,i,o,f*.8,f*.5,{segs:5,capTop:!0,tint:[1,1,1],data:m})}}function fc(e,t,n,r,i,a={}){let o=a.R??.27+i()*.05,s=a.r??.09+i()*.015,c=a.y??t(n,r),l=i(),u=a.lean??0;return e.torus(`hard`,n,c+s*.72*(1-(a.sink??.35))+Math.sin(u)*o,r,o,s,{ry:a.ry??i()*Rs,rz:u+(i()-.5)*.1,rx:(i()-.5)*.1,sy:.72,radial:8,tubular:18,tint:vr(q.rubber,1.3+i()*.6),data:K(l,0,0,.82)}),c+s*.72*2}function pc(e,t,n,r,i){let a=t(n,r),o=[W(14214374),W(8368328),W(7314032),W(15263454),W(10469583)],s=o[Math.floor(i()*o.length)],c=.8+i()*.5;e.lathe(`hard`,n,a+.026*c,r,[[.001,0],[.03,.002],[.034,.012],[.034,.16],[.028,.2],[.013,.235],[.013,.25],[.015,.252],[.015,.268],[.001,.27]].map(([e,t])=>[e,t-.13]),{segs:8,ry:i()*Rs,rz:Math.PI/2+(i()-.5)*.2,sx:c,sy:c,sz:c,tint:s,data:K(i(),0,0,.3)})}function mc(e,t,n,r,i){let a=t(n,r),o=[W(3108776),W(13191738),W(14726720),W(3836522),W(3158064),W(14711456)],s=o[Math.floor(i()*o.length)],c=i()*Rs,l=.9+i()*.2,u=[[0,-.12],[.04,-.1],[.045,0],[.05,.08],[.03,.13],[-.02,.135],[-.045,.08],[-.04,-.02],[-.035,-.1]];e.pushAt(n,a+.012,r,c,(i()-.5)*.1,(i()-.5)*.1);let d=u.map(([e,t])=>new B(e*l,0,t*l));e.add(`hard`,Rn(d,.014,new B(0,0,1),new B(0,1,0)),zs,vr(s,.8),K(i(),0,0,.85));let f=[new B(-.038*l,0,0),new B(-.02*l,.03,.06*l),new B(0,.012,.1*l),new B(.02*l,.03,.06*l),new B(.04*l,0,0)];e.tube(`hard`,f,.0055,{radial:4,tint:vr(s,.9),data:K(i(),0,0,.7)}),e.pop()}function hc(e,t,n,r,i,a={}){let o=a.r??.009+i()*.008,s=a.tint||[q.rope,q.ropeDark,q.ropeBlue,W(13680752),W(4161365),W(13131820)][Math.floor(i()*6)],c=i();if(a.tangle){let l=a.R??.12+i()*.12,u=t(n,r),d=3+Math.floor(i()*3);for(let a=0;a<d;a++){let d=[],f=i()*Rs,p=.3+i()*.8;for(let e=0;e<=12;e++){let a=e/12*Rs*(.8+i()*.1),s=Math.cos(a)*l*(.7+i()*.4),c=Math.sin(a)*l*.6*Math.sin(p),m=Math.sin(a)*l*Math.cos(p),h=n+s*Math.cos(f)-m*Math.sin(f),g=r+s*Math.sin(f)+m*Math.cos(f);d.push(new B(h,Math.max(u+c+l*.45,t(h,g)+o),g))}e.tube(`rope`,d,o,{radial:4,tint:s,data:[c+a*.1,0,0,0]})}return}let l=a.len??.5+i()*1.4,u=Math.max(6,Math.round(l/.08)),d=i()*Rs,f=n,p=r,m=[];for(let e=0;e<=u;e++)m.push(new B(f,t(f,p)+o*.8,p)),d+=(i()-.5)*.9,f+=Math.cos(d)*l/u,p+=Math.sin(d)*l/u;e.tube(`rope`,m,o,{radial:4,tint:s,data:[c,0,0,0]})}function gc(e,t,n,r,i,a={}){let o=a.w??.8+i()*1.2,s=a.d??.5+i()*.8,c=i()*Rs,l=Math.cos(c),u=Math.sin(c),d=i(),f=a.tint||[W(4157279),W(3104650),W(11556154),W(6982202),W(5267568)][Math.floor(i()*5)],p=1+i()*2.5,m=[];for(let e=0;e<=5;e++){let a=[];for(let c=0;c<=7;c++){let f=c/7-.5,m=e/5-.5,h=f*o*(.75+.25*Math.cos(m*3))+(i()-.5)*.05,g=m*s+(i()-.5)*.05,_=n+h*l+g*u,v=r-h*u+g*l,y=Math.max(0,Math.sin(f*Math.PI*p*2+d*6))*.05*(1-Math.abs(m)*1.5);a.push([_,t(_,v)+.01+y+.02*(1-Math.abs(f)*2)*(1-Math.abs(m)*2),v])}m.push(a)}let h=Us(m,!1,(e,t)=>[e/7*o,t/5*s]);if(e.add(`net`,h,zs,f,[d,0,.03+i()*.02,0]),i()<.5){let n=m[0][0][0],r=m[0][0][2];Vr(e,n,t(n,r)+.075,r,q.orange,q.orange,2,i(),{rz:Math.PI/2,ry:i()*Rs})}}var _c=[[15229482,15921126],[15769632,15769632],[12729134,15921126],[15778362,2105376],[15921126,3108776],[15229482,15229482],[4161365,15778362],[14210248,14210248]];function vc(e,t,n,r,i,a={}){let[o,s]=_c[Math.floor(i()*_c.length)],c=.08+i()*.3,l=W(o).map(e=>e+(.62-e)*c),u=W(s).map(e=>e+(.62-e)*c),d=K(i(),.12+i()*.25,0,.45+i()*.2),f=a.kind??(i()<.5?0:i()<.6?1:2),p=t(n,r),m=.85+i()*.3;if(f===0)e.lathe(`hard`,n,p+.105*m,r,[[0,0],[.05,.008],[.092,.035],[.12,.09],[.124,.15],[.11,.22],[.075,.275],[.035,.302],[0,.31]].map(([e,t])=>[e,t-.155]),{segs:14,ry:i()*Rs,rz:Math.PI/2+(i()-.5)*.25,sx:m,sy:m,sz:m,tint:(e,t)=>t>0?l:u,data:d});else if(f===1){let t=[];for(let e=0;e<=8;e++){let n=-Math.PI/2+e/8*Math.PI;t.push([Math.cos(n)*.1+0,Math.sin(n)*.1])}t[0][0]=.001,t[8][0]=.001;let a=i()*Rs;e.lathe(`hard`,n,p+.085*m,r,t,{segs:14,ry:a,rz:Math.PI/2+(i()-.5)*.6,sx:m,sy:m,sz:m,tint:l,data:d}),e.torus(`hard`,n+Math.cos(a)*.1*m,p+.1*m,r-Math.sin(a)*.1*m,.022*m,.007*m,{ry:a,rx:Math.PI/2,radial:4,tubular:8,tint:l,data:d})}else e.lathe(`hard`,n,p+.06*m,r,[[.001,0],[.055,.004],[.07,.02],[.072,.17],[.058,.188],[.001,.19]].map(([e,t])=>[e,t-.095]),{segs:12,ry:i()*Rs,rz:Math.PI/2+(i()-.5)*.15,sx:m,sy:m,sz:m,tint:l,data:K(i(),.25+i()*.3,0,.85)})}function yc(e,t,n,r,i,a,o={}){let s=a(),c=t(n,r),l=.4+a()*.4,u=K(s,l,.55,.55),d=o.tint||(a()<.5?q.galv:W(4161365));e.pushAt(n,c,r,i),e.box(`hard`,0,.42,0,.62,.012,.46,{tint:d,data:u});for(let t of[-1,1])e.box(`hard`,.02,.55,t*.28,.78,.26,.012,{rx:t*.28,tint:d,data:u});e.box(`hard`,-.33,.56,0,.012,.28,.62,{rz:-.25,tint:d,data:u}),e.box(`hard`,.42,.53,0,.012,.3,.62,{rz:.7,tint:d,data:u});for(let t of[-1,1])e.beam(`wood`,[.55,.28,t*.12],[-1,.5,t*.27],.045,.045,{data:G(s+t,.8,0,0)}),e.beam(`wood`,[-.25,.36,t*.2],[-.3,0,t*.22],.04,.04,{data:G(s+t*2,.8,0,0)});e.torus(`hard`,.62,.17,0,.14,.045,{rx:Math.PI/2,radial:6,tubular:14,tint:q.rubber,data:K(s,0,0,.85)}),e.cyl(`hard`,.62,.17,-.05,.05,.05,.1,{rx:Math.PI/2,segs:8,tint:q.galv,data:K(s,l,.6,.5)}),e.pop()}function bc(e,t,n,r,i,a,o={}){let s=Zs(t,n,r,.8),c=o.n??4+Math.floor(a()*5),l=o.len??2.2+a()*1.2;e.pushAt(n,s,r,i);for(let t of[-.7,.7])e.box(`wood`,t*l*.35,.04,0,.09,.09,.9,{grain:2,data:G(a(),.9,0,0)});let u=.09;for(let t=0;t<c;t++){let n=.14+a()*.1,r=.025+a()*.015,i=(a()-.5)*.5,o=a()<.3?.2+a()*.3:0,s=[W(6143152),W(15502198),W(15721154),W(9224928),W(15781756)][Math.floor(a()*5)];e.box(`wood`,(a()-.5)*.3,u+r/2,i,l*(.8+a()*.25),r,n,{grain:0,ry:(a()-.5)*.12,tint:o?s:[1,1,1],data:G(a(),.9,o,0)}),t%2==1&&(u+=r)}return e.pop(),{h:u+.05,L:l}}var xc={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16},Sc={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Cc={5120:127,5121:255,5122:32767,5123:65535,5125:1,5126:1};function wc(e){let t=new DataView(e);if(t.getUint32(0,!0)!==1179937895)throw Error(`GLB: bad magic`);let n=t.getUint32(8,!0),r=null,i=null;for(let a=12;a<n;){let n=t.getUint32(a,!0),o=t.getUint32(a+4,!0);o===1313821514?r=JSON.parse(new TextDecoder().decode(new Uint8Array(e,a+8,n))):o===5130562&&(i=new Uint8Array(e,a+8,n)),a+=8+n}if(!r)throw Error(`GLB: no JSON chunk`);if(r.extensionsRequired&&r.extensionsRequired.length)throw Error(`GLB: unsupported extensions `+r.extensionsRequired.join(`, `));let a=e=>{let t=r.accessors[e],n=xc[t.type],a=Sc[t.componentType],o=new a(t.count*n);if(t.bufferView===void 0)return{array:o,itemSize:n};let s=r.bufferViews[t.bufferView];if(s.buffer!==0||!i)throw Error(`GLB: external buffers are not supported`);let c=i.byteOffset+(s.byteOffset||0)+(t.byteOffset||0),l=s.byteStride||n*a.BYTES_PER_ELEMENT;if(l===n*a.BYTES_PER_ELEMENT&&c%a.BYTES_PER_ELEMENT===0)o.set(new a(i.buffer,c,t.count*n));else{let e=new DataView(i.buffer),r={5120:t=>e.getInt8(t),5121:t=>e.getUint8(t),5122:t=>e.getInt16(t,!0),5123:t=>e.getUint16(t,!0),5125:t=>e.getUint32(t,!0),5126:t=>e.getFloat32(t,!0)}[t.componentType];for(let e=0;e<t.count;e++)for(let t=0;t<n;t++)o[e*n+t]=r(c+e*l+t*a.BYTES_PER_ELEMENT)}return{array:o,itemSize:n,normalized:!!t.normalized,componentType:t.componentType}},o=e=>{let t=a(e);if(t.array instanceof Float32Array)return t;let n=new Float32Array(t.array.length),r=t.normalized?1/Cc[t.componentType]:1;for(let e=0;e<n.length;e++)n[e]=t.array[e]*r;return{array:n,itemSize:t.itemSize}},s=[],c=e=>{let t=new Ie;if(e.matrix)return t.fromArray(e.matrix);let n=e.translation||[0,0,0],r=e.rotation||[0,0,0,1],i=e.scale||[1,1,1];return t.compose(new B(...n),new ze(...r),new B(...i))},l=(e,t)=>{let n=r.nodes[e],i=new Ie().multiplyMatrices(t,c(n));if(n.mesh!==void 0){let e=r.meshes[n.mesh],t=new pe().getNormalMatrix(i);e.primitives.forEach((r,c)=>{if(r.mode!==void 0&&r.mode!==4)return;let l=new w,u=r.attributes;if(u.POSITION!==void 0){let e=o(u.POSITION);l.setAttribute(`position`,new Ye(e.array,3).applyMatrix4(i))}if(u.NORMAL!==void 0){let e=o(u.NORMAL);l.setAttribute(`normal`,new Ye(e.array,3).applyNormalMatrix(t))}if(u.TEXCOORD_0!==void 0&&l.setAttribute(`uv`,new Ye(o(u.TEXCOORD_0).array,2)),r.indices!==void 0){let e=a(r.indices).array;l.setIndex(new Ye(e instanceof Uint8Array?new Uint16Array(e):e,1))}s.push({name:n.name||e.name||`mesh`+n.mesh+(c?`_`+c:``),geometry:l})})}for(let e of n.children||[])l(e,i)},u=r.scenes?r.scenes[r.scene||0]:{nodes:r.nodes.map((e,t)=>t)};for(let e of u.nodes)l(e,new Ie);return{meshes:s,json:r}}var Tc=[`dead_quiver_trunk`,`dead_quiver_branch_02`,`dead_quiver_branch_01`,`lambis_shell`],Ec={TRUNK:0,BRANCH_A:1,BRANCH_B:2,SHELL:3},Dc=[[1.994,.306,.268],[.526,.287,.201],[.439,.255,.227],[.139,.047,.075]],Oc=[22,70,260],kc=.12,Ac=`https://dgreenheck.github.io/tidewater/models/debris/`;async function jc(e){if(globalThis.__debrisFile)return globalThis.__debrisFile(e);let t=await fetch(e);if(!t.ok)throw Error(`ScannedDebris: `+e+` `+t.status);return t.arrayBuffer()}async function Mc(e){if(globalThis.__debrisImage)return globalThis.__debrisImage(e);let t=await(await fetch(e)).blob(),n=await createImageBitmap(t),r=new OffscreenCanvas(n.width,n.height).getContext(`2d`,{willReadFrequently:!0});r.drawImage(n,0,0);let i=r.getImageData(0,0,n.width,n.height).data;return{data:new Uint8Array(i.buffer,i.byteOffset,i.byteLength),width:n.width,height:n.height}}var Nc=class{constructor({gpu:e,instances:t,parent:n}){this.gpu=e,this.instances=t,this.parent=n,this.meshes=[],this.ready=!1,this._lastCam=new B(1e9,0,0),this._lastQuat=new ze,this._frustum=new _e,this._m4=new Ie,this._sphere=new Re,this._v=new B;for(let e of t){let t=new ze().setFromEuler(new Ae(e.roll||0,e.yaw,e.pitch||0,`YXZ`));e.matrix=new Ie().compose(new B(e.x,e.y,e.z),t,new B(e.sx,e.sy,e.sz));let n=Dc[e.asset];e.radius=Math.hypot(n[0]*e.sx,n[1]*e.sy,n[2]*e.sz)/2}this.promise=this._load().catch(e=>console.error(`ScannedDebris: load failed`,e))}async _load(){let e=performance.now(),t=await Promise.all(Tc.map(async e=>wc(await jc(Ac+e+`.glb`)))),n=[`albedo`,`normal`,`arm`],i={};await Promise.all(n.map(async e=>{let t=await Promise.all(Tc.map(t=>Mc(Ac+t+`_`+e+`.jpg`))),n=t[0].width,a=new Uint8Array(n*2*n*2*4);t.forEach((e,t)=>{let r=t%2*n,i=Math.floor(t/2)*n;for(let t=0;t<n;t++)a.set(e.data.subarray(t*n*4,(t+1)*n*4),((i+t)*n*2+r)*4)});let o=new r({label:`debrisScan_`+e,width:n*2,height:n*2,format:e===`albedo`?`rgba8unorm-srgb`:`rgba8unorm`,mips:!0,usage:[`sample`,`copyDst`],data:a});o.getGPU(),je(o),i[e]=o})),this.textures=i;let o=[];for(let e=0;e<3;e++){let n=[],r=[],i=[],s=[],c=[];t.forEach((t,a)=>{let o=t.meshes.find(t=>t.name.startsWith(`LOD`+e));if(!o)return;let l=o.geometry,u=l.attributes.position,d=l.attributes.normal,f=l.attributes.uv,p=n.length/3,m=a%2*.5,h=Math.floor(a/2)*.5;for(let e=0;e<u.count;e++){n.push(u.getX(e),u.getY(e),u.getZ(e)),r.push(d.getX(e),d.getY(e),d.getZ(e));let t=Math.min(.998,Math.max(.002,f.getX(e))),o=Math.min(.998,Math.max(.002,f.getY(e)));i.push(t*.5+m,o*.5+h),s.push(a)}let g=l.index;for(let e=0;e<g.count;e++)c.push(p+g.getX(e))});let l=new w;l.setAttribute(`position`,new a(n,3)),l.setAttribute(`normal`,new a(r,3)),l.setAttribute(`uv`,new a(i,2)),l.setAttribute(`aAsset`,new a(s,1)),l.setIndex(n.length/3>65535?new S(c,1):new m(c,1)),o.push(l)}this.material=this._createMaterial();let s=Math.max(1,this.instances.length);this.levels=o.map((e,t)=>{let n=new re(new Float32Array(s*4),4);n.setUsage(Pe),e.setAttribute(`iData`,n);let r=new f(e,this.material,s);return r.name=`debris-scan-lod`+t,r.count=0,r.castShadow=t===0,r.receiveShadow=!0,r.frustumCulled=!1,r.instanceMatrix.setUsage(Pe),r.staticVelocity=!0,this.parent.add(r),this.meshes.push(r),{mesh:r,iData:n,tris:e.index.count/3}}),this.loadMs=performance.now()-e,this.ready=!0,this._lastCam.set(1e9,0,0)}_createMaterial(){let t=this.gpu,n=this.textures;return e({name:`DebrisScanned`,roughness:.85,metalness:0,underwaterLighting:`lite`,modules:[s,Ne,t.module,t.sunModulationModule],defines:{MATERIAL_SUN_MODULATION:1},appliesHillShadow:!0,textures:{scanAlbedo:n.albedo,scanNormal:n.normal,scanArm:n.arm},attributes:{aAsset:`f32`,iData:`vec4f`},varyings:{vIData:`vec4f`},vertex:`
	if ( abs( v.aAsset - v.iData.x ) >= 0.5 ) { v.position = vec3f( 0.0 ); }
	o.vIData = v.iData;
`,surface:`
	let iData = in.vs.vIData;
	let st = in.uv;
	let albedo = textureSample( scanAlbedo, smpAnisoClamp, st );
	let arm = textureSample( scanArm, smpAnisoClamp, st );
	let nmap = textureSample( scanNormal, smpAnisoClamp, st ).xyz * 2.0 - 1.0;
	let rnd = iData.y;
	let isWood = iData.x < 2.5;
	if ( ! lodFadeVisible( in.pixel, iData.z, iData.w > 0.5 ) ) { discard; }
	let p = in.P;
	var c = albedo.rgb;
	// driftwood: sun-bleached toward silver-grey, per instance
	let grey = vec3f( luminance( c ) ) * vec3f( 1.04, 1.02, 0.98 ) * 1.12;
	c = mix( c, grey, select( 0.0, rnd * 0.4 + 0.45, isWood ) );
	// ground contact: dusted with sand and darker where it touches / is buried
	let ground = terrainHeightAt( p.xz );
	let contact = 1.0 - smoothstep( 0.0, 0.1, p.y - ground );
	let sandy = smoothstep( 0.6, 1.6, ground );
	c = mix( c, ${H(.8,.72,.58)}, contact * sandy * 0.45 );
	// wet below the swash line: darker (and glossier, see roughness)
	let wet = 1.0 - smoothstep( 0.4, 1.1, p.y );
	c = c * ( 1.0 - wet * 0.45 );
	s.albedo = c;
	s.roughness = mix( max( arm.g, 0.35 ), 0.22, wet * 0.85 );
	s.metalness = 0.0;
	let contactAO = 1.0 - smoothstep( 0.0, 0.12, p.y - ground );
	s.ao = sat( arm.r * ( 1.0 - contactAO * 0.4 ) );
	// tangent-space normal map (derivative TBN, as three's normalMap without tangents)
	s.normal = perturbNormalByMap( p, in.N, st, nmap );
`,shadow:`
	return lodFadeVisible( in.pixel, in.vs.vIData.z, in.vs.vIData.w > 0.5 );
`})}update(e){if(!this.ready)return;let t=e.getWorldPosition(this._v);if(t.distanceToSquared(this._lastCam)<.25&&e.quaternion.equals(this._lastQuat))return;this._lastCam.copy(t),this._lastQuat.copy(e.quaternion),e.updateMatrixWorld(),this._m4.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(this._m4,e.coordinateSystem,e.reversedDepth);let n=[0,0,0];for(let e of this.instances){if(this._sphere.center.set(e.x,e.y,e.z),this._sphere.radius=e.radius+6,!this._frustum.intersectsSphere(this._sphere))continue;let r=Math.hypot(e.x-t.x,e.y-t.y,e.z-t.z)-e.radius*6,[i,a,o]=Oc,s=x(r,i*(1-kc/2),i*1.06),c=x(r,a*(1-kc/2),a*1.06),l=x(r,o*.88,o);l>=1||(s<1&&this._put(0,n,e,s,1),s>0&&c<1&&this._put(1,n,e,c>0?c:s,+(c>0)),c>0&&this._put(2,n,e,c*(1-l),0))}this.levels.forEach((e,t)=>{e.mesh.count=n[t],e.mesh.instanceMatrix.clearUpdateRanges(),e.mesh.instanceMatrix.addUpdateRange(0,Math.max(1,n[t])*16),e.mesh.instanceMatrix.needsUpdate=!0,e.iData.clearUpdateRanges(),e.iData.addUpdateRange(0,Math.max(1,n[t])*4),e.iData.needsUpdate=!0})}_put(e,t,n,r,i){let a=this.levels[e],o=t[e]++;a.mesh.setMatrixAt(o,n.matrix),a.iData.array.set([n.asset,n.rnd,r,i],o*4)}get triangles(){return this.ready?this.levels.reduce((e,t)=>e+t.mesh.count*t.tris,0):0}dispose(){for(let e of this.meshes)e.geometry.dispose(),this.parent.remove(e);if(this.material&&this.material.dispose(),this.textures)for(let e in this.textures)this.textures[e].destroy()}},Pc=Math.PI*2,Fc=2;function Ic(e,t,n){let r=t-e.x,i=n-e.z,a=r*e.c-i*e.s,o=r*e.s+i*e.c,s=Math.abs(a)-e.hx,c=Math.abs(o)-e.hz;return Math.hypot(Math.max(s,0),Math.max(c,0))+Math.min(Math.max(s,c),0)}function Lc(e,t,n){let r=e.bx-e.x,i=e.bz-e.z,a=Math.max(0,Math.min(1,((t-e.x)*r+(n-e.z)*i)/(r*r+i*i||1)));return Math.hypot(t-e.x-r*a,n-e.z-i*a)-e.r}var Rc=class{constructor(e=4){this.cell=e,this.map=new Map,this.count=0}_insert(e,t,n,r,i){let a=this.cell;for(let o=Math.floor(n/a);o<=Math.floor(i/a);o++)for(let n=Math.floor(t/a);n<=Math.floor(r/a);n++){let t=n*73856093^o*19349663,r=this.map.get(t);r||this.map.set(t,r=[]),r.push(e)}this.count++}box(e,t,n,r,i,a=0,o=``){let s={t:0,x:e,z:t,hx:n,hz:r,c:Math.cos(i),s:Math.sin(i),pad:a,tag:o},c=Math.hypot(n,r)+a+2.5;return this._insert(s,e-c,t-c,e+c,t+c),s}circle(e,t,n,r=0,i=``){let a={t:1,x:e,z:t,r:n,pad:r,tag:i},o=n+r+2.5;return this._insert(a,e-o,t-o,e+o,t+o),a}capsule(e,t,n,r,i,a=0,o=``){let s={t:2,x:e,z:t,bx:n,bz:r,r:i,pad:a,tag:o},c=i+a+2.5;return this._insert(s,Math.min(e,n)-c,Math.min(t,r)-c,Math.max(e,n)+c,Math.max(t,r)+c),s}dist(e,t,n=null){let r=this.cell,i=this.map.get(Math.floor(e/r)*73856093^Math.floor(t/r)*19349663);if(!i)return 2.5;let a=2.5;for(let r of i){if(n&&n(r))continue;let i=(r.t===0?Ic(r,e,t):r.t===1?Math.hypot(e-r.x,t-r.z)-r.r:Lc(r,e,t))-r.pad;i<a&&(a=i)}return a}},zc=class{constructor(e=2){this.cell=e,this.map=new Map}free(e,t,n,r=1){let i=this.cell,a=n+3;for(let o=Math.floor((t-a)/i);o<=Math.floor((t+a)/i);o++)for(let s=Math.floor((e-a)/i);s<=Math.floor((e+a)/i);s++){let i=this.map.get(s*73856093^o*19349663);if(i){for(let a of i)if(Math.hypot(a.x-e,a.z-t)<(a.r+n)*r)return!1}}return!0}add(e,t,n){let r=Math.floor(e/this.cell)*73856093^Math.floor(t/this.cell)*19349663,i=this.map.get(r);i||this.map.set(r,i=[]),i.push({x:e,z:t,r:n})}},Bc=class{constructor({B:e,inst:t,terrain:n,village:r=null,vegetation:i=null,rocks:a=null,colliders:o=null,seed:s=5150,detail:c=null}){this.B=e,this.inst=t,this.T=n,this.village=r,this.vegetation=i,this.rocks=a,this.colliders=o,this.rand=et(s),this.noise=new Ze(s+1),this.detail=c,this.ground=(e,t)=>this.T.heightAt(e,t),this.obs=new Rc,this.occ=new zc,this.counts={},this.log=[],this.newColliders=0,this.rockSpots=[],this.scanned=[],this._buildObstacles()}count(e,t=1,n=null,r=null){this.counts[e]=(this.counts[e]||0)+t,n!==null&&this.log&&this.log.push([e,n,r])}_idx(e,t){let n=this.T,r=Math.max(0,Math.min(n.res-1,Math.round((e-n.origin)/n.texel-.5)));return Math.max(0,Math.min(n.res-1,Math.round((t-n.origin)/n.texel-.5)))*n.res+r}sand(e,t){return this.T.sand[this._idx(e,t)]/255}rockM(e,t){return this.T.rock[this._idx(e,t)]}pathM(e,t){return this.T.path?this.T.path[this._idx(e,t)]/255:0}slope(e,t,n=.8){let r=this.ground;return Math.hypot(r(e+n,t)-r(e-n,t),r(e,t+n)-r(e,t-n))/(2*n)}downhill(e,t,n=1){let r=this.ground,i=r(e+n,t)-r(e-n,t),a=r(e,t+n)-r(e,t-n),o=Math.hypot(i,a)||1;return[-i/o,-a/o]}_buildObstacles(){let e=this.obs,t=this.colliders,n=new Set;if(this.village)for(let e of this.village.buildings)e.stilts&&n.add(e.name);let r=[];if(this.village)for(let e of this.village.buildings)e.stilts&&r.push(e);if(this.doorways=[],t){for(let n of t.boxes){let t=n.tag;if(t===`house`&&r.some(e=>Math.hypot(e.x-n.center.x,e.z-n.center.z)<.5)){e.box(n.center.x,n.center.z,n.half.x,n.half.z,n.rotY,-.6,`hutFloor`);continue}let i=.06;if(t===`stairs`||t===`stoop`||t===`porch`||t===`ladder`||t===`pierStep`?i=.9:t===`boardwalk`||t.startsWith(`pier`)?i=.4:n.walkable&&(i=.3),e.box(n.center.x,n.center.z,n.half.x,n.half.z,n.rotY,i,t),t===`stairs`||t===`stoop`){let t=Math.sin(n.rotY),r=Math.cos(n.rotY);e.capsule(n.center.x,n.center.z,n.center.x+t*3.2,n.center.z+r*3.2,.9,0,`doorway`),this.doorways.push({x:n.center.x,z:n.center.z,fx:t,fz:r})}}for(let n of t.cylinders)e.circle(n.x,n.z,n.radius,n.tag===`pile`?.25:.05,n.tag)}if(this.village){let t=[this.village.path,...this.village.sidePaths||[]].filter(Boolean);for(let n of t){let t=n.samples,r=(n.width||1.8)/2;for(let n=0;n<t.length-1;n++)e.capsule(t[n].p.x,t[n].p.z,t[n+1].p.x,t[n+1].p.z,r,.35,`boardwalk`)}}let i=z.pier;e.capsule(i.x,i.zStart-3,i.x,i.zEnd+i.headDepth,i.width/2,.6,`pier`);let a=z.spawn.position;if(e.circle(a.x,a.z,3.5,0,`spawn`),this.village)for(let t of this.village.getFootprints())t.kind===`prop`&&e.circle(t.x,t.z,t.r*.55,0,`prop`);let o=this.vegetation&&this.vegetation.records;if(o){for(let t of o.palms||[])e.circle(t.x,t.z,.3*(t.s||1),.05,`palm`);for(let t of o.trees||[])e.circle(t.x,t.z,.45*(t.s||1),.05,`tree`);for(let t of o.bananas||[])e.circle(t.x,t.z,.3,.05,`banana`);for(let t of o.youngPalms||[])e.circle(t.x,t.z,.2,.05,`youngPalm`)}if(this.rocks)for(let t of this.rocks.instances)e.circle(t.x,t.z,t.size*.8,.02,`rock`)}clear(e,t,n,{path:r=.25,spacing:i=1,ignore:a=null}={}){return this.obs.dist(e,t,a)<n||r!==null&&this.T.pathDistance(e,t)<n+r?!1:this.occ.free(e,t,n,i)}take(e,t,n){this.occ.add(e,t,n)}addBox(e,t,n,r,i,a,o,s){this.colliders&&(this.colliders.addBox(new B(e,t,n),new B(r,i,a),o,{tag:s}),this.obs.box(e,n,r,a,o,.05,s),this.newColliders++)}addCyl(e,t,n,r,i,a){this.colliders&&(this.colliders.addCylinder(e,t,n,r,i,{tag:a}),this.obs.circle(e,t,n,.05,a),this.newColliders++)}run(){let e={},t=performance.now(),n=(n,r)=>{r.call(this);let i=performance.now();e[n]=i-t,t=i};return n(`village`,this._village),n(`boats`,this._boatsAndYards),n(`logs`,this._logs),n(`palms`,this._palmLitter),n(`wrack`,this._wrack),n(`coves`,this._coves),n(`mask`,this._mask),this.timings=e,this}_buildingBoxes(){let e=[];if(!this.village||!this.colliders)return e;let t=this.colliders.boxes.filter(e=>e.tag===`house`||e.tag===`shed`);for(let n of this.village.buildings){let r=null,i=1/0;for(let e of t){let t=Math.hypot(e.center.x-n.x,e.center.z-n.z);t<i&&(i=t,r=e)}r&&i<1&&e.push({name:n.name,stilts:n.stilts,x:r.center.x,z:r.center.z,hx:r.half.x,hz:r.half.z,ry:r.rotY,floorY:n.floorY,shed:r.tag===`shed`})}return e}_hw(e,t,n){let r=Math.cos(e.ry),i=Math.sin(e.ry);return[e.x+t*r+n*i,e.z-t*i+n*r]}_village(){let e=this.rand,t=this._buildingBoxes();this.houses=t;let n={crates:3,traps:3,barrels:2,junk:2.5,stones:1,firewood:.8,boards:1},r=t=>{let r=0;for(let e in n)t.has(e)||(r+=n[e]);let i=e()*r;for(let e in n)if(!t.has(e)&&(i-=n[e],i<=0))return e;return`crates`};for(let n of t){if(n.stilts){this._underHut(n);continue}let t=[],i=.45;for(let e of[-.6,0,.6])t.push({lx:e*n.hx,lz:-n.hz-i,ry:Math.PI,wall:`back`});for(let e of[-1,1])for(let r of[-.5,.1])t.push({lx:e*(n.hx+i),lz:r*n.hz,ry:e*Math.PI/2,wall:`side`});for(let e of[-1,1])t.push({lx:e*(n.hx+.9),lz:-n.hz-.9,ry:Math.PI-e*Math.PI/4,wall:`corner`});for(let n=t.length-1;n>0;n--){let r=Math.floor(e()*(n+1));[t[n],t[r]]=[t[r],t[n]]}let a=n.shed?1+Math.floor(e()*2):2+Math.floor(e()*2),o=new Set;for(let e of t){if(a<=0)break;let[t,i]=this._hw(n,e.lx,e.lz),s=r(o);this._group(s,t,i,n.ry+e.ry,n)&&(a--,o.add(s))}}for(let[t,n,r,i]of[[`crates`,34.4,-114.4,.3],[`barrels`,47.6,-114.8,-.4],[`traps`,60.4,-63.2,.2],[`crates`,50.6,-62.5,-.2],[`traps`,76.2,-66,-.1],[`junk`,86.5,-66.5,.3],[`barrels`,42.2,-67.8,.5],[`crates`,96.8,-62.8,-.1]])for(let a=0;a<8;a++){let o=n+(e()-.5)*a*.6,s=r+(e()-.5)*a*.6;if(this._group(t,o,s,i,null))break}}_underHut(e){let t=this.rand,n=this.ground,r=e=>e.tag===`hutFloor`,i=[`traps`,`floats`,`crates`,`oars`,`coil`],a=0;for(let o=0;o<40&&a<4;o++){let o=(t()-.5)*e.hx*1.5,s=(t()-.5)*e.hz*1.5,[c,l]=this._hw(e,o,s),u=i[a%i.length],d=u===`oars`?1.2:.55;if(!this.clear(c,l,d,{ignore:r,path:.1}))continue;let f=n(c,l);if(u===`traps`)this.inst.add(`trap`,c,f-.02,l,e.ry+(t()-.5)*.3,this._tone()),t()<.7&&this.inst.add(`trap`,c+.03,f+.29,l,e.ry+(t()-.5)*.3,this._tone()),this.addBox(c,f+.3,l,.48,.3,.28,e.ry,`trap`);else if(u===`floats`)for(let e=0;e<4+Math.floor(t()*5);e++)this._float(c+(t()-.5)*.8,l+(t()-.5)*.8);else if(u===`crates`)this.inst.add(`crate`,c,f-.02,l,e.ry+(t()-.5)*.2,this._tone()),this.addBox(c,f+.2,l,.33,.21,.24,e.ry,`crate`);else if(u===`oars`){let r=e.ry+(t()-.5)*.4,i=Math.cos(r),a=Math.sin(r);for(let e of[-.12,.12]){let r=[c-i*1.1+a*e,f+.03,l+a*1.1+i*e],o=[c+i*1.1+a*e,f+.03,l-a*1.1+i*e];r[1]=n(r[0],r[2])+.025,o[1]=n(o[0],o[2])+.012,Ur(this.B,r,o,t(),t()<.5?W(12729134):W(3108776))}}else Cr(this.B,c,f-.01,l,.07,.26+t()*.1,4,t(),t()<.5?q.rope:q.ropeBlue);this.take(c,l,d),this.count(`hut:`+u),a++}}_tone(){let e=this.rand;return[.82+e()*.26,.84+e()*.18,.8+e()*.18]}_float(e,t){vc(this.B,this.ground,e,t,this.rand)}_group(e,t,n,r,i){let a=this.rand,o=this.ground,s=this.B,c={crates:.75,barrels:.75,traps:.8,junk:.9,stones:.8,firewood:.75,boards:1.6}[e]||.8;if(!this.clear(t,n,c,{path:.3})||this.slope(t,n)>.45)return!1;let l=Zs(o,t,n,c*.7);if(l<1.2)return!1;let u=Math.cos(r),d=Math.sin(r),f=(e,r)=>[t+e*u+r*d,n-e*d+r*u];if(e===`crates`){let e=2+Math.floor(a()*3),i=[[-.34,0],[.34,.02],[0,.48],[.66,.5]],s=.4;for(let t=0;t<e;t++){let[e,n]=f(i[t][0]+(a()-.5)*.05,i[t][1]*.45);this.inst.add(`crate`,e,o(e,n)-.02,n,r+(a()-.5)*.15,this._tone())}if(a()<.75){let[e,t]=f((a()-.5)*.3,0);this.inst.add(`crate`,e,l+.38,t,r+(a()-.5)*.4,this._tone()),s=.8,a()<.3&&(this.inst.add(`crate`,e+.02,l+.76,t,r+(a()-.5)*.5,this._tone()),s=1.18)}this.addBox(t,l+s/2,n,.72,s/2,.36,r,`crate`)}else if(e===`barrels`){let e=2+Math.floor(a()*2);for(let t=0;t<e;t++){let[n,r]=f((t-(e-1)/2)*.58+(a()-.5)*.06,(a()-.5)*.12),i=o(n,r);this.inst.add(`barrel`,n,i-.03,r,a()*Pc,[.8+a()*.3,.85+a()*.15,.8+a()*.15]),this.addCyl(n,r,.3,i,i+.9,`barrel`)}if(a()<.4){let[e,t]=f((a()-.5)*.4,.75);if(this.clear(e,t,.5,{path:.3})){let n=o(e,t),i=r+(a()-.5)*.6,s=Math.cos(i)*.44,c=-Math.sin(i)*.44;this.inst.add(`barrel`,e-s,n+.26,t-c,i,[.8,.8,.75],0,-Math.PI/2),this.addBox(e,n+.28,t,.46,.28,.3,i,`barrel`),this.take(e,t,.5)}}}else if(e===`traps`){let e=2+Math.floor(a()*3),i=l-.02;for(let t=0;t<e;t++){let[n,s]=f(t<2?(t-.5)*.96*(e>1):(a()-.5)*.4,0),c=t<2?o(n,s)-.02:i+.31*(t-1);this.inst.add(`trap`,n,c,s,r+(a()-.5)*.2,this._tone())}let c=.3+.31*Math.max(0,e-2);this.addBox(t,l+c/2,n,1,c/2,.3,r,`trap`);for(let e=0;e<1+Math.floor(a()*4);e++){let[e,t]=f((a()-.5)*1.6,.45+a()*.35);this._float(e,t)}if(a()<.6){let[e,t]=f(1.1+a()*.3,.3);this.clear(e,t,.35,{path:.3})&&Cr(s,e,o(e,t)-.01,t,.07,.24+a()*.1,4,a(),a()<.5?q.rope:q.ropeBlue)}}else if(e===`junk`){let[e,t]=f(-.35,.1);fc(s,o,e,t,a),a()<.5&&fc(s,o,e+.02,t,a,{y:o(e,t)+.1,sink:0}),this.addCyl(e,t,.36,l,l+.3,`tyre`);let[n,i]=f(.45,.2);if(jr(s,n,o(n,i)-.01,i,[q.blue,q.white,W(13191738),W(4161365)][Math.floor(a()*4)],a()),a()<.6){let[e,t]=f(.1,-.2);s.pushAt(e,o(e,t),t,r),s.box(`wood`,0,.62,0,.2,1.3,.025,{grain:1,rx:-.22,data:G(a(),.9,a()<.3?.3:0,0),tint:[1,1,1]}),s.pop()}for(let e=0;e<2+Math.floor(a()*3);e++){let[e,t]=f((a()-.5)*1.4,.3+a()*.4),n=.05+a()*.08;Xs(s,o,e,t,n*1.2,n*.7,n,a,{palette:1+a()*.6,sink:.35})}}else if(e===`stones`){let e=5+Math.floor(a()*6);for(let r=0;r<e;r++){let e=a()*Pc,i=Math.sqrt(a())*.55,c=t+Math.cos(e)*i,l=n+Math.sin(e)*i,u=.09+a()*.12,d=(1-i/.55)*.2*(r>2);Xs(s,o,c,l,u*(1+a()*.4),u*.75,u,a,{palette:1.1+a()*.55,sink:.3,angular:.6,y:Zs(o,c,l,u)+d})}this.addCyl(t,n,.5,l,l+.35,`stones`)}else if(e===`firewood`){let[e,t]=f(0,.05);Zr(s,e,o(e,t)-.02,t,r,{range:(e,t)=>e+(t-e)*a(),next:a}),this.addBox(e,l+.3,t-0,.6,.3,.3,r,`woodpile`)}else if(e===`boards`){let[e,t]=f(0,.3),n=bc(s,o,e,t,r+(a()-.5)*.15,a,{len:2+a()*.8});this.addBox(e,l+n.h/2,t,n.L/2,n.h/2,.45,r,`boards`)}return this.take(t,n,c),this.count(`group:`+e,1,t,n),!0}_boatsAndYards(){let e=this.rand,t=this.ground,n=this.B,r=[{at:[27,-62.5],ry:-.25,up:!0,hull:W(5214042),bottom:W(3092271)},{at:[101,-61.5],ry:.6,up:!1,hull:W(15259824),bottom:W(10108976),rz:.22}];for(let i of r)for(let r=0;r<30;r++){let a=i.at[0]+(e()-.5)*r*.5,o=i.at[1]+(e()-.5)*r*.4,s=Math.cos(i.ry),c=Math.sin(i.ry),l=!0;for(let e of[-1.8,-.9,0,.9,1.8])this.clear(a+c*e,o+s*e,.95,{path:.4})||(l=!1);if(!l)continue;let u=t(a,o);if(!(u<1.3)){Gr(n,a,u+(i.up?-.04:.02),o,i.ry,{upsideDown:i.up,seed:e(),hull:i.hull,bottom:i.bottom,trim:q.white,rz:i.rz||0,oars:!i.up}),this.addBox(a,u+.4,o,.72,.45,2,i.ry,`rowboat`);for(let e of[-1.8,-.9,0,.9,1.8])this.take(a+c*e,o+s*e,.95);if(i.up){let r=a+s*1.2,i=o-c*1.2;Ur(n,[r+c*1.2,t(r+c*1.2,i+s*1.2)+.025,i+s*1.2],[r-c*1.1,t(r-c*1.1,i-s*1.1)+.012,i-s*1.1],e(),W(14726720)),this._float(r+.4,i-.3)}this.count(`skiff`,1,a,o);break}}for(let[r,i,a]of[[23.8,-121.2,1.9],[70.5,-125.8,-1.2],[90.5,-143.6,2.6]])for(let o=0;o<16;o++){let s=r+(e()-.5)*o*.5,c=i+(e()-.5)*o*.5;if(!this.clear(s,c,.9,{path:.3})||this.slope(s,c)>.3)continue;let l=Math.cos(a),u=Math.sin(a);yc(n,t,s-l*.2,c+u*.2,a,e),this.addBox(s,t(s,c)+.35,c,.85,.35,.35,a,`wheelbarrow`),this.take(s,c,.9),this.count(`wheelbarrow`,1,s,c);break}for(let r=0;r<20;r++){let i=-6+(e()-.5)*r*.8,a=-64.5+(e()-.5)*r*.5;if(!this.clear(i,a,2.6,{path:.5}))continue;let o=t(i,a);if(!(o<1.5||o>3.5)){for(let r=0;r<9;r++){let o=r/9*Pc+e()*.2,s=.1+e()*.05;Xs(n,t,i+Math.cos(o)*.62,a+Math.sin(o)*.62,s*1.2,s*.8,s,e,{palette:.1+e()*.3,sink:.3,angular:.4})}for(let r=0;r<4;r++)Qs(n,t,i+(e()-.5)*.3,a+(e()-.5)*.3,e()*Pc,.5+e()*.3,.03,e,{tone:[.16,.14,.13],weather:.3,twigs:0});for(let t of[.4+e()*.3,Math.PI+.2+e()*.3]){let n=i+Math.cos(t)*1.75,r=a+Math.sin(t)*1.75,o=this._scanLog(Ec.TRUNK,n,r,-t+Math.PI/2,1+e()*.15,1.1,.2);this._logCollider(n,r,-t+Math.PI/2,o.len,o)}this.take(i,a,2.4),this.firePit=[i,a],this.count(`firePit`,1,i,a);break}}}_beachPoints(e,t,n=1){let r=[],i=this.ground;for(let a=-190;a<190;a+=n)for(let o=-95;o<-20;o+=.5){let s=i(a,o);s<e||s>t||this.sand(a,o)<.55||this.rockM(a,o)>.3||r.push([a+(this.rand()-.5)*n,o+(this.rand()-.5)*.5,s])}return r}_logs(){let e=this.rand;this.ground,this.B;let t=this._beachPoints(1.9,3.2,1);for(let n=t.length-1;n>0;n--){let r=Math.floor(e()*(n+1));[t[n],t[r]]=[t[r],t[n]]}let n=0,r=0;for(let[r,i]of t){if(n>=26)break;let[t,a]=this.downhill(r,i),o=r+t*Fc,s=i+a*Fc,c=2.6+e()*3.8,l=.16+e()*.16,[u,d]=this.downhill(o,s),f=Math.atan2(u,d)+(e()-.5)*.9;if(!this._logClear(o,s,f,c,l+.3,3.5))continue;let p=this._scanLog(Ec.TRUNK,o,s,f,c/Dc[0][0],l/.14,.2+e()*.2);this._logTake(o,s,f,p.len,p.r+.2),this._logCollider(o,s,f,p.len,p),this.log.push([`bigLog`,o,s]),n++}let i=this._beachPoints(1.3,2,1.5);for(let t=i.length-1;t>0;t--){let n=Math.floor(e()*(t+1));[i[t],i[n]]=[i[n],i[t]]}for(let[t,n]of i){if(r>=36)break;let[i,a]=this.downhill(t,n),o=t+i*Fc,s=n+a*Fc,c=1.1+e()*2,l=.06+e()*.08,[u,d]=this.downhill(o,s),f=Math.atan2(u,d)+(e()-.5)*1.4;if(!this._logClear(o,s,f,c,l+.2,1.2))continue;let p=e()<.35?Ec.TRUNK:e()<.5?Ec.BRANCH_A:Ec.BRANCH_B,m=p===Ec.TRUNK?c/Dc[0][0]:1.4+e()*1.6,h=this._scanLog(p,o,s,f,m,p===Ec.TRUNK?l/.14:m*(.8+e()*.3),.15+e()*.2);this._logTake(o,s,f,h.len,h.r+.15),h.r>.1&&this._logCollider(o,s,f,h.len,h),r++}this.count(`logs:big`,n),this.count(`logs:mid`,r)}_scanLog(e,t,n,r,i,a,o){let s=this.ground,c=this.rand,l=Dc[e],u=l[0]*i,d=l[1]*a,f=Math.cos(r),p=-Math.sin(r),m=Zs(s,t-f*u*.3,n-p*u*.3,d*.4),h=Zs(s,t+f*u*.3,n+p*u*.3,d*.4),g=Math.atan2(h-m,u*.6),_=Math.min((m+h)/2,s(t,n)+.05)+d*(.5-o);return this.scanned.push({asset:e,x:t,y:_,z:n,yaw:r,pitch:g,roll:(c()-.5)*.6+(c()<.3?Math.PI:0),sx:i,sy:a,sz:a*(.9+c()*.2),rnd:c()}),{y:_,r:d/2,len:u}}_logClear(e,t,n,r,i,a){let o=Math.cos(n),s=-Math.sin(n);for(let n=-.5;n<=.5;n+=.25){let c=e+o*r*n,l=t+s*r*n;if(this.obs.dist(c,l)<i||this.T.pathDistance(c,l)<i+.3||!this.occ.free(c,l,i+a*(n===0?1:.3)))return!1}return!0}_logTake(e,t,n,r,i){let a=Math.cos(n),o=-Math.sin(n);for(let n=-.5;n<=.5;n+=.25)this.take(e+a*r*n,t+o*r*n,i)}_logCollider(e,t,n,r,i){let a=i.y+i.r,o=this.ground(e,t)-.1;this.addBox(e,(a+o)/2,t,r/2,(a-o)/2,i.r*.95,n,`log`)}_palmLitter(){let e=this.rand,t=this.ground,n=this.B,r=this.vegetation&&this.vegetation.records;if(!r)return;let i=z.village.center;for(let a of r.palms){let r=Math.hypot(a.x-i.x,a.z-i.z);if(r>300)continue;let o=t(a.x,a.z);if(o<.9||o>30||Math.max(this.sand(a.x,a.z),this.pathM(a.x,a.z),+(r<75))<.3)continue;let s=r<160?1:.6,[c,l]=this.downhill(a.x,a.z),u=e()<.6*s?1+Math.floor(e()*e()*5):0;for(let r=0;r<u;r++){let r=Math.atan2(l,c)+(e()-.5)*2.2,i=.45+e()*1.8,o=a.x+Math.cos(r)*i,s=a.z+Math.sin(r)*i;this.clear(o,s,.12,{path:.15,spacing:.9})&&(nc(n,t,o,s,e,{age:e()<.3?e()*.3:.35+e()*.65}),this.take(o,s,.11),this.count(`coconut`))}if(e()<.35*s){let r=e()*Pc,i=.6+e()*1.5,o=a.x+Math.cos(r)*i,s=a.z+Math.sin(r)*i;this.clear(o,s,.1,{path:.15})&&(ac(n,t,o,s,e),this.count(`husk`))}let d=e()<.45*s*s?1+Math.floor(e()*1.5):0;for(let r=0;r<d;r++){let r=e()*Pc,i=2.4+e()*1.6,o=a.x+Math.cos(r)*.5,s=a.z+Math.sin(r)*.5,c=-r+(e()-.5)*.4,l=!0;for(let e of[.3,.6,.95]){let t=o+Math.cos(r)*i*e,n=s+Math.sin(r)*i*e;(this.obs.dist(t,n,e=>e.tag===`palm`)<.3||this.T.pathDistance(t,n)<.4)&&(l=!1)}l&&(lc(n,t,o,s,c,i,e,{dry:.35+e()*.65}),this.count(`frond`,1,o,s))}}}_wrack(){let e=this.rand,t=this.ground;this.B;let n=this.noise,r=[];for(let n=-200;n<200;n+=.5)for(let i=-90;i<-25;i+=.5){let a=n+(e()-.5)*.5,o=i+(e()-.5)*.5,s=t(a,o);s<.3||s>2.6||this.sand(a,o)<.5||this.rockM(a,o)>.35||r.push([a,o,s])}this.wrackPoints=0;for(let[i,a,o]of r){let r=1.5+.22*n.noise(i/19,a/19),s=Math.max(.025,this.slope(i,a)),c=Math.abs(o-r)/s,l=Math.exp(-(c/.9)*(c/.9)),u=2.15+.25*n.noise(i/31+7,a/31),d=Math.abs(o-u)/s,f=Math.exp(-(d/1.6)*(d/1.6))*.6,p=V(-.35,.45,n.noise(i/8.5,a/8.5+3)),m=V(.35,.6,o)*V(1.15,.9,o),h=l*p,g=e();if(h<.02&&f<.02&&m<.02)continue;this.wrackPoints++;let _=[[`conch`,.004*(h+f*.5)],[`scanBranch`,.03*(h+f)],[`twig`,.05*(h+f)],[`coral`,.04*(h+f*.7)+.005*m],[`pumice`,.012*(h+f*.5)],[`shell`,.016*(h+f*.5)+.006*m],[`coconut`,.012*(h+f)],[`husk`,.008*(h+f)],[`rope`,.0045*(l+f)],[`net`,.0012*(l+f)],[`float`,.0022*(l+f)],[`litter`,.0022*(l+f)],[`plank`,.0018*(l+f)],[`stone`,.01*h]],v=0,y=null;for(let[e,t]of _)if(v+=t,g<v){y=e;break}if(!y)continue;let[b,x]=this.downhill(i,a),S=i+b*Fc,C=a+x*Fc;this._wrackItem(y,S,C,t(S,C),e)}}_wrackItem(e,t,n,r,i){let a=this.ground,o=this.B,s={scanBranch:.35,conch:.1,weed:.3,weedFresh:.25,grass:.22,twig:.25,coral:.08,pumice:.06,shell:.05,coconut:.12,husk:.1,rope:.3,net:.7,float:.2,litter:.15,plank:.6,stone:.12}[e];if(this.clear(t,n,s,{path:.2,spacing:e===`weed`||e===`grass`?.55:.8})){switch(e){case`weed`:{let e=.16+i()*i()*.5,[s,c]=this.downhill(t,n),l=Math.atan2(s,-c)+(i()-.5)*.5;oc(o,a,t,n,e,.015+e*.06,i,{dry:Math.min(1,V(1.2,1.9,r)*.7+.25+i()*.25),aspect:1.2+i()*.8,rot:l,strands:1+Math.floor(i()*3)}),this.take(t,n,e*1.3);break}case`weedFresh`:{let e=.1+i()*.2;oc(o,a,t,n,e,.02+e*.1,i,{dry:i()*.15,strands:2}),this.take(t,n,e);break}case`grass`:{let[e,r]=this.downhill(t,n);sc(o,a,t,n,.1+i()*.22,i,{dir:Math.atan2(e,-r)}),this.take(t,n,.2);break}case`twig`:{let e=.3+i()*i()*1.4;Qs(o,a,t,n,i()*Pc,e,.012+i()*.02*e,i,{weather:.9+i()*.1}),this.take(t,n,e*.4);break}case`coral`:dc(o,a,t,n,.07+i()*.12,i),this.take(t,n,.08);break;case`shell`:uc(o,a,t,n,.045+i()*i()*.1,i),this.take(t,n,.05);break;case`scanBranch`:{let e=i()<.5?Ec.BRANCH_A:Ec.BRANCH_B,r=.6+i()*1.2,[a,o]=this.downhill(t,n);this._scanLog(e,t,n,Math.atan2(a,o)+(i()-.5)*2,r,r*(.8+i()*.3),.15+i()*.2),this.take(t,n,.3*r);break}case`conch`:{let e=.8+i()*.5,r=Dc[Ec.SHELL],o=a(t,n)+r[1]*e*.3;this.scanned.push({asset:Ec.SHELL,x:t,y:o,z:n,yaw:i()*Pc,pitch:(i()-.5)*.4,roll:i()<.3?Math.PI:(i()-.5)*.4,sx:e,sy:e,sz:e,rnd:i()}),this.take(t,n,.1);break}case`pumice`:{let e=.025+i()*.045;Xs(o,a,t,n,e*1.25,e*.8,e,i,{palette:.6+i()*.08,sink:.25,tint:[1.08,1.06,1.02]}),this.take(t,n,e);break}case`coconut`:nc(o,a,t,n,i,{age:.4+i()*.6}),this.take(t,n,.12);break;case`husk`:ac(o,a,t,n,i),this.take(t,n,.1);break;case`rope`:hc(o,a,t,n,i,{tangle:i()<.3}),this.take(t,n,.3);break;case`net`:gc(o,a,t,n,i),this.take(t,n,.7);break;case`float`:this._float(t,n),this.take(t,n,.2);break;case`litter`:(i()<.55?pc:mc)(o,a,t,n,i),this.take(t,n,.15);break;case`plank`:{let e=.6+i()*1.4;$s(o,a,t,n,i()*Pc,e,.1+i()*.12,.02+i()*.015,i,{paint:i()<.35?.2+i()*.3:0,tint:i()<.35?[W(6143152),W(15502198),W(9224928),W(15781756)][Math.floor(i()*4)]:void 0}),this.take(t,n,e*.45);break}case`stone`:{let e=.05+i()*.09;Xs(o,a,t,n,e*1.2,e*.65,e,i,{palette:.3+i()*.6,sink:.35}),this.take(t,n,e);break}}this.count(`wrack:`+e,1,t,n)}}_coves(){let e=this.rand,t=this.ground,n=this.B,r=this.noise,i=z.village.center,a=0;for(let o=-200;o<330;o+=1.2)for(let s=-520;s<520;s+=1.2){let c=s+(e()-.5)*1.2,l=o+(e()-.5)*1.2,u=t(c,l);if(u<-.35||u>2.6)continue;let d=this.rockM(c,l);if(d<.3)continue;let f=this.slope(c,l);if(f>.55)continue;let p=Math.hypot(c-i.x,l-i.z),m=p<260?1:.3,h=.2*V(-.1,.5,r.noise(c/7,l/7+11))*m*V(.3,.6,d)*(1-f)*(p<320);if(e()>h)continue;let g=.1+e()*e()*.34;this.clear(c,l,g*1.1,{path:.2,spacing:.9})&&(Xs(n,t,c,l,g*(1+e()*.5),g*(.55+e()*.3),g,e,{palette:.05+e()*.45,sink:.3,tilt:.5,angular:e()*.5,detail:+(p<200)}),this.take(c,l,g),this.rockSpots.push([c,l,g]),a%10==0&&this.log.push([`cove`,c,l]),a++)}this.count(`coveStones`,a)}_mask(){let e=this.T,t=1024,n=e.size/t,r=new Uint8Array(t*t*4),i=this.noise,a=e.res,o=e.heights,s=Math.round(n/e.texel),c=z.village.center;for(let l=0;l<t;l++){let u=e.origin+(l+.5)*n,d=Math.min(a-1,l*s);for(let f=0;f<t;f++){let p=Math.min(a-1,f*s),m=d*a+p,h=o[m];if(h<-.6||h>45)continue;let g=e.origin+(f+.5)*n,_=e.sand[m]/255,v=e.rock[m],y=e.path?e.path[m]/255:0,b=i.noise(g/9,u/9),x=i.noise(g/3.1+5,u/3.1),S=V(1.05,1.35,h)*V(2.3,1.8,h)*V(.4,.7,_),C=V(.3,.6,h)*V(1.2,.95,h)*_,w=V(2,2.6,h)*_*(1-V(6,10,h)),T=V(-.4,.1,h)*V(3.5,2.2,h),E=V(120,70,Math.hypot(g-c.x,u-c.z))*V(1.5,2.5,h)*(1-_*.6),D=S*(.25+.45*V(-.3,.5,b))+C*.12+w*.06*V(.2,.7,x);D+=T*V(.25,.5,v)*.6,D+=y*.45*V(1,2,h),D+=E*.12*V(0,.6,x);let O=T*V(.3,.6,v)*(.35+.5*V(-.4,.4,b));O+=S*.06+y*.08*V(1.5,2.5,h)+E*.05;let k=S*(.35+.5*V(-.2,.6,x))+C*.25+w*.08;k+=T*V(.25,.5,v)*.1;let A=Math.max(0,Math.min(1,.22+_*.5-v*.35+x*.12+E*.1)),j=(l*t+f)*4;r[j]=Math.min(255,D*255),r[j+1]=Math.min(255,O*255),r[j+2]=Math.min(255,k*255),r[j+3]=A*255}}let l=(i,a,o,s,c)=>{let l=Math.floor((i-o-e.origin)/n),u=Math.floor((i+o-e.origin)/n),d=Math.floor((a-o-e.origin)/n),f=Math.floor((a+o-e.origin)/n);for(let p=Math.max(0,d);p<=Math.min(1023,f);p++)for(let d=Math.max(0,l);d<=Math.min(1023,u);d++){let l=e.origin+(d+.5)*n,u=e.origin+(p+.5)*n,f=V(o,o*.4,Math.hypot(l-i,u-a)),m=(p*t+d)*4;r[m]=Math.min(255,r[m]+s*f*255),r[m+1]=Math.min(255,r[m+1]+c*f*255)}};if(this.rocks)for(let e of this.rocks.instances)e.y<4&&e.y>-1.5&&e.size>.5&&l(e.x,e.z,e.size*2.2+1,.25,.35);for(let[e,t,n]of this.rockSpots)l(e,t,n*4+.6,.15,.1);this.mask={data:r,res:t,texel:n}}},Vc=`tint`,Hc=`vdata`,Uc=new We({name:`debrisStone`,deps:[s],code:`
fn debrisHashS( s: f32, k: f32 ) -> f32 { return fract( sin( s * 91.345 + k ) * 47453.5453 ); }

struct DebrisStone {
	albedo: vec3f,
	rough: f32,
	hd: f32,
};

// Stone surface shared with the pebble field.
fn debrisStoneSurface( T: vec4f, N: vec3f, pal: f32, style: f32, seed: f32, tile: f32 ) -> DebrisStone {
	let basalt = ${H(.15,.145,.14)}; let grey = ${H(.4,.38,.35)};
	let lime = ${H(.76,.72,.63)}; let ochre = ${H(.55,.4,.28)};
	var col = mix( basalt, grey, smoothstep( 0.12, 0.42, pal ) );
	col = mix( col, lime, smoothstep( 0.5, 0.72, pal ) );
	col = mix( col, ochre, smoothstep( 0.88, 0.97, pal ) );
	// per stone tone, speckles and pits, soft blotches
	col = col * ( debrisHashS( seed, 1.7 ) * 0.3 + 0.85 );
	col = col * ( ( T.b - 0.5 ) * 0.5 + 1.0 ) * ( ( T.a - 0.5 ) * 0.6 + 1.0 );
	let pits = smoothstep( 0.62, 0.85, T.b ) * smoothstep( 0.45, 0.8, pal );
	col = mix( col, col * 0.55, pits * 0.6 );
	// quartz veins / bands in a few of the dark stones
	let vein = smoothstep( 0.03, 0.0, abs( fract( T.a * 7.0 + seed * 3.0 ) - 0.5 ) ) * step( debrisHashS( seed, 5.1 ), 0.25 ) * ( 1.0 - smoothstep( 0.3, 0.5, pal ) );
	col = mix( col, ${H(.7,.68,.62)}, vein * 0.7 );
	var rough = 0.74 + T.b * 0.12 - smoothstep( 0.0, 0.3, pal ) * 0.0;
	// field / wall stones: lichen crusts on the upper faces, soil at the bottom
	let s1 = step( 0.5, style ) * step( style, 1.5 );
	let lichen = smoothstep( 0.55, 0.68, T.a + N.y * 0.18 + debrisHashS( seed, 2.3 ) * 0.15 ) * s1;
	let lichenCol = mix( ${H(.62,.64,.55)}, ${H(.72,.52,.2)}, step( 0.72, T.g ) );
	col = mix( col, lichenCol, lichen * 0.75 );
	col = mix( col, col * 0.62, smoothstep( 0.2, -0.6, N.y ) * s1 );
	// whitewashed stones: lime wash, worn through on edges and blotches
	let s2 = step( 1.5, style );
	let wash = smoothstep( 0.5, 0.58, T.a + ( T.r - 0.45 ) * 0.4 + debrisHashS( seed, 6.6 ) * 0.12 ) * s2;
	col = mix( col, ${H(.8,.79,.75)} * ( T.b * 0.14 + 0.86 ) * ( ( T.a - 0.5 ) * 0.3 + 1.0 ), wash );
	rough = mix( rough, 0.93, wash );
	var o: DebrisStone;
	o.albedo = col;
	o.rough = rough;
	o.hd = ( T.r * 0.6 + T.b * 0.3 ) * tile * mix( 0.06, 0.02, wash );
	return o;
}
`}),Wc=`
	let seed = in.vs.vData.x; let kind = in.vs.vData.y; let prm = in.vs.vData.z; let size = in.vs.vData.w;
	let p = in.P;
	// ---- distance fade: small items dissolve (Bayer screen-door, see LODFade) far away
	let fadeEnd = clamp( size * 650.0, 22.0, 450.0 );
	if ( ! lodFadeVisible( in.pixel, 1.0 - smoothstep( fadeEnd * 0.7, fadeEnd, length( p - frame.cameraPos ) ), false ) ) { discard; }
	let N = in.N;
	let uv0 = in.uv;
	let isStone = kind < 0.5;
	let isCoral = kind > 3.5 && kind < 4.5;
	let isWeed = kind > 1.5 && kind < 2.5;
	let isShell = kind > 2.5 && kind < 3.5;
	let isFrond = kind > 4.5 && kind < 5.5;
	let isDrift = kind > 5.5;
	let triK = isStone || isCoral;

	// ---- texture coordinates per kind (all three samples in uniform control flow)
	let tile = select( clamp( size * 1.1, 0.07, 0.9 ), 0.07, isCoral );
	let so = vec2f( debrisHashS( seed, 3.1 ), debrisHashS( seed, 7.9 ) );
	// fibre-aligned (coconut / frond), world xz (weed), shell uvs
	let fibA = select( select( vec2f( uv0.x * 3.0, uv0.y * 26.0 ), vec2f( uv0.x * 1.1, uv0.y * 45.0 ), isFrond ), vec2f( uv0.x * 0.3, uv0.y * 5.5 ), isDrift );
	let uvA0 = select( select( fibA, uv0 * vec2f( 0.5, 0.16 ), isShell ), p.xz / 0.42, isWeed );
	let uvB0 = select( select( uv0 * 1.3, vec2f( uv0.x * 1.4, uv0.y * 21.0 ), isDrift ), p.xz / 0.11 + 0.3, isWeed );
	let uvC0 = select( select( select( uv0 * 8.0, vec2f( uv0.x * 0.09, uv0.y * 0.9 ), isDrift ), vec2f( uv0.x * 5.0, uv0.y * 80.0 ), isFrond ), p.xz / 1.4, isWeed );
	let uvA = select( uvA0 + so, p.zy / tile, triK );
	let uvB = select( uvB0 + so.yx, p.xz / tile + 0.37, triK );
	let uvC = select( uvC0 + so * 2.0, p.xy / tile + 0.71, triK );
	let A = textureSample( terrainDetailTex, smpAniso4Repeat, uvA );
	let B = textureSample( terrainDetailTex, smpAniso4Repeat, uvB );
	let Cc = textureSample( terrainDetailTex, smpAniso4Repeat, uvC );
	let w = terrainTriWeights( N );
	let T3 = A * w.x + B * w.y + Cc * w.z;

	var col = vec3f( 0.5 );
	var rough = 0.8;
	var hd = 0.0;

	if ( isStone ) {

		let S = debrisStoneSurface( T3, N, fract( prm ), floor( prm ), seed, tile );
		col = S.albedo;
		rough = S.rough;
		hd = S.hd;

	} else if ( kind < 1.5 ) {

		// coconut: fibrous husk; green -> brown -> grey with age; split husk pieces show the
		// paler, coarser fibre
		let age = min( prm, 1.0 );
		let inner = step( 1.5, prm );
		var c = mix( ${H(.4,.42,.12)}, ${H(.37,.23,.11)}, smoothstep( 0.18, 0.55, age ) );
		c = mix( c, ${H(.36,.32,.27)}, smoothstep( 0.7, 0.95, age ) );
		c = mix( c, ${H(.52,.37,.21)}, inner );
		let fib = A.a * 0.7 + Cc.b * 0.3;
		c = c * ( ( fib - 0.5 ) * mix( 0.9, 1.4, inner ) + 1.0 );
		c = mix( c, c * 0.62, smoothstep( 0.55, 0.78, B.g ) * 0.7 );
		// the three germination pores / calyx at the stem end: dark
		col = c;
		rough = mix( 0.62, 0.86, max( smoothstep( 0.2, 0.6, age ), inner ) ) + fib * 0.08;
		hd = ( fib * 0.004 + Cc.b * 0.0015 ) * ( inner + 1.0 );

	} else if ( isWeed ) {

		// sargassum / seagrass wrack: golden and olive when fresh (wet sheen, air bladders),
		// drying to brittle black with bleached tips
		let dry = prm;
		var c = mix( ${H(.46,.3,.08)}, ${H(.26,.22,.08)}, smoothstep( 0.35, 0.7, Cc.a ) );
		c = mix( c, ${H(.12,.08,.04)}, smoothstep( 0.5, 0.7, A.a + ( Cc.a - 0.5 ) * 0.6 ) * 0.6 );
		c = mix( c, ${H(.075,.06,.045)}, smoothstep( 0.25, 0.75, dry ) );
		c = mix( c, ${H(.42,.38,.29)}, smoothstep( 0.62, 0.78, Cc.a + A.g * 0.2 ) * smoothstep( 0.5, 1.0, dry ) * 0.55 );
		let leaf = A.g;
		c = c * ( ( leaf - 0.4 ) * 0.8 + 1.0 );
		let bladder = smoothstep( 0.72, 0.82, B.b ) * ( 1.0 - dry );
		c = mix( c, ${H(.62,.5,.16)}, bladder * 0.6 );
		col = c;
		rough = mix( 0.55, 0.88, smoothstep( 0.2, 0.7, dry ) ) - bladder * 0.12;
		hd = leaf * 0.012 + B.b * 0.004 + bladder * 0.004 + Cc.a * 0.01;

	} else if ( isShell ) {

		// shells: ribbed cups with growth bands; turban shells with spiral bands
		let turban = step( 1.0, prm );
		let hue = fract( prm );
		var base = mix( ${H(.92,.9,.84)}, ${H(.9,.8,.62)}, smoothstep( 0.3, 0.5, hue ) );
		base = mix( base, ${H(.9,.64,.6)}, smoothstep( 0.62, 0.72, hue ) );
		base = mix( base, ${H(.8,.52,.3)}, smoothstep( 0.85, 0.95, hue ) );
		let dark = mix( ${H(.5,.32,.2)}, ${H(.35,.3,.32)}, step( 0.5, debrisHashS( seed, 4.4 ) ) );
		let ribs = sin( uv0.y * 19.0 ) * 0.5 + 0.5;
		let growth = sin( uv0.x * 38.0 + A.a * 6.0 ) * 0.5 + 0.5;
		let spiral = sin( uv0.x * 22.0 + uv0.y * 1.0 + A.a * 4.0 ) * 0.5 + 0.5;
		let bandK = mix( smoothstep( 0.6, 0.9, growth ) * 0.35 * step( 0.4, debrisHashS( seed, 8.8 ) ), smoothstep( 0.45, 0.75, spiral ) * 0.75, turban );
		var c = mix( base, dark, bandK );
		c = c * ( ribs * 0.12 + 0.92 ) * ( ( B.a - 0.5 ) * 0.2 + 1.0 );
		col = c;
		rough = 0.42 + A.b * 0.2;
		hd = mix( ribs * 0.0012, spiral * 0.0015, turban );

	} else if ( isCoral ) {

		// bleached coral rubble: porous (polyp cups), stained grey / algae in the older pieces;
		// coral heads: meandering grooves
		let head = step( 2.0, prm );
		let bleach = max( fract( prm ), step( 0.999, prm ) );
		let pit = smoothstep( 0.55, 0.82, T3.b );
		var c = mix( ${H(.5,.48,.42)}, ${H(.88,.86,.8)}, bleach );
		c = mix( c, ${H(.4,.42,.3)}, smoothstep( 0.6, 0.75, T3.a ) * ( 1.0 - bleach ) * 0.6 );
		let groove = ( 1.0 - smoothstep( 0.2, 0.34, T3.r ) ) * head;
		c = c * ( 1.0 - pit * 0.35 ) * ( 1.0 - groove * 0.4 );
		col = c;
		rough = 0.88;
		hd = pit * -0.0012 - groove * 0.004 + T3.a * 0.002;

	} else if ( isDrift ) {

		// driftwood: sun-bleached silver-grey with warmer, less weathered patches; open grain
		// (dark wavy lines along the wood), deep checks, flaking bark remnants in the grooves
		let bark = prm;
		let lines = smoothstep( 0.06, 0.0, abs( fract( A.a * 3.0 + Cc.a ) - 0.5 ) );
		let crack = smoothstep( 0.03, 0.0, abs( B.a - 0.5 ) ) * smoothstep( 0.35, 0.65, A.r );
		var c = mix( ${H(.63,.61,.57)}, ${H(.83,.81,.77)}, smoothstep( 0.3, 0.7, Cc.a + ( A.a - 0.5 ) * 0.5 ) );
		c = mix( c, ${H(.66,.57,.46)}, smoothstep( 0.6, 0.8, Cc.g ) * 0.45 );
		c = c * ( ( B.a - 0.5 ) * 0.5 + 1.0 ) * ( 1.0 - lines * 0.45 ) * ( 1.0 - crack * 0.75 );
		let barkM = smoothstep( 0.68, 0.72, Cc.g + ( B.g - 0.5 ) * 0.25 ) * step( 0.5, bark );
		c = mix( c, mix( ${H(.14,.1,.07)}, ${H(.27,.19,.12)}, A.a ), barkM );
		col = c;
		rough = 0.8 + crack * 0.12 - barkM * 0.08;
		hd = A.a * 0.004 + B.a * 0.0015 - lines * 0.0015 - crack * 0.004 + barkM * 0.0025;

	} else {

		// dry palm frond: parallel veins, olive-yellow drying to straw, brown and grey
		let dry = prm;
		var c = mix( ${H(.44,.42,.17)}, ${H(.6,.5,.3)}, smoothstep( 0.1, 0.45, dry ) );
		c = mix( c, ${H(.33,.24,.15)}, smoothstep( 0.45, 0.8, dry ) * ( B.g * 0.6 + 0.4 ) );
		c = mix( c, ${H(.46,.42,.36)}, smoothstep( 0.8, 1.0, dry ) * Cc.a );
		let veins = A.a * 0.6 + Cc.a * 0.4;
		c = c * ( ( veins - 0.5 ) * 0.7 + 1.0 );
		col = c;
		rough = 0.66 + dry * 0.2;
		hd = veins * 0.0015;

	}

	// ---- ground contact: occlusion and a dusting of sand on the lower parts; wet near the sea
	let ground = terrainHeightAt( p.xz );
	let above = p.y - ground;
	let contact = 1.0 - smoothstep( 0.0, max( size * 0.32, 0.012 ), above );
	let sandy = smoothstep( 0.6, 1.6, ground ) * ( 1.0 - select( 0.0, 1.0, isWeed ) );
	let sandDust = contact * sandy * smoothstep( 0.4, 0.7, T3.a + contact * 0.3 );
	col = mix( col * in.vs.vTint, ${H(.78,.7,.56)}, sandDust * 0.55 );
	let wet = 1.0 - smoothstep( 0.35, 0.9, p.y );
	col = col * ( 1.0 - wet * 0.4 );
	s.albedo = col;
	s.roughness = clamp( mix( rough, 0.28, wet * 0.8 ) + sandDust * 0.1, 0.05, 1.0 );
	s.ao = sat( 1.0 - contact * 0.45 );
	hd = hd + sandDust * 0.0015;
	// (derivatives of hd after the branches: every pixel of the quad reaches this point)
	s.normal = terrainPerturbNormal( p, N, hd, 1.0 );
`;function Gc(t,{sunShadow:n=!0}={}){return e({name:`DebrisNature`,roughness:.8,metalness:0,underwaterLighting:`lite`,modules:[s,Ne,Yt(),t.module,Uc,...n?[t.sunModulationModule]:[]],defines:n?{MATERIAL_SUN_MODULATION:1}:{},appliesHillShadow:n,attributes:{[Vc]:`vec3f`,[Hc]:`vec4f`},varyings:{vTint:`vec3f`,vData:`vec4f`},vertex:`\to.vTint = v.${Vc};\n\to.vData = v.${Hc};\n`,surface:Wc})}var Kc=[8,15],qc=[15,24],Jc=240,Yc=18;function Xc(e,t,n,r=12){let i=[];for(let a=0;a<t;a++){let t=null,o=-1;for(let s=0;s<(a===0?1:r);s++){let r=e()*n,a=e()*n,s=1/0;for(let e of i){let t=Math.abs(e[0]-r),i=Math.abs(e[1]-a);t=Math.min(t,n-t),i=Math.min(i,n-i),s=Math.min(s,t*t+i*i)}s>o&&(o=s,t=[r,a])}i.push(t)}return i}function Zc(e){let t=[0,.3,0],n=[];for(let n=0;n<6;n++){let r=(n+(e*7+n*3)%5*.12)/6*Math.PI*2,i=.65+(e*13+n*7)%9/9*.45;t.push(Math.cos(r)*i,0,Math.sin(r)*i)}for(let e=0;e<6;e++)n.push(0,1+(e+1)%6,1+e);let r=Array(t.length).fill(0);for(let e=0;e<n.length;e+=3){let i=n[e]*3,a=n[e+1]*3,o=n[e+2]*3,s=t[a]-t[i],c=t[a+1]-t[i+1],l=t[a+2]-t[i+2],u=t[o]-t[i],d=t[o+1]-t[i+1],f=t[o+2]-t[i+2],p=c*f-l*d,m=l*u-s*f,h=s*d-c*u;for(let e of[i,a,o])r[e]+=p,r[e+1]+=m,r[e+2]+=h}for(let e=0;e<r.length;e+=3){r[e+1]<0&&(r[e]=-r[e],r[e+1]=-r[e+1],r[e+2]=-r[e+2]),r[e+1]+=.6;let t=Math.hypot(r[e],r[e+1],r[e+2]);r[e]/=t,r[e+1]/=t,r[e+2]/=t}for(let e=0;e<n.length;e+=3){let r=n[e]*3,i=n[e+1]*3,a=n[e+2]*3,o=t[i]-t[r],s=t[i+2]-t[r+2],c=t[a]-t[r],l=t[a+2]-t[r+2];if(s*c-o*l<0){let t=n[e+1];n[e+1]=n[e+2],n[e+2]=t}}return{p:t,n:r,idx:n}}function Qc(){let e=1234567,t=()=>(e=e*16807%2147483647,(e-1)/2147483646),n=Xc(t,212,4),r=[],i=[],o=[],s=[];for(let e=0;e<n.length;e++){let a=e<Yc?1:e<62?2:0,c=a===2?Zc(e%7):a===1?Ys(30+e%6,1,e%2?.5:.05):Ys(20+e%7,0,e%3==0?.8:.1),l=r.length/3;for(let e=0;e<c.p.length;e++)r.push(c.p[e]);for(let e=0;e<c.n.length;e++)i.push(c.n[e]);for(let r=0;r<c.p.length/3;r++)o.push(n[e][0],n[e][1],t(),a);for(let e=0;e<c.idx.length;e++)s.push(l+c.idx[e])}let c=new w;return c.setAttribute(`position`,new a(r,3)),c.setAttribute(`normal`,new a(i,3)),c.setAttribute(`aSlot`,new a(o,4)),c.setIndex(new m(s,1)),c}var $c=new We({name:`debrisPebble`,code:`fn pebHash12( p: vec2f ) -> f32 { return fract( sin( dot( p, vec2f( 127.1, 311.7 ) ) ) * 43758.5453 ); }`}),el=class{constructor({terrain:e,gpu:t,mask:n}){this.terrain=e,this.gpu=t;let i=e;this.maskTex=new r({label:`debrisPebbleMask`,width:n.res,height:n.res,format:`rgba8unorm`,usage:[`sample`,`copyDst`],data:n.data});let a=Math.ceil(i.size/4);this.cellsPerSide=a,this.cellFlags=new Uint8Array(a*a),this.cellMinY=new Float32Array(a*a),this.cellMaxY=new Float32Array(a*a);let o=4/n.texel,s=4/i.texel,c=0;for(let e=0;e<a;e++)for(let t=0;t<a;t++){let r=0,l=Math.max(0,Math.floor(t*o)-1),u=Math.min(n.res-1,Math.ceil((t+1)*o)),d=Math.max(0,Math.floor(e*o)-1),f=Math.min(n.res-1,Math.ceil((e+1)*o));for(let e=d;e<=f&&!r;e++)for(let t=l;t<=u;t++){let i=(e*n.res+t)*4;if(n.data[i]>6||n.data[i+1]>6||n.data[i+2]>6){r=1;break}}let p=e*a+t;if(this.cellFlags[p]=r,!r)continue;c++;let m=1/0,h=-1/0,g=Math.max(0,Math.floor(t*s)-1),_=Math.min(i.res-1,Math.ceil((t+1)*s)),v=Math.max(0,Math.floor(e*s)-1),y=Math.min(i.res-1,Math.ceil((e+1)*s));for(let e=v;e<=y;e++)for(let t=g;t<=_;t++){let n=i.heights[e*i.res+t];n<m&&(m=n),n>h&&(h=n)}this.cellMinY[p]=m,this.cellMaxY[p]=h}this.occupiedCells=c;let l=Qc();this.patchTris=l.index.count/3,this.arr=new Float32Array(960),this.attr=new re(this.arr,4),this.attr.setUsage(Pe),l.setAttribute(`iCell`,this.attr),l.instanceCount=0,this.geometry=l,this.material=this._createMaterial(),this.mesh=new v(l,this.material),this.mesh.name=`debris-pebbles`,this.mesh.frustumCulled=!1,this.mesh.castShadow=!1,this.mesh.receiveShadow=!0,this.mesh.matrixAutoUpdate=!1,this.mesh.staticVelocity=!0,this.count=0,this._frustum=new _e,this._mat=new Ie,this._box=new Oe,this._last=new Float64Array(8).fill(NaN)}_createMaterial(){let t=this.gpu,n=e=>Number(e).toFixed(1);return e({name:`DebrisPebbles`,roughness:.8,metalness:0,underwaterLighting:`lite`,modules:[s,Yt(),t.module,t.sunModulationModule,Uc,$c],defines:{MATERIAL_SUN_MODULATION:1},appliesHillShadow:!0,textures:{debrisPebbleMask:this.maskTex},attributes:{iCell:`vec4f`,aSlot:`vec4f`},varyings:{vPebble:`vec4f`},vertex:`
	let cell = v.iCell.xy;
	let slot = v.aSlot;
	let P = v.position;
	let N = v.normal;
	let xz = cell + slot.xy;
	let m = textureSampleLevel( debrisPebbleMask, smpLinearClamp, terrainUvOf( xz ), 0.0 );
	let ptype = slot.w;
	let isSmall = ptype < 0.5;
	let isCob = ptype > 0.5 && ptype < 1.5;
	let isChip = ptype > 1.5;
	let dens = select( select( m.z, m.y, isCob ), m.x, isSmall );
	let h1 = pebHash12( xz * 1.37 + 0.51 );
	let h2 = pebHash12( xz * 2.11 + 7.3 );
	let h3 = pebHash12( xz * 3.7 + 1.1 );
	let h4 = pebHash12( xz * 5.3 + 2.9 );
	let h5 = pebHash12( xz * 8.9 + 4.7 );
	let present = step( h1, dens );
	let d = length( xz - frame.cameraPos.xz );
	let fade = 1.0 - smoothstep( select( ${n(Kc[0])}, ${n(qc[0])}, isCob ), select( ${n(Kc[1])}, ${n(qc[1])}, isCob ), d + h4 * 2.5 );
	// size: denser patches have more but slightly smaller stones
	let r = select( select( mix( 0.008, 0.022, h2 ), mix( 0.03, 0.09, h2 * h2 ), isCob ), mix( 0.007, 0.024, h2 * h2 ), isSmall ) * ( 1.15 - dens * 0.3 );
	let sc = vec3f( r * mix( 1.0, 1.55, h3 ), r * select( mix( 0.42, 0.8, h4 ), 0.28, isChip ), r );
	let k = present * fade;
	// tilt about the local x axis (the stones don't all lie flat), then yaw
	let tilt = ( h5 - 0.5 ) * select( 0.9, 0.5, isChip );
	let ct = cos( tilt ); let st = sin( tilt );
	let q0 = P * sc * k;
	let q = vec3f( q0.x, q0.y * ct - q0.z * st, q0.y * st + q0.z * ct );
	let yaw = h3 * 6.2832;
	let c = cos( yaw ); let s = sin( yaw );
	let gy = terrainHeightAt( xz );
	let lift = sc.y * select( 0.15, 0.35, isChip ) * k;
	let n0 = N / sc;
	let nl = vec3f( n0.x, n0.y * ct - n0.z * st, n0.y * st + n0.z * ct );
	v.normal = normalize( vec3f( nl.x * c + nl.z * s, nl.y, nl.z * c - nl.x * s ) );
	// palette: dark basalt / grey / pale coral limestone in proportions set by the region
	// (mask alpha: 0 rocky shore .. 1 white coral beach)
	let dark = mix( 0.72, 0.24, m.w ); let grey = mix( 0.26, 0.3, m.w );
	let pal = select( select( mix( 0.6, 0.97, h2 ), mix( 0.32, 0.56, h2 ), h4 < dark + grey ), mix( 0.02, 0.3, h2 ), h4 < dark );
	o.vPebble = vec4f( ptype, pal, h2 + h3, r );
	v.position = vec3f( xz.x + q.x * c + q.z * s, gy + lift + q.y, xz.y + q.z * c - q.x * s );
`,surface:`
	let p = in.P;
	let N = in.N;
	let ptype = in.vs.vPebble.x; let pal = in.vs.vPebble.y; let seed = in.vs.vPebble.z; let r = in.vs.vPebble.w;
	let isChip = step( 1.5, ptype );
	let tile = clamp( r * 4.0, 0.03, 0.3 );
	let w = terrainTriWeights( N );
	let A = textureSample( terrainDetailTex, smpAniso4Repeat, p.zy / tile );
	let B = textureSample( terrainDetailTex, smpAniso4Repeat, p.xz / tile + 0.37 );
	let Cc = textureSample( terrainDetailTex, smpAniso4Repeat, p.xy / tile + 0.71 );
	let T3 = A * w.x + B * w.y + Cc * w.z;
	let S = debrisStoneSurface( T3, N, pal, 0.0, seed, tile );
	// shell and coral grit: white / cream / pink chips with growth bands
	let hue = fract( seed * 7.13 );
	var chip = mix( ${H(.94,.92,.88)}, ${H(.86,.74,.56)}, smoothstep( 0.3, 0.45, hue ) );
	chip = mix( chip, ${H(.9,.6,.56)}, smoothstep( 0.58, 0.66, hue ) );
	chip = mix( chip, ${H(.58,.4,.28)}, smoothstep( 0.76, 0.82, hue ) );
	chip = mix( chip, ${H(.36,.33,.4)}, smoothstep( 0.9, 0.95, hue ) );
	chip = chip * ( ( T3.a - 0.5 ) * 0.5 + 1.0 ) * ( sin( ( p.x + p.z ) * 900.0 ) * 0.06 + 0.97 );
	// sea glass among the grit (frosted green / brown / white, glinting) and pumice among the
	// pebbles (pale, porous)
	let glass = step( 0.955, fract( seed * 3.71 ) ) * isChip;
	let gh = fract( seed * 13.3 );
	let glassC = select( select( ${H(.8,.84,.82)}, ${H(.52,.34,.18)}, gh < 0.75 ), ${H(.42,.62,.45)}, gh < 0.45 );
	chip = mix( chip, glassC, glass );
	let pumice = step( 0.93, fract( seed * 5.17 ) ) * ( 1.0 - isChip );
	let pumiceC = ${H(.66,.64,.6)} * ( 1.0 - smoothstep( 0.55, 0.8, T3.b ) * 0.45 );
	var col = mix( mix( S.albedo, pumiceC, pumice ), chip, isChip );
	var rough = mix( mix( S.rough, 0.95, pumice ), mix( 0.5, 0.12, glass ), isChip );
	// wet near the sea, dusted with sand where they touch the ground
	let ground = terrainHeightAt( p.xz );
	let contact = 1.0 - smoothstep( 0.0, max( r * 0.7, 0.006 ), p.y - ground );
	let wet = 1.0 - smoothstep( 0.4, 1.0, p.y );
	col = mix( col, ${H(.78,.7,.56)}, contact * smoothstep( 0.8, 1.6, ground ) * 0.35 );
	col = col * ( 1.0 - wet * 0.45 );
	rough = mix( rough, 0.22, wet * 0.85 );
	s.albedo = col;
	s.roughness = clamp( rough, 0.05, 1.0 );
	s.ao = sat( 1.0 - contact * 0.5 );
	s.normal = terrainPerturbNormal( p, N, S.hd * ( 1.0 - isChip ), 1.0 );
`})}update(e){let t=e.matrixWorld.elements,n=this._last,r=e.projectionMatrix.elements;if(Math.abs(t[12]-n[0])<.05&&Math.abs(t[13]-n[1])<.05&&Math.abs(t[14]-n[2])<.05&&Math.abs(t[8]-n[3])<.001&&Math.abs(t[9]-n[4])<.001&&Math.abs(t[10]-n[5])<.001&&r[0]===n[6]&&r[5]===n[7])return!1;n[0]=t[12],n[1]=t[13],n[2]=t[14],n[3]=t[8],n[4]=t[9],n[5]=t[10],n[6]=r[0],n[7]=r[5],this._mat.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(this._mat,e.coordinateSystem,e.reversedDepth);let i=t[12],a=t[13],o=t[14],s=this.terrain,c=this.cellsPerSide,l=0;if(a-s.heightAt(i,o)<25){let e=Math.max(0,Math.floor((i-25-s.origin)/4)),t=Math.min(c-1,Math.floor((i+25-s.origin)/4)),n=Math.max(0,Math.floor((o-25-s.origin)/4)),r=Math.min(c-1,Math.floor((o+25-s.origin)/4));for(let a=n;a<=r;a++)for(let n=e;n<=t;n++){let e=a*c+n;if(!this.cellFlags[e])continue;let t=s.origin+n*4,r=s.origin+a*4,u=Math.max(t-i,0,i-t-4),d=Math.max(r-o,0,o-r-4);if(!(Math.hypot(u,d)>25)&&(this._box.min.set(t,this.cellMinY[e]-.2,r),this._box.max.set(t+4,this.cellMaxY[e]+.3,r+4),this._frustum.intersectsBox(this._box))){if(l>=Jc)break;this.arr[l*4]=t,this.arr[l*4+1]=r,l++}}}return this.count=l,this.geometry.instanceCount=l,this.attr.clearUpdateRanges(),this.attr.addUpdateRange(0,Math.max(1,l)*4),this.attr.needsUpdate=!0,!0}get triangles(){return this.count*this.patchTris}dispose(){this.maskTex.destroy(),this.material.dispose(),this.geometry.dispose()}},tl=class{constructor({scene:e,terrain:t,village:n,vegetation:r=null,rocks:i=null,colliders:a=null,seed:o=5150}){this.scene=e,this.terrainData=t.data||t,this.gpu=t.gpu,this.group=new ce,this.group.name=`Debris`,this.group.matrixAutoUpdate=!1;let s=performance.now(),c=new Gn,l=new Bc({B:c,inst:new ri(c),terrain:this.terrainData,village:n,vegetation:r,rocks:i,colliders:a,seed:o}).run();this.counts=l.counts,this.newColliders=l.newColliders;let u=performance.now();this._assemble(c,n);let d=performance.now();this.pebbles=new el({terrain:this.terrainData,gpu:this.gpu,mask:l.mask}),this.group.add(this.pebbles.mesh),this.meshes.push(this.pebbles.mesh),this.scanned=new Nc({gpu:this.gpu,instances:l.scanned,parent:this.group}),this.timings={place:u-s,...l.timings,assemble:d-u,pebbles:performance.now()-d,total:performance.now()-s},e.add(this.group)}_assemble(e,t){let n=t=>{let n=e.batches[t];return delete e.batches[t],n},r=e.batch(`wood`),i=e.batch(`hard`),a=e.batch(`nature`),o=n(`rope`),s=n(`net`);o&&i.append(o,e=>[e[0],0,0,2+e[1]]);let c=new Bn;s&&c.append(s,e=>[e[0],e[1],Math.max(.02,e[2]),0]);for(let e of[r,i,a,c])this._bakeContact(e);{let e=[],t=[],n=a.data,r=a.idx;for(let i=0;i<r.length;i+=3){let a=r[i]*4,o=n[a+1],s=n[a+3];(o===Is.STONE&&s>=.2||o===Is.DRIFT&&s>=.1||o===Is.CORAL&&s>=.15&&n[a+2]>=2?e:t).push(r[i],r[i+1],r[i+2])}a.idx=e.concat(t),this.natureCasterTris=e.length/3}let l=new Bn,u={};for(let e of[`wood`,`hard`,`nature`]){let t=e===`wood`?r:e===`hard`?i:a;if(t.vcount===0)continue;let n=l.idx.length;l.append(t),u[e]={start:n,count:l.idx.length-n}}let d=l.build(),f=(u.wood?u.wood.count:0)+(u.hard?u.hard.count:0)+this.natureCasterTris*3,p=u.wood?u.wood.start:0,m=Gc(this.gpu);this.materials={nature:m};let h={wood:t.materials.wood,hard:t.materials.hard,nature:m};this.meshes=[];let g=()=>{t.textures&&t.textures.bake&&t.textures.bake()};for(let e in u){let t=new w;for(let e in d.attributes)t.setAttribute(e,d.attributes[e]);t.setIndex(d.index),t.boundingBox=d.boundingBox,t.boundingSphere=d.boundingSphere;let n=u[e];t.setDrawRange(n.start,n.count);let r=new v(t,h[e]);if(r.name=`debris_`+e,r.receiveShadow=!0,r.castShadow=e===`wood`,e===`wood`){let e=t.drawRange;r.onBeforeRender=(t,r,i)=>{g();let a=!!i&&(i.isShadowCamera===!0||i.reversedDepth===!1);e.start=a?p:n.start,e.count=a?f:n.count}}else e===`hard`&&(r.onBeforeRender=g);r.staticVelocity=!0,this.meshes.push(r)}if(this.shadowTriangles=f/3,c.vcount>0){let e=new v(c.build(),t.materials.fabric);e.name=`debris_fabric`,e.receiveShadow=!0,e.castShadow=!1,e.layers.set(ke.TRANSPARENT),e.staticVelocity=!0,e.onBeforeRender=g,this.meshes.push(e)}for(let e of this.meshes)e.frustumCulled=!1,e.matrixAutoUpdate=!1,e.updateMatrix(),this.group.add(e)}_bakeContact(e){let t=this.terrainData,n=e.pos,r=e.nrm,i=e.tint;for(let a=0;a<e.vcount;a++){let e=n[a*3],o=n[a*3+1],s=n[a*3+2],c=o-t.heightAt(e,s);if(c>.14)continue;let l=Math.max(0,Math.min(1,c/.14)),u=1-l*l*(3-2*l),d=Math.max(0,r[a*3+1]),f=1-.38*u*(1-.8*d);i[a*3]*=f,i[a*3+1]*=f,i[a*3+2]*=f}}update(e){this.pebbles.update(e),this.scanned.update(e)}stats(){let e=0;for(let t of this.meshes){if(t===this.pebbles.mesh)continue;let n=t.geometry.index?t.geometry.index.count:t.geometry.attributes.position.count;e+=Math.min(n,t.geometry.drawRange.count)/3}return{triangles:e,pebbleTriangles:this.pebbles.triangles,pebbleCells:this.pebbles.count,occupiedCells:this.pebbles.occupiedCells,scannedInstances:this.scanned.instances.length,scannedTriangles:this.scanned.triangles,scannedReady:this.scanned.ready,drawCalls:this.meshes.length,shadowCasters:1,shadowTriangles:this.shadowTriangles,colliders:this.newColliders,counts:this.counts,timings:this.timings}}dispose(){for(let e of this.meshes)e!==this.pebbles.mesh&&e.geometry.dispose();this.materials.nature.dispose(),this.pebbles.dispose(),this.scanned.dispose(),this.scene.remove(this.group)}},nl={GULL:0,TERN:1,PELICAN:2,FRIGATE:3,SANDERLING:4},rl=[{name:`laughing gull`,length:.42,span:1.03,body:[[-.125,.012,.017,.01,.01],[-.095,.007,.033,.024,.027],[-.045,0,.049,.038,.045],[.01,0,.054,.042,.049],[.055,.005,.049,.039,.045],[.088,.014,.036,.033,.033],[.108,.022,.029,.03,.027],[.132,.027,.028,.03,.024],[.154,.025,.021,.025,.018],[.17,.02,.012,.015,.012]],neck:[.066,.104],pivot:[0,.012,.08],bill:{z:.163,y:.018,len:.046,pitch:-.07,w:.0056,up:.0068,low:.0062,hook:.0035,gonys:.0022,pouch:0},tail:{z:-.118,y:.012,w:.017,len:[.112,.113,.115,.116],spread:.32},wing:{root:[.03,.022,.03],span:.485,elbow:.23,wrist:.47,thick:[.15,.08,.035],le:[[0,.045],[.23,.052],[.47,.046],[.7,.008],[.87,-.042],[1,-.1]],chord:[[0,.165],[.23,.165],[.47,.15],[.7,.112],[.87,.072],[1,.014]]},fold:{front:.07,tip:-.285,top:.034,h:.058,minX:.009},legs:{hip:[.022,-.03,-.004],tibia:.048,tarsus:.052,r:.0034,toe:.036,web:1},eye:[.142,.034,.0036]},{name:`royal tern`,length:.47,span:1.3,body:[[-.12,.012,.016,.009,.009],[-.09,.006,.03,.021,.023],[-.045,0,.043,.033,.037],[.01,0,.046,.036,.04],[.055,.004,.04,.033,.036],[.088,.013,.027,.027,.026],[.11,.021,.022,.03,.021],[.133,.025,.022,.028,.019],[.155,.023,.017,.02,.015],[.17,.019,.01,.012,.01]],neck:[.066,.105],pivot:[0,.012,.08],bill:{z:.162,y:.017,len:.064,pitch:-.1,w:.0058,up:.0062,low:.0058,hook:.0012,gonys:.0015,pouch:0},tail:{z:-.114,y:.012,w:.016,len:[.085,.098,.128,.168],spread:.24},wing:{root:[.028,.02,.028],span:.62,elbow:.2,wrist:.43,thick:[.14,.07,.03],le:[[0,.04],[.2,.05],[.43,.045],[.7,0],[.88,-.06],[1,-.13]],chord:[[0,.15],[.2,.15],[.43,.135],[.7,.1],[.88,.06],[1,.012]]},fold:{front:.07,tip:-.25,top:.031,h:.05,minX:.008},legs:{hip:[.02,-.028,0],tibia:.03,tarsus:.032,r:.0032,toe:.03,web:.8},eye:[.142,.031,.0034]},{name:`brown pelican`,length:1.25,span:2.1,body:[[-.31,.03,.045,.028,.028],[-.245,.02,.09,.068,.07],[-.12,0,.13,.1,.11],[.02,0,.14,.11,.12],[.12,.012,.125,.105,.11],[.19,.05,.088,.095,.09],[.225,.105,.058,.066,.068],[.255,.135,.046,.05,.042],[.28,.139,.039,.044,.034],[.302,.131,.026,.029,.024]],neck:[.13,.215],pivot:[0,.06,.16],bill:{z:.288,y:.126,len:.33,pitch:-.3,w:.027,up:.013,low:.012,hook:.013,gonys:0,pouch:.05},tail:{z:-.3,y:.03,w:.045,len:[.145,.143,.138,.128],spread:.36},wing:{root:[.1,.07,.08],span:.95,elbow:.28,wrist:.55,thick:[.14,.08,.035],le:[[0,.11],[.28,.11],[.55,.09],[.8,.035],[.93,-.02],[1,-.085]],chord:[[0,.43],[.28,.41],[.55,.38],[.8,.31],[.93,.23],[1,.11]]},fold:{front:.17,tip:-.42,top:.1,h:.15,minX:.025},legs:{hip:[.06,-.09,-.03],tibia:.085,tarsus:.075,r:.0085,toe:.095,web:1},eye:[.268,.146,.007]},{name:`magnificent frigatebird`,length:1,span:2.3,body:[[-.172,.012,.022,.015,.015],[-.12,.004,.048,.036,.038],[-.04,0,.068,.053,.058],[.045,0,.068,.053,.06],[.11,.01,.047,.043,.045],[.15,.022,.031,.033,.032],[.178,.029,.03,.033,.028],[.203,.031,.029,.032,.026],[.224,.028,.022,.025,.019],[.24,.024,.013,.015,.011]],neck:[.105,.16],pivot:[0,.02,.125],bill:{z:.233,y:.024,len:.115,pitch:-.04,w:.0075,up:.0075,low:.006,hook:.013,gonys:0,pouch:0},tail:{z:-.165,y:.012,w:.02,len:[.14,.2,.31,.42],spread:.1},wing:{root:[.05,.03,.05],span:1.1,elbow:.19,wrist:.41,thick:[.13,.07,.03],le:[[0,.07],[.19,.08],[.41,.09],[.68,.01],[.88,-.09],[1,-.19]],chord:[[0,.3],[.19,.29],[.41,.26],[.68,.17],[.88,.09],[1,.018]]},fold:{front:.11,tip:-.48,top:.05,h:.075,minX:.012},legs:{hip:[.03,-.05,0],tibia:.022,tarsus:.022,r:.005,toe:.04,web:.6},eye:[.212,.04,.0055]},{name:`sanderling`,length:.2,span:.38,body:[[-.066,.007,.011,.007,.007],[-.046,.004,.021,.017,.019],[-.016,0,.029,.025,.029],[.014,0,.03,.026,.029],[.038,.004,.025,.023,.024],[.056,.012,.017,.018,.016],[.069,.017,.016,.018,.015],[.082,.019,.015,.017,.013],[.093,.017,.011,.013,.009],[.1,.014,.006,.007,.005]],neck:[.043,.062],pivot:[0,.008,.05],bill:{z:.096,y:.0135,len:.027,pitch:-.06,w:.0026,up:.0028,low:.0024,hook:4e-4,gonys:0,pouch:0},tail:{z:-.062,y:.008,w:.01,len:[.05,.048,.045,.041],spread:.3},wing:{root:[.016,.012,.012],span:.174,elbow:.22,wrist:.46,thick:[.15,.08,.035],le:[[0,.016],[.22,.019],[.46,.017],[.7,.001],[.88,-.016],[1,-.038]],chord:[[0,.06],[.22,.058],[.46,.052],[.7,.04],[.88,.025],[1,.005]]},fold:{front:.035,tip:-.1,top:.022,h:.03,minX:.005},legs:{hip:[.011,-.021,.004],tibia:.02,tarsus:.024,r:.0019,toe:.017,web:0},eye:[.081,.025,.0024]}],il=12,al=10,ol=[0,.06,.16,.29,.43,.56,.66,.74,.81,.875,.94,1],sl=5,cl=8,ll=[0,.22,.48,.72,.9],ul=7,dl=9,fl=[0,.18,.55,1],pl=[.05,1,.62,0],ml=[.05,.42,.22,0],hl=[0,.05,.045,0],gl=(e,t)=>{if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++)if(t<=e[n][0]){let r=e[n-1],i=e[n],a=(t-r[0])/(i[0]-r[0]),o=a*a*(3-2*a);return r[1]+(i[1]-r[1])*(.4*a+.6*o)}return e[e.length-1][1]},_l=(e,t)=>Math.sign(e)*Math.abs(e)**+t,vl=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function yl(e){let t=e.elbow,n=e.wrist;return[0,t*.5,t,(t+n)/2,n,n+(1-n)*.3,n+(1-n)*.58,n+(1-n)*.82,1]}function bl(e){let t=e.wing,n=e=>{let n=gl(t.le,e),r=gl(t.chord,e);return[t.root[0]+e*t.span,t.root[1],t.root[2]+n-r*.22]};return{S:n(0),E:n(t.elbow),W:n(t.wrist)}}function xl(e){let t=[],n=[],r=[],i=[],o=[],s=[],c=[],l=[],u=[],d=[],f=(e,a,c,l,u,d)=>(t.push(e[0],e[1],e[2]),n.push(a[0],a[1],a[2]),r.push(c),i.push(l),o.push(u),s.push(d),t.length/3-1),p=e.body,m=p[0][0],h=p[p.length-1][0],g=e=>p.map(t=>[t[0],t[e]]),_=g(1),v=g(2),y=g(3),b=g(4),x=t=>1-vl(e.neck[0],e.neck[1],t),S=t=>t<e.neck[0]?0:t<e.neck[1]?1:2,C=t.length/3;for(let e=0;e<il;e++){let t=ol[e],n=m+(h-m)*t,r=gl(_,n),i=gl(v,n),a=gl(y,n),o=gl(b,n);for(let e=0;e<al;e++){let s=e/al*Math.PI*2,c=Math.cos(s),l=[i*_l(Math.sin(s),.85),r+(c>0?a:o)*_l(c,.85),n];f(l,l,S(n),x(n),t,e/al)}}let T=f([0,gl(_,m),m-gl(v,m)*.5],[0,gl(_,m),m-gl(v,m)*.5],0,1,0,.5),E=h+gl(v,h)*.6,D=f([0,gl(_,h),E],[0,gl(_,h),E],2,0,1,.5),O=(e,t)=>C+e*al+t%al;for(let e=0;e<11;e++)for(let t=0;t<al;t++)c.push(O(e,t),O(e+1,t),O(e,t+1),O(e,t+1),O(e+1,t),O(e+1,t+1));for(let e=0;e<al;e++)c.push(T,O(0,e),O(0,e+1)),c.push(D,O(11,e+1),O(11,e));let k=e.bill,A=t.length/3,j=e=>{let t=k.z+e*k.len*Math.cos(k.pitch),n=k.y+e*k.len*Math.sin(k.pitch)-k.hook*vl(.72,1,e)*1.3,r=1-.72*e**1.3;return{cz:t,cy:n,hw:k.w*r,up:k.up*(1-.65*e**1.2),low:k.low*(1-.7*e**1.1)+k.gonys*Math.exp(-(((e-.78)/.08)**2))+k.pouch*Math.sin(Math.PI*Math.min(1,e**.7*1.05))*(1-e*.6)}};for(let e=0;e<sl;e++){let t=ll[e],n=j(t);for(let e=0;e<cl;e++){let r=e/cl*Math.PI*2,i=Math.cos(r),a=Math.sin(r),o=[n.hw*_l(a,.8),n.cy+(i>0?n.up:n.low)*_l(i,.8),n.cz];f(o,o,3,0,t,e/cl)}}let ee=j(1),M=f([0,ee.cy-ee.low*.2,ee.cz+.002],[0,ee.cy-ee.low*.2,ee.cz+.002],3,0,1,.5),N=(e,t)=>A+e*cl+t%cl;for(let e=0;e<4;e++)for(let t=0;t<cl;t++)c.push(N(e,t),N(e+1,t),N(e,t+1),N(e,t+1),N(e+1,t),N(e+1,t+1));for(let e=0;e<cl;e++)c.push(M,N(4,e+1),N(4,e));let te=e.tail,P=t.length/3;for(let t of[1,-1])for(let n=0;n<3;n++){let r=n/2;for(let n=0;n<ul;n++){let i=n/6*2-1,a=te.len[Math.round(Math.abs(i)*3)],o=i*te.spread,s=[i*te.w+Math.sin(o)*a*r,te.y+t*.0012*(1-r*.6)*(e.length/.4)-.004*r*r*(e.length/.4),te.z-Math.cos(o)*a*r];f(s,s,4,0,n/6,r)}}let F=(e,t,n)=>P+e*3*ul+t*ul+n;for(let e=0;e<2;e++)for(let t=0;t<6;t++)c.push(F(0,e,t),F(0,e,t+1),F(0,e+1,t),F(0,e,t+1),F(0,e+1,t+1),F(0,e+1,t)),c.push(F(1,e,t),F(1,e+1,t),F(1,e,t+1),F(1,e,t+1),F(1,e+1,t),F(1,e+1,t+1));let I=e.wing,ne=e.fold,re=yl(I),ie=(e,t)=>{if(t<m||t>h)return 0;let n=gl(_,t),r=gl(v,t),i=gl(e>n?y:b,t),a=(e-n)/i;return a>=1?0:r*Math.sqrt(1-a*a)};for(let n of[1,-1]){let r=t.length/3;for(let t=0;t<dl;t++){let r=re[t],i=gl(I.le,r),a=gl(I.chord,r),o=r<I.wrist?I.thick[0]+(I.thick[1]-I.thick[0])*r/I.wrist:I.thick[1]+(I.thick[2]-I.thick[1])*(r-I.wrist)/(1-I.wrist),s=I.root[0]+r*I.span,c,l;r<I.elbow-1e-6?(c=5,l=0):r<I.elbow+1e-6?(c=6,l=.5):r<I.wrist-1e-6?(c=6,l=0):r<I.wrist+1e-6?(c=7,l=.5):(c=7,l=0);let u=r**.85,d=ne.front+(ne.tip-ne.front)*u,p=ne.h*(1-u)**.55*(1-.25*u)+ne.h*.08,g=[[0,1],[fl[1],1],[fl[2],1],[1,0],[fl[2],-1],[fl[1],-1]];for(let[t,v]of g){let g=fl.indexOf(t),y=v>=0?pl[g]:-ml[g],b=I.root[1]+(hl[g]+y*o*1)*a,x=[n*s,b,I.root[2]+i-t*a],S=gl(_,Math.min(Math.max(d,m),h))+ne.top*(1-.55*u)-.004*u-t*p,C=d-t*p*.35,w=v>=0?.0035:-.001;f(x,[n*(Math.max(ie(S,C)*1.06,ne.minX*(1-.3*t))+w*(e.length/.4)+.0015*(1-r)),S,C],c,l,r,v>=0?t:-t)}}let i=(e,t)=>r+e*6+t%6;for(let e=0;e<8;e++)for(let t=0;t<6;t++)n<0?c.push(i(e,t),i(e,t+1),i(e+1,t),i(e,t+1),i(e+1,t+1),i(e+1,t)):c.push(i(e,t),i(e+1,t),i(e,t+1),i(e,t+1),i(e+1,t),i(e+1,t+1))}let ae=e.legs;for(let e of[1,-1]){let n=t.length/3;for(let t=0;t<3;t++)for(let n=0;n<4;n++){let r=n/4*Math.PI*2+Math.PI/4,i=f([e,t,0,8],[0,0,0],8,0,t/2,n/4);d.push(i),l[i]=[e,t,0],u[i]=[Math.cos(r),Math.sin(r),t===0?1.25:t===1?1.1:.9]}let r=(e,t)=>n+e*4+t%4;for(let e=0;e<2;e++)for(let t=0;t<4;t++)c.push(r(e,t),r(e,t+1),r(e+1,t),r(e,t+1),r(e+1,t+1),r(e+1,t));let i=ae.toe,a=[-.5,0,.5],o=t.length/3,s=[[0,0,-i*.12]];for(let t=0;t<3;t++){let n=a[t]*e;if(s.push([Math.sin(n)*i,0,Math.cos(n)*i*(t===1?1.08:.92)]),t<2){let n=(a[t]+.25)*e,r=i*(.22+.55*ae.web);s.push([Math.sin(n)*r,0,Math.cos(n)*r])}}for(let t of s){let n=f([e,3,0,8],t,8,0,1,0);d.push(n),l[n]=[e,3,0],u[n]=[0,0,0]}for(let t=1;t<s.length-1;t++)e>0?c.push(o,o+t+1,o+t):c.push(o,o+t,o+t+1)}let L=t.length/3,oe=e=>{let t=new w;return t.setAttribute(`position`,new a(e,3)),t.setIndex(c),t.computeVertexNormals(),t.attributes.normal.array},se=oe(t),ce=oe(n),le=new Float32Array(L*4),ue=new Float32Array(L*4),de=new Float32Array(L*4),fe=new Float32Array(L*4);for(let e=0;e<L;e++){let a=r[e]===8,c=l[e],d=u[e];le.set(a?[c[0],c[1],c[2],8]:[t[e*3],t[e*3+1],t[e*3+2],r[e]],e*4),ue.set(a?[d[0],d[1],d[2],0]:[se[e*3],se[e*3+1],se[e*3+2],i[e]],e*4),de.set([n[e*3],n[e*3+1],n[e*3+2],o[e]],e*4),fe.set([ce[e*3],ce[e*3+1],ce[e*3+2],s[e]],e*4)}return{count:L,A:le,B:ue,C:de,D:fe,index:c,joints:bl(e)}}var Sl=Math.PI*2,Cl=(e,t,n)=>e<t?t:e>n?n:e,wl=(e,t,n)=>e+(t-e)*n,Tl=(e,t,n)=>{let r=Cl((n-e)/(t-e),0,1);return r*r*(3-2*r)},El=(e,t)=>{let n=(e-t)%Sl;return n>Math.PI?n-=Sl:n<-Math.PI&&(n+=Sl),n},Dl=(e,t)=>1-Math.exp(-e*t),Ol=new We({name:`wildlifeKit`,code:`
fn rotateQ( q: vec4f, v: vec3f ) -> vec3f { return v + cross( q.xyz, cross( q.xyz, v ) + v * q.w ) * 2.0; }
`});function kl(e,t,n,r,i){let a=Math.sin(i/2);return e[0]=t*a,e[1]=n*a,e[2]=r*a,e[3]=Math.cos(i/2),e}function Al(e,t,n){let r=t[0],i=t[1],a=t[2],o=t[3],s=n[0],c=n[1],l=n[2],u=n[3];return e[0]=r*u+o*s+i*l-a*c,e[1]=i*u+o*c+a*s-r*l,e[2]=a*u+o*l+r*c-i*s,e[3]=o*u-r*s-i*c-a*l,e}var jl=[0,0,0,1],Ml=[0,0,0,1];function Nl(e,t,n,r){return kl(e,0,1,0,t),Al(e,e,kl(jl,1,0,0,-n)),Al(e,e,kl(Ml,0,0,1,r))}var Pl=new Ie,Fl=new ze,Il=new B,Ll=new B,Rl=new B;function zl(e,t,n,r,i){return Ll.set(n,r,i),Rl.set(Math.sin(t),0,Math.cos(t)),Il.crossVectors(Ll,Rl).normalize(),Rl.crossVectors(Il,Ll),Pl.makeBasis(Il,Ll,Rl),Fl.setFromRotationMatrix(Pl),e[0]=Fl.x,e[1]=Fl.y,e[2]=Fl.z,e[3]=Fl.w,e}var Bl=class{constructor(e,t,n){this.max=t,this.stride=n,this.name=e,this.data=new Float32Array(t*n*4),this.buffer=new De({label:e,count:t*n,type:`vec4f`}),this.count=0}field(e){return`${this.name}[ v.instance * ${this.stride}u + ${e}u ]`}begin(){this.count=0}push(){return this.count>=this.max?-1:this.count++*this.stride*4}commit(){this.buffer.write(this.data.subarray(0,Math.max(1,this.count)*this.stride*4))}};function Vl(e,t,n,r,{csm:i=null,castShadow:a=!1}={}){let o=new w;o.index=t.index;for(let e in t.attributes)o.setAttribute(e,t.attributes[e]);o.instanceCount=0,o.boundingSphere=new Re(new B,1e5);let s=new v(o,n);return s.name=e,s.frustumCulled=!1,s.matrixAutoUpdate=!1,s.castShadow=a,s.receiveShadow=!0,s.onBeforeRender=(e,t,n)=>{let a=r.count;i&&i.cascades&&n&&i.cascades.findIndex(e=>e.camera===n)>0&&(a=0),o.instanceCount=a},s}var Hl=16,Ul=e=>{let t=String(+e.toFixed(6));return t.includes(`.`)||t.includes(`e`)?t:t+`.0`},Z=(e,t,n)=>`vec3f( ${Ul(e**2.2)}, ${Ul(t**2.2)}, ${Ul(n**2.2)} )`,Wl=class{constructor({csm:e=null,capacity:t=160}={}){let n=rl.map(e=>xl(e)),r=n[0].count;this.NV=r;let i=new Float32Array(rl.length*r*16);n.forEach((e,t)=>{for(let n=0;n<r;n++){let a=(t*r+n)*16;i.set(e.A.subarray(n*4,n*4+4),a),i.set(e.B.subarray(n*4,n*4+4),a+4),i.set(e.C.subarray(n*4,n*4+4),a+8),i.set(e.D.subarray(n*4,n*4+4),a+12)}}),this.speciesBuffer=new De({label:`birdSpecies`,count:rl.length*r*4,type:`vec4f`,data:i});let a=[];rl.forEach((e,t)=>{let r=n[t].joints;a.push(new R(...r.S,e.legs.r)),a.push(new R(...r.E,0)),a.push(new R(...r.W,0)),a.push(new R(...e.pivot,0)),a.push(new R(0,e.tail.y,e.tail.z,0)),a.push(new R(...e.legs.hip,0)),a.push(new R(0,e.eye[1],e.eye[0],e.eye[2])),a.push(new R)}),this.joints=a,this.built=n;let o=new w,s=new Float32Array(r*3),c=new Float32Array(r*3);for(let e=0;e<r;e++)s.set(n[0].C.subarray(e*4,e*4+3),e*3),c.set([0,1,0],e*3);o.setAttribute(`position`,new Ye(s,3)),o.setAttribute(`normal`,new Ye(c,3)),o.setIndex(n[0].index),this.records=new Bl(`birdInstances`,t,Hl),this.material=this.createMaterial(),this.mesh=Vl(`Birds`,o,this.material,this.records,{csm:e,castShadow:!0}),this.triangles=n[0].index.length/3}begin(){this.records.begin()}write(e){let t=this.records.push();if(t<0)return;let n=this.records.data,r=(e,r,i)=>{let a=t+e*4;n[a]=r[0],n[a+1]=r[1],n[a+2]=r[2],n[a+3]=i===void 0?r[3]:i};r(0,e.pos,e.scale),r(1,e.q),r(2,e.QA),r(3,e.QB),r(4,e.QC),r(5,e.qH),r(6,e.headOff,e.fold),r(7,e.kneeL,e.tailPitch),r(8,e.footL,e.tailSpread),r(9,e.kneeR,e.species),r(10,e.footR,e.seed),r(11,e.pPos,e.pScale),r(12,e.pQ),r(13,e.pQA),r(14,e.pQB),r(15,e.pQC)}commit(){this.records.commit()}get count(){return this.records.count}createMaterial(){let e=this.records,t=this.NV,n=t=>e.field(t);return new Me({name:`Birds`,roughness:.72,metalness:0,underwaterLighting:`none`,modules:[Ol],uniforms:{birdJoints:[`vec4f[${this.joints.length}]`,this.joints]},storage:{birdInstances:e.buffer,birdSpecies:this.speciesBuffer},varyings:{vBirdRest:`vec3f`,vBirdRestN:`vec3f`,vBirdInfo:`vec4f`,vBirdFold:`f32`},vertex:`
	let r0 = ${n(0)}; let q = ${n(1)}; let QA = ${n(2)}; let QB = ${n(3)}; let QC = ${n(4)};
	let qH = ${n(5)}; let r6 = ${n(6)}; let r7 = ${n(7)}; let r8 = ${n(8)}; let r9 = ${n(9)}; let r10 = ${n(10)};
	let p11 = ${n(11)}; let pq = ${n(12)}; let pQA = ${n(13)}; let pQB = ${n(14)}; let pQC = ${n(15)};
	let si = u32( r9.w + 0.5 );
	let base = ( si * ${t}u + v.vertex ) * 4u;
	let A = birdSpecies[ base ]; let B = birdSpecies[ base + 1u ];
	let C = birdSpecies[ base + 2u ]; let D = birdSpecies[ base + 3u ];
	let jb = si * 8u;
	let part = A.w;
	let fold = r6.w;

	var pl = vec3f( 0.0 ); var pp = vec3f( 0.0 ); var nl = vec3f( 0.0, 1.0, 0.0 );

	if ( part < 3.5 ) {

		// body, neck, head and bill: the head bone turns about the neck pivot
		let piv = mat.birdJoints[ jb + 3u ].xyz;
		let hp = piv + r6.xyz + rotateQ( qH, A.xyz - piv );
		let w = select( 0.0, B.w, part < 2.5 );
		pl = mix( hp, A.xyz, w );
		nl = mix( rotateQ( qH, B.xyz ), B.xyz, w );
		pp = pl;

	} else if ( part < 4.5 ) {

		// tail: spread about the centre line, pitched about the tail base
		let T = mat.birdJoints[ jb + 4u ].xyz;
		let d = ( A.xyz - T ) * vec3f( r8.w, 1.0, 1.0 );
		let c = cos( r7.w ); let s = sin( r7.w );
		pl = T + vec3f( d.x, d.y * c + d.z * s, d.z * c - d.y * s );
		nl = vec3f( B.x, B.y * c + B.z * s, B.z * c - B.y * s );
		pp = pl;

	} else if ( part < 7.5 ) {

		// wings: three bones, mirrored for the right wing, blended at the joints, and morphed
		// into the folded shape
		let side = sign( A.x );
		let mir = vec4f( 1.0, side, side, 1.0 );
		let sx = vec3f( side, 1.0, 1.0 );
		let S = mat.birdJoints[ jb ].xyz * sx; let E = mat.birdJoints[ jb + 1u ].xyz * sx; let Wj = mat.birdJoints[ jb + 2u ].xyz * sx;
		let seg = part - 5.0;
		// current pose (with normals)
		{
			let a = QA * mir; let b = QB * mir; let c = QC * mir;
			let Ep = S + rotateQ( a, E - S );
			let Wp = Ep + rotateQ( b, Wj - E );
			let pa = S + rotateQ( a, A.xyz - S );
			let pb = Ep + rotateQ( b, A.xyz - E );
			let pc = Wp + rotateQ( c, A.xyz - Wj );
			let p = select( select( mix( pc, pb, B.w ), mix( pb, pa, B.w ), seg < 1.5 ), pa, seg < 0.5 );
			let na = rotateQ( a, B.xyz ); let nb = rotateQ( b, B.xyz ); let nc = rotateQ( c, B.xyz );
			let n = select( select( mix( nc, nb, B.w ), mix( nb, na, B.w ), seg < 1.5 ), na, seg < 0.5 );
			pl = mix( p, C.xyz, fold );
			nl = mix( n, D.xyz, fold );
		}
		// previous pose
		{
			let a = pQA * mir; let b = pQB * mir; let c = pQC * mir;
			let Ep = S + rotateQ( a, E - S );
			let Wp = Ep + rotateQ( b, Wj - E );
			let pa = S + rotateQ( a, A.xyz - S );
			let pb = Ep + rotateQ( b, A.xyz - E );
			let pc = Wp + rotateQ( c, A.xyz - Wj );
			let p = select( select( mix( pc, pb, B.w ), mix( pb, pa, B.w ), seg < 1.5 ), pa, seg < 0.5 );
			pp = mix( p, C.xyz, fold );
		}

	} else {

		// legs: tube hip -> knee -> ankle, the foot at the ankle
		let side = A.x; let seg = A.y;
		let hip = mat.birdJoints[ jb + 5u ].xyz * vec3f( side, 1.0, 1.0 );
		let left = side > 0.0;
		let knee = select( r9.xyz, r7.xyz, left );
		let foot = select( r10.xyz, r8.xyz, left );
		let c = select( select( foot, knee, seg < 1.5 ), hip, seg < 0.5 );
		let d0 = select( select( foot - knee, foot - hip, seg < 1.5 ), knee - hip, seg < 0.5 );
		let dir = d0 / max( length( d0 ), 1e-5 );
		let ax = normalize( cross( dir, vec3f( 1.0, 0.0, 0.001 ) ) );
		let ay = cross( dir, ax );
		let radial = ax * B.x + ay * B.y;
		// collapsed legs (tucked in flight) vanish: the radius follows the leg's length
		let r = mat.birdJoints[ jb ].w * B.z * smoothstep( 0.0, 0.01, length( knee - hip ) + length( foot - knee ) );
		let ring = c + radial * r;
		let isFoot = seg > 2.5;
		pl = select( ring, foot + C.xyz * smoothstep( 0.0, 0.01, length( foot - knee ) ), isFoot );
		nl = select( radial, vec3f( 0.0, 1.0, 0.0 ), isFoot );
		pp = pl;

	}

	o.vBirdRest = select( A.xyz, C.xyz, part > 7.5 );
	o.vBirdRestN = B.xyz;
	o.vBirdInfo = vec4f( part, C.w, D.w, r9.w + fract( r10.w ) * 0.9 );
	o.vBirdFold = fold;

	let world = r0.xyz + rotateQ( q, pl * r0.w );
	let prev = p11.xyz + rotateQ( pq, pp * p11.w );
	v.useWorld = true;
	v.worldPos = world;
	v.worldNormal = rotateQ( q, nl );
	v.prevWorldPos = prev;
`,surface:`
	let vInfo = in.vs.vBirdInfo;
	let part = floor( vInfo.x + 0.5 );
	let u = vInfo.y; let v = abs( vInfo.z );
	let species = floor( vInfo.w ); let seed = fract( vInfo.w ) / 0.9;
	let P = in.vs.vBirdRest; let N = in.vs.vBirdRestN;
	let fold = in.vs.vBirdFold;
	let isBody = part < 2.5; let isBill = part == 3.0; let isTail = part == 4.0;
	let isWing = part > 4.5 && part < 7.5; let isLeg = part > 7.5;
	let top = N.y > 0.0;
	var c = vec3f( 0.5 );
	var rough = 0.72;
	var trans = select( 0.0, 0.35, isWing || isTail );
	// feather texture: fine noise in the rest frame (scaled to the bird's size)
	let fnz = mx_noise_float3( P * 160.0 );

	if ( species == 0.0 ) {

		// laughing gull: slate mantle and upperwing, black primaries with a white trailing
		// edge, white body and tail; breeding birds have a black hood, winter birds a grey smudge
		let white = ${Z(.93,.93,.92)}; let slate = ${Z(.38,.4,.43)}; let black = ${Z(.05,.05,.055)};
		let hooded = seed < 0.5;
		let mantle = smoothstep( 0.1, 0.45, N.y ) * smoothstep( -0.1, -0.07, P.z ) * smoothstep( 0.1, 0.075, P.z );
		let head = smoothstep( 0.1, 0.115, P.z );
		let eyeArc = smoothstep( 0.006, 0.004, length( vec2f( P.z - 0.139, P.y - 0.037 ) ) ) * smoothstep( 0.002, 0.004, length( vec2f( P.z - 0.141, P.y - 0.032 ) ) );
		let hood = select( head * smoothstep( 0.012, 0.004, length( vec2f( P.z - 0.126, P.y - 0.03 ) ) ) * 0.45, head * ( 1.0 - eyeArc ), hooded );
		let body = mix( mix( white, slate, mantle ), select( ${Z(.45,.45,.47)}, black, hooded ), hood );
		let tipK = smoothstep( 0.68, 0.76, u );
		let edge = smoothstep( 0.9, 0.97, v ) * ( 1.0 - tipK ) * ( 1.0 - fold );
		let wingTop = mix( mix( slate, white, edge ), black, tipK );
		let wingBot = mix( mix( white, ${Z(.72,.73,.75)}, smoothstep( 0.3, 0.9, u ) * 0.6 ), black, smoothstep( 0.78, 0.9, u ) );
		c = select( select( body, white, isTail ), select( wingBot, wingTop, top ), isWing );
		c = select( c, select( ${Z(.12,.08,.08)}, ${Z(.42,.07,.07)}, hooded ), isBill );
		c = select( c, ${Z(.16,.07,.07)}, isLeg );

	} else if ( species == 1.0 ) {

		// royal tern: pale grey mantle and upperwing with a dusky primary wedge, white body,
		// shaggy black crest behind a white forehead, orange bill, black legs
		let white = ${Z(.95,.95,.94)}; let grey = ${Z(.74,.77,.8)};
		let mantle = smoothstep( 0.15, 0.5, N.y ) * smoothstep( -0.095, -0.07, P.z ) * smoothstep( 0.1, 0.075, P.z );
		let cap = smoothstep( 0.108, 0.12, P.z ) * smoothstep( 0.158, 0.145, P.z ) * smoothstep( 0.028, 0.033, P.y );
		let body = mix( mix( white, grey, mantle ), ${Z(.04,.04,.045)}, cap );
		let wedge = smoothstep( 0.66, 0.8, u ) * ( smoothstep( 0.2, 0.0, v ) * 0.5 + 0.5 );
		let wingTop = mix( grey, ${Z(.32,.33,.35)}, wedge );
		let wingBot = mix( white, ${Z(.55,.56,.58)}, smoothstep( 0.82, 0.95, u ) * smoothstep( 0.4, 1.0, v ) );
		c = select( select( body, mix( white, grey, 0.3 ), isTail ), select( wingBot, wingTop, top ), isWing );
		c = select( c, ${Z(.95,.45,.1)}, isBill );
		c = select( c, ${Z(.05,.05,.05)}, isLeg );

	} else if ( species == 2.0 ) {

		// brown pelican: silvery grey-brown back, dark belly, cream-white head and neck
		// (chestnut hind neck in breeding birds), dark flight feathers, grey bill, dark pouch
		let back = mix( ${Z(.44,.42,.38)}, ${Z(.68,.67,.63)}, smoothstep( 0.0, 0.6, fnz ) * smoothstep( 0.0, 0.6, N.y ) );
		let belly = ${Z(.24,.22,.2)};
		let neckZone = smoothstep( 0.12, 0.17, P.z );
		let head = mix( ${Z(.92,.9,.82)}, ${Z(.95,.86,.55)}, smoothstep( 0.27, 0.3, P.z ) * smoothstep( 0.13, 0.15, P.y ) );
		let hindNeck = select( ${Z(.9,.88,.82)}, ${Z(.28,.14,.09)}, seed < 0.4 );
		let neckCol = mix( hindNeck, head, smoothstep( 0.2, 0.235, P.z ) );
		let body = mix( mix( belly, back, smoothstep( -0.35, 0.25, N.y ) ), mix( neckCol, head, smoothstep( 0.22, 0.25, P.z ) ), neckZone );
		let flight = max( smoothstep( 0.52, 0.6, u ), smoothstep( 0.45, 0.62, v ) * ( 1.0 - fold ) );
		let wingTop = mix( mix( ${Z(.56,.55,.51)}, ${Z(.72,.71,.67)}, ( fnz * 0.5 + 0.5 ) * 0.6 ), ${Z(.1,.09,.085)}, flight );
		let wingBot = mix( ${Z(.2,.19,.18)}, ${Z(.45,.44,.42)}, smoothstep( 0.2, 0.35, v ) * smoothstep( 0.6, 0.4, v ) * smoothstep( 0.6, 0.3, u ) );
		c = select( select( body, ${Z(.2,.19,.18)}, isTail ), select( wingBot, wingTop, top ), isWing );
		let pouch = smoothstep( 0.3, 0.38, v ) * smoothstep( 0.7, 0.62, v );
		c = select( c, mix( mix( ${Z(.58,.54,.5)}, ${Z(.75,.55,.45)}, smoothstep( 0.6, 1.0, u ) ), ${Z(.22,.21,.2)}, pouch ), isBill );
		c = select( c, ${Z(.12,.12,.12)}, isLeg );
		trans *= 0.5;

	} else if ( species == 3.0 ) {

		// magnificent frigatebird: black with a faint gloss; females a white breast and a
		// brown bar on the upperwing, juveniles a white head and breast; males a red throat
		let black = ${Z(.035,.035,.04)};
		let female = seed < 0.45; let juvenile = seed > 0.85;
		let breast = smoothstep( 0.2, -0.3, N.y ) * smoothstep( -0.06, 0.0, P.z ) * smoothstep( 0.14, 0.1, P.z );
		let headW = smoothstep( 0.13, 0.16, P.z );
		let white = ${Z(.9,.9,.88)};
		let body = mix( black, white, select( select( 0.0, breast, female ), max( breast, headW ), juvenile ) );
		let throat = smoothstep( 0.13, 0.16, P.z ) * smoothstep( 0.0, -0.5, N.y ) * select( 1.0, 0.0, female || juvenile );
		let bar = smoothstep( 0.08, 0.14, u ) * smoothstep( 0.45, 0.38, u ) * smoothstep( 0.12, 0.22, v ) * smoothstep( 0.5, 0.4, v ) * select( 0.4, 1.0, female || juvenile );
		let wingTop = mix( black, ${Z(.32,.25,.18)}, bar );
		c = select( select( mix( body, ${Z(.55,.06,.05)}, throat ), black, isTail ), select( black, wingTop, top ), isWing );
		c = select( c, ${Z(.5,.52,.56)}, isBill );
		c = select( c, ${Z(.35,.28,.28)}, isLeg );
		rough = 0.55;
		trans *= 0.3;

	} else {

		// sanderling (winter): pale grey above with dark feather centres, white below, dark
		// shoulder and primaries, bold white wing bar, black bill and legs
		let white = ${Z(.95,.95,.94)}; let grey = mix( ${Z(.62,.62,.6)}, ${Z(.48,.48,.47)}, smoothstep( 0.2, 0.7, fnz ) );
		let upper = smoothstep( -0.05, 0.35, N.y ) * max( smoothstep( 0.092, 0.08, P.z ), smoothstep( 0.2, 0.6, N.y ) );
		let body = mix( white, grey, upper );
		let bar = smoothstep( 0.18, 0.26, u ) * smoothstep( 0.78, 0.7, u ) * smoothstep( 0.42, 0.48, v ) * smoothstep( 0.66, 0.6, v ) * ( 1.0 - fold );
		let shoulder = smoothstep( 0.2, 0.3, u ) * smoothstep( 0.55, 0.45, u ) * smoothstep( 0.3, 0.1, v );
		let wingTop = mix( mix( mix( grey, ${Z(.12,.12,.12)}, smoothstep( 0.62, 0.72, u ) ), white, bar ), ${Z(.1,.1,.1)}, shoulder * 0.8 );
		c = select( select( body, mix( grey, ${Z(.2,.2,.2)}, smoothstep( 0.25, 0.0, abs( u - 0.5 ) ) ), isTail ), select( white, wingTop, top ), isWing );
		c = select( c, ${Z(.04,.04,.04)}, isBill || isLeg );

	}

	// eye: dark, with a pale iris for pelicans
	let eye = mat.birdJoints[ u32( species ) * 8u + 6u ];
	let ed = length( vec2f( P.z - eye.z, P.y - eye.y ) );
	let onHead = part < 2.5 && abs( P.x ) > 0.004;
	let iris = smoothstep( eye.w, eye.w * 0.8, ed ) * select( 0.0, 1.0, onHead );
	let pupil = smoothstep( eye.w * 0.6, eye.w * 0.45, ed ) * select( 0.0, 1.0, onHead );
	c = mix( mix( c, select( ${Z(.05,.03,.02)}, ${Z(.8,.75,.55)}, species == 2.0 ), iris ), ${Z(.01,.01,.01)}, pupil );
	rough = mix( select( rough, 0.4, isBill || isLeg ), 0.15, iris );
	// fine feather texture, darker feather bases toward the trailing edge of the wings
	c *= ( fnz * 0.06 + 1.0 ) * select( 1.0, mix( 1.0, 0.92, smoothstep( 0.5, 1.0, v ) * ( 1.0 - fold ) ), isWing );
	s.albedo = c;
	s.roughness = rough;
	// light through the thin wing and tail feathers when they are between the sun and the eye
	let back = sat( - dot( in.N, frame.sunDir ) );
	s.translucency = c * trans * ( back * 0.8 + 0.2 );
`})}},Gl=[0,0,0,1],Kl=[0,0,0,1];function ql(e,t=0){return{species:e,seed:t,sp:rl[e],pos:[0,0,0],scale:1,q:[0,0,0,1],QA:[0,0,0,1],QB:[0,0,0,1],QC:[0,0,0,1],qH:[0,0,0,1],headOff:[0,0,0],fold:0,kneeL:[0,0,0],footL:[0,0,0],kneeR:[0,0,0],footR:[0,0,0],tailPitch:0,tailSpread:1,pPos:[0,0,0],pScale:1,pQ:[0,0,0,1],pQA:[0,0,0,1],pQB:[0,0,0,1],pQC:[0,0,0,1],fresh:!0}}function Jl(e){for(let t=0;t<3;t++)e.pPos[t]=e.pos[t];for(let t=0;t<4;t++)e.pQ[t]=e.q[t],e.pQA[t]=e.QA[t],e.pQB[t]=e.QB[t],e.pQC[t]=e.QC[t];e.pScale=e.scale}function Yl(e){Jl(e),e.fresh=!1}function Xl(e,t,n,r,i,a,o,s=0){let c=e.QA,l=e.QB,u=e.QC;kl(c,0,0,1,t),Al(c,c,kl(Gl,0,1,0,n)),Al(c,c,kl(Gl,1,0,0,r)),Al(l,c,kl(Gl,0,1,0,i)),Al(u,l,kl(Gl,0,1,0,a)),Al(u,u,kl(Kl,0,0,1,o)),s!==0&&Al(u,u,kl(Gl,1,0,0,s))}function Zl(e,t,n,r,i=0){let a=n-.12*Math.sin(n),o=Math.cos(a),s=Math.sin(a),c=r*Math.max(0,-s),l=t.elev+r*(.9*o+.12)+i,u=t.hand+r*.55*Math.cos(a-.7)-c*.25;Xl(e,l,t.sweep-r*.18*s+c*.1,t.twist+r*.22*s,t.elbow+c*.55,t.wrist+c*.9,u,-r*.15*s)}function Ql(e,t,n,r,i,a,o,s,c,l){let u=a-n,d=o-r,f=s-i,p=Math.hypot(u,d,f),m=(c+l)*.999;if(p>m){let e=m/p;u*=e,d*=e,f*=e,p=m,a=n+u,o=r+d,s=i+f}t[0]=a,t[1]=o,t[2]=s;let h=(c*c-l*l+p*p)/(2*Math.max(p,1e-6)),g=Math.sqrt(Math.max(0,c*c-h*h)),_=1/Math.max(p,1e-6),v=u*_,y=d*_,b=f*_,x=0,S=0,C=-1,w=x*v+S*y+C*b;x-=v*w,S-=y*w,C-=b*w;let T=Math.hypot(x,S,C)||1;e[0]=n+v*h+x/T*g,e[1]=r+y*h+S/T*g,e[2]=i+b*h+C/T*g}function $l(e,t,n,r,i,a,o){let s=e.sp.legs;Ql(e.kneeL,e.footL,s.hip[0],s.hip[1],s.hip[2],t,n,r,s.tibia,s.tarsus),Ql(e.kneeR,e.footR,-s.hip[0],s.hip[1],s.hip[2],i,a,o,s.tibia,s.tarsus)}function eu(e,t=0){let n=e.sp.legs;if(t<=.001){for(let t of[1,-1]){let r=t>0?e.kneeL:e.kneeR,i=t>0?e.footL:e.footR;r[0]=i[0]=t*n.hip[0],r[1]=i[1]=n.hip[1],r[2]=i[2]=n.hip[2]}return}let r=(n.tibia+n.tarsus)*(.55+.4*t),i=n.hip[1]-r*.85,a=n.hip[2]+r*.35*t-r*.4*(1-t);$l(e,n.hip[0]*.9,i,a,-n.hip[0]*.9,i,a)}function tu(e,t,n,r=0,i=0,a=0){kl(e.qH,0,1,0,t),Al(e.qH,e.qH,kl(Gl,1,0,0,n)),e.headOff[0]=r,e.headOff[1]=i,e.headOff[2]=a}function nu(e,t=.9){let n=e.legs;return-n.hip[1]+(n.tibia+n.tarsus)*t*.93}var ru=[0,0,0,1];function iu(e,t,n,r,i,a,o,s=0,c=0,l=0,u=1){let d=e.sp.legs;e.pos[0]=t,e.pos[1]=n+o,e.pos[2]=r,kl(e.q,0,1,0,i),Al(e.q,e.q,kl(ru,1,0,0,-a));let f=Math.cos(a),p=Math.sin(a),m=d.hip[0]*.9*u,h=d.hip[2]*f+.25*d.tarsus*p;for(let t=0;t<2;t++){let n=s+t*Math.PI,r=h+Math.sin(n)*c*.5,i=-o+Math.max(0,Math.cos(n))*l,a=t===0?m:-m,u=i*f-r*p,g=i*p+r*f;t===0?Ql(e.kneeL,e.footL,d.hip[0],d.hip[1],d.hip[2],a,u,g,d.tibia,d.tarsus):Ql(e.kneeR,e.footR,-d.hip[0],d.hip[1],d.hip[2],a,u,g,d.tibia,d.tarsus)}}var au=9.81,ou={[nl.GULL]:{speed:10.5,minSpeed:6,maxBank:.85,roll:2.6,climb:2.4,sink:.7,freq:3.1,amp:.85,glide:{elev:.1,sweep:-.12,twist:.02,elbow:.22,wrist:.5,hand:-.22},duty:.35},[nl.TERN]:{speed:9,minSpeed:5,maxBank:.95,roll:3,climb:2.2,sink:.8,freq:2.7,amp:.95,glide:{elev:.12,sweep:-.1,twist:.02,elbow:.25,wrist:.55,hand:-.12},duty:.85},[nl.PELICAN]:{speed:11,minSpeed:7,maxBank:.6,roll:1.4,climb:1.6,sink:.55,freq:1.6,amp:.62,glide:{elev:.02,sweep:-.05,twist:.02,elbow:.12,wrist:.12,hand:.06},duty:.2},[nl.FRIGATE]:{speed:9,minSpeed:6,maxBank:.55,roll:1.2,climb:1.2,sink:.45,freq:2,amp:.55,glide:{elev:.1,sweep:-.18,twist:.03,elbow:.42,wrist:.85,hand:-.28},duty:.02},[nl.SANDERLING]:{speed:13,minSpeed:6,maxBank:1,roll:4,climb:2.5,sink:1.2,freq:11,amp:.8,glide:{elev:.08,sweep:-.05,twist:.02,elbow:.3,wrist:.55,hand:-.15},duty:.8}},su={elev:0,sweep:0,twist:0,elbow:0,wrist:0,hand:0},cu=class{constructor(e,t,n){this.species=e,this.sp=rl[e],this.cfg=ou[e],this.rng=n,this.P=ql(e,t),this.P.scale=.92+n()*.16,this.x=0,this.y=0,this.z=0,this.vx=0,this.vy=0,this.vz=0,this.yaw=0,this.gamma=0,this.bank=0,this.pitch=0,this.speed=this.cfg.speed,this.phase=n()*Sl,this.flap=0,this.flapWant=0,this.burst=n()*3,this.bursting=!1,this.freqMul=.94+n()*.12,this.wander=n()*100,this.headYaw=0,this.headPitch=0,this.tailSpread=1,this.tailPitch=0,this.legs=0,this.flare=0,this.dive=0,this.hover=0,this.windK=.35,this.fold=0,this.extraPitch=0,this.twirl=0}place(e,t,n,r){this.x=e,this.y=t,this.z=n,this.yaw=r,this.vx=Math.sin(r)*this.speed,this.vz=Math.cos(r)*this.speed,this.vy=0,this.P.fresh=!0}steer(e,t,n,r,i,a=1,o=1,s=null){let c=this.cfg;this.wander+=e*.35;let l=Math.sin(this.wander*1.3)*.12+Math.sin(this.wander*.47+2)*.1,u=El(Math.atan2(t-this.x,r-this.z)+l*o,this.yaw),d=Math.max(this.speed,1),f=au*Math.tan(c.maxBank)/d,p=Cl(u*1.2*o,-f,f),m=Math.atan(p*d/au);this.bank+=Cl(m-this.bank,-c.roll*e,c.roll*e),this.yaw+=au*Math.tan(this.bank)/d*e;let h=Cl((n-this.y)*.6,-c.sink*3.5,c.climb*(a>1.5?1.6:1));this.vy+=(h-this.vy)*Dl(2.5,e),this.gamma=Math.asin(Cl(this.vy/d,-.9,.9)),this.speed+=(i-this.vy*.4-this.speed)*Dl(1.2,e),this.speed=Math.max(this.speed,c.minSpeed*.5);let g=Cl(this.vy/c.climb,0,1)*1.1+Cl((i-this.speed)/2,0,1)*.6;a>1.5&&(g=1.3),this.burst-=e,this.burst<=0&&(this.bursting=this.rng()<c.duty,this.burst=this.bursting?.8+this.rng()*2.2:1.5+this.rng()*4);let _=this.bursting?.75:0;this.flapWant=a<=0?0:Cl(Math.max(g,_*a),0,a>1.5?1.25:1);let v=Math.cos(this.gamma)*this.speed;this.vx=Math.sin(this.yaw)*v,this.vz=Math.cos(this.yaw)*v,s&&(this.vx+=s.x*this.windK,this.vz+=s.y*this.windK),this.x+=this.vx*e,this.y+=this.vy*e,this.z+=this.vz*e}animate(e){let t=this.cfg,n=this.P;n.fresh?Yl(n):Jl(n),this.flap+=(this.flapWant-this.flap)*Dl(this.flapWant>this.flap?6:2.5,e);let r=t.freq*this.freqMul*(.85+.3*Math.min(this.flap,1.25));if(this.flap>.02)this.phase=(this.phase+Sl*r*e)%Sl;else{let t=El(Math.PI/2,this.phase);this.phase+=Cl(t,-Sl*r*e,Sl*r*e)}let i=t.glide,a=this.dive,o=this.flare;su.elev=wl(i.elev,.25,a)+o*.45,su.sweep=wl(i.sweep,.35,a)-o*.3,su.twist=i.twist-o*.2,su.elbow=wl(i.elbow,1,a),su.wrist=wl(i.wrist,1.4,a)+o*.2,su.hand=i.hand+o*.25,Zl(n,su,this.phase,t.amp*Math.min(this.flap,1.25)*(1-a));let s=-Math.cos(this.phase)*.012*this.sp.length*this.flap,c=this.gamma*.7+o*.6+this.hover*.45+this.extraPitch-a*1.1;this.pitch+=(c-this.pitch)*Dl(4,e),Nl(n.q,this.yaw,this.pitch,-this.bank+this.twirl),n.pos[0]=this.x,n.pos[1]=this.y+s,n.pos[2]=this.z;let l=1+Math.abs(this.bank)*.9+o*.9+this.hover*.8;this.species===nl.FRIGATE&&(l=1+Math.abs(this.bank)*3.5+.8*Math.max(0,Math.sin(this.wander*1.7))+o*2),this.tailSpread+=(l-this.tailSpread)*Dl(3,e),n.tailSpread=this.tailSpread*(1-a*.6),n.tailPitch=o*.35+this.hover*.3-this.gamma*.2,n.fold=this.fold,tu(n,this.headYaw,this.headPitch),eu(n,this.legs)}},lu=z.pier.deckHeight+.95+.0445,uu=new B,du=new B,fu={[nl.GULL]:7,[nl.PELICAN]:5.5,[nl.TERN]:9},pu=class{constructor({terrain:e,village:t,colliders:n,boat:r,boatModel:i,water:a,spray:o,seed:s=11}){this.terrain=e,this.boat=r,this.boatModel=i,this.water=a,this.spray=o,this.rng=et(s),this.time=0,this.agents=[],this.perches=this.buildPerches(t,n),this.wind=new ge;let c=this.rng,l=(e,t,n)=>{let r={kind:e,f:new cu(t,c(),et(Math.floor(c()*1e9))),state:`fly`,t:0,perch:null,id:this.agents.length,hy:0,hp:0,hyT:0,hpT:0,headT:0,visible:!0};return n(r),this.agents.push(r),r},u=this.perches.filter(e=>e.kinds.includes(`gull`)&&e.kind!==`sand`);for(let e=0;e<7;e++)l(`gull`,nl.GULL,t=>this.settle(t,u[Math.floor(e*u.length/7)]));let d=this.perches.filter(e=>e.kind===`sand`);for(let e=0;e<4&&e<d.length;e++)l(`gull`,nl.GULL,t=>this.settle(t,d[e]));for(let e=0;e<4;e++)l(`gull`,nl.GULL,e=>this.startRoam(e,-60+c()*200,10+c()*25,-40+c()*100));for(let e=0;e<4;e++)l(`tern`,nl.TERN,t=>{t.lane={x0:-150+e*30,x1:120+e*25,z:-10+e*18+c()*10,y:8+c()*4},t.f.place(wl(t.lane.x0,t.lane.x1,c()),t.lane.y,t.lane.z,c()<.5?Math.PI/2:-Math.PI/2),t.state=`patrol`,t.t=4+c()*8});this.squad=[],this.squadPath=this.buildSquadPath(),this.squadS=c()*this.squadPath.length;for(let e=0;e<5;e++)this.squad.push(l(`pelican`,nl.PELICAN,t=>{t.state=`line`,t.slot=e}));this.squadFlap=3;for(let e=0;e<2;e++)l(`pelican`,nl.PELICAN,t=>this.startForage(t,20+e*60,35+e*20));let f=this.perches.filter(e=>e.kinds.includes(`pelican`)&&!e.bird);for(let e=0;e<2&&e<f.length;e++)l(`pelican`,nl.PELICAN,t=>this.settle(t,f[e]));for(let e of[[-70,-170,120],[90,-260,160],[170,-110,95],[10,40,75],[-160,-60,135]])l(`frigate`,nl.FRIGATE,t=>{t.state=`soar`,t.home={x:e[0],z:e[1]},t.circle={x:e[0],y:e[2],z:e[1],r:35+c()*35,dir:c()<.5?-1:1,t:c()*100},t.f.windK=.6;let n=c()*Sl;t.f.place(e[0]+Math.cos(n)*40,e[2],e[1]+Math.sin(n)*40,n)});for(let e of this.agents)e.f.P.fresh=!0}buildPerches(e,t){let n=[],r=this.rng,i=(e,t,i,a,o,s={})=>n.push({x:e,y:t,z:i,kind:a,kinds:o,bird:null,yawJitter:(r()-.5)*.8,...s});if(t){let e=t.boxes.filter(e=>e.tag===`pierRail`),n=[];for(let t of e){let e=t.half.z>t.half.x,r=(e?t.half.z:t.half.x)*2;for(let a=0;a<Math.max(1,Math.floor(r/3));a++){let o=(a+.5)/Math.max(1,Math.floor(r/3))-.5,s=t.center.x+(e?0:o*r),c=t.center.z+(e?o*r:0);n.some(e=>Math.hypot(e[0]-s,e[1]-c)<6.5)||(n.push([s,c]),i(s,lu,c,`rail`,c>z.pier.zEnd-z.pier.headDepth-1?[`gull`,`pelican`]:[`gull`]))}}}if(e&&e.buildings)for(let t of e.buildings)t.stilts&&t.roofTop&&i(t.x,t.roofTop-.13,t.z,`roof`,[`gull`]);this.boat&&this.boatModel&&this.boatModel.dimensions&&i(0,0,0,`boat`,[`gull`],{local:new B(-.5,this.boatModel.dimensions.houseRoofHeight,.15)});let a=this.terrain;for(let e of[-38,-31,-35,-27,118,124]){let t=e+(r()-.5)*2,n=-60;for(;n<-20&&!(a.heightAt(t,n)<1.05);n+=.25);n-=1.2+r()*2.5,i(t,a.heightAt(t,n),n,`sand`,[`gull`])}return n}perchPosition(e,t){return e.kind===`boat`?(this.boat.toWorld(e.local,t),t):t.set(e.x,e.y,e.z)}settle(e,t){if(!t){this.startRoam(e,0,20,0);return}e.state=`perched`,e.perch=t,t.bird=e,e.t=20+this.rng()*120,e.fold=1,e.perchYaw=this.windYaw()+t.yawJitter,e.shuffle=0,e.stretch=0,e.f.P.fresh=!0}unperch(e){e.perch&&(e.perch.bird=null),e.perch=null}startRoam(e,t,n,r){e.state=`fly`,e.goal={x:t,y:n,z:r},e.t=10+this.rng()*20,e.f.P.fresh&&e.f.place(t,n,r,this.rng()*Sl)}startForage(e,t,n){e.state=`forage`,e.center={x:t,z:n,y:11+this.rng()*5,r:25+this.rng()*20,dir:this.rng()<.5?1:-1},e.t=15+this.rng()*25,e.f.P.fresh&&e.f.place(t+e.center.r,e.center.y,n,0)}takeOff(e,t,n){let r=e.f,i=r.P,a=Math.atan2(t,n),o=a+Cl(El(this.windYaw(),a),-.9,.9);r.x=i.pos[0],r.y=i.pos[1],r.z=i.pos[2],r.yaw=o,r.speed=r.cfg.minSpeed*.55,r.vy=1.6,r.bank=0,r.pitch=.5,r.flap=1,r.phase=.2,r.fold=e.fold,r.legs=1,e.state=`takeoff`,e.t=0,this.unperch(e)}windYaw(){return Math.atan2(-this.wind.x,-this.wind.y)}update(e,t,n,r){this.time+=e,this.lastViewer=t,this.wind.set(be.windDir.value.x,be.windDir.value.y).multiplyScalar(be.windSpeed.value);let i=1-be.night.value;this.updateSquad(e);for(let n of this.agents)switch(n.kind){case`gull`:this.updateGull(n,e,t,i);break;case`tern`:this.updateTern(n,e,t);break;case`pelican`:this.updatePelican(n,e,t);break;case`frigate`:this.updateFrigate(n,e)}let a=r.position;for(let e of this.agents){if(!e.visible)continue;let t=e.f.P,r=Math.hypot(t.pos[0]-a.x,t.pos[1]-a.y,t.pos[2]-a.z),i=e.kind===`frigate`?1400:e.kind===`pelican`?800:550;if(r>i)continue;let o=e.f.scale0||(e.f.scale0=t.scale);t.scale=o*Tl(i,i*.8,r),n.write(t),t.scale=o}}threat(e,t,n,r){return e?Math.hypot(e.x-t,(e.y-n)*.7,e.z-r)-e.speed*.6:1e9}idleHead(e,t,n=0,r=1.1){e.headT-=t,e.headT<=0&&(e.headT=.4+this.rng()*2.2,e.hyT=(this.rng()-.5)*2*r,e.hpT=n+(this.rng()-.5)*.3),e.hy+=(e.hyT-e.hy)*Dl(14,t),e.hp+=(e.hpT-e.hp)*Dl(14,t)}perchedPose(e,t){let n=e.f,r=n.P,i=n.sp;r.fresh?Yl(r):Jl(r);let a=this.perchPosition(e.perch,uu),o=El(this.windYaw()+e.perch.yawJitter,e.perchYaw);e.shuffle=Math.max(0,e.shuffle-t),Math.abs(o)>.5&&e.shuffle<=0&&(e.shuffle=.6);let s=0,c=0;e.shuffle>0&&(e.perchYaw+=o*Dl(5,t),s=e.shuffle*18,c=i.legs.toe*.8);let l=n.species===nl.PELICAN,u=e.perch.kind===`boat`?this.boatYaw():0,d=nu(i)*(l?.92:1);iu(r,a.x,a.y,a.z,e.perchYaw+u,l?.12:.24,d,s,c,i.legs.toe*.3),this.idleHead(e,t,l?.75:-.12,l?.6:1.2);let f=i.length;tu(r,e.hy,e.hp,0,(l?-.02:.03)*f,(l?-.04:.01)*f),e.stretch=Math.max(0,e.stretch-t),e.stretch<=0&&this.rng()<t/90&&(e.stretch=1.6);let p=Math.sin(Math.PI*Cl(e.stretch/1.6,0,1));e.fold=Math.min(1,e.fold+t*2.5),r.fold=e.fold*(1-p*.85),Xl(r,.2+p*.9,-.2*p,.1,.5-p*.3,.6-p*.4,.1),r.tailPitch=.12,r.tailSpread=.9,n.x=r.pos[0],n.y=r.pos[1],n.z=r.pos[2]}boatYaw(){let e=this.boat.quaternion;return Math.atan2(2*(e.w*e.y+e.x*e.z),1-2*(e.y*e.y+e.x*e.x))}takeoffStep(e,t,n){let r=e.f;e.t+=t,r.fold=Math.max(0,1-e.t/.18),r.legs=Math.max(0,1-e.t/.7),r.extraPitch=.35*Math.max(0,1-e.t/.9);let i=Math.sin(r.yaw),a=Math.cos(r.yaw);r.steer(t,r.x+i*30,r.y+6,r.z+a*30,r.cfg.speed,2,.2,this.wind),r.animate(t),e.t>1.1&&(r.extraPitch=0,r.legs=0,r.fold=0,n())}beginLanding(e,t){let n=e.f,r=this.perchPosition(t,du),i=nu(n.sp)*(n.species===nl.PELICAN?.92:1),a=Cl(Math.hypot(r.x-n.x,r.y+i-n.y,r.z-n.z)/Math.max(4,n.speed)*1.7,1.2,4);e.land={x0:n.x,y0:n.y,z0:n.z,vx:n.vx,vy:n.vy,vz:n.vz,T:a,h:i},e.state=`land`,e.t=0,e.perch=t,t.bird=e}landStep(e,t){let n=e.f,r=e.land;e.t+=t;let i=Math.min(1,e.t/r.T),a=this.perchPosition(e.perch,du),o=a.x,s=a.y+r.h,c=a.z,l=2*i*i*i-3*i*i+1,u=i*i*i-2*i*i+i,d=-2*i*i*i+3*i*i,f=i*i*i-i*i,p=6*i*i-6*i,m=3*i*i-4*i+1,h=-6*i*i+6*i,g=3*i*i-2*i,_=r.T,v=(o-r.x0)*.05,y=(c-r.z0)*.05;n.x=l*r.x0+u*_*r.vx+d*o+f*_*v,n.y=l*r.y0+u*_*r.vy+d*s+f*_*.2,n.z=l*r.z0+u*_*r.vz+d*c+f*_*y;let b=(p*r.x0+m*_*r.vx+h*o+g*_*v)/_,x=(p*r.y0+m*_*r.vy+h*s+g*_*.2)/_,S=(p*r.z0+m*_*r.vz+h*c+g*_*y)/_,C=Math.hypot(b,S);if(C>.3){let e=Math.atan2(b,S),r=El(e,n.yaw);n.bank+=(Cl(r/Math.max(t,.001)*C/9.81,-.6,.6)-n.bank)*Dl(6,t),n.yaw=e}if(n.vx=b,n.vy=x,n.vz=S,n.speed=Math.hypot(C,x),n.gamma=Math.atan2(x,Math.max(C,.1)),n.flare=Tl(.45,.9,i),n.legs=Tl(.3,.75,i),n.flapWant=i>.55?.6:.15,n.animate(t),i>=1){let t=e.perch;e.state=`perched`,e.t=25+this.rng()*120,e.fold=0,e.stretch=.8,e.perchYaw=n.yaw,n.flare=0,n.legs=0,t.bird=e}}updateGull(e,t,n,r){let i=e.f;switch(e.state){case`perched`:{this.perchedPose(e,t);let a=i.P,o=this.threat(n,a.pos[0],a.pos[1],a.pos[2]),s=fu[nl.GULL]*(e.perch.kind===`sand`?1.6:1),c=e.perch.kind===`boat`&&(this.boat.driven||this.boat.speed>.8);e.t-=t*r,o<s||c?(e.alarm=(e.alarm||0)+t,e.alarm>.15+e.id%5*.07&&this.takeOff(e,a.pos[0]-(n?n.x:a.pos[0]),a.pos[2]-(n?n.z:a.pos[2]+1))):e.t<=0?this.takeOff(e,Math.sin(e.perchYaw),Math.cos(e.perchYaw)):e.alarm=0;break}case`takeoff`:this.takeoffStep(e,t,()=>{e.state=`fly`,e.t=12+this.rng()*25,e.goal={x:i.x+Math.sin(i.yaw)*60,y:i.y+8+this.rng()*10,z:i.z+Math.cos(i.yaw)*60}});break;case`fly`:{e.t-=t;let a=e.goal;if(Math.hypot(a.x-i.x,a.z-i.z)<12||e.t<=0){let t=this.rng();if(t<.3||r<.3){let t=this.pickPerch(e,n,r<.3);if(t){e.state=`approach`,e.perch=t,t.bird=e;break}}if(t<.6){e.state=`circle`,e.circle={x:i.x+(this.rng()-.5)*30,z:i.z+(this.rng()-.5)*30,r:14+this.rng()*14,dir:this.rng()<.5?-1:1,y:i.y},e.t=10+this.rng()*20;break}this.newGullGoal(e)}this.flyTo(e,t,a.x,a.y,a.z,i.cfg.speed,1);break}case`circle`:{e.t-=t;let n=e.circle;n.x+=this.wind.x*.25*t,n.z+=this.wind.y*.25*t,n.y=Math.min(n.y+t*.5,45);let r=Math.atan2(i.z-n.z,i.x-n.x)+n.dir*.6;this.flyTo(e,t,n.x+Math.cos(r)*n.r,n.y,n.z+Math.sin(r)*n.r,i.cfg.speed*.9,0,1.6),e.t<=0&&(e.state=`fly`,e.t=15+this.rng()*20,this.newGullGoal(e));break}case`approach`:{let r=this.perchPosition(e.perch,uu),a=-this.wind.x,o=-this.wind.y,s=Math.hypot(a,o)||1,c=r.x-a/s*16,l=r.z-o/s*16,u=Math.hypot(c-i.x,l-i.z);if(this.threat(n,r.x,r.y,r.z)<fu[nl.GULL]*2.5||e.perch.kind===`boat`&&this.boat.driven){this.unperch(e),e.state=`fly`,this.newGullGoal(e);break}u<5?this.beginLanding(e,e.perch):this.flyTo(e,t,c,r.y+2.5,l,i.cfg.speed*.85,1);break}case`land`:this.landStep(e,t)}}newGullGoal(e,t=this.lastViewer){let n=this.rng,r=n();e.goal=t&&r<.35?{x:t.x+(n()-.5)*70,y:7+n()*12,z:Math.max(t.z+(n()-.5)*50,-75)}:r<.6?{x:-120+n()*280,y:4+n()*5,z:-38+n()*12}:{x:-150+n()*380,y:8+n()*30,z:-70+n()*190},e.t=20+n()*20}pickPerch(e,t,n){let r=null,i=-1/0;for(let a of this.perches){if(a.bird||!a.kinds.includes(e.kind)||a.kind===`boat`&&(this.boat.driven||this.boat.speed>.5))continue;let o=this.perchPosition(a,uu);if(this.threat(t,o.x,o.y,o.z)<18)continue;let s=-Math.hypot(o.x-e.f.x,o.z-e.f.z)*.01+this.rng()*2+(n&&a.kind!==`sand`?1:0);s>i&&(i=s,r=a)}return r}flyTo(e,t,n,r,i,a,o,s=1){let c=e.f,l=c.x+c.vx*2,u=c.z+c.vz*2,d=Math.max(this.terrain.heightAt(l,u),this.terrain.heightAt(c.x,c.z),0),f=d+(d>.5?6:2);c.steer(t,n,Math.max(r,f),i,a,o,s,this.wind),c.y<f-1.5&&(c.y+=(f-1.5-c.y)*Dl(3,t)),c.animate(t)}updateTern(e,t,n){let r=e.f,i=e.lane,a=this.water.height(e,r.x,r.z);switch(e.state){case`patrol`:e.t-=t,r.x>i.x1?e.dir=-1:r.x<i.x0&&(e.dir=1),e.dir=e.dir||1,r.headPitch+=(.7-r.headPitch)*Dl(3,t),this.flyTo(e,t,r.x+e.dir*40,i.y+Math.sin(this.time*.4+e.id)*1.5,i.z+Math.sin(this.time*.13+e.id*2)*12,r.cfg.speed,1,.8),e.t<=0&&(e.state=`hover`,e.t=1.5+this.rng()*2.5);break;case`hover`:{e.t-=t,r.hover+=(1-r.hover)*Dl(4,t);let n=this.windYaw(),i=Math.max(this.wind.length(),3),a=r.x+Math.sin(n)*10,o=r.z+Math.cos(n)*10;r.windK=1,r.steer(t,a,r.y,o,i*.95,1,1.5,this.wind),r.x-=r.vx*t*.85,r.z-=r.vz*t*.85,r.flapWant=.7,r.headPitch+=(1.1-r.headPitch)*Dl(5,t),r.animate(t),e.t<=0&&(r.windK=.35,this.rng()<.45?(e.state=`dive`,e.t=0):(e.state=`patrol`,e.t=5+this.rng()*10,r.hover=0));break}case`dive`:e.t+=t,r.hover=Math.max(0,r.hover-t*4),r.dive+=(1-r.dive)*Dl(6,t),r.flapWant=0,r.speed=Math.min(14,r.speed+15*t),r.vy=-r.speed*.85,r.gamma=-1.1,r.x+=Math.sin(r.yaw)*r.speed*.3*t,r.z+=Math.cos(r.yaw)*r.speed*.3*t,r.y+=r.vy*t,r.animate(t),r.y<a+.05&&(this.splash(r.x,a,r.z,.35),e.state=`under`,e.t=.35+this.rng()*.3,e.visible=!1);break;case`under`:e.t-=t,r.y=a-.3,e.t<=0&&(e.visible=!0,r.P.fresh=!0,r.dive=0,r.y=a+.05,r.speed=4,r.vy=2.5,r.pitch=.6,r.flap=1.2,this.splash(r.x,a,r.z,.15),e.state=`patrol`,e.t=6+this.rng()*10)}}splash(e,t,n,r){if(!this.spray)return;let i=this.spray;uu.set(e,t+.05,n),i.emit(uu,du.set(0,3.5*Math.sqrt(r),0),Math.round(110*r),.03+.02*r,xe.DROPLET,{spread:1.6+r*1.5,jitter:.12+.3*r,life:1.3}),i.emit(uu,du.set(0,2.2*Math.sqrt(r),0),Math.round(35*r),.08+.1*r,xe.SPRAY,{spread:.9+r,jitter:.15+.3*r,life:1.1}),i.emit(uu,du.set(0,.2,0),Math.round(18*r)+2,.12+.25*r,xe.FOAM,{spread:.5+.6*r,jitter:.1+.4*r,life:3}),r>.5&&i.emit(uu,du.set(0,.8,0),10,.35,xe.MIST,{spread:.6,jitter:.5,life:2.2})}buildSquadPath(){let e=[],n=e=>5.8*Math.exp(-(((e-z.pier.x)/11)**2)),r=(t,r,i,a,o)=>{for(let s=0;s<=o;s++){let c=wl(t,r,s/o);e.push([c,i+Math.sin(s*.9)*3,a+(i<45?n(c):0)])}};r(-210,230,16,1.1,30);for(let t=1;t<8;t++){let n=-Math.PI/2+t/8*Math.PI;e.push([230+Math.cos(n)*50,66+Math.sin(n)*50,1.1+t*.6])}r(230,-210,116,5,22);for(let t=1;t<8;t++){let n=Math.PI/2+t/8*Math.PI;e.push([-210+Math.cos(n)*50,66+Math.sin(n)*50,5-t*.55])}let i=new t(e.map(e=>new B(e[0],e[2],e[1])),!0,`centripetal`);return{curve:i,length:i.getLength(),pt:new B,tan:new B}}updateSquad(e){let t=this.squadPath;this.squadS=(this.squadS+11*e)%t.length,this.squadFlap-=e,this.squadFlap<=0&&(this.squadFlap=5+this.rng()*7,this.squadBeat=this.time,this.squadBeats=3+Math.floor(this.rng()*4))}squadMember(e,t){let n=this.squadPath,r=e.f,i=2.9+e.slot%2*.4,a=(this.squadS-e.slot*i+n.length)%n.length;n.curve.getPointAt(a/n.length,n.pt),n.curve.getTangentAt(a/n.length,n.tan);let o=(e.slot%2?1:-1)*Math.min(e.slot,1)*.9,s=n.tan.x,c=n.tan.z,l=Math.hypot(s,c)||1,u=n.pt.x-c/l*o,d=n.pt.z+s/l*o,f=this.water.height(e,u,d),p=Math.max(f,0)*.8+n.pt.y+Math.sin(this.time*.7+e.slot)*.15;r.P.fresh&&r.place(u,p,d,Math.atan2(s,c));let m=(u-r.x)/Math.max(t,1e-4),h=(d-r.z)/Math.max(t,1e-4),g=(p-r.y)/Math.max(t,1e-4),_=Math.atan2(s,c),v=El(_,r.yaw)/Math.max(t,1e-4);r.bank+=(Cl(v*11/9.81,-.5,.5)-r.bank)*Dl(3,t),r.yaw=_,r.x=u,r.y=p,r.z=d,r.vx=m,r.vz=h,r.vy=Cl(g,-3,3),r.gamma=Math.atan2(r.vy,11);let y=this.time-(this.squadBeat??-1e3)-e.slot*.38,b=this.squadBeats||0;r.flapWant=y>0&&y<b/r.cfg.freq?.8:0,y>0&&y<.1&&(r.phase=0),r.animate(t)}updatePelican(e,t,n){let r=e.f;switch(e.state){case`line`:this.squadMember(e,t);break;case`perched`:{this.perchedPose(e,t);let i=r.P,a=this.threat(n,i.pos[0],i.pos[1],i.pos[2]);e.t-=t,a<fu[nl.PELICAN]?(e.alarm=(e.alarm||0)+t,e.alarm>.3&&this.takeOff(e,i.pos[0]-n.x,i.pos[2]-n.z)):e.alarm=0,e.t<=0&&e.state===`perched`&&this.takeOff(e,Math.sin(e.perchYaw),Math.cos(e.perchYaw));break}case`takeoff`:this.takeoffStep(e,t,()=>this.startForage(e,r.x+Math.sin(r.yaw)*40,r.z+Math.cos(r.yaw)*40));break;case`forage`:{e.t-=t;let i=e.center,a=Math.atan2(r.z-i.z,r.x-i.x)+i.dir*.5;if(r.headPitch+=(.35-r.headPitch)*Dl(2,t),this.flyTo(e,t,i.x+Math.cos(a)*i.r,i.y,i.z+Math.sin(a)*i.r,r.cfg.speed*.9,1,1.2),e.t<=0){if(this.rng()<.6)e.state=`dive`,e.t=0,e.twist=this.rng()<.5?-1:1;else{let t=this.pickPerch(e,n,!1);t?(e.state=`approach`,e.perch=t,t.bird=e):this.startForage(e,-60+this.rng()*200,10+this.rng()*70)}}break}case`dive`:{e.t+=t;let n=this.water.height(e,r.x,r.z);r.dive+=(1-r.dive)*Dl(3.5,t),r.flapWant=0,r.speed=Math.min(17,r.speed+12*t),r.vy=-r.speed*Math.min(.9,.3+e.t*1.2),r.gamma=Math.asin(Cl(r.vy/r.speed,-.95,0));let i=Math.max(r.speed*Math.cos(r.gamma),0);r.x+=Math.sin(r.yaw)*i*t,r.z+=Math.cos(r.yaw)*i*t,r.y+=r.vy*t,r.twirl=e.twist*Tl(3.5,1,r.y-n)*1.9,r.animate(t),r.y<n+.3&&(this.splash(r.x,n,r.z,1),e.state=`float`,e.t=0,e.floatYaw=r.yaw,r.twirl=0,r.dive=0,r.P.fresh=!0);break}case`float`:{e.t+=t;let i=r.P;i.fresh?Yl(i):Jl(i);let a=this.water.height(e,r.x,r.z);r.y+=(a+.02-r.y)*Dl(6,t),e.floatYaw+=El(this.windYaw(),e.floatYaw)*Dl(.3,t),r.yaw=e.floatYaw,Nl(i.q,r.yaw,.08+Math.sin(this.time*1.3+e.id)*.04,Math.sin(this.time*.9+e.id)*.05),i.pos[0]=r.x,i.pos[1]=r.y,i.pos[2]=r.z;let o=e.t<3?1.1:e.t<4.5?-.9:.55;e.hp+=(o-e.hp)*Dl(3,t),tu(i,0,e.hp,0,-.02,-.03),i.fold=1,Xl(i,.2,0,.1,.5,.6,.1),eu(i),i.tailPitch=-.1,i.tailSpread=.9;let s=this.threat(n,r.x,r.y,r.z);(e.t>10+e.id%4*3||s<9)&&(e.state=`watertakeoff`,e.t=0,r.yaw=this.windYaw()+(this.rng()-.5)*.6,r.speed=1,r.vy=0,r.pitch=.3,r.fold=1,r.flap=.8,r.phase=.3);break}case`watertakeoff`:{e.t+=t;let n=this.water.height(e,r.x,r.z);r.fold=Math.max(0,1-e.t/.3),r.speed=Math.min(11,r.speed+t*4),r.legs=+(e.t<2),r.flapWant=1.25,r.x+=Math.sin(r.yaw)*r.speed*t,r.z+=Math.cos(r.yaw)*r.speed*t,r.vx=Math.sin(r.yaw)*r.speed,r.vz=Math.cos(r.yaw)*r.speed;let i=Tl(1.4,2.6,e.t);r.vy=i*1.2,r.y=Math.max(r.y+r.vy*t,n+.12),r.gamma=.1*i,r.extraPitch=.25*(1-i);let a=r.phase;r.animate(t),i<.9&&r.phase<a&&this.splash(r.x,n,r.z,.12),e.t>3&&(r.extraPitch=0,r.legs=0,this.startForage(e,r.x+Math.sin(r.yaw)*50,r.z+Math.cos(r.yaw)*50));break}case`approach`:{let i=this.perchPosition(e.perch,uu),a=-this.wind.x,o=-this.wind.y,s=Math.hypot(a,o)||1,c=i.x-a/s*22,l=i.z-o/s*22;if(this.threat(n,i.x,i.y,i.z)<12){this.unperch(e),this.startForage(e,r.x,r.z);break}Math.hypot(c-r.x,l-r.z)<6?this.beginLanding(e,e.perch):this.flyTo(e,t,c,i.y+3,l,r.cfg.speed*.85,1);break}case`land`:this.landStep(e,t)}}updateFrigate(e,t){let n=e.f,r=e.circle;r.t+=t,r.x+=(this.wind.x*.3+(e.home.x-r.x)*.01)*t,r.z+=(this.wind.y*.3+(e.home.z-r.z)*.01)*t;let i=r.y+Math.sin(r.t*.05)*20,a=Math.atan2(n.z-r.z,n.x-r.x)+r.dir*.45;n.headYaw+=(r.dir*.25-n.headYaw)*Dl(1,t),this.flyTo(e,t,r.x+Math.cos(a)*r.r,i,r.z+Math.sin(a)*r.r,n.cfg.speed,+(n.y<i-25),1.4)}},mu={GHOST:0,HERMIT:1,BURROW:2},hu=(e,t)=>Math.sign(e)*Math.abs(e)**+t;function gu(e,t){let n=e*Math.PI*2,r=Math.cos(n),i=Math.sin(n),a=t*Math.PI,o=Math.sin(a)**.55,s=Math.cos(a),c=.43*hu(r,.35)*o,l=.5*hu(i,.35)*o*(1-.12*Math.max(0,-r));return c>0&&(c*=1-.05*(1-Math.abs(i))),[l,(s>0?.2*hu(s,.6):.1*hu(s,.8))+.02*Math.cos(n)*o,c]}function _u(e,t){let n=e*Math.PI*2,r=bu(vu,t),i=bu(yu,t),a=i*Math.sin(n),o=i*Math.cos(n),s=.66,c=Math.cos(s),l=Math.sin(s);return[a,.74-r*l+o*c,.05+r*c+o*l]}var vu=[[0,-.9],[.15,-.7],[.35,-.42],[.55,-.12],[.72,.12],[.86,.32],[.95,.46],[1,.5]],yu=[[0,0],[.15,.2],[.35,.42],[.55,.62],[.72,.72],[.86,.66],[.95,.44],[1,.18]],bu=(e,t)=>{if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++)if(t<=e[n][0]){let r=e[n-1],i=e[n],a=(t-r[0])/(i[0]-r[0]);return r[1]+(i[1]-r[1])*(a*a*(3-2*a))}return e[e.length-1][1]};function xu(e,t){let n=e*Math.PI*2,r=1+1.4*Math.max(0,Math.cos(n))**2,i=t<.34?.5*t/.34:.5+(t-.34)/.66*1.6*r,a=Math.exp(-(((t-.4)/.1)**2))*.2,o=t>.34?.12*Math.sin(Math.PI*(t-.34)/.66)*(r-.6):0,s=t<.34?-.05+.2*(t/.34)**2:a+o;return[i*Math.sin(n),Math.max(s,0)*.9+.01,i*Math.cos(n)]}var Su=[gu,_u,xu];function Cu(e){let t=[],n=(e,n,r,i)=>{let a=[.62,.2,-.18,-.6][n],o=e>0?a:Math.PI-a;t.push(new R(e*.44,.06,.2-n*.14,o),new R(r[0],r[1],r[2],i))};if(e===0){for(let e of[1,-1])for(let t=0;t<4;t++)n(e,t,[.58-t*.02,.28,.55-Math.abs(t-1.5)*.05],.045);t.push(new R(.22,.05,.38,1.25),new R(.3,.22,.34,.07)),t.push(new R(-.22,.05,.38,Math.PI-1.25),new R(.26,.18,.27,.055)),t.push(new R(.36,.17,.4,1.35),new R(.2,.18,0,.05)),t.push(new R(-.36,.17,.4,Math.PI-1.35),new R(.2,.18,0,.05))}else if(e===1){for(let e of[1,-1])for(let t=0;t<4;t++)n(e,t,t<2?[.36,.22,.34]:[0,0,0],.06);for(let e=0;e<8;e+=2)t[e].z+=.32;t.push(new R(.14,.12,.62,1.35),new R(.18,.14,.34,.1)),t.push(new R(-.14,.12,.6,Math.PI-1.35),new R(.14,.1,.2,.065)),t.push(new R(.08,.3,.66,1.45),new R(.18,.1,0,.035)),t.push(new R(-.08,.3,.66,Math.PI-1.45),new R(.18,.1,0,.035))}else for(let e=0;e<12;e++)t.push(new R,new R);return t}function wu(){let e=[],t=Su.length,n=new Float32Array(t*110*8),r=(e,t)=>e*12+t%12;for(let t=0;t<8;t++)for(let n=0;n<12;n++)e.push(r(t,n),r(t+1,n),r(t,n+1),r(t,n+1),r(t+1,n),r(t+1,n+1));for(let t=0;t<12;t++)e.push(108,r(0,t),r(0,t+1)),e.push(109,r(8,t+1),r(8,t));for(let i=0;i<t;i++){let t=Su[i],a=new Float32Array(330),o=new Float32Array(110);for(let e=0;e<9;e++){let n=(e+1)/10;for(let i=0;i<12;i++)a.set(t(i/12,n),r(e,i)*3),o[r(e,i)]=n}a.set(t(0,0),324),a.set(t(0,1),327),o[108]=0,o[109]=1;let s=new w;s.setAttribute(`position`,new Ye(a,3)),s.setIndex(e.slice()),s.computeVertexNormals();let c=s.attributes.normal.array;for(let e=0;e<110;e++){let t=e<108?e%12/12:0;n.set([a[e*3],a[e*3+1],a[e*3+2],t,c[e*3],c[e*3+1],c[e*3+2],o[e]],(i*110+e)*8)}}let i=[],o=[],s=110;for(let e=0;e<110;e++)i.push(-1,0,0,0),o.push(0,0);let c=(e,t,n,r,a,c)=>(i.push(e,t,n,r),o.push(a,c),s++);for(let t=0;t<12;t++){let n=t===8||t===9,r=t>=10,i=n?[[0,0,1],[1,0,1],[2,0,1.6],[2,.45,2.1],[2,1,.9]]:r?[[0,0,1],[1,0,.8],[1,.5,1.6],[1,1,1.3]]:[[0,0,1.15],[1,0,1],[2,0,.8]],a=s;for(let[e,n,r]of i)for(let i=0;i<4;i++){let a=i/4*Math.PI*2+Math.PI/4;c(t,e,n,r,Math.cos(a),Math.sin(a))}let o=c(t,r?1:2,n?1.18:r?1.12:1,0,0,0),l=i.length;for(let t=0;t<l-1;t++)for(let n=0;n<4;n++){let r=a+t*4+n,i=a+t*4+(n+1)%4;e.push(r,r+4,i,i,r+4,i+4)}for(let t=0;t<4;t++)e.push(a+(l-1)*4+t,o,a+(l-1)*4+(t+1)%4)}let l=new w,u=new Float32Array(s*3),d=new Float32Array(s*3);for(let e=0;e<s;e++)d[e*3+1]=1;l.setAttribute(`position`,new Ye(u,3)),l.setAttribute(`normal`,new Ye(d,3)),l.setAttribute(`aLimb`,new a(i,4)),l.setAttribute(`aRing`,new a(o,2)),l.setIndex(e);let f=[];for(let e=0;e<t;e++)f.push(...Cu(e));return{geometry:l,bodyData:n,limbs:f,species:t,vertices:s,triangles:e.length/3}}var Tu=6,Eu=e=>{let t=String(+e.toFixed(6));return t.includes(`.`)||t.includes(`e`)?t:t+`.0`},Du=(e,t,n)=>`vec3f( ${Eu(e**2.2)}, ${Eu(t**2.2)}, ${Eu(n**2.2)} )`,Ou=[0,Math.PI,0,Math.PI,Math.PI,0,Math.PI,0],ku=class{constructor({capacity:e=160}={}){let t=wu();this.template=t,this.bodyBuffer=new De({label:`critterBodies`,count:t.bodyData.length/4,type:`vec4f`,data:t.bodyData}),this.limbs=t.limbs,this.records=new Bl(`critterInstances`,e,Tu),this.material=this.createMaterial(),this.mesh=Vl(`Critters`,t.geometry,this.material,this.records,{castShadow:!1}),this.triangles=t.triangles}begin(){this.records.begin()}write(e){let t=this.records.push();if(t<0)return;let n=this.records.data;n[t]=e.x,n[t+1]=e.y,n[t+2]=e.z,n[t+3]=e.scale,n[t+4]=e.q[0],n[t+5]=e.q[1],n[t+6]=e.q[2],n[t+7]=e.q[3],n[t+8]=e.species,n[t+9]=e.phase,n[t+10]=e.stride,n[t+11]=e.lift,n[t+12]=e.out,n[t+13]=e.eyes,n[t+14]=e.claws,n[t+15]=e.seed,n[t+16]=e.px,n[t+17]=e.py,n[t+18]=e.pz,n[t+19]=e.pPhase,n[t+20]=e.pq[0],n[t+21]=e.pq[1],n[t+22]=e.pq[2],n[t+23]=e.pq[3]}commit(){this.records.commit()}get count(){return this.records.count}createMaterial(){let e=this.records,t=t=>e.field(t),n=Ou.map(e=>new R(e,0,0,0)),r=new We({name:`critterJoints`,deps:[Ol],code:`
struct CritterJoints { j0: vec3f, j1: vec3f, j2: vec3f, j3: vec3f, r: f32 };

fn critterDir( az: f32, el: f32 ) -> vec3f { return vec3f( cos( az ) * cos( el ), sin( el ), sin( az ) * cos( el ) ); }

fn critterJoints( si: u32, k: u32, ph: f32, stride: f32, lift: f32, outK: f32, eyes: f32, claws: f32 ) -> CritterJoints {
	let a = mat.critterLimbs[ si * 24u + k * 2u ];
	let L = mat.critterLimbs[ si * 24u + k * 2u + 1u ];
	let kf = f32( k );
	let isLeg = kf < 7.5; let isClaw = kf > 7.5 && kf < 9.5;
	let side = select( -1.0, 1.0, a.x > 0.0 );
	let p = ph + mat.critterGait[ min( k, 7u ) ].x;
	let swing = max( sin( p ), 0.0 ) * stride;
	let az = a.w + cos( p ) * stride * 0.28 * select( 0.0, 1.0, isLeg );
	let j0 = vec3f( a.x, a.y + lift, a.z );
	var j1 = vec3f( 0.0 ); var j2 = vec3f( 0.0 ); var j3 = vec3f( 0.0 );
	if ( isLeg ) {
		// merus up and out, carpus level, dactyl reaching down to the ground
		j1 = j0 + critterDir( az, 0.62 + swing * 0.22 ) * L.x;
		j2 = j1 + critterDir( az, -0.15 + swing * 0.15 ) * L.y;
		let e3 = asin( clamp( - j2.y / max( L.z, 1e-4 ), -0.99, -0.25 ) ) + swing * 0.25;
		j3 = j2 + critterDir( az, e3 ) * L.z;
	} else if ( isClaw ) {
		// chelipeds folded in front of the mouth, lifted when feeding / threatening
		let inward = side * 0.95;
		j1 = j0 + critterDir( az, -0.35 + claws * 0.5 ) * L.x;
		j2 = j1 + critterDir( az + inward, 0.25 + claws * 0.6 ) * L.y;
		j3 = j2 + critterDir( az + inward * 1.55, -0.25 + claws * 0.4 ) * L.z;
	} else {
		// eyestalks: up when alert, folded along the front edge when running for the burrow
		let el = mix( 0.05, 1.3, eyes );
		j1 = j0 + critterDir( az, el * 0.8 ) * L.x;
		j2 = j1 + critterDir( az, el ) * L.y;
		j3 = j2;
	}
	// hermit crabs pull everything back into the aperture
	let hole = vec3f( 0.0, lift + 0.32, 0.5 );
	let isHermit = si == ${mu.HERMIT}u;
	let k2 = select( 1.0, outK, isHermit );
	var J: CritterJoints;
	J.j0 = mix( hole, j0, k2 ); J.j1 = mix( hole, j1, k2 ); J.j2 = mix( hole, j2, k2 ); J.j3 = mix( hole, j3, k2 );
	J.r = L.w * select( 1.0, outK * 0.7 + 0.3, isHermit );
	return J;
}

// a vertex of limb k at ( segment, t, radius ) around the segment; returns position (xyz) and
// writes the normal
fn critterLimbVertex( J: CritterJoints, seg: f32, t: f32, rs: f32, ring: vec2f, n: ptr<function, vec3f> ) -> vec3f {
	let a = select( select( J.j2, J.j1, seg < 1.5 ), J.j0, seg < 0.5 );
	let b = select( select( J.j3, J.j2, seg < 1.5 ), J.j1, seg < 0.5 );
	let d0 = b - a;
	let d = d0 / max( length( d0 ), 1e-5 );
	let rf = select( vec3f( 0.0, 1.0, 0.0 ), vec3f( 1.0, 0.0, 0.0 ), abs( d.y ) > 0.9 );
	let ax = normalize( cross( d, rf ) );
	let ay = cross( ax, d );
	let radial = ax * ring.x + ay * ring.y;
	*n = normalize( radial + d * select( 0.0, 1.0, rs < 0.01 ) );
	return mix( a, b, t ) + radial * ( J.r * rs );
}
`});return new Me({name:`Critters`,roughness:.6,metalness:0,underwaterLighting:`none`,modules:[Ol,r],uniforms:{critterLimbs:[`vec4f[${this.limbs.length}]`,this.limbs],critterGait:[`vec4f[8]`,n]},storage:{critterInstances:e.buffer,critterBodies:this.bodyBuffer},attributes:{aLimb:`vec4f`,aRing:`vec2f`},varyings:{vCritInfo:`vec4f`,vCritLocal:`vec3f`},vertex:`
	let r0 = ${t(0)}; let q = ${t(1)}; let r2 = ${t(2)}; let r3 = ${t(3)}; let p4 = ${t(4)}; let pq = ${t(5)};
	let si = u32( r2.x + 0.5 );
	let lift = r2.w; let outK = r3.x;
	var pl = vec3f( 0.0 ); var pp = vec3f( 0.0 ); var nl = vec3f( 0.0, 1.0, 0.0 );
	var info = vec4f( 0.0 );
	let k = v.aLimb.x;

	if ( k < 0.0 ) {

		// body grid: carapace / shell (lifted on the legs) or the burrow mound
		let base = ( si * 110u + v.vertex ) * 2u;
		let A = critterBodies[ base ]; let B = critterBodies[ base + 1u ];
		let up = select( lift, 0.0, si == ${mu.BURROW}u );
		pl = A.xyz + vec3f( 0.0, up, 0.0 );
		nl = B.xyz;
		pp = pl;
		info = vec4f( 0.0, A.w, B.w, 0.0 );

	} else {

		let ki = u32( k );
		let J = critterJoints( si, ki, r2.y, r2.z, lift, outK, r3.y, r3.z );
		var n = vec3f( 0.0 );
		pl = critterLimbVertex( J, v.aLimb.y, v.aLimb.z, v.aLimb.w, v.aRing, &n );
		nl = n;
		let Jp = critterJoints( si, ki, p4.w, r2.z, lift, outK, r3.y, r3.z );
		var np = vec3f( 0.0 );
		pp = critterLimbVertex( Jp, v.aLimb.y, v.aLimb.z, v.aLimb.w, v.aRing, &np );
		let part = select( select( 3.0, 2.0, k < 9.5 ), 1.0, k < 7.5 );
		info = vec4f( part, v.aLimb.y + v.aLimb.z, v.aLimb.w, 0.0 );

	}

	// ghost crabs sink into their burrow (the sand hides what is below)
	let sink = select( 0.0, ( 1.0 - outK ) * 1.3, si == ${mu.GHOST}u );
	pl.y -= sink;
	pp.y -= sink;
	o.vCritLocal = pl;
	o.vCritInfo = vec4f( info.xyz, r2.x + fract( r3.w ) * 0.9 );
	let world = r0.xyz + rotateQ( q, pl * r0.w );
	let prev = p4.xyz + rotateQ( pq, pp * r0.w );
	v.useWorld = true;
	v.worldPos = world;
	v.worldNormal = rotateQ( q, nl );
	v.prevWorldPos = prev;
`,surface:`
	let vInfo = in.vs.vCritInfo;
	let part = floor( vInfo.x + 0.5 );
	let u = vInfo.y; let v = vInfo.z;
	let species = floor( vInfo.w ); let seed = fract( vInfo.w ) / 0.9;
	let P = in.vs.vCritLocal;
	let n = mx_noise_float3( P * 14.0 + seed * 17.0 );
	var c = vec3f( 0.5 );
	var rough = 0.6;

	if ( species == ${Eu(mu.GHOST)} ) {

		// ghost crab: pale straw carapace with fine granules, whitish legs and claws, black
		// club-shaped eyes on the stalks
		let straw = mix( ${Du(.8,.73,.58)}, ${Du(.88,.83,.7)}, n * 0.5 + 0.5 );
		let body = straw * mix( 0.86, 1.04, smoothstep( 0.0, 0.18, P.y ) );
		let legs = mix( ${Du(.86,.82,.72)}, ${Du(.7,.62,.5)}, smoothstep( 0.8, 1.0, fract( u ) ) * 0.5 );
		let claw = mix( ${Du(.9,.87,.8)}, ${Du(.78,.7,.75)}, smoothstep( 1.6, 2.3, u ) );
		let eye = mix( ${Du(.8,.75,.62)}, ${Du(.04,.04,.045)}, smoothstep( 1.25, 1.4, u ) );
		c = select( select( select( eye, claw, part == 2.0 ), legs, part == 1.0 ), body, part == 0.0 );
		rough = select( 0.55, 0.15, part == 3.0 && u > 1.3 );

	} else if ( species == ${Eu(mu.HERMIT)} ) {

		// hermit crab: turban shell (banded / mottled / chequered by seed), red-orange legs
		// with pale tips, a purple claw; the aperture shows the crab's dark body
		let turns = u + v * 3.2; // spiral: sutures along u + v * turns
		let suture = smoothstep( 0.9, 0.97, fract( turns ) ) * smoothstep( 0.05, 0.3, v );
		let kind = floor( fract( seed * 3.7 ) * 3.0 );
		let c1 = select( select( ${Du(.85,.8,.7)}, ${Du(.72,.42,.2)}, kind == 1.0 ), ${Du(.9,.86,.78)}, kind == 0.0 );
		let c2 = select( select( ${Du(.55,.35,.22)}, ${Du(.35,.18,.08)}, kind == 1.0 ), ${Du(.12,.11,.1)}, kind == 0.0 );
		let bands = select(
			smoothstep( 0.2, 0.8, sin( v * 31.0 + n * 2.0 ) ),
			smoothstep( 0.3, 0.7, sin( u * ${Eu(43.9824)} + sin( v * 40.0 ) * 1.5 ) ), // zigzag
			kind == 0.0 );
		let shellC = mix( c1, c2, bands * 0.8 ) * ( 1.0 - suture * 0.5 ) * ( n * 0.12 + 0.94 );
		let aperture = smoothstep( 0.86, 0.93, v );
		let body = mix( shellC, ${Du(.35,.12,.08)}, aperture );
		let legs = mix( ${Du(.72,.28,.12)}, ${Du(.9,.78,.6)}, smoothstep( 2.6, 3.0, u ) );
		let claw = mix( ${Du(.42,.14,.4)}, ${Du(.85,.5,.2)}, smoothstep( 2.5, 3.1, u ) );
		c = select( select( select( ${Du(.1,.08,.06)}, claw, part == 2.0 ), legs, part == 1.0 ), body, part == 0.0 );
		rough = select( 0.5, 0.45, part == 0.0 );

	} else {

		// burrow: dark shaft, damp dug-out sand around the lip, loose clumps fanned out; the
		// rim fades into the beach
		let dry = ${Du(.86,.79,.64)} * ( n * 0.1 + 0.95 );
		let damp = ${Du(.66,.58,.45)};
		let clumps = smoothstep( 0.35, 0.55, mx_noise_float3( P * 38.0 + seed * 5.0 ) );
		let sand = mix( mix( damp, dry, smoothstep( 0.4, 0.75, v ) ), dry * 1.06, clumps * 0.5 );
		let hole = smoothstep( 0.36, 0.2, v );
		c = mix( sand, ${Du(.035,.03,.025)}, hole );
		rough = 0.9;
		// dithered fade at the outer edge (resolved by the temporal filter)
		let fade = smoothstep( 1.0, 0.72, v );
		let noise = interleavedGradientNoise( in.pixel + fract( frame.time * 7.13 ) * 97.0 );
		if ( noise > fade ) { discard; }

	}

	s.albedo = c;
	s.roughness = rough;
`})}},Au=36,ju=34,Mu=32,Nu=14,Pu=12,Fu=class{constructor({terrain:e,village:t=null,colliders:n=null,vegetation:r=null,seed:i=5}){this.terrain=e,this.rng=et(i),this.burrows=this.placeBurrows(t,n),this.homes=this.placeHomes(r,n),this.grid=new Map,this.burrows.forEach((e,t)=>this.cell(e.x,e.z).push(t)),this.ghosts=[],this.hermits=[],this.time=0,this.scan=0,this.nearBurrows=[],this._rec={x:0,y:0,z:0,scale:1,q:[0,0,0,1],species:0,phase:0,stride:0,lift:0,out:1,eyes:1,claws:0,seed:0,px:0,py:0,pz:0,pPhase:0,pq:[0,0,0,1]}}cell(e,t){let n=Math.floor(e/Pu)*4096+Math.floor(t/Pu),r=this.grid.get(n);return r||this.grid.set(n,r=[]),r}okGround(e,t,n,r){let i=this.terrain;if(n&&n.groundHeightAt(e,t,100)>-1/0)return!1;if(r&&r.getFootprints){for(let n of r.getFootprints())if(Math.hypot(n.x-e,n.z-t)<n.r)return!1}let a=.8,o=i.heightAt(e+a,t)-i.heightAt(e-a,t),s=i.heightAt(e,t+a)-i.heightAt(e,t-a);return Math.hypot(o,s)/(2*a)<.22}sandAt(e,t){let n=this.terrain,r=Math.floor((e-n.origin)/n.texel),i=Math.floor((t-n.origin)/n.texel);return r<0||i<0||r>=n.res||i>=n.res?0:n.sand[i*n.res+r]/255}placeBurrows(e,t){let n=this.terrain,r=this.rng,i=[],a=z.beach;for(let o=a.xMin+4;o<a.xMax-4;o+=1.7)for(let a=-110;a<-40;a+=1.7){let s=o+(r()-.5)*1.6,c=a+(r()-.5)*1.6,l=n.heightAt(s,c);if(l<1||l>4.5||this.sandAt(s,c)<.75||Math.abs(s-z.pier.x)<4.5)continue;let u=.16*Tl(1,1.4,l)*(1-.6*Tl(2.5,4.5,l));r()>u||this.okGround(s,c,t,e)&&(i.some(e=>Math.abs(e.x-s)<2.2&&Math.abs(e.z-c)<2.2)||i.push({x:s,z:c,y:l,yaw:r()*Sl,seed:r(),size:.85+r()*.35,resident:r()<.75,crab:null,hideT:r()*30}))}return i}placeHomes(e,t){let n=this.rng,r=[],i=z.beach,a=e&&e.records?e.records.palms:[];for(let e of a){if(e.x<i.xMin||e.x>i.xMax||e.z<-130||e.z>-50||e.y<1||e.y>9||n()>.55)continue;let a=n()*Sl,o=.8+n()*2.2,s=e.x+Math.cos(a)*o,c=e.z+Math.sin(a)*o;this.okGround(s,c,t,null)&&r.push({x:s,z:c,seed:n(),crab:null})}for(let e=0;e<40&&r.length<60;e++){let e=i.xMin+10+n()*(i.xMax-i.xMin-20),a=-100;for(;a<-45&&!(this.terrain.heightAt(e,a)<3.2);a+=1);Math.abs(e-z.pier.x)<5||!this.okGround(e,a-2,t,null)||r.push({x:e,z:a-2-n()*4,seed:n(),crab:null})}return r}update(e,t,n,r,i=null){this.time+=e;let a=r.position,o=be.night.value,s=be.sunDir.value.y;this.activity=Cl(.45+.5*Math.max(o,Tl(.35,.05,s)),0,.95),this.scan-=e,this.scan<=0&&(this.scan=.25,this.assign(a));for(let n of this.ghosts)this.updateGhost(n,e,t);for(let n of this.hermits)this.updateHermit(n,e,t);let c=this._rec;for(let e of this.nearBurrows){let t=Math.hypot(e.x-a.x,e.z-a.z);t>ju||(this.burrowRecord(e,c,Tl(ju,ju*.75,t)),n.write(c))}for(let e of this.ghosts)if(e.visible){if(this.crabRecord(e,c,a),c.scale<=0)continue;n.write(c),i&&i.add(e.x,e.y,e.z,c.scale*.75,c.scale*(e.lift+.12),Tl(.35,.8,e.out),e.sx,e.sz)}for(let e of this.hermits)this.crabRecord(e,c,a),!(c.scale<=0)&&(n.write(c),i&&i.add(e.x,e.y,e.z,c.scale*.8,c.scale*.45,.9,e.sx,e.sz))}assign(e){let t=this.nearBurrows;t.length=0;let n=Math.ceil(Au/Pu),r=Math.floor(e.x/Pu),i=Math.floor(e.z/Pu);for(let a=r-n;a<=r+n;a++)for(let r=i-n;r<=i+n;r++){let n=this.grid.get(a*4096+r);if(n)for(let r of n){let n=this.burrows[r];Math.hypot(n.x-e.x,n.z-e.z)<Au&&t.push(n)}}for(let t=this.ghosts.length-1;t>=0;t--){let n=this.ghosts[t];Math.hypot(n.home.x-e.x,n.home.z-e.z)>40&&(n.home.crab=null,this.ghosts.splice(t,1))}t.sort((t,n)=>Math.hypot(t.x-e.x,t.z-e.z)-Math.hypot(n.x-e.x,n.z-e.z));for(let n of t){if(this.ghosts.length>=Mu)break;!n.crab&&n.resident&&(n.crab=this.spawnGhost(n,Math.hypot(n.x-e.x,n.z-e.z)),this.ghosts.push(n.crab))}for(let t=this.hermits.length-1;t>=0;t--){let n=this.hermits[t];Math.hypot(n.home.x-e.x,n.home.z-e.z)>32.8&&(n.home.crab=null,this.hermits.splice(t,1))}for(let t of this.homes){if(this.hermits.length>=Nu)break;t.crab||Math.hypot(t.x-e.x,t.z-e.z)>Au*.8||(t.crab=this.spawnHermit(t),this.hermits.push(t.crab))}}newCrab(e,t,n){return{species:e,home:t,seed:n,x:t.x,z:t.z,y:0,yaw:this.rng()*Sl,bodyYaw:0,speed:0,vx:0,vz:0,phase:this.rng()*Sl,pPhase:0,stride:0,lift:.3,out:1,eyes:1,claws:0,state:`idle`,t:1,tx:t.x,tz:t.z,want:0,q:[0,0,0,1],pq:[0,0,0,1],px:0,py:0,pz:0,fresh:!0,visible:!0,fade:0,alarm:0,feed:0,size:e===mu.GHOST?(.034+n*.022)*t.size:.028+n*.016}}spawnGhost(e,t){let n=this.newCrab(mu.GHOST,e,e.seed);if(this.rng()<this.activity&&t>12){let t=this.rng()*Sl,r=.5+this.rng()*4;n.x=e.x+Math.cos(t)*r,n.z=e.z+Math.sin(t)*r,n.state=`idle`,n.t=.5+this.rng()*3}else n.state=`hidden`,n.out=0,n.visible=!1,n.x=e.x,n.z=e.z,n.t=3+this.rng()*20;return n.bodyYaw=this.rng()*Sl,n}spawnHermit(e){let t=this.newCrab(mu.HERMIT,e,e.seed);t.state=`idle`,t.t=this.rng()*5,t.eyes=1;let n=this.rng()*Sl;return t.x=e.x+Math.cos(n)*this.rng()*2,t.z=e.z+Math.sin(n)*this.rng()*2,t.lift=.08,t}threat(e,t){if(!t||t.mode===`boat`)return{d:1e9,closing:0};let n=e.x-t.x,r=e.z-t.z,i=Math.hypot(n,r);return Math.abs(t.y-e.y)>6?{d:1e9,closing:0}:{d:i,closing:t.speed}}moveTo(e,t,n,r=12){let i=e.tx-e.x,a=e.tz-e.z,o=Math.hypot(i,a),s=o<.02?0:Math.min(n,o*6);if(e.speed+=Cl(s-e.speed,-r*2*t,r*t),o>1e-4){let n=Math.min(e.speed*t,o);if(e.vx=i/o*e.speed,e.vz=a/o*e.speed,e.x+=i/o*n,e.z+=a/o*n,e.species===mu.GHOST){let n=Math.atan2(i,a),r=n+Math.PI/2,o=n-Math.PI/2,s=Math.abs(El(r,e.bodyYaw))<Math.abs(El(o,e.bodyYaw))?r:o;e.bodyYaw+=El(s,e.bodyYaw)*Dl(14,t)}else e.bodyYaw+=El(Math.atan2(i,a),e.bodyYaw)*Dl(3,t)}return o}pickSpot(e,t,n,r=0){let i=this.rng()*Sl,a=t+this.rng()*(n-t);e.tx=e.home.x+Math.cos(i)*a,e.tz=e.home.z+Math.sin(i)*a+r}updateGhost(e,t,n){let r=e.home;e.pPhase=e.phase;let i=this.threat(e,n),a=i.d<6.5+i.closing*1.2,o=i.d<10+i.closing*1.5;switch(e.t-=t,e.state){case`hidden`:e.visible=!1,e.out=0,i.d<10&&(e.t=Math.max(e.t,4+this.rng()*6)),e.t<=0&&(e.state=`peek`,e.t=1.5+this.rng()*3,e.x=r.x,e.z=r.z,e.visible=!0,e.fresh=!0);break;case`peek`:e.out+=(.45-e.out)*Dl(3,t),e.eyes=1,o?(e.state=`enter`,e.t=.3):e.t<=0&&(e.state=`emerge`,e.t=.5);break;case`emerge`:e.out=Math.min(1,e.out+t*1.6),o?e.state=`enter`:e.out>=1&&(e.state=`idle`,e.t=1+this.rng()*3);break;case`idle`:if(e.feed+=t*4,e.claws=.25+.25*Math.max(0,Math.sin(e.feed)),this.moveTo(e,t,0),a)this.flee(e,n);else if(o)e.state=`freeze`,e.t=.8+this.rng()*1.5;else if(e.t<=0){let t=this.rng();t<.15&&this.time>2?e.state=`return`:(e.state=t<.45?`dash`:`walk`,this.pickSpot(e,.5,t<.45?5:2.5,this.rng()<.2?3:0),e.t=5)}break;case`walk`:case`dash`:{let r=e.state===`dash`?1.2+e.seed*.9:.12+e.seed*.1,i=this.moveTo(e,t,r);e.claws=.1,a?this.flee(e,n):o?(e.state=`freeze`,e.t=.6+this.rng()*1.5):(i<.05||e.t<=0)&&(e.state=`idle`,e.t=1+this.rng()*5);break}case`freeze`:this.moveTo(e,t,0,30),e.claws=.05,a?this.flee(e,n):e.t<=0&&(o?this.flee(e,n):(e.state=`idle`,e.t=1+this.rng()*2));break;case`flee`:{let n=this.moveTo(e,t,2.1+e.seed*.9,25);e.claws=0,e.eyes=e.target?.6:1,n<.08&&(e.target?(e.state=`enter`,e.t=.25):(e.state=`freeze`,e.t=2+this.rng()*3));break}case`return`:{e.tx=r.x,e.tz=r.z;let i=this.moveTo(e,t,.3+e.seed*.2);a?this.flee(e,n):i<.05&&(e.state=`enter`,e.t=.4);break}case`enter`:e.speed=0,e.x+=(e.home.x-e.x)*Dl(20,t),e.z+=(e.home.z-e.z)*Dl(20,t),e.out=Math.max(0,e.out-t/.22),e.eyes=Math.max(0,e.eyes-t*4),e.out<=0&&(e.state=`hidden`,e.visible=!1,e.t=12+this.rng()*25+(1-this.activity)*30)}let s=e.size,c=Cl(e.speed/(s*2.4),0,13);e.phase=(e.phase+Sl*c*t)%(Sl*64),e.stride+=(Cl(e.speed/(s*10),0,1)-e.stride)*Dl(10,t);let l=e.state===`freeze`?.26:e.speed>.6?.4:.32;e.lift+=(l-e.lift)*Dl(8,t),e.state!==`enter`&&e.state!==`peek`&&(e.eyes+=(1-e.eyes)*Dl(6,t))}flee(e,t){e.state=`flee`;let n=e.x-t.x,r=e.z-t.z,i=Math.hypot(n,r)||1,a=null,o=-1/0,s=t=>{if(t.crab&&t.crab!==e)return;let s=t.x-e.x,c=t.z-e.z,l=Math.hypot(s,c);if(l>11)return;let u=l>.01?(s*n+c*r)/(l*i):1;if(u<-.35&&l>1.2)return;let d=-l*.5+u*2+(t===e.home?1.5:0);d>o&&(o=d,a=t)};s(e.home);for(let e of this.nearBurrows)s(e);if(a)a!==e.home&&(e.home.crab=null,e.home=a,a.crab=e),e.target=a,e.tx=a.x,e.tz=a.z;else{e.target=null;let t=Math.atan2(n,r)+(this.rng()-.5)*1.2,i=4+this.rng()*5;e.tx=e.x+Math.sin(t)*i,e.tz=e.z+Math.cos(t)*i}}updateHermit(e,t,n){e.pPhase=e.phase;let r=this.threat(e,n);e.t-=t;let i=r.d<2.2+r.closing*.6;switch(e.state){case`idle`:this.moveTo(e,t,0),i?this.withdraw(e):e.t<=0&&(e.state=`walk`,this.pickSpot(e,0,3),e.t=20);break;case`walk`:{let n=this.moveTo(e,t,.035+e.seed*.03,.3);i?this.withdraw(e):(n<.03||e.t<=0)&&(e.state=`idle`,e.t=3+this.rng()*12);break}case`withdrawn`:e.speed=0,e.out=Math.max(0,e.out-t/.25),r.d<4&&(e.t=Math.max(e.t,6+this.rng()*8)),e.t<=0&&(e.state=`emerge`);break;case`emerge`:e.out=Math.min(1,e.out+t/2.5),i?this.withdraw(e):e.out>=1&&(e.state=`idle`,e.t=2+this.rng()*4)}let a=e.size;e.phase=(e.phase+Sl*Cl(e.speed/(a*1.6),0,6)*t)%(Sl*64),e.stride+=(Cl(e.speed/(a*3),0,1)-e.stride)*Dl(6,t),e.lift+=((e.out>.5?.14:0)*e.out-e.lift)*Dl(6,t),e.claws=.15,e.eyes=e.out}withdraw(e){e.state=`withdrawn`,e.t=8+this.rng()*10}crabRecord(e,t,n){let r=this.terrain,i=Math.hypot(e.x-n.x,e.z-n.z),a=e.fade=Math.min(1,e.fade+.05);if(t.scale=e.size*Tl(ju,ju*.72,i)*a,t.scale<=0)return;let o=r.heightAt(e.x,e.z);e.y=o;let s=.15,c=r.heightAt(e.x-s,e.z)-r.heightAt(e.x+s,e.z),l=r.heightAt(e.x,e.z-s)-r.heightAt(e.x,e.z+s),u=Math.hypot(c,2*s,l);e.sx=-c/(2*s),e.sz=-l/(2*s);for(let t=0;t<4;t++)e.pq[t]=e.q[t];if(zl(e.q,e.bodyYaw,c/u,2*s/u,l/u),e.fresh){e.px=e.x,e.py=o,e.pz=e.z;for(let t=0;t<4;t++)e.pq[t]=e.q[t];e.pPhase=e.phase,e.fresh=!1}t.x=e.x,t.y=o,t.z=e.z;for(let n=0;n<4;n++)t.q[n]=e.q[n],t.pq[n]=e.pq[n];t.species=e.species,t.phase=e.phase,t.pPhase=e.pPhase,t.stride=e.stride,t.lift=e.lift,t.out=e.out,t.eyes=e.eyes,t.claws=e.claws,t.seed=e.seed,t.px=e.px,t.py=e.py,t.pz=e.pz,e.px=e.x,e.py=o,e.pz=e.z}burrowRecord(e,t,n){let r=this.terrain;if(t.x=e.x,t.y=e.y,t.z=e.z,t.scale=.05*e.size*n,!e.q){e.q=[0,0,0,1];let t=.3,n=r.heightAt(e.x-t,e.z)-r.heightAt(e.x+t,e.z),i=r.heightAt(e.x,e.z-t)-r.heightAt(e.x,e.z+t),a=Math.hypot(n,2*t,i);zl(e.q,e.yaw,n/a,2*t/a,i/a)}for(let n=0;n<4;n++)t.q[n]=t.pq[n]=e.q[n];t.species=mu.BURROW,t.phase=t.pPhase=0,t.stride=0,t.lift=0,t.out=1,t.eyes=0,t.claws=0,t.seed=e.seed,t.px=e.x,t.py=e.y,t.pz=e.z}},Iu=class{constructor({capacity:e=160}={}){this.records=new Bl(`blobInstances`,e,2);let t=this.records,n=new O(2,2);n.rotateX(-Math.PI/2);let r=e=>t.field(e),i=new Me({name:`ContactShadows`,lit:!1,transparent:!0,blending:`premultiplied`,depthWrite:!1,velocityWeight:0,storage:{blobInstances:t.buffer},varyings:{vBlobUV:`vec2f`,vBlobInfo:`vec4f`},vertex:`
	let r0 = ${r(0)}; let r1 = ${r(1)};
	// the quad covers the blob and its sun shadow (offset away from the light, stretched)
	let L = frame.sunDir;
	let lh = max( length( L.xz ), 1e-3 );
	let dir = - L.xz / lh;
	let reach = min( r1.x * lh / max( L.y, 0.12 ), r0.w * 4.0 );
	let p = v.position;
	let side = vec2f( dir.y, - dir.x ); // (keeps the winding: the quad faces up)
	let s = r0.w * 1.6;
	let along = p.z * ( s + reach * 0.5 ) + reach * 0.5;
	let xz = r0.xz + dir * along + side * ( p.x * s );
	o.vBlobUV = vec2f( along, p.x * s );
	o.vBlobInfo = vec4f( r0.w, reach, r1.y, L.y );
	let off = xz - r0.xz;
	v.useWorld = true;
	v.worldPos = vec3f( xz.x, r0.y + off.x * r1.z + off.y * r1.w + 0.012, xz.y );
	v.worldNormal = vec3f( 0.0, 1.0, 0.0 );
`,surface:`
	let vUV = in.vs.vBlobUV; let vInfo = in.vs.vBlobInfo;
	let r = vInfo.x; let reach = vInfo.y; let dark = vInfo.z;
	let q = vUV / r;
	// occlusion right below, the sun shadow stretched along the light
	let ao = exp( dot( q, q ) * -2.2 ) * 0.55;
	let t = clamp( vUV.x / max( reach, 1e-3 ), 0.0, 1.0 );
	let c = vec2f( vUV.x - reach * t, vUV.y ) / r;
	let sun = exp( dot( c, c ) * -1.6 ) * 0.6 * select( 0.0, 1.0, vInfo.w > 0.0 );
	s.albedo = vec3f( 0.0 );
	s.emissive = vec3f( 0.0 );
	s.alpha = max( ao, sun ) * dark * ( ( 1.0 - frame.night ) * 0.6 + 0.4 );
`});this.material=i,this.mesh=Vl(`ContactShadows`,n,i,t,{}),this.mesh.castShadow=!1,this.mesh.receiveShadow=!1,this.mesh.layers.set(ke.TRANSPARENT),this.mesh.renderOrder=-1}begin(){this.records.begin()}add(e,t,n,r,i,a=1,o=0,s=0){let c=this.records.push();if(c<0)return;let l=this.records.data;l[c]=e,l[c+1]=t,l[c+2]=n,l[c+3]=r,l[c+4]=i,l[c+5]=a,l[c+6]=o,l[c+7]=s}commit(){this.records.commit()}},Lu=class{constructor(e,{shore:t,terrainGPU:n,count:r=32,interval:i=6}){this.renderer=e,this.shore=t,this.n=r,this.interval=i,this._frame=0,this.inputs=new Float32Array(r*4),this.inputBuffer=new De({label:`swashProbeIn`,count:r,type:`vec4f`}),this.results=new De({label:`swashProbe`,count:r,type:`vec4f`}),this.readback=new Le({byteLength:r*16,label:`swashProbe`}),this.cpu=new Float32Array(r*4),this.valid=!1,this.issued=new Float32Array(r*4),this.resultTime=0,this._pending=!1,this._inputsCopy=new Float32Array(r*4),this.active=!1,this.kernel=new Be({label:`Swash Probe`,modules:[n.module,t.module],bindings:{swashIn:{storage:this.inputBuffer,access:`read`},swashOut:{storage:this.results,access:`read_write`}},workgroupSize:[32,1,1],code:`
@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	let i = gid.x;
	if ( i >= ${r}u ) { return; }
	let q = swashIn[ i ];
	if ( q.w > 0.5 ) {
		let p = q.xy;
		let ground = terrainHeightAt( p );
		let sw = shoreEvaluateNoNormal( p, frame.seaLevel - ground, ground );
		swashOut[ i ] = vec4f( sw.runup, sw.inland, sw.dRdt, sw.tau );
	}
}
`}),this.readback.onData=e=>{this.cpu.set(new Float32Array(e)),this.issued.set(this._inputsCopy),this.resultTime=this._issuedTime,this.valid=!0,this._pending=!1}}set(e,t,n){let r=e*4;this.inputs[r]=t,this.inputs[r+1]=n,this.inputs[r+3]=1,this.active=!0}clear(e){this.inputs[e*4+3]=0}update(){this.active&&(this.active=!1,!(this._pending||this._frame++%this.interval!==0)&&(this.inputBuffer.write(this.inputs),this.kernel.dispatch(Math.ceil(this.n/32)),this._issuedTime=be.time.value,this._inputsCopy.set(this.inputs),this._pending=this.readback.request(this.results)))}get(e,t){if(!this.valid||this.issued[e*4+3]<.5)return null;let n=this.cpu,r=e*4,i=be.time.value-this.resultTime,a=n[r+3]+i/Math.max(this.shore.period.value,1);if(t.inland=n[r+1],t.x=this.issued[r],t.z=this.issued[r+1],t.age=i,a<1)t.runup=n[r]+n[r+2]*i,t.speed=n[r+2];else{let e=(a-1)*this.shore.period.value;t.speed=3.2*Math.max(.2,1-e/3),t.runup=.35+3.2*e*(1-e/6)}return t.tau=a%1,t}},Ru=.066,zu=190,Bu=15,Vu=8,Hu={runup:0,inland:0,speed:0,tau:0,x:0,z:0,age:0},Uu=new B,Wu=new B,Gu=class{constructor({terrain:e,probe:t=null,seed:n=17}){this.terrain=e,this.probe=t,this.rng=et(n),this.time=0,this.birds=[],this.flocks=[{x:22,range:[-135,z.pier.x-9],n:12},{x:115,range:[z.pier.x+9,z.beach.xMax-8],n:9}];for(let e of this.flocks){e.birds=[],e.state=`feed`,e.drift=this.rng()<.5?-1:1,e.alarm=0;for(let t=0;t<e.n;t++){let t=this.newBird(e,this.birds.length);e.birds.push(t),this.birds.push(t)}}}newBird(e,t){let n=this.rng,r=new cu(nl.SANDERLING,n(),et(Math.floor(n()*1e9)));r.windK=.25;let i={F:e,f:r,index:t,state:`feed`,x:e.x+(n()-.5)*10,z:-42,y:0,yaw:n()*Sl,v:0,vx:0,vz:0,offset:(n()-.5)*11,margin:n(),phase:n()*Sl,peck:0,peckT:n(),head:0,stop:0,hop:0,fold:1,t:0,lx:0,lz:0,form:[(n()-.5)*4,(n()-.5)*1.2,(n()-.5)*3]};return i.z=this.frontGuess(i.x)-1-n()*2,i.y=this.terrain.heightAt(i.x,i.z),i}frontGuess(e,t=.35){let n=this.terrain,r=-70;for(;r<-10&&!(n.heightAt(e,r)<t);r+=.5);return r}slopeAt(e,t,n){let r=this.terrain,i=.6,a=(r.heightAt(e+i,t)-r.heightAt(e-i,t))/(2*i),o=(r.heightAt(e,t+i)-r.heightAt(e,t-i))/(2*i),s=Math.hypot(a,o);return n.set(a/(s||1),s,o/(s||1)),n}update(e,t,n,r,i=null){this.time+=e;let a=r.position,o=be.night.value;for(let n of this.flocks){let r=0;for(let e of n.birds)r+=e.x;r/=n.birds.length,n.cx=r,!(Math.hypot(r-a.x,-40-a.z)>310)&&this.updateFlock(n,e,t,o)}for(let e of this.birds){let t=e.f.P,r=Math.hypot(t.pos[0]-a.x,t.pos[1]-a.y,t.pos[2]-a.z);if(r>zu)continue;let o=e.scale0||=t.scale;if(t.scale=o*Tl(zu,zu*.8,r),n.write(t),t.scale=o,i&&e.state!==`fly`){let t=this.slopeAt(e.x,e.z,Wu);i.add(e.x,e.y,e.z,.06*o,.06*o,.85,t.x*t.y,t.z*t.y)}}this.probe&&this.probe.update()}updateFlock(e,t,n,r){let i=1e9,a=!1;if(n&&n.mode!==`boat`){for(let t of e.birds)t.state!==`fly`&&(i=Math.min(i,Math.hypot(t.x-n.x,t.z-n.z)));a=n.speed>3.5}e.away=n?Math.sign(e.cx-n.x)||1:e.drift;let o=i<Vu||a&&i<Vu*1.7;e.state===`feed`&&o?(e.alarm+=t,e.alarm>.15&&this.flush(e,n)):e.alarm=Math.max(0,e.alarm-t),e.wary=i<Bu+(a?6:0),e.x=e.x??e.cx,e.state===`feed`&&(this.rng()<t/25&&(e.drift=-e.drift),e.x+=e.drift*.25*t+(e.wary?e.away*1.4*t:0),e.x=Cl(e.x,e.range[0]+8,e.range[1]-8)),e.state===`fly`&&this.flockFlight(e,t);for(let i of e.birds)i.state===`fly`?this.flyBird(i,t):this.groundBird(i,t,n,r);e.state===`fly`&&e.birds.every(e=>e.state!==`fly`)&&(e.state=`feed`,e.x=e.cx)}groundBird(e,t,n,r){let i=e.F,a=this.terrain,o=this.slopeAt(e.x,e.z,Wu),s=o.x,c=o.z,l=Math.max(o.y,.015),u=-c,d=s,f=a.heightAt(e.x,e.z),p=3,m=0,h=!1,g=this.probe?this.probe.get(e.index,Hu):null;if(g&&g.age<1.5){let e=g.runup;p=(Math.max(f-be.seaLevel.value,0)/Ru-e)*Ru/l,m=g.speed*Ru/l,h=g.speed>.05}else p=(f-.35)/l;this.probe&&this.probe.set(e.index,e.x,e.z);let _=h?1+e.margin*1.2:.15+e.margin*.55;r>.6&&(_=6+e.margin*1.5);let v=Cl((h?m:0)+(_-p)*2.2,-1.3,2.4),y=Cl((i.x+e.offset-e.x)*.6,-.9,.9);i.wary&&(y=i.away*(1.3+e.margin*.5));for(let t of i.birds){if(t===e||t.state===`fly`)continue;let n=e.x-t.x,r=e.z-t.z,i=n*n+r*r;if(i<.25&&i>1e-6){let e=Math.sqrt(i);y+=(n*u+r*d)/e*(.5-e)*3,v+=(n*s+r*c)/e*(.5-e)*3}}let b=_-p,x=p<.25&&h;e.stop=Math.max(0,e.stop-t),e.stop>0?(x||i.wary||Math.abs(b)>.8+e.margin*.5||Math.abs(y)>.7)&&(e.stop=0):Math.abs(b)<.3&&Math.abs(y)<.55&&!x&&!i.wary&&(e.stop=.5+this.rng()*1.6);let S=e.stop>0?0:1,C=(s*v+u*y)*S,w=(c*v+d*y)*S,T=Dl(14,t);e.vx+=(C-e.vx)*T,e.vz+=(w-e.vz)*T,e.v=Math.hypot(e.vx,e.vz),e.x+=e.vx*t,e.z+=e.vz*t,e.x=Cl(e.x,i.range[0],i.range[1]),e.v>.15&&(e.yaw+=El(Math.atan2(e.vx,e.vz),e.yaw)*Dl(16,t)),x&&p<-.35&&e.hop<=0&&(e.hop=.45),e.hop=Math.max(0,e.hop-t),e.peckT+=t*(e.stop>0?4.5:0);let E=e.stop>0?Math.max(0,Math.sin(e.peckT*Math.PI))**.6:0;e.head+=(E-e.head)*Dl(30,t);let D=e.v>.05?Cl(5+e.v*5,5,14):0;e.phase=(e.phase+Sl*D*t)%Sl,e.y=a.heightAt(e.x,e.z),this.groundPoseOf(e,t,D>0?e.v/D:0)}groundPoseOf(e,t,n){let r=e.f,i=r.P,a=r.sp;i.fresh?Yl(i):Jl(i);let o=Math.sin(Math.PI*e.hop/.45),s=nu(a),c=n>0?.012:0;if(iu(i,e.x,e.y+o*.12,e.z,e.yaw,-.08*e.head+(n>0?-.05:.04),s,e.phase,Math.min(n,.07),c),tu(i,0,-.1+e.head*1.15,0,-.006*e.head,.004*e.head),e.fold=Math.min(1,e.fold+t*4),o>0){let e=this.time*60;Xl(i,.4+Math.cos(e)*.7,0,0,.3,.5,0),i.fold=1-o}else Xl(i,.2,0,.1,.5,.6,.1),i.fold=e.fold;i.tailPitch=.05,i.tailSpread=1,r.x=i.pos[0],r.y=i.pos[1],r.z=i.pos[2]}flush(e,n){e.state=`fly`;let r=this.rng,i=e.cx,a=e.away,o=i+a*(55+r()*50);(o<e.range[0]+10||o>e.range[1]-10)&&(a=-a,o=Cl((n?n.x:i)+a*(50+r()*40),e.range[0]+10,e.range[1]-10));let s=this.frontGuess(i),c=this.frontGuess(o),l=(i+o)/2,u=[[i,.6,s],[i+a*10,2.2,s+7],[l-a*12,3+r()*2,s+14+r()*8],[l+a*14,2.5+r()*2,c+12+r()*8],[o-a*12,1.4,c+4],[o,.4,c-1.5]];e.path=new t(u.map(e=>new B(e[0],e[1],e[2])),!1,`centripetal`),e.len=e.path.getLength(),e.s=0,e.dest=o;for(let t of e.birds){t.state=`fly`,t.t=-r()*.3,t.lx=o+t.offset*.8,t.lz=c-.5-t.margin*2;let e=t.f;e.x=t.x,e.y=t.y+.06,e.z=t.z,e.yaw=Math.atan2(u[1][0]-t.x,u[1][2]-t.z),e.speed=3,e.vy=1.5,e.flap=0,e.bank=0,e.pitch=.3,e.fold=1}}flockFlight(e,t){e.s=Math.min(e.len,e.s+t*12.5),e.path.getPointAt(e.s/e.len,Uu),e.path.getTangentAt(e.s/e.len,Wu),e.px=Uu.x,e.py=Uu.y,e.pz=Uu.z,e.hx=Wu.x,e.hz=Wu.z}flyBird(e,t){let n=e.F,r=e.f;if(e.t+=t,e.t<0){this.groundPoseOf(e,t,0);return}r.fold=Math.max(0,r.fold-t*8);let i=Math.hypot(n.hx,n.hz)||1,a=n.hx/i,o=n.hz/i,s=e.form,c=n.px+a*s[2]-o*s[0],l=n.py+s[1]*.6,u=n.pz+o*s[2]+a*s[0],d=n.s>=n.len-.01,f=Math.hypot(e.lx-r.x,e.lz-r.z);(d||n.s>n.len-14)&&(c=e.lx,u=e.lz,l=this.terrain.heightAt(e.lx,e.lz)+Math.min(1.2,f*.25));let p=Cl(9+(Math.hypot(c-r.x,u-r.z)-2)*1.2,5,16);r.steer(t,c,l,u,p,e.t<.6?2:1,2.2);let m=Math.max(this.terrain.heightAt(r.x,r.z),0);r.y<m+.25&&(r.y=m+.25),r.flare=Tl(3,.8,f)*(d?1:.5),r.legs=Tl(2.5,.8,f),r.animate(t),f<.6&&r.y<m+.45&&n.s>n.len-14&&(e.state=`feed`,e.x=r.x,e.z=r.z,e.vx=r.vx*.3,e.vz=r.vz*.3,e.yaw=r.yaw,e.fold=0,r.flare=0,r.legs=0,e.stop=0)}},Ku=class{constructor(e,t=8){this.query=e,this.n=t,this.start=-1;try{e&&(this.start=e.allocate(`wildlife`,t))}catch(e){console.warn(`Wildlife: no water query slots`,e)}this.keys=Array(t).fill(null),this.used=new Int32Array(t).fill(-1e6),this.since=new Int32Array(t),this.frame=0}height(e,t,n){let r=this.query;if(this.start<0)return 0;let i=this.keys.indexOf(e);if(i<0){i=0;for(let e=1;e<this.n;e++)this.used[e]<this.used[i]&&(i=e);this.keys[i]=e,this.since[i]=this.frame}this.used[i]=this.frame;let a=this.start+i;r.setPoint(a,t,n);let o=r.cpu[a*4];return r.cpuValid&&this.frame-this.since[i]>4&&Number.isFinite(o)?o:0}endFrame(){this.frame++}},qu=class{constructor({scene:e,renderer:t,terrain:n,terrainGPU:r=null,shore:i=null,village:a=null,colliders:o=null,vegetation:s=null,boat:c=null,boatModel:l=null,query:u=null,spray:d=null,csm:f=null}){this.terrain=n,this.birdBatch=new Wl({csm:f}),e.add(this.birdBatch.mesh),this.critterBatch=new ku,e.add(this.critterBatch.mesh),this.crabs=new Fu({terrain:n,village:a,colliders:o,vegetation:s}),this.blobs=new Iu,e.add(this.blobs.mesh);let p=null;if(i&&r)try{p=new Lu(t,{shore:i,terrainGPU:r})}catch(e){console.warn(`Wildlife: swash probe unavailable`,e)}this.shorebirds=new Gu({terrain:n,probe:p}),this.water=new Ku(u),this.birds=new pu({terrain:n,village:a,colliders:o,boat:c,boatModel:l,water:this.water,spray:d}),this.viewer={x:0,y:0,z:0,speed:0,mode:`walk`,px:0,pz:0,init:!1},this.test=null,this.cpuMs=0}updateViewer(e,t,n){let r=this.viewer,i,a,o;n?(i=n.position.x,a=n.position.y,o=n.position.z,r.mode=n.mode):(i=t.position.x,a=t.position.y-1.6,o=t.position.z,r.mode=`fly`),r.init||=(r.px=i,r.pz=o,!0);let s=Math.hypot(i-r.px,o-r.pz)/Math.max(e,.001);r.speed+=(Math.min(s,20)-r.speed)*(1-Math.exp(-e*4)),r.px=i,r.pz=o,r.x=i,r.y=a,r.z=o;let c=Math.max(this.terrain.heightAt(i,o),0);return r.mode===`fly`&&a-c>3?null:r}update(e,t,n=null){let r=performance.now(),i=this.updateViewer(e,t,n);this.birdBatch.begin(),this.critterBatch.begin(),this.blobs.begin(),this.test?this.test(this.birdBatch,e,this.critterBatch,this.blobs):(this.birds.update(e,i,this.birdBatch,t),this.shorebirds.update(e,i,this.birdBatch,t,this.blobs),this.crabs.update(e,i,this.critterBatch,t,this.blobs)),this.birdBatch.commit(),this.critterBatch.commit(),this.blobs.commit(),this.water.endFrame(),this.cpuMs+=(performance.now()-r-this.cpuMs)*.05}},Ju=[[70,300],[60,200],[35,120],[5,88],[-25,100],[-52,128],[-75,178],[-52,262],[-10,330]],Yu=.25,Xu=2.6,Zu=1.5,Qu=Math.PI*2,$u=new Ae,ed=new ze,td=new B,nd=class{constructor({terrain:e,query:t=null,seed:n=1}){this.terrain=e,this.query=t,this.rand=rd(n),this._buildRoute(),this.u=this.length*.19,this.position=new B,this.quaternion=new ze,this.velocity=new B,this.speed=Xu,this.yaw=0,this.pitch=0,this.roll=0,this.rollV=0,this.breachRoll=0,this.breaches=0,this.splashes=0,this.bob=0,this.y=-9,this.vy=0,this.water=0,this.wetAge=100,this.strokePhase=0,this.strokeAmp=.13,this.arch=0,this.headPitch=0,this.follow=.85,this.blow=0,this.flukeUp=0,this.flip=[0,0],this.flipV=[0,0],this.fin=[0,1].map(()=>({sweep:0,lift:0,twist:0,vs:0,vl:0,vt:0})),this.slap=null,this.slapTimer=12,this.slaps=0,this.yawRate=0,this.time=0,this.HN=2048,this.hArc=new Float64Array(this.HN),this.hQ=new Float32Array(this.HN*4),this.hHead=-1,this.hCount=0,this.arc=0,this.seq=null,this.state=`cruise`,this.lastWrap=!1,t&&(this.slot=t.allocate(`whale`,1)),this._place(0);for(let e=60;e>=0;e--)this._record(-e*.4)}_buildRoute(){let e=Ju.map(e=>new B(e[0],0,e[1])),n=new t(e,!0,`centripetal`,.5);n.arcLengthDivisions=4e3,this.length=n.getLength();let r=Math.ceil(this.length/.25);this.rN=r,this.rPos=new Float64Array((r+1)*2),this.rYaw=new Float64Array(r+1);let i=new B,a=new B,o=0;for(let e=0;e<=r;e++){let t=e/r;n.getPointAt(t,i),n.getTangentAt(t,a),this.rPos[e*2]=i.x,this.rPos[e*2+1]=i.z;let s=Math.atan2(a.x,a.z);e>0&&(s=o+Math.atan2(Math.sin(s-o),Math.cos(s-o))),this.rYaw[e]=o=s}this.yawWrap=this.rYaw[r]-this.rYaw[0],this.curve=n}_routeIndex(e){let t=this.length,n=Math.floor(e/t),r=(e-n*t)/t*this.rN,i=Math.min(Math.floor(r),this.rN-1);return{i,t:r-i,loops:n}}routeAt(e,t){let{i:n,t:r}=this._routeIndex(e),i=this.rPos;return t.set(i[n*2]+(i[n*2+2]-i[n*2])*r,0,i[n*2+1]+(i[n*2+3]-i[n*2+1])*r)}routeYaw(e){let t=0;for(let n of[-2,-1,0,1,2]){let{i:r,t:i,loops:a}=this._routeIndex(e+n);t+=this.rYaw[r]+(this.rYaw[r+1]-this.rYaw[r])*i+a*this.yawWrap}return t/5}_record(e){let t=this.hHead=(this.hHead+1)%this.HN;this.hArc[t]=e;let n=this.quaternion;this.hQ[t*4]=n.x,this.hQ[t*4+1]=n.y,this.hQ[t*4+2]=n.z,this.hQ[t*4+3]=n.w,this.hCount=Math.min(this.hCount+1,this.HN)}pathRotation(e,t){let n=this.arc-e,r=this.HN,i=this.hHead,a=0,o=this.hCount-1,s=e=>this.hArc[(i-e+r)%r];if(n>=s(0))return this._q(i,t);if(n<=s(o))return this._q((i-o+r)%r,t);for(;o-a>1;){let e=a+o>>1;s(e)>n?a=e:o=e}let c=s(a),l=s(o),u=(c-n)/Math.max(c-l,1e-9);return this._q((i-a+r)%r,t),t.slerp(this._q((i-o+r)%r,ed),u)}_q(e,t){let n=this.hQ;return t.set(n[e*4],n[e*4+1],n[e*4+2],n[e*4+3])}flipperRotation(e,t){let n=e===0?1:-1,r=this.fin[e];return $u.set(r.twist,n*(.12+r.sweep),n*(-.28+r.lift),`YZX`),t.setFromEuler($u)}_flippers(e,t){let n=this.state===`surface`&&this.water-this.y<2.5,r=Math.max(-1,Math.min(1,this.yawRate*25)),i=this.time*Qu/11,a=t.breach===`air`;n&&this.water-this.y<1.35&&!this.slap&&!a&&(this.slapTimer-=e,this.slapTimer<0&&(this.slap={side:this.rand()<.5?0:1,t:0},this.slapTimer=18+this.rand()*25));for(let t=0;t<2;t++){let o=this.fin[t],s=t===0?1:-1,c=i+t*.35,l=.18*Math.sin(c)+.1+(n?.12:0),u=.1*Math.sin(c+.8)-s*r*.45+(n?.08:0),d=.3*Math.cos(c)+this.pitch*.6;l+=Math.max(0,s*r)*.25;let f=.45;if(a)l=.45,u=.7,d=.3,f=2.5;else if(this.slap&&this.slap.side===t){let e=this.slap.t;e<3.5?(u=1.55,l=.35,d=-.2,f=.9):(u=-.45,d=.35,f=9,e>3.8&&!this.slap.hit&&(this.slap.hit=!0,this.slaps++))}let p=f,m=2*Math.sqrt(f)*.9;o.vs+=((l-o.sweep)*p-o.vs*m)*e,o.vl+=((u-o.lift)*p-o.vl*m)*e,o.vt+=((d-o.twist)*p-o.vt*m)*e,o.sweep+=o.vs*e,o.lift+=o.vl*e,o.twist+=o.vt*e}this.slap&&(this.slap.t+=e,this.slap.t>6&&(this.slap=null))}floorAt(e,t){return this.terrain?this.terrain.heightAt(e,t):-50}_place(e){let t=this.routeAt(this.u,td),n=this.yaw;this.yaw=this.routeYaw(this.u),e>0&&(this.yawRate+=(Math.atan2(Math.sin(this.yaw-n),Math.cos(this.yaw-n))/e-this.yawRate)*Math.min(1,e*1.2));let r=(this.routeYaw(this.u+3)-this.routeYaw(this.u-3))/6,i=ve.clamp(-r*this.speed*1.6,-.22,.22);this.rollV+=((i-this.roll)*.6-this.rollV*1.4)*e,this.roll+=this.rollV*e,this.position.set(t.x,this.y,t.z),$u.set(-(this.pitch+this.bob),this.yaw,this.roll+this.breachRoll,`YXZ`),this.quaternion.setFromEuler($u)}_startSequence(){let e=3+Math.floor(this.rand()*4),t=[];t.push({t:9,depth:1.3,pitch:.08,arch:0,follow:.85,speed:Zu,stroke:.07});for(let n=0;n<e;n++)t.push({t:3.5,depth:1.12,pitch:.1,arch:.02,follow:.85,speed:Zu,stroke:.03,blow:!0}),n<e-1&&(t.push({t:4,depth:2.2,pitch:-.14,arch:-.05,follow:.92,speed:Zu,stroke:.04}),t.push({t:7+this.rand()*6,depth:3.4,pitch:0,arch:0,follow:.85,speed:Zu,stroke:.06}),t.push({t:5,depth:1.3,pitch:.08,arch:0,follow:.85,speed:Zu,stroke:.06}));this.rand()<(this.forceBreach?1:.5)&&(t.push({t:7,depth:9,pitch:-.2,arch:0,follow:.6,speed:2.4,stroke:.1}),t.push({t:6,depth:9,pitch:.45,arch:0,follow:.3,speed:3.5,stroke:.14,breach:`launch`}),t.push({t:6,depth:2,pitch:0,arch:0,follow:.3,speed:2.5,stroke:.05,breach:`air`}),t.push({t:6,depth:2.4,pitch:.05,arch:0,follow:.85,speed:Zu,stroke:.05})),t.push({t:3,depth:1.25,pitch:-.12,arch:-.14,follow:.85,speed:1.8,stroke:.02}),t.push({t:4.5,depth:5.5,pitch:-.95,arch:-.12,follow:.12,speed:1.9,stroke:0,fluke:!0}),t.push({t:6,depth:11,pitch:-.45,arch:0,follow:.6,speed:2.2,stroke:.08}),t.push({t:8,depth:10,pitch:0,arch:0,follow:.85,speed:Xu,stroke:.1}),this.seq={keys:t,i:0,t:0,blown:!1},this.state=`surface`}_nextKey(e){let t=this.seq;t&&t.keys[t.i+1]?.breach===e&&(t.i++,t.t=0,this.breaches++)}update(e){e=Math.min(e,.1),this.time+=e;let t=this.query;if(t){let n=this.position.x+Math.sin(this.yaw)*3,r=this.position.z+Math.cos(this.yaw)*3;if(t.setPoint(this.slot,n,r),t.cpuValid){let n=t.get(this.slot).height;Number.isFinite(n)&&(this.water+=(n-this.water)*Math.min(1,e*4))}}this.wetAge=this.backDepth<.05?this.wetAge+e:0;let n=(this.u/this.length%1+1)%1;this.state===`cruise`&&n>Yu&&n<.3&&!this.lastWrap&&(this._startSequence(),this.lastWrap=!0),(n<.15||n>.55)&&(this.lastWrap=!1);let r={depth:9.5,pitch:0,arch:0,follow:.85,speed:Xu,stroke:.13};if(this.blow=0,this.flukeUp=0,this.seq){let t=this.seq,n=t.keys[t.i];if(t.t+=e,r=n,n.blow){let e=t.t-.6;this.blow=e>0&&e<1.4?Math.sin(Math.PI*Math.min(e/1.4,1))**.5:0,e>0&&!t.blown&&(t.blown=!0,this.onBlow&&this.onBlow())}n.fluke&&(this.flukeUp=Math.min(1,t.t/n.t)),t.t>=n.t&&(t.i++,t.t=0,t.blown=!1,t.i>=t.keys.length&&(this.seq=null,this.state=`cruise`))}let i=this.position.x,a=this.position.z,o=Math.sin(this.yaw),s=Math.cos(this.yaw),c=-1e9;for(let e of[-9,-5,0,5,10,16,24])c=Math.max(c,this.floorAt(i+o*e,a+s*e));let l=Math.max(this.water-r.depth,c+5.2),u=r.fluke?1:.7,d=(l-this.y)*u*u-2*u*this.vy;r.breach===`launch`?(d=14,this.y>this.water-2.5&&this._nextKey(`air`)):r.breach===`air`&&(d=this.vy>0||this.y>this.water-1?-9.81:(l-this.y)*.5-1.5*this.vy,this.breachRoll+=(1.9-this.breachRoll)*Math.min(1,e*1.2),this.vy<0&&this.y<this.water-1.5&&!this.seq.splashed&&(this.seq.splashed=!0,this.splashes++)),r.breach!==`air`&&(this.breachRoll+=(0-this.breachRoll)*Math.min(1,e*.6)),this.vy+=d*e,this.y+=this.vy*e;let f=c+4.6;this.y<f&&(this.y=f,this.vy=Math.max(this.vy,0));let p=Math.min(1,e*1.2);this.speed+=(r.speed-this.speed)*Math.min(1,e*.5);let m=Math.atan2(this.vy,Math.max(this.speed,.5))*.8+(r.pitch||0);this.pitch+=(m-this.pitch)*Math.min(1,e*(r.breach?2.5:r.fluke?1.1:.9)),this.arch+=((r.arch||0)-this.arch)*p,this.follow+=((r.follow??.85)-this.follow)*Math.min(1,e*(r.fluke?1.5:.8)),this.strokeAmp+=((r.stroke??.1)-this.strokeAmp)*Math.min(1,e*.6),this.headPitch+=((r.blow?.03:0)-this.headPitch)*p,this.strokePhase+=Qu*(.09+.042*this.speed)*e,this.bob=-this.strokeAmp*.12*Math.sin(this.strokePhase+.5),this._flippers(e,r);let h=this.speed*Math.cos(this.pitch)*e;this.u+=h,this._place(e),this.arc+=h,this._record(this.arc)}get backDepth(){return this.water-(this.y+1.25)}};function rd(e){return()=>{e|=0,e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}async function id(e){let t=new Uint8Array(e),n=new DataView(e),r=8,i=0,a=0,o=[];for(;r<t.length;){let e=n.getUint32(r),s=String.fromCharCode(t[r+4],t[r+5],t[r+6],t[r+7]);if(s===`IHDR`){if(i=n.getUint32(r+8),a=n.getUint32(r+12),t[r+16]!==8||t[r+17]!==6||t[r+20]!==0)throw Error(`decodePNG: expects 8-bit RGBA, non-interlaced`)}else if(s===`IDAT`)o.push(t.subarray(r+8,r+8+e));else if(s===`IEND`)break;r+=12+e}let s=new Blob(o).stream().pipeThrough(new DecompressionStream(`deflate`)),c=new Uint8Array(await new Response(s).arrayBuffer()),l=i*4,u=new Uint8Array(l*a);for(let e=0;e<a;e++){let t=c[e*(l+1)],n=e*(l+1)+1,r=e*l,i=r-l;if(t===0)u.set(c.subarray(n,n+l),r);else if(t===2){if(e===0)u.set(c.subarray(n,n+l),r);else for(let e=0;e<l;e++)u[r+e]=c[n+e]+u[i+e]&255}else for(let a=0;a<l;a++){let o=a>=4?u[r+a-4]:0,s=e>0?u[i+a]:0,l=a>=4&&e>0?u[i+a-4]:0,d=c[n+a];if(t===1)d+=o;else if(t===3)d+=o+s>>1;else if(t===4){let e=o+s-l,t=Math.abs(e-o),n=Math.abs(e-s),r=Math.abs(e-l);d+=t<=n&&t<=r?o:n<=r?s:l}u[r+a]=d&255}}return{width:i,height:a,data:u}}async function ad(e,t){let n=await id(await fetch(e).then(e=>e.arrayBuffer())),i=new r({label:e.split(`/`).pop(),width:n.width,height:n.height,format:t?`rgba8unorm-srgb`:`rgba8unorm`,mips:!0,usage:[`sample`,`copyDst`],sampler:`anisoClamp`,data:n.data});return i.getGPU(),je(i),i}var od=40,sd=[48,170],cd=1800,ld=new ze,ud=new ze,dd=new B,fd=new B;new Ie;var pd=new B(1,0,0),md=new B,hd=class{constructor({scene:e,terrain:t,query:n=null,spray:r=null,url:i=`https://dgreenheck.github.io/tidewater/models/whale/`}){this.scene=e,this.terrain=t,this.query=n,this.spray=r,this.url=i,this.ready=!1,this.group=new ce,this.group.name=`Whale`,this.brain=new nd({terrain:t,query:n}),this.frames=null,this.meshes=[],this.lod=-1,this._blowAcc=0,this._dropAcc=0,this._slaps=0}async load(){return this._loading||=(async()=>{let[e,t]=await Promise.all([fetch(this.url+`humpback.json`).then(e=>e.json()),fetch(this.url+`humpback.bin`).then(e=>e.arrayBuffer())]);this.manifest=e,e.textures&&([this.albedoTex,this.heightTex]=await Promise.all([ad(this.url+e.textures.albedo,!0),ad(this.url+e.textures.height,!1)])),this._setupRig(e),this.material=this._createMaterial(e);for(let n of e.levels){let e=new w;e.setAttribute(`position`,new Ye(new Float32Array(t,n.position,n.vertices*3),3)),e.setAttribute(`normal`,new Ye(new Int16Array(t,n.normal,n.vertices*3),3,!0)),e.setAttribute(`uv`,new Ye(new Float32Array(t,n.uv,n.vertices*2),2)),e.setAttribute(`uv1`,new Ye(new Float32Array(t,n.uv1,n.vertices*2),2)),e.setAttribute(`rig`,new Ye(new Float32Array(t,n.rig,n.vertices*4),4)),e.setIndex(new Ye(new Uint32Array(t,n.index,n.indices),1)),e.boundingSphere=new Re(new B,11),e.boundingBox=new Oe(new B(-11,-11,-11),new B(11,11,11));let r=new v(e,this.material);r.name=`Whale_`+n.name,r.castShadow=!0,r.receiveShadow=!0,r.layers.set(ke.OPAQUE),r.visible=!1,r.matrixAutoUpdate=!1,this.meshes.push(r),this.group.add(r)}this.scene.add(this.group),this.ready=!0,this.update(0,null)})(),this._loading}_setupRig(e){let t=e.snoutZ+.15,n=e.notchZ-1.2;this.zHead=t,this.dz=(t-n)/39;let r=e.centerline.z,i=e.centerline.y,a=e=>{if(e>=r[0])return i[0];for(let t=1;t<r.length;t++)if(e>=r[t])return i[t-1]+(i[t]-i[t-1])*(e-r[t-1])/(r[t]-r[t-1]);return i[i.length-1]};this.rest=[];for(let e=0;e<od;e++){let n=t-e*this.dz;this.rest.push({z:n,y:a(n)})}this.rootIndex=Math.round(t/this.dz),this.uPos={array:Array(80).fill(0).map(()=>new R)},this.uRot={array:Array(80).fill(0).map(()=>new R(0,0,0,1))},this.uFlip={array:[new R(1,0,0,0),new R(1,0,0,0),new R(1,0,0,0),new R(1,0,0,0)]},this.pos=[],this.rot=[];for(let e=0;e<od;e++)this.pos.push(new B),this.rot.push(new ze);this.pecRoot=[e.pectoral.left.origin,e.pectoral.right.origin].map(e=>new B(...e)),this.pecBasis=[e.pectoral.left.basis,e.pectoral.right.basis].map(e=>new pe().set(e[0][0],e[0][1],e[0][2],e[1][0],e[1][1],e[1][2],e[2][0],e[2][1],e[2][2])),this.blowLocal=new B(...e.blowhole),this._hasPrev=!1}_pose(){let e=this.brain,t=this.rest,n=this.rootIndex,r=this.uPos.array,i=this.uRot.array;for(let e=0;e<od;e++)r[od+e].copy(r[e]),i[od+e].copy(i[e]);let a=e.quaternion,o=this.rot;for(let n=0;n<od;n++){let r=t[n].z,i=o[n];if(r>=0){let t=-e.strokeAmp*.1*Math.sin(e.strokePhase+.6)*Math.min(1,r/5);i.copy(a).multiply(ld.setFromAxisAngle(pd,t+e.headPitch*Math.min(1,r/4)))}else{let t=-r;e.pathRotation(t,ud),i.copy(a).slerp(ud,e.follow);let n=Math.min(t/9.6,1.15),o=n*n*1.1+.05*n,s=e.strokePhase-t*.52,c=e.strokeAmp*o*(Math.sin(s)+.22*Math.sin(2*s));t>7.6&&(c+=e.strokeAmp*2*Math.sin(s+1.35)*Math.min(1,(t-7.6)/1.2)),c+=e.arch*3*Math.min(t/6,1),i.multiply(ld.setFromAxisAngle(pd,c))}}let s=this.pos;s[n].copy(e.position).add(dd.set(0,t[n].y,t[n].z).applyQuaternion(o[n]));for(let e=n-1;e>=0;e--)ld.copy(o[e]).slerp(o[e+1],.5),dd.set(0,t[e].y-t[e+1].y,t[e].z-t[e+1].z).applyQuaternion(ld),s[e].copy(s[e+1]).add(dd);for(let e=n+1;e<od;e++)ld.copy(o[e]).slerp(o[e-1],.5),dd.set(0,t[e].y-t[e-1].y,t[e].z-t[e-1].z).applyQuaternion(ld),s[e].copy(s[e-1]).add(dd);for(let e=0;e<od;e++){r[e].set(s[e].x,s[e].y,s[e].z,t[e].y);let n=o[e];e>0&&n.x*i[e-1].x+n.y*i[e-1].y+n.z*i[e-1].z+n.w*i[e-1].w<0?i[e].set(-n.x,-n.y,-n.z,-n.w):i[e].set(n.x,n.y,n.z,n.w)}let c=this.uFlip.array;c[2].copy(c[0]),c[3].copy(c[1]);for(let t=0;t<2;t++){e.flipperRotation(t,ld);let n=2*Math.acos(Math.min(1,Math.abs(ld.w))),r=ld.w<0?-1:1,i=Math.sqrt(Math.max(1e-12,1-ld.w*ld.w));c[t].set(ld.x/i*r,ld.y/i*r,ld.z/i*r,n),n<1e-5&&c[t].set(1,0,0,0)}if(!this._hasPrev){for(let e=0;e<od;e++)r[od+e].copy(r[e]),i[od+e].copy(i[e]);c[2].copy(c[0]),c[3].copy(c[1]),this._hasPrev=!0}}toWorld(e,t){let n=ve.clamp((this.zHead-e.z)/this.dz,0,38.999),r=Math.floor(n),i=n-r,a=this.rest[r],o=this.rest[r+1],s=a.y+(o.y-a.y)*i;return ld.copy(this.rot[r]).slerp(this.rot[r+1],i),t.set(e.x,e.y-s,0).applyQuaternion(ld),md.copy(this.pos[r]).lerp(this.pos[r+1],i),t.add(md)}update(e,t){if(!this.ready)return;let n=this.brain;n.update(e),this._pose(),this.uWater.value=n.water,this.uWet.value=Math.exp(-n.wetAge/12);let r=0,i=!0;if(t){let e=t.position.distanceTo(n.position),a=t.position.y<n.water,o=this._lod??0,s=e=>sd[e]*1.08,c=e=>sd[e]*.92;for(r=o;r<2&&e>s(r);)r++;for(;r>0&&e<c(r-1);)r--;this._lod=r,e>cd&&(i=!1),a&&e>120&&(i=!1),!a&&n.backDepth>7&&e>70&&(i=!1)}for(let e=0;e<this.meshes.length;e++){let t=this.meshes[e];t.visible=i&&e===r,t.geometry.boundingSphere.center.copy(n.position)}this.lod=i?r:-1,e>0&&this._effects(e)}_effects(e){let t=this.brain,n=this.spray;if(n){if(t.slaps!==this._slaps){this._slaps=t.slaps;let e=t.slap?t.slap.side:0,r=this.pecRoot[e],i=this.toWorld(dd.set(r.x+(e===0?3.2:-3.2),r.y,r.z-1.2),fd);i.y=t.water+.1;for(let e=0;e<4;e++){let e=new B((Math.random()-.5)*3,4.5+Math.random()*3,(Math.random()-.5)*3);n.emit(i,e,18,.25,xe.SPRAY,{spread:2.4,jitter:.6,life:2.2,sizeJitter:.8}),n.emit(i,e,30,.022,xe.DROPLET,{spread:3,jitter:.5,life:2})}}if(t.blow>0){let r=this.toWorld(this.blowLocal,fd);if(r.y>t.water-.3){r.y=Math.max(r.y,t.water)+.15;let i=dd.set(Math.sin(t.yaw),0,Math.cos(t.yaw)),a=7.5+2.5*t.blow,o=new B(i.x*.8,a,i.z*.8);this._blowAcc+=e*60*t.blow;let s=Math.floor(this._blowAcc);this._blowAcc-=s,s>0&&(n.emit(r,o,7*s,.3,xe.SPRAY,{spread:3.2,jitter:.25,life:2.2,sizeJitter:.8}),n.emit(r,o.clone().multiplyScalar(.75),10*s,.7,xe.MIST,{spread:2.6,jitter:.35,life:5.5,sizeJitter:.6}),n.emit(r,o.clone().multiplyScalar(.9),12*s,.018,xe.DROPLET,{spread:3.5,jitter:.2,life:2.2}))}}if(t.flukeUp>.05){this._dropAcc+=e*60;let r=Math.floor(this._dropAcc);if(this._dropAcc-=r,r>0){let e=this.manifest.notchZ;for(let i of[-1.9,-1.2,-.5,.5,1.2,1.9]){let a=e-.1-.35*(Math.abs(i)/2.2)**2,o=this.toWorld(dd.set(i,this.rest[39].y,a),fd);o.y<t.water+.2||n.emit(o,new B(0,-.5,0),5*r,.02,xe.DROPLET,{spread:.5,jitter:.12,life:1.6})}}}}}_createMaterial(e){let t=e=>{let t=String(+e.toFixed(7));return t.includes(`.`)||t.includes(`e`)?t:t+`.0`},n=!!(this.albedoTex&&this.heightTex),r=this.pecRoot[0],i=this.pecRoot[1],[a,o]=e.textures?e.textures.heightRange:[0,0],s=n?`
	let hRel = textureSampleLevel( whaleHeightTex, smpLinearClamp, v.uv, 0.0 );
	let dRel = ( hRel.r * 0.99611 + hRel.g * 0.00389 ) * ${t(o-a)} + ${t(a)};
	let p = v.position + v.normal * dRel;`:`
	let p = v.position;`,c=new Me({name:`Whale`,roughness:.62,metalness:0,underwaterLighting:`full`,uniforms:{whalePos:[`vec4f[80]`,this.uPos.array],whaleRot:[`vec4f[80]`,this.uRot.array],whaleFlip:[`vec4f[4]`,this.uFlip.array],whaleWater:[`f32`,0],whaleWet:[`f32`,0]},textures:n?{whaleAlbedoTex:this.albedoTex,whaleHeightTex:this.heightTex}:{},attributes:{rig:`vec4f`},defines:{WHALE_TEX:+!!n},modules:[this._rigModule(t,r,i)],vertex:`
${s}
	let cur = whalePose( p, v.normal, v.rig, 0 );
	v.useWorld = true;
	v.worldPos = cur.world;
	v.worldNormal = cur.normal;
#if !PASS_DEPTH
	// the shadow pass needs only this frame's pose
	v.prevWorldPos = whalePose( p, v.normal, v.rig, ${od} ).world;
#endif
`,surface:this._skinShading(e,n,t)});return this.uWater=c.uniforms.whaleWater,this.uWet=c.uniforms.whaleWet,c}_rigModule(e,t,n){return new We({name:`whaleRig`,code:`
struct WhalePosed { world: vec3f, normal: vec3f };

fn whaleRotateQ( q: vec4f, v: vec3f ) -> vec3f { return v + cross( q.xyz, cross( q.xyz, v ) + v * q.w ) * 2.0; }

// Rodrigues
fn whaleRotAxis( ax: vec3f, ang: f32, v: vec3f ) -> vec3f {
	let c = cos( ang ); let s = sin( ang );
	return v * c + cross( ax, v ) * s + ax * ( dot( ax, v ) * ( 1.0 - c ) );
}

fn whalePose( p: vec3f, n: vec3f, rig: vec4f, o: i32 ) -> WhalePosed {
	let part = rig.y;
	let isL = part > 0.5 && part < 1.5;
	let isR = part > 1.5 && part < 2.5;
	let isPec = isL || isR;
	let fo = select( 0, 2, o != 0 );
	let fl = select( mat.whaleFlip[ fo + 1 ], mat.whaleFlip[ fo ], isL );
	let root = select( vec3f( ${e(n.x)}, ${e(n.y)}, ${e(n.z)} ), vec3f( ${e(t.x)}, ${e(t.y)}, ${e(t.z)} ), isL );
	// flippers flex: the tip turns a little further than the root
	let ang = fl.w * ( rig.z * 0.35 + 0.8 ) * select( 0.0, 1.0, isPec );
	let pp = root + whaleRotAxis( fl.xyz, ang, p - root );
	let fi = clamp( ( ${e(this.zHead)} - rig.x ) / ${e(this.dz)}, 0.0, ${e(38.999)} );
	let i0 = i32( floor( fi ) ); let t = fract( fi );
	let P0 = mat.whalePos[ i0 + o ]; let P1 = mat.whalePos[ i0 + o + 1 ];
	let Q0 = mat.whaleRot[ i0 + o ]; let Q1 = mat.whaleRot[ i0 + o + 1 ];
	let q = normalize( mix( Q0, Q1, t ) );
	let yc = mix( P0.w, P1.w, t );
	let off = vec3f( pp.x, pp.y - yc, pp.z - rig.x );
	var r: WhalePosed;
	r.world = mix( P0.xyz, P1.xyz, t ) + whaleRotateQ( q, off );
	r.normal = whaleRotateQ( q, whaleRotAxis( fl.xyz, ang, n ) );
	return r;
}
`})}_skinShading(e,t,n){let r=e.textures?e.textures.heightRange[1]-e.textures.heightRange[0]:0;return`
	let above = smoothstep( -0.1, 0.2, in.P.y - mat.whaleWater );
	let film = above * mat.whaleWet;
	// in water the skin's Fresnel reflectance is far weaker than in air (n 1.33 vs 1.0)
	s.specularIntensity = mix( 0.45, 1.0, above );
#if !WHALE_TEX
	s.albedo = vec3f( 0.03, 0.033, 0.038 );
	s.roughness = mix( 0.62, 0.3, film );
#else
	let uvA = in.uv;
	let dux = dpdx( uvA ); let duy = dpdy( uvA );
	let dpx = dpdx( in.P ); let dpy = dpdy( in.P );
	let albedo = textureSample( whaleAlbedoTex, smpAnisoClamp, uvA );
	s.albedo = albedo.rgb;
	// matte skin (0.55-0.75) in the water; a thin glossy film only where it is out of the water
	// and freshly wet
	s.roughness = mix( albedo.a, albedo.a * 0.48, film );
	let t0 = textureSample( whaleHeightTex, smpAnisoClamp, uvA );
	let t1 = textureSample( whaleHeightTex, smpAnisoClamp, uvA + dux );
	let t2 = textureSample( whaleHeightTex, smpAnisoClamp, uvA + duy );
	let hh0 = ( t0.r * 0.99611 + t0.g * 0.00389 ) * ${n(r)};
	let dhx = ( ( t1.r * 0.99611 + t1.g * 0.00389 ) * ${n(r)} - hh0 ) * 1.6;
	let dhy = ( ( t2.r * 0.99611 + t2.g * 0.00389 ) * ${n(r)} - hh0 ) * 1.6;
	let N = in.N;
	let r1 = cross( dpy, N ); let r2 = cross( N, dpx );
	let det = dot( dpx, r1 );
	let grad = ( r1 * dhx + r2 * dhy ) * sign( det );
	s.normal = normalize( abs( det ) * N - grad );
#endif
`}},gd={minHeight:1.8,villageRadius:100,villagePalms:10,pathClear:12,path:{x:z.pier.x,z0:-130,z1:-40},spawnClear:5,obstacleClear:2,boardwalk:[[55,-65],[54.6,-72],[52.4,-82],[48.4,-92],[44.8,-100.5],[42.6,-107.2]],boardwalkWidth:1.8};function _d(){let e=zt(),t=e.image.width,n=e.image.data;return(e,r,i)=>{let a=e*t-.5,o=r*t-.5,s=Math.floor(a),c=Math.floor(o),l=a-s,u=o-c,d=(s%t+t)%t,f=(c%t+t)%t,p=(d+1)%t,m=(f+1)%t,h=n[(f*t+d)*4+i],g=n[(f*t+p)*4+i],_=n[(m*t+d)*4+i],v=n[(m*t+p)*4+i];return((h*(1-l)+g*l)*(1-u)+(_*(1-l)+v*l)*u)/255}}var vd=(e,t,n)=>[e*Math.cos(n)-t*Math.sin(n),e*Math.sin(n)+t*Math.cos(n)],yd=class{constructor(e,{seed:t=1234,footprints:n=[],paths:r=null}={}){this.terrain=e,this.noise=new Ze(t),this.noise2=new Ze(t*7+3),this.n=new B,this.village=z.village.center,this.spawn=z.spawn.position,this.detail=_d(),this.hasVillage=n.length>0,this.setObstacles(n,r??[{points:gd.boardwalk,width:gd.boardwalkWidth}])}setObstacles(e,t){this.footprints=e.map(e=>({x:e.x,z:e.z,r:e.r})),this.segments=[];for(let e of t){let t=e.points;for(let n=0;n<t.length-1;n++)this.segments.push([t[n][0],t[n][1],t[n+1][0],t[n+1][1],(e.width??1.8)*.5])}let n=this.obstacleBounds={x0:1/0,z0:1/0,x1:-1/0,z1:-1/0},r=(e,t,r)=>{n.x0=Math.min(n.x0,e-r),n.x1=Math.max(n.x1,e+r),n.z0=Math.min(n.z0,t-r),n.z1=Math.max(n.z1,t+r)};for(let e of this.footprints)r(e.x,e.z,e.r);for(let e of this.segments)r(e[0],e[1],e[4]),r(e[2],e[3],e[4])}obstacleDist(e,t){let n=this.obstacleBounds;if(e<n.x0-25||e>n.x1+25||t<n.z0-25||t>n.z1+25)return 1e9;let r=1e9;for(let n of this.footprints)r=Math.min(r,Math.hypot(e-n.x,t-n.z)-n.r);for(let[n,i,a,o,s]of this.segments){let c=a-n,l=o-i,u=c*c+l*l||1,d=Xe(((e-n)*c+(t-i)*l)/u,0,1);r=Math.min(r,Math.hypot(e-n-c*d,t-i-l*d)-s)}return r}height(e,t){return this.terrain.heightAt(e,t)}_mask(e,t,n,r=1){let i=this.terrain,a=(t-i.origin)/i.texel-.5,o=(n-i.origin)/i.texel-.5;if(a<0||o<0||a>=i.res-1||o>=i.res-1)return 0;let s=Math.floor(a),c=Math.floor(o),l=a-s,u=o-c,d=c*i.res+s;return((e[d]*(1-l)+e[d+1]*l)*(1-u)+(e[d+i.res]*(1-l)+e[d+i.res+1]*l)*u)*r}rock(e,t){return this._mask(this.terrain.rock,e,t)}normalY(e,t){return this.terrain.normalAt(e,t,this.n).y}villageDist(e,t){return Math.hypot(e-this.village.x,t-this.village.z)}pathDist(e,t){let n=gd.path,r=Xe(t,n.z0,n.z1);return Math.hypot(e-n.x,t-r)}spawnDist(e,t){return Math.hypot(e-this.spawn.x,t-this.spawn.z)}inBay(e,t){return Math.abs(e-10)<235&&t>-245&&t<-30}cover(e,t,n={}){let r=this.terrain,i=this.height(e,t),a=this.normalY(e,t),o=1-a,[s,c]=vd(e,t,.7),[l,u]=vd(e,t,2.1),d=this.detail(s/173,c/173,3),f=this.detail(l/47,u/47,3),p=d*.6+f*.4,m=this._mask(r.gully,e,t,1/255)*V(-.5,.5,i),h=Xe(V(9,24,i+(p-.5)*18)+V(.18,.36,o)+m*.6,0,1),g=this.rock(e,t);return n.h=i,n.ny=a,n.slope=o,n.macro=p,n.mA=d,n.mB=f,n.gully=m,n.forest=h,n.rock=g,n.bare=Math.max(g*1.4,V(.42,.55,o)),n.sand=this._mask(r.sand,e,t,1/255),n.path=this._mask(r.path,e,t,1/255),n.scarp=r.scarp?this._mask(r.scarp,e,t,1/255):0,n}allowed(e,t,n,{minH:r=gd.minHeight,maxBare:i=.35,clear:a=0,big:o=!1,maxSand:s=.5,maxPath:c=.3}={}){return!(n.h<r||n.bare>i||n.sand>s||n.path>c||n.scarp>.3||this.spawnDist(e,t)<gd.spawnClear+a||this.pathDist(e,t)<(o?gd.pathClear:gd.pathClear*.5)||this.obstacleDist(e,t)<gd.obstacleClear+a||this.terrain.pathDistance&&this.terrain.pathDistance(e,t)<.6+a*.5)}groundY(e,t,n){let r=this.height(e,t);return n>0&&(r=Math.min(r,this.height(e+n,t),this.height(e-n,t),this.height(e,t+n),this.height(e,t-n))),r}downhill(e,t){this.terrain.normalAt(e,t,this.n);let n=Math.hypot(this.n.x,this.n.z);return n>1e-4?[this.n.x/n,this.n.z/n]:[0,1]}},bd=class{constructor(e=4){this.cell=e,this.map=new Map}_key(e,t){return(e+32768)*65536+(t+32768)}add(e,t,n,r){let i=this._key(Math.floor(e/this.cell),Math.floor(t/this.cell)),a=this.map.get(i);a||this.map.set(i,a=[]),a.push(e,t,n,r)}free(e,t,n,r=1){let i=n+8,a=this.cell,o=Math.floor((e-i)/a),s=Math.floor((e+i)/a),c=Math.floor((t-i)/a),l=Math.floor((t+i)/a);for(let i=c;i<=l;i++)for(let a=o;a<=s;a++){let o=this.map.get(this._key(a,i));if(o)for(let i=0;i<o.length;i+=4){let a=o[i]-e,s=o[i+1]-t,c=(o[i+2]+n)*r;if(a*a+s*s<c*c)return!1}}return!0}},xd={PALM:1,TREE:2,BANANA:3,SHRUB:4,YOUNG:5,FERN:6,BROAD:7};function Sd(e,t,n,r,i,a,o){for(let s=n;s<i;s+=a)for(let n=t;n<r;n+=a)o(n+e()*a,s+e()*a)}var Cd=null;function wd(e,t,n,r=!1){let i=Cd;if(n.h<2.3||n.h>80||n.bare>.45||n.path>.3)return 0;let a=i.villageDist(e,t),o=V(gd.villageRadius+5,gd.villageRadius+40,a);return o<=0?0:o*(1-.6*(V(18,55,n.h)*(1-n.gully))+.5*n.gully)*(r?1:1-V(.35,.7,n.sand))*(1-V(.25,.45,n.rock))}function Td(e,t=99){Cd=e;let n=et(t),r=new bd(4),i=new bd(6),a=e.noise,o=e.noise2,s={palms:[],trees:[],bananas:[],shrubs:[],youngPalms:[],ferns:[],monsteras:[],elephantEars:[],heliconias:[],strelitzias:[]},c=Math.PI*2,l={},u=-660,d=-900;Sd(n,u,d,660,320,4.6,(t,u)=>{if(e.cover(t,u,l),l.h<3)return;let d=a.fbm(t/60,u/60,3)*.6+o.fbm(t/17,u/17,2)*.4,f=l.forest>.5?.9:V(.15,.5,l.forest)*.38*V(-.25,.2,d)+.008;if(u>-20&&(f=l.forest>.5?.45*V(-.2,.2,d):f),l.forest<=.5&&(f+=wd(t,u,l)*(.9*V(-.2,.2,d)+.1)),n()>f||!e.allowed(t,u,l,{minH:3,maxBare:.3,clear:5,big:!0}))return;let p=(l.forest>.5&&n()<.3?.55+n()*.2:.8+n()*.5)*(l.forest>.5?1:.85)*(n()<.08?1.3:1),m=.78+n()*.34+(n()<.1?.25:0),h=2.5*p;if(!i.free(t,u,h,1))return;i.add(t,u,h,xd.TREE),r.add(t,u,.5*p,xd.TREE);let g=n()*c;s.trees.push({x:t,y:e.groundY(t,u,.6)-.15,z:u,s:p,sy:m,yaw:g,la:g,l:m,H:12.5*p*m,seed:n()})});let f=(t,r,i)=>{let[a,o]=e.downhill(t,r),s=a*.35,l=1+o*.35,u=Math.atan2(l,s)+(n()-.5)*1.1,d=(.1+.32*(1-V(2.3,5.5,i)))*(.55+.75*n()),f=.85+n()*.32,p=(7+n()*6.5)*(.9+.2*f);return{x:t,y:e.groundY(t,r,.35)-.05,z:r,s:f,yaw:n()*c,la:u,l:d,H:p,seed:n()}};Sd(n,-240,-230,250,-40,3.4,(t,c)=>{if(!e.inBay(t,c)||e.villageDist(t,c)<gd.villageRadius)return;e.cover(t,c,l);let u=a.fbm(t/48,c/48,3)+.4*o.fbm(t/17,c/17,2),d=V(1.95,2.35,l.h)*(1-V(5.2,7.2,l.h)),p=.5*V(-.28,.22,u)*d;n()>p||!e.allowed(t,c,l,{minH:2,maxBare:.2,clear:3,big:!0,maxSand:1.01,maxPath:.5})||l.ny<.9||r.free(t,c,1.95,1)&&i.free(t,c,1.5,1)&&(r.add(t,c,1.95,xd.PALM),s.palms.push(f(t,c,l.h)))});let p=[];Sd(n,-70,-220,150,-60,3.5,(t,r)=>{if(e.villageDist(t,r)>=gd.villageRadius||!e.hasVillage&&r<-106||(e.cover(t,r,l),l.h<2.05||l.h>14||l.bare>.2||l.ny<.9)||e.pathDist(t,r)<gd.pathClear||e.spawnDist(t,r)<gd.spawnClear+3)return;let i=e.obstacleDist(t,r);if(i<3.5)return;let a=e.hasVillage?V(4.5,6,i)*(1-V(10,16,i)):0,o=V(2,2.3,l.h)*(1-V(3.6,4.4,l.h));p.push({x:t,z:r,h:l.h,r:n()*(.25+Math.max(a,o))})}),p.sort((e,t)=>t.r-e.r);let m=0;for(let e of p){if(m>=gd.villagePalms)break;r.free(e.x,e.z,5.5,1)&&i.free(e.x,e.z,3,1)&&(r.add(e.x,e.z,5.5,xd.PALM),s.palms.push(f(e.x,e.z,e.h)),m++)}s.villagePalms=m,Sd(n,u,d,660,-20,12,(t,a)=>{e.cover(t,a,l);let u=o.fbm(t/110+3.3,a/110-1.7,3),d=(.04+.4*V(0,.45,u))*(1-V(60,160,l.h));if(n()>d||e.villageDist(t,a)<gd.villageRadius||!e.allowed(t,a,l,{minH:6,maxBare:.2,clear:3,big:!0})||l.ny<.8||!r.free(t,a,2,1)||!i.free(t,a,1.2,1))return;r.add(t,a,2,xd.PALM);let[f,p]=e.downhill(t,a),m=.8+n()*.35;s.palms.push({x:t,y:e.groundY(t,a,.35)-.05,z:a,s:m,yaw:n()*c,la:Math.atan2(p,f)+(n()-.5)*1.5,l:.03+n()*.12,H:(8+n()*7)*m,seed:n()})});for(let e of s.palms){let t=0,n=0;for(let r of s.palms){if(r===e)continue;let i=e.x-r.x,a=e.z-r.z,o=i*i+a*a;if(o<25&&o>1e-6){let e=Math.sqrt(o);t+=i/e*(5-e),n+=a/e*(5-e)}}if(t!==0||n!==0){let r=Math.cos(e.la),i=Math.sin(e.la),a=Math.min(1,Math.hypot(t,n)/3);e.la=Math.atan2(i*(1-a)+n/Math.hypot(t,n)*a,r*(1-a)+t/Math.hypot(t,n)*a),e.l=Math.max(e.l,.14+.1*a)}}return Sd(n,u,d,660,320,3,(t,i)=>{if(e.cover(t,i,l),l.h<2.3)return;let u=a.fbm(t/26+11.3,i/26-4.1,3)*.7+o.fbm(t/9,i/9,2)*.3,d=V(.2,.45,l.forest)*(1-V(.75,.95,l.forest)),f=e.inBay(t,i)&&l.h<5.5,p=d*.75+l.gully*.5+(l.forest>.9?.12:0)+(f?.08:.03),m=wd(t,i,l,!0);if(p+=m*(.32+.45*(1-V(3.5,9,l.h)))*(1-V(.5,.8,l.forest)),p*=V(-.2,.25,u),e.villageDist(t,i)<gd.villageRadius&&(p*=.35),n()>p||!e.allowed(t,i,l,{minH:2.3,maxBare:.4,clear:1.2}))return;let h=(.75+n()*.8)*(m>.3?1.35:1),g=.65+n()*.65;if(!r.free(t,i,.85*h,1))return;r.add(t,i,.85*h,xd.SHRUB);let _=n()*c;s.shrubs.push({x:t,y:e.groundY(t,i,.3)-.08*h,z:i,s:h,sy:g,yaw:_,la:_,l:-g,H:1.6*h*g,seed:n()})}),Sd(n,-280,-420,360,-40,4.2,(t,i)=>{let a=e.villageDist(t,i);if(a>330)return;e.cover(t,i,l);let u=o.fbm(t/38-5.1,i/38+2.2,3),d=.75*V(.12,.38,u)*(1-V(220,330,a))*(1-V(.8,1,l.forest)*.6);if(n()>d||!e.allowed(t,i,l,{minH:3.4,maxBare:.2,clear:1.5})||l.ny<.82)return;let f=.8+n()*.45;r.free(t,i,1.1*f,1)&&(r.add(t,i,1.1*f,xd.BANANA),s.bananas.push({x:t,y:e.groundY(t,i,.2)-.05,z:i,s:f,yaw:n()*c,la:n()*c,l:n()*.08,H:1.8*f*(.8+n()*.5),seed:n()}))}),Sd(n,u,d,660,-20,6.5,(t,i)=>{if(e.cover(t,i,l),l.h<2.3||l.h>120)return;let o=a.fbm(t/48,i/48,3),u=(e.inBay(t,i)?.22:.1)*V(-.3,.2,o)*(1-l.forest*.6);if(n()>u||!e.allowed(t,i,l,{minH:2.3,maxBare:.2,clear:1.5}))return;let d=.7+n()*.6;r.free(t,i,1.1*d,1)&&(r.add(t,i,1.1*d,xd.YOUNG),s.youngPalms.push({x:t,y:l.h-.05,z:i,s:d,yaw:n()*c,la:n()*c,l:n()*.1,H:.35*d,seed:n()}))}),Sd(n,u,d,660,-20,2.2,(t,i)=>{if(e.cover(t,i,l),l.h<4)return;let a=o.fbm(t/28-9.9,i/28+3.7,3),u=(.08+.72*V(.3,.8,l.forest)+l.gully*.4)*V(-.35,.2,a);if(n()>u||!e.allowed(t,i,l,{minH:4,maxBare:.45,clear:.5}))return;let d=.75+n()*.7;r.free(t,i,.5*d,1)&&(r.add(t,i,.5*d,xd.FERN),s.ferns.push({x:t,y:l.h-.03,z:i,s:d,yaw:n()*c,la:0,l:0,H:.05,seed:n()}))}),Sd(n,u,d,660,-20,3.2,(t,i)=>{if(e.cover(t,i,l),l.h<3.5)return;let a=o.fbm(t/22+7.7,i/22-1.3,3),u=e.villageDist(t,i)<95?.18*V(.3,.7,l.forest+.4):0,d=(.5*V(.35,.75,l.forest)+l.gully*.35+u)*V(0,.35,a);if(n()>d||!e.allowed(t,i,l,{minH:3.5,maxBare:.35,clear:1,maxSand:.15})||l.ny<.75)return;let f=.8+n()*.6;r.free(t,i,.9*f,1)&&(r.add(t,i,.9*f,xd.BROAD),s.monsteras.push({x:t,y:l.h-.04,z:i,s:f,yaw:n()*c,la:n()*c,l:n()*.05,H:.02,seed:n()}))}),Sd(n,u,d,660,-20,3.6,(t,i)=>{if(e.cover(t,i,l),l.h<2.6)return;let o=a.fbm(t/30-3.1,i/30+8.4,3),u=(l.gully*.8+V(7,3,l.h)*.25+V(.25,.5,l.forest)*(1-V(.7,.95,l.forest))*.25)*V(.05,.4,o);if(n()>u||!e.allowed(t,i,l,{minH:2.6,maxBare:.3,clear:1,maxSand:.15})||l.ny<.8)return;let d=.95+n()*.55;r.free(t,i,1.1*d,1)&&(r.add(t,i,1.1*d,xd.BROAD),s.elephantEars.push({x:t,y:l.h-.04,z:i,s:d,yaw:n()*c,la:n()*c,l:n()*.05,H:.02,seed:n()}))}),Sd(n,u,d,660,-20,3.4,(t,i)=>{let a=e.villageDist(t,i);if(e.cover(t,i,l),l.h<3)return;let u=V(.2,.45,l.forest)*(1-V(.7,.9,l.forest)),d=e.obstacleDist(t,i),f=a<110?V(16,4,d)*.45+.04:0,p=(u*.12+f)*V(-.1,.3,o.fbm(t/18+2.2,i/18-6.6,2));if(n()>p||!e.allowed(t,i,l,{minH:3,maxBare:.3,clear:1.2,maxSand:.25})||l.ny<.8)return;let m=.85+n()*.35;r.free(t,i,.9*m,1)&&(r.add(t,i,.9*m,xd.BROAD),s.heliconias.push({x:t,y:l.h-.04,z:i,s:m,yaw:n()*c,la:n()*c,l:n()*.04,H:.02,seed:n()}))}),Sd(n,u,d,660,-20,3,(t,i)=>{if(e.villageDist(t,i)>105||(e.cover(t,i,l),l.h<3))return;let o=e.obstacleDist(t,i),u=V(10,3.5,o)*.35*V(-.2,.3,a.fbm(t/14-4.4,i/14+6.6,2));if(n()>u||!e.allowed(t,i,l,{minH:3,maxBare:.3,clear:.8,maxSand:.25})||l.ny<.85)return;let d=.85+n()*.3;r.free(t,i,.7*d,1)&&(r.add(t,i,.7*d,xd.BROAD),s.strelitzias.push({x:t,y:l.h-.03,z:i,s:d,yaw:n()*c,la:n()*c,l:n()*.03,H:.02,seed:n()}))}),s}function Ed(e){let t=e.terrain,n=Math.round(t.size/2),r=t.size/n,i=new Uint8Array(n*n*4),a=e.noise,o=e.noise2,s={};for(let c=1;c<n-1;c++){let l=t.origin+(c+.5)*r;if(!(l>0||l<-950))for(let u=1;u<n-1;u++){let d=c*n+u,f=t.origin+(u+.5)*r;if(t.heightAt(f,l)<1.7||e.rock(f,l)>.45||(e.cover(f,l,s),s.bare>.5))continue;let p=e.spawnDist(f,l);if(p<gd.spawnClear+2)continue;let m=e.obstacleDist(f,l);if(m<gd.obstacleClear+1)continue;let h=V(gd.spawnClear+2,gd.spawnClear+4,p)*V(gd.obstacleClear+1,gd.obstacleClear+3.5,m)*(1-V(.2,.5,s.path))*(1-V(.25,.45,s.bare)),g=e.inBay(f,l),_=a.noise(f/7.5,l/7.5)*.65+o.noise(f/19,l/19)*.35,v=e.hasVillage?1-.55*(1-V(3,9,m)):1-.85*(1-V(gd.villageRadius-6,gd.villageRadius+4,e.villageDist(f,l))),y=V(2.5,4.5,s.h)*(1-V(.45,.85,s.forest))*(1-V(.3,.7,s.sand))*v*(.75+.25*V(-.4,.3,_)),b=0,x=0,S=0;if(g){let n=a.noise(f/16+4.4,l/16-2.2)*.6+o.noise(f/6-1.7,l/6+8.1)*.4,r=s.h-(2.15-n*.4),i=0;if(s.scarp<.3&&t.scarp){let n=e.height(f+8,l)-e.height(f-8,l),r=e.height(f,l+8)-e.height(f,l-8),a=Math.hypot(n,r);if(a>.001){n/=a,r/=a;for(let a=1;a<=34;a+=1.5)i=Math.max(i,e._mask(t.scarp,f+n*a,l+r*a,1/255))}i=V(.3,.5,i)}let c=V(.3,.5,s.scarp);r=r*(1-i)-2*i;let u=V(0,.35,r),d=V(-.45,-.1,r)*(1-u)*V(.35,.6,a.noise(f/2.6+9.3,l/2.6-4.1)),p=1-V(4.8,6.5,s.h),m=o.noise(f/4.2+5.5,l/4.2-3.3)*.6+a.noise(f/11-7.1,l/11+1.9)*.4,h=(.3+.7*V(-.45,.25,m))*(.6+.4*V(-.35,.35,_));b=Math.max(u*h,d*.85)*p*(1-V(.4,.8,s.forest)),b=b*(1-c)+c*.18*V(.7,1,s.scarp)*V(0,.4,m),x=V(0,.25,r)*(1-V(1.4,2.2,r))*V(0,.45,a.noise(f/13+3.1,l/13-7.7)),S=V(-.6,-.15,r)*(1-V(1.2,2,r))*V(-.15,.3,o.noise(f/9-2.3,l/9+5.3)),S=Math.max(S*(1-c),c*.6*V(0,.35,o.noise(f/3.5+1.1,l/3.5-2.9)))}let C=d*4;i[C]=Math.round(255*Xe(b*h,0,1)),i[C+1]=Math.round(255*Xe(y*h*(1-b),0,1)),i[C+2]=Math.round(255*Xe(x*h,0,1)),i[C+3]=Math.round(255*Xe(S*h,0,1))}}return{data:i,res:n}}var Dd=1100,Od=new Ie,kd=new ze,Ad=new B,jd=new B,Md=new B(0,1,0),Nd=class{constructor(e,t=32){let n=e.length;this.count=n,this.px=new Float32Array(n),this.py=new Float32Array(n),this.pz=new Float32Array(n),this.matrices=new Float32Array(n*16),this.qr2=new Float32Array(n),this.iPos=new Float32Array(n*4),this.iDat=new Float32Array(n*4);for(let t=0;t<n;t++){let n=e[t];this.px[t]=n.x,this.py[t]=n.y,this.pz[t]=n.z,Ad.set(n.x,n.y,n.z),kd.setFromAxisAngle(Md,n.yaw),n.msx===void 0?jd.set(n.s,n.s*Math.abs(n.sy||1),n.s):jd.set(n.msx,n.msy,n.msz),Od.compose(Ad,kd,jd).toArray(this.matrices,t*16),this.iPos.set([n.x,n.y,n.z,n.s],t*4),this.iDat.set([n.la||0,n.l||0,n.H||1,n.seed],t*4),this.qr2[t]=n.qr?n.qr*n.qr:0}this.cellSize=t;let r=new Map;for(let e=0;e<n;e++){let n=this._key(Math.floor(this.px[e]/t),Math.floor(this.pz[e]/t)),i=r.get(n);i||r.set(n,i=[]),i.push(e)}this.cells=new Map;for(let[e,t]of r)this.cells.set(e,Int32Array.from(t))}_key(e,t){return(e+4096)*8192+(t+4096)}queryNear(e,t,n,r){let i=this.cellSize,a=Math.floor((e-n)/i),o=Math.floor((e+n)/i),s=Math.floor((t-n)/i),c=Math.floor((t+n)/i),l=n*n,u=0;for(let n=s;n<=c;n++)for(let i=a;i<=o;i++){let a=this.cells.get(this._key(i,n));if(a)for(let n=0;n<a.length;n++){let i=a[n],o=this.px[i]-e,s=this.pz[i]-t,c=this.qr2[i]||l;o*o+s*s<c&&u<r.length&&(r[u++]=i)}}return u}},Pd=class{constructor(e,t,n){this.capacity=Math.max(t,Dd);let r=this.capacity;this.instanceMatrix=new re(new Float32Array(r*16),16),this.iBuffer=new g(new Float32Array(r*8),8),this.iPos=new ae(this.iBuffer,4,0),this.iDat=new ae(this.iBuffer,4,4),this.lodRange=n.clone(),this.meshes=[],this.count=0,this.trianglesPerInstance=0;for(let{geometry:t,material:n,castShadow:i=!1,name:a=``}of e){t.setAttribute(`iPos`,this.iPos),t.setAttribute(`iDat`,this.iDat);let e=new f(t,n,r);e.instanceMatrix=this.instanceMatrix,e.count=0,e.name=a,e.castShadow=i,e.receiveShadow=!0,e.frustumCulled=!1,e.userData.lodRange=this.lodRange,e.drawParams=[this.lodRange.x,this.lodRange.y,this.lodRange.z],e.matrixAutoUpdate=!1,e.updateMatrix(),this.meshes.push(e),this.trianglesPerInstance+=(t.index?t.index.count:t.attributes.position.count)/3}}setDynamic(){this.instanceMatrix.setUsage(Pe),this.iBuffer.setUsage(Pe)}fill(e,t=null,n=e.count,r=!0){n=Math.min(n,this.capacity);let i=this.instanceMatrix.array,a=this.iBuffer.array,o=e.matrices,s=e.iPos,c=e.iDat;for(let e=0;e<n;e++){let n=t===null?e:t[e];if(r){let t=n*16,r=e*16;for(let e=0;e<16;e++)i[r+e]=o[t+e]}let l=n*4,u=e*8;a[u]=s[l],a[u+1]=s[l+1],a[u+2]=s[l+2],a[u+3]=s[l+3],a[u+4]=c[l],a[u+5]=c[l+1],a[u+6]=c[l+2],a[u+7]=c[l+3]}r&&(this.instanceMatrix.clearUpdateRanges(),this.instanceMatrix.addUpdateRange(0,n*16),this.instanceMatrix.needsUpdate=!0),this.iBuffer.clearUpdateRanges(),this.iBuffer.addUpdateRange(0,n*8),this.iBuffer.needsUpdate=!0,this.count=n;for(let e of this.meshes)e.count=n}get triangles(){return this.count*this.trianglesPerInstance}},Fd=class{constructor(e,t,{near:n=null,far:r=null,nearRange:i=100,fade:a=null,margin:o=14,refreshDistance:s=6,farExcludeNear:c=!1,sortNear:l=!1,sortFar:u=!1,farRefresh:d=16}={}){this.name=e,this.sortNear=l,this.sortFar=u&&!!r&&!c,this.farRefresh=d,this.farX=1/0,this.farZ=1/0,this.inst=new Nd(t),this.nearRange=i,this.margin=o,this.refreshDistance=s,this.lastX=1/0,this.lastY=1/0,this.lastZ=1/0,this.levels=[];let f=r?new B(0,i,i+.01):new B(0,a[0],a[1]);this.queryRadius=(r?i:a[1])+o,n&&(this.nearIds=new Int32Array(Math.max(1,this.inst.count)),this.near=new Pd(n,Math.min(this.inst.count,6e3),f),this.near.setDynamic(),this.levels.push(this.near)),r&&(this.far=new Pd(r.parts,this.inst.count,new B(i,r.fade[0],r.fade[1])),this.far.fill(this.inst),this.levels.push(this.far),this.sortFar&&(this.far.setDynamic(),this.farIds=new Int32Array(Math.max(1,this.inst.count))),this.farExcludeNear=c,c&&(this.far.setDynamic(),this.farIds=new Int32Array(Math.max(1,this.inst.count))))}get meshes(){return this.levels.flatMap(e=>e.meshes)}overdue(e){if(!this.near)return-1;let t=e.x-this.lastX,n=e.y-this.lastY,r=e.z-this.lastZ,i=t*t+n*n+r*r,a=Number.isFinite(i)?Math.sqrt(i)-this.refreshDistance:1e9;if(!this.sortFar)return a;let o=Math.hypot(e.x-this.farX,e.z-this.farZ);return Math.max(a,Number.isFinite(o)?o-this.farRefresh:1e9)}_sortFar(e){this.farX=e.x,this.farZ=e.z;let{px:t,pz:n,count:r}=this.inst,i=this._bucket||=new Uint16Array(r),a=this._bstart||=new Int32Array(1025);a.fill(0);for(let o=0;o<r;o++){let r=Math.min(1023,Math.floor(Math.hypot(t[o]-e.x,n[o]-e.z)/6));i[o]=r,a[r+1]++}for(let e=0;e<1024;e++)a[e+1]+=a[e];for(let e=0;e<r;e++)this.farIds[a[i[e]]++]=e;this.far.fill(this.inst,this.farIds,r,!1)}update(e,t=!1){if(!this.near||!t&&this.overdue(e)<0)return!1;this.sortFar&&!(Math.hypot(e.x-this.farX,e.z-this.farZ)<this.farRefresh)&&this._sortFar(e),this.lastX=e.x,this.lastY=e.y,this.lastZ=e.z;let n=this.inst.queryNear(e.x,e.z,this.queryRadius,this.nearIds);if(this.sortNear){let{px:t,pz:r}=this.inst,i=this.nearIds.subarray(0,n),a=this._sortKey||=new Float32Array(this.nearIds.length);for(let o=0;o<n;o++){let n=i[o];a[n]=(t[n]-e.x)**2+(r[n]-e.z)**2}i.sort((e,t)=>a[e]-a[t])}if(this.near.fill(this.inst,this.nearIds,n),this.farExcludeNear){let t=Math.max(0,this.nearRange-this.refreshDistance-2),n=t*t,{px:r,py:i,pz:a}=this.inst,o=0;for(let t=0;t<this.inst.count;t++){let s=r[t]-e.x,c=i[t]-e.y,l=a[t]-e.z;s*s+c*c+l*l>=n&&(this.farIds[o++]=t)}this.far.fill(this.inst,this.farIds,o)}return!0}},Id=class{constructor(){this.pos=[],this.nor=[],this.uv=[],this.veg=[],this.mat=[],this.lobe=[],this.kind=0,this.idx=[]}get count(){return this.pos.length/3}vertex(e,t,n,r,i,a,o=null){return o?this.lobe.push(o[0],o[1],o[2],o[3]):this.lobe.push(0,0,0,-1-this.kind),this.pos.push(e.x,e.y,e.z),this.nor.push(t.x,t.y,t.z),this.uv.push(n,r),this.veg.push(i[0],i[1],i[2],i[3]),this.mat.push(a[0],a[1],a[2],a[3]),this.count-1}tri(e,t,n){this.idx.push(e,t,n)}quad(e,t,n,r){this.idx.push(e,t,n,e,n,r)}build(e=0,t=null){let n=this.count,r=[[`position`,this.pos,3],[`normal`,this.nor,3],[`uv`,this.uv,2],[`aVeg`,this.veg,4],[`aMat`,this.mat,4],[`aLobe`,this.lobe,4]],i=r.reduce((e,t)=>e+t[2],0),a=new Float32Array(n*i),o=0;for(let[,e,t]of r){for(let r=0;r<n;r++)for(let n=0;n<t;n++)a[r*i+o+n]=e[r*t+n];o+=t}let s=new I(a,i),c=new w;o=0;for(let[e,,t]of r)c.setAttribute(e,new ae(s,t,o)),o+=t;return c.setIndex(n>65535?new S(this.idx,1):new m(this.idx,1)),c.computeBoundingBox(),c.computeBoundingSphere(),e>0&&(c.boundingSphere.radius=Math.max(c.boundingSphere.radius,e),t&&c.boundingSphere.center.copy(t)),c}get triangles(){return this.idx.length/3}},Ld={STEM:0,FROND:1,FERN:2,BANANA:3,COCONUT:5,MONSTERA:6,ELEPHANT:7,HELICONIA:8,BRACT:9,STRELITZIA:10,BIRD:11},Rd=new B(0,1,0),zd=new B,Bd=new B,Vd=new B,Hd=new B,Ud=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function Wd(e,{radial:t,rows:n,radius:r,Hgeo:i,mat:a=[0,0,0,0],cap:o=!0,texU:s=1,lumps:c=null}){let l=e.count;for(let o=0;o<n.length;o++){let l=n[o],u=r(l),d=.01,f=(r(l+d)-r(l-d))/(2*d*i);for(let n=0;n<=t;n++){let r=n/t*Math.PI*2,o=Math.cos(r),d=Math.sin(r),p=c?u*(1+c(l,r)):u;zd.set(o*p,l*i,d*p),Bd.set(o,-f,d).normalize(),e.vertex(zd,Bd,n/t*s,l,[l,0,0,0],a)}}for(let r=0;r<n.length-1;r++)for(let n=0;n<t;n++){let i=l+r*(t+1)+n,a=i+t+1;e.quad(i,a,a+1,i+1)}if(o){let r=n[n.length-1],o=e.vertex(zd.set(0,r*i,0),Rd,.5,r,[r+.015,0,0,0],a),s=l+(n.length-1)*(t+1);for(let n=0;n<t;n++)e.tri(s+n,o,s+n+1)}}function Gd(e,t){let{origin:n,azimuth:r,elevation:i,bend:a,twist:o=0,length:s,segs:c=8,cross:l=2,leafLen:u,leafAngle:d,droop:f,curl:p=.2,part:m=Ld.FROND,age:h=0,seed:g=0,phase:_=0,flutter:v=1,minWidth:y=.035,bendPow:b=1.4,stemU:x=1,roll:S=0,sBase:C=0}=t,w=[],T=n.clone();for(let e=0;e<=c;e++){w.push(T.clone());let t=(e+.5)/c,n=i-a*t**+b,l=r+o*t;zd.set(Math.cos(n)*Math.cos(l),Math.sin(n),Math.cos(n)*Math.sin(l)),T.addScaledVector(zd,s/c)}let E=new B(-Math.sin(r),0,Math.cos(r)),D=new B,O=new B,k=new B,A=new B,j=new B;for(let t of[-1,1]){let n=[];for(let e=0;e<=c;e++){let r=e/c;D.subVectors(w[Math.min(c,e+1)],w[Math.max(0,e-1)]).normalize(),O.crossVectors(D,Rd),O.lengthSq()<.04&&O.copy(E),O.normalize(),k.crossVectors(O,D).normalize();let i=Math.max(u(r),y),a=d(r),o=f(r)+t*S*r*r;A.copy(O).multiplyScalar(t*Math.cos(o)).addScaledVector(k,-Math.sin(o)),j.copy(D).multiplyScalar(Math.cos(a)).addScaledVector(A,Math.sin(a)).normalize();let s=[];for(let t=0;t<=l;t++){let n=t/l,a=w[e].clone().addScaledVector(j,i*n).addScaledVector(k,-i*p*n*n);s.push({q:a,s:r,t:n,Ll:i,nup:k.clone()})}n.push(s)}let r=[];for(let t=0;t<=c;t++){let i=[];for(let r=0;r<=l;r++){let a=n[t][r],o=Math.max(0,t-1),s=Math.min(c,t+1),u=Math.max(0,r-1),d=Math.min(l,r+1);Bd.subVectors(n[s][r].q,n[o][r].q),Vd.subVectors(n[t][d].q,n[t][u].q),Hd.crossVectors(Bd,Vd),Hd.lengthSq()<1e-12&&Hd.copy(a.nup),Hd.normalize(),Hd.dot(a.nup)<0&&Hd.negate();let f=a.t*Ud(.05,.3,a.s)*v;i.push(e.vertex(a.q,Hd,a.s,a.t,[x,C+(1-C)*a.s,f,_],[m,h,a.Ll,g]))}r.push(i)}for(let n=0;n<c;n++)for(let i=0;i<l;i++){let a=r[n][i],o=r[n+1][i],s=r[n+1][i+1],c=r[n][i+1];t>0?e.quad(a,c,s,o):e.quad(a,o,s,c)}}}function Kd(e,t,n,r,i){let a=new E(1,0),o=a.attributes.position,s=new Map,c=[];for(let a=0;a<o.count;a++){zd.fromBufferAttribute(o,a);let l=zd.x.toFixed(3)+`,`+zd.y.toFixed(3)+`,`+zd.z.toFixed(3),u=s.get(l);u===void 0&&(Bd.copy(zd).multiply(n).add(t),Vd.copy(zd).divide(n).normalize(),u=e.vertex(Bd,Vd,.5,.5,i,r),s.set(l,u)),c.push(u)}for(let t=0;t<c.length;t+=3)e.tri(c[t],c[t+1],c[t+2]);a.dispose()}var qd=10,Jd=e=>{let t=e*qd,n=.155+.045*(1-e)+.19*Math.exp(-Math.max(t,0)/.42);return n*=1+.05*Math.sin(t*1.7)*(1-e),n+=.07*Ud(.955,.99,e)-.1*Ud(.995,1.02,e),n},Yd=(e,t)=>{let n=Math.max(e*qd,0);return Math.exp(-n/.3)*(.16*Math.max(0,Math.sin(t*5+.7))+.08*Math.sin(t*11+2.1))};function Xd(e,t){let n=[];for(let r=0;r<t;r++){let i=t>1?r/(t-1):.5,a=t>10&&r>=t-2,o=(3.8+1.5*Ud(0,.45,i))*(.88+.24*e());n.push({a:i,dead:a,azimuth:r*2.39996+(e()-.5)*.4,elevation:a?-1.05-(r-(t-2))*.25:1-1.25*i**.8+(e()-.5)*.3,bend:a?.35:.55+1.15*i+e()*.4,bendPow:a?1.2:1.9+e()*.5,twist:(e()-.5)*.45,roll:(e()-.5)*(a?.4:.9),length:a?o*.9:o,attachY:.32-.5*i,seed:e(),phase:e()})}return n}function Zd(e,t,{segs:n,cross:r,leafScale:i=1}){for(let a of t){let t=new B(Math.cos(a.azimuth)*.14,a.attachY,Math.sin(a.azimuth)*.14),o=a.length;Gd(e,{origin:t,azimuth:a.azimuth,elevation:a.elevation,bend:a.bend,bendPow:a.bendPow,twist:a.twist,roll:a.roll,length:o,segs:n,cross:r,leafLen:e=>i*.23*o*(Ud(.14,.3,e)*(1-.68*Ud(.35,1,e))),leafAngle:e=>1.1-.5*e,droop:e=>(a.dead?1.3:.88+.35*a.a)+.45*e,curl:a.dead?.15:.45,part:Ld.FROND,age:a.dead?1:a.a*.55,seed:a.seed,phase:a.phase,flutter:a.dead?.3:1,minWidth:.045})}}function Qd(e=11){let t=et(e),n=new Id;Wd(n,{radial:10,rows:[-.03,0,.015,.04,.08,.14,.22,.32,.43,.54,.65,.76,.86,.94,.975,.992,1.005],radius:Jd,Hgeo:qd,mat:[Ld.STEM,0,0,0],lumps:Yd});for(let e=0;e<6;e++){let r=e*2.39996+t()*.5,i=.2+t()*.1,a=new B(Math.cos(r)*i,-.3-t()*.35,Math.sin(r)*i),o=.12+t()*.035;Kd(n,a,new B(o,o*1.12,o),[Ld.COCONUT,t(),0,e/6],[1,0,0,0])}return Zd(n,Xd(t,18),{segs:8,cross:2}),{geometry:n.build(16,new B(0,6,0)),triangles:n.triangles}}function $d(e=11){let t=et(e),n=new Id;return Wd(n,{radial:5,rows:[-.03,.03,.2,.6,1],radius:Jd,Hgeo:qd,mat:[Ld.STEM,0,0,0],cap:!1}),Zd(n,Xd(t,18).filter((e,t)=>t!==1&&t!==5&&t!==9&&t!==13),{segs:3,cross:1,leafScale:1.15}),{geometry:n.build(16,new B(0,6,0)),triangles:n.triangles}}function ef(e=5,t=new Id){let n=et(e);Wd(t,{radial:5,rows:[-.2,.3,1],radius:e=>.16-.07*e,Hgeo:.6,mat:[Ld.STEM,.35,0,0],cap:!1});for(let e=0;e<8;e++){let r=e/7,i=e*2.39996+n()*.4,a=(1.7+.9*r)*(.85+.3*n());Gd(t,{origin:new B(0,.1-.15*r,0),azimuth:i,elevation:1.35-.8*r+(n()-.5)*.2,bend:.6+.7*r,twist:(n()-.5)*.3,length:a,segs:5,cross:1,leafLen:e=>.21*a*(Ud(.04,.25,e)*(1-.6*Ud(.3,1,e))),leafAngle:e=>1-.4*e,droop:e=>.25+.4*r+.2*e,curl:.15,part:Ld.FROND,age:r*.4,seed:n(),phase:n(),minWidth:.03})}return{geometry:t.build(4,new B(0,1,0)),triangles:t.triangles}}function tf(e=3,t=new Id){let n=et(e);for(let e=0;e<9;e++){let r=e/8,i=e*2.39996+n()*.5,a=(.75+.5*r)*(.85+.3*n());Gd(t,{origin:new B(0,.05,0),azimuth:i,elevation:1.3-.55*r+(n()-.5)*.2,bend:1.3+.8*r,twist:(n()-.5)*.5,length:a,segs:4,cross:1,bendPow:1.2,leafLen:e=>.2*a*(Ud(.02,.2,e)*(1-.8*Ud(.35,1,e))),leafAngle:()=>1.35,droop:e=>.12+.2*e,curl:.08,part:Ld.FERN,age:0,seed:n(),phase:n(),minWidth:.012,flutter:.6})}return{geometry:t.build(1.6,new B(0,.4,0)),triangles:t.triangles}}function nf(e=9,t=new Id){let n=et(e),r=[{h:2.1+n()*.5,r:.12,leaves:8,dead:3,off:0},{h:1.3+n()*.4,r:.085,leaves:6,dead:1,off:.32},{h:.55+n()*.25,r:.05,leaves:3,dead:0,off:.3,sucker:!0},{h:.35+n()*.2,r:.04,leaves:3,dead:0,off:.28,sucker:!0}],i=new B,a=n()*Math.PI*2;for(let e of r){a+=2.1+n()*.8;let r=new B(Math.cos(a)*e.off,0,Math.sin(a)*e.off),o=e.off>0?a:n()*Math.PI*2,s=new B(Math.cos(o),0,Math.sin(o)).multiplyScalar((e.off>0?.1:.04)+n()*.05),c=[];for(let t=0;t<=3;t++){let n=t/3;c.push(r.clone().add(new B(0,e.h*n,0)).addScaledVector(s,e.h*n*n))}let l=c[3],u=Math.min(.55,.2+e.h*.15),d=n();Cf(t,c,{radius:t=>e.r*(1-.35*t)*(1+.25*Math.exp(-t*7)),radial:e.sucker?4:6,part:Ld.BANANA,age:0,seed:d,phase:n(),s0:0,s1:u});let f=e.leaves+e.dead;for(let r=0;r<f;r++){let a=r>=e.leaves,o=r/Math.max(1,e.leaves-1),s=r*2.39996+n()*.6;i.set(Math.cos(s),0,Math.sin(s));let c=e.sucker?.35+n()*.15:e.h/2.4,d=(1.9+.8*n())*c*(a?.85:1),f=(e.sucker?.14:.3+.08*n())*(e.sucker?1:Math.max(.6,c));Gd(t,{origin:l.clone().add(new B(i.x*e.r*.5,-(a?.15+n()*.35:o*.2)*e.h,i.z*e.r*.5)),azimuth:s,elevation:a?-.9-n()*.5:(e.sucker?1.25:1.2-.85*o)+(n()-.5)*.25,bend:a?.35:e.sucker?.5:1+1.3*o+n()*.4,twist:(n()-.5)*.5,length:d,segs:a||e.sucker?3:5,cross:1,bendPow:1.6,roll:(n()-.5)*.8,leafLen:e=>f*Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,(e-.1)/.9))))**.5*(a?.6:1),leafAngle:()=>1.45,droop:e=>a?.9:.2+.45*e+.2*o,curl:a?.5:.15,part:Ld.BANANA,age:a?.92+n()*.06:o*.45+n()*.15,seed:n(),phase:n(),minWidth:.03,flutter:a?.3:.8,sBase:u})}}return{geometry:t.build(4,new B(0,1.5,0)),triangles:t.triangles}}var rf=12.5,af=[[.4,9.9,-.3,2.9],[-2,8.3,1.6,2.6],[3,7.7,1.2,2.4],[1.7,6.8,-3,2.5],[-3.2,6.3,-1.8,2.3],[.4,5.6,3.4,2.2],[-1.1,11.2,-1.7,1.8],[3.7,5.2,-.9,1.9]],of=[.15,3.7,-.05],sf=1.6,cf=[[0,.85,0,.8],[.75,.6,.35,.6],[-.6,.55,.55,.6],[-.25,.65,-.75,.62],[.35,1.25,-.25,.48]];function lf(e,t,n,r,i,a,o,s,c,l,u=null){let d=new B().subVectors(n,t),f=d.length();d.normalize();let p=Math.abs(d.y)<.9?Rd:new B(1,0,0),m=new B().crossVectors(d,p).normalize(),h=new B().crossVectors(m,d).normalize(),g=e.count;for(let n=0;n<=o;n++){let p=n/o,g=new B().copy(t).addScaledVector(d,f*p);for(let t=0;t<=a;t++){let n=t/a*Math.PI*2,o=u?u(p,n,g):r+(i-r)*p,d=new B().copy(m).multiplyScalar(Math.cos(n)).addScaledVector(h,Math.sin(n)),_=g.clone().addScaledVector(d,o);e.vertex(_,d,t/a,p*f,[Math.max(0,_.y/c),l(_),0,0],s)}}for(let t=0;t<o;t++)for(let n=0;n<a;n++){let r=g+t*(a+1)+n,i=r+a+1;e.quad(r,i,i+1,r+1)}}function uf(e,t,n,r,i,a,o,s,c,l,u){let d=e.count,f=e=>new B().copy(t).multiplyScalar((1-e)*(1-e)).addScaledVector(n,2*(1-e)*e).addScaledVector(r,e*e),p=e=>new B().subVectors(n,t).multiplyScalar(2*(1-e)).addScaledVector(new B().subVectors(r,n),2*e).normalize(),m=p(0),h=new B().crossVectors(m,Math.abs(m.y)<.9?Rd:new B(1,0,0)).normalize(),g=0,_=f(0);for(let t=0;t<=s;t++){let n=t/s,r=f(n);g+=r.distanceTo(_),_=r;let d=p(n);h.addScaledVector(d,-h.dot(d)).normalize(),m=d;let v=new B().crossVectors(h,m).normalize(),y=i+(a-i)*n**.8;for(let t=0;t<=o;t++){let n=t/o*Math.PI*2,i=new B().copy(h).multiplyScalar(Math.cos(n)).addScaledVector(v,Math.sin(n)),a=r.clone().addScaledVector(i,y);e.vertex(a,i,t/o,g,[Math.max(0,a.y/l),u(a),0,0],c)}}for(let t=0;t<s;t++)for(let n=0;n<o;n++){let r=d+t*(o+1)+n,i=r+o+1;e.quad(r,i,i+1,r+1)}}function df(e,{center:t,size:n,normal:r,yaw:i,lobeC:a,lobeR:o,lobeId:s,crownC:c,crownR:l,rand:u,flexFn:d,hScale:f,part:p,clumpC:m=null,clumpR:h=1}){let g=r.clone().normalize(),_=Math.abs(g.y)<.95?Rd:new B(1,0,0),v=new B().crossVectors(_,g).normalize(),y=new B().crossVectors(g,v).normalize(),b=Math.cos(i),x=Math.sin(i),S=v.clone().multiplyScalar(b).addScaledVector(y,x),C=y.clone().multiplyScalar(b).addScaledVector(v,-x),w=u(),T=u(),E=u(),D=[];for(let[r,i,u,_]of[[-.5,-.5,0,0],[.5,-.5,1,0],[.5,.5,1,1],[-.5,.5,0,1]]){let v=t.clone().addScaledVector(S,r*n).addScaledVector(C,i*n),y=m?v.clone().sub(m).divideScalar(h):v.clone().sub(a).divideScalar(o),b=v.clone().sub(c).divide(l),x=y.clone().normalize().multiplyScalar(.5).addScaledVector(b.clone().normalize(),.4).addScaledVector(g,.2).normalize(),O=Math.min(1,.5*Math.min(1,y.length())+.4*Math.min(1,b.length())+.25*Math.max(0,b.y)),k=Math.max(0,v.y/f);D.push(e.vertex(v,x,u,_,[k,d(v),1,E],[p,.2+.8*O*O,w,T],[a.x-v.x,a.y-v.y,a.z-v.z,s]))}e.quad(D[0],D[1],D[2],D[3])}function ff(e,t,{count:n,size:r,crownC:i,crownR:a,rand:o,flexFn:s,hScale:c,part:l,flatten:u=.6}){let d=new B(e[0],e[1],e[2]),f=e[3],p=[];for(let e=0;e<n;e++){let e,n,m;do e=o()*2-1,n=o()*2-1,m=o()*2-1;while(e*e+n*n+m*m>1||n<-.75);let h=Math.hypot(e,n,m)||1,g=.45+.55*Math.sqrt(h),_=new B(e/h*g*f*.85,n/h*g*f*.85*u,m/h*g*f*.85).add(d),v=_.clone().sub(d).normalize().lerp(Rd,.35+o()*.35).normalize();p.push({center:_,size:r*(.8+o()*.45),normal:v,yaw:o()*6.283,lobeC:d,lobeR:f,lobeId:t,crownC:i,crownR:a,rand:o,flexFn:s,hScale:c,part:l})}return p}function pf(e,t,{clumps:n,clumpR:r,cardsPer:i,size:a,crownC:o,crownR:s,rand:c,flexFn:l,hScale:u,part:d,flatten:f=.7}){let p=new B(e[0],e[1],e[2]),m=e[3],h=[],g=[];for(let e=0;e<n;e++){let e,n,_;do e=c()*2-1,n=c()*2-1,_=c()*2-1;while(e*e+n*n+_*_>1||n<-.55);let v=Math.hypot(e,n,_)||1,y=.3+.7*Math.sqrt(c()),b=new B(e/v,n/v*f,_/v).multiplyScalar(y*m*.85).add(p),x=r*(.65+c()*.7);g.push({c:b,rc:x});let S=b.clone().sub(p).normalize();for(let e=0;e<i;e++){let e=new B(c()*2-1,c()*2-1,c()*2-1).normalize().addScaledVector(S,.9).addScaledVector(Rd,.55).normalize(),n=b.clone().addScaledVector(e,x*(.1+.3*c())).add(new B(c()-.5,(c()-.5)*.6,c()-.5).multiplyScalar(x*.5));h.push({center:n,size:a*x/r*(.8+c()*.4),normal:e,yaw:c()*6.283,lobeC:p,lobeR:m,lobeId:t,crownC:o,crownR:s,rand:c,flexFn:l,hScale:u,part:d,clumpC:b,clumpR:x})}}return{cards:h,tips:g}}function mf(e,t,n){t.sort((e,t)=>t.center.distanceToSquared(n)-e.center.distanceToSquared(n));for(let n of t)df(e,n)}function hf(e=21,t=new Id){let n=et(e),r=rf,i=new B(0,7.8,0),a=new B(5.2,3.7,5.2),o=e=>Math.min(1,Math.hypot(e.x,e.z)/5)*Ud(3.2,6.5,e.y),s=new B(...of);lf(t,new B(0,-.5,0),s,.34,.24,10,7,[0,0,0,0],r,o,(e,t,n)=>{let r=n.y;return(.34-.1*e)*(1+.9*(Math.max(0,Math.cos(4*t+.4))**4*Math.exp(-Math.max(r,0)/.8))+.25*Math.exp(-Math.max(r+.3,0)/.5))});let c=[];af.forEach((e,a)=>{let l=new B(e[0],e[1],e[2]),u=l.clone().addScaledVector(l.clone().sub(i).setY(0).normalize(),-e[3]*.2).setY(e[1]-e[3]*.25),d=(e,t,r)=>{let i=e.clone().lerp(t,.5),a=t.clone().sub(e),o=new B(a.x,0,a.z);return i.addScaledVector(o,-.28*r).add(new B(0,a.length()*.16*r,0)).add(new B((n()-.5)*.5,(n()-.5)*.3,(n()-.5)*.5).multiplyScalar(a.length()*.25))};if(a<5){let e=s.clone().add(new B((n()-.5)*.2,-.2-n()*.3,(n()-.5)*.2)),i=d(e,u,1);uf(t,e,i,u,.18,.05,6,5,[0,0,0,0],r,o),c.push(e.clone().multiplyScalar(.25).addScaledVector(i,.5).addScaledVector(u,.25))}else{let e=c[0];for(let t of c)t.distanceTo(l)<e.distanceTo(l)&&(e=t);uf(t,e,d(e,u,.6),u,.085,.03,4,3,[0,0,0,0],r,o)}});let l=[];return af.forEach((e,s)=>{let{cards:c,tips:u}=pf(e,s,{clumps:Math.round(3.9*e[3]),clumpR:.82,cardsPer:3,size:1.45,crownC:i,crownR:a,rand:n,flexFn:o,hScale:r,part:1,flatten:.72});l.push(...c);let d=new B(e[0],e[1]-e[3]*.3,e[2]);if(s<2)for(let e of u){let i=d.clone().lerp(e.c,.4+n()*.25).add(new B(n()-.5,(n()-.5)*.4,n()-.5).multiplyScalar(.5));lf(t,i,i.clone().lerp(e.c,.7),.035,.014,3,1,[0,0,0,0],r,o)}}),mf(t,l,i),{geometry:t.build(14,new B(0,6.5,0)),triangles:t.triangles}}function gf(e=31,t=new Id){let n=et(e),r=new B(0,.7,0),i=new B(1.1,.75,1.1),a=e=>Math.min(1,e.y/1.3);for(let e=0;e<3;e++){let n=cf[e+1];lf(t,new B(0,-.1,0),new B(n[0]*.6,n[1]*.7,n[2]*.6),.035,.015,3,1,[5,0,0,0],sf,a)}let o=[];return cf.forEach((e,t)=>o.push(...ff(e,t,{count:Math.round(15*e[3]),size:.85,crownC:r,crownR:i,rand:n,flexFn:a,hScale:sf,part:4,flatten:.8}))),mf(t,o,r),{geometry:t.build(2.2,new B(0,.7,0)),triangles:t.triangles}}var _f=(()=>{let e=et(4711),t=new Float32Array(40);for(let n=0;n<5;n++){let r=n>=3,i=r?cf.length:af.length,a=0;for(let o=0;o<8;o++){if(o>=i)continue;let s=o>=2&&e()<.3&&a<(r?1:3);s&&a++,t[n*8+o]=s?0:.74+.44*e()}}return t})();function vf(e,t,n){let r=e.attributes.position,i=e.attributes.aLobe,a=r.data.array,o=r.data.stride,s=new Float32Array(a);for(let e=0;e<r.count;e++){let c=e*o,l=a[c+i.offset+3];if(l<0)continue;let u=1-t[n+l];s[c+r.offset]+=a[c+i.offset]*u,s[c+r.offset+1]+=a[c+i.offset+1]*u,s[c+r.offset+2]+=a[c+i.offset+2]*u}let c=new I(s,o),l=new w;for(let t of Object.keys(e.attributes)){let n=e.attributes[t];l.setAttribute(t,new ae(c,n.itemSize,n.offset))}return l.setIndex(e.index),l.boundingSphere=e.boundingSphere.clone(),l}function yf(){let e=new Id;hf(21,e);let t=e.triangles;return gf(31,e),{geometry:e.build(14,new B(0,6.5,0)),triangles:e.triangles,treeTriangles:t,shrubTriangles:e.triangles-t}}var bf={YOUNG:1,BANANA:2,FERN:3,BANANA_B:4};function xf(){let e=new Id,t={},n=0;return e.kind=bf.YOUNG,ef(5,e),t.young=e.triangles-n,n=e.triangles,e.kind=bf.FERN,tf(3,e),t.fern=e.triangles-n,{geometry:e.build(4,new B(0,1.5,0)),triangles:e.triangles,perKind:t}}function Sf(){let e=new Id,t={},n=0;return e.kind=bf.BANANA,nf(9,e),t.banana=e.triangles-n,n=e.triangles,e.kind=bf.BANANA_B,nf(23,e),t.bananaB=e.triangles-n,{geometry:e.build(4,new B(0,1.5,0)),triangles:e.triangles,perKind:t}}function Cf(e,t,{radius:n,radial:r=4,part:i,age:a=0,seed:o=0,phase:s=0,s0:c=0,s1:l=.5,W:u=.1}){let d=e.count,f=t.length,p=new B,m=new B,h=new B;for(let d=0;d<f;d++){p.subVectors(t[Math.min(f-1,d+1)],t[Math.max(0,d-1)]).normalize(),m.crossVectors(p,Rd),m.lengthSq()<1e-4&&m.set(1,0,0),m.normalize(),h.crossVectors(m,p).normalize();let g=d/(f-1),_=n(g);for(let n=0;n<=r;n++){let f=n/r*Math.PI*2;Bd.copy(m).multiplyScalar(Math.cos(f)).addScaledVector(h,Math.sin(f)),zd.copy(t[d]).addScaledVector(Bd,_),e.vertex(zd,Bd,-1+.5*g,n/r,[1,c+(l-c)*g,0,s],[i,a,u,o])}}for(let t=0;t<f-1;t++)for(let n=0;n<r;n++){let i=d+t*(r+1)+n,a=i+r+1;e.quad(i,i+1,a+1,a)}}function wf(e,t,n,r,i,a=6){let o=[e.clone()],s=e.clone();for(let e=0;e<a;e++){let c=(e+.5)/a,l=r+(i-r)*c*c;zd.copy(t).multiplyScalar(Math.cos(l)).addScaledVector(Rd,Math.sin(l)),s.addScaledVector(zd,n/a),o.push(s.clone())}return o}function Tf(e,t){let{attach:n,dirH:r,pitch:i,bend:a,L:o,W:s,yBack:c=0,env:l,cup:u=0,roll:d=0,wave:f=0,segsY:p=8,segsX:m=2,part:h,age:g=0,seed:_=0,phase:v=0,s0:y=.5,flutter:b=.6}=t,x=new B(-r.z,0,r.x).normalize(),S=new ze,C=new B,w=new B,T=new B,E=[],D=[],O=n.clone().addScaledVector(zd.copy(r).multiplyScalar(Math.cos(i)).addScaledVector(Rd,Math.sin(i)),-c*o).clone();for(let e=0;e<=p;e++){let t=e/p,n=Math.max(0,(t-c)/(1-c)),s=i-a*n**1.4;C.copy(r).multiplyScalar(Math.cos(s)).addScaledVector(Rd,Math.sin(s)).normalize(),S.setFromAxisAngle(C,d*(.4+.6*n)),T.copy(x).applyQuaternion(S),w.crossVectors(T,C).normalize(),D.push({p:O.clone(),T:C.clone(),S:T.clone(),N:w.clone(),y:t}),e<p&&O.addScaledVector(C,o/p)}for(let e=0;e<=p;e++){let t=D[e],n=Math.max(l(t.y),.02),r=[];for(let e=-m;e<=m;e++){let i=e/m,a=Math.abs(i),o=f*Math.sin(t.y*23+_*40+(i>0?1.7:0))*a,c=t.p.clone().addScaledVector(t.S,i*n*s).addScaledVector(t.N,(u*a*a+o)*n*s);r.push({q:c,x:i*n,y:t.y,n:t.N})}E.push(r)}let k=2*m,A=[];for(let t=0;t<=p;t++){let n=[];for(let r=0;r<=k;r++){let i=E[t][r],a=Math.max(0,t-1),o=Math.min(p,t+1),c=Math.max(0,r-1),l=Math.min(k,r+1);Bd.subVectors(E[o][r].q,E[a][r].q),Vd.subVectors(E[t][l].q,E[t][c].q),Hd.crossVectors(Vd,Bd),Hd.lengthSq()<1e-12&&Hd.copy(i.n),Hd.normalize(),Hd.dot(i.n)<0&&Hd.negate();let u=b*Math.abs(i.x)*Ud(0,.6,i.y);n.push(e.vertex(i.q,Hd,i.y,i.x,[1,y+(1-y)*i.y,u,v],[h,g,s,_]))}A.push(n)}for(let t=0;t<p;t++)for(let n=0;n<k;n++)e.quad(A[t][n],A[t][n+1],A[t+1][n+1],A[t+1][n])}var Ef=e=>t=>t<e?.75+t/e*.3:Math.sin(Math.PI*Math.min(1,.5+.5*(t-e)/(1-e)))**.75*1.02+.02,Df=e=>Math.max(0,Math.sin(Math.PI*Math.min(1,e*1.02)))**.55*1.02+.02;function Of(e=41,t=new Id){let n=et(e),r=new B;for(let e=0;e<8;e++){let i=e*2.39996+n()*.5;r.set(Math.cos(i),0,Math.sin(i));let a=e===1||e===5?.1:e===6?.95:.4+n()*.4,o=a>.3,s=(o?.65+n()*.45:.35+n()*.2)*(a>.9?.8:1),c=wf(new B(r.x*.06,.02,r.z*.06),r,s,1.35-n()*.2,(a>.9?0:.55)+n()*.25,6),l=o?.55+n()*.35:.28+n()*.1,u=l*.47,d=n();Cf(t,c,{radius:e=>.016-.005*e,part:Ld.MONSTERA,age:a,seed:n(),phase:d,s0:0,s1:.45}),Tf(t,{attach:c[c.length-1],dirH:r,pitch:a>.9?-.9:-.15-n()*.35,bend:.35+n()*.35,L:l,W:u,yBack:.16,env:Ef(.16),cup:.12,roll:(n()-.5)*.5,wave:.03,segsY:10,segsX:4,part:Ld.MONSTERA,age:a,seed:n(),phase:d,s0:.45,flutter:.35})}return{geometry:t.build(2.2,new B(0,.6,0)),triangles:t.triangles}}function kf(e=43,t=new Id){let n=et(e),r=new B;for(let e=0;e<8;e++){let i=e*2.39996+n()*.4;r.set(Math.cos(i),0,Math.sin(i));let a=e===6?.95:e===7?.1:.2+n()*.5,o=(.8+n()*.6)*(a>.9?.75:1),s=wf(new B(r.x*.05,.02,r.z*.05),r,o,1.45,(a>.9?.5:1.05)+n()*.25,6),c=(.75+n()*.5)*(a<.15?.6:1),l=c*.42,u=n();Cf(t,s,{radius:e=>.03-.014*e,radial:5,part:Ld.ELEPHANT,age:a,seed:n(),phase:u,s0:0,s1:.5}),Tf(t,{attach:s[s.length-1],dirH:r,pitch:-.45-n()*.45-(a>.9?.5:0),bend:.3+n()*.25,L:c,W:l,yBack:.3,env:Ef(.3),cup:-.1,roll:(n()-.5)*.4,wave:.05,segsY:9,segsX:3,part:Ld.ELEPHANT,age:a,seed:n(),phase:u,s0:.5,flutter:.3})}return{geometry:t.build(2.4,new B(0,.8,0)),triangles:t.triangles}}function Af(e=47,t=new Id){let n=et(e),r=new B;for(let e=0;e<5;e++){let i=e*2.39996+n()*.6,a=.05+n()*.22,o=new B(Math.cos(i)*a,0,Math.sin(i)*a),s=1.1+n()*1,c=new B(Math.cos(i),0,Math.sin(i)).multiplyScalar(.08+n()*.1),l=o.clone().add(new B(0,s,0)).addScaledVector(c,s),u=n(),d=n(),f=[];for(let e=0;e<=4;e++)f.push(o.clone().lerp(l,e/4));Cf(t,f,{radius:e=>.028-.012*e,radial:5,part:Ld.HELICONIA,age:.3,seed:d,phase:u,s0:0,s1:.55});let p=n()*Math.PI,m=3+Math.floor(n()*2);for(let e=0;e<m;e++){let i=p+((e%2?1:-1)>0?0:Math.PI)+(n()-.5)*.3;r.set(Math.cos(i),0,Math.sin(i));let a=o.clone().lerp(l,.45+e/m*.5),s=e===0&&n()<.5?.95:.2+n()*.4,c=wf(a,r,.15+n()*.15,1.2,1,3);Cf(t,c,{radius:()=>.01,radial:3,part:Ld.HELICONIA,age:s,seed:d,phase:u,s0:.5,s1:.6});let f=.8+n()*.5;Tf(t,{attach:c[c.length-1],dirH:r,pitch:s>.9?-.4:.85+n()*.3,bend:s>.9?1.4:.9+n()*.5,L:f,W:f*.15,yBack:0,env:Df,cup:.25,roll:(n()-.5)*.6,wave:.02,segsY:7,segsX:1,part:Ld.HELICONIA,age:s,seed:n(),phase:u,s0:.6,flutter:.6})}if(n()<.6){let e=6+Math.floor(n()*3),i=l.clone(),a=.45+n()*.15,o=p+Math.PI*.5;for(let s=0;s<e;s++){let c=s/(e-1),l=i.clone().add(new B(0,a*c*.9+.04,0)),d=o+(s%2?0:Math.PI);r.set(Math.cos(d),0,Math.sin(d));let f=.22*(1-.45*c);Tf(t,{attach:l,dirH:r,pitch:.5,bend:-.35,L:f,W:f*.3,yBack:0,env:e=>Math.sin(Math.PI*Math.min(1,.15+e*.9))*1.02+.05,cup:1.2,segsY:3,segsX:1,part:Ld.BRACT,age:c,seed:n(),phase:u,s0:.62,flutter:.05})}Cf(t,[i.clone(),i.clone().add(new B(0,a,0))],{radius:()=>.009,radial:3,part:Ld.BRACT,age:0,seed:d,phase:u,s0:.6,s1:.65})}}return{geometry:t.build(2.8,new B(0,1.2,0)),triangles:t.triangles}}function jf(e=53,t=new Id){let n=et(e),r=new B;for(let e=0;e<11;e++){let i=.3+((e%2?1:-1)>0?0:Math.PI)+(n()-.5)*.9;r.set(Math.cos(i),0,Math.sin(i));let a=e===9?.95:.2+n()*.5,o=.55+n()*.45,s=wf(new B((n()-.5)*.12,.02,(n()-.5)*.12),r,o,1.45,(a>.9?.6:1.15)+n()*.2,4),c=.45+n()*.2,l=n();Cf(t,s,{radius:e=>.012-.004*e,radial:3,part:Ld.STRELITZIA,age:a,seed:n(),phase:l,s0:0,s1:.5}),Tf(t,{attach:s[s.length-1],dirH:r,pitch:a>.9?.2:1+n()*.3,bend:.25+n()*.2,L:c,W:c*.2,yBack:0,env:Df,cup:.2,roll:(n()-.5)*.5,wave:.02,segsY:5,segsX:1,part:Ld.STRELITZIA,age:a,seed:n(),phase:l,s0:.5,flutter:.2})}let i=2+Math.floor(n()*2);for(let e=0;e<i;e++){let e=n()*Math.PI*2;r.set(Math.cos(e),0,Math.sin(e));let i=new B((n()-.5)*.15,.02,(n()-.5)*.15),a=i.clone().add(new B(r.x*.08,.85+n()*.3,r.z*.08)),o=n();Cf(t,[i,i.clone().lerp(a,.5),a],{radius:()=>.01,radial:3,part:Ld.STRELITZIA,age:.3,seed:n(),phase:o,s0:0,s1:.55}),Tf(t,{attach:a,dirH:r,pitch:.12,bend:.15,L:.19,W:.022,yBack:.1,env:e=>Math.sin(Math.PI*Math.min(1,.1+e*.95))*1.05+.08,cup:1.5,segsY:4,segsX:1,part:Ld.BIRD,age:0,seed:n(),phase:o,s0:.55,flutter:.02});let s=a.clone().addScaledVector(r,.05).add(new B(0,.02,0));for(let r=0;r<3;r++){let i=e+(r-1)*.35;Tf(t,{attach:s,dirH:new B(Math.cos(i),0,Math.sin(i)),pitch:1+(n()-.5)*.3,bend:-.3,L:.11+n()*.03,W:.012,yBack:0,env:e=>Math.sin(Math.PI*Math.min(1,.2+e*.8))+.1,cup:.3,segsY:2,segsX:1,part:Ld.BIRD,age:.5,seed:n(),phase:o,s0:.6,flutter:.05})}Tf(t,{attach:s,dirH:r,pitch:.55,bend:.1,L:.09,W:.008,yBack:0,env:()=>.9,cup:.4,segsY:2,segsX:1,part:Ld.BIRD,age:1,seed:n(),phase:o,s0:.6,flutter:.05})}return{geometry:t.build(1.8,new B(0,.7,0)),triangles:t.triangles}}var Mf={MONSTERA:11,ELEPHANT:12,HELICONIA:13,STRELITZIA:14};function Nf(){let e=new Id;return e.kind=Mf.MONSTERA,Of(41,e),{geometry:e.build(2.2,new B(0,.6,0)),triangles:e.triangles}}function Pf(){let e=new Id,t={},n=0;return e.kind=Mf.ELEPHANT,kf(43,e),t.elephant=e.triangles-n,n=e.triangles,e.kind=Mf.HELICONIA,Af(47,e),t.heliconia=e.triangles-n,n=e.triangles,e.kind=Mf.STRELITZIA,jf(53,e),t.strelitzia=e.triangles-n,{geometry:e.build(3,new B(0,1,0)),triangles:e.triangles,perKind:t}}var Ff=Math.ceil(_f.length/4),If=new l(`VegParams`,{camPos:[`vec3f`,new B(0,10,0)],pad0:[`f32`,0],gustOffset:[`vec2f`,new ge],canopyNear:[`vec2f`,new ge(75,45)],lobeTable:[`vec4f[${Ff}]`,Array.from({length:Ff},(e,t)=>[0,1,2,3].map(e=>_f[t*4+e]??0))]},{label:`vegParams`}),Lf=If.fields.camPos,Rf=If.fields.gustOffset,zf=.12,Bf=[42,58],Q=e=>{let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:t+`.0`},Vf=new We({name:`veg`,deps:[s,Ne],uniforms:If,bindings:{vegDetail:{texture:()=>zt()}},code:`
const VEG_UP = vec3f( 0.0, 1.0, 0.0 );
const VEG_LOD_BAND: f32 = ${Q(zf)};

// Dave Hoskins' sine-free hash, [0, 1)
fn vegHash12( p: vec2f ) -> f32 {
	var p3 = fract( vec3f( p.x, p.y, p.x ) * 0.1031 );
	p3 += dot( p3, p3.yzx + 33.33 );
	return fract( ( p3.x + p3.y ) * p3.z );
}

fn vegNoise( p: vec2f ) -> f32 {
	let i = floor( p );
	let fr = fract( p );
	let u = fr * fr * ( fr * -2.0 + 3.0 );
	let a = vegHash12( i );
	let b = vegHash12( i + vec2f( 1.0, 0.0 ) );
	let c = vegHash12( i + vec2f( 0.0, 1.0 ) );
	let d = vegHash12( i + vec2f( 1.0, 1.0 ) );
	return mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y );
}

// Wind ---------------------------------------------------------------------------------

// 0 (calm) .. 2.5 (storm). Tiny floor so nothing is ever perfectly frozen.
fn vegWindStrength() -> f32 { return max( frame.windSpeed * 0.1, 0.03 ); }
fn vegWindDir3() -> vec3f { return vec3f( frame.windDir.x, 0.0, frame.windDir.y ); }
fn vegWindPerp3() -> vec3f { return vec3f( -frame.windDir.y, 0.0, frame.windDir.x ); }

// Travelling gust field in [0, 1]: noise of (worldXZ - windDir * t * speed), where the
// time-integrated offset comes from vegParams.gustOffset. Two fetches of the detail texture's fbm
// channel (~35 m and ~15 m gust cells); the terrain uses the same function for its wind sheen.
fn vegGustAt( xz: vec2f ) -> f32 {
	let p = xz - vegParams.gustOffset;
	let n = textureSampleLevel( vegDetail, smpLinearRepeat, p / 140.0, 0.0 ).w * 0.62
		+ textureSampleLevel( vegDetail, smpLinearRepeat, p / 61.0 + 0.37, 0.0 ).w * 0.38;
	return smoothstep( 0.46, 0.6, n );
}

// Rotation taking +Y to the unit vector T, applied to v.
fn vegRotUpTo( v: vec3f, T: vec3f ) -> vec3f {
	let k = vec3f( T.z, 0.0, -T.x );
	let c1 = cross( k, v );
	return v + c1 + cross( k, c1 ) / ( T.y + 1.0 );
}

// normal through the instance matrix as three's instance node does it (not normalised: its
// length scales the leaf flutter the same way)
fn vegInstanceNormal( m: mat4x4f, n: vec3f ) -> vec3f {
	let a = m[ 0 ].xyz; let b = m[ 1 ].xyz; let c = m[ 2 ].xyz;
	let t = n / vec3f( dot( a, a ), dot( b, b ), dot( c, c ) );
	return mat3x3f( a, b, c ) * t;
}

// Crown variants: the per-instance variant picks a row of the lobe table (per-lobe size, 0 =
// dropped). Shared by the near canopy geometry and the impostor bake, so near and far crowns match.
fn vegVariantOf( seed: f32, isShrub: bool ) -> f32 {
	return floor( fract( seed * 7.77 ) * select( ${Q(3)}, ${Q(2)}, isShrub ) );
}
fn vegLobeScale( seed: f32, li: f32, isShrub: bool ) -> f32 {
	let row = vegVariantOf( seed, isShrub ) + select( 0.0, ${Q(3)}, isShrub );
	let i = i32( row * 8.0 + max( li, 0.0 ) );
	return vegParams.lobeTable[ i / 4 ][ i % 4 ];
}

// LOD window factor for an instance at base (0 = hidden, 1 = full size); lodRange = (visible from,
// fade-out start, fade-out end)
fn vegLodScale( base: vec3f, lodRange: vec3f ) -> f32 {
	let d = length( vegParams.camPos - base );
	let inside = d >= lodRange.x * ( 1.0 - VEG_LOD_BAND / 2.0 );
	let hardEnd = lodRange.z - lodRange.y < 0.05;
	let endK = select( 1.0 - smoothstep( lodRange.y, lodRange.z, d ), select( 0.0, 1.0, d < lodRange.y * ( 1.0 + VEG_LOD_BAND / 2.0 ) ), hardEnd );
	return select( 0.0, endK, inside );
}

// Fragment-stage keep test of the LOD cross-fade for an instance at base (true: keep the pixel)
fn vegLodDither( base: vec3f, lodRange: vec3f, pixel: vec2f ) -> bool {
	let d = length( vegParams.camPos - base );
	let t = bayer4( pixel );
	let x = lodRange.x; let y = lodRange.y;
	let fadeIn = select( 1.0, smoothstep( x * ( 1.0 - VEG_LOD_BAND / 2.0 ), x * ( 1.0 + VEG_LOD_BAND / 2.0 ), d ), x > 0.0 );
	let fadeOut = select( 0.0, smoothstep( y * ( 1.0 - VEG_LOD_BAND / 2.0 ), y * ( 1.0 + VEG_LOD_BAND / 2.0 ), d ), lodRange.z - y < 0.05 );
	return t < fadeIn && t >= fadeOut;
}

// Leaf translucency: sunlight transmitted through the leaf when it is lit from behind (relative
// to the viewer). The lighting model multiplies it by the shadowed light colour, so leaves in
// shadow (behind a hill at sunset, inside the canopy) don't glow.
fn vegTranslucency( albedo: vec3f, N: vec3f, strength: f32, P: vec3f ) -> vec3f {
	let V = normalize( frame.cameraPos - P );
	let L = frame.sunDir;
	let back = sat( dot( -N, L ) );
	let forward = pow( sat( dot( -V, L ) ), 3.0 ) * 0.7 + 0.3;
	let tint = albedo * vec3f( 1.25, 1.45, 0.55 ) + vec3f( 0.012, 0.018, 0.0 );
	return tint * ( back * forward * strength ) * ( 1.0 - frame.night );
}

struct VegPlant {
	pos: vec3f,
	normal: vec3f,
	trunkY: f32,  // height along the stem (m)
	trunkT: vec3f, // stem axis (world)
};

// Plant deformation shared by palms / young palms / bananas / ferns.
//
// Geometry conventions (local space, applied after the instance matrix = T * Ry * S):
//   aMat.x == 0  -> stem vertex: aVeg.x = height fraction u, x/z = radial offset.
//   aMat.x >= 1  -> crown vertex: position is relative to the crown centre.
//   aVeg = (u, s along frond, flutter weight, phase)
// Per instance:
//   iPos = (base.xyz, scale), iDat = (lean azimuth, lean (fraction of H), stem height H (m), seed)
// P / N0: the vertex through the instance matrix (three's positionLocal / normalLocal after the
// instance node).
fn vegPlantDeform( P: vec3f, N0: vec3f, iPos: vec4f, iDat: vec4f, veg: vec4f, aMat: vec4f, aLobe: vec4f, lodRange: vec3f ) -> VegPlant {
	let part = aMat.x;
	let base = iPos.xyz;
	let sc = iPos.w;
	let leanDir = vec3f( cos( iDat.x ), 0.0, sin( iDat.x ) );
	let lean = iDat.y;
	let H = iDat.z;
	// merged geometries (understory): the instance's plant kind is the integer part of the seed;
	// vertices of the other plants collapse onto the base
	let seed = fract( iDat.w );
	let kindI = floor( iDat.w );
	let kindV = -aLobe.w - 1.0;
	let keepKind = kindV < 0.5 || abs( kindV - kindI ) < 0.5;

	let u = veg.x;
	let s = veg.y;
	let flut = veg.z;
	let ph = veg.w;

	let t = frame.time;
	let w = vegWindStrength();
	let g = vegGustAt( base.xz );
	let ph0 = seed * 6.2832;
	let windDir3 = vegWindDir3();
	let windPerp3 = vegWindPerp3();

	// stem sway: horizontal offset of the top as a fraction of H
	let sway = w * w * 0.014 * ( g * 0.9 + 0.3 ) + sin( t * 0.83 + ph0 ) * w * 0.0065 * ( g + 0.45 );
	let swayP = sin( t * 0.61 + ph0 * 1.7 ) * w * 0.0028;
	let windOff = windDir3 * sway + windPerp3 * swayP;

	// stem curve: mix of a straight tilt and a "banana" curve (vertical at the top)
	let c = fract( seed * 7.31 );
	let fc = mix( u, u * ( ( 1.0 - u ) + 1.0 ), c );
	let df = mix( 1.0, ( 1.0 - u ) * 2.0, c );
	let off = leanDir * ( lean * fc ) + windOff * ( u * u );
	let T = normalize( VEG_UP + leanDir * ( lean * df ) + windOff * ( u * 2.0 ) );

	let radial = vec3f( P.x - base.x, 0.0, P.z - base.z );
	let axisPt = base + vec3f( 0.0, u * H, 0.0 ) + off * H;
	let stemPos = axisPt + vegRotUpTo( radial, T );
	let stemN = vegRotUpTo( N0, T );

	// crown: follows the stem top, tilted half as much as the stem tip
	let Ttop = normalize( VEG_UP + leanDir * ( lean * ( 1.0 - c ) ) + windOff * 2.0 );
	let Ttilt = normalize( VEG_UP + Ttop );
	let C = base + vec3f( 0.0, H, 0.0 ) + ( leanDir * lean + windOff ) * H;
	let o1 = vegRotUpTo( P - base, Ttilt );
	let N1 = vegRotUpTo( N0, Ttilt );

	// frond / leaf motion: gust bending + slow bounce + leaflet flutter, applied as a
	// length preserving rotation about the crown centre so fronds stream downwind in storms.
	let s2 = s * s;
	let bend = s2 * sc * 4.5 * ( w * w * 0.16 * ( g * 0.8 + 0.35 )
		+ sin( t * ( ph * 0.5 + 1.3 ) + ph * 23.0 + ph0 ) * w * 0.075 * ( g + 0.3 ) );
	let bounce = sin( t * ( ph + 2.1 ) + ph * 41.0 ) * s2 * w * sc * 0.1;
	let flutter = flut * sc * ( sin( t * ( ph * 5.0 + 11.0 ) + ph * 60.0 + s * 9.0 ) * ( w * 0.045 + 0.008 )
		+ sin( t * 23.0 + ph * 13.0 + s * 17.0 ) * ( max( w - 1.0, 0.0 ) * 0.05 ) );
	let disp = windDir3 * bend + VEG_UP * ( bounce - bend * 0.3 ) + N1 * flutter;
	let L = length( o1 );
	let o2 = normalize( o1 + disp + vec3f( 0.0, 1e-5, 0.0 ) ) * L;
	let crownPos = C + o2;

	// the dead (hanging) frond is only kept on some palms
	let hideDead = part > 0.5 && part < 1.5 && aMat.y > 0.95 && fract( seed * 13.7 ) > 0.4;
	let crownPos2 = select( crownPos, C, hideDead );

	let isStem = part < 0.5;
	let pos = select( crownPos2, stemPos, isStem );

	var out: VegPlant;
	out.normal = select( N1, stemN, isStem );
	out.trunkY = u * H;
	out.trunkT = T;

	// LOD window / distance fade: shrink around the base (ferns fade out earlier)
	let dCam = length( vegParams.camPos - base );
	let fernFade = select( 1.0, 1.0 - smoothstep( ${Q(Bf[0])}, ${Q(Bf[1])}, dCam ), kindI > 2.5 && kindI < 3.5 );
	let k = vegLodScale( base, lodRange ) * fernFade * select( 0.0, 1.0, keepKind );
	out.pos = base + ( pos - base ) * k;
	return out;
}
`}),Hf=e=>e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4,$=e=>{let t=Hf((e>>16&255)/255),n=Hf((e>>8&255)/255),r=Hf((e&255)/255);return`vec3f( ${t.toFixed(6)}, ${n.toFixed(6)}, ${r.toFixed(6)} )`},Uf=[11,17],Wf=[36,45],Gf=[62,87],Kf=48,qf=160,Jf=420,Yf=384,Xf=7,Zf=[0,0,1,1,2,2,2],Qf=[2,2,3],$f=12,ep=28,tp={GRASS:0,OAT_STALK:1,OAT_HEAD:2,CREEPER:3,FLOWER:4};function np(e,t,n,r=10){let i=[];for(let a=0;a<t;a++){let t=null,o=-1;for(let s=0;s<(a===0?1:r);s++){let r=e()*n,a=e()*n,s=1/0;for(let e of i){let t=Math.abs(e[0]-r),i=Math.abs(e[1]-a);t=Math.min(t,n-t),i=Math.min(i,n-i),s=Math.min(s,t*t+i*i)}s>o&&(o=s,t=[r,a])}i.push(t)}return i}var rp=class{constructor(){this.pos=[],this.nor=[],this.side=[],this.slot=[],this.bladeData=[],this.idx=[]}get count(){return this.pos.length/3}v(e,t,n,r,i){return this.pos.push(e[0],e[1],e[2]),this.nor.push(t[0],t[1],t[2]),this.side.push(n[0],n[1],n[2],n[3]??0),this.slot.push(r[0],r[1],r[2],r[3]),this.bladeData.push(i[0],i[1],i[2],i[3]),this.count-1}blade(e,t,n,r,i,a,o,s,c,l,u=[0,0],d=0){let f=-a,p=i,m=[];for(let h=0;h<n.length;h++){let g=n[h],_=(Math.sin(o)*g+c*g*g)*s,v=(Math.cos(o)*g-c*.35*g*g)*s,y=[u[0]+i*_,v,u[1]+a*_],b=Math.sin(o)+2*c*g,x=Math.cos(o)-.7*c*g,S=Math.hypot(b,x),C=i*b/S,w=x/S,T=a*b/S,E=-p*w,D=p*C-f*T,O=f*w,k=Math.hypot(E,D,O)||1,A=[E/k,D/k,O/k],j=r*(1-g**1.6)*(.75+.25*(1-g)),ee=[g,t,l,d];h===n.length-1?m.push([this.v(y,A,[0,0,0,0],e,ee)]):m.push([this.v(y,A,[-f*j,0,-p*j,-1],e,ee),this.v(y,A,[f*j,0,p*j,1],e,ee)])}for(let e=0;e<m.length-1;e++){let t=m[e],n=m[e+1];n.length===1?this.idx.push(t[0],t[1],n[0]):this.idx.push(t[0],t[1],n[1],t[0],n[1],n[0])}}fan(e,t,n,r,i,a,o,s,c,l,u,d=.1){let f=this.v([n[0],u,n[1]],[0,1,0],[0,0,0,0],e,[d,t,l,1]),p=[];for(let f=0;f<s;f++){let m=f/s*Math.PI*2,h=r*c(m),g=Math.cos(m)*h,_=Math.sin(m)*h*.85,v=n[0]+g*i-_*a,y=n[1]+g*a+_*i,b=g/r,x=u+(b+.6)*r*o;p.push(this.v([v,x,y],[0,1,0],[0,0,0,0],e,[d+.05*Math.max(0,b),t,l,0]))}for(let e=0;e<s;e++)this.idx.push(f,p[(e+1)%s],p[e])}ribbon(e,t,n,r,i){let a=[];for(let o=0;o<n.length;o++){let s=n[o],c=n[Math.min(n.length-1,o+1)],l=n[Math.max(0,o-1)],u=c[0]-l[0],d=c[2]-l[2],f=Math.hypot(u,d)||1;u/=f,d/=f;let p=-d*r,m=u*r;a.push([this.v([s[0]-p,s[1],s[2]-m],[0,1,0],[0,0,0,0],e,[.05,t,i,0]),this.v([s[0]+p,s[1],s[2]+m],[0,1,0],[0,0,0,0],e,[.05,t,i,0])])}for(let e=0;e<a.length-1;e++){let t=a[e],n=a[e+1];this.idx.push(t[0],n[1],t[1],t[0],n[0],n[1])}}build(){let e=new N;return e.setAttribute(`position`,new a(this.pos,3)),e.setAttribute(`normal`,new a(this.nor,3)),e.setAttribute(`aSide`,new a(this.side,4)),e.setAttribute(`aSlot`,new a(this.slot,4)),e.setAttribute(`aBlade`,new a(this.bladeData,4)),e.setIndex(this.count>65535?new S(this.idx,1):new m(this.idx,1)),e.boundingSphere=new Re(new B,1e7),e.boundingBox=new Oe(new B(-1e7,-1e7,-1e7),new B(1e7,1e7,1e7)),e}get triangles(){return this.idx.length/3}};function ip(e){let t=et(e);return np(et(e+1),Yf,8).map(([e,n])=>{let r=t(),i=t()*Math.PI*2,a=[];for(let e=0;e<Xf;e++){let n=i+e*2.39996+(t()-.5)*.5,r=e===0?.1+.3*t():e===1?.35+.4*t():t();a.push({dx:Math.cos(n),dz:Math.sin(n),lean:.06+.55*r*(.6+.8*t()),h:(.7+.5*t())*(1.06-.22*r),curve:.12+.5*r*(.5+t()),rnd:t(),base:[Math.cos(n)*.09*t(),Math.sin(n)*.09*t()],tier:Zf[e]})}return{x:e,z:n,slotRand:r,blades:a}})}function ap(e,t,n=7){let r=new rp,i=[[0,.3,.62,1],[0,.55,1],[0,1]][e],a=2-e;for(let e of t){let t=[e.x,e.z,e.slotRand,0];for(let n of e.blades)n.tier>a||r.blade(t,tp.GRASS,i,.012,n.dx,n.dz,n.lean,n.h,n.curve,n.rnd,n.base,n.tier)}if(e===2)return r;let o=np(et(n+2),$f,8),s=e===0;if(o.forEach(([e,t],i)=>{let a=et(n*7919+i*131+17),o=[e,t,a(),1],c=s?3:1;for(let e=0;e<3;e++){let t=a()*Math.PI*2,n=Math.cos(t),i=Math.sin(t),l=.06+.14*a(),u=.8+.3*a(),d=a(),f=e===0?0:(a()-.5)*.22,p=e===0?0:(a()-.5)*.22,m=[a(),a(),a(),a(),a(),a(),a(),a()];if(e>=c)continue;let h=e===0?0:2;r.blade(o,tp.OAT_STALK,s?[0,.3,.6,.85,1]:[0,.6,1],s?.0075:.014,n,i,l,u,.2,d,[f,p],h);let g=s?8:3;for(let e=0;e<g;e++){let a=.7+.3*(e/Math.max(1,g-1)),c=(Math.sin(l)*a+.2*a*a)*u,_=(Math.cos(l)*a-.07*a*a)*u,v=t+(e%2?1:-1)*(.45+.6*m[e]),y=Math.cos(v),b=Math.sin(v),x=f+n*c+y*.02,S=p+i*c+b*.02,C=s?.085:.13,w=s?.022:.04,T=[0,1,0],E=[a,tp.OAT_HEAD,d,h],D=r.v([x,_+.01,S],T,[0,0,0,0],o,E),O=r.v([x+y*C*.45-b*w,_-C*.4,S+b*C*.45+y*w],T,[0,0,0,0],o,E),k=r.v([x+y*C*.45+b*w,_-C*.4,S+b*C*.45-y*w],T,[0,0,0,0],o,E),A=r.v([x+y*C*.8,_-C*.95,S+b*C*.8],T,[0,0,0,0],o,E);r.idx.push(D,O,A,D,A,k)}}if(s)for(let e=0;e<4;e++){let t=e/4*Math.PI*2+a();r.blade(o,tp.GRASS,[0,.45,.8,1],.01,Math.cos(t),Math.sin(t),.55+.4*a(),.45,.35,a(),[0,0],2)}}),!s)return r;let c=e=>{let t=Math.min(Math.abs(e),Math.abs(e-Math.PI*2));return 1-.38*Math.exp(-(t*t)/.12)-.15*Math.sin(e*.5)**8},l=e=>.82+.18*Math.cos(e*5);return np(et(n+3),ep,8).forEach(([e,t],i)=>{let a=et(n*3571+i*197+5),o=[e,t,a(),2],s=a()*Math.PI*2,u=[],d=-Math.cos(s)*1.1,f=-Math.sin(s)*1.1;for(let e=0;e<12;e++)u.push([d,.01,f]),s+=(a()-.5)*.5,d+=Math.cos(s)*.19,f+=Math.sin(s)*.19;r.ribbon(o,tp.CREEPER,u,.011,a());for(let e=1;e<u.length;e++){let t=e%2?1:-1,n=u[e-1],i=u[e],s=i[0]-n[0],l=i[2]-n[2],d=Math.hypot(s,l)||1;s/=d,l/=d;let f=Math.atan2(l,s)+t*(.7+.5*a()),p=Math.cos(f),m=Math.sin(f),h=(.07+.04*a())*(.6+.4*Math.sin(Math.PI*e/12));r.fan(o,tp.CREEPER,[i[0]+p*h*.9,i[2]+m*h*.9],h,p,m,.3+.3*a(),7,c,a(),.015)}let p=u[3+Math.floor(a()*4)];r.fan(o,tp.FLOWER,[p[0]+.03,p[2]+.03],.036,1,0,1.4,10,l,a(),.07,.2)}),r}var op=class{constructor({terrain:e,mask:t}){this.terrain=e;let n=e.res,i=t.data,a=t.res;this.heightTex=new r({label:`grassHeights`,width:n,height:n,format:`r32float`,data:e.heights}),Object.defineProperty(this.heightTex,"needsUpdate",{set:t=>{t&&this.heightTex.upload(e.heights)}}),this.maskTex=new r({label:`grassMask`,width:a,height:a,format:`rgba8unorm`,data:i,sampler:`linearClamp`});let o=Math.ceil(e.size/8);this.cellsPerSide=o,this.cellFlags=new Uint8Array(o*o),this.cellMinY=new Float32Array(o*o),this.cellMaxY=new Float32Array(o*o);let s=8/(e.size/a),c=8/e.texel;for(let t=0;t<o;t++)for(let r=0;r<o;r++){let l=0,u=1/0,d=-1/0,f=Math.max(0,Math.floor(r*s)-1),p=Math.min(a-1,Math.ceil((r+1)*s)+1),m=Math.max(0,Math.floor(t*s)-1),h=Math.min(a-1,Math.ceil((t+1)*s)+1);for(let e=m;e<=h&&!l;e++)for(let t=f;t<=p;t++){let n=(e*a+t)*4;if(i[n]>8||i[n+1]>8||i[n+2]>8||i[n+3]>8){l=1;break}}let g=t*o+r;if(this.cellFlags[g]=l,!l)continue;let _=Math.max(0,Math.floor(r*c)-1),v=Math.min(n-1,Math.ceil((r+1)*c)+1),y=Math.max(0,Math.floor(t*c)-1),b=Math.min(n-1,Math.ceil((t+1)*c)+1);for(let t=y;t<=b;t++)for(let r=_;r<=v;r++){let i=e.heights[t*n+r];i<u&&(u=i),i>d&&(d=i)}this.cellMinY[g]=u,this.cellMaxY[g]=d}this.material=this._createMaterial();let l=ip(7),u=[ap(0,l),ap(1,l),ap(2,l)];this.patchTris=u.map(e=>e.triangles),this.levels=[this._createMesh(u[0].build(),Kf,`veg-grass-near`),this._createMesh(u[1].build(),qf,`veg-grass-mid`),this._createMesh(u[2].build(),Jf,`veg-grass-far`)],this.meshes=this.levels.map(e=>e.mesh),this._frustum=new _e,this._mat=new Ie,this._box=new Oe,this._last=new Float64Array(8).fill(NaN)}get near(){return this.levels[0]}get far(){return this.levels[2]}get nearTris(){return this.patchTris[0]}get farTris(){return this.patchTris[2]}_createMesh(e,t,n){let r=new Float32Array(t*4),i=new re(r,4);i.setUsage(Pe),e.setAttribute(`iCell`,i),e.instanceCount=0;let a=new v(e,this.material);return a.name=n,a.frustumCulled=!1,a.castShadow=!1,a.receiveShadow=!0,a.matrixAutoUpdate=!1,{mesh:a,geometry:e,attr:i,arr:r,max:t,count:0}}_createMaterial(){return fp(this)}update(e){let t=e.matrixWorld.elements,n=this._last,r=e.projectionMatrix.elements;if(Math.abs(t[12]-n[0])<.05&&Math.abs(t[13]-n[1])<.05&&Math.abs(t[14]-n[2])<.05&&Math.abs(t[8]-n[3])<.001&&Math.abs(t[9]-n[4])<.001&&Math.abs(t[10]-n[5])<.001&&r[0]===n[6]&&r[5]===n[7])return!1;n[0]=t[12],n[1]=t[13],n[2]=t[14],n[3]=t[8],n[4]=t[9],n[5]=t[10],n[6]=r[0],n[7]=r[5],this._mat.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(this._mat,e.coordinateSystem,e.reversedDepth);let i=t[12];t[13];let a=t[14],o=this.terrain,s=this.cellsPerSide,c=Math.max(0,Math.floor((i-88-o.origin)/8)),l=Math.min(s-1,Math.floor((i+88-o.origin)/8)),u=Math.max(0,Math.floor((a-88-o.origin)/8)),d=Math.min(s-1,Math.floor((a+88-o.origin)/8)),[f,p,m]=this.levels,h=0,g=0,_=0;for(let e=u;e<=d;e++)for(let t=c;t<=l;t++){let n=e*s+t;if(!this.cellFlags[n])continue;let r=o.origin+t*8,c=o.origin+e*8,l=Math.max(r-i,0,i-r-8),u=Math.max(c-a,0,a-c-8),d=Math.hypot(l,u);d>88||(this._box.min.set(r,this.cellMinY[n]-.5,c),this._box.max.set(r+8,this.cellMaxY[n]+1.8,c+8),this._frustum.intersectsBox(this._box)&&(d<18&&h<f.max?(f.arr[h*4]=r,f.arr[h*4+1]=c,h++):d<46&&g<p.max?(p.arr[g*4]=r,p.arr[g*4+1]=c,g++):d>=46&&_<m.max&&(m.arr[_*4]=r,m.arr[_*4+1]=c,_++)))}for(let[e,t]of[[f,h],[p,g],[m,_]])e.count=t,e.geometry.instanceCount=t,e.attr.clearUpdateRanges(),e.attr.addUpdateRange(0,Math.max(1,t)*4),e.attr.needsUpdate=!0;return!0}get triangles(){return this.levels.reduce((e,t,n)=>e+t.count*this.patchTris[n],0)}dispose(){this.heightTex.destroy(),this.maskTex.destroy(),this.material.dispose();for(let e of this.meshes)e.geometry.dispose()}},sp=e=>e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4,cp=(e,t,n)=>`vec3f( ${sp(e).toFixed(6)}, ${sp(t).toFixed(6)}, ${sp(n).toFixed(6)} )`,lp={lush:cp(.13,.2,.05),green:cp(.25,.32,.1),olive:cp(.36,.37,.14),yellow:cp(.5,.46,.2),straw:cp(.62,.54,.33),soil:cp(.17,.13,.08)},up=(e,t)=>{let n=Math.cos(t),r=Math.sin(t);return`vec2f( ${e}.x * ${Q(n)} - ${e}.y * ${Q(r)}, ${e}.x * ${Q(r)} + ${e}.y * ${Q(n)} )`},dp=new We({name:`vegGrass`,deps:[Vf],code:`
const VEG_MEADOW_LUSH = ${lp.lush};
const VEG_MEADOW_GREEN = ${lp.green};
const VEG_MEADOW_OLIVE = ${lp.olive};
const VEG_MEADOW_YELLOW = ${lp.yellow};
const VEG_MEADOW_STRAW = ${lp.straw};
const VEG_MEADOW_SOIL = ${lp.soil};

struct VegMeadow { tone: vec3f, dry: f32, lush: f32 };

//   mA, mB: detail fbm channel at the 173 m / 47 m scales (~0.5 +- 0.1): the samples at
//   rot2( xz, 0.7 ) / 173 and rot2( xz, 2.1 ) / 47 that the terrain takes anyway; slope: 1 - N.y;
//   south: N.z (the sun side). Mostly fresh green grass with olive, sun-bleached yellow and a few
// straw-dry patches (more on exposed slopes), darker lush grass in the damp patches.
// (TerrainShading's optional finer 'detail' input is not used by the grass.)
fn vegMeadowTone( mA: f32, mB: f32, slope: f32, south: f32 ) -> VegMeadow {
	let m = mA * 0.55 + mB * 0.45 + slope * 0.25 + south * 0.04;
	let olive = smoothstep( 0.52, 0.6, m );
	let yellow = smoothstep( 0.6, 0.67, m );
	let straw = smoothstep( 0.66, 0.73, m + ( mB - 0.5 ) * 0.2 );
	let lush = smoothstep( 0.46, 0.37, mB * 0.7 + mA * 0.3 + slope * 0.2 );
	var c = mix( VEG_MEADOW_GREEN, VEG_MEADOW_OLIVE, olive );
	c = mix( c, VEG_MEADOW_YELLOW, yellow * 0.8 );
	c = mix( c, VEG_MEADOW_STRAW, straw * 0.55 );
	c = mix( c, VEG_MEADOW_LUSH, lush * 0.75 );
	return VegMeadow( c, olive * 0.4 + yellow * 0.6, lush );
}

// per-tier visibility at camera distance d (1 = full width, 0 = gone); tier 0 thins out per blade
fn vegGrassTierFade( tier: f32, d: f32, cut: f32 ) -> f32 {
	let f2 = 1.0 - smoothstep( ${Q(Uf[0])}, ${Q(Uf[1])}, d );
	let f1 = 1.0 - smoothstep( ${Q(Wf[0])}, ${Q(Wf[1])}, d );
	let f0 = 1.0 - smoothstep( cut - 5.0, cut, d );
	return select( select( f0, f1, tier > 0.5 ), f2, tier > 1.5 );
}
`});function fp(e){let t=e.terrain,n=t.res;return new Me({name:`veg-grass`,side:`double`,roughness:.8,metalness:0,modules:[Vf,dp],textures:{grassHeights:e.heightTex,grassMask:e.maskTex},attributes:{iCell:`vec4f`,aSlot:`vec4f`,aBlade:`vec4f`,aSide:`vec4f`},varyings:{vVegGrass:`vec4f`,vVegGrassTone:`vec4f`,vVegGrass2:`vec4f`,vVegGust:`f32`},vertex:`
	let cell = v.iCell.xy;
	let slot = v.aSlot;
	let blade = v.aBlade;
	let side4 = v.aSide;
	let side = side4.xyz;
	let P = v.position;
	let N = v.normal;

	let xz = cell + slot.xy;
	let hf = blade.x;
	let kind = blade.y;
	let bRnd = blade.z;

	let m = textureSampleLevel( grassMask, smpLinearClamp, ( xz - ${Q(t.origin)} ) / ${Q(t.size)}, 0.0 );
	let isGrass = kind < 0.5;
	let isOat = kind > 0.5 && kind < 2.5;
	let lush = m.g;
	let dune = m.r;
	// the backshore grass is dense in its clumps (the mask carries the clumping and the edge)
	let duneF = dune / ( dune + lush + 1e-3 );
	let grassP = mix( lush, min( dune * 1.1, 1.0 ), duneF );
	let density = select( select( m.a, m.b, isOat ), grassP, isGrass );
	let r = vegHash12( xz * 1.37 + 0.51 );
	let r2 = vegHash12( xz * 2.11 + 7.3 );
	let flowerOk = select( 1.0, select( 0.0, 1.0, r2 < 0.35 ), kind > 3.5 );
	let present = select( 0.0, 1.0, r < density ) * flowerOk;

	// meadow tone at the clump: the same function and inputs as the terrain's meadow shading
	let mA = textureSampleLevel( vegDetail, smpLinearRepeat, ${up(`xz`,.7)} / 173.0, 0.0 ).w;
	let mB = textureSampleLevel( vegDetail, smpLinearRepeat, ${up(`xz`,2.1)} / 47.0, 0.0 ).w;
	let mt = vegMeadowTone( mA, mB, 0.0, 0.0 );
	// size: tall meadow grass, knee to waist high: swathes of taller grass in the lush patches,
	// lower where it is dry; wiry dune tufts
	let patchN = vegNoise( xz * ${Q(1/6.5)} + 17.3 ) * 0.7 + vegNoise( xz * ${Q(1/2.3)} ) * 0.3;
	let lushH = mix( 0.7, 1.3, patchN ) * ( mt.lush * 0.25 + 1.0 ) * ( 1.0 - mt.dry * 0.25 );
	// dune tufts vary a lot in size (young shoots to big old clumps)
	let grassH = mix( lushH, 0.62, duneF ) * mix( r2 * 0.35 + 0.83, r2 * r2 * 0.9 + 0.5, duneF ) * ( density * 0.35 + 0.65 );
	let oatH = r2 * 0.55 + 1.0;
	let vineS = r2 * 0.4 + 0.8;
	let hScale = select( select( vineS, oatH, isOat ), grassH, isGrass );
	// meadow clumps fan out wider than the wiry dune tufts
	let spread = select( 1.0, mix( 1.35, 1.3, duneF ), isGrass );

	// distance LOD: tiers fade out (narrow to nothing), the remaining blades widen so the
	// coverage (blade density x width) stays constant; tier 0 thins out per blade near R_FAR
	let dist = length( xz - vegParams.camPos.xz );
	// tier: grass blades and oats carry their own (aBlade.w), otherwise the slot's
	let tier = max( select( 0.0, blade.w, kind < 2.5 ), slot.w );
	let cutK = bRnd * 7.13 + r2;
	let cut = mix( ${Q(Gf[0]+5)}, ${Q(Gf[1])}, cutK - floor( cutK ) );
	let own = vegGrassTierFade( tier, dist, cut );
	let f2 = 1.0 - smoothstep( ${Q(Uf[0])}, ${Q(Uf[1])}, dist );
	let f1 = 1.0 - smoothstep( ${Q(Wf[0])}, ${Q(Wf[1])}, dist );
	let comp = ${Q(Qf[0]+Qf[1]+Qf[2])} / ( f2 * ${Q(Qf[2])} + f1 * ${Q(Qf[1])} + ${Q(Qf[0])} );
	// oats and creeper simply shrink out
	let widthK = select( 1.0, comp * own, isGrass );
	let sizeK = select( own, 1.0, isGrass );
	let scale = hScale * present * sizeK;

	// per-slot random yaw
	let yaw = vegHash12( xz * 0.73 + 3.3 ) * 6.2832;
	let cy = cos( yaw ); let sy = sin( yaw );

	// terrain height (float texels loaded and bilinearly filtered manually)
	let hfp = ( xz - ${Q(t.origin)} ) / ${Q(t.texel)} - 0.5;
	let hfi = floor( hfp );
	let hfr = hfp - hfi;
	let ij = vec2i( clamp( hfi, vec2f( 0.0 ), vec2f( ${Q(n-2)} ) ) );
	let ha = textureLoad( grassHeights, ij, 0 ).x;
	let hb = textureLoad( grassHeights, ij + vec2i( 1, 0 ), 0 ).x;
	let hc = textureLoad( grassHeights, ij + vec2i( 0, 1 ), 0 ).x;
	let hd = textureLoad( grassHeights, ij + vec2i( 1, 1 ), 0 ).x;
	let ground = mix( mix( ha, hb, hfr.x ), mix( hc, hd, hfr.x ), hfr.y );
	let base = vec3f( xz.x, ground - 0.03, xz.y );
	let pl = vec3f( P.x * spread, P.y, P.z * spread );
	let o0 = vec3f( pl.x * cy - pl.z * sy, pl.y, pl.x * sy + pl.z * cy ) * scale;

	// wind: travelling gusts bend blades downwind (length preserving), plus flutter
	let w = vegWindStrength();
	let g = vegGustAt( xz );
	let tm = frame.time;
	let ph = r * 6.2832;
	let bendAmt = w * ( g * 0.55 + 0.22 ) + sin( tm * 1.9 + ph + xz.x * 0.2 ) * w * 0.1;
	let flut = sin( tm * 7.3 + ph * 3.0 + bRnd * 20.0 ) * ( w * 0.06 + 0.015 );
	let stiff = select( select( 0.08, 0.8, isOat ), 1.0, isGrass );
	let hf2 = hf * hf;
	let disp = ( vegWindDir3() * ( bendAmt * hf2 * stiff ) + vegWindPerp3() * ( flut * hf2 * stiff ) ) * ( length( o0 ) + 1e-4 );
	let oL = length( o0 );
	let ob = normalize( o0 + disp + vec3f( 0.0, 1e-5, 0.0 ) ) * oL;

	let wScale = select( 1.0, mix( 1.5, 1.55, duneF ), isGrass );
	let wide = wScale * widthK * min( scale * 2.0, max( scale, 0.5 ) );
	let sideR = vec3f( side.x * cy - side.z * sy, side.y, side.x * sy + side.z * cy );
	let pos = base + ob + sideR * wide;

	// lighting normal: blade normal bent towards up (soft, grass-like shading), rounded across
	// the blade (a folded leaf is lit differently on its two halves)
	let across = side4.w;
	let sideDir = normalize( sideR + vec3f( 1e-5, 0.0, 0.0 ) );
	let nR = vec3f( N.x * cy - N.z * sy, N.y, N.x * sy + N.z * cy );

	// a share of the blades is dead / straw coloured (more in the dry patches)
	let dk = bRnd * 13.7 + r * 3.1;
	let dryBlade = select( 0.0, 1.0, dk - floor( dk ) < mt.dry * 0.3 + 0.07 );
	o.vVegGrass = vec4f( hf, kind, duneF, bRnd );
	o.vVegGrassTone = vec4f( mt.tone, mt.dry );
	o.vVegGrass2 = vec4f( density, select( blade.w, 0.0, kind < 2.5 ), across, dryBlade );
	o.vVegGust = sat( g * w * 0.6 ) * stiff;

	v.useWorld = true;
	v.worldPos = pos;
	v.worldNormal = normalize( nR * 0.5 + VEG_UP + sideDir * ( across * 0.35 ) );
`,surface:`
	let hf = in.vs.vVegGrass.x;
	let kind = in.vs.vVegGrass.y;
	let duneF = in.vs.vVegGrass.z;
	let rnd = in.vs.vVegGrass.w;
	let across = in.vs.vVegGrass2.z;
	let dryBlade = in.vs.vVegGrass2.w;
	// self-shadowing of the sward: dark at the base of the clump
	let ao = mix( 0.32, 1.0, smoothstep( 0.0, 0.75, hf ) );
	// dune grass: olive base, straw tips; meadow: the terrain's meadow tone, dark and brownish
	// (dead leaf sheaths) at the base, lighter / sun-bleached towards the tips
	let duneBase = mix( ${$(6119986)}, ${$(8358464)}, rnd );
	let duneTip = mix( ${$(12102508)}, ${$(10134610)}, rnd );
	let tone = in.vs.vVegGrassTone.xyz * ( rnd * 0.34 + 0.83 );
	let lushBase = mix( tone * 0.5, VEG_MEADOW_SOIL, 0.3 );
	let tipDry = in.vs.vVegGrassTone.w * 0.4 + smoothstep( 0.8, 1.0, rnd ) * 0.35;
	let lushTip = mix( tone * vec3f( 1.25, 1.25, 1.05 ), VEG_MEADOW_STRAW, tipDry * smoothstep( 0.55, 1.0, hf ) );
	let gBase = mix( lushBase, duneBase, duneF );
	let gTip = mix( lushTip, duneTip, duneF );
	var grass0 = mix( gBase, gTip, smoothstep( 0.05, 0.95, hf ) );
	// dead blades: straw to brown
	grass0 = mix( grass0, mix( VEG_MEADOW_STRAW, VEG_MEADOW_SOIL * 1.8, rnd * 0.6 ) * ( smoothstep( 0.0, 0.5, hf ) * 0.4 + 0.6 ), dryBlade * ( 1.0 - duneF ) );
	// pale midrib
	grass0 = grass0 * ( pow( 1.0 - abs( across ), 6.0 ) * smoothstep( 0.05, 0.4, hf ) * 0.18 + 1.0 );
	// wind sheen: blades flattened by a gust show their paler undersides, so gusts read
	// as bright waves rolling across the grass
	let grass = mix( grass0, grass0 * vec3f( 1.3, 1.28, 1.1 ) + vec3f( 0.03, 0.03, 0.015 ), in.vs.vVegGust * smoothstep( 0.15, 0.9, hf ) * 0.6 );
	let oatStalk = mix( ${$(10263138)}, ${$(12759674)}, hf );
	let oatHead = mix( ${$(13218426)}, ${$(11047002)}, rnd );
	let centre = in.vs.vVegGrass2.y; // 1 at leaf / flower centre
	let vine = mix( mix( ${$(3035673)}, ${$(4879144)}, rnd ), ${$(8032074)}, centre * 0.3 ) * select( vec3f( 1.0 ), vec3f( 1.25, 1.05, 0.8 ), hf < 0.075 );
	let flower = mix( ${$(12076956)}, ${$(15919342)}, smoothstep( 0.35, 0.9, centre ) );
	let c = select( select( select( select( flower, vine, kind < 3.5 ), oatHead, kind < 2.5 ), oatStalk, kind < 1.5 ), grass, kind < 0.5 );
	let albedo = c * select( 1.0, ao, kind < 2.5 );
	s.albedo = albedo;
	s.roughness = select( 0.8, 0.45, kind > 2.5 && kind < 3.5 );
	s.metalness = 0.0;
	s.specularIntensity = 0.4;
	s.normal = normalize( normalize( in.vs.normal ) + in.V * 0.4 );
	// back-lit thin blades glow (evaluated in the lighting model with the shadowed light, so
	// grass in shadow does not)
	let back = pow( sat( dot( - in.V, frame.sunDir ) ), 4.0 );
	s.translucency = albedo * vec3f( 1.1, 1.3, 0.6 ) * ( back * 0.3 * smoothstep( 0.2, 1.0, hf ) ) * ( 1.0 - frame.night );
`})}var pp=`
struct VegBark { bark: vec3f, hd: f32 };
// (the last evaluation is remembered: the albedo and the trunk bump both ask for the same point)
var<private> vegBarkMemoKey: vec4f = vec4f( 3.0e38 );
var<private> vegBarkMemoIv: f32 = 3.0e38;
var<private> vegBarkMemo: VegBark;
fn vegPalmBark( y: f32, a: f32, H: f32, seed: f32, iv: f32 ) -> VegBark {
	let key = vec4f( y, a, H, seed );
	if ( all( key == vegBarkMemoKey ) && iv == vegBarkMemoIv ) { return vegBarkMemo; }
	vegBarkMemoKey = key;
	vegBarkMemoIv = iv;
	vegBarkMemo = _vegPalmBark( y, a, H, seed, iv );
	return vegBarkMemo;
}
fn _vegPalmBark( y: f32, a: f32, H: f32, seed: f32, iv: f32 ) -> VegBark {
	let A = a * 6.2832;
	let ca = cos( A ); let sa = sin( A );
	let yn = y / H;
	// rings: phase grows faster toward the crown, jittered per ring band and around the trunk
	let wob = ( vegNoise( vec2f( ca * 1.3 + y * 0.35, sa * 1.3 + seed * 9.0 ) ) - 0.5 ) * 0.7
		+ sin( A * 2.0 + y * 1.1 + seed * 5.0 ) * 0.1;
	let phase = y * mix( 8.5, 11.0, iv ) + pow( yn, 2.2 ) * H * 5.5 + vegNoise( vec2f( y * 0.8, seed * 7.3 ) ) * 3.2
		+ vegNoise( vec2f( y * 3.1, seed * 2.9 ) ) * 0.9 + wob;
	let k0 = floor( phase );
	// ragged ring edges: the scar line wanders a little around the trunk
	let phaseR = phase + ( vegNoise( vec2f( a * 38.0, k0 * 2.3 + seed * 5.0 ) ) - 0.5 ) * 0.22;
	let k = floor( phaseR );
	let fr = phaseR - k;
	// each ring scar has its own width and depth
	let rk = vegHash12( vec2f( k, seed * 13.7 ) );
	let gw = mix( 0.05, 0.14, rk );
	let groove = ( smoothstep( gw, 0.0, fr ) + smoothstep( 1.0 - gw * 0.6, 1.0, fr ) ) * mix( 0.45, 1.0, vegHash12( vec2f( k * 1.3, seed * 3.1 ) ) );
	let ridge = smoothstep( 0.07, 0.15, fr ) * smoothstep( 0.45, 0.16, fr );
	// partial rings: each ring fades out around part of the circumference
	let amp = smoothstep( 0.28, 0.6, vegNoise( vec2f( ca * 1.8 + k * 3.17, sa * 1.8 + k * 1.71 + seed * 11.0 ) ) ) * 0.75 + 0.25;
	// fine vertical fissures (level set of a vertically stretched noise) and bark plates
	let nf = vegNoise( vec2f( a * 54.0, y * 1.6 + seed * 41.0 ) );
	let nf2 = vegNoise( vec2f( a * 110.0, y * 3.4 + seed * 29.0 ) );
	// fissures: short, broken vertical splits (not continuous grain lines)
	let segA = smoothstep( 0.45, 0.62, vegNoise( vec2f( a * 30.0, y * 4.5 + seed * 9.0 ) ) );
	let segB = smoothstep( 0.5, 0.66, vegNoise( vec2f( a * 60.0 + 3.7, y * 9.0 + seed * 21.0 ) ) );
	let crack = max( smoothstep( 0.09, 0.0, abs( nf - 0.5 ) ) * segA, smoothstep( 0.06, 0.0, abs( nf2 - 0.5 ) ) * segB * 0.7 );
	let plate = vegNoise( vec2f( a * 24.0, y * 3.5 + seed * 17.0 ) );
	let blotch = vegNoise( vec2f( a * 6.0, y * 0.4 + seed * 13.0 ) );
	// grey-brown bark weathering to silver-grey, per palm
	var bark = mix( ${$(6182218)}, ${$(10787464)}, sat( blotch * 0.55 + plate * 0.25 + ( iv - 0.5 ) * 0.5 + yn * 0.15 ) );
	// warmer tan on some trees and in patches, dark weathered (rain-soaked) blotches
	bark = mix( bark, bark * vec3f( 1.12, 1.0, 0.82 ), sat( ( vegNoise( vec2f( a * 4.0, y * 0.25 + seed * 31.0 ) ) - 0.4 ) * 2.0 ) * iv );
	bark = bark * mix( 1.0, 0.72, smoothstep( 0.6, 0.8, vegNoise( vec2f( a * 5.0, y * 0.7 + seed * 43.0 ) ) ) );
	// fine mottling (rough, fibrous surface) and pale sun-bleached patches
	let mott = vegNoise( vec2f( a * 90.0, y * 80.0 + seed * 7.0 ) ) * 0.6 + vegNoise( vec2f( a * 35.0, y * 30.0 + seed * 3.0 ) ) * 0.4;
	bark = bark * ( mott * 0.45 + 0.78 ) * ( plate * 0.25 + 0.88 );
	bark = mix( bark, ${$(11775391)}, smoothstep( 0.55, 0.75, vegNoise( vec2f( a * 8.0, y * 1.3 + seed * 61.0 ) ) ) * 0.35 * ( 1.0 - yn * 0.5 ) );
	bark = bark * mix( 1.0, 0.7, groove * amp ) * ( ridge * amp * 0.1 + 1.0 ) * mix( 1.0, 0.5, crack );
	// lichen: pale grey-green crusts and white spots, a little orange; darker rain streaks
	let lic = smoothstep( 0.6, 0.72, vegNoise( vec2f( a * 9.0, y * 2.1 + seed * 23.0 ) ) + ( vegNoise( vec2f( a * 31.0, y * 7.0 ) ) - 0.5 ) * 0.3 ) * smoothstep( 0.9, 0.2, yn );
	let licC = mix( ${$(9343359)}, ${$(11118489)}, plate );
	bark = mix( bark, licC, lic * 0.5 );
	let streak = smoothstep( 0.62, 0.8, vegNoise( vec2f( a * 16.0, y * 0.12 + seed * 5.0 ) ) ) * smoothstep( 1.0, 0.6, yn );
	bark = bark * ( 1.0 - streak * 0.28 );
	// damp, dark base (splash of sand and soil) and the mass of exposed roots at the ground
	let baseK = smoothstep( 1.4, 0.2, y + ( blotch - 0.5 ) * 0.8 );
	bark = mix( bark, bark * vec3f( 0.62, 0.56, 0.48 ), baseK );
	let rootN = vegNoise( vec2f( a * 26.0, y * 2.2 + seed * 19.0 ) );
	let roots = smoothstep( 0.42, 0.05, y ) * smoothstep( 0.35, 0.6, rootN );
	bark = mix( bark, mix( ${$(3812898)}, ${$(6179382)}, rootN ), smoothstep( 0.5, 0.0, y ) * 0.85 );
	// fibrous old frond bases (boot) under the crown: criss-cross fibre mat, brown
	let boot = smoothstep( H - 1.0, H - 0.35, y + ( blotch - 0.5 ) * 0.3 );
	let fib = sin( A * 34.0 + y * 30.0 ) * sin( A * 34.0 - y * 30.0 ) * 0.5 + 0.5;
	bark = mix( bark, mix( ${$(5060386)}, ${$(9073740)}, fib * 0.6 + plate * 0.4 ), boot );
	var o: VegBark;
	o.bark = bark;
	o.hd = ( ridge * amp * 0.004 - groove * amp * 0.008 - crack * 0.006 + plate * 0.004 + mott * 0.004 + roots * 0.01 ) * ( 1.0 - boot ) + boot * fib * 0.004;
	return o;
}
`,mp=`
// Broadleaf plants (parts 6 monstera, 7 elephant ear, 8 heliconia leaf, 9 heliconia bract). Blade
// coordinates: y along the midrib (0 back of the basal lobes .. 1 tip), x across in units of the
// half-width W (m). Returns the outline half-width (x units) at y and whether a hole / slit / tear is
// cut at (y, x).
struct VegBroad { w: f32, cut: bool };
fn vegBroadShape( part: f32, y: f32, x: f32, age: f32, W: f32, fseed: f32, seed: f32 ) -> VegBroad {
	let ax = abs( x );
	var w = 0.0;
	var cut = false;
	// ragged, slightly irregular margin on every leaf (more on old ones)
	let rag = 1.0 - ( vegNoise( vec2f( y * 38.0 + select( 0.0, 17.0, x > 0.0 ), fseed * 31.0 ) ) * 0.05 + age * age * 0.12 * vegNoise( vec2f( y * 11.0, fseed * 7.0 + x ) ) );
	if ( part < 6.5 ) {
		// monstera: cordate blade, basal lobes behind the petiole, V sinus; mature leaves are split
		// from the margin between the primary veins, with a row of holes (fenestrations) inside
		let yb = 0.16;
		let g = ( y - yb ) / ( 1.0 - yb );
		if ( y >= yb ) {
			w = pow( max( sin( 3.14159 * min( 1.0, 0.4 + 0.6 * g ) ), 0.0 ), 0.8 ) * ( 1.0 - 0.15 * smoothstep( 0.8, 1.0, g ) );
		} else {
			let q = ( yb - y ) / yb;
			w = sqrt( max( 1.0 - q * q * q, 0.0 ) ) * 0.96;
			cut = ax < 0.3 * ( 1.0 - y / yb );
		}
		w *= rag;
		let matK = smoothstep( 0.28, 0.45, age );
		if ( matK > 0.0 && y > yb * 0.4 && y < 0.93 ) {
			let L = W / 0.47;
			let X = ax * W;
			let Y = ( y - yb ) * L;
			let p = ( Y - 0.55 * X ) / ( L * 0.8 / 5.5 ) + fseed * 0.37;
			let k = floor( p + 0.5 );
			let e = abs( p - k ); // 0 on the gap between two primary veins
			let hk = vegHash12( vec2f( k + select( 0.0, 50.0, x > 0.0 ), fseed * 19.3 ) );
			let r = ax / max( w, 0.05 );
			let depth = mix( 0.42, 0.75, hk ) + ( 1.0 - matK ) * 0.4;
			// slits widen toward the margin, their inner end rounded
			let slit = e < 0.035 + 0.1 * smoothstep( depth, 1.0, r ) && r > depth - 0.03;
			// fenestrations: one or two elongated holes along the gap line, inside the slit
			let r0 = 0.14; let r1 = depth - 0.1;
			let qh = ( r - r0 ) / max( r1 - r0, 0.05 );
			let nh = select( 1.0, 2.0, hk > 0.45 );
			let qq = fract( qh * nh );
			let hole = qh > 0.0 && qh < 1.0 && e < 0.16 * pow( sin( 3.14159 * qq ), 0.6 ) * matK && hk > 0.12;
			cut = cut || slit || hole;
		}
	} else if ( part < 7.5 ) {
		// elephant ear: peltate blade (petiole joins inside it), rounded basal lobes, acute tip
		let yb = 0.3;
		let g = ( y - yb ) / ( 1.0 - yb );
		if ( y >= yb ) {
			w = pow( max( sin( 3.14159 * min( 1.0, 0.5 + 0.5 * g ) ), 0.0 ), 0.85 );
		} else {
			let q = ( yb - y ) / yb;
			w = sqrt( max( 1.0 - pow( q, 1.6 ), 0.0 ) ) * 0.98;
			cut = y < 0.1 && ax < 0.2 * ( 1.0 - y / 0.1 );
		}
		w *= rag;
	} else if ( part < 8.5 || ( part > 9.5 && part < 10.5 ) ) {
		// heliconia / bird of paradise: paddle blade, torn along the lateral veins (more on old leaves)
		w = pow( max( sin( 3.14159 * min( y * 1.02, 1.0 ) ), 0.0 ), 0.5 ) * ( 1.0 - 0.3 * smoothstep( 0.75, 1.0, y ) ) * rag;
		let xl = y * 22.0 + ax * 1.2 + sin( y * 31.0 + fseed * 10.0 ) * 0.3;
		let k = floor( xl );
		let r1 = vegHash12( vec2f( k + select( 0.0, 40.0, x > 0.0 ), fseed * 7.7 ) );
		let r2 = vegHash12( vec2f( k + 0.5, fseed * 3.3 + seed ) );
		let fx = abs( fract( xl ) - 0.5 );
		cut = r1 < select( 0.12, 0.2, part > 9.5 ) + age * 0.45 && ax / max( w, 0.05 ) > mix( 0.25, 0.8, r2 ) && fx > 0.44;
	} else if ( part < 9.5 ) {
		// bract: boat-shaped, pointed
		w = sin( 3.14159 * min( 1.0, 0.15 + y * 0.9 ) ) * ( 1.0 - 0.4 * smoothstep( 0.7, 1.0, y ) );
	} else {
		// bird of paradise flower pieces: pointed
		w = sin( 3.14159 * min( 1.0, 0.1 + y * 0.9 ) ) * ( 1.0 - 0.5 * smoothstep( 0.6, 1.0, y ) );
	}
	if ( part < 7.5 ) {
		let dmg = vegNoise( vec2f( y * 26.0 + fseed * 17.0, x * 11.0 + seed * 9.0 ) );
		cut = cut || dmg > 0.95 - age * 0.08;
	}
	var o: VegBroad;
	o.w = w;
	o.cut = cut;
	return o;
}

fn vegBroadAlbedo( part: f32, y: f32, x: f32, age: f32, W: f32, fseed: f32, seed: f32, iv: f32, hGround: f32 ) -> vec3f {
	let ax = abs( x );
	let fr = vegHash12( vec2f( fseed * 51.3, seed * 17.9 ) );
	let n1 = vegNoise( vec2f( y * 9.0 + fseed * 13.0, x * 4.0 ) );
	let n2 = vegNoise( vec2f( y * 37.0 + fseed * 3.0, x * 17.0 + seed * 5.0 ) );
	var c = vec3f( 0.0 );
	if ( part < 6.5 ) {
		// monstera: deep glossy green, juvenile leaves lighter yellow-green, old ones yellowing
		var g = mix( ${$(2243349)}, ${$(3297053)}, iv * 0.6 + fr * 0.4 );
		g = mix( ${$(5205800)}, g, smoothstep( 0.1, 0.35, age ) );
		g = mix( g, ${$(10129726)}, smoothstep( 0.85, 0.97, age ) * ( 0.6 + 0.4 * n1 ) );
		c = g * ( n1 * 0.16 + 0.92 );
		// primary veins a touch paler, midrib pale
		let L = W / 0.47;
		let p = ( ( y - 0.16 ) * L - 0.55 * ax * W ) / ( L * 0.8 / 5.5 ) + fseed * 0.37;
		let rib = smoothstep( 0.1, 0.0, abs( fract( p ) - 0.5 ) ) * step( 0.16, y );
		c = c * ( 1.0 + rib * 0.12 );
		c = mix( c, ${$(8427850)}, smoothstep( 0.03, 0.0, ax * W ) * 0.7 );
	} else if ( part < 7.5 ) {
		// elephant ear: mid green, pale veins radiating from where the petiole joins
		var g = mix( ${$(3364894)}, ${$(4878632)}, iv * 0.6 + fr * 0.4 );
		g = mix( g, ${$(9998655)}, smoothstep( 0.85, 0.97, age ) * ( 0.6 + 0.4 * n1 ) );
		let ang = atan2( ax * W, ( y - 0.3 ) * W / 0.4 );
		let vein = smoothstep( 0.1, 0.0, abs( fract( ang * 2.6 ) - 0.5 ) - 0.38 ) * 0.7;
		c = g * ( n1 * 0.14 + 0.93 );
		c = mix( c, ${$(8361560)}, vein * 0.35 + smoothstep( 0.025, 0.0, ax * W ) * step( 0.3, y ) * 0.5 );
	} else if ( part > 10.5 ) {
		// bird of paradise flower: beak green-grey with a purple-red keel, orange sepals, blue tongue
		let beak = mix( mix( ${$(5991242)}, ${$(7024442)}, smoothstep( 0.3, 0.9, ax ) * 0.7 ), ${$(12611642)}, smoothstep( 0.8, 1.0, y ) * 0.4 );
		let sepal = mix( ${$(14709788)}, ${$(15768106)}, n1 );
		let tongue = mix( ${$(2899866)}, ${$(4217016)}, n1 );
		return select( select( beak, sepal, age > 0.25 ), tongue, age > 0.75 );
	} else if ( part > 9.5 ) {
		// bird of paradise leaf: glaucous grey-green, pale midrib
		var g = mix( ${$(4086326)}, ${$(5204547)}, iv * 0.6 + fr * 0.4 );
		g = mix( g, ${$(9407050)}, smoothstep( 0.8, 0.95, age ) );
		c = g * ( n1 * 0.1 + 0.95 );
		c = mix( c, ${$(10725496)}, smoothstep( 0.015, 0.0, ax * W ) * 0.6 );
	} else if ( part < 8.5 ) {
		var g = mix( ${$(3562784)}, ${$(4944425)}, iv * 0.6 + fr * 0.4 );
		g = mix( g, ${$(9407034)}, smoothstep( 0.8, 0.95, age ) );
		c = g * ( ( sin( y * 180.0 + ax * 30.0 ) * 0.5 + 0.5 ) * 0.06 + 0.95 ) * ( n1 * 0.12 + 0.94 );
		c = mix( c, ${$(11188334)}, smoothstep( 0.02, 0.0, ax * W ) * 0.7 );
	} else {
		// heliconia bract: scarlet, yellow lip, green tip on the youngest (top) bracts
		c = mix( ${$(9312786)}, ${$(12397082)}, n1 * 0.6 + fr * 0.4 );
		c = mix( c, ${$(14925112)}, smoothstep( 0.62, 0.9, ax ) );
		c = mix( c, ${$(7113262)}, smoothstep( 0.8, 1.0, y ) * smoothstep( 0.6, 1.0, age ) * 0.7 );
		return c;
	}
	// weathering: browned dry margins and tips, fungal spots, splashed soil on low leaves
	let edge = smoothstep( 0.8, 1.0, ax + n2 * 0.25 - 0.1 ) * ( 0.25 + age * 0.9 );
	c = mix( c, mix( ${$(8087097)}, ${$(5915944)}, n2 ), sat( edge ) * 0.85 );
	let spot = vegNoise( vec2f( y * 14.0 + fseed * 9.0, x * 6.0 + seed * 3.0 ) );
	c = mix( c, ${$(6181939)}, smoothstep( 0.86, 0.93, spot ) * 0.5 * ( 0.4 + age ) );
	c = mix( c, ${$(7101509)}, smoothstep( 0.55, 0.0, hGround ) * smoothstep( 0.5, 0.75, n2 ) * 0.5 );
	// dead leaves: brown and papery
	c = mix( c, mix( ${$(7231028)}, ${$(9402958)}, n1 ), smoothstep( 0.93, 0.99, age ) );
	return c;
}

fn vegBroadStem( part: f32, a: f32, f: f32, seed: f32, age: f32 ) -> vec3f {
	let n = vegNoise( vec2f( a * 6.0, f * 30.0 + seed * 11.0 ) );
	if ( part < 6.5 ) { return mix( ${$(4876842)}, ${$(6061107)}, n ) * mix( 1.0, 0.8, smoothstep( 0.7, 1.0, age ) ); }
	if ( part < 7.5 ) { return mix( ${$(5663284)}, ${$(6113852)}, n * 0.5 ); }
	if ( part < 8.5 ) { return mix( mix( ${$(4877102)}, ${$(6387514)}, n ), ${$(5917232)}, smoothstep( 0.6, 0.8, vegNoise( vec2f( a * 3.0, f * 8.0 + seed * 5.0 ) ) ) * 0.6 ); }
	if ( part > 9.5 ) { return mix( ${$(5596746)}, ${$(7173720)}, n ); }
	return ${$(9312786)};
}
`,hp=new We({name:`vegPlant`,deps:[Vf],code:pp+mp+`
// alpha mask (fronds / pinnae / torn banana blades) + the LOD cross-fade of the instance
fn vegPlantMask( in: FragInput ) -> bool {
	let st = in.uv;
	let s = st.x;
	let t = st.y;
	let fwS = fwidth( s ); // evaluated in uniform control flow, before the branches
	let aMat = in.vs.vMat;
	let part = aMat.x; let age = aMat.y; let Ll = aMat.z; let fseed = aMat.w;
	let seed = in.vs.vIDat.w;
	var m = 1.0;
	if ( part > 0.5 && part < 1.5 ) {
		// coconut frond: ~95 narrow leaflets per side (100-125 on a real frond), separated by gaps
		// that show the sky; leaflets bunch and spread irregularly, some are short, split or torn
		// away (runs of missing leaflets, more on old fronds)
		let N = 95.0;
		let x = s * N + ( vegNoise( vec2f( s * 7.0, fseed * 23.0 + seed * 3.0 ) ) - 0.5 ) * 2.2;
		let k = floor( x );
		let r1 = vegHash12( vec2f( k, fseed * 91.7 ) );
		let r2 = vegHash12( vec2f( k * 1.37 + 3.1, fseed * 17.3 + seed * 5.0 ) );
		let fx = fract( x ) - 0.5 - ( r1 - 0.5 ) * 0.35;
		let tEnd = mix( 0.72, 1.0, r2 ) * select( 1.0, 0.45, r1 < 0.06 );
		let tt = t / tEnd;
		let hw = pow( max( 1.0 - tt, 0.0 ), 0.6 ) * 0.22 * ( smoothstep( 0.0, 0.1, tt ) * 0.4 + 0.6 );
		// split leaflets: a slit from the tip back along the midvein
		let split = r2 > 0.9 && tt > mix( 0.35, 0.7, r1 ) && abs( fx ) < hw * 0.3;
		// torn-out runs of leaflets
		let torn = vegNoise( vec2f( k * 0.21 + seed * 17.0, fseed * 37.0 ) ) > 0.83 - age * 0.2 && s > 0.3;
		// sub-pixel leaflets widen instead of aliasing (fronds turn solid in the distance)
		let hwE = max( hw, min( fwS * ( N * 0.6 ), 0.5 ) * select( 0.0, 1.0, tt < 1.0 ) );
		let leaf = abs( fx ) < hwE && tt < 1.0 && s > 0.06 && ! split && ! torn;
		let rachis = t * Ll < 0.026;
		m = select( 0.0, 1.0, leaf || rachis );
	} else if ( part > 1.5 && part < 2.5 ) {
		// fern: rounded pinnae
		let N = 26.0;
		let x = s * N;
		let k = floor( x );
		let r2 = vegHash12( vec2f( k, fseed * 31.1 ) );
		let fx = fract( x ) - 0.5;
		let tt = t / mix( 0.8, 1.0, r2 );
		let hw = sqrt( max( 1.0 - tt * tt, 0.0 ) ) * 0.34;
		let hwE = max( hw, min( fwS * ( N * 0.6 ), 0.5 ) * select( 0.0, 1.0, tt < 1.0 ) );
		let leaf = abs( fx ) < hwE && tt < 1.0 && s > 0.04;
		let rachis = t * Ll < 0.006;
		m = select( 0.0, 1.0, leaf || rachis );
	} else if ( part > 2.5 && part < 3.5 && s >= 0.0 ) {
		// banana: full blade, torn along lateral veins, ragged edge
		let x = s * 13.0 + sin( s * 31.0 + fseed * 10.0 ) * 0.35;
		let k = floor( x );
		let r1 = vegHash12( vec2f( k, fseed * 7.7 ) );
		let r2 = vegHash12( vec2f( k + 0.5, fseed * 3.3 + seed ) );
		let fx = abs( fract( x ) - 0.5 );
		// dead leaves are shredded
		let dead = step( 0.8, age );
		// wind-torn strips: most tears start at the margin and run in along the veins, more on older
		// leaves; dead leaves are shredded
		let tear = r1 < mix( 0.45 + age * 0.6, 0.95, dead ) && t > mix( 0.12, 0.75, r2 ) * mix( 1.0, 0.4, dead ) && fx > mix( 0.45, 0.37, r2 ) - dead * 0.12;
		let edge = t < 0.985 - vegNoise( vec2f( s * 60.0, fseed * 9.0 ) ) * 0.07;
		m = select( 0.0, 1.0, ! tear && edge );
	} else if ( part > 5.5 && s >= 0.0 ) {
		// broadleaf blades (petioles, s < 0, are kept whole)
		let sh = vegBroadShape( part, s, t, age, Ll, fseed, seed );
		m = select( 0.0, 1.0, abs( t ) < sh.w && ! sh.cut );
	}
	return m > 0.5 && vegLodDither( in.vs.vIPos, draw.params.yzw, in.pixel );
}

fn vegPlantAlbedo( in: FragInput ) -> vec3f {
	let st = in.uv;
	let s = st.x;
	let t = st.y;
	let aMat = in.vs.vMat;
	let part = aMat.x; let age = aMat.y; let Ll = aMat.z; let fseed = aMat.w;
	let seed = in.vs.vIDat.w;
	let H = in.vs.vIDat.z;
	var col = vec3f( 0.0 );
	let iv = vegHash12( vec2f( seed * 37.1, 1.7 ) );
	if ( part < 0.5 ) {
		// stems: age 0 -> weathered, ringed palm trunk; 1 -> green banana pseudostem
		let y = in.vs.vTrunkY;
		let a = st.x;
		let bark = vegPalmBark( y, a, H, seed, iv ).bark;
		// (palm trunks have age 0: the pseudostem colour only where it is mixed in)
		var green = vec3f( 0.0 );
		if ( age > 0.0 ) {
			let fiss = vegNoise( vec2f( a * 46.0, y * 1.1 + seed * 50.0 ) );
			let blotch = vegNoise( vec2f( a * 7.0, y * 0.45 + seed * 13.0 ) );
			// banana pseudostem: overlapping sheaths (vertical streaks), dark blotches, dry brown
			// sheath strips peeling off low down (no leaf-scar rings)
			let streakS = vegNoise( vec2f( a * 24.0, y * 0.35 + seed * 7.0 ) );
			green = mix( ${$(5138986)}, ${$(7046200)}, streakS * 0.7 + fiss * 0.3 );
			green = mix( green, ${$(3879714)}, smoothstep( 0.62, 0.82, blotch ) * 0.55 );
			green = mix( green, mix( ${$(7230772)}, ${$(9402962)}, fiss ), smoothstep( 0.55, 0.75, streakS ) * smoothstep( 1.1, 0.3, y ) );
		}
		col = mix( bark, green, age );
	} else if ( part < 1.5 ) {
		// age (aMat.y): 0 young upper fronds (lighter yellow-green) .. 0.55 old lower fronds (olive,
		// yellowing); 1 = the two hanging fronds, whose state is picked per tree and frond (one crown
		// mesh is shared): still olive, yellowing or dead brown
		let fr = vegHash12( vec2f( fseed * 51.3, seed * 17.9 ) );
		let a = sat( age / 0.55 );
		var g = mix( ${$(7506995)}, ${$(4480807)}, smoothstep( 0.0, 0.35, a ) );
		g = mix( g, ${$(6909999)}, smoothstep( 0.55, 1.0, a ) );
		// per tree: yellower or bluer greens; per frond: value
		g = mix( g, g * vec3f( 1.12, 1.02, 0.78 ), iv * 0.8 );
		g = mix( g, g * vec3f( 0.86, 0.98, 1.08 ), ( 1.0 - iv ) * 0.5 );
		g = g * mix( 0.82, 1.1, fr );
		// leaflets: darker toward their tips, paler at the base, each a little different
		let kL = floor( s * 95.0 );
		let perLeaf = vegHash12( vec2f( kL, fseed * 13.1 ) );
		var c = g * mix( 1.08, 0.86, smoothstep( 0.2, 1.0, t ) ) * ( perLeaf * 0.22 + 0.9 );
		// browned, dried tips on some leaflets (more on old fronds)
		let tipK = smoothstep( 0.72, 0.97, t ) * step( 0.55 - a * 0.35, vegHash12( vec2f( kL * 1.7, fseed * 5.3 + seed ) ) );
		c = mix( c, mix( ${$(9206346)}, ${$(7232313)}, perLeaf ), tipK * 0.85 );
		// hanging fronds
		let hangK = smoothstep( 0.8, 0.95, age );
		let state = vegHash12( vec2f( fseed * 7.1, seed * 29.3 ) );
		let yellowing = mix( ${$(9407036)}, ${$(10521157)}, perLeaf );
		let deadC = mix( ${$(8021056)}, ${$(6048304)}, perLeaf );
		let hangC = select( select( c * 0.9, yellowing, state > 0.35 ), deadC, state > 0.62 );
		c = mix( c, hangC, hangK );
		// midrib: pale yellow on young fronds, straw on old, brown when dead
		let rachis = t * Ll < 0.026;
		let rib = mix( mix( ${$(11773536)}, ${$(9996622)}, a ), ${$(7297594)}, hangK * step( 0.62, state ) );
		col = select( c, rib, rachis );
	} else if ( part < 2.5 ) {
		let c = mix( ${$(3431456)}, ${$(5603372)}, smoothstep( 0.1, 1.0, s ) * 0.6 + iv * 0.4 );
		col = c * mix( 0.85, 1.1, vegHash12( vec2f( floor( s * 26.0 ), fseed ) ) );
	} else if ( part < 3.5 ) {
		if ( s < 0.0 ) {
			// banana pseudostem: overlapping sheaths (vertical streaks), brown / purple-black blotches,
			// dry brown sheath fibre peeling low down
			let f = ( s + 1.0 ) * 2.0;
			let a = t;
			let streakS = vegNoise( vec2f( a * 26.0, f * 3.0 + fseed * 7.0 ) );
			let blotch = vegNoise( vec2f( a * 9.0, f * 6.0 + fseed * 13.0 ) );
			var gS = mix( ${$(5596974)}, ${$(7241018)}, streakS * 0.7 + iv * 0.3 );
			gS = mix( gS, ${$(3811880)}, smoothstep( 0.6, 0.8, blotch ) * 0.6 );
			let dry = smoothstep( 0.45, 0.7, vegNoise( vec2f( a * 14.0 + 3.0, f * 2.5 + fseed * 19.0 ) ) ) * smoothstep( 0.8, 0.2, f );
			col = mix( gS, mix( ${$(6967859)}, ${$(9337426)}, streakS ), dry * 0.9 );
		} else {
			// blade: muted green (per plant and leaf), paler midrib, faint lateral veins; dried, browned
			// margins and torn strip edges; old leaves yellowing; dead ones brown and papery
			let lf = vegHash12( vec2f( fseed * 23.1, seed * 3.7 ) );
			var base = mix( ${$(4153124)}, ${$(5600301)}, iv * 0.55 + lf * 0.45 );
			base = mix( base, ${$(8158517)}, smoothstep( 0.35, 0.6, age ) * 0.55 );
			let vein = ( sin( s * 260.0 ) * 0.5 + 0.5 ) * 0.07;
			let mott = vegNoise( vec2f( s * 11.0 + fseed * 3.0, t * 4.0 ) );
			var c = base * ( vein + 0.94 ) * ( mott * 0.14 + 0.93 );
			c = mix( c, ${$(11120750)}, smoothstep( 0.05, 0.0, t ) * 0.75 ); // midrib
			let xs = s * 13.0 + sin( s * 31.0 + fseed * 10.0 ) * 0.35;
			let stripEdge = smoothstep( 0.36, 0.47, abs( fract( xs ) - 0.5 ) ) * smoothstep( 0.4, 0.8, t ) * ( 0.3 + age );
			let dryEdge = smoothstep( 0.72, 1.0, t + ( vegNoise( vec2f( s * 25.0, fseed * 4.0 ) ) - 0.5 ) * 0.3 ) * ( 0.45 + age * 0.8 );
			let brownC = mix( ${$(7034161)}, ${$(9402952)}, mott );
			c = mix( c, brownC, sat( max( dryEdge, stripEdge * 0.6 ) ) * 0.85 );
			let deadC = mix( ${$(6179372)}, ${$(8810570)}, vegNoise( vec2f( s * 18.0, t * 3.0 + fseed * 5.0 ) ) );
			c = mix( c, deadC, smoothstep( 0.85, 0.95, age ) );
			col = c;
		}
	} else if ( part > 5.5 ) {
		let hGround = in.P.y - in.vs.vIPos.y;
		if ( s < 0.0 ) {
			col = vegBroadStem( part, t, ( s + 1.0 ) * 2.0, fseed, age );
		} else {
			col = vegBroadAlbedo( part, s, t, age, Ll, fseed, seed, iv, hGround );
		}
	} else {
		// coconuts: green -> yellow -> brown
		col = mix( mix( ${$(6845994)}, ${$(10258996)}, smoothstep( 0.3, 0.7, age ) ), ${$(6045986)}, smoothstep( 0.82, 0.95, age ) );
	}
	return col;
}
`}),gp={iPos:`vec4f`,iDat:`vec4f`,aVeg:`vec4f`,aMat:`vec4f`,aLobe:`vec4f`};function _p(){return new Me({name:`veg-plant-leaf`,side:`double`,modules:[Vf,hp],attributes:gp,varyings:{vTrunkY:`f32`,vTrunkT:`vec3f`,vMat:`vec4f`,vIDat:`vec4f`,vIPos:`vec3f`},vertex:`
	let pl = vegPlantDeform( ( v.model * vec4f( v.position, 1.0 ) ).xyz, vegInstanceNormal( v.model, v.normal ), v.iPos, v.iDat, v.aVeg, v.aMat, v.aLobe, draw.params.yzw );
	v.useWorld = true;
	v.worldPos = pl.pos;
	v.worldNormal = pl.normal;
	o.vTrunkY = pl.trunkY;
	o.vTrunkT = pl.trunkT;
	o.vMat = v.aMat;
	o.vIDat = v.iDat;
	o.vIPos = v.iPos.xyz;`,surface:`
	if ( ! vegPlantMask( in ) ) { discard; }
	let aMat = in.vs.vMat;
	let part = aMat.x;
	let age = aMat.y;
	let isStem = part < 0.5;
	let isNut = part > 4.5 && part < 5.5;
	let isLeaf = ! isStem && ! isNut;
	let isBroad = part > 5.5;
	var albedo = vegPlantAlbedo( in );
	// the underside of fronds and leaves is duller and a little bluer than the waxy upper side
	let upper = in.front;
	albedo = select( albedo * vec3f( 0.74, 0.8, 0.84 ), albedo, upper || ! isLeaf );
	s.albedo = albedo;
	// stems: leaf-scar ring bump along the trunk axis; leaves: normals bent slightly towards
	// the viewer to soften grazing-angle Fresnel
	// palm trunks: bark relief (rings, fissures, roots, fibres) along the trunk axis (finite
	// difference of the bark height, faded with distance); leaves: normals bent towards the viewer
	var d = 0.0;
	var dA = 0.0;
	let fadeB = 1.0 - smoothstep( 10.0, 32.0, length( frame.cameraPos - in.P ) );
	if ( isStem && fadeB > 0.0 ) {
		let seed = in.vs.vIDat.w;
		let H = in.vs.vIDat.z;
		let y = in.vs.vTrunkY;
		let a = in.uv.x;
		let ivN = vegHash12( vec2f( seed * 37.1, 1.7 ) );
		let e = 0.004;
		let ea = 0.0015; // around the trunk (a: 0..1 over a ~1.1 m circumference)
		let h0 = vegPalmBark( y, a, H, seed, ivN ).hd;
		let slope = ( vegPalmBark( y + e, a, H, seed, ivN ).hd - h0 ) / e;
		let slopeA = ( vegPalmBark( y, a + ea, H, seed, ivN ).hd - h0 ) / ( ea * 1.1 );
		d = slope * fadeB * ( 1.0 - age );
		dA = slopeA * fadeB * ( 1.0 - age );
	}
	s.normal = normalize( in.N - in.vs.vTrunkT * d - cross( in.N, in.vs.vTrunkT ) * dA + in.V * select( 0.0, 0.15, isLeaf ) );
	// waxy but not glossy: a sharper, stronger sheen mirrored the bright sky near the sun and read as a
	// white film over backlit foliage
	// broadleaf: monstera glossy, elephant ear waxy-matte, heliconia satin, bracts glossy; dead
	// leaves dull
	let broadR = select( select( select( 0.45, 0.42, part > 7.5 ), 0.58, part > 6.5 && part < 7.5 ), 0.46, part < 6.5 );
	s.roughness = select( select( select( 0.7, 0.62, part < 1.5 || isNut ), 0.92, isStem ), mix( broadR, 0.85, smoothstep( 0.9, 0.98, age ) ), isBroad );
	s.metalness = 0.0;
	s.specularIntensity = select( select( 0.4, 0.3, isStem ), 0.42, isBroad );
	s.translucency = vec3f( 0.0 );
	if ( isLeaf ) { s.translucency = vegTranslucency( albedo, in.N, select( 0.3, 0.2, isBroad ), in.P ); }`,shadow:`return vegPlantMask( in );`})}var vp=e=>`
	let iPos = v.iPos;
	let iDat = v.iDat;
	let veg = v.aVeg;
	let base = iPos.xyz;
	let sc = iPos.w;
	let Hh = iDat.z;
	let seed = iDat.w;
	let hf = veg.x;
	let flex = veg.y;
	let flut = veg.z;
	let ph = veg.w;
	var P = ( v.model * vec4f( v.position, 1.0 ) ).xyz;
	let isShrubI = iDat.y < 0.0;
	var keep = 1.0;
${e?`
	// merged tree + shrub geometry: keep the parts of this instance's plant type
	let isShrubPart = v.aMat.x > 3.5;
	keep = select( 0.0, 1.0, isShrubPart == isShrubI );
	// leaf cards move towards their lobe centre by the variant's lobe scale (0: dropped lobe)
	let lobe = v.aLobe;
	let lk = select( 0.0, 1.0 - vegLobeScale( seed, lobe.w, isShrubI ), lobe.w >= 0.0 );
	let ld = lobe.xyz * lk;
	let yaw = iDat.x; let cy = cos( yaw ); let sy = sin( yaw );
	let sv = abs( iDat.y );
	P += vec3f( ld.x * cy + ld.z * sy, ld.y * sv, ld.z * cy - ld.x * sy ) * sc;
`:``}
	let N = vegInstanceNormal( v.model, v.normal );
	let w = vegWindStrength();
	let g = vegGustAt( base.xz );
	let t = frame.time;
	let ph0 = seed * 6.2832;
	let h2 = hf * hf;
	let sway = ( w * w * 0.009 * ( g * 0.8 + 0.3 ) + sin( t * 0.9 + ph0 ) * w * 0.0045 * ( g + 0.4 ) ) * Hh * h2;
	let swayP = sin( t * 0.67 + ph0 * 1.3 ) * w * 0.002 * Hh * h2;
	let branch = sin( t * ( ph + 1.7 ) + ph * 20.0 + ph0 ) * flex * w * sc * 0.07 * ( g + 0.5 )
		- flex * w * w * sc * 0.04 * ( g + 0.3 ); // branches sag / stream in strong gusts
	let flutter = sin( t * 9.5 + ph * 50.0 + P.x * 1.9 + P.z * 2.3 ) * flut * sc * ( w * 0.035 + 0.005 );
	let pos = P + vegWindDir3() * sway + vegWindPerp3() * swayP + VEG_UP * branch + N * flutter;
	// near LOD: trees and shrubs hand over to the impostors at their own distance
	let dCam = length( vegParams.camPos - base );
	let nearK = select( 0.0, 1.0, dCam < select( vegParams.canopyNear.x, vegParams.canopyNear.y, isShrubI ) * ( 1.0 + VEG_LOD_BAND / 2.0 ) );
	v.useWorld = true;
	v.worldPos = base + ( pos - base ) * ( keep * nearK );
	v.worldNormal = N;
`,yp=If.fields.canopyNear,bp=new We({name:`vegCanopy`,deps:[Vf],code:`
fn vegPick4( s4: f32, a: vec3f, b: vec3f, c: vec3f, d: vec3f ) -> vec3f { return select( select( select( d, c, s4 < 2.5 ), b, s4 < 1.5 ), a, s4 < 0.5 ); }
fn vegPick3( s3: f32, a: vec3f, b: vec3f, c: vec3f ) -> vec3f { return select( select( c, b, s3 < 1.5 ), a, s3 < 0.5 ); }
fn vegTreeSpecies( seed: f32 ) -> f32 { return floor( fract( seed * 5.31 ) * 4.0 ); }
// shrubs: 0 sea grape 45 %, 1 croton 15 %, 2 hibiscus 40 %
fn vegShrubSpecies( seed: f32 ) -> f32 {
	let h = fract( seed * 3.17 );
	return select( select( 2.0, 1.0, h < 0.6 ), 0.0, h < 0.45 );
}

// base leaf colour of an instance (species, per-card random cr, per-instance tint)
fn vegCanopyLeafColor( seed: f32, cr: f32, isShrub: bool ) -> vec3f {
	let spT = vegTreeSpecies( seed ); let spS = vegShrubSpecies( seed );
	// tree species: dark glossy (bronze flush), fresh mid green, yellow-green, blue-green
	// (Caribbean hillside forest: deep, olive and yellow-greens, muted, with a few dry / bronze
	// and flowering crowns)
	let t0 = mix( mix( ${$(2636315)}, ${$(3557923)}, cr ), ${$(6179374)}, smoothstep( 0.96, 0.995, cr ) * 0.5 );
	let t1 = mix( ${$(3426591)}, ${$(4742183)}, cr );
	let t2 = mix( ${$(5200423)}, ${$(6580785)}, cr );
	let t3 = mix( ${$(2767658)}, ${$(3820086)}, cr );
	let s0 = mix( ${$(4150562)}, ${$(5400106)}, cr );
	let s1 = mix( ${$(2900510)}, ${$(4478495)}, cr );
	let s2 = mix( ${$(3428892)}, ${$(4613668)}, cr );
	let iv = vegHash12( vec2f( seed * 17.3, 4.1 ) );
	let iv2 = vegHash12( vec2f( seed * 5.9, 8.3 ) );
	var c = select( vegPick4( spT, t0, t1, t2, t3 ), vegPick3( spS, s0, s1, s2 ), isShrub ) * ( iv * 0.36 + 0.74 );
	// a few trees dry / dropping leaves (brown-olive), or flowering (flamboyant, orange-red)
	let treeK = select( 1.0, 0.0, isShrub );
	let dry = step( iv2, 0.035 ) * treeK;
	c = mix( c, mix( ${$(6050356)}, ${$(7232058)}, cr ), dry * 0.5 );
	let flower = step( 0.988, iv2 ) * treeK * step( 0.5, cr );
	c = mix( c, ${$(9062956)}, flower * 0.5 );
	return mix( vec3f( luminance( c ) ), c, 0.85 );
}

fn vegBarkColor( n: f32, n2: f32 ) -> vec3f {
	return mix( mix( ${$(3156514)}, ${$(6051145)}, n * 0.6 + n2 * 0.4 ), ${$(8092522)}, smoothstep( 0.64, 0.8, n2 ) * 0.3 );
}

// leaf-cluster tile of a card: trees broad / narrow leaves by species, shrubs round / narrow
fn vegLeafTile( seed: f32, isShrub: bool ) -> f32 {
	let spT = vegTreeSpecies( seed ); let spS = vegShrubSpecies( seed );
	return select( select( 0.0, 1.0, fract( spT * 0.5 ) > 0.25 ), select( 2.0, 3.0, spS == 1.0 ), isShrub );
}

// alpha-test threshold compensating the coverage loss of the minified (mipmapped) leaf texture
fn vegCoverageThreshold( st: vec2f ) -> f32 {
	let lod = log2( max( max( fwidth( st.x ), fwidth( st.y ) ) * 256.0, 1e-4 ) );
	return mix( 0.5, 0.3, sat( lod / 4.0 ) );
}

// Runtime colour of an impostor fragment (same palette as the near canopy)
fn vegImpostorColor( seed: f32, cr: f32, leaf: f32, bright: f32, isGroup1: bool ) -> vec3f {
	let leafC = vegCanopyLeafColor( seed, cr, isGroup1 ) * ( bright * 1.4 );
	// limbs and twigs seen through the crown gaps are in the crown's shade: dark and a little
	// green-brown, and the leaves dominate the blend (grey limbs made far crowns read grey-beige)
	let barkC = mix( ${$(1841683)}, ${$(3025696)}, ( bright - 0.4 ) / 0.5 );
	let c = mix( barkC, leafC, smoothstep( 0.05, 0.55, leaf ) );
	// far crowns keep their green through the haze (a little more saturated than the near canopy)
	return max( mix( vec3f( luminance( c ) ), c, 1.25 ), vec3f( 0.0 ) );
}
`}),xp=`
fn vegCanopyMask( in: FragInput, L: vec4f ) -> bool {
	let part = in.vs.vMat.x;
	let isBark = part < 0.5 || part > 4.5;
	// cross-fade into the impostors (outgoing level of the band around uCanopyNear)
	let nearD = select( vegParams.canopyNear.x, vegParams.canopyNear.y, in.vs.vIDat.y < 0.0 );
	let fade = smoothstep( nearD * ( 1.0 - VEG_LOD_BAND / 2.0 ), nearD * ( 1.0 + VEG_LOD_BAND / 2.0 ), length( vegParams.camPos - in.vs.vIPos ) );
	// cards seen edge-on thin out (no sliver lines through the crown)
	let facing = abs( dot( normalize( cross( dpdx( in.P ), dpdy( in.P ) ) ), in.V ) );
	let thr = vegCoverageThreshold( in.uv ) + ( 1.0 - smoothstep( 0.08, 0.35, facing ) ) * 0.45;
	return ( isBark || L.x > thr ) && bayer4( in.pixel ) >= fade;
}
fn vegCanopyLeaf( in: FragInput ) -> vec4f {
	let part = in.vs.vMat.x;
	return vegLeafSample( in.uv, vegLeafTile( in.vs.vIDat.w, part > 2.5 ) );
}
`;function Sp(e){let t=new We({name:`vegCanopyMask`,deps:[bp,e.module],code:xp});return new Me({name:`veg-canopy`,side:`double`,modules:[Vf,bp,e.module,t],attributes:gp,varyings:{vMat:`vec4f`,vIDat:`vec4f`,vIPos:`vec3f`,vHf:`f32`},vertex:vp(!0)+`
	o.vMat = v.aMat;
	o.vIDat = v.iDat;
	o.vIPos = v.iPos.xyz;
	o.vHf = v.aVeg.x;`,surface:`
	let aMat = in.vs.vMat;
	let part = aMat.x;
	let ao = aMat.y;
	let cr = aMat.z;
	let seed = in.vs.vIDat.w;
	let isBark = part < 0.5 || part > 4.5;
	let isShrub = part > 2.5;
	let spT = vegTreeSpecies( seed ); let spS = vegShrubSpecies( seed );
	// leaf cluster sampled once (first in the fragment shader), shared by the mask and the colour
	let L = vegCanopyLeaf( in );
	if ( ! vegCanopyMask( in, L ) ) { discard; }
	let bright = L.y * 1.4;
	let cell = L.z;
	var c = vegCanopyLeafColor( seed, cr, isShrub ) * bright;
	// species details: red-veined old leaves (sea grape), variegation (croton), flowers (hibiscus)
	let shrub0 = isShrub && spS < 0.5; let shrub1 = isShrub && spS == 1.0; let shrub2 = isShrub && spS > 1.5;
	c = mix( c, ${$(8010274)}, smoothstep( 0.86, 0.98, cell ) * 0.55 * select( 0.0, 1.0, shrub0 ) );
	let vari = select( ${$(8010274)}, ${$(10127920)}, fract( cell * 7.3 ) > 0.5 );
	c = mix( c, vari, smoothstep( 0.72, 0.9, cell ) * 0.55 * select( 0.0, 1.0, shrub1 ) );
	c = select( c, ${$(11740702)}, shrub2 && cell > 0.92 );
	// trees: a few old leaves turning red / yellow before they drop (sea almond)
	let treeK = select( 1.0, 0.0, isShrub );
	c = mix( c, mix( ${$(9075258)}, ${$(8273442)}, step( 0.992, fract( cell * 3.7 ) ) ), step( 0.984, fract( cell * 3.7 ) ) * treeK * 0.6 );
	// sunlit outer / upper leaves brighter and a little yellow-green; shaded interior kept for contrast
	let outer = smoothstep( 0.62, 1.0, ao );
	c = mix( c, c * vec3f( 1.16, 1.22, 0.92 ), outer * 0.7 );
	let leaf = c * mix( 0.55, 1.0, ao );
	// bark: grey-brown with vertical streaks, lichen patches
	let hfB = in.vs.vHf;
	var albedo = leaf;
	if ( isBark ) {
		let st = in.uv;
		let n2 = vegNoise( vec2f( st.x * 6.0, st.y * 0.7 ) );
		var bark = vegBarkColor( vegNoise( vec2f( st.x * 30.0, st.y * 2.5 + seed * 40.0 ) ), n2 );
		// moss and epiphytes on the humid lower trunk and the upper sides of the limbs
		bark = mix( bark, mix( ${$(2898456)}, ${$(4478250)}, n2 ), smoothstep( 0.45, 0.7, vegNoise( vec2f( st.x * 9.0, st.y * 1.3 + seed * 11.0 ) ) + ( 0.35 - hfB ) * 0.6 ) * 0.7 );
		albedo = bark;
	}
	s.albedo = albedo;
	// bark: the trunk under the crown sees little of the sky
	s.ao = select( mix( 0.35, 1.0, ao ), smoothstep( 0.0, 0.75, hfB ) * 0.45 + 0.4, isBark );
	s.roughness = select( select( 0.82, 0.65, ( isShrub && spS < 0.5 ) || ( ! isShrub && spT < 0.5 ) ), 0.92, isBark );
	s.metalness = 0.0;
	s.specularIntensity = 0.15;
	// leaves: canopy (spherical) normals, not flipped on back faces, bent towards the viewer
	// so they are never shaded at grazing angles (avoids a white Fresnel sheen when backlit)
	let geoN = normalize( in.vs.normal );
	s.normal = select( normalize( geoN + in.V * 0.7 ), in.N, isBark );
	s.translucency = vec3f( 0.0 );
	if ( ! isBark ) { s.translucency = vegTranslucency( albedo, geoN, 0.5, in.P ) * ( ao * 0.6 + 0.4 ); }`,shadow:`return vegCanopyMask( in, vegCanopyLeaf( in ) );`})}function Cp(e){let t=t=>new Me({name:`veg-impostor-bake-`+t,side:`double`,lit:!1,modules:[Vf,e.module],attributes:{aMat:`vec4f`},varyings:{vMat:`vec4f`,vLocalN:`vec3f`},vertex:`o.vMat = v.aMat; o.vLocalN = v.normal;`,surface:`
	let aMat = in.vs.vMat;
	let part = aMat.x;
	let isBark = part < 0.5 || part > 4.5;
	let isShrub = part > 2.5;
	let st = in.uv;
	let L = vegLeafSample( st, select( 0.0, 2.0, isShrub ) );
	if ( ! ( isBark || L.x > 0.5 ) ) { discard; }`,output:t===`albedo`?`
	let aMat = in.vs.vMat;
	let part = aMat.x;
	let isBark = part < 0.5 || part > 4.5;
	let isShrub = part > 2.5;
	let st = in.uv;
	let vBright = vegLeafSample( st, select( 0.0, 2.0, isShrub ) ).y * 1.4;
	let barkN = vegNoise( vec2f( st.x * 30.0, st.y * 2.5 ) ) * 0.6 + vegNoise( vec2f( st.x * 6.0, st.y * 0.7 ) ) * 0.4;
	let bright = select( vBright / 1.4, barkN * 0.5 + 0.4, isBark );
	r.color = vec4f( bright, select( 1.0, 0.0, isBark ), aMat.z, 1.0 );`:`
	let aMat = in.vs.vMat;
	let part = aMat.x;
	let isBark = part < 0.5 || part > 4.5;
	r.color = vec4f( normalize( in.vs.vLocalN ) * 0.5 + 0.5, select( aMat.y, 0.6, isBark ) );`});return{albedo:t(`albedo`),normal:t(`normal`)}}var wp=`vegImpostorColor`,Tp=100,Ep=[140,320],Dp=.5,Op=180,kp=128;function Ap(e,t,n=new B){let r=(e-t)*.5,i=(e+t)*.5;return n.set(r,1-Math.abs(r)-Math.abs(i),i).normalize()}function jp(e){let t=new B().crossVectors(new B(0,1,0),e);return t.lengthSq()<1e-8&&t.set(1,0,0),t.normalize(),{right:t,up:new B().crossVectors(e,t).normalize()}}var Mp=`
fn vegOctDecode( u: f32, v: f32 ) -> vec3f {
	let x = ( u - v ) * 0.5; let z = ( u + v ) * 0.5;
	return normalize( vec3f( x, 1.0 - abs( x ) - abs( z ), z ) );
}
fn vegOctEncode( d: vec3f ) -> vec2f {
	let p = d / ( abs( d.x ) + abs( d.y ) + abs( d.z ) );
	return vec2f( p.x + p.z, p.z - p.x );
}
`,Np=class{constructor(e,t){this.groups=e,this.bakeMaterials=t;let n=0;for(let t of e)t.variantBase=n,n+=t.variants.length;this.variantCount=n;let i=n*6*kp,a=e=>{let t=new r({label:e,width:i,height:768,format:`rgba8unorm`,mips:!0,usage:[`sample`,`render`,`copyDst`,`copySrc`],sampler:`linearClamp`});return{texture:t,dispose:()=>t.destroy()}};this.rtA=a(`vegImpostorA`),this.rtB=a(`vegImpostorB`),this.depth=new r({label:`vegImpostorDepth`,width:i,height:768,format:`depth32float`,usage:[`render`]}),this.width=i,this.height=768,this.baked=!1}_frameMatrices(e,t){let n=[],r=e.radius,i=e.center;for(let a=0;a<6;a++)for(let o=0;o<6;o++){let s=Ap(-1+2*o/5,-1+2*a/5),{right:c,up:l}=jp(s),u=((e.variantBase+t)*6+o+.5)*2*r,d=(a+.5)*2*r,f=new Ie().set(c.x,c.y,c.z,-i.dot(c)+u,l.x,l.y,l.z,-i.dot(l)+d,s.x,s.y,s.z,-i.dot(s),0,0,0,1);n.push(f)}return n}bake(e=null){let t=performance.now(),n=e&&e.render&&e.collect?e:this._mr||=new ye,r=this.depth.view(),i=!0;for(let[e,t]of[[this.rtA,this.bakeMaterials.albedo],[this.rtB,this.bakeMaterials.normal]]){i=!0;let a=e.texture.view({dimension:`2d`,baseMipLevel:0,mipLevelCount:1});this.groups.forEach((e,o)=>{let s=e.radius,c=new j(0,this.variantCount*6*2*s,12*s,0,.1,6*s+10);c.position.set(0,0,3*s+2),c.lookAt(0,0,-1),c.updateMatrixWorld(),c.updateProjectionMatrix();let l=(this._blocks||=[])[o]||(this._blocks[o]=He(`vegImpostorBake`+o));qe(c,this.width,this.height,{block:l});let u=new b;e.variants.forEach((n,r)=>{let i=this._frameMatrices(e,r),a=new f(n,t,i.length);i.forEach((e,t)=>a.setMatrixAt(t,e)),a.frustumCulled=!1,u.add(a)}),u.updateMatrixWorld(!0),n.render(u,{camera:c,frameBlock:l,kind:`color`,label:`veg impostor bake`,colorViews:[a],colorFormats:[`rgba8unorm`],depthView:r,depthFormat:`depth32float`,clearColors:[i?[0,0,0,0]:null],clearDepth:0}),i=!1}),je(e.texture)}this.baked=!0,this.bakeMs=performance.now()-t}createMaterial({isGroup1:e,variantOf:t,colorOf:n,nearDist:r}){let[i,a]=this.groups,o=this.variantCount*6,s=(e,t)=>`select( ${Q(e)}, ${Q(t)}, g1Flag )`,c=`
	let g1Flag = ${e(`iDat`)};
	let R = ${s(i.radius,a.radius)};
	let Rh = ${s(i.rh,a.rh)};
	let Hv = ${s(i.hv,a.hv)};
	let Cy = ${s(i.center.y,a.center.y)};
	let vBase = ${s(i.variantBase,a.variantBase)};`,l=new Me({name:`veg-impostor`,side:`double`,modules:[Vf,bp],textures:{vegImpA:this.rtA.texture,vegImpB:this.rtB.texture},attributes:{iPos:`vec4f`,iDat:`vec4f`},varyings:{vImp:`vec4f`,vIPos4:`vec4f`,vIDat:`vec4f`},vertex:`
	let iPos = v.iPos;
	let iDat = v.iDat;
${c}
	let base = iPos.xyz;
	let sy = abs( iDat.y );
	// LOD window: from the near plant's hand-over distance to the fade-out, else collapsed
	let d = length( vegParams.camPos - base );
	let vis = select( 0.0, 1.0, d >= ( ${r(`g1Flag`)} ) * ( 1.0 - VEG_LOD_BAND / 2.0 ) && d < select( draw.params.w, ${Q(Op)}, g1Flag ) );
	// far away the forest is thinned out: fewer, proportionally larger crowns (grown about
	// the base) keep the canopy closed
	let thin = smoothstep( ${Q(Ep[0])}, ${Q(Ep[1])}, d );
	let keep = select( 1.0, 0.0, fract( iDat.w * 91.7 ) < thin * ${Q(Dp)} );
	let grow = thin * ${Q(1/Math.sqrt(.5)-1)} + 1.0;
	let s = iPos.w * grow;
	let C = base + vec3f( 0.0, Cy * s * sy, 0.0 );
	// sway of the whole crown (matches the near plants' trunk sway amplitude)
	let w = vegWindStrength();
	let g = vegGustAt( base.xz );
	let ph0 = iDat.w * 6.2832;
	let sway = ( w * w * 0.009 * ( g * 0.8 + 0.3 ) + sin( frame.time * 0.9 + ph0 ) * w * 0.0045 * ( g + 0.4 ) ) * iDat.z * 0.45;
	let swayV = vegWindDir3() * sway;
	let Cs = C + swayV;
	o.vImp = vec4f( swayV, s );
	o.vIPos4 = iPos;
	o.vIDat = iDat;
	let toCam = normalize( frame.cameraPos - Cs );
	let right = normalize( cross( VEG_UP, toCam ) + vec3f( 1e-4, 0.0, 0.0 ) );
	let up = cross( toCam, right );
	// quad fitted to the plant's projected extent: its horizontal radius across, from above
	// the crown disc, from the side the (stretched) height
	let k = s * vis * keep;
	let ty = abs( toCam.y );
	let halfW = Rh * k;
	let halfH = ( Hv * sy * sqrt( max( 1.0 - ty * ty, 0.0 ) ) + Rh * ty ) * k;
	let p = v.position;
	v.useWorld = true;
	v.worldPos = Cs + right * ( p.x * halfW ) + up * ( p.y * halfH );
	// (three: the geometry normal is left as is, +Z of the quad)
	v.worldNormal = v.normal;`,surface:`
	let iPos = in.vs.vIPos4;
	let iDat = in.vs.vIDat;
${c}
	let base = iPos.xyz;
	let si = in.vs.vImp.w;
	let sy = abs( iDat.y );
	let yaw = iDat.x;
	let cyw = cos( yaw ); let syw = sin( yaw );
	let C = base + vec3f( 0.0, Cy * si * sy, 0.0 ) + in.vs.vImp.xyz;
	// world -> plant-local (unstretched, centred): rotate by -yaw, divide by the scale
	let Ow = frame.cameraPos - C;
	let Dw = in.P - frame.cameraPos;
	let scl = vec3f( si, si * sy, si );
	let O = vec3f( Ow.x * cyw - Ow.z * syw, Ow.y, Ow.x * syw + Ow.z * cyw ) / scl;
	let D = vec3f( Dw.x * cyw - Dw.z * syw, Dw.y, Dw.x * syw + Dw.z * cyw ) / scl;
	let vdir = normalize( O );
	let vd = normalize( vec3f( vdir.x, max( vdir.y, 0.02 ), vdir.z ) );
	let gg = ( vegOctEncode( vd ) * 0.5 + 0.5 ) * ${Q(5)};
	let gi = floor( clamp( gg, vec2f( 0.0 ), vec2f( ${Q(4.9990000000000006)} ) ) );
	let fr = gg - gi;
	let upper = fr.x + fr.y > 1.0;
	// triangle of the cell containing g, barycentric weights
	let i0 = select( gi, gi + 1.0, upper );
	let i1 = select( gi + vec2f( 1.0, 0.0 ), gi + vec2f( 0.0, 1.0 ), upper );
	let i2 = select( gi + vec2f( 0.0, 1.0 ), gi + vec2f( 1.0, 0.0 ), upper );
	let w0 = select( 1.0 - fr.x - fr.y, fr.x + fr.y - 1.0, upper );
	let w1 = select( fr.x, 1.0 - fr.x, upper );
	let w2 = select( fr.y, 1.0 - fr.y, upper );
	let variant = vBase + ${t(`iDat.w`,`g1Flag`)};
	var vA = vec4f( 0.0 ); var vB = vec4f( 0.0 );
	// near: blend the three frames around the view direction; far: the dominant frame only
	let blend = length( vegParams.camPos - base ) < ${Q(Tp)};
	if ( blend ) {
		let s0 = vegImpSample( i0, O, D, variant, R );
		let s1 = vegImpSample( i1, O, D, variant, R );
		let s2 = vegImpSample( i2, O, D, variant, R );
		vA = s0[ 0 ] * w0 + s1[ 0 ] * w1 + s2[ 0 ] * w2;
		vB = s0[ 1 ] * w0 + s1[ 1 ] * w1 + s2[ 1 ] * w2;
	} else {
		let iMax = select( select( i2, i1, w1 >= w2 ), i0, w0 >= max( w1, w2 ) );
		let sm = vegImpSample( iMax, O, D, variant, R );
		vA = sm[ 0 ];
		vB = sm[ 1 ];
	}
	// cross-fade from the near geometry (incoming level of the band around nearDist)
	let nd = ${r(`g1Flag`)};
	let fade = smoothstep( nd * ( 1.0 - VEG_LOD_BAND / 2.0 ), nd * ( 1.0 + VEG_LOD_BAND / 2.0 ), length( vegParams.camPos - base ) );
	if ( ! ( vA.w > 0.42 && bayer4( in.pixel ) < fade ) ) { discard; }

	let cov = max( vA.w, 1e-3 );
	let bright = vA.x / cov; let leaf = vA.y / cov; let cr = vA.z / cov;
	// exposure (baked crown AO): the inside and underside of the crown in deep shade
	let ex = vB.w / cov;
	let albedo = ${n({seed:`iDat.w`,cr:`cr`,leaf:`leaf`,bright:`bright`,isGroup1:`g1Flag`})} * mix( 0.26, 1.0, ex * ex ) * ( bright * 0.6 + 0.7 );
	s.albedo = albedo;
	// B is written where A has coverage: un-premultiply the filtered edges by A's coverage
	let nl = vB.xyz / max( vA.w, 1e-3 ) * 2.0 - 1.0;
	// local -> world: inverse-transpose of the stretch, then the yaw rotation
	let ns = vec3f( nl.x, nl.y / sy, nl.z );
	let nw = normalize( vec3f( ns.x * cyw + ns.z * syw, ns.y, ns.z * cyw - ns.x * syw ) );
	s.normal = normalize( nw + in.V * 0.12 );
	s.roughness = 0.85;
	s.metalness = 0.0;
	s.specularIntensity = 0.12;
	// backlit crowns glow at the edges (light through the leaves), like the near canopy
	s.translucency = vegTranslucency( albedo, in.N, 0.35, in.P );`});return l.modules.push(new Vf.constructor({name:`vegImpostorSample`,deps:[Vf],code:Mp+`
fn vegImpSample( ij: vec2f, O: vec3f, D: vec3f, variant: f32, Rf: f32 ) -> array<vec4f, 2> {
	let d = vegOctDecode( ij.x / ${Q(5)} * 2.0 - 1.0, ij.y / ${Q(5)} * 2.0 - 1.0 );
	let right = normalize( cross( VEG_UP, d ) );
	let up = cross( d, right );
	let t = - dot( O, d ) / dot( D, d );
	let P = O + D * t;
	let a = dot( P, right ) / Rf; let b = dot( P, up ) / Rf;
	let cu = variant * ${Q(6)} + ij.x + ( a * 0.5 + 0.5 );
	let cv = ij.y + ( b * 0.5 + 0.5 );
	let inCell = abs( a ) < 1.0 && abs( b ) < 1.0;
	// render targets are stored top row first: flip v
	let st = vec2f( cu / ${Q(o)}, 1.0 - cv / ${Q(6)} );
	let k = select( 0.0, 1.0, inCell );
	return array<vec4f, 2>( textureSample( vegImpA, smpLinearClamp, st ) * k, textureSample( vegImpB, smpLinearClamp, st ) * k );
}
`})),l}};function Pp(){let e=new w;return e.setAttribute(`position`,new a([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),e.setAttribute(`normal`,new a([0,0,1,0,0,1,0,0,1,0,0,1],3)),e.setIndex([0,1,2,0,2,3]),e.boundingSphere=new Re(new B,1e7),e}var Fp=[{grid:4,leaves:6,width:.34},{grid:4,leaves:8,width:.2},{grid:3,leaves:6,width:.45},{grid:3,leaves:8,width:.22}],Ip=1024,Lp=`
struct VegRosette { d: f32, bright: f32, cell: f32 };
fn vegRosette( st: vec2f, G: f32, nLeaves: f32, width: f32, rot: f32 ) -> VegRosette {
	let cuv = st * G;
	let cell = floor( cuv );
	let h1 = vegHash12( cell + rot * 17.3 );
	let h2 = vegHash12( cell * 1.7 + rot * 31.1 + 5.2 );
	let h3 = vegHash12( cell * 2.3 + rot * 7.7 + 1.9 );
	// whorls of different sizes, off the cell centres; some cells stay empty (sky holes)
	let sc = mix( 0.62, 1.05, h2 ) * select( 1.0, 0.001, h3 < 0.2 );
	let off = vec2f( h1 - 0.5, h3 - 0.5 ) * 0.34;
	let p = ( fract( cuv ) - 0.5 - off ) * 2.0 / sc;
	let r = length( p );
	let ang = atan2( p.y, p.x ) + rot + h1 * 6.2832;
	let sector = ang * ( nLeaves / 6.2832 );
	let k = floor( sector + 0.5 );
	// irregular leaf spacing and lengths so clusters don't read as flowers
	let lr = vegHash12( vec2f( k, h1 * 13.7 ) );
	let jit = ( lr - 0.5 ) * 0.8;
	let L = mix( 0.5, 1.0, fract( lr * 7.13 ) );
	// each blade curves a little to one side (leaves, not a star)
	let curve = ( fract( lr * 3.31 ) - 0.5 ) * 0.9;
	let da = ( sector - k - jit ) * ( 6.2832 / nLeaves ) - curve * ( r / L ) * ( r / L ) * 0.35;
	let along = r * cos( da );
	let across = abs( r * sin( da ) );
	let x = along / L;
	let bx = clamp( ( x - 0.18 ) / 0.82, 0.0, 1.0 ); // blade after a short petiole
	// obovate (widest beyond the middle) with a short pointed tip
	let shape = pow( max( sin( pow( bx, 0.62 ) * 3.14159 ), 0.0 ), 0.8 ) * ( smoothstep( 1.0, 0.86, bx ) * 0.25 + 0.75 );
	let hw = shape * width * L;
	let inBlade = x > 0.16 && x < 1.0;
	let dBlade = select( -1.0, hw - across, inBlade );
	let dPet = select( -1.0, 0.012 - across, x < 0.2 );
	var o: VegRosette;
	o.d = max( dBlade, dPet );
	let vein = smoothstep( 0.03, 0.0, across ) * smoothstep( 0.05, 0.25, bx ) * smoothstep( 1.0, 0.7, bx );
	o.bright = ( ( h1 * 0.7 + lr * 0.3 ) * 0.22 + 0.88 ) * mix( 0.82, 1.08, bx ) * ( vein * 0.09 + 1.0 );
	o.cell = h1 * 0.7 + lr * 0.3;
	return o;
}
`,Rp=class{constructor(){this.texture=new r({label:`vegLeafClusters`,width:Ip,height:Ip,format:`rgba8unorm`,mips:!0,usage:[`sample`,`render`,`copyDst`,`copySrc`],sampler:`anisoRepeat`}),this.rt={dispose:()=>this.texture.destroy()},this.baked=!1;let e=this;this.module=new We({name:`vegLeafAtlas`,deps:[Vf],bindings:{vegLeafTex:{texture:()=>e.texture}},code:`
// sample tile ( 0..3 ) at card uv st -> ( coverage, bright, cell, 1 )
fn vegLeafSample( st: vec2f, tile: f32 ) -> vec4f {
	let tuv = ( vec2f( fract( tile * 0.5 ) * 2.0, floor( tile * 0.5 ) ) + clamp( st, vec2f( 0.004 ), vec2f( 0.996 ) ) ) * 0.5;
	return textureSample( vegLeafTex, smpAnisoRepeat, vec2f( tuv.x, 1.0 - tuv.y ) );
}
`})}bake(){let e=``;for(let t=0;t<4;t++){let n=Fp[t];e+=`\tif ( tid == ${t}.0 ) {\n`;for(let t=0;t<4;t++){let r=(t%2-.5)*zp*.5,i=(Math.floor(t/2)-.5)*zp*.5;e+=`\t\t{
			let q = local + vec2f( ${Q(r)}, ${Q(i)} );
			let A = vegRosette( q, ${Q(n.grid)}, ${Q(n.leaves)}, ${Q(n.width)}, 0.0 );
			let B = vegRosette( q + ${Q(.5/n.grid)}, ${Q(n.grid)}, ${Q(n.leaves)}, ${Q(n.width)}, 2.1 );
			let inA = A.d > 0.0; let inB = B.d > 0.0;
			if ( inA || inB ) {
				cov += 0.25;
				bright += select( B.bright, A.bright, inA ) * 0.25;
				cellR += select( B.cell, A.cell, inA ) * 0.25;
			}
		}\n`}e+=`	}
`}new me({label:`veg leaf atlas bake`,modules:[Vf],colorFormats:[`rgba8unorm`],code:Lp+`
fn fragment( in: FSIn ) -> vec4f {
	// three's quad uv: v up
	let st = vec2f( in.uv.x, 1.0 - in.uv.y );
	let tile = floor( st * 2.0 );
	let tid = tile.x + tile.y * 2.0;
	let local = fract( st * 2.0 );
	var cov = 0.0; var bright = 0.0; var cellR = 0.0;
${e}
	// colour channels are stored un-premultiplied (valid where covered)
	let inv = 1.0 / max( cov, 1e-3 );
	return vec4f( cov, bright * inv / 1.4, cellR * inv, 1.0 );
}
`}).render({colorViews:[this.texture],clear:[0,0,0,0]}),je(this.texture),this.baked=!0}},zp=1/(Ip/2),Bp=(e,t)=>`vegVariantOf( ${e}, ${t} )`;function Vp(e){if(!e)return{};let t=typeof e.getFootprints==`function`?e.getFootprints():[],n=[];for(let t of[e.path,...e.sidePaths||[]]){if(!t||!t.samples)continue;let e=[];for(let n=0;n<t.samples.length;n+=5)e.push([t.samples[n].p.x,t.samples[n].p.z]);let r=t.samples[t.samples.length-1];e.push([r.p.x,r.p.z]),n.push({points:e,width:t.width??1.8})}return{footprints:t,paths:n.length?n:null}}function Hp(e){let t=e.attributes.position,n=new B,r=1/0,i=-1/0;for(let e=0;e<t.count;e++)n.fromBufferAttribute(t,e),r=Math.min(r,n.y),i=Math.max(i,n.y);let a=new B(0,(r+i)*.5,0),o=0,s=0;for(let e=0;e<t.count;e++)n.fromBufferAttribute(t,e),o=Math.max(o,n.distanceTo(a)),s=Math.max(s,Math.hypot(n.x,n.z));return{center:a,radius:o*1.02,rh:s*1.03,hv:(i-r)*.5*1.03}}var Up=120,Wp=65,Gp=45,Kp=[120,140],qp=[85,105],Jp=[100,120],Yp=[2600,2800],Xp=class{constructor({scene:e,terrain:t,village:n=null}){this.scene=e,this.terrain=t,this.group=new ce,this.group.name=`Vegetation`,this.group.matrixAutoUpdate=!1;let r=performance.now(),i=new yd(t,Vp(n));this.site=i;let a=Td(i);this.records=a;let o=performance.now(),s=Ed(i);this.timings={scatter:o-r,mask:performance.now()-o};let c=_p();this.leafAtlas=new Rp;let l=Sp(this.leafAtlas);yp.value.set(Wp,Gp);let u=Qd(),d=$d(),f=xf(),p=Pf(),m=Nf(),h=Sf(),g=yf(),_=hf().geometry,v=gf().geometry,y=[],b=[];for(let e=0;e<3;e++)y.push(vf(_,_f,e*8));for(let e=0;e<2;e++)b.push(vf(v,_f,(3+e)*8));this.atlas=new Np([{variants:y,...Hp(_)},{variants:b,...Hp(v)}],Cp(this.leafAtlas));let x=this.atlas.createMaterial({isGroup1:e=>`${e}.y < 0.0`,variantOf:(e,t)=>Bp(e,t),colorOf:({seed:e,cr:t,leaf:n,bright:r,isGroup1:i})=>`${wp}( ${e}, ${t}, ${n}, ${r}, ${i} )`,nearDist:e=>`select( vegParams.canopyNear.x, vegParams.canopyNear.y, ${e} )`});this.materials=[c,l,x],this.types=[];let S=e=>{this.types.push(e);for(let t of e.meshes)this.group.add(t);return e};this.palms=S(new Fd(`palms`,a.palms,{nearRange:Up,margin:10,refreshDistance:6,farExcludeNear:!0,sortNear:!0,near:[{geometry:u.geometry,material:c,castShadow:!0,name:`veg-palm`}],far:{parts:[{geometry:d.geometry,material:c,name:`veg-palm-far`}],fade:Yp}}));let C=[...a.youngPalms.map(e=>({...e,seed:bf.YOUNG+e.seed*.999,qr:Kp[1]+10})),...a.ferns.map(e=>({...e,seed:bf.FERN+e.seed*.999,qr:Bf[1]+8}))],w=a.bananas.map(e=>({...e,H:.02,seed:(e.seed<.5?bf.BANANA:bf.BANANA_B)+e.seed*.999,qr:Jp[1]+10}));this.bananas=S(new Fd(`bananas`,w,{fade:Jp,margin:10,sortNear:!0,near:[{geometry:h.geometry,material:c,castShadow:!0,name:`veg-banana`}]})),this.understory=S(new Fd(`understory`,C,{fade:Kp,margin:10,sortNear:!0,near:[{geometry:f.geometry,material:c,castShadow:!1,name:`veg-understory`}]}));let T=a.monsteras.map(e=>({...e,seed:Mf.MONSTERA+e.seed*.999,qr:qp[1]+10}));this.monsteras=S(new Fd(`monsteras`,T,{fade:qp,margin:10,sortNear:!0,near:[{geometry:m.geometry,material:c,castShadow:!0,name:`veg-monstera`}]}));let E=[...a.elephantEars.map(e=>({...e,seed:Mf.ELEPHANT+e.seed*.999,qr:qp[1]+10})),...a.heliconias.map(e=>({...e,seed:Mf.HELICONIA+e.seed*.999,qr:qp[1]+10})),...a.strelitzias.map(e=>({...e,seed:Mf.STRELITZIA+e.seed*.999,qr:qp[1]+10}))];this.broadleaf=S(new Fd(`broadleaf`,E,{fade:qp,margin:10,sortNear:!0,near:[{geometry:p.geometry,material:c,castShadow:!0,name:`veg-broadleaf`}]}));let D=[...a.trees.map(e=>({...e,qr:75})),...a.shrubs.map(e=>({...e,qr:55}))];this.canopy=S(new Fd(`canopy`,D,{nearRange:Wp,margin:10,sortNear:!0,sortFar:!0,farRefresh:16,near:[{geometry:g.geometry,material:l,castShadow:!0,name:`veg-canopy`}],far:{parts:[{geometry:Pp(),material:x,name:`veg-canopy-far`}],fade:Yp}}));for(let e of[this.palms,this.understory,this.bananas,this.monsteras,this.broadleaf,this.canopy])for(let t of e.meshes)t.renderOrder=1;for(let e of this.canopy.far.meshes)e.renderOrder=2;this.renderer=!0,this.grass=new op({terrain:t,mask:s});for(let e of this.grass.meshes)this.group.add(e);this.geometryTriangles={palmNear:u.triangles,palmFar:d.triangles,understory:f.triangles,understoryPerKind:f.perKind,broadleaf:p.triangles,broadleafPerKind:p.perKind,monstera:m.triangles,bananas:h.triangles,canopy:g.triangles,tree:g.treeTriangles,shrub:g.shrubTriangles,impostor:2,grassNearPatch:this.grass.patchTris[0],grassMidPatch:this.grass.patchTris[1],grassFarPatch:this.grass.patchTris[2]},this.group.updateMatrixWorld(!0),e.add(this.group),this._camPos=new B,this.timings.total=performance.now()-r}update(e,t){if(this.renderer&&!this.atlas.baked){let e=performance.now();this.leafAtlas.bake(this.renderer),this.atlas.bake(this.renderer),this.timings.bake=performance.now()-e}t.updateMatrixWorld();let n=t.getWorldPosition(this._camPos);Lf.value.copy(n);let r=be.windDir.value,i=.7*be.windSpeed.value+1.5;Rf.value.x+=r.x*i*e,Rf.value.y+=r.y*i*e;let a=null,o=null,s=0,c=0;for(let e of this.types){let t=e.overdue(n);t>e.margin-e.refreshDistance?e.update(n,!0):t>s?(o=a,c=s,a=e,s=t):t>c&&(o=e,c=t)}a&&a.update(n,!0),o&&o.update(n,!0),this.grass.update(t)}refreshTerrain(){this.grass.heightTex.needsUpdate=!0}stats(){let e={},t=0,n=0;for(let r of this.types){let i={};for(let[e,a]of[[`near`,r.near],[`far`,r.far]])a&&(i[e]={instances:a.count,triangles:a.triangles,meshes:a.meshes.length},t+=a.triangles,a.count>0&&(n+=a.meshes.length));e[r.name]={total:r.inst.count,...i}}let r=this.grass;return e.grass={nearCells:r.levels[0].count,midCells:r.levels[1].count,farCells:r.levels[2].count,triangles:r.triangles},t+=r.triangles,n+=r.levels.filter(e=>e.count>0).length,{types:e,triangles:t,drawCalls:n,villagePalms:this.records.villagePalms,rules:gd}}dispose(){this.scene.remove(this.group);for(let e of this.types)for(let t of e.meshes)t.geometry.dispose();for(let e of this.materials)e.dispose();this.atlas.rtA.dispose(),this.leafAtlas.rt.dispose(),this.atlas.rtB.dispose(),this.atlas.depth.destroy(),this.grass.dispose()}};export{Fs as a,Pi as c,on as d,nn as f,tl as i,dn as l,tt as m,hd as n,Ss as o,Ot as p,qu as r,$o as s,Xp as t,un as u};