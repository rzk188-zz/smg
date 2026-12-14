// 喵喵小窩 Discord 等級同步純邏輯測試：node --test supabase/discord/logic.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { lvOf, titleFor, roleName, parseLvRole, colorForLevel, planRoleSync, planUnlink, validTtl } from "./logic.js";

test("各模式 Lv1-6 稱號", () => {
  assert.equal(roleName(5, "couple"), "🐾 Lv5 靈魂貓伴");
  assert.equal(roleName(1, "couple"), "🐾 Lv1 陌生小貓");
  assert.equal(roleName(6, "couple"), "🐾 Lv6 宇宙第一喵情侶");
  assert.equal(roleName(2, "bestie"), "🐾 Lv2 一起喝珍奶");
  assert.equal(roleName(5, "bestie"), "🐾 Lv5 靈魂姊妹喵");
  assert.equal(roleName(1, "solo"), "🐾 Lv1 一個人的小窩");
  assert.equal(roleName(6, "solo"), "🐾 Lv6 宇宙第一喵獨行俠");
  assert.equal(roleName(5, "family"), "🐾 Lv5 溫暖貓窩");
  assert.equal(roleName(6, "family"), "🐾 Lv6 宇宙第一喵家庭");
  assert.equal(roleName(2, "bro"), "🐾 Lv2 一起打電動");
  assert.equal(roleName(5, "bro"), "🐾 Lv5 換帖兄弟喵");
  assert.equal(titleFor(3, "family"), "心有靈喵");
});

test("Lv7/8/9/10/11/40 稱號與 who", () => {
  assert.equal(roleName(7, "couple"), "🐾 Lv7 銀河喵情侶");
  assert.equal(roleName(8, "bestie"), "🐾 Lv8 流星喵閨蜜");
  assert.equal(roleName(9, "solo"), "🐾 Lv9 彩虹喵獨行俠");
  assert.equal(roleName(10, "bro"), "🐾 Lv10 永恆喵兄弟");
  assert.equal(roleName(11, "couple"), "🐾 Lv11 傳說喵情侶");
  assert.equal(roleName(40, "couple"), "🐾 Lv40 傳說喵情侶");
  assert.equal(roleName(7, "family"), "🐾 Lv7 銀河喵一家人");
  assert.equal(roleName(40, "family"), "🐾 Lv40 傳說喵一家人");
});

test("模式讀不到/亂填預設情侶", () => {
  assert.equal(roleName(5), "🐾 Lv5 靈魂貓伴");
  assert.equal(roleName(5, null), "🐾 Lv5 靈魂貓伴");
  assert.equal(roleName(5, "unknown"), "🐾 Lv5 靈魂貓伴");
});

test("parseLvRole：新舊格式都認、相似名稱不誤認", () => {
  assert.equal(parseLvRole("🐾 Lv5"), 5); // 舊格式
  assert.equal(parseLvRole("🐾 Lv5 靈魂貓伴"), 5);
  assert.equal(parseLvRole("🐾 Lv40 傳說喵情侶"), 40);
  assert.equal(parseLvRole("🐾 Lv7 銀河喵一家人"), 7);
  assert.equal(parseLvRole("🐾 小窩成員"), null);
  assert.equal(parseLvRole("🐾 Lv5 管理員"), null); // 非真稱號不誤刪
  assert.equal(parseLvRole("🐾 Lv12 永恆喵情侶"), 12); // 自由切換：實際 Lv12 用 Lv10 稱號
  assert.equal(parseLvRole("Lv5 靈魂貓伴"), null);
  assert.equal(parseLvRole(""), null);
  assert.equal(parseLvRole(null), null);
});

test("planRoleSync：舊格式同級清掉、建新組", () => {
  const roles = [{ id: "a", name: "🐾 Lv5" }, { id: "b", name: "🐾 小窩成員" }];
  const plan = planRoleSync(roles, ["a", "b"], 5, "couple");
  assert.equal(plan.create, true);
  assert.deepEqual(plan.removeRoleIds, ["a"]);
});

test("planRoleSync：升級換組（新格式舊等級移除）", () => {
  const roles = [
    { id: "a", name: "🐾 Lv5 靈魂貓伴" },
    { id: "b", name: "🐾 Lv6 宇宙第一喵情侶" },
    { id: "c", name: "管理員" },
  ];
  const plan = planRoleSync(roles, ["a", "c"], 6, "couple");
  assert.equal(plan.create, false);
  assert.equal(plan.addRoleId, "b");
  assert.deepEqual(plan.removeRoleIds, ["a"]);
});

test("planRoleSync：換模式同級稱號換掉", () => {
  const roles = [
    { id: "a", name: "🐾 Lv5 靈魂貓伴" },
    { id: "b", name: "🐾 Lv5 溫暖貓窩" },
  ];
  const plan = planRoleSync(roles, ["a"], 5, "family");
  assert.equal(plan.create, false);
  assert.equal(plan.addRoleId, "b");
  assert.deepEqual(plan.removeRoleIds, ["a"]);
});

test("planRoleSync：冪等（已是目標組不動）", () => {
  const roles = [{ id: "a", name: "🐾 Lv5 靈魂貓伴" }, { id: "b", name: "🐾 小窩成員" }];
  const plan = planRoleSync(roles, ["a", "b"], 5, "couple");
  assert.equal(plan.create, false);
  assert.equal(plan.addRoleId, null);
  assert.deepEqual(plan.removeRoleIds, []);
});

test("planUnlink：新舊格式全移除、其他組保留", () => {
  const roles = [
    { id: "a", name: "🐾 Lv5" },
    { id: "b", name: "🐾 Lv6 宇宙第一喵情侶" },
    { id: "c", name: "🐾 小窩成員" },
    { id: "d", name: "🐾 Lv5 管理員" },
  ];
  assert.deepEqual(planUnlink(roles, ["a", "b", "c", "d"]), ["a", "b"]);
});

test("colorForLevel：錨點色、超過 40 沿用 40", () => {
  assert.equal(colorForLevel(1), 0xB8A0A8);
  assert.equal(colorForLevel(5), 0xE88BB0);
  assert.equal(colorForLevel(10), 0xF0708D);
  assert.equal(colorForLevel(20), 0xC77DFF);
  assert.equal(colorForLevel(30), 0xFFD166);
  assert.equal(colorForLevel(40), 0xFFB703);
  assert.equal(colorForLevel(41), 0xFFB703);
  assert.equal(colorForLevel(60), 0xFFB703);
  assert.equal(colorForLevel(999), 0xFFB703);
});

test("colorForLevel：錨點間平滑內插（每級變化小、方向一致）", () => {
  const ch = (c, s) => (c >> s) & 255;
  for (let n = 1; n < 40; n++) {
    const a = colorForLevel(n), b = colorForLevel(n + 1);
    for (const s of [16, 8, 0]) {
      assert.ok(Math.abs(ch(b, s) - ch(a, s)) <= 24, `Lv${n}->${n + 1} 通道 ${s} 跳太陡`);
    }
  }
  // 區間內每通道單調（不來回跳）：以 Lv10->20 為例 R 遞減、G 遞增、B 遞增
  for (let n = 10; n < 20; n++) {
    assert.ok(ch(colorForLevel(n + 1), 16) <= ch(colorForLevel(n), 16));
    assert.ok(ch(colorForLevel(n + 1), 8) >= ch(colorForLevel(n), 8));
    assert.ok(ch(colorForLevel(n + 1), 0) >= ch(colorForLevel(n), 0));
  }
  // 中點約在兩錨點之間
  const mid = colorForLevel(15);
  assert.ok(ch(mid, 16) < 0xF0 && ch(mid, 16) > 0xC7);
});

test("planRoleSync：既有目標組舊顏色要更新、新顏色不動", () => {
  const old = [{ id: "a", name: "🐾 Lv5 靈魂貓伴", color: 0xDD5F5F }];
  const p1 = planRoleSync(old, ["a"], 5, "couple");
  assert.deepEqual(p1.updateColor, { roleId: "a", color: 0xE88BB0 });
  const fresh = [{ id: "a", name: "🐾 Lv5 靈魂貓伴", color: 0xE88BB0 }];
  assert.equal(planRoleSync(fresh, ["a"], 5, "couple").updateColor, null);
  // 目標組不存在（要新建）不規劃更新；非等級組顏色永遠不動
  const none = [{ id: "b", name: "🐾 小窩成員", color: 0x123456 }];
  assert.equal(planRoleSync(none, ["b"], 5, "couple").updateColor, null);
  // 超過 40 的目標組顏色也是皇冠金
  const lv41 = [{ id: "a", name: "🐾 Lv41 傳說喵情侶", color: 0x5FDD89 }];
  assert.deepEqual(planRoleSync(lv41, ["a"], 41, "couple").updateColor, { roleId: "a", color: 0xFFB703 });
});

test("lvOf 門檻不變", () => {
  assert.equal(lvOf(0), 1);
  assert.equal(lvOf(25), 5);
  assert.equal(lvOf(1842), 40);
  assert.equal(lvOf(1841), 39);
  assert.equal(lvOf(502), 20);
  assert.equal(lvOf(132), 10);
});

test("自由切換稱號：Lv 數字是實際等級、稱號用選的", () => {
  assert.equal(roleName(12, "couple", 10), "🐾 Lv12 永恆喵情侶");
  assert.equal(roleName(45, "couple", 40), "🐾 Lv45 傳說喵情侶");
  assert.equal(roleName(12, "couple", 40), "🐾 Lv12 傳說喵情侶"); // 還沒解鎖 40→自動
  assert.equal(roleName(12, "couple", null), "🐾 Lv12 傳說喵情侶");
  assert.equal(roleName(12, "couple", 13), "🐾 Lv12 傳說喵情侶"); // 13 不在圖鑑階
  assert.equal(validTtl(10, 12), 10);
  assert.equal(validTtl(40, 12), null);
  const roles = [{ id: "a", name: "🐾 Lv12 傳說喵情侶" }, { id: "b", name: "🐾 Lv12 永恆喵情侶" }];
  const plan = planRoleSync(roles, ["a"], 12, "couple", 10);
  assert.equal(plan.addRoleId, "b");
  assert.deepEqual(plan.removeRoleIds, ["a"]);
});
