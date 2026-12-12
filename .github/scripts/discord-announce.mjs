// 把 changelog.js 最新一則公告發到 Discord（webhook 網址只從環境變數讀）。
// 本機預覽：DRY_RUN=1 node .github/scripts/discord-announce.mjs
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const src = await readFile(join(root, "changelog.js"), "utf8");

// changelog.js 格式：window.CHANGELOG = [ { id, date, icon, title, items:[...] }, ... ]
const sandbox = { window: {} };
vm.runInNewContext(src, sandbox, { filename: "changelog.js" });
const list = sandbox.window.CHANGELOG;
if (!Array.isArray(list) || list.length === 0) {
  console.error("changelog.js 裡找不到公告（window.CHANGELOG 為空）");
  process.exit(1);
}

const latest = list[0];
const items = Array.isArray(latest.items) ? latest.items : [];
const payload = {
  username: "喵喵小窩",
  content: "📢 喵喵小窩更新公告",
  allowed_mentions: { parse: [] },
  embeds: [
    {
      title: latest.title || "喵喵小窩更新了",
      url: "https://meow.haowan.pro/",
      description: items.map((line) => `• ${line}`).join("\n"),
      color: 0xff8fab, // 粉紅
      footer: { text: "喵喵小窩 meow.haowan.pro" },
      ...(latest.date ? { fields: [{ name: "日期", value: String(latest.date), inline: true }] } : {}),
    },
  ],
};

const webhook = process.env.DISCORD_WEBHOOK_URL;
if (!webhook) {
  console.log("（預覽模式）將送出的 payload：");
  console.log(JSON.stringify(payload, null, 2));
  if (process.env.DRY_RUN === "1") {
    console.log("DRY_RUN=1，未實際發送。");
    process.exit(0);
  }
  console.error("缺少環境變數 DISCORD_WEBHOOK_URL，未發送。");
  process.exit(1);
}

const res = await fetch(webhook, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});
if (!res.ok) {
  console.error(`Discord webhook 回應失敗：HTTP ${res.status}`);
  process.exit(1);
}
console.log(`公告已發送到 Discord：${latest.title}（${latest.id}）`);
