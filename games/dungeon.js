// 喵喵地牢：切換英雄放置 RPG 風（英雄收集切換隊伍＋自動狩獵＋C 裝備詞綴＋H 巔峰賽季＋L 放置）
// 原創像素貓英雄，不複製任何遊戲素材／角色／名稱；玩法風格參考使用者提供的放置 RPG。
// 進度小窩共用一份（game_state「dungeon」）：一隻地牢貓，兩個人打開看到同一隻、同一背包。
// 放置結算優先走伺服器 RPC dungeon_heroes_settle（update_154，離線時間與收益都在伺服器算、防重送）；
// SQL 還沒部署時退回共用存檔 CAS 備援（同樣以 lastSettle 擋重複結算），部署後自動改走伺服器。
// 裝備等級跟角色等級走：掉落 ilvl ≈ 角色等級（±2，深入地圖再加成），等級越高武器裝備等級越高。
// 密碼鎖：沿用之前未公開遊戲的同一組密碼（只存 SHA-256 雜湊，每次進入都要輸入、不記住解鎖），公開前不要移除。
(function(){
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06"; // 進入密碼的 SHA-256（沿用便利商店/抽卡未公開期密碼，不明文存放）
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }

const LV_MAX = 60;                 // 滿級後改累積巔峰等級（H）
const OFFLINE_CAP = 8*3600;        // 離線收益上限 8 小時（L）
const INV_MAX = 60;
// C 裝備詞綴：白／藍／黃／傳奇橘／套裝綠
const RAR = [
  {k:"white", n:"普通", c:"#cfd3d8", aff:0, mult:1.0},
  {k:"blue",  n:"魔法", c:"#5aa9e6", aff:2, mult:1.18},
  {k:"yellow",n:"稀有", c:"#f2d24b", aff:4, mult:1.42},
  {k:"legend",n:"傳奇", c:"#ff8a2a", aff:5, mult:1.85},
  {k:"set",   n:"套裝", c:"#57d977", aff:5, mult:2.05},
];
const SLOTS = [
  {k:"weapon", n:"武器", icon:"🗡️", names:["短爪刃","獵手弓","星塵法杖","月牙鐮","雷霆錘","影爪匕首"]},
  {k:"helm",   n:"頭盔", icon:"⛑️", names:["皮帽","鐵盔","巫師尖帽","夜巡兜帽","龍鱗盔","星冠"]},
  {k:"armor",  n:"護甲", icon:"🛡️", names:["布衣","皮甲","鎖子甲","秘銀甲","龍鱗甲","星辰戰袍"]},
  {k:"boots",  n:"靴子", icon:"🥾", names:["布鞋","疾風靴","影行靴","雷紋靴","龍行靴","星塵長靴"]},
  {k:"ring",   n:"戒指", icon:"💍", names:["銅戒","銀戒","翡翠戒","紅寶戒","星隕戒","命運之戒"]},
  {k:"amulet", n:"護符", icon:"🔮", names:["木符","水晶符","月光符","烈焰符","星核符","命運護符"]},
];
const SLOT_BY = Object.fromEntries(SLOTS.map(s=>[s.k,s]));
const PREFIX = ["","魔力","黃金","傳奇","套裝"];
// 詞綴表：[key, 名稱, 每 ilvl 基礎值, 顯示格式]；數值隨裝備等級放大
const AFFIX = [
  ["atk","攻擊",.55,"+"],["hp","生命",3.2,"+"],["crit","暴擊率",.045,"%"],["critd","暴擊傷害",.16,"%"],
  ["spd","攻擊速度",.05,"%"],["gold","金幣加成",.09,"%"],["exp","經驗加成",.07,"%"],["luck","掉寶幸運",.08,"%"],
];
const AFF_BY = Object.fromEntries(AFFIX.map(a=>[a[0],a]));
const ZONES = ["霧墓原野","枯骨小徑","幽暗礦坑","血月沼澤","沉沒神殿","熔火洞窟","霜凍墓穴","影蛛巢穴","雷霆峽谷","亡者王座",
  "深淵裂口","星隕荒原","夢魘迴廊","混沌祭壇","永夜王城","虛空邊境","諸神黃昏","世界之心","無盡深淵","命運終焉"];
const MONSTERS = ["🦇","💀","🕷️","👻","🐺","🧟","🦂","🐍","👹","🐲"];
const zoneName = z => ZONES[(z-1)%ZONES.length] + (z>ZONES.length ? "・"+(Math.floor((z-1)/ZONES.length)+1)+"週目" : "");
const zoneLvReq = z => Math.min(LV_MAX, 1+(z-1)*3);          // 第 z 區建議等級
const expNeed = lv => lv>=LV_MAX ? Infinity : Math.round(60*Math.pow(lv,2.35)); // 放置節奏：前期幾分鐘一級、後期約 2 小時一級，滿級約 30~40 小時
const paragonNeed = p => Math.round(120000*Math.pow(1.22,p));  // 巔峰每級經驗
const fmt = n => { n=Math.floor(n||0); if(n>=1e8)return (n/1e8).toFixed(2)+"億"; if(n>=1e4)return (n/1e4).toFixed(1)+"萬"; return n.toLocaleString("zh-TW"); };
const dayKey = () => { const d=new Date(Date.now()+8*3600e3); return d.toISOString().slice(0,10); };
const seasonKey = () => dayKey().slice(0,7);                  // 賽季以台灣月份為一季（H）
// 賽季任務（H）：每月重置，完成領賽季點數與金幣，點數換賽季稱號
const SEASON_TASKS = [
  {k:"kills", n:"擊殺怪物", goal:3000, pts:10, gold:2000},
  {k:"loot",  n:"拾取裝備", goal:60,   pts:10, gold:2000},
  {k:"legend",n:"拾取傳奇/套裝", goal:3, pts:20, gold:8000},
  {k:"zone",  n:"抵達地圖區數", goal:8, pts:15, gold:5000},
  {k:"lv",    n:"角色等級", goal:30,   pts:15, gold:5000},
  {k:"salvage",n:"分解裝備", goal:40,  pts:10, gold:3000},
];
const SEASON_TITLES = [[0,"地牢新貓"],[20,"霧墓獵手"],[40,"深淵行者"],[60,"傳奇刷寶貓"],[80,"命運征服者"]];


// 英雄收集：12 位原創像素貓英雄（職業／稀有度／技能各不同），隊伍 3 人，戰鬥中點隊友切換上場放技能
const HEROES = [
 {id:"h01",n:"橘子騎士",cls:"戰士",rar:0,cat:"orange",hat:"crown",atk:10,hp:130,skill:"橘光斬",sd:"切換上場時揮出橘光斬"},
 {id:"h02",n:"雪球祭司",cls:"祭司",rar:0,cat:"white",hat:"wreath",atk:7,hp:105,skill:"暖雪治癒",sd:"切換上場時回復全隊士氣"},
 {id:"h03",n:"灰灰弓手",cls:"弓箭手",rar:0,cat:"gray",hat:"fisher",atk:12,hp:85,skill:"連珠箭",sd:"切換上場時連射三箭"},
 {id:"h04",n:"黑影刺客",cls:"刺客",rar:1,cat:"black",hat:"beanie",atk:17,hp:88,skill:"影爪突襲",sd:"切換上場時影爪暴擊"},
 {id:"h05",n:"奶茶法師",cls:"法師",rar:1,cat:"milktea",hat:"wizard",atk:18,hp:82,skill:"珍珠爆裂",sd:"切換上場時珍珠魔法爆裂"},
 {id:"h06",n:"三花格鬥家",cls:"格鬥家",rar:1,cat:"calico",hat:"bow",atk:16,hp:120,skill:"肉球連打",sd:"切換上場時肉球連打"},
 {id:"h07",n:"藍藍槍手",cls:"槍手",rar:1,cat:"blue",hat:"straw",atk:19,hp:90,skill:"星彈掃射",sd:"切換上場時星彈掃射"},
 {id:"h08",n:"暹羅召喚師",cls:"召喚師",rar:2,cat:"siamese",hat:"wizard",atk:24,hp:100,skill:"小魚乾召喚",sd:"切換上場時召喚魚乾大軍"},
 {id:"h09",n:"粉粉聖騎士",cls:"聖騎士",rar:2,cat:"pink",hat:"crown",atk:22,hp:165,skill:"櫻花聖盾",sd:"切換上場時櫻花護盾全隊"},
 {id:"h10",n:"虎斑狂戰士",cls:"狂戰士",rar:2,cat:"tabby",hat:"frog",atk:28,hp:140,skill:"虎紋旋風",sd:"切換上場時旋風橫掃"},
 {id:"h11",n:"乳牛賢者",cls:"賢者",rar:2,cat:"cow",hat:"grad",atk:26,hp:115,skill:"牛奶星河",sd:"切換上場時星河傾瀉"},
 {id:"h12",n:"博士星術師",cls:"星術師",rar:2,cat:"star",hat:"wizard",atk:30,hp:110,skill:"星圖隕落",sd:"切換上場時星圖隕落全場"},
];
const HERO_BY = Object.fromEntries(HEROES.map(h=>[h.id,h]));
const HRAR = [{n:"R",c:"#5aa9e6",mult:1},{n:"SR",c:"#c77dff",mult:1.35},{n:"SSR",c:"#ffb020",mult:1.8}];
const SUMMON_COST = 100; // 寶石；十連 900，SSR 3%／SR 17%／R 80%，重複轉碎片升星
const heroExpNeed = lv => Math.round(40*Math.pow(lv,1.9));
const starNeed = star => 10 + star*10; // 升星碎片（星級 0..5）
function normHero(h, legacyEquip){
  h = h && typeof h==="object" ? h : {};
  const equip={}; SLOTS.forEach(sl=>{ const it=normItem((h.equip&&h.equip[sl.k]) || (legacyEquip&&legacyEquip[sl.k])); if(it) equip[sl.k]=it; });
  return { lv:Math.max(1,Math.min(100,h.lv|0||1)), exp:Math.max(0,+h.exp||0),
    star:Math.max(0,Math.min(5,h.star|0)), shards:Math.max(0,h.shards|0), equip };
}
function heroStats(st,id){
  const d=HERO_BY[id], h=st.heroes[id]; if(!d||!h) return null;
  const m=HRAR[d.rar].mult*(1+h.star*.25);
  let atk=(d.atk + h.lv*d.atk*.55)*m, hp=(d.hp + h.lv*d.hp*.5)*m;
  let crit=5,critd=50,spd=0,gold=0,exp=0,luck=0;
  SLOTS.forEach(sl=>{ const it=h.equip[sl.k]; if(!it)return;
    if(sl.k==="weapon")atk+=it.base; else hp+=it.base;
    it.aff.forEach(([k,v])=>{ if(k==="atk")atk+=v; else if(k==="hp")hp+=v; else if(k==="crit")crit+=v;
      else if(k==="critd")critd+=v; else if(k==="spd")spd+=v; else if(k==="gold")gold+=v;
      else if(k==="exp")exp+=v; else if(k==="luck")luck+=v; }); });
  crit=Math.min(75,crit);
  const dps=atk*(1+spd/100)*(1+crit/100*critd/100);
  return {atk:Math.round(atk),hp:Math.round(hp),crit:+crit.toFixed(1),critd:Math.round(critd),spd:+spd.toFixed(1),
    gold:Math.round(gold),exp:Math.round(exp),luck:Math.round(luck),dps:Math.round(dps),power:Math.round(dps*4+hp*.6)};
}

function normItem(it){
  if(!it || typeof it!=="object" || !SLOT_BY[it.slot]) return null;
  const rar = Math.max(0,Math.min(4,it.rar|0)), ilvl = Math.max(1,Math.min(999,it.ilvl|0||1));
  const aff = Array.isArray(it.aff) ? it.aff.filter(a=>Array.isArray(a)&&AFF_BY[a[0]]).slice(0,6).map(a=>[a[0],+a[1]||0]) : [];
  return { id:String(it.id||Math.random().toString(36).slice(2,10)), slot:it.slot, rar, ilvl,
    base:Math.max(1,Math.round(+it.base||1)), aff, seed:it.seed|0 };
}
function norm(st){
  st = st && typeof st==="object" ? st : {};
  const equip = {}; SLOTS.forEach(s=>{ const it=normItem(st.equip&&st.equip[s.k]); if(it) equip[s.k]=it; });
  const season = st.season && typeof st.season==="object" ? st.season : {};
  const heroes={}; const rawH = st.heroes && typeof st.heroes==="object" ? st.heroes : {};
  Object.keys(rawH).forEach(id=>{ if(HERO_BY[id]) heroes[id]=normHero(rawH[id]); });
  if(!Object.keys(heroes).length){ ["h01","h02","h03"].forEach(id=>heroes[id]=normHero(null)); }
  if(st.equip && heroes.h01 && !Object.keys(heroes.h01.equip).length) heroes.h01=normHero(heroes.h01, st.equip); // 舊版身上裝備搬給橘子騎士
  let team = (Array.isArray(st.team)?st.team:[]).filter((id,i,a)=>heroes[id]&&a.indexOf(id)===i).slice(0,3);
  if(!team.length) team=Object.keys(heroes).slice(0,3);
  return { v:2, heroes, team, gems:Math.max(0,Math.floor(st.gems==null?1000:+st.gems||0)),
    summons:Math.max(0,st.summons|0), dailyGem:typeof st.dailyGem==="string"?st.dailyGem:"", lv:Math.max(1,Math.min(LV_MAX,st.lv|0||1)), exp:Math.max(0,+st.exp||0),
    paragon:Math.max(0,st.paragon|0), paragonExp:Math.max(0,+st.paragonExp||0),
    alloc:{ atk:Math.max(0,(st.alloc&&st.alloc.atk)|0), hp:Math.max(0,(st.alloc&&st.alloc.hp)|0), spd:Math.max(0,(st.alloc&&st.alloc.spd)|0) },
    gold:Math.max(0,Math.floor(+st.gold||0)), zone:Math.max(1,st.zone|0||1), maxZone:Math.max(1,st.maxZone|0||1),
    kills:Math.max(0,st.kills|0), loot:Math.max(0,st.loot|0), salvage:Math.max(0,st.salvage|0), seasonLegend:Math.max(0,st.seasonLegend|0),
    equip, inv:(Array.isArray(st.inv)?st.inv:[]).map(normItem).filter(Boolean).slice(0,INV_MAX),
    autoSalvage:Math.max(-1,Math.min(3, st.autoSalvage==null?-1:st.autoSalvage|0)), // -1 不自動分解，0..3 分解該稀有度以下
    season:{ key:typeof season.key==="string"?season.key:"", pts:Math.max(0,season.pts|0),
      base:(season.base&&typeof season.base==="object")?season.base:{}, claimed:(season.claimed&&typeof season.claimed==="object")?season.claimed:{} },
    lastSettle:Math.max(0,+st.lastSettle||0), ops:Array.isArray(st.ops)?st.ops.slice(-24):[],
    log:Array.isArray(st.log)?st.log.slice(0,12):[] };
}
// 裝備戰力：基礎值＋詞綴換算（武器看攻擊、其他部位看生命，詞綴各自加權）
function itemPower(it){
  if(!it) return 0;
  let p = it.slot==="weapon" ? it.base*6 : it.base*1.6;
  it.aff.forEach(([k,v])=>{ p += k==="atk"?v*6 : k==="hp"?v*.5 : k==="crit"?v*90 : k==="critd"?v*22 : k==="spd"?v*70 : v*14; });
  return Math.round(p);
}
function itemName(it){
  const s = SLOT_BY[it.slot], tier = Math.min(s.names.length-1, Math.floor(it.ilvl/12));
  return (PREFIX[it.rar]?PREFIX[it.rar]+"・":"") + s.names[tier];
}
function statsOf(st){
  let atk=0,hp=0,crit=5,critd=50,spd=st.alloc.spd*1.5,gold=0,exp=0,luck=0,dps=0;
  st.team.forEach(id=>{ const h=heroStats(st,id); if(!h)return;
    atk+=h.atk; hp+=h.hp; dps+=h.dps; crit=Math.max(crit,h.crit); critd=Math.max(critd,h.critd);
    spd+=h.spd/3; gold+=h.gold; exp+=h.exp; luck+=h.luck; });
  atk += st.alloc.atk*3; hp += st.alloc.hp*25;
  dps = dps*(1+st.alloc.spd*.015) + st.alloc.atk*3;
  return { atk:Math.round(atk), hp:Math.round(hp), crit:+crit.toFixed(1), critd:Math.round(critd),
    spd:+spd.toFixed(1), gold:Math.round(gold), exp:Math.round(exp), luck:Math.round(luck),
    dps:Math.round(Math.max(1,dps)), power:Math.round(dps*4 + hp*.6) };
}
// 怪物強度隨區數成長；擊殺時間 = 怪血量 / DPS（放置自動打，不用操作）
const monHp = z => Math.round(26*Math.pow(1.34,z-1) + z*14);
const monExp = z => Math.round(7*Math.pow(1.30,z-1) + z*2);
const monGold = z => Math.round(4*Math.pow(1.30,z-1) + z);
function killSeconds(st){ const s=statsOf(st); return Math.max(.7, Math.min(14, monHp(st.zone)/Math.max(1,s.dps))); }
// 掉落：稀有度機率受幸運加成；ilvl 跟角色等級走（核心：等級越高裝備武器等級越高）
function rollItem(st, rng){
  rng = rng || Math.random;
  const luck = statsOf(st).luck;
  const r = rng()*100, legendP = .8 + luck*.02, setP = .35 + luck*.01;
  const rar = r<setP?4 : r<setP+legendP?3 : r<setP+legendP+9?2 : r<setP+legendP+34?1 : 0;
  const slot = SLOTS[(rng()*SLOTS.length)|0].k;
  const ilvl = Math.max(1, st.lv + Math.floor(rng()*5)-2 + Math.floor(st.zone/10));
  const baseRaw = slot==="weapon" ? 4+Math.pow(ilvl,1.32)*1.9 : 8+Math.pow(ilvl,1.30)*3.4;
  const base = Math.max(1, Math.round(baseRaw * RAR[rar].mult * (.85+rng()*.3)));
  const pool = AFFIX.slice(), aff = [];
  for(let i=0;i<RAR[rar].aff && pool.length;i++){
    const a = pool.splice((rng()*pool.length)|0,1)[0];
    const v = a[2]*ilvl*(.7+rng()*.6)*(a[3]==="%"?1:1);
    aff.push([a[0], a[3]==="%" ? +v.toFixed(1) : Math.max(1,Math.round(v))]);
  }
  return { id:"i"+Date.now().toString(36)+Math.floor(rng()*1e6).toString(36), slot, rar, ilvl, base, aff, seed:(rng()*1e9)|0 };
}
// 放置結算（前端備援版；伺服器版同規則）：依經過秒數算擊殺、經驗、金幣、掉落，全部套進 st
function settleLocal(st, seconds){
  const sec = Math.max(0, Math.min(OFFLINE_CAP, Math.floor(seconds)));
  const out = { sec, kills:0, exp:0, gold:0, gems:0, items:[], levels:0, paragon:0, autoGold:0 };
  if(sec<3) return out;
  const ks = killSeconds(st);
  out.kills = Math.floor(sec/ks);
  if(out.kills<=0) return out;
  const s = statsOf(st);
  out.exp = Math.round(out.kills * monExp(st.zone) * (1+s.exp/100));
  out.gold = Math.round(out.kills * monGold(st.zone) * (1+s.gold/100));
  out.gems = Math.floor(out.kills/250); // 自動狩獵每 250 隻掉 1 寶石，存來召喚英雄
  // 掉落：每隻怪約 6% 掉裝備，離線一次最多帶回 12 件（挑稀有度高的留）
  const drops = [];
  const expect = out.kills*.06;
  let n = Math.floor(expect) + (Math.random() < expect%1 ? 1 : 0);
  n = Math.min(n, 40);
  for(let i=0;i<n;i++) drops.push(rollItem(st));
  drops.sort((a,b)=>b.rar-a.rar || itemPower(b)-itemPower(a));
  out.items = drops.slice(0, sec>600?12:8);
  applySettle(st, out);
  return out;
}
function applySettle(st, out){
  st.kills += out.kills; st.gold += out.gold; st.gems += out.gems||0;
  st.team.forEach(id=>{ const h=st.heroes[id]; if(!h)return; let e=Math.round(out.exp*.6);
    while(e>0 && h.lv<100){ const need=heroExpNeed(h.lv)-h.exp;
      if(e<need){h.exp+=e;e=0;} else {e-=need;h.lv++;h.exp=0;} } });
  let exp = out.exp;
  while(exp>0){
    if(st.lv<LV_MAX){ const need = expNeed(st.lv)-st.exp;
      if(exp<need){ st.exp+=exp; exp=0; } else { exp-=need; st.lv++; st.exp=0; out.levels++; } }
    else { const need = paragonNeed(st.paragon)-st.paragonExp;
      if(exp<need){ st.paragonExp+=exp; exp=0; } else { exp-=need; st.paragon++; st.paragonExp=0; out.paragon++; } }
  }
  out.items.forEach(it=>{
    st.loot++;
    if(st.autoSalvage>=0 && it.rar<=st.autoSalvage){ const g=salvageGold(it); st.gold+=g; out.autoGold+=g; st.salvage++; return; }
    if(st.inv.length>=INV_MAX){ const g=salvageGold(it); st.gold+=g; out.autoGold+=g; st.salvage++; return; }
    st.inv.push(it);
  });
  // 打得夠快就自動深入下一區（放置推進；等級不夠不硬闖）
  while(st.zone<60 && killSeconds(st)<2.2 && st.lv>=zoneLvReq(st.zone+1)){ st.zone++; st.maxZone=Math.max(st.maxZone,st.zone); }
  st.maxZone = Math.max(st.maxZone, st.zone);
  seasonTouch(st);
}
const salvageGold = it => Math.round((3+it.ilvl*1.6) * [1,2,4,10,14][it.rar]);
const upgradeCost = it => Math.round(it.ilvl*it.ilvl*8) * (it.rar+1); // 金幣強化：裝備等級 +1（上限角色等級+10）
function seasonTouch(st){
  const k = seasonKey();
  if(st.season.key!==k){ st.season = { key:k, pts:0, claimed:{},
    base:{ kills:st.kills, loot:st.loot, legend:0, zone:st.maxZone, lv:st.lv, salvage:st.salvage } }; st.seasonLegend=0; }
}
function seasonProgress(st, t){
  seasonTouch(st); const b=st.season.base||{};
  const cur = t.k==="kills"?st.kills-(b.kills||0) : t.k==="loot"?st.loot-(b.loot||0)
    : t.k==="legend"?(st.seasonLegend||0) : t.k==="zone"?st.maxZone : t.k==="lv"?st.lv
    : st.salvage-(b.salvage||0);
  return Math.max(0,cur);
}
const seasonTitle = pts => { let t=SEASON_TITLES[0][1]; SEASON_TITLES.forEach(([p,n])=>{ if(pts>=p)t=n; }); return t; };

const ICON = `<svg viewBox="0 0 32 32"><g stroke="#2a1c10" stroke-width="1.8" stroke-linejoin="round"><path d="M6 27V13l10-8 10 8v14h-7v-8a3 3 0 0 0-6 0v8z" fill="#4a3a5e"/><path d="M23 4l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#ffb020"/></g><circle cx="16" cy="14" r="2.4" fill="#ff8a2a"/></svg>`;
window.DungeonArt = () => `<span class="gaL" style="left:16%;top:4%;width:64%">${ICON.replace("<svg",'<svg width="100%"')}</span>`;

App.registerGame({
  id:"dungeon", added:"2026-12-16", name:"喵喵地牢", desc:"收集英雄組隊切換，自動狩獵刷裝備", solo:true,
  icon:()=>ICON,
  mount(el, ctx){
    const { esc, SFX } = ctx;
    let alive=true, tab="battle", st=norm(null), loaded=false, serverMode=null, settling=false;
    let localKills=0, monIdx=0, lastReport=null, selHero=null, activeIdx=0, summonResult=null, burstTxt="", switchReadyAt=0;
    const timers=new Set(); const later=(f,ms)=>{const t=setTimeout(()=>{timers.delete(t); if(alive)f();},ms); timers.add(t);};
    const ivs=new Set(); const every=(f,ms)=>{const t=setInterval(()=>{if(alive)f();},ms); ivs.add(t);};

    function affHtml(it){
      return it.aff.map(([k,v])=>`<span>${esc(AFF_BY[k][1])} +${v}${AFF_BY[k][3]==="%"?"%":""}</span>`).join("");
    }
    function itemHtml(it, opts){
      opts=opts||{}; const r=RAR[it.rar], s=SLOT_BY[it.slot];
      const cur = st.heroes[selHero||st.team[0]]?.equip[it.slot], diff = cur&&cur.id!==it.id ? itemPower(it)-itemPower(cur) : 0;
      return `<div class="dgItem rar${it.rar}" style="--dgc:${r.c}">
        <div class="dgItemHd"><span class="dgItemIcon">${s.icon}</span>
          <div><b style="color:${r.c}">${esc(itemName(it))}</b>
          <small>${r.n}・${s.n}・裝備等級 ${it.ilvl}・戰力 ${fmt(itemPower(it))}${diff?` <em class="${diff>0?"up":"down"}">${diff>0?"▲":"▼"}${fmt(Math.abs(diff))}</em>`:""}</small></div></div>
        <div class="dgItemBase">${it.slot==="weapon"?"攻擊":"生命"} +${fmt(it.base)}</div>
        ${it.aff.length?`<div class="dgAff">${affHtml(it)}</div>`:`<div class="dgAff none">沒有詞綴</div>`}
        ${opts.actions?`<div class="dgItemBtns">
          ${opts.equip?`<button data-equip="${it.id}">穿上</button>`:""}
          ${opts.salvage?`<button data-salvage="${it.id}">分解 +${fmt(salvageGold(it))} 金</button>`:""}
          <button data-upgrade="${it.id}" ${it.ilvl>=st.lv+10?"disabled":""}>強化 +1級 ${fmt(upgradeCost(it))}金</button>
        </div>`:""}
      </div>`;
    }

    function heroFace(id,face){ const d=HERO_BY[id]; return ctx.sprite(d.cat, face||"happy", {hat:d.hat}); }
    function heroCard(id,opts){
      opts=opts||{}; const d=HERO_BY[id], h=st.heroes[id], r=HRAR[d.rar];
      if(!h) return `<div class="dgHero locked" style="--dgc:${r.c}"><div class="dgHeroFace">${heroFace(id,"sleep")}</div>
        <b style="color:${r.c}">${r.n}・${esc(d.n)}</b><small>${esc(d.cls)}・尚未擁有</small>
        <small>技能「${esc(d.skill)}」</small></div>`;
      const hs=heroStats(st,id), inTeam=st.team.includes(id);
      return `<div class="dgHero ${inTeam?"inTeam":""}" style="--dgc:${r.c}">
        <div class="dgHeroFace">${heroFace(id)}</div>
        <b style="color:${r.c}">${r.n}・${esc(d.n)} ${"★".repeat(h.star)}${"☆".repeat(5-h.star)}</b>
        <small>${esc(d.cls)}・Lv.${h.lv}・戰力 ${fmt(hs.power)}${inTeam?"・上場中":""}</small>
        <small>⚔️${fmt(hs.atk)} ❤️${fmt(hs.hp)}・技能「${esc(d.skill)}」</small>
        ${opts.actions?`<div class="dgItemBtns">
          <button data-team="${id}">${inTeam?"下場":"上場"}</button>
          <button data-hlv="${id}">升級 ${fmt(heroLvCost(h))}金</button>
          <button data-hstar="${id}" ${h.star>=5||h.shards<starNeed(h.star)?"disabled":""}>升星 ${h.shards}/${starNeed(h.star)}碎片</button>
        </div>`:""}</div>`;
    }
    const heroLvCost = h => Math.round(60*Math.pow(h.lv,1.6));
    function render(){
      if(!alive) return;
      const s=statsOf(st), ks=killSeconds(st);
      const expPct = st.lv<LV_MAX ? Math.min(100, st.exp/expNeed(st.lv)*100) : Math.min(100, st.paragonExp/paragonNeed(st.paragon)*100);
      const mon = MONSTERS[(st.zone+monIdx)%MONSTERS.length];
      let body="";
      if(tab==="battle"){
        if(activeIdx>=st.team.length) activeIdx=0;
        const act=st.team[activeIdx], ad=HERO_BY[act];
        body = `<div class="dgScene">
            <div class="dgZone">🗺️ 第 ${st.zone} 關・${esc(zoneName(st.zone))}<small>建議狩獵等級 ${zoneLvReq(st.zone)}・怪物血量 ${fmt(monHp(st.zone))}・24 小時自動狩獵中</small></div>
            <div class="dgFight"><div class="dgCat dgActive">${heroFace(act)}<small>${esc(ad.n)}・${esc(ad.cls)}</small></div>
              <div class="dgVs">⚔️<small>自動狩獵</small></div>
              <div class="dgMon"><span>${mon}</span><div class="dgMonHp"><i style="animation-duration:${ks}s"></i></div><small>約 ${ks.toFixed(1)} 秒一隻</small></div></div>
            ${burstTxt?`<div class="dgBurst">${esc(burstTxt)}</div>`:""}
            <div class="dgSwitch"><small>👆 點隊友切換上場，立刻放技能（冷卻 8 秒）</small>
              <div class="dgSwitchRow">${st.team.map((id,i)=>`<button data-switch="${i}" class="${i===activeIdx?"on":""}">
                ${heroFace(id)}<span>${esc(HERO_BY[id].n)}</span><small>${esc(HERO_BY[id].skill)}</small></button>`).join("")}</div></div>
            <div class="dgZoneBtns">
              <button data-zone="-1" ${st.zone<=1?"disabled":""}>◀ 回上一關</button>
              <button data-zone="1" ${st.zone>=st.maxZone?"disabled":""}>去下一關 ▶</button>
            </div>
            <p class="dgHint">隊伍會自己狩獵，關掉遊戲也累積（最多 8 小時）。<b>狩獵等級越高，掉的裝備武器等級越高</b>（現在約 ${Math.max(1,st.lv-2)}～${st.lv+2+Math.floor(st.zone/10)} 級）。打太快自動推進下一關，每 250 隻怪掉 1 寶石召喚英雄。</p>
            ${lastReport?`<div class="dgReport">🎁 ${esc(lastReport)}</div>`:""}
            <div class="dgLog">${st.log.map(l=>`<div>${esc(l)}</div>`).join("")||"<div>還沒有掉落紀錄，狩獵一下就會有傳奇光柱 ✨</div>"}</div>
          </div>`;
      } else if(tab==="heroes"){
        body = `<div class="dgPanel"><h4 class="dgH">🦸 英雄隊伍 ${st.team.length}／3</h4>
          <p class="dgHint">收集英雄、自由切換上場組合。已擁有 ${Object.keys(st.heroes).length}／${HEROES.length} 位；重複召喚變碎片升星，每星戰力 +25%。</p>
          <div class="dgHeroGrid">${HEROES.map(h=>heroCard(h.id,{actions:true})).join("")}</div></div>`;
      } else if(tab==="summon"){
        const dailyDone = st.dailyGem===dayKey();
        body = `<div class="dgPanel"><h4 class="dgH">🔮 英雄召喚</h4>
          <p class="dgHint">SSR 3%・SR 17%・R 80%。新英雄直接加入收藏，重複的變碎片升星。寶石靠自動狩獵（每 250 隻 1 顆）和每日領取。</p>
          <div class="dgSummonBtns">
            <button data-summon="1" ${st.gems<SUMMON_COST?"disabled":""}>召喚 1 次<br><small>💎 ${SUMMON_COST}</small></button>
            <button data-summon="10" ${st.gems<900?"disabled":""}>召喚 10 次<br><small>💎 900</small></button>
            <button id="dgDaily" ${dailyDone?"disabled":""}>${dailyDone?"今日已領":"每日寶石"}<br><small>💎 +100</small></button>
          </div>
          ${summonResult?`<div class="dgSummonResult">${summonResult}</div>`:""}
          <div class="dgHeroGrid">${HEROES.map(h=>heroCard(h.id)).join("")}</div></div>`;
      } else if(tab==="equip"){
        if(!selHero || !st.heroes[selHero]) selHero=st.team[0];
        const inv = st.inv.slice().sort((a,b)=>itemPower(b)-itemPower(a));
        body = `<div class="dgHeroPick">${Object.keys(st.heroes).map(id=>`<button data-selhero="${id}" class="${id===selHero?"on":""}">${heroFace(id)}<span>${esc(HERO_BY[id].n)}</span></button>`).join("")}</div>
          <p class="dgHint">幫 <b>${esc(HERO_BY[selHero].n)}</b> 穿裝備（每位英雄各穿一套，背包共用）。</p>
          <div class="dgEquipGrid">${SLOTS.map(sl=>{ const it=st.heroes[selHero].equip[sl.k];
            return `<div class="dgSlot"><small>${sl.icon} ${sl.n}</small>${it?itemHtml(it,{actions:true}):`<div class="dgEmpty">還沒裝備</div>`}</div>`; }).join("")}</div>
          <div class="dgBar"><button id="dgBest">✨ 一鍵穿最強</button>
            <label>自動分解 <select id="dgAuto">
              <option value="-1" ${st.autoSalvage<0?"selected":""}>關閉</option>
              ${[0,1,2,3].map(i=>`<option value="${i}" ${st.autoSalvage===i?"selected":""}>${RAR[i].n}以下</option>`).join("")}
            </select></label></div>
          <h4 class="dgH">🎒 背包 ${inv.length}／${INV_MAX}（戰力高到低，▲是比身上強）</h4>
          ${inv.length?inv.map(it=>itemHtml(it,{actions:true,equip:true,salvage:true})).join(""):`<p class="dgHint">背包空空的，回去放置打怪就會掉裝備 🗡️</p>`}`;
      } else if(tab==="more"){
        const pts = st.paragon - st.alloc.atk - st.alloc.hp - st.alloc.spd;
        const row=(k,n,desc)=>`<div class="dgAlloc"><div><b>${n}</b><small>${desc}・已投入 ${st.alloc[k]}</small></div>
          <button data-alloc="${k}" ${pts<=0?"disabled":""}>＋1</button></div>`;
        body = `<div class="dgPanel"><h4 class="dgH">👑 巔峰等級 ${st.paragon}</h4>
          <p class="dgHint">${st.lv<LV_MAX?`角色 ${LV_MAX} 級滿級後，經驗改累積巔峰等級（現在 ${st.lv} 級）。`:"已滿級，經驗正在累積巔峰等級。"}每升 1 級巔峰得 1 點，自由分配：</p>
          <div class="dgPts">可用點數 <b>${Math.max(0,pts)}</b></div>
          ${row("atk","⚔️ 攻擊","每點攻擊 +3")}${row("hp","❤️ 生命","每點生命 +25")}${row("spd","💨 速度","每點攻擊速度 +1.5%")}
          <button id="dgResetAlloc" class="dgSub">重置分配（免費）</button></div>` + seasonHtml();
      }
      function seasonHtml(){
        seasonTouch(st);
        return `<div class="dgPanel" style="margin-top:10px"><h4 class="dgH">🏆 ${esc(st.season.key)} 賽季・${esc(seasonTitle(st.season.pts))}</h4>
          <p class="dgHint">賽季點數 <b>${st.season.pts}</b>，每月 1 日重置任務與點數，角色和裝備都保留。</p>
          ${SEASON_TASKS.map(t=>{ const cur=seasonProgress(st,t), done=cur>=t.goal, claimed=!!st.season.claimed[t.k];
            return `<div class="dgTask"><div><b>${esc(t.n)}</b><small>${fmt(Math.min(cur,t.goal))}／${fmt(t.goal)}・獎勵 ${t.pts} 點＋${fmt(t.gold)} 金</small>
              <div class="dgBar2"><i style="width:${Math.min(100,cur/t.goal*100)}%"></i></div></div>
              <button data-claim="${t.k}" ${done&&!claimed?"":"disabled"}>${claimed?"已領取":done?"領取":"未完成"}</button></div>`; }).join("")}
          <p class="dgHint">稱號：${SEASON_TITLES.map(([p,n])=>`${p}點「${n}」`).join("・")}</p></div>`;
      }
      el.innerHTML = `<div class="dgWrap">
        <div class="dgHead"><div><h3>🕯️ 喵喵地牢</h3>
          <p>狩獵 Lv.${st.lv}${st.lv>=LV_MAX?"（滿級）":""}${st.paragon?`・巔峰 ${st.paragon}`:""}・戰力 ${fmt(s.power)}・擊殺 ${fmt(st.kills)}</p></div>
          <div class="dgGold">🪙 <b>${fmt(st.gold)}</b>　💎 <b>${fmt(st.gems)}</b><small>金幣・寶石</small></div></div>
        <div class="dgExp"><i style="width:${expPct}%"></i><span>${st.lv<LV_MAX?`經驗 ${fmt(st.exp)}／${fmt(expNeed(st.lv))}`:`巔峰經驗 ${fmt(st.paragonExp)}／${fmt(paragonNeed(st.paragon))}`}</span></div>
        <div class="dgStats">
          <span>⚔️ 攻擊 ${fmt(s.atk)}</span><span>❤️ 生命 ${fmt(s.hp)}</span><span>💥 DPS ${fmt(s.dps)}</span>
          <span>🎯 暴擊 ${s.crit}%</span><span>💨 攻速 +${s.spd}%</span><span>🍀 幸運 +${s.luck}%</span>
        </div>
        <div class="dgTabs">${[["battle","⚔️ 狩獵"],["heroes","🦸 英雄"],["equip","🎒 裝備"],["summon","🔮 召喚"],["more","👑 更多"]]
          .map(([k,n])=>`<button data-tab="${k}" class="${tab===k?"on":""}">${n}</button>`).join("")}</div>
        ${loaded?body:`<p class="dgHint">載入英雄中…🦸</p>`}
      </div>`;
      bind();
    }
    function reportText(out, offline){
      if(!out || out.kills<=0) return "";
      const best = out.items.slice().sort((a,b)=>b.rar-a.rar)[0];
      return `${offline?"離線":"放置"} ${Math.floor(out.sec/60)} 分鐘：擊殺 ${fmt(out.kills)}・經驗 +${fmt(out.exp)}・金幣 +${fmt(out.gold+out.autoGold)}`
        + (out.items.length?`・裝備 ${out.items.length} 件${best&&best.rar>=3?`（${RAR[best.rar].n}「${itemName(best)}」✨）`:""}`:"")
        + (out.levels?`・升了 ${out.levels} 級🎉`:"") + (out.paragon?`・巔峰 +${out.paragon}👑`:"");
    }
    async function settle(reason){
      if(settling || !loaded) return; settling=true;
      const op = "dg"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
      try{
        let done=null;
        if(serverMode!==false && ctx.rpc){
          try{
            const r = await ctx.rpc("dungeon_heroes_settle",{p_op:op});
            const j = typeof r==="string"?JSON.parse(r):r;
            if(j && j.ok){ serverMode=true; st=norm(j.state); done=j.report||{}; }
            else if(j && j.err) throw new Error(j.err);
          }catch(e){ const m=String(e&&e.message||e);
            if(/dungeon_heroes_settle|function|schema cache|404|PGRST202/i.test(m)) serverMode=false; else throw e; }
        }
        if(!done){
          let out=null;
          const ns = await ctx.update("dungeon", s=>{
            const cur=norm(s); const now=Date.now();
            if(cur.ops.includes(op)) return undefined;
            if(!cur.lastSettle){ cur.lastSettle=now; cur.ops=cur.ops.concat(op).slice(-24); out={sec:0,kills:0,exp:0,gold:0,gems:0,items:[],levels:0,paragon:0,autoGold:0}; return cur; }
            const sec=(now-cur.lastSettle)/1000;
            out=settleLocal(cur,sec);
            cur.lastSettle = sec>OFFLINE_CAP ? now : cur.lastSettle + Math.floor(Math.min(sec,OFFLINE_CAP))*1000;
            if(out.items.length){ const best=out.items.slice().sort((a,b)=>b.rar-a.rar)[0];
              cur.log=[`${best.rar>=3?"✨":"🗡️"} 掉落 ${RAR[best.rar].n}「${itemName(best)}」（裝備等級 ${best.ilvl}）`].concat(cur.log).slice(0,12);
              cur.seasonLegend=(cur.seasonLegend||0)+out.items.filter(i=>i.rar>=3).length; }
            cur.ops=cur.ops.concat(op).slice(-24);
            return cur;
          });
          if(ns) st=norm(ns);
          done=out;
        }
        if(done && done.kills>0){
          lastReport=reportText(done, done.sec>600);
          if(done.levels||done.paragon){ SFX.level&&SFX.level(); ctx.burst&&ctx.burst(); }
          else if(done.items&&done.items.some(i=>i.rar>=3)){ SFX.level&&SFX.level(); }
        }
      }catch(e){ /* 結算失敗不打擾放置，下次再試 */ }
      settling=false; render();
    }
    async function mutate(fn, msg){
      const ns = await ctx.update("dungeon", s=>{ const cur=norm(s); seasonTouch(cur);
        const r=fn(cur); if(r===false) return undefined;
        return cur; });
      if(ns){ st=norm(ns); if(msg)ctx.toast(msg); }
      render();
    }
    function bind(){
      el.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>{ tab=b.dataset.tab; SFX.tap&&SFX.tap(); render(); }));
      el.querySelectorAll("[data-zone]").forEach(b=>b.addEventListener("click",async()=>{
        const z=st.zone+(+b.dataset.zone); if(z<1||z>st.maxZone)return;
        await mutate(cur=>{ cur.zone=z; cur.lastSettle=Date.now(); }, `前往第 ${z} 區・${zoneName(z)} 🕯️`); }));
      el.querySelectorAll("[data-equip]").forEach(b=>b.addEventListener("click",async()=>{
        await mutate(cur=>{ const i=cur.inv.findIndex(x=>x.id===b.dataset.equip); if(i<0)return false;
          const hero=cur.heroes[selHero||cur.team[0]]; if(!hero)return false; const it=cur.inv.splice(i,1)[0], old=hero.equip[it.slot]; hero.equip[it.slot]=it;
          if(old)cur.inv.push(old); }, "穿上了 ✨"); SFX.select&&SFX.select(); }));
      el.querySelectorAll("[data-salvage]").forEach(b=>b.addEventListener("click",async()=>{
        await mutate(cur=>{ const i=cur.inv.findIndex(x=>x.id===b.dataset.salvage); if(i<0)return false;
          const it=cur.inv.splice(i,1)[0]; cur.gold+=salvageGold(it); cur.salvage++; }, "分解完成 🪙"); }));
      el.querySelectorAll("[data-upgrade]").forEach(b=>b.addEventListener("click",async()=>{
        await mutate(cur=>{ const it=cur.inv.find(x=>x.id===b.dataset.upgrade)
            || Object.values(cur.heroes).flatMap(h=>SLOTS.map(sl=>h.equip[sl.k])).find(x=>x&&x.id===b.dataset.upgrade);
          if(!it||it.ilvl>=cur.lv+10)return false; const cost=upgradeCost(it);
          if(cur.gold<cost){ ctx.toast(`金幣不夠，還差 ${fmt(cost-cur.gold)} 金 🪙`); return false; }
          cur.gold-=cost; it.ilvl++; it.base=Math.max(1,Math.round(it.base*1.09));
          it.aff=it.aff.map(([k,v])=>[k, AFF_BY[k][3]==="%"?+(v*1.05).toFixed(1):Math.max(1,Math.round(v*1.05))]); },
          "強化成功，裝備等級 +1 ✨"); SFX.select&&SFX.select(); }));
      const best=el.querySelector("#dgBest");
      if(best)best.addEventListener("click",async()=>{ await mutate(cur=>{ const hero=cur.heroes[selHero||cur.team[0]]; if(!hero)return false;
        SLOTS.forEach(sl=>{ let bi=-1,bp=hero.equip[sl.k]?itemPower(hero.equip[sl.k]):-1;
          cur.inv.forEach((it,i)=>{ if(it.slot===sl.k&&itemPower(it)>bp){bp=itemPower(it);bi=i;} });
          if(bi>=0){ const it=cur.inv.splice(bi,1)[0], old=hero.equip[sl.k]; hero.equip[sl.k]=it; if(old)cur.inv.push(old); } });
      },"已穿上最強裝備 ✨"); SFX.level&&SFX.level(); });
      const auto=el.querySelector("#dgAuto");
      if(auto)auto.addEventListener("change",async()=>{ await mutate(cur=>{ cur.autoSalvage=+auto.value; },
        +auto.value<0?"自動分解已關閉":`之後${RAR[+auto.value].n}以下自動分解`); });
      el.querySelectorAll("[data-alloc]").forEach(b=>b.addEventListener("click",async()=>{
        await mutate(cur=>{ const pts=cur.paragon-cur.alloc.atk-cur.alloc.hp-cur.alloc.spd;
          if(pts<=0)return false; cur.alloc[b.dataset.alloc]++; }, "巔峰點數已分配 👑"); }));
      const reset=el.querySelector("#dgResetAlloc");
      if(reset)reset.addEventListener("click",async()=>{ await mutate(cur=>{ cur.alloc={atk:0,hp:0,spd:0}; },"分配已重置"); });

      el.querySelectorAll("[data-switch]").forEach(b=>b.addEventListener("click",()=>{
        const i=+b.dataset.switch; if(i===activeIdx) return;
        if(Date.now()<switchReadyAt){ ctx.toast("切換技能冷卻中…⏳"); return; }
        activeIdx=i; switchReadyAt=Date.now()+8000;
        const d=HERO_BY[st.team[i]];
        burstTxt=`✨ ${d.n} 切換上場！「${d.skill}」— ${d.sd}`;
        SFX.level&&SFX.level(); ctx.burst&&ctx.burst(); render();
        later(()=>{ burstTxt=""; if(tab==="battle")render(); }, 3500);
      }));
      el.querySelectorAll("[data-selhero]").forEach(b=>b.addEventListener("click",()=>{ selHero=b.dataset.selhero; render(); }));
      el.querySelectorAll("[data-team]").forEach(b=>b.addEventListener("click",async()=>{
        const id=b.dataset.team;
        if(!st.team.includes(id) && st.team.length>=3){ ctx.toast("隊伍滿 3 人，先讓一位下場 🦸"); return; }
        if(st.team.includes(id) && st.team.length<=1){ ctx.toast("隊伍至少要留一位英雄 🦸"); return; }
        await mutate(cur=>{ cur.team = cur.team.includes(id) ? cur.team.filter(x=>x!==id) : cur.team.concat(id).slice(0,3); },
          st.team.includes(id)?`${HERO_BY[id].n} 下場`:`${HERO_BY[id].n} 上場！`); }));
      el.querySelectorAll("[data-hlv]").forEach(b=>b.addEventListener("click",async()=>{
        const id=b.dataset.hlv;
        await mutate(cur=>{ const h=cur.heroes[id]; if(!h||h.lv>=100)return false;
          const cost=heroLvCost(h); if(cur.gold<cost){ ctx.toast(`金幣不夠，還差 ${fmt(cost-cur.gold)} 金 🪙`); return false; }
          cur.gold-=cost; h.lv++; }, `${HERO_BY[id].n} 升級！🎉`); SFX.select&&SFX.select(); }));
      el.querySelectorAll("[data-hstar]").forEach(b=>b.addEventListener("click",async()=>{
        const id=b.dataset.hstar;
        await mutate(cur=>{ const h=cur.heroes[id]; if(!h||h.star>=5||h.shards<starNeed(h.star))return false;
          h.shards-=starNeed(h.star); h.star++; }, `${HERO_BY[id].n} 升星！⭐`); SFX.level&&SFX.level(); }));
      const daily=el.querySelector("#dgDaily");
      if(daily)daily.addEventListener("click",async()=>{ await mutate(cur=>{
        if(cur.dailyGem===dayKey())return false; cur.dailyGem=dayKey(); cur.gems+=100; },"每日寶石 +100 💎"); });
      el.querySelectorAll("[data-summon]").forEach(b=>b.addEventListener("click",async()=>{
        const n=+b.dataset.summon, cost=n===10?900:SUMMON_COST, got=[];
        await mutate(cur=>{ if(cur.gems<cost)return false; cur.gems-=cost; cur.summons+=n;
          for(let i=0;i<n;i++){ const r=Math.random()*100, rar=r<3?2:r<20?1:0;
            const pool=HEROES.filter(h=>h.rar===rar), d=pool[(Math.random()*pool.length)|0];
            if(cur.heroes[d.id]){ const sh=[5,15,40][rar]; cur.heroes[d.id].shards+=sh; got.push({id:d.id,sh}); }
            else { cur.heroes[d.id]=normHero(null); got.push({id:d.id,sh:0}); } }
        });
        if(got.length){ summonResult=got.map(g=>{ const d=HERO_BY[g.id];
            return `<span style="--dgc:${HRAR[d.rar].c}">${heroFace(g.id)}<b>${HRAR[d.rar].n} ${esc(d.n)}</b><small>${g.sh?`重複・碎片 +${g.sh}`:"新英雄加入！🎉"}</small></span>`; }).join("");
          if(got.some(g=>HERO_BY[g.id].rar===2)){ SFX.level&&SFX.level(); ctx.burst&&ctx.burst(); } else SFX.select&&SFX.select();
          render(); }
      }));
      el.querySelectorAll("[data-claim]").forEach(b=>b.addEventListener("click",async()=>{
        const t=SEASON_TASKS.find(x=>x.k===b.dataset.claim); if(!t)return;
        await mutate(cur=>{ seasonTouch(cur);
          if(cur.season.claimed[t.k]||seasonProgress(cur,t)<t.goal)return false;
          cur.season.claimed[t.k]=1; cur.season.pts+=t.pts; cur.gold+=t.gold; },
          `賽季獎勵領取：${t.pts} 點＋${fmt(t.gold)} 金 🏆`); SFX.level&&SFX.level(); }));
    }
    let off=null;
    function startGame(){
      off=ctx.onState("dungeon",s=>{ if(s&&!settling){ st=norm(s); loaded=true; render(); } });
      ctx.getState("dungeon").then(async r=>{
        if(r&&r.state) st=norm(r.state);
        loaded=true; render();
        await settle("enter");               // 進遊戲先結算離線收益（L）
      }).catch(()=>{ loaded=true; render(); });
      every(()=>{ monIdx++; localKills++; if(tab==="battle"&&loaded&&!document.hidden)render(); }, 4000);
      every(()=>{ if(!document.hidden) settle("tick"); }, 45000);  // 放置中每 45 秒結算一次
      const vis=()=>{ if(document.hidden) settle("hide"); else settle("show"); };
      document.addEventListener("visibilitychange",vis);
      later(()=>{},0);
      return ()=>document.removeEventListener("visibilitychange",vis);
    }
    // 🔒 密碼鎖：每次進入都要輸入正確密碼才載入（不記住解鎖）
    let cleanup=null;
    el.innerHTML = `<div class="dgWrap"><div class="dgLock">
      <div class="dgLockIcon">🕯️</div><h3>🔒 喵喵地牢</h3>
      <p>這個遊戲還在準備中，輸入密碼才能進去查看</p>
      <input id="dgPw" type="password" placeholder="輸入密碼" autocomplete="off">
      <div class="err" id="dgPwErr"></div><button id="dgPwGo">進入狩獵 ⚔️</button></div></div>`;
    const tryPw = async () => { const v = el.querySelector("#dgPw").value;
      if(await sha256(v) === LOCK_HASH){ SFX.level && SFX.level(); cleanup=startGame(); }
      else { el.querySelector("#dgPwErr").textContent = "密碼不對喔 🐾"; SFX.tap && SFX.tap(); } };
    el.querySelector("#dgPwGo").addEventListener("click", tryPw);
    el.querySelector("#dgPw").addEventListener("keydown", e=>{ if(e.key==="Enter") tryPw(); });
    return ()=>{ alive=false; timers.forEach(clearTimeout); ivs.forEach(clearInterval);
      off&&off(); cleanup&&cleanup(); settle("leave"); };
  }
});
})();
