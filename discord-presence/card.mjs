// 喵喵小窩 Discord /小窩 圖片卡產生器
// 直接採用遊戲內資源圖與繪製定義（使用者要求，不近似重畫）：
// - pixel.js 全文原樣嵌入（貓 sprite/姿勢/狀態道具/心情臉/壽星/雪之女王/成就貓/斷線喵/icon）
// - poorcat.js 全文原樣嵌入（乞丐貓 pc1–pc12）
// - app.js 原樣抽出：MODES、STATUSES/STATUS_FACE、XHAT2/xmHatSpec（聖誕帽）、
//   ANGEL_W1/DEVIL_W1/WING_EDGE（稱號翅膀）、S40/S40C.gold/S40PL.gold（Lv40 熾天使翅膀與名牌圖）
// - style.css 原樣抽出：夜間主題變數、body.xmas 格紋/#top 舞台框/糖霜邊/燈串、
//   --xs-holly/--xs-bell/--xs-cookie/#top::after 蝴蝶結圖、.title/.modeTag/.ttl t1–t11 樣式
// - 字體用遊戲 fonts/Cubic_11.woff2（同資料夾 fonts/，產圖時內嵌；沒有就退回系統字）
// Node 22、零套件相依。renderCardSvg(data, anim秒) -> SVG；renderCardApng(data) -> 動態 APNG Buffer
// （全彩、差分幀；GIF 256 色量化會把金翅膀/漸層壓出色帶，只留作備援 renderCardGif）；svgToPng(svg) -> PNG Buffer。
// 畫質：整數倍率 S=3（1170 寬）＋像素圖座標取整＋不縮放，避免像素邊界落在小數位置被抗鋸齒糊掉。
// 資料限制：Edge Function 不回在線/心情/翅膀選擇，狀態照離線顯示、稱號翅膀用預設天使金翼。
// 版本標記：presence 啟動與每次產圖都會印出，使用者看 log 就能確認跑的是不是新版。
export const CARD_VERSION = "card v2026-12-14-sponsor-nonstack";

import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { mkdtemp, writeFile, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { inflateSync, deflateSync } from "node:zlib";

const execFileAsync = promisify(execFile);
const HERE = dirname(fileURLToPath(import.meta.url));
// 字體：Mac CoreSVG 不支援 @font-face data URI（實測名字/狀態變系統字），
   // 改由 Swift 轉檔程式用 CTFontManager 註冊 fonts/Cubic_11.ttf（family "Cubic 11"）。
   // 不再內嵌 woff2：每幀 SVG 少 ~530KB，18 幀批次轉檔快很多（舊版 APNG 逾時退靜態圖主因之一）。
const fontFaceSvg = () => "";

// ===== 以下為遊戲原始碼原樣嵌入（pixel.js + poorcat.js），勿手改，要更新就重新抽取 =====
const window = {};
let PoorCat;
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
// ---- 贊助限定貓（update_128）：銀河守護喵（NT$399，造型挑選中）／鳳凰喵六款（NT$699 全解鎖任選），後台發放 ----
// 鳳凰六款照參考圖 sponsor-phoenix-sample.png 的畫法：四層羽翼剪影＋羽軸分隔＋長尾羽眼斑＋頭冠羽，
// 每款專屬動畫（拍翅／火星／聖光／盤旋／星塵／小翅膀，SMIL 自帶動畫、不用 CSS）。
const PH_IDS = ["spPh1","spPh2","spPh3","spPh4","spPh5","spPh6"];
const PH_NAMES = {spPh1:"烈焰鳳凰喵",spPh2:"涅槃黑焰喵",spPh3:"金羽聖凰喵",spPh4:"蒼焰鳳凰喵",spPh5:"紫焰幻凰喵",spPh6:"幼鳳寶寶喵"};
const SP_IDS = PH_IDS.slice();   // 銀河守護喵造型定案後再加入
const SP_TIER = {spPh1:3, spPh2:3, spPh3:3, spPh4:3, spPh5:3, spPh6:3};   // 哪一級解鎖
// 鳳凰配色：O/Y/S/D/P/E/B/N/M/W 同一般貓；1 深色描邊、2~5 羽翼四層、6 金、7 眼斑、8 粒子、9 太陽環
const SP_PAL = {
  spSakura:{O:'#7a4048',Y:'#ffe3ec',S:'#f7b8cc',D:'#f2a0ba',P:'#ff9eb8',E:'#2b1d18',H:'#ffffff',B:'#ff8fab',N:'#e8798a',M:'#7a4048',W:'#fffafc',K:'#ff6f91',T:'#7fc4ff',F:'#ff8fab',f:'#ffc2d4',G:'#58b368'},
  spPh1:{O:'#5a2e1e',Y:'#f7c98b',S:'#e08a4c',D:'#c96f35',P:'#f2a1ae',E:'#3a1c10',H:'#ffffff',B:'#f59aa6',N:'#d95f4b',M:'#5a2e1e',W:'#fff3df',K:'#ec5f7e',T:'#7fc4ff','1':'#6e1f12','2':'#b3271e','3':'#e85d1f','4':'#f59a23','5':'#ffd23f','6':'#ffe27a','7':'#2a9d8f','8':'#ffb347'},
  spPh2:{O:'#17121a',Y:'#4a4048',S:'#332b36',D:'#2a232e',P:'#e89aa8',E:'#ffd23f',H:'#fff6c8',B:'#c9707f',N:'#e8798a',M:'#9a92a8',W:'#6e5a52',K:'#ec5f7e',T:'#7fc4ff','1':'#120d14','2':'#2b2126','3':'#7a1e16','4':'#c73e1d','5':'#ff9a3d','6':'#ffb347','7':'#ffd23f','8':'#ff7a3d'},
  spPh3:{O:'#7a5a2e',Y:'#fff6e8',S:'#f2d8a8',D:'#e3bc7e',P:'#f6b2bf',E:'#6b4210',H:'#ffffff',B:'#f7b0bb',N:'#e8798a',M:'#7a5a2e',W:'#ffffff',K:'#ec5f7e',T:'#7fc4ff','1':'#8a6420','2':'#d99a26','3':'#f2bc3f','4':'#ffd968','5':'#fff3c4','6':'#fff0a8','7':'#e8798a','8':'#ffe9a8','9':'#f7b733'},
  spPh4:{O:'#2e4a63',Y:'#dceef7',S:'#a8c8e0',D:'#7fa8c9',P:'#f2b1bc',E:'#14486b',H:'#ffffff',B:'#a8d8ea',N:'#5a8ab0',M:'#2e4a63',W:'#ffffff',K:'#ec5f7e',T:'#7fc4ff','1':'#123a52','2':'#14507a','3':'#1a7fa8','4':'#2ec4b6','5':'#a8f0e8','6':'#c8f7f0','7':'#ffd23f','8':'#7fe8dc'},
  spPh5:{O:'#4a2e63',Y:'#e8d8f7',S:'#c3a3e0',D:'#a37fc9',P:'#ffb3d9',E:'#4a1c6b',H:'#ffffff',B:'#f2a1d9',N:'#c95fa8',M:'#4a2e63',W:'#fdf4ff',K:'#ec5f7e',T:'#7fc4ff','1':'#34124a','2':'#5a1e8a','3':'#8a2eb8','4':'#c94fd9','5':'#ff9ae0','6':'#ffd6f2','7':'#7fe8dc','8':'#e8a8ff'},
  spPh6:{O:'#6b3f2a',Y:'#ffe3b8',S:'#f2b47c',D:'#e08a4c',P:'#ffb3c2',E:'#3a2410',H:'#ffffff',B:'#ff9eb0',N:'#e8798a',M:'#6b3f2a',W:'#fffaf0',K:'#ec5f7e',T:'#7fc4ff','1':'#7a3a1e','2':'#e85d1f','3':'#f59a23','4':'#ffb84d','5':'#ffe27a','6':'#fff0a8','7':'#2a9d8f','8':'#ffd23f'},
};
CNAME.spSakura = "櫻花喵"; PH_IDS.forEach(id => { CNAME[id] = PH_NAMES[id]; });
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
  const A = lie ? {cx:15, head:20.5, shY:10.5, shX:5.5, tailY:14, crestY:5, ws:.58, ts:.5, vb:"-3 -5 36 36"}
    : curl ? {cx:13.5, head:8.5, shY:9.5, shX:5.5, tailY:13, crestY:5, ws:.58, ts:.5, vb:"-4.5 -5 36 36"}
    : {cx:12.5, head:12.5, shY:15, shX:8, tailY:20, crestY:4.5, ws:baby?.6:.82, ts:baby?.5:.82, vb:"-11.5 -10 48 48"};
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
  return cache[key] = isPh(c) ? phoenixOverlay(base, c, kind) : base;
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

// 乞丐貓（負責人送大家的禮物）：12 種顏色 pc1～pc12，三套造型會輪流換裝
// 圖是 tools/poorcat_gen.html 用畫的方式產生的像素（換造型、換表情時重新產生，見 tools/poorcat_build.py）
(function(){
const DATA = /*PCDATA*/{"looks":[{"base":["...........OO.......OOO.........O.............","..........OYYO..OOOO②②①OOO.....OYO............","..........OYYOOO②②②②②①②①①①O...OYYO............","..........OYYY①①②②①②①②①②①①①OOOYYYOO...........","..........OYP①①②①②①②①②①①②①①①①①①①①①①O..........",".........OYYP①①②①②①②①①②①nnnn①①①①①①①①O.........",".........OYY①①①②①②①nnnnnnnnnn①①①①①②②OOO.......",".........OYY①①②nnnnnnnnnn①①①①①①①①②②②②②②O......","........OO①①nnnnnnnn①①①①①①①①①①①②②②②OOOO.......","......OO①①①①nnnn①①①①①①①①①①①①②②②②②②②②O.........",".....O①①①①①①①①①①①①①①①①①①①②②②②②YYYYOO②O........","....O①①①①①①①①①①①①①①①①②②②②②②②YYYYYYYOO.........","...O②②②①①①①①①①①①②②②②②②②②YY②YYYYYYYYYO.........","..O②O②②②②②②②②②②②②②②②YYYYYYY②GGYYYYYYO.........",".O②O.O②Y②②②②②②②GGGYYYYYYYYG7GGGYYYYYYO........","..O.O②OYYYYYYG②7GGGYYYYYYG77GGGYYYYYYO........","...O②OYYYYYYGG77GGGYYYYYYG77GGGGYYYYYYO.......","....OOYYYYYYGGGGGGGYYYYYYGGGGGGGYYYYYYO.......",".....OYYYYYYYGGGG7GYYYYYYGGGG7GGYYYYYYO.......",".....OYYYYYYYGGhhGYYYYYYYYGhhGGYYYYYYYYO......",".....OYYYYYYBBBGGWWWWWWWWWWGGBBBYYYYYYYO......",".....OYYYYYYBBBYWWWWWWWWWWWWYBBBYYYYYYYO......",".....OYYYYYYYYYYWWWWWWnWWWWWWzzYYYYYYYYO..O...",".....OYYYYYYYYYYWWWWWnnWWWWWWzzYYYYYYYO..OSOO.",".....OYYYYYYYYYYWWWWWWWWWWWWYYYYYYYYYYO.OSSSSO",".....OYYYYYYYYYYYWWWWWWWWWWYYYYYYYYYYYOOSSSSSO",".....OYxxxxxxxxxxxxxxxxxxxxxxxxxxxxxXYOSSSSSSO","....OYYYYxxxxxxxxxxxxxxxxxxxxxxxxxxYYYYSSSSSSO","....OYYYYxxxxxxxxxxxxxxxxxxxxxxxxxxYYYYYSSSSO.","....OYWWYxxxxxxxxxxxxxxxxxxxxxxxxxxYWWWYSSSO..","....OWWWWxxxxxububxxxxxxxxxxxxxxxxxWWWWYYYO...",".....OWWOOxxxxbubbxxxxxxxxxxxxxxxxYYYWYYYO....","......OO..OxxxbbbuxxxxxxxxxxxxxxxYYYYYYOO.....","...........OOxububxxxxxxxxxxxxxOOOYOOOO.......",".............OYYYxxxxxxYYxcccYO...O...........",".............OYYYWxxxYYYYYcWYYYO..............",".............OWWWWWWYOOOWWWWWWYO..............",".............OWWWWWWO..OWWWWWWO...............","..............OWWWWO....OWWWWO................","...............OOOO......OOOO................."],"face":{"happy":{"13":"..O②O②②②②②②②②②②②②②②②YYYYYYY②YYYYYYYYO.........","14":".O②O.O②Y②②②②②②②YYYYYYYYYYYYYYYYYYYYYYO........","15":"..O.O②OYYYYYYY②YYYYYYYYYYYYYYYYYYYYYYO........","16":"...O②OYYYYYYYYGGGGYYYYYYYYGGGGYYYYYYYYO.......","17":"....OOYYYYYYYGGYYGGYYYYYYYGYYYGYYYYYYYO.......","18":".....OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO.......","19":".....OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO......","20":".....OYYYYYYBBBYYYWWWWWWWWYYYBBBYYYYYYYO......","22":".....OYYYYYYYYYYWWWWWWWWWWWWWzzYYYYYYYYO..O..."},"sleep":{"13":"..O②O②②②②②②②②②②②②②②②YYYYYYY②YYYYYYYYO.........","14":".O②O.O②Y②②②②②②②YYYYYYYYYYYYYYYYYYYYYYO........","15":"..O.O②OYYYYYYY②YYYYYYYYYYYYYYYYYYYYYYO........","16":"...O②OYYYYYYY②YYYYYYYYYYYYYYYYYYYYYYYYO.......","17":"....OOYYYYYYYGGGGGYYYYYYYYGGGGGYYYYYYYO.......","18":".....OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO.......","19":".....OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO......","20":".....OYYYYYYBBBYYYWWWWWWWWYYYBBBYYYYYYYO......","22":".....OYYYYYYYYYYWWWWWWWWWWWWWzzYYYYYYYYO..O...","23":".....OYYYYYYYYYYWWWWMMMMWWWWWzzYYYYYYYO..OSOO."},"love":{"13":"..O②O②②②②②②②②②②②②②②②YYYYYYY②YYYYYYYYO.........","14":".O②O.O②Y②②②②②②②YYYYYYYYYYYYYYYYYYYYYYO........","15":"..O.O②OYYYYYY⑤②⑤⑤⑤⑤YYYYYY⑤7⑤⑤⑤⑤YYYYYYO........","16":"...O②OYYYYYYY⑤⑤⑤⑤⑤⑤YYYYYY⑤⑤⑤⑤⑤⑤YYYYYYYO.......","17":"....OOYYYYYYY⑤⑤⑤⑤⑤YYYYYYYY⑤⑤⑤⑤⑤YYYYYYYO.......","18":".....OYYYYYYYY⑤⑤⑤⑤YYYYYYYY⑤⑤⑤⑤YYYYYYYYO.......","19":".....OYYYYYYYYY⑤⑤YYYYYYYYYY⑤⑤YYYYYYYYYYO......","20":".....OYYYYYYBBBYYYWWWWWWWWYYYBBBYYYYYYYO......","22":".....OYYYYYYYYYYWWWWMMMWWWWWWzzYYYYYYYYO..O...","23":".....OYYYYYYYYYYWWWWMMWMWWWWWzzYYYYYYYO..OSOO."},"angry":{"10":".....O①①①①①①①①①①①①①①①①①①①②②②②②GYYYOO②O........","11":"....O①①①①①①①①①①①①①①①①②②②②②②②GGYYYYYOO.........","12":"...O②②②①①①①①①①①①②②②②②②②②YY②②YYYYYYYYO.........","13":"..O②O②②②②②②②②②②②②②②②YYYYYYY②YYYYYYYYO.........","14":".O②O.O②Y②②②②②②②YYYYYYYYYYYYYYYYYYYYYYO........","15":"..O.O②OYYYYYYY②YYYYYYYYYYYYYYYYYYYYYYO........","16":"...O②OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO.......","17":"....OOYYYYYYYGGGGGGYYYYYYYGGGGGYYYYYYYO.......","18":".....OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO.......","19":".....OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO......","20":".....OYYYYYYBBBYYYWWWWWWWWYYYBBBYYYYYYYO......","22":".....OYYYYYYYYYYWWWWWWWMWWWWWzzYYYYYYYYO..O...","23":".....OYYYYYYYYYYWWWWMMMMMWWWWzzYYYYYYYO..OSOO."},"cry":{"11":"....O①①①①①①①①①①①①①①①①②②②②②②②YGGYYYYOO.........","18":".....OYYYYYYYGhhhhGYYYYYYGhhhhhGYYYYYYO.......","19":".....OYYYYYYYGhhhGYYYYYYYYGhhGGYYYYYYYYO......","22":".....OYYYYYYYTTYWWWWWWWMWWWWWzzYYYYYYYYO..O...","23":".....OYYYYYYYTTYWWWWMMMMMWWWWzzYYYYYYYO..OSOO."},"surprised":{"13":"..O②O②②②②②②②②②②②②②②②YYYYYYY②7YYYYYYYO.........","14":".O②O.O②Y②②②②②②②777YYYYYYYY77777YYYYYYO........","15":"..O.O②OYYYYYY7②7777YYYYYY777777YYYYYYO........","16":"...O②OYYYYYYY77GG77YYYYYY77GG777YYYYYYO.......","17":"....OOYYYYYYY77GG77YYYYYY77GG777YYYYYYO.......","18":".....OYYYYYYY777777YYYYYY777777YYYYYYYO.......","19":".....OYYYYYYY77777YYYYYYYY77777YYYYYYYYO......","20":".....OYYYYYYBBB77WWWWWWWWWW77BBBYYYYYYYO......"}}},{"base":["...........OO.......OOO.........O.............","..........OYYO..OOOO②②①OOO.....OYO............","..........OYYOOO②②②②②①②①①①O...OYYO............","..........OYYY①①②②①②①②①②①①①OOOYYYOO...........","..........OYP①①②①②①②①②①①②①①①①①①①①①①O..........",".........OYYP①①②①②①②①①②①nnnn①①①①①①①①O.........",".........OYY①①①②①②①nnnnnnnnnn①①①①①②②OOO.......",".........OYY①①②nnnnnnnnnn①①①①①①①①②②②②②②O......","........OO①①nnnnnnnn①①①①①①①①①①①②②②②OOOO.......","......OO①①①①nnnn①①①①①①①①①①①①②②②②②②②②O.........",".....O①①①①①①①①①①①①①①①①①①①②②②②②YYYYOO②O........","....O①①①①①①①①①①①①①①①①②②②②②②②YYYYYYYOO.........","...O②②②①①①①①①①①①②②②②②②②②YY②YYYYYYYYYO.........","..O②O②②②②②②②②②②②②②②②YYYYYYY②YYYYYYYYO.........",".O②O.O②Y②②②②②②②YYYYYYYYYYYYYYYYYYYYYYO........","..O.O②OYYYYYYY②YYYYYYYYYYYYYYYYYYYYYYO........","...O②OYYYYYYYY②GGYYYYYYYYYY7GYYYYYYYYYO.......","....OOYYYYYYYYGGGYYYYYYYYYYGGGYYYYYYYYO.......",".....OYYYYYYYYYGGYYYYYYYYYYGGGYYYYYYYYO.......",".....OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO......",".....OYYYYYYBBBYYYWWWWWWWWYYYBBBYYYYYYYO......",".....OYYYYYYBBBYWWWWWWWWWWWWYBBBYYYYYYYO......",".OOOOOYYYYYYYYYYWWWWMMMWWWWWWzzYYYYYYYYOOOO...","O③③③③③③③③③③YOOOOOOWWMMWMWWOOOXXOY③③③③③③③③③③OO.",".O③③③③③③③③③OOWWWWOOWWWWWWOOWWWWOO③③③③③③③③③SSSO","..OO③③③③③③③OWWSWSWOWWWWWWOWWSWSWO③③③③③③③SSSSSO","...O④④④④④④④OWWSWSWOttttttOWWSWSWO④④④④④④④SSSSSO","...O④④④④④④④④OWWWWO④tttttt④OWWWWO④④④④④④④④SSSSSO","...O④④④④④④④④④OOOO④④tttttt④④OOOO④④④④④④④④④SSSSO.","...O④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④SSSO..","...O④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④YYO...","...O④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④YO....","...O④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④O.....","...O④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④O.....","...O④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④O.....","...O④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④O.....","...O④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④④O.....","....OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO......","..............................................",".............................................."],"face":{"happy":{"16":"...O②OYYYYYYYYGGGGYYYYYYYYGGGGYYYYYYYYO.......","17":"....OOYYYYYYYGGYYGGYYYYYYYGYYYGYYYYYYYO.......","18":".....OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO.......","22":".OOOOOYYYYYYYYYYWWWWWWWWWWWWWzzYYYYYYYYOOOO...","23":"O③③③③③③③③③③YOOOOOOWWWnnWWWOOOXXOY③③③③③③③③③③OO."},"sleep":{"16":"...O②OYYYYYYY②YYYYYYYYYYYYYYYYYYYYYYYYO.......","17":"....OOYYYYYYYGGGGGYYYYYYYYGGGGGYYYYYYYO.......","18":".....OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO.......","22":".OOOOOYYYYYYYYYYWWWWWWWWWWWWWzzYYYYYYYYOOOO...","23":"O③③③③③③③③③③YOOOOOOWWMMMMWWOOOXXOY③③③③③③③③③③OO."},"love":{"15":"..O.O②OYYYYYY⑤②⑤⑤⑤⑤YYYYYY⑤7⑤⑤⑤⑤YYYYYYO........","16":"...O②OYYYYYYY⑤⑤⑤⑤⑤⑤YYYYYY⑤⑤⑤⑤⑤⑤YYYYYYYO.......","17":"....OOYYYYYYY⑤⑤⑤⑤⑤YYYYYYYY⑤⑤⑤⑤⑤YYYYYYYO.......","18":".....OYYYYYYYY⑤⑤⑤⑤YYYYYYYY⑤⑤⑤⑤YYYYYYYYO.......","19":".....OYYYYYYYYY⑤⑤YYYYYYYYYY⑤⑤YYYYYYYYYYO......"},"angry":{"10":".....O①①①①①①①①①①①①①①①①①①①②②②②②GYYYOO②O........","11":"....O①①①①①①①①①①①①①①①①②②②②②②②GGYYYYYOO.........","12":"...O②②②①①①①①①①①①②②②②②②②②YY②②YYYYYYYYO.........","16":"...O②OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO.......","17":"....OOYYYYYYYGGGGGGYYYYYYYGGGGGYYYYYYYO.......","18":".....OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO.......","22":".OOOOOYYYYYYYYYYWWWWWWWMWWWWWzzYYYYYYYYOOOO...","23":"O③③③③③③③③③③YOOOOOOWWMMMMMWOOOXXOY③③③③③③③③③③OO."},"cry":{"11":"....O①①①①①①①①①①①①①①①①②②②②②②②YGGYYYYOO.........","13":"..O②O②②②②②②②②②②②②②②②YYYYYYY②GGYYYYYYO.........","14":".O②O.O②Y②②②②②②②GGGYYYYYYYYG7GGGYYYYYYO........","15":"..O.O②OYYYYYYG②7GGGYYYYYYG77GGGYYYYYYO........","16":"...O②OYYYYYYGG77GGGYYYYYYG77GGGGYYYYYYO.......","17":"....OOYYYYYYGGGGGGGYYYYYYGGGGGGGYYYYYYO.......","18":".....OYYYYYYYGhhhhGYYYYYYGhhhhhGYYYYYYO.......","19":".....OYYYYYYYGhhhGYYYYYYYYGhhGGYYYYYYYYO......","20":".....OYYYYYYBBBGGWWWWWWWWWWGGBBBYYYYYYYO......","22":".OOOOOYYYYYYYTTYWWWWWWWMWWWWWzzYYYYYYYYOOOO...","23":"O③③③③③③③③③③YOTTOOOWWMMMMMWOOOzzOY③③③③③③③③③③OO."},"surprised":{"13":"..O②O②②②②②②②②②②②②②②②YYYYYYY②7YYYYYYYO.........","14":".O②O.O②Y②②②②②②②777YYYYYYYY77777YYYYYYO........","15":"..O.O②OYYYYYY7②7777YYYYYY777777YYYYYYO........","16":"...O②OYYYYYYY77GG77YYYYYY77GG777YYYYYYO.......","17":"....OOYYYYYYY77GG77YYYYYY77GG777YYYYYYO.......","18":".....OYYYYYYY777777YYYYYY777777YYYYYYYO.......","19":".....OYYYYYYY77777YYYYYYYY77777YYYYYYYYO......","20":".....OYYYYYYBBB77WWWWWWWWWW77BBBYYYYYYYO......","22":".OOOOOYYYYYYYYYYWWWWWWnWWWWWWzzYYYYYYYYOOOO...","23":"O③③③③③③③③③③YOOOOOOWWWnnWWWOOOXXOY③③③③③③③③③③OO."}}},{"base":["...........OO.......OOO.........O.............","..........OYYO..OOOO②②①OOO.....OYO............","..........OYYOOO②②②②②①②①①①O...OYYO............","..........OYYY①①②②①②①②①②①①①OOOYYYOO...........","..........OYP①①②①②①②①②①①②①①①①①①①①①①O..........",".........OYYP①①②①②①②①①②①nnnn①①①①①①①①O.........",".........OYY①①①②①②①nnnnnnnnnn①①①①①②②OOO.......",".........OYY①①②nnnnnnnnnn①①①①①①①①②②②②②②O......","........OO①①nnnnnnnn①①①①①①①①①①①②②②②OOOO.......","......OO①①①①nnnn①①①①①①①①①①①①②②②②②②②②O.........",".....O①①①①①①①①①①①①①①①①①①①②②②②②YYYYOO②O........","....O①①①①①①①①①①①①①①①①②②②②②②②YYYYYYYOO.........","...O②②②①①①①①①①①①②②②②②②②②YY②YYYYYYYYYO.........","..O②O②②②②②②②②②②②②②②②YYYYYYY②GGYYYYYYO.........",".O②O.O②Y②②②②②②②GGGYYYYYYYYG7GGGYYYYYYO........","..O.O②OYYYYYYG②7GGGYYYYYYG77GGGYYYYYYO........","...O②OYYYYYYGG77GGGYYYYYYG77GGGGYYYYYYO.......","....OOYYYYYYGGGGGGGYYYYYYGGGGGGGYYYYYYO.......",".....OYYYYYYYGGGG7GYYYYYYGGGG7GGYYYYYYO.......",".....OYYYYYYYGGhhGYYYYYYYYGhhGGYYYYYYYYO......",".....OYYYYYYBBttGWWWWWWWWWWGGBBBYYYYYYYO......",".....OYYYYYYttttWWWWWWWWWWWWYBBBYYYYYYYO......",".....OYYYYYYttYYWWWWWWnWWWWWWzzYYYYYYYYO..O...",".....OYYYYYYYYYYWWWWWnnWWWWWWzzYYYYYYYO..OSOO.",".....OYYYYYYYYYYWWWWWWWWWWWWYYYYYYYYYYO.OSSSSO",".....OYYYYYYYYYYYWWWWWWWWWWYYYYYYYYYYYOOSSSSSO",".....OYxxxxxxxxxxxxxxxxxzzzzzzzzzzzzzYOSSSSSSO","....OYYYYxxxxxxxxxxxxxxzzzzzzzzzzzzYYYYSSSSSSO","....OYYYYxxxxxxxxxxxxxzzzzzzzzzzzzzYYYYYSSSSO.","....OYWWYxxxxxxxxxxxxzzzzzzbbbzzzzzYWWWYSSSO..","....OWWWWrrrxxxxxxxxzzzzzzzbbbzzzzzWWWWYYYO...",".....OWWOOrrrrrrrrrzzzzzzzzbbbzzzzYYYWYYYO....","......OO..OxxxxxxrrrrrrrrzzzzzzzzYYYYYYOO.....","...........OOxxxxzzzzzzzrrrrrrrOOOYOOOO.......",".............OYcczzzzzzYYzzzzYO...O...........",".............OYYWWzzzYYYYYWWYYYO..............",".............OWWWWWWYOOOWWWWWWYO..............",".............OWWWWWWO..OWWWWWWO...............","..............OWWWWO....OWWWWO................","...............OOOO......OOOO................."],"face":{"happy":{"13":"..O②O②②②②②②②②②②②②②②②YYYYYYY②YYYYYYYYO.........","14":".O②O.O②Y②②②②②②②YYYYYYYYYYYYYYYYYYYYYYO........","15":"..O.O②OYYYYYYY②YYYYYYYYYYYYYYYYYYYYYYO........","16":"...O②OYYYYYYYYGGGGYYYYYYYYGGGGYYYYYYYYO.......","17":"....OOYYYYYYYGGYYGGYYYYYYYGYYYGYYYYYYYO.......","18":".....OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO.......","19":".....OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO......","20":".....OYYYYYYBBttYYWWWWWWWWYYYBBBYYYYYYYO......","22":".....OYYYYYYttYYWWWWWWWWWWWWWzzYYYYYYYYO..O..."},"sleep":{"13":"..O②O②②②②②②②②②②②②②②②YYYYYYY②YYYYYYYYO.........","14":".O②O.O②Y②②②②②②②YYYYYYYYYYYYYYYYYYYYYYO........","15":"..O.O②OYYYYYYY②YYYYYYYYYYYYYYYYYYYYYYO........","16":"...O②OYYYYYYY②YYYYYYYYYYYYYYYYYYYYYYYYO.......","17":"....OOYYYYYYYGGGGGYYYYYYYYGGGGGYYYYYYYO.......","18":".....OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO.......","19":".....OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO......","20":".....OYYYYYYBBttYYWWWWWWWWYYYBBBYYYYYYYO......","22":".....OYYYYYYttYYWWWWWWWWWWWWWzzYYYYYYYYO..O...","23":".....OYYYYYYYYYYWWWWMMMMWWWWWzzYYYYYYYO..OSOO."},"love":{"13":"..O②O②②②②②②②②②②②②②②②YYYYYYY②YYYYYYYYO.........","14":".O②O.O②Y②②②②②②②YYYYYYYYYYYYYYYYYYYYYYO........","15":"..O.O②OYYYYYY⑤②⑤⑤⑤⑤YYYYYY⑤7⑤⑤⑤⑤YYYYYYO........","16":"...O②OYYYYYYY⑤⑤⑤⑤⑤⑤YYYYYY⑤⑤⑤⑤⑤⑤YYYYYYYO.......","17":"....OOYYYYYYY⑤⑤⑤⑤⑤YYYYYYYY⑤⑤⑤⑤⑤YYYYYYYO.......","18":".....OYYYYYYYY⑤⑤⑤⑤YYYYYYYY⑤⑤⑤⑤YYYYYYYYO.......","19":".....OYYYYYYYYY⑤⑤YYYYYYYYYY⑤⑤YYYYYYYYYYO......","20":".....OYYYYYYBBttYYWWWWWWWWYYYBBBYYYYYYYO......","22":".....OYYYYYYttYYWWWWMMMWWWWWWzzYYYYYYYYO..O...","23":".....OYYYYYYYYYYWWWWMMWMWWWWWzzYYYYYYYO..OSOO."},"angry":{"10":".....O①①①①①①①①①①①①①①①①①①①②②②②②GYYYOO②O........","11":"....O①①①①①①①①①①①①①①①①②②②②②②②GGYYYYYOO.........","12":"...O②②②①①①①①①①①①②②②②②②②②YY②②YYYYYYYYO.........","13":"..O②O②②②②②②②②②②②②②②②YYYYYYY②YYYYYYYYO.........","14":".O②O.O②Y②②②②②②②YYYYYYYYYYYYYYYYYYYYYYO........","15":"..O.O②OYYYYYYY②YYYYYYYYYYYYYYYYYYYYYYO........","16":"...O②OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO.......","17":"....OOYYYYYYYGGGGGGYYYYYYYGGGGGYYYYYYYO.......","18":".....OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO.......","19":".....OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYO......","20":".....OYYYYYYBBttYYWWWWWWWWYYYBBBYYYYYYYO......","22":".....OYYYYYYttYYWWWWWWWMWWWWWzzYYYYYYYYO..O...","23":".....OYYYYYYYYYYWWWWMMMMMWWWWzzYYYYYYYO..OSOO."},"cry":{"11":"....O①①①①①①①①①①①①①①①①②②②②②②②YGGYYYYOO.........","18":".....OYYYYYYYGhhhhGYYYYYYGhhhhhGYYYYYYO.......","19":".....OYYYYYYYGhhhGYYYYYYYYGhhGGYYYYYYYYO......","22":".....OYYYYYYttTYWWWWWWWMWWWWWzzYYYYYYYYO..O...","23":".....OYYYYYYYTTYWWWWMMMMMWWWWzzYYYYYYYO..OSOO."},"surprised":{"13":"..O②O②②②②②②②②②②②②②②②YYYYYYY②7YYYYYYYO.........","14":".O②O.O②Y②②②②②②②777YYYYYYYY77777YYYYYYO........","15":"..O.O②OYYYYYY7②7777YYYYYY777777YYYYYYO........","16":"...O②OYYYYYYY77GG77YYYYYY77GG777YYYYYYO.......","17":"....OOYYYYYYY77GG77YYYYYY77GG777YYYYYYO.......","18":".....OYYYYYYY777777YYYYYY777777YYYYYYYO.......","19":".....OYYYYYYY77777YYYYYYYY77777YYYYYYYYO......","20":".....OYYYYYYBBtt7WWWWWWWWWW77BBBYYYYYYYO......"}}}],"pal":{"7":"#ffffff","O":"#4a3428","Y":"#efe3d3","②":"#c9954e","①":"#f2d27a","P":"#f4a7b4","n":"#e94f6b","G":"#2f221c","h":"#cfe6ff","B":"#f4a0aa","W":"#fffaf3","z":"#c2ab8a","S":"#d7c3a8","x":"#a9906f","X":"#8c7456","u":"#fff6e6","b":"#86b4e0","c":"#f5a8bd","M":"#7a5236","⑤":"#ff5f8a","T":"#8fd0ff","③":"#e2c08e","④":"#c9a06a","t":"#f7f1e4","r":"#d8b26a"},"box":{"body":["..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","....OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO....","...O8888888888888888888888888888888888O...","...O8133333333333468444553333333182228O...","...O1133333333333464444553333333112222O...","...O1111111111111464444551111111112222O...","...O1111111111111464444551111111112222O...","...O1111111111111464444551111711712222O...","...O1117117111111464444551111177112222O...","...O1111771111111464444551111177112222O...","...O1111771111111464444551111111112222O...","...O1111111111111464444551111111112222O...","...O1111111111111464444551111111112222O...","...O1111111111111464444551111111112222O...","...O1111111111111464444551111111112222O...","...O1111111111111464444551111111112222O...","...O1111111117117464444551111111112222O...","...O1111111111771464444551111111712722O...","...O1111111111771464444551111111177222O...","...O1117117111111464444551111111177222O...","...O1111771111111464444551111111112222O...","...O1111771111111464444551111111112222O...","...O2111111111111464444551111111122222O...","...O2222222222222464444552222222222222O...","...O2222222222222464444552222222222222O...","....O22222222222246444455222222222222O....",".....OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO....."],"lid":["........OOOOOO..............OOOOOO........","......OO554444OOO.........OO544455OO......",".....O55444444445O......OO4444444445O.....","....O5544666444444OOOOOO4444446664455O....","....O54446666644444444454444666664445O....","....O54444466644444644444444666644445O....","....O55444444455544444445555444444455O....","....O55444444455544444445555444444455O....",".....O554444445555444444555544444455O.....","......O5544444445544444555444444455O......","..OOOOOO55544444445555554444444555OOOOOO..",".O11111111111111146444445111111111112222O.","O1133333333333333464444453333333333112222O","O1133333333333334464444455333333333112222O","O1111111111111111464444451111111111112222O","O1111111111111111464444451111111111112222O","O2111111111111111464444451111111111122222O","O2222222222222222464444452222222222222222O",".O22222222222222246444445222222222222222O.","..OOOOOOOOOOOO5555OOOOOO5555OOOOOOOOOOOO..","............O55555O....O55555O............","............O5O55O......O55O55O...........",".............O.O5O......O55OOO............","................O........OO...............","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................","..........................................",".........................................."],"pal":{"1":"#ff9cc0","2":"#f2789f","3":"#ffd3e2","4":"#ffe07a","5":"#f0b93e","6":"#fff7c9","7":"#ffffff","8":"#d95a86","O":"#4a3428"}}}/*END*/;
const COLS = [
  ["奶油","#efe3d3","#d7c3a8"],["橘子","#ffc68c","#f0a060"],["灰灰","#c9ccd8","#a3a7b9"],["雪白","#ffffff","#e4e0ea"],
  ["可可","#a8775e","#8a5e48"],["黑糖","#4a4452","#37323e"],["虎斑","#e8c9a0","#b98d5c"],["蜜桃","#ffd6c8","#f4aa96"],
  ["檸檬","#fff0b0","#efd36c"],["薄荷","#cdeedd","#9fd5bc"],["天空","#d2e6fb","#9fc4ec"],["薰衣草","#e2d8f6","#bcaee6"],
];
const LOOK_N = ["歪草帽・破斗篷","住紙箱的日子","包紮好繼續討飯"];
const FACE = { normal:"normal", happy:"happy", wave:"happy", sleep:"sleep", loaf:"sleep", curl:"sleep", love:"love", angry:"angry", cry:"cry", surprised:"surprised",
  work:"normal", meeting:"normal", drive:"normal", busy:"surprised", eat:"happy", bath:"happy", out:"happy", game:"happy", charge:"sleep", hug:"cry" };   // 需要抱抱：乞丐貓沒有專屬圖，用哭臉   // 狀態牌姿勢：底圖表情，道具由 Pix.propOverlay 疊
const colOf = c => Math.max(1, Math.min(12, +String(c).slice(2) || 1));
const cache = {};
function rows(look, face){
  const L = DATA.looks[look] || DATA.looks[0], d = face !== "normal" && L.face[face] || {};
  return L.base.map((r, i) => d[i] || r);
}
function palOf(c, soft){
  const k = COLS[colOf(c) - 1], p = Object.assign({}, DATA.pal, { Y: k[1], S: k[2] });
  if(colOf(c) === 6) p.O = "#2a2430";                // 黑糖：外框再深一點
  if(soft) p.O = k[2];
  return p;
}
// 聖誕節：草帽拿掉（換戴聖誕帽），把帽子底下的頭頂補出來（耳朵原本就有）
const HAT_C = "①②n";
function noHat(rs){
  const R = rs.map(r => [...r]), H = 18, cx = 22, cy = 21.5, rx = 17.4, ry = 15.5;
  const inHead = (x, y) => Math.abs((x - cx) / rx) ** 2.4 + Math.abs((y - cy) / ry) ** 2.4 <= 1;
  const ear = (x, y, tx) => y >= 1 && y <= 11 && Math.abs(x - tx) <= (y - 1) * 0.62 + 0.6;   // 三角形耳朵（尖在第 1 排）
  const inShape = (x, y) => y <= H + 1 && (inHead(x, y) || ear(x, y, 12) || ear(x, y, 32));
  const earBox = () => false;
  const KEEP = "GhBW7⑤TMzP";   // 臉上的東西（眼睛、腮紅、嘴…）
  for(let y = 0; y <= H; y++) for(let x = 0; x < (R[y] || []).length; x++){
    const ch = R[y][x];
    if(inShape(x, y)){ if(!KEEP.includes(ch)) R[y][x] = "Y"; }
    else if(!earBox(x, y) || HAT_C.includes(ch)) R[y][x] = ".";
  }
  const at = (x, y) => (R[y] && R[y][x]) || ".";
  for(let y = 0; y <= H; y++) for(let x = 0; x < (R[y] || []).length; x++){
    if(inShape(x, y) && R[y][x] !== "." && (at(x - 1, y) === "." || at(x + 1, y) === "." || at(x, y - 1) === "." || at(x, y + 1) === ".")) R[y][x] = "O";
  }
  [[12,3],[12,4],[11,4],[12,5],[11,5],[32,3],[32,4],[33,4],[32,5],[33,5]].forEach(([x, y]) => { if(R[y] && R[y][x] === "Y") R[y][x] = "P"; });
  return R.map(r => r.join(""));
}
function sprite(c, kind, opts, look){
  look = look || 0; const face = (opts && opts.moodFace && FACE[opts.moodFace]) || FACE[kind] || "normal", soft = !!(opts && opts.soft), xm = !!(opts && opts.xm);   // 心情只換臉，造型/姿勢不動
  const key = c + face + look + (soft ? "s" : "") + (xm ? "x" : "");
  if(cache[key]) return cache[key];
  const rs = rows(look, face);
  return cache[key] = pix(xm ? noHat(rs) : rs, palOf(c, soft), { pad: 1 });
}
const heart = () => (window.Pix && Pix.icon) ? Pix.icon("heart") : "";

// ---- 會動的乞丐貓：呼吸、眨眼、每隔一陣子跳起來在雲裡換裝、點一下開心跳 ----
function live(el, c, o){
  o = o || {};
  const base = (o.moodFace && FACE[o.moodFace]) || FACE[o.face] || "normal";   // 心情臉優先，狀態道具照舊
  const prop = window.Pix && Pix.ST_BASE && Pix.ST_BASE[o.face] ? o.face : null;   // 狀態道具（公事包、飯碗…）
  const lie = o.face === "curl" || o.face === "loaf" || o.face === "charge";   // 睡著／充電中：真的趴下，不坐著閉眼
  if(el._pc && el._pc.c === c && el._pc.xm === !!o.xm && !!el._pc.lie === lie && (!lie || el._pc.prop === prop) && el.querySelector(".pcL")){
    if(el._pc.prop !== prop){ el._pc.prop = prop; if(el._pc.paint) el._pc.paint(); }
    if(lie && el._pc.moodFace !== (o.moodFace || null)){ el._pc.moodFace = o.moodFace || null; el._pc.base = base;
      el.innerHTML = `<span class="pcL"><span class="pcB">${(o.wrap || (x => x))(Pix.sprite(c, o.face, Object.assign(o.xm ? { xm: 1 } : {}, { moodFace: o.moodFace })), o.face)}</span><span class="pcFx"></span></span>`; return; }
    if(el._pc.base !== base){ el._pc.base = base; el._pc.moodFace = o.moodFace || null; if(!el._pc.busy && el._pc.setFace) el._pc.setFace(base); } return; }
  if(el._pc) clearInterval(el._pc.tm);
  if(lie && window.Pix){ el._pc = { c, xm: !!o.xm, base, prop, moodFace: o.moodFace || null, lie: true, busy: 0, tm: 0 };
    el.innerHTML = `<span class="pcL"><span class="pcB">${(o.wrap || (x => x))(Pix.sprite(c, o.face, Object.assign(o.xm ? { xm: 1 } : {}, { moodFace: o.moodFace })), o.face)}</span><span class="pcFx"></span></span>`; return; }
  const S = el._pc = { c, xm: !!o.xm, base, prop, moodFace: o.moodFace || null, look: 0, face: base, busy: 0, tm: 0, next: Date.now() + 6000 + Math.random()*3000, blink: Date.now() + 2000 + Math.random()*2000 };
  const withProp = svg => S.prop && window.Pix && Pix.propOverlay ? Pix.propOverlay(svg, c, S.prop) : svg;
  el.innerHTML = `<span class="pcL"><span class="pcB">${(o.wrap || (x => x))(withProp(sprite(c, base, o.xm ? { xm: 1 } : null, 0)), base)}</span><span class="pcFx"></span></span>`;
  const L = el.querySelector(".pcL"), Bd = el.querySelector(".pcB"), Fx = el.querySelector(".pcFx");
  const paint = () => { Bd.innerHTML = (o.wrap || (x => x))(withProp(sprite(c, S.face, o.xm ? { xm: 1 } : null, S.look)), S.face); };
  S.paint = paint;
  const setFace = f => { if(S.face !== f){ S.face = f; paint(); } };
  const swap = () => {
    if(S.busy) return; S.busy = 1;
    L.classList.remove("hop"); void L.offsetWidth; L.classList.add("swap");
    Fx.innerHTML = `<span class="pcPuff">${'<i></i>'.repeat(9)}</span>`;
    setTimeout(() => { S.look = (S.look + 1) % DATA.looks.length; S.face = "happy"; paint(); }, 380);
    setTimeout(() => { Fx.innerHTML = `<span class="pcStar">${'<i></i>'.repeat(8)}</span>`; }, 560);
    setTimeout(() => { setFace(S.base); }, 1100);
    setTimeout(() => { L.classList.remove("swap"); Fx.innerHTML = ""; S.busy = 0; }, 1500);
  };
  const hop = () => {
    if(S.busy) return; S.busy = 1;
    L.classList.remove("swap"); void L.offsetWidth; L.classList.add("hop"); setFace("happy");
    if(!o.quiet){ Fx.innerHTML = `<span class="pcHearts">${[0,1,2].map(i => `<i style="animation-delay:${i*.12}s">${heart()}</i>`).join("")}</span>`;
      if(o.sfx) try{ o.sfx(); }catch(e){} }
    setTimeout(() => { setFace(S.base); L.classList.remove("hop"); }, 900);
    setTimeout(() => { Fx.innerHTML = ""; S.busy = 0; }, 1400);
  };
  if(!o.noTap) L.addEventListener("click", e => { hop(); S.next = Math.max(S.next, Date.now() + 3000); });
  S.tm = setInterval(() => {
    if(!L.isConnected){ clearInterval(S.tm); return; }
    if(document.hidden) return;
    const now = Date.now();
    if(S.base === "sleep") return;   // 睡覺中（例如對方不在線上）：不眨眼也不換裝
    if(!S.busy && now > S.blink && S.base === "normal"){ setFace("sleep"); setTimeout(() => { if(!S.busy && S.face === "sleep") setFace(S.base); }, 140); S.blink = now + 2500 + Math.random()*3000; }
    if(now > S.next){ S.next = now + (o.every || 9000) + Math.random()*4000; swap(); }
  }, 200);
  S.swap = swap; S.hop = hop; S.setFace = setFace;
}

// ---- 禮物盒：點一下打開（顏色由伺服器隨機決定，每個人只能開一次）----
function gift(o){
  const box = pix(DATA.box.body, DATA.box.pal, { pad: 1 }), lid = pix(DATA.box.lid, DATA.box.pal, { pad: 1 });
  const ov = document.createElement("div"); ov.className = "pcGift";
  ov.innerHTML = `<div class="pgStage">
      <div class="pgGlow"></div><div class="pgRay r2"></div><div class="pgRay r1"></div><div class="pgRing"></div>
      <div class="pgShadow"></div>
      <div class="pgCat"></div>
      <div class="pgBox">${box}</div><div class="pgLid">${lid}</div>
      <div class="pgFx"></div><div class="pgFlash"></div>
      <div class="pgBan"></div>
      <div class="pgCap">${o.title || "負責人給你的小禮物"}<small>點一下打開</small></div>
      <div class="pgBtns"></div>
      ${o.later === false ? "" : `<button class="pgLater">等一下再開</button>`}
    </div>`;
  document.body.appendChild(ov);
  const q = s => ov.querySelector(s), stage = q(".pgStage");
  const fit = () => { const k = Math.min(window.innerWidth / 390, window.innerHeight / 620, 1.3); stage.style.transform = `scale(${k})`; };
  fit(); window.addEventListener("resize", fit);
  let phase = "idle", t0 = performance.now(), tOpen = 0, col = 0, raf = 0, err = null;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const CFC = ["#ff8fb1","#ffd24a","#8fd0ff","#9fe0b0","#c9a8ff","#ffffff","#ffb27a"];
  const CF = Array.from({length: 60}, () => ({ a: rnd()*Math.PI*2, v: 220 + rnd()*320, c: CFC[Math.floor(rnd()*CFC.length)], r: rnd()*720 - 360, w: 6 + rnd()*6, h: 4 + rnd()*8, d: rnd()*.15 }));
  const GL = Array.from({length: 22}, () => ({ x: rnd()*390, s: rnd(), v: 40 + rnd()*60, w: .5 + rnd()*.8 }));
  const TW = Array.from({length: 7}, (_, i) => ({ a: i/7*Math.PI*2 + .4, r: 105 + rnd()*30, p: rnd() }));
  const close = () => { if(ov._closed) return; ov._closed = 1; try{ o.onClose && o.onClose(); }catch(e){} cancelAnimationFrame(raf); window.removeEventListener("resize", fit); ov.classList.add("out"); setTimeout(() => ov.remove(), 300); };
  const later = q(".pgLater"); if(later) later.addEventListener("click", e => { e.stopPropagation(); close(); o.onLater && o.onLater(); });
  const sfx = n => { try{ o.sfx && o.sfx[n] && o.sfx[n](); }catch(e){} };
  stage.addEventListener("click", async () => {
    if(phase !== "idle") return;
    phase = "shake"; t0 = performance.now(); sfx("tap"); if(later) later.remove();
    q(".pgCap").innerHTML = "搖搖搖⋯⋯好像有東西";
    try{ col = await o.open(); if(!col) throw new Error("no"); }catch(e){ err = e; }
  });
  const ease = x => { x = Math.max(0, Math.min(1, x)); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3*Math.pow(x-1, 3) + c1*Math.pow(x-1, 2); };
  let lastFace = "";
  const frame = now => {
    raf = requestAnimationFrame(frame);
    let u = (now - t0) / 1000;
    if(phase === "idle") u = u % 2.6;
    if(phase === "shake"){
      if(err){ phase = "fail"; q(".pgCap").innerHTML = "禮物盒卡住了⋯⋯等一下再試試看<small>（網路不穩或還沒更新）</small>"; setTimeout(close, 2600); return; }
      if(u >= 1.0 && col){ phase = "open"; tOpen = now; q(".pgCap").innerHTML = ""; sfx("boom"); setTimeout(() => sfx("level"), 350); }
      u = Math.min(u, 1.0 + ((now - t0)/1000 - 1.0) % .5);
    }
    // 盒子
    let brot = 0, bsy = 1, by = 0;
    const v = phase === "open" ? (now - tOpen)/1000 : -1;
    if(phase === "idle"){ const b = Math.max(0, Math.sin(u*Math.PI*2/0.9)); by = -b*10; bsy = 1 + b*.03; }
    else if(phase === "shake" || phase === "fail"){ const k = Math.min(1, u); brot = Math.sin(u*Math.PI*2*(3.5 + k*7))*(2 + k*8); bsy = 1 - k*.07; by = -Math.abs(Math.sin(u*30))*k*5; }
    const lq = v < 0 ? 0 : Math.min(1, v/.7), bq = v < .6 ? 0 : Math.min(1, (v-.6)/.3);
    q(".pgBox").style.transform = `translateY(${by}px) rotate(${brot}deg) scale(${(1 + (1-bsy)*.6)*(1 - bq*.3)},${bsy*(1 - bq*.5)})`;
    q(".pgBox").style.opacity = 1 - bq;
    q(".pgLid").style.transform = v >= 0 ? `translate(${-lq*170}px, ${-Math.sin(lq*Math.PI*.75)*230 + lq*60}px) rotate(${-lq*320}deg) scale(${1 - lq*.3})` : `translateY(${by - (1-bsy)*150}px) rotate(${brot}deg)`;
    q(".pgLid").style.opacity = v >= 0 ? 1 - Math.max(0, (lq - .6)/.4) : 1;
    const glow = phase === "idle" ? .25 + Math.sin(u*4)*.08 : v < 0 ? .3 + Math.min(1,u)*.7 : Math.max(.35, 1 - v*.25);
    q(".pgGlow").style.opacity = glow; q(".pgGlow").style.transform = `scale(${1 + (v > 0 ? Math.min(.6, v) : 0)})`;
    const ro = v < 0 ? 0 : v < .3 ? v/.3 : Math.max(.35, 1 - (v - .3)*.25), rs = .6 + Math.min(1, Math.max(0, v)*2)*.4, ts = now/1000;
    q(".r1").style.opacity = ro; q(".r2").style.opacity = ro*.9;
    q(".r1").style.transform = `rotate(${ts*28}deg) scale(${rs})`; q(".r2").style.transform = `rotate(${-ts*18}deg) scale(${rs})`;
    const rq = v/.6, ring = q(".pgRing"); if(rq > 0 && rq < 1){ const R = 30 + rq*220; ring.style.opacity = 1 - rq; ring.style.width = ring.style.height = R*2 + "px"; ring.style.marginLeft = ring.style.marginTop = -R + "px"; ring.style.borderWidth = (8*(1 - rq) + 1) + "px"; } else ring.style.opacity = 0;
    q(".pgFlash").style.opacity = v > 0 && v < .2 ? (1 - v/.2)*.85 : 0;
    // 貓
    const cat = q(".pgCat");
    if(v > .05){
      let y = 0, sx = 1, sy = 1, face = "normal";
      if(v < .7){ const k = (v - .05)/.65; y = -30 - Math.sin(k*Math.PI)*170 + k*30; sx = sy = .4 + k*.6; face = "happy"; }
      else if(v < .92){ const k = (v - .7)/.22; sy = 1 - Math.sin(k*Math.PI)*.14; sx = 1 + Math.sin(k*Math.PI)*.1; face = "happy"; }
      else { const br = Math.sin(v*2*Math.PI/1.6); sx = 1 - br*.018; sy = 1 + br*.022; if(v < 1.7) face = "happy"; }
      if(lastFace !== face){ cat.innerHTML = sprite("pc" + col, face); lastFace = face; }
      cat.style.display = ""; cat.style.transform = `translateY(${y}px) scale(${sx},${sy})`;
    } else cat.style.display = "none";
    // 特效
    let fx = "";
    if(v < 0){ TW.forEach(p => { const tw = Math.max(0, Math.sin((ts*2.2 + p.p)*Math.PI*2)); const r = p.r - (phase !== "idle" ? Math.min(1,u)*25 : 0); fx += `<i class="tw" style="left:${195 + Math.cos(p.a)*r - 7}px;top:${310 + Math.sin(p.a)*r*.7 - 7}px;opacity:${tw};transform:scale(${.4 + tw*.8}) rotate(${ts*90}deg)"></i>`; }); }
    if(phase === "shake"){ const k = Math.min(1, u); for(let i = 0; i < 5; i++){ const ph = (ts*3 + i*.2) % 1; fx += `<i class="sp" style="left:${150 + i*22}px;top:${320 - ph*70}px;opacity:${(1 - ph)*k};transform:scale(${1 + k})"></i>`; } }
    if(v > 0){ CF.forEach(p => { const t2 = v - p.d; if(t2 <= 0) return; const x = 195 + Math.cos(p.a)*p.v*t2*.9, yy = 320 + Math.sin(p.a)*p.v*t2*.7 - 160*t2 + 260*t2*t2; if(yy > 640) return; fx += `<i class="cf" style="left:${x}px;top:${yy}px;width:${p.w}px;height:${p.h*Math.abs(Math.cos(t2*6 + p.r)) + 2}px;background:${p.c};transform:rotate(${p.r*t2}deg)"></i>`; }); }
    if(v > .3){ const tt = v - .3; GL.forEach(p => { const yy = ((p.s*620 + tt*p.v) % 620) - 20; fx += `<i class="tw" style="left:${p.x}px;top:${yy}px;transform:scale(${p.w*(.6 + .4*Math.sin(tt*5 + p.x))});opacity:${Math.min(1, tt*2)*.9}"></i>`; }); }
    if(v > .1 && v < .7){ const k = (v - .1)/.6; for(let i = 0; i < 10; i++){ const a = i*Math.PI/5, d = 30 + k*130; fx += `<i class="sp" style="left:${195 + Math.cos(a)*d}px;top:${300 + Math.sin(a)*d*.75}px;opacity:${1 - k};transform:scale(${2.2 - k*1.5})"></i>`; } }
    if(v > .9 && v < 2.7){ for(let i = 0; i < 4; i++){ const k = Math.min(1, (v - .9 - i*.18)/1.3); if(k <= 0) continue; fx += `<i class="hp" style="left:${130 + i*40 + Math.sin(k*6 + i)*7}px;top:${170 - k*80}px;opacity:${1 - k}">${heart()}</i>`; } }
    q(".pgFx").innerHTML = fx;
    if(v > 1.0 && !ov._ban){ ov._ban = 1; const nm = COLS[col - 1][0];
      q(".pgBan").innerHTML = `<b>拿到「${nm}」乞丐貓！</b><small>負責人給你的小禮物，好好照顧牠喔</small>`; q(".pgCap").innerHTML = "";
      q(".pgBtns").innerHTML = `<button class="btn" data-a="wear">現在換上牠</button><button class="btn sub" data-a="close">先收著</button>`;
      q(".pgBtns").querySelectorAll("button").forEach(b => b.addEventListener("click", e => { e.stopPropagation(); close(); if(b.dataset.a === "wear") o.wear && o.wear("pc" + col); }));
      sfx("meow"); try{ o.onReveal && o.onReveal(col); }catch(e){} }
    if(ov._ban){ const k = Math.min(1, (v - 1.0)/.35); q(".pgBan").style.opacity = k; q(".pgBan").style.transform = `scale(${k < 1 ? ease(k)*.9 + .1 : 1})`; q(".pgBtns").style.opacity = Math.min(1, Math.max(0, (v - 1.5)/.3)); }
  };
  raf = requestAnimationFrame(frame);
  return { close };
}

window.PoorCat = { COLS, LOOK_N, sprite, live, gift, colOf, name: c => "乞丐貓・" + COLS[colOf(c) - 1][0] };
})();


// ===== 遊戲原始碼嵌入結束 =====
PoorCat = window.PoorCat;

// ---- app.js 原樣抽出 ----
const MODES = {
    couple: { name:"情侶模式", desc:"跟另一半一起", pw:"另一半", qk:"常用語", love:"啾～", a:["orange","love"], b:["white","love"], mid:"heart" },
    bestie: { name:"閨蜜模式", desc:"跟好姊妹一起", pw:"閨蜜", qk:"閨蜜", love:"抱抱～", a:["calico","happy"], b:["white","happy"], mid:"star" },
    bro:    { name:"兄弟模式", desc:"跟好兄弟一起", pw:"兄弟", qk:"兄弟", love:"兄弟！", a:["black","wave"], b:["gray","wave"], mid:"bigpaw" },
    family: { name:"家人模式", desc:"一家人一起", pw:"家人", qk:"家人", love:"抱抱～", a:["orange","happy"], b:["white","happy"], mid:"home", fam:true },
    solo:   { name:"單人模式", desc:"一個人慢慢玩", pw:"你", qk:"常用語", love:"喵～", a:["orange","happy"], b:["orange","happy"], mid:"star", solo:true },
  };
const STATUSES = [["free","有空","🟢"],["work","上班中","💼"],["meeting","開會中","🗣️"],["drive","開車中","🚗"],["busy","忙碌中","⏳"],["eat","吃飯中","🍙"],["bath","洗澡中","🛁"],["sleep","睡覺中","🌙"],["charge","充電中","🔋"],["out","出門中","🚶"],["game","打遊戲","🎮"]];
const STATUS_FACE = { free:"wave", work:"work", meeting:"meeting", drive:"drive", busy:"busy", eat:"eat", bath:"bath", sleep:"curl", charge:"charge", out:"out", game:"game" };
const XHAT2 = ["..........OO..",".........OWWO.",".......OOOWWO.","......ORRDOO..",".....ORRRDO...","....ORRRRRDO..",".OOORRRRRRDOOO","OWWWWWWWWWWWWO","OWWWWWWWWWWWWO",".OOOOOOOOOOOO."];
function xmHatSpec(c, kind){
    const lie = kind === "curl" ? "curl" : kind === "loaf" || kind === "charge" ? "loaf" : "";   // 充電中是趴著，聖誕帽戴在趴姿的頭上
    if(lie === "curl") return [9.5, 3.5, 10.5, 8, 3];   // 趴著的貓（含壽星/乞丐）帽子戴在趴姿的頭上
    if(lie === "loaf") return [19, 4, 10.5, 10, 3];
    if(Pix.isPc(c)) return [27.5, 9.5, 23, 10, 1];
    if(Pix.isBd(c)) return [17.5, 7.5, 15, 10, 1];
    if(c === "off") return [6, 5, 11.5, -14, 2, 1];   // 斷線喵右上角有 Wi-Fi，帽子戴左邊
    return [14.5, 4.3, 11, 14, 2];
  }
const ANGEL_W1 = [".................................OOOOO..", "..............................OOOOOOOOO.", ".............................OOOOOWWWOOO", "............................OOOWWWWWWWOO", "...........................OOOWWWWWWWWWO", ".........................OOOOWWWWWWWWWWO", "........................OOOOWWWWWWWWWWWO", ".......................OOOOWWWWWWWWWWWWO", "......................OOOWWWWWWWWWWWWWOO", "....................OOOOWWWWWWWWWWWWWWOO", "..................OOOOOWWWWWWWWWWWWWWOOO", "...............OOOOOOWWWWWWWWWWWWWWWOOO.", "............OOOOOOOWWWWWWWWWWWWWWWWOOO..", ".......OOOOOOOOOOWWWWWWWWWWWWWWWWWOOOO..", ".....OOOOOOOOWWWWWWWWWWWWWWWWWWWWOOOOO..", "...OOOOOWWWWWWWWWWWWWWWWWWWWWWWOOOOWWOO.", "..OOOOWWWWWWWWWWWWWWWWWWWWWWWOOOOOWWWOO.", ".OOOOWWWWWWWWWWWWWWWWWWWWWOOOOOOWWWWWOO.", ".OOOWWWWWWWWWWWWWWWWWWWWWWOOOOWWWWWWWOO.", "OOOWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWOO.", "OOWWWWWOOOWWWWWWWWWWWWWWWWWWWWWWWWWWOOO.", "OOWWWWWOOOOWWWWWWWWWWWWWWWWWWWWWWWWOOO..", "OOWWWWWWWOOOWWWWWWWWWWWWWWWWWWWWWOOOO...", "OOWWWWWWWWOOOWWWWWWWWWWWWWWWWWOOOOOO....", "OOWWWWWWWWWOOWWWWWWWWWWWOOOOOOOOOO......", "OOWWWWWWWWWOOWWWWWWWWWWWOOOOOOOO........", "OOOWWWWWWWWOOWWWWWWWWWWWWWWWWWOO........", "OOOWWWWWWWOOOWWWWWWWWWWWWWWWWOOO........", ".OOOOWWWWOOOWWWWWWWWWWWWWWWWOOO.........", "..OOOOOOOOOWWWWWOOOOWWWWWWWOOO..........", "....OOOOOOWWWWWWOOOOOOOOOOOOO...........", ".......OOOOWWWWWWWWWOOOOOOO.............", "........OOOOOWWWWWWOOOO.................", "..........OOOOOOOOOOOO..................", "............OOOOOOOO...................."];
const DEVIL_W1 = [".........OOOOOO...........................", ".....OOOOOOOOOOOOOOOOOO...................", "...OOOOOOOOOOOOOOOOOOOOOOOO...............", "...OOOOOOOOOOOOOOOOOOOOOOOOOOO............", "....OOOOOOOOBBBBBOOOOOOOOOOOOOOOO.........", "....OOOOOOOOOMMMMMMMMMMMBBBOOOOOOOO.......", "....OOOOOOOOOOBMMMMMMMMMMMMMMMBBOOOOOO....", "....OOOOOOOOOOOBMMMMMMMMMMMMMMMMMBOOOOOO..", ".....OOOOOBOOOOOBMMMMMMMMMMMMMBOOOOOOOOOO.", ".....OOOOOOMBOOOOBMMMMMMMMMMMOOO..........", "......OOOOOMMMOOOOBMMMMMMMMMOO............", "......OOOOOBMMMOOOOBMMMMMMMOO.............", "......OOOOOOMMMMBOOOMMMMMMOO..............", "......OOOOOOMMMMMBOOOMMMMBO...............", "......OOOOOOBMMMMMMOOOMMMOO...............", "......OOOBOOOMMMMMMMOOOMBO................", ".....OOOOMOOOMMMMMMMMOOMOO................", "....OOOOBMOOOBMMMMMMMMOOOO................", "..OOOOOBMMMOOBMMMMMMMMBOOO................", ".OOOOOBMMMMOOOMMMMMMMMMBOO................", "OOOOBMMMMMMBOOMMMMMMMBOBOO................", "OOOMMMMMMMMMOOMMMMMOOOOOOO................", "OOOOOOBMMMMMOOBMMBOO......................", ".OOO.OOOOMMMBOOMBOO.......................", "........OOOMMOOMO.........................", "..........OOMOOOO.........................", "...........OOBOO..........................", "............OOOO..........................", ".............OOO..........................", ".............OOO..........................", "..............OO..........................", "..............OO..........................", "...............O.........................."];
const S40 = ["..................................................................WW.", ".................................................................LOOM", "...............................................................WWOMOM", "...............................................................OOMMOM", "...........................................................LLOODLMOM.", "..........................................................WOOMOLLDOMW", "........................................................WWOWWOLLDOLWO", "......................................................MMOOWMDMMDOMOOD", "....................................................MLOOWWLOMMDODOMMD", "..................................................MLOOLWWLOMDDODMMMOO", "................................................DDDDLWWWMDDDDDDODOODD", "..............................................DDDDLWWWWMODDDDWMOOOOOO", "............................................DDDDLWWWWLMDDDLWLMODDMMMD", "..........................................OOMLWWWWWWLMLLWWWDODMMMMDOD", ".......................................LOOMLLWWWWWWWWLWWWLDOMMLMMOOOO", "....................................OOOOMLLWWWWWWDDWWWWWMODMMOODOOMMM", "........................OOD....OOOOOMWWWWWWWWWWMDMMWWWMOODDDDLWOMLMDO", ".......................OMODOOOOMLWWWWWWWWWWWWWLLMMWWWMMMWWWWWWOLLDOOL", "......................OMWOODLWWWWWWWWLODWWWWWWWMWWWWWWWWWWWMOOMLOOODO", "......................DLMMLLWWWWWWLLDDMDDDDOMMMWWWWWWWWWWMOODMOOODMMM", ".....................OMWLWWWWWWWWLDDMLWWWWMOLWWWWWWWWWLMOODDDDLLLMMMO", ".....................OLWWWWWWWWWLMMLWWWWWOOWWWWWWWWWMDOODDMMLMMLLMOOD", "....................LOLWWWWWWWWWWWWWWWWOOODLWWWWWWWWWWMMMMOODMMDOODL.", "....................OMWWWWWWWWWWWWWWMMDMMLMOOLWWWWWWWWWWWWWWMDOOOOMMM", "....................OLWWWWWWWWWWWWWWWWWWWWWWMOLWWWWWWWWWWWLLLLMODDOOO", "...................DDWWWWWWWWWWWWWWWLLLLMDDDDLWWWLMMMMMMDOOOOODMMMOOO", "...................OMWWWWWWWWWWWWWWWMDDDMMLMWWWWWLDDOOOODDDDOOOOOOMML", "..................WOMWWWWWWWWWWWWWWWWWWMDMWWWWWWWWWLDDDDLMLDOOMLWW...", "..................OLWWWWWLMDDMMLLLMMDDDDLWWWWWWWWWWWWWMDDDMMMMDODDL..", ".................LOLWWWWWWWWWLMMDMLLLLLWWWWWWWWWWWWWWWWWLMDDDDDDOODW.", ".................OMWWWWWWWWLMDODMLWWWWWWWWWWMDWWMMDDLWLLLWWWODOOODDW.", "................LDWWWWWWWWWWWLMDDLWWWWWWLLWWWLDLWWMMOOOOOOOOLMMMDO...", "................OMWWWWWWWWWLLMDMDDLWWWWWLLDDDDDLWWWWWLMMDODDDDOOOM...", "...............WOLWWWWWWWWWWWWWLMDDLWWWWWWWWWWWWWWWWWWWWWWOOOOM......", "...............OLWWWWWWWWLMMMLWLWLMDWWWWWWWWWWWMOOOOOOOOOOMLLDOLW....", "..............OLWWWWWWWWWWMDOOODODMWWWWLWLLWWWWWWLDDODDOOOODDDDOL....", ".............OMWWWWWWWWWMLWWMDDDLLWWWWWLMDDDDMMMMMMMOLDOODDDDDD......", ".............OWWWWWWWWWWWMDODDMDOMLMDLWWWWMDOOODDOODMLLMDOOM.........", "............OLWWWWWWWWWWWWWWWLMMDOMLMOOOMMLLODLLDDOOODDDDDOO.........", "...........OLWWWWWWWWWWWWWLLMMMMDDOOLMODDOOODMMLLDOODOOOOOO..........", "..........OMWWWWWWWWWWWWWWWWLMDDMOODOODMMMDOOODLLLMDO................", "........LOLWWWWWWWWWWWWLMMLWWLDOOMMOMDDDDDLMOWOOODLLMO...............", ".......OOLWWWWWWWWWWWWWWODMLLMMMDOOOMDOOMMODDO...OOOOO...............", ".....LOLWWWWWWWWWWWWWMLLLDOMDDOOOOOOODOLOOOODD.......................", "...WOOMWWWWWWWWWWWMLWWDOODMDDMDOOOODMOOWWOOO.........................", "...OLWWWWWWWWWWWDMWDOOOOMMMMDOOOOWWWWWOOOO...........................", "..LMWWWWWWWWWWWWWLOOMMMMMMDDMDOMWWWWMOMLLMO..........................", "WMOWWWWWWWLWWWLMWWWLMMMDDDOOOOODWWWLOLWWWWMO.........................", "LOLWWWMLWWMDWWWMMMMMDOOMDDDOOOOMWWMOLWWWWWWMO........................", "LOMWWWMDLWLDMWWLODOLLMOOOOOODMLWWDOLWWWWWWWWO........................", "LODMWWWMODWMOLMDMODDOOOOMLLLLWWMOMWWWWWWWWWWLO.......................", "LODDLWWLDODWOMDMOOOOOMMMWWWWWWDDMLWWLLWWWWWWWO.......................", "LODODMLLMDMODMMODOOLWWWWWWWWDODLWWWLOOLWWWWWWMO......................", ".WOLODOMMOMMMMOOOOMWWWWWWWDODMLWWWMDDOLWWWWWWLDO.....................", "..W.MODOODDDDLMDOODLWWWDOODDMLWWLDDDDDLWWWWWWWLO.....................", ".....OOOOODOOOOOOLODMOODMLLWWWMOODDDDLLWWWWWWWLMO....................", "......OOMLOOOOOOOOODDMMLWWWWLDDDDDDDDWLWWWWWWWWMD....................", ".......WWWWOOOOOOMMMLWWWWWLLMMMMMDDDDDLWWWWWWWWOMO...................", ".....MLOOOODMMLWWWWWWWLLLLMLLLLLLMMDDOLWWWWWWWWMOO...................", "....MOODLLWWWWWWWLLLLLLLLLLMLLLLLLMMDDLWWWWWWWWLDO...................", "...MOMWWWWWWWLLWWLLLMLMLLLMMMMMLLLMMDDWWWWWWWWWWDO...................", "...OMLLLLLLLLLLLLLMMLDMLLLMMMMMLLLMDDOWWWWWWWWWWLO...................", "...OMLLLLMLMMLDLMMMDMDMMMLMMLMMMMLMDDOWWWWWWWWMWWDD..................", "...ODMMMLDMMDLDMDDMOMDMDMLDMLMMMDLMDDDWWWWWWWWDWWMO..................", "...DODMMDDODMDMODODDDOMDMLDMLMMMDMMDDMWWWWWWWWOWWMOW.................", "....OODMDDDODOOOOOODDOMDDMDDMMDMDMDDDLWWWWWWWWOWWMMO.................", ".....ODDMODDOOOODODDDODDOMDDMMDDDDODDWWWWWWLWWOLWDLO.................", "......LDOOOOODDDDDDDDDODDDDDDDDDMODOLWWWWWWLWLODWOLOM................", "........OODDDDDLDMDMMDDDDODDOODDDODDWWWWWWWLWMOOWOMMO................", "..........ODDDMMLLMMDMMMDDDDDDDDODDWWWWWWWWLWMOOWOOLOW...............", "...........ODODMLDMDOODMDMMMMDDOODLWWWWWMWWLWODDMODMMO...............", "............OOODMDDDOODDMLLMMMDDOMWWWWWLMWWLWODDODDOMOL..............", ".............OODDDODOOOODMLMLMDDDWWWWWWLDWMMWODWMLLMOOOW.............", "...............DOOOOOWOODDMMMMDDLWWWWWWMLWOLODDWMMLLOLOW.............", "................OO.OL.OOODDMMDDDWWWWLWWOLWOLODLWWMLLOL...............", ".......................DOODDDODLWWWMWWMOWMOODMLWWMLMOL...............", "........................OODDDOMWWWWLWLDOWODDMMLWWLMMMOW..............", "........................OOODDDLWWLMLWLODODDLLMLWWLLMMOW..............", "........................OOOODDMWWMDWLDDMDMLWWMLWLLLMLOW..............", "........................MDOOODWWLDMWDODMMLWWWMLWLLMDLOW..............", ".........................LDOOMWMDDLLDDMMMMWWWMLWDLMOLOW..............", "..........................DODWMDODLDDLLWWMWWWMLWDLMOLOW..............", "...........................ODWDODDDOMLWWWMWWWMWWDLLODOW..............", "..........................DMWMDDMDDMLWWLMLWWWLWWDLLODOW..............", ".........................LDDDOMLLLMMWWWWMWWWWWWWOLLOOOW..............", ".........................DOODMLLLWWMWWWWMWWWWWWWOMLO.OW..............", ".........................MMLLLLLWWWMLMWWMWWWWWWWOMMO.................", "........................ODLWWLMLWLLWLMWMWLWMWWLLOMMO.................", "........................OMWWMDLWWLLWLWWMLLWMWWLDOMO..................", "........................OMWLMLLWWLMWLWWDMWWDWWDDOMO..................", ".......................DLWWDDLWWWLMLLWWMWWWMWWOOMOO..................", ".......................DLWMDMLWWWMDLWWWWWWMMWLOO.O...................", ".......................OLLDMLLLLWMMWWWWWWWDLWDO..W...................", "......................DDMDDLLLLLWLLWLWWLWWDWWO.......................", "......................ODDDLWLLLWWWLLWWWLWMDWLO.......................", "......................OODMLWLLLWWWLMWWLLWDDWMO.......................", "......................OOMLWWWLWWWLMMWWMWWOLLO........................", "......................ODMLWWWWWWWMDLLMMLMOLMO........................", "......................ODLLWWLLWWLDMWMDLLDOLDD........................", ".....................MDMLLWLLLWWMDLWDDWMOOMO.........................", ".....................OMLLWWMMWWLDMLMDMLDD.DD.........................", ".....................OMLWWLMMWLMDMMOOLMO..D..........................", "....................LOMLWWMMLWMDDMDOOLDO.............................", "....................OMMLWLDLWLDDMDDLODD..............................", "....................OMLLWMDLLMOODD.LOD...............................", "....................OMLWLDMWLDOOO....................................", "...................LOMLLDDMLDOM......................................", "...................OOLLLODLMDD.......................................", "...................ODWLMODMOD........................................", "...................ODLDOODDL.........................................", "...................ODLODOOD..........................................", "...................ODMOD.............................................", "...................ODOL..............................................", "....................OW..............................................."];
const WING_EDGE_APP = { 7:"#8a7cf0", 8:"#5fb8f0", 9:"#ff9ec4", 10:"#e0b54a", 11:"#d9a521" };
const S40C_GOLD = { P:{O:"#7a4a12",D:"#c98a1e",M:"#e8b84a",L:"#f8dc8a",W:"#fff8e0"}, gl:"#ffd76a", hc:"#ffd13d" };
const S40PL_GOLD = {"l": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACQAAAA4CAYAAACVFFp4AAAC30lEQVR42u2ZT2gaQRjFn4sRkdCGtB5kEXtL8ZBC6MnWnEIJLT2H3PvnEkIQ7EF6rF4EEQ+F/rk0UIReQikk1qYgTRo8FDGB2h4bRIKYBltKCRpID/INs6u7auN+WuhcPh47K79582bW3bGhzzbtnzuFhc3WL8Tu53cYGhCByBCVgx/DAdLDEEjkYZIfaNo/d2oG8iJxmQ9ID0MgMsSVwHMeIDMYGSK6NGUZkL3TSjKCIZAv+dfWA1GAO8HIIPsHv+HzuMQ9g9aKfqrk4OphAGhutkIrsiB35Gk6rDeEMzQiK6tiNp/RpSnUvm5oRmJ1VWi65OzIjcsZQ4fk7GTW0vB5XCJ4HNVwyg7rDXYYn8dlDHRxwsEO09WhkciQ7JCc/ruRFM8q69WhZ7HlvkYaWHg0+H3oLDtvOhnqq//iSqIzUDW/2nEfslrTABSMWPsP9NdA3382AQDl2jFrNQS6cG4MAOB1O3H7fhxetxNblRl43U6Ua8fwup3i+iB1Tw69eRLGVmUGuzt3NFB0Xa8fRB+bXjfTpg5RZ4LB+QVkE46uTqWTob6cWVxJCK0AQPZ9Eesb2xqgtVcvNTDV/Cqqb2+13tHmSz051atOJ0NCGzpEnYNqQfydzWWLyGWLiGX8CKoFzY8OqhoCySMJqgXcCLWebTLMWZ3pK0P6uQ6qhTZnrFhl9l4conrJsYNyDcPZh4iYW3fNELf+9x6ulaMTVt0VSJ20s2plVJwhrYyKM6TbgHLZooaYu3Z1SJ20o3J0wqa7Zog6c+k2oPX6PUTmS2iOz2o6c1Vlr7RpCy+H4fOpuH7tatu0cTtlug99awTYs2Sjj57xVLz1JrlfwfbHT7g58RSxjB9jvz7wPzpo2oyypF91Vlab/sN5PBUXLgEQTgFgcUtkaK+0KeDkgJNTANAcnxWOsR6+6PNETlEjx1iPp2QoAAJMD8d+gGcGNrQjToKSwUbmEFiGGxoQ5zH5H2TbpMayRaaCAAAAAElFTkSuQmCC", "m": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAA4CAYAAAD0DHg6AAABUUlEQVR42sWXMUsDMRzFX8IhEpwOHM6qNxYc5EA3xcmut3fp0MGlDqWfwMXFoZ+jq4ufwW/gXMpxQ6HUpRQsxCklAYXL/x00y+OXcO/e/58LXNT11aMFMZS1ljJIqvobVILB8IUsYT3jDNgmJq/PXaoHydfnO2Wg5/UmmIhl9TY4t60kkOrhE+g8M5jXG0hVMw/nmeETqFEv5ZqYZwYAINX2ErgRy43PQn88/fss0CWAHLzBYrkFAEhVjXqpXSy3uDg93rvGsHbgO8dwsAuSJLrJm/rj6b/rQQ8kqsrCWN8ZAGJY+47+YlNWZWHa+ZT97sZwewnEBtVqF0zEcnslSJPwCZyTVFVZGFutduikSRCvKWsHvnMMawdSVTeXR/sm+s5NWbtafOcYDhKIttF3lCifgD2Nyc/JA3dfmE3OuL/1j/UTV8L93S1nkOcdHPTG8gtsk9R4QOofjgAAAABJRU5ErkJggg==", "r": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACQAAAA4CAYAAACVFFp4AAADPUlEQVR42tWZQUhUQRzGv7dsDxHJqDyY2W4ny8CF8hCreLIQQjpKEAZhCWViC3ZYPXTY3YOCSIQQecmLdggRQW01EorHHjq4gqvdFNtELNk6iKjwOtg85+2bN/u23szWXP7838y8/c0335t5+0apqW7UIbAspuaUfNoruq4LBQpcupYXnPLla0YoUEV5qQWOB6a03n0qFCgW6TKB5YJS9MyYMKA7oRUuGAtKEWnqpNZmgYtFurhQyuTQQ2FAPc8/m+CcQCl9rWeFAV28etMExoLK9pRnbWPHdBM38+XEBGbGRxHtqEK0owqB4DBeDVwAAIR7B5He+IHk0qypv8dXXmy6ICJfTkwAgAXKmM6lWRAvGwqJjjPjo0fr0W8oohJTIRlxOTGBaEcV13fSFCLxW2bPBEB7qaa6Uff4youxtrEDVgy2RMCr/5O4tTKNx7fPM71kKGTXWXvdm9eP3Qs/c9Tu9AnVfsrcVOBlrNNRu+xpK6iHstctpkKynjLWOvX/KCRypebltgqJ2Mty5ZuJESuQHemtrgEUotgCjQ6G8rqRWwPwuDWyfAdgC7S+tQsAkB1tgSrLirC+tYvKsiIAgNv56l7QUv/95z5fIXITMgK38g/py0hqbQYUqT91/BhfIVHKJLU2oLQF8QHVopQjD7mtzGZiBJtvbxy+9zSlDKhP79+YIKamPyL+bsHqIRKb2/vBuu40+lUNgeAwAGA+voD5+AJiM9Xwq5ppEI49NPmiOy9lnkSHLPV+VcP10OFrBoGh64U+ZX09D5j1flUzKUPqm9v7C7cO0cqQOBR5lHulzpZRdJ4TKNtoonPhe5lru316+8B0QXZuAao46TV/gpOc205ZoZWxABVaGYuHZEeyrTA9lN4+MEYgK+cqRDeSlXOfMrqTjLi6F0S4KYWpzH2+h2QqRUp9XS18vgp0d3ZjMTWneGR7Z7+kgX/WceWcqsvcGvZLGozpIuoAYCskOtIwdCEw0hQi00TD0N6hP5x7ZYDYwbDO0by5TPY3JdyUOvpnwYChp8ow9VjojLApo71SX1d7+H2IAwMAXtbi5GZhgfAO8Lykg6hCeyUXDAB46Q4iCoFwfAj8rx2T/wL4R6pF7sYVYAAAAABJRU5ErkJggg==", "cr": "<svg viewBox=\"0 0 22 11\" shape-rendering=\"crispEdges\"><rect x=\"10\" y=\"0\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"11\" y=\"0\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"9\" y=\"1\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"10\" y=\"1\" width=\"1\" height=\"1\" fill=\"#fff6c0\"/><rect x=\"11\" y=\"1\" width=\"1\" height=\"1\" fill=\"#fff6c0\"/><rect x=\"12\" y=\"1\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"8\" y=\"2\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"9\" y=\"2\" width=\"1\" height=\"1\" fill=\"#fff6c0\"/><rect x=\"10\" y=\"2\" width=\"1\" height=\"1\" fill=\"#ffffff\"/><rect x=\"11\" y=\"2\" width=\"1\" height=\"1\" fill=\"#fff6c0\"/><rect x=\"12\" y=\"2\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"13\" y=\"2\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"7\" y=\"3\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"8\" y=\"3\" width=\"1\" height=\"1\" fill=\"#fff6c0\"/><rect x=\"9\" y=\"3\" width=\"1\" height=\"1\" fill=\"#ffffff\"/><rect x=\"10\" y=\"3\" width=\"1\" height=\"1\" fill=\"#fff6c0\"/><rect x=\"11\" y=\"3\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"12\" y=\"3\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"13\" y=\"3\" width=\"1\" height=\"1\" fill=\"#c98a1e\"/><rect x=\"14\" y=\"3\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"2\" y=\"4\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"3\" y=\"4\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"4\" y=\"4\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"6\" y=\"4\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"7\" y=\"4\" width=\"1\" height=\"1\" fill=\"#fff6c0\"/><rect x=\"8\" y=\"4\" width=\"1\" height=\"1\" fill=\"#fff6c0\"/><rect x=\"9\" y=\"4\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"10\" y=\"4\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"11\" y=\"4\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"12\" y=\"4\" width=\"1\" height=\"1\" fill=\"#c98a1e\"/><rect x=\"13\" y=\"4\" width=\"1\" height=\"1\" fill=\"#c98a1e\"/><rect x=\"14\" y=\"4\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"16\" y=\"4\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"17\" y=\"4\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"18\" y=\"4\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"1\" y=\"5\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"2\" y=\"5\" width=\"1\" height=\"1\" fill=\"#e8b84a\"/><rect x=\"3\" y=\"5\" width=\"1\" height=\"1\" fill=\"#e8b84a\"/><rect x=\"4\" y=\"5\" width=\"1\" height=\"1\" fill=\"#fff0a8\"/><rect x=\"5\" y=\"5\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"6\" y=\"5\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"7\" y=\"5\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"8\" y=\"5\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"9\" y=\"5\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"10\" y=\"5\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"11\" y=\"5\" width=\"1\" height=\"1\" fill=\"#c98a1e\"/><rect x=\"12\" y=\"5\" width=\"1\" height=\"1\" fill=\"#c98a1e\"/><rect x=\"13\" y=\"5\" width=\"1\" height=\"1\" fill=\"#c98a1e\"/><rect x=\"14\" y=\"5\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"15\" y=\"5\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"16\" y=\"5\" width=\"1\" height=\"1\" fill=\"#fff0a8\"/><rect x=\"17\" y=\"5\" width=\"1\" height=\"1\" fill=\"#e8b84a\"/><rect x=\"18\" y=\"5\" width=\"1\" height=\"1\" fill=\"#e8b84a\"/><rect x=\"19\" y=\"5\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"0\" y=\"6\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"1\" y=\"6\" width=\"1\" height=\"1\" fill=\"#e8b84a\"/><rect x=\"2\" y=\"6\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"4\" y=\"6\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"5\" y=\"6\" width=\"1\" height=\"1\" fill=\"#e8b84a\"/><rect x=\"6\" y=\"6\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"7\" y=\"6\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"8\" y=\"6\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"9\" y=\"6\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"10\" y=\"6\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"11\" y=\"6\" width=\"1\" height=\"1\" fill=\"#c98a1e\"/><rect x=\"12\" y=\"6\" width=\"1\" height=\"1\" fill=\"#c98a1e\"/><rect x=\"13\" y=\"6\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"14\" y=\"6\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"15\" y=\"6\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"16\" y=\"6\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"18\" y=\"6\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"19\" y=\"6\" width=\"1\" height=\"1\" fill=\"#e8b84a\"/><rect x=\"20\" y=\"6\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"0\" y=\"7\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"1\" y=\"7\" width=\"1\" height=\"1\" fill=\"#a8721a\"/><rect x=\"2\" y=\"7\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"5\" y=\"7\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"6\" y=\"7\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"7\" y=\"7\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"8\" y=\"7\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"9\" y=\"7\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"10\" y=\"7\" width=\"1\" height=\"1\" fill=\"#c98a1e\"/><rect x=\"11\" y=\"7\" width=\"1\" height=\"1\" fill=\"#c98a1e\"/><rect x=\"12\" y=\"7\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"13\" y=\"7\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"14\" y=\"7\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"15\" y=\"7\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"18\" y=\"7\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"19\" y=\"7\" width=\"1\" height=\"1\" fill=\"#a8721a\"/><rect x=\"20\" y=\"7\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"1\" y=\"8\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"2\" y=\"8\" width=\"1\" height=\"1\" fill=\"#a8721a\"/><rect x=\"3\" y=\"8\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"6\" y=\"8\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"7\" y=\"8\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"8\" y=\"8\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"9\" y=\"8\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"10\" y=\"8\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"11\" y=\"8\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"12\" y=\"8\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"13\" y=\"8\" width=\"1\" height=\"1\" fill=\"#ffd24a\"/><rect x=\"14\" y=\"8\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"17\" y=\"8\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"18\" y=\"8\" width=\"1\" height=\"1\" fill=\"#a8721a\"/><rect x=\"19\" y=\"8\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"2\" y=\"9\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"3\" y=\"9\" width=\"1\" height=\"1\" fill=\"#a8721a\"/><rect x=\"4\" y=\"9\" width=\"1\" height=\"1\" fill=\"#a8721a\"/><rect x=\"5\" y=\"9\" width=\"1\" height=\"1\" fill=\"#a8721a\"/><rect x=\"6\" y=\"9\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"7\" y=\"9\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"8\" y=\"9\" width=\"1\" height=\"1\" fill=\"#a8721a\"/><rect x=\"9\" y=\"9\" width=\"1\" height=\"1\" fill=\"#a8721a\"/><rect x=\"10\" y=\"9\" width=\"1\" height=\"1\" fill=\"#a8721a\"/><rect x=\"11\" y=\"9\" width=\"1\" height=\"1\" fill=\"#a8721a\"/><rect x=\"12\" y=\"9\" width=\"1\" height=\"1\" fill=\"#a8721a\"/><rect x=\"13\" y=\"9\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"14\" y=\"9\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"15\" y=\"9\" width=\"1\" height=\"1\" fill=\"#a8721a\"/><rect x=\"16\" y=\"9\" width=\"1\" height=\"1\" fill=\"#a8721a\"/><rect x=\"17\" y=\"9\" width=\"1\" height=\"1\" fill=\"#a8721a\"/><rect x=\"18\" y=\"9\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"3\" y=\"10\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"4\" y=\"10\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"5\" y=\"10\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"6\" y=\"10\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"7\" y=\"10\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"8\" y=\"10\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"9\" y=\"10\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"10\" y=\"10\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"11\" y=\"10\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"12\" y=\"10\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"13\" y=\"10\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"14\" y=\"10\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"15\" y=\"10\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"16\" y=\"10\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/><rect x=\"17\" y=\"10\" width=\"1\" height=\"1\" fill=\"#2e2a44\"/></svg>"};
const ASSETS = {"HOLLY": "<path d='M1 4h2v-1h3v-1h3v2h1v3h-1v1h-3v1h-3v-1h-1v-1h-1z' fill='#2f7d4a'/><path d='M19 4h-2v-1h-3v-1h-3v2h-1v3h1v1h3v1h3v-1h1v-1h1z' fill='#3c9a5c'/><path d='M3 5h5M12 5h5' stroke='#1f5c35'/><path d='M8 7h4v4h-4zM10 10h4v4h-4zM6 10h4v4h-4z' fill='#d93b3b'/><path d='M8 7h1v1h-1zM10 10h1v1h-1zM6 10h1v1h-1z' fill='#ff9a8a'/>", "BELL": "<path d='M6 0h2v2h2v1h1v4h1v4h1v2h-12v-2h1v-4h1v-4h1v-1h2z' fill='#f2b632'/><path d='M5 3h2v6h-2z' fill='#ffe08a'/><path d='M1 12h12v1h-12z' fill='#b8801c'/><path d='M6 13h2v2h-2z' fill='#b8801c'/>", "COOKIE": "<path d='M0 3h1v1h-1zM0 4h1v1h-1zM0 5h1v1h-1zM0 6h1v1h-1zM0 7h1v1h-1zM0 8h1v1h-1zM0 9h1v1h-1zM0 10h1v1h-1zM0 12h1v1h-1zM0 13h1v1h-1zM0 14h1v1h-1zM0 15h1v1h-1zM1 0h1v1h-1zM1 1h1v1h-1zM1 2h1v1h-1zM1 3h1v1h-1zM1 10h1v1h-1zM1 11h1v1h-1zM1 12h1v1h-1zM1 15h1v1h-1zM1 16h1v1h-1zM2 0h1v1h-1zM2 11h1v1h-1zM2 16h1v1h-1zM2 17h1v1h-1zM3 0h1v1h-1zM3 17h1v1h-1zM4 0h1v1h-1zM4 1h1v1h-1zM4 17h1v1h-1zM5 1h1v1h-1zM5 2h1v1h-1zM5 17h1v1h-1zM6 2h1v1h-1zM6 17h1v1h-1zM7 2h1v1h-1zM7 16h1v1h-1zM7 17h1v1h-1zM8 2h1v1h-1zM8 16h1v1h-1zM8 17h1v1h-1zM9 2h1v1h-1zM9 17h1v1h-1zM10 1h1v1h-1zM10 2h1v1h-1zM10 17h1v1h-1zM11 0h1v1h-1zM11 1h1v1h-1zM11 17h1v1h-1zM12 0h1v1h-1zM12 17h1v1h-1zM13 0h1v1h-1zM13 11h1v1h-1zM13 16h1v1h-1zM13 17h1v1h-1zM14 0h1v1h-1zM14 1h1v1h-1zM14 2h1v1h-1zM14 3h1v1h-1zM14 10h1v1h-1zM14 11h1v1h-1zM14 12h1v1h-1zM14 15h1v1h-1zM14 16h1v1h-1zM15 3h1v1h-1zM15 4h1v1h-1zM15 5h1v1h-1zM15 6h1v1h-1zM15 7h1v1h-1zM15 8h1v1h-1zM15 9h1v1h-1zM15 10h1v1h-1zM15 12h1v1h-1zM15 13h1v1h-1zM15 14h1v1h-1zM15 15h1v1h-1z' fill='#6b3e22'/><path d='M1 4h1v1h-1zM1 5h1v1h-1zM1 6h1v1h-1zM1 7h1v1h-1zM1 8h1v1h-1zM1 9h1v1h-1zM1 13h1v1h-1zM1 14h1v1h-1zM2 1h1v1h-1zM2 2h1v1h-1zM2 3h1v1h-1zM2 4h1v1h-1zM2 5h1v1h-1zM2 6h1v1h-1zM2 7h1v1h-1zM2 8h1v1h-1zM2 9h1v1h-1zM2 10h1v1h-1zM2 12h1v1h-1zM2 13h1v1h-1zM2 15h1v1h-1zM3 1h1v1h-1zM3 2h1v1h-1zM3 3h1v1h-1zM3 4h1v1h-1zM3 5h1v1h-1zM3 6h1v1h-1zM3 7h1v1h-1zM3 8h1v1h-1zM3 9h1v1h-1zM3 10h1v1h-1zM3 11h1v1h-1zM3 12h1v1h-1zM3 13h1v1h-1zM3 14h1v1h-1zM3 15h1v1h-1zM3 16h1v1h-1zM4 2h1v1h-1zM4 3h1v1h-1zM4 4h1v1h-1zM4 5h1v1h-1zM4 6h1v1h-1zM4 7h1v1h-1zM4 8h1v1h-1zM4 9h1v1h-1zM4 10h1v1h-1zM4 11h1v1h-1zM4 12h1v1h-1zM4 13h1v1h-1zM4 15h1v1h-1zM4 16h1v1h-1zM5 3h1v1h-1zM5 4h1v1h-1zM5 7h1v1h-1zM5 8h1v1h-1zM5 9h1v1h-1zM5 10h1v1h-1zM5 11h1v1h-1zM5 12h1v1h-1zM5 13h1v1h-1zM5 14h1v1h-1zM5 15h1v1h-1zM5 16h1v1h-1zM6 3h1v1h-1zM6 4h1v1h-1zM6 5h1v1h-1zM6 6h1v1h-1zM6 7h1v1h-1zM6 9h1v1h-1zM6 10h1v1h-1zM6 11h1v1h-1zM6 12h1v1h-1zM6 13h1v1h-1zM6 14h1v1h-1zM6 15h1v1h-1zM6 16h1v1h-1zM7 3h1v1h-1zM7 4h1v1h-1zM7 5h1v1h-1zM7 6h1v1h-1zM7 7h1v1h-1zM7 8h1v1h-1zM7 10h1v1h-1zM7 11h1v1h-1zM7 12h1v1h-1zM7 14h1v1h-1zM8 3h1v1h-1zM8 4h1v1h-1zM8 5h1v1h-1zM8 6h1v1h-1zM8 7h1v1h-1zM8 8h1v1h-1zM8 10h1v1h-1zM8 11h1v1h-1zM8 12h1v1h-1zM8 14h1v1h-1zM9 3h1v1h-1zM9 4h1v1h-1zM9 5h1v1h-1zM9 6h1v1h-1zM9 7h1v1h-1zM9 9h1v1h-1zM9 10h1v1h-1zM9 11h1v1h-1zM9 12h1v1h-1zM9 13h1v1h-1zM9 14h1v1h-1zM9 15h1v1h-1zM9 16h1v1h-1zM10 3h1v1h-1zM10 4h1v1h-1zM10 7h1v1h-1zM10 8h1v1h-1zM10 9h1v1h-1zM10 10h1v1h-1zM10 11h1v1h-1zM10 12h1v1h-1zM10 13h1v1h-1zM10 14h1v1h-1zM10 15h1v1h-1zM10 16h1v1h-1zM11 2h1v1h-1zM11 3h1v1h-1zM11 4h1v1h-1zM11 5h1v1h-1zM11 6h1v1h-1zM11 7h1v1h-1zM11 8h1v1h-1zM11 9h1v1h-1zM11 10h1v1h-1zM11 11h1v1h-1zM11 12h1v1h-1zM11 13h1v1h-1zM11 15h1v1h-1zM11 16h1v1h-1zM12 1h1v1h-1zM12 2h1v1h-1zM12 3h1v1h-1zM12 4h1v1h-1zM12 5h1v1h-1zM12 6h1v1h-1zM12 7h1v1h-1zM12 8h1v1h-1zM12 9h1v1h-1zM12 10h1v1h-1zM12 11h1v1h-1zM12 12h1v1h-1zM12 13h1v1h-1zM12 14h1v1h-1zM12 15h1v1h-1zM12 16h1v1h-1zM13 1h1v1h-1zM13 2h1v1h-1zM13 3h1v1h-1zM13 4h1v1h-1zM13 5h1v1h-1zM13 6h1v1h-1zM13 7h1v1h-1zM13 8h1v1h-1zM13 9h1v1h-1zM13 10h1v1h-1zM13 12h1v1h-1zM13 13h1v1h-1zM13 15h1v1h-1zM14 4h1v1h-1zM14 5h1v1h-1zM14 6h1v1h-1zM14 7h1v1h-1zM14 8h1v1h-1zM14 9h1v1h-1zM14 13h1v1h-1zM14 14h1v1h-1z' fill='#c98a52'/><path d='M2 14h1v1h-1zM4 14h1v1h-1zM5 5h1v1h-1zM5 6h1v1h-1zM6 8h1v1h-1zM7 9h1v1h-1zM8 9h1v1h-1zM9 8h1v1h-1zM10 5h1v1h-1zM10 6h1v1h-1zM11 14h1v1h-1zM13 14h1v1h-1z' fill='#fff'/><path d='M7 13h1v1h-1zM7 15h1v1h-1zM8 13h1v1h-1zM8 15h1v1h-1z' fill='#e2574c'/>", "BOW": "<path d='M2 2h3v1h3v1h3v1h3v-2h4v2h3v-1h3v-1h3v-1h3v9h-3v-1h-3v-1h-3v-1h-2v2h1v3h-2v-2h-1v-2h-2v2h-1v2h-2v-3h1v-2h-2v1h-3v1h-3v1h-3z' fill='#c8323c'/><path d='M3 3h2v1h3v1h3v1h2v1h-2v1h-3v1h-3v1h-2zM29 3h-2v1h-3v1h-3v1h-2v1h2v1h3v1h3v1h2z' fill='#e8575f'/><path d='M14 4h4v4h-4z' fill='#a01f2a'/>"};

// ---------- 卡片版面（style.css #top/.famTop/.duo/.title/.modeTag/.ttl，夜間主題＋聖誕裝飾照截圖）----------
const FONT = "'Cubic 11','Cubic11','PingFang TC','Noto Sans TC',monospace";
const S = 3, W = 390 * S; // 照手機版面：390 CSS px 寬（body padding 14px、#top 362px），整數倍率 3x=1170 寬，像素邊界落在整數座標不糊
const esc = (s) => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
function textEm(s){ let w=0; for(const ch of String(s)){ const cp=ch.codePointAt(0);
  // Cubic11 實際字寬（upm 1200）：中文/符號 1300、數字與多數拉丁 700、v 600、空白 400
  if(cp>=0x1f000||(cp>=0x2600&&cp<=0x27bf)) w+=1.0833; else if(cp>=0x2e80) w+=1.0833;
  else if(ch===" ") w+=.3333; else if(ch==="v"||ch==="i"||ch==="l") w+=.5; else w+=.5833; } return w; }
function truncate(s,maxEm){ s=String(s??"").trim(); if(textEm(s)<=maxEm) return s;
  let out="",w=0; for(const ch of s){ const cw=textEm(ch); if(w+cw>maxEm-.9) break; out+=ch; w+=cw; } return out+"…"; }
// app.js XM.deco/end：12/8–12/26 聖誕裝飾（台灣日期）
function xmasByDate(){ try{ const p=new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Taipei",month:"numeric",day:"numeric"}).formatToParts(new Date());
  const mo=+p.find(x=>x.type==="month").value,d=+p.find(x=>x.type==="day").value; return mo===12&&d>=8&&d<=26;
  }catch{ const t=new Date(Date.now()+8*3600e3); return t.getUTCMonth()===11&&t.getUTCDate()>=8&&t.getUTCDate()<=26; } }
// app.js pxArt / xmHatIn：聖誕帽直接畫進貓圖（雪之女王戴皇冠不戴帽）
const pxArt = (rows,pal) => { let r=""; rows.forEach((row,y)=>[...row].forEach((ch,x)=>{ const c=pal[ch]; if(c) r+=`<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`; })); return r; };
function xmSprite(c,kind,xmas){
  let svg = sprite(c,kind,xmas?{xm:1}:undefined);
  if(!xmas || Pix.isQn(c)) return svg;
  const [cx,by,w,rot,pad,flip]=xmHatSpec(c,kind), k=w/14;
  const g=`<g transform="translate(${cx+pad} ${by+pad}) rotate(${rot}) scale(${flip?-k:k} ${k}) translate(-7 -9.5)">${pxArt(XHAT2,{R:"#e2574c",D:"#b8323f",W:"#fff6f0",O:"#4a3428"})}</g>`;
  return svg.replace(/<\/svg>\s*$/,g+"</svg>");
}
// 把遊戲 sprite() 產生的 <svg> 原樣嵌進卡片（只加定位/尺寸，內容不動）
function embedSvg(svg,x,y,w,h){
  const vb=(svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/)||[]).slice(1).join(" ");
  const inner=svg.replace(/^<svg[^>]*>/,"").replace(/<\/svg>\s*$/,"");
  // 座標/尺寸取整：像素圖落在整數像素上，crispEdges 才不會在小數邊界產生灰邊
  return `<svg x="${Math.round(x)}" y="${Math.round(y)}" width="${Math.round(w)}" height="${Math.round(h)}" viewBox="${vb}" shape-rendering="crispEdges" overflow="visible">${inner}</svg>`;
}
const catSvg=(c,kind,xmas,x,y,size)=>embedSvg(xmSprite(c||"orange",kind,xmas),x,y,size,size);
const iconSvg=(name,x,y,w,pal)=>embedSvg(icon(name,pal),x,y,w,w);
// style.css body.xmas 裝飾圖（--xs-holly/--xs-bell/--xs-cookie/#top::after 蝴蝶結，原樣抽出）
function assetSvg(inner,vb,x,y,w,h,extra=""){
  return `<svg x="${Math.round(x)}" y="${Math.round(y)}" width="${Math.round(w)}" height="${Math.round(h)}" viewBox="${vb}" shape-rendering="crispEdges" ${extra}>${inner}</svg>`;
}
// app.js modeArt + style.css .mpArt/.modeTag（scale(.6)）
function modeArtSvg(mode,cx,cy){
  const d=MODES[mode]||MODES.couple, k=.6*S;
  if(d.solo){ const size=40*k, iw=18*k;
    return catSvg(d.a[0],d.a[1],false,cx-(size+iw)/2,cy-size/2,size)+iconSvg(d.mid,cx-(size+iw)/2+size-4*k,cy-22*k,iw); }
  const aw=(d.fam?46:40)*k, bw=(d.fam?28:40)*k, iw=18*k, total=aw+bw+iw-8*k, x0=cx-total/2;
  return catSvg(d.a[0],d.a[1],false,x0,cy-aw/2,aw)
    + iconSvg(d.mid,x0+aw-4*k,cy-22*k,iw)
    + `<g transform="translate(${(2*(x0+aw+iw-8*k)+bw).toFixed(1)} 0) scale(-1 1)">${catSvg(d.b[0],d.b[1],false,x0+aw+iw-8*k,cy-bw/2,bw)}</g>`;
}
// app.js ttlHtml + style.css .ttl.t1–t11/.twg/.tfx（靜態呈現，動畫不畫）；Lv40 用 S40/S40PL 原圖
const WING_EDGE={7:"#8a7cf0",8:"#5fb8f0",9:"#ff9ec4",10:"#e0b54a",11:"#d9a521"};
const TTL_CSS={
 1:{l:"#f3ece6",m:"#c8b6a6",d:"#8a7464",pad:[5,10],rad:0,bw:3},
 2:{l:"#ffe3ea",m:"#ff9eb5",d:"#d9577a",pad:[5,12],rad:10,bw:3},
 3:{l:"#ffe9d6",m:"#ffb37a",d:"#d9772f",pad:[4,11,4,4],rad:99,bw:3},
 4:{l:"#dcf5e8",m:"#6fcf9f",d:"#2f9467",pad:[5,11,5,26],rad:8,bw:3},
 5:{l:"#ddeeff",m:"#6fb0ec",d:"#2f6fb5",t:"#fff",pad:[6,13],rad:12,bw:0},
 6:{l:"#fff1c4",m:"#f2c14e",d:"#b07d10",t:"#fff",pad:[6,16],rad:0,bw:3},
 7:{m:"#8a7cf0",d:"#1d1b3d",t:"#fff",pad:[6,13],rad:99,bw:3},
 8:{m:"#6fd0ff",d:"#0f2247",t:"#fff",pad:[6,13],rad:8,bw:3},
 9:{m:"#ff9ec4",d:"#b4579a",pad:[6,14],rad:99,bw:2},
 10:{m:"#f2c14e",d:"#b07d10",pad:[6,13],rad:8,bw:3},
 11:{m:"#ffd36b",d:"#9a6b12",t:"#5a3b05",pad:[6,14],rad:99,bw:3},
};
// 動畫時間 t（秒，null=靜態）：節奏照 style.css keyframes
// s40Up 1.8s / s40Halo 2.4s / s40Tw 1.3s / s40Shine 3.2s / ttlFlap 1.1s steps(6) / ttlTw 1.4s / ttlHt 2.4s
const easeIO=(x)=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
function keyLerp(t,dur,stops){ // stops: [[比例,值],...] 循環
  const ph=((t%dur)+dur)%dur/dur;
  for(let i=0;i<stops.length-1;i++){ const [p0,v0]=stops[i],[p1,v1]=stops[i+1];
    if(ph>=p0&&ph<=p1) return v0+(v1-v0)*easeIO(p1===p0?0:(ph-p0)/(p1-p0)); }
  return stops[stops.length-1][1];
}
function ttlSvg(level,title,cx,cy,anim=null,sel=null){
  const n=Math.max(1,level|0), name=String(title||"").replace(/^Lv\d+\s*/,"");
  // 自由切換稱號：外觀用選的階（1-12/40 且不高於實際等級），Lv 數字仍是實際等級 n
  const chosen=[1,2,3,4,5,6,7,8,9,10,11,12,40].includes(sel|0)&&(sel|0)<=n?sel|0:n;
  // style.css .ttlRow .ttlBig zoom:1.12，但 .ttlW.s40/.d40 zoom:1（Lv40 不放大）
  const z=(chosen>=40?1:1.12)*S;
  if(chosen>=40){
    // .ttl.t40：height:28px、padding:0 20px、font-size:14px、.tlv 10px #ffe9a8、gap:5px
    const fs=14*z, tlvFs=10*z, gap=5*z, bh=28*z;
    const tw=textEm(name)*fs, lw=textEm("Lv"+n)*tlvFs, bw=tw+lw+gap+40*z, x=cx-bw/2, y=cy-bh/2;
    let g="";
    // S40 熾天使翅膀（.ttlW.s40 .twg：width:40px、left/right:-34px、top:50% translateY(-46%)；
    // 左翼 scaleX(-1)、右翼原圖）。翅膀照 app.js s40Seam 分上/下兩片分別拍動。
    const ww=40*z, wh=ww*S40.length/S40[0].length, wx=cx+bw/2-6*z, wy=cy-wh*.46;
    const s40Seam=px=>Math.max(44,Math.min(56,Math.round(58-(px-16)*0.55)));
    const s40In=(px,py,part)=>part==="u"?py<s40Seam(px):!(py+(px<=44?9:0)<s40Seam(px));
    const wingPart=(part)=>{
      let r=""; S40.forEach((row,yy)=>{ let xx=0; while(xx<row.length){ const ch=row[xx];
        if(ch==="."||!s40In(xx,yy,part)){xx++;continue;}
        let e=xx; while(e<row.length&&row[e]===ch&&s40In(e,yy,part))e++;
        r+=`<rect x="${xx}" y="${yy}" width="${e-xx}" height="1" fill="${S40C_GOLD.P[ch]}"/>`; xx=e; } });
      return r;
    };
    // s40Up 1.8s：rotate 1deg -> -10deg scale(1.02)（45%）；s40Dn：0 -> 3deg scaleY(1.02)，延遲 .06s
    // transform-origin:1% 46%（靠名牌的翼根）
    const ox=wx+ww*.01, oy=wy+wh*.46;
    const flapU=anim==null?1:keyLerp(anim,1.8,[[0,1],[.45,-10],[1,1]]);
    const scU=anim==null?1:keyLerp(anim,1.8,[[0,1],[.45,1.02],[1,1]]);
    const flapD=anim==null?0:keyLerp(anim-.06,1.8,[[0,0],[.45,3],[1,0]]);
    const scD=anim==null?1:keyLerp(anim-.06,1.8,[[0,1],[.45,1.02],[1,1]]);
    // 翼面光澤 .shn：寬 60% 的斜向亮帶 2.2s 掃過，mask 是翅膀形狀本身
    const shPh=anim==null?-.6:(((anim%2.2)+2.2)%2.2/2.2)*3.4-1.2;
    const partSvg=(part,rot,sx,sy)=>{
      const rects=wingPart(part), cid="s40w"+part;
      return `<g transform="rotate(${rot.toFixed(2)} ${ox.toFixed(1)} ${oy.toFixed(1)}) translate(${ox.toFixed(1)} ${oy.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${(-ox).toFixed(1)} ${(-oy).toFixed(1)})">`
        +`<svg x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="${ww.toFixed(1)}" height="${wh.toFixed(1)}" viewBox="0 0 ${S40[0].length} ${S40.length}" shape-rendering="crispEdges">${rects}</svg>`
        +(anim==null?"":(()=>{ const sx0=wx+shPh*ww, sw2=ww*.35, sk=wh*.35;
          const pts=[[sx0+sk,wy],[sx0+sw2+sk,wy],[sx0+sw2,wy+wh],[sx0,wy+wh]]
            .map(([px,py])=>[Math.max(wx,Math.min(wx+ww,px)),py]);
          return `<polygon points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" ")}" fill="rgba(255,255,255,.18)"/>`; })())
        +`</g>`;
    };
    // 翅膀後光暈 .twg:before：left:-10%、top:5%、110%x90%、radial closest-side、opacity:.55
    // 光暈不用 radialGradient（Mac CoreSVG 渲染不可靠）：兩層低透明度橢圓
    const glow=`<ellipse cx="${(wx+ww*.45).toFixed(1)}" cy="${(wy+wh*.5).toFixed(1)}" rx="${(ww*.55).toFixed(1)}" ry="${(wh*.45).toFixed(1)}" fill="${S40C_GOLD.gl}" opacity=".14"/>`
      +`<ellipse cx="${(wx+ww*.45).toFixed(1)}" cy="${(wy+wh*.5).toFixed(1)}" rx="${(ww*.38).toFixed(1)}" ry="${(wh*.32).toFixed(1)}" fill="${S40C_GOLD.gl}" opacity=".16"/>`;
    const wingR=glow+partSvg("d",flapD,1,scD)+partSvg("u",flapU,scU,scU);
    g+=`<g transform="translate(${(2*cx).toFixed(1)} 0) scale(-1 1)">${wingR}</g>`+wingR;
    // 光環 .halo：top:-26px、44x9px（含 border 3px）、s40Halo 2.4s 上下浮動 3px
    const haloDy=anim==null?0:keyLerp(anim,2.4,[[0,0],[.5,-3*z],[1,0]]);
    g+=`<ellipse cx="${cx}" cy="${(y-26*z+4.5*z+haloDy).toFixed(1)}" rx="${20.5*z}" ry="${3*z}" fill="none" stroke="${S40C_GOLD.hc}" stroke-width="${3*z}"/>`;
    // 名牌：.ttl.t40 border-radius:9px、box-shadow:0 0 6px var(--gl)；
    // 中圖 background:var(--pm) 0 0/8px 28px repeat-x、content-box（x+20 起）；左/右圖寬 18.6px、left/right:2px
    g+=`<defs><pattern id="s40pm" x="${(x+20*z).toFixed(1)}" width="${8*z}" height="${bh}" patternUnits="userSpaceOnUse"><image href="${S40PL_GOLD.m}" width="${8*z}" height="${bh}" preserveAspectRatio="none" style="image-rendering:pixelated"/></pattern>`
      +`<clipPath id="s40plate"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh}" rx="${9*z}"/></clipPath></defs>`;
    g+=`<rect x="${(x-6*z).toFixed(1)}" y="${(y-6*z).toFixed(1)}" width="${(bw+12*z).toFixed(1)}" height="${bh+12*z}" rx="${15*z}" fill="${S40C_GOLD.gl}" opacity=".18"/>`
      +`<rect x="${(x-3*z).toFixed(1)}" y="${(y-3*z).toFixed(1)}" width="${(bw+6*z).toFixed(1)}" height="${bh+6*z}" rx="${12*z}" fill="${S40C_GOLD.gl}" opacity=".22"/>`;
    g+=`<g clip-path="url(#s40plate)">`
      +`<rect x="${(x+20*z).toFixed(1)}" y="${y.toFixed(1)}" width="${(bw-40*z).toFixed(1)}" height="${bh}" fill="url(#s40pm)"/>`
      +`<image href="${S40PL_GOLD.l}" x="${(x+2*z).toFixed(1)}" y="${y.toFixed(1)}" width="${18.6*z}" height="${bh}" preserveAspectRatio="none" style="image-rendering:pixelated"/>`
      +`<image href="${S40PL_GOLD.r}" x="${(x+bw-20.6*z).toFixed(1)}" y="${y.toFixed(1)}" width="${18.6*z}" height="${bh}" preserveAspectRatio="none" style="image-rendering:pixelated"/>`
      +`</g>`;
    // 皇冠 .pcr：top:-12px、width:33px、置中
    g+=embedSvg(S40PL_GOLD.cr,cx-16.5*z,y-12*z,33*z,33*z*11/22);
    if(anim!=null){ // .psh 光澤掃過名牌 s40Shine 3.2s（left/right:8px、top/bottom:4px、寬 40%）
      const ph=((anim%3.2)+3.2)%3.2/3.2, shx=x-0.44*bw+ph*1.88*bw;
      const shPts=[[shx+bh*.32,y+4*z],[shx+bw*.4+bh*.32,y+4*z],[shx+bw*.4,y+bh-4*z],[shx,y+bh-4*z]]
        .map(([px,py])=>[Math.max(x+8*z,Math.min(x+bw-8*z,px)),py]);
      g+=`<polygon points="${shPts.map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" ")}" fill="rgba(255,255,255,.22)"/>`;
    }
    // 文字：text-shadow:1px 1px 0 rgba(0,0,0,.6),0 0 4px rgba(0,0,0,.35)（用偏移副本，不用描邊蓋字）
    // Cubic11 字形 y 範圍 -200..900/1200，基線在中心下 .292em
    const tx=cx-(lw+gap+tw)/2, lvY=cy+tlvFs*.292, nmY=cy+fs*.292;
    g+=`<text x="${(tx+z).toFixed(1)}" y="${(lvY+z).toFixed(1)}" font-family="${FONT}" font-size="${tlvFs.toFixed(1)}" fill="rgba(0,0,0,.6)">Lv${n}</text>`;
    g+=`<text x="${tx.toFixed(1)}" y="${lvY.toFixed(1)}" font-family="${FONT}" font-size="${tlvFs.toFixed(1)}" fill="#ffe9a8">Lv${n}</text>`;
    g+=`<text x="${(tx+lw+gap+z).toFixed(1)}" y="${(nmY+z).toFixed(1)}" font-family="${FONT}" font-size="${fs.toFixed(1)}" fill="rgba(0,0,0,.6)">${esc(name)}</text>`;
    g+=`<text x="${(tx+lw+gap).toFixed(1)}" y="${nmY.toFixed(1)}" font-family="${FONT}" font-size="${fs.toFixed(1)}" fill="#fff">${esc(name)}</text>`;
    // 星光 .spk：10px、a left:-40 top:-16、b right:-42 top:-12、c right:-38 bottom:-18、d left:-36 bottom:-16（相對名牌框）
    [[x-40*z,y-16*z,S40C_GOLD.hc,0],[x+bw+32*z,y-12*z,"#fff",.6],
     [x+bw+28*z,y+bh+8*z,S40C_GOLD.gl,.3],[x-36*z,y+bh+6*z,S40C_GOLD.hc,.9]].forEach(([px,py,col,dl])=>{
      const tw2=anim==null?1:(((anim+dl)%1.3)/1.3<.5?1:.25); // s40Tw 1.3s steps(2)
      const sz=10*z*(tw2===1?1:.55);
      g+=`<g opacity="${tw2}">${iconSvg("twk",px+(10*z-sz)/2,py+(10*z-sz)/2,sz,{O:col})}</g>`; });
    // 羽毛 .fth：7px、a left:-22 top:4、b right:-24 top:0（延遲 1.6s），s40Fall 3.2s 飄落旋轉
    const FEATHER=`<svg viewBox="0 0 5 9" shape-rendering="crispEdges"><rect x="2" y="0" width="1" height="1" fill="#6a6a80"/><rect x="1" y="1" width="3" height="5" fill="#fff"/><rect x="0" y="2" width="1" height="3" fill="#d4d4e4"/><rect x="2" y="6" width="1" height="3" fill="#9a9ab0"/></svg>`;
    [[x-22*z,y+4*z,0],[x+bw+17*z,y,1.6]].forEach(([px,py,dl])=>{
      if(anim==null) return;
      const ph=(((anim+dl)%3.2)+3.2)%3.2/3.2, op=ph<.15?ph/.15:1;
      g+=`<g opacity="${op.toFixed(2)}" transform="translate(${(px+8*z*ph).toFixed(1)} ${(py+(-6+40*ph)*z).toFixed(1)}) rotate(${(160*ph).toFixed(0)} ${(3.5*z).toFixed(1)} ${(6.3*z).toFixed(1)})">${embedSvg(FEATHER,0,0,7*z,7*z*9/5)}</g>`; });
    return g;
  }
  const t=Math.min(chosen,11), c=TTL_CSS[t], fs=15*z, tlvFs=11*z, gap=5*z;
  const pad=c.pad.length===2?[c.pad[0],c.pad[1],c.pad[0],c.pad[1]]:c.pad;
  const icW=t===3?21*z:t===4?0:0;
  const lw=t===3?textEm("Lv"+n)*tlvFs+8*z:textEm("Lv"+n)*tlvFs;
  const tw=textEm(name)*fs;
  const bw=pad[1]*z+pad[3]*z+icW+(icW?gap:0)+lw+gap+tw;
  const bh=fs+(pad[0]+pad[2])*z+(c.bw?c.bw*2*z:0);
  const x=cx-bw/2, y=cy-bh/2, rad=Math.min(c.rad*z,bh/2);
  let g="";
  if(t>=7){ // ANGEL_W1 小翅膀（WING_EDGE 依階級色），.twg width:34px、left/right:-26px、translateY(-60%)
    const ww=34*z, wh=ww*ANGEL_W1.length/ANGEL_W1[0].length;
    const wingSvg=pix(ANGEL_W1,{O:WING_EDGE[t],W:"#ffffff"},{pad:0});
    // ttlFlap 1.1s steps(6) rotate 0 -> -16deg(50%)，origin 6% 62%（t>=9 才拍）
    const flap=(anim==null||t<9)?0:Math.round(keyLerp(anim,1.1,[[0,0],[.5,-16],[1,0]])/2.67)*2.67;
    const rx=x+bw-8*z, ry=cy-wh*.60;
    const wingR=`<g transform="rotate(${flap.toFixed(2)} ${(rx+ww*.06).toFixed(1)} ${(ry+wh*.62).toFixed(1)})">${embedSvg(wingSvg,rx,ry,ww,wh)}</g>`;
    g+=`<g transform="translate(${(2*cx).toFixed(1)} 0) scale(-1 1)">${wingR}</g>`+wingR;
  }
  if(t===6){ g+=`<polygon points="${x-11*z},${y+5*z} ${x},${y+5*z} ${x},${y+bh} ${x-11*z},${y+bh} ${x-6*z},${cy}" fill="${c.d}"/>`
    +`<polygon points="${x+bw},${y+5*z} ${x+bw+11*z},${y+5*z} ${x+bw+11*z},${y+bh} ${x+bw},${y+bh} ${x+bw+6*z},${cy}" fill="${c.d}"/>`; }
  const gradId="ttlg"+t;
  let fill=c.l||c.m;
  // 漸層改純色（Mac CoreSVG 漸層渲染不可靠，取中間色）
  if(t===7) fill="#3d367c"; if(t===8) fill="#274a86"; if(t===9) fill="#e8f3e0";
  if(t===10) fill="#fffaf0"; if(t===11) fill="#ffd166";
  if(t===5) g+=`<rect x="${(x-3*z).toFixed(1)}" y="${(y-3*z).toFixed(1)}" width="${(bw+6*z).toFixed(1)}" height="${(bh+6*z).toFixed(1)}" rx="${15*z}" fill="none" stroke="${c.d}" stroke-width="${3*z}"/>`;
  if(t===10) g+=`<rect x="${(x-2*z).toFixed(1)}" y="${(y-2*z).toFixed(1)}" width="${(bw+4*z).toFixed(1)}" height="${(bh+4*z).toFixed(1)}" rx="${10*z}" fill="none" stroke="#fff" stroke-width="${2*z}"/>`;
  g+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${rad.toFixed(1)}" fill="${fill}" ${c.bw?`stroke="${c.d}" stroke-width="${c.bw*z}"`:""}/>`;
  if(t===1) g+=`<rect x="${(x+3*z).toFixed(1)}" y="${(y+bh-6*z).toFixed(1)}" width="${(bw-6*z).toFixed(1)}" height="${3*z}" fill="${c.m}"/>`;
  if(t===3) g+=`<rect x="${x.toFixed(1)}" y="${(y+bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${3*z}" rx="${1.5*z}" fill="${c.d}"/>`;
  if(t===5) g+=`<rect x="${(x+6*z).toFixed(1)}" y="${(y+6*z).toFixed(1)}" width="${(bw-12*z).toFixed(1)}" height="${(bh-12*z).toFixed(1)}" rx="${6*z}" fill="none" stroke="#fff" stroke-width="${2*z}" stroke-dasharray="${5*z} ${4*z}"/>`;
  if(t===7){ [[.15,.35,"#fff"],[.62,.70,"#fff"],[.85,.30,"#ffe68a"],[.40,.20,"#bfe3ff"]].forEach(([fx,fy,col])=>
    g+=`<circle cx="${(x+bw*fx).toFixed(1)}" cy="${(y+bh*fy).toFixed(1)}" r="${1.2*z}" fill="${col}"/>`); }
  if(t===2){ g+=`<polygon points="${x+14*z},${y-11*z} ${x+21*z},${y+1*z} ${x+7*z},${y+1*z}" fill="${c.d}"/>`
    +`<polygon points="${x+bw-14*z},${y-11*z} ${x+bw-7*z},${y+1*z} ${x+bw-21*z},${y+1*z}" fill="${c.d}"/>`; }
  if(t===8) g+=`<ellipse cx="${cx}" cy="${(y-7.5*z).toFixed(1)}" rx="${12.5*z}" ry="${2*z}" fill="none" stroke="#ffd36b" stroke-width="${3*z}"/>`; // .ttl.t8:before 28x7px 含 border
  if(t>=10) g+=iconSvg("crown",cx-11*z,y-15*z,22*z);
  let tx=x+pad[3]*z;
  if(t===3){ g+=`<circle cx="${(tx+10.5*z).toFixed(1)}" cy="${cy}" r="${10.5*z}" fill="#fff" stroke="${c.d}" stroke-width="${2*z}"/>`;
    g+=iconSvg("heart",tx+4*z,cy-6.5*z,13*z); tx+=icW+gap; }
  if(t===4) g+=iconSvg("heart",x-14*z,cy-16*z,32*z,{K:"#6fcf9f",W:"#fff",O:"#2f9467"});
  if(t===6) g+=iconSvg("crown",tx,cy-7.5*z,15*z), tx+=0; // TTL_IC[6] 皇冠小圖示（與 Lv 並排時遊戲 gap 5px）
  const lvX=t===6?tx+15*z+gap:tx;
  if(t===3) g+=`<rect x="${lvX.toFixed(1)}" y="${(cy-tlvFs*.72).toFixed(1)}" width="${lw.toFixed(1)}" height="${(tlvFs*1.44).toFixed(1)}" rx="${5*z}" fill="${c.d}"/>`;
  // 基線：Cubic11 字形中心在基線上 .292em；白字用 text-shadow 偏移副本（.ttl.t5/t6/t7 text-shadow:1px 1px 0 var(--d)）
  if(c.t==="#fff") g+=`<text x="${(lvX+z).toFixed(1)}" y="${(cy+tlvFs*.292+z).toFixed(1)}" font-family="${FONT}" font-size="${tlvFs.toFixed(1)}" fill="${c.d}">Lv${n}</text>`;
  g+=`<text x="${(lvX+(t===3?4*z:0)).toFixed(1)}" y="${(cy+tlvFs*.292).toFixed(1)}" font-family="${FONT}" font-size="${tlvFs.toFixed(1)}" fill="${t===3?"#fff":(c.t||"#4a2f25")}" opacity="${t===3?1:.9}">Lv${n}</text>`;
  if(c.t==="#fff") g+=`<text x="${(lvX+lw+gap+z).toFixed(1)}" y="${(cy+fs*.292+z).toFixed(1)}" font-family="${FONT}" font-size="${fs.toFixed(1)}" fill="${c.d}">${esc(name)}</text>`;
  g+=`<text x="${(lvX+lw+gap).toFixed(1)}" y="${(cy+fs*.292).toFixed(1)}" font-family="${FONT}" font-size="${fs.toFixed(1)}" fill="${c.t||"#4a2f25"}">${esc(name)}</text>`;
  if(t>=9){ [[x-34*z,y-12*z,13*z,"#ffd36b",0],[x+bw+25*z,y-10*z,11*z,"#ff9ec4",.7],
      [x+bw*.86-10*z,y+bh+2*z,10*z,WING_EDGE[t],.35]].forEach(([px,py,sz0,col,dl])=>{
      const tw=anim==null?1:(((anim+dl)%1.4)/1.4<.5?1:.2); // ttlTw 1.4s steps(2)
      const sz=sz0*(tw===1?1:.6);
      g+=`<g opacity="${tw}">${iconSvg("twk",px+(sz0-sz)/2,py+(sz0-sz)/2,sz,{O:col})}</g>`; }); }
  if(t>=11){ [[x-14*z,0],[x+bw+4*z,1.2]].forEach(([px,dl])=>{ // ttlHt 2.4s 愛心上升淡出
      if(anim==null){ g+=iconSvg("heart",px,y+bh*.6-12*z,12*z); return; } // .tfx.h1/h2 bottom:40%
      const ph=(((anim+dl)%2.4)+2.4)%2.4/2.4, op=ph<.2?ph/.2:1-(ph-.2)/.8;
      g+=`<g opacity="${Math.max(0,op).toFixed(2)}">${iconSvg("heart",px,y+bh*.6-12*z-22*z*ph,12*z)}</g>`; }); }
  return g;
}

export function renderCardSvg(data = {}, anim = null) {
  const members=(Array.isArray(data.members)?data.members:[]).slice(0,6);
  const n=members.length;
  const mode=MODES[data.mode]?data.mode:(Object.keys(MODES).find(k=>MODES[k].name===data.mode_label)||"family");
  const modeLabel=data.mode_label||MODES[mode].name;
  const xmas=typeof data.xmas==="boolean"?data.xmas:xmasByDate();
  // 主題變數（style.css :root 與 body[data-theme=...]；聖誕 xr/xg 依 body.xmas 各主題）
  const THEME_VARS={
    cream:{ink:"#5a3b2e",muted:"#8f7365",mintT:"#3f9c76",paper:"#fffaf2",bg:"#f6eee3",grid:"rgba(90,59,46,.045)",xr:"#c8323c",xg:"#2f6b4a"},
    strawberry:{ink:"#6b2f3f",muted:"#a86b7e",mintT:"#3f9c76",paper:"#fff8fa",bg:"#ffeef2",grid:"rgba(107,47,63,.05)",xr:"#c8323c",xg:"#2f6b4a"},
    mint:{ink:"#2f5a4b",muted:"#5f8a79",mintT:"#d9547c",paper:"#f6fffb",bg:"#e4f5ee",grid:"rgba(47,90,75,.05)",xr:"#c8323c",xg:"#2f6b4a"},
    sky:{ink:"#34496a",muted:"#6a82a6",mintT:"#3f9c76",paper:"#f8fbff",bg:"#e7f0fb",grid:"rgba(52,73,106,.05)",xr:"#c8323c",xg:"#2f6b4a"},
    lavender:{ink:"#4e3a6e",muted:"#7f6ca3",mintT:"#3f9c76",paper:"#fbf8ff",bg:"#f0eafa",grid:"rgba(78,58,110,.05)",xr:"#c8323c",xg:"#2f6b4a"},
    honey:{ink:"#6b4a1f",muted:"#957a4c",mintT:"#3f9c76",paper:"#fffaee",bg:"#fff1cf",grid:"rgba(107,74,31,.05)",xr:"#c8323c",xg:"#2f6b4a"},
    gameboy:{ink:"#1f3a1f",muted:"#4d6b3c",mintT:"#2f5524",paper:"#cfdba6",bg:"#b9c78f",grid:"rgba(31,58,31,.08)",xr:"#1f3a1f",xg:"#3f6b30"},
    night:{ink:"#f1ecff",muted:"#9aa1cc",mintT:"#6fd3b0",paper:"#272c48",bg:"#1b1f35",grid:"rgba(255,255,255,.035)",xr:"#ff7b84",xg:"#6fcf97"},
    mono:{ink:"#222222",muted:"#6f6f6f",mintT:"#444444",paper:"#fafafa",bg:"#efefef",grid:"rgba(0,0,0,.05)",xr:"#222222",xg:"#555555"},
  };
  const tv=THEME_VARS[data.theme]||THEME_VARS.night;
  const ink=tv.ink,muted=tv.muted,mintT=tv.mintT,paper=tv.paper,bg=tv.bg;
  const xr=tv.xr,xg=tv.xg;
  const fam=mode==="family";
  // 手機版面：body padding 14px、#top 寬 362px、xmas margin-top:10px + body padding-top:10px
  // #top xmas padding:34px 6px 12px；雙人貓 104px＋名字15px/狀態11px（margin-top:-4px）=> 高約 176px
  // 家人貓 92px＋名字14px/狀態10px => 高約 164px。非聖誕 #top 無框無 padding，貓直接在頂部。
  const sx=14*S,sy=(xmas?20:10)*S,sw=362*S,sh=((fam?164:176)-(xmas?0:46))*S;
  const lv40=[40].includes(data.ttl|0)&&(data.ttl|0)<=(data.level|0)||(!data.ttl&&(data.level|0)>=40);
  // 稱號列（標題/模式行已移除）：.ttlRow margin:6px 0 2px、.ttlBig padding:4px 0；
  // Lv40 .ttlW.s40 margin:26px 38px 14px、名牌高 28px => 中心在舞台下 6+4+26+14=50px
  const ttlCy=sy+sh+(lv40?50:46)*S; // 非 Lv40：zoom 1.12 後皇冠/貓耳/星光往上延伸約 28px，不壓舞台
  const H=Math.round(ttlCy+(lv40?46:40)*S); // 翅膀下緣（中心下約 36px）不裁底
  const catSize=(fam?(n>=4?62:92):104)*S;
  const nameFs=(fam?(n>=5?12:14):15)*S, statusFs=(fam?10:11)*S;
  const catY=sy+(xmas?34:0)*S;
  // 名字基線：貓底 + margin-top:-4px + Cubic11 ascent(1000/1200 em)
  const nameY=catY+catSize+((fam?14:15)*1000/1200-4)*S;
  const statusY=nameY+(fam?12.9:14.2)*S;
  let cats="";
  const memberSvg=(m,cx)=>{
    const st=m?.status&&typeof m.status==="object"?m.status:null;
    const def=st?STATUSES.find(s=>s[0]===st.key):null;
    const face=def?STATUS_FACE[def[0]]:(m?.me?"normal":"curl"); // app.js statusFace（心情資料卡片沒有，略）
    let g=catSvg(m?.cat||"white",face,xmas,cx-catSize/2,catY,catSize);
    const slotW=fam?96*S:104*S;
    const name=truncate(m?.name||"小貓",(slotW-8)/nameFs)||"小貓";
    g+=`<text x="${cx}" y="${nameY.toFixed(1)}" text-anchor="middle" font-family="${FONT}" font-size="${nameFs}" fill="${ink}">${esc(name)}</text>`;
    const stTx=def&&def[0]!=="free"?` ${def[2]}${def[1]}`:"";
    const on=!!m?.me; // 在線狀態後端查不到：自己在線、其他人照離線顯示（同首頁離線）
    const stText=m?.me?`● 你${stTx}`:stTx?`${on?"●":"○"}${stTx}`:on?"● 在線":"○ 睡著了";
    g+=`<text x="${cx}" y="${statusY.toFixed(1)}" text-anchor="middle" font-family="${FONT}" font-size="${statusFs}" fill="${on?mintT:muted}">${esc(truncate(stText,(slotW-8)/statusFs))}</text>`;
    return g;
  };
  if(n===0){
    cats=`<text x="${W/2}" y="${sy+sh/2}" text-anchor="middle" font-family="${FONT}" font-size="${15*S}" fill="${muted}">還沒有成員</text>`;
  }else if(fam){
    const slot=Math.min(96*S,(sw-12*S)/n), total=slot*n+2*S*(n-1), x0=W/2-total/2;
    members.forEach((m,i)=>{ cats+=memberSvg(m,x0+slot*(i+.5)+2*S*i); });
  }else if(n===1){
    cats=memberSvg(members[0],W/2);
  }else{
    const who=104*S,mid=28*S,gap=4*S,total=who*2+mid+gap*2,x0=W/2-total/2;
    cats=memberSvg(members[0],x0+who/2)+memberSvg(members[1],x0+who+gap+mid+gap+who/2);
    const pulse=anim==null?1:1+.14*Math.sin(anim*Math.PI*2/1.6); // 中間愛心跳動
    cats+=iconSvg(MODES[mode].mid,W/2-mid*pulse/2,catY+76*S-mid*pulse/2,mid*pulse); // .mid padding-bottom:40px、align-items:flex-end => 愛心中心在貓頂下 76px
    if(n>2){ const slot=Math.min(62*S,(sw-12*S)/(n-2)); members.slice(2).forEach((m,i)=>{
      // 非家人模式遊戲只顯示兩人；卡片多出的人縮小排在下方（不遺漏成員）
      const cx=W/2-slot*(n-2)/2+slot*(i+.5);
      cats+=catSvg(m?.cat||"white",m?.status?STATUS_FACE[m.status.key]||"curl":"curl",xmas,cx-slot/2,statusY+6,slot);
    }); }
  }
  // 背景：xmas 紅綠格紋（style.css body.xmas night）／平常夜間底＋格線（body background）
  let bgSvg=`<rect width="${W}" height="${H}" fill="${bg}"/>`;
  if(xmas){
    bgSvg+=`<defs><pattern id="plaid" width="${72*S}" height="${72*S}" patternUnits="userSpaceOnUse">
      <rect x="${30*S}" width="${12*S}" height="${72*S}" fill="${data.theme==="night"||!THEME_VARS[data.theme]?"rgba(255,110,120,.08)":"rgba(200,50,60,.11)"}"/>
      <rect x="${48*S}" width="${4*S}" height="${72*S}" fill="${data.theme==="night"||!THEME_VARS[data.theme]?"rgba(111,207,151,.07)":"rgba(47,107,74,.10)"}"/>
      <rect y="${30*S}" width="${72*S}" height="${12*S}" fill="${data.theme==="night"||!THEME_VARS[data.theme]?"rgba(255,110,120,.08)":"rgba(200,50,60,.11)"}"/>
      <rect y="${48*S}" width="${72*S}" height="${4*S}" fill="${data.theme==="night"||!THEME_VARS[data.theme]?"rgba(111,207,151,.07)":"rgba(47,107,74,.10)"}"/>
    </pattern></defs><rect width="${W}" height="${H}" fill="url(#plaid)"/>`;
  }else{
    bgSvg+=`<defs><pattern id="grid" width="${24*S}" height="${24*S}" patternUnits="userSpaceOnUse">
      <rect width="${24*S}" height="${2*S}" fill="${tv.grid}"/>
      <rect width="${2*S}" height="${24*S}" fill="${tv.grid}"/>
    </pattern></defs><rect width="${W}" height="${H}" fill="url(#grid)"/>`;
  }
  // #top 舞台框（xmas：綠框＋紅影＋糖霜邊＋冬青＋燈串＋蝴蝶結；平常無框）
  let stage="";
  if(xmas){
    stage+=`<rect x="${sx+5*S}" y="${sy+5*S}" width="${sw}" height="${sh}" fill="${xr}"/>`;
    stage+=`<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="${paper}" stroke="${xg}" stroke-width="${3*S}"/>`;
    stage+=`<clipPath id="stageClip"><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}"/></clipPath><g clip-path="url(#stageClip)">`;
    // 糖霜邊：radial-gradient(circle at 8px 3px,#fff 6px) 16x12 repeat-x ＋薑餅條
    for(let x=sx+8*S;x<sx+sw;x+=16*S) stage+=`<circle cx="${x}" cy="${sy+3*S}" r="${6*S}" fill="#fff"/>`;
    stage+=`<rect x="${sx}" y="${sy}" width="${sw}" height="${7*S}" fill="#c98a52" opacity=".0"/>`;
    stage+=`<rect x="${sx}" y="${sy+7*S}" width="${sw}" height="${2*S}" fill="#8a5230"/>`;
    // 燈串 #top::before：left/right 4%、top 14px、48px 一組四色燈
    const lx0=sx+sw*.04,lx1=sx+sw*.96,ly=sy+14*S;
    stage+=`<rect x="${lx0}" y="${ly+6*S}" width="${lx1-lx0}" height="${1.5*S}" fill="#5a3b2e"/>`;
    const bulbCols=["#e2574c","#ffd36b","#6fbf73","#6fa8e8"],bulbOff=[[6,9],[18,11],[30,9],[42,11]];
    for(let gx=lx0;gx<lx1;gx+=48*S) bulbOff.forEach(([dx,dy],i)=>{
      if(gx+dx*S<lx1) stage+=`<circle cx="${gx+dx*S}" cy="${ly+dy*S}" r="${3*S}" fill="${bulbCols[i]}"/>`; });
    stage+=assetSvg(ASSETS.HOLLY,"0 0 20 14",sx+8*S,sy+22*S,40*S,28*S);
    stage+=assetSvg(ASSETS.HOLLY,"0 0 20 14",sx+sw-48*S,sy+22*S,40*S,28*S);
    stage+=cats+`</g>`;
    if(!fam&&n===2){ // 薑餅貓 .duo::before/after
      stage+=`<g transform="rotate(-10 ${sx+19*S} ${sy+sh-19*S})">${assetSvg(ASSETS.COOKIE,"0 0 16 18",sx+2*S,sy+sh-38*S,34*S,38*S)}</g>`;
      stage+=`<g transform="rotate(9 ${sx+sw-19*S} ${sy+sh-19*S})">${assetSvg(ASSETS.COOKIE,"0 0 16 18",sx+sw-36*S,sy+sh-38*S,34*S,38*S)}</g>`;
    }
    stage+=assetSvg(ASSETS.BOW,"0 0 32 15",W/2-32*S,sy-16*S,64*S,30*S);
  }else{
    stage=cats;
  }
  // 標題與模式行依使用者要求不顯示；版面＝舞台＋稱號牌
  const ttl=ttlSvg(data.level,data.title,W/2,ttlCy,anim,data.ttl);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${fontFaceSvg()}
  ${bgSvg}
  ${stage}
  ${ttl}
</svg>`;
}

// ---------- SVG -> PNG（macOS 內建工具，多重備援＋尺寸驗證） ----------
// 背景：qlmanage QuickLook 縮圖（-t -s）對非正方形 SVG 可能產出正方形/裁切放大的圖
// （實測 1200x760 卡片只剩左上部分）。
// 順序：Swift AppKit（imageInterpolation=.none 最近鄰）-> sips -> qlmanage（最後備援）。
// 為什麼 Swift 優先：sips 排第一時根本輪不到 Swift，而且舊版 sips 用
// --resampleHeightWidth 指定跟原圖一樣的尺寸，ImageIO 還是會做一次重採樣平滑，
// 像素邊緣就糊掉、跟舊版看起來沒差別。sips 備援也改成先不重採樣直接轉
// （SVG 本身帶 width/height，原尺寸輸出不需要 resample），尺寸不對才重採樣。
// 多幀（APNG/GIF）一次批次轉：Swift 只啟動一次處理全部幀，不要每幀啟動一次直譯器。

// 讀 PNG IHDR 尺寸；不是 PNG 回 null
export function pngSize(buf) {
  if (!buf || buf.length < 24) return null;
  if (buf[0] !== 0x89 || buf[1] !== 0x50 || buf[2] !== 0x4e || buf[3] !== 0x47) return null;
  if (buf.toString("ascii", 12, 16) !== "IHDR") return null;
  const width = buf.readUInt32BE(16), height = buf.readUInt32BE(20);
  return width > 0 && height > 0 ? { width, height } : null;
}

// 驗證 PNG 尺寸：比例要跟目標一致（容差 2%），寬度不能太小（避免縮圖糊掉）
export function pngSizeOk(buf, wantW, wantH) {
  const s = pngSize(buf);
  if (!s) return false;
  if (s.width < Math.min(600, wantW)) return false;
  return Math.abs(s.width / s.height - wantW / wantH) / (wantW / wantH) < 0.02;
}

// Swift 批次轉檔：參數 w h 後面接 in/out 成對路徑，一次啟動轉全部幀
const SWIFT_SVG2PNG = `
import AppKit
import CoreText
// 註冊遊戲字體（CoreSVG 不吃 @font-face data URI）：路徑由環境變數傳入，逗號分隔
if let fp = ProcessInfo.processInfo.environment["MEOW_FONTS"] {
  for p in fp.split(separator: ",") {
    CTFontManagerRegisterFontsForURL(URL(fileURLWithPath: String(p)) as CFURL, .process, nil)
  }
}
let args = CommandLine.arguments
guard args.count >= 5, (args.count - 3) % 2 == 0, let w = Int(args[1]), let h = Int(args[2]) else { exit(2) }
var i = 3
while i < args.count {
  guard let img = NSImage(contentsOfFile: args[i]) else { exit(3) }
  img.size = NSSize(width: w, height: h)
  guard let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: w, pixelsHigh: h,
    bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
    colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0) else { exit(4) }
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
  NSGraphicsContext.current?.imageInterpolation = .none // 像素圖最近鄰，禁止平滑插值糊邊
  img.draw(in: NSRect(x: 0, y: 0, width: w, height: h), from: .zero, operation: .copy, fraction: 1.0)
  NSGraphicsContext.restoreGraphicsState()
  guard let png = rep.representation(using: .png, properties: [:]) else { exit(5) }
  try png.write(to: URL(fileURLWithPath: args[i + 1]))
  i += 2
}
`;

function svgWantSize(svg) {
  const wm = /<svg[^>]*\bwidth="(\d+(?:\.\d+)?)"/.exec(svg);
  const hm = /<svg[^>]*\bheight="(\d+(?:\.\d+)?)"/.exec(svg);
  return {
    wantW: Math.min(4096, Math.max(64, Math.round(wm ? +wm[1] : 1200))),
    wantH: Math.min(4096, Math.max(64, Math.round(hm ? +hm[1] : 760))),
  };
}

// 批次轉檔：全部幀用同一種方法（畫質一致），回 { pngs, method, width, height }
export async function svgsToPngs(svgs) {
  if (!Array.isArray(svgs) || !svgs.length || svgs.some((v) => typeof v !== "string" || !v.includes("<svg")))
    throw new Error("svgsToPngs: 需要 SVG 字串陣列");
  const { wantW, wantH } = svgWantSize(svgs[0]);
  const dir = await mkdtemp(join(tmpdir(), "meow-card-"));
  const errors = [];
  const fontPaths = [join(HERE, "fonts", "Cubic_11.ttf"), join(HERE, "fonts", "cubic_fix.ttf")].join(",");
  const run = (cmd, args) => execFileAsync(cmd, args, { timeout: 180000, maxBuffer: 4 * 1024 * 1024,
    env: { ...process.env, MEOW_FONTS: fontPaths } });
  const readOk = async (path) => {
    const buf = await readFile(path).catch(() => null);
    return buf && pngSizeOk(buf, wantW, wantH) ? buf : null;
  };
  const describe = async (name, path) => {
    const buf = await readFile(path).catch(() => null);
    const s = buf && pngSize(buf);
    return `${name}: ${s ? `尺寸不對 ${s.width}x${s.height}（要 ${wantW}x${wantH} 比例）` : "沒有產出 PNG"}`;
  };
  try {
    const svgPaths = [];
    for (let i = 0; i < svgs.length; i++) {
      const p = join(dir, `frame-${i}.svg`);
      await writeFile(p, svgs[i], "utf8");
      svgPaths.push(p);
    }

    // 1) Swift + AppKit NSImage（最近鄰，批次一次啟動）
    try {
      const swiftPath = join(dir, "svg2png.swift");
      await writeFile(swiftPath, SWIFT_SVG2PNG, "utf8");
      const outs = svgPaths.map((_, i) => join(dir, `swift-${i}.png`));
      const args = [swiftPath, String(wantW), String(wantH)];
      svgPaths.forEach((p, i) => args.push(p, outs[i]));
      await run("swift", args);
      const pngs = [];
      for (const out of outs) { const b = await readOk(out); if (!b) break; pngs.push(b); }
      if (pngs.length === svgs.length) return { pngs, method: "swift", width: wantW, height: wantH };
      errors.push(await describe("swift", outs[pngs.length]));
    } catch (err) { errors.push(`swift: ${String(err.stderr || err.message || err).trim().slice(0, 200)}`); }

    // 2) sips：先不重採樣直接轉（原尺寸，避免平滑）；尺寸不對才 --resampleHeightWidth
    try {
      const pngs = [];
      for (let i = 0; i < svgPaths.length; i++) {
        const out = join(dir, `sips-${i}.png`);
        await run("sips", ["-s", "format", "png", svgPaths[i], "--out", out]);
        let buf = await readOk(out);
        if (!buf) {
          await run("sips", ["-s", "format", "png", "--resampleHeightWidth", String(wantH), String(wantW), svgPaths[i], "--out", out]);
          buf = await readOk(out);
        }
        if (!buf) { errors.push(await describe("sips", out)); break; }
        pngs.push(buf);
      }
      if (pngs.length === svgs.length) return { pngs, method: "sips", width: wantW, height: wantH };
    } catch (err) { errors.push(`sips: ${String(err.stderr || err.message || err).trim().slice(0, 200)}`); }

    // 3) qlmanage QuickLook 縮圖（最後備援；尺寸驗證不過就不用，避免裁切圖）
    try {
      const pngs = [];
      for (let i = 0; i < svgPaths.length; i++) {
        const before = new Set(await readdir(dir));
        await run("qlmanage", ["-t", "-s", String(wantW), "-o", dir, svgPaths[i]]);
        const pngName = (await readdir(dir)).find((f) => f.toLowerCase().endsWith(".png") && !before.has(f));
        const buf = pngName ? await readOk(join(dir, pngName)) : null;
        if (!buf) { errors.push(pngName ? await describe("qlmanage", join(dir, pngName)) : "qlmanage: 沒有產出 PNG"); break; }
        pngs.push(buf);
      }
      if (pngs.length === svgs.length) return { pngs, method: "qlmanage", width: wantW, height: wantH };
    } catch (err) { errors.push(`qlmanage: ${String(err.stderr || err.message || err).trim().slice(0, 200)}`); }

    throw new Error(`svgToPng: 所有轉法都失敗（${errors.join("；")}）`);
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

export async function svgToPngInfo(svg) {
  const { pngs, method, width, height } = await svgsToPngs([svg]);
  return { buf: pngs[0], method, width, height };
}

export async function svgToPng(svg) {
  const info = await svgToPngInfo(svg);
  info.buf.cardInfo = { version: CARD_VERSION, format: "PNG", method: info.method,
    width: info.width, height: info.height, bytes: info.buf.length, frames: 1 };
  return info.buf;
}

// ---------- 動態 GIF（純 JS，零相依） ----------
// 幀：renderCardSvg(data, t) 多幀 -> svgToPng（macOS 內建轉檔）-> PNG 解碼 -> 全域調色盤量化 -> GIF89a LZW。
// 失敗時呼叫端退回靜態 PNG。

// PNG 解碼（穩健版）：color type 0/2/3/4/6、bitDepth 1/2/4/8/16、Adam7 交錯、tRNS。
// macOS 轉檔產出不保證是 8-bit 非交錯：sips 可能給 16-bit 或帶色彩描述檔，
// Swift NSBitmapImageRep 可能拿掉 alpha（type 2）或給調色盤；舊版只吃 8-bit 非交錯，
// 解碼一失敗 APNG/GIF 就一起失敗、退回靜態 PNG，看起來跟舊版沒差別。
export function decodePng(buf) {
  if (!pngSize(buf)) throw new Error("decodePng: 不是 PNG");
  let off = 8, width = 0, height = 0, bitDepth = 8, colorType = 6, interlace = 0;
  const idat = []; let palette = null, trns = null;
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off), type = buf.toString("ascii", off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") { width = data.readUInt32BE(0); height = data.readUInt32BE(4);
      bitDepth = data[8]; colorType = data[9]; interlace = data[12]; }
    else if (type === "PLTE") palette = data;
    else if (type === "tRNS") trns = data;
    else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    off += 12 + len;
  }
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[colorType];
  if (!ch || ![1, 2, 4, 8, 16].includes(bitDepth) || (colorType === 3 && bitDepth === 16)
      || ((colorType === 2 || colorType === 4 || colorType === 6) && bitDepth < 8))
    throw new Error(`decodePng: 不支援 colorType=${colorType} bitDepth=${bitDepth}`);
  if (colorType === 3 && !palette) throw new Error("decodePng: 調色盤 PNG 缺 PLTE");
  const raw = inflateSync(Buffer.concat(idat));
  const out = Buffer.alloc(width * height * 4);
  const bitsPerPixel = ch * bitDepth;
  const bpp = Math.max(1, Math.ceil(bitsPerPixel / 8)); // filter 用的每像素位元組數（至少 1）
  const maxVal = (1 << bitDepth) - 1;
  // tRNS 透明色（type 0 灰階值 / type 2 RGB 值，皆以原始 bitDepth 儲存）
  const trnsGray = colorType === 0 && trns && trns.length >= 2 ? trns.readUInt16BE(0) : -1;
  const trnsRgb = colorType === 2 && trns && trns.length >= 6
    ? [trns.readUInt16BE(0), trns.readUInt16BE(2), trns.readUInt16BE(4)] : null;
  // Adam7 七個 pass 的起點與步距；非交錯只有一個 pass
  const passes = interlace === 1
    ? [[0,0,8,8],[4,0,8,8],[0,4,4,8],[2,0,4,4],[0,2,2,4],[1,0,2,2],[0,1,1,2]]
    : [[0,0,1,1]];
  let pos = 0;
  for (const [x0, y0, dx, dy] of passes) {
    const pw = Math.max(0, Math.ceil((width - x0) / dx));
    const ph = Math.max(0, Math.ceil((height - y0) / dy));
    if (!pw || !ph) continue;
    const stride = Math.ceil(pw * bitsPerPixel / 8);
    let prev = Buffer.alloc(stride);
    for (let py = 0; py < ph; py++) {
      const filter = raw[pos++];
      const row = Buffer.from(raw.subarray(pos, pos + stride)); pos += stride;
      for (let i = 0; i < stride; i++) {
        const a = i >= bpp ? row[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
        let v = row[i];
        if (filter === 1) v = (v + a) & 255;
        else if (filter === 2) v = (v + b) & 255;
        else if (filter === 3) v = (v + ((a + b) >> 1)) & 255;
        else if (filter === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
          v = (v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255; }
        row[i] = v;
      }
      prev = row;
      // 取樣：bitDepth<8 時一 byte 裝多個像素（由高位開始）；16-bit 取高位 byte
      const sample = (px, c) => {
        const bitPos = (px * ch + c) * bitDepth;
        if (bitDepth === 16) return row[bitPos >> 3]; // 高位 byte 即 8-bit 值
        if (bitDepth === 8) return row[bitPos >> 3];
        const shift = 8 - bitDepth - (bitPos & 7);
        return ((row[bitPos >> 3] >> shift) & maxVal) * 255 / maxVal;
      };
      const rawSample = (px, c) => { // tRNS 比對用原始值（16-bit 讀完整 16 位）
        const bitPos = (px * ch + c) * bitDepth;
        if (bitDepth === 16) return row.readUInt16BE(bitPos >> 3);
        if (bitDepth === 8) return row[bitPos >> 3];
        const shift = 8 - bitDepth - (bitPos & 7);
        return (row[bitPos >> 3] >> shift) & maxVal;
      };
      const y = y0 + py * dy;
      for (let px = 0; px < pw; px++) {
        const x = x0 + px * dx, di = (y * width + x) * 4;
        if (colorType === 6) { out[di] = sample(px,0); out[di+1] = sample(px,1); out[di+2] = sample(px,2); out[di+3] = sample(px,3); }
        else if (colorType === 2) { out[di] = sample(px,0); out[di+1] = sample(px,1); out[di+2] = sample(px,2);
          out[di+3] = trnsRgb && rawSample(px,0) === trnsRgb[0] && rawSample(px,1) === trnsRgb[1] && rawSample(px,2) === trnsRgb[2] ? 0 : 255; }
        else if (colorType === 0) { const g = sample(px,0); out[di] = out[di+1] = out[di+2] = g;
          out[di+3] = rawSample(px,0) === trnsGray ? 0 : 255; }
        else if (colorType === 4) { const g = sample(px,0); out[di] = out[di+1] = out[di+2] = g; out[di+3] = sample(px,1); }
        else { const idx = rawSample(px,0), pi = idx * 3;
          out[di] = palette[pi]; out[di+1] = palette[pi+1]; out[di+2] = palette[pi+2];
          out[di+3] = trns && idx < trns.length ? trns[idx] : 255; }
      }
    }
  }
  return { width, height, rgba: out };
}

// 中位切分量化：從所有幀抽樣建 256 色全域調色盤
function buildPalette(frames, maxColors = 256) {
  const samples = [];
  for (const f of frames) {
    const step = Math.max(1, Math.floor(f.width * f.height / 60000));
    for (let i = 0; i < f.width * f.height; i += step) {
      const o = i * 4; samples.push([f.rgba[o], f.rgba[o+1], f.rgba[o+2]]);
    }
  }
  let boxes = [samples];
  while (boxes.length < maxColors) {
    let bi = -1, bRange = -1, bCh = 0;
    boxes.forEach((box, i) => {
      if (box.length < 2) return;
      for (let c = 0; c < 3; c++) {
        let mn = 255, mx = 0;
        for (const px of box) { if (px[c] < mn) mn = px[c]; if (px[c] > mx) mx = px[c]; }
        if (mx - mn > bRange) { bRange = mx - mn; bi = i; bCh = c; }
      }
    });
    if (bi < 0 || bRange === 0) break;
    const box = boxes.splice(bi, 1)[0].sort((a, b) => a[bCh] - b[bCh]);
    const mid = box.length >> 1;
    boxes.push(box.slice(0, mid), box.slice(mid));
  }
  const palette = boxes.map((box) => {
    let r = 0, g = 0, b = 0;
    for (const px of box) { r += px[0]; g += px[1]; b += px[2]; }
    const n = Math.max(1, box.length);
    return [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
  });
  while (palette.length < maxColors) palette.push([0, 0, 0]);
  return palette;
}

function mapToPalette(frame, palette, cache) {
  const idx = new Uint8Array(frame.width * frame.height);
  for (let i = 0; i < idx.length; i++) {
    const o = i * 4, r = frame.rgba[o], g = frame.rgba[o+1], b = frame.rgba[o+2];
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let v = cache.get(key);
    if (v === undefined) {
      let best = 0, bd = Infinity;
      for (let j = 0; j < palette.length; j++) {
        const dr = r - palette[j][0], dg = g - palette[j][1], db = b - palette[j][2];
        const d = dr*dr*3 + dg*dg*4 + db*db*2;
        if (d < bd) { bd = d; best = j; if (d === 0) break; }
      }
      v = best; cache.set(key, v);
    }
    idx[i] = v;
  }
  return idx;
}

// GIF LZW 編碼（minCodeSize=8）
function gifLzw(indices) {
  const out = []; let cur = 0, curBits = 0;
  const emit = (code, size) => { cur |= code << curBits; curBits += size;
    while (curBits >= 8) { out.push(cur & 255); cur >>= 8; curBits -= 8; } };
  let dict = new Map(), nextCode = 258, codeSize = 9;
  const reset = () => { dict = new Map(); nextCode = 258; codeSize = 9; };
  emit(256, codeSize); // clear code
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i], key = prefix * 256 + k;
    const hit = dict.get(key);
    if (hit !== undefined) { prefix = hit; continue; }
    emit(prefix, codeSize);
    if (nextCode < 4096) {
      dict.set(key, nextCode++);
      if (nextCode > (1 << codeSize) && codeSize < 12) codeSize++;
    } else { emit(256, codeSize); reset(); }
    prefix = k;
  }
  emit(prefix, codeSize);
  emit(257, codeSize); // end code
  if (curBits > 0) out.push(cur & 255);
  // 切成 <=255 bytes 的 sub-block
  const blocks = [];
  for (let i = 0; i < out.length; i += 255) {
    const chunk = out.slice(i, i + 255);
    blocks.push(chunk.length, ...chunk);
  }
  blocks.push(0);
  return Buffer.from(blocks);
}

export function encodeGifFromPngs(pngBuffers, delayCs = 20) {
  if (!pngBuffers.length) throw new Error("encodeGifFromPngs: 沒有幀");
  const frames = pngBuffers.map(decodePng);
  const { width, height } = frames[0];
  for (const f of frames) if (f.width !== width || f.height !== height)
    throw new Error("encodeGifFromPngs: 幀尺寸不一致");
  const palette = buildPalette(frames);
  const cache = new Map();
  const parts = [];
  const head = Buffer.alloc(13);
  head.write("GIF89a", 0, "ascii");
  head.writeUInt16LE(width, 6); head.writeUInt16LE(height, 8);
  head[10] = 0xf7; head[11] = 0; head[12] = 0; // 全域調色盤 256 色
  parts.push(head);
  parts.push(Buffer.from(palette.flat()));
  // NETSCAPE2.0 無限循環
  parts.push(Buffer.from([0x21, 0xff, 11, ...Buffer.from("NETSCAPE2.0", "ascii"), 3, 1, 0, 0, 0]));
  for (const f of frames) {
    const gce = Buffer.from([0x21, 0xf9, 4, 0, delayCs & 255, (delayCs >> 8) & 255, 0, 0]);
    const id = Buffer.alloc(10);
    id[0] = 0x2c; id.writeUInt16LE(width, 5); id.writeUInt16LE(height, 7);
    parts.push(gce, id, Buffer.from([8]), gifLzw(mapToPalette(f, palette, cache)));
  }
  parts.push(Buffer.from([0x3b]));
  return Buffer.concat(parts);
}

// ---------- 動態 APNG（純 JS，零相依；全彩，不像 GIF 量化出色帶） ----------
// 差分幀：第一幀全圖，之後只存與上一幀不同的矩形區域（fcTL 子區域＋blend SOURCE），
// 靜態背景不重複存，檔案大小接近 GIF 但顏色/邊緣完全保留。

const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c; }
  return t;
})();
function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 255] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
function pngChunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
// RGBA -> PNG IDAT 內容（zlib 串流）；逐列在 Sub/Up/Paeth 挑預測誤差最小的 filter。
// 差分幀大量透明像素時 Sub/Up 對零值列特別有效，固定 Paeth 反而較大；
// 90 幀（25fps）實測逐列挑選 + deflate level 6 是大小/速度最佳平衡。
function encodeIdat(rgba, w, h) {
  const stride = w * 4, raw = Buffer.alloc((stride + 1) * h);
  const prev = Buffer.alloc(stride);
  const cand = [Buffer.alloc(stride), Buffer.alloc(stride), Buffer.alloc(stride)];
  for (let y = 0; y < h; y++) {
    const row = rgba.subarray(y * stride, (y + 1) * stride);
    const scores = [0, 0, 0];
    for (let i = 0; i < stride; i++) {
      const a = i >= 4 ? row[i - 4] : 0, b = prev[i], c = i >= 4 ? prev[i - 4] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const pred = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      const v0 = (row[i] - a) & 255, v1 = (row[i] - b) & 255, v2 = (row[i] - pred) & 255;
      cand[0][i] = v0; cand[1][i] = v1; cand[2][i] = v2;
      scores[0] += v0 < 128 ? v0 : 256 - v0;
      scores[1] += v1 < 128 ? v1 : 256 - v1;
      scores[2] += v2 < 128 ? v2 : 256 - v2;
    }
    const best = scores[0] <= scores[1] && scores[0] <= scores[2] ? 0 : scores[1] <= scores[2] ? 1 : 2;
    raw[y * (stride + 1)] = [1, 2, 4][best];
    cand[best].copy(raw, y * (stride + 1) + 1);
    row.copy(prev);
  }
  return deflateSync(raw, { level: 6 });
}

export function encodeApngFromPngs(pngBuffers, delayNum = 1, delayDen = 5) {
  if (!pngBuffers.length) throw new Error("encodeApngFromPngs: 沒有幀");
  const frames = pngBuffers.map(decodePng);
  const { width, height } = frames[0];
  for (const f of frames) if (f.width !== width || f.height !== height)
    throw new Error("encodeApngFromPngs: 幀尺寸不一致");
  const parts = [Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])];
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  parts.push(pngChunk("IHDR", ihdr));
  const actl = Buffer.alloc(8);
  actl.writeUInt32BE(frames.length, 0); actl.writeUInt32BE(0, 4); // 無限循環
  parts.push(pngChunk("acTL", actl));
  let seq = 0;
  const fctl = (w, h, x, y, blend = 0) => {
    const d = Buffer.alloc(26);
    d.writeUInt32BE(seq++, 0); d.writeUInt32BE(w, 4); d.writeUInt32BE(h, 8);
    d.writeUInt32BE(x, 12); d.writeUInt32BE(y, 16);
    d.writeUInt16BE(delayNum, 20); d.writeUInt16BE(delayDen, 22);
    d[24] = 0; d[25] = blend; // dispose OP_NONE、blend OP_SOURCE(0)/OP_OVER(1)
    return pngChunk("fcTL", d);
  };
  frames.forEach((f, i) => {
    if (i === 0) {
      parts.push(fctl(width, height, 0, 0));
      parts.push(pngChunk("IDAT", encodeIdat(f.rgba, width, height)));
      return;
    }
    // 與上一幀的差異矩形（Uint32 整像素比對，快約 4 倍）
    const prev = frames[i - 1].rgba;
    let x0 = width, y0 = height, x1 = -1, y1 = -1;
    const cur32 = new Uint32Array(f.rgba.buffer, f.rgba.byteOffset, width * height);
    const prev32 = new Uint32Array(prev.buffer, prev.byteOffset, width * height);
    for (let y = 0; y < height; y++) {
      const rowOff = y * width;
      for (let x = 0; x < width; x++) {
        if (cur32[rowOff + x] !== prev32[rowOff + x]) {
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < 0) { x0 = 0; y0 = 0; x1 = 0; y1 = 0; } // 完全相同：1x1 透明像素
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    // 透明差分：矩形內未變像素設全透明 + blend OVER，只存真正變化的像素。
    // 舊版 blend SOURCE 把矩形內靜態背景（雪花讓矩形幾乎全圖）每幀重存，
    // 90 幀要 12.5MB；透明差分後靜態區壓成零值列，檔案大幅縮小且像素無損。
    // 前提：變化像素不透明（截圖皆是）；有半透明變化像素時退回 SOURCE 全存。
    const crop = Buffer.alloc(w * h * 4);
    let overOk = true;
    for (let y = 0; y < h && overOk; y++) {
      const srcOff = ((y0 + y) * width + x0) * 4;
      for (let x = 0; x < w; x++) {
        const si = srcOff + x * 4, di = (y * w + x) * 4;
        if (cur32[(y0 + y) * width + x0 + x] === prev32[(y0 + y) * width + x0 + x]) continue;
        if (f.rgba[si + 3] !== 255) { overOk = false; break; }
        f.rgba.copy(crop, di, si, si + 4);
      }
    }
    if (!overOk) {
      for (let y = 0; y < h; y++)
        f.rgba.copy(crop, y * w * 4, ((y0 + y) * width + x0) * 4, ((y0 + y) * width + x0 + w) * 4);
    }
    parts.push(fctl(w, h, x0, y0, overOk ? 1 : 0));
    const seqBuf = Buffer.alloc(4); seqBuf.writeUInt32BE(seq++);
    parts.push(pngChunk("fdAT", Buffer.concat([seqBuf, encodeIdat(crop, w, h)])));
  });
  parts.push(pngChunk("IEND", Buffer.alloc(0)));
  return Buffer.concat(parts);
}

// 動態卡：18 幀 / 3.6 秒循環（翅膀 1.8s 兩拍、光環 2.4s、光澤 3.2s 大致對齊）
// 原尺寸 1170 寬不縮放（舊 GIF 縮到 900 是糊掉的主因之一）
async function renderCardFrames(data, frames, duration) {
  const svgs = [];
  for (let i = 0; i < frames; i++) svgs.push(renderCardSvg(data, duration * i / frames));
  return svgsToPngs(svgs); // { pngs, method, width, height }，全部幀同一種轉法
}
export async function renderCardApng(data = {}, { frames = 12, duration = 3.6 } = {}) {
  const { pngs, method, width, height } = await renderCardFrames(data, frames, duration);
  // delay = duration/frames 秒，化成分數（3.6/18=0.2=1/5）
  const den = 100, num = Math.max(1, Math.round(duration * den / frames));
  const buf = encodeApngFromPngs(pngs, num, den);
  buf.cardInfo = { version: CARD_VERSION, format: "APNG", method, width, height, bytes: buf.length, frames };
  return buf;
}
export async function renderCardGif(data = {}, { frames = 12, duration = 3.6 } = {}) {
  const { pngs, method, width, height } = await renderCardFrames(data, frames, duration);
  const buf = encodeGifFromPngs(pngs, Math.round(duration * 100 / frames));
  buf.cardInfo = { version: CARD_VERSION, format: "GIF", method, width, height, bytes: buf.length, frames };
  return buf;
}

// ---------- 動態 WebP 封裝（純 JS，零相依） ----------
// Discord 附件不播 APNG 動畫（只顯示第一幀），animated WebP 會播。
// 純 JS 寫 VP8 編碼器不切實際，改由 Chrome 截圖時直接產單幀 WebP（CDP format:"webp"），
// 這裡只做 RIFF 封裝：抽出每幀的 VP8/VP8L（+ALPH）chunk，包成 VP8X+ANIM+ANMF。
// 全幀不透明、blend=不混合、dispose=不清除，逐幀完整覆蓋，畫面與截圖一致（僅 VP8 有損壓縮）。
function riffChunks(buf) {
  if (buf.length < 20 || buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP")
    throw new Error("不是 WebP 檔");
  const chunks = [];
  let off = 12;
  while (off + 8 <= buf.length) {
    const type = buf.toString("ascii", off, off + 4);
    const size = buf.readUInt32LE(off + 4);
    if (off + 8 + size > buf.length) throw new Error(`WebP chunk ${type} 長度異常`);
    chunks.push({ type, data: buf.subarray(off + 8, off + 8 + size) });
    off += 8 + size + (size & 1);
  }
  return chunks;
}
function riffChunk(type, data) {
  const head = Buffer.alloc(8);
  head.write(type, 0, "ascii"); head.writeUInt32LE(data.length, 4);
  return data.length & 1 ? Buffer.concat([head, data, Buffer.alloc(1)]) : Buffer.concat([head, data]);
}
const u24le = (n) => Buffer.from([n & 255, (n >> 8) & 255, (n >> 16) & 255]);

export function encodeAnimatedWebpFromWebps(webpBuffers, { width, height, durationMs = 40 } = {}) {
  if (!webpBuffers.length) throw new Error("encodeAnimatedWebpFromWebps: 沒有幀");
  if (!width || !height) throw new Error("encodeAnimatedWebpFromWebps: 缺畫布尺寸");
  let hasAlpha = false;
  const frames = webpBuffers.map((buf, i) => {
    const chunks = riffChunks(buf);
    const keep = chunks.filter((c) => c.type === "ALPH" || c.type === "VP8 " || c.type === "VP8L");
    if (!keep.some((c) => c.type === "VP8 " || c.type === "VP8L"))
      throw new Error(`第 ${i + 1} 幀 WebP 沒有 VP8/VP8L 影像 chunk`);
    if (keep.some((c) => c.type === "ALPH")) hasAlpha = true;
    return keep;
  });
  // VP8X：flags（animation=0x02、alpha=0x10）+ reserved 3 bytes + canvas w-1/h-1（24-bit LE）
  const vp8x = Buffer.concat([
    Buffer.from([0x02 | (hasAlpha ? 0x10 : 0), 0, 0, 0]),
    u24le(width - 1), u24le(height - 1),
  ]);
  // ANIM：背景色 BGRA（全透明黑）+ loop count 0=無限
  const anim = Buffer.from([0, 0, 0, 0, 0, 0]);
  const parts = [riffChunk("VP8X", vp8x), riffChunk("ANIM", anim)];
  for (const keep of frames) {
    // ANMF：x/2、y/2、w-1、h-1、duration（皆 24-bit LE）+ flags
    // flags bit0=blend（1=不混合直接覆蓋）、bit1=dispose（0=不清除）
    const head = Buffer.concat([
      u24le(0), u24le(0), u24le(width - 1), u24le(height - 1),
      u24le(Math.max(1, Math.round(durationMs))), Buffer.from([1]),
    ]);
    parts.push(riffChunk("ANMF", Buffer.concat([head, ...keep.map((c) => riffChunk(c.type, c.data))])));
  }
  const body = Buffer.concat([Buffer.from("WEBP", "ascii"), ...parts]);
  const riff = Buffer.alloc(8);
  riff.write("RIFF", 0, "ascii"); riff.writeUInt32LE(body.length, 4);
  return Buffer.concat([riff, body]);
}
