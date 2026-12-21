// English catalog, area 'feat' (release 1.0, features lane): the 1.0 features, new tracker and drip cards.
// The rules' own sentences ('feat.r.*') live next to the rules (shared/rules/goal-text.js FEAT_RULES_EN: they run on
// the server too) and are re-exported here, so the English is one table (the same pattern as en/goals.js).
import { FEAT_RULES_EN } from '../../../../shared/rules/goal-text.js';
import { FEATURES } from '../../../../shared/content/features.js';

/** The 1.0 drip cards' words (content FEATURES with `card.key`): the English lives with the content, one source. */
const CARDS = Object.fromEntries(FEATURES.filter((f) => f.card && f.card.key).flatMap((f) => [
  [`${f.card.key}.title`, f.card.title], [`${f.card.key}.text`, f.card.text],
  ...(f.card.touchText ? [[`${f.card.key}.touchText`, f.card.touchText]] : [])]));

export default {
  ...FEAT_RULES_EN,
  ...CARDS,
  // ---- the Goal Tracker (ui/tracker.js) ----
  'feat.tr.hand': '用手點擊或拖曳',
  'feat.tr.handTouch': '用手輕點或拖曳',
  'feat.tr.handAxe': '用斧頭砍它',
  'feat.tr.coach': '奶奶：{text}',
  'feat.tr.goldenSub': '你們兩個都在這裡',
  'feat.tr.brushSub': '在市集裡顯示給我看',
  // QA r4 F4-04: the phone chip's count ("+4" read as a reward); F4-C1: the partner did their half while I was away
  'feat.tr.chipMore': '還有 {n} 項',
  'feat.tr.half.bench': '{name} 今天坐過長椅了：在午夜前坐一次，就能得到 {title}',
  'feat.tr.half.dock': '{name} 今天拋過釣線了：在午夜前拋一次，就能得到 {title}',
  // ---- Plant for later's "are you sure?" (QA r2 F2-03: a planting has no Undo chip; its crops come back by an uproot
  // inside the refund window) and the partner's heads-up for a big planting (life-feel's bigSpendLine) ----
  'feat.later.ok': '種下它們',
  'feat.later.bigFine': '你的夥伴會收到友善的提醒。改變心意了？10 分鐘內拔起的作物會退回每一顆種子。',
  'feat.later.headsUp': '{who} 正在用 {crop:pl} 種 {n} 塊地 — {price}',
  // ---- the gift sheet (ui/panels/gift.js, D1) ----
  'feat.gift.title': '留個驚喜',
  'feat.gift.pick': '挑選禮物',
  'feat.gift.noteLabel': '加一張小紙條',
  'feat.gift.own': '或自己寫（選填）',
  'feat.gift.send': '為 {name} 包裝',
  'feat.gift.pickFirst': '先挑選一樣東西',
  'feat.gift.nothing': '穀倉裡還沒有可包裝的東西',
  'feat.gift.tile': '{item} · 穀倉裡有 {n} 個',
  'feat.gift.forMe': '{name} 在門廊留了驚喜給你！',
  'feat.gift.open': '開啟它',
  'feat.gift.show': '顯示給我看',
  'feat.gift.solo': '驚喜是給兩個人的：等你的夥伴加入後，你就能留一個給他們。',
  'feat.gift.waiting': '給 {name}：在門廊等待',
  // QA r1 F-08: the sheet closes after a send with this line; the waiting card says what you wrapped
  'feat.gift.sent': '已為 {name} 包裝好。它在門廊等待。',
  'feat.gift.what': '{item}',
  'feat.gift.whatNote': '{item} · 附你的小紙條',
  'feat.gift.today': '你今天已經包裝了一個驚喜。明天你可以再留一個給 {name}。',
  // QA r3 F3-03: a box from an earlier day still waits and today's wrap is free (the rules shelve the older box)
  'feat.gift.again': '當你包裝新的一個時，你的 {item} 會移到 {name} 的架子上。',
  'feat.gift.againAny': '當你包裝新的一個時，你的驚喜會移到 {name} 的架子上。',
  'feat.gift.lead': '每天一次，為 {name} 包裝一樣東西。它會在門廊等待，直到他們開啟。',
  'feat.gift.leadTouch': '每天一次，為 {name} 包裝一樣東西。它會在門廊等待，直到他們開啟。',
  'feat.gift.partner': '你的夥伴',
  'feat.gift.note.thanks': '謝謝你 ♥',
  'feat.gift.note.thinking': '想著你',
  'feat.gift.note.because': '只是想送',
  // ---- the balloon crates' rare power-ups (owner request 2026-10-19; ui/powerups.js, panels/w4b.js, feed.js) ----
  'feat.pu.rainbow': '彩虹澆水壺',
  'feat.pu.ladybugs': '幸運瓢蟲',
  'feat.pu.swarm': '忙碌蜜蜂群',
  'feat.pu.ticket': '梅寶的金票',
  'feat.pu.star': '流星',
  'feat.pu.a.rainbow': '一個彩虹澆水壺',
  'feat.pu.a.ladybugs': '幸運瓢蟲',
  'feat.pu.a.swarm': '一群忙碌蜜蜂',
  'feat.pu.a.ticket': '梅寶的金票',
  'feat.pu.a.star': '一顆流星',
  'feat.pu.short.rainbow': '彩虹',
  'feat.pu.short.ladybugs': '瓢蟲',
  'feat.pu.short.swarm': '蜜蜂',
  'feat.pu.short.ticket': '金票',
  'feat.pu.short.star': '流星',
  'feat.pu.do.rainbow': '在 {min} 分鐘內，每一份新作物都會被魔法澆水，長得更快',
  'feat.pu.do.ladybugs': '在 {min} 分鐘內，每一份收穫的作物都有 1/4 的機率多一份',
  'feat.pu.do.swarm': '在 {min} 分鐘內，餵食的動物和摘取的果樹會提早 25% 準備好',
  'feat.pu.do.ticket': { one: '你們任何一人完成的下一張訂單會多付 50% 金幣', other: '你們任何一人完成的接下來 {n} 張訂單會多付 50% 金幣' },
  'feat.pu.do.star': { one: '下一個氣球一定會掉下箱子', other: '接下來 {n} 個氣球每個都會掉下箱子' },
  'feat.pu.ribbon': '稀有發現！',
  'feat.pu.card': '{name}：{what}',
  'feat.pu.found': '{name} 在氣球箱子裡找到了 {pu}！{what}',
  'feat.pu.chip': '{name} {clock}',
  'feat.pu.chipN': '{name} ×{n} · {clock}',
  'feat.pu.hours': '{n} 小時',
  'feat.pu.ticketPaid': { one: '梅寶的金票：+{n} 枚金幣', other: '梅寶的金票：+{n} 枚金幣' },
  'feat.pu.order': '{actor} 完成了一張訂單：+{n} 枚金幣，梅寶的金票 +{tk}',
  'feat.pu.order.golden': '{actor} 完成了一張金色訂單：+{n} 枚金幣，梅寶的金票 +{tk}',
};
