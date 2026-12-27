/* 《諸仙回憶錄》Service Worker（v3.89）：只負責 Web Push。
 * 不做離線快取——遊戲資產版本守門走 index.html 既有的載入失敗
 * 重整機制，SW 若快取舊資產會與之打架，故 fetch 一律放行不攔。 */
self.addEventListener("install", () => {
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = {}; }
  const title = typeof data.title === "string" && data.title
    ? data.title : "諸仙回憶錄";
  const options = {
    body: typeof data.body === "string" ? data.body : "",
    icon: "data:image/png;base64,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",
    badge: "data:image/png;base64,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",
    tag: typeof data.tag === "string" && data.tag ? data.tag : "zhuxian",
    data: { url: typeof data.url === "string" ? data.url : "./" },
    renotify: true,
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || "./";
  event.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of wins) {
      if ("focus" in client) {
        try { await client.navigate(target); } catch { /* 已在遊戲頁時 navigate 可能被擋，focus 即可 */ }
        return client.focus();
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(target);
  })());
});
