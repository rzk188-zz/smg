// 遊戲：喵喵粉筆躲避（原創素材與玩法實作）
// 教室裡老師丟粉筆，玩家坐在座位上左右傾身、上滑趴桌躲避；躲越多老師越多、粉筆越快，
// 還會出現預判、雙發、連發與趴太久時的拋物線粉筆。被打中一支就結束。
(function(){
"use strict";
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06"; // 沿用未公開遊戲密碼的 SHA-256，不明文存放
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }

const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <rect x="5" y="8" width="54" height="38" rx="4" fill="#27594a" stroke="#8a5a33" stroke-width="4"/>
  <path d="M13 20h18M13 29h26M13 38h14" stroke="#e8f3ec" stroke-width="3" stroke-linecap="round" opacity=".85"/>
  <g transform="rotate(-32 46 40)"><rect x="38" y="36" width="17" height="7" rx="3.5" fill="#ff5d73"/><rect x="50" y="36" width="5" height="7" rx="2.5" fill="#ffd6dd"/></g>
  <path d="M14 56q6-7 12 0M38 56q6-7 12 0" stroke="#f2a65a" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;

App.registerGame({
  id: "chalk", added: "2026-12-16", solo: true,
  name: "喵喵粉筆躲避",
  desc: "左右傾身、上滑趴桌，躲開老師的粉筆！",
  icon: ICON,
  mount(el, ctx){
    document.body.classList.add("ckOn"); // 全屏遊戲：上方成員列移除，離開時 unmount 恢復
    const self = this;
    let alive = true, stopFn = () => {};
    const boot = () => {
    const { esc, SFX } = ctx, K = window.MiniKit;
    let s = null, playing = false;
    // ---- 音效（合成，不用外部檔案）----
    let AC = null, NB = null;
    const audio = () => { try{ if(!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      if(AC.state === "suspended") AC.resume(); }catch(e){} return AC; };
    const noise = () => { const ac = audio(); if(!ac) return null;
      if(!NB){ NB = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate);
        const d = NB.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return NB; };
    const snd = kind => { const ac = audio(); if(!ac) return; const t = ac.currentTime;
      const tone = (type, f0, f1, dur, vol, delay) => { const o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.setValueAtTime(f0, t + (delay || 0));
        o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + (delay || 0) + dur);
        g.gain.setValueAtTime(0, t + (delay || 0));
        g.gain.linearRampToValueAtTime(vol, t + (delay || 0) + .015);
        g.gain.exponentialRampToValueAtTime(.001, t + (delay || 0) + dur);
        o.connect(g).connect(ac.destination); o.start(t + (delay || 0)); o.stop(t + (delay || 0) + dur + .03); };
      const hiss = (f0, f1, dur, vol) => { const b = noise(); if(!b) return;
        const src = ac.createBufferSource(); src.buffer = b;
        const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.4;
        bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
        const g = ac.createGain(); g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(vol, t + dur * .35);
        g.gain.exponentialRampToValueAtTime(.001, t + dur);
        src.connect(bp).connect(g).connect(ac.destination); src.start(t); src.stop(t + dur + .03); };
      if(kind === "throw") hiss(700, 2600, .22, .10);
      else if(kind === "pass"){ hiss(3200, 900, .18, .16); tone("sine", 1180, 1560, .12, .05, .02); }
      else if(kind === "hit"){ tone("sine", 180, 42, .5, .5); hiss(900, 120, .4, .3); }
      else if(kind === "enter"){ tone("triangle", 523, 523, .12, .12); tone("triangle", 784, 784, .18, .12, .11); }
      else if(kind === "wind") tone("triangle", 660, 990, .14, .06);
    };

    const lobby = () => {
      if(playing || !alive) return;
      el.innerHTML = `<div class="box skLobby">
        <div class="ckHero">${ICON()}</div>
        <p class="skIntro">老師的粉筆飛過來啦！🖍️<br>
        <b>左右拖曳</b>傾身、<b>往上拖</b>趴到桌上躲<br>
        躲越多支，老師越多、粉筆越快<br>
        趴太久會被<b>拋物線粉筆</b>打到喔<br>
        被打中一支就結束，看你能躲幾支！</p>
        ${K.bestRows(ctx, s, v => `${v} 支`)}
        <button class="btn" id="ckGo">🖍️ 上課啦！</button>
        <div class="k" style="text-align:center">每躲 10 支得 1 個貓幣 🪙・鍵盤 ←→ 傾身、↑ 趴桌</div></div>`;
      el.querySelector("#ckGo").addEventListener("click", start);
    };

    function start(){
      audio(); SFX.tap(); playing = true;
      let score = 0, ended = false, hitT = 0, elapsed = 0, shake = 0, flash = 0;
      let lean = 0, leanT = 0, duck = 0, duckT = 0, duckTime = 0;
      let chalks = [], parts = [], pops = [], throwIn = 1.15;
      const OUTFITS = [
        { suit:"#3b4a6b", skin:"#f2c49b", hair:"#3a2c22", label:"班導" },
        { suit:"#2e8b6e", skin:"#e8b088", hair:"#1e1e24", label:"體育老師" },
        { suit:"#8b3a5b", skin:"#f6cfa8", hair:"#5b3220", label:"國文老師" },
        { suit:"#6b5b2e", skin:"#d99e73", hair:"#888", label:"數學老師" },
        { suit:"#4a3a7a", skin:"#f2c49b", hair:"#241a33", label:"校長" },
      ];
      const SLOTS = [0, -.62, .62, -1.05, 1.05]; // 依加入順序站位（相對中心）
      let teachers = [{ slot:0, outfit:0, wind:0, enter:1, cool:0 }];
      el.innerHTML = `<div class="box ckBox">
        <div class="m3Hud"><div><span>躲過（支）</span><b id="ckSc">0</b></div>
        <div class="m3T"><span>老師（位）</span><b id="ckTc">1</b></div></div>
        <div class="ckWrap" id="ckWrap"><canvas id="ckCv"></canvas>
        <div class="ckHint" id="ckHint">← 拖曳傾身 ・ 上滑趴桌 →</div></div>
        <div class="k" style="text-align:center;margin-top:6px">老師舉手就是要丟了，快躲！</div></div>`;
      const wrap = el.querySelector("#ckWrap"), cv = el.querySelector("#ckCv"), g = cv.getContext("2d");
      let W = 360, H = 540;
      const resize = () => { const r = wrap.getBoundingClientRect();
        W = Math.max(300, r.width); H = Math.max(440, Math.min(580, window.innerHeight * .60));
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        cv.width = W * dpr; cv.height = H * dpr;
        cv.style.width = W + "px"; cv.style.height = H + "px";
        g.setTransform(dpr, 0, 0, dpr, 0, 0); };
      resize(); window.addEventListener("resize", resize);
      const hud = () => { const a = el.querySelector("#ckSc"), b = el.querySelector("#ckTc");
        if(a) a.textContent = score; if(b) b.textContent = teachers.length; };
      hud();

      const teacherCountFor = sc => Math.min(5, 1 + Math.floor(sc / 5));
      function maybeAddTeacher(){
        const want = teacherCountFor(score);
        while(teachers.length < want){
          const i = teachers.length;
          teachers.push({ slot:SLOTS[i], outfit:i, wind:0, enter:0, cool:1.2 });
          snd("enter"); pops.push({ x:W/2, y:H*.30, txt:`${OUTFITS[i].label}進來了！`, color:"#ffd60a", t:0, big:true });
          hud();
        }
      }
      function throwChalk(tc, opts){
        opts = opts || {};
        const speed = Math.max(.52, 1.02 - score * .011) * (opts.fast ? .82 : 1);
        let tx;
        if(opts.lob) tx = lean;                                    // 拋物線專打趴著的位置
        else if(score >= 8 && Math.random() < .38)                 // 預判：瞄你傾身的方向
          tx = Math.max(-1, Math.min(1, lean + (leanT - lean) * 1.6 + (Math.random() - .5) * .25));
        else tx = [-.72, 0, .72][(Math.random() * 3) | 0] + (Math.random() - .5) * .18;
        chalks.push({ tc, t:0, dur:speed, tx, lob:!!opts.lob, rot:Math.random() * 6.28, vr:14 + Math.random() * 8, done:false });
        snd("throw");
      }
      function scheduleThrow(){
        const ready = teachers.filter(t => t.enter >= 1 && t.wind <= 0);
        if(!ready.length) return;
        const tc = ready[(Math.random() * ready.length) | 0];
        tc.wind = .42; // 舉手預告
        snd("wind");
        const lob = duckTime > 1.15; // 趴太久：拋物線粉筆
        setTimeout(() => { if(ended || !alive) return; tc.wind = 0;
          throwChalk(tc, { lob });
          if(!lob && score >= 14 && Math.random() < .22)           // 雙發
            setTimeout(() => { if(!ended && alive) throwChalk(tc, { fast:true }); }, 130);
          else if(!lob && score >= 22 && Math.random() < .20)      // 連發
            setTimeout(() => { if(!ended && alive) throwChalk(tc, { fast:true }); }, 330);
        }, 420);
      }
      function dust(x, y, color, n, power){
        for(let i = 0; i < n; i++){ const a = Math.random() * 6.28, sp = (40 + Math.random() * 190) * (power || 1);
          parts.push({ x, y, vx:Math.cos(a) * sp, vy:Math.sin(a) * sp - 50, r:2 + Math.random() * 4,
            color, life:.5 + Math.random() * .45, t:0 }); }
      }
      function onHit(c){
        ended = true; hitT = 0; shake = 16; flash = .4; snd("hit");
        if(navigator.vibrate) try{ navigator.vibrate([80, 40, 120]); }catch(e){}
        const px = W / 2 + lean * W * .25, py = H * .80 - duck * H * .10;
        dust(px, py - 60, "#ff8fa3", 34, 1.5); dust(px, py - 60, "#ffffff", 22, 1.1);
        pops.push({ x:px, y:py - 130, txt:"💥 打中了！", color:"#ff5d73", t:0, big:true });
        setTimeout(finish, 1150);
      }
      function onDodge(c){
        score++; hud(); snd("pass");
        const px = W / 2 + c.tx * W * .25;
        pops.push({ x:px, y:H * .62, txt:"+1", color:"#b8f1cc", t:0 });
        dust(px, H * .78, "rgba(255,255,255,.85)", 7, .7);
        maybeAddTeacher();
        const hint = el.querySelector("#ckHint"); if(hint) hint.style.opacity = "0";
      }

      // ---- 操作：拖曳傾身／上滑趴桌；鍵盤 ←→↑ ----
      let pointer = null, startPt = null, startLean = 0;
      const keys = {};
      cv.addEventListener("pointerdown", e => { if(ended) return; e.preventDefault();
        try{ cv.setPointerCapture(e.pointerId); }catch(err){}
        pointer = e.pointerId; startPt = { x:e.clientX, y:e.clientY }; startLean = leanT; });
      cv.addEventListener("pointermove", e => { if(pointer !== e.pointerId || !startPt) return; e.preventDefault();
        const dx = e.clientX - startPt.x, dy = e.clientY - startPt.y;
        leanT = Math.max(-1, Math.min(1, startLean + dx / 95));
        duckT = Math.max(0, Math.min(1, -dy / 75)); });
      const endPointer = e => { if(pointer === e.pointerId){ pointer = null; startPt = null; duckT = 0; } };
      cv.addEventListener("pointerup", endPointer); cv.addEventListener("pointercancel", endPointer);
      const keyDown = e => { if(["ArrowLeft","ArrowRight","ArrowUp","a","d","w","A","D","W"].includes(e.key)){ keys[e.key.toLowerCase()] = true; e.preventDefault(); } };
      const keyUp = e => { keys[e.key.toLowerCase()] = false; };
      window.addEventListener("keydown", keyDown); window.addEventListener("keyup", keyUp);

      // ---- 繪圖 ----
      function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y);
        g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
        g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
      function drawTeacher(tc, now){
        const o = OUTFITS[tc.outfit];
        const enterX = tc.enter < 1 ? (tc.slot <= 0 ? -1 : 1) * (1 - tc.enter) * W * .55 : 0;
        const x = W / 2 + tc.slot * W * .27 + enterX, y = H * .335, s = Math.min(1.12, W / 350);
        g.save(); g.translate(x, y); g.scale(s, s);
        g.fillStyle = "rgba(0,0,0,.18)"; g.beginPath(); g.ellipse(0, 66, 30, 7, 0, 0, 6.29); g.fill();
        // 腿與身體
        g.fillStyle = "#33384a"; g.fillRect(-17, 34, 13, 32); g.fillRect(4, 34, 13, 32);
        g.fillStyle = "#222"; g.fillRect(-19, 63, 17, 6); g.fillRect(3, 63, 17, 6);
        g.fillStyle = o.suit; rr(-24, -16, 48, 56, 10); g.fill();
        g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath();
        g.moveTo(-8, -16); g.lineTo(8, -16); g.lineTo(0, 8); g.closePath(); g.fill();
        g.fillStyle = "#c0392b"; g.beginPath(); g.moveTo(-3, -12); g.lineTo(3, -12); g.lineTo(1.6, 12); g.lineTo(-1.6, 12); g.closePath(); g.fill();
        // 左臂
        g.strokeStyle = o.suit; g.lineWidth = 11; g.lineCap = "round";
        g.beginPath(); g.moveTo(-21, -6); g.lineTo(-31, 24); g.stroke();
        // 右臂：舉手預告時抬起
        const raise = tc.wind > 0 ? Math.min(1, (0.42 - tc.wind) / .18) : 0;
        const hx = 21 + raise * 14, hy = 24 - raise * 58;
        g.beginPath(); g.moveTo(21, -6); g.quadraticCurveTo(30, 4 - raise * 26, hx, hy); g.stroke();
        g.fillStyle = o.skin; g.beginPath(); g.arc(hx, hy, 6.5, 0, 6.29); g.fill();
        if(tc.wind > 0){ // 手上粉筆＋驚嘆號
          g.save(); g.translate(hx + 6, hy - 6); g.rotate(-.7);
          g.fillStyle = "#ff5d73"; rr(-3, -13, 6, 17, 3); g.fill(); g.restore();
          g.fillStyle = "#ffd60a"; g.font = "bold 26px sans-serif"; g.textAlign = "center";
          g.fillText("!", 0, -62 - Math.sin(now * 18) * 2);
        }
        // 頭
        g.fillStyle = o.skin; g.beginPath(); g.arc(0, -34, 19, 0, 6.29); g.fill();
        g.fillStyle = o.hair; g.beginPath(); g.arc(0, -40, 19, Math.PI * 1.02, Math.PI * 1.98); g.fill();
        g.fillRect(-19, -42, 38, 7);
        g.strokeStyle = "#2b2b33"; g.lineWidth = 2;
        g.beginPath(); g.arc(-7.5, -33, 6, 0, 6.29); g.stroke();
        g.beginPath(); g.arc(7.5, -33, 6, 0, 6.29); g.stroke();
        g.beginPath(); g.moveTo(-1.5, -33); g.lineTo(1.5, -33); g.stroke();
        g.fillStyle = "#2b2b33";
        g.beginPath(); g.arc(-7.5, -33, 1.8, 0, 6.29); g.fill();
        g.beginPath(); g.arc(7.5, -33, 1.8, 0, 6.29); g.fill();
        g.strokeStyle = "#8a4b3a"; g.lineWidth = 2.2;
        g.beginPath(); g.arc(0, -22, 5, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); // 不高興的嘴
        g.restore();
        return { x: x + (21 + raise * 14) * s, y: y + (24 - raise * 58) * s };
      }
      function drawClassroom(now){
        const wall = g.createLinearGradient(0, 0, 0, H);
        wall.addColorStop(0, "#f3e2c2"); wall.addColorStop(.55, "#e8cf9f"); wall.addColorStop(1, "#c99e63");
        g.fillStyle = wall; g.fillRect(0, 0, W, H);
        // 窗戶
        [-1, 1].forEach(side => { const x = side < 0 ? 8 : W - 58;
          g.fillStyle = "#bfe3f2"; rr(x, 26, 50, 96, 5); g.fill();
          g.strokeStyle = "#8a5a33"; g.lineWidth = 4; rr(x, 26, 50, 96, 5); g.stroke();
          g.beginPath(); g.moveTo(x + 25, 26); g.lineTo(x + 25, 122); g.moveTo(x, 74); g.lineTo(x + 50, 74); g.stroke(); });
        // 黑板
        const bw = Math.min(W * .72, 330), bx = (W - bw) / 2;
        g.fillStyle = "#7a4a26"; rr(bx - 7, 18, bw + 14, H * .235 + 14, 8); g.fill();
        const board = g.createLinearGradient(0, 18, 0, 18 + H * .235);
        board.addColorStop(0, "#2e6650"); board.addColorStop(1, "#214f3d");
        g.fillStyle = board; rr(bx, 25, bw, H * .235, 5); g.fill();
        g.fillStyle = "rgba(255,255,255,.92)"; g.textAlign = "left";
        g.font = `bold ${Math.max(15, W * .045)}px sans-serif`;
        g.fillText("今天要考試！", bx + 16, 58);
        g.font = `${Math.max(13, W * .04)}px sans-serif`; g.fillStyle = "rgba(255,255,255,.78)";
        g.fillText("x² − 5x + 6 = 0", bx + 16, 88);
        g.fillText("不要打瞌睡！", bx + 16, 116);
        g.fillStyle = "#ffd6dd"; g.fillText("★ 重點", bx + bw - 78, 58);
        // 地板透視
        g.fillStyle = "#b9854e"; g.beginPath();
        g.moveTo(0, H); g.lineTo(W * .16, H * .46); g.lineTo(W * .84, H * .46); g.lineTo(W, H); g.closePath(); g.fill();
        g.strokeStyle = "rgba(90,55,25,.35)"; g.lineWidth = 2;
        for(let i = 0; i <= 6; i++){ const fx = W * (.16 + i * .68 / 6);
          g.beginPath(); g.moveTo(fx, H * .46); g.lineTo(W / 2 + (fx - W / 2) * 2.4, H); g.stroke(); }
        [.58, .72, .88].forEach(f => { g.beginPath(); g.moveTo(0, H * f); g.lineTo(W, H * f); g.stroke(); });
        // 兩側同學課桌（剪影）
        [[.10, .60, .62], [.90, .60, .62], [.05, .78, .95], [.95, .78, .95]].forEach(([fx, fy, sc]) => {
          const x = W * fx, y = H * fy;
          g.save(); g.translate(x, y); g.scale(sc, sc);
          g.fillStyle = "#8a5a33"; rr(-34, 8, 68, 12, 3); g.fill();
          g.fillStyle = "#6e4525"; g.fillRect(-30, 20, 7, 30); g.fillRect(23, 20, 7, 30);
          g.fillStyle = "#5b7fa6"; rr(-16, -16, 32, 28, 9); g.fill();
          g.fillStyle = "#f2c49b"; g.beginPath(); g.arc(0, -28, 14, 0, 6.29); g.fill();
          g.fillStyle = "#3a2c22"; g.beginPath(); g.arc(0, -33, 14, Math.PI, 6.29); g.fill();
          g.restore(); });
      }
      function drawPlayer(now){
        const fly = ended ? Math.min(1, hitT * 1.6) : 0;
        const px = W / 2 + lean * W * .25;
        const baseY = H * .86 + fly * H * .16;
        const sc = (Math.min(1.15, W / 350)) * (1 + fly * .55);
        // 自己的課桌（前景）
        g.save(); g.translate(W / 2 + lean * W * .10, H * .955);
        g.fillStyle = "#9c6636"; rr(-W * .34, -16, W * .68, 22, 6); g.fill();
        g.fillStyle = "#7a4a26"; rr(-W * .34, 2, W * .68, 8, 4); g.fill();
        g.fillStyle = "#fff8e7"; rr(-52, -30, 64, 20, 3); g.fill(); // 課本
        g.strokeStyle = "#c9b48a"; g.lineWidth = 2;
        g.beginPath(); g.moveTo(-44, -23); g.lineTo(4, -23); g.moveTo(-44, -16); g.lineTo(-6, -16); g.stroke();
        g.fillStyle = "#ff5d73"; rr(34, -28, 30, 7, 3.5); g.fill(); // 桌上粉筆
        g.restore();
        // 貓（背影）：傾身旋轉、趴桌下沉
        g.save(); g.translate(px, baseY + duck * H * .075); g.rotate(lean * .30 + fly * -.7); g.scale(sc, sc * (1 - duck * .22));
        g.fillStyle = "rgba(0,0,0,.20)"; g.beginPath(); g.ellipse(0, 34, 52, 10, 0, 0, 6.29); g.fill();
        // 椅背
        g.fillStyle = "#6e4525"; rr(-46, -6, 92, 52, 10); g.fill();
        g.fillStyle = "#8a5a33"; rr(-46, -6, 92, 14, 7); g.fill();
        // 身體（毛衣背影）
        g.fillStyle = "#e86a92"; rr(-40, -52, 80, 62, 24); g.fill();
        g.fillStyle = "rgba(255,255,255,.35)"; rr(-40, -20, 80, 9, 4); g.fill();
        // 尾巴
        g.strokeStyle = "#f2a65a"; g.lineWidth = 11; g.lineCap = "round";
        g.beginPath(); g.moveTo(34, 2); g.quadraticCurveTo(66, -6 + Math.sin(now * 5) * 5, 62, -34); g.stroke();
        g.strokeStyle = "#c96f2e"; g.lineWidth = 4;
        g.beginPath(); g.moveTo(58, -22); g.lineTo(66, -18); g.stroke();
        // 頭（背影＋耳朵）
        const hy = -86 + duck * 26;
        g.fillStyle = "#f6b26b";
        [[-30, -1], [30, 1]].forEach(([ex, dir]) => { g.beginPath();
          g.moveTo(ex - 13, hy - 16); g.lineTo(ex + dir * 2, hy - 48); g.lineTo(ex + 16, hy - 12); g.closePath(); g.fill();
          g.fillStyle = "#ffb4c8"; g.beginPath();
          g.moveTo(ex - 6, hy - 19); g.lineTo(ex + dir * 1, hy - 38); g.lineTo(ex + 8, hy - 16); g.closePath(); g.fill();
          g.fillStyle = "#f6b26b"; });
        g.beginPath(); g.arc(0, hy, 40, 0, 6.29); g.fill();
        g.strokeStyle = "#d98a3d"; g.lineWidth = 5; g.lineCap = "round";
        [-16, 0, 16].forEach(off => { g.beginPath(); g.moveTo(off, hy - 38); g.lineTo(off * .8, hy - 22); g.stroke(); });
        g.fillStyle = "rgba(255,180,200,.55)";
        g.beginPath(); g.ellipse(-30, hy + 14, 9, 6, 0, 0, 6.29); g.fill();
        g.beginPath(); g.ellipse(30, hy + 14, 9, 6, 0, 0, 6.29); g.fill();
        if(ended){ g.font = "30px sans-serif"; g.textAlign = "center"; g.fillText("💫", 34, hy - 34); }
        g.restore();
      }
      function drawChalk(c, hands){
        const p = Math.min(1, c.t / c.dur), e = p * p * (3 - 2 * p) * .35 + p * .65; // 越接近越快
        const hand = hands[c.tc] || { x:W / 2, y:H * .3 };
        const tx = W / 2 + c.tx * W * .25;
        const ty = c.lob ? H * .80 : H * .705; // 拋物線落點在趴桌高度、直球在頭部高度
        const x = hand.x + (tx - hand.x) * e;
        let y = hand.y + (ty - hand.y) * e;
        if(c.lob) y -= Math.sin(p * Math.PI) * H * .30;
        const s = .45 + e * 1.55;
        // 影子提示落點
        g.fillStyle = `rgba(60,30,20,${.10 + e * .20})`;
        g.beginPath(); g.ellipse(tx, H * .845, 12 + e * 26, 4 + e * 7, 0, 0, 6.29); g.fill();
        g.save(); g.translate(x, y); g.rotate(c.rot); g.scale(s, s);
        g.fillStyle = "rgba(255,93,115,.28)"; rr(-17, -7, 34, 14, 7); g.fill(); // 拖影光暈
        g.fillStyle = "#ff5d73"; rr(-14, -4.5, 28, 9, 4.5); g.fill();
        g.fillStyle = "#ffd6dd"; rr(7, -4.5, 7, 9, 3.5); g.fill();
        g.fillStyle = "rgba(255,255,255,.65)"; rr(-12, -3.4, 18, 2.6, 1.3); g.fill();
        g.restore();
        if(p > .72 && Math.random() < .6) parts.push({ x, y, vx:(Math.random() - .5) * 40, vy:30,
          r:1.6 + Math.random() * 2.4, color:"rgba(255,180,195,.8)", life:.32, t:0 });
      }

      let last = performance.now(), raf = 0;
      function tick(nowMs){
        if(!alive) return;
        const dt = Math.min(.033, (nowMs - last) / 1000); last = nowMs;
        const now = nowMs / 1000;
        if(!ended){
          elapsed += dt;
          if(keys["arrowleft"] || keys["a"]) leanT = Math.max(-1, leanT - dt * 2.6);
          if(keys["arrowright"] || keys["d"]) leanT = Math.min(1, leanT + dt * 2.6);
          duckT = (keys["arrowup"] || keys["w"]) ? 1 : (pointer != null ? duckT : 0);
          throwIn -= dt;
          if(throwIn <= 0){ scheduleThrow();
            const base = Math.max(.62, 1.55 - score * .022 - teachers.length * .09);
            throwIn = base * (.78 + Math.random() * .5); }
        } else hitT += dt;
        lean += (leanT - lean) * Math.min(1, dt * 14);
        duck += (duckT - duck) * Math.min(1, dt * 12);
        duckTime = duck > .65 ? duckTime + dt : 0;
        teachers.forEach(t => { if(t.enter < 1) t.enter = Math.min(1, t.enter + dt * 1.4);
          if(t.wind > 0) t.wind -= dt; });
        chalks.forEach(c => { c.t += dt; c.rot += c.vr * dt;
          if(!c.done && c.t >= c.dur){ c.done = true;
            if(!ended){
              const hitX = Math.abs(lean - c.tx) < .40;
              const hitY = c.lob ? duck > .45 : duck < .55;
              if(hitX && hitY) onHit(c); else onDodge(c);
            } } });
        chalks = chalks.filter(c => !c.done);
        parts.forEach(p => { p.t += dt; p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; });
        parts = parts.filter(p => p.t < p.life);
        pops.forEach(p => { p.t += dt; p.y -= 42 * dt; }); pops = pops.filter(p => p.t < 1);
        if(flash > 0) flash -= dt; if(shake > 0) shake = Math.max(0, shake - dt * 55);

        g.save();
        if(shake > 0) g.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
        drawClassroom(now);
        const hands = new Map();
        teachers.forEach(t => hands.set(t, drawTeacher(t, now)));
        chalks.forEach(c => drawChalk(c, hands));
        drawPlayer(now);
        parts.forEach(p => { g.globalAlpha = Math.max(0, 1 - p.t / p.life);
          g.fillStyle = p.color; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.29); g.fill(); });
        g.globalAlpha = 1;
        pops.forEach(p => { g.globalAlpha = Math.max(0, 1 - p.t);
          g.font = `bold ${p.big ? 25 : 19}px sans-serif`; g.textAlign = "center";
          g.lineWidth = 4; g.strokeStyle = "rgba(50,30,15,.75)"; g.strokeText(p.txt, p.x, p.y);
          g.fillStyle = p.color; g.fillText(p.txt, p.x, p.y); });
        g.globalAlpha = 1;
        if(flash > 0){ g.fillStyle = `rgba(255,70,80,${Math.min(.38, flash)})`; g.fillRect(0, 0, W, H); }
        g.restore();
        raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);

      async function finish(){
        const coins = Math.floor(score / 10), foe = K.foeBest(ctx, s), p = ctx.partner();
        let rec = false;
        try{ rec = await K.saveBest(ctx, "chalk", score); await K.giveCoins(ctx, coins, "chalk"); }catch(e){ console.error(e); }
        if(rec && score > 0 && p) ctx.notifyPartner(`${ctx.me.name} 在「喵喵粉筆躲避」躲了 ${score} 支粉筆，新紀錄！${foe != null && score > foe ? "比你還多喔 😼" : ""}`);
        if(!alive) return;
        const end = document.createElement("div"); end.className = "m3End";
        end.innerHTML = `<div class="m3EndBox">${Pix.sprite(ctx.me.cat || "orange", rec ? "love" : "happy")}
          <h3>${rec ? "🎉 新紀錄！" : "被粉筆打中啦！"}</h3><div class="m3Big2">${score} 支</div>
          <div class="k">躲過 ${score} 支粉筆・面對 ${teachers.length} 位老師</div>
          ${foe != null ? `<div class="k">${esc(p.name)} 的紀錄：${foe} 支</div>` : ""}
          ${coins ? `<div class="k">得到 ${coins} 個貓幣 🪙</div>` : ""}
          <button class="btn" id="ckAgain">再躲一次</button><button class="btn sub" id="ckLob">回到大廳</button></div>`;
        wrap.appendChild(end);
        end.querySelector("#ckAgain").addEventListener("click", () => { playing = false; start(); });
        end.querySelector("#ckLob").addEventListener("click", () => { playing = false; lobby(); });
      }
      stopFn = () => { ended = true; cancelAnimationFrame(raf);
        window.removeEventListener("resize", resize);
        window.removeEventListener("keydown", keyDown); window.removeEventListener("keyup", keyUp); };
    }
    self._stop = () => { alive = false; stopFn(); };
    self._u = ctx.onState("chalk", st => { s = st; lobby(); });
    (async () => { const cur = await ctx.getState("chalk").catch(() => null); s = cur ? cur.state : null; lobby(); })();
    };
    // 🔒 密碼鎖：每次進入都要輸入正確密碼才載入（不記住解鎖，公告未發）
    el.innerHTML = `<div class="dgWrap"><div class="dgLock">
      <div class="dgLockIcon">🖍️</div><h3>🔒 喵喵粉筆躲避</h3>
      <p>這個遊戲還在準備中，輸入密碼才能進去查看</p>
      <input id="ckPw" type="password" placeholder="輸入密碼" autocomplete="off">
      <div class="err" id="ckPwErr"></div><button id="ckPwGo">進教室 🖍️</button></div></div>`;
    const tryPw = async () => { const v = el.querySelector("#ckPw").value;
      if(await sha256(v) === LOCK_HASH) boot();
      else el.querySelector("#ckPwErr").textContent = "密碼不對喔 🐾"; };
    el.querySelector("#ckPwGo").addEventListener("click", tryPw);
    el.querySelector("#ckPw").addEventListener("keydown", e => { if(e.key === "Enter") tryPw(); });
    self._stop = () => { alive = false; stopFn(); };
  },
  unmount(){ document.body.classList.remove("ckOn"); if(this._u) this._u(); if(this._stop) this._stop(); },
});
if(window.GameArt) window.GameArt.chalk = () => `<span class="gaL" style="left:8%;bottom:6%;width:56%">${ICON()}</span>`;
})();
