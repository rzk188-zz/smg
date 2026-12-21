/* 點食成金：遊戲廳裡的放置點擊小遊戲（獨立貨幣「食券」，只存這台裝置，與店裡的錢、排行榜、雲端存檔完全分開）[2026-11-11 起改為存在帳號雲端 saves/$uid/fc 並跨裝置同步](2026-11-11；v2：1000 級、30 種幫手、16 種筷子、秘傳升級、成就領獎)
   存檔相容原則：只新增欄位，舊欄位（e/c/tp/h/t/col/ach）一律原樣保留，陣列只補長度不截斷 */
(function(){
const KEY='izakaya-fc-v1';
// 圖鑑：emoji, 繁中名, 稀有度（c 普通 / r 稀有 / l 傳說）。順序不可改（存檔用編號）
const FOODS=[
['🍙','飯糰','c'],['🍢','烤串','c'],['🥟','煎餃','c'],['🍤','炸蝦','c'],['🍡','三色糰子','c'],['🍘','仙貝','c'],
['🥣','味噌湯','c'],['🍵','熱茶','c'],['🍺','生啤酒','c'],['🥚','溫泉蛋','c'],['🍥','魚板','c'],['🍠','烤地瓜','c'],
['🥒','醃黃瓜','c'],['🍚','白飯','c'],['🍆','烤茄子','c'],['🥜','花生','c'],['🍋','檸檬沙瓦','c'],['🍧','刨冰','c'],
['🍜','拉麵','r'],['🍣','握壽司','r'],['🍱','鰻魚飯','r'],['🍛','咖哩飯','r'],['🥘','壽喜燒','r'],['🍲','關東煮','r'],
['🍳','玉子燒','r'],['🍖','炭火烤肉','r'],['🍗','日式炸雞','r'],['🍶','純米清酒','r'],['🍰','草莓蛋糕','r'],['🐟','鯛魚燒','r'],
['🦞','活龍蝦','l'],['🦀','松葉蟹','l'],['🐡','河豚','l'],['🥩','A5和牛','l'],['🍈','夕張哈密瓜','l'],['🍽️','主廚特選懷石','l'],
['🍞','麵包','c'],['🥐','可頌','c'],['🥖','法國麵包','c'],['🥨','蝴蝶脆餅','c'],['🥞','鬆餅','c'],['🧀','起司','c'],['🍟','薯條','c'],['🍕','披薩','c'],['🌭','熱狗','c'],['🍔','漢堡','c'],['🌮','塔可','c'],['🥪','三明治','c'],['🥗','沙拉','c'],['🍿','爆米花','c'],['🍩','甜甜圈','c'],['🍪','餅乾','c'],['🍬','糖果','c'],['🍭','棒棒糖','c'],['🍮','布丁','c'],['🍯','蜂蜜','c'],['🍎','蘋果','c'],['🍊','橘子','c'],['🍌','香蕉','c'],['🍉','西瓜','c'],['🍇','葡萄','c'],['🍓','草莓','c'],['🍑','水蜜桃','c'],['🍒','櫻桃','c'],['🍍','鳳梨','c'],['🍅','番茄','c'],['🌽','玉米','c'],['🥕','紅蘿蔔','c'],
['🍝','義大利麵','r'],['🌯','墨西哥捲餅','r'],['🥯','貝果','r'],['🥔','烤馬鈴薯','r'],['🍄','烤香菇','r'],['🥦','花椰菜','r'],['🥑','酪梨','r'],['🥭','芒果','r'],['🥝','奇異果','r'],['🌶️','辣椒','r'],['🥓','培根','r'],['🥛','牛奶','r'],['☕','咖啡','r'],['🍷','紅酒','r'],['🍸','調酒','r'],['🍹','熱帶飲料','r'],['🍻','乾杯啤酒','r'],['🥃','威士忌','r'],['🧁','杯子蛋糕','r'],['🎂','生日蛋糕','r'],
['🍾','年份香檳','l'],['🦪','生蠔','l'],['🥮','月餅','l'],['🥠','幸運餅乾','l'],['🍫','手工巧克力','l'],['🥧','蘋果派','l'],['🌰','糖炒栗子','l'],['🥥','椰子','l'],['🍐','二十世紀梨','l'],['🍏','青森蘋果','l'],['🦑','白烏賊','l'],['🦐','帝王大蝦','l']
];
const FI=n=>FOODS.findIndex(f=>f[1]===n);
// 進化階段：100 種食物（普通→稀有→傳說），每 10 級進化一階
const TIERS=(()=>{const rk={c:0,r:1,l:2};const o=FOODS.map((f,i)=>i).sort((x,y)=>rk[FOODS[x][2]]-rk[FOODS[y][2]]||x-y);const w=FI('白飯');return [w].concat(o.filter(i=>i!==w))})();
const MAXLV=1000,LV0=100,LVR=1.117,PER=10;
// 廚具（每次點擊）：第 j 件 +10^j、基礎價 50×100^j
const TNAMES=[['🥄','湯匙'],['🍴','叉子'],['🥢','筷子'],['🍳','鍋鏟'],['🔪','菜刀'],['🥣','飯碗'],['🥘','鐵鍋'],['🍲','湯鍋'],['🧂','調味罐組'],['🏺','陶甕'],['🧺','竹蒸籠'],['🔥','瓦斯爐'],['⚙️','全自動料理機'],['🤖','機器人主廚'],['💎','鑽石廚具組'],['✨','神之廚房'],['🥖','擀麵棍'],['☕','茶壺'],['🍽️','餐盤組'],['⚖️','電子秤'],['🌡️','料理溫度計'],['⏲️','計時器'],['🧤','隔熱手套'],['🥫','開罐器'],['🧴','調味噴瓶'],['🧊','急速冷凍櫃'],['🍾','開瓶器'],['🔦','炙燒噴槍'],['🛒','專業廚房推車'],['🏭','工業級攪拌機'],['🛰️','衛星料理系統'],['🌌','次元廚具'],["🍢","烤肉叉"],["🥡","外帶餐盒機"],["🧈","奶油刀"],["🥄","銀湯勺"],["🍳","不沾平底鍋"],["🫕","火鍋組"],["🥘","砂鍋"],["🍖","炭火烤架"],["🔥","窯烤爐"],["🧑‍🍳","副廚搭檔"],["🍽️","銀質餐具組"],["🏺","古董茶器"],["⚱️","百年醃漬缸"],["🧂","黃金鹽罐"],["🌶️","魔王辣椒研磨器"],["🔮","水晶火候球"],["⚡","電磁加速爐"],["🧲","磁力攪拌棒"],["🔭","遠望選材鏡"],["🧿","慧眼調味秤"],["🪄","魔法鍋鏟"],["🗡️","傳說菜刀"],["🛡️","不滅鐵板"],["🐉","龍息噴火槍"],["🌋","火山熔岩灶"],["🌀","時間加速鍋"],["🌠","流星料理棒"],["🪐","行星級大鍋"],["☀️","恆星烤箱"],["🕳️","黑洞吸塵廚房"],["⏳","時光倒流料理機"],["🌈","萬能神級廚具"]];
const TOOLS=TNAMES.map(([e,n],j)=>({e,n,inc:Math.pow(10,j),base:j<16?50*Math.pow(100,j):5e31*Math.pow(30,j-15),r:Math.min(1.25+0.05*j,1.5)}));
// 幫手（每秒）：前 8 個是舊版數值（不可改），後面每個價格 ×12.5、產出 ×7.5
const H0=[['🍢','烤串爐',0.1,15],['🍤','天婦羅炸鍋',1,100],['🍣','壽司職人',8,1100],['🍜','拉麵屋台',47,12000],['🥩','鐵板燒師傅',260,130000],['🍱','鰻魚專門店',1400,1.4e6],['🏮','居酒屋分店',7800,2e7],['⭐','米其林餐廳',44000,3.3e8]];
const H1=[['🍶','酒藏職人'],['🔪','板前師傅'],['🍵','茶室茶師'],['🍡','和菓子工房'],['🐟','築地漁獲'],['🚃','駅弁專賣'],['🏯','老舖暖簾'],['🎏','祭典攤販'],['🛍️','商店街'],['🚄','美食特急列車'],['🌸','花見宴會'],['♨️','溫泉旅館'],['⛩️','神社供饌'],['🚢','漁船船隊'],['🌾','稻田農場'],['🏭','食品工廠'],['🚀','太空廚房'],['🌕','月面料亭'],['🌠','星海食堂'],['🐉','龍宮料理'],['🌀','時空居酒屋'],['👑','神明的晚餐'],['🏝️','無人島食堂'],['🚁','空中廚房'],['🗼','展望台餐廳'],['🌋','火山岩燒烤場'],['🧊','冰河冷藏庫'],['🌊','深海養殖場'],['🏰','城堡宴會廳'],['🪐','土星環餐廳'],['☄️','彗星外送'],['🛸','外星食材採購團'],['🕰️','時光料理人'],['🌈','彩虹食堂'],['🎇','煙火大廚'],['🔮','預言者的菜單'],['🌟','宇宙美食聯盟']];
const HELPERS=H0.map(([e,n,p,base])=>({e,n,p,base}));
H1.forEach(([e,n])=>{const q=HELPERS[HELPERS.length-1];HELPERS.push({e,n,p:q.p*7.5,base:q.base*12.5})});
const NH0=HELPERS.length,NT0=32; /* 舊版幫手 45 個、工具 32 個：之後新增的只往後接，編號和價格公式不動 */
const H2=[["🍙","飯糰協會"],["🥢","筷子工坊"],["🍱","便當連鎖"],["🚚","美食餐車隊"],["🏪","24小時便利店"],["🍻","啤酒花園"],["🎪","美食嘉年華"],["🏔️","高山牧場"],["🐄","和牛牧場"],["🍇","葡萄酒莊"],["🍯","養蜂場"],["🧀","起司工坊"],["🥖","麵包烘焙坊"],["🍫","巧克力工廠"],["🍦","冰淇淋車隊"],["☕","咖啡莊園"],["🍵","抹茶茶園"],["🦞","龍蝦養殖場"],["🐙","章魚漁場"],["🏖️","海灘燒烤派對"],["⛺","露營美食營地"],["🚂","蒸汽美食列車"],["✈️","頭等艙機上餐"],["🛳️","豪華郵輪自助餐"],["🏙️","摩天樓空中餐廳"],["🎡","摩天輪餐車"],["🏛️","美食殿堂"],["📺","美食節目製作"],["📖","美食指南編輯部"],["🧑‍🍳","名廚學院"],["🤖","機器人料理軍團"],["🧪","分子料理實驗室"],["🔬","味覺研究所"],["🧬","美味基因工程"],["⚛️","原子火鍋"],["🌞","太陽能烤爐"],["🌩️","雷電炸物鍋"],["🌪️","龍捲風翻炒"],["🏜️","沙漠綠洲餐廳"],["❄️","極地冰屋食堂"],["🌴","熱帶島嶼宴席"],["🗻","富士山頂茶屋"],["🏯","天守閣料亭"],["🦊","稻荷狐狸食堂"],["🐲","神龍外賣"],["🦄","獨角獸甜點屋"],["🧚","精靈食材採集隊"],["🧙","魔法廚師塔"],["🪄","魔法調味工坊"],["🌙","月兔搗麻糬"],["☀️","太陽神御膳"],["🌌","銀河美食帝國"],["🕳️","黑洞吃到飽"],["♾️","無限次元食堂"],["🏆","萬物皆可成金"]];
H2.forEach(([e,n])=>{const q=HELPERS[HELPERS.length-1];HELPERS.push({e,n,p:q.p*7.5,base:q.base*12.5})});
const HR=1.15;
// 秘傳（每種幫手 3 段：擁有數量達標後解鎖，該幫手產出倍增）
const SEC_REQ=[10,50,150],SEC_MUL=[2,3,5],SEC_COST=[20,500,25000];
const NSEC=HELPERS.length*3;
// 全店升級：全店收益 ×1.5（30 期）；點擊升級：每次點擊 ×2（20 式）。前 15 期／10 式的價格沿用舊版
const GL=Array.from({length:60},(_,i)=>({id:'g'+i,cost:i<15?1e4*Math.pow(100,i):1e4*Math.pow(100,14)*Math.pow(10,1.5*(i-14)),m:1.5}));
const PL=Array.from({length:40},(_,i)=>({id:'p'+i,cost:i<10?500*Math.pow(1000,i):500*Math.pow(1000,9)*Math.pow(10,2*(i-9)),m:2}));
// 成就（編號沿用舊版：tp100、e1000000、h25、col18、lv40…）
const ACH=[];
const addA=(k,t,vs,x)=>vs.forEach(v=>ACH.push({id:k+v,k,t,v,x}));
addA('tp','點擊 {0} 次',[1,100,1000,10000,100000,1e6,1e7,1e8,1e9]);
/* 2026-11-12 玩家回報：人手一秒頂多點 5 次，1e8／1e9 次要幾年才打得到。成就 id 不動（舊存檔已拿到的照舊算），只調門檻到人打得到的範圍：約 14／28／56／111 小時不停點 */
{const TPV={tp1000000:250000,tp10000000:500000,tp100000000:1e6,tp1000000000:2e6};ACH.forEach(a=>{if(TPV[a.id])a.v=TPV[a.id]})}
addA('e','累計賺取 {0} 食券',[1e3,1e6,1e9,1e12,1e15,1e18,1e21,1e24,1e27,1e30,1e33,1e36,1e39,1e42,1e45,1e48]);
addA('h','雇用 {0} 位幫手',[1,25,100,300,1000,3000,10000,30000,100000]);
addA('col','收集 {0} 種美食',[6,18,36,50,75,100]);
addA('lv','進化到第 {0} 級',[10,25,40,50,80,100,120,150,200,250,300,400,500,600,700,800,900,1000]);
HELPERS.slice(0,NH0).forEach((h,i)=>[10,50,100,200].forEach(n=>ACH.push({id:'hi'+i+'_'+n,k:'hi',t:'雇用 {1} 位「{0}」',v:n,x:i})));
TOOLS.slice(0,NT0).forEach((t,j)=>[10,50].forEach(n=>ACH.push({id:'ti'+j+'_'+n,k:'ti',t:'把「{0}」升到 {1} 級',v:n,x:j})));
addA('up','解鎖 {0} 個升級',[1,10,30,60,90,110,140,170,185]);
/* 擴充內容的新成就一律接在最後，舊成就的編號和順序不動 */
HELPERS.forEach((h,i)=>{if(i>=NH0)[10,50,100,200].forEach(n=>ACH.push({id:'hi'+i+'_'+n,k:'hi',t:'雇用 {1} 位「{0}」',v:n,x:i}))});
TOOLS.forEach((t,j)=>{if(j>=NT0)[10,50].forEach(n=>ACH.push({id:'ti'+j+'_'+n,k:'ti',t:'把「{0}」升到 {1} 級',v:n,x:j}))});
addA('up','解鎖 {0} 個升級',[220,260,300,350,400]);
addA('e','累計賺取 {0} 食券',[1e51,1e54,1e57,1e60,1e63,1e66,1e69,1e72,1e75,1e78,1e81,1e84,1e87,1e90,1e93,1e96,1e99]);
const RAR={c:{n:'普通',col:'#8a5a34',w:70},r:{n:'稀有',col:'#2f7fb8',w:25},l:{n:'傳說',col:'#c8891a',w:5}};
const OFFLINE=0.5; // 離線收益比例（線上 100%）
const IDLE_CAP=7200; // 秒：離線或沒有任何操作超過 2 小時，幫手就停工，點一下才繼續

const FC={act:0,sleep:false,s:null,timer:null,tab:'shop',qty:1,last:0,saveAt:0,dropAt:0,tick:0,lv:0,msgT:null,pt:1,ps:0,mult:1,sig:''};
window.FC=FC;
function arr(a,n){return Array.from({length:n},(_,i)=>{const v=+(a&&a[i]);return isFinite(v)&&v>0?v:0})}
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
function def(){return{e:0,c:0,tp:0,h:arr(0,HELPERS.length),t:arr(0,TOOLS.length),col:{},ach:{},u:{},g:{},cl:{},ts:Date.now()}}
function load(){
  try{const o=JSON.parse(localStorage.getItem(KEY));
    if(o&&typeof o==='object'){const d=def();const n=v=>{v=+v;return isFinite(v)&&v>0?v:0};
      return{...o,e:n(o.e),c:n(o.c),tp:n(o.tp),h:arr(o.h,HELPERS.length),t:arr(o.t,TOOLS.length),col:obj(o.col),ach:obj(o.ach),u:obj(o.u),g:obj(o.g),cl:obj(o.cl),ts:n(o.ts)||d.ts}}
  }catch(e){}
  return def();
}
function save(){const s=FC.s;if(!s)return;s.ts=Date.now();try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}pushSoon()}
/* 2026-12-02 玩家回報：手機買了時空居酒屋，隔天電腦沒有。原因：①手機的上傳最多延後 60 秒，關螢幕就沒傳上去；②電腦開啟時先加離線收益，累計賺取（e）比手機大，就把手機的進度蓋掉。
   新規則：存檔記 la（最後一次親手操作的時間；離線／掛機收益不算），兩份都有 la 時較新的那份勝出（除非它的 e 不到另一份的一半，避免很久沒開的舊裝置蓋掉進度）；沒有 la 的舊存檔照舊比 e。
   購買後 2.5 秒內上傳、切到背景／關頁面立刻上傳、打開點食成金或切回來時先抓雲端 */
/* cloud sync (2026-11-11): the whole save rides on the Google account in saves/$uid/fc. Merge rule: whichever copy has more lifetime earnings (e, then taps) wins as a whole;
   the copy that loses is kept on this device in izakaya-fc-bak, never deleted. Nothing is pushed before the first merge of the session, so a fresh device can't overwrite a bigger cloud copy */
const FCP={uid:null,t:null,at:0,busy:false,st:'',err:'',n:0,rt:null};
const pg=o=>o&&typeof o==='object'?{e:+o.e>0?+o.e:0,tp:+o.tp>0?+o.tp:0}:{e:0,tp:0};
const gt=(a,b)=>a.e>b.e||(a.e===b.e&&a.tp>b.tp);
const laOf=o=>o&&typeof o==='object'&&+o.la>0?+o.la:0;
const rdOf=o=>o&&typeof o==='object'&&+o.rd>0?+o.rd:0; /* rd = 第幾次開新局 */
/* best = 各局累計賺取的最高紀錄（排行榜用，開新局不會變低） */
const bestOf=o=>o&&typeof o==='object'?Math.max(+o.best>0?+o.best:0,+o.e>0?+o.e:0):0;
window.fcBest=bestOf;
/* should copy a replace copy b? (parsed objects) */
function fcWins(a,b){
  const A=pg(a),B=pg(b),ra=rdOf(a),rb=rdOf(b);if(a&&b&&ra!==rb)return ra>rb; /* 玩家開新局：局數大的勝，不然歸零會被舊進度蓋回去 */
  if(!a||(!A.e&&!A.tp&&!ra))return false;if(!b)return true;
  const la=laOf(a),lb=laOf(b);
  if(la&&lb&&la!==lb){const n=la>lb?A:B,o=la>lb?B:A;if(n.e>=o.e*0.5)return la>lb}
  return gt(A,B);
}
window.fcWins=fcWins;
const pj=x=>{try{return typeof x==='string'?JSON.parse(x):null}catch(e){return null}};
function pushQuick(){if(!FCP.uid)return;clearTimeout(FCP.t);FCP.t=setTimeout(()=>{FCP.t=null;flush()},Math.max(2500,30000-(Date.now()-FCP.at)))} /* 連續購買最多 30 秒傳一次（每次上傳都會把雲端那份抓下來比對） */
async function pull(force){
  if(typeof CL==='undefined'||!CL.user||!CL.api||!CL.api.fcGet||(!force&&Date.now()-(FCP.pullAt||0)<30000))return;
  FCP.pullAt=Date.now();
  try{const cs=await CL.api.fcGet(CL.user.uid);if(CL.user)window.fcCloud.sync(cs||null,CL.user.uid)}catch(e){console.warn('fc pull',e)}
}
function pushSoon(){if(!FCP.uid||FCP.t)return;FCP.t=setTimeout(()=>{FCP.t=null;flush()},Math.max(2000,180000-(Date.now()-FCP.at)))}
function cloudBadge(){
  const el=document.getElementById('fcCl');if(!el)return;
  const on=typeof CL!=='undefined'&&CL.user;
  const m=!on?'☁️ '+T('未登入'):FCP.st==='ok'?'☁️ '+T('已同步'):FCP.st==='err'?'☁️ '+T('同步失敗，點一下重試'):'☁️ '+T('同步中…');
  el.textContent=m;el.className='fc-cl'+(!on?' off':FCP.st==='ok'?' ok':FCP.st==='err'?' err':'');
}
async function flush(force){
  if(FCP.busy||typeof CL==='undefined'||!CL.user||CL.user.uid!==FCP.uid||!CL.api||!CL.api.fcPut)return;
  let raw=null,o=null;try{raw=localStorage.getItem(KEY);o=JSON.parse(raw)}catch(e){}
  const p=pg(o);if(!raw||(!p.e&&!p.tp&&!rdOf(o))){FCP.st='ok';cloudBadge();return}
  FCP.busy=true;FCP.at=Date.now();FCP.st='sync';cloudBadge();
  try{const x=await CL.api.fcPut(FCP.uid,raw,cur=>fcWins(pj(cur),o));FCP.st='ok';FCP.err='';FCP.n=0;
    if(x&&x.ok===false&&x.cur){FCP.busy=false;window.fcCloud.sync(x.cur,FCP.uid)} /* the cloud copy is newer: take it instead of reporting 已同步 over a stale copy */
    else try{if(typeof lbPush==='function')lbPush(CL.user).catch(()=>{})}catch(e2){}}
  catch(e){console.warn('fc cloud save failed',e);FCP.st='err';FCP.err=String((e&&(e.code||e.message))||e).slice(0,80);FCP.at=Date.now();
    if(FCP.n<5){FCP.n++;clearTimeout(FCP.rt);FCP.rt=setTimeout(()=>flush(),20000*FCP.n)}}
  FCP.busy=false;cloudBadge();
}
async function manual(){
  if(typeof CL==='undefined'||!CL.user){say(T('請先到首頁登入 Google 帳號，才能雲端同步'));return}
  if(!CL.api){say(T('登入服務還沒準備好，稍後再試'));return}
  FCP.st='sync';cloudBadge();
  try{const c=await CL.api.get(CL.user.uid);window.fcCloud.sync(c&&c.fc||null,CL.user.uid);FCP.n=0;await flush(true);
    if(FCP.st==='err')say(T('同步失敗：{0}',FCP.err));else say(T('已同步'))}
  catch(e){FCP.st='err';FCP.err=String((e&&(e.code||e.message))||e).slice(0,80);cloudBadge();say(T('同步失敗：{0}',FCP.err))}
}
window.fcFmt=n=>fmt(n);
window.fcCloud={
  sync(cs,uid){
    if(FC.s&&document.getElementById('fcRoot'))save();
    let lo=null,co=null;
    try{lo=JSON.parse(localStorage.getItem(KEY))}catch(e){}
    try{co=cs?JSON.parse(cs):null}catch(e){}
    const L=pg(lo),C=pg(co);FCP.uid=uid;
    const best=Math.max(bestOf(lo),bestOf(co)),keepBest=lo&&co&&rdOf(lo)!==rdOf(co); /* 兩份不同局：最高紀錄帶到勝出的那份 */
    if(keepBest){lo.best=best;co.best=best}
    if(co&&fcWins(co,lo)){
      if(L.e>0||L.tp>0){try{const b=pg(JSON.parse(localStorage.getItem('izakaya-fc-bak')));if(!gt(b,L))localStorage.setItem('izakaya-fc-bak',localStorage.getItem(KEY))}catch(e){try{localStorage.setItem('izakaya-fc-bak',localStorage.getItem(KEY))}catch(x){}}}
      co.ts=Date.now();
      try{localStorage.setItem(KEY,JSON.stringify(co))}catch(e){return}
      if(FC.s&&document.getElementById('fcRoot')){FC.s=load();calc();FC.lv=level(FC.s.e);checkAchSilent();renderList();tabLabels();upd(false);FC.last=Date.now();say(T('已從雲端同步你的進度'))}
    }else if(fcWins(lo,co)){if(keepBest){try{localStorage.setItem(KEY,JSON.stringify(lo))}catch(e){}if(FC.s)FC.s.best=best}flush()}
  }
};
function fmt(n){
  if(!isFinite(n))return '∞';
  const L=LANG;let U,B;
  if(L==='zh-Hant'||L==='ja'){U=['','萬','億','兆','京','垓','秭','穰','溝','澗','正','載','極','恆河沙','阿僧祇','那由他','不可思議','無量大數'];B=1e4}
  else if(L==='zh-Hans'){U=['','万','亿','兆','京','垓','秭','穰','沟','涧','正','载','极','恒河沙','阿僧祇','那由他','不可思议','无量大数'];B=1e4}
  else if(L==='ko'){U=['','만','억','조','경','해','자','양','구','간','정','재','극','항하사','아승기','나유타','불가사의','무량대수'];B=1e4}
  else{U=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc','Ud','Dd','Td','Qad','Qid','Sxd','Spd','Ocd','Nod','Vg','Uvg','Dvg','Tvg','Qavg','Qivg','Sxvg','Spvg','Ocvg','Novg','Tg','Utg','Dtg','Ttg','Qatg'];B=1e3}
  if(n<B){return n<10?String(Math.round(n*100)/100):n<100?String(Math.round(n*10)/10):Math.round(n).toLocaleString('en-US')}
  const o=n;let i=0;while(n>=B&&i<U.length-1){n/=B;i++}
  if(n>=B)return o.toExponential(2); /* 超過最大單位：直接用科學記號（以前會把除過的數字配錯單位） */
  const d=n>=100?0:n>=10?1:2;
  return String(parseFloat(n.toFixed(d)))+U[i];
}
function level(e){return e<LV0?0:Math.min(MAXLV,Math.floor(Math.log(e/LV0)/Math.log(LVR))+1)}
const nColl=()=>Object.keys(FC.s.col).length;
const nAch=()=>Object.keys(FC.s.ach).length;
const nHelp=()=>FC.s.h.reduce((a,b)=>a+b,0);
const nUp=()=>Object.keys(FC.s.u).length+Object.keys(FC.s.g).length;
function secMult(i){let m=1;for(let k=0;k<3;k++)if(FC.s.u['h'+i+'_'+k])m*=SEC_MUL[k];return m}
function calc(){
  const s=FC.s,L=level(s.e);
  let gm=1,pm=1;GL.forEach(x=>{if(s.g[x.id])gm*=x.m});PL.forEach(x=>{if(s.g[x.id])pm*=x.m});
  FC.mult=(1+0.02*L)*(1+0.02*nColl())*(1+0.01*nAch())*gm;
  let tp=1;TOOLS.forEach((t,i)=>{tp+=t.inc*s.t[i]});
  let ps=0;HELPERS.forEach((h,i)=>{ps+=h.p*s.h[i]*secMult(i)});
  FC.pt=tp*FC.mult*pm;FC.ps=ps*FC.mult;FC.pm=pm;
}
function dishName(L){
  const ti=Math.min(TIERS.length-1,Math.floor(L/PER)),g=L>=MAXLV?PER:L%PER+1;
  const nm=T(FOODS[TIERS[ti]][1]);
  return (LANG==='zh-Hant'||LANG==='zh-Hans'||LANG==='ja')?nm+'・'+g+'重':nm+' · '+T('第 {0} 段',g);
}
function touch(){FC.act=Date.now();if(FC.s)FC.s.la=FC.act;if(FC.sleep){FC.sleep=false;say(T('幫手回來工作了！'))}}
function say(t){
  const e=document.getElementById('fcMsg');if(!e)return;
  e.textContent=t;e.style.opacity=1;clearTimeout(FC.msgT);FC.msgT=setTimeout(()=>{const x=document.getElementById('fcMsg');if(x)x.style.opacity=0},2600);
}
function drop(){
  const s=FC.s;let r=Math.random()*100,ra='c';
  if(r<RAR.l.w)ra='l';else if(r<RAR.l.w+RAR.r.w)ra='r';
  const pool=[];FOODS.forEach((f,i)=>{if(f[2]===ra)pool.push(i)});
  const i=pool[Math.floor(Math.random()*pool.length)],f=FOODS[i];
  if(!s.col[i]){s.col[i]=1;say(T('圖鑑新增：{0} {1}',f[0],T(f[1])));calc();if(FC.tab==='dex')renderList();tabLabels()}
  else{s.col[i]++;const b=Math.max(FC.ps*30,FC.pt*20);s.c+=b;s.e+=b;say(T('又拿到 {0}，換成 {1} 食券',f[0]+T(f[1]),fmt(b)));if(FC.tab==='dex')renderList()}
}
function achVal(a){
  const s=FC.s;
  switch(a.k){case'tp':return s.tp;case'e':return s.e;case'h':return nHelp();case'col':return nColl();case'lv':return level(s.e);
    case'hi':return s.h[a.x];case'ti':return s.t[a.x];case'up':return nUp()}
  return 0;
}
function achText(a){
  if(a.k==='hi')return T(a.t,T(HELPERS[a.x].n),fmt(a.v));
  if(a.k==='ti')return T(a.t,T(TOOLS[a.x].n),fmt(a.v));
  return T(a.t,fmt(a.v));
}
// 成就獎勵：依目前收入換算（不計入累計賺取，避免跳級）
function reward(idx){return Math.max(FC.ps*900+FC.pt*200,100*(idx+1)*(idx+1))}
function nClaimable(){const s=FC.s;let n=0;ACH.forEach(a=>{if(s.ach[a.id]&&!s.cl[a.id])n++});return n}
function checkAch(){
  const s=FC.s;let hit=false;
  ACH.forEach(a=>{if(!s.ach[a.id]&&achVal(a)>=a.v){s.ach[a.id]=1;hit=true;say(T('達成：{0}',achText(a)))}});
  if(hit){calc();tabLabels();if(FC.tab==='ach')renderList()}
}
function tap(){
  const s=FC.s;if(!s)return;
  touch();
  const g=FC.pt;s.c+=g;s.e+=g;s.tp++;
  if(s.tp%100===0)drop(); // 每點擊 100 次抽一次圖鑑（用總點擊數計，跨次開啟也累計）
  const w=document.getElementById('fcWrap'),d=document.getElementById('fcDish');
  if(d){try{d.animate([{transform:'scale(1)'},{transform:'scale(.9)'},{transform:'scale(1)'}],{duration:110})}catch(e){}}
  if(w&&w.children.length<16){
    const p=document.createElement('span');p.className='pop';p.textContent='+'+fmt(g);
    p.style.cssText='font-size:18px;left:'+(30+Math.random()*40)+'%;top:'+(25+Math.random()*30)+'%';
    w.appendChild(p);setTimeout(()=>p.remove(),1000);
  }
  if(s.tp%5===0)checkAch();
  upd(true);
}
// ----- 商店（工具 + 幫手；只顯示已擁有的最高一種再往後 3 種）-----
function maxIdx(a){let m=-1;a.forEach((v,i)=>{if(v>0)m=i});return m}
function visCounts(){const s=FC.s;return{vh:Math.min(HELPERS.length,maxIdx(s.h)+4),vt:Math.min(TOOLS.length,maxIdx(s.t)+3)}}
function info(kind,i,qty){
  const s=FC.s,it=kind==='h'?HELPERS[i]:TOOLS[i],r=kind==='h'?HR:it.r,o=s[kind][i];
  const first=it.base*Math.pow(r,o);
  const cost=n=>first*(Math.pow(r,n)-1)/(r-1);
  let n=qty;
  if(qty==='max'){n=Math.floor(Math.log(1+s.c*(r-1)/first)/Math.log(r));if(!(n>=1))n=1;n=Math.min(n,9999)}
  return{n,cost:cost(n)};
}
function buy(kind,i){
  const s=FC.s,f=info(kind,i,FC.qty);
  if(s.c<f.cost)return;
  s.c-=f.cost;s[kind][i]+=f.n;calc();checkAch();
  const v=visCounts();FC.sig=v.vh+','+v.vt;renderList();upd(true);save();
}
// Illustrated kitchen. Rebuild the illustration only at a tier or staffing change.
function fcStudio(i){
 const name=FOODS[i][1], ink='#48231d';
 const svg=body=>'<svg aria-hidden="true" viewBox="0 0 160 128" fill="none" stroke="'+ink+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>';
 const grains=Array.from({length:44},(_,j)=>{const a=j*2.4,r=Math.sqrt(j/44);return '<ellipse rx="4" ry="2" fill="'+(j%3?'#f2ddb2':'#fff')+'" transform="translate('+(80+47*r*Math.cos(a))+' '+(42+22*r*Math.sin(a))+') rotate('+j*47+')"/>'}).join('');
 if(name==='白飯')return svg(`<ellipse cx="80" cy="114" rx="57" ry="8" fill="#472017" opacity=".4" stroke="none"/>
 <path fill="#fff2ca" d="M54 89H106V111Q80 121 54 111Z"/>
 <path fill="#175461" d="M16 55Q21 105 80 108Q139 105 144 55Z"/>
 <path fill="#268991" stroke="none" d="M21 59Q28 98 84 99Q119 96 126 60"/>
 <path d="M22 72Q80 102 138 72M34 88Q80 110 126 88" stroke="#ffe6ad" stroke-width="2"/>
 <path d="M42 82l4 9 4-6 5 8 5-6 6 8 6-7 7 8 6-8 7 7 6-8 6 6 6-9 5 5 4-8" stroke="#ffe6ad" stroke-width="2"/>
 <ellipse cx="80" cy="54" rx="65" ry="19" fill="#ffefce"/>
 <path fill="#fff9e6" d="M21 54Q19 45 28 41Q28 32 38 31Q40 20 52 22Q59 12 69 16Q80 7 92 15Q104 12 110 23Q124 21 124 32Q136 33 134 44Q143 49 138 55Q84 81 21 54Z"/>
 <g stroke="none">${grains}</g><path d="M40 47l6-3m58 8 6 2M56 54l4 2m31-29 5-3" stroke="#cda87b"/>
 <path fill="#ce4032" d="M64 32Q63 20 80 18Q98 19 96 34Q93 44 79 43Q64 43 64 32Z"/><path stroke="#ffac83" stroke-width="5" d="M72 28l5-3"/>
 <path stroke="#fff" opacity=".6" stroke-width="4" d="M32 74l5 8"/>`);
 if(name==='飯糰')return svg('<ellipse cx="80" cy="110" rx="63" ry="12" fill="#284f51"/><path fill="#fff6db" d="M20 85Q26 61 61 21Q80 2 99 21Q134 62 140 85Q147 114 80 111Q10 114 20 85Z"/><g transform="translate(0 19)" stroke="none">'+grains+'</g><path fill="#244441" d="M54 68H106L109 111H51Z"/><path d="M61 74v29m8-28v11" stroke="#618673"/>');
 const key=({'煎餃':'gyoza','拉麵':'ramen','關東煮':'oden','鯛魚燒':'taiyaki','烤串':'negima','章魚燒':'takoyaki','炒飯':'friedrice'})[name];
 if(key)try{const art=icon(key);if(art&&art.includes('<svg'))return art}catch(e){}
 return '<span class="fcPlate">'+FOODS[i][0]+'</span>';
}
function fcUtensil(k,i,emoji){
 const fork=i===1;
 if(k==='t'&&i<3)return '<svg viewBox="0 0 44 44" fill="#faeccb" stroke="#4b2c23" stroke-width="2.3" stroke-linecap="round" transform="rotate(35)">'+(i===2?'<path fill="#c56136" d="M13 3h5l1 38zM25 3h5l-4 38z"/>':'<rect x="19" y="15" width="6" height="27" rx="3" fill="#cc6641"/>'+(fork?'<path d="M14 3v11q8 10 16 0V3M19 3v10m6-10v10"/>':'<ellipse cx="22" cy="11" rx="8" ry="10"/><path stroke="#ca9871" d="M18 12q0-5 4-6"/>'))+'</svg>';
 if(k==='h'&&i===0)return '<svg viewBox="0 0 44 44" stroke="#4b2c23" stroke-width="2" fill="#be5230"><path d="M5 21h34l-4 16H9Z"/><path fill="#ffd67d" d="M3 19h38v5H3Z"/><path d="M12 5v15M22 2v18M32 5v15"/><rect x="8" y="8" width="8" height="8" rx="2"/><rect x="18" y="5" width="8" height="9" rx="2"/><rect x="28" y="8" width="8" height="8" rx="2"/></svg>';
 return emoji;
}
const fcBooth=`<svg class="fcBooth" viewBox="0 0 260 150" preserveAspectRatio="none" aria-hidden="true">
<defs><radialGradient id="fcGlow"><stop stop-color="#ffdb81"/><stop offset="1" stop-color="#c25929"/></radialGradient><pattern id="fcPane" width="29" height="33" patternUnits="userSpaceOnUse"><rect width="29" height="33" fill="none" stroke="#743421" stroke-width="3"/></pattern></defs>
<rect width="260" height="150" fill="url(#fcGlow)"/><rect width="260" height="100" fill="url(#fcPane)"/>
<path d="M0 0H260V31Q230 40 208 30V0L204 32Q175 41 155 32V0L152 30Q123 40 103 32V0L100 30Q78 40 52 32V0L48 30Q29 42 0 33Z" fill="#183e43" stroke="#432317" stroke-width="2"/>
<path d="M0 28Q23 34 45 25M56 26Q76 33 96 25M107 26Q127 33 147 25M159 26Q180 33 199 26M212 25Q238 32 260 25" fill="none" stroke="#deb772"/>
<g stroke="#56271c" stroke-width="3"><path d="M25 0V48"/><rect x="14" y="33" width="22" height="51" rx="4" fill="#42241e"/><rect x="6" y="38" width="38" height="41" rx="15" fill="#ed5033"/><path d="M9 48h32M7 56h36M7 63h36M10 70h30" stroke="#ffb469"/><path d="M0 98H260V150H0" fill="#bd6339"/><path d="M0 102H260M0 122H260M0 146H260" stroke="#733723"/><path d="M0 105H260M0 125H260M7 134h53M207 114h42M86 138h39" stroke="#ef9a54"/></g>
<g class="fcCook" stroke="#48231d" stroke-width="2.5" stroke-linejoin="round" fill="#fff1ca"><path d="M198 97V64L199 46L214 55H230L243 46L245 72V97Z"/><path d="M198 65q21 6 46 0v-9h-46Z" fill="#e15b39"/><path d="M211 75v3m22-3v3m-15 3 4 3 4-3" fill="none" stroke-linecap="round"/><ellipse cx="207" cy="96" rx="8" ry="5"/><ellipse cx="236" cy="96" rx="8" ry="5"/></g></svg>`;

function shopHTML(){
  const v=visCounts();
  const row=(kind,it,i)=>`<div class="fc-it"><div class="fc-ie">${fcUtensil(kind,i,it.e)}</div><div class="fc-info"><div class="fc-nm">${T(it.n)} <em id="fco${kind}${i}"></em></div><small id="fcd${kind}${i}"></small></div><button class="fc-buy" data-act="fcbuy" data-k="${kind}" data-i="${i}" id="fcb${kind}${i}"></button></div>`;
  return `<div class="fc-h">🍳 ${T('工具')}</div>${TOOLS.slice(0,v.vt).map((t,i)=>row('t',t,i)).join('')}<div class="fc-h">👨‍🍳 ${T('幫手')}</div>${HELPERS.slice(0,v.vh).map((h,i)=>row('h',h,i)).join('')}`;
}
function updShop(){
  const s=FC.s;
  [['t',TOOLS],['h',HELPERS]].forEach(([k,L])=>L.forEach((it,i)=>{
    const o=document.getElementById('fco'+k+i);if(!o)return;
    o.textContent='×'+fmt(s[k][i]);
    document.getElementById('fcd'+k+i).textContent=k==='t'?T('每次點擊 +{0}',fmt(it.inc*FC.mult*FC.pm)):T('每秒 +{0}',fmt(it.p*FC.mult*secMult(i)));
    const f=info(k,i,FC.qty),b=document.getElementById('fcb'+k+i);
    b.innerHTML='<b>×'+f.n+'</b><span>'+fmt(f.cost)+'</span>';
    b.classList.toggle('poor',s.c<f.cost);
  }));
}
// ----- 升級（秘傳 / 全店 / 點擊）-----
function upList(){
  const s=FC.s,out=[];
  HELPERS.forEach((h,i)=>{
    for(let k=0;k<3;k++){const id='h'+i+'_'+k;if(s.u[id])continue;
      if(s.h[i]>=SEC_REQ[k])out.push({id,e:h.e,name:T('{0}・奧義 {1}',T(h.n),k+1),desc:T('{0} 產出 ×{1}',T(h.n),SEC_MUL[k]),cost:h.base*SEC_COST[k],kind:'u'});
      break}
  });
  const g=GL.find(x=>!s.g[x.id]);if(g&&s.e>=g.cost/5)out.push({id:g.id,e:'🏮',name:T('店面改裝 第 {0} 期',+g.id.slice(1)+1),desc:T('全店收益 ×{0}',g.m),cost:g.cost,kind:'g'});
  const p=PL.find(x=>!s.g[x.id]);if(p&&s.e>=p.cost/5)out.push({id:p.id,e:'👨‍🍳',name:T('廚藝精進 第 {0} 式',+p.id.slice(1)+1),desc:T('每次點擊 ×{0}',p.m),cost:p.cost,kind:'g'});
  return out.sort((a,b)=>a.cost-b.cost);
}
function buyUp(id){
  const s=FC.s,it=upList().find(x=>x.id===id);
  if(!it||s.c<it.cost)return;
  s.c-=it.cost;(it.kind==='u'?s.u:s.g)[id]=1;calc();checkAch();tabLabels();renderList();upd(true);save();
}
function upHTML(){
  const L=upList();
  const rows=L.map(it=>`<div class="fc-it"><div class="fc-ie">${it.e}</div><div class="fc-info"><div class="fc-nm">${it.name}</div><small>${it.desc}</small></div><button class="fc-buy fc-upb" data-act="fcup" data-id="${it.id}" data-cost="${it.cost}"><span>${fmt(it.cost)}</span></button></div>`).join('');
  return `<p class="fc-note">${T('幫手雇得夠多就會解鎖秘傳，讓它的產出倍增。全店與點擊升級會隨進度出現。')}</p>${rows||`<p class="fc-note">${T('目前沒有可買的升級，多雇用一些幫手吧！')}</p>`}`;
}
function updUp(){
  const s=FC.s;document.querySelectorAll('.fc-upb').forEach(b=>b.classList.toggle('poor',s.c<+b.dataset.cost));
}
// ----- 圖鑑 / 成就 -----
function dexHTML(){
  const s=FC.s;
  const cells=FOODS.map((f,i)=>{const got=s.col[i];const c=RAR[f[2]].col;
    return got?`<div class="fc-cell" style="border-color:${c}"><div class="fc-ce">${f[0]}</div><div class="fc-cn">${T(f[1])}</div><div class="fc-cr" style="color:${c}">${T(RAR[f[2]].n)}${got>1?' ×'+got:''}</div></div>`
    :`<div class="fc-cell off"><div class="fc-ce">${f[0]}</div><div class="fc-cn">？？？</div><div class="fc-cr">${T(RAR[f[2]].n)}</div></div>`}).join('');
  return `<p class="fc-note">${T('每收集一種美食，收益 +2%（目前 +{0}%）',nColl()*2)}　${T('每點擊 100 次或等一等就會抽到新美食。')}</p><div class="fc-dex">${cells}</div>`;
}
function achHTML(){
  const s=FC.s;
  const rows=ACH.map((a,idx)=>{const done=!!s.ach[a.id],cl=!!s.cl[a.id],v=achVal(a),pc=Math.max(0,Math.min(100,Math.min(v,a.v)/a.v*100));
    return{a,idx,done,cl,pc,v}});
  // 可領取 > 進行中（進度高的在前）> 已領取
  const rank=r=>r.done&&!r.cl?0:!r.done?1:2;
  rows.sort((x,y)=>rank(x)-rank(y)||(rank(x)===1?y.pc-x.pc:x.idx-y.idx));
  const html=rows.map(r=>{const a=r.a;
    const right=r.done?(r.cl?`<div class="fc-ar">✓</div>`:`<button class="fc-buy fc-claim" data-act="fcclaim" data-id="${a.id}"><b>${T('領取')}</b><span>${fmt(reward(r.idx))}</span></button>`):`<div class="fc-ar">+1%</div>`;
    return `<div class="fc-a${r.done?' done':''}${r.cl?' cl':''}"><div class="fc-ae">${r.done?'🏅':'🔒'}</div><div class="fc-info"><div class="fc-nm">${achText(a)}</div>${r.done?`<small>${r.cl?T('已領取'):T('已達成')}</small>`:`<div class="fc-pb"><i style="width:${r.pc}%"></i></div><small>${fmt(Math.min(r.v,a.v))} / ${fmt(a.v)}</small>`}</div>${right}</div>`}).join('');
  const n=nClaimable();
  return `<p class="fc-note">${T('每個成就收益 +1%（目前 +{0}%），達成後可領取食券獎勵。',nAch())}</p>${n?`<button class="fc-buy fc-all" data-act="fcclaimall"><b>${T('全部領取')} (${n})</b></button>`:''}${html}`;
}
function claim(id){
  const s=FC.s,idx=ACH.findIndex(a=>a.id===id);
  if(idx<0||!s.ach[id]||s.cl[id])return;
  const r=reward(idx);s.c+=r;s.cl[id]=1;say(T('領取獎勵：{0} 食券',fmt(r)));tabLabels();renderList();upd(true);save();
}
function claimAll(){
  const s=FC.s;let sum=0;
  ACH.forEach((a,idx)=>{if(s.ach[a.id]&&!s.cl[a.id]){sum+=reward(idx);s.cl[a.id]=1}});
  if(sum>0){s.c+=sum;say(T('領取獎勵：{0} 食券',fmt(sum)))}
  tabLabels();renderList();upd(true);save();
}
function renderList(reset){
  const el=document.getElementById('fcList');if(!el)return;
  const sy=reset?0:el.scrollTop;
  el.innerHTML=FC.tab==='shop'?shopHTML():FC.tab==='up'?upHTML():FC.tab==='dex'?dexHTML():achHTML();
  const q=document.getElementById('fcQty');if(q)q.style.display=FC.tab==='shop'?'flex':'none';
  document.querySelectorAll('.fc-tab').forEach(b=>b.classList.toggle('on',b.dataset.t===FC.tab));
  document.querySelectorAll('.fc-q').forEach(b=>b.classList.toggle('on',String(FC.qty)===b.dataset.q));
  /* 先把每列的文字、價錢填完、列高定下來，再還原捲動位置；否則列還是空的時候列表比較矮，捲動位置會被夾回上面（升級幫手後畫面跳到鐵板燒師傅） */
  if(FC.tab==='shop')updShop();else if(FC.tab==='up')updUp();
  el.scrollTop=sy;
}
function tabLabels(){
  const set=(id,t)=>{const e=document.getElementById(id);if(e)e.textContent=t};
  set('fcTup',T('升級')+' '+upList().length);
  set('fcTdex',T('圖鑑')+' '+nColl()+'/'+FOODS.length);
  const c=nClaimable();
  set('fcTach',(LANG==='en'?'Goals':T('成就'))+' '+nAch()+'/'+ACH.length+(c?' ●':''));
}
function upd(light){
  const s=FC.s;if(!s)return;
  const L=level(s.e);
  if(L>FC.lv){if(document.getElementById('fcRoot'))say(T('進化為「{0}」！',dishName(L)));FC.lv=L;calc()}
  const set=(id,t)=>{const e=document.getElementById(id);if(e&&e.textContent!==t)e.textContent=t};
  set('fcCoin',fmt(Math.floor(s.c)));
  set('fcPT',T('每次點擊 {0}',fmt(FC.pt)));
  set('fcPS',T('每秒 {0}',fmt(FC.ps)));
  set('fcName',dishName(L));
  const d=document.getElementById('fcDish');const tier=TIERS[Math.min(TIERS.length-1,Math.floor(L/PER))];
  if(d&&d.dataset.tier!==String(tier)){d.innerHTML=fcStudio(tier);d.dataset.tier=tier;d.setAttribute('aria-label',T(FOODS[tier][1]))}
  if(d)d.parentNode.classList.toggle('staffed',nHelp()>0);
  const bar=document.getElementById('fcBar');
  if(L>=MAXLV){if(bar)bar.style.width='100%';set('fcNext',T('已進化到頂點！'))}
  else{const prev=L===0?0:LV0*Math.pow(LVR,L-1),next=LV0*Math.pow(LVR,L);
    if(bar)bar.style.width=Math.max(0,Math.min(100,(s.e-prev)/(next-prev)*100))+'%';
    set('fcNext',T('再賺 {0} 食券進化（{1}/{2} 級）',fmt(Math.max(0,next-s.e)),L,MAXLV))}
  if(!light){
    set('fcFoot',T('累計賺取：{0}',fmt(s.e))+'　'+T('總點擊：{0}',fmt(s.tp))+'　'+T('收益加成：×{0}',fmt(FC.mult)));
    if(FC.tab==='shop'){
      const v=visCounts(),sg=v.vh+','+v.vt;
      if(sg!==FC.sig){FC.sig=sg;renderList()}else updShop();
    }else if(FC.tab==='up'){
      const ids=upList().map(x=>x.id).join(',');
      if(ids!==FC.upIds){FC.upIds=ids;renderList();tabLabels()}else updUp();
    }
  }
}
function step(){
  const s=FC.s;
  if(!s||!document.getElementById('fcRoot')){clearInterval(FC.timer);FC.timer=null;if(s)save();return}
  const now=Date.now(),prev=FC.last,gap=Math.max(0,(now-prev)/1000);FC.last=now;
  // 距離上次操作最多還能工作 IDLE_CAP 秒；分頁被切到背景或裝置休眠（間隔超過 3 秒）只算離線比例
  const lim=FC.act+IDLE_CAP*1000;
  const dt=Math.max(0,(Math.min(now,lim)-prev)/1000),rate=gap>3?OFFLINE:1;
  if(now>=lim&&dt<=0){if(!FC.sleep){FC.sleep=true;say(T('幫手休息了，點一下食物就會繼續工作'))}}
  else{
    const g=FC.ps*dt*rate;s.c+=g;s.e+=g;
    FC.dropAt+=dt;if(FC.dropAt>=20){FC.dropAt=0;drop()}
  }
  FC.tick++;
  if(FC.tick%5===0){checkAch();tabLabels();upd(false)}else upd(true);
  if(now-FC.saveAt>5000){FC.saveAt=now;save()}
}
function open(){
  try{achBump('fcopen',1,true)}catch(e){}
  if(typeof LB!=='undefined')LB.fcb=0;
  FC.s=load();FC.tab='shop';FC.tick=0;FC.dropAt=0;FC.upIds='';
  const s=FC.s;
  const off=Math.min(7200,Math.max(0,(Date.now()-s.ts)/1000));
  calc();FC.lv=level(s.e);
  let offTxt='';
  if(off>=30&&FC.ps>0){const g=FC.ps*off*OFFLINE;s.c+=g;s.e+=g;offTxt=T('你不在的時候，幫手賺了 {0} 食券',fmt(g));calc();FC.lv=level(s.e)}
  checkAchSilent();
  const v=visCounts();FC.sig=v.vh+','+v.vt;
  modal(`<style>${CSS}</style><div id="fcRoot" class="fc"><div class="fc-top">${T('點食成金')}</h2><span class="fc-cl" id="fcCl" data-act="fccloud"></span><button class="btn alt fc-x" data-act="fcnew">🔄 ${T('開新局')}</button><button class="btn alt fc-x" data-act="fclb">🏆 ${T('排行榜')}</button><button class="btn alt fc-x" data-act="arcade">${T('返回')}</button></div>
<div class="fc-grid"><div class="fc-left"><div class="fc-coinrow"><b id="fcCoin">0</b><small>${T('食券')}</small></div><div class="fc-rate"><span id="fcPT"></span><span id="fcPS"></span></div>
<div class="fc-wrap" id="fcWrap">${fcBooth}<div class="fc-dish" id="fcDish">🍚</div><div class="fc-msg" id="fcMsg"></div></div>
<div class="fc-name" id="fcName"></div><div class="fc-bar"><i id="fcBar"></i></div><div class="fc-next" id="fcNext"></div></div>
<div class="fc-right"><div class="fc-tabs"><button class="fc-tab" data-act="fctab" data-t="shop">${T('商店')}</button><button class="fc-tab" data-act="fctab" data-t="up" id="fcTup"></button><button class="fc-tab" data-act="fctab" data-t="dex" id="fcTdex"></button><button class="fc-tab" data-act="fctab" data-t="ach" id="fcTach"></button></div>
<div class="fc-qty" id="fcQty"><button class="fc-q" data-act="fcqty" data-q="1">×1</button><button class="fc-q" data-act="fcqty" data-q="10">×10</button><button class="fc-q" data-act="fcqty" data-q="100">×100</button><button class="fc-q" data-act="fcqty" data-q="max">${T('最多')}</button></div>
<div class="fc-list" id="fcList"></div></div></div>
<div class="fc-foot" id="fcFoot"></div><div class="fc-save">${T(typeof CL!=='undefined'&&CL.user?'食券會跟著 Google 帳號同步到其他裝置，與店裡的錢完全分開。':'登入 Google 帳號後，食券會同步到其他裝置，與店裡的錢完全分開。')}</div></div>`);
  const d=document.getElementById('fcDish');
  if(d)d.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();tap(e)});
  renderList();tabLabels();upd(false);cloudBadge();
  if(offTxt)say(offTxt);
  FC.last=Date.now();FC.saveAt=FC.last;FC.act=FC.last;FC.sleep=false;
  clearInterval(FC.timer);FC.timer=setInterval(step,100);
  pull(true);
}
// 開啟時補登舊存檔已達成但新版才有的成就（不提示）
function checkAchSilent(){
  const s=FC.s;let hit=false;
  ACH.forEach(a=>{if(!s.ach[a.id]&&achVal(a)>=a.v){s.ach[a.id]=1;hit=true}});
  if(hit)calc();
}
/* 玩家要求「開新局」：全部歸零（含圖鑑、成就），舊局備份在本機 izakaya-fc-rounds，排行榜用 best 保留最高分 */
function askNew(){
  save();clearInterval(FC.timer);FC.timer=null;
  modal(`<h2>${T('開新局？')}</h2><p>${T('食券、幫手、圖鑑、成就全部歸零～排行榜保留最高分！')}</p><div class="btns"><button class="btn" data-act="fcnewok">${T('確定')}</button><button class="btn alt" data-act="fc">${T('取消')}</button></div>`);
}
function newRound(){
  const old=load();
  try{let a=[];try{a=JSON.parse(localStorage.getItem('izakaya-fc-rounds'))||[]}catch(e){}a.push(old);localStorage.setItem('izakaya-fc-rounds',JSON.stringify(a))}
  catch(e){open();say(T('無法備份，沒有歸零～'));return}
  const s={...def(),rd:rdOf(old)+1,best:bestOf(old),la:Date.now()};if(old.cheat)s.cheat=old.cheat;
  FC.s=s;FC.qty=1;
  try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}
  open();say(T('新的一局開始！'));
  FCP.at=0;clearTimeout(FCP.t);FCP.t=null;flush();
}
window.fcAct=function(act,a){
  if(act!=='fc')touch();
  if(act==='fc')open();
  else if(act==='fcbuy'){buy(a.dataset.k,+a.dataset.i);save();pushQuick()}
  else if(act==='fcup'){buyUp(a.dataset.id);save();pushQuick()}
  else if(act==='fcclaim'){claim(a.dataset.id);save();pushQuick()}
  else if(act==='fcclaimall'){claimAll();save();pushQuick()}
  else if(act==='fccloud')manual();
  else if(act==='fcnew')askNew();
  else if(act==='fcnewok')newRound();
  else if(act==='fclb'){save();LB.tab='fc';LB.ch=0;LB.fcb=1;showLB()}
  else if(act==='fctab'){FC.tab=a.dataset.t;renderList(true)}
  else if(act==='fcqty'){FC.qty=a.dataset.q==='max'?'max':+a.dataset.q;renderList()}
};
document.addEventListener('visibilitychange',()=>{const on=FC.s&&document.getElementById('fcRoot');if(document.hidden){if(on)save();if(FCP.t){clearTimeout(FCP.t);FCP.t=null;flush()}}else if(on)pull()});
window.addEventListener('pagehide',()=>{if(FC.s&&document.getElementById('fcRoot'))save();if(FCP.t){clearTimeout(FCP.t);FCP.t=null;flush()}});
const CSS=`.fc{display:flex;flex-direction:column;gap:8px;color:var(--soot)}
.fc-top{display:flex;align-items:center;justify-content:space-between;gap:10px}.fc-top h2{font-size:30px}
.fc-x{font-size:15px;padding:6px 16px}.fc-cl{font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;border:2px solid #b49a70;color:#7a4a2a;background:#fff8e6;cursor:pointer;margin-left:auto;margin-right:8px;white-space:nowrap}.fc-cl.ok{border-color:#4a9a5a;color:#2f7a3f}.fc-cl.err{border-color:#c0452e;color:#c0452e}.fc-cl.off{opacity:.75}
.fc-grid{display:grid;grid-template-columns:196px minmax(0,1fr);gap:14px;height:372px}
.fc-left{display:flex;flex-direction:column;align-items:center;gap:4px;background:#fff8e6;border:3px solid var(--soot);border-radius:16px;padding:10px 8px;min-width:0}
.fc-coinrow{display:flex;align-items:baseline;gap:6px;max-width:100%}.fc-coinrow b{font-family:var(--f-disp);font-size:30px;color:#b8741a;line-height:1.1;white-space:nowrap}.fc-coinrow small{font-size:13px;font-weight:700}
.fc-rate{display:flex;flex-direction:column;align-items:center;font-size:12.5px;font-weight:700;color:#7a4a2a;line-height:1.35}
.fc-wrap{position:relative;flex:1;width:100%;display:flex;align-items:center;justify-content:center;min-height:0}
.fc-dish{font-size:92px;line-height:1;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:manipulation;filter:drop-shadow(0 5px 0 #0003);padding:6px}
.fc-wrap .pop{position:absolute;z-index:6}
.fc-msg{position:absolute;left:0;right:0;top:0;text-align:center;font-size:12.5px;font-weight:800;color:#fff;background:#3b2417e6;border-radius:10px;padding:3px 6px;opacity:0;transition:opacity .3s;pointer-events:none;z-index:7}
.fc-name{font-size:15px;font-weight:900;text-align:center;line-height:1.25}
.fc-bar,.fc-pb{width:100%;height:9px;background:#e7d5ac;border:2px solid var(--soot);border-radius:99px;overflow:hidden;box-sizing:border-box}
.fc-bar i,.fc-pb i{display:block;height:100%;background:#f0b229}
.fc-next{font-size:11.5px;font-weight:600;color:#7a4a2a;text-align:center;line-height:1.3;min-height:2.6em}
.fc-right{display:flex;flex-direction:column;gap:6px;min-width:0;min-height:0}
.fc-tabs{display:flex;gap:5px}.fc-tab{flex:1;font-size:13px;font-weight:800;padding:6px 2px;border-radius:10px;border:3px solid var(--soot);background:#fffaf0;color:var(--soot);white-space:nowrap;min-width:0}.fc-tab.on{background:var(--lacquer);color:#fff}
.fc-qty{display:flex;gap:6px}.fc-q{flex:1;font-size:13px;font-weight:800;padding:3px 0;border-radius:8px;border:2px solid var(--soot);background:#fffaf0;color:var(--soot)}.fc-q.on{background:#f0b229}
.fc-list{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:6px;padding-right:2px;-webkit-overflow-scrolling:touch}
.fc-h{font-size:13px;font-weight:900;color:#7a4a2a;margin-top:2px}
.fc-it,.fc-a{display:flex;align-items:center;gap:8px;background:#fff8e6;border:2px solid #d9c08a;border-radius:12px;padding:6px 8px;flex:none}
.fc-ie,.fc-ae{font-size:28px;line-height:1;width:34px;text-align:center;flex:none}
.fc-info{flex:1;min-width:0}.fc-nm{font-size:14px;font-weight:900;line-height:1.25}.fc-nm em{font-style:normal;font-size:12px;color:#7a4a2a;font-weight:700}
.fc-info small{display:block;font-size:11.5px;color:#7a4a2a;font-weight:600;line-height:1.3}
.fc-buy{display:flex;flex-direction:column;align-items:center;min-width:78px;padding:4px 8px;border-radius:10px;border:3px solid var(--soot);background:#f0b229;color:var(--soot);font-size:12px;box-shadow:0 3px 0 var(--soot);flex:none}
.fc-buy b{font-size:12px}.fc-buy span{font-size:14px;font-weight:900}.fc-buy:active{transform:translateY(2px);box-shadow:0 1px 0 var(--soot)}.fc-buy.poor{background:#d8cdb4;opacity:.7}
.fc-claim,.fc-all{background:#7bc96f}.fc-all{align-self:stretch;flex-direction:row;justify-content:center;min-height:30px}
.fc-note{font-size:12px!important;line-height:1.4!important;color:#7a4a2a;font-weight:700!important}
.fc-dex{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.fc-cell{background:#fff8e6;border:3px solid #8a5a34;border-radius:12px;padding:5px 2px;text-align:center}.fc-ce{font-size:30px;line-height:1.1}.fc-cn{font-size:12px;font-weight:900;line-height:1.2}.fc-cr{font-size:11px;font-weight:700}
.fc-cell.off{border-color:#cdbb92;background:#efe3c5}.fc-cell.off .fc-ce{filter:brightness(0);opacity:.28}.fc-cell.off .fc-cn,.fc-cell.off .fc-cr{color:#a8956a}
.fc-a.done{background:#fff1c4;border-color:#e0a82a}.fc-a.cl{background:#f3ead2;border-color:#d9c08a;opacity:.8}.fc-ar{font-size:13px;font-weight:900;color:#b8741a;flex:none}
.fc-foot{font-size:12px;font-weight:700;color:#7a4a2a;text-align:center}.fc-save{font-size:11px;color:#9a8460;text-align:center;margin-top:-4px}
@media (max-width:560px){
.card:has(.fc){padding:14px 14px}
.fc-grid{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);height:392px;gap:8px}
.fc-left{display:grid;grid-template-columns:92px minmax(0,1fr);column-gap:10px;row-gap:1px;align-items:center;justify-items:start;padding:8px 10px}
.fc-left>*{grid-column:2}.fc-left .fc-wrap{grid-column:1;grid-row:1/7;height:92px;width:92px}
.fc-dish{font-size:58px;padding:2px}.fc-coinrow b{font-size:26px}.fc-rate{align-items:flex-start;flex-direction:row;gap:10px}
.fc-name{text-align:left}.fc-next{text-align:left;min-height:0}.fc-bar{width:100%}
.fc-top h2{font-size:26px}.fc-tab{font-size:12px;border-width:2px}
}
@media (max-height:450px){
.card:has(.fc){padding:8px 12px;gap:4px}
.fc{gap:4px}.fc-top h2{font-size:20px}.fc-x{font-size:13px;padding:3px 12px;border-width:2px;box-shadow:0 2px 0 var(--soot);border-radius:10px}
.fc-grid{height:calc(100vh - 118px);min-height:210px;gap:10px;grid-template-columns:172px minmax(0,1fr)}
.fc-left{padding:6px;gap:2px}.fc-coinrow b{font-size:24px}.fc-dish{font-size:62px;padding:2px}.fc-next{min-height:0;font-size:11px}.fc-rate{font-size:11.5px;flex-direction:row;gap:8px}
.fc-foot,.fc-save{display:none}
.fc-tab{padding:3px 2px;font-size:12.5px;border-width:2px}.fc-q{padding:1px 0;font-size:12px}
.fc-it,.fc-a{padding:4px 6px}.fc-ie,.fc-ae{font-size:24px;width:28px}.fc-buy{padding:2px 6px;min-width:70px}.fc-buy span{font-size:13px}
}`;

// ----- 多語言（只補沒有的 key，不覆蓋舊翻譯）-----
const L=['zh-Hans','en','ja','ko','id'];
const D={
'點食成金':['点食成金','Tap Tap Tasty','点食成金','점식성금','Ketuk Jadi Emas'],
'開新局':['开新局','New run','最初から','새 게임','Mulai baru'],
'開新局？':['开新局？','Start a new run?','最初からやり直す？','새로 시작할까요?','Mulai dari awal?'],
'食券、幫手、圖鑑、成就全部歸零～排行榜保留最高分！':['食券、帮手、图鉴、成就全部归零～排行榜保留最高分！','Tickets, helpers, dex and goals all reset~ Your best leaderboard score stays!','食券・助っ人・図鑑・実績はすべてリセット～ランキングの最高記録は残ります！','식권·도우미·도감·업적이 모두 초기화돼요~ 랭킹 최고 점수는 유지!','Kupon, pembantu, koleksi & prestasi direset~ Skor terbaik di peringkat tetap!'],
'確定':['确定','OK','OK','확인','OK'],
'取消':['取消','Cancel','キャンセル','취소','Batal'],
'新的一局開始！':['新的一局开始！','New run started!','新しいゲーム開始！','새 게임 시작!','Permainan baru dimulai!'],
'無法備份，沒有歸零～':['无法备份，没有归零～','Backup failed, nothing was reset~','バックアップできないため、リセットしませんでした～','백업에 실패해 초기화하지 않았어요~','Gagal mencadangkan, tidak direset~'],
'夏祭':['夏祭','Summer Festival','夏祭り','여름 축제','Festival Musim Panas'],
'每顆 ¥{0}。每抽另外有機會中獎金（見機率表）；連續 {1} 顆沒有超稀有，下一顆保證超稀有。':['每颗 ¥{0}。每抽另外有机会中奖金（见概率表）；连续 {1} 颗没有超稀有，下一颗保证超稀有。','¥{0} per capsule. Every pull also has a chance to win prize money (see the odds table); after {1} without a super-rare, the next is guaranteed.','1個¥{0}。毎回、賞金が当たるチャンスも（確率表を参照）。超レアが{1}個出ないと次は必ず超レア。','한 번에 ¥{0}. 매번 상금에 당첨될 수도 있어요(확률표 참고). 초희귀가 {1}번 안 나오면 다음은 확정이에요.','¥{0} per kapsul. Tiap tarik juga bisa menang hadiah uang (lihat tabel peluang); jika {1} kali tanpa super langka, berikutnya pasti super langka.'],
'（重複）':['（重复）','(duplicate)','（重複）','(중복)','(duplikat)'],
'🎊 中獎！{0}':['🎊 中奖！{0}','🎊 You won {0}!','🎊 当たり！{0}','🎊 당첨! {0}','🎊 Menang {0}!'],
'連抽 {0} 顆：新收藏 {1}、中獎 {2} 次共 {3}、超稀有以上 {4} 顆，淨 {5}':['连抽 {0} 颗：新收藏 {1}、中奖 {2} 次共 {3}、超稀有以上 {4} 颗，净 {5}','Pulled {0}: new {1}, won {2} times for {3}, super-rare+ {4}, net {5}','{0}回：新規{1}、当選{2}回で{3}、超レア以上{4}回、収支{5}','{0}회: 신규 {1}, {2}번 당첨 {3}, 초희귀 이상 {4}회, 순이익 {5}','Tarik {0}x: baru {1}, menang {2} kali senilai {3}, super langka+ {4}, bersih {5}'],
'每抽另外判定中獎：':['每抽另外判定中奖：','Prize roll on every pull: ','毎回の当選判定：','매번 당첨 추첨: ','Undian hadiah tiap tarik: '],
'小獎':['小奖','Small prize','小当たり','소상','Hadiah kecil'],
'中獎':['中奖','Prize','当たり','당첨','Hadiah'],
'大獎':['大奖','Jackpot','大当たり','대상','Jackpot'],
'遊戲廳「點食成金」累計賺到的食券，越多越前面。':['游戏厅“点食成金”累计赚到的食券，越多越靠前。','Total meal tickets earned in the arcade game "Tap Tap Tasty" — the more, the higher.','ゲームコーナー「点食成金」で稼いだ食券の累計。多いほど上位！','게임장 "점식성금"에서 모은 식권 누적량이에요. 많을수록 높은 순위!','Total kupon makan dari game "Ketuk Jadi Emas" — makin banyak, makin tinggi.'],
'排行榜':['排行榜','Leaderboard','ランキング','랭킹','Peringkat'],
'食券':['食券','Meal tickets','食券','식권','Kupon makan'],
'每次點擊 {0}':['每次点击 {0}','Per tap {0}','タップ毎 {0}','터치당 {0}','Per ketuk {0}'],
'每秒 {0}':['每秒 {0}','Per sec {0}','毎秒 {0}','초당 {0}','Per detik {0}'],
'每次點擊 +{0}':['每次点击 +{0}','+{0} per tap','タップ毎 +{0}','터치당 +{0}','+{0} per ketuk'],
'每秒 +{0}':['每秒 +{0}','+{0} per sec','毎秒 +{0}','초당 +{0}','+{0} per detik'],
'第 {0} 段':['第 {0} 段','Stage {0}','第{0}段','{0}단계','Tahap {0}'],
'再賺 {0} 食券進化（{1}/{2} 級）':['再赚 {0} 食券进化（{1}/{2} 级）','Earn {0} more to evolve (Lv {1}/{2})','あと {0} 食券で進化（Lv {1}/{2}）','{0} 식권 더 모으면 진화 (Lv {1}/{2})','Cari {0} lagi untuk evolusi (Lv {1}/{2})'],
'已進化到頂點！':['已进化到顶点！','Fully evolved!','進化の頂点に到達！','최고 단계 진화 완료!','Evolusi maksimal!'],
'進化為「{0}」！':['进化为“{0}”！','Evolved into "{0}"!','「{0}」に進化！','"{0}"(으)로 진화!','Berevolusi jadi "{0}"!'],
'商店':['商店','Shop','ショップ','상점','Toko'],
'圖鑑':['图鉴','Dex','図鑑','도감','Koleksi'],
'成就':['成就','Goals','実績','업적','Prestasi'],
'升級':['升级','Upgrades','強化','강화','Upgrade'],
'最多':['最多','Max','最大','최대','Maks'],
'工具':['工具','Tools','道具','도구','Alat'],
'幫手':['帮手','Helpers','助っ人','도우미','Pembantu'],
'圖鑑新增：{0} {1}':['图鉴新增：{0} {1}','New in dex: {0} {1}','図鑑に追加：{0} {1}','도감 추가: {0} {1}','Koleksi baru: {0} {1}'],
'又拿到 {0}，換成 {1} 食券':['又拿到 {0}，换成 {1} 食券','Got {0} again — traded for {1} tickets','{0} をまたゲット、{1} 食券に交換','{0} 또 획득, {1} 식권으로 교환','Dapat {0} lagi, ditukar {1} kupon'],
'達成：{0}':['达成：{0}','Done: {0}','達成：{0}','달성: {0}','Tercapai: {0}'],
'點擊 {0} 次':['点击 {0} 次','Tap {0} times','{0}回タップ','{0}번 터치','Ketuk {0} kali'],
'累計賺取 {0} 食券':['累计赚取 {0} 食券','Earn {0} tickets in total','累計 {0} 食券を稼ぐ','누적 {0} 식권 획득','Kumpulkan {0} kupon'],
'雇用 {0} 位幫手':['雇用 {0} 位帮手','Hire {0} helpers','助っ人を {0} 人雇う','도우미 {0}명 고용','Pekerjakan {0} pembantu'],
'收集 {0} 種美食':['收集 {0} 种美食','Collect {0} foods','料理を {0} 種類集める','음식 {0}종 수집','Kumpulkan {0} makanan'],
'進化到第 {0} 級':['进化到第 {0} 级','Evolve to Lv {0}','Lv {0} まで進化','Lv {0}까지 진화','Evolusi ke Lv {0}'],
'雇用 {1} 位「{0}」':['雇用 {1} 位“{0}”','Hire {1} × {0}','「{0}」を {1} 人雇う','"{0}" {1}명 고용','Pekerjakan {1} × {0}'],
'把「{0}」升到 {1} 級':['把“{0}”升到 {1} 级','Upgrade {0} to Lv {1}','「{0}」を Lv {1} にする','"{0}" Lv {1} 달성','Naikkan {0} ke Lv {1}'],
'解鎖 {0} 個升級':['解锁 {0} 个升级','Unlock {0} upgrades','強化を {0} 個解放','강화 {0}개 해금','Buka {0} upgrade'],
'已達成':['已达成','Completed','達成済み','달성 완료','Selesai'],
'已領取':['已领取','Claimed','受取済み','수령 완료','Diklaim'],
'領取':['领取','Claim','受け取る','수령','Klaim'],
'全部領取':['全部领取','Claim all','全部受け取る','모두 수령','Klaim semua'],
'領取獎勵：{0} 食券':['领取奖励：{0} 食券','Reward claimed: {0} tickets','報酬を受け取り：{0} 食券','보상 수령: {0} 식권','Hadiah diklaim: {0} kupon'],
'每收集一種美食，收益 +2%（目前 +{0}%）':['每收集一种美食，收益 +2%（目前 +{0}%）','Each food collected gives +2% income (now +{0}%).','料理を1種類集めるごとに収益 +2%（現在 +{0}%）','음식을 하나 모을 때마다 수익 +2% (현재 +{0}%)','Tiap makanan yang dikoleksi: pendapatan +2% (sekarang +{0}%).'],
'每點擊 100 次或等一等就會抽到新美食。':['每点击 100 次或等一等就会抽到新美食。','Every 100 taps (or a short wait) draws a new food.','100回タップするか少し待つと新しい料理が出ます。','100번 누르거나 잠시 기다리면 새 음식이 나와요.','Tiap 100 ketukan (atau tunggu sebentar) mendapat makanan baru.'],
'點美食或等一等就會掉落新美食。':['点美食或等一等就会掉落新美食。','Tap the dish or wait a bit to find new foods.','料理をタップするか少し待つと新しい料理が出ます。','음식을 누르거나 잠시 기다리면 새 음식이 나와요.','Ketuk makanan atau tunggu sebentar untuk menemukan makanan baru.'],
'每個成就收益 +1%（目前 +{0}%），達成後可領取食券獎勵。':['每个成就收益 +1%（目前 +{0}%），达成后可领取食券奖励。','Each goal gives +1% income (now +{0}%) and a ticket reward you can claim.','実績ひとつにつき収益 +1%（現在 +{0}%）。達成後に食券の報酬を受け取れます。','업적 하나당 수익 +1% (현재 +{0}%), 달성하면 식권 보상을 받아요.','Tiap prestasi: pendapatan +1% (sekarang +{0}%) dan hadiah kupon yang bisa diklaim.'],
'幫手雇得夠多就會解鎖秘傳，讓它的產出倍增。全店與點擊升級會隨進度出現。':['帮手雇得够多就会解锁秘传，让它的产出倍增。全店与点击升级会随进度出现。','Hire enough of a helper to unlock secret techniques that multiply its output. Shop-wide and tap upgrades appear as you progress.','助っ人を十分に雇うと秘伝が解放され、産出が倍増します。全店・タップ強化は進行に応じて登場します。','도우미를 충분히 고용하면 비전이 열려 산출이 배가돼요. 전체·터치 강화는 진행에 따라 나타나요.','Pekerjakan cukup banyak pembantu untuk membuka teknik rahasia yang melipatgandakan hasilnya. Upgrade seluruh toko dan ketukan muncul seiring kemajuan.'],
'目前沒有可買的升級，多雇用一些幫手吧！':['目前没有可买的升级，多雇用一些帮手吧！','No upgrades available yet — hire more helpers!','今は買える強化がありません。助っ人をもっと雇いましょう！','지금은 살 수 있는 강화가 없어요. 도우미를 더 고용해 보세요!','Belum ada upgrade — pekerjakan lebih banyak pembantu!'],
'{0}・奧義 {1}':['{0}・奥义 {1}','{0} · Secret {1}','{0}・奥義 {1}','{0}・비전 {1}','{0} · Rahasia {1}'],
'{0} 產出 ×{1}':['{0} 产出 ×{1}','{0} output ×{1}','{0} の産出 ×{1}','{0} 산출 ×{1}','Hasil {0} ×{1}'],
'店面改裝 第 {0} 期':['店面改装 第 {0} 期','Shop renovation {0}','店舗改装 第{0}期','가게 리모델링 {0}차','Renovasi toko {0}'],
'全店收益 ×{0}':['全店收益 ×{0}','All income ×{0}','全店収益 ×{0}','전체 수익 ×{0}','Semua pendapatan ×{0}'],
'廚藝精進 第 {0} 式':['厨艺精进 第 {0} 式','Culinary mastery {0}','料理の腕前 第{0}段','요리 수련 {0}단','Latihan memasak {0}'],
'每次點擊 ×{0}':['每次点击 ×{0}','Per-tap ×{0}','タップ毎 ×{0}','터치당 ×{0}','Per ketuk ×{0}'],
'累計賺取：{0}':['累计赚取：{0}','Total earned: {0}','累計：{0}','누적: {0}','Total: {0}'],
'總點擊：{0}':['总点击：{0}','Taps: {0}','タップ数：{0}','터치: {0}','Ketukan: {0}'],
'收益加成：×{0}':['收益加成：×{0}','Bonus: ×{0}','収益ボーナス：×{0}','수익 보너스: ×{0}','Bonus: ×{0}'],
'你不在的時候，幫手賺了 {0} 食券':['你不在的时候，帮手赚了 {0} 食券','While you were away, helpers earned {0} tickets','留守中に助っ人が {0} 食券を稼ぎました','자리를 비운 사이 도우미가 {0} 식권을 벌었어요','Saat kamu pergi, pembantu mendapat {0} kupon'],
'幫手回來工作了！':['帮手回来工作了！','Helpers are back at work!','助っ人が仕事に戻りました！','도우미가 다시 일해요!','Pembantu kembali bekerja!'],
'幫手休息了，點一下食物就會繼續工作':['帮手休息了，点一下食物就会继续工作','Helpers are resting — tap the food to wake them up','助っ人はお休み中。料理をタップすると再開します','도우미가 쉬고 있어요. 음식을 누르면 다시 일해요','Pembantu istirahat — ketuk makanan untuk melanjutkan'],
'未登入':['未登录','Signed out','未ログイン','로그아웃됨','Belum masuk'],
'已同步':['已同步','Synced','同期済み','동기화됨','Tersinkron'],
'同步失敗，點一下重試':['同步失败，点一下重试','Sync failed — tap to retry','同期失敗・タップで再試行','동기화 실패 — 눌러서 재시도','Gagal sinkron — ketuk untuk coba lagi'],
'同步中…':['同步中…','Syncing…','同期中…','동기화 중…','Menyinkronkan…'],
'請先到首頁登入 Google 帳號，才能雲端同步':['请先到首页登录 Google 账号，才能云端同步','Sign in with Google on the home screen first to sync','先にホーム画面でGoogleログインしてください','먼저 홈 화면에서 Google 로그인을 해 주세요','Masuk dengan Google di layar utama dulu'],
'登入服務還沒準備好，稍後再試':['登录服务还没准备好，稍后再试','Sign-in service is not ready yet, try again shortly','ログインサービスの準備中です。少し待ってください','로그인 서비스가 아직 준비 중이에요. 잠시 후 다시 시도해 주세요','Layanan masuk belum siap, coba lagi sebentar'],
'同步失敗：{0}':['同步失败：{0}','Sync failed: {0}','同期失敗：{0}','동기화 실패: {0}','Gagal sinkron: {0}'],
'已從雲端同步你的進度':['已从云端同步你的进度','Progress synced from the cloud','クラウドから進行状況を同期しました','클라우드에서 진행 상황을 동기화했어요','Progres disinkronkan dari cloud'],
'食券會跟著 Google 帳號同步到其他裝置，與店裡的錢完全分開。':['食券会跟着 Google 账号同步到其他设备，与店里的钱完全分开。','Tickets sync to your other devices through your Google account, separate from your shop money.','食券はGoogleアカウントで他の端末に同期され、お店のお金とは完全に別です。','식권은 Google 계정으로 다른 기기에 동기화되며 가게 돈과 완전히 별개예요.','Kupon disinkronkan ke perangkat lain lewat akun Google, terpisah dari uang toko.'],
'登入 Google 帳號後，食券會同步到其他裝置，與店裡的錢完全分開。':['登录 Google 账号后，食券会同步到其他设备，与店里的钱完全分开。','Sign in with Google and your tickets sync to other devices, separate from your shop money.','Googleアカウントでログインすると食券が他の端末に同期され、お店のお金とは完全に別です。','Google 계정으로 로그인하면 식권이 다른 기기에 동기화되며 가게 돈과 완전히 별개예요.','Masuk dengan akun Google agar kupon tersinkron ke perangkat lain, terpisah dari uang toko.'],
'食券只存在這台裝置，與店裡的錢完全分開。':['食券只存在这台设备，与店里的钱完全分开。','Tickets are stored on this device only, separate from your shop money.','食券はこの端末にだけ保存され、お店のお金とは完全に別です。','식권은 이 기기에만 저장되며 가게 돈과 완전히 별개예요.','Kupon hanya disimpan di perangkat ini, terpisah dari uang toko.'],
// 食物（圖鑑、進化階段）
'飯糰':['饭团','Onigiri','おにぎり','주먹밥','Onigiri'],
'烤串':['烤串','Yakitori','焼き鳥','꼬치구이','Yakitori'],
'煎餃':['煎饺','Gyoza','焼き餃子','군만두','Gyoza'],
'炸蝦':['炸虾','Fried shrimp','エビフライ','새우튀김','Udang goreng'],
'三色糰子':['三色团子','Dango','三色団子','경단','Dango'],
'仙貝':['仙贝','Senbei','せんべい','센베이','Senbei'],
'味噌湯':['味噌汤','Miso soup','味噌汁','된장국','Sup miso'],
'熱茶':['热茶','Hot tea','お茶','따뜻한 차','Teh hangat'],
'生啤酒':['生啤酒','Draft beer','生ビール','생맥주','Bir draft'],
'溫泉蛋':['温泉蛋','Onsen egg','温泉卵','온천 달걀','Telur onsen'],
'魚板':['鱼板','Kamaboko','かまぼこ','어묵','Kamaboko'],
'烤地瓜':['烤红薯','Roasted sweet potato','焼き芋','군고구마','Ubi panggang'],
'醃黃瓜':['腌黄瓜','Pickled cucumber','きゅうりの漬物','오이 절임','Timun acar'],
'白飯':['白饭','Steamed rice','白ごはん','흰쌀밥','Nasi putih'],
'烤茄子':['烤茄子','Grilled eggplant','焼きなす','구운 가지','Terong panggang'],
'花生':['花生','Peanuts','ピーナッツ','땅콩','Kacang'],
'檸檬沙瓦':['柠檬沙瓦','Lemon sour','レモンサワー','레몬 사와','Lemon sour'],
'刨冰':['刨冰','Shaved ice','かき氷','빙수','Es serut'],
'拉麵':['拉面','Ramen','ラーメン','라멘','Ramen'],
'握壽司':['握寿司','Nigiri sushi','にぎり寿司','니기리 스시','Sushi nigiri'],
'鰻魚飯':['鳗鱼饭','Eel rice box','うな重','장어덮밥','Nasi belut'],
'咖哩飯':['咖喱饭','Curry rice','カレーライス','카레라이스','Nasi kari'],
'壽喜燒':['寿喜烧','Sukiyaki','すき焼き','스키야키','Sukiyaki'],
'關東煮':['关东煮','Oden','おでん','오뎅','Oden'],
'玉子燒':['玉子烧','Tamagoyaki','玉子焼き','계란말이','Tamagoyaki'],
'炭火烤肉':['炭火烤肉','Charcoal grilled meat','炭火焼き肉','숯불구이','Daging panggang arang'],
'日式炸雞':['日式炸鸡','Karaage','唐揚げ','가라아게','Karaage'],
'純米清酒':['纯米清酒','Junmai sake','純米酒','준마이 사케','Sake junmai'],
'草莓蛋糕':['草莓蛋糕','Strawberry cake','いちごケーキ','딸기 케이크','Kue stroberi'],
'鯛魚燒':['鲷鱼烧','Taiyaki','たい焼き','붕어빵','Taiyaki'],
'活龍蝦':['活龙虾','Live lobster','活き伊勢海老','활 랍스터','Lobster hidup'],
'松葉蟹':['松叶蟹','Snow crab','松葉ガニ','대게','Kepiting salju'],
'河豚':['河豚','Fugu','ふぐ','복어','Fugu'],
'A5和牛':['A5和牛','A5 Wagyu','A5和牛','A5 와규','Wagyu A5'],
'夕張哈密瓜':['夕张哈密瓜','Yubari melon','夕張メロン','유바리 멜론','Melon Yubari'],
'主廚特選懷石':['主厨特选怀石',"Chef's kaiseki",'おまかせ懐石','오마카세 가이세키','Kaiseki pilihan chef'],
// 廚具
'湯匙':['勺子','Spoon','スプーン','숟가락','Sendok'],
'叉子':['叉子','Fork','フォーク','포크','Garpu'],
'筷子':['筷子','Chopsticks','お箸','젓가락','Sumpit'],
'鍋鏟':['锅铲','Spatula','フライ返し','뒤집개','Spatula'],
'菜刀':['菜刀','Kitchen knife','包丁','식칼','Pisau dapur'],
'飯碗':['饭碗','Rice bowl','お茶碗','밥그릇','Mangkuk nasi'],
'鐵鍋':['铁锅','Iron pan','鉄鍋','철냄비','Wajan besi'],
'湯鍋':['汤锅','Soup pot','スープ鍋','국솥','Panci sup'],
'調味罐組':['调味罐组','Seasoning set','調味料セット','양념통 세트','Set bumbu'],
'陶甕':['陶瓮','Clay jar','陶器の甕','도자기 항아리','Guci tanah liat'],
'竹蒸籠':['竹蒸笼','Bamboo steamer','竹の蒸籠','대나무 찜기','Kukusan bambu'],
'瓦斯爐':['燃气灶','Gas stove','ガスコンロ','가스레인지','Kompor gas'],
'全自動料理機':['全自动料理机','Auto cooker','全自動調理機','전자동 조리기','Mesin masak otomatis'],
'機器人主廚':['机器人主厨','Robot chef','ロボットシェフ','로봇 셰프','Koki robot'],
'鑽石廚具組':['钻石厨具组','Diamond cookware','ダイヤの調理器具','다이아 조리도구','Peralatan dapur berlian'],
'神之廚房':['神之厨房','Divine kitchen','神の厨房','신의 주방','Dapur dewa'],
// 幫手
'烤串爐':['烤串炉','Yakitori grill','焼き鳥コンロ','꼬치 화로','Pemanggang yakitori'],
'天婦羅炸鍋':['天妇罗炸锅','Tempura fryer','天ぷら鍋','튀김 솥','Penggorengan tempura'],
'壽司職人':['寿司职人','Sushi chef','寿司職人','스시 장인','Koki sushi'],
'拉麵屋台':['拉面屋台','Ramen stall','ラーメン屋台','라멘 포장마차','Kedai ramen'],
'鐵板燒師傅':['铁板烧师傅','Teppanyaki master','鉄板焼きの達人','철판구이 장인','Master teppanyaki'],
'鰻魚專門店':['鳗鱼专门店','Eel specialty shop','うなぎ専門店','장어 전문점','Toko belut'],
'居酒屋分店':['居酒屋分店','Izakaya branch','居酒屋の支店','이자카야 분점','Cabang izakaya'],
'米其林餐廳':['米其林餐厅','Michelin restaurant','ミシュランの店','미슐랭 레스토랑','Restoran Michelin'],
'酒藏職人':['酒藏职人','Sake brewer','酒蔵の杜氏','양조 장인','Pembuat sake'],
'板前師傅':['板前师傅','Itamae chef','板前さん','이타마에 요리사','Koki itamae'],
'茶室茶師':['茶室茶师','Tea master','茶室の茶人','다실 차 명인','Master teh'],
'和菓子工房':['和菓子工房','Wagashi workshop','和菓子工房','화과자 공방','Bengkel wagashi'],
'築地漁獲':['筑地渔获','Tsukiji catch','築地の水揚げ','쓰키지 어획','Tangkapan Tsukiji'],
'駅弁專賣':['驿弁专卖','Ekiben shop','駅弁専門店','에키벤 전문점','Toko ekiben'],
'老舖暖簾':['老铺暖帘','Century-old noren shop','老舗ののれん','노포 노렌','Toko noren legendaris'],
'祭典攤販':['祭典摊贩','Festival stalls','祭りの屋台','축제 노점','Lapak festival'],
'商店街':['商店街','Shopping arcade','商店街','상점가','Arkade belanja'],
'美食特急列車':['美食特急列车','Gourmet express','グルメ特急','미식 특급열차','Kereta ekspres kuliner'],
'花見宴會':['花见宴会','Hanami banquet','花見の宴','하나미 연회','Pesta hanami'],
'溫泉旅館':['温泉旅馆','Hot spring inn','温泉旅館','온천 여관','Penginapan onsen'],
'神社供饌':['神社供馔','Shrine offerings','神社のお供え','신사 공양','Persembahan kuil'],
'漁船船隊':['渔船船队','Fishing fleet','漁船団','어선단','Armada nelayan'],
'稻田農場':['稻田农场','Rice paddy farm','田んぼの農場','논 농장','Sawah padi'],
'食品工廠':['食品工厂','Food factory','食品工場','식품 공장','Pabrik makanan'],
'太空廚房':['太空厨房','Space kitchen','宇宙キッチン','우주 주방','Dapur luar angkasa'],
'月面料亭':['月面料亭','Moon ryotei','月面料亭','달 료테이','Ryotei di bulan'],
'星海食堂':['星海食堂','Starry-sea diner','星海食堂','별바다 식당','Kedai lautan bintang'],
'龍宮料理':['龙宫料理','Dragon palace cuisine','竜宮料理','용궁 요리','Masakan istana naga'],
'時空居酒屋':['时空居酒屋','Time-warp izakaya','時空居酒屋','시공 이자카야','Izakaya lintas waktu'],
'神明的晚餐':['神明的晚餐','Dinner of the gods','神々の晩餐','신들의 만찬','Jamuan para dewa'],
'麵包':['面包','Bread','パン','빵','Roti'],
'可頌':['可颂','Croissant','クロワッサン','크루아상','Croissant'],
'法國麵包':['法国面包','Baguette','バゲット','바게트','Baguette'],
'蝴蝶脆餅':['蝴蝶脆饼','Pretzel','プレッツェル','프레첼','Pretzel'],
'鬆餅':['松饼','Pancakes','パンケーキ','팬케이크','Pancake'],
'起司':['奶酪','Cheese','チーズ','치즈','Keju'],
'薯條':['薯条','French fries','フライドポテト','감자튀김','Kentang goreng'],
'披薩':['披萨','Pizza','ピザ','피자','Pizza'],
'熱狗':['热狗','Hot dog','ホットドッグ','핫도그','Hot dog'],
'漢堡':['汉堡','Hamburger','ハンバーガー','햄버거','Hamburger'],
'塔可':['塔可','Taco','タコス','타코','Taco'],
'三明治':['三明治','Sandwich','サンドイッチ','샌드위치','Sandwich'],
'沙拉':['沙拉','Salad','サラダ','샐러드','Salad'],
'爆米花':['爆米花','Popcorn','ポップコーン','팝콘','Popcorn'],
'甜甜圈':['甜甜圈','Donut','ドーナツ','도넛','Donat'],
'餅乾':['饼干','Cookie','クッキー','쿠키','Kue kering'],
'糖果':['糖果','Candy','キャンディ','사탕','Permen'],
'棒棒糖':['棒棒糖','Lollipop','ペロペロキャンディ','롤리팝','Lolipop'],
'布丁':['布丁','Pudding','プリン','푸딩','Puding'],
'蜂蜜':['蜂蜜','Honey','はちみつ','꿀','Madu'],
'蘋果':['苹果','Apple','りんご','사과','Apel'],
'橘子':['橘子','Orange','みかん','귤','Jeruk'],
'香蕉':['香蕉','Banana','バナナ','바나나','Pisang'],
'西瓜':['西瓜','Watermelon','スイカ','수박','Semangka'],
'葡萄':['葡萄','Grapes','ぶどう','포도','Anggur'],
'草莓':['草莓','Strawberry','いちご','딸기','Stroberi'],
'水蜜桃':['水蜜桃','Peach','桃','복숭아','Persik'],
'櫻桃':['樱桃','Cherries','さくらんぼ','체리','Ceri'],
'鳳梨':['凤梨','Pineapple','パイナップル','파인애플','Nanas'],
'番茄':['番茄','Tomato','トマト','토마토','Tomat'],
'玉米':['玉米','Corn','とうもろこし','옥수수','Jagung'],
'紅蘿蔔':['胡萝卜','Carrot','にんじん','당근','Wortel'],
'義大利麵':['意大利面','Spaghetti','スパゲッティ','스파게티','Spageti'],
'墨西哥捲餅':['墨西哥卷饼','Burrito','ブリトー','부리토','Burrito'],
'貝果':['贝果','Bagel','ベーグル','베이글','Bagel'],
'烤馬鈴薯':['烤土豆','Baked potato','ベイクドポテト','구운 감자','Kentang panggang'],
'烤香菇':['烤香菇','Grilled shiitake','焼きしいたけ','구운 표고버섯','Jamur shiitake panggang'],
'花椰菜':['西兰花','Broccoli','ブロッコリー','브로콜리','Brokoli'],
'酪梨':['牛油果','Avocado','アボカド','아보카도','Alpukat'],
'芒果':['芒果','Mango','マンゴー','망고','Mangga'],
'奇異果':['猕猴桃','Kiwi','キウイ','키위','Kiwi'],
'辣椒':['辣椒','Chili pepper','唐辛子','고추','Cabai'],
'培根':['培根','Bacon','ベーコン','베이컨','Bacon'],
'牛奶':['牛奶','Milk','牛乳','우유','Susu'],
'咖啡':['咖啡','Coffee','コーヒー','커피','Kopi'],
'紅酒':['红酒','Red wine','赤ワイン','레드 와인','Anggur merah'],
'調酒':['鸡尾酒','Cocktail','カクテル','칵테일','Koktail'],
'熱帶飲料':['热带饮料','Tropical drink','トロピカルドリンク','트로피컬 음료','Minuman tropis'],
'乾杯啤酒':['干杯啤酒','Cheers beer','乾杯ビール','건배 맥주','Bir bersulang'],
'威士忌':['威士忌','Whisky','ウイスキー','위스키','Wiski'],
'杯子蛋糕':['纸杯蛋糕','Cupcake','カップケーキ','컵케이크','Cupcake'],
'生日蛋糕':['生日蛋糕','Birthday cake','バースデーケーキ','생일 케이크','Kue ulang tahun'],
'年份香檳':['年份香槟','Vintage champagne','ヴィンテージシャンパン','빈티지 샴페인','Sampanye vintage'],
'生蠔':['生蚝','Oyster','牡蠣','굴','Tiram'],
'月餅':['月饼','Mooncake','月餅','월병','Kue bulan'],
'幸運餅乾':['幸运饼干','Fortune cookie','フォーチュンクッキー','포춘 쿠키','Kue keberuntungan'],
'手工巧克力':['手工巧克力','Handmade chocolate','手作りチョコ','수제 초콜릿','Cokelat buatan tangan'],
'蘋果派':['苹果派','Apple pie','アップルパイ','애플 파이','Pai apel'],
'糖炒栗子':['糖炒栗子','Roasted chestnuts','焼き栗','군밤','Kastanye panggang'],
'椰子':['椰子','Coconut','ココナッツ','코코넛','Kelapa'],
'二十世紀梨':['二十世纪梨','Nijisseiki pear','二十世紀梨','20세기 배','Pir Nijisseiki'],
'青森蘋果':['青森苹果','Aomori apple','青森りんご','아오모리 사과','Apel Aomori'],
'白烏賊':['白乌贼','White squid','白イカ','흰오징어','Cumi putih'],
'帝王大蝦':['帝王大虾','King prawn','大海老','왕새우','Udang raja'],
'無人島食堂':['无人岛食堂','Desert island diner','無人島食堂','무인도 식당','Kedai pulau terpencil'],
'空中廚房':['空中厨房','Sky kitchen','空飛ぶキッチン','하늘 주방','Dapur langit'],
'展望台餐廳':['展望台餐厅','Observation deck restaurant','展望台レストラン','전망대 레스토랑','Restoran dek observasi'],
'火山岩燒烤場':['火山岩烧烤场','Volcano grill','火山岩グリル場','화산암 구이장','Panggangan gunung berapi'],
'冰河冷藏庫':['冰河冷藏库','Glacier cold storage','氷河の冷蔵庫','빙하 냉장고','Gudang es gletser'],
'深海養殖場':['深海养殖场','Deep-sea farm','深海養殖場','심해 양식장','Peternakan laut dalam'],
'城堡宴會廳':['城堡宴会厅','Castle banquet hall','城の宴会場','성 연회장','Aula pesta kastil'],
'土星環餐廳':['土星环餐厅','Saturn ring restaurant','土星の環レストラン','토성 고리 레스토랑','Restoran cincin Saturnus'],
'彗星外送':['彗星外送','Comet delivery','彗星デリバリー','혜성 배달','Pengantaran komet'],
'外星食材採購團':['外星食材采购团','Alien sourcing crew','宇宙人の仕入れ団','외계 식재료 구매단','Tim belanja alien'],
'時光料理人':['时光料理人','Time chef','時の料理人','시간의 요리사','Koki waktu'],
'彩虹食堂':['彩虹食堂','Rainbow diner','虹の食堂','무지개 식당','Kedai pelangi'],
'煙火大廚':['烟火大厨','Fireworks chef','花火の大料理人','불꽃 셰프','Koki kembang api'],
'預言者的菜單':['预言者的菜单',"Oracle's menu",'預言者のメニュー','예언자의 메뉴','Menu sang peramal'],
'宇宙美食聯盟':['宇宙美食联盟','Cosmic gourmet alliance','宇宙グルメ連盟','우주 미식 연맹','Aliansi kuliner kosmik'],
'擀麵棍':['擀面杖','Rolling pin','めん棒','밀대','Penggilas adonan'],
'茶壺':['茶壶','Teapot','急須','찻주전자','Teko'],
'餐盤組':['餐盘组','Dinnerware set','食器セット','식기 세트','Set peralatan makan'],
'電子秤':['电子秤','Kitchen scale','キッチンスケール','주방 저울','Timbangan dapur'],
'料理溫度計':['料理温度计','Cooking thermometer','調理用温度計','요리용 온도계','Termometer masak'],
'計時器':['计时器','Kitchen timer','キッチンタイマー','주방 타이머','Timer dapur'],
'隔熱手套':['隔热手套','Oven mitts','ミトン','오븐 장갑','Sarung tangan oven'],
'開罐器':['开罐器','Can opener','缶切り','캔 오프너','Pembuka kaleng'],
'調味噴瓶':['调味喷瓶','Seasoning sprayer','調味スプレー','양념 분무기','Semprotan bumbu'],
'急速冷凍櫃':['急速冷冻柜','Blast freezer','急速冷凍庫','급속 냉동고','Freezer cepat'],
'開瓶器':['开瓶器','Bottle opener','栓抜き','병따개','Pembuka botol'],
'炙燒噴槍':['炙烧喷枪','Culinary torch','炙りバーナー','토치','Obor masak'],
'專業廚房推車':['专业厨房推车',"Chef's cart",'業務用ワゴン','주방 카트','Kereta dorong chef'],
'工業級攪拌機':['工业级搅拌机','Industrial mixer','業務用ミキサー','산업용 믹서','Mixer industri'],
'衛星料理系統':['卫星料理系统','Satellite cooking system','衛星調理システム','위성 조리 시스템','Sistem masak satelit'],
'次元廚具':['次元厨具','Dimensional cookware','次元調理器具','차원 조리도구','Peralatan dimensi'],
'傳說':['传说','Legendary','伝説','전설','Legendaris'],
'普通':['普通','Common','ノーマル','일반','Biasa'],
'稀有':['稀有','Rare','レア','희귀','Langka']
};
Object.assign(D,{"飯糰協會":["饭团协会", "Onigiri guild", "おにぎり協会", "주먹밥 협회", "Serikat onigiri"],
"筷子工坊":["筷子工坊", "Chopstick workshop", "箸工房", "젓가락 공방", "Bengkel sumpit"],
"便當連鎖":["便当连锁", "Bento chain", "弁当チェーン", "도시락 체인", "Jaringan bento"],
"美食餐車隊":["美食餐车队", "Food truck fleet", "キッチンカー隊", "푸드트럭 부대", "Armada food truck"],
"24小時便利店":["24小时便利店", "24-hour konbini", "24時間コンビニ", "24시간 편의점", "Konbini 24 jam"],
"啤酒花園":["啤酒花园", "Beer garden", "ビアガーデン", "비어 가든", "Taman bir"],
"美食嘉年華":["美食嘉年华", "Food carnival", "グルメカーニバル", "푸드 카니발", "Karnaval kuliner"],
"高山牧場":["高山牧场", "Alpine ranch", "高原牧場", "고산 목장", "Peternakan pegunungan"],
"和牛牧場":["和牛牧场", "Wagyu ranch", "和牛牧場", "와규 목장", "Peternakan wagyu"],
"葡萄酒莊":["葡萄酒庄", "Winery", "ワイナリー", "와이너리", "Kebun anggur"],
"養蜂場":["养蜂场", "Apiary", "養蜂場", "양봉장", "Peternakan lebah"],
"起司工坊":["奶酪工坊", "Cheese atelier", "チーズ工房", "치즈 공방", "Bengkel keju"],
"麵包烘焙坊":["面包烘焙坊", "Bakery", "ベーカリー", "베이커리", "Toko roti"],
"巧克力工廠":["巧克力工厂", "Chocolate factory", "チョコレート工場", "초콜릿 공장", "Pabrik cokelat"],
"冰淇淋車隊":["冰淇淋车队", "Ice cream trucks", "アイスクリーム隊", "아이스크림 트럭대", "Armada es krim"],
"咖啡莊園":["咖啡庄园", "Coffee estate", "コーヒー農園", "커피 농장", "Perkebunan kopi"],
"抹茶茶園":["抹茶茶园", "Matcha plantation", "抹茶茶園", "말차 다원", "Kebun matcha"],
"龍蝦養殖場":["龙虾养殖场", "Lobster farm", "ロブスター養殖場", "랍스터 양식장", "Tambak lobster"],
"章魚漁場":["章鱼渔场", "Octopus grounds", "タコ漁場", "문어 어장", "Perairan gurita"],
"海灘燒烤派對":["海滩烧烤派对", "Beach BBQ party", "ビーチBBQパーティー", "해변 바비큐 파티", "Pesta BBQ pantai"],
"露營美食營地":["露营美食营地", "Camping cookout", "キャンプ飯", "캠핑 요리장", "Kemah kuliner"],
"蒸汽美食列車":["蒸汽美食列车", "Steam gourmet train", "SLグルメ列車", "증기 미식 열차", "Kereta uap kuliner"],
"頭等艙機上餐":["头等舱机上餐", "First-class in-flight meals", "ファーストクラス機内食", "퍼스트클래스 기내식", "Makanan kelas satu pesawat"],
"豪華郵輪自助餐":["豪华邮轮自助餐", "Luxury cruise buffet", "豪華客船ビュッフェ", "호화 크루즈 뷔페", "Prasmanan kapal pesiar"],
"摩天樓空中餐廳":["摩天楼空中餐厅", "Skyscraper sky restaurant", "摩天楼スカイレストラン", "마천루 스카이 레스토랑", "Restoran langit pencakar langit"],
"摩天輪餐車":["摩天轮餐车", "Ferris wheel diner", "観覧車ダイナー", "대관람차 식당", "Restoran bianglala"],
"美食殿堂":["美食殿堂", "Hall of gastronomy", "美食の殿堂", "미식의 전당", "Aula gastronomi"],
"美食節目製作":["美食节目制作", "Food TV studio", "グルメ番組スタジオ", "미식 방송 스튜디오", "Studio acara kuliner"],
"美食指南編輯部":["美食指南编辑部", "Gourmet guide editors", "グルメガイド編集部", "미식 가이드 편집부", "Redaksi panduan kuliner"],
"名廚學院":["名厨学院", "Chef academy", "料理学院", "요리 학원", "Akademi chef"],
"機器人料理軍團":["机器人料理军团", "Robot chef legion", "ロボット料理軍団", "로봇 요리 군단", "Legiun robot koki"],
"分子料理實驗室":["分子料理实验室", "Molecular lab", "分子ガストロノミー研究所", "분자 요리 연구소", "Lab gastronomi molekuler"],
"味覺研究所":["味觉研究所", "Taste institute", "味覚研究所", "미각 연구소", "Institut rasa"],
"美味基因工程":["美味基因工程", "Flavor gene lab", "美味遺伝子工学", "맛 유전자 공학", "Rekayasa gen rasa"],
"原子火鍋":["原子火锅", "Atomic hotpot", "原子ホットポット", "원자 훠궈", "Hotpot atom"],
"太陽能烤爐":["太阳能烤炉", "Solar grill", "太陽光グリル", "태양광 그릴", "Panggangan surya"],
"雷電炸物鍋":["雷电炸物锅", "Lightning fryer", "雷の揚げ鍋", "번개 튀김솥", "Penggorengan petir"],
"龍捲風翻炒":["龙卷风翻炒", "Tornado stir-fry", "竜巻炒め", "토네이도 볶음", "Tumis tornado"],
"沙漠綠洲餐廳":["沙漠绿洲餐厅", "Oasis restaurant", "オアシス食堂", "오아시스 식당", "Restoran oasis"],
"極地冰屋食堂":["极地冰屋食堂", "Polar igloo diner", "極地イグルー食堂", "극지 이글루 식당", "Restoran iglo kutub"],
"熱帶島嶼宴席":["热带岛屿宴席", "Tropical island feast", "南国アイランド宴", "열대 섬 연회", "Pesta pulau tropis"],
"富士山頂茶屋":["富士山顶茶屋", "Mt. Fuji teahouse", "富士山頂の茶屋", "후지산 정상 찻집", "Kedai teh puncak Fuji"],
"天守閣料亭":["天守阁料亭", "Castle keep ryotei", "天守閣料亭", "천수각 요정", "Ryotei menara kastil"],
"稻荷狐狸食堂":["稻荷狐狸食堂", "Inari fox diner", "お稲荷さん食堂", "이나리 여우 식당", "Warung rubah Inari"],
"神龍外賣":["神龙外卖", "Dragon delivery", "神龍デリバリー", "신룡 배달", "Pengantaran naga"],
"獨角獸甜點屋":["独角兽甜点屋", "Unicorn dessert shop", "ユニコーンスイーツ", "유니콘 디저트", "Toko dessert unicorn"],
"精靈食材採集隊":["精灵食材采集队", "Fairy foragers", "妖精の食材採集隊", "요정 채집대", "Peri pencari bahan"],
"魔法廚師塔":["魔法厨师塔", "Wizard chef tower", "魔法料理人の塔", "마법 요리사의 탑", "Menara koki sihir"],
"魔法調味工坊":["魔法调味工坊", "Magic seasoning workshop", "魔法調味料工房", "마법 양념 공방", "Bengkel bumbu sihir"],
"月兔搗麻糬":["月兔捣麻糬", "Moon rabbit mochi", "月うさぎの餅つき", "달토끼 떡방아", "Mochi kelinci bulan"],
"太陽神御膳":["太阳神御膳", "Sun god's feast", "太陽神の御膳", "태양신의 수라상", "Hidangan dewa matahari"],
"銀河美食帝國":["银河美食帝国", "Galactic food empire", "銀河グルメ帝国", "은하 미식 제국", "Kekaisaran kuliner galaksi"],
"黑洞吃到飽":["黑洞吃到饱", "Black hole buffet", "ブラックホール食べ放題", "블랙홀 뷔페", "Prasmanan lubang hitam"],
"無限次元食堂":["无限次元食堂", "Infinite dimension diner", "無限次元食堂", "무한 차원 식당", "Restoran dimensi tak terbatas"],
"萬物皆可成金":["万物皆可成金", "Everything turns to gold", "すべてを黄金に", "모든 것이 황금으로", "Segalanya jadi emas"],
"烤肉叉":["烤肉叉", "Skewer", "串", "꼬치", "Tusuk sate"],
"外帶餐盒機":["外带餐盒机", "Takeout packer", "テイクアウト機", "포장 용기기", "Mesin kotak bawa pulang"],
"奶油刀":["奶油刀", "Butter knife", "バターナイフ", "버터 나이프", "Pisau mentega"],
"銀湯勺":["银汤勺", "Silver ladle", "銀のお玉", "은 국자", "Sendok sup perak"],
"不沾平底鍋":["不粘平底锅", "Non-stick pan", "フライパン", "논스틱 팬", "Wajan antilengket"],
"火鍋組":["火锅组", "Hotpot set", "鍋セット", "훠궈 세트", "Set hotpot"],
"砂鍋":["砂锅", "Clay pot", "土鍋", "뚝배기", "Periuk tanah"],
"炭火烤架":["炭火烤架", "Charcoal grill", "炭火グリル", "숯불 그릴", "Panggangan arang"],
"窯烤爐":["窑烤炉", "Stone oven", "石窯", "화덕", "Oven batu"],
"副廚搭檔":["副厨搭档", "Sous-chef partner", "スーシェフ", "부주방장", "Wakil koki"],
"銀質餐具組":["银质餐具组", "Silver cutlery", "銀食器セット", "은 식기 세트", "Alat makan perak"],
"古董茶器":["古董茶器", "Antique tea set", "骨董の茶器", "골동 다기", "Perangkat teh antik"],
"百年醃漬缸":["百年腌渍缸", "Century pickling jar", "百年漬け壺", "백년 절임 항아리", "Guci acar seabad"],
"黃金鹽罐":["黄金盐罐", "Golden salt shaker", "黄金の塩壺", "황금 소금통", "Garam emas"],
"魔王辣椒研磨器":["魔王辣椒研磨器", "Demon chili grinder", "魔王唐辛子ミル", "마왕 고추 분쇄기", "Penggiling cabai iblis"],
"水晶火候球":["水晶火候球", "Crystal heat orb", "火加減の水晶玉", "불조절 수정구", "Bola kristal api"],
"電磁加速爐":["电磁加速炉", "Electromagnetic stove", "電磁加速コンロ", "전자기 가속로", "Kompor elektromagnetik"],
"磁力攪拌棒":["磁力搅拌棒", "Magnetic stirrer", "磁力かくはん棒", "자력 교반기", "Pengaduk magnet"],
"遠望選材鏡":["远望选材镜", "Ingredient telescope", "食材望遠鏡", "식재료 망원경", "Teleskop bahan"],
"慧眼調味秤":["慧眼调味秤", "Wise-eye scale", "慧眼の調味秤", "혜안 저울", "Timbangan mata bijak"],
"魔法鍋鏟":["魔法锅铲", "Magic spatula", "魔法のフライ返し", "마법 뒤집개", "Spatula sihir"],
"傳說菜刀":["传说菜刀", "Legendary knife", "伝説の包丁", "전설의 식칼", "Pisau legendaris"],
"不滅鐵板":["不灭铁板", "Eternal griddle", "不滅の鉄板", "불멸의 철판", "Griddle abadi"],
"龍息噴火槍":["龙息喷火枪", "Dragon-breath torch", "竜の息バーナー", "용의 숨결 토치", "Obor napas naga"],
"火山熔岩灶":["火山熔岩灶", "Lava stove", "溶岩かまど", "용암 화로", "Tungku lava"],
"時間加速鍋":["时间加速锅", "Time-warp pot", "時間加速鍋", "시간 가속 냄비", "Panci percepat waktu"],
"流星料理棒":["流星料理棒", "Meteor whisk", "流星の泡立て器", "유성 거품기", "Pengocok meteor"],
"行星級大鍋":["行星级大锅", "Planet-size cauldron", "惑星級の大鍋", "행성급 가마솥", "Kuali sebesar planet"],
"恆星烤箱":["恒星烤箱", "Star oven", "恒星オーブン", "항성 오븐", "Oven bintang"],
"黑洞吸塵廚房":["黑洞吸尘厨房", "Black hole kitchen", "ブラックホール厨房", "블랙홀 주방", "Dapur lubang hitam"],
"時光倒流料理機":["时光倒流料理机", "Time-reverse cooker", "時間逆行調理機", "시간 역행 조리기", "Pemasak putar balik waktu"],
"萬能神級廚具":["万能神级厨具", "Omni god-tier tool", "万能神級調理器具", "만능 신급 조리도구", "Alat dewa serbaguna"]});
for(const k in D)D[k].forEach((v,i)=>{const t=I18N[L[i]]=I18N[L[i]]||{};if(!(k in t))t[k]=v});
})();
