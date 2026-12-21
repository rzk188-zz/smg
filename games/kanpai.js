// 遊戲：乾杯！居酒屋（原作 harrychu0201-web，作者 2026-12-21 同意私人使用，
// 公開前需再告知作者；credit 見 games/kanpai/CREDITS.md）
// 未公開：密碼鎖沿用未公開遊戲同一組（只存雜湊、每次輸入不記住），公告未發。
// 正式搬入：本體在 games/kanpai/，公告／支持／聊天室已移除，停用官方 Firebase，
// 存檔存貓窩 Supabase 綁定帳號（ctx.accountSave("kanpai")，跟信箱／Google 綁定帳號走、刪小窩保留），
// 圖片音樂仍由官方站載入。不加貓幣。好友／說明／分享／隱私權已移除，語言只留繁體中文。
(function(){
"use strict";
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06";
const OFFICIAL = "https://harrychu0201-web.github.io/kanpai-izakaya/";
const LOCAL = "games/kanpai/index.html";
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <rect x="6" y="46" width="52" height="6" rx="2" fill="#8a5a3b"/>
  <path d="M14 46V30h36v16" fill="none" stroke="#5b3a29" stroke-width="3"/>
  <path d="M10 30l22-12 22 12z" fill="#c65b4e"/>
  <ellipse cx="32" cy="38" rx="7" ry="9" fill="#ffd166" stroke="#b07a45" stroke-width="2"/>
  <path d="M32 29v-4M28 34h8M28 42h8" stroke="#b07a45" stroke-width="1.6" stroke-linecap="round"/></svg>`;

App.registerGame({
  id: "kanpai", added: "2026-12-21", solo: true,
  name: "乾杯！居酒屋",
  desc: "烤串炸物送啤酒，經營巷子小店！",
  icon: ICON,
  mount(el, ctx){
    document.body.classList.add("elOn");
    el.innerHTML = `<div class="box skLobby">
      <div style="text-align:center;font-size:44px">🏮</div>
      <h2 style="text-align:center;margin:4px 0">乾杯！居酒屋</h2>
      <p style="text-align:center">這個遊戲還在準備中，輸入密碼才能進去查看</p>
      <p class="muted" style="text-align:center">烤串炸物送啤酒<br>認識 13 位常客，把小店經營成老字號</p>
      <input id="kpPw" type="password" placeholder="輸入密碼" autocomplete="off"
        style="width:100%;padding:12px;border-radius:12px;border:1px solid #ccc;font-size:16px;box-sizing:border-box">
      <div id="kpPwErr" style="color:#d33;min-height:20px;text-align:center"></div>
      <button class="btn" id="kpGo" style="width:100%">進入居酒屋</button>
      <p class="muted" style="text-align:center;font-size:12px">原作：harrychu0201-web<br>
      <a href="${OFFICIAL}" target="_blank" rel="noopener">官方網站</a></p>
    </div>`;
    const go = async () => {
      if(await sha256(el.querySelector("#kpPw").value) === LOCK_HASH) this._start(el, ctx);
      else { el.querySelector("#kpPwErr").textContent = "密碼不對喔"; el.querySelector("#kpPw").value = ""; }
    };
    el.querySelector("#kpGo").addEventListener("click", go);
    el.querySelector("#kpPw").addEventListener("keydown", e => { if(e.key === "Enter") go(); });
  },
  async _start(el, ctx){
    el.innerHTML = `<div id="kpWrap" style="position:relative;width:100%;height:calc(100dvh - 64px);background:#24140c;overflow:hidden">
      <iframe allow="fullscreen; microphone" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>
      <button id="kpFs" type="button" aria-label="全螢幕" title="全螢幕" style="position:absolute;top:calc(8px + env(safe-area-inset-top));right:calc(8px + env(safe-area-inset-right));z-index:5;width:40px;height:40px;border-radius:10px;border:1px solid #ffffff33;background:#00000066;color:#fff;font-size:20px;line-height:1;cursor:pointer">⛶</button></div>`;
    const wrap = el.querySelector("#kpWrap"), frame = el.querySelector("iframe"),
          fsBtn = el.querySelector("#kpFs");
    // 存檔橋：進遊戲前把帳號存檔寫回 localStorage（同源），遊戲照原本方式讀；
    // 之後每 5 秒把 izakaya-* 存檔收回來存貓窩帳號，離開時再存一次。
    // 只存進度相關鍵到綁定帳號（信箱／Google）：聊天、公告、美術／排版快取不進帳號存檔，
    // 避免超過帳號存檔 256KB 上限整份存不進去；語言不存，永遠繁體中文。
    const SKIP = /-(test|lang|chat|chatcache|chat-seen|chatroom2|notice|notice-seen|notice-del|notice-draft|fb|fbq|fb-drafts|art|artdraft|txov|lyov|lyed|lyed-on|pview|iabox|iostip|how-open|emo-rc|nrc)$/;
    const collect = () => { const ls = {};
      try{ for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i);
        if(k && k.indexOf("izakaya-") === 0 && !SKIP.test(k)) ls[k] = localStorage.getItem(k); } }catch(e){}
      ls["izakaya-lang"] = "zh-Hant";
      // 保險：整份太大時先丟非核心鍵，核心進度（cook/rec）永遠保留
      let size = JSON.stringify(ls).length;
      if(size > 240000){ const core = ["izakaya-cook-v1","izakaya-rec-v1","izakaya-lang"];
        for(const k of Object.keys(ls).sort((a,b)=>(ls[b]||"").length-(ls[a]||"").length)){
          if(size <= 240000) break; if(core.includes(k)) continue;
          size -= (ls[k]||"").length + k.length + 8; delete ls[k]; } }
      return ls; };
    let lastHash = "";
    const pushSave = () => { if(!ctx.accountSave) return;
      const ls = collect(); if(!Object.keys(ls).length) return;
      const h = JSON.stringify(ls); if(h === lastHash) return; lastHash = h;
      const at = Date.now();
      try{ localStorage.setItem("mw_kanpai_at", String(at)); }catch(e){}
      ctx.accountSave("kanpai", { at, ls }).catch(() => {}); };
    try{
      const remote = ctx.accountLoad ? await Promise.race([ctx.accountLoad("kanpai"),
        new Promise(r => setTimeout(() => r(null), 4000))]) : null;
      const localAt = +(localStorage.getItem("mw_kanpai_at") || 0);
      if(remote && remote.ls && ((remote.at || 0) >= localAt || !localStorage.getItem("izakaya-cook-v1"))){
        for(const k of Object.keys(remote.ls)) try{ localStorage.setItem(k, remote.ls[k]); }catch(e){}
        try{ localStorage.setItem("izakaya-lang", "zh-Hant"); }catch(e){}
        try{ localStorage.setItem("mw_kanpai_at", String(remote.at || Date.now())); }catch(e){}
        lastHash = JSON.stringify(collect());
      }
    }catch(e){}
    frame.src = LOCAL;
    const saveTimer = setInterval(pushSave, 5000);
    this._saveStop = () => { clearInterval(saveTimer); pushSave();
      if(ctx.accountFlush) ctx.accountFlush("kanpai").catch(() => {}); };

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
  unmount(){ document.body.classList.remove("elOn"); if(this._saveStop) this._saveStop(); if(this._stop) this._stop(); },
});
})();
