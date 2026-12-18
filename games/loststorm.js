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
            if(r.error) authError = "Google 登入沒成功：" + r.error; } }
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
          return { hero: sv.hero || (ci && ci.hero) || null,
            appearance: sv.appearance || null, worn,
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
            look.zone || ""].join(";") : "";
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
          <iframe id="lsFrame" src="games/loststorm/index.html?v=1004${desk ? "&touch=0&quality=desktop" : ""}" allow="fullscreen; autoplay" tabindex="0"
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
          if(window.visualViewport) visualViewport.removeEventListener("resize", fitWrap); };
        // 全站同世界：iframe 橋送出本地座標/外觀/技能 fx，經全站頻道 loststorm-world
        // （更新 197）廣播給所有小窩的人，看到所有玩家一起打怪（怪物各自模擬）。
        // 不限人數、不限區域篩選（2026-12-17 使用者定案），不要加回 20 人/同區限制。
        // 資料庫還沒跑更新 197、全站頻道連不上時，自動退回同小窩頻道（雙人同屏照舊）。
        // 兩條頻道可能同時收到同一則，用 seq 去重；名字隨封包帶（跨小窩查不到暱稱）。
        let worldOk = false, seq = 0, lastNestPoseAt = 0;
        // 每台裝置一個 session id：同帳號開手機＋電腦時，舊版用 uid 判斷
        // 「自己」把另一台過濾掉，永遠看不到對方；seq 也會撞號被去重吃掉。
        const sid = "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
        const seen = new Map();
        const sendBc = p => { try {
          const o = Object.assign({ from: ctx.me.uid, sid,
            name: charNameCache || ctx.me.name || "喵友", seq: ++seq }, p);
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
        const myName = () => charNameCache || ctx.me.name || "喵友";
        const postFrame = o => { try { frame.contentWindow.postMessage(Object.assign({ ls:1 }, o), "*"); } catch(e){} };
        const frameToast = text => postFrame({ k:"toast", text });
        const teleportTo = (zone, x, z) => { const o = { k:"teleport", zone };
          if(x != null && z != null){ o.x = x; o.z = z; } postFrame(o); };
        const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || "null");
          return v == null ? d : v; } catch(e){ return d; } };
        const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} };

        let myPose = null, mountSent = false;
        const online = new Map(); // sid -> {sid,from,name,zone,x,z,level,hp,maxhp,mount,at}
        // 天梯在線綠點（2026-12-18）：presence 心跳讓大廳/標題玩家也算在線
        // （pose 只有進世界才有）；名單每秒推給 iframe 天梯組列用。
        const presence = new Map(); // sid -> {name,at}
        let lastOnlineKey = "";
        const pushOnlineNames = () => { const now = Date.now(), names = new Set();
          if(myName()) names.add(myName());
          for(const p of presence.values()) if(now - p.at < 25000 && p.name) names.add(p.name);
          for(const p of online.values()) if(now - p.at < 25000 && p.name) names.add(p.name);
          const arr = [...names].sort(), key = arr.join("\n");
          if(key === lastOnlineKey) return; // 卡頓修復：名單沒變不每秒 postMessage
          lastOnlineKey = key;
          postFrame({ k:"onlineNames", names:arr }); };
        // H 坐騎狀態
        let mountState = lsGet("meow-ls-mount", { id:"wolf", on:false });
        if(!MOUNTS.some(m => m.id === mountState.id)) mountState = { id:"wolf", on:false };
        const sendMount = () => postFrame({ k:"mount", mount: mountState.on ? mountState.id : null });
        // 武器外觀 A–L（2026-12-18）：不新增武器裝備、套用發光外觀，
        // 裝備介面✨外觀／社交面板「外觀」分頁更換，預設 B，可卸下回原本，不改數值。
        // 預覽圖照原圖放（loststorm-glow-skins.png 原檔 base64 分兩檔，不裁不改）。
        const SKINS = [{"id": "skinA", "icon": "🗡️", "name": "A 藍紫金焰・長劍", "desc": "最接近參考圖：藍紫焰＋金星環＋電弧", "pri": "#5a6eff"}, {"id": "skinB", "icon": "🗡️", "name": "B 星紫電焰・大劍", "desc": "紫焰纏繞＋雷電弧光", "pri": "#9650ff"}, {"id": "skinC", "icon": "🗡️", "name": "C 冰藍霜焰・單手劍", "desc": "冰藍冷焰＋霜星粒子", "pri": "#46beff"}, {"id": "skinD", "icon": "🗡️", "name": "D 赤金烈焰・雙手斧", "desc": "橘紅烈焰＋金色火星", "pri": "#ff5a1e"}, {"id": "skinE", "icon": "🗡️", "name": "E 翡翠靈焰・武士刀", "desc": "青綠靈焰＋流光拖尾", "pri": "#28e6aa"}, {"id": "skinF", "icon": "🗡️", "name": "F 櫻粉幻焰・匕首", "desc": "粉紫幻焰＋花瓣星塵", "pri": "#ff6ec8"}, {"id": "skinG", "icon": "🗡️", "name": "G 幽紫冥焰・骷髏魔劍", "desc": "暗紫冥火＋幽魂光暈", "pri": "#823ce6"}, {"id": "skinH", "icon": "🗡️", "name": "H 聖金光焰・騎士劍", "desc": "金白聖焰＋光環", "pri": "#ffbe3c"}, {"id": "skinI", "icon": "🗡️", "name": "I 深藍星焰・法師長杖", "desc": "深藍星雲＋法球輝光", "pri": "#3c78ff"}, {"id": "skinJ", "icon": "🗡️", "name": "J 紫金星環・骷髏法杖", "desc": "紫金雙色＋旋轉星環", "pri": "#aa5aff"}, {"id": "skinK", "icon": "🗡️", "name": "K 青白雷焰・長矛", "desc": "青白雷光＋電弧竄動", "pri": "#5adcff"}, {"id": "skinL", "icon": "🗡️", "name": "L 血紅黑焰・骷髏戰斧", "desc": "血紅黑焰＋暗紅火星", "pri": "#e6283c"}];
        let skinState = lsGet("meow-ls-skin", { id:"skinB", on:true });
        if(!SKINS.some(x => x.id === skinState.id)) skinState = { id:"skinB", on:true };
        const sendSkin = () => postFrame({ k:"skin", skin: skinState.on ? skinState.id : null });
        // 裝備外觀 C 聖金光焰・聖騎士鎧（2026-12-18）：分部位裝備，
        // 頭盔/胸甲/肩甲/手套/腿甲/鞋子逐件套用卸下，不直接裝一整套；
        // 不新增武器裝備、不改數值。舊整套狀態遷移為全部部位套用。
        const ARMOR_PARTS = [
          { id:"head", icon:"⛑️", name:"頭盔" }, { id:"chest", icon:"🛡️", name:"胸甲" },
          { id:"shoulders", icon:"💪", name:"肩甲" }, { id:"gloves", icon:"🧤", name:"手套" },
          { id:"legs", icon:"👖", name:"腿甲" }, { id:"boots", icon:"🥾", name:"鞋子" }];
        const allParts = on => Object.fromEntries(ARMOR_PARTS.map(x => [x.id, !!on]));
        let armorState = lsGet("meow-ls-armor", { id:"armorC", parts:allParts(true) });
        if(!armorState || armorState.id !== "armorC") armorState = { id:"armorC", parts:allParts(true) };
        if(!armorState.parts) armorState = { id:"armorC", parts:allParts(armorState.on !== false) };
        armorState.parts = Object.assign(allParts(false), armorState.parts);
        const armorCode = () => { const on = ARMOR_PARTS.filter(x => armorState.parts[x.id]).map(x => x.id);
          return on.length ? "armorC:" + on.join(",") : null; };
        const sendArmor = () => postFrame({ k:"armor", armor: armorCode() });
        // 預覽改每款小圖（2026-12-18）：武器 A–L／裝備 C 各一張小圖放該列，
        // 不再額外放大圖。小圖裁自原預覽圖每款格子。
        const SKIN_THUMBS = {"skinA":"data:image/jpeg;base64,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","skinB":"data:image/jpeg;base64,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","skinC":"data:image/jpeg;base64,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","skinD":"data:image/jpeg;base64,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","skinE":"data:image/jpeg;base64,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","skinF":"data:image/jpeg;base64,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","skinG":"data:image/jpeg;base64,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","skinH":"data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAcFBQYFBAcGBgYIBwcICxILCwoKCxYPEA0SGhYbGhkWGRgcICgiHB4mHhgZIzAkJiorLS4tGyIyNTEsNSgsLSz/2wBDAQcICAsJCxULCxUsHRkdLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCz/wAARCACEAIQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD53qS4t5rWdoLiGSGVMbkkUqwyMjIPsRUdOd2kcu7M7HqWOSfxrQkTFXdL099TuJbdLq2tdsLzFriXy1bYpbaD3Y4wB3NU8VJbxxy3CRyzCCNjhpGUsFHrgcn8KQxZbW4gihkmgliSdPMiZ0Kh1zjIz1GairsdV0/TH8KaGT4jjlZBcqu61m6BxhRxwPyHNchikr9RvyExVrTbOO+1O3tZbuKyjmcI082dkYPc47VXAqRVpS2sgRZt9MkutQa0tiLhgxVWTo+D1HsetOfSrqOOSU28vkxMEkkCHahPQE9ATg/lVnRLuTTdUguo/vRsDXWeJBcskq200qWF+UuJIUYhHYdCR3IyaxlPldmWo3RV0CC48NeI7C5gkWRZVEkblQw5GCMHivUNesZfKsrqOMhsrniuH8I6dJqkMdq4y1q29P8Ad7ivf7fTI7vSbUTKG2gJnFeJj58tWMo7o7sOrwaZyOsaIdc0+Ly7qPzI5Uj8ok7iCDk9Pas/UPhGlzcx3CfMqjk+td++hi0Sa5iHzDIXjvVyHVBa6A7zDBRa3jWbinHQxlCzsz5Y+I+n/wBmaj9mXgLxXCGu4+JGrrqviCZk6BjXEMK9ilflVzlluNooorYgWlpKdSGTwWb3Frczq8KrbKrMryBWbLBRtB5Y5PIHQc1DitBk0f8A4RuNlkvP7a+0sHQqvkCDbwQeu7d+GKgglgjtLmOS1EssgURSlyPKIOScDg5HHNS3YaQx7iaW2ht3kJihLGNf7u4gt+ZAqMClApyrSuAqrU8cdJGmau28QLrkEjPIHpWcpFJDra33MOK9g8O+Gzr3grzMBntWxjvg1g6N4Da9B1O4ddE0Z2Jhe8fdIy+igAFj74xXs3w7g0Cyt7i2smuriMx5eWcBFbHooriq3nbobxtE5vwF4Ols9TF3Km23XIcnuPQV6varb21rsjXemc5btWJ9rxKcJtt84UDoPpVr7QVIKEFf0NckpalGvuR7cBlABJzis7U9HhvNNliXgMDUsN1HJatubZhhnPaqOs6zFp+jyyiUZAOOawcpe0t0LSXLc+WPiP4eGja3KAcgk1wjiu08da5JrGsSsxyAxrl9Ueyk1GZ9Ogmt7QkeXHPIJHUYGcsAAec9q9+lflVzjluUCOaKDRW5AtOFIKcKQAKcBQBTgKkYAVcsXghnL3NqLpCjKELlMMRgNkeh5x3quq1cW1lSGOZo2WOUkIxHDY64+mRUS1VikJDH0r0Twlotlo2jDxPrNutyHYx2Fm/Sdx1dv9hf1Ncho2mvqWqWtlGPnuJVjH4nFep6jaR634+j0eA7bDTgLOIDoqIPmb8Tk1zznZXNEifTbWbxKseqa1JMHMpAfdw64GEjTGFx69K9Ns7a20rTkgitRD5gywDZbHbJrI03R0bUFujj7HCgESjoqjoPrWnLcb597DOTyPb0rgnOxskW7nEegwOp+YzOP0FVrH7RJMsVuNzN/Cen19quXEf2rQ7ZbaI/PcNsXOSPx/CrWjy20N6LGOFZ2YYebPBPoPYUlDmkr+Qr2RkajrtvpmmRm7hJhuGKyAH5lH95T7V4/wDEHVNU0q8aze4861mQSwTKflljPQivR/GE8eszTaNBHh7cgxGNScjIDD64OfwrzLWY31T4dajBKshuPD15+6d1IJgdipH4MAfxrppRTIeh5XduZJGY9TWfJVyc8mqb16ETBkRHNFFFaEjhThSsI/Kj2Mxc53gjAHPGD34pBSYxwFXoNRvIdKuNNjmK2l06SSx4HzMmdpzjIxk9KpgVPESFZdqndjkjJH09KlsaJrZUjuI2uIWkjBBZN2wsPrjj611l5eaLN4Y0yGDSnSZDcf8AL8WKEsuCRt5+nHSuXQNIQWZmIAAyc8DoK0bWDcw4rCcrGiR1Xw2t4x480dpmCqLhTkjPPYfnXfeE9Nkbxhf71PmsZwM9dxzXGaBaxWwtLyGaQ3sc+4xeXhVUYIYNnkk5GMV7ZbaT9n119XgULFeR/aUYHhSw5H55rjlK5qlYfLts7WOyjPKjLn3ojtA9k1y0h2K21gi7iPc+gpkcol0meQ8mKYMx64BBH8xU0Ux0uzmed2U3UZQQgckHoW9P51yWu9dixz6mP7K+x2aOpCkyOzDJUHoB+NR30/8AYfh5rgvsuJhxzyBWn4c0+1vbWS5MSk7CgG88n+leV+PfEcs97LBjy1jO3buJ6VbUmkxK1zP0fxHdL4xjl+1zrAnmTSqshAICkk4z7Vh6PrF1qeh+N5bm7uJ7U2JZFmkLBS0o28E8GoJb+TQ/DF9JIkYudXQRQh1y6RA5Zwe2envUJtZtK+GSWSJ/xMvEtwHSMsFIt48kE56Atn8q76S5VqZS1eh5xMearPVuC3lvryG1t13zTusca5AyzHAGTwOT3qvdQSWt1LbzLtlhdo3XIOGBwRkcdRXZExZBRSmirJFFOFSmAXOomDT45pVlk2QIwBkbJwoIHBbp0pmxkdkdSrKSpB6gjqKTGPQVZiXNQxjmtjTYbF7W7N1JcJcqi/ZljQFHbd8wck5A25xjvWUmUhLaAsRxW/p1kWYcVHpentPIoAzmu/0jwvNhGMZwfauCrUsdEYlrwroRnnQbeO5rt59TH2d9OiTMEeAjBiNpzycd8020sX07ThDAgN1MpwMgbVHU1Jp2hyvEbi5eOK1U/PLvBz7D3NcbUnouppp1NrSrKKy8O3F21zEWdkJwN4THIAHd+elZGv35neKxjXasRywJyS565Pc1rXNykGiR4jRQNpt4ozuy5Jxn1OMHNZnhOwW81I395n7PAd3P8TVrJpJQWi6kLqzUG3w7oao1zDbzuu9jI+NuegxXjnizUNCsdVlnhuDrdy2GUlCkKseue7YP4V3vxB1fwvdXRN5dXiupJIt4hub2yTjH4V5heeMtB0di2heH1e6H3brUH85lPqE+7WlOC5nJPQTbtYgttGW43+KfGs8ltYfeggxiS8YdERf4U9+lcR4p8RXPibWpb+5CoCAkUS8LFGOFQD0Ap+u61qeu3hvtTuZbmRvlDv0GOw7DHoKzL+ye0gtZWnt5BdReaqxSh2QZIw4H3Tx0rvjZaGLKsMBupWjEkMeEZ8yuEBwCcZPc4wB3NVTTzTDW6MxtFLRTAASpBBII5BFa02hXa6tcWFmyaq8Cea8lgTMhQKGZsgdBnk9iDWZDDLcSrFDE8sjcKiKWY/QCrmlatf6RPJNp15NaSSxNA7RNtLIwwyn2NDAZEM1rWKZYVlwjpWvYcMK55s0ieofD3TLe51GNrjiOP5jxnOO1e06Tqdk9tJD9gjEqAmJFUEyf7P1rw7wbqJs7qNh64I9RXslnBDbu90JVUCJmUNGWwSP/AK9eXUUpbHQrW1KllIs96mqXuTul+ziFBwpIxhj2HPTvUV2uparMsMdqVhifyUSJcRoen+TXUaTaR6nbtd3US8HY0h+VZwDwWHqD3rmtZ8RXNrqk8dnmJ0YqZCuCRnoF6Afqam3uJz0v+I09bIp6zJLf6zFplv8ActsQKF7kcFvzq5r+qjw1osdrFGwj5XzMcOw68+1aHgvSSxl1a75dydhPcnqawPiZYQi0aZZemSBmk4qS16gpWZ474i1Vry5dy2cmuQupdxNaOozfvGGe9ZK3KQz75II7hdrDZJnHIIB4IOR1HuK7qULKxlNlOaVigUsdoOQCeB71JaahbJf2D6jYpeWdqcPAjeS0yZJILrznnr6cVAk7286TRkCSNgykgHkex4NVpGLsWPUnJrsijFsJ2R55Gij8uNmJVN27aM8DPfA71CakdyyqDjCjAwAO/wCtRGtESFFIaKoQ+GWSGVZIpHjdeQyMVI+hFOQVEtTxjmpY0WoRWrZA5FZtuuSK39Oti7DiuaozWJ02hZEqH3r6H0vT1vBDK5PkG3Xcu3JY47V5D4YsYI206WyjlF7GSZjKA0ZOflwPTHXNek6nqmoSzwxWk5t9PeFZJ5lGQoGdwz25yMd+K4VJK7aN+Vss6rd3U1vbwGNoVG5RbxkMAq9GJHX0PuDWZJJHcxCG7jEyKMKScOn+639DkVu+Hp1so5L+5jWEzKEij/55xjoPx71JfppGqhmhCwynq8ff6iuWty/E5alxvskZ8viC0GmfYbQvE0EOYwy88epHrXjXi3xLd3TvFJISPrXceKb6x0G2lSBmknkXYzse3sK8X1e/8+ZmJ6mt6C5knuRLQybqRpJdqgszHAAGSTWZMxBIPBHGDWvd3Fvp8mm3mk6jcG9VBNK2zyzbzBjgI3fgA5rEuJnmleWRy8jsWZmOSxJySa9KMbHO2QueajNKxppNbohjSasWGmX2qzvDYWslzJHG0zLGMkIoyzfQVWJp8F1PaOz288kLspQtGxUlTwRx2NDvb3dxK3UhzmikoqxDl6ip4+tV1qxGealjR1Wgy6Mmj6hFfWdxLfSqgtpUkAVCGBPG09s9+Rxx1rt/BuktqUAsltoCTIJTOV/eKAMbc/3e+PWvNtPI3rXsvgGRRp115YzJ5fGOuO9cVZtK5vBXO60zSrS2t5FtSqiNcSXMh4TPoO59BUthYPrccFvH5lrYWMzF1L5MwPIZvfOeOgrI+yRReVeR3JO45K+v1rV8P6gV1O4QZEaxFpDnjpx/OvIjWcmdTjZDvEWsWwkFkjhCPlHPSszMml2DXUE+51+Yd+a8/wDHesBNXd4JOh7GuYbx1fJbmEyEg+9Q8JUqJSi9ylVjHRj/ABXr15c6nNHd70kVjuVhgg/SuRuLksTzWneMl3qUN1rV/Mkd7A1x5qJ5r5yyqCCR1K/lXOPJmvao0+VKNjjnK7uOkkzUDNSM2aYTXWkYtgTTSaCaaaoQU0mlJptUIKKSigBwqZKKKTGjTsmIIr0PwdqNzaXcbRPg5/OiiuSqaxPWTptvJslAZDIMkKeKTXpP7J8NlLRVQyrlnIyx/GiivOgkpM3k9EeJRQ/214qtLK6kcR3E4RyhwwB9M1zE102l6lM0cUM3lu0YW4jEikZxkg8Z4oorup/FbyMpbGj4h8S3E2n6MjWOmASacFytlGCo8yQcEDiuWYmiiutGLGE000UVQhDUlu6x3Cs0STKM5R84PB9CPrRRTAgoNFFMQlFFFAH/2Q==","skinI":"data:image/jpeg;base64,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","skinJ":"data:image/jpeg;base64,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","skinK":"data:image/jpeg;base64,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","skinL":"data:image/jpeg;base64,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","armorC":"data:image/jpeg;base64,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"};
        Object.assign(SKIN_THUMBS, {"armorC-head": "data:image/jpeg;base64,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", "armorC-chest": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBAUEBAYFBQUGBgYHCQ4JCQgICRINDQoOFRIWFhUSFBQXGiEcFxgfGRQUHScdHyIjJSUlFhwpLCgkKyEkJST/2wBDAQYGBgkICREJCREkGBQYJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCT/wAARCACQAJADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDn7qNJJJGgjZIyxKJnJUZ4Gag1KHZe5HG9QeK1AAV4Cg44OOhqC+AktYrgRK7Kdr5zlex6e9eBfU9EoQ3t3ayB45W+ld14e+JV3YBI5U80DgRyAkZ9j1FcwdOt/wC63/fVNuZRZxgITuxgZ5qufSzFykv21/7daWPhWbaw/rXaaTpOo+JPM+wWrytAm6THQf59K88sDvmOTkgE89zXe+G/G2o+FIJ2sfLIuVAIkGcN2YfStItN+8ZyVtigTskKMQpBwQT0NOudSVFKxEcDlz2+lZQvDPO3mtmWQl8n+Lnmo7uTaoQdT1+lSFjE1O/kvpyx3+WD8oP8z71RY5GKtzJ5crL700IG6jNS2luWk3sVLeE/eYEDt71et2VLiHdyCwpCnHTpUllB504dvux/Mfr2rLqaneaZ4XvbeeyuLjy9t4uYtrZIHv8AhzW3q0G922jCjgD0FZ3ga8s0BnvLsrsUpEGyQpPH4DGfzrdubvS5CcahAfz/AMKVSM2ktyE1dnH3dgWJ4qrDoBuXORhB1NdgtrZXJJS7gIHU7sfz61ka/wCMoNI0q+0i0tYZXuQAJm+9Fj09zV0oO/vaIUpdjAutAtJ4JWtXVjFw3PeuYutLIz8tdL4TvIIIJEuWJLgsefWtB/7MBLYGB3PP/wBat76+6RbuYs2y2m8p+MnC7hjNGFjfhfkkPPs3r+PT8q377ToPEVvkACfuOmT6j/Csq00aa3uxaavJJHbnO6cLll4447896zkk1zRLT6MiWNT3xWJqUwkuNo6L1+v/AOqtL7UuZI9sgI4ywwSPXjpxWGz+YzSf3iTUWKL2i2X2y7BYHy4vmb69hW9cWu1R5Z4H8NV9Ht57awMhtZo42HmmR+Aw4HB/KrDXCbScnPuKpMlq5nyQskqTkHMYOAPWoZJnndmXA+pzVxpj/D+dRZ2kkY55PFNp9ASRU8kk5ZWdsdAKctlcOuUgOPQYFXVkB4PBq3F9wVPJ3K5jHXR7wkfKgz6sOKcLZoEMClTI7YyOlbLS7UJ9BVK2i3TMzchRj8TSkkgTHxxR26hYxjAxkd6illlY/K7j6GrL7TwB+NZ9/fJZDZEN1ww4HXb7mmpMLEkmpTWhEKzu0xGcbvuCs9opruXOGYn+I02ytjHI1zeSBARnDH5m/Cpmv57gmOziKg8byMsf8KLtsCcxwWXMsmWxwg6mmzSTXhEUSYHoO1T6V4avbycHYzHPJ64Puf8AGuzs5bPwpaMgsLK+uCdxkmQtt9hzVqKXxuxLfY5/Troqwwa6/T7pbmIQ3CLNGf4XGcfT0rhrQESYrr9FRpGVR1Nckm1qi7GV8QdPttPs/MhQqJFzHkZ68EZ9ufzFcFp9u15cwW6glpXVAB7mvW/GIt5tP8mS2+1iNGxEGIJyOox3zgj6V5x4StpY9cQzI8TW6s7CRMEHGBwfrXY4uyvuZRe9j0BoYngMEsatERtKsuVI+lczqfh2azBm01mnh72zHLr/ALh7/Q1vJrFofkWTDDjDcc1J9pWbBUIwJ6jmnuQnY4qF45k3ocjoc8EH0NKyjNNuIgbh5Y8Ry7jlgOG57jv/ADqGWS5ZiqRhfcmoNSSQrEu53Cj1NVxqAkfy7eKSZ+wUVNY6Ul1eQi6d5tzjKjgY/nXa2VtaWUYjtkWAD+6o/n1NNITdjkEtNQh2y3kPkIwO1T1P9cVOgIjAxjPJqfxXeTLrFpaptaN4wckerHJGPpUs2pwSaVb6ZDpsZu/OLCdCfMkBH3cdMD1qGtSk9DBu76eL5S3lsTwiDJx6knpWebiQsWQBWJyWHLH6mu3tPDES/vbzy7iY84P3U9h6/U1efToSMG3jHugAP6U1ATmjhdG08Xt+sc+cHli3avT7fwrpulKrEi6JAZQFKp0/M/jj6Vzi2lta3qMZ4gQeVkYA12zSi7t4pVYNwEbDZ5A9fpinVbhTvElPmlZlVjti8tFWOMdEQYArkvEdwI0YZrrLoiOI/SvOvFV3ksM151Juc9ToaSRoW9uRL0rstFhFtbNcPxgYFZFppxkuFUDqa19UmEMSWsZwAOa7MPHmfM9kY1JWVjPurvdK9w5wE+bPoBWMdZivnEkmVPbIztp/iG4NvYeWpw0zbfw6n/PvXNxuU5H5V0t3MkjUuEDXBEWHDcjbz1q3a2HlkPIfm/ug/wA6XRVWS3eTbglsA9+nSrrKVqRmHdwLHMw28HkVXKLmtW/i3oWA5U5/Cs+OMyyYHTuaRaehNp8JEolBKkZwR9KsTT30XImZl9QBT4QAwAGABU1MlswLyO5u71LoyoWjTYN4z6+n1q9o15b2kp84BZySPOPQj09hVqaxWXLINrfoaw7gBLqSJiodTgjNK2twv0O7jcSKGXoarXN3jKRnnu3pWDo1xNFG6GVvLYhAvoev4VtXt0t28bJbxQBI1TEY4YgdT7mqJsY2tWfmwrOo+ZOp9q67wcWn0iRWP3GUgfUHJ/QViMoZNpGQRgir3g69TTrx7OdsRsNuf9k9D+B/rSqRc6bihxdmmaWsny4W+leVeJZC0jV6x4ljMaOPSvJPECkyNXn4VanTN6HtVjZJahrhwOBxXP3TMbxw/f5kPqP/AK1XfF+szaXLEtvh4ZOGVunHp6VknVrTUYhgmG4T5kEnQn0zXfBKnBQ6nNK8nzHOeIboT3/lr92Ebfx6mswGrl3aOXeUMWLEk59apMrKcEHnge9MZpaadWkRlsYi8KH5iqgkE02bUL5JWV7h1YdQMDH4V6T4A0g2WnyTFcGKB5Gb/a2nH6/yrz/V7A6jqUjxgpLnJden41TjoJPUoQ6ncozB28wEkkP3zTl1MRKVjh5z1ZqNbn1KS4ikv40KxIsSSxIArKOmcd/rWWZfNbZGrOc9FBJNZKTtruatLoaaa1P5nyrGBjuCauRa6Af3luMeqH/GseCx1ByClnIA3RnGBVl9HvEG6WVVX/pmM4ppslpG2mr2bjmXyz/tjFcrrNxE+q3BRw+WyNvOeBV5NOgXlt0h9WNK9tGv+rVUz6CnqLRE+n29zBp8ck8M0XmsXQyAjcvGCM/jW1FIJY1cdxVXUPFWp6zb2FhfPGYbKPy4dqAHHue/SjT5OWiPfkVTt0JN64Gn/wBnW3kGf7blvODY2Y7YrIug0RW4j+/Fzj1HcVad1RdzEKPU1Pb2L3OHcGOL1YYJHsP8aaepLRoy3o1bRlkDbpI1wxPUr2P9K8216H52rsvDDiY3EaoFjYsEUEkAf16Vz+v2pDNxWE4KFS66msHeNmdZ4gQ39tM2Msh3r+H/ANbNcr0FdomHXPDKe45BrlNQMkUn2R9u2AlVwADgnPPrV1NWKDsiKNyV+nFRi1824jEfGWGRSRthsetXdMiaa6+TO4A4x1z0H61pFXJZ6tDF5HhGYwRSTvcpgLEu446f48+/SvO5QDK7IMAnJHcV6qR9it4LZSB5Map8owMgY6dua5Px1YRzact5BGIrneQ0qjGeOM/lWNOupTce43CyucoYxOvlsoYPwVIyCKtJbQ2sSxQxpGnooxmsTS9dSF/J1AeVJ0Eo+6f8PrW68iMiyB1KEZDZ4x9a1FYgjsLi4lZLeCSYqpchFJIX1qtyK3dD8exeEZLho3tpWlTaVY5II6dP5VkeIvG9nq9tbJY6UVnQEySY2qSfT2zSk0rW/wCGGk3coTWSScphG/Q1nXMTQDMg2gdz0/OmSXupzn5Wjt19FGT+dUdVsLm0ujBetK0m1XIduoIyKLjsS2twL67jt4F3bmxvPQV1OraG+j3wjDpuAHzE4GSPU/Wuc8OKP7Ti4HB4rvvieYk1Qww42rt6d8KB+PTrVbRbJ62Mi2Gm2Z827u0uJh2XLBfp61auNdtmtLqWMSFIomZpCuF6dOT1rE0zTJL98nKQr95vX2FXPFhjsvDk0USoiuVjC+oJ5x78VnFt6lNLYpeEtasWvUiEhXp8rLirviSy2SSDHc1zHhW1NvP/AGg69MrGPX1P9K7TUibnTIJ2xllxn2HAz70qyvFSHDSTRy9tcz2pzBM8f+6ePyqrqeuyG63ToHwoVmXg/wCFWJk8lzn7vUfSsG4Jn3k9W5q2N2NaC+huRmJwWHO08EfhXXeB7IXupwbl3K0yZGccD5j/ACryeVsDPQivafg9DKIZDL5jNDCSz5yPmxgH9cfSm3yxciGtbHb3spaUnPU1k+JPKbQ2WWVUJcMoP8WAc/zrRuuZK89+KOrGGSK0VhiKMAgHu3J/TFcGEV583Y0qbWMOS2ikjaN1DL1Gf51RXRixO+4fyh91R1I/lVay1GeBNoKyIecP2+h6itOHU7eVdrnyTj+Lp+ddrabIs0QpYwQ9IwfduasKimMLgYHQDtSSXNtGPmuIjxnCHdn8qhfUbVAwRpXOMr8mAT75NF0gsxzxlPcetZl9l7piSTwOT9KszavgErEFXH8TZOar2a6lqlxL9gtTM6IZGEcQYoq/xc9KXNfYLC2JnScPbIzOoz8o7V1kUVzrsyT3hbykUDceDJgY4/KuLtJZri5QPIzhSWIPT16fWuiGuagBgTgAdgi/4UJ3Hy22OsVVjUIoCqowAOgrA8WwterZWQICvI0kh7hVGM/riqkd9qM53G7lVSexx+QrK1/VbyG6hCXEmVjySTnOT3/KqZKWpv2Ok3Ooyiz0+3MkgQlUXsAK0RGw0CMMMMGII9OBXE2Xie+WTAQbsEeZGxQqDxXZ2RLaAxJydw+vSirrTYRupHAXmsXccDLcJFIudvmR/Kwz7d/wqlFdxTD5G59DwadqsW+S2gXo5PH5V614a+Eum+IPDEV3LK9tcuzCMmMFSo456Hk9we1SpJK8noVJW0R47HD52oImPlJ3H6CvevhraeRot5dFSDLIsQOeoVcnj6tXI3nwd1jR7syxRi+t+m+3bcyjJOdp+bt0Geo616N4WtPsHhq3TYFaR3lP+1k4BPpwBxUYqpFUXyu9xQu5akjrmf5xgDk544rxrxvHc6jqkkqsJMkuw6HJ9K9o8T6sZrCSdo1iIj8ldp657/lmvHbstc3UkoBIzzgdBRh4RhFtO9xttvU5u33IDG4KsvY8Uksm44B4/nW3cxJLHh1B9Kz2s4jn5SPoabiUVYnz8p/CnO4QZNTLYoWGGfNWf7Ot92WVnPu1HKFzGeQucmp7G+vbGR2sp5oXkQxMYmILKeo4rWS0gjxthQY74zVpIxHGzYAO08Y9qaVhGRpVvJ88jRsN+AmRyR61tQ2gX5pOT6dq6Oz1LVPGl94ZVJfD2m29vsidWkQSvhv7h55xwPeuX8eR61pGpajOup6U9ubt1RLaVGlUFjgbeo9DWzp2V1sRz30Ltc5rEbXWqOqt8qKoJ/u8dKzBqevsMief8VUf0qs2r6hFIXmbeWOTvUcn8KzvcaTRsCJIVCoMDP512uiuX0adc/dC/wBa82HiGP8A5bQsvuhzXe+DGe8sLsqDJmLd8ozxuFVJe5IX2kc9o+mNrWr2ggHmEEgKO7HGBX0ppNimk6Za2EZBFvGEJH8R7n8SSa+bvCHjSLwjd+dHbxySJ90yAsASOvXrXpnhP4pvq1zEss4eF5QJN6DcmeoGPqD346Vz1qbnT5Ymi+K56c7VQuyXPPNXnBBINVJkya8KLfMb9DhfHt8YIktldCAu4qOoY+v4fzrkdF1ybSIbqOOGGT7THsJkXOK0fiZdsdZkjVwQm1BjthRkH8Sa5aG54w4/EV9E4L2aizmi9bizHgfWqsq4OfWp7yZIk3kjHUe/tWRJqM/XahXPTFBRpQr3PepazrTVhJIsckYTccbgeBWrHHuOT0H60CFij/iP4Ut0xS2lYdQhI/KpC6r1YD8aguJVkgkjTczOpUADqTQBl6UqW91BePCkjQyLIgYf3SD1/ClvrSC71a51IxlJJ5GmK5yqEnPFWtc06+8MbYtSs3tpWjDxxv1dT0NY8F3czAmRsKewGKxfOm0zRW3JpCEUsWAAGayrOxk1m7FurAFuBk1Z1ByINueXP6VU0i4NtqMbdidpqqa1FNnVf8KV8QeZsmtWjB/ieRAo/EE12HgfTda+HSzhktmjliaPPmK+3PI4+tegaNcvqnh3T7uRSGkgXJLZLY43fjjNYXiCPCNXNPMZwk4JJBGgpK7P/9k=", "armorC-shoulders": "data:image/jpeg;base64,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", "armorC-gloves": "data:image/jpeg;base64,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", "armorC-legs": "data:image/jpeg;base64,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", "armorC-boots": "data:image/jpeg;base64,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"}); // 裝備每部位預覽小圖（裁自 C 套預覽圖對應部位）
        const thumbImg = (id, pri) => SKIN_THUMBS[id]
          ? `<img alt="" src="${SKIN_THUMBS[id]}" style="width:54px;height:54px;object-fit:cover;border-radius:6px;border:1px solid ${pri};box-shadow:0 0 8px ${pri}66;flex:none">`
          : `<span style="font-size:28px">🗡️</span>`;
        // A 組隊狀態
        let party = null; // {id, leaderSid, members:[{sid,name,level}]}
        let pendingInvite = null; // {partyId, leaderSid, leaderName, at}
        // K 好友/私聊狀態
        let friends = lsGet("meow-ls-friends", []).filter(x => typeof x === "string");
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
        let socTab = "party", socOpen = false, socTick = null, renderTimer = null, socInputs = {};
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
        const onlineByName = name => { for(const p of online.values()) if(p.name === name) return p; return null; };
        const totalUnread = () => Object.values(unread).reduce((a, b) => a + b, 0);
        const updateBadge = () => { const n = totalUnread() + (pendingInvite ? 1 : 0);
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
        const addFriend = name => { name = String(name || "").trim().slice(0, 32);
          if(!name || name === myName()){ frameToast("名字不對喔"); return; }
          if(friends.includes(name)){ frameToast(name + " 已經是好友了"); return; }
          friends.push(name); saveFriends();
          const B = ctx.backend; if(B && B.lsFriendsSync) B.lsFriendsSync(friends).catch(() => {});
          frameToast("已加好友：" + name); scheduleRender(); };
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
            case "pose": online.set(p.sid || p.from, { sid:p.sid || p.from, from:p.from,
              name:p.name || "喵友", zone:p.zone, x:p.x, z:p.z, level:p.level,
              hp:p.hp, maxhp:p.maxhp, mount:p.mount || null, skin:p.skin || null,
              armor:p.armor || null, at:Date.now() });
              presence.set(p.sid || p.from, { name:p.name || "喵友", at:Date.now() });
              scheduleRender(); return false; // pose 照舊轉發 iframe
            case "presence": presence.set(p.sid || p.from,
              { name:p.name || "喵友", at:Date.now() }); return true;
            case "hello": presence.set(p.sid || p.from,
                { name:p.name || "喵友", at:Date.now() });
              sendBc({ g:"ls", k:"presence" }); // 回報自己在線，讓新人天梯亮綠點
              if(party && party.leaderSid === sid) partyBroadcast();
              return false;
            case "bye": online.delete(p.sid || p.from);
              presence.delete(p.sid || p.from); scheduleRender(); return false;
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
          if(mountState.on && !mountSent){ mountSent = true; sendMount(); }
          };

        // ----- 面板渲染 -----
        function scheduleRender(){ if(!socOpen || renderTimer) return;
          renderTimer = setTimeout(() => { renderTimer = null; renderPanel(); }, 700); }
        const playerRow = (p, extraBtns) => `<div style="${rowSt}">
          <div style="flex:1;min-width:0"><b>${esc(p.name)}</b>${p.mount ? " " + mountIcon(p.mount) : ""}
            <span style="color:#9aa7b8;font-size:12px">Lv.${p.level || "?"}・${esc(zoneName(p.zone))}${esc(distText(p))}</span>
            <div>${hpBar(p.hp, p.maxhp)}</div></div>${extraBtns || ""}</div>`;
        function renderParty(){ let h = "";
          if(party){ h += `<div style="font-weight:bold;margin:4px 0">我的隊伍（${party.members.length}/6）` +
              `${party.leaderSid === sid ? "・你是隊長" : ""}</div>`;
            for(const m of party.members){ const p = m.sid === sid
                ? { name:myName() + "（我）", zone:myPose && myPose.zone, level:(myPose && myPose.level) || m.level,
                    hp:myPose && myPose.hp, maxhp:myPose && myPose.maxhp,
                    mount:mountState.on ? mountState.id : null }
                : (online.get(m.sid) || { name:m.name, level:m.level, zone:"" });
              h += playerRow(p, m.sid !== sid && online.get(m.sid)
                ? `<button data-act="tp" data-arg="${esc(m.sid)}" style="${btnSt}">傳送</button>` : ""); }
            h += `<button data-act="partyLeave" style="${btnSt};margin:6px 0">` +
              `${party.leaderSid === sid ? "解散隊伍" : "離開隊伍"}</button>`; }
          else h += `<div style="color:#9aa7b8;margin:4px 0">還沒組隊，從下面在線玩家邀請吧</div>`;
          h += `<div style="font-weight:bold;margin:10px 0 2px">在線玩家（${online.size}）</div>`;
          if(!online.size) h += `<div style="color:#9aa7b8">目前沒有其他玩家在線</div>`;
          for(const p of online.values())
            h += playerRow(p,
              `<button data-act="invite" data-arg="${esc(p.sid)}" style="${btnSt}">邀請</button>` +
              `<button data-act="addFriend" data-arg="${esc(p.name)}" style="${btnSt}">加好友</button>` +
              `<button data-act="tp" data-arg="${esc(p.sid)}" style="${btnSt}">傳送</button>`);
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
              <b>${esc(name)}</b>${p && p.mount ? " " + mountIcon(p.mount) : ""}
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
          h += `<div style="color:#f3d9a4;margin:14px 0 6px;font-size:15px;letter-spacing:.08em">
            🛡️ 裝備外觀（分部位）</div>
            <div style="color:#9aa7b8;margin-bottom:8px">
            C 聖金光焰・聖騎士鎧，逐件套用卸下，跟著動作走，不改數值，其他玩家也看得到</div>`;
          const anyArmor = ARMOR_PARTS.some(x => armorState.parts[x.id]);
          h += `<div style="${rowSt};${!anyArmor ? "background:rgba(232,184,102,.10);border-radius:4px" : ""}">
            ${thumbImg("armorC", "#ffbe3c")}
            <div style="flex:1;min-width:0"><b>原本裝備</b>
            <div style="color:#9aa7b8;font-size:12px">全部卸下，照穿戴的裝備外觀顯示</div></div>
            <button data-act="armorPick" data-arg="none" style="${!anyArmor ? btnGold : btnSt}">
            ${!anyArmor ? "使用中" : "全部卸下"}</button></div>`;
          for(const pt of ARMOR_PARTS){ const sel = !!armorState.parts[pt.id];
            h += `<div style="${rowSt};${sel ? "background:linear-gradient(90deg,#ffbe3c44,transparent);border:1px solid #ffbe3c;border-radius:6px" : ""}">
              ${thumbImg("armorC-" + pt.id, "#ffbe3c")}
              <div style="flex:1;min-width:0"><b style="color:#f3d9a4">C 聖騎士鎧・${pt.name}</b>${sel ? "（使用中）" : ""}
              <div style="color:#b7a8d8;font-size:12px">只換${pt.name}部位</div></div>
              <button data-act="armorPick" data-arg="${pt.id}" style="${sel ? btnGold : btnSt}">
              ${sel ? "卸下" : "套用"}</button></div>`; }
          return h; }
        function renderPanel(){ if(!socOpen) return;
          const tabs = [["party","組隊"],["friends","好友" + (totalUnread() ? " 🔴" : "")],
            ["mount","坐騎"],["skin","外觀"]];
          const tabsHtml = tabs.map(([k, label]) =>
            `<button data-act="tab" data-arg="${k}" style="flex:1;padding:7px 2px;border:0;cursor:pointer;` +
            `border-radius:4px 4px 0 0;font-size:14px;letter-spacing:.12em;background:${socTab === k ? "rgba(232,184,102,.14)" : "transparent"};` +
            `color:${socTab === k ? "#f3d9a4" : "#9aa7b8"};border-bottom:2px solid ${socTab === k ? "#e8b866" : "transparent"}">${label}</button>`).join("");
          const bodyHtml = socTab === "party" ? renderParty() :
            socTab === "friends" ? renderFriends() :
            socTab === "skin" ? renderSkin() : renderMount();
          // 社交介面在遊戲內（iframe）：全螢幕也看得到；外層面板不再顯示
          postFrame({ k:"socialHtml", open:true, html:
            `<div style="display:flex;align-items:center;padding:8px 12px 0">
              <b style="flex:1;font-family:Cinzel,Georgia,serif;letter-spacing:.22em;color:#f3d9a4">❖ 社交</b>
              <button data-act="close" style="${btnSt}">✕ 關閉</button></div>
            <div style="display:flex;gap:2px;padding:6px 8px 0">${tabsHtml}</div>
            <div id="lsSocBody" style="overflow-y:auto;min-height:0;padding:10px 12px;font-size:14px">${bodyHtml}</div>` });
          updateBadge(); }
        function renderInviteBar(){
          postFrame({ k:"inviteHtml", html: pendingInvite ?
            `👥 <b>${esc(pendingInvite.leaderName)}</b> 邀請你組隊
            <button data-act="inviteAccept" style="${btnGold};margin-left:8px">接受</button>
            <button data-act="inviteDecline" style="${btnSt};margin-left:4px">拒絕</button>` : "" }); }
        const openPanel = tab => { socOpen = true; if(tab) socTab = tab;
          pullOfflineMsgs(); syncFriendsCloud(); renderPanel(); };
        const closePanel = () => { socOpen = false;
          postFrame({ k:"socialHtml", open:false, html:"" }); };
        function socAction(act, arg){ const p = online.get(arg);
          switch(act){
            case "tab": socTab = arg; if(arg !== "friends") chatWith = null; renderPanel(); break;
            case "close": closePanel(); break;
            case "invite": if(p) inviteToParty(p); break;
            case "addFriend": addFriend(arg); break;
            case "removeFriend": removeFriend(arg); break;
            case "friendAddInput": addFriend(socInputs.lsFriendInput || ""); socInputs.lsFriendInput = ""; break;
            case "tp": if(p){ teleportTo(p.zone, (p.x || 0) + 1.5, (p.z || 0) + 1.5);
              frameToast("傳送到 " + p.name + " 身邊"); closePanel(); } break;
            case "tpFriend": { const f = onlineByName(arg);
              if(f){ teleportTo(f.zone, (f.x || 0) + 1.5, (f.z || 0) + 1.5);
                frameToast("傳送到 " + arg + " 身邊"); closePanel(); } } break;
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
              lsSet("meow-ls-skin", skinState); sendSkin(); renderPanel(); break;
            case "armorPick": if(arg === "none") armorState.parts = allParts(false);
              else if(armorState.parts[arg] != null) armorState.parts[arg] = !armorState.parts[arg];
              lsSet("meow-ls-armor", armorState); sendArmor(); renderPanel(); break;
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
        const onFrameLoadMount = () => { sendSkin(); sendArmor(); if(mountState.on){ mountSent = true; sendMount(); }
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
          socTick = setInterval(() => { tickN++;
            const now = Date.now();
            for(const [k, p] of online) if(now - p.at > 20000) online.delete(k);
            for(const [k, p] of presence) if(now - p.at > 25000) presence.delete(k);
            if(tickN % 5 === 0) sendBc({ g:"ls", k:"presence" });
            pushOnlineNames(); // 天梯綠點名單（iframe 開天梯當下就有）
            for(const [k, r] of rooms) if(now - r.at > 35000 && !(myRoom && myRoom.id === k)) rooms.delete(k);
            if(pendingInvite && now - pendingInvite.at > 30000){
              pendingInvite = null; updateBadge(); renderInviteBar(); }
            if(party && party.leaderSid === sid){ const before = party.members.length;
              party.members = party.members.filter(m => m.sid === sid ||
                (online.get(m.sid) && now - online.get(m.sid).at < 30000));
              if(party.members.length !== before) partyBroadcast(); }
            if(myRoom && myRoom.hostSid === sid && now - lastRoomBcAt >= 10000) roomBroadcast();
            if(bossDirty) bossBroadcast(false);
            if(lsDungeonUntil && now > lsDungeonUntil) endDungeonEvent();
            if(socOpen && tickN % 2 === 0) renderPanel(); // 血條/倒數/排行每 2 秒刷新
          }, 1000);
        }
        function socialCleanup(){
          if(socTick){ clearInterval(socTick); socTick = null; }
          if(renderTimer){ clearTimeout(renderTimer); renderTimer = null; }
          try { if(myRoom && myRoom.hostSid === sid)
              sendBc({ g:"ls", k:"roomClose", roomId:myRoom.id });
            else if(myRoom) sendBc({ g:"ls", k:"roomLeave", to:myRoom.hostSid, roomId:myRoom.id });
            if(party && party.leaderSid === sid)
              sendBc({ g:"ls", k:"partyState", partyId:party.id, leaderSid:sid, members:[], dissolved:true });
            else if(party) sendBc({ g:"ls", k:"partyLeave", to:party.leaderSid, partyId:party.id });
          } catch(e){}
          party = null; myRoom = null; pendingInvite = null; socOpen = false;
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
            sendBc({ g:"ls", k:"pose", zone:m.zone, x:m.x, z:m.z, facing:m.facing,
              hero:m.hero, worn:m.worn, app:m.app, level:m.level, act:m.act, actAt:m.actAt,
              hp:m.hp, maxhp:m.maxhp, mount:mountState.on ? mountState.id : null,
              skin:skinState.on ? skinState.id : null,
              armor:armorCode() }); }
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
        const offBc = ctx.onBroadcast(recv);
        let offWorld = null;
        try { const B = ctx.backend;
          if(B && B.lsWorldConnect) offWorld = B.lsWorldConnect(recv, ok => {
            const was = worldOk; worldOk = !!ok;
            if(worldOk && !was) sendBc({ g:"ls", k:"hello" }); // 切到全站頻道：請大家重送座標
          });
        } catch(e){}
        frame.addEventListener("load", () => { sendBc({ g:"ls", k:"hello" }); sendAuthState(); updateBadge(); });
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
              /google_not_enabled/.test(t) ? "Google 登入還沒開啟（負責人設定中），先用信箱或訪客玩喔" :
              "失敗：" + t); }
        }
        sendAuthState();
        const saveTimer = setInterval(() => uploadSave(false), 8000);
        const onHide = () => { if(document.visibilityState === "hidden") uploadSave(true); };
        const onPageHide = () => uploadSave(true);
        document.addEventListener("visibilitychange", onHide);
        addEventListener("pagehide", onPageHide);
        if(saveCleanup) saveCleanup();
        saveCleanup = () => { clearInterval(saveTimer);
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
  unmount(){ silenceFrame(); document.body.classList.remove("elOn");
    if(kbCleanup){ kbCleanup(); kbCleanup = null; }
    if(mpCleanup){ mpCleanup(); mpCleanup = null; }
    if(saveCleanup){ saveCleanup(); saveCleanup = null; } },
});
})();
