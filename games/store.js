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
];
const PBY = Object.fromEntries(PROD.map(p=>[p.id,p]));
const EXPAND = [0, 3000, 9000, 22000, 50000];         // 擴店費用越來越貴（index=目前lv，用 EXPAND[lv] 升下一級）
// 兩位可雇用店員（分工，不再有通用自動店員）：小雪自動上架、花花自動結帳；售價故意貴，是中後期目標
const STAFF_DEFS = [
  { id:"snow",   cat:"white",  n:"小雪", cost:8000,  desc:"自動上架：倉庫有貨就幫你補上貨架" },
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
  { type:"sign",    n:"霓虹招牌", cost:1200, w:26 },
  { type:"table",   n:"休閒桌椅", cost:1000, w:28 },
  { type:"rug",     n:"貓掌地毯", cost:500, w:36 },
  { type:"lamp",    n:"暖光吊燈", cost:900, w:18 },
  { type:"poster",  n:"門口立牌", cost:450, w:18 },
];
const FBY = Object.fromEntries(FURN.map(f=>[f.type,f]));
const SHELF_TYPES = ["shelf","fridge","bakery","ice","coffee"];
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
function furnSvg(t){
  const pk = (x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/><rect x="${x+2}" y="${y+3}" width="${w-4}" height="4" rx="2" fill="rgba(255,255,255,.55)"/>`;
  const cols = ["#f28b82","#fbbc04","#7fc97f","#6ec3df","#b388eb","#ef6f9c","#ffd166","#57a773"];
  const rowPk = (y,n,x0=14,w=11,gap=3)=>Array.from({length:n},(_,i)=>pk(x0+i*(w+gap),y,w,15,cols[i%cols.length])).join("");
  const shadow = `<ellipse cx="60" cy="90" rx="46" ry="6" fill="rgba(90,50,30,.25)"/>`;
  const wood = "#b07a45", woodD = "#8a5a2e";
  switch(t){
  case "shelf": return `<svg viewBox="0 0 120 96">${shadow}<rect x="8" y="6" width="104" height="82" rx="6" fill="${wood}"/><rect x="13" y="11" width="94" height="72" rx="4" fill="#fdf3e3"/>
    ${rowPk(15,6)}<rect x="13" y="32" width="94" height="5" fill="${woodD}"/>${rowPk(40,6)}<rect x="13" y="57" width="94" height="5" fill="${woodD}"/>${rowPk(65,6)}
    <rect x="8" y="6" width="104" height="10" rx="5" fill="#f78fb0"/><text x="60" y="14" font-size="8" font-weight="900" fill="#fff" text-anchor="middle">零食・飲料</text></svg>`;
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
  case "sign": return `<svg viewBox="0 0 120 96"><rect x="14" y="16" width="92" height="52" rx="14" fill="#3a2b3f" stroke="#f78fb0" stroke-width="4"/>
    <text x="60" y="42" font-size="17" font-weight="900" fill="#ffb4d0" text-anchor="middle" style="text-shadow:0 0 8px #f55a8c">MEOW</text>
    <text x="60" y="60" font-size="11" font-weight="900" fill="#ffe28a" text-anchor="middle">24H 營業中</text>
    <line x1="38" y1="0" x2="38" y2="16" stroke="#8a7a84" stroke-width="3"/><line x1="82" y1="0" x2="82" y2="16" stroke="#8a7a84" stroke-width="3"/></svg>`;
  case "table": return `<svg viewBox="0 0 120 96">${shadow}<ellipse cx="60" cy="44" rx="34" ry="15" fill="#fff3dd" stroke="#d9b48f" stroke-width="3"/>
    <rect x="56" y="52" width="8" height="30" fill="${woodD}"/><ellipse cx="60" cy="84" rx="18" ry="5" fill="${woodD}"/>
    <path d="M48 38 h16 l-2 9 h-12 Z" fill="#f78fb0"/><circle cx="74" cy="40" r="7" fill="#f0bc6e"/><circle cx="74" cy="40" r="3" fill="#fff3dd"/>
    <rect x="8" y="52" width="22" height="8" rx="4" fill="#8fc7dd"/><rect x="12" y="60" width="5" height="22" fill="#6ea8bd"/><rect x="22" y="60" width="5" height="22" fill="#6ea8bd"/>
    <rect x="90" y="52" width="22" height="8" rx="4" fill="#f9a8c0"/><rect x="94" y="60" width="5" height="22" fill="#d98aa5"/><rect x="104" y="60" width="5" height="22" fill="#d98aa5"/></svg>`;
  case "rug": return `<svg viewBox="0 0 120 96"><ellipse cx="60" cy="52" rx="54" ry="34" fill="#f9c6d4"/><ellipse cx="60" cy="52" rx="44" ry="26" fill="#fdeef2"/>
    <ellipse cx="60" cy="58" rx="15" ry="11" fill="#f78fb0"/>${[38,52,68,82].map((x,i)=>`<ellipse cx="${x}" cy="${38+(i%2)*4}" rx="7" ry="9" fill="#f78fb0"/>`).join("")}</svg>`;
  case "lamp": return `<svg viewBox="0 0 120 96"><line x1="60" y1="0" x2="60" y2="26" stroke="#8a7a84" stroke-width="3"/>
    <path d="M34 52 Q60 22 86 52 L78 58 L42 58 Z" fill="#e8a0a8" stroke="#c97b87" stroke-width="2.5"/>
    <circle cx="60" cy="60" r="9" fill="#ffe9a8"/><ellipse cx="60" cy="74" rx="30" ry="12" fill="rgba(255,220,150,.45)"/></svg>`;
  case "poster": return `<svg viewBox="0 0 120 96">${shadow}<path d="M34 88 L48 14 L84 14 L96 88 L84 88 L76 30 L54 30 L46 88Z" fill="${woodD}"/>
    <rect x="44" y="16" width="44" height="52" rx="5" fill="#fff8ec" stroke="#d9b48f" stroke-width="3"/>
    <text x="66" y="34" font-size="12" font-weight="900" fill="#e64664" text-anchor="middle">今日特價</text>
    <text x="66" y="52" font-size="16" text-anchor="middle">🍙🥛</text><text x="66" y="64" font-size="9" font-weight="800" fill="#8a6a74" text-anchor="middle">買一送一</text></svg>`;
  default: return `<svg viewBox="0 0 120 96">${shadow}<rect x="24" y="24" width="72" height="56" rx="10" fill="#f6e8ee"/></svg>`;
  }
}

const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06"; // 進入密碼的 SHA-256（不明文存放）
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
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
  if(total > 50000 && total > served*500 + 20000) return true;
  if(money > 50000 && money > total + 50000) return true;
  return PROD.some(p => (+(st.storage && st.storage[p.id]) || 0) > 99999 || (+(st.shelf && st.shelf[p.id]) || 0) > 999);
}
function norm(st){
  const absurd = absurdStore(st);
  if(!st || typeof st !== "object") st = {};
  const s = Object.assign({ v:1, money:200, total:0, served:0, lv:1, staff:0, petOn:false,
    shelf:{}, storage:{}, orders:[], deco:{}, reg:{}, regDone:{}, letters:[], feverUntil:0, staffHire:null,
    lastAt:Date.now(), coinDay:"", coinGot:0, servedMark:0, layout:null, layoutRev:0, opened:false, paused:false, v2empty:0, adminRev:0, resetRev:0, petRev:0, petCat:null, rev:0 }, st);
  if(!s.shelf || typeof s.shelf !== "object") s.shelf = {};
  if(!s.storage || typeof s.storage !== "object") s.storage = {};
  if(!s.deco || typeof s.deco !== "object") s.deco = {};
  if(!s.reg || typeof s.reg !== "object") s.reg = {};
  if(!s.regDone || typeof s.regDone !== "object") s.regDone = {};
  s.lv = Math.min(5, Math.max(1, Math.floor(+s.lv) || 1));
  const shelfCap = 8 + (s.lv-1)*4;
  PROD.forEach(p=>{ s.shelf[p.id] = Math.min(shelfCap, Math.max(0, Math.floor(+s.shelf[p.id] || 0)));
                    s.storage[p.id] = Math.min(STORE_CAP.storage, Math.max(0, Math.floor(+s.storage[p.id] || 0))); });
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
      + DECO.reduce((a,d)=>a+((s.deco && s.deco[d.id]) ? d.cost : 0),0);
    s.money = Math.min(s.money, Math.max(1000, 3000 + s.total - invested));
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
  s.letters = Array.isArray(s.letters) ? [...new Set(s.letters.filter(l=>LETTERS.includes(l)))] : [];
  if(+s.lastAt > Date.now()+7*86400e3) s.lastAt = Date.now();
  s.paused = !!s.paused;
  s.layoutRev = Math.max(0, +s.layoutRev || 0); s.adminRev = Math.max(0, +s.adminRev || 0); s.resetRev = Math.max(0, +s.resetRev || 0);
  s.petRev = Math.max(0, +s.petRev || 0); s.petOn = !!s.petOn; s.rev = Math.max(0, +s.rev || 0);
  // 駐店寵物快照存進共用存檔：多人看到同一隻（名字/顏色），不各讀各的本機 petCat
  s.petCat = (s.petCat && typeof s.petCat === "object" && s.petCat.color)
    ? { name:String(s.petCat.name||"駐店貓").slice(0,20), color:String(s.petCat.color), born:+s.petCat.born||0 } : null;
  s.layout = Array.isArray(s.layout) ? s.layout.filter(i=>i && FBY[i.type]).slice(0,40).map(i=>({
    id:String(i.id||furnId()), type:i.type,
    x:Math.min(96,Math.max(4,+i.x||50)), y:Math.min(97,Math.max(6,+i.y||50)),
    r:((+i.r||0)%360+360)%360, sc:1, z:Math.floor(+i.z||0) })) : []; // 家具不再放大縮小，統一原尺寸
  if(!s.v2empty){ s.v2empty = 1; s.layout = []; s.opened = false; s.money = Math.max(s.money||0, 3000); } // 改版：從空店面開始自己布置，給開店基金
  return s;
}
const capOf = s => 8 + (s.lv-1)*4; // 貨架容量 Lv1 8 → Lv5 24
const furnCapOf = s => [3,5,8,11,15][s.lv-1]; // 家具件數上限依店面等級（Lv1 只給 3 件 → Lv2 5 → Lv3 8 → Lv4 11 → Lv5 15）
const unlocked = s => PROD.filter(p=>p.lv<=s.lv);


// 店面：空空間（地板/牆壁/招牌），設施由玩家自己布置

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
.stLock{text-align:center;padding:44px 20px}
.stLock .cat{width:110px;margin:0 auto}
.stLock input{font-size:18px;padding:12px 16px;border-radius:14px;border:2px solid #e8b4c4;text-align:center;width:min(260px,80%);letter-spacing:2px}
.stLock button{display:block;margin:14px auto 0;padding:12px 34px;border:none;border-radius:14px;background:#f0708d;color:#fff;font-size:17px;font-weight:800;cursor:pointer}
.stLock .err{color:#d64560;font-weight:700;min-height:22px;margin-top:10px}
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
.stHint{font-size:13px;color:#9a7a84;text-align:center;margin:6px 0}
.stLetters{letter-spacing:3px;font-weight:800}

.stWrap{border-radius:18px;overflow:hidden;box-shadow:0 8px 24px rgba(120,70,60,.3);background:#fff8ee}
.stHud{background:linear-gradient(#2f7f8c,#3d9aa5);color:#fff;display:flex;align-items:center;gap:6px;padding:7px 8px}
.stLv{width:44px;height:44px;flex:none;border-radius:50%;background:#ffcd4b;border:3px solid #fff;color:#8c5a0a;text-align:center;font-weight:900;line-height:1.05;padding-top:4px;font-size:12px}
.stLv b{font-size:19px;display:block}
.stTitle{flex:1;min-width:0}
.stTitle b{font-size:16px;letter-spacing:1px}
.stExp{height:14px;background:rgba(20,70,80,.55);border-radius:99px;overflow:hidden;position:relative;margin-top:2px}
.stExp i{display:block;height:100%;background:#78e6a0}
.stExp span{position:absolute;inset:0;font-size:10px;text-align:center;line-height:14px}
.stPill{background:rgba(255,255,255,.96);color:#5a3c28;border-radius:16px;padding:3px 9px 3px 5px;font-weight:900;display:flex;align-items:center;gap:5px;font-size:15px;flex:none}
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
.stRev{position:absolute;right:8px;top:8px;z-index:3;background:rgba(255,255,255,.94);border:2px solid #aadcbe;border-radius:99px;padding:4px 11px;font-weight:900;color:#328c5f;font-size:13px}
.stDexHd{font-weight:900;color:#8a5a1e;margin:12px 2px 6px;font-size:15px}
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
.stNav{display:flex;background:#fff8ee;border-top:2px solid #f0d7c8;padding:6px 2px 4px}
.stNav button{flex:1;background:none;border:none;cursor:pointer;text-align:center;font-weight:800;color:#5a3c2d;font-size:13px;padding:2px 0;border-radius:14px;position:relative}
.stNav button .nic{display:block;width:42px;height:42px;margin:0 auto 1px;border-radius:50%;color:#fff;font-size:19px;line-height:42px;font-weight:900}
.stNav button.on{background:#ffeede;box-shadow:inset 0 0 0 2px #f5a05a}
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
.stScene2.arranging #stGuests,.stScene2.arranging .stStaffCat,.stScene2.arranging #stShelves,.stScene2.arranging .stCounter2{display:none}
.stPal{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}
.stPal button{border:2px solid #f0d7c8;background:#fff8ee;border-radius:14px;padding:5px 2px 6px;cursor:pointer;font-weight:800;color:#6b4632;font-size:12px}
.stPal button svg{width:100%;height:46px}
.stPal button small{display:block;color:#b97a00}
.stPal button:disabled{opacity:.4}
.stEditBar{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.stEditBar button{flex:1;min-width:64px;padding:9px 4px;border-radius:12px;border:2px solid #e8c9d4;background:var(--card,#fff);font-weight:900;cursor:pointer;color:#6b4632}
.stEditBar button.main{background:#f0708d;color:#fff;border-color:#f0708d}
.stEditBar button.danger{color:#d64560;border-color:#f0b4c0}
.stScene2.st3d{aspect-ratio:auto;height:520px;background:#9fc6e8}
#st3dMount{position:absolute;inset:0;z-index:0}
#st3dMount canvas{display:block}
.stScene2.st3d #stShelves{position:absolute;inset:0;z-index:8;pointer-events:none}
.stShelfTag{position:absolute;transform:translate(-50%,-100%);pointer-events:auto;background:rgba(255,253,248,.96);border:2px solid #d9b48f;border-radius:12px;padding:3px 6px;box-shadow:0 4px 10px rgba(120,70,40,.35);font-size:11px;font-weight:800;color:#6b4632;white-space:nowrap}
.stShelfTag.empty{border-color:#e07070}
.stShelfTag .stTagRow{display:flex;align-items:center;gap:4px;line-height:1.5}
.stShelfTag .stTagRow+.stTagRow{border-top:1px dashed #ecd9c4}
.stShelfTag .cnt{font-weight:900}
.stShelfTag .cnt.low{color:#d64560}
.stShelfTag .wh{color:#9a7a84;font-weight:700}
.stShelfTag .arr{color:#b97a00}
.stShelfTag button{border:none;background:#f0708d;color:#fff;font-weight:900;font-size:11px;border-radius:99px;padding:2px 8px;cursor:pointer}
.stShelfTag button.dim{opacity:.45}
.stScene2.st3d.arranging #stShelves{display:none}
.st3dErr{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;background:rgba(255,248,238,.94);color:#8a5a1e;font-weight:900;text-align:center;padding:24px}
.st3dErr button{border:2px solid #f5a05a;background:#fff;border-radius:99px;padding:8px 22px;font-weight:900;color:#8a5a1e;cursor:pointer}
.st3dLoading{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;text-shadow:0 2px 8px rgba(60,40,60,.6);pointer-events:none}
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
    const { sprite, esc, SFX } = ctx;
    { let st = document.getElementById("stCss"); if(!st){ st = document.createElement("style"); st.id = "stCss"; document.head.appendChild(st); } st.textContent = CSS; }
    let s = null, base = null, alive = true, tab = "shop", guests = [], gid = 0, timer = null, saveT = 0, dirty = false, saving = false;
    // 自己剛存出去的版本（rev）：app.js 存檔成功會同步 emitState 回來，那是自己的回音、不是對方改動，
    // 絕不能再把 base→s 的差異套一次（2026-12-14 金錢暴增主因：每存一次就重複加一次差異、還自我觸發下一存）。
    const ownRevs = new Set();
    let pendingRemote = null; // 存檔進行中收到的對方版本先排隊，存完再處理，避免與存檔合併重複套用同一份差異
    let repairedToast = false;
    const rememberOwn = rev => { if(rev) ownRevs.add(rev); if(ownRevs.size>60) ownRevs.delete(ownRevs.values().next().value); };
    // 便利商店是小窩共用一間店：金錢/庫存/補貨/布置全部共用同步。base=上次同步成功的共用存檔，
    // 存檔時只把「我改了什麼」差異合併進最新共用存檔，兩個人同時玩也不會互相覆蓋出錯。
    let mode = "open", selId = null, drag = null;
    let store3d = null; // Store3D api（games/store3d.js，複製 AI 辦公室原碼）
    let myHat = null, myOutfit = null, petCat = null, petCats = [], offlineMsg = "";
    let allHats = {}, allOutfits = {};
    const me = () => ctx.me.uid;
    const $ = q => el.querySelector(q);
    const fever = () => s && s.feverUntil > Date.now();
    const spawnMs = () => Math.max(3200, (7800 - s.lv*550 - (s.deco.sign?500:0) - (s.petOn?400:0)) / (fever()?2.2:1));
    const patience = () => 26000 + (s.deco.plant?12000:0);
    // 駐店寵物：優先用共用存檔快照（多人同一隻）；養貓那邊改名/換色時 petCat 已同步更新，名字顏色跟著新
    const storePet = () => { if(!s) return petCat;
      if(s.petCat){ const fresh = petCats.find(c=>s.petCat.born && c.born===s.petCat.born);
        return fresh ? { name:fresh.name, color:fresh.color, born:fresh.born||0 } : s.petCat; }
      return petCat; };

    // 差異合併：把 base→snap 的改動套到最新共用存檔 cur 上（對方同時改的金錢/補貨/訂貨都保留）。
    // 每個數值差異都限幅在「單次存檔之間正常經營可能發生的範圍」：擴店最貴 $50,000、清空退款最多約 $30,000、
    // 結帳/熟客獎勵/離線營收合計不到 $5,000；超出的一律截斷，壞差異沒辦法再把金錢/庫存疊到天文數字。
    function mergeDelta(cur, bs, snap){
      cur = norm(cur); bs = norm(bs); snap = norm(snap);
      const okey = o => o.oid || (o.id+"|"+o.at+"|"+o.n);
      const bsKeys = new Set(bs.orders.map(okey)), snapKeys = new Set(snap.orders.map(okey)), curKeys = new Set(cur.orders.map(okey));
      // 訂單到貨只入庫一次：我這邊到貨移除的訂單若對方已經先移除（他已把貨入庫），倉庫差異要扣掉這批，不能兩邊各加一次
      const dupArrive = {};
      bs.orders.forEach(o=>{ if(!snapKeys.has(okey(o)) && !curKeys.has(okey(o))) dupArrive[o.id] = (dupArrive[o.id]||0) + o.n; });
      const num = (get, set, lo, hi, adj) => { let d = get(snap) - get(bs) - (adj||0);
        d = Math.min(hi, Math.max(lo, d)); if(d) set(Math.max(0, get(cur) + d)); };
      num(o=>o.money||0, v=>cur.money=v, -60000, 40000);
      num(o=>o.total||0, v=>cur.total=v, 0, 5000);       // 累計營收只增不減（重置/後台走權威版本，不走差異）
      num(o=>o.served||0, v=>cur.served=v, 0, 50);
      num(o=>o.coinGot||0, v=>cur.coinGot=v, -100, 100);
      num(o=>o.servedMark||0, v=>cur.servedMark=v, 0, 500);
      PROD.forEach(pr=>{ num(o=>o.shelf[pr.id]||0, v=>cur.shelf[pr.id]=Math.min(capOf(cur), v), -24, 24);
                         num(o=>o.storage[pr.id]||0, v=>cur.storage[pr.id]=v, -99, 99, dupArrive[pr.id]||0); });
      REGULARS.forEach(r=>num(o=>o.reg[r.id]||0, v=>cur.reg[r.id]=v, 0, 10));
      if(snap.lv !== bs.lv) cur.lv = Math.min(5, Math.max(1, cur.lv + Math.min(1, Math.max(0, snap.lv - bs.lv))));
      if(snap.paused !== bs.paused) cur.paused = snap.paused;
      if(snap.opened !== bs.opened) cur.opened = snap.opened;
      if(snap.coinDay !== bs.coinDay) cur.coinDay = snap.coinDay;
      ["snow","flower"].forEach(k=>{ if(!!snap.staffHire[k] !== !!bs.staffHire[k]) cur.staffHire[k] = !!snap.staffHire[k]; });
      cur.staff = (cur.staffHire.snow?1:0) + (cur.staffHire.flower?1:0);
      DECO.forEach(d=>{ if(!!snap.deco[d.id] !== !!bs.deco[d.id]) cur.deco[d.id] = snap.deco[d.id] ? 1 : 0; });
      REGULARS.forEach(r=>{ if(!!snap.regDone[r.id] !== !!bs.regDone[r.id]) cur.regDone[r.id] = snap.regDone[r.id] ? 1 : 0; });
      if(snap.petRev > bs.petRev){ cur.petOn = snap.petOn; cur.petCat = snap.petCat; cur.petRev = snap.petRev; }
      if(snap.feverUntil > bs.feverUntil){ cur.feverUntil = Math.max(cur.feverUntil||0, snap.feverUntil); cur.letters = []; }
      else if(JSON.stringify(snap.letters) !== JSON.stringify(bs.letters))
        cur.letters = [...new Set([...(cur.letters||[]), ...snap.letters])].filter(l=>LETTERS.includes(l));
      cur.orders = cur.orders.filter(o=>!(bsKeys.has(okey(o)) && !snapKeys.has(okey(o)))); // 我這邊到貨/清掉的訂單
      snap.orders.forEach(o=>{ if(!bsKeys.has(okey(o)) && !cur.orders.some(x=>okey(x)===okey(o))) cur.orders.push(clone(o)); }); // 我新訂的貨
      if(snap.layoutRev > bs.layoutRev && snap.layoutRev >= cur.layoutRev){ cur.layout = clone(snap.layout); cur.layoutRev = snap.layoutRev; }
      return norm(cur); // 合併結果再過一次上限/異常檢查，任何路徑都產不出天文數字
    }
    async function save(now){
      if(!s) return;
      if(saving){ dirty = true; return; } // 存檔中又有改動：存完再存一次，不遺失
      if(!dirty && !now) return;
      saving = true; dirty = false;
      const bs = base ? clone(base) : norm(null);
      const snap = norm(clone(s)); snap.lastAt = Date.now();
      snap.rev = Math.max(Date.now(), (bs.rev||0)+1, (snap.rev||0)+1);
      rememberOwn(snap.rev);
      try{
        const ns = await ctx.update("store", st => {
          // CAS 衝突時 app.js 會用最新存檔重跑這個函式：每次都從 cur 重新合併同一份 bs→snap 差異，套用次數恆為一次
          const cur = norm(st ? clone(st) : null);
          let out;
          if(snap.resetRev > cur.resetRev && snap.resetRev > bs.resetRev){ snap.owner = me(); out = snap; } // 我重置商店
          else if(cur.adminRev > bs.adminRev || cur.resetRev > bs.resetRev) out = cur; // 後台/對方重置過：採用權威版本，丟棄我的舊差異
          else if(cur.rev <= bs.rev && cur.layoutRev <= bs.layoutRev && cur.petRev <= bs.petRev){ snap.owner = me(); out = snap; } // 沒人同時改：整份就是最新
          else { const merged = mergeDelta(cur, bs, snap); // 對方同時改了：只合併我的差異，金錢/補貨/訂貨全部共用不打架
            merged.rev = Math.max(Date.now(), (cur.rev||0)+1, snap.rev);
            merged.lastAt = Date.now(); merged.owner = me(); out = merged; }
          rememberOwn(out.rev); // 存檔成功時 app.js 同步 emit 回來的就是這個 rev，onState 要認出是自己回音
          return out;
        });
        if(ns){
          const merged = norm(clone(ns));
          // 存檔期間我又改了東西（客人結帳等）：那段差異是 snap→s，只保留這一段，下一次存檔送出。
          // 存檔期間收到的對方版本都在 pendingRemote 排隊、沒有先合併進 s，所以這裡不會重複套用對方的差異。
          const sig = o => { const c = clone(o); delete c.rev; delete c.lastAt; delete c.owner; return JSON.stringify(c); };
          const inflight = sig(s) !== sig(snap);
          base = clone(merged);
          s = inflight ? mergeDelta(clone(merged), snap, clone(s)) : merged;
          s.rev = merged.rev;
          if(inflight) dirty = true;
          if(alive && $("#stScene")){ paintLayout(); paint(); }
        } else dirty = true; // 同步失敗（CAS 連續衝突）：保留改動，稍後重試；base 不動，差異不會被重複計算
      }catch(e){ dirty = true; }
      saving = false;
      const pend = pendingRemote; pendingRemote = null;
      if(pend && alive) handleRemote(pend); // 存檔期間排隊的對方版本現在才處理（比 base 舊的會在裡面被丟棄）
      if(dirty && alive) setTimeout(()=>save(), 600);
    }
    const mark = () => { dirty = true; if(Date.now()-saveT > 1200){ saveT = Date.now(); save(); } }; // 頻繁同步，對方馬上看到金錢/庫存變化

    function floatTxt(txt, x){
      const sc = $("#stScene"); if(!sc) return;
      const d = document.createElement("div"); d.className = "stFloat"; d.textContent = txt;
      d.style.right = (x||30) + "px"; d.style.bottom = "86px"; sc.appendChild(d);
      setTimeout(()=>d.remove(), 1150);
    }
    async function grantCoins(n){
      if(n<=0) return;
      try{ await ctx.update("pet", st => { const P = window.PetLogic; let w = P ? P.wallet(st?clone(st):null) : (st||{v:2,cats:[]});
        w.coins = (w.coins||0) + n; return w; }); ctx.toast(`🪙 便利商店獎勵 +${n} 貓幣！`); }catch(e){}
    }
    function checkCoinReward(){
      const today = dayKey();
      if(s.coinDay !== today){ s.coinDay = today; s.coinGot = 0; }
      const earned = Math.floor(s.served/20)*10 - s.servedMark;
      if(earned > 0 && s.coinGot < 100){ const give = Math.min(earned, 100 - s.coinGot); s.servedMark += earned; s.coinGot += give; grantCoins(give); }
      else if(earned > 0) s.servedMark += earned;
    }

    // ----------客人模擬 ----------
    function spawnGuest(){
      if(!alive || !s || s.paused || mode==="arrange" || !s.opened || !readyOpen() || guests.length >= 5) return;
      const pool = unlocked(s).filter(p=>s.shelf[p.id]>0);
      const reg = REGULARS.find(r=>!s.regDone[r.id] && (s.reg[r.id]||0) < r.goal && PBY[r.want].lv<=s.lv && Math.random()<.16);
      const partner = ctx.partner && ctx.partner();
      let cat, name = "", want;
      if(reg){ cat = reg.cat; name = reg.n; want = PBY[reg.want]; }
      else if(partner && !(ctx.isOnline && ctx.isOnline(partner.user_id)) && Math.random()<.12){ cat = partner.cat; name = partner.name; want = pool.length?pool[Math.floor(Math.random()*pool.length)]:PROD[0]; }
      else { cat = GUEST_CATS[Math.floor(Math.random()*GUEST_CATS.length)]; want = pool.length?pool[Math.floor(Math.random()*pool.length)]:PROD[0]; }
      guests.push({ id:++gid, cat, name, want:want.id, reg:reg?reg.id:null, stage:"pick", at:Date.now(), pat:patience() });
      paintGuests();
    }
    function clearGuests(){ // 客人全移除；已拿商品（走去結帳/排隊中）放回貨架
      guests.forEach(g=>{ if(g.stage==="queue"||g.stage==="walk") s.shelf[g.want]++; });
      guests = [];
    }
    function tick(){
      if(!alive || !s) return;
      const now = Date.now();
      // 進貨到店
      let arrived = false;
      s.orders = s.orders.filter(o=>{ if(o.at<=now){ s.storage[o.id]+=o.n; arrived = true; return false; } return true; });
      if(arrived){ SFX.select && SFX.select(); ctx.toast("🚚 進貨到店了！點貨架上的補貨鍵上架"); mark(); }
      if(s.paused && guests.length) clearGuests(); // 暫停營業：客人直接移除，不待在店裡
      // 小雪自動上架（暫停營業時休息）；沒雇用小雪就要自己點補貨鍵
      if(!s.paused && s.staffHire.snow){ const p = unlocked(s).find(p=>s.storage[p.id]>0 && s.shelf[p.id]<capOf(s));
        if(p){ const mv = Math.min(s.storage[p.id], capOf(s)-s.shelf[p.id], 2); s.storage[p.id]-=mv; s.shelf[p.id]+=mv; mark(); } }
      // 客人挑貨→排隊
      guests.forEach(g=>{
        if(g.stage==="pick" && now-g.at>1600){
          if(s.shelf[g.want]>0){ s.shelf[g.want]--; g.stage="walk"; g.at=now; mark(); } // 先走到收銀檯面前
          else { g.stage="leave"; g.at=now; g.sad=true; }
        }
        if(g.stage==="walk" && now-g.at>2400){ g.stage="queue"; g.at=now; } // 走到了才能結帳
        if((g.stage==="walk"||g.stage==="queue") && now-g.at>g.pat){ g.stage="leave"; g.at=now; g.sad=true; s.shelf[g.want]++; mark(); }
      });
      guests = guests.filter(g=>!(g.stage==="leave" && now-g.at>900));
      // 花花自動結帳（客人走到收銀檯面前才結）；沒雇用花花就要自己點收銀台
      if(!s.paused && s.staffHire.flower && guests.some(g=>g.stage==="queue") && Math.random()<.5) checkout(true);
      paint();
    }
    function checkout(auto){
      if(s.paused){ if(!auto) ctx.toast("⏸ 暫停營業中，按「恢復營業」再結帳"); return; }
      const g = guests.find(x=>x.stage==="queue"); // 只有走到收銀檯面前的客人才能結帳
      if(!g){ if(!auto){ if(guests.some(x=>x.stage==="walk")) ctx.toast("🐾 客人還沒走到收銀檯面前，等一下下"); SFX.tap && SFX.tap(); } return; }
      guests = guests.filter(x=>x!==g);
      const p = PBY[g.want];
      let earn = Math.round(p.price * (fever()?1.5:1));
      if(s.deco.music && Math.random()<.2) earn += Math.ceil(p.price*.3);
      if(s.petOn && Math.random()<.15) earn += 3;
      s.money += earn; s.total += earn; s.served++;
      if(g.reg){ s.reg[g.reg] = (s.reg[g.reg]||0)+1;
        const r = REGULARS.find(x=>x.id===g.reg);
        if(s.reg[g.reg]>=r.goal && !s.regDone[r.id]){ s.regDone[r.id]=1; s.money+=r.reward; s.total+=r.reward;
          ctx.toast(`⭐ 熟客任務完成：${r.n}！獎勵 $${r.reward}`); SFX.level && SFX.level(); ctx.burst && ctx.burst(); } }
      // 收集字母 → 狂熱模式
      if(!fever() && Math.random() < (s.deco.neon?.13:.08)){
        const missing = LETTERS.filter(l=>!s.letters.includes(l));
        if(missing.length){ const l = missing[Math.floor(Math.random()*missing.length)]; s.letters.push(l);
          if(s.letters.length>=4){ s.letters=[]; s.feverUntil=Date.now()+45000; ctx.toast("🔥 MEOW 集滿！狂熱模式 45 秒：客人變多、售價 1.5 倍！"); SFX.level && SFX.level(); ctx.burst && ctx.burst(); }
          else ctx.toast(`✨ 客人留下字母 ${l}（${s.letters.join("")}）集滿 MEOW 開狂熱！`); } }
      checkCoinReward(); mark();
      SFX.coin ? SFX.coin() : (SFX.select && SFX.select());
      floatTxt("+$"+earn, 40+Math.random()*40);
      paint();
    }


    // ----------自由布置模式 ----------
    const layoutChanged = () => { s.layoutRev = Date.now(); dirty = true; save(true); };
    const hasCounter = () => s.layout.some(i=>i.type==="counter");
    const hasShelf = () => s.layout.some(i=>SHELF_TYPES.includes(i.type));
    const readyOpen = () => hasCounter() && hasShelf();
    async function resetStore(){
      if(!confirm("確定要重置商店嗎？\n\n布置、等級、金錢、庫存、店員、裝飾、熟客任務與營收進度都會清空，回到空店面初始狀態（開店基金 $3,000）。\n\n這個動作不能復原。")) return;
      const now = Date.now(), adminRev = s.adminRev || 0;
      guests = []; selId = null; mode = "arrange"; tab = "arrange";
      s = norm(null); // 空店面初始狀態：無布置、未開店、Lv1、開店基金 $3,000
      s.resetRev = now; s.layoutRev = now; s.adminRev = adminRev; s.lastAt = now;
      dirty = true; paintLayout(); paint();
      await save(true);
      SFX.level && SFX.level();
      ctx.toast("↺ 商店已重置，回到空店面，重新布置吧！", 4200);
    }
    function setMode(m){
      if(m==="open" && !readyOpen()){ ctx.toast(!hasCounter() ? "先布置收銀台才能開店 🧾" : "先布置至少一座貨架才能開店 🛒", 3600); SFX.tap && SFX.tap(); return; }
      mode = m; selId = null;
      if(m==="arrange"){ tab = "arrange"; ctx.toast("🛋️ 布置模式：從目錄放置收銀台、貨架，再拖曳到喜歡的位置", 3600); }
      else { tab = "shop"; s.opened = true; s.paused = false; layoutChanged(); ctx.toast("🏪 布置完成，開店營業！"); }
      paintLayout(); paint();
    }
    function togglePause(){
      if(!s.opened || !readyOpen()){ ctx.toast("先布置收銀台和貨架、開店後才能暫停營業 🏪"); return; }
      s.paused = !s.paused;
      if(s.paused){ clearGuests(); ctx.toast("⏸ 暫停營業：客人已離開，可以慢慢布置", 3800); }
      else ctx.toast("▶ 恢復營業！客人要來囉 🏪", 3200);
      SFX.tap && SFX.tap(); mark(); save(true); paintLayout(); paint();
    }
    // ----------3D 場景（Store3D：辦公室原碼相機/牆面/家具，貓用像素貓 billboard）----------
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
        .concat(STAFF_DEFS.filter(d=>s.staffHire[d.id]).map(d=>({ key:"staff-"+d.id, cat:d.cat, name:d.n, hat:null, outfit:null })));
      const rad = counter ? (counter.r||0)*Math.PI/180 : 0;
      const cx = counter ? counter.x : 50, cy = counter ? counter.y : 72;
      const behind = counter ? 0.72 : 0; // 收銀台後方距離（world 單位）
      crew.forEach((c,i)=>{
        const off = (i - (crew.length-1)/2) * 2.2; // 沿收銀台橫向排一排（world 單位）
        const wx = Math.cos(rad)*off + Math.sin(rad)*behind;
        const wz = Math.sin(rad)*off - Math.cos(rad)*behind;
        cats.push({ key:c.key, svg:sprite(c.cat,"wave",{hat:c.hat,outfit:c.outfit}),
          x:Math.min(94,Math.max(6, cx + wx/ROOM_W[s.lv-1]*100 )), y:Math.min(94,Math.max(8, cy + wz/ROOM_D[s.lv-1]*100 )),
          size:1.85, always:true, clerk:true, order:i,
          bubble: i===0 ? (s.paused ? "暫停營業中 ⏸" : "歡迎光臨！") : null, name:c.name });
      });
      const shelfF = s.layout.filter(i=>SHELF_TYPES.includes(i.type));
      const sp = storePet();
      if(s.petOn && sp){ const rug = s.layout.find(i=>i.type==="rug");
        // 駐店寵物隨意走動：地毯是出發/休息點，3D 層自己挑目的地走來走去、停留趴下（走動姿勢與休息姿勢分開給）
        cats.push({ key:"pet", svg:sprite(sp.color,"loaf"), svgWalk:sprite(sp.color,"happy"), wander:true,
          x:rug?rug.x:46, y:rug?rug.y:84, size:1.25, name:sp.name }); }
      (s.paused ? [] : guests).forEach((g,i)=>{ // 暫停營業不顯示客人
        const f = shelfF.length ? shelfF[i%shelfF.length] : null;
        let x = f ? Math.min(84,Math.max(6,f.x-8)) : 30, y = f ? Math.min(88,f.y+11) : 56;
        if((g.stage==="queue"||g.stage==="walk") && counter){ const qi = guests.filter(z=>z.stage==="queue"||z.stage==="walk").indexOf(g);
          x = Math.min(88,Math.max(6,counter.x-11-qi*7)); y = Math.min(90,counter.y+8); }
        if(g.stage==="leave"){ x = 34; y = 96; }
        cats.push({ key:"guest"+g.id, svg:sprite(g.cat, g.sad?"angry":"happy"), x, y, size:1.7,
          bubble:g.sad?"💢":PBY[g.want].e+(g.stage==="pick"?"？":g.stage==="walk"?"…":""), name:g.name||null,
          enter:true, leave:g.stage==="leave" });
      });
      return cats;
    }
    function push3D(){ if(store3d && s) store3d.update({ mode, selId, lv:s.lv, layout:s.layout, cats:catsFor3D() }); }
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
      const fail = () => { if(!alive || !$("#st3dMount")) return;
        box.innerHTML = `<div class="st3dErr"><div>😿 3D 店面載入失敗<br><small>網路不穩或瀏覽器不支援 WebGL</small></div><button id="st3dRetry">再試一次</button></div>`;
        const rb = $("#st3dRetry"); if(rb) rb.addEventListener("click", mount3D); };
      if(!window.Store3D){ fail(); return; }
      window.Store3D.mount(box, {
        onCameraMove(){ positionShelfTags(); }, // 貨架標籤貼著貨架，跟相機投影移動
        onSelect(id){ selId = id; paintLayout(); paintTab(); },
        onDrag(id, x, y, phase){ const item = s.layout.find(i=>i.id===id); if(!item) return;
          item.x = x; item.y = y; selId = id;
          if(phase==="end"){ layoutChanged(); paintLayout(); paintTab(); } else push3D(); },
        onTap(type){ if(mode!=="open") return;
          if(type==="counter"){ checkout(false); return; }
          const ids = (SHELF_PROD[type]||[]).filter(id=>PBY[id].lv<=s.lv);
          const pick = ids.find(id=>s.storage[id]>0 && s.shelf[id]<capOf(s)) || ids[0];
          if(pick) restock(pick); }
      }).then(api=>{ if(!alive){ api.unmount(); return; }
        store3d = api; loading.remove(); push3D(); paint();
      }).catch(fail);
    }
    function editSel(fn){ const i = s.layout.find(x=>x.id===selId); if(!i){ ctx.toast("先點選一件家具 🐾"); return; } fn(i); layoutChanged(); paintLayout(); paintTab(); }

    // ----------畫面 ----------
    function paintGuests(){ push3D(); }
    const SHELF_PROD = { shelf:["onigiri","fishcan"], fridge:["milk","drink"], bakery:["bread","cake"], ice:["pudding"], coffee:["coffee"] };
    let shelfTagSig = "";
    function paintShelfTags(){
      const box = $("#stShelves"); if(!box || !s) return;
      if(mode==="arrange"){ box.innerHTML = ""; shelfTagSig = ""; return; }
      // 內容沒變就不重建 DOM（每 900ms tick 重建會讓補貨鍵在手指下消失）
      const sig = [s.lv, s.layout.filter(i=>SHELF_TYPES.includes(i.type)).map(i=>i.type+i.x+","+i.y).join(";"),
        PROD.map(p=>s.shelf[p.id]+"/"+s.storage[p.id]+"/"+s.orders.filter(o=>o.id===p.id).reduce((a,o)=>a+o.n,0)).join(",")].join("|");
      if(sig === shelfTagSig && box.querySelector(".stShelfTag")){ positionShelfTags(); return; }
      shelfTagSig = sig;
      // 每座貨架家具上方一張標籤：商品剩餘量，補貨按鈕就在剩餘量旁邊（同類型多座只標第一座，避免重疊）
      const seenType = {}, tags = [];
      s.layout.filter(i=>SHELF_TYPES.includes(i.type)).forEach(i=>{
        if(seenType[i.type]) return; seenType[i.type] = 1;
        const ids = (SHELF_PROD[i.type]||[]).filter(id=>PBY[id].lv<=s.lv);
        if(!ids.length) return;
        const cap = capOf(s), anyEmpty = ids.some(id=>s.shelf[id]===0);
        const rows = ids.map(id=>{ const p = PBY[id], n = s.shelf[id];
          const coming = s.orders.filter(o=>o.id===id).reduce((a,o)=>a+o.n,0);
          return `<div class="stTagRow"><span>${p.e} ${p.n}</span><span class="cnt ${n===0?"low":""}">剩 ${n}/${cap}</span>${s.storage[id]?`<span class="wh">倉${s.storage[id]}</span>`:""}${coming?`<span class="arr">🚚${coming}</span>`:""}<button data-restock="${id}" class="${s.storage[id]&&n<cap?"":"dim"}">補貨</button></div>`;
        }).join("");
        const TAG_H = { shelf:2.32, fridge:2.55, bakery:1.5, ice:1.18, coffee:1.8 }; // 貼著各家具頂部
        tags.push(`<div class="stShelfTag ${anyEmpty?"empty":""}" data-tag-x="${i.x}" data-tag-y="${i.y}" data-tag-h="${TAG_H[i.type]||2}">${rows}</div>`);
      });
      box.innerHTML = tags.join("");
      box.querySelectorAll("[data-restock]").forEach(b=>b.addEventListener("click", e=>{ e.stopPropagation(); restock(b.dataset.restock); }));
      positionShelfTags();
    }
    function positionShelfTags(){
      const box = $("#stShelves"), sc = $("#stScene");
      if(!box || !sc || !store3d) return;
      const W = sc.clientWidth, H = sc.clientHeight; if(!W || !H) return;
      const placed = [];
      box.querySelectorAll(".stShelfTag").forEach(tag=>{
        const pt = store3d.project(+tag.dataset.tagX, +tag.dataset.tagY, +tag.dataset.tagH || 2); // 貼著貨架頂部
        if(!pt || pt.behind){ tag.style.display = "none"; return; }
        tag.style.display = "";
        const w = tag.offsetWidth, h = tag.offsetHeight;
        let x = Math.min(W-w/2-4, Math.max(w/2+4, pt.x/100*W));
        let y = Math.min(H-46, Math.max(h+54, pt.y/100*H)); // y=標籤底部（translate -100%），避開上方按鈕與下方視角鍵
        // 不重疊：和已放標籤相撞就往下挪（挪不下再往上）
        for(let k=0;k<8;k++){
          const hit = placed.find(r=>Math.abs(r.x-x)<(r.w+w)/2+4 && y-h<r.y && r.y-r.h<y);
          if(!hit) break;
          y = hit.y + h + 4;
          if(y > H-46){ y = Math.max(h+54, hit.y-hit.h-4); break; }
        }
        placed.push({x,y,w,h});
        tag.style.left = x+"px"; tag.style.top = y+"px";
      });
    }
    function paint(){
      if(!s || !$("#stScene")) return;
      $("#stScene").classList.toggle("paused", !!s.paused);
      $("#stMoney").textContent = s.money.toLocaleString();
      $("#stLvN").textContent = s.lv;
      $("#stGem").textContent = s.served;
      $("#stRev").textContent = "今日營收 $" + s.total.toLocaleString();
      $("#stFeverPill").innerHTML = `<span>${fever()?"🔥狂熱 "+Math.ceil((s.feverUntil-Date.now())/1000)+"s":"狂熱"}</span>` + LETTERS.map(l=>`<span class="lt ${s.letters.includes(l)||fever()?"on":""}">${l}</span>`).join("");
      const expIn = s.served % 100, expNeed = 100 - expIn; // 經驗條每 100 位客人一輪，顯示還需多少
      $("#stExpBar").style.width = expIn + "%";
      $("#stExpTxt").textContent = `經驗 ${expIn}/100・還需 ${expNeed} 位客人`;
      if(mode==="arrange"){ paintShelfTags(); paintTab(); return; }
      paintShelfTags();
      paintGuests(); paintTab();
    }
    function restock(id){
      const p = PBY[id], cap = capOf(s);
      if(s.storage[id]<=0){ ctx.toast(`${p.e} 倉庫沒有${p.n}，先去「訂貨」`); SFX.tap && SFX.tap(); tab="order"; paint(); return; }
      if(s.shelf[id]>=cap){ ctx.toast("貨架滿了"); return; }
      const mv = Math.min(s.storage[id], cap-s.shelf[id]); s.storage[id]-=mv; s.shelf[id]+=mv;
      SFX.place ? SFX.place() : SFX.select(); dirty = true; save(true); paint(); // 補貨立即同步給小窩其他人
    }
    function paintTab(){
      el.querySelectorAll(".stNav button").forEach(b=>b.classList.toggle("on", b.dataset.tab===(mode==="arrange"?"arrange":tab)));
      const box = $("#stTab"); if(!box) return;
      if(mode==="arrange"){
        const sel = s.layout.find(i=>i.id===selId);
        box.innerHTML = `<div class="stHint">🏗️ 空店面布置：先放收銀台和貨架，拖曳到喜歡的位置，布置好按「開店營業」。<br>${hasCounter()?"✅":"⬜"} 收銀台　${hasShelf()?"✅":"⬜"} 貨架（至少一座）　${readyOpen()?"✅ 可以開店了！":""}</div>`
          + (sel ? `<div class="stEditBar"><button data-ed="rotL">⟲ 左轉</button><button data-ed="rotR">⟳ 右轉</button>
              <button data-ed="dup">⧉ 複製</button>
              <button data-ed="del" class="danger">🗑 移除${FBY[sel.type].cost?` +$${FBY[sel.type].cost}`:""}</button></div>
              <div class="stHint">已選：${FBY[sel.type].n}（${Math.round(sel.x)}%, ${Math.round(sel.y)}%・${sel.r}°）</div>`
            : `<div class="stHint">點一件家具開始編輯，或從下面新增 👇（目前 ${s.layout.length}/${furnCapOf(s)} 件・店面 Lv${s.lv}）</div>`)
          + `<div class="stPal">${FURN.filter(f=>f.type!=="counter"||!hasCounter()).map(f=>
              `<button data-add="${f.type}" ${s.money<f.cost||s.layout.length>=furnCapOf(s)?"disabled":""}>${furnSvg(f.type)}${f.n}<small>$${f.cost.toLocaleString()}</small></button>`).join("")}</div>
             <div class="stEditBar"><button data-ed="clear" class="danger">🧹 清空店面（全額退款）</button>
             <button data-ed="done" class="main" ${readyOpen()?"":"disabled style=\"opacity:.45\""}>🏪 布置完成，開店營業</button></div>
             <div class="stEditBar"><button data-ed="resetStore" class="danger">↺ 重置商店（清空布置與進度，回到空店面）</button></div>`;
        box.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click", ()=>{
          const f = FBY[b.dataset.add];
          if(s.layout.length>=furnCapOf(s)){ ctx.toast("家具太多了，先移除一些"); return; }
          if(s.money<f.cost){ ctx.toast("錢不夠買這個 🥺"); return; }
          s.money -= f.cost;
          const item = { id:furnId(), type:f.type, x:38+Math.random()*24, y:48+Math.random()*20, r:0, sc:1, z:Math.max(0,...s.layout.map(i=>i.z))+1 };
          s.layout.push(item); selId = item.id;
          SFX.place ? SFX.place() : SFX.select(); layoutChanged(); paintLayout(); paint();
        }));
        box.querySelectorAll("[data-ed]").forEach(b=>b.addEventListener("click", ()=>{
          const k = b.dataset.ed;
          if(k==="done"){ setMode("open"); return; }
          if(k==="resetStore"){ resetStore(); return; }
          if(k==="reset"||k==="clear"){ const refund = s.layout.reduce((a,i)=>a+FBY[i.type].cost,0);
            s.layout = []; s.opened = false; s.money += refund; selId = null;
            layoutChanged(); paintLayout(); paint(); ctx.toast(`🧹 店面清空了，退款 $${refund}，重新布置吧`); return; }
          editSel(i=>{
            if(k==="rotL") i.r = (i.r+345)%360;
            else if(k==="rotR") i.r = (i.r+15)%360;
            else if(k==="dup"){ const f = FBY[i.type];
              if(i.type==="counter"){ ctx.toast("櫃檯只能有一座，可以拖曳搬位置"); return; }
              if(s.layout.length>=furnCapOf(s) || s.money<f.cost){ ctx.toast(s.money<f.cost?"錢不夠複製 🥺":"家具太多了"); return; }
              s.money -= f.cost;
              const c = { ...i, id:furnId(), x:Math.min(92,i.x+7), y:Math.min(94,i.y+5), z:Math.max(0,...s.layout.map(x=>x.z))+1 };
              s.layout.push(c); selId = c.id; }
            else if(k==="del"){ s.money += FBY[i.type].cost; s.layout = s.layout.filter(x=>x.id!==i.id); selId = null; if(!readyOpen()) s.opened = false; }
          });
          SFX.tap && SFX.tap();
        }));
        return;
      }
      if(tab==="order"){
        box.innerHTML = `<div class="stHint">訂貨後貨車約 12 秒送到倉庫，再點貨架上的補貨鍵上架（雇用小雪會自動上架）</div>` + unlocked(s).map(p=>
          `<div class="stRow"><span class="e">${p.e}</span><div class="grow"><b>${p.n}</b><small>進價 $${p.cost}・售價 $${p.price}・倉庫 ${s.storage[p.id]}・貨架 ${s.shelf[p.id]}/${capOf(s)}</small></div>
           <button class="sub" data-order="${p.id}:10">訂10 $${p.cost*10}</button><button data-order="${p.id}:30">訂30 $${p.cost*30}</button></div>`).join("")
          + PROD.filter(p=>p.lv>s.lv).map(p=>`<div class="stRow" style="opacity:.55"><span class="e">🔒</span><div class="grow"><b>${p.n}</b><small>店面 Lv${p.lv} 解鎖</small></div></div>`).join("");
        box.querySelectorAll("[data-order]").forEach(b=>b.addEventListener("click", ()=>{
          const [id,n] = b.dataset.order.split(":"); const p = PBY[id], cost = p.cost*(+n);
          if(s.money<cost){ ctx.toast("錢不夠訂貨 🥺 先賣東西賺錢"); return; }
          s.money-=cost; s.orders.push({ oid:"o"+Date.now().toString(36)+Math.random().toString(36).slice(2,7), id, n:+n, at:Date.now()+12000 }); SFX.select(); dirty = true; save(true); paint(); // 訂貨立即同步
          ctx.toast(`📦 已訂 ${p.n} ×${n}，貨車出發！`); }));
      } else if(tab==="up"){
        const expCost = s.lv<5 ? EXPAND[s.lv] : null;
        box.innerHTML =
          `<div class="stRow"><span class="e">🏪</span><div class="grow"><b>擴充店面 Lv${s.lv}${s.lv<5?" → Lv"+(s.lv+1):"（最大）"}</b><small>${s.lv<5?`店鋪空間變大、家具上限 ${furnCapOf(s)}→${[3,5,8,11,15][s.lv]} 件、解鎖新商品、客人更多`:"已經是旗艦店了"}</small></div>${expCost?`<button data-up="expand" ${s.money<expCost?"disabled":""}>$${expCost.toLocaleString()}</button>`:""}</div>`
          + STAFF_DEFS.map(d=>`<div class="stRow"><span class="e" style="width:38px">${sprite(d.cat,"happy")}</span><div class="grow"><b>店員 ${d.n}</b><small>${s.staffHire[d.id]?"已雇用："+d.desc:d.desc}</small></div>${s.staffHire[d.id]?"✅ 已雇用":`<button data-up="staff:${d.id}" ${s.money<d.cost?"disabled":""}>雇用 $${d.cost.toLocaleString()}</button>`}</div>`).join("")
          + DECO.map(d=>`<div class="stRow"><span class="e">${d.e}</span><div class="grow"><b>${d.n}</b><small>${d.desc}</small></div>${s.deco[d.id]?"✅":`<button data-up="deco:${d.id}" ${s.money<d.cost?"disabled":""}>$${d.cost.toLocaleString()}</button>`}</div>`).join("")
          + `<div class="stRow"><span class="e">🐾</span><div class="grow"><b>寵物駐店</b><small>${storePet()?`讓 ${esc(storePet().name)} 在店裡走來走去招呼客人，客人更多、還有小費`:"先去養貓領養一隻貓"}</small></div><button class="sub" data-up="pet" ${storePet()?"":"disabled"}>${s.petOn?"駐店中・關閉":"開啟駐店"}</button></div>`;
        box.querySelectorAll("[data-up]").forEach(b=>b.addEventListener("click", ()=>{
          const k = b.dataset.up;
          if(k==="expand"){ const c = EXPAND[s.lv]; if(s.money<c) return; s.money-=c; s.lv++; ctx.toast(`🎉 店面擴充到 Lv${s.lv}！空間變大了，新商品解鎖`, 4200); }
          else if(k.startsWith("staff:")){ const d = STAFF_DEFS.find(x=>x.id===k.slice(6)); if(!d || s.staffHire[d.id] || s.money<d.cost) return;
            s.money-=d.cost; s.staffHire[d.id]=true; s.staff=(s.staffHire.snow?1:0)+(s.staffHire.flower?1:0);
            ctx.toast(`🐱 ${d.n} 來上班了！${d.desc}`, 4200); }
          else if(k==="pet"){ s.petOn = !s.petOn;
            if(s.petOn && petCat) s.petCat = { name:petCat.name, color:petCat.color, born:petCat.born||0 }; // 快照進共用存檔，多人同一隻
            s.petRev = Date.now(); dirty = true; save(true); // 立即存檔同步，不等節流
            ctx.toast(s.petOn ? `🐾 ${storePet()?storePet().name:"寵物"} 來駐店了！` : "🐾 駐店寵物休息去了"); }
          else if(k.startsWith("deco:")){ const d = DECO.find(x=>x.id===k.slice(5)); if(s.money<d.cost) return; s.money-=d.cost; s.deco[d.id]=1; ctx.toast(`${d.e} ${d.n} 裝好了！`); }
          SFX.level && SFX.level(); ctx.burst && ctx.burst(); dirty = true; save(true); paint(); })); // 擴店/雇用/裝飾/駐店立即同步
      } else if(tab==="reg"){
        box.innerHTML = `<div class="stHint">熟客會指定買喜歡的東西，服務滿次數拿獎勵 ⭐</div>` + REGULARS.map(r=>{
          const done = s.regDone[r.id], n = Math.min(s.reg[r.id]||0, r.goal), locked = PBY[r.want].lv>s.lv;
          return `<div class="stRow"><span class="e" style="width:38px">${sprite(r.cat,"happy")}</span><div class="grow"><b>${r.n}</b><small>${locked?`店面 Lv${PBY[r.want].lv} 後才會來`:`想買 ${PBY[r.want].e} ${PBY[r.want].n}・${n}/${r.goal} 次・獎勵 $${r.reward}`}</small></div>${done?"✅ 完成":locked?"🔒":""}</div>`;
        }).join("") + `<div class="stHint">累計營收 $${s.total.toLocaleString()}・每服務 20 位客人獎勵 10 貓幣（每日上限 100）</div>`;
      } else { // 圖鑑：商品／熟客／店員／裝飾／家具／MEOW 字母收集進度
        const prodGot = PROD.filter(p=>p.lv<=s.lv).length;
        const regGot = REGULARS.filter(r=>(s.reg[r.id]||0)>0 || s.regDone[r.id]).length;
        const staffGot = STAFF_DEFS.filter(d=>s.staffHire[d.id]).length;
        const decoGot = DECO.filter(d=>s.deco[d.id]).length;
        const furnGot = FURN.filter(f=>s.layout.some(i=>i.type===f.type)).length;
        const letterGot = LETTERS.filter(l=>s.letters.includes(l)).length;
        const got = prodGot+regGot+staffGot+decoGot+furnGot+letterGot, all = PROD.length+REGULARS.length+STAFF_DEFS.length+DECO.length+FURN.length+LETTERS.length;
        const card = (e,n,sub,lock)=>`<div class="stDexCard${lock?" lock":""}"><span class="de">${e}</span><b>${n}</b><small>${sub}</small></div>`;
        box.innerHTML =
          `<div class="stDexHd">📖 圖鑑收集 ${got}/${all}</div><div class="stDexBar"><i style="width:${Math.round(got/all*100)}%"></i><span>${Math.round(got/all*100)}%</span></div>`
          + `<div class="stDexHd">🛒 商品 ${prodGot}/${PROD.length}</div><div class="stDexGrid">`
          + PROD.map(p=>p.lv<=s.lv ? card(p.e,p.n,`售價 $${p.price}<br>貨架 ${s.shelf[p.id]}・倉庫 ${s.storage[p.id]}`) : card("🔒",p.n,`店面 Lv${p.lv} 解鎖`,1)).join("") + `</div>`
          + `<div class="stDexHd">🐱 熟客 ${regGot}/${REGULARS.length}</div><div class="stDexGrid">`
          + REGULARS.map(r=>{ const n=Math.min(s.reg[r.id]||0,r.goal), met=n>0||s.regDone[r.id];
              return card(sprite(r.cat,"happy"), met?r.n:"？？？", s.regDone[r.id]?"✅ 已完成":met?`想買 ${PBY[r.want].e} ${PBY[r.want].n}<br>${n}/${r.goal} 次`:(PBY[r.want].lv>s.lv?`店面 Lv${PBY[r.want].lv} 後出現`:"還沒遇見"), !met); }).join("") + `</div>`
          + `<div class="stDexHd">🧑‍🍳 店員 ${staffGot}/${STAFF_DEFS.length}</div><div class="stDexGrid">`
          + STAFF_DEFS.map(d=>card(sprite(d.cat,"happy"),d.n,s.staffHire[d.id]?"✅ 已雇用":`雇用 $${d.cost.toLocaleString()}`,!s.staffHire[d.id])).join("") + `</div>`
          + `<div class="stDexHd">✨ 裝飾 ${decoGot}/${DECO.length}</div><div class="stDexGrid">`
          + DECO.map(d=>card(d.e,d.n,s.deco[d.id]?"✅ 已裝好":`$${d.cost.toLocaleString()}`,!s.deco[d.id])).join("") + `</div>`
          + `<div class="stDexHd">🛋️ 家具 ${furnGot}/${FURN.length}</div><div class="stDexGrid">`
          + FURN.map(f=>{ const n=s.layout.filter(i=>i.type===f.type).length;
              return card(furnSvg(f.type),f.n,n?`✅ 已布置 ×${n}`:`$${f.cost.toLocaleString()}`,!n); }).join("") + `</div>`
          + `<div class="stDexHd">🔥 MEOW 字母 ${letterGot}/${LETTERS.length}</div><div class="stDexGrid">`
          + LETTERS.map(l=>card(l,"字母 "+l,s.letters.includes(l)?"✅ 已收集":"客人結帳時掉落",!s.letters.includes(l))).join("") + `</div>`
          + `<div class="stHint">點貨架標籤的補貨鍵把倉庫的貨上架・客人走到收銀檯前點櫃檯結帳・集滿 MEOW 開狂熱模式 🔥</div>`;
      }
    }
    function shell(){
      const nav = [["order","箱","訂貨","#f58c46"],["arrange","家","布置","#46beaf"],["up","貓","店員","#5aa5eb"],["reg","星","任務","#a582eb"],["shop","書","圖鑑","#f06e96"]];
      el.innerHTML = `<div class="box" style="padding:8px"><div class="stWrap">
        <div class="stHud"><div class="stLv">Lv<b id="stLvN">${s.lv}</b></div>
          <div class="stTitle"><b>喵喵便利商店</b><div class="stExp"><i id="stExpBar"></i><span id="stExpTxt"></span></div></div>
          <div class="stPill" title="金錢：店裡的錢"><span class="ic">$</span><span class="meta"><span class="lab">金錢</span><span class="val" id="stMoney">0</span></span></div>
          <div class="stPill" title="累計客人：累計已服務客人數"><span class="ic gem">◆</span><span class="meta"><span class="lab">累計客人</span><span class="val" id="stGem">0</span></span></div>
        </div>
        <div class="stScene2 st3d" id="stScene"><div id="st3dMount"></div>
          <div class="stFeverPill" id="stFeverPill"></div>
          <div class="stRev" id="stRev"></div>
          <button class="stPauseBtn" id="stPauseBtn">⏸ 暫停營業</button>
          <div class="stPausedSign" id="stPausedSign" style="display:none">⏸ 暫停營業中</div>
          <div class="stEmpty" id="stEmpty" style="display:${s.layout.length?"none":""}">🏗️ 空店面<br>從下方目錄放置<br>收銀台・貨架・冷藏櫃…</div>
          <div id="stShelves"></div>
          <div class="stCamBtns"><button id="stCamReset">⟲ 重置視角</button><button disabled style="opacity:.85">拖曳旋轉・雙指縮放平移</button></div>
        </div>
        <div class="stNav">${nav.map(n=>`<button data-tab="${n[0]}"><span class="nic" style="background:${n[3]}">${n[1]}</span>${n[2]}</button>`).join("")}</div>
      </div>
      <div id="stTab" style="margin-top:8px"></div></div>`;
      el.querySelectorAll(".stNav button").forEach(b=>b.addEventListener("click", ()=>{
        SFX.tap && SFX.tap();
        if(b.dataset.tab==="arrange"){ if(mode!=="arrange") setMode("arrange"); return; }
        if(mode==="arrange") setMode("open");
        tab=b.dataset.tab; paint(); }));
      $("#stCamReset").addEventListener("click", ()=>{ if(store3d) store3d.resetView(); });
      $("#stPauseBtn").addEventListener("click", togglePause);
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
      base = clone(s); // 共用存檔基準：之後所有改動都以差異合併同步
      if(wasAbsurd){ offlineMsg = `🛠️ 偵測到異常存檔，已自動修正：金錢 $${s.money.toLocaleString()}、累計營收 $${s.total.toLocaleString()}，布置與進度保留`;
        repairedToast = true; dirty = true; save(true); }
      if(s.petOn && !s.petCat && petCat){ s.petCat = { name:petCat.name, color:petCat.color, born:petCat.born||0 }; s.petRev = Math.max(s.petRev, Date.now()); dirty = true; save(true); } // 舊存檔補快照，讓其他人也看到同一隻
      // 離線營收：最高算 4 小時、金額下修，貨架有貨才賣得動（掛 24 小時也不會暴富）。
      // 兩個人同時開店只領一次：先用 lastAt 搶 claim，搶到的人才結算，避免重複入帳不一致。
      const away = Date.now() - (s.lastAt||Date.now());
      if(st && !wasAbsurd && !s.paused && away > 10*60e3){
        const hours = Math.min(4, away/3600e3);
        const stockRatio = unlocked(s).filter(p=>s.shelf[p.id]>0).length / Math.max(1, unlocked(s).length);
        const rate = ((s.staffHire.flower?60:0) + (s.staffHire.snow?25:0) + s.lv*12) * stockRatio * (s.petOn?1.15:1);
        const earn = Math.floor(rate*hours);
        if(earn>0){
          const fromAt = s.lastAt;
          let claimed = null;
          try{ claimed = await ctx.update("store", cur0 => { const cur = norm(cur0 ? clone(cur0) : null);
            if(cur.lastAt !== fromAt) return undefined; // 對方已經先開店結算了
            cur.lastAt = Date.now(); cur.rev = Math.max(Date.now(), (cur.rev||0)+1); cur.owner = me(); rememberOwn(cur.rev); return cur; }); }catch(e){}
          if(claimed){ s = norm(clone(claimed)); base = clone(s);
            s.money+=earn; s.total+=earn; offlineMsg = `🌙 你不在的時候，店裡賣了 $${earn}！`;
            unlocked(s).forEach(p=>{ s.shelf[p.id] = Math.max(0, s.shelf[p.id]-Math.floor(hours*3)); });
            dirty = true; save(true); }
        }
      }
      if(!alive) return;
      if(!s.opened || !readyOpen()){ mode = "arrange"; tab = "arrange"; }
      shell();
      if(offlineMsg) setTimeout(()=>ctx.toast(offlineMsg, 4200), 600);
      setTimeout(()=>ctx.toast(s.paused ? "⏸ 暫停營業中，按「恢復營業」客人就會來" : s.opened ? "🏪 營業中！客人來了點收銀台結帳" : "🏗️ 這是空店面，先布置收銀台和貨架再開店", 4200), 600);
      timer = setInterval(tick, 900);
      (function loop(){ if(!alive) return; spawnGuest(); setTimeout(loop, spawnMs()*(0.7+Math.random()*0.6)); })();
    }
    // 🔒 密碼鎖：每次進入都要輸入正確密碼才載入店面（不記住解鎖，避免看起來像沒鎖）
    try{ sessionStorage.removeItem("mw_store_unlock"); }catch(e){}
    {
      { let st = document.getElementById("stCss"); if(!st){ st = document.createElement("style"); st.id = "stCss"; document.head.appendChild(st); } st.textContent = CSS; }
      el.innerHTML = `<div class="box stLock"><div class="cat">${sprite("orange","loaf")}</div>
        <h3>🔒 喵喵便利商店</h3><p style="color:#9a7a84">這間店還在準備中，輸入密碼才能進去查看</p>
        <input id="stPw" type="password" placeholder="輸入密碼" autocomplete="off">
        <div class="err" id="stPwErr"></div><button id="stPwGo">開門進店 🏪</button></div>`;
      const tryPw = async () => { const v = el.querySelector("#stPw").value;
        if(await sha256(v) === LOCK_HASH){ SFX.level && SFX.level(); startGame(); }
        else { el.querySelector("#stPwErr").textContent = "密碼不對喔 🐾"; SFX.tap && SFX.tap(); } };
      el.querySelector("#stPwGo").addEventListener("click", tryPw);
      el.querySelector("#stPw").addEventListener("keydown", e=>{ if(e.key==="Enter") tryPw(); });
    }
    const unP = ctx.onPresence ? ctx.onPresence(()=>{ if(alive && s) push3D(); }) : null; // 成員上下線即時更新櫃檯前店員
    function handleRemote(st){
      if(!alive || !st || !s || !base) return;
      const rawAbsurd = absurdStore(st);
      const ns = norm(clone(st)); // 對方舊版送來的暴增版本在這裡就被合理化，不會進畫面也不會再被疊加
      if(ns.owner === me() && ownRevs.has(ns.rev)) return; // 自己剛存出去的回音：save() 結尾會更新 base，這裡再合併就會重複加差異
      if(saving){ if(!pendingRemote || ns.rev >= (pendingRemote.rev||0)) pendingRemote = clone(st); return; } // 存檔中先排隊，存完再處理
      const newer = ns.rev > (base.rev||0) || ns.adminRev > (base.adminRev||0) || ns.resetRev > (base.resetRev||0)
        || ns.layoutRev > (base.layoutRev||0) || ns.petRev > (base.petRev||0);
      if(!newer) return; // 舊版本（包含修正前暴增版本的回音），不處理，避免把 base 倒退回去
      const sig2 = o => { const c = clone(o); delete c.rev; delete c.lastAt; delete c.owner; return JSON.stringify(c); };
      const authoritative = ns.adminRev > (base.adminRev||0) || ns.resetRev > (base.resetRev||0); // 後台編輯/重置是權威版本
      const hadLocal = !authoritative && (dirty || sig2(s) !== sig2(base));
      const wasPaused = s.paused, wasOpened = s.opened;
      // 對方改了金錢/補貨/訂貨/布置/暫停…全部即時同步進來；我還沒送出的改動以差異保留，不被蓋掉。
      // 後台/重置則整份採用、丟棄我的舊差異，避免重置後又被舊差異把金錢加回去。
      s = hadLocal ? mergeDelta(clone(ns), clone(base), clone(s)) : ns;
      s.rev = ns.rev; base = clone(ns);
      if(s.paused && !wasPaused && guests.length){ clearGuests(); dirty = true; } // 對方暫停營業：我這邊客人也離開
      if(!s.opened || !readyOpen()){ if(mode!=="arrange"){ mode = "arrange"; tab = "arrange"; } }
      else if(!wasOpened && mode==="arrange" && tab==="arrange"){ mode = "open"; tab = "shop"; }
      if($("#stScene")){ paintLayout(); paint(); }
      if(rawAbsurd){ dirty = true; // 把合理化後的版本存回去，覆蓋伺服器上的天文數字
        if(!repairedToast){ repairedToast = true; ctx.toast(`🛠️ 偵測到異常存檔，已自動修正金錢與庫存`, 4200); } }
      if(hadLocal || rawAbsurd || dirty) setTimeout(()=>save(), 400);
    }
    const un = ctx.onState ? ctx.onState("store", handleRemote) : null;
    const unPet = ctx.onState ? ctx.onState("pet", st => { if(!alive || !st) return;
      if(st.cats && st.cats.length){ petCats = st.cats; petCat = st.cats[0]; if(s){ push3D(); if(tab==="up") paintTab(); } } }) : null; // 養貓改名/換貓，駐店顯示跟著更新
    this._stop = () => { alive = false; if(timer) clearInterval(timer); if(un) un(); if(unP) unP(); if(unPet) unPet(); if(store3d){ store3d.unmount(); store3d = null; } save(true); };
  },
  unmount(){ if(this._stop) this._stop(); }
});
})();
