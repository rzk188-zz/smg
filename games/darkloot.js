// 喵喵暗黑刷寶：原創劇情與素材的暗黑風 ARPG（不複製任何原作劇情/角色/素材）。
// A劇情戰役 B開放世界 C地下城 D裝備詞綴 E技能樹 F五大職業 G世界BOSS H夢魘地牢 I血月事件 K巔峰成長 L放置刷寶（J競技場不做）
// 密碼鎖：沿用未公開遊戲同一組密碼（只存 SHA-256 雜湊，每次進入都要輸入、不記住解鎖），公開前不要移除。
(function(){
"use strict";
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06";
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
<defs><radialGradient id="dlg" cx="50%" cy="32%"><stop offset="0%" stop-color="#5a2c4a"/><stop offset="55%" stop-color="#241430"/><stop offset="100%" stop-color="#0d0816"/></radialGradient>
<linearGradient id="dlb" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#8a93a8"/><stop offset="50%" stop-color="#ffffff"/><stop offset="100%" stop-color="#ffb03a"/></linearGradient></defs>
<rect x="3" y="3" width="58" height="58" rx="13" fill="url(#dlg)" stroke="#ffb03a" stroke-width="2"/>
<circle cx="47" cy="15" r="7" fill="#f4e3c2" opacity=".9"/><circle cx="44" cy="13" r="6" fill="#241430" opacity=".55"/>
<path d="M8 52c8-7 14-4 20-8 8-5 16 2 28-4v18H8z" fill="#120a1c" opacity=".8"/>
<circle cx="32" cy="28" r="14" fill="#3a2438" stroke="#ff5a3c" stroke-width="2"/>
<path d="M22 20l-5-10 10 6M42 20l5-10-10 6" fill="#2a1a2e" stroke="#ffb03a" stroke-width="2"/>
<path d="M23 17l-2-4 5 3M41 17l2-4-5 3" fill="#ff8a9a"/>
<circle cx="27" cy="27" r="2.6" fill="#ffcf4d"/><circle cx="37" cy="27" r="2.6" fill="#ffcf4d"/>
<path d="M27 35q5 4 10 0M14 56L47 23M47 56L19 28" stroke="url(#dlb)" stroke-width="4" stroke-linecap="round" fill="none"/>
<path d="M14 56l-3 3M47 56l3 3" stroke="#ffb03a" stroke-width="4" stroke-linecap="round"/>
<circle cx="14" cy="14" r="1.6" fill="#ffd24b"/><circle cx="22" cy="9" r="1.2" fill="#fff"/><circle cx="55" cy="34" r="1.4" fill="#ff8a3c"/></svg>`;

const CLASSES = [
 {k:"barb", n:"野蠻貓戰士", icon:"🪓", color:"#ff7a3c", hp:1.45, atk:1.15, spd:.95, range:86, weapon:"裂地巨斧",
  skills:[["旋風斬","🌀",5,2.2],["裂地重擊","💥",8,3.2],["戰吼","📣",14,0],["先祖化身","👹",30,6]]},
 {k:"mage", n:"秘術貓法師", icon:"🔮", color:"#9d6bff", hp:.85, atk:1.35, spd:1, range:230, weapon:"星塵法杖",
  skills:[["奧術飛彈","✨",4,2.4],["隕星術","☄️",9,3.6],["霜凍新星","❄️",13,2.6],["秘術洪流","🌌",30,6.5]]},
 {k:"rogue", n:"影爪遊俠", icon:"🏹", color:"#2ee6a8", hp:1, atk:1.2, spd:1.18, range:210, weapon:"影爪長弓",
  skills:[["連珠箭","🎯",4,2.3],["毒霧陷阱","☠️",8,3],["影分身","👥",14,2.8],["箭雨","🌧️",30,6]]},
 {k:"paladin", n:"聖光騎士貓", icon:"🛡️", color:"#ffd24b", hp:1.3, atk:1.05, spd:.98, range:96, weapon:"黎明聖劍",
  skills:[["聖光斬","⚔️",5,2.3],["審判之錘","🔨",8,3.1],["聖盾庇護","🛡️",15,0],["天堂之怒","🌟",30,6.2]]},
 {k:"necro", n:"死靈貓術士", icon:"💀", color:"#7be382", hp:.95, atk:1.25, spd:1, range:200, weapon:"骸骨鐮刀",
  skills:[["骨矛","🦴",4,2.4],["屍爆術","🧨",8,3.4],["骸骨軍團","💀",15,3],["亡者大軍","⚰️",30,6.4]]},
];
const REGIONS = [
 {n:"灰燼荒原", x:0,y:0,w:1200,h:1200, c:"#4a2c24", c2:"#75503c", lv:1, mons:["灰燼狼","焦骨骷髏","餘燼魔"]},
 {n:"霧語森林", x:1200,y:0,w:1200,h:1200, c:"#1d3a2a", c2:"#38634a", lv:8, mons:["霧影蛛","腐木妖","荊棘獸"]},
 {n:"血月沼澤", x:0,y:1200,w:1200,h:1200, c:"#3d2138", c2:"#63304e", lv:16, mons:["沼澤屍","血蛭群","泥沼巨人"]},
 {n:"霜骨高地", x:1200,y:1200,w:1200,h:1200, c:"#263d58", c2:"#42688c", lv:26, mons:["霜骨騎士","冰原狼","寒冰巫靈"]},
 {n:"深淵裂口", x:700,y:700,w:1000,h:1000, c:"#1a1026", c2:"#2c1a44", lv:38, mons:["深淵魔","裂口眼魔","虛空行者"]},
];
const CHAPTERS = [
 {n:"第一章・灰燼之鐘", region:0, goal:15, boss:"灰燼守鐘人", text:"灰燼荒原的古鐘半夜自己敲響，亡者從焦土爬出。長老貓把裂地之鑰交給你：「鐘聲不停，夜就永遠不會結束。」"},
 {n:"第二章・霧語森林", region:1, goal:20, boss:"霧語母蛛", text:"霧裡有人用你熟悉的聲音喊你的名字。獵人貓警告：回頭的人，會變成森林的一部分。"},
 {n:"第三章・血月沼澤", region:2, goal:25, boss:"沼澤血母", text:"血月升起，沼澤的水變成暗紅色。沉沒的村莊在水底亮起燈火，像在等誰回家。"},
 {n:"第四章・霜骨高地", region:3, goal:30, boss:"霜骨君王", text:"高地上的王座空了三百年，王冠卻每天清晨都沾著新雪。有人說，君王從未真正死去。"},
 {n:"第五章・深淵裂口", region:4, goal:35, boss:"裂口之眼", text:"大地裂開一道看不見底的縫，縫裡有隻眼睛緩緩睜開。它看著你，像看著一扇門。"},
 {n:"終章・永夜之心", region:4, goal:40, boss:"永夜之心", text:"所有鐘聲、霧語與血月都指向同一個心臟。敲碎它，天亮；被它吞沒，永夜。"},
];
const RAR = [
 {n:"普通",c:"#cfd3d8",mult:.7,aff:0},{n:"魔法",c:"#5aa9e6",mult:1,aff:2},
 {n:"稀有",c:"#f2d24b",mult:1.45,aff:4},{n:"傳奇",c:"#ff8a2a",mult:2,aff:5},
 {n:"神話",c:"#e879f9",mult:2.45,aff:5}];
const SLOTS = [{k:"weapon",n:"武器",icon:"🗡️"},{k:"helm",n:"頭盔",icon:"⛑️"},{k:"armor",n:"護甲",icon:"🛡️"},
 {k:"boots",n:"靴子",icon:"🥾"},{k:"ring",n:"戒指",icon:"💍"},{k:"amulet",n:"護符",icon:"🔮"}];
const AFFIX = [["攻擊","atk",.12],["生命","hp",.14],["暴擊率","crit",.05],["暴擊傷害","critd",.25],
 ["攻擊速度","aspd",.08],["移動速度","mspd",.06],["幸運","luck",.15],["金幣加成","gold",.2],["經驗加成","xp",.12],["吸血","leech",.04]];
const TREE = [
 ["力量訓練","攻擊 +6%",0],["堅韌訓練","生命 +8%",0],["敏捷訓練","移速 +4%",0],
 ["暴擊專精","暴擊率 +5%",1],["重擊專精","暴擊傷害 +25%",1],["疾風步","攻速 +8%",1],
 ["吸血渴望","吸血 +3%",2],["尋寶直覺","幸運 +20%",2],["經驗汲取","經驗 +12%",2],
 ["不滅意志","生命 +15%・攻擊 +8%",3],["毀滅之力","攻擊 +15%",3],["命運眷顧","幸運 +35%・暴傷 +30%",3]];
const fmt = n => Math.floor(n).toLocaleString("zh-Hant");
const rnd = (a,b)=>a+Math.random()*(b-a);
const irnd = (a,b)=>Math.floor(rnd(a,b+1));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

function defState(){ return {cls:null, lv:1, xp:0, gold:200, paragon:0, pxp:0, pAlloc:{str:0,vit:0,luck:0,spd:0},
 skillPts:1, skills:{}, chapter:0, chapKills:0, chapBoss:false, storySeen:{}, gear:{}, inv:[], kills:0,
 bossKills:0, worldBossKills:0, nmTier:1, nmBest:0, bloodShards:0, bloodClears:0, potions:5, lastSeen:Date.now(), auto:false}; }
function norm(s){ const d=defState(); if(!s||typeof s!=="object") return d;
 const o=Object.assign(d,s); o.pAlloc=Object.assign(d.pAlloc,s.pAlloc||{}); o.skills=s.skills||{}; o.gear=s.gear||{};
 o.inv=Array.isArray(s.inv)?s.inv.slice(0,60):[]; o.storySeen=s.storySeen||{}; return o; }
function makeItem(lv, luck, forceRar){
 const roll=Math.random()*(1+(luck||0)*.15);
 let ri = forceRar!=null?forceRar : roll>.995?4 : roll>.96?3 : roll>.82?2 : roll>.5?1 : 0;
 const slot=SLOTS[irnd(0,5)], ilvl=Math.max(1,lv+irnd(-2,2));
 const base=(slot.k==="weapon"?6+Math.pow(ilvl,1.35)*2.2:10+Math.pow(ilvl,1.32)*3.6)*RAR[ri].mult*rnd(.92,1.08);
 const names={weapon:["裂地斧","星塵杖","影爪弓","黎明劍","骸骨鐮","深淵刃"],helm:["鐵盔","巫師帽","星冠","龍鱗盔"],
  armor:["布衣","秘銀甲","星辰袍","龍鱗甲"],boots:["疾風靴","影行靴","星塵靴"],ring:["銅戒","星隕戒","命運戒"],amulet:["木符","星核符","命運護符"]};
 const aff=[]; const pool=[...AFFIX];
 for(let i=0;i<RAR[ri].aff&&pool.length;i++){ const a=pool.splice(irnd(0,pool.length-1),1)[0];
  aff.push({n:a[0],k:a[1],v:+(a[2]*rnd(.6,1.4)*(1+ilvl/60)).toFixed(4)}); }
 return {id:Date.now().toString(36)+Math.random().toString(36).slice(2,7), slot:slot.k,
  name:(ri>=3?["永夜","灰燼","血月","深淵","命運"][irnd(0,4)]+"・":"")+names[slot.k][irnd(0,names[slot.k].length-1)],
  rar:ri, ilvl, base:Math.round(base), aff};
}
function itemPower(it){ if(!it) return 0; return Math.round(it.base*(1+it.aff.reduce((s,a)=>s+a.v,0))); }

App.registerGame({
 id:"darkloot", added:"2026-12-16", solo:true,
 name:"喵喵暗黑刷寶", desc:"劇情戰役・開放世界・地下城・世界BOSS，刷裝備變強！", icon:ICON,
 mount(el, ctx){
  document.body.classList.add("dlOn");
  const KEY="dl:"+String(ctx.me.uid||"").replace(/-/g,"").slice(0,16);
  let alive=true, raf=0, timers=[], ivs=[];
  const later=(f,ms)=>{const t=setTimeout(f,ms);timers.push(t);return t;};
  const every=(f,ms)=>{const t=setInterval(f,ms);ivs.push(t);return t;};
  // 密碼鎖
  el.innerHTML=`<div class="dlWrap"><div class="dlLock"><div class="dlMoon">🌙</div><div class="dlLockIcon">🕯️</div>
   <div class="dlTitle">喵喵暗黑刷寶</div><div class="dlSub">⚔️ 永夜之地・劇情戰役・開放世界・世界 BOSS ⚔️</div>
   <p>🔒 這個遊戲還在準備中，輸入密碼才能進去查看</p>
   <input id="dlPw" type="password" placeholder="輸入密碼" autocomplete="off">
   <div class="dlErr" id="dlPwErr"></div><button class="dlBtn" id="dlPwGo">進入永夜 ⚔️</button></div></div>`;
  const tryPw=async()=>{ const v=el.querySelector("#dlPw").value;
   if(await sha256(v)===LOCK_HASH) boot();
   else el.querySelector("#dlPwErr").textContent="密碼不對喔 🐾"; };
  el.querySelector("#dlPwGo").addEventListener("click",tryPw);
  el.querySelector("#dlPw").addEventListener("keydown",e=>{if(e.key==="Enter")tryPw();});

  let st=defState(), loaded=false, saveQ=Promise.resolve(), dirty=false;
  function save(){ if(!loaded) return; dirty=true; }
  every(()=>{ if(!dirty||!loaded) return; dirty=false;
    const snap=JSON.parse(JSON.stringify(st)); snap.lastSeen=Date.now();
    saveQ=saveQ.then(()=>ctx.update(KEY,()=>snap)).catch(e=>console.error(e)); },4000);

  // 音效
  let AC=null; const audio=()=>{try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();}catch(e){}return AC;};
  const snd=(f0,f1,dur,vol,type)=>{const ac=audio();if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();
   o.type=type||"triangle";o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
   g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur+.02);};

  // 世界狀態
  let mode="world"; // world | dungeon | nightmare | boss
  let px=600,py=600,hp=100,maxHp=100,face=1,walkT=0;
  let mons=[],parts=[],projs=[],floats=[],aoes=[],loots=[],rings=[];
  let keys={},joy=null,cds=[0,0,0,0],atkCd=0,spawnT=0,wave=0,bossRef=null,shake=0;
  let bloodUntil=0,bloodNext=Date.now()+90000,tab="battle",auto=()=>st.auto;
  const cls=()=>CLASSES.find(c=>c.k===st.cls)||CLASSES[0];
  function stats(){
   const c=cls(); let atk=(10+st.lv*3.2)*c.atk, hpv=(90+st.lv*22)*c.hp, crit=.05,critd=.5,aspd=1,mspd=1,luck=0,gold=0,xpb=0,leech=0;
   for(const k in st.gear){ const it=st.gear[k]; if(!it)continue;
     if(k==="weapon")atk+=it.base; else hpv+=it.base;
     it.aff.forEach(a=>{ if(a.k==="atk")atk*=1+a.v; else if(a.k==="hp")hpv*=1+a.v; else if(a.k==="crit")crit+=a.v;
       else if(a.k==="critd")critd+=a.v; else if(a.k==="aspd")aspd+=a.v; else if(a.k==="mspd")mspd+=a.v;
       else if(a.k==="luck")luck+=a.v; else if(a.k==="gold")gold+=a.v; else if(a.k==="xp")xpb+=a.v; else if(a.k==="leech")leech+=a.v; }); }
   const sk=i=>st.skills[i]||0;
   atk*=1+sk(0)*.06+sk(9)*.08+sk(10)*.15; hpv*=1+sk(1)*.08+sk(9)*.15; mspd*=1+sk(2)*.04;
   crit+=sk(3)*.05; critd+=sk(4)*.25+sk(11)*.30; aspd*=1+sk(5)*.08; leech+=sk(6)*.03;
   luck+=sk(7)*.20+sk(11)*.35; xpb+=sk(8)*.12;
   atk*=1+st.pAlloc.str*.01; hpv*=1+st.pAlloc.vit*.012; luck+=st.pAlloc.luck*.01; mspd*=1+st.pAlloc.spd*.004; aspd*=1+st.pAlloc.spd*.003;
   return {atk,hp:hpv,crit,critd,aspd,mspd,luck,gold,xp:xpb,leech,range:c.range,spd:215*c.spd*mspd};
  }
  const xpNeed=lv=>Math.round(60*Math.pow(lv,1.55));
  function gainXp(n){ n*=1+stats().xp;
   if(st.lv>=50){ st.pxp+=n; while(st.pxp>=xpNeed(50)*1.5){st.pxp-=xpNeed(50)*1.5;st.paragon++;toast(`🌟 巔峰等級 ${st.paragon}！巔峰點數 +1`);snd(660,1320,.4,.15);} }
   else { st.xp+=n; while(st.lv<50&&st.xp>=xpNeed(st.lv)){st.xp-=xpNeed(st.lv);st.lv++;st.skillPts++;hp=maxHp=stats().hp;
     toast(`🎉 升級 Lv.${st.lv}！技能點 +1`);snd(523,1046,.45,.18);burst(px,py,"#ffd24b",26);} }
   save(); }
  function toast(m){ ctx.toast(m); }
  function burst(x,y,c,n){ for(let i=0;i<(n||12);i++)parts.push({x,y,vx:rnd(-160,160),vy:rnd(-200,60),life:rnd(.3,.8),c,r:rnd(2,5)}); }
  function regionAt(x,y){ let r=REGIONS[0]; for(const g of REGIONS) if(x>=g.x&&x<g.x+g.w&&y>=g.y&&y<g.y+g.h) r=g; return r; }

  function spawnMon(opts){
   opts=opts||{}; const reg=opts.region||regionAt(px,py);
   const tier=mode==="nightmare"?st.nmTier:1;
   const mlv=opts.lv||Math.max(1,reg.lv+irnd(-2,3)+(mode==="dungeon"?wave*2:0)+(mode==="nightmare"?tier*4:0));
   const elite=opts.elite||Math.random()<.07, boss=!!opts.boss;
   const scale=(boss?26:elite?5.5:1)*(mode==="nightmare"?1+tier*.55:1)*(bloodActive()?1.35:1);
   const ang=rnd(0,6.28), d=opts.d||rnd(290,450);
   const m={x:opts.x!=null?opts.x:clamp(px+Math.cos(ang)*d,30,2370), y:opts.y!=null?opts.y:clamp(py+Math.sin(ang)*d,30,2370),
    name:opts.name||reg.mons[irnd(0,reg.mons.length-1)], lv:mlv, elite, boss,
    maxHp:(55+Math.pow(mlv,1.45)*16)*scale, dmg:(6+mlv*1.7)*(boss?3.2:elite?1.8:1)*(mode==="nightmare"?1+tier*.3:1),
    spd:rnd(52,86)*(elite?1.15:1)*(mode==="nightmare"?1+Math.min(.5,tier*.04):1), r:boss?46:elite?26:19,
    atkCd:0, slow:0, burn:0, hue:irnd(0,360), affix:elite?["加速","荊棘","吸血","分裂"][irnd(0,3)]:null, phase:0};
   m.hp=m.maxHp; mons.push(m); return m;
  }
  const bloodActive=()=>Date.now()<bloodUntil;
  function dropLoot(m){
   const luck=stats().luck+(bloodActive()?.5:0)+(mode==="nightmare"?st.nmTier*.12:0);
   if(m.boss||Math.random()<.16+luck*.05){ const it=makeItem(Math.max(st.lv,m.lv),luck,m.boss&&Math.random()<.35?3:null);
     loots.push({x:m.x+rnd(-24,24),y:m.y+rnd(-16,16),it,t:0}); }
   const g=Math.round((4+m.lv*1.6)*rnd(.7,1.5)*(1+stats().gold)*(m.boss?30:m.elite?6:1)*(bloodActive()?1.8:1));
   st.gold+=g; floats.push({x:m.x,y:m.y-30,txt:"+"+fmt(g)+" 金",c:"#ffd24b",t:0});
   if(bloodActive()&&Math.random()<.3){st.bloodShards++;floats.push({x:m.x,y:m.y-52,txt:"🩸 血月碎片",c:"#ff5a6e",t:0});}
  }
  function killMon(m){
   st.kills++; gainXp((8+m.lv*3.4)*(m.boss?40:m.elite?6:1)); dropLoot(m); burst(m.x,m.y,m.boss?"#ff8a2a":"#b04a5a",m.boss?60:16);
   snd(m.boss?160:300,m.boss?40:90,.3,.16,"sawtooth");
   const ch=CHAPTERS[st.chapter];
   if(ch&&mode==="world"&&regionAt(m.x,m.y)===REGIONS[ch.region]&&!st.chapBoss){
     st.chapKills++; if(st.chapKills>=ch.goal){ st.chapBoss=true;
       toast(`📜 劇情：${ch.boss} 出現了！`); spawnMon({boss:true,name:ch.boss,lv:ch.region*8+10,d:380,region:REGIONS[ch.region]}); } }
   if(m.boss){ st.bossKills++;
     if(mode==="boss"){ st.worldBossKills++; toast("👑 世界 BOSS 討伐成功！傳奇獎勵入袋"); giveCatCoins(10,"darkloot-worldboss"); endMode("world"); }
     else if(mode==="dungeon"){ toast("🏰 地下城通關！"); giveCatCoins(5,"darkloot-dungeon"); endMode("world"); }
     else if(mode==="nightmare"){ st.nmBest=Math.max(st.nmBest,st.nmTier); st.nmTier++;
       toast(`🌑 夢魘 ${st.nmTier-1} 層通關！解鎖夢魘 ${st.nmTier} 層`); giveCatCoins(5,"darkloot-nightmare"); endMode("world"); }
     else if(ch&&m.name===ch.boss){ const reward=500+st.chapter*600; st.gold+=reward;
       toast(`📜 ${ch.n} 完成！獎勵 ${fmt(reward)} 金`); giveCatCoins(8,"darkloot-story");
       st.chapter++; st.chapKills=0; st.chapBoss=false; if(CHAPTERS[st.chapter]) showStory(st.chapter); else toast("🌅 永夜結束，天亮了！開放世界與夢魘地牢繼續刷寶"); }
   }
   save(); refreshHud();
  }
  let coinQ=0; function giveCatCoins(n,tag){ coinQ+=n;
    if(window.MiniKit) MiniKit.giveCoins(ctx,n,tag).catch(()=>{}); }
  function damageMon(m,dmg,crit){
   m.hp-=dmg; m.flash=.14; floats.push({x:m.x+rnd(-14,14),y:m.y-m.r-8,txt:fmt(dmg)+(crit?"!":""),c:crit?"#ffd24b":"#fff",t:0,big:crit});
   const s=stats(); if(s.leech) hp=Math.min(maxHp,hp+dmg*s.leech);
   if(m.hp<=0&&!m.dead){ m.dead=true; killMon(m); }
  }
  function hurtPlayer(d){ if(hp<=0)return; hp-=d; shake=Math.max(shake,4); snd(140,60,.18,.14,"sawtooth");
   if(hp<=0){ hp=maxHp*.6; px=600;py=600; mons=[]; mode="world"; wave=0;
     toast("💀 你倒下了……在灰燼荒原醒來，裝備與進度都在"); refreshHud(); } }

  // ---------- UI ----------
  let cv,c2,HUD,PANEL;
  function boot(){
   el.innerHTML=`<div class="dlWrap">
    <div class="dlHud" id="dlHud"></div>
    <canvas id="dlCv"></canvas>
    <div class="dlQuest" id="dlQuest"></div>
    <div class="dlSkills" id="dlSkills"></div>
    <button class="dlPotion" id="dlPotion">🧪</button>
    <div class="dlPanel hidden" id="dlPanel"></div>
    <nav class="dlNav">${[["battle","⚔️ 戰鬥"],["story","📜 劇情"],["map","🗺️ 地圖"],["gear","🎒 裝備"],["tree","🌳 技能"],["para","🌟 巔峰"]]
      .map(t=>`<button data-tab="${t[0]}" class="${t[0]==="battle"?"on":""}">${t[1]}</button>`).join("")}</nav></div>`;
   cv=el.querySelector("#dlCv"); c2=cv.getContext("2d");
   HUD=el.querySelector("#dlHud"); PANEL=el.querySelector("#dlPanel");
   const resize=()=>{ const r=cv.parentElement.getBoundingClientRect();
     cv.width=r.width*devicePixelRatio; cv.height=r.height*devicePixelRatio;
     cv.style.width=r.width+"px"; cv.style.height=r.height+"px"; };
   resize(); window.addEventListener("resize",resize);
   el.querySelectorAll(".dlNav button").forEach(b=>b.addEventListener("click",()=>{
     tab=b.dataset.tab; el.querySelectorAll(".dlNav button").forEach(x=>x.classList.toggle("on",x===b));
     if(tab==="battle"){PANEL.classList.add("hidden");} else renderPanel(); }));
   el.querySelector("#dlPotion").addEventListener("click",usePotion);
   bindInput(); buildSkills();
   (async()=>{ try{ const r=await ctx.getState(KEY); st=norm(r&&r.state); }catch(e){ st=defState(); }
     loaded=true; maxHp=stats().hp; hp=maxHp; offlineGain(); refreshHud(); buildSkills();
     if(st.cls) for(let i=0;i<7;i++) spawnMon({d:rnd(240,430)});
     if(!st.cls) renderPanel("class"); else if(!st.storySeen[0]) showStory(0);
     dirty=true; })();
   let last=performance.now();
   const loop=now=>{ if(!alive)return; const dt=Math.min(.05,(now-last)/1000); last=now;
     tick(dt); draw(); raf=requestAnimationFrame(loop); };
   raf=requestAnimationFrame(loop);
   every(refreshHud,1000);
  }
  function offlineGain(){ // L 放置刷寶：離線收益（上限 8 小時）
   const mins=Math.min(480,(Date.now()-(st.lastSeen||Date.now()))/60000);
   if(mins<5||!st.cls) return;
   const g=Math.round(mins*(6+st.lv*2.2)), xp=Math.round(mins*(10+st.lv*3));
   st.gold+=g; gainXp(xp);
   let lootTxt=""; if(mins>60){ const it=makeItem(st.lv,stats().luck); if(st.inv.length<60){st.inv.push(it);lootTxt=`・裝備「${it.name}」`;} }
   later(()=>toast(`🌙 放置收益 ${Math.floor(mins)} 分鐘：+${fmt(g)} 金・+${fmt(xp)} 經驗${lootTxt}`),600);
  }
  function usePotion(){ if(st.potions<=0){toast("🧪 藥水用完了，擊殺精英或 BOSS 補充");return;}
   if(hp>=maxHp)return; st.potions--; hp=Math.min(maxHp,hp+maxHp*.5); snd(520,880,.25,.12); save(); refreshHud(); }
  function refreshHud(){ if(!HUD||!loaded)return; const s=stats(); maxHp=s.hp; hp=Math.min(hp,maxHp);
   const ch=CHAPTERS[st.chapter];
   HUD.innerHTML=`<div class="dlHudL"><b>${cls().icon} ${ctx.esc(ctx.me.name||"我")} Lv.${st.lv}${st.paragon?` 🌟${st.paragon}`:""}</b>
    <div class="dlBar hp"><i style="width:${clamp(hp/maxHp*100,0,100)}%"></i><span>${fmt(hp)} / ${fmt(maxHp)}</span></div>
    <div class="dlBar xp"><i style="width:${st.lv>=50?clamp(st.pxp/(xpNeed(50)*1.5)*100,0,100):clamp(st.xp/xpNeed(st.lv)*100,0,100)}%"></i></div></div>
    <div class="dlHudR">🪙 ${fmt(st.gold)}<br>⚔️ ${fmt(s.atk)}${bloodActive()?"<br><b style='color:#ff5a6e'>🩸 血月進行中</b>":""}</div>`;
   const q=el.querySelector("#dlQuest");
   q.innerHTML= mode!=="world" ? (mode==="boss"?"👑 世界 BOSS 討伐中":mode==="nightmare"?`🌑 夢魘地牢 ${st.nmTier} 層`:`🏰 地下城 第 ${wave} 波`)
     : ch?`📜 ${ch.n}<br>${st.chapBoss?"擊敗 "+ch.boss:`在${REGIONS[ch.region].n}擊殺 ${Math.min(st.chapKills,ch.goal)}/${ch.goal}`}`
     :"🌅 劇情全通關・自由刷寶";
   const pot=el.querySelector("#dlPotion"); if(pot)pot.textContent=`🧪${st.potions}`;
  }
  function buildSkills(){ const box=el.querySelector("#dlSkills"); if(!box)return;
   box.innerHTML=cls().skills.map((s,i)=>`<button class="dlSkill" data-sk="${i}" title="${s[0]}">${s[1]}<em></em></button>`).join("");
   box.querySelectorAll("[data-sk]").forEach(b=>b.addEventListener("pointerdown",e=>{e.preventDefault();castSkill(+b.dataset.sk);}));
  }
  function castSkill(i){ if(cds[i]>0||hp<=0)return; const sk=cls().skills[i],s=stats(); cds[i]=sk[2];
   const near=mons.filter(m=>!m.dead).sort((a,b)=>dist(a,{x:px,y:py})-dist(b,{x:px,y:py}));
   snd(300+i*140,900+i*200,.3,.14);
   if(sk[3]===0){ if(i===2&&cls().k==="barb"){mons.forEach(m=>{if(dist(m,{x:px,y:py})<240)m.slow=3;});burst(px,py,"#ffb03a",30);}
     else {hp=Math.min(maxHp,hp+maxHp*.35);burst(px,py,"#ffd24b",30);toast("🛡️ 聖盾庇護・回復生命");} return; }
   const radius=i===3?330:210;
   let hit=0; mons.forEach(m=>{ if(!m.dead&&dist(m,{x:px,y:py})<radius+m.r){
     const crit=Math.random()<s.crit; damageMon(m,s.atk*sk[3]*rnd(.9,1.1)*(crit?1+s.critd:1),crit); hit++;
     if(cls().k==="mage"&&i===2)m.slow=2.5; } });
   burst(px,py,cls().color,i===3?90:46); rings.push({x:px,y:py,r:18,max:radius,c:cls().color,t:0}); rings.push({x:px,y:py,r:6,max:radius*.62,c:'#ffffff',t:0}); shake=Math.max(shake,i===3?9:4);
   floats.push({x:px,y:py-70,txt:sk[1]+" "+sk[0],c:cls().color,t:0,big:true});
   if(!hit&&near.length) projs.push({x:px,y:py,tx:near[0].x,ty:near[0].y,t:0,c:cls().color});
   refreshHud();
  }
  function endMode(m){ mode=m; wave=0; mons=mons.filter(x=>false); aoes=[]; px=600;py=600; refreshHud(); }
  function enterMode(m){ mode=m; wave=0; mons=[]; aoes=[]; px=1200;py=1200; hp=maxHp;
   if(m==="dungeon"){ wave=1; for(let i=0;i<8;i++)spawnMon({d:rnd(260,420),lv:st.lv}); toast("🏰 地下城：清完 3 波 + BOSS"); }
   if(m==="nightmare"){ wave=1; for(let i=0;i<10;i++)spawnMon({d:rnd(260,440),lv:st.lv+st.nmTier*3});
     toast(`🌑 夢魘地牢 ${st.nmTier} 層：怪物更強、掉寶更好`); }
   if(m==="boss"){ bossRef=spawnMon({boss:true,name:"永夜巨像・卡恩",lv:Math.max(20,st.lv+8),x:1200,y:900});
     bossRef.maxHp*=6; bossRef.hp=bossRef.maxHp; toast("👑 世界 BOSS「永夜巨像・卡恩」降臨！躲開紅圈"); }
   tab="battle"; PANEL.classList.add("hidden");
   el.querySelectorAll(".dlNav button").forEach(x=>x.classList.toggle("on",x.dataset.tab==="battle"));
   refreshHud();
  }
  function showStory(i){ const ch=CHAPTERS[i]; if(!ch)return; st.storySeen[i]=1; save();
   PANEL.classList.remove("hidden");
   PANEL.innerHTML=`<div class="dlCard"><h3>📜 ${ch.n}</h3><p class="dlStory">${ch.text}</p>
    <p>目標：在<b>${REGIONS[ch.region].n}</b>擊殺 ${ch.goal} 隻怪物，再擊敗 <b>${ch.boss}</b></p>
    <button class="dlBtn" id="dlStoryGo">前往${REGIONS[ch.region].n} ⚔️</button></div>`;
   PANEL.querySelector("#dlStoryGo").addEventListener("click",()=>{
     const r=REGIONS[ch.region]; px=r.x+r.w/2; py=r.y+r.h/2; mode="world"; mons=[];
     PANEL.classList.add("hidden"); tab="battle"; refreshHud(); });
  }
  function renderPanel(force){
   const p=force||tab; PANEL.classList.remove("hidden"); const s=stats();
   if(p==="class"){ PANEL.innerHTML=`<div class="dlCard"><h3>⚔️ 選擇職業（五大職業）</h3>
     <p>你的貓將踏入永夜之地。職業決定武器、技能與戰鬥風格，之後可在劇情頁免費轉職。</p>
     <div class="dlGrid">${CLASSES.map(c=>`<button class="dlPick" data-cls="${c.k}" style="border-color:${c.color}">
       <b style="color:${c.color}">${c.icon} ${c.n}</b><span>武器：${c.weapon}</span>
       <span>${c.skills.map(x=>x[1]+x[0]).join("・")}</span></button>`).join("")}</div></div>`;
     PANEL.querySelectorAll("[data-cls]").forEach(b=>b.addEventListener("click",()=>{
       st.cls=b.dataset.cls; hp=maxHp=stats().hp; save(); buildSkills(); PANEL.classList.add("hidden");
       toast(`${cls().icon} 成為${cls().n}！`); showStory(0); refreshHud(); }));
     return; }
   if(p==="story"){ const ch=CHAPTERS[st.chapter];
     PANEL.innerHTML=`<div class="dlCard"><h3>📜 劇情戰役</h3>
     ${CHAPTERS.map((c,i)=>`<div class="dlRow ${i<st.chapter?"done":i===st.chapter?"cur":""}">
       <b>${i<st.chapter?"✅":i===st.chapter?"▶️":"🔒"} ${c.n}</b><span>${REGIONS[c.region].n}・BOSS ${c.boss}</span></div>`).join("")}
     ${ch?`<p class="dlStory">${ch.text}</p><button class="dlBtn" id="dlGoChap">前往${REGIONS[ch.region].n}</button>`
          :"<p>🌅 永夜已結束。開放世界、夢魘地牢與世界 BOSS 等你繼續刷寶。</p>"}
     <h4>轉職（免費）</h4><div class="dlGrid">${CLASSES.map(c=>`<button class="dlPick sm" data-cls="${c.k}">${c.icon} ${c.n}</button>`).join("")}</div></div>`;
     const go=PANEL.querySelector("#dlGoChap"); if(go)go.addEventListener("click",()=>showStory(st.chapter));
     PANEL.querySelectorAll("[data-cls]").forEach(b=>b.addEventListener("click",()=>{
       st.cls=b.dataset.cls; hp=maxHp=stats().hp; save(); buildSkills(); renderPanel(); refreshHud(); }));
     return; }
   if(p==="map"){ const bloodIn=Math.max(0,Math.ceil((bloodNext-Date.now())/1000));
     PANEL.innerHTML=`<div class="dlCard"><h3>🗺️ 開放世界・永夜之地</h3>
     <div class="dlGrid">${REGIONS.map((r,i)=>`<button class="dlPick" data-reg="${i}" style="background:${r.c2}">
       <b>${r.n}</b><span>建議 Lv.${r.lv}+・${r.mons.join("／")}</span></button>`).join("")}</div>
     <h4>挑戰</h4>
     <button class="dlBtn" id="dlDungeon">🏰 地下城（3 波 + BOSS）</button>
     <button class="dlBtn" id="dlNightmare">🌑 夢魘地牢 ${st.nmTier} 層（最高通關 ${st.nmBest} 層）</button>
     <button class="dlBtn" id="dlWorldBoss">👑 世界 BOSS・永夜巨像</button>
     <button class="dlBtn" id="dlBlood">${bloodActive()?"🩸 血月進行中！掉寶與金幣大增":bloodIn>0?`🩸 血月事件（${bloodIn} 秒後降臨）`:"🩸 血月已降臨・點擊開啟"}</button>
     <p>🩸 血月碎片 ${st.bloodShards}・血月期間怪物更強、掉寶與金幣 +80%</p>
     <label class="dlAuto"><input type="checkbox" id="dlAuto" ${st.auto?"checked":""}> 🤖 放置刷寶（自動戰鬥）</label>
     <p class="dlHint">離線也會累積放置收益（上限 8 小時），回來自動領取。</p></div>`;
     PANEL.querySelectorAll("[data-reg]").forEach(b=>b.addEventListener("click",()=>{
       const r=REGIONS[+b.dataset.reg]; px=r.x+r.w/2;py=r.y+r.h/2;mode="world";mons=[];
       PANEL.classList.add("hidden");tab="battle";refreshHud();toast("🗺️ 抵達"+r.n);}));
     PANEL.querySelector("#dlDungeon").addEventListener("click",()=>enterMode("dungeon"));
     PANEL.querySelector("#dlNightmare").addEventListener("click",()=>enterMode("nightmare"));
     PANEL.querySelector("#dlWorldBoss").addEventListener("click",()=>enterMode("boss"));
     PANEL.querySelector("#dlBlood").addEventListener("click",()=>{ if(bloodActive())return;
       if(Date.now()<bloodNext){toast("🩸 血月還沒升起，再等一下");return;}
       bloodUntil=Date.now()+180000; bloodNext=bloodUntil+300000; st.bloodClears++;
       PANEL.classList.add("hidden");tab="battle";toast("🩸 血月降臨！怪物狂暴、掉寶大增 3 分鐘");refreshHud(); });
     PANEL.querySelector("#dlAuto").addEventListener("change",e=>{st.auto=e.target.checked;save();
       toast(st.auto?"🤖 放置刷寶開啟：自動找怪、放技能":"🤖 放置刷寶關閉");});
     return; }
   if(p==="gear"){ const eq=SLOTS.map(sl=>{const it=st.gear[sl.k];
       return `<div class="dlItem" style="border-color:${it?RAR[it.rar].c:"#444"}"><b>${sl.icon} ${sl.n}</b>
       ${it?`<span style="color:${RAR[it.rar].c}">${it.name}（${RAR[it.rar].n} Lv.${it.ilvl}）</span>
       <span>戰力 ${fmt(itemPower(it))}・${it.aff.map(a=>a.n+"+"+Math.round(a.v*100)+"%").join(" ")||"無詞綴"}</span>`:"<span>未裝備</span>"}</div>`;}).join("");
     PANEL.innerHTML=`<div class="dlCard"><h3>🎒 裝備詞綴</h3>
     <p>攻擊 ${fmt(s.atk)}・生命 ${fmt(s.hp)}・暴擊 ${Math.round(s.crit*100)}%・暴傷 +${Math.round(s.critd*100)}%・幸運 +${Math.round(s.luck*100)}%</p>
     ${eq}<h4>背包 ${st.inv.length}/60（點裝備穿上・分解換金幣）</h4>
     ${st.inv.length?st.inv.map((it,i)=>`<div class="dlItem" style="border-color:${RAR[it.rar].c}">
       <b style="color:${RAR[it.rar].c}">${SLOTS.find(x=>x.k===it.slot).icon} ${it.name}</b>
       <span>${RAR[it.rar].n} Lv.${it.ilvl}・戰力 ${fmt(itemPower(it))}${st.gear[it.slot]?"（身上 "+fmt(itemPower(st.gear[it.slot]))+"）":""}</span>
       <span>${it.aff.map(a=>a.n+"+"+Math.round(a.v*100)+"%").join(" ")||"無詞綴"}</span>
       <span><button class="dlMini" data-equip="${i}">穿上</button>
       <button class="dlMini" data-salv="${i}">分解 +${fmt(20+it.ilvl*6*(it.rar+1))}金</button></span></div>`).join("")
       :"<p>背包空空的，去打怪掉裝備吧 ⚔️</p>"}
     <button class="dlBtn" id="dlSalvWeak">🧹 一鍵分解弱裝</button></div>`;
     PANEL.querySelectorAll("[data-equip]").forEach(b=>b.addEventListener("click",()=>{
       const it=st.inv.splice(+b.dataset.equip,1)[0]; const old=st.gear[it.slot];
       st.gear[it.slot]=it; if(old)st.inv.push(old); hp=maxHp=stats().hp; save(); renderPanel(); refreshHud(); snd(660,990,.2,.12); }));
     PANEL.querySelectorAll("[data-salv]").forEach(b=>b.addEventListener("click",()=>{
       const it=st.inv.splice(+b.dataset.salv,1)[0]; st.gold+=20+it.ilvl*6*(it.rar+1); save(); renderPanel(); refreshHud(); }));
     PANEL.querySelector("#dlSalvWeak").addEventListener("click",()=>{
       let n=0,g=0; st.inv=st.inv.filter(it=>{ const cur=st.gear[it.slot];
         if(cur&&itemPower(it)<=itemPower(cur)){n++;g+=20+it.ilvl*6*(it.rar+1);return false;} return true; });
       st.gold+=g; save(); renderPanel(); refreshHud(); toast(n?`🧹 分解 ${n} 件弱裝 +${fmt(g)} 金`:"沒有比身上弱的裝備"); });
     return; }
   if(p==="tree"){ PANEL.innerHTML=`<div class="dlCard"><h3>🌳 技能樹</h3>
     <p>技能點：<b>${st.skillPts}</b>（升級獲得）・${cls().icon} ${cls().n}專屬技能：${cls().skills.map(x=>x[1]+x[0]).join("・")}</p>
     ${TREE.map((t,i)=>{ const lv=st.skills[i]||0, tier=t[2];
       const prev=tier===0||TREE.some((x,j)=>x[2]===tier-1&&(st.skills[j]||0)>0);
       return `<div class="dlRow"><b>${"★".repeat(lv)}${"☆".repeat(3-lv)} ${t[0]}</b><span>${t[1]}${prev?"":"・需先點上一層"}</span>
       <button class="dlMini" data-tree="${i}" ${lv>=3||st.skillPts<=0||!prev?"disabled":""}>升級</button></div>`;}).join("")}
     <button class="dlBtn" id="dlRespec">↩️ 重置技能樹（免費）</button></div>`;
     PANEL.querySelectorAll("[data-tree]").forEach(b=>b.addEventListener("click",()=>{
       const i=+b.dataset.tree; if(st.skillPts<=0||(st.skills[i]||0)>=3)return;
       st.skills[i]=(st.skills[i]||0)+1; st.skillPts--; hp=maxHp=stats().hp; save(); renderPanel(); refreshHud(); snd(740,1180,.2,.12); }));
     PANEL.querySelector("#dlRespec").addEventListener("click",()=>{
       st.skillPts+=Object.values(st.skills).reduce((a,b)=>a+b,0); st.skills={}; save(); renderPanel(); refreshHud(); });
     return; }
   if(p==="para"){ const used=Object.values(st.pAlloc).reduce((a,b)=>a+b,0), left=st.paragon-used;
     const boards=[["str","💪 力量","攻擊 +1%/點"],["vit","❤️ 堅韌","生命 +1.2%/點"],
       ["luck","🍀 幸運","幸運 +1%/點"],["spd","⚡ 疾風","移速與攻速提升"]];
     PANEL.innerHTML=`<div class="dlCard"><h3>🌟 巔峰成長</h3>
     <p>Lv.50 滿級後經驗轉為巔峰等級。目前巔峰 <b>${st.paragon}</b>・可用點數 <b>${left}</b></p>
     ${boards.map(b=>`<div class="dlRow"><b>${b[1]} ${st.pAlloc[b[0]]}</b><span>${b[2]}</span>
       <button class="dlMini" data-para="${b[0]}" ${left<=0?"disabled":""}>+1</button></div>`).join("")}
     <p>累計擊殺 ${fmt(st.kills)}・BOSS ${fmt(st.bossKills)}・世界 BOSS ${fmt(st.worldBossKills)}・夢魘最高 ${st.nmBest} 層</p></div>`;
     PANEL.querySelectorAll("[data-para]").forEach(b=>b.addEventListener("click",()=>{
       if(st.paragon-Object.values(st.pAlloc).reduce((a,x)=>a+x,0)<=0)return;
       st.pAlloc[b.dataset.para]++; hp=maxHp=stats().hp; save(); renderPanel(); refreshHud(); }));
     return; }
  }
  function bindInput(){
   const pos=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};};
   cv.addEventListener("pointerdown",e=>{audio();const p=pos(e);joy={sx:p.x,sy:p.y,x:p.x,y:p.y,id:e.pointerId};cv.setPointerCapture(e.pointerId);});
   cv.addEventListener("pointermove",e=>{if(joy&&e.pointerId===joy.id){const p=pos(e);joy.x=p.x;joy.y=p.y;}});
   const end=e=>{if(joy&&e.pointerId===joy.id)joy=null;};
   cv.addEventListener("pointerup",end); cv.addEventListener("pointercancel",end);
   window.addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;
     if(e.key>="1"&&e.key<="4")castSkill(+e.key-1); if(e.key.toLowerCase()==="q")usePotion();});
   window.addEventListener("keyup",e=>{keys[e.key.toLowerCase()]=false;});
  }
  function tick(dt){
   if(!loaded||!st.cls)return; const s=stats(); maxHp=s.hp;
   cds=cds.map(c=>Math.max(0,c-dt)); atkCd-=dt; shake=Math.max(0,shake-dt*22);
   // 血月自動降臨提示
   if(!bloodActive()&&Date.now()>=bloodNext&&bloodNext>0){ /* 等玩家在地圖開啟，避免突然被打 */ }
   // 移動
   let mx=0,my=0;
   if(keys.w||keys.arrowup)my-=1; if(keys.s||keys.arrowdown)my+=1;
   if(keys.a||keys.arrowleft)mx-=1; if(keys.d||keys.arrowright)mx+=1;
   if(joy){ const dx=joy.x-joy.sx,dy=joy.y-joy.sy,d=Math.hypot(dx,dy);
     if(d>12){mx=dx/d;my=dy/d;} }
   const near=mons.filter(m=>!m.dead).sort((a,b)=>dist(a,{x:px,y:py})-dist(b,{x:px,y:py}))[0];
   if(auto()&&!mx&&!my&&near){ const d=dist(near,{x:px,y:py});
     if(d>s.range*.8){mx=(near.x-px)/d;my=(near.y-py)/d;}
     cds.forEach((c,i)=>{if(c<=0&&d<300)castSkill(i);});
     if(hp<maxHp*.35&&st.potions>0)usePotion(); }
   if(mx||my){ const d=Math.hypot(mx,my); px=clamp(px+mx/d*s.spd*dt,24,2376); py=clamp(py+my/d*s.spd*dt,24,2376);
     face=mx<0?-1:mx>0?1:face; walkT+=dt*9; }
   // 普攻
   if(atkCd<=0&&near&&dist(near,{x:px,y:py})<=s.range+near.r){ atkCd=1/(1.6*s.aspd);
     const crit=Math.random()<s.crit;
     projs.push({x:px,y:py-20,tx:near.x,ty:near.y,t:0,c:cls().color});
     damageMon(near,s.atk*rnd(.9,1.1)*(crit?1+s.critd:1),crit); snd(500,240,.08,.05); }
   // 生成怪物
   spawnT-=dt; const cap=mode==="world"?(bloodActive()?26:16):22;
   if(spawnT<=0&&mons.filter(m=>!m.dead).length<cap){ spawnT=bloodActive()?.7:1.25;
     if(mode==="world")spawnMon({}); else if(mode!=="boss"&&wave>0&&mons.every(m=>m.dead)){
       wave++; if(wave<=3){ for(let i=0;i<7+wave*3;i++)spawnMon({d:rnd(280,460),lv:st.lv+(mode==="nightmare"?st.nmTier*3:wave*2)});
         toast(mode==="nightmare"?`🌑 夢魘第 ${wave} 波`:`🏰 地下城第 ${wave} 波`); }
       else { spawnMon({boss:true,name:mode==="nightmare"?"夢魘君主":"地下城領主",
         lv:st.lv+(mode==="nightmare"?st.nmTier*4:6),d:420}); wave=99; toast("👹 BOSS 出現！"); } } }
   // 怪物 AI
   mons.forEach(m=>{ if(m.dead)return; m.atkCd-=dt; if(m.flash>0)m.flash-=dt; m.wob=(m.wob||0)+dt*7; if(m.slow>0)m.slow-=dt;
     const d=dist(m,{x:px,y:py});
     if(d>m.r+30){ const sp=m.spd*(m.slow>0?.45:1)*(m.affix==="加速"?1.5:1);
       m.x+=(px-m.x)/d*sp*dt; m.y+=(py-m.y)/d*sp*dt; }
     else if(m.atkCd<=0){ m.atkCd=m.boss?1.1:1.4; hurtPlayer(m.dmg*rnd(.8,1.2));
       if(m.affix==="吸血")m.hp=Math.min(m.maxHp,m.hp+m.dmg); }
     if(m.boss&&mode==="boss"&&Math.random()<dt*.35)
       aoes.push({x:px+rnd(-90,90),y:py+rnd(-90,90),r:rnd(70,120),t:1.15});
     if(d>900&&mode==="world"&&!m.boss)m.dead=true; });
   mons=mons.filter(m=>!m.dead);
   aoes.forEach(a=>{a.t-=dt; if(a.t<=0&&!a.done){a.done=true;burst(a.x,a.y,"#ff5a3c",34);shake=8;
     if(Math.hypot(px-a.x,py-a.y)<a.r)hurtPlayer(30+st.lv*2.4);}});
   aoes=aoes.filter(a=>!a.done);
   // 掉落拾取
   loots.forEach(l=>{l.t+=dt; if(Math.hypot(px-l.x,py-l.y)<54&&!l.got){l.got=true;
     if(st.inv.length<60){st.inv.push(l.it);toast(`🎒 拾取 ${RAR[l.it.rar].n}「${l.it.name}」戰力 ${fmt(itemPower(l.it))}`);}
     else {st.gold+=100;toast("🎒 背包滿了，裝備自動分解 +100 金");}
     snd(880,1320,.18,.1); save();}});
   loots=loots.filter(l=>!l.got&&l.t<60);
   parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=420*dt;p.life-=dt;}); parts=parts.filter(p=>p.life>0);
   projs.forEach(p=>{p.t+=dt*5;p.x+=(p.tx-p.x)*dt*14;p.y+=(p.ty-p.y)*dt*14;}); projs=projs.filter(p=>p.t<1);
   floats.forEach(f=>{f.y-=42*dt;f.t+=dt;}); floats=floats.filter(f=>f.t<1);
   rings.forEach(r=>{r.t+=dt*2.1;r.r=18+(r.max-18)*Math.min(1,r.t);}); rings=rings.filter(r=>r.t<1);
   hp=Math.min(maxHp,hp+maxHp*.004*dt);
   // 技能 CD 顯示
   const box=el.querySelector("#dlSkills");
   if(box)box.querySelectorAll(".dlSkill").forEach((b,i)=>{const em=b.querySelector("em");
     em.textContent=cds[i]>0?Math.ceil(cds[i]):""; b.classList.toggle("cd",cds[i]>0);});
  }
  function draw(){
   if(!cv)return; const W=cv.width/devicePixelRatio,H=cv.height/devicePixelRatio;
   const now=performance.now()/1000;
   c2.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
   const camX=clamp(px-W/2,0,Math.max(0,2400-W)),camY=clamp(py-H/2,0,Math.max(0,2400-H));
   const sx=shake?rnd(-shake,shake):0,sy=shake?rnd(-shake,shake):0;
   const blood=bloodActive();
   const bg=c2.createRadialGradient(W/2,H*.42,60,W/2,H/2,Math.max(W,H)*.85);
   bg.addColorStop(0,blood?"#33101e":"#1d1229"); bg.addColorStop(1,"#07040d");
   c2.fillStyle=bg;c2.fillRect(0,0,W,H);
   c2.save();c2.translate(-camX+sx,-camY+sy);
   const prop=(x,y,kind,rg,i)=>{
     const fl=.72+.28*Math.sin(now*7+i*1.7);
     if(kind===0){ // 枯樹
       c2.strokeStyle="rgba(16,9,14,.92)";c2.lineCap="round";
       c2.lineWidth=8;c2.beginPath();c2.moveTo(x,y);c2.quadraticCurveTo(x+3,y-26,x+5,y-48);c2.stroke();
       c2.lineWidth=4.5;c2.beginPath();c2.moveTo(x+4,y-34);c2.lineTo(x-22,y-56);c2.moveTo(x+5,y-42);c2.lineTo(x+28,y-64);
       c2.moveTo(x-12,y-47);c2.lineTo(x-26,y-66);c2.moveTo(x+18,y-55);c2.lineTo(x+24,y-76);c2.stroke();
       c2.fillStyle="rgba(0,0,0,.35)";c2.beginPath();c2.ellipse(x,y+3,24,7,0,0,7);c2.fill();
     } else if(kind===1){ // 岩石+苔光
       c2.fillStyle="rgba(0,0,0,.4)";c2.beginPath();c2.ellipse(x,y+4,26,9,0,0,7);c2.fill();
       const g=c2.createLinearGradient(x,y-24,x,y+8);g.addColorStop(0,"#5a5468");g.addColorStop(1,"#241e30");
       c2.fillStyle=g;c2.beginPath();c2.moveTo(x-24,y+6);c2.lineTo(x-14,y-16);c2.lineTo(x+4,y-25);c2.lineTo(x+23,y-8);c2.lineTo(x+18,y+7);c2.closePath();c2.fill();
       c2.strokeStyle="rgba(255,255,255,.16)";c2.lineWidth=2;c2.beginPath();c2.moveTo(x-14,y-16);c2.lineTo(x+2,y-4);c2.lineTo(x+18,y+5);c2.stroke();
     } else if(kind===2){ // 墓碑
       c2.fillStyle="rgba(0,0,0,.4)";c2.beginPath();c2.ellipse(x,y+4,18,6,0,0,7);c2.fill();
       const g=c2.createLinearGradient(x,y-34,x,y+4);g.addColorStop(0,"#9a94a8");g.addColorStop(1,"#4a4458");
       c2.fillStyle=g;c2.beginPath();c2.moveTo(x-11,y+3);c2.lineTo(x-11,y-22);c2.arc(x,y-22,11,Math.PI,0);c2.lineTo(x+11,y+3);c2.closePath();c2.fill();
       c2.strokeStyle="rgba(20,14,28,.55)";c2.lineWidth=2;c2.beginPath();c2.moveTo(x-6,y-20);c2.lineTo(x+6,y-20);c2.moveTo(x,y-27);c2.lineTo(x,y-9);c2.stroke();
     } else if(kind===3){ // 火盆/餘燼光源
       const col=rg===REGIONS[4]?"190,110,255":rg===REGIONS[3]?"120,200,255":rg===REGIONS[1]?"110,255,170":"255,140,60";
       const halo=c2.createRadialGradient(x,y-12,2,x,y-12,58*fl);
       halo.addColorStop(0,`rgba(${col},.5)`);halo.addColorStop(1,`rgba(${col},0)`);
       c2.fillStyle=halo;c2.beginPath();c2.arc(x,y-12,58*fl,0,7);c2.fill();
       c2.fillStyle="#2c2136";c2.beginPath();c2.moveTo(x-13,y-8);c2.lineTo(x+13,y-8);c2.lineTo(x+7,y+6);c2.lineTo(x-7,y+6);c2.closePath();c2.fill();
       c2.strokeStyle="#ffb03a";c2.lineWidth=2;c2.beginPath();c2.moveTo(x-13,y-8);c2.lineTo(x+13,y-8);c2.stroke();
       c2.fillStyle=`rgba(${col},.95)`;c2.beginPath();
       c2.moveTo(x,y-30*fl);c2.quadraticCurveTo(x+9,y-16,x+4,y-9);c2.quadraticCurveTo(x,y-5,x-4,y-9);
       c2.quadraticCurveTo(x-9,y-16,x,y-30*fl);c2.fill();
       c2.fillStyle="#fff3c4";c2.beginPath();c2.ellipse(x,y-14,3.2,6*fl,0,0,7);c2.fill();
     } else if(kind===4){ // 水晶
       const col=rg===REGIONS[4]?"#c77dff":rg===REGIONS[3]?"#7fd4ff":rg===REGIONS[2]?"#ff5a8a":"#7be3c3";
       c2.save();c2.shadowColor=col;c2.shadowBlur=16*fl;c2.fillStyle=col;
       [[0,-34,9],[-13,-20,6],[13,-24,7]].forEach(c=>{c2.globalAlpha=.82;
         c2.beginPath();c2.moveTo(x+c[0],y+c[1]);c2.lineTo(x+c[0]+c[2],y);c2.lineTo(x+c[0]-c[2],y);c2.closePath();c2.fill();});
       c2.restore();c2.globalAlpha=1;
       c2.fillStyle="rgba(255,255,255,.75)";c2.beginPath();c2.moveTo(x,y-34);c2.lineTo(x+3,y-8);c2.lineTo(x-2,y-8);c2.closePath();c2.fill();
     } else { // 草叢/骨頭/蘑菇
       c2.strokeStyle=rg===REGIONS[1]?"rgba(90,200,140,.55)":"rgba(190,170,140,.4)";c2.lineWidth=2.4;c2.lineCap="round";
       for(let b=-2;b<=2;b++){c2.beginPath();c2.moveTo(x+b*5,y);c2.quadraticCurveTo(x+b*7,y-12,x+b*10,y-19-Math.abs(b)*2);c2.stroke();}
       if(i%12===5){c2.fillStyle="#e8dcc8";c2.save();c2.translate(x+16,y-2);c2.rotate(.6);
         c2.fillRect(-11,-2.5,22,5);[-11,11].forEach(o=>{c2.beginPath();c2.arc(o,-4,4,0,7);c2.arc(o,4,4,0,7);c2.fill();});c2.restore();}
     }
   };
   if(mode==="world"){
     REGIONS.forEach(r=>{
       const g=c2.createRadialGradient(r.x+r.w/2,r.y+r.h/2,80,r.x+r.w/2,r.y+r.h/2,r.w*.72);
       if(r===REGIONS[4]){g.addColorStop(0,"rgba(58,34,92,.96)");g.addColorStop(.68,"rgba(30,17,52,.92)");g.addColorStop(1,"rgba(13,8,22,0)");}
       else{g.addColorStop(0,r.c2);g.addColorStop(.62,r.c);g.addColorStop(1,"#140c1e");}
       c2.fillStyle=g;c2.fillRect(r.x,r.y,r.w,r.h);
       // 地面紋理斑塊
       for(let i=0;i<90;i++){const x=r.x+((i*271+((i*37)%180))%r.w),y=r.y+((i*431+((i*53)%180))%r.h);
         if(x<camX-90||x>camX+W+90||y<camY-90||y>camY+H+90)continue;
         c2.fillStyle=i%3?"rgba(0,0,0,.10)":"rgba(255,255,255,.05)";
         c2.beginPath();c2.ellipse(x,y,24+(i%5)*10,11+(i%4)*5,(i%7)*.4,0,7);c2.fill();
         c2.fillStyle="rgba(255,220,170,.16)";for(let d=0;d<5;d++){c2.beginPath();c2.arc(x+((i*31+d*47)%70)-35,y+((i*17+d*29)%36)-18,1.6,0,7);c2.fill();}}
       if(r!==REGIONS[4]){c2.strokeStyle="rgba(255,176,58,.28)";c2.lineWidth=3;c2.strokeRect(r.x+5,r.y+5,r.w-10,r.h-10);
       c2.strokeStyle="rgba(0,0,0,.45)";c2.lineWidth=8;c2.strokeRect(r.x+1,r.y+1,r.w-2,r.h-2);}
       c2.save();c2.shadowColor="rgba(0,0,0,.8)";c2.shadowBlur=8;
       c2.fillStyle="rgba(255,240,214,.5)";c2.font="900 34px serif";c2.textAlign="center";
       c2.fillText("✦ "+r.n+" ✦",r.x+r.w/2,r.y+58);c2.restore();
     });
     // 發光裂縫/符文圈
     for(let i=0;i<80;i++){const x=(i*521+160)%2400,y=(i*769+120)%2400;
       if(x<camX-120||x>camX+W+120||y<camY-120||y>camY+H+120)continue;
       const rg=regionAt(x,y),col=rg===REGIONS[4]?"199,125,255":rg===REGIONS[2]?"255,90,110":"255,150,70";
       if(i%5===0){c2.save();c2.translate(x,y);c2.rotate(now*.18+i);
         c2.strokeStyle=`rgba(${col},.4)`;c2.lineWidth=2.5;
         c2.beginPath();c2.arc(0,0,42,0,7);c2.stroke();c2.beginPath();c2.arc(0,0,31,0,7);c2.stroke();
         for(let k=0;k<6;k++){const a=k*Math.PI/3;c2.beginPath();
           c2.moveTo(Math.cos(a)*31,Math.sin(a)*31);c2.lineTo(Math.cos(a+2.1)*31,Math.sin(a+2.1)*31);c2.stroke();}
         c2.restore();}
       else{c2.strokeStyle=`rgba(${col},${.32+.18*Math.sin(now*3+i)})`;c2.lineWidth=2.6;c2.lineCap="round";
         c2.beginPath();c2.moveTo(x-34,y);c2.lineTo(x-12,y-8);c2.lineTo(x+4,y+5);c2.lineTo(x+28,y-5);c2.lineTo(x+44,y+4);c2.stroke();}}
     for(let i=0;i<780;i++){ const x=(i*397+((i*91)%140))%2400,y=(i*613+((i*57)%140))%2400;
       if(x<camX-80||x>camX+W+80||y<camY-90||y>camY+H+80)continue;
       const rg2=regionAt(x,y); let kind=i%6;
       if(rg2===REGIONS[0]&&kind===4)kind=3;
       if(rg2===REGIONS[3]&&kind===0)kind=4;
       if(rg2===REGIONS[2]&&kind===4)kind=2;
       prop(x,y,kind,rg2,i); }
   } else {
     // 華麗競技場：石磚、符文法陣、火盆柱（地下城/夢魘/世界BOSS）
     const base=mode==="nightmare"?"#241233":mode==="boss"?"#2e1218":"#241c2e";
     c2.fillStyle=base;c2.fillRect(660,660,1080,1080);
     for(let gx=700;gx<1700;gx+=100)for(let gy=700;gy<1700;gy+=100){
       if(gx<camX-110||gx>camX+W+110||gy<camY-110||gy>camY+H+110)continue;
       c2.fillStyle=((gx+gy)/100)%2?"rgba(255,255,255,.035)":"rgba(0,0,0,.18)";c2.fillRect(gx,gy,98,98);
       c2.strokeStyle="rgba(255,176,58,.13)";c2.lineWidth=2;c2.strokeRect(gx+3,gy+3,92,92);}
     c2.save();c2.translate(1200,1200);c2.rotate(now*.12);
     c2.strokeStyle=mode==="boss"?"rgba(255,90,60,.55)":"rgba(199,125,255,.5)";c2.lineWidth=4;
     [300,252,150].forEach(r=>{c2.beginPath();c2.arc(0,0,r,0,7);c2.stroke();});
     for(let k=0;k<8;k++){const a=k*Math.PI/4;c2.beginPath();
       c2.moveTo(Math.cos(a)*252,Math.sin(a)*252);c2.lineTo(Math.cos(a+2.35)*252,Math.sin(a+2.35)*252);c2.stroke();
       c2.fillStyle="#ffd24b";c2.beginPath();c2.arc(Math.cos(a)*300,Math.sin(a)*300,6,0,7);c2.fill();}
     c2.restore();
     [[760,760],[1640,760],[760,1640],[1640,1640],[1200,730],[1200,1670]].forEach((pt,i)=>prop(pt[0],pt[1],3,REGIONS[4],i*3));
     c2.strokeStyle="#ffb03a";c2.lineWidth=5;c2.strokeRect(700,700,1000,1000);
     c2.strokeStyle="rgba(0,0,0,.6)";c2.lineWidth=12;c2.strokeRect(694,694,1012,1012);
     c2.save();c2.shadowColor="#000";c2.shadowBlur=10;c2.fillStyle="rgba(255,240,214,.75)";
     c2.font="900 38px serif";c2.textAlign="center";
     c2.fillText(mode==="boss"?"👑 永夜祭壇":mode==="nightmare"?`🌑 夢魘地牢 ${st.nmTier} 層`:"🏰 地下城",1200,772);c2.restore();
   }
   // AoE 預警
   aoes.forEach(a=>{const pulse=.2+.14*Math.sin(now*16);
     c2.fillStyle=`rgba(255,60,40,${pulse})`;c2.beginPath();c2.arc(a.x,a.y,a.r,0,7);c2.fill();
     c2.strokeStyle="#ff5a3c";c2.lineWidth=3.5;c2.stroke();
     c2.strokeStyle="rgba(255,210,75,.85)";c2.lineWidth=2;c2.beginPath();
     c2.arc(a.x,a.y,a.r*clamp(a.t/1.15,0,1),0,7);c2.stroke();});
   // 技能衝擊波
   c2.save();c2.globalCompositeOperation="lighter";
   rings.forEach(r=>{c2.globalAlpha=(1-r.t)*.85;c2.strokeStyle=r.c;c2.lineWidth=7*(1-r.t)+1.5;
     c2.shadowColor=r.c;c2.shadowBlur=20;c2.beginPath();c2.ellipse(r.x,r.y,r.r,r.r*.72,0,0,7);c2.stroke();});
   c2.restore();c2.globalAlpha=1;
   // 掉落：稀有度光柱
   loots.forEach(l=>{const bob=Math.sin(l.t*5)*4,col=RAR[l.it.rar].c;
     const beam=c2.createLinearGradient(l.x,l.y-130,l.x,l.y);
     beam.addColorStop(0,"rgba(255,255,255,0)");beam.addColorStop(1,col);
     c2.save();c2.globalAlpha=.34+.14*Math.sin(now*6+l.x);c2.fillStyle=beam;
     c2.beginPath();c2.moveTo(l.x-13,l.y+6);c2.lineTo(l.x-4,l.y-128);c2.lineTo(l.x+4,l.y-128);c2.lineTo(l.x+13,l.y+6);c2.closePath();c2.fill();c2.restore();
     c2.fillStyle="rgba(0,0,0,.4)";c2.beginPath();c2.ellipse(l.x,l.y+8,20,6,0,0,7);c2.fill();
     c2.font="27px sans-serif";c2.textAlign="center";c2.shadowColor=col;c2.shadowBlur=18;
     c2.fillText(l.it.rar>=3?"👑":"🎁",l.x,l.y+bob);c2.shadowBlur=0;
     c2.font="900 12px sans-serif";c2.lineWidth=3;c2.strokeStyle="rgba(0,0,0,.85)";
     c2.strokeText(l.it.name,l.x,l.y+20+bob);c2.fillStyle=col;c2.fillText(l.it.name,l.x,l.y+20+bob);});
   // 怪物（華麗版）
   [...mons].sort((a,b)=>a.y-b.y).forEach(m=>{
     const wob=Math.sin(m.wob||0)*m.r*.06, flash=m.flash>0;
     c2.save();c2.translate(m.x,m.y+wob);
     if(m.elite||m.boss){ // 光環
       const aura=c2.createRadialGradient(0,0,m.r*.4,0,0,m.r*2.15);
       aura.addColorStop(0,m.boss?"rgba(255,110,40,.34)":"rgba(242,210,75,.26)");aura.addColorStop(1,"rgba(0,0,0,0)");
       c2.fillStyle=aura;c2.beginPath();c2.arc(0,0,m.r*2.15,0,7);c2.fill();
       c2.save();c2.rotate(now*(m.boss?.7:1.1));c2.strokeStyle=m.boss?"rgba(255,150,60,.65)":"rgba(255,220,110,.55)";
       c2.lineWidth=2.5;c2.setLineDash([12,10]);c2.beginPath();c2.ellipse(0,m.r*.72,m.r*1.35,m.r*.42,0,0,7);c2.stroke();c2.restore();}
     c2.fillStyle="rgba(0,0,0,.48)";c2.beginPath();c2.ellipse(0,m.r*.86,m.r*1.05,m.r*.36,0,0,7);c2.fill();
     // 翅膀（精英/BOSS）
     if(m.elite||m.boss){[-1,1].forEach(sd=>{const flap=Math.sin(now*6+m.x)*m.r*.16;
       const wg=c2.createLinearGradient(0,-m.r,sd*m.r*2,0);
       wg.addColorStop(0,`hsl(${m.hue} 60% 34%)`);wg.addColorStop(1,`hsl(${m.hue} 70% 13%)`);
       c2.fillStyle=wg;c2.beginPath();c2.moveTo(sd*m.r*.45,-m.r*.45);
       c2.quadraticCurveTo(sd*m.r*1.75,-m.r*1.45-flap,sd*m.r*2.05,-m.r*.25-flap);
       c2.quadraticCurveTo(sd*m.r*1.45,-m.r*.42,sd*m.r*1.5,m.r*.28);
       c2.quadraticCurveTo(sd*m.r*.95,-m.r*.05,sd*m.r*.55,m.r*.42);c2.closePath();c2.fill();
       c2.strokeStyle="rgba(0,0,0,.45)";c2.lineWidth=2;c2.stroke();});}
     // 爪子
     c2.strokeStyle=`hsl(${m.hue} 45% 24%)`;c2.lineWidth=Math.max(4,m.r*.2);c2.lineCap="round";
     [-1,1].forEach(sd=>{const sw=Math.sin((m.wob||0)+(sd>0?0:Math.PI))*m.r*.22;
       c2.beginPath();c2.moveTo(sd*m.r*.72,m.r*.25);c2.lineTo(sd*m.r*1.12,m.r*.72+sw);c2.stroke();
       c2.strokeStyle="#e8dcc8";c2.lineWidth=2.4;
       for(let k=-1;k<=1;k++){c2.beginPath();c2.moveTo(sd*m.r*1.12,m.r*.72+sw);
         c2.lineTo(sd*m.r*1.12+k*5,m.r*.72+sw+11);c2.stroke();}
       c2.strokeStyle=`hsl(${m.hue} 45% 24%)`;c2.lineWidth=Math.max(4,m.r*.2);});
     // 身體
     const g=c2.createRadialGradient(-m.r*.35,-m.r*.45,4,0,0,m.r*1.25);
     if(flash){g.addColorStop(0,"#ffffff");g.addColorStop(1,"#ffb3ab");}
     else{g.addColorStop(0,`hsl(${m.hue} 52% 48%)`);g.addColorStop(.62,`hsl(${m.hue} 58% 27%)`);g.addColorStop(1,`hsl(${m.hue} 65% 13%)`);}
     c2.fillStyle=g;c2.beginPath();c2.ellipse(0,0,m.r,m.r*1.08,0,0,7);c2.fill();
     c2.strokeStyle=m.boss?"#ff8a2a":m.elite?"#f2d24b":"rgba(0,0,0,.55)";c2.lineWidth=m.boss?5:3;c2.stroke();
     // 背棘
     c2.fillStyle=flash?"#fff":`hsl(${m.hue} 55% 18%)`;
     for(let k=-2;k<=2;k++){c2.beginPath();c2.moveTo(k*m.r*.34-m.r*.14,-m.r*.82);
       c2.lineTo(k*m.r*.34,-m.r*1.28-Math.abs(k)*2);c2.lineTo(k*m.r*.34+m.r*.14,-m.r*.82);c2.closePath();c2.fill();}
     // 角
     [-1,1].forEach(sd=>{const hg=c2.createLinearGradient(sd*m.r*.5,-m.r,sd*m.r*1.1,-m.r*1.5);
       hg.addColorStop(0,"#8a7a5f");hg.addColorStop(1,"#f4e8ce");c2.fillStyle=hg;
       c2.beginPath();c2.moveTo(sd*m.r*.52,-m.r*.72);
       c2.quadraticCurveTo(sd*m.r*1.18,-m.r*1.05,sd*m.r*1.08,-m.r*1.52);
       c2.quadraticCurveTo(sd*m.r*.72,-m.r*1.12,sd*m.r*.14,-m.r*.94);c2.closePath();c2.fill();});
     // 眼睛（發光）+ 眉
     c2.save();c2.shadowColor="#ffcf4d";c2.shadowBlur=13;c2.fillStyle=flash?"#ff3b30":"#ffcf4d";
     [-.36,.36].forEach(o=>{c2.beginPath();c2.ellipse(o*m.r,-m.r*.18,m.r*.15,m.r*.11,o>0?.35:-.35,0,7);c2.fill();});
     c2.restore();c2.fillStyle="#180a10";
     [-.36,.36].forEach(o=>{c2.beginPath();c2.ellipse(o*m.r,-m.r*.18,m.r*.045,m.r*.09,0,0,7);c2.fill();});
     c2.strokeStyle="rgba(10,5,12,.8)";c2.lineWidth=Math.max(2.5,m.r*.11);c2.lineCap="round";
     c2.beginPath();c2.moveTo(-m.r*.55,-m.r*.42);c2.lineTo(-m.r*.16,-m.r*.3);
     c2.moveTo(m.r*.55,-m.r*.42);c2.lineTo(m.r*.16,-m.r*.3);c2.stroke();
     // 血盆大口+獠牙
     c2.fillStyle="#2a0710";c2.beginPath();c2.ellipse(0,m.r*.38,m.r*.46,m.r*.3,0,0,Math.PI);c2.fill();
     c2.fillStyle="#fff6e0";
     for(let k=-2;k<=2;k++){c2.beginPath();c2.moveTo(k*m.r*.17-m.r*.07,m.r*.38);
       c2.lineTo(k*m.r*.17,m.r*(k%2?.62:.7));c2.lineTo(k*m.r*.17+m.r*.07,m.r*.38);c2.closePath();c2.fill();}
     if(m.slow>0){c2.strokeStyle="rgba(150,225,255,.9)";c2.lineWidth=3;
       c2.beginPath();c2.arc(0,0,m.r*1.16,0,7);c2.stroke();}
     c2.restore();
     // 血條與名字
     const bw=m.boss?92:70;
     c2.fillStyle="rgba(0,0,0,.62)";c2.beginPath();c2.roundRect(m.x-bw/2,m.y-m.r-27,bw,8,4);c2.fill();
     const hg2=c2.createLinearGradient(m.x-bw/2,0,m.x+bw/2,0);
     hg2.addColorStop(0,m.boss?"#ff5a2a":"#c22e3e");hg2.addColorStop(1,m.boss?"#ffb03a":"#ff7a8a");
     c2.fillStyle=hg2;c2.beginPath();c2.roundRect(m.x-bw/2+1,m.y-m.r-26,(bw-2)*clamp(m.hp/m.maxHp,0,1),6,3);c2.fill();
     c2.font="900 12px sans-serif";c2.textAlign="center";c2.lineWidth=3.5;c2.strokeStyle="rgba(0,0,0,.88)";
     const label=`${m.boss?"👑 ":m.elite?"⭐ ":""}${m.name} Lv.${m.lv}${m.affix?"・"+m.affix:""}`;
     c2.strokeText(label,m.x,m.y-m.r-33);c2.fillStyle=m.boss?"#ffd9a0":"#fff";c2.fillText(label,m.x,m.y-m.r-33); });
   // 玩家貓（華麗英雄版）
   const bob=Math.abs(Math.sin(walkT))*5, cc=cls().color;
   // 腳下光環法陣
   c2.save();c2.translate(px,py+26);c2.rotate(now*1.4);
   c2.strokeStyle=cc;c2.globalAlpha=.75;c2.lineWidth=2.6;c2.setLineDash([14,9]);
   c2.beginPath();c2.ellipse(0,0,42,15,0,0,7);c2.stroke();c2.setLineDash([]);
   c2.globalAlpha=.4;c2.beginPath();c2.ellipse(0,0,30,10.5,0,0,7);c2.stroke();c2.restore();c2.globalAlpha=1;
   const halo=c2.createRadialGradient(px,py-8,4,px,py-8,104);
   halo.addColorStop(0,cc+"55");halo.addColorStop(1,"rgba(0,0,0,0)");
   c2.fillStyle=halo;c2.beginPath();c2.arc(px,py-8,104,0,7);c2.fill();
   c2.save();c2.translate(px,py-bob);c2.scale(face*1.22,1.22);
   c2.fillStyle="rgba(0,0,0,.48)";c2.beginPath();c2.ellipse(0,32+bob,27,8.5,0,0,7);c2.fill();
   // 飄逸披風
   const sway=Math.sin(now*5.2)*5;
   const cape=c2.createLinearGradient(0,-16,0,42);cape.addColorStop(0,cc);cape.addColorStop(1,"#160c22");
   c2.fillStyle=cape;c2.beginPath();c2.moveTo(-8,-14);
   c2.quadraticCurveTo(-34-sway,8,-27-sway,40);c2.quadraticCurveTo(-12,32,-3,42);
   c2.quadraticCurveTo(4,30,12,40);c2.quadraticCurveTo(24,10,10,-14);c2.closePath();c2.fill();
   c2.strokeStyle="rgba(255,210,75,.65)";c2.lineWidth=2;c2.stroke();
   // 尾巴
   c2.strokeStyle="#e88f45";c2.lineWidth=7;c2.lineCap="round";c2.beginPath();
   c2.moveTo(-14,20);c2.quadraticCurveTo(-34,16+sway,-32,-4+sway);c2.stroke();
   c2.strokeStyle="#fff0d8";c2.lineWidth=5;c2.beginPath();c2.moveTo(-32,-4+sway);c2.lineTo(-30,-11+sway);c2.stroke();
   // 腳
   c2.fillStyle="#3a2a3e";[-11,11].forEach((o,i)=>{const step=Math.sin(walkT+(i?Math.PI:0))*5;
     c2.beginPath();c2.ellipse(o+step*.4,31,8.5,5.5,0,0,7);c2.fill();
     c2.strokeStyle="#ffd24b";c2.lineWidth=1.6;c2.stroke();});
   // 身體鎧甲
   const armor=c2.createLinearGradient(-20,-8,20,34);armor.addColorStop(0,"#f4f0e6");armor.addColorStop(.45,cc);armor.addColorStop(1,"#241631");
   c2.fillStyle=armor;c2.beginPath();c2.ellipse(0,11,20,24,0,0,7);c2.fill();
   c2.strokeStyle="#ffd24b";c2.lineWidth=2.4;c2.stroke();
   c2.fillStyle="rgba(20,12,30,.55)";c2.beginPath();c2.ellipse(0,16,12.5,15,0,0,7);c2.fill();
   c2.save();c2.shadowColor=cc;c2.shadowBlur=14;c2.fillStyle=cc;
   c2.beginPath();c2.moveTo(0,-2);c2.lineTo(7,8);c2.lineTo(0,19);c2.lineTo(-7,8);c2.closePath();c2.fill();c2.restore();
   c2.fillStyle="#fff";c2.beginPath();c2.arc(-2,5,2,0,7);c2.fill();
   // 肩甲
   [-1,1].forEach(sd=>{const sg=c2.createRadialGradient(sd*17,-8,2,sd*19,-4,13);
     sg.addColorStop(0,"#fff6dc");sg.addColorStop(.55,"#c9a24b");sg.addColorStop(1,"#6e4f1c");
     c2.fillStyle=sg;c2.beginPath();c2.arc(sd*19,-4,11,Math.PI*.95,Math.PI*2.05);c2.fill();
     c2.strokeStyle="#ffe9a8";c2.lineWidth=1.8;c2.stroke();});
   // 貓頭
   const head=c2.createRadialGradient(-6,-27,4,0,-18,22);
   head.addColorStop(0,"#ffd9a8");head.addColorStop(.6,"#f2a65a");head.addColorStop(1,"#c96f32");
   c2.fillStyle=head;c2.beginPath();c2.arc(0,-18,18.5,0,7);c2.fill();
   c2.strokeStyle="rgba(90,45,20,.5)";c2.lineWidth=1.8;c2.stroke();
   [-1,1].forEach(sd=>{c2.fillStyle="#e88f45";c2.beginPath();
     c2.moveTo(sd*14,-30);c2.lineTo(sd*21,-50);c2.lineTo(sd*1,-35);c2.closePath();c2.fill();
     c2.fillStyle="#ffb3c2";c2.beginPath();c2.moveTo(sd*13,-33);c2.lineTo(sd*17,-44);c2.lineTo(sd*6,-35);c2.closePath();c2.fill();});
   // 金冠
   const crown=c2.createLinearGradient(0,-48,0,-32);crown.addColorStop(0,"#ffe98a");crown.addColorStop(1,"#c98f1c");
   c2.fillStyle=crown;c2.beginPath();c2.moveTo(-12,-34);c2.lineTo(-13,-46);c2.lineTo(-6,-38);
   c2.lineTo(0,-49);c2.lineTo(6,-38);c2.lineTo(13,-46);c2.lineTo(12,-34);c2.closePath();c2.fill();
   c2.strokeStyle="#8a5f10";c2.lineWidth=1.4;c2.stroke();
   c2.fillStyle=cc;c2.beginPath();c2.arc(0,-37.5,3,0,7);c2.fill();
   // 臉
   c2.fillStyle="#241a2e";[-6.5,6.5].forEach(o=>{c2.beginPath();c2.ellipse(o,-19,3,3.8,0,0,7);c2.fill();
     c2.fillStyle="#fff";c2.beginPath();c2.arc(o-1,-20.5,1.1,0,7);c2.fill();c2.fillStyle="#241a2e";});
   c2.fillStyle="#ff8a9a";c2.beginPath();c2.moveTo(-2.4,-13.5);c2.lineTo(2.4,-13.5);c2.lineTo(0,-10.8);c2.closePath();c2.fill();
   c2.strokeStyle="#7a3c22";c2.lineWidth=1.8;c2.beginPath();c2.arc(-2.6,-11,2.8,.15*Math.PI,.85*Math.PI);
   c2.arc(2.6,-11,2.8,.15*Math.PI,.85*Math.PI);c2.stroke();
   c2.strokeStyle="rgba(255,255,255,.75)";c2.lineWidth=1.3;
   [-1,1].forEach(sd=>{for(let k=0;k<3;k++){c2.beginPath();c2.moveTo(sd*9,-14+k*3.4);
     c2.lineTo(sd*20,-16+k*4.4);c2.stroke();}});
   c2.fillStyle="rgba(255,140,160,.4)";[-11,11].forEach(o=>{c2.beginPath();c2.ellipse(o,-11,4.4,2.6,0,0,7);c2.fill();});
   // 發光武器（依職業色）+ 揮砍弧光
   c2.save();c2.translate(21,3);c2.rotate(-.72+Math.sin(walkT*2)*.3);
   c2.save();c2.globalAlpha=.5;c2.strokeStyle=cc;c2.lineWidth=10;c2.lineCap="round";
   c2.shadowColor=cc;c2.shadowBlur=18;c2.beginPath();c2.arc(0,0,42,-1.15,-.25);c2.stroke();c2.restore();
   const blade=c2.createLinearGradient(0,0,36,-38);blade.addColorStop(0,"#9aa6bc");blade.addColorStop(.55,"#ffffff");blade.addColorStop(1,cc);
   c2.strokeStyle=blade;c2.lineWidth=6;c2.lineCap="round";c2.shadowColor=cc;c2.shadowBlur=14;
   c2.beginPath();c2.moveTo(0,0);c2.lineTo(33,-36);c2.stroke();c2.shadowBlur=0;
   c2.strokeStyle="#ffd24b";c2.lineWidth=4;c2.beginPath();c2.moveTo(-7,4);c2.lineTo(7,-5);c2.stroke();
   c2.fillStyle=cc;c2.beginPath();c2.arc(0,0,4.4,0,7);c2.fill();
   c2.restore();c2.restore();
   c2.font="900 13px sans-serif";c2.textAlign="center";c2.lineWidth=3.5;c2.strokeStyle="rgba(0,0,0,.88)";
   const pl=`${cls().icon} ${ctx.me.name||"我"} Lv.${st.lv}`;
   c2.strokeText(pl,px,py-70-bob);c2.fillStyle="#ffeecf";c2.fillText(pl,px,py-70-bob);
   // 投射物（拖尾光球）
   c2.save();c2.globalCompositeOperation="lighter";
   projs.forEach(p=>{const pg=c2.createRadialGradient(p.x,p.y,1,p.x,p.y,17);
     pg.addColorStop(0,"#ffffff");pg.addColorStop(.35,p.c);pg.addColorStop(1,"rgba(0,0,0,0)");
     c2.fillStyle=pg;c2.beginPath();c2.arc(p.x,p.y,17,0,7);c2.fill();});
   parts.forEach(p=>{c2.globalAlpha=clamp(p.life*1.7,0,1);c2.fillStyle=p.c;
     c2.shadowColor=p.c;c2.shadowBlur=10;c2.beginPath();c2.arc(p.x,p.y,p.r,0,7);c2.fill();});
   c2.restore();c2.globalAlpha=1;c2.shadowBlur=0;
   floats.forEach(f=>{c2.globalAlpha=1-f.t;c2.font=`900 ${f.big?23:15}px sans-serif`;c2.textAlign="center";
     c2.lineWidth=4;c2.strokeStyle="rgba(0,0,0,.88)";c2.strokeText(f.txt,f.x,f.y);
     c2.fillStyle=f.c;c2.fillText(f.txt,f.x,f.y);});
   c2.globalAlpha=1;c2.restore();
   // 螢幕氛圍：漂浮餘燼/雪/孢子 + 霧 + 暗角 + 月亮
   c2.save();c2.globalCompositeOperation="lighter";
   for(let i=0;i<64;i++){const seed=i*137.5;
     const ex=((seed+now*(9+(i%5)*4))%(W+40))-20;
     const ey=H-(((seed*1.7+now*(16+(i%7)*6))%(H+40))-20);
     const tw=.35+.65*Math.abs(Math.sin(now*2.4+i));
     c2.globalAlpha=tw*.75;c2.fillStyle=blood?"#ff7a6e":i%4?"#ffb86e":"#c77dff";
     c2.shadowColor=c2.fillStyle;c2.shadowBlur=8;
     c2.beginPath();c2.arc(ex+Math.sin(now+i)*9,ey,1.4+(i%3),0,7);c2.fill();}
   c2.restore();c2.globalAlpha=1;c2.shadowBlur=0;
   for(let i=0;i<4;i++){const fy=H*(.2+i*.22)+Math.sin(now*.35+i*2)*16;
     const fog=c2.createLinearGradient(0,fy-46,0,fy+46);
     fog.addColorStop(0,"rgba(210,200,235,0)");fog.addColorStop(.5,`rgba(210,200,235,${.05+i*.012})`);fog.addColorStop(1,"rgba(210,200,235,0)");
     c2.fillStyle=fog;c2.fillRect(0,fy-46,W,92);}
   // 月亮
   const mx2=W-64,my2=64,mr=blood?34:27;
   const mg=c2.createRadialGradient(mx2,my2,4,mx2,my2,mr*2.6);
   mg.addColorStop(0,blood?"rgba(255,90,90,.75)":"rgba(244,227,194,.6)");mg.addColorStop(1,"rgba(0,0,0,0)");
   c2.fillStyle=mg;c2.beginPath();c2.arc(mx2,my2,mr*2.6,0,7);c2.fill();
   c2.fillStyle=blood?"#e84855":"#f4e3c2";c2.beginPath();c2.arc(mx2,my2,mr,0,7);c2.fill();
   c2.fillStyle=blood?"rgba(120,10,24,.5)":"rgba(190,170,140,.55)";
   [[-9,-6,6],[8,9,7],[12,-13,4]].forEach(c=>{c2.beginPath();c2.arc(mx2+c[0],my2+c[1],c[2],0,7);c2.fill();});
   const vg=c2.createRadialGradient(W/2,H/2,Math.min(W,H)*.36,W/2,H/2,Math.max(W,H)*.78);
   vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,blood?"rgba(70,0,14,.62)":"rgba(4,2,10,.58)");
   c2.fillStyle=vg;c2.fillRect(0,0,W,H);
   if(blood){c2.fillStyle="rgba(160,10,30,.13)";c2.fillRect(0,0,W,H);
     c2.font="900 15px sans-serif";c2.textAlign="center";c2.lineWidth=4;c2.strokeStyle="rgba(0,0,0,.85)";
     const bt=`🩸 血月 ${Math.ceil((bloodUntil-Date.now())/1000)} 秒`;
     c2.strokeText(bt,W/2,88);c2.fillStyle="#ff9aa8";c2.fillText(bt,W/2,88);}
   // 世界 BOSS 頂部血條
   const boss=mons.find(m=>m.boss&&!m.dead);
   if(boss&&mode==="boss"){const bw2=Math.min(W-36,460),bx=(W-bw2)/2,by=104;
     c2.fillStyle="rgba(10,5,16,.78)";c2.beginPath();c2.roundRect(bx-8,by-24,bw2+16,46,12);c2.fill();
     c2.strokeStyle="rgba(255,176,58,.75)";c2.lineWidth=2;c2.stroke();
     c2.font="900 14px sans-serif";c2.textAlign="center";c2.fillStyle="#ffd9a0";
     c2.fillText(`👑 ${boss.name} Lv.${boss.lv}`,W/2,by-7);
     c2.fillStyle="rgba(0,0,0,.65)";c2.beginPath();c2.roundRect(bx,by,bw2,13,7);c2.fill();
     const bgd=c2.createLinearGradient(bx,0,bx+bw2,0);bgd.addColorStop(0,"#ff5a2a");bgd.addColorStop(1,"#ffb03a");
     c2.fillStyle=bgd;c2.beginPath();c2.roundRect(bx+1.5,by+1.5,(bw2-3)*clamp(boss.hp/boss.maxHp,0,1),10,5);c2.fill();}
   if(joy){c2.strokeStyle="rgba(255,210,110,.75)";c2.lineWidth=2.5;
     c2.fillStyle="rgba(20,12,32,.35)";c2.beginPath();c2.arc(joy.sx,joy.sy,46,0,7);c2.fill();c2.stroke();
     const jg=c2.createRadialGradient(joy.sx-5,joy.sy-6,2,joy.sx,joy.sy,20);
     jg.addColorStop(0,"#fff3d0");jg.addColorStop(1,"#c98f1c");c2.fillStyle=jg;
     c2.beginPath();c2.arc(joy.sx+clamp(joy.x-joy.sx,-40,40),joy.sy+clamp(joy.y-joy.sy,-40,40),18,0,7);c2.fill();}
  }
  this._stop=()=>{ alive=false; cancelAnimationFrame(raf);
    timers.forEach(clearTimeout); ivs.forEach(clearInterval);
    document.body.classList.remove("dlOn");
    if(loaded){ const snap=JSON.parse(JSON.stringify(st)); snap.lastSeen=Date.now();
      ctx.update(KEY,()=>snap).catch(()=>{}); } };
 },
 unmount(){ if(this._stop)this._stop(); },
});
if(window.GameArt) window.GameArt.darkloot=()=>`<span class="gaL" style="left:8%;bottom:6%;width:56%">${ICON()}</span>`;
})();
