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
          if(!fresh && saveCache && Date.now() - saveCacheAt < 800) return saveCache;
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
        let lsAnnText = "", lsAnnEl = null, lsCfgTimer = null;
        const applyLsConfig = cfg => { try {
          const now = Date.now();
          const annOn = cfg && cfg.announcement &&
            (!cfg.announcement_until || +new Date(cfg.announcement_until) > now);
          lsAnnText = annOn ? String(cfg.announcement) : "";
          const evOn = cfg && (!cfg.event_until || +new Date(cfg.event_until) > now);
          const ev = evOn ? { xp: +cfg.xp_mult || 1, gold: +cfg.gold_mult || 1,
            drop: +cfg.drop_mult || 1, name: cfg.event_name || "" } : { xp: 1, gold: 1, drop: 1, name: "" };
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
        syncLadder(collectSave()); // 進大廳就把角色名/等級同步到天梯（後台才看得到名字）
        const desk = matchMedia("(pointer:fine)").matches || Math.min(innerWidth, innerHeight) > 500;
        el.innerHTML = `<div id="lsWrap" style="position:fixed;left:0;top:0;width:100%;height:100dvh;z-index:15;background:#05070b;overflow:hidden">
          <iframe id="lsFrame" src="games/loststorm/index.html?v=967${desk ? "&touch=0&quality=desktop" : ""}" allow="fullscreen; autoplay" tabindex="0"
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
            name: (p.k === "pose" && charNameCache) || ctx.me.name || "喵友", seq: ++seq }, p);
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
          if(level === lastLadderUpLv && now - lastLadderUpAt < 4000) return;
          lastLadderUpAt = now; lastLadderUpLv = level;
          syncLadder(collectSave(), level, hero, stats); };
        const onMsg = e => {
          if(e.source !== frame.contentWindow) return;
          const m = e.data; if(!m || m.ls !== 1) return;
          if(m.k === "auth"){ handleAuth(m); return; }
          if(m.k === "pose"){ ladderUp(m.level, m.hero, m.stats);
            sendBc({ g:"ls", k:"pose", zone:m.zone, x:m.x, z:m.z, facing:m.facing,
              hero:m.hero, worn:m.worn, app:m.app, level:m.level, act:m.act, actAt:m.actAt }); }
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
        frame.addEventListener("load", () => { sendBc({ g:"ls", k:"hello" }); sendAuthState(); });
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
        mpCleanup = () => { removeEventListener("message", onMsg);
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
