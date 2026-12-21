// 遊戲：釣魚（原作 Stormcast by YIMin0123，已付費授權私人試玩，公開前再告知作者；credit 見 games/stormcast/CREDITS.md）
// 未公開：密碼鎖沿用未公開遊戲同一組（只存雜湊、每次輸入不記住），公告未發。
// 正式搬入：遊戲本體在 games/stormcast/，不連原作者伺服器；權威邏輯本機跑，
// 存檔存貓窩 Supabase 綁定帳號（ctx.accountSave），多人位置經 Supabase Realtime 廣播同步。不加貓幣。
(function(){
"use strict";
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06";
const LOCAL = "games/stormcast/index.html";
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <circle cx="48" cy="14" r="6" fill="#ffd166"/>
  <path d="M8 44h40l-6 10H16z" fill="#8a5a3b"/>
  <path d="M28 44V16l16 20H28" fill="#fff4e0" stroke="#5b8db8" stroke-width="2"/>
  <path d="M28 44V22L16 38h12" fill="#cfe8f7" stroke="#5b8db8" stroke-width="2"/>
  <path d="M4 58c5-4 10-4 15 0s10 4 15 0 10-4 15 0 8 3 11 1" fill="none" stroke="#3d8bc2" stroke-width="3" stroke-linecap="round"/></svg>`;

App.registerGame({
  id: "stormcast", added: "2026-12-21", solo: true,
  name: "釣魚",
  desc: "開船出海釣魚，賣魚升級！",
  icon: ICON,
  mount(el, ctx){
    document.body.classList.add("elOn");
    el.innerHTML = `<div class="box skLobby">
      <div style="text-align:center;font-size:44px">⛵</div>
      <h2 style="text-align:center;margin:4px 0">釣魚</h2>
      <input id="scPw" type="password" placeholder="輸入密碼" autocomplete="off"
        style="width:100%;padding:12px;border-radius:12px;border:1px solid #ccc;font-size:16px;box-sizing:border-box">
      <div id="scPwErr" style="color:#d33;min-height:20px;text-align:center"></div>
      <button class="btn" id="scGo" style="width:100%">出海釣魚</button>
    </div>`;
    const go = async () => {
      if(await sha256(el.querySelector("#scPw").value) === LOCK_HASH) this._start(el, ctx);
      else { el.querySelector("#scPwErr").textContent = "密碼不對喔"; el.querySelector("#scPw").value = ""; }
    };
    el.querySelector("#scGo").addEventListener("click", go);
    el.querySelector("#scPw").addEventListener("keydown", e => { if(e.key === "Enter") go(); });
  },
  async _start(el, ctx){
    el.innerHTML = `<div id="scWrap" style="position:relative;width:100%;height:calc(100dvh - 64px);background:#0b2a3f;overflow:hidden">
      <iframe allow="fullscreen" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>
      <button id="scFs" type="button" aria-label="全螢幕" title="全螢幕" style="position:absolute;top:calc(8px + env(safe-area-inset-top));right:calc(8px + env(safe-area-inset-right));z-index:5;width:40px;height:40px;border-radius:10px;border:1px solid #ffffff33;background:#00000066;color:#fff;font-size:20px;line-height:1;cursor:pointer">⛶</button></div>`;
    const wrap = el.querySelector("#scWrap"), frame = el.querySelector("iframe"),
          fsBtn = el.querySelector("#scFs");
    // 帳號存檔先放進 localStorage，遊戲本機伺服器進房時讀；之後遊戲存檔經 postMessage 回來存帳號
    try{
      const remote = ctx.accountLoad ? await Promise.race([ctx.accountLoad("stormcast"),
        new Promise(r => setTimeout(() => r(null), 4000))]) : null;
      let local = null; try{ local = JSON.parse(localStorage.getItem("stormcast.account") || "null"); }catch(e){}
      if(remote && (!local || (remote.at || 0) > (local.at || 0)))
        localStorage.setItem("stormcast.account", JSON.stringify(remote));
    }catch(e){}
    // 多人橋：全站同世界（照暗黑錄已驗證模式）——全站頻道 loststorm-world 廣播給所有小窩的人，
    // 小窩頻道當備援，兩條都送、收端用 sid+seq 去重。以前只送小窩頻道：單人窩各一條頻道、
    // 家人模式只送給 partner、同帳號雙裝置被 uid 過濾，全部互相看不到，就是「沒辦法多人」。
    // sid 是每台裝置自己的：同帳號開手機＋電腦也看得到彼此。
    let myName = "", myLook = "girl", myBoat = null, myParty = null, helloTimer = null, flushTimer = null, seq = 0;
    const pending = {};
    const sid = "sc" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    const seen = new Map();
    const sendBc = p => { try {
      // 隊伍快照：遊戲給的標籤 -1=我自己，換成我的 sid 別人才能對回我這台
      const party = myParty ? { ...myParty,
        lead: myParty.lead === -1 ? sid : myParty.lead,
        members: (myParty.members || []).map(t => t === -1 ? sid : t) } : null;
      const o = Object.assign({ g: "stormcast", from: (ctx.me && ctx.me.uid) || "", sid,
        seq: ++seq, name: myName, look: myLook, boat: myBoat, party }, p);
      const B = ctx.backend;
      if(B && B.lsWorldSend) B.lsWorldSend(o);          // 全站頻道（跨小窩）
      if(B && B.bcast) B.bcast(o);                      // 小窩頻道備援（不加 to，家人全員都收）
      else ctx.broadcast(o);
    } catch(e){} };
    const onMsg = e => {
      if(e.origin !== location.origin || !e.data) return;
      if(e.data.type === "stormcast-save" && ctx.accountSave) ctx.accountSave("stormcast", e.data.state).catch(() => {});
      else if(e.data.type === "stormcast-out"){
        const m = e.data.m;
        if(m.t === "p" || m.t === "b"){   // 位置照原設計 10Hz；p+b 合併一包送，總量跟以前 5Hz 分開送一樣（限流 50/s 兩條頻道）
          pending[m.t] = m;
          if(!flushTimer) flushTimer = setTimeout(() => { flushTimer = null;
            const ms = ["p", "b"].map(k => pending[k]).filter(Boolean);
            pending.p = pending.b = null;
            if(ms.length) sendBc({ k: "msg", m: ms[0], ms }); }, 100);   // m 留給舊版接收端（至少人會動）
        } else sendBc({ k: "msg", m });
      }
      else if(e.data.type === "stormcast-party"){
        myParty = e.data.party || null;
        if(myName) sendBc({ k: "hello" });   // 隊伍一變馬上廣播，別人不用等 5 秒 hello
      }
      else if(e.data.type === "stormcast-joined"){
        myName = e.data.name || ""; myLook = e.data.look || "girl"; myBoat = e.data.boat || null;
        sendBc({ k: "hello" });
        if(helloTimer) clearInterval(helloTimer); if(flushTimer) clearTimeout(flushTimer);
        helloTimer = setInterval(() => sendBc({ k: "hello" }), 5000);
      }
    };
    addEventListener("message", onMsg);
    const recv = p => {
      if(!p || p.g !== "stormcast") return;
      if(p.sid ? p.sid === sid : p.from === (ctx.me && ctx.me.uid)) return;  // 只濾自己這台
      if(p.seq != null){ const key = (p.sid || p.from) + ":" + p.seq;
        if(seen.has(key)) return; seen.set(key, Date.now());
        if(seen.size > 4000){ const cut = Date.now() - 30000;
          for(const [k, t] of seen) if(t < cut) seen.delete(k); } }
      try{ for(const m of (Array.isArray(p.ms) && p.ms.length ? p.ms : [p.m]))
        frame.contentWindow.postMessage({ type: "stormcast-remote",
        // selfUid 要給 sid 不是帳號 uid：遊戲裡別人標籤用的是 sid，給 uid 站船/組隊目標全對不上
        uid: p.sid || p.from, selfUid: sid, k: p.k, m,
        name: p.name, look: p.look, boat: p.boat, party: p.party || null }, location.origin); }catch(e){}
    };
    const offBc = ctx.onBroadcast(recv);
    let offWorld = null;
    try{ const B = ctx.backend;
      if(B && B.lsWorldConnect) offWorld = B.lsWorldConnect(recv,
        ok => { if(ok && myName) sendBc({ k: "hello" }); });
    }catch(e){}
    this._bridgeStop = () => {
      sendBc({ k: "bye" });
      removeEventListener("message", onMsg); offBc(); if(offWorld) offWorld();
      if(helloTimer) clearInterval(helloTimer); if(flushTimer) clearTimeout(flushTimer);
      if(ctx.accountFlush) ctx.accountFlush("stormcast").catch(() => {});
    };
    frame.src = LOCAL;

    // 全螢幕（照微光溪谷）：右上 ⛶ 點了才進；電腦/安卓真全螢幕，iPhone 假全螢幕蓋滿畫面
    let fakeFs = false, fsLast = 0;
    const syncFsBtn = () => { fsBtn.textContent =
      (document.fullscreenElement || document.webkitFullscreenElement || fakeFs) ? "✕" : "⛶"; };
    const setFakeFs = on => { fakeFs = on;
      wrap.style.position = on ? "fixed" : "relative";
      wrap.style.inset = on ? "0" : "";
      wrap.style.height = on ? "100dvh" : "calc(100dvh - 64px)";
      wrap.style.width = "100%"; wrap.style.zIndex = on ? "9998" : "";
      syncFsBtn(); };
    const toggleFs = () => { const now = Date.now(); if(now - fsLast < 600) return; fsLast = now;
      fsBtn.blur();
      if(fakeFs){ setFakeFs(false); return; }
      if(document.fullscreenElement || document.webkitFullscreenElement){
        (document.exitFullscreen || document.webkitExitFullscreen || (()=>{})).call(document); return; }
      const req = wrap.requestFullscreen || wrap.webkitRequestFullscreen;
      if(req){ let pr; try{ pr = req.call(wrap); }catch(e){ pr = null; }
        if(pr && pr.then){ pr.catch(() => setFakeFs(true)); return; }
        setTimeout(() => { if(!(document.fullscreenElement || document.webkitFullscreenElement)) setFakeFs(true); }, 350);
        return; }
      setFakeFs(true); };
    fsBtn.addEventListener("pointerup", e => { e.preventDefault(); e.stopPropagation(); toggleFs(); });
    fsBtn.addEventListener("click", e => { e.preventDefault(); toggleFs(); });
    document.addEventListener("fullscreenchange", syncFsBtn);
    document.addEventListener("webkitfullscreenchange", syncFsBtn);
    this._stop = () => {
      document.removeEventListener("fullscreenchange", syncFsBtn);
      document.removeEventListener("webkitfullscreenchange", syncFsBtn);
      if(fakeFs) setFakeFs(false);
      if(document.fullscreenElement === wrap || document.webkitFullscreenElement === wrap)
        (document.exitFullscreen || document.webkitExitFullscreen || (()=>{})).call(document);
    };
  },
  unmount(){ document.body.classList.remove("elOn"); if(this._bridgeStop) this._bridgeStop(); if(this._stop) this._stop(); },
});
})();
