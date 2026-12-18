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
          <iframe id="lsFrame" src="games/loststorm/index.html?v=1002${desk ? "&touch=0&quality=desktop" : ""}" allow="fullscreen; autoplay" tabindex="0"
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
        // 裝備外觀 C 聖金光焰・聖騎士鎧完整一套（2026-12-18）：整套套用、
        // 預設套用看效果，可卸下回原本裝備，不新增武器裝備、不改數值。
        const ARMORS = [{ id:"armorC", icon:"🛡️", name:"C 聖金光焰・聖騎士鎧",
          desc:"完整一套：頭盔/肩甲/胸甲/手套/腿甲/鞋子＋金白聖焰光環", pri:"#ffbe3c" }];
        let armorState = lsGet("meow-ls-armor", { id:"armorC", on:true });
        if(!ARMORS.some(x => x.id === armorState.id)) armorState = { id:"armorC", on:true };
        const sendArmor = () => postFrame({ k:"armor", armor: armorState.on ? armorState.id : null });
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
        let skinPreviewLoading=false;
        function loadSkinPreview(){
          if(window.__lsSkinPreview1&&window.__lsSkinPreview2)return;
          if(skinPreviewLoading)return; skinPreviewLoading=true;
          let done=0;
          [1,2].forEach(n=>{ const sc=document.createElement("script");
            sc.src="games/loststorm/skin-preview-"+n+".js?v=1002";
            sc.onload=sc.onerror=()=>{ if(++done===2&&socOpen&&socTab==="skin")renderPanel(); };
            document.head.appendChild(sc); });
        }
        function renderSkin(){ loadSkinPreview();
          const preview=(window.__lsSkinPreview1&&window.__lsSkinPreview2)
            ? `<img alt="發光特效武器外觀 A–L 預覽圖" src="data:image/png;base64,${window.__lsSkinPreview1}${window.__lsSkinPreview2}" style="width:100%;height:auto;display:block;border-radius:6px;margin-bottom:10px">`
            : `<div style="color:#9aa7b8;margin-bottom:10px">預覽圖載入中…</div>`;
          let h = preview + `<div style="color:#9aa7b8;margin-bottom:8px">
            套用武器外觀，不新增武器裝備、不改數值，其他玩家也看得到</div>`;
          h += `<div style="${rowSt};${!skinState.on ? "background:rgba(232,184,102,.10);border-radius:4px" : ""}">
            <span style="font-size:28px">⚔️</span>
            <div style="flex:1;min-width:0"><b>原本武器</b>
            <div style="color:#9aa7b8;font-size:12px">照裝備的武器外觀顯示</div></div>
            <button data-act="skinPick" data-arg="none" style="${!skinState.on ? btnGold : btnSt}">
            ${!skinState.on ? "使用中" : "換回原本"}</button></div>`;
          for(const sk of SKINS){ const sel = skinState.on && skinState.id === sk.id;
            h += `<div style="${rowSt};${sel ? "background:linear-gradient(90deg,${sk.pri}44,transparent);border:1px solid ${sk.pri};border-radius:6px" : ""}">
              <span style="font-size:28px;filter:drop-shadow(0 0 6px ${sk.pri})">${sk.icon}</span>
              <div style="flex:1;min-width:0"><b style="color:#e9d5ff">${sk.name}</b>${sel ? "（使用中）" : ""}
              <div style="color:#b7a8d8;font-size:12px">${sk.desc}</div></div>
              <button data-act="skinPick" data-arg="${sk.id}" style="${sel ? btnGold : btnSt}">
              ${sel ? "卸下" : "套用"}</button></div>`; }
          h += `<div style="color:#f3d9a4;margin:14px 0 6px;font-size:15px;letter-spacing:.08em">
            🛡️ 裝備外觀（完整一套）</div>
            <div style="color:#9aa7b8;margin-bottom:8px">
            整套套用到角色身上，跟著動作走，不改數值，其他玩家也看得到</div>`;
          h += `<div style="${rowSt};${!armorState.on ? "background:rgba(232,184,102,.10);border-radius:4px" : ""}">
            <span style="font-size:28px">🧥</span>
            <div style="flex:1;min-width:0"><b>原本裝備</b>
            <div style="color:#9aa7b8;font-size:12px">照穿戴的裝備外觀顯示</div></div>
            <button data-act="armorPick" data-arg="none" style="${!armorState.on ? btnGold : btnSt}">
            ${!armorState.on ? "使用中" : "換回原本"}</button></div>`;
          for(const ar of ARMORS){ const sel = armorState.on && armorState.id === ar.id;
            h += `<div style="${rowSt};${sel ? `background:linear-gradient(90deg,${ar.pri}44,transparent);border:1px solid ${ar.pri};border-radius:6px` : ""}">
              <span style="font-size:28px;filter:drop-shadow(0 0 6px ${ar.pri})">${ar.icon}</span>
              <div style="flex:1;min-width:0"><b style="color:#f3d9a4">${ar.name}</b>${sel ? "（使用中）" : ""}
              <div style="color:#b7a8d8;font-size:12px">${ar.desc}</div></div>
              <button data-act="armorPick" data-arg="${ar.id}" style="${sel ? btnGold : btnSt}">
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
            case "armorPick": if(arg === "none") armorState = { id:armorState.id, on:false };
              else if(armorState.on && armorState.id === arg) armorState = { id:arg, on:false };
              else armorState = { id:arg, on:true };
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
              armor:armorState.on ? armorState.id : null }); }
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
