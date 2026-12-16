// 遊戲：喵喵擠粉刺（原創 3D 素材與玩法實作）
// 3D 臉部近距離擠粉刺：設定客人→熱毛巾蒸敷→五種工具清除→化妝水面膜保養→結算。
// 密碼鎖：沿用未公開遊戲同一組密碼（只存 SHA-256 雜湊，每次進入都要輸入、不記住解鎖），公開前不要移除。
(function(){
"use strict";
const LOCK_HASH = "c8b0fda2d0faa53fdd94731aeb3551530e0d8b21915712b2c71f8a0a23f0bd06";
const sha256 = async s => { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); };
const ICON = () => `<svg viewBox="0 0 64 64" width="64" height="64" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="32" cy="32" rx="24" ry="28" fill="#f6c9a0" stroke="#d99a68" stroke-width="3"/>
  <path d="M8 28q2-24 24-24t24 24q-8-12-24-12T8 28Z" fill="#4a3428"/>
  <path d="M17 34q4 3 8 0M39 34q4 3 8 0" stroke="#6b4a35" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path d="M32 30q-5 10-2 14q3 3 7 1" stroke="#d99a68" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="28" cy="42" r="2.2" fill="#4a2c1c"/><circle cx="35" cy="45" r="1.8" fill="#4a2c1c"/><circle cx="31" cy="39" r="1.5" fill="#fff3d6"/>
  <g transform="rotate(35 50 46)"><rect x="47" y="34" width="5" height="22" rx="2.5" fill="#9fb6c9"/><circle cx="49.5" cy="33" r="5" fill="none" stroke="#7d99ae" stroke-width="3"/></g>
  <path d="M24 55q8 4 16 0" stroke="#c96f6f" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
const GUESTS = [
  { id:"boss", name:"部長", skin:0xe8b088, hair:0x3a3a42, nose:1.12, lip:0xb96a5e, desc:"鼻頭粉刺特別多" },
  { id:"new", name:"新人", skin:0xf6c9a0, hair:0x2c211c, nose:.94, lip:0xd98a7a, desc:"皮膚嫩，輕一點" },
  { id:"senpai", name:"學姊", skin:0xf8d2ae, hair:0x5b3423, nose:.9, lip:0xe0707f, desc:"白頭粉刺比較多" },
  { id:"exec", name:"專務", skin:0xd99e73, hair:0x777777, nose:1.05, lip:0xa85f52, desc:"粉刺又長又頑固" },
];
const TOOLS = [
  { id:"stick", icon:"🥄", name:"粉刺棒", hint:"長壓拖動，圓圈在手指上方，一次擠好幾根" },
  { id:"wipe", icon:"🧻", name:"濕紙巾", hint:"長壓拖動，濕紙巾在手指上方，一次擦掉好幾根" },
  { id:"patch", icon:"🩹", name:"粉刺貼", hint:"長壓拖到想貼的位置，粉刺貼在手指上方貼上" },
  { id:"scraper", icon:"🔪", name:"刮板", hint:"長壓拖動，刮板在手指上方，一次鏟起好幾根" },
  { id:"vacuum", icon:"🌀", name:"吸引器", hint:"長壓拖動，吸引器在手指上方，一次吸好幾根" },
];

App.registerGame({
  id:"nose", added:"2026-12-16", solo:true,
  name:"喵喵擠粉刺",
  desc:"3D 近距離擠粉刺，五種工具慢慢清乾淨！",
  icon:ICON,
  mount(el, ctx){
    document.body.classList.add("nsOn");
    const self = this;
    let alive = true, stopFn = () => {};
    const boot = () => {
    const { esc, SFX } = ctx, K = window.MiniKit;
    let s = null, phase = "lobby";
    let opt = { guest:0, amount:160, white:.35, cheeks:true };
    let AC = null, NB = null;
    const audio = () => { try{ if(!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      if(AC.state === "suspended") AC.resume(); }catch(e){} return AC; };
    const noiseBuf = () => { const ac = audio(); if(!ac) return null;
      if(!NB){ NB = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate);
        const d = NB.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; } return NB; };
    const snd = (kind, prog) => { prog = prog||0; const ac = audio(); if(!ac) return; const t = ac.currentTime;
      const tone=(type,f0,f1,dur,vol,delay)=>{ const o=ac.createOscillator(),g=ac.createGain();
        o.type=type; o.frequency.setValueAtTime(f0,t+(delay||0));
        o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+(delay||0)+dur);
        g.gain.setValueAtTime(0,t+(delay||0)); g.gain.linearRampToValueAtTime(vol,t+(delay||0)+.015);
        g.gain.exponentialRampToValueAtTime(.001,t+(delay||0)+dur);
        o.connect(g).connect(ac.destination); o.start(t+(delay||0)); o.stop(t+(delay||0)+dur+.03); };
      const hiss=(f0,f1,dur,vol)=>{ const b=noiseBuf(); if(!b) return; const src=ac.createBufferSource(); src.buffer=b;
        const bp=ac.createBiquadFilter(); bp.type="bandpass"; bp.Q.value=1.1;
        bp.frequency.setValueAtTime(f0,t); bp.frequency.exponentialRampToValueAtTime(f1,t+dur);
        const g=ac.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+dur*.3);
        g.gain.exponentialRampToValueAtTime(.001,t+dur); src.connect(bp).connect(g).connect(ac.destination);
        src.start(t); src.stop(t+dur+.03); };
      if(kind==="pop"){ tone("sine",520,180,.16,.35); hiss(2400,700,.12,.18); }
      else if(kind==="squeeze") hiss(500+prog*650,1200+prog*850,.25,.07+prog*.04);
      else if(kind==="scrape") hiss(1500+prog*500,750,.18,.09);
      else if(kind==="wipe") hiss(1800,900,.2,.10);
      else if(kind==="peel"){ hiss(900,2600,.45,.16); tone("triangle",700,1200,.3,.05); }
      else if(kind==="vac") hiss(300+prog*450,900+prog*650,.4,.12);
      else if(kind==="break") tone("square",900,300,.12,.12);
      else if(kind==="steam") hiss(4000,2500,.8,.06);
      else if(kind==="done"){ tone("triangle",659,659,.16,.14); tone("triangle",880,880,.22,.14,.14); }
    };
    const myCat = face => ctx.hatSprite ? ctx.hatSprite(ctx.me.cat||"orange", face||"happy", ctx.me.uid)
      : Pix.sprite(ctx.me.cat||"orange", face||"happy");

    function lobby(){
      if(!alive) return; phase = "lobby";
      el.innerHTML = `<div class="box skLobby nsLobby">
        <div class="ckHero">${ICON()}</div>
        <p class="skIntro">客人躺好了，鼻子交給你 👃<br>
        <b>熱毛巾</b>蒸敷後，用粉刺棒、刮板、吸引器等<br>
        <b>五種工具</b>把粉刺一根一根清出來<br>
        清完再敷<b>化妝水面膜</b>保養，看前後對照！</p>
        ${K.bestRows(ctx, s, v => `${v} 根`)}
        <button class="btn" id="nsGo">👃 開始接待客人</button>
        <div class="k" style="text-align:center">每擠出 10 根得 1 個貓幣 🪙・全部清完再 +20</div></div>`;
      el.querySelector("#nsGo").addEventListener("click", () => { audio(); SFX.tap(); setup(); });
    }
    function setup(){
      phase = "setup";
      const seg = (key, items) => `<div class="nsSeg" data-k="${key}">${items.map(it =>
        `<button data-v="${it.v}" class="${String(opt[key])===String(it.v)?"on":""}">${it.t}</button>`).join("")}</div>`;
      el.innerHTML = `<div class="box skLobby nsLobby">
        <h3 style="text-align:center;margin:2px 0">設定客人</h3>
        <div class="nsLbl">客人</div>
        <div class="nsGuests">${GUESTS.map((g,i)=>`<button data-g="${i}" class="${opt.guest===i?"on":""}">
          <span class="nsFace" style="background:#${g.skin.toString(16).padStart(6,"0")}"><i style="background:#${g.hair.toString(16).padStart(6,"0")}"></i><b>👃</b></span>
          ${g.name}<small>${g.desc}</small></button>`).join("")}</div>
        <div class="nsLbl">粉刺量</div>
        ${seg("amount",[{v:80,t:"少一點・約80根"},{v:160,t:"普通・約160根"},{v:280,t:"大量・約280根"}])}
        <div class="nsLbl">白頭粉刺</div>
        ${seg("white",[{v:0,t:"沒有"},{v:.35,t:"普通"},{v:.7,t:"很多"}])}
        <div class="nsLbl">鼻子以外（臉頰）</div>
        ${seg("cheeks",[{v:true,t:"有"},{v:false,t:"沒有"}])}
        <button class="btn" id="nsStart">就這樣開始</button>
        <button class="btn sub" id="nsBack">回大廳</button></div>`;
      el.querySelectorAll("[data-g]").forEach(b => b.addEventListener("click", () => { opt.guest=+b.dataset.g; SFX.tap(); setup(); }));
      el.querySelectorAll(".nsSeg").forEach(row => row.querySelectorAll("button").forEach(b =>
        b.addEventListener("click", () => { const k=row.dataset.k; let v=b.dataset.v;
          opt[k] = k==="cheeks" ? v==="true" : +v; SFX.tap(); setup(); })));
      el.querySelector("#nsBack").addEventListener("click", lobby);
      el.querySelector("#nsStart").addEventListener("click", () => { audio(); SFX.tap(); startGame(); });
    }

    async function startGame(){
      phase = "towel";
      const guest = GUESTS[opt.guest];
      el.innerHTML = `<div class="box nsBox">
        <div class="m3Hud"><div><span>剩下（根）</span><b id="nsLeft">-</b></div>
        <div><span>已擠出</span><b id="nsOut">0</b></div>
        <div class="m3T"><span>最長</span><b id="nsLong">0.0mm</b></div></div>
        <div class="nsWrap" id="nsWrap"><div class="nsLoading">3D 載入中…👃</div></div>
        <div class="nsTools" id="nsTools"></div>
        <div class="k" id="nsHint" style="text-align:center;margin-top:6px">熱毛巾蒸敷中…</div>
        <div class="nsBar"><button class="btn sub" id="nsRotate">🔄 轉動臉</button>
        <button class="btn sub" id="nsClean" style="display:none">🧹 清理杯子</button>
        <button class="btn" id="nsCare">去保養 →</button></div></div>`;
      const wrap = el.querySelector("#nsWrap"), hint = el.querySelector("#nsHint");
      let THREE;
      try{ THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"); }
      catch(e){ wrap.innerHTML = `<div class="nsLoading">3D 載入失敗，檢查網路後再進來一次 🐾</div>`; return; }
      if(!alive) return;

      const renderer = new THREE.WebGLRenderer({ antialias:true, preserveDrawingBuffer:true });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio||1));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      wrap.innerHTML = ""; wrap.appendChild(renderer.domElement);
      const scene = new THREE.Scene(); scene.background = new THREE.Color(0xf7e8dc);
      const camera = new THREE.PerspectiveCamera(36, 1, .1, 100);
      let camZ = 8.4; camera.position.set(0,.15,camZ);
      scene.add(new THREE.HemisphereLight(0xfff4e6, 0xc9a184, 1.15));
      const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3,4,6); scene.add(key);
      const fill = new THREE.DirectionalLight(0xffe0cc, .55); fill.position.set(-4,1,5); scene.add(fill);
      const face = new THREE.Group(); scene.add(face);
      const skinMat = new THREE.MeshStandardMaterial({ color:guest.skin, roughness:.58, metalness:0 });
      const skinDark = new THREE.MeshStandardMaterial({ color:new THREE.Color(guest.skin).multiplyScalar(.88), roughness:.65 });
      const hairMat = new THREE.MeshStandardMaterial({ color:guest.hair, roughness:.85 });
      const sph = (mat,x,y,z,sx,sy,sz,parent) => { const m=new THREE.Mesh(new THREE.SphereGeometry(1,28,20),mat);
        m.position.set(x,y,z); m.scale.set(sx,sy,sz); (parent||face).add(m); return m; };
      sph(skinMat,0,0,0,2.05,2.55,1.9);
      sph(skinMat,-1.18,-.72,1.18,.78,.62,.42); sph(skinMat,1.18,-.72,1.18,.78,.62,.42); // 臉頰
      sph(skinMat,-2.02,.1,.1,.26,.46,.32); sph(skinMat,2.02,.1,.1,.26,.46,.32); // 耳朵
      sph(hairMat,0,1.05,-.55,2.14,2.0,1.95); // 頭髮（只露上緣與兩側）
      const browMat = new THREE.MeshStandardMaterial({ color:guest.hair, roughness:.8 });
      [-1,1].forEach(sd => {
        const brow = new THREE.Mesh(new THREE.CapsuleGeometry(.045,.44,4,10), browMat);
        brow.position.set(sd*.76,1.16,1.66); brow.rotation.z = Math.PI/2 - sd*.12; brow.rotation.y = -sd*.28; face.add(brow);
        sph(skinDark,sd*.76,.74,1.66,.3,.14,.12); // 眼皮
        const lash = new THREE.Mesh(new THREE.TorusGeometry(.27,.024,8,28,Math.PI), browMat);
        lash.position.set(sd*.76,.72,1.8); lash.rotation.z = Math.PI; lash.rotation.y = -sd*.24; face.add(lash);
      });
      const NS = guest.nose;
      const bridge = sph(skinMat,0,.12,1.8,.3*NS,.72,.34); bridge.rotation.x=.12;
      sph(skinMat,0,-.58,2.06,.52*NS,.47,.52); // 鼻頭
      sph(skinMat,-.5*NS,-.8,1.88,.27,.24,.3); sph(skinMat,.5*NS,-.8,1.88,.27,.24,.3); // 鼻翼
      const nostrilMat = new THREE.MeshStandardMaterial({ color:0x4a2a20, roughness:.9 });
      sph(nostrilMat,-.26*NS,-.94,2.08,.13,.08,.08); sph(nostrilMat,.26*NS,-.94,2.08,.13,.08,.08);
      const lipMat = new THREE.MeshStandardMaterial({ color:guest.lip, roughness:.45 });
      sph(lipMat,0,-1.56,1.58,.38,.11,.16); sph(lipMat,0,-1.69,1.55,.32,.1,.14);
      const mouthLine = new THREE.Mesh(new THREE.TorusGeometry(.36,.018,8,28,Math.PI),
        new THREE.MeshStandardMaterial({ color:0x7a4038, roughness:.7 }));
      mouthLine.position.set(0,-1.6,1.74); mouthLine.rotation.z=Math.PI; mouthLine.scale.y=.4; face.add(mouthLine);

      const pores = [];
      const poreGroup = new THREE.Group(); face.add(poreGroup);
      const darkMat = new THREE.MeshStandardMaterial({ color:0x5a3a26, roughness:.85 });
      const whiteMat = new THREE.MeshStandardMaterial({ color:0xfff1cf, roughness:.5 });
      const wormMat = new THREE.MeshStandardMaterial({ color:0xf3dfae, roughness:.45 });
      const hitMat = new THREE.MeshBasicMaterial({ visible:false });
      const redMatBase = new THREE.MeshBasicMaterial({ color:0xe85d5d, transparent:true, opacity:0, depthWrite:false });
      function addPore(pos, normal){
        const white = Math.random() < opt.white;
        const lenMm = +(1.6 + Math.random()*Math.random()*6.4).toFixed(1);
        const r = .008 + Math.random()*.011;
        const dot = white
          ? new THREE.Mesh(new THREE.SphereGeometry(r*1.25,12,10), whiteMat)
          : new THREE.Mesh(new THREE.CircleGeometry(r,14), darkMat);
        dot.position.copy(pos).addScaledVector(normal,.012);
        dot.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1), normal);
        poreGroup.add(dot);
        const red = new THREE.Mesh(new THREE.CircleGeometry(r*4.2,18), redMatBase.clone());
        red.position.copy(pos).addScaledVector(normal,.008);
        red.quaternion.copy(dot.quaternion); poreGroup.add(red);
        const worm = new THREE.Group();
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.021,.03,1,10), wormMat);
        shaft.position.y=.5; worm.add(shaft);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(.034,12,10), white?whiteMat:darkMat);
        tip.position.y=1; worm.add(tip);
        worm.position.copy(pos).addScaledVector(normal,.02);
        worm.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), normal);
        worm.scale.set(1,.001,1); worm.visible=false; poreGroup.add(worm);
        const hit = new THREE.Mesh(new THREE.SphereGeometry(.13,8,6), hitMat);
        hit.position.copy(pos).addScaledVector(normal,.06); poreGroup.add(hit);
        const p = { pos:pos.clone(), normal:normal.clone(), white, lenMm, state:"in",
          progress:0, dot, red, worm, hit, redness:0 };
        hit.userData.pore = p; pores.push(p);
      }
      const noseC = new THREE.Vector3(0,-.58,2.06), noseR = new THREE.Vector3(.52*NS,.47,.52);
      let guard = 0;
      const noseCount = Math.round(opt.amount * (opt.cheeks ? .68 : .88));
      while(pores.length < noseCount && guard++ < noseCount*30){
        const d = new THREE.Vector3((Math.random()*2-1)*.95,(Math.random()*2-1)*.9,.45+Math.random()*.8).normalize();
        const pos = new THREE.Vector3(noseC.x+d.x*noseR.x, noseC.y+d.y*noseR.y, noseC.z+d.z*noseR.z);
        if(pos.y < -1.0) continue;
        const n = new THREE.Vector3(d.x/noseR.x, d.y/noseR.y, d.z/noseR.z).normalize();
        if(pores.some(q => q.pos.distanceToSquared(pos) < .0045)) continue;
        addPore(pos,n);
      }
      for(let i=0;i<Math.round(opt.amount*.12);i++){
        const y=-.15+Math.random()*.95, x=(Math.random()-.5)*.42*NS;
        addPore(new THREE.Vector3(x,y,2.12-Math.abs(x)*.5), new THREE.Vector3(x*.6,.15,1).normalize());
      }
      if(opt.cheeks) for(let i=0;i<Math.round(opt.amount*.22);i++){
        const sd = i%2?1:-1, x=sd*(.95+Math.random()*.85), y=-.45-Math.random()*.75;
        addPore(new THREE.Vector3(x,y,1.78-Math.abs(x)*.28), new THREE.Vector3(sd*.45,0,1).normalize());
      }
      const total = pores.length;

      const toolG = new THREE.Group(); toolG.visible=false; scene.add(toolG);
      const metal = new THREE.MeshStandardMaterial({ color:0xb9c9d6, roughness:.3, metalness:.75 });
      function buildTool(id){
        while(toolG.children.length) toolG.remove(toolG.children[0]);
        const add=(geo,mat,x,y,z,rx,ry,rz)=>{ const m=new THREE.Mesh(geo,mat);
          m.position.set(x||0,y||0,z||0); m.rotation.set(rx||0,ry||0,rz||0); toolG.add(m); return m; };
        if(id==="stick"){
          add(new THREE.TorusGeometry(.11,.018,10,28), metal, 0,0,0);
          add(new THREE.CylinderGeometry(.025,.025,.85,10), metal, .3,.42,-.12, 0,0,-.65);
        }else if(id==="wipe"){
          add(new THREE.SphereGeometry(.3,20,14),
            new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9}), 0,0,.02).scale.set(1.25,.8,.35);
        }else if(id==="patch"){
          add(new THREE.CircleGeometry(.34,28),
            new THREE.MeshStandardMaterial({color:0xf3e3cf,roughness:.85,side:THREE.DoubleSide}), 0,0,0);
        }else if(id==="scraper"){
          add(new THREE.BoxGeometry(.5,.34,.03), metal, 0,.05,0, -.5,0,0);
          add(new THREE.CylinderGeometry(.03,.03,.6,10), metal, 0,.48,-.18, .5,0,0);
        }else if(id==="vacuum"){
          add(new THREE.CylinderGeometry(.13,.17,.28,20),
            new THREE.MeshStandardMaterial({color:0xdff2f5,roughness:.2,transparent:true,opacity:.75}), 0,.18,0);
          add(new THREE.CylinderGeometry(.05,.05,.55,12),
            new THREE.MeshStandardMaterial({color:0x7fb6c9,roughness:.4}), 0,.58,-.05, .25,0,0);
        }
      }

      let tool = "stick", rotateMode = false, extracted = 0, broken = 0, longest = 0,
          cup = 0, patches = 3, patchBusy = null, patchAim = null, startedAt = Date.now(), careDone = false,
          beforeImg = "", finished = false;
      const hud = () => {
        const left = pores.filter(p=>p.state==="in"||p.state==="out").length;
        const a=el.querySelector("#nsLeft"),b=el.querySelector("#nsOut"),c=el.querySelector("#nsLong");
        if(a)a.textContent=left; if(b)b.textContent=extracted; if(c)c.textContent=longest.toFixed(1)+"mm";
        const cl=el.querySelector("#nsClean"); if(cl) cl.style.display = cup>=5 ? "" : "none";
      };
      const toolsEl = el.querySelector("#nsTools");
      toolsEl.innerHTML = TOOLS.map(t=>`<button data-t="${t.id}" class="${t.id===tool?"on":""}"><span>${t.icon}</span>${t.name}${t.id==="patch"?`<small id="nsPatchN">×${patches}</small>`:""}</button>`).join("");
      toolsEl.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{
        tool=b.dataset.t; rotateMode=false; el.querySelector("#nsRotate").classList.remove("on");
        toolsEl.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));
        buildTool(tool); hint.textContent = TOOLS.find(t=>t.id===tool).hint; SFX.tap();
      }));
      buildTool(tool);
      el.querySelector("#nsRotate").addEventListener("click", e=>{
        rotateMode=!rotateMode; e.currentTarget.classList.toggle("on",rotateMode);
        hint.textContent = rotateMode ? "拖曳轉動臉，兩指縮放" : TOOLS.find(t=>t.id===tool).hint; SFX.tap();
      });
      el.querySelector("#nsClean").addEventListener("click",()=>{ cup=0; hud(); snd("wipe");
        hint.textContent="杯子清乾淨了，繼續吸！"; });

      function popOut(p, via){
        p.state="out"; p.progress=1; p.worm.visible=true;
        p.worm.scale.y = .12 + p.lenMm*.045;
        p.worm.rotation.z = (Math.random()-.5)*.7;
        p.dot.visible=false; snd("pop");
        if(navigator.vibrate) try{navigator.vibrate(18);}catch(e){}
        hint.textContent = via==="patch" ? "撕下來了！看看黏到幾根" :
          `擠出來了！${p.lenMm.toFixed(1)}mm，用濕紙巾擦掉它`;
        if(via==="vacuum"){ p.state="done"; p.worm.visible=false; extracted++;
          longest=Math.max(longest,p.lenMm); cup++;
          hint.textContent = cup>=5 ? "吸引器杯子滿了，先清理杯子！" : `吸出來了！${p.lenMm.toFixed(1)}mm`; }
        if(via==="scraper"){ // 刮板直接鏟起清掉，不用再用濕紙巾擦
          p.state="done"; p.worm.visible=false; extracted++;
          longest=Math.max(longest,p.lenMm);
          hint.textContent=`鏟起來了！${p.lenMm.toFixed(1)}mm，繼續拖動鏟其他粉刺`; }
        hud();
      }
      function breakPore(p){
        p.state="broken"; broken++; p.worm.visible=false; p.dot.visible=false;
        p.redness=Math.min(1,p.redness+.5); snd("break");
        hint.textContent="哎呀，中途斷掉了…換一根吧"; hud();
      }
      function wipePore(p){
        p.state="done"; p.worm.visible=false; extracted++;
        longest=Math.max(longest,p.lenMm); snd("wipe"); hud();
      }

      const towel = document.createElement("div"); towel.className="nsTowel";
      towel.innerHTML=`<div class="nsSteam">♨️ ♨️ ♨️</div><div class="nsTowelCloth">熱毛巾蒸敷中…</div>
        <div class="nsProg"><i id="nsTowelBar"></i></div><button class="btn" id="nsTowelBtn" disabled>蒸敷中…</button>`;
      wrap.appendChild(towel); snd("steam");
      let towelP=0;
      const towelIv=setInterval(()=>{ towelP=Math.min(100,towelP+4);
        const bar=towel.querySelector("#nsTowelBar"); if(bar)bar.style.width=towelP+"%";
        if(towelP>=100){ clearInterval(towelIv);
          const b=towel.querySelector("#nsTowelBtn"); b.disabled=false; b.textContent="拿掉毛巾";
          towel.querySelector(".nsTowelCloth").textContent="毛孔打開了！"; snd("done"); } },90);
      towel.querySelector("#nsTowelBtn").addEventListener("click",()=>{
        towel.remove(); phase="play"; startedAt=Date.now();
        renderer.render(scene,camera); beforeImg=renderer.domElement.toDataURL("image/jpeg",.7);
        hint.textContent="手指滑動轉動臉、兩指放大；選工具開始擠！"; SFX.tap(); hud();
      });

      const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
      const pointers = new Map();
      let active=new Set(), dragStart=null, lastPt=null, lastAim=null, pinchD=0, holding=false, holdT=0, holdSndT=0, moved=0;
      const cv = renderer.domElement;
      cv.style.touchAction="none"; cv.style.webkitTouchCallout="none"; cv.style.userSelect="none";
      cv.addEventListener("contextmenu",e=>e.preventDefault());
      // 所有工具瞄準點都在手指上方，長壓時工具與擠出的粉刺不會被手指擋住
      const TOOL_OFFSET_Y = 104;
      const aimPoint = e => ({ x:e.clientX, y:e.clientY-TOOL_OFFSET_Y });
      function setPtr(e){ const r=cv.getBoundingClientRect(), a=aimPoint(e);
        ptr.x=((a.x-r.left)/r.width)*2-1; ptr.y=-((a.y-r.top)/r.height)*2+1; return {r,a}; }
      function pick(e){
        const {r,a}=setPtr(e);
        ray.setFromCamera(ptr,camera);
        const hits=ray.intersectObjects(pores.filter(p=>p.state==="in"||p.state==="out").map(p=>p.hit),false);
        const want = tool==="wipe" ? "out" : "in";
        const pref = hits.find(x=>x.object.userData.pore.state===want);
        if(pref) return pref.object.userData.pore;
        // 長壓吸附：工具附近的粉刺自動對準，不用手指正壓在粉刺上
        let best=null,bestD=82;
        pores.forEach(p=>{ if(p.state!==want)return;
          const w=face.localToWorld(p.pos.clone()).project(camera);
          if(w.z>1)return;
          const sx=r.left+(w.x+1)/2*r.width, sy=r.top+(1-w.y)/2*r.height;
          const d=Math.hypot(sx-a.x,sy-a.y);
          if(d<bestD){bestD=d;best=p;} });
        return best;
      }
      // 長壓拖動：瞄準圈內最近的幾根一起處理，不固定鎖在單一一根
      const TOOL_RADIUS={stick:62,wipe:82,scraper:88,vacuum:72};
      function pickMany(e){
        const {r,a}=setPtr(e), want=tool==="wipe"?"out":"in", radius=TOOL_RADIUS[tool]||64, found=[];
        pores.forEach(p=>{ if(p.state!==want)return;
          const w=face.localToWorld(p.pos.clone()).project(camera);
          if(w.z>1)return;
          const sx=r.left+(w.x+1)/2*r.width, sy=r.top+(1-w.y)/2*r.height;
          const d=Math.hypot(sx-a.x,sy-a.y);
          if(d<=radius) found.push({p,d}); });
        return found.sort((x,y)=>x.d-y.d).slice(0,tool==="scraper"?8:6).map(x=>x.p);
      }
      function facePoint(e){
        setPtr(e);
        ray.setFromCamera(ptr,camera);
        const hits=ray.intersectObject(face,true);
        return hits.length?hits[0]:null;
      }
      function placeToolAtPore(p){
        if(!p)return;
        const wp=face.localToWorld(p.pos.clone());
        const n=p.normal.clone().transformDirection(face.matrixWorld);
        toolG.visible=true;
        toolG.position.copy(wp).addScaledVector(n,.16);
        toolG.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),n);
      }
      function moveTool(e){
        if(rotateMode||phase!=="play"){ toolG.visible=false; return; }
        const h=facePoint(e);
        if(!h){ toolG.visible=false; return; }
        toolG.visible=true;
        const n=h.face?h.face.normal.clone().transformDirection(h.object.matrixWorld):new THREE.Vector3(0,0,1);
        toolG.position.copy(h.point).addScaledVector(n,.16);
        toolG.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),n);
      }
      // 像刮板一樣：長壓拖過去，沿路圈內的粉刺一起被帶出來，不用停在原地等
      function applyProgress(targets, amount){
        let popped=0;
        targets.forEach(p=>{
          if(p.state!=="in")return;
          p.progress=Math.min(1,p.progress+amount);
          p.redness=Math.min(1,p.redness+amount*.45);
          p.worm.visible=p.progress>.02;
          p.worm.scale.y=Math.max(.01,p.progress*(.12+p.lenMm*.045));
          if(p.progress>=1){
            if(tool==="vacuum"&&cup>=5){ p.progress=.99; return; }
            popOut(p,tool); popped++;
          }
        });
        if(popped>1) hint.textContent=tool==="vacuum"
          ? `一次吸出 ${popped} 根！繼續拖動吸其他粉刺`
          : tool==="scraper" ? `一次鏟起 ${popped} 根！繼續拖動鏟其他粉刺`
          : `一次擠出 ${popped} 根！繼續拖動清其他粉刺，用濕紙巾擦掉`;
        else if(popped===1&&tool==="scraper") hint.textContent="鏟起來了！繼續拖動鏟其他粉刺";
        else if(popped===1&&tool!=="vacuum") hint.textContent="擠出來了！繼續拖動清其他粉刺，或用濕紙巾擦掉";
        return popped;
      }
      cv.addEventListener("pointerdown",e=>{
        if(phase!=="play")return; e.preventDefault(); audio();
        try{cv.setPointerCapture(e.pointerId);}catch(err){}
        pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
        if(pointers.size===2){ const a=[...pointers.values()];
          pinchD=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y); active.clear(); holding=false; patchAim=null; lastAim=null; return; }
        dragStart={x:e.clientX,y:e.clientY}; lastPt={x:e.clientX,y:e.clientY}; moved=0; holdT=0; holdSndT=0;
        moveTool(e);
        if(rotateMode) return;
        const p=pick(e);
        if(tool==="patch"){
          if(patches<=0){ hint.textContent="粉刺貼用完了"; return; }
          if(patchBusy){ hint.textContent="等這張撕下來再貼"; return; }
          const h=facePoint(e); if(!h){ hint.textContent="把手指放在想貼的位置下方長壓，粉刺貼會在手指上方貼上"; return; }
          holding=true;
          patchAim={ local:face.worldToLocal(h.point.clone()), t:0 };
          hint.textContent="長壓中…粉刺貼在手指上方，別放開就會貼上"; return;
        }
        // 按下就開始長壓，可直接拖動掃過一片；圈內幾根同時處理，不固定在第一根
        holding=true; lastAim={clientX:e.clientX,clientY:e.clientY};
        const targets=pickMany(e); active=new Set(targets);
        const holdHint={ stick:"長壓拖動中…圓圈裡好幾根一起擠出來",
          wipe:"長壓拖動中…濕紙巾一次擦掉好幾根",
          scraper:"長壓拖動中…刮板沿路一次鏟起好幾根",
          vacuum:"長壓拖動中…吸引器一次吸好幾根" };
        if(holdHint[tool]) hint.textContent=holdHint[tool];
        if(tool==="wipe"&&targets.length){ targets.forEach(wipePore);
          if(targets.length>1) hint.textContent=`一次擦掉 ${targets.length} 根！繼續拖動擦其他粉刺`; }
        else if(tool==="vacuum"&&cup>=5) hint.textContent="杯子滿了，先按「清理杯子」";
        else if(targets.length) snd(tool==="vacuum"?"vac":tool==="scraper"?"scrape":"squeeze",Math.max(...targets.map(x=>x.progress)));
      });
      cv.addEventListener("pointermove",e=>{
        if(phase!=="play")return;
        if(pointers.has(e.pointerId)) pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
        if(pointers.size===2){ const a=[...pointers.values()];
          const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);
          if(pinchD) camZ=Math.max(4.2,Math.min(10.5,camZ*pinchD/Math.max(20,d)));
          pinchD=d; return; }
        if(holding) lastAim={clientX:e.clientX,clientY:e.clientY};
        moveTool(e);
        if(tool==="patch"&&patchAim&&holding){
          const h=facePoint(e); if(h) patchAim.local=face.worldToLocal(h.point.clone());
        }
        if(!dragStart||!lastPt)return;
        const dx=e.clientX-lastPt.x, dy=e.clientY-lastPt.y;
        moved+=Math.abs(dx)+Math.abs(dy); lastPt={x:e.clientX,y:e.clientY};
        if(rotateMode){
          face.rotation.y=Math.max(-.85,Math.min(.85,face.rotation.y+dx*.008));
          face.rotation.x=Math.max(-.5,Math.min(.55,face.rotation.x+dy*.006));
          return;
        }
        if(holding&&(tool==="stick"||tool==="scraper"||tool==="vacuum")&&!(tool==="vacuum"&&cup>=5)){
          const dist=Math.hypot(dx,dy);
          if(dist>0){
            const targets=pickMany(e); active=new Set(targets);
            const perPx={stick:.012,scraper:.03,vacuum:.014}[tool]||.012;
            if(targets.length) applyProgress(targets,dist*perPx);
          }
        }
        if(holding&&tool==="wipe"){
          const targets=pickMany(e); active=new Set(targets);
          if(targets.length){ targets.forEach(wipePore);
            hint.textContent=targets.length>1?`一次擦掉 ${targets.length} 根！繼續拖動擦其他粉刺`:"擦掉了！繼續拖動擦其他粉刺"; }
        }
      });
      const endPtr=e=>{
        pointers.delete(e.pointerId);
        if(patchAim){ patchAim=null; hint.textContent="要長壓一下，粉刺貼才會在手指上方貼上喔"; }
        active.clear(); holding=false; dragStart=null; lastPt=null; lastAim=null; toolG.scale.setScalar(1);
      };
      cv.addEventListener("pointerup",endPtr); cv.addEventListener("pointercancel",endPtr);
      cv.addEventListener("wheel",e=>{ e.preventDefault();
        camZ=Math.max(4.2,Math.min(10.5,camZ+e.deltaY*.004)); },{passive:false});

      el.querySelector("#nsCare").addEventListener("click",()=>{
        if((phase!=="play"&&phase!=="care")||finished)return;
        if(!careDone){ careDone=true; phase="care"; toolG.visible=false;
          hint.textContent="化妝水・面膜：拖動按壓白色氣泡讓面膜貼合";
          el.querySelector("#nsCare").textContent="看結果 →";
          const mask=document.createElement("div"); mask.className="nsMask"; mask.id="nsMask";
          let bubbles="";
          for(let i=0;i<26;i++) bubbles+=`<i style="left:${8+Math.random()*78}%;top:${6+Math.random()*80}%;width:${22+Math.random()*30}px;height:${22+Math.random()*30}px"></i>`;
          mask.innerHTML=`<div class="nsMaskFace"></div>${bubbles}<div class="nsMaskPct" id="nsMaskPct">貼合 0%</div>`;
          wrap.appendChild(mask); snd("wipe");
          let done=0; const totalB=26;
          const press=e=>{ const r=mask.getBoundingClientRect();
            mask.querySelectorAll("i:not(.off)").forEach(b=>{ const br=b.getBoundingClientRect();
              if(Math.hypot(br.left+br.width/2-e.clientX,br.top+br.height/2-e.clientY)<70){
                b.classList.add("off"); done++; } });
            const pct=Math.round(done/totalB*100);
            const pe=mask.querySelector("#nsMaskPct"); if(pe)pe.textContent=`貼合 ${pct}%`;
            if(pct>=100) snd("done"); };
          mask.addEventListener("pointerdown",press); mask.addEventListener("pointermove",e=>{ if(e.buttons)press(e); });
          return;
        }
        finish();
      });
      async function finish(){
        if(finished)return; finished=true; phase="result";
        const left=pores.filter(p=>p.state==="in"||p.state==="out").length;
        const coins=Math.floor(extracted/10)+(left===0?20:0);
        const secs=Math.round((Date.now()-startedAt)/1000);
        const mm=String(Math.floor(secs/60)), ss=String(secs%60).padStart(2,"0");
        let rec=false; const foe=K.foeBest(ctx,s), p=ctx.partner();
        try{ rec=await K.saveBest(ctx,"nose",extracted); await K.giveCoins(ctx,coins,"nose"); }catch(e){ console.error(e); }
        if(rec&&extracted>0&&p) ctx.notifyPartner(`${ctx.me.name} 在「喵喵擠粉刺」擠出 ${extracted} 根粉刺，新紀錄！${foe!=null&&extracted>foe?"比你還多喔 😼":""}`);
        if(!alive)return;
        renderer.render(scene,camera);
        const afterImg=renderer.domElement.toDataURL("image/jpeg",.7);
        const end=document.createElement("div"); end.className="m3End";
        end.innerHTML=`<div class="m3EndBox nsEnd">${myCat(rec?"love":"happy")}
          <h3>${rec?"🎉 新紀錄！":left===0?"全部清乾淨啦！":"保養完成 ✨"}</h3>
          <div class="nsCompare">
            <figure>${beforeImg?`<img src="${beforeImg}">`:""}<figcaption>之前</figcaption></figure>
            <figure><img src="${afterImg}"><figcaption>之後</figcaption></figure></div>
          <div class="nsStats">
            <div><b>${extracted}</b><span>擠出（根）</span></div>
            <div><b>${longest.toFixed(1)}mm</b><span>最長</span></div>
            <div><b>${broken}</b><span>中途斷掉</span></div>
            <div><b>${left}／${total}</b><span>剩下</span></div>
            <div><b>${mm}:${ss}</b><span>花費時間</span></div>
            <div><b>${guest.name}</b><span>客人</span></div></div>
          <div class="k">熱毛巾「充分」・保養「化妝水・面膜」</div>
          ${foe!=null?`<div class="k">${esc(p.name)} 的紀錄：${foe} 根</div>`:""}
          ${coins?`<div class="k">得到 ${coins} 個貓幣 🪙</div>`:""}
          <button class="btn" id="nsAgain">再接待一位</button><button class="btn sub" id="nsLob">回到大廳</button></div>`;
        wrap.appendChild(end); snd("done");
        end.querySelector("#nsAgain").addEventListener("click",()=>{ stopFn(); setup(); });
        end.querySelector("#nsLob").addEventListener("click",()=>{ stopFn(); lobby(); });
      }

      const resize=()=>{ const r=wrap.getBoundingClientRect();
        const W=Math.max(300,r.width), H=Math.max(430,Math.min(580,window.innerHeight*.62));
        renderer.setSize(W,H); camera.aspect=W/H; camera.updateProjectionMatrix(); };
      resize(); window.addEventListener("resize",resize);
      let raf=0,last=performance.now();
      const tick=now=>{
        if(!alive)return;
        const dt=Math.min(.12,(now-last)/1000); last=now;
        camera.position.z+=(camZ-camera.position.z)*Math.min(1,dt*8);
        camera.lookAt(0,-.25,1.2);
        face.position.y=Math.sin(now*.0007)*.025;
        if(holding&&patchAim&&phase==="play"){
          patchAim.t+=dt; holdSndT+=dt;
          if(holdSndT>=.3){ holdSndT=0; snd("wipe"); }
          toolG.scale.setScalar(1-Math.min(1,patchAim.t/.55)*.15);
          if(patchAim.t>=.55){
            const local=patchAim.local; patchAim=null; holding=false; toolG.scale.setScalar(1);
            patches--; const pn=el.querySelector("#nsPatchN"); if(pn)pn.textContent="×"+patches;
            const disc=new THREE.Mesh(new THREE.CircleGeometry(.58,32),
              new THREE.MeshStandardMaterial({color:0xf3e3cf,roughness:.85,side:THREE.DoubleSide}));
            disc.position.copy(local).add(new THREE.Vector3(0,0,.06));
            face.add(disc); snd("wipe");
            patchBusy={disc,at:local,t:0};
            hint.textContent="粉刺貼貼好了，等它乾…";
          }
        }
        if(holding&&lastAim&&phase==="play"&&(tool==="stick"||tool==="scraper"||tool==="vacuum")){
          holdT+=dt; holdSndT+=dt;
          // 每幀依目前拖動位置重新找圈內粉刺：拖到哪清到哪，擠完不放開也能繼續掃下一片
          const targets=(tool==="vacuum"&&cup>=5)?[]:pickMany(lastAim);
          active=new Set(targets);
          const maxProg=targets.length?Math.max(...targets.map(p=>p.progress)):0;
          if(targets.length&&holdSndT>=(tool==="vacuum"?.35:tool==="scraper"?.24:.3)){ holdSndT=0;
            snd(tool==="vacuum"?"vac":tool==="scraper"?"scrape":"squeeze",maxProg); }
          const speed=({vacuum:.9,scraper:1.15,stick:.75}[tool]||.75)*(targets.length>1?.9:1);
          toolG.scale.setScalar(1-maxProg*.18);
          applyProgress(targets,dt*speed*(guest.id==="new"?.9:1));
        }
        if(patchBusy){ patchBusy.t+=dt;
          patchBusy.disc.material.color.setHSL(.09,.45,.88-patchBusy.t*.07);
          if(patchBusy.t>=3){
            const at=patchBusy.at; face.remove(patchBusy.disc); patchBusy=null; snd("peel");
            let n=0;
            pores.forEach(p=>{ if(p.state==="in"&&p.pos.distanceTo(at)<.62){ n++;
              p.state="done"; p.dot.visible=false; extracted++; longest=Math.max(longest,p.lenMm); } });
            hint.textContent=n?`撕下來了！黏出 ${n} 根粉刺`:"這張沒黏到什麼，換個位置貼";
            hud();
          } }
        pores.forEach(p=>{ if(p.redness>0){ p.red.material.opacity=p.redness*.4;
          if(!(holding&&active.has(p))) p.redness=Math.max(0,p.redness-dt*.05); } });
        renderer.render(scene,camera);
        raf=requestAnimationFrame(tick);
      };
      raf=requestAnimationFrame(tick);
      hud();
      stopFn=()=>{ cancelAnimationFrame(raf); window.removeEventListener("resize",resize);
        clearInterval(towelIv); renderer.dispose(); };
    }

    self._stop=()=>{ alive=false; stopFn(); };
    self._u=ctx.onState("nose",st=>{ s=st; if(phase==="lobby")lobby(); });
    (async()=>{ const cur=await ctx.getState("nose").catch(()=>null); s=cur?cur.state:null; lobby(); })();
    };
    el.innerHTML=`<div class="dgWrap"><div class="dgLock">
      <div class="dgLockIcon">👃</div><h3>🔒 喵喵擠粉刺</h3>
      <p>這個遊戲還在準備中，輸入密碼才能進去查看</p>
      <input id="nsPw" type="password" placeholder="輸入密碼" autocomplete="off">
      <div class="err" id="nsPwErr"></div><button id="nsPwGo">進入美容室 👃</button></div></div>`;
    const tryPw=async()=>{ const v=el.querySelector("#nsPw").value;
      if(await sha256(v)===LOCK_HASH) boot();
      else el.querySelector("#nsPwErr").textContent="密碼不對喔 🐾"; };
    el.querySelector("#nsPwGo").addEventListener("click",tryPw);
    el.querySelector("#nsPw").addEventListener("keydown",e=>{ if(e.key==="Enter")tryPw(); });
    self._stop=()=>{ alive=false; stopFn(); };
  },
  unmount(){ document.body.classList.remove("nsOn"); if(this._u)this._u(); if(this._stop)this._stop(); },
});
if(window.GameArt) window.GameArt.nose=()=>`<span class="gaL" style="left:8%;bottom:6%;width:56%">${ICON()}</span>`;
})();
