// English catalog, area 'cheer' (release 1.0, life-feel lane): rewards, cards and the feedback that lands over panels.
export default {
  // M10 (ux-first#18): a recap list's fold
  'cheer.recap.more': { one: '還有 1 項', other: '還有 {n} 項' },
  // QA r4 L4-05: the fold above the partner's newest lines (the older ones)
  'cheer.recap.earlier': { one: '較早的 1 則', other: '較早的 {n} 則' },
  // D1 (features#F1): the welcome-back card
  'cheer.recap.surprises': '給你的驚喜',
  'cheer.recap.surprise': '{name} 在門廊留了驚喜給你',
  'cheer.recap.thanks': '♥ 謝謝你的一切',
  'cheer.recap.thanked': '已道謝 ♥',
  // D1: the feed's surprise lines (ui/feed.js, row kind 'surprise')
  'cheer.feed.left': '{actor} 留了驚喜給 {to}',
  'cheer.feed.leftYou': '{actor} 留了驚喜給你',
  'cheer.feed.opened': '{actor} 打開了 {from} 的驚喜：{item}',
  'cheer.feed.openedYours': '{actor} 打開了你的驚喜：{item}',
  'cheer.feed.shelved': '{from} 的驚喜放到了 {to} 的架子上',
  'cheer.feed.shelvedYou': '{from} 的驚喜放到了你的架子上',
  // QA r1 L-01: the recipient's lines quote the giver's note; L-07: the giver's own surprise, shelved by the farm
  'cheer.feed.openedNote': '{actor} 打開了 {from} 的驚喜：{item} · 「{note}」',
  'cheer.feed.shelvedYouNote': '{from} 的驚喜放到了你的架子上 · 「{note}」',
  'cheer.feed.shelvedMine': '你的驚喜放到了 {to} 的架子上',
  // QA r1 L-01: the card that opens with the box (either door), above any open panel
  // QA r2 L2-09: the ribbon stays short (a 16-letter giver's name ran it to three lines at 360); the message names them
  'cheer.gift.ribbon': '驚喜來了！',
  'cheer.gift.wrapped': '{name} 為你包裝了 {item}',
  'cheer.gift.quote': '「{note}」',
  'cheer.gift.thanks': '♥ 謝謝',
  // D4 (features#F4): a named animal's gift, floated at it and once a day in the feed
  'cheer.named.float': '{name} +{n}',
  'cheer.named.gave': '{name} 給了 {q}',
  // QA r1 I-01: an order, a townsfolk request or a barge crate someone already handed in (no partner to name)
  'cheer.gone.delivered': '已經交付了。',
  'cheer.gone.loaded': '已經裝載了。',
  // QA r2 L2-07 (coop#6): a surprise just left on the porch, on the recipient's screen (the feed line pans there too)
  'cheer.feed.leftYouPorch': '{actor} 在門廊留了驚喜給你',
  'cheer.gift.leftYou': '🎁 {name} 在門廊留了驚喜給你',
  // QA r2 L2-06 (coop#4): one collect's named animals in one line
  'cheer.named.gaveMany': '{names} 給了 {q}',
  'cheer.named.two': '{a} 和 {b}',
  'cheer.named.more': { one: '{names} 和另外 1 隻', other: '{names} 和另外 {n} 隻' },
  // QA r2 S2-20 (fbp#11): the day's together task finished on a farm with one farmer names the deed, not "together"
  'cheer.task.solo.harvest_together': { one: '今日任務完成：收穫了 1 份作物', other: '今日任務完成：收穫了 {n} 份作物' },
  'cheer.task.solo.collect_together': { one: '今日任務完成：收集了 1 份動物產品', other: '今日任務完成：收集了 {n} 份動物產品' },
  'cheer.task.solo.craft_together': { one: '今日任務完成：製作了 1 份產品', other: '今日任務完成：製作了 {n} 份產品' },
  'cheer.task.solo.water_together': { one: '今日任務完成：澆了 1 份作物', other: '今日任務完成：澆了 {n} 份作物' },
  'cheer.task.solo.orders_together': { one: '今日任務完成：完成了 1 張訂單', other: '今日任務完成：完成了 {n} 張訂單' },
  'cheer.task.solo.any': '今日任務完成！',
};
