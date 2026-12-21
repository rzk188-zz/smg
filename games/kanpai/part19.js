/* 大阪燒工坊（2026-12-10）：大阪燒店的「自己做一份」，3D 小遊戲 dev/okonomi3d/okonomi.html，全螢幕 iframe 疊在最上層。
   一次專心做一份大阪燒，做完評分、給結局、收進圖鑑。進度（做過幾份、最高分、解鎖的結局）放主存檔的 okf 欄位，
   跟和果子屋的 wg 一樣跟著整份存檔走（不另外上雲端、不用 mergeRec）；卡片縮圖只存在這台裝置。iframe 按「回大阪燒店」postMessage {type:'okfx'} 關掉。 */
(function(){
function okfOK(v){return !!v&&typeof v==='object'&&!Array.isArray(v)}
window.okfStore={
  get(){const o=wgWallet._o();return o?JSON.stringify(okfOK(o.okf)?o.okf:{}):null},
  put(str){const o=wgWallet._o();if(!o)return false;let v=null;try{v=JSON.parse(str)}catch(e){}if(!okfOK(v))return false;o.okf=v;wgWallet._write(o);return true},
  /* 大阪燒工坊接客的收入（2026-12-13） */
  pay(n){n=Math.floor(+n||0);if(n>0&&n<=100000)wgWallet.add(n)}
};
function okfClose(){const o=document.getElementById('okf3');if(o)o.remove()}
/* iframe 經 base 從官方站載入（跨來源），回店訊息 origin 是官方站不是貓窩，只認 location.origin 會擋掉（同招牌菜工房 v1391 修法） */
window.addEventListener('message',e=>{if((e.origin!==location.origin&&e.origin!=='https://harrychu0201-web.github.io')||!e.data||e.data.type!=='okfx')return;const f=document.querySelector('#okf3 iframe');if(!f||e.source!==f.contentWindow)return;okfClose()});
window.okfOpen=function(){
  if(document.getElementById('okf3'))return;
  const o=document.createElement('div');o.id='okf3';o.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#1d100b';
  o.innerHTML='<iframe src="dev/okonomi3d/okonomi.html?ingame&lang=zh-Hant&t='+Date.now()+'" title="大阪燒工坊" style="border:0;width:100%;height:100%;display:block"></iframe>';
  const back=document.createElement('button');back.type='button';back.textContent='‹ 回大阪燒店';
  back.style.cssText='position:fixed;left:max(10px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));z-index:2147483001;padding:10px 18px;border:0;border-radius:12px;background:#4a2c14;color:#fff3db;font:700 16px/1.2 -apple-system,"PingFang TC","Noto Sans TC",sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.35);cursor:pointer';
  back.addEventListener('click',okfClose);o.appendChild(back);
  document.body.appendChild(o);
};
})();
