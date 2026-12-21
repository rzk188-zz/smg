// 遊戲：乾杯！居酒屋（原作 harrychu0201-web，作者 2026-12-21 同意私人使用，
// 公開前需再告知作者；原始碼不複製進本倉庫，直接嵌入官方站遊玩，保留原名與 credit）
// 未公開：密碼鎖沿用未公開遊戲同一組（只存雜湊、每次輸入不記住），公告未發。
// 存檔／多人／贊助都在官方那邊，貓窩不碰資料、不加貓幣。
(function(){
"use strict";
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06";
const OFFICIAL = "https://harrychu0201-web.github.io/kanpai-izakaya/";
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <rect x="6" y="46" width="52" height="6" rx="2" fill="#8a5a3b"/>
  <path d="M14 46V30h36v16" fill="none" stroke="#5b3a29" stroke-width="3"/>
  <path d="M10 30l22-12 22 12z" fill="#c65b4e"/>
  <ellipse cx="32" cy="38" rx="7" ry="9" fill="#ffd166" stroke="#b07a45" stroke-width="2"/>
  <path d="M32 29v-4M28 34h8M28 42h8" stroke="#b07a45" stroke-width="1.6" stroke-linecap="round"/></svg>`;

App.registerGame({
  id: "kanpai", added: "2026-12-21", solo: true,
  name: "乾杯！居酒屋",
  desc: "烤串炸物送啤酒，經營巷子小店！",
  icon: ICON,
  mount(el, ctx){
    document.body.classList.add("elOn");
    el.innerHTML = `<div class="box skLobby">
      <div style="text-align:center;font-size:44px">🏮</div>
      <h2 style="text-align:center;margin:4px 0">乾杯！居酒屋</h2>
      <p style="text-align:center">這個遊戲還在準備中，輸入密碼才能進去查看</p>
      <p class="muted" style="text-align:center">烤串炸物送啤酒<br>認識 13 位常客，把小店經營成老字號</p>
      <input id="kpPw" type="password" placeholder="輸入密碼" autocomplete="off"
        style="width:100%;padding:12px;border-radius:12px;border:1px solid #ccc;font-size:16px;box-sizing:border-box">
      <div id="kpPwErr" style="color:#d33;min-height:20px;text-align:center"></div>
      <button class="btn" id="kpGo" style="width:100%">進入居酒屋</button>
      <p class="muted" style="text-align:center;font-size:12px">原作：harrychu0201-web<br>
      <a href="${OFFICIAL}" target="_blank" rel="noopener">官方網站</a></p>
    </div>`;
    const go = async () => {
      if(await sha256(el.querySelector("#kpPw").value) === LOCK_HASH) this._start(el, ctx);
      else { el.querySelector("#kpPwErr").textContent = "密碼不對喔"; el.querySelector("#kpPw").value = ""; }
    };
    el.querySelector("#kpGo").addEventListener("click", go);
    el.querySelector("#kpPw").addEventListener("keydown", e => { if(e.key === "Enter") go(); });
  },
  _start(el, ctx){
    el.innerHTML = `<div id="kpWrap" style="position:relative;width:100%;height:calc(100dvh - 64px);background:#24140c;overflow:hidden">
      <iframe allow="fullscreen; microphone" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>
      <button id="kpFs" type="button" aria-label="全螢幕" title="全螢幕" style="position:absolute;top:calc(8px + env(safe-area-inset-top));right:calc(8px + env(safe-area-inset-right));z-index:5;width:40px;height:40px;border-radius:10px;border:1px solid #ffffff33;background:#00000066;color:#fff;font-size:20px;line-height:1;cursor:pointer">⛶</button></div>`;
    const wrap = el.querySelector("#kpWrap"), frame = el.querySelector("iframe"),
          fsBtn = el.querySelector("#kpFs");
    frame.src = OFFICIAL;

    // 公告／支持／聊天室移除：官方站跨網域不能改 DOM，用 clip-path 把首頁按鈕的位置裁掉
    // （直向：左上公告、右上支持；橫向：logo 左邊公告、右邊支持；聊天室在左側欄排行榜旁），
    // 裁掉處露底色、也點不到。
    const clipBtns = () => {
      const W = wrap.clientWidth, H = wrap.clientHeight;
      if(!W || !H) return;
      let rects;
      const port = W < 760 && W / H < 1.05;
      if(port){ // 直向版面
        rects = [[0, 0, 118, 58], [W - 202, 0, W - 100, 58]];
      } else { // 橫向：logo 寬 min(46vw,108vh,820)、中心在 44% 寬、top 3.5vh
        const lw = Math.min(W * .46, H * 1.08, 820), lh = lw * 350 / 1500;
        const cx = W * .44, cy = H * .035 + lh * .46;
        const gap = Math.max(10, Math.min(W * .018, 26));
        const nRight = cx - lw / 2 + lw * .027 - gap;
        const sLeft = cx + lw / 2 - lw * .027 + gap;
        rects = [[nRight - 100, cy - 24, nRight + 4, cy + 24],
                 [sLeft - 4, cy - 24, sLeft + 84, cy + 24]];
      }
      // 聊天室：左側欄排行榜圖示右邊，placeChat() 對齊該圖示中心
      const icon = port ? 44 : Math.max(44, Math.min(W * .062, 62));
      const sideLeft = port ? 60 : Math.max(10, Math.min(W * .022, 34));
      const chatX = sideLeft + icon + 10;
      const chatCy = H * (port ? .22 : .23) + 2 * (icon + (port ? 19 : 36)) + icon / 2;
      rects.push([chatX - 6, chatCy - 28, chatX + 124, chatCy + 28]);
      // 外框多邊形繞進每個矩形再繞回來（1px 縫），等效挖洞
      let pts = [[0, 0], [W, 0], [W, H], [0, H]];
      for(const [x1, y1, x2, y2] of rects){
        const a = Math.max(0, Math.min(x1, W)), b = Math.max(0, Math.min(y1, H));
        const c = Math.max(0, Math.min(x2, W)), d = Math.max(0, Math.min(y2, H));
        pts.push([a, 0], [a, b], [c, b], [c, d], [a, d], [a, 0]);
      }
      frame.style.clipPath = `polygon(evenodd, ${pts.map(p => p[0].toFixed(1) + "px " + p[1].toFixed(1) + "px").join(",")})`;
    };
    clipBtns();
    const ro = new ResizeObserver(clipBtns);
    ro.observe(wrap);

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
      ro.disconnect();
      document.removeEventListener("fullscreenchange", syncFsBtn);
      document.removeEventListener("webkitfullscreenchange", syncFsBtn);
      if(fakeFs) setFakeFs(false);
      if(document.fullscreenElement === wrap || document.webkitFullscreenElement === wrap)
        (document.exitFullscreen || document.webkitExitFullscreen || (()=>{})).call(document);
    };
  },
  unmount(){ document.body.classList.remove("elOn"); if(this._stop) this._stop(); },
});
})();
