// 遊戲：喵喵海島釣魚（Tidewater，作者 dgreenheck，MIT 授權，credit 見 games/tidewater/CREDITS.md）
// 海島釣魚：碼頭/沙灘/開船釣魚、賣魚換貓幣（賣魚 $ 總額的一半、四捨五入，入小窩共用錢包）、
// 買裝備用遊戲內金錢。進度存本機瀏覽器（每人各自），貓幣走小窩同步。
// 未公開：密碼鎖沿用未公開遊戲同一組（只存 SHA-256 雜湊，每次進入都要輸入、不記住）。
(function(){
"use strict";
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06";
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <rect x="4" y="34" width="56" height="26" rx="4" fill="#2e9fd8"/><path d="M4 40q7-5 14 0t14 0 14 0 14 0v20H4z" fill="#57c4ee"/>
  <circle cx="50" cy="13" r="7" fill="#ffd166"/><path d="M10 34l8-14 6 8 6-12 8 18z" fill="#3f9e63"/>
  <path d="M18 34V14l16 6" stroke="#8a5a33" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M34 20v12" stroke="#fff" stroke-width="1.6"/><circle cx="34" cy="34" r="2.6" fill="#ff5964"/>
  <path d="M42 48q6-5 12 0q-6 5-12 0z" fill="#ff9f68"/><circle cx="51" cy="47" r="1.4" fill="#333"/></svg>`;

App.registerGame({
  id: "tidewater", added: "2026-12-16", solo: true,
  name: "喵喵海島釣魚",
  desc: "開船出海釣魚，賣魚換貓幣！（Tidewater）",
  icon: ICON,
  mount(el, ctx){
    document.body.classList.add("elOn", "twOn"); // 全屏：上方成員列與聊天浮動鈕隱藏；twOn 讓桌機版容器放寬 16:9 橫式，離開恢復
    let alive = true;
    let cleanupLayout = null;
    this._stop = () => { alive = false; window.removeEventListener("message", onMsg);
      if(cleanupLayout) cleanupLayout(); };
    const onMsg = async e => {
      if(e.origin !== location.origin || !e.data || e.data.type !== "tidewater-sell") return;
      const total = Math.floor(+e.data.total || 0), tx = String(e.data.tx || "");
      const coins = Math.round(total / 2);
      if(coins <= 0 || !tx) return;
      let dup = false;
      const ns = await ctx.update("pet", st => {
        if(!st) return undefined;
        const seen = Array.isArray(st.tideTx) ? st.tideTx : [];
        if(seen.includes(tx)){ dup = true; return undefined; }
        st.tideTx = [...seen, tx].slice(-50);
        st.coins = Math.floor(+st.coins || 0) + coins;
        return st;
      }).catch(() => null);
      if(alive && ns && !dup) ctx.toast(`🐟 賣魚 $${total}，換到 ${coins} 個貓幣入小窩錢包！`, 4200);
    };
    window.addEventListener("message", onMsg);
    el.innerHTML = `<div class="box skLobby">
      <div style="text-align:center;font-size:44px">🎣</div>
      <h2 style="text-align:center;margin:4px 0">喵喵海島釣魚</h2>
      <p style="text-align:center">這個遊戲還在準備中，輸入密碼才能進去查看</p>
      <p class="muted" style="text-align:center">海島釣魚・開船出海・賣魚換貓幣（賣魚金額一半換貓幣）<br>手機會自動橫向，第一次載入可能要一分鐘</p>
      <input id="twPw" type="password" placeholder="輸入密碼" autocomplete="off"
        style="width:100%;padding:12px;border-radius:12px;border:1px solid #ccc;font-size:16px;box-sizing:border-box">
      <div id="twPwErr" style="color:#d33;min-height:20px;text-align:center"></div>
      <button class="btn" id="twGo" style="width:100%">進入海島</button>
      <p class="muted" style="text-align:center;font-size:12px">Tidewater by dgreenheck（MIT），素材 CC0，credit 見遊戲內說明</p>
    </div>`;
    const go = async () => {
      const v = el.querySelector("#twPw").value;
      if(await sha256(v) === LOCK_HASH){
        try{ ctx.SFX.select(); }catch(e){}
        const mobile = matchMedia("(pointer:coarse)").matches;
        const q = mobile ? "?noClouds&noCaustics" : "";
        // 強制橫向：支援的瀏覽器全螢幕+orientation.lock；不支援（iOS Safari）把 iframe 容器旋轉 90 度，
        // iframe 內部視窗本身是橫向尺寸，載入/HUD/商店/釣獲卡全部一起橫，觸控座標由瀏覽器換算進 iframe。
        el.innerHTML = `<style>#twWrap:fullscreen{width:100%!important;height:100%!important}</style>
          <div id="twWrap" style="position:relative;width:100%;height:calc(100dvh - 64px);background:#000;overflow:hidden">
          <iframe id="twFrame" src="games/tidewater/index.html${q}" allow="fullscreen"
            style="position:absolute;border:0;display:block;background:#000;transform-origin:center center"></iframe></div>`;
        const wrap = el.querySelector("#twWrap"), frame = el.querySelector("#twFrame");
        const insets = () => { // 安全區（瀏海/Home 條）
          const p = document.createElement("div");
          p.style.cssText = "position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)";
          document.body.appendChild(p);
          const s = getComputedStyle(p);
          const v = { t: parseFloat(s.paddingTop) || 0, r: parseFloat(s.paddingRight) || 0,
                      b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0 };
          p.remove(); return v;
        };
        const layout = () => {
          if(!alive) return;
          const W = wrap.clientWidth, H = wrap.clientHeight, ins = insets();
          const portrait = mobile && window.innerHeight > window.innerWidth;
          if(portrait){
            // 直拿手機：iframe 版面用橫向尺寸（寬=可用高、高=可用寬），旋轉 90 度塞滿容器
            const fw = Math.max(1, H - ins.t - ins.b), fh = Math.max(1, W - ins.l - ins.r);
            frame.style.width = fw + "px"; frame.style.height = fh + "px";
            frame.style.left = ((W - fw) / 2) + "px"; frame.style.top = ((H - fh) / 2) + "px";
            frame.style.transform = "rotate(90deg)";
          } else {
            frame.style.width = Math.max(1, W - ins.l - ins.r) + "px";
            frame.style.height = Math.max(1, H - ins.t - ins.b) + "px";
            frame.style.left = ins.l + "px"; frame.style.top = ins.t + "px";
            frame.style.transform = "";
          }
        };
        layout();
        window.addEventListener("resize", layout);
        window.addEventListener("orientationchange", layout);
        cleanupLayout = () => {
          window.removeEventListener("resize", layout);
          window.removeEventListener("orientationchange", layout);
          try{ screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); }catch(e){}
          if(document.fullscreenElement) document.exitFullscreen().catch(() => {});
        };
        if(mobile){ // 使用者手勢內嘗試全螢幕鎖橫向；失敗就靠上面的 CSS 旋轉
          (async () => {
            try{ if(wrap.requestFullscreen) await wrap.requestFullscreen(); }catch(e){}
            try{ if(screen.orientation && screen.orientation.lock) await screen.orientation.lock("landscape"); }catch(e){}
            layout();
          })();
        }
      } else {
        el.querySelector("#twPwErr").textContent = "密碼不對喔 🐾";
        try{ ctx.SFX.tap(); }catch(e){}
      }
    };
    el.querySelector("#twGo").onclick = go;
    el.querySelector("#twPw").addEventListener("keydown", e => { if(e.key === "Enter") go(); });
  },
  unmount(){ document.body.classList.remove("elOn", "twOn"); if(this._stop) this._stop(); },
});
})();
