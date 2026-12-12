// 喵喵小窩：站長專用後台 API（給 admin.html 用）
// 驗證方式：請求要帶 x-admin-key，跟 Supabase Secrets 裡的 ADMIN_KEY 一樣才放行。
// 部署：Edge Functions → Deploy a new function → 名稱 admin → 貼上這份 → Deploy
// Secrets 要設：ADMIN_KEY（自己想一組長密碼，不要跟任何人說）
import { createClient } from "npm:@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-admin-key",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

async function stats() {
  const { data: couples } = await supabase.from("couples").select("id, created_at, is_owner");
  const { data: members } = await supabase.from("members").select("couple_id, updated_at");
  const { data: rooms } = await supabase.from("game_state").select("couple_id, state, updated_at").eq("game", "room");
  const week = new Date(Date.now() - 7 * 86400e3).toISOString();
  const day = new Date(Date.now() - 86400e3).toISOString();
  const { count: msgs7 } = await supabase.from("messages").select("id", { count: "exact", head: true }).gte("created_at", week);
  const { count: unread } = await supabase.from("feedback").select("id", { count: "exact", head: true }).eq("done", false);
  const modeOf = new Map((rooms || []).map((r) => [r.couple_id, r.state?.mode || "couple"]));
  const lastOf = new Map<string, number>();
  (members || []).forEach((m) => lastOf.set(m.couple_id, Math.max(lastOf.get(m.couple_id) || 0, +new Date(m.updated_at))));
  (rooms || []).forEach((r) => lastOf.set(r.couple_id, Math.max(lastOf.get(r.couple_id) || 0, +new Date(r.updated_at))));
  const list = (couples || []).filter((c) => !c.is_owner);
  const modes: Record<string, number> = {};
  list.forEach((c) => { const m = modeOf.get(c.id) || "couple"; modes[m] = (modes[m] || 0) + 1; });
  return {
    total: list.length,
    people: (members || []).filter((m) => list.some((c) => c.id === m.couple_id)).length,
    waiting: list.filter((c) => (modeOf.get(c.id) || "couple") !== "solo" && (members || []).filter((m) => m.couple_id === c.id).length < 2).length,
    modes,
    active1: list.filter((c) => (lastOf.get(c.id) || 0) > +new Date(day)).length,
    active7: list.filter((c) => (lastOf.get(c.id) || 0) > +new Date(week)).length,
    new7: list.filter((c) => +new Date(c.created_at) > +new Date(week)).length,
    idle60: list.filter((c) => (lastOf.get(c.id) || +new Date(c.created_at)) < Date.now() - 60 * 86400e3).length,
    msgs7: msgs7 || 0,
    unread: unread || 0,
  };
}

async function users() {
  const { data: couples } = await supabase.from("couples").select("id, code, created_at, is_owner, vip, allcats").order("created_at", { ascending: false });
  const { data: members } = await supabase.from("members").select("user_id, couple_id, name, cat, created_at, updated_at").order("created_at");
  const { data: rooms } = await supabase.from("game_state").select("couple_id, state").eq("game", "room");
  const modeOf = new Map((rooms || []).map((r) => [r.couple_id, r.state?.mode || "couple"]));
  const out = [];
  for (const c of couples || []) {
    const ms = (members || []).filter((m) => m.couple_id === c.id);
    const { count } = await supabase.from("messages").select("id", { count: "exact", head: true }).eq("couple_id", c.id);
    out.push({
      id: c.id, code: c.code, created_at: c.created_at, owner: !!c.is_owner, vip: !!c.vip, allcats: !!c.allcats,
      mode: modeOf.get(c.id) || "couple", msgs: count || 0,
      last_at: ms.reduce((a, m) => Math.max(a, +new Date(m.updated_at)), +new Date(c.created_at)),
      members: ms.map((m) => ({ uid: m.user_id, name: m.name, cat: m.cat, seen: m.updated_at, joined: m.created_at })),
    });
  }
  out.sort((a, b) => b.last_at - a.last_at);
  return out;
}

async function questView(uid: string) {
  const start = "2026-12-12T00:00:00+08:00";
  const { count: msg } = await supabase.from("messages").select("id", { count: "exact", head: true })
    .eq("sender", uid).in("kind", ["text", "sticker"]).gte("created_at", start);
  const { data: prog } = await supabase.from("quest2_prog").select("task").eq("user_id", uid);
  const { data: got } = await supabase.from("quest2_got").select("cat").eq("user_id", uid);
  const n = (t: string) => (prog || []).filter((p) => p.task === t).length;
  return {
    q2star: { p: Math.min(msg || 0, 50), need: 50 },
    q2rainbow: { p: Math.min(n("day"), 7), need: 7 },
    q2game: { p: Math.min(n("play"), 20), need: 20 },
    q2gold: { p: Math.min(n("save"), 5), need: 5 },
    got: (got || []).map((g) => g.cat),
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const key = Deno.env.get("ADMIN_KEY") || "";
    if (!key) return json({ error: "no_admin_key" }, 500);
    if (req.headers.get("x-admin-key") !== key) return json({ error: "bad_key" }, 401);
    const body = await req.json().catch(() => ({}));
    const a = body?.action;

    if (a === "stats") return json(await stats());
    if (a === "users") return json(await users());
    if (a === "feedback") {
      const { data } = await supabase.from("feedback")
        .select("id, name, code, body, done, reply, replied_at, thread, last_at, created_at, couple_id")
        .order("last_at", { ascending: false }).limit(200);
      return json((data || []).map((f) => ({ ...f, alive: !!f.couple_id })));
    }
    if (a === "reply") {
      const text = String(body.body || "").trim().slice(0, 500);
      if (!text) return json({ error: "empty" }, 400);
      const { data: f } = await supabase.from("feedback").select("*").eq("id", body.id).single();
      if (!f) return json({ error: "not_found" }, 404);
      const thread = [...(Array.isArray(f.thread) ? f.thread : []), { by: "a", body: text, at: new Date().toISOString() }];
      await supabase.from("feedback").update({ thread, reply: text, replied_at: new Date().toISOString(), done: true, user_seen: false, last_at: new Date().toISOString() }).eq("id", f.id);
      if (f.couple_id) {
        const { data: ms } = await supabase.from("members").select("user_id").eq("couple_id", f.couple_id);
        if ((ms || []).some((m) => m.user_id === f.user_id)) {
          const sender = (ms || []).find((m) => m.user_id !== f.user_id)?.user_id || f.user_id;
          await supabase.from("messages").insert({ couple_id: f.couple_id, sender, name: "喵喵小窩", cat: "orange", body: "📮 站長回覆了你的回報：" + text.slice(0, 200), kind: "memo" });
        }
      }
      return json({ ok: true });
    }
    if (a === "feedback_set") {
      if (body.delete) await supabase.from("feedback").delete().eq("id", body.id);
      else await supabase.from("feedback").update({ done: !!body.done }).eq("id", body.id);
      return json({ ok: true });
    }
    if (a === "delete_nest") {
      const { data: c } = await supabase.from("couples").select("is_owner").eq("id", body.id).single();
      if (c?.is_owner) return json({ error: "owner_nest" }, 400);
      await supabase.from("couples").delete().eq("id", body.id);
      return json({ ok: true });
    }
    if (a === "remove_member") {
      const { data: m } = await supabase.from("members").select("couple_id").eq("user_id", body.uid).single();
      if (!m) return json({ error: "not_found" }, 404);
      const { data: c } = await supabase.from("couples").select("is_owner").eq("id", m.couple_id).single();
      if (c?.is_owner) return json({ error: "owner_nest" }, 400);
      await supabase.from("push_subs").delete().eq("user_id", body.uid);
      await supabase.from("members").delete().eq("user_id", body.uid);
      const { count } = await supabase.from("members").select("user_id", { count: "exact", head: true }).eq("couple_id", m.couple_id);
      if (!count) await supabase.from("couples").delete().eq("id", m.couple_id);
      return json({ ok: true });
    }
    if (a === "set_flags") {
      const patch: Record<string, boolean> = {};
      if (typeof body.vip === "boolean") patch.vip = body.vip;
      if (typeof body.allcats === "boolean") patch.allcats = body.allcats;
      await supabase.from("couples").update(patch).eq("id", body.id);
      return json({ ok: true });
    }
    if (a === "grant_cat") {
      const cat = String(body.cat || "");
      const { data: m } = await supabase.from("members").select("couple_id, name").eq("user_id", body.uid).single();
      if (!m) return json({ error: "not_found" }, 404);
      if (["q2star", "q2rainbow", "q2game", "q2gold"].includes(cat)) {
        await supabase.from("quest2_got").upsert({ user_id: body.uid, cat });
        await supabase.from("gift_got").upsert({ couple_id: m.couple_id, name: m.name, k: cat, uid: body.uid });
      } else if (cat === "qn") {
        await supabase.from("quest_got").upsert({ user_id: body.uid, color: 1 });
        await supabase.from("gift_got").upsert({ couple_id: m.couple_id, name: m.name, k: "qn", uid: body.uid });
      } else if (cat === "pj") {
        await supabase.from("gift_got").upsert({ couple_id: m.couple_id, name: m.name, k: "pj", uid: body.uid });
      } else return json({ error: "bad_cat" }, 400);
      return json({ ok: true });
    }
    if (a === "quest_view") return json(await questView(String(body.uid || "")));
    return json({ error: "bad_action" }, 400);
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
