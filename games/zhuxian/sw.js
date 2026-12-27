/* 《諸仙回憶錄》貓窩版 Service Worker（A 方案）：推播是原作者專屬，貓窩世界沒有。
 * 這支只負責自我解除註冊，讓 v1778 期間註冊的原作者推播 SW 與訂閱失效，
 * 原作者伺服器不能再推播到貓窩玩家裝置。不做離線快取。 */
self.addEventListener("install", () => {
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    try {
      const sub = await self.registration.pushManager.getSubscription();
      if (sub) await sub.unsubscribe();
    } catch (e) {}
    await self.registration.unregister();
    const wins = await self.clients.matchAll({ type: "window" });
    for (const client of wins) {
      try { await client.navigate(client.url); } catch (e) {}
    }
  })());
});
