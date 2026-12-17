// 遊戲：喵喵暗黑錄（原作 The Lost Storm，MIT，credit 見 games/loststorm/CREDITS.md）
// 3D 等距暗黑風 ARPG：三幕劇情、技能樹、詞綴裝備。繁體中文、手機觸控原作支援。
// 未公開（2026-12-17）：密碼鎖沿用未公開遊戲同一組（只存雜湊、每次輸入不記住），公開時移除密碼大廳即可。
// 程式放小窩 games/loststorm/（主程式分片載入），素材由原作 GitHub 倉庫載入。
(function(){
"use strict";
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06";
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
let kbCleanup = null; // 鍵盤轉發清理（unmount 時移除，避免離開遊戲還攔鍵）
let mpCleanup = null; // 雙人同屏橋清理（unmount 時移除監聽並通知對方離開）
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
        // 電腦版桌機介面：原作以 pointer:coarse 判觸控，觸控螢幕電腦會被判成手機版
        // （血魔球在左上、技能欄沒按鍵標籤、沒聊天欄）。大螢幕或細指標強制 touch=0
        // 走原作桌機 HUD（底部技能欄 Q/E/R/空白、背包 I 角色 C 技能樹 T 地圖 M、
        // 血球左下魔球右下、聊天欄）＋ desktop 畫質；手機（短邊 ≤500）不帶參數維持觸控版。
        const desk = matchMedia("(pointer:fine)").matches || Math.min(innerWidth, innerHeight) > 500;
        el.innerHTML = `<div id="lsWrap" style="position:relative;width:100%;height:calc(100dvh - 64px);background:#05070b;overflow:hidden">
          <iframe id="lsFrame" src="games/loststorm/index.html?v=908${desk ? "&touch=0&quality=desktop" : ""}" allow="fullscreen; autoplay" tabindex="0"
            style="position:absolute;inset:0;width:100%;height:100%;border:0;display:block;outline:none"></iframe>
</div>`;
        // 鍵盤失效修復：焦點常留在小窩外層（輸密碼、點導覽列／全螢幕後），iframe 收不到 keydown。
        // 1) iframe 載入與點遊戲區時自動把焦點送進 iframe；2) 焦點在外層時把按鍵轉發進 iframe（打字框除外）。
        const frame = el.querySelector("#lsFrame");
        const focusGame = () => { try{ frame.focus({preventScroll:true}); frame.contentWindow && frame.contentWindow.focus(); }catch(e){} };
        frame.addEventListener("load", () => { focusGame(); setTimeout(focusGame, 300); });
        el.querySelector("#lsWrap").addEventListener("pointerdown", focusGame);
        const fwd = e => {
          if(!frame.isConnected) return;
          const t = e.target;
          if(t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
          if(e.ctrlKey || e.metaKey) return; // 瀏覽器快捷鍵不攔
          const w = frame.contentWindow; if(!w) return;
          const ev = new w.KeyboardEvent(e.type, { key:e.key, code:e.code, keyCode:e.keyCode, which:e.which,
            altKey:e.altKey, shiftKey:e.shiftKey, repeat:e.repeat, bubbles:true, cancelable:true });
          (w.document.body || w.document.documentElement).dispatchEvent(ev);
          if(["Space","Tab","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","F3"].includes(e.code)) e.preventDefault();
        };
        document.addEventListener("keydown", fwd, true);
        document.addEventListener("keyup", fwd, true);
        if(kbCleanup) kbCleanup();
        kbCleanup = () => { document.removeEventListener("keydown", fwd, true); document.removeEventListener("keyup", fwd, true); };
        // 小窩雙人同屏：iframe 橋送出本地座標/外觀/技能 fx，經小窩 Supabase 即時廣播
        // （同小窩頻道，不指定 to，家人模式全員都收得到）給對方，對方事件轉回 iframe
        // 餵原作 residents 渲染。同區看得到對方角色一起打怪，怪物各自模擬。
        const sendBc = p => { try {
          const B = ctx.backend;
          if(B && B.bcast) B.bcast(Object.assign({ from: ctx.me.uid }, p));
          else ctx.broadcast(p);
        } catch(e){} };
        const onMsg = e => {
          if(e.source !== frame.contentWindow) return;
          const m = e.data; if(!m || m.ls !== 1) return;
          if(m.k === "pose") sendBc({ g:"ls", k:"pose", zone:m.zone, x:m.x, z:m.z, facing:m.facing,
            hero:m.hero, worn:m.worn, app:m.app, level:m.level, act:m.act });
          else if(m.k === "fx") sendBc({ g:"ls", k:"fx", fx:m.fx });
        };
        addEventListener("message", onMsg);
        const offBc = ctx.onBroadcast(p => {
          if(!p || p.g !== "ls" || p.from === ctx.me.uid) return;
          try { frame.contentWindow.postMessage(
            Object.assign({ ls:1, name: ctx.nameOf ? ctx.nameOf(p.from) : "" }, p), "*"); } catch(e){}
        });
        frame.addEventListener("load", () => sendBc({ g:"ls", k:"hello" }));
        if(mpCleanup) mpCleanup();
        mpCleanup = () => { removeEventListener("message", onMsg);
          if(offBc) offBc(); sendBc({ g:"ls", k:"bye" }); };
      } else {
        el.querySelector("#lsPwErr").textContent = "密碼不對喔 🐾";
        try{ ctx.SFX.tap(); }catch(e){}
      }
    };
    el.querySelector("#lsGo").onclick = go;
    el.querySelector("#lsPw").addEventListener("keydown", e => { if(e.key === "Enter") go(); });
  },
  unmount(){ document.body.classList.remove("elOn");
    if(kbCleanup){ kbCleanup(); kbCleanup = null; }
    if(mpCleanup){ mpCleanup(); mpCleanup = null; } },
});
})();
