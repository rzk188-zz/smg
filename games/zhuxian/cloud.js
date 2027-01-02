/* 諸仙回憶錄 A 方案攔截層（2026-12-28）：雲端獨立，接貓窩自己的雲。
 * 前端所有 API 都走 fetch(外部主機 + /v1/...)、即時走 WebSocket(外部主機/v1/ws)。
 * 本檔在遊戲載入前攔截這兩條路，遊戲本體（pack 分片）不改：
 *  - 帳號：改用貓窩帳號（meow-auth 的 uid），原作登入/註冊/訪客介面照常顯示，
 *    但身分一律是貓窩帳號，密碼不會送出、也不儲存。
 *  - 存檔：整包存貓窩 Supabase（update_242 的 zx_save_get/zx_save_put，綁 uid、
 *    版本號防覆寫）；SQL 還沒跑或離線時先存本機 zhuxian.catnest.*，之後自動搬上雲。
 *    v1778 在本機玩過的存檔（zhuxian.rt.localSave.v1）會改綁貓窩帳號遷移，
 *    不用重練；只存在外部雲端、本機沒留的進度搬不過來。
 *  - 世界宗門名單／世界聊天／世界事件：貓窩 Supabase（zx_sects／zx_chat／zx_event 系列 RPC）
 *    ＋ realtime 頻道 zhuxian-world，貓窩玩家互看宗門、即時聊天、在線名單、行軍廣播。
 *  - 仙盟／戰爭／交易／尋寶／王城等其餘多人系統第一版用前端內建本機模擬：
 *    能自己玩、數值照前端公式，但不跟其他玩家結算（宣戰/攻打只在本機成立，
 *    對方不會收到、也不會被扣資源）。推播／禮包碼／作者留言／管理後台沒有，
 *    介面會顯示停用或明確訊息，不會假裝成功。
 * 完全不連外部 API/WS；index.html 的 CSP 也已移除外部主機。
 * v3.153 上游「三界合一」移除選界 UI（訪客/註冊/開宗/地圖頁籤只剩青冥界）：
 *    貓窩三界存檔各一份、沒有合併，照搬會讓赤霄/玄冥存檔進不去，故本檔調整——
 *    目前界別沒有已開宗存檔、其他界有（本機或貓窩雲端）時，進遊戲前自動切回有存檔的界；
 *    也可用 ?realm=chixiao|xuanming|qingming 直接指定界別。不新增任何介面。
 *    多界都有存檔時停留在上次的界，遊戲內暫無切界入口（?realm= 為支援路徑）。
 * v3.154 獎勵重置靠伺服器在存檔注入 _rewardResetGen/_rewardResetFields，貓窩存檔沒有
 *    這兩個欄位 → 前端重置邏輯不觸發、不假裝重置（已領狀態照舊）。
 * v3.155 VIP 顯示靠 /v1/save 回傳的 vipLedger 帳本，貓窩沒有帳本、VIP 在各界存檔內，
 *    本檔不回 vipLedger → 開宗畫面不顯示帳號 VIP、不假裝；得勢施展 x1.25 純前端演算照常。
 * v3.156 排行榜載入三態純前端顯示照常。
 */
(function () {
  "use strict";
  var REALMS = ["qingming", "chixiao", "xuanming"];
  var WORLD2REALM = { world1: "qingming", world2: "chixiao", world3: "xuanming" };
  var AUTHOR_HOSTS = [
    "zhuxian-realtime-phase1.zhuxian-realtime.workers.dev",
    "zhuxian-huiyilu-test.zhuxian-realtime.workers.dev",
    "zhuxian-huiyilu.pages.dev",
    "zhuxian-huiyilu-test.pages.dev"
  ];
  var OPENED_AT = "2026-12-16T16:00:00.000Z"; // 與前端內建開服日一致（王城 45 天）
  var cfg = (typeof window !== "undefined" && window.MEOW_CONFIG) || {};
  var SB_URL = cfg.API_URL || cfg.SUPABASE_URL || "";
  var SB_KEY = cfg.SUPABASE_ANON_KEY || "";

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function lsJson(k, dflt) {
    try { var v = JSON.parse(lsGet(k) || "null"); return v == null ? dflt : v; }
    catch (e) { return dflt; }
  }
  function nowIso() { return new Date().toISOString(); }
  function hashNum(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) % 2000000000 + 1;
  }
  function realmOf(r) { return REALMS.indexOf(r) >= 0 ? r : "qingming"; }
  function activeRealm() { return realmOf(lsGet("zhuxian.rt.activeRealm.v1") || "qingming"); }
  function setActiveRealm(r) { lsSet("zhuxian.rt.activeRealm.v1", realmOf(r)); }
  /* v3.153 選界移除調整（本機段）：?realm= 指定優先；目前界別本機沒有已開宗存檔、
     其他界有時切回有存檔的界，避免存檔看起來消失。目前界別有存檔就永遠不動。 */
  function foundedLocal(realm) {
    var saves = lsJson("zhuxian.rt.localSave.v1", {});
    var e = saves && saves[realm];
    if (e && e.state) {
      if (typeof e.state === "string" && e.state.indexOf('"founded":true') >= 0) return true;
      if (typeof e.state === "object" && e.state.founded) return true;
    }
    var store = lsJson("zhuxian.catnest.cloud." + realm, null);
    return !!(store && store.data && store.data.game && store.data.game.founded);
  }
  function resolveRealmLocal() {
    try {
      var q = new URLSearchParams(window.location.search || "");
      var want = q.get("realm");
      if (want && REALMS.indexOf(want) >= 0) { setActiveRealm(want); return; }
    } catch (e) {}
    if (foundedLocal(activeRealm())) return;
    for (var i = 0; i < REALMS.length; i++) {
      if (REALMS[i] !== activeRealm() && foundedLocal(REALMS[i])) {
        setActiveRealm(REALMS[i]);
        return;
      }
    }
  }

  /* ---------- 貓窩身分 ---------- */
  function catSession() {
    var raw = lsJson("meow-auth", null);
    if (!raw || typeof raw !== "object") return null;
    var s = raw.access_token ? raw : (raw.currentSession || raw.session || raw.data || null);
    if (!s || !s.access_token) return null;
    return s;
  }
  function deviceId() {
    var id = lsGet("zhuxian.catnest.device");
    if (!id) {
      id = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      lsSet("zhuxian.catnest.device", id);
    }
    return id;
  }
  var session0 = catSession();
  var catUid = session0 && session0.user && session0.user.id ? String(session0.user.id) : null;
  var playerId = catUid ? "cat:" + catUid : "dev:" + deviceId();
  var tokenMarker = "catnest:" + playerId;
  var catName = (lsGet("mw_name") || "").trim();

  function profileOf(realm) {
    var saves = lsJson("zhuxian.rt.localSave.v1", {});
    var e = saves && saves[realm];
    return (e && e.profile) || null;
  }
  function masterNameOf(realm) {
    var p = profileOf(realm);
    if (p && p.masterName) return String(p.masterName);
    var sect = lsJson("zhuxian.catnest.sect." + realm, null);
    if (sect && sect.masterName) return String(sect.masterName);
    return catName || "無名修士";
  }
  function playerObj(realm, displayName) {
    return {
      id: playerId,
      displayName: displayName || masterNameOf(realm),
      realm: realm,
      username: catName || "貓窩玩家",
      accountType: "account",
      mustChangePassword: false,
      uid: hashNum(playerId),
      createdAt: lsGet("zhuxian.catnest.since") || nowIso()
    };
  }

  /* ---------- 本機遷移：舊身分 → 貓窩身分（遊戲載入前同步完成） ----------
   * 不先改的話，遊戲發現 localSave.playerId 跟登入身分不同會整包清掉（JA），
   * 所以這裡先把 localSave/localWorld/saveBranch 的歸屬改成貓窩 playerId，
   * cloudVersion 清空（那是外部雲端的版本號），進度本身不動。 */
  function seedIdentity() {
    if (!lsGet("zhuxian.catnest.since")) lsSet("zhuxian.catnest.since", nowIso());
    var owner = lsGet("zhuxian.catnest.owner");
    var keys = ["zhuxian.rt.guests.v1", "zhuxian.rt.refresh.v1",
      "zhuxian.rt.localSave.v1", "zhuxian.rt.localWorld.v1"];
    if (owner && owner !== playerId) {
      // 同一台裝置換了貓窩帳號：前一個帳號的本機進度先收起來，不讓新帳號接手或洗掉
      var backup = {};
      keys.forEach(function (k) { backup[k] = lsGet(k); });
      lsSet("zhuxian.catnest.backup." + owner, JSON.stringify(backup));
      var mine = lsJson("zhuxian.catnest.backup." + playerId, null);
      keys.forEach(function (k) {
        if (mine && mine[k]) lsSet(k, mine[k]); else lsDel(k);
      });
    }
    var saves = lsJson("zhuxian.rt.localSave.v1", {});
    var worlds = lsJson("zhuxian.rt.localWorld.v1", {});
    var guests = lsJson("zhuxian.rt.guests.v1", {});
    var refresh = {};
    var seedRealms = {};
    seedRealms[activeRealm()] = true;
    REALMS.forEach(function (r) {
      if (guests[r] || saves[r]) seedRealms[r] = true;
      if (saves[r] && saves[r].playerId !== playerId) {
        saves[r].playerId = playerId;
        saves[r].cloudVersion = null;
      }
      if (worlds[r]) worlds[r].ownerId = playerId;
      var branch = lsJson("zhuxian.rt.saveBranch." + r + ".v1", null);
      if (branch && branch.playerId !== playerId) {
        branch.playerId = playerId;
        branch.baseVersion = null;
        lsSet("zhuxian.rt.saveBranch." + r + ".v1", JSON.stringify(branch));
      }
    });
    Object.keys(seedRealms).forEach(function (r) {
      var old = guests[r] || {};
      guests[r] = {
        token: tokenMarker,
        playerId: playerId,
        displayName: masterNameOf(r) !== "無名修士" ? masterNameOf(r)
          : (old.displayName || catName || "無名修士"),
        realm: r,
        createdAt: old.createdAt || lsGet("zhuxian.catnest.since") || nowIso(),
        username: catName || "貓窩玩家",
        accountType: "account",
        mustChangePassword: false,
        uid: hashNum(playerId)
      };
      refresh[r] = { token: tokenMarker, playerId: playerId };
    });
    // 沒種到的界若留著舊 token 也一併清掉，避免任何舊憑證殘留
    REALMS.forEach(function (r) { if (!seedRealms[r]) delete guests[r]; });
    lsSet("zhuxian.rt.guests.v1", JSON.stringify(guests));
    lsSet("zhuxian.rt.refresh.v1", JSON.stringify(refresh));
    lsSet("zhuxian.rt.localSave.v1", JSON.stringify(saves));
    lsSet("zhuxian.rt.localWorld.v1", JSON.stringify(worlds));
    if (lsGet("zhuxian.catnest.seededFor") !== playerId) {
      // 第一次接貓窩雲：清掉舊世界的登出狀態，直接以貓窩帳號進遊戲。
      // 之後若使用者自己在遊戲裡登出，seededFor 已是自己，登出狀態會被尊重。
      lsDel("zhuxian.rt.signedOut.v1");
      lsSet("zhuxian.catnest.seededFor", playerId);
    }
    lsSet("zhuxian.catnest.owner", playerId);
  }
  try { resolveRealmLocal(); } catch (e) {}
  try { seedIdentity(); } catch (e) { /* 遷移失敗也不擋遊戲，存檔走本機 */ }

  /* ---------- 貓窩 Supabase RPC ---------- */
  var sqlMissingAt = 0;
  function ApiError(status, code, message, details) {
    var e = new Error(message || code || "error");
    e.status = status; e.code = code; e.details = details;
    return e;
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function freshToken() {
    var s = catSession();
    if (!s) return null;
    var exp = Number(s.expires_at || 0) * 1000;
    if (!exp || exp > Date.now() + 60000) return s.access_token;
    // 憑證快過期：iframe 裡不自己刷新（跟貓窩主頁搶 refresh 會互相撤銷 session），
    // 等主頁自動刷新寫回 meow-auth；獨立開諸仙頁面時才自己刷新一次並寫回。
    for (var i = 0; i < 6; i++) {
      await sleep(500);
      s = catSession();
      if (s && Number(s.expires_at || 0) * 1000 > Date.now() + 60000) return s.access_token;
    }
    if (window.parent === window && s && s.refresh_token && SB_URL && SB_KEY) {
      try {
        var r = await realFetch(SB_URL + "/auth/v1/token?grant_type=refresh_token", {
          method: "POST",
          headers: { apikey: SB_KEY, "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: s.refresh_token })
        });
        if (r.ok) {
          var j = await r.json();
          if (j && j.access_token) {
            lsSet("meow-auth", JSON.stringify(j));
            if (j.refresh_token) lsSet("mw_rt_bak", j.refresh_token);
            return j.access_token;
          }
        }
      } catch (e) {}
    }
    s = catSession();
    return s ? s.access_token : null;
  }
  async function rpc(name, args) {
    if (!SB_URL || !SB_KEY || !catUid) throw ApiError(0, "no_cat_account", "沒有貓窩帳號");
    if (sqlMissingAt && Date.now() - sqlMissingAt < 60000) {
      throw ApiError(404, "sql_missing", "update_242 尚未執行");
    }
    var token = await freshToken();
    if (!token) throw ApiError(401, "no_cat_account", "貓窩登入憑證不存在");
    var ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 12000) : null;
    try {
      var r = await realFetch(SB_URL + "/rest/v1/rpc/" + name, {
        method: "POST",
        headers: {
          apikey: SB_KEY,
          Authorization: "Bearer " + token,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(args || {}),
        signal: ctl ? ctl.signal : undefined
      });
      var text = await r.text();
      var j = null;
      try { j = text ? JSON.parse(text) : null; } catch (e) {}
      if (!r.ok) {
        var msg = (j && (j.message || j.hint || j.code)) || ("HTTP " + r.status);
        if (r.status === 404 || /PGRST202|schema cache|could not find the function|function .* does not exist/i.test(String(msg))) {
          sqlMissingAt = Date.now();
          throw ApiError(404, "sql_missing", "update_242 尚未執行");
        }
        throw ApiError(r.status, "rpc_error", String(msg));
      }
      sqlMissingAt = 0;
      return j;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  /* ---------- 本機備援存檔（SQL 未跑／離線／未登入貓窩時） ---------- */
  function localSaveStore(realm) { return lsJson("zhuxian.catnest.cloud." + realm, null); }
  function setLocalSaveStore(realm, v) {
    lsSet("zhuxian.catnest.cloud." + realm, JSON.stringify(v));
  }

  async function saveGet(realm) {
    try {
      var r = await rpc("zx_save_get", { p_realm: realm });
      if (r && r.data) {
        setLocalSaveStore(realm, { version: r.version, data: r.data, updatedAt: r.updated_at });
        return { save: { version: r.version, data: r.data, updatedAt: r.updated_at } };
      }
      // 雲端還沒有：本機備援若有進度（SQL 未跑期間玩的），先回本機版，
      // 下一次存檔會以它的版本號搬上雲（zx_save_put 允許 base>0 新增）。
      var local = localSaveStore(realm);
      if (local && local.data && local.data.game && local.data.game.founded) {
        return { save: { version: local.version, data: local.data, updatedAt: local.updatedAt } };
      }
      return { save: { version: 0, data: null, updatedAt: nowIso() } };
    } catch (e) {
      var l = localSaveStore(realm);
      if (l && l.data) {
        return { save: { version: l.version, data: l.data, updatedAt: l.updatedAt } };
      }
      return { save: { version: 0, data: null, updatedAt: nowIso() } };
    }
  }
  async function savePut(realm, body) {
    var data = body && body.data;
    var base = Number(body && (body.baseVersion != null ? body.baseVersion : body.expectedVersion)) || 0;
    try {
      var r = await rpc("zx_save_put", { p_realm: realm, p_base_version: base, p_data: data });
      if (r && r.ok) {
        setLocalSaveStore(realm, { version: r.version, data: data, updatedAt: r.updated_at });
        return { version: r.version, updatedAt: r.updated_at };
      }
      if (r && r.save) {
        // 版本衝突：回 409 + 雲端存檔，前端會自動合併後重送（code 不能用 stale_save，
        // 那條路前端只備份不合併）。
        throw ApiError(409, "version_conflict", "雲端已有較新的進度", {
          save: { version: r.save.version, data: r.save.data, updatedAt: r.save.updated_at }
        });
      }
      throw ApiError(400, "save_rejected", "存檔被拒絕");
    } catch (e) {
      if (e && e.status === 409) throw e;
      // SQL 未跑／離線／憑證問題：先存本機備援，版本照樣往上走，之後自動搬上雲。
      var cur = localSaveStore(realm);
      if (cur && cur.data && cur.data.game && cur.data.game.founded &&
          cur.version !== base && JSON.stringify(cur.data) !== JSON.stringify(data)) {
        throw ApiError(409, "version_conflict", "本機已有較新的進度", {
          save: { version: cur.version, data: cur.data, updatedAt: cur.updatedAt }
        });
      }
      var version = (cur ? Number(cur.version) || 0 : base) + 1;
      if (version <= base) version = base + 1;
      var at = nowIso();
      setLocalSaveStore(realm, { version: version, data: data, updatedAt: at });
      return { version: version, updatedAt: at };
    }
  }
  /* 伺服器結算型動作（攻打掠奪等）需要「改雲端存檔並 bump 版本」，
   * 前端用 saveVersion 對帳（qA）。這裡讀現行存檔、套用資源增減、寫回。 */
  async function mutateSaveResources(realm, delta) {
    var cur = await saveGet(realm);
    var save = cur && cur.save;
    if (!save || !save.data || !save.data.game) return null;
    var data = JSON.parse(JSON.stringify(save.data));
    data.game.resources = data.game.resources || {};
    Object.keys(delta).forEach(function (k) {
      data.game.resources[k] = (Number(data.game.resources[k]) || 0) + delta[k];
    });
    var r = await savePut(realm, { data: data, baseVersion: save.version });
    return r.version;
  }

  /* ---------- 世界宗門名單 ---------- */
  var sectCache = {}; // realm -> [sect]
  function ownSect(realm) { return lsJson("zhuxian.catnest.sect." + realm, null); }
  async function sectsGet(realm, limit) {
    var list = null;
    try {
      var r = await rpc("zx_sects", { p_realm: realm, p_limit: limit || 120 });
      if (Array.isArray(r)) list = r;
    } catch (e) {}
    if (!list) {
      var own = ownSect(realm);
      list = own ? [own] : [];
    } else {
      var mine = ownSect(realm);
      if (mine && !list.some(function (s) { return s.playerId === playerId; })) {
        list = list.concat([mine]);
      }
    }
    sectCache[realm] = list;
    return list;
  }
  async function sectPut(realm, body) {
    var sect = Object.assign({}, body || {}, {
      playerId: playerId, realm: realm, isAuthor: false,
      uid: hashNum(playerId), updatedAt: nowIso(), lastSeenAt: nowIso()
    });
    lsSet("zhuxian.catnest.sect." + realm, JSON.stringify(sect));
    try {
      var r = await rpc("zx_sect_put", { p_realm: realm, p_sect: sect });
      if (r && r.playerId) sect = r;
    } catch (e) {}
    var list = sectCache[realm] || [];
    sectCache[realm] = list.filter(function (s) { return s.playerId !== playerId; }).concat([sect]);
    broadcast({ type: "sect.updated", realm: realm, payload: { sect: sect }, ts: nowIso() });
    return { sect: sect };
  }
  function splitSectName(name) {
    var i = String(name || "").indexOf("｜");
    if (i > 0) return { sectName: name.slice(0, i), masterName: name.slice(i + 1) };
    return { sectName: String(name || ""), masterName: null };
  }
  async function nameCheck(realm, q) {
    var list = await sectsGet(realm, 240);
    var conflicts = [], ownDuplicate = [], suggestions = {};
    function check(field, value, pick) {
      var v = (value || "").trim().toLowerCase();
      if (!v) return;
      list.forEach(function (s) {
        var cand = pick(s);
        if (!cand || cand.trim().toLowerCase() !== v) return;
        if (s.playerId === playerId) ownDuplicate.push({ field: field, name: cand });
        else conflicts.push({ field: field, name: cand });
      });
      if (conflicts.some(function (c) { return c.field === field; })) {
        suggestions[field] = [value.slice(0, 6) + "二", value.slice(0, 6) + "三"];
      }
    }
    check("sect", q.get("sectName"), function (s) { return splitSectName(s.name).sectName; });
    check("master", q.get("masterName"), function (s) {
      return s.masterName || splitSectName(s.name).masterName;
    });
    check("alliance", q.get("allianceName"), function (s) { return s.allianceName; });
    check("allianceTag", q.get("allianceTag"), function (s) { return s.allianceTag; });
    return {
      available: conflicts.length === 0,
      conflicts: conflicts, ownDuplicate: ownDuplicate, suggestions: suggestions
    };
  }

  /* ---------- 世界事件 ---------- */
  async function eventsGet(realm) {
    try {
      var r = await rpc("zx_events_get", { p_realm: realm, p_limit: 80 });
      if (Array.isArray(r)) return r;
    } catch (e) {}
    return lsJson("zhuxian.catnest.events." + realm, []);
  }
  async function eventPost(realm, body) {
    var ev = null;
    try {
      ev = await rpc("zx_event_post", {
        p_realm: realm, p_kind: body.kind || "system", p_body: body.body || "",
        p_coord: body.coord || null, p_dedupe: body.dedupeKey || null
      });
    } catch (e) {}
    if (!ev || !ev.id) {
      ev = {
        id: "zxlocal" + Date.now().toString(36), realm: realm,
        kind: body.kind || "system", body: body.body || "",
        coord: body.coord || null, actorPlayerId: playerId, createdAt: nowIso()
      };
      var list = lsJson("zhuxian.catnest.events." + realm, []);
      if (!body.dedupeKey || !list.some(function (x) { return x.dedupeKey === body.dedupeKey; })) {
        list.push(Object.assign({ dedupeKey: body.dedupeKey || null }, ev));
        lsSet("zhuxian.catnest.events." + realm, JSON.stringify(list.slice(-80)));
      }
    }
    broadcast({ type: "event.message", realm: realm, payload: { event: ev }, ts: nowIso() });
    return { event: ev };
  }

  /* ---------- 本機模擬狀態（宣戰／攻打／去重） ---------- */
  function simList(key) { return lsJson("zhuxian.catnest." + key, []); }
  function setSimList(key, v) { lsSet("zhuxian.catnest." + key, JSON.stringify(v.slice(-120))); }
  function dedupeSeen(key) {
    var seen = lsJson("zhuxian.catnest.dedupe", {});
    if (seen[key]) return true;
    seen[key] = Date.now();
    var keys = Object.keys(seen);
    if (keys.length > 400) keys.slice(0, keys.length - 400).forEach(function (k) { delete seen[k]; });
    lsSet("zhuxian.catnest.dedupe", JSON.stringify(seen));
    return false;
  }

  /* ---------- API 路由 ---------- */
  async function handleApi(path, method, body) {
    var qIndex = path.indexOf("?");
    var pathname = qIndex >= 0 ? path.slice(0, qIndex) : path;
    var q = new URLSearchParams(qIndex >= 0 ? path.slice(qIndex + 1) : "");
    var realm = activeRealm();
    var ok = function (obj) { return { status: 200, body: obj }; };
    var err = function (status, code, message) {
      return { status: status, body: { error: { code: code, message: message } } };
    };
    var localSim = function () {
      // 前端有本機 fallback 的端點回錯誤，觸發它自己的本地模擬（數值照前端公式）
      return err(501, "local_sim", "貓窩世界第一版此系統走本機模擬");
    };

    /* 版本門檻：永遠放行，不擋舊版 */
    if (pathname === "/v1/client-config") {
      return ok({ saveGzip: true, mailDedup: false, minClientVersion: null,
        writeEpoch: false, rebirth: false, masterCultivation: false, market: false });
    }
    /* 帳號：全部映射到貓窩身分，密碼不送出不儲存 */
    if (pathname === "/v1/guest" || pathname.indexOf("/v1/auth/") === 0) {
      if (pathname === "/v1/auth/logout" || pathname === "/v1/auth/logout-all") {
        return ok({ ok: true });
      }
      var r2 = realmOf((body && body.realm) || realm);
      return ok({
        player: playerObj(r2, body && body.displayName),
        token: tokenMarker, refreshToken: tokenMarker
      });
    }
    if (pathname === "/v1/me") return ok({ player: playerObj(realm) });

    /* 存檔 */
    if (pathname === "/v1/save") {
      if (method === "PUT") {
        try { return ok(await savePut(realm, body || {})); }
        catch (e) {
          return { status: e.status || 500, body: { error: {
            code: e.code || "save_error", message: e.message, details: e.details } } };
        }
      }
      return ok(await saveGet(realm));
    }

    /* 世界 */
    if (pathname === "/v1/world/realm") {
      return ok({ realmInfo: {
        realm: realm, openedAt: OPENED_AT, serverTime: nowIso(),
        capitalUnlockAt: new Date(Date.parse(OPENED_AT) + 45 * 86400000).toISOString(),
        capitalUnlockDay: 45, timezone: "Asia/Taipei"
      } });
    }
    if (pathname === "/v1/world/sects") {
      var limit = Number(q.get("limit")) || 120;
      return ok({ sects: await sectsGet(realm, limit) });
    }
    if (pathname === "/v1/world/sect" && method === "PUT") {
      return ok(await sectPut(realm, body || {}));
    }
    if (pathname === "/v1/world/view") {
      var vr = realmOf(q.get("realm") || realm);
      return ok({
        sects: await sectsGet(vr, 240), treasures: [],
        events: await eventsGet(vr), allianceBuildings: [],
        homeRealm: vr, readOnly: true,
        realmInfo: {
          realm: vr, openedAt: OPENED_AT, serverTime: nowIso(),
          capitalUnlockAt: new Date(Date.parse(OPENED_AT) + 45 * 86400000).toISOString(),
          capitalUnlockDay: 45, timezone: "Asia/Taipei"
        }
      });
    }
    if (pathname === "/v1/world/name-check") return ok(await nameCheck(realm, q));
    if (pathname === "/v1/world/alliance-rename") return ok({ updated: 1 });
    if (pathname === "/v1/world/power-percentiles") {
      var powers = (await sectsGet(realm, 240))
        .map(function (s) { return Number(s.power) || 0; }).sort(function (a, b) { return a - b; });
      var pct = function (p) {
        return powers.length ? powers[Math.min(powers.length - 1, Math.floor(powers.length * p))] : 0;
      };
      return ok({ sampleSize: powers.length,
        percentiles: { p50: pct(0.5), p75: pct(0.75), p90: pct(0.9), p95: pct(0.95), p99: pct(0.99) } });
    }

    /* 世界事件 */
    if (pathname === "/v1/events") {
      if (method === "POST") return ok(await eventPost(realm, body || {}));
      return ok({ events: await eventsGet(realm) });
    }

    /* 宣戰（本機成立，對方不會收到） */
    if (pathname === "/v1/wars") {
      return ok({ declarations: simList("wars." + realm) });
    }
    if (pathname === "/v1/wars/declare") {
      var wars = simList("wars." + realm);
      var decl = {
        id: "zxwar" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        attackerId: playerId, defenderId: (body && body.targetPlayerId) || "",
        declaredAt: nowIso(),
        effectiveAt: new Date(Date.now() + 6 * 3600000).toISOString(),
        status: "declared"
      };
      wars.unshift(decl); setSimList("wars." + realm, wars);
      return ok({ declaration: decl });
    }
    if (pathname === "/v1/wars/cancel") {
      var wid = body && (body.declarationId || body.warId || body.id);
      setSimList("wars." + realm,
        simList("wars." + realm).filter(function (w) { return w.id !== wid; }));
      return ok({ ok: true });
    }

    /* 宗門攻打：begin 本機建檔，resolve 照前端本地公式結算掠奪（不扣對方） */
    if (pathname === "/v1/sect-attack/begin") {
      var attacks = simList("attacks." + realm);
      var target = (sectCache[realm] || []).filter(function (s) {
        return s.playerId === (body && body.targetPlayerId);
      })[0];
      var atk = {
        id: "zxatk" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        targetPlayerId: (body && body.targetPlayerId) || "",
        targetPower: target ? Number(target.power) || 0 : 0,
        targetAlignment: target && target.faction === "villain" ? "villain" : "righteous",
        mode: (body && body.mode) || "sneak", createdAt: Date.now(), resolved: false
      };
      attacks.push(atk); setSimList("attacks." + realm, attacks);
      return ok({ attackId: atk.id });
    }
    if (pathname === "/v1/sect-attack/resolve") {
      var list2 = simList("attacks." + realm);
      var rec = list2.filter(function (a) { return a.id === (body && body.attackId); })[0];
      if (rec && rec.resolved) {
        return ok({ win: !!(body && body.win), loot: {}, bounty: 0, duplicate: true,
          saveVersion: null, message: "此攻打已結算。" });
      }
      if (rec) { rec.resolved = true; setSimList("attacks." + realm, list2); }
      var win = !!(body && body.win);
      var loot = {}, bounty = 0;
      if (win && rec && Date.now() - rec.createdAt <= 7200000) {
        var m = 0.06;
        var own = ownSect(realm);
        if (own && own.faction === "villain") m *= 1.3;
        if (rec.targetAlignment === "villain") m *= 1.4;
        var h = Math.min(200000, Math.max(600, Math.round(rec.targetPower * 2.2 * m)));
        loot = { stone: h, material: Math.round(h * 0.7),
          herb: Math.round(h * 0.5), food: Math.round(h * 0.8) };
        if (rec.mode === "bounty") {
          bounty = Math.min(50000, 5000 + Math.floor(rec.targetPower * 0.5));
        }
      }
      var version = null;
      var total = Object.assign({}, loot, { stone: (loot.stone || 0) + bounty });
      if (Object.keys(total).some(function (k) { return total[k]; })) {
        try { version = await mutateSaveResources(realm, total); } catch (e) {}
      }
      return ok({ win: win, loot: loot, bounty: bounty, duplicate: false,
        saveVersion: version,
        message: win ? "攻打結算完成（貓窩世界第一版不扣對方資源）。"
                     : "攻打失利，隊伍撤回休整。" });
    }

    /* 仙盟：本機模擬。sync 回自己的角色與科技，不踢人；互助回錯誤觸發前端本地互助 */
    if (pathname === "/v1/alliance/sync") {
      return ok({
        role: (body && body.claimRole) || "member",
        members: [{ playerId: playerId, role: (body && body.claimRole) || "member" }],
        tech: (body && body.tech) || {}, techProgress: (body && body.techProgress) || {}
      });
    }
    if (pathname === "/v1/alliance/rallies") return ok({ rallies: [] });
    if (pathname === "/v1/alliance/helps") return ok({ helps: [] });
    if (pathname.indexOf("/v1/alliance/helps/") === 0) return localSim();
    if (pathname === "/v1/alliance/logs") return ok({ logs: [] });
    if (pathname === "/v1/alliance/buildings") return ok({ buildings: [] });
    if (pathname === "/v1/alliance/buildings/sync") {
      return ok({ buildings: (body && body.buildings) || [] });
    }
    if (pathname === "/v1/alliance/cloud") {
      return ok({ notice: null, tree: null, gifts: [], buildings: [] });
    }
    if (pathname === "/v1/alliance/cloud/migrate") return ok({ ok: true });
    if (pathname === "/v1/alliance/notice") return ok({ ok: true });
    if (pathname === "/v1/alliance/focus") return ok({ focusBranch: (body && body.branch) || null });
    if (pathname === "/v1/alliance/donate-attempts") return ok({ attempts: null });
    if (pathname === "/v1/alliance/donate") return ok({});
    if (pathname === "/v1/alliance/tree") {
      var lt = Math.max(0, Math.floor(Number(body && body.localTotal) || 0));
      return ok({ total: lt, mine: lt, contributors: 1, top: [] });
    }
    if (pathname === "/v1/alliance/gifts") return ok({}); // 不給 serverId，禮物走前端本地領取
    if (pathname.indexOf("/v1/alliance/gifts/") === 0) return ok({ claimedCount: 0, reward: {} });
    /* v3.145 仙盟精研：靈砂來自坊市（貓窩未開放、無來源），捐獻/領取誠實降級不假裝入帳 */
    if (pathname === "/v1/alliance/donate-sand" || pathname === "/v1/alliance/weekly-claim" ||
        pathname === "/v1/alliance/offering-claim") {
      return err(400, "not_available", "貓窩世界坊市尚未開放，仙盟靈砂捐獻與精研領取未結算。");
    }
    if (pathname.indexOf("/v1/alliance/rally") === 0) return localSim();
    if (pathname.indexOf("/v1/alliance/") === 0) return ok({ ok: true });

    /* 社交：好友申請只在本機成立（對方不會收到），私訊走前端本地紀錄 */
    if (pathname === "/v1/social/friends") {
      return ok({ friends: [], incoming: [], outgoing: [], blocked: [] });
    }
    if (pathname === "/v1/social/block" || pathname === "/v1/social/blocks") {
      return ok({ blocked: (body && body.blocked) || [] });
    }
    if (pathname === "/v1/social/friend-request") return ok({ status: "pending" });
    if (pathname.indexOf("/v1/social/friend-") === 0) return ok({ ok: true });
    if (pathname === "/v1/social/dms") {
      return method === "POST" ? ok({ ok: true }) : ok({ dms: [] });
    }
    if (pathname === "/v1/social/dms/read") return ok({ ok: true });
    if (pathname === "/v1/social/likes") return ok({ likes: 0, likedByMe: false });
    if (pathname === "/v1/social/like") {
      return ok({ likes: body && body.liked ? 1 : 0, likedByMe: !!(body && body.liked) });
    }
    if (pathname === "/v1/social/invite") {
      var code = "";
      var seed = hashNum(playerId);
      var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      for (var i = 0; i < 8; i++) { code += chars[seed % chars.length]; seed = Math.floor(seed / 7) + i * 131; }
      return ok({ code: code, invitedCount: 0 });
    }
    if (pathname === "/v1/social/invite/redeem") {
      return err(400, "not_available", "貓窩世界第一版邀請獎勵尚未開放，未發放獎勵。");
    }
    if (pathname === "/v1/social/spar") {
      return ok({ rewardGranted: false, reward: null, duplicate: false,
        notice: "切磋參悟完成（貓窩世界第一版切磋不發獎勵）。" });
    }
    if (pathname === "/v1/gift/send") {
      return err(400, "not_available", "貓窩世界第一版贈禮尚未開放，未扣除靈石。");
    }
    if (pathname === "/v1/social/borrow") {
      return err(400, "not_available", "貓窩世界第一版借脈尚未開放，未入帳。");
    }
    if (pathname === "/v1/scout/intel") {
      var tgt = (sectCache[realm] || []).filter(function (s) {
        return s.playerId === (body && body.targetPlayerId);
      })[0];
      return ok({ intel: {
        targetKey: (body && body.targetPlayerId) || "",
        heroes: [], defenseUnits: [],
        power: tgt ? Number(tgt.power) || 0 : 0,
        sectName: tgt ? splitSectName(tgt.name).sectName : "",
        masterName: tgt ? (tgt.masterName || "") : ""
      } });
    }

    /* 信件／競技場／擊殺：本地紀錄為準，不假裝伺服器結算 */
    if (pathname.indexOf("/v1/mail/") === 0) {
      if (pathname === "/v1/mail/inbox") return ok({ mails: [], cursor: null });
      if (pathname === "/v1/mail/details") return ok({ details: {} });
      if (pathname === "/v1/mail/read-state") {
        return method === "POST" ? ok({ ok: true }) : ok({ keys: [], cursor: null });
      }
      if (pathname === "/v1/mail/dedup") {
        return method === "POST" ? ok({ ok: true }) : ok({ pruned: [], claimed: [] });
      }
      return ok({ ok: true });
    }
    if (pathname === "/v1/arena/settle") return localSim(); // 本地積分不被伺服器覆寫
    if (pathname === "/v1/arena/attempts/grant") return ok({ ok: true });
    if (pathname.indexOf("/v1/arena/inbox") === 0) {
      return ok({ points: 1000, peak: 1000, season: 1, defenses: [], cursor: null });
    }
    if (pathname === "/v1/kills/record") {
      var dup = body && body.battleId ? dedupeSeen("kills:" + body.battleId) : false;
      return ok({ applied: !dup, totalKills: 0, pveTotalKills: 0 });
    }

    /* 農田 */
    if (pathname === "/v1/farm/state") return ok({ plots: (body && body.plots) || [] });
    if (pathname === "/v1/farm/visit") {
      return ok({ plots: [], helpUsedToday: 0, helpDailyLimit: 10, helpedKeys: [] });
    }
    if (pathname.indexOf("/v1/farm/") === 0) return ok({ ok: true });

    /* 尋寶／世界王／要塞／商路／渡劫：本機模擬，空狀態不假裝有人 */
    if (pathname === "/v1/treasure") return ok({ treasures: [], channels: [] });
    if (pathname === "/v1/treasure/channel") return ok({ startedAt: nowIso() });
    if (pathname === "/v1/treasure/claim" || pathname === "/v1/treasure/transfer") {
      var own2 = ownSect(realm);
      return ok({
        holderSect: own2 ? splitSectName(own2.name).sectName : masterNameOf(realm),
        protectedUntil: new Date(Date.now() + 3600000).toISOString()
      });
    }
    if (pathname === "/v1/treasure/abandon") return ok({ abandonedAt: nowIso() });
    if (pathname.indexOf("/v1/treasure/") === 0) return ok({ ok: true });
    if (pathname === "/v1/world-boss") {
      return ok({ boss: null, lastEncounter: null, mine: null, ranking: [], serverTime: nowIso() });
    }
    if (pathname === "/v1/world-boss/attack") {
      return err(400, "not_available", "貓窩世界目前沒有世界王，未結算傷害。");
    }
    if (pathname === "/v1/fortress/state") return ok({ fortresses: [], garrisons: [], mine: [] });
    if (pathname.indexOf("/v1/fortress/") === 0) return ok({ ok: true, march: null });
    if (pathname === "/v1/trade/caravans") return ok({ mine: [], caravans: [], posts: [] });
    if (pathname.indexOf("/v1/trade/") === 0) return ok({ ok: true });
    if (pathname === "/v1/tribulation/list") return ok({ active: [], mine: [], myGuards: [] });
    if (pathname === "/v1/tribulation/start") {
      return ok({ tribulationId: "zxtrib" + Date.now().toString(36) });
    }
    if (pathname.indexOf("/v1/tribulation/") === 0) return ok({ ok: true });

    /* v3.140 轉生／v3.142 宗主修為＋宗主渡劫／v3.144 坊市：貓窩未開放。
       client-config 不廣告 rebirth/masterCultivation/market → 入口不顯示；
       以下為防假成功：查詢回空、執行回誠實錯誤，絕不假裝結算／發獎／扣款。
       啟用需後端工程（轉生伺服器重建存檔、修為推導＋排行、坊市託管交易表）。 */
    if (pathname === "/v1/rebirth/state") {
      return ok({ eligible: false, alreadyDone: false,
        blockers: [{ id: "catnest", label: "貓窩世界轉生尚未開放",
          detail: "轉生需伺服器重建存檔，貓窩版尚未接上，宗門進度不會被清除。" }] });
    }
    if (pathname.indexOf("/v1/rebirth/") === 0) {
      return err(400, "not_available", "貓窩世界轉生尚未開放，未執行任何清除或結算。");
    }
    if (pathname === "/v1/cultivation/me") return ok({});
    if (pathname === "/v1/cultivation/ranking") return ok({ rows: [], myRank: null });
    if (pathname === "/v1/master-tribulation/list") {
      return ok({ active: [], mine: [], myGuards: [] });
    }
    if (pathname.indexOf("/v1/master-tribulation/") === 0) {
      return err(400, "not_available", "貓窩世界宗主渡劫尚未開放，未引動天劫、未結算。");
    }
    if (pathname === "/v1/market/state") return ok({ stage: "preparing" });
    if (pathname === "/v1/market/listings") return ok({ listings: [] });
    if (pathname === "/v1/market/mine") return ok({ listings: [], escrow: [] });
    if (pathname.indexOf("/v1/market/") === 0) {
      return err(400, "not_available", "貓窩世界坊市尚未開放，未扣款、未交易。");
    }

    /* 王城破封試煉：本機進度，不發跨玩家獎勵 */
    if (pathname === "/v1/capital/seal-trial") {
      var seal = lsJson("zhuxian.catnest.seal." + realm,
        { totalMerit: 0, attemptsLeft: 10, weekGates: [] });
      return ok({ sealed: true, me: seal, realmMerit: seal.totalMerit, realmTarget: 0 });
    }
    if (pathname === "/v1/capital/seal-trial/report") {
      var seal2 = lsJson("zhuxian.catnest.seal." + realm,
        { totalMerit: 0, attemptsLeft: 10, weekGates: [] });
      return ok({ me: seal2, granted: false, practice: true, rewards: null });
    }
    if (pathname === "/v1/capital/seal-trial/convert") return ok({ ok: false, conversion: null });

    /* 警報／推播／問卷／回報／禮包碼／留言板／管理：貓窩世界沒有 */
    if (pathname === "/v1/alerts/incoming") return ok({ marches: [] });
    if (pathname === "/v1/alerts/ack") return ok({ ok: true });
    if (pathname === "/v1/push/config") return ok({ enabled: false, publicKey: null });
    if (pathname === "/v1/push/status") {
      return ok({ enabled: false, subscriptionCount: 0, daySent: 0, dailyCap: 0 });
    }
    if (pathname.indexOf("/v1/push/") === 0) return ok({ ok: true });
    if (pathname === "/v1/survey") return ok({ submitted: true, rewardJade: 0 });
    if (pathname === "/v1/report") {
      return ok({ reportId: "catnest",
        message: "請到貓窩 Discord「問題回報」開單。" });
    }
    if (pathname === "/v1/gift/redeem") {
      return err(400, "not_available", "禮包碼在貓窩世界不適用。");
    }
    if (pathname === "/v1/vip/events") return ok({ ok: true });
    if (pathname === "/v1/test-mode/verify") return ok({ ok: false });
    if (pathname.indexOf("/v1/author/") === 0) {
      if (method === "GET") {
        return ok({ pinned: [], messages: [], hasMore: false, unreadReplyCount: 0,
          me: { playerId: playerId, isAuthor: false } });
      }
      return err(403, "not_available", "貓窩世界沒有作者留言板。");
    }
    if (pathname === "/v1/admin/status") return ok({ isAuthor: false });
    if (pathname.indexOf("/v1/admin/") === 0) {
      return err(403, "not_available", "貓窩世界沒有這個管理後台。");
    }
    /* 未知端點：安全降級，不連外部、不假裝發獎 */
    return ok({ ok: true });
  }

  /* ---------- fetch 攔截 ---------- */
  var realFetch = window.fetch.bind(window);
  async function readBody(init) {
    if (!init || init.body == null) return null;
    var headers = init.headers || {};
    var enc = headers["content-encoding"] || headers["Content-Encoding"] || "";
    try {
      if (typeof init.body === "string") return JSON.parse(init.body);
      if (init.body instanceof ArrayBuffer || ArrayBuffer.isView(init.body)) {
        var buf = init.body instanceof ArrayBuffer ? init.body : init.body.buffer;
        if (/gzip/i.test(enc) && typeof DecompressionStream !== "undefined") {
          var stream = new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"));
          return JSON.parse(await new Response(stream).text());
        }
        return JSON.parse(new TextDecoder().decode(buf));
      }
    } catch (e) {}
    return null;
  }
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var host = "";
    try { host = new URL(url, location.href).hostname; } catch (e) {}
    if (AUTHOR_HOSTS.indexOf(host) < 0) return realFetch(input, init);
    return (async function () {
      var u = new URL(url);
      var method = ((init && init.method) || (input && input.method) || "GET").toUpperCase();
      var body = await readBody(init);
      var r;
      try {
        r = await handleApi(u.pathname + u.search, method, body);
      } catch (e) {
        r = { status: 500, body: { error: { code: "catnest_error",
          message: String(e && e.message || e) } } };
      }
      return new Response(JSON.stringify(r.body), {
        status: r.status, headers: { "Content-Type": "application/json" }
      });
    })();
  };

  /* ---------- 即時：假 WebSocket → 貓窩 realtime + 輪詢備援 ---------- */
  var sbClient = null;
  var rtChannel = null;
  var liveSockets = [];
  function getSb() {
    if (sbClient) return sbClient;
    if (!window.supabase || !SB_URL || !SB_KEY) return null;
    try {
      sbClient = window.supabase.createClient(SB_URL, SB_KEY, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        realtime: { params: { eventsPerSecond: 10 } }
      });
    } catch (e) { sbClient = null; }
    return sbClient;
  }
  function broadcast(msg) {
    if (!rtChannel) return;
    try {
      rtChannel.send({ type: "broadcast", event: "zx", payload: msg });
    } catch (e) {}
  }
  function actorOf(realm) {
    var sect = ownSect(realm) || {};
    return {
      playerId: playerId,
      displayName: sect.masterName || masterNameOf(realm),
      allianceTag: sect.allianceTag || null,
      faction: sect.faction || "righteous",
      vipLevel: sect.vipLevel || 0,
      showVip: sect.showVip !== false,
      arenaPoints: sect.arenaPoints || 1000,
      powerRank: 0, arenaRank: sect.arenaRank || 0,
      isAuthor: false, avatarHeroId: null, avatarStep: 0,
      avatarFrame: "frame_default", realm: realm
    };
  }
  function deliver(sock, msg) {
    if (sock.readyState !== 1 || !sock.onmessage) return;
    try { sock.onmessage({ data: JSON.stringify(msg) }); } catch (e) {}
  }
  async function chatHistory(realm) {
    try {
      var r = await rpc("zx_chat_history", { p_realm: realm, p_limit: 80 });
      if (Array.isArray(r)) {
        return r.map(function (m) {
          return {
            actor: m.actor, realm: m.realm, ts: m.ts,
            payload: Object.assign({}, m.payload, { messageId: m.messageId })
          };
        });
      }
    } catch (e) {}
    return lsJson("zhuxian.catnest.chat." + realm, []);
  }
  async function chatSend(sock, data) {
    var realm = sock.__realm;
    var payload = { text: String(data.text || "").slice(0, 240) };
    if (data.coord) payload.coord = data.coord;
    if (data.reply) payload.reply = data.reply;
    if (data.mentions) payload.mentions = data.mentions;
    var actor = actorOf(realm);
    var msg = null;
    try {
      var r = await rpc("zx_chat_post",
        { p_realm: realm, p_actor: actor, p_payload: payload });
      if (r && r.error === "rate_limited") {
        deliver(sock, { type: "error", realm: realm,
          payload: { code: "rate_limited" }, ts: nowIso() });
        return;
      }
      if (r && r.messageId) {
        msg = { actor: r.actor, realm: realm, ts: r.ts,
          payload: Object.assign({}, r.payload, { messageId: r.messageId }) };
      }
    } catch (e) {}
    if (!msg) {
      msg = { actor: actor, realm: realm, ts: nowIso(),
        payload: Object.assign({}, payload,
          { messageId: "zxlocal" + Date.now().toString(36) +
            Math.random().toString(36).slice(2, 6) }) };
      var list = lsJson("zhuxian.catnest.chat." + realm, []);
      list.push(msg);
      lsSet("zhuxian.catnest.chat." + realm, JSON.stringify(list.slice(-80)));
    }
    sock.__lastChatId = msg.payload.messageId;
    deliver(sock, { type: "chat.message", realm: realm, actor: msg.actor,
      payload: msg.payload, ts: msg.ts });
    broadcast({ type: "chat.message", realm: realm, actor: msg.actor,
      payload: msg.payload, ts: msg.ts });
  }

  var RealWebSocket = window.WebSocket;
  function FakeWebSocket(url) {
    var u;
    try { u = new URL(url); } catch (e) { u = { hostname: "", searchParams: new URLSearchParams() }; }
    if (AUTHOR_HOSTS.indexOf(u.hostname) < 0) return new RealWebSocket(url);
    var sock = this;
    sock.url = url;
    sock.readyState = 0;
    sock.__realm = realmOf(u.searchParams.get("realm") || activeRealm());
    sock.__lastChatId = null;
    sock.onopen = null; sock.onmessage = null; sock.onclose = null; sock.onerror = null;
    liveSockets.push(sock);
    setTimeout(function () { sock.__open(); }, 30);
  }
  FakeWebSocket.CONNECTING = 0; FakeWebSocket.OPEN = 1;
  FakeWebSocket.CLOSING = 2; FakeWebSocket.CLOSED = 3;
  FakeWebSocket.prototype.__open = async function () {
    var sock = this;
    if (sock.readyState !== 0) return;
    sock.readyState = 1;
    if (sock.onopen) { try { sock.onopen({}); } catch (e) {} }
    var realm = sock.__realm;
    // 在線名單先給自己，realtime presence 到了再更新
    deliver(sock, { type: "presence.list", realm: realm,
      payload: { players: [actorOf(realm)] }, ts: nowIso() });
    var history = await chatHistory(realm);
    if (history.length) {
      sock.__lastChatId = history[history.length - 1].payload.messageId;
      deliver(sock, { type: "chat.history", realm: realm,
        payload: { messages: history }, ts: nowIso() });
    }
    sock.__joinRealtime();
    // 輪詢備援：realtime 沒通（SQL 未跑/頻道被擋）時，聊天與宗門名單照樣更新
    sock.__poll = setInterval(async function () {
      if (sock.readyState !== 1) return;
      try {
        var msgs = await chatHistory(realm);
        var seen = false;
        msgs.forEach(function (m) {
          if (!seen) {
            if (m.payload.messageId === sock.__lastChatId) seen = true;
            return;
          }
          sock.__lastChatId = m.payload.messageId;
          if (m.actor && m.actor.playerId !== playerId) {
            deliver(sock, { type: "chat.message", realm: realm,
              actor: m.actor, payload: m.payload, ts: m.ts });
          }
        });
        if (!seen && msgs.length) {
          sock.__lastChatId = msgs[msgs.length - 1].payload.messageId;
        }
        var sects = await sectsGet(realm, 120);
        sects.forEach(function (s) {
          if (s.playerId !== playerId) {
            deliver(sock, { type: "sect.updated", realm: realm,
              payload: { sect: s }, ts: nowIso() });
          }
        });
      } catch (e) {}
    }, 20000);
  };
  FakeWebSocket.prototype.__joinRealtime = async function () {
    var sock = this;
    var sb = getSb();
    if (!sb || !catUid) return;
    try {
      var token = await freshToken();
      if (token && sb.realtime && sb.realtime.setAuth) sb.realtime.setAuth(token);
      if (rtChannel) { try { sb.removeChannel(rtChannel); } catch (e) {} rtChannel = null; }
      var realm = sock.__realm;
      var ch = sb.channel("zhuxian-world", {
        config: { private: true, presence: { key: playerId },
          broadcast: { self: false } }
      });
      rtChannel = ch;
      ch.on("broadcast", { event: "zx" }, function (msg) {
        var p = msg && msg.payload;
        if (!p || p.realm !== realm || sock.readyState !== 1) return;
        deliver(sock, p);
      });
      ch.on("presence", { event: "sync" }, function () {
        if (sock.readyState !== 1) return;
        var state = {};
        try { state = ch.presenceState() || {}; } catch (e) {}
        var players = [];
        Object.keys(state).forEach(function (k) {
          (state[k] || []).forEach(function (entry) {
            if (entry && entry.playerId && entry.realm === realm) players.push(entry);
          });
        });
        if (!players.some(function (p) { return p.playerId === playerId; })) {
          players.push(actorOf(realm));
        }
        deliver(sock, { type: "presence.list", realm: realm,
          payload: { players: players }, ts: nowIso() });
      });
      ch.subscribe(function (status) {
        if (status === "SUBSCRIBED") {
          try { ch.track(actorOf(realm)); } catch (e) {}
        }
      });
    } catch (e) {}
  };
  FakeWebSocket.prototype.send = function (data) {
    var sock = this;
    if (sock.readyState !== 1) return;
    var msg = null;
    try { msg = JSON.parse(data); } catch (e) { return; }
    if (!msg || !msg.type) return;
    if (msg.type === "ping") {
      deliver(sock, { type: "pong", realm: sock.__realm, payload: {}, ts: nowIso() });
    } else if (msg.type === "chat.send") {
      chatSend(sock, msg);
    } else if (msg.type === "march.start") {
      broadcast({
        type: "march.started", realm: sock.__realm, actor: actorOf(sock.__realm),
        payload: {
          marchId: msg.marchId, kind: msg.kind, from: msg.from, to: msg.to,
          etaSeconds: msg.etaSeconds, skin: msg.skin,
          targetPlayerId: msg.targetPlayerId || null
        },
        ts: nowIso()
      });
    }
  };
  FakeWebSocket.prototype.close = function () {
    var sock = this;
    if (sock.readyState === 3) return;
    sock.readyState = 3;
    if (sock.__poll) { clearInterval(sock.__poll); sock.__poll = null; }
    liveSockets = liveSockets.filter(function (s) { return s !== sock; });
    if (!liveSockets.length && rtChannel && sbClient) {
      try { sbClient.removeChannel(rtChannel); } catch (e) {}
      rtChannel = null;
    }
    if (sock.onclose) { try { sock.onclose({}); } catch (e) {} }
  };
  window.WebSocket = FakeWebSocket;

  /* ---------- 舊推播清理：解除舊 SW 與訂閱，外部伺服器不能再推 ---------- */
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
      navigator.serviceWorker.getRegistrations().then(function (regs) {
        regs.forEach(function (reg) {
          if (reg.scope && reg.scope.indexOf("/games/zhuxian/") >= 0) {
            if (reg.pushManager && reg.pushManager.getSubscription) {
              reg.pushManager.getSubscription().then(function (sub) {
                if (sub) sub.unsubscribe().catch(function () {});
              }).catch(function () {});
            }
            reg.unregister().catch(function () {});
          }
        });
      }).catch(function () {});
    }
  } catch (e) {}

  /* v3.153 選界移除調整（雲端段）：新裝置本機三界都沒存檔、目前界別雲端也沒有已開宗
     存檔、但其他界雲端有時，進遊戲前切回有存檔的界。index loader 會等 __zxRealmReady
     （最多約 5 秒）才啟動遊戲；逾時或遊戲已啟動就不再切換，不中途換界。 */
  window.__zxRealmReady = (async function () {
    try {
      var want = null;
      try { want = new URLSearchParams(window.location.search || "").get("realm"); } catch (e) {}
      if (want && REALMS.indexOf(want) >= 0) return;
      if (!catUid || foundedLocal(activeRealm())) return;
      var probe = (async function () {
        var order = [activeRealm()].concat(REALMS.filter(function (r) { return r !== activeRealm(); }));
        for (var i = 0; i < order.length; i++) {
          var r = await rpc("zx_save_get", { p_realm: order[i] });
          if (r && r.data && r.data.game && r.data.game.founded) return order[i];
        }
        return null;
      })();
      var found = await Promise.race([
        probe,
        sleep(5000).then(function () { return "__timeout__"; })
      ]);
      if (found && found !== "__timeout__" && found !== activeRealm() && !window.__zxStarted) {
        setActiveRealm(found);
        try { seedIdentity(); } catch (e) {}
      }
    } catch (e) { /* 探測失敗照目前界別進遊戲，不擋載入 */ }
  })();

  window.__zxCloud = {
    playerId: playerId, catUid: catUid, handleApi: handleApi,
    version: "catnest-a2"
  };
})();
