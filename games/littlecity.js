// 遊戲：喵喵小城市（原作 Little City by Derek Yao，MIT，credit 見 games/littlecity/CREDITS.md）
// 手繪沙盒城市：放積木長小鎮、居民搬入生活。
// 小窩共用（2026-12-17）：同一小窩共用同一座城，存檔同步到小窩資料庫 cas_state；
// 單人小窩自己一份。已公開（2026-12-17）：移除密碼鎖，直接進遊戲。
//
// 同步作法：遊戲本體把目前小鎮的 code 存在 localStorage「little-city.town.v1」
// （iframe 與小窩同源，父頁可直接讀寫）。父頁把 code 切塊存進 cas_state
// （每塊 < 20KB 上限），最後才 CAS 更新 manifest 指標；每位成員寫自己的槽
// （lcshared<uid前4碼>_<i>），同時上傳不會互相踩壞對方的塊，manifest 用
// baseHash 守門：別人先更新就中止上傳、不覆蓋，本地版備份進「我的小鎮」不遺失。
(function(){
"use strict";
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="32" cy="52" rx="26" ry="8" fill="#8fd18b"/>
  <path d="M14 52V34l8-6 8 6v18z" fill="#fff4e0" stroke="#3a2f2a" stroke-width="2"/>
  <path d="M12 36l10-9 10 9" fill="none" stroke="#c65b4e" stroke-width="3" stroke-linecap="round"/>
  <path d="M34 52V26l7-5 7 5v26z" fill="#ffe9c9" stroke="#3a2f2a" stroke-width="2"/>
  <path d="M32 28l9-8 9 8" fill="none" stroke="#4e7fc6" stroke-width="3" stroke-linecap="round"/>
  <rect x="20" y="42" width="5" height="6" fill="#ffd166"/><rect x="39" y="34" width="5" height="6" fill="#ffd166"/>
  <circle cx="52" cy="14" r="6" fill="#ffd166"/><path d="M8 52q4-10 8 0" fill="#3f9e63"/></svg>`;

const CODE_KEY = "little-city.town.v1", ID_KEY = "little-city.town.id";
const MARK_KEY = "lc-meow-shared";           // 本機記住上次同步成功的 hash
const SHARED_ID = "meow-shared-town";
const MANIFEST = "lcshared";
const CHUNK = 15000, MAX_CHUNKS = 16;        // cas_state 每筆上限 20KB

const hashOf = s => { let h1 = 5381, h2 = 52711;
  for(let i = 0; i < s.length; i++){ const c = s.charCodeAt(i); h1 = ((h1 << 5) + h1 + c) >>> 0; h2 = ((h2 << 5) + h2) ^ c; h2 >>>= 0; }
  return s.length + "-" + h1.toString(36) + h2.toString(36); };
const lsGet = k => { try{ return localStorage.getItem(k); }catch(e){ return null; } };
const lsSet = (k, v) => { try{ localStorage.setItem(k, v); }catch(e){} };
const marker = () => { try{ return JSON.parse(lsGet(MARK_KEY) || "null"); }catch(e){ return null; } };
const setMarker = hash => lsSet(MARK_KEY, JSON.stringify({ hash, at: Date.now() }));

// 把要被共用版取代的本機小鎮備份進遊戲自己的「我的小鎮」清單（IndexedDB），不遺失
function backupLocalTown(code){
  return new Promise(resolve => {
    const id = "meow-local-" + hashOf(code);
    try{
      const rq = indexedDB.open("little-city", 1);
      rq.onupgradeneeded = () => { if(!rq.result.objectStoreNames.contains("towns")) rq.result.createObjectStore("towns", { keyPath: "id" }); };
      rq.onerror = () => resolve(false);
      rq.onsuccess = () => {
        try{
          const tx = rq.result.transaction("towns", "readwrite");
          tx.objectStore("towns").put({ id, code, name: "本機小鎮（共用前備份）", created: Date.now(), updated: Date.now() });
          tx.oncomplete = () => resolve(true); tx.onerror = () => resolve(false);
        }catch(e){ resolve(false); }
      };
    }catch(e){ resolve(false); }
  });
}

App.registerGame({
  id: "littlecity", added: "2026-12-17", solo: true,
  name: "喵喵小城市",
  desc: "放積木長小鎮，小窩共用同一座城！",
  icon: ICON,
  mount(el, ctx){
    document.body.classList.add("elOn"); // 全屏：上方成員列與聊天浮動鈕隱藏
    const meUid = (ctx.me && ctx.me.uid) || "solo";
    const slot = String(meUid).replace(/[^A-Za-z0-9]/g, "").slice(0, 4) || "solo";
    let alive = true, baseHash = null, uploading = false, pendingUpload = false;
    let conflict = false, toastedNewer = false, lastSeenLocal = null, changeAt = 0;

    el.innerHTML = `<div id="lcWrap" style="position:relative;width:100%;height:calc(100dvh - 64px);background:#f2ede3;overflow:hidden">
      <div id="lcSync" style="position:absolute;inset:0;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;color:#6b5a4a;font-size:15px">
        <div style="font-size:34px">🏙️</div><div>同步小鎮中…</div></div>
      <iframe allow="fullscreen" style="position:absolute;inset:0;width:100%;height:100%;border:0;display:none"></iframe>
      <button id="lcFs" type="button" aria-label="全螢幕" title="全螢幕" style="position:absolute;top:calc(8px + env(safe-area-inset-top));right:calc(8px + env(safe-area-inset-right));z-index:5;width:40px;height:40px;border-radius:10px;border:1px solid #ffffff33;background:#00000066;color:#fff;font-size:20px;line-height:1;cursor:pointer">⛶</button></div>`;
    const frame = el.querySelector("iframe"), syncBox = el.querySelector("#lcSync");
    // 全螢幕（2026-12-18，照暗黑錄右上 ⛶ 鈕）：點了才進，不自動全螢幕。
    // 電腦/安卓走真全螢幕；iPhone 沒有元素全螢幕，退回假全螢幕把遊戲
    // 蓋滿整個畫面（底部導覽也蓋掉），再點一次 ✕ 回來。
    const wrap = el.querySelector("#lcWrap"), fsBtn = el.querySelector("#lcFs");
    let fakeFs = false, fsLast = 0, autoLand = false, fakeRotate = false, rotateTimer = 0;
    const syncFsBtn = () => { fsBtn.textContent =
      (document.fullscreenElement || document.webkitFullscreenElement || fakeFs) ? "✕" : "⛶"; };
    // 填滿畫面（假全螢幕或手機橫向自動模式共用）：蓋掉上方標題與底部導覽
    const setFill = on => {
      wrap.style.position = on ? "fixed" : "relative";
      wrap.style.inset = on ? "0" : "";
      wrap.style.height = on ? "100dvh" : "calc(100dvh - 64px)";
      wrap.style.width = "100%";
      wrap.style.transform = "";
      wrap.style.transformOrigin = "";
      wrap.style.zIndex = on ? "9998" : "";
      setTimeout(() => { try{ frame.contentWindow.dispatchEvent(new Event("resize")); }catch(e){} }, 60); };
    const setFakeFs = on => { fakeFs = on; if(!on && fakeRotate) setFakeRotate(false); setFill(on || autoLand); syncFsBtn(); if(on && isTouch()){ lockLandscape(); maybeFakeRotate(); } };
    // 橫向模式（2026-12-18）：手機／平板橫放自動轉向填滿、直放自動還原，不用按全螢幕。
    // 真因（第二輪）：unlock() 只是回到 manifest 預設方向，manifest 鎖 portrait 時
    // unlock 根本沒解鎖，安卓平板 PWA 因此轉不了。manifest 已改 orientation:"any"
    // （安卓更新 manifest 後生效）；這裡再補 lock("any")，全螢幕中立刻可轉，
    // 不必等 manifest 更新。iPhone／iPad 沒有 orientation lock API，靠 resize 偵測。
    const isTouch = () => matchMedia("(pointer:coarse)").matches || navigator.maxTouchPoints > 0;
    const freeRotate = () => { try{
      if(screen.orientation && screen.orientation.lock){
        const lp = screen.orientation.lock("any"); if(lp && lp.catch) lp.catch(() => {});
      } }catch(e){} };
    freeRotate();
    // 第三輪（Redmi 平板）：舊 WebAPK 的 manifest 仍鎖 portrait，Chrome 更新
    // WebAPK 要等充電+Wi-Fi+關閉 app，lock("any") 壓不過舊鎖定。按全螢幕改
    // 直接 lock("landscape") 強制橫向；若系統仍不轉（HyperOS 鎖定），800ms 後
    // 用 CSS 把遊戲旋轉 90° 假橫向，平板橫放就正好填滿。退出全螢幕解除。
    const lockLandscape = () => { try{
      if(screen.orientation && screen.orientation.lock){
        const lp = screen.orientation.lock("landscape"); if(lp && lp.catch) lp.catch(() => {});
      } }catch(e){} };
    const setFakeRotate = on => { fakeRotate = on;
      if(on){
        wrap.style.position = "fixed"; wrap.style.zIndex = "9998";
        wrap.style.width = "100dvh"; wrap.style.height = "100dvw";
        wrap.style.left = "50%"; wrap.style.top = "50%"; wrap.style.right = "auto"; wrap.style.bottom = "auto";
        wrap.style.transform = "translate(-50%,-50%) rotate(90deg)";
      }else{
        wrap.style.left = ""; wrap.style.top = ""; wrap.style.right = ""; wrap.style.bottom = "";
        setFill(fakeFs || autoLand);
      }
      setTimeout(() => { try{ frame.contentWindow.dispatchEvent(new Event("resize")); }catch(e){} }, 60);
      syncFsBtn(); };
    const maybeFakeRotate = () => { clearTimeout(rotateTimer);
      rotateTimer = setTimeout(() => { if(!alive) return;
        const inFs = document.fullscreenElement || document.webkitFullscreenElement || fakeFs;
        if(inFs && isTouch() && window.innerWidth <= window.innerHeight && !fakeRotate) setFakeRotate(true);
        if(fakeRotate && window.innerWidth > window.innerHeight) setFakeRotate(false);
      }, 800); };
    let landTimer = 0;
    const applyLand = () => { if(!alive) return;
      const land = isTouch() && window.innerWidth > window.innerHeight;
      if(land && fakeRotate) setFakeRotate(false);
      if(land === autoLand) return;
      autoLand = land;
      if(!fakeFs && !document.fullscreenElement && !document.webkitFullscreenElement) setFill(land);
    };
    const onResize = () => { clearTimeout(landTimer); landTimer = setTimeout(applyLand, 60); };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    if(window.visualViewport) visualViewport.addEventListener("resize", onResize);
    applyLand(); // 進遊戲時已經橫放就直接橫向模式
    // 復原／重做鍵在遊戲右上角，和全螢幕鈕重疊：把遊戲右上按鍵整排左移 48px 避開
    frame.addEventListener("load", () => { try{
      const d = frame.contentDocument; if(!d || d.getElementById("lc-meow-fs-css")) return;
      const st = d.createElement("style"); st.id = "lc-meow-fs-css";
      st.textContent = ".lc-corner-right{right:calc(58px + env(safe-area-inset-right))!important}" +
        ".lc-stats{right:calc(58px + env(safe-area-inset-right))!important}";
      d.head.appendChild(st);
    }catch(e){} });
    const toggleFs = () => { const now = Date.now(); if(now - fsLast < 600) return; fsLast = now;
      fsBtn.blur();
      if(fakeRotate && !document.fullscreenElement && !document.webkitFullscreenElement){ setFakeFs(false); return; }
      if(fakeFs){ setFakeFs(false); return; }
      if(document.fullscreenElement || document.webkitFullscreenElement){
        if(fakeRotate) setFakeRotate(false);
        try{ if(screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); }catch(e){}
        (document.exitFullscreen || document.webkitExitFullscreen || (()=>{})).call(document); return; }
      const req = wrap.requestFullscreen || wrap.webkitRequestFullscreen;
      if(req){ let pr; try{ pr = req.call(wrap); }catch(e){ pr = null; }
        if(pr && pr.then){ pr.catch(() => setFakeFs(true)); return; }
        setTimeout(() => { if(!(document.fullscreenElement || document.webkitFullscreenElement)) setFakeFs(true); }, 350);
        return; }
      setFakeFs(true); };
    fsBtn.addEventListener("pointerup", e => { e.preventDefault(); e.stopPropagation(); toggleFs(); });
    fsBtn.addEventListener("click", e => { e.preventDefault(); toggleFs(); });
    const onFsChange = () => { syncFsBtn();
      // 進真全螢幕後 lock("any") 才被安卓允許：manifest 還沒更新的平板
      // 按 ⛶ 全螢幕後就能橫放轉向，不用等 manifest 同步
      if(document.fullscreenElement || document.webkitFullscreenElement){
        if(isTouch()){ lockLandscape(); maybeFakeRotate(); } else freeRotate();
      }else{
        clearTimeout(rotateTimer);
        if(fakeRotate) setFakeRotate(false);
        try{ if(screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); }catch(e){}
      }
      // 退出真全螢幕但還橫放：維持橫向填滿，不要縮回直向版面
      if(autoLand && !fakeFs && !document.fullscreenElement && !document.webkitFullscreenElement) setFill(true); };
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    const startGame = () => { if(!alive) return;
      // 畫質階梯已改（2026-12-18 平板模糊/卡頓）：清掉舊的自動降檔紀錄一次，
      // 不然舊的粗糙檔位會對應到新階梯、進遊戲還是糊的
      try{ if(!localStorage.getItem("lc-meow-quality-v2")){
        localStorage.removeItem("lc:quality.2");
        localStorage.setItem("lc-meow-quality-v2", "1"); } }catch(e){}
      syncBox.style.display = "none"; frame.style.display = "block"; frame.src = "games/littlecity/index.html"; };

    const fetchShared = async () => {
      const r = await ctx.getState(MANIFEST);
      const m = r && r.state;
      if(!m || !m.hash || !m.slot || !m.chunks) return null;
      let code = "";
      for(let i = 0; i < m.chunks; i++){
        const cr = await ctx.getState("lcshared" + m.slot + "_" + i);
        const d = cr && cr.state && cr.state.d;
        if(typeof d !== "string") return { manifest: m, code: null };
        code += d;
      }
      if(code.length !== m.len || hashOf(code) !== m.hash) return { manifest: m, code: null };
      return { manifest: m, code };
    };

    const upload = async (code) => {
      if(uploading){ pendingUpload = true; return false; }
      const hash = hashOf(code);
      if(hash === baseHash) return true;
      const chunks = Math.ceil(code.length / CHUNK);
      if(chunks > MAX_CHUNKS){ ctx.toast("小鎮太大了，暫時沒辦法同步到小窩，先存在這支手機", 4200); return false; }
      uploading = true;
      try{
        for(let i = 0; i < chunks; i++){
          const d = code.slice(i * CHUNK, (i + 1) * CHUNK);
          const ok = await ctx.update("lcshared" + slot + "_" + i, () => ({ d }));
          if(!ok) throw new Error("chunk");
        }
        let blocked = false;
        const ok = await ctx.update(MANIFEST, cur => {
          // 別人先更新了（base 對不上且不是我寫的）：中止，不覆蓋對方
          if(cur && cur.hash && cur.hash !== baseHash && cur.by !== meUid){ blocked = true; return undefined; }
          return { v: 1, slot, chunks, len: code.length, hash, at: Date.now(), by: meUid };
        });
        if(blocked || !ok){
          conflict = true;
          ctx.toast("對方也更新了小鎮，這次先不覆蓋；離開重進會載入共用版，你的版本會備份在「我的小鎮」", 5200);
          return false;
        }
        baseHash = hash; setMarker(hash); conflict = false;
        return true;
      }catch(e){ return false; }
      finally{
        uploading = false;
        if(pendingUpload && alive){ pendingUpload = false; const c = lsGet(CODE_KEY); if(c) upload(c); }
      }
    };

    // 進遊戲前先對齊：共用版 / 本機版 / 上次同步點三方比對
    (async () => {
      let shared = null;
      try{ shared = await Promise.race([fetchShared(), new Promise(res => setTimeout(() => res(null), 8000))]); }catch(e){}
      if(!alive) return;
      const local = lsGet(CODE_KEY);
      const mark = marker();
      if(shared && shared.code){
        baseHash = shared.manifest.hash;
        if(local === shared.code){ setMarker(baseHash); }
        else if(local && mark && hashOf(local) !== mark.hash && shared.manifest.hash !== mark.hash){
          // 兩邊都改過：共用版為主，本機版備份進「我的小鎮」
          await backupLocalTown(local);
          lsSet(CODE_KEY, shared.code); lsSet(ID_KEY, SHARED_ID); setMarker(baseHash);
          ctx.toast("小鎮兩邊都有更新，已載入共用版；你這支手機的版本備份在「我的小鎮」", 5200);
        }else if(local && mark && hashOf(local) !== mark.hash && shared.manifest.hash === mark.hash){
          // 只有本機改過：本機為主，進遊戲後上傳（baseHash 已是共用版 hash）
        }else if(local && !mark && shared.manifest.by === meUid){
          // 共用版是我自己寫的、本機第一次同步：本機為主，進遊戲後上傳
        }else{
          // 本機沒改過（或第一次同步）：載入共用版；第一次同步且本機有舊城先備份
          if(local && !mark) await backupLocalTown(local);
          lsSet(CODE_KEY, shared.code); lsSet(ID_KEY, SHARED_ID); setMarker(baseHash);
        }
      }else if(shared && !shared.code){
        // manifest 在但塊讀不到/驗證不過：先用本機，不覆蓋共用版
        baseHash = shared.manifest.hash; conflict = true;
      }else{
        // 小窩還沒有共用城：本機舊城直接遷移成共用城（進遊戲後上傳）
        baseHash = null;
        if(local) lsSet(ID_KEY, SHARED_ID);
      }
      lastSeenLocal = lsGet(CODE_KEY);
      startGame();
      // 本機比共用新（或還沒上傳過）就補上傳
      const cur = lsGet(CODE_KEY);
      if(cur && hashOf(cur) !== baseHash && !conflict) upload(cur);
    })();

    // 遊玩中：本機 code 變了就防抖上傳；對方更新只提示、不中途換城
    const poll = setInterval(() => {
      if(!alive) return;
      const code = lsGet(CODE_KEY);
      if(code && code !== lastSeenLocal){ lastSeenLocal = code; changeAt = Date.now(); }
      if(code && changeAt && Date.now() - changeAt > 3000 && hashOf(code) !== baseHash && !conflict){
        changeAt = 0; upload(code);
      }
    }, 1500);
    const offState = ctx.onState(MANIFEST, s => {
      if(!alive || !s || !s.hash || s.by === meUid || s.hash === baseHash) return;
      if(!toastedNewer){ toastedNewer = true; ctx.toast("對方更新了小鎮，離開重進就會看到新版 🏙️", 4200); }
    });
    const onHide = () => { const code = lsGet(CODE_KEY); if(code && hashOf(code) !== baseHash && !conflict) upload(code); };
    document.addEventListener("visibilitychange", onHide);

    this._stop = () => {
      alive = false; clearInterval(poll); if(offState) offState();
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      if(window.visualViewport) visualViewport.removeEventListener("resize", onResize);
      clearTimeout(landTimer); clearTimeout(rotateTimer); autoLand = false; if(fakeRotate) setFakeRotate(false);
      if(fakeFs) setFakeFs(false); else setFill(false);
      // 離開遊戲解除 lock("any")，回到 manifest 預設（any＝跟著裝置轉）
      try{ if(screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); }catch(e){}
      if(document.fullscreenElement === wrap || document.webkitFullscreenElement === wrap)
        (document.exitFullscreen || document.webkitExitFullscreen || (()=>{})).call(document);
      document.removeEventListener("visibilitychange", onHide);
      onHide();
    };
  },
  unmount(){ document.body.classList.remove("elOn"); if(this._stop) this._stop(); },
});
})();
