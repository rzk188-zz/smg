import{A as e,Dt as t,Hn as n,Nt as r,On as i,U as a,er as o,lt as s,nr as c,o as l,ot as u,pt as d,rt as f,s as p,tr as m}from"./three.core-C--5OK1a.js";import{t as h}from"./RoundedBoxGeometry-BApB8pYR.js";import{t as g}from"./BufferGeometryUtils-B-laGsQA.js";var _=`aWindW`,v=[1,1,0,-1,1,0,1,-1,0,-1,-1,0,1,0,1,-1,0,1,1,0,-1,-1,0,-1,0,1,1,0,-1,1,0,1,-1,0,-1,-1,1,1,0,0,-1,1,-1,1,0,0,-1,-1];function y(e,t,n,r=0){let i=(e|0)*374761393+(t|0)*668265263+(n|0)*2147483647+(r|0)*1274126177;return i=(i^i>>>13)*1274126177,i^=i>>>16,i>>>0}var b=e=>e*e*e*(e*(e*6-15)+10);function x(e,t,n,r,i,a,o){let s=(y(e,t,n,r)&15)*3;return v[s]*i+v[s+1]*a+v[s+2]*o}function S(e,t,n,r=0){let i=Math.floor(e),a=Math.floor(t),o=Math.floor(n),s=e-i,c=t-a,l=n-o,u=b(s),d=b(c),f=b(l),p=i+1,m=a+1,h=o+1,g=x(i,a,o,r,s,c,l),_=x(p,a,o,r,s-1,c,l),v=x(i,m,o,r,s,c-1,l),y=x(p,m,o,r,s-1,c-1,l),S=x(i,a,h,r,s,c,l-1),C=x(p,a,h,r,s-1,c,l-1),w=x(i,m,h,r,s,c-1,l-1),T=x(p,m,h,r,s-1,c-1,l-1),E=g+(_-g)*u,D=v+(y-v)*u,O=S+(C-S)*u,k=w+(T-w)*u,A=E+(D-E)*d;return(A+(O+(k-O)*d-A)*f)*.72+.5}function C(e,t,n,{octaves:r=4,freq:i=1,gain:a=.5,lacunarity:o=2.03,seed:s=0,ridged:c=!1}={}){let l=.5,u=i,d=0,f=0;for(let i=0;i<r;i++){let r=S(e*u,t*u,n*u,s+i*137);c&&(r=1-Math.abs(r*2-1)),d+=r*l,f+=l,l*=a,u*=o}return d/f}var w=e=>e<0?0:e>1?1:e,T=(e,t,n)=>e<t?t:e>n?n:e,E=(e,t,n)=>e+(t-e)*n;function D(e,t,n){let r=w((n-e)/(t-e||1e-6));return r*r*(3-2*r)}function O(e){e.attributes.normal||e.computeVertexNormals();let t=e.attributes.position.count;if(e.attributes.uv||e.setAttribute(`uv`,new l(new Float32Array(t*2),2)),!e.attributes.color){let n=new Float32Array(t*3).fill(1);e.setAttribute(`color`,new l(n,3))}return e.getAttribute(`aWindW`)||e.setAttribute(_,new l(new Float32Array(t),1)),e}var k=new Set([`stone`,`stoneWarm`,`stoneCold`,`marble`]),A={stoneRock:.26,stoneRockCold:.24,dirt:.42};function ee(e,t){let n=Math.max(.05,t);return 1/((k.has(e)?T(n*1.7,.38,.95):T(n*.75,.16,.46))/(A[e]??1))}function j(e,t=1){let n=e.index?e.toNonIndexed():e,r=n.attributes.position.array,i=n.attributes.position.count,a=new Float32Array(i*2);for(let e=0;e<i;e+=3){let n=e*3,i=n+3,o=n+6,s=r[i]-r[n],c=r[i+1]-r[n+1],l=r[i+2]-r[n+2],u=r[o]-r[n],d=r[o+1]-r[n+1],f=r[o+2]-r[n+2],p=c*f-l*d,m=l*u-s*f,h=s*d-c*u,g=Math.abs(p),_=Math.abs(m),v=Math.abs(h),y=0,b=2;g>=_&&g>=v?(y=2,b=1):v>=g&&v>=_&&(y=0,b=1);for(let n=0;n<3;n++){let i=(e+n)*3;a[(e+n)*2]=r[i+y]*t,a[(e+n)*2+1]=r[i+b]*t}}return n.setAttribute(`uv`,new l(a,2)),n}function te(e,t){O(e);let n=e.attributes.position.array,r=e.attributes.normal.array,i=e.attributes.color.array,a=[1,1,1];for(let o=0,s=e.attributes.position.count;o<s;o++){let e=o*3;a[0]=1,a[1]=1,a[2]=1,t(n[e],n[e+1],n[e+2],r[e],r[e+1],r[e+2],a,o),i[e]*=a[0],i[e+1]*=a[1],i[e+2]*=a[2]}return e.attributes.color.needsUpdate=!0,e}function M(e,t){O(e);let n=e.attributes.position.array,r=e.getAttribute(_).array;for(let i=0,a=e.attributes.position.count;i<a;i++){let e=i*3;r[i]=w(t(n[e],n[e+1],n[e+2],i))}return e.getAttribute(_).needsUpdate=!0,e}function ne(e,{seed:t=1,base:n=.42,baseH:r=.35,cavity:i=.35,blotch:a=.2,blotchFreq:o=1.6,moss:s=0,mossColor:c=[.42,.55,.3],mossDir:l=[0,1,0],dust:u=0,dustColor:d=[1.18,1.14,1.06],tint:f=null,grain:p=0,grainFreq:m=26}={}){O(e),e.computeBoundingBox();let h=e.boundingBox,g=h.min.y,_=Math.max(.001,h.max.y-g),v=(h.min.x+h.max.x)*.5,y=(h.min.z+h.max.z)*.5,b=l;return te(e,(e,l,h,x,S,T,O)=>{let k=1-n*(1-D(0,r,(l-g)/_)),A=w(-S),ee=w(-(x*(e-v)+T*(h-y))*2.2);k*=1-i*(A*.75+ee*.35);let j=C(e*o,l*o*.8,h*o,{octaves:3,seed:t,gain:.55});if(k*=1+(j-.5)*2*a,p>0){let n=C(e*m,l*m,h*m,{octaves:2,seed:t+907,gain:.5});k*=1+(n-.5)*2*p}if(O[0]=k,O[1]=k,O[2]=k,s>0){let e=w(x*b[0]+S*b[1]+T*b[2]),t=w(e*e*s*D(.42,.66,j)*2.4);O[0]=E(O[0],c[0]*k,t),O[1]=E(O[1],c[1]*k,t),O[2]=E(O[2],c[2]*k,t)}if(u>0){let e=w(S),t=w(e*e*u*(.35+.65*j));O[0]=E(O[0],d[0]*k,t),O[1]=E(O[1],d[1]*k,t),O[2]=E(O[2],d[2]*k,t)}f&&(O[0]*=f[0],O[1]*=f[1],O[2]*=f[2])})}function N(n,{pos:r,quat:i,euler:a,scale:o,rotY:s}={}){let c=new u,l=new t;i?l.copy(i):a?l.setFromEuler(a.isEuler?a:new e(a[0],a[1],a[2])):s&&l.setFromAxisAngle(re,s);let d=typeof o==`number`?ie.set(o,o,o):o?o.isVector3?o:ie.fromArray(o):oe,f=r?r.isVector3?r:ae.fromArray(r):se;return c.compose(f,l,d),n.applyMatrix4(c),n}var re=new m(0,1,0),ie=new m,ae=new m,oe=new m(1,1,1),se=new m;function P(e){let t=e.filter(Boolean).map(e=>O(e.index?e.toNonIndexed():e));if(t.length===0)return null;if(t.length===1)return t[0];let n=g(t,!1);for(let e of t)e!==n&&e.dispose();return n??t[0]}function ce(e){return O(e),e.computeBoundingBox(),e.computeBoundingSphere(),e}function le(e){return e.index?e.index.count/3:e.attributes.position.count/3}function F(e,t={}){let n=Math.max(3,t.radial??7),r=t.uTile??1,i=t.lobes??3,a=t.lobeAmt??.16,o=t.seed??1,s=e.length;if(s<2)return null;let c=[],u=[],d=[],f=new m,h=new m;new m;for(let t=0;t<s;t++){let n=e[Math.max(0,t-1)],r=e[Math.min(s-1,t+1)];f.set(r.x-n.x,r.y-n.y,r.z-n.z),f.lengthSq()<1e-12&&f.set(0,1,0),f.normalize(),c.push(f.clone())}{let e=c[0],t=Math.abs(e.x)<.8?new m(1,0,0):new m(0,0,1);h.copy(t).sub(e.clone().multiplyScalar(e.dot(t))).normalize(),u.push(h.clone()),d.push(new m().crossVectors(e,h).normalize())}for(let e=1;e<s;e++){let t=c[e-1],n=c[e],r=new m().crossVectors(t,n),i=u[e-1].clone();if(r.lengthSq()>1e-12){r.normalize();let e=Math.acos(T(t.dot(n),-1,1));i.applyAxisAngle(r,e)}i.sub(n.clone().multiplyScalar(n.dot(i))),i.lengthSq()<1e-10&&i.set(1,0,0).sub(n.clone().multiplyScalar(n.x)),i.normalize(),u.push(i),d.push(new m().crossVectors(n,i).normalize())}let g=new Float64Array(s);for(let t=1;t<s;t++){let n=e[t-1],r=e[t];g[t]=g[t-1]+Math.hypot(r.x-n.x,r.y-n.y,r.z-n.z)}let _=s,v=n+1,y=_*v,b=new Float32Array(y*3),x=new Float32Array(y*2),C=[],w=1/Math.max(1e-4,r);for(let t=0;t<_;t++){let r=e[t],s=u[t],c=d[t],l=Math.max(w,Math.round(2*Math.PI*Math.max(.01,r.r)/w)*w);for(let e=0;e<=n;e++){let u=e/n*Math.PI*2,d=1+Math.sin(u*i+(r.lobe??0))*a+(S(Math.cos(u)*1.7,Math.sin(u)*1.7,t*.42,o)-.5)*a*1.3,f=Math.max(.002,r.r*d),p=(t*v+e)*3;b[p]=r.x+(s.x*Math.cos(u)+c.x*Math.sin(u))*f,b[p+1]=r.y+(s.y*Math.cos(u)+c.y*Math.sin(u))*f,b[p+2]=r.z+(s.z*Math.cos(u)+c.z*Math.sin(u))*f;let m=(t*v+e)*2;x[m]=e/n*l,x[m+1]=g[t]}}for(let e=0;e<_-1;e++)for(let t=0;t<n;t++){let n=e*v+t,r=n+1,i=n+v,a=i+1;C.push(n,i,r,r,i,a)}let E=new p;if(E.setAttribute(`position`,new l(b,3)),E.setAttribute(`uv`,new l(x,2)),E.setIndex(C),E.computeVertexNormals(),t.capEnd!==!1){let r=[];if(t.capEnd!==`start`&&r.push(_-1),t.closeStart&&r.push(0),r.length){let t=ue(E,e,r,n,v);if(t)return t}}return E}function ue(e,t,n,r,i){let a=e.attributes.position.array,o=e.attributes.uv.array,s=Array.from(e.index.array),c=e.attributes.position.count,u=[],d=[],f=c;for(let e of n){let n=t[e];u.push(n.x,n.y,n.z),d.push(0,0);let a=f++,o=e*i;for(let t=0;t<r;t++)e===0?s.push(a,o+t,o+t+1):s.push(a,o+t+1,o+t)}let m=new Float32Array(a.length+u.length);m.set(a),m.set(u,a.length);let h=new Float32Array(o.length+d.length);h.set(o),h.set(d,o.length);let g=new p;return g.setAttribute(`position`,new l(m,3)),g.setAttribute(`uv`,new l(h,2)),g.setIndex(s),g.computeVertexNormals(),e.dispose(),g}function de({detail:e=2,radius:t=1,seed:n=1,warp:r=.34,warpFreq:i=1.35,squash:o=[1,.72,1],flatten:s=.28,chip:c=.13,uTile:l=.625,shear:u=.12}={}){let d=new a(t,e),f=d.attributes.position.array,p=d.attributes.position.count;for(let e=0;e<p;e++){let a=e*3,s=f[a],l=f[a+1],d=f[a+2],p=Math.hypot(s,l,d)||1,m=s/p,h=l/p,g=d/p,_=i/t,v=C(m*1.05*t*_,h*1.05*t*_,g*1.05*t*_,{octaves:3,seed:n,gain:.52})-.5,y=C(m*3.1*t*_+11,h*3.1*t*_,g*3.1*t*_,{octaves:3,seed:n+71,gain:.5,ridged:!0})-.5,b=S(m*9.5*t*_,h*9.5*t*_,g*9.5*t*_,n+211)-.5,x=p*(1+v*r*2+y*r*.85+b*c);s=m*x,l=h*x,d=g*x,s*=o[0],l*=o[1],d*=o[2],s+=l*u,d-=l*u*.6,f[a]=s,f[a+1]=l,f[a+2]=d}d.computeBoundingBox();let m=d.boundingBox.min.y,h=m+(d.boundingBox.max.y-m)*s;for(let e=0;e<p;e++){let t=e*3+1;if(f[t]<h){let e=D(m,h,f[t]);f[t]=E(h-(h-m)*.14,h,e)}}d.computeVertexNormals();let g=j(d,l);return g!==d&&d.dispose(),g}function fe({w:e=1,h:t=.4,d:n=.8,seed:r=1,seg:i=2,rough:a=.28,uTile:o=.625,bevel:s=.05,fine:c=0,fineCycles:l=7}={}){let u=new h(e,t,n,i,Math.min(s,Math.min(e,t,n)*.32)),d=u.attributes.position.array,f=l/Math.max(.05,Math.max(e,t,n));for(let i=0,o=u.attributes.position.count;i<o;i++){let o=i*3,s=d[o],l=d[o+1],u=d[o+2],p=2.1,m=C(s*p+3,l*p,u*p,{octaves:3,seed:r,gain:.5})-.5,h=C(s*p*2.6,l*p*2.6+7,u*p*2.6,{octaves:2,seed:r+41,gain:.5})-.5,g=(m*.75+h*.35)*a;if(d[o]=s*(1+g),d[o+1]=l*(1+g*1.25),d[o+2]=u*(1+g),c>0){let i=(C(s*f+11,l*f,u*f,{octaves:2,seed:r+613,gain:.5})-.5+(C(s*f*2.7,l*f*2.7+3,u*f*2.7,{octaves:2,seed:r+811,gain:.5})-.5)*.45)*c*2,a=Math.abs(s)/(e*.5+1e-6),p=Math.abs(l)/(t*.5+1e-6),m=Math.abs(u)/(n*.5+1e-6);a>=p&&a>=m?d[o]+=Math.sign(s||1)*i:p>=m?d[o+1]+=Math.sign(l||1)*i:d[o+2]+=Math.sign(u||1)*i}}u.computeVertexNormals();let p=j(u,o);return p!==u&&u.dispose(),p}function pe(e,t,n,{bevel:r=.02,seg:i=1,uTile:a=.625}={}){let o=Math.max(.004,Math.min(r,Math.min(e,t,n)*.32)),s=new h(e,t,n,i,o),c=j(s,a);return c!==s&&s.dispose(),c}function I(e,{seg:t=16,uTile:n=.625,seed:r=3,lobeAmt:i=.02,lobes:a=5,capTop:o=!1,capBottom:s=!1}={}){let c=e.length,u=t+1,d=c*u,f=new Float32Array(d*3),m=new Float32Array(d*2),h=[],g=1/Math.max(1e-4,n),_=0,v=new Float64Array(c);for(let t=1;t<c;t++)_+=Math.hypot(e[t][0]-e[t-1][0],e[t][1]-e[t-1][1]),v[t]=_;for(let n=0;n<c;n++){let[o,s]=e[n],c=Math.max(g,Math.round(2*Math.PI*Math.max(.02,o)/g)*g);for(let e=0;e<=t;e++){let l=e/t*Math.PI*2,d=o*(1+Math.sin(l*a+n*.21)*i+(S(Math.cos(l)*2,Math.sin(l)*2,n*.5,r)-.5)*i*1.5),p=(n*u+e)*3;f[p]=Math.cos(l)*d,f[p+1]=s,f[p+2]=Math.sin(l)*d;let h=(n*u+e)*2;m[h]=e/t*c,m[h+1]=v[n]}}for(let e=0;e<c-1;e++)for(let n=0;n<t;n++){let t=e*u+n,r=t+1,i=t+u,a=i+1;h.push(t,i,r,r,i,a)}let y=new p;y.setAttribute(`position`,new l(f,3)),y.setAttribute(`uv`,new l(m,2)),y.setIndex(h),y.computeVertexNormals();let b=[];if(o&&b.push({ring:c-1,flip:!1}),s&&b.push({ring:0,flip:!0}),!b.length)return y;let x=y.attributes.position.array,C=y.attributes.uv.array,w=Array.from(y.index.array),T=[],E=[],D=y.attributes.position.count;for(let n of b){let r=e[n.ring][1];T.push(0,r,0),E.push(0,r);let i=D++,a=n.ring*u;for(let e=0;e<t;e++)n.flip?w.push(i,a+e,a+e+1):w.push(i,a+e+1,a+e)}let O=new Float32Array(x.length+T.length);O.set(x),O.set(T,x.length);let k=new Float32Array(C.length+E.length);k.set(C),k.set(E,C.length);let A=new p;return A.setAttribute(`position`,new l(O,3)),A.setAttribute(`uv`,new l(k,2)),A.setIndex(w),A.computeVertexNormals(),y.dispose(),A}function me({w:e=.9,h:t=1.9,segX:n=8,segY:r=14,sag:i=.16,fold:a=.05,foldFreq:o=2.6,taper:s=.1,seed:c=5,uTile:u=3,tatter:d=.16}={}){let f=n+1,m=r+1,h=new Float32Array(f*m*3),g=new Float32Array(f*m*2),_=[];for(let l=0;l<m;l++){let u=l/r,p=d>0?(C(u*4,.3,1.7,{octaves:2,seed:c+5})-.5)*2*d:0;for(let r=0;r<f;r++){let m=r/n,_=(m-.5)*e*(1-s*u),v=-u*t*(1+(m-.5)*p*.3)-(d>0?Math.max(0,p)*t*.06:0),y=(Math.cosh((m-.5)*2.2)-1)*-i*(.25+.75*u),b=Math.sin(m*Math.PI*o+u*1.4+c)*a*(.2+.8*u)+(C(m*3.2,u*2.4,c*.7,{octaves:3,seed:c})-.5)*a*1.1,x=(l*f+r)*3;h[x]=_,h[x+1]=v,h[x+2]=y+b;let S=(l*f+r)*2;g[S]=m*e,g[S+1]=u*t}}for(let e=0;e<r;e++)for(let t=0;t<n;t++){let n=e*f+t,r=n+1,i=n+f,a=i+1;_.push(n,i,r,r,i,a)}let v=new p;return v.setAttribute(`position`,new l(h,3)),v.setAttribute(`uv`,new l(g,2)),v.setIndex(_),v.computeVertexNormals(),M(v,(e,n)=>w(-n/t)),v}function he({end:e=[0,-1.6,0],links:r=9,linkR:i=.035,wire:a=.011,slack:o=.18,seed:s=7}={}){let c=[],l=e[0],u=e[1],d=e[2],f=new n(i,a,5,9);for(let e=0;e<r;e++){let n=(e+.5)/r,i=-Math.sin(n*Math.PI)*o,a=(S(e*.7,s*.3,1.1,s)-.5)*.03,p=f.clone(),h=new m(l,u,d).normalize(),g=new t().setFromUnitVectors(new m(0,0,1),h);e&1&&g.multiply(new t().setFromAxisAngle(new m(0,0,1),Math.PI/2)),N(p,{pos:[l*n+a,u*n+i,d*n+a*.7],quat:g}),c.push(j(p,3)),p!==c[c.length-1]&&p.dispose()}f.dispose();let p=P(c);return p&&M(p,(e,t)=>w(-t/Math.max(.2,Math.abs(u)))*.8),p}function ge({h:e=.22,r:t=.055,rings:n=7,seg:r=7}={}){let i=r+1,a=new Float32Array(n*i*3),o=new Float32Array(n*i),s=[];for(let s=0;s<n;s++){let c=s/(n-1),l=t*Math.sin(c**.55*Math.PI*.94)*(1-c*.15)+t*.06*(1-c),u=c*e;for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,n=(s*i+e)*3;a[n]=Math.cos(t)*l,a[n+1]=u,a[n+2]=Math.sin(t)*l,o[s*i+e]=c}}for(let e=0;e<n-1;e++)for(let t=0;t<r;t++){let n=e*i+t,r=n+1,a=n+i,o=a+1;s.push(n,a,r,r,a,o)}let c=new p;return c.setAttribute(`position`,new l(a,3)),c.setAttribute(`aH`,new l(o,1)),c.setIndex(s),c.computeVertexNormals(),c}function _e({seg:e=14,rings:t=3,dome:n=.06,seed:r=11}={}){let i=[],a=[],o=[];i.push(0,n,0),a.push(.5,.5);for(let o=1;o<=t;o++){let s=o/t;for(let t=0;t<e;t++){let c=t/e*Math.PI*2,l=s*(1+(S(Math.cos(c)*2.3,Math.sin(c)*2.3,o*.9,r)-.5)*.34);i.push(Math.cos(c)*l,n*(1-s*s),Math.sin(c)*l),a.push(.5+Math.cos(c)*s*.5,.5+Math.sin(c)*s*.5)}}for(let t=0;t<e;t++)o.push(0,1+(t+1)%e,1+t);for(let n=1;n<t;n++){let t=1+(n-1)*e,r=1+n*e;for(let n=0;n<e;n++){let i=(n+1)%e;o.push(t+n,r+i,r+n,t+n,t+i,r+i)}}let s=new p;return s.setAttribute(`position`,new l(new Float32Array(i),3)),s.setAttribute(`uv`,new l(new Float32Array(a),2)),s.setIndex(o),s.computeVertexNormals(),s}function ve({count:e=7,h:t=.42,w:n=.028,spread:r=.11,bend:i=.42,rand:a,segs:o=4,hVar:s=.45,twist:c=.5,uPeriod:u=.55,ribs:d=4}={}){let f=a,m=[],h=[],g=[],v=[],y=u/d,b=0;for(let a=0;a<e;a++){let e=f()*Math.PI*2,l=f()**.65*r,u=Math.cos(e)*l,p=Math.sin(e)*l,_=t*(1-s*.5+f()*s),x=n*(.7+f()*.6),S=e+(f()-.5)*1.4,C=Math.cos(S),w=Math.sin(S),T=i*(.5+f()),E=(f()-.5)*c,D=y*((a+(f()*d|0))%d);for(let e=0;e<=o;e++){let t=e/o,n=1-t*t*.92,r=_*t,i=T*t*t*_,a=u+C*i,s=p+w*i;-T*2*t*_;let c=t*t*_*.06,l=x*n*.5,d=-w*Math.cos(E*t)+0*Math.sin(E*t),f=C*Math.cos(E*t),g=Math.sin(E*t)*l;m.push(a-d*l,r-c-g,s-f*l),m.push(a+d*l,r-c+g,s+f*l),h.push(D,t*_,D+y*.92,t*_);let b=t**1.35;v.push(b,b)}for(let e=0;e<o;e++){let t=b+e*2,n=t+1,r=t+2,i=t+3;g.push(t,r,n,n,r,i)}b+=(o+1)*2}let x=new p;return x.setAttribute(`position`,new l(new Float32Array(m),3)),x.setAttribute(`uv`,new l(new Float32Array(h),2)),x.setAttribute(_,new l(new Float32Array(v),1)),x.setIndex(g),x.computeVertexNormals(),x}function ye({rand:e,height:t=5.2,baseR:n=.24,depth:r=4,splits:i=2,seed:a=3,taper:o=.62,gnarl:s=.55,radialBase:c=8,uTile:l=1.15,droop:u=.1}={}){let d=e,f=[],p=[],h=130,g=(e,t,n,_,v)=>{if(v>r||h--<=0||_<.012)return;let y=Math.max(3,7-v),b=[],x=e.clone(),C=t.clone().normalize(),w=new m(-C.z,0,C.x);w.lengthSq()<1e-6&&w.set(1,0,0),w.normalize();let T=w.clone().applyAxisAngle(C,d()*Math.PI*2),E=(.25+d()*.75)*s/Math.max(1,v*.6);for(let e=0;e<=y;e++){let t=e/y;if(b.push({x:x.x,y:x.y,z:x.z,r:_*(1-t*(1-o))*(1+(S(x.x*3,x.y*3,x.z*3,a+v)-.5)*.34),lobe:(S(x.x,x.y*.7,x.z,a+17)-.5)*6}),e===y)break;let i=n/y;C.applyAxisAngle(T,E*i*(.6+.8*d())),C.y-=u*i*(v/Math.max(1,r)),C.normalize(),x.addScaledVector(C,i)}let D=F(b,{radial:Math.max(4,c-v*2),uTile:l,lobes:3+(v&1),lobeAmt:.15+.06*v,seed:a+v*13,closeStart:v===0});if(D&&f.push(D),p.push({x:x.x,y:x.y,z:x.z,r:_*o,level:v}),v===r)return;let O=v===0?i+1:d()<.72?i:i+1;for(let e=0;e<O;e++){let t=e/O*Math.PI*2+d()*1.5,r=(.42+d()*.55)*(v===0?.72:1),i=C.clone(),a=new m(Math.cos(t),0,Math.sin(t));a.sub(i.clone().multiplyScalar(a.dot(i))),a.lengthSq()<1e-6&&a.set(1,0,0),a.normalize(),i.applyAxisAngle(a,r).normalize(),g(x.clone(),i,n*(.54+d()*.24),_*o*(.72+d()*.2),v+1)}},_=n*1.9,v=I([[_,-.16],[_*.86,.02],[n*1.22,.2],[n*1.05,.42]],{seg:9,uTile:l,seed:a+3,lobeAmt:.19,lobes:5});f.push(v);for(let e=0;e<5;e++){let t=e/5*Math.PI*2+d()*.7,r=.4+d()*.5,i=[];for(let e=0;e<=3;e++){let a=e/3;i.push({x:Math.cos(t)*r*a,y:.34*(1-a)*(1-a)-.05*a,z:Math.sin(t)*r*a,r:n*.42*(1-a*.8)})}let o=F(i,{radial:5,uTile:l,lobes:3,lobeAmt:.2,seed:a+e});o&&f.push(o)}return g(new m(0,.34,0),new m((d()-.5)*.22,1,(d()-.5)*.22),t*.42,n,0),{geo:P(f),tips:p}}function L(e,t,n){let r=t.size,i=Math.max(16,r>>2),a=Math.max(8,Math.round(r/11)),o=e.field(r,2,(t,r)=>e.perlinT(t*a,r*a,a,a,n+7)),s=1/r;for(let t=0,a=0;t<r;t++){let c=(t+.5)*s*i;for(let t=0;t<r;t++,a++)o[a]=e.perlinT((t+.5)*s*i,c,i,i,n)*.58+o[a]*.42}return o}function R(e,t,n){let r=t.size,i=new Float32Array(r*r);for(let t=0,a=0;t<r;t++)for(let o=0;o<r;o++,a++)i[a]=e.hash2(o,t,n);return i}function z(e,t,n,r,i,a,o,s,c,l,u=3){return e.fbmT((r*t+i*n)*s,(a*t+o*n)*c,s,c,u,.5,l)}function be(e,t){let n=e.size,r=e.seed,i=e.params,{clamp01:a,smoothstep:o,lerp:s,fbmT:c,warpT:l,worleyT4:u,WK:d,WP:f,field:p,FBM_RIDGED:m}=t;i.normalStrength=1.35,i.aoStrength=1.2,i.cavity1=1.35,i.cavity2=1.3,i.grimeAmount=.85,i.grimeColor=[.052,.05,.04],i.grimeRough=.97,i.grimeCavity=1,i.roughMin=.44,i.displacement=.1,i.cavityTint=.34;let h=p(n,2,(e,t)=>(l(e*9,t*3,9,3,r+11,.42,3),c(f.x,f.y,9,3,5,.5,r+13,m))),[g,_]=t.fieldN(n,2,2,(e,n,i)=>{l(e*6,n*3,6,3,r+23,.35,3),u(f.x/6*11,f.y/3*5,11,5,r+29),i[0]=d.edge,i[1]=t.hash2(d.cx,d.cy,r+31)}),v=p(n,2,(e,n)=>z(t,e,n,0,1,1,0,5,170,r+43,3)),y=p(n,4,(e,t)=>c(e*3,t*3,3,3,4,.55,r+59)),b=p(n,4,(e,t)=>(l(e*5,t*5,5,5,r+71,.7,3),c(f.x,f.y,5,5,4,.6,r+73))),x=L(t,e,r+89),S=R(t,e,r+97);for(let t=0;t<e.n;t++){let n=h[t],r=a((1-n)**2.1*1.45),i=o(.18,.02,g[t]),c=o(.74,.93,y[t]),l=v[t]-.5,u=.5+(_[t]-.5)*.9,d=.62-r*.34-i*.12+(n-.5)*.1+l*.045+(x[t]-.5)*.028+(S[t]-.5)*.008+c*.1,f=s(.088,.132,u)+l*.02,p=s(.074,.108,u)+l*.016,m=s(.058,.082,u)+l*.011,C=.86-l*.05+(x[t]-.5)*.09,w=r*.72;f*=1-w*.62,p*=1-w*.66,m*=1-w*.68,C+=w*.09;let T=a((1-r)*o(.4,.78,y[t])*.8);f=s(f,.152,T*.5),p=s(p,.146,T*.5),m=s(m,.134,T*.5);let E=a(o(.56,.8,b[t])*(.35+.65*r)*1.25);f=s(f,.108,E),p=s(p,.126,E),m=s(m,.096,E),C=s(C,.95,E),d+=E*.012,e.h[t]=d,e.cr[t]=f,e.cg[t]=p,e.cb[t]=m,e.rg[t]=a(C),e.mt[t]=0,e.gm[t]=a(.5+r*.5)}}function xe(e,t){let n=e.size,r=e.seed,i=e.params,{clamp01:a,smoothstep:o,lerp:s,fbmT:c,field:l,warpT:u,WP:d}=t;i.normalStrength=.8,i.aoStrength=.95,i.cavity1=1.1,i.cavity2=.85,i.grimeAmount=.42,i.grimeColor=[.055,.05,.032],i.grimeRough=.96,i.roughMin=.5,i.displacement=.02,i.cavityTint=.2;let f=l(n,2,e=>{let n=t.frac(e*4);return Math.abs(n*2-1)}),p=l(n,2,(e,n)=>z(t,e,n,0,1,1,0,4,190,r+17,3)),m=l(n,4,(e,t)=>(u(e*5,t*4,5,4,r+23,.6,3),c(d.x,d.y,5,4,4,.6,r+29))),h=l(n,4,(e,t)=>c(e*3,t*7,3,7,4,.6,r+37)),g=L(t,e,r+43),_=R(t,e,r+53);for(let t=0;t<e.n;t++){let n=f[t],r=1-o(0,.22,n),i=p[t]-.5,c=o(.34,.82,h[t]),l=o(.55,.85,m[t]);e.h[t]=.6+(.5-r)*.06+i*.03+(g[t]-.5)*.018+(_[t]-.5)*.006;let u=.096,d=.112,v=.056;u=s(u,.185,c),d=s(d,.158,c),v=s(v,.078,c),u=s(u,.116,l*.8),d=s(d,.082,l*.8),v=s(v,.052,l*.8);let y=1-r*.4+i*.16;u*=y,d*=y,v*=y,e.cr[t]=a(u),e.cg[t]=a(d),e.cb[t]=a(v),e.rg[t]=a(.72+c*.16-i*.08+(g[t]-.5)*.08),e.mt[t]=0,e.gm[t]=a(.35+r*.4)}}function Se(e,t){let n=e.size,r=e.seed,i=e.params,{clamp01:a,smoothstep:o,fbmT:s,field:c,warpT:l,worleyT4:u,WK:d,WP:f,FBM_RIDGED:p}=t;i.normalStrength=1.15,i.aoStrength=1.1,i.cavity1=1.25,i.cavity2=1.15,i.grimeAmount=.25,i.grimeColor=[.02,.019,.018],i.grimeRough=.98,i.roughMin=.5,i.displacement=.06,i.cavityTint=.3;let m=c(n,2,(e,t)=>(u(e*9,t*9,9,9,r+7),d.f1)),h=c(n,2,(e,t)=>(l(e*6,t*6,6,6,r+11,.6,3),s(f.x,f.y,6,6,5,.5,r+13,p))),g=c(n,4,(e,t)=>s(e*3,t*3,3,3,4,.6,r+19)),_=L(t,e,r+23),v=e.emissive();for(let t=0;t<e.n;t++){let n=o(.42,.02,m[t]),r=a((1-h[t])**2.4*1.6),i=a(r*(.35+.9*g[t])*1.25-.06);e.h[t]=.58+n*.12-r*.22+(_[t]-.5)*.03;let s=.026+(_[t]-.5)*.012+n*.012;e.cr[t]=s*1.28+i*.09,e.cg[t]=s*1.02+i*.035,e.cb[t]=s*.9,e.rg[t]=a(.82-i*.24+(_[t]-.5)*.1),e.mt[t]=0,e.gm[t]=.2;let c=i**2.3,l=t*3;v[l]=c*2.9,v[l+1]=c*c*.95,v[l+2]=c*c*c*.2}}function Ce(e){let t=e.assets;if(!t||typeof t.register!=`function`)return!1;try{return t.register(`propbark`,be),t.register(`propfoliage`,xe),t.register(`propcoal`,Se),t.registerMaterial?.(`propbark`,{normalScale:1.1,envMapIntensity:.75,aoMapIntensity:1.1}),t.registerMaterial?.(`propfoliage`,{normalScale:.8,envMapIntensity:.6,aoMapIntensity:1}),t.registerMaterial?.(`propcoal`,{normalScale:1,envMapIntensity:.5,aoMapIntensity:1,props:{emissiveIntensity:1.5}}),!0}catch(e){return console.warn(`[props] custom kinds unavailable —`,e),!1}}var B=`
attribute vec4 aJit;
varying float vPropRough;
varying vec3 vPropW;
varying float vPropSeed;
varying float vPropUp;
uniform vec4 uPropWind;
uniform vec2 uPropWindDir;
#ifdef NONA_PROP_WIND
attribute float aWindW;
#endif
`,V=`
	vPropRough = aJit.x;
	vPropSeed = aJit.w;
	/*
	 * WORLD-UP FACING, for the dust layer in FRAG_DUST.
	 *
	 * Uses the raw "normal" attribute rather than objectNormal: this same body is
	 * injected into the depth material, whose vertex stage only defines
	 * objectNormal under USE_DISPLACEMENTMAP — reading it there fails to link and
	 * every prop silently stops casting a shadow. "normal" is in three's default
	 * vertex attribute prefix for every non-raw material, so it is always there.
	 * Interpolating a single float and reading .y costs one varying slot; doing it
	 * per-vertex (rather than from the mapped normal in the fragment stage) is also
	 * what we want, because dust accumulates by macro orientation, not by grain.
	 */
	{
		vec3 sctN = normal;
		#ifdef USE_INSTANCING
			sctN = mat3( instanceMatrix ) * sctN;
		#endif
		vPropUp = normalize( mat3( modelMatrix ) * sctN ).y;
	}
	/*
	 * PER-INSTANCE SCULPT.
	 *
	 * Instancing shares one vertex buffer, so without this every copy of a
	 * rubble heap is geometrically CONGRUENT — identical silhouette, identical
	 * every-edge. Non-uniform instance scale and three-axis rotation hide a lot
	 * of that, but a congruent outline still reads as a stamp once the same shape
	 * appears a dozen times in one frame.
	 *
	 * aJit.z is a per-instance amplitude in metres of object space (0 for props
	 * that must keep their authored form — crates, columns, anything dressed) and
	 * aJit.w is a per-instance phase. Two low-frequency lobes only: the shading
	 * normal is NOT recomputed, so the deformation has to stay long-wavelength or
	 * the lighting stops matching the surface. At 3 cm on a 1 m heap that is a
	 * visibly different outline and an invisible normal error.
	 */
	{
		float sctAmp = aJit.z;
		if ( sctAmp > 0.0001 ) {
			float sd = aJit.w * 43.0;
			vec3 q = transformed;
			vec3 sw1 = vec3(
				sin( q.y * 2.7 + sd ) + sin( q.z * 3.1 - sd * 1.7 ),
				sin( q.x * 2.9 - sd * 1.3 ) + sin( q.z * 2.3 + sd * 0.7 ),
				sin( q.x * 3.3 + sd * 1.1 ) + sin( q.y * 2.1 - sd * 0.5 ) );
			vec3 sw2 = vec3(
				sin( q.y * 7.1 - sd * 2.1 ),
				sin( q.z * 6.3 + sd * 1.9 ),
				sin( q.x * 7.7 - sd * 1.5 ) );
			transformed += ( sw1 * 0.5 + sw2 * 0.22 ) * sctAmp;
		}
	}
#ifdef NONA_PROP_WIND
	{
		#ifdef USE_INSTANCING
			vec3 sctIO = vec3( instanceMatrix[ 3 ].x, instanceMatrix[ 3 ].y, instanceMatrix[ 3 ].z );
			vec2 sctAx = vec2( instanceMatrix[ 0 ].x, instanceMatrix[ 0 ].z );
			sctAx /= max( 1e-5, length( sctAx ) );
			vec2 sctWD = vec2(
				sctAx.x * uPropWindDir.x + sctAx.y * uPropWindDir.y,
				-sctAx.y * uPropWindDir.x + sctAx.x * uPropWindDir.y );
		#else
			vec3 sctIO = vec3( 0.0 );
			vec2 sctWD = uPropWindDir;
		#endif
		float sctT = uPropWind.y;
		float sctPh = aJit.y * 6.2831853 + dot( sctIO.xz, vec2( 0.173, 0.291 ) );
		float sctW = aWindW;
		float sctW2 = sctW * sctW;
		// a gust front travelling across the world, not a global multiplier
		float sctG = 0.5 + 0.5 * sin( sctT * 0.37 - sctIO.x * 0.062 - sctIO.z * 0.047 );
		sctG = mix( 0.30, 1.0, sctG * sctG ) * uPropWind.z;
		float sctF = uPropWind.w;
		float sctSway = sin( sctT * sctF * 0.72 + sctPh ) * 0.62
			+ sin( sctT * sctF * 1.31 + sctPh * 1.7 + 1.3 ) * 0.38;
		float sctFl = sin( sctT * sctF * 4.1 + sctPh * 3.1 + transformed.y * 5.5 ) * 0.3;
		float sctA = uPropWind.x * ( 0.42 + sctG );
		transformed.x += sctWD.x * ( sctSway * sctW2 + sctFl * sctW * 0.42 ) * sctA;
		transformed.z += sctWD.y * ( sctSway * sctW2 + sctFl * sctW * 0.42 ) * sctA;
		transformed.x += -sctWD.y * sctFl * sctW2 * sctA * 0.55;
		transformed.z += sctWD.x * sctFl * sctW2 * sctA * 0.55;
		// shorten as it leans so the blade does not stretch
		transformed.y -= abs( sctSway ) * sctW2 * sctA * 0.24;
	}
#endif
	#ifdef USE_INSTANCING
		vPropW = ( modelMatrix * instanceMatrix * vec4( transformed, 1.0 ) ).xyz;
	#else
		vPropW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
	#endif
`,H=`
varying float vPropRough;
varying vec3 vPropW;
varying float vPropSeed;
varying float vPropUp;
uniform vec4 uPropMacro;
uniform vec4 uPropDust;
float sctMacro = 0.5;
float sctMid = 0.5;
float sctFine = 0.5;
float sctDust = 0.0;
float sctHash31( vec3 p ) {
	p = fract( p * 0.3183099 + 0.1 );
	p *= 17.0;
	return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) );
}
float sctVN3( vec3 p ) {
	vec3 i = floor( p ), f = fract( p );
	f = f * f * ( 3.0 - 2.0 * f );
	return mix(
		mix( mix( sctHash31( i ),                   sctHash31( i + vec3( 1.0, 0.0, 0.0 ) ), f.x ),
		     mix( sctHash31( i + vec3( 0.0, 1.0, 0.0 ) ), sctHash31( i + vec3( 1.0, 1.0, 0.0 ) ), f.x ), f.y ),
		mix( mix( sctHash31( i + vec3( 0.0, 0.0, 1.0 ) ), sctHash31( i + vec3( 1.0, 0.0, 1.0 ) ), f.x ),
		     mix( sctHash31( i + vec3( 0.0, 1.0, 1.0 ) ), sctHash31( i + vec3( 1.0, 1.0, 1.0 ) ), f.x ), f.y ),
		f.z );
}
`,we=`
	{
		vec3 sctMP = vPropW * uPropMacro.w + vPropSeed * 11.37;
		sctMacro = sctVN3( sctMP * 0.42 );
		sctMid = sctVN3( sctMP * 2.7 + 11.3 );
		sctFine = sctVN3( sctMP * 9.1 + 41.7 );
		float sctV = 1.0 + ( sctMacro - 0.5 ) * uPropMacro.x
			+ ( sctMid - 0.5 ) * uPropMacro.x * 0.45
			+ ( sctFine - 0.5 ) * uPropMacro.x * 0.20;
		// warm/cool tilt across the macro band — one stone family, two exposures
		float sctH = ( sctMacro - 0.5 ) * 0.72 + ( sctMid - 0.5 ) * 0.28;
		vec3 sctTint = vec3( 1.0 + sctH * 0.13, 1.0 + sctH * 0.022, 1.0 - sctH * 0.115 );
		// grime darkens, desaturates toward soot and roughens TOGETHER — an
		// uncoupled darkening is just a stain and reads as a texture bug
		float sctG = smoothstep( 0.30, 0.80, sctMacro * 0.66 + sctMid * 0.34 ) * uPropMacro.y;
		diffuseColor.rgb *= sctV * sctTint * mix( vec3( 1.0 ), vec3( 0.80, 0.755, 0.70 ), sctG );
	}
`,Te=`
	{
		float sctUp = clamp( vPropUp, 0.0, 1.0 );
		// two scales of deposit + a hard-ish orientation gate: ledges and tops get
		// it, vertical faces get none, and the drift edge wanders with the macro band
		float sctDep = smoothstep( 0.26, 0.88, sctUp )
			* ( 0.30 + 0.70 * smoothstep( 0.24, 0.78, sctMacro ) )
			* ( 0.55 + 0.45 * sctMid );
		sctDust = clamp( sctDep * uPropDust.x, 0.0, 1.0 );
		vec3 sctDC = diffuseColor.rgb * vec3( 1.30, 1.12, 0.86 )
			+ vec3( 0.0135, 0.0104, 0.0068 ) * uPropDust.y;
		diffuseColor.rgb = mix( diffuseColor.rgb, sctDC, sctDust );
	}
`,Ee=`
	roughnessFactor = clamp(
		roughnessFactor + vPropRough
			+ ( sctMid - 0.5 ) * uPropMacro.z
			+ ( sctMacro - 0.5 ) * uPropMacro.z * 0.6
			+ ( sctFine - 0.5 ) * uPropMacro.z * 0.85
			+ sctDust * uPropDust.z,
		0.045, 1.0 );
`;function De(e,{wind:t=0,windFreq:n=1,tag:r=`x`,macro:i=null,dust:a=null}={}){let s=i??[.16,.24,.09,1],l=a??[0,0,0,0],u={uPropWind:{value:new c(t,0,1,n)},uPropWindDir:{value:new o(.86,.51)},uPropMacro:{value:new c(s[0],s[1],s[2],s[3]??1)},uPropDust:{value:new c(l[0],l[1]??1,l[2]??0,0)}};e.userData.propUniforms=u,e.userData.propWind=t,t>0&&(e.defines=Object.assign(e.defines||{},{NONA_PROP_WIND:1}));let d=e.onBeforeCompile,p=typeof d==`function`&&d!==f.prototype.onBeforeCompile;e.onBeforeCompile=function(e,t){if(p)try{d.call(this,e,t)}catch(e){console.error(`[props:chain]`,e)}if(e.uniforms.uPropWind=u.uPropWind,e.uniforms.uPropWindDir=u.uPropWindDir,e.uniforms.uPropMacro=u.uPropMacro,e.uniforms.uPropDust=u.uPropDust,e.vertexShader.includes(`#include <begin_vertex>`)&&(e.vertexShader=B+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
`+V)),e.fragmentShader.includes(`#include <roughnessmap_fragment>`)){let t=e.fragmentShader;t=t.includes(`#include <color_fragment>`)?t.replace(`#include <color_fragment>`,`#include <color_fragment>
`+we+Te):t.replace(`#include <map_fragment>`,`#include <map_fragment>
`+we+Te),t=t.replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
`+Ee),e.fragmentShader=H+t}else e.fragmentShader.includes(`void main()`)&&(e.fragmentShader=H+e.fragmentShader)};let m=e.customProgramCacheKey;return e.customProgramCacheKey=function(){let e=``;try{e=typeof m==`function`?String(m.call(this)):``}catch{e=``}return`${e}|sctprops-${r}-${t>0?`w`:`s`}`},e.needsUpdate=!0,e}function Oe(e){let t=e.userData.propUniforms;if(!t)return null;let n=new s({depthPacking:r});return n.defines={NONA_PROP_WIND:1},n.userData.propUniforms=t,n.onBeforeCompile=e=>{e.uniforms.uPropWind=t.uPropWind,e.uniforms.uPropWindDir=t.uPropWindDir,e.uniforms.uPropMacro=t.uPropMacro,e.uniforms.uPropDust=t.uPropDust,e.vertexShader.includes(`#include <begin_vertex>`)&&(e.vertexShader=B+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
`+V)),e.fragmentShader=H+e.fragmentShader},n.customProgramCacheKey=()=>`sctprops-depth-wind`,n}var U=[.34,.52,.17,1],ke=[.36,.44,.19,.72],W=[.2,.32,.12,1.1],G=[.2,.18,.08,1.55],K=[.14,.42,.15,1.6],q=[.18,.34,.12,1.4],J=[.16,.24,.09,1.3],Y=[.72,1,.1],X=[.58,.9,.09],Ae=[.86,1.15,.12],Z=[.34,.7,.07],Q=[.22,.5,.05],$={stone:{kind:`stone`,tile:1.65,seed:21,tint:[1.045,1,.925],macro:U,dust:Y},stoneCold:{kind:`stone`,tile:1.65,seed:47,tint:[.955,.935,.895],macro:U,dust:Y},stoneWarm:{kind:`stone`,tile:1.65,seed:63,tint:[1.12,1.03,.9],macro:U,dust:Y},marble:{kind:`stone`,tile:2.3,seed:91,tint:[1.22,1.2,1.16],macro:[.2,.34,.12,.8],dust:Q,extra:{roughness:1,envMapIntensity:1.25}},stoneRock:{kind:`cobble`,tile:1.65,seed:129,tint:[1.1,1.005,.87],macro:ke,dust:X},stoneRockCold:{kind:`cobble`,tile:1.65,seed:151,tint:[.94,.915,.875],macro:ke,dust:X},rubble:{kind:`cobble`,tile:1.1,seed:33,tint:[1.14,1.035,.85],macro:[.38,.54,.19,1.15],dust:Ae},bark:{kind:`propbark`,tile:.9,seed:11,wind:`tree`,macro:[.22,.34,.12,.85],dust:Q},barkBare:{kind:`propbark`,tile:.9,seed:57,tint:[.9,.9,.94],wind:`tree`,macro:[.22,.34,.12,.85],dust:Q},barkStatic:{kind:`propbark`,tile:.9,seed:11,macro:[.22,.34,.12,.85],dust:Q},barkCharred:{kind:`propbark`,tile:.9,seed:83,tint:[.34,.31,.3],macro:[.24,.2,.12,.9]},foliage:{kind:`propfoliage`,tile:.55,seed:13,wind:`grass`,macro:G},foliageDry:{kind:`propfoliage`,tile:.55,seed:71,tint:[1.18,1.05,.82],wind:`grass`,macro:G},reed:{kind:`propfoliage`,tile:.7,seed:29,tint:[.96,1,.86],wind:`reed`,macro:G},thorn:{kind:`propbark`,tile:.42,seed:37,tint:[.78,.76,.72],wind:`shrub`,macro:G},moss:{kind:`moss`,tile:.55,seed:19,wind:`moss`,macro:G},wood:{kind:`wood`,tile:.62,seed:17,macro:W,dust:Z},woodDark:{kind:`wood`,tile:.62,seed:53,tint:[.68,.64,.6],macro:W,dust:Z},timber:{kind:`wood`,tile:1,seed:77,macro:W,dust:Z},metal:{kind:`metal`,tile:.34,seed:23,macro:K,dust:Q},metalDark:{kind:`metal`,tile:.34,seed:61,tint:[.72,.7,.7],macro:K,dust:Q},bronze:{kind:`gold`,tile:.3,seed:41,tint:[.82,.7,.5],macro:K,dust:Q},bone:{kind:`bone`,tile:.3,seed:31,macro:q,dust:Q},boneOld:{kind:`bone`,tile:.3,seed:67,tint:[.82,.8,.72],macro:q,dust:Q},cloth:{kind:`cloth`,tile:.34,seed:43,wind:`cloth`,macro:J},clothRed:{kind:`cloth`,tile:.34,seed:87,tint:[1.35,.6,.52],wind:`cloth`,macro:J},sack:{kind:`cloth`,tile:.28,seed:59,tint:[.9,.82,.66],macro:J,dust:Q},leather:{kind:`leather`,tile:.4,seed:47,macro:J,dust:Q},flesh:{kind:`flesh`,tile:.42,seed:51,macro:[.14,.2,.08,1.5]},dirt:{kind:`dirt`,tile:1,seed:27,macro:[.28,.34,.13,.95],dust:X},ash:{kind:`ash`,tile:.85,seed:39,macro:[.26,.24,.12,1],dust:Q},coal:{kind:`propcoal`,tile:.28,seed:15,macro:[.1,.12,.06,1.4]},wax:{kind:`bone`,tile:.22,seed:95,tint:[1.06,1,.86],macro:[.08,.08,.05,1.5],extra:{roughness:1}}},je={tree:{amp:.085,freq:.55},shrub:{amp:.1,freq:.95},grass:{amp:.115,freq:1.35},reed:{amp:.15,freq:1.15},moss:{amp:.09,freq:.8},cloth:{amp:.11,freq:1.05},chain:{amp:.028,freq:.7}},Me=class{constructor(e){this.engine=e,this.map=new Map,this.list=[],this.windMats=[],this._gust=1,this._gustTarget=1,Ce(e)}get(e){let t=this.map.get(e);if(t)return t;let n=$[e]??$.stone,r=null;try{r=this.engine.assets.material({kind:n.kind,size:512,tiling:1,seed:n.seed,tint:n.tint??null,unique:!0,vertexColors:!0,...n.extra??{}})}catch(t){console.warn(`[props] material "${e}" fell back —`,t),r=new d({color:6051661,roughness:.9,metalness:0,vertexColors:!0})}r.vertexColors=!0,r.name=`props.${e}`,r.emissiveMap&&n.kind!==`propcoal`&&(r.emissiveIntensity=Math.min(r.emissiveIntensity??1,.85));let i=n.wind?je[n.wind]:null;De(r,{wind:i?i.amp:0,windFreq:i?i.freq:1,tag:e,macro:n.macro??null,dust:n.dust??null}),i&&this.windMats.push(r);try{this.engine.get(`lighting`)?.registerMaterial?.(r)}catch{}return this.map.set(e,r),this.list.push(r),r}depthFor(e){let t=`__depth_${e}`,n=this.map.get(t);if(n)return n;let r=Oe(this.get(e));return r&&(this.map.set(t,r),this.list.push(r)),r}update(e,t){this._gust+=(this._gustTarget-this._gust)*Math.min(1,e*1.4);for(let e=0;e<this.windMats.length;e++){let n=this.windMats[e].userData.propUniforms;n&&(n.uPropWind.value.y=t,n.uPropWind.value.z=this._gust)}}setWeather(e,t=1){let n={storm:2.5,rain:1.65,snow:1.15,overcast:1.15,fog:.55,mist:.5,clear:.72,ember:.8,ash:.9,none:.62}[e]??1,r=Math.max(0,Math.min(1,t));this._gustTarget=.45+(n-.45)*(.35+.65*r)}setWindDir(e,t){let n=Math.hypot(e,t)||1;for(let r of this.windMats)r.userData.propUniforms?.uPropWindDir.value.set(e/n,t/n)}dispose(){for(let e of this.list)try{e.dispose()}catch{}this.map.clear(),this.list.length=0,this.windMats.length=0}},Ne=`
attribute float aH;
varying float vH;
varying float vFl;
uniform float uTime;
uniform float uAmp;
uniform float uSpeed;
#include <common>
void main() {
	vH = aH;
	vec3 transformed = position;
	#ifdef USE_INSTANCING
		vec3 io = vec3( instanceMatrix[ 3 ].x, instanceMatrix[ 3 ].y, instanceMatrix[ 3 ].z );
	#else
		vec3 io = vec3( 0.0 );
	#endif
	float ph = dot( io.xz, vec2( 0.317, 0.529 ) ) + io.y * 0.11;
	float t = uTime * uSpeed + ph * 6.2831853;
	float k = aH * aH;
	float lean = sin( t * 2.7 ) * 0.5 + sin( t * 4.3 + 1.7 ) * 0.32 + sin( t * 7.1 + 3.1 ) * 0.18;
	float lean2 = cos( t * 2.3 + 0.9 ) * 0.5 + cos( t * 5.1 + 2.2 ) * 0.3;
	transformed.x += lean * k * uAmp;
	transformed.z += lean2 * k * uAmp;
	float pinch = 1.0 + 0.26 * sin( t * 6.1 + aH * 7.0 );
	transformed.xz *= mix( 1.0, pinch, aH * 0.75 );
	transformed.y *= 1.0 + 0.2 * sin( t * 3.3 + 1.1 );
	vFl = 0.5 + 0.5 * sin( t * 5.7 + aH * 3.0 );
	vec4 mv = vec4( transformed, 1.0 );
	#ifdef USE_INSTANCING
		mv = instanceMatrix * mv;
	#endif
	mv = modelViewMatrix * mv;
	gl_Position = projectionMatrix * mv;
}
`,Pe=`
varying float vH;
varying float vFl;
uniform vec3 uCore;
uniform vec3 uMid;
uniform vec3 uTip;
uniform float uIntensity;
#include <common>
// NOTE: three r185's fragment prefix already injects <tonemapping_pars_fragment>
// for every material with toneMapped = true. Including it again here is a
// redefinition and the whole program fails to link (silently: additive fire and
// motes simply vanish). Do not re-add it.
void main() {
	vec3 c = mix( uCore, uMid, smoothstep( 0.0, 0.42, vH ) );
	c = mix( c, uTip, smoothstep( 0.38, 1.0, vH ) );
	float a = 1.0 - smoothstep( 0.5, 1.0, vH );
	a *= 0.78 + 0.34 * vFl;
	gl_FragColor = vec4( c * uIntensity * ( 0.78 + 0.44 * vFl ), a );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}
`;function Fe({core:e=[1,.86,.52],mid:t=[1,.44,.11],tip:n=[.42,.075,.02],intensity:r=3.4,amp:a=.03,speed:o=1}={}){let s=new i({uniforms:{uTime:{value:0},uAmp:{value:a},uSpeed:{value:o},uIntensity:{value:r},uCore:{value:new m(...e)},uMid:{value:new m(...t)},uTip:{value:new m(...n)}},vertexShader:Ne,fragmentShader:Pe,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:2});return s.userData.noCSM=!0,s.userData.skyNoFog=!0,s.name=`props.flame`,s}function Ie(){let e=new i({uniforms:{uStrength:{value:.62}},vertexShader:`
			varying vec2 vUv;
			void main() {
				vUv = uv;
				vec4 mv = vec4( position, 1.0 );
				#ifdef USE_INSTANCING
					mv = instanceMatrix * mv;
				#endif
				gl_Position = projectionMatrix * modelViewMatrix * mv;
			}
		`,fragmentShader:`
			varying vec2 vUv;
			uniform float uStrength;
			void main() {
				float d = length( vUv - 0.5 ) * 2.0;
				float a = 1.0 - smoothstep( 0.15, 1.0, d );
				a = pow( a, 1.55 ) * uStrength;
				gl_FragColor = vec4( 0.0, 0.0, 0.0, a );
			}
		`,transparent:!0,depthWrite:!1,depthTest:!0,blending:1,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3});return e.userData.noCSM=!0,e.userData.skyNoFog=!0,e.userData.noGBuffer=!0,e.name=`props.contact`,e}function Le({color:e=[1,.78,.3],size:t=5,intensity:n=2.4,speed:r=1,rise:a=0,spanY:o=3}={}){let s=new i({uniforms:{uTime:{value:0},uSize:{value:t},uColor:{value:new m(...e)},uIntensity:{value:n},uSpeed:{value:r},uRise:{value:a},uSpanY:{value:o},uPixelRatio:{value:1}},vertexShader:`
			attribute vec3 aSeed;
			varying float vTw;
			uniform float uTime;
			uniform float uSize;
			uniform float uSpeed;
			uniform float uRise;
			uniform float uSpanY;
			uniform float uPixelRatio;
			void main() {
				vec3 p = position;
				float t = uTime * uSpeed;
				p.x += sin( t * 0.55 + aSeed.x * 6.283 ) * 0.85 + sin( t * 1.31 + aSeed.y * 6.283 ) * 0.3;
				p.z += cos( t * 0.47 + aSeed.y * 6.283 ) * 0.85 + cos( t * 1.17 + aSeed.z * 6.283 ) * 0.3;
				if ( uRise > 0.0 ) {
					p.y += mod( t * uRise + aSeed.z * uSpanY, uSpanY );
				} else {
					p.y += sin( t * 0.71 + aSeed.z * 6.283 ) * 0.45;
				}
				vec4 mv = modelViewMatrix * vec4( p, 1.0 );
				gl_Position = projectionMatrix * mv;
				float fade = 1.0 - ( uRise > 0.0 ? mod( t * uRise + aSeed.z * uSpanY, uSpanY ) / uSpanY : 0.0 );
				// Near fade. A speck of dust 1 m from the lens covers twenty pixels and
				// then gets a 6 px circle of confusion from the closeup DOF profile on
				// top: the closeup frame filled with white bokeh discs, which is the
				// "obvious camera-facing billboard" instant fail. Dust belongs in the
				// mid and far field, so it fades out inside 2.6 m and its point size is
				// capped no matter how close the camera gets.
				fade *= smoothstep( 0.7, 2.6, -mv.z );
				vTw = ( 0.42 + 0.58 * pow( 0.5 + 0.5 * sin( t * 3.1 + aSeed.x * 19.0 ), 2.2 ) ) * fade;
				float ps = uSize * uPixelRatio * ( 8.0 / max( 1.0, -mv.z ) ) * ( 0.6 + 0.6 * vTw );
				gl_PointSize = min( ps, 4.5 * uPixelRatio );
			}
		`,fragmentShader:`
			varying float vTw;
			uniform vec3 uColor;
			uniform float uIntensity;
			#include <common>
			// three r185 injects <tonemapping_pars_fragment> into every fragment
			// prefix already; including it again fails the link. See makeFlameMaterial.
			void main() {
				vec2 d = gl_PointCoord - 0.5;
				float r = length( d ) * 2.0;
				float a = 1.0 - smoothstep( 0.25, 1.0, r );
				a *= a * vTw;
				gl_FragColor = vec4( uColor * uIntensity * a, a );
				#include <tonemapping_fragment>
				#include <colorspace_fragment>
			}
		`,transparent:!0,depthWrite:!1,depthTest:!0,blending:2});return s.userData.noCSM=!0,s.userData.skyNoFog=!0,s.name=`props.motes`,s}function Re({color:e=[.42,1,.55],intensity:t=2.2}={}){let n=new i({uniforms:{uTime:{value:0},uColor:{value:new m(...e)},uIntensity:{value:t}},vertexShader:`
			varying vec2 vUv;
			void main() {
				vUv = uv;
				vec4 mv = vec4( position, 1.0 );
				#ifdef USE_INSTANCING
					mv = instanceMatrix * mv;
				#endif
				gl_Position = projectionMatrix * modelViewMatrix * mv;
			}
		`,fragmentShader:`
			varying vec2 vUv;
			uniform float uTime;
			uniform vec3 uColor;
			uniform float uIntensity;
			#include <common>
			// three r185 injects <tonemapping_pars_fragment> into every fragment
			// prefix already; including it again fails the link. See makeFlameMaterial.

			/* An engraved channel, not a line: a wide soft lip with its own middle
			   carved back out, so the stroke has a dark shadowed core and light
			   only at its edges. This single change is what stops the sigil
			   reading as a vector stroke laid over the floor. */
			float chan( float d, float w ) {
				float lip  = 1.0 - smoothstep( 0.0, w * 1.80, abs( d ) );
				float core = 1.0 - smoothstep( 0.0, w * 0.58, abs( d ) );
				return max( 0.0, lip - core * 0.88 );
			}
			/* Value noise. No textures — the sigil still costs 0 texture units —
			   and a pure function of uv, so the frame stays byte-deterministic. */
			float rHash( vec2 p ) {
				p = fract( p * vec2( 443.8975, 397.2973 ) );
				p += dot( p, p + 19.19 );
				return fract( ( p.x + p.y ) * p.x );
			}
			float rNoise( vec2 p ) {
				vec2 i = floor( p ), f = fract( p );
				f = f * f * ( 3.0 - 2.0 * f );
				return mix( mix( rHash( i ), rHash( i + vec2( 1.0, 0.0 ) ), f.x ),
				            mix( rHash( i + vec2( 0.0, 1.0 ) ), rHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
			}
			float rFbm( vec2 p ) {
				float a = 0.5, s = 0.0, n = 0.0;
				for ( int i = 0; i < 3; i++ ) { s += rNoise( p ) * a; n += a; p *= 2.03; a *= 0.5; }
				return s / n;
			}
			void main() {
				vec2 p = vUv * 2.0 - 1.0;
				float r = length( p );
				float a = atan( p.y, p.x );
				/* Wander the rings off a true circle by a percent or two — an
				   analytically perfect arc is half of the "debug gizmo" read. */
				float wob = 0.012 * sin( a * 3.0 + 1.7 ) + 0.007 * sin( a * 7.0 - 0.6 );
				float rw = r * ( 1.0 + wob );
				float glyph = 0.0;
				glyph += chan( rw - 0.94, 0.022 );
				glyph += chan( rw - 0.86, 0.013 );
				glyph += chan( rw - 0.52, 0.016 );
				// twelve radial ticks between the rings
				float tick = pow( abs( cos( a * 6.0 ) ), 34.0 );
				glyph += tick * ( 1.0 - smoothstep( 0.52, 0.86, r ) ) * ( 1.0 - smoothstep( 0.0, 0.5, abs( r - 0.69 ) ) ) * 1.1;
				// inner sigil: a rotated triangle wave
				float tri = 0.0;
				for ( int i = 0; i < 3; i++ ) {
					float th = float( i ) * 2.0944 + 0.4;
					float d = abs( p.x * cos( th ) + p.y * sin( th ) - 0.16 );
					tri = max( tri, chan( d, 0.018 ) );
				}
				glyph += tri * ( 1.0 - smoothstep( 0.34, 0.46, r ) );
				glyph *= 1.0 - smoothstep( 0.9, 1.0, r );

				/* Erosion, chipping and charge. The network is pitted, broken clean
				   through in places, and cold over whole arcs — which is what gives
				   the scrolling flow something to travel through. */
				float ero  = rFbm( p * 6.5 );
				float fine = rNoise( p * 23.0 );
				float chip = rNoise( p * 9.0 + 31.0 );
				float chg  = smoothstep( 0.34, 0.76, rFbm( p * 1.7 + 7.0 ) );
				float flow = rFbm( p * 2.4 + vec2( uTime * 0.16, -uTime * 0.11 ) );
				float wear = clamp( 0.24 + ero * 1.25 - fine * 0.24, 0.0, 1.0 );
				wear *= 1.0 - max( 0.0, 1.0 - abs( chip - 0.5 ) * 7.0 ) * 0.55;

				float pulse = 0.74 + 0.26 * sin( uTime * 1.35 + r * 5.0 );
				float g = clamp( glyph, 0.0, 1.0 ) * pulse
					* ( 0.28 + 0.80 * wear ) * ( 0.30 + 0.95 * chg ) * ( 0.46 + 0.62 * flow );

				/* Additive blending is ( SrcAlpha, One ), so what actually lands in
				   the linear HDR buffer is rgb * alpha. The colour is normalised to
				   unit LUMINANCE first, so 0.024 x uIntensity is a display
				   luminance target independent of the accent hue — at the default
				   2.2 intensity that is a 0.053 peak, which resolves near 150/255
				   through exposure -> ACES -> the grade's ~3x midtone lift.
				   The min() below is a SAFETY RAIL, not a limiter: set as a limiter
				   it flattened every pixel past it onto one value and put the flat
				   constant-brightness stroke straight back. */
				float A = clamp( g * 0.80, 0.0, 1.0 );
				if ( A < 0.004 ) discard;
				vec3 colN = uColor / max( dot( uColor, vec3( 0.2126, 0.7152, 0.0722 ) ), 1e-3 );
				vec3 add = colN * ( 0.024 * uIntensity ) * g * A;
				float lum = dot( add, vec3( 0.2126, 0.7152, 0.0722 ) );
				float mxc = max( add.r, max( add.g, add.b ) );
				add *= min( 1.0, min( 0.075 / max( lum, 1e-4 ), 0.135 / max( mxc, 1e-4 ) ) );
				gl_FragColor = vec4( add / A, A );
				#include <tonemapping_fragment>
				#include <colorspace_fragment>
			}
		`,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4});return n.userData.noCSM=!0,n.userData.skyNoFog=!0,n.userData.noGBuffer=!0,n.name=`props.rune`,n}export{le as A,P as C,M as D,de as E,N as M,fe as O,E as S,S as T,j as _,Re as a,ge as b,ve as c,he as d,w as f,O as g,ee as h,Le as i,F as j,D as k,pe as l,_e as m,Ie as n,_ as o,me as p,Fe as r,ne as s,Me as t,ye as u,C as v,te as w,I as x,ce as y};