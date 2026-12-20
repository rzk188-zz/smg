// Data layer. The app only talks to `Backend`; it is Supabase in real use,
// and an in-memory mock when the test harness provides window.__mock.
(function(){
  const LS = { get(k){try{return localStorage.getItem(k)}catch(e){return null}}, set(k,v){try{localStorage.setItem(k,v)}catch(e){}} };

  // ---------------- Supabase ----------------
  function SupabaseBackend(cfg){
    // 登入憑證備份：憑證過期、刷新又失敗（伺服器忙／網路抖）時，Supabase 會把 meow-auth 整筆清掉，
    // 之後 refreshSession() 手上沒憑證可刷，怎麼重新整理都進不去（2026-12-15 又發生）。
    // 所以在建立 client（它一建立就會自己嘗試刷新、可能清掉紀錄）之前，先把 refresh_token 另外備份一份，
    // 之後每次拿到新憑證也同步更新備份；讀不到 session 時用備份明確刷新救回同一個帳號，不建新帳號。
    const rtOf = (raw) => { try { const j = JSON.parse(raw || "null"); const s = j && (j.refresh_token ? j : (j.currentSession || j.session || j.data)); return (s && s.refresh_token) || null; } catch (e) { return null; } };
    const saveRt = (session) => { if (session && session.refresh_token) LS.set("mw_rt_bak", session.refresh_token); };
    const snapRt = rtOf(LS.get("meow-auth"));
    if (snapRt) LS.set("mw_rt_bak", snapRt);
    // config.js 有填 API_URL 就連自己架的後端（格式跟 Supabase 一樣），沒填照舊連 Supabase
    // 信箱驗證/重設密碼連結回來時網址帶 #access_token：先收起來並清掉，
    // 避免主 client 把遊戲帳號的憑證誤認成小窩登入（兩個帳號分開）。
    try { const h = new URLSearchParams((location.hash || "").slice(1));
      if (h.get("access_token")) { const t = { access_token: h.get("access_token"),
          refresh_token: h.get("refresh_token"), type: h.get("type") || "" };
        LS.set(t.type === "recovery" || /lsreset|lsgoogle/.test(location.search) ? "ls_auth_pending" : "nest_auth_pending", JSON.stringify(t));
        history.replaceState(null, "", location.pathname + location.search + "#home"); }
      else if (h.get("error")) { LS.set(/lsreset|lsgoogle/.test(location.search) ? "ls_auth_err" : "nest_auth_err", h.get("error_description") || h.get("error"));
        history.replaceState(null, "", location.pathname + location.search + "#home"); } } catch (e) {}
    // 開站卡載入真因（2026-12-20）：所有請求都沒逾時，iPhone 上任一請求掛住
    // （auth 鎖／網路半斷）就永遠停在載入貓。給每個請求逾時：一般 15 秒、
    // 檔案上傳 90 秒，逾時丟錯讓上層重試／顯示錯誤，不無限等。
    const timedFetch = (url, opts) => {
      opts = opts || {};
      const ms = /\/storage\/v1\//.test(String(url)) ? 90000 : /\/auth\/v1\//.test(String(url)) ? 10000 : 15000;   // 登入請求逾時短一點，開機快速進登入畫面
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), ms);
      const sig = opts.signal;
      if (sig) { if (sig.aborted) ctl.abort(); else sig.addEventListener("abort", () => ctl.abort(), { once: true }); }
      return fetch(url, Object.assign({}, opts, { signal: ctl.signal })).finally(() => clearTimeout(t));
    };
    const sb = window.supabase.createClient(cfg.API_URL || cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
      global: { fetch: timedFetch },
      auth: { persistSession: true, autoRefreshToken: true, storageKey: "meow-auth", detectSessionInUrl: false },
      // 看不到其他玩家根因（2026-12-18）：eventsPerSecond 是整條 socket
      // 共用的送出限流，10 代表每秒只能送 10 則。暗黑錄 pose 本身就
      // 10Hz，再加小窩備援 pose 1Hz、presence/hello、技能 fx 全部擠
      // 同一條 socket，超限的座標被排隊/丟棄，對方整場看不到人。
      // 拉到 50 讓 pose＋備援＋社交封包都送得出去。
      realtime: { params: { eventsPerSecond: 50 } },
    });
    const B = { kind: "supabase", uid: null, coupleId: null, code: null, _ch: null,
      _h: { msg: [], state: [], members: [], presence: [], status: [], bc: [] } };

    // 用備份憑證明確刷新救回同一個帳號。每一輪都重讀 meow-auth／備份：
    // 另一支分頁或 PWA 可能剛刷新成功、存了新憑證，舊的那組會被判定已用過而失敗，換新組就好。
    const recoverSession = async (tries) => {
      for (let i = 0; i < tries; i++) {
        const tried = new Set();   // 只在同一輪去重：上一輪因伺服器忙失敗的憑證，下一輪要能再試（以前標記後永遠不再試，忙一下就進不去）
        if (i) await new Promise(r => setTimeout(r, [800, 1600, 3000, 5000][Math.min(i - 1, 3)]));
        try { const s = (await sb.auth.getSession()).data.session; if (s) { saveRt(s); return s; } } catch (e) {}
        const cands = [rtOf(LS.get("meow-auth")), LS.get("mw_rt_bak"), snapRt].filter(Boolean);
        for (const rt of cands) {
          if (tried.has(rt)) continue;
          tried.add(rt);
          try {
            const { data, error } = await sb.auth.refreshSession({ refresh_token: rt });
            if (!error && data && data.session) { saveRt(data.session); return data.session; }
          } catch (e) {}
        }
        // 沒備份可刷時退回一般刷新（session 還在、只是過期時有用）
        if (!cands.length) { try { const r = await sb.auth.refreshSession(); if (r.data && r.data.session) { saveRt(r.data.session); return r.data.session; } } catch (e) {} }
      }
      return null;
    };
    B.init = async () => {
      // 這支手機以前進過小窩（有登入憑證或暱稱）時，讀不到 session 多半是憑證過期＋伺服器忙著刷新失敗，
      // 絕不能直接 signInAnonymously：那會用一個全新帳號蓋掉舊登入，人就被丟回選貓畫面、還更難找回。
      const known = !!LS.get("meow-auth") || !!LS.get("mw_rt_bak") || !!LS.get("mw_name");
      let session = null;
      // Google 登入／綁定、信箱驗證連結回來帶的憑證先收進來（nest_auth_pending），
      // 不然新手機按 Google 登入回來會被當新玩家、還另外建一個匿名帳號。
      try { const pend = JSON.parse(LS.get("nest_auth_pending") || "null");
        if (pend && pend.access_token) { LS.set("nest_auth_pending", "");
          const { data, error } = await sb.auth.setSession(pend);
          if (!error && data.session) { session = data.session; saveRt(session); } }
      } catch (e) {}
      if (!session) { try { session = (await sb.auth.getSession()).data.session; } catch (e) {} }
      if (session) saveRt(session);
      else if (known && !LS.get("mw_logged_out")) session = await recoverSession(2)   // 開機快速進登入：救憑證只試兩輪，不要久等;
      if (!session) {
        // 主動登出過：不要自動找回／不要丟 session_lost，給一個新的匿名身分回入口選登入方式
        if (known && !LS.get("mw_logged_out")) throw new Error("session_lost");
        const { data, error } = await sb.auth.signInAnonymously();
        if (error) throw new Error("anon:" + error.message);
        session = data.session;
        saveRt(session);
      }
      B.uid = session.user.id;
      return B.uid;
    };
    // 找回流程（邀請碼／裝置連結）需要一個登入身分時才建立匿名帳號，不在開機時亂建；
    // 建立之前先用備份憑證救回舊帳號，救得回就不用新帳號（贊助／紀錄才對得上）
    B.ensureAnon = async () => {
      if (B.uid) return B.uid;
      const s = await recoverSession(2);
      if (s) { B.uid = s.user.id; return B.uid; }
      const { data, error } = await sb.auth.signInAnonymously();
      if (error) throw new Error("anon:" + error.message);
      saveRt(data.session);
      B.uid = data.session.user.id;
      return B.uid;
    };
    // 憑證過期時主動刷新（membership 查不到人時先試這個，不要馬上當新玩家）
    B.reauth = async () => {
      try { const { data, error } = await sb.auth.refreshSession();
        if (!error && data && data.session) { saveRt(data.session); B.uid = data.session.user.id; return true; } } catch (e) {}
      const s = await recoverSession(2);
      if (s) { B.uid = s.user.id; return true; }
      return false;
    };
    B.membership = async () => {
      const { data, error } = await sb.from("members").select("couple_id,name,cat,couples(code)").eq("user_id", B.uid).maybeSingle();
      if (error) throw error;
      if (!data) return null;
      B.coupleId = data.couple_id; B.code = data.couples && data.couples.code;
      return { couple_id: data.couple_id, code: B.code, name: data.name, cat: data.cat };
    };
    B.createCouple = async (name, cat) => {
      const { data, error } = await sb.rpc("create_couple", { p_name: name, p_cat: cat });
      if (error) throw error;
      B.coupleId = data.couple_id; B.code = data.code; return data;
    };
    B.joinCouple = async (code, name, cat) => {
      const { data, error } = await sb.rpc("join_couple", { p_code: code, p_name: name, p_cat: cat });
      if (error) throw new Error((error.message || "").includes("code_not_found") ? "code_not_found" : (error.message || "").includes("full") ? "full" : error.message);
      if (data && data.error) throw new Error(data.error);
      B.coupleId = data.couple_id; B.code = data.code; return data;
    };
    B.updateMe = async (patch) => {
      const { error } = await sb.from("members").update(Object.assign({ updated_at: new Date().toISOString() }, patch)).eq("user_id", B.uid);
      if (error) throw error;
    };
    B.members = async () => {
      let { data, error } = await sb.from("members").select("user_id,name,cat,created_at,last_read").eq("couple_id", B.coupleId).order("created_at");
      if (error && /last_read/.test(error.message || "")) ({ data, error } = await sb.from("members").select("user_id,name,cat,created_at").eq("couple_id", B.coupleId).order("created_at"));
      if (error) throw error;
      // 創立人綁定（update_136）：離開也還是原創立人，不以目前最早加入者為準。
      // 還沒跑 SQL 時查不到欄位就忽略，前端退回舊判定。
      try {
        const c = await sb.from("couples").select("creator_uid,creator_name").eq("id", B.coupleId).maybeSingle();
        if (!c.error && c.data) { B.creatorUid = c.data.creator_uid || null; B.creatorName = c.data.creator_name || null; }
      } catch (e) {}
      return data || [];
    };
    B.messages = async (limit = 80) => {
      const { data, error } = await sb.from("messages").select("*").eq("couple_id", B.coupleId).order("id", { ascending: false }).limit(limit);
      if (error) throw error; return (data || []).reverse();
    };
    B.search = async (q, limit = 120) => {   // search text in this nest's messages (newest first)
      const pat = "%" + q.replace(/[\\%_]/g, m => "\\" + m) + "%";
      const { data, error } = await sb.from("messages").select("id,sender,name,cat,body,kind,created_at").eq("couple_id", B.coupleId).in("kind", ["text","letter","greet","card"]).ilike("body", pat).order("id", { ascending: false }).limit(limit);
      if (error) throw error; return data || [];
    };
    B.messagesBefore = async (beforeId, limit = 80) => {   // older history, page by page
      const { data, error } = await sb.from("messages").select("*").eq("couple_id", B.coupleId).lt("id", beforeId).order("id", { ascending: false }).limit(limit);
      if (error) throw error; return (data || []).reverse();
    };
    B.send = async (body, kind, name, cat, media) => {
      const row = { couple_id: B.coupleId, sender: B.uid, body, kind: kind || "text", name, cat };
      if (media) row.media = media;
      const { data, error } = await sb.from("messages").insert(row).select().single();
      if (error) throw error; return data;
    };
    // 負責人後台＋回報信箱
    const rpcOrThrow = async (fn, args) => { const { data, error } = await sb.rpc(fn, args || {}); if (error) throw error; return data; };
    B.sendFeedback = (body) => rpcOrThrow("send_feedback", { p_body: body });
    B.rpc = (fn, args) => rpcOrThrow(fn, args);   // 遊戲用（例如夾娃娃機的投幣，由伺服器處理）
    // 連結裝置：換成另一台裝置的帳號（link_poll 拿到的登入憑證）
    B.linkSession = async (t) => {
      // Supabase 版 link_poll 只回 refresh_token（V1 12 字），要用它向 Auth 換一組新 session；
      // 自架主機/mock 會直接回 access_token，照舊 setSession。
      if (t.access_token) { const { error } = await sb.auth.setSession({ access_token: t.access_token, refresh_token: t.refresh_token }); if (error) throw error; }
      else { const { data, error } = await sb.auth.refreshSession({ refresh_token: t.refresh_token }); if (error) throw error;
        if (!data || !data.session) throw new Error("link_session_empty");
        if (t.user_id && data.session.user.id !== t.user_id) throw new Error("link_session_mismatch");
        B.uid = data.session.user.id; }
      return true; };
    B.isOwner = async () => { try { return !!(await rpcOrThrow("is_site_owner")); } catch (e) { return false; } };
    B.adminRole = async () => { try { return (await rpcOrThrow("my_admin_role")) || "boss"; } catch (e) { return "boss"; } };
    B.adminStats = () => rpcOrThrow("admin_stats");
    B.adminFeedback = (all) => rpcOrThrow("admin_feedback", { p_all: !!all });
    B.adminFeedbackWip = (id, on) => rpcOrThrow("admin_feedback_wip", { p_id: id, p_on: !!on });
    B.adminFeedbackSet = (id, done, del) => rpcOrThrow("admin_feedback_set", { p_id: id, p_done: !!done, p_delete: !!del });
    B.adminReply = (id, body) => rpcOrThrow("admin_reply", { p_id: id, p_body: body });
    B.adminUsers = () => rpcOrThrow("admin_users");
    B.touchSeen = () => rpcOrThrow("touch_seen");
    // 定位分享（update_116）：讀同小窩所有人的位置、寫自己的位置
    B.locList = async () => { const { data, error } = await sb.from("member_loc").select("user_id,lat,lng,acc,sharing,updated_at").eq("couple_id", B.coupleId); if (error) throw error; return data || []; };
    B.locUpsert = async (p) => { const row = { user_id: B.uid, couple_id: B.coupleId, lat: p.lat ?? null, lng: p.lng ?? null, acc: p.acc ?? null, sharing: !!p.sharing, updated_at: new Date().toISOString() }; const { error } = await sb.from("member_loc").upsert(row, { onConflict: "user_id" }); if (error) throw error; return row; };
    B.adminOnline = () => rpcOrThrow("admin_online");   // 記錄「最後上線時間」（後台統計用）
    B.adminDeleteNest = (id) => rpcOrThrow("admin_delete_couple", { p_id: id });
    B.adminRemoveMember = (uid) => rpcOrThrow("admin_remove_member", { p_uid: uid });
    B.unsend = (id) => rpcOrThrow("unsend_message", { p_id: id });
    B.myFeedback = () => rpcOrThrow("my_feedback");
    B.feedbackFollowup = (id, body) => rpcOrThrow("feedback_followup", { p_id: id, p_body: body });
    B.myFeedbackUnread = async () => { try { return (await rpcOrThrow("my_feedback_unread")) || 0; } catch (e) { return 0; } };
    B.myFeedbackSeen = async () => { try { await rpcOrThrow("my_feedback_seen"); } catch (e) {} };
    B.touch = async () => { try { await sb.rpc("touch_me"); } catch (e) {} };
    // 刪除整個小窩（兩個人的聊天、遊戲紀錄、記事全部刪掉，救不回來）
    B.deleteNest = async () => {
      const { error } = await sb.rpc("delete_my_couple");
      if (error) { if (/delete_my_couple|function/i.test(error.message || "")) throw new Error("NEED_SQL"); throw error; }
      // 不登出：登出後重新加入會變成新帳號，贊助限定貓／徽章等個人紀錄就對不上了
    };
    // 移除同小窩成員（update_119）：小窩和紀錄留著，只有對方被移出
    B.removeMember = (uid) => rpcOrThrow("remove_member", { p_uid: uid });
    // Discord 等級同步（Edge Function discord）：status/link/sync/unlink
    // 不用 sb.functions.invoke：它會帶 x-client-info 標頭，discord 函式 CORS 沒允許這個標頭，
    // 安卓 Chrome 預檢直接擋下（Failed to send a request to the Edge Function），iOS 快取舊版才沒事。
    // 改自己 fetch 只帶函式允許的標頭（content-type/apikey/authorization），不用重新部署函式就好。
    B.discord = async (action, payload) => {
      const base = (cfg.API_URL || cfg.SUPABASE_URL || "").replace(/\/$/, "");
      const call = async () => {
        let token = "";
        try { const { data } = await sb.auth.getSession(); token = (data && data.session && data.session.access_token) || ""; } catch (e) {}
        const res = await fetch(base + "/functions/v1/discord", {
          method: "POST",
          headers: { "Content-Type": "application/json", apikey: cfg.SUPABASE_ANON_KEY, Authorization: "Bearer " + (token || cfg.SUPABASE_ANON_KEY) },
          body: JSON.stringify(Object.assign({ action }, payload || {})),
        });
        let j = null; try { j = await res.json(); } catch (e) {}
        return { ok: res.ok, status: res.status, j };
      };
      let lastErr = null;
      for (let i = 0; i < 3; i++) {   // 網路抖動自動重試（0.8s/2s），不要一次失敗就卡在載入失敗
        if (i) await new Promise(r => setTimeout(r, i === 1 ? 800 : 2000));
        try {
          let r = await call();
          if (r.status === 401) {   // session 過期：refresh 後再試一次
            try { const { error: rErr } = await sb.auth.refreshSession(); if (!rErr) r = await call(); } catch (e) {}
          }
          if (r.ok) return r.j;
          const msg = (r.j && (r.j.error || r.j.message || r.j.code)) || "discord_failed";
          if (r.status < 500) throw new Error(`${msg} (${r.status})`);   // 4xx 是確定錯誤，不重試
          lastErr = new Error(`${msg} (${r.status})`);
        } catch (e) {
          if (e && /\(4\d\d\)$/.test(e.message || "")) throw e;
          lastErr = e;   // Failed to fetch 等網路錯誤：下一輪重試
        }
      }
      throw lastErr || new Error("discord_failed");
    };
    // 家人模式：自己離開這個家（其他人的資料留著）
    B.leaveNest = async () => {
      const { error } = await sb.rpc("leave_couple");
      if (error) { if (/leave_couple|function/i.test(error.message || "")) throw new Error("NEED_SQL"); throw error; }
      // 不登出：保留同一個帳號，重新加入時贊助限定貓／徽章等個人紀錄都還在
      // （換手機／新帳號重新加入的，靠 update_135 用小窩＋暱稱接回贊助紀錄）
    };
    B.uploadImage = async (blob) => {
      const ext = blob.type === "image/gif" ? "gif" : blob.type === "image/png" ? "png" : "jpg";
      const path = `${B.coupleId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await sb.storage.from("photos").upload(path, blob, { contentType: blob.type || "image/jpeg", upsert: false });
      if (error) throw error; return path;
    };
    B.imageUrl = async (path) => {
      const { data, error } = await sb.storage.from("photos").createSignedUrl(path, 60 * 60 * 24 * 7);
      if (error) throw error; return data.signedUrl;
    };
    B.imageUrls = async (paths) => {
      if (!paths.length) return {};
      const { data, error } = await sb.storage.from("photos").createSignedUrls(paths, 60 * 60 * 24 * 7);
      if (error) throw error; const out = {}; (data || []).forEach(d => { if (d.signedUrl && !d.error) out[d.path] = d.signedUrl; }); return out;
    };
    B.uploadVoice = async (blob) => {
      const type = (blob.type || "audio/webm").split(";")[0];
      const ext = type === "audio/mp4" ? "m4a" : type === "audio/ogg" ? "ogg" : type === "audio/aac" ? "aac" : "webm";
      const path = `${B.coupleId}/v/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await sb.storage.from("photos").upload(path, blob, { contentType: type, upsert: false, cacheControl: "604800" });
      if (error) { if (/mime|type|not supported|invalid/i.test(error.message || "")) throw new Error("NEED_SQL_VOICE"); throw error; }
      return path;
    };
    B.uploadThumb = async (path, blob) => {
      const { error } = await sb.storage.from("photos").upload(path, blob, { contentType: "image/jpeg", upsert: true, cacheControl: "604800" });
      if (error) throw error; return path;
    };
    B.listVoices = async () => {
      const out = [];
      for (let off = 0; ; off += 1000) {
        const { data, error } = await sb.storage.from("photos").list(B.coupleId + "/v", { limit: 1000, offset: off });
        if (error) throw error;
        for (const f of data || []) if (f.name && f.metadata) out.push({ path: B.coupleId + "/v/" + f.name, name: f.name, size: f.metadata.size || 0 });
        if (!data || data.length < 1000) break;
      }
      return out;
    };
    B.removeFiles = async (paths) => {
      if (!paths.length) return 0;
      const { data, error } = await sb.storage.from("photos").remove(paths);
      if (error) throw error; return (data || []).length;
    };
    B.siteNotice = async () => { const { data, error } = await sb.from("site_notice").select("is_on,txt,lite,updated_at").eq("id", 1).maybeSingle(); if (error) throw error; return data; };
    B.siteUsage = async () => {
      const { data, error } = await sb.rpc("site_usage");
      if (error || !data) return null; return data;
    };
    // couples.quota_mb 從來沒有加進資料庫，以前每次都問 → 資料庫一直記錯誤日誌（吃日誌額度）。現在直接用預設值。
    B.quotaMB = async () => null;
    B.images = async () => {
      const { data, error } = await sb.from("messages").select("id,sender,name,cat,media,created_at").eq("couple_id", B.coupleId).eq("kind", "image").order("id", { ascending: false }).limit(5000);
      if (error) throw error; return data || [];
    };
    B.photoUsage = async () => {
      let bytes = 0, count = 0, offset = 0;
      for (;;) {
        const { data, error } = await sb.storage.from("photos").list(B.coupleId, { limit: 1000, offset });
        if (error) throw error;
        for (const f of data || []) { if (f.metadata && f.metadata.size) { bytes += f.metadata.size; if (!/_t\.jpg$/.test(f.name)) count++; } }
        if (!data || data.length < 1000) break; offset += 1000;
      }
      for (let off = 0; ; off += 1000) { // voice messages live in <couple>/v/
        const { data, error } = await sb.storage.from("photos").list(B.coupleId + "/v", { limit: 1000, offset: off });
        if (error) break;
        for (const f of data || []) if (f.metadata && f.metadata.size) bytes += f.metadata.size;
        if (!data || data.length < 1000) break;
      }
      return { bytes, count };
    };
    B.deletePhotos = async (rows) => {
      const paths = []; rows.forEach(r => { if (r.media) { paths.push(r.media); paths.push(r.media.replace(/\.\w+$/, "_t.jpg")); } });
      const { data, error } = await sb.storage.from("photos").remove(paths);
      if (error) throw error;
      if (!(data || []).length) throw new Error("NEED_SQL");
      const r = await sb.rpc("delete_photos", { ids: rows.map(x => x.id) });
      if (r.error) { if (/delete_photos|function/i.test(r.error.message || "")) throw new Error("NEED_SQL"); throw r.error; }
      return r.data;
    };
    // 家人模式觀戰：小窩裡最近有在動的對戰（例如 gomoku:aaaa-bbbb）
    B.liveGames = async (games, mins) => {
      const since = new Date(Date.now() - mins * 60000).toISOString();
      const { data, error } = await sb.from("game_state").select("game,updated_at,win:state->win").eq("couple_id", B.coupleId).gt("updated_at", since).or(games.map(g => `game.like.${g}:*`).join(","));
      if (error) throw error; return data || [];
    };
    B.getState = async (game) => {
      const { data, error } = await sb.from("game_state").select("version,state").eq("couple_id", B.coupleId).eq("game", game).maybeSingle();
      if (error) throw error; return data;
    };
    B.casState = async (game, version, state) => {
      const { data, error } = await sb.rpc("cas_state", { p_game: game, p_version: version, p_state: state });
      if (error) throw error; return data; // new version or null on conflict
    };
    // 帳號存檔（update_215）：個人紀錄跟登入帳號走，刪小窩也保留。
    // psave_get->{version,state,bound}|null、psave_all->[{game,version,state}]、
    // psave_cas->newVersion|null（衝突）。SQL 還沒跑時 rpc 會丟錯，app.js 靜默退回小窩存檔。
    B.psaveGet = (game) => rpcOrThrow("psave_get", { p_game: game });
    B.psaveAll = () => rpcOrThrow("psave_all", {});
    B.psaveCas = (game, version, state) => rpcOrThrow("psave_cas", { p_game: game, p_version: version, p_state: state });
    // 記事本提醒（需要 update_9_memo.sql）。回傳 true = 已排好準時推播
    B.memoSet = async (noteId, body, dueIso, toUids) => {
      const d = await sb.from("memo_alarms").delete().eq("note_id", noteId).eq("fired", false);
      if (d.error) return false;
      if (!dueIso || !toUids.length) return true;
      const { error } = await sb.from("memo_alarms").insert(toUids.map(u => ({ couple_id: B.coupleId, note_id: noteId, body: String(body).slice(0, 300), due_at: dueIso, to_uid: u })));
      return !error;
    };
    B.savePush = async (sub) => {
      // 同一支手機換帳號／換小窩時，endpoint 可能還掛在舊 user_id 名下；用 claim 把這支裝置的訂閱改回目前登入者，
      // 否則自己傳訊息時，後端排除 sender 後仍會把通知送到這支手機（看起來像通知自己）。
      const { error } = await sb.rpc("claim_push_sub", { p_endpoint: sub.endpoint, p_sub: sub });
      if (!error) return;
      if (!/claim_push_sub|function|schema cache|PGRST202/i.test(error.message || error.code || "")) throw error;
      const r = await sb.from("push_subs").upsert({ endpoint: sub.endpoint, sub, user_id: B.uid, couple_id: B.coupleId }, { onConflict: "endpoint" });
      if (r.error) throw r.error;
    };
    // 關掉通知：把這支手機的訂閱從伺服器刪掉（失敗也沒關係，手機那邊已經退訂了）
    B.delPush = async (endpoint) => { try { await sb.from("push_subs").delete().eq("endpoint", endpoint); } catch (e) {} };
    // 即時頻道用「私人頻道」：只有這個小窩的人能加入（資料庫的 realtime 規則會檢查，更新 23）
    // 資料庫還沒更新時私人頻道會失敗，就先退回一般頻道，不會斷線
    B._rtPrivate = true;
    // 資料庫有沒有跑過更新 95（有的話用「資料庫主動廣播」，沒有就照舊 postgres_changes）。問一次就記住；問不到（伺服器卡）下次連線再問
    B._rtDb = undefined;
    B.rtDbCheck = async () => {
      if (B._rtDb !== undefined) return B._rtDb;
      try { const { data, error } = await sb.rpc("rt_db_ver"); if (!error) B._rtDb = (data || 0) >= 1;
        else if (/rt_db_ver|function|schema cache|PGRST202/i.test(error.message || error.code || "")) B._rtDb = false; } catch (e) {}
      return !!B._rtDb;
    };
    B.connect = async () => {
      if (B._ch) { sb.removeChannel(B._ch); B._ch = null; }
      const gen = B._gen = (B._gen || 0) + 1;
      if (B._rtPrivate) { try { const { data } = await sb.auth.getSession(); if (data && data.session) sb.realtime.setAuth(data.session.access_token); } catch (e) {} }
      if (gen !== B._gen) return;   // 等待期間又重新連線了，用新的那次就好
      const priv = B._rtPrivate;
      const f = `couple_id=eq.${B.coupleId}`;
      await B.rtDbCheck(); if (gen !== B._gen) return;
      const ch = sb.channel("couple-" + B.coupleId, { config: { private: priv, presence: { key: B.uid } } });
      if (B._rtDb) {
        // 更新 95：資料庫有變動時自己往這個頻道廣播（event "db"），不用再請資料庫幫每支手機盯著表格
        ch.on("broadcast", { event: "db" }, m => { const p = m && m.payload; if (!p) return;
          if (p.t === "msg" && p.r) B._h.msg.forEach(h => h(p.r));
          else if (p.t === "st" && p.g) {
            if (p.s !== undefined) B._h.state.forEach(h => h(p.g, p.v, p.s));
            else B.getState(p.g).then(d => { if (d) B._h.state.forEach(h => h(p.g, d.version, d.state)); }).catch(() => {});   // 更新 96：存檔太大只說第幾版，自己讀
          }
          else if (p.t === "mem") B._h.members.forEach(h => h()); });
      } else {
        ch.on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: f }, p => B._h.msg.forEach(h => h(p.new)));
        ch.on("postgres_changes", { event: "*", schema: "public", table: "game_state", filter: f }, p => { const r = p.new; if (r && r.game) B._h.state.forEach(h => h(r.game, r.version, r.state)); });
        ch.on("postgres_changes", { event: "*", schema: "public", table: "members", filter: f }, () => B._h.members.forEach(h => h()));
      }
      ch.on("broadcast", { event: "g" }, m => { const p = m && m.payload; if (p) B._h.bc.forEach(h => h(p)); });   // fast game sync (not stored)
      ch.on("presence", { event: "sync" }, () => {
        const st = ch.presenceState(); const list = [];
        for (const k in st) { const m = st[k][0]; if (m) list.push(Object.assign({ uid: k }, m)); }
        B._h.presence.forEach(h => h(list));
      });
      let ok = false;
      ch.subscribe(status => {
        if (status === "SUBSCRIBED") { ok = true; B._rtBack = 0; }
        // 連不上或斷掉：等一下再連，越等越久（最多 60 秒，加一點隨機，避免大家同時重連把伺服器塞爆）
        // 專案只允許私人頻道，所以不再退回一般頻道（以前會退回 → 被拒絕 → 再試，伺服器慢的時候一直循環）
        if ((status === "CHANNEL_ERROR" || status === "TIMED_OUT" || (ok && status === "CLOSED")) && B._ch === ch) {
          B._rtBack = Math.min(60000, (B._rtBack || 1500) * 2); clearTimeout(B._rtRetry);
          B._rtRetry = setTimeout(() => { if (B._ch === ch) B.connect(); }, B._rtBack * (0.7 + Math.random() * 0.6)); }
        B._h.status.forEach(h => h(status)); if (status === "SUBSCRIBED" && B._meta) ch.track(B._meta);
      });
      B._ch = ch;
    };
    // 跟其他小窩的朋友開房間：另外一條只有房間裡的人能進的即時頻道（更新 40）
    B.partyConnect = async (id, h) => {
      B.partyClose();
      try { const { data } = await sb.auth.getSession(); if (data && data.session) sb.realtime.setAuth(data.session.access_token); } catch (e) {}
      await B.rtDbCheck();
      const ch = sb.channel("party-" + id, { config: { private: true, presence: { key: B.uid } } });
      if (B._rtDb) {
        ch.on("broadcast", { event: "db" }, m => { const p = m && m.payload; if (!p) return;
          if (p.t === "st") { if (p.s !== undefined) h.state(p.v, p.s); else h.members(); } else if (p.t === "mem") h.members(); });
      } else {
        ch.on("postgres_changes", { event: "UPDATE", schema: "public", table: "party_rooms", filter: `id=eq.${id}` }, p => { const r = p.new; if (r) h.state(r.version, r.state); });
        ch.on("postgres_changes", { event: "*", schema: "public", table: "party_members", filter: `room_id=eq.${id}` }, () => h.members());
      }
      ch.on("broadcast", { event: "g" }, m => { if (m && m.payload) h.bc(m.payload); });
      ch.on("presence", { event: "sync" }, () => { const st = ch.presenceState(); h.presence(Object.keys(st)); });
      let retry = 0;
      ch.subscribe(status => {
        if (B._pch !== ch) return;
        if (status === "SUBSCRIBED") { B._pBack = 0; ch.track({ at: Date.now() }).catch(() => {}); h.status(true); }
        // 斷掉：等一下再連（記在 B._pBack，重連後才會越等越久，最多 30 秒；同一條頻道只排一次）
        if ((status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") && !retry) { h.status(false); B._pBack = Math.min(30000, (B._pBack || 1000) * 2);
          retry = setTimeout(() => { if (B._pch === ch) B.partyConnect(id, h); }, B._pBack * (0.7 + Math.random() * 0.6)); }
      });
      B._pch = ch;
    };
    B.partyClose = () => { if (B._pch) { const c = B._pch; B._pch = null; try { sb.removeChannel(c); } catch (e) {} } };
    B.partyBcast = (payload) => { try { if (B._pch) B._pch.send({ type: "broadcast", event: "g", payload }); } catch (e) {} };
    // 全站頻道 meow-lobby：「有喵友在等配對」（更新 75）。只能收聽，只有伺服器能發。
    // 資料庫還沒更新 75 時會一直被拒絕，試 3 次就放棄，不會一直重連。
    B.lobbyConnect = (h) => {
      B._lobH = h; if (B._lch) return; let tries = 0;
      const go = async () => {
        try { const { data } = await sb.auth.getSession(); if (data && data.session) sb.realtime.setAuth(data.session.access_token); } catch (e) {}
        const ch = sb.channel("meow-lobby", { config: { private: true } });
        ch.on("broadcast", { event: "w" }, m => { if (m && m.payload && B._lobH) B._lobH("w", m.payload); });
        ch.on("broadcast", { event: "x" }, m => { if (m && m.payload && B._lobH) B._lobH("x", m.payload); });
        let ok = false;
        ch.subscribe(st => {
          if (B._lch !== ch) return;
          if (st === "SUBSCRIBED") { ok = true; tries = 0; return; }
          if (st !== "CHANNEL_ERROR" && st !== "TIMED_OUT" && st !== "CLOSED") return;
          B._lch = null; try { sb.removeChannel(ch); } catch (e) {}
          if (!ok && ++tries > 3) return;
          B._lch = 1; setTimeout(go, Math.min(60000, 2000 * Math.pow(2, tries)));
        });
        B._lch = ch;
      };
      B._lch = 1; go();
    };
    // 喵喵暗黑錄全站同世界（更新 197）：全站一條私人頻道 loststorm-world，
    // 所有小窩的人進同區域都看得到彼此。資料庫還沒跑更新 197 時頻道會被拒，
    // 試幾次就放棄並回報 false，遊戲那邊退回同小窩頻道，不會斷線。
    B.lsWorldConnect = (h, onStatus) => {
      // 看不到其他玩家再修（2026-12-18）：sb.channel(同名) 會回傳還在
      // 移除中的舊頻道，立刻重進遊戲/登入重載時新訂閱掛到舊頻道上，
      // 之後整場收不到 pose。改世代守衛＋等舊頻道 removeChannel 完成
      // 才建新頻道；舊 mount 的清理/重連計時器不能殺掉新 mount 的頻道。
      const gen = B._lsGen = (B._lsGen || 0) + 1;
      const alive = () => gen === B._lsGen;
      B._lsH = h; B._lsSt = onStatus;
      let tries = 0, timer = null, connecting = false;
      const go = async () => {
        if (!alive() || connecting) return;
        if (B._lswch && B._lswOk) { if (B._lsSt) B._lsSt(true); return; }
        // 正在加入中（6 秒內）不要拆掉重來，避免 watchdog 一直 churn；
        // 但要排一個再檢查：重進遊戲時舊 mount 的訂閱回呼已被世代守衛
        // 擋掉，新 mount 若只 return 就永遠等不到 SUBSCRIBED、整場看不到人。
        if (B._lswch && Date.now() - (B._lswAt || 0) < 6000) {
          if (!timer) timer = setTimeout(() => { timer = null; go(); },
            6200 - (Date.now() - (B._lswAt || 0)));
          return; }
        connecting = true;
        try {
          if (B._lswch) { const old = B._lswch; B._lswch = null; B._lswOk = false;
            try { await sb.removeChannel(old); } catch (e) {} }
          // 上一個 mount/sleep 移除中的同名頻道也要等它完全離開，
          // 不然 sb.channel 會把那條正在關閉的舊頻道回傳給我們，
          // 新訂閱立刻被 CLOSED、整場收不到其他玩家座標。
          if (B._lswRemoving) { try { await B._lswRemoving; } catch (e) {} B._lswRemoving = null; }
          if (!alive()) return;
          try { const { data } = await sb.auth.getSession(); if (data && data.session) sb.realtime.setAuth(data.session.access_token); } catch (e) {}
          if (!alive()) return;
          const ch = sb.channel("loststorm-world", { config: { private: true } });
          B._lswch = ch; B._lswOk = false; B._lswAt = Date.now();
          ch.on("broadcast", { event: "g" }, m => { if (m && m.payload && alive() && B._lsH) B._lsH(m.payload); });
          ch.subscribe(st => {
            if (!alive() || B._lswch !== ch) return;
            if (st === "SUBSCRIBED") { tries = 0; B._lswOk = true; if (B._lsSt) B._lsSt(true); return; }
            if (st !== "CHANNEL_ERROR" && st !== "TIMED_OUT" && st !== "CLOSED") return;
            B._lswOk = false; if (B._lsSt) B._lsSt(false);
            // 不放棄重連：冷啟動/憑證刷新/背景回來前幾次可能失敗，
            // 退避重試到連上為止（最多 30 秒一次）；重試前先等舊頻道
            // 完全移除，避免同名頻道被 sb.channel 回傳舊的那條。
            tries++;
            if (timer) clearTimeout(timer);
            timer = setTimeout(async () => { timer = null;
              if (!alive()) return;
              if (B._lswch === ch) { B._lswch = null; B._lswOk = false;
                try { await sb.removeChannel(ch); } catch (e) {} }
              go();
            }, Math.min(30000, 2000 * Math.pow(2, Math.min(tries, 4))));
          });
        } finally { connecting = false; }
      };
      B._lsGo = go;
      // force：頻道顯示已連上但實際收不到訊息（殭屍頻道）時強制拆掉重連
      B._lsKick = (force) => { if (!alive()) return;
        if (force && B._lswch) { const c = B._lswch; B._lswch = null; B._lswOk = false;
          if (B._lsSt) B._lsSt(false);
          try { B._lswRemoving = Promise.resolve(sb.removeChannel(c)).catch(() => {}); } catch (e) {}
          go(); }
        else if (!B._lswOk) go(); };
      go();
      return () => { if (!alive()) return; B._lsGen++;
        if (timer) { clearTimeout(timer); timer = null; }
        B._lsH = null; B._lsSt = null; B._lsGo = null; B._lsKick = null; B._lswOk = false;
        if (B._lswch) { const c = B._lswch; B._lswch = null;
          try { B._lswRemoving = sb.removeChannel(c); } catch (e) {} } };
    };
    B.lsWorldSend = (payload) => { try { if (B._lswch) B._lswch.send({ type: "broadcast", event: "g", payload }); } catch (e) {} };
    // 喵喵暗黑錄信箱帳號（更新 198）：獨立 Supabase Auth 帳號，跟小窩登入分開存
    // （storageKey 不同），小窩不見遊戲資料還在。存檔/天梯改綁這個帳號。
    // 暗黑錄身分儲存跟小窩完全分開（2026-12-17 使用者定案：小窩是小窩、暗黑錄是暗黑錄，
    // 不要合併）。同一個 Supabase 專案裡 Google 身分只能掛一個帳號，遊戲先用 Google
    // 就會佔用、小窩綁不上（already linked to another user）。解法：暗黑錄帳號/存檔/天梯
    // 改放第二個 Supabase 專案（config 的 LS_SUPABASE_*），同信箱兩邊各綁各的。
    const lsSeparate = !!(cfg.LS_SUPABASE_URL && cfg.LS_SUPABASE_ANON_KEY);
    B.lsSeparate = lsSeparate;
    const gsb = window.supabase.createClient(
      lsSeparate ? cfg.LS_SUPABASE_URL : (cfg.API_URL || cfg.SUPABASE_URL),
      lsSeparate ? cfg.LS_SUPABASE_ANON_KEY : cfg.SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true,
        storageKey: lsSeparate ? "ls-game-auth2" : "ls-game-auth", detectSessionInUrl: false },
    });
    // 舊遊戲帳號（還在小窩專案裡）搬移：存檔/天梯搬到暗黑錄專案後，
    // 呼叫 update_199 的 ls_release_old_account 刪掉舊遊戲帳號，
    // 釋放它佔用的 Google/信箱身分，小窩那邊就能綁同一個 Google。
    // 護欄在 SQL：是小窩成員的帳號絕不刪（那是小窩帳號本體）。
    const lsMigrateOld = async () => {
      if (!lsSeparate || !B.lsUid) return;
      try {
        const raw = JSON.parse(LS.get("ls-game-auth") || "null");
        const os = raw && (raw.access_token ? raw : (raw.currentSession || raw.session));
        if (!os || !os.access_token || !os.refresh_token) return;
        const oldUid = os.user && os.user.id;
        if (!oldUid || oldUid === B.lsUid) return;
        const flag = "ls_migrated_" + B.lsUid + "_" + oldUid;
        if (LS.get(flag)) return;
        const oc = window.supabase.createClient(cfg.API_URL || cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
          auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
        const { data: sd, error: se } = await oc.auth.setSession(
          { access_token: os.access_token, refresh_token: os.refresh_token });
        if (se || !sd.session) return;
        const { data: oldSave } = await oc.from("loststorm_saves")
          .select("data,updated_at").eq("user_id", oldUid).maybeSingle();
        if (oldSave) {
          const { data: cur } = await gsb.from("loststorm_saves")
            .select("updated_at").eq("user_id", B.lsUid).maybeSingle();
          if (!cur || new Date(oldSave.updated_at) > new Date(cur.updated_at))
            await gsb.from("loststorm_saves").upsert(
              { user_id: B.lsUid, data: oldSave.data, updated_at: oldSave.updated_at },
              { onConflict: "user_id" });
        }
        const { data: oldLad } = await oc.from("loststorm_ladder")
          .select("name,hero,level,updated_at").eq("user_id", oldUid).maybeSingle();
        if (oldLad) {
          const { data: curL } = await gsb.from("loststorm_ladder")
            .select("level").eq("user_id", B.lsUid).maybeSingle();
          if (!curL || oldLad.level > curL.level)
            await gsb.from("loststorm_ladder").upsert(
              { user_id: B.lsUid, name: oldLad.name, hero: oldLad.hero,
                level: oldLad.level, updated_at: oldLad.updated_at },
              { onConflict: "user_id" });
        }
        const { error: re } = await oc.rpc("ls_release_old_account");
        if (re) return; // update_199 還沒跑：下次進遊戲再試，存檔已搬好不會丟
        LS.set(flag, "1"); LS.set("ls-game-auth", "");
      } catch (e) {}
    };
    B.lsUid = null; B.lsEmail = null; B.lsStaleAuth = false;
    const lsSetUser = (u) => { B.lsUid = u ? u.id : null; B.lsEmail = u ? (u.email || null) : null;
      if (u) B.lsStaleAuth = false; return u; };
    // 專案搬移（2026-12-19 愛爾蘭→東京）：本機存的舊專案 session token
    // getSession 不驗證就直接回傳，拿去東京查存檔會被判 Invalid JWT 401，
    // 畫面誤顯示「雲端未開啟，跑更新 197」。先驗 token 的 iss 是不是
    // 目前 LS 專案，不是就清掉舊憑證、要求重新登入一次（uid 搬移時原樣
    // 保留，重登後存檔/天梯接回）。清掉後不能退回小窩專案寫存檔，
    // 不然 meta uid 被改成小窩 uid，重登後會誤判雲端較新蓋掉本機進度。
    const lsIssOk = (token) => { try {
        const p = JSON.parse(atob(String(token).split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
        return !lsSeparate || p.iss === cfg.LS_SUPABASE_URL + "/auth/v1";
      } catch (e) { return true; } };
    B.lsAuthSession = async () => {
      try { const pend = JSON.parse(LS.get("ls_auth_pending") || "null");
        if (pend && pend.access_token) { LS.set("ls_auth_pending", "");
          const { data, error } = await gsb.auth.setSession(pend);
          if (!error && data.session) { lsSetUser(data.session.user); await lsMigrateOld();
            return { user: data.session.user, recovery: pend.type === "recovery" }; } }
      } catch (e) {}
      const aerr = LS.get("ls_auth_err") || ""; if (aerr) LS.set("ls_auth_err", "");
      try { const { data } = await gsb.auth.getSession();
        if (data.session && !lsIssOk(data.session.access_token)) {
          try { await gsb.auth.signOut({ scope: "local" }); } catch (e) {}
          LS.set("ls-game-auth2", ""); lsSetUser(null); B.lsStaleAuth = true;
          return { user: null, recovery: false, error: "暗黑錄已搬到東京，請重新登入一次" }; }
        lsSetUser(data.session ? data.session.user : null); await lsMigrateOld();
        return { user: data.session ? data.session.user : null, recovery: false, error: aerr || null };
      } catch (e) { return { user: null, recovery: false, error: aerr || null }; }
    };
    B.lsSignUp = async (email, password) => {
      if (!lsSeparate) throw new Error("ls_not_separate");
      const { data, error } = await gsb.auth.signUp({ email, password,
        options: { emailRedirectTo: location.origin + location.pathname + "?lsreset=0" } });
      if (error) throw error;
      if (data.session) { lsSetUser(data.session.user); await lsMigrateOld(); }
      return { session: !!data.session, user: data.user };
    };
    B.lsSignIn = async (email, password) => {
      if (!lsSeparate) throw new Error("ls_not_separate");
      const { data, error } = await gsb.auth.signInWithPassword({ email, password });
      if (!error) { lsSetUser(data.user); await lsMigrateOld(); return data.user; }
      // 舊信箱帳號還在小窩專案：先登入舊的留憑證，再用同信箱密碼在暗黑錄專案註冊，
      // 註冊成功就自動搬存檔＋釋放舊帳號（同信箱之後兩邊各綁各的）。
      try {
        const oc = window.supabase.createClient(cfg.API_URL || cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
          auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
        const old = await oc.auth.signInWithPassword({ email, password });
        if (!old.error && old.data.session) {
          LS.set("ls-game-auth", JSON.stringify(old.data.session));
          const r = await B.lsSignUp(email, password);
          if (r.session) return r.user;
          throw new Error("ls_migrated_verify");
        }
      } catch (e) { if (/ls_migrated_verify/.test(String(e.message || e))) throw e; }
      throw error;
    };
    B.lsSignOut = async () => { try { await gsb.auth.signOut(); } catch (e) {} lsSetUser(null); };
    B.lsResetPassword = async (email) => {
      if (!lsSeparate) throw new Error("ls_not_separate");
      const { error } = await gsb.auth.resetPasswordForEmail(email,
        { redirectTo: location.origin + location.pathname + "?lsreset=1" });
      if (error) throw error;
    };
    B.lsUpdatePassword = async (password) => {
      const { error } = await gsb.auth.updateUser({ password }); if (error) throw error;
    };
    // 喵喵暗黑錄 Google 註冊／登入：用遊戲帳號 client（gsb）走 OAuth，
    // 存檔/天梯綁這個 Google 帳號，跟小窩登入分開。回跳帶 ?lsgoogle=1，
    // 開機時憑證分流進 ls_auth_pending，不會污染小窩登入。
    // Google 是否開啟：只有 settings 明確回 google:false 才算沒開。
    // 預檢 fetch 失敗／逾時／非 200（搬東京後新專案傳播中、網路抖動都可能）
    // 回 null＝未知，照樣走 OAuth 讓 Supabase 本身判定，不要誤報「還沒開啟」
    // 把已設定好的玩家擋在門外（2026-12-19 東京搬移實機誤判）。
    const googleEnabled = async (url, key) => {
      for (let i = 0; i < 2; i++) {
        try { const ac = new AbortController();
          const tm = setTimeout(() => ac.abort(), 5000);
          const r = await fetch(url + "/auth/v1/settings",
            { headers: { apikey: key }, cache: "no-store", signal: ac.signal });
          clearTimeout(tm);
          if (!r.ok) continue;
          const j = await r.json();
          if (j && j.external && typeof j.external.google === "boolean")
            return j.external.google;
        } catch (e) {}
      }
      return null;
    };
    B.lsGoogleEnabled = async () => {
      if (!lsSeparate) return false;
      return googleEnabled(cfg.LS_SUPABASE_URL, cfg.LS_SUPABASE_ANON_KEY);
    };
    B.lsGoogleLogin = async () => {
      if (!lsSeparate) throw new Error("ls_not_separate");
      const { error } = await gsb.auth.signInWithOAuth({ provider: "google",
        options: { redirectTo: location.origin + location.pathname + "?lsgoogle=1" } });
      if (error) throw error;
    };
    // 小窩綁信箱（更新 198）：把現在的匿名帳號升級成信箱帳號，uid 不變、
    // 小窩資料全保留；換手機用信箱密碼登入就回到同一個小窩。
    B.nestAuthInfo = async () => {
      try { const pend = JSON.parse(LS.get("nest_auth_pending") || "null");
        if (pend && pend.access_token) { LS.set("nest_auth_pending", "");
          await sb.auth.setSession(pend); }
      } catch (e) {}
      try { const { data } = await sb.auth.getUser();
        const u = data && data.user;
        if (!u) return { email: null, anon: true, providers: [], googleEmail: null };
        const ids = u.identities || [];
        const g = ids.find(i => i.provider === "google");
        return { email: u.email || null, anon: !!u.is_anonymous,
          providers: ids.map(i => i.provider),
          googleEmail: g ? ((g.identity_data && g.identity_data.email) || u.email || null) : null };
      } catch (e) { return { email: null, anon: true, providers: [], googleEmail: null }; }
    };
    B.nestBindEmail = async (email, password) => {
      const { data, error } = await sb.auth.updateUser({ email, password },
        { emailRedirectTo: location.origin + location.pathname });
      if (error) throw error; return data.user;
    };
    B.nestEmailLogin = async (email, password) => {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error; B.uid = data.user.id; saveRt(data.session);
      LS.set("mw_logged_out", "");   // 已登入綁定帳號，清掉登出旗標，開機才認得是登入狀態
      LS.set("nest_email_login", "1");   // 帳號不在小窩時，開機顯示已有小窩卡片＋未綁定，不要走自動找回換成匿名
      return data.user;
    };
    // 新信箱先綁定（註冊）再跳建立介面：登入失敗就試註冊，註冊成功直接是綁定帳號；
    // 已註冊但密碼錯，signUp 回 identities 空，照樣報密碼不對，不會誤建帳號。
    B.nestEmailLoginOrRegister = async (email, password) => {
      try { return await B.nestEmailLogin(email, password); }
      catch (e) {
        if (!/invalid login/i.test(String(e && e.message || e))) throw e;
        const { data, error } = await sb.auth.signUp({ email, password },
          { emailRedirectTo: location.origin + location.pathname });
        if (error) throw e;
        if (data.user && !(data.user.identities || []).length) throw e;   // 信箱已註冊＝密碼不對
        if (!data.session) throw new Error("need_verify");   // 要先點驗證信，點完登入就進建立介面
        B.uid = data.user.id; saveRt(data.session);
        LS.set("mw_logged_out", ""); LS.set("nest_email_login", "1");
        return data.user;
      }
    };
    B.nestResetPassword = async (email) => {
      const { error } = await sb.auth.resetPasswordForEmail(email,
        { redirectTo: location.origin + location.pathname + "?lsreset=1" });
      if (error) throw error;
    };
    // 小窩 Google 登入／綁定：入口用 signInWithOAuth 找回已綁定的帳號；
    // 設定裡綁定用 linkIdentity 把 Google 掛到現在這個帳號上，uid 不變、資料全保留
    // （Supabase 後台要開 Google provider＋Allow manual linking，沒開時先擋下給友善訊息，
    //  不要把玩家丟去 Supabase 的錯誤頁）。
    B.nestGoogleEnabled = async () =>
      googleEnabled(cfg.API_URL || cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
    B.nestGoogleLogin = async () => {
      LS.set("nest_google_login", "1");
      const { error } = await sb.auth.signInWithOAuth({ provider: "google",
        options: { redirectTo: location.origin + location.pathname } });
      if (error) { LS.set("nest_google_login", ""); throw error; }
    };
    B.nestBindGoogle = async () => {
      LS.set("nest_google_bind", "1");
      const { error } = await sb.auth.linkIdentity({ provider: "google",
        options: { redirectTo: location.origin + location.pathname } });
      if (error) { LS.set("nest_google_bind", ""); throw error; }
    };
    // 自己解除綁定（update_213）：只解自己帳號的信箱／Google，小窩資料全保留；
    // SQL 還沒跑時退回 Supabase unlinkIdentity（只剩一個身分時會被擋，錯誤原樣丟回前端講清楚）
    B.nestUnbind = async (provider) => {
      try { return await B.rpc("self_unbind_identity", { p_provider: provider }); }
      catch (e) {
        const m = String((e && (e.message || e.error)) || e);
        if (!/self_unbind_identity|Could not find the function|schema cache|PGRST202/i.test(m)) throw e;
        const { data } = await sb.auth.getUser();
        const idn = ((data && data.user && data.user.identities) || []).find(i => i.provider === provider);
        if (!idn) throw new Error("not_bound");
        const { error } = await sb.auth.unlinkIdentity(idn);
        if (error) throw error;
        return { ok: true, removed: provider };
      }
    };
    // 登出：清掉登入憑證＋備份憑證（不然開機會用備份自動救回＝登不掉），
    // 並記下 mw_logged_out，開機才不會自動重新加入小窩。資料都在伺服器，登入回來就接回。
    B.nestLogout = async () => {
      LS.set("mw_logged_out", "1"); LS.set("mw_rt_bak", "");
      try { await sb.auth.signOut(); } catch (e) {}
      LS.set("meow-auth", ""); B.uid = null; B.coupleId = null; B.code = null;
    };
    // 喵喵暗黑錄天梯（更新 197/198）：綁信箱帳號；沒登入遊戲帳號時退回小窩帳號
    const lsWho = () => B.lsUid || B.uid;
    const lsClient = () => B.lsUid ? gsb : sb;
    // 天梯查詢前確保遊戲帳號 session 有效：token 過期又沒刷新時 REST 會退回
    // anon 角色，專用專案 anon 無表權限 → 401「暫時無法訪問天梯」。
    const lsFresh = async () => { if (!B.lsUid) return;
      try { const { data } = await gsb.auth.getSession();
        const ses = data && data.session;
        if (!ses) { const r = await gsb.auth.refreshSession();
          if (r.data && r.data.session) lsSetUser(r.data.session.user); return; }
        if (ses.expires_at && ses.expires_at * 1000 < Date.now() + 60000) {
          const r = await gsb.auth.refreshSession();
          if (r.data && r.data.session) lsSetUser(r.data.session.user); }
      } catch (e) {} };
    B.lsLadderUp = async (row) => {
      if (B.lsStaleAuth) throw new Error("ls_relogin_needed");
      const full = Object.assign({ user_id: lsWho(), updated_at: new Date().toISOString() }, row);
      // 名稱不可重複（伺服器寫入前再擋一次，不靠前端取名檢查/SQL 索引是否已跑）
      if (full.name) { try {
        const { data } = await lsPublic("loststorm_ladder?select=name,user_id&name=ilike." +
          encodeURIComponent(String(full.name).replace(/[%_*\\]/g, "")) + "&limit=5");
        const dup = (data || []).some(r => String(r.name || "").trim().toLowerCase() ===
          String(full.name).trim().toLowerCase() && String(r.user_id) !== String(full.user_id));
        if (dup) throw new Error("name_taken");
      } catch (e) { if (e && e.message === "name_taken") throw e; } }
      // DPS/生命 0 一律不寫：大廳同步算不出來時上傳 0 會把天梯真實值覆寫掉
      if (!+full.damage) delete full.damage;
      if (!+full.life) delete full.life;
      let { error } = await lsClient().from("loststorm_ladder").upsert(full, { onConflict: "user_id" });
      if (error && /look|damage|life|played_ms|kills|deaths|column|schema/i.test(error.message || "")) {
        // update_203/202 還沒跑：逐層退回舊欄位，天梯等級照常，跑完 SQL 自動有完整數據
        const { look, ...noLook } = full;
        ({ error } = await lsClient().from("loststorm_ladder").upsert(noLook, { onConflict: "user_id" }));
        if (error && /damage|life|played_ms|kills|deaths|column|schema/i.test(error.message || "")) {
          const { damage, life, played_ms, kills, deaths, ...base } = noLook;
          ({ error } = await lsClient().from("loststorm_ladder").upsert(base, { onConflict: "user_id" }));
        }
      }
      if (error) throw error;
    };
    // 天梯是公開排名（update_204 anon 只讀）：讀取一律直連暗黑錄專用專案的
    // REST，不經遊戲 session。舊寫法沒登入時退回小窩專案查（那邊天梯是空的）、
    // 已登入時 session 過期/刷新卡住又整條失敗，畫面就跳「暫時無法訪問天梯」。
    const lsPublic = async (path, opts) => {
      if (!lsSeparate) throw new Error("ls_not_separate");
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 15000);
      try {
        const r = await fetch(cfg.LS_SUPABASE_URL + "/rest/v1/" + path, {
          signal: ctl.signal, cache: "no-store",
          headers: Object.assign({ apikey: cfg.LS_SUPABASE_ANON_KEY,
            Authorization: "Bearer " + cfg.LS_SUPABASE_ANON_KEY }, (opts && opts.headers) || {}),
        });
        const text = await r.text();
        let data = null; try { data = text ? JSON.parse(text) : null; } catch (e) {}
        if (!r.ok) { const err = new Error((data && (data.message || data.hint)) || ("HTTP " + r.status));
          err.code = data && data.code; throw err; }
        return { data, count: +(String(r.headers.get("content-range") || "").split("/")[1]) || null };
      } finally { clearTimeout(timer); }
    };
    const lsColErr = e => /look|damage|life|played_ms|kills|deaths|column|schema|42703|PGRST204/i
      .test(((e && e.message) || "") + ((e && e.code) || ""));
    B.lsProfile = async (name) => {
      const tiers = ["user_id,name,hero,level,damage,life,played_ms,kills,deaths,look,updated_at",
        "user_id,name,hero,level,damage,life,played_ms,kills,deaths,updated_at",
        "user_id,name,hero,level,updated_at"];
      let lastErr = null;
      for (const cols of tiers) {
        try {
          const { data } = await lsPublic("loststorm_ladder?select=" + cols +
            "&name=eq." + encodeURIComponent(name) + "&limit=1");
          return (data && data[0]) || null;
        } catch (e) { lastErr = e; if (!lsColErr(e)) break; }
      }
      throw lastErr;
    };
    B.lsLadderTop = async (by) => {
      const col = { level: "level", damage: "damage", life: "life",
        played: "played_ms", kills: "kills", deaths: "deaths" }[by] || "level";
      const tiers = ["user_id,name,hero,level,damage,life,played_ms,kills,deaths,updated_at",
        "user_id,name,hero,level,updated_at"];
      let lastErr = null;
      for (const cols of tiers) {
        try {
          const { data } = await lsPublic("loststorm_ladder?select=" + cols +
            "&order=" + col + ".desc,level.desc&limit=100");
          return data || [];
        } catch (e) { lastErr = e; if (!lsColErr(e)) break; }
      }
      throw lastErr;
    };
    // 自己名次：沒進前 10 也要顯示第幾名（算比自己高的人數＋1）
    B.lsLadderMine = async (by) => {
      if (!B.lsUid) return null;
      const col = { level: "level", damage: "damage", life: "life",
        played: "played_ms", kills: "kills", deaths: "deaths" }[by] || "level";
      const cols = "user_id,name,hero,level,damage,life,played_ms,kills,deaths,updated_at";
      let me = null;
      try { const { data } = await lsPublic("loststorm_ladder?select=" + cols +
        "&user_id=eq." + encodeURIComponent(B.lsUid) + "&limit=1"); me = data && data[0]; }
      catch (e) { if (!lsColErr(e)) return null;
        const { data } = await lsPublic("loststorm_ladder?select=user_id,name,hero,level,updated_at" +
          "&user_id=eq." + encodeURIComponent(B.lsUid) + "&limit=1"); me = data && data[0]; }
      if (!me) return null;
      const countGt = async (q) => (await lsPublic("loststorm_ladder?select=user_id&" + q,
        { headers: { Prefer: "count=exact" } })).count || 0;
      try {
        let rank = (await countGt(col + "=gt." + (+me[col] || 0))) + 1;
        if (col !== "level") rank += await countGt(col + "=eq." + (+me[col] || 0) +
          "&level=gt." + (+me.level || 0));
        return Object.assign({}, me, { rank });
      } catch (e) { return Object.assign({}, me, { rank: null }); }
    };
    // 喵喵暗黑錄雲端存檔（更新 197/198）：綁信箱帳號，每人一列
    B.lsSaveGet = async () => {
      if (B.lsStaleAuth) throw new Error("ls_relogin_needed");
      await lsFresh();
      const { data, error } = await lsClient().from("loststorm_saves")
        .select("data,updated_at").eq("user_id", lsWho()).maybeSingle();
      if (error) throw error; return data || null;
    };
    // 舊存檔（綁小窩帳號）讀取：第一次用信箱帳號進遊戲時遷移用
    B.lsSaveGetOld = async () => {
      if (!B.lsUid || B.lsUid === B.uid) return null;
      const { data, error } = await sb.from("loststorm_saves")
        .select("data,updated_at").eq("user_id", B.uid).maybeSingle();
      if (error) throw error; return data || null;
    };
    B.lsSavePut = async (payload) => {
      if (B.lsStaleAuth) throw new Error("ls_relogin_needed");
      await lsFresh();
      const { error } = await lsClient().from("loststorm_saves")
        .upsert({ user_id: lsWho(), data: payload, updated_at: new Date().toISOString() },
          { onConflict: "user_id" });
      if (error) throw error;
    };
    // 暗黑錄後台完善（update_207）：公告/活動公開讀、獎勵信箱領取
    B.lsAdminConfig = async () => {
      const { data } = await lsPublic("loststorm_admin_config?select=*&id=eq.1&limit=1");
      return (data && data[0]) || null; };
    B.lsMailbox = async () => {
      if (!B.lsUid) return [];
      await lsFresh();
      const { data: mails, error } = await gsb.from("loststorm_mailbox")
        .select("id,user_id,kind,payload,note,created_at")
        .or("user_id.is.null,user_id.eq." + B.lsUid)
        .order("created_at", { ascending: true }).limit(100);
      if (error) throw error;
      if (!mails || !mails.length) return [];
      const { data: claims } = await gsb.from("loststorm_mail_claims")
        .select("mail_id").eq("user_id", B.lsUid);
      const done = new Set((claims || []).map(r => r.mail_id));
      return mails.filter(m => !done.has(m.id)); };
    B.lsMailClaim = async (mailId) => {
      if (!B.lsUid) throw new Error("not_logged_in");
      const { error } = await gsb.from("loststorm_mail_claims")
        .insert({ mail_id: mailId, user_id: B.lsUid });
      if (error) throw error; };
    // 暗黑錄社交（update_208）：好友名單同步、私聊離線信箱、世界BOSS領獎登記。
    // 全部走暗黑錄專用專案（gsb）、需登入遊戲帳號；沒登入/SQL 還沒跑回 null/[] 不報錯，
    // 前端退回本機 localStorage（好友/聊天照常，離線訊息與領獎防重複等 SQL 跑完自動生效）。
    B.lsFriendsSync = async (names, removeName) => {
      if (!B.lsUid) return null;
      try { await lsFresh();
        if (removeName) await gsb.from("loststorm_friends").delete()
          .eq("user_id", B.lsUid).eq("friend_name", String(removeName).slice(0, 32));
        const list = (Array.isArray(names) ? names : [])
          .map(n => String(n || "").trim().slice(0, 32)).filter(Boolean);
        if (list.length) { const { error } = await gsb.from("loststorm_friends")
          .upsert(list.map(n => ({ user_id: B.lsUid, friend_name: n })),
            { onConflict: "user_id,friend_name", ignoreDuplicates: true });
          if (error) return null; }
        const { data, error } = await gsb.from("loststorm_friends")
          .select("friend_name").eq("user_id", B.lsUid);
        if (error) return null;
        return (data || []).map(r => r.friend_name);
      } catch (e) { return null; } };
    B.lsMsgSend = async (toName, fromName, body) => {
      if (!B.lsUid) return null;
      try { await lsFresh();
        const { error } = await gsb.from("loststorm_messages").insert({
          user_id: B.lsUid, from_name: String(fromName || "").slice(0, 32),
          to_name: String(toName || "").slice(0, 32), body: String(body || "").slice(0, 500) });
        return error ? null : true;
      } catch (e) { return null; } };
    B.lsMsgList = async (myName) => {
      if (!B.lsUid || !myName) return [];
      try { await lsFresh();
        const { data, error } = await gsb.from("loststorm_messages")
          .select("id,from_name,to_name,body,created_at")
          .eq("to_name", String(myName).slice(0, 32))
          .order("created_at", { ascending: false }).limit(100);
        if (error) return [];
        return (data || []).reverse();
      } catch (e) { return []; } };
    // 回傳 true=登記成功可發獎；false=這場已領過；null=沒登入/SQL 未跑（前端用本機紀錄防重複）
    B.lsBossClaim = async (slot, damage) => {
      if (!B.lsUid) return null;
      try { await lsFresh();
        const { error } = await gsb.from("loststorm_world_boss_claims").insert({
          user_id: B.lsUid, slot: Math.floor(+slot || 0),
          damage: Math.max(0, Math.floor(+damage || 0)) });
        if (!error) return true;
        if (error.code === "23505" || /duplicate|unique/i.test(error.message || "")) return false;
        return null;
      } catch (e) { return null; } };
    B.track = (meta) => { B._meta = meta; if (B._ch) B._ch.track(meta).catch(() => {}); };
    B.bcast = (payload) => { try { if (B._ch) B._ch.send({ type: "broadcast", event: "g", payload }); } catch (e) {} };
    B.on = (what, h) => { B._h[what].push(h); };
    B.reconnect = () => { if (B.coupleId) B.connect(); };
    // 省即時訊息額度：App 放在背景一段時間就先斷開小窩頻道和全站頻道（推播通知不受影響），回來再接上
    B.sleep = () => {
      B._gen = (B._gen || 0) + 1; clearTimeout(B._rtRetry);
      if (B._ch) { const c = B._ch; B._ch = null; try { sb.removeChannel(c); } catch (e) {} }
      if (B._lch && B._lch !== 1) { const c = B._lch; B._lch = null; try { sb.removeChannel(c); } catch (e) {} }
      if (B._lswch) { const c = B._lswch; B._lswch = null; B._lswOk = false; try { B._lswRemoving = sb.removeChannel(c); } catch (e) {} }
      B._slept = true;
    };
    B.wake = () => { if (!B._slept) return false; B._slept = false; if (B.coupleId) B.connect(); if (B._lobH && !B._lch) B.lobbyConnect(B._lobH); if (B._lsH && B._lsKick) B._lsKick(); else if (B._lsH && !B._lswch && B._lsGo) B._lsGo(); return true; };
    // 登入憑證更新時，即時頻道也要換新的（不然大約一小時後私人頻道會被斷掉）
    try { sb.auth.onAuthStateChange((ev, session) => { if (session) saveRt(session); if (session && (ev === "TOKEN_REFRESHED" || ev === "SIGNED_IN")) { try { sb.realtime.setAuth(session.access_token); } catch (e) {} } }); } catch (e) {}
    return B;
  }

  // ---------------- Mock (tests only) ----------------
  function MockBackend(){
    const call = (op, args) => window.__mock(op, args || {});
    const B = { kind: "mock", uid: null, coupleId: null, code: null, _h: { msg: [], state: [], members: [], presence: [], status: [], bc: [] } };
    window.__mockEvent = (ev) => {
      if (ev.coupleId !== B.coupleId) return;
      if (ev.t === "msg") B._h.msg.forEach(h => h(ev.row));
      if (ev.t === "state") B._h.state.forEach(h => h(ev.game, ev.version, ev.state));
      if (ev.t === "members") B._h.members.forEach(h => h());
      if (ev.t === "presence") B._h.presence.forEach(h => h(ev.list));
      if (ev.t === "bc" && ev.from !== B.uid) B._h.bc.forEach(h => h(ev.payload));
    };
    B.bcast = (payload) => { call("bc", { cid: B.coupleId, uid: B.uid, payload }); };
    B.lobbyConnect = (h) => { window.__lobby = h; };
    B.lsWorldConnect = (h) => { window.__lsworld = h; return () => { window.__lsworld = null; }; };
    B.lsWorldSend = () => {}; B._lsKick = () => {};
    B.lsLadderUp = async () => {};
    B.lsLadderTop = async () => [];
    B.lsLadderMine = async () => null;
    B.lsProfile = async () => null;
    B.lsSaveGet = async () => null;
    B.lsSaveGetOld = async () => null;
    B.lsSavePut = async () => {};
    B.lsAdminConfig = async () => null;
    B.lsMailbox = async () => [];
    B.lsMailClaim = async () => {};
    B.lsFriendsSync = async () => null;
    B.lsMsgSend = async () => null;
    B.lsMsgList = async () => [];
    B.lsBossClaim = async () => null;
    B.lsUid = null; B.lsEmail = null;
    B.lsAuthSession = async () => ({ user: null, recovery: false });
    B.lsSignUp = B.lsSignIn = async () => { throw new Error("mock"); };
    B.lsSignOut = async () => {}; B.lsResetPassword = B.lsUpdatePassword = async () => {};
    B.lsSeparate = false;
    B.lsGoogleEnabled = async () => false;
    B.lsGoogleLogin = async () => { throw new Error("ls_not_separate"); };
    B.nestAuthInfo = async () => ({ email: null, anon: true, providers: [], googleEmail: null });
    B.nestGoogleEnabled = async () => false;
    B.nestGoogleLogin = B.nestBindGoogle = async () => { throw new Error("google_not_enabled"); };
    B.nestLogout = async () => { LS.set("mw_logged_out", "1"); LS.set("mock_uid", ""); };
    B.nestBindEmail = B.nestEmailLogin = B.nestEmailLoginOrRegister = B.nestUnbind = async () => { throw new Error("mock"); };
    B.nestResetPassword = async () => {};   // 測試：用 window.__lobby("w", {...}) 假裝伺服器發飄屏
    B.init = async () => { let id = LS.get("mock_uid"); if (!id) { id = "u" + Math.random().toString(36).slice(2, 8); LS.set("mock_uid", id); } B.uid = id; await call("hello", { uid: id }); return id; };
    B.membership = async () => { const m = await call("membership", { uid: B.uid }); if (m) { B.coupleId = m.couple_id; B.code = m.code; } return m; };
    B.ensureAnon = async () => B.uid || B.init();
    B.reauth = async () => true;
    B.createCouple = async (name, cat) => { const d = await call("create", { uid: B.uid, name, cat }); B.coupleId = d.couple_id; B.code = d.code; return d; };
    B.joinCouple = async (code, name, cat) => { const d = await call("join", { uid: B.uid, code, name, cat }); if (d.error) throw new Error(d.error); B.coupleId = d.couple_id; B.code = d.code; return d; };
    B.updateMe = async (patch) => call("update", { uid: B.uid, patch });
    B.members = async () => call("members", { cid: B.coupleId });
    B.messages = async () => (await call("messages", { cid: B.coupleId })).slice(-80);
    B.messagesBefore = async (beforeId, limit = 80) => (await call("messages", { cid: B.coupleId })).filter(m => m.id < beforeId).slice(-limit);
    B.search = async (q, limit = 120) => (await call("messages", { cid: B.coupleId })).filter(m => ["text","letter","greet"].includes(m.kind) && (m.body||"").toLowerCase().includes(q.toLowerCase())).reverse().slice(0, limit);
    B.send = async (body, kind, name, cat, media) => call("send", { cid: B.coupleId, uid: B.uid, body, kind: kind || "text", name, cat, media: media || null });
    B.uploadImage = async (blob) => { const dataUrl = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); }); return call("upload", { cid: B.coupleId, dataUrl }); };
    B.imageUrl = async (path) => call("url", { path });
    B.imageUrls = async (paths) => { const out = {}; for (const p of paths) { const u = await call("url", { path: p }); if (u) out[p] = u; } return out; };
    B.uploadThumb = async (path, blob) => { const dataUrl = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); }); return call("upload", { cid: B.coupleId, dataUrl, path }); };
    B.images = async () => call("images", { cid: B.coupleId });
    B.quotaMB = async () => (window.__quotaMB || null);
    B.siteUsage = async () => (window.__site || null);
    B.siteNotice = async () => (window.__siteNotice || call("siteNotice", {}).catch(() => null));
    B.listVoices = async () => call("listv", { cid: B.coupleId });
    B.removeFiles = async (paths) => call("rmfiles", { paths });
    B.uploadVoice = async (blob) => { const dataUrl = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); }); return call("upload", { cid: B.coupleId, dataUrl, path: B.coupleId + "/v/" + Date.now() + ".webm" }); };
    B.photoUsage = async () => call("usage", { cid: B.coupleId });
    B.sendFeedback = async (body) => call("feedback", { body });
    B.rpc = async (fn, args) => call("rpc", { fn, args });
    B.linkSession = async (t) => { LS.set("mock_uid", t.access_token || t.user_id); return true; };
    B.isOwner = async () => !!window.__owner;
    B.adminRole = async () => window.__adminRole || "boss";
    B.adminStats = async () => call("adminStats");
    B.adminFeedback = async (all) => call("adminFeedback", { all });
    B.adminFeedbackWip = async (id, on) => call("adminFeedbackWip", { id, on });
    B.adminFeedbackSet = async (id, done, del) => call("adminFeedbackSet", { id, done, del });
    B.adminReply = async (id, body) => call("adminReply", { id, body });
    B.adminUsers = async () => call("adminUsers");
    B.touchSeen = async () => call("touchSeen");
    B.adminOnline = async () => call("adminOnline");
    B.adminDeleteNest = async (id) => call("adminDelNest", { id });
    B.adminRemoveMember = async (uid) => call("adminRmMember", { uid });
    B.unsend = async (id) => call("unsend", { id });
    B.myFeedback = async () => call("myFeedback");
    B.feedbackFollowup = async (id, body) => call("fbFollow", { id, body });
    B.myFeedbackUnread = async () => (await call("fbUnread")) || 0;
    B.myFeedbackSeen = async () => call("fbSeen");
    B.touch = async () => {};
    B.locList = async () => { throw new Error("no_loc"); };   // mock 沒有定位表，前端會自動隱藏
    B.locUpsert = async () => { throw new Error("no_loc"); };
    B.deleteNest = async () => call("delnest", { cid: B.coupleId });
    B.leaveNest = async () => call("leavenest", { cid: B.coupleId, uid: B.uid });
    B.removeMember = async (uid) => call("removemember", { cid: B.coupleId, uid });
    B.discord = async () => { throw new Error("not_enabled"); };
    B.deletePhotos = async (rows) => call("delphotos", { cid: B.coupleId, ids: rows.map(r => r.id) });
    B.getState = async (game) => call("get", { cid: B.coupleId, game });
    B.liveGames = async (games, mins) => call("live", { cid: B.coupleId, games, mins });
    B.casState = async (game, version, state) => call("cas", { cid: B.coupleId, game, version, state });
    // 帳號存檔 mock：跟小窩分開存（刪小窩不刪），CAS 語意跟 update_215 一樣
    B._psave = {};
    B.psaveGet = async (game) => { const r = B._psave[B.uid + ":" + game];
      return r ? { version: r.version, state: JSON.parse(JSON.stringify(r.state)), bound: false } : null; };
    B.psaveAll = async () => Object.keys(B._psave).filter(k => k.startsWith(B.uid + ":"))
      .map(k => ({ game: k.slice(B.uid.length + 1), version: B._psave[k].version,
        state: JSON.parse(JSON.stringify(B._psave[k].state)) }));
    B.psaveCas = async (game, version, state) => { const k = B.uid + ":" + game, r = B._psave[k];
      if ((r ? r.version : 0) !== version) return null;
      B._psave[k] = { version: version + 1, state: JSON.parse(JSON.stringify(state)) };
      return version + 1; };
    B.savePush = async () => {};
    B.memoSet = async (noteId, body, dueIso, toUids) => { try{ return await call("memo", { cid: B.coupleId, noteId, body, dueIso, toUids }); }catch(e){ return true; } };
    B.connect = () => { B._h.status.forEach(h => h("SUBSCRIBED")); if (B._meta) call("track", { cid: B.coupleId, uid: B.uid, meta: B._meta }); };
    B.track = (meta) => { B._meta = meta; if (B.coupleId) call("track", { cid: B.coupleId, uid: B.uid, meta }); };
    B.on = (what, h) => { B._h[what].push(h); };
    B.reconnect = () => B.connect();
    B.sleep = () => { B._slept = true; }; B.wake = () => { if (!B._slept) return false; B._slept = false; B.connect(); return true; };
    // 房間（測試用）：事件由測試程式轉送
    B.partyConnect = (id, h) => { B._party = { id, h }; call("pconn", { id, uid: B.uid }); setTimeout(() => h.status(true), 0); };
    B.partyClose = () => { if (B._party) call("pclose", { id: B._party.id, uid: B.uid }); B._party = null; };
    B.partyBcast = (payload) => { if (B._party) call("pbc", { id: B._party.id, uid: B.uid, payload }); };
    window.__partyEvent = (ev) => { const P = B._party; if (!P || ev.id !== P.id) return;
      if (ev.t === "state") P.h.state(ev.version, ev.state); if (ev.t === "members") P.h.members(); if (ev.t === "presence") P.h.presence(ev.list); if (ev.t === "bc" && ev.from !== B.uid) P.h.bc(ev.payload); };
    return B;
  }

  window.makeBackend = function(cfg){
    if (window.__mock) return MockBackend();
    return SupabaseBackend(cfg);
  };
})();
