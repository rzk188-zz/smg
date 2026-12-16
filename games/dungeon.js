// 喵喵地牢：放置刷寶（自己的貓自動狩獵＋C 裝備詞綴＋L 放置），不用切換英雄、沒有英雄收集。經驗與金幣分開：打怪經驗升等級，金幣只拿來訓練/強化（沒有巔峰）；升級頁是分階段訓練（x1/x10/x100/MAX）。
// 英雄就是玩家自己的貓；單人遊玩（不要雙人/多人一起），進度每人分開不共用（各自 game_state「dungeon:uid」）。
// 放置結算優先走伺服器 RPC dungeon_owncat_settle（update_155，離線時間與收益都在伺服器算、防重送）；
// SQL 還沒部署時退回共用存檔 CAS 備援（同樣以 lastSettle 擋重複結算），部署後自動改走伺服器。
// 裝備等級跟角色等級走：掉落 ilvl ≈ 角色等級（±2，深入地圖再加成），等級越高武器裝備等級越高。
// 密碼鎖：沿用之前未公開遊戲的同一組密碼（只存 SHA-256 雜湊，每次進入都要輸入、不記住解鎖），公開前不要移除。
(function(){
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06"; // 進入密碼的 SHA-256（沿用便利商店/抽卡未公開期密碼，不明文存放）
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }

const LV_MAX = 60;                 // 滿級 60，打怪經驗升級（金幣只訓練/強化，沒有巔峰等級）
const OFFLINE_CAP = 8*3600;        // 離線收益上限 8 小時（L）
const INV_MAX = 60;
// C 裝備詞綴：白／藍／黃／傳奇橘／神話極光稜彩（最高稀有度，名稱與顏色都壓過傳奇）
// 稀有度倍率拉開：普通武器傷害太高（舊普通1.0、魔法1.18，隨機±15%時普通甚至贏魔法）。
// 新倍率普通0.70/魔法1.0/稀有1.45/傳奇2.0/神話2.45，每階差約40%＋詞綴條數差，
// 同 ilvl 普通最高也贏不了魔法最低（隨機改±8%）。舊裝備載入時 normItem 會夾回新範圍。
// 詞綴的 +攻擊／+生命也乘同一個階級倍率、隨機±8%（攻擊和血量都看階級＋等級）；%詞綴維持原範圍。
const RAR = [
  {k:"white", n:"普通", c:"#cfd3d8", aff:0, mult:0.70},
  {k:"blue",  n:"魔法", c:"#5aa9e6", aff:2, mult:1.0},
  {k:"yellow",n:"稀有", c:"#f2d24b", aff:4, mult:1.45},
  {k:"legend",n:"傳奇", c:"#ff8a2a", aff:5, mult:2.0},
  {k:"set",   n:"神話", c:"#e879f9", aff:5, mult:2.45}, // 神話：紫粉→青藍極光稜彩流光（CSS rar4），比傳奇橘更醒目
];
const itemBaseRaw = (slot,ilvl) => slot==="weapon" ? 4+Math.pow(ilvl,1.32)*1.9 : 8+Math.pow(ilvl,1.30)*3.4;
const SLOTS = [
  {k:"weapon", n:"武器", icon:"🗡️", names:["短爪刃","獵手弓","星塵法杖","月牙鐮","雷霆錘","影爪匕首"]},
  {k:"helm",   n:"頭盔", icon:"⛑️", names:["皮帽","鐵盔","巫師尖帽","夜巡兜帽","龍鱗盔","星冠"]},
  {k:"armor",  n:"護甲", icon:"🛡️", names:["布衣","皮甲","鎖子甲","秘銀甲","龍鱗甲","星辰戰袍"]},
  {k:"boots",  n:"靴子", icon:"🥾", names:["布鞋","疾風靴","影行靴","雷紋靴","龍行靴","星塵長靴"]},
  {k:"ring",   n:"戒指", icon:"💍", names:["銅戒","銀戒","翡翠戒","紅寶戒","星隕戒","命運之戒"]},
  {k:"amulet", n:"護符", icon:"🔮", names:["木符","水晶符","月光符","烈焰符","星核符","命運護符"]},
];
const SLOT_BY = Object.fromEntries(SLOTS.map(s=>[s.k,s]));
const PREFIX = ["","魔力","黃金","傳奇","神話"];
// 武器外觀系統：只能變更目前裝備武器的光效配色，造型固定為該武器原造型，不影響攻擊/詞綴/強化
const WEAPON_THEMES = [
  {k:"original", n:"原本光效", desc:"跟隨武器稀有度顏色", glow:null, blade:"#e8f1f8", grip:"#6b4423", accent:"#ffb020", metal:"#5b6b7d"},
  {k:"sakura", n:"櫻花粉", desc:"粉嫩櫻色光暈", glow:"#ff8ac2", blade:"#ffe3f0", grip:"#8a4a62", accent:"#ffd1e8", metal:"#b87a94"},
  {k:"star", n:"星空紫", desc:"紫色星塵流光", glow:"#9d6bff", blade:"#e2dcff", grip:"#4a356e", accent:"#cdbcf5", metal:"#6e5a9e"},
  {k:"ocean", n:"海洋藍", desc:"清透海水藍光", glow:"#38c8f0", blade:"#d8f4ff", grip:"#2e5a74", accent:"#a8ecff", metal:"#4a7d9e"},
  {k:"emerald", n:"翡翠綠", desc:"翠綠寶石光澤", glow:"#2ee6a8", blade:"#dcffe8", grip:"#2e5a44", accent:"#a8ffd8", metal:"#4a8a6e"},
  {k:"flame", n:"熾焰橘", desc:"燃燒火焰光暈", glow:"#ff7a26", blade:"#ffe0c2", grip:"#6e3420", accent:"#ffc44d", metal:"#8a5a44"},
  {k:"gold", n:"黃金", desc:"金光閃閃", glow:"#ffd24b", blade:"#fff0b3", grip:"#7a5a20", accent:"#ffe95a", metal:"#a8842e"},
  {k:"void", n:"虛空黑紫", desc:"深邃暗紫光芒", glow:"#7a3cff", blade:"#cfc2f5", grip:"#241a3a", accent:"#b49aff", metal:"#45335e"},
];
// 限定外觀：專屬某一種武器的造型（使用者先選 K 天使聖爪，其餘 A～J、L 未選不要自行加入）。
// 只有裝備該武器時才顯示，換其他武器自動恢復原本外觀（A 武器不能靠外觀變成 B），換回該武器再顯示。
const LIMITED_SKINS = [
  {k:"angelclaw", n:"天使聖爪", weaponKind:5, desc:"白金聖刃・天使翅膀護手・鑽石聖光粒子",
   glow:"#a8dcff", blade:"#fff8e6", grip:"#f2e7cf", accent:"#ffcf4d", metal:"#c9a24b", limited:true},
];
const WEAPON_THEME_BY = Object.fromEntries([...WEAPON_THEMES,...LIMITED_SKINS].map(t=>[t.k,t]));
function weaponSkinOf(st){
  const raw = st && st.weaponSkin && typeof st.weaponSkin==="object" ? st.weaponSkin : {};
  // 舊存檔可能有 form（把裝備武器換成其他造型）；現在一律忽略，只保留光效配色
  return { theme: WEAPON_THEME_BY[raw.theme] ? raw.theme : "original" };
}
// 個人資訊（照參考圖）：左上頭像點開「個人信息」→「變更個人檔案」→ 稱號（稀有/英雄/傳說/神話分頁）與邊框分開編輯；暱稱只顯示、不在地牢裡改
const TITLE_RAR = [
  {k:"rare", n:"稀有", c:"#2f7fc4", pct:10},
  {k:"hero", n:"英雄", c:"#9d4edd", pct:20},
  {k:"legend", n:"傳說", c:"#e06a00", pct:30},
  {k:"mythic", n:"神話", c:"#e01e37", pct:40},
];
const TITLE_RAR_BY = Object.fromEntries(TITLE_RAR.map(r=>[r.k,r]));
const titleMetric = (st,m)=> m==="lv"?(st.lv||1) : m==="stage"?(st.maxStage||st.stage||1) : m==="kills"?(st.kills||0)
  : m==="loot"?(st.loot||0) : m==="salvage"?(st.salvage||0) : m==="summons"?(st.summons||0)
  : m==="train"?(st.trainCount||0) : m==="gold"?(st.gold||0) : 0;
const TITLE_METRIC_N = {lv:"等級達到",stage:"通關關卡",kills:"累計擊殺怪物",loot:"拾取裝備",salvage:"累計分解裝備",summons:"技能召喚",train:"訓練次數",gold:"持有金幣"};
// [key, 名稱, 稀有度, 指標, 目標, 效果 atk/hp]；效果不累計，裝備中的稱號才有效（稀有10%/英雄20%/傳說30%/神話40%）
const PROFILE_TITLES = [
  ["novice","新手","rare","lv",1,"atk"],["traveler","旅人","rare","stage",20,"hp"],
  ["hunter","獵人","rare","kills",1000,"atk"],["collector","收藏家","rare","loot",50,"hp"],
  ["scrapper","廢品商人","rare","salvage",20,"atk"],["summoner","召喚學徒","rare","summons",10,"hp"],
  ["trainee","基礎紮實的","rare","train",50,"atk"],["famous","小有名氣","rare","lv",10,"hp"],
  ["supernova","超新星","hero","lv",20,"atk"],["wanderer","偏僻地方旅人","hero","stage",50,"hp"],
  ["ghost","幽靈","hero","kills",10000,"atk"],["rough","粗獷的","hero","train",300,"hp"],
  ["sturdy","結實的","hero","salvage",200,"atk"],["guide","塔之嚮導","hero","stage",90,"hp"],
  ["persistent","堅持不懈的","hero","summons",100,"atk"],["tamer","馴獸師","hero","loot",500,"hp"],
  ["adventurer","冒險家","legend","stage",140,"hp"],["nightmare","噩夢","legend","kills",50000,"atk"],
  ["strong","強者","legend","train",1000,"hp"],["boss","大哥","legend","salvage",1000,"atk"],
  ["lava","在熔岩中沐浴的","legend","stage",210,"atk"],["social","社牛","legend","summons",500,"hp"],
  ["animallover","動物愛好者","legend","loot",2000,"atk"],["veteran","熟練者","legend","lv",40,"hp"],
  ["fallen","墮落的","mythic","lv",50,"atk"],["sage","賢者","mythic","kills",200000,"hp"],
  ["bloodmoon","血月","mythic","stage",300,"atk"],["solver","解決者","mythic","summons",1000,"hp"],
  ["general","先鋒大將","mythic","stage",400,"hp"],["master","老練的","mythic","train",5000,"hp"],
  ["realman","純爺們","mythic","salvage",5000,"atk"],["dreamer","逐夢者","mythic","loot",10000,"hp"],
  ["demonhunter","惡魔獵人","mythic","lv",60,"atk"],
].map(([k,n,rar,m,need,eff])=>({k,n,rar,m,need,eff,c:TITLE_RAR_BY[rar].c,pct:TITLE_RAR_BY[rar].pct,
  req:`${TITLE_METRIC_N[m]} ${need.toLocaleString()}`, ok:st=>titleMetric(st||{},m)>=need}));
const PROFILE_TITLE_BY = Object.fromEntries(PROFILE_TITLES.map(t=>[t.k,t]));
const TITLE_ALIAS = {tower10:"traveler",tower20:"traveler",lv10:"famous",lv20:"supernova",lv30:"supernova",lv40:"veteran",lv50:"fallen",lv60:"demonhunter",kill1000:"hunter",kill10000:"ghost",salvage100:"sturdy",summon100:"persistent"};
function titleBonus(st){ let got=0;
  PROFILE_TITLES.forEach(t=>{ if(t.ok(st)) got++; });
  const eq=profileTitleOf(st); // 稱號效果不要累計：只有裝備中的稱號有效
  return {atk:eq.eff==="atk"?eq.pct:0, hp:eq.eff==="hp"?eq.pct:0, got, total:PROFILE_TITLES.length}; }
// 邊框（照參考圖格子）：基本邊框預設，其餘依進度解鎖；icon 是邊框角落裝飾
const AVATAR_FRAMES = [
  {k:"basic", n:"基本邊框", desc:"最基本且整潔的邊框", icon:"", req:"預設邊框", ok:()=>true},
  {k:"wood", n:"原木邊框", desc:"森林小屋的木頭邊框", icon:"🌿", req:"預設邊框", ok:()=>true},
  {k:"gold", n:"黃金邊框", desc:"金光閃閃的邊框", icon:"👑", req:"預設邊框", ok:()=>true},
  {k:"leaf", n:"綠葉邊框", desc:"葉子環繞的邊框", icon:"🍃", req:"最高關卡 10", ok:st=>(st.maxStage||st.stage||1)>=10},
  {k:"lava", n:"熔岩邊框", desc:"岩漿裂紋的邊框", icon:"🌋", req:"最高關卡 20", ok:st=>(st.maxStage||st.stage||1)>=20},
  {k:"ice", n:"冰晶邊框", desc:"冰晶凝結的邊框", icon:"❄️", req:"等級 Lv.15", ok:st=>(st.lv||1)>=15},
  {k:"candy", n:"糖果邊框", desc:"彩虹糖果的邊框", icon:"🍭", req:"累計擊殺 3,000", ok:st=>(st.kills||0)>=3000},
  {k:"sakura", n:"櫻花邊框", desc:"櫻花紛飛的邊框", icon:"🌸", req:"最高關卡 30", ok:st=>(st.maxStage||st.stage||1)>=30},
  {k:"ocean", n:"海洋邊框", desc:"海浪拍打的邊框", icon:"🌊", req:"等級 Lv.20", ok:st=>(st.lv||1)>=20},
  {k:"shadow", n:"影傘邊框", desc:"暗影與紅傘的邊框", icon:"☂️", req:"累計擊殺 10,000", ok:st=>(st.kills||0)>=10000},
  {k:"rose", n:"玫瑰邊框", desc:"玫瑰與黑羽的邊框", icon:"🌹", req:"最高關卡 50", ok:st=>(st.maxStage||st.stage||1)>=50},
  {k:"angel", n:"天使邊框", desc:"翅膀與雲朵的邊框", icon:"🪽", req:"等級 Lv.30", ok:st=>(st.lv||1)>=30},
  {k:"void", n:"虛空之眼邊框", desc:"虛空眼睛凝視的邊框", icon:"👁️", req:"累計擊殺 30,000", ok:st=>(st.kills||0)>=30000},
  {k:"steam", n:"蒸汽邊框", desc:"齒輪與寶石的邊框", icon:"⚙️", req:"累計分解 500 件", ok:st=>(st.salvage||0)>=500},
  {k:"archer", n:"弓手邊框", desc:"箭與箭袋的邊框", icon:"🏹", req:"最高關卡 90", ok:st=>(st.maxStage||st.stage||1)>=90},
  {k:"mage", n:"法師邊框", desc:"魔法書與法陣的邊框", icon:"📖", req:"技能召喚 300 次", ok:st=>(st.summons||0)>=300},
  {k:"swordsman", n:"劍客邊框", desc:"墨痕與長劍的邊框", icon:"🗡️", req:"等級 Lv.40", ok:st=>(st.lv||1)>=40},
  {k:"violet", n:"星空邊框", desc:"星雲流轉的邊框", icon:"⭐", req:"最高關卡 140", ok:st=>(st.maxStage||st.stage||1)>=140},
  {k:"sunrise", n:"日出邊框", desc:"朝陽升起的邊框", icon:"🌅", req:"等級 Lv.50", ok:st=>(st.lv||1)>=50},
  {k:"waterfall", n:"瀑布邊框", desc:"瀑布飛濺的邊框", icon:"💧", req:"最高關卡 210", ok:st=>(st.maxStage||st.stage||1)>=210},
  {k:"flame", n:"熾焰邊框", desc:"火焰燃燒的邊框", icon:"🔥", req:"累計擊殺 100,000", ok:st=>(st.kills||0)>=100000},
  {k:"mythic", n:"神話極光邊框", desc:"極光稜彩流光的邊框", icon:"✨", req:"等級 Lv.60", ok:st=>(st.lv||1)>=60},
];
const AVATAR_FRAME_BY = Object.fromEntries(AVATAR_FRAMES.map(f=>[f.k,f]));
function profileTitleOf(st){ const t=PROFILE_TITLE_BY[st&&st.profileTitle]||PROFILE_TITLE_BY[TITLE_ALIAS[st&&st.profileTitle]];
  return t&&t.ok(st||{}) ? t : PROFILE_TITLES[0]; }
function avatarFrameOf(st){ const f=AVATAR_FRAME_BY[st&&st.avatarFrame]; return f&&f.ok(st||{}) ? f : AVATAR_FRAMES[0]; }
// 詞綴表：[key, 名稱, 每 ilvl 基礎值, 顯示格式]；數值隨裝備等級放大，atk/hp 再乘階級倍率
const AFFIX = [
  ["atk","攻擊",.55,"+"],["hp","生命",3.2,"+"],["crit","暴擊率",.045,"%"],["critd","暴擊傷害",.16,"%"],
  ["spd","攻擊速度",.05,"%"],["gold","金幣加成",.09,"%"],["exp","經驗加成",.07,"%"],["luck","掉寶幸運",.08,"%"], // exp 是舊詞綴 key，改算金幣加成（升級用金幣）
];
const AFF_BY = Object.fromEntries(AFFIX.map(a=>[a[0],a]));
const ZONES = ["霧墓原野","枯骨小徑","幽暗礦坑","血月沼澤","沉沒神殿","熔火洞窟","霜凍墓穴","影蛛巢穴","雷霆峽谷","亡者王座",
  "深淵裂口","星隕荒原","夢魘迴廊","混沌祭壇","永夜王城","虛空邊境","諸神黃昏","世界之心","無盡深淵","命運終焉"];
const MONSTERS = ["惡魔","荒原狼","影蛛","骸骨王","毒龍","眼鏡蛇"];
// 精細兇猛怪物（原創 SVG）：犄角、獠牙、發光眼、傷疤與鱗片紋理，霧面暗色不塑膠
function monsterSvg(kind, variant){
  const o='stroke="#17110c" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
  const bodies=[
  // 0 惡魔
  `<path d="M30 36Q6 34 8 6Q24 14 36 24Z" fill="#33241a" ${o}/><path d="M70 36Q94 34 92 6Q76 14 64 24Z" fill="#33241a" ${o}/>
   <path d="M24 42L6 34l8 20Z" fill="#7a2e26" ${o}/><path d="M76 42l18-8-8 20Z" fill="#7a2e26" ${o}/>
   <path d="M50 18l10 6 14 4-3 24-8 22-13 10-13-10-8-22-3-24 14-4Z" fill="#8c352b" ${o}/>
   <path d="M50 18l10 6 14 4-3 24-8 22-13 10Z" fill="#6e271f" opacity=".65"/>
   <path d="M40 24l4 10M60 24l-4 10M50 22v12" stroke="#4d1a14" stroke-width="2" fill="none"/>
   <path d="M28 44l16-5-2 8-13 2Z" fill="#2a130f"/><path d="M72 44L56 39l2 8 13 2Z" fill="#2a130f"/>
   <path d="M31 47l11-2-3 6-8-1Z" fill="#ffcf3f"/><path d="M69 47l-11-2 3 6 8-1Z" fill="#ffcf3f"/>
   <circle cx="37" cy="47" r="2.4" fill="#c40000"/><circle cx="63" cy="47" r="2.4" fill="#c40000"/>
   <path d="M46 58l4-5 4 5M42 63q8 4 16 0" stroke="#3d1712" stroke-width="2.4" fill="none"/>
   <path d="M34 66q16 12 32 0l-5 13q-11 6-22 0Z" fill="#300d0d" ${o}/>
   <path d="M38 68l4 12 5-11M62 68l-4 12-5-11" fill="#efe3c2" ${o}/>
   <path d="M45 79l3-7 4 7M55 79l-3-7-4 7" fill="#d9c9a3"/>
   <path d="M28 56l8 7M72 56l-8 7" stroke="#e08a72" stroke-width="1.8"/>
   <path d="M18 92l8-14 6 12M82 92l-8-14-6 12" fill="#5c231c" ${o}/>`,
  // 1 荒原狼
  `<path d="M26 34L18 6l24 16ZM74 34l8-28-24 16Z" fill="#4c443c" ${o}/>
   <path d="M27 28l-4-14 13 9ZM73 28l4-14-13 9Z" fill="#7a2e2e"/>
   <path d="M50 20l18 8 10 20-10 8 6 12-14-4-10 14-10-14-14 4 6-12-10-8 10-20Z" fill="#5d5348" ${o}/>
   <path d="M50 20l18 8 10 20-10 8 6 12-14-4-10 14Z" fill="#463d34" opacity=".7"/>
   <path d="M34 30l6 10M66 30l-6 10M42 24l3 9M58 24l-3 9" stroke="#332b24" stroke-width="2"/>
   <path d="M27 45l16-6-1 8-14 3ZM73 45L57 39l1 8 14 3Z" fill="#241d17"/>
   <path d="M31 48l10-3-2 6-8-1ZM69 48l-10-3 2 6 8-1Z" fill="#ffb020"/>
   <circle cx="37" cy="48" r="2.2" fill="#140d06"/><circle cx="63" cy="48" r="2.2" fill="#140d06"/>
   <path d="M36 62q14-8 28 0l-4 12q-10 5-20 0Z" fill="#8a7a68" ${o}/>
   <path d="M43 60q7-5 14 0l-3 7h-8Z" fill="#1c1512"/>
   <path d="M34 72q16 12 32 0l-6 14q-10 5-20 0Z" fill="#3a0f12" ${o}/>
   <path d="M38 74l4 12 5-11M62 74l-4 12-5-11" fill="#f2ead2" ${o}/>
   <path d="M46 84q4-6 8 0l-4 6Z" fill="#a83a44"/>
   <path d="M24 54l10 8M28 50l8 10" stroke="#c9b8a0" stroke-width="1.8"/>`,
  // 2 影蛛
  `<g fill="none" stroke="#241a2e" stroke-width="6" stroke-linecap="round">
    <path d="M36 46L14 30 4 44"/><path d="M34 58L10 56 2 72"/><path d="M36 70L16 84 8 96"/>
    <path d="M64 46l22-16 10 14"/><path d="M66 58l24-2 8 16"/><path d="M64 70l20 14 8 12"/></g>
   <g fill="none" stroke="#4a3560" stroke-width="2"><path d="M36 46L14 30M64 46l22-16M34 58H10M66 58h24"/></g>
   <ellipse cx="50" cy="72" rx="25" ry="22" fill="#3a2948" ${o}/>
   <path d="M50 54l7 12-7 16-7-16Z" fill="#a31621" opacity=".9"/>
   <path d="M34 64q16 8 32 0M36 80q14 7 28 0" stroke="#1d1428" stroke-width="2.4" fill="none"/>
   <ellipse cx="50" cy="44" rx="19" ry="17" fill="#2c1e3a" ${o}/>
   <path d="M38 32l4 8M50 29v9M62 32l-4 8" stroke="#120c1a" stroke-width="2.4"/>
   <circle cx="40" cy="43" r="4" fill="#ff2233"/><circle cx="60" cy="43" r="4" fill="#ff2233"/>
   <circle cx="46" cy="37" r="2.4" fill="#ff5566"/><circle cx="54" cy="37" r="2.4" fill="#ff5566"/>
   <circle cx="34" cy="50" r="2" fill="#ff2233"/><circle cx="66" cy="50" r="2" fill="#ff2233"/>
   <path d="M40 56q-3 12 5 16l2-13M60 56q3 12-5 16l-2-13" fill="#d8cdb4" ${o}/>
   <path d="M44 58q6 4 12 0" stroke="#0f0a16" stroke-width="3" fill="none"/>`,
  // 3 骸骨王
  `<path d="M28 34Q8 30 12 8q14 10 22 18ZM72 34q20-4 16-26-14 10-22 18Z" fill="#8a7a5c" ${o}/>
   <path d="M50 14q24 0 26 24 1 16-10 24v14H34V62Q23 54 24 38q2-24 26-24Z" fill="#cfc2a4" ${o}/>
   <path d="M50 14q24 0 26 24 1 16-10 24v14H50Z" fill="#a99a7c" opacity=".65"/>
   <path d="M38 18l5 12-7 6M64 22l-6 9 8 5" stroke="#6e6046" stroke-width="2" fill="none"/>
   <ellipse cx="37" cy="44" rx="9" ry="11" fill="#120e0a"/><ellipse cx="63" cy="44" rx="9" ry="11" fill="#120e0a"/>
   <circle cx="37" cy="45" r="3.2" fill="#ff2d2d"/><circle cx="63" cy="45" r="3.2" fill="#ff2d2d"/>
   <path d="M50 50l6 12H44Z" fill="#241b12"/>
   <path d="M34 68h32M38 68v9M46 68v10M54 68v10M62 68v9" stroke="#5c4f38" stroke-width="2.6"/>
   <path d="M28 84q22 10 44 0M32 93q18 8 36 0" stroke="#b7a888" stroke-width="5" fill="none" stroke-linecap="round"/>
   <path d="M50 80v18" stroke="#8a7a5c" stroke-width="5"/>
   <path d="M30 56l-8 8M70 56l8 8" stroke="#6e6046" stroke-width="2"/>`,
  // 4 毒龍
  `<path d="M34 30Q14 22 16 2q16 10 26 20ZM66 30q20-8 18-28-16 10-26 20Z" fill="#d8c9a3" ${o}/>
   <path d="M24 44L4 34l6 24ZM76 44l20-10-6 24Z" fill="#274d3a" ${o}/>
   <path d="M50 16l16 10 12 22-12 10 8 16-16-6-8 14-8-14-16 6 8-16-12-10 12-22Z" fill="#2f6b4c" ${o}/>
   <path d="M50 16l16 10 12 22-12 10 8 16-16-6-8 14Z" fill="#214f38" opacity=".7"/>
   <path d="M36 30q6 6 12 2M52 32q6 4 12-2M34 40q7 6 14 2M52 42q7 4 14-2" stroke="#173d29" stroke-width="2.2" fill="none"/>
   <path d="M27 47l17-7-2 9-14 3ZM73 47L56 40l2 9 14 3Z" fill="#12291c"/>
   <path d="M31 50l11-3-3 7-8-2ZM69 50l-11-3 3 7 8-2Z" fill="#ffe14d"/>
   <path d="M37 48v6M63 48v6" stroke="#100c06" stroke-width="2.6"/>
   <path d="M38 64q12-7 24 0l-3 9H41Z" fill="#3d8560" ${o}/>
   <circle cx="45" cy="63" r="2.4" fill="#10241a"/><circle cx="55" cy="63" r="2.4" fill="#10241a"/>
   <path d="M36 74q14 11 28 0l-5 13q-9 5-18 0Z" fill="#2c0d10" ${o}/>
   <path d="M40 76l4 11 5-10M60 76l-4 11-5-10" fill="#f4ecd4" ${o}/>
   <path d="M46 85q4-6 8 0l-4 7Z" fill="#b03a48"/>
   <path d="M28 58q-10 2-14-6M72 58q10 2 14-6" stroke="#9fd8b8" stroke-width="2.4" fill="none" opacity=".8"/>`,
  // 5 眼鏡蛇
  `<path d="M50 8q30 8 32 38 1 26-16 38H34Q17 72 18 46 20 16 50 8Z" fill="#4c5a2e" ${o}/>
   <path d="M50 8q30 8 32 38 1 26-16 38H50Z" fill="#39451f" opacity=".7"/>
   <path d="M30 30q20-12 40 0M27 48q23-12 46 0M31 66q19-10 38 0" stroke="#2a3318" stroke-width="2.4" fill="none"/>
   <ellipse cx="34" cy="42" rx="7" ry="12" fill="#202812" opacity=".8"/><ellipse cx="66" cy="42" rx="7" ry="12" fill="#202812" opacity=".8"/>
   <path d="M50 24l13 10 5 20-8 16H40l-8-16 5-20Z" fill="#66753a" ${o}/>
   <path d="M34 44l13-5-1 8-11 2ZM66 44L53 39l1 8 11 2Z" fill="#1c2410"/>
   <path d="M37 47l9-2-2 6-7-2ZM63 47l-9-2 2 6 7-2Z" fill="#ffd23f"/>
   <path d="M41 46v5M59 46v5" stroke="#0c0f06" stroke-width="2.4"/>
   <path d="M40 62q10 8 20 0l-4 12q-6 4-12 0Z" fill="#2c0d10" ${o}/>
   <path d="M43 64l3 10 4-9M57 64l-3 10-4-9" fill="#f4ecd4" ${o}/>
   <path d="M50 74v10M50 84l-7 8M50 84l7 8" stroke="#c22e3e" stroke-width="3" fill="none" stroke-linecap="round"/>
   <path d="M22 92q28-10 56 0" stroke="#39451f" stroke-width="7" fill="none" stroke-linecap="round"/>`
  ];
  const kk=((kind%6)+6)%6, sc=(kk===1||kk===5)?1.3:1;
  const vv=((variant|0)%3+3)%3; // 變體：同種怪加不同配件＋色調，場上 16 隻（6 種 x 3 變體）不會重複長一樣
  const acc = vv===1 ? `<path d="M34 16 L40 4 L48 13 L55 2 L61 13 L68 5 L66 18Z" fill="#ffb020" stroke="#241a12" stroke-width="2.4" stroke-linejoin="round"/>`
    : vv===2 ? `<path d="M16 52 Q-2 40 4 22 Q16 34 24 40Z M84 52 Q102 40 96 22 Q84 34 76 40Z" fill="#3a2a4e" stroke="#17110c" stroke-width="2.4" stroke-linejoin="round"/><path d="M30 88 L38 78 L46 88 L54 78 L62 88 L70 78 L74 90 L26 90Z" fill="#c22e3e" stroke="#241a12" stroke-width="2"/>` : "";
  const hue = vv===1 ? "hue-rotate(36deg) saturate(1.15)" : vv===2 ? "hue-rotate(-42deg) saturate(1.2)" : "none";
  return `<svg viewBox="0 0 100 100" aria-hidden="true" style="transform:scale(${sc});filter:${hue}"><ellipse cx="50" cy="94" rx="30" ry="6" fill="#000" opacity=".28"/>${bodies[kk]}${acc}</svg>`;
}
// 塔樓分區：1區塔樓起點1-20、2區沙漠21-50，之後每區關卡數遞增；每10關BOSS關、區尾大BOSS
const AREAS = [["塔樓起點",20],["沙漠",50],["霧墓原野",90],["血月沼澤",140],["熔火洞窟",210],
  ["霜凍墓穴",290],["影蛛巢穴",380],["雷霆峽谷",480],["深淵裂口",590],["命運終焉",720]];
function areaOf(stage){ let start=1;
  for(let i=0;i<AREAS.length;i++){ if(stage<=AREAS[i][1]) return {idx:i+1,name:AREAS[i][0],start,end:AREAS[i][1]}; start=AREAS[i][1]+1; }
  const extra=Math.floor((stage-721)/150), st0=721+extra*150;
  return {idx:11+extra,name:"命運終焉・"+(extra+2)+"週目",start:st0,end:st0+149}; }
const effOf = stage => 1+(stage-1)/18;              // 怪物強度換算（關卡難度調高：強度隨關卡長得更快）
const isBossStage = stage => stage%10===0;
const stageQuota = stage => isBossStage(stage) ? 1 : 12 + ((stage*7)%5)*4 + Math.min(12, Math.floor((stage-1)/60)*2); // 每關怪物量不同：普通關約12~40隻輪替、越後面越多；BOSS關只有BOSS一隻
const bossHpMult = stage => stage===areaOf(stage).end ? 36 : 22; // BOSS血量：普通BOSS22倍、區尾大BOSS36倍
const bossDpsMult = stage => stage===areaOf(stage).end ? 5 : 3.6; // BOSS傷害：普通BOSS3.6倍、區尾大BOSS5倍
const stageLvReq = stage => Math.min(LV_MAX, 1+Math.floor(stage/9)); // 進下一關等級門檻提高
const expNeed = lv => lv>=LV_MAX ? Infinity : Math.round(60*Math.pow(lv,1.6)); // 升下一級經驗：Lv14 約 4.1k、Lv30 約 1.4 萬、Lv50 約 3.1 萬（約放置 5-8 分鐘一級）
const monExp = z => Math.round(5*Math.pow(1.18,z-1) + z); // 每隻怪經驗隨區數成長，金幣另外算、只拿來訓練
// 訓練階段（升級頁）：每階段一組屬性、各自有上限，前一階段全部練滿才解鎖下一階段；花金幣訓練（x1/x10/x100/MAX）
const TRAIN_STATS = {
  atk:{n:"攻擊力提升", icon:"🗡️", pct:true}, hp:{n:"體力提升", icon:"❤️", pct:true},
  hit:{n:"命中", icon:"🎯", pct:false}, spd:{n:"攻擊速度", icon:"💨", pct:true},
  crit:{n:"暴擊率", icon:"💥", pct:true}, critd:{n:"暴擊傷害", icon:"🔥", pct:true},
  gold:{n:"金幣加成", icon:"🪙", pct:true}, luck:{n:"掉寶幸運", icon:"🍀", pct:true},
};
// cap=該階段每項上限；stats 值=練滿時總加成（atk/hp/spd/crit/critd/gold/luck 為 %，hit 為點數）
const TRAIN_STAGES = [
  {cap:150,  stats:{atk:18, hp:18, hit:45}},
  {cap:300,  stats:{atk:18, hp:18, hit:45, spd:9}},
  {cap:500,  stats:{atk:24, hp:24, hit:60, crit:4.8}},
  {cap:1000, stats:{atk:36, hp:36, hit:90, critd:24}},
  {cap:1500, stats:{atk:45, hp:45, spd:12, crit:6, critd:30}},
  {cap:2500, stats:{atk:60, hp:60, hit:120, gold:30, luck:20}},
];
const trainKey = (stage,k) => stage+":"+k;
const trainLv = (st,stage,k) => Math.max(0, Math.min(TRAIN_STAGES[stage-1].cap, (st.train&&st.train[trainKey(stage,k)])|0));
const trainStageDone = (st,stage) => Object.keys(TRAIN_STAGES[stage-1].stats).every(k=>trainLv(st,stage,k)>=TRAIN_STAGES[stage-1].cap);
const trainUnlocked = (st,stage) => stage<=1 || trainStageDone(st,stage-1);
function trainBonus(st){
  const b={atk:0,hp:0,hit:0,spd:0,crit:0,critd:0,gold:0,luck:0};
  TRAIN_STAGES.forEach((sg,i)=>{ Object.entries(sg.stats).forEach(([k,total])=>{
    b[k]+= total * trainLv(st,i+1,k) / sg.cap; }); });
  return b;
}
const trainCost1 = (stage,lv) => Math.round(25*Math.pow(2.2,stage-1)*(1+lv/25)*(1+lv/300)); // 每級金幣，越練越貴、後段更貴
function trainBuyPlan(st,stage,k,want){ // want: 1/10/100，0=MAX（金幣能買多少買多少）
  const cap=TRAIN_STAGES[stage-1].cap, cur=trainLv(st,stage,k);
  let n=0,cost=0; const limit = want===0? cap-cur : Math.min(want,cap-cur);
  while(n<limit){ const c=trainCost1(stage,cur+n); if(cost+c>st.gold) break; cost+=c; n++; }
  return {n,cost,cur,cap};
}
const fmt = n => Math.floor(n||0).toLocaleString("zh-TW"); // 戰力/血量一律完整數字，不縮成萬/億
const fmtGold = n => Math.floor(n||0).toLocaleString("zh-TW"); // 金幣一律完整數字，不縮成萬/億
const dayKey = () => { const d=new Date(Date.now()+8*3600e3); return d.toISOString().slice(0,10); };
// 技能召喚：12 招各有招式/效果/特效，B80% A17% S3%，100 抽保底 S；技能傷害再大幅調低（B x0.55~0.70、A x0.70~1.00、S x1.15~1.65），且單招對同一隻怪有上限（B 怪血30%/A40%/S55%），滿血怪不會被一招秒；重複抽到不累加等級，改給技能碎片、手動合成升級（每級傷害 +5%，上限 10 級）
// 單抽 1 張召喚券、10 抽 10 張、每日免費 1 抽；召喚券靠擊殺（每 150 隻 1 張）與 BOSS（每隻 2 張）獲得，開局送 10 張
const SKILL_POOL = [
  {k:"whirl", n:"肉球旋風", icon:"🌀", g:"B", c:"#c77dff", cd:3400, mult:.70, targets:8,  fx:"spin",    desc:"旋轉撲擊，打周圍 8 隻怪"},
  {k:"flame", n:"烈焰爪",   icon:"🔥", g:"B", c:"#ff7a1a", cd:3000, mult:.62, targets:6,  fx:"fire",    desc:"火焰爪痕，附帶燃燒持續傷害"},
  {k:"frost", n:"霜凍爪",   icon:"❄️", g:"B", c:"#5ac8fa", cd:3600, mult:.55, targets:8,  fx:"frost",   desc:"冰晶爆裂，怪群移動變慢"},
  {k:"poison",n:"毒霧爆",   icon:"☠️", g:"B", c:"#57d977", cd:3200, mult:.62, targets:8,  fx:"poison",  desc:"毒霧擴散，附帶中毒持續傷害"},
  {k:"thunder",n:"雷霆爪",  icon:"⚡", g:"A", c:"#ffe14d", cd:3800, mult:.88, targets:10, fx:"bolt",    desc:"閃電連鎖，跳打 10 隻怪"},
  {k:"moon",  n:"月牙斬",   icon:"🌙", g:"A", c:"#7ae0ff", cd:3400, mult:.92, targets:6,  fx:"moon",    desc:"月牙劍氣橫掃前方"},
  {k:"meteor",n:"星隕擊",   icon:"☄️", g:"A", c:"#ff8ac2", cd:4200, mult:1.00, targets:8,  fx:"meteor",  desc:"流星雨砸落怪群"},
  {k:"holy",  n:"聖光治癒", icon:"✨", g:"A", c:"#fff3c4", cd:5000, mult:.70, targets:8,  fx:"holy",    desc:"聖光打怪，同時回復 18% 生命"},
  {k:"shadow",n:"影分身斬", icon:"🥷", g:"S", c:"#9d6bff", cd:4500, mult:1.25, targets:12, fx:"shadow",  desc:"三個分身同時斬擊 12 隻怪"},
  {k:"quake", n:"地裂震",   icon:"🌋", g:"S", c:"#ff9a3c", cd:4800, mult:1.30, targets:12, fx:"quake",   desc:"地面裂開震波，怪群被震暈變慢"},
  {k:"tornado",n:"龍捲風暴",icon:"🌪️", g:"S", c:"#3fd8c8", cd:4600, mult:1.15, targets:14, fx:"tornado", desc:"龍捲風把怪群吸過來絞殺"},
  {k:"judge", n:"終焉審判", icon:"👑", g:"S", c:"#ff2d55", cd:5500, mult:1.65, targets:16, fx:"judge",   desc:"紅色 X 斬全場，最高傷害"},
];
const SKILL_BY = Object.fromEntries(SKILL_POOL.map(x=>[x.k,x]));
const skillMultOf = (sk,lv) => sk.mult*(1+Math.max(0,(lv||1)-1)*.05); // 技能每級 +5%（滿級 +45%），不會越升越秒
const skillCapOf = sk => sk.g==="S" ? .55 : sk.g==="A" ? .40 : .30; // 單招對同一隻怪上限：B 怪血30%/A40%/S55%，滿血不被一招秒
const skillLvOf = (st,k) => Math.max(0, Math.min(10, (st.skills&&st.skills[k])|0));
const skillFragOf = (st,k) => Math.max(0, (st.skillFrag&&st.skillFrag[k])|0);
const SKILL_SYNTH_COSTS=[0,5,10,18,30,48,75,115,170,250]; const skillSynthCost = lv => lv>=10 ? 0 : SKILL_SYNTH_COSTS[lv]; // 合成碎片越高等越多：Lv1→2要5、2→3要10、3→4要18、4→5要30、5→6要48、6→7要75、7→8要115、8→9要170、9→10要250（滿級共721片）
// 任務：每日（台灣日期）/每週（週一）重複，進度用累計數差值算，重置時拍快照；獎勵金幣＋召喚券
const DAILY_TASKS = [
  {k:"kills", n:"擊殺怪物 500 隻", goal:500, gold:3000, tickets:1},
  {k:"loot", n:"拾取裝備 10 件", goal:10, gold:2000, tickets:0},
  {k:"salvage", n:"分解裝備 5 件", goal:5, gold:2000, tickets:0},
  {k:"summon", n:"技能召喚 1 次", goal:1, gold:0, tickets:1},
  {k:"train", n:"訓練 10 級", goal:10, gold:3000, tickets:0},
];
const WEEKLY_TASKS = [
  {k:"kills", n:"擊殺怪物 5,000 隻", goal:5000, gold:30000, tickets:5},
  {k:"loot", n:"拾取裝備 80 件", goal:80, gold:20000, tickets:3},
  {k:"salvage", n:"分解裝備 40 件", goal:40, gold:20000, tickets:3},
  {k:"summon", n:"技能召喚 10 次", goal:10, gold:0, tickets:5},
  {k:"train", n:"訓練 100 級", goal:100, gold:30000, tickets:3},
  {k:"stage", n:"推進 20 關", goal:20, gold:40000, tickets:5},
];
function weekKey(){ const d=new Date(Date.now()+8*3600e3); const day=(d.getUTCDay()+6)%7;
  d.setUTCDate(d.getUTCDate()-day); return d.toISOString().slice(0,10); } // 本週一（台灣）
const questMetrics = st => ({ kills:st.kills|0, loot:st.loot|0, salvage:st.salvage|0,
  summon:st.summons|0, train:st.trainCount|0, stage:st.maxStage|0 });
function questProgress(st, scope, t){
  const base=(st.quest&&st.quest[scope]&&st.quest[scope].base)||{};
  return Math.max(0, questMetrics(st)[t.k]-(base[t.k]|0));
}
function rollSkill(st){ // 回傳技能物件；保底計數寫回 st.summonPity
  st.summonPity = Math.max(0, st.summonPity|0);
  let g; const r=Math.random()*100;
  if(st.summonPity>=99) g="S"; // 100 抽保底：第 100 抽必出 S，進度保留
  else g = r<3?"S" : r<20?"A" : "B";
  st.summonPity = g==="S" ? 0 : st.summonPity+1;
  const pool=SKILL_POOL.filter(x=>x.g===g);
  return pool[(Math.random()*pool.length)|0];
}


function normItem(it){
  if(!it || typeof it!=="object" || !SLOT_BY[it.slot]) return null;
  const rar = Math.max(0,Math.min(4,it.rar|0)), ilvl = Math.max(1,Math.min(999,it.ilvl|0||1));
  const enh=Math.max(0,Math.min(999,it.enh|0)); // 強化次數：只加傷害/屬性，不改裝備等級
  // +攻擊／+生命詞綴乘階級倍率：舊裝備夾回 基礎值×ilvl×階級倍率×強化成長 的 ±8% 範圍
  const aff = Array.isArray(it.aff) ? it.aff.filter(a=>Array.isArray(a)&&AFF_BY[a[0]]).slice(0,6).map(a=>{
    const v=+a[1]||0;
    if(a[0]!=="atk" && a[0]!=="hp") return [a[0],v];
    const exp=AFF_BY[a[0]][2]*ilvl*RAR[rar].mult*Math.pow(1.05,enh);
    return [a[0], Math.max(1,Math.round(Math.min(exp*1.08,Math.max(exp*.92,v||exp))))];
  }) : [];
  // 稀有度傷害修復：把 base 夾回該稀有度新倍率的 ±8% 範圍（含強化倍率），
  // 舊普通武器太高會自動降下來、舊神話太低會補上；已在範圍內的不動（可重複載入）。
  const expect=itemBaseRaw(it.slot,ilvl)*RAR[rar].mult*Math.pow(1.09,enh);
  const base=Math.max(1,Math.round(Math.min(expect*1.08,Math.max(expect*.92,+it.base||expect))));
  return { id:String(it.id||Math.random().toString(36).slice(2,10)), slot:it.slot, rar, ilvl,
    kind: it.kind==null ? Math.min(5,Math.floor(ilvl/12)) : Math.max(0,Math.min(5,it.kind|0)), // 武器種類獨立隨機、無等級限制（舊裝備依 ilvl 推定）
    enh, base, aff, seed:it.seed|0 };
}
function norm(st){
  st = st && typeof st==="object" ? st : {};
  // 舊版英雄裝備遷移：所有英雄身上＋舊 equip 合併，每部位留戰力最高的一件穿在自己的貓身上，其餘回背包
  const worn = [];
  SLOTS.forEach(sl=>{ const it=normItem(st.equip&&st.equip[sl.k]); if(it) worn.push(it); });
  if(st.heroes && typeof st.heroes==="object") Object.values(st.heroes).forEach(h=>{
    if(h && h.equip) SLOTS.forEach(sl=>{ const it=normItem(h.equip[sl.k]); if(it) worn.push(it); }); });
  const equip = {}, seen = new Set(), extra = [];
  worn.sort((a,b)=>itemPower(b)-itemPower(a)).forEach(it=>{
    if(seen.has(it.id)) return; seen.add(it.id);
    if(!equip[it.slot]) equip[it.slot]=it; else extra.push(it); });
  const inv = extra.concat((Array.isArray(st.inv)?st.inv:[]).map(normItem).filter(Boolean))
    .filter(it=>{ if(seen.has(it.id) && !extra.includes(it)) return false; seen.add(it.id); return true; });
  // v4：巔峰移除、升級改用金幣。舊巔峰等級一次折算金幣退還（每級 1 萬），之後不再有巔峰/分配
  const paragonRefund = (st.v|0)<4 ? Math.max(0,st.paragon|0)*10000 : 0;
  const train={};
  if(st.train && typeof st.train==="object") TRAIN_STAGES.forEach((sg,i)=>{
    Object.keys(sg.stats).forEach(k=>{ const v=Math.max(0,Math.min(sg.cap, st.train[trainKey(i+1,k)]|0));
      if(v) train[trainKey(i+1,k)]=v; }); });
  const qRaw = st.quest && typeof st.quest==="object" ? st.quest : {};
  const qMetrics = { kills:st.kills|0, loot:st.loot|0, salvage:st.salvage|0, summon:st.summons|0,
    train:st.trainCount|0, stage:Math.max(1, st.maxStage|0 || st.stage|0 || (Math.max(1,st.maxZone|0||st.zone|0||1)*20)) };
  const quest={};
  [["day",dayKey()],["week",weekKey()]].forEach(([scope,key])=>{
    const old=qRaw[scope];
    quest[scope] = (old && old.key===key && old.base)
      ? { key, base:old.base, claimed:(old.claimed&&typeof old.claimed==="object")?old.claimed:{} }
      : { key, base:{...qMetrics}, claimed:{} }; // 跨日/跨週自動重置，進度從現在開始算
  });
  const skills={};
  if(st.skills && typeof st.skills==="object") SKILL_POOL.forEach(sk=>{
    const v=Math.max(0,Math.min(10, st.skills[sk.k]|0)); if(v) skills[sk.k]=v; });
  if(!Object.keys(skills).length) skills.whirl=1;
  const skillFrag={};
  if(st.skillFrag && typeof st.skillFrag==="object") SKILL_POOL.forEach(sk=>{
    const v=Math.max(0,Math.min(9999, st.skillFrag[sk.k]|0)); if(v) skillFrag[sk.k]=v; });
  // 圖鑑：怪物（6 種 x 3 變體）、技能（擁有就解鎖）、裝備稀有度分開（36 種 x 5 稀有度各自收集，撿過就記錄、分解也不消失）
  // dex.equip[key] 是稀有度 bitmask（bit r = 撿過稀有度 r）；v7 前存的是最高稀有度，載入時換算成該級以下全收集
  const dexRaw = st.dex && typeof st.dex==="object" ? st.dex : {};
  const dex = { mon:{}, skill:{}, equip:{} };
  MONSTERS.forEach((_,k)=>{ for(let v=0;v<3;v++) dex.mon[k+":"+v]=1; });
  Object.keys(skills).forEach(k=>dex.skill[k]=skills[k]);
  const seedDexItem = it=>{ if(!it)return; const key=dexItemKey(it);
    dex.equip[key]=(dex.equip[key]|0)|(1<<Math.max(0,Math.min(4,it.rar|0))); };
  if(dexRaw.equip && typeof dexRaw.equip==="object") Object.entries(dexRaw.equip).forEach(([k,v])=>{
    if(!/^(weapon|helm|armor|boots|ring|amulet):[0-5]$/.test(k)) return;
    const mask=(st.v|0)<7 ? ((v|0)>=0&&(v|0)<=4 ? (1<<((v|0)+1))-1 : 0) : (v|0)&31;
    if(mask) dex.equip[k]=mask; });
  Object.values(equip).forEach(seedDexItem); inv.forEach(seedDexItem);
  // 關卡預設：只有真的舊版存檔（有 zone 進度/擊殺/等級）才用 zone*20 換算，新存檔從第 1 關開始
  const legacyStage=((st.zone|0)>1||(st.kills|0)>0||(st.lv|0)>1) ? Math.max(1,st.zone|0||1)*20 : 1;
  const legacyMax=((st.maxZone|0)>1||(st.kills|0)>0||(st.lv|0)>1) ? Math.max(1,st.maxZone|0||st.zone|0||1)*20 : 1;
  let stage0=Math.max(1, st.stage|0 || legacyStage);
  let maxStage0=Math.max(stage0, st.maxStage|0 || legacyMax);
  // 卡關修復：被舊版預設丟到 20 關 BOSS 的新玩家（等級低、擊殺少，不可能真的打到 20 關）送回第 1 關
  if(stage0===20 && maxStage0===20 && (st.lv|0)<=3 && (st.kills|0)<100){ stage0=1; maxStage0=1; }
  return { v:7, train, skills, skillFrag, dex, weaponSkin:weaponSkinOf(st),
    profileTitle: PROFILE_TITLE_BY[st.profileTitle] ? st.profileTitle : (TITLE_ALIAS[st.profileTitle]||"novice"),
    avatarFrame: AVATAR_FRAME_BY[st.avatarFrame] ? st.avatarFrame : "basic",
    skillEq: skills[st.skillEq] ? st.skillEq : "whirl",
    tickets: st.tickets==null ? 10 : Math.max(0, st.tickets|0),
    summonPity: Math.max(0, Math.min(29, st.summonPity|0)),
    summonDay: typeof st.summonDay==="string" ? st.summonDay : "",
    summons: Math.max(0, st.summons|0), trainCount: Math.max(0, st.trainCount|0), quest, exp:Math.max(0,Math.floor(+st.exp||0)), lv:Math.max(1,Math.min(LV_MAX,st.lv|0||1)),
    gold:Math.max(0,Math.floor(+st.gold||0))+paragonRefund,
    stage:stage0, maxStage:maxStage0,
    stageKills:stage0===1&&maxStage0===1&&(st.stage|0)===20 ? 0 : Math.max(0,st.stageKills|0),
    zone:effOf(stage0), area:areaOf(stage0).idx, maxZone:areaOf(maxStage0).idx,
    kills:Math.max(0,st.kills|0), loot:Math.max(0,st.loot|0), salvage:Math.max(0,st.salvage|0),
    equip, inv:inv.slice(0,INV_MAX),
    autoSalvage:Math.max(-1,Math.min(3, st.autoSalvage==null?-1:st.autoSalvage|0)), // -1 不自動分解，0..3 分解該稀有度以下
    lastSettle:Math.max(0,+st.lastSettle||0), ops:Array.isArray(st.ops)?st.ops.slice(-24):[],
    log:Array.isArray(st.log)?st.log.slice(0,12).map(x=>String(x).replaceAll("套裝","神話")):[] }; // 舊存檔/伺服器日誌的「套裝」一律顯示神話
}
function itemPower(it){
  if(!it) return 0;
  let p = it.slot==="weapon" ? it.base*6 : it.base*1.6;
  it.aff.forEach(([k,v])=>{ p += k==="atk"?v*6 : k==="hp"?v*.5 : k==="crit"?v*90 : k==="critd"?v*22 : k==="spd"?v*70 : v*14; });
  return Math.round(p);
}
const itemKind = it => it.kind==null ? Math.min(5,Math.floor(it.ilvl/12)) : Math.max(0,Math.min(5,it.kind|0));
function itemName(it){
  const s = SLOT_BY[it.slot];
  return (PREFIX[it.rar]?PREFIX[it.rar]+"・":"") + s.names[itemKind(it)]; // 六種武器任何等級都有機會拿到
}
function dexItemKey(it){ return it.slot+":"+itemKind(it); }
function statsOf(st){
  // 自己的貓：基礎攻擊/生命隨狩獵等級成長，再加身上裝備
  let atk=16+st.lv*8, hp=140+st.lv*55, crit=5, critd=50, spd=0, gold=0, luck=0, exp=0;
  SLOTS.forEach(sl=>{ const it=st.equip[sl.k]; if(!it)return;
    if(sl.k==="weapon")atk+=it.base; else hp+=it.base;
    it.aff.forEach(([k,v])=>{ if(k==="atk")atk+=v; else if(k==="hp")hp+=v; else if(k==="crit")crit+=v;
      else if(k==="critd")critd+=v; else if(k==="spd")spd+=v; else if(k==="gold")gold+=v;
      else if(k==="exp")exp+=v; else if(k==="luck")luck+=v; }); }); // 經驗詞綴只加經驗，不加金幣
  const tb=trainBonus(st); // 訓練加成：攻擊/體力 %、命中轉攻擊、攻速/暴擊/暴傷/金幣/幸運直接加
  const titleB=titleBonus(st); // 稱號效果不累計：裝備中的稱號才有效（稀有10%/英雄20%/傳說30%/神話40% 攻擊或體力）
  atk*=1+tb.atk/100+tb.hit*.0005+titleB.atk/100; hp*=1+tb.hp/100+titleB.hp/100;
  crit+=tb.crit; critd+=tb.critd; spd+=tb.spd; gold+=tb.gold; luck+=tb.luck;
  crit = Math.min(75,crit);
  const dps = atk*(1+spd/100)*(1+crit/100*critd/100);
  return { atk:Math.round(atk), hp:Math.round(hp), crit:+crit.toFixed(1), critd:Math.round(critd),
    spd:+spd.toFixed(1), gold:Math.round(gold), luck:Math.round(luck), exp:Math.round(exp), hit:Math.round(tb.hit),
    dps:Math.round(Math.max(1,dps)), power:Math.round(dps*4 + hp*.6), atkUp:Math.round(tb.atk+titleB.atk), hpUp:Math.round(tb.hp+titleB.hp), titleAtk:titleB.atk, titleHp:titleB.hp };
}
// 怪物強度隨區數成長；擊殺時間 = 怪血量 / DPS（放置自動打，不用操作）
const monHp = z => Math.round(30*Math.pow(1.27,z-1) + z*16); // 怪血調高：後期關卡要靠訓練/裝備才推得動
const monGold = z => Math.round(4*Math.pow(1.30,z-1) + z);
function killSeconds(st){ return stageKillSeconds(st, st.stage); }
const stageMonHp = stage => Math.round(monHp(effOf(stage)) * (isBossStage(stage)?bossHpMult(stage):1)); // BOSS只有一隻但血量超高
const stageMonDps = stage => monDps(effOf(stage)) * (isBossStage(stage)?bossDpsMult(stage):1); // BOSS傷害也高
function stageKillSeconds(st, stage){ const s=statsOf(st); return Math.max(1.05, Math.min(isBossStage(stage)?90:16, stageMonHp(stage)/Math.max(1,s.dps))); }
// 玩家血條：怪物會打玩家（每秒傷害隨區數成長），玩家每秒回 1.2% 最大生命；
// 淨傷害太高會死亡，死亡復活要 10 秒、且打不過就不能進下一關（要先變強）
const monDps = z => 3.2*Math.pow(1.23,z-1) + z*1.2; // 怪傷調高：圍攻扣血更有感
const REGEN = .012, REVIVE_SEC = 10;
function killsBeforeDeath(st, z){
  const s=statsOf(st), net=monDps(z)-s.hp*REGEN;
  if(net<=0) return Infinity;
  const ks=Math.max(1.05, Math.min(16, monHp(z)/Math.max(1,s.dps)));
  return s.hp/(net*ks);
}
function killsBeforeDeathStage(st, stage){
  const s=statsOf(st), net=stageMonDps(stage)-s.hp*REGEN;
  if(net<=0) return Infinity;
  return s.hp/(net*stageKillSeconds(st,stage));
}
function canClearStage(st, stage){ // 能不能一命打完這一關：等級夠、打得夠快、活著殺滿本關需求（BOSS要活著單挑贏）
  if(st.lv<stageLvReq(stage)) return false;
  const ks=stageKillSeconds(st,stage);
  if(isBossStage(stage) ? ks>35 : ks>=1.55) return false;
  return killsBeforeDeathStage(st,stage) >= stageQuota(stage);
}
function canAdvanceStage(st, next){ return canClearStage(st,next); }
// 擊殺推進關卡：每關需求不同（BOSS只有1隻）；死亡就從失敗的這一關重新挑戰（本關進度歸零），打不贏就停在這關刷變強
function advanceStages(st, kills, out){
  let remain=kills; out=out||{}; out.bossGold=out.bossGold||0; out.bossExp=out.bossExp||0; out.bosses=out.bosses||0;
  for(let guard=0; guard<500; guard++){
    const quota=stageQuota(st.stage), need=Math.max(0,quota-(st.stageKills||0));
    const deathCycle=Math.floor(killsBeforeDeathStage(st,st.stage)); // 一命能殺幾隻，死掉本關進度歸零重來
    if(!canClearStage(st,st.stage)){
      if(isBossStage(st.stage) && st.stage>1){ // BOSS打不過退回上一關刷，變強後打完上一關再挑戰BOSS
        st.stage--; st.stageKills=remain%stageQuota(st.stage); break; }
      const total=(st.stageKills||0)+remain;
      st.stageKills = deathCycle>0 ? total%deathCycle : 0; // 死亡重挑戰：只留最後一次嘗試的進度，BOSS打不贏就0/1
      if(st.stageKills>=quota) st.stageKills=0;
      break;
    }
    if(remain<need){ st.stageKills=(st.stageKills||0)+remain; break; }
    remain-=need;
    if(isBossStage(st.stage)){
      const areaEnd = st.stage===areaOf(st.stage).end;
      out.bossGold += Math.round(monGold(st.zone)*(areaEnd?300:120));
      out.bossExp  += Math.round(monExp(st.zone)*(areaEnd?300:120));
      out.bosses++;
    }
    st.stage++; st.stageKills=0;
    st.maxStage=Math.max(st.maxStage||1, st.stage);
  }
  st.zone=effOf(st.stage); st.area=areaOf(st.stage).idx;
  st.maxZone=areaOf(st.maxStage||st.stage).idx;
  return out;
}
// 掉落：稀有度機率受幸運加成；ilvl 跟角色等級走（核心：等級越高裝備武器等級越高）
function rollItem(st, rng){
  rng = rng || Math.random;
  const luck = statsOf(st).luck;
  const r = rng()*100, legendP = .8 + luck*.02, setP = .35 + luck*.01;
  const rar = r<setP?4 : r<setP+legendP?3 : r<setP+legendP+9?2 : r<setP+legendP+34?1 : 0;
  const slot = SLOTS[(rng()*SLOTS.length)|0].k;
  const ilvl = Math.max(1, st.lv + Math.floor(rng()*5)-2 + Math.floor(st.stage/100));
  const base = Math.max(1, Math.round(itemBaseRaw(slot,ilvl) * RAR[rar].mult * (.92+rng()*.16))); // 隨機±8%，不跨稀有度
  const pool = AFFIX.slice(), aff = [];
  for(let i=0;i<RAR[rar].aff && pool.length;i++){
    const a = pool.splice((rng()*pool.length)|0,1)[0];
    const v = (a[0]==="atk"||a[0]==="hp")
      ? a[2]*ilvl*RAR[rar].mult*(.92+rng()*.16) // +攻擊／+生命乘階級倍率、隨機±8%，不跨階
      : a[2]*ilvl*(.7+rng()*.6);
    aff.push([a[0], a[3]==="%" ? +v.toFixed(1) : Math.max(1,Math.round(v))]);
  }
  const kind = slot==="weapon" ? Math.floor(rng()*6) : Math.min(5,Math.floor(ilvl/12)); // 武器種類全隨機，不受等級限制
  return { id:"i"+Date.now().toString(36)+Math.floor(rng()*1e6).toString(36), slot, rar, ilvl, kind, base, aff, seed:(rng()*1e9)|0 };
}
// 放置結算（前端備援版；伺服器版同規則）：依經過秒數算擊殺、經驗、金幣、掉落，經驗滿自動升級
function settleLocal(st, seconds){
  const sec = Math.max(0, Math.min(OFFLINE_CAP, Math.floor(seconds)));
  const out = { sec, kills:0, gold:0, exp:0, levels:0, items:[], autoGold:0 };
  if(sec<3) return out;
  const ks = stageKillSeconds(st, st.stage);
  const kbd = killsBeforeDeathStage(st, st.stage);
  // 會死亡就扣復活時間：每殺 kbd 隻死一次、復活 10 秒，放置收益跟著變慢
  out.kills = Math.floor(sec/(ks + (isFinite(kbd)? REVIVE_SEC/Math.max(.2,kbd) : 0)));
  out.deaths = isFinite(kbd)? Math.floor(out.kills/Math.max(.2,kbd)) : 0;
  if(out.kills<=0) return out;
  const s = statsOf(st);
  out.gold = Math.round(out.kills * monGold(st.zone) * (1+s.gold/100));
  out.exp = Math.round(out.kills * monExp(st.zone) * (1+s.exp/100));
  // 掉落：每隻怪約 6% 掉裝備，離線一次最多帶回 12 件（挑稀有度高的留）
  const drops = [];
  const expect = out.kills*.06;
  let n = Math.floor(expect) + (Math.random() < expect%1 ? 1 : 0);
  n = Math.min(n, 40);
  for(let i=0;i<n;i++) drops.push(rollItem(st));
  drops.sort((a,b)=>b.rar-a.rar || itemPower(b)-itemPower(a));
  out.items = drops.slice(0, sec>600?12:8);
  applySettle(st, out, sec>=60);
  return out;
}
function applySettle(st, out, advanceStage){
  st.kills += out.kills; st.gold += out.gold;
  st.exp = (st.exp||0) + (out.exp||0); out.levels = 0;
  while(st.lv<LV_MAX && st.exp>=expNeed(st.lv)){ st.exp-=expNeed(st.lv); st.lv++; out.levels++; }
  if(st.lv>=LV_MAX) st.exp = 0;
  out.items.forEach(it=>{
    st.loot++;
    st.dex=st.dex||{mon:{},skill:{},equip:{}}; st.dex.equip=st.dex.equip||{};
    const dk=dexItemKey(it); st.dex.equip[dk]=(st.dex.equip[dk]|0)|(1<<Math.max(0,Math.min(4,it.rar|0)));
    if(st.autoSalvage>=0 && it.rar<=st.autoSalvage){ const g=salvageGold(it); st.gold+=g; out.autoGold+=g; st.salvage++; return; }
    if(st.inv.length>=INV_MAX){ const g=salvageGold(it); st.gold+=g; out.autoGold+=g; st.salvage++; return; }
    st.inv.push(it);
  });
  // 殺滿進下一關：只有離線結算（>=60秒）才依時間推進；戰鬥中擊殺數以真實打死的怪為準、打完直接下一關，不用估算亂跳
  if(advanceStage!==false) advanceStages(st, out.kills, out);
  else { out.bossGold=0; out.bossExp=0; out.bosses=0; }
  out.tickets = Math.floor(out.kills/150) + (out.bosses||0)*2; // 召喚券：每 150 擊殺 1 張、BOSS 每隻 2 張
  st.tickets = Math.max(0, st.tickets|0) + out.tickets;
  st.gold += out.bossGold||0;
  st.exp = (st.exp||0) + (out.bossExp||0);
  while(st.lv<LV_MAX && st.exp>=expNeed(st.lv)){ st.exp-=expNeed(st.lv); st.lv++; out.levels=(out.levels||0)+1; }
  if(st.lv>=LV_MAX) st.exp=0;
}
const salvageGold = it => Math.round((3+it.ilvl*1.6) * [1,2,4,10,14][it.rar]);
// 強化只改傷害/屬性、不改裝備等級：武器加攻擊、其他裝備加生命（詞綴同步小幅成長），ilvl 永遠不動。
// 強化不管等級、沒上限：想強幾次都可以，每次傷害/屬性 +9%，但越強化越貴（費用倍率隨強化次數成長）。
const enhOf = it => Math.max(0,it.enh|0);
const upgradeCostAt = (ilvl,rar,enh) => Math.max(10,
  Math.round(ilvl*ilvl*0.5*(rar+1)*(1+enh*0.35+enh*enh*0.02))); // 例 Lv.19 稀有 +0=542金、+10約3,520金、+20約8,664金
const upgradeCost = it => upgradeCostAt(it.ilvl, it.rar, enhOf(it));
const upgradeCostN = (it,n) => { let c=0; for(let i=0;i<n;i++) c+=upgradeCostAt(it.ilvl,it.rar,enhOf(it)+i); return c; };
const applyUpgrade = it => { it.enh=enhOf(it)+1; // 只加屬性、不動 ilvl
  it.base=Math.max(1,Math.round(it.base*1.09));
  it.aff=it.aff.map(([k,v])=>[k, AFF_BY[k][3]==="%"?+(v*1.05).toFixed(1):Math.max(1,Math.round(v*1.05))]); };

const ICON = `<svg viewBox="0 0 32 32"><g stroke="#2a1c10" stroke-width="1.8" stroke-linejoin="round"><path d="M6 27V13l10-8 10 8v14h-7v-8a3 3 0 0 0-6 0v8z" fill="#4a3a5e"/><path d="M23 4l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#ffb020"/></g><circle cx="16" cy="14" r="2.4" fill="#ff8a2a"/></svg>`;
window.DungeonArt = () => `<span class="gaL" style="left:16%;top:4%;width:64%">${ICON.replace("<svg",'<svg width="100%"')}</span>`;

const dungeonGame = {
  id:"dungeon", added:"2026-12-16", name:"喵喵地牢", desc:"自己的貓自動戰鬥刷裝備，等級越高裝備越好", solo:true,
  icon:()=>ICON,
  unmount(){ if(this._stop){ const f=this._stop; this._stop=null; f(); } },
  mount(el, ctx){
    const { esc, SFX } = ctx;
    document.body.classList.add("dgOn"); // 地牢全屏：聊天浮動鈕不要擋住底部升級鈕
    let alive=true, tab="battle", st=norm(null), loaded=false, serverMode=null, settling=false;
    // 所有寫存檔的操作（結算/換裝/召喚/選關/領任務）排隊一個一個做：
    // 以前結算跟操作同時跑，結算結束會把畫面洗回舊狀態（選關被拉回去、換裝/抽獎像沒反應）
    let writeChain=Promise.resolve(), busyWrites=0, lastInteract=0, manualStageAt=0, lastRenderTab="";
    function enqueue(job){ busyWrites++;
      const run=writeChain.then(job,job);
      writeChain=run.catch(()=>{});
      return run.finally(()=>{ busyWrites--; }); }
    el.addEventListener("pointerdown",()=>{ lastInteract=Date.now(); },true);
    el.addEventListener("scroll",()=>{ lastInteract=Date.now(); },true);
    let localKills=0, monIdx=0, lastReport=null;
    let equipFilter="all", equipSort="power", equipStronger=false;
    let trainMult=1, trainStageView=0, summonResult=null, summoning=false, pendGold=0, pendExp=0, pendKills=0, trainUpPopup=0; // 即時收益：結算前先依擊殺速度顯示，結算後校正歸零 // 0=自動停在目前可練的最高階段
    let stagePick=false, pickArea=0, pickStage=0, dexFilter="all", stageAnim=null, lastAnimStage=0, profileOpen=false, profileView="info", profileTab="title", profileRar="rare", profileFramePick=null; // 塔樓選關介面：點關卡牌開啟、點樓層選關、關卡移動前往
    let towerScrollTop=null, towerCenterNext=false, pendingStageAnim=null, quotaDeferred=false; // 選關期間：保留塔樓捲動、進關/傳送延後到關閉選關才播，畫面不跳
    // 單人遊玩：進度分開不共用（每人自己的 dungeon:uid），不要雙人/多人一起同關
    // 存檔 key 必須 <=40 字（cas_state 限制）：舊版 "dungeon:"+完整uid=44字，每次寫入都被資料庫拒絕（bad_game），
    // 換裝/抽獎/選關/任務全失敗。改短 key dg:+uid前16碼（19字）；舊長 key 進度載入時搬過來。
    const DG_UID=String(ctx.me&&ctx.me.uid||"me");
    const DG_KEY="dg:"+DG_UID.replace(/-/g,"").slice(0,16);
    const DG_OLD_KEY="dungeon:"+DG_UID;
    const ownCap=()=>st.maxStage||st.stage; // 選關上限＝自己解鎖的最高關卡
    // ===== D 日系動漫音效（使用者選定劍 D 試聽風格，套用到全部武器與技能）=====
    // D 的配方：明亮高頻破風＋上揚「鏘」聲（sweep 5200→9200）＋亮金屬鳴響
    // ＋高音閃爍尾音（6600/8800/11800 上揚），殘響輕、乾淨俐落。
    // 每把武器/每招技能保留自己的材質與節奏，但全部換成這個明亮動漫層次。
    // 升等不播音效（維持原定案）。
    let dgAC=null, dgMaster=null, dgWet=null, dgNoise={};
    function dgAudio(){
      if(!alive || (SFX && SFX.on===false)) return null;
      try{
        if(!dgAC){
          const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return null;
          dgAC=new AC();
          const comp=dgAC.createDynamicsCompressor();
          comp.threshold.value=-15; comp.ratio.value=9; comp.attack.value=.003; comp.release.value=.18;
          comp.connect(dgAC.destination);
          dgMaster=dgAC.createGain(); dgMaster.gain.value=1.12; dgMaster.connect(comp);
          // 殘響：2 秒衰減噪聲脈衝，地牢石牆的空間感（乾聲為主、濕聲約 16%）
          const verb=dgAC.createConvolver(), len=Math.floor(dgAC.sampleRate*1.9);
          const imp=dgAC.createBuffer(2,len,dgAC.sampleRate);
          for(let ch=0;ch<2;ch++){ const d=imp.getChannelData(ch);
            for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6); }
          verb.buffer=imp; dgWet=dgAC.createGain(); dgWet.gain.value=.24;
          dgWet.connect(verb); verb.connect(comp);
          // 三種噪聲母帶：白（脆裂/嘶聲）、粉紅（風/破風）、棕（低頻隆隆/爆炸）
          const mk=kind=>{ const n=dgAC.sampleRate*2, buf=dgAC.createBuffer(1,n,dgAC.sampleRate), d=buf.getChannelData(0);
            let b0=0,b1=0,b2=0,last=0;
            for(let i=0;i<n;i++){ const w=Math.random()*2-1;
              if(kind==="white") d[i]=w*.7;
              else if(kind==="pink"){ b0=.997*b0+.029591*w; b1=.985*b1+.032534*w; b2=.95*b2+.048056*w;
                d[i]=(b0+b1+b2+w*.05)*3.2; }
              else { last=(last+.02*w)/1.02; d[i]=last*3.5; } }
            return buf; };
          dgNoise={white:mk("white"),pink:mk("pink"),brown:mk("brown")};
        }
        if(dgAC.state==="closed"){ dgAC=null; dgMaster=null; dgWet=null; return dgAudio(); }
        if(dgAC.state!=="running") dgAC.resume().catch(()=>{});
        return dgAC;
      }catch(e){ return null; }
    }
    const dgRnd=(a,b)=>a+Math.random()*(b-a);
    // 手機音訊解鎖：地牢是自動戰鬥，音效多半在沒有手勢時觸發，iOS 會把
    // AudioContext 卡在 suspended/interrupted，聽起來像音效沒變/沒聲音。
    // 玩家一碰畫面就建立並喚醒，並播一小段無聲 buffer 完成解鎖。
    let dgUnlocked=false;
    function dgUnlock(){ const c=dgAudio(); if(!c) return;
      if(c.state!=="running") c.resume().catch(()=>{});
      if(!dgUnlocked){ dgUnlocked=true; try{ const b=c.createBuffer(1,1,c.sampleRate),
        src=c.createBufferSource(); src.buffer=b; src.connect(c.destination); src.start(0); }catch(e){} } }
    el.addEventListener("pointerdown",dgUnlock,true);
    el.addEventListener("touchstart",dgUnlock,{capture:true,passive:true});
    document.addEventListener("visibilitychange",()=>{ if(!document.hidden&&alive&&dgAC&&dgAC.state!=="running") dgAC.resume().catch(()=>{}); });
    // 噪聲層：o={kind,dur,delay,vol,lp,lpTo,hp,bp,bpTo,q,attack,pan}
    function dgN(o){
      const c=dgAudio(); if(!c) return;
      const t=c.currentTime+(o.delay||0), dur=o.dur||.3;
      const src=c.createBufferSource(); src.buffer=dgNoise[o.kind||"pink"]; src.loop=true;
      src.playbackRate.value=dgRnd(.92,1.08);
      let node=src;
      const filt=(type,f,to,q)=>{ if(!f) return; const fl=c.createBiquadFilter(); fl.type=type;
        fl.frequency.setValueAtTime(f,t); if(q) fl.Q.value=q;
        if(to) fl.frequency.exponentialRampToValueAtTime(Math.max(30,to),t+dur);
        node.connect(fl); node=fl; };
      filt("highpass",o.hp); filt("bandpass",o.bp,o.bpTo,o.q||1.1); filt("lowpass",o.lp,o.lpTo);
      const g=c.createGain(), vol=o.vol??.3, atk=o.attack??.006;
      g.gain.setValueAtTime(.0001,t);
      g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+atk);
      g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      node.connect(g);
      let out=g;
      if(o.pan && c.createStereoPanner){ const p=c.createStereoPanner(); p.pan.value=o.pan; g.connect(p); out=p; }
      out.connect(dgMaster); out.connect(dgWet);
      src.start(t,dgRnd(0,1.4)); src.stop(t+dur+.05);
    }
    // 共振泛音（正弦只是共振體本身，像敲金屬/木頭/玻璃的餘音，不是旋律音）
    function dgP(f,dur,vol,delay,lp){
      const c=dgAudio(); if(!c) return;
      const t=c.currentTime+(delay||0), osc=c.createOscillator(), g=c.createGain();
      osc.type="sine"; osc.frequency.value=f*dgRnd(.995,1.005);
      g.gain.setValueAtTime(.0001,t);
      g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+.004);
      g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      let node=osc;
      if(lp){ const fl=c.createBiquadFilter(); fl.type="lowpass"; fl.frequency.value=lp; osc.connect(fl); node=fl; }
      node.connect(g); g.connect(dgMaster); g.connect(dgWet);
      osc.start(t); osc.stop(t+dur+.05);
    }
    // 金屬敲擊：非諧和泛音列＋敲擊瞬間噪聲，base 越低越像大件金屬
    function dgMetal(base,vol,delay,dur){
      const d=dur||.5;
      [[1,1],[2.76,.55],[5.40,.30],[8.93,.16],[13.3,.07]].forEach(([m,a],i)=>
        dgP(base*m,d/(1+i*.55),vol*a,delay,9000));
      dgN({kind:"white",dur:.035,delay,vol:vol*.7,hp:2500,lp:11000});
    }
    // 木頭敲擊：短促帶通噪聲＋低共振
    function dgWood(vol,delay,f){
      dgN({kind:"pink",dur:.09,delay,vol,bp:f||650,q:2.2,lp:2400});
      dgP((f||650)*.42,.12,vol*.5,delay,900);
    }
    // 身體/地面重擊：低頻噪聲＋下墜正弦（胸腔感），不尖不亮
    function dgThump(vol,delay,f){
      dgN({kind:"brown",dur:.34,delay,vol:vol*.9,lp:340,lpTo:90,attack:.004});
      const c=dgAudio(); if(!c) return;
      const t=c.currentTime+(delay||0), osc=c.createOscillator(), g=c.createGain();
      osc.type="sine"; osc.frequency.setValueAtTime(f||82,t);
      osc.frequency.exponentialRampToValueAtTime(38,t+.30);
      g.gain.setValueAtTime(.0001,t);
      g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol*.75),t+.008);
      g.gain.exponentialRampToValueAtTime(.0001,t+.34);
      osc.connect(g); g.connect(dgMaster); osc.start(t); osc.stop(t+.4);
    }
    // 破風：粉紅噪聲帶通掃頻，揮得越重頻率越低、時間越長
    function dgWhoosh(dur,vol,delay,f0,f1,q){
      dgN({kind:"pink",dur,delay,vol,bp:f0,bpTo:f1,q:q||1.15,lp:7500,attack:dur*.32});
    }
    // D 風格上揚「鏘」聲：正弦掃頻（動漫拔劍/斬擊的標誌聲）
    function dgSweep(f0,f1,dur,vol,delay,pan){
      const c=dgAudio(); if(!c) return;
      const t=c.currentTime+(delay||0), osc=c.createOscillator(), g=c.createGain();
      osc.type="sine"; osc.frequency.setValueAtTime(f0*dgRnd(.99,1.01),t);
      osc.frequency.exponentialRampToValueAtTime(f1,t+dur);
      g.gain.setValueAtTime(.0001,t);
      g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+.015);
      g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      let out=g;
      if(pan && c.createStereoPanner){ const pn=c.createStereoPanner(); pn.pan.value=pan; g.connect(pn); out=pn; }
      osc.connect(g); out.connect(dgMaster); out.connect(dgWet);
      osc.start(t); osc.stop(t+dur+.05);
    }
    // D 風格閃爍尾音：一串上揚高音小掃頻
    function dgSparkle(vol,delay,base,n,step,pan){
      const b=base||6600, cnt=n||3, st=step||.07;
      for(let j=0;j<cnt;j++){ const f=b*Math.pow(1.33,j);
        dgSweep(f,f*1.4,.35,vol,(delay||0)+j*st,(pan||0)*(1-j*.3)); }
    }
    // 命中重擊（擊殺/技能高潮用）：低頻悶響，不蓋掉明亮層
    function dgImpact(delay,vol,f){ dgThump(vol,delay,f||70); }
    // 碎裂/噼啪：一串隨機小爆點（冰裂、火星、碎石、毒泡）
    function dgCrackles(n,delay,spread,vol,hp,lp){
      for(let i=0;i<n;i++) dgN({kind:"white",dur:dgRnd(.02,.06),
        delay:(delay||0)+Math.random()*spread,vol:vol*dgRnd(.4,1),hp:hp||1800,lp:lp||9000});
    }
    // 爆炸/隆隆：棕噪聲低通收尾＋重擊＋碎片
    function dgBoom(vol,delay,dur){
      dgN({kind:"brown",dur:dur||.9,delay,vol,lp:900,lpTo:70,attack:.008});
      dgN({kind:"pink",dur:.28,delay,vol:vol*.55,lp:2600,lpTo:300});
      dgThump(vol*.85,delay,74);
      dgCrackles(7,(delay||0)+.18,.55,vol*.22,700,4200);
    }
    // 金幣：真金屬小片互撞（短、高、很快衰減），不是電子嗶聲
    function dgCoins(vol,delay){
      const n=2+(Math.random()*2|0);
      for(let i=0;i<n;i++) dgMetal(dgRnd(2900,4300),vol*dgRnd(.5,1),(delay||0)+i*dgRnd(.035,.07),.16);
    }
    // 地牢內 UI：指腹/木質輕觸與金屬扣件，不用電子提示音
    function dgUi(kind){
      if(!alive) return;
      try{
        if(kind==="tap") dgN({kind:"pink",dur:.055,vol:.16,bp:dgRnd(800,1050),q:1.6,lp:2800});
        else if(kind==="select"){ dgWood(.20,0,540); dgMetal(1900,.10,.045,.22); }
        else if(kind==="coin") dgCoins(.16,0);
        else if(kind==="boom") dgBoom(.62,0,1.0);
        else if(kind==="boomBig") dgBoom(.85,0,1.25);
      }catch(e){}
    }
    // 擊殺：倒地悶響＋衣料/地面摩擦，金幣延後小聲落下（不蓋武器聲）
    let lastKillSfx=0;
    function killSfx(big, skillCast){
      if(!alive) return;
      const now=Date.now(); if(now-lastKillSfx<85) return; lastKillSfx=now;
      try{
        dgImpact(.01,big?.55:.34,big?58:70); // 擊殺只留倒地悶響，不再疊通用斬擊/閃爍蓋掉武器聲
        if(Math.random()<.8) dgCoins(.11,skillCast?.24:.28);
      }catch(e){}
    }
    // 每種武器專屬普攻：真實材質差異（刃口破風/弓弦箭矢/水晶/重錘/木劍），
    // 不再用音階或方波；稀有度只讓金屬共振稍亮一點，暴擊是更重的一下。
    let lastSwingSfx=0;
    function weaponSfx(crit){
      if(!alive) return;
      const now=Date.now(); if(now-lastSwingSfx<88) return; lastSwingSfx=now;
      const it=st.equip.weapon, kind=it?itemKind(it):-1;
      const bright=it&&it.rar>=3?1.18:1, hit=crit?1.3:1;
      try{
        switch(kind){
          case 0: // 短爪刃＝劍 D 原版：明亮破風＋上揚鏘＋亮金屬＋閃爍尾音
            dgN({kind:"white",dur:.32,vol:.34,lp:14000,bp:3200,bpTo:9000,q:.9,attack:.10});
            dgSweep(5200,9200,.45,.20*hit,.05);
            dgMetal(3400*bright,.16*hit,.18,.7);
            dgSparkle(.10*hit,.20,6600,3,.07); break;
          case 1: // 獵手弓：弓弦彈響＋箭矢破空上揚鏘＋亮命中
            dgSweep(880,340,.28,.20*hit,0);
            dgN({kind:"white",dur:.42,delay:.06,vol:.30,lp:15000,bp:4200,bpTo:11000,q:1.0,attack:.16});
            dgSweep(4600,9800,.5,.17*hit,.10);
            dgMetal(3800*bright,.14*hit,.42,.6);
            dgSparkle(.10*hit,.44,6600,3,.07); break;
          case 2: // 星塵法杖：水晶亮鳴＋閃爍瀑布
            dgWhoosh(.40,.18,0,1600,6500,1.0);
            dgSweep(6000,10800,.55,.18*hit,.05);
            dgMetal(2600*bright,.16*hit,.20,1.0);
            dgSparkle(.10*hit,.22,5800,5,.09); break;
          case 3: // 月牙鐮：大弧明亮破風＋長鏘＋亮鋼鳴
            dgN({kind:"white",dur:.55,vol:.38,lp:14000,bp:2400,bpTo:8000,q:.9,attack:.18});
            dgSweep(4200,8200,.6,.19*hit,.06);
            dgMetal(2400*bright,.16*hit,.34,.85);
            dgThump(.18*hit,.34,80);
            dgSparkle(.10*hit,.38,6000,3,.07); break;
          case 4: // 雷霆錘：沉重破風＋亮金屬砸擊＋電火花閃爍
            dgWhoosh(.42,.30,0,900,5200,.95);
            dgSweep(3400,6600,.4,.13*hit,.05);
            dgMetal(1500*bright,.22*hit,.30,.9);
            dgThump(.38*hit,.30,66);
            dgCrackles(7,.30,.45,.14,3500,15000);
            dgSparkle(.08*hit,.36,6200,3,.07); break;
          case 5: // 影爪匕首：三下超快明亮連刺，每下都鏘
            for(let j=0;j<3;j++){
              dgN({kind:"white",dur:.20,delay:j*.13,vol:.28,lp:15000,bp:5200,bpTo:11000,q:1.0,attack:.05});
              dgSweep(6200+j*700,10200+j*700,.3,.14*hit,.03+j*.13);
              dgMetal((4200+j*400)*bright,.11*hit,.11+j*.13,.45);
            }
            dgSparkle(.10*hit,.42,7600,3,.05); break;
          default: // 新手木劍：木頭敲擊＋小鏘＋小閃爍
            dgWhoosh(.30,.24,0,1500,6000,1.0);
            dgSweep(3000,5200,.35,.12*hit,.04);
            dgWood(.38*hit,.17,610);
            dgSparkle(.07*hit,.22,5200,2,.07); break;
        }
        if(crit) dgSparkle(.12,.12,8200,3,.06);
      }catch(e){}
    }
    // 12 招技能（D 日系動漫風）：開頭就各招不同，不再共用蓄力掃頻。
    // 以前每招都先播同一段 2400→7200 上揚＋5200 閃爍，使用者聽到開頭都一樣；
    // 現在第一個聲音就是該招自己的材質（旋風破風/火焰低吼/冰裂/毒泡/落雷…），
    // 爆發點也依招式不同（落雷幾乎立刻、星隕先墜落、審判先敲鐘）。
    function skillSfx(sk){
      if(!alive) return;
      const pw=sk.g==="S"?1.28:sk.g==="A"?1.08:.92;
      try{
        const B={spin:.16,fire:.20,frost:.14,poison:.30,bolt:.06,moon:.18,meteor:.48,holy:.10,shadow:.08,quake:.16,tornado:.34,judge:.38}[sk.fx]?? .22; // 各招爆發點
        // 各招專屬開頭（t=0 就不同：方向/節奏/材質全分開）
        switch(sk.fx){
          case "spin": // 旋風：左右來回破風，先左後右
            dgN({kind:"white",dur:.20,vol:.30*pw,lp:14000,bp:3000,bpTo:9000,q:1.0,attack:.06,pan:-.8});
            dgN({kind:"white",dur:.20,delay:.10,vol:.30*pw,lp:14000,bp:3800,bpTo:9800,q:1.0,attack:.06,pan:.8}); break;
          case "fire": // 烈焰：低吼悶燃＋餘燼噼啪，沒有高音掃頻
            dgN({kind:"brown",dur:.42,vol:.40*pw,lp:750,lpTo:1800,attack:.10});
            dgCrackles(8,.04,.28,.13*pw,2200,10000); break;
          case "frost": // 霜凍：冰晶脆裂開場，最高最脆
            dgCrackles(10,0,.24,.22*pw,5200,17000);
            dgMetal(5200,.13*pw,.06,.8); break;
          case "poison": // 毒霧：低音毒泡啵啵，由低往上冒
            for(let j=0;j<4;j++){ const f=380*Math.pow(1.42,j);
              dgSweep(f,f*1.7,.15,.13*pw,j*.085,j%2?-.45:.45); }
            dgN({kind:"white",dur:.34,delay:.05,vol:.14*pw,hp:3500,lp:11000,attack:.12}); break;
          case "bolt": // 雷霆：劈啪電火花＋下劈，幾乎立刻爆發
            dgCrackles(12,0,.14,.24*pw,2800,17000);
            dgSweep(11000,2600,.18,.14*pw,0); break;
          case "moon": // 月牙：一道寬幅大破風橫掃左→右
            dgN({kind:"white",dur:.34,vol:.36*pw,lp:15000,bp:2400,bpTo:9500,q:.95,attack:.14,pan:-.5});
            dgSweep(3800,8600,.36,.15*pw,.04,.3); break;
          case "meteor": // 星隕：高空墜落呼嘯下墜（最長開頭）
            dgSweep(12500,1700,.55,.16*pw,0);
            dgWhoosh(.55,.26*pw,0,3400,10000,1.1); break;
          case "holy": // 聖光：亮鐘先鳴，溫暖不尖
            dgMetal(1319,.20*pw,0,1.4);
            dgSparkle(.07*pw,.06,4400,3,.11); break;
          case "shadow": // 影分身：三下超快短刺，左右右左
            [-.8,.8,-.3].forEach((pan,j)=>{
              dgN({kind:"white",dur:.13,delay:j*.07,vol:.28*pw,lp:15000,bp:6400,bpTo:12000,q:1.0,attack:.03,pan}); }); break;
          case "quake": // 地裂：深層隆隆由遠而近
            dgN({kind:"brown",dur:.42,vol:.42*pw,lp:260,lpTo:650,attack:.16});
            dgCrackles(6,.10,.24,.13*pw,900,6000); break;
          case "tornado": // 龍捲：盤旋破風一圈圈加速
            for(let j=0;j<3;j++){ const pan=Math.sin(j*2.1)*.8;
              dgN({kind:"white",dur:.30,delay:j*.13,vol:(.22+j*.06)*pw,lp:14000,bp:2600+j*900,bpTo:9500,q:1.0,attack:.10,pan}); } break;
          case "judge": // 終焉：低沉巨鐘先敲，壓迫感開場
            dgMetal(880,.24*pw,0,1.6);
            dgThump(.26*pw,.02,52); break;
          default: dgMetal(3200,.14*pw,0,.7);
        }
        switch(sk.fx){
          case "spin": // 肉球旋風：四圈明亮破風左右掃＋鏘
            [0,.14,.28,.42].forEach((d,i)=>{
              dgN({kind:"white",dur:.30,delay:B+d,vol:.30*pw,lp:14000,bp:3600,bpTo:9500,q:1.0,attack:.08,pan:[-.7,.7,-.4,.4][i]});
              dgSweep(5200+i*600,9000+i*600,.3,.13*pw,B+d+.03,[-.7,.7,-.4,.4][i]); });
            dgMetal(3400,.16*pw,B+.55,.7); dgSparkle(.10*pw,B+.58,6600,3,.07); break;
          case "fire": // 烈焰爪：火焰低吼（亮版）＋餘燼閃爍
            dgWhoosh(.45,.30*pw,B,1400,8000,.95);
            dgN({kind:"brown",dur:.9,delay:B+.05,vol:.42*pw,lp:1100,lpTo:260,attack:.12});
            dgCrackles(14,B+.15,.8,.15*pw,2500,12000);
            dgMetal(2900,.14*pw,B+.25,.7); dgSparkle(.10*pw,B+.30,6200,4,.07); break;
          case "frost": // 霜凍爪：冰晶脆裂＋最高亮鳴＋下墜閃爍
            dgN({kind:"white",dur:.4,delay:B,vol:.26*pw,lp:15000,bp:5200,bpTo:11000,q:1.0,attack:.10});
            dgCrackles(14,B+.10,.7,.20*pw,4500,16000);
            dgMetal(4200,.16*pw,B+.20,1.0);
            [9800,8200,6800].forEach((f,j)=>dgSweep(f,f*.8,.45,.08*pw,B+.25+j*.09)); break;
          case "poison": // 毒霧爆：毒泡啵啵上揚＋嘶聲＋小閃爍
            dgWhoosh(.5,.26*pw,B,1100,6000,.95);
            for(let j=0;j<7;j++){ const f=700*Math.pow(1.35,j);
              dgSweep(f,f*1.8,.16,.11*pw,B+.05+j*.09,j%2?-.5:.5); }
            dgCrackles(6,B+.2,.6,.10*pw,3000,11000);
            dgMetal(3100,.12*pw,B+.5,.6); dgSparkle(.07*pw,B+.55,5600,3,.07); break;
          case "bolt": // 雷霆爪：落雷下劈掃頻＋電火花＋亮鳴
            dgCrackles(16,B,.7,.22*pw,2500,16000);
            dgSweep(9000,1800,.35,.16*pw,B+.02);
            dgMetal(3600,.17*pw,B+.12,.8);
            dgThump(.30*pw,B+.12,70);
            dgSparkle(.10*pw,B+.20,7000,4,.06); break;
          case "moon": // 月牙斬：一道大鏘橫掃
            dgN({kind:"white",dur:.6,delay:B,vol:.38*pw,lp:15000,bp:3000,bpTo:10000,q:.95,attack:.18});
            dgSweep(4600,9400,.65,.20*pw,B+.06);
            dgMetal(3000,.17*pw,B+.42,.9);
            dgSparkle(.10*pw,B+.46,6400,4,.07); break;
          case "meteor": // 星隕擊：開頭已墜落，B 點直接砸擊＋星塵閃爍雨
            dgThump(.46*pw,B,62);
            dgMetal(2600,.16*pw,B,.9);
            dgCrackles(10,B+.03,.7,.13*pw,2000,10000);
            dgSparkle(.10*pw,B+.08,6600,5,.07); break;
          case "holy": // 聖光治癒：亮鐘雙鳴＋閃爍瀑布
            dgMetal(1568,.20*pw,B+.05,1.3);
            dgMetal(2352,.13*pw,B+.08,1.1);
            dgWhoosh(.8,.14*pw,B+.05,1800,7000,.85);
            dgSparkle(.10*pw,B+.10,5200,6,.10); break;
          case "shadow": // 影分身斬：三道分身鏘聲左右切
            [-.7,.7,0].forEach((pan,j)=>{
              dgN({kind:"white",dur:.24,delay:B+j*.16,vol:.30*pw,lp:15000,bp:5600,bpTo:11500,q:1.0,attack:.05,pan});
              dgSweep(6600+j*500,10600+j*500,.32,.14*pw,B+j*.16+.03,pan);
              dgMetal(4400-j*300,.13*pw,B+j*.16+.12,.5); });
            dgSparkle(.10*pw,B+.55,7600,3,.05); break;
          case "quake": // 地裂震：深層重擊＋岩裂＋亮鳴收尾
            dgThump(.50*pw,B+.10,56);
            dgN({kind:"brown",dur:1.0,delay:B+.10,vol:.44*pw,lp:700,lpTo:90,attack:.05});
            dgCrackles(12,B+.15,.85,.17*pw,1200,8000);
            dgMetal(1900,.15*pw,B+.15,.8);
            dgSparkle(.07*pw,B+.40,5400,3,.07); break;
          case "tornado": // 龍捲風暴：盤旋破風＋鏘聲螺旋上升
            for(let j=0;j<5;j++){ const pan=Math.sin(j*1.4)*.75;
              dgN({kind:"white",dur:.42,delay:B+j*.16,vol:.30*pw,lp:14000,bp:3200+j*600,bpTo:10000,q:1.0,attack:.12,pan});
              dgSweep(4800+j*700,9200+j*700,.35,.11*pw,B+j*.16+.04,pan); }
            dgMetal(3200,.16*pw,B+.75,.8); dgSparkle(.10*pw,B+.78,6600,3,.07); break;
          case "judge": // 終焉審判：亮巨鐘＋X 雙斬鏘＋大爆發閃爍
            dgMetal(1175,.22*pw,B+.05,1.4);
            [-.6,.6].forEach((pan,j)=>{
              dgN({kind:"white",dur:.4,delay:B+.25+j*.14,vol:.34*pw,lp:15000,bp:3800,bpTo:10500,q:.95,attack:.10,pan});
              dgSweep(5600,10200,.45,.17*pw,B+.30+j*.14,pan); });
            dgThump(.46*pw,B+.65,58);
            dgMetal(2800,.18*pw,B+.65,1.0);
            dgSparkle(.11*pw,B+.70,6000,6,.07); break;
          default: dgMetal(3200,.16*pw,B,.8); dgSparkle(.10*pw,B+.05,6600,3,.07);
        }
      }catch(e){}
    }
    // 貓手上拿的武器：依裝備中的武器種類換造型（短爪刃/獵手弓/星塵法杖/月牙鐮/雷霆錘/影爪匕首），
    // 稀有度決定光暈顏色、裝備等級越高武器越大一點；沒裝備武器就拿新手木劍
    // 裝備稀有度外觀：階級越高越好看——普通樸素、魔法藍光小寶石、稀有金邊星芒、
    // 傳奇火焰光環＋冠飾、神話極光光環＋星環。武器與防具共用同一套階級語言。
    const RAR_ART=[
      {main:"#9aa3ad",light:"#d7dde3",dark:"#5d666f",gem:"#b8c0c8"},
      {main:"#3f8fd2",light:"#a8dcff",dark:"#245a86",gem:"#54c8ff"},
      {main:"#d9a92c",light:"#ffe98a",dark:"#8a6414",gem:"#ffd24b"},
      {main:"#e06a12",light:"#ffc46b",dark:"#7a3406",gem:"#ff8a2a"},
      {main:"#a855f7",light:"#f0abfc",dark:"#4c1d95",gem:"#22d3ee"},
    ];
    function rarFxBack(rar,glow){
      if(rar<=0) return "";
      const halo=rar>=2?`<circle cx="50" cy="50" r="${rar>=4?45:41}" fill="none" stroke="${glow}" stroke-width="${rar>=4?3.4:2.2}" opacity="${rar>=4?.85:.5}" stroke-dasharray="${rar>=3?"7 5":"3 6"}"/>`:"";
      const aura=`<circle cx="50" cy="52" r="${30+rar*4}" fill="${glow}" opacity="${Math.min(.24,.09+rar*.04)}"/>`;
      const flames=rar>=3?`<path d="M14 82Q6 58 20 44Q20 62 30 70Q24 50 38 36Q40 56 50 64Q60 54 62 34Q76 50 70 70Q82 60 80 42Q94 58 86 82Q68 94 50 94Q32 94 14 82Z" fill="${rar>=4?"#c084fc":"#ff7a26"}" opacity=".28"/>`:"";
      return aura+flames+halo;
    }
    function rarFxFront(rar,glow){
      if(rar<=0) return "";
      const star=(x,y,r,c)=>`<path d="M${x} ${y-r} l${r*.32} ${r*.68} ${r*.68} ${r*.32} -${r*.68} ${r*.32} -${r*.32} ${r*.68} -${r*.32} -${r*.68} -${r*.68} -${r*.32} ${r*.68} -${r*.32}Z" fill="${c}"/>`;
      let out=star(84,18,rar>=3?9:6,glow);
      if(rar>=2) out+=star(15,26,6,"#fff3c4")+star(88,72,5,glow);
      if(rar>=3) out+=star(18,78,7,"#ffe9c4")+`<path d="M34 8l6 8 10-11 10 11 6-8-3 14H37Z" fill="#ffd24b" stroke="#241a12" stroke-width="2.4" stroke-linejoin="round"/>`;
      if(rar>=4) out+=star(50,10,8,"#5eead4")+star(8,52,5,"#f0abfc")+star(93,46,6,"#22d3ee")
        +`<circle cx="50" cy="50" r="47" fill="none" stroke="#5eead4" stroke-width="1.6" opacity=".65" stroke-dasharray="2 7"/>`;
      return out;
    }
    // 非武器裝備圖示（原創 SVG，取代 emoji）：同部位同造型，稀有度換材質色、寶石與裝飾
    function equipSvg(it){
      const rar=it?it.rar:0, a=RAR_ART[rar], glow=RAR[rar].c;
      const o='stroke="#241a12" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
      const gem=(x,y,r)=>rar>=1?`<path d="M${x} ${y-r} L${x+r*.8} ${y} L${x} ${y+r} L${x-r*.8} ${y}Z" fill="${a.gem}" ${o}/><circle cx="${x-r*.25}" cy="${y-r*.3}" r="${r*.22}" fill="#fff" opacity=".9"/>`:"";
      const trim=rar>=2?` stroke="${a.light}" stroke-width="2.4"`:"";
      const arts={
        helm:`<path d="M22 66Q20 30 50 18Q80 30 78 66L86 76H14Z" fill="${a.main}" ${o}/>
          <path d="M50 18Q62 34 62 66H38Q38 34 50 18Z" fill="${a.light}" opacity=".55"/>
          <path d="M14 76h72l-4 10H18Z" fill="${a.dark}" ${o}/><path d="M28 66h44" ${trim||'stroke="#241a12" stroke-width="2"'}/>
          ${rar>=2?`<path d="M50 18Q44 4 30 4Q44 12 44 24Z" fill="${a.gem}" ${o}/><path d="M50 18Q56 4 70 4Q56 12 56 24Z" fill="${a.light}" ${o}/>`:""}${gem(50,52,rar>=3?10:7)}`,
        armor:`<path d="M32 16h36l14 14-10 12v42H28V42L18 30Z" fill="${a.main}" ${o}/>
          <path d="M50 16v68M28 44h44M32 62h36" stroke="${a.dark}" stroke-width="3" fill="none"/>
          <path d="M36 24h28l8 9-6 7H34l-6-7Z" fill="${a.light}" opacity=".6"/>
          ${rar>=2?`<path d="M18 30l14-14 6 10-12 12Z" fill="${a.light}" ${o}/><path d="M82 30L68 16l-6 10 12 12Z" fill="${a.light}" ${o}/>`:""}${gem(50,54,rar>=3?11:8)}`,
        boots:`<path d="M28 14h20v42l24 14v14H28Z" fill="${a.main}" ${o}/><path d="M58 14h18v34l16 12v10H58Z" fill="${a.dark}" ${o}/>
          <path d="M28 70h44v14H24v-8Z" fill="${a.dark}" ${o}/><path d="M30 28h16M30 40h16" stroke="${a.light}" stroke-width="3.4" stroke-linecap="round"/>
          ${rar>=2?`<path d="M24 14h28l-4 10H28Z" fill="${a.light}" ${o}/>`:""}${gem(38,58,6)}`,
        ring:`<circle cx="50" cy="62" r="27" fill="none" stroke="${a.main}" stroke-width="11"/>
          <circle cx="50" cy="62" r="27" fill="none" stroke="${a.light}" stroke-width="3.4" stroke-dasharray="10 14" opacity=".85"/>
          <path d="M38 40h24l-5-12H43Z" fill="${a.dark}" ${o}/>${gem(50,24,rar>=3?15:11)}
          ${rar>=2?`<circle cx="27" cy="76" r="4.5" fill="${a.gem}" ${o}/><circle cx="73" cy="76" r="4.5" fill="${a.gem}" ${o}/>`:""}`,
        amulet:`<path d="M22 8Q50 52 78 8" fill="none" stroke="${a.dark}" stroke-width="4" stroke-dasharray="1 7" stroke-linecap="round"/>
          <path d="M50 38l20 14-8 34H38l-8-34Z" fill="${a.main}" ${o}/>
          <path d="M50 46l12 9-5 23H43l-5-23Z" fill="${a.light}" opacity=".55"/>${gem(50,64,rar>=3?12:9)}
          ${rar>=2?`<circle cx="31" cy="56" r="4" fill="${a.gem}" ${o}/><circle cx="69" cy="56" r="4" fill="${a.gem}" ${o}/>`:""}`,
      };
      return `<svg viewBox="0 0 100 100" aria-hidden="true">${rarFxBack(rar,glow)}${arts[it.slot]||arts.armor}${rarFxFront(rar,glow)}</svg>`;
    }
    // K 天使聖爪限定外觀：直接用參考圖 K 本體去背（白金彎刃＋金色刃緣、兩側白色天使翅膀、
    // 鑽石寶石、白金纏繞握柄、聖光放射），與給使用者看的參考圖一模一樣。只給影爪匕首（kind 5）。
    // 劍身周圍加白／冰藍粒子特效，背景不放黃光。
    const ANGELCLAW_IMG="data:image/webp;base64,UklGRpiMAABXRUJQVlA4WAoAAAAQAAAAAwEAPQEAQUxQSJRNAAAB/yckSPD/eGtEpO4TDgOgCZsAOucM/x9sjd0HEf2fgHjbpMl4ec0t08k+K62QjHBfc5IsFZlkkPkeN2afD3whM5O9Z0oiu/UKR8+DdMEIrzxuuiOZNfarb/rC6RtmVdKy4pIkVb8gc920ObPi/I7t+SkVRZLunbkqlm5+3y/L0iqR5PjMeeHKIInBIwBQaTvO3KCDACABq+CHI7kBv1xvPa/MjCJ0EHlI+1f5tPZA1jRP9miNEEgdMlPS6bM2sgRJijNsqJGA+TQBKYreQQAgAAECUArI1sMu7IpywksAWq+gBFgA7EGgNQBwVDM8xIfO1hr2qNvabGcfY4x+tSxBQMCSv8OO25SElhEA4lXtkOL9teVfRHJk/JPkGvoP8oP4K3b9hcGgbRtBMX/Yv9vdM4iICei1otcGxBsf+qMEPRJOPWkQFe7MzfSQ/hC0fYBW8GKNlrzpgnRj50lLDZdWemFlau3bLq09uRTa9NCNO2jVrXllUHYODErz0AsHKDpDlQwjnY0FObWpwdiMrs6DG3SoFNqK0nDs0ifoZIdk7tMlKip6SkU/qugf6Wf+8v3Ft1+18f9nOLbtfX5VrTijtYYLW2uv7X2PjXvv37Zt27Zt28a1bd9jn7W19tIwk6S7fg/SXUk6leRpREyANuz/189NrPfnqz//+/hk4kk1NdwX3wPr7u573N3d3V3XBXcoBQqltKSWpkljk/H5+0+/8qBpgbPA44iYANZW1dq7svuKsFC8rTqmNfr4/7u1vqQJRufe6QbWb6aG61+x4rFItNpmJhQTR6HOlu00rRKxf/cnI1MhZCtewtHZ2khmwAbRqdPvPurfdre+sX9wMysxHHzNi7PAsOJ3vW+10mg6hpZa3X7dUvP2M1FnY7tlSuaYrHqKWsbJdJKUjioB53v9na0uvazMxOlsVvwwgE7SrGGnoXYHMS2/2gv6Cd/u9lqdNmCT9ubBxvohO4xUlrSyTKaIYpn1JsdeYQXudtsbnQRrMUnn6NazV9YNQrpQM+mrghFeehKlHUqSq2rAPh30lHRSwft06UibNSuV3OnIvICV9lCEmOV4yaR6fcOXJY1+PQaX/fRLseQdz4RaPHL2VIvlArIyBe2r0fwW+Rzd8Ty23N6KWBAwLhaicY/FlDY0U0SiFbeWkqadOguNpqxGxFR2xc6LFpVxMi7mQQBrAYXak/YsCT0Lgu3fhQrC4ZkiBZHk5dLxX3jlToLUdTJWZMWHhrm329MmiAtniaQj6OXdKs51RyjmraKrAJLv3j2qAp6pKGX2Tb0brJGByqoE3e3J3Hq8tmFlM+68BWE8aTvGZEgsEMn0W9RZJhmMYZqi3mrr0meYtVmvVdGQVcfz7W3mLXqs5nomA/IWcKBcaZbmpOBjcfN+CgMY7ghEzXXQbiUnzGFf9o8eu0J5SlhNaHiIhcSaOYlqwxiZNWUAWcGDXBB3MJrzRBhZLb7DJUwUpxIczbLloyv28qxXq9UvfaEfSUlwNSxC+ULb0XA+PAyXlwKSsYrQnEmbyyyRjIJuuOweEQWVzuug1dpojzYX6ca4fWNjHG/HAUo/iAkLWTFURuZD/SAbBJT1kMQ6MgpQkcoSTb6l7cLhOR6VCU5YnSBdkds7F642gx/tD/U0lwA1PqpIMMgnzjqjkV7OhQVpayVAO4YrChvlIDpOkZN2RnMET4ckVW8vRKB64UEjDy6xtV3XbDPWANmL6AQTCAqaSoeFj0rRuYhM9tZkqZg3bliA1TRk8BaS+UitXj/rPVVtp4PoaH4DNNZp/j+OM+MIsJh/i0RIGFiMqJ6KrKyZj0w6R8PSS84sorntZlE9nlprLQml2yUDVQBaDVSLzYDZvsyvlC2bEGKjBy/T/mVEQRCLLPCmLH0r3jbz8PFGPxPSm0yPIyVruIjNJ1ZEifS0eJgoD0/e1ovrO0UII/OiGLV6hDnmy57UXyFhiFe4YSBOSDt2doT+QqcXpG04bSESpVABkkwpZoKeX3D0UsQD6bGksb6yGiS4ZBqmqPu3/sVvxxDE6Ii2DgQYk8jsINO1xSUXt1wgTJKkDaOiTEguwyChVtFmhJfosdHu7NTWSdSA8zgC/b/cHyImEOm59M4L0dyejMHMiESylFg6kwrbMBNbxz35unFM8DCMG692xQuwzQyRbreFbXxzkI8DZfQrUithYCGPRCVXjc25gqtS5OXTdb2MI3eEjVEt0xjPvCA0jhOC8PDsuir+KY1MTQEBHgAaqNZX7WMII9fSSh7ljjhy0HkpqeAvjbV5e4n3XM7JhKpsqKZEKCgdcutxFvEidBZIOUlgAJgxEijbRJh/KvWQ3sWq7eZANttgtKiQoZcTi7dFavOzW6Hb301NJJgkJ+p4KRA+0w3LlE6um0r3RClDnu8e5ATbMHfhalYL0rJQsMapaQrHP1xBofZqdxdv55AHxOAtSeVRG2LlTGRhkoxSlSkAP3ahbQDAVxXBFmr5ElIDLwIVHOjYKZ4sjKTXYvfIIIf2BIA5Yl5QHXLT+EjxySbC1PVcaVORBwAKVz2lTQ1ZREQUuaJoF9YnoKzNvMzSK6ORZpYbaCFDk1PCZSfhzTxlHSvMQA7a3puS2abyy62mBCBiHIJ3PGgRPAnpkQ3T8LmZT4vGSc5brExqTWHIk0IpMzRp6mxTWWdyR6uPl+QRWs69reilzDPtqYpcuxWam+tZM5/W5C15D1KtpUyQaFUJY3rFNRgOC1NXuWVYTZOsiqC7iRbkqzxlVaHYrUS3FbVDX+WTQb5YX70zcB6qSXm6nEhhlAi64YIwyst0Qjw6HwrLDcKo9CsJNZs9W+aRxUEAcl4yNpyPhVIEQCWDtCeailj1a8+2l/pp7dtcHHn1IOl2VaVEobJ202PE9Mr4EoUcuQoaKymL4r0GMgEICMWt59LbRsdSKAJP4kA61niRkiS04gwOT6B1MFt7LQqVtQZZvx21VV3ve3yVR2Nh0jU8/eZER6PCUk5aM8r8jNekqLFBhzkSaRx5YblEsYYsTsr4mAkzhM4Uorw+DLJ23FogHcpaJv6rIjTVAQmynI++OWk3s3tDtMQzxRnChuBlYQ2XBJHYqg4S74wYjLWtbVUecXkHjfNlMfEqy8JAxRIDFVwifLWTSIEYvHHimxK2kNkoojyIgzhwkjtnPRg5Z3k3bvfavczMTdNGcdRudi0/BhEAVNay8S2SKpGeSRHLfgD6KtnIQWXJFzz5ZoTp461+Xyu07nVaPpjVLXSeyk2oF5cWB73FbmCtCbZ2PnRt+yht2gHAAaaaOUgYIam2TgbSzFNP+CqPL9QVxGweGBn7ZFvxapCaMzVxNCwLUjH0ETXWZXtzJiXJTiijqNVJeQU2LbsdJjqjJygioEFmyQpJnAsc7PPhiNn72aSyTd2UEZfCACAAcWP3pl0NIslUcjscA0ToIYpZ3ziwbDdHAuckk1mo2ymvyLrD2tog7F7DoDLMMxWwqmWLsinbvdgOjM6BceOaSel1IMqoEt6Dwr7ZbiCrgEQKNs8dANnio1JCgHyox4eByIJEqSwhvpC6miWae4ZI7qAGGLuIO+YE5WGcN3xtkjNzj7nuMnByxKESKxLWlT2KkgOUFVAyNJXxmNFEys1cUGC90VZsBYIEFywOQkISeEZxEmUd3cNzAMLDRAghAjMfIbJqpRQyOyBvaufhJevChSrR7VYwDrsjhJUAlUghsufAOfOKeU81rwRyVTZwjljaD2WgG4RRHGrNwyBCgOJBzFMvhbf7SAyaGnO1pkDlSuFdu52IpUV+Wa/3NsxqIOrSwhSSXg4RDdEEwk9JI3Aek16Y1QjSbpphLpxLuu1Wpy1a/bZjcpR3Fsu85BNxWKWwm87PwaMCDwR3nlGgjp7pzHajleX3ocoqaCWKmhepDMQNHCE5UOAtg5AejEWRUOHiehtSeO/DMIrj3srAn8AZ4LgR6sYqJjrCsuMxI8xXBqFmsDxsqvYJsb/ynfQP91gJRZOmQ+43E2Iuh0KSF4EEGmjlYQmslUZJmkBryylM4ygIMp2sqQX0JJPCcxFENUNE8PhaEoS08MSsbHxbzsn/JP00QVYCjyrMSqEL75yIiqlXiW03MylAIVDAcx8sLsaMBwlLoWMjUTwcPYkCjGwrv2wksXUOsQNhzg6+sf31tMNsdPhGs7hzOYqV1ZB4HZDThjJj5hpROVZLrqgSeC7sPCB4tRiwTCfScZVmTq0U26gBlUv6ibGRGKAXM/dUWe/loL8Q88WVtHnzLYdtZEUIwspIGEPCzVXc3QodRWChBHkUMw0Ku4trfZ/G1PAwinJrRu4Gk6JncTONXMsAIszZM18JAIZXfDkcvDYdtG62RFkRSdhakhjzWMMJXhh0DJKcA4BhLRa04uAPRc+kWVWhVMKlyfBagQBqJDMubzBp3LxA+1eXycf9Hl/smWjgBvSbrI7EeR2UFBSBI06hHSZAGKkXzCbdRmbS+NrprGoCoYPIjHc66IQUZlvzlDLm7bG/Fwobh72TJzobMMUojVeIuFay4s5bWzOCz1wTeZ8SAA/LIINBzCaIZMJc1NJKXHtb1TA5bHVHCfUthsTbo2zl7rsZeJA0oqGsCDIDoxxB0QTcscgby1zI4fkLAAilZBsuTZIgcpCMizjbclSmaZ5qjXzgm/IsRytGtpp0Ok5XBd33ngRyKyQqDkbWyigB4YWEuQp1AOJhJNt8yuJQyMYWnjah1jKp+Jt/wAF1HpOMLcpytbOLBBELpYKM/JyUYezU9E9RKXHD4zmsCImcn03bkTOUNS9Uqmp+9xtn57rEmJ0/dBAcKoOwRK1tbDVlZnmUJT2VtEXqoCYCnGdnDYNQahPuGh95DxXMGlQsS61hYV+dsT6c5Dd395yOTrRZqhr3ult2ZrYZp0nclmFSSplz4i45z/DkiZyF07mOLMh5yQZoWFj2rWQAj3CvXI6VWe8uF2yWRDIr6WchE5I1LAPLqxiOjcR6eLnw5dWju3nX13asI5kI/AEWd5UgYJ7v+5QPTKe5XNRkYpuIl60ymXOpVsKKwHpW+rhWRcN4OH1wpgNhJQBV9LiAp8XhXUcePbXCK2aZbyX1M2aRRAuNEy8hqiIR52STUBY6y2sOK4gyVCp4cSc8WwA81X2pPAgL7EFAO4jbrDfoql47krotuI5N1jd4p1FFbEAYS/Ksw+oymEdoimZBdZWcgWchXjiPFxz+QPMZoGLu22u63V3qhVf2G/WK+PnvQRZHlUa736iKujtHRz2kRNJuqNMwKkNpiQoupyEqUiUTeAYOgAxva/zBThyGfGUtjnTVEGv1WptpvYR+i0UWUcDipSqmwkQJ3NqRUARXeOJMxsUdt3/y8QNGSIXbQJhUGbX6LLjjs8slFyhqociXadqWei26t0Jq225UOO+t8y8C8l46IyIvGZi/F/FznchR3XCUC9Jn0YtiZ+zstARXSsq6Sjos1TKHX+xvmRKJ3IxxkL8FkyISrqiVIA+y72udvP8LXVQqIjyTbOGC+fXCEAcPuQ504pvxcnGFrwPVbCGAlk5yGUZ4IXkhmKEmBeABt7t7uj8SPMXHyqIpr2xqR9axkBHPndqMlgsAJju7GzGT9Zx7ZwwAJYTWysMhYgYAMcu96Yx9Qhs2c+NaoeSSj6d6O5FlQt5QouKdhtNEAF4GBILuLrJu3EgWVLKWCoAxUWpM7JAgCfo892lnvas4wKxMAJGlAVgZh6K527a2xMogaumUbv+BrtGRt04bxwEQl75pOzRMoLGi104UN2XRoHIiqFIt4atsqOXO4U6nAMhNRQR4RexXzyRJQI1ToBoAC10R6kuEQFdRMAhdU5aVdeW0UIHNLYNMKOE3VRIgEOOaDJiFKTNYXevJ+VNkA4ooSSUHgGTONA2CrecRr3NbWM0YGQII99z93AFLczyPu4N4nIdMtqZeABZciu75fiIiHZuoYQAgUUnjXRQslcjp2OxqHTB45gFQPqqCXsssA49yNO3EJIWRQdTlU8MRWBkiWmMcSoq4cACBR37OZEG4k3r7gHbRD3iFW4/Z8c7VjOXo5+VSNtHOMWu8EOww7DasDFsJI42RSmPAJI9y8qwVLl/t77PpNJTEyTsPIFpY0zfHBHPXzAeuMHHVFbJBNQELrGECkCnFMgouhybRCc9bBSMi4PXTk3Bcp87xkjhnYm1RTa6PCKXwlnhOAc0XTEjaiIAM89o5CcE1jzVpBplQHjDJmoDR7rw2Y4uGU+MhlxfbTfHcFEuTB3zoKiSYzeTCrDQ1oqpWPEh4EAeXRlwJQcsicGGyNTwdXk38iHvuxnaG9mIY7e7tNPh6auYlMJw5nrmqUC1TeesDnRupEhJBNMoTLQF4kwQIshuWAPanRCXxfX0wj0/Y4e7uwZTo68qcRSBdLanIe4tLWrBm5iUPXQPmhBFOiqhMZdxNNFA3j9eqKstcuVlDg+76+vJsJ2W5UiJsU0kd95WKLFq8QW5bnjcImtKmZkipkPUKQuyxuWQd1N5N5aSZxr2jWdypK5atBNUuyFR8JCCKmWsQm7oWmlxUV1K4MqBJmGmyOF3ATumGStVY77d4RaCl41HNhAg9jq7LNJyQFcQYs541dYBj1/AINM1XOVTxROCLMu6JxfZs5uGxdJ1KxDiOsihe7wVFQoWpIig0XsjCaFtDh3kWYHqpq8NoUy5nys1n+EbsufFFnCY93VlouLKpm3MOSwrSzDsWlbC5Hsf2063e6hm/TwfTReZB34A8yFSNiVrdfrzQLonISweqG6bmR6vXCT4Ddi5QJiMsdy9e2d5Q+AbMwwi1di5ciakfd1amxPe4EA23WhCL2oNTJHDAweHaUhOi2Hbj6vKRmNPXN+JfmYlVp69rE3vWWY71fb20peNMceIibHWPn7UkBcFPspW4jZ2LDyWNppsbVxKCTvgqSqJ0ENa5pNGYc3SXF0ItEwmyZRiryDXICb5eDYGrH932bOdIfZW0GzaO5I2ATNOIpU7bQch29xt4rC322mnMPY/SVq3AAozCB6Ca6qg/ofRgVBaNFhIwhuTav4Nk2sxqiLAb5I4IwFIaSWmSTLeX1l9/FAQMl4CbR51TOFS6HvoiaB3G+IqERYTrj82+i8Q0nbcfsdYY310kJUHQSx2IBV05H/BA4RuiZ8qvJYFty2pLlJLbvX3rE1jZwb/2n4WAif2u/rrXL4baj/1GEsPD86XQ21YYguqdL9hvCIKwa0s+oNEm64CgD3dvmAkRkNZ2Lygr8jWT+oeZgN1MPYzlJ544EyS6vtk6nYBAaK9JFfY7QtjSTuC/AcAHaLLFeBy8a3iFU0wH3RaIKCQHz93YSEPCVs8V3mgQ2Nk1VVEiux8bCpZmPl1kAODV0UUfZZXjsZYVviGK207fth4nIg6ne6FrxmSgCq3dd77j6RZBXcGfC/yQA8jcqC8Vxku/qZPUasdMCchlldskkEmWNBE30uBRq2e3isBee2SqCaU1SeihosUv/4nP7RiC2uv94reX+Is589CH0q4CSes5aYh6Qqmw2AurOosbkmYES0GUI5tlTgpSOWrdCUPfPsUvvHu/TWCzzrWA6EI3BgoxQyMVmlWl9XUi+QyZAB6pKJShVKIxqi1Cr8RMf5GnMghssKIbreXyETz9xM0OEpiVzv/2jTwYxwVB7f3jZlSimHUVk7ZuOIZUH+lbJ3WQNd0YNRI8OIRUseJBi9Ze1VtaX9rYvXH+StE1BJXQWni5d8R+68tz41U2cmoA4pyh8GnopXdVtOnRTmF5EnejoSCW8CuVpLIhYvHxIwetu95kn7m+70Ra0rwVElAfDxvjsEsBWGCyzmgQIzyiYRUBnrwHiXFRZeLU8TBJsDHL0EnvGU8WsjgLJv4N9y8+t4ekHQaNbd5EAqLoO6bGAcQKmdRFRiQmFVWkvvbkPKCY9f4YLeM6igLFVSRBlsBIchG1Wmm3VXe//08cne3aYNk1XWEjwtqPf9/XTponLLrUxCbtWhFggsVZBcEaxZnWzQPKPWvxVpYKoRERfuVMiKJUYKr98jcd2X18WphJkZwuxhwkJEFy9l116Njzl2CYYEKmCZncCmTd2rWU4U3R58CrFUCQhBE1YiO7BJChIt7m3nbW+Gg3U254o0njiSNDUAXr+38RBEc76BwqcmTiHiyLWJigleiaG2caqov7aAkhySRM2OlFsgwgk22PIADKxk8r65g0BFVoN/d9JwiAJW1d0DgmYy+j2IcJtbtRUwQKpbd+gJTARx0Yam3tNFmOXDN46aHKcrhpWEcmAissbP4bSy+ACp21ZAWvpSdHlGqvunwiPZjzwcmpaAkhpjkPpZ0siGrd4EHk+ASIddSLU0Lcal5/xt9irlkldMMSU7Y1eehYW6GCwbwKQXEgA6ojFiZhZOMFoX4EgE2f5nK519atnoRop3h30giAsCWmGoEXAUQ7MJLiVsYcE1I0AIvCXuFB7YziK8qCCotoLm0vU3u1d2JltYu/SBieLL4TIMDRqafroEKLs6zt6zAuZCeQgQfn0gFi0Mw90NFSxJ0FUVc7OzqsJ0G7dcjWW/0oVFMEsnf9zHc4gRdKlyOslZAsEi6IGnSV9J6rmqTQQZ1mPpJYMTCdxRDqfrm119ZxqxCeusxPDbyFgz1k4Qgxfw8FpdbrSHjPOLcZqpYMWlk3iINIKc1FOB+JjzTOzQi7GLX2gJ9BN1VVsWC5322nC8vHT3Z8YKMfAMC4P0NclWgLq9M4rH1dCaycSJJMukQ2zpIo1Ic0JSqCRzDDcZ1Zz/LpuA7Dvjzyyte/6u6WXxA9K+6IqWSRENyLULd6TdnwyGzcIac+sKytA6Z7XT/JWFxX1MbMhkXdpFWtE9lWowN65bfduziI8RdZPKJu/cdxFc6GDiwBOpKBc0/FbDGD9q7bS5Olpb3My7C453cuazKq87wJMt/htefHo1EV97/jtmo3ZlME0ftkmWrrpLMZn8qAx5yFoZxdPfGGugg5E7qax093EY9FbkRaB5XRee4Aq+us2+4exJ0surKz9VRtejosxIAwPpYhFbwX93tCsKrsLZRtBts37rtEEwcsgGiPxwTSCPNXcecMedCQZ2ObDMyEaRr9g083dZyupQaRQAi9tZ70691vXXRlgnQlW2kZVOWEr/dNI03ne1aP3T2NmMyS9kLzEA1DLRW5NCMFl7YGUT2qZi4I/WRL9DsZW08kHHB48Oh/wXJwn3BUxoJ5ikIX0nZ0ciJb4fbyarzqmSYEqmkuh7I0RJyOOq18HL78TGj5HQsxN97XQRJEZX/1KuGM+c8+TNhuOCrFHXldGctA60FazburSgadSGC66bjnSSqgA10a4HEi4jK/fhzDPO6e9fCCCSMgu6GSnYAsdH+lXjJ+ZD1ssDjpdVNYY1VVtluMVM/kCc1FJnQQi8LK0vAybmF4dYfvPHfy9Oau1CmL+ingfLzU14ST4R3vlEjetNtIGUBFqhIc3MvMTNtC83EhorQOUh6ZOCbXpQFsPnZhiwdB716mDxlFWjOpHXjQ1FIGJAz+fIdI851bXlkzfkM/7qZxHCTOmqzdqDQJBlGhEteyOiiWBKHK90YOQaq6N288JGwTe0ITMue7jHBrszCS+LSz/wC3rg53tnLjUZ//4T/XavpBGMYJK7xLVlpWsywLU5G2LI5lWezUSRxHYHpnetC+FnXXuwY+SFiTsvBF0saiYEwFQ6f7eUbPf+hRqopn81/f+R+vK3BLxzJAFGO/LipJgyAIVS8SXQoKoIjxurZsCp8eGfazNDkSBVpFxg+SkG6FWRiQ2ArAOPRdjapsvOmEaok/+6Of+zdrARNO31tmCVfmUC40FbFQxr1e0GwvA8Ed1wwbG5FryrwlE6ZPLGZ5nAjH+HTUUxL//8rsku1+A2BIei/3anlBN5EqwHq+ilQJzV+l0BMsUIfToNGIjy332qK5YYOncD5stE4ce8daY3laHVuIxzsHraNr3basTCX2lY9Sqs0cs43VfgBHRHsg0l+z08GbKC65areA9vINq7yUEiu9uy7a3ciNWCR0BDOZzN3mIvKaAo5ee42Ndg7zppNpblsXkt4+6neRuuzEM4sG60cylWknFgGaZF3EB6jHgU5c3XOtlVzEWRw28Z0NpHnUbnUs4a8r1i6j33pQ50oG8/mqDGjrhnWVzFQnHGTNdifLUep6kMwMCJdkqoNO7wQE4d2von7ZUQ4zDbnjpzaSdpL0lF8FpNlPEAldcWiZDNHZeUpHbFLTSn4MOPrwjIs4rdPF9ac6dz9/ThAJyvKsG2UZJn/7R/wIS7fPe4v7w5ZrotsWvUsXwrx6U1iOHkVoyc+M1uP5KA9ljqqDT++2GS/KPODVm6+NCOeodlLr47do9/Aml71Snby58NrnF4N5a50M2m0z/ZTKUrDTnufCBoKLapojQrm7t4trFxbDWloXLZM8aEZRIIgI83HT1CsA4dqfJvKBgxVZ/jNHP7Xe6lSnQo9uhxV3j1ls1Zo0TRIEaeip00I4QD62jlc3cOxw0iwum8LN+E5WgARAC+jAi6L2RmKy8TjiBdyMX/ca/QndEsezE12Q4sQ2ThdKVaQejmmte1FbTKh/pKubRsWumNXtauiilXaTB/n2pYISwNvfuRIzZ+t5gfO3UIe/x36aAA+1pJsnR9rwBMJmslAi94/rwXzRjo4tBL0oSNsin+zOSGrQ1nh1zY7L8sA4YwFa0aIRqqWNYGzTtpiF+7cQM4282urBH7SrVmg+ekx5vFCvtsZ2ox75je7r0FRMyfn2tpU+1IHPS6N0sZtXjuX9NOtkRL/9KcxiAfW46aanEC8m7d2Pi2PGRJepslDndwopWexBFFPLsoyMaXxzvJ42uyMRxDHcvIENbFMZp8Lugo2fP0gieSpj8VtCpGfOReurF99yJzITJ4Lq6d5ClDtNCaMi86trqZyYX01PmVG9P2/FumUdaocmNzJRMVeiUurlJmFUmVKB+/f/fXNx+50DnQ0oPf8cDzdSbwurQagjRxzpmseqHtdGdNZXpWNmPrMlBTIKTCOtNRU/PEgACYDOSLdm7Zet7i4Vnlkr2Ys2D+L2S4cqy4GH1TgflZEb2zxaXWixycSM87pRLRYw5Caaz8dltJdHBLLxGbL5DftvdvVFmhmILwoMTdRpCUuScTpx+3p3dx4c7QHFeDKe+0Z0tUA+G7LurGxiX+7mBNNK0jHnGz/wpU9hno/0E5Gyc5bkmEWdZJCqoNcGgLpqalYj6dFka1yplWCSx4mYPccpHJ6xtK3hv+OeR74mVzETWTPGLQNfl3yh7W3h4iXAk92fMKcicuNtFifL4dQG7XyyN2wIAXUIRjuo73/3jefEze5zP+Aa8Y1izDKsRr6VcXqxt2MBT5jtb7suNg+KYv2uAR1MZZDnJ0XaVAIqFVcH22D4+e3368xUjr9i+xM/42iYLwXktolmUTTCEwA3NWE0vcF0N8OoqGuzvXX+YExACeS9d/nzgF/9iYdEZwUXnzy/dqjnLMvRsJGlVHuCN4wDqIv9w8m1bQzOXUCIK8mdD7MC8P7PPvrjsZuVyve1ny4sCz8oauJTA+IBeAIcw/DS1RvTwwM4AZFQSGCV1I2Yn3onOHOrb/gqilnBiWlJoQumXOQ1ARZ/DwKwd/HRXeNr4yylMWKCYcJUExjil3kG8n9FHkY6s0ldHC0RIhbSewa47fOP7o6ZYMzUjm3EGg6aepKDvN98iByYW3vqUpi5IizwuAR0ITxhfmF/b3trOh1bFuYFgW02xUgwYOaWc8snH4cFuP9pe8jMFtslFYvoCcWzD13m3jX7I65ns7nn0m9tpDHhlFwCEXHBpDgCrdS3wE4Dt/PpK4WMMPdK0lT7DnnKhyAB4SQZU2X+2WGsgAnV4nrys8dujK4yC4ZyPq6TSjHrHSicigYDijHly/SzH8Oxipa7N65ZvRasshC1QaVNZWWV987PnJgiGKQJkGidfVRZOT1hslnODuNzA6hdcgJa5HLCWI3yVEEJZsBJciQPf/PNgV054EZXDNnVNXP41Ac2A5EwiD3PyCprqTQSBM3QjZqweffFhq4arjg4cMxoNblytZyosMln07EWsijxdVcqz2CS/W/9j8pq6Yt6Nmu439nem1ekNRWTaVF4jJI5Xtx0si99IQicCTgdn6ffNBJdKTDaJ1ZN9q567qZTb6czRKmRNTzIv0hsXtQ/jwTAeBM2b776PNu77vHNpcf8YHgYHRd8RmFT8JDXDfNNzuOC6s7Lf38XEwAtWZTjj9/c3/kv5L6pONw+OJy4udB2DgjmSMiZ7NpLNIsvXEX29gOC6IiZcOtP/bUvJO+5wN03EcWl62VtrEBde6lcEPum6boDEEmeO0rFyFZXgmBVOFt6Kv6FN14Vf3bXu1XB20PenRSu8WS0S9N6Oov0gA5vTBqJOpOXmZiAcs5u5799Orv4XzitBp5gwJ3IUOZeMN3kLoh8M9otlmMQwVVE4aidyJqTaP2z6nXXt0hXAA9CffNwMgnVXKRU16hLNMzNtoLViMfqRmMqJRwwhOQ56277E+dPCqyGk3xrbk2kOascy0sjVG1nO62eNiSLNCfIjJXdpwrmvucv3D6ALL9mUuxX2hQKtUHmhwG2ZKcylas545y5LPKQWVizKIhpzd0V/Yk/AWXZu4JdL60P+RiM2rEtTXNoIuWNoXpIEBJQtaNbWENzOmExxUIzSaml/rqACsHUBTF+dqnSQkpmfBBHzf5kUhZw3k9ya+KOZ8WEt5Xn7AVxi7/1ZdhpeN8tpE7GlPCjbIa6S+95iBJQWZBh4Sf7aeQaw1Wcz/eLNDEM9axWtUdu+Yje0QVn1nmAlH9/dwPjZ+Rw+NWZSI3iqAQUxAJh/wO/4TLXcPz4D6EL0Mwmw6rp+DmcRDOrJmrAXehrV5aQnjH4GN+7+rhUAhYw8dbZNxAzZbPz53+uERZTtrv6M7//ngRDh1/x1bj6ucNNErFq9ktwVc+gvG7G3s7AtHXUKBaQc7918XpWR96ANZtfof9QplpcAZiwlX5fjBJIJ3eG16h/c5XNXX81f9ig0cqWQAgh60aibFzdYOY8aWrqRudOpzrkS8ePriDTGamdtB5/uhnCcl4c/0l/zuUhUPK/fw9pNZF6Wcc25+G4SHadqSFiVTDOOYy1cMZKmjQRZ8Zy5rmJLNPB3fMXz/TzhFF6z3VqB1Tz7Hte+CbcQt0vJpz7io/EjPstXL2A56PphTJV86BSXHW1SPz0sCoL3at5rCwJr7ljxpsaXITipA9PnP4aI2Ggs9Zy0WqYtpfG669w9AdoHBtAzPHsuxIkWIWtk6d6ez/dGUom1nrlZRetDtxsMnbgA9UIyQVq77238KS8TlrpxlFfC/PKLf/1ARtFC5EXvMusmh5PPf3BGANRVwCKR9EZadybuhhUKSBzAoZXjcsLtI6uYH49YRVNNn2WQQupJbwHY9YSAAjIcLEJ4pCbrCkC4sI2LLJgaafsh5ypTNsIp/4o/v/3BMUlIADK/TvtNRTs6CJe14paVnuwE6M6gzoghq1r0+vjohtHnajh1jHOiaRQFASW0CAy232CxP3LjZArZ5/a3BOzYJgKjXGEzmvWxVovAtXthaZDpdDsT9GMOvA4kIr7jy7b12RO89JaShIYL/1098ru4ZgCreLKhHZSWmJ1wayDTMAYz6L0bSEI0fqz/SDtbtz4tX+OhcMTvA+CZvN3rveaVsdKzcYRCKXupCBvJ1M05696QkKpGzlxNmPehlOlQN7u7k+fyzm4Tiyf95auXS7m1hrHXF61gkqJsNWYl8GT8Iv9c7efSn10q/giduFeqKJ2zHfn+Xz3ZGKkTpa/t49SPn5lhIUu1B2r5DFUQDHUs8lbAKY3J/O8ZgPLeSIcZUC5FXlmS02edNlY11q5PnWwAIKXn7//1PE4SX/y//zjmCDobDnhnSVv9ifH0Tp5KudIRXq7gZD0wTYyT8iEkVLbukph9i+QK7L0dHAwsY6rQ8eemb2+ErBAWXPvhe7q920MQARy3YHrbaz3+jefbxNAAsDEwOW6nM1vNv7zIw/Vub10RQHSs2AOZBwQidQGqK8cSq336+ODwN3c127eyOvTzgOziIw1dQUErF49+PQv/BQIAHM/eimS3ZXxzl7DxgGAkCTFnFQFXXbXVnd/SVLlnMxPPcQJOL02RhjdOxsDhjrPypCBxibZHqHVGRkxUUusN1IwzVw3ca1M++Jze7tNbun9n9zb9csnQ64JoIx0FOmKtEWYsqtLfXb2jntVGDu/aoePXQDj8esjuPuRQUz9rdFw48OZBwVOc1LeCp5VhyzQtujNGn2j+/zPwZkXMP+K0/PZ5bHoxHzhmOoFMpZWEAKiBH/nxz7/7Oxu84c/gSmrsWO7pgkYGQgnpy3q74xV3N84NHuyY0GVhdaW+xFCxiLy9qmf2fjUz8MpkwTzulwXhxHjIRa+1QnDrKwUxQklupX67/xekd+7M1Y507qxbf2UAeL4Jma7pUX9GglMNw8KU6Hi0kaGxyPnYantTeaTD/zF/peeg6GMv2EKYcqw1dEvQerGFcA9KAJz0kN5xaWo0Lva27jvXT/nD/30zV//lpaUnOo0nubFLDwu77fGyuSjzsWFFK5unpppOdtsatVU3nIT+nZyKUSNiGshtraO/nTL30KEUvLyzAU2aUwtll5K3UVndWOAuJ1zJae1586ZGmZu0Ln8Bu748p/1m//Ku9tlo2kc2zo/mol97igimXDf1xzksaHuRTWalp5qyUwDVzT16I7ginO+hq/kQfZXalhRUO1wx7MiaXKaHnTli8W/qo/UKey+7Od+4o1c9IrZjCCn01IKk0XcROHoXpCT9KnWyA/wBDAeTcGGuYQAysN2Utyn7p7M+MBaoIn9ZIbWtVfj5rULr+Oj+oS/cVbc/CnAaIgHXh/uYFn7sD5kePHot12tFyWv/pHz42z4MHPE0BjGOGMQhubp48vHJbKKVDk7DYAWNh/62U19pUblxrjQ2jnUw4bX0jVBc+BbD549/czWQB22uvzR0Z+QOAdPAi+RYbV3wEdRedBUFf4gr932V8t48bELuSVXOGIED9vUkTj++P2ACJ7Gz2PzEmLzs1Q9PLY71/bki7hedB+tmbVqtJOmw4TbqYh3HuHfTb+2eW44Gr7x6pUDClfgT153xysrpd/rGPyt1E2dfPVfPNrzDz5j68I2aZscBWDpUsfOrnQdc/TYm3P3vk3wJSxF+auDF2nEQ2pv6cYwXMU8nSA7fO5g437s/anvLIs3mwc/aQMxVqbw1OUH07VT3Rt7G2IS41F/6rz2LUNfPPrEzm7VNkYy6Kyrw0HH99E1Zg4Ea/jsJ20f8fCOEGUHYxSEtl5I7czTbN24cJhhfLlJ71WOffJ3b7tyx/WffhOEqanJ57ac+sWNF683sU1ZICA4R5PRk2M2LyuISPsWi+xM1GSXO9EZZmYFippnvwTFs/yNP/8ljL44t5Q+alN3Uw2TNq7o7sg+3+3GCRzZP9F+7dn+AYUK0xKCFTeSoiya+JmDCIQFd77ZmjLdGiHbChqEwqhmLlrzgvsfwc2Kobdw+eOJkypH8/LCMjpvONJFQBkarZfBONaE+kpATXVKAI5A+0+8EUBhhOnJ/7kHj8xKZqpZc2UjZfFFM61MsynvORd/apeV2jnvrdRUPDiVDXRGAY6v22sI3t/7fR7dU/AAMtpJqHcDCQCXb6zIDQAehFt7CDOl6I0Ww9nUcBcRRGcTHmv1vtuzMjQRrLcwgjUP73/aveVx7GxQaxntefj8kVcEwfcFCAACFOuovScAE9uBB+HW3jN8lS0wGnl+sD/2EuGsEEh6QgStQrG8qMuJNeW5TTd59NVnM5oDl1Q79juX8lM7vIcsxguHzkYXtXtRD8LX3BPle2qYi9nmtUp8HQHCPuOVz62FdUXtXJrGQaOG7K4fUa0YnaMV+jo0qjwuvz9kI/3Ay4ZyBn8pWRAV5k8cD58/FLPdBLCENTCM2ZgLwbx0aIfzge0ff1m2CM9CW0gZm/h6PDpvXqXujm5QyZtL7dVHd3QR6uj9Y//yCvOYWQKsjNFxHMVHukHDdGE6Ky9/mydYVqUMjilVXtvywji1ZQr/Wpa8ty9B8pg/N1s/3GU+MgFCYz2T6VLY4YZbv9DuqPbreniJAtxNdAIeDL2G6AAeIFU2eliexDBZaGhe89Z6c8ay050rEhDxAAggZo0PhWcVpAgjfhO08l3LtUsqAOFmX0r61qtW+IptvvVqOFdiCKlnzL3h9IlYFAd8ecsaCQZZ3TADLjPF9IFnIwzSTmdxa2bVQIUmXf+Bywol/+RrKAiHmRc8vQRF4Glb3g5rDXAxFAkJcPnS+jx+0+v+y8XTC4+1A7LRV9V+Bc4AEooqNEHqywMjGUui+9+J577rQrXEXXzi//5PwcFwxCxVKPV0sDtYAf/o96KMc6XuLp8dYe/Ko88Mvvvdf/cPJb/25vQtnXAc/aRj2Lw8ZkzENWwQL46qIe9UZTGjOMrW70M4FlF1CrjiyPzkPcDaGXhvGJqL73/i0NPzveVy9uV/nwO9ltROmb35+Hsek2/80Z88gxneaNTVNqFcft1vf0f26emMxwJ1FNTtmI3czCxl2is5k7On4LemR1tEhNLv7N8WiGbgCePRLBT9kFDcOG5/c/k1f/Zd5zlKOAv5t/9t/0t/RgaMRlhzLwSScM8P30Rv6eFyxgx5wXg0I7k/3d/O+9/y9rCa1rJpnBhhPgm6KiivNDeFqT0BGF/rhD0A8+3ttY3dz78v/Ds/+HWXBXPVmqkUX7gJ4DiDX2rplGCKu3/yA0el3ZvNhvnuYuylt5/WkS3nh/k9Ee+WBRehblUXW+sEX+VB7uEJtnRfuI2WUNrD0c5J1v3sML2Q/sS/jbcyxEvV+KigM1E1s5p0zhiwMAezXhyKiISB4tf85NNPVediZ4u6QzzevdSvtDMUhs8/Pxq7RMqGRUqdw4sqAqJj9YCZ1R97ayZxPbxZbPScxkeun4k2r+eXiSrzHJ2MZqAIuNk5A1Cgu87yoL/UJ5zx7XsTK+PVQW+waQMDCGZIOe0OJpMtRYVBlfDFrb/3s1wmyuVKVNXsDPZXgfEz/eYMbWIV+BP/+FXNpHf38pN9pMoDkPM717MqvT+8z0zf/EJ3MLtJVUMmS0LRO/34/t6WCQQwrc0+iXipM5cIU22mBZw3TuYTQ8pLFqmCbX2xfU6lonj0WZEKa1yIyaUndazVRx6/cvTfPF+x/fZRigb8Nz8l+A9/NDsU6ZZxnjDDs1cjl+/qXPKIr4Lr99eTcuXL3vrBD24Gw9SFrcUw9uvH74zGtBmLQGvnCheGZKGWWs2CuXj8n6Y/X0QAHX/m4khPSpzn2Lr45e17li9vVluTwV6WHf0lXM3XUqBofP68wmPUqJ17z2zgMBWgM3CFRMxVnX34Vf81todVqxOUL2wfvHDNhAIEGLQnUr/mHUe2dq9JwwicgUltwyDpJK2z0c17zv7rD/9kFVApbu5H+v3gCcCnnkhGbzj3hU839x1ryah89Oq7HqxevVY4XmmOnapOAB+7tjZ/7nFqqbNTNfBV//fjUZWZnfFhcaPTs1HHBmMyuX5TrZ/4oeR/XrqS7xbMMSmJgXSqzfrd8G5+7Lv/+QUgZIHwAAFws9/cu1+d0++5Ht91eza6OLLabz0UvFvXixuB25/EqwDg3MXHt8+utmNjxEtnNnPvOPDkb33y6sXtG73W7ou3f8bXvtsYAhv39jo9a6PyRm6nJTcmavmSBxVvxZ145O+9+sfemX4TSikBM8yuPf2FPzufHH66vOfcUZz/q5+PTpwNYrN1u7jgXX/xaDE/eeKA93cvPmjsd3avMqUK0zuROXjPMD3/288pVW7Nr6bN3pXOX/z0h7BIWEj7WRAmmO2xCBaWskUIFTkkTOALw7vlJx554f6gAqAV2E++Lv5/FVu/YwUY/ocP70Q/+B0byEXd3BhOPrV5ejEXTc2zjHUOW5tdFPFSHpy03TSFmY0HQADGj3/y47VErao8Aog2CbFpJKmUlbSCNZbzkrVkIA1PTIvX7Q07OPPbH5FPoxW4D+rw10YP3LESADj/g5dP8j/xI7CMcMuD9+fv8leLLTkIFoXuRIngqQJwfp5plcJ5kjBP9/izT39RhXYhVYwY5SIBSjIeC5CW3hYW8W0/8726l1SZr2nZ3CugXtX/K/tOKHXFQxf/9Y/rt75z8OBv/qN9c/m79jsve/MfF5bDAwRYXv7W8Vd62v6SPH4cDoO/Ivi7C+24Ip5ReXj43Kf3ZjXVa2qdL3c7tqEyEQIcZ95ogkrC2MKxN72i0Oz0EVRNth33Pfno7q8cF0WJZV/ePFz8ufre5fwX/9j8762szH6t/mM/sG45AE/zrV4LbP6R+9cAf23vdKaCr8pZm0mtMsx1eOHCjeGKdq5e2HjdRoek9AhzuyF4UrgYV2762OXD5+14thAhTpuz3nmywA6HE55NNl/mpu2Ngful43/62r6J5PmHtn/mzbCMAMzHea/jafb8qQDAuIw6FNYDfvTVxx8XFtEun+t6w/B12fBP/waRB/hyScnUW273JUZ+sDo8xh0jYkQzBRBPD7+aZj/xwPX//JnVP7V/TwoA1e8c9N/egmMAUD15h/LMTWIJx/BF+xK5lbLi9LObW5eyVR/vnffMMXH9U79fvu377uD4+iwcXsXbj9fe/JrmKSFv8n5mRHu6fNKz6Y1q1HK4NXtk+ibgkzd/q31ysbOy2ooIAMyDk/fNAfiPPH509qUOoOCIAODjT7/ifgAeefSjR4PT2x1q7gFq3vsvsXagXlb/32ft16UZsjvfLS/MlhdtykQcMHWnt7v79uBg1dzC48Gb3xZ+6jHkb1zlnRAvtNuznTOL923/v4dQnX84GJw8/5FF8gRPo0h5evQ/DX5+GYDzHz46ou7Oc+Bz/+IJBsOLpVcNP3NtEiYRH+LLwWrbhAEP+i3Bq97OKVMkAxJ4UebFU++68J7yla9akzXjjuy8CVJ88deatRuz933wwznd1Z8/Nrvx2wPmmKfDSDEjrv7Xs+HxNUsHFMRPdT7OCexd/QdP1eUei+M5rSzYyzth8mdrQTnMWnDhQsykSwrJzYAkXpzoZWd2/+eJd3Tv5rh1fmPcm1bD6uaNz//rP/mlYCUKrv72Eyfb772hYw9UAWD5lz7zNvWYvfLYPtMLUykQ/K0IwKUv/sZjHvlswpn2QSWj0mWhoyDbEbm0Nl3SUcbjKL5tr42X7Lk4trV+F2Ds7PzF/WzpNYsE3JjtDCdl69jNB1vL77r50Wy9veSGH335GeCLewv3YfZh1jmXbT283jQzEPydATzhxd/z2Ueud/3E5YcTACQbDyAOntoNxEpbGRMkAetJexYpXjqtJ9+KveeuvP9ms5Rkvr4Kqu99050rrH7oeR5VD+bVH4mon0xTS9Vzbzh65cNq9J337eyePoz7OC0kS8RrrEzpzN/8wV/z/AbDlMlZ3jz74cf8dBpwoupgPvYgDxDgCbRUcBWHL18JaT6c2UTAyL709BWsnsJ/v3iFf8tbUl7Z2fWahbNRceHawuvOnhmdGD32EXR//OeP03qfFDu3+WgvTMnLo3fD8oYzOB/YDZ+YYhr0/se+516zN3k26z27W/Mq4NdNU8diWo8LfN2fEPFITi3dUwwn+cWdPocKg4NB4F4SAeaff3qx887uwW88f/3w+t6s8/LvOjE7TPXVzwSv7Ixa179YB8u/dJbTyY0aJ90+X9oEsBZrvPhwmCUTKhTHwkw/960fvOFsUIvuMK6mbj4rONkit/7rHgjwEMd63XP3RckD4xHPkdpj9/FTo3h6v/uex35upW//8weerpcW14LJZPJw7+17Kn9k9Hb5vld/7try5uZ6cAarR8TiYhB13hgf5nDRGxRNU0GUnIwsbl6t4JyV6bx3AvVs3ky3nv3QynymSi/K7a0MYTnqbLDCGxH1W5fNopjKhtnR14OX5R+++jOzhz70RCm8T/ucfcvbP5cP31ip6L1fpqx76ee3//2KrMUZKFXz21rTg9G4BaAyiKMqbLZ9JTcrGwFm7Yhw6/yfdVkBMpsdYSl2s9bSyfxawVndKi9ZBLYbcLP/puDtGPAvP/dcsxa1oioXxm+98+2/9+V3BXP+5Gvkw8Nf+/hbs0dfG5i7QYh8uF7dlMJOTKqzFShaIhYeX0NvIWDf+/Tk9TUmlpp+o0JCRnT0+0+zLYx2D6hw3kUozaBOzA8Z/C33H/jtYXvdPN4+0TucL8Tr/snvu/2/n+pW3t2ZVJ9Zs1fP3P1WKm6fMM+JeuF2TLUW+uq1CoCULPxXzzLC8D0fZrNEhYL5atazYgSwvC0NlvjkVe9YsVrNih6Lf21UigBjtbZz8fudn6cnP/d7Gw8svVH9890fmxxQ0/Ajmx/4gWLzZDPyq9E4mvljZ8+u3HkqqkEAaDm34nHZ+OIFWkEI2xWYglSoVHgQ8PlLv319UnWaOpEEz7ctZAZh40NxsADPbm/7jbPN8bcm+NUqZ3Wp+Sz/I0a9LPvgH3nND584CuDal98FAEUQrAaP93/9BybXFzfy3dVrG39C+mhxWQeYNfAA6jH5QxlaBg+RXZq3AKeIqEELBPCcMPn4xx7Z7c1ujmRNtWO1Y4/f6mHFmHf8zswEDFjun2qXlqJs8Wojm9qk4nf/Axy+zhbXlzNuxrnjJhkg39s7GiRZN64+eizce0DM5S5+5tSndgf5tM0w/J0J4SvWUW9PpQwEPvkfe7+ykwileUT58NLfeKZFdT4bkymqSUEo/f7733WjgfC//jRJyDg7/X14pGyo7nQ0jEniy9/Ws+oFYO/56rJuVYUsR+340eeC6ZPDJXf8sv7k6l00GtrRkbfvfrSI+81KAHbwu9a/mEoJgx/rJ6YCcJj/1VdvP/lEM0punPyt49uH/bQ/3n36EwXb3dHaF3ltYOtizhXt7uzeutEn3T0UCZloh5vTxBbUUayp5fS+noogHo498jESsvWuzU1g5+PPjI6Gh1lr633N6qN3Xn7uXYoObXX69mM7w9mR/YIhfkX+MLlbOItb2+Kv/ruHSzh/K3jC+/71drezMbOfv4Jo3MnKPdPplrNqXMA4F6pTkP7Wz/ibBJjEplRwFdX7TAwB1NWcJcfdj3yVKfAuzafju/oABaZ+bnLEPeOrlcUj5qNnhtf793RZ9FTxxg1MpzvzaQGYIf2/R+kW+a8N4V5g+Pv//s2HD8AdvwUcw/DB/0FlsTkP9uuVwO062Zgm84OxokZGVSAYfsGfEwlOErZv2SphK20USEkpZNi+2PocgrennZ4AOBFQ5E9Gd36il+yFx+InmmdfnSzAL5qFI1e/oHpmExHmH3n0efvbjgiw+PxnNQi3PP/a+Rces4AHCIB3HPjkBz96PZv7VI73YpbXoMycinFiyH1KYyG0UcdPmlQSAzO+d8jSsJ3poNX5QbXq14j/fN893lA93ju+O98wJm5XF+8P3O4a4b7s0UeMjgbjawnKreGNfPN/cXh4Xvwuex7MeoDjSy7c+8gnXxED8I48QER45Jf3YLp105RNZQgwOSBK+Gn93cf/wT5S5oVX1doTPg7avihbB1/8f2PF13uGJxYWvJQpeRo1yWRReSmPueIJMZFyhseu+AmZJBhrfzgZzceTB3UD7+nwX5Y7WyW4g8MX5wOBi+2j33s0VLh1kT/115KlS88mo7xXbluCx2RSFFZCJ6KtpeBay5YRh2od9lcUn4xsu9M7jhV/u6W6jMHbXE9lZqRR/ok6rcX2zeJi1kWNUydiJehpFqf1YUOXL8PTEz/2xb2Lv/84wB3oEybSa7tj6t31cjVnuqgOdi5+SX7nP/vV/7FiwpkpxjUARDGO8NPWRy69/SiNpASMR4qdorppuisruxeXxkuZPNVNl/ESj0VQ6y0u2+FWd/apoAhs3R6McnlYqOjc8YVF2r1RD+HcznT05W3wL/+x5sZB9OB//80CjHa/cFKPDioJFz8djXUvZM0BRvQDTw7XA3s4nxWz2kGSvEA0eFS95q+85fpRAgYEckWpWm7v6SDtnNj9rkwE/+3hbbi1KoaLizNxon1tIeL6fZ9pZ8WYSVk0GHrZ0kdavfbsN25yWzWumuTCORz+rdHm3qgsPvvef//snJ5w6f7N4d4RsXxoeANfFPPSN6Ktfuzuf2LZ9Xg7t0C2dk4fNR4Ej1////d2Z4DgFmHQ3zaBDaho6vlEAYXiLQAqJS/0tFZuyraLPJ1/ZqM4nLhMjza57FRb7UcgDJ+0JsYuhbVD/zOtEx+62IyKaTvbvvjg1YWXf9hE215FMabG1LW3jSJH9cLsgVd/MAh87/z2PsBWl/uHvpcEDnpdEgAythGCCRJEXmo7es59yROzz2+W7GgE3ku3RRf+fV+6f1bYOY8447u1GkSPtlDDwwm4m+aYJbG6isuTG9cOK8wneRhmHXqG14cTFVftaEbkiHmAgBJ8sLiQ5sfV+7fLqW9n8n+d/LuXrgcPBAJZsaRQsKWleSnDRT6Jzm8yzLEpyqv75amlQEeTZPhfhxtmdMkuC0SZGPJgcH5+APL6k+8AMqtC3conDBRjEwHj1OdieoDfK26bbpsygEnl6UXbiXRRWwuP1QTZshif2f1Erlm//4O/wH68JaETARBx2+d1dWYwaYyqyUcL/9r6rwWAutqbTNJMkH/m0dPzZq6p1kwJ4Zr4WO/VEeJGz5870QiptDJzI/ddu3d1XpkwFo0Xw50Ca8G12raQyvKeU9M8DT0qB0AyLC0dPPB/HvqemTSLp9T69zzcCB4gynGkO8ltK8GsqFSj1M708tC5r8XBbEnbLdVcL5YEHg0OkslmW9uCBa5xKjwnOJAtzR64XmzIgJXlrLAlj6c7RVMnJTmU0rgFeZUbNY79zSuOCiqHDV400N27H9j55LVZItnJ+rFzjyFLwMPrQJ8atJvn8xaVIq8OdoQHwLnZ+JkSxdOtYxz1l37jSdHhTdEE2hohUHmenaUHSIutnTGT+am3X79my6ISA2zTMPGGcevgTB9DdNVwPb5Z1iBFfVa7WwEpTSAcOcCHtrYsQw94cfr2jaUnbzibJ2LrdAACgDHMvDRPHR2gU/3FhpgOyjqxvobshmOD+AilhXn6Asee7f/0g8/DlFWdZVU1jxwM8WEJrntl5YrQ6XwvGrTJxa296sUA4RxelFiSaVsvvv626D/H8yIcDF5/Ai/0DL77U6hyfzwD7LGe5/gH2eJe41kjRWNBDA1rDJ2yJcLhtL8z2fnI564dVnXZWFqzu4wTNUAlJOklTMrG71XqcGpaVAmx6V/KN9wOrxLeO967fO7oqUzWNy9RCCB4+/SVuzccUzeDemeJOf9/3vzqtdVjawFXA1Oj1tMKQSjz+gWE+025vnu48/jBQB0k8Re92T4YDYfDOZir51jYYLa/c6h7fFZRWB2IzC4thmU3LgMSX/hyvBqxUn3hMVEmBQAcAwwz9HSll773B781Fe1khbUWM1fWpmoYDzrh9QqoJ6alb5p0yl0lhtGliMio5pWrm6a0kllrp/bkX139rxhNdVK5wqWzOl5akcSuV0bwJ3CsWsnsJPkL3jBnj1pjd97/zbe9YQUEucSXzjZsNudNhYC3LAC1/9iX02Ym/eHuISItJNcChpQVBZEDjLG8xOkHoov7dr9hhWnQrieG5cxSYUtnNRGvzOE+l/WwftCqn3f0YOTlrKOrp+z16O998P52HIDaXfvqtYMJ1SidVP141AKW6q0RDGwBOAEcwNjULJwb5xzI1d5USeufzN59fSsYpXDECu1Zzn1Y55v1cE5ae0OzxoeTKXf4eptb8/FLL+Sebx+du1//R1GMWAGCgh9RF1mxz5zXgYjsoo/XQpPanFW5rZwylAtNCowr6+AcsxY49Ng3wtdWOK8N7FKKULs6BnJJzsYSzLux1PhKa5I2wne2uRBLeHv4rbtjAgGACI8Elu0ntgpqHRp+DEfevDEV1a5MbVMQRzXZyj1fAwBpCzSHYbfa5gYCzinu6qVk/ASYKgHmAnOwkDgdDAt8jeeBOSwHWgJ/428wrQkv5LBHpqn+vk8MQ57E6o7ognpXFh5d7AzSeOnIIKUqj9KzmBGBmAM85xjkQ0pq2/TYIdLYLKFJcqqRzGvpIiWDwXm4r5EvQ8yblsO/+Qf7Bed4ceZxrNZLTstoPb7+UXFnESTpQjLcwaKT8PR+WArvAVgAUFNoV3qCBXXYuMwS8ROzLAJpvetzHuc11f1v+JzMqw7gUlnoPz+83RGmjN31pTI5dfyBg+EJ+dvDq3mcZxw912Xa1hMJvtvPbENkRXrvfikl2zB+YGQ51EmJKAlbUQUZmfOIOfoXfP54H3D68Wt7V4RpZa/XQ7xxV3I4O/f456vd9fGXiHZ6TG02d8UnfqyPANi3fOjAmlR8pPWWP/QuliKxysWthSQMjOnzb2SuVY7GRc8f8UD+i6ItZmgAgZgHyMJ74SwzNngLlWIN00rSS5ZDZjxfPsy047zUjxw7nYPH1Njklc+DgemzmFms7LH3UTZtnJNaKc0i5uouT47W/ojjV/7thxJhXWRKoMlYfH1yRAbzciHBfD2mquDE3eH3YJ0MuqyOZL6LaEXLhVcT/HzgbowlvBN/HMyuC6SpfWyYcbLDo1IemY3RMHjrDMbb3KLW/45kzZroK18cTHYn5raV6Dbx4PB7ncFfmD6mTkCkLyY5ayTl7vTu/uPtjcPRweUrr1qdYnSG+lkTVZ6Qd76gskYYVf+Df3jh4MnHd2LB7CdU8U+ygVDuQAC3uatLD78PZX30LCx/4I3NdLhvVGDviDJl1KCyOizGUR6TOZw0fvgtccT6aCvX4FXPnp3vzbzoAcNcD2CXKmYZ0efHOeujTG2IP5JuRhAW4hmozseM/PIBh1MRhjUyXaiAf78jprmaFNPzjvn6etucmiuPe2BZJw+fQvnGNybN5OZOdSIWfk6H0bg4VjF856Iza8WbftIqSDWw5vaXPoYwVzdJo3iUSrG/kbNevjf00jS1LO7doFCmdNPUZdcEaN79qayboSfPw7H+yDeDYUrDtG4Zxok9+b0bmDXDExyXBxfuMr0OvwP18rGFQNTc+xVOWDMJIOjee0CnSrvfK35kHeMQ3h/J2gGA4Y8CVphS9GiA4NvkhZkFHf3SJ3NhLfWemFp6XzLGt9R+3InGTw56X4eynhLDtOpwF2iVDzxErPYW70T7txlZU76KxGjEeBKoONlnU/j6t2FZjz32Nhk2VSr8GNydJYnlb3w1hjXU+6r+yoDC5J/Ck8Zz3e68lkbf9z+wrKOkxfAro3p7Kdr0QWg0vaw4/f1ErKXD/Q6+cn9Q6E9fRSo8wdhMhT+KGa0nyWgO578CTx+q8R2WagJ5gdof+wabs57K+Pp1wq01n/A0vWwxdFWzCbgSoP+ZtdW3D/7TQ7vwE+Ue13YWcdNUVVajQqzm/6PriiTXfsnTPWRCIvAesJNgmIkX0xF8JeCPsMaeflO+leJJBMx8+6LFiw+/uJN0GIc7YtaX7Lnzh2iFMj4gnDgV705v5ZEf2CN90M2GY41tP52+QbXqpV3y/ZXDzs35M8eE1kRorybw9Lcx64y6XNEyNa89dtpTxa6ufzZaeNaGlRYZc0SE96msM2JaO0gZ3D3DHQz2l0usA9XnH/nYfjcFgGK9AWOpFPoZgLm7UkYPJRuX26+t5v/7c5OjwuLO7zUigNg1JdtAyk71+hKAQ8MfbT1ycfWe11NwcLo93BMd+et+hlrW4nHZ8NMArKNH+9PpmbNv3/tHk59NEju49PcTACCBrZ+z1nhMZVg+O9uQYLXDwY9dGb5i589f+KEVisf/7H9sgwMS+PbX/xSyluQlqEkCo+uTope88cmT50++cj/de+9fOY1r7adfCcHAOLKf8T/cNeuJlgHwni2Oan1izo+Ew+FdSXTi3cpOuzSYEwH41U/50QtErKNqqjzBiLh+3879P/VfPv3a4kufZ+sDBQCDfaD9F7/svfsvUcxaKlWe9v2wrvd+7E3ln7+3l6zcsb179dm7o7T/yPecWfvr1nvnnugg6wky4Rgw+73yu549+2bsvOc1f2H8Xx+SD9z35sHFYnvlWvj9y956Px+9AYb1tQCwm9duV8nZ/HcfpB/6mX/2N4e4PH6uvUrALAHq2ptr7hcgWF894fyJSms+fvR3xspurH1sf/aGb3/6o8+7YPzLP3n902uvULzyuYtncLKuVIr8R57feG0M89EvfO4kkjv74ad+669ffdOZ+fOz5y7+ah8Arv3wFx+MUNbWwzZzl4O18tGy+y9OHD2/dpSCpejg3sMi12F4Zf91bm90MSw2zr4Ls8Y0AoTnPv/kXcfv95x2N5/fuvHhX/1xxz78ufZCPRsEM3snnjn9ygkIa+3H50+ePrHWHd0cja9sF1l07s2PrSwAuPgwXztC893LC898ElXWV0/bz7D6zYTntpobs4MjSwN+4c0f+atsKUGsXv5t3f1huWf/32+w1gJWUDgg3j4AAFDGAJ0BKgQBPgE+VSSORSOiIRWrFdg4BUSxt3HesyAwQD+AEsAfgBdX4QsOr9Oc8nzlPxG3n3Y8zB/L0f/2P1Feet5qf3B/XT3bPTt/U/UA/mf+S64r94PYj/Wbyt/hY/rn/W/c74CP43/Xv/b7AHoAf+ziMf5V+IHtp8Gfwv5R+bf5J9I/pv8B+6/v9/eOM/1H+882P5X+HP6H+O9NvAf5v6hH5R/Vf+P6iv3Pbx77/u/QO97Ptn/T/y/+P8uj/g9IftD7AP6x/9P2E/1H/i8h77//zPYC/ov+B/63+a/Mv6a/7z/2f7X81Pb7+if6v/5/7T4Cf5x/aP+t68X/09zH7sf/H3Qf2V/8SHBoDuZepODhfYeQlKPF4BWGKUvdJmvRQah18dZUUnDuXXeylf8uW8yIxRtaWb7Gp0rv9V326nTvQB0EfHMnH0vC7EDrUd+Rs/Pe4H3UUXAorvw6oIn3COHRk9DmdSYWzD2FdA27zlWOAlRhis78VTGv/nRShvG8WCChfsJQxWxHkO3n4HPWKYK2JgofXXD+kEfRHbvxozYxp/78HtrGSUDTKT5THzP1448H5WWTrBKJZuM3MQUpYGHJ1bTi1etjXem+cj+yqmN4pc+3VsO6FG9KnmJ/vgpfs3aftyjY+xN69w399iMq1bEUsv1f8l9qJn9ycgWeCyTNuWiQg2gNAex/7OhCWmscn3Z0LfqPP6ovu2+rdWHvp2kenoMH3lS3W3u+qSaF3iNlkSfuuHd5dLCAXFel2DErVA4B9fvbrKY/W4GwHDO+3EWPNfFwnVnbBAwxblL96Y4SBCLf+2BUWX/8wK6EdRnX8Ua1s5I2DGDTw91AQ8qcztoQaNRFs+WlbKCSB5I47JNsZkruz81aRiv0L17cRbC+wPUfb5Qtgs5sxznORX8IOupxaDelrts362OWqhRglPsZBhhctFSjTrmD+TRIL+KcFD0Atypw78sBiT+1r06dXWT14mWczP5tMfUnSwOWjh2Z/XTsh2Wa/acxYNfBhKmAP/qPDrY0uhV6qH1BJr6u/5E54fMDdDudxdbaVUvybGk+byR4JMNypak5YMsHJYOZ8a80lDXBBZNLunHUEXWyu3hfp/l+BXtCf5bpI0CodgCUfQRZrtF2C8BnBaayM7df3E1KLF6McPqv6Zd5A6zquR7qSDsiIMQSct7vrLxGRAshZ78tq38LCqCcuRfKmpJDq11uWpoahTnJvClD6TgbRUWw7ntK1agWMT9/8kR+y0vu8V5/Y2rkihcNr3Cy807sn8+y3h2ERzEZrgByCVgz9DhsFM89vmIGrtfRFVe+uvLy8pyrlqkaTaw1ht1sJfNvsBRZfq/4cRmPH5zPE6RAzvuEymR2zWkuvxBVF02gD68okCWniLTh53SGMYb8Q60HPGr5ySfMyw1WA3dHh4KttaiN31F6GNF/9bVvw/Xg39UgH2juQNauwEk1iH/y6jR1Z7NBOV3Q5Dwi2S8IDuhcXp5YqXyOEL4aqJCj3HlYWDiMXVSraAHF6IkNwE6CO7tK1h+d6umCXfMVYL0Qn5qo36m9CP8pvm3/GM+3ZYUxMzE6I8nw6PvbEgxu5gipusrDZ3ikeGfGkZmPXNEkVr8SZ4cwdnQn/4uOB69HVsmQvTbvJLnZ+3OhtTxhwJpYfaen5QD2vBq5oMPHlEdFRc0+S43+0oKejqRQjqE6V9wn9+PZvvWZwlKiXsGJzln2sRHBTu+uW4zS1RNa1dU6tAGNtABNjNye9Is0hwNQvcBjIZZVYB/9hGa8hBlkVBP9Y6VqDysMnQHeZtwoJXSuoPPrfnnm/pfWQRNgpoiKSis0RNmuy/E+xSEO1qUTjBPl/qLgkblSdsUMidYydwFYh7mZO2qn09mjA/00gyrsQE2BCwp9WvIUeSvsl1AjBWHDxHNrrEI8buqBBV4ITKDQjU7etsk6HAjTQsiGLgIWP+j5r1APkWb0QlOnlu3WaEvAwAv0SQn500mqaaCWMUFaoQehheCukcLIU+zwhxuPpnUyLBq679NK3Bk+IlwodlNnX8Q3tZWoB2eWB/SFyzysBz/Jwv0STPQ2SObWrAzR/OG8Wt9EWwYpn0m6o8aXvO0SGG6k6hqSZ6GyeOwAAP4unEr/gAAAaTYAOI8YAjQPNfpkRgejqLuKzJPDwTuIz8FMlBdRqcpXwDLQg0gJjinsdFw2iPLTHOzVIM4ej6eiwFN6LmfREOdXbyI1MHEGQe/R4hAEdqEDCdFCEyTmcmtEpUyicA+nIhkYiQH+KsU9JH7h6wG6hkeGrPTk/vt+wgFosKJhlmU7FNBGfvR01IEmLIC8+KDU8iWSuETAo/rc+NfFyZdyyf7P5fHUNG29+e0hXoE1UCGlcIuE+kGf/M+FmsRYWfn82w961oFPG92SioVBdXOoyLCHqXOonSiIYQyzUShyriMaM7nPaMz4eTPRbi6aYS+znsApHqkaN4c9t5Xc7finiSOjOwkmjv7lM85cwrbZFIB5/LRPjziWFMNJ8UkvdgJ3gKjGF624WoNoHHtngw6NpQhal6v9O7Weo7THDSb4ABdXLwZzGjZAypNZUNnJsjQEED6eBkAUrquvt6GEfnRZNaiK1bI+ijUu8cBRnWmCpaaFo9+faMD3Y2UE6ueswrE4zQxBtToC7/zNfGlY/5UUmJ8l8w1ctqFPfZuozAea1OiX6Xnl2EESQQLjH4167TFWcpYUit8ak7Ox6f89Ztu9c6Kc29noLWKiInxNE9pGB+LEOBGho5oS15ofynGm216DUtwCvy0MRWIhz7cjKe8EBUX/+xO6KxUPt0SX1gJIc+ZtQx7N6I43jUMos1xBhbqjQA8vaOHCPVvSs3JHXuCR89eOZR8+1nWL9oMWvPp/aMQJN9W/qppnTe/Ptx6ppt2bdn9/TpwWhCP2bp6ndqKDcqlyC0jITcGFFczebwVccIXpUF1nAKi9NobHOkEhrGg/LB1l6gx/JiUz1pMe7XprORrFUnwnd39UMsnn9OYK+j3rK9x2bgBgz3GpC3NudoNhxMtr4KgfVm6WwfRcYJOoqzsca7xhb6z5CGXCAy54aeFliLOpJ0Vi+jWrc96Sb92a4RqbmdPb8BL8MaV9mL+XISpwcfqmXlk3wxaTCXEYAsrC11MHJFlsFKMJ+38jNIx9AohfZyWYD+1cvUv5S8Ux9I+tRZUXrNNSosZO6fUXI2QEYoHFNMSGZMS5z6IRbPIRs8Lu+iP/CuFZBCfxQCPXUxye3TeMKeZeED9JixEYSqeo3Hr6tzpxfBWI8K4+QLvdVEd/vVfCrbePTdWF9N0EsmBmzOw89vNLAK6rm8BXUsQ0heQ6fEHbNPSIDm1NHnltrngQjAAAAxD8DxcBIK7WsOIc7STmgsqXx05C26Ccm4k3LzjcYmuUKE5u52jyLcPZumg5REwyBc0iq6LqK6xoD4gFobGkme4SUbrSrxa7/x+h6Ym7VqP/uj4IXH7bugI9K4VnOKsyJkz4e7MYEzH7f6VUT9pODJdSWUEIixB2J85lNPMkE+F0GopBB/sUXv438KazYLXGBoDy4Gb6tcESqWFeudqHJaD3LY3wy3Qj2mp90Y1mse1zIGzxkrt7xOHLb5L2IDy4OZi7lp6LfV/R/ZQ4trPvW4sIT8fchlOaYTfYRpJ82WOPmigdvccjN6vnAWFyinjNyIs+PVtzLr/0NQrCbJWIkUFEmNPr8VM7g6RbAg7L2eYLMBCqoxy7Pb6gcr4B0BrijJSGE8d5KMckqW/ELgTFoUo98pyY8dwtz35ooGA3SRfYyxPAnURDG6hFb//aF/GiP0mNw0ZEYhECgLnD95NrpL3VL3CmuP7NFoD7SVdHdbso0XdpSEDBx9FweJhms9iyBrXabrWUvmr2jsIyNAj/K5JJA98y1eLWt5uy8pdJDy8WYVAVnN3UBRXwhDpmCfd9T+neBsYgBNr66wtaBlu6s/C0a2AA2VosFs0k3QRg96FbSzEBALgBRrQyWx84ZhpuKiAFed67rHaOGdw0LaNOFFziOx4IQ0D38pEACBFLGtw+8hvjeXzBOKMxy/KqTTUhFfnpi78bA44SG3y3owDWJ1Yv1jULz9wE0+XwQQNCvJEDIITjZybtb59YjAxHhmTNu1sTHE+ZrHn1iOzVAD8Ree3EmOANbZgU1SIUSqPk2LFALUFC2AHmCFuNMdcrutghMP8KzxOJ7pHnZleoZ8fZYGAdpeXb58Lghiwk/ZAO4fCZrF89nebMcOUIdb9+YUXbOxUSxd0JtebEoRVnKbd1rtXhKKl3NmaWRD/bK2w/IWjAXXABw7hm8KBVJa5AZWkF6zNF9Vx3cg0oYl8aeITtSnWd7gMNWOzEJ4D//IG6d8S07EMEqdzBdzRy68OZG8qKlYVRpsYGjZ45CBEy5VGtVfaSwb9Z4jxMijFd9i9lSKqHaF1h8FCpwLMONiRaehVUNoCvecScG91iLkRq4P3wa3vX0X+Glmg200R43nrIew0MAJC6nFSL6nCimnuQYfzY5EKyJeFJnOhy8xdKyWNUylrmkCYCCitZIqAyqoklHZLbSSYyAmMgbOE7u855D2acNdOexgF8X+ZpbgpOeMMsH21pQ4ORY5ZVHLh541S04Gf5fMZf2tLe39XdE93RDNwSLDKX4BQJ3zaBiDXjwJGIxomxUjvh8gqY5bdy66HdiOWnXinpyU3l3INSV/CC2BWbvg92F5CSWv/SEvKZNhh3y9QZpcfuxYXYR0ipJHbFNK1piNabHXEjUpCZ1aYUAhT/2yS8k5dDs85UEWjHS4dk6wMAvOhDKGgAD4IhN1c7rgltoigOWr+QLyHE+nofHi9ZmbRVrisMe56WDnEUQe674+2Dr3HxKyjLGDaer12s+/dg3dU7R97LbwZ4I2+JvrGikZLHJhkK9G8R+bqH0nlP5d2M0QRD/P6TIdhJ9rMxtQgJ1CP3Qm5FE42rHl9QVPssg8TCDh6v8C6AF2n1K3vuq4EQD4OJhZXjVpz3Xqlb2Uxh+ye/11aHY7N83sWy1h6S6xazsmxVlvFhoRT++2MGLOu8hWcAE0gaYVU6hq941N7wgYCWRSFz9A9JSaqvC7qIZpCndhBNFV5vypRD/dXJqRi/Ms9HWIaqnUkt/LlR68kZ5jvmZXA1IZVRcfYyuXp4dxVAuZKc4hNufiGJrC/yZ8UU5qK1VuASN+dLcKySNXTW5VLf7+Hl0AYAtS8reTVarmg4NTQ/Zh3iqSkCGyAungmiUbmwoBAOmM2oiZZ3UEaF8/Fwuc6XTWNzV1K84/mEVd3OKrG2BoNtqVHprR5/yXSnusbY3q46enssNy9SKYzVQkULWcZialJZvad7gLT9Ou58Wp4S387Gm04XVw/Kp7VXcMHhh64yjYs8pNJ2SKlQVwhzWy/4vmcpZTdLzFRUHS9quOQE8dj/bBZi7Rkjl8DbITdOTiLx4CHMKD0CXnrHI9JC/5wuDDBi4HGbDYCB68uATazJC+cNr8GxTua/TfbOKnw50kOhrteQ8Zn0MdEdjX3b/pAHlU7kp61eFaPpYNwrSdcJeA0VO4NwQN1Ex8MRVQ+s5X4REUxvZLJ+mXFFRsx7CIVXnlEQLuq4aeDr6TQ73XYN8K0Wrz/D7YhAGKJ3pkMWNYyRHoYR4wg/u6k9uyvFpo1/aODttUwOmkMWS6cDyWTEh/ohIeCTuQJhxrB8uLWLAAA6myGTZUHs1zP+CZfiH3/8WpHthjepzaFJW+71TqkQVahsNeA/v48VxH/xIkQF3emnNhWma3j5xK1UQSj9Tu1y7xg0RN9AzuYYq+sNzlYpPbAowZeVDSyNHet9o8BpVBwjxchw5+qbuziwX2H5zQnTMT/Bm0dCrG5K53VTlOSo60i0cqgCMDvH7thGUnfhYUomH0szi8MnaXdpuvXVMtjaRlZ/wQlrI28TORaNTBgzPyWRyVc45PjPEYPPBXdcv/57IgeQ2OtTAdYQptM9IXLTjqYpRpOY2bl7BHUlAoJtO0OCorBFfZAzZeXo/1DKSWWz2SOdKsAui9ZtulBIYTcAuKVwAF6pORVysCSD7TarMnRkrgClyMFU8ydtYeOVQwcHplQmQ4YG+EQdTAxkVt+DQ5IGvJB9XMrJvJFqg6l3Sj51SRB/9Q/KT5JK2QAhzW1xRs8TU2UKuO27l/D3ATuFocnhLk9GBOfgHcfAMxBIdqmTWmw4idSKoGwX/muOvMYg3t7SAaUQA4wcHA9T+RCYsKEC84toK35Dd8k30c0cEXnsqHpn62nNPj7640MUNXxOiSwFLavfLxO+EZu3Zxu70mcGImT29QA+hnQZlLrBtVY9oYs8JnenTwUxkBpyYFkXfOp82e6lsK0dSk2+/HZ3Nhc/jOtWRgCzQeFWTzzSm4T4dkU+zQKT6ZiwxQXDZa3xf03FVjk2uXf2EVEbVmpxI3wXl4EOrw8cLlyZsURCqOYuRkgUOv4FzemRMH9G4+BPfevVmcDXxtu4TGw5lXzwOOGGI152/pUHIaUjiVnAoPZ+uJOjxc9FbOfkb8Y/aTIzImprIOzb9Bm0x4AgYvBkhxdhuUNYe5RT+aqxDps4CBGzNq19vYl3dO8bQl3By2Ww2VH7/Taa5xXULYZwOGSgU598DVyNWobteDq2/pM8y3JMEnp/s76Y18Nk5ddbgI92ce16zkd5shzhaepFpu8/VKGxWtcCdMKobVXPFRkgo/ldz4ei184vWn2rdKTb0iuginls2+c/BFhwMcuVAhZUrv2Vg39wfPIuPvDCUsD6QukV5oYhP+aCd332MsioZz1wGN1TDLhvB5qcDScyhA+koQnxYhScp/lcuwNybkDV5I4U4XUgNgf+5q8AdszAAE1SKbkjlbRsbTCrKj2UftUgYkboAgLrssz/TfiRnFa6inrdm+B2AfiKWtsUcT+JWP9BnTtOhZJbba0LTix+/TB3P3GJIT1dD/wSYfSwkHDjkPzb+StpwXq/31XmFtne2XMmVl5fTlpNcTmnLgexqeEaJvqT8ITOFwwzZPFsnDaoITStIoHo5ZqtnZZZ6tcT0EZz/D60tZ4ZVtVqzfJgDX5HhyrsraYkPninP4T3i2QyPjWh0yaKffKmmSju7ySJeeeoAKSCzUz4FmMyVv64KGgIeN1yeCsxNQR2Yr1PSXdvONvM+K2dDMko3r9TeK3xJMUtAY9+eSxS6ezvk8VFrdxA+v0y4JnHNEMw453cQrttgOTLLIFncLWBeGbtGmkmI8k4FWkXvgXaoVCT+QZDlbqU1z0UlnGPcopj1NZymP60L2DdqSjXHIBpQtBRuTFnnb9FpW8Dr0y+0mIQSPWPr+KiwafZI/ObWWef3Q6PO2q76/lPH1oAc38TmDKIsglXO1gqct0/criY2+kWD6JCahIiNVHYnRcNRNIQtc0EqtalYmQWezWC8rFOK1GjnBq6l6DWcHMepQ7gshh59fOYeKKM6L7CbbEMGS7sK0vwNm9Vn/aaP1c7uHxyKJWJX0gywjrlRwdz+vdDq3yMMKW+Mrmo4ASwkyKMsgO3jt5yvGiwVLaXUyZxmFeu9AQ6PjyEm30/bXIMBEVYHTqbg5RAMuwiVyTxAlUU7r24BIf+ynyklRP6AA0m7vOBp5Sdv12iXvX2rByYUYhJkGCtgZ1fyXpoRqF+sPPbh+L8SVGtsGcjFwChsaxiHDZXLgP+pltT/119goAYO5vDyOAjRYys9pPArpswqE1Ft/T6S7JhM2uVKvqxQWIrlanHvKn7mtjwLILOy8hgo2L9YyWwSVY3CZpbUAHjITtxy07dstGT2uSgxcYkZvpVFZkl30EzUES0e5jU7Vx+Q+t5OyR4yYP1wV45n0PqASOihRluF0DftyyGe8Y9Sg97E9iZPoe+3qS7w6q5V/fL7vLgMInNyQUdR5ZobX1f89RC9Un4aLLCi4efuJtC/RE5PF9mBxnpm7LmW0RtkikMufvBh1H/QhSML2dlXMFg5EhkAzyIknGM3Sm/Rc09ccIYsCvLlP/zkwJtXeu66uz8bgn7DIuOiAt343WgOVsUiUCEvCM9SSZs1t2DtM9dGXT7uQWbgmhp7O6V9hP+tpUm9Kw/p0+LOt/PmvBLq1EMVY9jt3UGW1YiIO7ZGq8TW2qUoraht4a9qGkqc2dDoaa5n2ZZ6AQzQpFa5hdkqQ6Emvjv4fSlknvUaT5JupJqIQXlyL76DMaN7F/R7cn3v1P5RTPNX1Oyg1UpiPZC0RDHhgATdrVSWAPEyiAZ2/mxcvpq+AKekLqc1JpCz1oPeKnTAkIWk5AzFIHmEnuDuTGxDakMbBWf20M1Zke6XbQGUGXEbD+VE9bN6DwUsVOLTNAxISxRBgra+8HXXPv3KypzjrbKN4QMP2bHguC5FkENrT1StAdqcd02lt/aI1senWfv6Lb9shONgEZplE3q03XTNQwvAPPtc1XRF7tCNB5XCzn7uKn17QhlHRyF5n8Ix7yQhb6bKEpCdlW4Eo3dj7GCpyFiYfsOfKO2ba7BDwTP7gTMb5nipy3Bgisaza4Qfpa+1tW9RJG59wzyQk8efl09iGKPwv+Lv3KOPnUy0ro9IBQ9uj45wdKPZgt2pT+AexgmXj1s4c9piQoJ50eeHoooVjxKQZBEb5ZB7mFsvaHDNzS7rhzT+Wt8xQ8nhU8lW+fEzX6QNWJVFmc+zQtwts0Y23ctWnjKKX6vqCPnfppRcNNWAIkbHzJKWIVLRa6yRlSPel87tNgJzZIav8Offv1vIGLSZtfLxBus+NA/t8GuW+VYXf9XG8Q9c8iWvWrK8UPEk0jN3QVM74FgjA8kr+s3xThcbdVG4FzeeU9XKuz+pPOP1ViXV9PVW9v/5N/PziFDctVFgNtTowYy5gKY8FnJA1bF1tvEFC+71rUgg1aTITMOgPQvxvlCpkzn2LbXs6YzSJtok60YTo2fFMjbQskbCbkWHYe1OnoJ8GIapwm80KpoWIsQf786EYTl787vIGfynwPn1rcoxwPCYopPmk8AtVUpPQ9nMqSxuQ2ovjTRGQrB5Ozf66iRkjtJQFuMnTE0WRaC722tgCpdsTPe6CJdhtKPgoAy3HNUHGMfCv82nf7njXtauV6KNUMLAtajwLR0D7XIZtm7Dp+2+xwCUIq8Erp6NT/mbw/bsK8NaMeDUv1acUKE0Wf6kVpxcpp6kCwd/+x1sXSirfJf8mQz55ishNMmAWiVwMBqdfb/UVH66fNgrz4C/Xe6VOgBScydhZ/9RyHglErTxSnDM6K2ft9WryrLzDHWjGK4ozMH47pR0Rg5OZveoXTjum7sw5u+HOKOigUlxiJcIzLJ1TdAbiPSUL5K4CA/Jrf0MHLEkixb+9RNAJ5q7RAfC63IpzDqWt1Ie1zu0fQskWUtYjB8L771BReW9k8HRzntu3QY1+7hnxb1pREZoSt9u3yPjTXP7NOfd9DGq4TayuVgFjjJhjNGdx1EKBzmoG9/fkD60DenPn4mG7h1/Uw+ntr6av0g/haHVRxdOA4mDxWJizElL4VFwIo3wEJRzBGMkEPec+MkFIHoDW9zjKxS5S6Rfty2l0mOmJbTfM3FpdXmu+HiELeXTszZv9gILMpgQYKcOPMe1aDWcTeVHatNQVg0fka9q1uuE6TtWWnEHAJdQttcwksxlrXFtpoL6VFKeSUzsRITJu4/E7wgiqKqZki7s3ufgTo9do81HCL1Wq2Y1WRDLzJ+7xlSFAYgJir36lV5WTzPsrlUwbAfYRsQaFCtAO4J/T0NR9dNIBXRDuSo0Tx9RjGo8cvy2ycM07Dp3brE2tO/s5jugjS20Y6OPKpt9CSIgwIe9S/S0ZNczwSkCW0lQfkNBlga8jWnr67XutS43A4rPDLicOmMuaRk1A4LZ25YxAtVQ/bUWs2usz2r1ZsXESh/NiUBbjrVK1JASzoS7YWDEyWj9Q49zMXps/PC0A0siOwGTqQh4ZIyPfY7YAfdmc/0nPgk2vgAAZEg+nQK5JnHg1l+jsCn/peCe6MvZ0nHyBC+wDZs2/2IG6b7Q4zP7IFUZ0oUwq0lnChl7fmC799FnjGYmhDshB0/Jwzmrt2teyR0SNMcH9XIsY2bze+5dy348Vy6r66dr8k32OiYgtFOT03/3sYpAKV80KCkdhVDaUhnNtuaplcLhah40Zu54V1b72FDPvqBbwlzo13dmXeVcrOKox3z6CDJqYKKiCUWUtIG0dV+0ImDUcs6kD/m4vZIDPmEps0lHN3LgGWrSO1sYNlQs1MkymlEfSt2bvT2+n4coy8J3Go7S8eTPsbZtg6v5M6f6fnweB0v+lu2Y1/AGoOZ3qN3i+8txr55Xf+hp4MLnx0cr4/ZVEL7WRXT7IxCaZTDFS2SCPHf1AtJATXWqg2VtAw7SXBWWXCFEP12yZ8c5fYz1Z2We3g01CNKqHFSfdKFZRYkMSnST3w2cS1C/lwHjQp6whFzTX6mMllBrF2bM6fLE1tVx87dN73J/jNZt32ZL3br/7TSfcqRm4lFcxqeVUsd5NNOkguklSiuuJ0GmyIMtxsltd+3C0ssXWBmw15YDxXc45ciA41JSwTAhJN27CpBzASiBFjvmpJSBl+KJDq1oJZUJhzZReRqKWOT1Smmh3UxPRbQwSH4YmaKoqFDIBhXgNdCBhEmPZSyyqu3MJPnr8gEwh6r/X1MMmkozxIQw7/sEW5du9XTlQALBsmo4yF/DcsVZwZ01W0u2ddbuDhjrUkRMrtD+V9IhrMwnH+iAWl6YorQHr15/VFOGe85mgZifg9y6RP58UVWOtHu1Fm9ou9pWevbNV6tSnIMdC72PW9Gl8Vx2yIIvExqOjqG7Hmtp7gmcfdZaAg1kLyu+ndyo5LoGnoiSkudcVyhcpljkHpc4IfTlMyMx1lxDeaHtRuVgBc+MC8Qo5MRn9XPWYh6ccOn4Sv0xi6E8YqVW74IwrxfWDHxMdENsXY3KBc6qb856KO8HJDbsL5j8r/7UgDUymdzpOfdX9+V7nN/101TAjbtzOBrqUXOpFoYDHmcTsuEazHBhY8yX7Dg8qEXFLspIGy/ydxvU7c7FImNX7Pfayk7rIqqQ12d1EaChEZrQ7moV5Zu70EpYqIwFLDOh32OxdB31C6N84DLvwf/wv/NFmWlENf/9xD//bkNw0Jr/sfzPy/k/8XJi/V+fn/pc+YO7JzxADDO8nPU0RpVrXGd9DrNg5T4o1G4kWXdsv1qeOmNxdNC0STR3TK7UhnrlxVWYOHXsqQQsMe0PlYIaIqCMtaTMhNI4e1yX3OLd1A4Y/gwTWskmpHcqi+OIetwHTYPsLUmxURJDNBb9uwZ0yMrD05uvJ65U6caP+LA8uhSp+rEwWa61DCq7FcteRDMjOs2uI7gakv/NS8p/CtkGeyJ0Bp02DGh8WCxJkVZZZZUkOTvD4HVEWuwn8wb7cchy9/Uin0gRr+t7YpSpcgTO5isjUKrJjdh6xlyw1TjGe3v+LUIkv48TIo4J9RXUtA9u5VIFf8or3tqkB7pquYTd+YToBchyQvtw+YjXB0sIrWjTToBuFqB4CdiwgWj0T+Y+u9Ladng2EqYX+PZv58DKLHAb9PmOEPOO4Ov814onhdaZxvCJ+jjpiXGoKMD2UWFcUy/FWgBi1qP9fqaB/FZqCqfmZsPXsElN46cK+ksQfWaon7fVHjG4uTDMeZaLS3udX1YuVjRRd14GtyQFZoqmQTAU9SRbr5TVGRheaRQSGalIqo8pjeeuEyOfRh8jObfmcGhCJ+K5YWZRWAuWYMH5BTFkcnaLYivbPrpJtyet22zUwOW0RXtsUzUwP366WmoDQQgfqA93jZkEHbm9rVM0vovyaw/eJyvvkP0rzzH/CfU+7Rq4GOAlaU4cV51WJd6IUwQcYx8egfj8c5HOGBGWrbLgoPM9r31etMezHz9X0d9tzmtwJ94U5GNJc34jj3+QNFs5slRLVUWIotMNbrUev7iGQFaMV2AXTr5rVfcv+8fGX/jikJ4J5z4eK9HzqxUKQ5yGHaxUD6n4JdI6TP1v96vcfKxnvBXabwzunJXDyJWJ+DQj5ABDYF0466RnZVjG3LYfNekhDr200AUP3w93PTwyv14C3yz7lY++eAwoiyDK+BTKvedR0eVihD2LGd4nXz9K3p9hRPAZtP7SxcGx1gNStU/WVrF4VvLnaLn+Ml5vpRA+8j96szH3a+laXe/ysx8cTl95IoeRAIADjGrkLSVSnVNwpjVcDR4jXAELgrJvWhhoNTUAJ36oUdOzJ4j3ZRx7l0JNgh8YNbqCd+VAAKeVuqSZ1qk+4JnPYBdQFKTa5BmPf05nauL8SlStseR1ytoSbi9XudQPCLpv72rAnw9QowlSk4rpcahvN0yFn+tXjbsk8AIwfEvx6kEBbeQ0sj3p7VzlRptqR6wZQ0NnPzcAOImfGJwdeS53yZ8b8K/zsxMiddWb8Oll+fHQwCXQi1xqV57KjQtIB3IIocta0R3E77Vt9e40CV8JKbh+yos74jGfP+bfJAex08xgLt+bDXdgk52ox+saACFnbSAvsyiOAQhFf+NMWySJze/XFZpFXcflZPR7/LVYT7yhFDRsLAUnwQ4fcG4u52kyL5IGa1sMD4IExRzwza1Zz4ufXIjJIlTIGtqAcmxciE+fP234q1kP0DIQhtWdgZH/6H/izqP+p9VO7+rGyJOcg4A3avo096FrA96TrOMgwrMCYK0CHFXSKRUTCMBWakg0pBGYG9Qpw7L+RU2l2S0trvrCA34fma8cFhyOngCIUZkoqykqhhT9GroSXUKi1Ige1bJyrBtc4EXkhxKuyJG0alQ8y/ZkoQu+jhRkpEqx/gNQBGL7Qj8mlLXdk2KBx49WG6Zwe4RnjvYeWm3wKvXV/uE1NUmNHIzuqfPzI3AedSbgpXsdnMW1xfQQ+3BnrGffVk71eaK/d4N7RPhYB/U8jR22sNbXpOP0zwFLj8Q82TAm+6oB+6eyYsK3Puklglgkc4NsAAjjbzXmlBDrBlkm5UXLM46iJ1UNH2bNUL3y5GxDxhCPrx0jwf0xj+85ko7X1M0Fof6Rf7Lts+6JPg6IO+W2E+GEgleSpjgNemU6E4g0MOjuIL3uZ6o89d/k4T1yvQHurxZWJnHocdlxGuGy0JXxRM+KmWJorIEr+gfDgNLLmRyGQjhmLE82qXmFk0O/7a75LC5dVWaf+j0ipdyynAqc/hZaysADOqDwNAFzTb91UYEcFNMMsG7fORCmrg+0WvV0ec5lDwwyeNzZVjkEkdCbYzct6S1YBFVPTjVD2yHtnKuq3IyhBH7xObPB/6npOdY3hzjatLosUTHFGWUukr6OonN/F/4B+oPDiaE1H6oNwIW9r+5sPWdbpuAsBj+EiZ/1i7CI4Wyk8xZbISoNeget6CVNor+EJqID86xnRMRncQCwwaK+XUJ67Yc6QFiWtxLglXFp93mIBpG7/PDHwpNukPPW1CxMuB8UFKoiZk3FvkvbrzO7Cj6jyShcELtY1GJ2nzOEks4A/h3QYXOGgioSpHEcqjr+emPYMdoEQHiBRV0IbluEnJpxvYwVLuaSUDsVb6G07M5ZUumPuez8Qu8rwZz/+y7xCa5DnYoMc3BacSlWbTPvCOrjuCI0qiVCQNpVD9dRfJ+AJGbTbW5JY4mTe3WzC/TK7FhXr80QHO5Ow7pex35rcstAE9IYGNQjifoZ4aTKDF6H1EFBADN67HccLeEwxpHtX7tG9YVcGpIMEgILfzq9sSpfx6SC0gGaFTwjKaDd7FAXefVO6L1z0ogoWeOu4SThEX9bITHd1/0e35ztdSRiZ0Bh5NI6k9KwlAbxVJi1c4tLbMifhAxllzQUN/tQqSuN7MIp9Lif88kTSdgkptmkzvW6BHRbz+4dLoBGm0UhpqTPZ/t2I2mbvv5Y08WCtrQVtC07uvSE7Qw8pmCNkA+z+Zze/sB6xGGMbTwm9NixqQaZm2vjQs4VkyD1UGR+NkE6RYPVffT2OpV6CLThrmxaxBaw623qfN9//Iw2aZKA+36rCmiYjU6TP48Joiwx1AQB3pUnn44X68a1celdwQt8Po8M5MFOuhU5q56g7enGvE652iLy4zxTrzB8aG0G65f6yxRV2Gnw6LHpvefRosilQY8O4uSH/xaOimYL/sEP+2aj8/ktpflKOaj6f3gjWCyRnivvz3oFaZlf64Cpp+Gm4Gb9vuZm28exUIXMJwUOWSG1I0Ghw/GuW8mgCugciJpDztTJKszSLo0j1fMQfBTBCWMdNyqhoCFdQoElfPogK+f5tR2jyMJNSJr869s+25p2rWNXoJtX/ymMw5m52BC8QlP/3ktpANoFXt6q5T+qc5Jpjch1hSQowIU1mZ5IePK4Xw+tZiCic1rN8/2tW7yLUMET2oRzwpUuzCMYBVomNYdpbfWqmMOQCWH+PSLqerDxpGu/tHi9Myt3fk8+c5hL/xw+2X7pvmMgHRxZ8y/A4vXOinrL2uwctZhnPArl+Tv3wn3kXHMxldboq16t70huZPKSXYXR9sM7tgxE0FyPuw+vliQGXqe9Ber3rG9RDfDIouF7v65fLPD0PyuMlnAYU5N9fTQ1S2/pz6m9aFDdRcpDmnTke5KUbY+Wr4CYgIiuf/+27gCP8bdzccV7FdH5BXgSux6ADkNEn1rWulSbpeJ9f/5UPmqgSRS0tmfKs87b724FjwCvywah5/cPoRwwO1hVQxF015ypgxS5pE146unM1xyi1DohIm1gI7qJDsxnkX+4QLj89hqLxxvdKlpB/+dV8UadlzQ9xsesNNU+0H0GSay24HtPhSx1JyAz8NpCQYrbqmk8l6HNYpbLf6/8FQNKhW67jw9xpHn13O8bs6hFU2y9oAjsAwabmfkN8w3ZAshMAmS6MdnZQZhxSyE14gw+3wXR+wVRdBgY1/zMFgklP33Wv2fp9ve4Gu0f1JQCDaDMUv8m9GS10fIjqNcCp1cdFx+JfSsgxzTNCbwCc97Gci/Orto90VTD97fvOCWjeLbpRXnvmNC/CrxtyVBgcJqvKncYuDm5BZUQhTPhAwrphPAxmA7e0JFTTB7TZnk0YTGWVncAeA/qqjwM6RNj1dVWCe6PaFlDjmmhIQZYRUNitjvot6PfSUn7woqHMOH1j4Sf/DqQGcJRw3Rm86OeXlZT+87bsTxk+mObiTs/fFeCK5I+2qKTwZjNvQS5K15XiU2d3Qq8H2Veb8Rb2QJvHB6z539nl/qbtIwWSR0T/spBxOgeJjGQ1CHE3ifGO5IjTKpU7wE+Et5+YRJJdZ8+YuYeVhw2m8qTNJ1aMLtC1Y2PCD09A1f4TacSEcy9N2ZMb3wq7/RXiZqDIRkAmvX3hC6tsgFB5MPF3Ke0I13SdyZTwiuXsVmRyvnA5fIuWW0R5PFSPlVeQsvnZL6cIBQTU2pj/fY2JdI/M32tlA0F19h6TrstBeqviXJw/CXR8AFNz/JoJGeJFVJyiZre1USJRdSWRgvUpThf6/UH2aMYYPMTh9PVCQLkgTdhRnH8zPguhpY4kiBxXnxmPtgFVrMrNSxKPlyg7lIj5ItMJVSqkR3AuSh8U9g22DhAmUUh3v0s9bUvImRSaSKsGHeWkImEdUuR8cHpdu8Lj5AvQXsK5ZWH69fXZFfZ9QMhsBsFlR1QQdap3wDxFNb7ZM3l73lF6yE8UGn3tXdJwNcnLohZ4WLatx4QD8K4nQOlL0Jgzh13KNTEbzoGF6UWESp2eGp9u6/lds6r7AEO9529rPw/rZRqvsHxb9i0pwTZaakkRwFxxa2seCPwiEub7pDpdud4IZ3rYslSphszGPKHELKjq4Isee0/QvOGwk0BjVnmIFCmXqcUENz6Kovovn8S/8/5S0L+gXpd99SzKcteNr6g53UPABWNoi1DYVSxLUQ3ph44iWd386vD/yWsjyvJVt4Hoe90CsaG8UxbTyWPQoHrrzb4xTDDRRl7K5ZO0oq2doZDFXAot3qybHmfnNLijKWWYv81XWV5AEF525nnmNXWf23g5S59/9/m5zEnMu8fYuvXEVgqoD63jn7ITD4KYrmfun6XiTfgYlw5+8+TLKEnbV+r5DyRKBsakEtTwhiookpnCnSF4kP5KRLdrAlw/X5l+LMxyzjf5heuvG6Tk3F8gcEq0EZx3bTg+bA4PGUOsr5ASjyp1ED8YQ3IFPbi4j+J1dDp1c63+t3UdwjWW8C92DJsGFf+U6+RDBoXSlR7UtsgQVMtW6zf5RZT0GFnzOtG8esB+c8SfhYuReCWLDHsexrq3ROmmTNDGqcaVt6s7Kn3DTHZGcKyJ96L1xkyqFj+Od2Q/QEOu2xRWH6mpfL7ST7rk1jVUMOpe3DgqlP4SxUPC3zCokK0oQh0KLqGmqRPcQ13WR6hDnu+EmFsdloEDDtg0Nq/DNJgDadjFOmIQXYbe2Adn4G8bRBA2A9ZYrSFObVbQFda7dgr3zJEec4w4TlsRpS5p5ewebQ9NF/SyNQmGVCgxW2uYz54uDYAPFZo950xywo2rTgmQZR8CzdIqsrKjPVB7lMkMQldyZBrJa5TCOxOkFZj42zUiVwIllFCItjVHMfaXSkt1LSbn1H+8pGKgiIcBE6oKj8p6SpQx0xPj+j62D5vWBXkNLGQ0XcjC/hHw41Q6C3vg1HJexkZr0p8fnWaY5o1ZopZkz/NkEHvh3+smDRhYZN9tUMtPRpDlGi3nsxATTDEO55PGWDU8oyvkNwwwxUS3OTsU3mYjljyeL5gNCp9m9bSlEQ9MFO8WMZukXCPKKhnwAkACC354zB4NZxCvIwqCd+Ps3aRAOoGExt/xlqdjo9ixpMMJDNtiRoQffHdgQNd8CJE6QTRDBPGvh4wHTt3dP17OSGRoyccBRZpz0eio6pEg83fa7f4loYRvFULoKBvRVTUjsVMVIcf5uC4pAf1aEgb8hEtA3pZpKS0DkSLBJVX3vxroZmUo+YJ3sp3xS45H0bCgVsHsCwgGWTlgzb1SdTTGbClgW88VCkuxWdec0OBoqFLmNSVBzL57Vt9OV1xr1Uuu+28IxDsRZTvGpeaM7ZWRg3DYo66LmqedjDtGlKiaD9fEndB0/qdf4NAnDtQ7swAquyGkQc7Ki+UUH6qD5QAQ0paAIbOIXMPMh1H0JxSy7hv5F9kKaZmHaxdI405tKOU0xxHVcIseVt0XCKs6UpNcK++lbZ/S8pf5ngPj/qW2OOiS8hAmKDONQix2S50/IIprtGnoGMfw6xwvvnpFAs3yLZC+QehegCMDrcmIyTOWkFTrPE0ONIpfpt8ILv+bdoNjPyyHTLemJxm6KPFej2Q0U7pQ3Vfud2IfoiOY70DFt/sYZg4ZMS7w3TZL4O09uRujg8LBf5znkzgwTWx4ds01K7YrmtJt0bESRCwPgNQCgWjAjiTu6cp9GJVAh6cPKCGkACxcZ2em7jT64c4+wHDVDWZSQuB8dYKF3ivZm9nh7cioAfgZGO09Ax/93IvBzsoZyw+OTwQYQ0qIyFexsSVKsl0qYkOz4W95fAYnlWJrgUw5Cqi6r4T8fxtj7WawD5rxqAGq0wEpKuhCIZwcsiCQn2HTpUrEsq/7QWbz5fkd/FcsVAAj1YJj8q/QHK2MDO7wpxh6CaUmVdxffa1qtClwKHRa2u4q2XL9FjjoXZtJzBaZqOLYxKDcEKkhsq6qVCD6mb40NpxD4ebBxorEixXpII2XyVyttgv8SS1oZvx9iw/j/K0n8VqVVcjiAyUJDu8UjEKfvElZ9XseBU4oURxmTtOVIzuFtUrJdaIkK1dKDMV9ulDH9j7w9uux+tK+vPflzxrjAPE6Tyw7Ea2ffR04Si610g5TXlq2K0obzAqCFCyGDZvzu/0Ngy33jKI05QWq3vOQ8Jp+75Gfxf3oDCMf/F3j6TMbAUXwdOVZSwr4L/4qEhYiDvqmQ1FRbC/BnIGJbMB3MHMZdshQQh+YH04KJdtny+PlomTe8EQZCtTUzEeuB/54yGKfGn44hnjij4CG6mWjGzM4Jl6/NvZmi+nxMHot/hi2TUenVoAFRMfNWd9zWvYDZ2t1ZRRSFNTUW0kg4wmEJ9W7Ldm9uPMlaqBgtL9uSjdYSkZC33Fij/2VqM0l1V9b1Jkav5FhYHcJl5ad2Ml8hYk9aEgm48CrZ7mbN07cwL2nbBxNtqXw3RblungdSiiU59xtP0P4f5qYcupjFU2ZGOZFTU9brEjhzciea+EbLATZN7p4FLeQ7ausuyH6cQtL2G/QFc3CGOt3B8RNooZ4knPuatKnZ2BRJYAUXk5ayxi6C3JwFmwQyAg848PlIbMZjaZ8ghwMm4+od/2NrQkPztVSXKHWB1TBuX5POuilBenUPKiJrktzfL2bw1MyheXp/rgXZ/qUSIJGaGoVfuNKcoc9DRxCDVjifFIoOthQ1x8MrWqCRjTXRMdTw1cnG7ywz2hyGYZcBZcdOEgeg4QneB7XEcZZFJsFUew8EVKiVta/BzNgoQJ7sder4+OnGbx/y1A8s2ddElgcxF0DdyvVoeRBq/zgSNuGTslE4NPnzoOvkRLkeJKsyN4XktBZE1L6ju1oMQChxA9d4sogMToM/taR5JPHi3T5znigscZUgqsD3mOZ8aZsPM0hymTBaTYtZyd/OEOjW7aiU7S4PgHy+281pMJSz8MUzVCYhtqpA6rqDkOByJvAvtk9Fi9pTgCDvnxGOnKPylvpUctpSAr0ZPr6U7V0pTFYFGPF58eM+5hrNubrJ9YdqPJM24QxrGOd1YZ6uT1A5nsTcprfmO1ez3OyrfbvWcqWpuplfB/tf33MkXLTotsr5fgYpAsIW7kqqFTvleX5lZb/mAVEFSjlhRPG2a9svRGTzqIkbNBfIyrP0qb9vzXIui+bBTlsZAVMKjxVB6vwLB70UuM7foY88y4CZsap89GCOBc2neN9Kp+ab4reIRPbGt0HV4VUaP/ccurT/MedF56RoPV21hB6M2+E9YBJFUkCfaPaXO7L8AfMvhuZRLa2szzBWyvj9uQ5VR9KtvloG2u2z2AF4cZwbvZuOuTMuZEFYlQLtSv7FTMKvvkFSLP/85SqX1sy7OT9wNexWROtQmruDjJCaqLAlh5US6yzuDY5+Lg32WpyWLNIBVwFiBUcRMjPDzA8n8Yv4xK//LELJcPG9stUVu9szGO3C9cq8vOym1eJxybtb3MxgAErHmLBDKaf6J4ft8JfDRnYWGXW+fr6/bvAYh8eAPToRbpzndbppK+4Y+uMAGWLQaMwmfuIlQdQ0sIf5dzRBceEO3dThw2U1sKhsfhe7nqCsu2ngjlawtI4GgWi9TvzZ2mJjk/zvVTj1yr//ucAeGXNgEPRvlm9QxkoYBe81XHrT5P85lAEPOaie0EKUcCWsE2n5ugdqjgebT+4fqaGc3HoTGkzLsOrTJ1/DKoACfuUO6nqC9evHs15VV/UXKI3yeB/Q0TuizITzsOCBr4q8+3EQNEdS7o5jH801jV+CHuypVqYmsWu6IN/4bNvYvde/Knd3Vvr3d8x+ksIR35NZ7g5M1Zcf2v6CU/Zk1zbQkiAPwUxNIUrOn3n9H28fHuTNRxs40UVIhaWmbPLB3NACjnHeuywhgxfWTwlKjUSdJBN6CouSZqEIjf0zEPpPMebX80l2EmYFEhGTeLm5GGvxh07Zt2miGY/Ke4iyDUeYhNU5qNPn01wyY3l8TTDNrNDRpB0EECWnynDXhWfiC2F7NY4Li7xW5QxyV03JpGdpq9k3PQ7aFFo44DpTpe2kRKRhr8VuMbg6Cmjp5kME2qXP6J+zrzDImQRGe+BcBpplb05QNrtQc8lsHzB6LwzYj9QNVw37/2r1TYh17iB9m9ao6xMRdRJLaVbrzlRSAm3kLr5pMrpMBwaZ2pHO4Qm+DsWJy1mGyPdTkQbKwkLipKEJGdX+exLWHdpp6dKuJEYfqiNG79YNBdPnsxLorYtEVCgRv7Gl4wp3kikb3uEQ7sXQGgbTixJQF6TaqF5HNm1TU/JUAwIvK34XoO42ipGZllwS/RAfVwbObuhopWZVow91SE6IyIySA8qpXoD1wV9gFEAYmJHxxo0GCS4Y9YqdfvEqz9JYuhjT/F7/+9kf/qWFA2xb4rP0tcBAYw3d2TzokR8MVfF+wLrrkIWv9qRXWh1llwUav+++AAAJ1Ave8fNmmqOYGZBrfNgYEBIoqizwNMgpsxg5m09SXGOHNh7Uap67lIbtj5hRJy5NvroX/Rwab2DOjmpuob5nksuoyJayJaNyR9FI+/m+vAwDz6w4dbmx3fuHhlF3csZkoLOXHFVHnF9D2IjZkDb/Lbailhamsw0yeXZ8iHxScTbkuNIdz736hfFITKVn9aTcojOQm2N0tLU9U/PYDJynKa7KZ04/ZNkCFCgKFtYORSukjJbfGfoIPhaQLZnjkI65E8EGSP88tD2bLlag5JthJqmrvFzz5Um6AjzOoyLn85y9dy5XfPSavUuLDoLia732wbUc3bDngJixWky/1q8q/3u347xmcTopuTcAadY3wwtTNoarBmB/rC9zvU9PWBKBrhZ8NehFCokNpQ+oSLZuj3Yos4wM8kh5bAq2Y6MO72nQLAL/GsV86XTQokvbB4D2LkwfCcnLtSMnsu0yhSMAkA4AAAAAABfOmgTPTV48ej0u7rZ1kuJQd/aG2QLoe8hFmkYPzkjJebhhYqzmwJlkiqO1a5RMMYs5zYaqpvyST9J8zq0wO8k+bsQD4TaS06S/laKh5RfA523K+gQExJqZE1OL001xYvN1SoQazMYoXNkiSVOBvOKVcJgqixkt/vhdYB/fLc1SlzkD7KnNOLMnUJF3fMFVa4EjdQcKw24lbSVBOHQ+lc6PU2AZzOfZZW3SJN5c34Ze5GUWi509k5KX3vcbx2xvzwhnvERWNVzY+chmDCDr3WbVzeh3ombmrsPTB1d/8M3EgtbbXl1NKg6lHWWTSjPC2EMJcs0ndFyPKLJD6iwgKD3Fy12WbBVDcPd25Bo0ADiCvIzzZOw/BZS2ziQ7ePVjrbYUGLuQWdnlE3oHUZgat4ZOvK4jw/gAAAJdoQEosCB3fFtuzFCSCG6dpDg+or+EPIr5fdCr0PdI95/Gz8XFEJszyJgG9Hi3DWAS9SuCMHbKHZMVuhTL7rg6Ac1zmbcXVwS44LFpQThmsvunYBZN3sx+bxPzeHkWxSRUm2+Cs1AjQDnT8Kopw31QbhlgoFwM4i2PjEeBS2lvM+InerLHs49lbEu+Nyp2aojedaHhpeOBwzdqi5AaA4n5CdSaMCqXIi9+onfblCfM70CLr+pnrJDAYG+gzD1xxJlvoJvUWUAaUe4c7+9r2AJJayhNdUV8CZL6KLvj0xerm0xJMiYj6D4aHHzVwuNzSTnKgB3mJ7gybWmGMPmftJPTbHaRIxbKJ82MxRym4hZoTcaWCRUm8xoY9iuCCSsoUChK6aTgqNWXrYJwREDeRP/Wk9YdjIobVcyAqHvyr3IgX2jKQKj43v1JtM8RbSoHXDhJx0OPXoAAAAAAA";
    function angelClawSvg(){
      // 天使聖爪粒子：白／冰藍聖光星塵環繞劍身飄浮閃爍；不放黃色背景光圈（使用者要求背景黃光改掉）
      const cols=["#ffffff","#bfe9ff","#7fd0ff"];
      const dots=[[13,24,2.1],[23,11,1.4],[42,6,1.7],[63,8,1.3],[82,17,2],[90,38,1.5],[87,62,1.8],[73,84,1.4],[52,93,2],[30,88,1.5],[11,70,1.7],[8,46,1.3],[18,54,1.1],[78,48,1.1]];
      const stars=[[17,37,4.6],[85,28,5.4],[89,57,4.2],[69,89,4.8],[27,82,4],[10,59,3.6],[50,4,3.8]];
      const dot=(d,i)=>`<circle class="dgAngelP" cx="${d[0]}" cy="${d[1]}" r="${d[2]}" fill="${cols[i%3]}" style="animation-delay:${(-i*.37).toFixed(2)}s;animation-duration:${(2.4+(i%4)*.35).toFixed(2)}s"/>`;
      const star=(d,i)=>{const[x,y,r]=d;return `<path class="dgAngelP dgAngelStar" d="M${x} ${y-r} Q${x+r*.18} ${y-r*.18} ${x+r} ${y} Q${x+r*.18} ${y+r*.18} ${x} ${y+r} Q${x-r*.18} ${y+r*.18} ${x-r} ${y} Q${x-r*.18} ${y-r*.18} ${x} ${y-r}Z" fill="${cols[(i+1)%3]}" style="animation-delay:${(-i*.53).toFixed(2)}s;animation-duration:${(2.8+(i%3)*.4).toFixed(2)}s"/>`;};
      return `<g class="dgAngelParticles" aria-hidden="true">${dots.map(dot).join("")}${stars.map(star).join("")}</g><image href="${ANGELCLAW_IMG}" x="7" y="0" width="86" height="100" preserveAspectRatio="xMidYMid meet"/><g class="dgAngelParticles" aria-hidden="true">${dots.slice(0,6).map((d,i)=>dot([Math.min(94,d[0]+4),Math.max(5,d[1]-3),Math.max(.8,d[2]*.62)],i+7)).join("")}</g>`;
    }
    function weaponSvg(it, skinOpt){
      const skin = skinOpt || weaponSkinOf(st);
      const tier = it ? itemKind(it) : 0; // 造型永遠是這把武器本身，限定外觀也只給該武器本身
      let theme = WEAPON_THEME_BY[skin.theme] || WEAPON_THEMES[0];
      if(theme.limited && tier!==theme.weaponKind) theme = WEAPON_THEMES[0]; // 換其他武器不套限定外觀
      const glow = theme.glow || (it ? RAR[it.rar].c : "#b7a888");
      const o='stroke="#241a12" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
      const blade=`fill="${theme.blade}" ${o}`, gold=`fill="${theme.accent}" ${o}`;
      const arts=[
        // 短爪刃
        `<path d="M24 76 L78 16 Q88 6 90 4 Q88 26 76 44 L40 84Z" ${blade}/>
         <path d="M34 70 L76 24" stroke="${theme.metal}" stroke-width="3" fill="none"/>
         <path d="M20 66 L42 88" stroke="${glow}" stroke-width="7" stroke-linecap="round"/>
         <path d="M16 78 L30 92" stroke="${theme.grip}" stroke-width="9" stroke-linecap="round"/><circle cx="14" cy="94" r="6" ${gold}/>`,
        // 獵手弓
        `<path d="M34 6 Q86 34 78 88" fill="none" stroke="${theme.grip}" stroke-width="8" stroke-linecap="round"/>
         <path d="M34 6 Q86 34 78 88" fill="none" stroke="${glow}" stroke-width="2.6" stroke-linecap="round"/>
         <path d="M34 6 L78 88" stroke="#f3e8d2" stroke-width="2"/>
         <path d="M22 82 L84 22" stroke="#c9a86a" stroke-width="4" stroke-linecap="round"/>
         <path d="M84 22 l-14 1 7 10Z" ${blade}/><path d="M22 82 l-8 10 12-3Z" fill="${glow}" ${o}/>`,
        // 星塵法杖
        `<path d="M18 94 L66 34" stroke="${theme.grip}" stroke-width="8" stroke-linecap="round"/>
         <path d="M18 94 L66 34" stroke="${glow}" stroke-width="2.4" stroke-linecap="round"/>
         <circle cx="74" cy="24" r="15" fill="${glow}" opacity=".35"/>
         <path d="M74 4 l4.5 12 12 1-9.5 8 3 12.5L74 30l-10 7.5 3-12.5L57.5 17l12-1Z" ${gold}/>
         <circle cx="74" cy="21" r="4.5" fill="#fff3c4"/>`,
        // 月牙鐮
        `<path d="M16 96 L58 30" stroke="${theme.grip}" stroke-width="8" stroke-linecap="round"/>
        <path d="M58 30 Q96 22 94 58 Q80 34 52 40 Q44 34 58 30Z" ${blade}/>
         <path d="M60 36 Q84 32 88 50" stroke="${glow}" stroke-width="3" fill="none"/>
         <circle cx="54" cy="36" r="6" ${gold}/>`,
        // 雷霆錘
        `<path d="M16 96 L56 48" stroke="${theme.grip}" stroke-width="9" stroke-linecap="round"/>
         <path d="M38 22 L82 8 L92 34 L50 52 Q36 40 38 22Z" fill="${theme.metal}" ${o}/>
         <path d="M46 26 L80 15" stroke="${theme.blade}" stroke-width="5" stroke-linecap="round"/>
         <path d="M66 14 L56 34 h9 L54 52 L76 28 h-10 L74 12Z" fill="${theme.accent}" ${o}/>
         <path d="M40 44 L88 28" stroke="${glow}" stroke-width="4" stroke-linecap="round"/>`,
        // 影爪匕首
        `<path d="M22 78 Q60 74 88 22 Q92 12 90 4 Q70 44 34 62 Q24 68 22 78Z" fill="${theme.blade}" ${o}/>
         <path d="M36 64 Q66 54 84 24" stroke="${glow}" stroke-width="3.4" fill="none"/>
         <path d="M16 66 L38 88" stroke="${glow}" stroke-width="7" stroke-linecap="round"/>
         <path d="M14 80 L28 94" stroke="${theme.grip}" stroke-width="9" stroke-linecap="round"/><circle cx="12" cy="96" r="5.5" fill="${glow}" ${o}/>`,
      ];
      const rar=it?it.rar:0;
      if(theme.k==="angelclaw") return `<svg viewBox="0 0 100 100" aria-hidden="true">${angelClawSvg()}</svg>`;
      const spark = theme.k!=="original" ? `<path d="M88 62 l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="${glow}"/><circle cx="16" cy="30" r="3" fill="${glow}"/>` : "";
      return `<svg viewBox="0 0 100 100" aria-hidden="true">${rarFxBack(rar,glow)}${arts[tier]}${rarFxFront(rar,glow)}${spark}</svg>`;
    }
    function skinGlow(it){ const th=WEAPON_THEME_BY[weaponSkinOf(st).theme];
      if(th.limited && (!it || itemKind(it)!==th.weaponKind)) return it?RAR[it.rar].c:"#b7a888";
      return th.glow || (it?RAR[it.rar].c:"#b7a888"); }
    function skinName(){ const eq=st.equip.weapon, th=WEAPON_THEME_BY[weaponSkinOf(st).theme];
      if(th.limited && (!eq || itemKind(eq)!==th.weaponKind))
        return eq ? `${SLOT_BY.weapon.names[itemKind(eq)]}・原本光效` : "原本光效";
      return eq ? `${SLOT_BY.weapon.names[itemKind(eq)]}・${th.n}${th.limited?"（限定）":""}` : th.n; }
    function weaponHtml(){
      const it=st.equip.weapon;
      const sc=it? (0.94+Math.min(.26,it.ilvl/260)).toFixed(2) : "0.9";
      const label=(it? `${itemName(it)} Lv.${it.ilvl}` : "新手木劍")+"（外觀："+skinName()+"）";
      return `<span class="dgWeapon shiny${it&&it.rar===4&&weaponSkinOf(st).theme==="original"?" mythic":""}" style="--wgc:${skinGlow(it)};--wsc:${sc}" title="${esc(label)}">${weaponSvg(it)}</span>`;
    }
    // 裝備圖示與貓手上武器同一渲染：武器一律用 weaponSvg(it)（同種類/稀有度光暈/星芒），
    // 裝備頁看到的那把跟貓手上拿的一模一樣；其他部位用 equipSvg，稀有度越高裝飾越華麗
    function itemIconHtml(it, cls){
      if(!it) return `<span class="${cls}">${SLOT_BY.weapon.icon}</span>`;
      const rc=` rar${it.rar}${it.rar>=2?" shiny":""}${it.rar===4?" mythic":""}`;
      if(it.slot==="weapon"){
        const worn = st.equip.weapon && st.equip.weapon.id===it.id; // 穿著中的武器圖示跟貓手上同一外觀；背包/圖鑑顯示實際造型
        if(worn) return `<span class="${cls} weapon dgRarIcon${rc}" style="--wgc:${skinGlow(it)}" title="${esc(itemName(it))} Lv.${it.ilvl}（外觀：${esc(skinName())}）">${weaponSvg(it)}</span>`;
        return `<span class="${cls} weapon dgRarIcon${rc}" style="--wgc:${RAR[it.rar].c}" title="${esc(itemName(it))} Lv.${it.ilvl}">${weaponSvg(it,{theme:"original"})}</span>`;
      }
      return `<span class="${cls} dgRarIcon${rc}" style="--wgc:${RAR[it.rar].c}" title="${esc(itemName(it))} Lv.${it.ilvl}">${equipSvg(it)}</span>`;
    }
    const timers=new Set(); const later=(f,ms)=>{const t=setTimeout(()=>{timers.delete(t); if(alive)f();},ms); timers.add(t);};
    const ivs=new Set(); const every=(f,ms)=>{const t=setInterval(()=>{if(alive)f();},ms); ivs.add(t);};

    function affHtml(it){
      return it.aff.map(([k,v])=>`<span>${esc(AFF_BY[k][1])} +${v}${AFF_BY[k][3]==="%"?"%":""}</span>`).join("");
    }
    function itemHtml(it, opts){
      opts=opts||{}; const r=RAR[it.rar], s=SLOT_BY[it.slot];
      const cur = st.equip[it.slot], diff = cur&&cur.id!==it.id ? itemPower(it)-itemPower(cur) : 0;
      const worn = cur&&cur.id===it.id;
      return `<div class="dgItem rar${it.rar}${worn?" worn":""}${opts.compact?" compact":""}" style="--dgc:${r.c}">
        <div class="dgItemHd">${itemIconHtml(it,"dgItemIcon")}
          <div class="dgItemMain"><b style="color:${r.c}">${esc(itemName(it))}</b>
          <small>${r.n}・${s.n}・Lv.${it.ilvl}${!opts.compact&&enhOf(it)?`・強化 +${enhOf(it)}`:""}</small></div>
          <div class="dgItemPower"><small>戰力</small><b>${fmt(itemPower(it))}</b>${diff?`<em class="${diff>0?"up":"down"}">${diff>0?"▲":"▼"}${fmt(Math.abs(diff))}</em>`:worn?`<em class="wornTag">穿著中</em>`:""}</div></div>
        <div class="dgItemBase">${it.slot==="weapon"?"⚔️ 攻擊":"❤️ 生命"} +${fmt(it.base)}${it.aff.length?` <span class="dgAffCount">詞綴 ${it.aff.length} 條</span>`:""}</div>
        ${it.aff.length&&!opts.compact?`<details class="dgAffFold"><summary>看詞綴</summary><div class="dgAff">${affHtml(it)}</div></details>`:""}
        ${opts.actions?`<div class="dgItemBtns">
          ${opts.equip?`<button class="primary" data-equip="${it.id}">穿上</button>`:""}
          ${opts.compact?"":`<button data-upgrade="${it.id}">${s.icon} 強化${it.slot==="weapon"?"傷害":"屬性"} +${enhOf(it)}→+${enhOf(it)+1}・${fmtGold(upgradeCost(it))}金</button>
          <button data-upgrade10="${it.id}">連續強化 10 次（至 +${enhOf(it)+10}）・${fmtGold(upgradeCostN(it,10))}金</button>`}
          ${opts.salvage?`<button class="danger" data-salvage="${it.id}">分解 +${fmtGold(salvageGold(it))}</button>`:""}
        </div>`:""}
      </div>`;
    }

    const myCat = () => (ctx.me && ctx.me.cat) || "orange";
    const myName = () => (ctx.me && ctx.me.name) || "我的貓";
    const myFace = face => ctx.hatSprite ? ctx.hatSprite(myCat(), face||"happy", ctx.me && ctx.me.uid) : ctx.sprite(myCat(), face||"happy"); // 地牢貓套用小窩服飾（帽子＋圍巾/眼鏡/衣服，與小窩同一套）
    // 全屏原野場景（原創 SVG）：青綠草原、岩柱遠景、紅葉樹、地面碎石，色調隨關卡微變
    function stageBg(zone){
      const pals=[["#9fd8cf","#6fc4b8","#4ea89b","#5b7d8c"],["#8fd0c9","#5fb8ad","#439a90","#527a86"],
        ["#a8dcc0","#74c49a","#54a87e","#5d7d74"],["#93c8d8","#63a8c4","#4a8fae","#546e8c"],
        ["#9fd8b8","#6cc48f","#4ea873","#5b7d6e"],["#8fd4cf","#5cc0b8","#3fa098","#4e7486"]];
      const [sky,mid,ground,rock]=pals[(zone-1)%pals.length];
      const speck=Array.from({length:70},(_,i)=>`<ellipse cx="${(i*53+zone*17)%400}" cy="${150+(i*37)%300}" rx="${3+(i%4)*2}" ry="${1.6+(i%3)}" fill="${i%5?"#00000022":"#e88a4d88"}"/>`).join("");
      const tufts=Array.from({length:36},(_,i)=>{const x=(i*61+zone*23)%400,y=170+(i*43)%270;return `<path d="M${x} ${y} q2-9 5-12 M${x+4} ${y} q0-10-3-14 M${x+8} ${y} q3-8 7-10" stroke="#2e7d6b" stroke-width="1.8" fill="none" opacity=".55"/>`;}).join("");
      const trees=[[36,150],[118,138],[292,142],[362,156],[196,132]].map(([x,y],i)=>
        `<g><path d="M${x} ${y} q3-22-4-34 M${x} ${y} q-2-20 8-30" stroke="${theme.grip}" stroke-width="4" fill="none" stroke-linecap="round"/>
         <ellipse cx="${x-14}" cy="${y-38}" rx="30" ry="11" fill="#c45a4a" opacity=".9"/><ellipse cx="${x+16}" cy="${y-34}" rx="26" ry="10" fill="#d8765a" opacity=".9"/>
         <ellipse cx="${x}" cy="${y-48}" rx="24" ry="10" fill="#b84a52" opacity=".92"/></g>`).join("");
      const shrine=`<g transform="translate(200,118)"><path d="M-16 26 L-10-16 Q0-26 10-16 L16 26Z" fill="#3d4a56"/><path d="M-7 26 L-4-8 Q0-14 4-8 L7 26Z" fill="#2b353f"/><circle cx="0" cy="2" r="6" fill="#ff7a1a"/><circle cx="0" cy="2" r="11" fill="#ff7a1a" opacity=".25"/></g>`;
      return `<svg class="dgBg" viewBox="0 0 400 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><linearGradient id="dgSky${zone}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${sky}"/><stop offset=".3" stop-color="${mid}"/><stop offset=".34" stop-color="${ground}"/><stop offset="1" stop-color="${ground}"/></linearGradient></defs>
        <rect width="400" height="460" fill="url(#dgSky${zone})"/>
        <path d="M-10 150 L20 60 Q60 40 96 62 L110 150Z M96 150 L130 44 Q176 26 214 50 L226 150Z M214 150 L252 58 Q296 38 332 62 L344 150Z M330 150 L362 70 Q396 54 420 76 L420 150Z" fill="${rock}" opacity=".85"/>
        <path d="M20 60 Q60 40 96 62 L92 84 Q58 66 26 82Z M130 44 Q176 26 214 50 L208 74 Q172 54 138 70Z M252 58 Q296 38 332 62 L326 84 Q294 66 260 80Z" fill="#ffffff33"/>
        <ellipse cx="200" cy="300" rx="240" ry="150" fill="#ffffff14"/>
        ${trees}${shrine}${speck}${tufts}
      </svg>`;
    }

    // 傳送門融入場景（照影片觀察、原創繪製）：不是另外浮一座拱門——
    // 整個競技場是同一張世界座標（820×1240）一體繪製：遠層岩台橫貫上方、中央淺色岩壁
    // 襯著石像神龕（胸口橘紅核心＝傳送門）、左右珊瑚台壓住神龕基座兩側、左右岩壁從
    // 岩台一路連到競技場兩側與底部珊瑚岸，淺色水道從神龕腳下連到畫面底部，交界都有
    // 泡沫邊/陰影/霧帶銜接，不再是縮放貼上的獨立圖層跟外層對不齊。
    // 場景放在 dgWorld 裡跟鏡頭一起捲，傳送門（神龕胸口核心 410,408）跟著場景動。

    // ===== 每一區場景風格不同 =====
    // 同一座神龕傳送門＋競技場骨架（傳送門跟場景捲、活動範圍不變），
    // 但每一區換整套配色（地面/岩壁/水道/兩側台/石像）＋專屬天空與地面道具＋專屬地標，
    // 不再十區都是同一張珊瑚水道。720 關後週目依序輪替十區風格。
    const AREA_SCENES=[
      // 1 塔樓起點：青綠水道＋珊瑚台（原定版）
      {g:["#93c8bd","#63bda9","#4cab98","#3d9687"],far:["#8fb2c0","#69909f"],wall:["#55768c","#42637a","#33536a"],
       pale:["#e7dfba","#dcd3a4","#c4b183"],path:["#c9efe0","#8fdcc9"],side:["#d97a6b","#c05a5e","#8f3d4c"],
       stone:["#5a6d7d","#3d4f61","#2b3a4a"],foam:"#eafff6",shadow:"#1d5a4e",plant:"#2e8f76",plant2:"#2b9a92",
       accent:"#ff9a3d",accent2:"#b85a2e",top:"#c3d9dd",line:"#2b4356",moss:"#d8e29a",trunk:"#3d5a4a",
       paleHi:"#efe8c8",paleSh:"#b7a276",band:"#d9b8a0",sideTop:"#e58a76",sideSh:"#7c3244",dark:"#22303f",stoneHi:"#677c8f"},
      // 2 沙漠：黃沙、乾河床、陶土台
      {g:["#eed49c","#e0b96e","#cf9a4e","#b57e38"],far:["#dcb078","#c08a4c"],wall:["#b57e44","#96622e","#74481e"],
       pale:["#f6e3b4","#ecd09a","#d4ae6e"],path:["#f9ecc4","#eed49c"],side:["#d98a5a","#c06a3e","#8f4a28"],
       stone:["#8a6a4a","#6b4e32","#4a3420"],foam:"#fff3d0",shadow:"#8a5c26",plant:"#4a8a4e",plant2:"#67a85e",
       accent:"#ff8a3d",accent2:"#a85a28",top:"#f2ddae",line:"#6b4420",moss:"#e8d29a",trunk:"#6b4a2a",
       paleHi:"#fbf0cc",paleSh:"#c8a468",band:"#e0b888",sideTop:"#eda06e",sideSh:"#74401e",dark:"#3d2812",stoneHi:"#a8845c"},
      // 3 霧墓原野：灰綠霧氣、苔石
      {g:["#93a48e","#74866e","#576b52","#3f523e"],far:["#7d8f82","#5c6e60"],wall:["#54685a","#40544a","#2e4038"],
       pale:["#c2c8b2","#aab39a","#8a9478"],path:["#b4c2a4","#8fa384"],side:["#6e8264","#54684e","#3a4c36"],
       stone:["#5c6b62","#43524a","#2c3832"],foam:"#e8f2e2",shadow:"#2c4030",plant:"#5a7d5e",plant2:"#7d9a72",
       accent:"#9fe8d8",accent2:"#4a7d72",top:"#c8d4c2",line:"#2c3830",moss:"#b8c49a",trunk:"#3a4038",
       paleHi:"#d8dec8",paleSh:"#8a9478",band:"#a8b096",sideTop:"#8aa47e",sideSh:"#2e4030",dark:"#1e2a22",stoneHi:"#7d8f84"},
      // 4 血月沼澤：暗紅紫、血色水道
      {g:["#6e3a4a","#552a3c","#3e1e30","#2a1424"],far:["#5e3244","#422233"],wall:["#4a283c","#371c2e","#261222"],
       pale:["#9a6a72","#7d525e","#5e3a46"],path:["#c04a52","#8f2e3a"],side:["#7d3044","#5e2233","#3f1624"],
       stone:["#5e4450","#45303c","#2e1e28"],foam:"#ffd8d2",shadow:"#200e1a",plant:"#3f7d5a",plant2:"#5a9a72",
       accent:"#ff4a4a",accent2:"#8f1e2e",top:"#a87d88",line:"#24101e",moss:"#7d8a5a",trunk:"#2e1e24",
       paleHi:"#b88890",paleSh:"#5e3a46",band:"#8a5a62",sideTop:"#9a4452",sideSh:"#2e101e",dark:"#180a14",stoneHi:"#7d5e6b"},
      // 5 熔火洞窟：炭黑、熔岩河
      {g:["#5a3428","#452620","#301a16","#1e100e"],far:["#6b4030","#4c2c20"],wall:["#4c2e24","#38201a","#26140f"],
       pale:["#8a5a42","#6e4430","#4c2c1e"],path:["#ffb35c","#e85a1e"],side:["#5e362a","#45261e","#2e1712"],
       stone:["#5a443c","#40302a","#2a1e1a"],foam:"#ffe0b8",shadow:"#140806",plant:"#8a4a2a",plant2:"#c46a32",
       accent:"#ff7a26",accent2:"#a83a14",top:"#a87d62",line:"#1c0e0a",moss:"#c48a4a",trunk:"#2e1a12",
       paleHi:"#a87a5a",paleSh:"#4c2c1e",band:"#7d4e36",sideTop:"#8a4e36",sideSh:"#1e0e08",dark:"#120806",stoneHi:"#7d6054"},
      // 6 霜凍墓穴：冰藍雪原
      {g:["#d8ecf6","#aed2e6","#82b2cc","#5e8fb2"],far:["#b8d4e6","#8ab2cc"],wall:["#6e96b2","#527a96","#3a5c78"],
       pale:["#f2f8fc","#ddeaf2","#b8cede"],path:["#ffffff","#dff2fa"],side:["#8ab8d4","#6696b8","#466e8c"],
       stone:["#6b8296","#4e6478","#34485c"],foam:"#ffffff",shadow:"#3a5c78",plant:"#2e6b5e",plant2:"#4a8a7a",
       accent:"#5ac8fa",accent2:"#2e7da8",top:"#eef6fc",line:"#2e4a63",moss:"#d8ecf2",trunk:"#3a4a52",
       paleHi:"#ffffff",paleSh:"#a8c2d4",band:"#c8dce8",sideTop:"#aed4ea",sideSh:"#34526b",dark:"#1e3448",stoneHi:"#8aa4ba"},
      // 7 影蛛巢穴：暗紫、蛛網
      {g:["#4a3866","#382a52","#281e3e","#1a1229"],far:["#54426e","#3c2e52"],wall:["#3e2f5c","#2e2247","#1f1733"],
       pale:["#7d6a9e","#635284","#473a63"],path:["#9a84c2","#6e5896"],side:["#5c4482","#453263","#2e2147"],
       stone:["#55466e","#3e3354","#2a213c"],foam:"#e6dcff",shadow:"#120a20",plant:"#6a5a9e",plant2:"#8a76b8",
       accent:"#8affc1",accent2:"#3d9a6e",top:"#9a8ab8",line:"#1c1430",moss:"#8a7da8",trunk:"#241a38",
       paleHi:"#9a8abc",paleSh:"#473a63",band:"#6e5c8c",sideTop:"#7d62a8",sideSh:"#201638",dark:"#120c22",stoneHi:"#75648f"},
      // 8 雷霆峽谷：石板藍灰、電光黃
      {g:["#6b7d94","#54687e","#3e5064","#2a3849"],far:["#7d8fa8","#5c6f88"],wall:["#4c5f78","#394a60","#28364a"],
       pale:["#b4c2d2","#96a6ba","#72849c"],path:["#d2deeC","#a8bccc"],side:["#5f748e","#475a70","#314254"],
       stone:["#5c6b7d","#435263","#2c3846"],foam:"#eaf2ff",shadow:"#1c2836",plant:"#4a7d72",plant2:"#67a894",
       accent:"#ffe14d",accent2:"#c4a51e",top:"#c2d0e0",line:"#22303f",moss:"#a8b89a",trunk:"#33404e",
       paleHi:"#d2deeC",paleSh:"#72849c",band:"#96a6ba",sideTop:"#7d94ae",sideSh:"#243242",dark:"#16222e",stoneHi:"#7d8fa3"},
      // 9 深淵裂口：近黑深海、裂光青
      {g:["#24384c","#1a2a3c","#121e2c","#0a121e"],far:["#2c4258","#1e3044"],wall:["#22344a","#182636","#101a28"],
       pale:["#465e78","#354a63","#24364c"],path:["#3ee6c8","#1e9a8a"],side:["#2c4258","#1f3044","#142233"],
       stone:["#3a4c63","#2a3a4e","#1a2636"],foam:"#d2fff4",shadow:"#060c14",plant:"#2e7d72",plant2:"#45a894",
       accent:"#2ee6c8",accent2:"#148a7a",top:"#5c748f",line:"#0c1622",moss:"#4a7d72",trunk:"#16222e",
       paleHi:"#5c748f",paleSh:"#24364c",band:"#3a5068",sideTop:"#3d5a78",sideSh:"#0c1826",dark:"#08101a",stoneHi:"#546a84"},
      // 10 命運終焉：宇宙紫金
      {g:["#4c386e","#3a2a5c","#281e47","#180f30"],far:["#5c4482","#433263"],wall:["#46336b","#342653","#241a3d"],
       pale:["#c9b8e8","#a894d4","#7d68ae"],path:["#ffe9a8","#e8b84d"],side:["#6e5296","#523d78","#382a56"],
       stone:["#5e4c82","#463663","#2f2347"],foam:"#fff3d0",shadow:"#140c28",plant:"#7d62b8",plant2:"#a88ad4",
       accent:"#ffd24b",accent2:"#c4961e",top:"#b8a4dc",line:"#201638",moss:"#c4b088",trunk:"#2a1e47",
       paleHi:"#e2d4f8",paleSh:"#7d68ae",band:"#a894d4",sideTop:"#8a6eb8",sideSh:"#241840",dark:"#140e2a",stoneHi:"#7d6aa3"},
    ];
    const areaSceneOf = stage => AREA_SCENES[(areaOf(stage).idx-1)%AREA_SCENES.length];
    // 每區專屬道具：back=天空/遠景（在岩台後）、front=地面（在神龕前、避開中央水道）
    function areaSceneProps(idx,T,layer){
      const a=((idx-1)%10)+1;
      const star=(x,y,r)=>`<path d="M${x} ${y-r} L${x+r*.28} ${y-r*.28} L${x+r} ${y} L${x+r*.28} ${y+r*.28} L${x} ${y+r} L${x-r*.28} ${y+r*.28} L${x-r} ${y} L${x-r*.28} ${y-r*.28}Z" fill="${T.foam}" opacity=".85"/>`;
      const pine=(x,y,s)=>`<g transform="translate(${x},${y}) scale(${s})"><rect x="-4" y="-26" width="8" height="30" fill="${T.trunk}"/><path d="M0-96 L26-44 L12-44 L32-8 L-32-8 L-12-44 L-26-44Z" fill="${T.plant}"/><path d="M0-96 L14-66 L-14-66Z" fill="${T.foam}" opacity=".8"/></g>`;
      const dead=(x,y,s)=>`<g transform="translate(${x},${y}) scale(${s})" stroke="${T.dark}" stroke-width="7" fill="none" stroke-linecap="round"><path d="M0 0 Q-4-52 4-96"/><path d="M0-58 Q-34-72-48-100 M2-72 Q30-84 42-112 M0-34 Q-26-40-40-58"/></g>`;
      const cactus=(x,y,s)=>`<g transform="translate(${x},${y}) scale(${s})" fill="${T.plant}"><rect x="-11" y="-92" width="22" height="96" rx="11"/><path d="M-11-58 q-24 2-24-22 l0-14 a9 9 0 0 1 18 0 l0 14 q0 8 6 8Z"/><path d="M11-70 q24 2 24-22 l0-12 a9 9 0 0 0-18 0 l0 12 q0 8-6 8Z"/></g>`;
      const tomb=(x,y,s,r)=>`<g transform="translate(${x},${y}) rotate(${r}) scale(${s})"><path d="M-20 0 L-20-44 Q0-62 20-44 L20 0Z" fill="${T.stone[0]}" stroke="${T.dark}" stroke-width="3"/><path d="M-10-38 h20 M0-48 v22" stroke="${T.dark}" stroke-width="4" opacity=".65"/></g>`;
      const crystal=(x,y,s,c)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M0-78 L18-18 L8 0 L-14 0 L-20-34Z" fill="${c||T.accent}" opacity=".92"/><path d="M0-78 L6-20 L-2 0 L-14 0 L-20-34Z" fill="#ffffff" opacity=".35"/><path d="M22-44 L36-8 L28 0 L14 0Z" fill="${c||T.accent}" opacity=".65"/></g>`;
      const web=(x,y,s,fx)=>`<g transform="translate(${x},${y}) scale(${fx*s},${s})" stroke="${T.foam}" stroke-width="2.4" fill="none" opacity=".75"><path d="M0 0 L150 0 M0 0 L106 106 M0 0 L0 150"/><path d="M42 0 Q30 14 30 42 M84 0 Q60 26 58 60 M126 0 Q92 40 88 90"/><path d="M0 42 Q14 30 42 0 M0 84 Q26 60 60 58 M0 126 Q40 92 90 88"/></g>`;
      if(layer==="back"){
        switch(a){
          case 1: return `<g><circle cx="688" cy="86" r="34" fill="#fff3c4"/><circle cx="688" cy="86" r="52" fill="#fff3c4" opacity=".28"/>${star(120,70,10)}${star(210,44,7)}</g>`;
          case 2: return `<g><circle cx="120" cy="88" r="46" fill="#ffdf8a"/><circle cx="120" cy="88" r="74" fill="#ffdf8a" opacity=".3"/><path d="M560 380 L680 210 L800 380Z" fill="${T.far[1]}" opacity=".8"/><path d="M680 210 L800 380 L680 380Z" fill="${T.line}" opacity=".35"/><path d="M-20 380 L80 262 L180 380Z" fill="${T.far[1]}" opacity=".7"/></g>`;
          case 3: return `<g><circle cx="692" cy="92" r="42" fill="#e8ecdc"/><circle cx="674" cy="80" r="38" fill="${T.g[0]}" opacity=".55"/><ellipse cx="200" cy="300" rx="300" ry="42" fill="${T.foam}" opacity=".22"/><ellipse cx="620" cy="360" rx="320" ry="48" fill="${T.foam}" opacity=".18"/></g>`;
          case 4: return `<g><circle cx="672" cy="108" r="62" fill="#c22e3e"/><circle cx="672" cy="108" r="62" fill="none" stroke="#ff6a5a" stroke-width="5" opacity=".7"/><circle cx="648" cy="88" r="12" fill="#8f1e2e" opacity=".7"/><circle cx="696" cy="130" r="9" fill="#8f1e2e" opacity=".6"/><circle cx="120" cy="70" r="26" fill="#8f2e3a" opacity=".8"/></g>`;
          case 5: return `<g><path d="M-30 390 L110 170 L250 390Z" fill="${T.wall[1]}"/><path d="M82 220 L110 170 L140 222 Q110 206 82 220Z" fill="${T.accent}"/><path d="M570 390 L712 150 L854 390Z" fill="${T.wall[1]}"/><path d="M680 206 L712 150 L746 208 Q712 190 680 206Z" fill="${T.accent}"/><path d="M712 206 q-8 70 6 130" stroke="${T.accent}" stroke-width="9" fill="none" stroke-linecap="round"/></g>`;
          case 6: return `<g><circle cx="124" cy="84" r="38" fill="#eef6fc"/><circle cx="124" cy="84" r="60" fill="#eef6fc" opacity=".3"/>${[70,180,300,520,650,760].map((x,i)=>`<circle cx="${x}" cy="${50+(i*37)%150}" r="${3+(i%3)}" fill="#ffffff" opacity=".9"/>`).join("")}</g>`;
          case 7: return `<g>${web(0,0,1.15,1)}${web(820,0,1.15,-1)}<circle cx="672" cy="96" r="34" fill="#cdbcf5" opacity=".85"/><circle cx="656" cy="84" r="30" fill="${T.g[0]}" opacity=".5"/></g>`;
          case 8: return `<g stroke="${T.foam}" stroke-width="3" opacity=".4" stroke-linecap="round">${Array.from({length:26},(_,i)=>`<path d="M${30+i*31} ${20+(i*53)%170} l-16 44"/>`).join("")}</g><path d="M664 30 L612 128 L652 128 L596 238 L700 104 L656 104 L706 30Z" fill="${T.accent}"/><path d="M150 44 L116 116 L144 116 L104 196 L178 98 L146 98 L182 44Z" fill="${T.accent}" opacity=".85"/>`;
          case 9: return `<g>${[90,210,610,730,410].map((x,i)=>star(x,52+(i*41)%110,7+(i%3)*3)).join("")}<path d="M96 380 q26-120-8-250" stroke="${T.accent}" stroke-width="7" fill="none" opacity=".8" stroke-linecap="round"/><path d="M724 380 q-26-120 8-250" stroke="${T.accent}" stroke-width="7" fill="none" opacity=".8" stroke-linecap="round"/></g>`;
          default: return `<g><circle cx="410" cy="300" r="196" fill="none" stroke="${T.accent}" stroke-width="7" opacity=".55"/><circle cx="410" cy="300" r="164" fill="none" stroke="${T.foam}" stroke-width="3" opacity=".5" stroke-dasharray="10 16"/>${Array.from({length:12},(_,i)=>{const t=i*Math.PI/6;return `<circle cx="${410+Math.cos(t)*196}" cy="${300+Math.sin(t)*196}" r="7" fill="${T.accent}"/>`;}).join("")}${[90,180,640,740].map((x,i)=>star(x,60+(i*47)%120,9)).join("")}</g>`;
        }
      }
      // front 地面道具
      switch(a){
        case 1: return `<g>${[168,652].map(x=>`<g transform="translate(${x},640)"><rect x="-4" y="-120" width="8" height="124" fill="${T.trunk}"/><path d="M4-120 h58 l-14 20 14 20 H4Z" fill="${x<410?"#c22e3e":"#2e7da8"}"/></g>`).join("")}${[150,240,580,676].map((x,i)=>`<g transform="translate(${x},${880+i*86})"><circle r="7" fill="${i%2?"#ff8ac2":"#ffd24b"}"/><circle cx="16" cy="8" r="5" fill="#ffffff"/></g>`).join("")}</g>`;
        case 2: return `<g>${cactus(168,760,1.05)}${cactus(664,720,.85)}${cactus(212,1040,.8)}${cactus(624,1080,.95)}<g stroke="${T.foam}" stroke-width="4" fill="none" opacity=".55"><path d="M110 920 q70-26 140 0 M580 980 q70-26 140 0 M140 1140 q60-22 120 0"/></g><g transform="translate(648,900)" stroke="#f2e3c2" stroke-width="9" stroke-linecap="round"><path d="M-34 0 h68 M-34 0 l-10-10 M-34 0 l-10 10 M34 0 l10-10 M34 0 l10 10"/></g></g>`;
        case 3: return `<g>${dead(164,780,1.1)}${dead(664,740,.95)}${dead(210,1100,.8)}${tomb(196,930,1,-6)}${tomb(626,960,1.1,5)}${tomb(158,1140,.85,4)}${tomb(668,1160,.9,-5)}<ellipse cx="410" cy="820" rx="360" ry="40" fill="${T.foam}" opacity=".16"/><ellipse cx="410" cy="1060" rx="380" ry="46" fill="${T.foam}" opacity=".13"/></g>`;
        case 4: return `<g>${[150,196,624,672].map((x,i)=>`<g transform="translate(${x},${760+i*96})" stroke="${T.plant}" stroke-width="6" fill="none" stroke-linecap="round"><path d="M0 0 q-6-64-18-96 M10 0 q2-72 14-104 M-12 0 q-14-50-30-72"/></g>`).join("")}${[220,600,180,646].map((x,i)=>`<ellipse cx="${x}" cy="${900+i*82}" rx="34" ry="11" fill="${T.plant}" opacity=".9"/>`).join("")}</g>`;
        case 5: return `<g stroke="${T.accent}" stroke-width="6" fill="none" stroke-linecap="round"><path d="M120 820 l54 30 l-24 42 l62 26"/><path d="M700 800 l-54 34 l26 40 l-64 30"/><path d="M150 1100 l66 22 l-30 44"/><path d="M676 1120 l-66 20 l30 42"/></g>${[180,640,230,600].map((x,i)=>`<circle cx="${x}" cy="${700+i*120}" r="${4+(i%3)*2}" fill="${T.accent}"/>`).join("")}${crystal(196,980,.8,"#3a2a26")}${crystal(632,1020,.9,"#3a2a26")}</g>`;
        case 6: return `<g>${pine(164,800,1.05)}${pine(664,760,.95)}${pine(208,1080,.85)}${pine(628,1120,.9)}${crystal(238,920,.85)}${crystal(592,900,.75)}<g fill="#ffffff" opacity=".9">${Array.from({length:22},(_,i)=>`<circle cx="${120+(i*67)%580}" cy="${620+(i*89)%560}" r="${2.5+(i%3)}"/>`).join("")}</g></g>`;
        case 7: return `<g>${web(96,560,.85,1)}${web(724,560,.85,-1)}${[188,640,220,606].map((x,i)=>`<g transform="translate(${x},${860+i*92})"><ellipse rx="30" ry="40" fill="#e6dcff" opacity=".92"/><path d="M-30-12 q30 14 60 0 M-28 14 q28 12 56 0" stroke="${T.plant}" stroke-width="4" fill="none"/></g>`).join("")}<g transform="translate(664,660)"><path d="M0-90 v54" stroke="${T.foam}" stroke-width="3"/><ellipse cy="0" rx="24" ry="30" fill="${T.dark}"/><circle cx="-8" cy="-8" r="4" fill="#ff4a4a"/><circle cx="8" cy="-8" r="4" fill="#ff4a4a"/><g stroke="${T.dark}" stroke-width="6" stroke-linecap="round"><path d="M-20-8 l-34-20 M-22 8 l-36 4 M20-8 l34-20 M22 8 l36 4"/></g></g></g>`;
        case 8: return `<g>${crystal(178,900,1)}${crystal(646,860,.9)}${crystal(222,1120,.75)}${crystal(606,1140,.8)}<path d="M238 640 L202 730 L232 730 L190 830 L272 706 L238 706 L276 640Z" fill="${T.accent}" opacity=".9"/><path d="M596 660 L566 738 L594 738 L556 828 L630 714 L598 714 L632 660Z" fill="${T.accent}" opacity=".8"/></g>`;
        case 9: return `<g>${crystal(176,920,1.05)}${crystal(648,880,.95)}${crystal(216,1140,.8)}${crystal(612,1160,.85)}${[150,670,196,628].map((x,i)=>`<path d="M${x} ${700+i*110} l34-18 l22 26 l-30 20 l-30-8Z" fill="${T.wall[0]}" stroke="${T.accent}" stroke-width="3"/>`).join("")}<path d="M120 1240 q30-130-16-230 M700 1240 q-30-130 16-230" stroke="${T.dark}" stroke-width="20" fill="none" stroke-linecap="round" opacity=".85"/></g>`;
        default: return `<g>${[168,652,216,608].map((x,i)=>`<g transform="translate(${x},${760+i*104})"><path d="M0-42 L26 0 L0 42 L-26 0Z" fill="${T.accent}" opacity=".92"/><path d="M0-42 L12 0 L0 42 L-12 0Z" fill="#ffffff" opacity=".4"/></g>`).join("")}${[140,260,560,686].map((x,i)=>star(x,660+i*130,11)).join("")}<path d="M60 620 Q260 560 410 620 T760 620" stroke="${T.accent}" stroke-width="5" fill="none" opacity=".55" stroke-dasharray="4 14" stroke-linecap="round"/></g>`;
      }
    }
    // 地面地標也依區換：不再每區都是珊瑚/貝殼
    function areaDecorArt(areaIdx,kind){
      const T=AREA_SCENES[(areaIdx-1)%AREA_SCENES.length], a=((areaIdx-1)%10)+1;
      const sh=`<ellipse cx="32" cy="46" rx="27" ry="5" fill="${T.shadow}" opacity=".4"/>`;
      if(kind===0) return `<svg viewBox="0 0 64 52">${sh}<path d="M4 44 Q20 28 42 30 Q60 32 62 42 Q48 50 30 50 Q10 50 4 44Z" fill="${T.side[1]}"/><path d="M4 44 Q20 28 42 30 Q60 32 62 42 Q40 36 20 38 Q8 40 4 44Z" fill="${T.sideTop}"/></svg>`;
      if(kind===1) return `<svg viewBox="0 0 64 52">${sh}<path d="M6 46 L14 16 Q30 6 46 12 L58 28 L56 46Z" fill="${T.wall[0]}"/><path d="M14 16 Q30 6 46 12 L40 24 Q26 18 16 26Z" fill="${T.top}"/><path d="M40 24 L58 28 L56 46 L38 46Z" fill="${T.wall[2]}"/></svg>`;
      if(kind===2){
        if(a===2) return `<svg viewBox="0 0 64 52">${sh}<g fill="${T.plant}"><rect x="26" y="4" width="12" height="44" rx="6"/><path d="M26 24 q-14 0-14-12 v-4 a5 5 0 0 1 10 0 v4 q0 4 4 4Z"/><path d="M38 18 q14 0 14-12 v-3 a5 5 0 0 0-10 0 v3 q0 4-4 4Z"/></g></svg>`;
        if(a===6) return `<svg viewBox="0 0 64 52">${sh}<rect x="29" y="34" width="6" height="14" fill="${T.trunk}"/><path d="M32 2 L46 24 L38 24 L50 42 L14 42 L26 24 L18 24Z" fill="${T.plant}"/><path d="M32 2 L40 16 L24 16Z" fill="#ffffff"/></svg>`;
        if(a===3||a===7) return `<svg viewBox="0 0 64 52">${sh}<g stroke="${T.dark}" stroke-width="5" fill="none" stroke-linecap="round"><path d="M32 48 Q29 28 34 8"/><path d="M32 26 Q18 20 12 8 M33 18 Q46 12 52 2"/></g></svg>`;
        if(a===4) return `<svg viewBox="0 0 64 52">${sh}<g stroke="${T.plant}" stroke-width="4.5" fill="none" stroke-linecap="round"><path d="M22 48 q-3-26-10-38 M32 48 q0-32 6-44 M42 48 q5-24 12-34"/></g><ellipse cx="38" cy="6" rx="5" ry="9" fill="#6b4423"/></svg>`;
        return `<svg viewBox="0 0 64 52">${sh}<g stroke="${T.plant}" stroke-width="4.5" fill="none" stroke-linecap="round"><path d="M28 48 Q26 28 14 18 M28 36 Q16 34 10 26 M30 32 Q42 24 44 12"/></g><circle cx="14" cy="18" r="4" fill="${T.accent}"/><circle cx="44" cy="12" r="4" fill="${T.plant2}"/></svg>`;
      }
      if(kind===3) return `<svg viewBox="0 0 64 52">${sh}<path d="M32 4 L44 30 L38 48 L24 48 L18 26Z" fill="${T.accent}" opacity=".94"/><path d="M32 4 L37 28 L31 48 L24 48 L18 26Z" fill="#ffffff" opacity=".38"/><path d="M46 22 L56 38 L50 48 L40 48Z" fill="${T.accent}" opacity=".6"/></svg>`;
      // kind 4：每區招牌小物
      if(a===1) return `<svg viewBox="0 0 64 52">${sh}<rect x="29" y="18" width="6" height="30" fill="${T.trunk}"/><path d="M14 8 h36 l-7 9 7 9 H14Z" fill="#c22e3e"/><circle cx="24" cy="17" r="3.4" fill="#ffd24b"/></svg>`;
      if(a===2||a===3) return `<svg viewBox="0 0 64 52">${sh}<g stroke="#f2e3c2" stroke-width="7" stroke-linecap="round"><path d="M14 34 h36 M14 34 l-7-7 M14 34 l-7 7 M50 34 l7-7 M50 34 l7 7"/></g><circle cx="24" cy="16" r="9" fill="#f2e3c2"/><circle cx="21" cy="15" r="2.6" fill="${T.dark}"/><circle cx="28" cy="15" r="2.6" fill="${T.dark}"/></svg>`;
      if(a===4) return `<svg viewBox="0 0 64 52">${sh}<ellipse cx="32" cy="36" rx="26" ry="10" fill="${T.plant}"/><path d="M32 36 L56 30" stroke="${T.shadow}" stroke-width="3"/><circle cx="26" cy="28" r="7" fill="#ff8ac2"/><circle cx="26" cy="28" r="3" fill="#ffd24b"/></svg>`;
      if(a===5) return `<svg viewBox="0 0 64 52">${sh}<ellipse cx="32" cy="38" rx="27" ry="10" fill="${T.accent}"/><ellipse cx="32" cy="36" rx="17" ry="6" fill="#ffc44d"/><circle cx="24" cy="30" r="3.4" fill="${T.accent}"/><circle cx="42" cy="26" r="2.6" fill="${T.accent}"/></svg>`;
      if(a===6) return `<svg viewBox="0 0 64 52">${sh}<circle cx="32" cy="36" r="14" fill="#ffffff"/><circle cx="32" cy="16" r="10" fill="#ffffff"/><circle cx="28" cy="14" r="1.8" fill="${T.dark}"/><circle cx="36" cy="14" r="1.8" fill="${T.dark}"/><path d="M32 17 l9 3 l-9 3Z" fill="#ff8a3d"/></svg>`;
      if(a===7) return `<svg viewBox="0 0 64 52">${sh}<ellipse cx="32" cy="28" rx="20" ry="23" fill="#e6dcff"/><path d="M13 20 q19 9 38 0 M14 34 q18 8 36 0" stroke="${T.plant}" stroke-width="3.4" fill="none"/></svg>`;
      if(a===8) return `<svg viewBox="0 0 64 52">${sh}<path d="M36 2 L20 28 L30 28 L22 50 L46 20 L34 20 L44 2Z" fill="${T.accent}"/></svg>`;
      if(a===9) return `<svg viewBox="0 0 64 52">${sh}<path d="M14 38 l14-22 l24 8 l-6 22 l-24 4Z" fill="${T.wall[0]}" stroke="${T.accent}" stroke-width="3"/><path d="M28 16 l4 16 l-10 14" stroke="${T.accent}" stroke-width="3" fill="none"/></svg>`;
      return `<svg viewBox="0 0 64 52">${sh}<path d="M32 4 L48 26 L32 50 L16 26Z" fill="${T.accent}"/><path d="M32 4 L40 26 L32 50 L24 26Z" fill="#ffffff" opacity=".4"/></svg>`;
    }
    const PORTAL_X=410, PORTAL_Y=408;
    function sceneWorldHtml(){
      const open=!!stageAnim;
      const areaIdx=areaOf(st.stage).idx, T=AREA_SCENES[(areaIdx-1)%AREA_SCENES.length]; // 每區場景風格不同
      // 地面水紋/碎石/氣泡：散布競技場下半部（避開左右岩壁），移動時看得出場景在捲
      const speck=Array.from({length:120},(_,i)=>{ const hx=Math.sin(i*91.7)*43758.5, hy=Math.sin(i*47.3)*28001.8;
        const x=130+(hx-Math.floor(hx))*560, y=560+(hy-Math.floor(hy))*640;
        return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${3+(i%4)*2.2}" ry="${1.6+(i%3)}" fill="${i%11?"#ffffff2e":"${T.accent}"}"/>`; }).join("");
      const ripples=Array.from({length:36},(_,i)=>{ const hx=Math.sin(i*63.1+9)*43758.5, hy=Math.sin(i*29.7+4)*28001.8;
        const x=140+(hx-Math.floor(hx))*540, y=580+(hy-Math.floor(hy))*620, w=22+(i%4)*9;
        return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q${w/2} -6 ${w} 0" stroke="${T.foam}" stroke-width="2.2" fill="none" opacity=".38" stroke-linecap="round"/>`; }).join("");
      // 岩壁腳下草叢：把岩壁跟地面接起來，不留硬邊
      const tufts=Array.from({length:30},(_,i)=>{ const left=i%2===0, hy=Math.sin(i*37.7)*28001.8;
        const y=580+(hy-Math.floor(hy))*600, x=left?118+((i*53)%70):632+((i*53)%70);
        return `<path d="M${x} ${y.toFixed(0)} q-3-16-10-24 M${x+6} ${y.toFixed(0)} q0-18 4-28 M${x+12} ${y.toFixed(0)} q4-14 12-20" stroke="${T.plant}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".8"/>`; }).join("");
      return `<div class="dgSceneWorld${open?" open":""}" aria-hidden="true">
        <svg class="dgSceneBg" viewBox="0 0 820 1240" preserveAspectRatio="none">
          <defs>
            <linearGradient id="dgScWater" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="${T.g[0]}"/><stop offset=".32" stop-color="${T.g[1]}"/>
              <stop offset=".68" stop-color="${T.g[2]}"/><stop offset="1" stop-color="${T.g[3]}"/></linearGradient>
            <linearGradient id="dgScMesaFar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="${T.far[0]}"/><stop offset="1" stop-color="${T.far[1]}"/></linearGradient>
            <linearGradient id="dgScMesa" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="${T.wall[0]}"/><stop offset=".45" stop-color="${T.wall[1]}"/><stop offset="1" stop-color="${T.wall[2]}"/></linearGradient>
            <linearGradient id="dgScPale" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stop-color="${T.pale[0]}"/><stop offset=".52" stop-color="${T.pale[1]}"/><stop offset="1" stop-color="${T.pale[2]}"/></linearGradient>
            <linearGradient id="dgScPath" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="${T.path[0]}"/><stop offset="1" stop-color="${T.path[1]}"/></linearGradient>
            <linearGradient id="dgScCoral" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="${T.side[0]}"/><stop offset=".55" stop-color="${T.side[1]}"/><stop offset="1" stop-color="${T.side[2]}"/></linearGradient>
            <linearGradient id="dgScStone" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="${T.stone[0]}"/><stop offset=".5" stop-color="${T.stone[1]}"/><stop offset="1" stop-color="${T.stone[2]}"/></linearGradient>
            <radialGradient id="dgScCore" cx=".5" cy=".42" r=".68">
              <stop offset="0" stop-color="#fff6d8"/><stop offset=".3" stop-color="#ffc44d"/>
              <stop offset=".62" stop-color="#ff7a26"/><stop offset=".88" stop-color="#e83e1e"/><stop offset="1" stop-color="#a81f14"/></radialGradient>
            <radialGradient id="dgScGlow" cx=".5" cy=".5" r=".5">
              <stop offset="0" stop-color="#ffb35c" stop-opacity=".85"/><stop offset=".55" stop-color="#ff7a26" stop-opacity=".38"/>
              <stop offset="1" stop-color="#ff7a26" stop-opacity="0"/></radialGradient>
            <radialGradient id="dgScVin" cx=".5" cy=".46" r=".78">
              <stop offset=".62" stop-color="${T.shadow}" stop-opacity="0"/><stop offset="1" stop-color="${T.shadow}" stop-opacity=".3"/></radialGradient>
            <linearGradient id="dgScMist" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="${T.foam}" stop-opacity=".5"/><stop offset="1" stop-color="${T.foam}" stop-opacity="0"/></linearGradient>
          </defs>
          <!-- 全世界底：水面/地面一體漸層，沒有水平接縫線 -->
          <rect width="820" height="1240" fill="url(#dgScWater)"/>
          ${areaSceneProps(areaIdx,T,"back")}
          <!-- 遠層岩台：橫貫整個上方（超出左右邊界），平頂懸挑、頂緣受光、岩層紋 -->
          <g fill="url(#dgScMesaFar)">
            <path d="M-40 380 L-24 150 Q30 112 110 120 Q180 126 205 162 L218 380Z"/>
            <path d="M170 380 L196 112 Q258 76 340 86 Q410 94 432 132 L444 380Z"/>
            <path d="M400 380 L424 128 Q488 92 568 102 Q636 110 656 146 L666 380Z"/>
            <path d="M620 380 L642 158 Q700 122 778 130 Q838 136 856 168 L862 380Z"/>
          </g>
          <g fill="${T.top}" opacity=".8">
            <path d="M-24 150 Q30 112 110 120 Q180 126 205 162 L192 184 Q96 156 -12 176Z"/>
            <path d="M196 112 Q258 76 340 86 Q410 94 432 132 L418 154 Q312 124 208 140Z"/>
            <path d="M424 128 Q488 92 568 102 Q636 110 656 146 L642 168 Q538 140 436 154Z"/>
            <path d="M642 158 Q700 122 778 130 Q838 136 856 168 L842 188 Q746 164 654 180Z"/>
          </g>
          <g stroke="${T.line}" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round">
            <path d="M-10 240 Q90 222 196 242"/><path d="M190 210 Q310 192 424 212"/>
            <path d="M420 226 Q540 208 648 228"/><path d="M640 248 Q750 232 850 250"/>
            <path d="M70 180 l-8 44 l12 30"/><path d="M300 150 l-8 48 l12 34"/>
            <path d="M540 162 l8 46 l-12 32"/><path d="M740 190 l8 42 l-12 30"/>
          </g>
          <g fill="${T.moss}" opacity=".42">
            <ellipse cx="96" cy="150" rx="26" ry="7" transform="rotate(-12 96 150)"/>
            <ellipse cx="300" cy="118" rx="30" ry="8" transform="rotate(-11 300 118)"/>
            <ellipse cx="356" cy="136" rx="22" ry="6" transform="rotate(-14 356 136)"/>
            <ellipse cx="540" cy="132" rx="26" ry="7" transform="rotate(-12 540 132)"/>
            <ellipse cx="738" cy="160" rx="24" ry="6" transform="rotate(-12 738 160)"/>
          </g>
          <!-- 岩台頂小樹叢 -->
          <g>
            <path d="M132 128 q4-26-6-40 M134 112 q-18-6-26-20 M136 108 q16-10 20-26" stroke="${T.trunk}" stroke-width="5" fill="none" stroke-linecap="round"/>
            <g fill="${T.plant2}"><circle cx="126" cy="82" r="17"/><circle cx="106" cy="94" r="13"/><circle cx="158" cy="80" r="14"/><circle cx="140" cy="66" r="12"/></g>
            <path d="M690 140 q4-24-6-38 M692 124 q-16-6-24-18 M694 120 q15-9 19-24" stroke="${T.trunk}" stroke-width="5" fill="none" stroke-linecap="round"/>
            <g fill="${T.plant2}"><circle cx="684" cy="96" r="16"/><circle cx="666" cy="108" r="12"/><circle cx="714" cy="94" r="13"/></g>
          </g>
          <g stroke="${T.line}" stroke-width="2.6" fill="none" opacity=".55" stroke-linecap="round">
            <path d="M238 66 q8-8 16 0 q8-8 16 0"/><path d="M560 52 q7-7 14 0 q7-7 14 0"/>
          </g>
          <!-- 中央淺色岩壁：襯出神龕剪影，底部泡進水裡（泡沫邊銜接） -->
          <path d="M248 536 L282 322 Q300 252 352 234 L468 234 Q520 252 538 322 L572 536 Q492 562 410 562 Q328 562 248 536Z" fill="url(#dgScPale)"/>
          <path d="M282 322 Q300 252 352 234 L410 234 L410 562 Q328 562 248 536Z" fill="${T.paleHi}" opacity=".65"/>
          <path d="M410 234 L468 234 Q520 252 538 322 L572 536 Q492 562 410 562Z" fill="${T.paleSh}" opacity=".55"/>
          <path d="M352 234 L468 234 L482 262 L338 262Z" fill="${T.paleHi}" opacity=".8"/>
          <g stroke="${T.line}" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"><path d="M338 262 L322 420"/><path d="M482 262 L498 420"/><path d="M410 262 L410 330"/></g>
          <path d="M292 392 Q350 368 410 370 Q472 368 528 394 L534 426 Q468 402 410 404 Q350 402 286 424Z" fill="${T.band}" opacity=".6"/>
          <g stroke="${T.line}" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round">
            <path d="M286 470 Q350 448 410 450 Q474 448 534 472"/>
            <path d="M330 300 l-8 40 l12 30"/><path d="M492 296 l8 42 l-12 30"/>
          </g>
          <g fill="${T.moss}" opacity=".7">
            <ellipse cx="300" cy="520" rx="30" ry="10"/><ellipse cx="522" cy="518" rx="28" ry="10"/>
            <circle cx="330" cy="330" r="6"/><circle cx="496" cy="342" r="5"/>
          </g>
          <!-- 霧帶：把遠岩台、岩壁跟水面溶在一起 -->
          <rect y="300" width="820" height="150" fill="url(#dgScMist)" opacity=".38"/>
          <ellipse cx="410" cy="452" rx="470" ry="54" fill="${T.foam}" opacity=".1"/>
          <!-- 淺色水道：從神龕腳下連到競技場底部，多層柔邊＋泡沫邊＋核心倒影 -->
          <path d="M332 516 L488 516 L612 1240 L208 1240Z" fill="url(#dgScPath)" opacity=".34"/>
          <path d="M352 516 L468 516 L572 1240 L248 1240Z" fill="url(#dgScPath)" opacity=".52"/>
          <path d="M352 516 L392 516 L340 1240 L248 1240Z" fill="${T.foam}" opacity=".32"/>
          <g stroke="${T.foam}" stroke-width="2.6" fill="none" opacity=".42" stroke-linecap="round" stroke-dasharray="7 19">
            <path d="M352 524 Q300 880 252 1232"/><path d="M468 524 Q520 880 568 1232"/>
          </g>
          <g class="dgPathGlow" fill="${T.accent}">
            <ellipse cx="410" cy="560" rx="36" ry="6" opacity=".36"/><ellipse cx="406" cy="640" rx="47" ry="7" opacity=".28"/>
            <ellipse cx="414" cy="740" rx="58" ry="8" opacity=".22"/><ellipse cx="405" cy="860" rx="70" ry="9" opacity=".16"/>
            <ellipse cx="415" cy="1000" rx="84" ry="10" opacity=".12"/><ellipse cx="408" cy="1150" rx="98" ry="11" opacity=".09"/>
          </g>
          <!-- 左右岩壁：從上方岩台一路連到兩側與底部，有邊界不超出 -->
          <path d="M0 1240 L0 306 Q38 242 112 236 Q168 232 188 302 L170 524 Q122 564 110 724 Q98 924 130 1084 Q144 1164 172 1240Z" fill="url(#dgScMesa)"/>
          <path d="M820 1240 L820 306 Q782 242 708 236 Q652 232 632 302 L650 524 Q698 564 710 724 Q722 924 690 1084 Q676 1164 648 1240Z" fill="url(#dgScMesa)"/>
          <path d="M0 306 Q38 242 112 236 Q168 232 188 302 L172 332 Q88 300 0 344Z" fill="${T.top}"/>
          <path d="M820 306 Q782 242 708 236 Q652 232 632 302 L648 332 Q732 300 820 344Z" fill="${T.top}"/>
          <path d="M0 344 Q88 300 172 332 L166 362 Q80 330 0 374Z" fill="${T.line}" opacity=".75"/>
          <path d="M820 344 Q732 300 648 332 L654 362 Q740 330 820 374Z" fill="${T.line}" opacity=".75"/>
          <g stroke="${T.top}" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round">
            <path d="M186 310 L168 520 Q122 562 110 722 Q99 920 130 1082"/>
            <path d="M634 310 L652 520 Q698 562 710 722 Q721 920 690 1082"/>
          </g>
          <g stroke="${T.line}" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round">
            <path d="M4 470 Q76 448 158 472"/><path d="M2 660 Q62 638 106 668"/>
            <path d="M10 880 Q66 858 108 888"/><path d="M24 1090 Q80 1070 126 1096"/>
            <path d="M816 470 Q744 448 662 472"/><path d="M818 660 Q758 638 714 668"/>
            <path d="M810 880 Q754 858 712 888"/><path d="M796 1090 Q740 1070 694 1096"/>
            <path d="M84 400 l-8 38 l12 28"/><path d="M736 400 l8 38 l-12 28"/>
          </g>
          <g fill="${T.moss}" opacity=".32">
            <ellipse cx="76" cy="290" rx="26" ry="7" transform="rotate(-12 76 290)"/>
            <ellipse cx="744" cy="290" rx="26" ry="7" transform="rotate(-12 744 290)"/>
            <ellipse cx="56" cy="790" rx="20" ry="6" transform="rotate(-10 56 790)"/>
            <ellipse cx="764" cy="790" rx="20" ry="6" transform="rotate(-10 764 790)"/>
          </g>
          <!-- 岩壁垂藤：把岩壁頂跟下方接起來 -->
          <g stroke="${T.plant}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85">
            <path d="M150 320 q6 44-4 84"/><path d="M120 306 q8 36 0 70"/>
            <path d="M670 320 q-6 44 4 84"/><path d="M700 306 q-8 36 0 70"/>
          </g>
          <g fill="${T.plant2}">
            <circle cx="146" cy="356" r="7"/><circle cx="150" cy="392" r="6"/><circle cx="118" cy="340" r="6"/>
            <circle cx="674" cy="356" r="7"/><circle cx="670" cy="392" r="6"/><circle cx="702" cy="340" r="6"/>
          </g>
          <!-- 左右珊瑚台：前景框景，台緣壓住神龕基座兩側、台身連回左右岩壁，水下有陰影與泡沫 -->
          <ellipse cx="168" cy="572" rx="185" ry="27" fill="${T.shadow}" opacity=".3"/>
          <ellipse cx="652" cy="572" rx="185" ry="27" fill="${T.shadow}" opacity=".3"/>
          <g fill="${T.pale[1]}">
            <path d="M-10 470 Q30 408 110 400 Q196 392 232 434 Q244 464 210 478 L-10 478Z"/>
            <path d="M830 470 Q790 408 710 400 Q624 392 588 434 Q576 464 610 478 L830 478Z"/>
          </g>
          <g fill="${T.paleHi}" opacity=".85">
            <ellipse cx="92" cy="428" rx="52" ry="20"/><ellipse cx="728" cy="428" rx="52" ry="20"/>
          </g>
          <path d="M-14 512 Q60 452 188 450 Q300 452 348 492 Q356 528 292 548 Q160 576 34 560 Q-14 552 -14 512Z" fill="url(#dgScCoral)"/>
          <path d="M834 512 Q760 452 632 450 Q520 452 472 492 Q464 528 528 548 Q660 576 786 560 Q834 552 834 512Z" fill="url(#dgScCoral)"/>
          <path d="M-14 512 Q60 452 188 450 Q300 452 348 492 Q260 474 150 476 Q40 478 -14 512Z" fill="${T.sideTop}"/>
          <path d="M834 512 Q760 452 632 450 Q520 452 472 492 Q560 474 670 476 Q780 478 834 512Z" fill="${T.sideTop}"/>
          <path d="M16 534 Q130 572 276 544 Q210 578 96 570Z" fill="${T.sideSh}" opacity=".85"/>
          <path d="M804 534 Q690 572 544 544 Q610 578 724 570Z" fill="${T.sideSh}" opacity=".85"/>
          <g stroke="${T.foam}" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round" stroke-dasharray="15 12">
            <path d="M-6 548 Q140 584 300 552"/><path d="M826 548 Q680 584 520 552"/>
          </g>
          <g fill="${T.sideTop}" opacity=".8">
            <circle cx="86" cy="486" r="5"/><circle cx="176" cy="476" r="4"/><circle cx="252" cy="490" r="4.6"/>
            <circle cx="734" cy="486" r="5"/><circle cx="644" cy="476" r="4"/><circle cx="568" cy="490" r="4.6"/>
          </g>
          <g stroke="${T.plant}" fill="none" stroke-linecap="round">
            <path d="M118 516 Q112 466 84 436 M112 482 Q80 474 62 450 M116 472 Q140 454 144 426 M108 498 Q84 500 66 488" stroke-width="8"/>
            <path d="M84 436 q-14-6-20-20 M144 426 q4-16 16-26 M62 450 q-15-2-24-12" stroke-width="5.4"/>
            <path d="M702 516 Q708 466 736 436 M708 482 Q740 474 758 450 M704 472 Q680 454 676 426 M712 498 Q736 500 754 488" stroke-width="8"/>
            <path d="M736 436 q14-6 20-20 M676 426 q-4-16-16-26 M758 450 q15-2 24-12" stroke-width="5.4"/>
          </g>
          <g fill="${T.plant2}">
            <circle cx="64" cy="416" r="5.4"/><circle cx="160" cy="400" r="5.4"/><circle cx="38" cy="438" r="4.8"/>
            <circle cx="756" cy="416" r="5.4"/><circle cx="660" cy="400" r="5.4"/><circle cx="782" cy="438" r="4.8"/>
          </g>
          <g stroke="${T.side[2]}" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round">
            <path d="M30 520 Q150 548 300 528"/><path d="M790 520 Q670 548 520 528"/>
            <path d="M60 496 Q170 476 290 492"/><path d="M760 496 Q650 476 530 492"/>
          </g>
          <g stroke="${T.plant}" fill="none" stroke-linecap="round" stroke-width="7">
            <path d="M262 500 Q258 464 238 444 M260 478 Q238 472 226 456"/>
            <path d="M558 500 Q562 464 582 444 M560 478 Q582 472 594 456"/>
          </g>
          <g fill="${T.plant2}"><circle cx="238" cy="444" r="5"/><circle cx="582" cy="444" r="5"/></g>
          <g>
            <path d="M212 500 q16-16 32-3 q-3 16-18 17 q-16 0-14-14Z" fill="${T.accent}"/>
            <path d="M220 500 q9-8 18-1 q-3 9-10 9" stroke="${T.accent2}" stroke-width="2.6" fill="none"/>
            <path d="M576 500 q16-16 32-3 q-3 16-18 17 q-16 0-14-14Z" fill="${T.accent}"/>
            <path d="M584 500 q9-8 18-1 q-3 9-10 9" stroke="${T.accent2}" stroke-width="2.6" fill="none"/>
          </g>
          <!-- 神龕石像：坐在水道盡頭，胸口核心即傳送門，基座泡在水裡 -->
          <ellipse cx="410" cy="534" rx="104" ry="16" fill="${T.shadow}" opacity=".45"/>
          <g stroke="${T.foam}" fill="none" opacity=".55">
            <ellipse cx="410" cy="534" rx="118" ry="18" stroke-width="2.6"/>
            <ellipse cx="410" cy="534" rx="148" ry="23" stroke-width="2" opacity=".6"/>
          </g>
          <path d="M318 532 L336 502 L484 502 L502 532Z" fill="${T.stone[1]}"/>
          <path d="M336 502 L484 502 L476 516 L344 516Z" fill="${T.stoneHi}"/>
          <path d="M330 506 Q334 448 368 430 L452 430 Q486 448 490 506Z" fill="url(#dgScStone)"/>
          <path d="M330 506 Q334 448 368 430 L390 430 Q366 462 362 506Z" fill="${T.stoneHi}" opacity=".8"/>
          <path d="M452 430 Q486 448 490 506 L460 506 Q456 462 438 430Z" fill="${T.dark}" opacity=".85"/>
          <ellipse cx="334" cy="494" rx="24" ry="18" fill="${T.stone[2]}"/>
          <ellipse cx="486" cy="494" rx="24" ry="18" fill="${T.stone[2]}"/>
          <g stroke="${T.dark}" stroke-width="3.4" stroke-linecap="round">
            <path d="M320 504 l-5 10 M334 508 l-2 10 M348 504 l3 10"/>
            <path d="M472 504 l-3 10 M486 508 l2 10 M500 504 l5 10"/>
          </g>
          <path d="M356 436 L346 362 L370 332 L382 306 L398 330 Q410 322 422 330 L438 304 L450 332 L474 360 L464 436 Q410 452 356 436Z" fill="url(#dgScStone)"/>
          <path d="M356 436 L346 362 L370 332 L384 342 L374 438Z" fill="${T.stoneHi}" opacity=".85"/>
          <path d="M450 332 L474 360 L464 436 L442 442 L446 348Z" fill="${T.dark}" opacity=".9"/>
          <path d="M398 330 Q410 302 420 286 Q428 308 422 330Z" fill="${T.dark}"/>
          <path d="M362 374 Q386 358 410 360 Q434 358 458 374 L450 390 Q428 378 410 379 Q392 378 370 390Z" fill="${T.dark}"/>
          <g class="dgShrineEyes" fill="#ffcf5c">
            <path d="M376 388 l20-5 -5 10 -16 2Z"/><path d="M444 388 l-20-5 5 10 16 2Z"/>
          </g>
          <path d="M398 412 q12 8 24 0 l-5 13 q-7 5-14 0Z" fill="${T.dark}"/>
          <g stroke="${T.dark}" stroke-width="2.8" fill="none" opacity=".55" stroke-linecap="round">
            <path d="M364 418 l10 20 l-7 18"/><path d="M458 412 l-9 24 l10 20"/><path d="M382 340 l7 17"/>
          </g>
          <g fill="${T.plant}">
            <circle cx="360" cy="352" r="6"/><circle cx="462" cy="372" r="5"/><circle cx="346" cy="472" r="6.4"/>
            <circle cx="478" cy="458" r="5.4"/><circle cx="380" cy="322" r="4.4"/>
          </g>
          <g class="dgShrineRays" stroke="#ffd98a" stroke-width="5" stroke-linecap="round" opacity="0">
            <path d="M410 356 v-38"/><path d="M356 380 l-32-24"/><path d="M464 380 l32-24"/>
            <path d="M342 436 h-42"/><path d="M478 436 h42"/><path d="M368 482 l-24 28"/><path d="M452 482 l24 28"/>
          </g>
          <g class="dgShrineCore">
            <ellipse class="dgShrineGlow" cx="410" cy="408" rx="74" ry="82" fill="url(#dgScGlow)"/>
            <ellipse cx="410" cy="408" rx="39" ry="49" fill="#571f16"/>
            <ellipse cx="410" cy="408" rx="39" ry="49" fill="none" stroke="#ffb35c" stroke-width="4.4"/>
            <ellipse cx="410" cy="408" rx="30" ry="41" fill="url(#dgScCore)"/>
            <g class="dgShrineSwirl" fill="none" stroke-linecap="round">
              <path d="M410 376 q23 18 11 39 q-11 19 5 35" stroke="#fff3c4" stroke-width="6.4" opacity=".95"/>
              <path d="M389 390 q18 14 9 32 q-7 14 3 27" stroke="#ffe08a" stroke-width="5" opacity=".8"/>
              <path d="M431 386 q-16 16-7 34" stroke="#ffffff" stroke-width="4.2" opacity=".75"/>
            </g>
            <ellipse cx="410" cy="408" rx="10" ry="14" fill="#fffbe8"/>
          </g>
          ${areaSceneProps(areaIdx,T,"front")}${speck}${ripples}${tufts}
          <!-- 底部珊瑚岸：連回左右岩壁，水道從中間流出競技場 -->
          <path d="M-14 1240 L-14 1142 Q70 1092 190 1104 Q296 1116 332 1240Z" fill="url(#dgScCoral)"/>
          <path d="M834 1240 L834 1142 Q750 1092 630 1104 Q524 1116 488 1240Z" fill="url(#dgScCoral)"/>
          <path d="M-14 1142 Q70 1092 190 1104 Q296 1116 332 1240 L250 1240 Q210 1150 96 1146 Q20 1144 -14 1170Z" fill="${T.sideTop}"/>
          <path d="M834 1142 Q750 1092 630 1104 Q524 1116 488 1240 L570 1240 Q610 1150 724 1146 Q800 1144 834 1170Z" fill="${T.sideTop}"/>
          <g stroke="${T.foam}" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round" stroke-dasharray="15 12">
            <path d="M-6 1136 Q110 1088 226 1110"/><path d="M826 1136 Q710 1088 594 1110"/>
          </g>
          <g stroke="${T.plant}" fill="none" stroke-linecap="round" stroke-width="9">
            <path d="M110 1218 Q104 1168 74 1142 M106 1188 Q76 1180 58 1160"/>
            <path d="M710 1218 Q716 1168 746 1142 M714 1188 Q744 1180 762 1160"/>
          </g>
          <g fill="${T.plant2}"><circle cx="74" cy="1142" r="6"/><circle cx="746" cy="1142" r="6"/></g>
          <rect width="820" height="1240" fill="url(#dgScVin)"/>
        </svg>
        ${open?`<div class="dgPortalFxWorld" style="left:${PORTAL_X}px;top:${PORTAL_Y}px">
          <i class="dgPortalRingW r1"></i><i class="dgPortalRingW r2"></i><i class="dgPortalRingW r3"></i>
          <div class="dgPortalBeamW"></div>
          <div class="dgPortalSparksW">${"<i></i>".repeat(10)}</div>
        </div>`:""}
      </div>`;
    }
    const curSkill=()=>SKILL_BY[st.skillEq]||SKILL_POOL[0]; // 裝備中的技能（技能召喚抽到後可換）
    let skillReadyAt=0, mobSlowUntil=0; // 真冷卻：依技能 cd（自動/手動共用，連點不能繞過）；霜凍/地裂讓怪變慢
    const skillCdLeft=()=>Math.max(0,skillReadyAt-Date.now());
    function dispLvExp(){ let lv=st.lv, exp=(st.exp||0)+pendExp;
      while(lv<LV_MAX && exp>=expNeed(lv)){ exp-=expNeed(lv); lv++; }
      return {lv, exp:lv>=LV_MAX?0:exp}; }
    function expLinesHtml(lv,exp){ // 等級所需經驗分行：目前經驗一行、升級需要一行
      return lv<LV_MAX
        ? `<span>⭐ 目前經驗 ${fmt(exp)}</span><span>升級需要 ${fmt(expNeed(lv))}（還差 ${fmt(Math.max(0,expNeed(lv)-exp))}）</span>`
        : `<span>⭐ 已滿級</span>`; }
    // 流暢度：DOM 節點快取（render 後失效）＋只在文字真的變了才寫入，
    // 避免每秒/每擊殺 querySelectorAll 全掃＋innerHTML 重排，戰鬥畫面不被 HUD 更新拖慢
    let domCache=null;
    function dom(){ if(domCache && domCache.root===el && domCache.stage && domCache.stage.isConnected) return domCache;
      if(domCache && domCache.root===el && tab!=="battle" && domCache.rt) return domCache;
      const rt={}; el.querySelectorAll("[data-rt]").forEach(n=>{ (rt[n.dataset.rt]=rt[n.dataset.rt]||[]).push(n); });
      const stage=el.querySelector("#dgStage");
      domCache={root:el,rt,stage,world:el.querySelector("#dgWorld"),cat:el.querySelector("#dgCatEl"),
        mobs:[...el.querySelectorAll(".dgMob")],decor:[...el.querySelectorAll(".dgDecor")],
        wave:el.querySelector("#dgWaveTxt"),hpBar:el.querySelector("#dgPlayerHp i"),
        hudHpBar:el.querySelector("#dgHudHp i"),hudHpTxt:el.querySelector("#dgHudHpTxt"),
        hudGold:el.querySelector("#dgHudGold"),stagePill:el.querySelector("#dgStagePillTxt"),
        stageKill:el.querySelector("#dgStageKillTxt"),hudExpTxt:el.querySelector("#dgHudExpTxt"),
        hudExpBar:el.querySelector("#dgHudExpBar"),
        skillCdI:[...el.querySelectorAll(".dgSkillSlot i")],cdTxt:[...el.querySelectorAll(".dgCdTxt")],
        skillBtns:[...el.querySelectorAll(".dgSkillBtn")],fx:el.querySelector("#dgFx"),
        sw:stage?stage.clientWidth:400,sh:stage?stage.clientHeight:660,sizeAt:performance.now()};
      domCache.mobSpans=domCache.mobs.map(n=>n.querySelector("span"));
      return domCache; }
    const setTxt=(n,t)=>{ if(n&&n._dgTxt!==t){ n._dgTxt=t; n.textContent=t; } };
    const setHtml=(n,t)=>{ if(n&&n._dgHtml!==t){ n._dgHtml=t; n.innerHTML=t; } };
    const setBar=(n,k)=>{ if(n){ const v="scaleX("+Math.max(0,Math.min(1,k)).toFixed(4)+")";
      if(n._dgBar!==v){ n._dgBar=v; n.style.transform=v; } } };
    function paintHudGain(){ // 所有數值即時更新：獲得就跳，不等 15 秒結算
      const D=dom(), d=dispLvExp(), s2=statsOf({...st,lv:d.lv});
      const goldTxt=Math.floor(st.gold+pendGold).toLocaleString("zh-TW");
      (D.rt.gold||[]).forEach(n=>setTxt(n,"🪙 "+goldTxt));
      (D.rt.power||[]).forEach(n=>setTxt(n,"⚔️ "+fmt(s2.power)));
      (D.rt.powernum||[]).forEach(n=>setTxt(n,fmt(s2.power)));
      (D.rt.inv||[]).forEach(n=>setTxt(n,
        `🎒 ${Math.min(INV_MAX,st.inv.length+Math.floor(pendKills*.06))}/${INV_MAX}`));
      (D.rt.tickets||[]).forEach(n=>setTxt(n,
        "🎟️ "+fmt(st.tickets+Math.floor(pendKills/150))));
      (D.rt.ticketsfull||[]).forEach(n=>setHtml(n,
        "🎟️ 召喚券 <b>"+fmt(st.tickets+Math.floor(pendKills/150))+"</b>"));
      (D.rt.lv||[]).forEach(n=>setTxt(n,
        `戰鬥 Lv.${d.lv}${d.lv>=LV_MAX?"（滿級）":""}`));
      (D.rt.bgstage||[]).forEach(n=>setTxt(n,
        `⚔️ 戰鬥中・${st.stage}關${isBossStage(st.stage)?" 👹BOSS":""} 👹 ${realStageKills()}/${stageQuota(st.stage)}`));
      (D.rt.exphead||[]).forEach(n=>setHtml(n,expLinesHtml(d.lv,d.exp)));
      (D.rt.expbar||[]).forEach(n=>setBar(n,d.lv<LV_MAX?d.exp/expNeed(d.lv):1));
      setTxt(D.hudGold,"🪙 "+goldTxt);
      if(D.stagePill){ // 擊殺數同步真實打死的怪，不用時間估算亂跳；打完由 quotaDone 直接進下一關
        setTxt(D.stagePill,`⚔️ 第${areaOf(st.stage).idx}區 ${areaOf(st.stage).name}・${st.stage}關${isBossStage(st.stage)?" 👹BOSS":""} `);
        setTxt(D.stageKill,`👹 ${realStageKills()}/${stageQuota(st.stage)}`); }
      setHtml(D.hudExpTxt,`<span>Lv.${d.lv}</span>`+expLinesHtml(d.lv,d.exp));
      setBar(D.hudExpBar,d.lv<LV_MAX?d.exp/expNeed(d.lv):1);
    }
    function tickHudGain(){ if(!alive||!loaded||document.hidden) return;
      paintHudGain(); } // 金幣/經驗/擊殺只在真實打死怪時增加（doHit），不用估算亂數
    // 背景結算/同步不要整頁重繪洗掉玩家正在看的裝備/任務/召喚頁（捲動位置和點擊都會被打斷）：
    // 狩獵頁照常重繪；其他頁玩家 4 秒內有操作就只更新數字，閒置才整頁更新（任務進度照樣會跳）
    function profileHtml(){
      const s=statsOf(st), title=profileTitleOf(st), frame=avatarFrameOf(st), tb=titleBonus(st);
      const closeBtn=`<button type="button" class="dgProfileClose" data-profile-close aria-label="關閉">✕</button>`;
      if(profileView==="info"){
        const row=(n,v)=>`<div class="dgInfoRow"><span>${n}</span><b>${v}</b></div>`;
        return `<div class="dgProfileMask" data-profile-mask role="dialog" aria-label="個人信息">
          <div class="dgProfileCard info">${closeBtn}
            <div class="dgWoodSignSm">個人信息</div>
            <div class="dgInfoHead">
              <span class="dgProfileAvatar frame-${frame.k}" data-frame-icon="${frame.icon}">${myFace()}</span>
              <div class="dgInfoName"><span class="dgInfoTitle" style="--pc:${title.c}">[${esc(title.n)}]</span>
                <div class="dgInfoNick">${esc(myName())}</div>
                <span class="dgInfoPower">⚔️ ${fmt(s.power)}</span></div>
            </div>
            <button type="button" class="dgInfoEdit" data-profile-edit>變更個人檔案</button>
            <div class="dgInfoSec">最終選項</div>
            ${row("最終攻擊力",fmt(s.atk))}${row("最終體力",fmt(s.hp))}${row("最終命中",fmt(s.hit))}
            <div class="dgInfoSec">所有屬性</div>
            ${row("等級","Lv."+st.lv)}${row("最高關卡",(st.maxStage||st.stage)+" 關")}
            ${row("攻擊力提升",s.atkUp+"%")}${row("體力提升",s.hpUp+"%")}
            ${row("暴擊率",s.crit+"%")}${row("暴擊傷害",s.critd+"%")}${row("攻擊速度",s.spd+"%")}
            ${row("金幣加成",s.gold+"%")}${row("掉寶幸運",s.luck+"%")}${row("累計擊殺",fmt(st.kills||0))}
          </div></div>`;
      }
      // 變更個人檔案：稱號 / 邊框分開（照參考圖下方分頁）
      const bottomTabs=`<div class="dgProfileTabs">
        <button type="button" class="${profileTab==="title"?"on":""}" data-profile-tab="title">稱號</button>
        <button type="button" class="${profileTab==="frame"?"on":""}" data-profile-tab="frame">邊框</button></div>`;
      if(profileTab==="title"){
        const rar=TITLE_RAR_BY[profileRar]||TITLE_RAR[0];
        const list=PROFILE_TITLES.filter(t=>t.rar===rar.k);
        const got=list.filter(t=>t.ok(st)).length;
        const rows=list.map(t=>{ const ok=t.ok(st), on=title.k===t.k, cur=titleMetric(st,t.m);
          return `<div class="dgTitleRow${ok?"":" lock"}">
            <div class="dgTitleMain"><b style="color:${t.c}">${esc(t.n)}</b>
              <small>${esc(t.req)} (${fmt(Math.min(cur,t.need))}/${fmt(t.need)})</small></div>
            <div class="dgTitleEff"><small>${t.eff==="atk"?"攻擊力提升":"體力提升"}</small><b>${t.pct}%</b></div>
            ${on?`<span class="dgTitleBtn equipped">已裝備</span>`
              : ok?`<button type="button" class="dgTitleBtn" data-profile-title="${t.k}">裝備</button>`
              : `<span class="dgTitleBtn none">未擁有</span>`}
          </div>`; }).join("");
        return `<div class="dgProfileMask" data-profile-mask role="dialog" aria-label="變更個人檔案">
          <div class="dgProfileCard edit">${closeBtn}
            <div class="dgEditHead">&lt;當前稱號&gt;</div>
            <div class="dgEditCur"><b style="color:${title.c}">${esc(title.n)}</b><small>${esc(title.req)}</small></div>
            <div class="dgEditBar"><span>${got} / ${list.length}</span><b>裝備效果</b></div>
            <p class="dgEditFx">裝備中稱號效果：⚔️ 攻擊力 +${tb.atk}%・❤️ 體力 +${tb.hp}%（已擁有 ${tb.got}/${tb.total}，裝備才有效）</p>
            <div class="dgTitleList">${rows}</div>
            <button type="button" class="dgInfoEdit small" data-profile-fx>查看能力值</button>
            <div class="dgRarTabs">${TITLE_RAR.map(r=>`<button type="button" class="${r.k===rar.k?"on":""}" data-profile-rar="${r.k}" style="--pc:${r.c}">${r.n}</button>`).join("")}</div>
            ${bottomTabs}
          </div></div>`;
      }
      const pick=AVATAR_FRAME_BY[profileFramePick]||frame;
      const pickOk=pick.ok(st), pickOn=frame.k===pick.k;
      const cells=AVATAR_FRAMES.map(f=>{ const ok=f.ok(st), on=frame.k===f.k, sel=pick.k===f.k;
        return `<button type="button" class="dgFrameCell${sel?" sel":""}${ok?"":" lock"}" data-profile-framepick="${f.k}" aria-label="${esc(f.n)}">
          <span class="dgProfileFramePrev frame-${f.k}" data-frame-icon="${f.icon}">${on?"<i class=\"dgFrameCheck\">✓</i>":myFace()}</span>
          ${ok?"":`<small>🔒</small>`}</button>`; }).join("");
      return `<div class="dgProfileMask" data-profile-mask role="dialog" aria-label="變更個人檔案">
        <div class="dgProfileCard edit">${closeBtn}
          <div class="dgEditHead">&lt;當前個人資料&gt;</div>
          <div class="dgFrameCur">
            <span class="dgProfileAvatar frame-${pick.k}" data-frame-icon="${pick.icon}">${myFace()}</span>
            <div><b>${esc(pick.n)}</b><small>${esc(pick.desc)}</small></div>
          </div>
          <div class="dgEditBar"><b>擁有效果</b></div>
          <p class="dgEditFx">${pickOk?"—":`🔒 ${esc(pick.req)}`}</p>
          <div class="dgEditBar"><b>請選擇邊框</b></div>
          <div class="dgFrameGrid">${cells}</div>
          <div class="dgFrameFoot">
            <button type="button" class="dgInfoEdit small" data-profile-fx>查看能力值</button>
            ${pickOn?`<span class="dgTitleBtn equipped big">已裝備</span>`
              : pickOk?`<button type="button" class="dgTitleBtn big" data-profile-frame="${pick.k}">裝備</button>`
              : `<span class="dgTitleBtn none big">未擁有</span>`}
          </div>
          ${bottomTabs}
        </div></div>`;
    }
    function renderSoft(){ if(stagePick||profileOpen){ paintHudGain(); return; } // 選關中背景結算/同步不整頁重繪，塔樓不跳
      if(tab==="battle"||lastReport||Date.now()-lastInteract>4000) render(); else paintHudGain(); }
    const questStale=raw=>{ const q=raw&&raw.quest;
      return !q||!q.day||q.day.key!==dayKey()||!q.day.base||!q.week||q.week.key!==weekKey()||!q.week.base; };
    function paintSkillCd(){ // CD 遮罩＋秒數跟真冷卻同步（不再用 CSS 無限動畫假裝）
      const D=dom(), sk=curSkill(), left=skillCdLeft(), pct=left?Math.round((1-left/sk.cd)*100):100;
      D.skillCdI.forEach(i=>{ if(i._dgCd!==pct){ i._dgCd=pct; i.style.setProperty("--cd",pct+"%"); } });
      D.cdTxt.forEach(t=>setTxt(t,left?(left/1000).toFixed(1):""));
      D.skillBtns.forEach(b=>{ if(b._dgCdOn!==!!left){ b._dgCdOn=!!left; b.classList.toggle("cd",!!left); }
        setTxt(b,left?`${sk.icon} ${sk.n}・CD ${(left/1000).toFixed(1)}s`:`${sk.icon} ${sk.n}`); });
    }
    let monHpNow=0, hitCount=0, lastTapAt=0, lastSkillTapAt=0, monDead=false;
    function fxEl(){ return dom().fx; }
    function spawnFx(html, cls, x, y){
      const fx=fxEl(); if(!fx) return null;
      while(fx.childElementCount>72) fx.firstElementChild.remove(); // 特效節點封頂，不堆積拖慢畫面
      const d=document.createElement("div"); d.className=cls; d.innerHTML=html;
      d.style.left=x+"%"; d.style.top=y+"%"; fx.appendChild(d);
      later(()=>d.remove(), 1300); return d;
    }
    // ===== 技能特效引擎（Canvas 粒子重製版）=====
    // 高品質做法：加色混合輝光精靈＋拖尾火花＋衝擊波環＋碎片/光束/閃電折線，
    // 12 招各有專屬編排（依屬性），不再用 emoji 粒子與 CSS 基本形狀。
    const FXC={cv:null,ctx:null,parts:[],raf:0,W:0,H:0,sprites:{},quality:1,lastFxTs:0,
      reduced:!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)};
    const fxRgba=(hex,a)=>{ const n=parseInt(hex.slice(1),16);
      return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`; };
    const fxEase=k=>1-Math.pow(1-k,3), fxRnd=(a,b)=>a+Math.random()*(b-a);
    function fxSprite(color){ // 預渲染輝光精靈：白熱核心→屬性色→透明
      if(FXC.sprites[color]) return FXC.sprites[color];
      const c=document.createElement("canvas"); c.width=c.height=128;
      const g=c.getContext("2d"), gr=g.createRadialGradient(64,64,0,64,64,64);
      gr.addColorStop(0,"rgba(255,255,255,1)"); gr.addColorStop(.22,fxRgba(color,.95));
      gr.addColorStop(.55,fxRgba(color,.38)); gr.addColorStop(1,fxRgba(color,0));
      g.fillStyle=gr; g.fillRect(0,0,128,128);
      return FXC.sprites[color]=c;
    }
    function fxCanvas(){
      const fx=fxEl(); if(!fx) return null;
      let cv=fx.querySelector("canvas.dgFxCanvas");
      if(!cv){ cv=document.createElement("canvas"); cv.className="dgFxCanvas"; fx.appendChild(cv); }
      const r=fx.getBoundingClientRect(), dpr=Math.min(1.5,window.devicePixelRatio||1); // 特效畫布解析度封頂，手機不被粒子拖慢
      const W=Math.max(2,Math.round(r.width*dpr)), H=Math.max(2,Math.round(r.height*dpr));
      if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; }
      FXC.cv=cv; FXC.ctx=cv.getContext("2d"); FXC.W=W; FXC.H=H;
      return FXC.ctx;
    }
    const fxX=p=>p/100*FXC.W, fxY=p=>p/100*FXC.H, fxU=()=>FXC.W/402; // 座標%→px，尺寸以 402 寬為基準縮放
    function fxAdd(p){ if(FXC.parts.length>360) FXC.parts.splice(0,FXC.parts.length-360);
      p.t0=performance.now()+(p.delay||0); FXC.parts.push(p); fxRun(); }
    function fxRun(){ if(FXC.raf) return;
      const step=now=>{ FXC.raf=0; const ctx=FXC.ctx;
        // 自適應粒子量：幀時間太長就自動減量、順暢再慢慢恢復，特效不拖慢戰鬥
        if(FXC.lastFxTs){ const fd=now-FXC.lastFxTs;
          if(fd>27) FXC.quality=Math.max(.45,FXC.quality-.12);
          else if(fd<19) FXC.quality=Math.min(1,FXC.quality+.03); }
        FXC.lastFxTs=now;
        if(!ctx||!FXC.cv||!FXC.cv.isConnected){ FXC.parts.length=0; return; }
        ctx.clearRect(0,0,FXC.W,FXC.H);
        FXC.parts=FXC.parts.filter(p=>now-p.t0<p.life);
        for(const p of FXC.parts){ if(now<p.t0) continue; fxDraw(p,(now-p.t0)/p.life,(now-p.t0)/1000); }
        ctx.globalAlpha=1; ctx.globalCompositeOperation="source-over";
        if(FXC.parts.length) FXC.raf=requestAnimationFrame(step); else ctx.clearRect(0,0,FXC.W,FXC.H);
      };
      FXC.raf=requestAnimationFrame(step);
    }
    function fxDraw(p,k,a){ // k=0~1 進度，a=秒
      const ctx=FXC.ctx, u=fxU(), fade=Math.pow(1-k,1.4);
      const x=p.x+(p.vx||0)*a+.5*(p.gx||0)*a*a, y=p.y+(p.vy||0)*a+.5*(p.gy||0)*a*a;
      ctx.globalCompositeOperation=p.add===false?"source-over":"lighter";
      if(p.t==="glow"){ const r=p.r*(p.grow?(.45+1.15*fxEase(k)):(1-.35*k));
        ctx.globalAlpha=(p.a==null?1:p.a)*Math.min(1,k*6)*fade;
        ctx.drawImage(fxSprite(p.c),x-r,y-r,r*2,r*2); }
      else if(p.t==="spark"){ const tx=x-(p.vx||0)*.045, ty=y-(p.vy||0)*.045;
        ctx.globalAlpha=fade; ctx.strokeStyle=p.c; ctx.lineCap="round";
        ctx.lineWidth=Math.max(1,p.w*(1-k)*u);
        ctx.beginPath(); ctx.moveTo(tx,ty); ctx.lineTo(x,y); ctx.stroke();
        ctx.globalAlpha=fade*.8; const r=p.w*3.2*u*(1-k);
        ctx.drawImage(fxSprite(p.c),x-r,y-r,r*2,r*2); }
      else if(p.t==="shard"){ ctx.save(); ctx.translate(x,y); ctx.rotate((p.rot||0)+(p.vr||0)*a);
        ctx.globalAlpha=Math.min(1,k*8)*fade; ctx.fillStyle=p.c;
        const w=p.w*u*(1-.3*k), h=p.h*u;
        ctx.beginPath(); ctx.moveTo(0,-h); ctx.lineTo(w,h*.7); ctx.lineTo(-w,h*.7); ctx.closePath(); ctx.fill();
        ctx.globalAlpha*=.85; ctx.fillStyle="rgba(255,255,255,.85)";
        ctx.beginPath(); ctx.moveTo(0,-h); ctx.lineTo(w*.45,h*.7); ctx.lineTo(0,h*.7); ctx.closePath(); ctx.fill();
        ctx.restore(); }
      else if(p.t==="ring"){ const rx=p.r*(.12+.88*fxEase(k)), ry=rx*(p.flat==null?.4:p.flat);
        ctx.globalAlpha=fade*(p.a==null?.9:p.a);
        for(const [lw,al] of [[p.w*3.2,.28],[p.w,1]]){ ctx.strokeStyle=fxRgba(p.c,al);
          ctx.lineWidth=Math.max(1,lw*(1-k*.7)*u);
          ctx.beginPath(); ctx.ellipse(p.x,p.y,rx,ry,0,0,Math.PI*2); ctx.stroke(); } }
      else if(p.t==="arc"){ const sweep=(p.sweep||2.4)*fxEase(k), r=p.r*(.55+.55*fxEase(k));
        ctx.lineCap="round";
        for(const [lw,al] of [[p.w*3,.22],[p.w*1.6,.55],[p.w,1]]){
          ctx.globalAlpha=fade*al; ctx.strokeStyle=al===1?"#ffffff":p.c;
          ctx.lineWidth=Math.max(1,lw*(1-k*.55)*u);
          ctx.beginPath(); ctx.ellipse(p.x,p.y,r,r*(p.flat==null?.72:p.flat),0,
            p.a0+sweep-(p.sweep||2.4),p.a0+sweep); ctx.stroke(); } }
      else if(p.t==="beam"){ const h=p.h*fxEase(Math.min(1,k*2.2)), w=p.w*u*(1-k*.4);
        const gr=ctx.createLinearGradient(0,p.y-h,0,p.y);
        gr.addColorStop(0,fxRgba(p.c,0)); gr.addColorStop(.35,"rgba(255,255,255,.95)");
        gr.addColorStop(.75,fxRgba(p.c,.9)); gr.addColorStop(1,fxRgba(p.c,0));
        ctx.globalAlpha=Math.min(1,k*7)*fade; ctx.fillStyle=gr;
        ctx.beginPath(); ctx.moveTo(p.x-w*.35,p.y-h); ctx.lineTo(p.x+w*.35,p.y-h);
        ctx.lineTo(p.x+w,p.y); ctx.lineTo(p.x-w,p.y); ctx.closePath(); ctx.fill(); }
      else if(p.t==="bolt"){ const fl=.55+Math.random()*.45;
        ctx.lineJoin="round"; ctx.lineCap="round";
        for(const [lw,al,col] of [[7,.2,p.c],[3.2,.65,p.c],[1.4,1,"#ffffff"]]){
          ctx.globalAlpha=fade*fl*al; ctx.strokeStyle=col; ctx.lineWidth=lw*u;
          ctx.beginPath(); p.pts.forEach((pt,i)=>i?ctx.lineTo(pt[0],pt[1]):ctx.moveTo(pt[0],pt[1])); ctx.stroke();
          if(p.br){ ctx.beginPath(); p.br.forEach((pt,i)=>i?ctx.lineTo(pt[0],pt[1]):ctx.moveTo(pt[0],pt[1])); ctx.stroke(); } } }
      else if(p.t==="bubble"){ const r=p.r*u*(0.7+.5*k), bx=x+Math.sin(a*7+(p.ph||0))*6*u;
        ctx.globalAlpha=.75*fade; ctx.strokeStyle=fxRgba(p.c,.9); ctx.lineWidth=1.6*u;
        ctx.beginPath(); ctx.arc(bx,y,r,0,Math.PI*2); ctx.stroke();
        ctx.globalAlpha=.9*fade; ctx.fillStyle="rgba(255,255,255,.9)";
        ctx.beginPath(); ctx.arc(bx-r*.35,y-r*.35,Math.max(1,r*.2),0,Math.PI*2); ctx.fill(); }
      else if(p.t==="petal"){ ctx.save(); ctx.translate(x+Math.sin(a*5+(p.ph||0))*10*u,y);
        ctx.rotate((p.rot||0)+Math.sin(a*4+(p.ph||0))*1.1);
        ctx.globalAlpha=.9*fade; ctx.fillStyle=p.c;
        ctx.beginPath(); ctx.ellipse(0,0,p.w*u,p.w*2.1*u,0,0,Math.PI*2); ctx.fill(); ctx.restore(); }
      else if(p.t==="flame"){ const h=p.h*u*(0.5+fxEase(Math.min(1,k*2.4)))*(1-k*.55), w=p.w*u*(1-k*.5);
        const sway=Math.sin(a*16+(p.ph||0))*w*.35;
        const gr=ctx.createLinearGradient(0,p.y,0,p.y-h);
        gr.addColorStop(0,fxRgba(p.c,.95)); gr.addColorStop(.55,"rgba(255,150,40,.75)");
        gr.addColorStop(1,"rgba(255,60,0,0)");
        ctx.globalAlpha=Math.min(1,k*8)*fade; ctx.fillStyle=gr;
        ctx.beginPath(); ctx.moveTo(p.x-w,p.y);
        ctx.quadraticCurveTo(p.x-w*.9,p.y-h*.55,p.x+sway,p.y-h);
        ctx.quadraticCurveTo(p.x+w*.9,p.y-h*.55,p.x+w,p.y); ctx.closePath(); ctx.fill();
        const r=w*1.15; ctx.globalAlpha*=.8;
        ctx.drawImage(fxSprite("#ffb020"),p.x-r,p.y-r*1.5,r*2,r*2); }
      else if(p.t==="crack"){ ctx.lineCap="round";
        for(const [lw,al,col] of [[5,.35,p.c],[2,1,"#fff3c4"]]){
          ctx.globalAlpha=fade*al; ctx.strokeStyle=col; ctx.lineWidth=lw*u;
          for(const line of p.lines){ ctx.beginPath();
            line.forEach((pt,i)=>i?ctx.lineTo(pt[0],pt[1]):ctx.moveTo(pt[0],pt[1])); ctx.stroke(); } } }
      else if(p.t==="slashbeam"){ ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot||0);
        const len=p.len*fxEase(Math.min(1,k*2.6)), w=p.w*u*(1-k*.35);
        const gr=ctx.createLinearGradient(-len/2,0,len/2,0);
        gr.addColorStop(0,fxRgba(p.c,0)); gr.addColorStop(.5,"rgba(255,255,255,.98)");
        gr.addColorStop(1,fxRgba(p.c,0));
        ctx.globalAlpha=Math.min(1,k*9)*fade; ctx.fillStyle=gr;
        ctx.beginPath(); ctx.moveTo(-len/2,0); ctx.quadraticCurveTo(0,-w,len/2,0);
        ctx.quadraticCurveTo(0,w,-len/2,0); ctx.closePath(); ctx.fill();
        ctx.globalAlpha*=.5; ctx.fillStyle=fxRgba(p.c,.8);
        ctx.beginPath(); ctx.moveTo(-len/2,0); ctx.quadraticCurveTo(0,-w*2.6,len/2,0);
        ctx.quadraticCurveTo(0,w*2.6,-len/2,0); ctx.closePath(); ctx.fill();
        ctx.restore(); }
      else if(p.t==="orbit"){ const ang=p.a0+p.spin*a, rr=p.r*(1-k*.5);
        const ox=p.x+Math.cos(ang)*rr, oy=p.y+Math.sin(ang)*rr*(p.flat==null?.5:p.flat)-(p.rise||0)*a;
        const r=p.w*3.4*u*(1-k*.5);
        ctx.globalAlpha=fade; ctx.drawImage(fxSprite(p.c),ox-r,oy-r,r*2,r*2);
        ctx.strokeStyle=fxRgba(p.c,.85); ctx.lineCap="round"; ctx.lineWidth=Math.max(1,p.w*.8*u);
        ctx.beginPath(); ctx.moveTo(ox+Math.sin(ang)*rr*.16*p.spin/Math.abs(p.spin||1),
          oy-Math.cos(ang)*rr*.08); ctx.lineTo(ox,oy); ctx.stroke(); }
      else if(p.t==="rune"){ const r=p.r*(.5+.5*fxEase(k)), rot=a*(p.spin||1.4);
        ctx.globalAlpha=fade*.95; ctx.strokeStyle=p.c; ctx.lineWidth=2*u;
        ctx.beginPath(); ctx.ellipse(p.x,p.y,r,r*.42,0,0,Math.PI*2); ctx.stroke();
        ctx.globalAlpha=fade*.55;
        ctx.beginPath(); ctx.ellipse(p.x,p.y,r*.78,r*.33,0,0,Math.PI*2); ctx.stroke();
        ctx.globalAlpha=fade;
        for(let i=0;i<12;i++){ const t=rot+i*Math.PI/6;
          const x1=p.x+Math.cos(t)*r*.86, y1=p.y+Math.sin(t)*r*.36;
          const x2=p.x+Math.cos(t)*r, y2=p.y+Math.sin(t)*r*.42;
          ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); }
        for(let i=0;i<3;i++){ const t=rot*.7+i*Math.PI*2/3;
          const gx=p.x+Math.cos(t)*r, gy=p.y+Math.sin(t)*r*.42, gr2=9*u*(1-k*.4);
          ctx.drawImage(fxSprite(p.c),gx-gr2,gy-gr2,gr2*2,gr2*2); } }
      else if(p.t==="flash"){ const r=Math.max(FXC.W,FXC.H)*.75;
        const gr=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
        gr.addColorStop(0,`rgba(255,255,255,${.85*(p.a==null?1:p.a)})`);
        gr.addColorStop(.4,fxRgba(p.c,.4*(p.a==null?1:p.a))); gr.addColorStop(1,fxRgba(p.c,0));
        ctx.globalAlpha=Math.pow(1-k,2); ctx.fillStyle=gr; ctx.fillRect(0,0,FXC.W,FXC.H); }
      ctx.globalAlpha=1;
    }
    // ---- 發射器（座標用 %，速度/尺寸自動縮放）----
    function fxBurst(x,y,color,n,spd,opt){ opt=opt||{}; const u=fxU(), N=Math.ceil(n*(FXC.reduced?.4:FXC.quality));
      for(let i=0;i<N;i++){ const t=Math.random()*Math.PI*2, v=fxRnd(.35,1)*spd*u;
        fxAdd({t:"spark",x:fxX(x),y:fxY(y),vx:Math.cos(t)*v,vy:Math.sin(t)*v*.8-(opt.up||0)*u,
          gy:(opt.grav==null?260:opt.grav)*u,w:fxRnd(1.4,2.6),c:Math.random()<.3?"#ffffff":color,
          life:fxRnd(420,780),delay:opt.delay||0}); }
      for(let i=0;i<Math.ceil(N/3);i++) fxAdd({t:"glow",x:fxX(x)+fxRnd(-14,14)*u,y:fxY(y)+fxRnd(-10,10)*u,
        vx:fxRnd(-40,40)*u,vy:fxRnd(-70,-10)*u,r:fxRnd(16,34)*u,c:color,life:fxRnd(380,640),delay:opt.delay||0});
    }
    function fxRing(x,y,color,r,opt){ opt=opt||{};
      fxAdd({t:"ring",x:fxX(x),y:fxY(y),r:r*fxU(),w:opt.w||4,flat:opt.flat,c:color,
        life:opt.life||640,delay:opt.delay||0,a:opt.a}); }
    function fxBoltPts(x1,y1,x2,y2,jag){ const pts=[],seg=7;
      for(let i=0;i<=seg;i++){ const k=i/seg;
        pts.push([x1+(x2-x1)*k+(i&&i<seg?fxRnd(-jag,jag):0),
                  y1+(y2-y1)*k+(i&&i<seg?fxRnd(-jag,jag)*.6:0)]); }
      return pts; }
    function fxHit(x,y,sk,delay){ // 每隻被打中的怪：屬性小爆發＋迷你衝擊環
      fxBurst(x,y,sk.c,10,190,{delay,grav:200});
      fxRing(x,y,sk.c,44,{w:2.6,flat:.55,life:420,delay});
      fxAdd({t:"arc",x:fxX(x),y:fxY(y),r:34*fxU(),w:3.4,a0:fxRnd(-2.6,-1.2),sweep:2.6,
        flat:.8,c:sk.c,life:340,delay});
    }
    function skillFxCast(sk,targets){ // 12 招專屬編排
      if(!fxCanvas()) return;
      const u=fxU(), cx=50, cy=44, gs=sk.g==="S"?1.35:sk.g==="A"?1.15:1, face=player.face;
      const N=n=>Math.ceil(n*(FXC.reduced?.4:FXC.quality));
      fxAdd({t:"flash",x:fxX(cx),y:fxY(cy),c:sk.c,life:380,a:sk.g==="S"?.9:.55});
      fxAdd({t:"rune",x:fxX(cx),y:fxY(cy+13),r:86*u*gs,c:sk.c,life:760,spin:face*1.6});
      fxAdd({t:"glow",x:fxX(cx),y:fxY(cy),r:64*u*gs,c:sk.c,life:520,grow:true});
      targets.forEach((m,ti)=>{ const mw=mobsW[+m.dataset.i]; if(!mw) return;
        const pp=screenPos(mw.x,mw.y); fxHit(pp.x,pp.y,sk,ti*36); });
      const F=sk.fx;
      if(F==="spin"||F==="tornado"){
        const tall=F==="tornado";
        for(let i=0;i<N(tall?64:46);i++) fxAdd({t:"orbit",x:fxX(cx),y:fxY(cy+(tall?8:2)),
          r:fxRnd(46,tall?104:118)*u*gs,a0:Math.random()*Math.PI*2,spin:face*fxRnd(7,11),
          rise:tall?fxRnd(60,150)*u:fxRnd(0,36)*u,w:fxRnd(1.6,2.8),
          c:Math.random()<.25?"#ffffff":sk.c,life:fxRnd(620,980),delay:Math.random()*160});
        for(let i=0;i<3;i++) fxAdd({t:"arc",x:fxX(cx),y:fxY(cy+2),r:(74+i*30)*u*gs,w:4.5-i,
          a0:face>0?-2.9:-.2,sweep:face*3.4,flat:.5,c:sk.c,life:560,delay:i*90});
        fxRing(cx,cy+12,sk.c,150*gs,{w:5,life:700});
        fxRing(cx,cy+12,"#ffffff",104*gs,{w:2.4,life:560,delay:110});
        if(tall) for(let i=0;i<N(16);i++) fxAdd({t:"petal",x:fxX(cx)+fxRnd(-70,70)*u,y:fxY(cy+14),
          vx:fxRnd(-30,30)*u,vy:fxRnd(-190,-90)*u,gy:60*u,w:fxRnd(2.4,4),rot:fxRnd(0,6),ph:fxRnd(0,6),
          c:Math.random()<.5?"#7ae0a8":"#c8f7e8",life:fxRnd(700,1100)});
      }
      else if(F==="fire"||F==="poison"){
        const fire=F==="fire";
        fxAdd({t:"glow",x:fxX(cx),y:fxY(cy+15),r:128*u,c:sk.c,life:680,grow:true,a:.85});
        fxRing(cx,cy+16,sk.c,158,{w:5.5,life:720});
        fxRing(cx,cy+16,fire?"#ffd24b":"#b8ffc8",108,{w:2.6,life:580,delay:100});
        for(let i=0;i<N(fire?26:20);i++){ const gx=cx+fxRnd(-26,26), gy=cy+fxRnd(8,19);
          if(fire) fxAdd({t:"flame",x:fxX(gx),y:fxY(gy),w:fxRnd(9,19),h:fxRnd(56,118),
            c:"#ff7a1a",ph:fxRnd(0,6),life:fxRnd(520,860),delay:Math.random()*220});
          else fxAdd({t:"glow",x:fxX(gx),y:fxY(gy-4),vx:fxRnd(-16,16)*u,vy:fxRnd(-46,-18)*u,
            r:fxRnd(24,52)*u,c:sk.c,life:fxRnd(760,1200),grow:true,a:.55,delay:Math.random()*260}); }
        for(let i=0;i<N(fire?30:22);i++){ const gx=cx+fxRnd(-28,28);
          if(fire) fxAdd({t:"spark",x:fxX(gx),y:fxY(cy+14),vx:fxRnd(-46,46)*u,vy:fxRnd(-260,-120)*u,
            gy:-40*u,w:fxRnd(1.4,2.4),c:Math.random()<.4?"#ffd24b":"#ff7a1a",life:fxRnd(560,980)});
          else fxAdd({t:"bubble",x:fxX(gx),y:fxY(cy+16),vy:fxRnd(-120,-56)*u,r:fxRnd(3.5,8),
            c:sk.c,ph:fxRnd(0,6),life:fxRnd(760,1250),delay:Math.random()*300}); }
      }
      else if(F==="frost"){
        fxRing(cx,cy+15,sk.c,150,{w:5,life:720}); fxRing(cx,cy+15,"#ffffff",102,{w:2.4,life:560,delay:100});
        for(let i=0;i<N(30);i++){ const gx=cx+fxRnd(-30,30), gy=cy+fxRnd(6,18);
          fxAdd({t:"shard",x:fxX(gx),y:fxY(gy),vx:fxRnd(-36,36)*u,vy:fxRnd(-190,-70)*u,gy:330*u,
            w:fxRnd(3,6),h:fxRnd(13,30),rot:fxRnd(-.5,.5),vr:fxRnd(-3,3),
            c:Math.random()<.35?"#dff6ff":sk.c,life:fxRnd(620,980),delay:Math.random()*240}); }
        for(let i=0;i<N(36);i++) fxAdd({t:"glow",x:fxX(cx+fxRnd(-42,42)),y:fxY(cy+fxRnd(-26,4)),
          vx:fxRnd(-22,22)*u,vy:fxRnd(26,74)*u,r:fxRnd(5,13)*u,c:"#dff6ff",
          life:fxRnd(800,1300),a:.9,delay:Math.random()*320});
        targets.slice(0,8).forEach((m,ti)=>{ const mw=mobsW[+m.dataset.i]; if(!mw) return;
          const pp=screenPos(mw.x,mw.y);
          fxAdd({t:"shard",x:fxX(pp.x),y:fxY(pp.y+5),w:7,h:34,rot:fxRnd(-.25,.25),c:"#bdeaff",
            life:640,delay:ti*36}); });
      }
      else if(F==="bolt"){
        const pts=targets.slice(0,8).map(m=>mobsW[+m.dataset.i]).filter(Boolean)
          .map(mw=>screenPos(mw.x,mw.y));
        if(!pts.length) pts.push({x:cx,y:cy});
        pts.forEach((pp,i)=>{ const x2=fxX(pp.x), y2=fxY(pp.y);
          fxAdd({t:"bolt",c:sk.c,life:420,delay:i*55,
            pts:fxBoltPts(x2+fxRnd(-30,30)*u,fxY(-4),x2,y2,17*u),
            br:fxBoltPts(x2,y2-fxRnd(60,130)*u,x2+fxRnd(-64,64)*u,y2-fxRnd(10,50)*u,10*u)});
          fxBurst(pp.x,pp.y,sk.c,12,230,{delay:i*55,grav:160});
          fxRing(pp.x,pp.y+4,sk.c,52,{w:2.6,life:460,delay:i*55}); });
        for(let i=0;i+1<pts.length;i++) // 連鎖電弧在怪之間跳
          fxAdd({t:"bolt",c:"#fff3a8",life:360,delay:120+i*55,
            pts:fxBoltPts(fxX(pts[i].x),fxY(pts[i].y),fxX(pts[i+1].x),fxY(pts[i+1].y),13*u)});
      }
      else if(F==="moon"){
        for(let i=0;i<3;i++) fxAdd({t:"slashbeam",x:fxX(cx+face*(10+i*11)),y:fxY(cy-2+i*4),
          len:(250+i*46)*u,w:15-i*3,rot:face*(-.62+i*.16),c:sk.c,life:560,delay:i*105});
        for(let i=0;i<2;i++) fxAdd({t:"arc",x:fxX(cx),y:fxY(cy),r:(96+i*38)*u,w:5-i*1.4,
          a0:face>0?-2.7:-.45,sweep:face*3.1,flat:.78,c:sk.c,life:620,delay:i*110});
        for(let i=0;i<N(34);i++) fxAdd({t:"spark",x:fxX(cx+face*fxRnd(0,26)),y:fxY(cy+fxRnd(-13,13)),
          vx:face*fxRnd(150,340)*u,vy:fxRnd(-70,70)*u,gy:0,w:fxRnd(1.4,2.4),
          c:Math.random()<.4?"#ffffff":sk.c,life:fxRnd(420,720),delay:Math.random()*200});
        for(let i=0;i<N(14);i++) fxAdd({t:"glow",x:fxX(cx+fxRnd(-36,36)),y:fxY(cy+fxRnd(-20,12)),
          vy:fxRnd(-40,-14)*u,r:fxRnd(6,15)*u,c:"#dff6ff",life:fxRnd(700,1100),delay:Math.random()*260});
      }
      else if(F==="meteor"){
        const pts=targets.slice(0,7).map(m=>mobsW[+m.dataset.i]).filter(Boolean)
          .map(mw=>screenPos(mw.x,mw.y));
        while(pts.length<7) pts.push({x:cx+fxRnd(-34,34),y:cy+fxRnd(-8,14)});
        pts.forEach((pp,i)=>{ const delay=i*78, sx=pp.x+fxRnd(16,26), sy=pp.y-fxRnd(46,60);
          fxAdd({t:"spark",x:fxX(sx),y:fxY(sy),vx:(pp.x-sx)/100*FXC.W/.42,vy:(pp.y-sy)/100*FXC.H/.42,
            gy:0,w:5.2,c:"#ffb0d8",life:430,delay});
          fxAdd({t:"glow",x:fxX(sx),y:fxY(sy),vx:(pp.x-sx)/100*FXC.W/.42,vy:(pp.y-sy)/100*FXC.H/.42,
            r:30*u,c:sk.c,life:430,delay});
          fxRing(pp.x,pp.y+4,sk.c,66,{w:4,life:560,delay:delay+400});
          fxBurst(pp.x,pp.y,sk.c,16,270,{delay:delay+400,up:60});
          fxAdd({t:"flame",x:fxX(pp.x),y:fxY(pp.y+6),w:17,h:104,c:"#ff8ac2",ph:fxRnd(0,6),
            life:620,delay:delay+400}); });
      }
      else if(F==="holy"){
        for(let i=0;i<7;i++) fxAdd({t:"beam",x:fxX(cx-27+i*9),y:fxY(cy+15),w:fxRnd(9,17),
          h:fxRnd(300,430)*u,c:"#ffe98a",life:760,delay:i*46});
        fxRing(cx,cy+15,"#ffe98a",142,{w:5,life:800});
        fxRing(cx,cy+15,"#8affc1",96,{w:3,life:680,delay:130});
        for(let i=0;i<N(30);i++) fxAdd({t:"petal",x:fxX(cx+fxRnd(-38,38)),y:fxY(cy-fxRnd(18,34)),
          vx:fxRnd(-18,18)*u,vy:fxRnd(52,110)*u,w:fxRnd(2.2,3.8),rot:fxRnd(0,6),ph:fxRnd(0,6),
          c:Math.random()<.5?"#ffffff":"#ffe98a",life:fxRnd(900,1400),delay:Math.random()*320});
        for(let i=0;i<N(26);i++) fxAdd({t:"glow",x:fxX(cx+fxRnd(-30,30)),y:fxY(cy+15),
          vy:fxRnd(-150,-70)*u,r:fxRnd(7,17)*u,c:"#fff3c4",life:fxRnd(760,1180),delay:Math.random()*280});
      }
      else if(F==="shadow"){
        [-19,0,19].forEach((dx,i)=>{ const gx=cx+dx, delay=i*110;
          fxAdd({t:"glow",x:fxX(gx),y:fxY(cy),r:52*u,c:sk.c,life:620,grow:true,a:.8,delay});
          fxAdd({t:"arc",x:fxX(gx),y:fxY(cy),r:78*u,w:5,a0:-2.8,sweep:3.5,flat:.8,c:sk.c,life:520,delay});
          fxAdd({t:"arc",x:fxX(gx),y:fxY(cy),r:58*u,w:3.4,a0:-.3,sweep:-3.5,flat:.8,c:"#e3ccff",life:520,delay:delay+70});
          fxAdd({t:"slashbeam",x:fxX(gx),y:fxY(cy),len:190*u,w:11,rot:-.7,c:sk.c,life:500,delay:delay+40});
          fxAdd({t:"slashbeam",x:fxX(gx),y:fxY(cy),len:190*u,w:11,rot:.7,c:sk.c,life:500,delay:delay+120});
          for(let j=0;j<N(12);j++) fxAdd({t:"glow",x:fxX(gx+fxRnd(-9,9)),y:fxY(cy+fxRnd(-8,10)),
            vy:fxRnd(-64,-20)*u,r:fxRnd(12,28)*u,c:"#4a2a7a",life:fxRnd(620,980),grow:true,a:.6,delay:delay+j*22});
        });
        fxRing(cx,cy+14,sk.c,164,{w:5,life:720});
      }
      else if(F==="quake"){
        const lines=[]; for(let i=0;i<9;i++){ const t=i/9*Math.PI*2+fxRnd(-.2,.2), line=[];
          for(let s=0;s<=4;s++){ const d=s/4*fxRnd(120,190)*u;
            line.push([fxX(cx)+Math.cos(t)*d+fxRnd(-9,9)*u, fxY(cy+16)+Math.sin(t)*d*.38+fxRnd(-5,5)*u]); }
          lines.push(line); }
        fxAdd({t:"crack",lines,c:"#ff9a3c",life:900});
        fxRing(cx,cy+16,sk.c,176,{w:7,life:780});
        fxRing(cx,cy+16,"#ffd24b",122,{w:3.4,life:640,delay:110});
        fxAdd({t:"glow",x:fxX(cx),y:fxY(cy+15),r:120*u,c:sk.c,life:640,grow:true,a:.8});
        for(let i=0;i<N(38);i++) fxAdd({t:"shard",x:fxX(cx+fxRnd(-30,30)),y:fxY(cy+16),
          vx:fxRnd(-120,120)*u,vy:fxRnd(-330,-150)*u,gy:560*u,w:fxRnd(3,7),h:fxRnd(8,20),
          rot:fxRnd(0,6),vr:fxRnd(-7,7),c:Math.random()<.4?"#8a6a4a":"#5e4630",
          life:fxRnd(700,1080),delay:Math.random()*180});
        for(let i=0;i<N(18);i++) fxAdd({t:"glow",x:fxX(cx+fxRnd(-34,34)),y:fxY(cy+14),
          vx:fxRnd(-70,70)*u,vy:fxRnd(-60,-16)*u,r:fxRnd(22,46)*u,c:"#a87e52",
          life:fxRnd(760,1180),grow:true,a:.4,delay:Math.random()*220});
      }
      else if(F==="judge"){
        fxAdd({t:"slashbeam",x:fxX(cx),y:fxY(cy),len:560*u,w:24,rot:.72,c:sk.c,life:680});
        fxAdd({t:"slashbeam",x:fxX(cx),y:fxY(cy),len:560*u,w:24,rot:-.72,c:sk.c,life:680,delay:130});
        fxAdd({t:"slashbeam",x:fxX(cx),y:fxY(cy),len:430*u,w:13,rot:.72,c:"#ffd24b",life:620,delay:260});
        fxAdd({t:"slashbeam",x:fxX(cx),y:fxY(cy),len:430*u,w:13,rot:-.72,c:"#ffd24b",life:620,delay:360});
        for(let i=0;i<7;i++) fxAdd({t:"beam",x:fxX(cx-33+i*11),y:fxY(cy+16),w:fxRnd(11,19),
          h:fxRnd(340,470)*u,c:sk.c,life:820,delay:i*52});
        fxRing(cx,cy+15,sk.c,196,{w:7,life:860});
        fxRing(cx,cy+15,"#ffd24b",138,{w:3.6,life:700,delay:140});
        fxBurst(cx,cy,sk.c,42,420,{up:40});
        fxBurst(cx,cy,"#ffd24b",24,300,{delay:180,up:30});
      }
      fxBurst(cx,cy,sk.c,Math.round(20*gs),330*gs,{up:26});
    }
    // 縱向場景（照影片方式）：場景限制大小、不超出畫面太多——820×1240 有邊界直向場地，
    // 上方岩柱遠景＋紅色菇台＋中央傳送門，玩家從下方往上方推進、鏡頭只在場地內小幅跟隨
    const WORLD_W=820, WORLD_H=1240, MOB_N=8;
    const CAM_ZOOM=.70; // 視野廣一點：鏡頭拉遠，同畫面看到更多場景（貓/怪略放大補償）
    const player={x:WORLD_W/2,y:WORLD_H-360,face:1,moving:false,heading:-Math.PI/2};
    let camX=player.x, camY=player.y; // 鏡頭跟隨玩家（加移動方向前視）
    let waypoint=null, waypointAt=0; // 遠方路標：玩家持續朝遠處前進，不只待在一個畫面
    function pickWaypoint(){
      // 靠近世界邊緣就轉向回中心方向，避免撞牆卡住
      // 縱向推進：路標大多在上方（朝傳送門），快到頂就繞回下方重新往上打
      if(player.y<680){ waypoint={x:WORLD_W/2+(Math.random()-.5)*360, y:WORLD_H-300}; waypointAt=Date.now(); return; }
      const d=320+Math.random()*320;
      waypoint={x:Math.max(190,Math.min(WORLD_W-190, WORLD_W/2+(Math.random()-.5)*520)),
                y:Math.max(620, player.y-d)};
      waypointAt=Date.now();
    }
    let waveNo=0, waveSpawning=false, wavePending=false, waveEpoch=0;
    let playerHp=null, deadUntil=0; // 玩家目前血量（null=滿血）、死亡復活時間
    let mobsW=[], mobHp=[], rafId=0, lastFrame=0;
    // 每關怪物數量依本關需求（普通關12~40隻、BOSS關只有BOSS一隻）達標就不再出現，殺完不刷新
    let capStage=0, stageSpawnCap=1, stageSpawned=0, stageVisualKills=0, baseStageKills=0, quotaBlocked=false, quotaAdvancing=false, bossRewardPaidStage=0;
    const realStageKills=()=>Math.min(stageQuota(st.stage),baseStageKills+stageVisualKills); // 真實擊殺：進關時已殺＋畫面上真的打死的
    const stageRemaining=()=>Math.max(0,stageQuota(st.stage)-Math.min(stageQuota(st.stage),st.stageKills||0));
    function resetMobField(){
      capStage=st.stage; baseStageKills=Math.min(stageQuota(st.stage),st.stageKills||0);
      stageSpawnCap=stageRemaining(); stageVisualKills=0; stageSpawned=0;
      quotaBlocked=false; waveNo=0; waveSpawning=false; wavePending=false; waveEpoch++; // 換關/重打後，舊波次排程全部失效
      if(isBossStage(st.stage)){ // BOSS 放場景中間：貓回到中間下方正面迎戰，鏡頭一起對準
        player.x=WORLD_W/2; player.y=1090; player.heading=-Math.PI/2; player.face=1;
        camX=player.x; camY=player.y-90; waypoint={x:WORLD_W/2,y:860}; waypointAt=Date.now();
      } else if(!waypoint) pickWaypoint(); // 換關/死亡重挑戰保留目前世界位置，繼續大範圍移動
      mobHp=[]; mobsW=[];
      if(stageSpawnCap===0) later(()=>quotaDone(),0); // 本關已打完：直接前往下一關挑戰（打不贏會死亡重挑戰那一關）
      else spawnWave();
    }
    function spawnWave(){ // 一波波出：本波清完才出下一波，每波4~6隻分散站位（BOSS關只有BOSS一波一隻）
      if(stageSpawned>=stageSpawnCap || waveSpawning || mobsW.some(m=>!m.dead)) return; // 還有活怪絕不重複出波，避免波次被吃掉
      waveSpawning=true; waveNo++;
      const remain=stageSpawnCap-stageSpawned;
      const n=isBossStage(st.stage)?1:Math.min(remain,4+(waveNo%3)); // 第1波5隻、第2波6隻、第3波4隻輪替
      stageSpawned+=n; mobHp=[];
      // 一波怪在玩家前進方向四周分散出現（半徑300~470、彼此角度拉開），玩家邊前進邊打、場景跟著捲
      const baseA=player.heading, spread=isBossStage(st.stage)?0:2.5;
      mobsW=Array.from({length:MOB_N},(_,i)=>{
        const a=baseA+(n<=1?0:(i/(n-1)-.5)*spread)+(Math.random()-.5)*.35;
        const r=isBossStage(st.stage)?360:300+((i*67)%170);
        // BOSS 固定站在場景中間（競技場中央、神龕下方），不隨玩家位置亂跑
        const px=isBossStage(st.stage)?WORLD_W/2:Math.max(80,Math.min(WORLD_W-80,player.x+Math.cos(a)*r));
        const py=isBossStage(st.stage)?860:Math.max(550,Math.min(WORLD_H-80,player.y+Math.sin(a)*r*.82));
        return {x:px,y:py,face:px<player.x?1:-1,dead:i>=n,gone:i>=n,slot:i,boss:isBossStage(st.stage),
          speed:78+((i*23)%38),orbit:118+(i%3)*24}; }); // 各自圍攻站位拉開，不黏一坨；BOSS 站在原地不移動
      waveSpawning=false;
      const wt=dom().wave;
      if(wt) setTxt(wt,isBossStage(st.stage)?"👑 BOSS 單挑":`🌊 第${waveNo}波・本波 ${n} 隻`);
    }
    function refreshMobDom(){ // 選關中背景出新波/進下一關：只更新怪節點，不整頁重繪塔樓（捲動與選中樓層不跳）
      const bossStage=isBossStage(st.stage);
      dom().mobs.forEach(node=>{ const i=+node.dataset.i, mw=mobsW[i]; if(!mw)return;
        node.className="dgMob"+(bossStage?" boss":"")+(mw.dead?" die":"")+(mw.gone?" gone":"");
        node.style.setProperty("--ms",bossStage?2.15:.95+((i*37)%36)/82);
        node.innerHTML=(bossStage?'<em class="dgBossTag">👑 BOSS</em>':"")
          +"<span>"+monsterSvg(st.area+i,Math.floor(i/6))+"</span>"
          +'<div class="dgMobHp"><i style="transform:scaleX('+(mobHp[i]==null?1:Math.max(0,mobHp[i]/(stageMonHp(st.stage)*4)))+')"></i></div>';
      });
      if(domCache) domCache.mobSpans=domCache.mobs.map(n=>n.querySelector("span"));
      paintHudGain();
    }
    function scheduleNextWave(delay){ // 下一波只排一次：同波多隻同時死亡也不能重複排程吃掉後面的波
      if(wavePending || quotaAdvancing || deadUntil) return;
      if(stageVisualKills>=stageSpawnCap || mobsW.some(m=>!m.dead)) return;
      if(stageVisualKills<stageSpawned) stageSpawned=stageVisualKills; // 畫面已無活怪但計數對不上時自我修復，補出剩下的怪
      wavePending=true;
      const epoch=waveEpoch;
      spawnFx(`🌊 第${waveNo+1}波來了！`,"dgSkillTxt",50,16);
      later(()=>{ if(epoch!==waveEpoch) return; wavePending=false;
        if(alive && !deadUntil && !mobsW.some(m=>!m.dead)){ spawnWave(); // 其他介面也持續戰鬥：照常出下一波
          if(stagePick) refreshMobDom(); else if(tab==="battle") render(); else paintHudGain(); } }, delay==null?650:delay);
    }
    function ensureWorld(){
      if(mobsW.length!==MOB_N || capStage!==st.stage) resetMobField();
    }
    // 本關需求殺完：前往下一關挑戰；下一關打不贏會死亡、從那一關重新挑戰
    async function quotaDone(){
      // 選關背景戰鬥不暫停：打完照常進下一關（傳送動畫延後到關閉選關才播，不蓋住選關畫面）
      if(quotaAdvancing) return; // 其他介面持續戰鬥：打完照常進下一關
      quotaAdvancing=true; manualStageAt=Date.now(); // 真實打完進關：結算的防估算拉回不要誤傷這一關
      const from=st.stage;
      showStageAnim(from,from+1,false); // 動畫照播，但進關立刻寫入，不要等動畫被結算插隊洗掉
      if(alive) await mutate(cur=>{ if(cur.stage!==from) return false;
        if(isBossStage(from) && bossRewardPaidStage!==from){ // BOSS真實打完直接給獎勵（戰鬥結算不再依時間推進）
          const mult=from===areaOf(from).end?300:120;
          cur.gold+=Math.round(monGold(effOf(from))*mult);
          cur.exp=(cur.exp||0)+Math.round(monExp(effOf(from))*mult);
          while(cur.lv<LV_MAX && cur.exp>=expNeed(cur.lv)){ cur.exp-=expNeed(cur.lv); cur.lv++; }
          if(cur.lv>=LV_MAX) cur.exp=0;
          cur.tickets=(cur.tickets|0)+2;
        }
        cur.stage=from+1; cur.stageKills=0; cur.maxStage=Math.max(cur.maxStage||1,cur.stage);
        cur.zone=effOf(cur.stage); cur.area=areaOf(cur.stage).idx; }, null, (stagePick||tab!=="battle")?{soft:true}:undefined);
      ensureWorld(); // 背景已進下一關就直接出新關的怪，其他介面繼續打
      if(stagePick) refreshMobDom(); else if(tab!=="battle") paintHudGain();
      quotaAdvancing=false;
    }
    function screenPos(wx,wy){ // 世界座標→畫面百分比（依鏡頭位置；尺寸用快取，不每擊讀 layout）
      const D=dom(), w=D.sw||400, h=D.sh||660;
      return { x:((wx-camX)*CAM_ZOOM+w/2)/w*100, y:((wy-camY)*CAM_ZOOM+h/2)/h*100 };
    }
    function worldLoop(ts){
      rafId=0;
      if(!alive || tab!=="battle" || document.hidden) { lastFrame=0; return; }
      const D=dom(), stage=D.stage, world=D.world;
      if(!stage||!world){ lastFrame=0; return; }
      if(ts-D.sizeAt>500){ D.sizeAt=ts; D.sw=stage.clientWidth; D.sh=stage.clientHeight; } // 尺寸半秒才量一次，不每幀讀 layout
      // 選關背景戰鬥不暫停：貓照常移動、怪照常靠近與扣血，塔樓只是蓋在上面選關
      const dt=Math.min(.05, lastFrame? (ts-lastFrame)/1000 : .016); lastFrame=ts;
      ensureWorld();
      // 波次看門狗：本波清完但排程遺失（切頁/同時死亡競態）時自動補下一波，不會剩0隻卡住
      if(!deadUntil && stageSpawnCap>0 && stageVisualKills<stageSpawnCap && !mobsW.some(m=>!m.dead)) scheduleNextWave(700);
      if(!deadUntil && loaded && stageSpawnCap===0 && capStage===st.stage && !quotaAdvancing && !stageAnim) quotaDone(); // 已達標卻沒進關（切頁錯過觸發）補進下一關
      // 玩家血條：怪圍上來就扣血、平時慢慢回血；血空死亡，3 秒後滿血復活停在這一關
      { if(!worldLoop._statsAt||ts-worldLoop._statsAt>250){ worldLoop._statsAt=ts; worldLoop._maxHp=statsOf(st).hp; }
        const maxHp=worldLoop._maxHp;
        if(playerHp==null || playerHp>maxHp) playerHp=maxHp;
        const nowMs=Date.now();
        if(deadUntil && nowMs>=deadUntil){ deadUntil=0; playerHp=maxHp;
          const dn=el.querySelector("#dgDead"); if(dn)dn.remove();
          spawnFx(`✨ 復活・重新挑戰 ${st.stage}關 0/${stageQuota(st.stage)}`,"dgSkillTxt",50,16); }
        if(!deadUntil && !stageAnim){
          const nearN=mobsW.filter(m=>!m.dead && Math.hypot(m.x-player.x,m.y-player.y)<190).length;
          if(nearN>0) playerHp-=stageMonDps(st.stage)*dt*(isBossStage(st.stage)?1:Math.min(1.6,.55+nearN*.16)); // BOSS單挑傷害高
          playerHp=Math.min(maxHp, playerHp+maxHp*REGEN*dt);
          if(playerHp<=0){ playerHp=0; deadUntil=nowMs+3000;
            // 死亡：普通關從失敗的這一關重新挑戰；BOSS 打不過退回上一關刷裝備變強再挑戰（最高關卡保留）
            const diedStage=st.stage, retreat=isBossStage(diedStage)&&diedStage>1;
            if(retreat){ st.stage=diedStage-1; st.zone=effOf(st.stage); st.area=areaOf(st.stage).idx;
              manualStageAt=Date.now(); }
            st.stageKills=0; baseStageKills=0; stageVisualKills=0; quotaBlocked=false;
            resetMobField(); if(stagePick) refreshMobDom(); else render();
            spawnFx(retreat?`💀 BOSS太強・退回 ${st.stage}關刷裝備變強再挑戰`
              :`💀 死亡・重新挑戰 ${st.stage}關 0/${stageQuota(st.stage)}`,"dgSkillTxt dead",50,16);
            mutate(cur=>{ if(cur.stage===diedStage){ cur.stage=st.stage; cur.stageKills=0;
              cur.zone=effOf(cur.stage); cur.area=areaOf(cur.stage).idx; }
              else if(cur.stage===st.stage) cur.stageKills=0; }, null, stagePick?{soft:true}:undefined);
          }
        }
        if(ts-(worldLoop._hpAt||0)>100){ worldLoop._hpAt=ts; // 血條 10fps 更新就夠，不每幀寫 DOM
          setBar(D.hpBar,playerHp/maxHp); setBar(D.hudHpBar,playerHp/maxHp);
          setTxt(D.hudHpTxt,`❤️ ${fmt(Math.ceil(playerHp))}/${fmt(maxHp)}`); }
        if(D.cat&&D.cat._dgDead!==!!deadUntil){ D.cat._dgDead=!!deadUntil; D.cat.classList.toggle("dead",!!deadUntil); }
      }
      const reduced=FXC.reduced;
      if(!reduced){
        // 玩家：走向最近的活怪，進攻擊距離就停下打
        let nearest=null, nd=1e9;
        mobsW.forEach(m=>{ if(m.dead)return; const d=Math.hypot(m.x-player.x,m.y-player.y); if(d<nd){nd=d;nearest=m;} });
        // 玩家大範圍移動：朝遠方路標持續前進，怪在附近就靠過去打，戰鬥中邊繞行邊往前漂移
        if(!waypoint || Math.hypot(waypoint.x-player.x,waypoint.y-player.y)<200 || Date.now()-waypointAt>20000) pickWaypoint();
        if(stageAnim){ // 清關：真貓沿水道往上跑進神龕核心，鏡頭跟著捲、傳送門跟場景一起動
          const tx=PORTAL_X, ty=PORTAL_Y+118, dx=tx-player.x, dy=ty-player.y, d=Math.hypot(dx,dy)||1;
          const sp=Math.max(240, d*2.6);
          player.x+=dx/d*Math.min(d,sp*dt); player.y+=dy/d*Math.min(d,sp*dt);
          player.face=dx<-.08?-1:dx>.08?1:player.face; player.moving=true; player.heading=Math.atan2(dy,dx);
        } else if(!deadUntil){
          let vx, vy, speed;
          if(nearest && nd<520){ vx=(nearest.x-player.x)/Math.max(1,nd); vy=(nearest.y-player.y)/Math.max(1,nd); speed=152;
            if(nd<132){ const tx=-vy, ty=vx; // 戰鬥繞行＋沿路標方向漂移，不站原地
              vx=tx*.75+(waypoint.x-player.x)/Math.max(1,Math.hypot(waypoint.x-player.x,waypoint.y-player.y))*.65;
              vy=ty*.75+(waypoint.y-player.y)/Math.max(1,Math.hypot(waypoint.x-player.x,waypoint.y-player.y))*.65; speed=96; }
          } else { const wd=Math.max(1,Math.hypot(waypoint.x-player.x,waypoint.y-player.y));
            vx=(waypoint.x-player.x)/wd; vy=(waypoint.y-player.y)/wd; speed=168; }
          const vl=Math.hypot(vx,vy)||1; vx/=vl; vy/=vl;
          const targetHeading=Math.atan2(vy,vx);
          let dh=targetHeading-player.heading; while(dh>Math.PI)dh-=Math.PI*2; while(dh<-Math.PI)dh+=Math.PI*2;
          player.heading+=dh*Math.min(1,dt*3.2); // 平滑轉向
          player.x=Math.max(70,Math.min(WORLD_W-70,player.x+vx*speed*dt));
          player.y=Math.max(578,Math.min(WORLD_H-70,player.y+vy*speed*dt)); // 神龕/傳送門在上方場景裡，玩家在它下方打
          player.face=vx<-.08?-1:vx>.08?1:player.face; player.moving=true;
        } else player.moving=false;
        // 怪物：向玩家靠近，進圍攻圈後繞著玩家慢慢挪動；BOSS 站在原地即可，不移動、只轉向玩家
        mobsW.forEach((m,i)=>{
          if(m.dead || stageAnim) return; // 傳送中怪停住，不追上來黏住貓
          const dx=player.x-m.x, dy=player.y-m.y, d=Math.hypot(dx,dy)||1;
          if(m.boss || isBossStage(st.stage)){ m.face=dx<0?-1:1; return; }
          if(d>m.orbit){
            const sp=m.speed*dt*(Date.now()<mobSlowUntil?.35:1); // 霜凍爪/地裂震：怪被凍住/震暈移動變慢
            m.x+=dx/d*sp; m.y+=dy/d*sp;
          } else { // 每隻怪有自己的圍攻角度站位，彼此拉開不黏一坨
            const a=(m.slot||i)*(Math.PI*2/6)+waveNo*.55+Math.sin(ts/2600+i)*.16;
            const tx=Math.max(60,Math.min(WORLD_W-60,player.x+Math.cos(a)*m.orbit));
            const ty=Math.max(550,Math.min(WORLD_H-60,player.y+Math.sin(a)*m.orbit*.74));
            m.x+=(tx-m.x)*Math.min(1,dt*1.7); m.y+=(ty-m.y)*Math.min(1,dt*1.7);
          }
          m.face=dx<0?-1:1;
        });
        // 怪與怪互相推開，避免疊成一坨
        for(let i=0;i<mobsW.length;i++) for(let j=i+1;j<mobsW.length;j++){
          const a=mobsW[i],b=mobsW[j]; if(a.dead||b.dead||a.boss||b.boss)continue; // BOSS 站中間不被推開
          let dx=b.x-a.x, dy=b.y-a.y, d=Math.hypot(dx,dy);
          if(d>0&&d<98){ const push=(98-d)/2; dx/=d; dy/=d; a.x-=dx*push; a.y-=dy*push; b.x+=dx*push; b.y+=dy*push; }
        }
      }
      // 鏡頭平滑跟隨玩家＋移動方向前視：玩家維持畫面中心附近，場景跟著移動（無右上角小地圖）
      const sw=D.sw, sh=D.sh;
      const lookX=player.x+Math.cos(player.heading)*26, lookY=player.y+Math.sin(player.heading)*18;
      camX+=(lookX-camX)*Math.min(1,dt*4.2); camY+=(lookY-camY)*Math.min(1,dt*4.2);
      // 鏡頭不超出競技場邊界太多：看得到場景邊框，不會像無限大的世界
      const vw=sw/CAM_ZOOM, vh=sh/CAM_ZOOM; // 拉遠後實際看到的世界範圍
      camX=vw>=WORLD_W+120?WORLD_W/2:Math.max(vw/2-60,Math.min(WORLD_W-vw/2+60,camX));
      camY=vh>=WORLD_H+120?WORLD_H/2:Math.max(vh/2-60,Math.min(WORLD_H-vh/2+60,camY));
      world.style.transform=`translate3d(${Math.round(sw/2-camX*CAM_ZOOM)}px,${Math.round(sh/2-camY*CAM_ZOOM)}px,0) scale(${CAM_ZOOM})`;
      // 遠處地標隱藏不卡：只顯示鏡頭附近的地標（每 180ms 才掃一次，不要每幀掃 DOM 卡點擊）
      if(ts-(worldLoop._decorAt||0)>180){ worldLoop._decorAt=ts;
        D.decor.forEach(node=>{
          const dx=+node.dataset.x-camX, dy=+node.dataset.y-camY;
          const vis=Math.abs(dx)<vw/2+90&&Math.abs(dy)<vh/2+90;
          if((node.style.display!=="none")!==vis) node.style.display=vis?"":"none";
        }); }
      if(D.wave && !isBossStage(st.stage)){ const aliveN=mobsW.filter(m=>!m.dead).length;
        setTxt(D.wave,`🌊 第${Math.max(1,waveNo)}波・剩 ${aliveN} 隻`); }
      const cat=D.cat;
      if(cat){ // 位置全走 transform（GPU 合成），不用 left/top 每幀觸發排版
        let sc=1.2;
        if(stageAnim){ const pr=Math.min(1,(Date.now()-(stageAnim.at||Date.now()))/1900);
          sc=(pr<.55?1:Math.max(.06,1-(pr-.55)/.3*.94))*1.2; // 跑到核心前縮小進傳送門（1.2 補償鏡頭拉遠）
          cat.style.opacity=pr>.82?String(Math.max(0,1-(pr-.82)/.14)):"1"; }
        else if(cat.style.opacity) cat.style.opacity="";
        cat.style.transform=`translate3d(${player.x.toFixed(1)}px,${player.y.toFixed(1)}px,0) translate(-50%,-78%) scale(${sc.toFixed(3)})`;
        const cz=Math.max(2,Math.min(18,10+Math.round((player.y-camY)/40)));
        if(cat._dgZ!==cz){ cat._dgZ=cz; cat.style.zIndex=cz; }
        if(cat._dgWalk!==player.moving){ cat._dgWalk=player.moving; cat.classList.toggle("walking",player.moving); }
        if(cat._dgFace!==player.face){ cat._dgFace=player.face; cat.style.setProperty("--dgface",player.face); } }
      D.mobs.forEach((node,idx)=>{
        const m=mobsW[+node.dataset.i]; if(!m)return;
        node.style.transform=`translate3d(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px,0) translate(-50%,-78%) scale(var(--ms,1))`;
        const mz=Math.max(2,Math.min(18,10+Math.round((m.y-camY)/40)));
        if(node._dgZ!==mz){ node._dgZ=mz; node.style.zIndex=mz; }
        const sp=D.mobSpans[idx];
        if(sp&&sp._dgFace!==m.face){ sp._dgFace=m.face; sp.style.transform=m.face<0?"scaleX(-1)":""; }
      });
      rafId=requestAnimationFrame(worldLoop);
    }
    function startWorldLoop(){ if(!rafId && alive && tab==="battle") rafId=requestAnimationFrame(worldLoop); }
    function doHit(manual){
      if(!alive || tab!=="battle" || document.hidden || deadUntil || stageAnim) return; // 選關背景照常自動攻擊/放技能
      const D=dom(), stage=D.stage, cat=D.cat;
      const mobs=D.mobs;
      if(!stage||!cat||!mobs.length) return;
      const s2=statsOf(st); hitCount++;
      const sk=curSkill(), skLv=skillLvOf(st,sk.k)||1;
      const ult=false, skill = skillCdLeft()<=0; // 冷卻好了下一擊自動施放；手動點也受同一冷卻限制
      if(skill){ skillReadyAt=Date.now()+sk.cd; paintSkillCd(); }
      const crit = Math.random()*100 < s2.crit;
      const base = Math.max(1, Math.round(s2.dps*.85*(.85+Math.random()*.3)*(crit?1+s2.critd/100:1)*(manual?.7:1)));
      cat.classList.remove("lunge","skill","swinging"); void cat.offsetWidth;
      cat.classList.add(skill||ult?"skill":"lunge","swinging");
      later(()=>cat.classList.remove("swinging"),460);
      if(!skill) weaponSfx(crit); // 普攻依裝備武器種類播專屬聲；技能用各招專屬音效
      const wIt=st.equip.weapon;
      const arc=spawnFx("","dgSwingArc"+(skill||ult?" big":crit?" crit":""),50+player.face*7,42);
      if(arc){ arc.style.setProperty("--dgface",player.face);
        arc.style.setProperty("--wgc", ult?"#ff2d55":skill?sk.c:(wIt?RAR[wIt.rar].c:"#ffd24b")); }
      later(()=>{
        if(!alive) return;
        stage.style.setProperty("--skc", ult?"#ff2d55":sk.c);
        ensureWorld();
        const byDist=mobs.slice().sort((a,b)=>{
          const ma=mobsW[+a.dataset.i], mb=mobsW[+b.dataset.i];
          return Math.hypot(ma.x-player.x,ma.y-player.y)-Math.hypot(mb.x-player.x,mb.y-player.y); });
        const near=byDist.filter(m=>{const mw=mobsW[+m.dataset.i];return !mw.dead && Math.hypot(mw.x-player.x,mw.y-player.y)<(ult?560:380);});
        const targets = ult? near : skill? near.slice(0,sk.targets) : near.filter(m=>{const mw=mobsW[+m.dataset.i];return Math.hypot(mw.x-player.x,mw.y-player.y)<210;}).slice(0,2);
        let killedAny=false;
        targets.forEach((m,ti)=>{
          const i=+m.dataset.i, mw=mobsW[i], pos=screenPos(mw.x,mw.y), x=pos.x, y=pos.y;
          let dmg=Math.round(base*(ult?3.2:skill?skillMultOf(sk,skLv):1)*(.7+Math.random()*.7));
          if(skill) dmg=Math.min(dmg, Math.max(1,Math.round(stageMonHp(st.stage)*4*skillCapOf(sk)))); // 技能單招上限，滿血怪不被秒
          if(!skill&&!ult) spawnFx("", "dgSlash"+(crit?" crit":""), x, y); // 技能命中改 Canvas 屬性爆發（skillFxCast 內逐隻）
          spawnFx((crit&&ti===0?"💥":"")+"-"+fmt(dmg), "dgDmg"+(crit&&ti===0?" crit":skill||ult?" skill":""), x+(Math.random()*6-3), y-7-Math.random()*5);
          m.classList.remove("hit"); void m.offsetWidth; m.classList.add("hit");
          mobHp[i]=(mobHp[i]==null?stageMonHp(st.stage)*4:mobHp[i])-dmg*(ult?2:1);
          const f=m.querySelector("i"); if(f)setBar(f,mobHp[i]/(stageMonHp(st.stage)*4));
          if(mobHp[i]<=0 && !mw.dead){ localKills++; stageVisualKills++; pendKills++; killedAny=true; mw.dead=true;
            { const sg=statsOf(st); pendGold+=monGold(st.zone)*(1+sg.gold/100); pendExp+=monExp(st.zone)*(1+sg.exp/100); }
            paintHudGain(); // 擊殺數/金幣/經驗跟真實死亡同步跳
            if(stageVisualKills>=stageSpawnCap && stageSpawnCap>0) quotaDone(); // 真的打完直接下一關，不等估算
            for(let k=0;k<6;k++) spawnFx(["✨","💀","⭐","🪙"][k%4],"dgParticle p"+k,x,y);
            spawnFx("+"+fmtGold(monGold(st.zone)*(isBossStage(st.stage)?120:1))+" 🪙","dgDmg gold",x,y-11);
            m.classList.add("die");
            later(()=>{ // 一波波出：死掉不立刻補怪，本波全清才出下一波；達標就進下一關
              mw.gone=true; m.classList.add("gone");
              if(mobsW.includes(mw)) scheduleNextWave(650); // 多隻同時死也只排一次
            },560);
          }
        });
        if(skill||ult){
          // 技能特效重製：Canvas 粒子引擎，12 招各有專屬編排（skillFxCast）
          skillSfx(sk); // 依屬性專屬音效
          skillFxCast(sk,targets);
          if(sk.fx==="holy"){ const maxHp=statsOf(st).hp;
            playerHp=Math.min(maxHp,(playerHp==null?maxHp:playerHp)+maxHp*.18);
            spawnFx("💚 +"+fmt(Math.round(maxHp*.18)),"dgDmg heal",50,26); }
          if(sk.fx==="frost"||sk.fx==="quake") mobSlowUntil=Date.now()+(sk.fx==="frost"?2600:2000);
          if(sk.fx==="tornado" && !isBossStage(st.stage)) mobsW.forEach(m=>{ if(m.dead||m.boss)return;
            m.x+=(player.x-m.x)*.45; m.y+=(player.y-m.y)*.45; }); // 吸過來絞殺（BOSS 站定不被吸）
          if(sk.fx==="fire"||sk.fx==="poison") targets.forEach(m=>{ // 燃燒/中毒：兩段持續傷害字
            const mw=mobsW[+m.dataset.i];
            [420,900].forEach((ms,ti)=>later(()=>{ if(mw.dead)return; const pp=screenPos(mw.x,mw.y);
              spawnFx((sk.fx==="fire"?"🔥":"☠️")+"-"+fmt(Math.round(base*.15)),"dgDmg skill small",pp.x,pp.y-9); },ms)); });
          const bar=dom().skillCdI.map(i=>i.parentElement).filter(Boolean); bar.forEach(b=>b.classList.add("firing"));
          later(()=>bar.forEach(b=>b.classList.remove("firing")),700);
          stage.classList.remove("shake"); void stage.offsetWidth; stage.classList.add("shake");
          // 爆炸聲已含在各屬性音效裡，不再統一 boom
        }
        if(killedAny) killSfx(ult||skill, skill||ult);
        if(ult){
          const cut=spawnFx(`<span class="dgCutFace">${myFace("happy")}</span><b>${sk.icon} ${sk.n}・肉球奧義！</b>`,"dgCutin",50,13);
          spawnFx("","dgXSlash x1",50,46); spawnFx("","dgXSlash x2",50,46);
          later(()=>{ spawnFx("","dgXSlash x1",50,46); spawnFx("","dgXSlash x2",50,46); },220);
        } else if(skill) spawnFx(sk.icon+" "+sk.n+"！","dgSkillTxt",50,10);
      }, skill||ult?200:150);
    }

    // 其他介面持續戰鬥：切到裝備/外觀/召喚/圖鑑/任務/升級時，貓照常在背景打怪，
    // 擊殺/金幣/經驗/關卡照常推進（標頭即時顯示），回戰鬥頁接著同一波打，不會卡住。
    // 輕量計算（每 850ms 一擊，跟戰鬥頁同節奏），不跑場景動畫、不播音效，操作其他介面不卡。
    function bgBattleTick(){
      if(!alive || tab==="battle" || document.hidden || !loaded || stageAnim) return;
      ensureWorld();
      const now=Date.now(), s2=statsOf(st), maxHp=s2.hp, dt=.85;
      if(playerHp==null || playerHp>maxHp) playerHp=maxHp;
      if(deadUntil){ if(now>=deadUntil){ deadUntil=0; playerHp=maxHp; paintHudGain(); } return; }
      if(stageSpawnCap>0 && stageVisualKills<stageSpawnCap && !mobsW.some(m=>!m.dead)) scheduleNextWave(200);
      if(stageSpawnCap===0 && capStage===st.stage && !quotaAdvancing){ quotaDone(); return; }
      let aliveMobs=mobsW.filter(m=>!m.dead);
      if(aliveMobs.length){
        let nearest=null, nd=1e9;
        aliveMobs.forEach(m=>{ const d=Math.hypot(m.x-player.x,m.y-player.y); if(d<nd){nd=d;nearest=m;} });
        if(nearest && nd>150){ const step=Math.min(nd-130,152*dt);
          player.x=Math.max(70,Math.min(WORLD_W-70,player.x+(nearest.x-player.x)/nd*step));
          player.y=Math.max(578,Math.min(WORLD_H-70,player.y+(nearest.y-player.y)/nd*step));
          player.face=nearest.x<player.x?-1:1; player.heading=Math.atan2(nearest.y-player.y,nearest.x-player.x); }
        aliveMobs.forEach(m=>{ if(m.boss || isBossStage(st.stage)) return; // BOSS 站中間不移動
          const dx=player.x-m.x, dy=player.y-m.y, d=Math.hypot(dx,dy)||1;
          if(d>m.orbit){ const sp=m.speed*dt*(now<mobSlowUntil?.35:1); m.x+=dx/d*sp; m.y+=dy/d*sp; }
          m.face=dx<0?-1:1; });
      }
      // 玩家扣血/回血/死亡：跟戰鬥頁同規則（BOSS 打不過退回上一關）
      const nearN=mobsW.filter(m=>!m.dead && Math.hypot(m.x-player.x,m.y-player.y)<190).length;
      if(nearN>0) playerHp-=stageMonDps(st.stage)*dt*(isBossStage(st.stage)?1:Math.min(1.6,.55+nearN*.16));
      playerHp=Math.min(maxHp, playerHp+maxHp*REGEN*dt);
      if(playerHp<=0){ playerHp=0; deadUntil=now+3000;
        const diedStage=st.stage, retreat=isBossStage(diedStage)&&diedStage>1;
        if(retreat){ st.stage=diedStage-1; st.zone=effOf(st.stage); st.area=areaOf(st.stage).idx; manualStageAt=now; }
        st.stageKills=0; baseStageKills=0; stageVisualKills=0; quotaBlocked=false;
        resetMobField(); paintHudGain();
        mutate(cur=>{ if(cur.stage===diedStage){ cur.stage=st.stage; cur.stageKills=0;
          cur.zone=effOf(cur.stage); cur.area=areaOf(cur.stage).idx; }
          else if(cur.stage===st.stage) cur.stageKills=0; }, null, {soft:true});
        return; }
      // 自動攻擊：傷害/技能冷卻/目標數跟戰鬥頁 doHit 同公式
      aliveMobs=mobsW.filter(m=>!m.dead)
        .sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y));
      if(!aliveMobs.length){ paintHudGain(); return; }
      const sk=curSkill(), skLv=skillLvOf(st,sk.k)||1, skill=skillCdLeft()<=0;
      if(skill) skillReadyAt=now+sk.cd;
      const crit=Math.random()*100<s2.crit;
      const base=Math.max(1,Math.round(s2.dps*.85*(.85+Math.random()*.3)*(crit?1+s2.critd/100:1)));
      const near=aliveMobs.filter(m=>Math.hypot(m.x-player.x,m.y-player.y)<(skill?380:210));
      const targets=skill?near.slice(0,sk.targets):near.slice(0,2);
      let killedAny=false;
      targets.forEach(mw=>{
        const i=mw.slot; let dmg=Math.round(base*(skill?skillMultOf(sk,skLv):1)*(.7+Math.random()*.7));
        if(skill) dmg=Math.min(dmg, Math.max(1,Math.round(stageMonHp(st.stage)*4*skillCapOf(sk)))); // 背景戰鬥同上限
        mobHp[i]=(mobHp[i]==null?stageMonHp(st.stage)*4:mobHp[i])-dmg;
        if(mobHp[i]<=0 && !mw.dead){ localKills++; stageVisualKills++; pendKills++; killedAny=true;
          mw.dead=true; mw.gone=true;
          const sg=statsOf(st); pendGold+=monGold(st.zone)*(1+sg.gold/100); pendExp+=monExp(st.zone)*(1+sg.exp/100);
          if(stageVisualKills>=stageSpawnCap && stageSpawnCap>0) quotaDone(); // 真的打完直接下一關
          else if(!mobsW.some(m=>!m.dead)) scheduleNextWave(300); }
      });
      if(skill){
        if(sk.fx==="holy") playerHp=Math.min(maxHp,playerHp+maxHp*.18);
        if(sk.fx==="frost"||sk.fx==="quake") mobSlowUntil=now+(sk.fx==="frost"?2600:2000);
        if(sk.fx==="tornado" && !isBossStage(st.stage)) mobsW.forEach(m=>{ if(m.dead||m.boss)return;
          m.x+=(player.x-m.x)*.45; m.y+=(player.y-m.y)*.45; });
      }
      if(killedAny || targets.length) paintHudGain(); // 其他介面數字即時跳
    }

    // 前往下一關／切換關卡動畫：不要橫幅——神龕胸口核心開啟，貓沿水道往上跑進核心、閃光後落回新關卡
    function showStageAnim(from,to,manual){
      if(!alive || from===to) return;
      if(stagePick){ pendingStageAnim={from,to,manual:!!manual}; return; } // 傳送動畫延後到關閉選關才播，不蓋住選關畫面
      if(tab!=="battle"){ player.x=WORLD_W/2; player.y=WORLD_H-340; player.heading=-Math.PI/2; waypoint=null;
        camX=player.x; camY=player.y; return; } // 其他介面不播動畫、不停戰鬥
      lastAnimStage=Math.max(lastAnimStage,to);
      stageAnim={from,to,manual:!!manual,at:Date.now()};
      if(tab==="battle") render();
      later(()=>{ stageAnim=null;
        player.x=WORLD_W/2; player.y=WORLD_H-340; player.heading=-Math.PI/2; waypoint=null; // 新關卡從水道下方重新往上推進
        camX=player.x; camY=player.y;
        if(alive&&tab==="battle") render(); }, manual?2100:1900);
      try{ // 傳送門：深層空氣擾動＋石質共振，不用電子上升音
        dgN({kind:"pink",dur:1.25,vol:.30,bp:300,bpTo:980,q:.85,lp:3600,attack:.42});
        dgN({kind:"brown",dur:1.35,vol:.34,lp:420,lpTo:95,attack:.35});
        dgMetal(262,.16,.55,1.6); dgThump(.34,1.05,62); }catch(e){}
    }
    function stageAnimHtml(){ // 光圈/光束/火花在世界座標的神龕核心上（sceneWorldHtml），這裡只剩全屏閃光
      if(!stageAnim) return "";
      return `<div class="dgPortalAnim" aria-hidden="true"><div class="dgPortalFlash"></div></div>`;
    }
    // 塔樓選關介面：點狩獵頁關卡牌開啟；左右箭頭切區、點塔樓樓層選關、基礎/BOSS獎勵、關卡移動前往、最高關卡一鍵跳
    function stagePickHtml(){
      const maxSt=ownCap(); // 單人：未解鎖不能去高關，上限是自己最高關卡
      const areaIdx = pickArea || areaOf(st.stage).idx;
      const a = areaOf(areaIdx<=AREAS.length ? AREAS[areaIdx-1][1] : 721+(areaIdx-11)*150);
      const sel = pickStage || st.stage;
      const inArea = sel>=a.start && sel<=a.end;
      const eff=effOf(sel), boss=isBossStage(sel), areaEnd=sel===a.end;
      const floors=[]; for(let f=a.end; f>=a.start; f--) floors.push(f);
      const diff = sel<=maxSt-40 ? ["簡單","#57d977"] : sel<=maxSt ? ["普通","#ffd166"] : ["困難","#ff6b6b"];
      return `<div class="dgTowerMask" id="dgTowerMask"><div class="dgTower">
        <div class="dgTowerSign">
          <button class="dgTowerArrow" data-pickarea="-1" ${areaIdx<=1?"disabled":""} aria-label="上一區">‹</button>
          <div><b>${a.idx}.${esc(a.name)}</b><small>${a.start}~${a.end}</small><em style="color:${diff[1]}">${diff[0]}</em></div>
          <button class="dgTowerArrow" data-pickarea="1" ${a.start>maxSt?"disabled":""} aria-label="下一區">›</button>
          <button class="dgTowerClose" data-closestage aria-label="關閉">✕</button>
        </div>
        <div class="dgTowerScroll" id="dgTowerScroll"><div class="dgTowerCol">
          ${floors.map(f=>{ const locked=f>maxSt, cur=f===st.stage, on=f===sel;
            return `<button class="dgFloor${on?" on":""}${cur?" cur":""}${locked?" locked":""}" data-pickstage="${f}" ${locked?"disabled":""}>
              <span class="dgFloorMon">${monsterSvg(a.idx+f, f)}</span>
              ${isBossStage(f)?'<i class="dgFloorBoss">BOSS</i>':""}
              ${cur?'<i class="dgFloorHere">▼ 目前</i>':""}
              <b>${f}</b>${locked?'<small>🔒</small>':""}</button>`; }).join("")}
        </div></div>
        <div class="dgTowerInfo">
          <div class="dgTowerReward"><small>基礎獎勵（每隻）・過關擊殺 0/${stageQuota(sel)}</small>
            <span>🪙 ${fmtGold(monGold(eff))}</span><span>⭐ ${fmt(monExp(eff))}</span><span>🎒 裝備</span></div>
          <div class="dgTowerReward boss"><small>BOSS 通關獎勵${boss?"":"（每10關）"}</small>
            <span>🪙 ${fmtGold(monGold(effOf(Math.max(sel,Math.ceil(sel/10)*10)))*(areaEnd?300:120))}</span>
            <span>⭐ ${fmt(monExp(effOf(Math.max(sel,Math.ceil(sel/10)*10)))*(areaEnd?300:120))}</span></div>
        </div>
        <div class="dgTowerDiff">${boss?`👑 BOSS單挑・血量 ${fmt(stageMonHp(sel))}・傷害 ${fmt(Math.round(stageMonDps(sel)))}/秒`:`👹 怪物血量 ${fmt(monHp(eff))}・傷害 ${fmt(Math.round(monDps(eff)))}/秒`}・建議 Lv.${stageLvReq(sel)}・過關擊殺 0/${stageQuota(sel)}</div>
        <div class="dgTowerMons"><small>出現怪物</small>${boss?`<span class="boss">${monsterSvg(a.idx+3, 1)}<i>BOSS</i></span><em>只有BOSS一隻</em>`:[0,1,2].map(i=>`<span>${monsterSvg(a.idx+i, i)}</span>`).join("")}</div>
        <div class="dgTowerFoot">
          <button class="dgTowerGo" data-gostage ${!inArea||sel===st.stage||sel>maxSt?"disabled":""}>${sel===st.stage?"目前在這一關":sel>maxSt?"🔒 還沒解鎖到 "+sel+" 關":"關卡移動 → "+sel+"關"}</button>
          <button class="dgTowerMax" data-gomax ${st.stage>=maxSt?"disabled":""}>📍<small>最高關卡 ${maxSt}</small></button>
        </div>
      </div></div>`;
    }
    function render(){
      if(!alive) return;
      domCache=null; // 整頁重繪後舊節點失效，dom() 會重新快取
      if(stagePick && !towerCenterNext){ const oldSc=el.querySelector("#dgTowerScroll");
        if(oldSc) towerScrollTop=oldSc.scrollTop; } // 重繪前記住塔樓捲動，選樓層/背景更新都不跳
      const keepScroll = tab!=="battle" && tab===lastRenderTab ? window.scrollY : 0;
      lastRenderTab=tab;
      const s=statsOf(st), ks=killSeconds(st);
      const expPct = st.lv<LV_MAX ? Math.min(100,(st.exp||0)/expNeed(st.lv)*100) : 100;
      let body="";
      if(tab==="battle"){
        ensureWorld();
        const bossStage=isBossStage(st.stage);
        const mobs=mobsW.map((mw,i)=>{ const sc=bossStage?2.15:.95+((i*37)%36)/82;
          return `<div class="dgMob${bossStage?" boss":""}${mw.dead?" die":""}${mw.gone?" gone":""}" data-i="${i}" style="transform:translate3d(${mw.x}px,${mw.y}px,0) translate(-50%,-78%) scale(${sc});--ms:${sc};animation-delay:${(i%7)*.18}s">${bossStage?`<em class="dgBossTag">👑 BOSS</em>`:""}<span>${monsterSvg(st.area+i, Math.floor(i/6))}</span><div class="dgMobHp"><i style="transform:scaleX(${mobHp[i]==null?1:Math.max(0,mobHp[i]/(stageMonHp(st.stage)*4))})"></i></div></div>`; }).join("");
        const decor=Array.from({length:30},(_,i)=>{ // 地標散布整個競技場（數量減半保流暢，場景本身已有水紋碎石），移動時場景跟著捲（遠處由鏡頭邏輯隱藏）
          const hx=Math.sin(i*127.1+st.area*311.7)*43758.5453, hy=Math.sin(i*269.5+st.area*183.3)*28001.8384;
          const x=150+(hx-Math.floor(hx))*(WORLD_W-300);
          const y=560+(hy-Math.floor(hy))*(WORLD_H-720); // 地標在神龕下方地面，不疊到傳送門場景上
          const kind=i%5, sz=30+((i*29)%42);
          const art=areaDecorArt(st.area,kind); // 地標依區換風格
          const near=Math.abs(x-camX)<420&&Math.abs(y-camY)<650;
          return `<div class="dgDecor" data-x="${Math.round(x)}" data-y="${Math.round(y)}" style="left:${Math.round(x)}px;top:${Math.round(y)}px;width:${sz}px;z-index:${Math.max(1,Math.min(17,5+Math.round((y-camY)/40)))}${near?"":";display:none"}">${art}</div>`; }).join("");
        body = `<div class="dgStage full${stageAnim?" portalGo":""}" id="dgStage">
          <div class="dgWorld" id="dgWorld" style="width:${WORLD_W}px;height:${WORLD_H}px">${sceneWorldHtml()}${decor}${mobs}
            <div class="dgFighter dgCatEl center" id="dgCatEl" style="transform:translate3d(${player.x}px,${player.y}px,0) translate(-50%,-78%) scale(1.2);--dgface:${player.face}"><div class="dgCatRig"><span class="dgCatSprite">${myFace()}</span>${weaponHtml()}</div><div class="dgPlayerHp" id="dgPlayerHp"><i style="transform:scaleX(${playerHp==null?1:Math.max(0,playerHp/s.hp)})"></i></div><small>${esc(myName())}・Lv.${st.lv}</small>${st.equip.weapon?`<em class="dgWeaponTag${st.equip.weapon.rar===4?" mythic":""}" style="color:${RAR[st.equip.weapon.rar].c}">🗡️ ${esc(itemName(st.equip.weapon))} Lv.${st.equip.weapon.ilvl}</em>`:""}</div>
          </div>
          <div class="dgHudTop">
            <div class="dgHudMe"><button type="button" class="dgHudFace frame-${avatarFrameOf(st).k}" data-frame-icon="${avatarFrameOf(st).icon}" data-profile-open aria-label="個人資訊">${myFace()}</button>
              <div><b>${esc(myName())}</b><span class="dgHudTitle" style="--pc:${profileTitleOf(st).c}">[${esc(profileTitleOf(st).n)}]</span><small id="dgHudExpTxt"><span>Lv.${dispLvExp().lv}</span>${expLinesHtml(dispLvExp().lv,dispLvExp().exp)}</small>
              <div class="dgHudExp"><i id="dgHudExpBar" style="transform:scaleX(${dispLvExp().lv<LV_MAX?Math.min(1,dispLvExp().exp/expNeed(dispLvExp().lv)):1})"></i></div>
              <div class="dgHudPower">⚔️ 戰力 <b data-rt="powernum">${fmt(s.power)}</b></div>
              <div class="dgHudHp" id="dgHudHp"><i style="transform:scaleX(${playerHp==null?1:Math.max(0,playerHp/s.hp)})"></i></div>
              <small id="dgHudHpTxt">❤️ ${fmt(playerHp==null?s.hp:Math.ceil(playerHp))}/${fmt(s.hp)}</small></div></div>
            <div class="dgHudCurr"><span id="dgHudGold">🪙 ${Math.floor(st.gold+pendGold).toLocaleString("zh-TW")}</span><span data-rt="inv">🎒 ${st.inv.length}/${INV_MAX}</span><span data-rt="tickets">🎟️ ${fmt(st.tickets)}</span></div>
          </div>
          <button type="button" class="dgStagePillC dgStageBtn" data-openstage aria-label="查看關卡"><span id="dgStagePillTxt">⚔️ 第${areaOf(st.stage).idx}區 ${esc(areaOf(st.stage).name)}・${st.stage}關${isBossStage(st.stage)?" 👹BOSS":""} </span><span class="dgStageBtnHint">🗼 查看關卡</span><span class="dgStageKill" id="dgStageKillTxt">👹 ${realStageKills()}/${stageQuota(st.stage)}</span></button>
          <div class="dgWaveTxt" id="dgWaveTxt">${isBossStage(st.stage)?"👑 BOSS 單挑":`🌊 第${Math.max(1,waveNo)}波・剩 ${mobsW.filter(m=>!m.dead).length} 隻`}</div>
          ${deadUntil?`<div id="dgDead" class="dgDead">💀 死亡・重新挑戰 ${st.stage}關 0/${stageQuota(st.stage)}</div>`:""}
          <div class="dgFx" id="dgFx"></div>
          ${stagePick?stagePickHtml():""}${profileOpen?profileHtml():""}${lastReport?reportHtml(lastReport):""}${stageAnimHtml()}
          <div class="dgSkillBar hex"><button class="dgSkillSlot" data-skill="0" style="--skc:${curSkill().c}" aria-label="${curSkill().n}"><span>${curSkill().icon}</span><i></i><em class="dgCdTxt"></em></button></div>
          <div class="dgAutoRow"><button type="button" class="dgSkillBtn" data-skill="0" aria-label="施放${curSkill().n}">${curSkill().icon} ${curSkill().n}</button></div>
        </div>
`;
      } else if(tab==="equip"){
        let inv = st.inv.slice();
        if(equipFilter!=="all") inv=inv.filter(it=>it.slot===equipFilter);
        if(equipStronger) inv=inv.filter(it=>{ const cur=st.equip[it.slot]; return !cur||itemPower(it)>itemPower(cur); });
        inv.sort((a,b)=> equipSort==="ilvl"? b.ilvl-a.ilvl||itemPower(b)-itemPower(a)
          : equipSort==="rar"? b.rar-a.rar||itemPower(b)-itemPower(a)
          : itemPower(b)-itemPower(a));
        const strongerN=st.inv.filter(it=>{ const cur=st.equip[it.slot]; return !cur||itemPower(it)>itemPower(cur); }).length;
        const weakerItems=st.inv.filter(it=>{ const cur=st.equip[it.slot]; return cur&&itemPower(it)<itemPower(cur); });
        const weakerGold=weakerItems.reduce((sum,it)=>sum+salvageGold(it),0);
        body = `<div class="dgEquipTop">
            <div><small>總戰力</small><b data-rt="power">⚔️ ${fmt(s.power)}</b></div>
            <div><small>金幣</small><b data-rt="gold">🪙 ${fmtGold(st.gold)}</b></div>
            <div><small>背包</small><b data-rt="inv">🎒 ${st.inv.length}/${INV_MAX}</b></div>
          </div>
          <div class="dgEquipActions"><button id="dgBest" class="primary">✨ 一鍵穿最強${strongerN?`（${strongerN}）`:""}</button>
            <label class="dgAutoLab">自動分解<select id="dgAuto">
              <option value="-1" ${st.autoSalvage<0?"selected":""}>關閉</option>
              ${[0,1,2,3].map(i=>`<option value="${i}" ${st.autoSalvage===i?"selected":""}>${RAR[i].n}以下</option>`).join("")}
            </select></label>
            <button id="dgSalvageWeak" class="dgSalvageWeak" ${weakerItems.length?"":"disabled"}>🧹 一鍵分解弱裝${weakerItems.length?`（${weakerItems.length} 件・+${fmtGold(weakerGold)} 金）`:"（沒有弱裝）"}</button></div>
          <h4 class="dgH">🐾 ${esc(myName())} 身上穿的</h4>
          <div class="dgWornGrid">${SLOTS.map(sl=>{ const it=st.equip[sl.k];
            return `<button class="dgWorn ${it?"rar"+it.rar:""} ${equipFilter===sl.k?"on":""}" data-slotfilter="${sl.k}" style="--dgc:${it?RAR[it.rar].c:"#453355"}">
              ${it?itemIconHtml(it,"dgWornIcon"):`<span class="dgWornIcon">${sl.icon}</span>`}<small>${sl.n}</small>
              ${it?`<b style="color:${RAR[it.rar].c}">${esc(itemName(it))}</b><em>Lv.${it.ilvl}${enhOf(it)?` +${enhOf(it)}`:""}</em><em>戰力 ${fmt(itemPower(it))}</em>`
                  :`<b class="dgWornEmpty">還沒裝備</b><em>去背包挑一件</em>`}</button>`; }).join("")}</div>
          ${equipFilter!=="all"&&st.equip[equipFilter]?`<h4 class="dgH">目前穿著</h4>${itemHtml(st.equip[equipFilter],{actions:true})}`:""}
          ${equipFilter!=="weapon"&&st.equip.weapon?`<h4 class="dgH">🗡️ 目前武器</h4>${itemHtml(st.equip.weapon,{actions:true})}`:""}
          <h4 class="dgH">🎒 背包</h4>
          <div class="dgFilterRow">
            <button data-slotfilter="all" class="${equipFilter==="all"?"on":""}">全部 ${st.inv.length}</button>
            ${SLOTS.map(sl=>`<button data-slotfilter="${sl.k}" class="${equipFilter===sl.k?"on":""}">${sl.icon} ${sl.n}</button>`).join("")}
          </div>
          <div class="dgSortRow">
            <label>排序 <select id="dgSort">
              <option value="power" ${equipSort==="power"?"selected":""}>戰力高到低</option>
              <option value="ilvl" ${equipSort==="ilvl"?"selected":""}>裝備等級高到低</option>
              <option value="rar" ${equipSort==="rar"?"selected":""}>稀有度高到低</option>
            </select></label>
            <button id="dgStronger" class="${equipStronger?"on":""}">▲ 只看比身上強</button>
          </div>
          <p class="dgHint dgEquipCount">顯示 ${inv.length} 件${equipFilter!=="all"?"（"+SLOT_BY[equipFilter].n+"）":""}</p>
          ${inv.length?`<div class="dgInvGrid">${inv.map(it=>itemHtml(it,{actions:true,equip:true,salvage:true,compact:true})).join("")}</div>`
            :`<p class="dgHint">${st.inv.length?"這個篩選下沒有裝備，換個部位看看 🐾":"背包空空的，回去放置打怪就會掉裝備 🗡️"}</p>`}`;
      } else if(tab==="summon"){
        const freeToday = st.summonDay!==dayKey();
        const gradeC={B:"#5aa9e6",A:"#c77dff",S:"#ffb020"};
        body = `<div class="dgSummon">
          <div class="dgSummonSign"><b>✨ 技能召喚</b><small>召喚多樣技能，制定全新戰略！</small></div>
          <div class="dgSummonTop"><span data-rt="ticketsfull">🎟️ 召喚券 <b>${fmt(st.tickets)}</b></span>
            <span>保底 <b>${st.summonPity}/100</b>・必出 S</span></div>
          <p class="dgHint">S 3%・A 17%・B 80%・100 抽保底 S<br>
            重複給碎片，集滿合成升級<br>
            召喚券：擊殺 150 隻 1 張・BOSS 2 張・任務・每日免費 1 抽</p>
          <div class="dgSummonBtns">
            <button class="dgSummonBtn" data-summon="1" ${st.tickets<1?"disabled":""}>單抽<small>🎟️ 1 張</small></button>
            <button class="dgSummonBtn ten" data-summon="10" ${st.tickets<10?"disabled":""}>10 抽<small>🎟️ 10 張</small></button>
            <button class="dgSummonBtn free" data-summon="free" ${freeToday?"":"disabled"}>每日免費<small>${freeToday?"今天可抽":"明天再來"}</small></button>
          </div>
          ${summonResult?`<div class="dgSummonResult"><h4>🎉 召喚結果</h4><div class="dgSummonGrid">
            ${summonResult.map(r=>{const sk=SKILL_BY[r.k];return `<div class="dgSkillCard g${sk.g}" style="--skc:${sk.c}">
              <i>${sk.g}</i><span>${sk.icon}</span><b>${sk.n}</b><small>${r.isNew?"NEW! Lv.1":"🧩 碎片 +1（"+r.frag+"/"+r.cost+"）"}</small></div>`;}).join("")}
            </div><button class="dgWoodBtn" data-closesummon>確認</button></div>`:""}
          <h4 class="dgH">🎒 我的技能</h4>
          ${SKILL_POOL.map(sk=>{ const lv=skillLvOf(st,sk.k), eq=st.skillEq===sk.k,
              frag=skillFragOf(st,sk.k), cost=skillSynthCost(lv);
            return `<div class="dgSkillRow${lv?"":" locked"}" style="--skc:${sk.c}">
              <span class="dgSkillHex">${sk.icon}<i style="background:${gradeC[sk.g]}">${sk.g}</i></span>
              <div><b>${sk.n}${lv?` Lv.${lv}`:""}</b><small>${sk.desc}・CD ${(sk.cd/1000).toFixed(1)} 秒・傷害 x${skillMultOf(sk,lv||1).toFixed(2)}${lv?`<br>🧩 碎片 ${frag}${lv>=10?"（已滿級）":"／合成需要 "+cost}`:""}</small></div>
              ${lv?`<span class="dgSkillBtns">
                <button data-equipskill="${sk.k}" ${eq?"disabled":""}>${eq?"使用中":"裝備"}</button>
                <button class="synth" data-synthskill="${sk.k}" ${lv>=10||frag<cost?"disabled":""}>${lv>=10?"已滿級":"🧩 合成 Lv."+(lv+1)}</button>
              </span>`:`<em>未擁有</em>`}
            </div>`; }).join("")}
        </div>`;
      } else if(tab==="skin"){
        const sk=weaponSkinOf(st), eq=st.equip.weapon;
        body=`<div class="dgSkin">
          <div class="dgSkinSign"><b>🎨 武器外觀</b></div>
          <div class="dgSkinPreview">
            <div class="dgSkinStage"><span class="dgSkinCat">${myFace()}</span>
              <span class="dgSkinWeapon${eq&&eq.rar===4&&sk.theme==="original"?" mythic":""}" style="--wgc:${skinGlow(eq)}">${weaponSvg(eq)}</span></div>
            <div class="dgSkinInfo"><small>目前外觀</small><b>${esc(skinName())}</b>
              <p>${eq?`裝備武器：<span class="${eq.rar===4?"dgMythicTxt":""}" style="color:${RAR[eq.rar].c};font-weight:900">${esc(itemName(eq))}</span> Lv.${eq.ilvl}${enhOf(eq)?`・強化 +${enhOf(eq)}`:""}`
                :"還沒裝備武器"}</p>
              <button class="dgSkinReset" data-skinreset ${eq?"":"disabled"}>↩️ 恢復原本外觀</button></div>
          </div>
          <h4 class="dgH">✨ 裝備武器光效</h4>
          <div class="dgSkinThemes">
            ${WEAPON_THEMES.map(t=>`<button class="dgSkinTheme${sk.theme===t.k?" on":""}" data-skintheme="${t.k}" ${eq?"":"disabled"}>
              <span class="dgSkinThemeArt">${eq?weaponSvg(eq,{theme:t.k}):""}</span>
              <i style="background:${t.glow||(eq?RAR[eq.rar].c:"#cfd3d8")}"></i><b>${t.n}</b>
              ${sk.theme===t.k?'<em>使用中</em>':""}</button>`).join("")}
          </div>
          <h4 class="dgH">👑 限定外觀</h4>
          <div class="dgSkinLimiteds">
            ${LIMITED_SKINS.map(t=>{ const isDagger=eq&&itemKind(eq)===t.weaponKind, on=sk.theme===t.k&&isDagger;
              const fake={slot:"weapon",rar:4,ilvl:60,kind:t.weaponKind,base:1,aff:[],id:"skinpreview"};
              return `<button class="dgSkinLimited${on?" on":""}" data-skinlimited="${t.k}" ${isDagger&&!on?"":"disabled"}>
                <span class="dgSkinLimitedArt">${weaponSvg(isDagger?eq:fake,{theme:t.k})}</span>
                <span class="dgSkinLimitedInfo"><b>👑 ${t.n}</b>
                <small>${SLOT_BY.weapon.names[t.weaponKind]}限定・${t.desc}</small>
                <em>${on?"使用中":isDagger?"套用限定外觀":"需裝備"+SLOT_BY.weapon.names[t.weaponKind]}</em></span>
              </button>`; }).join("")}
          </div>
          <p class="dgHint">限定外觀只有裝備該武器時顯示，換其他武器自動恢復原本外觀，換回來再顯示。</p>
        </div>`;
      } else if(tab==="task"){
        const questSection=(title,scope,tasks,resetTxt)=>`
          <div class="dgPanel" style="margin-top:10px"><h4 class="dgH">${title}</h4>
          ${resetTxt?`<p class="dgHint">${resetTxt}</p>`:""}
          ${tasks.map(t=>{ const cur=questProgress(st,scope,t), done=cur>=t.goal,
              claimed=!!(st.quest[scope]&&st.quest[scope].claimed&&st.quest[scope].claimed[t.k]);
            return `<div class="dgTask"><div><b>${esc(t.n)}</b>
              <small>${fmt(Math.min(cur,t.goal))}／${fmt(t.goal)}・獎勵 ${t.gold?fmtGold(t.gold)+" 金":""}${t.gold&&t.tickets?"＋":""}${t.tickets?t.tickets+" 召喚券":""}</small>
              <div class="dgBar2"><i style="width:${Math.min(100,cur/t.goal*100)}%"></i></div></div>
              <button data-quest="${scope}:${t.k}" ${done&&!claimed?"":"disabled"}>${claimed?"已領取":done?"領取":"未完成"}</button></div>`; }).join("")}
          </div>`;
        body = questSection("📅 每日任務","day",DAILY_TASKS,"")
          + questSection("🗓️ 每週任務","week",WEEKLY_TASKS,"每週一台灣時間 00:00 重置，獎勵更豐厚。");
      } else if(tab==="dex"){
        if(dexFilter==="mon") dexFilter="all"; // 怪物圖鑑已移除
        const skillOwned=SKILL_POOL.filter(sk=>skillLvOf(st,sk.k)>0).length;
        const equipCards=SLOTS.map(sl=>sl.names.map((n,tier)=>RAR.map((rr,rar)=>({sl,n,tier,rar,
          on:!!(((st.dex&&st.dex.equip?st.dex.equip[sl.k+":"+tier]:0)|0)&(1<<rar))})))).flat(2);
        const equipOwned=equipCards.filter(c=>c.on).length;
        const areaCards=AREAS.map((a,i)=>({idx:i+1,name:a[0],start:i?AREAS[i-1][1]+1:1,end:a[1]}));
        const areaOwned=areaCards.filter(a=>(st.maxStage||st.stage)>=a.start).length;
        const total=SKILL_POOL.length+equipCards.length+areaCards.length;
        const got=skillOwned+equipOwned+areaOwned;
        const dexBtn=(k,n)=>`<button data-dexfilter="${k}" class="${dexFilter===k?"on":""}">${n}</button>`;
        const gradeC={B:"#5aa9e6",A:"#c77dff",S:"#ffb020"};
        body=`<div class="dgDex">
          <div class="dgDexSign"><b>📖 喵喵圖鑑</b><small>收集 ${got}／${total}・${Math.round(got/total*100)}%</small>
            <div class="dgDexBar"><i style="width:${got/total*100}%"></i></div></div>
          <div class="dgDexFilter">${dexBtn("all","全部")}${dexBtn("skill",`✨ 技能 ${skillOwned}/${SKILL_POOL.length}`)}${dexBtn("equip",`🎒 裝備 ${equipOwned}/${equipCards.length}`)}${dexBtn("area",`🗼 區域 ${areaOwned}/${areaCards.length}`)}</div>
          ${dexFilter==="all"||dexFilter==="skill"?`<h4 class="dgH">✨ 技能圖鑑</h4><div class="dgDexGrid">
            ${SKILL_POOL.map(sk=>{const lv=skillLvOf(st,sk.k);return `<div class="dgDexCard skill${lv?"":" locked"}" style="--skc:${sk.c}">
              <i style="background:${gradeC[sk.g]}">${sk.g}</i><span class="dgDexIcon">${lv?sk.icon:"❔"}</span>
              <b>${lv?sk.n:"？？？"}</b><small>${lv?`Lv.${lv}・🧩碎片 ${skillFragOf(st,sk.k)}・${sk.desc}`:"技能召喚抽到解鎖"}</small></div>`;}).join("")}</div>`:""}
          ${dexFilter==="all"||dexFilter==="equip"?`<h4 class="dgH">🎒 裝備圖鑑</h4>
            <p class="dgHint">${RAR.map((r,i)=>`<span class="${i===4?"dgMythicTxt":""}" style="color:${r.c};font-weight:900">■ ${r.n}</span>`).join("　")}</p>
            <div class="dgDexGrid">${equipCards.map(c=>{const on=c.on;
              const fake={slot:c.sl.k,rar:c.rar,ilvl:Math.max(1,c.tier*12),kind:c.tier,base:1,aff:[],id:"dex"};
              return `<div class="dgDexCard equip rar${c.rar}${on?"":" locked"}" style="--dgc:${on?RAR[c.rar].c:"#8a7a68"}">
              ${on?itemIconHtml(fake,"dgDexWeapon"):`<span class="dgDexIcon">❔</span>`}
              <b>${on?(PREFIX[c.rar]?PREFIX[c.rar]+"・":"")+c.n:"？？？"}</b><small>${c.sl.n}・<span class="${on&&c.rar===4?"dgMythicTxt":""}" style="color:${on?RAR[c.rar].c:"#8a7a68"};font-weight:900">${RAR[c.rar].n}</span>${on?"":"・還沒撿過"}</small></div>`;}).join("")}</div>`:""}
          ${dexFilter==="all"||dexFilter==="area"?`<h4 class="dgH">🗼 區域圖鑑</h4><div class="dgDexAreas">
            ${areaCards.map(a=>{const on=(st.maxStage||st.stage)>=a.start, cur=areaOf(st.stage).idx===a.idx;
              return `<div class="dgDexArea${on?"":" locked"}${cur?" cur":""}">
              <span class="dgDexMon">${monsterSvg(a.idx, a.idx%3)}</span>
              <div><b>第${a.idx}區 ${on?a.name:"？？？"}${cur?"・目前":""}</b>
              <small>${a.start}～${a.end} 關${on?"":"・打到 "+a.start+" 關解鎖"}</small></div>
              <em>${on?"已抵達":"🔒"}</em></div>`;}).join("")}</div>`:""}
        </div>`;
      } else if(tab==="more"){
        // 訓練階段：預設停在目前可練的最高階段，可用左右箭頭回看已解鎖階段
        let curStage=1; TRAIN_STAGES.forEach((sg,i)=>{ if(trainUnlocked(st,i+1)) curStage=i+1; });
        if(!trainStageView || !trainUnlocked(st,trainStageView)) trainStageView=curStage;
        const tStage=trainStageView, sg=TRAIN_STAGES[tStage-1], tb=trainBonus(st);
        const trainRows=Object.entries(sg.stats).map(([k,total])=>{
          const meta=TRAIN_STATS[k], cur=trainLv(st,tStage,k), plan=trainBuyPlan(st,tStage,k,trainMult);
          const bonus=total*cur/sg.cap, bonusTxt=meta.pct? (Math.round(bonus*10)/10)+"%" : fmt(Math.round(bonus));
          const maxed=cur>=sg.cap;
          return `<div class="dgTrainRow">
            <span class="dgTrainIcon">${meta.icon}</span>
            <div class="dgTrainMain"><div class="dgTrainTop"><b>${meta.n}</b><em>${bonusTxt}</em></div>
              <small>${fmt(cur)}/${fmt(sg.cap)}</small>
              <div class="dgTrainBar"><i style="width:${cur/sg.cap*100}%"></i></div></div>
            <button class="dgTrainBtn" data-train="${k}" ${maxed||!plan.n?"disabled":""}>${maxed?"MAX":`🪙 ${fmtGold(plan.cost)}<small>+${plan.n} 級</small>`}</button>
          </div>`; }).join("");
        const nextLocked = tStage<TRAIN_STAGES.length && !trainUnlocked(st,tStage+1);
        body = `<div class="dgTrain">
            <div class="dgTrainSign">
              <button class="dgTrainArrow" data-trainstage="-1" ${tStage<=1?"disabled":""} aria-label="上一階段">‹</button>
              <div><small>訓練</small><b>訓練第${tStage}階段</b></div>
              <button class="dgTrainArrow" data-trainstage="1" ${tStage>=TRAIN_STAGES.length||nextLocked?"disabled":""} aria-label="下一階段">›</button>
            </div>
            <div class="dgTrainGold" data-rt="gold">🪙 ${fmtGold(st.gold)}</div>
            <div class="dgTrainMult">${[1,10,100,0].map(m=>`<button data-trainmult="${m}" class="${trainMult===m?"on":""}">${m===0?"MAX":"x "+m}</button>`).join("")}</div>
            ${trainRows}
            <p class="dgTrainHint">${tStage>=TRAIN_STAGES.length && trainStageDone(st,tStage)
              ? "全部階段都練滿了，太強了 👑"
              : nextLocked ? `把第${tStage}階段全部練滿（每項 ${fmt(sg.cap)}），就解鎖第${tStage+1}階段。`
              : "金幣只拿來訓練，攻擊、體力、命中、攻速、暴擊都會變強；等級靠打怪經驗升。"}</p>
          </div>
          ${trainUpPopup?`<div class="dgReportMask" role="dialog" aria-label="訓練階段完成">
            <div class="dgWoodSign"><div class="dgWoodRope"></div>
              <h3>🎉 訓練第${trainUpPopup-1}階段完成！</h3>
              <p class="dgWoodSub">${trainUpPopup<=TRAIN_STAGES.length
                ? `已自動切換到訓練第${trainUpPopup}階段，新的屬性可以練了 💪`
                : "全部訓練階段都練滿了，太強了 👑"}</p>
              <div class="dgRewardGrid">
                ${Object.keys(TRAIN_STAGES[Math.min(trainUpPopup,TRAIN_STAGES.length)-1].stats).slice(0,4).map(k=>
                  `<div class="dgRewardTile"><span>${TRAIN_STATS[k].icon}</span><small>${TRAIN_STATS[k].n}</small><b>可訓練</b></div>`).join("")}
              </div>
              <button class="dgWoodBtn" data-closetrainup>繼續訓練 💪</button>
            </div></div>`:""}
          <div class="dgPanel" style="margin-top:10px"><h4 class="dgH">⚔️ 攻擊數值</h4>
          <div class="dgStats dgStatsPage">
            <span>⚔️ 攻擊 ${fmt(s.atk)}</span><span>❤️ 生命 ${fmt(s.hp)}</span><span>💥 DPS ${fmt(s.dps)}</span>
            <span>🎯 命中 +${fmt(s.hit)}</span><span>🎯 暴擊 ${s.crit}%</span><span>💨 攻速 +${s.spd}%</span><span>🍀 幸運 +${s.luck}%</span>
            <span>⭐ 經驗加成 +${s.exp}%</span><span>✨ 戰力 ${fmt(s.power)}</span>
          </div></div>
`;
      }
      const nav=`<nav class="dgBottomNav">${[["battle","⚔️","戰鬥"],["equip","🎒","裝備"],["skin","🎨","外觀"],["summon","✨","召喚"],["dex","📖","圖鑑"],["task","📋","任務"],["more","👑","升級"]]
        .map(([k,ic,n])=>`<button data-tab="${k}" class="${tab===k?"on":""}"><span>${ic}</span>${n}</button>`).join("")}</nav>`;
      el.innerHTML = tab==="battle"
        ? `<div class="dgWrap full">${loaded?body:`<p class="dgHint">載入地牢中…🕯️</p>`}${nav}</div>`
        : `<div class="dgWrap">
        <div class="dgHead"><div><h3>🕯️ 喵喵地牢</h3>
          <p data-rt="lv">戰鬥 Lv.${st.lv}${st.lv>=LV_MAX?"（滿級）":""}</p>
          <p data-rt="bgstage">⚔️ 戰鬥中・${st.stage}關${isBossStage(st.stage)?" 👹BOSS":""} 👹 ${realStageKills()}/${stageQuota(st.stage)}</p></div>
          <div class="dgGold"><span data-rt="gold">🪙 ${fmtGold(st.gold)}</span></div></div>
        <div class="dgExp"><i data-rt="expbar" style="transform:scaleX(${expPct/100})"></i><span data-rt="exphead">${expLinesHtml(st.lv,st.exp||0)}</span></div>
        ${loaded?body:`<p class="dgHint">載入地牢中…🕯️</p>`}${nav}
      </div>`;
      bind();
      if(keepScroll) window.scrollTo(0,keepScroll); // 換裝/抽獎/領任務後不要跳回頁面最上面
    }
    // 離線收益：木牌獎勵版（獎勵已入帳，只有一顆領取按鈕、沒有額外/加倍獎勵按鈕）
    function reportHtml(out){
      const items=(out.items||[]).map(normItem).filter(Boolean);
      const best=items.slice().sort((a,b)=>b.rar-a.rar||itemPower(b)-itemPower(a))[0];
      const mins=Math.floor(out.sec/60), dur=mins>=60?`${Math.floor(mins/60)} 小時 ${mins%60} 分`:`${mins} 分鐘`;
      const tile=(icon,n,v,sub)=>`<div class="dgRewardTile"><span>${icon}</span><small>${n}</small><b>${v}</b>${sub?`<em>${sub}</em>`:""}</div>`;
      return `<div class="dgReportMask" role="dialog" aria-label="離線收益">
        <div class="dgWoodSign">
          <div class="dgWoodRope"></div>
          <h3>🪧 離線收益</h3>
          <p class="dgWoodSub">${esc(myName())} 戰鬥了 ${dur}</p>
          <div class="dgRewardGrid">
            ${tile("🪙","金幣","+"+fmtGold((out.gold||0)+(out.autoGold||0)), out.autoGold?`含自動分解 +${fmtGold(out.autoGold)}`:"")}
            ${tile("⬆️","等級","Lv."+st.lv, (out.levels?`升了 ${out.levels} 級・`:"")+"⭐ 經驗 +"+fmt((out.exp||0)+(out.bossExp||0))+(out.bosses?`・👹BOSS x${out.bosses}`:""))}
            ${tile("⚔️","擊殺",fmt(out.kills||0),"隻怪物"+(out.tickets?`・🎟️ +${out.tickets} 召喚券`:""))}
            ${tile("🎒","裝備",items.length+" 件", best?`${RAR[best.rar].n}「${esc(itemName(best))}」`:"")}
          </div>
          <button class="dgWoodBtn" data-close-report="1">領取獎勵</button>
        </div></div>`;
    }
    function settle(reason){ // 選關背景戰鬥不暫停：定期結算照跑，renderSoft 只更新數字不重繪塔樓
      return enqueue(()=>settleRaw(reason)); }
    async function settleRaw(reason){
      if(settling || !loaded) return; settling=true;
      const prevStage=st.stage;
      const op = "dg"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
      try{
        let done=null;
        if(serverMode!==false && ctx.rpc){
          try{
            const r = await ctx.rpc("dungeon_owncat_settle_v3",{p_op:op}); // v3=短存檔key結算（SQL170；未部署自動前端結算，舊v2寫長key會洗掉操作所以不再呼叫）
            const j = typeof r==="string"?JSON.parse(r):r;
            if(j && j.ok){ serverMode=true; st=norm(j.state); done=j.report||{};
              // 伺服器存檔還沒有任務進度快照：補存一次，不然任務進度每次結算都被歸零、永遠讀不到
              if(questStale(j.state)) mutate(()=>{},null,{soft:true}); }
            else if(j && j.err) throw new Error(j.err);
          }catch(e){ const m=String(e&&e.message||e);
            if(/dungeon_owncat_settle|function|schema cache|404|PGRST202/i.test(m)) serverMode=false; else throw e; }
        }
        if(!done){
          let out=null;
          const ns = await ctx.update(DG_KEY, s=>{
            const cur=norm(s); const now=Date.now();
            if(cur.ops.includes(op)) return undefined;
            if(!cur.lastSettle){ cur.lastSettle=now; cur.ops=cur.ops.concat(op).slice(-24); out={sec:0,kills:0,gold:0,exp:0,levels:0,items:[],autoGold:0}; return cur; }
            const sec=(now-cur.lastSettle)/1000;
            out=settleLocal(cur,sec);
            cur.lastSettle = sec>OFFLINE_CAP ? now : cur.lastSettle + Math.floor(Math.min(sec,OFFLINE_CAP))*1000;
            if(out.items.length){ const best=out.items.slice().sort((a,b)=>b.rar-a.rar)[0];
              cur.log=[`${best.rar>=3?"✨":"🗡️"} 掉落 ${RAR[best.rar].n}「${itemName(best)}」（裝備等級 ${best.ilvl}）`].concat(cur.log).slice(0,12); }
            cur.ops=cur.ops.concat(op).slice(-24);
            return cur;
          });
          if(ns) st=norm(ns);
          done=out;
        }
        // SQL 160 還沒部署時，舊伺服器結算不給經驗：前端依擊殺數補經驗/升級/進關，不用等部署
        if(done && done.kills>0 && done.exp==null){
          const gainExp = Math.round(done.kills * monExp(st.zone) * (1+statsOf(st).exp/100));
          let gainedLv = 0;
          const ns2 = await ctx.update(DG_KEY, s2=>{ const cur=norm(s2);
            cur.exp=(cur.exp||0)+gainExp;
            while(cur.lv<LV_MAX && cur.exp>=expNeed(cur.lv)){ cur.exp-=expNeed(cur.lv); cur.lv++; gainedLv++; }
            if(cur.lv>=LV_MAX) cur.exp=0;
            const tmp={}; advanceStages(cur, done.kills, tmp);
            cur.gold+=(tmp.bossGold||0); cur.exp=(cur.exp||0)+(tmp.bossExp||0);
            while(cur.lv<LV_MAX && cur.exp>=expNeed(cur.lv)){ cur.exp-=expNeed(cur.lv); cur.lv++; gainedLv++; }
            if(cur.lv>=LV_MAX) cur.exp=0;
            done.bossGold=tmp.bossGold; done.bossExp=tmp.bossExp; done.bosses=tmp.bosses;
            return cur; });
          if(ns2) st=norm(ns2);
          done.exp=gainExp; done.levels=gainedLv;
        }
        if(done && done.kills>0 && done.tickets==null){
          // 舊版伺服器結算不給召喚券：前端依擊殺/BOSS 補（update_162 部署後改伺服器給）
          const gain=Math.floor(done.kills/150)+(done.bosses||0)*2;
          if(gain>0){ const ns3=await ctx.update(DG_KEY, s3=>{ const cur=norm(s3);
            cur.tickets=(cur.tickets|0)+gain; return cur; });
            if(ns3) st=norm(ns3); }
          done.tickets=gain;
        }
        if(done && done.items && done.items.length){ // 伺服器掉落也記進圖鑑（分解後不消失）
          const fresh=done.items.map(normItem).filter(Boolean).filter(it=>{
            const cur=st.dex&&st.dex.equip?(st.dex.equip[dexItemKey(it)]|0):0;
            return !(cur&(1<<Math.max(0,Math.min(4,it.rar|0)))); });
          if(fresh.length){ const ns4=await ctx.update(DG_KEY, s4=>{ const cur=norm(s4);
            fresh.forEach(it=>{ const dk=dexItemKey(it);
              cur.dex.equip[dk]=(cur.dex.equip[dk]|0)|(1<<Math.max(0,Math.min(4,it.rar|0))); });
            return cur; });
            if(ns4) st=norm(ns4); } }
        if(done && done.kills>0){
          if(done.sec>=60) lastReport=done; // 不滿 1 分鐘不跳（不要「放置 0 分鐘」）
          if(alive && done.items&&done.items.some(i=>i.rar>=3)){ dgUi("coin"); }
        }
        // 擊殺數同步真實：戰鬥中短結算不准依時間估算推進關卡（舊版伺服器結算也擋下），打完由 quotaDone 直接下一關
        if(done && done.sec<60 && !quotaAdvancing && Date.now()-manualStageAt>20000){
          const real=realStageKills();
          if(st.stage!==prevStage || (st.stageKills||0)!==real){
            if(done.bosses>0) bossRewardPaidStage=prevStage; // 伺服器已給BOSS獎勵，真實打完不再重複給
            await mutateRaw(cur=>{ cur.stage=prevStage; cur.stageKills=real;
              cur.zone=effOf(cur.stage); cur.area=areaOf(cur.stage).idx; });
          }
        }
      }catch(e){ /* 結算失敗不打擾放置，下次再試 */ }
      settling=false; pendGold=0; pendExp=0; pendKills=0; renderSoft();
      if(st.stage!==prevStage){
        if(st.stage>lastAnimStage) showStageAnim(prevStage,st.stage,false); }
    }
    function mutate(fn, msg, opts){ return enqueue(()=>mutateRaw(fn,msg,opts)); }
    async function mutateRaw(fn, msg, opts){
      let ns=null;
      try{ ns = await ctx.update(DG_KEY, s=>{ const cur=norm(s);
        const r=fn(cur); if(r===false) return undefined;
        return cur; }); }
      catch(e){ ctx.toast("存檔失敗，再試一次 🐾"); }
      if(ns){ st=norm(ns); if(msg)ctx.toast(msg); }
      if(opts&&opts.soft) renderSoft(); else render();
      return ns;
    }
    function bind(){
      const closeReport=el.querySelector("[data-close-report]");
      if(closeReport)closeReport.addEventListener("click",()=>{ lastReport=null; dgUi("coin"); render(); });
      const stageEl=el.querySelector("#dgStage");
      paintSkillCd();
      el.querySelectorAll("[data-skill]").forEach(b=>b.addEventListener("pointerdown",e=>{
        e.stopPropagation(); const now=Date.now(); if(now-lastSkillTapAt<260) return; lastSkillTapAt=now;
        doHit(true); })); // 不疊通用 tap 聲，普攻/技能專屬音效才聽得清楚；冷卻中點了只是普攻
      const mask=el.querySelector(".dgReportMask");
      if(mask)mask.addEventListener("pointerdown",e=>e.stopPropagation());
      if(stageEl) stageEl.addEventListener("pointerdown",()=>{
        const now=Date.now(); if(now-lastTapAt<260) return; lastTapAt=now;
        doHit(true); });
      el.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>{ tab=b.dataset.tab; stagePick=false; dgUi("tap"); render();
        if(tab==="battle"){ if(quotaDeferred){ quotaDeferred=false; quotaDone(); }
          else if(pendingStageAnim){ const pa=pendingStageAnim; pendingStageAnim=null; showStageAnim(pa.from,pa.to,pa.manual); }
          settle("tick"); } })); // 切分頁等於關閉選關，延後的進關回狩獵頁才處理
      const profileOpenBtn=el.querySelector("[data-profile-open]");
      if(profileOpenBtn){ const openProfile=e=>{ e.stopPropagation(); if(profileOpen) return;
          profileOpen=true; profileView="info"; dgUi("tap"); render(); };
        // HUD 整層 pointer-events:none，頭像在 CSS 單獨恢復 auto；按下就開，避免戰鬥重繪換掉按鈕讓 click 遺失
        profileOpenBtn.addEventListener("pointerdown",openProfile);
        profileOpenBtn.addEventListener("click",openProfile); }
      const profileMask=el.querySelector("[data-profile-mask]");
      if(profileMask){ profileMask.addEventListener("pointerdown",e=>e.stopPropagation());
        profileMask.addEventListener("click",e=>{ if(e.target===profileMask){ profileOpen=false, profileView="info", profileTab="title", profileRar="rare", profileFramePick=null; render(); } }); }
      el.querySelectorAll("[data-profile-close]").forEach(b=>b.addEventListener("click",()=>{ profileOpen=false; profileView="info"; dgUi("tap"); render(); }));
      el.querySelectorAll("[data-profile-edit]").forEach(b=>b.addEventListener("click",()=>{ profileView="edit"; profileTab="title"; dgUi("tap"); render(); }));
      el.querySelectorAll("[data-profile-tab]").forEach(b=>b.addEventListener("click",()=>{ profileTab=b.dataset.profileTab; profileFramePick=null; dgUi("tap"); render(); }));
      el.querySelectorAll("[data-profile-rar]").forEach(b=>b.addEventListener("click",()=>{ profileRar=b.dataset.profileRar; dgUi("tap"); render(); }));
      el.querySelectorAll("[data-profile-fx]").forEach(b=>b.addEventListener("click",()=>{ profileView="info"; dgUi("tap"); render(); }));
      el.querySelectorAll("[data-profile-framepick]").forEach(b=>b.addEventListener("click",()=>{ profileFramePick=b.dataset.profileFramepick; dgUi("tap"); render(); }));
      el.querySelectorAll("[data-profile-title]").forEach(b=>b.addEventListener("click",async()=>{
        const t=PROFILE_TITLE_BY[b.dataset.profileTitle]; if(!t||!t.ok(st)) return;
        await mutate(cur=>{ if(!t.ok(cur)) return false; cur.profileTitle=t.k; },`稱號換成「${t.n}」🏷️`);
        dgUi("select"); }));
      el.querySelectorAll("[data-profile-frame]").forEach(b=>b.addEventListener("click",async()=>{
        const f=AVATAR_FRAME_BY[b.dataset.profileFrame]; if(!f||!f.ok(st)) return;
        await mutate(cur=>{ if(!f.ok(cur)) return false; cur.avatarFrame=f.k; },`邊框換成「${f.n}」🖼️`);
        dgUi("select"); }));
      el.querySelectorAll("[data-skintheme]").forEach(b=>b.addEventListener("click",async()=>{
        if(!st.equip.weapon) return;
        const theme=b.dataset.skintheme;
        await mutate(cur=>{ if(cur.equip.weapon) cur.weaponSkin={theme}; },
          "裝備武器光效改為「"+WEAPON_THEME_BY[theme].n+"」✨");
        dgUi("select"); }));
      el.querySelectorAll("[data-skinlimited]").forEach(b=>b.addEventListener("click",async()=>{
        const t=WEAPON_THEME_BY[b.dataset.skinlimited];
        if(!t||!t.limited||!st.equip.weapon||itemKind(st.equip.weapon)!==t.weaponKind) return;
        await mutate(cur=>{ if(!cur.equip.weapon||itemKind(cur.equip.weapon)!==t.weaponKind) return false;
          cur.weaponSkin={theme:t.k}; },
          "限定外觀「"+t.n+"」套用成功 👑");
        dgUi("select"); }));
      el.querySelectorAll("[data-skinreset]").forEach(b=>b.addEventListener("click",async()=>{
        if(!st.equip.weapon) return;
        await mutate(cur=>{ if(cur.equip.weapon) cur.weaponSkin={theme:"original"}; },"已恢復裝備武器原本外觀 ↩️");
        dgUi("select"); }));
      el.querySelectorAll("[data-dexfilter]").forEach(b=>b.addEventListener("click",()=>{ dexFilter=b.dataset.dexfilter; dgUi("tap"); render(); }));
      const towerMask=el.querySelector("#dgTowerMask");
      if(towerMask){ towerMask.addEventListener("pointerdown",e=>e.stopPropagation());
        const sc=el.querySelector("#dgTowerScroll"), on=el.querySelector(".dgFloor.on")||el.querySelector(".dgFloor.cur");
        if(sc){ if(towerCenterNext && on){ sc.scrollTop=Math.max(0,on.offsetTop-sc.clientHeight/2+40); towerCenterNext=false; }
          else if(towerScrollTop!=null) sc.scrollTop=towerScrollTop; // 保留玩家捲到的位置，不跳回選中樓層
          else if(on) sc.scrollTop=Math.max(0,on.offsetTop-sc.clientHeight/2+40);
          towerScrollTop=sc.scrollTop; } }
      const openStage=el.querySelector("[data-openstage]");
      if(openStage)openStage.addEventListener("pointerdown",e=>e.stopPropagation());
      if(openStage)openStage.addEventListener("click",()=>{ stagePick=true; pickArea=areaOf(st.stage).idx; pickStage=st.stage; towerCenterNext=true; towerScrollTop=null; dgUi("tap"); render(); });
      el.querySelectorAll("[data-closestage]").forEach(b=>b.addEventListener("click",()=>{ stagePick=false; dgUi("tap"); render();
        // 關閉選關才處理選關期間延後的進關/傳送/結算，戰鬥恢復
        if(quotaDeferred){ quotaDeferred=false; quotaDone(); }
        else if(pendingStageAnim){ const pa=pendingStageAnim; pendingStageAnim=null; showStageAnim(pa.from,pa.to,pa.manual); }
        settle("tick"); }));
      el.querySelectorAll("[data-pickarea]").forEach(b=>b.addEventListener("click",()=>{
        const cur=pickArea||areaOf(st.stage).idx, nx=Math.max(1,cur+(+b.dataset.pickarea));
        pickArea=nx; const a=areaOf(nx<=AREAS.length?AREAS[nx-1][1]:721+(nx-11)*150);
        pickStage=Math.max(a.start,Math.min(a.end,st.maxStage||st.stage)); towerCenterNext=true; dgUi("tap"); render(); }));
      el.querySelectorAll("[data-pickstage]").forEach(b=>b.addEventListener("click",()=>{ pickStage=+b.dataset.pickstage; dgUi("tap"); render(); }));
      const goStage=async target=>{ stagePick=false; pendingStageAnim=null; quotaDeferred=false; dgUi("select");
        const dest=Math.max(1,Math.min(ownCap(),target)); // 未解鎖不能去高關
        if(target>dest) ctx.toast(`🔒 ${target} 關還沒解鎖，只能到 ${dest} 關`);
        manualStageAt=Date.now();
        if(dest!==st.stage) showStageAnim(st.stage,dest,true); // 動畫照播，移動立刻寫入（排隊不被結算洗掉）
        await mutate(cur=>{ const mx=cur.maxStage||cur.stage;
          cur.stage=Math.max(1,Math.min(mx,target)); cur.stageKills=0;
          cur.zone=effOf(cur.stage); cur.area=areaOf(cur.stage).idx; },
          "移動到 "+dest+" 關 🗼");
        };
      el.querySelectorAll("[data-gostage]").forEach(b=>b.addEventListener("click",()=>goStage(pickStage||st.stage)));
      el.querySelectorAll("[data-gomax]").forEach(b=>b.addEventListener("click",()=>goStage(ownCap())));
      el.querySelectorAll("[data-slotfilter]").forEach(b=>b.addEventListener("click",()=>{
        equipFilter=b.dataset.slotfilter; dgUi("tap"); render();
        const h=el.querySelector(".dgFilterRow"); if(h) h.scrollIntoView({block:"nearest"}); }));
      const sortEl=el.querySelector("#dgSort");
      if(sortEl)sortEl.addEventListener("change",()=>{ equipSort=sortEl.value; render(); });
      const strongerEl=el.querySelector("#dgStronger");
      if(strongerEl)strongerEl.addEventListener("click",()=>{ equipStronger=!equipStronger; dgUi("tap"); render(); });
      startWorldLoop();
      el.querySelectorAll("[data-equip]").forEach(b=>b.addEventListener("click",async()=>{
        await mutate(cur=>{ const i=cur.inv.findIndex(x=>x.id===b.dataset.equip); if(i<0)return false;
          const it=cur.inv.splice(i,1)[0], old=cur.equip[it.slot]; cur.equip[it.slot]=it;
          if(old)cur.inv.push(old); }, "穿上了 ✨"); dgUi("select"); }));
      el.querySelectorAll("[data-salvage]").forEach(b=>b.addEventListener("click",async()=>{
        await mutate(cur=>{ const i=cur.inv.findIndex(x=>x.id===b.dataset.salvage); if(i<0)return false;
          const it=cur.inv.splice(i,1)[0]; cur.gold+=salvageGold(it); cur.salvage++; }, "分解完成 🪙"); }));
      el.querySelectorAll("[data-upgrade]").forEach(b=>b.addEventListener("click",async()=>{
        await mutate(cur=>{ const it=cur.inv.find(x=>x.id===b.dataset.upgrade)
            || SLOTS.map(sl=>cur.equip[sl.k]).find(x=>x&&x.id===b.dataset.upgrade);
          if(!it)return false; const cost=upgradeCost(it);
          if(cur.gold<cost){ ctx.toast(`金幣不夠，還差 ${fmtGold(cost-cur.gold)} 金 🪙`); return false; }
          cur.gold-=cost; applyUpgrade(it); }, // 只加傷害/屬性，裝備等級不變
          "強化成功，傷害/屬性提升（等級不變）✨"); dgUi("select"); }));
      el.querySelectorAll("[data-upgrade10]").forEach(b=>b.addEventListener("click",async()=>{
        let doneEnh=0, spent=0;
        await mutate(cur=>{ const it=cur.inv.find(x=>x.id===b.dataset.upgrade10)
            || SLOTS.map(sl=>cur.equip[sl.k]).find(x=>x&&x.id===b.dataset.upgrade10);
          if(!it)return false;
          const cost=upgradeCostN(it,10); // 連續 10 次，每次都比上一次貴
          if(cur.gold<cost){ ctx.toast(`金幣不夠連續強化 10 次，還差 ${fmtGold(cost-cur.gold)} 金 🪙`); return false; }
          cur.gold-=cost; spent=cost;
          for(let i=0;i<10;i++) applyUpgrade(it); // 只加傷害/屬性，裝備等級不變、沒上限
          doneEnh=enhOf(it); });
        if(doneEnh){ ctx.toast(`✨ 連續強化到 +${doneEnh}（用了 ${fmtGold(spent)} 金，等級不變）`); dgUi("select"); } }));
      const best=el.querySelector("#dgBest");
      if(best)best.addEventListener("click",async()=>{ await mutate(cur=>{
        SLOTS.forEach(sl=>{ let bi=-1,bp=cur.equip[sl.k]?itemPower(cur.equip[sl.k]):-1;
          cur.inv.forEach((it,i)=>{ if(it.slot===sl.k&&itemPower(it)>bp){bp=itemPower(it);bi=i;} });
          if(bi>=0){ const it=cur.inv.splice(bi,1)[0], old=cur.equip[sl.k]; cur.equip[sl.k]=it; if(old)cur.inv.push(old); } });
      },"已穿上最強裝備 ✨"); dgUi("select"); });
      const salvageWeak=el.querySelector("#dgSalvageWeak");
      if(salvageWeak)salvageWeak.addEventListener("click",async()=>{
        let n=0, gold=0;
        await mutate(cur=>{ const keep=[];
          cur.inv.forEach(it=>{ const worn=cur.equip[it.slot];
            if(worn&&itemPower(it)<itemPower(worn)){ n++; gold+=salvageGold(it); }
            else keep.push(it); });
          if(!n)return false;
          cur.inv=keep; cur.gold+=gold; cur.salvage+=n; });
        if(n){ ctx.toast(`🧹 已一鍵分解 ${n} 件弱裝，+${fmtGold(gold)} 金 🪙`); dgUi("coin"); }
        else ctx.toast("背包沒有比身上弱的裝備 🐾"); });
      const auto=el.querySelector("#dgAuto");
      if(auto)auto.addEventListener("change",async()=>{
        const v=+auto.value; let n=0, gold=0;
        await mutate(cur=>{ cur.autoSalvage=v;
          if(v>=0){ const keep=[];
            cur.inv.forEach(it=>{ if(it.rar<=v){ n++; gold+=salvageGold(it); } else keep.push(it); });
            cur.inv=keep; cur.gold+=gold; cur.salvage+=n; } });
        ctx.toast(v<0?"自動分解已關閉":n?`已自動分解 ${n} 件${RAR[v].n}以下裝備，+${fmtGold(gold)} 金 🪙`
          :`自動分解開啟：${RAR[v].n}以下新掉落會自動分解（背包目前沒有）`);
        if(n) dgUi("coin"); });
      el.querySelectorAll("[data-trainmult]").forEach(b=>b.addEventListener("click",()=>{
        trainMult=+b.dataset.trainmult; dgUi("tap"); render(); }));
      el.querySelectorAll("[data-trainstage]").forEach(b=>b.addEventListener("click",()=>{
        const ns=trainStageView + (+b.dataset.trainstage);
        if(ns>=1 && ns<=TRAIN_STAGES.length && trainUnlocked(st,ns)){ trainStageView=ns; dgUi("tap"); render(); } }));
      el.querySelectorAll("[data-train]").forEach(b=>b.addEventListener("click",async()=>{
        const k=b.dataset.train, stage=trainStageView; let bought=0, spent=0;
        await mutate(cur=>{ if(!trainUnlocked(cur,stage)) return false;
          const plan=trainBuyPlan(cur,stage,k,trainMult);
          if(!plan.n) return false;
          cur.gold-=plan.cost; cur.train=cur.train||{};
          cur.train[trainKey(stage,k)]=plan.cur+plan.n; cur.trainCount=(cur.trainCount|0)+plan.n; bought=plan.n; spent=plan.cost;
          advanceStages(cur,0,{}); });
        if(bought){ ctx.toast(`${TRAIN_STATS[k].n} +${bought} 級，花了 ${fmtGold(spent)} 金 🪙`); dgUi("coin");
          if(trainStageDone(st,stage)){ // 練滿這一階：跳介面＋自動切下一階
            trainUpPopup=stage+1;
            if(stage<TRAIN_STAGES.length) trainStageView=stage+1;
            dgUi("boomBig"); ctx.burst&&ctx.burst(); render(); } }
        else ctx.toast("金幣不夠訓練 🪙"); }));
      el.querySelectorAll("[data-summon]").forEach(b=>b.addEventListener("click",async()=>{
        if(summoning) return; summoning=true;
        const mode=b.dataset.summon, n=mode==="10"?10:1;
        let results=null, failMsg="";
        const ns=await mutate(cur=>{ // 跟結算排隊，不要抽完被結算洗掉
          if(mode==="free"){ if(cur.summonDay===dayKey()){ failMsg="今天免費抽用過了，明天再來 🌙"; return false; }
            cur.summonDay=dayKey(); }
          else { if(cur.tickets<n){ failMsg=`召喚券不夠，還差 ${n-cur.tickets} 張 🎟️`; return false; }
            cur.tickets-=n; }
          results=[];
          for(let i=0;i<n;i++){ const sk=rollSkill(cur); const isNew=!cur.skills[sk.k];
            if(isNew) cur.skills[sk.k]=1; // 第一次抽到解鎖 Lv.1
            else { cur.skillFrag=cur.skillFrag||{}; cur.skillFrag[sk.k]=(cur.skillFrag[sk.k]|0)+1; } // 重複改給碎片，不累加等級
            cur.summons=(cur.summons|0)+1;
            results.push({k:sk.k,lv:cur.skills[sk.k],isNew,
              frag:skillFragOf(cur,sk.k),cost:skillSynthCost(cur.skills[sk.k])}); } });
        summoning=false;
        if(ns){ summonResult=results;
          if(results&&results.some(r=>SKILL_BY[r.k].g==="S")){ dgUi("boomBig"); ctx.burst&&ctx.burst(); }
          else dgUi("coin"); }
        else if(failMsg) ctx.toast(failMsg);
        render(); }));
      el.querySelectorAll("[data-closetrainup]").forEach(b=>b.addEventListener("click",()=>{
        trainUpPopup=0; dgUi("tap"); render(); }));
      el.querySelectorAll("[data-closesummon]").forEach(b=>b.addEventListener("click",()=>{
        summonResult=null; dgUi("tap"); render(); }));
      el.querySelectorAll("[data-equipskill]").forEach(b=>b.addEventListener("click",async()=>{
        await mutate(cur=>{ if(!cur.skills[b.dataset.equipskill]) return false;
          cur.skillEq=b.dataset.equipskill; }, "已裝備技能 "+SKILL_BY[b.dataset.equipskill].icon+" "+SKILL_BY[b.dataset.equipskill].n);
        skillReadyAt=0; dgUi("select"); }));
      el.querySelectorAll("[data-synthskill]").forEach(b=>b.addEventListener("click",async()=>{
        const k=b.dataset.synthskill; let doneLv=0, spent=0;
        await mutate(cur=>{ const lv=skillLvOf(cur,k), cost=skillSynthCost(lv);
          if(!lv||lv>=10||skillFragOf(cur,k)<cost) return false;
          cur.skillFrag[k]-=cost; cur.skills[k]=lv+1; doneLv=lv+1; spent=cost; });
        if(doneLv){ ctx.toast(`🧩 合成成功！${SKILL_BY[k].icon} ${SKILL_BY[k].n} 升到 Lv.${doneLv}（用了 ${spent} 碎片）`);
          dgUi("boomBig"); ctx.burst&&ctx.burst(); }
        else ctx.toast("碎片不夠合成 🧩"); }));
      el.querySelectorAll("[data-quest]").forEach(b=>b.addEventListener("click",async()=>{
        const [scope,k]=b.dataset.quest.split(":");
        const t=(scope==="day"?DAILY_TASKS:WEEKLY_TASKS).find(x=>x.k===k); if(!t)return;
        let ok=false;
        await mutate(cur=>{ if(questProgress(cur,scope,t)<t.goal) return false;
          if(cur.quest[scope].claimed[k]) return false; cur.quest[scope].claimed[k]=1;
          cur.gold+=t.gold; cur.tickets=(cur.tickets|0)+t.tickets; ok=true; });
        if(ok){ ctx.toast(`任務獎勵：${t.gold?fmtGold(t.gold)+" 金":""}${t.gold&&t.tickets?"＋":""}${t.tickets?t.tickets+" 召喚券":""} 🎉`); dgUi("coin"); } }));
    }
    let off=null;
    function startGame(){
      off=ctx.onState(DG_KEY,s=>{ if(!s||busyWrites>0) return; // 自己寫入中不要用同步回來的舊狀態洗畫面，寫完會自己更新
        st=norm(s); loaded=true; renderSoft(); });
      (async()=>{
        let rawState=null;
        try{
          const r=await ctx.getState(DG_KEY);
          if(r&&r.state){ st=norm(r.state); rawState=r.state; }
          else { // 遷移：先搬舊長key（伺服器結算寫的）再搬舊共用進度，之後單人分開不共用
            const oldLong=await ctx.getState(DG_OLD_KEY).catch(()=>null);
            const old=(oldLong&&oldLong.state)?oldLong:null; // 不再複製舊共用進度：雙人進度分開，沒存檔就從第1關自己的開始
            if(old&&old.state){ const ns=await ctx.update(DG_KEY,cur=>cur||old.state);
              if(ns){ st=norm(ns); rawState=ns; } }
          }
        }catch(e){}
        loaded=true; render();
        if(questStale(rawState)) await mutate(()=>{},null,{soft:true}); // 任務進度快照先存進去，任務才讀得到進度
        await settle("enter");               // 進遊戲先結算離線收益（單人進度）
      })();
      every(()=>{ if(!loaded) return; if(tab==="battle") doHit(false); else bgBattleTick(); }, 850); // 其他介面持續戰鬥
      every(()=>{ if(tab==="battle") paintSkillCd(); }, 100);
      every(tickHudGain, 1000); // 經驗金幣每秒即時更新 // CD 秒數即時跳 // 場景攻擊特效節奏（結算仍以伺服器/存檔為準）
      every(()=>{ if(!document.hidden) settle("tick"); }, 15000);  // 放置中每 15 秒結算一次，經驗條看得到在動（舊 45 秒像卡住）
      const vis=()=>{ if(document.hidden) settle("hide"); else { settle("show"); startWorldLoop(); } };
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
      <div class="err" id="dgPwErr"></div><button id="dgPwGo">進入戰鬥 ⚔️</button></div></div>`;
    const tryPw = async () => { const v = el.querySelector("#dgPw").value;
      if(await sha256(v) === LOCK_HASH){ dgUi("select"); cleanup=startGame(); }
      else { el.querySelector("#dgPwErr").textContent = "密碼不對喔 🐾"; dgUi("tap"); } };
    el.querySelector("#dgPwGo").addEventListener("click", tryPw);
    el.querySelector("#dgPw").addEventListener("keydown", e=>{ if(e.key==="Enter") tryPw(); });
    const stop=()=>{ document.body.classList.remove("dgOn"); if(!alive) return; alive=false;
      if(rafId)cancelAnimationFrame(rafId); rafId=0;
      timers.forEach(clearTimeout); timers.clear();
      ivs.forEach(clearInterval); ivs.clear();
      off&&off();
      cleanup&&cleanup(); settle("leave");
      if(dgAC){ try{ dgAC.close(); }catch(e){} dgAC=null; dgMaster=null; dgWet=null; dgNoise={}; } };
    dungeonGame._stop=stop;
    return stop;
  }
};
App.registerGame(dungeonGame);
})();
