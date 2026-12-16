// 遊戲：喵喵擠粉刺（原創 3D 素材與玩法實作）
// 3D 臉部近距離擠粉刺：設定客人→熱毛巾蒸敷→七種工具清除→化妝水面膜保養→結算。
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
  { id:"stick", icon:"🥄", name:"粉刺棒", hint:"在粉刺下方長壓，圓圈在手指上方對準毛孔" },
  { id:"tweezer", icon:"🥢", name:"鑷子", hint:"夾住粉刺，往上慢慢拉出來" },
  { id:"wipe", icon:"🧻", name:"濕紙巾", hint:"擦掉擠出來留在皮膚上的粉刺" },
  { id:"patch", icon:"🩹", name:"粉刺貼", hint:"貼在鼻子上等一下，再撕下來" },
  { id:"scraper", icon:"🔪", name:"刮板", hint:"貼著皮膚滑動刮出粉刺" },
  { id:"vacuum", icon:"🌀", name:"吸引器", hint:"按住吸出粉刺，杯子滿了要清理" },
  { id:"finger", icon:"🤏", name:"手指", hint:"按住夾擠，快但皮膚容易紅" },
];

App.registerGame({
  id:"nose", added:"2026-12-16", solo:true,
  name:"喵喵擠粉刺",
  desc:"3D 近距離擠粉刺，七種工具慢慢清乾淨！",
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
    const snd = kind => { const ac = audio(); if(!ac) return; const t = ac.currentTime;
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
      else if(kind==="squeeze") hiss(500,1200,.25,.07);
      else if(kind==="wipe") hiss(1800,900,.2,.10);
      else if(kind==="peel"){ hiss(900,2600,.45,.16); tone("triangle",700,1200,.3,.05); }
      else if(kind==="vac") hiss(300,900,.4,.12);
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
        <b>熱毛巾</b>蒸敷後，用粉刺棒、鑷子、吸引器等<br>
        <b>七種工具</b>把粉刺一根一根清出來<br>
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
        }else if(id==="tweezer"){
          add(new THREE.BoxGeometry(.035,.8,.02), metal, -.05,.36,-.05, 0,0,.1);
          add(new THREE.BoxGeometry(.035,.8,.02), metal, .05,.36,-.05, 0,0,-.1);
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
        }else if(id==="finger"){
          const fm = new THREE.MeshStandardMaterial({ color:0xf0bd94, roughness:.6 });
          add(new THREE.CapsuleGeometry(.11,.5,6,14), fm, -.17,.3,0, 0,0,.32);
          add(new THREE.CapsuleGeometry(.11,.5,6,14), fm, .17,.3,0, 0,0,-.32);
        }
      }

      let tool = "stick", rotateMode = false, extracted = 0, broken = 0, longest = 0,
          cup = 0, patches = 3, patchBusy = null, startedAt = Date.now(), careDone = false,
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
      let active=null, dragStart=null, lastPt=null, pinchD=0, holding=false, holdT=0, moved=0;
      const cv = renderer.domElement;
      cv.style.touchAction="none"; cv.style.webkitTouchCallout="none"; cv.style.userSelect="none";
      cv.addEventListener("contextmenu",e=>e.preventDefault());
      // 粉刺棒瞄準點在手指上方，長壓時圓圈與擠出的粉刺不會被手指擋住
      const STICK_OFFSET_Y = 104;
      const aimPoint = e => tool==="stick"
        ? { x:e.clientX, y:e.clientY-STICK_OFFSET_Y }
        : { x:e.clientX, y:e.clientY };
      function setPtr(e){ const r=cv.getBoundingClientRect(), a=aimPoint(e);
        ptr.x=((a.x-r.left)/r.width)*2-1; ptr.y=-((a.y-r.top)/r.height)*2+1; return {r,a}; }
      function pick(e){
        const {r,a}=setPtr(e);
        ray.setFromCamera(ptr,camera);
        const hits=ray.intersectObjects(pores.filter(p=>p.state==="in"||p.state==="out").map(p=>p.hit),false);
        const want = tool==="wipe" ? "out" : "in";
        const pref = hits.find(x=>x.object.userData.pore.state===want);
        if(pref) return pref.object.userData.pore;
        if(tool!=="stick") return hits.length?hits[0].object.userData.pore:null;
        // 長壓吸附：圓圈附近的粉刺自動對準，不用手指正壓在粉刺上
        let best=null,bestD=82;
        pores.forEach(p=>{ if(p.state!=="in")return;
          const w=face.localToWorld(p.pos.clone()).project(camera);
          if(w.z>1)return;
          const sx=r.left+(w.x+1)/2*r.width, sy=r.top+(1-w.y)/2*r.height;
          const d=Math.hypot(sx-a.x,sy-a.y);
          if(d<bestD){bestD=d;best=p;} });
        return best;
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
        if(tool==="stick"&&holding&&active){ placeToolAtPore(active); return; }
        const h=facePoint(e);
        if(!h){ toolG.visible=false; return; }
        toolG.visible=true;
        const n=h.face?h.face.normal.clone().transformDirection(h.object.matrixWorld):new THREE.Vector3(0,0,1);
        toolG.position.copy(h.point).addScaledVector(n,.16);
        toolG.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),n);
      }
      cv.addEventListener("pointerdown",e=>{
        if(phase!=="play")return; e.preventDefault(); audio();
        try{cv.setPointerCapture(e.pointerId);}catch(err){}
        pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
        if(pointers.size===2){ const a=[...pointers.values()];
          pinchD=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y); active=null; holding=false; return; }
        dragStart={x:e.clientX,y:e.clientY}; lastPt={x:e.clientX,y:e.clientY}; moved=0; holdT=0;
        moveTool(e);
        if(rotateMode) return;
        const p=pick(e);
        if(tool==="patch"){
          if(patches<=0){ hint.textContent="粉刺貼用完了"; return; }
          if(patchBusy){ hint.textContent="等這張撕下來再貼"; return; }
          const h=facePoint(e); if(!h)return;
          patches--; const pn=el.querySelector("#nsPatchN"); if(pn)pn.textContent="×"+patches;
          const disc=new THREE.Mesh(new THREE.CircleGeometry(.58,32),
            new THREE.MeshStandardMaterial({color:0xf3e3cf,roughness:.85,side:THREE.DoubleSide}));
          const local=face.worldToLocal(h.point.clone());
          disc.position.copy(local).add(new THREE.Vector3(0,0,.06));
          face.add(disc); snd("wipe");
          patchBusy={disc,at:local,t:0};
          hint.textContent="粉刺貼貼好了，等它乾…"; return;
        }
        if(!p){ if(tool==="stick") hint.textContent="把手指放在粉刺下方長壓，圓圈會在手指上方對準它"; return; }
        active=p; holding=true;
        if(tool==="stick"){ placeToolAtPore(p); hint.textContent="長壓中…看圓圈裡的粉刺慢慢擠出來，別放開"; }
        if(tool==="wipe"&&p.state==="out") wipePore(p);
        else if(tool==="vacuum"&&cup>=5){ hint.textContent="杯子滿了，先按「清理杯子」"; holding=false; active=null; }
        else if((tool==="stick"||tool==="finger"||tool==="vacuum")&&p.state==="in") snd(tool==="vacuum"?"vac":"squeeze");
      });
      cv.addEventListener("pointermove",e=>{
        if(phase!=="play")return;
        if(pointers.has(e.pointerId)) pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
        if(pointers.size===2){ const a=[...pointers.values()];
          const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);
          if(pinchD) camZ=Math.max(4.2,Math.min(10.5,camZ*pinchD/Math.max(20,d)));
          pinchD=d; return; }
        moveTool(e);
        if(!dragStart||!lastPt)return;
        const dx=e.clientX-lastPt.x, dy=e.clientY-lastPt.y;
        moved+=Math.abs(dx)+Math.abs(dy); lastPt={x:e.clientX,y:e.clientY};
        if(rotateMode){
          face.rotation.y=Math.max(-.85,Math.min(.85,face.rotation.y+dx*.008));
          face.rotation.x=Math.max(-.5,Math.min(.55,face.rotation.x+dy*.006));
          return;
        }
        if(tool==="scraper"||tool==="wipe"){
          const p=pick(e);
          if(p&&tool==="wipe"&&p.state==="out") wipePore(p);
          if(p&&tool==="scraper"&&p.state==="in"){
            p.progress+=.34; p.worm.visible=true; p.worm.scale.y=Math.max(.02,p.progress*(.12+p.lenMm*.045));
            if(p.progress>=1) popOut(p,"scraper");
          }
        }
        if(tool==="tweezer"&&active&&active.state==="in"){
          const pull=dragStart.y-e.clientY;
          active.progress=Math.max(0,Math.min(1,pull/130));
          active.worm.visible=active.progress>0;
          active.worm.scale.y=Math.max(.01,active.progress*(.12+active.lenMm*.045));
          if(active.progress>=1){
            if(Math.random()<.07) breakPore(active); else popOut(active,"tweezer");
            active=null; holding=false;
          }
        }
      });
      const endPtr=e=>{
        pointers.delete(e.pointerId);
        if(active&&tool==="tweezer"&&active.state==="in"&&active.progress>0&&active.progress<1){
          if(active.progress>.75&&Math.random()<.3) breakPore(active);
          else { active.progress=0; active.worm.visible=false; hint.textContent="差一點，夾住往上拉到底"; }
        }
        active=null; holding=false; dragStart=null; lastPt=null; toolG.scale.setScalar(1);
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
        if(holding&&active&&active.state==="in"&&phase==="play"){
          holdT+=dt;
          const speed=tool==="finger"?.9:tool==="vacuum"?.75:.6;
          if(tool==="stick"){ placeToolAtPore(active); toolG.scale.setScalar(1-active.progress*.18); }
          active.progress=Math.min(1,active.progress+dt*speed*(guest.id==="new"?.9:1));
          active.redness=Math.min(1,active.redness+dt*(tool==="finger"?.55:.28));
          active.worm.visible=active.progress>.02;
          active.worm.scale.y=Math.max(.01,active.progress*(.12+active.lenMm*.045));
          if(active.progress>=1){
            if(tool==="finger"&&Math.random()<.06) breakPore(active);
            else popOut(active,tool);
            active=null; holding=false; toolG.scale.setScalar(1);
          }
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
          if(!(holding&&active===p)) p.redness=Math.max(0,p.redness-dt*.05); } });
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
