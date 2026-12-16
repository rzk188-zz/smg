// 遊戲：喵喵切水果（原創素材與玩法實作）
// 水果從下方拋上來，手指滑動切開；連切有連擊加分，切到炸彈、漏接水果扣一顆心，3 顆心用完結束。
// 切開的半顆還能再切好幾刀切爛（越切越小塊、最後爆成果汁），後續刀只有效果、不加分也不算連切。
// 密碼鎖：沿用未公開遊戲的同一組密碼（只存 SHA-256 雜湊，每次進入都要輸入、不記住解鎖），公開前不要移除。
(function(){
"use strict";
const FRUITS = [
  { id:"melon",  name:"西瓜", r:46, skin:"#1e8f4e", skin2:"#146c39", flesh:"#ff4d6d", flesh2:"#ff8fa3", juice:"#ff4d6d", seed:"#40222a" },
  { id:"orange", name:"柳橙", r:36, skin:"#ff8c1a", skin2:"#e06f00", flesh:"#ffb347", flesh2:"#ffd08a", juice:"#ff9e2c", seed:"#fff3d6" },
  { id:"apple",  name:"蘋果", r:36, skin:"#e63946", skin2:"#b91c2e", flesh:"#fff3d6", flesh2:"#ffe9b8", juice:"#ffd166", seed:"#6b4226" },
  { id:"lemon",  name:"檸檬", r:33, skin:"#ffd60a", skin2:"#e6b800", flesh:"#fff3a3", flesh2:"#ffec7a", juice:"#ffe45e", seed:"#fffbe0" },
  { id:"kiwi",   name:"奇異果", r:34, skin:"#8a6d3b", skin2:"#6e5527", flesh:"#8ac926", flesh2:"#c5e86c", juice:"#8ac926", seed:"#2f3e1a" },
  { id:"peach",  name:"水蜜桃", r:37, skin:"#ffb4a2", skin2:"#ff8fa3", flesh:"#ffe5d9", flesh2:"#ffd6ba", juice:"#ffb4a2", seed:"#9c6644" },
  { id:"berry",  name:"草莓", r:32, skin:"#ef476f", skin2:"#c9184a", flesh:"#ff8fab", flesh2:"#ffc2d1", juice:"#ef476f", seed:"#fff0f3" },
  { id:"plum",   name:"李子", r:34, skin:"#7b2cbf", skin2:"#5a189a", flesh:"#e0aaff", flesh2:"#f3d5ff", juice:"#9d4edd", seed:"#5a189a" },
];
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06"; // 進入密碼的 SHA-256（沿用喵喵深淵未公開期密碼，不明文存放）
async function sha256(t){ const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
const GOLD = { id:"gold", name:"星星果", r:34, skin:"#ffcf3f", skin2:"#e8a812", flesh:"#fff3b0", flesh2:"#ffe45e", juice:"#ffd60a", seed:"#b97e06", gold:true };

function fruitSVG(f, size){
  const s = size || 64;
  return `<svg viewBox="0 0 64 64" width="${s}" height="${s}" xmlns="http://www.w3.org/2000/svg">
    <path d="M32 12 Q34 4 42 3 Q42 11 34 13Z" fill="#2e9e57"/>
    <rect x="30.5" y="9" width="3" height="8" rx="1.5" fill="#6b4226"/>
    <circle cx="32" cy="38" r="23" fill="${f.skin}"/>
    <path d="M14 28 Q20 18 32 17 M24 16 Q26 30 22 52 M40 16 Q38 30 42 52 M50 28 Q44 18 32 17" stroke="${f.skin2}" stroke-width="4" fill="none" opacity=".55" stroke-linecap="round"/>
    <ellipse cx="23" cy="29" rx="7" ry="10" fill="#ffffff" opacity=".28" transform="rotate(-24 23 29)"/>
  </svg>`;
}
const ICON = () => `<span style="display:inline-block;position:relative;line-height:0">${fruitSVG(FRUITS[0],64)}<span style="position:absolute;left:-4px;right:-4px;top:52%;height:4px;border-radius:2px;background:linear-gradient(90deg,transparent,#fff,#bfe9ff,transparent);transform:rotate(-24deg);box-shadow:0 0 8px #7fd0ff"></span></span>`;

App.registerGame({
  id: "fruit", added: "2026-12-16", solo: true,
  name: "喵喵切水果",
  desc: "滑動切水果，連切加分，別切到炸彈！",
  icon: ICON,
  mount(el, ctx){
    document.body.classList.add("fnOn"); // 切水果全屏：上方成員列移除（同喵喵深淵），離開時 unmount 恢復
    const self = this;
    const boot = () => {
    const { esc, SFX } = ctx, K = window.MiniKit;
    let s = null, alive = true, playing = false, stopFn = () => {};
    // ---- 音效（合成，不用外部檔案）----
    let AC = null;
    const audio = () => { try{ if(!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if(AC.state === "suspended") AC.resume(); }catch(e){} return AC; };
    const noiseBuf = () => { const ac = audio(); if(!ac) return null; const b = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate), d = b.getChannelData(0);
      for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
    let NB = null;
    const snd = (kind) => { const ac = audio(); if(!ac) return; const t = ac.currentTime;
      if(kind === "swoosh"){ NB = NB || noiseBuf(); if(!NB) return; const src = ac.createBufferSource(); src.buffer = NB;
        const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.1;
        bp.frequency.setValueAtTime(900, t); bp.frequency.exponentialRampToValueAtTime(3400, t + .09); bp.frequency.exponentialRampToValueAtTime(700, t + .18);
        const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .05); g.gain.exponentialRampToValueAtTime(.001, t + .2);
        src.connect(bp).connect(g).connect(ac.destination); src.start(t); src.stop(t + .22); }
      else if(kind === "splat"){ NB = NB || noiseBuf(); if(NB){ const src = ac.createBufferSource(); src.buffer = NB;
          const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(2400, t); lp.frequency.exponentialRampToValueAtTime(300, t + .16);
          const g = ac.createGain(); g.gain.setValueAtTime(.32, t); g.gain.exponentialRampToValueAtTime(.001, t + .18);
          src.connect(lp).connect(g).connect(ac.destination); src.start(t); src.stop(t + .2); }
        const o = ac.createOscillator(), g2 = ac.createGain(); o.type = "sine";
        o.frequency.setValueAtTime(520 + Math.random() * 220, t); o.frequency.exponentialRampToValueAtTime(140, t + .14);
        g2.gain.setValueAtTime(.14, t); g2.gain.exponentialRampToValueAtTime(.001, t + .15);
        o.connect(g2).connect(ac.destination); o.start(t); o.stop(t + .16); }
      else if(kind === "boom"){ NB = NB || noiseBuf(); if(NB){ const src = ac.createBufferSource(); src.buffer = NB;
          const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(60, t + .5);
          const g = ac.createGain(); g.gain.setValueAtTime(.6, t); g.gain.exponentialRampToValueAtTime(.001, t + .55);
          src.connect(lp).connect(g).connect(ac.destination); src.start(t); src.stop(t + .6); }
        const o = ac.createOscillator(), g2 = ac.createGain(); o.type = "sine";
        o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(38, t + .5);
        g2.gain.setValueAtTime(.5, t); g2.gain.exponentialRampToValueAtTime(.001, t + .55);
        o.connect(g2).connect(ac.destination); o.start(t); o.stop(t + .6); }
      else if(kind === "ding"){ [880, 1318].forEach((fr, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = "triangle";
          o.frequency.value = fr; g.gain.setValueAtTime(0, t + i * .07); g.gain.linearRampToValueAtTime(.16, t + i * .07 + .015);
          g.gain.exponentialRampToValueAtTime(.001, t + i * .07 + .3); o.connect(g).connect(ac.destination); o.start(t + i * .07); o.stop(t + i * .07 + .32); }); }
    };

    const lobby = () => {
      if(playing || !alive) return;
      el.innerHTML = `<div class="box skLobby">
        <div class="fnHero"><i>${fruitSVG(FRUITS[0],72)}</i><i>${fruitSVG(FRUITS[1],60)}</i><i>${fruitSVG(FRUITS[6],56)}</i><i>${fruitSVG(GOLD,60)}</i></div>
        <p class="skIntro">水果拋上來就<b>滑動切開</b>！🍉<br>一次切越多顆，<b>連擊加分</b>越多<br><b>星星果 +5 分</b>，小心<b>炸彈</b>💣<br>切開的還能再切好幾刀<b>切爛</b>（不加分）<br>切到炸彈或漏接水果扣一顆心，3 顆心用完結束</p>
        ${K.bestRows(ctx, s, v => `${v} 分`)}
        <button class="btn" id="fnGo">🔪 開始切！</button>
        <div class="k" style="text-align:center">每 20 分得 1 個貓幣 🪙</div></div>`;
      el.querySelector("#fnGo").addEventListener("click", start);
    };

    function start(){
      audio(); SFX.tap(); playing = true;
      let score = 0, lives = 3, sliced = 0, bestCombo = 0, ended = false, elapsed = 0;
      let items = [], halves = [], parts = [], pops = [], trail = [];
      let spawnIn = .35, flash = 0, shake = 0, swipeCount = 0, swipeAt = 0, lastSwoosh = 0;
      el.innerHTML = `<div class="box fnBox">
        <div class="m3Hud"><div><span>分數</span><b id="fnSc">0</b></div>
        <div class="fnLives" id="fnLives">❤️❤️❤️</div>
        <div class="m3T"><span>最高連擊</span><b id="fnCb">0</b></div></div>
        <div class="fnWrap" id="fnWrap"><canvas id="fnCv"></canvas>
        <div class="fnHint" id="fnHint">滑動切水果！</div></div>
        <div class="k" style="text-align:center;margin-top:6px">別切到炸彈，水果掉下去會扣心喔・切開的可以再切爛（不加分）</div></div>`;
      const wrap = el.querySelector("#fnWrap"), cv = el.querySelector("#fnCv"), g = cv.getContext("2d");
      let W = 360, H = 520;
      const resize = () => { const r = wrap.getBoundingClientRect(); W = Math.max(280, r.width); H = Math.max(420, Math.min(540, window.innerHeight * .56));
        const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
        cv.style.width = W + "px"; cv.style.height = H + "px"; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
      resize(); window.addEventListener("resize", resize);
      const hud = () => { el.querySelector("#fnSc").textContent = score;
        el.querySelector("#fnCb").textContent = bestCombo;
        el.querySelector("#fnLives").textContent = "❤️".repeat(Math.max(0, lives)) + "🤍".repeat(Math.max(0, 3 - lives)); };
      hud();

      const GRAV = () => 1120 * (H / 520);
      function spawnWave(){
        const diff = Math.min(1, elapsed / 75);
        const n = 1 + (Math.random() < .55 + diff * .35 ? 1 : 0) + (Math.random() < .18 + diff * .5 ? 1 : 0) + (Math.random() < diff * .35 ? 1 : 0);
        for(let i = 0; i < n; i++){
          const bomb = elapsed > 6 && i === 0 && Math.random() < .16 + diff * .14;
          const gold = !bomb && Math.random() < .045;
          const f = gold ? GOLD : FRUITS[(Math.random() * FRUITS.length) | 0];
          const r = bomb ? 34 : f.r * (W < 340 ? .88 : 1);
          const x = 50 + Math.random() * (W - 100);
          const peak = H * (.58 + Math.random() * .34);           // 最高點離底部多高
          const vy = -Math.sqrt(2 * GRAV() * peak);
          const vx = (W / 2 - x) * (.18 + Math.random() * .3) + (Math.random() - .5) * 90;
          items.push({ bomb, f, x, y: H + r + 10 + i * 46, vx, vy, r, rot: Math.random() * 6.28, vr: (Math.random() - .5) * 3.4, up: false, dead: false });
        }
        spawnIn = Math.max(.65, 1.18 - diff * .45) * (.8 + Math.random() * .45);
      }
      function juice(x, y, color, n, power){
        for(let i = 0; i < n; i++){ const a = Math.random() * 6.28, sp = (60 + Math.random() * 260) * (power || 1);
          parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, r: 2 + Math.random() * 4.5, color, life: .55 + Math.random() * .4, t: 0 }); }
      }
      function pop(x, y, txt, color, big){ pops.push({ x, y, txt, color: color || "#fff", t: 0, big: !!big }); }
      function loseLife(x, y, why){
        lives--; hud(); flash = .35; shake = 14;
        pop(x, y, why, "#ff5d73", true);
        if(lives <= 0) setTimeout(finish, 650);
      }
      function sliceItem(it, ang){
        it.dead = true;
        if(it.bomb){ snd("boom"); if(navigator.vibrate) try{ navigator.vibrate([70, 40, 90]); }catch(e){}
          juice(it.x, it.y, "#ffb703", 42, 1.7); juice(it.x, it.y, "#555", 26, 1.3);
          items.forEach(o => { if(!o.dead && !o.bomb){ juice(o.x, o.y, o.f.juice, 8, .8); o.dead = true; } });
          swipeCount = 0; loseLife(it.x, it.y - 30, "💥 炸彈！-1 ❤️"); return; }
        snd("splat"); sliced++;
        const now = performance.now();
        if(now - swipeAt > 650) swipeCount = 0;
        swipeAt = now; swipeCount++;
        const pts = it.f.gold ? 5 : 1;
        score += pts;
        if(swipeCount > bestCombo) bestCombo = swipeCount;
        if(swipeCount >= 3){ const bonus = swipeCount - 1; score += bonus;
          pop(it.x, it.y - it.r - 16, `${swipeCount} 連切 +${bonus}`, "#ffd60a", true); snd("ding"); }
        else pop(it.x, it.y - it.r - 8, "+" + pts, it.f.gold ? "#ffd60a" : "#ffffff", it.f.gold);
        const px = Math.cos(ang + Math.PI / 2), py = Math.sin(ang + Math.PI / 2);
        [-1, 1].forEach(side => halves.push({ f: it.f, x: it.x + px * side * 4, y: it.y + py * side * 4,
          vx: it.vx + px * side * 130, vy: it.vy * .55 + py * side * 130 - 40, r: it.r, rot: it.rot, vr: it.vr + side * 2.6, ang, side,
          depth: 1, bornAt: now, dead: false }));
        juice(it.x, it.y, it.f.juice, it.f.gold ? 34 : 22, 1);
        for(let i=0;i<5;i++) parts.push({x:it.x+(Math.random()-.5)*it.r*1.7,y:it.y+(Math.random()-.5)*it.r*1.7,r:8+Math.random()*20,color:it.f.juice,life:2.6,t:0,stain:true});
        hud();
        const hint = el.querySelector("#fnHint"); if(hint) hint.style.opacity = "0";
      }
      // 切爛：半顆／小塊再被切到就裂成更小的兩塊，純效果——不加分、不算連切、不算切了幾顆
      function slicePiece(h, ang){
        h.dead = true; snd("splat");
        const now = performance.now();
        if(h.r <= 15 || h.depth >= 4){ // 切到夠爛了：整塊爆成果汁
          juice(h.x, h.y, h.f.juice, 26, 1.15);
          for(let i = 0; i < 3; i++) parts.push({ x: h.x + (Math.random() - .5) * h.r * 2, y: h.y + (Math.random() - .5) * h.r * 2,
            r: 6 + Math.random() * 14, color: h.f.juice, life: 2.2, t: 0, stain: true });
          return;
        }
        const px = Math.cos(ang + Math.PI / 2), py = Math.sin(ang + Math.PI / 2);
        [-1, 1].forEach(side => halves.push({ f: h.f,
          x: h.x + px * side * h.r * .34, y: h.y + py * side * h.r * .34,
          vx: h.vx + px * side * 105, vy: h.vy * .7 + py * side * 105 - 25,
          r: h.r * (side < 0 ? .74 : .66), rot: h.rot, vr: h.vr + side * 3.2, ang, side,
          depth: h.depth + 1, bornAt: now, dead: false }));
        juice(h.x, h.y, h.f.juice, 14, .9);
        parts.push({ x: h.x, y: h.y, r: 6 + Math.random() * 14, color: h.f.juice, life: 2.2, t: 0, stain: true });
      }
      // ---- 刀光輸入 ----
      let pointer = null, lastPt = null;
      const ptOf = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; };
      const segDist = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1;
        let u = ((p.x - a.x) * dx + (p.y - a.y) * dy) / L; u = Math.max(0, Math.min(1, u));
        const qx = a.x + u * dx, qy = a.y + u * dy; return Math.hypot(p.x - qx, p.y - qy); };
      cv.addEventListener("pointerdown", e => { if(ended) return; e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(err){}
        pointer = e.pointerId; lastPt = ptOf(e); trail.push(lastPt); });
      cv.addEventListener("pointermove", e => { if(ended || pointer !== e.pointerId || !lastPt) return; e.preventDefault();
        const p = ptOf(e), dt = Math.max(1, p.t - lastPt.t), dist = Math.hypot(p.x - lastPt.x, p.y - lastPt.y);
        trail.push(p); if(trail.length > 22) trail.shift();
        if(dist > 6){
          if(p.t - lastSwoosh > 190 && dist / dt > .55){ snd("swoosh"); lastSwoosh = p.t; }
          if(dist / dt > .12){ const ang = Math.atan2(p.y - lastPt.y, p.x - lastPt.x);
            items.forEach(it => { if(!it.dead && segDist(it, lastPt, p) < it.r * .92) sliceItem(it, ang); });
            // 切開的半顆／小塊也能再切爛；剛裂開的塊有 130ms 冷卻，避免同一刀瞬間切成渣，要再揮一刀才繼續爛
            halves.slice().forEach(h => { if(!h.dead && p.t - h.bornAt > 130 && segDist(h, lastPt, p) < h.r * .92) slicePiece(h, ang); }); }
        }
        lastPt = p; });
      const endPointer = e => { if(pointer === e.pointerId){ pointer = null; lastPt = null; swipeCount = 0; } }; // 一次滑動結束就結算連切，下一刀重新算
      cv.addEventListener("pointerup", endPointer); cv.addEventListener("pointercancel", endPointer);

      // ---- 繪圖 ----
      function drawFruit(f, r, half){
        // half: null 整顆；{ang, side} 半顆（沿切線裁一半，露出果肉）
        g.save();
        if(half){ g.rotate(half.ang); g.beginPath();
          if(half.side > 0) g.rect(-r - 2, 0, r * 2 + 4, r + 2); else g.rect(-r - 2, -r - 2, r * 2 + 4, r + 2);
          g.clip(); g.rotate(-half.ang); }
        const grad = g.createRadialGradient(-r * .35, -r * .4, r * .15, 0, 0, r * 1.15);
        grad.addColorStop(0, f.skin); grad.addColorStop(1, f.skin2);
        g.fillStyle = grad; g.beginPath(); g.arc(0, 0, r, 0, 6.29); g.fill();
        g.strokeStyle = f.skin2; g.lineWidth = Math.max(2, r * .07); g.stroke();
        if(f.id === "melon"){ g.globalAlpha = .55; g.lineWidth = Math.max(2.5, r * .13); g.lineCap = "round";
          [-.58, -.2, .2, .58].forEach(k => { g.beginPath(); g.moveTo(k * r * .95, -r * .9);
            g.quadraticCurveTo(k * r * 1.3, 0, k * r * .95, r * .9); g.stroke(); }); g.globalAlpha = 1; }
        else { g.fillStyle = "rgba(255,255,255,.20)";
          [[-.5,-.1],[.15,-.55],[.55,.25],[-.15,.5],[.35,-.05],[-.62,.42],[.62,-.42],[0,.08]].forEach(([kx,ky])=>{
            g.beginPath(); g.arc(kx*r, ky*r, Math.max(1.4,r*.045), 0, 6.29); g.fill(); }); }
        if(half){ // 切面果肉
          g.save(); g.rotate(half.ang);
          const fg = g.createLinearGradient(0, half.side > 0 ? 0 : -r, 0, half.side > 0 ? r : 0);
          fg.addColorStop(0, f.flesh2); fg.addColorStop(1, f.flesh);
          g.fillStyle = fg; g.beginPath(); g.ellipse(0, 0, r * .96, r * .34, 0, 0, 6.29); g.fill();
          g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 2; g.stroke();
          if(r >= 18){ g.fillStyle = f.seed; // 切爛的小塊就不畫籽了
            for(let i = -2; i <= 2; i++){ g.beginPath(); g.ellipse(i * r * .34, (i % 2 ? 1 : -1) * r * .1, r * .07, r * .11, i * .4, 0, 6.29); g.fill(); } }
          g.restore(); }
        else { // 葉子＋蒂＋高光
          g.fillStyle = "#2e9e57"; g.beginPath(); g.moveTo(0, -r * .92);
          g.quadraticCurveTo(r * .15, -r * 1.28, r * .55, -r * 1.3); g.quadraticCurveTo(r * .5, -r * .92, 0, -r * .86); g.fill();
          g.strokeStyle = "#6b4226"; g.lineWidth = Math.max(2.5, r * .09);
          g.beginPath(); g.moveTo(0, -r * .88); g.quadraticCurveTo(r * .06, -r * 1.08, r * .16, -r * 1.16); g.stroke();
          g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath();
          g.ellipse(-r * .38, -r * .42, r * .2, r * .34, -.5, 0, 6.29); g.fill();
          if(f.gold){ g.fillStyle = "#fff7cc"; g.font = `bold ${r * .8}px sans-serif`;
            g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("★", 0, r * .06); } }
        g.restore();
      }
      function drawBomb(r, t){
        const grad = g.createRadialGradient(-r * .35, -r * .4, r * .15, 0, 0, r * 1.15);
        grad.addColorStop(0, "#5a5a6e"); grad.addColorStop(1, "#17171f");
        g.fillStyle = grad; g.beginPath(); g.arc(0, 0, r, 0, 6.29); g.fill();
        g.fillStyle = "#8d8da3"; g.fillRect(-r * .28, -r * 1.12, r * .56, r * .3);
        g.strokeStyle = "#c9a227"; g.lineWidth = 3; g.lineCap = "round";
        g.beginPath(); g.moveTo(0, -r * 1.1); g.quadraticCurveTo(r * .4, -r * 1.45, r * .62, -r * 1.3); g.stroke();
        const fl = .7 + Math.sin(t * 26) * .3;
        g.fillStyle = "#ffb703"; g.beginPath(); g.arc(r * .66, -r * 1.3, r * .2 * fl + 2, 0, 6.29); g.fill();
        g.fillStyle = "#fff3b0"; g.beginPath(); g.arc(r * .66, -r * 1.3, r * .1 * fl + 1, 0, 6.29); g.fill();
        g.fillStyle = "rgba(255,255,255,.5)"; g.font = `bold ${r * .72}px sans-serif`;
        g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("💣", 0, r * .08);
        g.fillStyle = "rgba(255,255,255,.3)"; g.beginPath();
        g.ellipse(-r * .38, -r * .42, r * .18, r * .3, -.5, 0, 6.29); g.fill();
      }
      function drawBg(t){
        const grad = g.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, "#33204a"); grad.addColorStop(.5, "#4c2a52"); grad.addColorStop(1, "#63304a");
        g.fillStyle = grad; g.fillRect(0, 0, W, H);
        // 木板牆紋
        g.strokeStyle = "rgba(0,0,0,.22)"; g.lineWidth = 2;
        for(let x = 34; x < W; x += 68){ g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
        g.strokeStyle = "rgba(255,255,255,.045)";
        for(let x = 36; x < W; x += 68){ g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
        const glow = g.createRadialGradient(W / 2, H * .42, 40, W / 2, H * .42, Math.max(W, H) * .75);
        glow.addColorStop(0, "rgba(255,205,140,.16)"); glow.addColorStop(1, "rgba(0,0,0,.34)");
        g.fillStyle = glow; g.fillRect(0, 0, W, H);
        // 果汁污漬留在牆上慢慢淡
        parts.forEach(p => { if(p.stain){ g.globalAlpha = Math.max(0, .16 * (1 - p.t / p.life));
          g.fillStyle = p.color; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.29); g.fill(); g.globalAlpha = 1; } });
      }
      let last = performance.now(), raf = 0;
      function tick(now){
        if(ended) return;
        const dt = Math.min(.033, (now - last) / 1000); last = now; elapsed += dt;
        spawnIn -= dt; if(spawnIn <= 0) spawnWave();
        const grav = GRAV();
        items.forEach(it => { it.vy += grav * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt;
          if(it.y < H - it.r) it.up = true;
          if(it.x < it.r * .6){ it.x = it.r * .6; it.vx = Math.abs(it.vx); }
          if(it.x > W - it.r * .6){ it.x = W - it.r * .6; it.vx = -Math.abs(it.vx); }
          if(!it.dead && it.up && it.vy > 0 && it.y - it.r > H + 6){ it.dead = true;
            if(!it.bomb && lives > 0) loseLife(it.x, H - 60, "漏接了 -1 ❤️"); } });
        items = items.filter(it => !it.dead);
        halves.forEach(h => { h.vy += grav * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vr * dt; });
        halves = halves.filter(h => !h.dead && h.y - h.r < H + 40);
        if(halves.length > 70) halves = halves.slice(-70); // 切太爛時保效能，丟最舊的碎塊
        parts.forEach(p => { p.t += dt; if(!p.stain){ p.vy += grav * .55 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } });
        parts = parts.filter(p => p.t < p.life);
        pops.forEach(p => { p.t += dt; p.y -= 46 * dt; }); pops = pops.filter(p => p.t < .95);
        trail = trail.filter(p => now - p.t < 130);
        if(flash > 0) flash -= dt; if(shake > 0) shake = Math.max(0, shake - dt * 60);

        g.save();
        if(shake > 0) g.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
        drawBg(now / 1000);
        halves.forEach(h => { g.save(); g.translate(h.x, h.y); g.rotate(h.rot); drawFruit(h.f, h.r, h); g.restore(); });
        items.forEach(it => { g.save(); g.translate(it.x, it.y); g.rotate(it.rot);
          if(it.bomb) drawBomb(it.r, now / 1000); else drawFruit(it.f, it.r, null); g.restore(); });
        parts.forEach(p => { if(p.stain) return; g.globalAlpha = Math.max(0, 1 - p.t / p.life);
          g.fillStyle = p.color; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.29); g.fill(); });
        g.globalAlpha = 1;
        // 刀光
        if(trail.length > 1){ g.lineCap = "round"; g.lineJoin = "round";
          for(let pass = 0; pass < 3; pass++){ g.beginPath();
            trail.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y));
            g.strokeStyle = ["rgba(127,208,255,.28)", "rgba(191,233,255,.55)", "rgba(255,255,255,.95)"][pass];
            g.lineWidth = [13, 7, 2.6][pass]; g.stroke(); } }
        pops.forEach(p => { g.globalAlpha = Math.max(0, 1 - p.t / .95);
          g.font = `bold ${p.big ? 25 : 19}px sans-serif`; g.textAlign = "center";
          g.lineWidth = 4; g.strokeStyle = "rgba(40,16,30,.75)"; g.strokeText(p.txt, p.x, p.y);
          g.fillStyle = p.color; g.fillText(p.txt, p.x, p.y); });
        g.globalAlpha = 1;
        if(flash > 0){ g.fillStyle = `rgba(255,70,80,${Math.min(.4, flash)})`; g.fillRect(0, 0, W, H); }
        g.restore();
        raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);

      async function finish(){
        if(ended) return; ended = true; cancelAnimationFrame(raf);
        const coins = Math.floor(score / 20), foe = K.foeBest(ctx, s), p = ctx.partner();
        let rec = false; try{ rec = await K.saveBest(ctx, "fruit", score); await K.giveCoins(ctx, coins, "fruit"); }catch(e){ console.error(e); }
        if(rec && score > 0 && p) ctx.notifyPartner(`${ctx.me.name} 在「喵喵切水果」切到 ${score} 分，新紀錄！${foe != null && score > foe ? "比你還高喔 😼" : ""}`);
        if(!alive) return;
        const end = document.createElement("div"); end.className = "m3End";
        end.innerHTML = `<div class="m3EndBox">${Pix.sprite(ctx.me.cat || "orange", rec ? "love" : "happy")}
          <h3>${rec ? "🎉 新紀錄！" : "切完啦！"}</h3><div class="m3Big2">${score} 分</div>
          <div class="k">切了 ${sliced} 顆水果・最高 ${bestCombo} 連切</div>
          ${foe != null ? `<div class="k">${esc(p.name)} 的最高分：${foe} 分</div>` : ""}
          ${coins ? `<div class="k">得到 ${coins} 個貓幣 🪙</div>` : ""}
          <button class="btn" id="fnAgain">再切一次</button><button class="btn sub" id="fnLob">回到大廳</button></div>`;
        wrap.appendChild(end);
        end.querySelector("#fnAgain").addEventListener("click", () => { playing = false; start(); });
        end.querySelector("#fnLob").addEventListener("click", () => { playing = false; lobby(); });
      }
      stopFn = () => { ended = true; cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
    }
    self._stop = () => { alive = false; stopFn(); };
    self._u = ctx.onState("fruit", st => { s = st; lobby(); });
    (async () => { const cur = await ctx.getState("fruit").catch(() => null); s = cur ? cur.state : null; lobby(); })();
    };
    // 🔒 密碼鎖：每次進入都要輸入正確密碼才載入（不記住解鎖，同喵喵深淵）
    el.innerHTML = `<div class="dgWrap"><div class="dgLock">
      <div class="dgLockIcon">🍉</div><h3>🔒 喵喵切水果</h3>
      <p>這個遊戲還在準備中，輸入密碼才能進去查看</p>
      <input id="fnPw" type="password" placeholder="輸入密碼" autocomplete="off">
      <div class="err" id="fnPwErr"></div><button id="fnPwGo">開始切 🔪</button></div></div>`;
    const tryPw = async () => { const v = el.querySelector("#fnPw").value;
      if(await sha256(v) === LOCK_HASH){ try{ ctx.SFX.select(); }catch(e){} boot(); }
      else { el.querySelector("#fnPwErr").textContent = "密碼不對喔 🐾"; try{ ctx.SFX.tap(); }catch(e){} } };
    el.querySelector("#fnPwGo").addEventListener("click", tryPw);
    el.querySelector("#fnPw").addEventListener("keydown", e=>{ if(e.key==="Enter") tryPw(); });
  },
  unmount(){ document.body.classList.remove("fnOn"); if(this._u) this._u(); if(this._stop) this._stop(); },
});
if(window.GameArt) window.GameArt.fruit = () => `<span class="gaL" style="left:6%;bottom:4%;width:52%">${fruitSVG(FRUITS[0],64)}</span><span class="gaL" style="right:4%;top:8%;width:40%">${fruitSVG(FRUITS[1],64)}</span><span class="gaL" style="right:10%;bottom:6%;width:34%">${fruitSVG(FRUITS[6],64)}</span>`;
})();
