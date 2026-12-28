/* ===== 📐 排版編輯（作者／美術工坊權限，2026-11-14） =====
   在遊戲裡直接拖曳、微調、放大縮小任何按鈕／圖片／面板；重疊的地方標紅框、超出畫面的標橘框。
   規則：{q:選擇器, c:所在對話框的特徵（空＝不在對話框裡）, sc:''＝所有畫面／'iz:land'＝只有這家店, x,y:位移(px), s:縮放}
   LYOV＝玩家看到的版本（作者按「匯出」貼給 Claude 後寫進這裡）；作者本機有草稿時用草稿，切成玩家視角就看回 LYOV。
   只動 CSS 的 translate／scale 屬性，不改任何存檔，也不改元素原本的 transform。 */
const LYOV_BAKED=/*LYOV*/[{"q":"button[data-act=\"homecat\"]","c":"","sc":"","x":-2.4,"y":1.6,"s":1}]/*LYOV*/;
/* 作者按「發布」會把排版存到資料庫 artov/ly，玩家開遊戲時同步，並留一份在本機（下次開遊戲一開始就套上，不用等網路）。沒發布過就用上面寫死的版本。 */
const LYPUBKEY='izakaya-lyov';
function lyPubOk(a){return Array.isArray(a)&&a.length<=300&&a.every(r=>r&&typeof r==="object"&&typeof r.q==="string")}
let LYOV=(()=>{try{const a=JSON.parse(localStorage.getItem(LYPUBKEY)||"null");if(lyPubOk(a))return a}catch(e){}return LYOV_BAKED})();
/* 玩家端：收到資料庫裡發布的排版就換上去，立刻重套 */
function lySetPub(a){if(!lyPubOk(a))return;const same=JSON.stringify(a)===JSON.stringify(LYOV);LYOV=a;try{localStorage.setItem(LYPUBKEY,JSON.stringify(a))}catch(e){}if(same)return;try{lyObserve();lyApply()}catch(e){}}
const LYKEY='izakaya-lyed',LYONKEY='izakaya-lyed-on';
const LY={pass:false,on:false,sel:false,rules:null,el:null,rule:null,k:1,step:1,undo:[],styled:new Map(),top:false,drag:null,rs:null,olOn:true,olT:0,obs:null,raf:0,rep:null,cnt:0};
function lyCan(){try{return canArt()}catch(e){return false}}
function lyDraft(){try{const v=JSON.parse(localStorage.getItem(LYKEY)||'null');return v&&Array.isArray(v.r)?v.r:null}catch(e){return null}}
function lyRules(){if(LY.on&&LY.rules)return LY.rules;let pv=false;try{pv=pview()}catch(e){}return pv?LYOV:(lyDraft()||LYOV)}
/* 2026/11/18：排版不再一動就自動存。調整只先放在 LY.rules；按「⏸操作」回去玩或「✕」關掉時，有改過就問要不要儲存（不存就回到這次打開前的樣子） */
function lySave(){LY.dirty=JSON.stringify(LY.rules)!==LY.base}
function lyCommit(){try{if(JSON.stringify(LY.rules)===JSON.stringify(LYOV))localStorage.removeItem(LYKEY);else localStorage.setItem(LYKEY,JSON.stringify({v:1,r:LY.rules}))}catch(e){}LY.base=JSON.stringify(LY.rules);LY.dirty=false}
function lyDiscard(){LY.rules=JSON.parse(LY.base||'[]');LY.dirty=false;LY.undo=[];lyApply();if(LY.el&&LY.el.isConnected)lySelect(LY.el)}
function lyAsk(next){if(!LY.dirty)return next();let o=document.getElementById('lyOut');if(o)o.remove();LY.after=next;
  o=document.createElement('div');o.id='lyOut';o.className='lyask';
  o.innerHTML=`<b style="font-size:16px">要儲存這次的排版嗎？</b><p style="margin:6px 0">剛剛移動、縮放過的東西還沒存。儲存後只有你這台裝置看得到，要給玩家看還是要到「💾匯出」按「🚀 發布」。</p>
  <div class="r"><button data-lyo="save">儲存</button><button class="alt" data-lyo="nosave">不儲存（回到改之前）</button><button class="alt" data-lyo="stay">繼續排版</button></div>`;
  document.body.appendChild(o)}
function lyId(r){return (r.sc||'')+'|'+(r.c||'')+'|'+r.q+(r.st?'@'+r.st:'')}
function lyScopeNow(){return (typeof CUR!=='undefined'?CUR:'')+':'+(typeof LAY!=='undefined'?LAY:'')}
/* 對話框特徵：卡片裡前三個不同的按鈕動作（跟語言無關）；沒有按鈕就用標題字 */
const LY_GEN=new Set(['home','close','back','x','ok','cancel','closeM']);
function lyCards(){return document.querySelectorAll('#modalLayer .card,#homeModal .card')}
function lySig(card){const a=[];card.querySelectorAll('[data-act]').forEach(b=>{const v=b.dataset.act;if(v&&!LY_GEN.has(v)&&!a.includes(v)&&a.length<3)a.push(v)});
  if(a.length)return a.join(',');const h=card.querySelector('h2,h3');return h?'h:'+h.textContent.trim().slice(0,30):'*'}
function lyCardOk(card,sig){if(sig==='*')return true;if(sig.startsWith('h:')){const h=card.querySelector('h2,h3');return !!h&&h.textContent.trim().slice(0,30)===sig.slice(2)}
  return sig.split(',').some(v=>card.querySelector('[data-act="'+CSS.escape(v)+'"]'))}
function lyMatch(r){if(r.sc&&r.sc!==lyScopeNow())return [];if(r.st&&r.st!==(typeof ARTSTYLE!=='undefined'?ARTSTYLE:''))return [];
  try{if(r.c){const out=[];lyCards().forEach(cd=>{if(!lyCardOk(cd,r.c))return;if(!r.q)out.push(cd);else cd.querySelectorAll(r.q).forEach(e=>out.push(e))});return out}
    return Array.from(document.querySelectorAll(r.q)).filter(e=>!lyBarFrame(e))}catch(e){return []}}
/* SVG 群組本身常帶 transform="translate() scale()"，CSS 的 scale 屬性會套在它外面又以「沒套 transform 的位置」當中心，縮放時整個飄走。
   所以 SVG 的縮放自己組：以它現在在畫面上的中心縮放，再接回原本的 transform（位移仍用 translate 屬性）。 */
function lySvgXf(e,sc){try{const b=e.getBBox(),t=e.transform&&e.transform.baseVal,m=t&&t.numberOfItems?t.consolidate().matrix:{a:1,b:0,c:0,d:1,e:0,f:0},cx0=b.x+b.width/2,cy0=b.y+b.height/2,
  cx=m.a*cx0+m.c*cy0+m.e,cy=m.b*cx0+m.d*cy0+m.f;
  return 'translate('+cx+'px,'+cy+'px) scale('+sc+') translate('+(-cx)+'px,'+(-cy)+'px) matrix('+m.a+','+m.b+','+m.c+','+m.d+','+m.e+','+m.f+')'}catch(x){return ''}}
function lyApply(){const now=new Map();
  for(const r of lyRules()){const tx=(r.x||r.y)?(r.x||0)+'px '+(r.y||0)+'px':'',s=r.s&&r.s!==1?String(r.s):'';
    for(const e of lyMatch(r)){if(e.closest('#lyBar,#lyOv,#lyOut'))continue;now.set(e,1);if(e.style.translate!==tx)e.style.translate=tx;if(e instanceof SVGGraphicsElement){const xf=s?lySvgXf(e,s):'';if(e.style.transform!==xf)e.style.transform=xf;if(e.style.scale)e.style.scale=''}else if(e.style.scale!==s)e.style.scale=s}}
  for(const [e] of LY.styled)if(!now.has(e)){e.style.translate='';e.style.scale='';if(e instanceof SVGGraphicsElement)e.style.transform=''}
  LY.styled=now}
function lyObserve(){if(LY.obs)return;LY.obs=new MutationObserver(()=>lyApply());LY.obs.observe(document.body,{childList:true,subtree:true})}
/* ---- 點到哪一個 ---- */
const LY_BAN=new Set(['wrap','box','game','bg','counter','custLayer','stations','fx','modalLayer','homeModal','homeLayer','lyBar','lyOv','lyOut']);
const LY_MEAN='[data-lyk],button,[data-act],[data-ast],[id],.st,.pgbtn,img,.up,.plaque,.card,.lbl,.bubble,.btn,h2,h3,p,label,input,select,textarea,canvas';
function lyOk(e){return e&&e.nodeType===1&&e!==document.body&&e!==document.documentElement&&!LY_BAN.has(e.id)&&!e.classList.contains('modal')&&!e.classList.contains('layer')&&!lyBarFrame(e)}
/* 月影酒吧：背景圖、整個場景、外框都不能選；吧台上的東西、文字框、按鈕可以 */
function lyBarFrame(e){return e.id==='barx'||!!(e.closest&&e.closest('#barx')&&e.matches('.bx-in,.bx-face,.bxs,.bxs-bg,.bxs-cust,#bxmsg'))}
/* 背景是 SVG（pointer-events:none，點不到），用座標找裡面最小的圖形群組：菜單木牌、舊畫風的燈籠／酒瓶／招牌都能選。
   新畫風的燈籠、電視、暖簾是畫在同一張背景圖裡的像素，沒有獨立的東西可以選。 */
function lyBgPick(x,y){const bg=document.getElementById('bg');if(!bg)return null;const gr=document.getElementById('game')||bg,G=gr.getBoundingClientRect();let best=null,ba=1e12;
  for(const g of bg.querySelectorAll('g')){if(g.closest('defs,clipPath,mask,pattern'))continue;const r=g.getBoundingClientRect(),a=r.width*r.height;
    if(r.width<12||r.height<12||a>G.width*G.height*.3)continue;if(x<r.left||x>r.right||y<r.top||y>r.bottom)continue;if(a<ba){ba=a;best=g}}
  return best}
function lyBgHint(x,y){const bg=document.getElementById('bg');if(!bg||!bg.querySelector(':scope > svg image'))return false;const r=bg.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom}
function lyPick(t,x,y){let e=t;while(e&&e instanceof SVGElement&&e.ownerSVGElement)e=e.ownerSVGElement;
  while(e&&e!==document.body){if(lyOk(e)&&e.matches(LY_MEAN))return e;e=e.parentElement}
  if(t&&t.closest&&t.closest('#barx')){lyMsg('這是酒吧的背景圖，不能移動；請點吧台上的東西、文字框或按鈕');return null}
  if(x!=null){const g=lyBgPick(x,y);if(g)return g;if(lyBgHint(x,y))lyMsg('這是整張背景圖裡的圖案，沒辦法單獨移動（舊畫風可以）')}
  return null}
function lyUp(el){let p=el&&el.parentElement;while(p&&p!==document.body){if(lyOk(p))return p;p=p.parentElement}return el}
/* ---- 產生選擇器 ---- */
function lyDataSel(e){let s=e.tagName.toLowerCase();for(const a of e.attributes)if(/^data-/.test(a.name)&&a.name!=='data-close'&&a.value.length<60)s+='['+a.name+'="'+CSS.escape(a.value)+'"]';return s}
function lyPath(el,base){const seg=[];let e=el;while(e&&e!==base){const p=e.parentElement;if(!p)break;const same=Array.from(p.children).filter(x=>x.tagName===e.tagName);seg.unshift(e.tagName.toLowerCase()+(same.length>1?':nth-of-type('+(same.indexOf(e)+1)+')':''));e=p}return seg.join(' > ')}
function lyUniqId(e,root){return e.id&&!/\d{4,}/.test(e.id)&&(root||document).querySelectorAll('#'+CSS.escape(e.id)).length===1}
function lyQ(el){const card=el.closest('#modalLayer .card,#homeModal .card'),ds=lyDataSel(el),hasD=ds.includes('[');
  if(card){const c=lySig(card);if(el===card)return {q:'',c};
    if(lyUniqId(el,card))return {q:'#'+CSS.escape(el.id),c};
    if(hasD&&card.querySelectorAll(ds).length===1)return {q:ds,c};
    return {q:':scope > '+lyPath(el,card),c}}
  if(lyUniqId(el))return {q:'#'+CSS.escape(el.id),c:''};
  if(hasD&&document.querySelectorAll(ds).length===1)return {q:ds,c:''};
  let a=el.parentElement;while(a&&a!==document.body&&!lyUniqId(a))a=a.parentElement;
  if(a&&a!==document.body){const b='#'+CSS.escape(a.id);if(hasD&&a.querySelectorAll(ds).length===1)return {q:b+' '+ds,c:''};return {q:b+' > '+lyPath(el,a),c:''}}
  return {q:'body > '+lyPath(el,document.body),c:''}}
function lyName(el){if(!el)return '';const t=(el.getAttribute('aria-label')||el.textContent||'').replace(/\s+/g,' ').trim();
  return (t?t.slice(0,12):'')||el.dataset.act||el.id||el.tagName.toLowerCase()}
/* 舞台有縮放：手指移動 1px ≠ 元素移動 1px，選到時量一次比例 */
function lyRatio(el){const r=LY.rule,x=r.x||0,y=r.y||0,a=el.getBoundingClientRect().left;el.style.translate=(x+100)+'px '+y+'px';const b=el.getBoundingClientRect().left;el.style.translate=(x||y)?x+'px '+y+'px':'';const k=(b-a)/100;return k>.01?k:1}
function lySelect(el){LY.el=el||null;LY.rule=null;
  if(el){const {q,c}=lyQ(el),sc=el.closest('#stations,#custLayer,#fx,#bg')?lyScopeNow():'',st=el.closest('#bg')?ARTSTYLE:'',id=lyId({q,c,sc,st});
    LY.rule=LY.rules.find(r=>lyId(r)===id)||(st?{q,c,sc,st,x:0,y:0,s:1}:{q,c,sc,x:0,y:0,s:1});LY.k=lyRatio(el);
    /* 工具列自動躲開選到的東西：東西在下半部，工具列就移到上面 */
    const rc=el.getBoundingClientRect(),top=rc.top+rc.height/2>innerHeight/2;if(top!==LY.top){LY.top=top;lyBar()}}
  lyDraw()}
function lyFix(r){r.x=Math.round((r.x||0)*10)/10;r.y=Math.round((r.y||0)*10)/10;r.s=Math.round(Math.max(.2,Math.min(5,r.s||1))*100)/100}
function lyStore(r){const id=lyId(r),i=LY.rules.findIndex(x=>x===r||lyId(x)===id),empty=!r.x&&!r.y&&(r.s||1)===1;
  if(i<0&&!empty)LY.rules.push(r);else if(i>=0&&empty)LY.rules.splice(i,1);else if(i>=0&&LY.rules[i]!==r)LY.rules[i]=r}
function lyPushUndo(){LY.undo.push(JSON.stringify(LY.rules));if(LY.undo.length>100)LY.undo.shift()}
function lyEdit(fn,noUndo){const r=LY.rule;if(!r)return;if(!noUndo)lyPushUndo();fn(r);lyFix(r);lyStore(r);lySave();lyApply();lyDraw()}
function lyUndo(){const s=LY.undo.pop();if(!s)return lyMsg('沒有可以復原的');LY.rules=JSON.parse(s);lySave();lyApply();if(LY.el&&LY.rule){const id=lyId(LY.rule);LY.rule=LY.rules.find(r=>lyId(r)===id)||Object.assign(LY.rule,{x:0,y:0,s:1})}lyDraw()}
function lyScope(){const r=LY.rule;if(!r)return;lyPushUndo();const i=LY.rules.indexOf(r);if(i>=0)LY.rules.splice(i,1);
  r.sc=r.sc?'':lyScopeNow();const id=lyId(r),j=LY.rules.findIndex(x=>lyId(x)===id);if(j>=0)LY.rules.splice(j,1);lyStore(r);lySave();lyApply();lyDraw()}
/* ---- 畫面：工具列、選取框、紅框 ---- */
const LY_CSS=`#lyBar{position:fixed;left:0;right:0;bottom:0;z-index:2147483600;display:flex;gap:2px;align-items:center;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:4px max(6px,var(--sa-right,env(safe-area-inset-right,0px))) calc(4px + var(--sa-bottom,env(safe-area-inset-bottom,0px))) max(6px,var(--sa-left,env(safe-area-inset-left,0px)));background:#1d2733ee;font:14px/1.1 system-ui,sans-serif;color:#fff;touch-action:manipulation;-webkit-user-select:none;user-select:none}
#lyBar.top{top:0;bottom:auto;padding-top:calc(4px + var(--sa-top,env(safe-area-inset-top,0px)));padding-bottom:4px}
#lyBar button{flex:0 0 auto;min-width:44px;height:44px;padding:0 4px;border:0;border-radius:8px;background:#3a4b5e;color:#fff;font:inherit;font-size:15px;cursor:pointer}
#lyBar button:active{background:#5a7590}#lyBar button.on{background:#1f8a5a}#lyBar button.warn{background:#b8402c}#lyBar .lysep{width:1px;height:30px;background:#ffffff33;flex:0 0 auto}
#lyBar.mini,#lyBar.mini.top{left:23%;right:auto;top:calc(6px + var(--sa-top,env(safe-area-inset-top,0px)));bottom:auto;border-radius:24px;padding:3px;background:#1d2733cc} /* 暫停時的小按鈕放在上排左邊空的地方：遊戲中 HUD 這段是空的，首頁是標題字 */
#lyOv{position:fixed;inset:0;z-index:2147483650;pointer-events:none}
#lyOv .lysel{position:fixed;border:2px dashed #2aa8ff;box-shadow:0 0 0 1px #fff8;border-radius:3px}
#lyOv .lyh{position:absolute;right:-17px;bottom:-17px;width:34px;height:34px;border-radius:50%;background:#2aa8ff;border:2px solid #fff;pointer-events:auto;touch-action:none;display:flex;align-items:center;justify-content:center;color:#fff;font:bold 16px system-ui}
#lyOv .lytag{position:absolute;left:-2px;bottom:100%;margin-bottom:3px;white-space:nowrap;background:#2aa8ff;color:#fff;font:12px/1.3 system-ui,sans-serif;padding:2px 6px;border-radius:5px}
#lyOv .lytag.below{bottom:auto;top:100%;margin:3px 0 0}
#lyOv .lyol{position:fixed;background:#ff2a2a40;border:2px solid #ff2a2a}#lyOv .lyof{position:fixed;border:2px dashed #ff9a1a;background:#ff9a1a22}
#lyOut{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483700;width:min(560px,92vw);max-height:86vh;overflow:auto;background:#fffaf0;color:#3a2414;border:3px solid #7a4a2a;border-radius:14px;padding:12px 14px;font:14px/1.5 system-ui,sans-serif;box-shadow:0 8px 30px #0008}
#lyOut textarea{width:100%;box-sizing:border-box;height:90px;font:12px monospace;background:#fff;color:#333;border:1px solid #c9a77a;border-radius:6px}#lyOut .r{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
#lyOut button{min-height:44px;padding:0 14px;border-radius:10px;border:2px solid #7a4a2a;background:#ffd98a;font:inherit;font-weight:bold;color:#3a2414}#lyOut button.alt{background:#fff}`;
function lyMsg(t){let m=document.getElementById('lyMsg');if(!m){m=document.createElement('div');m.id='lyMsg';m.style.cssText='position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:2147483800;background:#1d2733;color:#fff;padding:8px 14px;border-radius:10px;font:14px system-ui;pointer-events:none';document.body.appendChild(m)}
  m.textContent=t;m.style.display='block';clearTimeout(m._t);m._t=setTimeout(()=>{m.style.display='none'},1800)}
function lyBarHTML(){if(!LY.sel)return `<button data-ly="max" title="繼續排版">📐</button>`;
  const r=LY.rule;return `<button data-ly="min" title="收起排版回去玩（要再調整從 ⚙️ 設定 → 📐 開啟排版）">⏸操作</button><button data-ly="go" class="on" title="真的按下選到的按鈕（進入成就、排行榜、商店…），排版工具不會關">👆進入</button><button data-ly="pos" title="工具列擋到東西時，換到畫面另一邊">⇅換邊</button><button data-ly="up" title="改選外面那一層">⬆外</button>`+
  `<button data-ly="mv" data-d="-1,0">◀</button><button data-ly="mv" data-d="0,-1">▲</button><button data-ly="mv" data-d="0,1">▼</button><button data-ly="mv" data-d="1,0">▶</button>`+
  `<button data-ly="sc" data-d="-1">－</button><button data-ly="sc" data-d="1">＋</button><button data-ly="step" title="每按一下移動幾格">${LY.step}格</button>`+
  `<button data-ly="reset" title="這一個回到原本的位置">↺</button><button data-ly="undo" title="復原上一步">↶</button>`+
  `<button data-ly="scope" title="這個調整只套用在這家店，或所有畫面">${r&&r.sc?'限這家店':'全畫面'}</button>`+
  `<button data-ly="ol" class="${LY.olOn?(LY.cnt?'warn':'on'):''}" title="紅框：重疊；橘框：超出畫面">🔲${LY.olOn?LY.cnt:'關'}</button><button data-ly="out">💾匯出</button><button data-ly="close" title="關掉排版工具">✕</button>`}
function lyBar(){let b=document.getElementById('lyBar');if(!LY.on){if(b)b.remove();return}
  if(!document.getElementById('lyCss')){const s=document.createElement('style');s.id='lyCss';s.textContent=LY_CSS;document.head.appendChild(s)}
  if(!b){b=document.createElement('div');b.id='lyBar';document.body.appendChild(b)}
  b.className=(LY.top?'top ':'')+(LY.sel?'':'mini');b.innerHTML=lyBarHTML()}
function lyOv(){let o=document.getElementById('lyOv');if(!LY.on||!LY.sel){if(o)o.remove();return null}
  if(!o){o=document.createElement('div');o.id='lyOv';o.innerHTML='<div class="lyols"></div><div class="lysel" hidden><span class="lytag"></span><span class="lyh">⤡</span></div>';document.body.appendChild(o)}return o}
function lyDraw(){const o=lyOv();if(!o)return;const box=o.querySelector('.lysel');
  if(LY.el&&!LY.el.isConnected&&LY.rule){LY.el=lyMatch(LY.rule)[0]||null;if(LY.el)LY.k=lyRatio(LY.el)}
  if(!LY.el){box.hidden=true;return}const r=LY.el.getBoundingClientRect(),R=LY.rule||{};
  box.hidden=false;Object.assign(box.style,{left:r.left+'px',top:r.top+'px',width:Math.max(4,r.width)+'px',height:Math.max(4,r.height)+'px'});
  const tg=box.querySelector('.lytag');tg.classList.toggle('below',r.top<(LY.top?84:30));
  const n=LY.rule?lyMatch(LY.rule).length:1;
  tg.textContent=lyName(LY.el)+'　'+(R.x||0)+', '+(R.y||0)+(R.s&&R.s!==1?'　×'+R.s:'')+(R.sc?'　（只這家店）':'')+(n>1?'　同款 '+n+' 個一起動':'')}
/* 重疊檢查：只看最上面那層（有對話框就只看對話框裡面） */
const LY_CAND='button,[data-act],[data-ast],.st,.pgbtn,img,.up,.plaque,.bubble,.btn,.lbl,h2,input,select,textarea,canvas';
function lyClip(e,root){let r=e.getBoundingClientRect(),x0=r.left,y0=r.top,x1=r.right,y1=r.bottom;let p=e.parentElement;
  while(p&&p!==document.body){const cs=getComputedStyle(p);if(cs.overflowX!=='visible'||cs.overflowY!=='visible'){const q=p.getBoundingClientRect();x0=Math.max(x0,q.left);y0=Math.max(y0,q.top);x1=Math.min(x1,q.right);y1=Math.min(y1,q.bottom)}if(p===root)break;p=p.parentElement}
  return {x0,y0,x1,y1,full:r}}
function lyCheck(){const o=document.getElementById('lyOv');if(!o)return;const box=o.querySelector('.lyols');
  if(!LY.olOn){box.innerHTML='';LY.cnt=0;return}
  let H=false;try{H=HOME}catch(e){}
  const root=document.querySelector('#modalLayer .modal')||document.querySelector('#homeModal .modal')||(H&&document.getElementById('homeLayer'))||document.getElementById('wrap');if(!root){box.innerHTML='';return}
  const W=innerWidth,Hh=innerHeight,list=[];
  for(const e of root.querySelectorAll(LY_CAND)){if(list.length>=300)break;if(e.closest('#lyBar,#lyOv,#lyOut,#custLayer,#fx'))continue; /* 客人本來就會站在吧台後面、泡泡蓋在上面，不算 */
    if(e.checkVisibility&&!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;
    const c=lyClip(e,root);if(c.x1-c.x0<3||c.y1-c.y0<3)continue;if((c.x1-c.x0)*(c.y1-c.y0)>W*Hh*.35)continue;if(c.x1<0||c.y1<0||c.x0>W||c.y0>Hh)continue;list.push({e,c})}
  let h='',n=0;
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const a=list[i],b=list[j];if(a.e.contains(b.e)||b.e.contains(a.e))continue;
    const x0=Math.max(a.c.x0,b.c.x0),y0=Math.max(a.c.y0,b.c.y0),x1=Math.min(a.c.x1,b.c.x1),y1=Math.min(a.c.y1,b.c.y1);
    if(x1-x0>=4&&y1-y0>=4){n++;if(n<=60)h+=`<div class="lyol" style="left:${x0}px;top:${y0}px;width:${x1-x0}px;height:${y1-y0}px"></div>`}}
  for(const {c} of list){const f=c.full;if(f.left<-2||f.top<-2||f.right>W+2||f.bottom>Hh+2){if(c.x0<=f.left+1&&c.x1>=f.right-1&&c.y0<=f.top+1&&c.y1>=f.bottom-1){n++;const x0=Math.max(0,f.left),y0=Math.max(0,f.top);h+=`<div class="lyof" style="left:${x0}px;top:${y0}px;width:${Math.max(4,Math.min(W,f.right)-x0)}px;height:${Math.max(4,Math.min(Hh,f.bottom)-y0)}px"></div>`}}}
  box.innerHTML=h;if(n!==LY.cnt){LY.cnt=n;const b=document.querySelector('#lyBar [data-ly="ol"]');if(b){b.textContent='🔲'+n;b.className=n?'warn':'on'}}}
function lyLoop(){LY.raf=0;if(!LY.on||!LY.sel)return;lyDraw();const t=performance.now();if(t-LY.olT>900&&!LY.drag&&!LY.rs){LY.olT=t;lyCheck()}LY.raf=requestAnimationFrame(lyLoop)}
function lyKick(){if(!LY.raf&&LY.on&&LY.sel)LY.raf=requestAnimationFrame(lyLoop)}
/* ---- 開關 ---- */
function lyOpen(min){if(!lyCan())return;LY.on=true;LY.sel=!min;try{LY.top=!!R&&!HOME}catch(e){}LY.rules=JSON.parse(JSON.stringify(lyDraft()||LYOV));LY.undo=[];LY.base=JSON.stringify(LY.rules);LY.dirty=false;
  try{localStorage.setItem(LYONKEY,'1')}catch(e){}lyObserve();lyBar();lyOv();lyApply();lyKick();if(!min)lyMsg('點一下選它；👆進入＝真的按下去；工具列擋到東西就按 ⇅換邊')}
function lyClose(){LY.on=false;LY.sel=false;LY.el=null;LY.rule=null;try{localStorage.removeItem(LYONKEY)}catch(e){}
  ['lyBar','lyOv','lyOut'].forEach(id=>{const e=document.getElementById(id);if(e)e.remove()});lyApply()}
function lyMode(on){LY.sel=on;if(!on){LY.drag=null;LY.rs=null}if(on&&!LY.el){try{LY.top=!!R&&!HOME}catch(e){}}lyBar();lyOv();if(on){lyDraw();LY.olT=0;lyKick()}}
/* 排版中點到的東西只會被選取；要真的進入某個畫面，選它再按 👆進入（排版工具不會關，進去後照樣可以點選、移動） */
function lyGo(){const e=LY.el;if(!e||!e.isConnected)return lyMsg('先點一個東西');
  const r=e.getBoundingClientRect(),o={bubbles:true,cancelable:true,composed:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:77,pointerType:'touch',isPrimary:true,view:window};
  LY.pass=true;try{try{e.dispatchEvent(new PointerEvent('pointerdown',o));e.dispatchEvent(new PointerEvent('pointerup',o))}catch(x){}e.click()}finally{LY.pass=false}
  lyMsg('已按下：'+lyName(e));setTimeout(()=>{lyApply();LY.olT=0;if(!LY.el||!LY.el.isConnected){LY.el=null;LY.rule=null;lyBar()}lyDraw()},350)}
function lyMove(dx,dy){if(!LY.rule)return lyMsg('先點一個東西');lyEdit(r=>{r.x=(r.x||0)+dx*LY.step;r.y=(r.y||0)+dy*LY.step})}
function lyScale(d){if(!LY.rule)return lyMsg('先點一個東西');const st=LY.step===1?.01:LY.step===5?.05:.1;lyEdit(r=>{r.s=(r.s||1)+d*st})}
function lyExport(){let o=document.getElementById('lyOut');if(o){o.remove();return}
  const json=JSON.stringify(LY.rules),diff=json!==JSON.stringify(LYOV);
  o=document.createElement('div');o.id='lyOut';
  o.innerHTML=`<b style="font-size:16px">💾 匯出排版</b><p style="margin:6px 0">現在這些調整<b>只有你這台裝置看得到</b>${diff?'':'（跟玩家目前看到的一樣）'}。按「🚀 發布」就會直接給所有玩家（他們下次開遊戲就看到），不用貼給 Claude。共 ${LY.rules.length} 項調整。</p><textarea readonly>${json.replace(/</g,'&lt;')}</textarea>
  <div class="r"><button data-lyo="pub">🚀 發布給所有玩家</button><button class="alt" data-lyo="copy">📋 複製</button><button class="alt" data-lyo="revert">放棄草稿（回到玩家版）</button><button class="alt" data-lyo="clear">全部清空</button><button class="alt" data-lyo="x">關閉</button></div>`;
  document.body.appendChild(o)}
function lyPublish(){const o=document.getElementById('lyOut'),rules=JSON.parse(JSON.stringify(LY.rules));
  if(!lyPubOk(rules))return lyMsg('排版資料不正常，沒有發布');
  if(!CL.api||!CL.api.rtx)return lyMsg('還沒連上雲端，等一下再按');
  lyMsg('發布中…');
  CL.api.rtx((rd,r)=>rd.set(rd.ref(r,'artov/ly'),JSON.stringify(rules))).then(()=>{
    LYOV=rules;try{localStorage.setItem(LYPUBKEY,JSON.stringify(rules));localStorage.removeItem(LYKEY)}catch(e){}
    LY.rules=JSON.parse(JSON.stringify(rules));LY.undo=[];LY.base=JSON.stringify(LY.rules);LY.dirty=false;lyApply();if(LY.el)lySelect(LY.el);if(o)o.remove();
    lyMsg('已發布！玩家下次開遊戲就會看到');
  }).catch(e=>{console.warn('ly publish',e);const c=String(e&&(e.code||e.message)||e);
    lyMsg(/permission/i.test(c)?'發布失敗：資料庫規則還沒更新（要把 repo 的 database.rules.json 貼到 Firebase 主控台）':'發布失敗：'+c)})}
function lyCopy(t){const done=()=>lyMsg('已複製（備份用）');
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,()=>fb());else fb();
  function fb(){const ta=document.querySelector('#lyOut textarea');if(!ta)return;ta.focus();ta.select();try{document.execCommand('copy');done()}catch(e){lyMsg('請手動全選複製')}}}
/* ---- 事件：排版中，點到遊戲的東西不會觸發遊戲 ---- */
function lyMine(t){return !!(t&&t.closest&&t.closest('#lyBar,#lyOut,#lyOv .lyh'))}
function lyXY(e){const p=e.touches?e.touches[0]||e.changedTouches[0]:e;return {x:p.clientX,y:p.clientY}}
/* 手指點一下＝選它（沒移動才算，所以清單還是可以滑）；按在已選的東西上拖＝移動它 */
['pointerdown','pointerup','mousedown','mouseup','click','dblclick','touchstart','touchend','contextmenu'].forEach(tp=>window.addEventListener(tp,e=>{
  if(tp==='pointerup'&&LY.rs){LY.rs=null;lyApply()}
  if(!LY.on||!LY.sel||LY.pass||lyMine(e.target))return;
  e.stopImmediatePropagation();
  const onSel=!!(LY.el&&(LY.el.contains(e.target)||(e.clientX!=null&&(()=>{const r=LY.el.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom})())));
  if(tp==='touchstart'){if(onSel&&e.cancelable)e.preventDefault();return}
  if(e.cancelable&&tp!=='pointerdown')e.preventDefault();
  if(tp==='pointerdown'){const p=lyXY(e);LY.tap={id:e.pointerId,x:p.x,y:p.y};
    if(onSel&&LY.rule)LY.drag={id:e.pointerId,x0:p.x,y0:p.y,rx:LY.rule.x||0,ry:LY.rule.y||0,moved:false};return}
  if(tp==='pointerup'){const D=LY.drag,T=LY.tap;LY.drag=null;LY.tap=null;
    if(D&&D.moved){lyApply();return}
    if(T){const p=lyXY(e);if(Math.hypot(p.x-T.x,p.y-T.y)<10){const el=lyPick(e.target,p.x,p.y);if(el!==LY.el)lySelect(el)}}}},{capture:true,passive:false}));
window.addEventListener('pointermove',e=>{if(!LY.on||!LY.sel)return;const p=lyXY(e);
  if(LY.rs){e.preventDefault();e.stopImmediatePropagation();const d=Math.hypot(p.x-LY.rs.cx,p.y-LY.rs.cy);const s=LY.rs.s0*d/Math.max(8,LY.rs.d0);lyEdit(r=>{r.s=s},true);return}
  if(LY.tap&&Math.hypot(p.x-LY.tap.x,p.y-LY.tap.y)>=10&&!LY.drag)LY.tap=null;
  const D=LY.drag;if(!D||!LY.rule||(D.id!=null&&e.pointerId!==D.id))return;e.preventDefault();e.stopImmediatePropagation();
  const dx=p.x-D.x0,dy=p.y-D.y0;if(!D.moved){if(Math.hypot(dx,dy)<5)return;D.moved=true;LY.tap=null;lyPushUndo()}
  lyEdit(r=>{r.x=D.rx+dx/LY.k;r.y=D.ry+dy/LY.k},true)},{capture:true,passive:false});
window.addEventListener('pointercancel',()=>{LY.tap=null;LY.drag=null;if(LY.rs){LY.rs=null;lyApply()}},true);
/* 縮放圓點 */
document.addEventListener('pointerdown',e=>{if(!LY.on||!LY.sel||!e.target.closest('#lyOv .lyh')||!LY.el||!LY.rule)return;e.preventDefault();e.stopPropagation();
  const r=LY.el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;lyPushUndo();LY.rs={cx,cy,d0:Math.hypot(e.clientX-cx,e.clientY-cy),s0:LY.rule.s||1}},true);
/* 工具列：方向和縮放按住會一直動 */
function lyRepStop(){if(LY.rep){clearTimeout(LY.rep.t);clearInterval(LY.rep.i);LY.rep=null}}
function lyRepAct(b){const d=(b.dataset.d||'').split(',').map(Number);if(b.dataset.ly==='mv')lyMove(d[0],d[1]);else lyScale(d[0])}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#lyBar [data-ly="mv"],#lyBar [data-ly="sc"]');if(!b)return;e.preventDefault();lyRepStop();lyRepAct(b);
  LY.rep={t:setTimeout(()=>{LY.rep.i=setInterval(()=>lyRepAct(b),70)},380)}},true);
['pointerup','pointercancel','pointerleave'].forEach(tp=>document.addEventListener(tp,lyRepStop,true));
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;
  const o=t.closest('[data-lyed]');if(o){if(!lyCan())return;const inM=!!o.closest('#modalLayer .modal');if(inM){try{closeModal()}catch(x){}try{if(R&&!TUT&&R.paused){R.paused=false;last=performance.now()}}catch(x){}}lyOpen();return}
  const b=t.closest('#lyBar [data-ly]');if(b){const k=b.dataset.ly;
    if(k==='go')lyGo();else if(k==='max')lyMode(true);else if(k==='min')lyAsk(()=>{lyClose();lyMsg('排版已收起，要再調整請到 ⚙️ 設定 → 📐 開啟排版')});
    else if(k==='up'){if(LY.el)lySelect(lyUp(LY.el));else lyMsg('先點一個東西')}
    else if(k==='step'){LY.step=LY.step===1?5:LY.step===5?20:1;lyBar()}
    else if(k==='scope'){if(LY.rule){lyScope();lyBar();lyMsg(LY.rule.sc?'這個調整只套用在這家店':'這個調整套用在全部畫面')}else lyMsg('先點一個東西')}
    else if(k==='reset'){if(LY.rule)lyEdit(r=>{r.x=0;r.y=0;r.s=1});else lyMsg('先點一個東西')}
    else if(k==='undo')lyUndo();
    else if(k==='ol'){LY.olOn=!LY.olOn;LY.olT=0;lyBar();lyCheck()}
    else if(k==='pos'){LY.top=!LY.top;lyBar()}
    else if(k==='out')lyExport();
    else if(k==='close')lyAsk(lyClose);
    if(k!=='go'&&k!=='mv'&&k!=='sc'&&k!=='step'&&k!=='ol'&&k!=='pos'&&k!=='max'&&k!=='min'&&k!=='close'&&LY.on)lyBar();return}
  const x=t.closest('#lyOut [data-lyo]');if(x){const k=x.dataset.lyo,o=document.getElementById('lyOut');
    if(k==='pub')lyPublish();
    else if(k==='copy')lyCopy(JSON.stringify(LY.rules));
    else if(k==='revert'){lyPushUndo();LY.rules=JSON.parse(JSON.stringify(LYOV));lySave();lyApply();if(LY.el)lySelect(LY.el);if(o)o.remove();lyMsg('已回到玩家目前看到的版面')}
    else if(k==='clear'){lyPushUndo();LY.rules=[];lySave();lyApply();if(LY.el)lySelect(LY.el);if(o)o.remove();lyMsg('全部清空了（按 ↶ 復原可以救回來）')}
    else if(k==='save'||k==='nosave'){if(k==='save'){lyCommit();lyMsg('已儲存')}else{lyDiscard();lyMsg('沒有儲存，已回到改之前')}if(o)o.remove();const f=LY.after;LY.after=null;if(f)f()}
    else if(k==='stay'){LY.after=null;if(o)o.remove()}
    else if(k==='x'&&o)o.remove()}},true);
/* 電腦：方向鍵移動（Shift 一次 10 倍）、+/- 縮放、Ctrl+Z 復原、Esc 暫停 */
window.addEventListener('keydown',e=>{if(!LY.on||!LY.sel)return;if(/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName||''))return;
  const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];let hit=true;
  if(m){const s=LY.step;if(e.shiftKey)LY.step=s*10;lyMove(m[0],m[1]);LY.step=s}else if(e.key==='+'||e.key==='=')lyScale(1);else if(e.key==='-')lyScale(-1);
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z')lyUndo();else if(e.key==='Escape')lyAsk(lyClose);else hit=false;
  if(hit){e.preventDefault();e.stopImmediatePropagation()}},true);
addEventListener('resize',()=>{if(LY.on&&LY.sel&&LY.el&&LY.rule)LY.k=lyRatio(LY.el)});
/* 開遊戲：有排版就套上；上次排版沒關，登入後自動叫出小按鈕 */
if(lyRules().length){lyObserve();lyApply()}
/* 2026/11/18：不再留左上角浮動的 📐 鈕（設定裡已經有入口）；排版收起＝整個關掉，重開遊戲也不自動出現 */
try{localStorage.removeItem(LYONKEY)}catch(e){}
