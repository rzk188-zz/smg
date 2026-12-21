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
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.type==='okfx')okfClose()});
window.okfOpen=function(){
  if(document.getElementById('okf3'))return;
  const o=document.createElement('div');o.id='okf3';o.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#1d100b';
  o.innerHTML='<iframe allow="web-share" src="dev/okonomi3d/okonomi.html?ingame&lang='+LANG+'&t='+Date.now()+'" title="大阪燒工坊" style="border:0;width:100%;height:100%;display:block"></iframe>';
  document.body.appendChild(o);
};
})();
