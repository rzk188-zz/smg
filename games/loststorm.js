// 遊戲：喵喵暗黑錄（原作 The Lost Storm，MIT，credit 見 games/loststorm/CREDITS.md）
// 3D 等距暗黑風 ARPG：三幕劇情、技能樹、詞綴裝備。繁體中文、手機觸控原作支援。
// 已公開（2026-12-17）：移除密碼，點遊戲直接進標題；公告另行處理。
// 程式放小窩 games/loststorm/（主程式分片載入），素材由原作 GitHub 倉庫載入。
(function(){
"use strict";
let kbCleanup = null; // 鍵盤轉發清理（unmount 時移除，避免離開遊戲還攔鍵）
let mpCleanup = null; // 全站同世界橋清理（unmount 時移除監聽並通知對方離開）
let saveCleanup = null; // 雲端存檔同步清理（unmount 時最後上傳一次）
let frameRef = null; // 目前遊戲 iframe（離開時強制靜音＋卸載，風雨聲不殘留小窩）
const silenceFrame = () => { const f = frameRef; frameRef = null; if(!f) return;
  try { f.contentWindow && f.contentWindow.__lsSilence && f.contentWindow.__lsSilence(); } catch(e){}
  try { f.contentWindow && f.contentWindow.postMessage({ ls:1, k:"silence" }, "*"); } catch(e){}
  try { f.src = "about:blank"; } catch(e){}
  try { f.remove(); } catch(e){} };
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <rect width="64" height="64" rx="10" fill="#141021"/>
  <path d="M36 6 L18 36 h11 L26 58 L48 26 H36 Z" fill="#ffd166" stroke="#8a5a00" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="14" cy="14" r="2" fill="#cbb8ff"/><circle cx="52" cy="48" r="2" fill="#cbb8ff"/><circle cx="54" cy="12" r="1.6" fill="#fff"/></svg>`;

App.registerGame({
  id: "loststorm", added: "2026-12-17", solo: true,
  name: "喵喵暗黑錄",
  desc: "ARPG・技能樹＋詞綴裝備！",
  icon: ICON,
  mount(el, ctx){
    try{ window.__meowBgmHold && window.__meowBgmHold(true); }catch(e){} // 進暗黑錄停小窩音樂
    document.body.classList.add("elOn"); // 全屏：上方成員列與聊天浮動鈕隱藏
    el.innerHTML = `<div class="box skLobby">
      <div style="text-align:center;font-size:44px">⚔️</div>
      <h2 style="text-align:center;margin:4px 0">喵喵暗黑錄</h2>
      <p style="text-align:center">載入中…</p>
    </div>`;
    let authChecked = false, authRecovery = false, authError = "";
    // 帳號改放標題畫面內（2026-12-17）：公開後直接進標題，不再被帳號頁擋住；
    // 未登入先訪客玩（存檔綁小窩），標題「繼續」下方可註冊/登入（信箱/Google），
    // 已登入顯示帳號＋登出。登入/登出後重跑 go() 重載遊戲，同步該帳號雲端存檔。
    const esc = t => String(t || "").replace(/[&<>"']/g, c =>
      ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
    const GOOGLE_SVG = `<svg width="18" height="18" viewBox="0 0 48 48" style="vertical-align:-3px;margin-right:6px"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.8l-6.5 5C9.5 39.6 16 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 35.2 44 30 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>`;
    const go = async () => {
      {
        if(!authChecked){ authChecked = true;
          const B0 = ctx.backend;
          if(B0 && B0.lsAuthSession){ const r = await B0.lsAuthSession().catch(() => ({ user: null }));
            authRecovery = !!(r.recovery && r.user);
            if(r.error) authError = /請重新登入/.test(r.error) ? r.error : "Google 登入沒成功：" + r.error; } }
        silenceFrame(); // 重載（登入/登出）先停舊畫面風雨聲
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
        // 效能：collectSave 會掃全部 localStorage，pose/天梯/存檔同步常一起呼叫，
        // 800ms 內共用同一份快取（force 上傳時 bypass 拿最新）。
        let saveCache = null, saveCacheAt = 0;
        const collectSave = (fresh) => {
          if(!fresh && saveCache && Date.now() - saveCacheAt < 2000) return saveCache; // 卡頓修復：少掃 localStorage 大存檔
          const o = {};
          try { for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i);
            if(k && !saveSkip(k) && (k.startsWith("the-lost-storm.") || k === "lost-storm.hero-name"))
              o[k] = localStorage.getItem(k); } } catch(e){}
          saveCache = o; saveCacheAt = Date.now();
          return o; };
        const hasSave = o => Object.keys(o).some(k =>
          k.includes(".save.v1") || k === "the-lost-storm.characters.v1");
        // 效能：存檔可能好幾 MB，每 5 秒 JSON.stringify 全文算 hash 會卡一下。
        // 改抽樣 hash（每份存檔取頭/中/尾各 2KB＋長度），變動幾乎都抓得到；
        // 切背景/離開的 force 上傳不看 hash，一定上傳。
        const saveHash = o => { let h = 5381, total = 0;
          const mix = str => { for(let i = 0; i < str.length; i++)
            h = ((h << 5) + h + str.charCodeAt(i)) >>> 0; };
          for(const [k, v] of Object.entries(o)){ const s = String(v || ""); total += s.length;
            mix(k); mix(s.slice(0, 2048));
            if(s.length > 4096){ const mid = (s.length / 2) | 0;
              mix(s.slice(mid, mid + 2048)); mix(s.slice(-2048)); } }
          return h + ":" + total; };
        const levelOf = o => { try {
            const c = JSON.parse(o["the-lost-storm.characters.v1"] || "null");
            return Math.max(0, ...((c && c.slots) || []).map(x => x.level || 0));
          } catch(e){ return 0; } };
        // 角色名/等級（後台與天梯顯示）：原作取名存 lost-storm.hero-name，
        // 角色槽在 the-lost-storm.characters.v1 的 slots（active 那槽優先）。
        const charInfo = o => { try {
            const c = JSON.parse(o["the-lost-storm.characters.v1"] || "null");
            const slots = ((c && c.slots) || []).filter(x => x && x.name);
            const act = slots.find(x => x.key === (c && c.active)) || slots[0];
            const hn = String(o["lost-storm.hero-name"] || "").trim();
            if(act) return { name: act.name, level: act.level || 1, hero: act.hero || null, slot: act };
            if(hn) return { name: hn, level: Math.max(1, levelOf(o)), hero: null };
          } catch(e){}
          const hn2 = String(o["lost-storm.hero-name"] || "").trim();
          return hn2 ? { name: hn2, level: 1, hero: null } : null; };
        // 天梯同步：取名/進大廳/存檔上傳就上榜（以前只在進世界 pose 才上傳，
        // 只在大廳取名的人後台永遠「未上天梯」）；名字用角色名不用小窩暱稱。
        let lastLadderSig = "", lastLadderAt = 0, liveStats = null, ladderSeedTried = false, charNameCache = "";
        // 線上偵測修復（2026-12-18）：presence/pose 名字以前用 charNameCache，
        // 還沒 syncLadder 前是空的就退回小窩暱稱，跟天梯角色名對不上，
        // 綠點/在線名單永遠亮不起來。改直接讀本機角色名（同 iframe lsMyName）。
        const charName = () => { try {
            const c = JSON.parse(localStorage.getItem("the-lost-storm.characters.v1") || "null");
            const slots = ((c && c.slots) || []).filter(x => x && x.name);
            const act = slots.find(x => x.key === (c && c.active)) || slots[0];
            const nm = act ? String(act.name).trim()
              : String(localStorage.getItem("lost-storm.hero-name") || "").trim();
            if(nm) charNameCache = nm.slice(0, 32);
          } catch(e){}
          return charNameCache; };
        try { liveStats = JSON.parse(localStorage.getItem("meow-ls-figure") || "null"); } catch(e){}
        // 存檔統計（時間/擊殺/死亡）：the-lost-storm.*.save.v1 的 tally/kills
        const saveStats = keys => { let best = null;
          for(const [k, v] of Object.entries(keys || {})){ if(!k.includes(".save.v1")) continue;
            try { const s = JSON.parse(v), t = s.tally || {};
              const o = { played_ms: Math.floor((+t.played || 0) * 1000),
                kills: Math.floor(+s.kills || 0), deaths: Math.floor(+t.deaths || 0), level: +s.level || 0 };
              if(!best || o.level > best.level || o.kills > best.kills) best = o;
            } catch(e){} }
          return best; };
        // 玩家資料面板外觀：從目前角色存檔抽 hero/外觀/穿戴裝備/技能構築/戰績，
        // 隨天梯列一起上傳（look 欄，update_203），別人點天梯名字就照本人角色顯示，
        // 不再是預設男子＋空格子。存檔頂層即玩家資料（hero/appearance/equipped/bar/allocated/tally）。
        const profileLook = (keys, ci, record) => { try {
          const slot = ci && ci.slot;
          const cand = [];
          if(slot){ if(slot.id) cand.push("the-lost-storm.save.v1." + slot.id);
            if(slot.key) cand.push("the-lost-storm.save.v1." + slot.key);
            if(slot.legacy) cand.push("the-lost-storm.save.v1"); }
          cand.push("the-lost-storm.save.v1");
          let sv = null;
          for(const k of cand){ if(keys[k]){ try { sv = JSON.parse(keys[k]); } catch(e){} if(sv) break; } }
          if(!sv){ let bestLv = -1;
            for(const [k, v] of Object.entries(keys || {})){ if(!k.includes(".save.v1")) continue;
              try { const o = JSON.parse(v);
                if(o && (o.level || 0) > bestLv){ bestLv = o.level || 0; sv = o; } } catch(e){} } }
          if(!sv) return null;
          const worn = [];
          for(const [slotName, it] of Object.entries(sv.equipped || {})){
            if(!it || !it.base) continue;
            worn.push({ slot: slotName, base: String(it.base).slice(0, 64),
              rarity: String(it.rarity || "common").slice(0, 32),
              level: Math.max(1, Math.floor(+it.level || 1)),
              affixes: (Array.isArray(it.affixes) ? it.affixes : []).slice(0, 12)
                .filter(a => a && a.affix).map(a => ({ affix: String(a.affix).slice(0, 64),
                  value: +a.value || 0 })) }); }
          const t = sv.tally || {};
          const quests = sv.quests && typeof sv.quests === "object"
            ? Object.values(sv.quests).filter(q => q && (q.done || q.complete || q.state === "done")).length : 0;
          // 天梯外觀同步（2026-12-18）：武器外觀/翅膀隨 look 上傳，
          // 別人點天梯玩家資料面板照本人套用（以前只同步裝備，面板沒外觀）
          const skinSt = (() => { try { return JSON.parse(localStorage.getItem("meow-ls-skin") || "null"); } catch(e){ return null; } })();
          const wingSt = (() => { try { return JSON.parse(localStorage.getItem("meow-ls-wing") || "null"); } catch(e){ return null; } })();
          return { hero: sv.hero || (ci && ci.hero) || null,
            appearance: sv.appearance || null, worn,
            skin: !skinSt ? null : (skinSt.on && /^skin[A-L]$/.test(skinSt.id || "") ? skinSt.id : null),
            wing: !wingSt ? null : (wingSt.on && /^(wingG|wing2[ABDHIJ])$/.test(wingSt.id || "") ? wingSt.id : null),
            title: (() => { try { const t = localStorage.getItem("meow-ls-title-id") || "";
              return /^[a-z0-9]+$/.test(t) ? t : null; } catch(e){ return null; } })(),
            build: { bar: (Array.isArray(sv.bar) ? sv.bar : []).slice(0, 12)
                .map(x => typeof x === "string" ? x : null),
              places: Array.isArray(sv.allocated) ? sv.allocated.length : 0,
              allocated: (Array.isArray(sv.allocated) ? sv.allocated : []).slice(0, 200)
                .filter(x => typeof x === "string") },
            zone: (record && record.furthest) || (typeof sv.zone === "string" ? sv.zone.slice(0, 32) : ""),
            stats: { bosses: Math.floor(+(record && record.bosses) || +t.bosses || 0),
              biggestHit: Math.floor(+(record && record.biggestHit) || +t.biggestHit || 0),
              goldLooted: Math.floor(+(record && record.goldLooted) || +t.goldLooted || 0),
              moments: Math.floor(+(record && record.moments) || +t.moments || 0),
              quests: record ? Math.floor(+record.quests || 0) : quests,
              found: (record && record.found) || ((t.found && typeof t.found === "object") ? t.found : {}) } };
        } catch(e){ return null; } };
        const syncLadder = (keys, level, hero, stats) => { try {
          keys = keys || collectSave();
          const ci = charInfo(keys); if(!ci) return;
          charNameCache = String(ci.name).slice(0, 32);
          if(stats){ const prev = liveStats || {};
            // DPS/生命只在進世界 pose 才算得出來；算出 0（或大廳同步沒帶 stats）
            // 絕不能蓋掉上次的真實值，不然天梯傷害/生命會被覆寫成 0
            liveStats = Object.assign({}, prev, stats, {
              damage: +stats.damage > 0 ? +stats.damage : +prev.damage || 0,
              life: +stats.life > 0 ? +stats.life : +prev.life || 0 });
            try { localStorage.setItem("meow-ls-figure", JSON.stringify(liveStats)); } catch(e){} }
          const ss = saveStats(keys) || {};
          const num = x => Math.max(0, Math.floor(+x || 0));
          const st = { damage: num(liveStats && liveStats.damage), life: num(liveStats && liveStats.life),
            played_ms: Math.max(num(ss.played_ms), num(liveStats && liveStats.played_ms)),
            kills: Math.max(num(ss.kills), num(liveStats && liveStats.kills)),
            deaths: Math.max(num(ss.deaths), num(liveStats && liveStats.deaths)) };
          const lv = Math.min(999, Math.max(1, Math.floor(level || ci.level || 1)));
          const hr = hero ? String(hero).slice(0, 32) : (ci.hero ? String(ci.hero).slice(0, 32) : null);
          const look = profileLook(keys, ci, liveStats && liveStats.record);
          const lookSig = look ? [look.hero || "",
            look.appearance ? (look.appearance.hairStyle || "") + "/" + (look.appearance.beardStyle || "") : "",
            (look.worn || []).map(w => w.slot + ":" + w.base + ":" + w.level).join(","),
            look.build ? (look.build.bar || []).join(",") + "/" + (look.build.places || 0) : "",
            look.zone || "", look.skin || "", look.wing || "", look.title || ""].join(";") : "";
          const sig = [ci.name, lv, hr || "", st.damage, st.life, st.played_ms, st.kills, st.deaths,
            lookSig].join("|");
          if(sig === lastLadderSig) return;
          // 只剩遊玩時間在變時 5 秒上傳一次，避免 pose 每秒打資料庫
          const core = sig.split("|").slice(0, 5).concat(sig.split("|").slice(6)).join("|");
          if(core === (lastLadderSig.split("|").slice(0, 5).concat(lastLadderSig.split("|").slice(6)).join("|"))
             && Date.now() - lastLadderAt < 5000) return;
          lastLadderSig = sig; lastLadderAt = Date.now();
          const B = ctx.backend;
          // 本機還沒有 DPS/生命（換裝置/清快取後只進大廳）：先去天梯把
          // 自己那列的舊值撈回來當種子，大廳同步就帶著舊值，不上傳 0
          if((!st.damage || !st.life) && !ladderSeedTried && B && B.lsLadderMine){
            ladderSeedTried = true;
            B.lsLadderMine("level").then(row => {
              if(row && (+row.damage > 0 || +row.life > 0)){
                liveStats = Object.assign({}, liveStats || {}, {
                  damage: +row.damage > 0 ? +row.damage : (liveStats && +liveStats.damage) || 0,
                  life: +row.life > 0 ? +row.life : (liveStats && +liveStats.life) || 0 });
                try { localStorage.setItem("meow-ls-figure", JSON.stringify(liveStats)); } catch(e){}
                lastLadderSig = ""; syncLadder(collectSave());
              } }).catch(() => {}); }
          if(B && B.lsLadderUp){ const row = Object.assign(
            { name: String(ci.name).slice(0, 32), hero: (look && look.hero) || hr, level: lv, look }, st);
            if(!row.damage) delete row.damage; // 不知道 DPS 就不寫，保留資料庫舊值
            if(!row.life) delete row.life;
            B.lsLadderUp(row).catch(() => { lastLadderSig = ""; }); }
        } catch(e){} };
        // 本機自己那列：天梯查詢失敗/空榜時至少顯示自己，不跳「暫時無法訪問」
        const localLadderRow = () => { try {
          const keys = collectSave(), ci = charInfo(keys); if(!ci) return null;
          const ss = saveStats(keys) || {}, num = x => Math.max(0, Math.floor(+x || 0));
          return { user_id: (ctx.backend && ctx.backend.lsUid) || ctx.me.uid, mine: true, rank: 1,
            name: String(ci.name).slice(0, 32), hero: ci.hero || null,
            level: Math.min(999, Math.max(1, Math.floor(ci.level || 1))),
            damage: num(liveStats && liveStats.damage), life: num(liveStats && liveStats.life),
            played_ms: Math.max(num(ss.played_ms), num(liveStats && liveStats.played_ms)),
            kills: Math.max(num(ss.kills), num(liveStats && liveStats.kills)),
            deaths: Math.max(num(ss.deaths), num(liveStats && liveStats.deaths)) };
        } catch(e){ return null; } };
        const readMeta = () => { try { return JSON.parse(localStorage.getItem(SAVE_META) || "null"); }
          catch(e){ return null; } };
        const writeMeta = m => { try { localStorage.setItem(SAVE_META, JSON.stringify(m)); } catch(e){} };
        let saveStatus = "💾 存檔同步中…", saveStatusEl = null;
        const setSaveStatus = t => { saveStatus = t;
          if(saveStatusEl) saveStatusEl.textContent = t; };
        const clock = () => new Date().toTimeString().slice(0, 5);
        let cloudOk = true, lastHash = saveHash(collectSave());
        const uploadSave = async (force) => {
          const keys = collectSave(force);
          syncLadder(keys);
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
            setSaveStatus("💾 本機已存 " + clock() + (/ls_relogin_needed/.test(String(e && e.message || e))
              ? "（請重新登入後上雲）" : "（雲端未開啟）")); }
        };
        // 進遊戲前同步：雲端較新就寫回本機，遊戲開起來直接接續
        try {
          const B = ctx.backend;
          const row = B && B.lsSaveGet
            ? await Promise.race([B.lsSaveGet(),
                new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 10000))])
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
          const em = String(e && e.message || e);
          const why = /ls_relogin_needed/.test(em) ? "專案搬移，請重新登入後自動上雲"
            : /timeout/.test(em) ? "雲端連線逾時，稍後自動上雲"
            : /401|invalid.*jwt|jwt/i.test(em) ? "登入已失效，請重新登入後自動上雲"
            : "雲端未開啟，稍後自動上雲";
          setSaveStatus((hasSave(collectSave()) ? "💾 本機存檔（" : "💾 新角色（") + why + "）"); }
        // 後台完善（update_207）：公告跑馬燈/活動倍率/獎勵信箱自動領取
        let lsAnnText = "", lsAnnEl = null, lsCfgTimer = null, lsDungeonUntil = 0;
        const applyLsConfig = cfg => { try {
          const now = Date.now();
          const annOn = cfg && cfg.announcement &&
            (!cfg.announcement_until || +new Date(cfg.announcement_until) > now);
          lsAnnText = annOn ? String(cfg.announcement) : "";
          const evOn = cfg && (!cfg.event_until || +new Date(cfg.event_until) > now);
          const ev = evOn ? { xp: +cfg.xp_mult || 1, gold: +cfg.gold_mult || 1,
            drop: +cfg.drop_mult || 1, name: cfg.event_name || "" } : { xp: 1, gold: 1, drop: 1, name: "" };
          // 副本房加成進行中不要被後台活動蓋掉（結束/離房由社交外層還原）
          if(!(lsDungeonUntil > Date.now()))
            localStorage.setItem("meow-ls-event", JSON.stringify(ev));
          if(lsAnnEl){ lsAnnEl.style.display = lsAnnText ? "" : "none";
            const inner = lsAnnEl.firstChild;
            if(inner && inner.textContent !== lsAnnText) inner.textContent = lsAnnText; }
          if(ev.name && (ev.xp !== 1 || ev.gold !== 1 || ev.drop !== 1))
            setSaveStatus("🎉 活動：" + ev.name + " 經驗×" + ev.xp + " 金幣×" + ev.gold + " 掉寶×" + ev.drop);
        } catch(e){} };
        const fetchLsConfig = async () => { try {
          const B = ctx.backend;
          if(B && B.lsAdminConfig) applyLsConfig(await B.lsAdminConfig());
        } catch(e){} };
        await fetchLsConfig();
        try { // 獎勵信箱：先登記領取（防重複）再套進本機存檔，然後上傳雲端
          const B = ctx.backend;
          const mails = B && B.lsMailbox ? await B.lsMailbox().catch(() => []) : [];
          if(mails.length){
            const keys = collectSave(true), ci = charInfo(keys);
            const cand = [];
            if(ci && ci.slot){ if(ci.slot.id) cand.push("the-lost-storm.save.v1." + ci.slot.id);
              if(ci.slot.key) cand.push("the-lost-storm.save.v1." + ci.slot.key);
              if(ci.slot.legacy) cand.push("the-lost-storm.save.v1"); }
            cand.push("the-lost-storm.save.v1");
            let saveKey = null, save = null;
            for(const k of cand) if(keys[k]){ try { save = JSON.parse(keys[k]); saveKey = k; break; } catch(e){} }
            if(save && saveKey){
              let got = [];
              for(const m of mails){
                try { await B.lsMailClaim(m.id); } catch(e){ continue; }
                const pl = m.payload || {};
                if(m.kind === "gold"){ save.gold = Math.max(0, (+save.gold || 0) + (+pl.amount || 0));
                  got.push("金幣 +" + (+pl.amount || 0)); }
                else if(m.kind === "xp"){ save.xp = Math.max(0, (+save.xp || 0) + (+pl.amount || 0));
                  got.push("經驗 +" + (+pl.amount || 0)); }
                else if(m.kind === "skillPoints"){
                  save.skillPoints = Math.max(0, (+save.skillPoints || 0) + (+pl.amount || 0));
                  got.push("技能點 +" + (+pl.amount || 0)); }
                else if(m.kind === "item" && pl.base){
                  if(!Array.isArray(save.inventory)) save.inventory = [];
                  const it = { uid: save.nextItemUid || 1, base: String(pl.base),
                    rarity: String(pl.rarity || "rare"),
                    level: Math.max(1, Math.floor(+pl.level || 1)), affixes: [], ledger: null };
                  save.nextItemUid = (save.nextItemUid || 1) + 1;
                  const empty = save.inventory.indexOf(null);
                  if(empty >= 0) save.inventory[empty] = it; else save.inventory.push(it);
                  got.push("裝備 " + pl.base + " Lv." + it.level); }
              }
              if(got.length){ try { localStorage.setItem(saveKey, JSON.stringify(save)); } catch(e){}
                saveCache = null; await uploadSave(true);
                setSaveStatus("🎁 已領獎勵：" + got.join("、")); }
            }
          }
        } catch(e){}
        try{ localStorage.setItem('meow-ls-uid', String((ctx.backend&&ctx.backend.lsUid)||ctx.me.uid||'')); }catch(e){}
        syncLadder(collectSave()); // 進大廳就把角色名/等級同步到天梯（後台才看得到名字）
        const desk = matchMedia("(pointer:fine)").matches || Math.min(innerWidth, innerHeight) > 500;
        el.innerHTML = `<div id="lsWrap" style="position:fixed;left:0;top:0;width:100%;height:100dvh;z-index:15;background:#05070b;overflow:hidden">
          <iframe id="lsFrame" src="games/loststorm/index.html?v=1134${desk ? "&touch=0&quality=desktop" : ""}" allow="fullscreen; autoplay" tabindex="0"
            style="position:absolute;inset:0;width:100%;height:100%;border:0;display:block;outline:none"></iframe>
</div>`;
        // 鍵盤失效修復：焦點常留在小窩外層（輸密碼、點導覽列／全螢幕後），iframe 收不到 keydown。
        // 1) iframe 載入與點遊戲區時自動把焦點送進 iframe；2) 焦點在外層時把按鍵轉發進 iframe（打字框除外）。
        const frame = el.querySelector("#lsFrame"); frameRef = frame;
        const fitWrap = () => { const w = el.querySelector("#lsWrap"); if(!w) return;
          const nav = document.querySelector("#nav");
          const nh = nav ? nav.offsetHeight : 64;
          w.style.height = Math.max(320, innerHeight - nh) + "px"; };
        fitWrap(); addEventListener("resize", fitWrap);
        if(window.visualViewport) visualViewport.addEventListener("resize", fitWrap);
        // 轉向後操作修復：iOS 旋轉當下 innerHeight 常是舊方向的值，
        // 動畫結束後再重算一次 wrap 高度，iframe 才不會停在舊尺寸。
        const fitLater = () => { setTimeout(fitWrap, 120); setTimeout(fitWrap, 500);
          // 轉視角卡鍵：父層也通知 iframe 清轉向前那批死觸控（iframe 自己的
          // orientationchange 在假橫向/全螢幕時可能沒送達，舊版只重算高度不清鍵）
          try { frame.contentWindow && frame.contentWindow.postMessage({type:"ls-rotate"}, location.origin); } catch(e){} };
        addEventListener("orientationchange", fitLater);
        try { screen.orientation && screen.orientation.addEventListener &&
          screen.orientation.addEventListener("change", fitLater); } catch(e){}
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
        kbCleanup = () => { document.removeEventListener("keydown", fwd, true); document.removeEventListener("keyup", fwd, true);
          removeEventListener("resize", fitWrap);
          removeEventListener("orientationchange", fitLater);
          try { screen.orientation && screen.orientation.removeEventListener &&
            screen.orientation.removeEventListener("change", fitLater); } catch(e){}
          if(window.visualViewport) visualViewport.removeEventListener("resize", fitWrap); };
        // 全站同世界：iframe 橋送出本地座標/外觀/技能 fx，經全站頻道 loststorm-world
        // （更新 197）廣播給所有小窩的人，看到所有玩家一起打怪（怪物各自模擬）。
        // 不限人數、全站廣播收全部玩家（在線名單/好友/傳送看得到所有人），
        // 不要加回 20 人限制；但 3D 顯示只 joined 同世界/同區的人，
        // 不同區不顯示在旁邊（2026-12-18 使用者定案，iframe applyRemote 過濾）。
        // 資料庫還沒跑更新 197、全站頻道連不上時，自動退回同小窩頻道（雙人同屏照舊）。
        // 兩條頻道可能同時收到同一則，用 seq 去重；名字隨封包帶（跨小窩查不到暱稱）。
        let worldOk = false, seq = 0, lastNestPoseAt = 0;
        // 殭屍頻道偵測：同小窩頻道收得到對方 pose（備援 1Hz）、全站頻道
        // 卻 30 秒一則都沒收到，代表全站頻道假連上，強制拆掉重連。
        let lastNestRecvAt = 0, lastWorldRecvAt = Date.now();
        // 每台裝置一個 session id：同帳號開手機＋電腦時，舊版用 uid 判斷
        // 「自己」把另一台過濾掉，永遠看不到對方；seq 也會撞號被去重吃掉。
        const sid = "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
        const seen = new Map();
        const sendBc = p => { try {
          const o = Object.assign({ from: ctx.me.uid, sid,
            name: charName() || ctx.me.name || "喵友", seq: ++seq }, p);
          const B = ctx.backend;
          // 兩條頻道都送（收端用 sid+seq 去重）：以前二選一，一台連上全站
          // 頻道、另一台退回小窩頻道時，座標送到不同頻道互相看不到。
          // 全站頻道送完整 10Hz；小窩頻道當備援，pose 每秒送一次就夠顯示。
          if(B && B.lsWorldSend) B.lsWorldSend(o);
          const now = Date.now();
          if(!worldOk || p.k !== "pose" || now - lastNestPoseAt >= 1000){
            if(p.k === "pose") lastNestPoseAt = now;
            if(B && B.bcast) B.bcast(o);
            else ctx.broadcast(o);
          }
        } catch(e){} };
        // 效能：pose 每 100ms 來一次，天梯同步（掃存檔＋解析）最多 4 秒一次，
        // 等級變了立刻同步；座標廣播不受影響照常 10Hz。
        let lastLadderUpAt = 0, lastLadderUpLv = 0;
        const ladderUp = (level, hero, stats) => { if(!level || level < 1) return;
          const now = Date.now();
          if(level === lastLadderUpLv && now - lastLadderUpAt < 8000) return; // 卡頓修復：天梯解析大存檔，8 秒一次夠
          lastLadderUpAt = now; lastLadderUpLv = level;
          syncLadder(collectSave(), level, hero, stats); };
        // ===== 社交外層（ABHKLO）：組隊/世界BOSS/坐騎/好友私聊傳送/副本房/喵影深淵入口 =====
        // 全部走既有 g:"ls" 全站廣播，targeted 用 to:sid；recv 分流，社交封包不轉發 iframe。
        const MOUNTS = [ { id:"wolf", icon:"🐺", name:"風暴狼" },
          { id:"panther", icon:"🦌", name:"霜鹿" }, { id:"horse", icon:"🐴", name:"駿馬" },
          { id:"lion", icon:"🐉", name:"風暴龍" } ];
        const mountIcon = id => { const m = MOUNTS.find(x => x.id === id); return m ? m.icon : ""; };
        const zoneName = z => z === "meow_abyss" ? "喵影深淵" : (z || "未知區域");
        const fmtNum = n => { n = Math.floor(+n || 0);
          if(n >= 1e8) return (n / 1e8).toFixed(2).replace(/\.?0+$/, "") + "億";
          if(n >= 1e4) return (n / 1e4).toFixed(1).replace(/\.0$/, "") + "萬";
          return String(n); };
        const myName = () => charName() || ctx.me.name || "喵友";
        const postFrame = o => { try { frame.contentWindow.postMessage(Object.assign({ ls:1 }, o), "*"); } catch(e){} };
        const frameToast = text => postFrame({ k:"toast", text });
        const teleportTo = (zone, x, z, requireUnlock) => { const o = { k:"teleport", zone };
          if(x != null && z != null){ o.x = x; o.z = z; }
          if(requireUnlock) o.requireUnlock = true; postFrame(o); };
        // 未解鎖區域不讓傳送（2026-12-18）：已解鎖 = 去過（visited）或
        // 開過傳送點（waypoints），iframe pose 帶 zones 清單；藏身處與
        // 目前所在區永遠可傳。喵影深淵入口/副本房是自家功能不走這條。
        let myZones = [];
        const zoneUnlocked = zone => !!zone && (zone === "hideout" ||
          (myPose && myPose.zone === zone) || myZones.includes(zone));
        const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || "null");
          return v == null ? d : v; } catch(e){ return d; } };
        const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} };

        let myPose = null, mountSent = false, lastOwnPose = null;
        const online = new Map(); // sid -> {sid,from,name,zone,x,z,level,hp,maxhp,mount,at}
        // 天梯在線綠點（2026-12-18）：presence 心跳讓大廳/標題玩家也算在線
        // （pose 只有進世界才有）；名單每秒推給 iframe 天梯組列用。
        const presence = new Map(); // sid -> {name,at}
        let lastOnlineKey = "";
        const pushOnlineNames = force => { const now = Date.now(), names = new Set();
          if(myName()) names.add(myName());
          // 背景分頁 timer/rAF 被節流，心跳會遲到；25 秒就判離線太短，改 90 秒
          for(const p of presence.values()) if(now - p.at < 90000 && p.name) names.add(p.name);
          for(const p of online.values()) if(now - p.at < 90000 && p.name) names.add(p.name);
          const arr = [...names].sort(), key = arr.join("\n");
          if(!force && key === lastOnlineKey) return; // 卡頓修復：名單沒變不每秒 postMessage
          lastOnlineKey = key;
          postFrame({ k:"onlineNames", names:arr }); };
        // H 坐騎狀態
        // 坐騎存檔格式統一（2026-12-18）：父層與 iframe 共用同一 key，
        // 舊版 iframe 寫純字串 id、父層讀 JSON 失敗退回風暴狼未騎乘，
        // 造成剛進遊戲面板顯示錯誤、角色卻騎著別隻。舊純字串視為騎乘中遷移。
        let mountState = (() => { try { const raw = localStorage.getItem("meow-ls-mount");
            if(raw && MOUNTS.some(m => m.id === raw)) return { id:raw, on:true };
            const v = JSON.parse(raw || "null");
            if(v && MOUNTS.some(m => m.id === v.id)) return { id:v.id, on:!!v.on };
          } catch(e){} return { id:"wolf", on:false }; })();
        lsSet("meow-ls-mount", mountState);
        const sendMount = silent => postFrame({ k:"mount", mount: mountState.on ? mountState.id : null, silent:!!silent });
        // 武器外觀 A–L（2026-12-18）：不新增武器裝備、套用發光外觀，
        // 裝備介面✨外觀／社交面板「外觀」分頁更換，預設 B，可卸下回原本，不改數值。
        // 預覽圖照原圖放（loststorm-glow-skins.png 原檔 base64 分兩檔，不裁不改）。
        const SKINS = [{"id": "skinA", "icon": "🗡️", "name": "A 藍紫金焰・長劍", "desc": "最接近參考圖：藍紫焰＋金星環＋電弧", "pri": "#5a6eff"}, {"id": "skinB", "icon": "🗡️", "name": "B 星紫電焰・大劍", "desc": "紫焰纏繞＋雷電弧光", "pri": "#9650ff"}, {"id": "skinC", "icon": "🗡️", "name": "C 冰藍霜焰・單手劍", "desc": "冰藍冷焰＋霜星粒子", "pri": "#46beff"}, {"id": "skinD", "icon": "🗡️", "name": "D 赤金烈焰・雙手斧", "desc": "橘紅烈焰＋金色火星", "pri": "#ff5a1e"}, {"id": "skinE", "icon": "🗡️", "name": "E 翡翠靈焰・武士刀", "desc": "青綠靈焰＋流光拖尾", "pri": "#28e6aa"}, {"id": "skinF", "icon": "🗡️", "name": "F 櫻粉幻焰・匕首", "desc": "粉紫幻焰＋花瓣星塵", "pri": "#ff6ec8"}, {"id": "skinG", "icon": "🗡️", "name": "G 幽紫冥焰・骷髏魔劍", "desc": "暗紫冥火＋幽魂光暈", "pri": "#823ce6"}, {"id": "skinH", "icon": "🗡️", "name": "H 聖金光焰・騎士劍", "desc": "金白聖焰＋光環", "pri": "#ffbe3c"}, {"id": "skinI", "icon": "🗡️", "name": "I 深藍星焰・法師長杖", "desc": "深藍星雲＋法球輝光", "pri": "#3c78ff"}, {"id": "skinJ", "icon": "🗡️", "name": "J 紫金星環・骷髏法杖", "desc": "紫金雙色＋旋轉星環", "pri": "#aa5aff"}, {"id": "skinK", "icon": "🗡️", "name": "K 青白雷焰・長矛", "desc": "青白雷光＋電弧竄動", "pri": "#5adcff"}, {"id": "skinL", "icon": "🗡️", "name": "L 血紅黑焰・骷髏戰斧", "desc": "血紅黑焰＋暗紅火星", "pri": "#e6283c"}];
        let skinState = lsGet("meow-ls-skin", { id:"skinB", on:false }); // 不預設裝外觀（2026-12-19 使用者要求）：沒選過就不套，選過照存檔
        if(!SKINS.some(x => x.id === skinState.id)) skinState = { id:"skinB", on:false };
        const sendSkin = () => postFrame({ k:"skin", skin: skinState.on ? skinState.id : null });
        // 翅膀（2026-12-18）：G 石像鬼翼＋高品質 A/B/D/H/I/J（使用者挑選，
        // 未選款不加入）。外觀介面切換/卸下，預設 G，其他玩家看得到，
        // 大廳/天梯同步，不改數值。預覽小圖裁自原候選圖每款格子。
        const WING_THUMB = "data:image/jpeg;base64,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";
        const WINGS = [
          { id:"wing2A", name:"A 聖白羽翼", desc:"寫實分層羽毛・高品質，掛背部拍動", pri:"#e8dcc0", thumb:"data:image/jpeg;base64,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" },
          { id:"wing2B", name:"B 墮天使黑翼", desc:"漆黑羽毛・大翼展，掛背部拍動", pri:"#8a8ab0", thumb:"data:image/jpeg;base64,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" },
          { id:"wing2D", name:"D 赤魔蝠翼", desc:"深紅翼膜・惡魔翼，掛背部拍動", pri:"#c0504a", thumb:"data:image/jpeg;base64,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" },
          { id:"wingG", name:"G 石像鬼翼", desc:"石質蝠翼・半開，掛背部拍動", pri:"#8a97ad", thumb:WING_THUMB },
          { id:"wing2H", name:"H 紅龍翼", desc:"暗紅翼膜・龍骨翼，掛背部拍動", pri:"#c05a4a", thumb:"data:image/jpeg;base64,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" },
          { id:"wing2I", name:"I 冰龍翼", desc:"霜藍翼膜・冰晶感，掛背部拍動", pri:"#7ab8d8", thumb:"data:image/jpeg;base64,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" },
          { id:"wing2J", name:"J 黃金龍翼", desc:"奶白大翼・金龍骨，掛背部拍動", pri:"#e0c080", thumb:"data:image/jpeg;base64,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" }
        ];
        let wingState = lsGet("meow-ls-wing", { id:"wingG", on:false }); // 不預設裝翅膀（2026-12-19）
        if(!WINGS.some(x => x.id === wingState.id)) wingState = { id:"wingG", on:false };
        const sendWing = () => postFrame({ k:"wing", wing: wingState.on ? wingState.id : null });
        // I 成就稱號（2026-12-18 使用者選 I）：29 個成就，進度由存檔統計
        // （等級/擊殺/BOSS/任務/金幣/最大一擊/時數/死亡）＋好友數＋DPS 自動算，
        // 換裝置登入存檔回來就自動解鎖，不用 SQL。解鎖後可在社交→成就
        // 裝備稱號，稱號隨 pose 廣播與天梯 look 同步，其他玩家看得到。
        const ACHS = [
          { id:"lv10", color:"#8fe388", title:"初出茅廬", metric:"level", goal:10, desc:"角色達到 Lv.10" },
          { id:"lv25", color:"#7fd4ff", title:"風暴行者", metric:"level", goal:25, desc:"角色達到 Lv.25" },
          { id:"lv40", color:"#c39bff", title:"暗黑獵手", metric:"level", goal:40, desc:"角色達到 Lv.40" },
          { id:"lv60", color:"#8f9bff", title:"深淵挑戰者", metric:"level", goal:60, desc:"角色達到 Lv.60" },
          { id:"lv80", color:"#ffd34d", title:"傳奇英雄", metric:"level", goal:80, desc:"角色達到 Lv.80" },
          { id:"kill100", color:"#ffb27f", title:"百人斬", metric:"kills", goal:100, desc:"累計擊殺 100 隻怪物" },
          { id:"kill1000", color:"#ff9d7f", title:"千人斬", metric:"kills", goal:1000, desc:"累計擊殺 1,000 隻怪物" },
          { id:"kill5000", color:"#ff7f5c", title:"萬夫莫敵", metric:"kills", goal:5000, desc:"累計擊殺 5,000 隻怪物" },
          { id:"kill20000", color:"#ff5c7a", title:"屠戮之王", metric:"kills", goal:20000, desc:"累計擊殺 20,000 隻怪物" },
          { id:"boss1", color:"#ffe27f", title:"首領殺手", metric:"bosses", goal:1, desc:"擊敗 1 隻首領（BOSS）" },
          { id:"boss10", color:"#ffd34d", title:"首領剋星", metric:"bosses", goal:10, desc:"擊敗 10 隻首領" },
          { id:"boss50", color:"#ff8fb3", title:"首領夢魘", metric:"bosses", goal:50, desc:"擊敗 50 隻首領" },
          { id:"quest5", color:"#9fe8c1", title:"助人為樂", metric:"quests", goal:5, desc:"完成 5 個任務" },
          { id:"quest20", color:"#d8c49a", title:"任務大師", metric:"quests", goal:20, desc:"完成 20 個任務" },
          { id:"gold1w", color:"#ffe98a", title:"小富翁", metric:"gold", goal:10000, desc:"累計拾取 10,000 金幣" },
          { id:"gold10w", color:"#8fe8ff", title:"富甲一方", metric:"gold", goal:100000, desc:"累計拾取 100,000 金幣" },
          { id:"gold100w", color:"#f3d9a4", title:"金庫之王", metric:"gold", goal:1000000, desc:"累計拾取 1,000,000 金幣" },
          { id:"hit1k", color:"#ffb35c", title:"一擊千鈞", metric:"biggestHit", goal:1000, desc:"單次傷害達到 1,000" },
          { id:"hit1w", color:"#c9a7ff", title:"破萬一擊", metric:"biggestHit", goal:10000, desc:"單次傷害達到 10,000" },
          { id:"hit10w", color:"#ff6b4a", title:"毀天滅地", metric:"biggestHit", goal:100000, desc:"單次傷害達到 100,000" },
          { id:"dps500", color:"#fff3a6", title:"鋒芒畢露", metric:"damage", goal:500, desc:"DPS 達到 500" },
          { id:"dps2000", color:"#7ff0d4", title:"輸出狂人", metric:"damage", goal:2000, desc:"DPS 達到 2,000" },
          { id:"play1h", color:"#ffc7dd", title:"初來乍到", metric:"hours", goal:1, desc:"累計遊玩 1 小時" },
          { id:"play10h", color:"#aebfff", title:"暗黑常客", metric:"hours", goal:10, desc:"累計遊玩 10 小時" },
          { id:"play50h", color:"#d9b38c", title:"風暴老手", metric:"hours", goal:50, desc:"累計遊玩 50 小時" },
          { id:"death10", color:"#b8e986", title:"不死小強", metric:"deaths", goal:10, desc:"累計死亡 10 次還在打" },
          { id:"death50", color:"#7fd4c1", title:"越挫越勇", metric:"deaths", goal:50, desc:"累計死亡 50 次還在打" },
          { id:"friend1", color:"#a6e8ff", title:"結交新友", metric:"friends", goal:1, desc:"加 1 位好友" },
          { id:"friend5", color:"#ff9de2", title:"朋友滿天下", metric:"friends", goal:5, desc:"加 5 位好友" } ];
        const achById = id => ACHS.find(a => a.id === id) || null;
        let achState = lsGet("meow-ls-ach", { unlocked:{}, title:null });
        if(!achState || typeof achState !== "object") achState = { unlocked:{}, title:null };
        if(!achState.unlocked || typeof achState.unlocked !== "object") achState.unlocked = {};
        const achMetrics = () => { try {
            const keys = collectSave(), ci = charInfo(keys), ss = saveStats(keys) || {};
            const look = profileLook(keys, ci, liveStats && liveStats.record);
            const st = (look && look.stats) || {};
            return { level: Math.max(ci ? ci.level || 1 : 1, ss.level || 0),
              kills: Math.max(ss.kills || 0, (liveStats && liveStats.kills) || 0),
              deaths: Math.max(ss.deaths || 0, (liveStats && liveStats.deaths) || 0),
              hours: Math.floor(Math.max(ss.played_ms || 0,
                (liveStats && liveStats.played_ms) || 0) / 3600000),
              bosses: st.bosses || 0, quests: st.quests || 0,
              gold: st.goldLooted || 0, biggestHit: st.biggestHit || 0,
              damage: (liveStats && liveStats.damage) || 0,
              friends: (typeof friends !== "undefined" && Array.isArray(friends)) ? friends.length : 0 };
          } catch(e){ return {}; } };
        // 檢查新解鎖：第一次跑只登記不跳提示（老玩家一進來不洗版），
        // 之後新達成才跳 toast。回傳目前指標供面板畫進度。
        let achPrimed = false;
        const achCheck = () => { const m = achMetrics(); let changed = false;
          for(const a of ACHS){ if((m[a.metric] || 0) >= a.goal && !achState.unlocked[a.id]){
            achState.unlocked[a.id] = Date.now(); changed = true;
            if(achPrimed) frameToast(`成就解鎖：${a.title}（社交→成就可裝備稱號）`); } }
          if(achState.title && !achState.unlocked[achState.title]) achState.title = null;
          if(changed) lsSet("meow-ls-ach", achState);
          achPrimed = true; return m; };
        const myTitle = () => { const a = achState.title ? achById(achState.title) : null;
          return a && achState.unlocked[a.id] ? a : null; };
        const titleText = t => { const a = t ? achById(t) : null;
          return a ? a.title : ""; };
        // 稱號改回顏色字、不用符號/圖（2026-12-18 使用者要求）：
        // 每個稱號專屬顏色，純文字顯示在名字上方/名單/成就面板。
        const titleHtml = (t, size) => { const a = t ? achById(t) : null; if(!a) return "";
          return `<span style="color:${a.color};font-weight:700;font-size:${size || 13}px;` +
            `text-shadow:0 1px 3px rgba(0,0,0,.85),0 0 8px ${a.color}55;vertical-align:middle">${a.title}</span>`; };
        setInterval(() => { try { achCheck(); } catch(e){} }, 30000);
        // 裝備外觀先移除（2026-12-18 使用者要求），武器外觀保留。
        // 預覽改每款小圖（2026-12-18）：武器 A–L 各一張小圖放該列，
        // 不再額外放大圖。小圖裁自原預覽圖每款格子。
        const SKIN_THUMBS = {"skinA":"data:image/jpeg;base64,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","skinB":"data:image/jpeg;base64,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","skinC":"data:image/jpeg;base64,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","skinD":"data:image/jpeg;base64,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","skinE":"data:image/jpeg;base64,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","skinF":"data:image/jpeg;base64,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","skinG":"data:image/jpeg;base64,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","skinH":"data:image/jpeg;base64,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","skinI":"data:image/jpeg;base64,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","skinJ":"data:image/jpeg;base64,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","skinK":"data:image/jpeg;base64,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","skinL":"data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAcFBQYFBAcGBgYIBwcICxILCwoKCxYPEA0SGhYbGhkWGRgcICgiHB4mHhgZIzAkJiorLS4tGyIyNTEsNSgsLSz/2wBDAQcICAsJCxULCxUsHRkdLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCz/wAARCACEAIQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD53ooorUkKcGwhXapzjnHIpMUoFIpABUqM6o6K7BXxuAPDY5GaRVqZEzSNYxuRhKeI6sxwE9q6nwroNpeajGbm/SDMcvyNbvJyI2x0GOtQ5WOuFBs48QZRm3AEYwD1P0qVdPZ9NlvfOgAikWPyi+JG3AnIXuBjk+4ro38KXIIEAa5XaDvWNlH5EZrLv9Jnsn2zRMjejDBpKSZcsM4rVGfc2txpN3CwfZKAsqOh5U9QR71s+H9Ou/FWsiJ5RJcXcw82aaVVJLHliWIyau+IEt77w5YzIgW5towr4/iX1png+0huJQJEIlR1kjZTg5BzjPak5e7cKFFuryR6lHWdEuF0YXbAF7R/JlCsHwP4TkEiudSJzKqbSGJGARjrXp/hy0tZdQ8Q6FJCYIb2N3hidtxUjkDPc+9c14c0y+8Q+L7aG5kluZt6RbnOTtXgD8AAKIzsmZzwzdRRR0fiiIz2Gk6SvKWlupb/AHjya4zV4xZRiJeK9O12yS01i78wENG23DDkYrzLxJcRyXRC84rKlK7se1jsLHD4ZT6swOtFFFdh8oFLQKKQxRT1FNAqZFpGsUPjTNXYIckcVHBHk103h/Rn1G6SMDA6knoB61nJ2PSw9HmY/wAO6D/aV9HE52RnlmxnaPWu9sbex0rH2KENIuR5z/lwKrxTadpUEsVrC7SkbPMJ4PrWc80kowzHb/dHSudu57MIRijojqRVfmugAB0DAVzHiCJtY0xLnBknVyhA5JHalchU5IGeOa1dPn1DTtFnaxQfaJ3CIwUMy/7vofei9hzjzaJFNfh7dz6bpBw0DXcDpOt0VjVDn5NuTk1DoPg2XT7l4W1XS2lQkbFuBkGtvxBarbaH4e1DV9QdLiGQlgAZXJz09Kg8WaTo0PiS2vYZbuNdSQOGWNSuT+tS22rGGHXsqykibVPC18stnrUFv++tXCzNEQ4ZT/FxVnwB4eW18bXk7DBgy4PuaZZaPrGjeKWSx1P7S+8RyJG53Nnp8p616fDDZQ3gEqpBfXSbA4XAcj19DUXdrHRUioycrbnhXj3UjFfXpDlmaRsknJNeUzyNLKWJzk16Z8R9Mktrm5EjYmWZg0eOg9c15iwwa6qCXKeZnU5uqovZJDKKXFFdB4AUord8UeHptE1m8i226wwyBAIrlJP4R0wxJ5rDFJO6KcbOw5RWhpthNqN6lrb+X5jgkeY4ReASeTx0FVJIJLedopkKSL1U9qliGTzUvyOmEbSszQs49zKMda9C0qEadoJl6S3Hyr7DvXEaYmZ0+td3q0rPLbIQqlYhkKMD8qwmz3sPFKJHI0LQRMjSGY58wEAKOeNv4dajDUxTViSBY4oXE0chkUsVQnMfOMN796zOwie0luyqqyKnqzAfpXWWAt4/D4sXuDFNgh5FwGI7AE9K5eGCW6nWGCJ5ZG+6iLkn8KnaX7XbfZpH8uQfdY9DjsaBre50fxC0+BtCs47XzZFglBG4q2BtHXHetTULFdO0PS9QuFSW6jiVrVMfcLD7xH+z2964qz1C+s7yK0nRmWZ1jAPIbJA/GvVLfSrHXYZ73rarwyr1ypwAPqBUmcXCE4ue3U4/SpV0kJrVwWMrS7YSRls5y7++Bx9TWhf+OIZ9FgvFAN/ZkvImPvJ0zTdbU6tqbzuEt7ZB5cMZ4CIOnFZEej2M9+FimZ5CpUqB8rAjBH61KXQ9HEuDSqy+Pt28jn/F2sxeKvCs+qoo+12ThJ8fxI33W/A8V5DIMsTXoHhu1K3mu6Y5JjlsJgc9MpyD+lcP9lMltNOJIlEW3Ks+GbJx8o747+lddNKN0fKY6cqrTaKVFOI5orY8qxJeXT315JdSqokkIJ2jA6Af0pvlSLEkpQhHJCt2JGM/zH51NPPe6mweUy3Bt4VTIXOyNeBnA4A9TV+98RT32g2elvb2iJatIweO2jRjuKnqBn+H8aQ9HqZi1Zh61HaWs15MYoE3uEZyMgcKCSefYGnRGkzembulHFwn1rsdRz/aKnPDRKa4ewk2yqfeu0vpFktrC7QnlfKfnvXPPc96hL3UJmnxuHjDDpTodNu74YRPLQ9XbgAVqPom63L29yk8qj5kVdo6dqzO1a6ozo5HiYPG7I46MpwR+NLaRRXl/Fbz3K2sTnDSsMhfrS21pcXtyLeCJnk5+XpjHUk9hXTadoGl6ZZw3l9JFqd7cOY7a0V9sbN6ljjKj16cd6CJSSNnwf4XuRemY6fN9ktn/wBZMwcuR3RRxgdc8+1ZGo+JdR0+9i/s9ZLK3TPlIykEr3Y56k96yJvFurvKI57g+RHLv8iP5FGOAox0UenSstJJNiB2LbemTnFMiMG23IuvqFzd3yzXMzOWPP41o2l19nvonXPDCsQN+8DHrnNbOkxLe6gsSjc/VEPG49hQaOyRhfZxpreJNTbgRwNbofV5DjH5ZrgdI0SfXNYgsoUmIkbazxRGQoME52jrwDx7V3Pj/UokC6NbOGSOQy3Ui9JJfb2A4rnYX0aDw5fSRXOrR3AuYNrosa4G2T0bOa1he1zyMSk5anHuu1yPQ49KKfOIvPfyS5iz8pcANj3xxRXQeQ0Nt7u5tVmW3uJYVnQxShGK70PVTjqOOlRikFSyyJJ5eyFYtqBW2kneR1Y57n24oIQi1YQpsGA2/Jyc8Y7f1qvGu51XIGTjJOBV27tGsL2S2eSORkIy0bblPHY0n2OiEXbm6E9u+CK6nSdea0g8oxpIM7hvGdp9RXK20bP0rVs4C3XqKykkethrnVR69ezzo6ykMjBlx0BB44resJpYIp9SumJYktnpuY1ieG9PZvPu2iLx2iGV+MgDpz+Nbix3OrWUVxqamy08n906DmU5xtRP4jniuaTtoezGdo2MC2kuJNRQJA1zufOwZO4Z6HHaui8VWSG3t9W+0l2vMqLdcOLfbwV3DjA4xis/XHW1uk0y3ZdPhOBJCMtK3/XRh39uldxetbWen2lh5CtbwWYba47sC2fY8ihO5jySb0PM413Nk9BU1RhwZy2Mruzj29KnuJo5rmSSKFYEZsrGpJCD0BPNUMRCQc4JxzxV3TpN2pQ7GKsDnNZqXkkDN5Tsm5SjFTjIPUfSrq3P2bS576QjzHXyo+McY60Ck9LHH+IpFfUJiOhYmubmdgrIGIViCRngkdK09Qn8yVmzWRKcmuiKPExUrsrt1opCeaK1PMuW7uzsYNKsLi31NLm5uAxnthGym3IPALHhsjniqVNpwoIvccvWpkFRLU6CkzaBespTHIPSup06wa4Kug4Nc1a2U0yo0SiUtuOxDlgF6kjsK7TwndAusRGc9Kwn5H0eXRTly1Nj0zwjY28Gh3STxxRpJGsU7SnCMGJ2qfqcVkXt5aaZ5ryXTX+rR5iLWuBHbr/djzwD2yB9KseOZZNP8M2mnhsJPPucDuUUZH4FgPwrgrLTrnWpzHbYCR8sxOAK5nc6I2blLudp4Z8JprE0eqT6ekdupLkrcsX49QepP4VY1+++2f2hcfd3LgLnOAMAD8hXceH7VdK0I2seNiW+DJj75I5P+fSvJ59QiS7lMl1FteVoTFk78Yzu9MVSNKbSjNvcw1kRVyWFMuJl8tPLkyWB3DGCKnbSJdzbZ4AmeCXHSkNtp1mN11decw/gj6fnVGPPoXLK1tv7KN/fRuI/uoAcbyK57XdbN2RGgCRIMKo6AUazr5ulEUeI4U4VB0FczPPnPNaRj1Zy1qyitCOeTJNUpGqSR81Xc1ukeJVndhvTABiyR1O480VHmiqOfmYlOFNFKKZCLLzSTlDI24ooQcAYA6VaSCIWccouFaVnKtFtOVHY596opVy2GXFQztpO711NCzjlVsxllJGMqccV6V8OdGUXhvrhkjitUMuZOFyBnn2FHhfRdNn8O29wwsjcsxTbJMVJPYYA4ro9Vt7E6UulLqlnaBObsW7b2Yj/AJZqO4H16/Suacr6Ht0YWjZGZqcg8ayW8enSuf7PJV4pMbmQtkzD6nqO3FdFq+hQ2uixy6XEEjhwkxUcuf7xrN8Lm3WeG2srdbWO4k2M5O6SRR/eb39BxW/deIbXTk1DTpEL5Yhce9YvQ78NTlzJxV2unkQ3njS0sPCCRh1a5KeWU9PevCdSvzJeu4bqc1teLrlgoCqFAz8wzz9a5G/1O51G8e6u5fNmfAZsAZwAB09gK2pR6nLmFWNGbpwXW5c/tKQDG81BLfO/VjWeZTUlxPbPb26wwvHKqETM0m4SNk4IGPlGMDHNb8p5DxD7lyxtLzWdRisbCEz3MxISMEAnjPf2FZsrMrsrDBU4I9DTPNZWDKxVh0IOCKbGFklVHmSFT1dwSF9zgE/lVJHLOpcazVExrU8Rada6Trc9nZ38eoQR42zIrKDkA9CB61k1SOaT1DNFJRTMwpwqe7ks3jthaQSxOsQE5kkDh5MnLKMDaMY45quKQ1oSqauWzqsilgSoIyAcZFUVNTI+KTOinKzPWvC/iCw+wfZbSyht50cSRmaQybiOnXAz+FUtRW5+1OvkMkkrF2wOMk84rz+2vHhIKtituDxbfwx7VuGwPfNc8qbvoezRxKSszuNVuX0zw/ZT20jRtGCu8dd3rXIP4tuDIzSuXcnkk9azNQ8RXl/F5c0zOmc7SeM1nQWV5qCyG0t3m2dduOPSmoK3vDnjpxf7pl3Vddmv4xEznywdwXPGfWsYtk1teJ/D97oeq3Uctk9vDEyrksGAJUHqCe5NYSytHIsiMVdCGUjqCOhrWKVtDy69adSXNN6li2vrnT53kt5WhkKNExA52sMMOfUcVW3VM2oXEmovfTstxcSMzu0yh97HOSQep5qrmqSOZyHE03NFIaZm2BpDRSUySW6uHu5hJIEDBQvyKFGAMDgUVFmigJNyd3uJT0G6RQehIH60UUMSLeqW8dprN7bRAiOGd0UE5OAxAqupoopLY26kgJqTJ2g560UVJqhpY1HJypyAeKKKYpF/X/m1mV8AF1QnH+6B/Ss00UUR2RNT4mJSUUUzIDSUUUxCUGiigkSiiimB/9k="};
        const thumbImg = (id, pri) => SKIN_THUMBS[id]
          ? `<img alt="" src="${SKIN_THUMBS[id]}" style="width:54px;height:54px;object-fit:cover;border-radius:6px;border:1px solid ${pri};box-shadow:0 0 8px ${pri}66;flex:none">`
          : `<span style="font-size:28px">🗡️</span>`;
        // A 組隊狀態
        let party = null; // {id, leaderSid, members:[{sid,name,level}]}
        let pendingInvite = null; // {partyId, leaderSid, leaderName, at}
        // K 好友/私聊狀態
        let friends = lsGet("meow-ls-friends", []).filter(x => typeof x === "string");
        // 加好友/傳送需對方同意（2026-12-18）：邀請走廣播 targeted，
        // 對方在邀請列按接受才成立；送出後 60 秒內不重複送。
        let pendingFriendReqs = []; // [{sid,name,at}] 別人加我
        let pendingTpReqs = [];     // [{sid,name,at}] 別人想傳送到我身邊
        const sentFriendReqs = new Map(); // name -> at
        const sentTpReqs = new Map();     // sid -> at
        let chats = lsGet("meow-ls-chats", {}), unread = {};
        let seenMsgIds = lsGet("meow-ls-msg-seen", []);
        let chatWith = null;
        // B 世界BOSS狀態
        let bossBoard = new Map(); // slot:name -> {slot,name,dmg,at}
        let bossStore = lsGet("meow-ls-boss", {}); // slot -> {dmg, claimed}
        let lastOwnDmg = null, bossDirty = false, lastBossBcAt = 0;
        const bossSlotOf = t => Math.floor(t / 7200000);
        const bossPhase = () => { const now = Date.now(), slot = bossSlotOf(now);
          const start = slot * 7200000, activeUntil = start + 1800000;
          return { slot, start, activeUntil, active: now < activeUntil,
            remainMs: now < activeUntil ? activeUntil - now : start + 7200000 - now }; };
        const bossEntry = slot => bossStore[slot] || (bossStore[slot] = { dmg:0, claimed:false });
        const saveBoss = () => { const cur = bossSlotOf(Date.now());
          for(const k of Object.keys(bossStore)) if(+k < cur - 2) delete bossStore[k];
          lsSet("meow-ls-boss", bossStore); };
        // L 副本房狀態
        const rooms = new Map(); // id -> {id,hostSid,hostName,diff,members,open,at}
        let myRoom = null, lastRoomBcAt = 0;
        const DIFFS = { "普通":1.5, "困難":2, "地獄":3 };

        // ----- UI 元素（socialInit 建立） -----
        let socPanel = null, socBody = null, inviteBar = null;
        let socTab = "party", socOpen = false, socTick = null, renderTimer = null, socInputs = {}, socVisHandler = null;
        const btnSt = "background:linear-gradient(180deg,#1e283a,#0c1018);color:#efe6d6;" +
          "border:1px solid rgba(232,184,102,.38);border-radius:4px;padding:4px 10px;" +
          "font-size:13px;letter-spacing:.06em;cursor:pointer";
        const btnGold = "background:linear-gradient(180deg,#6b4a14,#3a2808);color:#f3d9a4;" +
          "border:1px solid #e8b866;border-radius:4px;padding:6px 12px;font-size:14px;" +
          "letter-spacing:.06em;cursor:pointer";
        const rowSt = "display:flex;align-items:center;gap:6px;padding:6px 4px;border-bottom:1px solid rgba(232,184,102,.16)";
        const inputSt = "flex:1;min-width:0;background:#05070b;color:#efe6d6;" +
          "border:1px solid rgba(232,184,102,.32);border-radius:4px;padding:6px 8px;font-size:14px";
        const hpBar = (hp, maxhp) => { if(!(maxhp > 0)) return "";
          const pct = Math.max(0, Math.min(100, Math.round(hp / maxhp * 100)));
          return `<span style="display:inline-block;width:64px;height:8px;background:#3a1020;border-radius:4px;vertical-align:middle">` +
            `<span style="display:block;width:${pct}%;height:100%;background:${pct > 30 ? "#e5484d" : "#ff7847"};border-radius:4px"></span></span> ` +
            `<span style="font-size:11px;color:#9aa7b8">${fmtNum(hp)}/${fmtNum(maxhp)}</span>`; };
        const distText = p => { if(!myPose || !p || p.zone !== myPose.zone ||
            p.x == null || myPose.x == null) return "";
          const dx = p.x - myPose.x, dz = p.z - myPose.z, d = Math.hypot(dx, dz);
          const arrows = ["→","↘","↓","↙","←","↖","↑","↗"];
          const a = arrows[Math.round(((Math.atan2(dz, dx) * 180 / Math.PI) + 360) % 360 / 45) % 8];
          return ` ${a} ${d < 10 ? d.toFixed(1) : Math.round(d)}m`; };
        const onlineByName = name => { for(const p of online.values()) if(p.name === name) return p;
          for(const [k, v] of presence) if(v.name === name && Date.now() - v.at < 90000)
            return { sid:k, name:v.name, zone:"", lobby:true };
          return null; };
        const totalUnread = () => Object.values(unread).reduce((a, b) => a + b, 0);
        const updateBadge = () => { const n = totalUnread() + (pendingInvite ? 1 : 0) +
          pendingFriendReqs.length + pendingTpReqs.length;
          try { frame.contentWindow.postMessage({ ls:1, k:"socialBadge", n }, "*"); } catch(e){} };

        // ----- 組隊 -----
        const partyBroadcast = () => { if(party && party.leaderSid === sid)
          sendBc({ g:"ls", k:"partyState", partyId:party.id, leaderSid:sid,
            members:party.members, dissolved:false }); };
        const inviteToParty = p => {
          if(!party){ party = { id:"p" + sid + Date.now().toString(36), leaderSid:sid,
            members:[{ sid, name:myName(), level:(myPose && myPose.level) || 1 }] }; }
          if(party.leaderSid !== sid){ frameToast("只有隊長可以邀請喔"); return; }
          if(party.members.length >= 6){ frameToast("隊伍滿了（最多 6 人）"); return; }
          if(party.members.some(m => m.sid === p.sid)){ frameToast("他已經在隊伍裡了"); return; }
          sendBc({ g:"ls", k:"partyInvite", to:p.sid, partyId:party.id });
          frameToast("已邀請 " + p.name + " 組隊"); scheduleRender(); };
        const leaveParty = () => { if(!party) return;
          if(party.leaderSid === sid)
            sendBc({ g:"ls", k:"partyState", partyId:party.id, leaderSid:sid, members:[], dissolved:true });
          else sendBc({ g:"ls", k:"partyLeave", to:party.leaderSid, partyId:party.id });
          party = null; scheduleRender(); };
        // ----- 世界BOSS -----
        const bossReward = (rank, dmg) => {
          const base = rank === 1 ? 50000 : rank === 2 ? 30000 : rank === 3 ? 20000 :
            rank <= 10 ? 10000 : 5000;
          return base + Math.min(20000, Math.floor(dmg / 100)); };
        const bossRankOf = (slot, dmg) => { let rank = 1;
          for(const e of bossBoard.values()) if(e.slot === slot && e.name !== myName() && e.dmg > dmg) rank++;
          return rank; };
        const bossBroadcast = force => { const ph = bossPhase(), ent = bossEntry(ph.slot);
          if(ent.dmg <= 0) return;
          if(!force && Date.now() - lastBossBcAt < 2000) return;
          lastBossBcAt = Date.now(); bossDirty = false;
          sendBc({ g:"ls", k:"bossDmg", slot:ph.slot, dmg:Math.floor(ent.dmg) }); };
        const claimBoss = async slot => { const ent = bossEntry(slot);
          if(ent.claimed || ent.dmg <= 0) return;
          const rank = bossRankOf(slot, ent.dmg), gold = bossReward(rank, ent.dmg);
          let sqlOk = null;
          try { const B = ctx.backend;
            if(B && B.lsBossClaim) sqlOk = await B.lsBossClaim(slot, Math.floor(ent.dmg));
          } catch(e){ sqlOk = null; }
          ent.claimed = true; saveBoss();
          if(sqlOk === false){ frameToast("這場世界BOSS獎勵已經領過囉"); scheduleRender(); return; }
          postFrame({ k:"grantGold", amount:gold });
          frameToast(`🏆 世界BOSS第 ${rank} 名，領到 ${fmtNum(gold)} 金幣！`);
          scheduleRender(); };
        const onOwnPoseBoss = m => { // pose dmg 累計差值，只算活動期＋喵影深淵內
          if(typeof m.dmg !== "number") return;
          const delta = lastOwnDmg == null ? 0 : (m.dmg >= lastOwnDmg ? m.dmg - lastOwnDmg : m.dmg);
          lastOwnDmg = m.dmg;
          const ph = bossPhase();
          if(delta > 0 && ph.active && m.zone === "meow_abyss"){
            bossEntry(ph.slot).dmg += delta; bossDirty = true; saveBoss(); bossBroadcast(false); } };
        // ----- 好友/私聊 -----
        const saveFriends = () => lsSet("meow-ls-friends", friends);
        const actuallyAddFriend = name => { if(friends.includes(name)) return false;
          friends.push(name); saveFriends();
          const B = ctx.backend; if(B && B.lsFriendsSync) B.lsFriendsSync(friends).catch(() => {});
          scheduleRender(); return true; };
        const addFriend = name => { name = String(name || "").trim().slice(0, 32);
          if(!name || name === myName()){ frameToast("名字不對喔"); return; }
          if(friends.includes(name)){ frameToast(name + " 已經是好友了"); return; }
          const p = onlineByName(name);
          if(!p){ frameToast(name + " 不在線，加好友需對方在線同意喔"); return; }
          if(Date.now() - (sentFriendReqs.get(name) || 0) < 60000){
            frameToast("已送出好友邀請給 " + name + "，等待對方同意"); return; }
          sentFriendReqs.set(name, Date.now());
          sendBc({ g:"ls", k:"friendReq", to:p.sid });
          frameToast("已送出好友邀請給 " + name + "，等待對方同意"); scheduleRender(); };
        // 傳送需對方同意：送請求，對方接受才真的傳（落點用對方接受當下座標）
        const requestTeleport = p => { if(!p) return;
          if(p.lobby || !p.zone){ frameToast(p.name + " 還在大廳/標題，進世界後才能傳送"); return; }
          if(!zoneUnlocked(p.zone)){
            frameToast(zoneName(p.zone) + " 尚未解鎖，無法傳送過去喔"); return; }
          if(Date.now() - (sentTpReqs.get(p.sid) || 0) < 60000){
            frameToast("已送出傳送請求給 " + p.name + "，等待對方同意"); return; }
          sentTpReqs.set(p.sid, Date.now());
          sendBc({ g:"ls", k:"tpReq", to:p.sid });
          frameToast("已送出傳送請求給 " + p.name + "，等待對方同意"); closePanel(); };
        const removeFriend = name => { friends = friends.filter(f => f !== name); saveFriends();
          const B = ctx.backend; if(B && B.lsFriendsSync) B.lsFriendsSync(null, name).catch(() => {});
          if(chatWith === name) chatWith = null; scheduleRender(); };
        const pushChat = (name, from, text, at) => {
          if(!chats[name]) chats[name] = [];
          chats[name].push({ from, text:String(text).slice(0, 500), at:at || Date.now() });
          if(chats[name].length > 50) chats[name] = chats[name].slice(-50);
          lsSet("meow-ls-chats", chats); };
        const sendDm = async (name, text) => { text = String(text || "").trim().slice(0, 500);
          if(!text) return;
          pushChat(name, "me", text);
          const p = onlineByName(name);
          if(p) sendBc({ g:"ls", k:"dm", to:p.sid, text });
          else { let ok = null;
            try { const B = ctx.backend;
              if(B && B.lsMsgSend) ok = await B.lsMsgSend(name, myName(), text);
            } catch(e){}
            if(ok !== true) frameToast("對方離線，訊息先存在本機（登入暗黑錄帳號＋跑 update_208 後才能離線送達）"); }
          scheduleRender(); };
        const pullOfflineMsgs = async () => { try {
          const B = ctx.backend;
          if(!B || !B.lsMsgList || !charNameCache) return;
          const rows = await B.lsMsgList(charNameCache);
          let changed = false;
          for(const r of rows || []){ if(seenMsgIds.includes(r.id)) continue;
            seenMsgIds.push(r.id); changed = true;
            if(r.from_name === myName()) continue;
            pushChat(r.from_name, r.from_name, r.body, Date.parse(r.created_at) || Date.now());
            if(!(socOpen && socTab === "friends" && chatWith === r.from_name))
              unread[r.from_name] = (unread[r.from_name] || 0) + 1; }
          if(seenMsgIds.length > 300) seenMsgIds = seenMsgIds.slice(-300);
          if(changed){ lsSet("meow-ls-msg-seen", seenMsgIds); updateBadge(); scheduleRender(); }
        } catch(e){} };
        const syncFriendsCloud = async () => { try {
          const B = ctx.backend; if(!B || !B.lsFriendsSync) return;
          const list = await B.lsFriendsSync(friends);
          if(Array.isArray(list)){ let changed = false;
            for(const n of list) if(n && !friends.includes(n)){ friends.push(n); changed = true; }
            if(changed){ saveFriends(); scheduleRender(); } }
        } catch(e){} };
        // ----- 副本房 -----
        const roomBroadcast = () => { if(myRoom && myRoom.hostSid === sid){
          lastRoomBcAt = Date.now();
          sendBc({ g:"ls", k:"roomInfo", room:Object.assign({}, myRoom, { at:Date.now() }) }); } };
        const createRoom = diff => { if(myRoom){ frameToast("你已經在一個房間裡了"); return; }
          const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
          let id = ""; for(let i = 0; i < 6; i++) id += chars[Math.floor(Math.random() * chars.length)];
          myRoom = { id, hostSid:sid, hostName:myName(), diff:DIFFS[diff] ? diff : "普通",
            members:[{ sid, name:myName() }], open:true };
          rooms.set(id, Object.assign({}, myRoom, { at:Date.now() }));
          roomBroadcast(); scheduleRender(); };
        const leaveRoom = () => { if(!myRoom) return;
          if(myRoom.hostSid === sid){ sendBc({ g:"ls", k:"roomClose", roomId:myRoom.id });
            rooms.delete(myRoom.id); }
          else sendBc({ g:"ls", k:"roomLeave", to:myRoom.hostSid, roomId:myRoom.id });
          myRoom = null; scheduleRender(); };
        const applyDungeonEvent = diff => { const mult = DIFFS[diff] || 1.5;
          lsDungeonUntil = Date.now() + 1800000;
          lsSet("meow-ls-event", { xp:mult, gold:mult, drop:mult,
            name:"副本房・" + diff, until:lsDungeonUntil }); };
        const endDungeonEvent = () => { lsDungeonUntil = 0; fetchLsConfig(); scheduleRender(); };
        const startRoom = () => { if(!myRoom || myRoom.hostSid !== sid) return;
          sendBc({ g:"ls", k:"roomStart", roomId:myRoom.id, diff:myRoom.diff,
            members:myRoom.members.map(m => m.sid) });
          sendBc({ g:"ls", k:"roomClose", roomId:myRoom.id });
          rooms.delete(myRoom.id);
          const diff = myRoom.diff; myRoom = null;
          applyDungeonEvent(diff); teleportTo("meow_abyss");
          frameToast(`⚔️ 副本開始（${diff}）：經驗/金幣/掉寶 ×${DIFFS[diff]}，30 分鐘`);
          scheduleRender(); };

        // ----- 廣播分流（recv 呼叫；回傳 true = 社交封包，不轉發 iframe） -----
        const socialRecv = p => {
          const targeted = p.to && p.to !== sid;
          switch(p.k){
            case "pose": { const isNew = !online.has(p.sid || p.from);
              online.set(p.sid || p.from, { sid:p.sid || p.from, from:p.from,
              name:p.name || "喵友", zone:p.zone, x:p.x, z:p.z, level:p.level,
              hp:p.hp, maxhp:p.maxhp, mount:p.mount || null, skin:p.skin || null,
              title:p.title || null,
              at:Date.now() });
              presence.set(p.sid || p.from, { name:p.name || "喵友", at:Date.now() });
              if(isNew) pushOnlineNames();
              scheduleRender(); return false; } // pose 照舊轉發 iframe
            case "presence": { const isNew = !presence.has(p.sid || p.from);
              presence.set(p.sid || p.from,
                { name:p.name || "喵友", at:Date.now() });
              if(isNew){ pushOnlineNames(); scheduleRender(); } return true; }
            case "hello": presence.set(p.sid || p.from,
                { name:p.name || "喵友", at:Date.now() });
              pushOnlineNames();
              sendBc({ g:"ls", k:"presence" }); // 回報自己在線，讓新人天梯亮綠點
              // 新人進來立刻看得到我：把自己最後座標重播一次，不等下一幀 pose
              if(lastOwnPose) sendBc(Object.assign({ g:"ls", k:"pose" }, lastOwnPose));
              if(party && party.leaderSid === sid) partyBroadcast();
              return false;
            case "bye": online.delete(p.sid || p.from);
              presence.delete(p.sid || p.from); pushOnlineNames(); scheduleRender(); return false;
            case "fx": return false;
            case "partyInvite": if(targeted) return true;
              pendingInvite = { partyId:p.partyId, leaderSid:p.sid, leaderName:p.name, at:Date.now() };
              updateBadge(); renderInviteBar(); return true;
            case "partyReply": if(targeted) return true;
              if(party && party.leaderSid === sid && party.id === p.partyId){
                if(p.accept){ if(!party.members.some(m => m.sid === p.sid) && party.members.length < 6)
                    party.members.push({ sid:p.sid, name:p.name, level:p.level || 1 });
                  frameToast(p.name + " 加入隊伍了 🎉"); }
                else frameToast(p.name + " 婉拒了組隊邀請");
                partyBroadcast(); scheduleRender(); }
              return true;
            case "partyState": if(party && party.id === p.partyId){
                if(p.dissolved){ party = null; frameToast("隊伍已解散"); }
                else party = { id:p.partyId, leaderSid:p.leaderSid, members:p.members || [] };
                scheduleRender(); }
              return true;
            case "partyLeave": if(targeted) return true;
              if(party && party.leaderSid === sid && party.id === p.partyId){
                party.members = party.members.filter(m => m.sid !== p.sid);
                partyBroadcast(); scheduleRender(); }
              return true;
            case "bossDmg": return true; case "bossDmgOff": if(typeof p.slot === "number" && p.name)
                bossBoard.set(p.slot + ":" + p.name,
                  { slot:p.slot, name:p.name, dmg:+p.dmg || 0, at:Date.now() });
              scheduleRender(); return true;
            case "friendReq": if(targeted) return true;
              if(friends.includes(p.name)) // 已是好友直接回同意（對方可能換裝置沒名單）
                sendBc({ g:"ls", k:"friendReply", to:p.sid, accept:true });
              else if(!pendingFriendReqs.some(r => r.sid === p.sid)){
                pendingFriendReqs.push({ sid:p.sid, name:p.name, at:Date.now() });
                updateBadge(); renderInviteBar();
                frameToast("💌 " + p.name + " 想加你好友"); }
              return true;
            case "friendReply": if(targeted) return true;
              sentFriendReqs.delete(p.name);
              if(p.accept){ actuallyAddFriend(p.name);
                frameToast("🎉 " + p.name + " 同意了，已加好友"); }
              else frameToast(p.name + " 婉拒了好友邀請");
              scheduleRender(); return true;
            case "tpReq": if(targeted) return true;
              if(!pendingTpReqs.some(r => r.sid === p.sid)){
                pendingTpReqs.push({ sid:p.sid, name:p.name, at:Date.now() });
                updateBadge(); renderInviteBar();
                frameToast("🌀 " + p.name + " 想傳送到你身邊"); }
              return true;
            case "tpReply": if(targeted) return true;
              sentTpReqs.delete(p.sid);
              if(p.accept && p.zone){
                if(!zoneUnlocked(p.zone))
                  frameToast(zoneName(p.zone) + " 尚未解鎖，無法傳送過去喔");
                else { teleportTo(p.zone, (p.x || 0) + 1.5, (p.z || 0) + 1.5, true);
                  frameToast("傳送到 " + p.name + " 身邊"); closePanel(); } }
              else frameToast(p.name + " 婉拒了傳送請求");
              return true;
            case "dm": if(targeted) return true;
              pushChat(p.name, p.name, p.text || "");
              if(!(socOpen && socTab === "friends" && chatWith === p.name)){
                unread[p.name] = (unread[p.name] || 0) + 1; updateBadge();
                frameToast("💬 " + p.name + "：" + String(p.text || "").slice(0, 40)); }
              scheduleRender(); return true;
            case "roomInfo": return true; case "roomInfoOff": if(p.room && p.room.id){
                rooms.set(p.room.id, Object.assign({}, p.room, { at:Date.now() }));
                if(myRoom && myRoom.id === p.room.id && myRoom.hostSid !== sid) myRoom = p.room;
                else if(!myRoom && (p.room.members || []).some(m => m.sid === sid)) myRoom = p.room;
                scheduleRender(); }
              return true;
            case "roomQuery": return true; case "roomQueryOff": if(myRoom && myRoom.hostSid === sid) roomBroadcast(); return true;
            case "roomJoin": break; case "roomJoinOff": if(targeted) return true;
              if(myRoom && myRoom.hostSid === sid && myRoom.id === p.roomId && myRoom.open){
                if(myRoom.members.length >= 6)
                  sendBc({ g:"ls", k:"roomReply", to:p.sid, roomId:p.roomId, ok:false, msg:"房間滿了" });
                else { if(!myRoom.members.some(m => m.sid === p.sid))
                    myRoom.members.push({ sid:p.sid, name:p.name });
                  rooms.set(myRoom.id, Object.assign({}, myRoom, { at:Date.now() }));
                  roomBroadcast(); scheduleRender(); } }
              return true;
            case "roomReply": return true; case "roomReplyOff": if(targeted) return true;
              if(!p.ok) frameToast(p.msg || "加入房間失敗"); return true;
            case "roomLeave": break; case "roomLeaveOff": if(targeted) return true;
              if(myRoom && myRoom.hostSid === sid && myRoom.id === p.roomId){
                myRoom.members = myRoom.members.filter(m => m.sid !== p.sid);
                rooms.set(myRoom.id, Object.assign({}, myRoom, { at:Date.now() }));
                roomBroadcast(); scheduleRender(); }
              return true;
            case "roomClose": return true; case "roomCloseOff": rooms.delete(p.roomId);
              if(myRoom && myRoom.id === p.roomId && myRoom.hostSid !== sid){
                myRoom = null; frameToast("副本房已關閉"); }
              scheduleRender(); return true;
            case "roomStart": break; case "roomStartOff": if((p.members || []).includes(sid)){
                if(myRoom && myRoom.id === p.roomId) myRoom = null;
                rooms.delete(p.roomId);
                applyDungeonEvent(p.diff); teleportTo("meow_abyss");
                frameToast(`⚔️ 副本開始（${p.diff}）：經驗/金幣/掉寶 ×${DIFFS[p.diff] || 1.5}，30 分鐘`);
                scheduleRender(); }
              return true;
            default: return true; // 未知社交封包不轉發 iframe
          } };
        const socialOnOwnPose = m => { myPose = { zone:m.zone, x:m.x, z:m.z, level:m.level,
            hp:m.hp, maxhp:m.maxhp };
          if(Array.isArray(m.zones)) myZones = m.zones;
          if(mountState.on && !mountSent){ mountSent = true; sendMount(true); }
          };

        // ----- 面板渲染 -----
        function scheduleRender(){ if(!socOpen || renderTimer) return;
          renderTimer = setTimeout(() => { renderTimer = null; renderPanel(); }, 700); }
        const playerRow = (p, extraBtns) => `<div style="${rowSt}">
          <div style="flex:1;min-width:0"><b>${esc(p.name)}</b>${p.title ? ` ${titleHtml(p.title)}` : ""}${p.mount ? " " + mountIcon(p.mount) : ""}
            <span style="color:#9aa7b8;font-size:12px">${p.level ? "Lv." + p.level + "・" : ""}${p.zone ? esc(zoneName(p.zone)) : "大廳/標題中"}${esc(distText(p))}</span>
            <div>${hpBar(p.hp, p.maxhp)}</div></div>${extraBtns || ""}</div>`;
        function renderParty(){ let h = "";
          if(party){ h += `<div style="font-weight:bold;margin:4px 0">我的隊伍（${party.members.length}/6）` +
              `${party.leaderSid === sid ? "・你是隊長" : ""}</div>`;
            for(const m of party.members){ const p = m.sid === sid
                ? { name:myName() + "（我）", zone:myPose && myPose.zone, level:(myPose && myPose.level) || m.level,
                    hp:myPose && myPose.hp, maxhp:myPose && myPose.maxhp,
                    mount:mountState.on ? mountState.id : null, title:achState.title || null }
                : (online.get(m.sid) || { name:m.name, level:m.level, zone:"" });
              h += playerRow(p, m.sid !== sid && online.get(m.sid)
                ? `<button data-act="tp" data-arg="${esc(m.sid)}" style="${btnSt}">傳送</button>` : ""); }
            h += `<button data-act="partyLeave" style="${btnSt};margin:6px 0">` +
              `${party.leaderSid === sid ? "解散隊伍" : "離開隊伍"}</button>`; }
          else h += `<div style="color:#9aa7b8;margin:4px 0">還沒組隊，從下面在線玩家邀請吧</div>`;
          // 線上偵測：大廳/標題玩家只有 presence 沒有 pose，以前不算在線、
          // 名單看不到也邀請不到。合併顯示（沒座標就不給傳送）。
          const lobbyOnly = [...presence.entries()]
            .filter(([k, v]) => !online.has(k) && Date.now() - v.at < 90000)
            .map(([k, v]) => ({ sid:k, name:v.name, zone:"", lobby:true }));
          const allOnline = [...online.values(), ...lobbyOnly];
          h += `<div style="font-weight:bold;margin:10px 0 2px">在線玩家（${allOnline.length}）</div>`;
          if(!allOnline.length) h += `<div style="color:#9aa7b8">目前沒有其他玩家在線</div>`;
          for(const p of allOnline)
            h += playerRow(p,
              `<button data-act="invite" data-arg="${esc(p.sid)}" style="${btnSt}">邀請</button>` +
              `<button data-act="addFriend" data-arg="${esc(p.name)}" style="${btnSt}">加好友</button>` +
              (p.lobby ? "" : `<button data-act="tp" data-arg="${esc(p.sid)}" style="${btnSt}">傳送</button>`));
          return h; }
        function renderFriends(){
          if(chatWith){ const list = chats[chatWith] || [];
            let h = `<button data-act="chatBack" style="${btnSt}">← 好友列表</button>
              <b style="margin-left:8px">💬 ${esc(chatWith)}</b>
              <div id="lsChatBox" style="max-height:300px;overflow-y:auto;margin:8px 0">`;
            if(!list.length) h += `<div style="color:#9aa7b8">還沒有訊息，打聲招呼吧</div>`;
            for(const c of list) h += `<div style="text-align:${c.from === "me" ? "right" : "left"};margin:4px 0">
              <span style="display:inline-block;max-width:85%;padding:6px 10px;border-radius:12px;` +
              `background:${c.from === "me" ? "#2a3a52" : "#141a26"};word-break:break-word">${esc(c.text)}</span></div>`;
            h += `</div><div style="display:flex;gap:6px">
              <input id="lsChatInput" style="${inputSt}" maxlength="500" placeholder="輸入訊息…">
              <button data-act="chatSend" style="${btnGold}">送出</button></div>
              <div style="color:#8d81b5;font-size:12px;margin-top:4px">對方在線即時送達；離線會存進信箱（需登入暗黑錄帳號）</div>`;
            return h; }
          let h = `<div style="display:flex;gap:6px;margin-bottom:6px">
            <input id="lsFriendInput" style="${inputSt}" maxlength="32" placeholder="輸入角色名加好友">
            <button data-act="friendAddInput" style="${btnGold}">加好友</button></div>`;
          if(!friends.length) h += `<div style="color:#9aa7b8">還沒有好友，從組隊頁的在線玩家加，或輸入角色名</div>`;
          for(const name of friends){ const p = onlineByName(name);
            h += `<div style="${rowSt}"><div style="flex:1;min-width:0">
              <b>${esc(name)}</b>${p && p.title ? ` ${titleHtml(p.title)}` : ""}${p && p.mount ? " " + mountIcon(p.mount) : ""}
              ${unread[name] ? `<span style="background:#e5484d;color:#fff;border-radius:999px;padding:0 6px;font-size:11px">${unread[name]}</span>` : ""}
              <div style="color:#9aa7b8;font-size:12px">${p
                ? `🟢 在線・Lv.${p.level || "?"}・${esc(zoneName(p.zone))}${esc(distText(p))}`
                : "⚪ 離線"}</div></div>
              ${p ? `<button data-act="tpFriend" data-arg="${esc(name)}" style="${btnSt}">傳送</button>` : ""}
              <button data-act="chat" data-arg="${esc(name)}" style="${btnSt}">私聊</button>
              <button data-act="removeFriend" data-arg="${esc(name)}" style="${btnSt}">移除</button></div>`; }
          return h; }
        function renderRooms(){ let h = "";
          if(lsDungeonUntil > Date.now())
            h += `<div style="background:#241a05;border:1px solid #a8791a;border-radius:8px;padding:8px;margin-bottom:8px">
              ⚔️ 副本加成進行中（到 ${new Date(lsDungeonUntil).toTimeString().slice(0, 5)}）
              <button data-act="roomEndEvent" style="${btnSt};margin-left:6px">結束加成</button></div>`;
          if(myRoom){ h += `<div style="font-weight:bold">房間 ${esc(myRoom.id)}・${esc(myRoom.diff)}` +
              `（經驗/金幣/掉寶 ×${DIFFS[myRoom.diff] || 1.5}）</div>
              <div style="color:#9aa7b8;font-size:12px">房主 ${esc(myRoom.hostName)}，把房號給朋友加入</div>`;
            for(const m of myRoom.members)
              h += `<div style="${rowSt}"><b>${esc(m.name)}</b>${m.sid === myRoom.hostSid ? " 👑" : ""}${m.sid === sid ? "（我）" : ""}</div>`;
            h += `<div style="display:flex;gap:6px;margin-top:8px">`;
            if(myRoom.hostSid === sid)
              h += `<button data-act="roomStart" style="${btnGold};flex:1">開始副本（全員傳送喵影深淵）</button>`;
            h += `<button data-act="roomLeave" style="${btnSt}">${myRoom.hostSid === sid ? "關閉房間" : "離開房間"}</button></div>`;
            return h; }
          h += `<div style="display:flex;gap:6px;align-items:center;margin-bottom:8px">
            <select id="lsRoomDiff" style="${inputSt};flex:0 0 110px">
              <option>普通</option><option>困難</option><option>地獄</option></select>
            <button data-act="roomCreate" style="${btnGold}">建立房間</button>
            <button data-act="roomRefresh" style="${btnSt}">重新整理</button></div>
            <div style="color:#9aa7b8;font-size:12px;margin-bottom:6px">普通 ×1.5／困難 ×2／地獄 ×3（經驗・金幣・掉寶，30 分鐘；會暫時蓋過後台活動，結束自動還原）</div>
            <div style="font-weight:bold;margin:6px 0 2px">開放中的房間</div>`;
          const open = [...rooms.values()].filter(r => r.open && r.hostSid !== sid);
          if(!open.length) h += `<div style="color:#9aa7b8">目前沒有開放的房間，自己開一間吧</div>`;
          for(const r of open)
            h += `<div style="${rowSt}"><div style="flex:1"><b>${esc(r.id)}</b>・${esc(r.diff)}
              <div style="color:#9aa7b8;font-size:12px">房主 ${esc(r.hostName)}・${(r.members || []).length}/6 人</div></div>
              <button data-act="roomJoin" data-arg="${esc(r.id)}" style="${btnSt}">加入</button></div>`;
          return h; }
        function renderBoss(){ const ph = bossPhase(), ent = bossEntry(ph.slot);
          const mm = Math.floor(ph.remainMs / 60000), ss = Math.floor(ph.remainMs % 60000 / 1000);
          const cd = (mm >= 60 ? Math.floor(mm / 60) + " 小時 " + (mm % 60) + " 分" :
            mm + ":" + String(ss).padStart(2, "0"));
          let h = `<button data-act="abyss" style="${btnGold};width:100%;padding:10px;font-size:16px">
            🌌 前往喵影深淵</button>
            <div style="color:#9aa7b8;font-size:12px;margin:4px 0 10px">新地圖・建議 Lv.60 以上，裡面有 BOSS 等你挑戰</div>
            <div style="font-weight:bold;font-size:15px">👹 世界BOSS</div>
            <div id="lsBossCd" style="margin:4px 0">${ph.active
              ? `🔥 活動進行中，剩 ${cd}` : `下一場倒數 ${cd}（每 2 小時一場，活動 30 分鐘）`}</div>
            <div style="color:#9aa7b8;font-size:13px">活動期間在喵影深淵打怪的傷害算貢獻，依名次領金幣
            （第1名 5萬／第2名 3萬／第3名 2萬／4-10名 1萬／其他 5千，另加貢獻加成最多 2萬）。
            非活動期也能進地圖打，只是沒有排行獎勵。貢獻達 50 萬可提前領獎。</div>
            <div style="margin:8px 0">我的貢獻：<b>${fmtNum(ent.dmg)}</b>${ent.dmg > 0
              ? `（目前第 ${bossRankOf(ph.slot, ent.dmg)} 名）` : ""}</div>`;
          const canClaim = ent.dmg > 0 && !ent.claimed && (!ph.active || ent.dmg >= 500000);
          if(ent.claimed) h += `<div style="color:#8d81b5">本場獎勵已領取 ✓</div>`;
          else if(canClaim) h += `<button data-act="bossClaim" data-arg="${ph.slot}" style="${btnGold}">領取獎勵金幣</button>`;
          else if(ent.dmg > 0) h += `<div style="color:#8d81b5">活動結束後（或貢獻達 50 萬）可領獎</div>`;
          // 上一場未領
          const prev = bossStore[ph.slot - 1];
          if(prev && prev.dmg > 0 && !prev.claimed)
            h += `<div style="margin-top:8px">上一場貢獻 ${fmtNum(prev.dmg)}
              <button data-act="bossClaim" data-arg="${ph.slot - 1}" style="${btnGold};margin-left:6px">領上一場獎勵</button></div>`;
          const board = [...bossBoard.values()].filter(e => e.slot === ph.slot);
          if(ent.dmg > 0 && !board.some(e => e.name === myName()))
            board.push({ name:myName(), dmg:ent.dmg });
          board.sort((a, b) => b.dmg - a.dmg);
          h += `<div style="font-weight:bold;margin:12px 0 2px">貢獻排行（前 10）</div>`;
          if(!board.length) h += `<div style="color:#9aa7b8">還沒有人貢獻，活動開始後進喵影深淵開打吧</div>`;
          board.slice(0, 10).forEach((e, i) => {
            h += `<div style="${rowSt}"><span style="width:28px">${["🥇","🥈","🥉"][i] || (i + 1) + "."}</span>
              <b style="flex:1">${esc(e.name)}${e.name === myName() ? "（我）" : ""}</b>
              <span>${fmtNum(e.dmg)}</span></div>`; });
          return h; }
        function renderMount(){ let h = `<div style="color:#9aa7b8;margin-bottom:8px">
            上馬後角色騎在坐騎上移動，速度 +45%，其他玩家也看得到</div>`;
          for(const m of MOUNTS){ const sel = mountState.id === m.id;
            h += `<div style="${rowSt};${sel ? "background:rgba(232,184,102,.10);border-radius:4px" : ""}">
              <span style="font-size:28px">${m.icon}</span>
              <b style="flex:1">${m.name}${sel && mountState.on ? "（騎乘中）" : ""}</b>
              <button data-act="mountPick" data-arg="${m.id}" style="${sel ? btnGold : btnSt}">
              ${sel ? (mountState.on ? "下馬" : "上馬") : "選這隻上馬"}</button></div>`; }
          return h; }
        function renderSkin(){
          let h = `<div style="color:#9aa7b8;margin-bottom:8px">
            套用武器外觀，不新增武器裝備、不改數值，其他玩家也看得到</div>`;
          h += `<div style="${rowSt};${!skinState.on ? "background:rgba(232,184,102,.10);border-radius:4px" : ""}">
            <span style="font-size:28px">⚔️</span>
            <div style="flex:1;min-width:0"><b>原本武器</b>
            <div style="color:#9aa7b8;font-size:12px">照裝備的武器外觀顯示</div></div>
            <button data-act="skinPick" data-arg="none" style="${!skinState.on ? btnGold : btnSt}">
            ${!skinState.on ? "使用中" : "換回原本"}</button></div>`;
          for(const sk of SKINS){ const sel = skinState.on && skinState.id === sk.id;
            h += `<div style="${rowSt};${sel ? "background:linear-gradient(90deg,${sk.pri}44,transparent);border:1px solid ${sk.pri};border-radius:6px" : ""}">
              ${thumbImg(sk.id, sk.pri)}
              <div style="flex:1;min-width:0"><b style="color:#e9d5ff">${sk.name}</b>${sel ? "（使用中）" : ""}
              <div style="color:#b7a8d8;font-size:12px">${sk.desc}</div></div>
              <button data-act="skinPick" data-arg="${sk.id}" style="${sel ? btnGold : btnSt}">
              ${sel ? "卸下" : "套用"}</button></div>`; }
          h += `<div style="margin:12px 0 6px;color:#f3d9a4;letter-spacing:.15em">🪽 翅膀</div>`;
          for(const wg of WINGS){ const sel = wingState.on && wingState.id === wg.id;
            h += `<div style="${rowSt};${sel ? `background:linear-gradient(90deg,${wg.pri}44,transparent);border:1px solid ${wg.pri};border-radius:6px` : ""}">
              <img alt="" src="${wg.thumb}" style="width:54px;height:54px;object-fit:cover;border-radius:6px;border:1px solid ${wg.pri};box-shadow:0 0 8px ${wg.pri}66;flex:none">
              <div style="flex:1;min-width:0"><b style="color:#e9d5ff">${wg.name}</b>${sel ? "（使用中）" : ""}
              <div style="color:#b7a8d8;font-size:12px">${wg.desc}</div></div>
              <button data-act="wingPick" data-arg="${wg.id}" style="${sel ? btnGold : btnSt}">
              ${sel ? "卸下" : "套用"}</button></div>`; }
          return h; }
        function renderAch(){ const m = achCheck();
          const done = ACHS.filter(a => achState.unlocked[a.id]).length;
          const cur = myTitle();
          let h = `<div style="color:#9aa7b8;margin-bottom:8px">完成成就解鎖稱號，裝備後其他玩家在組隊/好友名單看得到（不改數值）</div>
            <div style="font-weight:bold;margin-bottom:8px">已解鎖 ${done}/${ACHS.length}` +
            (cur ? `・目前稱號：${titleHtml(cur.id, 15)}
              <button data-act="titlePick" data-arg="none" style="${btnSt};margin-left:6px">卸下稱號</button>`
              : "・還沒裝備稱號") + `</div>`;
          for(const a of ACHS){ const un = !!achState.unlocked[a.id];
            const cur2 = Math.min(m[a.metric] || 0, a.goal);
            const pct = Math.round(cur2 / a.goal * 100);
            const equipped = cur && cur.id === a.id;
            h += `<div style="${rowSt};${equipped ? "background:rgba(232,184,102,.12);border:1px solid #e8b866;border-radius:6px" : ""}${un ? "" : ";opacity:.62"}">
              <div style="flex:1;min-width:0"><b style="color:${un ? a.color : "#9aa7b8"};font-size:15px;text-shadow:0 1px 3px rgba(0,0,0,.85)">${a.title}</b>${equipped ? "（裝備中）" : ""}
              <div style="color:#9aa7b8;font-size:12px">${a.desc}・${fmtNum(cur2)}/${fmtNum(a.goal)}</div>
              <div style="height:6px;background:#232a3a;border-radius:3px;margin-top:3px">
                <div style="height:100%;width:${pct}%;background:${un ? "#e8b866" : "#5a6e8a"};border-radius:3px"></div></div></div>
              ${un ? `<button data-act="titlePick" data-arg="${a.id}" style="${equipped ? btnGold : btnSt}">${equipped ? "卸下" : "裝備"}</button>` : ""}
              </div>`; }
          return h; }
        function renderPanel(){ if(!socOpen) return;
          const tabs = [["party","組隊"],["friends","好友" + (totalUnread() ? " 🔴" : "")],
            ["mount","坐騎"],["skin","外觀"],["ach","成就"]];
          const tabsHtml = tabs.map(([k, label]) =>
            `<button data-act="tab" data-arg="${k}" style="flex:1;padding:7px 2px;border:0;cursor:pointer;` +
            `border-radius:4px 4px 0 0;font-size:14px;letter-spacing:.12em;background:${socTab === k ? "rgba(232,184,102,.14)" : "transparent"};` +
            `color:${socTab === k ? "#f3d9a4" : "#9aa7b8"};border-bottom:2px solid ${socTab === k ? "#e8b866" : "transparent"}">${label}</button>`).join("");
          const bodyHtml = socTab === "party" ? renderParty() :
            socTab === "friends" ? renderFriends() :
            socTab === "skin" ? renderSkin() :
            socTab === "ach" ? renderAch() : renderMount();
          // 社交介面在遊戲內（iframe）：全螢幕也看得到；外層面板不再顯示
          postFrame({ k:"socialHtml", open:true, html:
            `<div style="display:flex;align-items:center;padding:8px 12px 0">
              <b style="flex:1;font-family:Cinzel,Georgia,serif;letter-spacing:.22em;color:#f3d9a4">❖ 社交</b>
              <button data-act="close" style="${btnSt}">✕ 關閉</button></div>
            <div style="display:flex;gap:2px;padding:6px 8px 0">${tabsHtml}</div>
            <div id="lsSocBody" style="overflow-y:auto;min-height:0;padding:10px 12px;font-size:14px">${bodyHtml}</div>` });
          updateBadge(); }
        function renderInviteBar(){
          let html = "";
          if(pendingInvite) html =
            `👥 <b>${esc(pendingInvite.leaderName)}</b> 邀請你組隊
            <button data-act="inviteAccept" style="${btnGold};margin-left:8px">接受</button>
            <button data-act="inviteDecline" style="${btnSt};margin-left:4px">拒絕</button>`;
          else if(pendingFriendReqs.length) html =
            `💌 <b>${esc(pendingFriendReqs[0].name)}</b> 想加你好友${pendingFriendReqs.length > 1 ? `（還有 ${pendingFriendReqs.length - 1} 個邀請）` : ""}
            <button data-act="friendAccept" style="${btnGold};margin-left:8px">接受</button>
            <button data-act="friendDecline" style="${btnSt};margin-left:4px">拒絕</button>`;
          else if(pendingTpReqs.length) html =
            `🌀 <b>${esc(pendingTpReqs[0].name)}</b> 想傳送到你身邊${pendingTpReqs.length > 1 ? `（還有 ${pendingTpReqs.length - 1} 個請求）` : ""}
            <button data-act="tpAccept" style="${btnGold};margin-left:8px">接受</button>
            <button data-act="tpDecline" style="${btnSt};margin-left:4px">拒絕</button>`;
          postFrame({ k:"inviteHtml", html }); }
        const openPanel = tab => { socOpen = true; if(tab) socTab = tab;
          pullOfflineMsgs(); syncFriendsCloud(); renderPanel(); };
        const closePanel = () => { socOpen = false;
          postFrame({ k:"socialHtml", open:false, html:"" }); };
        function socAction(act, arg){ const p = online.get(arg) ||
          (presence.has(arg) ? { sid:arg, name:presence.get(arg).name } : null);
          switch(act){
            case "tab": socTab = arg; if(arg !== "friends") chatWith = null; renderPanel(); break;
            case "close": closePanel(); break;
            case "invite": if(p) inviteToParty(p); break;
            case "addFriend": addFriend(arg); break;
            case "removeFriend": removeFriend(arg); break;
            case "friendAddInput": addFriend(socInputs.lsFriendInput || ""); socInputs.lsFriendInput = ""; break;
            case "tp": if(p) requestTeleport(p); break;
            case "tpFriend": { const f = onlineByName(arg);
              if(f) requestTeleport(f);
              else frameToast(arg + " 不在線，無法傳送"); } break;
            case "friendAccept": { const r = pendingFriendReqs.shift();
              if(r){ actuallyAddFriend(r.name);
                sendBc({ g:"ls", k:"friendReply", to:r.sid, accept:true });
                frameToast("🎉 已加好友：" + r.name); }
              updateBadge(); renderInviteBar(); scheduleRender(); } break;
            case "friendDecline": { const r = pendingFriendReqs.shift();
              if(r) sendBc({ g:"ls", k:"friendReply", to:r.sid, accept:false });
              updateBadge(); renderInviteBar(); } break;
            case "tpAccept": { const r = pendingTpReqs.shift();
              if(r){ if(myPose && myPose.zone)
                  sendBc({ g:"ls", k:"tpReply", to:r.sid, accept:true,
                    zone:myPose.zone, x:myPose.x, z:myPose.z });
                else { sendBc({ g:"ls", k:"tpReply", to:r.sid, accept:false });
                  frameToast("你還沒進世界，無法讓對方傳送過來"); } }
              updateBadge(); renderInviteBar(); } break;
            case "tpDecline": { const r = pendingTpReqs.shift();
              if(r) sendBc({ g:"ls", k:"tpReply", to:r.sid, accept:false });
              updateBadge(); renderInviteBar(); } break;
            case "chat": chatWith = arg; unread[arg] = 0; updateBadge(); renderPanel(); break;
            case "chatBack": chatWith = null; renderPanel(); break;
            case "chatSend": if(chatWith){ const t = socInputs.lsChatInput || "";
              socInputs.lsChatInput = ""; sendDm(chatWith, t); } break;
            case "partyLeave": leaveParty(); break;
            case "inviteAccept": if(pendingInvite){ party = { id:pendingInvite.partyId,
                leaderSid:pendingInvite.leaderSid, members:[] };
              sendBc({ g:"ls", k:"partyReply", to:pendingInvite.leaderSid,
                partyId:pendingInvite.partyId, accept:true,
                level:(myPose && myPose.level) || 1 });
              pendingInvite = null; updateBadge(); renderInviteBar();
              frameToast("已加入隊伍 🎉"); socTab = "party"; openPanel("party"); } break;
            case "inviteDecline": if(pendingInvite){
              sendBc({ g:"ls", k:"partyReply", to:pendingInvite.leaderSid,
                partyId:pendingInvite.partyId, accept:false });
              pendingInvite = null; updateBadge(); renderInviteBar(); } break;
            case "abyss": teleportTo("meow_abyss");
              frameToast("🌌 前往喵影深淵（建議 Lv.60）"); closePanel(); break;
            case "bossClaim": break; break;
            case "mountPick": if(mountState.id === arg) mountState.on = !mountState.on;
              else mountState = { id:arg, on:true };
              lsSet("meow-ls-mount", mountState); mountSent = true; sendMount();
              frameToast(mountState.on
                ? mountIcon(mountState.id) + " 上馬！移速 +45%" : "已下馬");
              renderPanel(); break;
            case "skinPick": if(arg === "none") skinState = { id:skinState.id, on:false };
              else if(skinState.on && skinState.id === arg) skinState = { id:arg, on:false };
              else skinState = { id:arg, on:true };
              lsSet("meow-ls-skin", skinState); sendSkin(); syncLadder(collectSave()); renderPanel(); break;
            case "wingPick": if(!WINGS.some(x => x.id === arg)) break;
              wingState = (wingState.on && wingState.id === arg)
                ? { id:arg, on:false } : { id:arg, on:true };
              lsSet("meow-ls-wing", wingState); sendWing(); syncLadder(collectSave()); renderPanel(); break;
            case "titlePick": achCheck();
              if(arg === "none" || achState.title === arg) achState.title = null;
              else if(achById(arg) && achState.unlocked[arg]) achState.title = arg;
              else break;
              lsSet("meow-ls-ach", achState);
              try { if(achState.title) localStorage.setItem("meow-ls-title-id", achState.title);
                else localStorage.removeItem("meow-ls-title-id"); } catch(e){}
              syncLadder(collectSave());
              frameToast(achState.title ? `稱號裝備：${titleText(achState.title)}` : "已卸下稱號");
              renderPanel(); break;
            case "roomCreate": break; break;
            case "roomRefresh": break; scheduleRender(); break;
            case "roomJoin": return true; case "roomJoinOff": { const r = rooms.get(arg);
              if(r) sendBc({ g:"ls", k:"roomJoin", to:r.hostSid, roomId:arg }); } break;
            case "roomLeave": return true; case "roomLeaveOff": leaveRoom(); break;
            case "roomStart": return true; case "roomStartOff": startRoom(); closePanel(); break;
            case "roomEndEvent": break;
          } }
        const onSocClick = e => { const b = e.target.closest && e.target.closest("[data-act]");
          if(b) socAction(b.dataset.act, b.dataset.arg); };
        const onSocKey = e => { if(e.key !== "Enter") return;
          if(e.target.id === "lsChatInput") socAction("chatSend");
          else if(e.target.id === "lsFriendInput") socAction("friendAddInput"); };
        const onFrameLoadMount = () => { sendSkin(); sendWing(); mountSent = true; sendMount(true);
          try { achCheck(); } catch(e){} // 成就先登記已達成（不跳提示），之後新解鎖才跳
          pushOnlineNames(); renderInviteBar(); if(socOpen) renderPanel(); };
        function socialInit(wrap){
          // 社交按鍵在遊戲內 HUD／大廳 dock（iframe 內），右上不再放外層浮動按鍵避免與全螢幕重疊
          inviteBar = document.createElement("div");
          inviteBar.style.cssText = "position:absolute;left:50%;transform:translateX(-50%);top:64px;z-index:8;" +
            "background:linear-gradient(180deg,rgba(16,20,30,.97),rgba(8,10,16,.97));color:#efe6d6;" +
            "border:1px solid rgba(232,184,102,.5);border-radius:6px;box-shadow:0 12px 40px rgba(0,0,0,.65);" +
            "padding:10px 14px;font-size:14px;display:none;max-width:calc(100% - 24px);text-align:center";
          inviteBar.addEventListener("click", onSocClick);
          wrap.appendChild(inviteBar);
          socPanel = document.createElement("div");
          socPanel.style.cssText = "position:absolute;right:8px;top:8px;z-index:7;width:min(370px,calc(100% - 16px));" +
            "max-height:calc(100% - 16px);display:none;flex-direction:column;" +
            "background:linear-gradient(180deg,rgba(16,20,30,.97),rgba(8,10,16,.97));" +
            "border:1px solid rgba(232,184,102,.45);border-radius:6px;color:#efe6d6;overflow:hidden;" +
            "box-shadow:0 12px 40px rgba(0,0,0,.65)";
          socPanel.innerHTML = `<div style="display:flex;align-items:center;padding:8px 12px 0">
              <b style="flex:1;font-family:Cinzel,Georgia,serif;letter-spacing:.22em;color:#f3d9a4">❖ 社交</b>
              <button data-act="close" style="${btnSt}">✕ 關閉</button></div>
            <div id="lsSocTabs" style="display:flex;gap:2px;padding:6px 8px 0"></div>
            <div id="lsSocBody" style="overflow-y:auto;min-height:0;padding:10px 12px;font-size:14px"></div>`;
          socPanel.style.display = "none";
          socBody = socPanel.querySelector("#lsSocBody");
          socPanel.addEventListener("click", onSocClick);
          socPanel.addEventListener("keydown", onSocKey);
          // 面板內的點擊不要觸發 wrap 的 focusGame 把焦點搶回 iframe（輸入框打不了字）
          socPanel.addEventListener("pointerdown", e => e.stopPropagation());
          inviteBar.addEventListener("pointerdown", e => e.stopPropagation());
          wrap.appendChild(socPanel);
          frame.addEventListener("load", onFrameLoadMount);
          renderInviteBar(); updateBadge();
          pullOfflineMsgs();
          if(lsDungeonUntil) endDungeonEvent(); // 副本移除：清掉進行中的副本加成
          let tickN = 0;
          sendBc({ g:"ls", k:"presence" }); pushOnlineNames();
          // 切背景回來：頻道可能已被 sleep 斷掉/殭屍化，立刻踢重連＋
          // hello 讓其他玩家重播座標，不等 15 秒 watchdog。
          socVisHandler = () => { if(document.visibilityState !== "visible") return;
            const Bw = ctx.backend;
            if(Bw && Bw._lsKick) Bw._lsKick();
            sendBc({ g:"ls", k:"hello" });
            sendBc({ g:"ls", k:"presence" });
            if(lastOwnPose) sendBc(Object.assign({ g:"ls", k:"pose" }, lastOwnPose)); };
          document.addEventListener("visibilitychange", socVisHandler);
          socTick = setInterval(() => { tickN++;
            const now = Date.now();
            for(const [k, p] of online) if(now - p.at > 60000) online.delete(k);
            for(const [k, p] of presence) if(now - p.at > 90000) presence.delete(k);
            if(tickN % 5 === 0) sendBc({ g:"ls", k:"presence" });
            // 看不到其他玩家自癒（2026-12-18）：hello 以前只在進遊戲/
            // 頻道剛連上送一次，送出當下頻道還沒訂閱好就被吃掉，之後
            // 再也不問、對方也不重播座標。每 15 秒 hello 一次（對方會
            // 回 presence＋重播最後座標），全站頻道沒連上就踢它重連。
            if(tickN % 15 === 0){ sendBc({ g:"ls", k:"hello" });
              const Bw = ctx.backend;
              if(Bw && Bw._lsKick){
                if(!worldOk) Bw._lsKick();
                else if(now - lastNestRecvAt < 20000 && now - lastWorldRecvAt > 30000)
                  Bw._lsKick(true); // 小窩頻道有收到、全站沒有：殭屍頻道強制重連
              } }
            pushOnlineNames(); // 天梯綠點名單（iframe 開天梯當下就有）
            for(const [k, r] of rooms) if(now - r.at > 35000 && !(myRoom && myRoom.id === k)) rooms.delete(k);
            if(pendingInvite && now - pendingInvite.at > 30000){
              pendingInvite = null; updateBadge(); renderInviteBar(); }
            { const bf = pendingFriendReqs.length, bt = pendingTpReqs.length;
              pendingFriendReqs = pendingFriendReqs.filter(r => now - r.at < 60000);
              pendingTpReqs = pendingTpReqs.filter(r => now - r.at < 60000);
              for(const [k, at] of sentFriendReqs) if(now - at > 60000) sentFriendReqs.delete(k);
              for(const [k, at] of sentTpReqs) if(now - at > 60000) sentTpReqs.delete(k);
              if(pendingFriendReqs.length !== bf || pendingTpReqs.length !== bt){
                updateBadge(); renderInviteBar(); } }
            if(party && party.leaderSid === sid){ const before = party.members.length;
              party.members = party.members.filter(m => m.sid === sid ||
                ((online.get(m.sid) && now - online.get(m.sid).at < 90000) || (presence.get(m.sid) && now - presence.get(m.sid).at < 90000)));
              if(party.members.length !== before) partyBroadcast(); }
            if(myRoom && myRoom.hostSid === sid && now - lastRoomBcAt >= 10000) roomBroadcast();
            if(bossDirty) bossBroadcast(false);
            if(lsDungeonUntil && now > lsDungeonUntil) endDungeonEvent();
            if(socOpen && tickN % 2 === 0) renderPanel(); // 血條/倒數/排行每 2 秒刷新
          }, 1000);
        }
        function socialCleanup(){
          if(socTick){ clearInterval(socTick); socTick = null; }
          if(socVisHandler){ document.removeEventListener("visibilitychange", socVisHandler); socVisHandler = null; }
          if(renderTimer){ clearTimeout(renderTimer); renderTimer = null; }
          try { if(myRoom && myRoom.hostSid === sid)
              sendBc({ g:"ls", k:"roomClose", roomId:myRoom.id });
            else if(myRoom) sendBc({ g:"ls", k:"roomLeave", to:myRoom.hostSid, roomId:myRoom.id });
            if(party && party.leaderSid === sid)
              sendBc({ g:"ls", k:"partyState", partyId:party.id, leaderSid:sid, members:[], dissolved:true });
            else if(party) sendBc({ g:"ls", k:"partyLeave", to:party.leaderSid, partyId:party.id });
          } catch(e){}
          party = null; myRoom = null; pendingInvite = null; socOpen = false;
          pendingFriendReqs = []; pendingTpReqs = [];
          sentFriendReqs.clear(); sentTpReqs.clear();
          postFrame({ k:"socialHtml", open:false, html:"" });
          postFrame({ k:"inviteHtml", html:"" });
          try { frame.removeEventListener("load", onFrameLoadMount); } catch(e){}
          for(const elx of [socPanel, inviteBar]) if(elx) elx.remove();
          socPanel = socBody = inviteBar = null;
        }
        const onMsg = e => {
          if(e.source !== frame.contentWindow) return;
          const m = e.data; if(!m || m.ls !== 1) return;
          if(m.k === "auth"){ handleAuth(m); return; }
          if(m.k === "socialToggle"){ socOpen ? closePanel() : openPanel(); return; }
          if(m.k === "skinToggle"){ (socOpen && socTab === "skin") ? closePanel() : openPanel("skin"); return; }
          if(m.k === "socialAct"){ socInputs = m.inputs || {}; socAction(m.act, m.arg); return; }
          if(m.k === "pose"){ ladderUp(m.level, m.hero, m.stats); socialOnOwnPose(m);
            lastOwnPose = { zone:m.zone, x:m.x, z:m.z, facing:m.facing,
              hero:m.hero, worn:m.worn, app:m.app, level:m.level, act:m.act, actAt:m.actAt,
              hp:m.hp, maxhp:m.maxhp, mount:mountState.on ? mountState.id : null,
              skin:skinState.on ? skinState.id : null,
              wing:wingState.on ? wingState.id : null,
              title:achState.title || null };
            sendBc(Object.assign({ g:"ls", k:"pose" }, lastOwnPose)); }
          else if(m.k === "fx") sendBc({ g:"ls", k:"fx", fx:m.fx });
          else if(m.k === "profile"){ // 天梯點玩家：回專用專案該玩家天梯列給資料面板
            const reply = row => { try { frame.contentWindow.postMessage(
              { ls:1, k:"profileRow", id:m.id, row }, "*"); } catch(e){} };
            const B = ctx.backend;
            if(B && B.lsProfile) B.lsProfile(m.name).then(reply).catch(() => reply(null));
            else if(B && B.lsLadderTop) B.lsLadderTop("level")
              .then(rows => reply(rows.find(r => r.name === m.name) || null))
              .catch(() => reply(null));
            else reply(null);
          }
          else if(m.k === "ladder"){ // 原作天梯 UI 要資料：回 Supabase 天梯表
            const reply = rows => { try { frame.contentWindow.postMessage(
              { ls:1, k:"ladderRows", id:m.id, rows }, "*"); } catch(e){} };
            const B = ctx.backend;
            syncLadder(collectSave()); // 開天梯前先把自己的最新數據上傳
            if(B && B.lsLadderTop){
              let replied = false;
              const cached = () => { try { return JSON.parse(localStorage.getItem("ls_ladder_cache") || "null"); } catch(e){ return null; } };
              const slow = setTimeout(() => { if(replied) return; replied = true;
                const c = cached(); const lr = localLadderRow();
                reply(c && c.length ? c : (lr ? [lr] : [])); }, 6000);
              Promise.all([B.lsLadderTop(m.by),
                  B.lsLadderMine ? B.lsLadderMine(m.by).catch(() => null) : null])
                .then(([rows, meRow]) => { clearTimeout(slow);
                  const out = rows.map(r => Object.assign({}, r,
                    { mine:r.user_id === ((B && B.lsUid) || ctx.me.uid) }));
                  if(meRow && !out.some(r => r.mine))
                    out.push(Object.assign({}, meRow, { mine:true }));
                  if(!out.length){ const lr = localLadderRow(); if(lr) out.push(lr); }
                  else if(!out.some(r => r.mine)){ const lr = localLadderRow();
                    if(lr) out.push(Object.assign({}, lr, { rank: out.length + 1 })); }
                  try { localStorage.setItem("ls_ladder_cache", JSON.stringify(out)); } catch(e){}
                  if(!replied){ replied = true; reply(out); } })
                .catch(() => { clearTimeout(slow);
                  if(!replied){ replied = true; const c = cached();
                    const lr = localLadderRow();
                    reply(c && c.length ? c : (lr ? [lr] : [])); } });
            } else reply([]);
          }
        };
        addEventListener("message", onMsg);
        const recv = p => {
          if(!p || p.g !== "ls") return;
          if(p.sid ? p.sid === sid : p.from === ctx.me.uid) return; // 只濾自己這台，同帳號另一台要看得到
          if(p.seq != null){ const key = (p.sid || p.from) + ":" + p.seq;
            if(seen.has(key)) return; seen.set(key, Date.now());
            // 人多時每秒上千則，清掃最多 5 秒一次，避免每則都掃整張表卡頓
            if(seen.size > 4000 && Date.now() - (recv._cleanAt || 0) > 5000){
              recv._cleanAt = Date.now(); const cut = Date.now() - 30000;
              for(const [k, t] of seen) if(t < cut) seen.delete(k); } }
          if(socialRecv(p)) return; // 社交封包（組隊/好友/副本/BOSS）只在外層處理
          try { frame.contentWindow.postMessage(
            Object.assign({ ls:1 }, p, { name: p.name || (ctx.nameOf ? ctx.nameOf(p.from) : "喵友") }), "*"); } catch(e){}
        };
        const offBc = ctx.onBroadcast(p => { lastNestRecvAt = Date.now(); recv(p); });
        let offWorld = null;
        try { const B = ctx.backend;
          if(B && B.lsWorldConnect) offWorld = B.lsWorldConnect(
            p => { lastWorldRecvAt = Date.now(); recv(p); }, ok => {
            const was = worldOk; worldOk = !!ok;
            if(worldOk && !was) sendBc({ g:"ls", k:"hello" }); // 切到全站頻道：請大家重送座標
          });
        } catch(e){}
        frame.addEventListener("load", () => { sendBc({ g:"ls", k:"hello" });
          sendBc({ g:"ls", k:"presence" });
          // iframe 重載後在線名單要重送：以前 lastOnlineKey 沒變就跳過，
          // 新 iframe 永遠收不到名單，天梯綠點只剩自己。
          lastOnlineKey = ""; pushOnlineNames(true);
          sendAuthState(); updateBadge(); });
        // 存檔狀態小標籤＋定時/關閉自動上傳（天梯用原作大廳 UI，不自創按鈕）
        const wrap = el.querySelector("#lsWrap");
        saveStatusEl = document.createElement("div");
        saveStatusEl.textContent = saveStatus;
        saveStatusEl.style.cssText = "position:absolute;left:8px;top:8px;z-index:5;padding:3px 10px;" +
          "border-radius:999px;background:rgba(10,8,20,.55);color:#cfc4e8;font-size:11px;pointer-events:none";
        wrap.appendChild(saveStatusEl);
        lsAnnEl = document.createElement("div");
        lsAnnEl.style.cssText = "position:absolute;left:0;right:0;top:34px;z-index:5;overflow:hidden;" +
          "background:rgba(20,12,4,.55);color:#ffd166;font-size:13px;padding:3px 0;pointer-events:none";
        const annInner = document.createElement("div");
        annInner.style.cssText = "display:inline-block;white-space:nowrap;padding-left:100%;" +
          "animation:lsAnnScroll 18s linear infinite";
        annInner.textContent = lsAnnText;
        if(!document.getElementById("lsAnnStyle")){ const st = document.createElement("style");
          st.id = "lsAnnStyle";
          st.textContent = "@keyframes lsAnnScroll{from{transform:translateX(0)}to{transform:translateX(-100%)}}";
          document.head.appendChild(st); }
        lsAnnEl.appendChild(annInner);
        lsAnnEl.style.display = lsAnnText ? "" : "none";
        wrap.appendChild(lsAnnEl);
        socialInit(wrap); // 👥 社交面板（組隊/好友/副本/世界BOSS/坐騎）
        lsCfgTimer = setInterval(fetchLsConfig, 60000);
        // 標題畫面內帳號（iframe 內，全螢幕可見）：父層只送狀態、處理登入邏輯，
        // UI 在 games/loststorm/index.html 標題「繼續」下方（Google/信箱/登出）。
        function sendAuthState(msg, open){
          const B = ctx.backend;
          try { frame.contentWindow.postMessage({ ls:1, k:"authState",
            email: (B && B.lsEmail) || null, recovery: !!authRecovery,
            msg: msg || authError || "", open: !!open }, "*"); } catch(e){}
          authError = "";
        }
        async function handleAuth(m){
          const B = ctx.backend; if(!B) return;
          const fail = t => sendAuthState(t, true);
          try {
            if(m.action === "logout"){
              await uploadSave(true);
              try { await B.lsSignOut(); } catch(e){}
              authRecovery = false; go(); return;
            }
            if(m.action === "google"){
              await uploadSave(true); await B.lsGoogleLogin(); return;
            }
            if(m.action === "reset"){
              if(!m.pw || m.pw.length < 6) return fail("密碼至少 6 碼喔");
              await B.lsUpdatePassword(m.pw); authRecovery = false; sendAuthState("密碼改好了 ✓"); return;
            }
            const em = String(m.email || "").trim();
            if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return fail("信箱格式不對喔");
            if(m.action === "forgot"){ await B.lsResetPassword(em);
              return fail("重設信寄出了，去信箱點連結 📧"); }
            if(!m.pw || m.pw.length < 6) return fail("密碼至少 6 碼喔");
            await uploadSave(true); // 訪客進度先存好，登入後自動遷移
            if(m.action === "signup"){ const r = await B.lsSignUp(em, m.pw);
              if(!r.session) return fail("註冊好了！去信箱點驗證連結，再回來登入 📧"); }
            else await B.lsSignIn(em, m.pw);
            go(); // 重載標題，同步這個帳號的雲端存檔
          } catch(e){ const t = String(e.message || e);
            fail(/already registered|already exists/i.test(t) ? "這個信箱註冊過了，直接登入吧" :
              /invalid login/i.test(t) ? "信箱或密碼不對，或還沒點驗證信" :
              /rate limit|too many/i.test(t) ? "寄信太頻繁，等一下再試" :
              /ls_not_separate/.test(t) ? "暗黑錄專用帳號還沒設定好（負責人設定中），先訪客玩，進度存本機＋小窩喔" :
              /ls_migrated_verify/.test(t) ? "舊帳號存檔找到囉！去信箱點驗證連結，再回來登入就會自動搬過來 📧" :
              /google_not_enabled|provider is not enabled|unsupported provider/i.test(t) ? "Google 登入還沒開啟（負責人設定中），先用信箱或訪客玩喔" :
              /redirect.*not allowed|not in the allow list|invalid redirect/i.test(t) ? "Google 回跳網址還沒設定好（負責人設定中），先用信箱或訪客玩喔" :
              "失敗：" + t); }
        }
        sendAuthState();
        const saveTimer = setInterval(() => uploadSave(false), 8000);
        // 後台即時發放（2026-12-18 使用者要求改即時變更）：以前獎勵信箱只在
        // 進遊戲前領一次，後台給金幣玩家在遊戲中完全沒感覺、還以為給不了。
        // 現在遊戲中每 5 秒查一次信箱，領到（先登記防重複）直接送進 iframe
        // 套到正在玩的角色；標題/大廳先排隊，進世界入帳。切回前景立刻查。
        let mailBusy = false, frameReady = false;
        frame.addEventListener("load", () => { frameReady = true;
          setTimeout(pollMailbox, 800); });
        const pollMailbox = async () => {
          if(mailBusy || !frameReady || document.hidden) return;
          const B = ctx.backend;
          if(!B || !B.lsMailbox) return;
          mailBusy = true;
          try {
            const mails = await B.lsMailbox().catch(() => []);
            let got = 0;
            for(const m of mails){
              try { await B.lsMailClaim(m.id); } catch(e){ continue; }
              postFrame({ k: "grantReward", kind: m.kind, payload: m.payload || {} });
              got++;
            }
            if(got){ setSaveStatus("🎁 後台獎勵已即時入帳");
              setTimeout(() => uploadSave(true), 2500); }
          } catch(e){} finally { mailBusy = false; }
        };
        const mailTimer = setInterval(pollMailbox, 5000);
        const onHide = () => { if(document.visibilityState === "hidden") uploadSave(true);
          else pollMailbox(); };
        const onPageHide = () => uploadSave(true);
        document.addEventListener("visibilitychange", onHide);
        addEventListener("pagehide", onPageHide);
        if(saveCleanup) saveCleanup();
        saveCleanup = () => { clearInterval(saveTimer); clearInterval(mailTimer);
          if(lsCfgTimer){ clearInterval(lsCfgTimer); lsCfgTimer = null; }
          document.removeEventListener("visibilitychange", onHide);
          removeEventListener("pagehide", onPageHide);
          uploadSave(true); };
        if(mpCleanup) mpCleanup();
        mpCleanup = () => { socialCleanup(); removeEventListener("message", onMsg);
          if(offBc) offBc(); sendBc({ g:"ls", k:"bye" });
          if(offWorld) offWorld(); };
      }
    };
    go();
  },
  unmount(){ try{ window.__meowBgmHold && window.__meowBgmHold(false); }catch(e){} silenceFrame(); document.body.classList.remove("elOn");
    if(kbCleanup){ kbCleanup(); kbCleanup = null; }
    if(mpCleanup){ mpCleanup(); mpCleanup = null; }
    if(saveCleanup){ saveCleanup(); saveCleanup = null; } },
});
})();
