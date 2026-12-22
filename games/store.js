// 遊戲：喵喵便利商店（經營模擬：訂貨→進貨→上架→客人購買→營收擴店）
// 玩法核心參考便利商店經營遊戲，素材全原創；貓用小窩像素貓（自己的貓當店員穿帽子服飾、對方貓與其他貓當客人）。
// 存檔 game="store"（小窩共用一間店）；貓幣獎勵寫進 pet.coins（每日上限）。
(function(){
const PROD = [ // 毛利約四成：賣得動但要慢慢存錢升級，不能掛著暴富
  { id:"milk",  n:"鮮奶",     e:"🥛", cost:8,  price:13, lv:1 },
  { id:"bread", n:"菠蘿麵包", e:"🍞", cost:9,  price:15, lv:1 },
  { id:"onigiri",n:"鮭魚飯糰",e:"🍙", cost:12, price:20, lv:1 },
  { id:"drink", n:"氣泡飲",   e:"🥤", cost:11, price:18, lv:2 },
  { id:"pudding",n:"布丁",    e:"🍮", cost:15, price:25, lv:2 },
  { id:"fishcan",n:"鮪魚罐罐",e:"🐟", cost:19, price:32, lv:3 },
  { id:"cake",  n:"草莓蛋糕", e:"🍰", cost:26, price:42, lv:4 },
  { id:"coffee",n:"貓掌咖啡", e:"☕", cost:23, price:38, lv:5 },
  // 爆米花（布置爆米花機後在訂貨頁訂貨，進倉庫再上架到機器；不自動生產，客人到機器前挑口味）
  { id:"popbutter",  n:"奶油爆米花", e:"🍿", col:"#f6c453", cost:8,  price:22, lv:1, machine:true, taste:"原味" },
  { id:"popcaramel", n:"焦糖爆米花", e:"🍯", col:"#c47b2a", cost:10, price:28, lv:1, machine:true, taste:"甜" },
  { id:"popberry",   n:"草莓爆米花", e:"🍓", col:"#f78fb0", cost:11, price:30, lv:1, machine:true, taste:"甜" },
  { id:"popsalt",    n:"海鹽爆米花", e:"🧂", col:"#eef4f8", cost:8,  price:22, lv:1, machine:true, taste:"鹹" },
  { id:"popcheese",  n:"起司爆米花", e:"🧀", col:"#ff9f2e", cost:11, price:30, lv:1, machine:true, taste:"鹹" },
  { id:"popseaweed", n:"海苔爆米花", e:"🌿", col:"#3f9e5f", cost:10, price:28, lv:1, machine:true, taste:"鹹" },
  // 節日限定商品（只在對應月份能訂貨，售價較高；過季後倉庫/貨架剩的還能賣完）
  { id:"xmascookie",n:"聖誕薑餅", e:"🍪", cost:14, price:26, lv:1, season:[12] },
  { id:"sakuramochi",n:"櫻花麻糬", e:"🌸", cost:15, price:28, lv:1, season:[3,4] },
  { id:"summersoda",n:"夏日彈珠汽水", e:"🫧", cost:13, price:24, lv:1, season:[7,8] },
  { id:"halloweencandy",n:"萬聖節糖果", e:"🍬", cost:12, price:23, lv:1, season:[10] },
  // 商品研發配方解鎖的新商品（毛利比一般商品好一點，是中後期目標）
  { id:"matcha", n:"抹茶拿鐵", e:"🍵", cost:20, price:36, lv:2, recipe:"matcha" },
  { id:"caramel",n:"焦糖布丁塔", e:"🍮", cost:24, price:44, lv:2, recipe:"caramel" },
  { id:"seaonigiri",n:"豪華海鮮飯糰", e:"🍙", cost:28, price:50, lv:3, recipe:"seaonigiri" },
  { id:"cheesecake",n:"重乳酪蛋糕", e:"🧀", cost:34, price:60, lv:3, recipe:"cheesecake" },
];
const RECIPES = [
  { id:"matcha", prod:"matcha", cost:4000, desc:"研發抹茶拿鐵配方，冷藏櫃販售" },
  { id:"caramel", prod:"caramel", cost:6000, desc:"研發焦糖布丁塔配方，冰品櫃販售" },
  { id:"seaonigiri", prod:"seaonigiri", cost:10000, desc:"研發豪華海鮮飯糰配方，零食貨架販售" },
  { id:"cheesecake", prod:"cheesecake", cost:16000, desc:"研發重乳酪蛋糕配方，麵包玻璃櫃販售" },
];
const RBY = Object.fromEntries(RECIPES.map(r=>[r.id,r]));
// 每日任務（每天重置；獎勵約舊版 3 倍，全做完 $1,400，幫前期存擴店錢、後期也不至於暴富）
const DAILY_TASKS = [
  { id:"serve", n:"服務 10 位客人", goal:10, reward:350 },
  { id:"earn", n:"今日營收達 $500", goal:500, reward:450 },
  { id:"restock", n:"補貨上架 20 件", goal:20, reward:300 },
  { id:"order", n:"訂貨 30 件", goal:30, reward:300 },
];
// 成就里程碑（達成後手動領取，獎勵貓幣；每項只領一次；依類別分組顯示）
const ACH_CATS = [
  { id:"serve", n:"服務客人", e:"🙋" },
  { id:"earn", n:"累計營收", e:"💰" },
  { id:"shop", n:"店面擴充", e:"🏪" },
  { id:"staff", n:"店員夥伴", e:"🐱" },
  { id:"regular", n:"熟客關係", e:"❤️" },
  { id:"recipe", n:"商品研發", e:"🧪" },
];
const ACHS = [
  { id:"serve100", cat:"serve", n:"服務 100 位客人", metric:"served", goal:100, coins:60 },
  { id:"serve500", cat:"serve", n:"服務 500 位客人", metric:"served", goal:500, coins:150 },
  { id:"serve2000", cat:"serve", n:"服務 2000 位客人", metric:"served", goal:2000, coins:300 },
  { id:"total10k", cat:"earn", n:"累計營收 $10,000", metric:"total", goal:10000, coins:100 },
  { id:"total100k", cat:"earn", n:"累計營收 $100,000", metric:"total", goal:100000, coins:300 },
  { id:"lv3", cat:"shop", n:"店面擴充到 Lv3", metric:"lv", goal:3, coins:100 },
  { id:"lv5", cat:"shop", n:"店面擴充到 Lv5", metric:"lv", goal:5, coins:300 },
  { id:"staff2", cat:"staff", n:"雇用小雪與花花", metric:"staff", goal:2, coins:150 },
  { id:"reg4", cat:"regular", n:"完成 4 位熟客任務", metric:"regDone", goal:4, coins:250 },
  { id:"recipe4", cat:"recipe", n:"研發全部 4 種配方", metric:"recipes", goal:4, coins:250 },
];
const achMetric = (st,m) => m==="staff" ? ((st.staffHire&&st.staffHire.snow?1:0)+(st.staffHire&&st.staffHire.flower?1:0))
  : m==="regDone" ? REGULARS.filter(r=>st.regDone&&st.regDone[r.id]).length
  : m==="recipes" ? RECIPES.filter(r=>st.recipes&&st.recipes[r.id]).length
  : Math.max(0, Math.floor(+st[m]||0));
const staffUpCost = lv => [0,3000,7000,14000,24000][lv] || 0; // 店員 Lv1→5 升級費，越來越貴
// 店面招牌樣式（購買解鎖，店名免費改）
const SIGN_STYLES = [
  { id:"pink", n:"櫻花粉", e:"🌸", cost:0, bg:"linear-gradient(90deg,#f78fb0,#f9a8c0)", c1:"#f78fb0", c2:"#f9a8c0", fg:"#fff" },
  { id:"mint", n:"薄荷綠", e:"🌿", cost:1000, bg:"linear-gradient(90deg,#3fb8a8,#7fd8c8)", c1:"#3fb8a8", c2:"#7fd8c8", fg:"#fff" },
  { id:"sky", n:"天空藍", e:"☁️", cost:1000, bg:"linear-gradient(90deg,#5aa5eb,#9fd0ff)", c1:"#5aa5eb", c2:"#9fd0ff", fg:"#fff" },
  { id:"honey", n:"蜂蜜黃", e:"🍯", cost:2000, bg:"linear-gradient(90deg,#ffb703,#ffd166)", c1:"#ffb703", c2:"#ffd166", fg:"#5a3b00" },
  { id:"grape", n:"葡萄紫", e:"🍇", cost:3000, bg:"linear-gradient(90deg,#7a4fd0,#b388eb)", c1:"#7a4fd0", c2:"#b388eb", fg:"#fff" },
  { id:"gold", n:"黑金高級", e:"✨", cost:8000, bg:"linear-gradient(90deg,#2b2b2b,#5a4a2a)", c1:"#2b2b2b", c2:"#5a4a2a", fg:"#ffd45c" },
];
const SIGNBY = Object.fromEntries(SIGN_STYLES.map(x=>[x.id,x]));
const dayKeyOf = ts => { const d=new Date(ts); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); };
const REG_ORDER_DAILY_LIMIT = 3; // 熟客專屬訂單：整個小窩每天最多完成 3 張，防止反覆生成刷錢
const weekKeyOf = ts => { const d=new Date(ts); d.setHours(0,0,0,0); d.setDate(d.getDate()-((d.getDay()+6)%7)); return dayKeyOf(d.getTime()); }; // 週一為一週開始
function dailyOf(st, at){ // 每日狀態：跨日自動重置任務進度（簽到/連續天數保留）
  const today = dayKeyOf(at||Date.now());
  if(!st.daily || typeof st.daily!=="object") st.daily = {};
  const d = st.daily;
  if(d.day !== today){ d.day = today; d.prog = { serve:0, earn:0, restock:0, order:0 }; d.claimed = {}; d.regOrders = 0; }
  if(!d.prog || typeof d.prog!=="object") d.prog = { serve:0, earn:0, restock:0, order:0 };
  if(!d.claimed || typeof d.claimed!=="object") d.claimed = {};
  d.regOrders = Math.min(REG_ORDER_DAILY_LIMIT, Math.max(0, Math.floor(+d.regOrders||0))); // 今日已完成熟客專屬訂單（共用計數）
  d.streak = Math.max(0, Math.floor(+d.streak||0)); delete d.delivery; // 外送已移除，舊計數清掉
  d.signDay = typeof d.signDay==="string" ? d.signDay : "";
  return d;
}
function eventOf(st, at){ // 週末營收大賽：以週一為一週，跨週重置分數與領獎
  const wk = weekKeyOf(at||Date.now());
  if(!st.event || typeof st.event!=="object" || st.event.week !== wk) st.event = { week:wk, score:0, claimed:{} };
  if(!st.event.claimed || typeof st.event.claimed!=="object") st.event.claimed = {};
  st.event.score = Math.max(0, Math.floor(+st.event.score||0));
  return st.event;
}
// ----------銷售報表紀錄----------
// s.sales = { days:{ "2026-12-14":{earn,served,items:{商品:數量}} }, soldN:{商品:累計售出}, soldEarn:{商品:累計營收} }
// 只在操作式同步的結帳/熟客交單/離線營收裡記錄，ops 去重保證兩人同時操作也只算一次；保留最近 30 天。
const dayKeyParse = k => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(k||"")); return m ? new Date(+m[1],+m[2]-1,+m[3]).getTime() : 0; };
function salesOf(st){
  if(!st.sales || typeof st.sales!=="object") st.sales = {};
  const sa = st.sales;
  if(!sa.days || typeof sa.days!=="object") sa.days = {};
  if(!sa.soldN || typeof sa.soldN!=="object") sa.soldN = {};
  if(!sa.soldEarn || typeof sa.soldEarn!=="object") sa.soldEarn = {};
  return sa;
}
function recordSale(st, at, earn, prod, n, served){
  const sa = salesOf(st), key = dayKeyOf(at||Date.now());
  const d = sa.days[key] && typeof sa.days[key]==="object" ? sa.days[key] : (sa.days[key] = { earn:0, served:0, items:{} });
  if(!d.items || typeof d.items!=="object") d.items = {};
  const e = Math.max(0, Math.floor(+earn||0)), cnt = Math.max(0, Math.floor(+n||0));
  d.earn = Math.min(99999999, Math.max(0,Math.floor(+d.earn||0))+e);
  if(cnt>0 && prod && PBY[prod]){
    d.served = Math.min(9999999, Math.max(0,Math.floor(+d.served||0))+Math.max(0,Math.floor(+served||0))); // 只有客人結帳算服務客人，交單/離線不算
    d.items[prod] = Math.min(9999999, Math.max(0,Math.floor(+d.items[prod]||0))+cnt);
    sa.soldN[prod] = Math.min(9999999, Math.max(0,Math.floor(+sa.soldN[prod]||0))+cnt);
    sa.soldEarn[prod] = Math.min(99999999, Math.max(0,Math.floor(+sa.soldEarn[prod]||0))+e);
  }
  const keys = Object.keys(sa.days).filter(k=>dayKeyParse(k)).sort((a,b)=>dayKeyParse(a)-dayKeyParse(b));
  keys.slice(0, Math.max(0, keys.length-30)).forEach(k=>delete sa.days[k]); // 只留最近 30 天，存檔不膨脹
}
const EVENT_TIERS = [ { id:"t1", goal:1000, reward:300, coins:0 }, { id:"t2", goal:3000, reward:800, coins:10 }, { id:"t3", goal:6000, reward:2000, coins:30 } ];
const PBY = Object.fromEntries(PROD.map(p=>[p.id,p]));
const EXPAND = [0, 3000, 9000, 22000, 50000];         // 擴店費用越來越貴（index=目前lv，用 EXPAND[lv] 升下一級）
const GUEST_CAPS = [6, 8, 10, 12, 14];                // 同時在店客人上限依擴充等級：Lv1 6 位 → Lv5 14 位（客人太多回報後調降，仍比最初 5→13 多）
const guestCapOf = st => GUEST_CAPS[Math.min(5, Math.max(1, Math.floor(+st.lv||1)))-1];
const petSnap = c => (c && typeof c==="object" && c.color) ? { name:String(c.name||"駐店貓").replace(/[<>]/g,"").slice(0,20), color:String(c.color).slice(0,40), born:+c.born||0 } : null;
const petKey = c => c && +c.born ? "b"+(+c.born) : String(c&&c.name||"")+"|"+String(c&&c.color||"");
const normPetCats = list => { const seen=new Set(), out=[]; (Array.isArray(list)?list:[]).forEach(c=>{ const x=petSnap(c); if(x && !seen.has(petKey(x))){ seen.add(petKey(x)); out.push(x); } }); return out.slice(0,60); };
// 兩位可雇用店員（分工，不再有通用自動店員）：小雪自動上架、花花自動結帳；售價故意貴，是中後期目標
const STAFF_DEFS = [
  { id:"snow",   cat:"white",  n:"小雪", cost:8000,  desc:"去東側卸貨區收貨＋自動上架：倉庫有貨就幫你補上貨架" },
  { id:"flower", cat:"calico", n:"花花", cost:18000, desc:"自動結帳：客人走到收銀檯前就幫你結帳" },
];
const DECO = [
  { id:"sign",  n:"霓虹招牌", e:"🪧", cost:2500,  desc:"客人來得更快" },
  { id:"plant", n:"門口盆栽", e:"🪴", cost:4500,  desc:"客人耐心變好" },
  { id:"music", n:"店內音樂", e:"🎵", cost:9000,  desc:"小費變多" },
  { id:"neon",  n:"彩虹燈條", e:"🌈", cost:18000, desc:"狂熱更常來" },
];
const REGULARS = [
  { id:"r1", n:"奶茶阿姨", cat:"milktea", want:"milk",    goal:8,  reward:200 },
  { id:"r2", n:"飯糰控阿橘",cat:"orange", want:"onigiri", goal:12, reward:400 },
  { id:"r3", n:"布丁公主", cat:"pink",   want:"pudding", goal:15, reward:800 },
  { id:"r4", n:"夜貓咖啡控",cat:"black", want:"coffee",  goal:18, reward:1600 },
];
const GUEST_CATS = ["orange","white","calico","black","gray","cow","siamese","tabby","milktea","blue","pink","star","pj"];
const LETTERS = ["M","E","O","W"];

// ----------自由布置：家具目錄（高清插畫風 SVG，與範例圖同色系）----------
const FURN = [
  { type:"shelf",   n:"零食貨架", cost:800, w:30 },
  { type:"fridge",  n:"飲料冷藏櫃", cost:1500, w:26 },
  { type:"bakery",  n:"麵包玻璃櫃", cost:1800, w:34 },
  { type:"ice",     n:"冰品櫃",   cost:1300, w:30 },
  { type:"coffee",  n:"咖啡機台", cost:2000, w:26 },
  { type:"counter", n:"收銀台", cost:1200, w:34 },
  { type:"plant",   n:"盆栽",     cost:400, w:16 },
  { type:"table",   n:"休閒桌椅", cost:1000, w:28 },
  { type:"rug",     n:"貓掌地毯", cost:500, w:36 },
  { type:"xmastree",n:"聖誕樹",   cost:1200, w:22 },
  { type:"aquarium",n:"魚缸",   cost:1800, w:34 },
  { type:"gacha",   n:"扭蛋機",   cost:2000, w:24 },
  { type:"claw",    n:"夾娃娃機", cost:3000, w:28 },
  { type:"fireplace",n:"暖爐",    cost:1600, w:34 },
  { type:"wishing", n:"許願池",   cost:2800, w:36 },
  { type:"popcorn", n:"爆米花機", cost:2400, w:28 },
];
const FIXED_DECOR = ["plant"]; // 只有盆栽不進風格主題包（盆栽換款式）；其餘所有家具含爆米花機與裝飾都能套 B–L 風格
const isFixedDecor = t => FIXED_DECOR.includes(t);
const DECOR_INFO = { xmastree:["🎄","聖誕造型","彩球、燈串、星星和禮物盒"], aquarium:["🐠","水族造型","彩色魚、水草、城堡和寶箱"], gacha:["🎰","扭蛋造型","透明圓頂、彩色扭蛋和燈泡圈"], claw:["🧸","娃娃機造型","貓咪娃娃、抓爪和跑馬燈"], fireplace:["🔥","暖爐造型","磚造爐身、火焰、花環和聖誕襪"], wishing:["⛲","許願池造型","石造水池、貓咪雕像、燈籠和金幣"], popcorn:["🍿","聖誕 E 造型","已套用 E 聖誕紅綠花圈（雪頂、花環、拐杖糖柱）；布置時可換 A 經典紅金、B–L、日式和風或科技未來任一風格。在訂貨頁訂奶油／焦糖／草莓（甜）與海鹽／起司／海苔（鹹）爆米花，進倉庫後上架到機器製作 1 分鐘（小雪會自動上架），爆好後客人才會到機器前買"] };
const FBY = Object.fromEntries(FURN.map(f=>[f.type,f]));
const SHELF_TYPES = ["shelf","fridge","bakery","ice","coffee","popcorn"];
const SHELF_PROD = { shelf:["onigiri","fishcan","xmascookie","halloweencandy","seaonigiri"], fridge:["milk","drink","summersoda","matcha"], bakery:["bread","cake","sakuramochi","cheesecake"], ice:["pudding","caramel"], coffee:["coffee"], popcorn:["popbutter","popcaramel","popberry","popsalt","popcheese","popseaweed"] }; // 每種貨架賣的商品（爆米花機賣訂貨來的爆米花）
const capOf = s => 8 + (s.lv-1)*4; // 貨架容量依「店面擴充等級」s.lv：Lv1 8 → Lv5 24（每座獨立）
const mainLvOf = s => Math.floor(Math.max(0,+s.served||0)/100)+1; // 主等級依經驗（累計服務客人，每 100 位升 1 級），與店面擴充等級分開
const mainLvReward = lv => ({ money:Math.min(5000, 300+lv*200), coins:Math.min(200, 20+lv*10) }); // 主等級每升 1 級獎勵：Lv2 $700+40貓幣、Lv5 $1,300+70、Lv10 $2,300+120，越高越多有上限
function mainLvRewardSum(fromLv, toLv){ let money=0, coins=0; for(let lv=Math.max(2,fromLv+1); lv<=toLv; lv++){ const r=mainLvReward(lv); money+=r.money; coins+=r.coins; } return { money, coins }; }
// 結算尚未領的主等級獎勵（mainLvRewarded 記已領到哪一級）：在伺服器存檔上套用，兩人同時升級/進店也只領一次；舊存檔沒領過的級數一次補齊
function grantMainLvRewards(st, opId){
  const cur = mainLvOf(st), from = Math.min(99999, Math.max(1, Math.floor(+st.mainLvRewarded||1)));
  if(cur<=from) return null;
  const r = mainLvRewardSum(from, cur);
  st.mainLvRewarded = cur;
  st.money = Math.min(STORE_CAP.money, st.money+r.money);
  if(r.coins>0){ if(st.coinGrant && st.coinGrant.id===opId) st.coinGrant.n += r.coins; // 同一筆結帳的貓幣合併，不互相覆蓋
    else st.coinGrant = { id:opId, n:r.coins }; }
  return { ...r, lv:cur };
}
// ----------每座貨架獨立庫存----------
// s.shelfStock = { [家具id]: { [商品id]: 數量 } }，每座貨架各自庫存/補貨/被客人拿。
// s.shelf 保留為各商品合計（訂貨頁/圖鑑/後台/舊版相容），由 syncShelfTotals 從 shelfStock 重算。
const shelfItems = (st, prod) => (st.layout||[]).filter(i=>SHELF_PROD[i.type] && (!prod || SHELF_PROD[i.type].includes(prod)));
const stockOf = (st, itemId, prod) => (st.shelfStock && st.shelfStock[itemId] && +st.shelfStock[itemId][prod]) || 0;
const totalShelf = (st, prod) => shelfItems(st, prod).reduce((a,i)=>a+stockOf(st,i.id,prod),0);
// 爆米花補貨上架後要製作 1 分鐘才可賣：製作中批次獨立存 popCook，不進 shelfStock，客人買不到
const POP_COOK_MS = 60000;
const popCookList = st => Array.isArray(st.popCook) ? st.popCook : [];
const popCookingOf = (st,itemId,prod) => popCookList(st).filter(b=>b.itemId===itemId && (!prod || b.prod===prod)).reduce((a,b)=>a+(+b.n||0),0);
const popCookTotal = (st,prod) => popCookList(st).filter(b=>!prod || b.prod===prod).reduce((a,b)=>a+(+b.n||0),0);
const popCookLeftSec = (st,itemId,prod,now) => { const bs=popCookList(st).filter(b=>b.itemId===itemId && (!prod||b.prod===prod));
  return bs.length ? Math.max(0, Math.ceil((Math.min(...bs.map(b=>+b.readyAt||0))-(now||Date.now()))/1000)) : 0; };
function syncShelfTotals(st){ st.shelf = {}; PROD.forEach(p=>{ st.shelf[p.id] = totalShelf(st,p.id); }); }
function ensureShelfStock(st){
  if(!st.storage || typeof st.storage!=="object") st.storage = {};
  PROD.forEach(p=>{ st.storage[p.id] = Math.min(9999, Math.max(0, Math.floor(+st.storage[p.id]||0))); });
  const cap = capOf(st), has = !!(st.shelfStock && typeof st.shelfStock==="object" && !Array.isArray(st.shelfStock));
  const oldTotals = (st.shelf && typeof st.shelf==="object") ? { ...st.shelf } : null;
  if(!has) st.shelfStock = {};
  const toStorage = (prod,n)=>{ if(n>0) st.storage[prod] = Math.min(9999, st.storage[prod]+n); };
  const ids = new Set(shelfItems(st).map(i=>i.id));
  Object.keys(st.shelfStock).forEach(id=>{
    const bag = st.shelfStock[id];
    if(!ids.has(id) || !bag || typeof bag!=="object"){ // 貨架已被移除：上面剩的貨回倉庫，不消失
      if(bag && typeof bag==="object") PROD.forEach(p=>toStorage(p.id, Math.max(0,Math.floor(+bag[p.id]||0))));
      delete st.shelfStock[id]; }
  });
  shelfItems(st).forEach(i=>{
    if(!st.shelfStock[i.id] || typeof st.shelfStock[i.id]!=="object") st.shelfStock[i.id] = {};
    const bag = st.shelfStock[i.id];
    Object.keys(bag).forEach(pid=>{ if(!SHELF_PROD[i.type].includes(pid)){ toStorage(pid, Math.max(0,Math.floor(+bag[pid]||0))); delete bag[pid]; } });
    SHELF_PROD[i.type].forEach(pid=>{ bag[pid] = Math.min(cap, Math.max(0, Math.floor(+bag[pid]||0))); });
  });
  // 舊存檔遷移（還沒有 shelfStock）：全域庫存先放第一座對應貨架、放不下依序放下一座，再放不下回倉庫。
  // 已有 shelfStock 但合計與 s.shelf 對不上（舊版客戶端/舊後台只改了合計）：差額套回各貨架，不遺失也不重複。
  if(oldTotals) PROD.forEach(p=>{
    let delta = Math.max(0, Math.floor(+oldTotals[p.id]||0)) - (has ? totalShelf(st,p.id) : 0);
    if(delta>0){ for(const i of shelfItems(st,p.id)){ if(delta<=0) break;
        const put = Math.min(cap-stockOf(st,i.id,p.id), delta); st.shelfStock[i.id][p.id]+=put; delta-=put; }
      toStorage(p.id, delta); }
    else if(delta<0){ for(const i of shelfItems(st,p.id)){ if(delta>=0) break;
        const take = Math.min(stockOf(st,i.id,p.id), -delta); st.shelfStock[i.id][p.id]-=take; delta+=take; } }
  });
  syncShelfTotals(st);
}
// ----------風格主題包（換造型不是只換色；單件購買解鎖，也可一次買整套較優惠；每件家具、地板、牆壁分開換）----------
// cost = 整套主題包價（所有家具＋地板＋牆壁全解鎖；盆栽不進主題包，改不同樣子的盆栽款式）；單件價 = 整套/件數再加四成取整百，單件買齊比整套貴，整套明顯優惠。
// 已單件買過幾件再補整套，只收整套價扣掉已付單件的錢（總花費不超過整套價）。
const FURN_STYLES = [
  { id:"classic",    n:"A 經典紅金", e:"🍿", cost:0,     desc:"原本的樣子（爆米花機 A 經典電影院紅金）" },
  { id:"popretro",   n:"C 復古美式藍白", e:"🇺🇸", cost:5000, desc:"藍白遮棚＋紅白條紋＋復古招牌（無輪子）" },
  { id:"popjapan",   n:"D 日式木質暖簾", e:"🏮", cost:4000, desc:"木質機身＋暖簾＋燈籠" },
  { id:"xmas",       n:"E 聖誕紅綠花圈", e:"🎄", cost:5000, desc:"紅綠金＋雪屋頂花環拐杖糖柱＋深木地板紅地毯＋奶油牆花環燈串" },
  { id:"sakura",     n:"F 櫻花粉白", e:"🌸", cost:5000,  desc:"粉白機身＋櫻花花瓣＋櫻花燈串" },
  { id:"blackgold",  n:"G 黑金高級", e:"👑", cost:8000,  desc:"黑金機身＋金色徽章＋皇冠頂飾" },
  { id:"mint",       n:"H 薄荷綠清新", e:"🌿", cost:4000, desc:"薄荷綠機身＋白遮棚＋清新葉飾" },
  { id:"galaxy",     n:"I 宇宙星空", e:"🌌", cost:8000,  desc:"深藍紫機身＋星星月亮＋星雲燈" },
  { id:"strawberry", n:"J 草莓甜點", e:"🍓", cost:5000,  desc:"草莓粉機身＋草莓徽章＋奶油邊" },
  { id:"cabin",      n:"L 暖爐木屋", e:"🪵", cost:5000,  desc:"深棕木屋＋吊燈＋木紋邊" },
  { id:"japanese",   n:"日式和風", e:"⛩️", cost:4000,  desc:"鳥居暖簾＋榻榻米地板＋障子牆（原有風格保留）" },
  { id:"tech",       n:"科技未來", e:"🛸", cost:8000,  desc:"LED 金屬＋發光格地板＋深色光牆（原有風格保留）" },
];
const STYLE_REMOVED_MAP = { nordic:"mint", retro:"popretro", industrial:"blackgold", popcat:"sakura", poptech:"tech" }; // 移除北歐/舊復古/工業/B貓掌粉紅/K科技銀白藍：已買/已套用轉對應款（貓掌→F櫻花、K→科技未來）；日式和風、科技未來保留
const SBY = Object.fromEntries(FURN_STYLES.map(x=>[x.id,x]));
const STYLE_ITEMS = [...FURN.filter(f=>!isFixedDecor(f.type)).map(f=>f.type), "floor", "wall"]; // 主題包：所有家具（盆栽除外）＋地板＋牆壁
const STYLE_ITEM_N = { ...Object.fromEntries(FURN.map(f=>[f.type,f.n])), floor:"地板", wall:"牆壁" };
const styleSingleCost = d => d.cost ? Math.round(d.cost/STYLE_ITEMS.length*1.4/100)*100 : 0; // 單件價（買齊 10 件比整套貴約四成）

// ----------盆栽款式（盆栽不需要風格、不進主題包；15 款不同樣子，購買永久解鎖、每盆分開換）----------
const PLANT_VARIANTS = [
  { id:"classic",   n:"經典綠植",   e:"🪴", cost:0 },
  { id:"succulent", n:"多肉小盆",   e:"🌵", cost:300 },
  { id:"cactus",    n:"仙人掌",     e:"🌵", cost:300 },
  { id:"catgrass",  n:"貓草盆",     e:"🐾", cost:400 },
  { id:"sunflower", n:"向日葵",     e:"🌻", cost:500 },
  { id:"lavender",  n:"薰衣草",     e:"🪻", cost:500 },
  { id:"pothos",    n:"黃金葛垂吊", e:"🌿", cost:500 },
  { id:"bamboo",    n:"竹子盆栽",   e:"🎋", cost:500 },
  { id:"tulip",     n:"鬱金香",     e:"🌷", cost:600 },
  { id:"monstera",  n:"龜背芋",     e:"🍃", cost:600 },
  { id:"flytrap",   n:"捕蠅草",     e:"🪰", cost:600 },
  { id:"palm",      n:"棕櫚小樹",   e:"🌴", cost:700 },
  { id:"sakura",    n:"櫻花盆景",   e:"🌸", cost:800 },
  { id:"pine",      n:"松樹盆景",   e:"🌲", cost:800 },
  { id:"orchid",    n:"蘭花",       e:"🌺", cost:900 },
];
const PVBY = Object.fromEntries(PLANT_VARIANTS.map(x=>[x.id,x]));
const plantUnlocked = (st, v) => v==="classic" || !!(st && st.plants && st.plants[v]);

const styleUnlocked = (st, style, type) => style==="classic" || !!(st && st.furnStyles && (st.furnStyles[style] || st.furnStyles[style+":"+type]));
const styleOwnedCount = (st, style) => style==="classic" ? STYLE_ITEMS.length
  : (st && st.furnStyles && st.furnStyles[style]) ? STYLE_ITEMS.length
  : STYLE_ITEMS.filter(t=>st && st.furnStyles && st.furnStyles[style+":"+t]).length;
const styleSetPrice = (st, d) => Math.max(0, d.cost - STYLE_ITEMS.filter(t=>st && st.furnStyles && st.furnStyles[d.id+":"+t]).length * styleSingleCost(d));
  const ROOM_W = [13.4,15.9,18.4,20.9,23.4], ROOM_D = [9.4,11.2,13,14.8,16.6]; // Lv1..5 可布置範圍（對應 store3d ROOM_DIMS 減邊距）
let furnSeq = 0;
const furnId = () => "f"+Date.now().toString(36)+(furnSeq++);
function defaultLayout(){ return [
  { id:"counter", type:"counter", x:81, y:84, r:0, sc:1, z:5 },
  { id:"d-shelf", type:"shelf",   x:16, y:38, r:0, sc:1, z:2 },
  { id:"d-fridge",type:"fridge",  x:15, y:62, r:0, sc:1, z:3 },
  { id:"d-bakery",type:"bakery",  x:82, y:44, r:0, sc:1, z:2 },
  { id:"d-plant", type:"plant",   x:90, y:22, r:0, sc:1, z:1 },
  { id:"d-rug",   type:"rug",     x:46, y:88, r:0, sc:1, z:0 },
];}
function furnSvgBase(t){
  const pk = (x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/><rect x="${x+2}" y="${y+3}" width="${w-4}" height="4" rx="2" fill="rgba(255,255,255,.55)"/>`;
  const cols = ["#f28b82","#fbbc04","#7fc97f","#6ec3df","#b388eb","#ef6f9c","#ffd166","#57a773"];
  const rowPk = (y,n,x0=14,w=11,gap=3)=>Array.from({length:n},(_,i)=>pk(x0+i*(w+gap),y,w,15,cols[i%cols.length])).join("");
  const shadow = `<ellipse cx="60" cy="90" rx="46" ry="6" fill="rgba(90,50,30,.25)"/>`;
  const wood = "#b07a45", woodD = "#8a5a2e";
  switch(t){
  case "shelf": return `<svg viewBox="0 0 120 96">${shadow}<rect x="10" y="4" width="100" height="12" rx="6" fill="#f78fb0"/><text x="60" y="13" font-size="8" font-weight="900" fill="#fff" text-anchor="middle">零食</text>
    ${[24,48,72].map((y,row)=>`<rect x="12" y="${y+16}" width="96" height="6" rx="3" fill="#fff7ec" stroke="#d9b48f" stroke-width="2"/><rect x="16" y="${y+22}" width="88" height="3" rx="1.5" fill="#ffd9a0"/>${rowPk(y,6,16,11,4)}`).join("")}</svg>`;
  case "fridge": return `<svg viewBox="0 0 120 96">${shadow}<rect x="22" y="4" width="76" height="86" rx="8" fill="#dfeef5" stroke="#9fc4d4" stroke-width="3"/>
    <rect x="28" y="12" width="30" height="62" rx="4" fill="#bfe3f2"/><rect x="62" y="12" width="30" height="62" rx="4" fill="#bfe3f2"/>
    ${[20,38,56].map(y=>rowPk(y,2,32,9,4)+rowPk(y,2,66,9,4)).join("")}
    <rect x="56" y="30" width="3" height="26" rx="1.5" fill="#7fa8ba"/><rect x="61" y="30" width="3" height="26" rx="1.5" fill="#7fa8ba"/>
    <rect x="22" y="78" width="76" height="12" rx="6" fill="#8fc7dd"/><circle cx="60" cy="84" r="4" fill="#fff"/></svg>`;
  case "bakery": return `<svg viewBox="0 0 120 96">${shadow}<rect x="6" y="52" width="108" height="36" rx="6" fill="#c98d5a"/><rect x="6" y="52" width="108" height="9" rx="4" fill="#e8b07d"/>
    <path d="M12 52 L20 18 Q60 8 100 18 L108 52 Z" fill="rgba(210,240,250,.55)" stroke="#a8ccd8" stroke-width="3"/>
    ${[30,52,74].map(x=>`<ellipse cx="${x}" cy="42" rx="11" ry="7" fill="#e8a34c"/><path d="M${x-8} 40 q8-6 16 0" stroke="#b96f24" stroke-width="2.5" fill="none"/>`).join("")}
    ${[40,64,88].map(x=>`<circle cx="${x}" cy="28" r="7" fill="#f0bc6e"/><circle cx="${x}" cy="28" r="3" fill="#fff3dd"/>`).join("")}
    <rect x="18" y="66" width="84" height="14" rx="4" fill="#a96f3f"/><text x="60" y="76" font-size="9" font-weight="900" fill="#ffe9c9" text-anchor="middle">現烤麵包</text></svg>`;
  case "ice": return `<svg viewBox="0 0 120 96">${shadow}<path d="M10 34 L110 34 L104 88 L16 88 Z" fill="#e8f4f8" stroke="#a8ccd8" stroke-width="3"/>
    <path d="M10 34 Q60 18 110 34 L106 48 Q60 34 14 48 Z" fill="rgba(190,230,245,.8)" stroke="#a8ccd8" stroke-width="2.5"/>
    ${[26,44,62,80].map((x,i)=>`<rect x="${x}" y="26" width="11" height="20" rx="5" fill="${cols[i*2]}" transform="rotate(-14 ${x} 36)"/>`).join("")}
    <rect x="34" y="60" width="52" height="16" rx="8" fill="#f78fb0"/><text x="60" y="71" font-size="10" font-weight="900" fill="#fff" text-anchor="middle">冰品 ❄</text></svg>`;
  case "coffee": return `<svg viewBox="0 0 120 96">${shadow}<rect x="14" y="58" width="92" height="30" rx="6" fill="${wood}"/><rect x="14" y="58" width="92" height="8" rx="4" fill="#e8b07d"/>
    <rect x="34" y="14" width="52" height="44" rx="8" fill="#5a4a42"/><rect x="40" y="20" width="40" height="16" rx="4" fill="#8fd8e8"/>
    <circle cx="50" cy="46" r="4" fill="#f55a8c"/><circle cx="63" cy="46" r="4" fill="#ffcd4b"/><circle cx="76" cy="46" r="4" fill="#7fc97f"/>
    <rect x="54" y="52" width="12" height="8" fill="#3a2f2a"/><path d="M50 66 h20 l-3 12 h-14 Z" fill="#fff"/><path d="M70 69 q8 2 0 7" stroke="#fff" stroke-width="3" fill="none"/>
    <text x="60" y="31" font-size="9" font-weight="900" fill="#24505c" text-anchor="middle">貓掌咖啡</text></svg>`;
  case "counter": return `<svg viewBox="0 0 120 96">${shadow}<rect x="6" y="44" width="108" height="44" rx="7" fill="#c98d5a"/><rect x="2" y="38" width="116" height="13" rx="6" fill="#e8b07d" stroke="#a96f3f" stroke-width="2"/>
    <rect x="16" y="60" width="38" height="20" rx="4" fill="#a96f3f"/><rect x="66" y="60" width="38" height="20" rx="4" fill="#a96f3f"/>
    <rect x="74" y="14" width="34" height="26" rx="5" fill="#4a3a32"/><rect x="78" y="18" width="26" height="15" rx="3" fill="#a8e6b0"/><text x="91" y="29" font-size="9" font-weight="900" fill="#245c33" text-anchor="middle">$128</text>
    <rect x="84" y="40" width="14" height="6" fill="#4a3a32"/>${pk(18,20,13,18,"#ef6f9c")}${pk(36,22,11,16,"#ffd166")}
    <circle cx="60" cy="70" r="9" fill="#f78fb0"/><text x="60" y="74" font-size="10" text-anchor="middle">🐾</text></svg>`;
  case "plant": return `<svg viewBox="0 0 120 96">${shadow}<path d="M60 58 C40 40 34 22 40 6 C54 16 60 34 60 52 C60 34 68 14 84 6 C88 26 78 46 62 58Z" fill="#57a773"/>
    <path d="M60 58 C48 46 30 42 20 46 C30 58 48 62 60 58 C74 62 92 56 100 44 C86 40 70 46 60 58Z" fill="#7fc97f"/>
    <path d="M42 60 h36 l-5 28 h-26 Z" fill="#d98a5a"/><rect x="39" y="56" width="42" height="9" rx="4" fill="#b96f3f"/></svg>`;
  case "table": return `<svg viewBox="0 0 120 96">${shadow}<ellipse cx="60" cy="44" rx="34" ry="15" fill="#fff3dd" stroke="#d9b48f" stroke-width="3"/>
    <rect x="56" y="52" width="8" height="30" fill="${woodD}"/><ellipse cx="60" cy="84" rx="18" ry="5" fill="${woodD}"/>
    <path d="M48 38 h16 l-2 9 h-12 Z" fill="#f78fb0"/><circle cx="74" cy="40" r="7" fill="#f0bc6e"/><circle cx="74" cy="40" r="3" fill="#fff3dd"/>
    <rect x="8" y="52" width="22" height="8" rx="4" fill="#8fc7dd"/><rect x="12" y="60" width="5" height="22" fill="#6ea8bd"/><rect x="22" y="60" width="5" height="22" fill="#6ea8bd"/>
    <rect x="90" y="52" width="22" height="8" rx="4" fill="#f9a8c0"/><rect x="94" y="60" width="5" height="22" fill="#d98aa5"/><rect x="104" y="60" width="5" height="22" fill="#d98aa5"/></svg>`;
  case "rug": return `<svg viewBox="0 0 120 96"><ellipse cx="60" cy="52" rx="54" ry="34" fill="#f9c6d4"/><ellipse cx="60" cy="52" rx="44" ry="26" fill="#fdeef2"/>
    <ellipse cx="60" cy="58" rx="15" ry="11" fill="#f78fb0"/>${[38,52,68,82].map((x,i)=>`<ellipse cx="${x}" cy="${38+(i%2)*4}" rx="7" ry="9" fill="#f78fb0"/>`).join("")}</svg>`;
  case "xmastree": return `<svg viewBox="0 0 120 96">${shadow}
    <polygon points="60,2 65,12 76,12 67,19 70,30 60,23 50,30 53,19 44,12 55,12" fill="#ffd166" stroke="#e8a34c" stroke-width="1.5"/>
    <path d="M60 14 L82 42 H38 Z" fill="#2e7d4f"/><path d="M60 30 L90 62 H30 Z" fill="#35965e"/><path d="M60 46 L96 80 H24 Z" fill="#256b43"/>
    <path d="M42 38 Q60 48 78 38M34 58 Q60 70 86 58M28 76 Q60 86 92 76" stroke="#ffd166" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${[[52,34,"#ef6f9c"],[68,40,"#ffd166"],[46,54,"#6ec3df"],[62,58,"#ef6f9c"],[78,54,"#ffd166"],[38,70,"#ffd166"],[56,72,"#6ec3df"],[74,70,"#ef6f9c"],[88,72,"#7fc97f"]].map(o=>`<circle cx="${o[0]}" cy="${o[1]}" r="4" fill="${o[2]}"/>`).join("")}
    <rect x="54" y="80" width="12" height="10" fill="#8a5a2e"/>
    <rect x="28" y="82" width="18" height="12" rx="2" fill="#e85d75"/><path d="M37 82 v12M28 88 h18" stroke="#ffd166" stroke-width="3"/>
    <rect x="76" y="84" width="15" height="10" rx="2" fill="#6ec3df"/><path d="M83.5 84 v10M76 89 h15" stroke="#fff" stroke-width="2.5"/></svg>`;

  case "aquarium": return `<svg viewBox="0 0 120 96">${shadow}<rect x="8" y="72" width="104" height="16" rx="3" fill="#8a5a2e"/><rect x="16" y="76" width="38" height="9" fill="#9a6a3a"/><rect x="66" y="76" width="38" height="9" fill="#9a6a3a"/><circle cx="50" cy="80" r="2.5" fill="#ffd166"/><circle cx="70" cy="80" r="2.5" fill="#ffd166"/>
    <rect x="8" y="18" width="104" height="56" rx="5" fill="#a8dff2" stroke="#4a6b7a" stroke-width="5"/><rect x="8" y="12" width="104" height="9" rx="4" fill="#7fa8ba"/><rect x="42" y="6" width="36" height="7" rx="3" fill="#333a42"/><rect x="46" y="12" width="28" height="3" fill="#fff2c8"/>
    <path d="M18 68 q4-22 0-34 M28 68 q-3-18 3-28 M96 68 q3-24-2-36" stroke="#35965e" stroke-width="5" fill="none" stroke-linecap="round"/>
    <rect x="76" y="52" width="24" height="18" fill="#f3c6d9"/><polygon points="76,52 82,40 88,52" fill="#f0708d"/><polygon points="92,52 98,40 104,52" fill="#f0708d"/>
    <ellipse cx="42" cy="38" rx="15" ry="8" fill="#f28b3c"/><polygon points="28,38 18,30 18,46" fill="#f28b3c"/><circle cx="50" cy="36" r="2.4" fill="#222"/><path d="M38 31 v14M46 31 v14" stroke="#fff" stroke-width="3"/>
    <ellipse cx="72" cy="52" rx="12" ry="7" fill="#ef6f9c"/><polygon points="83,52 92,45 92,59" fill="#ef6f9c"/><circle cx="65" cy="50" r="2" fill="#222"/>
    ${[24,34,52,66,88].map((x,i)=>`<circle cx="${x}" cy="${66-i*3}" r="3" fill="${cols[i]}"/>`).join("")}<circle cx="102" cy="30" r="3" fill="#fff"/><circle cx="98" cy="40" r="2.4" fill="#fff"/></svg>`;
  case "gacha": return `<svg viewBox="0 0 120 96">${shadow}<circle cx="60" cy="30" r="27" fill="rgba(200,235,250,.55)" stroke="#a8ccd8" stroke-width="3"/>
    ${[[42,34],[58,40],[74,34],[50,22],[68,20],[60,30]].map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="${cols[i]}"/><path d="M${p[0]-9} ${p[1]} a9 9 0 0 1 18 0Z" fill="#fff"/>`).join("")}
    <path d="M60 0 l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z" fill="#ffd166"/><rect x="34" y="54" width="52" height="8" rx="4" fill="#b83a54"/>
    <rect x="32" y="62" width="56" height="28" rx="6" fill="#d94f6d"/><rect x="40" y="66" width="40" height="11" rx="5" fill="#fff7ec"/><text x="60" y="75" font-size="9" font-weight="900" fill="#c94f6d" text-anchor="middle">扭蛋</text>
    <circle cx="60" cy="84" r="6" fill="#ffd166"/><rect x="54" y="82" width="12" height="3" fill="#8a5a2e"/></svg>`;
  case "claw": return `<svg viewBox="0 0 120 96">${shadow}<rect x="24" y="6" width="72" height="84" rx="8" fill="#f6a8bf"/><rect x="24" y="6" width="72" height="15" rx="7" fill="#f0708d"/><text x="60" y="17" font-size="10" font-weight="900" fill="#fff" text-anchor="middle">夾娃娃</text>
    <rect x="32" y="25" width="56" height="42" rx="4" fill="#ffeef4" stroke="#f0708d" stroke-width="3"/>
    ${[[44,56],[60,60],[76,56]].map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="10" fill="${["#fff6ea","#f9c6d4","#dfeef5"][i]}"/><polygon points="${p[0]-9},${p[1]-6} ${p[0]-6},${p[1]-15} ${p[0]-1},${p[1]-8}" fill="${["#fff6ea","#f9c6d4","#dfeef5"][i]}"/><polygon points="${p[0]+9},${p[1]-6} ${p[0]+6},${p[1]-15} ${p[0]+1},${p[1]-8}" fill="${["#fff6ea","#f9c6d4","#dfeef5"][i]}"/><circle cx="${p[0]-3}" cy="${p[1]}" r="1.6" fill="#333"/><circle cx="${p[0]+3}" cy="${p[1]}" r="1.6" fill="#333"/>`).join("")}
    <path d="M60 25 v12 M60 37 l-9 10 M60 37 v11 M60 37 l9 10" stroke="#8a97a5" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <rect x="32" y="71" width="56" height="15" rx="4" fill="#fff7ec"/><circle cx="44" cy="78" r="5" fill="#e85d75"/><circle cx="60" cy="78" r="5" fill="#ffd166"/><rect x="70" y="73" width="14" height="10" rx="2" fill="#5a2432"/></svg>`;
  case "fireplace": return `<svg viewBox="0 0 120 96">${shadow}<rect x="18" y="24" width="84" height="64" rx="5" fill="#a85a44"/>
    ${[0,1,2,3].map(r=>[0,1,2].map(c=>`<rect x="${24+c*26+(r%2)*8}" y="${30+r*15}" width="20" height="10" fill="${(r+c)%2?"#b9684e":"#9c5040"}"/>`).join("")).join("")}
    <rect x="12" y="16" width="96" height="11" rx="4" fill="#8a5a2e"/><path d="M20 16 Q60 30 100 16" stroke="#35965e" stroke-width="6" fill="none"/>${[30,45,60,75,90].map((x,i)=>`<circle cx="${x}" cy="${20+Math.sin(i/4*Math.PI)*5}" r="3.4" fill="${cols[i]}"/>`).join("")}
    <path d="M38 88 V58 a22 20 0 0 1 44 0 V88Z" fill="#2e211d"/><path d="M60 48 q13 16 4 30 q-4 6-10 2 q-12-8 6-32Z" fill="#ff8a3c"/><path d="M60 62 q8 9 2 18 q-8 3-9-6 q0-7 7-12Z" fill="#ffd166"/>
    <rect x="42" y="84" width="36" height="7" rx="3" fill="#6e4a32" transform="rotate(-5 60 88)"/><path d="M28 34 h10 v14 q8 2 5 9 q-2 5-9 3 l-6-4Z" fill="#c73e2e"/><rect x="28" y="34" width="10" height="5" fill="#fff"/>
    <path d="M84 34 h10 v14 q8 2 5 9 q-2 5-9 3 l-6-4Z" fill="#2a9d8f"/><rect x="84" y="34" width="10" height="5" fill="#fff"/></svg>`;
  case "wishing": return `<svg viewBox="0 0 120 96">${shadow}<ellipse cx="60" cy="76" rx="52" ry="15" fill="#a8b6c2"/><ellipse cx="60" cy="72" rx="52" ry="15" fill="#c7d3dd"/><ellipse cx="60" cy="72" rx="42" ry="11" fill="#6ec3df"/>
    ${[28,42,78,92].map(x=>`<ellipse cx="${x}" cy="74" rx="6" ry="3" fill="#f6b73c"/>`).join("")}<rect x="52" y="42" width="16" height="30" fill="#b9c8d4"/><ellipse cx="60" cy="44" rx="24" ry="8" fill="#c7d3dd"/><ellipse cx="60" cy="43" rx="18" ry="6" fill="#8fd4f2"/>
    <circle cx="60" cy="28" r="15" fill="#e8eef2"/><polygon points="48,20 50,8 58,16" fill="#e8eef2"/><polygon points="72,20 70,8 62,16" fill="#e8eef2"/><circle cx="54" cy="28" r="2.2" fill="#333"/><circle cx="66" cy="28" r="2.2" fill="#333"/><ellipse cx="60" cy="33" rx="3" ry="2" fill="#e85d75"/>
    <path d="M42 44 Q28 52 26 68 M78 44 Q92 52 94 68" stroke="#8fd4f2" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="14" cy="48" r="8" fill="#f9c6d4"/><circle cx="106" cy="48" r="8" fill="#fff0bd"/><path d="M60 2 l2.5 6 6 .8-4.5 4.2 1.2 6-5.2-3.2L54.8 19 56 13l-4.5-4.2 6-.8Z" fill="#ffd166"/></svg>`;
  case "popcorn": return `<svg viewBox="0 0 120 96">${shadow}
    <path d="M28 22 Q60 2 92 22 L88 30 H32Z" fill="#b01e28"/><path d="M38 18 Q60 6 82 18" stroke="#d9a441" stroke-width="3" fill="none"/><circle cx="60" cy="8" r="5" fill="#d9a441"/><path d="M60 3 v-3" stroke="#d9a441" stroke-width="3"/>
    ${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${28+i*8} 30 h8 v9 a4 4 0 0 1 -8 0Z" fill="${i%2?"#fff7ec":"#c1272d"}"/>`).join("")}
    <rect x="30" y="38" width="60" height="34" fill="rgba(255,244,214,.35)" stroke="#d9a441" stroke-width="4"/>
    <path d="M60 38 v6" stroke="#8a97a5" stroke-width="3"/><ellipse cx="60" cy="50" rx="13" ry="8" fill="#c8ccd2" stroke="#8a97a5" stroke-width="2"/><rect x="50" y="43" width="20" height="5" rx="2" fill="#9aa3ad"/>
    ${[[38,66],[48,62],[58,66],[68,62],[78,66],[43,58],[63,57],[73,59],[53,60]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="#fff3d6"/><circle cx="${p[0]+2}" cy="${p[1]-2}" r="3.4" fill="#f6c453"/>`).join("")}
    <circle cx="36" cy="44" r="3" fill="#ffd98a"/><circle cx="84" cy="44" r="3" fill="#ffd98a"/>
    <rect x="26" y="72" width="68" height="20" rx="3" fill="#a81c24" stroke="#d9a441" stroke-width="3"/>
    <path d="M52 78 h16 l-3 11 h-10Z" fill="#d9a441"/><circle cx="56" cy="77" r="4" fill="#fff3d6"/><circle cx="62" cy="76" r="4" fill="#f6c453"/><circle cx="67" cy="78" r="3.4" fill="#fff3d6"/></svg>`;
  default: return `<svg viewBox="0 0 120 96">${shadow}<rect x="24" y="24" width="72" height="56" rx="10" fill="#f6e8ee"/></svg>`;
  }
}

// 家具圖示換風格：主體配色換材質 + 每款專屬造型 overlay（鳥居/拱門/霓虹/LED/X支撐），不是只換色
const STYLE_PAL = { // [主體, 深色, 強調, 淺色]
  popretro:["#3a6ea5","#24476e","#e63946","#f4f7fb"],
  popjapan:["#9a5a34","#6e3b22","#c73e2e","#f3e2c7"], xmas:["#8a4a32","#5c2e1e","#c73e2e","#f7ead2"],
  sakura:["#f9c6d4","#e58bb0","#ef6f9c","#fff0f5"], blackgold:["#2b2b2b","#111111","#d9a441","#f7ead2"],
  mint:["#8fd8c0","#4aa98a","#2a9d8f","#e8fff6"], galaxy:["#2b2350","#171233","#8b7cf6","#d9d2ff"],
  strawberry:["#ef6f9c","#c94f6d","#e63946","#fff0f3"],
  cabin:["#6e4a32","#472512","#ff8a3c","#f3e2c7"], japanese:["#9a5a34","#6e3b22","#c73e2e","#f3e2c7"], tech:["#2b3442","#171d28","#22d3ee","#3d4a5f"],
};
function styleOverlaySvg(style, t){
  // 桌椅也套造型 overlay（不只改色）
  const star = (x,y,r,c)=>`<polygon points="${x},${y-r} ${x+r*.3},${y-r*.3} ${x+r},${y} ${x+r*.3},${y+r*.3} ${x},${y+r} ${x-r*.3},${y+r*.3} ${x-r},${y} ${x-r*.3},${y-r*.3}" fill="${c}"/>`;
  const paw = (x,y,c)=>`<ellipse cx="${x}" cy="${y}" rx="7" ry="5.5" fill="${c}"/>${[-8,-3,3,8].map(dx=>`<circle cx="${x+dx}" cy="${y-7}" r="2.6" fill="${c}"/>`).join("")}`;
  if(t==="rug") return ""; // 地毯只換色，不加花紋／圖案 overlay
  if(t==="table") return ""; // 桌椅只換色，不加造型 overlay
  if(t==="wishing") return ""; // 噴水池只換色，不加各風格屋頂 overlay（本體保留）
  const awn=(c1,c2,y=8)=>Array.from({length:9},(_,i)=>`<path d="M${6+i*12} ${y} h12 v13 a6 6 0 0 1 -12 0Z" fill="${i%2?c2:c1}"/>`).join("");
  const flower=(x,y,r,c)=>[0,1,2,3,4].map(i=>{const a=i*Math.PI*2/5-Math.PI/2;return `<circle cx="${x+Math.cos(a)*r*.62}" cy="${y+Math.sin(a)*r*.62}" r="${r*.58}" fill="${c}"/>`;}).join("")+`<circle cx="${x}" cy="${y}" r="${r*.3}" fill="#ffd166"/>`;
  const snow=(x,y,r)=>[0,60,120].map(a=>`<path d="M${x-r} ${y} H${x+r}" stroke="#fff" stroke-width="3" stroke-linecap="round" transform="rotate(${a} ${x} ${y})"/>`).join("");
  const berry=(x,y,r)=>`<path d="M${x} ${y+r} C${x-r} ${y+r*.35} ${x-r*.75} ${y-r*.75} ${x} ${y-r*.55} C${x+r*.75} ${y-r*.75} ${x+r} ${y+r*.35} ${x} ${y+r}Z" fill="#e63946"/><path d="M${x-r*.75} ${y-r*.55} q${r*.75} ${-r*.55} ${r*1.5} 0 q${-r*.4} ${r*.45} ${-r*.75} ${r*.15} q${-r*.35} ${r*.3} ${-r*.75} ${-r*.15}Z" fill="#2a9d5f"/><circle cx="${x-r*.3}" cy="${y}" r="1.8" fill="#ffe9a8"/><circle cx="${x+r*.3}" cy="${y+r*.3}" r="1.8" fill="#ffe9a8"/>`;
  const crownSvg=(x,y,r)=>`<path d="M${x-r} ${y+r*.55} L${x-r*.75} ${y-r*.55} L${x-r*.25} ${y+r*.05} L${x} ${y-r*.8} L${x+r*.25} ${y+r*.05} L${x+r*.75} ${y-r*.55} L${x+r} ${y+r*.55}Z" fill="#d9a441"/><rect x="${x-r}" y="${y+r*.55}" width="${r*2}" height="${r*.28}" fill="#d9a441"/>`;
  if(t==="shelf"){ // 零食貨架：保留風格主造型（屋頂/遮棚/門楣/邊框），刪下半部徽章/面板/裙邊與側邊懸空裝飾
    const sign=(y=14,c="#fff")=>`<text x="60" y="${y}" font-size="8" font-weight="900" fill="${c}" stroke="rgba(90,50,30,.35)" stroke-width="1.6" paint-order="stroke" text-anchor="middle">零食</text>`;
    const posts=c=>`<rect x="3" y="14" width="6" height="74" fill="${c}"/><rect x="111" y="14" width="6" height="74" fill="${c}"/>`;
    const awnS=(c1,c2,y)=>Array.from({length:9},(_,i)=>`<path d="M${6+i*12} ${y} h12 v6 a6 6 0 0 1 -12 0Z" fill="${i%2?c2:c1}"/>`).join("");
    const plaque=(bg,fg="#fff")=>`<rect x="40" y="9" width="40" height="11" rx="4" fill="${bg}"/><text x="60" y="17" font-size="8" font-weight="900" fill="${fg}" text-anchor="middle">零食</text>`;
    switch(style){
      case "popretro": return `<rect x="2" y="0" width="116" height="8" fill="#fff"/>${Array.from({length:9},(_,i)=>`<rect x="${2+i*13}" y="0" width="13" height="8" fill="${i%2?"#fff":"#3a6ea5"}"/>`).join("")}`+awnS("#3a6ea5","#fff",8)+plaque("#24476e");
      case "japanese": case "popjapan": return `<path d="M2 17 L60 0 L118 17 L105 17 L60 6 L15 17Z" fill="#6e4a32"/><rect x="56" y="0" width="8" height="7" fill="#54381f"/>`+posts("#6e4a32")+`<rect x="38" y="14" width="44" height="10" rx="3" fill="#f3e2c7" stroke="#c9b48f"/>`+`<text x="60" y="21.5" font-size="8" font-weight="900" fill="#6e3b22" text-anchor="middle">零食</text>`;
      case "xmas": return `<rect x="4" y="1" width="112" height="8" rx="3" fill="#8a1f24"/>`+awnS("#c1272d","#fff",9)+Array.from({length:11},(_,i)=>{const x=12+i*9.6,y=5+Math.sin(i/10*Math.PI)*2.5;return `<circle cx="${x}" cy="${y}" r="5" fill="${i%2?"#35965e":"#2e6b43"}"/>`+(i%3===0?`<circle cx="${x}" cy="${y-1}" r="2.2" fill="#e63946"/>`:"");}).join("")+plaque("#8a1f24");
      case "sakura": return `<rect x="4" y="2" width="112" height="11" rx="6" fill="#fff0f5" stroke="#f9c6d4" stroke-width="3"/>`+[14,30,46,74,90,106].map((x,i)=>flower(x,15+(i%2)*2,6,i%2?"#f9c6d4":"#f7a8bf")).join("")+sign(10.5,"#c94f6d");
      case "blackgold": return `<path d="M8 20 V9 Q60 -6 112 9 V20Z" fill="#171717" stroke="#d9a441" stroke-width="3"/>`+crownSvg(60,7,10)+`<rect x="8" y="20" width="104" height="4" fill="#d9a441"/>`+posts("#d9a441")+`<text x="60" y="19" font-size="7.5" font-weight="900" fill="#f7ead2" text-anchor="middle">零食</text>`;
      case "mint": return `<rect x="4" y="1" width="112" height="11" rx="6" fill="#8fd8c0"/>`+awnS("#8fd8c0","#fff",11)+sign(10,"#1f7a63");
      case "galaxy": return `<rect x="4" y="2" width="112" height="17" rx="4" fill="#2b2350" stroke="#d9a441" stroke-width="3"/>`+[[24,10],[40,7],[80,7],[98,11]].map(q=>star(q[0],q[1],4.5,"#ffd166")).join("")+`<path d="M17 5 a6 6 0 1 0 4 9 a7.5 7.5 0 1 1-4-9Z" fill="#ffd166"/>`+sign(14);
      case "strawberry": return `<rect x="4" y="1" width="112" height="11" rx="6" fill="#fff7ec"/>`+[16,36,56,76,96].map((x,i)=>`<path d="M${x-7} 11 h14 v${4+(i%3)*2} a7 7 0 0 1 -14 0Z" fill="#fff7ec"/>`).join("")+`<rect x="4" y="18" width="112" height="4" fill="#f78fb0"/>`+sign(9,"#c94f6d");
      case "cabin": return `<rect x="2" y="3" width="116" height="13" fill="#472512"/><rect x="2" y="15" width="116" height="4" fill="#6e4a32"/>`+posts("#54381f")+`<rect x="40" y="13" width="40" height="10" rx="3" fill="#f3e2c7"/>`+`<text x="60" y="20.5" font-size="8" font-weight="900" fill="#472512" text-anchor="middle">零食</text>`;
      case "tech": return `<path d="M8 20 L24 5 H96 L112 20 V88 H8Z" fill="none" stroke="#8a97a5" stroke-width="7"/><path d="M24 12 H96" stroke="#22a7ee" stroke-width="4"/><path d="M13 28 V78M107 28 V78" stroke="#22a7ee" stroke-width="3"/>`+sign(16);
      default: return "";
    }
  }
  switch(style){
    case "japanese": case "popjapan": return `<path d="M2 18 L60 0 L118 18 L106 18 L60 6 L14 18Z" fill="#6e4a32"/><rect x="56" y="0" width="8" height="8" fill="#54381f"/>
      ${[18,46,74].map((x,i)=>`<rect x="${x}" y="20" width="26" height="20" fill="#f3e2c7" stroke="#c9b48f"/>`+(i===1?flower(59,30,7,"#e8a2b4"):"")).join("")}
      <rect x="8" y="18" width="7" height="70" fill="#6e4a32"/><rect x="105" y="18" width="7" height="70" fill="#6e4a32"/>
      <ellipse cx="112" cy="48" rx="9" ry="14" fill="#ffc98a"/><path d="M104 42 h16M103 48 h18M104 54 h16" stroke="#c98d5a" stroke-width="2"/><rect x="105" y="32" width="14" height="4" fill="#54381f"/>`+flower(60,76,8,"#c98d5a");
    case "mint": return `<rect x="4" y="2" width="112" height="13" rx="6" fill="#8fd8c0"/>`+awn("#8fd8c0","#fff",14)+
      `<rect x="34" y="62" width="52" height="26" rx="4" fill="#f4fff9" stroke="#8fd8c0" stroke-width="3"/>
       <path d="M60 82 C50 74 52 64 60 60 C68 64 70 74 60 82Z M60 82 C48 82 42 74 44 66 C54 66 60 72 60 82Z M60 82 C72 82 78 74 76 66 C66 66 60 72 60 82Z" fill="#4aa98a"/>`;
    case "popretro": return `<rect x="2" y="0" width="116" height="10" fill="#fff"/>${Array.from({length:9},(_,i)=>`<rect x="${2+i*13}" y="0" width="13" height="10" fill="${i%2?"#fff":"#3a6ea5"}"/>`).join("")}`+awn("#3a6ea5","#fff",10)+
      `<circle cx="60" cy="66" r="14" fill="#24476e" stroke="#fff" stroke-width="3"/>`+star(60,66,9,"#fff")+
      Array.from({length:9},(_,i)=>`<rect x="${10+i*11}" y="88" width="11" height="8" fill="${i%2?"#fff":"#3a6ea5"}"/>`).join("");
    case "tech": { // 科技未來：只留邊框＋上方/側邊 LED，下半部裝飾移除
      return `<path d="M8 22 L24 6 H96 L112 22 V88 H8Z" fill="none" stroke="#8a97a5" stroke-width="8"/>
      <path d="M24 14 H96" stroke="#22a7ee" stroke-width="4"/><path d="M14 30 V76M106 30 V76" stroke="#22a7ee" stroke-width="3"/>`; }
    case "xmas": return awn("#c1272d","#fff",10)+
      Array.from({length:11},(_,i)=>{const x=12+i*9.6,y=7+Math.sin(i/10*Math.PI)*4;return `<circle cx="${x}" cy="${y}" r="6" fill="${i%2?"#35965e":"#2e6b43"}"/>`+(i%3===0?`<circle cx="${x}" cy="${y-2}" r="2.6" fill="#e63946"/>`:"");}).join("")+
      [24,60,96].map(x=>`<path d="M${x} 8 l-9-6 v12 Z M${x} 8 l9-6 v12 Z" fill="#c1272d"/><circle cx="${x}" cy="8" r="3.4" fill="#ffd166"/>`).join("")+
      snow(24,38,8)+snow(96,38,8)+snow(60,72,11)+snow(28,72,7)+snow(92,72,7)+
      Array.from({length:11},(_,i)=>`<circle cx="${12+i*9.6}" cy="90" r="5.5" fill="${i%2?"#35965e":"#2e6b43"}"/>`).join("");
    case "sakura": return `<rect x="4" y="4" width="112" height="13" rx="6" fill="#fff0f5" stroke="#f9c6d4" stroke-width="3"/>`+
      [14,30,46,62,78,94,108].map((x,i)=>flower(x,22+(i%2)*5,8,i%2?"#f9c6d4":"#f7a8bf")).join(""); // 下半部櫻花已移除，只留上方垂簾
    case "blackgold": return `<path d="M8 24 V10 Q60 -8 112 10 V24Z" fill="#171717" stroke="#d9a441" stroke-width="3"/>`+crownSvg(60,12,15)+
      `<rect x="8" y="24" width="104" height="4" fill="#d9a441"/><rect x="10" y="28" width="6" height="58" fill="#d9a441"/><rect x="104" y="28" width="6" height="58" fill="#d9a441"/>
       `; // 下半部凸起物（底座＋下皇冠）已移除
    case "galaxy": return `<rect x="4" y="6" width="112" height="20" rx="4" fill="#2b2350" stroke="#d9a441" stroke-width="3"/>`+ // 上方橢圓圓頂已移除，改平頂
      [[28,16],[48,13],[76,13],[96,16],[62,18]].map(p=>star(p[0],p[1],5,"#ffd166")).join("")+
      `<path d="M34 10 a7 7 0 1 0 5 10 a8.5 8.5 0 1 1-5-10Z" fill="#ffd166"/>
       <path d="M60 58 a13 13 0 1 0 10 19 a16 16 0 1 1-10-19Z" fill="#ffd166"/>`+star(34,68,7,"#ffd166")+star(90,70,7,"#ffd166");
    case "strawberry": return awn("#f78fb0","#fff",12)+`<rect x="4" y="2" width="112" height="12" rx="6" fill="#fff7ec"/>`+
      [16,36,56,76,96].map((x,i)=>`<path d="M${x-7} 12 h14 v${8+(i%3)*5} a7 7 0 0 1 -14 0Z" fill="#fff7ec"/>`).join("")+
      berry(60,8,15)+berry(30,72,13)+berry(60,74,15)+berry(90,72,13);
    case "cabin": return `<rect x="2" y="4" width="116" height="15" fill="#472512"/><rect x="2" y="17" width="116" height="5" fill="#6e4a32"/>
      <rect x="6" y="20" width="8" height="68" fill="#54381f"/><rect x="106" y="20" width="8" height="68" fill="#54381f"/>
      <circle cx="94" cy="38" r="6" fill="#ffc98a"/><path d="M94 22 v10" stroke="#2b2b2b" stroke-width="2.5"/>
      <rect x="2" y="52" width="16" height="22" fill="#2b2b2b"/><circle cx="10" cy="63" r="5" fill="#ffc98a"/>
      `;
    default: return "";
  }
}

// 盆栽款式圖示：15 款造型都不同（多肉/仙人掌/貓草肉球盆/花/垂吊花架/竹/龜背/捕蠅草/棕櫚/盆景/蘭花）
function plantSvg(v){
  const shadow = `<ellipse cx="60" cy="90" rx="42" ry="6" fill="rgba(90,50,30,.25)"/>`;
  const pot = (c="#d98a5a", rim="#b96f3f")=>`<ellipse cx="60" cy="88" rx="27" ry="5" fill="${rim}"/><path d="M42 62 h36 l-5 25 h-26 Z" fill="${c}"/><path d="M46 64 h7 l-3 21 h-6 Z" fill="rgba(255,255,255,.28)"/><rect x="39" y="57" width="42" height="9" rx="4" fill="${rim}"/><ellipse cx="60" cy="58" rx="19" ry="3.4" fill="#4a3220"/>`;
  // 尖葉路徑＋中脈（不用橢圓葉團）
  const leaf = (x,y,r,rot,c="#57a773")=>`<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M${-r} 0 C${-r*.45} ${-r*.62} ${r*.45} ${-r*.58} ${r} 0 C${r*.45} ${r*.58} ${-r*.45} ${r*.62} ${-r} 0Z" fill="${c}"/><path d="M${-r*.92} 0 H${r*.92}" stroke="rgba(235,248,218,.65)" stroke-width="1.3"/><path d="M${-r*.5} 0 l${r*.28} ${-r*.3}M0 0 l${r*.3} ${-r*.34}M${-r*.5} 0 l${r*.28} ${r*.3}M0 0 l${r*.3} ${r*.34}" stroke="rgba(235,248,218,.4)" stroke-width="1"/></g>`;
  const petal = (x,y,r,rot,c)=>`<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0 C${-r*.55} ${-r*.3} ${-r*.5} ${-r*.9} 0 ${-r*1.25} C${r*.5} ${-r*.9} ${r*.55} ${-r*.3} 0 0Z" fill="${c}"/><path d="M0 ${-r*.15} V${-r*1.05}" stroke="rgba(160,60,90,.35)" stroke-width="1"/></g>`;
  const flower = (x,y,r,c,core="#ffd166")=>Array.from({length:6},(_,i)=>petal(x,y,r,i*60,c)).join("")
    +Array.from({length:7},(_,i)=>{const a=i*Math.PI*2/7;return `<path d="M${x} ${y} l${Math.cos(a)*r*.42} ${Math.sin(a)*r*.42}" stroke="#fff6d8" stroke-width="1.1"/><circle cx="${x+Math.cos(a)*r*.48}" cy="${y+Math.sin(a)*r*.48}" r="1.3" fill="${core}"/>`;}).join("")
    +`<circle cx="${x}" cy="${y}" r="${r*.3}" fill="${core}"/>`;
  let body = "";
  switch(v){
  case "succulent": body = [0,1,2,3].map(k=>Array.from({length:12-k*2},(_,i)=>{const a=i/(12-k*2)*Math.PI*2+k*.42,r=23-k*6;
      return `<g transform="translate(${60+Math.cos(a)*r*.82} ${54+Math.sin(a)*r*.4-k*2.4}) rotate(${a*57.3+90})"><path d="M0 6 C${-7+k} 0 ${-5+k*.6} ${-11+k*1.6} 0 ${-15+k*2.2} C${5-k*.6} ${-11+k*1.6} ${7-k} 0 0 6Z" fill="${["#6fae8d","#7fb894","#a8c8a8","#c2d8b4"][k]}" stroke="#4d8a6a" stroke-width=".8"/><path d="M0 4 V${-12+k*2}" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/><path d="M0 ${-15+k*2.2} l0 -3" stroke="#e88bab" stroke-width="1.8"/></g>`;}).join("")).join("")
    +pot("#e8a2b4","#c97a92"); break;
  case "cactus": body = `<path d="M50 62 V22 a10 10 0 0 1 20 0 V62Z" fill="#3e9e5f"/><path d="M55 62 V16M60 62 V12M65 62 V16" stroke="#2c6e44" stroke-width="2.2" fill="none"/><path d="M57 62 V15" stroke="#7fc97f" stroke-width="2.4"/>`
    +`<rect x="29" y="30" width="13" height="27" rx="6.5" fill="#57b878"/><rect x="38" y="46" width="14" height="10" rx="5" fill="#57b878"/><rect x="78" y="24" width="13" height="27" rx="6.5" fill="#57b878"/><rect x="68" y="40" width="14" height="10" rx="5" fill="#57b878"/><path d="M35 52 V34M84 46 V28" stroke="#3e9e5f" stroke-width="2"/>`
    +[20,30,40,50].map(y=>`<path d="M54 ${y} l-5-4M54 ${y} l-6 1M66 ${y} l5-4M66 ${y} l6 1M60 ${y-4} v-6" stroke="#f3e6c8" stroke-width="1.7"/>`).join("")
    +flower(60,9,6.5,"#f78fb0")+flower(83,25,4.5,"#f9a8c0")+pot("#c98d5a","#a96f3f"); break;
  case "catgrass": body = Array.from({length:17},(_,i)=>{const x=42+i*2.2,tx=26+i*4.4,ty=6+(i%5)*5;
      return `<path d="M${x} 60 Q${(x+tx)/2+(i%3-1)*4} 32 ${tx} ${ty}" stroke="${["#3e8b4f","#57a75e","#8fce7a"][i%3]}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;}).join("")
    +`<path d="M40 60 h40 l-5 28 h-30 Z" fill="#f9c6d4"/><path d="M45 62 h6 l-3 24 h-5Z" fill="rgba(255,255,255,.35)"/><rect x="37" y="56" width="46" height="9" rx="4" fill="#f78fb0"/><ellipse cx="60" cy="58" rx="19" ry="3.2" fill="#4a3220"/><ellipse cx="60" cy="77" rx="8" ry="6" fill="#f0708d"/>${[48,55,65,72].map(x=>`<ellipse cx="${x}" cy="69" rx="3.2" ry="4" fill="#f0708d"/>`).join("")}`; break;
  case "sunflower": body = `<path d="M60 62 C58 48 62 38 60 30" stroke="#3e7d4f" stroke-width="5" fill="none"/>${leaf(45,50,14,-32,"#2e6b3a")}${leaf(75,44,13,30,"#35784a")}`
    +Array.from({length:14},(_,i)=>petal(60,24,15,i*360/14+8,"#ffcf3f")).join("")
    +Array.from({length:11},(_,i)=>petal(60,24,12,i*360/11-6,"#ffe27a")).join("")
    +`<circle cx="60" cy="24" r="12.5" fill="#6e4423"/>`
    +Array.from({length:42},(_,i)=>{const a=i*2.4,r=10.5*Math.sqrt(i/42);return `<circle cx="${60+Math.cos(a)*r}" cy="${24+Math.sin(a)*r}" r="1.5" fill="${r>8.6?"#f2b83c":(i%2?"#8a5f2a":"#54381f")}"/>`;}).join("")
    +pot(); break;
  case "lavender": body = Array.from({length:9},(_,i)=>{const x=36+i*6,top=14+(i%3)*6;
      return `<path d="M60 62 Q${x} 42 ${x} ${top+12}" stroke="#5f8a5a" stroke-width="2.6" fill="none"/>`
      +Array.from({length:9},(_,k)=>`<ellipse cx="${x+(k%2?3.2:-3.2)}" cy="${top+k*3.4}" rx="3.4" ry="4.6" fill="${["#6a4fa8","#7c5cbf","#9b7ede"][k%3]}" transform="rotate(${k%2?24:-24} ${x+(k%2?3.2:-3.2)} ${top+k*3.4})"/>`).join("");}).join("")
    +Array.from({length:11},(_,i)=>leaf(42+i*3.6,58,9,-70+i*14,"#6e9a6a")).join("")
    +pot("#b8a9d9","#8f7ab8"); break;
  case "pothos": body = `<path d="M26 90 V38M94 90 V38M22 38 h76M26 74 h68" stroke="#8a5a2e" stroke-width="4.6" fill="none"/>`
    +`<path d="M42 22 h36 l-4 17 h-28 Z" fill="#7fb3c8"/><rect x="39" y="17" width="42" height="8" rx="4" fill="#5a8aa0"/><ellipse cx="60" cy="18" rx="18" ry="3" fill="#4a3220"/>`
    +leaf(46,13,11,-24,"#3e9455")+leaf(74,13,11,24,"#2e7d46")+leaf(60,9,10,-2,"#57a75e")
    +[32,44,76,88].map((x,i)=>`<path d="M${x<60?46:74} 26 Q${x} 44 ${x} ${62+(i%2)*14}" stroke="#3e7d4f" stroke-width="2.6" fill="none"/>`
      +[0,1,2,3].map(k=>`<g transform="translate(${x+(k%2?6:-6)} ${40+k*11+(i%2)*5}) rotate(${k%2?38:-38})"><path d="M0 -7 C-8 -9 -11 2 0 10 C11 2 8 -9 0 -7Z" fill="${k%2?"#57a75e":"#2e7d46"}"/><path d="M0 -6 V9" stroke="rgba(238,230,160,.75)" stroke-width="1.4"/><ellipse cx="${k%2?3:-3}" cy="0" rx="3" ry="4.4" fill="rgba(238,230,160,.55)"/></g>`).join("")).join(""); break;
  case "bamboo": body = [40,54,68,82].map((x,i)=>`<rect x="${x-4.4}" y="${6+i*8}" width="8.8" height="${58-i*8}" rx="4" fill="${i%2?"#8fce7a":"#57a75e"}"/><path d="M${x-1.6} ${8+i*8} V62" stroke="rgba(255,255,255,.5)" stroke-width="2"/>`
      +[0,1,2].map(k=>`<rect x="${x-4.8}" y="${22+i*8+k*15}" width="9.6" height="3.2" rx="1.6" fill="#d8e8b8"/>`).join("")
      +leaf(x+13,14+i*8,11,-38,"#2e7d46")+leaf(x-13,24+i*8,10,218,"#3e9455")+leaf(x+12,34+i*8,9,-18,"#57a75e")).join("")
    +`<path d="M38 60 h44 l-4 28 h-36 Z" fill="#5a6e5a"/><rect x="35" y="56" width="50" height="9" rx="4" fill="#43543f"/><ellipse cx="60" cy="58" rx="20" ry="3.4" fill="#9fd2e2"/>${[46,56,66,74].map(x=>`<ellipse cx="${x}" cy="72" rx="6" ry="3.4" fill="#cabfa8"/>`).join("")}`; break;
  case "tulip": body = [34,52,68,86].map((x,i)=>`<path d="M60 62 Q${x} 46 ${x} 32" stroke="#3e7d4f" stroke-width="3.6" fill="none"/>`).join("")
    +[30,48,72,90].map((x,i)=>`<path d="M60 62 Q${x} 48 ${x+(i<2?-4:4)} 34 Q${x+8} 50 62 60Z" fill="${i%2?"#57a75e":"#3e7d5a"}"/>`).join("")
    +[34,52,68,86].map((x,i)=>{const c=[["#c94f78","#f9a8c0"],["#e89a1e","#ffe27a"],["#d94f78","#fbc2d4"],["#e06a96","#fbd3de"]][i];
      return `<g transform="translate(${x} 30)"><path d="M-8 0 C-9 -12 -5 -20 0 -23 C5 -20 9 -12 8 0 C4 4 -4 4 -8 0Z" fill="${c[1]}"/><path d="M-8 0 C-9 -12 -5 -20 0 -23 C-2 -14 -2 -6 0 2 C-4 3 -7 2 -8 0Z" fill="${c[0]}" opacity=".75"/><path d="M8 0 C9 -12 5 -20 0 -23 C2 -14 2 -6 0 2 C4 3 7 2 8 0Z" fill="${c[0]}" opacity=".55"/><path d="M0 -22 V1" stroke="${c[0]}" stroke-width="1.3" opacity=".6"/></g>`;}).join("")
    +pot(); break;
  case "monstera": body = `<path d="M60 62 V26" stroke="#6e8a5a" stroke-width="6"/>`
    +[32,60,88].map((x,i)=>`<path d="M60 62 Q${x} 48 ${x} ${34+(i%2)*7}" stroke="#2e6b43" stroke-width="3.6" fill="none"/>`
      +`<g transform="translate(${x} ${22+(i%2)*7}) rotate(${(i-1)*16})"><path d="M0 16 C-17 12 -20 -8 -9 -17 C-3 -21 3 -21 9 -17 C20 -8 17 12 0 16Z" fill="${i===1?"#2e8b57":"#35784a"}"/>`
      +`<path d="M0 -19 V15" stroke="rgba(235,248,218,.6)" stroke-width="1.6"/>`
      +[-12,-5,3].map(y=>`<path d="M-16 ${y} L-6 ${y+3.4} M16 ${y} L6 ${y+3.4}" stroke="#f7f0e0" stroke-width="2.4"/>`).join("")
      +[[-8,-8],[8,-4],[-7,5],[7,8]].map(p=>`<ellipse cx="${p[0]}" cy="${p[1]}" rx="2.6" ry="4.6" fill="#f7f0e0" transform="rotate(18 ${p[0]} ${p[1]})"/>`).join("")
      +`</g>`).join("")
    +pot("#e8e2d4","#c9bda6"); break;
  case "flytrap": body = [30,52,74,94].map((x,i)=>`<path d="M60 62 Q${x} 52 ${x} 44" stroke="#57a75e" stroke-width="3.4" fill="none"/>`
      +`<path d="M60 62 Q${x-4} 50 ${x-8} 46 Q${x+2} 54 58 60Z" fill="#a8d8a8"/>`
      +`<g transform="translate(${x} 42) rotate(${(i-1.5)*9})"><path d="M-14 0 A14 11 0 0 1 14 0 Z" fill="#57a75e"/><path d="M-14 0 A14 11 0 0 0 14 0 Z" fill="#7fc97f"/><ellipse cx="0" cy="0" rx="10.5" ry="4.8" fill="#c73e5a"/><ellipse cx="0" cy="0" rx="7" ry="3" fill="#e85d75"/>`
      +Array.from({length:9},(_,k)=>`<path d="M${-13+k*3.25} ${-4-Math.sin(k/8*Math.PI)*6} l${(k-4)*.7} -7" stroke="#bfe3c0" stroke-width="1.9"/>`).join("")
      +`<path d="M-4 0 v-5M0 1 v-6M4 0 v-5" stroke="#8a2f44" stroke-width="1.4"/></g>`).join("")
    +`<path d="M60 62 C64 44 70 30 80 20" stroke="#7d9a68" stroke-width="2.6" fill="none"/>`+flower(84,16,5.4,"#ffffff","#f7d774")+flower(94,24,4.6,"#ffffff","#f7d774")
    +`<ellipse cx="102" cy="8" rx="6" ry="3" fill="#cfeaf8" opacity=".8" transform="rotate(-28 102 8)"/><ellipse cx="110" cy="10" rx="5" ry="2.6" fill="#cfeaf8" opacity=".8" transform="rotate(24 110 10)"/><ellipse cx="106" cy="13" rx="3.4" ry="5" fill="#4a4038"/><circle cx="103" cy="9" r="2" fill="#8a2f3e"/><circle cx="109" cy="9" r="2" fill="#8a2f3e"/>`
    +pot("#8a9a5b","#6e7d47"); break;
  case "palm": body = `<path d="M58 64 C56 48 58 34 62 22 L68 24 C64 36 64 50 66 64Z" fill="#8a6a4a"/>`
    +[30,40,50].map(y=>`<path d="M${57+(y-30)*.12} ${y} h10" stroke="#5a4030" stroke-width="2.6"/>`).join("")
    +Array.from({length:8},(_,i)=>{const a=-2.85+i*.44,ex=62+Math.cos(a)*42,ey=34+Math.sin(a)*24;
      let fr=`<path d="M62 26 Q${62+Math.cos(a)*28} ${20+Math.sin(a)*17} ${ex} ${ey}" stroke="#2e6b43" stroke-width="2.8" fill="none"/>`;
      for(let k=1;k<8;k++){const t=k/8,px=62+Math.cos(a)*42*t,py=26+(ey-26)*t-Math.sin(t*Math.PI)*8;
        fr+=`<path d="M${px} ${py} l${Math.cos(a+1.15)*10.5} ${Math.sin(a+1.15)*10.5+4}M${px} ${py} l${Math.cos(a-1.15)*10.5} ${Math.sin(a-1.15)*10.5+4}" stroke="${i%2?"#3da365":"#2e7d4f"}" stroke-width="2.2"/>`;}
      return fr;}).join("")
    +`<circle cx="57" cy="27" r="5" fill="#7d5a34"/><circle cx="69" cy="27" r="5" fill="#8a6238"/><circle cx="63" cy="31" r="4.6" fill="#6e4a2c"/>`
    +pot("#c98d5a","#a96f3f"); break;
  case "sakura": { const sakuraFlower=(x,y,r,c)=>Array.from({length:5},(_,i)=>{const a=-Math.PI/2+i*Math.PI*2/5;
        return `<g transform="translate(${x} ${y}) rotate(${a*57.3+90})"><path d="M0 0 C${-r*.62} ${-r*.18} ${-r*.58} ${-r*.82} ${-r*.24} ${-r*1.18} L0 ${-r*.94} L${r*.24} ${-r*1.18} C${r*.58} ${-r*.82} ${r*.62} ${-r*.18} 0 0Z" fill="${c}" stroke="#e88bab" stroke-width=".7"/><path d="M0 ${-r*.12} V${-r*.88}" stroke="#e96791" stroke-width=".8" opacity=".55"/></g>`;}).join("")
        +Array.from({length:7},(_,i)=>{const a=i*Math.PI*2/7;return `<path d="M${x} ${y} l${Math.cos(a)*r*.48} ${Math.sin(a)*r*.48}" stroke="#fff0f4" stroke-width=".8"/><circle cx="${x+Math.cos(a)*r*.52}" cy="${y+Math.sin(a)*r*.52}" r="1" fill="#d94f78"/>`;}).join("");
      body = `<path d="M58 66 q-3-13 3-23 q5-9 0-20M59 55 q-14-3-25-13M61 51 q15-5 25-15M60 42 q-11-8-15-19M61 40 q9-9 10-20M57 62 q-12 1-20-6M63 60 q12 0 19-7" stroke="#5a4030" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M57 64 q-1-12 4-22M61 50 q11-5 19-12M59 45 q-8-7-11-15" stroke="#7a5a42" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M53 58 h5M64 49 h5M55 39 h5M43 48 h4M76 43 h4" stroke="#d9b48f" stroke-width="1.4" stroke-linecap="round"/>`
    +[[24,42,7],[38,29,8],[52,17,8],[70,15,8],[88,31,8],[96,46,6],[61,32,9],[42,43,7],[79,44,7],[31,53,5],[90,55,5]]
      .map((p,i)=>sakuraFlower(p[0],p[1],p[2],["#f9c6d4","#f7a8bf","#fbd3de"][i%3])).join("")
    +[[18,58],[48,55],[72,56],[102,25],[104,62]].map(p=>`<path d="M${p[0]-4} ${p[1]} q2-4 4-1 q2-3 4 1 q-2 4-4 3 q-2 1-4-3Z" fill="#f9c6d4"/>`).join("")
    +[[45,50],[76,50],[58,24]].map(p=>leaf(p[0],p[1],7,p[0]<60?-35:35,"#67b873")).join("")
    +`<path d="M34 66 h52 l-6 20 h-40 Z" fill="#7a8ba0"/><rect x="31" y="61" width="58" height="8" rx="3" fill="#5a6e84"/>
      <rect x="37" y="72" width="46" height="2.6" fill="#d9e6f2"/><rect x="40" y="82" width="40" height="2.2" fill="#f2b8c6"/>
      <ellipse cx="43" cy="64" rx="9" ry="3" fill="#67b873"/><ellipse cx="78" cy="64" rx="10" ry="3" fill="#4e9a5f"/>
      <path d="M36 86 h8 v4 h-8ZM76 86 h8 v4 h-8Z" fill="#46586c"/>`
    +sakuraFlower(60,78,3.6,"#f9c6d4"); break; }
  case "pine": body = `<path d="M58 66 C52 52 58 40 64 30 C68 22 66 14 62 8" stroke="#4c3524" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M60 58 L34 46M62 48 L88 38M63 34 L44 22M64 26 L82 16" stroke="#4c3524" stroke-width="4" fill="none" stroke-linecap="round"/>`
    +[[32,44,21],[88,36,23],[42,20,18],[80,14,17],[60,30,16]].map(p=>{
      let pad="";for(let k=0;k<26;k++){const a=k/26*Math.PI*2,r1=p[2]*(.35+((k*37)%60)/90);
        pad+=`<path d="M${p[0]} ${p[1]} L${p[0]+Math.cos(a)*r1} ${p[1]+Math.sin(a)*r1*.42-3}" stroke="${["#1e4d33","#2e7d4f","#3da365"][k%3]}" stroke-width="2.1" stroke-linecap="round"/>`;}
      return pad;}).join("")
    +`<path d="M34 66 h52 l-6 20 h-40 Z" fill="#7a4a5c"/><rect x="31" y="61" width="58" height="8" rx="3" fill="#54303f"/><ellipse cx="44" cy="64" rx="10" ry="3" fill="#4d7d42"/><ellipse cx="76" cy="64" rx="11" ry="3" fill="#3d6b38"/><path d="M38 86 h8 v4 h-8ZM74 86 h8 v4 h-8Z" fill="#3d2833"/>`; break;
  case "orchid": body = `<path d="M52 62 C50 42 54 26 68 14M68 62 C70 44 78 32 92 26" stroke="#3e7d4f" stroke-width="3.2" fill="none"/>`
    +[[70,14],[84,20],[96,28],[60,24]].map((p,i)=>{
      let f=[[-90,"#f3c6e8"],[150,"#f3c6e8"],[30,"#f3c6e8"],[205,"#e8a2d9"],[-25,"#e8a2d9"]]
        .map(pd=>petal(p[0],p[1],10,pd[0]+90,pd[1])).join("");
      f+=`<path d="M${p[0]-4} ${p[1]+3} q4 7 8 0 q-2 8-4 9 q-2-1-4-9Z" fill="#a81e7e"/><circle cx="${p[0]}" cy="${p[1]+2}" r="2.4" fill="#f7d774"/>`;
      return f;}).join("")
    +[[98,36],[104,44]].map(p=>`<ellipse cx="${p[0]}" cy="${p[1]}" rx="4" ry="6.4" fill="#e8a2d9" transform="rotate(28 ${p[0]} ${p[1]})"/>`).join("")
    +leaf(40,56,16,-24,"#2e6b43")+leaf(80,56,16,24,"#35784a")+leaf(48,50,13,-48,"#3da365")+leaf(72,50,13,48,"#2e8b57")
    +`<path d="M44 64 q-6 10-4 20M78 64 q7 9 5 19" stroke="#c9d4c2" stroke-width="3.4" fill="none" stroke-linecap="round"/>`
    +pot("#f3e2c7","#d9b48f"); break;
  default: body = `<path d="M58 64 C56 50 58 40 62 32M60 46 L42 34M61 40 L80 28M62 34 L52 20M62 32 L74 18" stroke="#4c3524" stroke-width="4.6" fill="none" stroke-linecap="round"/>`
    +[[36,30,-38],[48,18,-18],[66,12,8],[84,22,34],[92,36,52],[30,44,-58],[60,24,-4],[76,36,24]].map((p,i)=>leaf(p[0],p[1],13-(i%3)*1.6,p[2],["#1e5c38","#2e8b57","#3da365"][i%3])).join("")
    +pot();
  }
  return `<svg viewBox="0 0 120 96">${shadow}${body}</svg>`;
}
function furnSvg(t, style, variant){
  if(t==="plant") return plantSvg(variant || "classic"); // 盆栽不換風格，換不同樣子的款式
  if(isFixedDecor(t)) return furnSvgBase(t); // 只有盆栽不換風格（上方已處理款式）
  let svg = furnSvgBase(t);
  if(!style || style==="classic" || !STYLE_PAL[style]) return svg;
  const [main,dark,accent,light] = STYLE_PAL[style];
  const map = { "#b07a45":main, "#8a5a2e":dark, "#c98d5a":main, "#e8b07d":light, "#a96f3f":dark,
    "#f78fb0":accent, "#dfeef5":light, "#8fc7dd":accent, "#bfe3f2":light, "#f9c6d4":light,
    "#fdeef2":light, "#fff3dd":light, "#fff7ec":light, "#d9b48f":dark, "#8fc7dd":main, "#6ea8bd":dark, "#f9a8c0":accent, "#d98aa5":dark, "#d98a5a":main, "#b96f3f":dark, "#a8ccd8":dark, "#e8f4f8":light, "#fff3dd":light };
  for(const k in map) svg = svg.split(k).join(map[k]);
  if(t==="shelf") svg = svg.replace(/<rect x="10" y="4"[^>]*\/>/, "").replace(/<text[^>]*>零食<\/text>/, ""); // 貨架造型 overlay 取代原招牌條並重畫字，避免雙字/色條重疊
  return svg.replace("</svg>", styleOverlaySvg(style,t)+"</svg>");
}

// 地板／牆壁風格預覽圖（布置選單與主題包用，與 3D 紋理同設計：榻榻米/棋盤格/發光格/水泥、障子/留白/粉紅/光牆/紅磚）
function roomSvg(kind, style){
  const F = {
    classic:`<rect width="120" height="96" fill="#c98d5a"/>${[0,1,2,3].map(i=>`<rect y="${i*24}" width="120" height="24" fill="${i%2?"#bd814f":"#d29a66"}"/><rect y="${i*24}" width="120" height="2.5" fill="#8a5a2e"/><rect x="${(i*47)%90+10}" y="${i*24}" width="2.5" height="24" fill="#8a5a2e"/>`).join("")}`,
    popjapan:`<rect width="120" height="96" fill="#5f7a4a"/>${[0,1].map(r=>[0,1].map(c=>`<rect x="${4+c*58}" y="${4+r*46}" width="54" height="42" fill="#d8cf9e"/><rect x="${4+c*58}" y="${4+r*46}" width="54" height="42" fill="none" stroke="#5f7a4a" stroke-width="5"/>${[0,1,2,3].map(i=>`<rect x="${8+c*58}" y="${11+r*46+i*9}" width="46" height="1.6" fill="#b8ad7c"/>`).join("")}`).join("")).join("")}`,
    mint:`<rect width="120" height="96" fill="#dff5ec"/>${[0,1,2].map(i=>`<rect y="${i*32}" width="120" height="32" fill="${i%2?"#e2d2b2":"#efe3cb"}"/><rect y="${i*32}" width="120" height="2" fill="#c8ab84"/><rect x="${(i*53)%80+15}" y="${i*32}" width="2" height="32" fill="#c8ab84"/>`).join("")}`,
    popretro:`${Array.from({length:48},(_,i)=>{const x=i%8,y=Math.floor(i/8);return `<rect x="${x*15}" y="${y*16}" width="15" height="16" fill="${(x+y)%2?"#2a9d8f":"#fdf3e3"}"/>`;}).join("")}`,
    xmas:`<rect width="120" height="96" fill="#6e3b22"/>${[0,1,2,3].map(i=>`<rect y="${i*24}" width="120" height="24" fill="${i%2?"#63331d":"#7a4527"}"/><rect y="${i*24}" width="120" height="2.5" fill="#472512"/><rect x="${(i*47)%90+10}" y="${i*24}" width="2.5" height="24" fill="#472512"/>`).join("")}<rect x="26" y="18" width="68" height="60" rx="8" fill="#b83a2e"/><rect x="26" y="18" width="68" height="60" rx="8" fill="none" stroke="#ffd166" stroke-width="3"/><rect x="34" y="26" width="52" height="44" rx="6" fill="none" stroke="#2e6b43" stroke-width="3" stroke-dasharray="7 5"/>`,
  };
  const W = {
    classic:`<rect width="120" height="96" fill="#f2ecdf"/><rect y="70" width="120" height="26" fill="#e8b07d"/><rect y="67" width="120" height="4" fill="#c98d5a"/>`,
    popjapan:`<rect width="120" height="96" fill="#f7efdc"/>${[0,1,2,3].map(i=>`<rect x="${i*30}" width="5" height="96" fill="#6e3b22"/>`).join("")}${[0,1,2].map(i=>`<rect y="${i*32}" width="120" height="5" fill="#6e3b22"/>`).join("")}<rect x="88" y="36" width="24" height="22" fill="#c73e2e"/><circle cx="100" cy="47" r="6" fill="#f6c453"/>`,
    mint:`<rect width="120" height="96" fill="#f2fff9"/><path d="M18 96 V44 Q18 12 46 12 Q74 12 74 44 V96Z" fill="#dfe8dc"/><path d="M82 96 V52 Q82 26 100 26 Q118 26 118 52 V96Z" fill="#efe3cb"/>${[0,1,2,3,4,5].map(i=>`<rect x="${6+i*20}" y="78" width="3" height="18" fill="#c8ab84"/>`).join("")}`,
    popretro:`<rect width="120" height="96" fill="#dbe9f5"/><rect y="58" width="120" height="7" fill="#2a9d8f"/>${Array.from({length:8},(_,i)=>`<rect x="${i*15}" y="81" width="15" height="15" fill="${i%2?"#2b2b2b":"#fff"}"/>`).join("")}<ellipse cx="60" cy="28" rx="34" ry="14" fill="none" stroke="#ff4d8d" stroke-width="4"/><text x="60" y="33" font-size="13" font-weight="900" fill="#ff4d8d" text-anchor="middle">OPEN</text>`,
    xmas:`<rect width="120" height="96" fill="#f7ead2"/>${Array.from({length:13},(_,i)=>{const x=5+i*9.2,y=12+Math.sin(i/12*Math.PI)*13;return `<circle cx="${x}" cy="${y}" r="5" fill="#2e6b43"/>`+(i%2?`<circle cx="${x}" cy="${y+1}" r="2.4" fill="${i%4===1?"#e85d75":"#ffd166"}"/>`:"");}).join("")}<rect y="64" width="120" height="32" fill="#245c39"/><rect y="61" width="120" height="3" fill="#a93226"/><rect y="64" width="120" height="2" fill="#ffd166"/><circle cx="60" cy="44" r="14" fill="none" stroke="#2e6b43" stroke-width="8"/>${[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return `<circle cx="${60+Math.cos(a)*14}" cy="${44+Math.sin(a)*14}" r="2.8" fill="${i%2?"#ffd166":"#e85d75"}"/>`;}).join("")}<path d="M60 58 l-8-6 v12 Z M60 58 l8-6 v12 Z" fill="#c73e2e"/><circle cx="60" cy="58" r="3.4" fill="#ffd166"/>`,
  };
  F.japanese = F.popjapan; W.japanese = W.popjapan; // 日式和風地板/牆壁與 D 同設計（榻榻米＋障子）
  F.tech = `<rect width="120" height="96" fill="#1b2432"/>${[0,1,2,3].map(i=>`<rect x="${i*30}" width="2.5" height="96" fill="#22d3ee"/><rect y="${i*24}" width="120" height="2.5" fill="#22d3ee"/>`).join("")}${[[15,12],[75,36],[45,60],[105,84],[15,84]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#a5f3fc"/>`).join("")}`;
  W.tech = `<rect width="120" height="96" fill="#232e3f"/>${[0,1,2].map(i=>`<rect x="${8+i*38}" y="8" width="32" height="80" fill="#2b3442" stroke="#3d4a5f" stroke-width="2"/>`).join("")}<rect y="30" width="120" height="3" fill="#22d3ee"/><rect y="66" width="120" height="3" fill="#22d3ee" opacity=".65"/><circle cx="60" cy="48" r="5" fill="#22d3ee"/>`;
  const hit = (kind==="floor"?F:W)[style]; if(hit) return `<svg viewBox="0 0 120 96">${hit}</svg>`;
  const p = STYLE_PAL[style]||["#c98d5a","#8a5a2e","#f78fb0","#fff3dd"];
  const generic = kind==="floor"
    ? `<rect width="120" height="96" fill="${p[3]}"/>${[0,1,2,3].map(i=>`<rect y="${i*24}" width="120" height="24" fill="${i%2?p[0]:p[3]}" opacity="${i%2?.55:1}"/><rect y="${i*24}" width="120" height="2.5" fill="${p[1]}"/>`).join("")}<rect x="26" y="18" width="68" height="60" rx="8" fill="${p[2]}" opacity=".35"/><rect x="26" y="18" width="68" height="60" rx="8" fill="none" stroke="${p[2]}" stroke-width="3"/>`
    : `<rect width="120" height="96" fill="${p[3]}"/><rect y="64" width="120" height="32" fill="${p[0]}"/><rect y="61" width="120" height="3" fill="${p[2]}"/>${[20,40,60,80,100].map(x=>`<circle cx="${x}" cy="30" r="7" fill="${p[2]}" opacity=".5"/>`).join("")}`;
  return `<svg viewBox="0 0 120 96">${generic}</svg>`;
}

const dayKey = () => { const d = new Date(); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); };
const clone = o => JSON.parse(JSON.stringify(o));
// 數值上限與異常偵測（2026-12-14 同步暴增事故）：正常經營不可能達到的量級一律視為壞存檔，
// norm() 會把它合理化，避免天文數字繼續被差異合併疊加。跨欄位交叉檢查：
// 累計營收不可能遠超「服務客人數 × 單客最高收入」，金錢不可能遠超「開店基金 + 累計營收」。
const STORE_CAP = { money:9999999, total:99999999, served:9999999, storage:9999 };
function absurdStore(st){
  if(!st || typeof st !== "object") return false;
  if(st.adminRev && Math.abs((+st.rev||0) - (+st.adminRev||0)) <= 2) return false; // 後台剛編輯的版本是負責人有意設定，不當壞存檔修
  const money = +st.money || 0, total = +st.total || 0, served = +st.served || 0;
  if(money > STORE_CAP.money || total > STORE_CAP.total || served > STORE_CAP.served) return true;
  if(total > 50000 && total > served*500 + 20000 + (+st.adminTotal||0)) return true;
  if(money > 50000 && money > total + 50000 + (+st.adminMoney||0)) return true;
  return PROD.some(p => (+(st.storage && st.storage[p.id]) || 0) > 99999 || (+(st.shelf && st.shelf[p.id]) || 0) > 999);
}
function norm(st){
  const absurd = absurdStore(st);
  if(!st || typeof st !== "object") st = {};
  const s = Object.assign({ v:1, money:200, total:0, served:0, lv:1, staff:0, petOn:false,
    shelf:{}, shelfStock:null, popCook:[], storage:{}, orders:[], deco:{}, reg:{}, regDone:{}, letters:[], feverUntil:0, staffHire:null,
    lastAt:Date.now(), coinDay:"", coinGot:0, servedMark:0, daily:null, regAff:{}, regOrder:null, event:null, staffLv:{snow:1,flower:1}, recipes:{}, signName:"喵喵便利商店", signStyle:"pink", signStyles:{}, sound:{sfx:true}, ach:{}, layout:null, furnStyles:{}, plants:{}, floorStyle:"classic", wallStyle:"classic", layoutRev:0, opened:false, paused:false, v2empty:0, adminRev:0, resetRev:0, petRev:0, petCat:null, petCats:null, rev:0, vseq:0, writer:"", ops:[], coinGrant:null, adminMoney:0, adminTotal:0, mainLvRewarded:1, sales:null }, st);
  if(!s.shelf || typeof s.shelf !== "object") s.shelf = {};
  if(!s.storage || typeof s.storage !== "object") s.storage = {};
  if(!s.deco || typeof s.deco !== "object") s.deco = {};
  if(!s.reg || typeof s.reg !== "object") s.reg = {};
  if(!s.regDone || typeof s.regDone !== "object") s.regDone = {};
  s.lv = Math.min(5, Math.max(1, Math.floor(+s.lv) || 1));
  PROD.forEach(p=>{ s.storage[p.id] = Math.min(STORE_CAP.storage, Math.max(0, Math.floor(+s.storage[p.id] || 0))); });
  // 初始存貨全為 0：玩家自己訂貨上架
  s.money = Math.min(STORE_CAP.money, Math.max(0, Math.floor(+s.money || 0)));
  s.total = Math.min(STORE_CAP.total, Math.max(0, Math.floor(+s.total || 0)));
  s.served = Math.min(STORE_CAP.served, Math.max(0, Math.floor(+s.served || 0)));
  s.coinGot = Math.min(100000, Math.max(0, Math.floor(+s.coinGot || 0)));
  s.servedMark = Math.min(STORE_CAP.served, Math.max(0, Math.floor(+s.servedMark || 0)));
  REGULARS.forEach(r=>{ s.reg[r.id] = Math.min(9999, Math.max(0, Math.floor(+s.reg[r.id] || 0))); });
  s.feverUntil = Math.min(Date.now()+3600e3, Math.max(0, +s.feverUntil || 0));
  if(absurd){ // 已暴增的存檔合理化：保留等級/布置/店員/裝飾/任務完成狀態，只把暴增數值壓回經營上可能的範圍
    s.served = Math.min(s.served, 100000);
    const maxPrice = Math.max(...PROD.filter(p=>p.lv<=s.lv).map(p=>p.price));
    s.total = Math.min(s.total, s.served*maxPrice*2 + 3000); // 單客收入上限（狂熱+小費）+ 熟客獎勵/離線營收緩衝
    // 金錢上限 = 開店基金 + 累計營收 − 已投資（家具/店員/裝飾），用暴增的錢買的東西不能再換回一份錢
    const invested = (Array.isArray(s.layout) ? s.layout.reduce((a,i)=>a+((i && FBY[i.type]) ? FBY[i.type].cost : 0),0) : 0)
      + STAFF_DEFS.reduce((a,d)=>a+(((s.staffHire && s.staffHire[d.id]) || (!s.staffHire && d.id==="snow" && (s.staff||0)>=1) || (!s.staffHire && d.id==="flower" && (s.staff||0)>=2)) ? d.cost : 0),0)
      + DECO.reduce((a,d)=>a+((s.deco && s.deco[d.id]) ? d.cost : 0),0)
      + FURN_STYLES.reduce((a,d)=>a+((s.furnStyles && s.furnStyles[d.id]) ? d.cost
          : STYLE_ITEMS.filter(t=>s.furnStyles && s.furnStyles[d.id+":"+t]).length*styleSingleCost(d)),0)
      + PLANT_VARIANTS.reduce((a,d)=>a+((s.plants && s.plants[d.id]) ? d.cost : 0),0);
    s.money = Math.min(s.money, Math.max(1000, 3000 + (+s.adminMoney||0) + s.total - invested));
    PROD.forEach(p=>{ s.storage[p.id] = Math.min(s.storage[p.id], 99); });
    REGULARS.forEach(r=>{ s.reg[r.id] = Math.min(s.reg[r.id], r.goal); });
    s.coinGot = Math.min(s.coinGot, 100);
    s.servedMark = Math.min(s.servedMark, s.served);
  }
  // 店員改版：舊存檔 staff 數量轉成小雪/花花（雇用過的店員不吃虧：1 位→小雪，2 位以上→小雪+花花）
  if(!s.staffHire || typeof s.staffHire !== "object") s.staffHire = { snow:(s.staff||0)>=1, flower:(s.staff||0)>=2 };
  s.staffHire = { snow:!!s.staffHire.snow, flower:!!s.staffHire.flower };
  s.staff = (s.staffHire.snow?1:0) + (s.staffHire.flower?1:0); // 相容後台舊欄位
  s.orders = Array.isArray(s.orders) ? s.orders.filter(o=>o && PBY[o.id]).slice(0,50)
    .map(o=>({ oid:String(o.oid || (o.id+"|"+o.at+"|"+o.n)), id:o.id,
               n:Math.min(30, Math.max(1, Math.floor(+o.n || 1))), at:Math.min(Date.now()+3600e3, Math.max(0, +o.at || 0)) })) : [];
  s.orders = s.orders.filter((o,i,a)=>a.findIndex(x=>x.oid===o.oid)===i); // 同一張訂單只入庫一次，重複 oid 直接去掉
  s.letters = Array.isArray(s.letters) ? [...new Set(s.letters.filter(l=>LETTERS.includes(l)))] : [];
  if(+s.lastAt > Date.now()+7*86400e3) s.lastAt = Date.now();
  s.paused = !!s.paused;
  s.layoutRev = Math.max(0, +s.layoutRev || 0); s.adminRev = Math.max(0, +s.adminRev || 0); s.resetRev = Math.max(0, +s.resetRev || 0);
  s.petRev = Math.max(0, +s.petRev || 0); s.petOn = !!s.petOn; s.rev = Math.max(0, +s.rev || 0);
  // 駐店寵物快照存進共用存檔：多人看到同一隻（名字/顏色），不各讀各的本機 petCat
  s.petCat = petSnap(s.petCat);
  s.petCats = normPetCats(s.petCats);
  if(!s.petCats.length && s.petOn && s.petCat) s.petCats = [s.petCat]; // 舊版單隻駐店自動轉成多選清單
  s.petOn = s.petCats.length>0;
  if(s.petCats.length) s.petCat = s.petCats[0]; // 相容舊版/後台只看第一隻
  // 家具風格解鎖：整套 furnStyles[style] 或單件 furnStyles[style:type]，只留合法鍵
  s.furnStyles = (s.furnStyles && typeof s.furnStyles==="object") ? Object.fromEntries(
    Object.entries(s.furnStyles).filter(([k,v])=>!!v).map(([k])=>{ // 移除四風格的已購解鎖轉到對應新款
      const [sty0,ty] = k.split(":"); const sty = STYLE_REMOVED_MAP[sty0] || sty0;
      return [ty===undefined ? sty : sty+":"+(ty==="floatshelf"?"shelf":ty), true]; }) // K懸浮層板改為零食貨架本體外觀：單件風格解鎖轉到零食貨架
    .filter(([k])=>{ const [sty,ty] = k.split(":");
      return SBY[sty] && sty!=="classic" && (ty===undefined || STYLE_ITEMS.includes(ty)); })) : {};
  if(!s.japanRestoreApplied){ // 上一版誤把日式和風轉成 D：已轉走的購買紀錄一次鏡像回日式和風（原購買恢復，可免費切回；之後新買 D 不再附贈）
    Object.keys(s.furnStyles).filter(k=>k==="popjapan"||k.startsWith("popjapan:")).forEach(k=>{
      s.furnStyles[k.replace(/^popjapan/,"japanese")] = true; });
    s.japanRestoreApplied = true; }
  if(!s.techRestoreApplied){ // 科技未來留著：上一版已轉成 K 的購買紀錄一次鏡像回科技未來（原購買恢復，可免費切回；之後新買 K 不再附贈）
    Object.keys(s.furnStyles).filter(k=>k==="poptech"||k.startsWith("poptech:")).forEach(k=>{
      s.furnStyles[k.replace(/^poptech/,"tech")] = true; });
    s.techRestoreApplied = true; }
  // 盆栽款式解鎖：只留合法款式（經典免費不用記）
  s.plants = (s.plants && typeof s.plants==="object") ? Object.fromEntries(
    Object.entries(s.plants).filter(([k,v])=>v && PVBY[k] && k!=="classic").map(([k])=>[k,true])) : {};
  // 地板／牆壁目前風格；未解鎖（或已移除的風格）退回原木經典
  s.floorStyle = STYLE_REMOVED_MAP[s.floorStyle] || s.floorStyle;
  s.wallStyle = STYLE_REMOVED_MAP[s.wallStyle] || s.wallStyle;
  s.floorStyle = styleUnlocked(s, s.floorStyle, "floor") ? s.floorStyle : "classic";
  s.wallStyle = styleUnlocked(s, s.wallStyle, "wall") ? s.wallStyle : "classic";
  // 新增系統欄位正規化（每日/熟客好感/活動/店員升級/配方/招牌/音效/成就）
  dailyOf(s, Date.now()); eventOf(s, Date.now());
  if(!s.regAff || typeof s.regAff!=="object") s.regAff = {};
  REGULARS.forEach(r=>{ s.regAff[r.id] = Math.min(999, Math.max(0, Math.floor(+s.regAff[r.id]||0))); });
  s.regOrder = (s.regOrder && REGULARS.some(r=>r.id===s.regOrder.reg) && PBY[s.regOrder.prod])
    ? { reg:s.regOrder.reg, prod:s.regOrder.prod, n:Math.min(20,Math.max(1,Math.floor(+s.regOrder.n||1))),
        reward:Math.min(100000,Math.max(0,Math.floor(+s.regOrder.reward||0))), day:String(s.regOrder.day||"") } : null;
  if(!s.staffLv || typeof s.staffLv!=="object") s.staffLv = {};
  s.staffLv = { snow:Math.min(5,Math.max(1,Math.floor(+s.staffLv.snow||1))), flower:Math.min(5,Math.max(1,Math.floor(+s.staffLv.flower||1))) };
  // 店員服裝已移除；舊存檔欄位原樣保留（不顯示、不套用），日後若加回可延續已購買紀錄
  if(s.staffOutfits && typeof s.staffOutfits!=="object") delete s.staffOutfits;
  if(s.staffOutfit && typeof s.staffOutfit!=="object") delete s.staffOutfit;
  s.recipes = (s.recipes && typeof s.recipes==="object")
    ? Object.fromEntries(Object.entries(s.recipes).filter(([k,v])=>v && RBY[k]).map(([k])=>[k,true])) : {};
  delete s.delivery; // 外送訂單已移除：舊存檔欄位清掉，不顯示、不套用
  s.signName = String(s.signName || "喵喵便利商店").replace(/[<>]/g,"").trim().slice(0,16) || "喵喵便利商店";
  s.signStyles = (s.signStyles && typeof s.signStyles==="object")
    ? Object.fromEntries(Object.entries(s.signStyles).filter(([k,v])=>v && SIGNBY[k] && k!=="pink").map(([k])=>[k,true])) : {};
  s.signStyle = (SIGNBY[s.signStyle] && (s.signStyle==="pink" || s.signStyles[s.signStyle])) ? s.signStyle : "pink";
  s.sound = { sfx:!(s.sound && s.sound.sfx===false) }; // 商店背景音樂已移除（2026-12-15 使用者要求），舊存檔 music 欄位清掉、不要加回
  s.ach = (s.ach && typeof s.ach==="object")
    ? Object.fromEntries(Object.entries(s.ach).filter(([k,v])=>v && ACHS.some(a=>a.id===k)).map(([k])=>[k,true])) : {};
  s.layout = Array.isArray(s.layout) ? s.layout.map(i=>i && i.type==="floatshelf" ? { ...i, type:"shelf" } : i).filter(i=>i && FBY[i.type]).slice(0,180).map(i=>({ // 已布置的K懸浮層板直接變零食貨架（同id庫存保留）
    id:String(i.id||furnId()), type:i.type,
    x:Math.min(96,Math.max(4,+i.x||50)), y:Math.min(97,Math.max(6,+i.y||50)),
    r:((+i.r||0)%360+360)%360, sc:1, z:Math.floor(+i.z||0),
    style: isFixedDecor(i.type) ? "classic" : (styleUnlocked(s, STYLE_REMOVED_MAP[i.style]||i.style, i.type) ? (STYLE_REMOVED_MAP[i.style]||i.style) : "classic"),
    variant: i.type==="plant" && plantUnlocked(s, i.variant) ? i.variant : "classic" })) : []; // 每件家具自己的風格（盆栽改款式 variant）；未解鎖退回經典
  s.layout = s.layout.filter((i,ix,a)=>a.findIndex(x=>x.id===i.id)===ix);
  if(!s.popXmasApplied && s.layout.some(i=>i.type==="popcorn")){ // 聖誕 E 直接套用到爆米花機（免費解鎖這一件，之後可換回 A 或 B–L）
    s.furnStyles["xmas:popcorn"] = true;
    s.layout.forEach(i=>{ if(i.type==="popcorn") i.style = "xmas"; });
    s.popXmasApplied = true; }
  delete s.popAt; // 舊自動生產時間清除；現在是補貨上架後製作 1 分鐘（popCook 批次）
  ensureShelfStock(s);
  { // 製作中批次正規化：只留還在的爆米花機＋爆米花口味；可賣+製作中不超過容量，超出回倉庫不消失
    const popIds = new Set(s.layout.filter(i=>i.type==="popcorn").map(i=>i.id));
    const seenBatch = new Set(), rawCook = Array.isArray(s.popCook) ? s.popCook : []; s.popCook = [];
    rawCook.forEach(b=>{
      if(!b || !popIds.has(b.itemId) || !PBY[b.prod] || !PBY[b.prod].machine) { if(b && PBY[b.prod]) s.storage[b.prod]=Math.min(9999,(s.storage[b.prod]||0)+Math.max(0,Math.floor(+b.n||0))); return; }
      const id = String(b.id||"").slice(0,80); if(!id || seenBatch.has(id)) return; seenBatch.add(id);
      let n = Math.max(0, Math.floor(+b.n||0));
      const room = Math.max(0, capOf(s)-stockOf(s,b.itemId,b.prod)-popCookingOf(s,b.itemId,b.prod));
      if(n>room){ s.storage[b.prod]=Math.min(9999,(s.storage[b.prod]||0)+(n-room)); n=room; }
      if(n>0) s.popCook.push({ id, itemId:b.itemId, prod:b.prod, n,
        readyAt:Math.min(Date.now()+POP_COOK_MS, Math.max(0,+b.readyAt||0)) });
    });
  } // 每座貨架獨立庫存：舊全域庫存遷移、移除貨架的貨回倉庫、合計重算
  // 操作式同步欄位：vseq 沿伺服器存檔鏈遞增（不用時鐘比新舊）、ops 記錄已套用操作（重送不重複套用）
  s.vseq = Math.max(0, Math.floor(+s.vseq || 0)); s.writer = String(s.writer || "").slice(0,80);
  s.ops = Array.isArray(s.ops) ? s.ops.filter(x=>x && typeof x.i==="string").map(x=>({ i:x.i.slice(0,80), o:x.o?1:0 })).slice(-300) : [];
  s.coinGrant = (s.coinGrant && typeof s.coinGrant.id==="string") ? { id:s.coinGrant.id.slice(0,80), n:Math.min(5000,Math.max(0,Math.floor(+s.coinGrant.n||0))) } : null; // 上限放寬：主等級補領多級時貓幣不被截斷
  s.mainLvRewarded = Math.min(99999, Math.max(1, Math.floor(+s.mainLvRewarded||1))); // 已領主等級獎勵到哪一級（舊存檔預設 1，進店補領）
  { const sa = salesOf(s); // 銷售報表清理：只留合法日期/商品與合理範圍，最近 30 天
    const clampN = (v,max)=>Math.min(max,Math.max(0,Math.floor(+v||0)));
    Object.keys(sa.days).forEach(k=>{ const d = sa.days[k];
      if(!dayKeyParse(k) || !d || typeof d!=="object"){ delete sa.days[k]; return; }
      d.earn = clampN(d.earn,99999999); d.served = clampN(d.served,9999999);
      d.items = (d.items && typeof d.items==="object") ? Object.fromEntries(PROD.filter(pr=>+d.items[pr.id]>0).map(pr=>[pr.id,clampN(d.items[pr.id],9999999)])) : {};
    });
    const keys = Object.keys(sa.days).sort((a,b)=>dayKeyParse(a)-dayKeyParse(b));
    keys.slice(0, Math.max(0, keys.length-30)).forEach(k=>delete sa.days[k]);
    sa.soldN = Object.fromEntries(PROD.filter(pr=>+sa.soldN[pr.id]>0).map(pr=>[pr.id,clampN(sa.soldN[pr.id],9999999)]));
    sa.soldEarn = Object.fromEntries(PROD.filter(pr=>+sa.soldEarn[pr.id]>0).map(pr=>[pr.id,clampN(sa.soldEarn[pr.id],99999999)]));
    // 舊存檔今天已賣的先用每日任務進度補上，報表今天不會從 0 開始（之後結帳由 recordSale 累加，不重複）
    const today = dayKeyOf(Date.now());
    if(!sa.days[today] && s.daily && s.daily.day===today && s.daily.prog && (+s.daily.prog.earn>0))
      sa.days[today] = { earn:clampN(s.daily.prog.earn,99999999), served:clampN(s.daily.prog.serve,9999999), items:{} };
  }
  s.adminMoney = Math.min(STORE_CAP.money, Math.max(0, Math.floor(+s.adminMoney || 0)));
  s.adminTotal = Math.min(STORE_CAP.total, Math.max(0, Math.floor(+s.adminTotal || 0)));
  if(!s.v2empty){ s.v2empty = 1; s.layout = []; s.opened = false; s.money = Math.max(s.money||0, 3000); } // 改版：從空店面開始自己布置，給開店基金
  return s;
}
const FURN_CAPS = [15,25,40,60,80]; // 家具+裝飾合併上限依店面擴充等級 Lv1..5
const capIdxOf = s => Math.min(5,Math.max(1,s.lv||1))-1;
const furnCapOf = s => FURN_CAPS[capIdxOf(s)];
const furnCountOf = s => s.layout.length;
const canAddFurn = s => furnCountOf(s)<furnCapOf(s);
const prodAvailable = (s,p) => p.lv<=s.lv
  && (!p.season || p.season.includes(new Date().getMonth()+1) || (s.storage[p.id]||0)>0 || (s.shelf[p.id]||0)>0)
  && (!p.recipe || (s.recipes && s.recipes[p.recipe]))
  && (!p.machine || (s.layout||[]).some(i=>i.type==="popcorn") || (s.storage[p.id]||0)>0 || (s.shelf[p.id]||0)>0); // 爆米花要先布置爆米花機
const unlocked = s => PROD.filter(p=>prodAvailable(s,p));
const dayKeyAt = ts => { const d = new Date(ts); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); };
// ----------庫存警示----------
// 已解鎖商品：貨架合計 0 = 已空（紅）、低於總容量兩成或剩 2 以下 = 快沒了（黃）；
// 倉庫有貨建議補貨、倉庫沒貨又沒進貨中建議訂貨、進貨中就等貨車。還沒布置對應貨架但倉庫有貨也提醒。
function stockAlerts(st){
  const cap = capOf(st), out = [];
  unlocked(st).forEach(pr=>{ // 爆米花也要訂貨，庫存低一樣警示
    const items = shelfItems(st, pr.id), shelf = totalShelf(st, pr.id);
    const storage = st.storage[pr.id]||0;
    const incoming = (st.orders||[]).filter(o=>o.id===pr.id).reduce((a,o)=>a+(+o.n||0),0);
    if(!items.length){ if(storage>0) out.push({ prod:pr.id, level:"warn", shelf:0, storage, incoming, capTotal:0, reason:"noshelf" }); return; }
    const capTotal = items.length*cap;
    const lowAt = Math.max(2, Math.ceil(capTotal*0.2));
    if(shelf===0) out.push({ prod:pr.id, level:"crit", shelf, storage, incoming, capTotal, reason:"empty" });
    else if(shelf<=lowAt) out.push({ prod:pr.id, level:"warn", shelf, storage, incoming, capTotal, reason:"low" });
  });
  return out.sort((a,b)=>(a.level===b.level ? a.shelf-b.shelf : a.level==="crit"?-1:1));
}
const layoutReady = layout => layout.some(i=>i.type==="counter") && layout.some(i=>SHELF_TYPES.includes(i.type));
// ----------布置碰撞：家具／裝飾不能重疊（地毯是平面的，家具可以壓在地毯上，不算碰撞）----------
// 佔地 [寬, 深]（世界單位，對應 store3d FURN_DIM 的寬/深；扭蛋機/許願池建模有整體縮放，已乘進去）。
// 用旋轉矩形（OBB）做 SAT 碰撞，旋轉 15° 的家具也算得準；佔地縮 2% 讓貨架可以貼齊排成一排。
const FURN_FOOT = { shelf:[2.36,.62], fridge:[1.74,.79], bakery:[2.6,1.05], ice:[2.14,1.04], coffee:[2,.95],
  counter:[2.8,1.05], plant:[.85,.85], table:[1.9,1.9], xmastree:[1.56,1.56], aquarium:[2.5,1.15],
  gacha:[1.58,1.06], claw:[1.7,1.2], fireplace:[2.5,1.5], wishing:[2.67,2.67], popcorn:[1.7,1.15] };
function furnObb(it, lv){
  const f = FURN_FOOT[it.type]; if(!f) return null; // rug 等平面裝飾不佔地
  const idx = Math.min(5,Math.max(1,lv||1))-1, rad = ((+it.r||0)%360)*Math.PI/180;
  return { cx:((+it.x||50)/100-.5)*ROOM_W[idx], cz:((+it.y||50)/100-.5)*ROOM_D[idx],
    hw:f[0]*.49, hd:f[1]*.49, ax:[Math.cos(rad),Math.sin(rad)], az:[-Math.sin(rad),Math.cos(rad)], idx };
}
function obbPen(a, b){ // 兩矩形穿透深度；沒碰到（或只貼齊）回 0
  const dx = b.cx-a.cx, dz = b.cz-a.cz; let pen = Infinity;
  for(const u of [a.ax,a.az,b.ax,b.az]){
    const ra = a.hw*Math.abs(u[0]*a.ax[0]+u[1]*a.ax[1]) + a.hd*Math.abs(u[0]*a.az[0]+u[1]*a.az[1]);
    const rb = b.hw*Math.abs(u[0]*b.ax[0]+u[1]*b.ax[1]) + b.hd*Math.abs(u[0]*b.az[0]+u[1]*b.az[1]);
    const ov = ra+rb-Math.abs(dx*u[0]+dz*u[1]);
    if(ov<=.02) return 0;
    pen = Math.min(pen, ov-.02);
  }
  return pen;
}
// 候選位置的重疊總量（0 = 完全沒重疊也沒出牆）。舊存檔已重疊的家具靠「總量變小」判斷能不能往外拖，不會被卡死。
function furnOverlapScore(layout, cand, lv, excludeId){
  const a = furnObb(cand, lv); if(!a) return 0;
  let score = 0;
  for(const o of layout||[]){
    if(o.id===excludeId || o.id===cand.id) continue;
    const b = furnObb(o, lv); if(b) score += obbPen(a,b);
  }
  const maxX = (ROOM_W[a.idx]+1.6)/2-.08, maxZ = (ROOM_D[a.idx]+1.6)/2-.08; // 店面牆壁（比可布置範圍多 0.8 邊距）
  for(const sx of [-1,1]) for(const sz of [-1,1]){
    const px = a.cx+sx*a.hw*a.ax[0]+sz*a.hd*a.az[0], pz = a.cz+sx*a.hw*a.ax[1]+sz*a.hd*a.az[1];
    score += Math.max(0,Math.abs(px)-maxX) + Math.max(0,Math.abs(pz)-maxZ);
  }
  return score;
}
const furnSpotFree = (layout, cand, lv, excludeId) => furnOverlapScore(layout, cand, lv, excludeId)<=.001;
// 新增／複製時自動找空位：從偏好位置附近往外找最近的空格，找不到回 null（不扣錢）
function findFurnSpot(st, type, r, prefX, prefY){
  const idx = Math.min(5,Math.max(1,st.lv||1))-1, cands = [{x:prefX,y:prefY}];
  for(let x=6;x<=94;x+=2) for(let y=8;y<=95;y+=2.5) cands.push({x,y});
  cands.sort((a,b)=>(((a.x-prefX)*ROOM_W[idx]/100)**2+((a.y-prefY)*ROOM_D[idx]/100)**2)
                   -(((b.x-prefX)*ROOM_W[idx]/100)**2+((b.y-prefY)*ROOM_D[idx]/100)**2));
  for(const c of cands){
    const cand = { id:"__new", type, x:Math.min(96,Math.max(4,c.x)), y:Math.min(97,Math.max(6,c.y)), r:r||0 };
    if(furnSpotFree(st.layout, cand, st.lv)) return { x:cand.x, y:cand.y };
  }
  return null;
}

// ----------操作式同步核心（2026-12-14 全面改版，取代差異合併）----------
// 每個改動都是一個操作（op），存檔時在 CAS 函式裡套用到「伺服器最新存檔」上：
// CAS 衝突重跑函式也只是換一份最新存檔重新套用，只有成功存入的那次算數；
// 已套用的 op id 記在存檔 ops 裡，網路重送/回音/兩人同時操作都不會重複套用。
// 每個 op 都先檢查前提（錢夠不夠、還沒雇用、訂單還在、家具還在…），前提不成立就整筆跳過、不扣錢。
// local=true 是本機樂觀預覽（客人拿貨的 pick 還沒存檔也先算成功，正式套用時再以 ops 紀錄為準）。
function applyStoreOp(st, op, local){
  const pickOk = () => local || st.ops.some(x=>x.i===op.pick && x.o===1);
  switch(op.t){
    case "pick": { // 從指定那座貨架拿（舊操作沒帶 itemId 就從第一座有貨的拿，相容）
      const it = op.itemId ? shelfItems(st,op.prod).find(i=>i.id===op.itemId)
                           : shelfItems(st,op.prod).find(i=>stockOf(st,i.id,op.prod)>0);
      if(it && stockOf(st,it.id,op.prod)>0){ st.shelfStock[it.id][op.prod]--; syncShelfTotals(st); return true; } return false; }
    case "return": { if(!pickOk()) return false; // 放回原本那座貨架；貨架已被移除就回倉庫，不憑空生貨也不消失
      const it = op.itemId ? shelfItems(st,op.prod).find(i=>i.id===op.itemId) : shelfItems(st,op.prod)[0];
      if(it && stockOf(st,it.id,op.prod)<capOf(st)) st.shelfStock[it.id][op.prod]++;
      else st.storage[op.prod] = Math.min(9999,(st.storage[op.prod]||0)+1);
      syncShelfTotals(st); return true; }
    case "checkout": {
      if(!pickOk()) return false;
      const earn = Math.max(0, Math.floor(+op.earn||0));
      st.money = Math.min(STORE_CAP.money, st.money+earn); st.total = Math.min(STORE_CAP.total, st.total+earn); st.served++;
      { const d = dailyOf(st, op.at); d.prog.serve++; d.prog.earn += earn; } // 每日任務進度
      { const dow = new Date(op.at).getDay(); // 週末大賽：週六日結帳累積分數，節日限定商品雙倍
        if(dow===0 || dow===6){ const ev = eventOf(st, op.at);
          ev.score += earn * ((PBY[op.prod] && PBY[op.prod].season) ? 2 : 1); } }
      let regBonus = 0;
      if(op.reg && REGULARS.some(r=>r.id===op.reg)){
        st.reg[op.reg] = (st.reg[op.reg]||0)+1;
        if(!st.regAff || typeof st.regAff!=="object") st.regAff = {};
        st.regAff[op.reg] = Math.min(999, (st.regAff[op.reg]||0)+1); // 熟客好感度
        const r = REGULARS.find(x=>x.id===op.reg);
        if(st.reg[op.reg]>=r.goal && !st.regDone[r.id]){ st.regDone[r.id]=1; regBonus = r.reward;
          st.money = Math.min(STORE_CAP.money, st.money+r.reward); st.total = Math.min(STORE_CAP.total, st.total+r.reward); }
      }
      if(op.letter && LETTERS.includes(op.letter) && st.feverUntil<=op.at && !st.letters.includes(op.letter)){
        st.letters.push(op.letter);
        if(st.letters.length>=4){ st.letters=[]; st.feverUntil = op.at+45000; }
      }
      // 貓幣獎勵在伺服器存檔上結算（兩人同時結帳也只結算一次），grant 由存入成功的玩家領取
      const today = dayKeyAt(op.at);
      if(st.coinDay !== today){ st.coinDay = today; st.coinGot = 0; }
      const earned = Math.floor(st.served/20)*10 - st.servedMark;
      if(earned>0){ const give = Math.min(earned, Math.max(0, 100-st.coinGot));
        st.servedMark += earned; st.coinGot += give;
        if(give>0) st.coinGrant = { id:op.id, n:give }; }
      recordSale(st, op.at, earn+regBonus, op.prod, 1, 1); // 銷售報表：今日營收/服務/商品銷量
      grantMainLvRewards(st, op.id); // 剛好升主等級：送錢+貓幣（與上面貓幣合併同一筆領取）
      return true; }
    case "restock": { // 補到指定那座貨架（舊操作沒帶 itemId 就補第一座沒滿的）
      const isPop = !!(PBY[op.prod] && PBY[op.prod].machine);
      const roomOf = i => capOf(st)-stockOf(st,i.id,op.prod)-(isPop?popCookingOf(st,i.id,op.prod):0);
      const it = op.itemId ? shelfItems(st,op.prod).find(i=>i.id===op.itemId)
                           : shelfItems(st,op.prod).find(i=>roomOf(i)>0);
      if(!it) return false;
      const mv = Math.min(Math.max(0,Math.floor(+op.mv||0)), st.storage[op.prod]||0, roomOf(it));
      if(mv>0){ st.storage[op.prod]-=mv;
        if(isPop){ // 爆米花先進機器製作 1 分鐘，完成（popReady）才進可賣庫存
          if(!Array.isArray(st.popCook)) st.popCook=[];
          st.popCook.push({ id:op.id, itemId:it.id, prod:op.prod, n:mv, readyAt:(+op.at||Date.now())+POP_COOK_MS });
        } else st.shelfStock[it.id][op.prod]+=mv;
        syncShelfTotals(st);
        dailyOf(st, op.at).prog.restock += mv; return true; } return false; }
    case "popReady": { // 製作完成才可賣；批次不存在（已完成/已移除）整筆跳過，不重複入庫
      if(!Array.isArray(st.popCook)) return false;
      const ix = st.popCook.findIndex(b=>b.id===op.batchId); if(ix<0) return false;
      const b = st.popCook[ix];
      if((+op.at||0) < (+b.readyAt||0)-1500) return false; // 還沒滿 1 分鐘不能提早完成
      st.popCook.splice(ix,1);
      const it = shelfItems(st,b.prod).find(i=>i.id===b.itemId);
      if(it){ const put = Math.min(b.n, Math.max(0,capOf(st)-stockOf(st,it.id,b.prod)));
        st.shelfStock[it.id][b.prod]+=put;
        if(b.n>put) st.storage[b.prod]=Math.min(9999,(st.storage[b.prod]||0)+(b.n-put)); }
      else st.storage[b.prod]=Math.min(9999,(st.storage[b.prod]||0)+b.n); // 機器被移除：回倉庫不消失
      syncShelfTotals(st); return true; }
    case "arrive": { const ix = st.orders.findIndex(o=>o.oid===op.oid); if(ix<0) return false;
      const o = st.orders[ix]; st.orders = st.orders.filter(x=>x.oid!==op.oid);
      st.storage[o.id] = Math.min(STORE_CAP.storage, (st.storage[o.id]||0)+o.n); return true; }
    case "order": { const p = PBY[op.prod]; if(!p || st.orders.some(o=>o.oid===op.oid)) return false;
      if(p.machine && !st.layout.some(i=>i.type==="popcorn")) return false; // 爆米花要用訂的，但要先布置爆米花機
      if(p.lv>st.lv) return false;
      if(p.season && !p.season.includes(new Date(op.at).getMonth()+1)) return false; // 節日限定過季不能再訂
      if(p.recipe && !(st.recipes && st.recipes[p.recipe])) return false; // 配方還沒研發不能訂
      const cost = p.cost*Math.min(30,Math.max(1,Math.floor(+op.n||1)));
      if(st.money<cost) return false; st.money-=cost;
      st.orders.push({ oid:op.oid, id:op.prod, n:Math.min(30,Math.max(1,Math.floor(+op.n||1))), at:op.arriveAt });
      dailyOf(st, op.at).prog.order += Math.min(30,Math.max(1,Math.floor(+op.n||1))); return true; }
    case "expand": if(st.lv===op.fromLv && st.lv<5 && st.money>=EXPAND[st.lv]){ st.money-=EXPAND[st.lv]; st.lv++; return true; } return false;
    case "hire": { const d = STAFF_DEFS.find(x=>x.id===op.staff);
      if(d && !st.staffHire[d.id] && st.money>=d.cost){ st.money-=d.cost; st.staffHire[d.id]=true;
        st.staff = (st.staffHire.snow?1:0)+(st.staffHire.flower?1:0); return true; } return false; }
    case "deco": { const d = DECO.find(x=>x.id===op.deco);
      if(d && !st.deco[d.id] && st.money>=d.cost){ st.money-=d.cost; st.deco[d.id]=1; return true; } return false; }
    case "pet": { const cats = Array.isArray(op.cats) ? normPetCats(op.cats) : (op.on && op.cat ? normPetCats([op.cat]) : []);
      st.petCats = cats; st.petOn = cats.length>0; st.petCat = cats[0] || null; st.petRev = Math.max(st.petRev||0, op.at); return true; }
    case "petCat": if(!(st.petCats&&st.petCats.length) && op.cat){ st.petCats = normPetCats([op.cat]); st.petCat = st.petCats[0]||null; st.petOn = st.petCats.length>0; st.petRev = Math.max(st.petRev||0, op.at); return true; } return false;
    case "pause": st.paused = !!op.on; return true;
    case "opened": st.opened = !!op.on; if(op.on) st.paused = false; return true;
    case "styleBuy": { const d = SBY[op.style]; if(!d || d.id==="classic") return false;
      if(!st.furnStyles || typeof st.furnStyles!=="object") st.furnStyles = {};
      if(op.scope==="set"){ if(st.furnStyles[d.id]) return false;
        const price = styleSetPrice(st, d); // 已單件買過的扣掉，補整套不重複付錢
        if(st.money<price) return false; st.money-=price; st.furnStyles[d.id]=true; return true; }
      if(!STYLE_ITEMS.includes(op.type) || styleUnlocked(st, d.id, op.type)) return false;
      const price = styleSingleCost(d);
      if(st.money<price) return false; st.money-=price; st.furnStyles[d.id+":"+op.type]=true; return true; }
    case "styleSet": { const target = op.target || (op.itemId==="floor" || op.itemId==="wall" ? op.itemId : null);
      if(target==="floor" || target==="wall"){ // 地板／牆壁換風格（單件解鎖 popjapan:floor 或整套都算）
        if(!SBY[op.style] || !styleUnlocked(st, op.style, target)) return false;
        st[target+"Style"] = op.style; st.layoutRev = Math.max(st.layoutRev||0, op.at); return true; }
      const it = st.layout.find(i=>i.id===op.itemId);
      if(!it || isFixedDecor(it.type) || !SBY[op.style] || !styleUnlocked(st, op.style, it.type)) return false; // 盆栽換款式，其餘所有家具都能換風格
      it.style = op.style; st.layoutRev = Math.max(st.layoutRev||0, op.at); return true; }
    case "styleApplyAll": { // 一鍵套用：同一筆操作套全部已解鎖家具＋地板＋牆壁（盆栽不換風格）；未解鎖的種類不動、不扣錢
      if(!SBY[op.style]) return false;
      let changed = 0;
      ["floor","wall"].forEach(kind=>{ if(styleUnlocked(st, op.style, kind) && st[kind+"Style"]!==op.style){ st[kind+"Style"]=op.style; changed++; } });
      st.layout.forEach(it=>{ if(!isFixedDecor(it.type) && styleUnlocked(st, op.style, it.type) && it.style!==op.style){ it.style=op.style; changed++; } });
      if(!changed) return false;
      st.layoutRev = Math.max(st.layoutRev||0, op.at); return true; }
    case "plantBuy": { const d = PVBY[op.variant]; if(!d || d.id==="classic" || plantUnlocked(st, d.id)) return false;
      if(st.money<d.cost) return false; st.money-=d.cost;
      if(!st.plants || typeof st.plants!=="object") st.plants = {};
      st.plants[d.id]=true; return true; }
    case "plantSet": { const it = st.layout.find(i=>i.id===op.itemId);
      if(!it || it.type!=="plant" || !PVBY[op.variant] || !plantUnlocked(st, op.variant)) return false;
      it.variant = op.variant; it.style = "classic"; st.layoutRev = Math.max(st.layoutRev||0, op.at); return true; }
    case "furnAdd": { const it = op.item; if(!it || !FBY[it.type] || st.layout.some(i=>i.id===it.id)) return false;
      if(isFixedDecor(it.type)){ it.style = "classic"; if(it.type==="plant" && !plantUnlocked(st, it.variant)) it.variant = "classic"; }
      else if(!styleUnlocked(st, it.style, it.type)) it.style = "classic";
      if(it.type==="counter" && st.layout.some(i=>i.type==="counter")) return false;
      it.x = Math.min(96,Math.max(4,+it.x||50)); it.y = Math.min(97,Math.max(6,+it.y||50));
      it.r = ((+it.r||0)%360+360)%360;
      if(!furnSpotFree(st.layout, it, st.lv)) return false; // 放的位置跟其他家具重疊：整筆跳過、不扣錢（兩人同時放同一格也只成一筆）
      if(!canAddFurn(st,it.type) || st.money<FBY[it.type].cost) return false;
      st.money -= FBY[it.type].cost; st.layout.push(clone(it));
      if(SHELF_PROD[it.type]){ if(!st.shelfStock) st.shelfStock={}; st.shelfStock[it.id] = {}; SHELF_PROD[it.type].forEach(pid=>st.shelfStock[it.id][pid]=0); syncShelfTotals(st); }
      st.layoutRev = Math.max(st.layoutRev||0, op.at); return true; }
    case "furnDel": { const ix = st.layout.findIndex(i=>i.id===op.itemId); if(ix<0) return false;
      st.money = Math.min(STORE_CAP.money, st.money+((FBY[st.layout[ix].type]||{}).cost||0));
      const bag = st.shelfStock && st.shelfStock[op.itemId]; // 移除貨架：架上剩的貨回倉庫
      if(bag){ PROD.forEach(p=>{ if(bag[p.id]) st.storage[p.id] = Math.min(9999,(st.storage[p.id]||0)+bag[p.id]); }); delete st.shelfStock[op.itemId]; }
      if(Array.isArray(st.popCook)){ st.popCook.filter(b=>b.itemId===op.itemId).forEach(b=>{ st.storage[b.prod]=Math.min(9999,(st.storage[b.prod]||0)+b.n); });
        st.popCook = st.popCook.filter(b=>b.itemId!==op.itemId); } // 製作中的爆米花也回倉庫
      st.layout.splice(ix,1); syncShelfTotals(st); if(!layoutReady(st.layout)) st.opened = false;
      st.layoutRev = Math.max(st.layoutRev||0, op.at); return true; }
    case "furnMove": { const it = st.layout.find(i=>i.id===op.itemId); if(!it) return false;
      const cand = { ...it, x:Math.min(96,Math.max(4,+op.x||it.x)), y:Math.min(97,Math.max(6,+op.y||it.y)),
        r:((+op.r||0)%360+360)%360 };
      const newScore = furnOverlapScore(st.layout, cand, st.lv, it.id);
      // 新位置不能重疊；舊存檔本來就重疊的，只准往重疊變少的方向移（拖得出來、不會卡死，也不能拖去壓別人）
      if(newScore>.001 && newScore>=furnOverlapScore(st.layout, it, st.lv, it.id)-.001) return false;
      it.x = cand.x; it.y = cand.y; it.r = cand.r;
      st.layoutRev = Math.max(st.layoutRev||0, op.at); return true; }
    case "furnClear": { const ids = new Set(op.ids||[]); let refund = 0;
      st.layout = st.layout.filter(i=>{ if(ids.has(i.id)){ refund += (FBY[i.type]||{}).cost||0;
        const bag = st.shelfStock && st.shelfStock[i.id];
        if(bag){ PROD.forEach(p=>{ if(bag[p.id]) st.storage[p.id] = Math.min(9999,(st.storage[p.id]||0)+bag[p.id]); }); delete st.shelfStock[i.id]; }
        return false; } return true; });
      if(!refund) return false;
      syncShelfTotals(st);
      st.money = Math.min(STORE_CAP.money, st.money+refund);
      if(!layoutReady(st.layout)) st.opened = false;
      st.layoutRev = Math.max(st.layoutRev||0, op.at); return true; }
    case "offline": if(st.lastAt===op.fromAt && !st.paused){
      const earn = Math.max(0, Math.floor(+op.earn||0));
      st.money = Math.min(STORE_CAP.money, st.money+earn); st.total = Math.min(STORE_CAP.total, st.total+earn);
      unlocked(st).forEach(pr=>{ let d = Math.floor(+op.decay||0); // 離線耗損從各座貨架依序扣
        for(const i of shelfItems(st,pr.id)){ if(d<=0) break; const take = Math.min(stockOf(st,i.id,pr.id), d); st.shelfStock[i.id][pr.id]-=take; d-=take; } });
      syncShelfTotals(st);
      recordSale(st, op.at, earn, null, 0); // 離線營收也進報表（不算服務客人數）
      st.lastAt = op.at; return true; } return false;
    case "dailySign": { const d = dailyOf(st, op.at), today = dayKeyOf(op.at);
      if(d.signDay === today) return false; // 今天簽過了，兩人同時簽也只領一次
      const y = dayKeyOf(op.at - 86400e3);
     d.streak = d.signDay === y ? d.streak+1 : 1; d.signDay = today;
      const reward = Math.min(500, 170 + d.streak*30); // 簽到 $200 起、連續越久越多、上限 $500
      st.money = Math.min(STORE_CAP.money, st.money+reward);
      if(d.streak % 7 === 0) st.coinGrant = { id:op.id, n:50 }; // 連續 7 天獎勵貓幣
      return true; }
    case "dailyClaim": { const t = DAILY_TASKS.find(x=>x.id===op.task); if(!t) return false;
      const d = dailyOf(st, op.at);
      if(d.claimed[t.id] || (d.prog[t.id]||0) < t.goal) return false;
      d.claimed[t.id] = true;
      st.money = Math.min(STORE_CAP.money, st.money+t.reward); return true; }
    case "regOrderNew": { const r = REGULARS.find(x=>x.id===op.reg); if(!r) return false;
      const aff = (st.regAff && st.regAff[r.id]) || 0;
      if(aff < 5) return false; // 好感度滿 5 才有專屬訂單
      if(st.regOrder) return false; // 同時只能有一張待交，兩人同時生成也只算一張
      if(dailyOf(st, op.at).regOrders >= REG_ORDER_DAILY_LIMIT) return false; // 今日已完成 3 張，明天再來
      const n = 3 + Math.min(5, Math.floor(aff/20));
      st.regOrder = { reg:r.id, prod:r.want, n, reward:Math.round(PBY[r.want].price*n*1.8), day:dayKeyOf(op.at) };
      return true; }
    case "regOrderDone": { const o = st.regOrder; if(!o) return false;
      const d = dailyOf(st, op.at);
      if(d.regOrders >= REG_ORDER_DAILY_LIMIT) return false; // 舊存檔若同時留有待交訂單，也不能突破每日 3 張
      if((st.storage[o.prod]||0) < o.n) return false; // 倉庫貨不夠不能交單、不扣貨
      st.storage[o.prod] -= o.n;
      st.money = Math.min(STORE_CAP.money, st.money+o.reward);
      st.total = Math.min(STORE_CAP.total, st.total+o.reward);
      if(!st.regAff || typeof st.regAff!=="object") st.regAff = {};
      st.regAff[o.reg] = Math.min(999, (st.regAff[o.reg]||0)+3);
      recordSale(st, op.at, o.reward, o.prod, o.n);
      d.regOrders++; // 以交單完成計數；操作式同步保證兩人同時交也只算一次
      st.regOrder = null; return true; }
    case "eventClaim": { const t = EVENT_TIERS.find(x=>x.id===op.tier); if(!t) return false;
      const ev = eventOf(st, op.at);
      if(ev.claimed[t.id] || ev.score < t.goal) return false;
      ev.claimed[t.id] = true;
      st.money = Math.min(STORE_CAP.money, st.money+t.reward);
      if(t.coins) st.coinGrant = { id:op.id, n:t.coins };
      return true; }
    case "staffUp": { const d = STAFF_DEFS.find(x=>x.id===op.staff); if(!d || !st.staffHire[d.id]) return false;
      if(!st.staffLv || typeof st.staffLv!=="object") st.staffLv = { snow:1, flower:1 };
      const lv = Math.min(5, Math.max(1, Math.floor(+st.staffLv[d.id]||1)));
      if(lv>=5 || st.money < staffUpCost(lv)) return false;
      st.money -= staffUpCost(lv); st.staffLv[d.id] = lv+1; return true; }
    case "recipe": { const r = RBY[op.recipe]; if(!r) return false;
      if(!st.recipes || typeof st.recipes!=="object") st.recipes = {};
      if(st.recipes[r.id] || st.money < r.cost) return false;
      st.money -= r.cost; st.recipes[r.id] = true; return true; }
    case "signBuy": { const x = SIGNBY[op.style]; if(!x || x.id==="pink") return false;
      if(!st.signStyles || typeof st.signStyles!=="object") st.signStyles = {};
      if(st.signStyles[x.id] || st.money < x.cost) return false;
      st.money -= x.cost; st.signStyles[x.id] = true; return true; }
    case "signSet": { const name = String(op.name||"").replace(/[<>]/g,"").trim().slice(0,16);
      if(name) st.signName = name;
      if(op.style){ const x = SIGNBY[op.style]; if(!x) return false;
        if(x.id!=="pink" && !(st.signStyles && st.signStyles[x.id])) return false;
        st.signStyle = x.id; }
      return true; }
    case "sound": st.sound = { sfx:!!op.sfx }; return true; // 舊版客戶端送來的 music 一律忽略
    case "achClaim": { const a = ACHS.find(x=>x.id===op.ach); if(!a) return false;
      if(!st.ach || typeof st.ach!=="object") st.ach = {};
      if(st.ach[a.id] || achMetric(st,a.metric) < a.goal) return false;
      st.ach[a.id] = true; st.coinGrant = { id:op.id, n:a.coins }; return true; }
    case "mainLvClaim": return !!grantMainLvRewards(st, op.id); // 進店補領舊存檔已升但還沒領的主等級獎勵
    case "repair": if(absurdStore(st)){
      st.money = Math.min(st.money, Math.max(0,Math.floor(+op.money||0)));
      st.total = Math.min(st.total, Math.max(0,Math.floor(+op.total||0)));
      st.served = Math.min(st.served, Math.max(0,Math.floor(+op.served||0)));
      PROD.forEach(pr=>{ st.storage[pr.id] = Math.min(st.storage[pr.id], Math.max(0,Math.floor((op.storage||{})[pr.id]||0))); });
      REGULARS.forEach(r=>{ st.reg[r.id] = Math.min(st.reg[r.id], Math.max(0,Math.floor((op.reg||{})[r.id]||0))); });
      st.coinGot = Math.min(st.coinGot, Math.max(0,Math.floor(+op.coinGot||0)));
      st.servedMark = Math.min(st.servedMark, st.served); return true; } return false;
  }
  return false;
}
window.StoreSync = { norm, absurdStore, applyStoreOp, REG_ORDER_DAILY_LIMIT, DAILY_TASKS, ACHS, RECIPES, SIGN_STYLES, EVENT_TIERS, achMetric, dailyOf, eventOf, prodAvailable, unlocked, PROD, PBY, mainLvOf, mainLvReward, mainLvRewardSum, shelfItems, stockOf, totalShelf, popCookingOf, popCookTotal, popCookLeftSec, POP_COOK_MS, SHELF_PROD, FURN_STYLES, STYLE_ITEMS, styleSingleCost, styleSetPrice, styleUnlocked, styleOwnedCount, furnSvg, roomSvg, PLANT_VARIANTS, plantUnlocked, plantSvg, recordSale, stockAlerts, salesOf }; // 同步核心（壓力測試用）


// 店面：空空間（地板/牆壁/招牌），設施由玩家自己布置

// 底部導覽圖示（B 版：白底圓角方塊＋彩色描邊圖示，照參考圖 store-nav-icon-sample.png）
function navIcon(id, c){
  const P = {
    box:  `<path d="M8 19l7-8h18l7 8v17a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3Z"/><path d="M8 19h32M15 11l9 8 9-8M24 19v20"/>`,
    sofa: `<path d="M15 26V17a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v9"/><path d="M9 27a4 4 0 0 1 8 0v4h14v-4a4 4 0 0 1 8 0v7a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3Z"/><path d="M17 31h14M14 37v4M34 37v4"/>`,
    cat:  `<path d="M14 21 12 10l9 6M34 21l2-11-9 6"/><path d="M14 20a10 8 0 0 1 20 0Z" fill="${c}" stroke="none"/><path d="M10 21h28"/><path d="M13 21v5a11 10 0 0 0 22 0v-5"/><circle cx="19" cy="29" r="1.9" fill="${c}" stroke="none"/><circle cx="29" cy="29" r="1.9" fill="${c}" stroke="none"/><path d="M22.4 33h3.2L24 35Z" fill="${c}" stroke="none"/><path d="M8 31h5M8 35l5-1M40 31h-5M40 35l-5-1"/>`,
    list: `<rect x="13" y="9" width="22" height="32" rx="4"/><rect x="19" y="5" width="10" height="8" rx="3" fill="${c}" stroke="none"/><path d="m17.5 21 2.5 2.5 4.5-4.5M28 21h4.5M17.5 30l2.5 2.5 4.5-4.5M28 30h4.5"/>`,
    book: `<path d="M24 15c-4-3-9-4-14-3v25c5-1 10 0 14 3 4-3 9-4 14-3V12c-5-1-10 0-14 3Z"/><path d="M24 15v25M15 19c2.5-.4 4.5-.2 6 .6M15 26c2.5-.4 4.5-.2 6 .6M27 19.6c1.5-.8 3.5-1 6-.6M27 26.6c1.5-.8 3.5-1 6-.6"/>`,
    shelf: `<path d="M10 8v34M38 8v34M8 16h32M8 28h32M8 40h32"/><path d="M14 16v-5h6v5M27 16v-5h6v5M14 28v-6h7v6M28 28v-6h6v6M16 40v-6h6v6M29 40v-6h5v6"/>`,
    chart: `<path d="M9 7v32h31"/><rect x="15" y="27" width="6" height="12" fill="${"${c}"}" stroke="none"/><rect x="24" y="19" width="6" height="20" fill="${"${c}"}" stroke="none"/><rect x="33" y="12" width="6" height="27" fill="${"${c}"}" stroke="none"/>`,
    star: `<path d="m24 7 5.2 10.6L41 19.3l-8.5 8.3 2 11.7L24 33.8l-10.5 5.5 2-11.7L7 19.3l11.8-1.7Z"/>`,
  };
  return `<svg viewBox="0 0 48 48" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[id]||""}</svg>`;
}

const CSS = `
.stBox{padding:10px}
.stTop{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px}
.stMoney{font-size:20px;font-weight:700}
.stTop .tag{background:var(--card2,#f6e8ee);border-radius:999px;padding:2px 10px;font-size:13px}
.stFever{background:linear-gradient(90deg,#ff8fab,#ffb703);color:#5a2b00;font-weight:700;border-radius:999px;padding:2px 10px;animation:stPulse .6s infinite alternate}
@keyframes stPulse{from{transform:scale(1)}to{transform:scale(1.07)}}
.stBg{position:absolute;inset:0;width:100%;height:100%}
.stScene{position:relative;border-radius:18px;overflow:hidden;border:3px solid #d98aa5;min-height:440px;box-shadow:inset 0 0 60px rgba(255,180,120,.35),0 8px 24px rgba(160,80,100,.25);
background:
 radial-gradient(ellipse 90px 46px at 18% 8%,rgba(255,214,150,.95),transparent 70%),
 radial-gradient(ellipse 90px 46px at 82% 8%,rgba(255,214,150,.95),transparent 70%),
 linear-gradient(#fdf3e7 0 30%,#f7e3cf 30% 46%,#e9d8c8 46% 100%)}
.stScene:before{content:"";position:absolute;left:0;right:0;bottom:0;height:54%;pointer-events:none;
background:
 linear-gradient(105deg,transparent 40%,rgba(255,255,255,.5) 50%,transparent 60%),
 repeating-linear-gradient(90deg,rgba(150,120,100,.22) 0 2px,transparent 2px 64px),
 repeating-linear-gradient(0deg,rgba(150,120,100,.22) 0 2px,transparent 2px 40px),
 linear-gradient(#f2e7da,#e3d2bd);transform:perspective(300px) rotateX(18deg);transform-origin:bottom}
.stAisle{position:relative;z-index:1;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:0 8px}
.stUnit{border-radius:12px;padding:6px 8px;color:#6b4632;box-shadow:0 6px 14px rgba(120,70,40,.28),inset 0 2px 0 rgba(255,255,255,.7);border:2px solid rgba(140,90,55,.5)}
.stUnit b{font-size:12px;letter-spacing:1px}
.stUnit .row{height:22px;border-radius:6px;margin-top:4px;box-shadow:inset 0 -6px 8px rgba(0,0,0,.18),inset 0 3px 4px rgba(255,255,255,.55)}
.stFridge{background:linear-gradient(160deg,#eaf6fb,#cfe8f2)}
.stFridge .row{background:repeating-linear-gradient(90deg,#f28b82 0 14px,#fbbc04 14px 28px,#34a853 28px 42px,#4285f4 42px 56px,#ab7be8 56px 70px)}
.stBakery{background:linear-gradient(160deg,#fff4e0,#f3d9ae)}
.stBakery .row{background:radial-gradient(circle at 12px 11px,#e8a34c 8px,transparent 9px),radial-gradient(circle at 40px 11px,#d98a3d 8px,transparent 9px),radial-gradient(circle at 68px 11px,#f0bc6e 8px,transparent 9px),radial-gradient(circle at 96px 11px,#c97b35 8px,transparent 9px),linear-gradient(#fff8ec,#f7e2bd);background-size:112px 22px}
.stSnack{background:linear-gradient(160deg,#fdeef2,#f8d7e0)}
.stSnack .row{background:repeating-linear-gradient(90deg,#ef6f9c 0 18px,#ffd166 18px 36px,#7fc97f 36px 54px,#6ec3df 54px 72px,#b388eb 72px 90px)}
.stDrink{background:linear-gradient(160deg,#eef7ee,#d7ecd9)}
.stDrink .row{background:repeating-linear-gradient(90deg,#57a773 0 10px,#f4d35e 10px 20px,#ee964b 20px 30px,#5da9e9 30px 40px,#e76f8a 40px 50px)}
.stSign{position:relative;z-index:1;text-align:center;font-weight:900;font-size:21px;padding:9px;margin:8px auto 6px;width:fit-content;padding-left:22px;padding-right:22px;border-radius:14px;background:repeating-linear-gradient(90deg,#f78fb0 0 26px,#f9a8c0 26px 52px);color:#fff;letter-spacing:3px;text-shadow:0 2px 0 rgba(180,60,90,.55);box-shadow:0 6px 16px rgba(200,90,120,.4),inset 0 2px 0 rgba(255,255,255,.7)}
.stShelves{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:8px}
.stShelf{background:linear-gradient(#fffdf8,#fdf0e2);border:2px solid #d9b48f;border-radius:12px;padding:5px 2px;text-align:center;cursor:pointer;position:relative;box-shadow:0 4px 10px rgba(120,70,40,.22),inset 0 -8px 10px rgba(217,180,143,.35)}
.stShelf .e{font-size:24px;line-height:1.15}
.stShelf .n{font-size:11px;color:#8a6a74}
.stShelf .c{font-size:12px;font-weight:700}
.stShelf.empty{opacity:.55;border-color:#e07070}
.stShelf .stBar{height:5px;background:#f3e2e8;border-radius:3px;overflow:hidden;margin-top:2px}
.stShelf .stBar i{display:block;height:100%;background:#7fc97f}
.stShelf .arr{position:absolute;top:-7px;right:-4px;background:#ffb703;color:#5a3b00;font-size:11px;font-weight:700;border-radius:999px;padding:0 6px}
.stFloor{position:relative;height:150px;z-index:1}
.stCounter{position:absolute;right:8px;bottom:8px;width:124px;background:linear-gradient(#c98d5a,#a96f3f);border:3px solid #7d5027;border-radius:12px;color:#fff;text-align:center;padding:5px;cursor:pointer;z-index:3;box-shadow:0 10px 20px rgba(90,50,20,.4),inset 0 3px 0 rgba(255,230,190,.8)}
.stCounter .clerk{width:64px;margin:-34px auto 0}
.stCounter .clerk svg{width:100%}
.stCounter b{font-size:13px}
.stQueue{position:absolute;right:132px;bottom:6px;display:flex;flex-direction:row-reverse;gap:2px;z-index:2}
.stGuest{width:58px;text-align:center;transition:all .5s}
.stGuest svg{width:100%}
.stGuest .bub{background:#fff;border:2px solid #e8b4c4;border-radius:10px;font-size:15px;padding:0 4px;display:inline-block}
.stGuest .pat{height:4px;background:#f3e2e8;border-radius:2px;overflow:hidden}
.stGuest .pat i{display:block;height:100%;background:#f0708d}
.stStaff{position:absolute;left:8px;bottom:6px;display:flex;gap:2px;z-index:2}
.stStaff .sf{width:42px;text-align:center;font-size:10px;color:#8a5a35}
.stStaff svg{width:100%}
.stPet{position:absolute;left:46%;bottom:4px;width:48px;text-align:center;font-size:10px;z-index:2}
.stPet svg{width:100%}
.stFloat{position:absolute;font-weight:800;color:#d97706;animation:stUp 1.1s forwards;pointer-events:none;z-index:5}
@keyframes stUp{to{transform:translateY(-42px);opacity:0}}
.stTabs{display:flex;gap:6px;margin:10px 0 8px}
.stTabs button{flex:1;padding:8px;border-radius:12px;border:2px solid var(--border,#e8c9d4);background:var(--card,#fff);font-weight:700;cursor:pointer}
.stTabs button.on{background:#f0708d;color:#fff;border-color:#f0708d}
.stRow{display:flex;align-items:center;gap:8px;padding:8px;border:2px solid var(--border,#f0dde4);border-radius:12px;margin-bottom:7px;background:var(--card,#fff)}
.stRow .e{font-size:26px}.stRow .grow{flex:1}.stRow small{display:block;color:#9a7a84}
.stRow button{padding:7px 12px;border-radius:10px;border:none;background:#f0708d;color:#fff;font-weight:700;cursor:pointer}
.stRow button:disabled{opacity:.4}
.stRow button.sub{background:#f6e8ee;color:#a34a63}
.stPetGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:-1px 0 9px}
.stPetPick{border:2px solid var(--border,#f0dde4);background:var(--card,#fff);border-radius:12px;padding:6px 3px 5px;color:inherit;font-weight:700;cursor:pointer;min-width:0}
.stPetPick .pic{display:block;width:46px;height:46px;margin:0 auto}.stPetPick .pic svg{width:100%;height:100%}
.stPetPick b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stPetPick small{display:block;color:#9a7a84;font-size:11px;margin-top:1px}
.stPetPick.on{border-color:#f0708d;background:#fff0f5;box-shadow:inset 0 0 0 1px #f0708d}.stPetPick.on small{color:#d84f78}
.stPetHead{flex-wrap:wrap}.stPetHead .grow{min-width:190px}.stPetBtns{display:flex;gap:6px;flex:none;margin-left:auto}.stPetBtns button{white-space:nowrap}@media(max-width:480px){.stPetBtns{width:calc(100% - 34px);margin-left:34px}.stPetBtns button{flex:1}}
.stOrderRow{align-items:stretch;gap:10px;padding:10px}
.stOrderRow .e{flex:none;width:34px;display:flex;align-items:center;justify-content:center}
.stOrderRow .grow{flex:1;min-width:0;align-self:center}
.stOrderRow .grow b{display:block;font-size:17px;line-height:1.35;white-space:nowrap}
.stOrderRow small{margin-top:3px;font-size:13px;line-height:1.55}
.stOrderRow small span{display:block;white-space:nowrap}
.stOrderBtns{flex:none;width:104px;margin-left:auto;display:flex;flex-direction:column;justify-content:center;gap:7px}
.stOrderBtns button{width:100%;padding:9px 8px;font-size:15px;line-height:1.25;white-space:nowrap}
@media(max-width:360px){.stOrderRow{gap:7px;padding:9px}.stOrderRow .e{width:28px}.stOrderRow small{font-size:12px}.stOrderBtns{width:96px}.stOrderBtns button{font-size:14px}}
.stHint{font-size:13px;color:#9a7a84;text-align:center;margin:6px 0}
.stLetters{letter-spacing:3px;font-weight:800}

/* 左右抽搐修復：進商店鎖水平橡皮筋捲動，左右滑只轉相機、整頁不跟著左右晃 */
body.stOn,html:has(body.stOn){overscroll-behavior-x:none;overflow-anchor:none}
.stFsHost,.stWrap,#stTab{overflow-anchor:none}
.stFsHost{overflow-x:clip}
.stWrap{border-radius:18px 18px 0 0;overflow:hidden;box-shadow:0 8px 24px rgba(120,70,60,.3);background:#fff8ee}
.stHud{background:linear-gradient(#2f7f8c,#3d9aa5);color:#fff;display:flex;align-items:center;gap:8px;padding:8px}
.stLv{width:44px;height:44px;flex:none;border-radius:50%;background:#ffcd4b;border:3px solid #fff;color:#8c5a0a;text-align:center;font-weight:900;line-height:1.05;padding-top:4px;font-size:12px;box-sizing:border-box}
.stLv b{font-size:19px;display:block}
.stTitle{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:5px}
.stTitle>b{display:block;align-self:flex-start;max-width:100%;box-sizing:border-box;font-size:15px;letter-spacing:1px;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stExp{min-height:16px;background:rgba(20,70,80,.55);border-radius:10px;overflow:hidden;position:relative}
.stExp i{display:block;position:absolute;left:0;top:0;bottom:0;background:#78e6a0}
.stExp span{position:relative;display:block;font-size:10px;text-align:center;line-height:14px;padding:2px 6px;box-sizing:border-box}
.stPills{margin-left:auto;flex:none;min-width:132px;display:flex;flex-direction:column;gap:5px}
.stPill{width:100%;box-sizing:border-box;background:rgba(255,255,255,.96);color:#5a3c28;border-radius:16px;padding:3px 10px 3px 5px;font-weight:900;display:flex;align-items:center;gap:6px;font-size:15px}
@media(max-width:360px){.stHud{gap:6px;padding:7px}.stTitle>b{font-size:14px}.stPills{min-width:124px}.stPills .stPill .val{font-size:14px}}
.stPill .meta{display:flex;flex-direction:column;line-height:1.05}
.stPill .lab{font-size:10px;font-weight:800;color:#9a7a84;letter-spacing:.5px;white-space:nowrap}
.stPill .val{font-size:15px;white-space:nowrap}
.stPill .ic{width:24px;height:24px;border-radius:50%;background:#ffcd4b;border:2px solid #c88c1e;color:#965f0a;text-align:center;line-height:21px;font-size:14px}
.stPill .gem{background:#f55a8c;border-color:#c83264;color:#fff;border-radius:6px;transform:rotate(45deg);width:18px;height:18px;line-height:16px;font-size:11px;margin:0 3px}
.stPill .plus{width:20px;height:20px;border-radius:50%;background:#5ad282;color:#fff;text-align:center;line-height:19px}
.stScene2{position:relative;aspect-ratio:640/1080;overflow:hidden;background:
 radial-gradient(ellipse 120px 60px at 20% 6%,rgba(255,222,160,.95),transparent 70%),
 radial-gradient(ellipse 120px 60px at 80% 6%,rgba(255,222,160,.95),transparent 70%),
 linear-gradient(#fdeeda 0 12%,#fbe3cf 12% 34%,#f3d9c2 34% 40%,#e9d8c8 40% 100%)}
.stScene2 .stWall{position:absolute;left:0;right:0;top:0;height:40%;pointer-events:none;background:
 linear-gradient(90deg,rgba(190,140,110,.18) 0 3%,transparent 3% 97%,rgba(190,140,110,.18) 97%),
 repeating-linear-gradient(0deg,transparent 0 46px,rgba(200,150,120,.14) 46px 48px),
 linear-gradient(#fdf0dd,#f7dfc6);border-bottom:6px solid #d9b48f}
.stScene2 .stWin{position:absolute;top:15%;width:24%;height:17%;border:5px solid #b98a5e;border-radius:10px;background:linear-gradient(#bfe6f5,#e8f7fd);box-shadow:inset 0 0 0 3px #fff8ee,0 4px 10px rgba(140,90,60,.25);pointer-events:none}
.stScene2 .stWin:before{content:"";position:absolute;left:50%;top:0;bottom:0;width:4px;background:#b98a5e}
.stScene2 .stWin:after{content:"☁️";position:absolute;left:8%;top:12%;font-size:20px;opacity:.85}
.stScene2 .stDoor{position:absolute;right:4%;top:14%;width:17%;height:26%;border:5px solid #a96f3f;border-radius:12px 12px 0 0;background:linear-gradient(#cfeaf5,#a8d4e8);pointer-events:none}
.stScene2 .stDoor:after{content:"OPEN";position:absolute;left:50%;top:38%;transform:translateX(-50%);background:#f0708d;color:#fff;font-weight:900;font-size:11px;padding:2px 7px;border-radius:99px}
.stScene2 .stFloor2{position:absolute;left:-10%;right:-10%;bottom:-4%;height:62%;pointer-events:none;transform:perspective(420px) rotateX(24deg);transform-origin:bottom;background:
 linear-gradient(105deg,transparent 42%,rgba(255,255,255,.55) 50%,transparent 58%),
 repeating-linear-gradient(90deg,rgba(160,125,100,.28) 0 2px,transparent 2px 72px),
 repeating-linear-gradient(0deg,rgba(160,125,100,.28) 0 2px,transparent 2px 46px),
 linear-gradient(#f6ecdd,#e2cfb6)}
.stScene2 .stSignBoard{position:absolute;left:50%;top:3.5%;transform:translateX(-50%);background:repeating-linear-gradient(45deg,#f78fb0 0 14px,#f9a8c0 14px 28px);border:3px solid #fff;border-radius:16px;padding:8px 26px;box-shadow:0 6px 16px rgba(200,90,120,.4);pointer-events:none;z-index:2}
#stWorld{position:absolute;inset:0;transform-origin:50% 55%;will-change:transform}
.stCamBtns{position:absolute;left:8px;bottom:8px;z-index:9;display:flex;gap:5px}
.stCamBtns button{border:2px solid #f0c9a8;background:rgba(255,248,238,.95);border-radius:99px;padding:4px 11px;font-weight:900;color:#8a5a1e;cursor:pointer;font-size:12px}
.stScene2{cursor:grab;touch-action:none}
.stEmpty{position:absolute;left:50%;top:56%;transform:translate(-50%,-50%);text-align:center;color:#a97a5a;font-weight:900;font-size:17px;line-height:1.7;pointer-events:none;z-index:1;text-shadow:0 1px 0 #fff8ee}
.stSign2{position:relative;color:#fff;font-weight:900;font-size:clamp(17px,5.4vw,26px);letter-spacing:2px;text-shadow:2px 2px 0 rgba(190,70,105,.8),-1px -1px 0 rgba(190,70,105,.5);white-space:nowrap;z-index:2}
.st24{position:absolute;left:84%;top:9.5%;background:#ffc440;border:2px solid #fff;border-radius:8px;color:#78500a;font-weight:900;padding:0 7px;font-size:13px;z-index:2}
.stFeverPill{position:absolute;left:8px;top:8px;z-index:3;background:rgba(255,255,255,.94);border:2px solid #ffb4c3;border-radius:99px;padding:3px 10px;display:flex;gap:4px;align-items:center;font-weight:900;color:#e64664;font-size:13px}
.stFeverPill .lt{width:22px;height:22px;border-radius:50%;background:#f5eee4;border:2px solid #dcab50;color:#beaf9f;text-align:center;line-height:19px;font-size:12px;color:#96750a}
.stFeverPill .lt.on{background:#ffcd4b}
.stPopCookPill{position:absolute;left:8px;top:46px;z-index:3;background:rgba(255,248,225,.96);border:2px solid #e8a13a;border-radius:99px;padding:4px 12px;font-weight:900;color:#8a5a00;font-size:13px;pointer-events:none;box-shadow:0 4px 12px rgba(120,70,40,.25)}
.stPopCookPill .pop{display:inline-block;animation:stPopBounce .45s ease-in-out infinite alternate}
@keyframes stPopBounce{from{transform:translateY(1px) scale(.92)}to{transform:translateY(-4px) scale(1.12) rotate(-6deg)}}
@media (prefers-reduced-motion:reduce){.stPopCookPill .pop{animation:none}}
.stRev{position:absolute;right:8px;top:8px;z-index:3;background:rgba(255,255,255,.94);border:2px solid #aadcbe;border-radius:99px;padding:4px 11px;font-weight:900;color:#328c5f;font-size:13px}
.stDexHd{font-weight:900;color:#8a5a1e;margin:12px 2px 6px;font-size:15px}
.stAchCat{display:flex;justify-content:space-between;align-items:center;font-weight:900;color:#a34a63;background:#fdf0f4;border:2px solid #f3d3de;border-radius:10px;padding:5px 10px;margin:10px 0 7px;font-size:14px}
.stAchCatN{font-size:12px;color:#9a7a84;font-weight:700}
.stDexGrid{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}
.stDexCard{background:#fff8ee;border:2px solid #f0d7c8;border-radius:14px;padding:7px 3px 6px;text-align:center;color:#6b4632}
.stDexCard .de{font-size:26px;line-height:1.15;display:block}
.stDexCard .de svg{width:42px;height:42px}
.stDexCard b{display:block;font-size:12px;margin-top:2px}
.stDexCard small{display:block;font-size:10px;color:#9a7a84;line-height:1.35;margin-top:1px}
.stDexCard.lock{opacity:.45;filter:grayscale(.7)}
.stDexBar{height:16px;background:#f3e2d3;border-radius:99px;overflow:hidden;position:relative;margin:6px 0 2px}
.stDexBar i{display:block;height:100%;background:linear-gradient(90deg,#f78fb0,#ffb4d0)}
.stDexBar span{position:absolute;inset:0;text-align:center;font-size:11px;font-weight:900;color:#7a3b4d;line-height:16px}
#stTab{touch-action:pan-y;-webkit-overflow-scrolling:touch}
.stNav{display:flex;background:#fff8ee;border-top:2px solid #f0d7c8;padding:6px 2px 4px;position:sticky;top:0;z-index:11;border-radius:0 0 18px 18px;box-shadow:0 8px 16px rgba(120,70,40,.22)}
.stNav button{flex:1;background:none;border:none;cursor:pointer;text-align:center;font-weight:800;color:#5a3c2d;font-size:13px;padding:2px 0;border-radius:14px;position:relative}
.stNav button .nic{display:grid;place-items:center;width:44px;height:44px;margin:0 auto 2px;border-radius:13px;background:#fff;border:2.5px solid;box-sizing:border-box}
.stNav button .nic svg{width:31px;height:31px;display:block}
.stNav button.on{background:#ffeede;box-shadow:inset 0 0 0 2px #f5a05a}
.stNav button,.stWrap button,#stTab button{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.stNav button:active{background:#ffe0c2;transform:scale(.96)}
#stTab button:active,.stWrap button:active{filter:brightness(.94)}
.stCat{position:absolute;z-index:4;text-align:center;filter:drop-shadow(0 6px 5px rgba(90,60,50,.35))}
.stCat svg{width:100%}
.stCat .bub{background:#fff;border:2px solid #ffaac0;border-radius:99px;font-size:13px;padding:0 8px;display:inline-block;font-weight:800;color:#5a372d}
.stShelfChip{z-index:3;background:rgba(255,253,248,.92);border:2px solid #d9b48f;border-radius:10px;padding:1px 5px;text-align:center;cursor:pointer;font-size:11px;font-weight:800;color:#6b4632;box-shadow:0 3px 8px rgba(120,70,40,.3)}
.stShelfChip.empty{border-color:#e07070;opacity:.75}
.stShelfChip .arr{color:#b97a00}
.stCounter2{position:absolute;right:1%;bottom:13%;width:34%;z-index:5;cursor:pointer;text-align:center}
.stCounter2 .clerk{width:78%;margin:0 auto}
.stCounter2 .clerk svg{width:100%}
.stCounter2 .cbub{background:#fff;border:2px solid #ffaac0;border-radius:99px;font-weight:900;color:#dc4670;font-size:12px;padding:1px 6px;display:inline-block}

.stPauseBtn{position:absolute;right:8px;top:44px;z-index:8;border:2px solid #e8a13a;background:rgba(255,244,220,.97);color:#8a5a00;font-weight:900;border-radius:99px;padding:5px 13px;cursor:pointer;box-shadow:0 4px 10px rgba(120,70,40,.3);font-size:14px}
.stPauseBtn.on{background:#f0708d;border-color:#d94f73;color:#fff}
.stPausedSign{position:absolute;left:50%;top:52px;transform:translateX(-50%) rotate(-3deg);z-index:7;background:#fff8ee;border:3px solid #e8a13a;color:#8a5a00;font-weight:900;font-size:18px;border-radius:14px;padding:6px 20px;box-shadow:0 8px 18px rgba(120,70,40,.35);pointer-events:none;white-space:nowrap}
.stFurn{position:absolute;transform-origin:center;filter:drop-shadow(0 7px 6px rgba(90,50,30,.3));pointer-events:none}
.stFurn svg{width:100%;display:block}
.stScene2.arranging{background-image:linear-gradient(rgba(240,112,141,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(240,112,141,.16) 1px,transparent 1px);background-size:10% 6.25%,10% 6.25%0% 6.25%,cover;background-position:0 0,0 0,center top;background-repeat:repeat,repeat,no-repeat}
.stScene2.arranging .stFurn{pointer-events:auto;cursor:grab;touch-action:none;outline:2px dashed rgba(240,112,141,.55);outline-offset:2px;border-radius:12px}
.stScene2.arranging .stFurn.sel{outline:3px solid #f0708d;filter:drop-shadow(0 10px 10px rgba(200,60,100,.45))}
.stScene2.arranging .stFurn .tag{position:absolute;left:50%;top:-14px;transform:translateX(-50%);background:#f0708d;color:#fff;font-size:11px;font-weight:900;border-radius:99px;padding:1px 8px;white-space:nowrap;pointer-events:none}
.stScene2.arranging #stGuests,.stScene2.arranging .stStaffCat,.stScene2.arranging .stCounter2{display:none}
.stStyleGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0}
.stStyleBtn{border:2px solid #f0d7c8;background:#fff8ee;border-radius:12px;padding:4px 2px 5px;cursor:pointer;font-weight:800;color:#6b4632;font-size:11px;line-height:1.35}
.stStyleBtn svg{width:100%;height:40px;display:block}
.stStyleBtn small{display:block;color:#b97a00;font-weight:800}
.stStyleBtn.on{border-color:#f0708d;background:#ffeef3;box-shadow:inset 0 0 0 1.5px #f0708d}
.stStyleBtn.lock{opacity:.88}
.stPack{display:flex;gap:10px;align-items:stretch;border:2px solid #f0d7c8;background:#fff8ee;border-radius:14px;padding:10px;margin-bottom:7px}
.stPack .pv{display:grid;grid-template-columns:repeat(2,38px);flex:none;gap:2px;align-self:center}
.stPack .pv svg{width:38px;height:31px;border-radius:5px}
.stPack .grow{flex:1;min-width:0;color:#6b4632;align-self:center}
.stPack .grow b{display:block;font-size:16px;line-height:1.35;white-space:nowrap}
.stPack .grow small{display:block;color:#9a7a84;font-size:13px;line-height:1.55;margin-top:3px}
.stPackBtns{flex:none;width:104px;margin-left:auto;display:flex;flex-direction:column;justify-content:center;gap:7px}
.stPack button{width:100%;padding:9px 8px;border-radius:11px;border:none;background:#f0708d;color:#fff;font-weight:900;cursor:pointer;font-size:15px;line-height:1.25;white-space:nowrap}
.stPack button:disabled{opacity:.4}
@media(max-width:360px){.stPack{gap:7px;padding:9px}.stPack .pv{grid-template-columns:repeat(2,32px)}.stPack .pv svg{width:32px;height:27px}.stPack .grow small{font-size:12px}.stPackBtns{width:96px}.stPack button{font-size:14px}}
.stPreviewBar{display:flex;gap:8px;align-items:center;border:2px solid #f0708d;background:#ffeef3;border-radius:14px;padding:8px 10px;margin-bottom:8px;color:#6b4632}
.stPreviewBar .grow{flex:1;min-width:0}.stPreviewBar b{font-size:14px}.stPreviewBar small{display:block;color:#9a7a84;line-height:1.4}
.stPreviewBar button{flex:none;padding:8px 10px;border-radius:11px;border:none;background:#f0708d;color:#fff;font-weight:900;cursor:pointer}
.stPreviewBar button.sub{background:#fff;color:#c94f6d;border:2px solid #f0b8c8}
.stPreviewBar button:disabled{opacity:.4}
.stPal{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}
.stPal button{border:2px solid #f0d7c8;background:#fff8ee;border-radius:14px;padding:5px 2px 6px;cursor:pointer;font-weight:800;color:#6b4632;font-size:12px}
.stPal button svg{width:100%;height:46px}
.stPal button small{display:block;color:#b97a00}
.stPal button:disabled{opacity:.4}
.stPal button.stGuide{position:relative;border:4px solid #ff8a00;background:#fff3d6;opacity:1;animation:stGuideBlink .7s ease-in-out infinite alternate}
.stPal button.stGuide .stGuideTag{position:absolute;left:50%;top:-13px;transform:translateX(-50%);background:#ff8a00;color:#fff;font-size:11px;font-weight:900;font-style:normal;border-radius:99px;padding:2px 9px;white-space:nowrap;pointer-events:none;box-shadow:0 2px 6px rgba(180,90,0,.4)}
@keyframes stGuideBlink{from{border-color:#ff8a00;box-shadow:0 0 0 2px rgba(255,138,0,.25)}to{border-color:#ffd23f;box-shadow:0 0 0 7px rgba(255,190,0,.55)}}
@media(prefers-reduced-motion:reduce){.stPal button.stGuide{animation:none}}
.stEditBar{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.stEditBar button{flex:1;min-width:64px;padding:9px 4px;border-radius:12px;border:2px solid #e8c9d4;background:var(--card,#fff);font-weight:900;cursor:pointer;color:#6b4632}
.stEditBar button.main{background:#f0708d;color:#fff;border-color:#f0708d}
.stEditBar button.danger{color:#d64560;border-color:#f0b4c0}
.stScene2.st3d{aspect-ratio:auto;height:520px;background:#20243a}
#st3dMount{position:absolute;inset:0;z-index:0}
#st3dMount canvas{display:block}
/* 獨立貨架面板：場景內不放標籤，每座貨架的剩餘量與補貨集中在「貨架」分頁 */
.stShelfPanel{border:2px solid #e8c9d4;border-radius:14px;padding:9px 10px;margin-bottom:9px;background:var(--card,#fff);cursor:pointer}
.stShelfPanel.empty{border-color:#e07070}
.stShelfPanel.located{border-color:#f5a623;box-shadow:0 0 0 3px rgba(245,166,35,.35)}
.stShelfPanelHd{display:flex;align-items:center;gap:8px;font-weight:900;color:#6b4632;margin-bottom:7px}
.stShelfPanelHd .ic{width:42px;height:36px;flex:none}.stShelfPanelHd .ic svg{width:100%;height:100%}
.stShelfPanelHd small{display:block;color:#9a7a84;font-weight:700}
.stShelfPanelHd .badge{margin-left:auto;background:#ffeede;color:#a35a12;border-radius:99px;padding:2px 9px;font-size:12px;white-space:nowrap}
.stShelfPanelHd .badge.low{background:#ffe1e7;color:#d64560}
.stStockRow{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px dashed #ecd9c4}
.stStockRow .e{font-size:24px;width:32px;text-align:center;flex:none}
.stStockRow .grow{flex:1;min-width:0}.stStockRow .grow b{color:#6b4632}
.stStockRow small{display:block;color:#9a7a84}
.stStockRow .cnt{font-weight:900;color:#6b4632;white-space:nowrap}
.stStockRow .cnt.low{color:#d64560}
.stStockBar{height:6px;background:#f3e2e8;border-radius:99px;overflow:hidden;margin-top:3px}
.stStockBar i{display:block;height:100%;background:#7fc97f;border-radius:99px}
.stStockBar i.low{background:#e07070}
.stStockRow button{flex:none;padding:8px 14px;border-radius:99px;border:none;background:#f0708d;color:#fff;font-weight:900;cursor:pointer}
.stStockRow button:disabled{opacity:.4;cursor:default}
.st3dErr{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;background:rgba(255,248,238,.94);color:#8a5a1e;font-weight:900;text-align:center;padding:24px}
.st3dErr button{border:2px solid #f5a05a;background:#fff;border-radius:99px;padding:8px 22px;font-weight:900;color:#8a5a1e;cursor:pointer}
.st3dLoading{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;text-shadow:0 2px 8px rgba(60,40,60,.6);pointer-events:none}
/* 庫存警示＋銷售報表 */
.stNavBadge{position:absolute;top:0;right:2px;min-width:18px;height:18px;padding:0 4px;border-radius:99px;background:#e63950;color:#fff;font-size:11px;font-weight:900;line-height:18px;text-align:center;box-shadow:0 2px 6px rgba(200,40,70,.5)}
.stAlertBanner{display:flex;align-items:center;gap:8px;border:2px solid #f0b4c0;background:#ffeef3;color:#8a2438;border-radius:14px;padding:9px 11px;margin-bottom:9px;font-weight:800;font-size:14px}
.stAlertBanner .grow{flex:1}
.stAlertBanner button{flex:none;border:none;border-radius:99px;background:#e63950;color:#fff;font-weight:900;padding:7px 13px;cursor:pointer}
.stRepCards{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:6px 0}
.stRepCard{border:2px solid #f0d7c8;background:#fff8ee;border-radius:14px;padding:9px 11px;color:#6b4632}
.stRepCard small{display:block;color:#9a7a84;font-weight:700}
.stRepCard b{font-size:20px}
.stChart{display:flex;align-items:flex-end;gap:6px;height:168px;border:2px solid #f0d7c8;background:#fff8ee;border-radius:14px;padding:12px 10px 8px;margin:6px 0}
.stChartCol{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;min-width:0}
.stChartVal{font-size:10px;font-weight:900;color:#b97a00;white-space:nowrap}
.stChartBar{width:min(34px,80%);border-radius:7px 7px 3px 3px;background:linear-gradient(#ffb4d0,#f0708d);min-height:3px;margin-top:3px}
.stChartCol.today .stChartBar{background:linear-gradient(#ffd166,#f58c46)}
.stChartLab{font-size:11px;font-weight:800;color:#6b4632;margin-top:5px;white-space:nowrap}
.stChartSub{font-size:10px;color:#9a7a84;white-space:nowrap}
.stAlertRow{display:flex;align-items:center;gap:8px;padding:8px;border:2px solid #f3d3de;border-radius:12px;margin-bottom:7px;background:#fff}
.stAlertRow.crit{border-color:#e07070;background:#fff5f6}
.stAlertRow .e{font-size:26px}.stAlertRow .grow{flex:1;min-width:0}.stAlertRow small{display:block;color:#9a7a84}
.stAlertRow .lvl{font-weight:900;white-space:nowrap}.stAlertRow .lvl.crit{color:#d64560}.stAlertRow .lvl.warn{color:#b97a00}
.stAlertRow button{flex:none;padding:7px 12px;border-radius:10px;border:none;background:#f0708d;color:#fff;font-weight:800;cursor:pointer}
.stAlertRow button:disabled{opacity:.45}
.stHotRow{display:flex;align-items:center;gap:8px;padding:7px 2px;border-top:1px dashed #ecd9c4;color:#6b4632}
.stHotRow .e{font-size:24px;width:32px;text-align:center;flex:none}
.stHotRow .grow{flex:1;min-width:0}.stHotRow small{display:block;color:#9a7a84}
.stHotBar{height:8px;background:#f3e2e8;border-radius:99px;overflow:hidden;margin-top:3px}
.stHotBar i{display:block;height:100%;background:linear-gradient(90deg,#f58c46,#ffb703);border-radius:99px}
.stNav button .nic{width:40px;height:40px}
 /* 橫向模式（2026-12-18，照小城市）：手機/平板橫放或全螢幕橫向時場景變寬填滿，
    HUD/導覽收小，3D 相機依容器比例自動調整（store3d fitCamera/ResizeObserver） */
 .stLand>.box{padding:4px 8px!important}
 /* 平板橫向最下面那排按鈕看不到（2026-12-18）：平板/電腦有整頁 zoom 放大（--z），
    場景高度的 svh 沒除以 --z 會被放大超出畫面，把導覽列推到畫面外要滑一下才看得到。
    svh/dvw 除以 --z 換算回放大前 CSS 像素（同 style.css/zoom.js 慣例），扣高再多留
    一點給 HUD＋導覽列，進店第一屏就完整看到最下面那排按鈕。 */
 .stLand .stScene2{aspect-ratio:auto;height:calc(100dvh / var(--z,1) - 198px);height:calc(100svh / var(--z,1) - 198px);min-height:200px}
 .stLand.stFakeRot .stScene2{height:calc(100dvw / var(--z,1) - 198px)}
 .stLand .stHud{padding:4px 8px}
 .stLand .stLv{width:36px;height:36px;line-height:.95;padding-top:3px}
 .stLand .stLv b{font-size:16px}
 .stLand .stPill{padding:2px 9px 2px 4px}
 .stLand .stPill .val{font-size:14px}
 .stLand .stNav{padding:3px 2px 3px}
 .stLand .stNav button{font-size:12px}
 .stLand .stNav button .nic{width:34px;height:34px;margin-bottom:0}
 .stLand .stRev{right:56px}
 .stDeskFs{width:100%;height:100%;overflow-y:auto;background:#fff8ec}
 /* 手機全螢幕無法滾動修復（2026-12-18）：真全螢幕元素沒給寬高時高度會等於內容高度，
    overflow-y:auto 沒有捲動範圍、內容被螢幕裁掉看起來完全捲不動。明確給滿版寬高＋
    pan-y 原生捲動；假全螢幕/橫放填滿同理給 100dvh 高度。店面拖曳只轉視野，捲頁在店面外。 */
 .stFsHost:fullscreen,.stFsHost:-webkit-full-screen{width:100%!important;height:100%!important;max-width:none!important;overflow-y:auto!important;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;background:#fff8ec}
 .stFill{height:calc(100dvh / var(--z,1));height:calc(100svh / var(--z,1));max-height:calc(100svh / var(--z,1));overflow-anchor:none;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y}
 .stFill>.box{padding-bottom:calc(24px + env(safe-area-inset-bottom))!important}
 .stDeskFs>.box{max-width:960px!important;width:100%;margin:0 auto}
 .stDeskFs .stScene2{aspect-ratio:auto;height:min(520px,calc(100svh / var(--z,1) - 180px));min-height:320px}
 }
`;

App.registerGame({
  id: "store",
  name: "喵喵便利商店",
  desc: "訂貨上架、招呼客人，經營你們的店",
  added: "2026-12-14",
  solo: true,
  icon: () => Pix.sprite("orange","wave"),
  mount(el, ctx){
    document.body.classList.add("stOn"); // 商店上方成員列移除：小貓列佔空間，進商店不顯示（同深淵/切水果），離開恢復
    const { sprite, esc, SFX } = ctx;
    el.classList.add("stFsHost"); // :fullscreen 明確寬高/捲動（見 CSS .stFsHost）
    { let st = document.getElementById("stCss"); if(!st){ st = document.createElement("style"); st.id = "stCss"; document.head.appendChild(st); } st.textContent = CSS; }
    // 全螢幕＋橫向（2026-12-18，照小城市）：手機/平板橫放自動轉向填滿、直放還原，
    // 不用按全螢幕；按 ⛶ 跟隨目前方向，直向就直向全螢幕，不強制轉橫向或假橫向。
    // 電腦/安卓真全螢幕；iPhone 假全螢幕。鈕掛店面場景右上角（暫停鈕上方）。
    const fsBtn = document.createElement("button");
    fsBtn.type = "button"; fsBtn.textContent = "⛶"; fsBtn.setAttribute("aria-label", "全螢幕"); fsBtn.title = "全螢幕";
    fsBtn.style.cssText = "position:absolute;top:8px;right:8px;z-index:10;width:40px;height:40px;border-radius:10px;border:1px solid #ffffff33;background:#00000066;color:#fff;font-size:20px;line-height:1;cursor:pointer";
    if(window.__meowIsIOS) fsBtn.style.display="none"; // iOS 無全螢幕鈕，玩家自己轉橫向
    let fakeFs = false, fsLast = 0, autoLand = false, fakeRotate = false, rotateTimer = 0, fsAlive = true;
    // 手機捲動卡住修復：tick 每 0.9 秒 paintTab 整段重建 #stTab，手指捲動/慣性捲動中
    // DOM 被換掉會讓 iOS 捲動直接卡死。捲動中先擱置重建，停下來才補畫一次。
    let tabHoldUntil = 0, tabDownY = null, tabRepaintTimer = 0, tabDragging = false;
    // 按鈕延遲修復（2026-12-18）：捲動擱置原本 900ms 且連使用者按按鈕觸發的
    // paintTab 一起延後，捲完馬上按分頁/訂貨要等近 1 秒才換畫面。改為：擱置只
    // 擋背景 tick 重建（停捲 300ms 就補畫，scroll 事件會持續續期所以慣性捲動仍受保護），
    // 手指按下任何按鈕就立刻解除擱置，按鈕反應不再被捲動拖住。
    const holdTabPaint = () => { tabHoldUntil = Date.now() + 300; };
    const clearTabHold = () => { tabHoldUntil = 0; clearTimeout(tabRepaintTimer); };
    // 店面拖曳只轉視野（見 store3d 手勢衝突修復）；捲頁在店面外 HUD／導覽列／分頁區
    let inertiaRaf = 0, scrollRem = 0;
    const cancelInertia = () => { if(inertiaRaf) cancelAnimationFrame(inertiaRaf); inertiaRaf = 0; scrollRem = 0; };
    const storeScroller = () => (fakeFs || el.style.position === "fixed" || document.fullscreenElement === el ||
      document.webkitFullscreenElement === el) ? el : null;
    const docTopOf = node => { let y = 0; while(node){ y += node.offsetTop || 0; node = node.offsetParent; } return y; };
    const scrollStoreTop = () => { cancelInertia(); el.scrollTop = 0;
      if(!storeScroller()) window.scrollTo(0, Math.max(0, docTopOf(el) - 8)); };
    const onTabPointerDown = e => { tabDownY = e.clientY; cancelInertia();
      if(e.target && e.target.closest && e.target.closest("button")) clearTabHold(); };
    const onTabPointerMove = e => { if(tabDownY != null && Math.abs(e.clientY - tabDownY) > 6){ tabDragging = true; holdTabPaint(); } };
    const onTabPointerEnd = () => { tabDownY = null; tabDragging = false; };
    const onTabScroll = () => { if(fsAlive) holdTabPaint(); };
    el.addEventListener("pointerdown", onTabPointerDown, { passive:true });
    el.addEventListener("pointermove", onTabPointerMove, { passive:true });
    el.addEventListener("pointerup", onTabPointerEnd, { passive:true });
    el.addEventListener("pointercancel", onTabPointerEnd, { passive:true });
    el.addEventListener("scroll", onTabScroll, { passive:true, capture:true });
    window.addEventListener("scroll", onTabScroll, { passive:true });
    const isTouch = () => matchMedia("(pointer:coarse)").matches || navigator.maxTouchPoints > 0;
    const inFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement || fakeFs);
    const syncLandClass = () => {
      el.classList.toggle("stLand", autoLand || fakeRotate || (inFs() && window.innerWidth > window.innerHeight));
      el.classList.toggle("stFakeRot", fakeRotate);
      el.classList.toggle("stDeskFs", !isTouch() && inFs()); // 電腦全螢幕：場景整屏加大（手機維持原版面）
      try{ window.__stFakeRot = fakeRotate; }catch(e){} };
    const syncFsBtn = () => { fsBtn.textContent = inFs() ? "✕" : "⛶"; syncLandClass();
      setTimeout(() => { try{ window.dispatchEvent(new Event("resize")); }catch(e){} }, 60); };
    const setFill = on => {
      el.classList.toggle("stFill", !!on);
      el.style.position = on ? "fixed" : ""; el.style.inset = on ? "0" : "";
      el.style.zIndex = on ? "9998" : ""; el.style.overflowY = on ? "auto" : "";
      el.style.webkitOverflowScrolling = on ? "touch" : ""; el.style.overscrollBehavior = on ? "contain" : "";
      el.style.touchAction = on ? "pan-y" : "";
      el.style.background = on ? "#fff8ec" : "";
      el.style.width = on ? "100%" : ""; el.style.height = on ? "calc(100svh / var(--z,1))" : "";
      el.style.left = ""; el.style.top = "";
      el.style.transform = ""; el.style.transformOrigin = "";
      syncFsBtn(); };
    const freeRotate = () => { try{ if(window.__meowFreeRotate) window.__meowFreeRotate(); }catch(e){} };
    const setFakeRotate = on => { fakeRotate = on;
      if(on){ el.classList.remove("stFill"); el.style.touchAction = "";
        el.style.position = "fixed"; el.style.zIndex = "9998"; el.style.inset = "auto";
        el.style.width = "100dvh"; el.style.height = "100dvw";
        el.style.left = "50%"; el.style.top = "50%";
        el.style.overflowY = "auto"; el.style.background = "#fff8ec";
        el.style.transform = "translate(-50%,-50%) rotate(90deg)";
      }else setFill(fakeFs || autoLand);
      syncFsBtn(); };
    const setFakeFs = on => { fakeFs = on;
      if(!on && fakeRotate) setFakeRotate(false);
      setFill(on || autoLand);
      requestAnimationFrame(scrollStoreTop);
      if(on) freeRotate(); };
    let landTimer = 0;
    const applyLand = () => { if(!fsAlive) return;
      const land = isTouch() && window.innerWidth > window.innerHeight;
      if(land && fakeRotate) setFakeRotate(false);
      if(land === autoLand){ syncLandClass(); return; }
      autoLand = land;
      if(!fakeFs && !document.fullscreenElement && !document.webkitFullscreenElement) setFill(land);
      else syncLandClass();
      requestAnimationFrame(scrollStoreTop); // 轉向後回頂：場景＋導覽列先看得到，不卡在圖鑑深處
    };
    const onLandResize = () => { clearTimeout(landTimer); landTimer = setTimeout(applyLand, 60); };
    window.addEventListener("resize", onLandResize);
    window.addEventListener("orientationchange", onLandResize);
    if(window.visualViewport) visualViewport.addEventListener("resize", onLandResize);
    freeRotate(); applyLand(); // 進商店已橫放就直接橫向填滿
    const toggleFs = () => { const now = Date.now(); if(now - fsLast < 600) return; fsLast = now; fsBtn.blur();
      if(fakeRotate && !document.fullscreenElement && !document.webkitFullscreenElement){ setFakeFs(false); freeRotate(); return; }
      if(fakeFs){ setFakeFs(false); freeRotate(); return; }
      if(document.fullscreenElement || document.webkitFullscreenElement){
        if(fakeRotate) setFakeRotate(false);
        freeRotate();
        (document.exitFullscreen || document.webkitExitFullscreen || (()=>{})).call(document); return; }
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if(req){ el.style.overflowY = "auto"; el.style.background = "#fff8ec";
        el.style.touchAction = "pan-y"; el.style.webkitOverflowScrolling = "touch";
        el.style.overscrollBehavior = "contain";
        let pr; try{ pr = req.call(el); }catch(e){ pr = null; }
        if(pr && pr.then){ pr.catch(() => setFakeFs(true)); return; }
        setTimeout(() => { if(!(document.fullscreenElement || document.webkitFullscreenElement)) setFakeFs(true); else syncFsBtn(); }, 350);
        return; }
      setFakeFs(true); };
    fsBtn.addEventListener("pointerdown", e => e.stopPropagation());
    fsBtn.addEventListener("pointerup", e => { e.preventDefault(); e.stopPropagation(); toggleFs(); });
    fsBtn.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); toggleFs(); });
    const onFsChange = () => { syncFsBtn();
      if(document.fullscreenElement || document.webkitFullscreenElement){
        freeRotate(); // 直向維持直向、橫放維持橫向，不強制轉向
      }else{
        clearTimeout(rotateTimer);
        if(fakeRotate) setFakeRotate(false);
        freeRotate();
        if(autoLand && !fakeFs) setFill(true); // 退出全螢幕還橫放：維持橫向填滿
        else if(!fakeFs) setFill(false);
      } };
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    const fsCleanup = () => { fsAlive = false;
      cancelInertia();
      clearTimeout(tabRepaintTimer);
      el.removeEventListener("pointerdown", onTabPointerDown);
      el.removeEventListener("pointermove", onTabPointerMove);
      el.removeEventListener("pointerup", onTabPointerEnd);
      el.removeEventListener("pointercancel", onTabPointerEnd);
      el.removeEventListener("scroll", onTabScroll, { capture:true });
      window.removeEventListener("scroll", onTabScroll);
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
      window.removeEventListener("resize", onLandResize);
      window.removeEventListener("orientationchange", onLandResize);
      if(window.visualViewport) visualViewport.removeEventListener("resize", onLandResize);
      clearTimeout(landTimer); clearTimeout(rotateTimer);
      autoLand = false;
      if(fakeRotate) setFakeRotate(false);
      if(fakeFs) setFakeFs(false); else setFill(false);
      el.classList.remove("stLand", "stFakeRot", "stDeskFs", "stFill", "stFsHost");
      try{ window.__stFakeRot = false; }catch(e){}
      freeRotate();
      if(document.fullscreenElement === el || document.webkitFullscreenElement === el)
        (document.exitFullscreen || document.webkitExitFullscreen || (()=>{})).call(document);
      fsBtn.remove(); };
    let s = null, base = null, alive = true, tab = "shop", guests = [], gid = 0, timer = null, snowJob = null; // 小雪補貨任務：走正確路徑到貨架前才上架
    const sfx = () => (s && s.sound && !s.sound.sfx) ? new Proxy({}, { get: () => () => {} }) : SFX; // 音效開關（共用存檔）
    let funSig = "", rankData = null, rankLoading = false;
    // ----------操作式同步（取代差異合併）----------
    // base = 上次確認的伺服器存檔；s = base + 尚未存入的操作（樂觀預覽）。
    // 所有改動都 dispatch 成操作，flush 時在 CAS 函式裡套到伺服器最新存檔，前提不成立就跳過，
    // 已套用操作記在存檔 ops 裡，重送/回音/兩人同時操作都不會重複套用（金錢/倉庫不會自動增加）。
    const session = "s" + Date.now().toString(36) + Math.random().toString(36).slice(2,9);
    let opSeq = 0, opQueue = [], flushing = false, flushTimer = null, pendingRemote = null;
    const grantedCoinOps = new Set();
    let repairedToast = false;
    // 模擬者選舉：同時進店的人只有一位負責客人/小雪/訂單到貨模擬，其他人看廣播的客人快照，
    // 不會兩邊各模擬一遍造成雙倍結帳/雙倍到貨。手動操作（補貨/訂貨/布置…）人人都可以。
    const peers = new Map(); // session -> lastSeen
    let beatTimer = null, unBc = null;
    const isLeader = () => { const now = Date.now();
      for(const [sid,at] of peers) if(now-at>12000) peers.delete(sid);
      return ![...peers.keys()].some(sid=>sid<session); };
    function rebuildLocal(from){ // s = 伺服器存檔 + 尚未存入的操作重新樂觀套用
      s = clone(from);
      for(const op of opQueue){
        if(op.t==="reset"){
          if(s.resetRev===op.epoch){ const adminRev=s.adminRev||0, vseq=s.vseq||0, ops=s.ops;
            s = norm(null); s.resetRev=op.at; s.layoutRev=op.at; s.adminRev=adminRev; s.vseq=vseq; s.ops=ops; }
          continue; }
        if((s.resetRev||0)!==op.epoch) continue; // 重置前的舊操作，正式套用時也會被跳過
        applyStoreOp(s, op, true);
      }
      const vseq = from.vseq||0, writer = from.writer||"", ops = from.ops;
      s = norm(s); s.vseq = vseq; s.writer = writer; s.ops = ops;
    }
    function dispatch(op, now){
      op.id = session + "-" + (++opSeq); op.at = Date.now();
      const pendingReset = [...opQueue].reverse().find(o=>o.t==="reset");
      op.epoch = pendingReset ? pendingReset.at : (base ? (base.resetRev||0) : 0);
      if(op.t==="reset"){ guests = []; prevOrderCount = 0; deliveryLeaveAt = 0; const adminRev = s.adminRev||0, vseq = s.vseq||0, ops = s.ops;
        s = norm(null); s.resetRev = op.at; s.layoutRev = op.at; s.adminRev = adminRev; s.vseq = vseq; s.ops = ops; }
      else { applyStoreOp(s, op, true); const vseq=s.vseq||0, writer=s.writer||"", ops=s.ops;
        s = norm(s); s.vseq=vseq; s.writer=writer; s.ops=ops; }
      opQueue.push(op);
      if(now) flush(); else scheduleFlush();
      return op;
    }
    function scheduleFlush(){ if(flushTimer || flushing) return;
      flushTimer = setTimeout(()=>{ flushTimer = null; flush(); }, 700); }
    async function flush(){
      if(flushing || !opQueue.length || !base) return;
      flushing = true;
      if(flushTimer){ clearTimeout(flushTimer); flushTimer = null; }
      const batch = opQueue.slice(), baseVseq = base.vseq||0, baseRev = base.rev||0;
      let ns = null;
      try{
        ns = await ctx.update("store", st => {
          let cur = norm(st ? clone(st) : null);
          const rec = new Set(cur.ops.map(x=>x.i));
          for(const op of batch){
            if(rec.has(op.id)) continue; // 已套用過（重送/回音），絕不重複套用
            let ok = false;
            if((cur.resetRev||0)===op.epoch){
              if(op.t==="reset"){ const adminRev=cur.adminRev||0, vseq=cur.vseq||0, ops=cur.ops;
                cur = norm(null); cur.resetRev=op.at; cur.layoutRev=op.at; cur.adminRev=adminRev; cur.vseq=vseq; cur.ops=ops; ok=true; }
              else ok = applyStoreOp(cur, op, false);
            }
            cur.ops.push({ i:op.id, o:ok?1:0 }); rec.add(op.id);
          }
          cur.ops = cur.ops.slice(-300);
          cur.vseq = Math.max(cur.vseq||0, baseVseq)+1;
          cur.rev = Math.max(Date.now(), (cur.rev||0)+1, baseRev+1);
          cur.writer = session; cur.owner = me(); cur.lastAt = Math.max(cur.lastAt||0, Date.now());
          return norm(cur);
        });
      }catch(e){ ns = null; }
      flushing = false;
      if(ns){
        const batchIds = new Set(batch.map(o=>o.id));
        opQueue = opQueue.filter(o=>!batchIds.has(o.id));
        const merged = norm(clone(ns));
        base = clone(merged);
        rebuildLocal(merged);
        // 貓幣獎勵只由存入成功、且結算出這筆獎勵的玩家領取一次
        if(merged.coinGrant && batchIds.has(merged.coinGrant.id) && !grantedCoinOps.has(merged.coinGrant.id)){
          grantedCoinOps.add(merged.coinGrant.id); grantCoins(merged.coinGrant.n); }
        // 前提不成立被跳過的使用者操作（例如對方先雇用/先擴店/錢被先花掉）要讓玩家知道沒扣錢
        const recMap = new Map(merged.ops.map(x=>[x.i,x.o]));
        const failed = batch.filter(o=>recMap.get(o.id)===0 && ["order","expand","hire","deco","furnAdd","furnMove","styleBuy","plantBuy","staffUp","recipe","signBuy","dailyClaim","eventClaim","achClaim","regOrderDone"].includes(o.t));
        if(failed.length && alive) ctx.toast("🐾 有操作跟對方同時進行、沒有生效（沒有扣錢），畫面已同步最新狀態", 4200);
        if(alive && $("#stScene")){ paintLayout(); paint(); }
      } else if(alive){ // 同步失敗：操作保留在佇列，稍後原封不動重送（ops 紀錄保證不重複套用）
        setTimeout(()=>{ if(alive) flush(); }, 1500); }
      const pend = pendingRemote; pendingRemote = null;
      if(pend && alive) handleRemote(pend);
      if(opQueue.length && alive) scheduleFlush();
    }

    let mode = "open", selId = null, locatedShelfId = null, dragOrig = null; // dragOrig：拖曳起點（碰撞擋下/沒移動就不送操作）
    let deliveryLeaveAt = 0, prevOrderCount = 0, deliveryTimer = null; // 東側卸貨：貨車離場動畫與小雪收貨的即時更新 // 貨架面板點選標示：場景中該座貨架高亮
    let previewStyle = null; // 購買前預覽（本機顯示，不存檔不扣錢）：{kind:"item"|"floor"|"wall"|"pack", style, itemId?, type?} 或盆栽 {kind:"plant", variant, itemId}
    let store3d = null; // Store3D api（games/store3d.js，複製 AI 辦公室原碼）
    let myHat = null, myOutfit = null, petCat = null, petCats = [], offlineMsg = "";
    let allHats = {}, allOutfits = {};
    const me = () => ctx.me.uid;
    const $ = q => el.querySelector(q);
    const fever = () => s && s.feverUntil > Date.now();
    const spawnMs = () => Math.max(1600, (4300 - s.lv*350 - (s.deco.sign?300:0) - Math.min(900,((s.petCats&&s.petCats.length)||(s.petOn?1:0))*250)) / (fever()?2.2:1)); // 客人節奏：Lv1 約4.0秒一位、Lv5 約2.6秒一位（狂熱再加速）；客人太多回報後放慢，避免店裡擠滿
    const patience = () => 42000 + (s.deco.plant?15000:0); // 客人變多、排隊變長，耐心拉長才不會還沒結帳就走
    // 駐店寵物：優先用共用存檔快照（多人同一隻）；養貓那邊改名/換色時 petCat 已同步更新，名字顏色跟著新
    const storePets = () => { if(!s) return petCat ? [petSnap(petCat)] : [];
      const fresh = new Map(normPetCats(petCats).map(c=>[petKey(c),c]));
      return normPetCats(s.petCats).map(c=>fresh.get(petKey(c)) || c); };
    const storePet = () => storePets()[0] || petCat;
    const availablePets = () => { const out=[], seen=new Set();
      normPetCats(petCats).concat(storePets()).forEach(c=>{ if(c && !seen.has(petKey(c))){ seen.add(petKey(c)); out.push(c); } });
      return out; };

    function floatTxt(txt, x){
      const sc = $("#stScene"); if(!sc) return;
      const d = document.createElement("div"); d.className = "stFloat"; d.textContent = txt;
      d.style.right = (x||30) + "px"; d.style.bottom = "86px"; sc.appendChild(d);
      setTimeout(()=>d.remove(), 1150);
    }
    async function grantCoins(n){
      if(n<=0) return;
      try{ await ctx.update("pet", st => { const P = window.PetLogic; let w = P ? P.wallet(st?clone(st):null) : (st||{v:2,cats:[]});
        w.coins = (w.coins||0) + n; return w; }); ctx.toast(`${(window.PetDeco||{}).coin||""} 便利商店獎勵 +${n} 貓幣！`); }catch(e){}
    }

    // ----------客人尋路：先走到正確貨架前站好、拿貨，才走去收銀台排隊結帳----------
    // 以前挑貨固定 1.6 秒、走去結帳固定 2.4 秒，不管距離：貨架遠時客人還在半路就被切去結帳，根本沒走到貨架。
    // 現在用格子 A* 繞開家具（旋轉矩形佔地＋客人半徑），位置依路線長度/速度推進，到站停留一下才拿貨/排隊。
    const GUEST_SPEED = 2.3; // 世界單位/秒，與 store3d 貓移動速度一致
    const guestEntrance = () => ({ x:(34/100-.5)*ROOM_W[s.lv-1], z:(96/100-.5)*ROOM_D[s.lv-1] });
    const pctToWorld = (x,y) => ({ x:(x/100-.5)*ROOM_W[s.lv-1], z:(y/100-.5)*ROOM_D[s.lv-1] });
    const worldToPct = w => ({ x:50+w.x/ROOM_W[s.lv-1]*100, y:50+w.z/ROOM_D[s.lv-1]*100 });
    function pointBlocked(w, inflate){
      for(const it of s.layout){ const o = furnObb(it, s.lv); if(!o) continue;
        const dx = w.x-o.cx, dz = w.z-o.cz;
        if(Math.abs(dx*o.ax[0]+dz*o.ax[1]) < o.hw+inflate && Math.abs(dx*o.az[0]+dz*o.az[1]) < o.hd+inflate) return true; }
      return false;
    }
    function guestRoute(from, to){
      const W = ROOM_W[s.lv-1], D = ROOM_D[s.lv-1], cell = .5;
      const nx = Math.ceil(W/cell), nz = Math.ceil(D/cell);
      const cellOf = w => [Math.min(nx-1,Math.max(0,Math.floor((w.x+W/2)/cell))), Math.min(nz-1,Math.max(0,Math.floor((w.z+D/2)/cell)))];
      const center = (i,j) => ({ x:-W/2+(i+.5)*cell, z:-D/2+(j+.5)*cell });
      const [sx,sz] = cellOf(from), [tx,tz] = cellOf(to);
      const blocked = new Uint8Array(nx*nz);
      for(let j=0;j<nz;j++) for(let i=0;i<nx;i++) if(pointBlocked(center(i,j),.38)) blocked[j*nx+i]=1;
      blocked[sz*nx+sx]=0; blocked[tz*nx+tx]=0;
      const key=(i,j)=>j*nx+i, open=[key(sx,sz)], came=new Map(), gs=new Map([[key(sx,sz),0]]);
      const h=(i,j)=>Math.hypot(i-tx,j-tz);
      let found=false;
      while(open.length){
        let bi=0, bf=Infinity;
        for(let n=0;n<open.length;n++){ const k=open[n], f=(gs.get(k)||0)+h(k%nx,Math.floor(k/nx)); if(f<bf){bf=f;bi=n;} }
        const cur=open.splice(bi,1)[0], ci=cur%nx, cj=Math.floor(cur/nx);
        if(cur===key(tx,tz)){ found=true; break; }
        for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){ if(!di&&!dj) continue;
          const i=ci+di, j=cj+dj; if(i<0||j<0||i>=nx||j>=nz) continue;
          if(di&&dj&&(blocked[key(ci+di,cj)]&&blocked[key(ci,cj+dj)])) continue; // 斜走不切家具角
          // 家具格子加高成本而非完全封死：正常一定繞開；貨架被家具圍住/家具被移到客人身上時仍走得出來，不會卡死
          const ng=(gs.get(cur)||0)+Math.hypot(di,dj)+(blocked[key(i,j)]?6:0), k=key(i,j);
          if(ng<(gs.get(k)??Infinity)){ gs.set(k,ng); came.set(k,cur); if(!open.includes(k)) open.push(k); } }
      }
      if(!found) return null;
      const cells=[]; let cur=key(tx,tz);
      while(cur!==undefined){ cells.push(cur); if(cur===key(sx,sz)) break; cur=came.get(cur); }
      cells.reverse();
      let pts=[from, ...cells.slice(1,-1).map(k=>center(k%nx,Math.floor(k/nx))), to];
      // 拉直路線：看得到就直走（沿途不進家具佔地），避免格子鋸齒
      const clear=(a,b)=>{ const d=Math.hypot(b.x-a.x,b.z-a.z), n=Math.max(1,Math.ceil(d/.2));
        for(let i=1;i<n;i++) if(pointBlocked({x:a.x+(b.x-a.x)*i/n, z:a.z+(b.z-a.z)*i/n},.32)) return false; return true; };
      const smooth=[pts[0]]; let anchor=0;
      for(let i=2;i<pts.length;i++) if(!clear(pts[anchor],pts[i])){ smooth.push(pts[i-1]); anchor=i-1; }
      smooth.push(pts[pts.length-1]);
      return smooth;
    }
    // 站位候選：家具正面（依旋轉方向）優先，其次兩側、背面；站位不能落在其他家具裡、不能出店
    function standCandidates(item, lateral){
      const o = furnObb(item, s.lv); if(!o) return [];
      const W = ROOM_W[s.lv-1], D = ROOM_D[s.lv-1], out=[];
      const add=(along,side)=>{ const w={ x:o.cx+o.ax[0]*along+o.az[0]*side, z:o.cz+o.ax[1]*along+o.az[1]*side };
        if(Math.abs(w.x)<W/2-.3 && Math.abs(w.z)<D/2-.3 && !pointBlocked(w,.25)) out.push(w); };
      [lateral,0,-.7,.7,-1.25,1.25].forEach(lat=>add(Math.max(-o.hw+.3,Math.min(o.hw-.3,lat)), o.hd+.62));
      add(o.hw+.62,0); add(-o.hw-.62,0); add(0,-o.hd-.62);
      return out;
    }
    function routeToItem(from, item, lateral){
      for(const stand of standCandidates(item, lateral||0)){
        const route = guestRoute(from, stand);
        if(route) return { route, stand };
      }
      return null;
    }
    const routeLen = route => route.reduce((a,p,i)=>i?a+Math.hypot(p.x-route[i-1].x,p.z-route[i-1].z):0,0);
    function setGuestRoute(g, route, now){
      g.route = route; g.routeLen = routeLen(route); g.dur = g.routeLen/GUEST_SPEED*1000; g.at = now;
    }
    function guestPos(g, now){
      if(!g.route || !g.route.length) return null;
      let d = Math.min(g.routeLen||0, Math.max(0,(now-g.at)/1000*GUEST_SPEED));
      for(let i=1;i<g.route.length;i++){ const a=g.route[i-1], b=g.route[i], seg=Math.hypot(b.x-a.x,b.z-a.z);
        if(d<=seg || i===g.route.length-1){ const f=seg?Math.min(1,d/seg):0;
          return { x:a.x+(b.x-a.x)*f, z:a.z+(b.z-a.z)*f, flip:(b.x-a.x)>.2?1:(b.x-a.x)<-.2?-1:(g.flip||1) }; }
        d-=seg; }
      const last=g.route[g.route.length-1]; return { ...last, flip:g.flip||1 };
    }
    function guestLeave(g, now, happy){ // 依目前位置尋路走出店門，走到了才消失（結帳完開心離場、沒買到生氣離場）
      const pos = guestPos(g, now) || guestEntrance();
      g.stage="leave"; g.sad=!happy; g.happyLeave=!!happy;
      setGuestRoute(g, guestRoute(pos, guestEntrance()) || [pos, guestEntrance()], now);
    }
    // ----------小雪補貨路徑：櫃檯出發→A*繞家具→正確貨架正面站好→上架→繞回櫃檯----------
    const SNOW_SPEED = 3.4;
    function snowHomeWorld(){
      const counter = s.layout.find(i=>i.type==="counter");
      if(!counter) return { x:0, z:ROOM_D[s.lv-1]/2-1.2 };
      const rad=(counter.r||0)*Math.PI/180, c=pctToWorld(counter.x,counter.y);
      // 站收銀台後方（與 catsFor3D 店員排位同側），不站在客人結帳正面
      return { x:c.x+Math.sin(rad)*0.72, z:c.z-Math.cos(rad)*0.72 };
    }
    function snowPos(now){
      if(!snowJob) return null;
      const j=snowJob;
      if(j.phase==="stock") return { ...j.stand, flip:j.flip||1 };
      let d=Math.min(j.routeLen||0, Math.max(0,(now-j.at)/1000*SNOW_SPEED));
      for(let i=1;i<j.route.length;i++){ const a=j.route[i-1],b=j.route[i],seg=Math.hypot(b.x-a.x,b.z-a.z);
        if(d<=seg||i===j.route.length-1){ const f=seg?Math.min(1,d/seg):0;
          return { x:a.x+(b.x-a.x)*f, z:a.z+(b.z-a.z)*f, flip:(b.x-a.x)>.2?1:(b.x-a.x)<-.2?-1:(j.flip||1) }; }
        d-=seg; }
      return { ...j.route[j.route.length-1], flip:j.flip||1 };
    }
    function startSnowJob(jobs, now){
      // jobs 同一座貨架；路線用客人同一套 A*＋站位候選，保證走到正確貨架正面、不穿家具
      const item=s.layout.find(i=>i.id===jobs[0].itemId); if(!item) return false;
      const from=snowPos(now)||snowHomeWorld();
      const dest=routeToItem(from,item,0); if(!dest) return false;
      snowJob={ phase:"toShelf", jobs, itemId:item.id, route:dest.route, stand:dest.stand,
        routeLen:routeLen(dest.route), at:now, flip:1 };
      snowJob.dur=snowJob.routeLen/SNOW_SPEED*1000;
      return true;
    }
    function advanceSnowJob(now){
      if(!snowJob) return;
      const j=snowJob;
      if(s.paused || mode==="arrange" || !s.staffHire.snow){ snowJob=null; return; } // 休息/布置取消任務，貨不消失（還沒上架）
      if(j.phase==="toShelf" && now-j.at>=(j.dur||0)){
        // 到正確貨架前才真的上架；到站時再驗倉庫/容量/貨架還在，不超補、不補錯座
        const item=s.layout.find(i=>i.id===j.itemId);
        if(item) for(const job of j.jobs){
          const cur=stockOf(s,j.itemId,job.prod)+(PBY[job.prod].machine?popCookingOf(s,j.itemId,job.prod):0);
          const mv=Math.min(job.mv, s.storage[job.prod]||0, Math.max(0,capOf(s)-cur));
          if(mv>0) dispatch({ t:"restock", prod:job.prod, itemId:j.itemId, mv });
        }
        j.phase="stock"; j.at=now; j.dur=650; // 站好上架停留
      } else if(j.phase==="stock" && now-j.at>=(j.dur||0)){
        const home=snowHomeWorld();
        const route=guestRoute(j.stand,home)||[j.stand,home];
        snowJob={ phase:"return", jobs:[], itemId:null, route, stand:home, routeLen:routeLen(route), at:now, flip:j.flip||1 };
        snowJob.dur=snowJob.routeLen/SNOW_SPEED*1000;
      } else if(j.phase==="return" && now-j.at>=(j.dur||0)) snowJob=null;
    }
    // ----------客人模擬 ----------
    function spawnGuest(){
      if(!alive || !s || !isLeader() || s.paused || mode==="arrange" || !s.opened || !readyOpen() || guests.filter(g=>g.stage!=="leave").length >= guestCapOf(s)) return; // 離場中不佔名額
      const pool = unlocked(s).filter(p=>s.shelf[p.id]>0);
      const reg = REGULARS.find(r=>!s.regDone[r.id] && (s.reg[r.id]||0) < r.goal && PBY[r.want].lv<=s.lv && Math.random()<.16);
      const partner = ctx.partner && ctx.partner();
      let cat, name = "", want;
      if(reg){ cat = reg.cat; name = reg.n; want = PBY[reg.want]; }
      else if(partner && !(ctx.isOnline && ctx.isOnline(partner.user_id)) && Math.random()<.12){ cat = partner.cat; name = partner.name; want = pool.length?pool[Math.floor(Math.random()*pool.length)]:PROD[0]; }
      else { // 客人外觀固定：進店時定裝、整趟不換；隨機客人避開店內已有外觀，不會一排長一樣
        const usedCats = new Set(guests.map(z=>z.cat));
        const freeCats = GUEST_CATS.filter(c=>!usedCats.has(c));
        const catPool = freeCats.length ? freeCats : GUEST_CATS;
        cat = catPool[Math.floor(Math.random()*catPool.length)];
        want = pool.length?pool[Math.floor(Math.random()*pool.length)]:PROD[0]; }
      const stocked = shelfItems(s,want.id).filter(i=>stockOf(s,i.id,want.id)>0);
      const shelfId = stocked.length ? stocked[Math.floor(Math.random()*stocked.length)].id : null; // 客人去有貨的那座貨架拿
      const g = { id:++gid, cat, name, want:want.id, shelfId, reg:reg?reg.id:null, stage:"pick", at:Date.now(), pat:patience() };
      const shelfItem = s.layout.find(i=>i.id===shelfId) || shelfItems(s)[0];
      const dest = shelfItem ? routeToItem(guestEntrance(), shelfItem, ((g.id%3)-1)*.65) : null;
      if(dest) setGuestRoute(g, dest.route, g.at); else { g.route=[guestEntrance()]; g.routeLen=0; g.dur=0; }
      guests.push(g);
      paintGuests();
    }
    function clearGuests(){ // 客人全移除；已拿商品放回貨架（return 操作只認已成功拿貨的 pick，不會憑空生貨）
      if(isLeader()) guests.forEach(g=>{ if((g.stage==="queue"||g.stage==="walk") && g.pickOp)
        dispatch({ t:"return", prod:g.want, itemId:g.shelfId, pick:g.pickOp }); });
      guests = [];
      broadcastGuests();
    }
    function broadcastGuests(){ if(ctx.broadcast) ctx.broadcast({ g:"store", k:"guests", sid:session, guests, snowJob }); }
    function tick(){
      if(!alive || !s) return;
      if(!isLeader()){ paint(); return; } // 客人/到貨/小雪只由一位模擬者跑，其他人看廣播快照
      const now = Date.now();
      // 進貨到店（arrive 操作以 oid 認單，兩人同時看到到貨也只入庫一次）
      const due = s.orders.filter(o=>o.at<=now);
      if(due.length){ due.forEach(o=>dispatch({ t:"arrive", oid:o.oid }));
        sfx().select && sfx().select(); ctx.toast(s.staffHire.snow ? "🚚 小雪已在東側卸貨區收貨進倉庫，會自動上架" : "🚚 進貨到東側卸貨區了！已進倉庫，到「貨架」分頁補貨上架"); }
      { const duePop = popCookList(s).filter(b=>b.readyAt<=now); // 爆米花製作滿 1 分鐘才進可賣庫存
        if(duePop.length){ duePop.forEach(b=>dispatch({ t:"popReady", batchId:b.id }));
          ctx.toast("🍿 爆米花爆好了！可以賣了", 3200); sfx().select && sfx().select(); } }
      if(s.paused && guests.length) clearGuests(); // 暫停營業：客人直接移除，不待在店裡
      // 小雪自動上架（暫停營業時休息）；沒雇用小雪就要自己點補貨鍵
      // 物流順暢（2026-12-18）：原本每 tick 只補一座貨架，多座空架要排隊等好幾秒、
      // 倉庫有貨客人卻撲空。改一 tick 依最空優先連補多座（座數隨等級），
      // 同商品倉庫量逐筆扣帳不超補，總量有上限不洗版操作紀錄。
      advanceSnowJob(now);
      if(!s.paused && s.staffHire.snow && !snowJob && !(deliveryInfo(now)&&deliveryInfo(now).trip)){
        const snowLv = s.staffLv ? s.staffLv.snow : 1;
        const perShelf = 1 + snowLv;                 // 每座一次補幾件（等級越高越多）
        const maxShelves = 2 + snowLv;               // 一 tick 連補幾座
        const cands = [];
        shelfItems(s).forEach(i=>SHELF_PROD[i.type].forEach(pid=>{ if(PBY[pid].lv>s.lv || !(s.storage[pid]>0)) return;
          const n = stockOf(s,i.id,pid)+(PBY[pid].machine?popCookingOf(s,i.id,pid):0); if(n<capOf(s)) cands.push({ itemId:i.id, prod:pid, n }); })); // 製作中也佔容量，小雪不超補
        cands.sort((a,b)=>((PBY[b.prod].machine?1:0)-(PBY[a.prod].machine?1:0))||a.n-b.n); // 爆米花優先同時進機器製作，六種口味一起等 1 分鐘
        const whLeft = { ...s.storage };
        // 一趟只去一座貨架（最空優先；爆米花機六口味同一趟），走到了才上架，路徑才正確
        // maxShelves 保留為等級節奏：等級越高走越快（SNOW_SPEED 固定，靠一趟多補 perShelf 件）
        const first = cands[0];
        if(first){
          const jobs=[];
          for(const c of cands.filter(x=>x.itemId===first.itemId)){
            const mv = Math.min(whLeft[c.prod]||0, capOf(s)-c.n, PBY[c.prod].machine ? capOf(s) : perShelf);
            if(mv<=0) continue;
            whLeft[c.prod]-=mv; jobs.push({ prod:c.prod, itemId:c.itemId, mv });
            if(!PBY[c.prod].machine && jobs.length>=maxShelves) break;
          }
          if(jobs.length) startSnowJob(jobs, now);
        }
      }
      // 客人挑貨→排隊
      guests.forEach(g=>{
        if(g.stage==="pick" && now-g.at>(g.dur||0)+800){ // 走到正確貨架前站好、停留挑貨後才拿
          if(!(g.shelfId && stockOf(s,g.shelfId,g.want)>0)){ // 原本那座被拿空/被移除了就換一座有貨的，重新走過去
            const alt = shelfItems(s,g.want).find(i=>stockOf(s,i.id,g.want)>0 && i.id!==g.shelfId);
            if(alt){ const dest = routeToItem(guestPos(g,now)||guestEntrance(), alt, ((g.id%3)-1)*.65);
              if(dest){ g.shelfId = alt.id; setGuestRoute(g, dest.route, now); return; } }
            g.shelfId = null; }
          if(g.shelfId){ const counter = s.layout.find(i=>i.type==="counter");
            const slot = guests.filter(z=>z!==g && (z.stage==="walk"||z.stage==="queue")).length;
            const dest = counter ? routeToItem(guestPos(g,now)||guestEntrance(), counter, 0) : null;
            g.pickOp = dispatch({ t:"pick", prod:g.want, itemId:g.shelfId }).id; g.stage="walk"; g.slot=slot;
            if(dest) setGuestRoute(g, dest.route, now); else { g.route=[guestPos(g,now)||guestEntrance()]; g.routeLen=0; g.dur=0; g.at=now; } }
          else guestLeave(g, now);
        }
        if(g.stage==="walk" && now-g.at>(g.dur||0)+350){ g.stage="queue"; g.at=now; } // 真的走到收銀台前才能結帳
        if(g.stage==="queue" && now-g.at>g.pat){ if(g.pickOp) dispatch({ t:"return", prod:g.want, itemId:g.shelfId, pick:g.pickOp }); guestLeave(g, now); }
      });
      guests = guests.filter(g=>!(g.stage==="leave" && now-g.at>(g.dur||0)+250));
      // 花花自動結帳（客人走到收銀檯面前才結）；沒雇用花花就要自己點收銀台
      if(!s.paused && s.staffHire.flower && guests.some(g=>g.stage==="queue") && Math.random()<Math.min(.95,.55+.12*(s.staffLv?s.staffLv.flower:1))) checkout(true); // 花花結帳跟上客人量，等級越高越快
      broadcastGuests();
      paint();
    }
    function checkout(auto, guestId){
      if(s.paused){ if(!auto) ctx.toast("⏸ 暫停營業中，按「恢復營業」再結帳"); return; }
      const g = guestId ? guests.find(x=>x.id===guestId && x.stage==="queue")
                        : guests.find(x=>x.stage==="queue"); // 只有走到收銀檯面前的客人才能結帳
      if(!g){ if(!auto){ if(guests.some(x=>x.stage==="walk"||x.stage==="pick")) ctx.toast("🐾 客人還在挑貨/還沒走到收銀檯面前，等一下下"); sfx().tap && sfx().tap(); } return; }
      if(!isLeader()){ // 非模擬者點結帳：請模擬者結，客人與拿貨紀錄都在他那邊
        if(ctx.broadcast) ctx.broadcast({ g:"store", k:"checkout", sid:session, guestId:g.id });
        ctx.toast("🧾 結帳中…"); sfx().tap && sfx().tap(); return; }
      guestLeave(g, Date.now(), true); // 結帳完走出店外，不要直接消失
      const p = PBY[g.want];
      let earn = Math.round(p.price * (fever()?1.5:1));
      if(s.deco.music && Math.random()<.2) earn += Math.ceil(p.price*.3);
      if(s.petOn && Math.random()<.12+Math.min(.18,((s.petCats&&s.petCats.length)||1)*.03)) earn += 3;
      // 熟客獎勵/字母/狂熱/貓幣都在 checkout 操作裡以伺服器存檔結算，這裡只先算提示文字
      let reward = 0;
      if(g.reg){ const r = REGULARS.find(x=>x.id===g.reg);
        if(r && (s.reg[g.reg]||0)+1>=r.goal && !s.regDone[r.id]){ reward = r.reward;
          ctx.toast(`⭐ 熟客任務完成：${r.n}！獎勵 $${r.reward}`); sfx().level && sfx().level(); ctx.burst && ctx.burst(); } }
      let letter = null;
      if(!fever() && Math.random() < (s.deco.neon?.13:.08)){
        const missing = LETTERS.filter(l=>!s.letters.includes(l));
        if(missing.length){ letter = missing[Math.floor(Math.random()*missing.length)];
          if(s.letters.length+1>=4){ ctx.toast("🔥 MEOW 集滿！狂熱模式 45 秒：客人變多、售價 1.5 倍！"); sfx().level && sfx().level(); ctx.burst && ctx.burst(); }
          else ctx.toast(`✨ 客人留下字母 ${letter}（${s.letters.join("")+letter}）集滿 MEOW 開狂熱！`); } }
      if((s.served+1)%100===0){ const nl = mainLvOf(s)+1, r = mainLvReward(nl);
        ctx.toast(`🎉 主等級升到 Lv${nl}！獎勵 $${r.money.toLocaleString()} + ${r.coins} 貓幣`, 4600); sfx().level && sfx().level(); ctx.burst && ctx.burst(); }
      dispatch({ t:"checkout", prod:g.want, pick:g.pickOp, earn, reg:g.reg, letter });
      broadcastGuests();
      sfx().coin ? sfx().coin() : (sfx().select && sfx().select());
      floatTxt("+$"+(earn+reward), 40+Math.random()*40);
      paint();
    }


    // ----------自由布置模式 ----------
    const hasCounter = () => s.layout.some(i=>i.type==="counter");
    const hasShelf = () => s.layout.some(i=>SHELF_TYPES.includes(i.type));
    const readyOpen = () => hasCounter() && hasShelf();
    function setMode(m){
      if(m==="open" && !readyOpen()){ ctx.toast(!hasCounter() ? "先布置收銀台才能開店 🧾" : "先布置至少一座貨架才能開店 🛒", 3600); sfx().tap && sfx().tap(); return; }
      mode = m; selId = null; previewStyle = null;
      if(m==="arrange"){ tab = "arrange"; ctx.toast("🛋️ 布置模式：從目錄放置收銀台、貨架，再拖曳到喜歡的位置", 3600); }
      else { tab = "shop"; dispatch({ t:"opened", on:true }, true); ctx.toast("🏪 布置完成，開店營業！"); }
      paintLayout(); paint();
    }
    function togglePause(){
      if(!s.opened || !readyOpen()){ ctx.toast("先布置收銀台和貨架、開店後才能暫停營業 🏪"); return; }
      const on = !s.paused;
      dispatch({ t:"pause", on }, true);
      if(on){ clearGuests(); ctx.toast("⏸ 暫停營業：客人已離開，可以慢慢布置", 3800); }
      else ctx.toast("▶ 恢復營業！客人要來囉 🏪", 3200);
      (on ? (sfx().pause && sfx().pause()) : (sfx().unpause && sfx().unpause())); paintLayout(); paint();
    }
    // ----------3D 場景（Store3D：辦公室原碼相機/牆面/家具，貓用像素貓 billboard）----------
    // ----------東側卸貨區（A）：訂貨→貨車停東側馬路卸貨→小雪走去收貨→進倉庫自動上架----------
    // 純視覺層：入庫仍由既有 arrive 操作在到貨時間結算（oid 認單、只入庫一次），不改同步/經濟。
    function deliveryInfo(now){
      now = now || Date.now();
      if(!s) return null;
      const orders = (s.orders||[]).slice().sort((a,b)=>a.at-b.at);
      if(!orders.length)
        return (deliveryLeaveAt && now-deliveryLeaveAt<3200) ? { leaving:true, leaveAt:deliveryLeaveAt } : null;
      const clusters = [];
      orders.forEach(o=>{ const c = clusters[clusters.length-1];
        if(c && o.at-c.at<=3000){ c.qty += (+o.n||0); c.count++; }
        else clusters.push({ at:o.at, qty:(+o.n||0), count:1 }); });
      const next = clusters.find(c=>c.at>now-1500) || clusters[clusters.length-1];
      const hasSnow = !!(s.staffHire && s.staffHire.snow);
      let trip = null;
      if(hasSnow) for(const c of clusters){
        const start = c.at-8800, end = c.at-200; // 貨車約 3.4 秒停好，小雪出發收貨、到貨前抱回店裡
        if(now>=start && now<=end){ trip = { at:c.at, start, end, f:(now-start)/(end-start), qty:c.qty }; break; }
      }
      const picked = !!(trip && trip.f>=0.54);
      return { startAt:orders[0].at-12000, nextAt:next.at, lastAt:orders[orders.length-1].at,
        qty:next.qty, count:orders.length, boxes:picked?0:Math.max(1,Math.min(6,Math.ceil(next.qty/10))),
        hasSnow, trip };
    }
    function snowRoutePos(home, trip){
      const W = ROOM_W[s.lv-1]+1.6, D = ROOM_D[s.lv-1]+1.6; // 店面實際寬深（store3d ROOM_DIMS）
      const door = { x:-2.2, z:ROOM_D[s.lv-1]/2-0.55, g:0 };
      const inside = guestRoute(home, door) || [home, door]; // 店內段 A* 繞家具，不穿貨架
      const pts = [ // 世界座標：櫃檯→(A*繞家具)→店門口→東側人行道→卸貨紙箱
        ...inside.map(p=>({ x:p.x, z:p.z, g:0 })),
        { x:-2.2, z:D/2+1.75, g:-0.58 },
        { x:W/2+2.55, z:D/2+2.45, g:-0.58 },
        { x:W/2+2.55, z:3.2, g:-0.58 },
        { x:W/2+3.7, z:2.95, g:-0.58 }
      ];
      const seg = []; let total = 0;
      for(let i=1;i<pts.length;i++){ const d = Math.hypot(pts[i].x-pts[i-1].x, pts[i].z-pts[i-1].z); seg.push(d); total += d; }
      const atDist = dist => { let d = Math.max(0, Math.min(total, dist));
        for(let i=0;i<seg.length;i++){ if(d<=seg[i] || i===seg.length-1){ const f = seg[i]?d/seg[i]:0;
            const a = pts[i], b = pts[i+1];
            return { x:a.x+(b.x-a.x)*f, z:a.z+(b.z-a.z)*f, g:a.g+(b.g-a.g)*f,
              flip:(b.x-a.x)>0.25?1:(b.x-a.x)<-0.25?-1:1 }; } d -= seg[i]; }
        return pts[pts.length-1]; };
      const f = trip.f;
      const ease = x => x*0.55 + (x*x*(3-2*x))*0.45; // 緩入緩出混線性：起步到站不頓、中段不暴衝
      if(f<0.46) return { ...atDist(total*ease(f/0.46)), phase:"out" };
      if(f<0.54) return { ...pts[pts.length-1], flip:1, phase:"pick" };
      return { ...atDist(total*(1-ease((f-0.54)/0.46))), phase:"back" };
    }
    function catsFor3D(){
      const cats = [];
      const counter = s.layout.find(i=>i.type==="counter");
      // 店員一排站在收銀台後：在線成員（多人進來就排一排）＋雇用的店員貓；沒收銀台時先站店中央，布置模式也看得到（修店員消失）
      let members = (ctx.allMembers ? ctx.allMembers() : [{ uid:me(), name:ctx.me.name, cat:ctx.me.cat }]).filter(m=>m && m.uid);
      // 店員就是玩家的貓：有上線才顯示在櫃檯前（離線不顯示），自己永遠顯示、排第一個
      const seenUid = new Set([me()]);
      members = members.filter(m=>m.uid!==me() && !seenUid.has(m.uid) && seenUid.add(m.uid) && ctx.isOnline && ctx.isOnline(m.uid)).slice(0,5);
      members.unshift({ uid:me(), name:ctx.me.name, cat:ctx.me.cat || "orange" });
      const crew = members.map(m=>({ key:"clerk-"+m.uid, cat:m.cat || "orange", name:m.name || "玩家",
          hat: typeof allHats[m.uid]==="string" ? (Pix.HATS[allHats[m.uid]] ? allHats[m.uid] : null) : (m.uid===me() ? myHat : (Pix.isQn(m.cat) ? null : "santa")),
          outfit: Pix.validOutfit(allOutfits[m.uid]) || (m.uid===me() ? myOutfit : null) }))
        .concat(STAFF_DEFS.filter(d=>s.staffHire[d.id]).map(d=>
          ({ key:"staff-"+d.id, id:d.id, cat:d.cat, name:d.n+" Lv"+((s.staffLv&&s.staffLv[d.id])||1), hat:null, outfit:null })));
      const rad = counter ? (counter.r||0)*Math.PI/180 : 0;
      const cx = counter ? counter.x : 50, cy = counter ? counter.y : 72;
      const behind = counter ? 0.72 : 0; // 收銀台後方距離（world 單位）
      const dinfo = deliveryInfo();
      crew.forEach((c,i)=>{
        const off = (i - (crew.length-1)/2) * 2.2; // 沿收銀台橫向排一排（world 單位）
        const wx = Math.cos(rad)*off + Math.sin(rad)*behind;
        const wz = Math.sin(rad)*off - Math.cos(rad)*behind;
        const homeX = Math.min(94,Math.max(6, cx + wx/ROOM_W[s.lv-1]*100 ));
        const homeY = Math.min(94,Math.max(8, cy + wz/ROOM_D[s.lv-1]*100 ));
        if(c.id==="snow" && snowJob){ // 小雪補貨：沿 A* 路線抱箱走到正確貨架前上架再回櫃檯
          const rp=snowPos(Date.now())||snowHomeWorld();
          cats.push({ key:c.key, svg:sprite(c.cat,"happy",{hat:c.hat,outfit:c.outfit}),
            x:50+rp.x/ROOM_W[s.lv-1]*100, y:50+rp.z/ROOM_D[s.lv-1]*100,
            size:1.85, always:true, clerk:true, order:i, speed:8.5, flip:rp.flip,
            carry:snowJob.phase==="toShelf",
            bubble:snowJob.phase==="stock"?"上架中 📦":snowJob.phase==="return"?"補好了 ✨":"去補貨 📦",
            name:c.name });
          return;
        }
        if(c.id==="snow" && dinfo && dinfo.trip){ // 小雪離開櫃檯，走去東側卸貨區收貨再抱回來
          const homeW = { x:(homeX/100-0.5)*ROOM_W[s.lv-1], z:(homeY/100-0.5)*ROOM_D[s.lv-1] };
          const rp = snowRoutePos(homeW, dinfo.trip);
          cats.push({ key:c.key, svg:sprite(c.cat,"happy",{hat:c.hat,outfit:c.outfit}),
            x:50+rp.x/ROOM_W[s.lv-1]*100, y:50+rp.z/ROOM_D[s.lv-1]*100,
            size:1.85, always:true, clerk:true, order:i, groundY:rp.g, speed:8.5, flip:rp.flip,
            carry:rp.phase==="back",
            bubble: rp.phase==="out" ? "去東側收貨 🚚" : rp.phase==="pick" ? "收到了 📦" : "搬回店裡 📦",
            name:c.name });
          return;
        }
        cats.push({ key:c.key, svg:sprite(c.cat,"happy",{hat:c.hat,outfit:c.outfit}), // 店員與自己用 C 站立（excited），不要 D 跳舞揮手
          x:homeX, y:homeY,
          size:1.85, always:true, clerk:true, order:i,
          bubble: i===0 ? (s.paused ? "暫停營業中 ⏸" : "歡迎光臨！") : null, name:c.name });
      });
      const shelfF = s.layout.filter(i=>SHELF_TYPES.includes(i.type));
      const rug = s.layout.find(i=>i.type==="rug");
      storePets().forEach((sp,i)=>{ // 全部駐店：每隻各自在店裡走動，起點散開不疊在一起
        const col=i%5, row=Math.floor(i/5);
        cats.push({ key:"pet-"+petKey(sp), svg:sprite(sp.color,"loaf"), svgWalk:sprite(sp.color,"happy"), wander:true,
          x:Math.min(92,Math.max(8,(rug?rug.x:46)+(col-2)*7)), y:Math.min(94,Math.max(18,(rug?rug.y:84)+(row%3-1)*6)),
          size:1.25, name:sp.name }); });
      (s.paused ? [] : guests).forEach((g,i)=>{ // 暫停營業不顯示客人
        let pos = guestPos(g, Date.now());
        if(g.stage==="queue" && counter){ // 排隊往前補位：站收銀台正面，依排隊順序往後排
          const qi = guests.filter(z=>z.stage==="queue").indexOf(g);
          const cands = standCandidates(counter, 0);
          if(cands.length){ const o = furnObb(counter, s.lv);
            const qcol = [0,-1,1][qi%3]*.95, qrow = Math.floor(qi/3)*.95; // 排隊三人一排往後站，客人多也不會排到店外
            const tries = [[qcol,qrow],[-qcol,qrow],[0,qrow],[qcol,qrow+.95],[0,qrow+.95]];
            for(const [lat,dep] of tries){ const w = { x:cands[0].x+o.ax[0]*lat+o.az[0]*dep, z:cands[0].z+o.ax[1]*lat+o.az[1]*dep };
              if(Math.abs(w.x)<ROOM_W[s.lv-1]/2-.3 && Math.abs(w.z)<ROOM_D[s.lv-1]/2-.3 && !pointBlocked(w,.2)){ pos = { ...w, flip:g.flip||1 }; break; } }
            if(!pos || g.stage!=="queue") pos = pos || { ...cands[0], flip:g.flip||1 }; } }
        if(!pos){ const f = shelfF.find(x=>x.id===g.shelfId) || shelfF[0]; // 舊版廣播的客人沒有路線時退回貨架前
          pos = f ? pctToWorld(f.x, f.y+11) : guestEntrance(); }
        const pct = worldToPct(pos);
        cats.push({ key:"guest"+g.id, fixed:true, svg:sprite(g.cat, g.sad?"angry":"happy"), x:pct.x, y:pct.y, size:1.7,
          speed:2.6, flip:pos.flip,
          bubble:g.sad?"💢":g.happyLeave?"👋":PBY[g.want].e+(g.stage==="pick"?"？":g.stage==="walk"?"…":""), name:g.name||null,
          enter:true, leave:g.stage==="leave" });
      });
      return cats;
    }
    // 預覽套用：只改送進 3D 的顯示資料，不動存檔 s（取消預覽就回到原樣）
    const effLayout = () => !previewStyle ? s.layout
      : previewStyle.kind==="pack" ? s.layout.map(i=>isFixedDecor(i.type) ? i : { ...i, style:previewStyle.style }) // 盆栽不進主題包，預覽整套也不換它
      : previewStyle.kind==="item" ? s.layout.map(i=>i.id===previewStyle.itemId ? { ...i, style:previewStyle.style } : i)
      : previewStyle.kind==="plant" ? s.layout.map(i=>i.id===previewStyle.itemId ? { ...i, variant:previewStyle.variant } : i)
      : s.layout;
    const effRoomStyle = kind => (previewStyle && (previewStyle.kind==="pack" || previewStyle.kind===kind))
      ? previewStyle.style : s[kind+"Style"];
    function push3D(){ if(!s) return;
      const oc = (s.orders||[]).length;
      if(prevOrderCount>0 && oc===0) deliveryLeaveAt = Date.now(); // 最後一張訂單入庫，貨車開走
      prevOrderCount = oc;
      if(store3d) store3d.update({ mode, selId, locateId:(tab==="shelf" ? locatedShelfId : null), lv:s.lv, layout:effLayout(), cats:catsFor3D(),
        delivery:deliveryInfo(), floorStyle:effRoomStyle("floor"), wallStyle:effRoomStyle("wall"),
        sign:{ name:s.signName || "喵喵便利商店", ...(SIGNBY[s.signStyle] || SIGNBY.pink) }, // 門口＋後方店名同步活動招牌自訂顏色
        popCooking:Object.fromEntries(s.layout.filter(i=>i.type==="popcorn").map(i=>[i.id,{
          n:popCookingOf(s,i.id), left:popCookLeftSec(s,i.id) }])) }); }
    function paintLayout(){
      const sc = $("#stScene"); if(!sc || !s) return;
      sc.classList.toggle("arranging", mode==="arrange");
      sc.classList.toggle("paused", !!s.paused); // 暫停營業：上方開店營業/重新布置按鈕完全消失
      const pb = $("#stPauseBtn"); if(pb){ pb.textContent = s.paused ? "▶ 恢復營業" : "⏸ 暫停營業"; pb.classList.toggle("on", !!s.paused);
        pb.style.display = (s.opened && readyOpen()) ? "" : "none"; }
      const ps = $("#stPausedSign"); if(ps) ps.style.display = s.paused ? "" : "none";
      const em = $("#stEmpty"); if(em) em.style.display = s.layout.length ? "none" : "";
      push3D();
    }
    function mount3D(){
      const box = $("#st3dMount"); if(!box) return;
      store3d = null; box.innerHTML = "";
      const loading = document.createElement("div"); loading.className = "st3dLoading";
      loading.textContent = "🏗️ 3D 店面載入中…"; box.appendChild(loading);
      const fail = err => { if(err) console.error("3D 店面載入失敗", err); if(!alive || !$("#st3dMount")) return;
        box.innerHTML = `<div class="st3dErr"><div>😿 3D 店面載入失敗<br><small>網路不穩或瀏覽器不支援 WebGL</small></div><button id="st3dRetry">再試一次</button></div>`;
        const rb = $("#st3dRetry"); if(rb) rb.addEventListener("click", mount3D); };
      if(!window.Store3D){ fail(); return; }
      window.Store3D.mount(box, {
        onSelect(id){ selId = id; paintLayout(); paintTab(); },
        onDrag(id, x, y, phase){ const item = s.layout.find(i=>i.id===id); if(!item) return null;
          selId = id;
          if(!dragOrig || dragOrig.id!==id) dragOrig = { id, x:item.x, y:item.y, r:item.r };
          // 碰撞：整步不行就沿單軸滑（貼著貨架滑過去），都不行就停在原地；已重疊的舊家具只准往外拖
          const curScore = furnOverlapScore(s.layout, item, s.lv, id);
          let blocked = false;
          const tries = [[x,y],[x,item.y],[item.x,y]];
          for(let ti=0; ti<tries.length; ti++){
            const cand = { ...item, x:tries[ti][0], y:tries[ti][1] };
            const sc = furnOverlapScore(s.layout, cand, s.lv, id);
            if(sc<=.001 || sc<curScore-.0005){ item.x = cand.x; item.y = cand.y; blocked = ti>0; break; }
            if(ti===tries.length-1) blocked = true;
          }
          if(phase==="end"){
            if(blocked) ctx.toast("🐾 這裡有其他家具了，家具裝飾不能重疊，換個位置放", 3200);
            if(item.x!==dragOrig.x || item.y!==dragOrig.y)
              dispatch({ t:"furnMove", itemId:id, x:item.x, y:item.y, r:item.r }, true);
            dragOrig = null; paintLayout(); paintTab();
          } else push3D();
          return { x:item.x, y:item.y, blocked }; },
        onTap(type, itemId){ if(mode!=="open") return;
          if(type==="counter"){ checkout(false); return; }
          if(type==="popcorn"){ const pick = SHELF_PROD.popcorn.find(id=>s.storage[id]>0 && stockOf(s,itemId,id)+popCookingOf(s,itemId,id)<capOf(s));
            if(pick){ restock(pick, itemId); return; } // 倉庫有訂來的爆米花：點機器上架製作
            const n = SHELF_PROD.popcorn.reduce((a,id)=>a+stockOf(s,itemId,id),0);
            const cooking = popCookingOf(s,itemId), left = popCookLeftSec(s,itemId);
            ctx.toast(cooking>0 ? `🍿 製作中 ${cooking} 包，還要等 ${left} 秒爆好才能賣` : n>0 ? `🍿 爆米花機裡共 ${n} 包，客人會自己來買` : "🍿 爆米花機是空的，去「訂貨」訂爆米花", 3200);
            sfx().tap && sfx().tap(); return; }
          const ids = (SHELF_PROD[type]||[]).filter(id=>PBY[id].lv<=s.lv);
          const pick = ids.find(id=>s.storage[id]>0 && stockOf(s,itemId,id)<capOf(s)) || ids[0];
          if(pick) restock(pick, itemId); }
      }).then(api=>{ if(!alive){ api.unmount(); return; }
        store3d = api; loading.remove(); push3D(); paint();
      }).catch(fail);
    }
    function editSel(fn){ const i = s.layout.find(x=>x.id===selId); if(!i){ ctx.toast("先點選一件家具 🐾"); return; } fn(i); paintLayout(); paintTab(); }

    // ----------畫面 ----------
    function paintGuests(){ push3D(); }
    let shelfPanelSig = ""; // 貨架面板內容沒變就不重建 DOM，避免補貨鍵在手指下消失
    function paint(){
      if(!s || !$("#stScene")) return;
      $("#stScene").classList.toggle("paused", !!s.paused);
      $("#stMoney").textContent = s.money.toLocaleString();
      { const sn = $("#stSignName"); if(sn){ const sty = SIGNBY[s.signStyle] || SIGNBY.pink;
          sn.textContent = s.signName || "喵喵便利商店"; sn.style.background = sty.bg; sn.style.color = sty.fg; } }
      $("#stLvN").textContent = mainLvOf(s); // 圓圈是主等級（經驗），不是店面擴充等級
      $("#stGem").textContent = s.served;
      $("#stRev").textContent = "今日營收 $" + s.total.toLocaleString();
      { const fp = $("#stFeverPill"), fh = `<span>${fever()?"🔥狂熱 "+Math.ceil((s.feverUntil-Date.now())/1000)+"s":"狂熱"}</span>` + LETTERS.map(l=>`<span class="lt ${s.letters.includes(l)||fever()?"on":""}">${l}</span>`).join("");
        if(fp._h !== fh){ fp._h = fh; fp.innerHTML = fh; } } // 沒變不重建 DOM，tick 不搶按鈕的主執行緒
      { const pp = $("#stPopCookPill"); if(pp){ const cooking = popCookTotal(s);
          if(cooking>0){ const left = Math.max(0, Math.ceil((Math.min(...popCookList(s).map(b=>b.readyAt))-Date.now())/1000));
            pp.style.display=""; pp.innerHTML = `<span class="pop">🍿</span> 製作中 ${cooking} 包・還要等 ${left} 秒`; }
          else pp.style.display="none"; } }
      const expIn = s.served % 100, expNeed = 100 - expIn; // 經驗條每 100 位客人一輪，顯示還需多少
      $("#stExpBar").style.width = expIn + "%";
      { const nl = mainLvOf(s)+1, r = mainLvReward(nl);
        $("#stExpTxt").textContent = `經驗 ${expIn}/100・還需 ${expNeed} 位升 Lv${nl}（獎勵 $${r.money.toLocaleString()} + ${r.coins} 貓幣）`; }
      { const bd = $("#stAlertBadge"); if(bd){ const n = stockAlerts(s).length;
          bd.textContent = n>99?"99+":n; bd.style.display = n?"":"none"; } } // 報表分頁紅點：庫存警示數量
      if(mode==="arrange"){ paintTab(); return; }
      paintGuests(); paintTab();
    }
    function restock(id, itemId){
      const p = PBY[id], cap = capOf(s);
      const roomOf = i => cap-stockOf(s,i.id,id)-(p.machine?popCookingOf(s,i.id,id):0);
      const it = itemId ? shelfItems(s,id).find(i=>i.id===itemId) : shelfItems(s,id).find(i=>roomOf(i)>0);
      if(!it){ ctx.toast("先布置一座賣"+p.n+"的貨架 🛒"); return; }
      if(s.storage[id]<=0){ ctx.toast(`${p.e} 倉庫沒有${p.n}，先去「訂貨」`); sfx().tap && sfx().tap(); tab="order"; paint(); return; }
      if(roomOf(it)<=0){ ctx.toast(p.machine ? "🍿 機器滿了（可賣＋製作中），等爆好再補" : "這座貨架滿了"); return; }
      const mv = Math.min(s.storage[id], roomOf(it));
      dispatch({ t:"restock", prod:id, itemId:it.id, mv }, true); // 只補這座：倉庫扣多少、這座加多少在伺服器存檔上一次結清
      if(p.machine) ctx.toast(`🍿 ${p.n} 進機器製作中，等 1 分鐘爆好才能賣`, 3600);
      sfx().place ? sfx().place() : sfx().select(); paint();
    }
    const furnStyleOfType = type => { const it = s.layout.find(i=>i.type===type && i.style && i.style!=="classic");
      return it ? it.style : "classic"; }; // 目錄/圖鑑圖示跟著已布置家具的風格走
    const plantVariantOf = () => { const it = s.layout.find(i=>i.type==="plant" && i.variant && i.variant!=="classic");
      return it ? it.variant : "classic"; }; // 盆栽目錄圖示跟著已布置盆栽的款式走
    function rankHtml(r){
      if(!r || r.error) return `<div class="stHint">${esc((r && r.error) || "讀不到排行榜")}</div>`;
      const top = r.top || [];
      if(!top.length) return `<div class="stHint">還沒有小窩上榜，開店賣東西就是第一名！</div>`;
      return top.map(x=>`<div class="stRow" ${x.me?'style="border:2px solid #ffb703"':""}>
        <span class="e">${x.rk<=3?"👑":"🏪"}</span><div class="grow"><b>${x.rk}. ${esc(x.sign||"喵喵便利商店")}${x.me?"（你們）":""}</b>
        <small>${esc((x.who||[]).join("・"))}・${({solo:"單人",couple:"雙人",bestie:"閨蜜",bro:"兄弟",family:"家人"})[x.mode||r.mode]||"雙人"}・服務 ${x.served} 位・店面 Lv${x.lv}</small></div>
        <b>$${(+x.total||0).toLocaleString()}</b></div>`).join("")
        + (r.mine && !top.some(x=>x.me) ? `<div class="stHint">你們第 ${r.mine.rk} 名・累計營收 $${(+r.mine.total||0).toLocaleString()}</div>` : "");
    }
    // 手機畫面卡住根因之二：tick 每 0.9 秒整段重建分頁 DOM（圖鑑上百張 SVG 卡），
    // iOS 捲動被反覆打斷、位置跳動。內容沒變就不重建；重建時保留捲動位置。
    let lastTabSig = "", lastTabKey = "";
    function paintTab(){
      el.querySelectorAll(".stNav button").forEach(b=>b.classList.toggle("on", b.dataset.tab===(mode==="arrange"?"arrange":tab)));
      const box = $("#stTab"); if(!box || !s) return;
      if(tabDragging || Date.now() < tabHoldUntil){ // 拖曳/捲動中不重建 DOM（手指停頓超過擱置時間也不重建，免得上下抽搐），放開停下後補畫
        clearTimeout(tabRepaintTimer);
        tabRepaintTimer = setTimeout(()=>{ if(fsAlive) paintTab(); }, Math.max(120, tabHoldUntil - Date.now() + 80));
        return; }
      let sig = "";
      try{ sig = JSON.stringify([mode, tab, selId, previewStyle, locatedShelfId,
        rankLoading, rankData, petCat, petCats, dayKeyOf(Date.now()), fever(),
        { ...s, ops:undefined, writer:undefined, lastAt:undefined }]); }catch(e){}
      if(sig && sig === lastTabSig && box.firstChild) return; // 內容沒變：不重建
      const key = mode + ":" + tab, sameKey = key === lastTabKey;
      lastTabSig = sig; lastTabKey = key;
      const sc = storeScroller(), pos = sc ? sc.scrollTop : window.scrollY;
      paintTabBody(box);
      if(sameKey && pos > 0){ // 重建造成高度變化把位置夾掉時，拉回原位（沒被夾就不碰，免得打斷平滑捲動）
        const nowPos = sc ? sc.scrollTop : window.scrollY;
        if(Math.abs(nowPos - pos) > 2){ if(sc) sc.scrollTop = pos; else window.scrollTo(0, pos); } }
    }
    function paintTabBody(box){
      if(mode==="arrange"){
        const sel = s.layout.find(i=>i.id===selId);
        const pv = previewStyle, pvPlant = pv && pv.kind==="plant" ? PVBY[pv.variant] : null, pvD = pv && !pvPlant ? SBY[pv.style] : null;
        const pvPrice = pvPlant ? pvPlant.cost : pv ? (pv.kind==="pack" ? styleSetPrice(s,pvD) : styleSingleCost(pvD)) : 0;
        const pvWhat = pvPlant ? "盆栽款式（解鎖後每盆都能換）" : pv ? (pv.kind==="pack" ? `整套主題包（所有家具＋地板＋牆壁共 ${STYLE_ITEMS.length} 件，盆栽不含）`
          : pv.kind==="item" ? `${FBY[pv.type].n}風格` : `${STYLE_ITEM_N[pv.kind]}風格`) : "";
        const previewBar = pv ? `<div class="stPreviewBar"><div class="grow"><b>👁 預覽中：${(pvPlant||pvD).e} ${(pvPlant||pvD).n}・${pvWhat}</b>
            <small>這是預覽效果，還沒購買、沒有扣錢。喜歡再買，不喜歡取消就回到原樣。</small></div>
            <button data-preview-buy ${s.money<pvPrice?"disabled":""}>購買 $${pvPrice.toLocaleString()}</button>
            <button class="sub" data-preview-cancel>取消預覽</button></div>` : "";
        const stylePicker = sel && sel.type==="plant" ? `<div class="stDexHd">🪴 盆栽款式（每盆分開換，購買後永久解鎖）</div>
            <div class="stHint" style="text-align:left">盆栽不換風格，換不同樣子的盆栽。已解鎖的點了就換；未解鎖的點了先預覽效果，喜歡再購買。</div>
            <div class="stStyleGrid">${PLANT_VARIANTS.map(d=>{ const un = plantUnlocked(s,d.id), cur = (sel.variant||"classic")===d.id,
                pvOn = pv && pv.kind==="plant" && pv.itemId===sel.id && pv.variant===d.id;
              return `<button class="stStyleBtn${cur||pvOn?" on":""}${un?"":" lock"}" data-plant-pick="${d.id}">${plantSvg(d.id)}${d.e} ${d.n}<small>${pvOn?"👁 預覽中":cur?"✅ 使用中":un?"點了換上":`👁 預覽・$${d.cost.toLocaleString()}`}</small></button>`; }).join("")}</div>`
          : sel ? `<div class="stDexHd">🎨 ${FBY[sel.type].n}的風格（每件家具分開換）</div>
            <div class="stHint" style="text-align:left">已解鎖的點了就換；未解鎖的點了先預覽效果，喜歡再單件購買，或在下面預覽／購買整套主題包（整套較優惠）。</div>
            <div class="stStyleGrid">${FURN_STYLES.map(d=>{ const un = styleUnlocked(s,d.id,sel.type), cur = (sel.style||"classic")===d.id,
                pvOn = pv && pv.kind==="item" && pv.itemId===sel.id && pv.style===d.id;
              return `<button class="stStyleBtn${cur||pvOn?" on":""}${un?"":" lock"}" data-style-pick="${d.id}">${furnSvg(sel.type,d.id)}${d.e} ${d.n}<small>${pvOn?"👁 預覽中":cur?"✅ 使用中":un?"點了換上":d.cost?`👁 預覽・單件 $${styleSingleCost(d).toLocaleString()}`:"免費"}</small></button>`; }).join("")}</div>` : "";
        const roomPicker = [["floor","🟫 地板風格"],["wall","🧱 牆壁風格"]].map(([kind,label]) =>
            `<div class="stDexHd">${label}（未解鎖點了先預覽，喜歡再買）</div>
            <div class="stStyleGrid">${FURN_STYLES.map(d=>{ const un = styleUnlocked(s,d.id,kind), cur = (s[kind+"Style"]||"classic")===d.id,
                pvOn = pv && pv.kind===kind && pv.style===d.id;
              return `<button class="stStyleBtn${cur||pvOn?" on":""}${un?"":" lock"}" data-room-style="${kind}:${d.id}">${roomSvg(kind,d.id)}${d.e} ${d.n}<small>${pvOn?"👁 預覽中":cur?"✅ 使用中":un?"點了換上":d.cost?`👁 預覽・單件 $${styleSingleCost(d).toLocaleString()}`:"免費"}</small></button>`; }).join("")}</div>`).join("");
        const styleAllState = d => { // 一鍵套用狀態：已解鎖種類是否全部已是這個風格
          const targets = [];
          ["floor","wall"].forEach(kind=>{ if(styleUnlocked(s,d.id,kind)) targets.push((s[kind+"Style"]||"classic")===d.id); });
          s.layout.forEach(it=>{ if(!isFixedDecor(it.type) && styleUnlocked(s,d.id,it.type)) targets.push((it.style||"classic")===d.id); });
          return { owned:styleOwnedCount(s,d.id), total:STYLE_ITEMS.length, all:targets.length>0 && targets.every(Boolean),
                   todo:targets.filter(x=>!x).length }; };
        const oneClick = `<div class="stDexHd">⚡ 一鍵套用風格</div>
            <div class="stHint" style="text-align:left">點一下，全部家具＋地板＋牆壁一起換（盆栽不換風格）。只套已解鎖的種類，未解鎖的不會動、也不扣錢；還沒解鎖的點了先預覽整套。</div>
            <div class="stStyleGrid">${FURN_STYLES.map(d=>{ const stt = styleAllState(d), pvOn = pv && pv.kind==="pack" && pv.style===d.id;
              return `<button class="stStyleBtn${stt.all||pvOn?" on":""}${stt.owned?"":" lock"}" data-style-apply-all="${d.id}">${furnSvg("shelf",d.id)}${d.e} ${d.n}<small>${pvOn?"👁 預覽中":stt.all?"✅ 已全部套用":stt.owned>=stt.total?"⚡ 一鍵套用全部":stt.owned?`⚡ 套用已解鎖 ${stt.owned}/${stt.total}`:"👁 預覽整套"}</small></button>`; }).join("")}</div>`;
        const packShop = `<div class="stDexHd">🎁 風格主題包（整套購買較優惠）</div>
            <div class="stHint" style="text-align:left">單件買齊所有家具＋地板＋牆壁比較貴（盆栽不含，盆栽換款式）；一次買整套全解鎖。已單件買過的，補整套會扣掉已付的錢。</div>`
          + FURN_STYLES.filter(d=>d.cost).map(d=>{ const owned = styleOwnedCount(s,d.id), whole = !!(s.furnStyles && s.furnStyles[d.id]);
              const price = styleSetPrice(s,d), singleAll = styleSingleCost(d)*STYLE_ITEMS.length;
              return `<div class="stPack"><div class="pv">${furnSvg("shelf",d.id)}${furnSvg("counter",d.id)}${roomSvg("floor",d.id)}${roomSvg("wall",d.id)}</div>
                <div class="grow"><b>${d.e} ${d.n}</b><small>${d.desc}<br>${whole?`✅ 整套已擁有（${STYLE_ITEMS.length}/${STYLE_ITEMS.length}）`:owned?`已單件解鎖 ${owned}/${STYLE_ITEMS.length}・補整套 $${price.toLocaleString()}`:`整套 $${d.cost.toLocaleString()}（單件買齊 $${singleAll.toLocaleString()}）`}</small></div>
                ${whole?`<div class="stPackBtns"><button data-style-apply-all="${d.id}">${styleAllState(d).all?"✅ 已全部套用":"⚡ 一鍵套用"}</button></div>`:`<div class="stPackBtns"><button data-pack-preview="${d.id}">${pv && pv.kind==="pack" && pv.style===d.id?"👁 預覽中":"👁 預覽整套"}</button><button data-pack-buy="${d.id}" ${s.money<price?"disabled":""}>買整套 $${price.toLocaleString()}</button></div>`}</div>`; }).join("");
        box.innerHTML = previewBar + `<div class="stHint">🏗️ 空店面布置：先放收銀台和貨架，拖曳到喜歡的位置（家具裝飾不能重疊在一起），布置好按「開店營業」。<br>${hasCounter()?"✅":"⬜"} 收銀台　${hasShelf()?"✅":"⬜"} 貨架（至少一座）　${readyOpen()?"✅ 可以開店了！":""}</div>`
          + (sel ? `<div class="stEditBar"><button data-ed="rotL">⟲ 左轉</button><button data-ed="rotR">⟳ 右轉</button>
              <button data-ed="dup">⧉ 複製</button>
              <button data-ed="del" class="danger">🗑 移除${FBY[sel.type].cost?` +$${FBY[sel.type].cost}`:""}</button></div>
              <div class="stHint">已選：${FBY[sel.type].n}（${Math.round(sel.x)}%, ${Math.round(sel.y)}%・${sel.r}°・${sel.type==="plant"?PVBY[sel.variant||"classic"].n:SBY[sel.style||"classic"].n}）</div>` + stylePicker
            : `<div class="stHint">點一件家具開始編輯與換風格，或從下面新增 👇（家具+裝飾 ${furnCountOf(s)}/${furnCapOf(s)} 件・店面 Lv${s.lv}）</div>`)
          + `<div class="stPal">${FURN.filter(f=>f.type!=="counter"||!hasCounter()).map(f=>{
              const guide = (f.type==="counter" && !hasCounter()) || (f.type==="shelf" && !hasShelf()); // 新手引導：還沒放收銀台/貨架時閃爍粗框，放好就停
              return `<button data-add="${f.type}"${guide?' class="stGuide"':""} ${s.money<f.cost||!canAddFurn(s,f.type)?"disabled":""}>${guide?'<em class="stGuideTag">👈 先放這個</em>':""}${furnSvg(f.type,furnStyleOfType(f.type),f.type==="plant"?plantVariantOf():"classic")}${f.n}<small>$${f.cost.toLocaleString()}</small></button>`; }).join("")}</div>`
          + oneClick
          + roomPicker
          + packShop
          + `<div class="stEditBar"><button data-ed="done" class="main" ${readyOpen()?"":"disabled style=\"opacity:.45\""}>🏪 布置完成，開店營業</button></div>`;
        box.querySelectorAll("[data-plant-pick]").forEach(b=>b.addEventListener("click", ()=>{
          const it = s.layout.find(i=>i.id===selId); if(!it || it.type!=="plant") return;
          const d = PVBY[b.dataset.plantPick]; if(!d || (it.variant||"classic")===d.id) return;
          if(!plantUnlocked(s,d.id)){ // 未解鎖：先預覽套用看效果，喜歡再從預覽列購買（不扣錢不存檔）
            previewStyle = { kind:"plant", itemId:it.id, variant:d.id };
            ctx.toast(`👁 預覽「${d.n}」，喜歡再按購買`, 3600);
            sfx().tap && sfx().tap(); paintLayout(); paint(); return;
          }
          previewStyle = null;
          dispatch({ t:"plantSet", itemId:it.id, variant:d.id }, true);
          sfx().level && sfx().level(); paintLayout(); paint();
        }));
        box.querySelectorAll("[data-style-pick]").forEach(b=>b.addEventListener("click", ()=>{
          const it = s.layout.find(i=>i.id===selId); if(!it) return;
          const d = SBY[b.dataset.stylePick]; if(!d || (it.style||"classic")===d.id) return;
          if(!styleUnlocked(s,d.id,it.type)){ // 未解鎖：先預覽套用看效果，喜歡再從預覽列購買（不扣錢不存檔）
            previewStyle = { kind:"item", itemId:it.id, type:it.type, style:d.id };
            ctx.toast(`👁 預覽「${d.n}」的${FBY[it.type].n}風格，喜歡再按購買`, 3600);
            sfx().tap && sfx().tap(); paintLayout(); paint(); return;
          }
          previewStyle = null;
          dispatch({ t:"styleSet", itemId:it.id, style:d.id }, true);
          sfx().level && sfx().level(); paintLayout(); paint();
        }));
        box.querySelectorAll("[data-room-style]").forEach(b=>b.addEventListener("click", ()=>{
          const [kind, styleId] = b.dataset.roomStyle.split(":");
          const d = SBY[styleId]; if(!d || (s[kind+"Style"]||"classic")===d.id) return;
          if(!styleUnlocked(s,d.id,kind)){ // 未解鎖：先預覽套用看效果
            previewStyle = { kind, style:d.id };
            ctx.toast(`👁 預覽「${d.n}」的${STYLE_ITEM_N[kind]}風格，喜歡再按購買`, 3600);
            sfx().tap && sfx().tap(); paintLayout(); paint(); return;
          }
          previewStyle = null;
          dispatch({ t:"styleSet", target:kind, style:d.id }, true);
          sfx().level && sfx().level(); paintLayout(); paint();
        }));
        box.querySelectorAll("[data-style-apply-all]").forEach(b=>b.addEventListener("click", ()=>{
          const d = SBY[b.dataset.styleApplyAll]; if(!d) return;
          const owned = styleOwnedCount(s,d.id);
          if(!owned){ // 還沒解鎖任何種類：先預覽整套，喜歡再買（不扣錢）
            previewStyle = { kind:"pack", style:d.id };
            ctx.toast(`👁 預覽「${d.n}」整套主題包，喜歡再按購買`, 3600);
            sfx().tap && sfx().tap(); paintLayout(); paint(); return; }
          const todo = ["floor","wall"].filter(kind=>styleUnlocked(s,d.id,kind) && (s[kind+"Style"]||"classic")!==d.id).length
            + s.layout.filter(it=>!isFixedDecor(it.type) && styleUnlocked(s,d.id,it.type) && (it.style||"classic")!==d.id).length;
          if(!todo){ ctx.toast(`✅ 「${d.n}」已經全部套用了`); sfx().tap && sfx().tap(); return; }
          previewStyle = null;
          dispatch({ t:"styleApplyAll", style:d.id }, true); // 一筆操作原子套用，多人同步只算一次
          ctx.toast(owned>=STYLE_ITEMS.length ? `⚡ 已一鍵套用「${d.n}」到全部家具、地板與牆壁！`
            : `⚡ 已套用「${d.n}」已解鎖的 ${owned}/${STYLE_ITEMS.length} 種，未解鎖的沒動`, 4200);
          sfx().level && sfx().level(); ctx.burst && ctx.burst(); paintLayout(); paint();
        }));
        box.querySelectorAll("[data-pack-preview]").forEach(b=>b.addEventListener("click", ()=>{
          const d = SBY[b.dataset.packPreview]; if(!d) return;
          previewStyle = { kind:"pack", style:d.id }; // 整套預覽：全部家具＋地板＋牆壁一起換給玩家看
          ctx.toast(`👁 預覽「${d.n}」整套主題包，喜歡再按購買`, 3600);
          sfx().tap && sfx().tap(); paintLayout(); paint();
        }));
        const pvBuy = box.querySelector("[data-preview-buy]"), pvCancel = box.querySelector("[data-preview-cancel]");
        if(pvCancel) pvCancel.addEventListener("click", ()=>{
          previewStyle = null; ctx.toast("已取消預覽，回到原本的樣子");
          sfx().tap && sfx().tap(); paintLayout(); paint();
        });
        if(pvBuy) pvBuy.addEventListener("click", ()=>{
          const pv2 = previewStyle; if(!pv2) return;
          if(pv2.kind==="plant"){ const pd = PVBY[pv2.variant]; if(!pd) return;
            if(s.money<pd.cost){ ctx.toast(`錢不夠買「${pd.n}」🥺（$${pd.cost.toLocaleString()}）`); return; }
            dispatch({ t:"plantBuy", variant:pd.id }, true);
            dispatch({ t:"plantSet", itemId:pv2.itemId, variant:pd.id }, true);
            ctx.toast(`🪴 已解鎖「${pd.n}」，每盆盆栽都能換這個款式！`, 3600);
            previewStyle = null;
            sfx().level && sfx().level(); ctx.burst && ctx.burst(); paintLayout(); paint(); return; }
          const d = SBY[pv2.style]; if(!d) return;
          if(pv2.kind==="pack"){
            const price = styleSetPrice(s,d);
            if(s.money<price){ ctx.toast("錢不夠買整套主題包 🥺"); return; }
            dispatch({ t:"styleBuy", style:d.id, scope:"set" }, true);
            dispatch({ t:"styleSet", target:"floor", style:d.id }, true);
            dispatch({ t:"styleSet", target:"wall", style:d.id }, true);
            s.layout.slice().filter(i=>!isFixedDecor(i.type)).forEach(i=>dispatch({ t:"styleSet", itemId:i.id, style:d.id }, true)); // 所有家具都進主題包（盆栽除外）
            ctx.toast(`🎁 「${d.n}」整套主題包解鎖並全部套用！`, 4200);
          } else {
            const type = pv2.kind==="item" ? pv2.type : pv2.kind;
            const price = styleSingleCost(d);
            if(s.money<price){ ctx.toast(`錢不夠單件購買「${d.n}」的${STYLE_ITEM_N[type]}風格 🥺（$${price.toLocaleString()}）`); return; }
            dispatch({ t:"styleBuy", style:d.id, scope:"single", type }, true);
            if(pv2.kind==="item") dispatch({ t:"styleSet", itemId:pv2.itemId, style:d.id }, true);
            else dispatch({ t:"styleSet", target:pv2.kind, style:d.id }, true);
            ctx.toast(`🎨 已解鎖「${d.n}」的${STYLE_ITEM_N[type]}風格！`, 3600);
          }
          previewStyle = null;
          sfx().level && sfx().level(); ctx.burst && ctx.burst(); paintLayout(); paint();
        });
        box.querySelectorAll("[data-pack-buy]").forEach(b=>b.addEventListener("click", ()=>{
          const d = SBY[b.dataset.packBuy]; if(!d) return;
          const price = styleSetPrice(s,d);
          if(s.money<price){ ctx.toast("錢不夠買整套主題包 🥺"); return; }
          if(!confirm(`一次買整套「${d.n}」主題包 $${price.toLocaleString()}？\n\n8 種家具＋地板＋牆壁的${d.n}風格全部永久解鎖（盆栽不含），每件可以分開換。`)) return;
          previewStyle = null;
          dispatch({ t:"styleBuy", style:d.id, scope:"set" }, true);
          ctx.toast(`🎁 「${d.n}」整套主題包解鎖！家具、地板、牆壁都能換風格`, 4200);
          sfx().level && sfx().level(); ctx.burst && ctx.burst(); paintLayout(); paint();
        }));
        box.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click", ()=>{
          const f = FBY[b.dataset.add];
          if(!canAddFurn(s,f.type)){ ctx.toast("家具太多了，先移除一些"); return; }
          if(s.money<f.cost){ ctx.toast("錢不夠買這個 🥺"); return; }
          const spot = findFurnSpot(s, f.type, 0, 50, 58); // 自動放進最近的空位，不跟其他家具重疊
          if(!spot){ ctx.toast(`🐾 店裡沒有空位放${f.n}了，先移開或移除一些家具`, 3600); sfx().tap && sfx().tap(); return; }
          const item = { id:furnId(), type:f.type, x:spot.x, y:spot.y, r:0, sc:1, z:Math.max(0,...s.layout.map(i=>i.z))+1, style:furnStyleOfType(f.type), variant:f.type==="plant"?plantVariantOf():"classic" };
          dispatch({ t:"furnAdd", item }, true); selId = item.id;
          sfx().place ? sfx().place() : sfx().select(); paintLayout(); paint();
        }));
        box.querySelectorAll("[data-ed]").forEach(b=>b.addEventListener("click", ()=>{
          const k = b.dataset.ed;
          if(k==="done"){ setMode("open"); return; }
          editSel(i=>{
            if(k==="rotL" || k==="rotR"){ const nr = (i.r+(k==="rotL"?345:15))%360;
              const sc = furnOverlapScore(s.layout, { ...i, r:nr }, s.lv, i.id);
              if(sc>.001 && sc>=furnOverlapScore(s.layout, i, s.lv, i.id)-.001){
                ctx.toast("🐾 轉過去會撞到其他家具，先移開一點再轉", 3200); return; }
              dispatch({ t:"furnMove", itemId:i.id, x:i.x, y:i.y, r:nr }, true); }
            else if(k==="dup"){ const f = FBY[i.type];
              if(i.type==="counter"){ ctx.toast("櫃檯只能有一座，可以拖曳搬位置"); return; }
              if(!canAddFurn(s,i.type) || s.money<f.cost){ ctx.toast(s.money<f.cost?"錢不夠複製 🥺":"家具太多了"); return; }
              const spot = findFurnSpot(s, i.type, i.r, Math.min(92,i.x+7), Math.min(94,i.y+5)); // 複製放附近空位，不重疊
              if(!spot){ ctx.toast("🐾 店裡沒有空位放複製的家具了，先移開一些", 3600); return; }
              const c = { ...i, id:furnId(), x:spot.x, y:spot.y, z:Math.max(0,...s.layout.map(x=>x.z))+1 };
              dispatch({ t:"furnAdd", item:c }, true); selId = c.id; }
            else if(k==="del"){ dispatch({ t:"furnDel", itemId:i.id }, true); selId = null; }
          });
          sfx().tap && sfx().tap();
        }));
        return;
      }
      if(tab==="shelf"){
        // 獨立貨架面板：每座貨架各自列剩餘量、倉庫量與補貨鍵，場景內不再放標籤擋畫面
        const items = shelfItems(s), cap = capOf(s);
        if(locatedShelfId && !items.some(i=>i.id===locatedShelfId)) locatedShelfId = null;
        const sig = [s.lv, locatedShelfId||"", Math.floor(Date.now()/1000), items.map(i=>i.id+i.type+":"+(SHELF_PROD[i.type]||[]).map(pid=>stockOf(s,i.id,pid)+"/"+popCookingOf(s,i.id,pid)).join("/")).join(";"),
          PROD.map(pr=>s.storage[pr.id]+"/"+s.orders.filter(o=>o.id===pr.id).reduce((a,o)=>a+o.n,0)).join(",")].join("|");
        if(sig === shelfPanelSig && box.querySelector(".stShelfPanel, .stShelfEmpty")) return;
        shelfPanelSig = sig;
        if(!items.length){
          box.innerHTML = `<div class="stHint stShelfEmpty">還沒有貨架 🛒<br>先到「布置」放一座貨架，開店後這裡會列出每座貨架的剩餘數量與補貨按鈕。</div>`;
          return;
        }
        const typeTotal = {}, typeSeen = {};
        items.forEach(i=>{ typeTotal[i.type] = (typeTotal[i.type]||0)+1; });
        const emptyRows = items.reduce((a,i)=>a+(SHELF_PROD[i.type]||[]).filter(pid=>PBY[pid].lv<=s.lv && stockOf(s,i.id,pid)===0).length,0);
        box.innerHTML = `<div class="stHint">🧺 貨架總覽：每座貨架庫存分開計算${emptyRows?`・有 ${emptyRows} 樣商品已空`:"・目前沒有空貨"}<br>點一下卡片，場景裡那一座貨架會亮起來；點「補貨」只補那一座；每座容量依店面擴充 Lv${s.lv}（上限 ${cap}），與主等級分開；倉庫沒貨先到「訂貨」。</div>`
          + items.map(i=>{
            typeSeen[i.type] = (typeSeen[i.type]||0)+1;
            const ids = SHELF_PROD[i.type]||[];
            const unlockedIds = ids.filter(pid=>PBY[pid].lv<=s.lv);
            const total = unlockedIds.reduce((a,pid)=>a+stockOf(s,i.id,pid),0);
            const totalCap = Math.max(1, unlockedIds.length*cap);
            const anyEmpty = unlockedIds.some(pid=>stockOf(s,i.id,pid)===0);
            const rows = ids.map(pid=>{ const pr = PBY[pid];
              if(pr.lv>s.lv) return `<div class="stStockRow" style="opacity:.55"><span class="e">🔒</span><div class="grow"><b>${pr.n}</b><small>店面 Lv${pr.lv} 解鎖</small></div><span class="cnt">未解鎖</span></div>`;
              const n = stockOf(s,i.id,pid), wh = s.storage[pid]||0;
              const cooking = pr.machine ? popCookingOf(s,i.id,pid) : 0;
              const cookLeft = cooking ? popCookLeftSec(s,i.id,pid) : 0;
              const coming = s.orders.filter(o=>o.id===pid).reduce((a,o)=>a+o.n,0);
              const can = Math.min(wh, cap-n-cooking);
              return `<div class="stStockRow"><span class="e"${pr.col?` style="background:${pr.col}33;border:2px solid ${pr.col};border-radius:50%"`:""}>${pr.e}</span>
                <div class="grow"><b>${pr.n}${pr.taste?`（${pr.taste}）`:""}</b><small>${pr.machine?`🍿 倉庫 ${wh}${cooking?`・🔥 製作中 ${cooking} 包（還要等 ${cookLeft} 秒）`:""}${coming?`・🚚 進貨中 ${coming}`:""}・進價 $${pr.cost}・售價 $${pr.price}`:`倉庫 ${wh}${coming?`・🚚 進貨中 ${coming}`:""}`}</small>
                <div class="stStockBar"><i class="${n===0?"low":""}" style="width:${Math.round(n/cap*100)}%"></i></div></div>
                <span class="cnt ${n===0?"low":""}">剩 ${n}/${cap}</span>
                <button data-restock="${i.id}:${pid}" ${can>0?"":"disabled"}>${n+cooking>=cap?"已滿":can>0?`補貨 +${can}`:"倉庫沒貨"}</button></div>`;
            }).join("");
            return `<div class="stShelfPanel${anyEmpty?" empty":""}${locatedShelfId===i.id?" located":""}" data-shelf-card="${i.id}" title="點一下在場景中標示這座貨架">
              <div class="stShelfPanelHd"><span class="ic">${furnSvg(i.type,i.style||"classic")}</span>
              <span>${FBY[i.type].n}${typeTotal[i.type]>1?`・第 ${typeSeen[i.type]} 座`:""}</span>
              <span class="badge${anyEmpty?" low":""}">${anyEmpty?"有商品空了":`剩 ${total}/${totalCap}`}</span></div>${rows}</div>`;
          }).join("");
        box.querySelectorAll("[data-restock]").forEach(b=>b.addEventListener("click", ()=>{
          const [itemId, prod] = b.dataset.restock.split(":"); restock(prod, itemId); }));
        box.querySelectorAll("[data-shelf-card]").forEach(card=>card.addEventListener("click", e=>{
          if(e.target.closest("button")) return; // 補貨鍵不觸發標示
          locatedShelfId = locatedShelfId===card.dataset.shelfCard ? null : card.dataset.shelfCard;
          box.querySelectorAll("[data-shelf-card]").forEach(c=>c.classList.toggle("located", c.dataset.shelfCard===locatedShelfId));
          shelfPanelSig = ""; // 下次 paint 依新標示重建，class 不被舊 sig 吃掉
          push3D();
          if(locatedShelfId){ /* 點擊不自動調整位置：只高亮貨架，不捲動畫面 */
            sfx().select && sfx().select(); }
        }));
      } else if(tab==="order"){
        const alerts = stockAlerts(s), critN = alerts.filter(a=>a.level==="crit").length;
        box.innerHTML = (alerts.length ? `<div class="stAlertBanner"><span>⚠️</span><div class="grow">庫存警示 ${alerts.length} 樣${critN?`・${critN} 樣貨架已空`:"・快沒了"}，先補貨/訂貨客人比較不會撲空</div><button data-goto-report>看報表</button></div>` : "")
          + unlocked(s).map(p=>{ const hasPop = !p.machine || s.layout.some(i=>i.type==="popcorn");
            return `<div class="stRow stOrderRow"><span class="e" ${p.machine?`style="background:${p.col}33;border:2px solid ${p.col};border-radius:50%"`:""}>${p.e}</span><div class="grow"><b>${p.n}${p.machine?`（${p.taste}）`:""}</b><small><span>進價 $${p.cost}・售價 $${p.price}</span><span>倉庫：${s.storage[p.id]} 件</span><span>${p.machine?"機器裡可賣":"貨架上"}：共 ${s.shelf[p.id]} 件${p.machine&&popCookTotal(s,p.id)?`・🔥 製作中 ${popCookTotal(s,p.id)} 包`:""}</span><span>${p.machine?"爆米花機":"貨架"}：${shelfItems(s,p.id).length} 座（每座最多 ${capOf(s)} 件）</span></small></div>
           <div class="stOrderBtns">${hasPop?`<button class="sub" data-order="${p.id}:10">訂10 $${p.cost*10}</button><button data-order="${p.id}:30">訂30 $${p.cost*30}</button>`:`<button class="sub" disabled>需爆米花機</button>`}</div></div>`; }).join("")
          + PROD.filter(p=>!prodAvailable(s,p)).map(p=>`<div class="stRow" style="opacity:.55"><span class="e">🔒</span><div class="grow"><b>${p.n}</b><small>${p.machine ? "布置爆米花機後可訂貨（甜鹹口味）" : p.recipe && !(s.recipes&&s.recipes[p.recipe]) ? "研發配方後解鎖（見下方）" : p.season && !p.season.includes(new Date().getMonth()+1) ? `節日限定・${p.season.join("、")} 月才有` : `店面 Lv${p.lv} 解鎖`}</small></div></div>`).join("")
          + `<div class="stDexHd">🧪 商品研發（研發後永久解鎖新商品）</div>`
          + RECIPES.map(r=>{ const p = PBY[r.prod], done = s.recipes && s.recipes[r.id];
              return `<div class="stRow"><span class="e">${p.e}</span><div class="grow"><b>${p.n}</b><small>${r.desc}・進價 $${p.cost}・售價 $${p.price}</small></div>${done?"✅ 已研發":`<button data-recipe="${r.id}" ${s.money<r.cost?"disabled":""}>研發 $${r.cost.toLocaleString()}</button>`}</div>`; }).join("");
        { const gb = box.querySelector("[data-goto-report]"); if(gb) gb.addEventListener("click", ()=>{ tab="report"; paint(); }); }
        box.querySelectorAll("[data-recipe]").forEach(b=>b.addEventListener("click", ()=>{
          const r = RBY[b.dataset.recipe]; if(!r || s.money<r.cost) return;
          dispatch({ t:"recipe", recipe:r.id }, true);
          ctx.toast(`🧪 研發成功：${PBY[r.prod].e} ${PBY[r.prod].n} 可以訂貨了！`, 4200);
          sfx().level && sfx().level(); ctx.burst && ctx.burst(); paint(); }));
        box.querySelectorAll("[data-order]").forEach(b=>b.addEventListener("click", ()=>{
          const [id,n] = b.dataset.order.split(":"); const p = PBY[id], cost = p.cost*(+n);
          if(s.money<cost){ ctx.toast("錢不夠訂貨 🥺 先賣東西賺錢"); return; }
          dispatch({ t:"order", oid:"o"+Date.now().toString(36)+Math.random().toString(36).slice(2,7), prod:id, n:+n, arriveAt:Date.now()+12000 }, true);
          sfx().select(); paint(); // 訂貨操作立即同步，錢不夠會整筆跳過不扣錢
          ctx.toast(`📦 已訂 ${p.n} ×${n}，貨車出發！`); }));
      } else if(tab==="up"){
        const expCost = s.lv<5 ? EXPAND[s.lv] : null;
        const pets = availablePets(), selectedPets = new Set(storePets().map(petKey)), allPetsOn = pets.length>0 && pets.every(c=>selectedPets.has(petKey(c)));
        box.innerHTML =
          `<div class="stRow"><span class="e">🏪</span><div class="grow"><b>擴充店面 Lv${s.lv}${s.lv<5?" → Lv"+(s.lv+1):"（最大）"}</b><small>${s.lv<5?`擴充等級與主等級（目前主 Lv${mainLvOf(s)}）分開：空間變大、同時客人 ${guestCapOf(s)}→${GUEST_CAPS[s.lv]} 位且來得更快、家具+裝飾上限 ${furnCapOf(s)}→${FURN_CAPS[s.lv]} 件、商品解鎖與貨架容量`:`已經是旗艦店了（主等級目前 Lv${mainLvOf(s)}，依客人經驗另外提升）`}</small></div>${expCost?`<button data-up="expand" ${s.money<expCost?"disabled":""}>$${expCost.toLocaleString()}</button>`:""}</div>`
          + STAFF_DEFS.map(d=>`<div class="stRow"><span class="e" style="width:38px">${sprite(d.cat,"happy")}</span><div class="grow"><b>店員 ${d.n}</b><small>${s.staffHire[d.id]?"已雇用："+d.desc:d.desc}</small></div>${s.staffHire[d.id]?"✅ 已雇用":`<button data-up="staff:${d.id}" ${s.money<d.cost?"disabled":""}>雇用 $${d.cost.toLocaleString()}</button>`}</div>`).join("")
          + DECO.map(d=>`<div class="stRow"><span class="e">${d.e}</span><div class="grow"><b>${d.n}</b><small>${d.desc}</small></div>${s.deco[d.id]?"✅":`<button data-up="deco:${d.id}" ${s.money<d.cost?"disabled":""}>$${d.cost.toLocaleString()}</button>`}</div>`).join("")
          + `<div class="stRow stPetHead"><span class="e">🐾</span><div class="grow"><b>寵物駐店 ${selectedPets.size}/${pets.length}</b><small>${pets.length?"點貓咪逐隻選擇，或一次全部駐店；駐店貓越多，客人來得越快、小費機率越高":"先去養貓領養一隻貓"}</small></div><div class="stPetBtns"><button data-pet-all ${pets.length&&!allPetsOn?"":"disabled"}>全部駐店</button><button class="sub" data-pet-none ${selectedPets.size?"":"disabled"}>全部休息</button></div></div>`
          + (pets.length ? `<div class="stPetGrid">${pets.map((c,i)=>`<button class="stPetPick ${selectedPets.has(petKey(c))?"on":""}" data-pet-toggle="${i}"><span class="pic">${sprite(c.color,selectedPets.has(petKey(c))?"happy":"loaf")}</span><b>${esc(c.name)}</b><small>${selectedPets.has(petKey(c))?"✓ 駐店中":"點我駐店"}</small></button>`).join("")}</div>` : "");
        box.innerHTML += `<div class="stDexHd">⬆️ 店員升級（速度變快）</div>`
          + STAFF_DEFS.map(d=>{ const lv = (s.staffLv&&s.staffLv[d.id])||1, cost = staffUpCost(lv);
              return `<div class="stRow"><span class="e" style="width:38px">${sprite(d.cat,"happy")}</span><div class="grow"><b>${d.n} Lv${lv}${lv>=5?"（最大）":""}</b><small>${d.id==="snow"?"一次補貨 "+(1+lv)+" 件，升級後 "+(2+lv)+" 件":"結帳速度提升，升級後更快"}</small></div>${!s.staffHire[d.id]?"先雇用":lv>=5?"✅ 滿級":`<button data-staffup="${d.id}" ${s.money<cost?"disabled":""}>升級 $${cost.toLocaleString()}</button>`}</div>`; }).join("")
;
        box.querySelectorAll("[data-staffup]").forEach(b=>b.addEventListener("click", ()=>{
          dispatch({ t:"staffUp", staff:b.dataset.staffup }, true);
          ctx.toast("⬆️ 店員升級了，工作更快！"); sfx().level && sfx().level(); paint(); }));
        const setPets = (cats,msg) => { dispatch({ t:"pet", on:cats.length>0, cats:normPetCats(cats) }, true);
          ctx.toast(msg); sfx().level && sfx().level(); paint(); };
        box.querySelectorAll("[data-pet-toggle]").forEach(b=>b.addEventListener("click", ()=>{
          const c = pets[+b.dataset.petToggle]; if(!c) return;
          const cur = storePets(), on = cur.some(x=>petKey(x)===petKey(c));
          setPets(on ? cur.filter(x=>petKey(x)!==petKey(c)) : cur.concat(c), on ? `🐾 ${c.name} 休息去了` : `🐾 ${c.name} 來駐店了！`); }));
        { const allBtn=box.querySelector("[data-pet-all]"), noneBtn=box.querySelector("[data-pet-none]");
          if(allBtn) allBtn.addEventListener("click", ()=>setPets(pets,`🐾 全部 ${pets.length} 隻貓都來駐店了！`));
          if(noneBtn) noneBtn.addEventListener("click", ()=>setPets([],"🐾 駐店貓全部休息去了")); }
        box.querySelectorAll("[data-up]").forEach(b=>b.addEventListener("click", ()=>{
          const k = b.dataset.up;
          if(k==="expand"){ const c = EXPAND[s.lv]; if(s.money<c) return;
            dispatch({ t:"expand", fromLv:s.lv }, true); ctx.toast(`🎉 店面擴充到 Lv${s.lv}！空間變大、同時最多 ${guestCapOf(s)} 位客人，新商品解鎖`, 4200); }
          else if(k.startsWith("staff:")){ const d = STAFF_DEFS.find(x=>x.id===k.slice(6)); if(!d || s.staffHire[d.id] || s.money<d.cost) return;
            dispatch({ t:"hire", staff:d.id }, true);
            ctx.toast(`🐱 ${d.n} 來上班了！${d.desc}`, 4200); }
          else if(k.startsWith("deco:")){ const d = DECO.find(x=>x.id===k.slice(5)); if(s.money<d.cost) return;
            dispatch({ t:"deco", deco:d.id }, true); ctx.toast(`${d.e} ${d.n} 裝好了！`); }
          sfx().level && sfx().level(); ctx.burst && ctx.burst(); paint(); })); // 擴店/雇用/裝飾/駐店操作立即同步
      } else if(tab==="reg"){
        const ro = s.regOrder, roReg = ro ? REGULARS.find(r=>r.id===ro.reg) : null;
        const regDoneToday = dailyOf(clone(s), Date.now()).regOrders, regFull = regDoneToday >= REG_ORDER_DAILY_LIMIT;
        const regReady = REGULARS.some(r=>((s.regAff&&s.regAff[r.id])||0)>=5);
        box.innerHTML = `<div class="stHint">熟客會指定買喜歡的東西，服務滿次數拿獎勵 ⭐<br>每次服務熟客 +1 好感度，好感滿 5 會有專屬訂單（報酬 1.8 倍）<br>💌 今日專屬訂單 ${regDoneToday}／${REG_ORDER_DAILY_LIMIT}（整個小窩共用，午夜重置）</div>`
          + (ro && roReg ? `<div class="stRow" style="border:2px solid #ffb703"><span class="e" style="width:38px">${sprite(roReg.cat,"love")}</span><div class="grow"><b>💌 ${roReg.n} 的專屬訂單</b><small>想要 ${PBY[ro.prod].e} ${PBY[ro.prod].n} ×${ro.n}・倉庫 ${s.storage[ro.prod]||0}・報酬 $${ro.reward.toLocaleString()}${regFull?"・今日已滿，明天再交":""}</small></div><button data-regorder-done ${!regFull && (s.storage[ro.prod]||0)>=ro.n?"":"disabled"}>${regFull?"今日已滿":"交單"}</button></div>`
             : `<div class="stRow"><span class="e">💌</span><div class="grow"><b>熟客專屬訂單</b><small>${regFull?"今日 3 張都完成了，明天再來":regReady?"有熟客好感度夠了，生成今天的訂單":"先服務熟客累積好感度（滿 5 解鎖）"}</small></div><button data-regorder-new ${regReady && !regFull?"":"disabled"}>${regFull?"今日已滿":"生成訂單"}</button></div>`)
          + REGULARS.map(r=>{
          const done = s.regDone[r.id], n = Math.min(s.reg[r.id]||0, r.goal), locked = PBY[r.want].lv>s.lv, aff = (s.regAff&&s.regAff[r.id])||0;
          return `<div class="stRow"><span class="e" style="width:38px">${sprite(r.cat,"happy")}</span><div class="grow"><b>${r.n}</b><small>${locked?`店面 Lv${PBY[r.want].lv} 後才會來`:`想買 ${PBY[r.want].e} ${PBY[r.want].n}・${n}/${r.goal} 次・獎勵 $${r.reward}`}<br>❤️ 好感度 ${aff}（Lv${Math.floor(aff/10)+1}）</small></div>${done?"✅ 完成":locked?"🔒":""}</div>`;
        }).join("") + `<div class="stHint">累計營收 $${s.total.toLocaleString()}・每服務 20 位客人獎勵 10 貓幣（每日上限 100）</div>`;
        { const bn = box.querySelector("[data-regorder-new]"); if(bn) bn.addEventListener("click", ()=>{
            if(dailyOf(clone(s), Date.now()).regOrders >= REG_ORDER_DAILY_LIMIT){ ctx.toast("💌 今日專屬訂單已完成 3 張，明天再來"); return; }
            const cands = REGULARS.filter(r=>((s.regAff&&s.regAff[r.id])||0)>=5);
            const r = cands[Math.floor(Math.random()*cands.length)]; if(!r) return;
            dispatch({ t:"regOrderNew", reg:r.id }, true);
            ctx.toast(`💌 ${r.n} 送來專屬訂單！`); sfx().level && sfx().level(); paint(); });
          const bd = box.querySelector("[data-regorder-done]"); if(bd) bd.addEventListener("click", ()=>{
            dispatch({ t:"regOrderDone" }, true);
            ctx.toast("💌 專屬訂單完成，好感度上升！"); sfx().coin && sfx().coin(); ctx.burst && ctx.burst(); paint(); }); }
      } else if(tab==="fun"){
        // 活動分頁：每日簽到/任務、週末大賽、招牌自訂、音效、營收排行榜、成就
        const d = dailyOf(clone(s), Date.now()), ev = eventOf(clone(s), Date.now());
        const sig = JSON.stringify([s.money,s.total,s.served,s.lv,d,ev,s.signName,s.signStyle,s.signStyles,s.sound,s.ach,
          s.storage, rankData, rankLoading]);
        if(sig === funSig && box.querySelector(".stFun")) return; // 內容沒變不重建（招牌輸入不被 tick 打斷）
        funSig = sig;
        const today = dayKeyOf(Date.now()), signed = d.signDay === today;
        const dow = new Date().getDay(), weekend = dow===0 || dow===6;
        const seasonProd = PROD.filter(x=>x.season && x.season.includes(new Date().getMonth()+1));
        box.innerHTML = `<div class="stFun">
          <div class="stDexHd">📅 每日簽到與任務</div>
          <div class="stRow"><span class="e">📅</span><div class="grow"><b>每日簽到</b><small>連續 ${d.streak} 天・獎勵 $${Math.min(500,200+d.streak*30)}${(d.streak+1)%7===0?"・連續 7 天再送 50 貓幣":""}</small></div>
            <button data-daily-sign ${signed?"disabled":""}>${signed?"✅ 今天簽過了":"簽到領獎"}</button></div>
          ${DAILY_TASKS.map(t=>{ const n = Math.min(d.prog[t.id]||0, t.goal), done = n>=t.goal, claimed = d.claimed[t.id];
            return `<div class="stRow"><span class="e">${claimed?"✅":done?"🎁":"🎯"}</span><div class="grow"><b>${t.n}</b><small>${n}/${t.goal}・獎勵 $${t.reward}</small>
              <div class="stStockBar"><i style="width:${Math.round(n/t.goal*100)}%"></i></div></div>
              <button data-daily-claim="${t.id}" ${done&&!claimed?"":"disabled"}>${claimed?"已領取":"領取"}</button></div>`; }).join("")}
          <div class="stDexHd">🏆 週末營收大賽${weekend?"（進行中！）":"（週六日進行）"}</div>
          <div class="stHint" style="text-align:left">週六日結帳累積大賽分數${seasonProd.length?`，賣${seasonProd.map(x=>x.e+x.n).join("、")}分數雙倍`:""}。本週分數 <b>${ev.score.toLocaleString()}</b></div>
          ${EVENT_TIERS.map(t=>{ const done = ev.score>=t.goal, claimed = ev.claimed[t.id];
            return `<div class="stRow"><span class="e">${claimed?"✅":"🏆"}</span><div class="grow"><b>大賽分數 ${t.goal.toLocaleString()}</b><small>獎勵 $${t.reward}${t.coins?` + ${t.coins} 貓幣`:""}</small>
              <div class="stStockBar"><i style="width:${Math.min(100,Math.round(ev.score/t.goal*100))}%"></i></div></div>
              <button data-event-claim="${t.id}" ${done&&!claimed?"":"disabled"}>${claimed?"已領取":"領取"}</button></div>`; }).join("")}
          <div class="stDexHd">🪧 店面招牌自訂</div>
          <div class="stRow"><span class="e">🪧</span><div class="grow"><b>店名</b><small>最多 16 字，顯示在店面上方</small></div>
            <input id="stSignInput" maxlength="16" value="${esc(s.signName)}" style="width:150px;padding:8px;border-radius:10px;border:2px solid #e8b4c4">
            <button data-sign-save>儲存</button></div>
          ${SIGN_STYLES.map(x=>{ const un = x.id==="pink" || (s.signStyles&&s.signStyles[x.id]), cur = s.signStyle===x.id;
            return `<div class="stRow"><span class="e">${x.e}</span><div class="grow"><b style="background:${x.bg};color:${x.fg};border-radius:8px;padding:2px 10px">${esc(s.signName)}</b><small>${x.n}${cur?"・使用中":un?"・已解鎖":""}</small></div>
              ${cur?"✅":un?`<button data-sign-set="${x.id}">換上</button>`:`<button data-sign-buy="${x.id}" ${s.money<x.cost?"disabled":""}>購買 $${x.cost.toLocaleString()}</button>`}</div>`; }).join("")}
          <div class="stDexHd">🔔 音效</div>
          <div class="stRow"><span class="e">🔔</span><div class="grow"><b>音效</b><small>結帳、按鈕等音效</small></div>
            <button data-sound="sfx">${s.sound.sfx?"🔊 開啟中":"🔇 已關閉"}</button></div>
          <div class="stDexHd">📊 便利商店營收排行榜（單人・雙人一起排）</div>
          <div id="stRank">${rankLoading?"<div class=\"stHint\">讀取中…</div>":rankData?rankHtml(rankData):"<div class=\"stHint\">點下面按鈕看全部小窩的累計營收排行（單人、雙人都算在一起）</div>"}</div>
          <div class="stEditBar"><button data-rank-load>${rankData?"重新整理排行榜":"看排行榜"}</button></div>
          <div class="stDexHd">🏅 成就（里程碑獎勵貓幣・已領 ${ACHS.filter(a=>s.ach&&s.ach[a.id]).length}/${ACHS.length}）</div>
          ${ACH_CATS.map(c=>{ const items = ACHS.filter(a=>a.cat===c.id); if(!items.length) return "";
            const got = items.filter(a=>s.ach&&s.ach[a.id]).length;
            const ready = items.filter(a=>!(s.ach&&s.ach[a.id]) && achMetric(s,a.metric)>=a.goal).length;
            return `<div class="stAchCat"><span>${c.e} ${c.n}</span><span class="stAchCatN">${ready?`🎁 ${ready} 項可領・`:""}${got}/${items.length}</span></div>`
              + items.map(a=>{ const n = achMetric(s,a.metric), done = n>=a.goal, claimed = s.ach&&s.ach[a.id];
                return `<div class="stRow"><span class="e">${claimed?"✅":done?"🎁":"🏅"}</span><div class="grow"><b>${a.n}</b>
                  <small>${Math.min(n,a.goal).toLocaleString()}/${a.goal.toLocaleString()}・獎勵 ${a.coins} 貓幣</small>
                  <div class="stStockBar"><i style="width:${Math.min(100,Math.round(n/a.goal*100))}%"></i></div></div>
                  <button data-ach-claim="${a.id}" ${done&&!claimed?"":"disabled"}>${claimed?"已領取":"領取"}</button></div>`; }).join("");
          }).join("")}
        </div>`;
        const on = (sel, fn) => box.querySelectorAll(sel).forEach(b=>b.addEventListener("click", ()=>fn(b)));
        on("[data-daily-sign]", ()=>{ dispatch({ t:"dailySign" }, true);
          ctx.toast("📅 簽到成功，獎勵入帳！"); sfx().level && sfx().level(); funSig=""; paint(); });
        on("[data-daily-claim]", b=>{ dispatch({ t:"dailyClaim", task:b.dataset.dailyClaim }, true);
          ctx.toast("🎁 每日任務獎勵入帳！"); sfx().coin && sfx().coin(); funSig=""; paint(); });
        on("[data-event-claim]", b=>{ dispatch({ t:"eventClaim", tier:b.dataset.eventClaim }, true);
          ctx.toast("🏆 週末大賽獎勵入帳！"); sfx().level && sfx().level(); funSig=""; paint(); });
        on("[data-ach-claim]", b=>{ dispatch({ t:"achClaim", ach:b.dataset.achClaim }, true);
          ctx.toast("🏅 成就達成，貓幣獎勵送出！"); sfx().level && sfx().level(); ctx.burst && ctx.burst(); funSig=""; paint(); });
        on("[data-sign-save]", ()=>{ const inp = box.querySelector("#stSignInput");
          const name = inp ? inp.value.trim().slice(0,16) : ""; if(!name){ ctx.toast("店名不能是空的 🪧"); return; }
          dispatch({ t:"signSet", name }, true); ctx.toast(`🪧 招牌改成「${name}」！`); funSig=""; paint(); });
        on("[data-sign-buy]", b=>{ dispatch({ t:"signBuy", style:b.dataset.signBuy }, true);
          dispatch({ t:"signSet", style:b.dataset.signBuy }, true);
          ctx.toast("🪧 招牌樣式解鎖並換上！"); sfx().level && sfx().level(); funSig=""; paint(); });
        on("[data-sign-set]", b=>{ dispatch({ t:"signSet", style:b.dataset.signSet }, true);
          sfx().select && sfx().select(); funSig=""; paint(); });
        on("[data-sound]", ()=>{ dispatch({ t:"sound", sfx:!s.sound.sfx }, true);
          funSig=""; paint(); });
        on("[data-rank-load]", async ()=>{ if(rankLoading) return; rankLoading = true; funSig=""; paint();
          try{ rankData = await ctx.rpc("store_rank"); }
          catch(e){ rankData = { error:/store_rank|function|schema|no_rpc/.test(String(e&&e.message||e)) ? "排行榜還沒開放，等負責人跑更新 SQL（update_141）" : "網路好像不太穩，等等再試～" }; }
          rankLoading = false; funSig=""; if(alive) paint(); });
      } else if(tab==="report"){
        // 報表分頁：庫存警示＋近 7 天營收長條圖＋熱賣排行（資料來自操作式同步的 s.sales，兩人看同一份）
        const sa = salesOf(s), alerts = stockAlerts(s);
        const critN = alerts.filter(a=>a.level==="crit").length;
        const days7 = Array.from({length:7},(_,i)=>{ const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()-(6-i));
          const rec = sa.days[dayKeyOf(d.getTime())] || { earn:0, served:0, items:{} };
          return { d, earn:+rec.earn||0, served:+rec.served||0,
            items:Object.values(rec.items||{}).reduce((a,n)=>a+(+n||0),0), today:i===6 }; });
        const maxEarn = Math.max(1, ...days7.map(x=>x.earn));
        const weekEarn = days7.reduce((a,x)=>a+x.earn,0), weekServed = days7.reduce((a,x)=>a+x.served,0);
        const todayRec = days7[6];
        const wd = ["日","一","二","三","四","五","六"];
        const hot = PROD.map(pr=>({ pr, n:+sa.soldN[pr.id]||0, earn:+sa.soldEarn[pr.id]||0 }))
          .filter(x=>x.n>0).sort((a,b)=>b.n-a.n || b.earn-a.earn).slice(0,5);
        const hotMax = Math.max(1, ...hot.map(x=>x.n));
        const alertBtn = a => {
          if(a.reason==="noshelf") return `<button data-alert-arrange>去布置</button>`;
          if(a.storage>0 && a.shelf<a.capTotal) return `<button data-alert-restock="${a.prod}">補貨</button>`;
          if(a.incoming>0) return `<button disabled>🚚 進貨中 ${a.incoming}</button>`;
          const pr = PBY[a.prod];
          return `<button data-alert-order="${a.prod}" ${s.money<pr.cost*10?"disabled":""}>訂10 $${pr.cost*10}</button>`;
        };
        const alertTxt = a => a.reason==="noshelf" ? `倉庫有 ${a.storage} 件，但還沒布置賣它的貨架`
          : a.reason==="empty" ? `貨架已空（0/${a.capTotal}）・倉庫 ${a.storage}${a.incoming?`・進貨中 ${a.incoming}`:""}`
          : `貨架快沒了（剩 ${a.shelf}/${a.capTotal}）・倉庫 ${a.storage}${a.incoming?`・進貨中 ${a.incoming}`:""}`;
        box.innerHTML =
          `<div class="stDexHd">⚠️ 庫存警示${alerts.length?`（${alerts.length} 樣${critN?`・${critN} 樣已空`:""}）`:""}</div>`
          + (alerts.length ? alerts.map(a=>{ const pr = PBY[a.prod];
              return `<div class="stAlertRow ${a.level}"><span class="e">${pr.e}</span>
                <div class="grow"><b>${pr.n}</b><small>${alertTxt(a)}</small></div>
                <span class="lvl ${a.level}">${a.level==="crit"?"🔴 已空":"🟡 快沒了"}</span>${alertBtn(a)}</div>`; }).join("")
            : `<div class="stHint">✅ 目前庫存充足，沒有警示。貨架剩兩成以下會在這裡提醒，也會在下方「報表」亮紅點。</div>`)
          + `<div class="stDexHd">📊 銷售報表</div>
          <div class="stRepCards">
            <div class="stRepCard"><small>今日營收</small><b>$${todayRec.earn.toLocaleString()}</b><small>服務 ${todayRec.served} 位・賣出 ${todayRec.items} 件</small></div>
            <div class="stRepCard"><small>近 7 天營收</small><b>$${weekEarn.toLocaleString()}</b><small>平均每天 $${Math.round(weekEarn/7).toLocaleString()}・服務 ${weekServed} 位</small></div>
            <div class="stRepCard"><small>累計營收</small><b>$${s.total.toLocaleString()}</b><small>累計服務 ${s.served.toLocaleString()} 位客人</small></div>
            <div class="stRepCard"><small>最熱賣</small><b>${hot.length?hot[0].pr.e+" "+hot[0].pr.n:"—"}</b><small>${hot.length?`已賣 ${hot[0].n} 件・營收 $${hot[0].earn.toLocaleString()}`:"賣出商品後會統計"}</small></div>
          </div>
          <div class="stDexHd">📈 近 7 天每日營收</div>
          <div class="stChart">${days7.map(x=>`<div class="stChartCol${x.today?" today":""}">
            <div class="stChartVal">${x.earn?"$"+x.earn.toLocaleString():""}</div>
            <div class="stChartBar" style="height:${x.earn?Math.max(5,Math.round(x.earn/maxEarn*104)):3}px"></div>
            <div class="stChartLab">${x.today?"今天":(x.d.getMonth()+1)+"/"+x.d.getDate()+"（"+wd[x.d.getDay()]+"）"}</div>
            <div class="stChartSub">${x.served?x.served+" 位":""}</div></div>`).join("")}</div>
          <div class="stHint" style="text-align:left">橘色是今天。營收含客人結帳、熟客交單與離線營收；報表從今天開始累積，保留最近 30 天。</div>
          <div class="stDexHd">🔥 熱賣排行（累計售出）</div>`
          + (hot.length ? hot.map((x,i)=>`<div class="stHotRow"><span class="e">${x.pr.e}</span>
              <div class="grow"><b>${i+1}. ${x.pr.n}</b><small>營收 $${x.earn.toLocaleString()}</small>
              <div class="stHotBar"><i style="width:${Math.round(x.n/hotMax*100)}%"></i></div></div>
              <b>${x.n} 件</b></div>`).join("")
            : `<div class="stHint">還沒有銷售紀錄，客人結帳後這裡會出現熱賣排行。</div>`);
        box.querySelectorAll("[data-alert-restock]").forEach(b=>b.addEventListener("click", ()=>{ restock(b.dataset.alertRestock); }));
        box.querySelectorAll("[data-alert-order]").forEach(b=>b.addEventListener("click", ()=>{
          const id = b.dataset.alertOrder, pr = PBY[id];
          if(s.money<pr.cost*10){ ctx.toast("錢不夠訂貨 🥺 先賣東西賺錢"); return; }
          dispatch({ t:"order", oid:"o"+Date.now().toString(36)+Math.random().toString(36).slice(2,7), prod:id, n:10, arriveAt:Date.now()+12000 }, true);
          sfx().select(); paint(); ctx.toast(`📦 已訂 ${pr.n} ×10，貨車出發！`); }));
        box.querySelectorAll("[data-alert-arrange]").forEach(b=>b.addEventListener("click", ()=>{ setMode("arrange"); }));
      } else { // 圖鑑：商品／熟客／店員／裝飾／家具／MEOW 字母收集進度
        const prodGot = PROD.filter(p=>p.lv<=s.lv && (!p.machine || s.layout.some(i=>i.type==="popcorn") || s.shelf[p.id]>0 || s.storage[p.id]>0)).length;
        const regGot = REGULARS.filter(r=>(s.reg[r.id]||0)>0 || s.regDone[r.id]).length;
        const staffGot = STAFF_DEFS.filter(d=>s.staffHire[d.id]).length;
        const decoGot = DECO.filter(d=>s.deco[d.id]).length;
        const furnGot = FURN.filter(f=>s.layout.some(i=>i.type===f.type)).length;
        const letterGot = LETTERS.filter(l=>s.letters.includes(l)).length;
        const styleGot = FURN_STYLES.filter(d=>d.cost && styleOwnedCount(s,d.id)>0).length;
        const plantGot = PLANT_VARIANTS.filter(d=>plantUnlocked(s,d.id)).length;
        const got = prodGot+regGot+staffGot+decoGot+furnGot+letterGot+styleGot+plantGot, all = PROD.length+REGULARS.length+STAFF_DEFS.length+DECO.length+FURN.length+LETTERS.length+(FURN_STYLES.length-1)+PLANT_VARIANTS.length;
        const card = (e,n,sub,lock)=>`<div class="stDexCard${lock?" lock":""}"><span class="de">${e}</span><b>${n}</b><small>${sub}</small></div>`;
        box.innerHTML =
          `<div class="stDexHd">📖 圖鑑收集 ${got}/${all}</div><div class="stDexBar"><i style="width:${Math.round(got/all*100)}%"></i><span>${Math.round(got/all*100)}%</span></div>`
          + `<div class="stDexHd">🛒 商品 ${prodGot}/${PROD.length}</div><div class="stDexGrid">`
          + PROD.map(p=>{ const un = p.lv<=s.lv && (!p.machine || s.layout.some(i=>i.type==="popcorn") || s.shelf[p.id]>0 || s.storage[p.id]>0);
              return un ? card(p.col?`<span style="display:inline-block;background:${p.col}33;border:2px solid ${p.col};border-radius:50%;padding:2px 6px">${p.e}</span>`:p.e,p.n+(p.taste?`（${p.taste}）`:""),`售價 $${p.price}<br>${p.machine?`機器裡 ${s.shelf[p.id]} 包・倉庫 ${s.storage[p.id]}`:`貨架合計 ${s.shelf[p.id]}・倉庫 ${s.storage[p.id]}`}`)
                        : card("🔒",p.n,p.machine?"布置爆米花機解鎖":`店面 Lv${p.lv} 解鎖`,1); }).join("") + `</div>`
          + `<div class="stDexHd">🐱 熟客 ${regGot}/${REGULARS.length}</div><div class="stDexGrid">`
          + REGULARS.map(r=>{ const n=Math.min(s.reg[r.id]||0,r.goal), met=n>0||s.regDone[r.id];
              return card(sprite(r.cat,"happy"), met?r.n:"？？？", s.regDone[r.id]?"✅ 已完成":met?`想買 ${PBY[r.want].e} ${PBY[r.want].n}<br>${n}/${r.goal} 次`:(PBY[r.want].lv>s.lv?`店面 Lv${PBY[r.want].lv} 後出現`:"還沒遇見"), !met); }).join("") + `</div>`
          + `<div class="stDexHd">🧑‍🍳 店員 ${staffGot}/${STAFF_DEFS.length}</div><div class="stDexGrid">`
          + STAFF_DEFS.map(d=>card(sprite(d.cat,"happy"),d.n,s.staffHire[d.id]?"✅ 已雇用":`雇用 $${d.cost.toLocaleString()}`,!s.staffHire[d.id])).join("") + `</div>`
          + `<div class="stDexHd">✨ 裝飾 ${decoGot}/${DECO.length}</div><div class="stDexGrid">`
          + DECO.map(d=>card(d.e,d.n,s.deco[d.id]?"✅ 已裝好":`$${d.cost.toLocaleString()}`,!s.deco[d.id])).join("") + `</div>`
          + `<div class="stDexHd">🛋️ 家具 ${furnGot}/${FURN.length}</div><div class="stDexGrid">`
          + FURN.map(f=>{ const n=s.layout.filter(i=>i.type===f.type).length;
              return card(furnSvg(f.type,furnStyleOfType(f.type),f.type==="plant"?plantVariantOf():"classic"),f.n,n?`✅ 已布置 ×${n}`:`$${f.cost.toLocaleString()}`,!n); }).join("") + `</div>`
          + `<div class="stDexHd">🪴 盆栽款式 ${plantGot}/${PLANT_VARIANTS.length}</div><div class="stDexGrid">`
          + PLANT_VARIANTS.map(d=>{ const n=s.layout.filter(i=>i.type==="plant"&&(i.variant||"classic")===d.id).length, un=plantUnlocked(s,d.id);
              return card(plantSvg(d.id),d.n,un?(n?`✅ 使用中 ×${n}`:"✅ 已解鎖"):`$${d.cost.toLocaleString()}`,!un); }).join("") + `</div>`
          + `<div class="stDexHd">🎨 風格主題包 ${styleGot}/${FURN_STYLES.length-1}</div><div class="stDexGrid">`
          + FURN_STYLES.filter(d=>d.cost).map(d=>{ const n=styleOwnedCount(s,d.id), whole=!!(s.furnStyles&&s.furnStyles[d.id]);
              return card(furnSvg("shelf",d.id),d.n,whole?"✅ 整套已擁有（8 家具＋地板＋牆壁）":n?`已解鎖 ${n}/10 件`:`整套 $${d.cost.toLocaleString()}`,!n); }).join("") + `</div>`
          + `<div class="stDexHd">🔥 MEOW 字母 ${letterGot}/${LETTERS.length}</div><div class="stDexGrid">`
          + LETTERS.map(l=>card(l,"字母 "+l,s.letters.includes(l)?"✅ 已收集":"客人結帳時掉落",!s.letters.includes(l))).join("") + `</div>`
          + `<div class="stHint">到「貨架」分頁看每座剩餘量並補貨・客人走到收銀檯前點櫃檯結帳・集滿 MEOW 開狂熱模式 🔥</div>`;
      }
    }
    function shell(){
      const nav = [["order","box","訂貨","#f58c46"],["shelf","shelf","貨架","#e0a100"],["arrange","sofa","布置","#46beaf"],["up","cat","店員","#5aa5eb"],["reg","list","任務","#a582eb"],["fun","star","活動","#e8a13a"],["report","chart","報表","#2f9e8f"],["shop","book","圖鑑","#f06e96"]];
      el.innerHTML = `<div class="box" style="padding:8px"><div class="stWrap">
        <div class="stHud"><div class="stLv" title="主等級：依累計服務客人經驗提升">主Lv<b id="stLvN">${mainLvOf(s)}</b></div>
          <div class="stTitle"><b id="stSignName" style="border-radius:8px;padding:1px 8px">喵喵便利商店</b><div class="stExp"><i id="stExpBar"></i><span id="stExpTxt"></span></div></div>
          <div class="stPills">
            <div class="stPill" title="金錢：店裡的錢"><span class="ic">$</span><span class="meta"><span class="lab">金錢</span><span class="val" id="stMoney">0</span></span></div>
            <div class="stPill" title="累計客人：累計已服務客人數"><span class="ic gem">◆</span><span class="meta"><span class="lab">累計客人</span><span class="val" id="stGem">0</span></span></div>
          </div>
        </div>
        <div class="stScene2 st3d" id="stScene"><div id="st3dMount"></div>
          <div class="stFeverPill" id="stFeverPill"></div>
          <div class="stPopCookPill" id="stPopCookPill" style="display:none"></div>
          <div class="stRev" id="stRev"></div>
          <button class="stPauseBtn" id="stPauseBtn">⏸ 暫停營業</button>
          <div class="stPausedSign" id="stPausedSign" style="display:none">⏸ 暫停營業中</div>
          <div class="stEmpty" id="stEmpty" style="display:${s.layout.length?"none":""}">🏗️ 空店面<br>從下方目錄放置<br>收銀台・貨架・冷藏櫃…</div>
          <div class="stCamBtns"><button id="stCamReset">⟲ 重置視角</button><button disabled style="opacity:.85">店面拖曳旋轉・店面外上下捲頁</button></div>
        </div>
      </div>
      <div class="stNav">${nav.map(n=>`<button data-tab="${n[0]}"><span class="nic" style="border-color:${n[3]}">${navIcon(n[1],n[3])}</span>${n[2]}${n[0]==="report"?'<span class="stNavBadge" id="stAlertBadge" style="display:none"></span>':""}</button>`).join("")}</div>
      <div id="stTab" style="margin-top:8px"></div></div>`;
      el.querySelectorAll(".stNav button").forEach(b=>b.addEventListener("click", ()=>{
        clearTabHold(); // 使用者主動切分頁：立刻換畫面，不等捲動擱置
        sfx().tap && sfx().tap();
        if(b.dataset.tab==="arrange"){ if(mode!=="arrange") setMode("arrange"); }
        else { if(mode==="arrange") setMode("open");
          tab=b.dataset.tab; if(tab!=="shelf") locatedShelfId = null; paint(); }
        // 點擊不自動調整位置：切分頁只換內容，不捲動畫面
      }));
      $("#stCamReset").addEventListener("click", ()=>{ if(store3d) store3d.resetView(); });
      $("#stPauseBtn").addEventListener("click", togglePause);
      const scene = el.querySelector("#stScene"); if(scene) scene.appendChild(fsBtn); // 全螢幕鈕掛場景右上角
      mount3D();
      paintLayout(); paint();
    }
    // ----------3D 場景（Store3D：辦公室原碼相機/牆面/家具，貓用像素貓 billboard）----------
    async function startGame(){
      try{ const mood = await ctx.getState("mood"); const ms = mood && mood.state;
        if(ms){ allHats = ms.hats || {}; allOutfits = ms.outfits || {}; const h = ms.hats && ms.hats[me()]; myHat = typeof h==="string" ? (Pix.HATS[h] ? h : null) : (Pix.isQn(ctx.me.cat) ? null : "santa");
          myOutfit = Pix.validOutfit(ms.outfits && ms.outfits[me()]); } }catch(e){}
      try{ const pet = await ctx.getState("pet"); const ps = pet && pet.state;
        if(ps && ps.cats && ps.cats.length){ petCats = ps.cats; petCat = ps.cats[0]; } }catch(e){}
      let st = null;
      try{ const r = await ctx.getState("store"); st = r && r.state; }catch(e){}
      const wasAbsurd = absurdStore(st); // 已暴增的存檔：norm 已合理化，立刻存回去覆蓋伺服器上的天文數字
      s = norm(st ? clone(st) : null);
      base = clone(s); // 共用存檔基準：之後所有改動都是操作，套用到伺服器最新存檔
      if(wasAbsurd){ offlineMsg = `🛠️ 偵測到異常存檔，已自動修正：金錢 $${s.money.toLocaleString()}、累計營收 $${s.total.toLocaleString()}，布置與進度保留`;
        repairedToast = true;
        dispatch({ t:"repair", money:s.money, total:s.total, served:s.served, storage:clone(s.storage), reg:clone(s.reg), coinGot:s.coinGot, servedMark:s.servedMark }, true); }
      if(s.petOn && !(s.petCats&&s.petCats.length) && petCat)
        dispatch({ t:"petCat", cat:petSnap(petCat) }, true); // 舊存檔補快照，讓其他人也看到同一隻
      if(mainLvOf(s) > (s.mainLvRewarded||1)){ const r = mainLvRewardSum(s.mainLvRewarded||1, mainLvOf(s));
        dispatch({ t:"mainLvClaim" }, true); // 補領之前已升主等級的獎勵（伺服器結算，只領一次）
        offlineMsg = `🎉 主等級 Lv${mainLvOf(s)} 獎勵補領：$${r.money.toLocaleString()} + ${r.coins} 貓幣！` + (offlineMsg ? "\n"+offlineMsg : ""); }
      // 離線營收：最高算 4 小時、金額下修，貨架有貨才賣得動（掛 24 小時也不會暴富）。
      // offline 操作以 lastAt 認領，兩個人同時開店也只結算一次。
      const away = Date.now() - (s.lastAt||Date.now());
      if(st && !wasAbsurd && !s.paused && away > 10*60e3){
        const hours = Math.min(4, away/3600e3);
        const stockRatio = unlocked(s).filter(p=>s.shelf[p.id]>0).length / Math.max(1, unlocked(s).length);
        const rate = ((s.staffHire.flower?60:0) + (s.staffHire.snow?25:0) + s.lv*12) * stockRatio * (1+Math.min(.45,((s.petCats&&s.petCats.length)||(s.petOn?1:0))*.15));
        const earn = Math.floor(rate*hours);
        if(earn>0){ dispatch({ t:"offline", fromAt:s.lastAt, earn, decay:Math.floor(hours*3) }, true);
          offlineMsg = (offlineMsg ? offlineMsg+"\n" : "") + `🌙 你不在的時候，店裡賣了 $${earn}！`; }
      }
      if(!alive) return;
      if(!s.opened || !readyOpen()){ mode = "arrange"; tab = "arrange"; }
      shell();
      if(offlineMsg) setTimeout(()=>ctx.toast(offlineMsg, 4200), 600);
      setTimeout(()=>ctx.toast(s.paused ? "⏸ 暫停營業中，按「恢復營業」客人就會來" : s.opened ? "🏪 營業中！客人來了點收銀台結帳" : "🏗️ 這是空店面，先布置收銀台和貨架再開店", 4200), 600);
      // 模擬者心跳：進店的人互相廣播 session，只有一位跑客人/到貨/小雪模擬
      if(ctx.broadcast && ctx.onBroadcast){
        const beat = () => ctx.broadcast({ g:"store", k:"here", sid:session });
        beat(); beatTimer = setInterval(beat, 4000);
        unBc = ctx.onBroadcast(m => { if(!alive || !m || m.g!=="store" || !m.sid || m.sid===session) return;
          peers.set(m.sid, Date.now());
          if(m.k==="guests" && !isLeader() && Array.isArray(m.guests)){
            // 客人外觀固定：同一位客人（同 id）廣播再來也保留第一次的外觀/名字，
            // 換模擬者或 id 撞號時客人不會在眼前變成另一隻貓
            const prevGuests = new Map(guests.map(g=>[g.id, g]));
            guests = m.guests.slice(0,GUEST_CAPS[4]).filter(g=>g && PBY[g.want])
              .map(g=>{ const prev = prevGuests.get(g.id);
                return prev ? { ...g, cat:prev.cat, name:prev.name } : g; });
            gid = Math.max(gid, ...guests.map(g=>+g.id||0), 0);
            snowJob = (m.snowJob && Array.isArray(m.snowJob.route)) ? m.snowJob : null; // 小雪補貨路徑同步給其他人看
            if(s && $("#stScene")) paintGuests();
          }
          if(m.k==="checkout" && isLeader()) checkout(true, m.guestId);
          if(m.k==="bye") peers.delete(m.sid);
        });
      }
      timer = setInterval(tick, 900);
      deliveryTimer = setInterval(()=>{ if(alive && s && !document.hidden && (guests.length || snowJob || (s.orders||[]).length || (deliveryLeaveAt && Date.now()-deliveryLeaveAt<3200))) push3D(); }, 200); // 發熱修復：客人/貨車同步 120→200ms，3D 內插移動仍連續
      (function loop(){ if(!alive) return; const burst = (s && guests.filter(g=>g.stage!=="leave").length < guestCapOf(s)/2) ? 2 : 1; for(let i=0;i<burst;i++) spawnGuest(); setTimeout(loop, spawnMs()*(0.7+Math.random()*0.6)); })(); // 開店/客人少時一次補 2 位，熱鬧但不擠滿
    }
    startGame(); // 已公開遊玩（2026-12-14 移除進入密碼）
    const unP = ctx.onPresence ? ctx.onPresence(()=>{ if(alive && s) push3D(); }) : null; // 成員上下線即時更新櫃檯前店員
    function handleRemote(st){
      if(!alive || !st || !s || !base) return;
      const rawAbsurd = absurdStore(st);
      const ns = norm(clone(st)); // 異常版本在這裡就被合理化，不會進畫面也不會再被疊加
      if(ns.writer === session) return; // 自己存出去的回音，flush 結果會更新 base
      if(flushing){ if(!pendingRemote || (ns.vseq||0) >= (pendingRemote.vseq||0)) pendingRemote = clone(st); return; } // 存檔中先排隊
      // 新舊以 vseq（沿伺服器存檔鏈遞增）為準，不靠各裝置時鐘；舊版客戶端沒更新 vseq 時退回 rev 比較
      const newer = (ns.vseq||0) > (base.vseq||0) || ((ns.vseq||0)===(base.vseq||0) && ns.rev > (base.rev||0));
      if(!newer) return;
      const wasPaused = s.paused, wasOpened = s.opened;
      base = clone(ns);
      rebuildLocal(ns); // 對方改動即時同步進來；我還沒存入的操作重新樂觀套用，不遺失也不重複
      if(s.paused && !wasPaused && guests.length) clearGuests(); // 對方暫停營業：客人也離開
      if(!s.opened || !readyOpen()){ if(mode!=="arrange"){ mode = "arrange"; tab = "arrange"; } }
      else if(!wasOpened && mode==="arrange" && tab==="arrange"){ mode = "open"; tab = "shop"; }
      if($("#stScene")){ paintLayout(); paint(); }
      if(rawAbsurd){ // 把合理化後的版本以 repair 操作存回去，覆蓋伺服器上的天文數字
        dispatch({ t:"repair", money:ns.money, total:ns.total, served:ns.served, storage:clone(ns.storage), reg:clone(ns.reg), coinGot:ns.coinGot, servedMark:ns.servedMark }, true);
        if(!repairedToast){ repairedToast = true; ctx.toast(`🛠️ 偵測到異常存檔，已自動修正金錢與庫存`, 4200); } }
    }
    const un = ctx.onState ? ctx.onState("store", handleRemote) : null;
    const unPet = ctx.onState ? ctx.onState("pet", st => { if(!alive || !st) return;
      if(Array.isArray(st.cats)){ petCats = st.cats; petCat = st.cats[0] || null; if(s){ push3D(); if(tab==="up") paintTab(); } } }) : null; // 養貓改名/換貓，駐店顯示跟著更新
    this._stop = () => { document.body.classList.remove("stOn"); fsCleanup(); if(ctx.broadcast) ctx.broadcast({ g:"store", k:"bye", sid:session });
      alive = false;
      if(timer) clearInterval(timer); if(beatTimer) clearInterval(beatTimer); if(deliveryTimer) clearInterval(deliveryTimer);
      if(un) un(); if(unP) unP(); if(unPet) unPet(); if(unBc) unBc();
      if(store3d){ store3d.unmount(); store3d = null; } flush(); };
  },
  unmount(){ document.body.classList.remove("stOn"); if(this._stop) this._stop(); }
});
})();

// v1156 快取刷新：風格屋頂恢復版（噴水池除外）
