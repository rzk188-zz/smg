// 喵喵抽卡：卡牌收藏＋E 閃卡全息膜
// 收藏小窩共用一份（game_state「cardgacha」）；貓幣用小窩共用錢包 pet.coins。
// 抽卡優先走伺服器 RPC card_gacha_draw_v4（update_151，扣幣/機率/80抽SSR保底/防重送都在伺服器；十連不保證 SR）；
// SQL 還沒部署時退回共用存檔 CAS 備援（操作 id 防重送、扣幣失敗不發卡），部署後自動改走伺服器。
// 個人收藏期間（cardgacha:<uid>）抽到的卡，進遊戲時自動併回共用收藏一次（ops 記 merge:<uid> 防重複併）。
// 贊助限定貓（銀河披風/鳳凰）不進卡池；抽卡只收藏卡面，不解鎖貓咪本體，貓幣不能儲值。
(function(){
const RAR = { N:{n:"普通",c:"#9aa3ad",bg:"linear-gradient(160deg,#fdfbf7,#eef0f2)"},
              R:{n:"稀有",c:"#4a9fd8",bg:"linear-gradient(160deg,#f2faff,#d8efff)"},
              SR:{n:"超稀有",c:"#9b6dd6",bg:"linear-gradient(160deg,#faf4ff,#eadcff)"},
              SSR:{n:"傳說",c:"#e8a020",bg:"linear-gradient(160deg,#fffaf0,#ffe9b8)"},
              UR:{n:"隱藏",c:"#d4a017",bg:"linear-gradient(160deg,#2b2118,#120e0a 55%,#3a2a12)"} };
// [id, 名稱, 稀有度, 貓, 姿勢/表情, 帽子, 系列]
const CARDS = [
  ["n01","橘貓日常","N","orange","normal",null,"日常"],["n02","白灰斑日常","N","white","normal",null,"日常"],
  ["n03","三花日常","N","calico","normal",null,"日常"],["n04","黑貓日常","N","black","normal",null,"日常"],
  ["n05","灰貓日常","N","gray","normal",null,"日常"],["n06","奶牛日常","N","cow","normal",null,"日常"],
  ["n07","暹羅日常","N","siamese","normal",null,"日常"],["n08","虎斑日常","N","tabby","normal",null,"日常"],
  ["n09","奶茶日常","N","milktea","normal",null,"日常"],["n10","藍貓日常","N","blue","normal",null,"日常"],
  ["n11","粉紅日常","N","pink","normal",null,"日常"],["n12","橘貓趴趴","N","orange","loaf",null,"日常"],
  ["n13","白貓捲捲睡","N","white","curl",null,"日常"],["n14","三花笑咪咪","N","calico","happy",null,"日常"],
  ["n15","黑貓呼嚕睡","N","black","sleep",null,"日常"],["n16","灰貓揮揮手","N","gray","wave",null,"日常"],
  ["n17","奶牛愛心眼","N","cow","love",null,"日常"],["n18","粉紅笑咪咪","N","pink","happy",null,"日常"],
  ["r01","蝴蝶結橘貓","R","orange","happy","bow","裝扮"],["r02","毛帽三花","R","calico","normal","beanie","裝扮"],
  ["r03","漁夫帽虎斑","R","tabby","normal","fisher","裝扮"],["r04","花圈粉紅貓","R","pink","love","wreath","裝扮"],
  ["r05","青蛙帽奶茶","R","milktea","happy","frog","裝扮"],["r06","草帽橘貓","R","orange","wave","straw","裝扮"],
  ["r07","廚師白貓","R","white","happy","chef","職業"],["r08","學士灰貓","R","gray","normal","grad","職業"],
  ["r09","巫師黑貓","R","black","normal","wizard","職業"],["r10","聖誕橘貓","R","orange","happy","santa","節日"],
  ["r11","聖誕三花","R","calico","love","santa","節日"],["r12","睡衣小貓","R","pj","sleep",null,"日常"],
  ["s01","皇冠橘貓","SR","orange","happy","crown","裝扮"],["s02","皇冠粉紅貓","SR","pink","love","crown","裝扮"],
  ["s03","博士貓","SR","star","normal",null,"職業"],["s04","巫師暹羅","SR","siamese","happy","wizard","職業"],
  ["s05","花圈三花","SR","calico","love","wreath","裝扮"],["s06","聖誕藍貓","SR","blue","happy","santa","節日"],
  ["s07","蝴蝶結白貓","SR","white","love","bow","裝扮"],
  ["x01","雪之女王・冰雪銀","SSR","qn1","happy",null,"傳說"],["x02","雪之女王・夜空紫","SSR","qn3","love",null,"傳說"],
  ["x03","皇冠博士貓","SSR","star","happy","crown","傳說"],
  // A 日常第二彈 +18（N12＋R6）：新表情新姿勢
  ["n19","橘貓驚訝","N","orange","surprised",null,"日常"],["n20","三花生氣","N","calico","angry",null,"日常"],
  ["n21","白貓哭哭","N","white","cry",null,"日常"],["n22","粉紅抱抱","N","pink","hug",null,"日常"],
  ["n23","黑貓趴趴","N","black","loaf",null,"日常"],["n24","灰貓捲捲睡","N","gray","curl",null,"日常"],
  ["n25","奶牛揮揮手","N","cow","wave",null,"日常"],["n26","暹羅愛心眼","N","siamese","love",null,"日常"],
  ["n27","虎斑笑咪咪","N","tabby","happy",null,"日常"],["n28","奶茶呼嚕睡","N","milktea","sleep",null,"日常"],
  ["n29","藍貓驚訝","N","blue","surprised",null,"日常"],["n30","橘貓抱抱","N","orange","hug",null,"日常"],
  ["r13","三花哭哭","R","calico","cry",null,"日常"],["r14","黑貓生氣","R","black","angry",null,"日常"],
  ["r15","粉紅驚訝","R","pink","surprised",null,"日常"],["r16","白貓抱抱","R","white","hug",null,"日常"],
  ["r17","藍貓趴趴","R","blue","loaf",null,"日常"],["r18","奶茶捲捲睡","R","milktea","curl",null,"日常"],
  // F 乞丐貓系列 +12（N6＋R6）：十二種顏色，只收藏卡面、不解鎖貓咪本體
  ["p01","乞丐貓・奶油","N","pc1","normal",null,"乞丐貓"],["p02","乞丐貓・橘子","N","pc2","happy",null,"乞丐貓"],
  ["p03","乞丐貓・灰灰","N","pc3","normal",null,"乞丐貓"],["p04","乞丐貓・雪白","N","pc4","happy",null,"乞丐貓"],
  ["p05","乞丐貓・可可","N","pc5","normal",null,"乞丐貓"],["p06","乞丐貓・黑糖","N","pc6","happy",null,"乞丐貓"],
  ["p07","乞丐貓・虎斑","R","pc7","normal",null,"乞丐貓"],["p08","乞丐貓・蜜桃","R","pc8","love",null,"乞丐貓"],
  ["p09","乞丐貓・檸檬","R","pc9","happy",null,"乞丐貓"],["p10","乞丐貓・薄荷","R","pc10","normal",null,"乞丐貓"],
  ["p11","乞丐貓・天空","R","pc11","happy",null,"乞丐貓"],["p12","乞丐貓・薰衣草","R","pc12","love",null,"乞丐貓"],
  // L UR 隱藏卡 +3：黑金卡框，機率 0.5%（黑曜石女王放 UR，不放 SSR）
  ["u01","雪之女王・黑曜石","UR","qn5","normal",null,"隱藏"],["u02","雪之女王・玫瑰金","UR","qn2","love",null,"隱藏"],
  ["u03","雪之女王・蜜糖金","UR","qn6","happy",null,"隱藏"],
].map(a=>({id:a[0],name:a[1],rar:a[2],cat:a[3],face:a[4],hat:a[5],series:a[6]}));
const BYID = Object.fromEntries(CARDS.map(c=>[c.id,c]));
const CARD_IDX = Object.fromEntries(CARDS.map((c,i)=>[c.id,i])); // 圖鑑同稀有度內的固定順序
const POOL = { N:CARDS.filter(c=>c.rar==="N"), R:CARDS.filter(c=>c.rar==="R"), SR:CARDS.filter(c=>c.rar==="SR"), SSR:CARDS.filter(c=>c.rar==="SSR"), UR:CARDS.filter(c=>c.rar==="UR") };
const COST1 = 10, COST10 = 90, PITY_MAX = 80; // SSR 保底：第 80 抽必出 SSR（連續 79 抽沒出 SSR/UR 時觸發，抽到 SSR 或 UR 後重新計算；舊進度不歸零）
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06"; // 進入密碼的 SHA-256（沿用便利商店密碼，不明文存放）
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
const SHINY_RATE = r => r==="UR" ? .10 : r==="SSR" ? .05 : .01; // 閃卡很稀有：N/R/SR 1%・SSR 5%・UR 10%（整體約 1.1%/抽，十連至少一張約 11%）
const dayKey = () => { const d=new Date(Date.now()+8*3600e3); return d.toISOString().slice(0,10); }; // 台灣日期
const norm = st => { st = st && typeof st==="object" ? st : {};
  return { v:1, owned:(st.owned&&typeof st.owned==="object")?st.owned:{}, total:Math.max(0,st.total|0),
    pity:Math.max(0,st.pity|0), lastFree:typeof st.lastFree==="string"?st.lastFree:"",
    ops:Array.isArray(st.ops)?st.ops.slice(-24):[], last:Array.isArray(st.last)?st.last.slice(0,10):[],
    lastOp:(st.lastOp&&typeof st.lastOp==="object")?st.lastOp:null }; };
// 每一張照機率抽（UR .5%／SSR 2%／SR 10%／R 28%／N 59.5%），十連不保證 SR 以上；
// SSR 保底：pity 是連續沒出 SSR/UR 的抽數，累積到 79 時下一抽（第 80 抽）必出 SSR，抽到 SSR 或 UR 就歸零重算（十連逐張計算）；舊版已累積超過 79 者下一抽直接保底
function rollOne(pity){
  let rar, pityHit=false; const r = Math.random();
  if(pity >= PITY_MAX-1){ rar = "SSR"; pityHit = true; }
  else if(r < .005) rar = "UR"; else if(r < .025) rar = "SSR"; else if(r < .125) rar = "SR"; else if(r < .405) rar = "R"; else rar = "N";
  const pool = POOL[rar], card = pool[(Math.random()*pool.length)|0];
  return { id:card.id, rar, shiny: Math.random() < SHINY_RATE(rar), pityHit };
}
function rollBatch(count, pityStart){
  const out=[]; let pity=Math.max(0,Math.min(PITY_MAX-1,pityStart|0));
  for(let i=0;i<count;i++){ const x=rollOne(pity); out.push(x);
    pity = (x.rar==="SSR"||x.rar==="UR") ? 0 : pity+1; }
  return { cards:out, pity };
}
const ICON = `<svg viewBox="0 0 32 32"><g stroke="#5a3b2e" stroke-width="2" stroke-linejoin="round"><rect x="3" y="7" width="15" height="21" rx="2" fill="#b8e3ff" transform="rotate(-14 10 17)"/><rect x="13" y="4" width="15" height="21" rx="2" fill="#ffe9b8" transform="rotate(9 20 14)"/></g><path d="M20.5 9l1.6 3.4 3.7.4-2.7 2.5.7 3.6-3.3-1.8-3.2 1.8.7-3.6-2.7-2.5 3.7-.4z" fill="#ffb020" stroke="#5a3b2e" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
window.CardGachaArt = () => `<span class="gaL" style="left:16%;top:4%;width:64%">${ICON.replace("<svg",'<svg width="100%"')}</span>`;
// 卡面本體（圖鑑/檢視/聊天室共用）：卡牌內不放名稱與擁有數量，只留稀有度標籤＋貓圖
function cardFace(c, o){
  const shiny=!!o.shiny, flow=shiny||(c.rar==="UR"&&o.got); // UR 流光直接套閃卡全息膜（一般版也閃），不自創金帶
  return `${flow?`<span class="cgFoil"></span><span class="cgHolo"></span><span class="cgSparkle"></span><span class="cgSheen"></span><span class="cgGlare"></span>`:""}
        <span class="cgTop"><b>${c.rar}</b><i>${o.esc(c.series)}</i>${shiny?`<em>✨閃卡</em>`:""}</span>
        <span class="cgCat">${o.got?o.sprite(c.cat,c.face,{hat:c.hat||undefined}):`<span class="cgQ">？</span>`}</span>
        ${o.isNew?`<span class="cgNewBadge">NEW!</span>`:""}`;
}
const cardCls = (c, shiny, got) => `cgCard rar${c.rar}${c.rar==="UR"&&got?" pearl"+(shiny?" pearlShiny":""):shiny?" holo":""}${got?"":" lock"}`;
const cardStyle = c => `--cgc:${RAR[c.rar].c};--cgbg:${RAR[c.rar].bg}`;
// 聊天室裡的卡牌訊息：完整卡面（含閃卡全息膜）＋卡片下方名稱說明；找不到卡回空字串，聊天退回文字 body
window.CardGachaChatHtml = (id, shiny, spriteFn, escFn) => {
  const c = BYID[id]; if(!c) return "";
  return `<span class="cgChatCard"><span class="${cardCls(c,shiny,true)}" style="${cardStyle(c)}">${cardFace(c,{shiny:!!shiny,got:true,sprite:spriteFn,esc:escFn})}</span><span class="cgChatCap"><b>${escFn(c.name)}</b><small>${c.rar}・${RAR[c.rar].n}・${escFn(c.series)}系列${shiny?"・✨閃卡":"・一般卡"}</small></span></span>`;
};

App.registerGame({
  id:"cardgacha", added:"2026-12-15", name:"喵喵抽卡", desc:"抽卡收藏貓咪卡，閃卡全息膜超閃亮", solo:true,
  icon:()=>ICON,
  mount(el, ctx){
    const { esc, SFX } = ctx;
    let alive=true, busy=false, sendBusy=false, tab="draw", filter="all", st=norm(null), coins=0, petLoaded=false, reveal=null, viewer=null, serverMode=null, summon=null;
    const MYKEY = "cardgacha"; // 小窩共用收藏
    const timers=new Set(); const later=(f,ms)=>{const t=setTimeout(()=>{timers.delete(t); if(alive)f();},ms); timers.add(t);};
    const ownedN = id => { const o=st.owned[id]; return o?Math.max(0,o.n|0):0; };
    const shinyN = id => { const o=st.owned[id]; return o?Math.max(0,o.shiny|0):0; };
    const normalN = id => Math.max(0,ownedN(id)-shinyN(id)); // 一般卡與閃卡分開算數量（owned.n 是總數，扣掉閃卡才是一般卡）
    const normalKinds = () => CARDS.filter(c=>normalN(c.id)>0).length;
    const shinyKinds = () => CARDS.filter(c=>shinyN(c.id)>0).length;
    // 圖鑑數量含閃卡：一般卡與閃卡是分開的兩版，總數＝73 種×2 版＝146 格
    const bookGot = () => normalKinds()+shinyKinds(), bookTotal = CARDS.length*2;
    const freeLeft = () => st.lastFree !== dayKey();

    function cardHtml(c, o){
      // 一般卡與閃卡是分開的兩張卡：got 只看這一版有沒有（有閃卡不代表看得到一般卡，反之亦然）
      // 卡牌內不放名稱與擁有數量（名稱/數量在檢視畫面卡片下方顯示），卡面只留稀有度標籤＋貓圖
      o=o||{}; const sh=shinyN(c.id), nm=normalN(c.id), shiny=!!o.shiny, got=o.force||(shiny?sh>0:nm>0);
      return `<button type="button" class="${cardCls(c,shiny,got)}" data-card="${c.id}" data-shiny="${shiny?1:0}" style="${cardStyle(c)}" aria-label="${esc(c.name)}${shiny?"（閃卡）":"（一般卡）"}">
        ${cardFace(c,{shiny,got,sprite:ctx.sprite,esc,isNew:o.reveal&&o.isNew})}
      </button>`;
    }
    const RAR_ORDER={N:0,R:1,SR:2,SSR:3,UR:4};
    const bestOf = cards => cards.reduce((b,x)=>!b||RAR_ORDER[x.rar]>RAR_ORDER[b.rar]||(RAR_ORDER[x.rar]===RAR_ORDER[b.rar]&&x.shiny&&!b.shiny)?x:b,null); // 稀有度優先，閃卡只分同級（UR 永遠最優先）
    function summonHtml(){
      if(!summon) return "";
      const burst=summon.phase==="burst", rar=burst?summon.rar:"R", shiny=burst&&summon.shiny, ur=burst&&rar==="UR";
      // UR 最炫、優先級最高：UR 閃卡也不被一般閃卡特效蓋掉，黑金＋彩虹一起爆
      const label=!burst?"✨ 抽卡中… ✨":ur?(shiny?"🖤 UR 閃卡降臨！！！":"👑 UR 隱藏卡降臨！！！"):shiny?"🌈 閃卡出現！！":rar==="SSR"?"👑 SSR 出現！！":rar==="SR"?"💜 SR 出現！":rar==="R"?"💙 R 出現":"抽到了！";
      const pn=ur?96:42;
      const parts=Array.from({length:pn},(_,i)=>`<i style="--a:${(i*360/pn).toFixed(1)}deg;--d:${ur?150+(i%9)*42:120+(i%7)*34}px;--dl:${(i%12)*(ur?55:45)}ms;--sz:${ur?6+(i%5)*3:5+(i%4)*3}px"></i>`).join("");
      return `<div class="cgSummon ${burst?"burst":"charging"} rar${rar}${shiny?" shiny":""}${ur?" urFx":""}" aria-live="polite">
        <div class="cgSummonRays"></div>${ur?`<div class="cgSummonRays cgUrRays2"></div><div class="cgUrEclipse"></div><div class="cgUrBig" aria-hidden="true">UR</div>`:""}
        <div class="cgSummonRing r1"></div><div class="cgSummonRing r2"></div><div class="cgSummonRing r3"></div>${ur?`<div class="cgSummonRing r4"></div><div class="cgSummonRing r5"></div>`:""}
        <div class="cgSummonParts">${parts}</div>
        ${ur?`<div class="cgUrCrowns" aria-hidden="true"><span>👑</span><span>🖤</span><span>✨</span><span>👑</span><span>⭐</span><span>🖤</span></div>`:""}
        <div class="cgSummonCard">${ctx.sprite("orange","happy",{hat:"santa"})}<span>？</span></div>
        <div class="cgSummonTxt">${label}</div><div class="cgSummonFlash"></div></div>`;
    }
    function render(){
      if(!alive) return;
      // 圖鑑把一般卡與閃卡分開列：同一種卡兩版都有就並排兩張，各自點開檢視（舊版有閃卡就只顯示閃卡版，看不到一般卡）
      // 完全沒抽到的只列一張鎖定的一般卡；只有閃卡時只列閃卡（一般卡還沒抽到，不假裝有）
      const list = [];
      CARDS.forEach(c=>{
        if(filter==="shiny"){ if(shinyN(c.id)>0) list.push({c,shiny:true}); return; }
        if(filter!=="all"&&c.rar!==filter) return;
        if(normalN(c.id)>0||ownedN(c.id)===0) list.push({c,shiny:false});
        if(shinyN(c.id)>0) list.push({c,shiny:true});
      });
      // 圖鑑排序排好：UR→SSR→SR→R→N 由稀有到普通，同稀有度照卡表固定順序，
      // 同一種卡一般卡在前、閃卡緊跟在後並排（篩選閃卡/單一稀有度時也照這個順序）
      list.sort((a,b)=>RAR_ORDER[b.c.rar]-RAR_ORDER[a.c.rar]||CARD_IDX[a.c.id]-CARD_IDX[b.c.id]||(a.shiny?1:0)-(b.shiny?1:0));
      el.innerHTML = `<div class="cgWrap${viewer?" viewerOpen":""}">
        <div class="cgHead"><div><h3>🃏 喵喵抽卡</h3><p>收藏 ${bookGot()}／${bookTotal}（一般 ${normalKinds()}／${CARDS.length}・閃卡 ${shinyKinds()}／${CARDS.length}）・共抽 ${st.total} 張</p></div>
          <div class="cgCoins">🪙 <b>${petLoaded?coins:"…"}</b><small>貓幣</small></div></div>
        <div class="cgTabs">
          <button class="${tab==="draw"?"on":""}" data-tab="draw">抽卡</button>
          <button class="${tab==="book"?"on":""}" data-tab="book">圖鑑 ${bookGot()}/${bookTotal}</button>
        </div>
        ${tab==="draw"?`
        <div class="cgPack${busy?" shaking":""}"><div class="cgPackCard">${ctx.sprite("orange","happy",{hat:"santa"})}</div>
          <div class="cgPackTxt"><b>貓咪收藏卡・新卡追加</b><span>抽卡全憑手氣，越稀有越難抽</span><span>👑 SSR 保底 ${Math.min(st.pity,PITY_MAX-1)}／${PITY_MAX}・還差 ${PITY_MAX-Math.min(st.pity,PITY_MAX-1)} 抽必出 SSR</span></div></div>
        <div class="cgBtns">
          <button class="btn cgDraw" data-draw="free" ${busy||!freeLeft()?"disabled":""}>${freeLeft()?"🎁 每日免費一抽":"今日免費已抽"}</button>
          <button class="btn cgDraw" data-draw="1" ${busy?"disabled":""}>單抽・${COST1} 貓幣</button>
          <button class="btn cgDraw gold" data-draw="10" ${busy?"disabled":""}>十連抽・${COST10} 貓幣</button>
        </div>
        <p class="cgNote">👑 保底說明：連續 79 抽沒出 SSR 或 UR，第 80 抽必出 SSR；抽到 SSR 或 UR 後重新計算，十連也逐張計算、免費抽也算。<br>收藏小窩共用一份，單人／雙人都能抽、一起集圖鑑。抽卡只收藏卡面、不解鎖貓咪本體；貓幣玩遊戲賺、不能儲值。</p>
        ${reveal?`<div class="cgReveal rar${bestOf(reveal).rar} ${reveal.some(x=>x.shiny)?"hasHolo":""}"><h4>${bestOf(reveal).rar==="UR"?(reveal.some(x=>x.rar==="UR"&&x.shiny)?"🖤🌈 UR 閃卡降臨！！！！":"🖤👑 UR 隱藏卡降臨！！！！"):reveal.some(x=>x.shiny)?"✨ 閃卡出現！全息膜閃閃發亮 ✨":bestOf(reveal).rar==="SSR"?"👑 SSR 出現！！":"抽到了！"}</h4>
          <div class="cgGrid reveal">${reveal.map((x,i)=>`<span class="cgFlip" style="animation-delay:${i*90}ms">${cardHtml(BYID[x.id],{force:true,shiny:x.shiny,reveal:true,isNew:x.isNew})}</span>`).join("")}</div></div>`:""}
        ${st.last.length?`<div class="cgLast"><h4>最近抽到</h4><div>${st.last.map(x=>BYID[x.id]?`<span class="cgChip" style="--cgc:${RAR[BYID[x.id].rar].c}">${x.isNew?"🆕 NEW ":""}${x.shiny?"✨":""}${esc(BYID[x.id].name)}・${BYID[x.id].rar}</span>`:"").join("")}</div></div>`:""}
        `:`
        <div class="cgFilters">${[["all","全部"],["N","N"],["R","R"],["SR","SR"],["SSR","SSR"],["UR","UR"],["shiny","✨閃卡"]].map(([v,n])=>`<button class="${filter===v?"on":""}" data-filter="${v}">${n}</button>`).join("")}</div>
        <div class="cgGrid">${list.length?list.map(x=>cardHtml(x.c,{shiny:x.shiny})).join(""):`<p class="cgEmpty">還沒有閃卡，抽到閃卡會在這裡閃閃發亮 ✨</p>`}</div>
        <p class="cgNote">圖鑑依 UR→SSR→SR→R→N 排序，一般卡與閃卡分開顯示，同一種卡兩版都有會並排兩張。點卡片獨立檢視：拖曳轉動、雙指放大，也可發送至聊天室；閃卡全息膜光會跟著跑。</p>`}
      </div>
      ${viewer?viewerHtml():""}${summonHtml()}`;
      bind();
    }
    function viewerHtml(){
      const item=viewer.list[viewer.i]; if(!item) return "";
      const c=BYID[item.id]; if(!c) return "";
      const got=!!viewer.fromDraw||(item.shiny?shinyN(c.id)>0:normalN(c.id)>0); // 只認這一版（一般/閃卡分開）
      const canSend=got&&(!ctx.mode||ctx.mode()!=="solo"); // 單人模式沒有聊天室，不顯示發送
      const fx=viewer.fx||null; // "ur" UR 黑金最炫（單抽/十連輪到都觸發）／"shiny" 閃卡彩虹／"ssr" SSR 金光（十連輪到時觸發）
      const urFx=fx==="ur", isUR=c.rar==="UR"; // isUR：只要檢視 UR（圖鑑/抽到都一樣）就常駐黑金背景，特效播完也不退回淺色
      return `<div class="cgViewer${item.shiny?" hasHolo":""}${isUR?" isUR"+(item.shiny?" urShinyBg":""):""}${urFx?" urFx":fx==="shiny"?" shinyFx":fx==="ssr"?" ssrFx":""}" role="dialog" aria-modal="true" aria-label="${esc(c.name)}">
        ${isUR?`<div class="cgUrBg" aria-hidden="true"><span>UR</span></div>`:""}
        ${fx?`<div class="cgShinyFx${fx==="ssr"?" cgSsrFx":urFx?" cgUrFx"+(item.shiny?" urShiny":""):""}" aria-hidden="true"><div class="cgSummonRays"></div>${urFx?`<div class="cgSummonRays cgUrRays2"></div><div class="cgUrEclipse"></div><div class="cgUrBig" aria-hidden="true">UR</div>`:""}
          <div class="cgSummonRing"></div><div class="cgSummonRing r2"></div><div class="cgSummonRing r3"></div>${urFx?`<div class="cgSummonRing r4"></div><div class="cgSummonRing r5"></div>`:""}
          <div class="cgSummonParts">${Array.from({length:urFx?96:42},(_,i)=>`<i style="--a:${(i*360/(urFx?96:42)).toFixed(1)}deg;--d:${urFx?160+(i%9)*44:130+(i%7)*36}px;--dl:${(i%12)*(urFx?55:40)}ms;--sz:${urFx?6+(i%5)*3:5+(i%4)*3}px"></i>`).join("")}</div>
          ${urFx?`<div class="cgUrCrowns" aria-hidden="true"><span>👑</span><span>🖤</span><span>✨</span><span>👑</span><span>⭐</span><span>🖤</span></div>`:""}
          <div class="cgShinyBanner">${urFx?(item.shiny?"🖤 UR 閃卡降臨！！！":"👑 UR 隱藏卡降臨！！！"):fx==="ssr"?"👑 SSR 出現！！":"🌈 閃卡出現！！"}</div><div class="cgSummonFlash"></div></div>`:""}
        <div class="cgViewerTop"><b>${viewer.title||"卡片檢視"}</b><span>${viewer.i+1} / ${viewer.list.length}</span>
          ${canSend?`<button type="button" class="cgSendChat" data-view-send aria-label="發送至聊天室">💬 傳到聊天室</button>`:""}
          <button type="button" class="cgViewerX" data-view-close aria-label="關閉">✕</button></div>
        <div class="cgStage" data-stage>
          <div class="cgTilt" data-tilt>${cardHtml(c,{force:got,shiny:!!item.shiny,reveal:!!viewer.fromDraw,isNew:!!item.isNew})}</div>
        </div>
        <div class="cgViewerInfo"><b>${got?esc(c.name):"？？？"}</b><span>${c.rar}・${RAR[c.rar].n}・${esc(c.series)}系列${item.shiny?"・✨閃卡":"・一般卡"}<br>${item.shiny?`閃卡 ×${shinyN(c.id)}`:`一般卡 ×${normalN(c.id)}`}${viewer.fromDraw&&item.pityHit?`<br><b class="cgNewTxt">👑 保底 SSR！第 80 抽必出</b>`:""}${viewer.fromDraw&&item.isNew?`<br><b class="cgNewTxt">🆕 NEW！第一次抽到這一版</b>`:""}</span></div>
        <div class="cgViewerBtns">
          <button type="button" data-view-prev ${viewer.list.length<2?"disabled":""}>‹ 上一張</button>
          <button type="button" data-view-next ${viewer.list.length<2?"disabled":""}>下一張 ›</button>
        </div>
        <p class="cgViewerHint">拖曳卡片轉動・雙指捏合放大・雙擊放大／還原</p>
      </div>`;
    }
    // 檢視輪到特殊卡的特效種類：UR 黑金最炫、優先級最高（UR 閃卡也是 UR 特效＋彩虹），
    // 單抽抽到 UR 進檢視也再爆一次；閃卡彩虹/SSR 金光維持十連輪到才觸發；圖鑑不觸發
    function viewerFxFor(item){
      if(!viewer||!viewer.fromDraw||!item) return null;
      const c=BYID[item.id]; if(c&&c.rar==="UR") return "ur";
      if(viewer.list.length!==10) return null;
      if(item.shiny) return "shiny";
      return c&&c.rar==="SSR" ? "ssr" : null;
    }
    function openViewer(list, i, opts){
      opts=opts||{}; if(!list||!list.length) return;
      viewer={list:list.map(x=>({id:x.id,shiny:!!x.shiny,isNew:!!x.isNew,pityHit:!!x.pityHit})),i:Math.max(0,Math.min(list.length-1,i|0)),title:opts.title||"卡片檢視",fromDraw:!!opts.fromDraw};
      viewer.fx=viewerFxFor(viewer.list[viewer.i]); // 第一張就是 UR/閃卡/SSR 也觸發
      render();
    }
    function bind(){
      el.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab; SFX.tap&&SFX.tap(); render();});
      el.querySelectorAll("[data-filter]").forEach(b=>b.onclick=()=>{filter=b.dataset.filter; SFX.tap&&SFX.tap(); render();});
      el.querySelectorAll("[data-draw]").forEach(b=>b.onclick=()=>draw(b.dataset.draw));
      el.querySelectorAll("[data-card]").forEach(b=>b.onclick=e=>{ e.stopPropagation();
        if(b.closest(".cgViewer")) return;
        SFX.select&&SFX.select();
        if(reveal && tab==="draw" && b.closest(".cgReveal")){
          const cards=[...el.querySelectorAll(".cgReveal [data-card]")];
          openViewer(reveal,cards.indexOf(b),{title:reveal.length>1?"抽到這些卡":"抽到這張卡",fromDraw:true});
        } else {
          const cards=[...el.querySelectorAll(".cgGrid:not(.reveal) [data-card]")];
          const list=cards.map(x=>({id:x.dataset.card,shiny:x.dataset.shiny==="1"}));
          openViewer(list.length?list:[{id:b.dataset.card,shiny:b.dataset.shiny==="1"}],Math.max(0,cards.indexOf(b)),{title:"卡片檢視"});
        } });
      bindViewer();
      // 全息膜跟著手指/滑鼠跑
      el.querySelectorAll(".cgCard.holo,.cgCard.pearl").forEach(card=>{ if(card.closest(".cgViewer")) return; // 檢視卡由拖曳邏輯驅動光點，不再綁第二組 pointermove（雙重重繪是卡頓來源之一）
        let raf=0, lastE=null;
        const paint=()=>{ raf=0; if(!lastE) return; const e=lastE, r=card.getBoundingClientRect();
          const px=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)), py=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));
          card.style.setProperty("--mx",(px*100).toFixed(1)+"%"); card.style.setProperty("--my",(py*100).toFixed(1)+"%");
          card.style.setProperty("--px",px.toFixed(3)); card.style.setProperty("--py",py.toFixed(3));
          card.style.setProperty("--hyp",Math.min(1,Math.hypot(px-.5,py-.5)*2).toFixed(3)); };
        const move=e=>{ lastE=e; if(!raf) raf=requestAnimationFrame(paint); };
        card.addEventListener("pointermove",move); card.addEventListener("pointerdown",move);
        card.addEventListener("pointerleave",()=>{ lastE=null; card.style.setProperty("--mx","50%"); card.style.setProperty("--my","50%");
          card.style.setProperty("--px",".5"); card.style.setProperty("--py",".5"); card.style.setProperty("--hyp","0"); });
      });
    }
    function bindViewer(){
      const root=el.querySelector(".cgViewer"); if(!root||!viewer) return;
      const tilt=root.querySelector("[data-tilt]"), stage=root.querySelector("[data-stage]"), hint=root.querySelector(".cgViewerHint");
      // 檢視狀態存在 viewer 上：上一張/下一張重繪後不跳回 100%（舊版每次 render 都重置，放大後換卡就縮回去）
      const V=viewer.view||(viewer.view={scale:1,rx:0,ry:0,rz:0,tx:0,ty:0});
      const card=tilt.querySelector(".cgCard");
      // 效能：尺寸只量一次（換卡/重繪會重新 bind），拖曳中不再讀 layout，避免每幀強制 reflow
      const SW=stage.clientWidth||320, SH=stage.clientHeight||360, TW=tilt.offsetWidth||260, TH=tilt.offsetHeight||360;
      const clampPan=()=>{
        const cw=TW*V.scale, ch=TH*V.scale;
        const mx=Math.max(0,(cw-SW)/2+36), my=Math.max(0,(ch-SH)/2+36);
        V.tx=Math.max(-mx,Math.min(mx,V.tx)); V.ty=Math.max(-my,Math.min(my,V.ty));
        if(V.scale<=1.05){V.tx=0;V.ty=0;}
      };
      let hintMode=null, lightKey="";
      const applyNow=()=>{ clampPan();
        tilt.style.transform=`translate3d(${V.tx.toFixed(1)}px,${V.ty.toFixed(1)}px,0) scale(${V.scale.toFixed(3)}) rotateX(${V.rx.toFixed(2)}deg) rotateY(${V.ry.toFixed(2)}deg) rotateZ(${V.rz.toFixed(2)}deg)`;
        if(card){ // 光點量化到 1% 才更新，避免每個 pointermove 都讓整張卡的漸層重繪
          const px=Math.round(Math.max(0,Math.min(1,.5+V.ry/70))*100)/100, py=Math.round(Math.max(0,Math.min(1,.5-V.rx/60))*100)/100;
          const key=px+"/"+py;
          if(key!==lightKey){ lightKey=key;
            card.style.setProperty("--mx",(px*100)+"%");card.style.setProperty("--my",(py*100)+"%");
            card.style.setProperty("--px",px);card.style.setProperty("--py",py);
            card.style.setProperty("--hyp",Math.min(1,Math.hypot(px-.5,py-.5)*2).toFixed(2)); } }
        const mode=V.scale>1.3?1:0; // 提示文字只在模式切換時改（每幀寫 textContent 會弄髒 layout）
        if(hint&&mode!==hintMode){ hintMode=mode;
          hint.textContent=mode?"拖曳移動卡片・雙指捏合放大／扭轉・雙擊還原":"拖曳卡片轉動・雙指捏合放大／扭轉・雙擊放大"; } };
      // pointermove 可能比畫面更新還密：合併到 rAF，一幀最多套用一次
      let rafId=0; const apply=()=>{ if(!rafId) rafId=requestAnimationFrame(()=>{rafId=0;applyNow();}); };
      const setScale=v=>{V.scale=Math.max(.7,Math.min(2.6,v));apply();};
      root.querySelector("[data-view-close]").onclick=()=>{viewer=null;render();};
      const sendBtn=root.querySelector("[data-view-send]");
      if(sendBtn)sendBtn.onclick=async()=>{ if(sendBusy||!viewer) return;
        const it=viewer.list[viewer.i], cc=it&&BYID[it.id]; if(!cc) return;
        sendBusy=true; sendBtn.disabled=true; sendBtn.textContent="傳送中…"; SFX.tap&&SFX.tap();
        const body=`🃏 分享了卡牌「${cc.name}」${cc.rar}${it.shiny?"・✨閃卡":"・一般卡"}`;
        const media=JSON.stringify({cg:1,id:cc.id,shiny:it.shiny?1:0});
        const ok=ctx.sendCard?await ctx.sendCard(body,media):false;
        sendBusy=false;
        if(!alive) return;
        if(ok){ sendBtn.textContent="已發送 ✓"; SFX.level&&SFX.level(); ctx.toast("卡牌已發送至聊天室 💬"); }
        else { sendBtn.disabled=false; sendBtn.textContent="💬 傳到聊天室"; ctx.toast("發送失敗，請檢查網路再試一次"); } };
      const prev=root.querySelector("[data-view-prev]"), next=root.querySelector("[data-view-next]");
      const go=d=>{ viewer.i=(viewer.i+d+viewer.list.length)%viewer.list.length;
        viewer.fx=viewerFxFor(viewer.list[viewer.i]);
        if(viewer.fx){ ctx.burst&&ctx.burst(); SFX.level&&SFX.level();
          if(viewer.fx==="ur"){ later(()=>ctx.burst&&ctx.burst(),420); later(()=>{ctx.burst&&ctx.burst(); SFX.level&&SFX.level();},900); }
          if(navigator.vibrate)try{navigator.vibrate(viewer.fx==="ur"?[70,50,70,50,70,50,220]:[40,50,40,50,110]);}catch(e){} }
        render(); };
      if(prev)prev.onclick=()=>go(-1);
      if(next)next.onclick=()=>go(1);
      // 手勢：單指拖曳轉動（放大後改拖曳移動）、雙指捏合放大＋扭轉、雙擊放大/還原。
      // 舊版在第二指落下時也算雙擊，捏合一開始就跳倍率；也沒處理放開一指後剩下一指的位置跳動。
      const pts=new Map(); let last=null,lastTap=0,downAt=0,downPos=null,pinch=null;
      const two=()=>{const a=[...pts.values()];return{d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),
        ang:Math.atan2(a[1].y-a[0].y,a[1].x-a[0].x)*180/Math.PI,
        mx:(a[0].x+a[1].x)/2,my:(a[0].y+a[1].y)/2};};
      stage.addEventListener("pointerdown",e=>{ e.preventDefault(); root.classList.add("cgDragging"); // 拖曳中暫停背景/掃光等常駐動畫，把效能留給轉動
        try{stage.setPointerCapture(e.pointerId);}catch(err){}
        pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
        if(pts.size===1){last={x:e.clientX,y:e.clientY};downAt=Date.now();downPos={x:e.clientX,y:e.clientY};}
        else if(pts.size===2){const t=two();pinch={d:t.d,ang:t.ang,scale:V.scale,rz:V.rz};last=null;downPos=null;lastTap=0;}
      });
      stage.addEventListener("pointermove",e=>{ if(!pts.has(e.pointerId))return; e.preventDefault();
        pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
        if(pts.size>=2&&pinch){const t=two();
          if(pinch.d>0)V.scale=Math.max(.7,Math.min(2.6,pinch.scale*t.d/pinch.d));
          let da=t.ang-pinch.ang; if(da>180)da-=360; if(da<-180)da+=360;
          V.rz=((pinch.rz+da+540)%360)-180; apply(); return;}
        if(last){const dx=e.clientX-last.x,dy=e.clientY-last.y;
          if(V.scale>1.3){V.tx+=dx;V.ty+=dy;}
          else{V.ry=Math.max(-55,Math.min(55,V.ry+dx*.45));V.rx=Math.max(-42,Math.min(42,V.rx-dy*.38));}
          apply();}
        last={x:e.clientX,y:e.clientY};});
      const up=e=>{ const wasSingle=pts.size===1&&pts.has(e.pointerId);
        pts.delete(e.pointerId); pinch=null;
        if(!pts.size) root.classList.remove("cgDragging");
        if(pts.size===1){const r=[...pts.values()][0];last={x:r.x,y:r.y};} // 剩下一指接著拖，不跳動
        else last=null;
        if(wasSingle&&downPos&&Date.now()-downAt<300&&Math.hypot(e.clientX-downPos.x,e.clientY-downPos.y)<12){
          const now=Date.now();
          if(now-lastTap<350){ if(V.scale>1.25){V.scale=1;V.tx=0;V.ty=0;}else V.scale=1.8; apply(); lastTap=0; }
          else lastTap=now;
        }
        downPos=null; };
      stage.addEventListener("pointerup",up);stage.addEventListener("pointercancel",up);
      stage.addEventListener("wheel",e=>{e.preventDefault();setScale(V.scale+(e.deltaY<0?.15:-.15));},{passive:false});
      stage.addEventListener("contextmenu",e=>e.preventDefault());
      const fxEl=root.querySelector(".cgShinyFx");
      if(fxEl)later(()=>{ if(viewer)viewer.fx=null; fxEl.remove(); root.classList.remove("shinyFx","ssrFx","urFx"); },viewer.fx==="ur"?2650:1550); // UR 特效播最久
      applyNow();
    }
    function applyCards(ns, cards){
      return cards.map(x=>{ const o=ns.owned[x.id]||{n:0,shiny:0}; const isNew=x.shiny?!((o.shiny|0)>0):!(((o.n|0)-(o.shiny|0))>0); // NEW 以這一版（一般/閃卡分開）未擁有為準
        o.n=(o.n|0)+1; if(x.shiny)o.shiny=(o.shiny|0)+1; ns.owned[x.id]=o;
        return {id:x.id,rar:x.rar||BYID[x.id].rar,shiny:!!x.shiny,isNew,pityHit:!!x.pityHit}; });
    }
    async function draw(kind){
      if(busy) return;
      const count = kind==="10"?10:1, free = kind==="free", cost = free?0:(count===10?COST10:COST1);
      if(free && !freeLeft()){ ctx.toast("今天的免費一抽已經抽過了，明天再來 🎁"); return; }
      if(!free && petLoaded && coins<cost){ ctx.toast(`🪙 貓幣不夠，還差 ${cost-coins} 個～去玩遊戲賺貓幣吧`); SFX.tap&&SFX.tap(); return; }
      busy=true; reveal=null; summon={phase:"charging"}; render(); SFX.select&&SFX.select();
      const summonStart=Date.now();
      const op = "cg"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
      try{
        let result=null;
        // 1) 伺服器抽卡（部署 update_151 後走 v4；未部署退回備援，80 抽保底一樣生效，不會用舊 v3 的 120 抽保底）
        if(serverMode!==false && ctx.rpc){
          try{
            const r = await ctx.rpc("card_gacha_draw_v4",{p_count:count,p_free:free,p_op:op});
            const j = typeof r==="string"?JSON.parse(r):r;
            if(j && j.ok){ serverMode=true; result=j; }
            else if(j && j.err==="not_enough_coins"){ ctx.toast("🪙 貓幣不夠～去玩遊戲賺貓幣吧"); busy=false; summon=null; render(); return; }
            else if(j && j.err==="free_used"){ ctx.toast("今天的免費一抽已經抽過了，明天再來 🎁"); busy=false; summon=null; render(); return; }
            else if(j && j.err) throw new Error(j.err);
          }catch(e){
            const m=String(e&&e.message||e);
            if(/card_gacha_draw|function|schema cache|404|PGRST202/i.test(m)) serverMode=false; // SQL 未部署 → 備援
            else throw e;
          }
        }
        if(result){
          const before={}; Object.keys(st.owned).forEach(id=>before[id]={n:ownedN(id),shiny:shinyN(id)});
          st=norm(result.state); if(typeof result.coins==="number"){coins=result.coins; petLoaded=true;}
          // NEW 以這一版（一般/閃卡分開）未擁有為準，依抽出順序判定（同批第二張同版不算 NEW）；不直接用伺服器 isNew（舊版以總數判定）
          reveal=(result.cards||[]).map(x=>{ const b=before[x.id]||(before[x.id]={n:0,shiny:0});
            const isNew=x.shiny?!(b.shiny>0):!((b.n-b.shiny)>0);
            b.n++; if(x.shiny)b.shiny++;
            return {id:x.id,rar:x.rar,shiny:!!x.shiny,isNew,pityHit:!!(x.pityHit||x.pity)}; });
        } else {
          // 2) 共用存檔備援：先扣幣（log 記 op 防重扣），再發卡（ops 防重送）；發卡失敗退幣
          if(!free){
            let paid=false, already=false;
            const nsPet = await ctx.update("pet", s=>{ s=s&&typeof s==="object"?s:{v:2,cats:[]};
              s.log=Array.isArray(s.log)?s.log:[];
              if(s.log.some(l=>l&&l.cgOp===op)){ already=true; return undefined; }
              if((s.coins|0)<cost) return undefined;
              s.coins=(s.coins|0)-cost; s.log=s.log.concat([{by:ctx.me.uid,a:"cardgacha",t:"喵喵抽卡",cgOp:op,at:Date.now()}]).slice(-24);
              paid=true; return s; });
            if(!paid && !already){ ctx.toast("🪙 貓幣不夠或同步中，請再試一次"); busy=false; summon=null; render(); return; }
            if(nsPet && typeof nsPet.coins==="number"){coins=nsPet.coins; petLoaded=true;}
          }
          let applied=null;
          const ns = await ctx.update(MYKEY, s=>{ const cur=norm(s);
            if(cur.ops.includes(op)){ applied=cur.lastOp&&cur.lastOp.id===op?cur.lastOp.cards:null; return undefined; }
            if(free && cur.lastFree===dayKey()) return undefined;
            const batch=rollBatch(count,cur.pity); // 保底以伺服器最新存檔的 pity 為準（CAS 重試會重抽，不會用舊進度）
            const got=applyCards(cur,batch.cards);
            cur.total+=count; cur.pity=batch.pity; if(free)cur.lastFree=dayKey();
            cur.ops=cur.ops.concat(op).slice(-24);
            cur.last=got.map(x=>({id:x.id,shiny:x.shiny,isNew:!!x.isNew,at:Date.now(),by:ctx.me.uid})).concat(cur.last).slice(0,10);
            cur.lastOp={id:op,cards:got}; applied=got; return cur; });
          if(!applied){
            if(!free){ try{ await ctx.update("pet", s=>{ if(!s||!Array.isArray(s.log)||!s.log.some(l=>l&&l.cgOp===op)||s.log.some(l=>l&&l.cgRefund===op)) return undefined;
              s.coins=(s.coins|0)+cost; s.log=s.log.concat([{by:ctx.me.uid,a:"cardgacha_refund",cgRefund:op,at:Date.now()}]).slice(-24); return s; }); }catch(e){} }
            ctx.toast(free?"今天的免費一抽已經抽過了，明天再來 🎁":"同步失敗，貓幣已退回，請再試一次");
            busy=false; summon=null; render(); return;
          }
          if(ns) st=norm(ns);
          reveal=applied;
        }
        // 強烈抽卡特效：蓄力至少跑滿，再依最高稀有度爆發閃光，最後才進檢視
        const chargeMs=count===10?1350:950, waitMs=Math.max(0,chargeMs-(Date.now()-summonStart));
        if(waitMs) await new Promise(r=>setTimeout(r,waitMs));
        if(!alive) return;
        const best=bestOf(reveal);
        summon={phase:"burst",rar:best?best.rar:"N",shiny:reveal.some(x=>x.shiny)}; render();
        const urHit=summon.rar==="UR"; // UR 爆發播最久、震最強，規格高於閃卡/SSR
        if(navigator.vibrate)try{navigator.vibrate(urHit?[80,60,80,60,80,60,260]:summon.shiny||summon.rar==="SSR"?[50,50,50,50,140]:summon.rar==="SR"?[45,45,90]:35);}catch(e){}
        if(urHit){ SFX.level&&SFX.level(); later(()=>SFX.level&&SFX.level(),650); }
        await new Promise(r=>setTimeout(r,urHit?2050:summon.shiny||summon.rar==="SSR"?1150:summon.rar==="SR"?850:620));
        if(!alive) return;
        summon=null; busy=false; tab="draw"; render(); openViewer(reveal,0,{title:reveal.length>1?"抽到這些卡":"抽到這張卡",fromDraw:true});
        if(urHit){ ctx.burst&&ctx.burst(); SFX.level&&SFX.level();
          later(()=>ctx.burst&&ctx.burst(),420); later(()=>{ctx.burst&&ctx.burst(); SFX.level&&SFX.level();},900);
          if(navigator.vibrate)try{navigator.vibrate([70,50,70,50,220]);}catch(e){} }
        else if(reveal.some(x=>x.shiny)){ ctx.burst&&ctx.burst(); SFX.level&&SFX.level(); if(navigator.vibrate)try{navigator.vibrate([40,60,40,60,90]);}catch(e){} }
        else if(reveal.some(x=>x.rar==="UR"||x.rar==="SSR"||x.rar==="SR")){ ctx.burst&&ctx.burst(); SFX.level&&SFX.level(); }
        else SFX.select&&SFX.select();
      }catch(e){ busy=false; summon=null; ctx.toast("抽卡失敗，請再試一次（沒有扣貓幣）"); render(); }
    }
    let off1=null, off2=null;
    async function mergePersonal(){
      // 個人收藏期間抽到的卡併回共用：shared ops 記 merge:<uid>，只併一次、不重複
      try{
        const r=await ctx.getState("cardgacha:"+ctx.me.uid);
        const ps=r&&r.state?norm(r.state):null;
        if(!ps||(!ps.total&&!Object.keys(ps.owned).length)) return;
        const mop="merge:"+ctx.me.uid;
        await ctx.update(MYKEY,s=>{ const cur=norm(s);
          if(cur.ops.includes(mop)) return undefined;
          Object.entries(ps.owned).forEach(([id,o])=>{ const c=cur.owned[id]||{n:0,shiny:0};
            c.n=(c.n|0)+(o.n|0); c.shiny=(c.shiny|0)+(o.shiny|0); cur.owned[id]=c; });
          cur.total+=ps.total; cur.pity=Math.max(cur.pity,ps.pity);
          if(ps.lastFree>cur.lastFree)cur.lastFree=ps.lastFree;
          cur.last=ps.last.concat(cur.last).slice(0,10);
          cur.ops=cur.ops.concat(mop).slice(-24); return cur; });
      }catch(e){}
    }
    function startGame(){
      mergePersonal();
      off1=ctx.onState(MYKEY,s=>{ if(s){st=norm(s); if(!busy)render();} });
      off2=ctx.onState("pet",s=>{ if(s&&typeof s.coins==="number"){coins=s.coins; petLoaded=true; if(!busy)render();} });
      ctx.getState(MYKEY).then(r=>{ if(r&&r.state)st=norm(r.state); render(); }).catch(()=>render());
      ctx.getState("pet").then(r=>{ if(r&&r.state&&typeof r.state.coins==="number"){coins=r.state.coins; petLoaded=true;} render(); }).catch(()=>{});
      render();
    }
    // 🔒 密碼鎖：每次進入都要輸入正確密碼才載入抽卡（不記住解鎖，避免看起來像沒鎖）
    try{ sessionStorage.removeItem("mw_cardgacha_unlock"); }catch(e){}
    el.innerHTML = `<div class="box cgLock"><div class="cat">${ctx.sprite("orange","loaf")}</div>
      <h3>🔒 喵喵抽卡</h3><p style="color:#9a7a84">這個遊戲還在準備中，輸入密碼才能進去查看</p>
      <input id="cgPw" type="password" placeholder="輸入密碼" autocomplete="off">
      <div class="err" id="cgPwErr"></div><button id="cgPwGo">開始抽卡 🃏</button></div>`;
    const tryPw = async () => { const v = el.querySelector("#cgPw").value;
      if(await sha256(v) === LOCK_HASH){ SFX.level && SFX.level(); startGame(); }
      else { el.querySelector("#cgPwErr").textContent = "密碼不對喔 🐾"; SFX.tap && SFX.tap(); } };
    el.querySelector("#cgPwGo").addEventListener("click", tryPw);
    el.querySelector("#cgPw").addEventListener("keydown", e=>{ if(e.key==="Enter") tryPw(); });
    return ()=>{ alive=false; timers.forEach(clearTimeout); off1&&off1(); off2&&off2(); };
  }
});
})();
