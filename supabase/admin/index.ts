// 喵喵小窩：負責人專用後台 API（給 admin.html 用）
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
  "Access-Control-Allow-Headers": "content-type, x-admin-key, apikey, authorization",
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

// 親密等級換算（與 app.js lvNeed/lvOf 一致：Lv1-6 門檻 0/3/8/15/25/40，之後每級增量只多 2 條，Lv40=1842）
function lvOf(h: number) {
  const need = (n: number) => n <= 6 ? [0, 3, 8, 15, 25, 40][n - 1] : 40 + 20 * (n - 6) + (n - 6) * (n - 7);
  let n = 1; while (h >= need(n + 1) && n < 9999) n++; return n;
}

// 玩家綁定狀況：auth 使用者的信箱/Google 身分（service_role 才讀得到）
async function authMap(client: any = supabase) {
  const map = new Map<string, any>();
  try {
    for (let page = 1; page <= 20; page++) {
      const { data, error } = await client.auth.admin.listUsers({ page, perPage: 1000 });
      if (error || !data?.users?.length) break;
      for (const u of data.users) {
        const ids = u.identities || [];
        const g = ids.find((i: any) => i.provider === "google");
        map.set(u.id, {
          email: u.email || null, anon: !!u.is_anonymous,
          providers: [...new Set([...ids.map((i: any) => i.provider), ...((u.app_metadata?.providers as string[]) || [])])],
          googleEmail: (g || ((u.app_metadata?.providers as string[]) || []).includes("google"))
            ? (g?.identity_data?.email || u.user_metadata?.email || u.email || null) : null,
          lastSignIn: u.last_sign_in_at || null, created: u.created_at || null,
        });
      }
      if (data.users.length < 1000) break;
    }
  } catch (_e) { /* 讀不到就當沒綁定資訊，不擋後台 */ }
  return map;
}

// 後台解除綁定（update_200）：刪 auth identity 釋放信箱/Google，帳號與資料保留
async function unbind(client: any, uid: string, provider: string) {
  if (!/^[0-9a-f-]{36}$/i.test(uid)) return { error: "bad_uid", status: 400 };
  if (provider !== "google" && provider !== "email") return { error: "bad_provider", status: 400 };
  const { data, error } = await client.rpc("admin_unbind_identity", { p_user: uid, p_provider: provider });
  if (error) {
    const msg = String(error.message || error);
    if (/admin_unbind_identity|Could not find the function|schema cache/i.test(msg))
      return { error: "unbind_sql_missing", status: 400 };
    if (/not_bound/.test(msg)) return { error: "not_bound", status: 400 };
    if (/user_not_found/.test(msg)) return { error: "not_found", status: 404 };
    return { error: msg, status: 400 };
  }
  return { ok: true, result: data };
}

async function users() {
  const { data: couples } = await supabase.from("couples").select("id, code, created_at, is_owner, vip, allcats, rank_ok").order("created_at", { ascending: false });
  const { data: members } = await supabase.from("members").select("user_id, couple_id, name, cat, created_at, updated_at").order("created_at");
  // 已離開的玩家（update_137 member_history）：名字不要直接消失，後台標「已離開」；
  // 還沒跑 update_137 時表不存在，讀不到就當沒有，不影響其他功能。
  const { data: history } = await supabase.from("member_history").select("couple_id, user_id, name, cat, joined_at, left_at").order("left_at", { ascending: false });
  const { data: rooms } = await supabase.from("game_state").select("couple_id, state").eq("game", "room");
  const { data: pets } = await supabase.from("game_state").select("couple_id, state").eq("game", "pet");
  const { data: moqis } = await supabase.from("game_state").select("couple_id, state").eq("game", "moqi");
  const modeOf = new Map((rooms || []).map((r) => [r.couple_id, r.state?.mode || "couple"]));
  const coinsOf = new Map((pets || []).map((r) => [r.couple_id, Math.floor(+(r.state?.coins) || 0)]));
  const heartsOf = new Map((moqis || []).map((r) => [r.couple_id, Math.max(0, Math.floor(+(r.state?.hearts) || 0))]));
  const auth = await authMap();
  const out = [];
  for (const c of couples || []) {
    const ms = (members || []).filter((m) => m.couple_id === c.id);
    const { count } = await supabase.from("messages").select("id", { count: "exact", head: true }).eq("couple_id", c.id);
    out.push({
      id: c.id, code: c.code, created_at: c.created_at, owner: !!c.is_owner, vip: !!c.vip, allcats: !!c.allcats, rank_ok: !!c.rank_ok,
      mode: modeOf.get(c.id) || "couple", msgs: count || 0, coins: coinsOf.get(c.id) || 0,
      hearts: heartsOf.get(c.id) || 0, lv: lvOf(heartsOf.get(c.id) || 0),
      last_at: ms.reduce((a, m) => Math.max(a, +new Date(m.updated_at)), +new Date(c.created_at)),
      members: ms.map((m) => ({ uid: m.user_id, name: m.name, cat: m.cat, seen: m.updated_at, joined: m.created_at,
        bind: auth.get(m.user_id) || null })),
      // 已離開：同帳號或同暱稱還在小窩裡（重新加入）就不算離開；同暱稱多筆只留最近離開的那筆
      former: (() => {
        const seenNames = new Set<string>();
        return (history || [])
          .filter((h) => h.couple_id === c.id && h.name
            && !ms.some((m) => m.user_id === h.user_id || m.name === h.name))
          .filter((h) => (seenNames.has(h.name) ? false : (seenNames.add(h.name), true)))
          .map((h) => ({ uid: h.user_id, name: h.name, cat: h.cat, joined: h.joined_at, left: h.left_at }));
      })(),
    });
  }
  out.sort((a, b) => b.last_at - a.last_at);
  return out;
}


const Q2CATS = ["q2star", "q2rainbow", "q2game", "q2gold"];
async function memberOf(uid: string) {
  const { data } = await supabase.from("members").select("user_id, couple_id, name, cat, created_at, updated_at").eq("user_id", uid).single();
  return data;
}
async function grantCat(uid: string, cat: string) {
  const m = await memberOf(uid);
  if (!m) throw new Error("not_found");
  const gift = (k: string) => supabase.from("gift_got").upsert({ couple_id: m.couple_id, name: m.name, k, uid });
  if (Q2CATS.includes(cat)) { await supabase.from("quest2_got").upsert({ user_id: uid, cat }); await gift(cat); }
  else if (cat === "qn") { await supabase.from("quest_got").upsert({ user_id: uid, color: 1 }); await gift("qn"); }
  else if (cat === "pj") await gift("pj");
  else if (cat === "star") await supabase.from("survey_resp").upsert({ user_id: uid, sid: "s1", ans: {} });
  else if (/^bd[1-9]$/.test(cat)) {
    const yr = +new Date().toLocaleString("en-US", { timeZone: "Asia/Taipei", year: "numeric" });
    await supabase.from("bday_got").upsert({ user_id: uid, yr, col: +cat.slice(2) });
  } else if (/^pc([1-9]|1[0-2])$/.test(cat)) {
    await supabase.from("poorcat_got").upsert({ couple_id: m.couple_id, name: m.name, uid, col: +cat.slice(2) });
  } else throw new Error("bad_cat");
}
async function ownedCats(uid: string) {
  const m = await memberOf(uid);
  if (!m) return [];
  const out: string[] = [];
  const { data: sv } = await supabase.from("survey_resp").select("sid").eq("user_id", uid).eq("sid", "s1");
  if ((sv || []).length) out.push("star");
  const { data: gifts } = await supabase.from("gift_got").select("k").or(`uid.eq.${uid},and(couple_id.eq.${m.couple_id},name.eq.${m.name})`);
  (gifts || []).forEach((g) => { if (g.k === "pj" || g.k === "qn" || Q2CATS.includes(g.k)) out.push(g.k); });
  const { data: q2 } = await supabase.from("quest2_got").select("cat").eq("user_id", uid);
  (q2 || []).forEach((g) => out.push(g.cat));
  const { data: qn } = await supabase.from("quest_got").select("color").eq("user_id", uid);
  if ((qn || []).length) out.push("qn");
  const { data: bd } = await supabase.from("bday_got").select("col").eq("user_id", uid);
  (bd || []).forEach((b) => out.push("bd" + b.col));
  const { data: pc } = await supabase.from("poorcat_got").select("col").or(`uid.eq.${uid},and(couple_id.eq.${m.couple_id},name.eq.${m.name})`);
  (pc || []).forEach((p) => out.push("pc" + p.col));
  return [...new Set(out)];
}
async function qnView(uid: string) {
  const need: Record<string, number> = { day: 3, game: 3, play: 5, note: 1, ledger: 1, save: 1, text: 10, sticker: 1 };
  const { data: prog } = await supabase.from("quest_prog").select("task").eq("user_id", uid);
  const start = "2026-12-10T00:00:00+08:00";
  const { count: text } = await supabase.from("messages").select("id", { count: "exact", head: true }).eq("sender", uid).eq("kind", "text").gte("created_at", start);
  const { count: sticker } = await supabase.from("messages").select("id", { count: "exact", head: true }).eq("sender", uid).eq("kind", "sticker").gte("created_at", start);
  const p: Record<string, number> = {};
  for (const k of ["day", "game", "play", "note", "ledger", "save"]) p[k] = Math.min((prog || []).filter((x) => x.task === k).length, need[k]);
  p.text = Math.min(text || 0, 10); p.sticker = Math.min(sticker || 0, 1);
  const { data: got } = await supabase.from("quest_got").select("color").eq("user_id", uid);
  return { p, need, got: (got || []).length ? got![0].color : 0 };
}

async function questView(uid: string) {
  const start = "2026-12-12T00:00:00+08:00";
  const { count: msg } = await supabase.from("messages").select("id", { count: "exact", head: true })
    .eq("sender", uid).in("kind", ["text", "sticker"]).gte("created_at", start);
  const { data: prog } = await supabase.from("quest2_prog").select("task").eq("user_id", uid);
  const { data: got } = await supabase.from("quest2_got").select("cat").eq("user_id", uid);
  const n = (t: string) => (prog || []).filter((p) => p.task === t).length;
  return {
    q2star: { p: Math.min((msg || 0) + n("msgcredit"), 50), need: 50, real: Math.min(msg || 0, 50), credit: n("msgcredit") },
    q2rainbow: { p: Math.min(n("day"), 7), need: 7 },
    q2game: { p: Math.min(n("play"), 20), need: 20 },
    q2gold: { p: Math.min(n("save"), 5), need: 5 },
    q2note: { p: Math.min(n("note"), 10), need: 10 },
    got: (got || []).map((g) => g.cat),
  };
}


// 喵喵便利商店存檔（game_state game="store"，小窩共用一間店；欄位與 games/store.js norm 一致）
const STORE_PROD = ["milk", "bread", "onigiri", "drink", "pudding", "fishcan", "cake", "coffee", "xmascookie", "sakuramochi", "summersoda", "halloweencandy", "matcha", "caramel", "seaonigiri", "cheesecake"];
const STORE_FURN = ["shelf", "fridge", "bakery", "ice", "coffee", "counter", "plant", "table", "rug", "xmastree", "aquarium", "gacha", "claw", "fireplace", "wishing"];
const STORE_DECO = ["sign", "plant", "music", "neon"];
const STORE_REG = ["r1", "r2", "r3", "r4"];
const STORE_STYLES = ["japanese", "nordic", "retro", "tech", "industrial", "xmas"];
const STORE_FIXED_DECOR = ["plant", "xmastree", "aquarium", "gacha", "claw", "fireplace", "wishing"];
const STORE_STYLE_ITEMS = [...STORE_FURN.filter((t) => !STORE_FIXED_DECOR.includes(t)), "floor", "wall"]; // 主題包 10 件：8 種家具（固定造型裝飾除外）＋地板＋牆壁
const STORE_PLANTS = ["classic", "succulent", "cactus", "catgrass", "sunflower", "lavender", "pothos", "bamboo", "tulip", "monstera", "flytrap", "palm", "sakura", "pine", "orchid"];
const STORE_PLANT_COST: Record<string, number> = { classic: 0, succulent: 300, cactus: 300, catgrass: 400, sunflower: 500, lavender: 500, pothos: 500, bamboo: 500, tulip: 600, monstera: 600, flytrap: 600, palm: 700, sakura: 800, pine: 800, orchid: 900 };
function storePlantSanitize(o: any) { // 盆栽款式解鎖：只留合法款式（經典免費不用記）
  if (!o || typeof o !== "object") return {};
  return Object.fromEntries(Object.entries(o).filter(([k, v]) => v && STORE_PLANTS.includes(k) && k !== "classic").map(([k]) => [k, true]));
}
const STORE_STYLE_COST: Record<string, number> = { japanese: 4000, nordic: 4000, retro: 5000, tech: 8000, industrial: 5000, xmas: 5000 };
function storeStyleSanitize(o: any) { // 整套 furnStyles[style] 或單件 furnStyles[style:type]，只留合法鍵
  if (!o || typeof o !== "object") return {};
  return Object.fromEntries(Object.entries(o).filter(([k, v]) => {
    if (!v) return false;
    const [sty, ty] = k.split(":");
    return STORE_STYLES.includes(sty) && (ty === undefined || STORE_STYLE_ITEMS.includes(ty));
  }).map(([k]) => [k, true]));
}
// 與 games/store.js norm 一致的上限與異常合理化（2026-12-14 同步暴增事故）：
// 後台看到/存回的都先壓回經營上可能的範圍，天文數字不會再被存回去疊加。
const STORE_PRICE: Record<string, number> = { milk: 13, bread: 15, onigiri: 20, drink: 18, pudding: 25, fishcan: 32, cake: 42, coffee: 38, xmascookie: 26, sakuramochi: 28, summersoda: 24, halloweencandy: 23, matcha: 36, caramel: 44, seaonigiri: 50, cheesecake: 60 };
const STORE_PROD_LV: Record<string, number> = { milk: 1, bread: 1, onigiri: 1, drink: 2, pudding: 2, fishcan: 3, cake: 4, coffee: 5, xmascookie: 1, sakuramochi: 1, summersoda: 1, halloweencandy: 1, matcha: 2, caramel: 2, seaonigiri: 3, cheesecake: 3 };
const STORE_FURN_COST: Record<string, number> = { shelf: 800, fridge: 1500, bakery: 1800, ice: 1300, coffee: 2000, counter: 1200, plant: 400, table: 1000, rug: 500, xmastree: 1200, aquarium: 1800, gacha: 2000, claw: 3000, fireplace: 1600, wishing: 2800 };
const STORE_SHELF_PROD: Record<string, string[]> = { shelf: ["onigiri", "fishcan", "xmascookie", "halloweencandy", "seaonigiri"], fridge: ["milk", "drink", "summersoda", "matcha"], bakery: ["bread", "cake", "sakuramochi", "cheesecake"], ice: ["pudding", "caramel"], coffee: ["coffee"] };
const STORE_RECIPES = ["matcha", "caramel", "seaonigiri", "cheesecake"];
const STORE_SIGN_STYLES = ["pink", "mint", "sky", "honey", "grape", "gold"];
const STORE_ACHS = ["serve100", "serve500", "serve2000", "total10k", "total100k", "lv3", "lv5", "staff2", "reg4", "recipe4"];
function storeExtraSanitize(s: any) { // 新增系統欄位（與 games/store.js norm 一致）
  const clamp = (v: unknown, max: number) => Math.max(0, Math.min(max, Math.floor(+(v as number) || 0)));
  const bag = (o: any, ids: string[]) => Object.fromEntries(ids.filter((id) => o?.[id]).map((id) => [id, true]));
  s.regAff = Object.fromEntries(STORE_REG.map((id) => [id, clamp(s.regAff?.[id], 999)]));
  s.staffLv = { snow: Math.min(5, Math.max(1, Math.floor(+s.staffLv?.snow || 1))), flower: Math.min(5, Math.max(1, Math.floor(+s.staffLv?.flower || 1))) };
  // 店員服裝已移除；舊存檔欄位保留但不回傳、不接受後台修改
  if (s.staffOutfits && typeof s.staffOutfits !== "object") delete s.staffOutfits;
  if (s.staffOutfit && typeof s.staffOutfit !== "object") delete s.staffOutfit;
  s.recipes = bag(s.recipes, STORE_RECIPES);
  s.signName = String(s.signName || "喵喵便利商店").replace(/[<>]/g, "").trim().slice(0, 16) || "喵喵便利商店";
  s.signStyles = bag(s.signStyles, STORE_SIGN_STYLES.filter((id) => id !== "pink"));
  s.signStyle = (STORE_SIGN_STYLES.includes(s.signStyle) && (s.signStyle === "pink" || s.signStyles[s.signStyle])) ? s.signStyle : "pink";
  s.sound = { sfx: s.sound?.sfx !== false }; // 商店背景音樂已移除，舊 music 欄位清掉
  s.ach = bag(s.ach, STORE_ACHS);
  s.mainLvRewarded = Math.min(99999, Math.max(1, Math.floor(+s.mainLvRewarded || 1))); // 已領主等級獎勵到哪一級（舊存檔預設 1，進店補領）
  { // 銷售報表（與 games/store.js norm 一致）：只留合法日期/商品、最近 30 天，後台存檔不會把報表洗掉
    const sa = s.sales && typeof s.sales === "object" ? s.sales : {};
    const days: Record<string, unknown> = {};
    const parse = (k: string) => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(k); return m ? new Date(+m[1], +m[2] - 1, +m[3]).getTime() : 0; };
    for (const k of Object.keys(sa.days || {}).filter((k) => parse(k)).sort((a, b) => parse(a) - parse(b)).slice(-30)) {
      const d = sa.days[k] || {};
      days[k] = { earn: clamp(d.earn, 99999999), served: clamp(d.served, 9999999),
        items: Object.fromEntries(STORE_PROD.filter((id) => +d.items?.[id] > 0).map((id) => [id, clamp(d.items[id], 9999999)])) };
    }
    s.sales = { days,
      soldN: Object.fromEntries(STORE_PROD.filter((id) => +sa.soldN?.[id] > 0).map((id) => [id, clamp(sa.soldN[id], 9999999)])),
      soldEarn: Object.fromEntries(STORE_PROD.filter((id) => +sa.soldEarn?.[id] > 0).map((id) => [id, clamp(sa.soldEarn[id], 99999999)])) };
  }
  delete s.delivery; // 外送訂單已移除
  if (s.daily && typeof s.daily === "object") { s.daily = { ...s.daily, streak: clamp(s.daily.streak, 9999) }; delete s.daily.delivery; }
  if (s.event && typeof s.event === "object") s.event = { ...s.event, score: clamp(s.event.score, 99999999) };
  return s;
}
// 每座貨架獨立庫存 shelfStock[家具id][商品]=數量；s.shelf 為合計（與 games/store.js ensureShelfStock 一致）：
// 舊全域庫存遷移到第一座對應貨架、放不下依序下一座/回倉庫；移除貨架的貨回倉庫；合計對不上時差額套回各貨架。
function storeShelfNormalize(s: any) {
  const clamp = (v: unknown, max: number) => Math.max(0, Math.min(max, Math.floor(+(v as number) || 0)));
  const cap = 8 + (s.lv - 1) * 4;
  s.storage = { ...(s.storage || {}) };
  for (const id of STORE_PROD) s.storage[id] = clamp(s.storage[id], 9999);
  const layout = Array.isArray(s.layout) ? s.layout.filter((i: any) => i && STORE_SHELF_PROD[i.type]) : [];
  const has = !!(s.shelfStock && typeof s.shelfStock === "object" && !Array.isArray(s.shelfStock));
  const oldTotals = s.shelf && typeof s.shelf === "object" ? { ...s.shelf } : null;
  if (!has) s.shelfStock = {};
  const toStorage = (prod: string, n: number) => { if (n > 0) s.storage[prod] = Math.min(9999, s.storage[prod] + n); };
  const ids = new Set(layout.map((i: any) => String(i.id)));
  for (const id of Object.keys(s.shelfStock)) {
    const bag = s.shelfStock[id];
    if (!ids.has(id) || !bag || typeof bag !== "object") {
      if (bag && typeof bag === "object") for (const pid of STORE_PROD) toStorage(pid, clamp(bag[pid], 9999));
      delete s.shelfStock[id];
    }
  }
  for (const i of layout) {
    const id = String(i.id);
    if (!s.shelfStock[id] || typeof s.shelfStock[id] !== "object") s.shelfStock[id] = {};
    const bag = s.shelfStock[id];
    for (const pid of Object.keys(bag)) if (!STORE_SHELF_PROD[i.type].includes(pid)) { toStorage(pid, clamp(bag[pid], 9999)); delete bag[pid]; }
    for (const pid of STORE_SHELF_PROD[i.type]) bag[pid] = clamp(bag[pid], cap);
  }
  const stockOf = (itemId: string, prod: string) => +(s.shelfStock[itemId]?.[prod]) || 0;
  if (oldTotals) for (const prod of STORE_PROD) {
    const items = layout.filter((i: any) => STORE_SHELF_PROD[i.type].includes(prod));
    let delta = clamp(oldTotals[prod], 9999) - (has ? items.reduce((a: number, i: any) => a + stockOf(String(i.id), prod), 0) : 0);
    if (delta > 0) {
      for (const i of items) { if (delta <= 0) break; const put = Math.min(cap - stockOf(String(i.id), prod), delta); s.shelfStock[String(i.id)][prod] += put; delta -= put; }
      toStorage(prod, delta);
    } else if (delta < 0) {
      for (const i of items) { if (delta >= 0) break; const take = Math.min(stockOf(String(i.id), prod), -delta); s.shelfStock[String(i.id)][prod] -= take; delta += take; }
    }
  }
  s.shelf = Object.fromEntries(STORE_PROD.map((prod) => [prod,
    layout.filter((i: any) => STORE_SHELF_PROD[i.type].includes(prod)).reduce((a: number, i: any) => a + stockOf(String(i.id), prod), 0)]));
  return s;
}
const STORE_DECO_COST: Record<string, number> = { sign: 2500, plant: 4500, music: 9000, neon: 18000 };
function storeSanitize(st: any) {
  if (!st || typeof st !== "object") return st;
  const s = { ...st };
  const clamp = (v: unknown, max: number) => Math.max(0, Math.min(max, Math.floor(+(v as number) || 0)));
  const adminAuthoritative = s.adminRev && Math.abs((+s.rev || 0) - (+s.adminRev || 0)) <= 2;
  const absurd = !adminAuthoritative && ((+s.money || 0) > 9999999 || (+s.total || 0) > 99999999 || (+s.served || 0) > 9999999
    || ((+s.total || 0) > 50000 && (+s.total || 0) > (+s.served || 0) * 500 + 20000 + (+s.adminTotal || 0))
    || ((+s.money || 0) > 50000 && (+s.money || 0) > (+s.total || 0) + 50000 + (+s.adminMoney || 0))
    || STORE_PROD.some((id) => (+(s.storage?.[id]) || 0) > 99999 || (+(s.shelf?.[id]) || 0) > 999));
  s.lv = Math.min(5, Math.max(1, Math.floor(+s.lv || 1)));
  s.money = clamp(s.money, 9999999); s.total = clamp(s.total, 99999999); s.served = clamp(s.served, 9999999);
  s.shelf = { ...(s.shelf || {}) }; s.storage = { ...(s.storage || {}) };
  for (const id of STORE_PROD) { s.shelf[id] = clamp(s.shelf[id], 9999); s.storage[id] = clamp(s.storage[id], 9999); }
  if (absurd) {
    s.served = Math.min(s.served, 100000);
    const maxPrice = Math.max(...STORE_PROD.filter((id) => STORE_PROD_LV[id] <= s.lv).map((id) => STORE_PRICE[id]));
    s.total = Math.min(s.total, s.served * maxPrice * 2 + 3000);
    const invested = (Array.isArray(s.layout) ? s.layout.reduce((a: number, i: any) => a + (STORE_FURN_COST[i?.type] || 0), 0) : 0)
      + ((s.staffHire?.snow || (!s.staffHire && (+s.staff || 0) >= 1)) ? 8000 : 0)
      + ((s.staffHire?.flower || (!s.staffHire && (+s.staff || 0) >= 2)) ? 18000 : 0)
      + STORE_DECO.reduce((a, id) => a + (s.deco?.[id] ? STORE_DECO_COST[id] : 0), 0)
      + STORE_STYLES.reduce((a, id) => a + (s.furnStyles?.[id] ? STORE_STYLE_COST[id]
          : STORE_STYLE_ITEMS.filter((t) => s.furnStyles?.[id + ":" + t]).length * Math.round(STORE_STYLE_COST[id] / 10 * 1.4 / 100) * 100), 0)
      + STORE_PLANTS.reduce((a, id) => a + (s.plants?.[id] ? STORE_PLANT_COST[id] : 0), 0);
    s.money = Math.min(s.money, Math.max(1000, 3000 + (+s.adminMoney || 0) + s.total - invested));
    for (const id of STORE_PROD) s.storage[id] = Math.min(s.storage[id], 99);
  }
  s.furnStyles = storeStyleSanitize(s.furnStyles);
  s.plants = storePlantSanitize(s.plants);
  storeExtraSanitize(s);
  // 地板／牆壁目前風格；未解鎖（或已移除的風格）退回原木經典
  s.floorStyle = (s.floorStyle === "classic" || s.furnStyles[s.floorStyle] || s.furnStyles[s.floorStyle + ":floor"]) ? s.floorStyle : "classic";
  s.wallStyle = (s.wallStyle === "classic" || s.furnStyles[s.wallStyle] || s.furnStyles[s.wallStyle + ":wall"]) ? s.wallStyle : "classic";
  if (Array.isArray(s.layout)) s.layout = s.layout.map((i: any) => i && typeof i === "object"
    ? { ...i, style: STORE_FIXED_DECOR.includes(i.type) ? "classic" : ((i.style === "classic" || s.furnStyles[i.style] || s.furnStyles[i.style + ":" + i.type]) ? i.style : "classic"),
        variant: i.type === "plant" && (i.variant === "classic" || s.plants[i.variant]) ? i.variant : "classic" } : i);
  return storeShelfNormalize(s); // 每座貨架獨立庫存遷移/清理/合計重算
}
function storeView(st0: any) {
  if (!st0 || typeof st0 !== "object") return null;
  const st = storeSanitize(st0);
  const num = (v: unknown) => Math.max(0, Math.floor(+(v as number) || 0));
  const bag = (o: any) => Object.fromEntries(STORE_PROD.map((id) => [id, num(o?.[id])]));
  return {
    money: num(st.money), total: num(st.total), served: num(st.served),
    lv: Math.min(5, Math.max(1, Math.floor(+st.lv || 1))),
    staff: Math.min(2, Math.max(0, Math.floor(+st.staff || 0))),
    staffHire: st.staffHire && typeof st.staffHire === "object" ? { snow: !!st.staffHire.snow, flower: !!st.staffHire.flower } : { snow: (+st.staff || 0) >= 1, flower: (+st.staff || 0) >= 2 },
    petOn: !!st.petOn, opened: !!st.opened, paused: !!st.paused,
    shelf: bag(st.shelf), shelfStock: st.shelfStock || {}, storage: bag(st.storage),
    deco: Object.fromEntries(STORE_DECO.map((id) => [id, !!st.deco?.[id]])),
    letters: Array.isArray(st.letters) ? st.letters.filter((l: string) => ["M", "E", "O", "W"].includes(l)) : [],
    reg: Object.fromEntries(STORE_REG.map((id) => [id, num(st.reg?.[id])])),
    regDone: Object.fromEntries(STORE_REG.map((id) => [id, !!st.regDone?.[id]])),
    layout: Array.isArray(st.layout) ? st.layout.filter((i: any) => i && STORE_FURN.includes(i.type)).slice(0, 180) : [],
    furnStyles: storeStyleSanitize(st.furnStyles),
    plants: storePlantSanitize(st.plants),
    floorStyle: st.floorStyle || "classic", wallStyle: st.wallStyle || "classic",
    layoutRev: num(st.layoutRev), adminRev: num(st.adminRev),
    coinGot: num(st.coinGot), orders: Array.isArray(st.orders) ? st.orders.length : 0,
    regAff: st.regAff, staffLv: st.staffLv,
    recipes: st.recipes, signName: st.signName, signStyle: st.signStyle, signStyles: st.signStyles,
    sound: st.sound, ach: st.ach, mainLvRewarded: Math.max(1, Math.floor(+st.mainLvRewarded || 1)),
    dailyStreak: num(st.daily?.streak), eventScore: num(st.event?.score), sales: st.sales || { days: {}, soldN: {}, soldEarn: {} },
  };
}


// 喵喵地牢存檔（game_state game="dg:"+uid去橫線前16碼，每人一份、進度分開不共用；欄位與 games/dungeon.js norm 一致）
const DG_SLOTS = ["weapon", "helm", "armor", "boots", "ring", "amulet"];
const DG_SLOT_NAMES: Record<string, string[]> = {
  weapon: ["短爪刃", "獵手弓", "星塵法杖", "月牙鐮", "雷霆錘", "影爪匕首"],
  helm: ["皮帽", "鐵盔", "巫師尖帽", "夜巡兜帽", "龍鱗盔", "星冠"],
  armor: ["布衣", "皮甲", "鎖子甲", "秘銀甲", "龍鱗甲", "星辰戰袍"],
  boots: ["布鞋", "疾風靴", "影行靴", "雷紋靴", "龍行靴", "星塵長靴"],
  ring: ["銅戒", "銀戒", "翡翠戒", "紅寶戒", "星隕戒", "命運之戒"],
  amulet: ["木符", "水晶符", "月光符", "烈焰符", "星核符", "命運護符"],
};
const DG_RAR = ["普通", "魔法", "稀有", "傳奇", "神話"];
const DG_RAR_MULT = [0.70, 1.0, 1.45, 2.0, 2.45];
const DG_RAR_AFF = [0, 2, 4, 5, 5];
const DG_AFFIX: [string, number, string][] = [["atk", .55, "+"], ["hp", 3.2, "+"], ["crit", .045, "%"], ["critd", .16, "%"], ["spd", .05, "%"], ["gold", .09, "%"], ["exp", .07, "%"], ["luck", .08, "%"]];
const DG_SKILLS = ["whirl", "flame", "frost", "poison", "thunder", "moon", "meteor", "holy", "shadow", "quake", "tornado", "judge", "sakura", "bubble", "vine", "roar", "sand", "splash", "bee", "magnet", "magma", "icefield", "stormcloud", "chain", "holysword", "swamp", "mirror", "rift", "phoenix", "blackhole", "galaxy", "dragon", "voidjudge", "genesis", "rose", "ninelives"];
const DG_TITLES = ["novice", "traveler", "hunter", "collector", "scrapper", "summoner", "trainee", "famous", "supernova", "wanderer", "ghost", "rough", "sturdy", "guide", "persistent", "tamer", "adventurer", "nightmare", "strong", "boss", "lava", "social", "animallover", "veteran", "fallen", "sage", "bloodmoon", "solver", "general", "master", "realman", "dreamer", "demonhunter", "abysswalker", "voidlord", "worldend", "ascendant", "centurion","transcendent","bicentennial","gearhead","recycler","summonadept","grinder","ascend120","deepwalker","lootking","salvagemaster","summonmaster","trainmaster","ascend130","abyssconqueror","slayer500k","treasurelord","salvagelord","summonlord","trainlord","ascend180","gate4000","gate5000","genesis6000","slayer1m","treasuregod","salvagegod","summongod","traingod"];
const DG_FRAMES = ["basic", "wood", "gold", "leaf", "lava", "ice", "candy", "sakura", "ocean", "shadow", "rose", "angel", "void", "steam", "archer", "mage", "swordsman", "violet", "sunrise", "waterfall", "flame", "mythic"];
const DG_THEMES = ["original", "sakura", "star", "ocean", "emerald", "flame", "gold", "void", "angelclaw"];
const dgKey = (uid: string) => "dg:" + String(uid || "").replace(/-/g, "").slice(0, 16);
const dgNum = (v: unknown, max = 999999999) => Math.max(0, Math.min(max, Math.floor(+(v as number) || 0)));
function dgItemView(it: any) {
  if (!it || typeof it !== "object" || !DG_SLOTS.includes(it.slot)) return null;
  const rar = Math.max(0, Math.min(4, Math.floor(+it.rar || 0)));
  const kind = Math.max(0, Math.min(5, Math.floor(+it.kind || 0)));
  return { slot: it.slot, rar, kind, ilvl: Math.max(1, dgNum(it.ilvl, 999) || 1), enh: dgNum(it.enh, 999),
    base: Math.max(1, dgNum(it.base)), name: (rar ? ["", "魔力", "黃金", "傳奇", "神話"][rar] + "・" : "") + DG_SLOT_NAMES[it.slot][kind],
    aff: Array.isArray(it.aff) ? it.aff.filter((a: any) => Array.isArray(a)).slice(0, 6) : [] };
}
function dungeonView(st0: any) {
  if (!st0 || typeof st0 !== "object") return null;
  const st = st0;
  const equip: Record<string, unknown> = {};
  for (const k of DG_SLOTS) equip[k] = dgItemView(st.equip?.[k]);
  const inv = (Array.isArray(st.inv) ? st.inv : []).map(dgItemView).filter(Boolean).slice(0, 60);
  const skills: Record<string, number> = {}, skillFrag: Record<string, number> = {};
  for (const k of DG_SKILLS) { skills[k] = Math.min(10, dgNum(st.skills?.[k], 10)); skillFrag[k] = dgNum(st.skillFrag?.[k], 9999); }
  return {
    lv: Math.max(1, dgNum(st.lv, 99999) || 1), exp: dgNum(st.exp),
    gold: dgNum(st.gold, 1000000000000000), tickets: dgNum(st.tickets, 999999),
    stage: Math.min(6000, Math.max(1, dgNum(st.stage) || 1)), maxStage: Math.min(6000, Math.max(1, dgNum(st.maxStage) || dgNum(st.stage) || 1)),
    stageKills: dgNum(st.stageKills), kills: dgNum(st.kills), loot: dgNum(st.loot),
    salvage: dgNum(st.salvage), summons: dgNum(st.summons), trainCount: dgNum(st.trainCount),
    summonPity: Math.min(99, dgNum(st.summonPity, 99)),
    autoSalvage: Math.max(-1, Math.min(3, Math.floor(+st.autoSalvage ?? -1) || (st.autoSalvage === 0 ? 0 : -1))),
    skillEq: DG_SKILLS.includes(st.skillEq) ? st.skillEq : "whirl",
    skillEqs: (() => { const eqs: (string|null)[] = Array(6).fill(null);
      if (Array.isArray(st.skillEqs)) st.skillEqs.slice(0,6).forEach((k: any, i: number) => { if (DG_SKILLS.includes(k) && !eqs.includes(k)) eqs[i] = k; });
      if (!eqs.some(Boolean)) eqs[0] = DG_SKILLS.includes(st.skillEq) ? st.skillEq : "whirl";
      return eqs; })(), skills, skillFrag,
    profileTitle: DG_TITLES.includes(st.profileTitle) ? st.profileTitle : "novice",
    avatarFrame: DG_FRAMES.includes(st.avatarFrame) ? st.avatarFrame : "basic",
    weaponTheme: DG_THEMES.includes(st.weaponSkin?.theme) ? st.weaponSkin.theme : "original",
    trainLv: st.train && typeof st.train === "object" ? Object.values(st.train).reduce((a: number, v: any) => a + dgNum(v, 10000), 0) : 0,
    equip, inv, invCount: inv.length, lastSettle: dgNum(st.lastSettle, 9999999999999),
  };
}
async function dungeonRow(uid: string) {
  const m = await memberOf(uid);
  if (!m) return { m: null, row: null };
  const { data: row } = await supabase.from("game_state").select("state, version, updated_at")
    .eq("couple_id", m.couple_id).eq("game", dgKey(uid)).maybeSingle();
  return { m, row };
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
          await supabase.from("messages").insert({ couple_id: f.couple_id, sender, name: "喵喵小窩", cat: "orange", body: "📮 負責人回覆了你的回報：" + text.slice(0, 200), kind: "memo" });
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
      try { await grantCat(String(body.uid || ""), String(body.cat || "")); } catch (e) { return json({ error: String((e as Error).message || e) }, 400); }
      return json({ ok: true });
    }
    if (a === "revoke_cat") {
      const uid = String(body.uid || ""), cat = String(body.cat || "");
      const m = await memberOf(uid);
      if (!m) return json({ error: "not_found" }, 404);
      if (Q2CATS.includes(cat)) { await supabase.from("quest2_got").delete().eq("user_id", uid).eq("cat", cat); await supabase.from("gift_got").delete().eq("k", cat).or(`uid.eq.${uid},and(couple_id.eq.${m.couple_id},name.eq.${m.name})`); }
      else if (cat === "qn") { await supabase.from("quest_got").delete().eq("user_id", uid); await supabase.from("gift_got").delete().eq("k", "qn").or(`uid.eq.${uid},and(couple_id.eq.${m.couple_id},name.eq.${m.name})`); }
      else if (cat === "pj") await supabase.from("gift_got").delete().eq("k", "pj").or(`uid.eq.${uid},and(couple_id.eq.${m.couple_id},name.eq.${m.name})`);
      else if (cat === "star") await supabase.from("survey_resp").delete().eq("user_id", uid).eq("sid", "s1");
      else if (/^bd[1-9]$/.test(cat)) await supabase.from("bday_got").delete().eq("user_id", uid).eq("col", +cat.slice(2));
      else if (/^pc([1-9]|1[0-2])$/.test(cat)) await supabase.from("poorcat_got").delete().eq("col", +cat.slice(2)).or(`uid.eq.${uid},and(couple_id.eq.${m.couple_id},name.eq.${m.name})`);
      else return json({ error: "bad_cat" }, 400);
      const wearing = m.cat === cat || (cat === "qn" && /^qn[1-6]$/.test(m.cat || ""));
      if (wearing) await supabase.from("members").update({ cat: "orange" }).eq("user_id", uid);
      return json({ ok: true });
    }
    if (a === "member_detail") {
      const uid = String(body.uid || "");
      const m = await memberOf(uid);
      if (!m) return json({ error: "not_found" }, 404);
      const { data: pet } = await supabase.from("game_state").select("state").eq("couple_id", m.couple_id).eq("game", "pet").maybeSingle();
      const { data: stock } = await supabase.from("stock_acct").select("cash, trades, bail").eq("user_id", uid).maybeSingle();
      const { data: bday } = await supabase.from("user_bday").select("md").eq("user_id", uid).maybeSingle();
      const { data: storeRow } = await supabase.from("game_state").select("state").eq("couple_id", m.couple_id).eq("game", "store").maybeSingle();
      const auth = await authMap();
      return json({ member: m, bind: auth.get(uid) || null, owned: await ownedCats(uid), q2: await questView(uid), qn: await qnView(uid), coins: Math.floor(+(pet?.state?.coins) || 0),
        store: storeView(storeRow?.state),
        stock: stock ? { cash: +stock.cash, trades: stock.trades || 0, bail: stock.bail || 0 } : null,
        bday: bday?.md || "" });
    }
    if (a === "unbind") { // 解除小窩玩家信箱/Google 綁定（資料保留）
      const r: any = await unbind(supabase, String(body.uid || ""), String(body.provider || ""));
      return json(r.error ? { error: r.error } : r, r.status || 200);
    }
    if (a === "orphans") { // 非小窩成員卻綁著信箱/Google 的舊帳號（暗黑錄舊帳號佔用 Google 就在這）
      const { data: mems } = await supabase.from("members").select("user_id");
      const memberIds = new Set((mems || []).map((m: any) => m.user_id));
      const auth = await authMap();
      const { data: saves } = await supabase.from("loststorm_saves").select("user_id,updated_at");
      const { data: lads } = await supabase.from("loststorm_ladder").select("user_id,name,level");
      const saveOf = new Map((saves || []).map((r: any) => [r.user_id, r.updated_at]));
      const ladOf = new Map((lads || []).map((r: any) => [r.user_id, r]));
      const out: any[] = [];
      for (const [uid, b] of auth) {
        if (memberIds.has(uid)) continue;
        const ps = (b.providers || []).filter((x: string) => x === "google" || x === "email");
        if (!ps.length && !b.email) continue;
        out.push({ uid, bind: b, lsSave: saveOf.get(uid) || null,
          lsLadder: ladOf.get(uid) ? { name: ladOf.get(uid).name, level: ladOf.get(uid).level } : null });
      }
      out.sort((x, y) => String(y.bind.lastSignIn || "").localeCompare(String(x.bind.lastSignIn || "")));
      return json(out);
    }
    if (a === "set_member") {
      const uid = String(body.uid || "");
      const m = await memberOf(uid);
      if (!m) return json({ error: "not_found" }, 404);
      const patch: Record<string, string> = {};
      if (typeof body.name === "string") {
        const nm = body.name.trim().slice(0, 20);
        if (!nm) return json({ error: "empty_name" }, 400);
        patch.name = nm;
      }
      if (typeof body.cat === "string" && body.cat) {
        const cat = body.cat;
        const base = ["orange", "white", "calico", "black", "gray", "cow", "siamese", "tabby", "milktea", "blue", "pink", "off"];
        if (!base.includes(cat)) {
          try { await grantCat(uid, /^qn[1-6]$/.test(cat) ? "qn" : cat); } catch (e) { return json({ error: String((e as Error).message || e) }, 400); }
        }
        patch.cat = cat;
      }
      if (Object.keys(patch).length) await supabase.from("members").update(patch).eq("user_id", uid);
      const after = await memberOf(uid);
      return json({ ok: true, member: after, cat_reverted: typeof body.cat === "string" && body.cat !== "" && after?.cat !== body.cat });
    }
    if (a === "quest2_set") {
      const uid = String(body.uid || ""), task = String(body.task || "");
      const value = Math.max(0, Math.min(60, +body.value || 0));
      if (!["msg", "day", "play", "save", "note"].includes(task)) return json({ error: "bad_task" }, 400);
      if (task === "msg") {
        // 輸入的是「總數」：補登 = 總數 − 實際傳的訊息數
        const { count: real } = await supabase.from("messages").select("id", { count: "exact", head: true })
          .eq("sender", uid).in("kind", ["text", "sticker"]).gte("created_at", "2026-12-12T00:00:00+08:00");
        const credit = Math.max(0, Math.min(50, value - (real || 0)));
        await supabase.from("quest2_prog").delete().eq("user_id", uid).eq("task", "msgcredit");
        const rows = Array.from({ length: credit }, (_, i) => ({ user_id: uid, task: "msgcredit", ref: "c" + (i + 1) }));
        if (rows.length) await supabase.from("quest2_prog").insert(rows);
      } else {
        await supabase.from("quest2_prog").delete().eq("user_id", uid).eq("task", task);
        const rows = Array.from({ length: value }, (_, i) => ({ user_id: uid, task, ref: "c" + (i + 1) }));
        if (rows.length) await supabase.from("quest2_prog").insert(rows);
      }
      return json({ ok: true, q2: await questView(uid) });
    }
    if (a === "qn_set") {
      const uid = String(body.uid || ""), task = String(body.task || "");
      const need: Record<string, number> = { day: 3, game: 3, play: 5, note: 1, ledger: 1, save: 1 };
      if (!(task in need)) return json({ error: "bad_task" }, 400);
      const value = Math.max(0, Math.min(need[task], +body.value || 0));
      await supabase.from("quest_prog").delete().eq("user_id", uid).eq("task", task);
      const rows = Array.from({ length: value }, (_, i) => ({ user_id: uid, task, ref: task === "day" ? new Date(Date.now() - i * 86400e3).toLocaleDateString("sv-SE", { timeZone: "Asia/Taipei" }) : task === "game" ? "g" + (i + 1) : String(i + 1) }));
      if (rows.length) await supabase.from("quest_prog").insert(rows);
      return json({ ok: true, qn: await qnView(uid) });
    }
    if (a === "create_nest") {
      // 負責人在後台先建好小窩、產生邀請碼，玩家（或負責人自己）再用邀請碼加入。
      // 不建假 member：join_couple 會在加入時建 member，滿員判斷（家人 6 人、其他 2 人）也靠 room mode。
      const mode = ["couple", "bestie", "bro", "family", "solo"].includes(body.mode) ? body.mode : "couple";
      const vip = body.vip !== false; // 預設 VIP：還沒人加入的空小窩才不會被 cleanup_idle 清掉（需 update_117）
      const allcats = body.allcats === true;
      const CH = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // 不用 0/O/1/I/L，唸給玩家聽不會搞混
      let created: { id: string; code: string } | null = null;
      for (let t = 0; t < 20 && !created; t++) {
        const code = Array.from({ length: 6 }, () => CH[Math.floor(Math.random() * CH.length)]).join("");
        const { data, error } = await supabase.from("couples").insert({ code, vip, allcats }).select("id, code").single();
        if (!error && data) created = data;
        else if (error && !/duplicate|unique/i.test(String(error.message || error))) return json({ error: String(error.message || error) }, 400);
      }
      if (!created) return json({ error: "code_taken" }, 500);
      const { error: rerr } = await supabase.from("game_state").insert({ couple_id: created.id, game: "room", state: { mode }, version: 1, updated_at: new Date().toISOString() });
      if (rerr) { await supabase.from("couples").delete().eq("id", created.id); return json({ error: String(rerr.message || rerr) }, 400); }
      return json({ ok: true, code: created.code, couple_id: created.id, mode, vip, allcats });
    }
    if (a === "set_nest") {
      const id = String(body.id || "");
      const patch: Record<string, unknown> = {};
      if (typeof body.vip === "boolean") patch.vip = body.vip;
      if (typeof body.allcats === "boolean") patch.allcats = body.allcats;
      if (typeof body.rank_ok === "boolean") patch.rank_ok = body.rank_ok; // 負責人/VIP 小窩勾了才進排行榜（lv_rank 篩選 not (nest_vip and not rank_ok)）
      if (typeof body.code === "string" && body.code) {
        const code = body.code.trim().toUpperCase();
        if (!/^[A-Z0-9]{4,10}$/.test(code)) return json({ error: "bad_code" }, 400);
        patch.code = code;
      }
      if (Object.keys(patch).length) {
        const { error } = await supabase.from("couples").update(patch).eq("id", id);
        if (error) return json({ error: String(error.message || error) }, 400);
      }
      if (typeof body.mode === "string" && ["couple", "bestie", "bro", "family", "solo"].includes(body.mode)) {
        const { data: room } = await supabase.from("game_state").select("state").eq("couple_id", id).eq("game", "room").single();
        const state = { ...(room?.state || {}), mode: body.mode };
        await supabase.from("game_state").upsert({ couple_id: id, game: "room", state, updated_at: new Date().toISOString() }, { onConflict: "couple_id,game" });
      }
      if (body.coins !== undefined && body.coins !== null && body.coins !== "") {
        const coins = Math.max(0, Math.min(999999, Math.floor(+body.coins || 0)));
        const { data: pet } = await supabase.from("game_state").select("state, version").eq("couple_id", id).eq("game", "pet").maybeSingle();
        const state = pet ? { ...(pet.state || {}), coins } : { v: 2, cats: [], spent: 0, gift: 0, log: [], petDay: {}, playDay: {}, coins };
        await supabase.from("game_state").upsert({ couple_id: id, game: "pet", state, version: (pet?.version || 0) + 1, updated_at: new Date().toISOString() }, { onConflict: "couple_id,game" });
      }
      if (body.hearts !== undefined && body.hearts !== null && body.hearts !== "") {
        // 親密小魚乾存 game_state moqi 列 state.hearts；moqi_guard 對 service role（auth.uid() 為空）放行
        const hearts = Math.max(0, Math.min(999999, Math.floor(+body.hearts || 0)));
        const { data: moqi } = await supabase.from("game_state").select("state, version").eq("couple_id", id).eq("game", "moqi").maybeSingle();
        const state = moqi ? { ...(moqi.state || {}), hearts } : { hearts, round: 0, ans: {} };
        const { error } = await supabase.from("game_state").upsert({ couple_id: id, game: "moqi", state, version: (moqi?.version || 0) + 1, updated_at: new Date().toISOString() }, { onConflict: "couple_id,game" });
        if (error) return json({ error: String(error.message || error) }, 400);
      }
      return json({ ok: true });
    }
    if (a === "stock_set") {
      const uid = String(body.uid || "");
      const cash = Math.max(0, Math.min(999999999, +body.cash || 0));
      const { error } = await supabase.from("stock_acct").upsert({ user_id: uid, cash }, { onConflict: "user_id" });
      if (error) return json({ error: String(error.message || error) }, 400);
      return json({ ok: true, cash });
    }
    if (a === "bday_set") {
      const uid = String(body.uid || ""), md = String(body.md || "").trim();
      if (!md) { await supabase.from("user_bday").delete().eq("user_id", uid); return json({ ok: true, bday: "" }); }
      if (!/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(md)) return json({ error: "bad_bday" }, 400);
      await supabase.from("user_bday").upsert({ user_id: uid, md, set_at: new Date().toISOString() }, { onConflict: "user_id" });
      return json({ ok: true, bday: md });
    }

    if (a === "store_list") {
      // 後台獨立「便利商店」分頁：列出每個小窩的商店摘要（商店是小窩共用，不綁單一玩家）
      const { data: couples } = await supabase.from("couples").select("id, code, created_at, is_owner").order("created_at", { ascending: false });
      const { data: members } = await supabase.from("members").select("user_id, couple_id, name, updated_at").order("created_at");
      const { data: stores } = await supabase.from("game_state").select("couple_id, state, updated_at").eq("game", "store");
      const storeOf = new Map((stores || []).map((r) => [r.couple_id, r]));
      const out = (couples || []).map((c) => {
        const ms = (members || []).filter((m) => m.couple_id === c.id);
        const row = storeOf.get(c.id);
        const st: any = row?.state ? storeSanitize(row.state) : null;
        return {
          id: c.id, code: c.code, owner: !!c.is_owner,
          members: ms.map((m) => ({ uid: m.user_id, name: m.name })),
          last_at: ms.reduce((acc, m) => Math.max(acc, +new Date(m.updated_at)), +new Date(c.created_at)),
          store: st ? { money: Math.max(0, Math.floor(+st.money || 0)), lv: Math.min(5, Math.max(1, Math.floor(+st.lv || 1))),
            served: Math.max(0, Math.floor(+st.served || 0)), total: Math.max(0, Math.floor(+st.total || 0)),
            opened: !!st.opened, paused: !!st.paused, layout: Array.isArray(st.layout) ? st.layout.length : 0,
            updated_at: row.updated_at } : null,
        };
      });
      out.sort((x, y) => y.last_at - x.last_at);
      return json(out);
    }
    if (a === "store_detail") {
      const id = String(body.id || "");
      const { data: row } = await supabase.from("game_state").select("state").eq("couple_id", id).eq("game", "store").maybeSingle();
      return json({ ok: true, store: storeView(row?.state) });
    }
    if (a === "store_reset") {
      // 重置整個小窩的便利商店：清空布置與全部進度，回到空店面初始狀態（與 games/store.js resetStore / norm(null) 一致）。
      const coupleId = String(body.id || "") || (await memberOf(String(body.uid || "")))?.couple_id;
      if (!coupleId) return json({ error: "not_found" }, 404);
      const { data: row } = await supabase.from("game_state").select("state, version").eq("couple_id", coupleId).eq("game", "store").maybeSingle();
      const now = Math.max(Date.now(), (+row?.state?.rev || 0) + 1);
      const cur: any = {
        v: 1, money: 3000, total: 0, served: 0, lv: 1, staff: 0, staffHire: { snow: false, flower: false }, petOn: false,
        shelf: {}, shelfStock: {}, storage: {}, orders: [], deco: {}, reg: {}, regDone: {},
        letters: [], feverUntil: 0, lastAt: now, coinDay: "", coinGot: 0, servedMark: 0,
        layout: [], layoutRev: now, opened: false, paused: false, v2empty: 1, adminRev: now, resetRev: now, petRev: now, rev: now,
        // 操作式同步：vseq 沿存檔鏈遞增、ops 保留（重置前操作之後會被 epoch 擋下）
        vseq: (+row?.state?.vseq || 0) + 1, writer: "admin", owner: "admin",
        ops: Array.isArray(row?.state?.ops) ? row.state.ops.slice(-300) : [],
        coinGrant: null, adminMoney: 0, adminTotal: 0, mainLvRewarded: 1, sales: { days: {}, soldN: {}, soldEarn: {} }, petCat: null, furnStyles: {}, plants: {}, floorStyle: "classic", wallStyle: "classic",
      };
      // adminRev + resetRev 一起更新：玩家在線時遊戲端會即時採用重置後狀態，不會被舊存檔蓋回來
      const { error } = await supabase.from("game_state").upsert(
        { couple_id: coupleId, game: "store", state: cur, version: (row?.version || 0) + 1, updated_at: new Date().toISOString() },
        { onConflict: "couple_id,game" });
      if (error) return json({ error: String(error.message || error) }, 400);
      return json({ ok: true, store: storeView(cur) });
    }
    if (a === "store_set") {
      // 便利商店是小窩共用存檔：以小窩 id 指定（獨立分頁），或任一成員 uid 找到小窩（相容舊版）。
      const coupleId = String(body.id || "") || (await memberOf(String(body.uid || "")))?.couple_id;
      if (!coupleId) return json({ error: "not_found" }, 404);
      const { data: row } = await supabase.from("game_state").select("state, version").eq("couple_id", coupleId).eq("game", "store").maybeSingle();
      const cur: any = row?.state && typeof row.state === "object" ? storeSanitize(row.state) : {}; // 先合理化暴增存檔，後台沒改的欄位也不會把天文數字存回去
      const clamp = (v: unknown, max: number) => Math.max(0, Math.min(max, Math.floor(+(v as number) || 0)));
      if (body.money !== undefined) cur.money = clamp(body.money, 9999999);
      if (body.total !== undefined) cur.total = clamp(body.total, 99999999);
      if (body.served !== undefined) cur.served = clamp(body.served, 9999999);
      if (body.lv !== undefined) cur.lv = Math.min(5, Math.max(1, Math.floor(+body.lv || 1)));
      if (body.staffHire && typeof body.staffHire === "object") {
        cur.staffHire = { snow: !!body.staffHire.snow, flower: !!body.staffHire.flower };
        cur.staff = (cur.staffHire.snow ? 1 : 0) + (cur.staffHire.flower ? 1 : 0);
      } else if (body.staff !== undefined) {
        cur.staff = Math.min(2, Math.max(0, Math.floor(+body.staff || 0)));
        cur.staffHire = { snow: cur.staff >= 1, flower: cur.staff >= 2 };
      }
      if (typeof body.petOn === "boolean") cur.petOn = body.petOn;
      if (typeof body.opened === "boolean") cur.opened = body.opened;
      if (typeof body.paused === "boolean") cur.paused = body.paused;
      if (body.coinGot !== undefined) cur.coinGot = clamp(body.coinGot, 100000);
      if (body.shelfStock && typeof body.shelfStock === "object") { cur.shelfStock = body.shelfStock; delete cur.shelf; } // 每座獨立庫存為準，合計重算
      for (const bagName of ["shelf", "storage"] as const) {
        if (body[bagName] && typeof body[bagName] === "object") {
          cur[bagName] = { ...(cur[bagName] || {}) };
          for (const id of STORE_PROD) if (body[bagName][id] !== undefined) cur[bagName][id] = clamp(body[bagName][id], 9999);
        }
      }
      if (body.deco && typeof body.deco === "object") {
        cur.deco = { ...(cur.deco || {}) };
        for (const id of STORE_DECO) if (typeof body.deco[id] === "boolean") cur.deco[id] = body.deco[id];
      }
      if (Array.isArray(body.letters)) cur.letters = body.letters.filter((l: string) => ["M", "E", "O", "W"].includes(l));
      if (body.reg && typeof body.reg === "object") {
        cur.reg = { ...(cur.reg || {}) };
        for (const id of STORE_REG) if (body.reg[id] !== undefined) cur.reg[id] = clamp(body.reg[id], 9999);
      }
      if (body.regDone && typeof body.regDone === "object") {
        cur.regDone = { ...(cur.regDone || {}) };
        for (const id of STORE_REG) if (typeof body.regDone[id] === "boolean") cur.regDone[id] = body.regDone[id];
      }
      if (body.regAff && typeof body.regAff === "object") { cur.regAff = { ...(cur.regAff || {}) };
        for (const id of STORE_REG) if (body.regAff[id] !== undefined) cur.regAff[id] = clamp(body.regAff[id], 999); }
      if (body.staffLv && typeof body.staffLv === "object") cur.staffLv = {
        snow: Math.min(5, Math.max(1, Math.floor(+body.staffLv.snow || 1))),
        flower: Math.min(5, Math.max(1, Math.floor(+body.staffLv.flower || 1))) };
      if (body.recipes && typeof body.recipes === "object") cur.recipes = body.recipes;
      if (typeof body.signName === "string") cur.signName = body.signName;
      if (body.signStyles && typeof body.signStyles === "object") cur.signStyles = body.signStyles;
      if (typeof body.signStyle === "string") cur.signStyle = body.signStyle;
      if (body.sound && typeof body.sound === "object") cur.sound = { sfx: body.sound.sfx !== false };
      if (body.ach && typeof body.ach === "object") cur.ach = body.ach;
      if (body.mainLvRewarded !== undefined) cur.mainLvRewarded = Math.min(99999, Math.max(1, Math.floor(+body.mainLvRewarded || 1)));
      if (body.dailyStreak !== undefined) { cur.daily = { ...(cur.daily || {}), streak: clamp(body.dailyStreak, 9999) }; }
      if (body.eventScore !== undefined) { cur.event = { ...(cur.event || {}), score: clamp(body.eventScore, 99999999) }; }
      storeExtraSanitize(cur);
      if (body.furnStyles && typeof body.furnStyles === "object") cur.furnStyles = storeStyleSanitize(body.furnStyles);
      if (body.plants && typeof body.plants === "object") cur.plants = storePlantSanitize(body.plants);
      if (typeof body.floorStyle === "string") cur.floorStyle = body.floorStyle;
      if (typeof body.wallStyle === "string") cur.wallStyle = body.wallStyle;
      // 地板／牆壁風格沒解鎖就退回原木經典（與遊戲 norm 一致）
      cur.floorStyle = (cur.floorStyle === "classic" || cur.furnStyles?.[cur.floorStyle] || cur.furnStyles?.[cur.floorStyle + ":floor"]) ? cur.floorStyle : "classic";
      cur.wallStyle = (cur.wallStyle === "classic" || cur.furnStyles?.[cur.wallStyle] || cur.furnStyles?.[cur.wallStyle + ":wall"]) ? cur.wallStyle : "classic";
      if (body.clearOrders) cur.orders = [];
      if (body.layout !== undefined) {
        if (!Array.isArray(body.layout)) return json({ error: "bad_layout" }, 400);
        cur.layout = body.layout.filter((i: any) => i && STORE_FURN.includes(i.type)).slice(0, 180).map((i: any, ix: number) => ({
          id: String(i.id || "adm" + ix), type: i.type,
          x: Math.min(96, Math.max(4, +i.x || 50)), y: Math.min(97, Math.max(6, +i.y || 50)),
          r: ((+i.r || 0) % 360 + 360) % 360, sc: 1, z: Math.floor(+i.z || 0),
          style: STORE_FIXED_DECOR.includes(i.type) ? "classic" : ((i.style === "classic" || cur.furnStyles?.[i.style] || cur.furnStyles?.[i.style + ":" + i.type]) ? i.style : "classic"),
          variant: i.type === "plant" && (i.variant === "classic" || cur.plants?.[i.variant]) ? i.variant : "classic",
        }));
        cur.layoutRev = Date.now();
        // 布置被清空或少了收銀台/貨架就不能營業，跟遊戲內規則一致
        const types = cur.layout.map((i: any) => i.type);
        if (!types.includes("counter") || !types.some((x: string) => ["shelf", "fridge", "bakery", "ice", "coffee"].includes(x))) cur.opened = false;
      }
      cur.v2empty = 1; // 避免遊戲 norm 把後台設好的布置當新店清空
      cur.adminMoney = cur.money || 0; cur.adminTotal = cur.total || 0; // 後台設定值不當異常存檔修
      cur.rev = Math.max(Date.now(), (+cur.rev || 0) + 1);
      cur.adminRev = cur.rev; // 同一個時間戳：遊戲端認得這是後台有意設定，並即時採用、不被在線存檔蓋掉
      cur.vseq = (+cur.vseq || 0) + 1; cur.writer = "admin"; cur.owner = "admin"; // 操作式同步版本鏈
      if (!Array.isArray(cur.ops)) cur.ops = [];
      cur.lastAt = Date.now();
      Object.assign(cur, storeSanitize(cur)); // 布置可能已換：每座貨架庫存依新布置清理/遷移、合計重算後才存
      const { error } = await supabase.from("game_state").upsert(
        { couple_id: coupleId, game: "store", state: cur, version: (row?.version || 0) + 1, updated_at: new Date().toISOString() },
        { onConflict: "couple_id,game" });
      if (error) return json({ error: String(error.message || error) }, 400);
      return json({ ok: true, store: storeView(cur) });
    }
    // ---- 贊助（update_128）：收款方式設定＋感謝名單＋回饋發放 ----
    if (a === "sponsor_get") {
      const pay = await supabase.from("pay_methods").select("*").order("sort").order("id");
      if (pay.error) return json({ error: "need_sql128", detail: pay.error.message }, 400);
      const th = await supabase.from("thanks_notes").select("*").order("created_at", { ascending: false }).limit(500);
      const rw = await supabase.from("sponsor_rewards").select("*").order("updated_at", { ascending: false }).limit(500);
      const uids = (rw.data || []).map((r: any) => r.user_id);
      const ms = uids.length ? (await supabase.from("members").select("user_id,name,cat,couple_id").in("user_id", uids)).data || [] : [];
      const mOf = new Map(ms.map((m: any) => [m.user_id, m]));
      // 已離開的玩家名字不要消失：紀錄本身沒記暱稱的舊資料（update_135 之前），
      // 用發放限定貓時記下的 gift_got（暱稱＋小窩）補回來。
      const gs = uids.length ? (await supabase.from("gift_got").select("uid,name,couple_id,k").in("uid", uids)).data || [] : [];
      const gOf = new Map();
      for (const g of gs) if (String(g.k || "").startsWith("sp") && !gOf.has(g.uid)) gOf.set(g.uid, g);
      const nameOf = (r: any) => mOf.get(r.user_id)?.name || r.name || gOf.get(r.user_id)?.name
        || (rw.data || []).find((x: any) => x.user_id === r.user_id && x.name)?.name || "未知暱稱";
      // 列表要顯示小窩代碼，避免同暱稱分不清是誰：優先用紀錄上的 couple_id（update_135），
      // 沒有就用目前成員所在小窩或 gift_got 記的小窩；已離開的紀錄也查得到代碼。
      const cidOf = (r: any) => r.couple_id || mOf.get(r.user_id)?.couple_id || gOf.get(r.user_id)?.couple_id || null;
      const cids = [...new Set((rw.data || []).map(cidOf).filter(Boolean))];
      const cs = cids.length ? (await supabase.from("couples").select("id,code").in("id", cids)).data || [] : [];
      const codeOf = new Map(cs.map((c: any) => [c.id, c.code]));
      return json({ pay: pay.data || [], thanks: th.data || [],
        // left=true 表示玩家已離開小窩：名字照常顯示，後台在名字後標「已離開」，整列不消失
        rewards: (rw.data || []).map((r: any) => ({ ...r, code: codeOf.get(cidOf(r)) || null, name: nameOf(r), left: !mOf.has(r.user_id), cat: mOf.get(r.user_id)?.cat || "orange" })) });
    }
    if (a === "sponsor_pay_save") {
      const label = String(body.label || "").trim().slice(0, 12);
      const qr = String(body.qr || "").trim().slice(0, 1000);
      const url = String(body.url || "").trim().slice(0, 500);
      const note = String(body.note || "").trim().slice(0, 500);
      if (!label || (!qr && !url && !note)) return json({ error: "empty" }, 400);
      if (url && !url.startsWith("https://")) return json({ error: "bad_url" }, 400);
      const row = { label, qr, url, note, is_on: body.on !== false, sort: Math.floor(+body.sort || 0), updated_at: new Date().toISOString() };
      const q = body.id ? supabase.from("pay_methods").update(row).eq("id", body.id).select("id").single()
                        : supabase.from("pay_methods").insert(row).select("id").single();
      const { data, error } = await q;
      if (error) return json({ error: String(error.message || error) }, 400);
      return json({ ok: true, id: data.id });
    }
    if (a === "sponsor_pay_delete") {
      const { error } = await supabase.from("pay_methods").delete().eq("id", body.id);
      if (error) return json({ error: String(error.message || error) }, 400);
      return json({ ok: true });
    }
    if (a === "sponsor_grant") {
      // 用邀請碼＋暱稱找玩家（跟限定小貓補發同方式），或直接給 uid
      let m: any = null;
      if (body.uid) m = await memberOf(String(body.uid));
      else {
        const { data: c } = await supabase.from("couples").select("id").eq("code", String(body.code || "").trim().toUpperCase()).single();
        if (c) { const { data } = await supabase.from("members").select("user_id,couple_id,name,cat").eq("couple_id", c.id).eq("name", String(body.name || "").trim()).single(); m = data; }
      }
      if (!m) return json({ error: "not_found" }, 404);
      const tier = Math.min(3, Math.max(1, Math.floor(+body.tier || 1)));
      const amount = Math.max(0, Math.floor(+body.amount || [0, 99, 299, 599][tier]));
      // 累積擁有：贊助頁各級距回饋獨立（599 不含 299／99），但分次發放的級距全部保留、不互相覆蓋
      // （update_132 起主鍵 (user_id, tier)；update_135 起多記 couple_id＋name，離開再重新加入自動接回）
      const { error } = await supabase.from("sponsor_rewards").upsert(
        { user_id: m.user_id, tier, amount, couple_id: m.couple_id, name: m.name, note: String(body.note || "").slice(0, 100), updated_at: new Date().toISOString() },
        { onConflict: "user_id,tier" });
      if (error) return json({ error: "need_sql135", detail: error.message }, 400);
      // 只新增這一級的限定貓，不清掉之前發過的（299 銀河披風喵、99 徽章等都保留）
      // 限定貓也記進 gift_got（後台限定小貓查詢看得到、換小窩保留）
      if (tier === 2) await supabase.from("gift_got").upsert({ couple_id: m.couple_id, name: m.name, k: "spGalaxy", uid: m.user_id });
      if (tier === 3) for (const k of ["spPh1","spPh2","spPh3","spPh4","spPh5","spPh6"]) await supabase.from("gift_got").upsert({ couple_id: m.couple_id, name: m.name, k, uid: m.user_id });
      // 贊助名單只由負責人在後台手動新增（sponsor_thanks_save）；發放回饋不自動上名單。
      // 發放後通知玩家：手機推播只送本人（push 函式指定玩家分支）；
      // 沒開推播也沒關係，玩家下次打開小窩會跳站內通知。通知失敗不影響發放。
      let notified: number | null = null;
      try {
        const tierName = ["", "🐟 小魚乾支持者（支持者徽章）", "🌌 銀河守護者（銀河披風喵）", "🔥 鳳凰守護者（鳳凰喵六款）"][tier];
        const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
        const r = await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/push`, {
          method: "POST",
          headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}` },
          body: JSON.stringify({ notify: {
            user_id: m.user_id,
            title: "🎁 贊助回饋已發放",
            body: `${m.name}，謝謝你支持喵喵小窩！${tierName}已經到你的小窩了，打開看看 💖`,
            tag: "meow-sponsor",
            url: "./#home",
          } }),
        });
        const j = await r.json().catch(() => null);
        if (j && typeof j.ok === "number") notified = j.ok;
      } catch (e) { /* push 還沒部署新版或暫時失敗：站內通知仍會跳 */ }
      return json({ ok: true, name: m.name, tier, amount, notified });
    }
    if (a === "sponsor_revoke") {
      // 只收回指定的那一級（body.tier）；沒給 tier 才全收（舊版相容）。其他級距保留不動
      const uid = String(body.uid || "");
      const tier = Math.floor(+body.tier || 0);
      let q = supabase.from("sponsor_rewards").delete().eq("user_id", uid);
      if (tier >= 1 && tier <= 3) q = q.eq("tier", tier);
      const { error } = await q;
      if (error) return json({ error: String(error.message || error) }, 400);
      const cats = tier === 2 ? ["spGalaxy"] : tier === 3 ? ["spPh1", "spPh2", "spPh3", "spPh4", "spPh5", "spPh6"]
        : tier === 1 ? [] : ["spSakura", "spGalaxy", "spCrown", "spPh1", "spPh2", "spPh3", "spPh4", "spPh5", "spPh6"];
      if (cats.length) await supabase.from("gift_got").delete().eq("uid", uid).in("k", cats);
      return json({ ok: true, tier: tier || null });
    }
    if (a === "sponsor_thanks_save") {
      const name = String(body.name || "").trim().slice(0, 12) || "匿名喵友";
      const row = { name, wish: String(body.wish || "").slice(0, 30), reply: String(body.reply || "").slice(0, 30), updated_at: new Date().toISOString() };
      const q = body.id ? supabase.from("thanks_notes").update(row).eq("id", body.id) : supabase.from("thanks_notes").insert(row);
      const { error } = await q;
      if (error) return json({ error: String(error.message || error) }, 400);
      return json({ ok: true });
    }
    if (a === "sponsor_thanks_delete") {
      const { error } = await supabase.from("thanks_notes").delete().eq("id", body.id);
      if (error) return json({ error: String(error.message || error) }, 400);
      return json({ ok: true });
    }

    // ---- 喵喵地牢（後台專屬區域）：每位玩家各自一份進度，列表／編輯／發裝備／重置 ----
    if (a === "dungeon_list") {
      const { data: couples } = await supabase.from("couples").select("id, code, is_owner");
      const { data: members } = await supabase.from("members").select("user_id, couple_id, name, cat, updated_at").order("created_at");
      const { data: rows } = await supabase.from("game_state").select("couple_id, game, state, updated_at").like("game", "dg:%");
      const cOf = new Map((couples || []).map((c) => [c.id, c]));
      const rowOf = new Map((rows || []).map((r) => [r.couple_id + "|" + r.game, r]));
      const out = (members || []).map((m) => {
        const row = rowOf.get(m.couple_id + "|" + dgKey(m.user_id));
        const d: any = row ? dungeonView(row.state) : null;
        return { uid: m.user_id, name: m.name, cat: m.cat, code: cOf.get(m.couple_id)?.code || "",
          owner: !!cOf.get(m.couple_id)?.is_owner, seen: m.updated_at,
          dungeon: d ? { lv: d.lv, stage: d.stage, maxStage: d.maxStage, gold: d.gold, tickets: d.tickets,
            kills: d.kills, invCount: d.invCount, updated_at: row.updated_at } : null };
      });
      out.sort((x, y) => (+!!y.dungeon - +!!x.dungeon) || ((y.dungeon?.maxStage || 0) - (x.dungeon?.maxStage || 0)) || (+new Date(y.seen) - +new Date(x.seen)));
      return json(out);
    }
    if (a === "dungeon_detail") {
      const uid = String(body.uid || "");
      const { m, row } = await dungeonRow(uid);
      if (!m) return json({ error: "not_found" }, 404);
      return json({ ok: true, member: { uid, name: m.name, cat: m.cat }, dungeon: dungeonView(row?.state), updated_at: row?.updated_at || null });
    }
    if (a === "dungeon_set") {
      const uid = String(body.uid || "");
      const { m, row } = await dungeonRow(uid);
      if (!m) return json({ error: "not_found" }, 404);
      const cur: any = row?.state && typeof row.state === "object" ? { ...row.state } : { v: 7, tickets: 10, skills: { whirl: 1 }, skillEq: "whirl" };
      const setNum = (k: string, max = 999999999) => { if (body[k] !== undefined) cur[k] = dgNum(body[k], max); };
      if (body.lv !== undefined) cur.lv = Math.max(1, dgNum(body.lv, 99999) || 1);
      setNum("exp"); setNum("gold", 1000000000000000); setNum("tickets", 999999); setNum("stageKills");
      setNum("kills"); setNum("loot"); setNum("salvage"); setNum("summons"); setNum("trainCount");
      if (body.summonPity !== undefined) cur.summonPity = Math.min(99, dgNum(body.summonPity, 99));
      if (body.stage !== undefined) cur.stage = Math.min(6000, Math.max(1, dgNum(body.stage) || 1));
      if (body.maxStage !== undefined) cur.maxStage = Math.min(6000, Math.max(1, dgNum(body.maxStage) || 1));
      cur.stage = Math.min(6000, Math.max(1, dgNum(cur.stage) || 1));
      cur.maxStage = Math.min(6000, Math.max(cur.stage, dgNum(cur.maxStage) || cur.stage));
      cur.zone = Math.max(1, Math.ceil(cur.stage / 20)); // 與遊戲 effOf 近似，進遊戲 norm 會重算
      if (body.autoSalvage !== undefined) cur.autoSalvage = Math.max(-1, Math.min(3, Math.floor(+body.autoSalvage)));
      if (DG_TITLES.includes(body.profileTitle)) cur.profileTitle = body.profileTitle;
      if (DG_FRAMES.includes(body.avatarFrame)) cur.avatarFrame = body.avatarFrame;
      if (DG_THEMES.includes(body.weaponTheme)) cur.weaponSkin = { theme: body.weaponTheme };
      if (body.skills && typeof body.skills === "object") {
        cur.skills = { ...(cur.skills || {}) };
        for (const k of DG_SKILLS) if (body.skills[k] !== undefined) {
          const v = Math.min(10, dgNum(body.skills[k], 10));
          if (v > 0) cur.skills[k] = v; else delete cur.skills[k];
        }
        if (!Object.keys(cur.skills).length) cur.skills = { whirl: 1 };
      }
      if (body.skillFrag && typeof body.skillFrag === "object") {
        cur.skillFrag = { ...(cur.skillFrag || {}) };
        for (const k of DG_SKILLS) if (body.skillFrag[k] !== undefined) {
          const v = dgNum(body.skillFrag[k], 9999);
          if (v > 0) cur.skillFrag[k] = v; else delete cur.skillFrag[k];
        }
      }
      if (Array.isArray(body.skillEqs)) { // 多技能欄位：6欄、null=空、不可重複、只能裝已擁有技能
        const eqs: (string|null)[] = Array(6).fill(null);
        body.skillEqs.slice(0,6).forEach((k: any, i: number) => { if (DG_SKILLS.includes(k) && (cur.skills?.[k] || 0) > 0 && !eqs.includes(k)) eqs[i] = k; });
        if (!eqs.some(Boolean)) eqs[0] = Object.keys(cur.skills || { whirl: 1 })[0] || "whirl";
        cur.skillEqs = eqs; cur.skillEq = eqs.find(Boolean);
      } else if (DG_SKILLS.includes(body.skillEq) && (cur.skills?.[body.skillEq] || 0) > 0) cur.skillEq = body.skillEq;
      if (!(cur.skills?.[cur.skillEq] > 0)) cur.skillEq = Object.keys(cur.skills || { whirl: 1 })[0] || "whirl";
      if (!Array.isArray(cur.skillEqs) || !cur.skillEqs.some((k: any) => k && (cur.skills?.[k] || 0) > 0)) cur.skillEqs = [cur.skillEq, null, null, null, null, null];
      if (body.clearInv) cur.inv = [];
      if (body.clearEquip) cur.equip = {};
      if (body.clearTrain) { cur.train = {}; cur.trainCount = 0; }
      if (body.giveItem && typeof body.giveItem === "object") {
        const g = body.giveItem;
        const slot = DG_SLOTS.includes(g.slot) ? g.slot : "weapon";
        const rar = Math.max(0, Math.min(4, Math.floor(+g.rar || 0)));
        const ilvl = Math.max(1, Math.min(999, dgNum(g.ilvl, 999) || dgNum(cur.lv, 200) || 1));
        const kind = Math.max(0, Math.min(5, Math.floor(+g.kind || 0)));
        cur.inv = Array.isArray(cur.inv) ? cur.inv : [];
        if (cur.inv.length >= 60 + 30*Math.min(5, Math.floor(Math.max(1,cur.lv|0)/100))) return json({ error: "inv_full" }, 400); // 背包容量依等級 60/90/120/150/180/210
        const baseRaw = slot === "weapon" ? 4 + Math.pow(ilvl, 1.32) * 1.9 : 8 + Math.pow(ilvl, 1.30) * 3.4;
        const pool = DG_AFFIX.slice(), aff: [string, number][] = [];
        for (let i = 0; i < DG_RAR_AFF[rar] && pool.length; i++) {
          const x = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
          const v = (x[0] === "atk" || x[0] === "hp")
            ? x[1] * ilvl * DG_RAR_MULT[rar] * (.92 + Math.random() * .16) // +攻擊／+生命乘階級倍率、隨機±8%
            : x[1] * ilvl * (.7 + Math.random() * .6);
          aff.push([x[0], x[2] === "%" ? +v.toFixed(1) : Math.max(1, Math.round(v))]);
        }
        const item = { id: "adm" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36),
          slot, rar, ilvl, kind, enh: 0, base: Math.max(1, Math.round(baseRaw * DG_RAR_MULT[rar])), aff, seed: Math.floor(Math.random() * 1e9) };
        cur.inv.push(item);
        cur.dex = cur.dex && typeof cur.dex === "object" ? cur.dex : { mon: {}, skill: {}, equip: {} };
        cur.dex.equip = cur.dex.equip && typeof cur.dex.equip === "object" ? cur.dex.equip : {};
        const dk = slot + ":" + kind;
        cur.dex.equip[dk] = (Math.floor(+cur.dex.equip[dk] || 0) & 31) | (1 << rar);
      }
      const { error } = await supabase.from("game_state").upsert(
        { couple_id: m.couple_id, game: dgKey(uid), state: cur, version: (row?.version || 0) + 1, updated_at: new Date().toISOString() },
        { onConflict: "couple_id,game" });
      if (error) return json({ error: String(error.message || error) }, 400);
      return json({ ok: true, dungeon: dungeonView(cur) });
    }
    if (a === "dungeon_reset") {
      const uid = String(body.uid || "");
      const { m } = await dungeonRow(uid);
      if (!m) return json({ error: "not_found" }, 404);
      // 刪掉這位玩家的地牢存檔（含舊長 key），下次進地牢從第 1 關重新開始、開局 10 張召喚券
      await supabase.from("game_state").delete().eq("couple_id", m.couple_id).in("game", [dgKey(uid), "dungeon:" + uid]);
      return json({ ok: true });
    }
    // ---- 喵喵暗黑錄後台專區 ----
    // 暗黑錄帳號跟小窩完全分開：設定 LS_SUPABASE_URL＋LS_SERVICE_ROLE_KEY
    // （暗黑錄專用專案的 service_role，只放 Secrets）就讀那邊；
    // 還沒設定時先讀小窩專案裡現有的存檔/天梯（舊帳號搬移前都在這）。
    const lsClient = () => {
      const url = Deno.env.get("LS_SUPABASE_URL"), key = Deno.env.get("LS_SERVICE_ROLE_KEY");
      return url && key ? { c: createClient(url, key), separate: true } : { c: supabase, separate: false };
    };
    if (a === "ls_list" || a === "ls_detail" || a === "ls_reset" || a === "ls_ladder_set" || a === "ls_unbind") {
      const { c, separate } = lsClient();
      if (a === "ls_list") {
        const auth = await authMap(c);
        const { data: saves } = await c.from("loststorm_saves").select("user_id, updated_at, data");
        const { data: lad } = await c.from("loststorm_ladder").select("*").order("level", { ascending: false });
        const ladOf = new Map((lad || []).map((r: any) => [r.user_id, r]));
        const ids = new Set<string>([...auth.keys(),
          ...(saves || []).map((r: any) => r.user_id), ...(lad || []).map((r: any) => r.user_id)]);
        // 存檔 data 是 { at, keys: { localStorage 快照 } }，角色槽在 keys 裡
        // （以前少讀一層 keys，後台永遠「未取名/無角色紀錄」）。
        const charsOf = (data: any) => {
          try { const k = data?.keys || data || {};
            const ch = JSON.parse(k["the-lost-storm.characters.v1"] || "null");
            const slots = (ch?.slots || []).filter((x: any) => x && x.name)
              .sort((a: any, b: any) => (b.key === ch.active ? 1 : 0) - (a.key === ch.active ? 1 : 0))
              .map((x: any) => ({ name: x.name, level: x.level || 1, hero: x.hero || null }));
            const hn = String(k["lost-storm.hero-name"] || "").trim();
            if (!slots.length && hn) slots.push({ name: hn, level: 1, hero: null });
            return slots; } catch (_e) { return []; }
        };
        const saveOf = new Map((saves || []).map((r: any) => [r.user_id, r]));
        const list = [...ids].map((uid) => {
          const sv: any = saveOf.get(uid), ld: any = ladOf.get(uid);
          const chars = sv ? charsOf(sv.data) : [];
          return { uid, bind: auth.get(uid) || null, name: chars[0]?.name || ld?.name || null,
            saveAt: sv?.updated_at || null, chars,
            ladder: ld ? { name: ld.name, hero: ld.hero, level: ld.level, damage: ld.damage || 0,
              life: ld.life || 0, played_ms: ld.played_ms || 0, kills: ld.kills || 0,
              deaths: ld.deaths || 0, updated_at: ld.updated_at } : null };
        }).filter((x) => x.saveAt || x.ladder || (x.bind && !x.bind.anon));
        list.sort((x, y) => (y.ladder?.level || 0) - (x.ladder?.level || 0));
        return json({ ok: true, separate, list });
      }
      const uid = String(body.uid || "");
      if (!/^[0-9a-f-]{36}$/i.test(uid)) return json({ error: "bad_uid" }, 400);
      if (a === "ls_detail") {
        const auth = await authMap(c);
        const { data: sv } = await c.from("loststorm_saves").select("data, updated_at").eq("user_id", uid).maybeSingle();
        const { data: ld } = await c.from("loststorm_ladder").select("*").eq("user_id", uid).maybeSingle();
        const k: any = sv?.data?.keys || sv?.data || {};
        let chars: any[] = [];
        try { const ch = JSON.parse(k["the-lost-storm.characters.v1"] || "null");
          chars = (ch?.slots || []).filter((x: any) => x && x.name)
            .sort((a: any, b: any) => (b.key === ch.active ? 1 : 0) - (a.key === ch.active ? 1 : 0))
            .map((x: any) => ({ name: x.name, level: x.level || 1, hero: x.hero || null }));
          const hn = String(k["lost-storm.hero-name"] || "").trim();
          if (!chars.length && hn) chars.push({ name: hn, level: 1, hero: null });
        } catch (_e) {}
        return json({ ok: true, separate, uid, bind: auth.get(uid) || null,
          name: chars[0]?.name || ld?.name || null, chars,
          ladder: ld || null, saveAt: sv?.updated_at || null,
          saveKeys: sv?.data ? Object.keys(sv.data) : [] });
      }
      if (a === "ls_unbind") { // 解除暗黑錄帳號信箱/Google 綁定（存檔/天梯保留，小窩不受影響）
        const r: any = await unbind(c, uid, String(body.provider || ""));
        return json(r.error ? { error: r.error } : { ...r, separate }, r.status || 200);
      }
      if (a === "ls_reset") { // 重置暗黑錄存檔＋天梯（帳號本身保留）
        await c.from("loststorm_saves").delete().eq("user_id", uid);
        await c.from("loststorm_ladder").delete().eq("user_id", uid);
        return json({ ok: true });
      }
      if (a === "ls_ladder_set") {
        const level = Math.max(1, Math.min(999, Math.floor(+body.level || 1)));
        const name = String(body.name || "喵友").slice(0, 40);
        const { error } = await c.from("loststorm_ladder").upsert(
          { user_id: uid, name, level, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
        if (error) return json({ error: String(error.message || error) }, 400);
        return json({ ok: true });
      }
    }
    if (a === "quest_view") return json(await questView(String(body.uid || "")));
    return json({ error: "bad_action" }, 400);
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
