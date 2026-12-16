// 遊戲：喵喵小城市（原作 Little City by Derek Yao，MIT，credit 見 games/littlecity/CREDITS.md）
// 手繪沙盒城市：放積木長小鎮、居民搬入生活。
// 存檔存本機瀏覽器（每人各自）。已公開（2026-12-17）：移除密碼鎖，直接進遊戲。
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

App.registerGame({
  id: "littlecity", added: "2026-12-17", solo: true,
  name: "喵喵小城市",
  desc: "放積木長小鎮，居民搬入生活！",
  icon: ICON,
  mount(el, ctx){
    document.body.classList.add("elOn"); // 全屏：上方成員列與聊天浮動鈕隱藏
    el.innerHTML = `<div style="position:relative;width:100%;height:calc(100dvh - 64px);background:#f2ede3;overflow:hidden">
      <iframe src="games/littlecity/index.html" allow="fullscreen"
        style="position:absolute;inset:0;width:100%;height:100%;border:0;display:block"></iframe>
      <div style="position:absolute;left:8px;bottom:6px;z-index:5;color:rgba(60,50,40,.55);font-size:11px;pointer-events:none">Little City by Derek Yao（MIT）</div></div>`;
  },
  unmount(){ document.body.classList.remove("elOn"); if(this._stop) this._stop(); },
});
})();
