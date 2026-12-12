// 把 changelog.js 公告發到 Discord（webhook 網址只從環境變數讀）。
// 預設只發最新一則；commit message 含 [全部公告]（或 ANNOUNCE_ALL=1）時，
// 把全部更新紀錄由舊到新逐則發送。
// 本機預覽：DRY_RUN=1 node .github/scripts/discord-announce.mjs
// 預覽全部：DRY_RUN=1 ANNOUNCE_ALL=1 node .github/scripts/discord-announce.mjs
import { execSync } from "node:child_process";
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

let commitMessage = "";
try {
  commitMessage = execSync("git log -1 --pretty=%B", {
    cwd: root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
} catch {}
const sendAll = process.env.ANNOUNCE_ALL === "1" || commitMessage.includes("[全部公告]");
const entries = sendAll ? [...list].reverse() : [list[0]];

function payloadFor(entry, index) {
  const items = Array.isArray(entry.items) ? entry.items : [];
  return {
    username: "喵喵小窩",
    ...(index === 0
      ? { content: sendAll ? "📢 喵喵小窩更新紀錄（全部）" : "📢 喵喵小窩更新公告" }
      : {}),
    allowed_mentions: { parse: [] },
    embeds: [
      {
        title: entry.title || "喵喵小窩更新了",
        url: "https://meow.haowan.pro/",
        description: items.map((line) => `• ${line}`).join("\n"),
        color: 0xff8fab, // 粉紅
        footer: { text: "喵喵小窩 meow.haowan.pro" },
        ...(entry.date
          ? { fields: [{ name: "日期", value: String(entry.date), inline: true }] }
          : {}),
      },
    ],
  };
}

const webhook = process.env.DISCORD_WEBHOOK_URL;
if (!webhook) {
  console.log(`（預覽模式）將送出 ${entries.length} 則 payload：`);
  entries.forEach((entry, i) => console.log(JSON.stringify(payloadFor(entry, i), null, 2)));
  if (process.env.DRY_RUN === "1") {
    console.log("DRY_RUN=1，未實際發送。");
    process.exit(0);
  }
  console.error("缺少環境變數 DISCORD_WEBHOOK_URL，未發送。");
  process.exit(1);
}

for (let i = 0; i < entries.length; i++) {
  const entry = entries[i];
  const res = await fetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payloadFor(entry, i)),
  });
  if (!res.ok) {
    console.error(`Discord webhook 回應失敗：HTTP ${res.status}（第 ${i + 1}/${entries.length} 則：${entry.title}）`);
    process.exit(1);
  }
  console.log(`公告已發送到 Discord（${i + 1}/${entries.length}）：${entry.title}（${entry.id}）`);
  if (i < entries.length - 1) await new Promise((r) => setTimeout(r, 600));
}
