// 啟動（從 index.html 移出來，讓網站可以開啟「不准執行頁面裡的程式碼」的保護）
// 別的網站把小窩嵌在自己的網頁裡（騙人點擊）時，直接跳回小窩本身
if (window.top !== window.self) { try { window.top.location = window.self.location.href; } catch (e) { document.documentElement.style.display = "none"; } }
// 全站橫向（2026-12-18）：一進小窩就允許跟著裝置轉向，不必先進某個遊戲。
// manifest 已是 orientation:"any"；但舊 WebAPK 仍可能鎖 portrait（更新要等
// Chrome 同步），所以入口再主動 lock("any")，並在第一次觸碰、回到前景時重試。
// 注意不能用 unlock() 當解鎖：unlock 只是回到 manifest 預設，舊版預設是
// portrait，unlock 反而會把全站鎖回直向。遊戲離開時也改呼叫這裡，不再 unlock。
window.__meowFreeRotate = function () {
  try {
    if (screen.orientation && screen.orientation.lock) {
      var p = screen.orientation.lock("any");
      if (p && p.catch) p.catch(function () {});
    }
  } catch (e) {}
};
window.__meowFreeRotate();
document.addEventListener("pointerdown", function () { window.__meowFreeRotate(); }, { once: true, passive: true });
document.addEventListener("visibilitychange", function () {
  if (!document.hidden && !document.fullscreenElement) window.__meowFreeRotate();
});
App.start();
