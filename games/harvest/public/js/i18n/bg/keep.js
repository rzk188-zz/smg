// English catalog, area 'keep': the "keep your key" work in multi-farm mode: the "Keep your farm safe" card
// (ui/keep.js), Settings > Farm's Farmers and a farmer's new key, the farmer picker of a new-key link (ui/index.js),
// the invite card of a full farm (ui/invite.js), the gates of a lost device (ui/farm-gate.js), the way back in
// (ui/link-open.js, also on the landing page) and the QR scanner (ui/qr-scan.js). Loaded on its own by i18n/keep.js.
export default {
  // ---- the "Keep your farm safe" card (ui/keep.js)
  'keep.title': '保護你的農場',
  'keep.lead': '這個連結是你進入農場的鑰匙：在任何手機或電腦上，都能以你的身分開啟農場。這裡沒有帳號，所以請把它存在安全的地方，例如寫給自己的備忘錄，或拍下它的 QR Code 照片。',
  'keep.why.partner': '如果你遺失了它，{name} 可以在設定裡為你做一把新鑰匙。',
  'keep.why.alone': '目前你是這裡唯一的農夫，所以沒有人能為你做新鑰匙：這個連結和它的 QR Code 是你唯一的回家之路。',
  'keep.private': '請保密：拿到它的人就能以你的身分遊玩。',
  'keep.share': '分享給我自己',
  'keep.copy': '複製',
  'keep.qr.show': '顯示 QR Code',
  'keep.qr.hide': '隱藏 QR Code',
  'keep.qr.label': '你的個人農場連結 QR Code',
  'keep.qr.help': '用另一支手機的相機掃描，就能在那支手機上開啟農場；也可以拍張照片保存。',
  'keep.saved': '我存好了',
  'keep.later': '稍後',
  'keep.copied': '已複製。把它貼到只有你看得到的地方。',
  'keep.copy.fail': '按住連結即可複製。',
  'keep.share.title': '我的哈尼斯谷農場',
  'keep.share.text': '我農場的個人連結。請保密：它能以我的身分開啟農場。',
  'keep.thanks': '太好了。你的農場安全了。',
  'keep.nolink': '你的個人連結還沒準備好。請稍等一下再開啟這張卡片。',
  'keep.field': '你的個人農場連結',

  // ---- Settings > Farm
  'keep.set.label': '保護你的農場',
  'keep.set.unsaved': '尚未儲存',
  'keep.set.saved': '已儲存',
  'keep.set.open': '儲存我的連結',
  'keep.set.show': '顯示我的連結',
  'keep.set.help': '你的個人連結和它的 QR Code：在任何裝置上回到這座農場的方法。',
  'keep.dot': '你的個人農場連結尚未儲存',
  'keep.farmers.title': '農夫',
  'keep.farmers.online': '正在遊玩',
  'keep.farmers.seen': '上次來這裡：{ago}',
  'keep.farmers.rekey': '為 {name} 做一把新鑰匙',
  'keep.farmers.rekey.help': '他們的手機遺失了，或是永遠離開了？新鑰匙會讓他們的舊裝置登出，並給你一個一次性的連結，通往他們的農夫。',
  'keep.farmers.alone': '目前只有你。當朋友加入後，如果手機遺失，你們可以互相為對方做新鑰匙。',
  'keep.farmers.waiting': '一把新鑰匙正在等待，有效至 {date}。',
  'keep.farmers.waiting.show': '顯示連結',
  // when a farmer was last here ("Last here {ago}")
  'keep.ago.now': '剛剛',
  'keep.ago.minute': { one: '1 分鐘前', other: '{n} 分鐘前' },
  'keep.ago.hour': { one: '1 小時前', other: '{n} 小時前' },
  'keep.ago.day': { one: '昨天', other: '{n} 天前' },

  // ---- making a new key (the confirm, the link card, the refusals)
  // the title plaque is one line: a name there was cut on a phone ("Make a new key for K…"); the body names them
  'keep.rekey.confirm.title': '要做一把新鑰匙嗎？',
  'keep.rekey.confirm.lead': '他們的舊手機將會登出。',
  'keep.rekey.confirm.body': '你會得到一個一次性連結，能以 {name} 的身分開啟農場，包含 {name} 擁有的一切。把它送給 {name}，或送給接替他們的人。',
  'keep.rekey.confirm.ok': '做一把新鑰匙',
  'keep.rekey.confirm.cancel': '現在不要',
  'keep.newkey.title': '給 {name} 的新鑰匙',
  'keep.newkey.lead': '把這個連結送給 {name}。它能在 {days} 天內，在任何手機上以 {name} 的身分開啟農場一次。',
  'keep.newkey.rules': '他們的舊裝置已登出。再做一把新鑰匙會讓這個連結失效。',
  'keep.newkey.label': '給 {name} 的新鑰匙連結',
  'keep.newkey.share.text': '這是你在哈尼斯谷我們農場的新鑰匙。',
  'keep.newkey.qr.label': '給 {name} 的新鑰匙連結 QR Code',
  'keep.newkey.gone': '這個連結已被使用或已過期。如果仍需要，請在設定裡做一把新鑰匙。',
  'keep.newkey.done': '完成',
  'keep.rekey.err.RATE': '剛做了很多新鑰匙。請稍後再試。',
  'keep.rekey.err.AUTH': '這台裝置無法為這座農場做鑰匙。請先開啟你的個人農場連結。',
  'keep.rekey.err.BAD': '這位農夫無法取得新鑰匙。',
  'keep.rekey.err.NET': '農場沒有回應。請稍等一下再試。',

  // ---- the farmer picker when a new-key link was opened (ui/index.js showSlots)
  'keep.rejoin.sub': '給 {name} 的新鑰匙！它能以 {name} 的身分開啟農場，包含 {name} 擁有的一切。喜歡的話可以改名字。',
  'keep.rejoin.name': '這位農夫的名字',
  'keep.rejoin.go': '這是我',

  // ---- the invite card on a farm with two farmers (ui/invite.js)
  'keep.invite.full.rekey': '{name} 找不到進來的方法了嗎？為他們做一把新鑰匙：他們的農夫和農場上的一切都會保留。',
  'keep.invite.full.waiting': '{name} 的新鑰匙正在等待。把這個連結送給他們。',

  // ---- the gates (ui/farm-gate.js)
  'keep.gate.rekeyed.title': '這位農夫已被給予新鑰匙',
  'keep.gate.rekeyed.lead': '夥伴為這位農夫做了一把新鑰匙，所以這台裝置已登出。農場上什麼都沒有遺失。',
  'keep.gate.rejoin.title': '這個新鑰匙連結已失效',
  'keep.gate.rejoin.lead': '新鑰匙連結能在 7 天內開啟農場一次，更新的連結會讓舊的失效。',
  'keep.gate.home.title': '在這個 App 裡開啟你的農場',
  'keep.gate.home.lead': '這個主畫面 App 有自己的儲存空間，與你的瀏覽器分開。請在這裡開啟你的個人農場連結一次：貼上它，或掃描它的 QR Code。',
  'keep.gate.home.where': '你可以在瀏覽器裡找到它：設定 › 農場 › 保護你的農場。',
  // ---- the way back in (ui/link-open.js: the gates and the landing page)
  'keep.gate.back.title': '找不到進來的方法了？',
  'keep.gate.back.ask': '請你的夥伴為你的農夫做一把新鑰匙：在設定 › 農場 › 農夫裡，他們點「做一把新鑰匙」並把連結送給你。你的農夫和農場上的一切都會保留。',
  'keep.gate.back.paste': '貼上你的個人連結',
  'keep.gate.back.open': '開啟',
  'keep.gate.back.scan': '掃描我的 QR Code',
  'keep.gate.back.photo': '使用它的照片',
  'keep.gate.back.bad': '這看起來不像農場連結。它應該以這個網站的網址開頭。',
  'keep.gate.back.noqr': '在那張圖片裡找不到 QR Code。請試試更清晰的照片，或貼上連結。',
  'keep.gate.back.notlink': '那個 QR Code 不是哈尼斯谷的農場連結。',

  // ---- the camera scanner (ui/qr-scan.js)
  'keep.scan.title': '掃描你的 QR Code',
  'keep.scan.help': '把相機對準你的個人農場連結 QR Code。',
  'keep.scan.looking': '正在尋找 QR Code…',
  'keep.scan.cancel': '取消',
  'keep.scan.nocam': '這裡無法使用相機。請使用 QR Code 的照片，或貼上連結。',
};
