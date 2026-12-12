// 喵喵小窩 Discord 等級同步純邏輯測試：node --test supabase/discord/logic.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { lvOf, titleFor, roleName, parseLvRole, planRoleSync, planUnlink } from "./logic.js";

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
  assert.equal(parseLvRole("🐾 Lv5 傳說喵情侶"), null); // 稱號與等級不符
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

test("lvOf 門檻不變", () => {
  assert.equal(lvOf(0), 1);
  assert.equal(lvOf(25), 5);
  assert.equal(lvOf(3525), 40);
});
