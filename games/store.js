// 遊戲：喵喵便利商店（經營模擬：訂貨→進貨→上架→客人購買→營收擴店）
// 玩法核心參考便利商店經營遊戲，素材全原創；貓用小窩像素貓（自己的貓當店員穿帽子服飾、對方貓與其他貓當客人）。
// 存檔 game="store"（小窩共用一間店）；貓幣獎勵寫進 pet.coins（每日上限）。
(function(){
const PROD = [
  { id:"milk",  n:"鮮奶",     e:"🥛", cost:6,  price:14, lv:1 },
  { id:"bread", n:"菠蘿麵包", e:"🍞", cost:7,  price:16, lv:1 },
  { id:"onigiri",n:"鮭魚飯糰",e:"🍙", cost:9,  price:22, lv:1 },
  { id:"drink", n:"氣泡飲",   e:"🥤", cost:8,  price:20, lv:2 },
  { id:"pudding",n:"布丁",    e:"🍮", cost:11, price:28, lv:2 },
  { id:"fishcan",n:"鮪魚罐罐",e:"🐟", cost:14, price:36, lv:3 },
  { id:"cake",  n:"草莓蛋糕", e:"🍰", cost:18, price:48, lv:4 },
  { id:"coffee",n:"貓掌咖啡", e:"☕", cost:16, price:44, lv:5 },
];
const PBY = Object.fromEntries(PROD.map(p=>[p.id,p]));
const EXPAND = [0, 800, 2500, 6000, 12000];           // 擴店到 Lv2..5 的費用（index=目標lv-1 用 EXPAND[lv]）
const STAFF_COST = [600, 1800, 4500];
const STAFF_CATS = [["white","小雪"],["gray","阿灰"],["calico","花花"]];
const DECO = [
  { id:"sign",  n:"霓虹招牌", e:"🪧", cost:500,  desc:"客人來得更快" },
  { id:"plant", n:"門口盆栽", e:"🪴", cost:900,  desc:"客人耐心變好" },
  { id:"music", n:"店內音樂", e:"🎵", cost:1600, desc:"小費變多" },
  { id:"neon",  n:"彩虹燈條", e:"🌈", cost:3200, desc:"狂熱更常來" },
];
const REGULARS = [
  { id:"r1", n:"奶茶阿姨", cat:"milktea", want:"milk",    goal:5,  reward:300 },
  { id:"r2", n:"飯糰控阿橘",cat:"orange", want:"onigiri", goal:8,  reward:600 },
  { id:"r3", n:"布丁公主", cat:"pink",   want:"pudding", goal:10, reward:1200 },
  { id:"r4", n:"夜貓咖啡控",cat:"black", want:"coffee",  goal:12, reward:2500 },
];
const GUEST_CATS = ["orange","white","calico","black","gray","cow","siamese","tabby","milktea","blue","pink","star","pj"];
const LETTERS = ["M","E","O","W"];
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06"; // 進入密碼的 SHA-256（不明文存放）
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
const dayKey = () => { const d = new Date(); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); };
const clone = o => JSON.parse(JSON.stringify(o));
function norm(st){
  if(!st || typeof st !== "object") st = {};
  const s = Object.assign({ v:1, money:200, total:0, served:0, lv:1, staff:0, petOn:false,
    shelf:{}, storage:{}, orders:[], deco:{}, reg:{}, regDone:{}, letters:[], feverUntil:0,
    lastAt:Date.now(), coinDay:"", coinGot:0, servedMark:0 }, st);
  PROD.forEach(p=>{ s.shelf[p.id] = Math.max(0, Math.floor(s.shelf[p.id]||0)); s.storage[p.id] = Math.max(0, Math.floor(s.storage[p.id]||0)); });
  if(!st.shelf) { s.shelf.milk = 6; s.shelf.bread = 6; s.shelf.onigiri = 6; }   // 新店開張先上架一點
  s.lv = Math.min(5, Math.max(1, s.lv||1)); s.staff = Math.min(3, Math.max(0, s.staff||0));
  s.orders = Array.isArray(s.orders) ? s.orders.filter(o=>o && PBY[o.id]) : [];
  s.letters = Array.isArray(s.letters) ? s.letters.filter(l=>LETTERS.includes(l)) : [];
  return s;
}
const capOf = s => 10 + (s.lv-1)*6;
const unlocked = s => PROD.filter(p=>p.lv<=s.lv);


// 高清插畫風店面背景（原創 SVG：等距貨架、冷藏櫃、麵包櫃、吊燈、反光地板）
function backdrop(){
  const C=["#ef6f9c","#ffd166","#7fc97f","#6ec3df","#b388eb","#f4a261","#e76f51","#2a9d8f"];
  let g="";
  // 牆與地板
  g+=`<rect width="400" height="200" fill="#fbeedd"/><rect y="200" width="400" height="180" fill="#ead9c2"/>`;
  g+=`<rect width="400" height="26" fill="#f6c9d4"/><rect y="26" width="400" height="6" fill="#e88bb0"/>`;
  for(let i=0;i<9;i++) g+=`<path d="M${i*50-40} 380 L${150+i*14} 200" stroke="#cbb59a" stroke-width="2"/>`;
  for(let i=0;i<5;i++) g+=`<path d="M0 ${224+i*36} H400" stroke="#cbb59a" stroke-width="2"/>`;
  g+=`<ellipse cx="200" cy="300" rx="150" ry="46" fill="rgba(255,255,255,.35)"/>`;
  // 後牆飲料架
  g+=`<rect x="128" y="58" width="196" height="118" rx="6" fill="#a9744f"/><rect x="134" y="64" width="184" height="106" fill="#8a5a38"/>`;
  for(let r=0;r<4;r++){ const y=70+r*26;
    for(let i=0;i<14;i++){ const x=140+i*13; g+=`<rect x="${x}" y="${y}" width="9" height="19" rx="3" fill="${C[(i+r*3)%8]}"/><rect x="${x+2}" y="${y-3}" width="5" height="4" fill="#fff3"/>`; }
    g+=`<rect x="134" y="${y+20}" width="184" height="5" fill="#c98d5a"/>`; }
  // 左側零食架（透視）
  g+=`<path d="M6 84 L118 62 L118 196 L6 238 Z" fill="#b07a4f"/><path d="M14 92 L110 74 L110 188 L14 226 Z" fill="#8a5a38"/>`;
  for(let r=0;r<4;r++){ const y0=92+r*32, y1=74+r*28;
    for(let i=0;i<6;i++){ const x=18+i*16, yy=y0+(y1-y0)*i/6;
      g+=`<path d="M${x} ${yy} l13 -3 l0 20 l-13 3 Z" fill="${C[(i+r*2)%8]}"/>`; }
    g+=`<path d="M14 ${y0+24} L110 ${y1+22}" stroke="#c98d5a" stroke-width="5"/>`; }
  // 右側麵包玻璃櫃
  g+=`<rect x="292" y="150" width="102" height="86" rx="8" fill="#b07a4f"/><rect x="298" y="156" width="90" height="52" rx="6" fill="#dff2f7" opacity=".85"/>`;
  for(let r=0;r<2;r++) for(let i=0;i<4;i++) g+=`<ellipse cx="${312+i*22}" cy="${172+r*24}" rx="9" ry="6" fill="${r?"#d98a3d":"#eeb264"}"/><path d="M${306+i*22} ${170+r*24} q6 -5 12 0" stroke="#b06a28" fill="none" stroke-width="2"/>`;
  g+=`<rect x="298" y="212" width="90" height="18" fill="#8a5a38"/>`;
  // 冷藏櫃左下
  g+=`<rect x="10" y="238" width="86" height="104" rx="10" fill="#d7e9ef"/><rect x="18" y="248" width="70" height="84" rx="6" fill="#bfe0ea"/>`;
  for(let r=0;r<3;r++){ for(let i=0;i<5;i++) g+=`<rect x="${24+i*13}" y="${254+r*27}" width="9" height="18" rx="3" fill="${C[(i+r)%8]}"/>`;
    g+=`<rect x="18" y="${274+r*27}" width="70" height="4" fill="#fff" opacity=".7"/>`; }
  g+=`<rect x="84" y="262" width="5" height="34" rx="2" fill="#7fa8b5"/>`;
  // 吊燈
  [70,200,330].forEach(x=>{ g+=`<line x1="${x}" y1="0" x2="${x}" y2="34" stroke="#8a6a55" stroke-width="3"/>
    <path d="M${x-20} 52 L${x} 30 L${x+20} 52 Z" fill="#e8a0a8"/><circle cx="${x}" cy="54" r="7" fill="#ffe6a8"/>
    <ellipse cx="${x}" cy="66" rx="44" ry="20" fill="rgba(255,214,150,.45)"/>`; });
  // 盆栽
  g+=`<rect x="330" y="118" width="24" height="20" rx="4" fill="#c97b5a"/>`+[0,1,2,3,4].map(i=>`<ellipse cx="${334+i*5}" cy="${108-(i%2)*8}" rx="6" ry="11" fill="#57a773" transform="rotate(${-24+i*12} ${334+i*5} 112)"/>`).join("");
  return `<svg class="stBg" viewBox="0 0 400 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g}</svg>`;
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
    if(!document.getElementById("stCss")){ const st = document.createElement("style"); st.id = "stCss"; st.textContent = CSS; document.head.appendChild(st); }
    let s = null, alive = true, tab = "shop", guests = [], gid = 0, timer = null, saveT = 0, dirty = false;
    let myHat = null, myOutfit = null, petCat = null, offlineMsg = "";
    const me = () => ctx.me.uid;
    const $ = q => el.querySelector(q);
    const fever = () => s && s.feverUntil > Date.now();
    const spawnMs = () => Math.max(1800, (5200 - s.lv*450 - (s.deco.sign?700:0) - (s.petOn?600:0)) / (fever()?3:1));
    const patience = () => 26000 + (s.deco.plant?12000:0);

    async function save(now){
      if(!dirty && !now) return; dirty = false;
      const snap = clone(s); snap.lastAt = Date.now();
      try{ const ns = await ctx.update("store", st => { const cur = norm(st); if(cur.total > snap.total && cur.lastAt > snap.lastAt - 4000 && st && st.owner && st.owner !== me()) return undefined; snap.owner = me(); return snap; });
        if(ns) s = norm(clone(ns)); }catch(e){}
    }
    const mark = () => { dirty = true; if(Date.now()-saveT > 6000){ saveT = Date.now(); save(); } };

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
      if(!alive || !s || guests.length >= 6) return;
      const pool = unlocked(s).filter(p=>s.shelf[p.id]>0);
      const reg = REGULARS.find(r=>!s.regDone[r.id] && (s.reg[r.id]||0) < r.goal && PBY[r.want].lv<=s.lv && Math.random()<.16);
      const partner = ctx.partner && ctx.partner();
      let cat, name = "", want;
      if(reg){ cat = reg.cat; name = reg.n; want = PBY[reg.want]; }
      else if(partner && Math.random()<.12){ cat = partner.cat; name = partner.name; want = pool.length?pool[Math.floor(Math.random()*pool.length)]:PROD[0]; }
      else { cat = GUEST_CATS[Math.floor(Math.random()*GUEST_CATS.length)]; want = pool.length?pool[Math.floor(Math.random()*pool.length)]:PROD[0]; }
      guests.push({ id:++gid, cat, name, want:want.id, reg:reg?reg.id:null, stage:"pick", at:Date.now(), pat:patience() });
      paintGuests();
    }
    function tick(){
      if(!alive || !s) return;
      const now = Date.now();
      // 進貨到店
      let arrived = false;
      s.orders = s.orders.filter(o=>{ if(o.at<=now){ s.storage[o.id]+=o.n; arrived = true; return false; } return true; });
      if(arrived){ SFX.select && SFX.select(); ctx.toast("🚚 進貨到店了！點貨架上架"); mark(); }
      // 店員自動上架
      if(s.staff>0) for(let i=0;i<s.staff;i++){ const p = unlocked(s).find(p=>s.storage[p.id]>0 && s.shelf[p.id]<capOf(s));
        if(p){ const mv = Math.min(s.storage[p.id], capOf(s)-s.shelf[p.id], 3); s.storage[p.id]-=mv; s.shelf[p.id]+=mv; mark(); } }
      // 客人挑貨→排隊
      guests.forEach(g=>{
        if(g.stage==="pick" && now-g.at>1600){
          if(s.shelf[g.want]>0){ s.shelf[g.want]--; g.stage="queue"; g.at=now; mark(); }
          else { g.stage="leave"; g.at=now; g.sad=true; }
        }
        if(g.stage==="queue" && now-g.at>g.pat){ g.stage="leave"; g.at=now; g.sad=true; s.shelf[g.want]++; mark(); }
      });
      guests = guests.filter(g=>!(g.stage==="leave" && now-g.at>900));
      // 店員自動結帳
      if(s.staff>0 && Math.random()<.35*s.staff) checkout(true);
      paint();
    }
    function checkout(auto){
      const g = guests.find(x=>x.stage==="queue"); if(!g){ if(!auto) SFX.tap && SFX.tap(); return; }
      guests = guests.filter(x=>x!==g);
      const p = PBY[g.want];
      let earn = p.price * (fever()?2:1);
      if(s.deco.music && Math.random()<.3) earn += Math.ceil(p.price*.5);
      if(s.petOn && Math.random()<.25) earn += 5;
      s.money += earn; s.total += earn; s.served++;
      if(g.reg){ s.reg[g.reg] = (s.reg[g.reg]||0)+1;
        const r = REGULARS.find(x=>x.id===g.reg);
        if(s.reg[g.reg]>=r.goal && !s.regDone[r.id]){ s.regDone[r.id]=1; s.money+=r.reward; s.total+=r.reward;
          ctx.toast(`⭐ 熟客任務完成：${r.n}！獎勵 $${r.reward}`); SFX.level && SFX.level(); ctx.burst && ctx.burst(); } }
      // 收集字母 → 狂熱模式
      if(!fever() && Math.random() < (s.deco.neon?.22:.14)){
        const missing = LETTERS.filter(l=>!s.letters.includes(l));
        if(missing.length){ const l = missing[Math.floor(Math.random()*missing.length)]; s.letters.push(l);
          if(s.letters.length>=4){ s.letters=[]; s.feverUntil=Date.now()+60000; ctx.toast("🔥 MEOW 集滿！狂熱模式 60 秒：客人爆多、售價加倍！"); SFX.level && SFX.level(); ctx.burst && ctx.burst(); }
          else ctx.toast(`✨ 客人留下字母 ${l}（${s.letters.join("")}）集滿 MEOW 開狂熱！`); } }
      checkCoinReward(); mark();
      SFX.coin ? SFX.coin() : (SFX.select && SFX.select());
      floatTxt("+$"+earn, 40+Math.random()*40);
      paint();
    }

    // ----------畫面 ----------
    function paintGuests(){
      const q = $("#stQueue"); if(!q) return;
      const now = Date.now();
      q.innerHTML = guests.filter(g=>g.stage!=="pick").map(g=>{
        const left = g.stage==="queue" ? Math.max(0, 1-(now-g.at)/g.pat) : 0;
        return `<div class="stGuest"><span class="bub">${g.sad?"💢":PBY[g.want].e}</span>${sprite(g.cat, g.sad?"angry":"happy")}${g.stage==="queue"?`<div class="pat"><i style="width:${left*100}%"></i></div>`:""}${g.name?`<div style="font-size:10px">${esc(g.name)}</div>`:""}</div>`;
      }).join("");
      const pick = $("#stPick");
      if(pick) pick.innerHTML = guests.filter(g=>g.stage==="pick").map(g=>`<div class="stGuest"><span class="bub">${PBY[g.want].e}?</span>${sprite(g.cat,"normal")}</div>`).join("");
    }
    function paint(){
      if(!s || !$("#stScene")) return;
      $("#stMoney").textContent = "$" + s.money.toLocaleString();
      $("#stMeta").innerHTML = `<span class="tag">🏪 Lv${s.lv} 店面</span><span class="tag">🧾 服務 ${s.served} 位</span><span class="tag stLetters">${LETTERS.map(l=>s.letters.includes(l)?l:"·").join(" ")}</span>${fever()?`<span class="stFever">🔥 狂熱 ${Math.ceil((s.feverUntil-Date.now())/1000)}s</span>`:""}`;
      $("#stShelves").innerHTML = unlocked(s).map(p=>{
        const n = s.shelf[p.id], cap = capOf(s), coming = s.orders.filter(o=>o.id===p.id).reduce((a,o)=>a+o.n,0);
        return `<div class="stShelf ${n?"":"empty"}" data-shelf="${p.id}">${coming?`<span class="arr">🚚${coming}</span>`:""}<div class="e">${p.e}</div><div class="n">${p.n} $${p.price}</div><div class="c">${n}/${cap}${s.storage[p.id]?` ・倉庫${s.storage[p.id]}`:""}</div><div class="stBar"><i style="width:${n/cap*100}%"></i></div></div>`;
      }).join("");
      el.querySelectorAll("[data-shelf]").forEach(d=>d.addEventListener("click", ()=>restock(d.dataset.shelf)));
      paintGuests(); paintTab();
    }
    function restock(id){
      const p = PBY[id], cap = capOf(s);
      if(s.storage[id]<=0){ ctx.toast(`${p.e} 倉庫沒有${p.n}，先去「訂貨」`); SFX.tap && SFX.tap(); tab="order"; paint(); return; }
      if(s.shelf[id]>=cap){ ctx.toast("貨架滿了"); return; }
      const mv = Math.min(s.storage[id], cap-s.shelf[id]); s.storage[id]-=mv; s.shelf[id]+=mv;
      SFX.place ? SFX.place() : SFX.select(); mark(); paint();
    }
    function paintTab(){
      el.querySelectorAll(".stTabs button").forEach(b=>b.classList.toggle("on", b.dataset.tab===tab));
      const box = $("#stTab"); if(!box) return;
      if(tab==="order"){
        box.innerHTML = `<div class="stHint">訂貨後貨車約 8 秒送到倉庫，再點貨架上架（店員會自動上架）</div>` + unlocked(s).map(p=>
          `<div class="stRow"><span class="e">${p.e}</span><div class="grow"><b>${p.n}</b><small>進價 $${p.cost}・售價 $${p.price}・倉庫 ${s.storage[p.id]}・貨架 ${s.shelf[p.id]}/${capOf(s)}</small></div>
           <button class="sub" data-order="${p.id}:10">訂10 $${p.cost*10}</button><button data-order="${p.id}:30">訂30 $${p.cost*30}</button></div>`).join("")
          + PROD.filter(p=>p.lv>s.lv).map(p=>`<div class="stRow" style="opacity:.55"><span class="e">🔒</span><div class="grow"><b>${p.n}</b><small>店面 Lv${p.lv} 解鎖</small></div></div>`).join("");
        box.querySelectorAll("[data-order]").forEach(b=>b.addEventListener("click", ()=>{
          const [id,n] = b.dataset.order.split(":"); const p = PBY[id], cost = p.cost*(+n);
          if(s.money<cost){ ctx.toast("錢不夠訂貨 🥺 先賣東西賺錢"); return; }
          s.money-=cost; s.orders.push({ id, n:+n, at:Date.now()+8000 }); SFX.select(); mark(); paint();
          ctx.toast(`📦 已訂 ${p.n} ×${n}，貨車出發！`); }));
      } else if(tab==="up"){
        const expCost = s.lv<5 ? EXPAND[s.lv] : null;
        box.innerHTML =
          `<div class="stRow"><span class="e">🏪</span><div class="grow"><b>擴充店面 Lv${s.lv}${s.lv<5?" → Lv"+(s.lv+1):"（最大）"}</b><small>${s.lv<5?`解鎖新商品、貨架變大、客人更多`:"已經是旗艦店了"}</small></div>${expCost?`<button data-up="expand" ${s.money<expCost?"disabled":""}>$${expCost}</button>`:""}</div>`
          + STAFF_CATS.map((c,i)=>`<div class="stRow"><span class="e" style="width:38px">${sprite(c[0],"happy")}</span><div class="grow"><b>店員 ${c[1]}</b><small>${s.staff>i?"已雇用：自動上架＋結帳":"雇用後自動上架、自動結帳"}</small></div>${s.staff>i?"✅":`<button data-up="staff" ${s.staff!==i||s.money<STAFF_COST[i]?"disabled":""}>$${STAFF_COST[i]}</button>`}</div>`).join("")
          + DECO.map(d=>`<div class="stRow"><span class="e">${d.e}</span><div class="grow"><b>${d.n}</b><small>${d.desc}</small></div>${s.deco[d.id]?"✅":`<button data-up="deco:${d.id}" ${s.money<d.cost?"disabled":""}>$${d.cost}</button>`}</div>`).join("")
          + `<div class="stRow"><span class="e">🐾</span><div class="grow"><b>寵物駐店</b><small>${petCat?`讓 ${esc(petCat.name)} 在店裡招呼客人，客人更多、還有小費`:"先去養貓領養一隻貓"}</small></div><button class="sub" data-up="pet" ${petCat?"":"disabled"}>${s.petOn?"駐店中・關閉":"開啟駐店"}</button></div>`;
        box.querySelectorAll("[data-up]").forEach(b=>b.addEventListener("click", ()=>{
          const k = b.dataset.up;
          if(k==="expand"){ const c = EXPAND[s.lv]; if(s.money<c) return; s.money-=c; s.lv++; ctx.toast(`🎉 店面擴充到 Lv${s.lv}！新商品解鎖`); }
          else if(k==="staff"){ const c = STAFF_COST[s.staff]; if(s.money<c) return; s.money-=c; s.staff++; ctx.toast(`🐱 ${STAFF_CATS[s.staff-1][1]} 來上班了！`); }
          else if(k==="pet"){ s.petOn = !s.petOn; }
          else if(k.startsWith("deco:")){ const d = DECO.find(x=>x.id===k.slice(5)); if(s.money<d.cost) return; s.money-=d.cost; s.deco[d.id]=1; ctx.toast(`${d.e} ${d.n} 裝好了！`); }
          SFX.level && SFX.level(); ctx.burst && ctx.burst(); mark(); paint(); }));
      } else if(tab==="reg"){
        box.innerHTML = `<div class="stHint">熟客會指定買喜歡的東西，服務滿次數拿獎勵 ⭐</div>` + REGULARS.map(r=>{
          const done = s.regDone[r.id], n = Math.min(s.reg[r.id]||0, r.goal), locked = PBY[r.want].lv>s.lv;
          return `<div class="stRow"><span class="e" style="width:38px">${sprite(r.cat,"happy")}</span><div class="grow"><b>${r.n}</b><small>${locked?`店面 Lv${PBY[r.want].lv} 後才會來`:`想買 ${PBY[r.want].e} ${PBY[r.want].n}・${n}/${r.goal} 次・獎勵 $${r.reward}`}</small></div>${done?"✅ 完成":locked?"🔒":""}</div>`;
        }).join("") + `<div class="stHint">累計營收 $${s.total.toLocaleString()}・每服務 20 位客人獎勵 10 貓幣（每日上限 100）</div>`;
      } else {
        box.innerHTML = `<div class="stHint">點貨架把倉庫的貨上架・點櫃檯結帳・集滿 MEOW 開狂熱模式 🔥</div>`;
      }
    }
    function shell(){
      el.innerHTML = `<div class="box stBox">
        <div class="stTop"><span class="stMoney" id="stMoney">$0</span><span id="stMeta" style="display:contents"></span></div>
        <div class="stScene" id="stScene">${backdrop()}
          <div class="stSign">🏪 喵喵便利商店 ${s.deco.neon?"🌈":""}${s.deco.sign?"✨":""}</div>
          <div style="height:118px"></div>
          <div class="stShelves" id="stShelves" style="position:relative;z-index:1"></div>
          <div class="stFloor">
            <div class="stStaff">${STAFF_CATS.slice(0,s.staff).map(c=>`<div class="sf">${sprite(c[0],"wave")}${c[1]}</div>`).join("")}</div>
            <div id="stPick" style="position:absolute;left:38%;bottom:6px;display:flex;gap:2px"></div>
            ${s.petOn && petCat?`<div class="stPet">${sprite(petCat.color,"loaf")}${esc(petCat.name)}駐店中</div>`:""}
            <div class="stQueue" id="stQueue"></div>
            <div class="stCounter" id="stCounter"><div class="clerk">${sprite(ctx.me.cat,"wave",{hat:myHat,outfit:myOutfit})}</div><b>櫃檯結帳 🧾</b><div style="font-size:11px">${esc(ctx.me.name)} 店員</div></div>
          </div>
        </div>
        <div class="stTabs">
          <button data-tab="shop">🏪 店面</button><button data-tab="order">📦 訂貨</button>
          <button data-tab="up">⬆️ 升級</button><button data-tab="reg">⭐ 熟客</button>
        </div>
        <div id="stTab"></div>
      </div>`;
      el.querySelectorAll(".stTabs button").forEach(b=>b.addEventListener("click", ()=>{ tab=b.dataset.tab; SFX.tap && SFX.tap(); paint(); }));
      $("#stCounter").addEventListener("click", ()=>checkout(false));
      paint();
    }

    async function startGame(){
      try{ const mood = await ctx.getState("mood"); const ms = mood && mood.state;
        if(ms){ const h = ms.hats && ms.hats[me()]; myHat = typeof h==="string" ? (Pix.HATS[h] ? h : null) : (Pix.isQn(ctx.me.cat) ? null : "santa");
          myOutfit = Pix.validOutfit(ms.outfits && ms.outfits[me()]); } }catch(e){}
      try{ const pet = await ctx.getState("pet"); const ps = pet && pet.state;
        if(ps && ps.cats && ps.cats.length) petCat = ps.cats[0]; }catch(e){}
      let st = null;
      try{ const r = await ctx.getState("store"); st = r && r.state; }catch(e){}
      s = norm(st ? clone(st) : null);
      // 離線營收：依店員與店面等級，最高算 8 小時，貨架有貨才賣得動
      const away = Date.now() - (s.lastAt||Date.now());
      if(st && away > 10*60e3){
        const hours = Math.min(8, away/3600e3);
        const stockRatio = unlocked(s).filter(p=>s.shelf[p.id]>0).length / Math.max(1, unlocked(s).length);
        const rate = (s.staff*90 + s.lv*25) * stockRatio * (s.petOn?1.2:1);
        const earn = Math.floor(rate*hours);
        if(earn>0){ s.money+=earn; s.total+=earn; offlineMsg = `🌙 你不在的時候，店裡賣了 $${earn}！`;
          unlocked(s).forEach(p=>{ s.shelf[p.id] = Math.max(0, s.shelf[p.id]-Math.floor(hours*2)); }); mark(); }
      }
      if(!alive) return;
      shell();
      if(offlineMsg) setTimeout(()=>ctx.toast(offlineMsg, 4200), 600);
      if(!st) setTimeout(()=>ctx.toast("🏪 歡迎開店！客人來了，點櫃檯幫他們結帳", 4200), 600);
      timer = setInterval(tick, 900);
      (function loop(){ if(!alive) return; spawnGuest(); setTimeout(loop, spawnMs()*(0.7+Math.random()*0.6)); })();
    }
    // 🔒 密碼鎖：輸入正確密碼才載入店面（解鎖記在這次瀏覽 session，關掉重開要再輸入）
    if(sessionStorage.getItem("mw_store_unlock") === LOCK_HASH){ startGame(); }
    else {
      if(!document.getElementById("stCss")){ const st = document.createElement("style"); st.id = "stCss"; st.textContent = CSS; document.head.appendChild(st); }
      el.innerHTML = `<div class="box stLock"><div class="cat">${sprite("orange","loaf")}</div>
        <h3>🔒 喵喵便利商店</h3><p style="color:#9a7a84">這間店還在準備中，輸入密碼才能進去查看</p>
        <input id="stPw" type="password" placeholder="輸入密碼" autocomplete="off">
        <div class="err" id="stPwErr"></div><button id="stPwGo">開門進店 🏪</button></div>`;
      const tryPw = async () => { const v = el.querySelector("#stPw").value;
        if(await sha256(v) === LOCK_HASH){ sessionStorage.setItem("mw_store_unlock", LOCK_HASH); SFX.level && SFX.level(); startGame(); }
        else { el.querySelector("#stPwErr").textContent = "密碼不對喔 🐾"; SFX.tap && SFX.tap(); } };
      el.querySelector("#stPwGo").addEventListener("click", tryPw);
      el.querySelector("#stPw").addEventListener("keydown", e=>{ if(e.key==="Enter") tryPw(); });
    }
    const un = ctx.onState ? ctx.onState("store", st => { if(!alive || !st || !s) return;
      const ns = norm(clone(st)); if(ns.total > s.total && st.owner && st.owner !== me()){ s = ns; shell(); } }) : null;
    this._stop = () => { alive = false; if(timer) clearInterval(timer); if(un) un(); save(true); };
  },
  unmount(){ if(this._stop) this._stop(); }
});
})();
