import{a as e,i as t,n,s as r}from"./index-lx3R796n.js";import{$ as i,A as a,Dt as o,Kn as s,Nn as c,On as l,P as u,Pt as d,Q as f,S as p,Tn as m,at as h,er as g,f as _,hn as v,i as y,k as b,o as x,ot as S,p as C,pt as w,s as T,st as E,tr as D}from"./three.core-C--5OK1a.js";var O=[`blood_a`,`blood_b`,`blood_spray`,`blood_pool`,`scorch`,`scorch_burst`,`rime`,`crack`,`crack_web`,`foot_boot`,`foot_claw`,`dust`,`rune_a`,`rune_b`,`rune_c`,`drips`],k=e=>e<0?0:e>1?1:e,A=(e,t,n)=>{if(e===t)return n<e?0:1;let r=k((n-e)/(t-e));return r*r*(3-2*r)},j=Math.PI*2,M=class{constructor(e,n){this.s=e,this.n=e*e,this.cr=new Float32Array(this.n),this.cg=new Float32Array(this.n),this.cb=new Float32Array(this.n),this.cov=new Float32Array(this.n),this.h=new Float32Array(this.n),this.rg=new Float32Array(this.n).fill(.5),this.mk=new Float32Array(this.n),this.rand=t(n),this.seed=n>>>0}put(e,t,n,r,i,a,o,s){if(t<=5e-4)return;t>1&&(t=1);let c=this.cov[e],l=c+t*(1-c);if(l<=1e-6)return;let u=t/l;this.cr[e]+=(n-this.cr[e])*u,this.cg[e]+=(r-this.cg[e])*u,this.cb[e]+=(i-this.cb[e])*u,this.rg[e]+=(a-this.rg[e])*u,this.mk[e]+=(o-this.mk[e])*u,this.h[e]+=s*t,this.cov[e]=l}blob(t,n,r,i,a,o){let s=this.s,c=r*(1+i)+2,l=Math.max(0,Math.floor(t-c)),u=Math.min(s-1,Math.ceil(t+c)),d=Math.max(0,Math.floor(n-c)),f=Math.min(s-1,Math.ceil(n+c));for(let p=d;p<=f;p++){let d=p+.5-n;for(let n=l;n<=u;n++){let l=n+.5-t,u=Math.hypot(l,d);if(u>c)continue;let f=r;if(i>0){let t=l/(u||1),n=d/(u||1),o=e(t*2.1+4.3,n*2.1-1.7,a)-.5,s=e(t*5.3-2.1,n*5.3+3.9,a+91)-.5;f=r*(1+i*(o*1.5+s*.7))}let m=A(f+1.1,f-1.1,u);m<=.002||o(p*s+n,m,l/(f||1),d/(f||1),u/(f||1))}}}capsule(e,t,n,r,i,a,o){let s=this.s,c=Math.max(i,a)+2,l=Math.max(0,Math.floor(Math.min(e,n)-c)),u=Math.min(s-1,Math.ceil(Math.max(e,n)+c)),d=Math.max(0,Math.floor(Math.min(t,r)-c)),f=Math.min(s-1,Math.ceil(Math.max(t,r)+c)),p=n-e,m=r-t,h=p*p+m*m||1e-6;for(let n=d;n<=f;n++)for(let r=l;r<=u;r++){let c=r+.5-e,l=n+.5-t,u=(c*p+l*m)/h;u=u<0?0:u>1?1:u;let d=c-p*u,f=l-m*u,g=Math.hypot(d,f),_=i+(a-i)*u,v=A(_+.85,_-.85,g);v<=.002||o(n*s+r,v,u,g/(_||1))}}ring(t,n,r,i,a,o=0,s=j,c=null){let l=this.s,u=r+i+2+(c?r*(c.amp??0)*2:0),d=Math.max(0,Math.floor(t-u)),f=Math.min(l-1,Math.ceil(t+u)),p=Math.max(0,Math.floor(n-u)),m=Math.min(l-1,Math.ceil(n+u)),h=s-o>=j-1e-4,g=c?c.freq??3.2:0,_=c?c.seed??0:0,v=c?c.amp??.01:0,y=c?c.wamp??.4:0;for(let u=p;u<=m;u++){let p=u+.5-n;for(let n=d;n<=f;n++){let d=n+.5-t,f=Math.hypot(d,p),m=r,b=i;if(c){let t=1/(f||1),n=d*t,a=p*t,o=e(n*g+11.3,a*g-4.1,_)-.5,s=e(n*g*2.7-6.9,a*g*2.7+2.3,_+57)-.5;m=r*(1+v*(o*2+s*.8)),b=Math.max(.9,i*(1+y*s*2.2))}let x=Math.abs(f-m),S=A(b*.5+.75,b*.5-.75,x);if(!(S<=.002)){if(!h){let e=Math.atan2(p,d);e<0&&(e+=j);let t=o,n=s;n<t&&(n+=j);let r=e;if(r<t&&(r+=j),r>n)continue;let i=Math.min(.12,(n-t)*.2);if(S*=A(t,t+i,r)*A(n,n-i,r),S<=.002)continue}a(u*l+n,S,f/(r||1),k(x/Math.max(.5,b*.5)))}}}}glowBleed(e,t,n,r){let i=this.s,a=this.n,o=Math.max(1,Math.round(e)),s=this.mk,c=new Float32Array(a),l=new Float32Array(a);for(let e=0;e<2;e++){for(let e=0;e<i;e++){let t=e*i;for(let e=0;e<i;e++){let n=0,r=0;for(let a=-o;a<=o;a++){let o=e+a;o<0||o>=i||(n+=s[t+o],r++)}c[t+e]=n/(r||1)}}for(let e=0;e<i;e++)for(let t=0;t<i;t++){let n=0,r=0;for(let a=-o;a<=o;a++){let o=e+a;o<0||o>=i||(n+=c[o*i+t],r++)}l[e*i+t]=n/(r||1)}s=l}let u=0;for(let e=0;e<a;e++)l[e]>u&&(u=l[e]);let d=u>1e-5?1/u:0;for(let e=0;e<a;e++){let i=l[e]*d;if(i<=.004)continue;let a=i*i,o=this.cov[e];if(o<.995){let t=k(n*a)*(1-o),i=o+t;if(i>1e-6){let n=t/i;this.cr[e]+=(r[0]-this.cr[e])*n,this.cg[e]+=(r[1]-this.cg[e])*n,this.cb[e]+=(r[2]-this.cb[e])*n,this.rg[e]+=(.62-this.rg[e])*n,this.cov[e]=i}}let s=k(t*a)*(1-k(o)*.92);s>this.mk[e]&&(this.mk[e]=s)}}fadeBorder(e=.055){let t=this.s,n=t*e;for(let e=0;e<t;e++){let r=Math.min(A(0,n,e+.5),A(t,t-n,e+.5));for(let i=0;i<t;i++){let a=Math.min(A(0,n,i+.5),A(t,t-n,i+.5));this.cov[e*t+i]*=a*r}}}},N=[.455,.078,.06],P=[.345,.052,.042],F=[.21,.05,.046];function I(e,t,r,i,a,o=1){e.blob(t,r,i,.3,a,(t,r,i,s,c)=>{let l=k(1-c),u=l*l,d=n(t%e.s*.055,(t/e.s|0)*.055,{octaves:4,seed:a+17}),f=1-A(0,.42,l),p=F[0]+(N[0]-F[0])*u,m=F[1]+(N[1]-F[1])*u,h=F[2]+(N[2]-F[2])*u,g=.78+d*.42;p*=g,m*=g,h*=g;let _=.5-o*.22*u+f*.26+(d-.5)*.1,v=u*.42+f*f*.3+(d-.5)*.12;e.put(t,r,p,m,h,k(_),u*o,v)})}function L(e,t,n,r,i,a,o){let s=t+Math.cos(r)*i,c=n+Math.sin(r)*i;e.capsule(t,n,s,c,a,a*.28,(t,n,r,i)=>{let a=k(1-i)*(1-r*.5),o=P[0]*(.8+a*.55),s=P[1]*(.8+a*.55),c=P[2]*(.8+a*.55);e.put(t,n*(1-r*.35),o,s,c,.36+r*.24,a*.8,.18*a)});let l=a*1.45;e.blob(s,c,l,.3,o,(t,n,r,i,a)=>{let o=k(1-a)**2;e.put(t,n,N[0]*(.72+o*.4),N[1]*(.72+o*.4),N[2]*(.72+o*.4),.5-o*.2,o,o*.4)})}function R(e,t,n,r,i,a,o){let s=t+Math.cos(i)*r*a,c=n+Math.sin(i)*r*a;e.capsule(t,n,s,c,r,r*.22,(t,n,r,i)=>{let a=k(1-i)**2,o=.7+a*.5;e.put(t,n*(1-r*.25),N[0]*o,N[1]*o,N[2]*o,.46-a*.16,a,a*.35)})}function z(e,{dirBias:t=1,cores:n=2,streaks:r=14,sats:i=54,cx:a=.4,spread:o=.55}){let s=e.s,c=e.rand,l=a*s,u=.5*s,d=s*.2;I(e,l,u,d,e.seed);for(let t=1;t<n;t++){let n=c.range(-Math.PI,Math.PI),r=c.range(.55,1.35)*d;I(e,l+Math.cos(n)*r,u+Math.sin(n)*r*.8,d*c.range(.42,.74),e.seed+t*37)}for(let n=0;n<r;n++){let r=c.gauss(0,o)*t,i=s*c.range(.06,.32)*(1-Math.abs(r)*.35),a=s*c.range(.008,.024);L(e,l+Math.cos(r)*d*.8,u+Math.sin(r)*d*.8,r,i,a,e.seed+500+n*13)}for(let n=0;n<i;n++){let r=c(),i=s*(.14+r*r*.36),a=c.gauss(0,o*.75)*t,d=l+Math.cos(a)*i,f=u+Math.sin(a)*i+c.gauss(0,s*.02);d<4||d>s-4||f<4||f>s-4||R(e,d,f,s*(.005+.018*(1-r)*c.range(.4,1.2)),a,c.range(1.4,3.4),e.seed+900+n*7)}}function B(e){let t=e.s,n=e.rand,r=.16*t,i=.5*t;for(let a=0;a<260;a++){let o=n(),s=t*(.02+o*.78),c=n.gauss(0,.4),l=r+Math.cos(c)*s,u=i+Math.sin(c)*s+n.gauss(0,t*.012+s*.1);l<3||l>t-3||u<3||u>t-3||R(e,l,u,t*(.0022+.01*(1-o)*n.range(.3,1.3)),c,n.range(1.2,4.2),e.seed+a*11)}for(let a=0;a<9;a++){let o=n.gauss(0,.32);L(e,r,i+n.gauss(0,t*.02),o,t*n.range(.2,.6),t*n.range(.004,.011),e.seed+300+a)}}function ee(e){let t=e.s,n=e.rand,r=.5*t,i=.5*t;I(e,r,i,t*.335,e.seed,1.25);for(let a=0;a<4;a++){let o=n.range(0,j),s=n.range(.18,.34)*t;I(e,r+Math.cos(o)*s,i+Math.sin(o)*s,t*n.range(.1,.2),e.seed+a*53,1.25)}e.ring(r,i,t*.322,t*.03,(t,n,r)=>{e.put(t,n*.75,F[0]*.85,F[1]*.9,F[2]*.95,.74,.15,.3)});for(let a=0;a<7;a++){let o=n.range(0,j),s=n.range(0,.24)*t;e.blob(r+Math.cos(o)*s,i+Math.sin(o)*s,t*n.range(.012,.045),.5,e.seed+700+a,(t,n,r,i,a)=>{let o=k(1-a);e.put(t,n*.9,F[0]*.62,F[1]*.62,F[2]*.62,.72-o*.1,.1,.22*o)})}for(let a=0;a<10;a++){let o=n.range(0,j);L(e,r+Math.cos(o)*t*.3,i+Math.sin(o)*t*.3,o,t*n.range(.03,.13),t*n.range(.006,.014),e.seed+1200+a)}}function te(e){let t=e.s,n=e.rand;for(let r=0;r<22;r++){let i=t*n.range(.08,.92);L(e,t*n.range(.04,.4),i,n.gauss(0,.22),t*n.range(.12,.55),t*n.range(.005,.02),e.seed+r*19)}for(let r=0;r<60;r++)R(e,t*n(),t*n(),t*n.range(.003,.013),n.gauss(0,.3),n.range(1.2,3),e.seed+400+r)}var V=[.052,.045,.04],ne=[.325,.3,.262];function re(e,t=!1){let i=e.s,a=e.rand,o=.5*i,s=.5*i,c=i*(t?.3:.335);if(e.blob(o,s,c*1.16,.22,e.seed+3,(t,r,a,o,s)=>{let c=n(t%i*.07,(t/i|0)*.07,{octaves:4,seed:e.seed+5}),l=.55+c*.7;e.put(t,r*.62*(.5+c*.8),ne[0]*l,ne[1]*l,ne[2]*l,.8+(c-.5)*.12,0,(c-.5)*.1)}),e.blob(o,s,c*.74,.26,e.seed+11,(t,a,o,s,c)=>{let l=t%i,u=t/i|0,d=k(1-c),f=14/i,p=r(l*f,u*f,e.seed+29),m=A(.34,.06,p.edge)*.42+A(.13,.01,p.edge)*.58,h=n(l*.1,u*.1,{octaves:4,seed:e.seed+41}),g=A(.4,.78,n(l*.02,u*.02,{octaves:3,seed:e.seed+67})),_=.3+.95*n(l*.3,u*.3,{octaves:2,seed:e.seed+89}),v=k(m*k(d*1.8)*g*_),y=.6+h*.85,b=V[0]*y,x=V[1]*y,S=V[2]*y;b+=v*.1,x+=v*.03,S+=v*.008,e.put(t,a*(.72+d*.28),b,x,S,k(.86-v*.42+(h-.5)*.1),v,-.22*d+m*.18)}),t)for(let t=0;t<26;t++){let t=a.range(0,j),n=i*a.range(.1,.42),r=i*a.range(.008,.028);e.capsule(o+Math.cos(t)*c*.5,s+Math.sin(t)*c*.5,o+Math.cos(t)*(c*.5+n),s+Math.sin(t)*(c*.5+n),r,r*.15,(t,n,r,i)=>{let a=k(1-i),o=a*(1-r)*.22;e.put(t,n*(1-r*.5),V[0]+o*.1,V[1]+o*.03,V[2],.84-o*.3,o,-.1*a)})}for(let t=0;t<170;t++){let n=a.range(0,j),r=c*a.range(1,1.45),l=o+Math.cos(n)*r,u=s+Math.sin(n)*r;l<3||l>i-3||u<3||u>i-3||e.blob(l,u,i*a.range(.003,.013),.4,e.seed+800+t,(t,n)=>{e.put(t,n*.55,V[0]*1.5,V[1]*1.5,V[2]*1.5,.9,0,0)})}}function ie(e){let t=e.s,n=e.rand,i=.5*t,a=.5*t,o=t*.34,s=[.36,.47,.56],c=[.69,.8,.88];e.blob(i,a,o,.24,e.seed+7,(n,i,a,o,l)=>{let u=n%t,d=n/t|0,f=k(1-l),p=19/t,m=48/t,h=k(1-r(u*p,d*p,e.seed+61).edge*5.2),g=k(1-r(u*m,d*m,e.seed+83).edge*8),_=1-A(0,.3,f),v=k(h*.8+g*.55+_*1.1),y=.62+h*.3+g*.22,b=s[0]*y+c[0]*v*.3,x=s[1]*y+c[1]*v*.3,S=s[2]*y+c[2]*v*.32;e.put(n,i*(.42+f*.58)*(.55+h*.7),b,x,S,k(.44-v*.3),k(v),h*.35+g*.18)});for(let r=0;r<40;r++){let r=n.range(0,j),s=o*n.range(.45,1.12),l=t*n.range(.004,.013);e.capsule(i+Math.cos(r)*o*.1,a+Math.sin(r)*o*.1,i+Math.cos(r)*s,a+Math.sin(r)*s,l,l*.12,(t,n,r,i)=>{let a=k(1-i);e.put(t,n*(1-r*.45),c[0]*(.7+a*.4),c[1]*(.7+a*.4),c[2]*(.7+a*.4),.2,k(.55+a*.5),a*.5)});for(let t=1;t<=3;t++){let u=t/4,d=i+Math.cos(r)*(o*.1+(s-o*.1)*u),f=a+Math.sin(r)*(o*.1+(s-o*.1)*u);for(let t of[-1,1]){let i=r+t*1.05,a=l*n.range(2.5,6);e.capsule(d,f,d+Math.cos(i)*a,f+Math.sin(i)*a,l*.7,l*.1,(t,n,r,i)=>{let a=k(1-i);e.put(t,n*.8,c[0],c[1],c[2],.22,k(.5+a*.5),a*.4)})}}}}function ae(e,n,r,i,a,o,s,c,l,u){let d=t(s),f=n,p=r,m=i,h=Math.max(3,Math.round(a/(e.s*.055))),g=a/h;for(let t=0;t<h;t++){m=i+d.gauss(0,.2);let n=f+Math.cos(m)*g,r=p+Math.sin(m)*g,_=t/h,v=o*(1-_*.72),y=o*(1-(_+1/h)*.72);if(e.capsule(f,p,n,r,Math.max(.7,v),Math.max(.5,y),u),c>0&&t>0&&d.chance(.32)&&ae(e,n,r,m+d.sign()*d.range(.45,.95),a*d.range(.26,.52),o*.62,s*2654435761+t*7919>>>0,c-1,l,u),f=n,p=r,f<2||f>e.s-2||p<2||p>e.s-2)break}}function oe(e,t=!1){let r=e.s,i=e.rand,a=.5*r,o=.5*r,s=[.312,.292,.258],c=[.4,.378,.336],l=[.038,.034,.03];if(e.blob(a,o,r*(t?.44:.4),.2,e.seed+13,(i,a,o,c,l)=>{let u=n(i%r*.06,(i/r|0)*.06,{octaves:4,seed:e.seed+23}),d=.7+u*.6;e.put(i,a*(t?.22:.34)*(.4+u*.9),s[0]*d,s[1]*d,s[2]*d,.86,0,(u-.5)*.08)}),!t){e.blob(a,o,r*.185,.28,e.seed+31,(t,i,a,o,c)=>{let l=t%r,u=t/r|0,d=k(1-c),f=n(l*.12,u*.12,{octaves:4,seed:e.seed+47}),p=.55+f*.55;e.put(t,i*.92,s[0]*p*.75,s[1]*p*.75,s[2]*p*.72,.88,k(d*.6),-.62*d*d-(f-.5)*.12)}),e.ring(a,o,r*.196,r*.052,(t,i,a)=>{let o=t%r,s=t/r|0,l=n(o*.16,s*.16,{octaves:3,seed:e.seed+59}),u=.75+l*.6;e.put(t,i*(.55+l*.6),c[0]*u,c[1]*u,c[2]*u,.84,0,.55*(.4+l))});for(let t=0;t<34;t++){let n=i.range(0,j),s=r*i.range(.17,.34);e.blob(a+Math.cos(n)*s,o+Math.sin(n)*s,r*i.range(.006,.024),.55,e.seed+600+t,(t,n,r,i,a)=>{let o=k(1-a);e.put(t,n*.95,c[0]*1.05,c[1],c[2]*.95,.8,0,.7*o)})}}let u=(t,n,r,i)=>{let a=k(1-i),o=.6+(1-a)*.9;e.put(t,n,l[0]*o,l[1]*o,l[2]*o,.92,k(a),-1*a-.25)},d=t?14:11;for(let n=0;n<d;n++){let s=n/d*j+i.gauss(0,.16),c=t?0:r*.17;ae(e,a+Math.cos(s)*c,o+Math.sin(s)*c,s,r*i.range(t?.24:.19,t?.46:.32),r*(t?.0115:.019),e.seed+n*7919>>>0,2,l,u)}{let n=t?4:3;for(let s=0;s<n;s++){let n=r*((t?.1:.21)+s*(t?.095:.055)),c=10+s*4;for(let s=0;s<c;s++){if(i.chance(.28))continue;let l=s/c*j+i.gauss(0,.09),d=l+j/c*i.range(.6,1),f=a+Math.cos(l)*n,p=o+Math.sin(l)*n;for(let s=1;s<=4;s++){let c=l+(d-l)*(s/4),m=n*(1+i.gauss(0,.035)),h=a+Math.cos(c)*m,g=o+Math.sin(c)*m;e.capsule(f,p,h,g,r*(t?.01:.013),r*(t?.008:.01),u),f=h,p=g}}}}}function se(t,n,r,i,a,o,s,c){let l=t.s,u=Math.max(...a)+2,d=Math.max(0,Math.floor(n-u)),f=Math.min(l-1,Math.ceil(r+u)),p=Math.max(0,Math.floor(i-u)),m=Math.min(l-1,Math.ceil(i+u)),h=a.length-1,g=r-n;for(let t=p;t<=m;t++){let u=t+.5-i;for(let i=d;i<=f;i++){let d=(i+.5-n)/g,f=d<0?0:d>1?1:d,p=f*h,m=Math.min(h,Math.max(0,Math.floor(p))),_=Math.min(h,m+1),v=p-m,y=a[m]+(a[_]-a[m])*v;if(o>0){let t=e(d*5.5+3.1,u*.06+7.7,s)-.5;y*=1+o*t*2}let b;b=d<0?Math.hypot(i+.5-n,u):d>1?Math.hypot(i+.5-r,u):Math.abs(u);let x=A(y+2.6,y-1.4,b);x<=.002||c(t*l+i,x,f,b/(y||1))}}}function ce(e){let t=e.s,r=[.104,.09,.073],i=(i,a,o,s)=>{let c=i%t,l=i/t|0,u=n(c*.13,l*.13,{octaves:3,seed:e.seed+5}),d=.66+u*.78;e.put(i,a,r[0]*d,r[1]*d,r[2]*d,.7+(u-.5)*.18,k(o),-s*o)},a=[.086,.112,.114,.098,.082,.092,.118,.132,.13,.112,.074,.04].map(e=>e*t);se(e,t*.2,t*.84,t*.5,a,.05,e.seed+1,(e,t,n,r)=>{let a=k(1-r);i(e,t,a,.8)}),se(e,t*.2,t*.84,t*.5,a.map(e=>e*1.14),.06,e.seed+1,(t,n,r,i)=>{i<.82||(e.h[t]+=.5*n,e.rg[t]+=(.66-e.rg[t])*n*.5)});let o=(t,n,r)=>{if(e.cov[t]<.12)return;let i=k(1-r);e.h[t]+=.6*i*n,e.rg[t]+=(.6-e.rg[t])*n*.65,e.mk[t]+=(.85-e.mk[t])*n*.5;let a=n*i*.55;e.cr[t]*=1+a*.85,e.cg[t]*=1+a*.85,e.cb[t]*=1+a*.8};for(let n=0;n<8;n++){let r=t*(.512+n*.038),i=t*(.118-Math.abs(n-3)*.011);e.capsule(r,t*.5-i,r,t*.5+i,t*.0115,t*.0115,(e,t,n,r)=>o(e,t,r))}for(let n=0;n<4;n++){let r=t*(.232+n*.038);e.capsule(r-t*.013,t*.5-t*.086,r+t*.013,t*.5,t*.011,t*.011,(e,t,n,r)=>o(e,t,r)),e.capsule(r-t*.013,t*.5+t*.086,r+t*.013,t*.5,t*.011,t*.011,(e,t,n,r)=>o(e,t,r))}}function le(e){let t=e.s;e.rand;let r=[.094,.082,.067],i=(i,a,o,s)=>{let c=i%t,l=i/t|0,u=n(c*.15,l*.15,{octaves:3,seed:e.seed+9}),d=.64+u*.78;e.put(i,a,r[0]*d,r[1]*d,r[2]*d,.72+(u-.5)*.18,k(o),-s*o)},a=t*.34,o=t*.5,s=[.07,.116,.15,.166,.16,.132,.09].map(e=>e*t);se(e,t*.17,t*.46,o,s,.08,e.seed+3,(e,t,n,r)=>i(e,t,k(1-r),.78));for(let n=-1;n<=1;n++){let r=n*.58,s=a+Math.cos(r)*t*.2,c=o+Math.sin(r)*t*.2;[.038,.07,.078,.062,.034].map(e=>e*t);let l=s+Math.cos(r)*t*.155,u=c+Math.sin(r)*t*.155;e.capsule(s,c,l,u,t*.072,t*.04,(e,t,n,r)=>i(e,t,k(1-r)*(1-n*.15),.76));let d=l+Math.cos(r)*t*.115,f=u+Math.sin(r)*t*.115;e.capsule(l,u,d,f,t*.03,t*.0045,(e,t,n,r)=>i(e,t,k(1-r)*(1-n*.35),1.05))}let c=t*.155,l=o+t*.055;e.capsule(c,l,c-t*.075,l+t*.03,t*.026,t*.005,(e,t,n,r)=>i(e,t,k(1-r)*(1-n*.3),.95)),se(e,t*.17,t*.46,o,s.map(e=>e*1.15),.09,e.seed+3,(t,n,r,i)=>{i<.84||(e.h[t]+=.46*n)})}function ue(e){let t=e.s,r=e.rand,i=.5*t,a=.5*t,o=[.415,.392,.352];for(let s=0;s<26;s++){let c=r.range(0,j),l=t*r.range(0,.24);e.blob(i+Math.cos(c)*l,a+Math.sin(c)*l,t*r.range(.1,.24),.34,e.seed+s*29,(r,i,a,s,c)=>{let l=r%t,u=r/t|0,d=n(l*.05,u*.05,{octaves:5,seed:e.seed+3}),f=k(1-c),p=.7+d*.6;e.put(r,i*.16*f*(.35+d),o[0]*p,o[1]*p,o[2]*p,.92,0,0)})}}var H=[.062,.056,.05];function de(e,n,r,i,a,o,s){let c=t(o),l=c.int(3,5),u=Math.cos(a),d=Math.sin(a),f=(e,t)=>[n+(e*u-t*d)*i,r+(e*d+t*u)*i],p=c.range(-.5,.5),m=c.range(-.9,.9);for(let t=0;t<l;t++){let t=c.range(-.5,.5),n=c.range(-.9,.9),[r,a]=f(p,m),[o,l]=f(t,n);e.capsule(r,a,o,l,Math.max(.7,i*.16),Math.max(.7,i*.16),s),p=t,m=n}}function fe(e,t){let i=e.s;e.rand;let a=.5*i,o=.5*i,s=i*.44,c={amp:.011,wamp:.42,freq:3.1,seed:e.seed+401};e.blob(a,o,s*1.02,.06,e.seed+2,(t,r,a,o,s)=>{let c=k(1-s),l=t%i,u=t/i|0,d=n(l*.05,u*.05,{octaves:4,seed:e.seed+12});e.put(t,r*(.1+c*.16)*(.6+d*.7),H[0]*1.6,H[1]*1.5,H[2]*1.4,.66,0,-.05*c)});let l=(t,a)=>{let o=n(t*.105,a*.105,{octaves:4,seed:e.seed+71}),s=n(t*.39,a*.39,{octaves:2,seed:e.seed+133}),c=A(.34,.05,r(t*21/i,a*21/i,e.seed+211).edge),l=k(.22+o*1.05+(s-.5)*.42)*(1-c*.72),u=A(.34,.72,n(t*.0135,a*.0135,{octaves:3,seed:e.seed+9}))*(.55+.45*A(.3,.66,n(t*.031+13.7,a*.031-8.2,{octaves:2,seed:e.seed+27})));return[.34+.66*l,l,k(u)]},u=(t,n,r,a)=>{let o=t%i,s=t/i|0,c=k(a??0),[u,d,f]=l(o,s),p=A(.06,.86,c),m=1-p,h=(.46+d*.62)*(.72+p*.55),g=k((.05+.95*p)*(.12+1.05*f)*(.3+.78*d));e.put(t,n*u,H[0]*h,H[1]*h,H[2]*h,k(.7-p*.3+(d-.5)*.14),g,-.95*m+p*.22*d)},d=(e,t,n,r)=>u(e,t,0,r??.4);if(t===0){e.ring(a,o,s,i*.016,d,0,j,c),e.ring(a,o,s*.945,i*.008,d,0,j,c),e.ring(a,o,s*.7,i*.012,d,0,j,c),e.ring(a,o,s*.3,i*.01,d,0,j,c);for(let t=0;t<7;t++){let n=t/7*j-Math.PI/2,r=(t+3)%7/7*j-Math.PI/2;e.capsule(a+Math.cos(n)*s*.69,o+Math.sin(n)*s*.69,a+Math.cos(r)*s*.69,o+Math.sin(r)*s*.69,i*.007,i*.007,u)}for(let t=0;t<24;t++){let n=t/24*j,r=t%2==0?s*.955:s*.975;e.capsule(a+Math.cos(n)*r,o+Math.sin(n)*r,a+Math.cos(n)*s*.895,o+Math.sin(n)*s*.895,i*.006,i*.005,u)}for(let t=0;t<14;t++){let n=t/14*j+.1;de(e,a+Math.cos(n)*s*.82,o+Math.sin(n)*s*.82,i*.036,n+Math.PI/2,e.seed+1e3+t,u)}for(let t=0;t<7;t++){let n=t/7*j-Math.PI/2;e.blob(a+Math.cos(n)*s*.69,o+Math.sin(n)*s*.69,i*.013,.05,e.seed+60+t,(e,t,n,r,i)=>u(e,t,0,i))}}else if(t===1){e.ring(a,o,s,i*.013,d,0,j,c),e.ring(a,o,s*.86,i*.02,d,0,j,c),e.ring(a,o,s*.52,i*.011,d,0,j,c);for(let t=0;t<8;t++){let n=t/8*j;e.capsule(a+Math.cos(n)*s*.52,o+Math.sin(n)*s*.52,a+Math.cos(n)*s*.855,o+Math.sin(n)*s*.855,i*.009,i*.009,u),e.ring(a+Math.cos(n)*s*.69,o+Math.sin(n)*s*.69,i*.045,i*.008,d,0,j,{amp:.05,wamp:.5,freq:2.6,seed:e.seed+500+t}),de(e,a+Math.cos(n)*s*.69,o+Math.sin(n)*s*.69,i*.03,n,e.seed+2e3+t,u)}for(let t of[0,Math.PI/3])for(let n=0;n<3;n++){let r=t+n/3*j,c=t+(n+1)/3*j;e.capsule(a+Math.cos(r)*s*.5,o+Math.sin(r)*s*.5,a+Math.cos(c)*s*.5,o+Math.sin(c)*s*.5,i*.008,i*.008,u)}e.ring(a,o,s*.16,i*.014,d,0,j,{amp:.05,wamp:.5,freq:2.4,seed:e.seed+612})}else{for(let t=0;t<5;t++){let n=t/5*j+.16,r=n+j/5-.32;e.ring(a,o,s,i*.019,d,n,r,c),e.ring(a,o,s*.9,i*.008,d,n+.06,r-.06,c)}e.ring(a,o,s*.63,i*.01,d,0,j,c);for(let t=0;t<18;t++){let n=t/18*j;de(e,a+Math.cos(n)*s*.76,o+Math.sin(n)*s*.76,i*.04,n+Math.PI/2,e.seed+3e3+t,u)}let t=[[0,-.34],[.24,0],[0,.34],[-.24,0]];for(let n=0;n<4;n++){let r=t[n],c=t[(n+1)%4];e.capsule(a+r[0]*s,o+r[1]*s,a+c[0]*s,o+c[1]*s,i*.01,i*.01,u)}e.capsule(a,o-s*.2,a,o+s*.2,i*.007,i*.007,u),e.capsule(a-s*.14,o,a+s*.14,o,i*.007,i*.007,u);for(let t=0;t<5;t++){let n=t/5*j+.16;e.blob(a+Math.cos(n)*s,o+Math.sin(n)*s,i*.018,.06,e.seed+90+t,(e,t,n,r,i)=>u(e,t,0,i))}}e.glowBleed(Math.max(2,i*.016),.42,.3,[H[0]*1.15,H[1]*1.05,H[2]*.95])}var pe={blood_a:e=>z(e,{dirBias:1,cores:3,streaks:16,sats:60,cx:.34,spread:.52}),blood_b:e=>z(e,{dirBias:1,cores:4,streaks:11,sats:44,cx:.44,spread:1.15}),blood_spray:e=>B(e),blood_pool:e=>ee(e),scorch:e=>re(e,!1),scorch_burst:e=>re(e,!0),rime:e=>ie(e),crack:e=>oe(e,!1),crack_web:e=>oe(e,!0),foot_boot:e=>ce(e),foot_claw:e=>le(e),dust:e=>ue(e),rune_a:e=>fe(e,0),rune_b:e=>fe(e,1),rune_c:e=>fe(e,2),drips:e=>te(e)};function me(e,t,n,r,i,a,o){let s=e.s,c=e.h,l=(e,t)=>{let n=e<0?0:e>=s?s-1:e,r=t<0?0:t>=s?s-1:t;return c[r*s+n]};for(let c=0;c<s;c++){let u=(a*s+c)*r;for(let r=0;r<s;r++){let a=c*s+r,d=(u+i*s+r)*4,f=k(e.cov[a]);t[d]=k(e.cr[a])*255,t[d+1]=k(e.cg[a])*255,t[d+2]=k(e.cb[a])*255,t[d+3]=f*255;let p=l(r-1,c-1)+2*l(r-1,c)+l(r-1,c+1)-(l(r+1,c-1)+2*l(r+1,c)+l(r+1,c+1)),m=l(r-1,c-1)+2*l(r,c-1)+l(r+1,c-1)-(l(r-1,c+1)+2*l(r,c+1)+l(r+1,c+1)),h=p*o,g=m*o,_=Math.sqrt(h*h+g*g+1);h/=_,g/=_,n[d]=(h*.5+.5)*255,n[d+1]=(g*.5+.5)*255,n[d+2]=k(e.rg[a])*255,n[d+3]=k(e.mk[a])*255}}}function he(e,t=1024){let n=t,r=n/4|0,a=new Uint8ClampedArray(n*n*4),o=new Uint8ClampedArray(n*n*4),c={},l=1/4;for(let e=0;e<O.length;e++){let t=O[e],i=e%4,s=e/4|0,u=new M(r,20897+e*7919>>>0);try{pe[t](u)}catch(e){console.warn(`[decals] tile "${t}" failed —`,e?.message??e)}u.fadeBorder(.05),me(u,a,o,n,i,s,r/42);let d=.5/n;c[t]=[i*l+d,s*l+d,l-d*2,l-d*2]}let u=e?.maxAniso??1,h=(e,t)=>{let r=new p(new Uint8Array(e.buffer,e.byteOffset,e.length),n,n,d,s);return r.flipY=!1,r.colorSpace=t?m:``,r.wrapS=_,r.wrapT=_,r.generateMipmaps=!0,r.minFilter=i,r.magFilter=f,r.anisotropy=u,r.premultiplyAlpha=!1,r.needsUpdate=!0,r};return{map:h(a,!0),packed:h(o,!1),rects:c,size:n,dispose(){this.map.dispose(),this.packed.dispose()}}}var ge=[`aTint`,`aEmis`,`aTiming`,`aFlags`],_e=class{constructor(e,t){this.slots=t.slots,this.vps=t.verts,this.ips=t.indices,this.name=t.name??`decals`;let n=this.slots*this.vps,r=this.slots*this.ips;this.geo=new T,this.pos=new x(new Float32Array(n*3),3),this.nrm=new x(new Float32Array(n*3),3),this.uv=new x(new Float32Array(n*2),2),this.loc=new x(new Float32Array(n*2),2),this.pos.setUsage(b),this.nrm.setUsage(b),this.uv.setUsage(b),this.loc.setUsage(b),this.geo.setAttribute(`position`,this.pos),this.geo.setAttribute(`normal`,this.nrm),this.geo.setAttribute(`uv`,this.uv),this.geo.setAttribute(`aLocal`,this.loc),this.v4={};for(let e of ge){let t=new x(new Float32Array(n*4),4);t.setUsage(b),this.geo.setAttribute(e,t),this.v4[e]=t}this.idx=new x(new Uint32Array(r),1),this.idx.setUsage(b),this.geo.setIndex(this.idx),this.geo.boundingSphere=new c(new D(0,0,0),1e5),this.geo.boundingBox=new y(new D(-1e5,-1e5,-1e5),new D(1e5,1e5,1e5)),this.mesh=new E(this.geo,e),this.mesh.name=this.name,this.mesh.frustumCulled=!1,this.mesh.matrixAutoUpdate=!1,this.mesh.castShadow=!1,this.mesh.receiveShadow=!1,this.mesh.renderOrder=t.renderOrder??4,this.mesh.updateMatrix(),this.mesh.userData.noGBuffer=!0,this.mesh.userData.skyNoFog=!1,this._lo=1/0,this._hi=-1/0,this._occ=new Uint8Array(this.slots),this._top=-1,this.geo.setDrawRange(0,0)}_retop(){let e=-1;for(let t=this.slots-1;t>=0;t--)if(this._occ[t]){e=t;break}e!==this._top&&(this._top=e,this.geo.setDrawRange(0,(e+1)*this.ips))}_dirty(e){e<this._lo&&(this._lo=e),e>this._hi&&(this._hi=e)}writeGeometry(e,t,n,r,i,a,o,s){if(e<0||e>=this.slots||i>this.vps||(a?o:i)>this.ips)return!1;let c=e*this.vps,l=this.pos.array,u=this.nrm.array,d=this.uv.array,f=this.loc.array;for(let e=0;e<i;e++){let i=(c+e)*3,a=e*3;l[i]=t[a],l[i+1]=t[a+1],l[i+2]=t[a+2],u[i]=n[a],u[i+1]=n[a+1],u[i+2]=n[a+2];let o=(c+e)*2,p=e*2;d[o]=r[p],d[o+1]=r[p+1],s?(f[o]=s[p],f[o+1]=s[p+1]):(f[o]=r[p],f[o+1]=r[p+1])}for(let e=i;e<this.vps;e++){let t=(c+e)*3;l[t]=0,l[t+1]=-9999,l[t+2]=0,u[t]=0,u[t+1]=1,u[t+2]=0}let p=e*this.ips,m=this.idx.array;if(a){for(let e=0;e<o;e++)m[p+e]=c+a[e];for(let e=o;e<this.ips;e++)m[p+e]=c}else{for(let e=0;e<i;e++)m[p+e]=c+e;for(let e=i;e<this.ips;e++)m[p+e]=c}return this._occ[e]=1,this._dirty(e),!0}writeParams(e,t,n,r,i){if(e<0||e>=this.slots)return;let a=e*this.vps,o=[t,n,r,i];for(let e=0;e<4;e++){let t=this.v4[ge[e]].array,n=o[e],r=n[0],i=n[1],s=n[2],c=n[3];for(let e=0;e<this.vps;e++){let n=(a+e)*4;t[n]=r,t[n+1]=i,t[n+2]=s,t[n+3]=c}}this._dirty(e)}patchTiming(e,t){if(e<0||e>=this.slots)return;let n=e*this.vps,r=this.v4.aTiming.array;for(let e=0;e<this.vps;e++){let i=(n+e)*4;r[i]=t[0],r[i+1]=t[1],r[i+2]=t[2],r[i+3]=t[3]}this._dirty(e)}clearSlot(e){if(e<0||e>=this.slots)return;let t=e*this.vps,n=this.pos.array;for(let e=0;e<this.vps;e++){let r=(t+e)*3;n[r]=0,n[r+1]=-9999,n[r+2]=0}let r=this.v4.aTint.array;for(let e=0;e<this.vps;e++)r[(t+e)*4+3]=0;this._occ[e]=0,this._dirty(e)}flush(){if(this._hi<this._lo)return;this._retop();let e=this._lo,t=this._hi-e+1,n=e*this.vps,r=t*this.vps;this.pos.addUpdateRange(n*3,r*3),this.pos.needsUpdate=!0,this.nrm.addUpdateRange(n*3,r*3),this.nrm.needsUpdate=!0,this.uv.addUpdateRange(n*2,r*2),this.uv.needsUpdate=!0,this.loc.addUpdateRange(n*2,r*2),this.loc.needsUpdate=!0;for(let e of ge){let t=this.v4[e];t.addUpdateRange(n*4,r*4),t.needsUpdate=!0}this.idx.addUpdateRange(e*this.ips,t*this.ips),this.idx.needsUpdate=!0,this._lo=1/0,this._hi=-1/0}dispose(){this.geo.dispose(),this.mesh.removeFromParent()}},ve=`
attribute vec4 aTint;
attribute vec4 aEmis;
attribute vec4 aTiming;
attribute vec4 aFlags;
attribute vec2 aLocal;
varying vec4 vDTint;
varying vec4 vDEmis;
varying vec4 vDTiming;
varying vec4 vDFlags;
varying vec2 vDLocal;
uniform float uSBias;
varying vec4 vSClip;
varying vec3 vSView;
`,ye=`
uniform float uTime;
uniform sampler2D uSDepth;
uniform sampler2D uSNormal;
uniform float uSDepthOn;
uniform vec2 uSCam;
varying vec4 vSClip;
varying vec3 vSView;
varying vec4 vDTint;
varying vec4 vDEmis;
varying vec4 vDTiming;
varying vec4 vDFlags;
varying vec2 vDLocal;
`,be=`
  vSView = mvPosition.xyz;
  vSClip = gl_Position;
  if ( uSBias > 0.0 ) {
    vec4 sB = projectionMatrix * vec4( mvPosition.xy, mvPosition.z + uSBias, 1.0 );
    gl_Position.z = sB.z / sB.w * gl_Position.w;
  }
`,xe=`
  if ( uSDepthOn > 0.5 ) {
    vec2 sUv = ( vSClip.xy / vSClip.w ) * 0.5 + 0.5;
    float sD = texture2D( uSDepth, sUv ).x;
    float sZ = ( uSCam.x * uSCam.y ) / ( ( uSCam.y - uSCam.x ) * sD - uSCam.y );
    float sNear = sZ - vSView.z;   // > 0 where the scene is nearer than the stain
    vec3 sN = texture2D( uSNormal, sUv ).xyz * 2.0 - 1.0;
    float sUp = ( sN * mat3( viewMatrix ) ).y;
    float sTol = mix( 0.05, 0.60, smoothstep( 0.55, 0.85, sUp ) );
    dAlpha *= 1.0 - smoothstep( sTol, sTol * 1.6, sNear );
  }
`,Se=`
  float dAge   = max( 0.0, uTime - vDTiming.x );
  float dLife  = max( 0.05, vDTiming.y );
  float dFadeI = max( 0.0001, vDTiming.z );
  float dDryT  = max( 0.0001, vDTiming.w );
  float dCls   = vDFlags.x;
  float dGrowT = vDFlags.y;
  float dPhase = fract( vDTiming.x * 0.61803399 ) * 6.2831853;

  float dDry = clamp( dAge / dDryT, 0.0, 1.0 );
  dDry = dDry * dDry * ( 3.0 - 2.0 * dDry );

  float dIn  = clamp( dAge / dFadeI, 0.0, 1.0 );
  dIn = dIn * dIn * ( 3.0 - 2.0 * dIn );
  float dOut = 1.0 - smoothstep( dLife * 0.62, dLife, dAge );
  float dAlpha = dIn * dOut * vDTint.w;

  float dGrow = dGrowT > 0.0 ? clamp( dAge / dGrowT, 0.0, 1.0 ) : 1.0;
  dGrow = dGrow * dGrow * ( 3.0 - 2.0 * dGrow );
`;function Ce(e,t){let n=new w({map:t.map,normalMap:t.packed,color:16777215,roughness:1,metalness:0,transparent:!0,depthWrite:!1,depthTest:!0,side:0,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-6,envMapIntensity:.7,dithering:!0,emissive:0,emissiveIntensity:1,forceSinglePass:!0});n.name=`NonaDecalStain`,n.normalMapType=0,n.normalScale.set(1.25,1.25),n.defines={...n.defines??{},USE_PACKED_NORMALMAP:``};let r={value:0};n.userData.uTime=r;let i={uSDepth:{value:null},uSNormal:{value:null},uSDepthOn:{value:0},uSCam:{value:new g(.1,500)},uSBias:{value:0}};n.userData.proj=i,n.onBeforeCompile=e=>{e.uniforms.uTime=r,Object.assign(e.uniforms,i),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\n${ve}`).replace(`#include <begin_vertex>`,`
        #include <begin_vertex>
        vDTint = aTint;
        vDEmis = aEmis;
        vDTiming = aTiming;
        vDFlags = aFlags;
        vDLocal = aLocal;
      `).replace(`#include <project_vertex>`,`#include <project_vertex>\n${be}`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\n${ye}`).replace(`#include <clipping_planes_fragment>`,`#include <clipping_planes_fragment>\n${Se}\n${xe}`).replace(`#include <map_fragment>`,`
        #include <map_fragment>
        float dCov = sampledDiffuseColor.a;
        float dThr = ( 1.0 - dGrow ) * 0.98 - 0.13;
        float dGate = smoothstep( dThr, dThr + 0.12, dCov );
        diffuseColor.a = dCov * dGate * dAlpha;
        if ( diffuseColor.a < 0.0045 ) discard;
        vec4 dPack = texture2D( normalMap, vNormalMapUv );
        float dMask = dPack.a;

        diffuseColor.rgb *= vDTint.rgb;

        // blood: coagulates — desaturates toward dark oxidised brown as it dries
        if ( dCls < 0.5 ) {
          float lum = dot( diffuseColor.rgb, vec3( 0.32, 0.55, 0.13 ) );
          vec3 oxid = lum * vec3( 1.30, 0.66, 0.52 ) * 0.62;
          diffuseColor.rgb = mix( diffuseColor.rgb, oxid, dDry * 0.88 );
          // the still-wet centre keeps a darker, deeper value
          diffuseColor.rgb *= mix( 0.88, 1.0, dDry ) + dMask * ( 1.0 - dDry ) * 0.10;
        } else if ( dCls < 1.5 ) {
          // scorch: ash pales as it cools, char stays black
          diffuseColor.rgb *= 1.0 + dDry * 0.22 * ( 1.0 - dMask );
        } else if ( dCls < 2.5 ) {
          // rime: sublimates — loses body before it loses coverage
          diffuseColor.rgb *= 1.0 - dDry * 0.30;
        } else if ( dCls < 3.5 ) {
          // crack: dust settles out of the halo, grooves stay dark
          diffuseColor.rgb *= 1.0 - dDry * 0.16 * ( 1.0 - dMask );
        } else if ( dCls > 5.5 ) {
          /* rune: a sigil is CARVED, so the flagstone under it must still read.
             Coverage is ceilinged and ramped down toward the sigil's rim, which
             is what stops a ward reading as a decal sticker pasted over the
             floor — the joints and grain of the stone stay visible through it. */
          vec2 rq = vDLocal * 2.0 - 1.0;
          float rEdge = 1.0 - smoothstep( 0.72, 1.02, length( rq ) );
          diffuseColor.a = min( diffuseColor.a * ( 0.34 + 0.66 * rEdge ), 0.78 );
        }
      `).replace(`#include <roughnessmap_fragment>`,`
        float roughnessFactor = mix( vDFlags.z, vDFlags.w, dDry ) * ( 0.62 + 0.78 * dPack.b );
        roughnessFactor = clamp( roughnessFactor, 0.045, 1.0 );
      `).replace(`#include <emissivemap_fragment>`,`
        vec3 dEmissive = vec3( 0.0 );
        float dGain = vDEmis.w;
        /* Unit-luminance form of the emissive tint. Every ceiling below is then a
           display LUMINANCE and behaves the same for a saturated hellfire orange
           as for a pale frost blue — and, critically, the ceilings can sit above
           the authored peak as a safety rail instead of acting as a limiter. A
           limiter flattens everything past it onto one value, which erases the
           erosion / flow structure and puts flat 1-bit line art straight back. */
        vec3 dTintN = vDEmis.rgb
          / max( dot( vDEmis.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ), 1e-3 );
        if ( dGain > 0.0 ) {
          if ( dCls < 1.5 && dCls > 0.5 ) {
            // ember: a bright flash that cools to a deep red glow in the cracks
            float hot  = exp( -dAge / 0.85 );
            float tail = exp( -dAge / 3.6 );
            float flick = 0.72 + 0.28 * sin( uTime * 8.3 + dPhase + vDLocal.x * 11.0 );
            vec3 hotCol = mix( dTintN, vec3( 1.0, 0.80, 0.42 ), hot * 0.55 );
            /* 0.030 x gain: with the type's 2.3 gain that is a ~0.069 luminance
               peak on the very freshest ember, decaying from there. */
            vec3 em = dMask * dMask * dGain * 0.030 * flick *
              ( hotCol * hot * 0.85 + dTintN * vec3( 1.0, 0.42, 0.14 ) * tail * 0.40 );
            /* CEILING — see the note on the rune branch for the derivation.
               A 2.3 gain on a mask that saturated across every worley cell wall
               resolved as (2.9, 1.7, 0.8) HDR, i.e. all three channels railed:
               the ember network came out as a blown WHITE HEX MESH lying on the
               moor. Fire is allowed to be the brightest thing on the ground, so
               its ceiling is above a rune's — but the BLUE channel has to stay
               down or "hot" resolves as white instead of as hot. */
            float bLum = dot( em, vec3( 0.2126, 0.7152, 0.0722 ) );
            float bMax = max( em.r, max( em.g, em.b ) );
            em *= min( 1.0, min( 0.090 / max( bLum, 1e-4 ), 0.155 / max( bMax, 1e-4 ) ) );
            dEmissive = em;
          } else if ( dCls < 2.5 ) {
            // rime: cold rim light that dies with the frost
            float shimmer = 0.68 + 0.32 * sin( uTime * 3.1 + dPhase + vDLocal.y * 9.0 );
            // Same scale logic as the ember, one stop lower: frost catches light,
            // it does not emit it. 0.075 x the type's 0.48 gain ~= 0.036 peak.
            vec3 em = dMask * dMask * dGain * 0.075 * ( 1.0 - dDry * 0.85 ) * shimmer * dTintN;
            float iLum = dot( em, vec3( 0.2126, 0.7152, 0.0722 ) );
            float iMax = max( em.r, max( em.g, em.b ) );
            em *= min( 1.0, min( 0.055 / max( iLum, 1e-4 ), 0.095 / max( iMax, 1e-4 ) ) );
            dEmissive = em;
          } else if ( dCls > 5.5 ) {
            /* rune: light travelling through an engraved channel.
             *
             * dMask now carries the channel's cross-section (dark in the
             * groove, bright at the lip) plus its erosion and charge fields, so
             * squaring it concentrates the emission into the lip and kills the
             * mid-tones — the read becomes "a rim of light" instead of "a lit
             * line". Three coupled modulators travel across it:
             *   flow    a scrolling field along the channel,
             *   sweep   one slow revolution of charge,
             *   breath  the whole sigil inhaling.
             * and a radial ramp so the outer strokes are cooler than the heart
             * and the sigil does not end at a hard bright circle.
             */
            vec2 rp = vDLocal * 2.0 - 1.0;
            float rr = length( rp );
            float ang = atan( rp.y, rp.x );
            float flow = 0.5 + 0.5 * sin( ang * 3.0 + rr * 9.0 - uTime * 0.72 + dPhase );
            float sweep = 0.55 + 0.45 * sin( ang * 2.0 - uTime * 0.85 + dPhase );
            float breath = 0.68 + 0.32 * sin( uTime * 1.15 + dPhase );
            float ramp = 0.34 + 0.66 * ( 1.0 - smoothstep( 0.30, 1.00, rr ) );
            /* 0.085 x gain: with the types' 0.54-0.66 gains that is a 0.046-0.056
               luminance peak, reached only where the mask, the sweep and the flow
               all align. Everything below it keeps its structure because the
               ceiling further down is a rail, not a limiter. */
            vec3 em = dMask * dMask * dGain * 0.085 * breath * ramp
                    * ( 0.48 + 0.52 * sweep ) * ( 0.52 + 0.60 * flow ) * dTintN;
            /* LUMA ceiling, not a per-channel clamp, and MEASURED against the
               post chain rather than picked by eye. Clamping channels is what
               turned a saturated orange ward into a pale cream ring: R hit the
               rail, G kept climbing, the hue died. And the old 0.85 was in scene
               units — the grade pass lifts midtones ~3x (crypt: blackPoint 0.028,
               whitePoint 0.72, contrast 1.38 about pivot 0.44), so 0.85 HDR luma
               through exposure -> ACES -> sRGB -> grade resolves at 253/255. A
               ground sigil at 0.058 lands near 155/255: still unmistakably lit
               stone-magic, no longer the brightest thing in the frame.
               The max-channel rail keeps a saturated hue from clipping R alone,
               which is what the grade's highlight desaturation reads as white. */
            float eLum = dot( em, vec3( 0.2126, 0.7152, 0.0722 ) );
            float eMax = max( em.r, max( em.g, em.b ) );
            em *= min( 1.0, min( 0.075 / max( eLum, 1e-4 ), 0.130 / max( eMax, 1e-4 ) ) );
            dEmissive = em;
          } else {
            vec3 em = dMask * dGain * 0.065 * dTintN;
            float oLum = dot( em, vec3( 0.2126, 0.7152, 0.0722 ) );
            em *= min( 1.0, 0.060 / max( oLum, 1e-4 ) );
            dEmissive = em;
          }
        }
        totalEmissiveRadiance = dEmissive * dAlpha;
      `)};try{e.get(`sky`)?.applyFog?.(n)}catch{}return n}var we=.3;function Te(e,t){let n=e?.userData?.proj;if(!n)return;let r=t.renderPipeline?.gbuffer,i=r?.depthTexture??null,a=r?.normalTexture??null,o=t.camera;i&&a&&o?(n.uSDepth.value=i,n.uSNormal.value=a,n.uSDepthOn.value=1,n.uSCam.value.set(o.near,o.far),n.uSBias.value=we):(n.uSDepth.value=null,n.uSNormal.value=null,n.uSDepthOn.value=0,n.uSBias.value=0)}var Ee=class extends T{constructor(e=new E,t=new D,n=new a,r=new D(1,1,1)){super();let i=[],o=[],s=[],c=new D,l=new h().getNormalMatrix(e.matrixWorld),d=new S;d.makeRotationFromEuler(n),d.setPosition(t);let f=new S;f.copy(d).invert(),p(),this.setAttribute(`position`,new u(i,3)),this.setAttribute(`uv`,new u(s,2)),o.length>0&&this.setAttribute(`normal`,new u(o,3));function p(){let t=[],n=new D,a=new D,l=e.geometry,u=l.attributes.position,f=l.attributes.normal;if(l.index!==null){let e=l.index;for(let r=0;r<e.count;r++)n.fromBufferAttribute(u,e.getX(r)),f?(a.fromBufferAttribute(f,e.getX(r)),m(t,n,a)):m(t,n)}else{if(u===void 0)return;for(let e=0;e<u.count;e++)n.fromBufferAttribute(u,e),f?(a.fromBufferAttribute(f,e),m(t,n,a)):m(t,n)}t=g(t,c.set(1,0,0)),t=g(t,c.set(-1,0,0)),t=g(t,c.set(0,1,0)),t=g(t,c.set(0,-1,0)),t=g(t,c.set(0,0,1)),t=g(t,c.set(0,0,-1));for(let e=0;e<t.length;e++){let n=t[e];s.push(.5+n.position.x/r.x,.5+n.position.y/r.y),n.position.applyMatrix4(d),i.push(n.position.x,n.position.y,n.position.z),n.normal!==null&&o.push(n.normal.x,n.normal.y,n.normal.z)}}function m(t,n,r=null){n.applyMatrix4(e.matrixWorld),n.applyMatrix4(f),r?(r.applyNormalMatrix(l),t.push(new De(n.clone(),r.clone()))):t.push(new De(n.clone()))}function g(e,t){let n=[],i=.5*Math.abs(r.dot(t));for(let r=0;r<e.length;r+=3){let a=0,o,s,c,l,u=e[r+0].position.dot(t)-i,d=e[r+1].position.dot(t)-i,f=e[r+2].position.dot(t)-i,p=u>0,m=d>0,h=f>0;switch(a=+!!p+ +!!m+ +!!h,a){case 0:n.push(e[r]),n.push(e[r+1]),n.push(e[r+2]);break;case 1:if(p&&(o=e[r+1],s=e[r+2],c=_(e[r],o,t,i),l=_(e[r],s,t,i)),m){o=e[r],s=e[r+2],c=_(e[r+1],o,t,i),l=_(e[r+1],s,t,i),n.push(c),n.push(s.clone()),n.push(o.clone()),n.push(s.clone()),n.push(c.clone()),n.push(l);break}h&&(o=e[r],s=e[r+1],c=_(e[r+2],o,t,i),l=_(e[r+2],s,t,i)),n.push(o.clone()),n.push(s.clone()),n.push(c),n.push(l),n.push(c.clone()),n.push(s.clone());break;case 2:p||(o=e[r].clone(),s=_(o,e[r+1],t,i),c=_(o,e[r+2],t,i),n.push(o),n.push(s),n.push(c)),m||(o=e[r+1].clone(),s=_(o,e[r+2],t,i),c=_(o,e[r],t,i),n.push(o),n.push(s),n.push(c)),h||(o=e[r+2].clone(),s=_(o,e[r],t,i),c=_(o,e[r+1],t,i),n.push(o),n.push(s),n.push(c))}}return n}function _(e,t,n,r){let i=e.position.dot(n)-r,a=i/(i-(t.position.dot(n)-r)),o=new D(e.position.x+a*(t.position.x-e.position.x),e.position.y+a*(t.position.y-e.position.y),e.position.z+a*(t.position.z-e.position.z)),s=null;return e.normal!==null&&t.normal!==null&&(s=new D(e.normal.x+a*(t.normal.x-e.normal.x),e.normal.y+a*(t.normal.y-e.normal.y),e.normal.z+a*(t.normal.z-e.normal.z))),new De(o,s)}}},De=class{constructor(e,t=null){this.position=e,this.normal=t}clone(){let e=this.position.clone(),t=this.normal===null?null:this.normal.clone();return new this.constructor(e,t)}},Oe=new v,ke=new D,Ae=new D(0,-1,0),je=new S,Me=new o,Ne=new a,U=new D;new D(0,1,0);var W=new D,Pe=new D,Fe=new D,Ie=7e3,Le=.4,Re=new Float32Array(49),ze=new Float32Array(256),Be=class e{constructor(e){this.engine=e,this._receivers=[],this._probes=new Map,this._scratch=new E,this._scratch.matrixAutoUpdate=!1,this._rayFailed=!1,Oe.firstHitOnly=!0,this.pos=new Float32Array(1536),this.nrm=new Float32Array(1536),this.uv=new Float32Array(1024),this.loc=new Float32Array(1024),this.idx=new Uint16Array(3072),this.count=0,this.idxCount=0}groundY(e,t){let n=this.engine.get(`dungeon`);if(n&&!n.__dead&&n.active&&typeof n.floorHeightAt==`function`){let r=n.floorHeightAt(e,t);if(Number.isFinite(r))return r}let r=this.engine.get(`terrain`);if(r&&!r.__dead&&typeof r.heightAt==`function`){let n=r.heightAt(e,t);if(Number.isFinite(n))return n}return 0}refresh(){this._probes.clear();let e=[],t=new Set,n=e=>{for(let t=e;t;t=t.parent)if(t.visible===!1)return!1;return!0},r=r=>{r&&!t.has(r)&&(t.add(r),r.traverse(t=>{if(!t.isMesh||!n(t)||t.userData?.noDecal)return;let r=t.material,i=Array.isArray(r)?r[0]:r;i&&i.transparent!==!0&&i.depthWrite!==!1&&t.geometry?.attributes?.position&&e.push(t)}))};r(this.engine.get(`dungeon`)?.group),r(this.engine.get(`props`)?.group),r(this.engine.get(`terrain`)?.group),this._receivers=e}probe(e,t){let n=this.groundY(e,t),r=`${Math.round(e/Le)},${Math.round(t/Le)}`,i=this._probes.get(r);if(i!==void 0)return i;let a={y:n,nx:0,ny:1,nz:0,obj:null,inst:-1,ok:!1};if(!this._rayFailed&&this._receivers.length)try{ke.set(e,n+2.2,t),Oe.set(ke,Ae),Oe.near=0,Oe.far=4.2;let r=Oe.intersectObjects(this._receivers,!1);for(let e=0;e<r.length;e++){let t=r[e];if(!t.face&&!t.normal||Math.abs(t.point.y-n)>1.1)continue;let i=t.normal?U.copy(t.normal):U.set(0,1,0);t.object.matrixWorld&&t.face&&i.copy(t.face.normal).transformDirection(t.object.matrixWorld),a={y:t.point.y,nx:i.x,ny:i.y,nz:i.z,obj:t.object,inst:t.instanceId??-1,ok:!0};break}}catch(e){this._rayFailed=!0,console.warn(`[decals] surface probe disabled —`,e?.message??e)}return this._probes.size>6e3&&this._probes.clear(),this._probes.set(r,a),a}stepAt(e,t,n=.45){let r=this.probe(e,t).y,i=0;for(let a=0;a<4;a++){let o=a/4*Math.PI*2,s=Math.abs(this.probe(e+Math.cos(o)*n,t+Math.sin(o)*n).y-r);s>i&&(i=s)}return i}static tris(e){return e?(e.index?e.index.count:e.attributes?.position?.count??0)/3:1/0}projectable(t){return!!t?.ok&&!!t.obj&&e.tris(t.obj.geometry)<=Ie}buildPatch(e,t,n,r,i,a,o,s,c){let l=Math.max(2,Math.min(15,a|0)),u=l+1,d=Math.cos(n),f=Math.sin(n),p=this.pos,m=this.nrm,h=this.uv,g=this.loc,[_,v,y,b]=o,x=this.groundY(e,t),S=(c===void 0?x:c)-x,C=Math.max(.08,Math.min(r,i)/l),w=0;for(let n=0;n<u;n++){let a=n/l,o=(a-.5)*2*i;for(let n=0;n<u;n++,w++){let i=n/l,c=(i-.5)*2*r,u=e+c*d-o*f,x=t+c*f+o*d,T=this.groundY(u,x),E=this.groundY(u-C,x),D=this.groundY(u+C,x),O=this.groundY(u,x-C),k=this.groundY(u,x+C),A=(E-D)/(2*C),j=(O-k)/(2*C),M=1/Math.sqrt(A*A+j*j+1),N=M;A*=M,j*=M;let P=w*3,F=w*2;p[P]=u+A*s,p[P+1]=T+S+N*s,p[P+2]=x+j*s,m[P]=A,m[P+1]=N,m[P+2]=j,h[F]=_+i*y,h[F+1]=v+a*b,g[F]=i,g[F+1]=a}}let T=this.idx,E=0;for(let e=0;e<l;e++)for(let t=0;t<l;t++){let n=e*u+t,r=n+1,i=n+u,a=i+1;T[E++]=n,T[E++]=i,T[E++]=r,T[E++]=r,T[E++]=i,T[E++]=a}return this.count=w,this.idxCount=E,!0}buildPatchConformed(e,t,n,r,i,a,o,s,c,l=4){let u=Math.max(2,Math.min(15,a|0)),d=u+1,f=Math.max(2,Math.min(6,l|0)),p=f+1,m=Math.cos(n),h=Math.sin(n),g=this.pos,_=this.nrm,v=this.uv,y=this.loc,[b,x,S,C]=o,w=this.groundY(e,t),T=(c===void 0?w:c)-w,E=Re,D=!1;if(!this._rayFailed&&this._receivers.length)for(let n=0;n<p;n++){let a=(n/f-.5)*2*i;for(let i=0;i<p;i++){let o=(i/f-.5)*2*r,s=e+o*m-a*h,c=t+o*h+a*m,l=0;try{let e=this.probe(s,c);e.ok&&Number.isFinite(e.y)&&(l=e.y-this.groundY(s,c),l>.28?l=.28:l<-.28&&(l=-.28),D=!0)}catch{}E[n*p+i]=l}}let O=ze;for(let n=0;n<d;n++){let a=n/u,o=(a-.5)*2*i,s=a*f,c=Math.min(f-1,s|0),l=s-c;for(let i=0;i<d;i++){let a=i/u,s=(a-.5)*2*r,g=e+s*m-o*h,_=t+s*h+o*m,v=this.groundY(g,_)+T;if(D){let e=a*f,t=Math.min(f-1,e|0),n=e-t,r=E[c*p+t],i=E[c*p+t+1],o=E[(c+1)*p+t],s=E[(c+1)*p+t+1];v+=(r+(i-r)*n)*(1-l)+(o+(s-o)*n)*l}O[n*d+i]=v}}let k=2*r/u,A=2*i/u,j=0;for(let n=0;n<d;n++){let a=n/u,o=(a-.5)*2*i;for(let i=0;i<d;i++,j++){let c=i/u,l=(c-.5)*2*r,f=e+l*m-o*h,p=t+l*h+o*m,w=O[n*d+i],T=i>0?i-1:i,E=i<u?i+1:i,D=n>0?n-1:n,M=n<u?n+1:n,N=(O[n*d+T]-O[n*d+E])/((E-T)*k),P=(O[D*d+i]-O[M*d+i])/((M-D)*A),F=N*m-P*h,I=N*h+P*m,L=1/Math.sqrt(F*F+I*I+1),R=L;F*=L,I*=L;let z=j*3,B=j*2;g[z]=f+F*s,g[z+1]=w+R*s,g[z+2]=p+I*s,_[z]=F,_[z+1]=R,_[z+2]=I,v[B]=b+c*S,v[B+1]=x+a*C,y[B]=c,y[B+1]=a}}let M=this.idx,N=0;for(let e=0;e<u;e++)for(let t=0;t<u;t++){let n=e*d+t,r=n+1,i=n+d,a=i+1;M[N++]=n,M[N++]=i,M[N++]=r,M[N++]=r,M[N++]=i,M[N++]=a}return this.count=j,this.idxCount=N,!0}buildProjected(e,t,n,r,i,a,o,s,c,l,u){let d=e?.obj;if(!d||!d.geometry)return!1;let f=d.geometry,p=(f.index?f.index.count:f.attributes.position.count)/3;if(!(p>0)||p>Ie)return!1;let m=d;if(d.isInstancedMesh){if(e.inst<0)return!1;d.getMatrixAt(e.inst,je),je.premultiply(d.matrixWorld),this._scratch.geometry=f,this._scratch.matrixWorld.copy(je),m=this._scratch}U.set(e.nx,e.ny,e.nz),U.lengthSq()<1e-6&&U.set(0,1,0),U.normalize(),W.set(Math.cos(i),0,Math.sin(i)),Math.abs(W.dot(U))>.94&&W.set(0,0,1),Pe.crossVectors(U,W).normalize(),W.crossVectors(Pe,U).normalize(),je.makeBasis(Pe,W,U),Me.setFromRotationMatrix(je),Ne.setFromQuaternion(Me),Fe.set(a,o,s),U.multiplyScalar(l*1.6),ke.set(t+U.x,n+U.y,r+U.z);let h=null;try{h=new Ee(m,ke,Ne,Fe)}catch{return!1}let g=h.attributes.position,_=h.attributes.normal,v=h.attributes.uv,y=g?g.count:0;if(!y||!_||!v||y>u)return h.dispose(),!1;let[b,x,S,C]=c,w=g.array,T=_.array,E=v.array;for(let e=0;e<y;e++){let t=e*3,n=e*2;this.nrm[t]=T[t],this.nrm[t+1]=T[t+1],this.nrm[t+2]=T[t+2],this.pos[t]=w[t]+T[t]*l,this.pos[t+1]=w[t+1]+T[t+1]*l,this.pos[t+2]=w[t+2]+T[t+2]*l;let r=E[n],i=E[n+1];this.uv[n]=b+r*S,this.uv[n+1]=x+i*C,this.loc[n]=r,this.loc[n+1]=i}return h.dispose(),this.count=y,this.idxCount=y,!0}dispose(){this._probes.clear(),this._receivers.length=0,this._scratch.geometry=null}},Ve=Math.PI*2,G=14,He=20,K=441,Ue=2400,q=.5,We=.032,J={circle:0,ring:1,cone:2,line:3},Ge={light:.86,medium:1,heavy:1.18,aoe:1.06},Ke=.55,qe=.36,Je=.1,Ye={fire:16734750,hellfire:16729106,flame:16734750,burn:16730646,frost:7261183,ice:7261183,cold:7261183,arcane:10775551,shadow:9066239,void:8078847,necrotic:8379486,poison:10279228,plague:9424458,holy:16766874,light:16769197,lightning:10474751,storm:9422591,blood:16723766,physical:16747068},Xe={common:14144200,magic:7314431,rare:16765514,legendary:16747051,unique:14039338,mythic:10111999},Ze={light:16756838,medium:16742948,heavy:16733464,aoe:16748332},Qe=`
attribute vec2 aLocal;
attribute vec4 aT1;
attribute vec4 aT2;
attribute vec4 aT3;
attribute vec4 aT4;
varying vec2 vLocal;
varying vec3 vWorld;
varying vec4 vClip;
varying vec4 vT1;
varying vec4 vT2;
varying vec4 vT3;
varying vec4 vT4;
uniform float uViewBias;
void main() {
  vLocal = aLocal;
  vT1 = aT1; vT2 = aT2; vT3 = aT3; vT4 = aT4;
  /* The patch is baked in world space and the mesh matrix is identity, so
     'position' IS the world position — which is what the depth-projection test
     downstream compares the reconstructed scene point against. */
  vWorld = position;
  vec4 mv = modelViewMatrix * vec4( position, 1.0 );
  /* View-space bias toward the camera, so the hardware depth test lets the
     field onto flagstones standing proud of the analytic floor it follows.
     The crypt's slabs sit up to a third of a metre off it; the old fixed
     0.10 m cleared only the shallowest, and every taller slab cut a hole the
     exact shape of the slab out of the warning, re-cut at every step the hero
     took. With a G-buffer the bias is 0.36 m (see _bindDepth), and anything
     inside that range that is not floor — a shin, a crate's flank — is turned
     away by the normal test in projectionWeight(). Without one there is no
     such test, so the bias stays at the old 0.10 m. Either way the depth test
     still clips characters exactly at full resolution.
     Only DEPTH is biased: the clip position keeps its own x, y and w and takes
     the biased point's NDC depth, so the field does not slide on screen — a
     plain view-space shift moved a lane's edges by up to 4 px at the boss
     camera. */
  vec4 clip = projectionMatrix * mv;
  vec4 biased = projectionMatrix * vec4( mv.xy, mv.z + uViewBias, 1.0 );
  clip.z = biased.z / biased.w * clip.w;
  gl_Position = clip;
  /* Carry the clip coordinate so the fragment can find its own screen UV by
     perspective divide. No resolution uniform, therefore exact at any render
     scale and correct even when the G-buffer is a different size. */
  vClip = gl_Position;
}
`,$e=`
precision highp float;
// NOTE: three's fragment prefix already injects <tonemapping_pars_fragment> and
// <colorspace_pars_fragment>; including them again is a redefinition error.
#include <common>
uniform float uTime;
// 1.85 / live exposure gain. 1.0 means the pipeline is at the reference
// gain that every L_RIM/WASH number below was budgeted against.
uniform float uExpNorm;
/* --- depth-aware projection ------------------------------------------------
   uDepth       the shared G-buffer's hardware depth for THIS frame, solid
                geometry only (the telegraph itself is excluded from it).
   uClipToWorld camera.matrixWorld * camera.projectionMatrixInverse — takes an
                NDC point straight to the world point the scene has there.
   uDepthOn     0 when the tier has no G-buffer or nothing rendered it this
                frame; the field then degrades instead of disappearing.
   uThick       metres of surface disagreement still accepted as "same floor".
   uNormal      the G-buffer's view-space normals (MeshNormalMaterial packing),
                so floor can be told apart from a leg standing on it.
   uNormalOn    0 when there is no normal buffer to read. */
uniform sampler2D uDepth;
uniform mat4 uClipToWorld;
uniform float uDepthOn;
uniform float uThick;
uniform sampler2D uNormal;
uniform float uNormalOn;
varying vec2 vLocal;
varying vec3 vWorld;
varying vec4 vClip;
varying vec4 vT1;   // kind, radius, inner, length
varying vec4 vT2;   // width, halfAngle, t0, duration
varying vec4 vT3;   // colour rgb, danger
varying vec4 vT4;   // endTime, released, seed, opacity

/* Gain budget — MEASURED against the whole post chain, not authored by eye.
 *
 * The old ceiling was a per-channel clamp at 0.70 in scene units, and both halves
 * of that were wrong:
 *
 *  • PER-CHANNEL. An orange rim railed red first and let green climb behind it,
 *    so the hue died and every read resolved as pale cream line art. The light
 *    colour is now normalised to unit LUMINANCE and the gains are luminances, so
 *    hue survives and a saturated orange and a pale cyan read at the same level.
 *  • SCENE UNITS. The grade pass is strongly expansive — the crypt look runs
 *    blackPoint 0.028 / whitePoint 0.72 / contrast 1.38 about pivot 0.44, a ~3x
 *    lift on midtones. 0.30 HDR luma through exposure(1.87) -> ACES -> sRGB ->
 *    grade lands at 253/255. That is the whole "pure-white line art" defect: the
 *    ceiling was set upstream of a chain that then multiplied it into the rail.
 *
 * Solved backwards from a target instead: L_RIM 0.078 measures ~122/255 on crypt
 * flagstones — a legible warm rim that sits BELOW the lit stone next to it and
 * far below the hero's highlights. RING_LUM / AREA_LUM are SAFETY RAILS set well
 * above the authored peak: as limiters they flattened every modulated pixel onto
 * one value and put the constant-brightness stroke straight back. */
#define RING_LUM 0.115       /* SAFETY RAIL only — see L_RIM for the authored level */
#define AREA_LUM 0.050       /* safety rail for an area fill                        */
#define L_RIM   0.078        /* authored peak LUMINANCE of the outline              */
#define L_FRONT 0.060        /* authored peak luminance of the sweeping front       */
#define WASH   0.130         /* interior tint gain: a cast over the floor, not paint */
#define STREAK 0.20          /* hazard streak gain                                 */
#define SHADE  0.012         /* engraved shadow line gain (near black)             */
#define BLEED  0.020         /* outer contact shade gain (near black)              */
#define TG_PAD ${q.toFixed(3)}   /* the patch's skirt past the shape, metres (PAD)   */

/* Value noise. Zero textures — the whole field still costs 0 texture units — and
 * a pure function of local position, so it is byte-deterministic across runs. */
float tgHash( vec2 p ) {
  p = fract( p * vec2( 443.8975, 397.2973 ) );
  p += dot( p, p + 19.19 );
  return fract( ( p.x + p.y ) * p.x );
}
float tgNoise( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( tgHash( i ), tgHash( i + vec2( 1.0, 0.0 ) ), f.x ),
              mix( tgHash( i + vec2( 0.0, 1.0 ) ), tgHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
float tgFbm( vec2 p ) {
  float a = 0.5, s = 0.0, n = 0.0;
  for ( int i = 0; i < 3; i++ ) { s += tgNoise( p ) * a; n += a; p *= 2.03; a *= 0.5; }
  return s / n;
}

/* Signed distance to the lane, spanning x in [0,len], |y| <= w — as a ROUNDED
 * stadium, never a box.
 *
 * TWO BUGS THIS REPLACES, in the order they were found, because between them
 * they are the whole "giant white shape across the frame" defect:
 *
 * 1. SOLID SLAB. The original form built q.x as ( p.x - clamp( p.x, 0.0, len ) ),
 *    which is exactly 0.0 everywhere along the span. That makes
 *    max( q.x, q.y ) >= 0 for every interior fragment, so the interior term
 *    min( max( q.x, q.y ), 0.0 ) collapses to 0 and the function returns
 *    d == 0.0 across the ENTIRE lane instead of a negative interior distance.
 *    Every |d|-driven term then fired at full strength over the whole rectangle
 *    and a 21 m x 3.4 m boss-charge lane painted as a solid, near-opaque slab.
 *
 * 2. WIREFRAME BOX. Fixing (1) to a correct signed *box* traded the slab for a
 *    hard-edged hollow rectangle: a 0.06 m constant-metre rim is ~2 px at a 28 m
 *    camera, so a 17 m lane became two dead-straight 540 px white hairlines
 *    ( the 'X' over the night moor ) and the 21 m boss charge became an
 *    axis-aligned wireframe quad through the arena centre. A rectangle with
 *    square corners, a constant-brightness outline and a full-area interior
 *    darkening cannot read as anything but broken geometry. The lane branch in
 *    main() now answers all three: rounded caps and corners (here), a soft
 *    width-relative shoulder instead of a hairline rim, a spine-weighted fill
 *    that decays to nothing at the flanks, and an along-length dissipation that
 *    feathers both caps. No straight hard edge survives anywhere on it.
 *
 * Here b is the half-extent about the origin and r the corner radius. Negative
 * inside, positive outside, exact at the rounded corners.
 */
float sdRoundBox( vec2 p, vec2 b, float r ) {
  vec2 q = abs( p ) - b + r;
  return length( max( q, 0.0 ) ) + min( max( q.x, q.y ), 0.0 ) - r;
}

/* ---------------------------------------------------------------------------
 * PROJECTION TEST — the thing that makes this a decal rather than an overlay.
 *
 * Unproject this pixel's SOLID scene depth to a world point and compare it with
 * the fragment's own world position. Two measures, because the two failure modes
 * are different:
 *
 *   dv  vertical disagreement. A shin, a chest, a slab lip, a wall base or a
 *       column all sit metres above the floor the decal is projected onto, and
 *       this is what rejects them.
 *   dh  lateral slide. On a receiver seen at a grazing angle a fraction of a
 *       pixel of sampling offset (the G-buffer may be at 0.55x on 'med') is a
 *       large slide along the ground, which is real but must not be read as a
 *       different surface — hence the 0.6 weight.
 *
 * Depth exactly at the far plane means the prepass drew NOTHING here: sky, or a
 * hole in the world. A ground decal has no receiver there, so it is rejected
 * outright rather than smeared over the horizon.
 *
 * Returns 1 on the decal's own surface, falling smoothly to 0 as the scene
 * surface walks away from it. A hard cut would alias along every silhouette.
 */
float projectionWeight() {
  if ( uDepthOn < 0.5 ) return 1.0;
  vec2 suv = ( vClip.xy / vClip.w ) * 0.5 + 0.5;
  if ( suv.x < 0.0 || suv.x > 1.0 || suv.y < 0.0 || suv.y > 1.0 ) return 1.0;
  float dz = texture2D( uDepth, suv ).x;
  if ( dz >= 0.999995 ) return 0.0;
  vec4 hp = uClipToWorld * vec4( suv * 2.0 - 1.0, dz * 2.0 - 1.0, 1.0 );
  vec3 sceneW = hp.xyz / max( abs( hp.w ), 1e-6 ) * sign( hp.w );
  float dv = abs( sceneW.y - vWorld.y );
  float dh = length( sceneW.xz - vWorld.xz );
  float gap = max( dv, dh * 0.60 );
  /* How much disagreement counts as "the same floor" depends on which way the
     surface faces. A slab top up to a third of a metre proud of the patch is
     floor and gets the full uThick. A surface facing sideways — a shin, a
     crate's flank — gets only a few centimetres, which is what the depth test
     gave it before the view bias grew to clear the slabs: the field still never
     climbs a leg. Slab risers fall in between and take a soft edge. */
  float tol = uThick;
  if ( uNormalOn > 0.5 ) {
    vec3 nv = texture2D( uNormal, suv ).xyz * 2.0 - 1.0;
    float up = ( nv * mat3( viewMatrix ) ).y;   // view -> world: transpose of the rotation
    tol = mix( 0.08, uThick, smoothstep( 0.55, 0.85, up ) );
  }
  return 1.0 - smoothstep( tol, tol * 2.4, gap );
}

void main() {
  float kind = vT1.x;
  float R = vT1.y, IN = vT1.z, LEN = vT1.w;
  float W = vT2.x, HA = vT2.y, T0 = vT2.z, DUR = max( 0.06, vT2.w );
  float endT = vT4.x, released = vT4.y, seed = vT4.z, master = vT4.w;
  if ( master <= 0.0 ) discard;

  /* Reject fragments the scene does not actually have a floor for, before any of
     the field is evaluated. */
  float proj = projectionWeight();
  if ( proj <= 0.004 ) discard;

  float t = uTime - T0;
  float prog = clamp( t / DUR, 0.0, 1.0 );

  vec2 p = vLocal;
  float rr = length( p );
  float d, fillT;
  float lane = 1.0;                 // along-shape weighting, lanes only
  float spine = 1.0;                // across-width weighting, lanes only
  float bleedIn = 1.0;              // interior share of the outer contact shade
  float grooveOn = 1.0;             // engraved scribe line, non-lanes only
  float rimGain = 1.0;              // rim brightness scale
  float rimCov = 0.94;              // rim coverage scale
  float rimBand = 0.060;            // rim half-thickness, metres
  float rimPlateau = 0.40;          // fraction of the band held at full value
  float frontM = 1.0;               // sweep-front gain scale
  float fillM = 1.0;                // interior-tint coverage scale

  if ( kind < 0.5 ) {                       // filled circle
    d = rr - R;
    fillT = rr / max( 0.001, R );
  } else if ( kind < 1.5 ) {                // ring / donut
    float mid = 0.5 * ( R + IN );
    float band = max( 0.02, 0.5 * ( R - IN ) );
    d = abs( rr - mid ) - band;
    fillT = clamp( ( rr - IN ) / max( 0.001, R - IN ), 0.0, 1.0 );
  } else if ( kind < 2.5 ) {                // cone / cleave
    float ang = atan( p.y, p.x );
    float da = ( abs( ang ) - HA ) * max( rr, 0.12 );
    d = max( rr - LEN, da );
    fillT = rr / max( 0.001, LEN );
  } else {                                  // line / charge lane
    // W is the lane's full width, so the SDF gets half of it.
    float hw = max( W * 0.5, 0.02 );
    /* Rounded caps and corners. A square-cornered 21 m rectangle is read as
       geometry, not as a danger field, no matter how it is shaded. */
    float cr = min( hw * 0.94, LEN * 0.11 );
    d = sdRoundBox( vec2( p.x - LEN * 0.5, p.y ), vec2( LEN * 0.5, hw ), cr );
    fillT = clamp( p.x / max( 0.001, LEN ), 0.0, 1.0 );

    /* Across the width: a gaussian on the spine that decays to nothing at the
       flanks, so the silhouette has no hard side. */
    float ay = abs( p.y ) / hw;
    spine = exp( -ay * ay * 1.35 );
    /* Along the length: a lane is a threat emanating FROM the caster, so it
       dissipates outward and feathers at both caps. This is what stops a 21 m
       charge from reading as a bar drawn across the arena — the far half is a
       hint, the near half is the warning. */
    lane = ( 1.0 - 0.58 * fillT )
      * smoothstep( 0.0, 0.06, fillT )
      * ( 1.0 - smoothstep( 0.88, 1.0, fillT ) );
    /* No full-area darkening under a 21 m footprint: the contact shade belongs
       at the boundary, and over a bright floor a 0.15-alpha interior wash was
       itself half of the "hard-edged quad" read. */
    bleedIn = 0.0;
    grooveOn = 0.0;
    /* A soft shoulder scaled to the lane's own width, not a 6 cm hairline —
       and dimmer the longer the lane, so length never buys brightness. */
    rimBand = min( hw * 0.62, 0.55 );
    rimPlateau = 0.0;
    rimGain = 0.90 / ( 1.0 + LEN * 0.055 );
    rimCov = 0.68;
    /* The sweep front is the brightest thing on a lane and on a 17 m one it is a
       4 m long hot patch. Halve it: the read is carried by the tint and the
       shoulder, not by a blown highlight sliding down the frame. */
    frontM = 0.50;
    /* ...and put the difference back into the tint, so a lane still darkens and
       warms the ground it threatens even when it is drawn over blown stone. */
    fillM = 1.70;
  }

  float aa = max( fwidth( d ), 1e-4 );
  float inside = 1.0 - smoothstep( -aa, aa, d );

  /* --- erosion + flow ---------------------------------------------------
     A danger read is light scouring across stone, not a vector stroke laid on
     top of it. Two coupled procedural fields do that, both pure functions of
     local position and uTime so the frame stays byte-deterministic:

       wear  pits the boundary and eats its coverage, so no edge of the outline
             is geometrically clean at any zoom,
       flow  scrolls charge along the shape, so the rim is never uniformly lit
             around its own length — which is the single tell that separates
             "authored magic" from "debug gizmo".

     Both are cheap value noise; the field still binds zero textures. */
  float ero  = tgFbm( p * 2.55 + vec2( seed * 37.0, seed * 19.0 ) );
  float fine = tgNoise( p * 9.7 + vec2( seed * 13.0, -seed * 7.0 ) );
  float flow = tgFbm( p * 1.45 + vec2( uTime * 0.23, -uTime * 0.15 ) + seed * 5.0 );
  float wear = clamp( 0.26 + ero * 1.22 - fine * 0.24, 0.0, 1.0 );

  /* --- outline: constant-metre rim, floored at a pixel so it never vanishes.
         Thin is the point for a closed shape — a rim-heavy read costs almost no
         exposure. Lanes widen and soften it instead (above): a 2 px full-value
         line 500 px long is a wireframe, a 16 px gradient is a glowing edge. */
  float rimW = max( rimBand, aa * ( rimPlateau > 0.0 ? 1.6 : 2.5 ) );
  /* Warp the boundary the rim is measured against — a couple of centimetres of
     noise — so the outline meanders like a scoured channel instead of tracing a
     perfect analytic circle. The shape's own extent (the inside term) is left
     exact so the gameplay read is unchanged. */
  float dW = d + ( ero - 0.5 ) * rimW * 1.25;

  /* --- STROKE PROFILE: three lobes, not one band -------------------------
   *
   * The defect this replaces is exactly "uniform-width line art": a single
   * one 1 - smoothstep( rimW * plateau, rimW, |d| ) is a stroke of CONSTANT value
   * across CONSTANT width with one antialiased step at each side. At a 28 m
   * camera that is a 3-4 px hard-shouldered line, and no amount of noise on top
   * of it changes the read, because the read comes from the profile.
   *
   * So the outline is a SUM of three lobes measured off the same SDF, each with
   * its own width and its own falloff exponent:
   *
   *   core    thin, crisp, the gameplay-legible line          (0.34 x rimW)
   *   spill   wide, quadratic, light bleeding into the stone   (3.1 x rimW)
   *   inward  one-sided, cubic-ish, light washing back over
   *           the threatened ground                            (5.4 x rimW)
   *
   * Every width is floored against fwidth() so no lobe can fall below a pixel and
   * flicker, and the whole sum is renormalised so the PEAK stays where the
   * exposure budget put it — the extra width buys a soft edge, never brightness.
   * Because the core is narrow and bright while the spill is wide and dim, the
   * stroke has a genuine value gradient from its centre outward: an inner edge,
   * a shoulder, and an outer edge that reaches zero.
   */
  float aD = abs( dW );
  float wCore  = max( rimW * 0.34, aa * 1.15 );
  float wSpill = max( rimW * 3.10, aa * 4.20 );
  float wIn    = max( rimW * 5.40, aa * 6.50 );
  /* Core: the plateau is kept for closed shapes (a hairline needs a flat top to
     survive resampling) and dropped for lanes, which are wide enough to carry a
     gradient all the way through. */
  float core = 1.0 - smoothstep( wCore * ( 0.20 + 0.55 * rimPlateau ), wCore, aD );
  float spill = 1.0 - min( aD / wSpill, 1.0 );
  spill *= spill * ( 1.30 - 0.30 * spill );          // quadratic, softened knee
  float inward = clamp( 1.0 + dW / wIn, 0.0, 1.0 );
  inward = inward * inward * inward * step( dW, 0.0 );
  /* 0.61 renormalises the 1.0 + 0.42 + 0.34 sum back to a ~1.07 peak, which is
     the level RING_LUM and L_RIM were measured against. */
  float rim = ( core + spill * 0.42 + inward * 0.34 ) * 0.61 * lane;
  rim *= ( 0.30 + 0.70 * wear ) * ( 0.44 + 0.64 * flow );
  /* One near-black groove immediately inside the rim, and nothing else. The rim
     then reads as an engraved edge through light/dark contrast instead of raw
     brightness — which is what lets the whole thing sit under the bloom
     threshold. A third concentric scribe line was pure noise: on a 0.9 m lane
     three lines land inside six pixels and blur into a fuzzy double stroke. */
  float groove = ( 1.0 - smoothstep( rimW * 0.6, rimW * 1.8, abs( d + rimW * 2.1 ) ) )
    * inside * grooveOn;

  /* Body coverage. For closed shapes this is just the antialiased interior; for
     a lane it is the interior weighted by the spine gaussian and the outward
     dissipation, which is what removes every hard silhouette edge. */
  float body = inside * spine * lane;

  /* --- sweeping fill front --- */
  float swept = 1.0 - smoothstep( prog, prog + 0.03, fillT );
  float front = exp( -pow( ( fillT - prog ) / 0.05, 2.0 ) )
    * step( 0.015, prog ) * ( 1.0 - step( 0.995, prog ) ) * inside * spine
    * ( 0.52 + 0.62 * flow );

  /* Radial ramp for closed shapes: the interior tint falls away toward the
     boundary instead of ending as a flat plate against a hard rim. Together with
     the erosion this is what makes the fill read as a cast of light over the
     flagstones rather than as a painted disc. */
  float radRamp = mix( 1.0,
    0.30 + 0.70 * ( 1.0 - smoothstep( 0.50, 1.0, fillT ) ), step( kind, 2.5 ) );
  radRamp *= 0.52 + 0.60 * ero;

  /* --- drifting hazard streaks inside the swept area --- */
  float hatch = 0.5 + 0.5 * sin( ( p.x * 0.72 + p.y * 0.72 ) * 5.0 - uTime * 2.1 + seed * 6.28 );
  hatch = smoothstep( 0.55, 0.98, hatch ) * body * swept;

  /* --- release: a hot flash that runs across the shape, then gone --- */
  float since = uTime - endT;
  float flash = released > 0.5
    ? smoothstep( 0.0, 0.04, since ) * ( 1.0 - smoothstep( 0.06, 0.34, since ) )
    : 0.0;
  float fadeOut = 1.0 - smoothstep( 0.0, released > 0.5 ? 0.34 : 0.16, since );
  float fadeIn = smoothstep( 0.0, 0.11, t );
  if ( fadeOut <= 0.0 ) discard;

  /* danger only ever scales COVERAGE, never brightness — a heavy attack reads
     as a denser, more insistent field, not as a hotter one. */
  float danger = vT3.w;
  float impend = 0.58 + 0.42 * prog * prog;
  float pulse = 0.88 + 0.12 * sin( uTime * ( 5.0 + 9.0 * prog ) + seed * 6.28 );
  /* Deepen the chroma instead of raising the value. The incoming tint is
     normalised to a peak of 1.0, so the only headroom left for "this reads as
     hellfire, not as a highlight" is saturation — and saturation is free against
     the bloom threshold, which is measured on luminance. */
  vec3 tint = pow( max( vT3.rgb, vec3( 0.0 ) ), vec3( 1.35 ) );
  /* Barely any white in the rim. Desaturating toward white is precisely what
     made the old read resolve as a blown cream highlight rather than hot iron. */
  vec3 hot = mix( tint, vec3( 1.0 ), 0.045 );
  /* Normalise the light colour to UNIT LUMINANCE, so the L_* gains below are
     display luminances rather than "some number times whatever hue happened to
     be passed in". Two reasons this matters:
       • a saturated orange has ~0.59 the luminance of a pale cyan at the same
         channel level, so a single gain made one read three stops hotter,
       • and it lets the final ceiling be a SAFETY RAIL instead of a limiter. A
         hard limiter flattens every pixel that exceeds it onto one value, which
         wiped out the erosion and flow modulation entirely and put the clean
         constant-brightness stroke straight back. */
  float hotL = max( dot( hot, vec3( 0.2126, 0.7152, 0.0722 ) ), 1e-3 );
  vec3 hotN = hot / hotL;

  /* --- composite: SHADOW layers and LIGHT layers are not the same operation ---
   *
   * A telegraph does two different things to the floor. The contact shade, the
   * interior tint and the engraved groove are SHADOW: they must multiply the
   * stone down, so their coverage IS their occlusion. The rim, the sweep front
   * and the release flash are LIGHT: they must add on top and leave the stone's
   * grain and joints readable straight through them.
   *
   * Premultiplied blending resolves as dst * ( 1 - A ) + C. So holding A low
   * while keeping C is exactly additive, and raising A is exactly paint. Each
   * light layer therefore declares how little of the floor it is allowed to hide
   * (~0.25 of its coverage). That single split is the difference between a ring
   * that reads as light lying ON stone and the white paint stroke this replaces:
   * before, a 0.94-coverage rim erased the flagstone under it completely.
   */
  vec3 c = vec3( 0.0 );
  float A = 0.0;
  float lightShare = 0.0;
  #define SHDW(LC,LA) { float la = clamp( LA, 0.0, 1.0 ); \
    c = ( LC ) * la + c * ( 1.0 - la ); A = la + A * ( 1.0 - la ); }
  #define LGHT(LC,LA,OCC) { float la = clamp( LA, 0.0, 1.0 ); float oa = la * ( OCC ); \
    c += ( LC ) * la; A = oa + A * ( 1.0 - oa ); lightShare = max( lightShare, la ); }

  /* Outer contact shade. bleedIn keeps it off the interior of a lane — an
     unconditional 0.15-alpha near-black over a 21 m x 3.4 m footprint is a dark
     rectangle sitting on the floor, which is exactly the shape that read as
     broken geometry over the boss arena's bright stone. */
  float bleedM = mix( 1.0 - inside, 1.0, bleedIn );
  /* ...and it must reach zero INSIDE the patch. The exponential alone was still
     at 0.06 coverage where the skirt ends, PAD past the shape, so the shade
     stopped on the patch's own straight sides. Under the grade's contrast that
     read as a dark square printed round the hero by every warning aimed at him,
     re-cut each time one landed. The window closes before the skirt edge, and the
     corners lie farther out still, so nothing is left for the quad to clip. */
  float bleedEdge = 1.0 - smoothstep( TG_PAD * 0.45, TG_PAD * 0.92, d );
  SHDW( tint * BLEED,  exp( -max( 0.0, d ) / 0.34 ) * 0.26 * impend * bleedM * bleedEdge )
  SHDW( tint * WASH,   body * ( 0.16 + 0.15 * swept ) * impend * danger * fillM * radRamp )
  SHDW( tint * STREAK, hatch * 0.14 * danger )
  SHDW( tint * SHADE,  groove * 0.62 )
  LGHT( hotN * L_FRONT * frontM, front * 0.66 * frontM, 0.30 )
  LGHT( hotN * L_RIM * ( 0.86 + 0.14 * prog ) * pulse * rimGain, rim * rimCov, 0.26 )
  /* The release flash covers the shape and its rim, never the patch. It used
     mix( max( body, rim ), 1.0, bleedIn ), and bleedIn is 1 for every closed
     shape, so a landing circle or ring flashed its whole square quad. */
  LGHT( hotN * L_RIM * 1.20, flash * ( 0.30 + 0.60 * rim ) * max( body, rim ), 0.32 )
  #undef SHDW
  #undef LGHT

  /* Premultiplied colour must be scaled by exactly the same factor as coverage.
     Fading the coverage alone would leave the colour at full strength and the
     shape would flare
     into a pure additive glow on the way in and on the way out.
     proj rides in here for the same reason: it is a coverage term (how much of
     this pixel's surface actually belongs to the decal plane), so it has to scale
     colour and alpha together or the silhouette edge would turn additive. */
  float k = fadeIn * fadeOut * master * proj;
  float a = clamp( A, 0.0, 1.0 ) * k;
  if ( a < 0.004 ) discard;

  /* SAFETY RAIL, then the exposure normalisation, so the cap keeps meaning "this
     many display units" rather than "this many scene units". The authored level
     comes from L_RIM/L_FRONT above; this only catches stacking (two telegraphs
     overlapping, a flash on top of a rim) and sits far enough above the authored
     peak that it does not act as a limiter — a limiter would flatten the erosion
     and flow modulation into the constant-brightness stroke it replaced.
     Scaling the colour as a whole is what preserves the hue: the old
     per-channel min() railed red first and let green climb behind it. */
  float cap = mix( AREA_LUM, RING_LUM, clamp( lightShare * 1.7, 0.0, 1.0 ) );
  float lum = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
  /* ...and a max-channel rail on top of it. A deeply saturated tint has a low
     luminance for a high red channel, so a luma-only cap still lets R clip, and
     a clipped channel is what drags the grade's highlight desaturation into
     turning the read cream. 1.9x the luma cap keeps the hue rich without it. */
  float mxc = max( c.r, max( c.g, c.b ) );
  c *= min( 1.0, min( cap / max( lum, 1e-4 ), cap * 1.9 / max( mxc, 1e-4 ) ) );

  gl_FragColor = vec4( c * k * uExpNorm, a );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,et=class{constructor(e,t){this.engine=e,this.surface=t,this.slots=G,this.active=0,this._map=new Map,this._free=[];for(let e=13;e>=0;e--)this._free.push(e);this._uid=0,this._biome=`crypt`;let n=G*K,r=G*Ue;this.geo=new T;let i=(e,t)=>{let n=new x(new Float32Array(e*t),t);return n.setUsage(b),n};this.pos=i(n,3),this.loc=i(n,2),this.t1=i(n,4),this.t2=i(n,4),this.t3=i(n,4),this.t4=i(n,4),this.geo.setAttribute(`position`,this.pos),this.geo.setAttribute(`aLocal`,this.loc),this.geo.setAttribute(`aT1`,this.t1),this.geo.setAttribute(`aT2`,this.t2),this.geo.setAttribute(`aT3`,this.t3),this.geo.setAttribute(`aT4`,this.t4);let a=new Uint32Array(r);for(let e=0;e<G;e++){let t=e*K,n=e*Ue;for(let e=0;e<He;e++)for(let r=0;r<He;r++){let i=t+e*21+r,o=i+1,s=i+21,c=s+1;a[n++]=i,a[n++]=s,a[n++]=o,a[n++]=o,a[n++]=s,a[n++]=c}}this.idx=new x(a,1),this.geo.setIndex(this.idx),this.geo.boundingSphere=new c(new D,1e5),this.uTime={value:0},this.uExpNorm={value:1},this.uDepth={value:null},this.uClipToWorld={value:new S},this.uDepthOn={value:0},this.uThick={value:Ke},this.uNormal={value:null},this.uNormalOn={value:0},this.uViewBias={value:Je},this._clipToWorld=new S,this._depthWarned=!1,this.material=new l({uniforms:{uTime:this.uTime,uExpNorm:this.uExpNorm,uDepth:this.uDepth,uClipToWorld:this.uClipToWorld,uDepthOn:this.uDepthOn,uThick:this.uThick,uNormal:this.uNormal,uNormalOn:this.uNormalOn,uViewBias:this.uViewBias},vertexShader:Qe,fragmentShader:$e,transparent:!0,depthWrite:!1,depthTest:!0,side:0,polygonOffsetFactor:-1,polygonOffsetUnits:-2,polygonOffset:!0,blending:1,premultipliedAlpha:!0,toneMapped:!0}),this.material.name=`NonaTelegraph`,this.material.userData.noCSM=!0,this.material.userData.noGBuffer=!0,this.mesh=new E(this.geo,this.material),this.mesh.name=`decals:telegraphs`,this.mesh.frustumCulled=!1,this.mesh.matrixAutoUpdate=!1,this.mesh.renderOrder=7,this.mesh.castShadow=!1,this.mesh.receiveShadow=!1,this.mesh.userData.noDecal=!0,this.mesh.updateMatrix(),this.mesh.updateMatrixWorld(),this._col=new C,this._lo=1/0,this._hi=-1/0,this._occ=new Uint8Array(G),this._top=-1,this.geo.setDrawRange(0,0);for(let e=0;e<G;e++)this._blank(e);this.flush()}setBiome(e){this._biome=e??`crypt`}_dirty(e){e<this._lo&&(this._lo=e),e>this._hi&&(this._hi=e)}_blank(e){let t=e*K,n=this.pos.array,r=this.t4.array;for(let e=0;e<K;e++){let i=(t+e)*3;n[i]=0,n[i+1]=-9999,n[i+2]=0,r[(t+e)*4+3]=0}this._occ[e]=0,this._dirty(e)}_retop(){let e=-1;for(let t=13;t>=0;t--)if(this._occ[t]){e=t;break}e!==this._top&&(this._top=e,this.geo.setDrawRange(0,(e+1)*Ue))}_bounds(e){let t=e.radius,n=e.length,r=e.width,i=e.halfAngle;switch(e.kind){case J.circle:case J.ring:return{ox:0,oz:0,hl:t+q,hw:t+q};case J.cone:{if(i>=Math.PI*.5)return{ox:0,oz:0,hl:n+q,hw:n+q};let e=n*Math.sin(i)+q;return{ox:n*.5,oz:0,hl:n*.5+q,hw:e}}default:return{ox:n*.5,oz:0,hl:n*.5+q,hw:r*.5+q}}}_writeGeometry(e){let t=this._bounds(e),n=Math.cos(e.yaw),r=Math.sin(e.yaw),i=this.surface,a=e.slot*K,o=this.pos.array,s=this.loc.array,c=Math.max(.1,Math.min(t.hl,t.hw)/He),l=i?i.groundY(e.x,e.z):0,u=(e.baseY??l)-l,d=0;for(let f=0;f<21;f++){let p=f/He,m=t.oz+(p-.5)*2*t.hw;for(let f=0;f<21;f++,d++){let p=f/He,h=t.ox+(p-.5)*2*t.hl,g=e.x+h*n-m*r,_=e.z+h*r+m*n,v=l,y=1;if(i){let e=i.groundY(g,_),t=(i.groundY(g-c,_)-i.groundY(g+c,_))/(2*c),n=(i.groundY(g,_-c)-i.groundY(g,_+c))/(2*c);y=1/Math.sqrt(t*t+n*n+1),v=e}let b=(a+d)*3,x=(a+d)*2;o[b]=g,o[b+1]=v+u+y*We,o[b+2]=_,s[x]=h,s[x+1]=m}}this._dirty(e.slot)}_writeParams(e){let t=e.slot*K,n=this.t1.array,r=this.t2.array,i=this.t3.array,a=this.t4.array,o=e.kind,s=e.radius,c=e.inner,l=e.length,u=e.width,d=e.halfAngle,f=e.t0,p=e.duration,m=e.cr,h=e.cg,g=e.cb,_=e.danger,v=e.endT,y=e.released,b=e.seed,x=e.master;for(let e=0;e<K;e++){let S=(t+e)*4;n[S]=o,n[S+1]=s,n[S+2]=c,n[S+3]=l,r[S]=u,r[S+1]=d,r[S+2]=f,r[S+3]=p,i[S]=m,i[S+1]=h,i[S+2]=g,i[S+3]=_,a[S]=v,a[S+1]=y,a[S+2]=b,a[S+3]=x}this._occ[e.slot]=+(x>0),this._dirty(e.slot)}begin(e){if(!e)return null;let t=e.uid??e.id??`t${++this._uid}`;if(this._map.has(t))return this.update(e),t;let n=J[String(e.shape??`circle`)]??J.circle,r=this.engine.clock.elapsed,i=+(e.radius??0)||0,a=+(e.length??e.range??0)||0,o=+(e.width??0)||0,s=+(e.inner??0)||0,c=+(e.angle??0)||0;n===J.circle&&i<=.05&&(i=Math.max(1.2,a*.5)),n===J.ring&&i<=.05&&(i=Math.max(2,a*.5)),n===J.cone&&a<=.05&&(a=Math.max(2,i)),n===J.line&&a<=.05&&(a=Math.max(3,i*2)),n===J.line&&o<=.02&&(o=.9),i=Math.min(i,16),a=Math.min(a,22),o=Math.min(o,8),n===J.line&&(o=Math.max(o,Math.min(1.3,.86+a*.014))),s=Math.min(s,i*.94);let l=Math.max(1,Math.min(3,e.salvo??1)),u=e.salvoSpread??0,d=[];for(let f=0;f<l&&this._free.length;f++){let p=this._free.pop(),h=l>1?f/l*Ve+.4:0,g=l>1?u*.5:0,_={slot:p,kind:n,radius:i,inner:s,length:a,width:o,halfAngle:Math.max(.06,(c>0?c:1.4)*.5),t0:Number.isFinite(e.t0)?e.t0:r,duration:Math.max(.14,+(e.duration??e.windup??.8)),x:(e.x??0)+Math.cos(h)*g,z:(e.z??0)+Math.sin(h)*g,yaw:e.yaw??0,baseY:void 0,cr:1,cg:.42,cb:.14,danger:Ge[String(e.danger??`medium`)]??1,endT:1e9,released:0,master:1,seed:(rt(String(t))+f*7919)%1024/1024},v=nt(e);if(Number.isFinite(v)){this._col.setHex(v>>>0,m);let e=Math.max(this._col.r,this._col.g,this._col.b,.001);_.cr=this._col.r/e,_.cg=this._col.g/e,_.cb=this._col.b/e}if(this.surface){let e=this.surface.probe(_.x,_.z);_.baseY=e.ok?e.y:void 0}this._writeGeometry(_),this._writeParams(_),d.push(_)}return d.length?(this._map.set(t,d),this.active=this._map.size,t):null}update(e){if(!e)return;let t=e.uid??e.id,n=t===void 0?null:this._map.get(t);if(!n)return;let r=e.x??0,i=e.z??0,a=e.yaw??0;for(let e of n)if(!(e.master<=0)&&(Math.abs(r-e.x)+Math.abs(i-e.z)>.09||Math.abs(tt(a-e.yaw))>.02)){if(e.x=r,e.z=i,e.yaw=a,this.surface){let t=this.surface.probe(e.x,e.z);e.baseY=t.ok?t.y:void 0}this._writeGeometry(e)}}end(e){if(!e)return;let t=e.uid??e.id,n=t===void 0?null:this._map.get(t);if(!n)return;let r=this.engine.clock.elapsed;for(let t of n)t.endT=r,t.released=+!e.cancelled,t.dieAt=r+(e.cancelled?.18:.36),this._writeParams(t);this._map.delete(t),this._dying=this._dying??[];for(let e of n)this._dying.push(e);this.active=this._map.size}_bindDepth(){let e=this.engine?.camera,t=null,n=null;try{let e=this.engine?.renderPipeline??this.engine?.get?.(`render`);e&&!e.__dead&&e.gbuffer&&(typeof e._needsGBuffer!=`function`||e._needsGBuffer()!==!1)&&(t=e.gbuffer.depthTexture??null,n=e.gbuffer.normalTexture??null)}catch(e){this._depthWarned||(this._depthWarned=!0,console.warn(`[decals] telegraph depth projection unavailable —`,e?.message??e)),t=null}!t||!e?(this.uDepth.value=null,this.uDepthOn.value=0,this.uNormal.value=null,this.uNormalOn.value=0,this.uViewBias.value=Je):(e.updateMatrixWorld(),this._clipToWorld.multiplyMatrices(e.matrixWorld,e.projectionMatrixInverse),this.uClipToWorld.value.copy(this._clipToWorld),this.uDepth.value=t,this.uDepthOn.value=1,this.uNormal.value=n,this.uNormalOn.value=+!!n,this.uViewBias.value=n?qe:Je)}tick(e){this.uTime.value=e;let t=this.engine?.vfxExposureNorm;this.uExpNorm.value=Number.isFinite(t)?Math.min(1,Math.max(.25,t)):1,this._bindDepth();let n=this._dying;if(n&&n.length)for(let t=n.length-1;t>=0;t--){let r=n[t];e<r.dieAt||(r.master=0,this._blank(r.slot),this._free.push(r.slot),n.splice(t,1))}for(let[t,n]of this._map){let r=n[0];r?e-r.t0>r.duration+6&&this.end({uid:t,cancelled:!0}):this._map.delete(t)}this.flush()}clear(){for(let[,e]of this._map)for(let t of e)this._blank(t.slot),this._free.push(t.slot);if(this._map.clear(),this._dying){for(let e of this._dying)this._blank(e.slot),this._free.push(e.slot);this._dying.length=0}this.active=0,this.flush()}flush(){if(this._hi<this._lo)return;this._retop();let e=this._lo,t=this._hi-e+1,n=e*K,r=t*K;this.pos.addUpdateRange(n*3,r*3),this.pos.needsUpdate=!0,this.loc.addUpdateRange(n*2,r*2),this.loc.needsUpdate=!0;for(let e of[this.t1,this.t2,this.t3,this.t4])e.addUpdateRange(n*4,r*4),e.needsUpdate=!0;this._lo=1/0,this._hi=-1/0}dispose(){this.geo.dispose(),this.material.dispose(),this.mesh.removeFromParent(),this._map.clear()}};function tt(e){let t=e;for(;t>Math.PI;)t-=Ve;for(;t<-Math.PI;)t+=Ve;return t}function nt(e){let t=e.color??e.tint??e.hue;if(Number.isFinite(t))return t;if(typeof t==`string`&&t[0]===`#`){let e=Number.parseInt(t.slice(1),16);if(Number.isFinite(e))return e}let n=e.element??e.damageType??e.type??e.school;if(n!==void 0){let e=Ye[String(n).toLowerCase()];if(e!==void 0)return e}let r=e.rarity??e.tier??e.quality;if(r!==void 0){let e=Xe[String(r).toLowerCase()];if(e!==void 0)return e}return Ze[String(e.danger??`medium`)]??Ze.medium}function rt(e){let t=2166136261;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return t>>>0}var Y={BLOOD:0,SCORCH:1,RIME:2,CRACK:3,DUST:4,PRINT:5,RUNE:6},it={blood_splat:{tile:`blood_a`,size:[2.35,1.85],jitter:.28,life:240,fadeIn:.05,dry:34,grow:.16,tint:[1,1,1],rough:[.1,.74],emissive:0,cls:Y.BLOOD,res:6,orient:`dir`,opacity:.96},blood_burst:{tile:`blood_b`,size:[2.05,2.05],jitter:.3,life:240,fadeIn:.05,dry:34,grow:.14,tint:[1,1,1],rough:[.1,.74],emissive:0,cls:Y.BLOOD,res:6,orient:`rand`,opacity:.95},blood_spray:{tile:`blood_spray`,size:[3.5,2.15],jitter:.3,life:200,fadeIn:.04,dry:22,grow:.1,tint:[1,1,1],rough:[.14,.78],emissive:0,cls:Y.BLOOD,res:6,orient:`dir`,opacity:.85},blood_pool:{tile:`blood_pool`,size:[2.7,2.7],jitter:.16,life:300,fadeIn:.6,dry:70,grow:3.4,tint:[1,1,1],rough:[.07,.62],emissive:0,cls:Y.BLOOD,res:8,orient:`rand`,opacity:1},blood_drips:{tile:`drips`,size:[2.5,1.65],jitter:.3,life:200,fadeIn:.05,dry:26,grow:.12,tint:[1,1,1],rough:[.12,.76],emissive:0,cls:Y.BLOOD,res:5,orient:`dir`,opacity:.9},scorch:{tile:`scorch`,size:[2.95,2.95],jitter:.24,life:220,fadeIn:.12,dry:9,grow:.28,tint:[1,1,1],rough:[.72,.94],emissive:2.3,emissTint:[1,.34,.075],cls:Y.SCORCH,res:7,orient:`rand`,opacity:.97},scorch_burst:{tile:`scorch_burst`,size:[3.9,3.9],jitter:.2,life:220,fadeIn:.1,dry:11,grow:.34,tint:[1,1,1],rough:[.7,.94],emissive:2.6,emissTint:[1,.31,.06],cls:Y.SCORCH,res:8,orient:`rand`,opacity:.97},rime:{tile:`rime`,size:[2.95,2.95],jitter:.22,life:15,fadeIn:.18,dry:9,grow:.55,tint:[.86,.92,1],rough:[.16,.52],emissive:.48,emissTint:[.52,.76,1],cls:Y.RIME,res:7,orient:`rand`,opacity:.92},crater:{tile:`crack`,size:[3.5,3.5],jitter:.18,life:260,fadeIn:.1,dry:6,grow:.22,tint:[1,1,1],rough:[.86,.92],emissive:0,cls:Y.CRACK,res:8,orient:`rand`,opacity:1},cracks:{tile:`crack_web`,size:[4.3,4.3],jitter:.2,life:260,fadeIn:.14,dry:6,grow:.3,tint:[1,1,1],rough:[.86,.92],emissive:0,cls:Y.CRACK,res:8,orient:`rand`,opacity:.94},dust:{tile:`dust`,size:[3,3],jitter:.3,life:7,fadeIn:.1,dry:3,grow:.9,tint:[1,1,1],rough:[.9,.95],emissive:0,cls:Y.DUST,res:4,orient:`rand`,opacity:.55},scuff:{tile:`dust`,size:[2,1.4],jitter:.3,life:26,fadeIn:.06,dry:6,grow:.2,tint:[.92,.88,.8],rough:[.9,.95],emissive:0,cls:Y.DUST,res:4,orient:`dir`,opacity:.42},print_boot:{tile:`foot_boot`,size:[.56,.4],jitter:.06,life:34,fadeIn:.03,dry:12,grow:0,tint:[1,1,1],rough:[.52,.86],emissive:0,cls:Y.PRINT,res:3,orient:`dir`,opacity:.72},print_claw:{tile:`foot_claw`,size:[.86,.7],jitter:.1,life:34,fadeIn:.03,dry:12,grow:0,tint:[1,1,1],rough:[.52,.86],emissive:0,cls:Y.PRINT,res:3,orient:`dir`,opacity:.74},print_boss:{tile:`foot_claw`,size:[2,1.62],jitter:.08,life:60,fadeIn:.04,dry:18,grow:0,tint:[.9,.88,.86],rough:[.55,.88],emissive:0,cls:Y.PRINT,res:5,orient:`dir`,opacity:.8},print_blood:{tile:`foot_boot`,size:[.56,.4],jitter:.06,life:60,fadeIn:.03,dry:18,grow:0,tint:[2.35,.6,.48],rough:[.16,.7],emissive:0,cls:Y.BLOOD,res:3,orient:`dir`,opacity:.85},rune_minor:{tile:`rune_b`,size:[3.1,3.1],jitter:.04,life:1e6,fadeIn:1.2,dry:1,grow:1.1,tint:[.5,.44,.4],rough:[.62,.62],emissive:.72,emissTint:[1,.4,.12],cls:Y.RUNE,res:9,orient:`rand`,opacity:.64},rune_major:{tile:`rune_a`,size:[6.4,6.4],jitter:.02,life:1e6,fadeIn:1.6,dry:1,grow:1.6,tint:[.44,.38,.36],rough:[.62,.62],emissive:.82,emissTint:[1,.34,.09],cls:Y.RUNE,res:11,orient:`rand`,opacity:.6},rune_ward:{tile:`rune_c`,size:[4,4],jitter:.03,life:1e6,fadeIn:1.3,dry:1,grow:1.2,tint:[.46,.41,.39],rough:[.62,.62],emissive:.68,emissTint:[1,.52,.2],cls:Y.RUNE,res:10,orient:`rand`,opacity:.58}},at={slash:[[`blood_splat`,1,1],[`blood_spray`,.55,1]],weapon:[[`blood_splat`,.9,.92],[`blood_drips`,.45,1]],pierce:[[`blood_spray`,1,.9]],blunt:[[`blood_burst`,.8,.9],[`dust`,.5,.8]],heavy_impact:[[`crater`,1,1],[`dust`,1,1.25],[`blood_burst`,.35,.8]],slam:[[`crater`,1,1.1],[`cracks`,.7,1],[`dust`,1,1.4]],aoe:[[`scorch`,1,1],[`cracks`,.4,.9]],fire:[[`scorch`,1,1]],explosion:[[`scorch_burst`,1,1],[`cracks`,.65,1],[`dust`,1,1.3]],arcane:[[`scorch`,.55,.75],[`rune_minor`,0,1]],frost:[[`rime`,1,1]],ice:[[`rime`,1,1]],necrotic:[[`scorch`,.8,.85]],dust:[[`dust`,1,1]],footfall:[],summon:[[`scorch`,.7,.7],[`rune_minor`,.5,.8]],summon_rift:[[`scorch`,1,.8],[`cracks`,.5,.7]],gore:[[`blood_pool`,1,1],[`blood_spray`,1,1]],bullet:[[`dust`,1,.4]],default:[[`dust`,1,.7]]},ot={physical:`blood_splat`,slashing:`blood_splat`,piercing:`blood_spray`,bleed:`blood_drips`,fire:`scorch`,cold:`rime`,frost:`rime`,lightning:`scorch`,poison:`scorch`,necrotic:`scorch`,shadow:`scorch`,arcane:`scorch`},X=Math.PI*2,Z=(e,t,n)=>e<t?t:e>n?n:e,st=96,ct=4,lt=25,ut=96,dt=.7,ft=.8,pt=5,mt=.022,ht=.06,gt=.4,_t=3,vt=2,yt=1.5,bt=200,xt=11,St=144,Ct=726,wt=40,Tt=192,Et=192,Dt=.016,Ot=class{static id=`decals`;constructor(e){this.engine=e,this.enabled=!0,this.__dead=!1,this.atlas=null,this.material=null,this.surface=null,this.telegraphs=null,this.contacts=null,this.contactMat=null,this._pools=[],this._live=[],this._uTime=null,this._evt=0,this._frameSpawns=0,this._recent=[],this._prints=[],this._bloodZones=[],this._offs=[],this._stats={spawned:0,evicted:0,rejected:0,projected:0},this._dressed=null,this._shadowOn=null,this._shadowAt=-1e9,this._shadowLog=``}async init(){try{let e=(this.engine.quality?.tier??`ultra`)===`low`?512:1024;this.atlas=he(this.engine,e),this.material=Ce(this.engine,this.atlas),this._uTime=this.material.userData.uTime,this.surface=new Be(this.engine);let t=new _e(this.material,{slots:bt,verts:St,indices:Ct,name:`decals:ground`,renderOrder:4}),n=new _e(this.material,{slots:wt,verts:Tt,indices:Et,name:`decals:projected`,renderOrder:5});this._pools=[{batch:t,free:Rt(bt)},{batch:n,free:Rt(wt)}];for(let e of this._pools){for(let t=0;t<e.batch.slots;t++)e.batch.clearSlot(t);e.batch.flush(),this.engine.scene.add(e.batch.mesh)}this.telegraphs=new et(this.engine,this.surface),this.engine.scene.add(this.telegraphs.mesh);try{this.contactMat=At(this._uTime),this.contacts=new Lt(this.engine,this.surface,this.contactMat),this.engine.scene.add(this.contacts.mesh)}catch(e){this.contacts=null,console.warn(`[decals] contact shadows unavailable —`,e?.message??e)}this._wire(),this._gateShadows(0);let r=this.engine.renderer?.capabilities?.maxTextures??16;console.info(`[decals] ready — atlas ${e}px x2 (2 texture units of ${r}), ${bt}+${wt} stain slots, ${this.telegraphs.slots} telegraph slots, ${this.contacts?st:0} contact slots, ${this.contacts?4:3} draw calls, stains ${this._shadowOn?`receive`:`do NOT receive`} shadows${this._shadowLog}`)}catch(e){throw this.enabled=!1,console.error(`[decals] disabled —`,e),e}}_wire(){let e=this.engine.bus,t=(t,n)=>this._offs.push(e.on(t,n));t(`impact`,e=>this._onImpact(e)),t(`damage`,e=>this._onDamage(e)),t(`death`,e=>this._onDeath(e)),t(`telegraph:begin`,e=>this.telegraphs?.begin(e)),t(`telegraph:update`,e=>this.telegraphs?.update(e)),t(`telegraph:end`,e=>this.telegraphs?.end(e)),t(`decal:telegraph`,e=>this.telegraphs?.begin(e)),t(`telegraph:request`,e=>this.telegraphs?.begin(e)),t(`decal:spawn`,e=>{e?.type&&this.spawn(e.type,e)}),t(`decal:rune`,e=>this._onRune(e)),t(`decal:clear`,()=>this.clear())}applyScenario(e,t){if(this.enabled&&!this.__dead)try{this.clear(),this.surface.refresh(),this.telegraphs?.setBiome(t?.env?.biome??`crypt`),this._dress(e,t),this._dressed=e,this._shadowAt=-1e9,this._gateShadows(this.engine.clock?.elapsed??0)}catch(e){console.warn(`[decals] scenario dressing failed —`,e?.message??e)}}_gateShadows(e){if(!this._pools.length||this._shadowOn!==null&&e-this._shadowAt<yt)return;this._shadowAt=e;let t=0,n=0,r=0;try{this.engine.scene.traverse(e=>{e.isLight&&e.castShadow===!0&&e.visible!==!1&&(e.isPointLight?n++:e.isSpotLight?r++:e.isDirectionalLight&&t++)})}catch{return}let i=this.engine.renderer?.capabilities?.maxTextures??16,a=5+t+n+r,o=a+vt<=i;if(this._shadowLog=` (${a}+${vt} of ${i} units: 2 maps, ${_t} env, ${t} dir + ${n} point + ${r} spot shadows)`,o!==this._shadowOn){this._shadowOn=o;for(let e of this._pools){let t=e.batch.mesh;t.receiveShadow!==o&&(t.receiveShadow=o,t.material&&(t.material.needsUpdate=!0))}console.info(`[decals] stain shadow reception ${o?`ON`:`OFF`}${this._shadowLog}`)}}update(e,t){if(!this.enabled||this.__dead)return;this._frameSpawns=0,this._uTime&&(this._uTime.value=t),this.material&&Te(this.material,this.engine),this._gateShadows(t);let n=this._live;for(let e=n.length-1;e>=0;e--){let r=n[e];if(t-r.birth<=r.life)continue;let i=this._pools[r.b];i.batch.clearSlot(r.slot),i.free.push(r.slot),n.splice(e,1)}for(let e=0;e<this._pools.length;e++){let r=this._pools[e],i=Math.max(4,Math.floor(r.batch.slots*.1));if(r.free.length>=i)continue;let a=i-r.free.length,o=null;for(let i=0;i<a;i++){o=null;for(let t=0;t<n.length;t++){let r=n[t];r.b!==e||r.evict||(!o||r.birth<o.birth)&&(o=r)}if(!o)break;o.evict=!0;let i=t-o.birth;o.life=i+.45,r.batch.patchTiming(o.slot,[o.birth,o.life,o.fadeIn,o.dry]),this._stats.evicted++}}for(let e=this._bloodZones.length-1;e>=0;e--)t>this._bloodZones[e].until&&this._bloodZones.splice(e,1);this._recent.length>48&&this._recent.splice(0,this._recent.length-48),this._prints.length>40&&this._prints.splice(0,this._prints.length-40);for(let e of this._pools)e.batch.flush();if(this.telegraphs?.tick(t),this.contacts)try{this.contacts.update(t)}catch(e){console.warn(`[decals] contact shadows disabled —`,e?.message??e);try{this.contacts.mesh.visible=!1}catch{}this.contacts=null}}dispose(){for(let e of this._offs)try{e()}catch{}this._offs.length=0;for(let e of this._pools)e.batch.dispose();this._pools.length=0,this._live.length=0;try{this.material?.dispose()}catch{}try{this.atlas?.dispose()}catch{}try{this.telegraphs?.dispose()}catch{}try{this.contacts?.dispose()}catch{}try{this.contactMat?.dispose()}catch{}try{this.surface?.dispose()}catch{}}spawn(e,t){if(!this.enabled||this.__dead)return null;let n=it[e];if(!n||!t)return null;if(this._frameSpawns>=8)return this._stats.rejected++,null;let r=this.engine.clock.elapsed,i=(t.seed??this._evt++*2654435761)>>>0,a=this.engine.freshRand(i^40503),o=t.scale??1,s=n.jitter??0,c=Math.max(.05,n.size[0]*o*(1+a.range(-s,s))*.5),l=Math.max(.05,n.size[1]*o*(1+a.range(-s,s))*.5),u=n.orient===`dir`&&t.dir!==void 0?t.dir:a.range(0,X),d=t.x,f=t.z;if(!Number.isFinite(d)||!Number.isFinite(f))return null;let p=this.surface.probe(d,f),m=this.surface.groundY(d,f),h=this.atlas.rects[n.tile]??this.atlas.rects.dust,g=0,_=!1,v=Math.max(c,l);if(t.project!==!1&&v<1.5&&this.surface.projectable(p)&&(p.ny<.93||this.surface.stepAt(d,f,Math.min(.7,v))>.06)&&this._pools[1].free.length>2&&(_=this.surface.buildProjected(p,d,p.y,f,u,c*2,l*2,Math.max(.9,Math.max(c,l)*1.6),h,Dt,Tt),_&&(g=1,this._stats.projected++)),!_){let e=Math.min(xt,Math.max(2,n.res??6)),t=p.ok?p.y:m;n.cls===Y.RUNE||v>2.4?this.surface.buildPatchConformed(d,f,u,c,l,e,h,Dt,t,v>4?5:4):this.surface.buildPatch(d,f,u,c,l,e,h,Dt,t),g=0}let y=this._pools[g];if(!y.free.length)return this._stats.rejected++,null;let b=y.free.pop(),x=this.surface;if(!y.batch.writeGeometry(b,x.pos,x.nrm,x.uv,x.count,g===0?x.idx:null,x.idxCount,x.loc))return y.free.push(b),this._stats.rejected++,null;let S=t.tint??n.tint??[1,1,1],C=n.emissTint??[1,1,1],w=(t.emissive??n.emissive??0)*(t.emissiveScale??1),T=t.life??n.life,E=r-(t.pre??0);return y.batch.writeParams(b,[S[0],S[1],S[2],t.opacity??n.opacity??1],[C[0],C[1],C[2],w],[E,T,n.fadeIn??.1,Math.max(.05,n.dry??8)],[n.cls,t.grow??n.grow??0,n.rough[0],n.rough[1]]),this._live.push({b:g,slot:b,birth:E,life:T,fadeIn:n.fadeIn??.1,dry:Math.max(.05,n.dry??8),evict:!1,cls:n.cls}),this._frameSpawns++,this._stats.spawned++,b}clear(){for(let e of this._live){let t=this._pools[e.b];t&&(t.batch.clearSlot(e.slot),t.free.push(e.slot))}this._live.length=0,this._recent.length=0,this._prints.length=0,this._bloodZones.length=0,this._evt=0;for(let e of this._pools)e.batch.flush();this.telegraphs?.clear();try{this.contacts?.clear()}catch{}}blood(e,t,n=0,r=1,i=0){return this.spawn(`blood_splat`,{x:e,z:t,dir:n,scale:r,seed:i})}scorch(e,t,n=1,r=0){return this.spawn(`scorch`,{x:e,z:t,scale:n,seed:r})}crater(e,t,n=1,r=0){return this.spawn(`crater`,{x:e,z:t,scale:n,seed:r}),this.spawn(`dust`,{x:e,z:t,scale:n*1.3,seed:r+1})}rune(e,t,n=`rune_minor`,r={}){return this.spawn(n,{x:e,z:t,...r})}telegraph(e){return this.telegraphs?.begin(e)??null}stats(){let e=0,t=0;for(let n of this._live)e++,n.evict&&t++;return{live:e,evicting:t,free:this._pools.map(e=>e.free.length),drawCalls:this.contacts?4:3,textureUnits:2,telegraphs:this.telegraphs?.active??0,contacts:this.contacts?{...this.contacts.stats}:null,...this._stats}}_pt(e,t){if(!e)return!1;let n=e.point??e.hitPoint??e.position??e;if(!n)return!1;let r=n.x,i=n.y,a=n.z;return!Number.isFinite(r)||!Number.isFinite(a)?!1:(t.x=r,t.y=Number.isFinite(i)?i:0,t.z=a,!0)}_dirOf(e,t){if(e){let t=e.x??0,n=e.z??0;if(Math.hypot(t,n)>.18)return Math.atan2(n,t)}return this.engine.freshRand(t)()*X}_tooClose(e,t,n,r){let i=this.engine.clock.elapsed,a=r*r;for(let r=this._recent.length-1;r>=0;r--){let o=this._recent[r];if(i-o.t>.45||o.cls!==e)continue;let s=o.x-t,c=o.z-n;if(s*s+c*c<a)return!0}return!1}_note(e,t,n){this._recent.push({cls:e,x:t,z:n,t:this.engine.clock.elapsed})}_onImpact(e){if(!this.enabled||this.__dead)return;let t=kt;if(!this._pt(e,t))return;let n=String(e.kind??`default`);if(n===`footfall`){this._onFootfall(t,e);return}let r=at[n]??at.default;if(!r||!r.length)return;let i=Z(e.magnitude??.6,.08,2),a=(this._evt++*2654435761^(t.x*71|0)*40503^(t.z*71|0)*25147)>>>0,o=this.engine.freshRand(a),s=this._dirOf(e.normal??e.hitNormal,a+7);for(let e=0;e<r.length;e++){let[n,c,l]=r[e];if(c<=0||c<1&&o()>c*Z(i*1.15,.35,1.35))continue;let u=it[n];if(!u||this._tooClose(u.cls,t.x,t.z,u.cls===Y.BLOOD?.34:.75))continue;let d=e===0?0:.35+o()*.5,f=s+o.gauss(0,.7);this.spawn(n,{x:t.x+Math.cos(f)*d,z:t.z+Math.sin(f)*d,dir:s+o.gauss(0,.24),seed:a+e*7919>>>0,scale:l*(.62+i*.55)}),this._note(u.cls,t.x,t.z)}(n===`gore`||n===`heavy_impact`&&i>.9)&&this._bloodZones.push({x:t.x,z:t.z,r:1.6,until:this.engine.clock.elapsed+26,n:6})}_onDamage(e){if(!this.enabled||this.__dead)return;let t=kt;if(!this._pt(e,t))return;let n=e.amount??0;if(n<=0)return;let r=ot[String(e.type??`physical`)]??`blood_splat`,i=it[r];if(!i)return;let a=(this._evt++*2246822519^(t.x*53|0)*40503)>>>0;this.engine.freshRand(a);let o=this._dirOf(e.hitNormal?{x:-(e.hitNormal.x??0),z:-(e.hitNormal.z??0)}:null,a+3),s=.3+Z(n/45,0,1)*.85,c=Z(.42+n/55,.4,1.5)*(e.crit?1.35:1);this._tooClose(i.cls,t.x,t.z,.3)||(this.spawn(r,{x:t.x+Math.cos(o)*s,z:t.z+Math.sin(o)*s,dir:o,seed:a,scale:c}),this._note(i.cls,t.x,t.z),e.crit&&n>12&&(this.spawn(`blood_spray`,{x:t.x+Math.cos(o)*(s+.6),z:t.z+Math.sin(o)*(s+.6),dir:o,seed:a+991>>>0,scale:c*1.1}),this._bloodZones.push({x:t.x,z:t.z,r:1.2,until:this.engine.clock.elapsed+18,n:4})))}_onDeath(e){if(!this.enabled||this.__dead)return;let t=e?.entity,n=kt,r=t?.position??e?.hitPoint;if(!this._pt({point:r},n))return;let i=t?.height??t?.def?.height??1.85,a=!!t?.def?.isBoss,o=!!t?.elite,s=Z(i/1.85,.55,3.4)*(a?1.5:o?1.15:1),c=(this._evt++*3266489917^(n.x*37|0)*40503)>>>0,l=this.engine.freshRand(c);this.spawn(`blood_pool`,{x:n.x,z:n.z,seed:c,scale:s*.95});let u=a?6:o?4:3;for(let e=0;e<u;e++){let t=l.range(0,X),r=l.range(.5,1.5)*s;this.spawn(e%2?`blood_spray`:`blood_burst`,{x:n.x+Math.cos(t)*r,z:n.z+Math.sin(t)*r,dir:t,seed:c+e*6151>>>0,scale:s*l.range(.6,1.05)})}a&&(this.spawn(`cracks`,{x:n.x,z:n.z,seed:c+13>>>0,scale:1.35}),this.spawn(`dust`,{x:n.x,z:n.z,seed:c+17>>>0,scale:1.8})),this._bloodZones.push({x:n.x,z:n.z,r:1.35*s,until:this.engine.clock.elapsed+40,n:a?12:7})}_onFootfall(e,t){let n=Z(t.magnitude??.4,0,3);if(n<.16)return;for(let t=this._prints.length-1;t>=0;t--){let n=this._prints[t],r=n.x-e.x,i=n.z-e.z;if(r*r+i*i<.078)return}let r=(this._evt++*2654435761^(e.x*97|0)*40503^(e.z*97|0)*25147)>>>0,i=this.engine.freshRand(r),a=n>1.05?`print_boss`:n>.42?`print_claw`:`print_boot`,o=Z(.7+n*.55,.65,1.6),s,c=null;for(let t of this._bloodZones){let n=t.x-e.x,r=t.z-e.z;if(n*n+r*r<t.r*t.r&&t.n>0){c=t;break}}if(c)c.n--,a=`print_blood`,s=.9;else if(i()>.62)return;let l=e.dir??this._dirOf(t.dir??t.forward,r+11);this.spawn(a,{x:e.x,z:e.z,dir:l,seed:r,scale:o,opacity:s}),this._prints.push({x:e.x,z:e.z})}_onRune(e){if(!e)return;let t=e.kind??e.type??`rune_minor`;it[t]&&this.spawn(t,{x:e.x??0,z:e.z??0,scale:e.scale??1,seed:e.seed??5,...e,type:void 0})}_walkable(e,t){let n=this.engine.get(`dungeon`);if(n&&!n.__dead&&n.active&&typeof n.isWalkable==`function`)try{return n.isWalkable(e,t)!==!1}catch{return!0}let r=this.engine.get(`terrain`);if(r&&!r.__dead&&typeof r.isWalkable==`function`)try{return r.isWalkable(e,t)!==!1}catch{return!0}return!0}_scatter(e,t,n,r,i,a,o){let s=0;for(let c=0;c<r*7&&s<r;c++){let r=e.range(0,X),l=e(),u=i+(a-i)*Math.sqrt(l)*e.range(.55,1),d=t+Math.cos(r)*u,f=n+Math.sin(r)*u;this._walkable(d,f)&&(o(d,f,c),s++)}return s}_focus(){let e=this.engine.get(`dungeon`);try{let t=e?.active?e.spawnPoints?.(`player`):null;if(t&&t.length)return{x:t[0].x,z:t[0].z}}catch{}let t=this.engine.get(`hero`);return t?.position?{x:t.position.x,z:t.position.z}:{x:0,z:0}}_dress(e,t){let n=t?.env?.biome??`crypt`,r=this.engine.freshRand((912545^zt(e))>>>0),i=this._focus(),a=(e,t,n,a)=>{for(let o=0;o<e;o++){let e=r.range(0,X),s=i.x+Math.cos(e)*r.range(3,13),c=i.z+Math.sin(e)*r.range(3,13),l=r.range(0,X);for(let e=0;e<t;e++){l+=r.gauss(0,.16);let t=(e%2?1:-1)*.17,i=s+Math.cos(l+Math.PI/2)*t,u=c+Math.sin(l+Math.PI/2)*t;this._walkable(i,u)&&(this._frameSpawns=0,this.spawn(n,{x:i,z:u,dir:l,scale:a*r.range(.9,1.1),seed:3840+o*331+e*17>>>0,pre:r.range(4,26),life:900,opacity:r.range(.3,.55)})),s+=Math.cos(l)*.72,c+=Math.sin(l)*.72}}},o=(e,t,n,a,o={})=>{this._scatter(r,i.x,i.z,t,n,a,(t,n,i)=>{this._frameSpawns=0,this.spawn(e,{x:t,z:n,seed:zt(e)+i*7919>>>0,dir:r.range(0,X),scale:(o.scale??1)*r.range(.7,1.25),pre:o.pre??r.range(30,200),life:o.life??900,opacity:o.opacity})})};if(n===`crypt`||e===`dungeon`||e===`combat`)o(`blood_splat`,14,1.5,15,{scale:.95}),o(`blood_burst`,8,2,16,{scale:.8}),o(`blood_spray`,5,3,17,{scale:.9,opacity:.62}),o(`blood_pool`,3,4,14,{scale:.85,pre:260}),o(`scorch`,5,3,16,{scale:.8,pre:120}),o(`cracks`,3,3,15,{scale:.9,pre:200}),o(`crater`,2,5,15,{scale:.75,pre:220}),o(`scuff`,10,1,16,{scale:1.1,pre:20,opacity:.3}),a(4,9,`print_boot`,1),a(2,7,`print_claw`,1.1),e===`combat`&&o(`rune_minor`,1,7,9,{scale:.9,pre:3});else if(n===`hell`||e===`boss`){let e=this.engine.get(`dungeon`)?.arena,t=Number.isFinite(e?.x)?e.x:0,n=Number.isFinite(e?.z)?e.z:-2.6;this.spawn(`rune_major`,{x:t,z:n,seed:991,scale:1.6,pre:2});for(let e=0;e<5;e++){let r=e/5*X+.32;this.spawn(`rune_ward`,{x:t+Math.cos(r)*9.4,z:n+Math.sin(r)*9.4,seed:1200+e*71>>>0,scale:1.05,pre:2})}for(let e=0;e<3;e++){let r=e/3*X-.6;this.spawn(`rune_minor`,{x:t+Math.cos(r)*5,z:n+Math.sin(r)*5,seed:1400+e*97>>>0,scale:.95,pre:2})}o(`scorch_burst`,4,4,13,{scale:.95,pre:40}),o(`scorch`,7,3,15,{scale:.85,pre:90}),o(`crater`,4,4,14,{scale:1,pre:160}),o(`cracks`,4,3,15,{scale:1.1,pre:180}),o(`blood_splat`,9,2,14,{scale:1}),o(`blood_pool`,3,3,12,{scale:1.15,pre:240}),a(2,6,`print_boss`,1),a(2,8,`print_claw`,1.15)}else n===`town`?(o(`scuff`,16,1,18,{scale:1.25,pre:30,opacity:.26}),o(`dust`,4,4,16,{scale:1.4,pre:2,life:900,opacity:.16}),a(6,11,`print_boot`,1),o(`blood_splat`,2,8,16,{scale:.6,opacity:.4,pre:400})):(o(`scuff`,10,2,20,{scale:1.4,pre:40,opacity:.24}),a(5,10,`print_boot`,1.05),a(3,8,`print_claw`,1.2),o(`blood_splat`,5,3,18,{scale:.85,pre:120}),o(`blood_pool`,1,6,14,{scale:.9,pre:280}),o(`scorch`,3,4,18,{scale:.9,pre:150}),o(`crater`,2,5,18,{scale:.9,pre:200}));e===`closeup`&&(o(`blood_splat`,3,.8,3.2,{scale:.7}),o(`scuff`,4,.6,3,{scale:.8,opacity:.3})),this._frameSpawns=0}},kt={x:0,y:0,z:0,dir:void 0},Q=new D;function At(e){let t=new l({name:`NonaContactShadow`,uniforms:{uTime:e??{value:0},uGain:{value:1},uCap:{value:ft},uZBias:{value:ht},tDepth:{value:null},uDepthOn:{value:0},uCam:{value:new g(.1,500)}},vertexShader:`
      attribute vec2 aLocal;
      attribute vec4 aTint;      // lobe A: offset.xz (m, from patch centre), radius, peak
      attribute vec4 aEmis;      // lobe B: same
      attribute vec4 aTiming;    // broad lobe: same
      attribute vec4 aFlags;     // birth, fadeIn, seed, patch half-extent (m)
      uniform float uZBias;
      varying vec2 vLocal;
      varying vec4 vA;
      varying vec4 vB;
      varying vec4 vC;
      varying vec4 vF;
      varying vec4 vClip;
      varying float vViewZ;
      void main() {
        vLocal = aLocal;
        vA = aTint; vB = aEmis; vC = aTiming; vF = aFlags;
        /*
         * VIEW-SPACE DEPTH BIAS — the thing that makes this layer land at all.
         *
         * The patch follows the analytic height field; the depth buffer holds the
         * rendered stone, which carries its own relief, and the two disagree by a
         * few centimetres. With a plain projection the depth test threw away all
         * but the pixels directly under the boot (measured: peak darkening 0.18 at
         * one spot and a frame-wide mean delta of 0.0002 — invisible), which is the
         * same trap the hero's and props' own blob layers are still in.
         *
         * Lifting the geometry in WORLD space instead is not the answer: it fixes
         * the depth test by detaching the shadow, and at the 3 m portrait camera
         * 8 cm of lift is 30 px of parallax — the shadow visibly floats. Biasing
         * the VIEW-SPACE Z toward the camera clears the test without moving the
         * patch on the floor: screen x/y shift only by the perspective ratio
         * (2 % at 3 m, 0.2 % at 28 m), and it stays correct for a receiver at any
         * angle, unlike a fixed NDC offset, which would be metres of bias at
         * gameplay distance and nothing at all up close.
         */
        vec4 mv = modelViewMatrix * vec4( position, 1.0 );
        vViewZ = mv.z;                         // unbiased, for the soft test
        mv.z += uZBias;                        // camera looks down -Z
        gl_Position = projectionMatrix * mv;
        vClip = gl_Position;
      }`,fragmentShader:`
      uniform float uTime;
      uniform float uGain;
      uniform float uCap;
      uniform sampler2D tDepth;
      uniform float uDepthOn;
      uniform vec2 uCam;    // near, far
      varying vec4 vClip;
      varying float vViewZ;
      varying vec2 vLocal;
      varying vec4 vA;
      varying vec4 vB;
      varying vec4 vC;
      varying vec4 vF;

      float hash12( vec2 p ) {
        vec3 p3 = fract( vec3( p.xyx ) * 0.1031 );
        p3 += dot( p3, p3.yzx + 33.33 );
        return fract( ( p3.x + p3.y ) * p3.z );
      }
      float vnoise( vec2 p ) {
        vec2 i = floor( p ), f = fract( p );
        vec2 u = f * f * ( 3.0 - 2.0 * f );
        float a = hash12( i ), b = hash12( i + vec2( 1.0, 0.0 ) );
        float c = hash12( i + vec2( 0.0, 1.0 ) ), d = hash12( i + vec2( 1.0, 1.0 ) );
        return mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y );
      }
      /* Gaussian rather than a smoothstep disc: occlusion under a foot has no
         edge, and a smoothstep's zero crossing is exactly the "ellipse painted on
         the floor" tell. exp( -d*d*2.2 ) is ~0.11 at d = 1, so the visible
         extent is about 1.4 radii. */
      float lobe( vec2 p, vec2 c, float r, float k ) {
        if ( k <= 0.0 || r <= 1e-4 ) return 0.0;
        float d = length( p - c ) / r;
        return k * exp( -d * d * 2.2 );
      }

      void main() {
        float R = max( vF.w, 1e-3 );
        vec2 p = ( vLocal - 0.5 ) * 2.0 * R;      // metres from the patch centre

        float a = lobe( p, vA.xy, vA.z, vA.w )
                + lobe( p, vB.xy, vB.z, vB.w )
                + lobe( p, vC.xy, vC.z, vC.w );
        if ( a <= 0.0 ) discard;

        // Organic edge. Low frequency only — high-frequency noise on a shadow
        // this soft just reads as dither at gameplay distance.
        a *= 0.84 + 0.16 * vnoise( p * 1.7 + vF.z );

        // The patch is a square; nothing may ever reach its border. The window
        // is round: a square one (max of |x|, |y|) cut a large prop's broad
        // lobe while it was still ~23 % dark, and the shadow took the shape of
        // the patch -- a soft black square that appeared beside the hero as
        // the props near it were handed contact slots.
        vec2 e = abs( vLocal - 0.5 ) * 2.0;
        a *= 1.0 - smoothstep( 0.62, 1.0, length( e ) );

        /* Soft intersection, the hero pool's fix for the same defect. With a
           hard depth test, every flagstone standing proud of the patch by more
           than uZBias clipped it along the slab's own straight edge: the
           hero's body lobe printed as a dark rectangle bounded by slab joints,
           re-cut every rebuild as he walked. Slabs here sit up to ~8 cm above
           the foot height. So the test is done here instead: a surface up to
           10 cm in front keeps the shadow (a proud slab, a boot sole), and it
           is gone by 25 cm -- any wider and it climbed the hero's own legs. */
        if ( uDepthOn > 0.5 ) {
          vec2 suv = ( vClip.xy / vClip.w ) * 0.5 + 0.5;
          float d = texture2D( tDepth, suv ).x;
          float sceneZ = ( uCam.x * uCam.y ) / ( ( uCam.y - uCam.x ) * d - uCam.y );
          a *= smoothstep( -0.25, -0.10, vViewZ - sceneZ );
        }

        float fade = vF.y > 0.0 ? clamp( ( uTime - vF.x ) / vF.y, 0.0, 1.0 ) : 1.0;
        a = min( a * uGain * fade * fade * ( 3.0 - 2.0 * fade ), uCap );
        if ( a < 0.004 ) discard;
        gl_FragColor = vec4( 0.0, 0.0, 0.0, a );
      }`,transparent:!0,depthWrite:!1,depthTest:!0,blending:1,side:0,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3});return t.userData.noCSM=!0,t.userData.skyNoFog=!0,t.userData.noGBuffer=!0,t}var $=[0,0,0,0,0,0,0,0,0,0,0,0],jt={x:0,z:0};function Mt(e,t){if(!e)return null;for(let n=0;n<t.length;n++){let r=t[n];try{let t=e.rig?.bone?.(r);if(t)return t}catch{}let i=e.boneByName;if(i){let e=typeof i.get==`function`?i.get(r):i[r];if(e)return e}}return null}var Nt=[`foot_L`,`ankle.L`,`fPaw.L`],Pt=[`foot_R`,`ankle.R`,`fPaw.R`],Ft=[`toe_L`,`toe.L`],It=[`toe_R`,`toe.R`],Lt=class{constructor(e,t,n){this.engine=e,this.surface=t,this.material=n,this.batch=new _e(n,{slots:st,verts:lt,indices:ut,name:`decals:contact`,renderOrder:5.5}),this.free=Rt(st),this.recs=new Map,this._seen=new Set,this._props=[],this._propAt=-1e9,this._fx=1e9,this._fz=1e9,this._budget=0,this._rect=[0,0,1,1],this.stats={live:0,rebuilt:0,dropped:0}}get mesh(){return this.batch.mesh}clear(){for(let e of this.recs.values())this.batch.clearSlot(e.slot),this.free.push(e.slot);this.recs.clear(),this._props.length=0,this._propAt=-1e9,this._fx=1e9,this._fz=1e9,this.batch.flush()}dispose(){this.batch.dispose()}bindDepth(){let e=this.material,t=e?.uniforms;if(!t?.tDepth)return;let n=this.engine.renderPipeline?.gbuffer?.depthTexture??null,r=this.engine.camera;n?(t.tDepth.value=n,t.uDepthOn.value=1,r&&t.uCam.value.set(r.near,r.far),e.depthTest&&(e.depthTest=!1,e.needsUpdate=!0)):t.uDepthOn.value!==0&&(t.tDepth.value=null,t.uDepthOn.value=0,e.depthTest=!0,e.needsUpdate=!0)}update(e){this._budget=pt,this._seen.clear(),this.stats.rebuilt=0,this.bindDepth(),this._hero(e),this._monsters(e),this._npcs(e),this._propAnchors(e);for(let[e,t]of this.recs)this._seen.has(e)||(this.batch.clearSlot(t.slot),this.free.push(t.slot),this.recs.delete(e));this.stats.live=this.recs.size,this.batch.flush()}_want(e,t,n,r,i,a,o,s,c){if(!Number.isFinite(t)||!Number.isFinite(n))return;let l=this.recs.get(e);if(!l){if(!this.free.length){this.stats.dropped++;return}l={slot:this.free.pop(),cx:t,cz:n,R:0,fp:-1,birth:s,sig:NaN},this.recs.set(e,l)}this._seen.add(e);let u=i+dt,d=t-l.cx,f=n-l.cz,p=Math.sqrt(d*d+f*f);if((l.R<=0||Math.abs(i-l.fp)>.12||p>dt*.62)&&this._budget>0&&(this._budget--,this._build(l,t,n,r,u,c)&&(l.cx=t,l.cz=n,l.R=u,l.fp=i)),l.R<=0)return;let m=t-l.cx,h=n-l.cz,g=l.R;for(let e=0;e<o*4;e++)g=g*31.7+a[e];if(g===l.sig)return;l.sig=g;let _=[0,0,0,0],v=[0,0,0,0],y=[0,0,0,0],b=[_,v,y];for(let e=0;e<3;e++){let t=e*4;e<o&&(b[e][0]=a[t]+m,b[e][1]=a[t+1]+h,b[e][2]=a[t+2],b[e][3]=a[t+3])}this.batch.writeParams(l.slot,_,v,y,[l.birth,.22,zt(e)%97,l.R])}_build(e,t,n,r,i,a){let o=this.surface,s=Number.isFinite(r)?r:void 0;if(a||s===void 0)try{let e=o.probe(t,n);e.ok&&Number.isFinite(e.y)&&(s=s===void 0?e.y:s+Z(e.y-s,0,.25))}catch{}try{o.buildPatch(t,n,0,i,i,ct,this._rect,mt,s)}catch{return!1}let c=this.batch.writeGeometry(e.slot,o.pos,o.nrm,o.uv,o.count,o.idx,o.idxCount,o.loc);return c&&this.stats.rebuilt++,c}_hero(e){let t=this.engine.get(`hero`);if(!t||t.__dead||t.failed===!0)return;let n=t.position;if(!n||!Number.isFinite(n.x))return;let r=0;for(let e=0;e<2;e++){let i=0,a=0,o=0,s=!1,c=Mt(t,e===0?Nt:Pt);c&&(Q.setFromMatrixPosition(c.matrixWorld),i=Q.x-n.x,a=Q.z-n.z,o=Q.y-n.y,s=Number.isFinite(i)&&Number.isFinite(a));let l=s?Mt(t,e===0?Ft:It):null;l&&(Q.setFromMatrixPosition(l.matrixWorld),Number.isFinite(Q.x)&&(i=(i+(Q.x-n.x))*.5,a=(a+(Q.z-n.z))*.5,o=Math.min(o,Q.y-n.y))),s||(i=e===0?-.16:.16,a=0,o=0);let u=Z((o-.05)/.28,0,1),d=.82*(1-u*u*(3-2*u)),f=r*4;$[f]=i,$[f+1]=a,$[f+2]=.34,$[f+3]=d,r++}let i=0,a=0,o=Mt(t,[`pelvis`,`hips`,`root`])??t.rig?.bones?.[0]??null;o&&(Q.setFromMatrixPosition(o.matrixWorld),Number.isFinite(Q.x)&&(i=(Q.x-n.x)*.7,a=(Q.z-n.z)*.7));let s=r*4;$[s]=i,$[s+1]=a,$[s+2]=.95,$[s+3]=t.isDead?.52:.46,r++;let c=Number.isFinite(t.footY)?Math.min(t.footY,n.y):n.y;this._want(`hero`,n.x,n.z,c,1.15,$,r,e)}_monsters(e){let t=this.engine.get(`bestiary`),n=t&&!t.__dead?t.entities:null;if(n&&n.length)for(let t=0;t<n.length;t++){let r=n[t],i=r?.position;if(!i||!Number.isFinite(i.x)||r.visible===!1||r.root?.visible===!1)continue;let a=(r.def?.hover??0)*(r.scale??1),o=Math.max(.22,r.radius??.4),s=Z(a/.9,0,1),c=(r.dead?.8:1)*(1-s*.75);if(c<=.02)continue;let l=0,u=!1,d=Mt(r,Nt),f=Mt(r,Pt);if(d&&f){for(let e=0;e<2;e++){if(Q.setFromMatrixPosition((e===0?d:f).matrixWorld),!Number.isFinite(Q.x))continue;let t=Z((Q.y-i.y+a-.06)/.34,0,1),n=l*4;$[n]=Q.x-i.x,$[n+1]=Q.z-i.z,$[n+2]=o*.6+.16,$[n+3]=.66*c*(1-t*t*(3-2*t)),l++}u=l>0}let p=l*4;$[p]=0,$[p+1]=0,$[p+2]=o*(u?1.3:1.12),$[p+3]=(u?.42:.66)*c,l++,this._want(`m${r.id??t}`,i.x,i.z,i.y-a,o+.25,$,l,e)}}_npcs(e){let t=this.engine.get(`npcs`),n=t&&!t.__dead?t.list:null;if(n&&n.length)for(let t=0;t<n.length;t++){let r=n[t];if(!r||r.root?.visible===!1)continue;let i=r.root?.position,a=Number.isFinite(r.x)?r.x:i?.x,o=Number.isFinite(r.z)?r.z:i?.z,s=Number.isFinite(i?.y)?i.y:r.y;Number.isFinite(a)&&Number.isFinite(o)&&($[0]=-.13,$[1]=0,$[2]=.3,$[3]=.66,$[4]=.13,$[5]=0,$[6]=.3,$[7]=.66,$[8]=0,$[9]=0,$[10]=.8,$[11]=.42,this._want(`n${t}`,a,o,s,.86,$,3,e))}}_propAnchors(e){let t=this.engine.get(`props`),n=t&&!t.__dead?t.props:null;if(!n||!n.length)return;let r=this._focus(jt);(Math.hypot(r.x-this._fx,r.z-this._fz)>2.5||e-this._propAt>gt||!this._props.length)&&(this._propAt=e,this._fx=r.x,this._fz=r.z,this._pick(n,r.x,r.z,t));let i=this._props;for(let n=0;n<i.length;n++){let r=i[n];if(r.dead)continue;let a=typeof t.standHeight==`function`?t.standHeight(r):1/0,o=Math.max(.14,Math.min(r.r??.4,a*1.6)),s=r.__cw??1,c=Math.min(2.2,o+.2),l=(c+dt)*.62/1.4;$[0]=0,$[1]=0,$[2]=Math.min(o*.62,l),$[3]=.62*s,$[4]=0,$[5]=0,$[6]=Math.min(o*1.32,l),$[7]=.4*s,this._want(`p${r.__cs}`,r.x,r.z,r.groundY,c,$,2,e,!0)}}_pick(e,t,n,r){let i=this._props;i.length=0;let a=typeof r?.contactWeight==`function`?r:null;for(let r=0;r<e.length;r++){let o=e[r];if(!o||o.dead)continue;let s=a?a.contactWeight(o):1;if(!(s>0)||(o.__cw=s,!Number.isFinite(o.x)||!Number.isFinite(o.z)))continue;let c=o.r??0;if(c<.13)continue;let l=o.x-t,u=o.z-n,d=l*l+u*u;d>1600||(o.__k=d/Math.max(.05,c*c*s),o.__cs===void 0&&(o.__cs=r),i.push(o))}i.sort((e,t)=>e.__k-t.__k),i.length>72&&(i.length=72)}_focus(e){let t=this.engine.get(`camera`),n=t&&!t.__dead?t.focus:null;if(n&&Number.isFinite(n.x))return e.x=n.x,e.z=n.z,e;let r=this.engine.get(`hero`);return r?.position&&Number.isFinite(r.position.x)?(e.x=r.position.x,e.z=r.position.z,e):(e.x=0,e.z=0,e)}};function Rt(e){let t=Array(e);for(let n=0;n<e;n++)t[n]=e-1-n;return t}function zt(e){let t=2166136261,n=String(e);for(let e=0;e<n.length;e++)t^=n.charCodeAt(e),t=Math.imul(t,16777619);return t>>>0}export{Ot as Decals};