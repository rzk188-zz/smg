
/* ===== Android 全螢幕鎖定畫面（2026/12/23）=====
   全螢幕時玩家從邊緣滑出狀態列／導覽列，系統只是暫時「蓋」在畫面上，但瀏覽器會把安全區（safe-area-inset）從 0 改成系統列的厚度，
   有些機型連視窗寬高也一起變小。以前版面跟著這兩個值走，整個遊戲就往下掉、縮小、再跳回來。
   做法：全螢幕中，安全區只認同方向內見過的最小值（鏡頭挖孔會一直在，系統列只是暫時的）；視窗只變小一點（<120px）時舞台和固定元件都不動。
   一定要能恢復：剛進全螢幕／轉方向的前 2.5 秒跟著實際值走；變小超過 8 秒沒回來就採用新值；大幅改變（摺疊、分割視窗）立刻採用；離開全螢幕就解除。
   iPhone、iPad、桌機完全不走這裡（CSS 變數沒設定時就是原本的 env()）。 */
const LK={on:false,o:'',w:0,h:0,sa:null,t0:0,late:0};
(function(){
  const H=document.documentElement,ios=/iP(hone|od|ad)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(ios||!matchMedia('(pointer:coarse)').matches)return;
  const mq=matchMedia('(display-mode: fullscreen)'),APPFS=mq.matches&&!document.fullscreenElement/* 舊圖示：安裝設定是一開就全螢幕，系統列會真的把視窗擠小（不是蓋在上面），舞台要跟著縮，不然按鈕被切掉 */,SD=['top','right','bottom','left'];let A,B;
  const typing=()=>/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName||'');
  const raw=()=>A?[A.offsetHeight,B.offsetWidth,B.offsetHeight,A.offsetWidth]:[0,0,0,0];
  function refit(){setTimeout(()=>{try{fit()}catch(e){}},0)}
  /* 和果子屋、大阪燒、招牌菜是內嵌頁面，安全區的數值要一起給 */
  function share(f){try{const r=f.contentDocument.documentElement;SD.forEach((k,i)=>LK.on?r.style.setProperty('--sa-'+k,LK.sa[i]+'px'):r.style.removeProperty('--sa-'+k))}catch(e){}}
  document.addEventListener('load',e=>{if(LK.on&&e.target&&e.target.tagName==='IFRAME')share(e.target)},true);
  function off(){if(!LK.on)return;LK.on=false;document.querySelectorAll('iframe').forEach(share);clearTimeout(LK.late);LK.late=0;SD.forEach(k=>H.style.removeProperty('--sa-'+k));H.classList.remove('lkhold');refit()}
  function tick(accept){
    if(!(document.fullscreenElement||document.webkitFullscreenElement||mq.matches))return off();
    const w=innerWidth,h=innerHeight,o=w>h?'l':'p',s=raw(),ty=typing(),old=LK.w+'x'+LK.h+(LK.sa||'');
    if(!LK.on||(LK.o!==o&&!ty)){LK.on=true;LK.o=o;LK.t0=performance.now();LK.w=w;LK.h=h;LK.sa=s;setTimeout(tick,2600)}
    else if(!ty){
      const dw=LK.w-w,dh=LK.h-h;
      if(APPFS||accept===true||performance.now()-LK.t0<2500||dw>120||dh>120){LK.w=w;LK.h=h;LK.sa=s}
      else{LK.w=Math.max(LK.w,w);LK.h=Math.max(LK.h,h);LK.sa=s.map((v,i)=>Math.min(v,LK.sa[i]))}
    }
    document.querySelectorAll('iframe').forEach(share);
    SD.forEach((k,i)=>H.style.setProperty('--sa-'+k,LK.sa[i]+'px'));
    const small=!ty&&(w<LK.w||h<LK.h),odd=small||(!ty&&s.some((v,i)=>v>LK.sa[i]));
    H.style.setProperty('--lkw',LK.w+'px');H.style.setProperty('--lkh',LK.h+'px');H.classList.toggle('lkhold',small);
    if(!odd){clearTimeout(LK.late);LK.late=0}else if(!LK.late)LK.late=setTimeout(()=>{LK.late=0;tick(true)},8000);
    if(old!==LK.w+'x'+LK.h+LK.sa)refit();
  }
  ['resize','orientationchange','pageshow'].forEach(e=>addEventListener(e,()=>tick()));
  ['fullscreenchange','webkitfullscreenchange'].forEach(e=>document.addEventListener(e,()=>tick()));
  document.addEventListener('focusout',()=>setTimeout(tick,350));
  document.addEventListener('DOMContentLoaded',()=>{
    const mk=c=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;'+c;document.body.appendChild(d);return d};
    A=mk('width:env(safe-area-inset-left,0px);height:env(safe-area-inset-top,0px)');B=mk('width:env(safe-area-inset-right,0px);height:env(safe-area-inset-bottom,0px)');
    try{const r=new ResizeObserver(()=>tick());r.observe(A);r.observe(B)}catch(e){}
    tick()});
})();
