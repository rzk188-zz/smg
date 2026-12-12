// Discord /小窩 卡片頁：資料由 URL hash 傳入（#data=<base64url JSON>，不送到伺服器），
// 用遊戲本身的 App.cardRender 渲染舞台＋稱號牌，Mac 常駐機器人用 Chrome headless 截圖。
// 只含卡片公開欄位（成員名字/貓/狀態/心情、等級、模式、翅膀選擇）。
(function () {
  function parseData() {
    const m = /[#&]data=([A-Za-z0-9_-]+)/.exec(location.hash || "");
    if (!m) return null;
    try {
      const b64 = m[1].replace(/-/g, "+").replace(/_/g, "/");
      const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (e) { return null; }
  }
  const data = parseData() || {
    mode: "couple", level: 40, hearts: 3525, wing: "angel", wc: "gold",
    members: [
      { name: "XX", cat: "black", me: true, status: { key: "busy" } },
      { name: "PP", cat: "qn1", me: false, status: null },
    ],
  };
  const info = App.cardRender(data);
  // 截圖範圍：整個寬度，高度到稱號牌下緣＋一點背景（翅膀/光暈溢出都算進去）
  window.__cardBox = function () {
    const top = document.getElementById("top").getBoundingClientRect();
    const ttl = document.getElementById("ttlRow").getBoundingClientRect();
    let bottom = ttl.bottom;
    document.querySelectorAll("#ttlRow .ttlW, #ttlRow .twg, #top").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom > bottom) bottom = r.bottom;
    });
    return { width: document.documentElement.clientWidth, height: Math.ceil(bottom + 14), top: Math.floor(top.top) };
  };
  window.__cardInfo = info;
  window.__cardReady = (async () => {
    try { await document.fonts.ready; } catch (e) {}
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return window.__cardBox();
  })();
})();
