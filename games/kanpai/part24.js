/* 湯屋「月見湯」dev/yuya/yuya.html（2026-12-23）：全螢幕 iframe。進度放主存檔的 yuya 欄位（跟 okf、wg 一樣跟著整份存檔走，
   不用 mergeRec、不改 Firebase 規則）；錢包跟其他店共用；照片只存這台裝置。iframe 按「回選店」postMessage {type:'yuyax'} 關掉。 */
(function(){
const ok=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
window.yuyaStore={
  get(){const o=wgWallet._o();return o?JSON.stringify(ok(o.yuya)?o.yuya:{}):null},
  put(str){const o=wgWallet._o();if(!o)return false;let v=null;try{v=JSON.parse(str)}catch(e){}if(!ok(v))return false;o.yuya=v;wgWallet._write(o);return true},
  coins(){return wgWallet.get()},
  pay(n){n=Math.floor(+n||0);if(n>0&&n<=100000)wgWallet.add(n)},
  spend(n){n=Math.floor(+n||0);if(!(n>0)||wgWallet.get()<n)return false;wgWallet.add(-n);return true}
};
window.addEventListener('message',e=>{const o=document.getElementById('yu3');if(o&&(e.origin===location.origin||e.origin==='https://harrychu0201-web.github.io')&&e.source===o.firstChild.contentWindow&&e.data&&e.data.type==='yuyax'){o.remove();try{showDayIntro()}catch(x){}}});
/* 買店：存檔欄位 yuown，跟 wgown 一樣跟著整份主存檔走 */
const YU_PRICE=10000;
window.yuOwned=function(o){o=o||wgWallet._o();return !!o&&(!!o.yuown||(ok(o.yuya)&&Object.keys(o.yuya).length>0))};
window.yuHome=function(){const o=wgWallet._o()||{coins:0},no=(o.coins||0)<YU_PRICE,bk=ST&&(!R||R.settled)&&!HOME;
  modal(`<h2>♨️ ${T('月見湯')}</h2><h3 class="sh">${T('月見湯・花錢解鎖')}</h3><div class="shop"><div class="up"><b>♨️ ${T('開一家湯屋')}</b><p>${T('自己燒水、配湯，看客人泡出各種奇怪的樣子。大浴場可以一次顧好幾池，什麼都能丟進去。')}</p><button class="btn" data-act="yubuy" ${no?'disabled':''}>${T('花 {0} 解鎖',yen(YU_PRICE))}</button>${no?`<p class="hint">${T('還差 {0}',yen(YU_PRICE-Math.floor(o.coins||0)))}</p>`:''}</div></div><div class="btns"><button class="btn" data-act="${bk?'back':'closem'}">${T(bk?'回到今天':'關閉')}</button></div>`)};
window.yuBuy=function(){const h=!ST;if(h)ST=load();let b=false;
  if(ST&&!yuOwned(ST)&&ST.coins>=YU_PRICE){ST.coins-=YU_PRICE;ST.yuown=1;save();b=true}
  if(h)ST=null;else if(!HOME)renderHUD();
  if(b){toast(T('月見湯開張了！'));yuyaOpen()}else yuHome()};
window.yuyaOpen=function(){
  if(document.getElementById('yu3'))return;if(!yuOwned()){yuHome();return}
  const o=document.createElement('div');o.id='yu3';o.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#1e3a70';
  o.innerHTML='<iframe allow="web-share" src="dev/yuya/yuya.html?ingame&lang='+LANG+'&t='+Date.now()+'" title="月見湯" style="border:0;width:100%;height:100%;display:block"></iframe>';
  document.body.appendChild(o);
  const back=document.createElement('button');back.type='button';back.textContent='‹ 本店';
  back.style.cssText='position:fixed;left:max(10px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));z-index:2147483001;padding:10px 18px;border:0;border-radius:12px;background:#1e3a70;color:#fff3db;font:700 16px/1.2 -apple-system,"PingFang TC","Noto Sans TC",sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.35);cursor:pointer';
  back.onclick=()=>{o.remove();back.remove();try{showDayIntro()}catch(x){}};
  document.body.appendChild(back);
  const obs=new MutationObserver(()=>{if(!document.getElementById('yu3')){back.remove();obs.disconnect()}});
  obs.observe(document.body,{childList:true});
};
})();
