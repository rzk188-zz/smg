// 遊戲：Stormcast 風暴釣手（官方站 stormcastgame.com；原始碼不複製進本倉庫，
// 直接嵌入官方站遊玩，保留原名與 credit，公開前需先取得作者授權）
// 未公開：密碼鎖沿用未公開遊戲同一組（只存雜湊、每次輸入不記住），公告未發。
// 存檔／多人都在官方那邊，貓窩不碰資料、不加貓幣。
(function(){
"use strict";
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06";
const OFFICIAL = "https://stormcastgame.com/";
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <circle cx="48" cy="14" r="6" fill="#ffd166"/>
  <path d="M8 44h40l-6 10H16z" fill="#8a5a3b"/>
  <path d="M28 44V16l16 20H28" fill="#fff4e0" stroke="#5b8db8" stroke-width="2"/>
  <path d="M28 44V22L16 38h12" fill="#cfe8f7" stroke="#5b8db8" stroke-width="2"/>
  <path d="M4 58c5-4 10-4 15 0s10 4 15 0 10-4 15 0 8 3 11 1" fill="none" stroke="#3d8bc2" stroke-width="3" stroke-linecap="round"/></svg>`;

App.registerGame({
  id: "stormcast", added: "2026-12-21", solo: true,
  name: "Stormcast 風暴釣手",
  desc: "開船出海釣魚，賣魚升級！",
  icon: ICON,
  mount(el, ctx){
    document.body.classList.add("elOn");
    el.innerHTML = `<div class="box skLobby">
      <div style="text-align:center;font-size:44px">⛵</div>
      <h2 style="text-align:center;margin:4px 0">Stormcast 風暴釣手</h2>
      <p style="text-align:center">這個遊戲還在準備中，輸入密碼才能進去查看</p>
      <p class="muted" style="text-align:center">開船出海、手釣賣魚<br>升級船隻，跟其他玩家一起釣</p>
      <input id="scPw" type="password" placeholder="輸入密碼" autocomplete="off"
        style="width:100%;padding:12px;border-radius:12px;border:1px solid #ccc;font-size:16px;box-sizing:border-box">
      <div id="scPwErr" style="color:#d33;min-height:20px;text-align:center"></div>
      <button class="btn" id="scGo" style="width:100%">出海釣魚</button>
      <p class="muted" style="text-align:center;font-size:12px">官方網站：stormcastgame.com<br>
      <a href="${OFFICIAL}" target="_blank" rel="noopener">官方網站</a></p>
    </div>`;
    const go = async () => {
      if(await sha256(el.querySelector("#scPw").value) === LOCK_HASH) this._start(el, ctx);
      else { el.querySelector("#scPwErr").textContent = "密碼不對喔"; el.querySelector("#scPw").value = ""; }
    };
    el.querySelector("#scGo").addEventListener("click", go);
    el.querySelector("#scPw").addEventListener("keydown", e => { if(e.key === "Enter") go(); });
  },
  _start(el, ctx){
    el.innerHTML = `<div id="scWrap" style="position:relative;width:100%;height:calc(100dvh - 64px);background:#0b2a3f;overflow:hidden">
      <iframe allow="fullscreen" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>
      <button id="scFs" type="button" aria-label="全螢幕" title="全螢幕" style="position:absolute;top:calc(8px + env(safe-area-inset-top));right:calc(8px + env(safe-area-inset-right));z-index:5;width:40px;height:40px;border-radius:10px;border:1px solid #ffffff33;background:#00000066;color:#fff;font-size:20px;line-height:1;cursor:pointer">⛶</button></div>`;
    const wrap = el.querySelector("#scWrap"), frame = el.querySelector("iframe"),
          fsBtn = el.querySelector("#scFs");
    frame.src = OFFICIAL;

    // 全螢幕（照微光溪谷）：右上 ⛶ 點了才進；電腦/安卓真全螢幕，iPhone 假全螢幕蓋滿畫面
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
  unmount(){ document.body.classList.remove("elOn"); if(this._stop) this._stop(); },
});
})();
