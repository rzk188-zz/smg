// 大螢幕（電腦、平板）整個畫面放大：手機（寬度 < 700）完全不變。
// 用 CSS zoom 放大整頁。瀏覽器在 zoom 之後，「量出來的」數字（滑鼠座標、元素位置、視窗大小、捲動）是放大後的畫面像素，
// 但程式設定的樣式（left、width…）是放大前的 CSS 像素，兩個混在一起就會歪。
// 所以這裡把會量東西的 API 都換算回放大前的 CSS 像素，其他程式（遊戲、鍵盤、彈窗）完全不用改。
// style.css 裡的 vh／vw 也都除以 --z（不然高度會被放大超出畫面）。
(function(){
  let Z = 1;
  const desc = (o, k) => { for(let p = o; p; p = Object.getPrototypeOf(p)){ const d = Object.getOwnPropertyDescriptor(p, k); if(d) return d; } return null; };
  const wrapGet = (proto, keys, f) => keys.forEach(k => { const d = desc(proto, k); if(!d || !d.get) return;
    try{ Object.defineProperty(proto, k, { configurable: true, enumerable: d.enumerable, get(){ return f(d.get.call(this), this); } }); }catch(e){} });
  const div = v => Z === 1 ? v : v / Z;
  const realW = desc(window, "innerWidth").get.bind(window), realH = desc(window, "innerHeight").get.bind(window);
  const realDpr = desc(window, "devicePixelRatio");

  // 視窗大小、捲動位置
  try{
    Object.defineProperty(window, "innerWidth", { configurable: true, get: () => div(realW()) });
    Object.defineProperty(window, "innerHeight", { configurable: true, get: () => div(realH()) });
    ["scrollX", "scrollY", "pageXOffset", "pageYOffset"].forEach(k => { const d = desc(window, k); if(d && d.get) Object.defineProperty(window, k, { configurable: true, get: () => div(d.get.call(window)) }); });
    if(realDpr && realDpr.get) Object.defineProperty(window, "devicePixelRatio", { configurable: true, get: () => realDpr.get.call(window) * Z });   // 畫布照樣清楚
  }catch(e){}
  ["scrollTo", "scroll", "scrollBy"].forEach(k => { const f = window[k]; if(!f) return;
    window[k] = function(a, b){ if(Z === 1) return f.apply(window, arguments);
      if(a && typeof a === "object"){ const o = Object.assign({}, a); if(o.top != null) o.top *= Z; if(o.left != null) o.left *= Z; return f.call(window, o); }
      return f.call(window, (a || 0) * Z, (b || 0) * Z); }; });
  // 整頁的寬高（documentElement.clientWidth 是視窗大小）
  wrapGet(Element.prototype, ["clientWidth", "clientHeight"], (v, el) => el === document.documentElement ? div(v) : v);
  // 元素位置
  const scaleRect = r => Z === 1 ? r : new DOMRect(r.x / Z, r.y / Z, r.width / Z, r.height / Z);
  for(const P of [Element.prototype, window.Range && Range.prototype]){ if(!P) continue;
    const g = P.getBoundingClientRect, gs = P.getClientRects;
    if(g) P.getBoundingClientRect = function(){ return scaleRect(g.call(this)); };
    if(gs) P.getClientRects = function(){ const l = gs.call(this); if(Z === 1) return l; const a = Array.from(l, scaleRect); a.item = i => a[i] || null; return a; };
  }
  // 滑鼠、手指的座標
  wrapGet(MouseEvent.prototype, ["clientX", "clientY", "pageX", "pageY", "x", "y", "offsetX", "offsetY"], div);
  if(window.Touch) wrapGet(Touch.prototype, ["clientX", "clientY", "pageX", "pageY"], div);
  const vvH = window.VisualViewport && desc(VisualViewport.prototype, "height");
  const vvT = window.VisualViewport && desc(VisualViewport.prototype, "offsetTop"); // 先抓原始 getter，下面 wrap 後會被除過
  if(window.VisualViewport) wrapGet(VisualViewport.prototype, ["width", "height", "offsetLeft", "offsetTop", "pageLeft", "pageTop"], div);
  // 座標找元素
  for(const k of ["elementFromPoint", "elementsFromPoint", "caretRangeFromPoint", "caretPositionFromPoint"]){ const f = Document.prototype[k]; if(!f) continue;
    Document.prototype[k] = function(x, y){ return f.call(this, x * Z, y * Z); }; }

  function calc(){
    const w = realW(), h = realH();
    if(w < 700) return 1;                                  // 手機（直的、大部分橫的）不放大
    const z = Math.min(w / 560, h / 600);
    return Math.max(1, Math.min(1.6, Math.round(z * 20) / 20));
  }
  function apply(){
    const z = calc(), d = document.documentElement;
    if(z !== Z || (z !== 1 && !d.style.zoom)){ Z = z; d.style.zoom = z === 1 ? "" : String(z); d.style.setProperty("--z", String(z)); }
    // iPad Safari 工具列收放時 visualViewport 才是真的可見高度；換算回 zoom 前 CSS px
    const vh = (vvH && window.visualViewport ? vvH.get.call(window.visualViewport) : realH()) / Z;
    d.style.setProperty("--vvh", vh + "px");
    const vt = (vvT && window.visualViewport ? vvT.get.call(window.visualViewport) : 0) / Z;
    d.style.setProperty("--vvt", vt + "px");
  }
  window.__zoom = () => Z;
  apply();
  window.addEventListener("resize", apply);
  if(window.visualViewport){ visualViewport.addEventListener("resize", apply); visualViewport.addEventListener("scroll", apply); }

// 全螢幕強制橫向（2026-12-22 使用者定案）：安卓/有 orientation.lock 的裝置
// 真全螢幕＋lock landscape； iOS 無 lock 改假橫向（直向時整個 wrap 轉 90 度
// 蓋滿畫面，裝置轉橫自動回正）。退出還原 lock any（跟著裝置轉）。
window.__meowFsLand = function(wrap, btn){
  let fake=false, last=0, saved=null;
  const lock = o => { try{ const p = screen.orientation && screen.orientation.lock && screen.orientation.lock(o); if(p && p.catch) p.catch(()=>{}); }catch(e){} };
  const sync = () => { if(btn) btn.textContent = (document.fullscreenElement || document.webkitFullscreenElement || fake) ? "✕" : "⛶"; };
  const fitFake = () => { if(!fake) return;
    const vw = window.innerWidth, vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    const s = wrap.style;
    s.position="fixed"; s.zIndex="9998"; s.margin="0";
    if(vh > vw){ s.left="50%"; s.top="50%"; s.right="auto"; s.bottom="auto";
      s.width=vh+"px"; s.height=vw+"px";
      s.transform="translate(-50%,-50%) rotate(90deg)"; }
    else { s.left="0"; s.top="0"; s.right="auto"; s.bottom="auto";
      s.width=vw+"px"; s.height=vh+"px"; s.transform=""; }
  };
  const setFake = on => { fake=on;
    if(on){ saved = wrap.getAttribute("style") || ""; fitFake();
      addEventListener("resize", fitFake); addEventListener("orientationchange", fitFake);
      if(window.visualViewport) visualViewport.addEventListener("resize", fitFake); }
    else { removeEventListener("resize", fitFake); removeEventListener("orientationchange", fitFake);
      if(window.visualViewport) visualViewport.removeEventListener("resize", fitFake);
      if(saved != null) wrap.setAttribute("style", saved); saved=null; }
    sync(); };
  const toggle = () => { const now=Date.now(); if(now-last<600) return; last=now;
    if(btn) btn.blur();
    if(fake){ setFake(false); return; }
    if(document.fullscreenElement || document.webkitFullscreenElement){
      lock("any");
      (document.exitFullscreen || document.webkitExitFullscreen || (()=>{})).call(document); return; }
    const canLock = !!(screen.orientation && screen.orientation.lock);
    const req = wrap.requestFullscreen || wrap.webkitRequestFullscreen;
    if(req && canLock){ let pr; try{ pr = req.call(wrap); }catch(e){ pr=null; }
      if(pr && pr.then){ pr.then(()=>lock("landscape")).catch(()=>setFake(true)); return; }
      lock("landscape");
      setTimeout(()=>{ if(!(document.fullscreenElement||document.webkitFullscreenElement)) setFake(true); },350);
      return; }
    setFake(true); };
  if(btn){ btn.addEventListener("pointerup", e=>{ e.preventDefault(); e.stopPropagation(); toggle(); });
           btn.addEventListener("click", e=>{ e.preventDefault(); toggle(); }); }
  const onFs = () => { if(!(document.fullscreenElement||document.webkitFullscreenElement)) lock("any"); sync(); };
  document.addEventListener("fullscreenchange", onFs);
  document.addEventListener("webkitfullscreenchange", onFs);
  return { toggle, stop(){ document.removeEventListener("fullscreenchange", onFs);
    document.removeEventListener("webkitfullscreenchange", onFs);
    if(fake) setFake(false);
    if(document.fullscreenElement===wrap || document.webkitFullscreenElement===wrap){ lock("any");
      (document.exitFullscreen || document.webkitExitFullscreen || (()=>{})).call(document); } } };
};
})();
