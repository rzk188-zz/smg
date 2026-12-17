// 遊戲：喵喵暗黑錄（原作 The Lost Storm，MIT，credit 見 games/loststorm/CREDITS.md）
// 3D 等距暗黑風 ARPG：三幕劇情、技能樹、詞綴裝備。繁體中文、手機觸控原作支援。
// 未公開（2026-12-17）：密碼鎖沿用未公開遊戲同一組（只存雜湊、每次輸入不記住），公開時移除密碼大廳即可。
// 程式放小窩 games/loststorm/（主程式分片載入），素材由原作 GitHub 倉庫載入。
(function(){
"use strict";
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06";
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <rect width="64" height="64" rx="10" fill="#141021"/>
  <path d="M36 6 L18 36 h11 L26 58 L48 26 H36 Z" fill="#ffd166" stroke="#8a5a00" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="14" cy="14" r="2" fill="#cbb8ff"/><circle cx="52" cy="48" r="2" fill="#cbb8ff"/><circle cx="54" cy="12" r="1.6" fill="#fff"/></svg>`;

App.registerGame({
  id: "loststorm", added: "2026-12-17", solo: true,
  name: "喵喵暗黑錄",
  desc: "暗黑風刷寶 ARPG，技能樹＋詞綴裝備！",
  icon: ICON,
  mount(el, ctx){
    document.body.classList.add("elOn"); // 全屏：上方成員列與聊天浮動鈕隱藏
    el.innerHTML = `<div class="box skLobby">
      <div style="text-align:center;font-size:44px">⚔️</div>
      <h2 style="text-align:center;margin:4px 0">喵喵暗黑錄</h2>
      <p style="text-align:center">這個遊戲還在準備中，輸入密碼才能進去查看</p>
      <p class="muted" style="text-align:center">暗黑風刷寶 ARPG・三幕劇情<br>技能樹＋詞綴裝備，手機觸控可玩</p>
      <input id="lsPw" type="password" placeholder="輸入密碼" autocomplete="off"
        style="width:100%;padding:12px;border-radius:12px;border:1px solid #ccc;font-size:16px;box-sizing:border-box">
      <div id="lsPwErr" style="color:#d33;min-height:20px;text-align:center"></div>
      <button class="btn" id="lsGo" style="width:100%">進入暗黑錄</button>
      <p class="muted" style="text-align:center;font-size:12px">The Lost Storm（MIT），credit 見遊戲內說明</p>
    </div>`;
    const go = async () => {
      const v = el.querySelector("#lsPw").value;
      if(await sha256(v) === LOCK_HASH){
        try{ ctx.SFX.select(); }catch(e){}
        el.innerHTML = `<div style="position:relative;width:100%;height:calc(100dvh - 64px);background:#05070b;overflow:hidden">
          <iframe src="games/loststorm/index.html?v=884" allow="fullscreen"
            style="position:absolute;inset:0;width:100%;height:100%;border:0;display:block"></iframe>
          <div style="position:absolute;left:8px;bottom:6px;z-index:5;color:rgba(255,255,255,.45);font-size:11px;pointer-events:none">The Lost Storm（MIT）・未公開</div></div>`;
      } else {
        el.querySelector("#lsPwErr").textContent = "密碼不對喔 🐾";
        try{ ctx.SFX.tap(); }catch(e){}
      }
    };
    el.querySelector("#lsGo").onclick = go;
    el.querySelector("#lsPw").addEventListener("keydown", e => { if(e.key === "Enter") go(); });
  },
  unmount(){ document.body.classList.remove("elOn"); },
});
})();
