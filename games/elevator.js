// 遊戲：喵喵最後電梯（恐怖電梯，原創素材與程式）
// 玩法：從 50 樓降到 1 樓，每站門打開看走廊；只讓人類進來，怪物靠近立刻按 CLOSE 關門。
// 共 15 位人類要救；有人臉中途變形、有人被怪物追、也有空走廊突然衝出來的。怪物進電梯就結束。
// 2026-12-16 已公開：密碼鎖移除，直接進大廳。
(function(){
"use strict";
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="4" width="48" height="56" rx="3" fill="#20242c" stroke="#7d8794" stroke-width="3"/>
  <rect x="24" y="8" width="16" height="7" rx="2" fill="#120d0d"/><text x="32" y="14.5" font-size="7" font-weight="bold" fill="#ff4040" text-anchor="middle" font-family="monospace">50</text>
  <path d="M14 18h15v38H14zM50 18H35v38h15z" fill="#4a525e" stroke="#161a20" stroke-width="2"/>
  <rect x="19" y="23" width="5" height="18" rx="2" fill="#0b0e13"/><rect x="40" y="23" width="5" height="18" rx="2" fill="#0b0e13"/>
  <circle cx="21.5" cy="30" r="1.6" fill="#e8e2d4"/><circle cx="42.5" cy="30" r="1.6" fill="#e8e2d4"/>
  <path d="M29 56l3-20 3 20z" fill="#05070a"/><circle cx="32" cy="31" r="3.4" fill="#d8cfc0"/>
  <circle cx="30.8" cy="30.6" r=".8" fill="#000"/><circle cx="33.2" cy="30.6" r=".8" fill="#000"/></svg>`;

App.registerGame({
  id: "elevator", added: "2026-12-16", solo: true,
  name: "喵喵最後電梯",
  desc: "50樓降到1樓，只讓人類進來，怪物靠近立刻關門！",
  icon: ICON,
  mount(el, ctx){
    document.body.classList.add("elOn"); // 全屏遊戲：上方成員列移除，離開時 unmount 恢復
    const self = this;
    let alive = true, stopFn = () => {};
    self._stop = () => { alive = false; stopFn(); };
    boot();

    function boot(){
    const { esc, SFX } = ctx, K = window.MiniKit;
    let s = null, playing = false, soundOn = true;
    // ---- 音效（合成，不用外部檔案）：鈴聲、門滑動、腳步、心跳、跳嚇尖叫 ----
    let AC = null, NB = null, master = null;
    const audio = () => { try{ if(!AC){ AC = new (window.AudioContext || window.webkitAudioContext)();
        master = AC.createGain(); master.gain.value = soundOn ? .9 : 0; master.connect(AC.destination); }
      if(AC.state === "suspended") AC.resume(); }catch(e){} return AC; };
    const noiseBuf = () => { const ac = audio(); if(!ac) return null;
      if(!NB){ NB = ac.createBuffer(1, ac.sampleRate * 1.2, ac.sampleRate);
        const d = NB.getChannelData(0); let last = 0;
        for(let i = 0; i < d.length; i++){ const w = Math.random() * 2 - 1; last = (last + .04 * w) / 1.04; d[i] = last * 3.2; } } return NB; };
    const snd = (kind, vol) => { const ac = audio(); if(!ac || !soundOn) return; const t = ac.currentTime, V = vol == null ? 1 : vol;
      const tone = (type, f0, f1, dur, v, delay) => { const o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.setValueAtTime(Math.max(20, f0), t + (delay || 0));
        o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + (delay || 0) + dur);
        g.gain.setValueAtTime(0, t + (delay || 0));
        g.gain.linearRampToValueAtTime(v * V, t + (delay || 0) + .015);
        g.gain.exponentialRampToValueAtTime(.001, t + (delay || 0) + dur);
        o.connect(g).connect(master); o.start(t + (delay || 0)); o.stop(t + (delay || 0) + dur + .05); };
      const hiss = (f0, f1, dur, v, type, delay) => { const b = noiseBuf(); if(!b) return;
        const src = ac.createBufferSource(); src.buffer = b; src.loop = true;
        const fl = ac.createBiquadFilter(); fl.type = type || "bandpass"; fl.Q.value = 1.1;
        fl.frequency.setValueAtTime(f0, t + (delay || 0));
        fl.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + (delay || 0) + dur);
        const g = ac.createGain(); g.gain.setValueAtTime(0, t + (delay || 0));
        g.gain.linearRampToValueAtTime(v * V, t + (delay || 0) + dur * .3);
        g.gain.exponentialRampToValueAtTime(.001, t + (delay || 0) + dur);
        src.connect(fl).connect(g).connect(master); src.start(t + (delay || 0)); src.stop(t + (delay || 0) + dur + .05); };
      if(kind === "bell"){ tone("sine", 1568, 1560, .9, .16); tone("sine", 2093, 2080, .7, .07); }
      else if(kind === "doorOpen"){ hiss(300, 900, 1.1, .20, "bandpass"); tone("sawtooth", 62, 48, 1.1, .05); }
      else if(kind === "doorClose"){ hiss(800, 240, 1.25, .22, "bandpass"); tone("sawtooth", 55, 42, 1.25, .06); }
      else if(kind === "clunk"){ tone("sine", 120, 45, .28, .4); hiss(500, 120, .22, .25, "lowpass"); }
      else if(kind === "step"){ tone("sine", 78, 40, .13, .30); hiss(240, 90, .10, .12, "lowpass"); }
      else if(kind === "runStep"){ tone("sine", 92, 46, .11, .34); hiss(420, 140, .09, .16, "lowpass"); }
      else if(kind === "board"){ tone("sine", 880, 880, .16, .10); tone("sine", 1318, 1318, .22, .09, .1); }
      else if(kind === "latch"){ tone("square", 1400, 900, .06, .06); hiss(2400, 1200, .08, .08); }
      else if(kind === "crash"){ hiss(900, 80, .8, .55, "lowpass"); tone("sine", 90, 30, .8, .6); }
      else if(kind === "heart"){ tone("sine", 58, 38, .16, .55); tone("sine", 52, 36, .14, .4, .18); }
      else if(kind === "whisper"){ hiss(1800, 2600, .7, .05); hiss(1200, 700, .6, .04, "bandpass", .25); }
      else if(kind === "dread"){ tone("sine", 82, 34, 1.6, .42); tone("triangle", 123, 61, 1.5, .16, .08);
        hiss(420, 90, 1.5, .14, "lowpass"); }
      else if(kind === "scream"){ // 跳嚇尖叫：高頻滑音＋噪聲爆發＋低頻重擊
        tone("sawtooth", 2400, 420, 1.1, .34); tone("square", 1800, 300, 1.0, .20, .03);
        tone("sawtooth", 3200, 900, .7, .16, .05); hiss(5000, 700, 1.0, .30);
        tone("sine", 110, 28, 1.2, .65); hiss(900, 80, .9, .4, "lowpass"); }
      else if(kind === "win"){ [523, 659, 784, 1046].forEach((f, i) => tone("triangle", f, f, .5, .14, i * .16)); }
      else if(kind === "hum"){ tone("sine", 50, 50, 2.2, .05); hiss(160, 120, 2.2, .05, "lowpass"); }
    };

    const lobby = () => {
      if(playing || !alive) return;
      el.innerHTML = `<div class="box skLobby elLobby">
        <div class="elHero">${ICON()}</div>
        <p class="skIntro">🛗 從 <b>50 樓</b>降到 <b>1 樓</b>，救出全部 <b>15 人</b><br>
        門打開後看走廊：<b>人類走進來，等人數 +1 再關門</b><br>
        臉變形、或後面有東西追上來——<b>立刻按 CLOSE！</b><br>
        空走廊也別急著關，先看天花板和兩側的門…<br>
        ⚠️ 恐怖遊戲、有跳嚇，建議開聲音 🔊</p>
        ${K.bestRows(ctx, s, v => `救出 ${v} 人`)}
        <button class="btn" id="elGo">🛗 進入電梯</button>
        <div class="k" style="text-align:center">按鈕只有一個：CLOSE 關門（鍵盤空白鍵）・每救 1 人得 2 貓幣</div></div>`;
      el.querySelector("#elGo").addEventListener("click", start);
    };

    // ---- 乘客外觀（原創）----
    const PEOPLE = [
      { suit:"#3b4a6b", skin:"#f2c49b", hair:"#2c2118", style:"suit" },
      { suit:"#8b3a5b", skin:"#f6cfa8", hair:"#4a2a18", style:"cardigan" },
      { suit:"#2e5e4e", skin:"#e8b088", hair:"#16161c", style:"guard" },
      { suit:"#6b5b2e", skin:"#d99e73", hair:"#888", style:"old" },
      { suit:"#54457a", skin:"#f2c49b", hair:"#1e1428", style:"dress" },
      { suit:"#7a3a2e", skin:"#eec39a", hair:"#33200f", style:"hoodie" },
      { suit:"#33566e", skin:"#f6d3ae", hair:"#5b3a1e", style:"nurse" },
      { suit:"#4a4a52", skin:"#dca87e", hair:"#222", style:"worker" },
    ];
    const MONSTERS = ["dress", "red", "eyes", "sack", "longarms", "crawler", "split", "mask"];
    const THEMES = [
      { wall:"#3d3a33", wall2:"#24221e", floor:"#2b2721", carpet:"#452227", light:"#ffd9a0", name:"公寓" },
      { wall:"#333a40", wall2:"#1d2226", floor:"#23282c", carpet:"#223a46", light:"#cfe8ff", name:"辦公室" },
      { wall:"#3a4038", wall2:"#20241f", floor:"#262a24", carpet:"#2e4636", light:"#e6ffd9", name:"醫院" },
      { wall:"#40332e", wall2:"#241c19", floor:"#2c211c", carpet:"#57161d", light:"#ffb59a", name:"紅毯" },
      { wall:"#2e2e3e", wall2:"#191924", floor:"#20202c", carpet:"#2e2748", light:"#d9ccff", name:"深夜" },
    ];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const shuffle = a => { for(let i = a.length - 1; i > 0; i--){ const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

    // 一趟行程：固定教學 48 樓真人、45 樓變形，之後隨機；真人總數恰好 15
    function buildRun(){
      let pid = 0;
      const human = (lane, delay, speed) => ({ kind:"human", look:PEOPLE[(pid++) % PEOPLE.length],
        lane:lane || 0, delay:delay || 0, speed:speed || rnd(.20, .24), z:0, state:"wait", phase:rnd(0, 6) });
      const mimic = (lane, delay, speed) => ({ kind:"mimic", look:PEOPLE[(pid++) % PEOPLE.length],
        lane:lane || 0, delay:delay || 0, speed:speed || rnd(.23, .27), z:0, state:"wait",
        morphAt:rnd(.42, .60), morph:0, deform:(Math.random() * 4) | 0, phase:rnd(0, 6) });
      const monster = (lane, delay, speed, variant) => ({ kind:"monster",
        variant:variant || MONSTERS[(Math.random() * MONSTERS.length) | 0],
        lane:lane || 0, delay:delay || 0, speed:speed || rnd(.25, .31), z:0, state:"wait", phase:rnd(0, 6) });
      const mid = shuffle([
        { type:"pair", ents:() => [human(-.35, 0), human(.38, .9, rnd(.17, .20))] },
        { type:"trio", ents:() => [human(-.5, 0), human(0, .7), human(.52, 1.5, rnd(.16, .19))] },
        { type:"old", ents:() => [human(0, .3, .145)] },
        { type:"pair2", ents:() => [human(-.3, 0), human(.34, 1.1)] },
        { type:"chase", ents:() => [human(0, 0, .40), monster(0, 1.15, .335)] },
        { type:"chase2", ents:() => [human(-.3, 0, .40), human(.32, .55, .385), monster(0, 1.7, .345)] },
        { type:"chase3", ents:() => [human(0, 0, .42), monster(.15, 1.0, .36)] },
        { type:"infiltrator", ents:() => [human(-.25, 0), mimic(.3, 1.15, .245)] },
        { type:"sideroom", ents:() => [human(-.85, 2.1, .30)], side:"left" },
        { type:"mimic", ents:() => [mimic(0, 0)] },
        { type:"mimic2", ents:() => [mimic(.1, 0, rnd(.26, .30))] },
        { type:"fakechase", ents:() => [mimic(0, 0, .36), monster(0, 1.25, .34)] },
        { type:"solo", ents:() => [monster(0, 0)] },
        { type:"solo2", ents:() => [monster(-.1, 0, rnd(.28, .34))] },
        { type:"ceiling", ents:() => [monster(0, 1.25, .40, "mask")], ambush:"ceiling" },
        { type:"breach", ents:() => [monster(.85, 1.5, .38)], ambush:"right" },
        { type:"empty", ents:() => [] },
        { type:"empty2", ents:() => [] },
      ]);
      const stops = [
        { floor:48, type:"tutorial", ents:() => [human(0, .2, .21)] },
        { floor:45, type:"mimicTut", ents:() => [mimic(0, 0, .24)] },
      ];
      // 樓層由 44 往下隨機間隔分配到 3 樓
      let floors = [], f = 44;
      const gaps = mid.map(() => 1 + ((Math.random() * 3) | 0));
      const totalGap = gaps.reduce((a, b) => a + b, 0), span = 44 - 3;
      mid.forEach((m, i) => { floors.push(Math.max(3, Math.round(f))); f -= gaps[i] * span / totalGap; });
      // 確保嚴格遞減
      for(let i = 1; i < floors.length; i++) if(floors[i] >= floors[i - 1]) floors[i] = floors[i - 1] - 1;
      mid.forEach((m, i) => stops.push(Object.assign({}, m, { floor:Math.max(2, floors[i]) })));
      stops.push({ floor:1, type:"final", ents:() => [] });
      stops.forEach(st => { st.theme = THEMES[(Math.random() * THEMES.length) | 0];
        st.threat = ["mimicTut","mimic","mimic2","fakechase","solo","solo2","ceiling","breach"].includes(st.type); });
      return stops;
    }

    function start(){
      stopFn(); // 重玩先停掉上一趟的迴圈/監聽/音效，避免兩趟同時跑
      audio(); SFX.tap(); playing = true;
      const stops = buildRun();
      let stopIdx = -1, floor = 50, displayFloor = 50, rescued = 0, missed = 0;
      let phase = "travel"; // travel -> opening -> open -> closing -> travel ... / dead / win
      let phaseT = 0, doorOpen = 0, ents = [], boarded = [], shake = 0, flash = 0, flicker = 0;
      let ended = false, deadT = 0, killer = null, stepAcc = 0, heartAcc = 0, hintTxt = "", popTxt = "", popT = 0;
      let sideOpened = false, ambushFired = false, curStop = null, travelFrom = 50, travelTo = 48, travelDur = 2;
      el.innerHTML = `<div class="box elBox">
        <div class="m3Hud"><div><span>樓層</span><b id="elFloor">50</b></div>
        <div class="m3T"><span>救出</span><b id="elRes">0 / 15</b></div></div>
        <div class="elWrap" id="elWrap"><canvas id="elCv"></canvas>
          <button id="elSound" class="elSound" aria-label="聲音開關">🔊</button>
          <div class="elHint" id="elHint"></div>
          <button id="elClose" class="elClose">CLOSE<br><small>關門</small></button>
        </div>
        <div class="k" style="text-align:center;margin-top:6px">人類進來人數 +1 後再關門・臉變了立刻關・空走廊先看兩側門和天花板</div></div>`;
      const wrap = el.querySelector("#elWrap"), cv = el.querySelector("#elCv"), g = cv.getContext("2d");
      const closeBtn = el.querySelector("#elClose"), hintEl = el.querySelector("#elHint");
      el.querySelector("#elSound").addEventListener("click", e => { soundOn = !soundOn;
        e.currentTarget.textContent = soundOn ? "🔊" : "🔇";
        if(master) master.gain.value = soundOn ? .9 : 0; if(soundOn) audio(); });
      const myCatHtml = face => ctx.hatSprite ? ctx.hatSprite(ctx.me.cat || "orange", face || "happy", ctx.me.uid) : Pix.sprite(ctx.me.cat || "orange", face || "happy");
      let catHtml = "", catImg = null, catFace = "";
      const refreshCat = face => { if(face === catFace) return; catFace = face;
        const h = myCatHtml(face); if(h !== catHtml){ catHtml = h; const im = new Image();
          im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(h); catImg = im; } };
      refreshCat("happy");
      let W = 360, H = 560;
      const resize = () => { const r = wrap.getBoundingClientRect();
        W = Math.max(300, r.width); H = Math.max(460, Math.min(620, window.innerHeight * .64));
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        cv.width = W * dpr; cv.height = H * dpr;
        cv.style.width = W + "px"; cv.style.height = H + "px";
        g.setTransform(dpr, 0, 0, dpr, 0, 0); };
      resize(); window.addEventListener("resize", resize);
      const hud = () => { const a = el.querySelector("#elFloor"), b = el.querySelector("#elRes");
        if(a) a.textContent = displayFloor; if(b) b.textContent = `${rescued} / 15`; };
      const setHint = t => { if(t !== hintTxt){ hintTxt = t; hintEl.textContent = t; hintEl.style.opacity = t ? "1" : "0"; } };
      hud();

      function nextStop(){
        stopIdx++; curStop = stops[stopIdx];
        travelFrom = floor; travelTo = curStop.floor;
        travelDur = Math.max(1.4, Math.min(3.2, Math.abs(travelFrom - travelTo) * .55));
        phase = "travel"; phaseT = 0; ents = []; sideOpened = false; ambushFired = false;
        snd("hum"); setHint("");
      }
      function arrive(){
        floor = curStop.floor; displayFloor = floor; hud();
        ents = curStop.ents(); phase = "opening"; phaseT = 0;
        snd("bell"); setTimeout(() => { if(alive && !ended) snd("doorOpen"); }, 180);
        if(curStop.type === "final") setHint("1 樓到了…");
      }
      function pressClose(){
        if(ended) return;
        if(phase !== "open"){ snd("clunk", .6); return; }
        phase = "closing"; phaseT = 0; snd("doorClose"); setHint("");
        closeBtn.classList.add("off");
      }
      closeBtn.addEventListener("click", pressClose);
      const keyDown = e => { if(e.code === "Space" || e.key === " "){ e.preventDefault(); pressClose(); } };
      window.addEventListener("keydown", keyDown);

      function boardEnt(e){
        e.state = "boarded";
        if(e.kind === "human"){ rescued++; boarded.push(e); hud(); snd("board");
          popTxt = `救出 ${rescued} / 15`; popT = 0; refreshCat("love");
          setTimeout(() => { if(alive && !ended) refreshCat("happy"); }, 900);
        } else die(e);
      }
      function die(e){
        if(ended) return; ended = true; phase = "dead"; deadT = 0; killer = e || null;
        shake = 26; flash = .55; // 跳嚇：全屏大臉＋尖叫＋紅閃＋震屏＋震動
        snd("scream"); setTimeout(() => { if(alive) snd("dread"); }, 350);
        if(navigator.vibrate) try{ navigator.vibrate([120, 40, 220]); }catch(err){}
        refreshCat("surprised");
        setHint("牠進來了！！"); closeBtn.classList.add("off");
        setTimeout(() => finish(false), 2600);
      }
      function winGame(){
        if(ended) return; ended = true; phase = "win"; snd("win"); refreshCat("love"); setHint("");
        setTimeout(() => finish(true), 1600);
      }

      // ---- 繪圖 ----
      function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y);
        g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
        g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
      const doorGeom = () => { const dw = Math.min(W * .66, 300), dx = (W - dw) / 2, dy = H * .10, dh = H * .78;
        return { dw, dx, dy, dh, cx:W / 2, horizon:dy + dh * .42 }; };
      function drawCorridor(now){
        const { dw, dx, dy, dh, cx, horizon } = doorGeom();
        const th = curStop ? curStop.theme : THEMES[0];
        g.save(); g.beginPath(); g.rect(dx, dy, dw, dh); g.clip();
        const flick = flicker > 0 ? .35 : 1;
        // 遠端牆
        const fw = dw * .30, fh = dh * .34, fx = cx - fw / 2, fy = horizon - fh / 2;
        g.fillStyle = th.wall2; g.fillRect(dx, dy, dw, dh);
        // 天花板／地板／兩側牆（透視）
        g.fillStyle = th.wall2; g.beginPath();
        g.moveTo(dx, dy); g.lineTo(dx + dw, dy); g.lineTo(fx + fw, fy); g.lineTo(fx, fy); g.closePath(); g.fill();
        const floorGrad = g.createLinearGradient(0, horizon, 0, dy + dh);
        floorGrad.addColorStop(0, th.floor); floorGrad.addColorStop(1, "#14110e");
        g.fillStyle = floorGrad; g.beginPath();
        g.moveTo(dx, dy + dh); g.lineTo(dx + dw, dy + dh); g.lineTo(fx + fw, fy + fh); g.lineTo(fx, fy + fh); g.closePath(); g.fill();
        // 地毯
        g.fillStyle = th.carpet; g.beginPath();
        g.moveTo(cx - dw * .20, dy + dh); g.lineTo(cx + dw * .20, dy + dh);
        g.lineTo(cx + fw * .30, fy + fh); g.lineTo(cx - fw * .30, fy + fh); g.closePath(); g.fill();
        g.fillStyle = th.wall; g.beginPath();
        g.moveTo(dx, dy); g.lineTo(fx, fy); g.lineTo(fx, fy + fh); g.lineTo(dx, dy + dh); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(dx + dw, dy); g.lineTo(fx + fw, fy); g.lineTo(fx + fw, fy + fh); g.lineTo(dx + dw, dy + dh); g.closePath(); g.fill();
        // 遠端門＋微光
        g.fillStyle = "#100e0c"; g.fillRect(fx, fy, fw, fh);
        g.fillStyle = th.light; g.globalAlpha = .10 * flick; g.fillRect(fx, fy, fw, fh); g.globalAlpha = 1;
        g.strokeStyle = "rgba(0,0,0,.7)"; g.lineWidth = 3; g.strokeRect(fx, fy, fw, fh);
        g.beginPath(); g.moveTo(cx, fy); g.lineTo(cx, fy + fh); g.stroke();
        // 兩側房門（透視梯形）
        const sideDoor = (side, t0, t1, openAmt, broken) => {
          const px = t => side < 0 ? dx + (fx - dx) * t : dx + dw - (dx + dw - fx - fw) * t;
          const topY = t => dy + (fy - dy) * t, botY = t => dy + dh - (dy + dh - fy - fh) * t;
          const x0 = px(t0), x1 = px(t1);
          g.fillStyle = broken ? "#0a0705" : "#1c1814";
          g.beginPath(); g.moveTo(x0, topY(t0) + (botY(t0) - topY(t0)) * .16);
          g.lineTo(x1, topY(t1) + (botY(t1) - topY(t1)) * .16);
          g.lineTo(x1, botY(t1)); g.lineTo(x0, botY(t0)); g.closePath(); g.fill();
          g.strokeStyle = "rgba(0,0,0,.65)"; g.lineWidth = 2; g.stroke();
          g.strokeStyle = "rgba(255,235,200,.14)"; g.lineWidth = 1.5;
          g.beginPath(); const ix0 = x0 + (x1 - x0) * .16, ix1 = x0 + (x1 - x0) * .84;
          g.moveTo(ix0, topY(t0) + (botY(t0) - topY(t0)) * .30);
          g.lineTo(ix1, topY(t1) + (botY(t1) - topY(t1)) * .30);
          g.lineTo(ix1, botY(t1) - (botY(t1) - topY(t1)) * .10);
          g.lineTo(ix0, botY(t0) - (botY(t0) - topY(t0)) * .10); g.closePath(); g.stroke();
          g.fillStyle = "rgba(216,194,106,.75)";
          g.beginPath(); g.arc(x0 + (x1 - x0) * (side < 0 ? .82 : .18),
            (topY(t0) + botY(t0)) / 2 + 6, 2.4, 0, 6.29); g.fill();
          if(openAmt > 0){ g.fillStyle = `rgba(255,214,150,${.25 * openAmt * flick})`;
            g.beginPath(); g.moveTo(x0, botY(t0)); g.lineTo(x1, botY(t1));
            g.lineTo(x1 + (side < 0 ? 26 : -26) * openAmt, botY(t1) + 8); g.closePath(); g.fill(); }
          if(broken){ g.strokeStyle = "#4a3826"; g.lineWidth = 4;
            g.beginPath(); g.moveTo(x0, botY(t0)); g.lineTo((x0 + x1) / 2, botY(t0) - 26); g.lineTo(x1, botY(t1) - 6); g.stroke(); }
        };
        const sideOpen = curStop && curStop.side === "left" && sideOpened ? Math.min(1, phaseT) : 0;
        const breachOpen = curStop && curStop.ambush === "right" && ambushFired ? 1 : 0;
        sideDoor(-1, .06, .30, 0, false); sideDoor(-1, .42, .60, sideOpen, false);
        sideDoor(1, .06, .30, 0, false); sideDoor(1, .42, .60, breachOpen, !!breachOpen);
        // 天花板燈
        [.18, .45, .72].forEach((t, i) => { const lx = cx, ly = dy + (fy - dy) * t + 8, lw = dw * (.30 - t * .18);
          g.fillStyle = th.light; g.globalAlpha = (.55 - t * .3) * flick;
          rr(lx - lw / 2, ly, lw, 5, 2); g.fill(); g.globalAlpha = 1; });
        // 天花板破洞（巨人掉下來）
        if(curStop && curStop.ambush === "ceiling" && ambushFired){
          g.fillStyle = "#050403"; g.beginPath();
          g.ellipse(cx, dy + dh * .16, dw * .20, dh * .07, 0, 0, 6.29); g.fill();
          g.strokeStyle = "#3a332a"; g.lineWidth = 3;
          for(let i = 0; i < 7; i++){ const a = i / 7 * 6.28;
            g.beginPath(); g.moveTo(cx + Math.cos(a) * dw * .17, dy + dh * .16 + Math.sin(a) * dh * .055);
            g.lineTo(cx + Math.cos(a) * dw * .26, dy + dh * .16 + Math.sin(a) * dh * .10); g.stroke(); } }
        // 牆上污漬
        g.fillStyle = "rgba(0,0,0,.16)";
        [[.18, .34, 15], [.84, .42, 19], [.7, .24, 11]].forEach(([fx2, fy2, r]) => {
          g.beginPath(); g.ellipse(dx + dw * fx2, dy + dh * fy2, r, r * 1.5, .3, 0, 6.29); g.fill(); });
        g.restore();
      }
      function personPos(e){
        const { dw, dy, dh, cx, horizon } = doorGeom();
        const z = Math.max(0, Math.min(1.08, e.z)), p = Math.pow(z, 1.55);
        const h = (46 + p * (H * .62)) * (e.variant === "mask" ? 1.22 : e.variant === "dress" ? 1.14 : 1);
        const x = cx + e.lane * (14 + p * dw * .42);
        const feetY = horizon + dh * .10 + p * (dy + dh - horizon - dh * .02);
        return { x, feetY, h, p, z };
      }
      function drawPerson(e, now){
        const { x, feetY, h, p } = personPos(e);
        const u = h / 100; // 單位
        const walk = Math.sin(now * (e.speed > .34 ? 13 : 8.5) + e.phase);
        const bob = Math.abs(Math.cos(now * (e.speed > .34 ? 13 : 8.5) + e.phase)) * 2.2 * u;
        const dark = .45 + p * .55; // 越近越亮
        g.save(); g.translate(x, feetY - bob);
        g.fillStyle = "rgba(0,0,0,.45)"; g.beginPath(); g.ellipse(0, bob + 2, 20 * u, 4.5 * u, 0, 0, 6.29); g.fill();
        const shade = hex => { const n = parseInt(hex.slice(1), 16);
          const r = ((n >> 16) & 255) * dark, gg = ((n >> 8) & 255) * dark, b = (n & 255) * dark;
          return `rgb(${r|0},${gg|0},${b|0})`; };
        if(e.kind === "monster"){ drawMonster(e, u, walk, shade, now); g.restore(); return; }
        const L = e.look, morph = e.kind === "mimic" ? e.morph : 0;
        // 腿
        g.strokeStyle = shade("#33333f"); g.lineWidth = 8.5 * u; g.lineCap = "round";
        g.beginPath(); g.moveTo(-6 * u, -42 * u); g.lineTo((-6 + walk * 9) * u, -2 * u); g.stroke();
        g.beginPath(); g.moveTo(6 * u, -42 * u); g.lineTo((6 - walk * 9) * u, -2 * u); g.stroke();
        g.fillStyle = shade("#17171c"); // 鞋
        g.beginPath(); g.ellipse((-6 + walk * 9) * u, -1.5 * u, 6 * u, 2.6 * u, 0, 0, 6.29); g.fill();
        g.beginPath(); g.ellipse((6 - walk * 9) * u, -1.5 * u, 6 * u, 2.6 * u, 0, 0, 6.29); g.fill();
        // 身體
        g.fillStyle = shade(L.suit);
        if(L.style === "dress"){ g.beginPath(); g.moveTo(-11 * u, -78 * u); g.lineTo(11 * u, -78 * u);
          g.lineTo(19 * u, -34 * u); g.lineTo(-19 * u, -34 * u); g.closePath(); g.fill(); }
        else { rr(-14 * u, -80 * u, 28 * u, 42 * u, 7 * u); g.fill(); }
        g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(6 * u, -80 * u, 8 * u, 42 * u); // 身側陰影
        g.strokeStyle = "rgba(0,0,0,.30)"; g.lineWidth = 1.3 * u; // 衣褶
        g.beginPath(); g.moveTo(-8 * u, -66 * u); g.lineTo(-6 * u, -44 * u); g.stroke();
        g.beginPath(); g.moveTo(9 * u, -64 * u); g.lineTo(7 * u, -46 * u); g.stroke();
        if(L.style === "suit"){ g.fillStyle = shade("#e8e2d4"); g.beginPath();
          g.moveTo(-5 * u, -80 * u); g.lineTo(5 * u, -80 * u); g.lineTo(0, -62 * u); g.closePath(); g.fill();
          g.fillStyle = shade("#8e1f2f"); g.fillRect(-1.6 * u, -78 * u, 3.2 * u, 18 * u); }
        if(L.style === "guard"){ g.fillStyle = shade("#d8c26a"); g.fillRect(-10 * u, -72 * u, 7 * u, 5 * u); }
        if(L.style === "nurse"){ g.fillStyle = shade("#c33"); g.fillRect(-1.5 * u, -74 * u, 3 * u, 10 * u); g.fillRect(-5 * u, -70.5 * u, 10 * u, 3 * u); }
        // 手臂（變形時拉長）
        const armLen = 34 + morph * 38;
        g.strokeStyle = shade(L.suit); g.lineWidth = 7.5 * u;
        g.beginPath(); g.moveTo(-13 * u, -74 * u); g.lineTo((-17 - walk * 6) * u, (-74 + armLen) * u); g.stroke();
        g.beginPath(); g.moveTo(13 * u, -74 * u); g.lineTo((17 + walk * 6) * u, (-74 + armLen) * u); g.stroke();
        g.fillStyle = shade(morph > .4 ? "#cbb9a0" : L.skin);
        g.beginPath(); g.arc((-17 - walk * 6) * u, (-72 + armLen) * u, 4 * u, 0, 6.29); g.fill();
        g.beginPath(); g.arc((17 + walk * 6) * u, (-72 + armLen) * u, 4 * u, 0, 6.29); g.fill();
        // 頭（變形：歪脖／下巴拉長成黑洞／螺旋眼／頭部變形）
        const neckStretch = morph * (e.deform === 1 ? 22 : 8);
        const headY = (-92 - neckStretch) * u, tilt = morph * (e.deform === 0 ? .85 : .28);
        g.save(); g.translate(0, -80 * u); g.rotate(tilt); g.translate(0, 80 * u);
        g.fillStyle = shade(morph > .3 ? "#b8b0a0" : L.skin);
        const headR = 12.5 * u * (1 + morph * (e.deform === 3 ? .42 : .12));
        g.beginPath(); g.ellipse(0, headY, headR * (e.deform === 3 ? 1 + morph * .4 : 1), headR * 1.12, 0, 0, 6.29); g.fill();
        // 頭髮
        g.fillStyle = shade(L.hair);
        g.beginPath(); g.ellipse(0, headY - 4 * u, headR, headR * .82, 0, Math.PI, 6.29); g.fill();
        if(L.style === "dress" || L.style === "cardigan"){ g.fillRect(-headR, headY - 6 * u, 5 * u, 26 * u); g.fillRect(headR - 5 * u, headY - 6 * u, 5 * u, 26 * u); }
        if(L.style === "guard"){ g.fillRect(-headR - 2 * u, headY - 10 * u, headR * 2 + 4 * u, 5 * u); }
        // 眼睛
        const eyeY = headY + 1 * u;
        if(morph > .25 && e.deform === 2){ // 螺旋眼
          g.strokeStyle = "#1a0d0d"; g.lineWidth = 1.6 * u;
          [-5, 5].forEach(ex => { g.beginPath();
            for(let a = 0; a < 12; a += .5){ const r = a * .42 * u;
              const px2 = ex * u + Math.cos(a + now * 3) * r, py2 = eyeY + Math.sin(a + now * 3) * r;
              a === 0 ? g.moveTo(px2, py2) : g.lineTo(px2, py2); } g.stroke(); });
        } else {
          g.fillStyle = morph > .25 ? "#050202" : "#241a14";
          const er = (1.7 + morph * 3.4) * u;
          // 不對稱凹陷黑眼窩：左眼更大更低、右眼拉長
          g.beginPath(); g.ellipse(-5.2 * u, eyeY + morph * 1.6 * u, er * (1 + morph * .35), er * (1.15 + morph * 1.1), .18 * morph, 0, 6.29); g.fill();
          g.beginPath(); g.ellipse(5.2 * u, eyeY - morph * .8 * u, er * .82, er * (1 + morph * 1.5), -.22 * morph, 0, 6.29); g.fill();
          if(morph > .35){ // 眼窩流下的暗紅痕＋細小紅瞳偏一邊
            g.fillStyle = "rgba(88,8,14,.85)";
            g.fillRect(-6.1 * u, eyeY + er * .7, 1.7 * u, (7 + morph * 9) * u);
            g.fillRect(4.6 * u, eyeY + er * .8, 1.2 * u, (5 + morph * 7) * u);
            g.fillStyle = "#ff2020";
            g.beginPath(); g.arc(-4.2 * u, eyeY + morph * 2.4 * u, 1.15 * u, 0, 6.29); g.fill();
            g.beginPath(); g.arc(6.1 * u, eyeY - morph * .2 * u, .95 * u, 0, 6.29); g.fill();
            // 臉頰裂紋
            g.strokeStyle = "rgba(42,18,16,.8)"; g.lineWidth = 1.1 * u;
            g.beginPath(); g.moveTo(-9 * u, eyeY + 3 * u); g.lineTo(-6.5 * u, eyeY + 8 * u); g.lineTo(-8.5 * u, eyeY + 12 * u); g.stroke();
            g.beginPath(); g.moveTo(9 * u, eyeY + 2 * u); g.lineTo(7 * u, eyeY + 7 * u); g.lineTo(9.5 * u, eyeY + 11 * u); g.stroke(); }
        }
        // 嘴：變形時下巴拉長成黑洞
        if(morph > .15){ const jaw = morph * (e.deform === 1 ? 36 : 20);
          // 拉長下巴的黑洞嘴，嘴角撕裂到臉頰
          g.fillStyle = "#030101"; g.beginPath();
          g.ellipse(0, headY + (8 + jaw * .48) * u, (5 + morph * 4.2) * u, (3.5 + jaw * .62) * u, 0, 0, 6.29); g.fill();
          g.strokeStyle = "rgba(58,10,14,.9)"; g.lineWidth = 1.8 * u;
          g.beginPath(); g.moveTo(-(5 + morph * 4) * u, headY + 8 * u); g.lineTo(-(10 + morph * 3) * u, headY + (5 - morph * 2) * u); g.stroke();
          g.beginPath(); g.moveTo((5 + morph * 4) * u, headY + 8 * u); g.lineTo((10 + morph * 3) * u, headY + (4 - morph * 2) * u); g.stroke();
          // 上下兩排不整齊尖牙
          g.fillStyle = "rgba(232,222,198,.95)";
          for(let i = -3; i <= 3; i++){ const tl = (4.5 + ((i * 37) % 3 + 3) % 3 * 2.2) * u;
            g.beginPath();
            g.moveTo(i * 2.5 * u - 1.15 * u, headY + (5.5 + jaw * .08) * u);
            g.lineTo(i * 2.5 * u + 1.15 * u, headY + (5.5 + jaw * .08) * u);
            g.lineTo(i * 2.5 * u, headY + (5.5 + jaw * .08) * u + tl); g.closePath(); g.fill();
            g.beginPath();
            g.moveTo(i * 2.5 * u - 1 * u, headY + (11 + jaw * .88) * u);
            g.lineTo(i * 2.5 * u + 1 * u, headY + (11 + jaw * .88) * u);
            g.lineTo(i * 2.5 * u, headY + (11 + jaw * .88) * u - tl * .8); g.closePath(); g.fill(); }
        } else { g.strokeStyle = "rgba(90,50,40,.85)"; g.lineWidth = 1.6 * u;
          g.beginPath(); g.moveTo(-3 * u, headY + 7.5 * u); g.lineTo(3 * u, headY + 7.5 * u); g.stroke(); }
        if(morph < .25){ // 眼袋＋鼻影：疲憊真人感，不要可愛笑臉
          g.strokeStyle = "rgba(90,60,50,.28)"; g.lineWidth = 1.2 * u;
          g.beginPath(); g.arc(-5 * u, eyeY + 2.2 * u, 2.2 * u, .15 * Math.PI, .85 * Math.PI); g.stroke();
          g.beginPath(); g.arc(5 * u, eyeY + 2.2 * u, 2.2 * u, .15 * Math.PI, .85 * Math.PI); g.stroke();
          g.beginPath(); g.moveTo(0, eyeY + 2 * u); g.lineTo(-1.2 * u, eyeY + 5.4 * u); g.stroke();
          g.strokeStyle = "rgba(60,40,30,.55)";
          g.beginPath(); g.moveTo(-8.5 * u, eyeY - 4.6 * u); g.lineTo(-2 * u, eyeY - 5.4 * u); g.stroke();
          g.beginPath(); g.moveTo(8.5 * u, eyeY - 4.6 * u); g.lineTo(2 * u, eyeY - 5.4 * u); g.stroke(); }
        g.restore();
        g.restore();
      }
      function drawMonster(e, u, walk, shade, now){
        const v = e.variant;
        if(v === "crawler"){ // 爬行者：低身四肢
          g.strokeStyle = shade("#8a7a68"); g.lineWidth = 7 * u; g.lineCap = "round";
          [[-16, -26, -30, -2], [16, -26, 30, -2], [-12, -38, -34, -16], [12, -38, 34, -16]].forEach(([x1, y1, x2, y2], i) => {
            g.beginPath(); g.moveTo(x1 * u, y1 * u);
            g.lineTo((x2 + (i % 2 ? walk : -walk) * 7) * u, y2 * u); g.stroke(); });
          g.fillStyle = shade("#a08a72"); g.beginPath(); g.ellipse(0, -34 * u, 24 * u, 15 * u, 0, 0, 6.29); g.fill();
          g.fillStyle = shade("#cbb9a0"); g.beginPath(); g.ellipse(0, -52 * u, 13 * u, 15 * u, .3, 0, 6.29); g.fill();
          g.fillStyle = "#0a0505"; g.beginPath(); g.ellipse(-5 * u, -55 * u, 3 * u, 4.4 * u, 0, 0, 6.29); g.fill();
          g.beginPath(); g.ellipse(5 * u, -55 * u, 3 * u, 4.4 * u, 0, 0, 6.29); g.fill();
          g.beginPath(); g.ellipse(0, -43 * u, 5 * u, 7 * u, 0, 0, 6.29); g.fill();
          return;
        }
        const dress = v === "dress" || v === "red";
        const bodyC = v === "red" ? "#7a1420" : dress ? "#cfc8ba" : v === "mask" ? "#33302c" : "#3a3630";
        const skinC = v === "red" ? "#a8323c" : "#d8cbb2";
        // 腿
        g.strokeStyle = shade(dress ? skinC : "#1e1c1a"); g.lineWidth = 8 * u; g.lineCap = "round";
        g.beginPath(); g.moveTo(-6 * u, -40 * u); g.lineTo((-6 + walk * 8) * u, -2 * u); g.stroke();
        g.beginPath(); g.moveTo(6 * u, -40 * u); g.lineTo((6 - walk * 8) * u, -2 * u); g.stroke();
        // 身體
        g.fillStyle = shade(bodyC);
        if(dress){ g.beginPath(); g.moveTo(-12 * u, -84 * u); g.lineTo(12 * u, -84 * u);
          g.lineTo(22 * u, -26 * u); g.lineTo(-22 * u, -26 * u); g.closePath(); g.fill(); }
        else { rr(-17 * u, -84 * u, 34 * u, 48 * u, 8 * u); g.fill(); }
        // 手臂
        const armLen = v === "longarms" ? 74 : 44;
        g.strokeStyle = shade(v === "longarms" ? skinC : bodyC); g.lineWidth = 7 * u;
        g.beginPath(); g.moveTo(-15 * u, -78 * u); g.quadraticCurveTo(-24 * u, -50 * u, (-20 - walk * 5) * u, (-78 + armLen) * u); g.stroke();
        g.beginPath(); g.moveTo(15 * u, -78 * u); g.quadraticCurveTo(24 * u, -50 * u, (20 + walk * 5) * u, (-78 + armLen) * u); g.stroke();
        g.fillStyle = shade(skinC);
        g.beginPath(); g.arc((-20 - walk * 5) * u, (-76 + armLen) * u, 4.4 * u, 0, 6.29); g.fill();
        g.beginPath(); g.arc((20 + walk * 5) * u, (-76 + armLen) * u, 4.4 * u, 0, 6.29); g.fill();
        if(v === "mask"){ // 面具巨人手持工具
          g.save(); g.translate((20 + walk * 5) * u, (-76 + armLen) * u); g.rotate(.7 + walk * .08);
          g.fillStyle = shade("#5a4632"); g.fillRect(-2.4 * u, 0, 4.8 * u, 34 * u);
          g.fillStyle = shade("#9aa2ac"); rr(-9 * u, 30 * u, 18 * u, 9 * u, 3 * u); g.fill(); g.restore(); }
        // 頭
        const headY = -98 * u;
        if(v === "sack"){ g.fillStyle = shade("#9a8264");
          g.beginPath(); g.ellipse(0, headY, 14 * u, 17 * u, .12, 0, 6.29); g.fill();
          g.strokeStyle = "rgba(60,45,30,.8)"; g.lineWidth = 1.6 * u;
          g.beginPath(); g.moveTo(-14 * u, headY - 12 * u); g.lineTo(14 * u, headY - 14 * u); g.stroke();
          g.fillStyle = "#0a0505";
          g.beginPath(); g.ellipse(-5.5 * u, headY - 2 * u, 2.8 * u, 4 * u, 0, 0, 6.29); g.fill();
          g.beginPath(); g.ellipse(5.5 * u, headY - 2 * u, 2.8 * u, 4 * u, 0, 0, 6.29); g.fill();
          g.strokeStyle = "#2a1c12"; g.lineWidth = 2 * u;
          g.beginPath(); g.moveTo(-6 * u, headY + 9 * u); g.lineTo(6 * u, headY + 9 * u); g.stroke();
          for(let i = -2; i <= 2; i++){ g.beginPath(); g.moveTo(i * 3 * u, headY + 6 * u); g.lineTo(i * 3 * u, headY + 12 * u); g.stroke(); }
          return; }
        g.fillStyle = shade(skinC);
        g.beginPath(); g.ellipse(0, headY, 13 * u, 15.5 * u, v === "split" ? .14 : 0, 0, 6.29); g.fill();
        if(dress){ g.fillStyle = shade("#14100e"); // 長髮遮臉
          g.beginPath(); g.ellipse(0, headY - 6 * u, 14.5 * u, 13 * u, 0, Math.PI, 6.29); g.fill();
          g.fillRect(-15 * u, headY - 8 * u, 7 * u, 52 * u); g.fillRect(8 * u, headY - 8 * u, 7 * u, 52 * u);
          g.fillRect(-7 * u, headY - 12 * u, 5 * u, 30 * u); g.fillRect(3 * u, headY - 12 * u, 4 * u, 24 * u); }
        if(v === "mask"){ g.fillStyle = shade("#e2dccb");
          g.beginPath(); g.ellipse(0, headY, 13.5 * u, 16 * u, 0, 0, 6.29); g.fill();
          g.fillStyle = "#0a0505";
          g.beginPath(); g.ellipse(-5.5 * u, headY - 3 * u, 3 * u, 4.6 * u, 0, 0, 6.29); g.fill();
          g.beginPath(); g.ellipse(5.5 * u, headY - 3 * u, 3 * u, 4.6 * u, 0, 0, 6.29); g.fill();
          g.beginPath(); g.ellipse(0, headY + 10 * u, 5 * u, 8.5 * u, 0, 0, 6.29); g.fill();
          g.fillStyle = "rgba(88,8,14,.85)"; g.fillRect(-6.4 * u, headY + 1 * u, 1.8 * u, 12 * u);
          g.fillRect(4.8 * u, headY + 1 * u, 1.3 * u, 9 * u); return; }
        if(v === "eyes"){ g.fillStyle = "#0d0a08";
          [[-6, -6], [6, -7], [0, 0], [-8, 3], [8, 2], [-3, 8], [4, 9], [0, -12]].forEach(([ex, ey]) => {
            g.beginPath(); g.ellipse(ex * u, headY + ey * u, 2.6 * u, 3.6 * u, 0, 0, 6.29); g.fill();
            g.fillStyle = "#e8e2d4"; g.beginPath(); g.arc(ex * u, headY + ey * u, .9 * u, 0, 6.29); g.fill(); g.fillStyle = "#0d0a08"; });
          return; }
        // 一般怪物臉：凹陷流血黑眼窩＋裂嘴（更恐怖版）
        g.fillStyle = "#030101";
        g.beginPath(); g.ellipse(-5.8 * u, headY - 1 * u, 4.1 * u, 6.6 * u, .16, 0, 6.29); g.fill();
        g.beginPath(); g.ellipse(5.8 * u, headY - 3 * u, 3.4 * u, 7.4 * u, -.2, 0, 6.29); g.fill();
        g.fillStyle = "rgba(88,8,14,.9)";
        g.fillRect(-6.7 * u, headY + 4.5 * u, 1.9 * u, 11 * u);
        g.fillRect(5.1 * u, headY + 3.5 * u, 1.4 * u, 9 * u);
        g.fillStyle = "#ff2020";
        g.beginPath(); g.arc(-4.7 * u, headY + .6 * u, 1.25 * u, 0, 6.29); g.fill();
        g.beginPath(); g.arc(6.7 * u, headY - 2.2 * u, 1.05 * u, 0, 6.29); g.fill();
        g.strokeStyle = "rgba(42,18,16,.85)"; g.lineWidth = 1.2 * u;
        g.beginPath(); g.moveTo(-11 * u, headY + 2 * u); g.lineTo(-8 * u, headY + 8 * u); g.lineTo(-10.5 * u, headY + 13 * u); g.stroke();
        g.beginPath(); g.moveTo(11 * u, headY); g.lineTo(8.5 * u, headY + 7 * u); g.lineTo(11.5 * u, headY + 12 * u); g.stroke();
        g.fillStyle = "#030101";
        if(v === "split"){ g.strokeStyle = "#3a0d12"; g.lineWidth = 2.6 * u;
          g.beginPath(); g.moveTo(0, headY - 15 * u); g.lineTo(-2 * u, headY); g.lineTo(1 * u, headY + 14 * u); g.stroke(); }
        g.beginPath(); g.ellipse(0, headY + 10 * u, 7 * u, 10.5 * u, 0, 0, 6.29); g.fill();
        g.fillStyle = "rgba(232,222,198,.95)";
        for(let i = -3; i <= 3; i++){ const tl = (5.5 + ((i * 41) % 3 + 3) % 3 * 2.4) * u;
          g.beginPath();
          g.moveTo(i * 2.7 * u - 1.25 * u, headY + 2.5 * u); g.lineTo(i * 2.7 * u + 1.25 * u, headY + 2.5 * u);
          g.lineTo(i * 2.7 * u, headY + 2.5 * u + tl); g.closePath(); g.fill();
          g.beginPath();
          g.moveTo(i * 2.7 * u - 1.05 * u, headY + 18.5 * u); g.lineTo(i * 2.7 * u + 1.05 * u, headY + 18.5 * u);
          g.lineTo(i * 2.7 * u, headY + 18.5 * u - tl * .75); g.closePath(); g.fill(); }
      }
      function drawElevator(now){
        const { dw, dx, dy, dh, cx } = doorGeom();
        // 電梯內壁
        const wall = g.createLinearGradient(0, 0, 0, H);
        wall.addColorStop(0, "#2c3038"); wall.addColorStop(.6, "#1e2128"); wall.addColorStop(1, "#12141a");
        g.fillStyle = wall; g.fillRect(0, 0, W, H);
        g.strokeStyle = "rgba(255,255,255,.06)"; g.lineWidth = 2;
        for(let i = 1; i < 5; i++){ g.beginPath(); g.moveTo(W * i / 5, 0); g.lineTo(W * i / 5, H); g.stroke(); }
        // 天花板燈（閃爍）
        const flick = flicker > 0 ? .25 : 1;
        g.fillStyle = `rgba(255,238,200,${.85 * flick})`; rr(cx - 56, 8, 112, 12, 6); g.fill();
        g.fillStyle = `rgba(255,238,200,${.10 * flick})`;
        g.beginPath(); g.moveTo(cx - 56, 20); g.lineTo(cx + 56, 20); g.lineTo(cx + dw * .62, dy + dh); g.lineTo(cx - dw * .62, dy + dh); g.closePath(); g.fill();
        // 門框
        g.fillStyle = "#3d434e"; rr(dx - 12, dy - 34, dw + 24, dh + 44, 8); g.fill();
        g.fillStyle = "#262b33"; rr(dx - 5, dy - 27, dw + 10, dh + 32, 6); g.fill();
        // 樓層指示
        g.fillStyle = "#0c0909"; rr(cx - 34, dy - 30, 68, 24, 4); g.fill();
        g.fillStyle = phase === "travel" ? "#ff9040" : "#ff4040";
        g.font = "bold 19px monospace"; g.textAlign = "center";
        g.fillText((phase === "travel" ? "▼" : "") + displayFloor, cx, dy - 12);
        drawCorridor(now);
        // 走廊裡的人（遠到近）
        const visible = ents.filter(e => e.state === "walk" || e.state === "blocked")
          .sort((a, b) => a.z - b.z);
        const { dy: dy2, dh: dh2 } = doorGeom();
        g.save(); g.beginPath(); g.rect(dx, dy2, dw, dh2); g.clip();
        visible.forEach(e => drawPerson(e, now));
        g.restore();
        // 電梯門（兩扇滑動，含小窗）
        const gap = dw * doorOpen, panelW = (dw - gap) / 2 + 4;
        const drawPanel = (px, side) => {
          g.save(); g.beginPath(); g.rect(px, dy, panelW, dh); g.clip();
          const pg = g.createLinearGradient(px, 0, px + panelW, 0);
          pg.addColorStop(0, "#565e6a"); pg.addColorStop(.5, "#454c57"); pg.addColorStop(1, "#333943");
          g.fillStyle = pg; g.fillRect(px, dy, panelW, dh);
          g.strokeStyle = "rgba(0,0,0,.55)"; g.lineWidth = 2; g.strokeRect(px, dy, panelW, dh);
          g.strokeStyle = "rgba(255,255,255,.10)";
          for(let i = 1; i < 4; i++){ g.beginPath(); g.moveTo(px + panelW * i / 4, dy + 8); g.lineTo(px + panelW * i / 4, dy + dh - 8); g.stroke(); }
          // 小窗
          const wx = side < 0 ? px + panelW - 30 : px + 12, wy = dy + dh * .20;
          g.fillStyle = "#0a0d12"; rr(wx, wy, 18, dh * .30, 8); g.fill();
          g.strokeStyle = "#20242c"; g.lineWidth = 3; rr(wx, wy, 18, dh * .30, 8); g.stroke();
          // 被擋住的臉貼在窗上
          const blocked = ents.find(e => e.state === "blocked" && e.kind !== "human");
          if(blocked && doorOpen < .35){ g.fillStyle = "rgba(216,203,178,.92)";
            g.beginPath(); g.ellipse(wx + 9, wy + dh * .13, 8, 11, 0, 0, 6.29); g.fill();
            g.fillStyle = "#0a0505";
            g.beginPath(); g.ellipse(wx + 5.5, wy + dh * .11, 2, 3.2, 0, 0, 6.29); g.fill();
            g.beginPath(); g.ellipse(wx + 12.5, wy + dh * .11, 2, 3.2, 0, 0, 6.29); g.fill();
            g.beginPath(); g.ellipse(wx + 9, wy + dh * .19, 3.4, 5, 0, 0, 6.29); g.fill(); }
          // 鏽痕
          g.fillStyle = "rgba(122,74,44,.35)";
          g.beginPath(); g.ellipse(px + panelW * .3, dy + dh * .82, 12, 26, 0, 0, 6.29); g.fill();
          g.beginPath(); g.ellipse(px + panelW * .75, dy + dh * .6, 7, 16, 0, 0, 6.29); g.fill();
          g.restore();
        };
        drawPanel(dx - 4, -1); drawPanel(dx + dw - panelW + 4, 1);
        // 門縫光
        if(doorOpen > .02 && doorOpen < .98){ g.fillStyle = "rgba(255,220,160,.16)";
          g.fillRect(cx - gap / 2, dy, gap, dh); }
        // 已救的人站在電梯兩側（剪影）
        boarded.slice(-8).forEach((e, i) => {
          const side = i % 2 ? 1 : -1, row = (i / 2) | 0;
          const bx = cx + side * (dw * .52 + row * 13), by = H - 8, bh = 118 - row * 9;
          g.fillStyle = e.look ? e.look.skin : "#cbb9a0";
          g.globalAlpha = .82;
          g.beginPath(); g.ellipse(bx, by - bh, 13, 15, 0, 0, 6.29); g.fill();
          g.fillStyle = e.look ? e.look.hair : "#222";
          g.beginPath(); g.ellipse(bx, by - bh - 6, 13, 9, 0, Math.PI, 6.29); g.fill();
          g.fillStyle = e.look ? e.look.suit : "#333";
          rr(bx - 16, by - bh + 12, 32, bh, 10); g.fill();
          g.globalAlpha = 1; g.fillStyle = "rgba(0,0,0,.55)";
          g.beginPath(); g.arc(bx - 4, by - bh - 2, 1.8, 0, 6.29); g.fill();
          g.beginPath(); g.arc(bx + 4, by - bh - 2, 1.8, 0, 6.29); g.fill(); });
        // 自己的貓（左下角，套小窩服飾）
        if(catImg && catImg.complete && catImg.naturalWidth){
          g.imageSmoothingEnabled = false;
          const cs = 76; g.drawImage(catImg, 6, H - cs - 4, cs, cs);
          g.imageSmoothingEnabled = true; }
        // 顆粒＋暗角
        g.fillStyle = "rgba(255,255,255,.05)";
        for(let i = 0; i < 46; i++) g.fillRect(Math.random() * W, Math.random() * H, 1.4, 1.4);
        const vg = g.createRadialGradient(cx, H * .48, H * .30, cx, H * .52, H * .78);
        vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.62)");
        g.fillStyle = vg; g.fillRect(0, 0, W, H);
        if(popT < 1.1){ g.globalAlpha = Math.max(0, 1 - popT / 1.1);
          g.font = "bold 24px sans-serif"; g.textAlign = "center";
          g.lineWidth = 5; g.strokeStyle = "rgba(0,0,0,.8)"; g.strokeText(popTxt, cx, H * .16);
          g.fillStyle = "#b8f1cc"; g.fillText(popTxt, cx, H * .16); g.globalAlpha = 1; }
      }
      function drawJumpscare(now){
        // 死亡跳嚇：怪物大臉瞬間撲滿全屏（用更恐怖版臉）＋紅閃，之後才暗下來
        drawElevator(now);
        const lunge = Math.min(1, deadT * 7); // 0.15 秒內撲到鏡頭前
        const fade = deadT > 1.5 ? Math.min(1, (deadT - 1.5) * 1.6) : 0;
        g.fillStyle = `rgba(5,0,0,${.35 + lunge * .45})`; g.fillRect(-40, -40, W + 80, H + 80);
        if(flash > 0){ g.fillStyle = `rgba(190,10,18,${Math.min(.5, flash)})`;
          g.fillRect(-40, -40, W + 80, H + 80); }
        // 大臉：沿用 drawPerson/drawMonster 的恐怖臉，放大到全屏
        const fake = killer && killer.kind === "monster"
          ? { kind:"monster", variant:killer.variant, speed:.4, phase:0 }
          : { kind:"mimic", look:(killer && killer.look) || PEOPLE[0], morph:1,
              deform:(killer && killer.deform) || 1, speed:.4, phase:0 };
        const u = (Math.min(W, H) / 56) * (.55 + lunge * .75); // 臉寬約撐滿畫面
        const shade = hex => hex;
        g.save();
        g.translate(W / 2 + (Math.random() - .5) * 10, H * .40 + (Math.random() - .5) * 10);
        g.rotate((Math.random() - .5) * .05);
        g.globalAlpha = 1 - fade * .85;
        if(fake.kind === "monster"){ g.save(); g.translate(0, 98 * u); drawMonster(fake, u, 0, shade, now); g.restore(); }
        else { // mimic：只畫頭部恐怖臉（歪脖＋黑洞嘴＋尖牙）
          g.save(); g.translate(0, 92 * u); drawPersonHeadOnly(fake, u, now); g.restore(); }
        g.restore(); g.globalAlpha = 1;
        if(fade > 0){ g.fillStyle = `rgba(2,1,2,${fade * .94})`; g.fillRect(-40, -40, W + 80, H + 80);
          g.globalAlpha = fade; g.font = "bold 22px sans-serif"; g.textAlign = "center";
          g.fillStyle = "#cbb9a0"; g.fillText("牠進來了…", W / 2, H * .46); g.globalAlpha = 1; }
      }
      function drawPersonHeadOnly(e, u, now){
        // 跳嚇用：變形者頭部放大版（與遊戲內更恐怖臉同一套畫法）
        const L = e.look, morph = 1, headY = -92 * u, headR = 12.5 * u * 1.12;
        g.save(); g.translate(0, headY); g.rotate(.22); g.translate(0, -headY);
        g.fillStyle = "#d8cbb2";
        g.beginPath(); g.ellipse(0, headY, headR, headR * 1.12, 0, 0, 6.29); g.fill();
        g.fillStyle = L.hair;
        g.beginPath(); g.ellipse(0, headY - 7 * u, headR, headR * .55, 0, Math.PI, 6.29); g.fill();
        g.fillRect(-headR, headY - 6 * u, 3.5 * u, 20 * u); g.fillRect(headR - 3.5 * u, headY - 6 * u, 3.5 * u, 20 * u);
        const eyeY = headY + 1 * u, er = 3.1 * u;
        g.fillStyle = "#050202";
        g.beginPath(); g.ellipse(-5.2 * u, eyeY + 1.6 * u, er * 1.35, er * 2.25, .18, 0, 6.29); g.fill();
        g.beginPath(); g.ellipse(5.2 * u, eyeY - .8 * u, er * .82, er * 2.5, -.22, 0, 6.29); g.fill();
        g.fillStyle = "rgba(88,8,14,.9)";
        g.fillRect(-6.1 * u, eyeY + er * .7, 1.7 * u, 16 * u);
        g.fillRect(4.6 * u, eyeY + er * .8, 1.2 * u, 12 * u);
        g.fillStyle = "#ff2020";
        g.beginPath(); g.arc(-4.2 * u, eyeY + 2.4 * u, 1.15 * u, 0, 6.29); g.fill();
        g.beginPath(); g.arc(6.1 * u, eyeY - .2 * u, .95 * u, 0, 6.29); g.fill();
        g.strokeStyle = "rgba(42,18,16,.85)"; g.lineWidth = 1.1 * u;
        g.beginPath(); g.moveTo(-9 * u, eyeY + 3 * u); g.lineTo(-6.5 * u, eyeY + 8 * u); g.lineTo(-8.5 * u, eyeY + 12 * u); g.stroke();
        g.beginPath(); g.moveTo(9 * u, eyeY + 2 * u); g.lineTo(7 * u, eyeY + 7 * u); g.lineTo(9.5 * u, eyeY + 11 * u); g.stroke();
        const jaw = 36;
        g.fillStyle = "#030101"; g.beginPath();
        g.ellipse(0, headY + (8 + jaw * .34) * u, 8.2 * u, (3.5 + jaw * .38) * u, 0, 0, 6.29); g.fill();
        g.strokeStyle = "rgba(58,10,14,.9)"; g.lineWidth = 1.8 * u;
        g.beginPath(); g.moveTo(-9 * u, headY + 8 * u); g.lineTo(-13 * u, headY + 3 * u); g.stroke();
        g.beginPath(); g.moveTo(9 * u, headY + 8 * u); g.lineTo(13 * u, headY + 2 * u); g.stroke();
        g.fillStyle = "rgba(232,222,198,.95)";
        for(let i = -3; i <= 3; i++){ const tl = (4.5 + ((i * 37) % 3 + 3) % 3 * 2.2) * u;
          g.beginPath();
          g.moveTo(i * 2.5 * u - 1.15 * u, headY + 8.4 * u); g.lineTo(i * 2.5 * u + 1.15 * u, headY + 8.4 * u);
          g.lineTo(i * 2.5 * u, headY + 8.4 * u + tl); g.closePath(); g.fill();
          g.beginPath();
          g.moveTo(i * 2.5 * u - 1 * u, headY + 33 * u); g.lineTo(i * 2.5 * u + 1 * u, headY + 33 * u);
          g.lineTo(i * 2.5 * u, headY + 33 * u - tl * .8); g.closePath(); g.fill(); }
        g.restore();
      }

      let last = performance.now(), raf = 0, elapsed = 0;
      function tick(nowMs){
        if(!alive) return;
        const dt = Math.min(.04, (nowMs - last) / 1000); last = nowMs;
        const now = nowMs / 1000; elapsed += dt; phaseT += dt;
        if(popT < 2) popT += dt;
        if(flash > 0) flash -= dt;
        if(shake > 0) shake = Math.max(0, shake - dt * 46);
        if(flicker > 0) flicker -= dt;
        else if(Math.random() < dt * .16) flicker = rnd(.05, .22);

        if(phase === "travel"){
          doorOpen = Math.max(0, doorOpen - dt * 2.2);
          const p = Math.min(1, phaseT / travelDur);
          displayFloor = Math.round(travelFrom + (travelTo - travelFrom) * p);
          hud();
          if(phaseT >= travelDur) arrive();
        } else if(phase === "opening"){
          const dur = curStop.threat ? .95 : 1.7;
          doorOpen = Math.min(1, phaseT / dur);
          if(doorOpen >= 1){ phase = "open"; phaseT = 0; closeBtn.classList.remove("off");
            if(curStop.type === "final"){ setHint("大家下樓吧…"); winGame(); }
            else if(curStop.type === "tutorial") setHint("有人來了，等他進來…");
            else if(curStop.type === "mimicTut") setHint("看他的臉…");
            else setHint("看走廊深處…"); }
        } else if(phase === "open" || phase === "closing"){
          if(phase === "closing"){
            doorOpen = Math.max(0, 1 - phaseT / 1.45);
            if(doorOpen <= 0){ snd("clunk");
              ents.forEach(e => { if(e.state !== "boarded" && e.kind === "human") missed++; });
              if(stopIdx >= stops.length - 1) winGame(); else nextStop(); }
          }
          // 側邊房間／突襲觸發
          if(curStop.side === "left" && !sideOpened && phase === "open" && phaseT > 2.0){
            sideOpened = true; snd("latch"); setHint("左邊有聲音…"); }
          if(curStop.ambush && !ambushFired && phase === "open" && phaseT > (curStop.ambush === "ceiling" ? 1.2 : 1.5)){
            ambushFired = true; snd("crash"); shake = Math.max(shake, 5); setHint("關門！！"); }
          // 乘客移動
          let nearestThreat = 9;
          ents.forEach(e => {
            if(e.state === "wait"){
              const startAt = curStop.side || curStop.ambush ? e.delay : e.delay;
              if(phase === "open" && phaseT >= startAt) e.state = "walk";
              return; }
            if(e.state !== "walk") return;
            e.z += e.speed * dt;
            if(e.kind === "mimic") e.morph = Math.max(0, Math.min(1, (e.z - e.morphAt) / .14));
            if(e.kind !== "human") nearestThreat = Math.min(nearestThreat, 1 - e.z);
            if(e.z >= 1){
              const blockAt = e.variant === "mask" ? .50 : .66;
              if(phase === "closing" && (1 - doorOpen) > blockAt){
                e.state = "blocked"; e.z = .985; snd("clunk", .8); shake = Math.max(shake, 6);
                if(e.kind !== "human") setHint("擋住了…");
              } else boardEnt(e);
            }
          });
          // 腳步聲（越近越大）＋心跳
          const walkers = ents.filter(e => e.state === "walk");
          if(walkers.length){ stepAcc += dt;
            const fastest = Math.max(...walkers.map(e => e.speed));
            const interval = fastest > .34 ? .30 : .46;
            if(stepAcc >= interval){ stepAcc = 0;
              const nz = Math.max(...walkers.map(e => e.z));
              snd(fastest > .34 ? "runStep" : "step", .25 + nz * .95); } }
          if(nearestThreat < .55){ heartAcc += dt;
            if(heartAcc > .62){ heartAcc = 0; snd("heart", 1 - nearestThreat); refreshCat("surprised"); } }
          else if(phase === "open" && catFace === "surprised" && nearestThreat > .8) refreshCat("happy");
          if(phase === "open" && Math.random() < dt * .05) snd("whisper");
        } else if(phase === "dead"){ deadT += dt; if(deadT < 1.3) shake = Math.max(shake, 14); }
        else if(phase === "win"){ doorOpen = Math.min(1, doorOpen + dt * .8); }

        g.save();
        if(shake > 0) g.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
        if(phase === "dead") drawJumpscare(now); else drawElevator(now);
        g.restore();
        raf = requestAnimationFrame(tick);
      }
      nextStop();
      raf = requestAnimationFrame(tick);

      async function finish(won){
        const coins = rescued * 2 + (won ? 10 : 0) + (won && rescued >= 15 ? 20 : 0);
        const foe = K.foeBest(ctx, s), p = ctx.partner();
        let rec = false;
        try{ rec = await K.saveBest(ctx, "elevator", rescued, false, { won, floor }); await K.giveCoins(ctx, coins, "elevator"); }catch(e){ console.error(e); }
        if(!alive) return;
        if(rec && rescued > 0 && p) ctx.notifyPartner(`${ctx.me.name} 在「喵喵最後電梯」救出 ${rescued} 人，新紀錄！${foe != null && rescued > foe ? "比你還多喔 😼" : ""}`);
        const title = !won ? "不該讓牠進來的…" : rescued >= 15 ? "🏆 全員獲救！" : "逃出來了…";
        const sub = !won ? `在 ${floor} 樓被怪物闖進電梯・救出 ${rescued} / 15 人`
          : rescued >= 15 ? "15 人全部平安抵達 1 樓，完美！" : `抵達 1 樓・救出 ${rescued} / 15 人，還有 ${15 - rescued} 人留在上面…`;
        const end = document.createElement("div"); end.className = "m3End";
        end.innerHTML = `<div class="m3EndBox elEndBox">${myCatHtml(won ? "love" : "surprised")}
          <h3>${title}</h3><div class="m3Big2">${rescued} / 15 人</div>
          <div class="k">${sub}</div>
          ${foe != null ? `<div class="k">${esc(p.name)} 的紀錄：救出 ${foe} 人</div>` : ""}
          ${coins ? `<div class="k">得到 ${coins} 個貓幣 🪙</div>` : ""}
          <button class="btn" id="elAgain">再搭一次</button><button class="btn sub" id="elLob">回到大廳</button></div>`;
        wrap.appendChild(end);
        end.querySelector("#elAgain").addEventListener("click", () => { playing = false; start(); });
        end.querySelector("#elLob").addEventListener("click", () => { playing = false; lobby(); });
      }
      stopFn = () => { ended = true; cancelAnimationFrame(raf);
        window.removeEventListener("resize", resize);
        window.removeEventListener("keydown", keyDown);
        if(AC){ try{ AC.close(); }catch(e){} AC = null; } };
    }
    self._stop = () => { alive = false; stopFn(); };
    self._u = ctx.onState("elevator", st => { s = st; lobby(); });
    (async () => { const cur = await ctx.getState("elevator").catch(() => null); s = cur ? cur.state : null; lobby(); })();
    }
  },
  unmount(){ document.body.classList.remove("elOn"); if(this._u) this._u(); if(this._stop) this._stop(); },
});
if(window.GameArt) window.GameArt.elevator = () => `<span class="gaL" style="left:16%;bottom:4%;width:52%">${ICON()}</span>`;
})();
