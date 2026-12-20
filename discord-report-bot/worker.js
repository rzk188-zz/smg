// 貓窩 — Discord 回報問題＋客服頻道機器人（Cloudflare Workers）
//
// 功能：
// 1. POST /interactions：Discord 互動端點（按鈕＋Modal），Ed25519 簽名驗證。
//    - 「🐛 回報問題」按鈕（report_open）→ 跳表單，送出後在頻道貼整理好的回報 embed，
//      附「✅ 已處理／🔍 處理中」按鈕可切換狀態。
//    - 「🎧 開客服頻道」按鈕（support_open）→ 建私人文字頻道（只有開單者＋管理員看得到），
//      頻道內附「🔒 關閉客服頻道」按鈕（support_close）。
// 2. GET /setup?key=SETUP_KEY：在 #回報問題 頻道貼出置頂用訊息（兩顆按鈕），只貼一次。
//
// 需要的環境變數（Cloudflare Worker Settings → Variables and Secrets）：
//   DISCORD_PUBLIC_KEY   Application 的 Public Key（驗證 Discord 簽章）
//   DISCORD_BOT_TOKEN    Bot Token（設成 Secret，不要貼到聊天或寫進程式）
//   REPORT_CHANNEL_ID    #回報問題 頻道 ID
//   SETUP_KEY            自訂一串密碼，/setup 用
//   SUPPORT_CATEGORY_ID  客服頻道要放在哪個分類（選填，沒設就建在根目錄）
//   SUPPORT_ROLE_ID      管理員角色 ID（選填，設了該角色看得到所有客服頻道）

const PINK = 0xff8fab;
const GREEN = 0x2ecc71;
const YELLOW = 0xf1c40f;

// Discord 權限位元
const PERM = {
  VIEW_CHANNEL: 1n << 10n, // 1024
  SEND_MESSAGES: 1n << 11n, // 2048
  MANAGE_CHANNELS: 1n << 4n, // 16
  ADMINISTRATOR: 1n << 3n, // 8
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function clean(v, max) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function ephemeral(text) {
  return { type: 4, data: { content: text, flags: 64, allowed_mentions: { parse: [] } } };
}

// ---------- Discord 簽章驗證（Ed25519） ----------
function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
  return bytes;
}

async function verifyDiscordSignature(request, bodyText, publicKeyHex) {
  const signature = request.headers.get("x-signature-ed25519");
  const timestamp = request.headers.get("x-signature-timestamp");
  if (!signature || !timestamp || !publicKeyHex) return false;
  try {
    const key = await crypto.subtle.importKey(
      "raw",
      hexToBytes(publicKeyHex),
      { name: "Ed25519" },
      false,
      ["verify"]
    );
    const msg = new TextEncoder().encode(timestamp + bodyText);
    return await crypto.subtle.verify("Ed25519", key, hexToBytes(signature), msg);
  } catch (e) {
    return false;
  }
}

// ---------- Discord API ----------
async function discordApi(env, method, path, body) {
  const res = await fetch(`https://discord.com/api/v10${path}`, {
    method,
    headers: {
      Authorization: `Bot ${env.DISCORD_BOT_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let data = null;
  try { data = await res.json(); } catch (e) {}
  return { ok: res.ok, status: res.status, data };
}

function actorOf(interaction) {
  const user = (interaction.member && interaction.member.user) || interaction.user || {};
  return {
    id: user.id || "",
    username: user.username || "玩家",
    nick: (interaction.member && interaction.member.nick) || user.global_name || user.username || "玩家",
    permissions: (interaction.member && interaction.member.permissions) || "0",
  };
}

function hasAdmin(interaction) {
  try {
    const p = BigInt(actorOf(interaction).permissions);
    return (p & PERM.ADMINISTRATOR) !== 0n || (p & PERM.MANAGE_CHANNELS) !== 0n;
  } catch (e) {
    return false;
  }
}

// ---------- 回報問題 ----------
function reportModal() {
  const row = (custom_id, label, style, required, placeholder, max_length) => ({
    type: 1,
    components: [{ type: 4, custom_id, label, style, required, placeholder, max_length }],
  });
  return {
    type: 9, // MODAL
    data: {
      custom_id: "report_submit",
      title: "🐛 回報問題",
      components: [
        row("type", "問題類型", 1, true, "例：Bug／功能建議／其他", 50),
        row("desc", "問題描述", 2, true, "發生什麼事？你做了什麼、看到什麼？越詳細越好", 1000),
        row("device", "裝置（選填）", 1, false, "例：iPhone 15／iOS、Android、電腦", 100),
        row("when", "發生時間或截圖連結（選填）", 1, false, "例：今天晚上 9 點左右，或貼截圖連結", 300),
      ],
    },
  };
}

function modalValues(interaction) {
  const out = {};
  for (const row of (interaction.data && interaction.data.components) || []) {
    for (const c of row.components || []) out[c.custom_id] = clean(c.value, 1000);
  }
  return out;
}

function buildReportMessage(values, actor) {
  const fields = [
    { name: "類型", value: values.type || "未填", inline: true },
    { name: "回報者", value: `<@${actor.id}>（${actor.nick}）`, inline: true },
    { name: "問題描述", value: values.desc || "（空白）", inline: false },
  ];
  if (values.device) fields.push({ name: "裝置", value: values.device, inline: true });
  if (values.when) fields.push({ name: "發生時間／截圖", value: values.when, inline: true });
  fields.push({ name: "狀態", value: "🆕 待處理", inline: false });
  return {
    embeds: [{
      title: "🐛 新回報",
      color: PINK,
      fields,
      footer: { text: "貓窩 meow.haowan.pro" },
      timestamp: new Date().toISOString(),
    }],
    components: [{
      type: 1,
      components: [
        { type: 2, style: 3, label: "✅ 已處理", custom_id: "report_done" },
        { type: 2, style: 2, label: "🔍 處理中", custom_id: "report_doing" },
      ],
    }],
    allowed_mentions: { parse: [] },
  };
}

async function handleReportSubmit(interaction, env) {
  const values = modalValues(interaction);
  if (!values.desc) return json(ephemeral("問題描述不能空白喔，再試一次 🐾"));
  const channelId = interaction.channel_id || env.REPORT_CHANNEL_ID;
  const res = await discordApi(env, "POST", `/channels/${channelId}/messages`,
    buildReportMessage(values, actorOf(interaction)));
  if (!res.ok) {
    return json(ephemeral(`回報送出失敗（Discord 回應 ${res.status}），請稍後再試，或直接在頻道留言告訴負責人。`));
  }
  return json(ephemeral("收到你的回報了，謝謝 🐾 負責人會盡快看。"));
}

async function handleReportStatus(interaction, env, done) {
  const actor = actorOf(interaction);
  const embed = (interaction.message && interaction.message.embeds && interaction.message.embeds[0]) || {};
  const fields = (embed.fields || []).filter((f) => f.name !== "狀態");
  fields.push({
    name: "狀態",
    value: done ? `✅ 已處理（由 <@${actor.id}> 標記）` : `🔍 處理中（由 <@${actor.id}> 標記）`,
    inline: false,
  });
  const updated = {
    embeds: [{ ...embed, color: done ? GREEN : YELLOW, fields }],
    components: interaction.message.components || [],
    allowed_mentions: { parse: [] },
  };
  const channelId = interaction.channel_id;
  const messageId = interaction.message && interaction.message.id;
  if (channelId && messageId) {
    const res = await discordApi(env, "PATCH", `/channels/${channelId}/messages/${messageId}`, updated);
    if (res.ok) return json(ephemeral(done ? "已標記為已處理 ✅" : "已標記為處理中 🔍"));
  }
  // API 更新失敗時退回直接更新原訊息（沒有 ephemeral 確認，但狀態看得到）
  return json({ type: 7, data: updated });
}

// ---------- 客服頻道 ----------
function supportTopic(userId) {
  return `貓窩客服頻道｜開單者:${userId}`;
}

function buildSupportChannelPayload(env, interaction, actor) {
  const guildId = interaction.guild_id;
  const viewSend = (PERM.VIEW_CHANNEL | PERM.SEND_MESSAGES).toString();
  const overwrites = [
    // @everyone 看不到（@everyone 角色 id = guild id）
    { id: guildId, type: 0, deny: PERM.VIEW_CHANNEL.toString(), allow: "0" },
    // 開單者可看可發
    { id: actor.id, type: 1, allow: viewSend, deny: "0" },
  ];
  if (env.SUPPORT_ROLE_ID) {
    overwrites.push({ id: String(env.SUPPORT_ROLE_ID), type: 0, allow: viewSend, deny: "0" });
  }
  const safeName = actor.username.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 80) || "player";
  const payload = {
    name: `客服-${safeName}`,
    type: 0, // 文字頻道
    topic: supportTopic(actor.id),
    permission_overwrites: overwrites,
  };
  if (env.SUPPORT_CATEGORY_ID) payload.parent_id = String(env.SUPPORT_CATEGORY_ID);
  return payload;
}

function findExistingSupportChannel(channels, userId) {
  const re = new RegExp(`開單者:${userId}(?!\\d)`);
  return (channels || []).find(
    (c) => c && c.type === 0 && typeof c.topic === "string" && re.test(c.topic)
  ) || null;
}

async function handleSupportOpen(interaction, env, ctx) {
  const actor = actorOf(interaction);
  const guildId = interaction.guild_id;
  if (!guildId) return json(ephemeral("客服頻道要在伺服器裡開喔。"));

  // 防重複：查現有頻道 topic 標記
  const list = await discordApi(env, "GET", `/guilds/${guildId}/channels`);
  if (list.ok) {
    const existing = findExistingSupportChannel(list.data, actor.id);
    if (existing) {
      return json(ephemeral(`你已經有一個客服頻道了：<#${existing.id}>，直接在那邊說就可以 🎧`));
    }
  }

  const created = await discordApi(env, "POST", `/guilds/${guildId}/channels`,
    buildSupportChannelPayload(env, interaction, actor));
  if (!created.ok || !created.data || !created.data.id) {
    return json(ephemeral(`客服頻道開不起來（Discord 回應 ${created.status}），請通知負責人檢查機器人權限（需要 Manage Channels）。`));
  }
  const channelId = created.data.id;

  // 歡迎訊息（失敗不擋開單）
  const welcome = discordApi(env, "POST", `/channels/${channelId}/messages`, {
    content: `<@${actor.id}> 你好，這裡是你的專屬客服頻道 🎧\n直接在這裡描述問題就可以，也可以貼截圖。負責人看到會回覆你。\n問題解決後，按下面的按鈕關閉頻道。`,
    components: [{
      type: 1,
      components: [{ type: 2, style: 4, label: "🔒 關閉客服頻道", custom_id: "support_close" }],
    }],
    allowed_mentions: { users: [actor.id] },
  });
  if (ctx && ctx.waitUntil) ctx.waitUntil(welcome); else await welcome;

  return json(ephemeral(`客服頻道開好了：<#${channelId}>，點進去描述問題吧 🎧`));
}

async function handleSupportClose(interaction, env, ctx) {
  const actor = actorOf(interaction);
  const channelId = interaction.channel_id;
  // 從頻道 topic 判斷開單者
  let ownerId = "";
  const ch = await discordApi(env, "GET", `/channels/${channelId}`);
  if (ch.ok && ch.data && typeof ch.data.topic === "string") {
    const m = ch.data.topic.match(/開單者:(\d+)/);
    if (m) ownerId = m[1];
  }
  if (ownerId && ownerId !== actor.id && !hasAdmin(interaction)) {
    return json(ephemeral("只有開單者或管理員可以關閉這個客服頻道喔。"));
  }
  const close = (async () => {
    await discordApi(env, "POST", `/channels/${channelId}/messages`, {
      content: `🔒 客服頻道即將關閉，謝謝你的回報 🐾（由 <@${actor.id}> 關閉）`,
      allowed_mentions: { parse: [] },
    });
    await new Promise((r) => setTimeout(r, 5000));
    await discordApi(env, "DELETE", `/channels/${channelId}`);
  })();
  if (ctx && ctx.waitUntil) ctx.waitUntil(close);
  return json(ephemeral("好的，客服頻道 5 秒後關閉 🔒 謝謝你的回報 🐾"));
}

// ---------- 置頂訊息 /setup ----------
function setupMessage() {
  return {
    embeds: [{
      title: "🐛 回報問題・🎧 客服頻道",
      description:
        "遇到 Bug 或有建議？點「🐛 回報問題」填表單，負責人會盡快處理。\n" +
        "想私下聊？點「🎧 開客服頻道」，會幫你開一個只有你和負責人看得到的頻道。",
      color: PINK,
      footer: { text: "貓窩 meow.haowan.pro" },
    }],
    components: [{
      type: 1,
      components: [
        { type: 2, style: 1, label: "🐛 回報問題", custom_id: "report_open" },
        { type: 2, style: 2, label: "🎧 開客服頻道", custom_id: "support_open" },
      ],
    }],
    allowed_mentions: { parse: [] },
  };
}

function hasSetupButton(message) {
  for (const row of (message && message.components) || []) {
    for (const c of row.components || []) if (c.custom_id === "report_open") return true;
  }
  return false;
}

async function handleSetup(request, env) {
  const url = new URL(request.url);
  if (!env.SETUP_KEY || url.searchParams.get("key") !== env.SETUP_KEY) {
    return json({ ok: false, error: "forbidden" }, 403);
  }
  if (!env.DISCORD_BOT_TOKEN || !env.REPORT_CHANNEL_ID) {
    return json({ ok: false, error: "missing_env" }, 500);
  }
  // 防重複：頻道最近 50 則裡已有按鈕訊息就不重貼
  const recent = await discordApi(env, "GET",
    `/channels/${env.REPORT_CHANNEL_ID}/messages?limit=50`);
  if (recent.ok && Array.isArray(recent.data)) {
    const found = recent.data.find(hasSetupButton);
    if (found) return json({ ok: true, already: true, message_id: found.id });
  }
  const res = await discordApi(env, "POST",
    `/channels/${env.REPORT_CHANNEL_ID}/messages`, setupMessage());
  if (!res.ok) return json({ ok: false, error: "discord_" + res.status }, 502);
  return json({ ok: true, message_id: res.data && res.data.id });
}

// ---------- 互動入口 ----------
async function handleInteraction(request, env, ctx) {
  const bodyText = await request.text();
  const valid = await verifyDiscordSignature(request, bodyText, env.DISCORD_PUBLIC_KEY);
  if (!valid) return new Response("invalid signature", { status: 401 });
  let interaction;
  try { interaction = JSON.parse(bodyText); } catch (e) {
    return new Response("bad json", { status: 400 });
  }

  if (interaction.type === 1) return json({ type: 1 }); // PING → PONG

  const customId = (interaction.data && interaction.data.custom_id) || "";

  if (interaction.type === 3) { // 按鈕
    if (customId === "report_open") return json(reportModal());
    if (customId === "report_done") return handleReportStatus(interaction, env, true);
    if (customId === "report_doing") return handleReportStatus(interaction, env, false);
    if (customId === "support_open") return handleSupportOpen(interaction, env, ctx);
    if (customId === "support_close") return handleSupportClose(interaction, env, ctx);
    return json(ephemeral("這個按鈕我不認識，請重新整理後再試 🐾"));
  }

  if (interaction.type === 5) { // Modal 送出
    if (customId === "report_submit") return handleReportSubmit(interaction, env);
    return json(ephemeral("這個表單我不認識，請重新整理後再試 🐾"));
  }

  return json(ephemeral("不支援的互動。"));
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/interactions" && request.method === "POST") {
      return handleInteraction(request, env, ctx);
    }
    if (url.pathname === "/setup" && request.method === "GET") return handleSetup(request, env);
    if (url.pathname === "/" && request.method === "GET") {
      return json({ ok: true, service: "meow-discord-report-bot" });
    }
    return json({ ok: false, error: "not_found" }, 404);
  },
};

// 供本機測試引用
export const _test = {
  reportModal, modalValues, buildReportMessage, setupMessage, hasSetupButton,
  buildSupportChannelPayload, findExistingSupportChannel, supportTopic, ephemeral,
};
