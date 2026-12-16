// 遊戲：喵喵小城市（原作 Little City by Derek Yao，MIT，credit 見 games/littlecity/CREDITS.md）
// 手繪沙盒城市：放積木長小鎮、居民搬入生活。
// 存檔存本機瀏覽器（每人各自）。未公開：密碼鎖沿用未公開遊戲同一組（只存雜湊、每次輸入不記住）。
(function(){
"use strict";
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06";
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="32" cy="52" rx="26" ry="8" fill="#8fd18b"/>
  <path d="M14 52V34l8-6 8 6v18z" fill="#fff4e0" stroke="#3a2f2a" stroke-width="2"/>
  <path d="M12 36l10-9 10 9" fill="none" stroke="#c65b4e" stroke-width="3" stroke-linecap="round"/>
  <path d="M34 52V26l7-5 7 5v26z" fill="#ffe9c9" stroke="#3a2f2a" stroke-width="2"/>
  <path d="M32 28l9-8 9 8" fill="none" stroke="#4e7fc6" stroke-width="3" stroke-linecap="round"/>
  <rect x="20" y="42" width="5" height="6" fill="#ffd166"/><rect x="39" y="34" width="5" height="6" fill="#ffd166"/>
  <circle cx="52" cy="14" r="6" fill="#ffd166"/><path d="M8 52q4-10 8 0" fill="#3f9e63"/></svg>`;

App.registerGame({
  id: "littlecity", added: "2026-12-17", solo: true,
  name: "喵喵小城市",
  desc: "放積木長小鎮，居民搬入生活！",
  icon: ICON,
  mount(el, ctx){
    document.body.classList.add("elOn"); // 全屏：上方成員列與聊天浮動鈕隱藏
    el.innerHTML = `<div class="box skLobby">
      <div style="text-align:center;font-size:44px">🏙️</div>
      <h2 style="text-align:center;margin:4px 0">喵喵小城市</h2>
      <p style="text-align:center">這個遊戲還在準備中，輸入密碼才能進去查看</p>
      <p class="muted" style="text-align:center">手繪沙盒城市・放積木長小鎮</p>
      <input id="lcPw" type="password" placeholder="輸入密碼" autocomplete="off"
        style="width:100%;padding:12px;border-radius:12px;border:1px solid #ccc;font-size:16px;box-sizing:border-box">
      <div id="lcPwErr" style="color:#d33;min-height:20px;text-align:center"></div>
      <button class="btn" id="lcGo" style="width:100%">進入小城市</button>
      <p class="muted" style="text-align:center;font-size:12px">Little City by Derek Yao（MIT），credit 見遊戲內說明</p>
    </div>`;
    const go = async () => {
      const v = el.querySelector("#lcPw").value;
      if(await sha256(v) === LOCK_HASH){
        try{ ctx.SFX.select(); }catch(e){}
        el.innerHTML = `<div style="position:relative;width:100%;height:calc(100dvh - 64px);background:#f2ede3;overflow:hidden">
          <iframe src="games/littlecity/index.html" allow="fullscreen"
            style="position:absolute;inset:0;width:100%;height:100%;border:0;display:block"></iframe></div>`;
      } else {
        el.querySelector("#lcPwErr").textContent = "密碼不對喔 🐾";
        try{ ctx.SFX.tap(); }catch(e){}
      }
    };
    el.querySelector("#lcGo").onclick = go;
    el.querySelector("#lcPw").addEventListener("keydown", e => { if(e.key === "Enter") go(); });
  },
  unmount(){ document.body.classList.remove("elOn"); if(this._stop) this._stop(); },
});
})();
