// 喵喵小窩：遊戲等級同步 Discord 身分組（每一級一個「🐾 Lv{n}」身分組）
// 部署（單檔版）：Edge Functions → Deploy a new function → 名稱 discord → 只貼這一份 index.ts → Deploy
//   不需要另外新增 logic.js（邏輯已併入本檔；同目錄 logic.js 只供本機測試，改邏輯時兩邊要同步）
// Secrets 要設：DISCORD_CLIENT_ID、DISCORD_CLIENT_SECRET、DISCORD_BOT_TOKEN、DISCORD_GUILD_ID
//   （DISCORD_REDIRECT_URI 選填，預設 https://meow.haowan.pro/，要跟 Discord 後台填的一模一樣）
// 前端帶 Supabase JWT 呼叫，只能綁定/同步/解除自己。
import { createClient } from "npm:@supabase/supabase-js@2";

// ---- 純邏輯（原 logic.js，併入單檔方便網頁編輯器部署；logic.js 保留供本機測試，改這裡要同步那邊）----

// 親密等級換算（與 app.js lvNeed/lvOf 一致：Lv1-6 門檻 0/3/8/15/25/40，之後每級多 5 條）
function lvNeed(n: number): number {
  return n <= 6 ? [0, 3, 8, 15, 25, 40][n - 1] : 40 + 15 * (n - 6) + 5 * (n - 6) * (n - 5) / 2;
}
function lvOf(h: unknown): number {
  let hearts = Math.max(0, Math.floor(Number(h) || 0));
  let n = 1;
  while (hearts >= lvNeed(n + 1) && n < 9999) n++;
  return n;
}

// 身分組命名：🐾 Lv{n}（一眼看出是小窩等級，也方便程式辨認舊等級組）
const roleName = (n: number) => `🐾 Lv${n}`;
function parseLvRole(name: unknown): number | null {
  const m = /^🐾 Lv(\d+)$/.exec(String(name || ""));
  return m ? +m[1] : null;
}

// 顏色依等級漸層：Lv1 淺粉 → 越高越紫金（簡單 HSL 換算）
function colorForLevel(n: number): number {
  const hue = (340 + Math.min(n, 60) * 4) % 360; // 粉紅往紫藍移動
  const s = 0.65, l = 0.62;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((hue / 60) % 2) - 1)), m = l - c / 2;
  const seg = Math.floor(hue / 60);
  const rgb = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][seg];
  const [r, g, b] = rgb.map((v) => Math.round((v + m) * 255));
  return (r << 16) | (g << 8) | b;
}

type GuildRole = { id: string; name: string };

// 規劃同步：給伺服器全部身分組、成員現有身分組 id、目標等級
// 回傳 { create: 是否要建目標組, addRoleId: 要給的組 id（已建好時）, removeRoleIds: 要移除的舊等級組 }
function planRoleSync(guildRoles: GuildRole[], memberRoleIds: string[], level: number) {
  const mine = new Set(memberRoleIds || []);
  const target = (guildRoles || []).find((r) => parseLvRole(r.name) === level);
  const removeRoleIds = (guildRoles || [])
    .filter((r) => { const lv = parseLvRole(r.name); return lv !== null && lv !== level && mine.has(r.id); })
    .map((r) => r.id);
  return {
    create: !target,
    addRoleId: target && !mine.has(target.id) ? target.id : null,
    removeRoleIds,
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
  "Access-Control-Allow-Headers": "content-type, apikey, authorization",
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

async function myLevel(uid: string): Promise<number> {
  const { data: m } = await supabase.from("members").select("couple_id").eq("user_id", uid).maybeSingle();
  if (!m) return 1;
  const { data: g } = await supabase.from("game_state").select("state")
    .eq("couple_id", m.couple_id).eq("game", "moqi").maybeSingle();
  return lvOf(g?.state?.hearts || 0);
}

// 把某個 Discord 成員的身分組換成目前等級（建組/移除舊組/給新組）
async function syncRoles(discordId: string, level: number) {
  const rolesR = await discord(`/guilds/${GUILD_ID}/roles`);
  if (!rolesR.ok) return { error: "bot_roles_failed" };
  const memberR = await discord(`/guilds/${GUILD_ID}/members/${discordId}`);
  if (memberR.status === 404) return { error: "not_in_guild" };
  if (!memberR.ok) return { error: "bot_member_failed" };
  const plan = planRoleSync(rolesR.body, memberR.body.roles || [], level);
  let addId = plan.addRoleId;
  if (plan.create) {
    const c = await discord(`/guilds/${GUILD_ID}/roles`, {
      method: "POST",
      body: JSON.stringify({ name: roleName(level), color: colorForLevel(level), mentionable: false }),
    });
    if (!c.ok) return { error: "bot_create_role_failed" };
    addId = c.body.id;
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
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: { user } } = await supabase.auth.getUser(token);
  if (!user) return json({ error: "unauthorized" }, 401);
  const { action, code } = await req.json().catch(() => ({}));

  if (action === "status") {
    const { data: link } = await supabase.from("discord_links")
      .select("discord_name,last_level").eq("user_id", user.id).maybeSingle();
    return json({ enabled, client_id: enabled ? CLIENT_ID : "", redirect_uri: REDIRECT_URI,
      linked: !!link, discord_name: link?.discord_name || "", last_level: link?.last_level ?? null,
      level: await myLevel(user.id) });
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
    if (!tr.ok || !tok?.access_token) return json({ error: "oauth_failed" }, 400);
    const ur = await fetch("https://discord.com/api/v10/users/@me", {
      headers: { Authorization: `Bearer ${tok.access_token}` },
    });
    const du = await ur.json().catch(() => null);
    if (!ur.ok || !du?.id) return json({ error: "oauth_failed" }, 400);
    const name = du.global_name || du.username || "";
    const { error } = await supabase.from("discord_links").upsert(
      { user_id: user.id, discord_id: du.id, discord_name: name, updated_at: new Date().toISOString() },
      { onConflict: "user_id" });
    if (error) {
      if (/duplicate|unique/i.test(error.message || "")) return json({ error: "discord_taken" }, 409);
      return json({ error: "save_failed" }, 500);
    }
    const level = await myLevel(user.id);
    const s = await syncRoles(du.id, level);
    if (s.ok) await supabase.from("discord_links").update({ last_level: level }).eq("user_id", user.id);
    return json({ ok: true, discord_name: name, level, sync_error: s.error || null });
  }

  if (action === "sync") {
    const { data: link } = await supabase.from("discord_links")
      .select("discord_id,last_level").eq("user_id", user.id).maybeSingle();
    if (!link) return json({ ok: true, linked: false });
    const level = await myLevel(user.id);
    const s = await syncRoles(link.discord_id, level);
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
