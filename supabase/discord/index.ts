// 貓窩：遊戲等級同步 Discord 身分組（每一級一個「🐾 Lv{n} {遊戲內稱號}」身分組）
// 部署（單檔版）：Edge Functions → Deploy a new function → 名稱 discord → 只貼這一份 index.ts → Deploy
//   不需要另外新增 logic.js（邏輯已併入本檔；同目錄 logic.js 只供本機測試，改邏輯時兩邊要同步）
// Secrets 要設：DISCORD_CLIENT_ID、DISCORD_CLIENT_SECRET、DISCORD_BOT_TOKEN、DISCORD_GUILD_ID
//   （DISCORD_REDIRECT_URI 選填，預設 https://meow.haowan.pro/，要跟 Discord 後台填的一模一樣）
// 前端帶 Supabase JWT 呼叫，只能綁定/同步/解除自己。
// 例外：action="card" 供 Mac 常駐機器人呼叫（/小窩 指令查卡片），不走 JWT，
//   改帶 header x-bot-token: <Bot Token> 驗證（見下方 verifyBot/handleCard）。
import { createClient } from "npm:@supabase/supabase-js@2";

// ---- 純邏輯（原 logic.js，併入單檔方便網頁編輯器部署；logic.js 保留供本機測試，改這裡要同步那邊）----

// 親密等級換算（與 app.js lvNeed/lvOf 一致：Lv1-6 門檻 0/3/8/15/25/40，之後每級增量只多 2 條，Lv40=1842）
function lvNeed(n: number): number {
  return n <= 6 ? [0, 3, 8, 15, 25, 40][n - 1] : 40 + 20 * (n - 6) + (n - 6) * (n - 7);
}
function lvOf(h: unknown): number {
  let hearts = Math.max(0, Math.floor(Number(h) || 0));
  let n = 1;
  while (hearts >= lvNeed(n + 1) && n < 9999) n++;
  return n;
}

// 遊戲內稱號（與 app.js LV_C/LV_B/LV_S/LV_F/LV_M、lvName 一致）
const LV_TITLES: Record<string, string[]> = {
  couple: ["陌生小貓", "開始蹭蹭", "心有靈喵", "默契滿喵", "靈魂貓伴", "宇宙第一喵情侶"],
  bestie: ["剛認識的貓", "一起喝珍奶", "心有靈喵", "默契滿喵", "靈魂姊妹喵", "宇宙第一喵閨蜜"],
  solo: ["一個人的小窩", "自得其樂", "慢活小貓", "生活達人喵", "自在靈魂喵", "宇宙第一喵獨行俠"],
  family: ["剛搬進來的貓", "一起吃晚餐", "心有靈喵", "默契滿喵", "溫暖貓窩", "宇宙第一喵家庭"],
  bro: ["點頭之交喵", "一起打電動", "心有靈喵", "默契滿喵", "換帖兄弟喵", "宇宙第一喵兄弟"],
};
const LV_WHO: Record<string, string> = { couple: "情侶", bestie: "閨蜜", family: "一家人", solo: "獨行俠", bro: "兄弟" };
const validMode = (m: unknown): string => (typeof m === "string" && LV_TITLES[m] ? m : "couple");
function titleFor(n: number, mode?: unknown): string {
  n = Math.max(1, Math.floor(Number(n) || 1));
  const md = validMode(mode);
  if (n <= 6) return LV_TITLES[md][n - 1];
  return `${["銀河", "流星", "彩虹", "永恆"][n - 7] || "傳說"}喵${LV_WHO[md]}`;
}

// 已獲得稱號自由切換：選用的稱號等級（1-12 或 40）且不能高於實際等級；null＝自動用目前等級稱號
const TTL_TIERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 40];
function validTtl(v: unknown, cur?: number): number | null {
  const n = Math.floor(Number(v));
  return TTL_TIERS.includes(n) && (cur === undefined || n <= cur) ? n : null;
}
// 身分組命名：🐾 Lv{實際等級} {選用稱號}（例：Lv12 選永恆稱號→🐾 Lv12 永恆喵情侶；沒選＝目前等級稱號）
const roleName = (n: number, mode?: unknown, sel?: unknown) => `🐾 Lv${n} ${titleFor(validTtl(sel, n) || n, mode)}`;
// 辨認等級組：舊格式「🐾 Lv{n}」與新格式「🐾 Lv{n} {稱號}」都算；
// 稱號必須是圖鑑裡任一已解鎖階的真稱號（自由切換後稱號可以不是該等級的），避免誤刪管理員自建的相似名稱身分組。
function parseLvRole(name: unknown): number | null {
  const m = /^🐾 Lv(\d+)(?: (.+))?$/.exec(String(name || ""));
  if (!m) return null;
  const n = +m[1];
  if (n < 1) return null;
  if (!m[2]) return n;
  return Object.keys(LV_TITLES).some((mode) => TTL_TIERS.some((t) => titleFor(t, mode) === m[2])) ? n : null;
}

// 顏色越高等越好看：低等低調灰粉 → 櫻花粉 → 小窩粉紅 → 夢幻紫 → 金色 → 皇冠金
// 只設到 Lv40，超過 40 沿用 Lv40 的皇冠金；錨點之間 RGB 平滑內插
const COLOR_ANCHORS: [number, number][] = [
  [1, 0xB8A0A8], [5, 0xE88BB0], [10, 0xF0708D],
  [20, 0xC77DFF], [30, 0xFFD166], [40, 0xFFB703],
];
function colorForLevel(n: number): number {
  n = Math.min(40, Math.max(1, Math.floor(Number(n) || 1)));
  for (let i = 0; i < COLOR_ANCHORS.length - 1; i++) {
    const [n0, c0] = COLOR_ANCHORS[i], [n1, c1] = COLOR_ANCHORS[i + 1];
    if (n > n1) continue;
    const t = (n - n0) / (n1 - n0);
    const ch = (shift: number) => Math.round(((c0 >> shift) & 255) + (((c1 >> shift) & 255) - ((c0 >> shift) & 255)) * t);
    return (ch(16) << 16) | (ch(8) << 8) | ch(0);
  }
  return COLOR_ANCHORS[COLOR_ANCHORS.length - 1][1];
}

type GuildRole = { id: string; name: string; color?: number };

// 規劃同步：給伺服器全部身分組、成員現有身分組 id、目標等級
// 回傳 { create: 是否要建目標組, addRoleId: 要給的組 id（已建好時）,
//        removeRoleIds: 要移除的舊等級組,
//        updateColor: 目標組已存在但顏色不是新配色時 { roleId, color }，否則 null }
function planRoleSync(guildRoles: GuildRole[], memberRoleIds: string[], level: number, mode?: unknown, sel?: unknown) {
  const mine = new Set(memberRoleIds || []);
  const targetName = roleName(level, mode, sel);
  const target = (guildRoles || []).find((r) => r.name === targetName);
  // 舊格式、同級其他模式稱號、其他等級的組都要清掉，只留目標組
  const removeRoleIds = (guildRoles || [])
    .filter((r) => parseLvRole(r.name) !== null && mine.has(r.id) && (!target || r.id !== target.id))
    .map((r) => r.id);
  const wantColor = colorForLevel(level);
  return {
    create: !target,
    addRoleId: target && !mine.has(target.id) ? target.id : null,
    removeRoleIds,
    updateColor: target && target.color !== wantColor ? { roleId: target.id, color: wantColor } : null,
  };
}

// 解除綁定：移除成員身上所有等級組
function planUnlink(guildRoles: GuildRole[], memberRoleIds: string[]): string[] {
  const mine = new Set(memberRoleIds || []);
  return (guildRoles || [])
    .filter((r) => parseLvRole(r.name) !== null && mine.has(r.id))
    .map((r) => r.id);
}
// ---- 純邏輯結束 ----

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);
const CLIENT_ID = Deno.env.get("DISCORD_CLIENT_ID") || "";
const CLIENT_SECRET = Deno.env.get("DISCORD_CLIENT_SECRET") || "";
const BOT_TOKEN = Deno.env.get("DISCORD_BOT_TOKEN") || "";
const GUILD_ID = Deno.env.get("DISCORD_GUILD_ID") || "";
const REDIRECT_URI = Deno.env.get("DISCORD_REDIRECT_URI") || "https://meow.haowan.pro/";
const enabled = !!(CLIENT_ID && CLIENT_SECRET && BOT_TOKEN && GUILD_ID);

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-bot-token, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

async function discord(path: string, init: RequestInit = {}) {
  const r = await fetch("https://discord.com/api/v10" + path, {
    ...init,
    headers: { Authorization: `Bot ${BOT_TOKEN}`, "Content-Type": "application/json", ...(init.headers || {}) },
  });
  const body = r.status === 204 ? null : await r.json().catch(() => null);
  return { ok: r.ok, status: r.status, body };
}

// ---- action="card"：Mac 常駐機器人查 /小窩 卡片（不走 JWT）----
// 狀態牌對照表抄 app.js STATUSES（key → [label, emoji]）；有效性規則同 app.js statusOf。
// 這段只在 index.ts（logic.js 是等級同步純邏輯，不含卡片邏輯，不用同步）。
const STATUS_DEFS: Record<string, [string, string]> = {
  free: ["有空", "🟢"], work: ["上班中", "💼"], meeting: ["開會中", "🗣️"],
  drive: ["開車中", "🚗"], busy: ["忙碌中", "⏳"], eat: ["吃飯中", "🍙"],
  bath: ["洗澡中", "🛁"], sleep: ["睡覺中", "🌙"], charge: ["充電中", "🔋"],
  out: ["出門中", "🚶"], game: ["打遊戲", "🎮"],
};
// 整體風格＋字體（個人設定，前端同步時傳入存 discord_links.theme/font；卡片以打指令者自己的設定渲染）
const THEMES = ["cream", "strawberry", "mint", "sky", "lavender", "honey", "gameboy", "night", "mono"];
const validTheme = (t: unknown): string | null =>
  (typeof t === "string" && THEMES.includes(t) ? t : null);
const FONTS = ["pixel", "sys", "huninn", "jason", "pop"];
const validFont = (f: unknown): string | null =>
  (typeof f === "string" && FONTS.includes(f) ? f : null);
// 存主題/字體：欄位還沒加（update_124 未跑或只跑舊版）就靜默略過/退回單欄，不擋等級同步
async function savePrefs(userId: string, theme: unknown, font: unknown) {
  const patch: Record<string, string> = {};
  const t = validTheme(theme), f = validFont(font);
  if (t) patch.theme = t;
  if (f) patch.font = f;
  if (!Object.keys(patch).length) return;
  const { error } = await supabase.from("discord_links").update(patch).eq("user_id", userId);
  if (error && t && f) {
    // 其中一欄還不存在：逐欄再試，有哪欄存哪欄
    await supabase.from("discord_links").update({ theme: t }).eq("user_id", userId);
    await supabase.from("discord_links").update({ font: f }).eq("user_id", userId);
  }
}
const MODE_LABELS: Record<string, string> = {
  couple: "情侶模式", bestie: "閨蜜模式", family: "家人模式", bro: "兄弟模式", solo: "單人模式",
};

// mood state.status[uid] = { s, until, at } → { key, label, emoji } | null
// free：設定後 3 小時內有效；其他：until（或沒 until 時 at+12h）為止，
// 有 until 的過期後 3 小時 grace 內仍顯示（at+12h 的沒有 grace，與 app.js 一致）。
function statusFor(raw: unknown, now = Date.now()): { key: string; label: string; emoji: string } | null {
  const s = raw as { s?: unknown; at?: unknown; until?: unknown } | null;
  if (!s || typeof s.s !== "string" || !STATUS_DEFS[s.s]) return null;
  const GRACE = 3 * 3600e3;
  const at = Number(s.at), until = Number(s.until) || null;
  if (s.s === "free") {
    if (!Number.isFinite(at) || now - at >= GRACE) return null;
  } else {
    const end = until || (Number.isFinite(at) ? at + 12 * 3600e3 : null);
    if (!end || now > end + (until ? GRACE : 0)) return null;
  }
  const [label, emoji] = STATUS_DEFS[s.s];
  return { key: s.s, label, emoji };
}

// Bot 驗證：x-bot-token 必須等於 Secrets 的 DISCORD_BOT_TOKEN，
// 且該 token 向 Discord GET /users/@me 查到的 bot id 必須等於 DISCORD_CLIENT_ID。
// 身分驗證成功後模組層快取（同一 isolate 不再打 Discord）；失敗不快取，下次重試。
let botIdentityOk = false;
let botIdentityPromise: Promise<boolean> | null = null;
function tokenEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function verifyBot(req: Request): Promise<boolean> {
  const presented = req.headers.get("x-bot-token") || "";
  if (!BOT_TOKEN || !CLIENT_ID || !tokenEqual(presented, BOT_TOKEN)) return false;
  if (botIdentityOk) return true;
  botIdentityPromise ??= discord("/users/@me")
    .then((r) => r.ok && r.body?.id === CLIENT_ID)
    .catch(() => false);
  const ok = await botIdentityPromise;
  if (ok) botIdentityOk = true;
  else botIdentityPromise = null;
  return ok;
}

// 依 discord_id 查綁定小窩，回卡片需要的欄位（不回訊息/邀請碼/user_id，me 用 boolean）。
// enabled=false 時在 bot 驗證通過後才回 503，避免未授權者探測設定狀態；
// secrets 缺 BOT_TOKEN/CLIENT_ID 時驗證直接失敗回 401。
async function handleCard(req: Request, discordId: unknown): Promise<Response> {
  if (!(await verifyBot(req))) return json({ error: "bot_unauthorized" }, 401);
  if (!enabled) return json({ error: "not_enabled" }, 503);
  if (typeof discordId !== "string" || !/^\d+$/.test(discordId)) {
    return json({ error: "bad_discord_id" }, 400);
  }
  // theme/font 欄位還沒加（update_124 未跑或只跑舊版）時逐級退回，卡片用預設夜間主題＋像素字
  let linkR = await supabase.from("discord_links")
    .select("user_id,theme,font").eq("discord_id", discordId).maybeSingle();
  if (linkR.error) {
    linkR = await supabase.from("discord_links")
      .select("user_id,theme").eq("discord_id", discordId).maybeSingle();
  }
  if (linkR.error) {
    linkR = await supabase.from("discord_links")
      .select("user_id").eq("discord_id", discordId).maybeSingle();
  }
  const { data: link, error: linkErr } = linkR;
  if (linkErr) return json({ error: "card_failed" }, 500);
  if (!link) return json({ ok: true, linked: false });
  const { data: meRow, error: meErr } = await supabase.from("members")
    .select("couple_id").eq("user_id", link.user_id).maybeSingle();
  if (meErr) return json({ error: "card_failed" }, 500);
  // 有綁定但已不在任何小窩（離開小窩）：視同未綁定，讓機器人提示重新加入/綁定
  if (!meRow) return json({ ok: true, linked: false });

  const [membersR, statesR] = await Promise.all([
    supabase.from("members").select("name,cat,user_id,updated_at")
      .eq("couple_id", meRow.couple_id).order("created_at", { ascending: true }),
    supabase.from("game_state").select("game,state")
      .eq("couple_id", meRow.couple_id).in("game", ["moqi", "room", "mood", "pochiroom"]),
  ]);
  if (membersR.error || statesR.error) return json({ error: "card_failed" }, 500);
  const rows = statesR.data || [];
  const moqi = rows.find((r) => r.game === "moqi");
  const room = rows.find((r) => r.game === "room");
  const mood = rows.find((r) => r.game === "mood");
  const hearts = Math.max(0, Math.floor(Number(moqi?.state?.hearts) || 0));
  const level = lvOf(hearts);
  const mode = validMode(room?.state?.mode);
  const statusMap = (mood?.state?.status && typeof mood.state.status === "object")
    ? mood.state.status : {};
  const moodMap = (mood?.state?.moods && typeof mood.state.moods === "object")
    ? mood.state.moods : {};
  const hatMap = (mood?.state?.hats && typeof mood.state.hats === "object")
    ? mood.state.hats : {};
  const HAT_IDS = ["bow","beanie","crown","santa","chef","fisher","wreath","grad","wizard","frog","straw","pjcap"];
  // 帽子選擇：""＝不戴、合法 id＝戴那頂；沒選過回 null（卡片頁聖誕期間預設聖誕帽）
  const hatFor = (uid: string): string | null => {
    const h = hatMap[uid];
    return typeof h === "string" && (h === "" || HAT_IDS.includes(h)) ? h : null;
  };
  const outfitMap = (mood?.state?.outfits && typeof mood.state.outfits === "object")
    ? mood.state.outfits : {};
  const OUTFIT_IDS: Record<string, string[]> = { neck: ["scarf"], glasses: ["round"], clothes: ["sweater", "pajama", "xmas"], hat: ["xmas", "crownA", "crownB", "crownC", "crownD"], scarf: ["xmas"] };
  // 服飾選擇：{neck,glasses,clothes} 只回合法 id；沒穿回 null
  const outfitFor = (uid: string): Record<string, string> | null => {
    const o = outfitMap[uid] as Record<string, unknown> | null;
    if (!o || typeof o !== "object") return null;
    const out: Record<string, string> = {};
    for (const slot in OUTFIT_IDS) {
      const v = o[slot];
      if (typeof v === "string" && OUTFIT_IDS[slot].includes(v)) out[slot] = v;
    }
    return Object.keys(out).length ? out : null;
  };
  // 房間（pochiroom）：只回渲染需要的家具/床/牆地，床的 key 從 user_id 換成成員序號（不回 user_id）
  const pochi = rows.find((r) => r.game === "pochiroom")?.state;
  const num = (v: unknown, lo: number, hi: number): number | null => {
    const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : null;
  };
  const roomState = (() => {
    if (!pochi || typeof pochi !== "object" || pochi.v < 2) return null;
    const items: Record<string, unknown> = {};
    for (const [id, raw] of Object.entries(pochi.items || {})) {
      if (!/^[a-z0-9-]{1,30}$/.test(id) || !raw || typeof raw !== "object") continue;
      const it = raw as Record<string, unknown>, out: Record<string, unknown> = {};
      const x = num(it.x, -20, 120), y = num(it.y, -20, 120), sc = num(it.scale, 1, 2.5);
      if (x !== null) out.x = x; if (y !== null) out.y = y; if (sc !== null) out.scale = sc;
      if (it.on === 0) out.on = 0; if (it.flip) out.flip = 1;
      if (typeof it.color === "string" && /^[a-z0-9-]{1,30}$/.test(it.color)) out.color = it.color;
      items[id] = out;
    }
    const beds: Record<string, unknown> = {};
    (membersR.data || []).forEach((m, i) => {
      const raw = pochi.beds?.[m.user_id];
      if (!raw || typeof raw !== "object") return;
      const out: Record<string, unknown> = {};
      const x = num(raw.x, -20, 120), y = num(raw.y, -20, 120);
      if (x !== null) out.x = x; if (y !== null) out.y = y;
      if (typeof raw.color === "string" && /^[a-z]{1,12}$/.test(raw.color)) out.color = raw.color;
      beds[String(i)] = out;
    });
    const cfg = (pochi.room && typeof pochi.room === "object") ? pochi.room : {};
    return { v: 2, items, beds, room: {
      wall: typeof cfg.wall === "string" && /^[A-Y]$/.test(cfg.wall) ? cfg.wall : null,
      floor: typeof cfg.floor === "string" && /^[A-X]$/.test(cfg.floor) ? cfg.floor : null,
    } };
  })();
  const now = Date.now();
  const moodFor = (uid: string): string | null => {
    const m = moodMap[uid] as { m?: unknown; at?: unknown } | null;
    // 心情 36 小時過期（同 app.js moodOf）；只回 key，卡片頁自己對照表情
    return m && typeof m.m === "string" && /^[a-z]+$/.test(m.m)
      && Number.isFinite(Number(m.at)) && now - Number(m.at) < 36 * 3600e3 ? m.m : null;
  };
  return json({
    ok: true, linked: true, mode, mode_label: MODE_LABELS[mode],
    level, ttl: validTtl(room?.state?.ttl, level), title: titleFor(validTtl(room?.state?.ttl, level) || level, mode), hearts,
    // 稱號翅膀選擇（room state）：卡片截圖要跟遊戲內選的一樣
    // 打指令者自己的整體風格（沒同步過就維持原本的夜間主題）
    theme: validTheme((link as { theme?: unknown }).theme) || "night",
    font: validFont((link as { font?: unknown }).font) || "pixel",
    wing: room?.state?.wing === "devil" ? "devil" : "angel",
    wc: typeof room?.state?.wc === "string" ? room.state.wc : "gold",
    dc: typeof room?.state?.dc === "string" ? room.state.dc : "red",
    room: roomState,
    members: (membersR.data || []).map((m) => ({
      name: m.name || "", cat: m.cat || "orange",
      me: m.user_id === link.user_id,
      status: statusFor(statusMap[m.user_id], now),
      mood: moodFor(m.user_id),
      hat: hatFor(m.user_id),
      outfit: outfitFor(m.user_id),
    })),
  });
}

// 讀自己的等級與小窩模式（模式存 game_state game="room" 的 state.mode，讀不到預設情侶）
async function myInfo(uid: string): Promise<{ level: number; mode: string; ttl: number | null }> {
  const { data: m } = await supabase.from("members").select("couple_id").eq("user_id", uid).maybeSingle();
  if (!m) return { level: 1, mode: "couple", ttl: null };
  const { data: rows } = await supabase.from("game_state").select("game,state")
    .eq("couple_id", m.couple_id).in("game", ["moqi", "room"]);
  const moqi = (rows || []).find((r) => r.game === "moqi");
  const room = (rows || []).find((r) => r.game === "room");
  const level = lvOf(moqi?.state?.hearts || 0);
  return { level, mode: validMode(room?.state?.mode), ttl: validTtl(room?.state?.ttl, level) };
}

// 把某個 Discord 成員的身分組換成目前等級（建組/移除舊組/給新組）
async function syncRoles(discordId: string, level: number, mode: string, ttl?: number | null) {
  const rolesR = await discord(`/guilds/${GUILD_ID}/roles`);
  if (!rolesR.ok) return { error: "bot_roles_failed" };
  const memberR = await discord(`/guilds/${GUILD_ID}/members/${discordId}`);
  if (memberR.status === 404) return { error: "not_in_guild" };
  if (!memberR.ok) return { error: "bot_member_failed" };
  const plan = planRoleSync(rolesR.body, memberR.body.roles || [], level, mode, ttl);
  let addId = plan.addRoleId;
  if (plan.create) {
    const c = await discord(`/guilds/${GUILD_ID}/roles`, {
      method: "POST",
      body: JSON.stringify({ name: roleName(level, mode, ttl), color: colorForLevel(level), mentionable: false }),
    });
    if (!c.ok) return { error: "bot_create_role_failed" };
    addId = c.body.id;
  }
  // 目標組早就存在（舊配色建的）：顏色跟新配色不同就 PATCH 更新，只動目標等級組
  if (plan.updateColor) {
    const p = await discord(`/guilds/${GUILD_ID}/roles/${plan.updateColor.roleId}`, {
      method: "PATCH",
      body: JSON.stringify({ color: plan.updateColor.color }),
    });
    if (!p.ok) return { error: "bot_update_role_failed" };
  }
  for (const rid of plan.removeRoleIds) {
    await discord(`/guilds/${GUILD_ID}/members/${discordId}/roles/${rid}`, { method: "DELETE" });
  }
  if (addId) {
    const a = await discord(`/guilds/${GUILD_ID}/members/${discordId}/roles/${addId}`, { method: "PUT" });
    if (!a.ok) return { error: "bot_add_role_failed" };
  }
  return { ok: true };
}

async function removeAllLvRoles(discordId: string) {
  const rolesR = await discord(`/guilds/${GUILD_ID}/roles`);
  const memberR = await discord(`/guilds/${GUILD_ID}/members/${discordId}`);
  if (!rolesR.ok || !memberR.ok) return;
  for (const rid of planUnlink(rolesR.body, memberR.body.roles || [])) {
    await discord(`/guilds/${GUILD_ID}/members/${discordId}/roles/${rid}`, { method: "DELETE" });
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  // 先 parse body 分流：card 走 bot 驗證（不驗 JWT），其餘維持原 JWT 流程不變
  const body = await req.json().catch(() => ({}));
  const { action, code, discord_id, theme, font } =
    (body && typeof body === "object" ? body : {}) as
      { action?: string; code?: string; discord_id?: unknown; theme?: unknown; font?: unknown };
  if (action === "card") return handleCard(req, discord_id);

  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: { user } } = await supabase.auth.getUser(token);
  if (!user) return json({ error: "unauthorized" }, 401);

  if (action === "status") {
    const { data: link, error: linkErr } = await supabase.from("discord_links")
      .select("discord_name,last_level").eq("user_id", user.id).maybeSingle();
    // 表還沒建（update_123 未跑）要講清楚，不要假裝未綁定讓玩家一直綁失敗
    if (linkErr) return json({ enabled: false, error: "links_table_missing（跑 update_123）", linked: false, level: 1 });
    return json({ enabled, client_id: enabled ? CLIENT_ID : "", redirect_uri: REDIRECT_URI,
      linked: !!link, discord_name: link?.discord_name || "", last_level: link?.last_level ?? null,
      level: (await myInfo(user.id)).level });
  }
  if (!enabled) return json({ error: "not_enabled" }, 503);

  if (action === "link") {
    if (!code) return json({ error: "no_code" }, 400);
    const tr = await fetch("https://discord.com/api/v10/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET,
        grant_type: "authorization_code", code, redirect_uri: REDIRECT_URI }),
    });
    const tok = await tr.json().catch(() => null);
    if (!tr.ok || !tok?.access_token) {
      // 帶 Discord 回的錯誤碼方便查（invalid_grant＝code 過期/已用過、invalid_client＝Secret 錯、redirect_uri 不符等），不含任何密鑰
      const detail = String(tok?.error || tr.status).slice(0, 60);
      return json({ error: `oauth_failed:${detail}` }, 400);
    }
    const ur = await fetch("https://discord.com/api/v10/users/@me", {
      headers: { Authorization: `Bearer ${tok.access_token}` },
    });
    const du = await ur.json().catch(() => null);
    if (!ur.ok || !du?.id) return json({ error: "oauth_failed" }, 400);
    const name = du.global_name || du.username || "";
    // 這個 Discord 若綁在別的小窩帳號（換手機/重登後帳號變了最常見）：OAuth 已證明是本人，
    // 直接把綁定搬到現在登入的帳號，不要讓玩家卡在 discord_taken 無法自救。
    const { data: prev } = await supabase.from("discord_links")
      .select("user_id").eq("discord_id", du.id).maybeSingle();
    const moved = !!(prev && prev.user_id !== user.id);
    if (moved) {
      const { error: delErr } = await supabase.from("discord_links")
        .delete().eq("discord_id", du.id).neq("user_id", user.id);
      if (delErr) return json({ error: "save_failed" }, 500);
    }
    const row = { user_id: user.id, discord_id: du.id, discord_name: name, updated_at: new Date().toISOString() };
    let { error } = await supabase.from("discord_links").upsert(row, { onConflict: "user_id" });
    if (error && /duplicate|unique/i.test(error.message || "")) {
      // 保險重試：上面的 prev 查詢若沒查到（或同時有人綁），這裡直接刪掉綁在別帳號的那列再寫一次，
      // OAuth 已證明是本人，絕不讓玩家卡在 409 discord_taken。
      await supabase.from("discord_links").delete().eq("discord_id", du.id).neq("user_id", user.id);
      ({ error } = await supabase.from("discord_links").upsert(row, { onConflict: "user_id" }));
    }
    if (error) {
      if (/duplicate|unique/i.test(error.message || "")) return json({ error: "discord_taken" }, 409);
      return json({ error: "save_failed" }, 500);
    }
    await savePrefs(user.id, theme, font);
    const { level, mode, ttl } = await myInfo(user.id);
    const s = await syncRoles(du.id, level, mode, ttl);
    if (s.ok) await supabase.from("discord_links").update({ last_level: level }).eq("user_id", user.id);
    return json({ ok: true, discord_name: name, level, moved, sync_error: s.error || null });
  }

  if (action === "sync") {
    const { data: link } = await supabase.from("discord_links")
      .select("discord_id,last_level").eq("user_id", user.id).maybeSingle();
    if (!link) return json({ ok: true, linked: false });
    await savePrefs(user.id, theme, font);
    const { level, mode, ttl } = await myInfo(user.id);
    const s = await syncRoles(link.discord_id, level, mode, ttl);
    if (!s.ok) return json({ ok: false, level, sync_error: s.error });
    await supabase.from("discord_links")
      .update({ last_level: level, updated_at: new Date().toISOString() }).eq("user_id", user.id);
    return json({ ok: true, linked: true, level, changed: link.last_level !== level });
  }

  if (action === "unlink") {
    const { data: link } = await supabase.from("discord_links")
      .select("discord_id").eq("user_id", user.id).maybeSingle();
    if (link) await removeAllLvRoles(link.discord_id);
    await supabase.from("discord_links").delete().eq("user_id", user.id);
    return json({ ok: true });
  }

  return json({ error: "bad_action" }, 400);
});
