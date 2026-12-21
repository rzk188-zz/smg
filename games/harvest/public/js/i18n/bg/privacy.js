// English catalog, area 'privacy': the in-game privacy words: Settings > Farm's Privacy rows, "Delete this farm now" and
// its confirm (ui/privacy.js), and the "This farm was deleted" gate and every gate's privacy link (ui/farm-gate.js).
// The privacy page itself (public/privacy.html) carries both languages in the page.
export default {
  // ---- Settings > Farm (ui/privacy.js)
  'privacy.title': '隱私',
  'privacy.row': '你的資料',
  'privacy.link': '閱讀隱私說明',
  'privacy.help.multi': '這個網站會保留你的哪些資料、保留多久，以及如何要求副本或刪除。',
  'privacy.help.single': '這台農場伺服器把你的農場存在自己的電腦上；除非你使用小幫手，否則不會送到任何其他地方。',
  'privacy.delete.row': '刪除這座農場',
  'privacy.delete.button': '立即刪除這座農場…',
  'privacy.delete.help': '農場上的一切會一次刪除，兩位農夫都一樣。此操作無法復原。',
  // ---- the confirm (ui/dialogs.js confirm: "Keep my farm" has the focus)
  'privacy.delete.confirm.title': '要刪除這座農場嗎？',
  'privacy.delete.confirm.lead': '{farm} 上的一切都會刪除，兩位農夫都一樣。',
  'privacy.delete.confirm.leadNoName': '這座農場上的一切都會刪除，兩位農夫都一樣。',
  'privacy.delete.confirm.body': '田地、動物、建築、兩位農夫和他們的所有進度，以及每一份備份，都會一次刪除。沒有人能把它們救回來，連我們也不行。',
  'privacy.delete.confirm.ok': '永久刪除',
  'privacy.delete.confirm.cancel': '保留我的農場',
  'privacy.delete.confirm.fine': '如果你的夥伴正在遊玩，他們的畫面會顯示農場已被刪除。',
  'privacy.delete.err.AUTH': '這台裝置無法刪除這座農場。請先開啟你的個人農場連結。',
  'privacy.delete.err.RATE': '這個網路剛刪除了很多農場。請稍後再試。',
  'privacy.delete.err.NET': '農場沒有回應，所以什麼都沒有刪除。請稍等一下再試。',
  // ---- the gate of a deleted farm, and every gate's privacy link (ui/farm-gate.js)
  'privacy.gate.deleted.title': '這座農場已被刪除',
  'privacy.gate.deleted.lead': '其中一位農夫把它連同農場上的一切都刪除了。謝謝你在這裡耕作！點一下就能建立新農場。',
  'privacy.gate.link': '隱私',
  // ---- the privacy page's script (js/privacy.js; the page's own text is public/privacy.html, in both languages)
  'privacy.page.err.kind': '請選擇你想要的項目。',
  'privacy.page.err.short': '請再多寫一點：至少 {min} 個字元。',
  'privacy.page.err.long': '超過 {max} 個字元了。可以寫短一點嗎？',
  'privacy.page.err.contact': '請提供不超過 {max} 個字元的聯絡方式。',
  'privacy.page.sending': '傳送中…',
  'privacy.page.send': '送出我的請求',
  'privacy.page.err.RATE': '這個網路剛送出了很多請求。請稍後再試。',
  'privacy.page.err.FULL': '今天的請求太多了。請明天再試。',
  'privacy.page.err.BAD': '表單裡有地方不正確。請檢查後再試。',
  'privacy.page.err.NET': '伺服器沒有回應。你的文字還在這裡：請稍等一下再試。',
};
