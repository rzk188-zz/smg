// 喵喵小窩 Discord 機器人常駐在線 ＋ /小窩 指令
// 連上 Discord Gateway，讓 Bot 一直顯示在線（附自訂狀態文字），
// 並接收 /小窩 斜線指令，回覆小窩成員與等級的圖片卡（公開顯示）。
// 等級同步身分組仍由 Supabase Edge Function 處理，這支程式不碰身分組；
// /小窩 的資料也向同一個 Edge Function 拿（帶 Bot Token 驗證），
// 這台 Mac 不需要、也不應該放 Supabase service_role key。
//
// 需要 Node 22 以上（用內建 WebSocket，不用裝任何套件）。
// Token 讀取順序：環境變數 DISCORD_BOT_TOKEN > 同資料夾 .env > 同資料夾 token.txt
// token.txt 最簡單：純文字檔，第一行貼上 Token 就好。絕不寫死在程式裡。
//
// 啟動：node presence.mjs

import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderCardSvg, renderCardApng, renderCardGif, svgToPng, CARD_VERSION } from "./card.mjs";
import { renderCardShot, findChrome, SHOT_VERSION } from "./shot.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));

// ---- 載入同資料夾的 .env（如果有的話；已設定的環境變數優先）----
try {
  const envPath = join(HERE, ".env");
  if (existsSync(envPath) && typeof process.loadEnvFile === "function") {
    process.loadEnvFile(envPath);
  }
} catch {
  // .env 讀不到就忽略，改用環境變數或 token.txt
}

// ---- token.txt：第一行就是 Token（自動去空白/BOM，也容忍誤貼 DISCORD_BOT_TOKEN= 前綴）----
function tokenFromFile() {
  try {
    const p = join(HERE, "token.txt");
    if (!existsSync(p)) return "";
    const first = readFileSync(p, "utf8").replace(/^\uFEFF/, "").split(/\r?\n/)[0].trim();
    return first.replace(/^DISCORD_BOT_TOKEN\s*=\s*/, "").replace(/^["']|["']$/g, "").trim();
  } catch {
    return "";
  }
}

const TOKEN = (process.env.DISCORD_BOT_TOKEN || "").trim() || tokenFromFile();

// ---- guild.txt：伺服器 ID（/小窩 指令註冊在這個伺服器，立刻生效）----
// 沒填也可以：改註冊全域指令，但 Discord 要一段時間（最久約 1 小時）才會出現。
function guildFromFile() {
  try {
    const p = join(HERE, "guild.txt");
    if (!existsSync(p)) return "";
    return readFileSync(p, "utf8").replace(/^\uFEFF/, "").split(/\r?\n/)[0].trim().replace(/\D/g, "");
  } catch {
    return "";
  }
}
const GUILD_ID = (process.env.DISCORD_GUILD_ID || "").trim() || guildFromFile();

// /小窩 資料來源：Supabase Edge Function discord 的 card action。
// publishable key 是公開值（網站 config.js 本來就有），只用來通過 Supabase 閘道；
// 真正的驗證是 x-bot-token，Edge Function 會向 Discord 確認 Bot 身分。
const CARD_URL = process.env.MEOW_CARD_URL || "https://lgiskdxypwpkvppforym.supabase.co/functions/v1/discord";
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || "sb_publishable_xmxPoOYs-zdXmurLCQ8vSQ_naK0a6WO";
const ACTIVITY = process.env.DISCORD_ACTIVITY || "在喵喵小窩玩耍 🐾";
const STATUS = ["online", "idle", "dnd"].includes(process.env.DISCORD_STATUS)
  ? process.env.DISCORD_STATUS
  : "online";

if (!TOKEN) {
  console.error("❌ 找不到 Bot Token。");
  console.error("   請在 presence.mjs 同一個資料夾建一個 token.txt，");
  console.error("   用文字編輯打開，第一行貼上你的 Bot Token，存檔後再啟動一次。");
  console.error("   （進階：也可以用 .env 寫 DISCORD_BOT_TOKEN=你的BotToken，");
  console.error("     或啟動前先 export DISCORD_BOT_TOKEN=你的BotToken）");
  process.exit(1);
}
if (typeof WebSocket === "undefined") {
  console.error("❌ 這個 Node 版本沒有內建 WebSocket，請升級到 Node 22 以上（建議 22 LTS）。");
  process.exit(1);
}

const GATEWAY = "wss://gateway.discord.gg/?v=10&encoding=json";
// 這些 close code 代表設定錯誤，重連也沒用，直接停下來讓人檢查
const FATAL_CODES = new Map([
  [4004, "Bot Token 無效（4004），請確認 token.txt 裡是正確的 Bot Token"],
  [4010, "Gateway 分片設定錯誤（4010）"],
  [4011, "伺服器太多需要分片（4011），這個最小程式不支援"],
  [4012, "Gateway 版本錯誤（4012）"],
  [4013, "Intents 設定錯誤（4013）"],
  [4014, "用了未開啟的特權 Intent（4014），請到 Developer Portal 檢查 Bot 設定"],
]);

let ws = null;
let seq = null; // 最後收到的事件序號（Resume 用）
let sessionId = null;
let resumeUrl = null;
let heartbeatTimer = null;
let heartbeatAcked = true;
let reconnectDelay = 1000; // 指數退避：1 秒起跳，最多 60 秒
let shuttingDown = false;

function log(msg) {
  console.log(`[${new Date().toLocaleString("zh-TW", { hour12: false })}] ${msg}`);
}

// ---- Discord REST 小工具 ----
async function discordApi(path, init = {}) {
  const r = await fetch("https://discord.com/api/v10" + path, {
    ...init,
    headers: { Authorization: `Bot ${TOKEN}`, "Content-Type": "application/json", ...(init.headers || {}) },
  });
  const body = r.status === 204 ? null : await r.json().catch(() => null);
  return { ok: r.ok, status: r.status, body };
}

const NEST_COMMAND = [{ name: "小窩", description: "顯示我的喵喵小窩成員與親密等級", type: 1 }];
let commandRegistered = false;

// 註冊 /小窩 指令：有 guild.txt 註冊伺服器指令（立刻生效）並清掉全域指令避免重複；
// 沒有就註冊全域指令（生效較慢）。PUT 是整批覆蓋，重複啟動不會重複建。
async function registerCommand(appId) {
  if (commandRegistered || !appId) return;
  try {
    if (GUILD_ID) {
      const r = await discordApi(`/applications/${appId}/guilds/${GUILD_ID}/commands`, {
        method: "PUT", body: JSON.stringify(NEST_COMMAND),
      });
      if (!r.ok) { log(`⚠️ /小窩 指令註冊失敗（HTTP ${r.status}），請確認 guild.txt 的伺服器 ID 正確、Bot 在該伺服器裡`); return; }
      await discordApi(`/applications/${appId}/commands`, { method: "PUT", body: "[]" }).catch(() => {});
      log("✅ /小窩 指令已註冊（伺服器指令，立刻可用）");
    } else {
      const r = await discordApi(`/applications/${appId}/commands`, {
        method: "PUT", body: JSON.stringify(NEST_COMMAND),
      });
      if (!r.ok) { log(`⚠️ /小窩 指令註冊失敗（HTTP ${r.status}）`); return; }
      log("✅ /小窩 指令已註冊（全域指令，Discord 可能要一段時間才會顯示；想立刻生效請填 guild.txt）");
    }
    commandRegistered = true;
  } catch (e) {
    log(`⚠️ /小窩 指令註冊失敗：${e.message}`);
  }
}

// 向 Edge Function 拿卡片資料（帶 Bot Token 驗證，不經手 service_role key）
async function fetchCard(discordId) {
  const r = await fetch(CARD_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "x-bot-token": TOKEN,
    },
    body: JSON.stringify({ action: "card", discord_id: discordId }),
  });
  const body = await r.json().catch(() => null);
  if (!r.ok || !body) throw new Error(`card_http_${r.status}`);
  return body;
}

// 處理 /小窩：先 defer（3 秒內回應），再公開回覆圖片卡
async function handleNestCommand(d) {
  const userId = d.member?.user?.id || d.user?.id;
  const defer = await discordApi(`/interactions/${d.id}/${d.token}/callback`, {
    method: "POST", body: JSON.stringify({ type: 5 }), // DEFERRED_CHANNEL_MESSAGE_WITH_SOURCE，公開
  });
  if (!defer.ok) { log(`⚠️ /小窩 defer 失敗（HTTP ${defer.status}）`); return; }
  const editUrl = `/webhooks/${d.application_id}/${d.token}/messages/@original`;
  const editText = (content) => discordApi(editUrl, { method: "PATCH", body: JSON.stringify({ content }) });
  try {
    const card = await fetchCard(userId);
    if (!card.linked) {
      await editText("🐾 你還沒綁定喵喵小窩喔！到小窩 → 設定 → Discord 社群 →「🔗 綁定 Discord 同步等級」，綁定後再打一次 `/小窩`。");
      return;
    }
    // 遊戲本身渲染截圖優先（card.html 同 DOM/CSS/JS，跟遊戲內一模一樣）；
    // 找不到 Chrome 或截圖失敗，退回 SVG 版 APNG/GIF/靜態 PNG
    let img, filename, type;
    const byFormat = (buf) => {
      const f = buf.cardInfo?.format;
      if (f === "WebP") return ["meow-nest.webp", "image/webp"];
      if (f === "GIF") return ["meow-nest.gif", "image/gif"];
      return ["meow-nest.png", "image/png"];
    };
    try {
      img = await renderCardShot(card); [filename, type] = byFormat(img);
    } catch (e) {
      log(`⚠️ /小窩 Chrome 截圖失敗，改用 SVG 版：${e.message}`);
      if (!findChrome()) log("   提示：安裝 Google Chrome 後重啟，/小窩 就會用遊戲本身渲染截圖，跟遊戲內完全一樣");
      try {
        img = await renderCardApng(card); filename = "meow-nest.png"; type = "image/png";
      } catch (e2) {
        log(`⚠️ /小窩 APNG 產生失敗，改用 GIF：${e2.message}`);
        try {
          img = await renderCardGif(card); filename = "meow-nest.gif"; type = "image/gif";
        } catch (e3) {
          log(`⚠️ /小窩 GIF 產生失敗，改用靜態 PNG：${e3.message}`);
          img = await svgToPng(renderCardSvg(card)); filename = "meow-nest.png"; type = "image/png";
        }
      }
    }
    const form = new FormData();
    form.append("payload_json", JSON.stringify({
      attachments: [{ id: 0, filename }],
    }));
    form.append("files[0]", new Blob([img], { type }), filename);
    const r = await fetch(`https://discord.com/api/v10${editUrl}`, {
      method: "PATCH", headers: { Authorization: `Bot ${TOKEN}` }, body: form,
    });
    if (!r.ok) throw new Error(`edit_http_${r.status}`);
    const ci = img.cardInfo || {};
    const kb = ci.bytes ? `${(ci.bytes / 1024).toFixed(0)}KB` : "?KB";
    log(`🐾 /小窩 已回覆圖片卡（Lv${card.level}，翅膀 ${card.wing || "未回傳(預設天使)"}，主題 ${card.theme || "未回傳(預設夜間)"}，字體 ${card.font || "未回傳(預設像素字)"}，帽子 ${(card.members||[]).map(m=>m.hat===null||m.hat===undefined?"未選":m.hat||"不戴").join("/")}，服飾 ${(card.members||[]).map(m=>m.outfit?Object.values(m.outfit).join("+"):"未回傳/不穿").join("/")}，房間 ${(card.members||[]).map(m=>({main:"客廳",r2:"臥室",yard:"院子"})[m.room]||"未回傳(客廳)").join("/")}，${ci.format || filename} ${ci.width || "?"}x${ci.height || "?"}，${ci.frames || "?"}幀${ci.fps ? ` ${ci.fps}fps` : ""}，${kb}，轉檔 ${ci.method || "?"}，${ci.version || CARD_VERSION}）`);
  } catch (e) {
    log(`⚠️ /小窩 處理失敗：${e.message}`);
    await editText("🐾 小窩卡片產生失敗，等等再試一次；一直失敗請告訴負責人。").catch(() => {});
  }
}

function send(op, d) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ op, d }));
  }
}

function presence() {
  return {
    since: null,
    activities: [{ name: ACTIVITY, type: 0 }], // type 0 = Playing（正在玩）
    status: STATUS,
    afk: false,
  };
}

function identify() {
  send(2, {
    token: TOKEN,
    intents: 0, // 只需要顯示在線，不訂閱任何事件，intents 給 0 最省
    properties: { os: process.platform, browser: "meow-presence", device: "meow-presence" },
    presence: presence(),
  });
}

function resume() {
  send(6, { token: TOKEN, session_id: sessionId, seq });
}

function startHeartbeat(intervalMs) {
  stopHeartbeat();
  heartbeatAcked = true;
  const beat = () => {
    if (!heartbeatAcked) {
      // 上一次心跳沒收到 ACK，連線大概死了，斷開重連（可 Resume）
      log("⚠️ 心跳沒有回應，重新連線…");
      ws?.close(4000);
      return;
    }
    heartbeatAcked = false;
    send(1, seq);
  };
  // 第一次心跳等 interval * 隨機比例（Discord 官方建議，避免大家同時打）
  heartbeatTimer = setTimeout(function tick() {
    beat();
    heartbeatTimer = setInterval(beat, intervalMs);
  }, intervalMs * Math.random());
}

function stopHeartbeat() {
  if (heartbeatTimer) {
    clearTimeout(heartbeatTimer);
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
}

function scheduleReconnect() {
  if (shuttingDown) return;
  const wait = reconnectDelay + Math.random() * 1000;
  log(`🔄 ${Math.round(wait / 1000)} 秒後重新連線…`);
  setTimeout(connect, wait);
  reconnectDelay = Math.min(reconnectDelay * 2, 60000);
}

function connect() {
  if (shuttingDown) return;
  const url = sessionId && resumeUrl ? `${resumeUrl}/?v=10&encoding=json` : GATEWAY;
  ws = new WebSocket(url);

  ws.addEventListener("open", () => {
    // 等 Hello（op 10）來了才 Identify / Resume，這裡先不做事
  });

  ws.addEventListener("message", (event) => {
    let payload;
    try {
      payload = JSON.parse(event.data);
    } catch {
      return;
    }
    const { op, d, s, t } = payload;
    if (s != null) seq = s;

    switch (op) {
      case 10: // Hello：拿到心跳間隔，開始心跳並登入
        startHeartbeat(d.heartbeat_interval);
        if (sessionId) resume();
        else identify();
        break;
      case 11: // Heartbeat ACK
        heartbeatAcked = true;
        break;
      case 1: // Discord 要求立刻心跳
        heartbeatAcked = false;
        send(1, seq);
        break;
      case 7: // Discord 要求重連（可 Resume）
        log("🔄 Discord 要求重新連線…");
        ws.close(4000);
        break;
      case 9: // Invalid Session：d=true 可 Resume，false 要重新 Identify
        if (d && sessionId) {
          log("🔄 Session 失效，嘗試 Resume…");
          ws.close(4000);
        } else {
          log("🔄 Session 失效，重新登入…");
          sessionId = null;
          resumeUrl = null;
          seq = null;
          setTimeout(identify, 1000 + Math.random() * 4000);
        }
        break;
      case 0: // Dispatch 事件
        if (t === "READY") {
          sessionId = d.session_id;
          resumeUrl = d.resume_gateway_url;
          reconnectDelay = 1000;
          log(`✅ 已上線：${d.user.username}（狀態：${STATUS}「${ACTIVITY}」）`);
          registerCommand(d.application?.id || d.user.id);
        } else if (t === "INTERACTION_CREATE") {
          // 斜線指令不需要任何 intent，intents=0 也會收到
          if (d.type === 2 && d.data?.name === "小窩") handleNestCommand(d);
        } else if (t === "RESUMED") {
          reconnectDelay = 1000;
          log("✅ 已恢復連線，繼續在線");
        }
        break;
    }
  });

  ws.addEventListener("close", (event) => {
    stopHeartbeat();
    if (shuttingDown) return;
    if (FATAL_CODES.has(event.code)) {
      console.error(`❌ ${FATAL_CODES.get(event.code)}`);
      console.error("   程式停止，請修正後重新啟動。");
      process.exit(1);
    }
    // 1000/1001 關閉會讓 session 失效，下次要重新 Identify
    if (event.code === 1000 || event.code === 1001) {
      sessionId = null;
      resumeUrl = null;
      seq = null;
    }
    log(`⚠️ 連線中斷（code ${event.code}）`);
    scheduleReconnect();
  });

  ws.addEventListener("error", () => {
    // 錯誤細節不重要，close 事件會接著處理重連
    try {
      ws.close(4000);
    } catch {}
  });
}

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    shuttingDown = true;
    stopHeartbeat();
    log("👋 收到停止訊號，機器人下線");
    try {
      ws?.close(1000);
    } catch {}
    setTimeout(() => process.exit(0), 300);
  });
}

log(`🐾 喵喵小窩機器人常駐在線啟動中…（Ctrl+C 停止，${SHOT_VERSION}，Chrome：${findChrome() || "找不到，/小窩 會退回 SVG 版，請安裝 Google Chrome"}）`);
connect();
