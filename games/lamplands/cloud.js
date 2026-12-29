/* 《燈原旅人》貓窩第二級多人層（2026-12-29）
 * 移植版（原作 v0.29.4 client + 舊版本機模擬核心）；同意範圍與下架條件見 CREDITS.md。
 * 本層把存檔／同屏／聊天／組隊／排行榜接貓窩自己的 Supabase（update_243），
 * 不連原作者伺服器、不搬 Discord 登入。作者不同意或要求下架時整款移除。
 * 做法：遊戲仍跑原作本機模擬（怪物、掉落、霧潮各算各的），本層在 main.js
 * 建立 H 之後掛上 net 物件，讓原作的 others 渲染、聊天 UI、隊伍 UI 直接運作；
 * 位置與聊天走 realtime broadcast＋presence，存檔整包上雲（版本號防覆寫）。
 * 誠實限制：存檔整包由前端上傳可改，排行榜是朋友圈趣味榜、不可信。
 * SQL（update_243）未跑或未登入貓窩帳號時：照常單機玩，存檔存本機。
 * 公會接 update_244 lamp_guild RPC＋gd 公會聊天頻道（見下方公會段）；
 * 244 未跑時面板顯示「公會尚未開放」，其餘照常。
 */
(function () {
  "use strict";
  var SAVE_KEY = "lantern.save.v2";
  var cfg = window.MEOW_CONFIG || {};
  var SB_URL = cfg.API_URL || cfg.SUPABASE_URL || "";
  var SB_KEY = cfg.SUPABASE_ANON_KEY || "";
  var realFetch = window.fetch.bind(window);

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function lsJson(k, d) {
    try { var v = JSON.parse(lsGet(k) || "null"); return v == null ? d : v; }
    catch (e) { return d; }
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function hashNum(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) % 2000000000 + 1;
  }

  /* ---------- 貓窩身分 ---------- */
  function catSession() {
    var raw = lsJson("meow-auth", null);
    if (!raw || typeof raw !== "object") return null;
    var s = raw.access_token ? raw : (raw.currentSession || raw.session || raw.data || null);
    if (!s || !s.access_token) return null;
    return s;
  }
  var session0 = catSession();
  var catUid = session0 && session0.user && session0.user.id ? String(session0.user.id) : null;
  var myPid = catUid ? hashNum("cat:" + catUid) : 0;

  async function freshToken() {
    var s = catSession();
    if (!s) return null;
    var exp = Number(s.expires_at || 0) * 1000;
    if (!exp || exp > Date.now() + 60000) return s.access_token;
    // iframe 裡不自己刷新（跟貓窩主頁搶 refresh 會互相撤銷），等主頁寫回
    for (var i = 0; i < 6; i++) {
      await sleep(500);
      s = catSession();
      if (s && Number(s.expires_at || 0) * 1000 > Date.now() + 60000) return s.access_token;
    }
    s = catSession();
    return s ? s.access_token : null;
  }

  var sqlMissingAt = 0;
  async function rpc(name, args, keepalive, noSqlCache) {
    if (!SB_URL || !SB_KEY || !catUid) throw new Error("no_cat_account");
    if (!noSqlCache && sqlMissingAt && Date.now() - sqlMissingAt < 60000) throw new Error("sql_missing");
    var token = await freshToken();
    if (!token) throw new Error("no_token");
    var ctl = typeof AbortController !== "undefined" && !keepalive ? new AbortController() : null;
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
        signal: ctl ? ctl.signal : undefined,
        keepalive: !!keepalive
      });
      var text = await r.text();
      var j = null;
      try { j = text ? JSON.parse(text) : null; } catch (e) {}
      if (!r.ok) {
        var msg = (j && (j.message || j.hint || j.code)) || ("HTTP " + r.status);
        if (r.status === 404 || /PGRST202|schema cache|could not find the function|does not exist/i.test(String(msg))) {
          if (!noSqlCache) sqlMissingAt = Date.now();
          throw new Error("sql_missing");
        }
        throw new Error(String(msg));
      }
      if (!noSqlCache) sqlMissingAt = 0;
      return j;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  /* ---------- 雲端存檔 ---------- */
  var cloudVersion = 0;      // 已知雲端版本（0＝雲端還沒有或未確認）
  var cloudReady = false;    // 初始同步完成（或確認用本機）
  var lastUploadedAt = 0;    // 最後上傳的 savedAt
  var uploadTimer = null;
  var uploading = false;

  function localSave() { return lsJson(SAVE_KEY, null); }
  function saveMeta(data) {
    var p = (data && data.p) || {};
    var look = p.look || {};
    var hat = null;
    try {
      var gear = p.gear || [], eq = p.eq || {};
      for (var i = 0; i < gear.length; i++) {
        if (gear[i] && gear[i].uid === eq.head) hat = gear[i].base;
      }
      if (p.skin && p.skin.head) hat = p.skin.head;
    } catch (e) {}
    return {
      p_name: String(p.name || "").slice(0, 24),
      p_lv: Math.max(1, Math.min(999, p.lv | 0 || 1)),
      p_job: String(p.job || "villager").slice(0, 32),
      p_gender: p.gender === "m" ? "m" : "f",
      p_hair: Math.max(1, Math.min(6, look.hair | 0 || 1)),
      p_color: Math.max(0, Math.min(15, look.color | 0)),
      p_hat: hat,
      p_pow: 0, // 上傳時若遊戲已啟動，用即時 power() 覆寫
      p_exp: Math.max(0, Math.floor((p.stats && p.stats.expAll) || 0))
    };
  }

  async function uploadSave(keepalive) {
    if (!catUid || uploading) return;
    var data = localSave();
    if (!data || !data.p || !data.p.made) return;
    if ((data.savedAt || 0) <= lastUploadedAt && cloudReady) return;
    uploading = true;
    try {
      var meta = saveMeta(data);
      try {
        if (window.__lampH && window.__lampH.g && window.__lampH.g.power) {
          meta.p_pow = Math.round(window.__lampH.g.power());
        }
      } catch (e) {}
      var args = Object.assign(
        { p_base_version: cloudVersion, p_data: data }, meta);
      var r = await rpc("lamp_save_put", args, keepalive);
      if (r && r.ok) {
        cloudVersion = r.version;
        lastUploadedAt = data.savedAt || Date.now();
        lsSet("lamp.cloud.version." + catUid, String(cloudVersion));
      } else if (r && r.save) {
        // 版本衝突：比 savedAt，新的贏；雲端較新就留待下次進遊戲套用
        var cloudAt = (r.save.data && r.save.data.savedAt) || 0;
        cloudVersion = r.save.version;
        lsSet("lamp.cloud.version." + catUid, String(cloudVersion));
        if ((data.savedAt || 0) > cloudAt) {
          uploading = false;
          lastUploadedAt = 0;
          return uploadSave(keepalive);
        }
        lsSet("lamp.cloud.pending." + catUid, JSON.stringify(r.save));
      }
    } catch (e) {
      /* SQL 未跑／離線：存檔留在本機，下次再試 */
    } finally {
      uploading = false;
    }
  }
  function scheduleUpload() {
    if (!catUid) return;
    clearTimeout(uploadTimer);
    uploadTimer = setTimeout(function () { uploadSave(false); }, 3000);
  }

  // 攔截遊戲存檔寫入：本機照存，順便排上雲
  try {
    var origSet = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      origSet.call(this, k, v);
      if (k === SAVE_KEY) scheduleUpload();
    };
  } catch (e) {}
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") uploadSave(true);
  });
  window.addEventListener("pagehide", function () { uploadSave(true); });

  /* 進遊戲前初始同步：雲端與本機比 savedAt，新的贏；舊進度自動遷移上雲。
   * 同一台裝置換貓窩帳號：前一個帳號進度先收起來，不讓新帳號接手或洗掉。 */
  async function initialSync() {
    if (!catUid) return;
    try {
      var owner = lsGet("lamp.owner");
      if (owner && owner !== catUid) {
        var cur = lsGet(SAVE_KEY);
        if (cur) lsSet("lamp.backup." + owner, cur);
        var mine = lsGet("lamp.backup." + catUid);
        if (mine) lsSet(SAVE_KEY, mine); else lsDel(SAVE_KEY);
        cloudVersion = 0;
      }
      lsSet("lamp.owner", catUid);
      cloudVersion = parseInt(lsGet("lamp.cloud.version." + catUid) || "0", 10) || 0;
      var pending = lsJson("lamp.cloud.pending." + catUid, null);
      var cloud = null;
      try { cloud = await rpc("lamp_save_get", {}); } catch (e) { cloud = pending; }
      var local = localSave();
      var localAt = (local && local.savedAt) || 0;
      if (cloud && cloud.data && cloud.data.p) {
        cloudVersion = cloud.version || cloudVersion;
        lsSet("lamp.cloud.version." + catUid, String(cloudVersion));
        var cloudAt = cloud.data.savedAt || 0;
        if (cloudAt > localAt) {
          // 雲端較新：本機舊進度先備份，再套雲端
          if (local && local.p && local.p.made) {
            lsSet("lamp.backup.local." + catUid, JSON.stringify(local));
          }
          lsSet(SAVE_KEY, JSON.stringify(cloud.data));
          lastUploadedAt = cloudAt;
        } else if (localAt > cloudAt) {
          lastUploadedAt = 0;
          await uploadSave(false); // 本機較新（或舊進度遷移）推上雲
        } else {
          lastUploadedAt = localAt;
        }
        lsDel("lamp.cloud.pending." + catUid);
      } else if (local && local.p && local.p.made) {
        // 雲端還沒有：舊本機進度自動遷移
        cloudVersion = 0;
        lastUploadedAt = 0;
        await uploadSave(false);
      }
    } catch (e) {
      /* 同步失敗不擋遊戲，本機進度照玩 */
    }
    cloudReady = true;
  }

  /* ---------- 即時通道（同屏／聊天／組隊） ---------- */
  var H = null;
  var others = new Map();       // pid -> 渲染用物件
  var roster = new Map();       // pid -> presence 狀態
  var team = null;              // [{pid,...}] 第一個是隊長
  var pendingInvite = null;     // {fromPid, name, lv, job, at}
  var pendingRequest = null;    // 想加入我隊伍的人
  var shun = new Set();         // 不看他說話（pid）
  var channel = null;
  var lastPosSent = 0;
  var lastQuickAt = 0;
  var lastTrackAt = 0;
  var chatSeq = 0;
  var myWant = 0;
  var lastMateAt = 0;

  function me() { return H && H.g && H.g.S ? H.g.S.p : null; }
  function myState() {
    var p = me();
    if (!p || !p.made) return null;
    var rt = H.g.rt || {};
    var look = null;
    try { look = window.__lampLook ? window.__lampLook() : null; } catch (e) {}
    var maxHp = (H.g.d && H.g.d.maxHp) || 1;
    return {
      pid: myPid, uid: catUid, name: p.name, lv: p.lv, job: p.job,
      gender: p.gender, hair: (p.look && p.look.hair) || 1,
      color: (p.look && p.look.color) || 0,
      look: look, pet: p.pet || null, md: p.md || null,
      zone: p.zone, x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100,
      fx: rt.fx || 0, fy: rt.fy == null ? 1 : rt.fy,
      hp: Math.max(0, Math.min(100, Math.round(100 * (p.hp || 0) / maxHp))),
      dead: !!rt.dead, run: H.g.run ? H.g.run.id : null,
      team: team ? team.map(function (t) { return t.pid; }) : null,
      ptq: p.ptq ? 1 : 0, pta: p.pta !== 0 ? 1 : 0, want: myWant,
      guild: myGuild ? { id: myGuild.id, name: myGuild.name, crest: myGuild.crest } : null,
      at: Date.now()
    };
  }

  function otherObj(st) {
    var o = others.get(st.pid);
    if (!o) {
      o = {
        pid: st.pid, tr: { k: [1] }, x: st.x, y: st.y, tx: st.x, ty: st.y,
        fx: 0, fy: 1, hurtT: -99, dead: false, hp: 100, leap: null
      };
      others.set(st.pid, o);
    }
    o.name = st.name; o.lv = st.lv; o.job = st.job;
    o.look = st.look || {
      body: (st.gender === "m" ? "m" : "f") + "_villager",
      hair: (st.gender === "m" ? "m" : "f") + (st.hair || 1),
      color: st.color || 0, hat: null, weapon: null, back: null, off: null
    };
    o.pet = st.pet || null; o.md = st.md || null; o.mt = null;
    o.guild = st.guild || null;
    o.gd = st.guild ? [st.guild.name, 0, 0, 0, 0, st.guild.id] : null;
    o.hp = st.hp == null ? 100 : st.hp;
    o.dead = !!st.dead;
    o.fx = st.fx || 0; o.fy = st.fy == null ? 1 : st.fy;
    o.tx = st.x; o.ty = st.y;
    if (Math.hypot(o.x - st.x, o.y - st.y) > 6) { o.x = st.x; o.y = st.y; }
    o.zone = st.zone; o.at = st.at || Date.now();
    return o;
  }

  function pruneOthers() {
    var p = me();
    var now = Date.now();
    others.forEach(function (o, pid) {
      if (!p || o.zone !== p.zone || now - (o.at || 0) > 15000) others.delete(pid);
    });
    roster.forEach(function (st, pid) {
      if (now - (st.at || 0) > 30000 && pid !== myPid) roster.delete(pid);
    });
  }

  function pushEvent(ev) {
    try { if (H && H.g && H.g.events) H.g.events.push(ev); } catch (e) {}
  }
  function toastPt(k, extra) {
    pushEvent(Object.assign({ t: "pt", k: k }, extra || {}));
  }

  function syncTeam() {
    if (!H) return;
    if (!team || team.length < 2) { H.team = null; return; }
    H.team = team.map(function (t) {
      var st = t.pid === myPid ? myState() : roster.get(t.pid);
      return {
        pid: t.pid,
        name: st ? st.name : t.name,
        lv: st ? st.lv : t.lv,
        job: st ? st.job : t.job,
        gender: st ? st.gender : t.gender,
        hair: st ? st.hair : t.hair,
        color: st ? st.color : t.color,
        hp: st ? st.hp : 100,
        z: st ? st.zone : -1,
        on: !!st,
        st: st && st.dead ? 1 : 0,
        me: t.pid === myPid
      };
    });
  }

  function send(kind, payload) {
    if (!channel) return false;
    try {
      channel.send({
        type: "broadcast", event: "lamp",
        payload: Object.assign({ kind: kind, from: myPid, uid: catUid }, payload || {})
      });
      return true;
    } catch (e) { return false; }
  }

  function setTeam(list, announce) {
    team = list && list.length > 1 ? list : null;
    syncTeam();
    if (announce) send("team", { team: team });
  }
  function teamEntry(pid) {
    var st = pid === myPid ? myState() : roster.get(pid);
    if (!st) return { pid: pid, name: "旅人", lv: 1, job: "villager", gender: "f", hair: 1, color: 0 };
    return { pid: pid, name: st.name, lv: st.lv, job: st.job, gender: st.gender, hair: st.hair, color: st.color };
  }

  /* 原作 UI 呼叫的 link 介面 */
  function installLink() {
    H.pid = myPid;
    H.team = null;
    H.chat = [];
    H.others = others;
    H.say = function (ch, text) {
      var p = me();
      if (!p || !catUid) return false;
      text = String(text || "").trim().slice(0, 60);
      if (!text) return false;
      if (ch === "gd") {
        if (!myGuild) return false;
        if (guildChannel) {
          try {
            guildChannel.send({
              type: "broadcast", event: "lamp",
              payload: { kind: "chat", ch: "gd", guild: myGuild.id, n: p.name, m: text, from: myPid }
            });
          } catch (e) {}
        }
        pushEvent({ t: "chat", ch: "gd", n: p.name, m: text, id: myPid, by: myPid, mine: true });
        rpc("lamp_guild_chat_post", { p_body: text }, false, true).catch(function () {});
        return true;
      }
      var msg = {
        kind: "chat", ch: ch, zone: p.zone, n: p.name, m: text,
        id: myPid, at: Date.now()
      };
      send("chat", msg);
      pushEvent({ t: "chat", ch: ch, n: p.name, m: text, id: myPid, by: myPid, mine: true });
      if (ch === "map" || ch === "all") {
        rpc("lamp_chat_post", { p_ch: ch, p_zone: p.zone, p_name: p.name, p_body: text })
          .catch(function () {});
      }
      return true;
    };
    H.emote = function (i) {
      send("emo", { i: i | 0 });
      pushEvent({ t: "emote", i: i | 0, id: myPid });
      return true;
    };
    H.gno = function (gid, late) {
      guildCall({ do: "gno", gid: gid, late: late ? 1 : 0 }).catch(function () {});
      return true;
    };
    H.report = function () {
      pushEvent({ t: "toast", k: "repOk" });
      return true;
    };
    H.party = function (action, arg) {
      var p = me();
      if (!p) return false;
      // 名單查詢不擋登入/SQL：未登入、SQL 未跑、頻道未通時也要回空名單，
      // 否則原作面板 this.L 一直是 null，永遠停在「正在看…」。
      if (action === "zones") {
        var counts = {};
        counts[p.zone] = 1;
        roster.forEach(function (st, pid) {
          if (pid !== myPid) counts[st.zone] = (counts[st.zone] || 0) + 1;
        });
        if (H.onZones) H.onZones(counts);
        return true;
      }
      if (action === "near") {
        var tab = arg | 0;
        var list = [];
        roster.forEach(function (st, pid) {
          if (pid === myPid) return;
          if (tab === 0 && st.zone !== p.zone) return;
          if (tab === 2 && !(st.want > 1)) return;
          // 原作 drawList 吃陣列格式（索引見 main.js），送物件會整排壞掉：
          // [pid, on, name, lv, job, gender, hair, color, zone, teamSize,
          //  want, quick(>1 找人中), idle, teamNames, lamp]
          var names = [];
          if (st.team && st.team.length > 1) {
            st.team.forEach(function (tp) {
              if (tp === pid) return;
              var ts = roster.get(tp);
              if (ts) names.push(ts.name);
            });
          }
          list.push([
            pid, 1, st.name, st.lv, st.job, st.gender, st.hair, st.color,
            st.zone, st.team ? st.team.length : 0, st.want || 0,
            st.ptq ? 2 : 0, 0, names, 0
          ]);
        });
        if (H.onPts) H.onPts({ s: tab, list: list, want: myWant, z: p.zone });
        return true;
      }
      if (!catUid) return false;
      if (action === "shun") {
        shun = new Set(Array.isArray(arg) ? arg : []);
        return true;
      }
      if (action === "ask") {
        var target = roster.get(arg);
        if (!target) { toastPt("gone"); return true; }
        if (target.team && target.team.length > 1 && !(team && target.team[0] === team[0].pid)) {
          toastPt("has", { n: target.name }); return true;
        }
        send("pt-ask", { to: arg, n: p.name, lv: p.lv, job: p.job });
        toastPt("sent", { n: target.name });
        return true;
      }
      if (action === "yes") {
        if (!pendingInvite) return true;
        send("pt-yes", { to: pendingInvite.fromPid });
        pendingInvite = null;
        return true;
      }
      if (action === "no") {
        if (pendingInvite) send("pt-no", { to: pendingInvite.fromPid, late: arg ? 1 : 0 });
        pendingInvite = null;
        return true;
      }
      if (action === "let") {
        if (!pendingRequest) return true;
        var req = pendingRequest; pendingRequest = null;
        var base = team && team.length ? team.slice() : [teamEntry(myPid)];
        if (base.length >= 4) { send("pt-full", { to: req.fromPid }); return true; }
        base.push(teamEntry(req.fromPid));
        setTeam(base, true);
        toastPt("join", { n: req.n });
        return true;
      }
      if (action === "nope") {
        if (pendingRequest) send("pt-nay", { to: pendingRequest.fromPid });
        pendingRequest = null;
        return true;
      }
      if (action === "bye") {
        var old = team;
        setTeam(null, false);
        if (old) send("team", { team: null, left: myPid });
        toastPt("left", { n: p.name });
        return true;
      }
      if (action === "out") {
        if (!team || team[0].pid !== myPid) return true;
        var kicked = roster.get(arg);
        setTeam(team.filter(function (t) { return t.pid !== arg; }), true);
        send("pt-out", { to: arg });
        toastPt("left", { n: kicked ? kicked.name : "隊友" });
        return true;
      }
      if (action === "lead") {
        if (!team || team[0].pid !== myPid) return true;
        var rest = team.filter(function (t) { return t.pid !== arg; });
        var head = team.filter(function (t) { return t.pid === arg; });
        if (head.length) setTeam(head.concat(rest), true);
        return true;
      }
      if (action === "quick" || action === "auto") {
        var st = myState();
        if (st) { roster.set(myPid, st); send("pos", { st: st }); }
        return true;
      }
      if (action === "req") {
        var tgt = roster.get(arg);
        if (!tgt) { toastPt("gone"); return true; }
        send("pt-ask", { to: arg, n: p.name, lv: p.lv, job: p.job });
        toastPt("sent", { n: tgt.name });
        return true;
      }
      if (action === "want") {
        myWant = arg | 0;
        var wst = myState();
        if (wst) { roster.set(myPid, wst); send("pos", { st: wst }); }
        return true;
      }
      if (action === "go") return true; // 副本組隊同進：第二級不共享副本，各自進
      return true;
    };
  }

  function onBroadcast(msg) {
    if (!msg || msg.from === myPid) return;
    var p = me();
    if (msg.kind === "pos" && msg.st) {
      roster.set(msg.from, msg.st);
      if (p && msg.st.zone === p.zone) otherObj(msg.st);
      else others.delete(msg.from);
      syncTeam();
      return;
    }
    if (msg.kind === "chat") {
      if (msg.ch === "gd") return; // 公會聊天只走公會專屬頻道
      if (shun.has(msg.from)) return;
      if (msg.ch === "map" && p && msg.zone !== p.zone) return;
      if (msg.ch === "pt" && !(team && team.some(function (t) { return t.pid === msg.from; }))) return;
      var o = others.get(msg.from) || null;
      pushEvent({
        t: "chat", ch: msg.ch, n: msg.n, m: msg.m,
        id: msg.from, by: msg.from, mine: false, o: o
      });
      return;
    }
    if (msg.kind === "emo") {
      if (shun.has(msg.from)) return;
      pushEvent({ t: "emote", i: msg.i, id: msg.from, o: others.get(msg.from) || null });
      return;
    }
    if (msg.kind === "team") {
      var list = msg.team;
      if (list && list.some(function (t) { return t.pid === myPid; })) {
        var wasIn = !!(team && team.length > 1);
        setTeam(list, false);
        if (!wasIn) toastPt("join", { me: true });
      } else if (team && team.some(function (t) { return t.pid === msg.from; })) {
        // 隊長解散或有人離開後的新名單不含我
        if (msg.left && msg.left !== myPid) {
          setTeam(team.filter(function (t) { return t.pid !== msg.left; }), false);
        } else {
          setTeam(null, false);
        }
      }
      return;
    }
    if (msg.to !== myPid) return;
    if (msg.kind === "pt-ask") {
      if (shun.has(msg.from)) return;
      if (team && team.length >= 4) { send("pt-full", { to: msg.from }); return; }
      if (team && team.length > 1 && team[0].pid !== myPid) {
        // 已有隊伍且不是隊長：轉成「想加入」給隊長處理的簡化版——直接婉拒
        send("pt-has", { to: msg.from }); return;
      }
      if (p.pta !== 0 && msg.auto) {
        send("pt-yes", { to: msg.from });
        return;
      }
      pendingInvite = { fromPid: msg.from, n: msg.n, at: Date.now() };
      pushEvent({ t: "pt", k: "ask", id: msg.from, n: msg.n, lv: msg.lv, job: msg.job, sec: 30 });
      setTimeout(function () {
        if (pendingInvite && pendingInvite.fromPid === msg.from) pendingInvite = null;
      }, 31000);
      return;
    }
    if (msg.kind === "pt-yes") {
      var base = team && team.length ? team.slice() : [teamEntry(myPid)];
      if (base.length >= 4) { send("pt-full", { to: msg.from }); return; }
      if (!base.some(function (t) { return t.pid === msg.from; })) base.push(teamEntry(msg.from));
      setTeam(base, true);
      var st = roster.get(msg.from);
      toastPt("join", { n: st ? st.name : "隊友" });
      return;
    }
    if (msg.kind === "pt-no") { toastPt(msg.late ? "late" : "no", { n: (roster.get(msg.from) || {}).name || "對方" }); return; }
    if (msg.kind === "pt-full") { toastPt("full"); return; }
    if (msg.kind === "pt-has") { toastPt("has", { n: (roster.get(msg.from) || {}).name || "對方" }); return; }
    if (msg.kind === "pt-nay") { toastPt("nay", { n: (roster.get(msg.from) || {}).name || "對方" }); return; }
    if (msg.kind === "pt-out") { setTeam(null, false); toastPt("out"); return; }
  }

  async function joinChannel() {
    if (!catUid || !window.supabase || channel) return;
    try {
      var token = await freshToken();
      if (!token) return;
      var sb = window.supabase.createClient(SB_URL, SB_KEY, {
        auth: { persistSession: false, autoRefreshToken: false }
      });
      await sb.realtime.setAuth(token);
      sbClient = sb;
      channel = sb.channel("lamplands-world", {
        config: { private: true, presence: { key: catUid }, broadcast: { self: false } }
      });
      channel.on("broadcast", { event: "lamp" }, function (m) { onBroadcast(m.payload); });
      channel.on("presence", { event: "sync" }, function () {
        try {
          var state = channel.presenceState() || {};
          Object.keys(state).forEach(function (key) {
            (state[key] || []).forEach(function (st) {
              if (st && st.pid && st.pid !== myPid) roster.set(st.pid, st);
            });
          });
        } catch (e) {}
        pruneOthers(); syncTeam();
      });
      channel.subscribe(function (status) {
        if (status === "SUBSCRIBED") {
          var st = myState();
          if (st) channel.track(st);
        }
      });
      loadChatHistory();
      syncGuildChannel(); // 公會先載好、頻道後通時補開 gd
      // token 快過期時更新 realtime auth，避免頻道被踢
      setInterval(async function () {
        var t = await freshToken();
        if (t) { try { await sb.realtime.setAuth(t); } catch (e) {} }
      }, 10 * 60 * 1000);
    } catch (e) {
      channel = null;
    }
  }

  async function loadChatHistory() {
    try {
      var rows = await rpc("lamp_chat_history", { p_limit: 30 });
      if (!Array.isArray(rows)) return;
      var p = me();
      rows.forEach(function (r) {
        if (r.ch === "map" && p && r.zone !== p.zone) return;
        pushEvent({
          t: "chat", ch: r.ch, n: r.n, m: r.m,
          id: hashNum("cat:" + r.uid), by: hashNum("cat:" + r.uid),
          mine: r.uid === catUid, old: true
        });
      });
    } catch (e) {}
  }

  /* 位置廣播＋others 平滑＋net 副作用補償（經驗／被動／回家按鈕讀 net 分支） */
  function loop() {
    requestAnimationFrame(loop);
    if (!H || !H.g) return;
    var p = me();
    if (!p) return;
    // 補償 g.net 存在時原作改讀的欄位，維持單機數值
    try {
      if (H.g.xpList) H.g.rt.xb = H.g.xpList();
      if (H.g.pasNow) p.pas = H.g.pasNow();
      if (H.g.homeAtTick) p.homeAt = H.g.homeAtTick();
      p.homeC = p.home ? H.g.tick + 1 : 0;
    } catch (e) {}
    // others 平滑移動
    others.forEach(function (o) {
      o.x += (o.tx - o.x) * 0.25;
      o.y += (o.ty - o.y) * 0.25;
    });
    var now = Date.now();
    H.on = Math.max(1, roster.size);
    if (myGuild && now - lastMateAt > 1000) {
      lastMateAt = now;
      var mate = false;
      roster.forEach(function (st, pid) {
        if (pid !== myPid && st.guild && st.guild.id === myGuild.id && st.zone === p.zone) mate = true;
      });
      try { if (H.g.setMate) H.g.setMate(mate); } catch (e) {}
    }
    if (channel && p.made && p.ptq && !team && now - lastQuickAt > 4000) {
      lastQuickAt = now;
      roster.forEach(function (st, pid) {
        if (pid === myPid || !st.ptq || st.zone !== p.zone) return;
        if (st.team && st.team.length > 1) return;
        if (myPid < pid) {
          send("pt-ask", { to: pid, n: p.name, lv: p.lv, job: p.job, auto: 1 });
        }
      });
    }
    if (channel && p.made && now - lastPosSent > 250) {
      var st = myState();
      if (st) {
        lastPosSent = now;
        roster.set(myPid, st);
        send("pos", { st: st });
        if (now - lastTrackAt > 10000) {
          lastTrackAt = now;
          try { channel.track(st); } catch (e) {}
          pruneOthers();
        }
      }
    }
  }

  /* ---------- 排行榜／佈告欄 API 攔截（原作 h2 走 /api/*） ---------- */
  var rankCache = {};
  async function rankData(by) {
    var key = by === "pow" ? "pow" : by === "xp" ? "xp" : "lv";
    try {
      var r = await rpc("lamp_rank", { p_by: key });
      if (r && r.ok) {
        var list = (r.list || []).map(function (a) {
          return {
            id: hashNum("cat:" + a.id), n: a.n, lv: a.lv, job: a.job,
            pow: a.pow, v: a.v, look: a.look
          };
        });
        return {
          ok: true, list: list,
          me: r.me ? { rank: r.me.rank, age: 0, v: r.me.v || 0, lv: r.me.lv, pow: r.me.pow } : null,
          g: 0, mine: 0, num: [list.length], until: Date.now() + 86400000,
          season: 1
        };
      }
    } catch (e) {}
    return { ok: false };
  }
  /* ---------- 公會：原作 L1("guild",{do}) <-> 貓窩 lamp_guild RPC ----------
   * 原作面板吃的形狀：{g:{id,name,crest,lv,exp,cap,note,open,roles,pts,left,
   * coins,toks}, me:{id,role,p,at}, men:[...], apps:[...], log:[...]}，
   * list 為 {ok,list:[{id,name,crest,note,lv,men,cap,open}],app,make,mine}。
   * 後端 update_244 回 {ok,guild:{...memberList,applications,bonus,perms...}}
   * 或 {ok:false,error,msg}，本層負責雙向轉譯，不連原作者伺服器。
   * 244 未跑（sql_missing）／未登入貓窩帳號：面板照開、顯示空名單並提示
   * 「公會尚未開放」／登入提示，不卡死單機。身分一律貓窩 uid，char 不用。
   * 已知落差（後端無此功能）：個別成員權限（perm）、代幣存入、公會小屋／
   * 倉庫、紀錄 log、每週貢獻 week 一律 0；公告上限後端 120 字。 */
  var myGuild = null;        // 轉譯後的 g（setGuild／名牌／gd 頻道用）
  var myGuildView = null;    // 最近一次完整 V（peek／recruit 用）
  var sbClient = null;       // joinChannel 建立的 supabase client（gd 共用）
  var guildChannel = null;
  var guildChannelId = null;
  var uidByCid = {};         // 面板成員 id（hash）-> 貓窩 uid
  var roleSqlByNum = {};     // 面板身分組 id（數字）-> 後端 role 字串
  var toastAt = {};
  var shownInvites = {};
  var PERM_BIT = { VI: 1, VO: 2, SI: 4, SO: 8, MEN: 16, KICK: 32, ROLE: 64, PTS: 128, HOUSE: 256, NOTE: 512 };

  function guildToast(text) {
    var now = Date.now();
    if (toastAt[text] && now - toastAt[text] < 4000) return;
    toastAt[text] = now;
    pushEvent({ t: "toast", k: text });
  }
  function crestOf(badge) {
    if (Array.isArray(badge) && badge.length >= 4) {
      return { s: badge[0] | 0, m: badge[1] | 0, a: badge[2] | 0, b: badge[3] | 0 };
    }
    if (badge && typeof badge === "object") {
      return { s: badge.s | 0, m: badge.m | 0, a: badge.a | 0, b: badge.b | 0 };
    }
    return { s: 0, m: 0, a: 0, b: 0 };
  }
  function guildLv(sum) {
    var total = (sum && sum.pts && sum.pts.total) | 0;
    return Math.max(1, Math.min(50, 1 + total));
  }
  function permBits(keys) {
    var p = PERM_BIT.VI; // 金庫存：後端成員皆可
    (keys || []).forEach(function (k) {
      if (k === "invite" || k === "accept" || k === "open" || k === "recruit") p |= PERM_BIT.MEN;
      else if (k === "kick") p |= PERM_BIT.KICK;
      else if (k === "note") p |= PERM_BIT.NOTE;
      else if (k === "role") p |= PERM_BIT.ROLE;
    });
    return p;
  }
  function summaryOf(sum) {
    return {
      id: sum.id, name: sum.name, crest: crestOf(sum.badge),
      note: sum.note || "", lv: guildLv(sum),
      men: sum.members | 0, cap: sum.cap | 0, open: !!sum.open
    };
  }
  function detailOf(d) {
    // 身分組：0 會長、1 副會長、5+ 自訂、3 會員（順序即位階，面板 D7 用）
    var roles = [{ id: 0, p: 1023 }];
    var officerKeys = Object.keys(d.perms || {}).filter(function (k) { return d.perms[k]; });
    roles.push({ id: 1, p: permBits(officerKeys) });
    roleSqlByNum = { 0: "leader", 1: "officer", 3: "member" };
    (d.roles || []).forEach(function (r, i) {
      var num = 5 + i;
      roleSqlByNum[num] = String(r.id);
      roles.push({ id: num, name: r.name || "身分組", p: permBits(r.perms) });
    });
    roles.push({ id: 3, p: PERM_BIT.VI });
    function roleNum(role) {
      if (role === "leader") return 0;
      if (role === "officer") return 1;
      if (role === "member" || !role) return 3;
      for (var num in roleSqlByNum) if (roleSqlByNum[num] === String(role)) return +num;
      return 3;
    }
    uidByCid = {};
    var men = (d.memberList || []).map(function (m) {
      var cid = hashNum("cat:" + m.uid);
      uidByCid[cid] = m.uid;
      var st = roster.get(cid);
      return {
        id: cid, name: m.n || "旅人", lv: m.lv | 0 || 1, job: m.job || "villager",
        look: m.look || null, role: roleNum(m.role),
        on: st ? 1 : 0, seen: Date.parse(m.seen) || Date.now(),
        week: 0, gave: Number(m.contrib) || 0, tok: 0, pOn: 0, pOff: 0,
        at: Date.parse(m.joined) || Date.now()
      };
    });
    var apps = (d.applications || []).map(function (a) {
      var cid = hashNum("cat:" + a.uid);
      uidByCid[cid] = a.uid;
      return {
        id: cid, name: a.n || "旅人", lv: a.lv | 0 || 1,
        job: a.job || "villager", look: a.look || null
      };
    });
    var bonus = d.bonus || {};
    var pts = {
      coin: bonus.coin | 0, exp: bonus.exp | 0, atk: bonus.atk | 0,
      def: bonus.def | 0, hp: bonus.hp | 0
    };
    var g = {
      id: d.id, name: d.name, crest: crestOf(d.badge), lv: guildLv(d),
      exp: [Number(d.contrib) % 100000 || 0, 100000],
      cap: d.cap | 0, note: d.note || "", open: !!d.open,
      recAt: parseInt(lsGet("lamp.guild.recAt." + d.id) || "0", 10) || 0,
      house: false, roles: roles, pts: pts,
      left: d.pts ? d.pts.left | 0 : 0,
      coins: Number(d.treasury) || 0, toks: 0, respecAt: 0
    };
    var meView = null;
    if (d.me) {
      var myRole = roleNum(d.me.role);
      var roleDef = roles.filter(function (r) { return r.id === myRole; })[0];
      var mine = men.filter(function (m) { return m.id === myPid; })[0];
      meView = {
        id: myPid, role: myRole,
        p: myRole === 0 ? 1023 : (roleDef ? roleDef.p : PERM_BIT.VI),
        at: mine ? mine.at : Date.now()
      };
    }
    return { ok: true, g: g, me: meView, men: men, apps: apps, log: [] };
  }
  function applyGuildView(view) {
    myGuildView = view || null;
    myGuild = view ? view.g : null;
    try {
      if (H && H.g && H.g.setGuild) H.g.setGuild(myGuild);
      if (H && H.g && H.g.setMate && !myGuild) H.g.setMate(false);
    } catch (e) {}
    syncGuildChannel();
  }
  function syncGuildChannel() {
    var id = myGuild ? myGuild.id : null;
    if (id === guildChannelId && (guildChannel || !id)) return;
    if (guildChannel && sbClient) {
      try { sbClient.removeChannel(guildChannel); } catch (e) {}
    }
    guildChannel = null;
    guildChannelId = id;
    if (!id || !sbClient) return;
    try {
      guildChannel = sbClient.channel("lamplands-guild-" + id, {
        config: { private: true, broadcast: { self: false } }
      });
      guildChannel.on("broadcast", { event: "lamp" }, function (m) {
        var msg = m && m.payload;
        if (!msg || msg.from === myPid || shun.has(msg.from)) return;
        pushEvent({
          t: "chat", ch: "gd", n: msg.n, m: msg.m,
          id: msg.from, by: msg.from, mine: false
        });
      });
      guildChannel.subscribe();
      loadGuildHistory();
    } catch (e) { guildChannel = null; }
  }
  async function loadGuildHistory() {
    try {
      var rows = await rpc("lamp_guild_chat_history", { p_limit: 40 }, false, true);
      if (!Array.isArray(rows)) return;
      rows.forEach(function (r) {
        pushEvent({
          t: "chat", ch: "gd", n: r.n, m: r.m,
          id: hashNum("cat:" + r.uid), by: hashNum("cat:" + r.uid),
          mine: r.uid === catUid, old: true
        });
      });
    } catch (e) { /* 244 未跑：gd 歷史靜默不可用 */ }
  }
  function errOf(res) {
    var code = (res && res.error) || "server";
    var map = {
      name_taken: "taken", bad_name: "name", bad_args: "bad",
      no_perm: "perm", not_leader: "perm", closed: "perm",
      not_recruiting: "perm", leader_must_hand: "lead",
      no_pts: "nopts", not_found: "gone", target_not_found: "gone",
      no_application: "gone", no_invite: "gone",
      in_guild: "in", target_in_guild: "in", no_save: "off",
      unknown_do: "server"
    };
    var out = { ok: false, err: map[code] || code };
    if (code === "lv") out.lv = 30;
    return out;
  }
  function emptyList() {
    return {
      ok: true, list: [], app: null, mine: null,
      make: { lv: 30, coins: 1000000 }
    };
  }
  function unavailable(payload, why) {
    guildToast(why === "login" ? "登入貓窩帳號後才能用公會" : "公會尚未開放");
    if (payload.do === "mine") { applyGuildView(null); return { err: "none" }; }
    if (payload.do === "list") return emptyList();
    if (payload.do === "peek") return { ok: true, can: false, apps: 0 };
    return { ok: false, err: "net" };
  }
  async function forceUpload() {
    try { if (H && H.save) H.save(); } catch (e) {}
    for (var i = 0; i < 20 && uploading; i++) await sleep(250);
    lastUploadedAt = 0;
    await uploadSave(false);
  }
  function deductCoins(cost) {
    var p = me();
    if (!p || !(cost > 0)) return;
    p.coins = Math.max(0, (p.coins || 0) - cost);
    try { if (H && H.save) H.save(); } catch (e) {}
    scheduleUpload();
  }
  function showInvite(inv) {
    if (!inv || !inv.guild || shownInvites[inv.guild.id]) return;
    shownInvites[inv.guild.id] = 1;
    var sum = summaryOf(inv.guild);
    pushEvent({
      t: "ginv",
      g: { id: sum.id, name: sum.name, crest: sum.crest, lv: sum.lv, men: sum.men, cap: sum.cap },
      by: (inv.guild.leader && inv.guild.leader.n) || "公會",
      sec: 60
    });
  }
  async function guildRpc(doName, args) {
    return rpc("lamp_guild", { p_do: doName, p_args: args || {} }, false, true);
  }
  async function guildCall(payload) {
    payload = payload || {};
    var doName = payload.do || "";
    if (lsGet("lantern.try")) {
      guildToast("試玩中不能用公會");
      if (doName === "mine") return { err: "none" };
      if (doName === "list") return emptyList();
      if (doName === "peek") return { ok: true, can: false, apps: 0 };
      return { ok: false, err: "net" };
    }
    if (!catUid || !SB_URL) return unavailable(payload, "login");
    try {
      return await guildCallInner(payload, doName);
    } catch (e) {
      if (e && e.message === "sql_missing") return unavailable(payload, "sql");
      if (e && e.message === "no_cat_account") return unavailable(payload, "login");
      if (doName === "mine") return { err: "none" };
      if (doName === "list") return emptyList();
      if (doName === "peek") return { ok: true, can: false, apps: 0 };
      return { ok: false, err: "net" };
    }
  }
  async function guildCallInner(payload, doName) {
    var res, view;
    if (doName === "gno") {
      // 邀請彈窗「不用了」才拒絕；逾時（late）保留邀請，之後名單還看得到
      if (!payload.late && payload.gid) {
        res = await guildRpc("reject", { id: payload.gid });
        if (res && !res.ok) return errOf(res);
      }
      return { ok: true };
    }
    if (doName === "peek" && !payload.gid) {
      res = await guildRpc("mine", {});
      if (!res || !res.ok) return res ? errOf(res) : { ok: true, can: false, apps: 0 };
      if (!res.guild) { applyGuildView(null); return { ok: true, can: false, apps: 0 }; }
      view = detailOf(res.guild);
      applyGuildView(view);
      return {
        ok: true,
        can: !!(view.me && (view.me.p & PERM_BIT.MEN)),
        apps: view.apps.length
      };
    }
    if (doName === "mine") {
      res = await guildRpc("mine", {});
      if (!res || !res.ok) return res ? errOf(res) : { err: "none" };
      if (!res.guild) {
        applyGuildView(null);
        (res.invites || []).slice(0, 1).forEach(showInvite);
        return { err: "none" };
      }
      view = detailOf(res.guild);
      applyGuildView(view);
      return view;
    }
    if (doName === "list") {
      res = await guildRpc("list", {});
      if (!res || !res.ok) return res ? errOf(res) : emptyList();
      var list = (res.list || []).map(summaryOf);
      try {
        var rank = await rpc("lamp_guild_rank", { p_by: "pow" }, false, true);
        if (rank && rank.ok && Array.isArray(rank.list) && rank.list.length) {
          var byId = {};
          list.forEach(function (x) { byId[x.id] = x; });
          var ordered = rank.list.map(function (s) { return byId[s.id] || summaryOf(s); });
          list.forEach(function (x) {
            if (!ordered.some(function (y) { return y.id === x.id; })) ordered.push(x);
          });
          list = ordered;
        }
      } catch (e) { /* 排行榜 RPC 失敗就用名單順序 */ }
      if (!myGuild) (res.invites || []).slice(0, 1).forEach(showInvite);
      return {
        ok: true, list: list,
        app: (res.applied && res.applied.length) ? res.applied[0] : null,
        mine: res.mine || null,
        make: { lv: 30, coins: 1000000 }
      };
    }
    if (doName === "make") {
      var name = String(payload.name || "").trim();
      if ([...name].length > 12) return { ok: false, err: "name" };
      var crest = payload.crest || {};
      await forceUpload();
      res = await guildRpc("make", {
        name: name,
        badge: [crest.s | 0, crest.m | 0, crest.a | 0, crest.b | 0]
      });
      if (!res || !res.ok) return errOf(res);
      deductCoins(res.cost || 1000000);
      view = detailOf(res.guild);
      applyGuildView(view);
      return view;
    }
    if (doName === "put") {
      if ((payload.toks | 0) > 0) {
        guildToast("代幣存入尚未開放");
        return { ok: false, err: "net" };
      }
      var amount = Math.floor(Number(payload.coins) || 0);
      if (!(amount > 0)) return { ok: false, err: "small" };
      await forceUpload();
      res = await guildRpc("put", { amount: amount });
      if (!res || !res.ok) return errOf(res);
      deductCoins(res.cost || amount);
      view = detailOf(res.guild);
      applyGuildView(view);
      return view;
    }
    if (doName === "recruit") {
      // 原作 recruit 是喊招募（不是開關）：確保招募開著＋分流聊天喊一次，半小時一次
      var recAt = myGuild ? myGuild.recAt : 0;
      if (recAt && Date.now() - recAt < 1800000) {
        return { ok: false, err: "wait", at: recAt + 1800000 };
      }
      res = await guildRpc("recruit", { recruit: true });
      if (!res || !res.ok) return errOf(res);
      view = detailOf(res.guild);
      lsSet("lamp.guild.recAt." + view.g.id, String(Date.now()));
      view.g.recAt = Date.now();
      applyGuildView(view);
      try {
        if (H && H.say) {
          var noteHead = String(view.g.note || "").split("\n")[0].slice(0, 30);
          H.say("all", "【公會招募】" + view.g.name + (noteHead ? "：" + noteHead : ""));
        }
      } catch (e) {}
      return view;
    }
    if (doName === "perm") {
      guildToast("個別成員權限尚未開放");
      return { ok: false, err: "perm" };
    }
    if (doName === "invite") {
      var st = roster.get(payload.pid);
      if (!st || !st.uid) return { ok: false, err: "gone" };
      res = await guildRpc("invite", { uid: st.uid });
      if (!res || !res.ok) {
        var e1 = errOf(res);
        if (e1.err === "in") e1.err = "has";
        return e1;
      }
      return { ok: true, name: st.name };
    }
    if (doName === "join") {
      // 邀請彈窗的「加入」：先接受邀請（非 open 公會也進得去），沒有邀請才自由加入
      res = await guildRpc("accept", { id: payload.gid });
      if (res && !res.ok && res.error === "no_invite") {
        res = await guildRpc("join", { id: payload.gid });
      }
      if (!res || !res.ok) {
        var e2 = errOf(res);
        if (e2.err === "in") e2.err = "in";
        return e2;
      }
      view = detailOf(res.guild);
      applyGuildView(view);
      return view;
    }
    // 其餘 do：參數轉譯後直送，成功附 guild 的一律轉 V
    var args = {};
    if (doName === "apply") args = { id: payload.gid };
    else if (doName === "cancel") args = {};
    else if (doName === "note") args = { note: String(payload.text || "").slice(0, 120) };
    else if (doName === "open") args = { open: !!payload.v };
    else if (doName === "leave" || doName === "respec") args = {};
    else if (doName === "kick" || doName === "hand" || doName === "accept" || doName === "reject") {
      var uid = uidByCid[payload.cid];
      if (!uid) return { ok: false, err: "gone" };
      args = { uid: uid };
    } else if (doName === "role") {
      var uid2 = uidByCid[payload.cid];
      var sqlRole = roleSqlByNum[payload.role];
      if (!uid2) return { ok: false, err: "gone" };
      if (!sqlRole || sqlRole === "leader") return { ok: false, err: "rank" };
      args = { uid: uid2, role: sqlRole };
    } else if (doName === "radd") {
      var rname = String(payload.name || "").trim();
      if ([...rname].length > 8) return { ok: false, err: "name" };
      args = { name: rname, perms: [] };
    } else if (doName === "rname" || doName === "rdrop") {
      var sqlRole2 = roleSqlByNum[payload.role];
      if (!sqlRole2 || sqlRole2 === "leader" || sqlRole2 === "officer" || sqlRole2 === "member") {
        return { ok: false, err: "rank" };
      }
      args = { role: sqlRole2 };
      if (doName === "rname") {
        var rname2 = String(payload.name || "").trim();
        if ([...rname2].length > 8) return { ok: false, err: "name" };
        args.name = rname2;
      }
    } else if (doName === "rperm") {
      var sqlRole3 = roleSqlByNum[payload.role];
      if (!sqlRole3 || sqlRole3 === "leader" || sqlRole3 === "member") {
        return { ok: false, err: "rank" };
      }
      var p = payload.p | 0, perms = [];
      if (p & PERM_BIT.MEN) perms.push("invite", "accept");
      if (p & PERM_BIT.KICK) perms.push("kick");
      if (p & PERM_BIT.NOTE) perms.push("note");
      if (p & PERM_BIT.ROLE) perms.push("role");
      if (sqlRole3 === "officer") {
        // 副會長權限在後端是全公會開關，逐項送 perm
        var keys = ["invite", "accept", "kick", "note", "role"];
        for (var i = 0; i < keys.length; i++) {
          res = await guildRpc("perm", { key: keys[i], value: perms.indexOf(keys[i]) >= 0 });
          if (!res || !res.ok) return errOf(res);
        }
      } else {
        res = await guildRpc("rperm", { role: sqlRole3, perms: perms });
        if (!res || !res.ok) return errOf(res);
      }
      view = detailOf(res.guild);
      applyGuildView(view);
      return view;
    } else if (doName === "pt") {
      if (myGuildView && myGuildView.g.pts[payload.k] >= 15) {
        return { ok: false, err: "max" };
      }
      args = { key: payload.k };
    } else {
      return { ok: false, err: "server" };
    }
    res = await guildRpc(doName, args);
    if (!res || !res.ok) return errOf(res);
    if (doName === "leave") {
      applyGuildView(null);
      return { ok: true, gone: true };
    }
    if (res.guild) {
      view = detailOf(res.guild);
      applyGuildView(view);
      return view;
    }
    return { ok: true };
  }
  window.__lampGuild = guildCall;

  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var m = /\/api\/(top|week|stone|mail|channels|guild|me|guest|enter|take|code|logout|erase|char|use|health|drop)\b/.exec(url);
    if (m) {
      var by = (/[?&]by=([a-z]+)/.exec(url) || [])[1] || "lv";
      var body;
      if (m[1] === "guild") {
        var payload = {};
        try { payload = JSON.parse((init && init.body) || "{}"); } catch (e) {}
        body = guildCall(payload);
      } else if (m[1] === "health") body = Promise.resolve({ ok: true });
      else if (["me","guest","enter","take","code","logout","erase","char","use","drop"].indexOf(m[1]) >= 0) {
        body = Promise.resolve({ ok: false, err: "net" });
      } else if (m[1] === "mail") body = Promise.resolve({ ok: true, list: [] });
      else if (m[1] === "channels") {
        body = Promise.resolve({
          ok: true,
          list: [{ ch: 1, on: Math.max(1, roster.size), cap: 200 }]
        });
      } else if (m[1] === "stone") {
        body = rankData("lv").then(function (r) {
          if (!r.ok) return r;
          r.list = r.list.filter(function (a) { return a.lv >= 50; })
            .map(function (a) { return Object.assign({}, a, { at: Date.now() }); });
          return r;
        });
      } else body = rankData(by);
      return body.then(function (j) {
        return new Response(JSON.stringify(j), {
          status: 200, headers: { "Content-Type": "application/json" }
        });
      });
    }
    return realFetch(input, init);
  };

  /* ---------- main.js 建立 H 後的掛鉤 ---------- */
  window.__lampHook = function (h) {
    H = h;
    installLink();
    // g.net 讓原作渲染 others／小地圖／隊伍經驗；world 的 net 不動，模擬照單機
    H.g.net = H;
    joinChannel();
    requestAnimationFrame(loop);
    // 進鎮後先同步一次公會（加成／gd 頻道／邀請彈窗），不擋啟動
    var guildTries = 0;
    var guildTimer = setInterval(function () {
      var p = me();
      if ((p && p.made) || ++guildTries > 30) {
        clearInterval(guildTimer);
        if (p && p.made && catUid) guildCall({ do: "mine" }).catch(function () {});
      }
    }, 2000);
    // 進遊戲後若本機進度還沒上雲（創角完成才 made），定期補傳
    setInterval(function () { uploadSave(false); }, 30000);
  };

  /* ---------- 啟動：先同步存檔，再載入遊戲 ---------- */
  function startGame() {
    var s = document.createElement("script");
    s.src = "js/early.js";
    s.setAttribute("data-l", "1");
    document.body.appendChild(s);
  }
  var started = false;
  function startOnce() { if (!started) { started = true; startGame(); } }
  Promise.race([initialSync(), sleep(4500)]).then(startOnce, startOnce);
})();
