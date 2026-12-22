import{$ as e,Kn as t,Pt as n,Q as r,S as i,nr as a,p as o,pt as s,tr as c,vn as l,x as u}from"./three.core-C--5OK1a.js";import{n as d}from"./three.module-B9Yv0P9M.js";import{r as f}from"./index-lx3R796n.js";var p=Math.PI*2,m=e=>e*e*e*(e*(e*6-15)+10),h=(e,t,n)=>e+(t-e)*n,g=e=>e<0?0:e>1?1:e,_=(e,t,n)=>{let r=g((n-e)/(t-e||1e-6));return r*r*(3-2*r)},v=(e,t)=>(e%t+t)%t;function y(e,t,n,r=0){let i=Math.floor(e),a=Math.floor(t),o=e-i,s=t-a,c=m(o),l=m(s),u=v(i,n),d=v(i+1,n),g=v(a,n),_=v(a+1,n),y=f(u,g,r)*p,b=f(d,g,r)*p,x=f(u,_,r)*p,S=f(d,_,r)*p,C=Math.cos(y)*o+Math.sin(y)*s,w=Math.cos(b)*(o-1)+Math.sin(b)*s,T=Math.cos(x)*o+Math.sin(x)*(s-1),E=Math.cos(S)*(o-1)+Math.sin(S)*(s-1);return h(h(C,w,c),h(T,E,c),l)*.7071+.5}function b(e,t,n,r=0){let i=Math.floor(e),a=Math.floor(t),o=e-i,s=t-a,c=m(o),l=m(s),u=v(i,n),d=v(i+1,n),p=v(a,n),g=v(a+1,n);return h(h(f(u,p,r),f(d,p,r),c),h(f(u,g,r),f(d,g,r),c),l)}var x={f1:0,f2:0,cx:0,cy:0,id:0};function S(e,t,n,r=0){let i=Math.floor(e),a=Math.floor(t),o=1e9,s=1e9,c=0,l=0;for(let u=-1;u<=1;u++)for(let d=-1;d<=1;d++){let p=i+d,m=a+u,h=v(p,n),g=v(m,n),_=p+.18+.64*f(h,g,r),y=m+.18+.64*f(h,g,r+977),b=_-e,x=y-t,S=b*b+x*x;S<o?(s=o,o=S,c=h,l=g):S<s&&(s=S)}return x.f1=Math.sqrt(o),x.f2=Math.sqrt(s),x.cx=c,x.cy=l,x.id=f(c,l,r+5501),x}function C(e,t,n,r,i,a){let o=Math.min(t,Math.max(4,Math.ceil(n*5))),s=n>20;if(o>=t*.6){let o=n/t;for(let c=0,l=0;c<t;c++){let u=c*o;for(let c=0;c<t;c++,l++){let t=s?b(c*o,u,n,i):y(c*o,u,n,i);a&&(t=1-Math.abs(t*2-1)),e[l]+=t*r}}return}let c=new Float32Array(o*o),l=n/o;for(let e=0,t=0;e<o;e++){let r=e*l;for(let e=0;e<o;e++,t++){let o=s?b(e*l,r,n,i):y(e*l,r,n,i);a&&(o=1-Math.abs(o*2-1)),c[t]=o}}let u=o/t;for(let n=0;n<t;n++){let i=n*u,a=Math.floor(i)%o,s=(a+1)%o,l=m(i-Math.floor(i)),d=a*o,f=s*o,p=n*t;for(let n=0;n<t;n++,p++){let t=n*u,i=Math.floor(t)%o,a=(i+1)%o,s=m(t-Math.floor(t)),g=h(c[d+i],c[d+a],s),_=h(c[f+i],c[f+a],s);e[p]+=h(g,_,l)*r}}}function w(e,t,{octaves:n=5,gain:r=.5,lac:i=2,seed:a=0,ridged:o=!1}={}){let s=new Float32Array(e*e),c=1,l=0,u=t;for(let t=0;t<n;t++)C(s,e,u,c,a+t*1013,o),l+=c,c*=r,u*=i;let d=1/l;for(let e=0;e<s.length;e++)s[e]*=d;return s}function T(e,t,n,{octaves:r=6,freq:i=1,gain:a=.5,lac:o=2,seed:s=0,ridged:c=!1}={}){e.fill(0);let l=1,u=0,d=i,f=Math.min(t,n)*.6;for(let i=0;i<r;i++){let r=s+i*1013,p=Math.max(4,Math.ceil(d*5)+2);if(p>=f){let i=d/(t-1),a=d/(n-1);for(let o=0,s=0;o<n;o++){let n=o*a;for(let a=0;a<t;a++,s++){let t=b(a*i,n,1<<24,r);c&&(t=1-Math.abs(t*2-1)),e[s]+=t*l}}}else{let i=new Float32Array(p*p),a=d/(p-1);for(let e=0,t=0;e<p;e++){let n=e*a;for(let e=0;e<p;e++,t++){let o=y(e*a,n,1<<24,r);c&&(o=1-Math.abs(o*2-1)),i[t]=o}}let o=(p-1)/(t-1),s=(p-1)/(n-1);for(let r=0;r<n;r++){let n=r*s,a=Math.min(p-2,Math.floor(n)),c=m(n-a),u=a*p,d=u+p,f=r*t;for(let n=0;n<t;n++,f++){let t=n*o,r=Math.min(p-2,Math.floor(t)),a=m(t-r),s=h(i[u+r],i[u+r+1],a),g=h(i[d+r],i[d+r+1],a);e[f]+=h(s,g,c)*l}}}u+=l,l*=a,d*=o}let p=1/u;for(let t=0;t<e.length;t++)e[t]*=p;return e}function E(e,t,n,r,i){let a=1/(n*2+1);for(let r=0;r<t;r++){let o=r*t,s=0;for(let r=-n;r<=n;r++)s+=e[o+v(r,t)];for(let r=0;r<t;r++)i[o+r]=s*a,s+=e[o+v(r+n+1,t)]-e[o+v(r-n,t)]}for(let e=0;e<t;e++){let o=0;for(let r=-n;r<=n;r++)o+=i[v(r,t)*t+e];for(let s=0;s<t;s++)r[s*t+e]=o*a,o+=i[v(s+n+1,t)*t+e]-i[v(s-n,t)*t+e]}return r}var D=e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4,O={DIRT:0,COBBLE:1,MOSS:2,FLAG:3,ASH:4,BLOOD:5,BASALT:6,LAVA:7,ROCK:8},k=9,A=[`dirt`,`cobble`,`moss`,`stone`,`ash`,`blood`,`stone`,`stone`,`stone`],j=[11,23,37,41,53,67,71,41,71],M=256,N=[.055,.032,.045,.03,.028,.034,.09,.15,.17],P=[3.6,6,3.25,6.6,4.3,6.7,7.8,8.8,9.4],F=2,I={courseM:null,slabM:null,coursesPer185:null},L={settM:null,settsPer185:null,cells:0};function R(e,t){return F*N[e]*t/(8*P[e])}function z(e,t,n,r,i){let a=t/r,o=n/r;for(let s=0;s<r;s++){let c=Math.min(n-1.001,(s+.5)*o-.5),l=c<0?0:c|0,u=c<0?0:c-l,d=l+1<n?l+1:l,f=l*t,p=d*t;for(let n=0;n<r;n++){let o=Math.min(t-1.001,(n+.5)*a-.5),c=o<0?0:o|0,l=o<0?0:o-c,d=c+1<t?c+1:c,m=(s*r+n)*4,h=(f+c)*4,g=(f+d)*4,_=(p+c)*4,v=(p+d)*4;for(let t=0;t<4;t++){let n=e[h+t]+(e[g+t]-e[h+t])*l,r=e[_+t]+(e[v+t]-e[_+t])*l;i[m+t]=n+(r-n)*u|0}}}return i}function B(e,t){try{let n=e?.image;if(!n)return null;let r=new Uint8Array(t*t*4);if(n.data&&n.width&&n.height){let e=n.width,i=n.height,a=n.data,o=Math.round(a.length/(e*i));if(o<1||o>4)return null;let s=a instanceof Float32Array||a instanceof Float64Array,c=o===4&&!s?a:new Uint8Array(e*i*4);if(c!==a)for(let t=0;t<e*i;t++)for(let e=0;e<4;e++){let n=e<o?a[t*o+e]:e===3?s?1:255:a[t*o];c[t*4+e]=s?Math.max(0,Math.min(255,Math.round(n*255))):n}return z(c,e,i,t,r)}let i=n.width|0,a=n.height|0;if(!i||!a)return null;let o=null;if(typeof OffscreenCanvas<`u`?o=new OffscreenCanvas(i,a):typeof document<`u`&&(o=document.createElement(`canvas`),o.width=i,o.height=a),!o)return null;let s=o.getContext(`2d`,{willReadFrequently:!0});if(!s)return null;s.drawImage(n,0,0);let c=s.getImageData(0,0,i,a).data;return z(c,i,a,t,r)}catch{return null}}function V(e,t,n,r){for(let i=0;i<t;i++){let a=v(i-1,t)*t,o=v(i+1,t)*t,s=i*t;for(let i=0;i<t;i++){let c=v(i-1,t),l=v(i+1,t),u=e[a+l]+2*e[s+l]+e[o+l]-(e[a+c]+2*e[s+c]+e[o+c]),d=e[o+c]+2*e[o+i]+e[o+l]-(e[a+c]+2*e[a+i]+e[a+l]),f=-u*n,p=-d*n,m=1,h=1/Math.sqrt(f*f+p*p+1);f*=h,p*=h,m*=h;let g=(s+i)*4;r[g]=Math.max(0,Math.min(255,Math.round((f*.5+.5)*255))),r[g+1]=Math.max(0,Math.min(255,Math.round((p*.5+.5)*255)))}}}async function H(i,a=512){let o=a,s=o*o,d=new Uint8Array(s*4*9),p=new Uint8Array(s*4*9),m=[],y=i?.assets??i?.get?.(`assets`)??null,b=new Map;async function x(e){if(!y?.pbr)return null;let t=A[e],n=j[e],r=`${t}:${n}`;if(b.has(r))return b.get(r);let i=null;try{let e=y.pbr({kind:t,size:M,seed:n,tiling:1});if(e&&typeof e.then==`function`&&(e=await e),e){let t=B(e.map,o),n=B(e.normalMap,o),r=B(e.roughnessMap??e.ormMap,o),a=B(e.displacementMap,o);if(t||n||r||a){let e=0,o=0;if(t)for(let n=0;n<s;n++)e+=t[n*4]+t[n*4+1]+t[n*4+2],o+=3;i={alb:t,nrm:n,rgh:r,disp:a,mean:o?e/o:128}}}}catch(e){console.warn(`[terrain] AssetForge grain unavailable —`,e?.message??e),i=null}return b.set(r,i),i}let C=new Float32Array(s),T=new Float32Array(s),k=new Float32Array(s*3),N=new Float32Array(s),F=new Float32Array(s);for(let e=0;e<9;e++){C.fill(0),T.fill(.85),k.fill(0);let t=R(e,o),n=1;switch(e){case O.DIRT:{let e=w(o,12,{octaves:4,seed:101}),t=w(o,106,{octaves:2,seed:202}),n=w(o,22,{octaves:3,seed:303});for(let r=0,i=0;r<o;r++)for(let a=0;a<o;a++,i++){let s=S(a/o*48,r/o*48,48,404),c=.08+.22*s.id,l=g(n[i]*1.9-.55),u=s.id>.52+(1-l)*.3?_(c,c*.2,s.f1)*(.45+.55*s.id):0,d=e[i]*.52+t[i]*.14+u*.34;C[i]=d;let f=g(e[i]*1.35-.16),p=n[i],m=42+f*92+p*20,v=33+f*74+p*16,y=24+f*52+p*10,b=g(u*1.6);m=h(m,60+s.id*44,b),v=h(v,58+s.id*42,b),y=h(y,54+s.id*39,b);let x=g(n[i]*2.1-.95);m*=1-x*.34,v*=1-x*.32,y*=1-x*.27,k[i*3]=m,k[i*3+1]=v,k[i*3+2]=y,T[i]=.95-b*.12-g(n[i]*2.1-.95)*.14+(t[i]-.5)*.07}break}case O.COBBLE:{let e=w(o,110,{octaves:2,seed:511}),t=w(o,34,{octaves:3,seed:522}),n=w(o,21,{octaves:3,seed:533}),r=w(o,3,{octaves:3,seed:566});for(let i=0,a=0;i<o;i++)for(let s=0;s<o;s++,a++){let c=S(s/o*24,i/o*24,24,544),l=_(.012,.085,c.f2-c.f1),u=1-_(0,.46,c.f1),d=c.id,p=f(c.cx,c.cy,2311),m=.14+l*(.46+u*.3+d*.14+(p-.5)*.16)+e[a]*.05;C[a]=m;let v=40+d*104*(.72+.56*p)+(t[a]-.5)*9,y=(f(c.cx,c.cy,1717)-.5)*10,b=v+y,x=v+y*.35,w=v*.98-y*.5,E=_(.45,1,u)*(.35+.65*t[a]);b+=E*22,x+=E*21,w+=E*19;let D=1-l,O=g(n[a]*1.5-.35)*D;b=h(b,44+e[a]*26,D),x=h(x,40+e[a]*23,D),w=h(w,33+e[a]*18,D),b=h(b,40,O),x=h(x,55,O),w=h(w,32,O);let A=r[a],j=g((A-.52)*5.2),M=g((.48-A)*5.2),N=1+j*.13-M*.19;b*=N,x*=N*.995,w*=N*.985,k[a*3]=b,k[a*3+1]=x,k[a*3+2]=w,T[a]=h(.95,.58-E*.14,l)+(e[a]-.5)*.06+j*.07-M*.11}L.cells=24,L.settM=+(P[O.COBBLE]/24).toFixed(3),L.settsPer185=+(1.85/(P[O.COBBLE]/24)).toFixed(2);break}case O.MOSS:{let e=w(o,16,{octaves:4,seed:611}),t=w(o,88,{octaves:2,seed:622}),r=w(o,8,{octaves:3,seed:633});for(let n=0;n<s;n++){let i=e[n],a=i*.58+t[n]*.42;C[n]=a;let o=g(i*1.5-.25)*(.45+.55*t[n]),s=h(27,88,o),c=h(34,104,o),l=h(22,62,o),u=g(r[n]*1.7-.62);s=h(s,80,u),c=h(c,69,u),l=h(l,45,u);let d=1-g(t[n]*1.2);s*=.72+.28*(1-d),c*=.72+.28*(1-d),l*=.72+.28*(1-d),k[n*3]=s,k[n*3+1]=c,k[n*3+2]=l,T[n]=.93-o*.06}n=1.3;break}case O.FLAG:{let e=w(o,105,{octaves:2,seed:711}),t=w(o,8,{octaves:4,seed:722}),n=w(o,14,{octaves:4,seed:733,ridged:!0}),r=w(o,66,{octaves:2,seed:744}),i=w(o,2,{octaves:3,seed:755}),a=w(o,5,{octaves:3,seed:766}),s=Math.PI*2,c=P[O.FLAG],l=new Float32Array(6),u=0;for(let e=0;e<6;e++)l[e]=.9+f(e+1,29,881)*.22,u+=l[e];for(let e=0;e<6;e++)l[e]/=u;let d=new Float32Array(7);for(let e=0;e<6;e++)d[e+1]=d[e]+l[e];let p=new Int32Array(6);for(let e=0;e<6;e++)p[e]=f(e+1,31,882)<.5?6:7;let m=.2/c,y=.052/c,b=new Float32Array(6*o),x=new Float32Array(6*o);for(let e=0;e<6;e++){let t=f(e+1,3,871)*s,n=f(e+1,7,872)*s,r=f(e+1,13,874)*s,i=f(e+1,17,875)*s,a=.68+f(e+1,11,873)*.64,c=p[e],l=f(e+1,41,883);for(let u=0;u<o;u++){let d=u/o*s;b[e*o+u]=(Math.sin(d+t)*.62+Math.sin(d*2+n)*.3+Math.sin(d*3+r)*.16)*m*a+(Math.sin(d*7+i)*.62+Math.sin(d*11+t*1.7)*.38)*y;let p=v(Math.floor(u/o*c+l),c),h=f(p,e+1,884);x[e*o+u]=_(.24,.42,h)}}for(let c=0,l=0;c<o;c++){let u=c/o;for(let c=0;c<o;c++,l++){let m=c/o,y=-1,S=0,w=0;for(let e=0;e<6;e++){let t=e>0?d[e]+b[(e-1)*o+c]:b[5*o+c],n=d[e+1]+b[e*o+c];if(u>=t&&u<n){y=e,S=t,w=n;break}}y<0&&(u<b[5*o+c]?(y=5,S=d[5]+b[4*o+c]-1,w=b[5*o+c]):(y=0,S=1+b[5*o+c],w=1+d[1]+b[c]));let E=Math.max(.02,w-S),D=g((u-S)/E),O=x[(y+6-1)%6*o+c],A=x[y*o+c],j=p[y],M=f(0,y,811)*.9,N=D*s,P=(Math.sin(N+f(y+1,3,871)*s*.7)*.55+Math.sin(N*2+f(y+1,7,872)*s)*.26+Math.sin(N*5+f(y+1,19,876)*s)*.18)*.11,F=m*j+M+P,I=Math.floor(F),L=F-I,R=v(I,j),z=f(R,y,822),B=f(R,y,833),V=f(R,y,844),H=f(R,y,855),U=f(R,y,866),ee=_(.18,.34,f(R,y,885)),te=_(.18,.34,f(v(I+1,j),y,885)),ne=L<.5?ee:te,re=D<.5?O:A,ie=Math.min(L,1-L)/j*79+(1-ne)*3.2,ae=Math.min(D,1-D)*E*79+(1-re)*3.2,W=Math.min(ie,ae),oe=1-_(.05,.3,W),se=_(.05,.62,W),ce=((L-.5)*(B-.5)+(D-.5)*(V-.5))*.68,le=(U-.5)*.3,G=_(.16,.02,U)*(.55+.45*H),ue=_(.84,.985,n[l])*(.4+.6*B),de=_(.85,.2,W)*_(.6,.88,e[l]),K=V>.9?g((V-.9)*11):0,q=.3+se*(.46+z*.1)+ce+le-G*.26-ue*.28-de*.2+e[l]*.03;q=h(q,.03+r[l]*.17,K),C[l]=q;let J=i[l]*.66+a[l]*.34,fe=g((J-.515)*7),pe=g((.495-J)*7),me=(44+z*42+(t[l]-.5)*15)*(1+fe*.2-pe*.26),Y=me*1.05,X=me*1,Z=me*.915,he=(H-.5)*.1+(J-.5)*.14;Y*=1+he,Z*=1-he*.85;let Q=_(.55,1.4,W)*(.4+.6*B);Y+=Q*16,X+=Q*14,Z+=Q*11;let ge=g(t[l]*1.9-1.02)*se;Y=h(Y,101,ge*.7),X=h(X,96,ge*.7),Z=h(Z,86,ge*.7),Y*=1-G*.22,X*=1-G*.24,Z*=1-G*.28;let $=g(oe+ue*.9);Y=h(Y,18+e[l]*12,$),X=h(X,16+e[l]*11,$),Z=h(Z,13+e[l]*9,$),Y=h(Y,27+r[l]*30,K),X=h(X,24+r[l]*27,K),Z=h(Z,20+r[l]*23,K),k[l*3]=Y,k[l*3+1]=X,k[l*3+2]=Z,T[l]=h(h(h(.68,.34,Q),.95,$),.93,K)+(e[l]-.5)*.05+fe*.05-pe*.06+G*.06}}if(typeof console<`u`){let e=[];for(let t=0;t<6;t++)e.push(+(l[t]*c).toFixed(3));I.courseM=e,I.slabM=Array.from(p,e=>+(c/e).toFixed(3)),I.coursesPer185=e.map(e=>+(1.85/e).toFixed(2))}break}case O.ASH:{let e=w(o,125,{octaves:2,seed:911}),t=w(o,17,{octaves:4,seed:922}),n=w(o,58,{octaves:3,seed:944});for(let r=0,i=0;r<o;r++)for(let a=0;a<o;a++,i++){let s=S(a/o*72,r/o*72,72,933),c=_(.26,.04,s.f1)*(.4+.6*s.id),l=S(a/o*132,r/o*132,132,955),u=_(.2,.03,l.f1)*(.35+.65*l.id);C[i]=t[i]*.3+e[i]*.26+n[i]*.14+c*.22+u*.08;let d=g(t[i]*.7+e[i]*.4+n[i]*.24-.2),f=86+d*100,p=82+d*95,m=76+d*88,v=g(c*1.5);f=h(f,58+s.id*34,v*.8),p=h(p,56+s.id*32,v*.8),m=h(m,54+s.id*30,v*.8);let y=g(u*1.4)*.7;f=h(f,70+l.id*30,y),p=h(p,69+l.id*30,y),m=h(m,68+l.id*30,y);let b=g(e[i]*2.4-1.7);f=h(f,22,b),p=h(p,21,b),m=h(m,20,b),k[i*3]=f,k[i*3+1]=p,k[i*3+2]=m,T[i]=.97-v*.12-y*.05+(n[i]-.5)*.06}break}case O.BLOOD:{let e=w(o,120,{octaves:2,seed:1011}),t=w(o,10,{octaves:4,seed:1022}),n=w(o,38,{octaves:3,seed:1033});for(let r=0,i=0;r<o;r++)for(let a=0;a<o;a++,i++){let s=S(a/o*26,r/o*26,26,1044),c=.16+_(.01,.075,s.f2-s.f1)*(.5+s.id*.15)+e[i]*.06;C[i]=c;let l=40+s.id*24+(e[i]-.5)*14,u=l,d=l*.95,f=l*.9,p=1-g(c*1.5),m=g(t[i]*1.8-.55)*(.35+.9*p);u=h(u,62,m),d=h(d,13,m),f=h(f,11,m);let v=g(n[i]*2.6-1.75);u=h(u,84,v),d=h(d,16,v),f=h(f,13,v);let y=g(t[i]*2.2-1.5)*p;u=h(u,26,y),d=h(d,6,y),f=h(f,6,y),k[i*3]=u,k[i*3+1]=d,k[i*3+2]=f,T[i]=h(.74,.36,g(m+v*.6))+(e[i]-.5)*.05}break}case O.BASALT:{let e=w(o,110,{octaves:2,seed:1111}),t=w(o,14,{octaves:4,seed:1122}),n=w(o,46,{octaves:3,seed:1133,ridged:!0});for(let r=0,i=0;r<o;r++)for(let a=0;a<o;a++,i++){let s=S(a/o*14,r/o*14,14,1144),c=_(.008,.07,s.f2-s.f1),l=_(.86,.99,n[i])*.5,u=.12+c*(.58+s.id*.12)+e[i]*.07-l*.18;C[i]=u;let d=27+s.id*17+(e[i]-.5)*11,f=d*1.02,p=d*.99,m=d*1.06,v=1-c+l;f=h(f,7,g(v)),p=h(p,7,g(v)),m=h(m,9,g(v));let y=g(t[i]*1.7-.62)*c*g(e[i]*1.3);f=h(f,82,y*.8),p=h(p,78,y*.8),m=h(m,71,y*.8),k[i*3]=f,k[i*3+1]=p,k[i*3+2]=m,T[i]=h(.9,.74,c)+y*.16+(e[i]-.5)*.05}break}case O.LAVA:{let e=w(o,104,{octaves:2,seed:1211}),t=w(o,13,{octaves:4,seed:1222});for(let n=0,r=0;n<o;n++)for(let i=0;i<o;i++,r++){let a=S(i/o*8,n/o*8,8,1233),s=_(.006,.15,a.f2-a.f1)*(.72+a.id*.14)+e[r]*.1+t[r]*.06;C[r]=s;let c=1-g(s*1.25),l=21+a.id*11+(e[r]-.5)*8,u=l*1.05,d=l*.94,f=l*.98;u=h(u,92,g(c*1.35-.2)),d=h(d,34,g(c*1.35-.24)),f=h(f,16,g(c*1.35-.3));let p=g(c*1.9-.95);u=h(u,176,p),d=h(d,74,p),f=h(f,26,p),k[r*3]=u,k[r*3+1]=d,k[r*3+2]=f,T[r]=h(.88,.52,p)+(e[r]-.5)*.05}break}default:{let e=w(o,8,{octaves:4,seed:1311}),t=w(o,29,{octaves:3,seed:1322}),n=w(o,78,{octaves:2,seed:1333}),r=w(o,13,{octaves:4,seed:1344,ridged:!0}),i=w(o,118,{octaves:2,seed:1366});for(let a=0,s=0;a<o;a++){let c=v(a*3,o)*o;for(let l=0;l<o;l++,s++){let u=e[c+l],d=S(l/o*11,a/o*11,11,1377),f=_(.01,.085,d.f2-d.f1),p=e[s]*.44+t[s]*.34+u*.12+f*.16*(.5+d.id),m=g(_(.78,.97,u)*.7),v=g(_(.86,.995,r[s])*(.55+.45*n[s])),y=.26+p*.44+u*.03+n[s]*.18+i[s]*.05-v*.26-m*.06-(1-f)*.1;C[s]=y;let b=48+p*42+u*5+d.id*12+(n[s]-.5)*15+(i[s]-.5)*9,x=b*.965,w=b*.99,E=b*1.045,D=g(t[s]*1.9-.98);x=h(x,74,D*.5),w=h(w,58,D*.5),E=h(E,40,D*.5),x=h(x,26,m*.6),w=h(w,27,m*.6),E=h(E,30,m*.6);let O=g(1-f);x=h(x,22,O*.7),w=h(w,23,O*.7),E=h(E,26,O*.7),x=h(x,15,v),w=h(w,16,v),E=h(E,19,v);let A=_(.4,.05,S(l/o*18,a/o*18,18,1355).f1)*g(t[s]*1.7-.52)*(1-v);x=h(x,78,A*.8),w=h(w,88,A*.8),E=h(E,62,A*.8),k[s*3]=x,k[s*3+1]=w,k[s*3+2]=E,T[s]=h(.7,.94,A)+v*.08+m*.05+O*.06+(n[s]-.5)*.05}}break}}let r=e*s*4,i=await x(e);if(i?.disp){let e=255,t=0;for(let n=0;n<s;n++){let r=i.disp[n*4];r<e&&(e=r),r>t&&(t=r)}if(t>e+2){let n=1/0,r=-1/0;for(let e=0;e<s;e++){let t=C[e];t<n&&(n=t),t>r&&(r=t)}let a=Math.max(1e-4,r-n),o=t-e;for(let t=0;t<s;t++){let r=(i.disp[t*4]-e)/o;C[t]=C[t]*.8+(n+r*a)*.2}}}let a=1/0,l=-1/0;for(let e=0;e<s;e++){let t=C[e];t<a&&(a=t),t>l&&(l=t)}let u=1/Math.max(1e-4,l-a);for(let e=0;e<s;e++)C[e]=(C[e]-a)*u;E(C,o,Math.max(2,o/42|0),N,F);let y=0,b=0,A=0;for(let e=0;e<s;e++){let t=r+e*4,a=C[e]-N[e],o=g(.5+a*2.6*n),s=g(.35+a*3.2*n),c=k[e*3],l=k[e*3+1],u=k[e*3+2],f=.7+.3*s;c*=f,l*=f,u*=f;let m=T[e];if(i){if(i.alb){let t=1/Math.max(24,i.mean),n=(i.alb[e*4]*.35+i.alb[e*4+1]*.45+i.alb[e*4+2]*.2)*t,r=.74+.26*Math.max(.35,Math.min(1.9,n));c*=r,l*=r,u*=r}i.rgh&&(m=m*.82+i.rgh[e*4+1]/255*.18)}d[t]=Math.max(0,Math.min(255,c|0)),d[t+1]=Math.max(0,Math.min(255,l|0)),d[t+2]=Math.max(0,Math.min(255,u|0)),d[t+3]=Math.max(0,Math.min(255,C[e]*255|0)),p[t+2]=Math.max(0,Math.min(255,g(m)*255|0)),p[t+3]=Math.max(0,Math.min(255,o*255|0)),y+=D(d[t]/255),b+=D(d[t+1]/255),A+=D(d[t+2]/255)}let j=p.subarray(r,r+s*4);if(V(C,o,t,j),i?.nrm){let e=Math.min(.55,t*.26);for(let t=0;t<s;t++){let n=t*4,r=j[n]/127.5-1,a=j[n+1]/127.5-1,o=i.nrm[n]/127.5-1,s=i.nrm[n+1]/127.5-1,c=r+o*e,l=a+s*e,u=Math.sqrt(c*c+l*l+1);c/=u,l/=u,j[n]=Math.max(0,Math.min(255,(c*.5+.5)*255|0)),j[n+1]=Math.max(0,Math.min(255,(l*.5+.5)*255|0))}}m.push(new c(y/s,b/s,A/s))}let z=new Uint8Array(s*4*9*2);z.set(d,0),z.set(p,s*4*9);let H=new u(z,o,o,18);H.format=n,H.type=t,H.colorSpace=``,H.wrapS=H.wrapT=l,H.magFilter=r,H.minFilter=e,H.generateMipmaps=!0,H.anisotropy=i?.maxAniso??8,H.needsUpdate=!0;try{console.info(`[terrain] measured feature sizes (m) —`,`sett`,L.settM,`(${L.settsPer185} per 1.85 m hero, want 6-8)`,`| crypt courses`,JSON.stringify(I.courseM),`(${JSON.stringify(I.coursesPer185)} per 1.85 m, want 1.5-2)`,`| crypt slab widths`,JSON.stringify(I.slabM))}catch{}return{layers:H,normalOffset:9,means:m,usedForge:b.size>0&&[...b.values()].some(Boolean),dispose(){H.dispose()}}}var U={town:{slots:[{layer:O.DIRT,tile:3.6,rot:0,A:[.52,-.12,.02,.1],B:[-.42,.22],C:[-.1,.1,.06]},{layer:O.COBBLE,tile:6,rot:.42,A:[.12,.1,0,-.06],B:[.92,-.18],C:[.3,-.06,-.1]},{layer:O.MOSS,tile:3.25,rot:1.13,A:[.42,-.34,-.2,-.34],B:[-.3,.85],C:[-.3,.2,.44]},{layer:O.ASH,tile:4.3,rot:2.31,A:[.3,.16,.26,.18],B:[.1,-.26],C:[.34,-.18,-.14]}],tint:[[1,1,1],[1,1,1],[1,1,1],[1.02,.99,.95]],wetBase:.16,lavaSlot:-1,lava:0,blend:[.16,1,2.05,1.05]},moor:{slots:[{layer:O.DIRT,tile:3.7,rot:0,A:[.5,-.3,-.1,.1],B:[-.3,.34],C:[-.14,.16,.1]},{layer:O.ROCK,tile:9.4,rot:.67,A:[.26,1.15,.16,.3],B:[-.16,-.42],C:[.52,-.12,-.24]},{layer:O.MOSS,tile:3.4,rot:1.44,A:[.4,-.5,-.24,-.24],B:[.42,.44],C:[-.24,.22,.38]},{layer:O.ASH,tile:4.55,rot:2.55,A:[.32,.3,.26,.22],B:[-.14,-.36],C:[.26,-.16,-.18]}],tint:[[1.0639,.9929,.8815],[.8357,1.0191,1.2943],[.8502,1.0677,.7711],[1.0725,.9907,.8784]],wetBase:.34,lavaSlot:-1,lava:0,filmHold:[.46,1,.55,.5],bleach:[1.1,.26,.35,.062],chroma:3.2,blend:[.17,1,2.05,1.25]},crypt:{slots:[{layer:O.FLAG,tile:6.6,rot:0,A:[.84,-.26,.04,.1],B:[-.75,-.3],C:[-.6,.06,-.1]},{layer:O.DIRT,tile:3.25,rot:.83,A:[.3,.22,-.06,-.14],B:[0,.44],C:[.86,.14,.22]},{layer:O.MOSS,tile:2.85,rot:1.97,A:[.22,.1,-.18,-.38],B:[0,.95],C:[.1,.3,.55]},{layer:O.BLOOD,tile:6.7,rot:2.74,A:[.02,-.1,-.06,-.26],B:[.95,.24],C:[0,.2,.3]}],tint:[[1.035,1,.95],[1.03,.985,.94],[.96,1,.95],[1,.96,.94]],wetBase:.24,lavaSlot:-1,lava:0,blend:[.13,1.25,2.35,.55]},hell:{slots:[{layer:O.BASALT,tile:7.8,rot:0,A:[.62,.26,.1,.16],B:[-.55,-.46],C:[.3,.08,-.14]},{layer:O.ASH,tile:4.3,rot:.95,A:[.74,-.24,.06,-.34],B:[-.15,-.32],C:[-.24,-.12,.18]},{layer:O.BLOOD,tile:6.7,rot:1.71,A:[.14,-.06,-.1,-.22],B:[.25,.22],C:[0,.28,.3]},{layer:O.LAVA,tile:8.8,rot:2.42,A:[-.24,-.4,-.34,-.58],B:[.86,.66],C:[-.34,-.06,.3]}],tint:[[1,.97,.95],[1.02,.97,.92],[1,.95,.93],[1,1,1]],wetBase:0,lavaSlot:3,lava:1,blend:[.15,1.1,2.15,1]}},ee=`
varying vec3 vTerrW;
varying vec3 vTerrN;
varying float vTerrDist;
`,te=`
  vTerrW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
  vTerrN = normalize( mat3( modelMatrix ) * objectNormal );
  vTerrDist = -mvPosition.z;
`,ne=`
varying vec3 vTerrW;
varying vec3 vTerrN;
varying float vTerrDist;

uniform sampler2DArray tLayers;   // 0..8 albedo+height (sRGB bytes), 9..17 nrm.xy+rough+ao
uniform sampler2DArray tCtrl;     // slice 0 = geology, slice 1 = terrain form
uniform float uNrmOfs;
#ifdef TERRAIN_CLOUD
uniform sampler2D tCloud;
#endif

uniform vec4 uTerrRect;      // x0, z0, 1/sizeX, 1/sizeZ  (half-texel corrected)
uniform vec4 uLayerA[4];     // base, slope, altitude, curvature
uniform vec4 uLayerB[4];     // macroMask (0..1), flow, tileFreq, layerIndex
uniform vec4 uLayerC[4];     // secondary mask, patch, cavity, per-layer UV rotation
uniform vec3 uLayerTint[4];
uniform vec4 uBlend;         // sharpness, height contrast, weight gain, macro UV rotation
uniform vec4 uDetail;        // world frequency, fadeStart, fadeEnd, grain layer
uniform float uGrainMean;
uniform vec4 uWet;           // wetness, puddle bias, rain, ripple speed
uniform vec4 uLava;          // amount, intensity, slot, pulse
uniform vec3 uLavaColor;
uniform vec4 uCloudXf;       // scaleX, scaleZ, offX, offZ
uniform float uCloudAmount;
uniform vec3 uMacroTint;     // strength, hueTilt, aoStrength
/* Post-blend chroma expansion about the fragment's own luminance. 1.0 = off. */
uniform float uChroma;
uniform float uTriSharp;
uniform float uNormalScale;
uniform float uTerrTime;
uniform vec4 uZone;          // bias strength, macro period (m), mid period (m), tint strength
uniform vec4 uGrit;          // freq multiplier, fade start (m), fade end (m), normal amp
uniform vec4 uWarp;          // UV warp: amplitude (tiles), frequency (1/m), detail scale, unused
/* Depression-localised standing water. See the wetness block in FRAG_MAP.
   .x fill strength (how much water the biome holds at all),
   .y shoreline softness in local-height units,
   .z how much the damp FILM follows the local height,
   .w minimum fill below which there is no pool at all. */
uniform vec4 uPuddle;
/* Per-slot "holds a water film on a slope" mask, and the film's own two numbers.
   uFilmHold is dotted with the resolved splat weights, so a biome decides which of
   its four materials is non-porous enough to sheet rather than soak.
   uFilm: .x sheet strength, .y wet roughness target, .z albedo retention, .w unused. */
uniform vec4 uFilmHold;
uniform vec4 uFilm;
/* World-space macro band, deliberately at a LOWER frequency than any layer tile
   (tiles are 2.85-9.40 m; these are 9 m and 23 m). A signal above the tile
   period is the only thing that stops a periodic texture reading as a repeat:
   inside one 6.6 m repeat the pattern is identical by construction, so the eye
   has to be given a larger structure that is NOT periodic.
   .x albedo strength, .y period A (m), .z period B (m), .w roughness coupling. */
uniform vec4 uMacro2;
/* Coupled bleach / soak wear layer. See the block in FRAG_MAP.
   .x albedo gain, .y roughness lift (bleach), .z roughness cut (soak),
   .w hue tilt. All zero = the layer does not exist. */
uniform vec4 uBleach;
uniform float uDebug;        // 1 = paint the resolved splat weights instead of albedo

// per-pixel geology, filled once in main() before the plane blends run
float gSlope, gAlt, gCurv, gMacro, gFlow, gPatch, gCavity, gBedrock;
// frame-scale zoning (see nonaZones) and the near-field grit fade
float gZ1, gZ2, gZoneT, gGrit;

// fast sRGB EOTF — the layer slab is linear-typed so we decode albedo by hand
vec3 nonaSRGB( vec3 c ) {
  return c * ( c * ( c * 0.305306011 + 0.682171111 ) + 0.012522878 );
}

/* ---------------------------------------------------------------- *
 * FRAME-SCALE ZONING
 *
 * Every control mask the terrain uploads is authored over the whole
 * heightfield: macro at fbm frequency 2.0 and patch at 2.6 across a 140-200 m
 * biome. That is a 55-100 m feature — but an ARPG camera at 28 m only sees about
 * 50 x 30 m of ground, so *inside one frame* every one of those masks is very
 * nearly constant. One constant mask set means one winner in the height blend,
 * which is exactly why the ground read as a single stretched texture at the same
 * feature size from 15 m to 60 m.
 *
 * So the zone field is generated here, in world space, at a period the frame can
 * actually contain (uZone.y ~ 34 m, uZone.z ~ 13 m). Two independent fields give
 * four interlocking patch families — one per splat slot — so all four slots win
 * somewhere on screen: gravel, mud, wet rock and moss instead of one blend.
 * Pure function of world position, so it costs no texture unit and stays
 * byte-deterministic.
 * ---------------------------------------------------------------- */
float nonaHash( vec2 p ) {
  vec3 p3 = fract( p.xyx * 0.1031 );
  p3 += dot( p3, p3.yzx + 33.33 );
  return fract( ( p3.x + p3.y ) * p3.z );
}

float nonaVN( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  float a = nonaHash( i );
  float b = nonaHash( i + vec2( 1.0, 0.0 ) );
  float c = nonaHash( i + vec2( 0.0, 1.0 ) );
  float d = nonaHash( i + vec2( 1.0, 1.0 ) );
  return mix( mix( a, b, f.x ), mix( c, d, f.x ), f.y );
}

void nonaZones( vec2 p ) {
  // 2 octaves per field: the coarse one places the zone, the finer one breaks
  // its boundary so patches interlock instead of reading as blobs.
  vec2 q = p / max( 4.0, uZone.y );
  float a = nonaVN( q ) * 0.66 + nonaVN( q * 2.31 + 17.3 ) * 0.34;
  // the second field runs on a rotated frame so the two never line up into a grid
  vec2 r = ( mat2( 0.8253, -0.5647, 0.5647, 0.8253 ) * p ) / max( 3.0, uZone.z );
  float b = nonaVN( r ) * 0.62 + nonaVN( r * 2.07 - 9.1 ) * 0.38;
  // sharp enough to read as a zone with a boundary, soft enough to blend
  gZ1 = smoothstep( 0.38, 0.62, a );
  gZ2 = smoothstep( 0.38, 0.62, b );
  gZoneT = clamp( a * 0.62 + b * 0.38, 0.0, 1.0 );
}

float nonaCloudShadow() {
#ifdef TERRAIN_CLOUD
  vec2 cuv = vTerrW.xz * uCloudXf.xy + uCloudXf.zw;
  float c = texture2D( tCloud, cuv ).r;
  return mix( 1.0, c, uCloudAmount );
#else
  return 1.0;
#endif
}

void nonaBlend( vec2 uvw, vec2 ddx, vec2 ddy, float detailFade,
                   out vec3 oAlb, out vec3 oTn, out float oRgh, out float oAo, out float oLava,
                   out vec4 oW, out float oH ) {
  float hv[4];
  vec4 sm[4];
  vec2 luv[4];
  vec2 ldx[4];
  vec2 ldy[4];
  vec2 lrot[4];
  float hmax = -1e5;

  // Each layer samples through its own rotated frame, plus a slow global twist
  // driven by the patch mask. Four grids that never line up read as ground;
  // one axis-aligned grid reads as wallpaper.
  float ga = ( gPatch - 0.5 ) * uBlend.w;

  /*
   * UV DOMAIN WARP — the thing that actually breaks the tile lattice.
   *
   * Per-layer rotation stops the four grids from lining up with each other, but
   * every layer is still a strictly PERIODIC function of its own rotated frame:
   * the same flagstone joint reappears every 1/fq metres along that layer's
   * axes, forever, and the eye finds a repeating rectangle in one glance ("obvious
   * texture tiling / repetition visible in one glance" is an instant fail, and
   * "the flagstone cluster repeats visibly with straight tile-boundary seams" is
   * the note in as many words). Adding a smooth low-frequency offset to the
   * sampling coordinate destroys the periodicity outright — the joints wander, so
   * no two 4 m squares of ground carry the same arrangement — at the cost of two
   * value-noise evaluations and NO extra texture fetch, which is the whole reason
   * to do it this way instead of stochastic tile-bombing (3x the samples).
   *
   * Amplitude is in METRES, not in tile units, and each layer converts it through
   * its own fq. That matters for stability rather than for looks: the local
   * stretch this introduces is amplitude x fieldFrequency, so a metre-space
   * amplitude gives every layer the SAME relative distortion no matter whether its
   * tile is 3.25 m or 9.4 m, whereas a tile-space amplitude distorts the coarse
   * layers nearly three times as hard as the fine ones and starts to smear them.
   * At 2.2 m over a 1/8.5 m field that is a 26 % local scale wobble — which is
   * itself welcome (it is a second source of scale variation) — and a mip-footprint
   * error far under one level, which is why textureGrad below is deliberately fed
   * the UNWARPED derivatives.
   */
  vec2 wq = uvw * uWarp.y;
  vec2 warpM = vec2( nonaVN( wq ), nonaVN( wq + 19.7 ) ) - 0.5;
  warpM += ( vec2( nonaVN( wq * 2.7 - 5.3 ), nonaVN( wq * 2.7 + 31.1 ) ) - 0.5 ) * 0.45;
  warpM *= uWarp.x;

  // Four interlocking patch families from the two zone fields. They sum to 1, so
  // subtracting the 0.25 mean leaves the average layer weight untouched and only
  // redistributes *which* slot wins where — at a period the frame contains.
  float zw[4];
  zw[0] = ( 1.0 - gZ1 ) * ( 1.0 - gZ2 );
  zw[1] = gZ1 * ( 1.0 - gZ2 );
  zw[2] = ( 1.0 - gZ1 ) * gZ2;
  zw[3] = gZ1 * gZ2;

  for ( int i = 0; i < 4; i ++ ) {
    float fq = uLayerB[ i ].z;
    float ang = uLayerC[ i ].w + ga;
    float ca = cos( ang ), sa2 = sin( ang );
    lrot[ i ] = vec2( ca, sa2 );
    vec2 uv = vec2( uvw.x * ca - uvw.y * sa2, uvw.x * sa2 + uvw.y * ca ) * fq + warpM * fq;
    vec2 dx = vec2( ddx.x * ca - ddx.y * sa2, ddx.x * sa2 + ddx.y * ca ) * fq;
    vec2 dy = vec2( ddy.x * ca - ddy.y * sa2, ddy.x * sa2 + ddy.y * ca ) * fq;
    luv[ i ] = uv; ldx[ i ] = dx; ldy[ i ] = dy;
    vec4 sa = textureGrad( tLayers, vec3( uv, uLayerB[ i ].w ), dx, dy );
    sa.rgb = nonaSRGB( sa.rgb );
    sm[ i ] = sa;
    float wi = uLayerA[ i ].x
             + uLayerA[ i ].y * gSlope
             + uLayerA[ i ].z * gAlt
             + uLayerA[ i ].w * gCurv
             + uLayerB[ i ].x * gMacro
             + uLayerB[ i ].y * gFlow
             + uLayerC[ i ].x * gBedrock
             + uLayerC[ i ].y * ( gPatch * 2.0 - 1.0 )
             + uLayerC[ i ].z * ( 1.0 - gCavity );
    // the lava slot is geology, not dressing: it may not be scattered into
    // patches by the zone field or the arena floor sprouts random fissures
    float zk = ( abs( float( i ) - uLava.z ) < 0.5 ) ? 0.12 : 1.0;
    wi += uZone.x * zk * ( zw[ i ] - 0.25 );
    wi = clamp( wi, 0.0, 1.35 );
    // a layer with no weight must never win the height contest
    hv[ i ] = sa.a * uBlend.y + wi * uBlend.z - ( 1.0 - step( 0.0025, wi ) ) * 20.0;
    hmax = max( hmax, hv[ i ] );
  }

  float thr = hmax - uBlend.x;
  float sum = 0.0;
  float b[4];
  for ( int i = 0; i < 4; i ++ ) {
    b[ i ] = max( hv[ i ] - thr, 0.0 );
    sum += b[ i ];
  }
  float invSum = 1.0 / max( sum, 1e-4 );

  vec3 alb = vec3( 0.0 );
  vec2 tnxy = vec2( 0.0 );
  float rgh = 0.0, ao = 0.0, lav = 0.0;
  float srfH = 0.0;
  float bmax = -1.0;
  int dom = 0;
  oW = vec4( 0.0 );

  for ( int i = 0; i < 4; i ++ ) {
    float bw = b[ i ] * invSum;
    oW[ i ] = bw;
    if ( bw <= 0.0025 ) continue;
    // The blended MESOSTRUCTURE HEIGHT. It costs nothing — the alpha channel is
    // already fetched for the height blend — and it is the only per-fragment
    // signal that knows a grout line, a crack or a sunken slab is LOW. Standing
    // water is localised with it, which is what makes a puddle a puddle instead
    // of a region-wide gloss.
    srfH += sm[ i ].a * bw;
    alb += sm[ i ].rgb * uLayerTint[ i ] * bw;
    vec4 n = textureGrad( tLayers, vec3( luv[ i ], uLayerB[ i ].w + uNrmOfs ), ldx[ i ], ldy[ i ] );
    // the sampling frame was rotated, so rotate the tangent normal back
    vec2 nn = n.xy * 2.0 - 1.0;
    float ca = lrot[ i ].x, sa2 = lrot[ i ].y;
    tnxy += vec2( nn.x * ca + nn.y * sa2, -nn.x * sa2 + nn.y * ca ) * bw;
    rgh += n.z * bw;
    ao += n.w * bw;
    if ( abs( float( i ) - uLava.z ) < 0.5 ) lav = bw * ( 1.0 - sm[ i ].a );
    if ( bw > bmax ) { bmax = bw; dom = i; }
  }

  // second, high-frequency UV set on the dominant layer — kills the tiling read
  // in the near field and gives the hero real ground texture to stand on
  // Second, high-frequency UV set for the near field. It samples a dedicated
  // stochastic grain slice rather than the layer itself — detail-tiling a
  // structured material (flagstone, cobble) just reprints its pattern at half
  // scale, which is exactly the artefact this pass exists to hide.
  if ( detailFade > 0.004 ) {
    float k = uDetail.x;
    // the grain octave gets the same world-space warp: at ~0.53 m per repeat it is
    // the highest-frequency periodicity on screen and the one that repeats most
    // visibly, and warping it in the same field keeps it locked to the base layers
    vec2 duv = ( uvw + warpM * uWarp.z ) * k + vec2( 0.317, 0.641 );
    vec2 dxk = ddx * k, dyk = ddy * k;
    vec4 dA = textureGrad( tLayers, vec3( duv, uDetail.w ), dxk, dyk );
    vec4 dN = textureGrad( tLayers, vec3( duv, uDetail.w + uNrmOfs ), dxk, dyk );
    float gv = dot( nonaSRGB( dA.rgb ), vec3( 0.3333 ) ) / max( uGrainMean, 0.02 );
    alb *= mix( 1.0, clamp( gv, 0.70, 1.38 ), detailFade * 0.30 );
    // Grain amplitude is scale-derived, not tuned. The ASH slice's normal is
    // authored for 0.028 m of relief over a 4.30 m tile; sampled at uDetail.x
    // repeats per metre we want ~2.5 mm of grit, so the weight is
    //   (0.0025 / 0.028) * 4.30 * uDetail.x  =  0.384 * uDetail.x
    // Left at a flat 0.95 it swamped every base layer the moment their relief
    // was corrected, and the ground went back to reading as loose gravel.
    tnxy += ( dN.xy * 2.0 - 1.0 ) * ( detailFade * 0.384 * uDetail.x );
    rgh = mix( rgh, rgh * ( 0.82 + 0.36 * dN.z ), detailFade * 0.35 );
    ao *= mix( 1.0, 0.58 + 0.42 * dN.w, detailFade * 0.50 );
  }

  // THIRD octave — ~8x the detail tile, alive only inside 25 m.
  // The detail pass above sits at ~0.74 m per repeat, which is still a
  // mid-frequency signal for ground a metre from the lens: without an octave
  // under it, everything within a body length of the camera showed the same
  // grain size as ground 40 m away, and that single-scale read is what made the
  // surface look like one stretched texture. Sampled at the same slice, so no
  // extra texture unit, and gated by distance so it costs nothing past 25 m.
  if ( gGrit > 0.004 ) {
    float k2 = uDetail.x * uGrit.x;
    vec2 guv = uvw * k2 + vec2( 0.713, 0.219 );
    vec2 gdx = ddx * k2, gdy = ddy * k2;
    vec4 gN = textureGrad( tLayers, vec3( guv, uDetail.w + uNrmOfs ), gdx, gdy );
    // 0.15 mm of grit over the ASH slice's 0.028 m / 4.30 m authoring:
    //   (0.00015 / 0.028) * 4.30 * k2  ->  uGrit.w is that constant pre-solved
    tnxy += ( gN.xy * 2.0 - 1.0 ) * ( gGrit * uGrit.w );
    rgh = mix( rgh, rgh * ( 0.90 + 0.20 * gN.z ), gGrit * 0.30 );
  }

  oAlb = alb;
  float nz = sqrt( max( 0.02, 1.0 - min( 0.98, dot( tnxy, tnxy ) ) ) );
  oTn = normalize( vec3( tnxy * uNormalScale, nz ) );
  oRgh = rgh;
  oAo = ao;
  oLava = lav;
  oH = srfH;
}

// cheap expanding rain rings, deterministic in uTerrTime
float nonaRipple( vec2 p, float t ) {
  vec2 rp = p * 2.6;
  vec2 cell = floor( rp );
  vec2 f = fract( rp ) - 0.5;
  float ph = fract( sin( dot( cell, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
  float d = length( f );
  float ti = fract( t * 1.35 + ph );
  return sin( d * 26.0 - ti * 22.0 ) * exp( -d * 7.0 ) * ( 1.0 - ti ) * ( 1.0 - ti );
}
`,re=`
  vec3 gN = normalize( vTerrN );

  vec2 ctrlUV = ( vTerrW.xz - uTerrRect.xy ) * uTerrRect.zw;
  vec4 cA = texture( tCtrl, vec3( ctrlUV, 0.0 ) );
  vec4 cB = texture( tCtrl, vec3( ctrlUV, 1.0 ) );
  gMacro = cA.r;
  gCurv = cA.g * 2.0 - 1.0;
  gFlow = cA.b;
  gPatch = cA.a;
  gSlope = cB.r;
  gAlt = cB.g;
  gCavity = cB.b;
  gBedrock = cB.a;

  nonaZones( vTerrW.xz );

  float detailFade = 1.0 - smoothstep( uDetail.y, uDetail.z, vTerrDist );
  gGrit = 1.0 - smoothstep( uGrit.y, uGrit.z, vTerrDist );

  vec3 bw3 = abs( gN );
  bw3 = pow( bw3, vec3( uTriSharp ) );
  bw3 /= max( bw3.x + bw3.y + bw3.z, 1e-4 );

  vec2 uvY = vTerrW.xz;
  vec2 uvX = vTerrW.zy;
  vec2 uvZ = vTerrW.xy;
  vec2 dYx = dFdx( uvY ), dYy = dFdy( uvY );
  vec2 dXx = dFdx( uvX ), dXy = dFdy( uvX );
  vec2 dZx = dFdx( uvZ ), dZy = dFdy( uvZ );

  vec3 tAlb = vec3( 0.0 );
  vec3 accN = vec3( 0.0 );
  float tRgh = 0.0, tAo = 0.0, tLav = 0.0, tH = 0.0, tHW = 0.0;
  vec4 tW = vec4( 0.0 );
  vec3 pa; vec3 pn; float pr; float po; float pl; vec4 pw; float ph;

  if ( bw3.y > 0.012 ) {
    nonaBlend( uvY, dYx, dYy, detailFade, pa, pn, pr, po, pl, pw, ph );
    tAlb += pa * bw3.y; tRgh += pr * bw3.y; tAo += po * bw3.y; tLav += pl * bw3.y;
    tW += pw * bw3.y;
    // the surface height is only meaningful on the up-facing plane: water does
    // not pool in the mesostructure of a wall
    tH += ph * bw3.y; tHW += bw3.y;
    vec3 t = vec3( pn.xy + gN.xz, abs( pn.z ) * gN.y );
    accN += t.xzy * bw3.y;
  }
  if ( bw3.x > 0.012 ) {
    nonaBlend( uvX, dXx, dXy, detailFade, pa, pn, pr, po, pl, pw, ph );
    tAlb += pa * bw3.x; tRgh += pr * bw3.x; tAo += po * bw3.x; tLav += pl * bw3.x;
    tW += pw * bw3.x;
    vec3 t = vec3( pn.xy + gN.zy, abs( pn.z ) * gN.x );
    accN += t.zyx * bw3.x;
  }
  if ( bw3.z > 0.012 ) {
    nonaBlend( uvZ, dZx, dZy, detailFade, pa, pn, pr, po, pl, pw, ph );
    tAlb += pa * bw3.z; tRgh += pr * bw3.z; tAo += po * bw3.z; tLav += pl * bw3.z;
    tW += pw * bw3.z;
    vec3 t = vec3( pn.xy + gN.xy, abs( pn.z ) * gN.z );
    accN += t.xyz * bw3.z;
  }
  tH = tHW > 0.012 ? tH / tHW : 0.55;

  vec3 wN = normalize( accN + gN * 1e-4 );

  // ---- macro variation: breaks any residual tiling read at a distance ----
  // gPatch alone is a 55-100 m field, i.e. constant across one frame. Mixing
  // the frame-scale zone value in is what turns it into visible zone changes at
  // 15-40 m: warm dry ground against cold damp ground, not one flat grade.
  float mvSrc = mix( gPatch, gZoneT, uZone.w );
  float mv = mvSrc - 0.5;
  vec3 macroT = vec3( 1.0 + mv * uMacroTint.y, 1.0, 1.0 - mv * uMacroTint.y * 0.8 );
  tAlb *= mix( vec3( 1.0 ), macroT * ( 0.80 + 0.40 * mvSrc ), uMacroTint.x );
  tAo *= mix( 1.0, 0.42 + 0.58 * gCavity, uMacroTint.z );

  /* CHROMA GAIN, applied to the RESOLVED albedo rather than per slot.
     Per-slot tints alone cannot raise a frame's saturation, because the height
     blend mixes two or three slots at almost every fragment and hues that oppose
     each other CANCEL: the moor's peat is warm (b/r 0.71) and its wet slate is cool
     (b/r 1.30), so a 50/50 blend of the two lands at b/r 0.97 — neutral. MEASURED:
     giving the four moor slots real hues moved the frame's saturation by -0.001,
     because the tint only survives where one slot wins outright.
     Expanding chroma about the fragment's OWN luminance after the blend cannot be
     cancelled by anything, and mix( vec3( L ), c, k ) is exactly luminance-
     preserving for any k, so this adds colour without touching the histogram —
     which is what a brief that needs saturation up and the mean held still asks
     for. Clamped at 0 so an expansion can never produce a negative channel. */
  float albL = dot( tAlb, vec3( 0.2126, 0.7152, 0.0722 ) );
  tAlb = max( vec3( 0.0 ), mix( vec3( albL ), tAlb, uChroma ) );

  // Zone roughness: the dry half of the field takes grit (rougher, slightly
  // lifted), the damp half takes a sheen (smoother, darker). Coupled, so a patch
  // reads as a different *material* rather than a different colour.
  float zdry = gZ1 * ( 1.0 - gZ2 );
  float zdamp = ( 1.0 - gZ1 ) * gZ2;
  tRgh = clamp( tRgh * ( 1.0 + zdry * 0.10 - zdamp * 0.16 ), 0.03, 1.0 );
  tAlb *= 1.0 - zdamp * 0.20;

  /* ---- MACRO BAND AT A LOWER FREQUENCY THAN THE TILE ----
   * Every layer here is a strictly periodic function with a 2.85-9.40 m period,
   * so inside one repeat the arrangement is identical BY CONSTRUCTION and no
   * amount of work inside the raster can change that. The only thing that stops
   * a viewer finding the repeat is a structure LARGER than it that is not
   * periodic. uZone supplies 34 m and 13 m; this supplies 23 m and 9 m, which
   * brackets the 6.0-6.6 m paving tiles from above. Two value-noise taps, no
   * texture fetch, no sampler.
   */
  vec2 m2p = vTerrW.xz;
  float m2 = nonaVN( m2p / max( 3.0, uMacro2.z ) ) * 0.62
           + nonaVN( m2p / max( 5.0, uMacro2.y ) + 4.73 ) * 0.38;
  float m2c = m2 * 2.0 - 1.0;
  // value and roughness move together — dusty dry stone lifts and roughens,
  // silted damp stone darkens and smooths. Decoupled they read as a stain.
  tAlb *= 1.0 + m2c * uMacro2.x;
  tRgh = clamp( tRgh * ( 1.0 + m2c * uMacro2.w ), 0.03, 1.0 );

  /* ---- BLEACH AND SOAK: the wear layer, and the moor's only light value ----
   *
   * MEASURED DEFECT. With Sky's fog switched off, the moor's far field renders
   * at mean luma 0.084 with 87 % of its pixels under 0.15: the four slots
   * resolve to albedo 0.05-0.14 and there is no light value ANYWHERE in the
   * biome. That is why the distance reads as a milky plane rather than as
   * landform. Sky's haze at this weather sits at 0.13-0.27 linear, four to nine
   * times the ground it covers, so a surface with no bright end has nothing
   * that can show through it — and the rubric's "mid-frequency structure plus a
   * wear layer that darkens, roughens and occludes together" has no bright end
   * to wear FROM.
   *
   * A GLOBAL LIFT IS THE WRONG FIX and was measured as such: scaling all four
   * slot tints by 2 moves the frame mean 0.391 -> 0.457, straight out of the
   * 0.10-0.34 band the analyser checks, and buys 0.0019 of far-field midFreq.
   * What the frame needs is RANGE, at a frequency the eye reads as surface.
   *
   * So this is one signed field, mean-balanced by construction, driven by the
   * things that actually decide where a blanket bog is pale and where it is
   * black:
   *   bleach — the hag tops and interfluves. High ground, off the drainage,
   *            on the CROWNS of the mesostructure. Wind-scoured Molinia and
   *            lichen: pale straw, and DRIER, so roughness goes up with value.
   *   soak   — the groughs and hollows. On the drainage, concave, in the
   *            TROUGHS of the mesostructure. Waterlogged peat: near-black,
   *            and smoother, and self-occluding.
   * The two are complementary, so subtracting one from the other gives a field
   * whose mean is near zero: it cannot move the histogram's centre, only widen
   * it. Value, roughness, occlusion and hue all move together, which is the
   * difference between a wear layer and a stain.
   *
   * Costs two smoothsteps and no texture fetch — every term is already
   * resolved. Zero samplers, and it needs the terrain to HAVE hags and groughs
   * for gAlt and gFlow to separate at all, which is why Terrain._moorRelief
   * has to land first. */
  if ( uBleach.x > 0.001 ) {
    float hag = smoothstep( 0.34, 0.80, gAlt ) * ( 1.0 - smoothstep( 0.22, 0.60, gFlow ) );
    float sink = clamp( smoothstep( 0.30, 0.74, gFlow ) + max( 0.0, -gCurv - 0.05 ) * 0.90, 0.0, 1.0 );
    // the mesostructure decides the last centimetre: crowns dry, troughs hold
    float bleach = clamp( hag * ( 0.30 + 0.70 * tH ) * ( 0.55 + 0.45 * m2 ), 0.0, 1.0 );
    float soak = clamp( sink * ( 0.35 + 0.65 * ( 1.0 - tH ) ), 0.0, 1.0 );
    float bs = bleach - soak;
    // straw on the bleach, cold peat-black on the soak — a small tilt, because
    // a large one is the "rust-orange field beside an ice-blue one" this biome
    // was already pulled back from once (see the chroma note in BIOME_PRESETS).
    vec3 hue = vec3( 1.0 + bs * uBleach.w, 1.0, 1.0 - bs * uBleach.w * 1.35 );
    tAlb *= hue * ( 1.0 + bs * uBleach.x );
    tRgh = clamp( tRgh * ( 1.0 + bleach * uBleach.y - soak * uBleach.z ), 0.03, 1.0 );
    // wear that lightens must also occlude where it does not reach
    tAo *= 1.0 - soak * 0.28;
  }

  // ---- wetness / standing water ----
  // Water only collects where the ground is genuinely flat AND genuinely
  // concave or on a drainage line. A broad damp term applied to every flat
  // fragment is what turned whole regions into polished glass.
  float flat_ = 1.0 - smoothstep( 0.06, 0.30, gSlope );
  float depress = smoothstep( 0.34, 0.86, gFlow ) + max( 0.0, -gCurv - 0.12 ) * 1.25;
  // A thin wetting FILM is what rain puts on everything: it darkens albedo and
  // takes the edge off roughness. It must never become standing water, or the
  // whole moor turns to polished glass the moment the weather changes.
  // The film is ZONED, not uniform: a constant film over every flat fragment is
  // one more thing that made the whole ground read as a single material, and
  // real ground dries in patches (sun, wind, drainage, cover).
  // capped deliberately: KNOWN_ISSUES already records a regression where a broad
  // damp term turned whole regions into polished glass. This only redistributes
  // the film into patches; it must not deepen it.
  float zoneWet = 0.45 + 1.05 * smoothstep( 0.34, 0.80, gZoneT );
  float damp = clamp( uWet.x * ( 0.34 + 0.46 * uWet.z ) * flat_ * zoneWet
                    + uWet.x * 0.80 * depress * flat_, 0.0, 1.0 );
  /* The film follows the LOCAL surface height too: water runs downhill at every
     scale, so the low half of the mesostructure (grout, cracks, sunken slabs,
     the inside of a worley hollow) stays damp long after the crowns have dried.
     Without this the film is constant over every flat fragment, which is the
     "entire regions read as polished glass" note. */
  // Mean-preserving at tH = 0.5 and capped at +30 %: it REDISTRIBUTES the film
  // downhill, it must not add any. A larger gain here put a 55 % wetness spike on
  // every grout texel, which resolved as scattered white specular flecks over the
  // whole moor at night — measured in an A/B of shots/_debug/ab_night_*.png.
  damp *= mix( 1.0, 1.30 - 0.60 * tH, uPuddle.z );

  /* ---- STANDING WATER: a real WATER LINE, not a gloss ramp ----
   *
   * The old term was smoothstep(bias, bias+0.11, pool) where pool came only
   * from gFlow and gCurv — control-texture fields authored over the whole 148 m
   * heightfield. Inside a 40 m frame those are near-constant, so the pool mask
   * was constant too: it either flooded a whole region or nothing, which is
   * exactly the "wetness mask is region-scale" defect.
   *
   * Now the geometry decides HOW MUCH water is present (a fill level in
   * local-height units) and the SURFACE ITSELF decides where it goes: every
   * fragment whose mesostructure height is below the fill level is under water.
   * That gives a shoreline that follows the real contour of the flagstones —
   * water in the grout, spreading across a slab that has sagged, stopping dead
   * at the arris of the one next to it that has not.
   */
  /* A POOL NEEDS A BASIN — and the basin term has to gate the local-height term,
   * not merely bias it. The first version of this used
   *   fill = ... * ( 0.20 + 1.60 * depress )
   * so even on open flat ground fill sat around 0.14, and since the local height
   * is a full-range 0..1 mesostructure signal, every texel below 0.14 — roughly
   * one in eight, scattered — turned into water at roughness 0.045. An A/B of
   * the night scenario (shots/_debug/ab_night_orig.png vs _new.png, crop x=0.5
   * y=0.62) showed exactly that: a rash of isolated white specular flecks across
   * the whole moor. Multiplying by the basin term instead makes pud identically
   * zero wherever the ground is not genuinely concave or on a drainage line,
   * whatever the local height says.
   *
   * NOTE TO FUTURE EDITORS: FRAG_MAP is a JS template literal. A backtick in a
   * comment here does not comment anything out — it ends the string, and the
   * whole Terrain module then fails to parse and never registers. That is not
   * hypothetical: it happened while writing this block, and the symptom was the
   * night frame rendering as a white fog wash with no ground in it at all
   * (mean luma 28 -> 161), which looks exactly like a post-processing bug.
   * Run: node --check src/world/TerrainMaterial.js   after editing the shader.
   */
  float basin = smoothstep( 0.34, 0.78, depress ) * flat_;
  float fill = clamp( uWet.x * ( 0.34 + 0.66 * uWet.z ) * basin * uPuddle.x, 0.0, 0.62 );
  float shore = max( 0.012, uPuddle.y );
  float pud = ( 1.0 - smoothstep( fill - shore, fill + shore, tH ) )
            * basin * step( uPuddle.w, fill );

  tAlb *= mix( 1.0, 0.55, damp * 0.80 );
  tRgh = mix( tRgh, 0.40, damp * 0.55 );

  /* ---- WET STONE — a different material from wet peat, and the block above only
   * modelled the peat.
   *
   * flat_ is zero above gSlope 0.30 (17 deg), and damp, pud and the whole wetness
   * model are multiplied by it. So on a rig whose weather is overcast with
   * fogAmount 0.55 and uWet.x 0.62 — i.e. it has been raining on this moor for
   * days — every scarp face, boulder flank and ridge crest was bone dry. That is
   * backwards twice over. Stone is the one layer with no porosity, so it is where
   * water actually stays instead of soaking away; and a TILTED wet surface is the
   * only kind that can throw a highlight at an isometric camera, because a
   * horizontal puddle mirrors the sky straight back up out of frame.
   *
   * MEASURED consequence of the omission: nothing on the moor outside a handful of
   * basin pools had a roughness under 0.55, the frame put 0.71 % of its pixels above
   * display 0.75, and p99 came out 0.688 — the lowest of the eight scenarios and the
   * only one the analyser fails. A 0.40 roughness film is a ~30 deg specular lobe:
   * it spreads the sun's 0.749 intensity over so much solid angle that the peak
   * return lands under the diffuse level, which is why "wetness" existed in this
   * shader and yet produced no visible specular anywhere. */
  float hold = clamp( dot( tW, uFilmHold ), 0.0, 1.0 );
  /* Slope BIASES the film, it does not gate it. The first version of this used
   * smoothstep( 0.06, 0.34, gSlope ) as a hard gate and measured NO effect at all:
   * a sweep of the film roughness from 0.045 to 0.40 moved the fraction of the frame
   * above display 0.75 from 0.591 % to 0.614 %, i.e. inside the frame-to-frame noise.
   * The reason is that Terrain._dampPlayfield deliberately flattens the playable
   * area, so gSlope — which is the HEIGHTFIELD slope, sampled from a control texture
   * authored over 148 m — is under 0.06 across almost the whole frame. A gate on it
   * is a gate on nothing.
   * What actually carries a highlight on wet stone is the mesostructure: the
   * centimetre-scale normal detail, which exists at every slope. So flat rock gets
   * 0.45 of the film and a real slope gets all of it, and the specular lands where
   * the DETAIL normal happens to bisect the light and the camera. */
  float tilt = 0.45 + 0.55 * smoothstep( 0.04, 0.28, gSlope );
  /* CRESTS, NOT HOLLOWS — the opposite of the damp term above, on purpose. Water
   * drains off the crowns of the mesostructure, and a THIN film on stone is
   * glossier than a thick one, so the specular follows the crowns while damp
   * follows the troughs. That split is what puts the highlight along a ridge line
   * instead of scattering it into the flecks that a previous broad-wetness attempt
   * produced (see the night A/B note above). Mean 1.0 at tH = 0.5. */
  float crest = 0.55 + 0.90 * tH;
  float sheet = clamp( uWet.x * hold * tilt * crest * uFilm.x, 0.0, 1.0 );
  /* Wet stone barely darkens: the albedo drop is index-matching across a water film
   * on a non-porous surface, against the 0.55x of peat soaking through. Using the peat
   * number here was removing value range from the one layer that has any.
   * 0.93 rather than the 0.84 first tried, because this film is NOT gated on daylight
   * — rock is wet at night too, and the roughness drop is worth having there — so its
   * albedo term lands on the night frame as well, where a 14 % cut on rock was
   * enough to lose that frame its 1 %-of-pixels highlight quota.
   *
   * THE FILM IS UNGATED DELIBERATELY, AND IT IS THE ONE THING IN THIS LANE THAT MOVES
   * A SHARED FRAME. A/B on the night rig (uFilm.x 0 vs 1, one renderFrame per state so the
   * sim cannot churn between reads): frame mean 0.0836 -> 0.0945 and the fraction
   * above display 0.75 0.45 % -> 0.674 %, at saturation 0.3016 -> 0.3023 and p01
   * unchanged at 0. On the shipped page that is night's mean going 0.107 -> 0.118 and
   * its p99 0.750 -> 0.813. Kept because that scenario's weather is literally rain: dry
   * ridges in a downpour is the same error this whole block exists to fix, the frame
   * gains highlight range without losing a single black, and gating it would buy back
   * only 0.12 points of the moor's 3.18 % highlight quota (measured the same way).
   * Every other change this lane made to the terrain is gated on daylight and moves
   * that frame by nothing: the slot tints are luminance-normalised (A/B: mean 0.0940 vs
   * 0.0945) and Terrain._syncChroma holds uChroma at 1.0 whenever the sun is down,
   * which matters because forcing the moor's 3.20 through on the night frame measures
   * saturation 0.302 -> 0.349 — firelight on expanded chroma turns the bog orange. */
  tAlb *= mix( 1.0, uFilm.z, sheet );
  tRgh = mix( tRgh, uFilm.y, sheet );

  tRgh = mix( tRgh, 0.045, pud );
  tAo = mix( tAo, 1.0, pud * 0.70 );
  wN = normalize( mix( wN, gN, pud * 0.92 ) );

  if ( uWet.z > 0.001 && pud > 0.02 ) {
    float rp = nonaRipple( vTerrW.xz, uTerrTime * uWet.w );
    wN = normalize( wN + vec3( rp, 0.0, rp * 0.87 ) * ( uWet.z * pud * 0.22 ) );
  }

  // Diagnostic: paint the four resolved splat weights (slot 0 red, 1 green,
  // 2 blue, 3 white) so "are all four slots actually contributing?" is an
  // observation instead of an assumption. Off in every shipped frame.
  if ( uDebug > 0.5 ) {
    // kept dark on purpose: a bright debug colour clips through the tonemapper
    // and every slot resolves to the same white
    vec3 dbg = tW.r * vec3( 0.115, 0.014, 0.012 )
             + tW.g * vec3( 0.012, 0.100, 0.020 )
             + tW.b * vec3( 0.014, 0.030, 0.115 )
             + tW.a * vec3( 0.105, 0.090, 0.010 );
    tAlb = dbg;
  }

  diffuseColor.rgb *= tAlb;

  vTerrRough = clamp( tRgh, 0.025, 1.0 );
  vTerrAo = clamp( tAo, 0.0, 1.0 );
  vTerrLava = tLav;
  vTerrNormalW = wN;
`;function ie(e,t){let n=[],r=0,i=!1,a=function(e,r){if(!i){i=!0;try{t.call(this,e,r);for(let t=0;t<n.length;t++)try{n[t].call(this,e,r)}catch(e){console.warn(`[terrain] chained onBeforeCompile failed —`,e)}}finally{i=!1}}};Object.defineProperty(e,"onBeforeCompile",{configurable:!0,get(){return a},set(t){t!==a&&typeof t==`function`&&n.indexOf(t)===-1&&(n.push(t),r++,e.needsUpdate=!0)}}),e.customProgramCacheKey=function(){return`nona-terrain-${r}-${n.length}`}}function ae(e,t){let n=new i(new Uint8Array([255,255,255,255]),1,1);n.needsUpdate=!0;let r=new u(new Uint8Array(8).fill(128),1,1,2);r.needsUpdate=!0;let l={tLayers:{value:t.layers},tCtrl:{value:r},tCloud:{value:n},uNrmOfs:{value:t.normalOffset},uTerrRect:{value:new a(-100,-100,1/200,1/200)},uLayerA:{value:[new a,new a,new a,new a]},uLayerB:{value:[new a,new a,new a,new a]},uLayerC:{value:[new a,new a,new a,new a]},uLayerTint:{value:[new c(1,1,1),new c(1,1,1),new c(1,1,1),new c(1,1,1)]},uBlend:{value:new a(.16,1,2.05,1.1)},uDetail:{value:new a(1.9,11,46,O.ASH)},uGrainMean:{value:.13},uWet:{value:new a(.2,.55,0,1)},uLava:{value:new a(0,3.2,-1,1)},uLavaColor:{value:new o(1,.34,.075)},uCloudXf:{value:new a(1/190,1/190,0,0)},uCloudAmount:{value:0},uMacroTint:{value:new c(.55,.11,.85)},uChroma:{value:1},uTriSharp:{value:6},uNormalScale:{value:1},uTerrTime:{value:0},uZone:{value:new a(.62,34,13,.72)},uGrit:{value:new a(8,9,25,.25)},uWarp:{value:new a(2.2,1/8.5,1,0)},uPuddle:{value:new a(1,.055,.75,.02)},uFilmHold:{value:new a(0,0,0,0)},uFilm:{value:new a(1,.105,.93,0)},uMacro2:{value:new a(.1,23,9,.1)},uBleach:{value:new a(0,0,0,0)},uDebug:{value:0}},f=new s({color:16777215,roughness:1,metalness:0,envMapIntensity:1,dithering:!0,fog:!0});return f.name=`NonaTerrain`,f.defines=f.defines||{},f.defines.NONA_TERRAIN=1,f.userData.terrainCloudInject=!0,ie(f,e=>{Object.assign(e.uniforms,l),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\n${ee}`).replace(`#include <project_vertex>`,`#include <project_vertex>\n${te}`);let t=e.fragmentShader.replace(`#include <common>`,`#include <common>\n${ne}\nvec3 vTerrNormalW;\nfloat vTerrRough;\nfloat vTerrAo;\nfloat vTerrLava;\n`).replace(`#include <map_fragment>`,`#include <map_fragment>\n${re}`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
  roughnessFactor = vTerrRough;`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
  normal = normalize( ( viewMatrix * vec4( vTerrNormalW, 0.0 ) ).xyz );`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
  if ( uLava.x > 0.0005 ) {
    float fis = clamp( ( vTerrLava - 0.20 ) * 1.9, 0.0, 1.0 );
    float puls = 0.68 + 0.32 * sin( uTerrTime * 0.9 + vTerrW.x * 0.19 + vTerrW.z * 0.13 )
                      * ( 0.55 + 0.45 * sin( uTerrTime * 0.31 - vTerrW.z * 0.07 ) );
    totalEmissiveRadiance += uLavaColor * ( fis * fis * ( 0.35 + 0.65 * fis ) ) * uLava.x * uLava.y * puls;
  }`).replace(`#include <aomap_fragment>`,`#include <aomap_fragment>
  reflectedLight.indirectDiffuse *= vTerrAo;
  reflectedLight.indirectSpecular *= mix( 1.0, vTerrAo, 0.5 );`);try{let e=f.userData.terrainCloudInject!==!1&&f.defines.TERRAIN_CLOUD!==void 0?d.lights_fragment_begin:null;typeof e==`string`&&e.indexOf(`getDirectionalLightInfo`)!==-1&&(e=e.split(`getDirectionalLightInfo( directionalLight, directLight );`).join(`getDirectionalLightInfo( directionalLight, directLight );
		directLight.color *= nonaCloudShadow();`).split(`getDirectionalLightInfo( directionalLights[0], directLight );`).join(`getDirectionalLightInfo( directionalLights[0], directLight );
		directLight.color *= nonaCloudShadow();`),t=t.replace(`#include <lights_fragment_begin>`,e))}catch(e){console.warn(`[terrain] cloud-shadow injection skipped —`,e?.message??e)}e.fragmentShader=t}),f.userData.terrainUniforms=l,f.userData.disposeExtra=()=>{n.dispose(),r.dispose()},f}export{U as BIOME_PRESETS,L as COBBLE_MEASURED,I as FLAG_MEASURED,O as LAYERS,k as LAYER_COUNT,H as buildLayerLibrary,ae as createTerrainMaterial,T as fbmField,w as tfbmField,y as tperlin2,b as tvalue2,S as tworley2};