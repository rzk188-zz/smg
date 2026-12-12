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

// 遊戲內稱號（與 app.js LV_C/LV_B/LV_S/LV_F/LV_M、lvName 一致）
const LV_TITLES = {
  couple: ["陌生小貓", "開始蹭蹭", "心有靈喵", "默契滿喵", "靈魂貓伴", "宇宙第一喵情侶"],
  bestie: ["剛認識的貓", "一起喝珍奶", "心有靈喵", "默契滿喵", "靈魂姊妹喵", "宇宙第一喵閨蜜"],
  solo: ["一個人的小窩", "自得其樂", "慢活小貓", "生活達人喵", "自在靈魂喵", "宇宙第一喵獨行俠"],
  family: ["剛搬進來的貓", "一起吃晚餐", "心有靈喵", "默契滿喵", "溫暖貓窩", "宇宙第一喵家庭"],
  bro: ["點頭之交喵", "一起打電動", "心有靈喵", "默契滿喵", "換帖兄弟喵", "宇宙第一喵兄弟"],
};
const LV_WHO = { couple: "情侶", bestie: "閨蜜", family: "一家人", solo: "獨行俠", bro: "兄弟" };
export const validMode = (m) => (LV_TITLES[m] ? m : "couple");
export function titleFor(n, mode) {
  n = Math.max(1, Math.floor(+n || 1));
  mode = validMode(mode);
  if (n <= 6) return LV_TITLES[mode][n - 1];
  return `${["銀河", "流星", "彩虹", "永恆"][n - 7] || "傳說"}喵${LV_WHO[mode]}`;
}

// 身分組命名：🐾 Lv{n} {遊戲內稱號}（例：🐾 Lv5 靈魂貓伴、🐾 Lv40 傳說喵情侶）
export const roleName = (n, mode) => `🐾 Lv${n} ${titleFor(n, mode)}`;
// 辨認等級組：舊格式「🐾 Lv{n}」與新格式「🐾 Lv{n} {稱號}」都算；
// 稱號必須是該等級任一模式的真稱號，避免誤刪管理員自建的相似名稱身分組。
export function parseLvRole(name) {
  const m = /^🐾 Lv(\d+)(?: (.+))?$/.exec(String(name || ""));
  if (!m) return null;
  const n = +m[1];
  if (n < 1) return null;
  if (!m[2]) return n;
  return Object.keys(LV_TITLES).some((mode) => titleFor(n, mode) === m[2]) ? n : null;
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
export function planRoleSync(guildRoles, memberRoleIds, level, mode) {
  const mine = new Set(memberRoleIds || []);
  const targetName = roleName(level, mode);
  const target = (guildRoles || []).find((r) => r.name === targetName);
  // 舊格式、同級其他模式稱號、其他等級的組都要清掉，只留目標組
  const removeRoleIds = (guildRoles || [])
    .filter((r) => parseLvRole(r.name) !== null && mine.has(r.id) && (!target || r.id !== target.id))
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
