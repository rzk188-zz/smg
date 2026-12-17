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
    const go = async () => {
      const v = el.querySelector("#lsPw").value;
      if(await sha256(v) === LOCK_HASH){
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
          writeMeta({ at, uid: ctx.me.uid, hash: h }); // 本機備份時間戳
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
          const localKeys = collectSave(), meta = readMeta();
          if(row && row.data && row.data.keys && hasSave(row.data.keys)){
            const cloudAt = row.data.at || Date.parse(row.updated_at) || 0;
            const localAt = meta && meta.uid === ctx.me.uid ? meta.at || 0 : 0;
            const cloudNewer = !hasSave(localKeys) || cloudAt > localAt ||
              (!meta && levelOf(row.data.keys) > levelOf(localKeys));
            if(cloudNewer){
              try { for(const k of Object.keys(localKeys)) localStorage.removeItem(k);
                for(const [k, v] of Object.entries(row.data.keys))
                  if(!saveSkip(k)) localStorage.setItem(k, v);
              } catch(e){}
              writeMeta({ at: cloudAt, uid: ctx.me.uid, hash: saveHash(collectSave()) });
              lastHash = saveHash(collectSave());
              setSaveStatus("💾 已接回雲端存檔");
            } else { setSaveStatus("💾 雲端存檔已同步"); uploadSave(true); }
          } else if(hasSave(localKeys)){ await uploadSave(true); }
          else setSaveStatus("💾 新角色，存檔會自動上雲端");
        } catch(e){ cloudOk = false;
          setSaveStatus(hasSave(collectSave())
            ? "💾 本機存檔（雲端未開啟，跑更新 197 後自動上雲）"
            : "💾 新角色（雲端未開啟，跑更新 197 後自動上雲）"); }
        const desk = matchMedia("(pointer:fine)").matches || Math.min(innerWidth, innerHeight) > 500;
        el.innerHTML = `<div id="lsWrap" style="position:relative;width:100%;height:calc(100dvh - 64px);background:#05070b;overflow:hidden">
          <iframe id="lsFrame" src="games/loststorm/index.html?v=910${desk ? "&touch=0&quality=desktop" : ""}" allow="fullscreen; autoplay" tabindex="0"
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
        let worldOk = false, seq = 0;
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
          if(m.k === "pose"){ ladderUp(m.level, m.hero);
            sendBc({ g:"ls", k:"pose", zone:m.zone, x:m.x, z:m.z, facing:m.facing,
              hero:m.hero, worn:m.worn, app:m.app, level:m.level, act:m.act }); }
          else if(m.k === "fx") sendBc({ g:"ls", k:"fx", fx:m.fx });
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
        // 天梯頁：左上角小按鈕，點開看全站前 50 名（等級排序）
        const wrap = el.querySelector("#lsWrap");
        const ladBtn = document.createElement("button");
        ladBtn.textContent = "🏆 天梯";
        ladBtn.style.cssText = "position:absolute;left:8px;top:8px;z-index:5;padding:6px 12px;border-radius:999px;" +
          "border:1px solid rgba(255,209,102,.55);background:rgba(10,8,20,.72);color:#ffd166;font-size:13px;cursor:pointer";
        wrap.appendChild(ladBtn);
        saveStatusEl = document.createElement("div");
        saveStatusEl.textContent = saveStatus;
        saveStatusEl.style.cssText = "position:absolute;left:8px;top:44px;z-index:5;padding:3px 10px;" +
          "border-radius:999px;background:rgba(10,8,20,.55);color:#cfc4e8;font-size:11px;pointer-events:none";
        wrap.appendChild(saveStatusEl);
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
        ladBtn.onclick = async () => {
          let panel = wrap.querySelector("#lsLadder");
          if(panel){ panel.remove(); return; }
          panel = document.createElement("div"); panel.id = "lsLadder";
          panel.style.cssText = "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:6;" +
            "width:min(92%,380px);max-height:82%;overflow:auto;background:rgba(12,9,24,.96);color:#f3e9ff;" +
            "border:1px solid rgba(255,209,102,.5);border-radius:16px;padding:16px;box-sizing:border-box";
          panel.innerHTML = "<h3 style='margin:0 0 10px;text-align:center;color:#ffd166'>🏆 喵喵暗黑錄天梯</h3>" +
            "<div style='text-align:center'>載入中…</div>";
          wrap.appendChild(panel);
          const escH = t => String(t == null ? "" : t).replace(/[&<>"']/g,
            c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
          try {
            const B = ctx.backend;
            const rows = B && B.lsLadderTop ? await B.lsLadderTop() : [];
            if(!panel.isConnected) return;
            panel.innerHTML = "<h3 style='margin:0 0 10px;text-align:center;color:#ffd166'>🏆 喵喵暗黑錄天梯</h3>" +
              (rows.length ? rows.map((r, i) =>
                `<div style="display:flex;gap:8px;padding:6px 4px;border-bottom:1px solid rgba(255,255,255,.08);` +
                `${r.user_id === ctx.me.uid ? "color:#ffd166;font-weight:700" : ""}">` +
                `<span style="width:34px">${["🥇","🥈","🥉"][i] || (i + 1)}</span>` +
                `<span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escH(r.name || "喵友")}</span>` +
                `<span>Lv.${escH(r.level)}</span></div>`).join("")
              : "<div style='text-align:center'>還沒有人上榜，進遊戲打怪升級就會出現囉</div>") +
              "<button id='lsLadX' style='width:100%;margin-top:12px;padding:10px;border-radius:10px;border:0;" +
              "background:#ffd166;color:#241a00;font-weight:700;cursor:pointer'>關閉</button>";
          } catch(e) {
            if(!panel.isConnected) return;
            panel.innerHTML = "<h3 style='margin:0 0 10px;text-align:center;color:#ffd166'>🏆 喵喵暗黑錄天梯</h3>" +
              "<div style='text-align:center'>天梯還沒開啟（資料庫更新 197 還沒跑），跑完就會出現排名</div>" +
              "<button id='lsLadX' style='width:100%;margin-top:12px;padding:10px;border-radius:10px;border:0;" +
              "background:#ffd166;color:#241a00;font-weight:700;cursor:pointer'>關閉</button>";
          }
          const x = panel.querySelector("#lsLadX"); if(x) x.onclick = () => panel.remove();
        };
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
