// 喵喵暗黑紀元：D2R Mobile 風格（重製版光影＋手機觸控，原創素材/劇情/名稱，不複製原作資產；原專案需自備原版檔案，無法直接嵌入小窩）
// 操作：左虛擬搖桿拖曳移動/瞄準、點地移動、點怪攻擊、右圓形技能鈕、藥水腰帶；背包雙擊穿裝、長壓整理、一鍵符文之語；電腦滑鼠、WASD、1-4技能、Q/E藥水、I背包、M地圖。
(function(){
"use strict";
const LOCK_HASH="c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06";
async function sha256(t){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");}
const ICON=()=>`<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="8" fill="#120b08"/><path d="M32 5 55 22 47 55 17 55 9 22Z" fill="#241611" stroke="#8a6a35" stroke-width="3"/><path d="M32 12v34M22 24l10 8 10-8" stroke="#c9a45c" stroke-width="4" fill="none"/><circle cx="32" cy="38" r="7" fill="#8f1414" stroke="#e0b36a" stroke-width="2"/><path d="M14 52h36" stroke="#5b4326" stroke-width="4"/></svg>`;
const CLASSES=[
 {k:"knight",n:"騎士貓",desc:"劍盾近戰・血厚攻穩",hp:150,mp:50,atk:14,spd:3.2,range:1.25,color:"#c9a45c",weapon:"長劍",skills:[["重擊","⚔️",6],["旋風斬","🌀",12],["聖光盾","🛡️",14],["審判","☀️",24]]},
 {k:"mage",n:"法師貓",desc:"法杖遠攻・火冰雷",hp:95,mp:110,atk:17,spd:3.1,range:5.2,color:"#6ab0ff",weapon:"法杖",skills:[["火球","🔥",7],["冰霜新星","❄️",13],["連鎖閃電","⚡",16],["隕石","☄️",28]]},
 {k:"ranger",n:"遊俠貓",desc:"弓箭快攻・毒箭陷阱",hp:115,mp:75,atk:13,spd:3.7,range:5.6,color:"#7ec850",weapon:"長弓",skills:[["毒箭","🏹",6],["多重箭","🎯",12],["疾風步","💨",10],["箭雨","🌧️",24]]},
 {k:"warlock",n:"術士貓",desc:"暗影惡魔・詛咒爆發",hp:105,mp:100,atk:16,spd:3.15,range:5.1,color:"#b06ae0",weapon:"魔典",skills:[["暗影箭","🌑",7],["惡魔之火","👹",13],["詛咒新星","💜",14],["深淵召喚","🌀",28]]}];
const ZONES=[
 {n:"灰燼荒原",sub:"第一幕・營地外",ground:["#3a3325","#463d2a","#2e2a1e"],accent:"#8a7a4a",mons:["骷髏兵","沉淪魔貓","殭屍貓"],boss:"血烏鴉女王"},
 {n:"霧語墓園",sub:"第二幕・地下墓穴",ground:["#2c2f33","#363a40","#22252a"],accent:"#7d8794",mons:["骷髏法師","幽魂貓","石像鬼"],boss:"墓穴守護者"},
 {n:"血月沼澤",sub:"第三幕・毒霧之地",ground:["#26331f","#30402a","#1d2818"],accent:"#7ec850",mons:["沼澤獸","毒蜘蛛","墮落祭司"],boss:"沼澤魔女"},
 {n:"霜骨高地",sub:"第四幕・冰封要塞",ground:["#33424e","#3e5060","#28363f"],accent:"#a8d8f0",mons:["冰骷髏","雪原狼","霜巨人"],boss:"冰封君王"},
 {n:"永夜王座",sub:"最終幕・魔王城",ground:["#331f24","#40262c","#28181c"],accent:"#ff5a4a",mons:["地獄騎士","魅魔貓","熔岩魔"],boss:"永夜魔王"}];
const RAR=[{n:"普通",c:"#e8e2d4",mult:.8,aff:0},{n:"魔法",c:"#6ab0ff",mult:1,aff:2},{n:"稀有",c:"#f2d24b",mult:1.45,aff:4},{n:"獨特",c:"#c9a45c",mult:2,aff:5},{n:"套裝",c:"#3ddc68",mult:2.3,aff:5}];
const SLOTS=[["weapon","武器","🗡️"],["helm","頭盔","⛑️"],["armor","護甲","🛡️"],["shield","盾牌","🔰"],["boots","靴子","🥾"],["ring","戒指","💍"],["amulet","護符","🔮"],["gloves","手套","🧤"]];
const NAMES={weapon:["短劍","長劍","巨斧","法杖","長弓","戰錘","匕首"],helm:["皮帽","鐵盔","角盔","兜帽"],armor:["布衣","皮甲","鎖子甲","板甲"],shield:["圓盾","塔盾","聖盾"],boots:["皮靴","鐵靴","疾風靴"],ring:["銅戒","銀戒","寶石戒"],amulet:["木符","水晶符","月光符"],gloves:["皮手套","鐵手套","秘銀手套"]};
const AFF=[["攻擊",v=>`+${v} 攻擊`],["生命",v=>`+${v} 生命`],["暴擊",v=>`+${v}% 暴擊`],["攻速",v=>`+${v}% 攻速`],["吸血",v=>`+${v}% 吸血`],["魔力",v=>`+${v} 魔力`],["幸運",v=>`+${v}% 掉寶`],["移動",v=>`+${v}% 移速`]];
const rnd=(a,b)=>a+Math.random()*(b-a), ri=(a,b)=>Math.floor(rnd(a,b+1)), pick=a=>a[Math.floor(Math.random()*a.length)], clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function makeItem(lv,forceRar){
  const roll=Math.random(); let r=forceRar!=null?forceRar:(roll<.45?0:roll<.75?1:roll<.92?2:roll<.985?3:4);
  const slot=pick(SLOTS), base=Math.round((slot[0]==="weapon"?5+lv*2.2:8+lv*3)*RAR[r].mult*rnd(.9,1.1));
  const aff=[]; const used=new Set();
  for(let i=0;i<RAR[r].aff;i++){ let a; do{a=ri(0,AFF.length-1);}while(used.has(a)); used.add(a);
    const v=a===0||a===1||a===5?ri(2,4+lv):ri(2,6+Math.floor(lv/2)); aff.push([a,v]); }
  const pre=["","魔力之","黃金","傳說","永夜"][r];
  return {id:Date.now()+""+ri(1000,9999),slot:slot[0],name:pre+pick(NAMES[slot[0]]),rar:r,lv,base,aff};
}
function itemPower(it){ if(!it)return 0; return it.base+it.aff.reduce((s,a)=>s+a[1]*1.5,0); }
function itemHtml(it){
  const slot=SLOTS.find(s=>s[0]===it.slot);
  return `<div class="d2Item" style="border-color:${RAR[it.rar].c}"><b style="color:${RAR[it.rar].c}">${slot[2]} ${it.name}</b><span>${RAR[it.rar].n}・${slot[1]}・Lv.${it.lv}</span><span>${it.slot==="weapon"?"傷害":"防禦/生命"} ${it.base}</span>${it.aff.map(a=>`<em>${AFF[a[0]][1](a[1])}</em>`).join("")}</div>`;
}

App.registerGame({
 id:"diablo2",added:"2026-12-16",solo:true,name:"喵喵暗黑紀元",
 desc:"重製版手機風格：搖桿移動、大秘境100層、Boss Rush、一鍵符文之語！",icon:ICON,
 mount(el,ctx){
  document.body.classList.add("d2On");
  const self=this; let alive=true,stopFn=()=>{};
  self._stop=()=>{alive=false;stopFn();};
  el.innerHTML=`<div class="d2Lock"><div class="d2LockIcon">🕯️</div><h3>🔒 喵喵暗黑紀元</h3><div class="d2SubTitle">重 製 版 ・ 手 機 版 風 格</div><p>這個遊戲還在準備中，輸入密碼才能進去查看</p><input id="d2Pw" type="password" placeholder="輸入密碼" autocomplete="off"><div class="err" id="d2PwErr"></div><button id="d2PwGo">進入營地 ⚔️</button></div>`;
  const tryPw=async()=>{const v=el.querySelector("#d2Pw").value;
    if(await sha256(v)===LOCK_HASH){cleanup=boot();}
    else el.querySelector("#d2PwErr").textContent="密碼不對喔 🐾";};
  el.querySelector("#d2PwGo").addEventListener("click",tryPw);
  el.querySelector("#d2Pw").addEventListener("keydown",e=>{if(e.key==="Enter")tryPw();});
  let cleanup=()=>{};
  self._stop=()=>{alive=false;cleanup();stopFn();};

  function boot(){
    const K=window.MiniKit, esc=ctx.esc;
    const KEY="d2:"+String(ctx.me.uid||"me").slice(0,16);
    let save=null, raf=0, lastT=0, timers=[];
    const later=(fn,ms)=>{const t=setTimeout(fn,ms);timers.push(t);return t;};
    // audio
    let AC=null,NB=null;
    const audio=()=>{try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();}catch(e){}return AC;};
    const snd=(kind)=>{const ac=audio();if(!ac)return;const t=ac.currentTime;
      const tone=(type,f0,f1,dur,vol,delay=0)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t+delay);o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+delay+dur);g.gain.setValueAtTime(0,t+delay);g.gain.linearRampToValueAtTime(vol,t+delay+.012);g.gain.exponentialRampToValueAtTime(.001,t+delay+dur);o.connect(g).connect(ac.destination);o.start(t+delay);o.stop(t+delay+dur+.03);};
      const hiss=(f0,f1,dur,vol)=>{if(!NB){NB=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}const s=ac.createBufferSource();s.buffer=NB;const bp=ac.createBiquadFilter();bp.type="bandpass";bp.frequency.setValueAtTime(f0,t);bp.frequency.exponentialRampToValueAtTime(f1,t+dur);const g=ac.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(bp).connect(g).connect(ac.destination);s.start(t);s.stop(t+dur+.03);};
      if(kind==="swing")hiss(1800,500,.14,.12);
      else if(kind==="hit"){tone("sawtooth",160,60,.12,.18);hiss(900,200,.1,.15);}
      else if(kind==="die"){tone("sawtooth",300,40,.45,.22);hiss(600,80,.4,.2);}
      else if(kind==="loot"){tone("sine",880,880,.1,.12);tone("sine",1320,1320,.16,.12,.09);}
      else if(kind==="level"){ [523,659,784,1046].forEach((f,i)=>tone("triangle",f,f,.22,.16,i*.11)); }
      else if(kind==="potion")tone("sine",500,900,.2,.14);
      else if(kind==="skill"){hiss(400,2400,.3,.18);tone("sawtooth",220,880,.28,.1);}
      else if(kind==="hurt")tone("square",200,90,.15,.16);
      else if(kind==="boss"){tone("sawtooth",98,65,.8,.25);tone("sawtooth",147,98,.8,.18,.1);}
    };
    const defaultSave=cls=>({cls,lv:1,exp:0,gold:200,zone:0,kills:0,bossKills:0,potions:6,mpPotions:4,equip:{},bag:[],bestZone:0,runes:3,rift:1,riftBest:0,rushBest:0});
    const norm=s=>{ if(!s||!CLASSES.find(c=>c.k===s.cls))return null;
      s.lv=clamp(s.lv||1,1,60);s.exp=s.exp||0;s.gold=s.gold||0;s.zone=clamp(s.zone||0,0,4);s.kills=s.kills||0;s.bossKills=s.bossKills||0;
      s.potions=s.potions==null?6:s.potions;s.mpPotions=s.mpPotions==null?4:s.mpPotions;s.equip=s.equip||{};s.bag=Array.isArray(s.bag)?s.bag.slice(0,40):[];s.bestZone=s.bestZone||0;s.runes=s.runes==null?3:s.runes;s.rift=clamp(s.rift||1,1,100);s.riftBest=s.riftBest||0;s.rushBest=s.rushBest||0;return s;};
    let saveTimer=0;
    const persist=()=>{ clearTimeout(saveTimer); saveTimer=setTimeout(()=>{ if(save)ctx.update(KEY,()=>JSON.parse(JSON.stringify(save))).catch(()=>{}); },600); };

    function lobby(){
      if(!alive)return;
      const cur=save?CLASSES.find(c=>c.k===save.cls):null;
      el.innerHTML=`<div class="d2Lobby">
        <div class="d2Title">🕯️ 喵喵暗黑紀元</div><div class="d2SubTitle">— 重 製 版 ・ 手 機 版 風 格 —</div>
        <p class="d2Intro">永夜籠罩大地，魔王甦醒了。<br>選一位英雄貓，穿過五大區域，刷裝備、打魔王！</p>
        ${save?`<div class="d2Continue"><b>${esc(ctx.me.name||"英雄")}・${cur.n} Lv.${save.lv}</b><span>${ZONES[save.zone].n}・金幣 ${save.gold.toLocaleString()}・擊殺 ${save.kills}・符文 ${save.runes}</span>
        <div class="d2ModeRow"><button class="d2Btn" id="d2Continue">⚔️ 繼續冒險</button><button class="d2Btn rift" id="d2Rift">🌀 大秘境 Lv.${save.rift}<small>100層・限時</small></button><button class="d2Btn rush" id="d2Rush">👑 Boss Rush<small>12連戰</small></button></div>
        <span>大秘境最高 ${save.riftBest} 層・Boss Rush 最高 ${save.rushBest} 關</span></div>`:""}
        <div class="d2Classes">${CLASSES.map(c=>`<button class="d2Class" data-cls="${c.k}" style="--cc:${c.color}"><span class="d2ClassIcon">${c.k==="knight"?"🛡️":c.k==="mage"?"🔮":c.k==="ranger"?"🏹":"👹"}</span><b>${c.n}</b><span>${c.desc}</span><em>生命 ${c.hp}・魔力 ${c.mp}・攻擊 ${c.atk}</em><em>${c.skills.map(s=>s[1]+s[0]).join(" ")}</em></button>`).join("")}</div>
        <div class="d2Help">📱 手機：左搖桿拖曳移動/瞄準・點怪攻擊・右圓形技能鈕・藥水腰帶<br>🎒 背包：雙擊穿裝・長壓整理・一鍵符文之語<br>💻 電腦：滑鼠點擊・WASD 移動・1~4 技能・Q/E 藥水・I 背包・M 地圖</div>
        ${save?`<button class="d2Btn sub" id="d2Reset">刪除角色重練</button>`:""}
      </div>`;
      if(save){el.querySelector("#d2Continue").addEventListener("click",()=>start(save.zone));
        el.querySelector("#d2Rift").addEventListener("click",()=>start((save.rift-1)%5,{type:"rift",lv:save.rift}));
        el.querySelector("#d2Rush").addEventListener("click",()=>start(4,{type:"rush",stage:1}));}
      el.querySelectorAll(".d2Class").forEach(b=>b.addEventListener("click",async()=>{
        audio();
        if(save&&save.cls!==b.dataset.cls&&!confirm("換職業會重置角色進度，確定嗎？"))return;
        if(!save||save.cls!==b.dataset.cls){save=defaultSave(b.dataset.cls);persist();}
        start(save.zone);
      }));
      const rs=el.querySelector("#d2Reset"); if(rs)rs.addEventListener("click",()=>{if(confirm("確定刪除角色？")){save=null;ctx.update(KEY,()=>null).catch(()=>{});lobby();}});
    }

    // ---------- game ----------
    function start(zoneIdx,mode){
      mode=mode||{type:"story"};
      audio(); if(mode.type==="story"){save.zone=zoneIdx;save.bestZone=Math.max(save.bestZone,zoneIdx);} persist();
      const cls=CLASSES.find(c=>c.k===save.cls), zone=ZONES[zoneIdx];
      const isRift=mode.type==="rift", isRush=mode.type==="rush";
      const goalKills=isRift?30:25;
      const modeScale=isRift?(1+mode.lv*.16):isRush?(1+(mode.stage-1)*.38):1;
      const zoneName=isRift?`大秘境 Lv.${mode.lv}`:isRush?`Boss Rush ${mode.stage}/12`:zone.n;
      const zoneSub=isRift?`限時擊殺 ${goalKills} 隻・守護者降臨`:isRush?`連戰魔王・第 ${mode.stage} 關`:zone.sub;
      const stats=()=>{
        let atk=cls.atk+(save.lv-1)*2.2, hp=cls.hp+(save.lv-1)*14, mp=cls.mp+(save.lv-1)*5, crit=5, spd=cls.spd, ls=0, luck=0;
        Object.values(save.equip).forEach(it=>{ if(!it)return;
          if(it.slot==="weapon")atk+=it.base; else hp+=it.base;
          it.aff.forEach(a=>{ if(a[0]===0)atk+=a[1]; else if(a[0]===1)hp+=a[1]; else if(a[0]===2)crit+=a[1]; else if(a[0]===4)ls+=a[1]; else if(a[0]===5)mp+=a[1]; else if(a[0]===6)luck+=a[1]; else if(a[0]===7)spd*=1+a[1]/100; });
        });
        return {atk:Math.round(atk),maxHp:Math.round(hp),maxMp:Math.round(mp),crit,spd,ls,luck};
      };
      let st=stats();
      const hero={x:0,y:0,tx:0,ty:0,hp:st.maxHp,mp:st.maxMp,face:1,walk:0,atkCd:0,skillCd:[0,0,0,0],shield:0,haste:0,target:null,dead:false};
      let mons=[],loots=[],parts=[],projs=[],floats=[],decor=[],killsHere=0,bossSpawned=false,boss=null,ended=false,shake=0,flash=0,riftT=isRift?180:0,embers=[];
      for(let i=0;i<46;i++)embers.push({x:rnd(-14,14),y:rnd(-14,14),z:rnd(0,90),s:rnd(1,2.6),v:rnd(4,13)});
      const WORLD=34;
      for(let i=0;i<90;i++)decor.push({x:rnd(-WORLD,WORLD),y:rnd(-WORLD,WORLD),t:ri(0,4),s:rnd(.7,1.4)});
      const spawnMon=(isBoss)=>{
        const a=rnd(0,Math.PI*2),d=isBoss?12:rnd(5.5,9.5);
        const lv=save.lv+zoneIdx*3+ri(0,2)+(isRift?Math.floor(mode.lv/2):0);
        const hp=(isBoss?(900+lv*260)*(1+zoneIdx*.7):(55+lv*26)*(1+zoneIdx*.45))*modeScale;
        const m={x:clamp(hero.x+Math.cos(a)*d,-WORLD,WORLD),y:clamp(hero.y+Math.sin(a)*d,-WORLD,WORLD),
          name:isBoss?(isRift?"秘境守護者":isRush?ZONES[(mode.stage-1)%5].boss+(mode.stage>5?"・影":""):zone.boss):pick(zone.mons),boss:!!isBoss,elite:!isBoss&&Math.random()<.12,
          hp,maxHp:hp,atk:(isBoss?16+lv*3.2:6+lv*1.7)*(1+zoneIdx*.35)*Math.sqrt(modeScale),spd:isBoss?1.7:rnd(1.5,2.3),lv,
          walk:rnd(0,6),atkCd:rnd(.3,1),slow:0,poison:0,face:1,flash:0};
        if(m.elite){m.hp*=2.6;m.maxHp=m.hp;m.atk*=1.4;m.name="精英・"+m.name;}
        mons.push(m); return m;
      };
      if(isRush){bossSpawned=true;boss=spawnMon(true);}else for(let i=0;i<9;i++)spawnMon(false);

      el.innerHTML=`<div class="d2Wrap">
        <canvas id="d2Cv"></canvas>
        <div class="d2Top"><button id="d2Back">◀ 營地</button><div class="d2Zone"><b>${zoneName}</b><span>${zoneSub}</span></div><button id="d2Full" title="全螢幕">⛶</button><button id="d2MapBtn">🗺️</button><button id="d2BagBtn">🎒</button></div>
        <div class="d2Quest" id="d2Quest">${isRush?"👑 Boss Rush：擊敗眼前的魔王，前往下一關！":isRift?`🌀 大秘境 Lv.${mode.lv}：限時擊殺 ${goalKills} 隻，引出秘境守護者`:`任務：擊殺 ${goalKills} 隻怪物，引出 ${zone.boss}`}</div>
        <div class="d2Joy" id="d2Joy"><i id="d2JoyKnob"></i><span>移動</span></div>
        <div class="d2Skills">${cls.skills.map((s,i)=>`<button class="d2Skill" data-i="${i}"><span>${s[1]}</span><em>${s[0]}</em><small>${i+1}・${s[2]}</small><i class="cd"></i></button>`).join("")}</div>
        <div class="d2BossBar hidden" id="d2BossBar"><span></span><div><i></i></div></div>
        <div class="d2Bottom">
          <div class="d2Orb hp" id="d2HpOrb" title="點我喝生命藥水 (Q)"><i></i><b></b><span>🧪×${save.potions}</span></div>
          <div class="d2Belt">
            <div class="d2Exp"><i id="d2ExpFill"></i><span id="d2Lv">Lv.${save.lv}</span></div>
            <div class="d2PotionBelt"><button data-pot="hp">🧪<span>${save.potions}</span></button><button data-pot="hp">🧪<span></span></button><button data-pot="mp">🔵<span>${save.mpPotions}</span></button><button data-pot="mp">🔵<span></span></button></div>
            <div class="d2Gold">🪙 <b id="d2Gold">${save.gold.toLocaleString()}</b>　⚔️ <b id="d2Atk">${st.atk}</b>　ᚱ <b id="d2Runes">${save.runes}</b></div>
          </div>
          <div class="d2Orb mp" id="d2MpOrb" title="點我喝魔力藥水"><i></i><b></b><span>🔵×${save.mpPotions}</span></div>
        </div>
        <div class="d2Panel hidden" id="d2Panel"></div>
      </div>`;
      const cv=el.querySelector("#d2Cv"),g=cv.getContext("2d");
      let W=0,H=0,DPR=1;
      const resize=()=>{const r=cv.parentElement.getBoundingClientRect();DPR=Math.min(2,window.devicePixelRatio||1);W=r.width;H=Math.max(420,Math.min(window.innerHeight-120,r.width*1.25));cv.width=W*DPR;cv.height=H*DPR;cv.style.height=H+"px";};
      resize(); window.addEventListener("resize",resize);
      const iso=(x,y)=>{const s=Math.min(W,H)/15.5;return [W/2+(x-hero.x-(y-hero.y))*s*.86,H*.46+(x-hero.x+(y-hero.y))*s*.43];};
      const uniso=(px,py)=>{const s=Math.min(W,H)/15.5;const dx=(px-W/2)/(.86*s),dy=(py-H*.46)/(.43*s);return {x:hero.x+(dx+dy)/2,y:hero.y+(dy-dx)/2};};

      const gainExp=n=>{save.exp+=n;let need=60*Math.pow(save.lv,1.55);
        while(save.lv<60&&save.exp>=need){save.exp-=need;save.lv++;st=stats();hero.hp=st.maxHp;hero.mp=st.maxMp;snd("level");floats.push({x:hero.x,y:hero.y,txt:"升級！Lv."+save.lv,c:"#ffd94a",t:1.6,big:1});need=60*Math.pow(save.lv,1.55);}
        persist();};
      const dropLoot=m=>{
        const gold=Math.round(rnd(8,30)*(1+zoneIdx)* (m.boss?20:m.elite?4:1));
        loots.push({x:m.x+rnd(-.5,.5),y:m.y+rnd(-.5,.5),kind:"gold",amt:gold,t:0});
        if(Math.random()<.16+m.elite*.3+(m.boss?1:0))loots.push({x:m.x+rnd(-.8,.8),y:m.y+rnd(-.8,.8),kind:"item",item:makeItem(m.lv,m.boss?ri(3,4):null),t:0});
        if(Math.random()<.14)loots.push({x:m.x+rnd(-.6,.6),y:m.y+rnd(-.6,.6),kind:Math.random()<.7?"potion":"mpPotion",t:0});
        if(m.boss||m.elite&&Math.random()<.35)loots.push({x:m.x+rnd(-.7,.7),y:m.y+rnd(-.7,.7),kind:"rune",t:0});
      };
      const hurtMon=(m,dmg,crit)=>{
        m.hp-=dmg;m.flash=.12;
        floats.push({x:m.x+rnd(-.3,.3),y:m.y,txt:Math.round(dmg)+(crit?"!":""),c:crit?"#ffd94a":"#fff",t:.8});
        for(let i=0;i<6;i++)parts.push({x:m.x,y:m.y,vx:rnd(-2,2),vy:rnd(-2,2),t:rnd(.2,.5),c:"#a31621",s:rnd(2,4)});
        if(st.ls)hero.hp=clamp(hero.hp+dmg*st.ls/100,0,st.maxHp);
        if(m.hp<=0&&!m.dead){m.dead=true;killsHere++;save.kills++;
          gainExp(Math.round((14+m.lv*5)*(m.boss?30:m.elite?4:1)));
          dropLoot(m);snd("die");
          for(let i=0;i<22;i++)parts.push({x:m.x,y:m.y,vx:rnd(-3,3),vy:rnd(-3,3),t:rnd(.3,.8),c:m.boss?"#ffd94a":"#8f1414",s:rnd(2,5)});
          if(m.boss){boss=null;save.bossKills++;shake=.5;flash=.4;
            if(isRift){save.riftBest=Math.max(save.riftBest,mode.lv);save.rift=clamp(Math.max(save.rift,mode.lv+1),1,100);}
            if(isRush)save.rushBest=Math.max(save.rushBest,mode.stage);
            const coins=isRift?8+mode.lv:isRush?6+mode.stage*2:10+zoneIdx*5; K.giveCoins(ctx,coins,"diablo2").catch(()=>{});
            persist();showEnd(true,coins);
          } else if(killsHere>=goalKills&&!bossSpawned){bossSpawned=true;boss=spawnMon(true);snd("boss");shake=.4;
            el.querySelector("#d2Quest").textContent="⚠️ "+boss.name+" 出現了！";ctx.toast("⚠️ "+boss.name+" 出現了！");}
          updateTop();persist();
        }
      };
      const heroAttack=()=>{
        if(hero.atkCd>0||hero.dead)return;
        let m=hero.target&&!hero.target.dead?hero.target:null;
        if(!m||dist(hero,m)>cls.range+1.2){m=mons.filter(x=>!x.dead).sort((a,b)=>dist(hero,a)-dist(hero,b))[0];}
        if(!m||dist(hero,m)>cls.range+1.2)return;
        hero.target=m;hero.face=m.x>=hero.x?1:-1;hero.atkCd=.55;hero.swing=.22;snd("swing");
        if(cls.range>2){projs.push({x:hero.x,y:hero.y,target:m,spd:14,dmg:st.atk*rnd(.85,1.15),c:cls.color,kind:cls.k});}
        else{const crit=Math.random()*100<st.crit;later(()=>{if(!m.dead){snd("hit");hurtMon(m,st.atk*rnd(.85,1.15)*(crit?1.9:1),crit);}},110);}
      };
      const useSkill=i=>{
        if(hero.dead||hero.skillCd[i]>0)return;
        const sk=cls.skills[i]; if(hero.mp<sk[2]){ctx.toast("魔力不足！點藍球喝藥水");return;}
        hero.mp-=sk[2];hero.skillCd[i]=[2.5,6,10,14][i];snd("skill");
        const near=mons.filter(m=>!m.dead&&dist(hero,m)<(i===1?3.2:7)).sort((a,b)=>dist(hero,a)-dist(hero,b));
        const dmgMul=[2.2,1.7,0,3.6][i];
        if(i===2){ if(cls.k==="knight"){hero.shield=6;floats.push({x:hero.x,y:hero.y,txt:"聖光盾！",c:"#ffe9a8",t:1});}
          else if(cls.k==="mage"){near.forEach(m=>{m.slow=3;hurtMon(m,st.atk*1.2,false);});ringFx("#a8d8f0",3.4);}
          else{hero.haste=4;floats.push({x:hero.x,y:hero.y,txt:"疾風步！",c:"#7ec850",t:1});} }
        else if(i===1){ ringFx(cls.color,3.4); near.slice(0,10).forEach(m=>hurtMon(m,st.atk*dmgMul*rnd(.85,1.15),Math.random()<.2)); }
        else if(i===3){ shake=.35; near.slice(0,12).forEach((m,j)=>later(()=>{if(!m.dead)hurtMon(m,st.atk*dmgMul*rnd(.85,1.15),true);burstFx(m.x,m.y,cls.color);},j*90)); }
        else{ const m=near[0]; if(m){hero.target=m;projs.push({x:hero.x,y:hero.y,target:m,spd:16,dmg:st.atk*dmgMul,c:cls.color,kind:"skill",splash:cls.k==="mage"?1.6:0,poison:cls.k==="ranger"?3:0});} else hero.mp+=sk[2],hero.skillCd[i]=0; }
        updateHud();
      };
      const ringFx=(c,r)=>{for(let i=0;i<36;i++){const a=i/36*Math.PI*2;parts.push({x:hero.x+Math.cos(a)*r*.4,y:hero.y+Math.sin(a)*r*.4,vx:Math.cos(a)*4,vy:Math.sin(a)*4,t:.45,c,s:3});}};
      const burstFx=(x,y,c)=>{for(let i=0;i<18;i++)parts.push({x,y,vx:rnd(-3,3),vy:rnd(-3,3),t:rnd(.25,.6),c,s:rnd(2,5)});};
      const drinkHp=()=>{if(save.potions<=0){ctx.toast("沒有生命藥水了，打怪會掉");return;}if(hero.hp>=st.maxHp)return;save.potions--;hero.hp=clamp(hero.hp+st.maxHp*.45,0,st.maxHp);snd("potion");persist();updateHud();};
      const drinkMp=()=>{if(save.mpPotions<=0){ctx.toast("沒有魔力藥水了");return;}if(hero.mp>=st.maxMp)return;save.mpPotions--;hero.mp=clamp(hero.mp+st.maxMp*.5,0,st.maxMp);snd("potion");persist();updateHud();};

      function updateTop(){const z=el.querySelector(".d2Zone span");if(z)z.textContent=isRush?`連戰魔王・第 ${mode.stage}/12 關`:isRift?`擊殺 ${Math.min(killsHere,goalKills)}/${goalKills}・剩 ${Math.max(0,Math.ceil(riftT))} 秒${bossSpawned?"・守護者戰！":""}`:`${zone.sub}・擊殺 ${Math.min(killsHere,goalKills)}/${goalKills}${bossSpawned?"・魔王戰！":""}`;}
      function updateHud(){
        const hpF=clamp(hero.hp/st.maxHp,0,1),mpF=clamp(hero.mp/st.maxMp,0,1);
        const ho=el.querySelector("#d2HpOrb"),mo=el.querySelector("#d2MpOrb");if(!ho)return;
        ho.querySelector("i").style.height=(hpF*100)+"%";ho.querySelector("b").textContent=Math.ceil(hero.hp);
        ho.querySelector("span").textContent="🧪×"+save.potions;
        mo.querySelector("i").style.height=(mpF*100)+"%";mo.querySelector("b").textContent=Math.ceil(hero.mp);
        mo.querySelector("span").textContent="🔵×"+save.mpPotions;
        el.querySelector("#d2Gold").textContent=save.gold.toLocaleString();
        const rn=el.querySelector("#d2Runes");if(rn)rn.textContent=save.runes;
        el.querySelectorAll(".d2PotionBelt button span").forEach((sp,i)=>{sp.textContent=i===0?save.potions:i===2?save.mpPotions:"";});
        el.querySelector("#d2Atk").textContent=st.atk;
        el.querySelector("#d2Lv").textContent="Lv."+save.lv;
        el.querySelector("#d2ExpFill").style.width=(clamp(save.exp/(60*Math.pow(save.lv,1.55)),0,1)*100)+"%";
        el.querySelectorAll(".d2Skill").forEach((b,i)=>{const cd=hero.skillCd[i],max=[2.5,6,10,14][i];
          b.querySelector(".cd").style.height=(clamp(cd/max,0,1)*100)+"%";b.classList.toggle("noMp",hero.mp<cls.skills[i][2]);});
        const bb=el.querySelector("#d2BossBar");
        if(boss&&!boss.dead){bb.classList.remove("hidden");bb.querySelector("span").textContent="👑 "+boss.name;bb.querySelector("i").style.width=(clamp(boss.hp/boss.maxHp,0,1)*100)+"%";}
        else bb.classList.add("hidden");
      }
      function showPanel(html){const p=el.querySelector("#d2Panel");p.innerHTML=html;p.classList.remove("hidden");
        p.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>p.classList.add("hidden")));return p;}
      function showMap(){
        const p=showPanel(`<div class="d2PanelBox"><h3>🗺️ 世界地圖</h3>
          <button class="d2ZoneBtn rift" id="d2MapRift"><b>🌀 大秘境 Lv.${save.rift}</b><span>100 層・限時・守護者・符文掉落（最高 ${save.riftBest} 層）</span></button>
          <button class="d2ZoneBtn rush" id="d2MapRush"><b>👑 Boss Rush</b><span>12 連戰魔王（最高 ${save.rushBest} 關）</span></button>
          ${ZONES.map((z,i)=>{
          const locked=i>save.bestZone&&i>save.zone;
          return `<button class="d2ZoneBtn" data-z="${i}" ${locked?"disabled":""}><b>${locked?"🔒":"⚔️"} ${z.n}</b><span>${z.sub}・魔王 ${z.boss}</span></button>`;}).join("")}<button class="d2Btn sub" data-close>關閉 (M)</button></div>`);
        p.querySelectorAll(".d2ZoneBtn[data-z]").forEach(b=>b.addEventListener("click",()=>{cleanupRun();start(+b.dataset.z);}));
        p.querySelector("#d2MapRift").addEventListener("click",()=>{cleanupRun();start((save.rift-1)%5,{type:"rift",lv:save.rift});});
        p.querySelector("#d2MapRush").addEventListener("click",()=>{cleanupRun();start(4,{type:"rush",stage:1});});
      }
      function showBag(q){
        q=(typeof q==="string"?q:"").trim();
        const eq=SLOTS.map(s=>{const it=save.equip[s[0]];return `<div class="d2EqSlot"><span>${s[2]} ${s[1]}</span>${it?itemHtml(it):"<em>（空）</em>"}</div>`;}).join("");
        const rows=save.bag.map((it,i)=>({it,i})).filter(r=>!q||r.it.name.includes(q)||RAR[r.it.rar].n.includes(q));
        const bag=rows.map(({it,i})=>`<div class="d2BagRow" data-row="${i}" title="雙擊穿上">${itemHtml(it)}<div><button data-equip="${i}">穿上</button>${!it.rw&&["weapon","armor","helm","shield"].includes(it.slot)?`<button data-rw="${i}">ᚱ 一鍵符文之語</button>`:""}<button data-sell="${i}">賣 ${Math.round(20+itemPower(it)*2)}金</button></div></div>`).join("")||"<p>沒有符合的裝備，去打怪撿裝備！</p>";
        const p=showPanel(`<div class="d2PanelBox wide"><h3>🎒 背包・編年史・${cls.n} Lv.${save.lv}</h3><div class="d2Stats">攻擊 ${st.atk}・生命 ${st.maxHp}・魔力 ${st.maxMp}・暴擊 ${st.crit}%・金幣 ${save.gold.toLocaleString()}・符文 ᚱ ${save.runes}</div>
          <div class="d2BagTools"><input id="d2BagSearch" placeholder="🔍 搜尋裝備／稀有度" value="${esc(q)}"><button id="d2BagSort" title="長壓也可整理">↕️ 整理</button></div>
          <div class="d2EqGrid">${eq}</div><h4>背包 (${save.bag.length}/40)・雙擊穿裝・長壓整理</h4>${bag}<button class="d2Btn sub" data-close>關閉 (I)</button></div>`);
        const sortBag=()=>{save.bag.sort((a,b)=>itemPower(b)-itemPower(a));persist();snd("loot");showBag(q);ctx.toast("🎒 背包整理好了");};
        p.querySelector("#d2BagSort").addEventListener("click",sortBag);
        const si=p.querySelector("#d2BagSearch");si.addEventListener("input",()=>{const v=si.value;showBag(v);const n=el.querySelector("#d2BagSearch");n.focus();n.setSelectionRange(v.length,v.length);});
        let pressT=0;p.addEventListener("pointerdown",()=>{pressT=setTimeout(sortBag,650);});
        p.addEventListener("pointerup",()=>clearTimeout(pressT));p.addEventListener("pointercancel",()=>clearTimeout(pressT));
        p.querySelectorAll("[data-rw]").forEach(b=>b.addEventListener("click",()=>{const it=save.bag[+b.dataset.rw];
          if(save.runes<1){ctx.toast("符文不足！打魔王／大秘境守護者會掉 ᚱ");return;}
          save.runes--;it.rw=1;it.base=Math.round(it.base*1.35);it.name="符文・"+it.name.replace(/^符文・/,"");
          it.aff.push([0,ri(4,8+save.lv)],[2,ri(3,7)]);snd("level");persist();updateHud();showBag(q);ctx.toast("ᚱ 符文之語完成："+esc(it.name));}));
        p.querySelectorAll("[data-row]").forEach(r=>r.addEventListener("dblclick",()=>{const b=r.querySelector("[data-equip]");if(b)b.click();}));
        p.querySelectorAll("[data-equip]").forEach(b=>b.addEventListener("click",()=>{const it=save.bag.splice(+b.dataset.equip,1)[0];
          const old=save.equip[it.slot];save.equip[it.slot]=it;if(old)save.bag.push(old);
          st=stats();hero.hp=clamp(hero.hp,0,st.maxHp);hero.mp=clamp(hero.mp,0,st.maxMp);snd("loot");persist();updateHud();showBag();}));
        p.querySelectorAll("[data-sell]").forEach(b=>b.addEventListener("click",()=>{const it=save.bag.splice(+b.dataset.sell,1)[0];
          save.gold+=Math.round(20+itemPower(it)*2);snd("loot");persist();updateHud();showBag();}));
      }
      function showEnd(win,coins){
        if(ended)return;ended=true;
        const next=zoneIdx<4;
        const title=win?(isRift?`🌀 大秘境 Lv.${mode.lv} 通關！`:isRush?(mode.stage>=12?"👑 Boss Rush 全制霸！":`👑 第 ${mode.stage} 關擊破！`):"🏆 擊敗 "+zone.boss+"！"):(isRift&&riftT<=0?"⏰ 大秘境時間到…":"💀 你倒下了…");
        const p=showPanel(`<div class="d2PanelBox"><h3>${title}</h3>
          <p>${win?`得到 ${coins} 貓幣${isRift?"，下一層已解鎖！":isRush&&mode.stage<12?"，下一位魔王來了！":next?"，下一幕已解鎖！":"，你拯救了永夜大地！"}`:"金幣掉了一些，回到營地再戰吧。"}</p>
          <div class="d2Stats">Lv.${save.lv}・擊殺 ${save.kills}・魔王擊敗 ${save.bossKills}・金幣 ${save.gold.toLocaleString()}・符文 ${save.runes}</div>
          ${win&&!isRift&&!isRush&&next?`<button class="d2Btn" id="d2Next">前往 ${ZONES[zoneIdx+1].n} ▶</button>`:""}
          ${win&&isRift&&mode.lv<100?`<button class="d2Btn rift" id="d2Next">🌀 挑戰大秘境 Lv.${mode.lv+1} ▶</button>`:""}
          ${win&&isRush&&mode.stage<12?`<button class="d2Btn rush" id="d2Next">👑 Boss Rush 第 ${mode.stage+1} 關 ▶</button>`:""}
          <button class="d2Btn" id="d2Again">${win?"再刷一次":"復活再戰"}</button>
          <button class="d2Btn sub" id="d2Lobby">回營地</button></div>`);
        const nx=p.querySelector("#d2Next");if(nx)nx.addEventListener("click",()=>{cleanupRun();
          if(isRift)start(mode.lv%5,{type:"rift",lv:mode.lv+1});
          else if(isRush)start(4,{type:"rush",stage:mode.stage+1});
          else start(zoneIdx+1);});
        p.querySelector("#d2Again").addEventListener("click",()=>{cleanupRun();start(zoneIdx,mode);});
        p.querySelector("#d2Lobby").addEventListener("click",()=>{cleanupRun();lobby();});
      }

      // input: click/tap move+attack, drag continuous, WASD
      let pointerDown=false,keys={};
      const pointerPos=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
      const onDown=e=>{audio();pointerDown=true;const [px,py]=pointerPos(e);aimAt(px,py);};
      const onMove=e=>{if(!pointerDown)return;const [px,py]=pointerPos(e);aimAt(px,py);};
      const onUp=()=>pointerDown=false;
      function aimAt(px,py){
        // loot first
        let best=null,bd=46;
        loots.forEach(l=>{const [lx,ly]=iso(l.x,l.y);const d=Math.hypot(lx-px,ly-py);if(d<bd){bd=d;best={loot:l};}});
        mons.forEach(m=>{if(m.dead)return;const [mx,my]=iso(m.x,m.y);const d=Math.hypot(mx-px,my-(py-26));if(d<52&&( !best||d<bd)){bd=d;best={mon:m};}});
        if(best&&best.mon){hero.target=best.mon;hero.tx=best.mon.x;hero.ty=best.mon.y;}
        else if(best&&best.loot){hero.lootTarget=best.loot;hero.tx=best.loot.x;hero.ty=best.loot.y;hero.target=null;}
        else{const w=uniso(px,py);hero.tx=clamp(w.x,-WORLD,WORLD);hero.ty=clamp(w.y,-WORLD,WORLD);hero.target=null;hero.lootTarget=null;
          parts.push({x:hero.tx,y:hero.ty,vx:0,vy:0,t:.4,c:"#ffd94a",s:4,ring:1});}
      }
      cv.addEventListener("pointerdown",onDown);cv.addEventListener("pointermove",onMove);
      window.addEventListener("pointerup",onUp);
      const keyDown=e=>{const k=e.key.toLowerCase();keys[k]=true;
        if(k>="1"&&k<="4")useSkill(+k-1);
        else if(k==="q")drinkHp();else if(k==="e")drinkMp();
        else if(k==="i"){const p=el.querySelector("#d2Panel");p.classList.contains("hidden")?showBag():p.classList.add("hidden");}
        else if(k==="m"){const p=el.querySelector("#d2Panel");p.classList.contains("hidden")?showMap():p.classList.add("hidden");}
        else if(k===" "){e.preventDefault();heroAttack();}
      };
      const keyUp=e=>keys[e.key.toLowerCase()]=false;
      window.addEventListener("keydown",keyDown);window.addEventListener("keyup",keyUp);
      el.querySelectorAll(".d2Skill").forEach(b=>b.addEventListener("click",()=>useSkill(+b.dataset.i)));
      el.querySelector("#d2HpOrb").addEventListener("click",drinkHp);
      el.querySelector("#d2MpOrb").addEventListener("click",drinkMp);
      el.querySelector("#d2BagBtn").addEventListener("click",showBag);
      el.querySelector("#d2MapBtn").addEventListener("click",showMap);
      el.querySelector("#d2Back").addEventListener("click",()=>{cleanupRun();lobby();});
      el.querySelector("#d2Full").addEventListener("click",()=>{const w=el.querySelector(".d2Wrap");if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else if(w.requestFullscreen)w.requestFullscreen().catch(()=>{});});
      el.querySelectorAll(".d2PotionBelt button").forEach(b=>b.addEventListener("click",()=>b.dataset.pot==="hp"?drinkHp():drinkMp()));
      // D2R Mobile touch: left virtual joystick, drag to move/aim
      const joy={x:0,y:0,on:false,id:null};
      const joyEl=el.querySelector("#d2Joy"),knob=el.querySelector("#d2JoyKnob");
      const joyMove=e=>{if(!joy.on||e.pointerId!==joy.id)return;const r=joyEl.getBoundingClientRect();
        let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);const d=Math.hypot(dx,dy),max=r.width/2-8;
        if(d>max){dx*=max/d;dy*=max/d;}joy.x=dx/max;joy.y=dy/max;
        knob.style.transform=`translate(${dx}px,${dy}px)`;};
      joyEl.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();audio();joy.on=true;joy.id=e.pointerId;joyEl.setPointerCapture(e.pointerId);joyMove(e);});
      joyEl.addEventListener("pointermove",joyMove);
      const joyEnd=e=>{if(e.pointerId!==joy.id)return;joy.on=false;joy.x=joy.y=0;knob.style.transform="";};
      joyEl.addEventListener("pointerup",joyEnd);joyEl.addEventListener("pointercancel",joyEnd);

      function cleanupRun(){cancelAnimationFrame(raf);raf=0;window.removeEventListener("resize",resize);
        window.removeEventListener("pointerup",onUp);window.removeEventListener("keydown",keyDown);window.removeEventListener("keyup",keyUp);persist();}
      stopFn=cleanupRun;

      // drawing helpers (original vector art, isometric)
      function drawTile(x,y,c){const [sx,sy]=iso(x,y);const s=Math.min(W,H)/15.5;
        g.beginPath();g.moveTo(sx,sy-s*.43);g.lineTo(sx+s*.86,sy);g.lineTo(sx,sy+s*.43);g.lineTo(sx-s*.86,sy);g.closePath();g.fillStyle=c;g.fill();
        g.strokeStyle="rgba(0,0,0,.16)";g.lineWidth=1;g.stroke();
        const h1=Math.abs(Math.sin(x*91.7+y*47.3)*24634.6)%1,h2=Math.abs(Math.sin(x*39.1-y*83.9)*12345.6)%1;
        g.fillStyle=h1<.5?"rgba(255,240,200,.07)":"rgba(0,0,0,.18)";
        g.beginPath();g.ellipse(sx+(h1-.5)*s*.9,sy+(h2-.5)*s*.42,2+h2*3.4,1.2+h1*1.8,0,0,7);g.fill();
        if(h2>.93){g.strokeStyle=zone.accent+"55";g.lineWidth=1.4;g.beginPath();
          for(let i=-1;i<2;i++){g.moveTo(sx+i*3,sy+3);g.quadraticCurveTo(sx+i*4,sy-4,sx+i*6,sy-8-h1*5);}g.stroke();}}
      function shadow(x,y,r){const [sx,sy]=iso(x,y);g.beginPath();g.ellipse(sx,sy,r,r*.42,0,0,7);g.fillStyle="rgba(0,0,0,.45)";g.fill();}
      function drawHero(){
        const [sx,sy]=iso(hero.x,hero.y);const bob=Math.abs(Math.sin(hero.walk))*3, f=hero.face;
        shadow(hero.x,hero.y,20);
        if(hero.shield>0){g.beginPath();g.ellipse(sx,sy-30,30,38,0,0,7);g.strokeStyle="rgba(255,233,168,.8)";g.lineWidth=3;g.stroke();}
        g.save();g.translate(sx,sy-bob);g.scale(f,1);
        // cape
        g.beginPath();g.moveTo(-6,-46);g.quadraticCurveTo(-26,-30,-20,-4);g.lineTo(-4,-10);g.closePath();g.fillStyle=cls.k==="mage"?"#2a3a7a":cls.k==="ranger"?"#2a5a2a":cls.k==="warlock"?"#4a1f6e":"#7a1f1f";g.fill();
        // legs
        const lp=Math.sin(hero.walk)*7;
        g.strokeStyle="#2c2620";g.lineWidth=7;g.lineCap="round";
        g.beginPath();g.moveTo(-3,-20);g.lineTo(-3+lp,-2);g.moveTo(4,-20);g.lineTo(4-lp,-2);g.stroke();
        // armor body
        const grd=g.createLinearGradient(0,-52,0,-16);grd.addColorStop(0,"#8a93a3");grd.addColorStop(.5,"#565e6e");grd.addColorStop(1,"#333a47");
        g.beginPath();g.moveTo(-11,-50);g.lineTo(11,-50);g.lineTo(9,-18);g.lineTo(-9,-18);g.closePath();g.fillStyle=grd;g.fill();g.strokeStyle="#1c1f26";g.lineWidth=2;g.stroke();
        g.fillStyle=cls.color;g.fillRect(-11,-36,22,4);
        // shield arm
        if(cls.k==="knight"){g.beginPath();g.moveTo(-16,-48);g.lineTo(-6,-48);g.lineTo(-7,-24);g.lineTo(-11,-18);g.lineTo(-15,-24);g.closePath();g.fillStyle="#6e7889";g.fill();g.strokeStyle="#c9a45c";g.stroke();}
        // weapon arm + swing
        const sw=hero.swing>0?Math.sin((.22-hero.swing)/.22*Math.PI)*1.5-.4:-.25;
        g.save();g.translate(10,-46);g.rotate(sw);
        g.strokeStyle="#d8c8a8";g.lineWidth=6;g.beginPath();g.moveTo(0,0);g.lineTo(8,8);g.stroke();
        if(cls.k==="ranger"){g.strokeStyle="#7a4a22";g.lineWidth=3.5;g.beginPath();g.arc(14,4,17,-1.2,1.2);g.stroke();g.strokeStyle="#e8e2d4";g.lineWidth=1.2;g.beginPath();g.moveTo(19,-11);g.lineTo(19,19);g.stroke();}
        else if(cls.k==="mage"){g.strokeStyle="#5b4326";g.lineWidth=4;g.beginPath();g.moveTo(6,12);g.lineTo(16,-22);g.stroke();g.beginPath();g.arc(17,-26,6,0,7);g.fillStyle="#6ab0ff";g.fill();g.beginPath();g.arc(17,-26,11,0,7);g.fillStyle="rgba(106,176,255,.3)";g.fill();}
        else if(cls.k==="warlock"){g.save();g.translate(14,-2);g.rotate(-.25);g.fillStyle="#3a1f52";g.fillRect(-3,-13,17,24);g.strokeStyle="#b06ae0";g.lineWidth=2;g.strokeRect(-3,-13,17,24);g.fillStyle="#e8dcc0";g.fillRect(0,-10,11,18);g.fillStyle="#b06ae0";g.beginPath();g.arc(5.5,-1,3.4,0,7);g.fill();g.restore();
          g.beginPath();g.arc(20,-24,5,0,7);g.fillStyle="#b06ae0";g.fill();g.beginPath();g.arc(20,-24,10,0,7);g.fillStyle="rgba(176,106,224,.3)";g.fill();}
        else{g.strokeStyle="#dfe6ee";g.lineWidth=4.5;g.beginPath();g.moveTo(8,8);g.lineTo(26,-16);g.stroke();g.strokeStyle="#c9a45c";g.lineWidth=3;g.beginPath();g.moveTo(4,4);g.lineTo(12,12);g.stroke();}
        g.restore();
        // cat head + helm/hood
        g.beginPath();g.arc(0,-60,12,0,7);g.fillStyle="#e8b088";g.fill();g.strokeStyle="#1c1f26";g.lineWidth=1.5;g.stroke();
        g.beginPath();g.moveTo(-11,-66);g.lineTo(-13,-79);g.lineTo(-3,-71);g.moveTo(11,-66);g.lineTo(13,-79);g.lineTo(3,-71);g.closePath();g.fillStyle="#e8b088";g.fill();g.stroke();
        if(cls.k==="knight"){g.beginPath();g.arc(0,-63,13,Math.PI,0);g.fillStyle="#8a93a3";g.fill();g.fillRect(-13,-65,26,4);g.fillStyle="#c9a45c";g.fillRect(-2,-82,4,10);}
        else if(cls.k==="mage"){g.beginPath();g.moveTo(-14,-64);g.lineTo(2,-90);g.lineTo(14,-64);g.closePath();g.fillStyle="#2a3a7a";g.fill();g.fillStyle="#6ab0ff";g.fillRect(-14,-66,28,4);}
        else if(cls.k==="warlock"){g.beginPath();g.arc(0,-62,13.5,Math.PI*.9,Math.PI*2.1);g.fillStyle="#2c1544";g.fill();g.strokeStyle="#b06ae0";g.lineWidth=2;g.beginPath();g.moveTo(-9,-70);g.quadraticCurveTo(-16,-80,-13,-87);g.moveTo(9,-70);g.quadraticCurveTo(16,-80,13,-87);g.stroke();}
        else{g.beginPath();g.arc(0,-62,13,Math.PI*.95,Math.PI*2.05);g.fillStyle="#2a5a2a";g.fill();}
        g.fillStyle="#1c1f26";g.beginPath();g.arc(4,-60,1.8,0,7);g.fill();
        g.restore();
        g.font="bold 11px sans-serif";g.textAlign="center";g.fillStyle="#ffe9c4";g.strokeStyle="#000";g.lineWidth=3;
        g.strokeText((ctx.me.name||"英雄")+" Lv."+save.lv,sx,sy-92-bob);g.fillText((ctx.me.name||"英雄")+" Lv."+save.lv,sx,sy-92-bob);
      }
      function drawMon(m){
        const [sx,sy]=iso(m.x,m.y);const sc=m.boss?1.9:m.elite?1.35:1;const bob=Math.abs(Math.sin(m.walk))*3*sc;
        shadow(m.x,m.y,18*sc);
        g.save();g.translate(sx,sy-bob);g.scale(m.face*sc,sc);
        const body=m.flash>0?"#fff":(m.name.includes("骷髏")||m.name.includes("幽魂")?"#cfd3d8":m.name.includes("蜘蛛")?"#3a2a4a":m.boss?"#5a1414":"#4a5a3a");
        const lp=Math.sin(m.walk)*6;
        g.strokeStyle="#241c14";g.lineWidth=6;g.lineCap="round";
        g.beginPath();g.moveTo(-3,-18);g.lineTo(-3+lp,-2);g.moveTo(4,-18);g.lineTo(4-lp,-2);g.stroke();
        g.beginPath();g.moveTo(-11,-46);g.lineTo(11,-46);g.lineTo(8,-16);g.lineTo(-8,-16);g.closePath();g.fillStyle=body;g.fill();g.strokeStyle="#14100c";g.lineWidth=2;g.stroke();
        // arms claws
        const ap=Math.sin(m.walk)*4;
        g.strokeStyle=body;g.lineWidth=6;g.beginPath();g.moveTo(-10,-42);g.lineTo(-18,-24+ap);g.moveTo(10,-42);g.lineTo(18,-24-ap);g.stroke();
        g.strokeStyle="#e8e2d4";g.lineWidth=2;[-18,18].forEach((ax,i)=>{for(let j=-1;j<2;j++){g.beginPath();g.moveTo(ax,-24+(i?-ap:ap));g.lineTo(ax+(i?5:-5),-18+(i?-ap:ap)+j*3);g.stroke();}});
        // head horns eyes
        g.beginPath();g.arc(0,-56,11,0,7);g.fillStyle=body;g.fill();g.stroke();
        g.strokeStyle="#e8dcc0";g.lineWidth=3.5;g.beginPath();g.moveTo(-8,-63);g.quadraticCurveTo(-17,-72,-15,-80);g.moveTo(8,-63);g.quadraticCurveTo(17,-72,15,-80);g.stroke();
        g.fillStyle=m.boss||m.elite?"#ff2a2a":"#ffd94a";g.beginPath();g.arc(-4,-57,2.2,0,7);g.arc(4,-57,2.2,0,7);g.fill();
        g.strokeStyle="#14100c";g.lineWidth=2;g.beginPath();g.moveTo(-5,-49);g.lineTo(5,-49);g.stroke();
        g.fillStyle="#fff";[-4,0,4].forEach(tx=>{g.beginPath();g.moveTo(tx-1.5,-49);g.lineTo(tx+1.5,-49);g.lineTo(tx,-44);g.closePath();g.fill();});
        if(m.boss){g.strokeStyle="#c9a45c";g.lineWidth=3;g.beginPath();g.moveTo(-10,-68);g.lineTo(-6,-78);g.lineTo(0,-69);g.lineTo(6,-78);g.lineTo(10,-68);g.stroke();}
        g.restore();
        // hp bar + name
        const w=44*sc;g.fillStyle="rgba(0,0,0,.65)";g.fillRect(sx-w/2,sy-84*sc,w,6);
        g.fillStyle=m.boss?"#ff2a2a":"#c81e1e";g.fillRect(sx-w/2,sy-84*sc,w*clamp(m.hp/m.maxHp,0,1),6);
        g.font="bold 10px sans-serif";g.textAlign="center";g.fillStyle=m.elite?"#f2d24b":"#e8e2d4";g.strokeStyle="#000";g.lineWidth=3;
        g.strokeText(m.name,sx,sy-88*sc);g.fillText(m.name,sx,sy-88*sc);
      }
      function drawDecor(d){
        const [sx,sy]=iso(d.x,d.y);if(sx<-60||sx>W+60||sy<-80||sy>H+60)return;
        g.save();g.translate(sx,sy);g.scale(d.s,d.s);
        if(d.t===0){g.strokeStyle="#2c2118";g.lineWidth=6;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(3,-26,-4,-44);g.stroke();g.lineWidth=3.5;g.beginPath();g.moveTo(-2,-32);g.lineTo(-20,-48);g.moveTo(-3,-40);g.lineTo(14,-56);g.stroke();}
        else if(d.t===1){g.fillStyle="#4a4a52";g.beginPath();g.moveTo(-14,0);g.lineTo(-8,-18);g.lineTo(6,-24);g.lineTo(15,-6);g.lineTo(12,0);g.closePath();g.fill();g.fillStyle="#5d5d68";g.beginPath();g.moveTo(-8,-18);g.lineTo(6,-24);g.lineTo(2,-8);g.closePath();g.fill();}
        else if(d.t===2){g.fillStyle="#6e7889";g.beginPath();g.moveTo(-8,0);g.lineTo(-8,-24);g.quadraticCurveTo(0,-32,8,-24);g.lineTo(8,0);g.closePath();g.fill();g.strokeStyle="#3a404c";g.lineWidth=2;g.stroke();g.beginPath();g.moveTo(-4,-18);g.lineTo(4,-18);g.moveTo(-4,-12);g.lineTo(3,-12);g.stroke();}
        else if(d.t===3){const fl=.8+Math.sin(Date.now()/90+d.x)*.25;g.fillStyle="#333";g.fillRect(-3,-16,6,16);g.beginPath();g.ellipse(0,-24,7*fl,12*fl,0,0,7);g.fillStyle="rgba(255,140,40,.85)";g.fill();g.beginPath();g.ellipse(0,-22,3.5*fl,7*fl,0,0,7);g.fillStyle="#ffd94a";g.fill();
          const gr=g.createRadialGradient(0,-22,2,0,-22,60);gr.addColorStop(0,"rgba(255,160,60,.28)");gr.addColorStop(1,"rgba(255,160,60,0)");g.fillStyle=gr;g.beginPath();g.arc(0,-22,60,0,7);g.fill();}
        else{g.strokeStyle="#e8dcc0";g.lineWidth=3;g.beginPath();g.moveTo(-10,-2);g.lineTo(10,-2);g.stroke();g.beginPath();g.arc(14,-4,5,0,7);g.fillStyle="#e8dcc0";g.fill();}
        g.restore();
      }

      let spawnT=2;
      function frame(ts){
        if(!alive||ended&&false)return;
        raf=requestAnimationFrame(frame);
        const dt=Math.min(.05,(ts-lastT)/1000||.016);lastT=ts;
        // update
        hero.atkCd-=dt;hero.swing=Math.max(0,(hero.swing||0)-dt);hero.shield-=dt;hero.haste-=dt;
        hero.skillCd=hero.skillCd.map(c=>Math.max(0,c-dt));
        hero.mp=clamp(hero.mp+dt*2.2,0,st.maxMp);
        if(isRift&&!ended){riftT-=dt;if(Math.ceil(riftT)!==Math.ceil(riftT+dt))updateTop();
          if(riftT<=0&&!hero.dead){hero.dead=true;snd("die");later(()=>showEnd(false,0),600);}}
        let mx=0,my=0;
        if(keys.w||keys.arrowup)my-=1;if(keys.s||keys.arrowdown)my+=1;if(keys.a||keys.arrowleft)mx-=1;if(keys.d||keys.arrowright)mx+=1;
        if(joy.on&&(Math.abs(joy.x)>.14||Math.abs(joy.y)>.14)){
          mx=joy.x+2*joy.y;my=2*joy.y-joy.x; // screen vector -> isometric world vector
          const near=mons.filter(m=>!m.dead).sort((a,b)=>dist(hero,a)-dist(hero,b))[0];
          if(near&&dist(hero,near)<=cls.range+1.1){hero.target=near;heroAttack();}
        }
        const spd=st.spd*(hero.haste>0?1.55:1);
        if(mx||my){const l=Math.hypot(mx,my);hero.x=clamp(hero.x+mx/l*spd*dt,-WORLD,WORLD);hero.y=clamp(hero.y+my/l*spd*dt,-WORLD,WORLD);
          hero.tx=hero.x;hero.ty=hero.y;hero.face=mx<0?-1:mx>0?1:hero.face;hero.walk+=dt*11;if(!joy.on)hero.target=null;}
        else if(!hero.dead){
          const tgt=hero.target&&!hero.target.dead?hero.target:null;
          const dest=tgt?{x:tgt.x,y:tgt.y}:{x:hero.tx,y:hero.ty};
          const d=Math.hypot(dest.x-hero.x,dest.y-hero.y);
          const stopAt=tgt?cls.range*.92:.18;
          if(d>stopAt){hero.x+=(dest.x-hero.x)/d*spd*dt;hero.y+=(dest.y-hero.y)/d*spd*dt;hero.face=dest.x>=hero.x?1:-1;hero.walk+=dt*11;}
          else if(tgt)heroAttack();
        }
        // loot pickup
        loots=loots.filter(l=>{l.t+=dt;
          if(dist(hero,l)<.85){
            if(l.kind==="gold"){save.gold+=l.amt;floats.push({x:l.x,y:l.y,txt:"+"+l.amt+" 金幣",c:"#ffd94a",t:.9});snd("loot");}
            else if(l.kind==="potion"){save.potions++;floats.push({x:l.x,y:l.y,txt:"🧪 生命藥水",c:"#ff8a9a",t:.9});snd("loot");}
            else if(l.kind==="mpPotion"){save.mpPotions++;floats.push({x:l.x,y:l.y,txt:"🔵 魔力藥水",c:"#6ab0ff",t:.9});snd("loot");}
            else if(l.kind==="rune"){save.runes++;floats.push({x:l.x,y:l.y,txt:"ᚱ 符文 +1",c:"#ffb84a",t:1.2,big:1});snd("loot");}
            else if(l.kind==="item"){ if(save.bag.length>=40){ctx.toast("背包滿了！按 🎒 賣掉一些");return true;}
              save.bag.push(l.item);floats.push({x:l.x,y:l.y,txt:l.item.name,c:RAR[l.item.rar].c,t:1.3,big:l.item.rar>=3});snd("loot");
              if(l.item.rar>=2)ctx.toast(`撿到 <b style="color:${RAR[l.item.rar].c}">${esc(l.item.name)}</b>！按 🎒 穿上`); }
            persist();updateHud();return false;}
          return l.t<90;});
        // monsters
        spawnT-=dt;
        if(spawnT<=0&&!bossSpawned&&!isRush&&mons.filter(m=>!m.dead).length<11){spawnMon(false);spawnT=rnd(1.6,3);}
        mons.forEach(m=>{if(m.dead)return;m.flash-=dt;m.atkCd-=dt;
          if(m.poison>0){m.poison-=dt;m.hp-=st.atk*.35*dt;if(m.hp<=0)hurtMon(m,0,false);}
          const d=dist(m,hero),mspd=m.spd*(m.slow>0?.45:1);m.slow-=dt;
          if(d<13&&!hero.dead){ if(d>1.05){m.x+=(hero.x-m.x)/d*mspd*dt;m.y+=(hero.y-m.y)/d*mspd*dt;m.face=hero.x>=m.x?1:-1;m.walk+=dt*9;}
            else if(m.atkCd<=0){m.atkCd=rnd(.9,1.4);
              const dmg=m.atk*rnd(.8,1.2)*(hero.shield>0?.35:1);hero.hp-=dmg;snd("hurt");shake=Math.max(shake,.12);
              floats.push({x:hero.x,y:hero.y,txt:"-"+Math.round(dmg),c:"#ff5a4a",t:.8});
              if(hero.hp<=0&&!hero.dead){hero.hp=0;hero.dead=true;snd("die");save.gold=Math.max(0,save.gold-Math.round(save.gold*.1));persist();later(()=>showEnd(false,0),900);}
              updateHud();} }
        });
        mons=mons.filter(m=>!m.dead);
        // projectiles
        projs=projs.filter(p=>{if(!p.target||p.target.dead)return false;
          const d=dist(p,p.target);if(d<.45){const crit=Math.random()*100<st.crit;snd("hit");
            if(p.splash)mons.filter(m=>!m.dead&&dist(m,p.target)<p.splash).forEach(m=>hurtMon(m,p.dmg*(m===p.target?1:.6),crit));
            else hurtMon(p.target,p.dmg*(crit?1.9:1),crit);
            if(p.poison)p.target.poison=p.poison;
            burstFx(p.target.x,p.target.y,p.c);return false;}
          p.x+=(p.target.x-p.x)/d*p.spd*dt;p.y+=(p.target.y-p.y)/d*p.spd*dt;
          parts.push({x:p.x,y:p.y,vx:0,vy:0,t:.25,c:p.c,s:3});return true;});
        parts=parts.filter(p=>{p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;return p.t>0;});
        floats=floats.filter(f=>{f.t-=dt;return f.t>0;});
        shake=Math.max(0,shake-dt);flash=Math.max(0,flash-dt);

        // draw
        g.setTransform(DPR,0,0,DPR,0,0);
        g.fillStyle="#0d0a08";g.fillRect(0,0,W,H);
        g.save();if(shake>0)g.translate(rnd(-1,1)*shake*22,rnd(-1,1)*shake*22);
        const R=11;
        for(let ty=Math.floor(hero.y)-R;ty<=hero.y+R;ty++)for(let tx=Math.floor(hero.x)-R;tx<=hero.x+R;tx++){
          if(Math.abs(tx)>WORLD||Math.abs(ty)>WORLD)continue;
          const hsh=Math.abs(Math.sin(tx*127.1+ty*311.7)*43758.5)%1;
          drawTile(tx,ty,zone.ground[hsh<.6?0:hsh<.88?1:2]);
        }
        // path / accent cracks
        decor.filter(d=>dist(d,hero)<16).sort((a,b)=>(a.x+a.y)-(b.x+b.y)).forEach(drawDecor);
        if(isRift){const [px,py]=iso(2.6,-2.6);const pu=1+Math.sin(Date.now()/280)*.06;
          const pg=g.createRadialGradient(px,py-58,4,px,py-58,64*pu);pg.addColorStop(0,"rgba(255,90,60,.9)");pg.addColorStop(.55,"rgba(190,20,20,.55)");pg.addColorStop(1,"rgba(120,0,0,0)");
          g.fillStyle=pg;g.beginPath();g.ellipse(px,py-58,34*pu,58*pu,0,0,7);g.fill();
          g.strokeStyle="rgba(255,170,90,.85)";g.lineWidth=2.5;g.beginPath();g.ellipse(px,py-58,25*pu,47*pu,0,0,7);g.stroke();}
        {const [hx,hy]=iso(hero.x,hero.y);const lg=g.createRadialGradient(hx,hy-30,10,hx,hy-30,Math.min(W,H)*.52);
          lg.addColorStop(0,"rgba(255,214,150,.20)");lg.addColorStop(1,"rgba(255,214,150,0)");g.fillStyle=lg;g.fillRect(0,0,W,H);}
        // loot labels (D2 style)
        loots.forEach(l=>{const [sx,sy]=iso(l.x,l.y);const bobY=Math.sin(l.t*4)*2;
          if(l.kind==="item"){g.font="bold 11px sans-serif";g.textAlign="center";
            const label=l.item.name,tw=g.measureText(label).width+12;
            g.fillStyle="rgba(0,0,0,.72)";g.fillRect(sx-tw/2,sy-34+bobY,tw,17);
            g.strokeStyle=RAR[l.item.rar].c;g.lineWidth=1;g.strokeRect(sx-tw/2,sy-34+bobY,tw,17);
            g.fillStyle=RAR[l.item.rar].c;g.fillText(label,sx,sy-22+bobY);
            g.font="15px sans-serif";g.fillText(SLOTS.find(s=>s[0]===l.item.slot)[2],sx,sy-2+bobY);}
          else{g.font="bold 16px sans-serif";g.textAlign="center";g.fillStyle="#ffb84a";g.fillText(l.kind==="gold"?"🪙":l.kind==="potion"?"🧪":l.kind==="rune"?"ᚱ":"🔵",sx,sy+bobY);}
        });
        const ents=[...mons.map(m=>({y:m.x+m.y,draw:()=>drawMon(m)})),{y:hero.x+hero.y,draw:drawHero}].sort((a,b)=>a.y-b.y);
        ents.forEach(e=>e.draw());
        projs.forEach(p=>{const [sx,sy]=iso(p.x,p.y);g.beginPath();g.arc(sx,sy-34,6,0,7);g.fillStyle=p.c;g.fill();g.beginPath();g.arc(sx,sy-34,12,0,7);g.fillStyle=p.c+"44";g.fill();});
        parts.forEach(p=>{const [sx,sy]=iso(p.x,p.y);g.globalAlpha=clamp(p.t*2.4,0,1);
          if(p.ring){g.beginPath();g.ellipse(sx,sy,16*(1-p.t),7*(1-p.t),0,0,7);g.strokeStyle=p.c;g.lineWidth=2.5;g.stroke();}
          else{g.beginPath();g.arc(sx,sy-24,p.s,0,7);g.fillStyle=p.c;g.fill();}g.globalAlpha=1;});
        floats.forEach(f=>{const [sx,sy]=iso(f.x,f.y);g.font=`bold ${f.big?17:13}px sans-serif`;g.textAlign="center";
          g.globalAlpha=clamp(f.t*1.8,0,1);g.strokeStyle="#000";g.lineWidth=3.5;
          const yy=sy-88-(1-f.t)*36;g.strokeText(f.txt,sx,yy);g.fillStyle=f.c;g.fillText(f.txt,sx,yy);g.globalAlpha=1;});
        // drifting embers / ash (remaster atmosphere)
        embers.forEach(e=>{e.z-=e.v*dt;if(e.z<0){e.z=90;e.x=hero.x+rnd(-14,14);e.y=hero.y+rnd(-14,14);}
          const [ex,ey]=iso(e.x,e.y);if(ex<-10||ex>W+10)return;
          g.globalAlpha=.25+Math.abs(Math.sin(Date.now()/600+e.x))*.55;g.fillStyle=isRift?"#ff9a5a":"#ffd9a0";
          g.beginPath();g.arc(ex+Math.sin(Date.now()/900+e.y)*6,ey-e.z,e.s,0,7);g.fill();g.globalAlpha=1;});
        g.restore();
        // vignette + flash
        const vg=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.34,W/2,H/2,Math.max(W,H)*.72);
        vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.62)");g.fillStyle=vg;g.fillRect(0,0,W,H);
        if(hero.hp<st.maxHp*.28&&!hero.dead){g.fillStyle=`rgba(160,10,10,${.14+Math.sin(Date.now()/180)*.07})`;g.fillRect(0,0,W,H);}
        if(flash>0){g.fillStyle=`rgba(255,220,150,${flash*.8})`;g.fillRect(0,0,W,H);}
        // minimap
        const mm=92,mx0=W-mm-10,my0=52;
        g.fillStyle="rgba(10,8,6,.72)";g.fillRect(mx0,my0,mm,mm);g.strokeStyle="#8a6a35";g.lineWidth=1.5;g.strokeRect(mx0,my0,mm,mm);
        const dot=(x,y,c,r)=>{g.beginPath();g.arc(mx0+mm/2+(x-hero.x)*2.1,my0+mm/2+(y-hero.y)*2.1,r,0,7);g.fillStyle=c;g.fill();};
        mons.forEach(m=>dot(m.x,m.y,m.boss?"#ff2a2a":"#c81e1e",m.boss?4:2.4));
        loots.forEach(l=>dot(l.x,l.y,l.kind==="item"?"#f2d24b":"#c9a45c",2));
        dot(hero.x,hero.y,"#fff",3.4);
        updateHud();
      }
      updateHud();updateTop();
      raf=requestAnimationFrame(frame);
      ctx.toast(`⚔️ ${zoneName}：左搖桿移動、點怪攻擊（電腦 WASD＋1~4）`);
    }

    (async()=>{try{const r=await ctx.getState(KEY);save=norm(r&&r.state);}catch(e){save=null;}lobby();})();
    return ()=>{timers.forEach(clearTimeout);clearTimeout(saveTimer);if(save)persist();stopFn();};
  }
 },
 unmount(){document.body.classList.remove("d2On");if(this._stop)this._stop();}
});
if(window.GameArt)window.GameArt.diablo2=()=>`<span class="gaL" style="left:8%;bottom:6%;width:56%">${ICON()}</span>`;
})();
