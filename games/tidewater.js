// 遊戲：喵喵海島釣魚（Tidewater，作者 dgreenheck，MIT 授權，credit 見 games/tidewater/CREDITS.md）
// 海島釣魚：碼頭/沙灘/開船釣魚、賣魚換貓幣（賣魚 $ 總額的一半、四捨五入，入小窩共用錢包）、
// 買裝備用遊戲內金錢。進度存本機瀏覽器（每人各自），貓幣走小窩同步。
// 已公開（2026-12-17）：移除密碼鎖，直接進遊戲。
(function(){
"use strict";
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <rect x="4" y="34" width="56" height="26" rx="4" fill="#2e9fd8"/><path d="M4 40q7-5 14 0t14 0 14 0 14 0v20H4z" fill="#57c4ee"/>
  <circle cx="50" cy="13" r="7" fill="#ffd166"/><path d="M10 34l8-14 6 8 6-12 8 18z" fill="#3f9e63"/>
  <path d="M18 34V14l16 6" stroke="#8a5a33" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M34 20v12" stroke="#fff" stroke-width="1.6"/><circle cx="34" cy="34" r="2.6" fill="#ff5964"/>
  <path d="M42 48q6-5 12 0q-6 5-12 0z" fill="#ff9f68"/><circle cx="51" cy="47" r="1.4" fill="#333"/></svg>`;

App.registerGame({
  id: "tidewater", added: "2026-12-16", solo: true,
  name: "喵喵海島釣魚",
  desc: "開船出海釣魚，賣魚換貓幣！",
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
      const mobile = matchMedia("(pointer:coarse)").matches;
      const q = mobile ? "?noClouds&noCaustics" : "";
      // 全螢幕和暗黑錄一樣：右上 ⛶ 鈕，點了才進——支援的瀏覽器真全螢幕+鎖橫向，
      // iPhone 直向沒元素全螢幕 API 就假橫向（iframe 旋轉 90 度填滿，觸控座標瀏覽器換算），
      // 變 ✕ 再點退出；手機真的轉橫向自動退出假橫向。不再進遊戲就自動強制橫向。
      el.innerHTML = `<style>body.twOn #twWrap:fullscreen,#twWrap:fullscreen{width:100%!important;height:100%!important;max-height:none!important;aspect-ratio:auto!important}</style>
        <div id="twWrap" style="position:relative;width:100%;height:calc(100dvh - 64px);background:#000;overflow:hidden">
        <iframe id="twFrame" src="games/tidewater/index.html${q}" allow="fullscreen"
          style="position:absolute;border:0;display:block;background:#000;transform-origin:center center"></iframe><div style="position:absolute;left:8px;bottom:6px;z-index:5;color:rgba(255,255,255,.55);font-size:11px;pointer-events:none;text-shadow:0 1px 2px #000">Tidewater by dgreenheck（MIT）</div><button id="twFs" type="button" aria-label="全螢幕" title="全螢幕" style="position:absolute;top:calc(8px + env(safe-area-inset-top));right:calc(8px + env(safe-area-inset-right));z-index:9999;width:40px;height:40px;border-radius:10px;border:1px solid #ffffff33;background:#00000066;color:#fff;font-size:20px;line-height:1;cursor:pointer">⛶</button></div>`;
      const wrap = el.querySelector("#twWrap"), frame = el.querySelector("#twFrame"), fsBtn = el.querySelector("#twFs");
      let fakeLand = false;
      const syncFs = () => { fsBtn.textContent = (document.fullscreenElement || fakeLand) ? "✕" : "⛶"; };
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
        if(!portrait && fakeLand){ fakeLand = false; syncFs(); } // 真的轉橫向：退出假橫向
        if(portrait && fakeLand){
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
      if(window.visualViewport) visualViewport.addEventListener("resize", layout);
      document.addEventListener("fullscreenchange", syncFs);
      cleanupLayout = () => {
        window.removeEventListener("resize", layout);
        window.removeEventListener("orientationchange", layout);
        if(window.visualViewport) visualViewport.removeEventListener("resize", layout);
        document.removeEventListener("fullscreenchange", syncFs);
        try{ screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); }catch(e){}
        if(document.fullscreenElement) document.exitFullscreen().catch(() => {});
      };
      fsBtn.addEventListener("click", () => { fsBtn.blur();
        if(fakeLand){ fakeLand = false; syncFs(); layout(); return; }
        if(document.fullscreenElement){ document.exitFullscreen && document.exitFullscreen().catch(() => {}); return; }
        const portrait = window.matchMedia("(orientation: portrait)").matches;
        const lockLand = () => { try{ const lp = screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape"); if(lp && lp.catch) lp.catch(() => {}); }catch(e){} };
        if(wrap.requestFullscreen){
          let p; try{ p = wrap.requestFullscreen(); }catch(e){ p = null; }
          if(p && p.then){ p.then(() => { lockLand(); layout(); })
            .catch(() => { if(portrait){ fakeLand = true; syncFs(); layout(); } }); return; }
          lockLand(); layout(); return;
        }
        if(portrait){ fakeLand = true; syncFs(); layout(); } // iPhone Safari 假橫向
      });
  },
  unmount(){ document.body.classList.remove("elOn", "twOn"); if(this._stop) this._stop(); },
});
})();
