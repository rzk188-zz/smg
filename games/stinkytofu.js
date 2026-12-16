// 遊戲：喵喵臭豆腐（原創料理養成：培育發酵→炸製火候→配料→客人評價→結局圖鑑）
// 玩法方向參考台式臭豆腐料理養成，程式、圖文、數值全原創。自己的貓套小窩服飾。
// 未公開：密碼鎖沿用未公開遊戲同一組（只存 SHA-256 雜湊，每次進入都要輸入、不記住）。
(function(){
"use strict";
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06";
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="32" cy="52" rx="26" ry="7" fill="#e8eef4"/><ellipse cx="32" cy="50" rx="26" ry="7" fill="#fff"/>
  <g><rect x="12" y="34" width="17" height="15" rx="3" fill="#c97b2e"/><rect x="12" y="34" width="17" height="5" rx="2.5" fill="#e8a54b"/>
  <rect x="31" y="30" width="17" height="15" rx="3" fill="#b96a24"/><rect x="31" y="30" width="17" height="5" rx="2.5" fill="#e09a3e"/>
  <rect x="22" y="42" width="17" height="13" rx="3" fill="#d98a36"/><rect x="22" y="42" width="17" height="5" rx="2.5" fill="#f0b45e"/></g>
  <path d="M18 30q6-6 12-1M34 26q6-6 11-1" stroke="#7ec850" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <circle cx="27" cy="33" r="2.4" fill="#ff5964"/><circle cx="41" cy="37" r="2.2" fill="#ff5964"/>
  <path d="M24 20q-3-5 0-9M36 18q-3-5 0-9M47 20q-3-5 0-9" stroke="#9db8c9" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>`;

const BRINES = [
  { id:"fresh", name:"清香鹵水", icon:"🌿", desc:"臭味溫和、香氣清爽", stink:22, aroma:34, tender:10 },
  { id:"old", name:"老鹵陳香", icon:"🏺", desc:"臭味濃烈、回甘深厚", stink:46, aroma:22, tender:4 },
  { id:"herb", name:"藥膳鹵水", icon:"🍵", desc:"帶藥材香、口感紮實", stink:32, aroma:40, tender:14 },
];
const TEMPS = [
  { id:"cool", name:"涼爽 18°C", icon:"❄️", desc:"發酵慢、風味乾淨", rate:.65, sour:.2 },
  { id:"room", name:"常溫 25°C", icon:"🌤️", desc:"最穩定的發酵", rate:1, sour:.5 },
  { id:"warm", name:"溫暖 32°C", icon:"☀️", desc:"發酵快、太久會酸", rate:1.4, sour:1.4 },
];
const TOPPINGS = [
  { id:"pickle", name:"泡菜", icon:"🥬" }, { id:"garlic", name:"蒜泥", icon:"🧄" },
  { id:"chili", name:"辣醬", icon:"🌶️" }, { id:"coriander", name:"香菜", icon:"🌿" },
];
const CUSTOMERS = [
  { name:"夜市老饕阿伯", icon:"👴", want:["garlic","chili"], stink:85, say:"越臭越好，蒜泥辣醬來！" },
  { name:"上班族小芬", icon:"👩‍💼", want:["pickle"], stink:45, say:"不要太臭，泡菜多一點。" },
  { name:"大學生阿哲", icon:"🧑‍🎓", want:["chili","coriander"], stink:65, say:"辣一點！香菜我超愛。" },
  { name:"阿嬤", icon:"👵", want:["garlic"], stink:55, say:"外酥內嫩就好，蒜泥香。" },
  { name:"美食部落客", icon:"📸", want:["pickle","coriander"], stink:70, say:"我要拍照，擺盤要漂亮！" },
  { name:"小朋友", icon:"🧒", want:["pickle"], stink:25, say:"臭臭的我怕…泡菜就好。" },
];
const ENDINGS = [
  { id:"king", name:"👑 傳說臭豆腐王", desc:"臭香酥嫩全滿分，夜市封神" },
  { id:"queue", name:"🚶 夜市排隊王", desc:"客人吃完立刻再排一輪" },
  { id:"neighbor", name:"📢 香到鄰居抗議", desc:"臭味飄三條街，鄰居來敲門" },
  { id:"gold", name:"🧱 酥脆金磚", desc:"外皮金黃酥脆到會唱歌" },
  { id:"black", name:"🖤 黑金老鹵", desc:"老鹵深黑，懂吃的人才懂" },
  { id:"fresh", name:"🌸 清香小清新", desc:"清爽不臭，新手也敢吃" },
  { id:"sour", name:"🍋 酸溜溜翻車", desc:"發酵太久，酸到皺眉" },
  { id:"burnt", name:"🌑 焦黑炭塊", desc:"火候失控，變成木炭" },
  { id:"pickle", name:"🥬 泡菜絕配", desc:"泡菜解膩，完美平衡" },
  { id:"spicy", name:"🔥 辣到噴火", desc:"辣醬加好加滿，汗流浹背" },
  { id:"coriander", name:"🌿 香菜滿滿", desc:"香菜山，愛的人愛死" },
  { id:"pudding", name:"🍮 嫩豆腐布丁", desc:"嫩到像布丁，入口即化" },
];

App.registerGame({
  id: "stinkytofu", added: "2026-12-17", solo: true,
  name: "喵喵臭豆腐",
  desc: "培育發酵、炸到金黃，做出傳說臭豆腐！",
  icon: ICON,
  mount(el, ctx){
    document.body.classList.add("elOn"); // 上方成員列與聊天浮動鈕隱藏，離開恢復
    const self = this, K = window.MiniKit, esc = ctx.esc;
    let alive = true, raf = 0, timers = [];
    self._stop = () => { alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
    const catHtml = face => ctx.hatSprite ? ctx.hatSprite(ctx.me.cat || "orange", face || "happy", ctx.me.uid)
      : Pix.sprite(ctx.me.cat || "orange", face || "happy");
    // ---- 音效（合成）----
    let AC = null, NB = null;
    const audio = () => { try{ if(!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      if(AC.state === "suspended") AC.resume(); }catch(e){} return AC; };
    const snd = kind => { const ac = audio(); if(!ac) return; const t = ac.currentTime;
      const tone = (f0, f1, dur, vol, delay, type) => { const o = ac.createOscillator(), g = ac.createGain();
        o.type = type || "triangle"; o.frequency.setValueAtTime(f0, t + (delay||0));
        o.frequency.exponentialRampToValueAtTime(Math.max(30,f1), t + (delay||0) + dur);
        g.gain.setValueAtTime(0, t + (delay||0)); g.gain.linearRampToValueAtTime(vol, t + (delay||0) + .015);
        g.gain.exponentialRampToValueAtTime(.001, t + (delay||0) + dur);
        o.connect(g).connect(ac.destination); o.start(t + (delay||0)); o.stop(t + (delay||0) + dur + .03); };
      if(kind === "fry"){ if(!NB){ NB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
          const d = NB.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = Math.random()*2-1; }
        const src = ac.createBufferSource(); src.buffer = NB; src.loop = true;
        const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 3200; bp.Q.value = .6;
        const g = ac.createGain(); g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(.14, t + .15); g.gain.setValueAtTime(.14, t + 1.1);
        g.gain.exponentialRampToValueAtTime(.001, t + 1.5);
        src.connect(bp).connect(g).connect(ac.destination); src.start(t); src.stop(t + 1.6); }
      else if(kind === "ding"){ tone(1318,1318,.3,.14); tone(1760,1760,.45,.12,.12); }
      else if(kind === "good"){ [523,659,784,1046].forEach((f,i)=>tone(f,f,.22,.13,i*.1)); }
      else if(kind === "bad"){ tone(300,140,.5,.16,0,"sawtooth"); }
      else if(kind === "pop") tone(700,1100,.12,.12);
    };
    const CSS = `<style>
      .stBox{max-width:460px;margin:0 auto;padding:10px 12px 26px}
      .stHero{text-align:center}.stHero .stCat{width:104px;height:104px;margin:0 auto}
      .stCat svg{width:100%;height:100%}
      .stTitle{text-align:center;font-size:24px;font-weight:900;margin:2px 0}
      .stSub{text-align:center;opacity:.75;font-size:13px;line-height:1.6}
      .stCv{width:100%;border-radius:16px;display:block;background:#2b1d12}
      .stStep{display:flex;gap:6px;margin:10px 0}.stStep i{flex:1;height:6px;border-radius:3px;background:#0002}
      .stStep i.on{background:#e8a54b}
      .stH{font-weight:900;margin:12px 2px 8px;font-size:16px}
      .stOpts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
      .stOpt{border:2px solid #0002;border-radius:14px;padding:10px 6px;background:#fff8;text-align:center;cursor:pointer;font:inherit;color:inherit}
      .stOpt b{display:block;font-size:15px}.stOpt span{font-size:11px;opacity:.7;line-height:1.4;display:block;margin-top:3px}
      .stOpt .ic{font-size:26px;display:block}
      .stOpt.sel{border-color:#e8a54b;background:#fff3df;box-shadow:0 3px 10px #e8a54b55}
      .stDays{display:flex;align-items:center;gap:10px}.stDays input{flex:1;accent-color:#e8a54b;height:34px}
      .stDays b{font-size:20px;min-width:74px;text-align:center}
      .stStats{display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;margin:10px 2px}
      .stStat{font-size:13px}.stStat .bar{height:9px;border-radius:5px;background:#0002;overflow:hidden;margin-top:3px}
      .stStat .bar i{display:block;height:100%;border-radius:5px;transition:width .4s}
      .stBig{width:100%;padding:15px;border:0;border-radius:16px;background:linear-gradient(180deg,#f0b45e,#dd8a2e);
        color:#fff;font-size:18px;font-weight:900;cursor:pointer;margin-top:14px;box-shadow:0 5px 14px #dd8a2e66}
      .stBig:active{transform:scale(.98)}.stBig:disabled{opacity:.45}
      .stSub2{width:100%;padding:12px;border:2px solid #0002;border-radius:16px;background:transparent;
        font-size:15px;font-weight:700;cursor:pointer;margin-top:9px;color:inherit}
      .stBar{position:relative;height:34px;border-radius:17px;margin:14px 2px 4px;overflow:hidden;
        background:linear-gradient(90deg,#7a4a26 0 28%,#f5c86e 42% 58%,#8a3b12 72% 100%)}
      .stBar .zone{position:absolute;top:0;bottom:0;left:42%;width:16%;border:3px solid #fff;border-radius:8px;box-sizing:border-box}
      .stBar .needle{position:absolute;top:-2px;bottom:-2px;width:6px;margin-left:-3px;background:#fff;
        box-shadow:0 0 0 2px #333;border-radius:3px}
      .stTops{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
      .stCust{display:flex;gap:12px;align-items:center;background:#fff8;border-radius:16px;padding:12px;margin:10px 0}
      .stCust .ic{font-size:42px}.stCust b{font-size:16px}.stCust p{margin:3px 0 0;font-size:13px;opacity:.8}
      .stStars{font-size:34px;text-align:center;letter-spacing:4px;margin:6px 0}
      .stEnd{text-align:center}.stEnd .big{font-size:26px;font-weight:900;margin:6px 0}
      .stCodex{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
      .stCx{border:2px solid #0002;border-radius:14px;padding:10px 6px;text-align:center;background:#fff8}
      .stCx b{display:block;font-size:13px}.stCx span{font-size:11px;opacity:.7;line-height:1.4;display:block;margin-top:3px}
      .stCx.lock{opacity:.45;filter:grayscale(1)}
      .stPw{width:100%;padding:12px;border-radius:12px;border:1px solid #ccc;font-size:16px;box-sizing:border-box}
    </style>`;
    let s = null;
    const myEndings = () => (s && s.endings && s.endings[ctx.me.uid]) || [];
    const steps = n => `<div class="stStep">${[0,1,2,3].map(i=>`<i class="${i<=n?"on":""}"></i>`).join("")}</div>`;
    const statRows = st => [["💨 臭味", st.stink, "#8a9a5b"], ["🌸 香氣", st.aroma, "#e88bb0"],
      ["🍮 嫩度", st.tender, "#f0c86e"], ["✨ 酥脆潛力", st.crisp, "#e8a54b"]]
      .map(([n,v,c]) => `<div class="stStat">${n} <b>${Math.round(v)}</b><div class="bar"><i style="width:${Math.min(100,v)}%;background:${c}"></i></div></div>`).join("");

    // ---------- 密碼鎖 ----------
    function lock(){
      el.innerHTML = CSS + `<div class="stBox"><div class="stHero"><div style="font-size:52px">🧆</div>
        <div class="stTitle">喵喵臭豆腐</div>
        <p class="stSub">這個遊戲還在準備中，輸入密碼才能進去查看</p></div>
        <input id="stPw" class="stPw" type="password" placeholder="輸入密碼" autocomplete="off">
        <div id="stErr" style="color:#d33;min-height:20px;text-align:center"></div>
        <button class="stBig" id="stGo">進入攤位</button></div>`;
      const go = async () => {
        if(await sha256(el.querySelector("#stPw").value) === LOCK_HASH){ snd("pop"); lobby(); }
        else { el.querySelector("#stErr").textContent = "密碼不對喔 🐾"; try{ ctx.SFX.tap(); }catch(e){} }
      };
      el.querySelector("#stGo").onclick = go;
      el.querySelector("#stPw").addEventListener("keydown", e => { if(e.key === "Enter") go(); });
    }
    // ---------- 大廳 ----------
    function lobby(){
      if(!alive) return;
      const got = myEndings();
      el.innerHTML = CSS + `<div class="stBox"><div class="stHero">
        <div class="stCat">${catHtml("happy")}</div>
        <div class="stTitle">🧆 喵喵臭豆腐</div>
        <p class="stSub">選鹵水、挑溫度、等發酵<br>炸到金黃酥脆，配上泡菜蒜泥<br>客人滿意就有貓幣，還能收集結局圖鑑！</p></div>
        ${K.bestRows(ctx, s, v => `${v} 分`)}
        <button class="stBig" id="stStart">🔥 開攤啦！</button>
        <button class="stSub2" id="stCodex">📖 結局圖鑑（${got.length} / ${ENDINGS.length}）</button></div>`;
      el.querySelector("#stStart").onclick = () => { audio(); snd("pop"); cultivate(); };
      el.querySelector("#stCodex").onclick = codex;
    }
    function codex(){
      const got = myEndings();
      el.innerHTML = CSS + `<div class="stBox"><div class="stTitle">📖 結局圖鑑</div>
        <p class="stSub">已收集 ${got.length} / ${ENDINGS.length} 種結局</p>
        <div class="stCodex">${ENDINGS.map(e => got.includes(e.id)
          ? `<div class="stCx"><b>${e.name}</b><span>${e.desc}</span></div>`
          : `<div class="stCx lock"><b>❔ ？？？</b><span>還沒遇過這個結局</span></div>`).join("")}</div>
        <button class="stSub2" id="stBack">回大廳</button></div>`;
      el.querySelector("#stBack").onclick = lobby;
    }
    // ---------- 場景 canvas（攤位＋自己的貓）----------
    function scene(cv, mode, tofuColor, bubbles){
      const g = cv.getContext("2d"), W = cv.width, H = cv.height, now = performance.now()/1000;
      const sky = g.createLinearGradient(0,0,0,H); sky.addColorStop(0,"#3a2a4a"); sky.addColorStop(.7,"#6b3a3a"); sky.addColorStop(1,"#2b1d12");
      g.fillStyle = sky; g.fillRect(0,0,W,H);
      g.fillStyle = "#ffd166"; for(let i=0;i<26;i++){ const x=(i*97)%W, y=(i*53)%(H*.4);
        g.globalAlpha = .35+.6*Math.abs(Math.sin(now*2+i)); g.fillRect(x,y,2.4,2.4); } g.globalAlpha = 1;
      // 燈籠
      [W*.14, W*.5, W*.86].forEach((x,i)=>{ const sw = Math.sin(now*1.6+i*2)*5;
        g.strokeStyle="#0008"; g.lineWidth=2; g.beginPath(); g.moveTo(x,0); g.lineTo(x+sw,26); g.stroke();
        const lg = g.createRadialGradient(x+sw,44,2,x+sw,44,26);
        lg.addColorStop(0,"#ffe9a8"); lg.addColorStop(1,"#e85d3a");
        g.fillStyle=lg; g.beginPath(); g.ellipse(x+sw,44,17,21,0,0,6.29); g.fill();
        g.fillStyle="#7a2a12"; g.font="bold 13px sans-serif"; g.textAlign="center"; g.fillText("臭",x+sw,49); });
      // 攤位桌
      g.fillStyle="#7a4a26"; g.fillRect(W*.06,H*.74,W*.88,H*.2);
      g.fillStyle="#96602f"; g.fillRect(W*.06,H*.74,W*.88,10);
      g.fillStyle="#5b3418"; g.fillRect(W*.1,H*.94,12,H*.06); g.fillRect(W*.86,H*.94,12,H*.06);
      // 招牌
      g.fillStyle="#fff3df"; const bw=W*.52; g.beginPath(); g.roundRect((W-bw)/2,H*.13,bw,34,8); g.fill();
      g.fillStyle="#8a3b12"; g.font=`900 ${Math.round(W*.052)}px sans-serif`; g.textAlign="center";
      g.fillText("喵喵臭豆腐", W/2, H*.13+25);
      if(mode === "jar"){
        // 發酵甕
        const jx=W*.5, jy=H*.74;
        g.fillStyle="#8a5a33"; g.beginPath(); g.moveTo(jx-52,jy); g.quadraticCurveTo(jx-62,jy-78,jx-34,jy-92);
        g.lineTo(jx+34,jy-92); g.quadraticCurveTo(jx+62,jy-78,jx+52,jy); g.closePath(); g.fill();
        g.fillStyle="#6e4525"; g.fillRect(jx-38,jy-104,76,14);
        g.fillStyle="#a8743f"; g.beginPath(); g.ellipse(jx,jy-52,34,26,0,0,6.29); g.fill();
        g.fillStyle="#fff3df"; g.font="bold 17px sans-serif"; g.fillText("鹵",jx,jy-46);
        for(let i=0;i<5;i++){ const p=((now*.35+i*.21)%1), x=jx-30+i*15+Math.sin(now*3+i)*3;
          g.globalAlpha=(1-p)*.8; g.fillStyle="#cfe8b8"; g.beginPath();
          g.arc(x, jy-112-p*44, 3+p*5, 0, 6.29); g.fill(); } g.globalAlpha=1;
      } else {
        // 油鍋
        const px=W*.5, py=H*.74;
        g.fillStyle="#333"; g.beginPath(); g.ellipse(px,py-6,86,20,0,0,6.29); g.fill();
        g.fillStyle="#f5b93e"; g.beginPath(); g.ellipse(px,py-10,78,16,0,0,6.29); g.fill();
        if(bubbles) for(let i=0;i<26;i++){ const x=px-66+((i*53+now*130)%132), y=py-16+((i*29)%12);
          g.fillStyle="rgba(255,240,190,.85)"; g.beginPath(); g.arc(x,y,2+((i*7)%4),0,6.29); g.fill(); }
        [[-44,0],[0,-6],[44,0],[-22,4],[24,4]].forEach(([dx,dy],i)=>{
          g.save(); g.translate(px+dx, py-16+dy+Math.sin(now*6+i*2)*1.6); g.rotate(Math.sin(now*2+i)*.08);
          g.fillStyle=tofuColor||"#e8d9b0"; g.beginPath(); g.roundRect(-15,-11,30,20,4); g.fill();
          g.fillStyle="rgba(255,255,255,.35)"; g.fillRect(-15,-11,30,6); g.restore(); });
        g.strokeStyle="#222"; g.lineWidth=6; g.beginPath(); g.moveTo(px+80,py-8); g.lineTo(px+118,py-26); g.stroke();
        for(let i=0;i<4;i++){ const p=((now*.5+i*.27)%1);
          g.globalAlpha=(1-p)*.55; g.strokeStyle="#fff"; g.lineWidth=3; g.beginPath();
          g.arc(px-36+i*24, py-34-p*36, 7+p*8, Math.PI, 6.29); g.stroke(); } g.globalAlpha=1;
      }
    }
    function catImg(face){
      const im = new Image();
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(catHtml(face));
      return im;
    }
    function drawScene(cv, mode, color, bubbles, face){
      const g = cv.getContext("2d"), W = cv.width, H = cv.height;
      scene(cv, mode, color, bubbles);
      const im = drawScene._im;
      if(im && im.complete && im.naturalWidth){ g.imageSmoothingEnabled=false;
        g.drawImage(im, W*.06, H*.74-96, 96, 96); g.imageSmoothingEnabled=true; }
    }
    function loopScene(cv, mode, color, bubbles){
      cancelAnimationFrame(raf); drawScene._im = catImg("happy");
      const tick = () => { if(!alive || !document.body.contains(cv)) return;
        drawScene(cv, mode, color, bubbles); raf = requestAnimationFrame(tick); };
      tick();
    }
    // ---------- 1. 培育 ----------
    function cultivate(){
      let brine = BRINES[1], temp = TEMPS[1], days = 5;
      const calc = () => {
        const eff = days * temp.rate;
        const stink = Math.min(100, brine.stink + eff * 5.2);
        const aroma = Math.max(4, Math.min(100, brine.aroma + eff * 3.4 - Math.max(0, eff-9) * 4));
        const tender = Math.max(4, Math.min(100, 66 + brine.tender - eff * 2.6));
        const crisp = Math.max(4, Math.min(100, 38 + eff * 4.6));
        const sour = Math.max(0, (eff - 8.5)) * 11 * temp.sour;
        return { stink, aroma, tender, crisp, sour, eff };
      };
      const render = () => {
        const st = calc();
        el.innerHTML = CSS + `<div class="stBox">${steps(0)}
          <canvas class="stCv" id="stCv" width="440" height="250"></canvas>
          <div class="stH">🏺 選鹵水</div>
          <div class="stOpts">${BRINES.map(b=>`<button class="stOpt${b===brine?" sel":""}" data-b="${b.id}">
            <span class="ic">${b.icon}</span><b>${b.name}</b><span>${b.desc}</span></button>`).join("")}</div>
          <div class="stH">🌡️ 發酵溫度</div>
          <div class="stOpts">${TEMPS.map(t=>`<button class="stOpt${t===temp?" sel":""}" data-t="${t.id}">
            <span class="ic">${t.icon}</span><b>${t.name}</b><span>${t.desc}</span></button>`).join("")}</div>
          <div class="stH">📅 發酵天數</div>
          <div class="stDays"><input type="range" id="stDays" min="1" max="14" step="1" value="${days}"><b>${days} 天</b></div>
          <div class="stStats">${statRows(st)}</div>
          ${st.sour > 25 ? `<p class="stSub" style="color:#d33">⚠️ 發酵太久了，可能會變酸喔！</p>` : ""}
          <button class="stBig" id="stFry">🍳 培育完成，開始炸！</button></div>`;
        loopScene(el.querySelector("#stCv"), "jar");
        el.querySelectorAll("[data-b]").forEach(b => b.onclick = () => { brine = BRINES.find(x=>x.id===b.dataset.b); snd("pop"); render(); });
        el.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { temp = TEMPS.find(x=>x.id===b.dataset.t); snd("pop"); render(); });
        const rg = el.querySelector("#stDays");
        rg.oninput = () => { days = +rg.value; render(); const r2 = el.querySelector("#stDays"); r2.focus(); };
        el.querySelector("#stFry").onclick = () => fry({ brine, temp, days, stats: calc() });
      };
      render();
    }
    // ---------- 2. 炸製火候 ----------
    function fry(batch){
      const rounds = ["下鍋！", "翻面！", "起鍋！"];
      let round = 0; const hits = [];
      const colors = ["#e8d9b0", "#eec27a", "#d98a36", "#8a4a1a"];
      const render = () => {
        el.innerHTML = CSS + `<div class="stBox">${steps(1)}
          <canvas class="stCv" id="stCv" width="440" height="250"></canvas>
          <div class="stH" style="text-align:center">🔥 火候時機 ${round+1} / 3：${rounds[round]}</div>
          <p class="stSub">指針跑到中間金色區時，按下按鈕！<br>太早不酥、太晚會焦</p>
          <div class="stBar"><div class="zone"></div><div class="needle" id="stNeedle"></div></div>
          <div class="stSub" id="stHit">${hits.map(h=>h>=.92?"🌟 完美":h>=.7?"👍 不錯":h>=.4?"😐 普通":"💦 失手").join("　")}</div>
          <button class="stBig" id="stStop">${rounds[round]}</button></div>`;
        loopScene(el.querySelector("#stCv"), "fry", colors[Math.min(3, round + (hits.some(h=>h<.4)?1:0))], true);
        snd("fry");
        const needle = el.querySelector("#stNeedle");
        const speed = .85 + round * .28; let pos = 0, dir = 1, last = performance.now(), stopped = false;
        const tick = now => { if(stopped || !alive || !document.body.contains(needle)) return;
          const dt = Math.min(.05, (now-last)/1000); last = now;
          pos += dir * speed * dt; if(pos > 1){ pos = 1; dir = -1; } if(pos < 0){ pos = 0; dir = 1; }
          needle.style.left = (pos*100) + "%"; requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
        el.querySelector("#stStop").onclick = () => {
          if(stopped) return; stopped = true;
          const hit = Math.max(0, 1 - Math.abs(pos - .5) / .5);
          hits.push(hit); snd(hit >= .7 ? "ding" : "pop");
          if(navigator.vibrate) try{ navigator.vibrate(hit >= .92 ? 30 : 60); }catch(e){}
          round++;
          if(round < 3) timers.push(setTimeout(render, 420));
          else { batch.fryScore = hits.reduce((a,b)=>a+b,0) / 3; batch.hits = hits;
            timers.push(setTimeout(() => toppings(batch), 520)); }
        };
      };
      render();
    }
    // ---------- 3. 配料＋客人 ----------
    function toppings(batch){
      const cust = CUSTOMERS[(Math.random()*CUSTOMERS.length)|0];
      const sel = new Set();
      const render = () => {
        el.innerHTML = CSS + `<div class="stBox">${steps(2)}
          <canvas class="stCv" id="stCv" width="440" height="220"></canvas>
          <div class="stCust"><div class="ic">${cust.icon}</div>
            <div><b>${cust.name} 來了！</b><p>「${cust.say}」</p></div></div>
          <div class="stH">🥢 加配料（可多選）</div>
          <div class="stTops">${TOPPINGS.map(t=>`<button class="stOpt${sel.has(t.id)?" sel":""}" data-top="${t.id}">
            <span class="ic">${t.icon}</span><b>${t.name}</b></button>`).join("")}</div>
          <button class="stBig" id="stServe">🍽️ 上菜！</button></div>`;
        loopScene(el.querySelector("#stCv"), "fry", batch.fryScore < .35 ? "#5b3418" : "#d98a36", false);
        el.querySelectorAll("[data-top]").forEach(b => b.onclick = () => {
          sel.has(b.dataset.top) ? sel.delete(b.dataset.top) : sel.add(b.dataset.top); snd("pop"); render(); });
        el.querySelector("#stServe").onclick = () => serve(batch, cust, [...sel]);
      };
      render();
    }
    // ---------- 4. 評價＋結局 ----------
    async function serve(batch, cust, tops){
      const st = batch.stats;
      const crispFinal = st.crisp * (.45 + batch.fryScore * .75);
      const stinkDiff = Math.abs(st.stink - cust.stink);
      let score = 100 - stinkDiff * .55 - st.sour * .8
        + (crispFinal - 55) * .35 + (st.aroma - 50) * .22 + (st.tender - 50) * .18
        + (batch.fryScore - .6) * 34;
      cust.want.forEach(w => score += tops.includes(w) ? 7 : -6);
      tops.forEach(t => { if(!cust.want.includes(t)) score -= 2; });
      score = Math.max(2, Math.min(100, Math.round(score)));
      const stars = score >= 88 ? 5 : score >= 72 ? 4 : score >= 55 ? 3 : score >= 38 ? 2 : 1;
      const coins = Math.max(1, Math.round(score / 9));
      let ending;
      if(score >= 92) ending = ENDINGS[0];
      else if(st.sour > 45) ending = ENDINGS[6];
      else if(batch.fryScore < .32) ending = ENDINGS[7];
      else if(st.stink >= 92) ending = ENDINGS[2];
      else if(score >= 80) ending = ENDINGS[1];
      else if(crispFinal >= 88) ending = ENDINGS[3];
      else if(batch.brine.id === "old" && batch.days >= 8) ending = ENDINGS[4];
      else if(st.stink <= 34 && score >= 55) ending = ENDINGS[5];
      else if(tops.includes("chili") && cust.want.includes("chili") && score >= 65) ending = ENDINGS[9];
      else if(tops.includes("coriander") && score >= 65) ending = ENDINGS[10];
      else if(st.tender >= 74) ending = ENDINGS[11];
      else ending = ENDINGS[8];
      const isNew = !myEndings().includes(ending.id);
      try{
        await ctx.update("stinkytofu", cur => { cur = cur || {}; cur.best = cur.best || {};
          cur.plays = cur.plays || {}; cur.endings = cur.endings || {};
          const uid = ctx.me.uid;
          cur.plays[uid] = (cur.plays[uid]||0) + 1;
          if(cur.best[uid] == null || score > cur.best[uid]) cur.best[uid] = score;
          const arr = cur.endings[uid] || [];
          if(!arr.includes(ending.id)) arr.push(ending.id);
          cur.endings[uid] = arr; return cur; });
        await K.giveCoins(ctx, coins, "stinkytofu");
        s = (await ctx.getState("stinkytofu").catch(()=>null))?.state || s;
      }catch(e){ console.error(e); }
      if(!alive) return;
      snd(stars >= 4 ? "good" : stars >= 3 ? "ding" : "bad");
      const verdict = stars >= 5 ? "太好吃了！這是傳說級的！" : stars >= 4 ? "好吃！下次還來！"
        : stars >= 3 ? "還不錯，有夜市的水準。" : stars >= 2 ? "嗯…普通，火候再練練。" : "這…我先走了。";
      el.innerHTML = CSS + `<div class="stBox">${steps(3)}
        <div class="stHero"><div class="stCat">${catHtml(stars >= 4 ? "love" : stars >= 3 ? "happy" : "surprised")}</div></div>
        <div class="stStars">${"⭐".repeat(stars)}${"☆".repeat(5-stars)}</div>
        <p class="stSub">${cust.icon} ${cust.name}：「${verdict}」</p>
        <div class="stEnd"><div class="big">${ending.name}</div>
        <p class="stSub">${ending.desc}${isNew ? "　🆕 新結局收集！" : ""}</p></div>
        <div class="stStats">${statRows({ stink: st.stink, aroma: st.aroma, tender: st.tender, crisp: crispFinal })}</div>
        <p class="stSub">${batch.brine.name}・${batch.temp.name}・發酵 ${batch.days} 天
          ${tops.length ? "・" + tops.map(t=>TOPPINGS.find(x=>x.id===t).name).join("＋") : "・不加配料"}<br>
          評分 <b>${score} 分</b>　得到 <b>${coins} 個貓幣</b> 🪙</p>
        <button class="stBig" id="stAgain">🧆 再做一份</button>
        <button class="stSub2" id="stCodex2">📖 結局圖鑑（${myEndings().length} / ${ENDINGS.length}）</button>
        <button class="stSub2" id="stHome">回大廳</button></div>`;
      el.querySelector("#stAgain").onclick = cultivate;
      el.querySelector("#stCodex2").onclick = codex;
      el.querySelector("#stHome").onclick = lobby;
    }
    lock();
    (async () => { const cur = await ctx.getState("stinkytofu").catch(()=>null);
      if(cur) s = cur.state; })();
  },
  unmount(){ document.body.classList.remove("elOn"); if(this._stop) this._stop(); },
});
if(window.GameArt) window.GameArt.stinkytofu = () => `<span class="gaL" style="left:8%;bottom:6%;width:56%">${ICON()}</span>`;
})();
