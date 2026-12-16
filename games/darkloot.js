// 喵喵暗黑刷寶：原創劇情與素材的暗黑風 ARPG（不複製任何原作劇情/角色/素材）。
// A劇情戰役 B開放世界 C地下城 D裝備詞綴 E技能樹 F五大職業 G世界BOSS H夢魘地牢 I血月事件 K巔峰成長 L放置刷寶（J競技場不做）
// 密碼鎖：沿用未公開遊戲同一組密碼（只存 SHA-256 雜湊，每次進入都要輸入、不記住解鎖），公開前不要移除。
(function(){
"use strict";
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06";
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
<rect x="4" y="4" width="56" height="56" rx="10" fill="#17101f"/><circle cx="32" cy="26" r="13" fill="#3a2438" stroke="#ff5a3c" stroke-width="2"/>
<path d="M22 18l-4-8 9 5M42 18l4-8-9 5" fill="#2a1a2e" stroke="#ffb03a" stroke-width="2"/>
<circle cx="27" cy="25" r="2.4" fill="#ffcf4d"/><circle cx="37" cy="25" r="2.4" fill="#ffcf4d"/>
<path d="M14 54L46 22M46 54L18 26" stroke="#cfd6e4" stroke-width="4" stroke-linecap="round"/>
<path d="M14 54l-3 3M46 54l3 3" stroke="#ffb03a" stroke-width="4" stroke-linecap="round"/></svg>`;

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
 {n:"灰燼荒原", x:0,y:0,w:1200,h:1200, c:"#3a2a26", c2:"#57403a", lv:1, mons:["灰燼狼","焦骨骷髏","餘燼魔"]},
 {n:"霧語森林", x:1200,y:0,w:1200,h:1200, c:"#1e3328", c2:"#2e4d3a", lv:8, mons:["霧影蛛","腐木妖","荊棘獸"]},
 {n:"血月沼澤", x:0,y:1200,w:1200,h:1200, c:"#33202e", c2:"#4d2c42", lv:16, mons:["沼澤屍","血蛭群","泥沼巨人"]},
 {n:"霜骨高地", x:1200,y:1200,w:1200,h:1200, c:"#243447", c2:"#36506b", lv:26, mons:["霜骨騎士","冰原狼","寒冰巫靈"]},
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
  el.innerHTML=`<div class="dlWrap"><div class="dlLock"><div style="font-size:52px">🕯️</div>
   <h3>🔒 喵喵暗黑刷寶</h3><p>這個遊戲還在準備中，輸入密碼才能進去查看</p>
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
  let mons=[],parts=[],projs=[],floats=[],aoes=[],loots=[];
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
   m.hp-=dmg; floats.push({x:m.x+rnd(-14,14),y:m.y-m.r-8,txt:fmt(dmg)+(crit?"!":""),c:crit?"#ffd24b":"#fff",t:0,big:crit});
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
   burst(px,py,cls().color,i===3?70:36); shake=Math.max(shake,i===3?9:4);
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
   mons.forEach(m=>{ if(m.dead)return; m.atkCd-=dt; if(m.slow>0)m.slow-=dt;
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
   hp=Math.min(maxHp,hp+maxHp*.004*dt);
   // 技能 CD 顯示
   const box=el.querySelector("#dlSkills");
   if(box)box.querySelectorAll(".dlSkill").forEach((b,i)=>{const em=b.querySelector("em");
     em.textContent=cds[i]>0?Math.ceil(cds[i]):""; b.classList.toggle("cd",cds[i]>0);});
  }
  function draw(){
   if(!cv)return; const W=cv.width/devicePixelRatio,H=cv.height/devicePixelRatio;
   c2.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
   const camX=clamp(px-W/2,0,Math.max(0,2400-W)),camY=clamp(py-H/2,0,Math.max(0,2400-H));
   const sx=shake?rnd(-shake,shake):0,sy=shake?rnd(-shake,shake):0;
   c2.fillStyle="#120c18";c2.fillRect(0,0,W,H);
   c2.save();c2.translate(-camX+sx,-camY+sy);
   if(mode==="world"){ REGIONS.forEach(r=>{c2.fillStyle=r.c;c2.fillRect(r.x,r.y,r.w,r.h);
      c2.strokeStyle=r.c2;c2.lineWidth=3;c2.strokeRect(r.x+4,r.y+4,r.w-8,r.h-8);
      c2.fillStyle="rgba(255,255,255,.16)";c2.font="bold 30px sans-serif";c2.textAlign="center";
      c2.fillText(r.n,r.x+r.w/2,r.y+54);});
     // 裝飾（確定性散佈）：枯樹/岩石/火光/墓碑，依區域換色
     for(let i=0;i<520;i++){ const x=(i*397+((i*91)%140))%2400,y=(i*613+((i*57)%140))%2400;
       if(x<camX-60||x>camX+W+60||y<camY-60||y>camY+H+60)continue;
       const rg=regionAt(x,y), kind=i%6;
       if(kind===0){ c2.strokeStyle="rgba(20,12,16,.85)";c2.lineWidth=5;c2.beginPath();
         c2.moveTo(x,y);c2.lineTo(x+4,y-42);c2.moveTo(x+3,y-28);c2.lineTo(x-18,y-48);
         c2.moveTo(x+4,y-36);c2.lineTo(x+24,y-56);c2.stroke(); }
       else if(kind===1){ c2.fillStyle="rgba(0,0,0,.35)";c2.beginPath();
         c2.ellipse(x,y,20,11,0,0,7);c2.fill();c2.fillStyle="rgba(255,255,255,.07)";
         c2.beginPath();c2.ellipse(x-5,y-4,11,6,0,0,7);c2.fill(); }
       else if(kind===2){ c2.fillStyle="rgba(190,180,200,.34)";
         c2.fillRect(x-7,y-24,14,26);c2.beginPath();c2.arc(x,y-24,7,Math.PI,0);c2.fill(); }
       else if(kind===3){ c2.fillStyle=rg===REGIONS[4]?"rgba(190,110,255,.5)":"rgba(255,140,60,.45)";
         c2.shadowColor=c2.fillStyle;c2.shadowBlur=14;c2.beginPath();c2.arc(x,y,4,0,7);c2.fill();c2.shadowBlur=0; }
       else { c2.fillStyle="rgba(0,0,0,.22)";c2.beginPath();c2.arc(x,y,8+(i%13),0,7);c2.fill(); } }
   } else { c2.fillStyle=mode==="nightmare"?"#1c0f26":mode==="boss"?"#261016":"#1e1a24";
     c2.fillRect(700,700,1000,1000);c2.strokeStyle="#6b4a7a";c2.lineWidth=6;c2.strokeRect(700,700,1000,1000);
     c2.fillStyle="rgba(255,255,255,.2)";c2.font="bold 34px sans-serif";c2.textAlign="center";
     c2.fillText(mode==="boss"?"永夜祭壇":mode==="nightmare"?`夢魘地牢 ${st.nmTier} 層`:"地下城",1200,770); }
   aoes.forEach(a=>{c2.fillStyle="rgba(255,60,40,.28)";c2.beginPath();c2.arc(a.x,a.y,a.r,0,7);c2.fill();
     c2.strokeStyle="#ff5a3c";c2.lineWidth=3;c2.stroke();});
   loots.forEach(l=>{const bob=Math.sin(l.t*5)*4;c2.font="26px sans-serif";c2.textAlign="center";
     c2.shadowColor=RAR[l.it.rar].c;c2.shadowBlur=16;c2.fillText("🎁",l.x,l.y+bob);c2.shadowBlur=0;
     c2.fillStyle=RAR[l.it.rar].c;c2.font="bold 12px sans-serif";c2.fillText(l.it.name,l.x,l.y+18+bob);});
   // 怪物
   mons.forEach(m=>{ c2.save();c2.translate(m.x,m.y);
     c2.fillStyle="rgba(0,0,0,.4)";c2.beginPath();c2.ellipse(0,m.r*.8,m.r,m.r*.35,0,0,7);c2.fill();
     const g=c2.createRadialGradient(-m.r*.3,-m.r*.4,4,0,0,m.r*1.2);
     g.addColorStop(0,`hsl(${m.hue} 45% 42%)`);g.addColorStop(1,`hsl(${m.hue} 55% 16%)`);
     c2.fillStyle=g;c2.beginPath();c2.arc(0,0,m.r,0,7);c2.fill();
     c2.strokeStyle=m.boss?"#ff8a2a":m.elite?"#f2d24b":"rgba(0,0,0,.5)";c2.lineWidth=m.boss?5:3;c2.stroke();
     // 角與眼
     c2.fillStyle="#e8dcc8";[-1,1].forEach(s=>{c2.beginPath();
       c2.moveTo(s*m.r*.55,-m.r*.75);c2.lineTo(s*m.r*1.05,-m.r*1.35);c2.lineTo(s*m.r*.15,-m.r*.95);c2.fill();});
     c2.fillStyle="#ffcf4d";[-.35,.35].forEach(o=>{c2.beginPath();c2.arc(o*m.r,-m.r*.15,m.r*.13,0,7);c2.fill();});
     c2.strokeStyle="#fff";c2.lineWidth=2;c2.beginPath();c2.arc(0,m.r*.32,m.r*.38,.15*Math.PI,.85*Math.PI);c2.stroke();
     c2.restore();
     // 血條與名字
     c2.fillStyle="rgba(0,0,0,.55)";c2.fillRect(m.x-34,m.y-m.r-24,68,7);
     c2.fillStyle=m.boss?"#ff8a2a":"#e84855";c2.fillRect(m.x-34,m.y-m.r-24,68*clamp(m.hp/m.maxHp,0,1),7);
     c2.fillStyle="#fff";c2.font="bold 12px sans-serif";c2.textAlign="center";
     c2.fillText(`${m.boss?"👑 ":m.elite?"⭐ ":""}${m.name} Lv.${m.lv}${m.affix?"・"+m.affix:""}`,m.x,m.y-m.r-30); });
   // 玩家貓
   const bob=Math.abs(Math.sin(walkT))*5;
   c2.save();c2.translate(px,py-bob);c2.scale(face,1);
   c2.fillStyle="rgba(0,0,0,.4)";c2.beginPath();c2.ellipse(0,30+bob,24,8,0,0,7);c2.fill();
   c2.fillStyle=cls().color;c2.beginPath();c2.ellipse(0,10,20,24,0,0,7);c2.fill(); // 身體（職業色披風）
   c2.fillStyle="#f2a65a";c2.beginPath();c2.arc(0,-18,18,0,7);c2.fill(); // 貓頭
   [-1,1].forEach(s=>{c2.beginPath();c2.moveTo(s*14,-30);c2.lineTo(s*20,-48);c2.lineTo(s*2,-34);c2.fill();});
   c2.fillStyle="#241a2e";[-6,6].forEach(o=>{c2.beginPath();c2.arc(o,-19,2.6,0,7);c2.fill();});
   c2.strokeStyle="#241a2e";c2.lineWidth=2;c2.beginPath();c2.arc(0,-12,5,.1*Math.PI,.9*Math.PI);c2.stroke();
   // 武器
   c2.save();c2.translate(20,4);c2.rotate(-.7+Math.sin(walkT*2)*.25);
   c2.strokeStyle="#cfd6e4";c2.lineWidth=5;c2.beginPath();c2.moveTo(0,0);c2.lineTo(30,-30);c2.stroke();
   c2.strokeStyle=cls().color;c2.lineWidth=3;c2.beginPath();c2.moveTo(24,-24);c2.lineTo(34,-34);c2.stroke();c2.restore();
   c2.restore();
   c2.fillStyle="#fff";c2.font="bold 13px sans-serif";c2.textAlign="center";
   c2.fillText(`${ctx.me.name||"我"} Lv.${st.lv}`,px,py-62-bob);
   projs.forEach(p=>{c2.fillStyle=p.c;c2.shadowColor=p.c;c2.shadowBlur=12;
     c2.beginPath();c2.arc(p.x,p.y,6,0,7);c2.fill();c2.shadowBlur=0;});
   parts.forEach(p=>{c2.globalAlpha=clamp(p.life*1.6,0,1);c2.fillStyle=p.c;
     c2.beginPath();c2.arc(p.x,p.y,p.r,0,7);c2.fill();});c2.globalAlpha=1;
   floats.forEach(f=>{c2.globalAlpha=1-f.t;c2.fillStyle=f.c;
     c2.font=`bold ${f.big?22:15}px sans-serif`;c2.textAlign="center";c2.fillText(f.txt,f.x,f.y);});
   c2.globalAlpha=1;c2.restore();
   if(bloodActive()){c2.fillStyle="rgba(160,10,30,.16)";c2.fillRect(0,0,W,H);
     c2.fillStyle="#ff8a9a";c2.font="bold 15px sans-serif";c2.textAlign="center";
     c2.fillText(`🩸 血月 ${Math.ceil((bloodUntil-Date.now())/1000)} 秒`,W/2,86);}
   if(joy){c2.strokeStyle="rgba(255,255,255,.5)";c2.lineWidth=2;
     c2.beginPath();c2.arc(joy.sx,joy.sy,44,0,7);c2.stroke();
     c2.fillStyle="rgba(255,255,255,.65)";c2.beginPath();
     c2.arc(joy.sx+clamp(joy.x-joy.sx,-40,40),joy.sy+clamp(joy.y-joy.sy,-40,40),18,0,7);c2.fill();}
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
