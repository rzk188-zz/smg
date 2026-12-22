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

// 全螢幕按鈕只給安卓/桌機（2026-12-22 使用者定案）：iOS 不做假橫向旋轉、
// 按鈕直接隱藏，玩家自己把手機轉橫向（鍵盤自然跟著橫向）。
// 安卓/桌機：真全螢幕＋lock landscape，退出還原 lock any；失敗不做假橫向。
window.__meowIsIOS = /iP(hone|ad|od)/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
// 電腦版橫向遊戲自動全螢幕（2026-12-22）：點遊戲卡進遊戲時由 app.js 呼叫，
// 用同一次點擊手勢 requestFullscreen；離開遊戲自動 exit。手機/平板（coarse）完全不動、無按鈕自己轉。
// 使用者自己按 Esc 退出後不立刻重進（不跟使用者搶），但下一次點遊戲畫面就用那次點擊手勢再進全螢幕；
// 進遊戲當下沒手勢被瀏覽器擋下（直接貼網址/重新整理）也一樣，點畫面就進。
(function(){
  const LAND = new Set(["store","littlecity","loststorm","kanpai","stormcast","brushwild","kitchen"]);
  let owned = false, pending = false, curId = null, suppressedId = null;
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
  const isDesktop = () => !window.__meowIsIOS && matchMedia("(pointer:fine) and (hover:hover)").matches;
  const sync = () => { if(document.body) document.body.classList.toggle("deskFsLand", !!(owned && (pending || fsEl())));
    try{ window.dispatchEvent(new Event("resize")); }catch(e){} };
  const exitFs = () => { try{ (document.exitFullscreen || document.webkitExitFullscreen || (()=>{})).call(document); }catch(e){} };
  const exitOwned = () => { if(owned && fsEl() === document.documentElement) exitFs();
    owned = false; pending = false; sync(); };
  const requestFs = id => {
    const req = document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen;
    if(!req) return;
    owned = true; pending = true; sync();
    let pr; try{ pr = req.call(document.documentElement, { navigationUI: "hide" }); }
    catch(e){ try{ pr = req.call(document.documentElement); }catch(e2){ pr = null; } }
    // 被擋（沒手勢/Esc 後冷卻）就重新武裝：下一次點畫面再試，不會用不回去
    const fail = () => { if(curId === id){ owned = false; pending = false; suppressedId = id; sync(); } };
    const ok = () => { pending = false;
      if(curId !== id || !owned){ if(fsEl() === document.documentElement) exitFs(); sync(); return; } // 進去前已離開遊戲：不要留在全螢幕
      suppressedId = null; sync(); };
    if(pr && pr.then) pr.then(ok).catch(fail);
    else setTimeout(() => { if(!fsEl()) fail(); else ok(); }, 350);
  };
  // 點畫面重進：只在 Esc 退出/被擋武裝中才觸發，不擋遊戲自己的點擊
  const tryReenter = () => { if(!suppressedId || suppressedId !== curId || !LAND.has(curId) ||
      pending || fsEl() || !isDesktop()) return;
    suppressedId = null; requestFs(curId); };
  // iframe 遊戲（釣魚/居酒屋/暗黑/筆野/小城市）的點擊不會冒泡到父頁，同源直接掛進 iframe 文件；
  // iframe 重載（load）再掛一次。巢狀跨源 iframe（居酒屋工坊）掛不到，靠下面 blur 備援。
  const hookedDocs = new WeakSet(), hookedFrames = new WeakSet();
  const hookFrame = f => { const attach = () => { try{ const d = f.contentDocument;
        if(!d || hookedDocs.has(d)) return; hookedDocs.add(d);
        d.addEventListener("click", tryReenter, true); }catch(e){} };
    if(!hookedFrames.has(f)){ hookedFrames.add(f); f.addEventListener("load", attach); }
    attach(); };
  const scanFrames = () => { try{ document.querySelectorAll("#view iframe").forEach(hookFrame); }catch(e){} };
  const onFs = () => { if(fsEl() === document.documentElement){ pending = false; sync(); return; }
    if(owned && !pending){ suppressedId = curId; owned = false; scanFrames(); } // Esc 手動退出：武裝點畫面重進
    sync(); };
  document.addEventListener("fullscreenchange", onFs);
  document.addEventListener("webkitfullscreenchange", onFs);
  document.addEventListener("click", e => { if(!suppressedId) return;
    const t = e.target;
    if(!t || !t.closest || !t.closest("#view") || t.closest("#bBack")) return; // 回小窩/導覽列/聊天鈕不觸發
    tryReenter(); }, true);
  window.addEventListener("blur", () => { // 點進巢狀跨源 iframe：父頁收不到 click，焦點進 iframe 時試一次（失敗會重新武裝）
    if(suppressedId && document.activeElement && document.activeElement.tagName === "IFRAME") tryReenter(); });
  window.__meowDeskFs = {
    games: [...LAND],
    enter(id){
      if(!LAND.has(id)){ this.leave(); return; }
      if(curId !== id) suppressedId = null;
      curId = id;
      if(!isDesktop() || suppressedId === id) return;
      if(fsEl()){ if(fsEl() === document.documentElement){ owned = true; sync(); } return; }
      scanFrames();
      requestFs(id);
    },
    leave(){ curId = null; suppressedId = null; exitOwned(); },
    state(){ return { owned, pending, curId, suppressedId, desktop: isDesktop(), fullscreen: !!fsEl() }; }
  };
})();
window.__meowFsLand = function(wrap, btn){
  if(true){ if(btn) btn.remove(); // 全螢幕按鈕全部移除（2026-12-22），手機自己轉橫向；電腦改進遊戲自動全螢幕（上）
    return { toggle(){}, stop(){} }; }
  let last = 0;
  const lock = o => { try{ const p = screen.orientation && screen.orientation.lock && screen.orientation.lock(o); if(p && p.catch) p.catch(()=>{}); }catch(e){} };
  const sync = () => { if(btn) btn.textContent = (document.fullscreenElement || document.webkitFullscreenElement) ? "✕" : "⛶"; };
  const toggle = () => { const now = Date.now(); if(now - last < 600) return; last = now;
    if(btn) btn.blur();
    if(document.fullscreenElement || document.webkitFullscreenElement){
      lock("any");
      (document.exitFullscreen || document.webkitExitFullscreen || (()=>{})).call(document); return; }
    const req = wrap.requestFullscreen || wrap.webkitRequestFullscreen;
    if(!req) return;
    let pr; try{ pr = req.call(wrap); }catch(e){ pr = null; }
    if(pr && pr.then) pr.then(()=>lock("landscape")).catch(()=>{});
    else lock("landscape"); };
  if(btn){ btn.addEventListener("pointerup", e=>{ e.preventDefault(); e.stopPropagation(); toggle(); });
           btn.addEventListener("click", e=>{ e.preventDefault(); toggle(); }); }
  const onFs = () => { if(!(document.fullscreenElement || document.webkitFullscreenElement)) lock("any"); sync(); };
  document.addEventListener("fullscreenchange", onFs);
  document.addEventListener("webkitfullscreenchange", onFs);
  return { toggle, stop(){ document.removeEventListener("fullscreenchange", onFs);
    document.removeEventListener("webkitfullscreenchange", onFs);
    if(document.fullscreenElement === wrap || document.webkitFullscreenElement === wrap){ lock("any");
      (document.exitFullscreen || document.webkitExitFullscreen || (()=>{})).call(document); } } };
};
})();
