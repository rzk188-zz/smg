// English catalog, area 'shell' (lane A): ui/index.js (the loading screen, the farmer picker, the panel frame, the
// shell's own toasts and banners) and the static skeleton of index.html ([data-i18n] attributes).
export default {
  // the loading screen
  'shell.boot.waking': '正在叫醒農場…',
  'shell.boot.open': '正在打開大門…',
  'shell.boot.retry': '農場還沒回應，再試一次…',
  'shell.boot.asleep': '農場伺服器好像睡著了，它有在跑嗎？還在努力連線中…',
  'shell.boot.mismatch': '農場伺服器跑的是別的遊戲檔案。請重啟它，再重新載入。',
  'shell.boot.failed': '哈尼斯谷沒辦法啟動（需要 WebGL2），請看一下主控台。',
  'shell.noscript': '哈尼斯谷需要 JavaScript 和 WebGL2。',

  // the farmer picker
  'shell.slot.who': '這個畫面是誰在玩？',
  'shell.slot.welcomeBack': '歡迎回來！這個畫面是誰在玩？',
  'shell.slot.pickOne': '幫這個畫面選一位農夫，你的夥伴會在自己的畫面上選另一位。',
  'shell.slot.invitedBy': '{host} 邀請你了！選好你的名字和顏色，一起種田吧。',
  'shell.slot.invited': '你收到邀請了！選好你的名字和顏色，一起種田吧。',
  'shell.slot.newFarm': '你的新農場準備好了！第一位農夫是誰呢？',
  'shell.slot.playing': '正在玩',
  'shell.slot.away': '不在',
  'shell.slot.continue': '繼續',
  'shell.slot.newDevice': '這是在新裝置上的你嗎？打開你的個人農場連結吧。',
  'shell.slot.pass': '農場通關密語',
  'shell.slot.reclaim': '這是在新裝置上的我',
  'shell.slot.name': '你的名字',
  'shell.slot.nameFor': '農夫 {n} 的名字',
  'shell.slot.play': '開始玩',
  'shell.slot.needName': '先輸入名字喔。',
  'shell.slot.needPass': '農場通關密語也要輸入喔。',
  'shell.slot.colour': '顏色',
  'shell.slot.colourTaken': '{name} 已經用{colour}了，換個顏色吧。',
  'shell.slot.swatchTaken': '{name} 已經用{colour}了',
  'shell.slot.swatchTakenLabel': '{colour}：{name} 已經用了',
  'shell.slot.lockout': '通關密語錯太多次了，等一分鐘吧。',
  'shell.swatch.teal': '青綠色',
  'shell.swatch.coral': '珊瑚色',
  'shell.swatch.sunflower': '向日葵色',
  'shell.swatch.sky': '天空色',
  'shell.swatch.plum': '梅子色',
  'shell.swatch.leaf': '葉子色',
  'shell.swatch.this': '這個顏色',

  // the panel frame
  'shell.panel.broken': '這個頁面畫不出來。農場沒事，過一下再試試。',
  // ui/hscroll.js
  'shell.scroll.left': '向左捲動',
  'shell.scroll.right': '向右捲動',

  // the partner comes and goes (a feed line after the farmer's name, and a toast)
  'shell.peer.arrivedFeed': '來到農場了 🌻',
  'shell.peer.leftFeed': '先離開了',
  'shell.peer.arrived': '{name} 來了 🌻',

  // photo mode
  'shell.photo.mode': '拍照模式：按 P 或 Esc 回來',
  'shell.photo.label': '你的照片',
  'shell.photo.alt': '農場的照片',
  'shell.photo.save': '長按圖片就可以儲存或分享。',

  // the partner asks for coins saved for a wish
  'shell.wish.ribbon': '心願小問題',
  'shell.wish.ask': '{name} 想用你為{thing}存的 {n} 金幣。如果沒有回覆，會在 {left} 後放行。',
  'shell.wish.askAny': '{name} 想用你為心願存的 {n} 金幣。如果沒有回覆，會在 {left} 後放行。',
  'shell.wish.yes': '好，用吧',
  'shell.wish.keep': '繼續存著',

  // hearts toasts ("+2 ♥  {reason}")
  'shell.hearts.thanks': '{name} 說謝謝',
  'shell.hearts.team': '合作愉快',
  'shell.hearts.tend': '{name} 照顧了你的作物',
  'shell.hearts.highFive': '擊掌！',
  'shell.hearts.keepsake': '{name} 送的小禮物',
  'shell.highFiveWait': '{name} 舉起手想跟你擊掌 ✋（T）',

  // index.html: the HUD skeleton's names for screen readers and its tips
  'shell.html.canvas': '農場。點一塊田來種植或收成；Q 和 E 可以旋轉視角。',
  'shell.html.farm': '農場',
  'shell.html.levelCard': '農場等級',
  'shell.html.levelSr': '農場等級',
  'shell.html.xpBar': '農場 XP',
  'shell.html.farmers': '農夫',
  'shell.html.goals': '目標',
  'shell.html.treasury': '金庫',
  'shell.html.coinsTip': '農場金庫（共用）。打開市集',
  'shell.html.acornsTip': '橡實（共用）。稀有的好東西，留給特別的用途',
  'shell.html.heartsTip': '你的愛心（個人）：一起玩就能獲得',
  'shell.html.barnTip': '穀倉（I）',
  'shell.html.coinsSr': ' 金幣',
  'shell.html.acornsSr': ' 橡實',
  'shell.html.heartsSr': ' 愛心',
  'shell.html.barnSr': ' 件物品在穀倉裡',
  'shell.html.view': '視角',
  'shell.html.together': '一起',
  'shell.html.activity': '動態',
  'shell.html.seeds': '種子',
  'shell.html.build': '建造',
  'shell.html.tools': '工具',
  'shell.html.menus': '農場選單',
};
