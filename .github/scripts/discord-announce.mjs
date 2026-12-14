// 把 changelog.js 公告發到 Discord（webhook 網址只從環境變數讀）。
// 預設只發最新一則；commit message 含 [全部公告]（或 ANNOUNCE_ALL=1）時，
// 把全部更新紀錄由舊到新逐則發送。
// commit message 含 [守則]（或 ANNOUNCE_RULES=1）時，改把 docs/discord-rules.md
// 張貼到 rules 頻道（DISCORD_RULES_WEBHOOK_URL），不發公告。
// commit message 含 [常見問題]（或 ANNOUNCE_FAQ=1）時，改把 docs/discord-faq.md
// 張貼到 #常見問題 頻道（DISCORD_FAQ_WEBHOOK_URL），不發公告。
// commit message 含 [規範圖]（或 ANNOUNCE_RULES_IMAGE=1）時，改把 icons/share.jpg
// 以附件張貼到 rules 頻道（DISCORD_RULES_WEBHOOK_URL），不發公告、不重貼守則。
// 本機預覽：DRY_RUN=1 node .github/scripts/discord-announce.mjs
// 預覽全部：DRY_RUN=1 ANNOUNCE_ALL=1 node .github/scripts/discord-announce.mjs
// 預覽守則：DRY_RUN=1 ANNOUNCE_RULES=1 node .github/scripts/discord-announce.mjs
// 預覽常見問題：DRY_RUN=1 ANNOUNCE_FAQ=1 node .github/scripts/discord-announce.mjs
// 預覽規範圖：DRY_RUN=1 ANNOUNCE_RULES_IMAGE=1 node .github/scripts/discord-announce.mjs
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
// ---- 規範圖模式：把 icons/share.jpg 以附件貼到 rules 頻道，缺 rules webhook 就報錯，絕不退回其他 webhook ----
if (process.env.ANNOUNCE_RULES_IMAGE === "1" || commitMessage.includes("[規範圖]")) {
  const buf = await readFile(join(root, "icons", "share.jpg"));
  const payload = {
    username: "喵喵小窩",
    allowed_mentions: { parse: [] },
  };
  if (process.env.DRY_RUN === "1") {
    console.log(`（預覽模式）將送出規範圖附件 share.jpg（${buf.length} bytes）：`);
    console.log(JSON.stringify(payload, null, 2));
    console.log("DRY_RUN=1，未實際發送。");
    process.exit(0);
  }
  const rulesWebhook = process.env.DISCORD_RULES_WEBHOOK_URL;
  if (!rulesWebhook) {
    console.error("缺少環境變數 DISCORD_RULES_WEBHOOK_URL（rules 頻道 webhook），未發送。不會改用公告 webhook，避免貼錯頻道。");
    process.exit(1);
  }
  const form = new FormData();
  form.append("payload_json", JSON.stringify(payload));
  form.append("files[0]", new Blob([buf], { type: "image/jpeg" }), "share.jpg");
  const res = await fetch(rulesWebhook, { method: "POST", body: form });
  if (!res.ok) {
    console.error(`Discord rules webhook 回應失敗：HTTP ${res.status}（規範圖）`);
    process.exit(1);
  }
  console.log(`規範圖已發送到 Discord rules 頻道（share.jpg，${buf.length} bytes）`);
  process.exit(0);
}

// ---- 常見問題模式：貼到 #常見問題 頻道，缺 FAQ webhook 就報錯，絕不退回其他 webhook ----
if (process.env.ANNOUNCE_FAQ === "1" || commitMessage.includes("[常見問題]")) {
  const faq = (await readFile(join(root, "docs", "discord-faq.md"), "utf8")).trim();
  // Discord 單則上限 2000 字；超過 1900 字依段落切分（目前全文約 1510 字，一則貼完）
  const chunks = [];
  let cur = "";
  for (const para of faq.split(/\n\n+/)) {
    if (cur && (cur + "\n\n" + para).length > 1900) { chunks.push(cur); cur = para; }
    else cur = cur ? cur + "\n\n" + para : para;
    while (cur.length > 1900) { chunks.push(cur.slice(0, 1900)); cur = cur.slice(1900); }
  }
  if (cur) chunks.push(cur);
  const payloads = chunks.map((content) => ({
    username: "喵喵小窩",
    content,
    allowed_mentions: { parse: [] },
  }));
  if (process.env.DRY_RUN === "1") {
    console.log(`（預覽模式）將送出 ${payloads.length} 則常見問題 payload：`);
    payloads.forEach((p) => console.log(JSON.stringify(p, null, 2)));
    console.log("DRY_RUN=1，未實際發送。");
    process.exit(0);
  }
  const faqWebhook = process.env.DISCORD_FAQ_WEBHOOK_URL;
  if (!faqWebhook) {
    console.error("缺少環境變數 DISCORD_FAQ_WEBHOOK_URL（#常見問題 頻道 webhook），未發送。不會改用其他 webhook，避免貼錯頻道。");
    process.exit(1);
  }
  for (let i = 0; i < payloads.length; i++) {
    const res = await fetch(faqWebhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payloads[i]),
    });
    if (!res.ok) {
      console.error(`Discord 常見問題 webhook 回應失敗：HTTP ${res.status}（第 ${i + 1}/${payloads.length} 則）`);
      process.exit(1);
    }
    console.log(`常見問題已發送到 Discord #常見問題 頻道（${i + 1}/${payloads.length}）`);
    if (i < payloads.length - 1) await new Promise((r) => setTimeout(r, 600));
  }
  process.exit(0);
}

// ---- 守則模式：貼到 rules 頻道，缺 rules webhook 就報錯，絕不退回公告 webhook ----
if (process.env.ANNOUNCE_RULES === "1" || commitMessage.includes("[守則]")) {
  const rules = (await readFile(join(root, "docs", "discord-rules.md"), "utf8")).trim();
  // 超過 1900 字依段落切分
  const chunks = [];
  let cur = "";
  for (const para of rules.split(/\n\n+/)) {
    if (cur && (cur + "\n\n" + para).length > 1900) { chunks.push(cur); cur = para; }
    else cur = cur ? cur + "\n\n" + para : para;
    while (cur.length > 1900) { chunks.push(cur.slice(0, 1900)); cur = cur.slice(1900); }
  }
  if (cur) chunks.push(cur);
  const payloads = chunks.map((content) => ({
    username: "喵喵小窩",
    content,
    allowed_mentions: { parse: [] },
  }));
  if (process.env.DRY_RUN === "1") {
    console.log(`（預覽模式）將送出 ${payloads.length} 則守則 payload：`);
    payloads.forEach((p) => console.log(JSON.stringify(p, null, 2)));
    console.log("DRY_RUN=1，未實際發送。");
    process.exit(0);
  }
  const rulesWebhook = process.env.DISCORD_RULES_WEBHOOK_URL;
  if (!rulesWebhook) {
    console.error("缺少環境變數 DISCORD_RULES_WEBHOOK_URL（rules 頻道 webhook），未發送。不會改用公告 webhook，避免貼錯頻道。");
    process.exit(1);
  }
  for (let i = 0; i < payloads.length; i++) {
    const res = await fetch(rulesWebhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payloads[i]),
    });
    if (!res.ok) {
      console.error(`Discord rules webhook 回應失敗：HTTP ${res.status}（第 ${i + 1}/${payloads.length} 則）`);
      process.exit(1);
    }
    console.log(`守則已發送到 Discord rules 頻道（${i + 1}/${payloads.length}）`);
    if (i < payloads.length - 1) await new Promise((r) => setTimeout(r, 600));
  }
  process.exit(0);
}

const sendAll = process.env.ANNOUNCE_ALL === "1" || commitMessage.includes("[全部公告]");
const entries = sendAll ? [...list].reverse() : [list[0]];

// 公告圖若是內嵌 JPEG 的 SVG（news/*.svg，給網站彈窗用），Discord 不顯示 SVG，
// 改把內嵌 JPEG 抽出來當附件上傳，embed 圖片指向 attachment://。
async function attachmentFor(entry) {
  if (!entry.img || /^https?:\/\//.test(entry.img) || !String(entry.img).endsWith(".svg")) return null;
  try {
    const svg = await readFile(join(root, String(entry.img).replace(/^\//, "")), "utf8");
    const m = svg.match(/data:image\/jpeg;base64,([A-Za-z0-9+/=]+)/);
    if (!m) return null;
    return { name: String(entry.img).split("/").pop().replace(/\.svg$/, ".jpg"), buf: Buffer.from(m[1], "base64") };
  } catch { return null; }
}

function payloadFor(entry, index, attachment = null) {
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
        ...(attachment
          ? { image: { url: "attachment://" + attachment.name } }
          : entry.img
            ? { image: { url: /^https?:\/\//.test(entry.img) ? entry.img : "https://meow.haowan.pro/" + String(entry.img).replace(/^\//, "") } }
            : {}),
        footer: { text: "喵喵小窩 meow.haowan.pro" },
        ...(entry.date
          ? { fields: [{ name: "日期", value: String(entry.date), inline: true }] }
          : {}),
      },
    ],
  };
}

const attachments = [];
for (const entry of entries) attachments.push(await attachmentFor(entry));

const webhook = process.env.DISCORD_WEBHOOK_URL;
if (!webhook) {
  console.log(`（預覽模式）將送出 ${entries.length} 則 payload：`);
  entries.forEach((entry, i) => console.log(JSON.stringify(payloadFor(entry, i, attachments[i]), null, 2), attachments[i] ? `（附件 ${attachments[i].name} ${attachments[i].buf.length} bytes）` : ""));
  if (process.env.DRY_RUN === "1") {
    console.log("DRY_RUN=1，未實際發送。");
    process.exit(0);
  }
  console.error("缺少環境變數 DISCORD_WEBHOOK_URL，未發送。");
  process.exit(1);
}

for (let i = 0; i < entries.length; i++) {
  const entry = entries[i];
  const att = attachments[i];
  let res;
  if (att) {
    const form = new FormData();
    form.append("payload_json", JSON.stringify(payloadFor(entry, i, att)));
    form.append("files[0]", new Blob([att.buf], { type: "image/jpeg" }), att.name);
    res = await fetch(webhook, { method: "POST", body: form });
  } else {
    res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payloadFor(entry, i)),
    });
  }
  if (!res.ok) {
    console.error(`Discord webhook 回應失敗：HTTP ${res.status}（第 ${i + 1}/${entries.length} 則：${entry.title}）`);
    process.exit(1);
  }
  console.log(`公告已發送到 Discord（${i + 1}/${entries.length}）：${entry.title}（${entry.id}）`);
  if (i < entries.length - 1) await new Promise((r) => setTimeout(r, 600));
}
