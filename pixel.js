// 效能：把一格一格的像素方塊合併成「每個顏色一個形狀」，畫面元素少很多、手機比較不會卡（外觀完全一樣）
const pxC = (function(){
  const cache = new Map(), RE = /<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="1\.02" height="1\.02" fill="([^"]+)"\/>/g;
  return function(r){
    if(!r || r.length < 200) return r;
    const hit = cache.get(r); if(hit) return hit;
    const by = new Map(), seen = new Set(), order = []; let m, dup = false;
    const rest = r.replace(RE, (_, x, y, c) => { const k = x + "," + y; if(seen.has(k)) dup = true; seen.add(k);
      if(!by.has(c)){ by.set(c, new Map()); order.push(c); } const rows = by.get(c); (rows.get(y) || rows.set(y, []).get(y)).push(+x); return ""; });
    if(dup) return r;   // 有重疊的就照原本的畫，保證外觀不變
    let out = "";
    for(const c of order){ let d = ""; for(const [y, xs] of by.get(c)){ xs.sort((a, b) => a - b); let s = xs[0], p = xs[0];
        for(let i = 1; i <= xs.length; i++){ const x = xs[i]; if(x === p + 1){ p = x; continue; } d += `M${s} ${y}h${p - s + 1.02}v1.02h-${p - s + 1.02}z`; s = p = x; } }
      out += `<path d="${d}" fill="${c}"/>`; }
    out += rest;
    if(cache.size > 600) cache.clear(); cache.set(r, out); return out;
  };
})();
// Pixel art engine & sprites (shared by the app and all games)
function pix(rows, pal, opt={}){
  const w = Math.max(...rows.map(r=>r.length)), h = rows.length;
  const pad = opt.pad ?? 2;
  let r = '';
  rows.forEach((row,y)=>[...row].forEach((c,x)=>{ const col = pal[c]; if(col) r += `<rect x="${x+pad}" y="${y+pad}" width="1.02" height="1.02" fill="${col}"/>`; }));
  const W = w+pad*2, H = h+pad*2, S = Math.max(W,H);
  const bg = opt.bg ? `<rect x="${-(S-W)/2}" y="${-(S-H)/2}" width="${S}" height="${S}" fill="${opt.bg}"/>` : '';
  return `<svg viewBox="${-(S-W)/2} ${-(S-H)/2} ${S} ${S}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">${bg}${pxC(r)}</svg>`;
}
function setEyes(rows, kind){
  rows = rows.map(r=>[...r]);
  const put=(x,y,c)=>{ rows[y][x]=c; };
  const L=5, R=15, Y=6; // eye left-top corners in SIT sprite (2x2)
  for(const ex of [L,R]){
    for(const [dx,dy] of [[0,0],[1,0],[0,1],[1,1],[2,0],[2,1],[-1,0],[-1,1]]) if(rows[Y+dy][ex+dx]==='E'||rows[Y+dy][ex+dx]==='H') put(ex+dx,Y+dy,'Y');
    if(kind==='normal'){ put(ex,Y,'E'); put(ex+1,Y,'H'); put(ex,Y+1,'E'); put(ex+1,Y+1,'E'); }
    if(kind==='happy'){ put(ex,Y,'E'); put(ex+1,Y,'E'); put(ex-1,Y+1,'E'); put(ex+2,Y+1,'E'); }
    if(kind==='sleep'){ put(ex-1,Y+1,'E'); put(ex,Y+1,'E'); put(ex+1,Y+1,'E'); put(ex+2,Y+1,'E'); }
    if(kind==='love'){ put(ex-1,Y,'K'); put(ex+1,Y,'K'); put(ex-1,Y+1,'K'); put(ex,Y+1,'K'); put(ex+1,Y+1,'K'); put(ex,Y,'Y'); put(ex,Y+2,'K'); }
    if(kind==='angry'){ if(ex===L){ put(ex-1,Y,'E'); put(ex,Y,'E'); put(ex+1,Y+1,'E'); put(ex+2,Y+1,'E'); } else { put(ex-1,Y+1,'E'); put(ex,Y+1,'E'); put(ex+1,Y,'E'); put(ex+2,Y,'E'); } }
    if(kind==='cry'){ put(ex-1,Y,'E'); put(ex,Y+1,'E'); put(ex+1,Y+1,'E'); put(ex+2,Y,'E'); put(ex,Y+2,'T'); put(ex+1,Y+2,'T'); }
    if(kind==='surprised'){ put(ex,Y,'E'); put(ex+1,Y,'E'); put(ex,Y+1,'E'); put(ex+1,Y+1,'E'); put(ex-1,Y,'Y'); }
    if(kind==='hug'){ put(ex,Y,'E'); put(ex+1,Y,'H'); put(ex,Y+1,'H'); put(ex+1,Y+1,'E'); put(ex,Y+2,'T'); }   // 需要抱抱：水汪汪＋一滴淚
  }
  return rows.map(r=>r.join(''));
}

// 20-wide sitting cat with shading
const SIT = [
"....O..........O....",
"...OPO........OPO...",
"...OPPO......OPPO...",
"..OYYYYOOOOOOYYYYO..",
"..OYYYYYSYYSYYYYYO..",
".OYYYYYYYSSYYYYYYYO.",
".OYYYEHYYYYYYYYEHYYO",
".OYYYEEYYYYYYYYEEYYO",
".OYBBYYYYYNNYYYYBBYO",
".OYYYYYYYYMMYYYYYYYO",
"..OYYYYYYYYYYYYYYYO.",
"...OOYYYYYYYYYYYOO..",
"....OYYWWWWWWWYYO...",
"...OYYWWWWWWWWWYYO.OO",
"...OSYWWWWWWWWWYSOOYO",
"...OYYWWWWWWWWWYYOSYO",
"...OSYYWWWWWWWYYSOYO.",
"...ODYYYYYYYYYYYDOO..",
"...OWWDOOOOOOODWWO...",
"....OOO.......OOO....",
];
// fix ragged widths
const sit = SIT.map(r=>r.padEnd(21,'.'));

const PAL = {
  orange: {O:'#5a3b2e',Y:'#f2b06a',S:'#d98546',D:'#d99858',P:'#f2a1ae',E:'#2b1d18',H:'#ffffff',B:'#f59aa6',N:'#e8798a',M:'#5a3b2e',W:'#fff1df',K:'#ec5f7e',T:'#7fc4ff'},
  white:  {O:'#5b5566',Y:'#fbf8f4',S:'#a9a4b6',D:'#e3ddd6',P:'#f2a1ae',E:'#2b2630',H:'#ffffff',B:'#f7b0bb',N:'#e8798a',M:'#5b5566',W:'#ffffff',K:'#ec5f7e',T:'#7fc4ff'},
  black:  {O:'#1d1a22',Y:'#3a3542',S:'#2c2833',D:'#2f2a36',P:'#e89aa8',E:'#f5d36b',H:'#fff6c8',B:'#c9707f',N:'#e8798a',M:'#9a92a8',W:'#5a5363',K:'#ec5f7e',T:'#7fc4ff'},
  calico: {O:'#5a3b2e',Y:'#fffaf2',S:'#e59a4f',D:'#3e3434',P:'#f2a1ae',E:'#2b1d18',H:'#ffffff',B:'#f59aa6',N:'#e8798a',M:'#5a3b2e',W:'#ffffff',K:'#ec5f7e',T:'#7fc4ff'},
  star:   {O:'#5a3b2e',Y:'#ead6b8',S:'#b98d62',D:'#d4b994',P:'#f2a1ae',E:'#2b1d18',H:'#ffffff',B:'#f59aa6',N:'#e8798a',M:'#5a3b2e',W:'#fff8ee',K:'#ec5f7e',T:'#7fc4ff',G:'#231c1f',L:'#f4f9ff'},
  pj:     {O:'#5a4a63',Y:'#fff4e6',S:'#f0d9c2',D:'#e9d3bd',P:'#f6b2bf',E:'#2b1d18',H:'#ffffff',B:'#f7a8b8',N:'#e8798a',M:'#5a4a63',W:'#fff8ee',K:'#ec5f7e',T:'#7fc4ff',J:'#a9c6f2',I:'#ffffff',Q:'#ffe27a',U:'#ffd35c'},
  gray:   {O:'#4a4f60',Y:'#a7aec2',S:'#868da3',D:'#9097ab',P:'#f2b1bc',E:'#232631',H:'#ffffff',B:'#f0a5b2',N:'#e8798a',M:'#4a4f60',W:'#e9ecf3',K:'#ec5f7e',T:'#7fc4ff'},
  cow:    {O:'#3a3438',Y:'#fdfbf8',S:'#3a3438',D:'#e8e2da',P:'#f2a1ae',E:'#2b2630',H:'#ffffff',B:'#f7b0bb',N:'#e8798a',M:'#3a3438',W:'#ffffff',K:'#ec5f7e',T:'#7fc4ff'},
  siamese:{O:'#5a4234',Y:'#f3e3cb',S:'#6b4a36',D:'#7a5a44',P:'#d99a8a',E:'#4a7fd4',H:'#ffffff',B:'#e8a08a',N:'#8a5a4a',M:'#5a4234',W:'#fbf0dd',K:'#ec5f7e',T:'#7fc4ff'},
  tabby:  {O:'#4f3a28',Y:'#c49a6b',S:'#7a5a38',D:'#a87f52',P:'#f2a1ae',E:'#2b1d18',H:'#ffffff',B:'#f0a08a',N:'#d96a7a',M:'#4f3a28',W:'#f3e2c8',K:'#ec5f7e',T:'#7fc4ff'},
  milktea:{O:'#6b4f3a',Y:'#eccd9f',S:'#d3a978',D:'#deb887',P:'#f6b2bf',E:'#2b1d18',H:'#ffffff',B:'#f7a8b8',N:'#e8798a',M:'#6b4f3a',W:'#fdf3e0',K:'#ec5f7e',T:'#7fc4ff'},
  blue:   {O:'#3d4a63',Y:'#9db1d1',S:'#7288ad',D:'#8499bd',P:'#f2b1bc',E:'#e8a83a',H:'#fff6c8',B:'#f0a5b2',N:'#d96a7a',M:'#3d4a63',W:'#dbe4f2',K:'#ec5f7e',T:'#7fc4ff'},
  pink:   {O:'#7a4a5e',Y:'#f8cfdd',S:'#efaec4',D:'#f2bdd0',P:'#ff9eb8',E:'#7a2b4a',H:'#ffffff',B:'#ff8fab',N:'#e85a7e',M:'#7a4a5e',W:'#fff0f5',K:'#ec5f7e',T:'#7fc4ff'},
};
const soft = p => Object.assign({}, p, {O: p.D});      // no-outline soft version
const gb = {O:'#0f380f',Y:'#8bac0f',S:'#306230',D:'#306230',P:'#9bbc0f',E:'#0f380f',H:'#9bbc0f',B:'#306230',N:'#0f380f',M:'#0f380f',W:'#9bbc0f',K:'#0f380f',T:'#7fc4ff'};

// calico patches: recolor some Y as S/D in head & body
// 博士貓（id 還是 star）：大大的黑色圓框眼鏡
function starMark(rows){
  rows = rows.map(r=>[...r]);
  const at=(x,y)=>rows[y] && rows[y][x];
  const put=(x,y,c)=>{ if(at(x,y)!==undefined && at(x,y)!=='.' && at(x,y)!=='O') rows[y][x]=c; };
  for(const L of [3,13]){ for(let x=L+1;x<=L+4;x++){ put(x,5,'G'); put(x,9,'G'); } /* 圓框：四個角不畫 */ for(let y=6;y<=8;y++){ put(L,y,'G'); put(L+5,y,'G'); }
    for(let y=6;y<=8;y++) for(let x=L+1;x<=L+4;x++) if(at(x,y)==='Y'||at(x,y)==='B') rows[y][x]='L'; }
  for(let x=9;x<=12;x++) put(x,6,'G');
  put(2,6,'G'); put(19,6,'G');
  // 哭的時候眼淚從眼鏡下面流出來
  for(let x=0;x<rows[8].length;x++) if(rows[8][x]==='T'){ rows[8][x]='L'; put(x,10,'T'); put(x,11,'T'); }
  return rows.map(r=>r.join(''));
}
// 限定「睡衣小貓」：睡帽（尾巴垂下來、掛一顆毛球）＋條紋睡衣
const PJ_CAP = [
"...........OOO.........",
".........OOJJJOO.......",
"........OJJJIJJJO......",
"...OPO.OJJJJJJJJJO.....",
"...OPPOJJJJJJJJIJJO....",
"..OYYYOIIIIIIIIIIIOJO..",
".OYYYOIIIIIIIIIIIIIOJO.",
".OYYYYOOOOOOOOOOOOOOJO.",
];
const PJ_POM = [".OO.","OQQO","OQIO",".OO."];
function pjMark(rows, noCap){   // noCap：聖誕節換戴聖誕帽，睡帽拿掉（頭照原本的貓）
  const body = rows.slice(noCap ? 0 : 5).map((r, i) => { const oy = i + (noCap ? 0 : 5); const a = [...r.padEnd(27,'.')];
    a.forEach((c, x) => { if(oy===5 && c==='S') a[x]='Y';
      if(oy>=12 && oy<=17 && x<=17 && 'YSDW'.includes(c) && !(oy===17 && c==='D')) a[x] = oy % 2 ? 'I' : 'J'; });
    if(oy===13 || oy===15) a[10]='U';
    return a; });
  if(noCap) return body.map(r=>r.join(''));
  const out = PJ_CAP.map(r=>[...r.padEnd(27,'.')]).concat(body);
  PJ_POM.forEach((ln, dy) => [...ln].forEach((c, dx) => { if(c!=='.') out[8+dy][20+dx] = c; }));
  return out.map(r=>r.join(''));
}
function calicoize(rows){
  return rows.map((r,y)=>[...r].map((c,x)=>{
    if(c!=='Y') return c;
    if(y<=5 && x<=8) return 'S';
    if(y<=4 && x>=12) return 'D';
    if(y>=13 && x>=15) return 'S';
    if(y>=15 && x<=5) return 'D';
    return c;
  }).join(''));
}
const plain = rows => rows.map(r=>r.replace(/S/g,'Y'));

// loaf side view
const LOAF = [
"...............O....O..",
"..............OPO..OPO.",
"..............OPPOOPPO.",
"....OOOOOOOOOOYYYYYYYYO",
"...OYYSYYSYYSYYYYYYYYYYO",
"..OYYYSYYSYYSYYYEHYYEHYO",
"..OYYYYYYYYYYYYYEEYYEEYO",
".OYYYYYYYYYYYYYBBYNNYBBO",
".OYYYYYYYYYYYYYYYYMMYYYO",
"OYYYYYYYYYYYYYYYYYYYYYO.",
"OSYYYYYYYYYYYYYYWWWWWYO.",
"OSSYYYYYYYYYYYYWWOWWOWO.",
".OOOOOOOOOOOOOOOO.OO.O..",
];
// curled sleeping
const CURL = [
"......O...O..........",
".....OPO.OPO.........",
"....OYYYOYYYOOOOOO...",
"...OYYYYYYYYYYYYYYOO.",
"..OYYYYYYYYYYYYSYYYYO",
"..OYEEYYEEYYYYYYSYYYO",
".OBBYYNYYYBBYYYYYSYYO",
".OYYYYMYYYYYYYYYYYYYO",
".OWWWWYYYYYYYYYYYYYYO",
".OSSSSSSSSOYYYYYYYYO.",
"..OOOOOOOOOOOOOOOOO..",
];

// ---- 心情臉：狀態姿勢/道具不動，只換臉（眼睛）。坐姿走 setEyes，趴姿在這裡畫 ----
const FACE_KINDS = ["normal","happy","sleep","love","angry","cry","surprised","hug"];
function lieFace(rows, kind, face, clear){
  if(!face || face === "normal" || !FACE_KINDS.includes(face)) return rows;
  const R = rows.map(r => [...r.padEnd(Math.max(...rows.map(x => x.length)), '.')]);
  const put = (x, y, c) => { if(R[y] && R[y][x] !== undefined && R[y][x] !== '.') R[y][x] = c; };
  const eyes = kind === "loaf" ? [[16,5],[20,5]] : [[4,5],[8,5]];   // LOAF/CURL 眼睛左上角
  eyes.forEach(([ex, Y], i) => {
    for(let dy = -1; dy <= 1; dy++) for(let dx = -1; dx <= 2; dx++) if('EH'.includes(R[Y+dy] && R[Y+dy][ex+dx] || '')) put(ex+dx, Y+dy, clear || 'Y');
    const P = (dx, dy, c) => put(ex+dx, Y+dy, c);
    if(face === "happy"){ P(0,-1,'E'); P(1,-1,'E'); P(-1,0,'E'); P(2,0,'E'); if(kind === "loaf"){ P(0,0,clear||'Y'); P(1,0,clear||'Y'); } }
    else if(face === "sleep"){ [-1,0,1,2].forEach(dx => P(dx, kind === "loaf" ? 1 : 0, 'E')); }
    else if(face === "love"){ P(-1,-1,'K'); P(1,-1,'K'); P(-1,0,'K'); P(0,0,'K'); P(1,0,'K'); P(0,1,'K'); }
    else if(face === "angry"){ if(i === 0){ P(-1,-1,'E'); P(0,-1,'E'); P(1,0,'E'); P(2,0,'E'); } else { P(-1,0,'E'); P(0,0,'E'); P(1,-1,'E'); P(2,-1,'E'); } }
    else if(face === "cry"){ P(-1,-1,'E'); P(2,-1,'E'); P(0,0,'E'); P(1,0,'E'); P(0,1,'T'); P(1,1,'T'); if(kind === "loaf"){ P(0,2,'T'); P(1,2,'T'); } }
    else if(face === "hug"){ P(0,0,'E'); P(1,0,'H'); if(kind === "loaf"){ P(0,1,'H'); P(1,1,'E'); } P(0,1,'T'); if(kind === "loaf") P(0,2,'T'); }
    else if(face === "surprised"){ P(0,-1,'E'); P(1,-1,'E'); P(0,0,'E'); P(1,0,'E'); }
  });
  return R.map(r => r.join(''));
}
// waving: add raised paw on right of SIT
function wave(rows){
  rows = rows.map(r=>[...r.padEnd(24,'.')]);
  const paw = [
    [17,8,'O'],[18,8,'O'],[19,8,'O'],
    [16,9,'O'],[17,9,'P'],[18,9,'W'],[19,9,'P'],[20,9,'O'],
    [16,10,'O'],[17,10,'W'],[18,10,'P'],[19,10,'W'],[20,10,'O'],
    [16,11,'O'],[17,11,'W'],[18,11,'W'],[19,11,'O'],
    [15,12,'O'],[16,12,'Y'],[17,12,'Y'],[18,12,'O'],
  ];
  paw.forEach(([x,y,c])=>rows[y][x]=c);
  return rows.map(r=>r.join(''));
}


const COLORS = ["orange","white","calico","black","gray","cow","siamese","tabby","milktea","blue","pink","off"];   // off＝斷線喵（11/30 伺服器很卡時負責人送大家的，大家都能選）
// ---- 生日限定「壽星貓」：九種顏色，壽星每年可以挑一隻 ----
const BD_BASE = [".OO.OO.......OVQQ.........", "ORROhRO.....OAVQQ...O.....", "ORRRRRO.....OVAO...OYO....", "ORRRRROO...OAVAO..OYYO....", ".ORRROYYOO.OVAVAOOYYYO....", "..OROYPYYYOAVAVAYYYPYO....", "...OYYPPPYOQQQQQQOPPYYO...", "...OYPPPIIYSYSYSYYPPPYO...", "...OYYIIIIIYYYYYYYYYYYO...", "..OOYYIIIIIYYYYYYYYYYYO...", "..OYYYYYIIYYYYYYYYYYYYYO..", ".OYYYYYYYYYYYYYYYYYYYYYYO.", ".OYYYYYEEYYYYYYYYEEYYYYYO.", ".OYYYYEHEEYYYYYYEHEEYYYSO.", ".OYYYYEEEEYYWWYYEEEEYYYSO.", ".OSYYYEELEWWWWWWEELEYYYSO.", ".OSYBBYEEWWWWWWWWEEYYBBSYO", "..OSYYYYYWWWWWWWWYYYYYSOYO", "..OSSYYYYWWWWWWWWYYYYSSYYO", "...OSSYWWWWWWWWWWWWSSSSYO.", "....OSSWWWWWFWWWWWWSSOOO..", ".....OOWWWWWCWWWWWWOO.....", "......OSWOOOOOOOWWSO......", ".......OOKKKKKKKOWO.......", "........OKQKKQKKOO........", "........ODDDDDDDO.........", "........ODDDDDDDO.........", ".........OOOOOOO.........."];
const BD_DIFF = {"surprised":{"15":".OSYYYEEEEWWWWWWEEEEYYYSO.","17":"..OSYYYYYWWWMMWWWYYYYYSOYO","18":"..OSSYYYYWWWMMWWWYYYYSSYYO"},"happy":{"12":".OYYYYYYYYYYYYYYYYYYYYYYO.","13":".OYYYYYEEYYYYYYYYEEYYYYSO.","14":".OYYYYEYYEYYWWYYEYYEYYYSO.","15":".OSYYYYYYYWWWWWWYYYYYYYSO.","16":".OSYBBYYYWWWWWWWWYYYYBBSYO"},"love":{"12":".OYYYYKYYKYYYYYYKYYKYYYYO.","13":".OYYYYKKKKYYYYYYKKKKYYYSO.","14":".OYYYYKKKKYYWWYYKKKKYYYSO.","15":".OSYYYYKKYWWWWWWYKKYYYYSO.","16":".OSYBBYYYWWWWWWWWYYYYBBSYO"},"sleep":{"12":".OYYYYYYYYYYYYYYYYYYYYYYO.","13":".OYYYYYYYYYYYYYYYYYYYYYSO.","15":".OSYYYYYYYWWWWWWYYYYYYYSO.","16":".OSYBBYYYWWWWWWWWYYYYBBSYO"},"angry":{"12":".OYYYYEYYYYYYYYYYYYEYYYYO.","13":".OYYYYYEEYYYYYYYYEEYYYYSO.","14":".OYYYYYYEEYYWWYYEEYYYYYSO.","15":".OSYYYYYYYWWWWWWYYYYYYYSO.","16":".OSYBBYYYWWWWWWWWYYYYBBSYO"},"cry":{"12":".OYYYYYYYYYYYYYYYYYYYYYYO.","13":".OYYYYEEEEYYYYYYEEEEYYYSO.","14":".OYYYYYYYYYYWWYYYYYYYYYSO.","15":".OSYYYTYYTWWWWWWTYYTYYYSO.","16":".OSYBBTYYTWWWWWWTYYTYBBSYO"},"hug":{"13":".OYYYYEHEEYYYYYYEHEEYYYSO.","15":".OSYYYTYYWWWWWWWWYYTYYYSO.","16":".OSYBBTYYWWWWWWWWYYTBBSYO"}};
const BD_PLAIN = {"0":".............OVQQ.........","1":".....O......OAVQQ...O.....","2":"....OYO.....OVAO...OYO....","3":"....OYYO...OAVAO..OYYO....","4":"....OYYYOO.OVAVAOOYYYO....","5":"....OYPYYYOAVAVAYYYPYO....","9":"...OYYIIIIIYYYYYYYYYYYO...","20":"....OSSWWWWWWWWWWWWSSOOO..","21":".....OOWWWWWWWWWWWWOO.....","22":"......OSWWWWWWWWWWSO......","23":".......OWWWOOOOWWWO.......","24":"........OOO....OOO........","25":"..........................","26":"..........................","27":".........................."};   // 一般貼圖用：拿掉氣球和蛋糕
const BD_PALB = {h:'#ffb3c2',E:'#2e1a14',H:'#ffffff',L:'#7a5a6a',T:'#7fc4ff',K:'#ff6f91',A:'#ff6f91',V:'#fff1a8',Q:'#ffffff',R:'#ff5a7a',G:'#c93a5a',F:'#ffb347',C:'#8fd8f0',D:'#e0a86a',W:'#fffaf2',P:'#ff9eb0',B:'#ff8fa3',N:'#ff7f96'};
const BD_COL = [
  ["蜂蜜奶茶",{O:'#6b3f2a',Y:'#ffd9a8',S:'#f2b47c',I:'#ffeccc'}],
  ["雪白小糰子",{O:'#6b4a5a',Y:'#ffffff',S:'#e9e2ec',I:'#ffffff',W:'#fff3f6',A:'#7fd0f0',V:'#fff3a0'}],
  ["蜜桃粉",{O:'#7a4048',Y:'#ffc9bc',S:'#f4a596',I:'#ffe0d8',A:'#9b7fe0',V:'#ffe680'}],
  ["檸檬奶油",{O:'#6b5230',Y:'#fff0a8',S:'#f5d66e',I:'#fff9d6',A:'#7fd0f0',V:'#ffffff'}],
  ["薄荷牛奶",{O:'#3f6158',Y:'#cdf2e4',S:'#9fdcc6',I:'#e8fbf3',A:'#ff8fb1',V:'#fff1a8'}],
  ["天空藍",{O:'#3f5578',Y:'#cfe6ff',S:'#9fc6ef',I:'#e9f3ff',A:'#ffd36b',V:'#ffffff'}],
  ["薰衣草",{O:'#57457a',Y:'#e3d6ff',S:'#bfa8ef',I:'#f2ecff',A:'#ffd36b',V:'#ff9fb6'}],
  ["灰灰小貓",{O:'#3f4252',Y:'#c9ccd8',S:'#a3a7b9',I:'#e2e4ec',A:'#ff8fb1',V:'#fff1a8'}],
  ["黑糖可可",{O:'#2e1f1a',Y:'#8a5e48',S:'#6e4636',I:'#a8775e',W:'#f5e3d3',P:'#e8899a',E:'#1a100c',H:'#fff3d6',L:'#e0b070',A:'#ffd36b',V:'#ff8fb1'}],
];
const BD_IDS = BD_COL.map((_, i) => "bd" + (i + 1));
const isBd = c => /^bd[1-9]$/.test(c || "");
function bdPal(c){ const p = BD_COL[(+String(c).slice(2) || 1) - 1][1]; return Object.assign({}, BD_PALB, {M: p.O}, p); }
// 嘴巴和鼻子用圓滑線條畫（不是像素），看起來比較軟萌
function bdMouth(face, pal){
  const g = `fill="none" stroke="${pal.M}" stroke-width=".3" stroke-linecap="round" stroke-linejoin="round"`;
  const nose = `<path d="M12.25 16.2Q13 15.95 13.75 16.2Q13.85 16.45 13 17.1Q12.15 16.45 12.25 16.2Z" fill="${pal.N}"/>`;
  let m;
  if(face === "surprised") m = `<ellipse cx="13" cy="17.85" rx=".32" ry=".4" fill="#8a3a3a" stroke="${pal.M}" stroke-width=".22"/>`;
  else if(face === "angry" || face === "cry") m = `<path d="M13 17.05L13 17.4M12.1 18.1Q13 17.35 13.9 18.1" ${g}/>`;
  else m = `<path d="M13 17.05L13 17.55M13 17.55Q12.65 18.15 12 17.95M13 17.55Q13.35 18.15 14 17.95" ${g}/>`;
  return `<g transform="translate(1 1)" shape-rendering="geometricPrecision">${nose}${m}</g>`;
}
// 聖誕節：壽星貓的派對帽拿掉（換戴聖誕帽），頭頂補成一般的頭
function bdNoHat(rows){
  const R = rows.map(r => [...r]);
  for(let y = 0; y <= 4; y++) for(let x = 11; x <= 15; x++) if(R[y] && R[y][x] !== undefined) R[y][x] = '.';
  for(let y = 0; y <= 3; y++) for(let x = 16; x <= 17; x++) if(R[y] && 'AVQO'.includes(R[y][x])) R[y][x] = '.';
  for(let x = 11; x <= 15; x++) R[5][x] = 'O';
  for(let x = 10; x <= 17; x++) R[6][x] = 'Y';
  return R.map(r => r.join(''));
}
// 趴著/捲著時在頭上加一頂小帽子（派對帽/睡帽）：先在上面補空列再畫，不動原本的姿勢
function lieHat(rows, cx, hat){
  const w = Math.max(...rows.map(r => r.length));
  const out = hat.map(() => Array(w).fill('.')).concat(rows.map(r => [...r.padEnd(w, '.')]));
  hat.forEach((ln, dy) => [...ln].forEach((ch, dx) => { const x = cx - Math.floor(ln.length / 2) + dx; if(ch !== '.' && out[dy][x] !== undefined) out[dy][x] = ch; }));
  return out.map(r => r.join(''));
}
function bdSprite(c, kind, plain, xm, mf){
  if(kind === "curl" || kind === "loaf"){   // 睡著要真的趴下捲起來（以前只換睡臉、還坐著）
    let rows = lieFace(kind === "curl" ? CURL : LOAF, kind, mf);
    if(!xm) rows = lieHat(rows, kind === "curl" ? 8 : 17, [".QQ.", ".AA.", "OAAO", "OAVAO", "OAVAVAO"]);
    return pix(rows, bdPal(c), {pad: 3});
  }
  const face = mf || {wave:"happy"}[kind] || (BD_DIFF[kind] || kind === "normal" ? kind : "normal");   // 心情臉優先，姿勢/蛋糕不動
  let rows = BD_BASE.map((r, i) => (plain && BD_PLAIN[i]) || (BD_DIFF[face] || {})[i] || r), pal = bdPal(c);
  if(plain) rows = rows.slice(0, 25);
  if(xm) rows = bdNoHat(rows);
  return pix(rows, pal, {pad: 1}).replace("</svg>", bdMouth(face, pal) + "</svg>");
}
const CNAME = Object.assign({orange:"橘貓",white:"白灰斑貓",calico:"三花貓",black:"黑貓",gray:"灰貓",cow:"奶牛貓",siamese:"暹羅貓",tabby:"虎斑貓",milktea:"奶茶貓",blue:"藍貓",pink:"粉紅貓",off:"斷線喵",star:"博士貓",pj:"睡衣小貓"}, Object.fromEntries(BD_IDS.map((id, i) => [id, "壽星貓・" + BD_COL[i][0]])));
// ---- 任務限定「雪之女王喵」（12/9）：冰晶皇冠＋金邊披風＋毛領＋寶石胸針，身邊會閃閃發亮；qn1～qn6 六種配色 ----
const QN_COL = [
  ["冰雪銀",  {O:'#3f4a6e',Y:'#f7fbff',S:'#cfe2f5',D:'#dce8f6',W:'#ffffff',P:'#c9b8f0',E:'#3a5fa8',H:'#ffffff',B:'#f3c1d6',N:'#e88aa8',M:'#3f4a6e',V:'#4f7fd4',U:'#8f7ce8',G:'#ffd45c',F:'#ffffff',X:'#b9c6e0',C:'#9fdcff',L:'#f0fbff',R:'#8c6cff',r:'#c8b8ff',c:'#5fb4f0',Q:'#ffd45c',q:'#e8a83a',Z:'#fff7c2'}],
  ["玫瑰金",  {O:'#6b3f45',Y:'#fff3ef',S:'#f3cfc6',D:'#f6ddd6',W:'#ffffff',P:'#ffb3c6',E:'#b0487a',H:'#ffffff',B:'#ffb8c8',N:'#e8798a',M:'#6b3f45',V:'#c9466e',U:'#ffb3c6',G:'#ffd45c',F:'#ffffff',X:'#f0c6cf',C:'#ffd9e3',L:'#ffffff',R:'#ff5a8a',r:'#ffc2d4',c:'#ff8fb1',Q:'#ffd45c',q:'#e8a83a',Z:'#fff7c2'}],
  ["夜空紫",  {O:'#3d3566',Y:'#efe8ff',S:'#c9b8f2',D:'#dcd2f8',W:'#ffffff',P:'#ffb8d9',E:'#6a3fc8',H:'#ffffff',B:'#ffc2dc',N:'#ff8ab8',M:'#3d3566',V:'#2f2f78',U:'#6c5cd8',G:'#ffd45c',F:'#ffffff',X:'#c6bde8',C:'#c8b8ff',L:'#f6f0ff',R:'#ffd45c',r:'#fff3b0',c:'#8f7cff',Q:'#ffd45c',q:'#e8a83a',Z:'#fff7c2'}],
  ["薄荷極光",{O:'#2f5a52',Y:'#effcf7',S:'#b9e8d8',D:'#d3f2e8',W:'#ffffff',P:'#ffc2dc',E:'#1f8a7a',H:'#ffffff',B:'#ffc2d6',N:'#ff8ab8',M:'#2f5a52',V:'#3fb39f',U:'#ffd1e8',G:'#eef3f8',F:'#ffffff',X:'#bfe3d8',C:'#bff6ff',L:'#ffffff',R:'#ff8ab8',r:'#ffd1e3',c:'#6fd8e8',Q:'#eef3f8',q:'#a9bccb',Z:'#ffffff'}],
  ["黑曜石",  {O:'#1d1a22',Y:'#4a4458',S:'#37323e',D:'#3f3a4a',W:'#6a6378',P:'#e89aa8',E:'#ffd45c',H:'#fff6c8',B:'#c9707f',N:'#e8798a',M:'#9a92a8',V:'#8a1f3a',U:'#d94a6a',G:'#ffd45c',F:'#f4f0fa',X:'#b8b0c8',C:'#c8e8ff',L:'#ffffff',R:'#ff4a6a',r:'#ffb3c2',c:'#ff6f8a',Q:'#ffd45c',q:'#e8a83a',Z:'#fff7c2'}],
  ["蜜糖金",  {O:'#6b4a22',Y:'#fff8e6',S:'#f2d9a0',D:'#f6e6bd',W:'#ffffff',P:'#ffc0b0',E:'#c07a1a',H:'#ffffff',B:'#ffc2a8',N:'#ef8a6a',M:'#6b4a22',V:'#5b7fd4',U:'#bcd4ff',G:'#ffd45c',F:'#ffffff',X:'#ead9b0',C:'#bfe8ff',L:'#ffffff',R:'#4f8ff0',r:'#bcdcff',c:'#6fb8f0',Q:'#ffd45c',q:'#e8a83a',Z:'#fff7c2'}],
];
const QN_IDS = QN_COL.map((_, i) => "qn" + (i + 1));
const isQn = c => /^qn[1-6]$/.test(c || "");
const qnPal = c => Object.assign({}, PAL.white, {T:'#9fd8ff', K:'#ec5f7e'}, QN_COL[(+String(c).slice(2) || 1) - 1][1]);
QN_IDS.forEach((id, i) => { CNAME[id] = "雪之女王喵・" + QN_COL[i][0]; });
// 在一張可以往外長的格子上畫（皇冠在頭上、披風往兩邊），最後裁掉空白
function qnGrid(rows, top, left, w, h){ const g = Array.from({length:h}, () => Array(w).fill('.')); rows.forEach((r, y) => [...r].forEach((c, x) => { if(c !== '.' && g[y + top]) g[y + top][x + left] = c; })); return g; }
function qnTrim(g){ let t = 0, b = g.length - 1, l = 99, r = 0; while(t < b && g[t].every(c => c === '.')) t++; while(b > t && g[b].every(c => c === '.')) b--;
  g.slice(t, b + 1).forEach(row => row.forEach((c, x) => { if(c !== '.'){ l = Math.min(l, x); r = Math.max(r, x); } })); return g.slice(t, b + 1).map(row => row.slice(l, r + 1).join('')); }
function qnCrown(P, cx, base){   // cx＝皇冠中間兩格的左邊那格，base＝金色底座那一排
  for(let x = cx - 3; x <= cx + 4; x++){ P(x, base, 'Q'); P(x, base - 1, 'q'); }
  P(cx - 4, base, 'O'); P(cx + 5, base, 'O'); P(cx - 4, base - 1, 'O'); P(cx + 5, base - 1, 'O');
  const sp = (x, top) => { for(let y = base - 2; y >= top; y--) P(x, y, 'C'); P(x, top, 'L'); P(x, top - 1, 'O'); };
  sp(cx - 3, base - 3); sp(cx + 4, base - 3); sp(cx, base - 5); sp(cx + 1, base - 5);
  P(cx - 1, base - 2, 'C'); P(cx + 2, base - 2, 'C');
  [[cx - 1, base - 3], [cx + 2, base - 3], [cx - 4, base - 2], [cx + 5, base - 2], [cx - 4, base - 3], [cx + 5, base - 3], [cx - 1, base - 4], [cx + 2, base - 4]].forEach(([x, y]) => P(x, y, 'O'));
  P(cx, base - 2, 'R'); P(cx + 1, base - 2, 'R'); P(cx, base - 3, 'R'); P(cx + 1, base - 3, 'R'); P(cx, base - 3, 'r');
}
function qnMark(rows, kind, noCrown){   // noCrown：選了帽子時冰晶皇冠先拿掉，戴選的帽子
  const loaf = kind === "loaf", curl = kind === "curl";
  const TOP = 6, LEFT = loaf || curl ? 1 : 5, g = qnGrid(rows, TOP, LEFT, 36, rows.length + TOP + 3);
  const at = (x, y) => g[y + TOP] && g[y + TOP][x + LEFT];
  const P = (x, y, c) => { if(g[y + TOP] && g[y + TOP][x + LEFT] !== undefined) g[y + TOP][x + LEFT] = c; };
  if(loaf){   // 趴著：背上蓋披風、頭上戴皇冠
    for(let y = 3; y <= 9; y++) for(let x = 2; x <= 13; x++){ const c = at(x, y); if(c === 'Y' || c === 'S') P(x, y, y === 9 ? 'G' : (x + y) % 7 ? 'V' : 'U'); }
    for(let x = 3; x <= 13; x++) P(x, 3, 'F'); P(13, 4, 'F'); P(13, 5, 'F');
    if(!noCrown) qnCrown(P, 17, 2);
    return qnTrim(g); }
  if(curl){   // 捲著睡：披風蓋在身上當被子、頭上戴皇冠
    for(let y = 3; y <= 8; y++) for(let x = 11; x <= 19; x++){ const c = at(x, y); if(c === 'Y' || c === 'S' || c === 'W') P(x, y, y === 8 ? 'G' : 'V'); }
    for(let y = 3; y <= 8; y++) if(at(11, y) === 'V') P(11, y, 'F');
    if(!noCrown) qnCrown(P, 7, 2);
    return qnTrim(g); }
  // 坐著：披風只畫在貓後面的空格，越往下越寬
  for(let y = 11; y <= 20; y++){ const w = Math.min(5, 1 + Math.floor((y - 10) * 0.6));
    for(let x = 2 - w; x <= 17 + w; x++){ if(at(x, y) !== '.') continue; if(x > 2 && x < 17) continue;
      const outer = x === 2 - w || x === 17 + w, trim = x === 3 - w || x === 16 + w; P(x, y, outer ? 'O' : trim || y >= 19 ? 'G' : 'V'); } }
  for(let x = -4; x <= 23; x++) if(at(x, 21) === '.' && (at(x, 20) === 'V' || at(x, 20) === 'G')) P(x, 21, 'O');
  for(let x = 2; x <= 17; x++){ if(at(x, 11) !== '.') P(x, 11, 'F'); if(at(x, 12) !== '.' ) P(x, 12, x % 2 ? 'F' : 'X'); }
  P(1, 11, 'O'); P(18, 11, 'O'); P(1, 12, 'O'); P(18, 12, 'O');
  P(9, 13, 'c'); P(10, 13, 'c'); P(9, 14, 'c'); P(10, 14, 'c'); P(9, 13, 'L');
  [[8, 13], [11, 13], [8, 14], [11, 14], [9, 12], [10, 12], [9, 15], [10, 15]].forEach(([x, y]) => P(x, y, 'Q'));
  if(!noCrown){ qnCrown(P, 9, 3); P(6, 3, 'O'); P(13, 3, 'O'); }
  if(at(19, 13) === 'Y' || at(19, 13) === 'O') { P(19, 13, 'C'); P(20, 13, 'C'); }
  return qnTrim(g);
}
// 身邊的小閃光（CSS .qnTw 會讓它一閃一閃）
function qnTwinkle(svg){
  const vb = (svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/) || []).slice(1).map(Number); if(vb.length < 4) return svg;
  const [x0, y0, W] = vb, st = (x, y, c, d) => `<g class="qnTw" style="animation-delay:${d}s"><rect x="${x}" y="${y - 1}" width="1" height="3" fill="${c}"/><rect x="${x - 1}" y="${y}" width="3" height="1" fill="${c}"/></g>`;
  return svg.replace('</svg>', st(x0 + 1.5, y0 + 3, '#fff7c2', 0) + st(x0 + W - 2.5, y0 + 6, '#ffffff', .7) + st(x0 + W - 3, y0 + W - 6, '#fff7c2', 1.3) + '</svg>');
}
const PC_IDS = Array.from({length:12}, (_, i) => "pc" + (i + 1));   // 乞丐貓（poorcat.js）
const PC_N = ["奶油","橘子","灰灰","雪白","可可","黑糖","虎斑","蜜桃","檸檬","薄荷","天空","薰衣草"];
const isPc = c => /^pc([1-9]|1[0-2])$/.test(c || "");
PC_IDS.forEach((id, i) => { CNAME[id] = "乞丐貓・" + PC_N[i]; });
// ---- 成就任務貓（update_112）：星空貓／彩虹貓／電競貓／金幣貓，做任務領取 ----
const Q2_IDS = ["q2star","q2rainbow","q2game","q2gold"];
const Q2_META = {q2star:["星空貓","在聊天室傳 50 則訊息","訊息和貼圖都算，傳了就會自己累積"], q2rainbow:["彩虹貓","來小窩報到 7 天","每天打開 App 就會自動報到"], q2game:["電競貓","玩遊戲 20 次","每次隔 3 分鐘以上才算新的一次"], q2gold:["金幣貓","存錢到撲滿 5 次","記事本 → 存錢"]};
const Q2_PAL = {
  q2star:   {O:'#1c2350',Y:'#2b3566',S:'#232c58',D:'#252f5e',P:'#8f7ce8',E:'#ffd45c',H:'#fff6c8',B:'#7a6fd0',N:'#e88aa8',M:'#aab4e8',W:'#3d4a85',K:'#ff8fab',T:'#9fdcff',G:'#ffe27a',L:'#c8d4ff'},
  q2rainbow:{O:'#5a4a63',Y:'#fffaf2',S:'#f2b8c6',D:'#f6e3d8',P:'#f6b2bf',E:'#2b1d18',H:'#ffffff',B:'#f7a8b8',N:'#e8798a',M:'#5a4a63',W:'#ffffff',K:'#ec5f7e',T:'#7fc4ff','1':'#ff8fab','2':'#ffb36b','3':'#ffe27a','4':'#8fe3a8','5':'#7fc4ff','6':'#b79bff'},
  q2game:   {O:'#1d1a22',Y:'#3a3542',S:'#2c2833',D:'#2f2a36',P:'#5ff2e0',E:'#5ff2e0',H:'#ffffff',B:'#ff6fd8',N:'#ff6fd8',M:'#9a92a8',W:'#4a4457',K:'#ff6fd8',T:'#7fc4ff',C:'#5ff2e0',X:'#ff6fd8'},
  q2gold:   {O:'#7a5a1e',Y:'#f2c14e',S:'#d99a2b',D:'#e8b23e',P:'#f6b2bf',E:'#4a3310',H:'#fff6c8',B:'#f0a08a',N:'#d96a4a',M:'#7a5a1e',W:'#ffe9a8',K:'#ec5f7e',T:'#7fc4ff',G:'#c98a1e',L:'#fff3b0'},
};
Q2_IDS.forEach(id => { CNAME[id] = Q2_META[id][0]; });
const isQ2 = c => Q2_IDS.includes(c);
function q2Mark(c, rows){
  rows = rows.map(r=>[...r]);
  const put=(x,y,ch)=>{ if(rows[y] && rows[y][x] && rows[y][x]!=='.') rows[y][x]=ch; };
  if(c==="q2star"){ [[5,4],[16,4],[8,12],[17,13],[6,15],[13,10],[4,10]].forEach(([x,y])=>{ put(x,y,'G'); put(x-1,y,'L'); put(x+1,y,'L'); put(x,y-1,'L'); put(x,y+1,'L'); }); }
  if(c==="q2rainbow"){ const seq=['1','2','3','4','5','6'], lie = rows.length <= 13; rows.forEach((r,y)=>{ r.forEach((ch,x)=>{ if(ch==='S') rows[y][x]=seq[y%6]; else if((lie ? y>=3 : y>=11) && ch==='Y') rows[y][x]=seq[(lie ? y-3 : y-11)%6]; }); }); }
  if(c==="q2game"){ for(let x=4;x<=16;x++) put(x,3,'C'); [4,5,6].forEach(y=>{ put(2,y,'C'); put(3,y,'X'); put(17,y,'X'); put(18,y,'C'); }); put(16,8,'C'); put(17,8,'C'); put(17,9,'C'); }
  if(c==="q2gold"){ [[10,3],[11,3],[9,4],[12,4],[9,5],[12,5],[10,6],[11,6]].forEach(([x,y])=>put(x,y,'G')); put(10,4,'L'); put(11,4,'L'); put(10,5,'L'); put(11,5,'L'); }
  return rows.map(r=>r.join(''));
}
// ---- 贊助限定貓（update_128）：銀河披風喵 G3（NT$299）／鳳凰喵六款（NT$599 全解鎖任選），後台發放 ----
// 銀河披風喵照參考圖 sponsor-galaxy-sample.png G3：奶油貓＋紫色星空披風＋金色星冠＋胸口紫星＋兩側小行星，披風飄動＋星冠閃爍。
// 鳳凰六款照參考圖 sponsor-phoenix-sample.png 的畫法：四層羽翼剪影＋羽軸分隔＋長尾羽眼斑＋頭冠羽，
// 每款專屬動畫（拍翅／火星／聖光／盤旋／星塵／小翅膀，SMIL 自帶動畫、不用 CSS）。
const PH_IDS = ["spPh1","spPh2","spPh3","spPh4","spPh5","spPh6"];
const PH_NAMES = {spPh1:"烈焰鳳凰喵",spPh2:"涅槃黑焰喵",spPh3:"金羽聖凰喵",spPh4:"蒼焰鳳凰喵",spPh5:"紫焰幻凰喵",spPh6:"幼鳳寶寶喵"};
const SP_IDS = ["spGalaxy"].concat(PH_IDS);
const SP_TIER = {spGalaxy:2, spPh1:3, spPh2:3, spPh3:3, spPh4:3, spPh5:3, spPh6:3};   // 哪一級解鎖（非累積：只認自己那一級，599 沒有銀河披風喵）
// 鳳凰配色：O/Y/S/D/P/E/B/N/M/W 同一般貓；1 深色描邊、2~5 羽翼四層、6 金、7 眼斑、8 粒子、9 太陽環
const SP_PAL = {
  spGalaxy:{O:'#4a3428',Y:'#fff3df',S:'#e8cf9e',D:'#d9b878',P:'#f6b2bf',E:'#2b1d3a',H:'#ffffff',B:'#f7a8b8',N:'#e8798a',M:'#4a3428',W:'#fffaf0',K:'#ec5f7e',T:'#7fc4ff','1':'#241254','2':'#3b1f8a','3':'#5b2fc4','4':'#8a5cf0','5':'#ffd23f','6':'#d6c2ff','7':'#f28bb4','8':'#57c8d8'},
  spSakura:{O:'#7a4048',Y:'#ffe3ec',S:'#f7b8cc',D:'#f2a0ba',P:'#ff9eb8',E:'#2b1d18',H:'#ffffff',B:'#ff8fab',N:'#e8798a',M:'#7a4048',W:'#fffafc',K:'#ff6f91',T:'#7fc4ff',F:'#ff8fab',f:'#ffc2d4',G:'#58b368'},
  spPh1:{O:'#5a2e1e',Y:'#f7c98b',S:'#e08a4c',D:'#c96f35',P:'#f2a1ae',E:'#3a1c10',H:'#ffffff',B:'#f59aa6',N:'#d95f4b',M:'#5a2e1e',W:'#fff3df',K:'#ec5f7e',T:'#7fc4ff','1':'#6e1f12','2':'#b3271e','3':'#e85d1f','4':'#f59a23','5':'#ffd23f','6':'#ffe27a','7':'#2a9d8f','8':'#ffb347'},
  spPh2:{O:'#241a20',Y:'#5d4c55',S:'#463842',D:'#382c34',P:'#e89aa8',E:'#ffd23f',H:'#fff6c8',B:'#c9707f',N:'#e8798a',M:'#9a92a8',W:'#97755f',K:'#ec5f7e',T:'#7fc4ff','1':'#1c1216','2':'#40262b','3':'#7a1e16','4':'#c73e1d','5':'#ff9a3d','6':'#ffb347','7':'#ffd23f','8':'#ff7a3d'},
  spPh3:{O:'#7a5a2e',Y:'#fff6e8',S:'#f2d8a8',D:'#e3bc7e',P:'#f6b2bf',E:'#6b4210',H:'#ffffff',B:'#f7b0bb',N:'#e8798a',M:'#7a5a2e',W:'#ffffff',K:'#ec5f7e',T:'#7fc4ff','1':'#8a6420','2':'#d99a26','3':'#f2bc3f','4':'#ffd968','5':'#fff3c4','6':'#fff0a8','7':'#e8798a','8':'#ffe9a8','9':'#f7b733'},
  spPh4:{O:'#2e4a63',Y:'#dceef7',S:'#a8c8e0',D:'#7fa8c9',P:'#f2b1bc',E:'#14486b',H:'#ffffff',B:'#a8d8ea',N:'#5a8ab0',M:'#2e4a63',W:'#ffffff',K:'#ec5f7e',T:'#7fc4ff','1':'#123a52','2':'#14507a','3':'#1a7fa8','4':'#2ec4b6','5':'#a8f0e8','6':'#c8f7f0','7':'#ffd23f','8':'#7fe8dc'},
  spPh5:{O:'#4a2e63',Y:'#e8d8f7',S:'#c3a3e0',D:'#a37fc9',P:'#ffb3d9',E:'#4a1c6b',H:'#ffffff',B:'#f2a1d9',N:'#c95fa8',M:'#4a2e63',W:'#fdf4ff',K:'#ec5f7e',T:'#7fc4ff','1':'#34124a','2':'#5a1e8a','3':'#8a2eb8','4':'#c94fd9','5':'#ff9ae0','6':'#ffd6f2','7':'#7fe8dc','8':'#e8a8ff'},
  spPh6:{O:'#6b3f2a',Y:'#ffe3b8',S:'#f2b47c',D:'#e08a4c',P:'#ffb3c2',E:'#3a2410',H:'#ffffff',B:'#ff9eb0',N:'#e8798a',M:'#6b3f2a',W:'#fffaf0',K:'#ec5f7e',T:'#7fc4ff','1':'#7a3a1e','2':'#e85d1f','3':'#f59a23','4':'#ffb84d','5':'#ffe27a','6':'#fff0a8','7':'#2a9d8f','8':'#ffd23f'},
};
CNAME.spGalaxy = "銀河披風喵"; CNAME.spSakura = "櫻花喵"; PH_IDS.forEach(id => { CNAME[id] = PH_NAMES[id]; });
CNAME.spCrown = "烈焰鳳凰喵";   // 舊版皇冠喵 id 相容（sprite 會轉成 spPh1）
const isSp = c => SP_IDS.includes(c);
const isPh = c => PH_IDS.includes(c);
function spMark(c, rows, kind){
  rows = rows.map(r=>[...r]);
  const put=(x,y,ch)=>{ if(rows[y] && rows[y][x] && rows[y][x]!=='.') rows[y][x]=ch; };
  const lie = kind==="loaf"||kind==="curl";
  if(c==="spSakura"){ // 頭上櫻花＋身上花瓣
    const cx = kind==="curl"?7:kind==="loaf"?17:10, cy = lie?1:2;
    [[cx,cy-1],[cx-1,cy],[cx+1,cy],[cx,cy+1]].forEach(([x,y])=>put(x,y,'F')); put(cx,cy,'f');
    [[5,13],[15,14],[7,16],[14,11]].forEach(([x,y])=>{ if(!lie) put(x,y,'F'); });
    if(lie) [[4,5],[12,6]].forEach(([x,y])=>put(x,y,'F'));
  }
  if(c==="spGalaxy"){ // 額頭金星＋胸口紫星
    const fx = kind==="curl"?6:kind==="loaf"?18:10, fy = 3;
    [[0,-1],[-1,0],[0,0],[1,0],[0,1]].forEach(([dx,dy])=>put(fx+dx,fy+dy,'5'));
    if(!lie){ [[0,-1],[-1,0],[0,0],[1,0],[0,1]].forEach(([dx,dy])=>put(10+dx,15+dy,'3')); put(10,15,'6'); }
  }
  if(isPh(c)){ // 額頭火焰印記＋胸口寶石；幼鳳寶寶大眼睛
    const fx = kind==="curl"?6:kind==="loaf"?18:10, fy = lie?3:3;
    [[0,-1,'5'],[-1,0,'4'],[0,0,'5'],[1,0,'4'],[0,1,'3']].forEach(([dx,dy,ch])=>put(fx+dx,fy+dy,ch));
    if(!lie){ put(10,14,'6'); put(9,15,'6'); put(10,15,'7'); put(11,15,'6'); put(10,16,'6'); }
    if(c==="spPh6" && !lie){ [4,14].forEach(ex=>{ for(let dy=0;dy<3;dy++) for(let dx=0;dx<3;dx++) put(ex+dx,5+dy,'E'); put(ex,5,'H'); put(ex+2,7,'H'); }); }
  }
  return rows.map(r=>r.join(''));
}
// ---- 鳳凰翅膀／尾羽／冠羽（照參考圖幾何，SVG 多邊形疊在貓身後）----
const PH_WING = [[0,2],[2,-5],[6,-11],[11,-15],[17,-17],[20,-14],[15,-10],[20,-7],[15,-3],[19,1],[13,3],[15,8],[9,7],[10,11],[4,9],[1,6]];
function phFeather(bx, by, ang, len, wid, col, dark, light, curve){
  const a = ang * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx;
  const pt = (t, off) => { const cx = bx + dx*len*t + px*(curve||0)*Math.sin(t*Math.PI)*len*.18,
      cy = by + dy*len*t + py*(curve||0)*Math.sin(t*Math.PI)*len*.18,
      w = t >= 1 ? .01 : wid * Math.pow(Math.sin(Math.PI*Math.min(1,.12+t*.95)), .75) * (1-t*.25);
    return [(cx+px*(w+off)).toFixed(2), (cy+py*(w+off)).toFixed(2), (cx-px*(w-off)).toFixed(2), (cy-py*(w-off)).toFixed(2)]; };
  const poly = (off, fill) => { const L = [], R = []; for(let i=0;i<=10;i++){ const q = pt(i/10, off); L.push(q[0]+","+q[1]); R.unshift(q[2]+","+q[3]); }
    return `<polygon points="${L.concat(R).join(" ")}" fill="${fill}"/>`; };
  const tipL = [], tipR = []; [.8,.9,1].forEach(t => { const q = pt(t, -.12); tipL.push(q[0]+","+q[1]); tipR.unshift(q[2]+","+q[3]); });
  const vein = []; for(let i=0;i<=8;i++){ const t = i/8*.92;
    vein.push((bx+dx*len*t+px*(curve||0)*Math.sin(t*Math.PI)*len*.18).toFixed(2)+","+(by+dy*len*t+py*(curve||0)*Math.sin(t*Math.PI)*len*.18).toFixed(2)); }
  return poly(.45, dark) + poly(0, col) + `<polygon points="${tipL.concat(tipR).join(" ")}" fill="${light}"/>`
    + `<polyline points="${vein.join(" ")}" fill="none" stroke="${dark}" stroke-width=".45" opacity=".55"/>`;
}
function phWing(side, sx, sy, pal, scale, dur){
  const xf = (pts, sc, ox, oy) => pts.map(([x,y]) => (side*(x*sc*scale+ox)).toFixed(2)+","+(y*sc*scale+oy).toFixed(2)).join(" ");
  let g = `<g transform="translate(${sx} ${sy})"><g>`
    + `<animateTransform attributeName="transform" type="rotate" values="${side*-5};${side*6};${side*-5}" dur="${dur}s" repeatCount="indefinite"/>`
    + `<polygon points="${xf(PH_WING,1.06,0,0)}" fill="${pal['1']}"/>`;
  [[1,pal['2'],0,0],[.76,pal['3'],-.5*side,1.2],[.52,pal['4'],-1*side,2.4],[.32,pal['5'],-1.2*side,3.4]]
    .forEach(([sc,col,ox,oy]) => { g += `<polygon points="${xf(PH_WING,sc,ox,oy)}" fill="${col}"/>`; });
  [[15,-10],[15,-3],[13,3]].forEach(n => { g += `<polyline points="${xf([[3,-1],n],1,0,0)}" fill="none" stroke="${pal['1']}" stroke-width=".5" opacity=".6"/>`; });
  return g + "</g></g>";
}
function phTail(cx, cy, pal, scale, n, dur){
  let g = `<g><animateTransform attributeName="transform" type="rotate" values="-3 ${cx} ${cy};3 ${cx} ${cy};-3 ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>`;
  for(let i=0;i<n;i++){ const t = n===1 ? 0 : (i/(n-1)-.5)*2, ang = 90 + t*64, len = (16-Math.abs(t)*2.5)*scale;
    const col = [pal['2'],pal['3'],pal['4']][i%3], bx = cx + t*6.5*scale, by = cy - Math.abs(t)*.8;
    g += phFeather(bx, by, ang, len, 2*scale, col, pal['1'], pal['5'], -t*.5);
    const a = ang*Math.PI/180, tx = bx + Math.cos(a)*len*.86, ty = by + Math.sin(a)*len*.86;
    g += `<rect x="${(tx-1).toFixed(2)}" y="${(ty-1).toFixed(2)}" width="2" height="2" fill="${pal['6']}"/><rect x="${(tx-.4).toFixed(2)}" y="${(ty-.4).toFixed(2)}" width=".8" height=".8" fill="${pal['7']}"/>`; }
  return g + "</g>";
}
function phCrest(cx, cy, pal, scale, n){
  let g = "";
  for(let i=0;i<n;i++){ const t = n===1 ? 0 : (i/(n-1)-.5)*2, ang = -90 + t*46, len = (8.5-Math.abs(t)*2.2)*scale;
    const col = [pal['4'],pal['3'],pal['5'],pal['3'],pal['4']][i%5], bx = cx + t*3.4*scale, by = cy + Math.abs(t)*1.4;
    g += phFeather(bx, by, ang, len, 1.35*scale, col, pal['1'], pal['6'], t*.4);
    const a = ang*Math.PI/180, tx = bx + Math.cos(a)*len, ty = by + Math.sin(a)*len;
    g += `<circle cx="${tx.toFixed(2)}" cy="${ty.toFixed(2)}" r="1.05" fill="${pal['6']}"/>`; }
  return g;
}
function phParticles(cx, cy, pal, mode){
  // mode: rise 火星上升／fall 聖光飄落／orbit 盤旋／twinkle 明滅
  const spots = [[-19,-6],[-14,4],[18,-8],[15,6],[-8,-13],[9,-14],[20,14],[-20,13]];
  return spots.map(([ox,oy],i) => {
    const x = cx+ox, y = cy+oy, col = i%4 ? pal['8'] : pal['6'], d = (1.6 + i*.37).toFixed(2), b = (-i*.53).toFixed(2);
    let anim = "";
    if(mode === "fall") anim = `<animateTransform attributeName="transform" type="translate" values="0 -3;0 5;0 -3" dur="${d}s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".2;1;.2" dur="${d}s" begin="${b}s" repeatCount="indefinite"/>`;
    else if(mode === "orbit") anim = `<animateTransform attributeName="transform" type="rotate" values="0 ${cx} ${cy};360 ${cx} ${cy}" dur="${(5+i*.8).toFixed(2)}s" begin="${b}s" repeatCount="indefinite"/>`;
    else if(mode === "twinkle") anim = `<animate attributeName="opacity" values=".15;1;.15" dur="${d}s" begin="${b}s" repeatCount="indefinite"/>`;
    else anim = `<animateTransform attributeName="transform" type="translate" values="0 4;0 -5;0 4" dur="${d}s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".2;1;.2" dur="${d}s" begin="${b}s" repeatCount="indefinite"/>`;
    return `<g>${anim}<path d="M${x} ${y-1.3}L${x+.45} ${y-.45}L${x+1.3} ${y}L${x+.45} ${y+.45}L${x} ${y+1.3}L${x-.45} ${y+.45}L${x-1.3} ${y}L${x-.45} ${y-.45}Z" fill="${col}"/></g>`;
  }).join("");
}
const PH_ANIM = {spPh1:{wing:1.5,tail:2.6,part:"rise"}, spPh2:{wing:1.9,tail:2.2,part:"rise"},
  spPh3:{wing:3.4,tail:4.2,part:"fall"}, spPh4:{wing:2.8,tail:3.6,part:"orbit"},
  spPh5:{wing:2.4,tail:3,part:"twinkle"}, spPh6:{wing:.95,tail:1.6,part:"rise"}};
function phoenixOverlay(svg, c, kind){
  const pal = SP_PAL[c], baby = c === "spPh6", an = PH_ANIM[c];
  const lie = kind === "loaf" || kind === "charge", curl = kind === "curl";
  // 錨點：坐姿中心 12.5；趴姿頭在右、捲姿頭在左（翅膀收小一點、尾羽縮短）
  const A = lie ? {cx:15, head:20.5, shY:10.5, shX:5.5, tailY:13.5, crestY:5, ws:.52, ts:.36, vb:"-3 -5 36 36"}
    : curl ? {cx:13.5, head:8.5, shY:9.5, shX:5.5, tailY:12.5, crestY:5, ws:.52, ts:.36, vb:"-4.5 -5 36 36"}
    : {cx:12.5, head:12.5, shY:15, shX:7.4, tailY:20, crestY:4.5, ws:baby?.6:.78, ts:baby?.5:.82, vb:"-11.5 -10 48 48"};
  let back = "";
  if(c === "spPh3" && !lie && !curl) back += `<circle cx="${A.cx}" cy="11" r="16.5" fill="none" stroke="${pal['9']}" stroke-width="2.2" opacity=".9"><animate attributeName="opacity" values=".55;.95;.55" dur="3.4s" repeatCount="indefinite"/></circle>`
    + `<circle cx="${A.cx}" cy="11" r="14.2" fill="none" stroke="${pal['4']}" stroke-width="1.1" opacity=".8"/>`;
  back += phTail(A.cx, A.tailY, pal, A.ts, baby ? 3 : 5, an.tail);
  back += phWing(-1, A.cx-A.shX, A.shY, pal, A.ws, an.wing) + phWing(1, A.cx+A.shX, A.shY, pal, A.ws, an.wing);
  back += phCrest(A.head, A.crestY, pal, baby ? .5 : lie||curl ? .45 : .68, baby ? 3 : 5);
  let front = phParticles(A.cx, lie||curl ? 9 : 12, pal, an.part);
  if(baby && !lie && !curl) front += `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -.7;0 0" dur="1.6s" repeatCount="indefinite"/>`
    + `<polygon points="3.5,26 5.5,22 8.5,25 11.5,22 14.5,25 17.5,22 21.5,26 20.5,31 16.5,33 8.5,33 4.5,31" fill="#fff6e8" stroke="${pal['1']}" stroke-width=".7"/>`
    + [[7.5,28.5],[15.5,30],[19.5,27.5]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="1.05" fill="${pal['4']}"/>`).join("") + "</g>";
  svg = svg.replace(/viewBox="[^"]*"/, `viewBox="${A.vb}"`);
  const gt = svg.indexOf(">");
  return svg.slice(0, gt+1) + back + svg.slice(gt+1).replace(/<\/svg>\s*$/, front + "</svg>");
}

// ---- 銀河披風喵 G3＋C1 經典垂落披風：肩扣金鍊固定、兩側自然垂到地面、波浪下襬＋金邊 ----
// 星冠（閃爍）＋小行星保留；披風從肩膀垂落（不再是一大片盾牌形），輕輕左右飄動、星星閃爍。
function galaxyOverlay(svg, kind){
  const pal = SP_PAL.spGalaxy;
  const lie = kind === "loaf" || kind === "charge", curl = kind === "curl";
  const A = lie ? {cx:15, head:20.5, vb:"-3 -5 36 36", s:.62, shY:9.5, hemY:20.5, half:15.5, clasp:7.2}
    : curl ? {cx:13.5, head:8.5, vb:"-4.5 -5 36 36", s:.62, shY:9.5, hemY:20.5, half:15.5, clasp:7.2}
    : {cx:12.5, head:12.5, vb:"-11.5 -10 48 48", s:1, shY:13.2, hemY:29.6, half:17.6, clasp:7.8};
  const cx=A.cx, s=A.s, shY=A.shY, hemY=A.hemY, half=A.half, cl=A.clasp;
  const f=v=>v.toFixed(2);
  // C1 披風輪廓：肩扣處窄、往下兩側自然張開垂到地面，下襬波浪
  const hemPts=[[-1,0],[-.74,-1.15],[-.48,.15],[-.24,-1.05],[0,.25],[.24,-1.05],[.48,.15],[.74,-1.15],[1,0]];
  const capePath=(inset,dy)=>{ const h=half-inset, c=cl-inset*.35, hy=hemY-Math.max(0,inset)*.22+Math.min(0,dy);
    let d=`M${f(cx-c)} ${f(shY+dy)} C${f(cx-h*.9)} ${f(shY+2.6*s+dy)} ${f(cx-h)} ${f(shY+(hy-shY)*.45+dy)} ${f(cx-h)} ${f(hy-1.6*s)}`;
    hemPts.forEach(([t,oy])=>{ d+=` L${f(cx+t*h)} ${f(hy+oy*s+dy)}`; });
    d+=` C${f(cx+h)} ${f(shY+(hy-shY)*.45+dy)} ${f(cx+h*.9)} ${f(shY+2.6*s+dy)} ${f(cx+c)} ${f(shY+dy)}`;
    d+=` Q${f(cx)} ${f(shY-2.4*s+dy)} ${f(cx-c)} ${f(shY+dy)} Z`;
    return d; };
  const star=(x,y,r,col,d,b)=>`<g><animate attributeName="opacity" values=".55;1;.55" dur="${d}s" begin="${b}s" repeatCount="indefinite"/><path d="M${x} ${y-r}L${x+r*.32} ${y-r*.32}L${x+r} ${y}L${x+r*.32} ${y+r*.32}L${x} ${y+r}L${x-r*.32} ${y+r*.32}L${x-r} ${y}L${x-r*.32} ${y-r*.32}Z" fill="${col}"/></g>`;
  let back = `<g><animateTransform attributeName="transform" type="rotate" values="-1.3 ${cx} ${shY};1.3 ${cx} ${shY};-1.3 ${cx} ${shY}" dur="3.6s" repeatCount="indefinite"/>`
    + `<path d="${capePath(-.7,.7)}" fill="${pal['1']}"/>`
    + `<path d="${capePath(0,0)}" fill="${pal['2']}"/>`
    + `<path d="${capePath(2.6*s,1.1*s)}" fill="${pal['3']}" opacity=".85"/>`
    + `<path d="${capePath(5.4*s,2.4*s)}" fill="${pal['4']}" opacity=".55"/>`;
  // 垂落褶皺：從肩扣往下襬的弧線
  [-1,1].forEach(sd=>{ [.55,.8].forEach((t,i)=>{
    back += `<path d="M${f(cx+sd*cl*.9)} ${f(shY+1*s)} Q${f(cx+sd*half*t)} ${f(shY+(hemY-shY)*.55)} ${f(cx+sd*half*(t+.08))} ${f(hemY-1.2*s)}" fill="none" stroke="${pal['1']}" stroke-width="${.5*s}" opacity=".55"/>`; }); });
  // 金邊：沿兩側＋波浪下襬
  let trim=`M${f(cx-cl)} ${f(shY)} C${f(cx-half*.9)} ${f(shY+2.6*s)} ${f(cx-half)} ${f(shY+(hemY-shY)*.45)} ${f(cx-half)} ${f(hemY-1.6*s)}`;
  hemPts.forEach(([t,oy])=>{ trim+=` L${f(cx+t*half)} ${f(hemY+oy*s)}`; });
  trim+=` C${f(cx+half)} ${f(shY+(hemY-shY)*.45)} ${f(cx+half*.9)} ${f(shY+2.6*s)} ${f(cx+cl)} ${f(shY)}`;
  back += `<path d="${trim}" fill="none" stroke="${pal['5']}" stroke-width="${.6*s}" stroke-linejoin="round"/>`;
  // 披風裡的星星（集中在兩側垂落面＋下襬上方，避開貓身）
  [[-14.5,19],[-12,24.5],[-15.5,27],[14.5,18.5],[12.5,24],[15.5,27.5],[-8,28.2],[8.5,28.4],[0,28.6],[-13.5,15.5],[13.5,15]].forEach(([ox,oy],i)=>{
    const x = lie||curl ? cx+ox*.82 : cx+ox, y = lie||curl ? shY+(oy-13.2)*.66 : oy;
    back += star(f(x),f(y),(i%3?1.35:1.9)*s,i%2?pal['6']:pal['5'],(1.8+i*.31).toFixed(2),(-i*.47).toFixed(2)); });
  back += `</g>`;
  // 兩側小行星（左粉、右金環）慢慢浮動
  const planet=(x,y,r,col,ring,d)=>`<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -1.4;0 0" dur="${d}s" repeatCount="indefinite"/><ellipse cx="${x}" cy="${y}" rx="${r*1.9}" ry="${r*.55}" fill="none" stroke="${ring}" stroke-width="${1.1*s}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${x-r*.35}" cy="${y-r*.3}" r="${r*.28}" fill="${pal['6']}" opacity=".8"/></g>`;
  if(!lie && !curl) back += planet(cx-19.5,9,2.6,pal['7'],pal['6'],3.6) + planet(cx+19.5,7,2.2,pal['8'],pal['5'],2.9);
  let front = "";
  // 肩扣＋金鍊（C1 固定方式）：坐姿兩肩金扣＋胸前垂鍊；趴／捲姿在頸邊一顆金扣
  const clasp=(x,y)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${1.45*s}" fill="${pal['5']}" stroke="${pal['1']}" stroke-width="${.45*s}"/><circle cx="${f(x)}" cy="${f(y)}" r="${.72*s}" fill="${pal['3']}"/><circle cx="${f(x-.28*s)}" cy="${f(y-.28*s)}" r="${.24*s}" fill="${pal['6']}"/>`;
  if(!lie && !curl){
    front += `<path d="M${f(cx-cl)} ${f(shY+.4)} Q${f(cx)} ${f(shY+4.6)} ${f(cx+cl)} ${f(shY+.4)}" fill="none" stroke="${pal['5']}" stroke-width=".72" stroke-linecap="round" stroke-dasharray="0.1 1.15"/>`
      + clasp(cx-cl,shY+.2) + clasp(cx+cl,shY+.2);
  } else {
    front += clasp(lie ? cx+5.6 : cx-5.6, shY+1.2);
  }
  // 金色星冠：三顆星＋底座，閃爍
  const hy = lie||curl ? 1.2 : .6, hx = A.head;
  front += `<g><animate attributeName="opacity" values=".75;1;.75" dur="2.2s" repeatCount="indefinite"/>`
    + star(hx-4.2*s,hy+1.6,1.7*s,pal['5'],1.7,0) + star(hx,hy-.6,2.4*s,pal['5'],2.2,-.6) + star(hx+4.2*s,hy+1.6,1.7*s,pal['5'],1.9,-1.1)
    + `<rect x="${hx-4.6*s}" y="${hy+2.4*s}" width="${9.2*s}" height="${.8*s}" fill="${pal['5']}"/></g>`;
  // 周圍金星閃爍
  [[-18,-2],[18,-4],[-14,30],[15,31]].forEach(([ox,oy],i)=>{ if(!lie&&!curl) front += star(cx+ox,oy+7,1.5,i%2?pal['6']:pal['5'],(1.6+i*.4).toFixed(2),(-i*.5).toFixed(2)); });
  svg = svg.replace(/viewBox="[^"]*"/, `viewBox="${A.vb}"`);
  const gt = svg.indexOf(">");
  return svg.slice(0, gt+1) + back + svg.slice(gt+1).replace(/<\/svg>\s*$/, front + "</svg>");
}
const SPECIAL = ["star","pj"].concat(BD_IDS, PC_IDS, QN_IDS, Q2_IDS, SP_IDS);   // 特別的貓：要完成條件才能選（例如填問卷）
const PC_YS = [["#efe3d3","#d7c3a8"],["#ffc68c","#f0a060"],["#c9ccd8","#a3a7b9"],["#ffffff","#e4e0ea"],["#a8775e","#8a5e48"],["#4a4452","#37323e"],["#e8c9a0","#b98d5c"],["#ffd6c8","#f4aa96"],["#fff0b0","#efd36c"],["#cdeedd","#9fd5bc"],["#d2e6fb","#9fc4ec"],["#e2d8f6","#bcaee6"]];
const palOf = c => isSp(c) ? SP_PAL[c] : c==="off" ? Object.assign({}, PAL.white, OFF_PAL) : isQ2(c) ? Q2_PAL[c] : isQn(c) ? qnPal(c) : isPc(c) ? Object.assign({}, PAL.orange, {O:'#4a3428', Y: PC_YS[+c.slice(2)-1][0], S: PC_YS[+c.slice(2)-1][1], D: PC_YS[+c.slice(2)-1][1], M:'#4a3428'}) : isBd(c) ? bdPal(c) : c==="white" ? Object.assign({},PAL.white,{S:'#a9a4b6',D:'#a9a4b6'}) : PAL[c];
function siameseMark(rows){
  rows = rows.map(r=>[...r]);
  const put=(x,y)=>{ if(rows[y] && rows[y][x] && rows[y][x]!=='.') rows[y][x]='S'; };
  for(let y=0;y<=3;y++){ for(let x=3;x<=6;x++) put(x,y); for(let x=14;x<=17;x++) put(x,y); }
  for(let y=13;y<=17;y++){ for(let x=18;x<=20;x++) put(x,y); }
  for(let y=17;y<=19;y++){ for(let x=3;x<=20;x++){ if(rows[y][x]==='D'||rows[y][x]==='W') rows[y][x]='S'; } }
  for(let y=7;y<=9;y++){ for(let x=8;x<=12;x++){ if(rows[y][x]==='Y') rows[y][x]='S'; } }
  return rows.map(r=>r.join(''));
}
function siameseLie(rows, kind){   // 趴著/捲著的暹羅：耳朵和臉罩還在
  rows = rows.map(r=>[...r]);
  const put=(x,y)=>{ if(rows[y] && rows[y][x] && rows[y][x]==='Y') rows[y][x]='S'; };
  if(kind==="loaf"){ for(let y=0;y<=2;y++){ for(let x=14;x<=17;x++) put(x,y); for(let x=19;x<=22;x++) put(x,y); }
    for(let y=4;y<=8;y++) for(let x=17;x<=22;x++) put(x,y); }
  else { for(let y=0;y<=2;y++){ for(let x=5;x<=8;x++) put(x,y); for(let x=9;x<=12;x++) put(x,y); }
    for(let y=4;y<=7;y++) for(let x=4;x<=9;x++) put(x,y); }
  return rows.map(r=>r.join(''));
}
function baseSit(c, face){
  let r = setEyes(c==="black"||c==="calico"||c==="cow"||c==="siamese"||c==="q2star"||c==="q2game"||c==="q2gold" ? plain(sit) : sit, face);
  if(c==="white"||c==="calico"||c==="cow") r = calicoize(r);
  if(c==="siamese") r = siameseMark(r);
  if(isQ2(c)) r = q2Mark(c, r);
  if(isSp(c)) r = spMark(c, r, "sit");
  if(c==="star") r = starMark(r);
  return r;
}
const cache = {};
// ---- 斷線喵（off）：白貓換成黑白灰線稿色，右上角一個斷掉的 Wi-Fi（g.offW，外面包 .offLive 時會動）----
const OFF_PAL = {O:'#2b2b2b',Y:'#ffffff',S:'#cfcfcf',D:'#e6e6e6',E:'#202020',W:'#ffffff',P:'#cfcfcf',B:'#dcdcdc',N:'#9a9a9a',M:'#2b2b2b',K:'#888888',H:'#ffffff',T:'#bdbdbd'};
function offWifi(dx, dy){
  const R = (x, y, c, cl) => `<rect class="${cl}" x="${x + dx}" y="${y + dy}" width="1.02" height="1.02" fill="${c}"/>`, o = '#2b2b2b', r = '#e0607e';
  let g = '<g class="offW">';
  [[19,1],[20,0],[21,0],[22,0],[23,1]].forEach(([x,y]) => g += R(x, y, o, 'ow3'));
  [[20,2],[21,1.6],[22,2]].forEach(([x,y]) => g += R(x, y, o, 'ow2'));
  g += R(21, 3.4, o, 'ow1');
  [[24,0],[23,1],[22,2],[21,3],[20,4]].forEach(([x,y]) => g += R(x, y, r, 'owX'));
  return g + '</g>';
}
function offSprite(kind, opts){
  const wp = palOf("white"); let sv = sprite("white", kind, opts);
  const map = {}; for(const k in OFF_PAL){ if(wp[k] && !map[wp[k]]) map[wp[k]] = OFF_PAL[k]; }
  sv = sv.replace(/fill="(#[0-9a-fA-F]{3,6})"/g, (m, c) => `fill="${map[c] || map[c.toLowerCase()] || c}"`);
  // Wi-Fi 放在畫面的右上角（坐著的貓剛好在耳朵旁邊；趴著、捲著的貓上面有空位，放在頭上方）
  const vb = (sv.match(/viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/) || []).slice(1).map(Number);
  let dx = 0, dy = 0;
  if(vb.length === 4 && (kind === "loaf" || kind === "curl")){ dx = vb[0] + vb[2] - 25 - 1; dy = vb[1] + 0.5 + 1; }
  return sv.replace('</svg>', offWifi(dx, dy) + '</svg>');
}
// ---- 狀態牌姿勢：每個狀態一個專屬 kind（底圖表情＋道具），43 隻貓共用同一套道具疊上去 ----
// free 有空＝揮手（wave）、sleep 睡覺中＝捲著睡（curl）用既有的；其餘在這裡補道具
const ST_BASE = { work:"normal", meeting:"normal", drive:"normal", busy:"surprised", eat:"happy", bath:"happy", out:"wave", game:"happy", charge:"loaf" };
const PROP_PAL = {O:'#5a3b2e',N:'#8a5a3a',n:'#b07a4a',Y:'#ffd35c',W:'#ffffff',E:'#2b1d18',s:'#8a97a8',G:'#7fd08a',g:'#3fae6a',B:'#a8dcff',K:'#ff8fab',P:'#9b8cf0'};
const PROPS = {
  work:    { at:"bottom", rows:["...OO....OO...","..O..OOOO..O..",".OOOOOOOOOOOO.","ONNNNNNNNNNNNO","ONnnnnnnnnnnNO","OOOOOOYYOOOOOO","ONNNNNNNNNNNNO",".OOOOOOOOOOOO."] },   // 公事包
  meeting: { at:"topright", rows:[".OOOOOOOOOO.","OWWWWWWWWWWO","OWEOWEOWEWWO","OWWWWWWWWWWO",".OOOOOOOOOO.","..OO........","...O........"] },   // 對話泡泡
  drive:   { at:"bottom", rows:["..OOOOOOOOO..",".OsssssssssO.","OsO.......OsO","OsO...O...OsO",".OsOOOOOOOsO.","..Os.....sO..","...OOOOOOO..."] },   // 方向盤
  busy:    { at:"topright", rows:["..OOOOO..",".OYYYYYO.","OYOWWWOYO","OYWWOWWYO","OYWWEEWYO","OYWWWWWYO","OYOWWWOYO",".OYYYYYO.","..OOOOO.."] },   // 時鐘
  eat:     { at:"bottom", rows:["..B...B...B...",".B...B...B....","..OOOOOOOOOO..",".OWWKWWKWWWO..","ONNNNNNNNNNNO.",".ONnnnnnnnnNO.","..OOOOOOOOOO.."] },   // 飯碗（冒熱氣）
  bath:    { at:"top", rows:[".OO....OO....OO..","OWBO..OWWBO.OWBO.","OBBBO.OBBBOOBBBO.",".OOO...OOO..OOO..","..OO......OO....."] },   // 泡泡
  out:     { at:"bottom", rows:["...OO..OO...","..O..OO..O..",".OOOOOOOOOO.","OGGGGGGGGGGO","OGgGGGGGGgGO","OGGGYYYYGGGO","OGGGGGGGGGGO",".OOOOOOOOOO."] },   // 出門包包
  game:    { at:"bottom", rows:[".OOO......OOO.","OPPPOOOOOOPPPO","OPPEPPPPPPKPPO","OPPPPPPPPPBPPO",".OOPPPPPPPPOO.","..OO......OO.."] },   // 遊戲手把
  charge:  { at:"charge", rows:[".OOOOOOOO....","OGGGGYGGO....","OGGGYYGGGOO..","OGGYYGGGGOO..","OGGYGGGGGOO..","OGGGGGGGO....",".OOOOOOOO...."] },   // 電池（趴著充電）
};
// 道具要疊在哪：依貓種的畫布比例算錨點（中心 x、腳底、頭頂、右緣、縮放）
function propAnchor(c, vb, kind){
  const [x0, y0, W, H] = vb;
  let cx = .48, bottom = .88, top = .03, right = .97, s = W / 25;
  if(isPc(c)){ cx = .48; bottom = .90; s = W / 24; }
  else if(isBd(c)){ cx = .50; bottom = .97; s = W / 26; }
  else if(isQn(c)){ cx = .50; bottom = .96; s = W / 28; }
  else if(c === "pj"){ cx = .39; bottom = .84; s = W / 29; }
  else if(isPh(c)){ cx = .5; bottom = kind === "charge" ? .72 : .8; top = .16; right = .86; s = W / 48; }
  if(kind === "charge"){ top = .22; right = c === "off" ? .80 : .94; }   // 電池放在趴著的背右上方
  if(c === "off" && (kind === "meeting" || kind === "busy")){ right = .82; top = .14; }   // 避開斷線喵右上角的 Wi-Fi
  return { cx: x0 + W * cx, bottom: y0 + H * bottom, top: y0 + H * top, right: x0 + W * right, s };
}
function propOverlay(svg, c, kind){
  const prop = PROPS[kind]; if(!prop || !svg) return svg;
  const vb = (svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/) || []).slice(1).map(Number);
  if(vb.length < 4) return svg;
  const a = propAnchor(c, vb, kind), rows = prop.rows, w = Math.max(...rows.map(r => r.length)), h = rows.length;
  const x = prop.at === "bottom" || prop.at === "top" ? a.cx - w * a.s / 2 : a.right - w * a.s;
  const y = prop.at === "bottom" ? a.bottom - h * a.s : a.top;
  let g = `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${a.s.toFixed(3)})" shape-rendering="crispEdges">`;
  rows.forEach((row, ry) => [...row].forEach((ch, rx) => { const col = PROP_PAL[ch]; if(col) g += `<rect x="${rx}" y="${ry}" width="1.02" height="1.02" fill="${col}"/>`; }));
  return svg.replace(/<\/svg>\s*$/, g + "</g></svg>");
}
// ---- 貓咪換裝・帽子（11 款）：像素圖疊在頭上，姿勢/狀態/心情共用同一套錨點 ----
// rows 最下面一排是帽緣（貼著頭頂）；dx/dy 微調位置，w 是帽子寬度（像素圖格子）
const HATS = {
  bow:    { name:"蝴蝶結", w:12, dx:3, dy:-1, pal:{O:'#4a3428',K:'#ff7fa5',D:'#e85a86',W:'#ffffff'}, rows:[
    "...OOO....OOO...","..OKKKO..OKKKO..",".OKWKKKOOKKKKKO.",".OKKKKKODDKKKKO.","..OKKKO..OKKKO..","...OOO....OOO..."] },
  beanie: { name:"毛帽", w:15, pal:{O:'#4a3428',K:'#ff8fab',T:'#3fb8a8',t:'#2f9484',W:'#fffaf2',w:'#e8ded2'}, rows:[
    "......OOOO......",".....OKKKKO.....","....OOOOOOOO....","...OTTTTTTTTO...","..OTtTTtTTtTTO..","..OOOOOOOOOOOO..",".OWWWWWWWWWWWWO.",".OWwWWwWWwWWwWO.","..OOOOOOOOOOOO.."] },
  crown:  { name:"皇冠", w:14, dy:.2, pal:{O:'#4a3428',Y:'#ffd45c',y:'#e8a83a',p:'#ff8fab',b:'#7fc4ff',r:'#ff6f6f'}, rows:[
    ".O....OO....O...",".OO...OO...OO...",".OYO..OYO..OYO..",".OYYO.OYYO.OYYO.",".OYYYYYYYYYYYYO.",".OYpYbYrYpYYYYO.",".OYYYYYYYYYYYYO.","..OOOOOOOOOOOO.."] },
  santa:  { name:"聖誕帽", w:14, dx:1, pal:{O:'#4a3428',R:'#e2574c',D:'#b8323f',W:'#fff6f0'}, rows:[
    "..........OO....",".........OWWO...",".......OOOWWO...","......ORRDOO....",".....ORRRDO.....","....ORRRRRDO....",".OOORRRRRRDOOO..","OWWWWWWWWWWWWO..","OWWWWWWWWWWWWO..",".OOOOOOOOOOOO..."] },
  chef:   { name:"廚師帽", w:15, pal:{O:'#4a3428',W:'#ffffff',w:'#e3d5c2'}, rows:[
    "..OOOO....OOOO..",".OWWWWO..OWWWWO.","OWWWWWWOOWWWWWWO","OWwWWWWWWWWWWwWO",".OWWWWWWWWWWWWO.","..OOOOOOOOOOOO..","..OWWWWWWWWWWO..","..OwWWwWWwWWwO..","..OOOOOOOOOOOO.."] },
  fisher: { name:"漁夫帽", w:16, pal:{O:'#4a3428',N:'#e8c48f',n:'#cfa96a',B:'#a8763e'}, rows:[
    "....OOOOOOOO....","...ONNNNNNNNO...","..ONnNNNNNNnNO..","..OBBBBBBBBBBO..",".ONNNNNNNNNNNNO.","ONNNNNNNNNNNNNNO",".OOOOOOOOOOOOOO."] },
  wreath: { name:"花圈", w:16, dy:-.6, pal:{O:'#4a3428',P:'#ff9eb8',K:'#ff6f91',Y:'#ffd45c',G:'#58b368',g:'#3f9152'}, rows:[
    ".G..P...G...Y.G.","PKGGYKPPKGGYKPPG","GPKPPKGGPKPPKGG.",".gPPgKKgPPgKKg.."] },
  grad:   { name:"學士帽", w:17, pal:{O:'#241f28',K:'#35303e',Y:'#ffd45c'}, rows:[
    "OOOOOOOOOOOOOOOO","OKKKKKKKKKKKKKKO",".OOOOOOOOOOOOOO.","...OKKKKKKKKKO.Y","...OKKKKKKKKKO.Y","...OOOOOOOOOO..Y"] },
  wizard: { name:"巫師帽", w:15, pal:{O:'#35245e',P:'#7a4fd0',p:'#5f3ab0',Y:'#ffd45c'}, rows:[
    ".......OO.......","......OPPO......","......OPpO......",".....OPPPPO.....",".....OPPYPO.....","....OPPPPPPO....","....OPpPPPPO....","...OPPPPPPPPO...","..OPPPPPPPPPPO..",".OOOOOOOOOOOOOO.","OPPPPPPPPPPPPPPO",".OOOOOOOOOOOOOO."] },
  frog:   { name:"青蛙帽", w:15, pal:{O:'#2f5a2a',G:'#58c24a',g:'#3fa032',W:'#ffffff',E:'#2b1d18'}, rows:[
    "..OOO......OOO..",".OWEWO....OWEWO.",".OWWWO....OWWWO.","..OGGOOOOOOGGO..",".OGGGGGGGGGGGGO.","OGgGGGGGGGGGGgGO","OGGGWGGGGGGWGGGO",".OOOOOOOOOOOOOO."] },
  straw:  { name:"草帽", w:16, pal:{O:'#6b4f2a',Y:'#f2d98c',y:'#dcbd66',P:'#ff8fab'}, rows:[
    "....OOOOOOOO....","...OYYYYYYYYO...","..OYYYYYYYYYYO..","..OPPPPPPPPPPO..",".OOOOOOOOOOOOOO.","OYyYYYYYYYYYYyYO",".OOOOOOOOOOOOOO."] },
  pjcap:  { name:"睡帽", price:100, w:20, dx:1, dy:1.5, pal:{O:'#5a4a63',J:'#a9c6f2',I:'#ffffff',Q:'#ffe27a'}, rows:[
    "...........OOO.........",
    ".........OOJJJOO.......",
    "........OJJJIJJJO......",
    ".......OJJJJJJJJJO.....",
    ".......OJJJJJJJJIJJO....",
    ".......OIIIIIIIIIIIOJO..",
    "......OIIIIIIIIIIIIIOJO.",
    "......OOOOOOOOOOOOOOOJO.",
    "....................OO.",
    "...................OQQO",
    "...................OQIO",
    "....................OO."] },
};
const HAT_IDS = Object.keys(HATS);
// 頭部錨點 [中心x, 帽緣y, 寬度倍率, 外框留白]（座標是像素圖格子，不含留白；同聖誕帽 xmHatSpec 的座標系）
function hatAnchor(c, kind){
  if(isQn(c)){   // 女王畫布有披風、裁切不同，座標是拿掉皇冠後的絕對格子（pad 0）
    if(kind === "curl") return [8.5, 4.8, .85, 0];
    if(kind === "loaf" || kind === "charge") return [19.5, 5.2, .85, 0];
    return [14.5, 5.2, 1, 0]; }
  if(kind === "curl") return [8.5, 3.8, .85, 3];
  if(kind === "loaf" || kind === "charge") return [18.5, 4.2, .85, 3];
  if(isPc(c)) return [22, 9, 2, 1];
  if(isBd(c)) return [13, 7, 1.15, 1];
  return [10.5, 4.2, 1, 2];
}
function hatOverlay(svg, c, kind, hat){
  const def = HATS[hat]; if(!def || !svg) return svg;   // 雪之女王喵選帽時皇冠已先拿掉（sprite xm），帽子照戴
  const [cx, by, mul, pad] = hatAnchor(c, kind);
  const gw = Math.max(...def.rows.map(r => r.length)), gh = def.rows.length;
  const w = def.w * mul - (hat === "pjcap" && (kind === "loaf" || kind === "curl" || kind === "charge") ? 2 : 0), k = w / gw;   // 睡帽趴著/捲著縮小約2格寬、1格高，貼合頭型露出自己的耳朵；站姿不變
  let g = `<g transform="translate(${(cx + (def.dx || 0) * mul + pad).toFixed(2)} ${(by + (def.dy || 0) * mul + pad).toFixed(2)}) scale(${k.toFixed(3)}) translate(${-gw / 2} ${-gh})" shape-rendering="crispEdges">`;
  def.rows.forEach((row, y) => [...row].forEach((ch, x) => { const col = def.pal[ch]; if(col) g += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${col}"/>`; }));
  return (svg.includes('style="overflow:visible"') ? svg : svg.replace("<svg ", '<svg style="overflow:visible" ')).replace(/<\/svg>\s*$/, g + "</g></svg>");
}

// ---- 貓咪換裝・服飾（紅圍巾／圓框眼鏡／毛衣／睡衣）：三部位可同時穿，與帽子共存 ----
// 疊加順序：衣服 → 圍巾 → 眼鏡 → 帽子 → 狀態道具
// 睡姿衣服：不是蓋毯子，而是穿在身上——領口貼著脖子、袖子包住前腳上半部，
// 下擺沿著趴著/捲著的身體輪廓收邊，頭、腳掌和尾巴都露在衣服外。
// A 主色、a 深色紋路、C 領口/袖口/下擺、D 小圖案；毛衣和睡衣共用衣型、換配色。
const LIE_CLOTHES = {
  loaf: [   // 趴著：頭在右邊，領口和袖子在右側，後背往左收成圓弧
    "......OOOOOOOOOOOO......",
    "....OOAAAAAAAAAAAAAAOO..",
    "...OAAaAAaAAaAAaAAAACCO.",
    "..OAAAAAAAAAAAAAAAAACCO.",
    ".OAaAAaAAaAAaAAaAAACO...",
    "OAADAAAAADAAAAAAAO....",
    "OAAAAAAAAAAAAAAAAAOAAO..",
    "OAAaAAaAAaAAaAAaAAOAAO..",
    ".OAAAAAAAAAAAAAAAAOAAO..",
    ".OAaAAaAAaAAaAAaAAOCCO..",
    ".OAAAAAAAAAAAAAAAAOCCO..",
    "..OaAaAaAaAaAaAaAaAOOOO.",
    "..OCCCCCCCCCCCCCCCO.....",
    "...OOOOOOOOOOOOOOO......"],
  curl: [   // 捲著：頭在左邊，領口在左上，袖子垂在左下，身體往右捲成圓弧
    "........OOOOOOOOOO......",
    "......OOAAAAAAAAAAOO....",
    ".......OCCaAAaAAaAAAAAO.",
    "......OCAAAAAAAAAAAAAAO.",
    ".....OAAAAAAAAAAAAAAAACO",
    "....OAAADAAAAADAAAAAAAAO",
    "....OAAaAAaAAaAAaAAAAAAO",
    "..OOOAAAAAAAAAAAAAAAAAAO",
    ".OAAAOAAaAAaAAaAAaAAAAAO",
    ".OCCCOaAaAaAaAaAaAaAAAO.",
    "..OOOOCCCCCCCCCCCCCCCO...",
    "....OCCCCCCCCCCCCCCCO...",
    ".....OOOOOOOOOOOOOOO....",
    "........................"],
};
const OUTFITS = {
  neck: { scarf: { name:"紅圍巾", w:17, pal:{O:'#4a3428',R:'#e2574c',r:'#b8323f'}, rows:[
    ".OOOOOOOOOOOOOOO.","ORrRRrRRrRRrRRrRO",".OOOOOOOOOOOOOOO.",
    ".............ORRO",".............ORrO",".............OOOO"] } },
  glasses: { round: { name:"圓框眼鏡", w:17, pal:{O:'#4a3428'}, rows:[
    ".OOOO.......OOOO.","O....O.....O....O","O....OOOOOOO....O","O....O.....O....O",".OOOO.......OOOO."] } },
  clothes: {
    sweater: { name:"毛衣", w:16, pal:{O:'#4a3428',T:'#3fb8a8',t:'#2f9484',W:'#fffaf2',A:'#3fb8a8',a:'#2f9484',C:'#fffaf2',D:'#fffaf2'}, rows:[
      ".OOOOOOOOOOOOOO.","OTtTTtTTtTTtTTTO","OTTTTTTTTTTTTTTO","OWWWWWWWWWWWWWWO","OTTTTTTTTTTTTTTO",".OOOOOOOOOOOOOO."],
      lie:LIE_CLOTHES },
    pajama: { name:"睡衣", price:100, w:16, topExtend:1, pal:{O:'#5a4a63',J:'#a9c6f2',I:'#ffffff',U:'#ffd35c',I:'#ffffff',A:'#a9c6f2',a:'#ffffff',C:'#ffffff',D:'#ffd35c'}, rows:[
      ".OOOOOOOOOOOOOO.","OIIIIIIIIUIIIIIO","OJJJJJJJUJJJJJJO","OIIIIIIIIUIIIIIO","OJJJJJJJUJJJJJJO","OIIIIIIIIUIIIIIO",".OOOOOOOOOOOOOO."],
      lie:{ loaf:["......OOOOOOOOOOOO......","....OOAAAAAAAAAAAAAAOO..","....OOIIIIIIIIIIIIIIOO..","...OAAAAAAAAAAAAAAAACCO.","..OIIIIIIIIIIIIIIIIICCO.",".OAAAAAAAAAAAAAAAAACO...","OIIDIIIIIDIIIIIIIO....","OAAAAAAAAAAAAAAAAAOAAO..","OIIIIIIIIIIIIIIIIIOIIO..",".OAAAAAAAAAAAAAAAAOAAO..",".OIIIIIIIIIIIIIIIIOCCO..",".OAAAAAAAAAAAAAAAAOCCO..","..OIIIIIIIIIIIIIIIIOOOO.","..OAAAAAAAAAAAAAAAAOOOO.","..OIIIIIIIIIIIIIIIIOOOO.","..OCCCCCCCCCCCCCCCO.....","...OOOOOOOOOOOOOOO......"], curl:["........OOOOOOOOOO......","......OOAAAAAAAAAAOO....","......OOIIIIIIIIIIOO....",".......OCCAAAAAAAAAAAAO.","......OCIIIIIIIIIIIIIIO.",".....OAAAAAAAAAAAAAAAACO","....OIIIDIIIIIDIIIIIIIIO","....OAAAAAAAAAAAAAAAAAAO","..OOOIIIIIIIIIIIIIIIIIIO",".OAAAOAAAAAAAAAAAAAAAAAO",".OCCCOIIIIIIIIIIIIIIIIO.","..OOOAAAAAAAAAAAAAAAAAO.","..OOOOCCCCCCCCCCCCCCCO..","....OCCCCCCCCCCCCCCCO...",".....OOOOOOOOOOOOOOO....","........................"] } },
    xmas: { name:"聖誕毛衣", price:100, w:16, pal:{O:'#4a3428',A:'#d94f4f',a:'#b8323f',C:'#fffaf2',D:'#2e9e5b',G:'#2e9e5b',Y:'#ffd36b',N:'#8a5a2e'}, rows:[
      ".OOOOOOOOOOOOOO.","OAAaAAaCCCCaAAaO","OCCCCCCCYCCCCCCO","OAAAAAAGGGaAAAAO","OAaAGGGNNGGGaAaO",".OOOOOOOOOOOOOO."],
      lie:LIE_CLOTHES },
  },
};
function validOutfit(o){
  if(!o || typeof o !== "object") return null;
  const out = {};
  for(const slot in OUTFITS) if(OUTFITS[slot][o[slot]]) out[slot] = o[slot];
  return Object.keys(out).length ? out : null;
}
// 服飾錨點（SVG 絕對座標）：cx 頭/身體中心、eyeY 眼睛上緣、neckY 脖子、clothY 衣服上緣、mul 倍率
function outfitAnchor(c, kind, xm){
  const lie = kind === "loaf" || kind === "charge", curl = kind === "curl";
  const dy = (lie || curl) && !xm ? (isBd(c) ? 5 : c === "pj" ? 4 : 0) : 0;   // 壽星/睡衣貓趴著時頭上小帽子補的列數
  const qdy = xm ? -3 : 0;   // 女王戴選的帽子時冰晶皇冠拿掉，裁切後整隻貓上移 3 格，服飾錨點要跟著上移
  if(isQn(c) && lie) return { cx:19.5, eyeY:8.6+qdy, neckCx:19, neckY:11.8+qdy, clothCx:8.8, clothY:6.0+qdy, mul:.7, clothSx:1.34, clothSy:1.42, lie:"loaf" };
  if(isQn(c) && curl) return { cx:8.5, eyeY:8.8+qdy, neckCx:8, neckY:11.6+qdy, clothCx:15.6, clothY:4.7+qdy, mul:.7, clothSx:1.08, clothSy:1.38, lie:"curl", glassMul:.82 };
  if(lie) return { cx:21.5, eyeY:7.6+dy, neckCx:21.5, neckY:11.6+dy, clothCx:10.2, clothY:5.0+dy, mul:.72, clothSx:1.32, clothSy:1.42, lie:"loaf" };
  if(curl) return { cx:10.5, eyeY:7.5+dy, neckCx:8, neckY:11.4+dy, clothCx:17.8, clothY:4.8+dy, mul:.72, clothSx:1.10, clothSy:1.38, lie:"curl", glassMul:.82 };
  if(isPc(c)) return { cx:23, eyeY:14.6, neckY:24.6, clothY:27, mul:1.9, clothSy:.9 };
  if(isBd(c)) return { cx:14, eyeY:12.6, neckY:20.2, clothY:21.6, mul:1.12, clothSy:.85 };
  if(isQn(c)) return { cx:14.5, eyeY:8.8+qdy, neckY:15.6+qdy, clothY:16.9+qdy, mul:1, clothSy:.85 };
  if(c === "pj") return { cx:12.5, eyeY:7.4, neckY:15.2, clothY:16.2, mul:1, clothSy:.85 };
  return { cx:12.5, eyeY:7.2, neckY:13.4, clothY:14.8, mul:1, clothSy:.88 };
}
function outfitDraw(def, cx, topY, mul, sx, sy){
  const gw = Math.max(...def.rows.map(r => r.length)), k = def.w * mul / gw;
  let g = `<g transform="translate(${cx.toFixed(2)} ${topY.toFixed(2)}) scale(${(k*(sx||1)).toFixed(3)} ${(k*(sy||1)).toFixed(3)}) translate(${-gw/2} 0)" shape-rendering="crispEdges">`;
  def.rows.forEach((row, y) => [...row].forEach((ch, x) => { const col = def.pal[ch]; if(col) g += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${col}"/>`; }));
  return g + "</g>";
}
function outfitOverlay(svg, c, kind, outfit, xm){
  const o = validOutfit(outfit); if(!o || !svg) return svg;
  const a = outfitAnchor(c, kind, xm);
  let g = "";
  if(o.clothes){ const def = OUTFITS.clothes[o.clothes];
    const cdef = a.lie && def.lie ? Object.assign({}, def, {rows:def.lie[a.lie]}) : def;
    const up = def.topExtend ? def.w * a.mul / Math.max(...cdef.rows.map(r => r.length)) * (a.clothSy || 1) * def.topExtend : 0;   // 上緣往上延伸，下擺不動
    g += outfitDraw(cdef, a.clothCx || a.cx, a.clothY + (def.dy || 0) - up, a.mul, a.clothSx, a.clothSy); }
  if(o.neck) g += outfitDraw(OUTFITS.neck[o.neck], a.neckCx || a.cx, a.neckY, a.mul * (a.lie ? .55 : 1));
  if(o.glasses) g += outfitDraw(OUTFITS.glasses[o.glasses], a.cx, a.eyeY, a.mul * (a.glassMul || 1));
  return (svg.includes('style="overflow:visible"') ? svg : svg.replace("<svg ", '<svg style="overflow:visible" ')).replace(/<\/svg>\s*$/, g + "</svg>");
}
function sprite(c, kind, opts){
  const outfit = opts && validOutfit(opts.outfit);
  if((outfit || (opts && HATS[opts.hat])) && !ST_BASE[kind]){
    const hk = c + kind + (opts.hat||"") + JSON.stringify(outfit||{}) + (opts.moodFace||"") + (opts.soft?'s':'') + (opts.plain?'p':'') + (opts.xm?'x':'');
    if(cache[hk]) return cache[hk];
    let sv = sprite(c, kind, Object.assign({}, opts, { hat: null, outfit: null, xm: HATS[opts.hat] ? 1 : opts.xm }));   // 戴帽子時原本的睡帽/派對帽/草帽先拿掉
    if(outfit) sv = outfitOverlay(sv, c, kind, outfit, HATS[opts.hat] || opts.xm);
    if(HATS[opts.hat]) sv = hatOverlay(sv, c, kind, opts.hat);
    return cache[hk] = sv; }
  const mf = opts && FACE_KINDS.includes(opts.moodFace) ? opts.moodFace : null;   // 心情臉：只換表情，狀態姿勢/道具照舊
  const mfK = mf ? "m" + mf : "";
  if(ST_BASE[kind]){ const k0 = c + kind + (opts&&opts.hat||"") + JSON.stringify((opts&&validOutfit(opts.outfit))||{}) + mfK + (opts&&opts.soft?'s':'') + (opts&&opts.plain?'p':'') + (opts&&opts.xm?'x':'');
    return cache[k0] || (cache[k0] = propOverlay(sprite(c, ST_BASE[kind], opts), c, kind)); }
  if(c === "off"){ const k2 = "off" + kind + mfK + (opts&&opts.soft?'s':'') + (opts&&opts.plain?'p':''); return cache[k2] || (cache[k2] = offSprite(kind, opts)); }
  if(c === "spCrown") c = "spPh1";   // 舊版皇冠喵改成烈焰鳳凰喵
  c = COLORS.includes(c) || SPECIAL.includes(c) ? c : "orange";
  const xm = !!(opts && opts.xm);
  const key = c+kind+mfK+(opts&&opts.soft?'s':'')+(opts&&opts.plain?'p':'')+(xm?'x':'');
  if(cache[key]) return cache[key];
  if(isBd(c)) return cache[key] = bdSprite(c, kind, opts && opts.plain, xm, mf);
  let pal = palOf(c);
  if(opts && opts.soft) pal = Object.assign({}, pal, {O: pal.D});
  if(isPc(c)){ if(kind==="curl" || kind==="loaf") return cache[key] = pix(lieFace(kind==="curl" ? CURL : LOAF, kind, mf), pal, {pad: 3});   // 乞丐貓睡著也要趴下（以前只閉眼坐著）
    return window.PoorCat ? PoorCat.sprite(c, kind, opts, opts && opts.look) : sprite("orange", kind, opts); }
  if(isQn(c)){ let qp = qnPal(c); if(opts && opts.soft) qp = Object.assign({}, qp, {O: qp.D});
    const qr = kind === "wave" ? wave(baseSit("white", mf || "happy")) : kind === "loaf" || kind === "curl" ? lieFace(kind === "loaf" ? LOAF : CURL, kind, mf) : setEyes(sit, mf || (FACE_KINDS.includes(kind) ? kind : "normal"));
    return cache[key] = qnTwinkle(pix(qnMark(qr.map(r => r.replace(/S/g, 'Y')), kind, xm), qp, {pad: 1})); }   // xm＝戴選的帽子，冰晶皇冠先拿掉
  let rows;
  if(c==="pj" && kind!=="loaf" && kind!=="curl") return cache[key] = pix(pjMark(kind==="wave" ? wave(baseSit(c, mf || "happy")) : baseSit(c, mf || kind), xm), pal, {pad: xm ? 2 : 1});   // 睡衣小貓醒著睜眼、好累才閉眼（以前 normal 和 sleep 同一張臉）
  if(c==="pj"){ rows = (kind==="curl" ? CURL : LOAF).map((r, y) => [...r].map((ch, x) =>   // 趴著也穿條紋睡衣
      ch === 'Y' && (kind==="curl" ? x >= 11 && y >= 3 : x <= 13 && y >= 3) ? (y % 2 ? 'I' : 'J') : ch).join(''));
    rows = lieFace(rows, kind, mf);
    if(!xm) rows = lieHat(rows, kind==="curl" ? 8 : 17, [".QQ.", ".JJ.", "OJJJO", "OJIJJO"]);
    return cache[key] = pix(rows, pal, {pad: 3}); }
  if(kind==="wave") rows = wave(baseSit(c, mf || "happy"));
  else if(kind==="loaf" || kind==="curl"){ rows = kind==="loaf" ? LOAF : CURL;   // 趴著睡覺時眼鏡拿下來了
    if(c==="white"||c==="calico"||c==="cow") rows = calicoize(rows);   // 趴下花紋還在
    if(c==="siamese") rows = siameseLie(rows, kind);
    if(isQ2(c)) rows = q2Mark(c, rows);
    if(isSp(c)) rows = spMark(c, rows, kind);
    rows = lieFace(rows, kind, mf, c==="siamese" ? 'S' : 'Y'); }
  else rows = baseSit(c, mf || kind);
  const base = pix(rows, pal, {pad: kind==="loaf"||kind==="curl" ? 3 : 2});
  return cache[key] = isPh(c) ? phoenixOverlay(base, c, kind) : c === "spGalaxy" ? galaxyOverlay(base, kind) : base;
}
// tiny icons
const ICON = {
  heart: ["..OO.OO..",".OKKOKKO.","OKWKKKKKO","OKKKKKKKO",".OKKKKKO.","..OKKKO..","...OKO...","....O...."],
  fish:  ["..........O...",".....OOOO.OO..","...OOBBBBOBO..","..OBBEBBBBBOO.","..OBBBBBBBBOBO",".OOBBBBBBBOO..","..OOOBBBBO.O..","....OOOO......"],
  paw:   ["..OO..OO..",".OPPOOPPO.",".OPPOOPPO.","..OO..OO..","...OOOO...","..OPPPPO..",".OPPPPPPO.",".OPPPPPPO.","..OOOOOO.."],
  star:  ["....O....","...OYO...","OOOOYOOOO","OYYYYYYYO",".OYYYYYO.","..OYYYO..",".OYYOYYO.",".OOO.OOO."],
  sweat: ["..O..",".OBO.","OBBBO","OBWBO",".OOO."],
};
const IPAL = {O:'#5a3b2e',K:'#f0708d',W:'#ffd1dc',B:'#8fc4e8',E:'#2b1d18',P:'#f2a1ae',Y:'#f6c45f'};
function icon(n, pal){ const k='i'+n+(pal?JSON.stringify(pal):''); return cache[k]||(cache[k]=pix(ICON[n], Object.assign({},IPAL,pal||{}), {pad:1})); }


ICON.bigpaw = [
"...OO.OO...",
"..OPPOPPO..",
".OOPPOPPOO.",
"OPPOOFOOPPO",
"OPPOFFFOPPO",
".OOFFFFFOO.",
".OFFPPPFFO.",
"OFFPPPPPFFO",
"OFFPPPPPFFO",
".OFFPPPFFO.",
"..OOOOOOO..",
];
ICON.sq = ["OO","OO"];
ICON.spark = [".O.","OOO",".O."];

ICON.mail = ["OOOOOOOOOOO","OWOWWWWWOWO","OWWOWWWOWWO","OWWWOKOWWWO","OWWWWOWWWWO","OWWWWWWWWWO","OOOOOOOOOOO"];
ICON.chat = ["OOOOOOOOO","OWWWWWWWO","OWEWEWEWO","OWWWWWWWO","OOOOWOOOO","...OWO...","...OO...."];
ICON.home = ["....O....","...OKO...","..OKKKO..",".OKKKKKO.","OOKKKKKOO",".OKWWWKO.",".OKWOWKO.",".OKWOWKO.",".OOOOOOO."];
ICON.gear = ["...OOO...",".O.OWO.O.","OOOWWWOOO",".OWWOWWO.","OWWO.OWWO",".OWWOWWO.","OOOWWWOOO",".O.OWO.O.","...OOO..."];
ICON.bell = ["....O....","...OYO...","..OYYYO..","..OYYYO..",".OYYYYYO.",".OYYYYYO.","OYYYYYYYO","OOOOOOOOO","...OEO..."];
ICON.camera = ["..OOO....","OOOWOOOOO","OWWWWWWWO","OWWOOOWWO","OWOBBBOWO","OWOBWBOWO","OWOBBBOWO","OWWOOOWWO","OOOOOOOOO"];
ICON.keys = ["OOOOOOOOOOO","OWOWOWOWOWO","OOOOOOOOOOO","OWOWOWOWOWO","OOOOOOOOOOO","OWOOOOOOOWO","OOOOOOOOOOO"];
ICON.play = ["OO.....","OWOO...","OWWWOO.","OWWWWWO","OWWWOO.","OWOO...","OO....."];
ICON.pause = ["OOO.OOO","OWO.OWO","OWO.OWO","OWO.OWO","OWO.OWO","OWO.OWO","OOO.OOO"];
ICON.note = ["...OOOO","...OKKO","...OOOO","...O..O","...O..O",".OOO.OO","OKKOOKO","OKKO.OO",".OO...."];
ICON.sun = ["....O....",".O..O..O.","..OYYYO..",".OYYYYYO.","OOYYYYYOO",".OYYYYYO.","..OYYYO..",".O..O..O.","....O...."];
ICON.moon = ["...OOOO..","..OYYO...",".OYYO....","OYYYO....","OYYYO....","OYYYYO...",".OYYYYOOO","..OOOOOO."];
ICON.board = [".OOOOOOO.","OWWOOOWWO","OWWWWWWWO","OWOOOOOWO","OWWWWWWWO","OWOOOOWWO","OWWWWWWWO","OWOOOWWWO","OWWWWWWWO","OOOOOOOOO"];
ICON.lips = [".OO.OO.","OKKOKKO","OKKKKKO",".OKKKO.","..OOO.."];
ICON.zz = ["OOOO....","...O....","..O.....",".O..OOO.","OOOO..O.",".....O..","....OOO."];
ICON.thumb = ["...OO...","..OYO...","..OYO...","OOOYYOOO","OYOYYYYO","OYOYYYYO","OYOYYYYO","OOOOOOOO"];
ICON.check = [".......OO","......OGO",".....OGO.","OO..OGO..","OGOOGO...",".OGGO....","..OO....."];
ICON.flower = ["..O.O..",".OKOKO.","OKKYKKO",".OKYKO.","OKKYKKO",".OKOKO.","...G...","..GG...","...G..."];
ICON.anger = ["OO.O.OO","OKKOKKO",".OKOKO.","OO...OO",".OKOKO.","OKKOKKO","OO.O.OO"];
ICON.qmark = [".OOOOO.","OKKKKKO","OKOOOKO","OOO.OKO","..OKKO.","..OKO..","..OOO..","..OKO..","..OOO.."];
ICON.excl = ["OOO","OKO","OKO","OKO","OKO","OOO","...","OOO","OKO","OOO"];
ICON.onigiri = ["...OO...","..OWWO..",".OWWWWO.",".OWWWWO.","OWWWWWWO","OWEEEEWO","OWEEEEWO","OOOOOOOO"];
ICON.laptop = [".OOOOOOOO.",".OBBBBBBO.",".OBWBBBBO.",".OBBBBBBO.",".OOOOOOOO.","OWWWWWWWWO","OOOOOOOOOO"];
ICON.hourglass = ["OOOOOOO",".OYYYO.","..OYO..","...O...","..OWO..",".OWYWO.","OOOOOOO"];
ICON.crown = ["O..O..O","OO.O.OO","OYOYOYO","OYYYYYO","OYKYKYO","OOOOOOO"];
ICON.bottle = ["..OO..","..OO..",".OGGO.","OGGGGO","OGWGGO","OGGGGO","OGGGGO","OOOOOO"];
ICON.dots = ["OO.OO.OO","OO.OO.OO"];
ICON.drop = ["..O..",".OBO.","OBBBO","OBWBO",".OOO."];
ICON.headband = ["OOOOOOOOOOOOOO...","ORRRRRRRRRRRRRO.O","ORRRRRWRRRRRRROOO","ORRRRRRRRRRRRRO.O","OOOOOOOOOOOOOO..."];
ICON.flame = ["...O.....","..ORO....","..ORRO.O.",".ORRYRORO",".ORYYRRRO","ORRYYYRRO","ORYYWYYRO",".ORYYYRO.","..OOOOO.."];
ICON.battery = ["OOOOOOOOOO.","ORRWWWWWWOO","ORRWWWWWWOO","OOOOOOOOOO."];
ICON.pin = ["..OOOOO..",".OKKKKKO.",".OKWKKKO.",".OKKKKKO.","OOKKKKKOO","OKKKKKKKO","OOOOOOOOO","....O....","....O....","....O...."];
ICON.phone = ["OOOO........","OKKKO.......","OKKKO.......","OOKKO.......",".OKKO.......",".OKKKO......","..OKKKO.....","...OKKKOOOO.","....OOKKKKKO","......OOKKKO","........OOKO","..........OO"];
ICON.vcam = ["OOOOOOOO....","OKKKKKKO..OO","OKWWKKKOOOKO","OKWKKKKOKKKO","OKKKKKKOKKKO","OKKKKKKOOOKO","OKKKKKKO..OO","OOOOOOOO...."];
ICON.search = ["..OOOO.....",".OBBBBO....","OBWWBBBO...","OBWBBBBO...","OBBBBBBO...","OBBBBBBO...",".OBBBBO....","..OOOOOO...","......OOO..",".......OOO.","........OO."];
ICON.lock = ["...OOOO...","..OO..OO..",".OO....OO.",".O......O.","OOOOOOOOOO","OYYYYYYYYO","OYYYOOYYYO","OYYYOOYYYO","OYYYYOYYYO","OYYYYYYYYO","OOOOOOOOOO"];
ICON.memo = ["..O....O..",".OOOOOOOO.",".OKKKKKKO.",".OWWWWWWO.",".OWBBBBWO.",".OWWWWWWO.",".OWBBBWWO.",".OWWWWWWO.",".OWBBBBWO.",".OWWWWWWO.",".OOOOOOOO."];
ICON.mic = ["...OOO...","..OKKKO..","..OKWKO..","..OKKKO..","..OKWKO..","..OKKKO..","O.OKKKO.O","O..OOO..O",".O.....O.","..OOOOO..","....O....","..OOOOO.."];
// 生日貼圖用的小道具
ICON.twk = ["..O..","..O..","OOOOO","..O..","..O.."];   // 閃閃（稱號特效）
ICON.gift = ["..O...O..",".OKO.OKO.","..OOKOO..","OOOOKOOOO","OYYYKYYYO","OOOOKOOOO",".OYYKYYO.",".OYYKYYO.",".OOOOOOO."];
ICON.conf = ["K...Y..","..B...K",".Y..K..","B....B.","..K.Y..","Y.....B"];
ICON.cup = ["O.....O","OWWWWWO","OKKKKKO","OKWKKKO",".OKKKO.","..OKO..","...O...","..OOO.."];
ICON.horn = ["........OO","......OOKO","....OOYYKO","OOOOYYYYKO","OKKYYYYYKO","OOOOYYYYKO","....OOYYKO","......OOKO","........OO"];
ICON.snow = ["....O....",".O..O..O.","..O.O.O..","...OOO...","OOOOOOOOO","...OOO...","..O.O.O..",".O..O..O.","....O...."];   // 雪花（任務卡）
ICON.yarn = ["..OOOOO..",".OKKWKKO.","OKWKKWKKO","OKKWKKWKO","OWKKWKKKO","OKWKKWKWO",".OKKWKKO.","..OOOOOO.","......OOO"];   // 毛線球
const Pix = { COLORS, CNAME, SPECIAL, sprite, icon, palOf, HATS, HAT_IDS, hatOverlay, OUTFITS, validOutfit, outfitOverlay, BD_IDS, BD_COL, isBd, PC_IDS, PC_N, isPc, QN_IDS, QN_COL, isQn, Q2_IDS, Q2_META, isQ2, SP_IDS, isSp, PH_IDS, PH_NAMES, SP_TIER, isPh, propOverlay, ST_BASE, FACE_KINDS };
if(typeof window !== "undefined") window.Pix = Pix;   // poorcat.js 用 window.Pix 判斷（const 不會自動掛上 window，沒這行乞丐貓睡著趴下分支永遠不觸發）
