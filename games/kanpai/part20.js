/* 和果子屋（2026-12-02 重做，2026-12-06 開放給所有玩家）
   舊版（和果子屋の四季，進度條小遊戲）已刪除；舊版存在這台裝置的 localStorage「izakaya-wagashi-v1」保留不動。
   新版是 three.js 3D 店面：dev/wagashi3d/wagashi.html（原始碼 dev/wagashi3d/src.js），用全螢幕 iframe 疊在遊戲最上層，
   不碰居酒屋存檔、不進雲端。iframe 裡按「回遊戲」會 postMessage {type:'wg3x'} 回來關掉。介面先只有繁體中文。 */
(function(){
let back='intro';
function wgClose(home){const o=document.getElementById('wg3');if(!o)return;if(P){P=null;closeModal()}o.remove();
  if(home){showHome();return}
  try{wgIntro();return}catch(e){}
  try{if(back==='branch'&&typeof branchList==='function'){branchList();return}
    if(typeof ST!=='undefined'&&ST&&!HOME&&typeof showDayIntro==='function'){showDayIntro();return}}catch(e){}
  try{closeModal()}catch(e){}}
window.wgClose=wgClose;
/* iframe 經 base 從官方站載入（跨來源），回店訊息 origin 是官方站不是貓窩，只認 location.origin 會擋掉（同招牌菜工房 v1391 修法） */
window.addEventListener('message',e=>{if((e.origin!==location.origin&&e.origin!=='https://harrychu0201-web.github.io')||!e.data||e.data.type!=='wg3x')return;const f=document.querySelector('#wg3 iframe');if(!f||e.source!==f.contentWindow)return;wgClose(e.data.home)});
/* 選了和果子屋卡片 → 先出跟其他店一樣的「開店前」畫面（選店卡片、營業說明、開店營業／商店／做法／主頁），按「開店營業」才進 3D 店 */
/*WGSAVE-BEGIN*/
/* 2026-12-05：和果子屋進度放在主存檔的 wg 欄位（跟著雲端、自動備份、開新的一局）。
   舊的本機存檔 izakaya-wagashi3d-v1 只讀不刪；主存檔還沒有 wg 時搬過來。讀壞的那份另存 -bad，上一份好的存 -prev */
const WGK='izakaya-wagashi3d-v1';
function wgOK(v){return !!v&&typeof v==='object'&&!Array.isArray(v)}
function wgRead(k){const raw=lsGet(k);if(!raw)return null;try{const v=JSON.parse(raw);if(wgOK(v))return v}catch(e){}if(k===WGK)lsSet(WGK+'-bad',raw);return null}
function wgData(o){
  if(o&&o.wg!==undefined){if(wgOK(o.wg))return o.wg;lsSet(WGK+'-bad',JSON.stringify(o.wg));return wgRead(WGK+'-prev')||{}}
  const v=wgRead(WGK);if(v)return v;return lsGet(WGK)?wgRead(WGK+'-prev')||{}:{}}
function wgSave(){return wgData(wgWallet._o())}
window.wgStore={
  get(){const o=wgWallet._o();return o?JSON.stringify(wgData(o)):null},
  put(str){const o=wgWallet._o();if(!o)return false;let v=null;try{v=JSON.parse(str)}catch(e){}if(!wgOK(v))return false;
    if(wgOK(o.wg)&&Object.keys(o.wg).length)lsSet(WGK+'-prev',JSON.stringify(o.wg));
    o.wg=v;wgWallet._write(o);return true}
};
/* 進和果子屋時，主存檔還沒有 wg 就把本機舊進度搬進去 */
function wgAdopt(){const o=wgWallet._o();if(!o||o.wg!==undefined)return;const v=wgData(o);if(Object.keys(v).length)window.wgStore.put(JSON.stringify(v))}
/*WGSAVE-END*/
/* 和果子屋跟其他店共用同一個錢包（居酒屋存檔的 coins）；3D 店在 iframe 裡用 parent.wgWallet 讀寫 */
window.wgWallet={
  _o(){return (typeof ST!=='undefined'&&ST)?ST:(load()||null)},
  get(){const o=this._o();return o?Math.floor(o.coins||0):0},
  add(n){const o=this._o();if(!o)return;o.coins=(o.coins||0)+n;
    this._put(o)},
  _write(o){if(o===ST)save();else{try{localStorage.setItem(KEY,JSON.stringify(o));touchLocal()}catch(e){}}},
  _put(o){this._write(o);if(o===ST){try{renderHUD()}catch(e){}try{cloudUpload(true)}catch(e){}}},
  /* 和果子屋打烊：欠款跟其他店共用，這裡打烊一樣算一天；回傳要顯示在打烊卡上的還款訊息（沒有到期就空字串） */
  closeDay(){const o=this._o();if(!o)return '';o.dues=o.dues||(o.debt?[{amt:o.debt,left:3}]:[]);
    if(!o.dues.length)return '';
    const paid=o.dues.filter(d=>--d.left<=0),amt=paid.reduce((s,d)=>s+d.amt,0);
    if(amt){o.coins=(o.coins||0)-amt;o.debt=Math.max(0,(o.debt||0)-amt);o.dues=o.dues.filter(d=>d.left>0)}
    this._put(o);
    return amt?T('還款日到了！')+' '+T('已經從錢包還給銀行 {0}。',yen(amt)):''}
};
/* 和果子屋的暫停畫面：直接用遊戲本體的視窗（跟其他店同一套樣式、設定、銀行規則）。
   3D 店只暫時藏起來不關掉，背景放它當下的畫面；P＝目前開著的暫停狀態 */
let P=null;
const wgDay=()=>wgSave().day||1;
function wgLoan(){try{const v=JSON.parse(localStorage.getItem('izakaya-wagashi-loan'));if(v&&v.day===wgDay())return v}catch(e){}
  const v={day:wgDay(),rate:Math.round((5+Math.random()*20)*2)/2,done:false};wgLoanSave(v);return v}
function wgLoanSave(v){try{localStorage.setItem('izakaya-wagashi-loan',JSON.stringify(v))}catch(e){}}
const wgBack=(a,r)=>Math.round(a*(1+r/100)/100)*100;
function wgPrevHTML(v){const a=Math.round(+v||0);if(a<LOAN_MIN||a>LOAN_MAX)return T('借款金額請填 {0} 到 {1} 之間',yen(LOAN_MIN),yen(LOAN_MAX));const b=wgBack(a,wgLoan().rate);return T('借 {0}，3 天後要還 <b>{1}</b>（利息 {2}）',yen(a),yen(b),yen(b-a))}
window.wgLoanPreview=function(){const e=$('wgLoanPrev'),i=$('wgLoanAmt');if(e&&i)e.innerHTML=wgPrevHTML(i.value)};
function wgFrame(v){const o=document.getElementById('wg3');if(o)o.style.visibility=v?'':'hidden'}
function wgShowPause(){if(!P)return;P.view='pause';wgFrame(false);
  modal(`<h2>${T('暫停中')}</h2><div class="btns"><button class="btn" data-act="wgpresume">${T('繼續營業')}</button><button class="btn alt" data-act="wgpset">⚙️ ${T('設定')}</button>${wgLoan().done?'':`<button class="btn alt" data-act="wgpbank">${T('🏦 銀行窗口')}</button>`}<button class="btn alt" data-act="wgprestart">${T('重新開始')}</button><button class="btn alt" data-act="wgphome">${T('回到主頁')}</button>${P.api.canTune?'<button class="btn alt" data-act="wgptune">🧩 介面編輯面板</button>':''}</div>`);wgDress()}
function wgShowBank(){if(!P||wgLoan().done)return;P.view='bank';const o=wgWallet._o()||{},L=wgLoan();
  modal(`<h2>${T('🏦 銀行窗口・緊急借款')}</h2><p>${T('營業中錢包不夠用？銀行可以先借你錢買食材，<b>3 天後打烊時連本帶利還</b>，會直接從錢包扣。一天只能借一次。')}</p>
  <p style="font-size:14px">${T('今天的利率是 <b>{0}%</b>。利率每次借款都會隨機抽（5% 到 25%）。',L.rate)}</p>
  <div class="btns">${LOAN_PRESETS.map(v=>`<button class="btn alt" data-act="wgploanpick" data-amt="${v}">${yen(v)}</button>`).join('')}</div>
  <p style="font-size:14px">${T('自己填金額：')} <input id="wgLoanAmt" type="number" min="${LOAN_MIN}" max="${LOAN_MAX}" step="1000" value="10000" oninput="wgLoanPreview()" style="width:9em;font:inherit;padding:4px 6px"></p>
  <p id="wgLoanPrev" style="font-size:14px">${wgPrevHTML(10000)}</p>
  <div class="tipcard"><b>${T('💡 借錢前先想三秒')}</b><p>${T('借來的錢不是賺來的錢，之後要連利息一起還。只拿來買食材、把今天撐完；別借錢買裝潢或武器。最好的辦法是平常就別把錢花光，留一筆週轉金給營業用。')}</p></div>
  ${o.debt?`<p style="font-size:14px">${T('目前還欠銀行 {0}，再借的話要還的會更多。',yen(o.debt))}</p>`:''}
  <div class="btns"><button class="btn" data-act="wgploanok">${T('借款')}</button><button class="btn alt" data-act="wgpresume">${T('先不用，繼續營業')}</button></div>`);wgDress()}
function wgTakeLoan(){const L=wgLoan(),o=wgWallet._o(),i=$('wgLoanAmt'),a=Math.round(+(i&&i.value)||0);if(!P||!o||L.done)return;
  if(a<LOAN_MIN||a>LOAN_MAX){toast(T('借款金額請填 {0} 到 {1} 之間',yen(LOAN_MIN),yen(LOAN_MAX)));return}
  const back=wgBack(a,L.rate);L.done=true;wgLoanSave(L);o.coins=(o.coins||0)+a;
  o.dues=o.dues||(o.debt?[{amt:o.debt,left:3}]:[]);o.debt=(o.debt||0)+back;o.dues.push({amt:back,left:4});wgWallet._put(o);try{achBump('lo')}catch(e){}
  const api=P.api;wgResume();api.toast(T('借到 {0}，3 天後要還 {1}',yen(a),yen(back)))}
function wgResume(){if(!P)return;const api=P.api;P=null;closeModal();wgFrame(true);api.resume()}
/* 每次視窗重畫（設定裡按開關會整個重畫）：墊上 3D 店的畫面；設定的底部按鈕改成「確定」（按了回暫停畫面） */
function wgDress(){if(!P)return;const m=document.querySelector('.modal');if(!m){return}
  if(P.api.bg&&!m.dataset.wg){m.dataset.wg='1';m.style.background='linear-gradient(#1a0e0899,#1a0e0899),url('+P.api.bg+') center/cover'}
  if(P.view==='set'){const ly=m.querySelector('[data-lyed]');if(ly)ly.closest('.how-row').remove();/* 排版是居酒屋營業畫面用的 */
    const b=m.querySelector('.btns [data-act=resume]');if(b){b.dataset.act='wgpsetok';b.textContent=T('確定')}}}
const wgMo=new MutationObserver(wgDress);
['modalLayer','homeModal'].forEach(id=>{const e=document.getElementById(id);if(e)wgMo.observe(e,{childList:true,subtree:true})});
/* 點空白處：暫停畫面＝繼續營業；設定／銀行＝回暫停畫面 */
document.addEventListener('click',e=>{if(!P||!e.target.classList||!e.target.classList.contains('modal'))return;e.stopPropagation();e.preventDefault();if(P.view==='pause')wgResume();else wgShowPause()},true);
window.wgPause=function(api){P={api,view:'pause'};wgShowPause()};
/* 2026-12-06 使用者定價 500 萬解鎖。開放當天已經玩過的（存檔已有和果子屋進度）免費保留；「開新的一局」wg 清空、要重新買 */
const WG_PRICE=5000000;
function wgOwned(o){o=o||wgWallet._o();return !!o&&(!!o.wgown||Object.keys(wgData(o)).length>0)}
window.wgOwned=wgOwned;
let wgSub=false;
function wgHome(){const o=wgWallet._o()||{coins:0},bk=wgSub?'shopback':ST&&(!R||R.settled)&&!HOME?'back':'closem';
  modal(`<h2>🍡 ${T('和果子屋')}</h2><h3 class="sh">${T('和果子屋・花錢解鎖')}</h3><div class="shop"><div class="up"><b>🍡 ${T('開一家和果子屋')}</b><p>${T('一家 3D 和菓子店：親手串糰子、包大福、刷抹茶，做好放進展示櫃交給客人。店裡的商店還能買新的和菓子和新廚房。')}</p><button class="btn" data-act="wgbuy" ${(o.coins||0)<WG_PRICE?'disabled':''}>${T('花 {0} 解鎖',yen(WG_PRICE))}</button>${(o.coins||0)<WG_PRICE?`<p class="hint">${T('還差 {0}',yen(WG_PRICE-Math.floor(o.coins||0)))}</p>`:''}</div></div><div class="btns"><button class="btn" data-act="${bk}">${T(wgSub?'回到商店':ST&&(!R||R.settled)&&!HOME?'回到今天':'關閉')}</button></div>`)}
function wgBuy(){const h=!ST;if(h)ST=load();let ok=false;
  if(ST&&!wgOwned(ST)&&ST.coins>=WG_PRICE){ST.coins-=WG_PRICE;ST.wgown=1;save();ok=true}
  if(h)ST=null;else if(!HOME)renderHUD();
  if(ok){toast(T('和果子屋開張了！'));wgIntro()}else wgHome()}
function wgHired(sv){return Object.keys((sv&&sv.staff)||{}).filter(k=>sv.staff[k]>0)}
function wgDutyBtn(sv){const h=wgHired(sv);if(!h.length)return '';return `<button class="btn alt" data-act="wgduty">👥 ${T(h.every(k=>sv.rest&&sv.rest[k])?'店員：休假':'店員：上班')}</button>`}
function wgDutyTap(){const home=!ST;if(home)ST=load();const sv=ST&&ST.wg,h=wgHired(sv);if(h.length){const off=h.every(k=>sv.rest&&sv.rest[k]);sv.rest=sv.rest||{};h.forEach(k=>sv.rest[k]=off?0:1);save()}if(home)ST=null;wgIntro()}
function wgIntro(){
  if(!wgOwned()){wgHome();return}
  wgAdopt();
  const sv=wgSave(),day=sv.day||1,o=(typeof ST!=='undefined'&&ST)||(typeof load==='function'&&load())||{};
  modal(`<h2>🍡 ${T('和果子屋')} <span style="font-size:16px;color:#7a4a2a">${T('第 {0} 天',day)}</span></h2>
  ${shopCards(o,'wg',back==='branch'?'pickbranch':'where',false)}
  <details class="infowrap"><summary>📖 ${T('這家店')}</summary><div><p>${T('營業時間 16:00 到 00:30。客人在展示櫃後面點單，你在工作台親手做：串糰子、烤醬油糰子、包草莓大福、刷抹茶，做好放進展示櫃，點展示櫃裡的和菓子交給客人。作業板是<b>自由</b>的：什麼都能疊、什麼都能串、什麼都能包，做出來的怪東西可以給點「隨便做！」的客人。商店可以買新的和菓子（蒸籠、煎餅台、烤箱、冷菓、糖飴五間新廚房），每道菜都能自己決定上架或下架。第一次玩可以按「新手教學」，小夜會帶你做第一份三色糰子。')}</p></div></details>
  <div class="btns"><button class="btn" data-act="wgopen">${T('開店營業')}</button>${wgDutyBtn(sv)}<button class="btn alt" data-act="wgshop">${T('商店')}</button><button class="btn alt" data-act="wgbook">📖 ${T('做法')}</button><button class="btn alt" data-act="wgtut">🎓 ${T('新手教學')}</button><button class="btn alt" data-act="home">${T('主頁')}</button></div>`);
  centerShopCar();
}
function wgOpen(mode){
  if(document.getElementById('wg3'))return;
  const o=document.createElement('div');o.id='wg3';
  o.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#f3e3c8';
  o.innerHTML='<iframe src="dev/wagashi3d/wagashi.html?ingame&'+mode+'=1&lang='+encodeURIComponent(typeof LANG==='string'?LANG:'')+'&t='+Date.now()+'" title="和果子屋" style="border:0;width:100%;height:100%;display:block"></iframe>';
  const backBtn=document.createElement('button');backBtn.type='button';backBtn.textContent='‹ 回遊戲';
  backBtn.style.cssText='position:fixed;left:max(10px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));z-index:2147483001;padding:10px 18px;border:0;border-radius:12px;background:#4a2c14;color:#fff3db;font:700 16px/1.2 -apple-system,"PingFang TC","Noto Sans TC",sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.35);cursor:pointer';
  backBtn.addEventListener('click',()=>wgClose());o.appendChild(backBtn);
  document.body.appendChild(o);
}
window.wgAct=function(act,a){
  if(!/^wg[a-z0-9]*$/.test(act))return;
  if(act==='wg'||act==='wghome'){wgSub=!!(a&&a.closest&&a.closest('.shopsw,.brpick'));back=a&&a.closest&&a.closest('.brpick')?'branch':'intro';wgIntro();return}
  if(act==='wgbuy'){wgBuy();return}
  if(act==='wgduty'){wgDutyTap();return}
  if(/^wg(open|shop|book|tut)$/.test(act)&&!wgOwned()){wgHome();return}
  if(act==='wgopen')wgOpen('go');
  else if(act==='wgshop')wgOpen('shop');
  else if(act==='wgbook')wgOpen('book');
  else if(act==='wgtut')wgOpen('tut');
  else if(!P)return;
  else if(act==='wgpresume')wgResume();
  else if(act==='wgpset'){P.view='set';sndWake();showSndModal(true);wgDress()}
  else if(act==='wgpsetok')wgShowPause();
  else if(act==='wgpbank')wgShowBank();
  else if(act==='wgploanpick'){const i=$('wgLoanAmt');if(i){i.value=a.dataset.amt;wgLoanPreview()}}
  else if(act==='wgploanok')wgTakeLoan();
  else if(act==='wgprestart')wgClose();
  else if(act==='wgphome')wgClose(true);
  else if(act==='wgptune'){const api=P.api;P=null;closeModal();wgFrame(true);api.tune()}
};
})();
