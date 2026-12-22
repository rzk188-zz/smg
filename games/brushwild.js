// 遊戲：筆野（原作 Brushwild by kevintngo，MIT；credit 見 games/brushwild/CREDITS.md）
// 未公開：密碼鎖沿用未公開遊戲同一組。存檔綁貓窩帳號，不加貓幣。
(function(){
"use strict";
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06";
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <rect width="64" height="64" rx="12" fill="#f3ecd9"/>
  <path d="M10 46 L26 22 L36 38 L44 26 L56 46 Z" fill="none" stroke="#5b7a4a" stroke-width="3" stroke-linejoin="round"/>
  <circle cx="48" cy="15" r="6" fill="none" stroke="#c98a2d" stroke-width="3"/>
  <path d="M14 54 q6-4 12 0 t12 0 t12 0" fill="none" stroke="#7a5a3a" stroke-width="3" stroke-linecap="round"/></svg>`;
App.registerGame({
  id: "brushwild", added: "2026-12-22", solo: true,
  name: "筆野",
  desc: "色鉛筆開放世界 ARPG，刷寶打地牢！",
  icon: ICON,
  mount(el, ctx){
    document.body.classList.add("elOn");
    el.innerHTML = `<div class="box skLobby">
      <div style="text-align:center;font-size:44px">✏️</div>
      <h2 style="text-align:center;margin:4px 0">筆野</h2>
      <input id="bwPw" type="password" placeholder="輸入密碼" autocomplete="off"
        style="width:100%;padding:12px;border-radius:12px;border:1px solid #ccc;font-size:16px;box-sizing:border-box">
      <div id="bwPwErr" style="color:#d33;min-height:20px;text-align:center"></div>
      <button class="btn" id="bwGo" style="width:100%">進入筆野</button></div>`;
    const go = async () => {
      if(await sha256(el.querySelector("#bwPw").value) === LOCK_HASH) this._start(el, ctx);
      else { el.querySelector("#bwPwErr").textContent = "密碼不對喔"; el.querySelector("#bwPw").value = ""; }
    };
    el.querySelector("#bwGo").addEventListener("click", go);
    el.querySelector("#bwPw").addEventListener("keydown", e => { if(e.key === "Enter") go(); });
  },
  async _start(el, ctx){
    el.innerHTML = `<div id="bwWrap" style="position:relative;width:100%;height:calc(100dvh - 64px);background:#f3ecd9;overflow:hidden">
      <iframe allow="fullscreen" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>
      <button id="bwFs" type="button" aria-label="全螢幕" title="全螢幕" style="position:absolute;top:calc(8px + env(safe-area-inset-top));right:calc(8px + env(safe-area-inset-right));z-index:5;width:40px;height:40px;border-radius:10px;border:1px solid #00000022;background:#00000066;color:#fff;font-size:20px;line-height:1;cursor:pointer">⛶</button></div>`;
    const wrap = el.querySelector("#bwWrap"), frame = el.querySelector("iframe"), fsBtn = el.querySelector("#bwFs");
    try{
      const remote = ctx.accountLoad ? await Promise.race([ctx.accountLoad("brushwild"),
        new Promise(r => setTimeout(() => r(null), 4000))]) : null;
      if(remote && remote.ls) for(const [k,v] of Object.entries(remote.ls))
        if(k.startsWith("brushwild")) localStorage.setItem(k, v);
    }catch(e){}
    const onMsg = e => {
      if(e.origin !== location.origin || !e.data) return;
      if(e.data.type === "brushwild-save" && ctx.accountSave)
        ctx.accountSave("brushwild", e.data.state).catch(() => {});
    };
    addEventListener("message", onMsg);
    this._bridgeStop = () => { removeEventListener("message", onMsg);
      if(ctx.accountFlush) ctx.accountFlush("brushwild").catch(() => {}); };
    frame.src = "games/brushwild/index.html?touch&v=1437";
    const fsLand = window.__meowFsLand(wrap, fsBtn);
    this._stop = () => fsLand.stop();
  },
  unmount(){ document.body.classList.remove("elOn"); if(this._bridgeStop) this._bridgeStop(); if(this._stop) this._stop(); },
});
})();
