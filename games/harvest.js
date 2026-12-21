// 遊戲：哈尼斯谷（原作 Harness Hollow by KrasimirKralev，MIT，保留 LICENSE 與 credit 見 games/harvest/CREDITS.md）
// 未公開：密碼鎖沿用未公開遊戲同一組（只存雜湊、每次輸入不記住），公告未發。
// 搬入方式：權威伺服器邏輯在本機瀏覽器跑（games/harvest/boot.js）；先進來的人當 host，
// 後進來的人經 Supabase Realtime 廣播把訊息轉給 host（真雙人同農場）；農場存檔分塊存小窩共用，
// 雙人共用同一座農場。素材由 jsDelivr 載原作倉庫 pin 版。不加貓幣。Harvey 助手已停用。
(function(){
"use strict";
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06";
const LOCAL = "games/harvest/public/index.html";
const MANIFEST = "hvshared";
const CHUNK = 15000, MAX_CHUNKS = 24;        // cas_state 每筆上限 20KB
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
const hashOf = s => { let h1 = 5381, h2 = 52711;
  for(let i = 0; i < s.length; i++){ const c = s.charCodeAt(i);
    h1 = ((h1 << 5) + h1 + c) | 0; h2 = ((h2 << 5) + h2 + c * 7) | 0; }
  return (h1 >>> 0).toString(36) + "-" + (h2 >>> 0).toString(36) + "-" + s.length; };
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <circle cx="50" cy="14" r="7" fill="#ffd166"/>
  <path d="M6 52c8-6 16-6 26 0s18 6 26 0v6H6z" fill="#7ec850"/>
  <path d="M14 44V30h22v14" fill="#fff4e0" stroke="#8a5a3b" stroke-width="2.5"/>
  <path d="M10 30l15-11 15 11z" fill="#c65b4e"/>
  <rect x="22" y="35" width="7" height="9" fill="#8a5a3b"/>
  <path d="M44 52V36m0 6c-5 0-8-3-8-8 5 0 8 3 8 8zm0-2c5 0 8-3 8-8-5 0-8 3-8 8z" stroke="#4e9a3d" stroke-width="2.5" fill="#a8e063"/></svg>`;

App.registerGame({
  id: "harvest", added: "2026-12-21",
  name: "哈尼斯谷",
  desc: "雙人合作 3D 農場，一起種田養動物！",
  icon: ICON,
  mount(el, ctx){
    document.body.classList.add("elOn");
    el.innerHTML = `<div class="box skLobby">
      <div style="text-align:center;font-size:44px">🌻</div>
      <h2 style="text-align:center;margin:4px 0">哈尼斯谷</h2>
      <input id="hvPw" type="password" placeholder="輸入密碼" autocomplete="off"
        style="width:100%;padding:12px;border-radius:12px;border:1px solid #ccc;font-size:16px;box-sizing:border-box">
      <div id="hvPwErr" style="color:#d33;min-height:20px;text-align:center"></div>
      <button class="btn" id="hvGo" style="width:100%">進入農場</button>
    </div>`;
    const go = async () => {
      if(await sha256(el.querySelector("#hvPw").value) === LOCK_HASH) this._start(el, ctx);
      else { el.querySelector("#hvPwErr").textContent = "密碼不對喔"; el.querySelector("#hvPw").value = ""; }
    };
    el.querySelector("#hvGo").addEventListener("click", go);
    el.querySelector("#hvPw").addEventListener("keydown", e => { if(e.key === "Enter") go(); });
  },
  async _start(el, ctx){
    el.innerHTML = `<div id="hvWrap" style="position:relative;width:100%;height:calc(100dvh - 64px);background:#79b5d9;overflow:hidden">
      <div id="hvWait" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-size:18px">農場醒來中…</div>
      <iframe allow="fullscreen" style="position:absolute;inset:0;width:100%;height:100%;border:0;display:none"></iframe>
      <button id="hvFs" type="button" aria-label="全螢幕" title="全螢幕" style="position:absolute;top:calc(8px + env(safe-area-inset-top));right:calc(8px + env(safe-area-inset-right));z-index:5;width:40px;height:40px;border-radius:10px;border:1px solid #ffffff33;background:#00000066;color:#fff;font-size:20px;line-height:1;cursor:pointer">⛶</button></div>`;
    const wrap = el.querySelector("#hvWrap"), frame = el.querySelector("iframe"),
          fsBtn = el.querySelector("#hvFs"), wait = el.querySelector("#hvWait");
    const sid = "hv" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    const meUid = (ctx.me && ctx.me.uid) || "";
    let mode = null;            // 'host' | 'guest'（協商後決定）
    let hostSid = null;
    let alive = true;
    const seen = new Map();
    let seq = 0;
    const sendBc = p => { try {
      const o = Object.assign({ g: "harvest", from: meUid, sid, seq: ++seq }, p);
      const B = ctx.backend;
      if(B && B.bcast) B.bcast(o); else ctx.broadcast(o);
    } catch(e){} };
    const toFrame = (type, extra) => { try {
      frame.contentWindow.postMessage(Object.assign({ type }, extra || {}), location.origin); } catch(e){} };

    // ---- 共用存檔（分塊，照小城市模式）：host 負責寫，進場先讀
    let baseHash = null, uploading = false, pendingSnap = null;
    const slot = (meUid || sid).replace(/[^a-zA-Z0-9]/g, "").slice(-8) || "me";
    const fetchShared = async () => {
      const r = await ctx.getState(MANIFEST);
      const m = r && r.state;
      if(!m || !m.hash || !m.slot || !m.chunks) return null;
      let code = "";
      for(let i = 0; i < m.chunks; i++){
        const cr = await ctx.getState("hvshared" + m.slot + "_" + i);
        const d = cr && cr.state && cr.state.d;
        if(typeof d !== "string") return null;
        code += d;
      }
      if(code.length !== m.len || hashOf(code) !== m.hash) return null;
      return { manifest: m, code };
    };
    const upload = async (code) => {
      if(uploading){ pendingSnap = code; return; }
      const hash = hashOf(code);
      if(hash === baseHash) return;
      const chunks = Math.ceil(code.length / CHUNK);
      if(chunks > MAX_CHUNKS) return;   // 太大先只存本機
      uploading = true;
      try{
        for(let i = 0; i < chunks; i++){
          const ok = await ctx.update("hvshared" + slot + "_" + i,
            () => ({ d: code.slice(i * CHUNK, (i + 1) * CHUNK) }));
          if(!ok) throw new Error("chunk");
        }
        let blocked = false;
        const ok = await ctx.update(MANIFEST, cur => {
          if(cur && cur.hash && cur.hash !== baseHash && cur.by !== meUid){ blocked = true; return undefined; }
          return { v: 1, slot, chunks, len: code.length, hash, at: Date.now(), by: meUid };
        });
        if(!blocked && ok) baseHash = hash;
      }catch(e){}
      uploading = false;
      if(pendingSnap && alive){ const c = pendingSnap; pendingSnap = null; upload(c); }
    };

    // ---- 廣播收訊：host 協商 + guest/host 訊息轉送
    let hostReply = null;
    const recv = p => {
      if(!alive || !p || p.g !== "harvest" || p.sid === sid) return;
      if(p.seq != null){ const key = p.sid + ":" + p.seq;
        if(seen.has(key)) return; seen.set(key, Date.now());
        if(seen.size > 4000){ const cut = Date.now() - 30000;
          for(const [k, t] of seen) if(t < cut) seen.delete(k); } }
      if(p.k === "who"){ if(mode === "host") sendBc({ k: "host", to: p.sid }); return; }
      if(p.k === "host"){ if(!mode && p.to === sid) hostReply = p.sid; return; }
      if(mode === "host"){
        if(p.k === "g-open") toFrame("harvest-remote-open", { sid: p.sid });
        else if(p.k === "g-msg") toFrame("harvest-remote-msg", { sid: p.sid, data: p.data });
        else if(p.k === "g-close" || p.k === "bye") toFrame("harvest-remote-close", { sid: p.sid });
      } else if(mode === "guest" && p.sid === hostSid){
        if(p.k === "h-msg" && p.to === sid) toFrame("harvest-from-host", { data: p.data });
        else if(p.k === "bye"){ toFrame("harvest-host-gone"); ctx.toast("對方離開農場了，離開重進可以接著玩 🌻", 4200); }
      }
    };
    const offBc = ctx.onBroadcast(recv);

    // ---- iframe 訊息
    const onMsg = e => {
      if(e.origin !== location.origin || !e.data) return;
      const d = e.data;
      if(d.type === "harvest-save" && mode === "host" && d.snap) upload(JSON.stringify(d.snap));
      else if(d.type === "harvest-to-guest") sendBc({ k: "h-msg", to: d.sid, data: d.data });
      else if(d.type === "harvest-guest-open") sendBc({ k: "g-open" });
      else if(d.type === "harvest-guest-msg") sendBc({ k: "g-msg", data: d.data });
      else if(d.type === "harvest-guest-close") sendBc({ k: "g-close" });
    };
    addEventListener("message", onMsg);

    // ---- 進場：先讀共用存檔，再問有沒有 host 在線上
    let shared = null;
    try{ shared = await Promise.race([fetchShared(),
      new Promise(r => setTimeout(() => r(null), 8000))]); }catch(e){}
    if(!alive) return;
    if(shared){
      baseHash = shared.manifest.hash;
      try{
        const local = JSON.parse(localStorage.getItem("harvest.snapshot") || "null");
        const remote = JSON.parse(shared.code);
        if(!local || (remote.at || 0) >= (local.at || 0))
          localStorage.setItem("harvest.snapshot", shared.code);
      }catch(e){}
    }
    sendBc({ k: "who" });
    await new Promise(r => setTimeout(r, 1200));
    if(!alive) return;
    if(hostReply){ mode = "guest"; hostSid = hostReply; }
    else mode = "host";
    try{ localStorage.setItem("harvest.mode", mode); }catch(e){}
    wait.style.display = "none"; frame.style.display = "block";
    frame.src = LOCAL;

    this._bridgeStop = () => {
      alive = false;
      if(mode === "host") toFrame("harvest-save-now");
      sendBc({ k: "bye" });
      removeEventListener("message", onMsg); offBc();
    };

    // 全螢幕：右上 ⛶ 點了才進；電腦/安卓真全螢幕，iPhone 假全螢幕蓋滿畫面
    let fakeFs = false, fsLast = 0;
    const syncFsBtn = () => { fsBtn.textContent =
      (document.fullscreenElement || document.webkitFullscreenElement || fakeFs) ? "✕" : "⛶"; };
    const setFakeFs = on => { fakeFs = on;
      wrap.style.position = on ? "fixed" : "relative";
      wrap.style.inset = on ? "0" : "";
      wrap.style.height = on ? "100dvh" : "calc(100dvh - 64px)";
      wrap.style.width = "100%"; wrap.style.zIndex = on ? "9998" : "";
      syncFsBtn(); };
    const toggleFs = () => { const now = Date.now(); if(now - fsLast < 600) return; fsLast = now;
      fsBtn.blur();
      if(fakeFs){ setFakeFs(false); return; }
      if(document.fullscreenElement || document.webkitFullscreenElement){
        (document.exitFullscreen || document.webkitExitFullscreen || (()=>{})).call(document); return; }
      const req = wrap.requestFullscreen || wrap.webkitRequestFullscreen;
      if(req){ let pr; try{ pr = req.call(wrap); }catch(e){ pr = null; }
        if(pr && pr.then){ pr.catch(() => setFakeFs(true)); return; }
        setTimeout(() => { if(!(document.fullscreenElement || document.webkitFullscreenElement)) setFakeFs(true); }, 350);
        return; }
      setFakeFs(true); };
    fsBtn.addEventListener("pointerup", e => { e.preventDefault(); e.stopPropagation(); toggleFs(); });
    fsBtn.addEventListener("click", e => { e.preventDefault(); toggleFs(); });
    document.addEventListener("fullscreenchange", syncFsBtn);
    document.addEventListener("webkitfullscreenchange", syncFsBtn);
    this._stop = () => {
      document.removeEventListener("fullscreenchange", syncFsBtn);
      document.removeEventListener("webkitfullscreenchange", syncFsBtn);
      if(fakeFs) setFakeFs(false);
      if(document.fullscreenElement === wrap || document.webkitFullscreenElement === wrap)
        (document.exitFullscreen || document.webkitExitFullscreen || (()=>{})).call(document);
    };
  },
  unmount(){ document.body.classList.remove("elOn"); if(this._bridgeStop) this._bridgeStop(); if(this._stop) this._stop(); },
});
})();
