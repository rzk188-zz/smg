// English catalog, area 'front': the landing page (public/landing.html, js/landing.js), its screenshots
// (front/gallery.js), the ideas box (front/ideas.js, on the landing page and in the game) and the game's ideas entry and
// GitHub star card (ui/ideas.js, ui/star-nudge.js). Loaded on its own by i18n/front.js (the landing page loads no game
// text). The landing page's title and meta description stay in the 'multi' area (multi.ld.*).
export default {
  // the one screen: the tagline, Play (the one big button) and how the partner joins (release 1.0 O7); Star us and
  // GitHub are pills in the link row (front.act.starSub is read out after "Star us"; front.act.github is the GitHub
  // pill's spoken name)
  'front.hero.tag': '一座溫馨的雙人 3D 農場，就在你的瀏覽器裡。',
  'front.act.title': '來玩，或幫助哈尼斯谷成長',
  'front.act.play': '遊玩',
  'front.act.playSub': '建立新農場',
  'front.act.invite': '從農場裡的連結邀請你的夥伴。',
  'front.act.star': '給我們星星',
  'front.act.starSub': '在 GitHub 上',
  'front.act.github': '開啟 GitHub',
  'front.act.ttl': '閒置 7 天的農場會被刪除。',

  // starting a farm (js/landing.js)
  'front.start.busy': '正在種下你的農場…',
  'front.start.ready': '你的農場準備好了。正在打開大門…',
  'front.start.full': '山谷現在滿了。請明天再試。',
  'front.start.rate': { one: '這個網路剛建立了很多新農場。請在 {n} 分鐘後再試。', other: '這個網路剛建立了很多新農場。請在 {n} 分鐘後再試。' },
  'front.start.rateLater': '這個網路剛建立了很多新農場。請稍後再試。',
  'front.start.net': '農場伺服器沒有回應。請稍等一下再試。',
  'front.full.title': '山谷現在滿了',
  'front.full.text': '哈尼斯谷能保留的每一座農場都有人了。7 天沒人造訪的農場會被刪除，所以很快就會再有空位：請明天再試一次。',
  'front.storage': '這個瀏覽器視窗關閉後不會保留任何東西，所以這台裝置會忘記你的農場。在遊戲裡，設定 › 農場有你的個人農場連結：請把它存在安全的地方。',

  // this device's farms
  'front.farms.title': '這台裝置上的你的農場',
  'front.farms.unnamed': '一座新農場',
  'front.farms.last': '上次開啟：{when}',
  'front.farms.forget': '在這台裝置上忘記',
  'front.farms.forgetLabel': '在這台裝置上忘記 {name}',
  'front.farms.forgetAsk': '要在這台裝置上忘記「{name}」嗎？農場本身還在；你只能用個人農場連結再進來。',
  'front.farms.this': '這座農場',
  'front.ago.now': '剛剛',
  'front.ago.minute': { one: '{n} 分鐘前', other: '{n} 分鐘前' },
  'front.ago.hour': { one: '{n} 小時前', other: '{n} 小時前' },
  'front.ago.day': { one: '{n} 天前', other: '{n} 天前' },

  // where to go if you need (the link row) and its sheets
  'front.more.nav': '如果你需要更多',
  'front.more.back': '已經有農場了？',
  'front.more.github': 'GitHub',
  'front.more.ideas': '提出想法',
  'front.more.shots': '螢幕截圖',
  'front.more.privacy': '隱私',
  'front.more.host': '自行架設',
  'front.sheet.close': '關閉',
  // the way-back sheet ("Already have a farm?"; its insides are ui/link-open.js, area 'keep')
  'front.back.title': '已經有農場了？',
  'front.back.lead': '用你的個人農場連結在這台裝置上開啟它：貼上連結，或掃描它的 QR Code。',

  // the screenshots (the picture viewer)
  'front.shot.farm': '一座熱鬧運作的農場：田地、綿羊、果園和農舍',
  'front.shot.together': '兩位農夫在同一塊田裡，即時互動：一位揮手，另一位送上愛心',
  'front.shot.animals': '雞和牛，每隻都有可收集的東西',
  'front.shot.bakery': '烘焙坊把你的收穫變成麵包、瑪芬和鬆餅',
  'front.shot.phone': '同一座農場在手機上，為拇指而設計',
  'front.box.label': '遊戲螢幕截圖',
  'front.box.close': '關閉',
  'front.box.prev': '上一張圖片',
  'front.box.next': '下一張圖片',
  'front.box.count': '第 {n} 張，共 {total} 張',

  // the ideas box (landing and in game)
  'front.ideas.title': '對農場有什麼想法嗎？',
  'front.ideas.sub': '你想念的作物、動物、建築，或讓你困擾的事：告訴我們。我們每一則都會看，最好的想法會長進遊戲裡。',
  'front.ideas.cat': '這是關於什麼的？',
  'front.ideas.cat.content': '新的作物、動物或建築',
  'front.ideas.cat.feature': '一項功能',
  'front.ideas.cat.bug': '有東西讓我困擾',
  'front.ideas.cat.other': '其他事情',
  'front.ideas.text': '你的想法',
  'front.ideas.textHint': '河邊的鴨子池塘，還有跟著你跑的小鴨子…',
  'front.ideas.count': '{n} / {max}',
  'front.ideas.name': '你的名字',
  'front.ideas.contact': '我們如何聯絡你？',
  'front.ideas.optional': '（選填）',
  'front.ideas.contactHint': '選填：我們只會用它來回覆你',
  'front.ideas.privacyLink': '隱私',
  'front.ideas.trap': '請讓這個欄位保持空白',
  'front.ideas.privacy': '我們會保留你的想法、你提供的名字和聯絡方式、你的語言和瀏覽器名稱（如果你從農場送出，也包括那座農場）。絕不保留你的 IP 位址。',
  'front.ideas.send': '送出我的想法',
  'front.ideas.sending': '傳送中…',
  'front.ideas.thanks': '謝謝你！🌻',
  'front.ideas.thanksText': '你的想法已種進我們的種子盒。我們每一則都會看。',
  'front.ideas.another': '再送一個想法',
  'front.ideas.github': '偏好 GitHub？在我們的 Discussions 分享',
  'front.ideas.err.category': '請選擇你的想法是關於什麼的。',
  'front.ideas.err.short': { one: '請再多寫一點：至少 {min} 個字元（還差 {n} 個）。', other: '請再多寫一點：至少 {min} 個字元（還差 {n} 個）。' },
  'front.ideas.err.long': '超過 {max} 個字元了。可以寫短一點嗎？',
  'front.ideas.err.name': '請提供不超過 {max} 個字元的名字。',
  'front.ideas.err.contact': '請提供不超過 {max} 個字元的聯絡方式。',
  'front.ideas.err.RATE': '這個網路剛送出了很多想法。請稍後再試。',
  'front.ideas.err.FULL': '想法盒今天滿了。請明天再來。',
  'front.ideas.err.BAD': '表單裡有地方不正確。請檢查後再試。',
  'front.ideas.err.NET': '農場伺服器沒有回應。你的文字還在這裡：請稍等一下再試。',

  // the GitHub star count (the Star us button)
  'front.star.count': { one: '{n} 顆星', other: '{n} 顆星' },

  // in the game: the menu entry, Settings, the ideas card, the star card
  'front.game.suggest': '提出想法',
  'front.game.ideasTile': '想法',
  'front.game.ideasRow': '給遊戲的想法',
  'front.game.ideasHelp': '告訴我們你想看到什麼。我們每一則都會看。',
  'front.game.ideasHelpGithub': '開啟 GitHub 上的想法板。',
  'front.game.ideasLead': '什麼能讓你的農場更溫馨？作物、動物、建築，或讓你困擾的事。',
  'front.game.starRibbon': '喜歡哈尼斯谷嗎？',
  'front.game.starText': '在 GitHub 上給一顆 ⭐，能幫助其他情侶找到它。',
  'front.game.starIt': '給它星星',
  'front.game.later': '也許稍後',
  'front.game.never': '不要再問了',
};
