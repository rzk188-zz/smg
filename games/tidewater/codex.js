// 喵喵海島釣魚・圖鑑書（小窩新增）：18 種魚圖鑑，紀錄讀本機存檔 tidewater.save.v1 的 log
// （釣過數量 count／最大 bestKg、bestCm，由遊戲本體寫入）。手機點左側「📖 圖鑑書」鈕、電腦按 B 開關。
(function(){
"use strict";
var FISH=[
["silverside","硬頭銀漢魚","Atherinomorus stipes",3,.2,"shallows,pier,bay","any","#c8d6da"],
["mullet","烏魚","Mugil cephalus",5,.8,"shallows,pier","day","#8fa3ad"],
["needlefish","扁尾鶴鱵","Tylosurus crocodilus",4,.5,"shallows,bay,pier","day","#9fc6b8"],
["sergeant","條紋豆娘魚","Abudefduf saxatilis",6,1,"pier,reef","day","#f2d06b"],
["grunt","藍紋石鱸","Haemulon sciurus",7,1,"pier,reef,bay","any","#e8c85a"],
["yellowtail","黃尾笛鯛","Ocyurus chrysurus",12,.9,"reef,pier,bay","dawnDusk","#f4e07a"],
["chromis","青藍光鰓魚","Chromis cyanea",4,.4,"reef","day","#3a7bd5"],
["tang","藍倒吊","Acanthurus coeruleus",8,.6,"reef","day","#2b5fd9"],
["wrasse","大豬齒魚","Lachnolaimus maximus",16,.35,"reef,bay","day","#c96f4a"],
["parrot","翡翠鸚哥魚","Sparisoma viride",9,.5,"reef","day","#2fae72"],
["angel","女王神仙魚","Holacanthus ciliaris",14,.3,"reef","day","#f0b429"],
["jack","大西洋鰺","Caranx hippos",6,.5,"shallows,pier,bay","dawnDusk","#a8b8c0"],
["barracuda","大梭魚","Sphyraena barracuda",5,.45,"reef,bay,deep","any","#7d8f96"],
["grouper","拿騷石斑","Epinephelus striatus",15,.3,"reef,deep","any","#a67c52"],
["redSnapper","紅笛鯛","Lutjanus campechanus",18,.7,"deep,bay","any","#d94f4f"],
["tuna","黑鰭鮪","Thunnus atlanticus",16,.5,"deep","dawnDusk","#3d5a80"],
["mahi","鬼頭刀","Coryphaena hippurus",14,.4,"deep","day","#57b25e"],
["tarpon","大西洋海鰱","Megalops atlanticus",4,.2,"pier,bay,shallows","night","#c0cdd4"]];
var HAB={shallows:"淺灘",pier:"碼頭",bay:"海灣",reef:"礁岩區",deep:"深水區"};
var TIME={any:"全天",day:"白天",dawnDusk:"清晨・黃昏",night:"夜晚"};
function rarity(r){return r>=.8?"★ 常見":r>=.5?"★★ 普通":r>=.35?"★★★ 稀有":"★★★★ 超稀有";}
function fishSvg(color,unknown){
  return '<svg viewBox="0 0 100 56" width="84" height="47"><path d="M6 28 Q34 4 66 12 L92 2 L86 28 L92 54 L66 44 Q34 52 6 28Z" fill="'+(unknown?"#22303a":color)+'"/>'
    +(unknown?'<text x="42" y="38" font-size="26" fill="#8fb6c9" font-weight="bold">?</text>'
             :'<circle cx="20" cy="24" r="3.4" fill="#10222e"/><path d="M34 14 Q42 28 34 42" stroke="rgba(0,0,0,.25)" stroke-width="3" fill="none"/>')
    +'</svg>';
}
var css=document.createElement("style");
css.textContent=
"#twCodexBtn{position:fixed;left:12px;top:64px;z-index:95;border:1px solid rgba(255,255,255,.55);background:rgba(8,30,45,.62);color:#fff;border-radius:99px;padding:9px 14px;font-size:14px;backdrop-filter:blur(4px);cursor:pointer;touch-action:manipulation}"+
"#twCodexBtn:active{background:rgba(40,140,190,.8)}"+
"#twCodex{position:fixed;inset:0;z-index:96;display:none;place-items:center;background:rgba(4,14,22,.62);backdrop-filter:blur(3px)}"+
"#twCodex.on{display:grid}"+
".twcx-card{width:min(860px,94vw);max-height:92dvh;overflow:auto;background:linear-gradient(160deg,#fdf6e3,#f7e8c3);border:4px solid #8a5a33;border-radius:18px;padding:16px 18px;box-sizing:border-box;color:#4a3421;font-family:inherit;box-shadow:0 18px 50px rgba(0,0,0,.5)}"+
".twcx-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap}"+
".twcx-head h2{margin:0;font-size:24px}"+
".twcx-prog{flex:1;min-width:160px}.twcx-bar{height:12px;background:#e3d3ac;border-radius:99px;overflow:hidden}"+
".twcx-bar i{display:block;height:100%;background:linear-gradient(90deg,#2e9fd8,#57c4ee)}"+
".twcx-close{border:0;background:#8a5a33;color:#fff;border-radius:99px;padding:8px 16px;font-size:15px;cursor:pointer}"+
".twcx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;margin-top:14px}"+
".twcx-fish{background:rgba(255,255,255,.65);border:2px solid #d9c28f;border-radius:14px;padding:10px 12px}"+
".twcx-fish.unknown{opacity:.85;background:rgba(220,228,232,.7)}"+
".twcx-fish h3{margin:2px 0 0;font-size:17px}.twcx-sci{font-style:italic;color:#7a6248;font-size:12px}"+
".twcx-meta{font-size:13px;line-height:1.65;margin-top:4px}.twcx-rec{font-weight:700;color:#0b6e99}";
document.head.appendChild(css);
var btn=document.createElement("button");
btn.id="twCodexBtn";btn.type="button";btn.textContent="📖 圖鑑書";
var panel=document.createElement("div");panel.id="twCodex";
document.body.appendChild(btn);document.body.appendChild(panel);
function loadLog(){
  try{var s=JSON.parse(localStorage.getItem("tidewater.save.v1")||"null");
    return (s&&s.log&&typeof s.log==="object")?s.log:{};}catch(e){return {};}
}
function render(){
  var log=loadLog(),got=0,totalCaught=0,cards="";
  FISH.forEach(function(f){
    var rec=log[f[0]],count=rec?+rec.count||0:0;
    totalCaught+=count;
    var hab=f[5].split(",").map(function(h){return HAB[h];}).join("・");
    if(count>0){got++;
      cards+='<div class="twcx-fish">'+fishSvg(f[7],false)+"<h3>"+f[1]+"</h3>"
        +'<div class="twcx-sci">'+f[2]+"</div>"
        +'<div class="twcx-meta">稀有度：'+rarity(f[4])+"<br>售價：約 $"+f[3]+" / kg<br>出沒："+hab+"（"+TIME[f[6]]+"）<br>"
        +'<span class="twcx-rec">釣過 '+count+" 隻・最大 "+(+rec.bestKg||0).toFixed(2)+" kg"
        +(rec.bestCm?"・"+rec.bestCm+" cm":"")+"</span></div></div>";
    }else{
      cards+='<div class="twcx-fish unknown">'+fishSvg(f[7],true)+"<h3>？？？</h3>"
        +'<div class="twcx-sci">還沒釣到過</div>'
        +'<div class="twcx-meta">出沒提示：'+hab+"（"+TIME[f[6]]+"）</div></div>";
    }
  });
  panel.innerHTML='<div class="twcx-card"><div class="twcx-head"><h2>📖 魚圖鑑書</h2>'
    +'<div class="twcx-prog"><div>收集進度 '+got+" / "+FISH.length+" 種・累計釣獲 "+totalCaught+' 隻</div>'
    +'<div class="twcx-bar"><i style="width:'+Math.round(got/FISH.length*100)+'%"></i></div></div>'
    +'<button type="button" class="twcx-close">關閉</button></div>'
    +'<div class="twcx-grid">'+cards+"</div></div>";
  panel.querySelector(".twcx-close").addEventListener("click",close);
}
function open(){render();panel.classList.add("on");}
function close(){panel.classList.remove("on");}
btn.addEventListener("click",function(){panel.classList.contains("on")?close():open();});
panel.addEventListener("click",function(e){if(e.target===panel)close();});
window.addEventListener("keydown",function(e){
  if(e.code==="KeyB"&&!e.repeat){panel.classList.contains("on")?close():open();}
  else if(e.code==="Escape"&&panel.classList.contains("on"))close();
});
})();
