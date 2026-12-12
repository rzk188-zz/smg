// 喵喵小窩 Discord 等級同步：純邏輯（本機測試用）
// 注意：部署用的是單檔版 index.ts，邏輯已併入該檔；改這裡的邏輯時要同步 index.ts，反之亦然。
// Supabase 網頁編輯器部署時不需要貼這份，只貼 index.ts。

// 親密等級換算（與 app.js lvNeed/lvOf 一致：Lv1-6 門檻 0/3/8/15/25/40，之後每級多 5 條）
export function lvNeed(n) {
  return n <= 6 ? [0, 3, 8, 15, 25, 40][n - 1] : 40 + 15 * (n - 6) + 5 * (n - 6) * (n - 5) / 2;
}
export function lvOf(h) {
  h = Math.max(0, Math.floor(+h || 0));
  let n = 1;
  while (h >= lvNeed(n + 1) && n < 9999) n++;
  return n;
}

// 身分組命名：🐾 Lv{n}（一眼看出是小窩等級，也方便程式辨認舊等級組）
export const roleName = (n) => `🐾 Lv${n}`;
export function parseLvRole(name) {
  const m = /^🐾 Lv(\d+)$/.exec(String(name || ""));
  return m ? +m[1] : null;
}

// 顏色依等級漸層：Lv1 淺粉 → 越高越紫金（簡單 HSL 換算）
export function colorForLevel(n) {
  const hue = (340 + Math.min(n, 60) * 4) % 360; // 粉紅往紫藍移動
  const s = 0.65, l = 0.62;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((hue / 60) % 2) - 1)), m = l - c / 2;
  const seg = Math.floor(hue / 60);
  const rgb = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][seg];
  const [r, g, b] = rgb.map((v) => Math.round((v + m) * 255));
  return (r << 16) | (g << 8) | b;
}

// 規劃同步：給伺服器全部身分組、成員現有身分組 id、目標等級
// 回傳 { create: 是否要建目標組, addRoleId: 要給的組 id（已建好時）, removeRoleIds: 要移除的舊等級組 }
export function planRoleSync(guildRoles, memberRoleIds, level) {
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
export function planUnlink(guildRoles, memberRoleIds) {
  const mine = new Set(memberRoleIds || []);
  return (guildRoles || [])
    .filter((r) => parseLvRole(r.name) !== null && mine.has(r.id))
    .map((r) => r.id);
}
