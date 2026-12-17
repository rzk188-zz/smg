// 遊戲：喵喵失落風暴（原作 The Lost Storm，MIT，credit 見 games/loststorm/CREDITS.md）
// 3D 等距暗黑風 ARPG：三幕劇情、技能樹、詞綴裝備。繁體中文、手機觸控原作支援。
// 未公開（2026-12-17）：只有負責人能進，公開時移除 isAdmin 判定即可。
// 程式放小窩 games/loststorm/（主程式分片載入），素材由原作 GitHub 倉庫載入。
(function(){
"use strict";
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <rect width="64" height="64" rx="10" fill="#141021"/>
  <path d="M36 6 L18 36 h11 L26 58 L48 26 H36 Z" fill="#ffd166" stroke="#8a5a00" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="14" cy="14" r="2" fill="#cbb8ff"/><circle cx="52" cy="48" r="2" fill="#cbb8ff"/><circle cx="54" cy="12" r="1.6" fill="#fff"/></svg>`;

App.registerGame({
  id: "loststorm", added: "2026-12-17", solo: true,
  name: "喵喵失落風暴",
  desc: "暗黑風刷寶 ARPG，技能樹＋詞綴裝備！",
  icon: ICON,
  mount(el, ctx){
    document.body.classList.add("elOn"); // 全屏：上方成員列與聊天浮動鈕隱藏
    let alive = true;
    el.innerHTML = `<div style="position:relative;width:100%;height:calc(100dvh - 64px);background:#05070b;overflow:hidden">
      <div id="lsWait" style="position:absolute;inset:0;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;color:#cbb8ff;font-size:15px">
        <div style="font-size:34px">⚔️</div><div>載入中…</div></div>
      <iframe allow="fullscreen" style="position:absolute;inset:0;width:100%;height:100%;border:0;display:none"></iframe>
      <div style="position:absolute;left:8px;bottom:6px;z-index:5;color:rgba(255,255,255,.45);font-size:11px;pointer-events:none">The Lost Storm（MIT）・未公開</div></div>`;
    const frame = el.querySelector("iframe"), wait = el.querySelector("#lsWait");
    // 未公開：等負責人判定（isAdmin 非同步載入），不是負責人顯示尚未公開
    let tries = 0;
    const check = () => {
      if(!alive) return;
      if(ctx.isAdmin && ctx.isAdmin()){
        wait.style.display = "none"; frame.style.display = "block";
        frame.src = "games/loststorm/index.html";
        return;
      }
      if(++tries < 20){ setTimeout(check, 250); return; }
      wait.innerHTML = `<div style="font-size:34px">🔒</div><div>尚未公開，敬請期待</div>`;
    };
    check();
    this._stop = () => { alive = false; };
  },
  unmount(){ document.body.classList.remove("elOn"); if(this._stop) this._stop(); },
});
})();
