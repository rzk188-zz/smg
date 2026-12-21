// 遊戲：喵喵微光溪谷（原作 Glimmerbrook by Xiaoyu Guan，MIT，credit 見 games/glimmerbrook/CREDITS.md）
// 農場生活：種田、畜牧、料理、釣魚、洞窟、四季節慶。長期遊玩。
// 未公開（2026-12-21）：密碼鎖沿用未公開遊戲同一組（只存雜湊、每次輸入不記住），
// 公開時移除密碼大廳即可。公告未發。
// 存檔：遊戲本體存 IndexedDB「glimmerbrook_saves_v1」三槽（同源父頁可讀寫）；
// 父頁把三槽備份到綁定帳號存檔（ctx.accountSave，256KB 上限，超了只留本機），
// 進遊戲前若帳號版較新就還原。單人進度跟帳號走，不共用小窩。
// 貓幣：遊玩每滿 10 分鐘給 2 個，每日上限 20 個（共用錢包）。
(function(){
"use strict";
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06";
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="32" cy="54" rx="27" ry="7" fill="#8fd18b"/>
  <path d="M12 54V36l10-8 10 8v18z" fill="#fff4e0" stroke="#3a2f2a" stroke-width="2"/>
  <path d="M10 38l12-10 12 10" fill="none" stroke="#c65b4e" stroke-width="3" stroke-linecap="round"/>
  <rect x="19" y="44" width="6" height="10" fill="#8a5a3b"/>
  <path d="M38 54c0-8 3-14 8-18M46 36c-4 1-7-1-8-5 4-1 7 1 8 5zm0 0c4 1 7-1 8-5-4-1-7 1-8 5z" stroke="#3f9e63" stroke-width="2.5" fill="#7cc7a5" stroke-linecap="round"/>
  <path d="M36 54h20M38 49h16" stroke="#b07a45" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="52" cy="13" r="6" fill="#ffd166"/></svg>`;

const DB = "glimmerbrook_saves_v1", STORE = "slots";
const idb = () => new Promise((res, rej) => {
  const rq = indexedDB.open(DB, 1);
  rq.onupgradeneeded = () => { if(!rq.result.objectStoreNames.contains(STORE)) rq.result.createObjectStore(STORE, { keyPath: "slotId" }); };
  rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error);
});
const readSlots = async () => {
  const db = await idb();
  return new Promise((res, rej) => {
    const rq = db.transaction(STORE, "readonly").objectStore(STORE).getAll();
    rq.onsuccess = () => res(rq.result || []); rq.onerror = () => rej(rq.error);
  });
};
const writeSlots = async records => {
  const db = await idb();
  return new Promise((res, rej) => {
    const tx = db.transaction(STORE, "readwrite"), st = tx.objectStore(STORE);
    for(const r of records) st.put(r);
    tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error);
  });
};
const newestAt = records => Math.max(0, ...records.map(r => (r && (r.writtenAt || (r.meta && (r.meta.writtenAt || Date.parse(r.meta.savedAtIso))) || 0)) || 0));

App.registerGame({
  id: "glimmerbrook", added: "2026-12-21", solo: true,
  name: "喵喵微光溪谷",
  desc: "種田畜牧料理釣魚，慢慢過農場生活！",
  icon: ICON,
  mount(el, ctx){
    document.body.classList.add("elOn");
    el.innerHTML = `<div class="box skLobby">
      <div style="text-align:center;font-size:44px">🌱</div>
      <h2 style="text-align:center;margin:4px 0">喵喵微光溪谷</h2>
      <p style="text-align:center">這個遊戲還在準備中，輸入密碼才能進去查看</p>
      <p class="muted" style="text-align:center">種田畜牧料理釣魚<br>慢慢過農場生活，手機觸控可玩</p>
      <input id="gbPw" type="password" placeholder="輸入密碼" autocomplete="off"
        style="width:100%;padding:12px;border-radius:12px;border:1px solid #ccc;font-size:16px;box-sizing:border-box">
      <div id="gbPwErr" style="color:#d33;min-height:20px;text-align:center"></div>
      <button class="btn" id="gbGo" style="width:100%">進入微光溪谷</button>
      <p class="muted" style="text-align:center;font-size:12px">Glimmerbrook（MIT），credit 見遊戲內說明</p>
    </div>`;
    const go = async () => {
      if(await sha256(el.querySelector("#gbPw").value) === LOCK_HASH) this._start(el, ctx);
      else { el.querySelector("#gbPwErr").textContent = "密碼不對喔"; el.querySelector("#gbPw").value = ""; }
    };
    el.querySelector("#gbGo").addEventListener("click", go);
    el.querySelector("#gbPw").addEventListener("keydown", e => { if(e.key === "Enter") go(); });
  },
  _start(el, ctx){
    let alive = true, lastBackupHash = "", backing = false;
    el.innerHTML = `<div id="gbWrap" style="position:relative;width:100%;height:calc(100dvh - 64px);background:#2c243b;overflow:hidden">
      <div id="gbSync" style="position:absolute;inset:0;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;color:#f2e8d5;font-size:15px">
        <div style="font-size:34px">🌱</div><div>載入微光溪谷中…</div></div>
      <iframe allow="fullscreen" style="position:absolute;inset:0;width:100%;height:100%;border:0;display:none"></iframe>
      <button id="gbFs" type="button" aria-label="全螢幕" title="全螢幕" style="position:absolute;top:calc(8px + env(safe-area-inset-top));right:calc(8px + env(safe-area-inset-right));z-index:5;width:40px;height:40px;border-radius:10px;border:1px solid #ffffff33;background:#00000066;color:#fff;font-size:20px;line-height:1;cursor:pointer">⛶</button></div>`;
    const wrap = el.querySelector("#gbWrap"), frame = el.querySelector("iframe"),
          syncBox = el.querySelector("#gbSync"), fsBtn = el.querySelector("#gbFs");

    // 全螢幕（照小城市）：右上 ⛶ 點了才進；電腦/安卓真全螢幕，iPhone 假全螢幕蓋滿畫面
    let fakeFs = false, fsLast = 0;
    const syncFsBtn = () => { fsBtn.textContent =
      (document.fullscreenElement || document.webkitFullscreenElement || fakeFs) ? "✕" : "⛶"; };
    const setFakeFs = on => { fakeFs = on;
      wrap.style.position = on ? "fixed" : "relative";
      wrap.style.inset = on ? "0" : "";
      wrap.style.height = on ? "100dvh" : "calc(100dvh - 64px)";
      wrap.style.width = "100%"; wrap.style.zIndex = on ? "9998" : "";
      setTimeout(() => { try{ frame.contentWindow.dispatchEvent(new Event("resize")); }catch(e){} }, 60);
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

    // 存檔備份到綁定帳號（有變更才寫；超 256KB 上限就只留本機，不擋玩）
    const backup = async () => {
      if(backing || !ctx.accountSave) return;
      backing = true;
      try{
        const records = await readSlots();
        if(!records.length) return;
        const state = { records, at: newestAt(records) };
        const json = JSON.stringify(state);
        if(json.length > 240000){ if(lastBackupHash !== "big"){ lastBackupHash = "big";
          ctx.toast("微光溪谷存檔比較大，先存在這支裝置，沒備份到帳號", 4200); } return; }
        let h = 0; for(let i = 0; i < json.length; i++) h = ((h << 5) - h + json.charCodeAt(i)) | 0;
        const hash = json.length + "-" + h;
        if(hash === lastBackupHash) return;
        if(await ctx.accountSave("glimmerbrook", state)) lastBackupHash = hash;
      }catch(e){} finally{ backing = false; }
    };

    // 進遊戲前：帳號版比本機新就還原（換裝置接著玩）
    (async () => {
      try{
        if(ctx.accountLoad){
          const remote = await Promise.race([ctx.accountLoad("glimmerbrook"),
            new Promise(res => setTimeout(() => res(null), 8000))]);
          if(remote && Array.isArray(remote.records) && remote.records.length){
            const local = await readSlots().catch(() => []);
            if(newestAt(remote.records) > newestAt(local)){
              await writeSlots(remote.records);
              ctx.toast("已從帳號還原微光溪谷存檔 🌱", 3600);
            }
          }
        }
      }catch(e){}
      if(!alive) return;
      syncBox.style.display = "none"; frame.style.display = "block";
      frame.src = "games/glimmerbrook/index.html";
      backup();
    })();

    // 遊玩中每 30 秒檢查存檔變更備份；離開/切背景再備份一次
    const poll = setInterval(() => { if(alive && document.visibilityState === "visible") backup(); }, 30000);
    const onHide = () => { if(document.visibilityState === "hidden") backup(); };
    document.addEventListener("visibilitychange", onHide);

    // 貓幣：每滿 10 分鐘給 2 個，每日上限 20（本機記帳，跨日歸零）
    const coinKey = "gb-coins-" + ((ctx.me && ctx.me.uid) || "solo");
    let playedSec = 0;
    try{ const c = JSON.parse(localStorage.getItem(coinKey) || "null");
      if(c && c.day === new Date().toDateString()) playedSec = c.sec || 0; }catch(e){}
    const coinTimer = setInterval(async () => {
      if(!alive || document.visibilityState !== "visible") return;
      playedSec += 30;
      const day = new Date().toDateString();
      let given = 0;
      try{ const c = JSON.parse(localStorage.getItem(coinKey) || "null");
        if(c && c.day === day) given = c.given || 0; }catch(e){}
      const due = Math.min(20, Math.floor(playedSec / 600) * 2);
      if(due > given && window.MiniKit){
        try{ await MiniKit.giveCoins(ctx, due - given, "glimmerbrook");
          ctx.toast(`微光溪谷遊玩獎勵 +${due - given} 貓幣 🪙`, 3200); given = due; }catch(e){}
      }
      try{ localStorage.setItem(coinKey, JSON.stringify({ day, sec: playedSec, given })); }catch(e){}
    }, 30000);

    this._stop = () => {
      alive = false; clearInterval(poll); clearInterval(coinTimer);
      document.removeEventListener("fullscreenchange", syncFsBtn);
      document.removeEventListener("webkitfullscreenchange", syncFsBtn);
      document.removeEventListener("visibilitychange", onHide);
      if(fakeFs) setFakeFs(false);
      if(document.fullscreenElement === wrap || document.webkitFullscreenElement === wrap)
        (document.exitFullscreen || document.webkitExitFullscreen || (()=>{})).call(document);
      backup();
    };
  },
  unmount(){ document.body.classList.remove("elOn"); if(this._stop) this._stop(); },
});
})();
