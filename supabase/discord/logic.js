// 喵喵小窩 Discord 等級同步：純邏輯（本機測試用）
// 注意：部署用的是單檔版 index.ts，邏輯已併入該檔；改這裡的邏輯時要同步 index.ts，反之亦然。
// Supabase 網頁編輯器部署時不需要貼這份，只貼 index.ts。

// 親密等級換算（與 app.js lvNeed/lvOf 一致：Lv1-6 門檻 0/3/8/15/25/40，之後每級增量只多 2 條，Lv40=1842）
export function lvNeed(n) {
  return n <= 6 ? [0, 3, 8, 15, 25, 40][n - 1] : 40 + 20 * (n - 6) + (n - 6) * (n - 7);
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

// 已獲得稱號自由切換：選用的稱號等級（1-12 或 40）且不能高於實際等級；null＝自動用目前等級稱號
export const TTL_TIERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 40];
export function validTtl(v, cur) {
  const n = Math.floor(+v);
  return TTL_TIERS.includes(n) && (cur === undefined || n <= cur) ? n : null;
}
// 身分組命名：🐾 Lv{實際等級} {選用稱號}（例：Lv12 選永恆稱號→🐾 Lv12 永恆喵情侶；沒選＝目前等級稱號）
export const roleName = (n, mode, sel) => `🐾 Lv${n} ${titleFor(validTtl(sel, n) || n, mode)}`;
// 辨認等級組：舊格式「🐾 Lv{n}」與新格式「🐾 Lv{n} {稱號}」都算；
// 稱號必須是圖鑑裡任一已解鎖階的真稱號（自由切換後稱號可以不是該等級的），避免誤刪管理員自建的相似名稱身分組。
export function parseLvRole(name) {
  const m = /^🐾 Lv(\d+)(?: (.+))?$/.exec(String(name || ""));
  if (!m) return null;
  const n = +m[1];
  if (n < 1) return null;
  if (!m[2]) return n;
  return Object.keys(LV_TITLES).some((mode) => TTL_TIERS.some((t) => titleFor(t, mode) === m[2])) ? n : null;
}

// 顏色越高等越好看：低等低調灰粉 → 櫻花粉 → 小窩粉紅 → 夢幻紫 → 金色 → 皇冠金
// 只設到 Lv40，超過 40 沿用 Lv40 的皇冠金；錨點之間 RGB 平滑內插
const COLOR_ANCHORS = [
  [1, 0xB8A0A8], [5, 0xE88BB0], [10, 0xF0708D],
  [20, 0xC77DFF], [30, 0xFFD166], [40, 0xFFB703],
];
export function colorForLevel(n) {
  n = Math.min(40, Math.max(1, Math.floor(+n || 1)));
  for (let i = 0; i < COLOR_ANCHORS.length - 1; i++) {
    const [n0, c0] = COLOR_ANCHORS[i], [n1, c1] = COLOR_ANCHORS[i + 1];
    if (n > n1) continue;
    const t = (n - n0) / (n1 - n0);
    const ch = (shift) => Math.round(((c0 >> shift) & 255) + (((c1 >> shift) & 255) - ((c0 >> shift) & 255)) * t);
    return (ch(16) << 16) | (ch(8) << 8) | ch(0);
  }
  return COLOR_ANCHORS[COLOR_ANCHORS.length - 1][1];
}

// 規劃同步：給伺服器全部身分組、成員現有身分組 id、目標等級
// 回傳 { create: 是否要建目標組, addRoleId: 要給的組 id（已建好時）,
//        removeRoleIds: 要移除的舊等級組,
//        updateColor: 目標組已存在但顏色不是新配色時 { roleId, color }，否則 null }
export function planRoleSync(guildRoles, memberRoleIds, level, mode, sel) {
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
export function planUnlink(guildRoles, memberRoleIds) {
  const mine = new Set(memberRoleIds || []);
  return (guildRoles || [])
    .filter((r) => parseLvRole(r.name) !== null && mine.has(r.id))
    .map((r) => r.id);
}
