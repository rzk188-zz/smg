// English catalog, area 'dock' (release 1.0, ui-shell lane): the dock, the Farm book, toolbar and phone bar.
export default {
  // Settings > Accessibility > Motion (M25): follow the device's reduced-motion setting until the player picks
  'dock.motion.system': '自動',
  // "Auto" is one short word so the four choices keep one row on a phone (QA r4 S4-14); this line says what it does
  'dock.motion.systemHelp': '「自動」會跟隨這台裝置的減少動態效果設定。',
  // Grandma's coach (M1a): naming the farm is a chip after the first harvest, never the first step
  'dock.coach.name': '為你的農場取名',
  'dock.coach.firstSeed': '點擊一塊空地，然後選擇小麥。',
  // a coach step that waits for a farm level (QA r1 S-03): the deed that gets there
  'dock.coach.grow': '多種植和收穫，達到等級 {level}（還差 {n} XP）。',
  'dock.coach.ripeIn': '{d} 後成熟',
  'dock.coach.harvestSeeding': '在成熟的小麥上拖曳：手會收穫它，即使手裡拿著種子。',
  // a make step whose job is queued (QA r2 S-06): when it is done, then where it waits
  'dock.coach.makeIn': '{d} 後準備好，然後收集它',
  'dock.coach.makeReady': '準備好了：收集它',
  // the empty plot's card for the bare Hand: its drag asks which seed first (QA r2 S-07)
  'dock.tip.plantHere': '在這裡種一顆種子',
  // a hungry animal's card (QA r3 S3-13): its state, and when its feed is missing
  'dock.tip.hungry': '肚子餓',
  'dock.tip.hungryNoFeed': '肚子餓 · 穀倉裡沒有 {feed}',
  // the right edge (S1, S3): one quarter-turn button
  'dock.xp.pct': '{pct}',
  // the seeds (D3): when a crop planted now is ready, on the farm's clock
  'dock.seed.ready': '{t} 準備好',
  'dock.seed.readyTomorrow': '明天 {t} 準備好',
  'dock.seed.readyDays': '{n} 天後準備好，{t}',
  // the hover card's "what a click does" line (S7) and the refusal at the object (S7, feel#7)
  'dock.verb.harvest': '點擊收穫',
  'dock.verb.water': '點擊澆水',
  'dock.verb.tend': '點擊餵食和收集',
  'dock.verb.collect': '點擊收集',
  'dock.verb.pet': '點擊撫摸',
  'dock.verb.pick': '點擊摘果實',
  'dock.verb.chop': '點擊砍伐',
  'dock.verb.sit': '點擊坐下',
  'dock.verb.stand': '點擊站起來',
  'dock.verb.fish': '點擊坐下釣魚',
  'dock.verb.ride': '點擊騎乘',
  'dock.verb.open': '點擊開啟',
  'dock.verb.uproot': '點擊拔起',
  'dock.verb.spread': '點擊撒播',
  'dock.verb.bottle': '點擊給奶瓶',
  'dock.verb.nurse': '點擊進行下一步照顧',
  'dock.verb.weed': '點擊拔起',
  'dock.verb.clear': '點擊清除',
  'dock.verb.pickSeed': '點擊選擇種子',
  'dock.verb.plant': '點擊種植 {crop}',
  'dock.verb.useHand': '用手做這件事',
  'dock.why.readyIn': '{thing} · {d} 後準備好',
  'dock.why.full': '{thing} · 還不餓',
  'dock.why.blocked': '擋路：{thing}',
  // a tool with nothing to do on what was clicked says so there (QA r3 S3-09)
  'dock.why.toolHere': '{tool}：這裡沒什麼可做的',
  // a surprise on the porch (D1)
  'dock.gift.forYou': '給你的！點擊開啟',
  'dock.gift.waiting': '給 {name}：在門廊等待',
  'dock.finish.fold': '立即完成',
  // the picker's short form keeps its "ready" word: a bare "14:37" read as the time now on a phone (QA r3 S3-08)
  'dock.seed.clock': '{t} 前',
  'dock.seed.clockTomorrow': '明天 {t}',
  'dock.seed.clockDays': '{n} 天後',
  'dock.seed.in': '{d} 後',
  'dock.edge.turn': '轉動視角',
  // the folded numbers (S1, M30): the level card's hover
  'dock.stat.acorns': '橡實 {n}',
  'dock.stat.hearts': '愛心 {n}',
  'dock.stat.beauty': '美麗 {n} ★ {stars}/{max}',
  // the Farm book (S1, S3): one name and the same groups on every device
  'dock.book.btn': '農場手冊',
  'dock.book.title': '農場手冊',
  'dock.book.tip': '農場手冊：本週、動物、村莊和你',
  'dock.book.label': '農場手冊：本週、動物、村莊和你',
  'dock.book.labelNeeds': '農場手冊（有事需要你）：本週、動物、村莊和你',
  'dock.book.labelTodo': '農場手冊（有事要做）：本週、動物、村莊和你',
  'dock.book.week': '本週',
  'dock.book.animals': '動物',
  'dock.book.village': '村莊',
  'dock.book.you': '你',
  'dock.book.together': '一起',
  'dock.book.heartsLabel': '你的愛心：{n}。一起賺得',
  'dock.book.acorns': '橡實',
  'dock.book.acornsLabel': '農場的橡實：{n}。開啟橡實商店',
  'dock.book.beauty': '美麗 ★ {stars}/{max}',
  'dock.book.beautyLabel': '農場美麗 {n}，{stars} 顆星。開啟農場美麗',
  // the toolbar of 3 (S2) and the phone's tool slot (S3)
  'dock.tools.slot': '工具',
  'dock.tools.label': '工具：鐮刀、水、飼料、籃子、堆肥、斧頭',
  'dock.tools.labelIn': '工具：手裡拿著 {tool}。顯示其他工具',
  'dock.tools.tip': '工具：鐮刀、水、飼料、籃子、堆肥、斧頭（按鍵 3 到 8）',
  'dock.tools.curLabel': '手裡的工具：{tool}。顯示所有工具',
  'dock.tools.popLabel': '所有工具，以及建造',
  'dock.build.left': '建造托盤左邊還有更多',
  'dock.build.right': '建造托盤右邊還有更多',
  // the touch ✓ of a bought piece says its price (QA r1 S-06)
  'dock.build.placeCost': '放置 · {coins}',
  'dock.build.placeCostLabel': '用 {coins} 枚金幣把它放在這裡',
  // Together (S4) and the gift's door (M21)
  'dock.together.label': '與 {name} 一起：提醒、揮手、聊天、筆記、驚喜',
  'dock.together.tip': '與 {name} 一起',
  'dock.together.menu': '一起',
  'dock.together.gift': '留個驚喜',
  'dock.together.giftShort': '驚喜',
  'dock.together.giftTip': '🎁 為 {name} 留個驚喜',
  // a surprise waiting for me (QA r3 S3-C2): the gift's door opens it, Together says so
  'dock.together.giftOpen': '開啟你的驚喜',
  'dock.together.giftOpenShort': '開啟它',
  'dock.together.labelGift': '與 {name} 一起：有個驚喜在等你',
  // the partner on a bench (D2)
  'dock.bench.waiting': '🌅 {name} 正在長椅上等你',
  'dock.bench.join': '加入',
  'dock.bench.joinLabel': '在長椅上加入 {name}',
  // Undo during its ten minutes (S3)
  'dock.undo.thing': '復原：{thing}',
  'dock.undo.label': '復原我上次的購買或移動：{thing}',
};
