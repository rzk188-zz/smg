/* 《燈原旅人》貓窩第二級多人層（2026-12-29）
 * 原作 亞瑟狗狗（Mister Arthur Games），已同意檔案直接搬入貓窩自架鎖私人；
 * 本層把存檔／同屏／聊天／組隊／排行榜接貓窩自己的 Supabase（update_243），
 * 不連原作者伺服器、不搬 Discord 登入。作者不同意或要求下架時整款移除。
 * 做法：遊戲仍跑原作本機模擬（怪物、掉落、霧潮各算各的），本層在 main.js
 * 建立 H 之後掛上 net 物件，讓原作的 others 渲染、聊天 UI、隊伍 UI 直接運作；
 * 位置與聊天走 realtime broadcast＋presence，存檔整包上雲（版本號防覆寫）。
 * 誠實限制：存檔整包由前端上傳可改，排行榜是朋友圈趣味榜、不可信。
 * SQL（update_243）未跑或未登入貓窩帳號時：照常單機玩，存檔存本機。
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
  async function rpc(name, args, keepalive) {
    if (!SB_URL || !SB_KEY || !catUid) throw new Error("no_cat_account");
    if (sqlMissingAt && Date.now() - sqlMissingAt < 60000) throw new Error("sql_missing");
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
          sqlMissingAt = Date.now();
          throw new Error("sql_missing");
        }
        throw new Error(String(msg));
      }
      sqlMissingAt = 0;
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
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var m = /\/api\/(top|week|stone|mail|channels)\b/.exec(url);
    if (m) {
      var by = (/[?&]by=([a-z]+)/.exec(url) || [])[1] || "lv";
      var body;
      if (m[1] === "mail") body = Promise.resolve({ ok: true, list: [] });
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
