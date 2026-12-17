// 遊戲：喵喵暗黑錄（原作 The Lost Storm，MIT，credit 見 games/loststorm/CREDITS.md）
// 3D 等距暗黑風 ARPG：三幕劇情、技能樹、詞綴裝備。繁體中文、手機觸控原作支援。
// 未公開（2026-12-17）：密碼鎖沿用未公開遊戲同一組（只存雜湊、每次輸入不記住），公開時移除密碼大廳即可。
// 程式放小窩 games/loststorm/（主程式分片載入），素材由原作 GitHub 倉庫載入。
(function(){
"use strict";
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06";
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
let kbCleanup = null; // 鍵盤轉發清理（unmount 時移除，避免離開遊戲還攔鍵）
let mpCleanup = null; // 全站同世界橋清理（unmount 時移除監聽並通知對方離開）
let saveCleanup = null; // 雲端存檔同步清理（unmount 時最後上傳一次）
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <rect width="64" height="64" rx="10" fill="#141021"/>
  <path d="M36 6 L18 36 h11 L26 58 L48 26 H36 Z" fill="#ffd166" stroke="#8a5a00" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="14" cy="14" r="2" fill="#cbb8ff"/><circle cx="52" cy="48" r="2" fill="#cbb8ff"/><circle cx="54" cy="12" r="1.6" fill="#fff"/></svg>`;

App.registerGame({
  id: "loststorm", added: "2026-12-17", solo: true,
  name: "喵喵暗黑錄",
  desc: "暗黑風刷寶 ARPG，技能樹＋詞綴裝備！",
  icon: ICON,
  mount(el, ctx){
    document.body.classList.add("elOn"); // 全屏：上方成員列與聊天浮動鈕隱藏
    el.innerHTML = `<div class="box skLobby">
      <div style="text-align:center;font-size:44px">⚔️</div>
      <h2 style="text-align:center;margin:4px 0">喵喵暗黑錄</h2>
      <p style="text-align:center">這個遊戲還在準備中，輸入密碼才能進去查看</p>
      <p class="muted" style="text-align:center">暗黑風刷寶 ARPG・三幕劇情<br>技能樹＋詞綴裝備，手機觸控可玩</p>
      <input id="lsPw" type="password" placeholder="輸入密碼" autocomplete="off"
        style="width:100%;padding:12px;border-radius:12px;border:1px solid #ccc;font-size:16px;box-sizing:border-box">
      <div id="lsPwErr" style="color:#d33;min-height:20px;text-align:center"></div>
      <button class="btn" id="lsGo" style="width:100%">進入暗黑錄</button>
      <p class="muted" style="text-align:center;font-size:12px">The Lost Storm（MIT），credit 見遊戲內說明</p>
    </div>`;
    let pwOk = false, authChecked = false, authRecovery = false, authError = "";
    // 帳號改放大廳（2026-12-17）：密碼後直接進大廳，不再被帳號頁擋住；
    // 未登入先訪客玩（存檔綁小窩），大廳帳號列可註冊/登入（信箱/Google），
    // 已登入顯示帳號＋登出。登入/登出後重跑 go() 重載遊戲，同步該帳號雲端存檔。
    const esc = t => String(t || "").replace(/[&<>"']/g, c =>
      ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
    const GOOGLE_SVG = `<svg width="18" height="18" viewBox="0 0 48 48" style="vertical-align:-3px;margin-right:6px"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.8l-6.5 5C9.5 39.6 16 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 35.2 44 30 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>`;
    const go = async () => {
      const v = pwOk ? "" : el.querySelector("#lsPw").value;
      if(pwOk || await sha256(v) === LOCK_HASH){
        pwOk = true;
        if(!authChecked){ authChecked = true;
          const B0 = ctx.backend;
          if(B0 && B0.lsAuthSession){ const r = await B0.lsAuthSession().catch(() => ({ user: null }));
            authRecovery = !!(r.recovery && r.user);
            if(r.error) authError = "Google 登入沒成功：" + r.error; } }
        if(saveCleanup){ saveCleanup(); saveCleanup = null; }
        if(mpCleanup){ mpCleanup(); mpCleanup = null; }
        if(kbCleanup){ kbCleanup(); kbCleanup = null; }
        try{ ctx.SFX.select(); }catch(e){}
        // 電腦版桌機介面：原作以 pointer:coarse 判觸控，觸控螢幕電腦會被判成手機版
        // （血魔球在左上、技能欄沒按鍵標籤、沒聊天欄）。大螢幕或細指標強制 touch=0
        // 走原作桌機 HUD（底部技能欄 Q/E/R/空白、背包 I 角色 C 技能樹 T 地圖 M、
        // 血球左下魔球右下、聊天欄）＋ desktop 畫質；手機（短邊 ≤500）不帶參數維持觸控版。

        // 雲端存檔：小窩帳號即遊戲帳號（不用另外註冊），存檔綁登入身分。
        // 原作存檔只放本機 localStorage（the-lost-storm.*），換瀏覽器/手機、
        // iOS PWA 與 Safari 儲存空間分開、清快取都會不見。改法：進遊戲前先把
        // 雲端較新的存檔寫回本機再開遊戲；遊玩中每 5 秒檢查本機存檔有變就上傳，
        // 切背景/關閉/離開遊戲再上傳一次。本機存檔保留當備份，雲端沒開
        // （更新 197 還沒跑）就只用本機，不影響遊玩。
        const SAVE_META = "meow-loststorm-save-meta";
        const saveSkip = k => ["the-lost-storm.cloud.v1", "the-lost-storm.retried",
          "the-lost-storm.lobby-resume"].includes(k);
        const collectSave = () => { const o = {};
          try { for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i);
            if(k && !saveSkip(k) && (k.startsWith("the-lost-storm.") || k === "lost-storm.hero-name"))
              o[k] = localStorage.getItem(k); } } catch(e){}
          return o; };
        const hasSave = o => Object.keys(o).some(k =>
          k.includes(".save.v1") || k === "the-lost-storm.characters.v1");
        const saveHash = o => { const t = JSON.stringify(o); let h = 5381;
          for(let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) >>> 0;
          return h + ":" + t.length; };
        const levelOf = o => { try {
            const c = JSON.parse(o["the-lost-storm.characters.v1"] || "null");
            return Math.max(0, ...((c && c.slots) || []).map(x => x.level || 0));
          } catch(e){ return 0; } };
        const readMeta = () => { try { return JSON.parse(localStorage.getItem(SAVE_META) || "null"); }
          catch(e){ return null; } };
        const writeMeta = m => { try { localStorage.setItem(SAVE_META, JSON.stringify(m)); } catch(e){} };
        let saveStatus = "💾 存檔同步中…", saveStatusEl = null;
        const setSaveStatus = t => { saveStatus = t;
          if(saveStatusEl) saveStatusEl.textContent = t; };
        const clock = () => new Date().toTimeString().slice(0, 5);
        let cloudOk = true, lastHash = saveHash(collectSave());
        const uploadSave = async (force) => {
          const keys = collectSave();
          if(!hasSave(keys)) return;
          const h = saveHash(keys);
          if(!force && h === lastHash) return;
          lastHash = h;
          const at = Date.now();
          writeMeta({ at, uid: (ctx.backend && ctx.backend.lsUid) || ctx.me.uid, hash: h }); // 本機備份時間戳
          const B = ctx.backend;
          if(!B || !B.lsSavePut){ setSaveStatus("💾 本機已存 " + clock()); return; }
          try { await B.lsSavePut({ at, keys }); cloudOk = true;
            setSaveStatus("💾 雲端已存 " + clock());
          } catch(e){ cloudOk = false;
            setSaveStatus("💾 本機已存 " + clock() + "（雲端未開啟）"); }
        };
        // 進遊戲前同步：雲端較新就寫回本機，遊戲開起來直接接續
        try {
          const B = ctx.backend;
          const row = B && B.lsSaveGet
            ? await Promise.race([B.lsSaveGet(),
                new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 4000))])
            : null;
          let row2 = row;
          if((!row2 || !row2.data) && B && B.lsSaveGetOld)
            row2 = await B.lsSaveGetOld().catch(() => null); // 舊存檔遷移到信箱帳號
          const localKeys = collectSave(), meta = readMeta();
          if(row2 && row2.data && row2.data.keys && hasSave(row2.data.keys)){ const row = row2;
            const cloudAt = row.data.at || Date.parse(row.updated_at) || 0;
            const myUid = (B && B.lsUid) || ctx.me.uid;
            const localAt = meta && meta.uid === myUid ? meta.at || 0 : 0;
            const cloudNewer = !hasSave(localKeys) || cloudAt > localAt ||
              (!meta && levelOf(row.data.keys) > levelOf(localKeys));
            if(cloudNewer){
              try { for(const k of Object.keys(localKeys)) localStorage.removeItem(k);
                for(const [k, v] of Object.entries(row.data.keys))
                  if(!saveSkip(k)) localStorage.setItem(k, v);
              } catch(e){}
              writeMeta({ at: cloudAt, uid: myUid, hash: saveHash(collectSave()) });
              lastHash = saveHash(collectSave());
              setSaveStatus("💾 已接回雲端存檔"); uploadSave(true);
            } else { setSaveStatus("💾 雲端存檔已同步"); uploadSave(true); }
          } else if(hasSave(localKeys)){ await uploadSave(true); }
          else setSaveStatus("💾 新角色，存檔會自動上雲端");
        } catch(e){ cloudOk = false;
          setSaveStatus(hasSave(collectSave())
            ? "💾 本機存檔（雲端未開啟，跑更新 197 後自動上雲）"
            : "💾 新角色（雲端未開啟，跑更新 197 後自動上雲）"); }
        const desk = matchMedia("(pointer:fine)").matches || Math.min(innerWidth, innerHeight) > 500;
        el.innerHTML = `<div id="lsWrap" style="position:relative;width:100%;height:calc(100dvh - 64px);background:#05070b;overflow:hidden">
          <iframe id="lsFrame" src="games/loststorm/index.html?v=918${desk ? "&touch=0&quality=desktop" : ""}" allow="fullscreen; autoplay" tabindex="0"
            style="position:absolute;inset:0;width:100%;height:100%;border:0;display:block;outline:none"></iframe>
</div>`;
        // 鍵盤失效修復：焦點常留在小窩外層（輸密碼、點導覽列／全螢幕後），iframe 收不到 keydown。
        // 1) iframe 載入與點遊戲區時自動把焦點送進 iframe；2) 焦點在外層時把按鍵轉發進 iframe（打字框除外）。
        const frame = el.querySelector("#lsFrame");
        const focusGame = () => { try{ frame.focus({preventScroll:true}); frame.contentWindow && frame.contentWindow.focus(); }catch(e){} };
        frame.addEventListener("load", () => { focusGame(); setTimeout(focusGame, 300); });
        el.querySelector("#lsWrap").addEventListener("pointerdown", focusGame);
        const fwd = e => {
          if(!frame.isConnected) return;
          const t = e.target;
          if(t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
          if(e.ctrlKey || e.metaKey) return; // 瀏覽器快捷鍵不攔
          const w = frame.contentWindow; if(!w) return;
          const ev = new w.KeyboardEvent(e.type, { key:e.key, code:e.code, keyCode:e.keyCode, which:e.which,
            altKey:e.altKey, shiftKey:e.shiftKey, repeat:e.repeat, bubbles:true, cancelable:true });
          (w.document.body || w.document.documentElement).dispatchEvent(ev);
          if(["Space","Tab","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","F3"].includes(e.code)) e.preventDefault();
        };
        document.addEventListener("keydown", fwd, true);
        document.addEventListener("keyup", fwd, true);
        if(kbCleanup) kbCleanup();
        kbCleanup = () => { document.removeEventListener("keydown", fwd, true); document.removeEventListener("keyup", fwd, true); };
        // 全站同世界：iframe 橋送出本地座標/外觀/技能 fx，經全站頻道 loststorm-world
        // （更新 197）廣播給所有小窩的人，同區域看得到彼此一起打怪（怪物各自模擬）。
        // 資料庫還沒跑更新 197、全站頻道連不上時，自動退回同小窩頻道（雙人同屏照舊）。
        // 兩條頻道可能同時收到同一則，用 seq 去重；名字隨封包帶（跨小窩查不到暱稱）。
        let worldOk = false, seq = 0, acctBar = null;
        const seen = new Map();
        const sendBc = p => { try {
          const o = Object.assign({ from: ctx.me.uid, name: ctx.me.name || "喵友", seq: ++seq }, p);
          const B = ctx.backend;
          if(worldOk && B && B.lsWorldSend) B.lsWorldSend(o);
          else if(B && B.bcast) B.bcast(o);
          else ctx.broadcast(o);
        } catch(e){} };
        let lastLadder = 0, lastLv = -1;
        const ladderUp = (level, hero) => { try {
          if(!level || level < 1) return;
          const now = Date.now();
          if(level === lastLv && now - lastLadder < 300000) return;
          lastLv = level; lastLadder = now;
          const B = ctx.backend;
          if(B && B.lsLadderUp) B.lsLadderUp({ name: (ctx.me.name || "喵友").slice(0, 24),
            hero: hero ? String(hero).slice(0, 32) : null,
            level: Math.min(999, Math.max(1, Math.floor(level))) }).catch(()=>{});
        } catch(e){} };
        const onMsg = e => {
          if(e.source !== frame.contentWindow) return;
          const m = e.data; if(!m || m.ls !== 1) return;
          if(m.k === "screen"){ if(acctBar) acctBar.style.display = m.lobby ? "flex" : "none"; return; }
          if(m.k === "pose"){ ladderUp(m.level, m.hero);
            sendBc({ g:"ls", k:"pose", zone:m.zone, x:m.x, z:m.z, facing:m.facing,
              hero:m.hero, worn:m.worn, app:m.app, level:m.level, act:m.act }); }
          else if(m.k === "fx") sendBc({ g:"ls", k:"fx", fx:m.fx });
          else if(m.k === "ladder"){ // 原作天梯 UI 要資料：回 Supabase 天梯表
            const reply = rows => { try { frame.contentWindow.postMessage(
              { ls:1, k:"ladderRows", id:m.id, rows }, "*"); } catch(e){} };
            const B = ctx.backend;
            if(B && B.lsLadderTop) B.lsLadderTop()
              .then(rows => reply(rows.map(r => ({ name:r.name, hero:r.hero,
                level:r.level, mine:r.user_id === ((B && B.lsUid) || ctx.me.uid) }))))
              .catch(() => reply(null));
            else reply(null);
          }
        };
        addEventListener("message", onMsg);
        const recv = p => {
          if(!p || p.g !== "ls" || p.from === ctx.me.uid) return;
          if(p.seq != null){ const key = p.from + ":" + p.seq;
            if(seen.has(key)) return; seen.set(key, Date.now());
            if(seen.size > 400){ const cut = Date.now() - 30000;
              for(const [k, t] of seen) if(t < cut) seen.delete(k); } }
          try { frame.contentWindow.postMessage(
            Object.assign({ ls:1 }, p, { name: p.name || (ctx.nameOf ? ctx.nameOf(p.from) : "喵友") }), "*"); } catch(e){}
        };
        const offBc = ctx.onBroadcast(recv);
        let offWorld = null;
        try { const B = ctx.backend;
          if(B && B.lsWorldConnect) offWorld = B.lsWorldConnect(recv, ok => {
            const was = worldOk; worldOk = !!ok;
            if(worldOk && !was) sendBc({ g:"ls", k:"hello" }); // 切到全站頻道：請大家重送座標
          });
        } catch(e){}
        frame.addEventListener("load", () => sendBc({ g:"ls", k:"hello" }));
        // 存檔狀態小標籤＋定時/關閉自動上傳（天梯用原作大廳 UI，不自創按鈕）
        const wrap = el.querySelector("#lsWrap");
        saveStatusEl = document.createElement("div");
        saveStatusEl.textContent = saveStatus;
        saveStatusEl.style.cssText = "position:absolute;left:8px;top:8px;z-index:5;padding:3px 10px;" +
          "border-radius:999px;background:rgba(10,8,20,.55);color:#cfc4e8;font-size:11px;pointer-events:none";
        wrap.appendChild(saveStatusEl);
        saveStatusEl.style.top = "46px";
        // 大廳帳號列：只在大廳/標題顯示（iframe 回報 screen），進遊戲自動隱藏
        acctBar = document.createElement("div");
        acctBar.style.cssText = "position:absolute;left:8px;top:8px;z-index:6;display:flex;align-items:center;gap:8px;" +
          "max-width:min(92vw,460px);padding:5px 6px 5px 12px;border-radius:999px;background:rgba(10,8,20,.68);" +
          "border:1px solid rgba(255,255,255,.18);color:#e8e2f5;font-size:12px;backdrop-filter:blur(4px)";
        const acctBtnCss = "border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.12);color:#fff;" +
          "border-radius:999px;padding:4px 12px;font-size:12px;cursor:pointer;white-space:nowrap";
        const renderAcct = () => {
          const B = ctx.backend, em = B && B.lsEmail;
          acctBar.innerHTML = em
            ? `<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">👤 ${esc(em)}</span>` +
              `<button id="lsLogout" style="${acctBtnCss}">登出帳號</button>`
            : `<span style="white-space:nowrap">👤 訪客（存檔綁小窩）</span>` +
              `<button id="lsLoginOpen" style="${acctBtnCss}">註冊／登入</button>`;
          const lo = acctBar.querySelector("#lsLogout");
          if(lo) lo.onclick = async () => {
            if(!confirm("登出暗黑錄帳號？存檔已上雲端，下次登入接回。")) return;
            await uploadSave(true); // 先把目前進度存進這個帳號
            try { await ctx.backend.lsSignOut(); } catch(e){}
            authRecovery = false; go(); // 重載大廳，改訪客（存檔綁小窩）
          };
          const li = acctBar.querySelector("#lsLoginOpen");
          if(li) li.onclick = () => showAuthPanel("in");
        };
        const showAuthPanel = (mode, msg) => {
          const B = ctx.backend;
          let ov = wrap.querySelector("#lsAuthOv");
          if(ov) ov.remove();
          ov = document.createElement("div"); ov.id = "lsAuthOv";
          ov.style.cssText = "position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;" +
            "background:rgba(4,6,10,.72);padding:16px;box-sizing:border-box";
          const inp = "width:100%;padding:12px;border-radius:12px;border:1px solid #4a5578;background:#232a42;" +
            "color:#fff;caret-color:#fff;font-size:16px;box-sizing:border-box;margin-top:8px";
          ov.innerHTML = `<style>
            #lsEm,#lsApw{background:#232a42!important;color:#fff!important;-webkit-text-fill-color:#fff;caret-color:#fff}
            #lsEm::placeholder,#lsApw::placeholder{color:#9aa7c7;opacity:1}
            #lsEm:-webkit-autofill,#lsApw:-webkit-autofill{-webkit-text-fill-color:#fff;caret-color:#fff;
              -webkit-box-shadow:0 0 0 1000px #232a42 inset;box-shadow:0 0 0 1000px #232a42 inset;
              transition:background-color 9999s ease-in-out 0s}
          </style><div style="width:min(92vw,380px);background:#171d30;border:1px solid #39436a;border-radius:18px;padding:20px;color:#e8e2f5;box-sizing:border-box">
            <div style="text-align:center;font-size:36px">⚔️</div>
            <h3 style="text-align:center;margin:4px 0">喵喵暗黑錄帳號</h3>
            <p style="text-align:center;color:#9aa7c7;font-size:13px;margin:4px 0">${mode === "reset" ? "設定新密碼" :
              "用信箱或 Google 註冊，存檔跟天梯綁這個帳號<br>換手機、小窩不見，資料都還在"}</p>
            ${mode === "reset" ? "" : `<input id="lsEm" type="email" placeholder="信箱" autocomplete="email" style="${inp}">`}
            <input id="lsApw" type="password" placeholder="${mode === "reset" ? "新密碼（至少 6 碼）" : "密碼（至少 6 碼）"}" autocomplete="${mode === "up" ? "new-password" : "current-password"}" style="${inp}">
            <div id="lsAErr" style="color:#ff8a8a;min-height:20px;text-align:center;font-size:13px">${esc(msg || "")}</div>
            <button class="btn" id="lsAMain" style="width:100%">${mode === "up" ? "註冊" : mode === "reset" ? "改好密碼" : "登入"}</button>
            ${mode === "reset" ? "" : `<button class="btn sub" id="lsASwitch" style="width:100%;margin-top:8px">${mode === "up" ? "已經有帳號了，登入" : "還沒註冊，建立帳號"}</button>
            <button class="btn sub" id="lsAForgot" style="width:100%;margin-top:8px">忘記密碼</button>
            <button class="btn sub" id="lsAGoogle" style="width:100%;margin-top:8px">${GOOGLE_SVG}用 Google 註冊／登入</button>`}
            <button class="btn sub" id="lsAClose" style="width:100%;margin-top:8px">先訪客玩，關閉</button>
          </div>`;
          wrap.appendChild(ov);
          const err = t => { ov.querySelector("#lsAErr").textContent = t; };
          ov.querySelector("#lsAClose").onclick = () => { ov.remove(); focusGame(); };
          ov.addEventListener("pointerdown", e => { if(e.target === ov){ ov.remove(); focusGame(); } });
          ov.querySelector("#lsAMain").onclick = async () => {
            const pw = ov.querySelector("#lsApw").value;
            if(pw.length < 6){ err("密碼至少 6 碼喔"); return; }
            try {
              if(mode === "reset"){ await B.lsUpdatePassword(pw); authRecovery = false; ov.remove(); renderAcct(); return; }
              const em = ov.querySelector("#lsEm").value.trim();
              if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){ err("信箱格式不對喔"); return; }
              await uploadSave(true); // 訪客進度先存好，登入後自動遷移
              if(mode === "up"){ const r = await B.lsSignUp(em, pw);
                if(!r.session){ showAuthPanel("in"); ov.querySelector("#lsAErr") &&
                  (wrap.querySelector("#lsAErr").textContent = "註冊好了！去信箱點驗證連結，再回來登入 📧"); return; } }
              else await B.lsSignIn(em, pw);
              go(); // 重載大廳，同步這個帳號的雲端存檔
            } catch(e){ const m = String(e.message || e);
              err(/already registered|already exists/i.test(m) ? "這個信箱註冊過了，直接登入吧" :
                /invalid login/i.test(m) ? "信箱或密碼不對，或還沒點驗證信" :
                /rate limit|too many/i.test(m) ? "寄信太頻繁，等一下再試" : "失敗：" + m); }
          };
          const sw = ov.querySelector("#lsASwitch");
          if(sw) sw.onclick = () => showAuthPanel(mode === "up" ? "in" : "up");
          const fg = ov.querySelector("#lsAForgot");
          if(fg) fg.onclick = async () => {
            const em = ov.querySelector("#lsEm").value.trim();
            if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){ err("先填信箱，再按忘記密碼"); return; }
            try { await B.lsResetPassword(em); err("重設信寄出了，去信箱點連結 📧"); }
            catch(e){ err("寄信失敗：" + (e.message || e)); }
          };
          const gg = ov.querySelector("#lsAGoogle");
          if(gg) gg.onclick = async () => {
            try { await uploadSave(true); await B.lsGoogleLogin(); }
            catch(e){ const m = String(e.message || e);
              err(/google_not_enabled/.test(m) ? "Google 登入還沒開啟（負責人設定中），先用信箱或訪客玩喔" : "Google 登入失敗：" + m); }
          };
          const first = ov.querySelector("#lsEm") || ov.querySelector("#lsApw");
          if(first) setTimeout(() => first.focus(), 50);
        };
        renderAcct();
        wrap.appendChild(acctBar);
        if(authRecovery) showAuthPanel("reset");
        else if(authError){ showAuthPanel("in", authError); authError = ""; }
        const saveTimer = setInterval(() => uploadSave(false), 5000);
        const onHide = () => { if(document.visibilityState === "hidden") uploadSave(true); };
        const onPageHide = () => uploadSave(true);
        document.addEventListener("visibilitychange", onHide);
        addEventListener("pagehide", onPageHide);
        if(saveCleanup) saveCleanup();
        saveCleanup = () => { clearInterval(saveTimer);
          document.removeEventListener("visibilitychange", onHide);
          removeEventListener("pagehide", onPageHide);
          uploadSave(true); };
        if(mpCleanup) mpCleanup();
        mpCleanup = () => { removeEventListener("message", onMsg);
          if(offBc) offBc(); sendBc({ g:"ls", k:"bye" });
          if(offWorld) offWorld(); };
      } else {
        el.querySelector("#lsPwErr").textContent = "密碼不對喔 🐾";
        try{ ctx.SFX.tap(); }catch(e){}
      }
    };
    el.querySelector("#lsGo").onclick = go;
    el.querySelector("#lsPw").addEventListener("keydown", e => { if(e.key === "Enter") go(); });
  },
  unmount(){ document.body.classList.remove("elOn");
    if(kbCleanup){ kbCleanup(); kbCleanup = null; }
    if(mpCleanup){ mpCleanup(); mpCleanup = null; }
    if(saveCleanup){ saveCleanup(); saveCleanup = null; } },
});
})();
