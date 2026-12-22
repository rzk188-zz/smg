var e=`'Trajan Pro','Cinzel','Herculanum','Copperplate','Copperplate Gothic Light','Optima','Palatino Linotype','Book Antiqua',Palatino,Georgia,serif`,t=`'Copperplate','Copperplate Gothic Light','Trajan Pro','Optima','Hoefler Text',Palatino,Georgia,serif`,n=`'Hoefler Text','Palatino Linotype','Book Antiqua',Palatino,'Baskerville',Constantia,Georgia,'Times New Roman',serif`,r=`'Didot','Bodoni 72','Bodoni MT','Hoefler Text','Palatino Linotype',Palatino,Georgia,serif`,i=`'Luminari','Trattatello','Papyrus','Herculanum','Trajan Pro',Georgia,serif`,a={display:{size:1.96,track:.26,weight:700},head:{size:1.3,track:.3,weight:600},body:{size:1.27,track:.045,weight:400},small:{size:.96,track:.24,weight:600},micro:{size:.82,track:.14,weight:600}},o={ironDeep:`#0c0e11`,ironDark:`#1a1d22`,iron:`#2c3138`,ironMid:`#3d444d`,ironLight:`#5b636e`,ironSpec:`#8e97a3`,goldDeep:`#4a3413`,goldDark:`#7a5620`,gold:`#b28c3c`,goldLight:`#dcb35e`,goldSpec:`#f6e3a8`,vellumDeep:`#6b5c40`,vellum:`#b6a483`,vellumLit:`#d8c8a4`,ink:`#241c12`,inkSoft:`#4a3d2a`,blood:`#8e1220`,bloodLit:`#e0432c`,mana:`#1d4f8c`,manaLit:`#5fb8ee`,textHi:`#e8dcc0`,text:`#c6b795`,textDim:`#8e8267`,textFaint:`#5f5744`,danger:`#c2402c`,good:`#7fa855`,arcane:`#8e6cd8`,necro:`#6ac08a`},s={common:{key:`common`,label:`Common`,line:`#cdc7b8`,glow:`#8d8578`,text:`#ddd7c8`,deep:`#3a382f`},magic:{key:`magic`,label:`Magic`,line:`#5d94e0`,glow:`#3a6ec0`,text:`#8fbcf4`,deep:`#16243d`},rare:{key:`rare`,label:`Rare`,line:`#e0c74e`,glow:`#b39422`,text:`#f0dc8a`,deep:`#3b3110`},legendary:{key:`legendary`,label:`Legendary`,line:`#e0862c`,glow:`#c05f10`,text:`#f5b473`,deep:`#3f2209`},mythic:{key:`mythic`,label:`Mythic`,line:`#c0392b`,glow:`#8e1f14`,text:`#ef8272`,deep:`#3a0f0a`}},c=[`common`,`magic`,`rare`,`legendary`,`mythic`],l=e=>s[e]??s.common,u={physical:{a:`#fff0d0`,b:`#c9a05a`,edge:`#2a1c0c`},fire:{a:`#ffd79a`,b:`#d8551a`,edge:`#2c0d04`},shadow:{a:`#d9c4f2`,b:`#6b3fb0`,edge:`#170a26`},cold:{a:`#dff2ff`,b:`#3f8fd0`,edge:`#08202e`},poison:{a:`#dcf7bc`,b:`#5f9e2c`,edge:`#122208`},holy:{a:`#fff6d4`,b:`#d8b23c`,edge:`#2b2005`},heal:{a:`#e6ffd8`,b:`#5fa84c`,edge:`#0f2409`},crit:{a:`#fff4d2`,b:`#e0561c`,edge:`#280a02`},player:{a:`#ffd3cd`,b:`#b42a1c`,edge:`#280604`}},d=e=>u[e]??u.physical;function f(){return`
#nona-hud{
  position:fixed; inset:0; z-index:900; pointer-events:none;
  overflow:hidden;
  font-family:${n};
  color:${o.text};
  -webkit-font-smoothing:antialiased;
  text-rendering:geometricPrecision;
  font-kerning:normal;
  font-variant-ligatures:none;
  --gold:${o.gold}; --goldLight:${o.goldLight}; --goldSpec:${o.goldSpec};
  --iron:${o.iron}; --ironDark:${o.ironDark}; --ironDeep:${o.ironDeep};
  --text:${o.text}; --textHi:${o.textHi}; --textDim:${o.textDim};
}
#nona-hud *{ margin:0; padding:0; box-sizing:border-box; }
#nona-hud .hide{ display:none !important; }

/* every panel is a physical object: raster fill + ornate border painted into
   its own backing canvas, plus a real cast shadow */
#nona-hud .pnl{ position:absolute; }
#nona-hud .pnl>canvas.skin{
  position:absolute; inset:0; width:100%; height:100%; display:block;
  filter:drop-shadow(0 1.4vh 2.6vh rgba(0,0,0,.82));
}
#nona-hud .pnl>.body{ position:absolute; inset:0; }
/* an .auto panel is sized BY its content: the body flows normally so the
   element gets a real height, and the skin canvas stretches to match */
#nona-hud .pnl.auto>.body{ position:relative; inset:auto; }

/* engraved lettering: dark cut below, warm catch-light above */
#nona-hud .eng{
  font-family:${t};
  text-transform:uppercase;
  letter-spacing:.24em;
  color:${o.text};
  text-shadow:0 -1px 0 rgba(0,0,0,.92), 0 1px 0 rgba(232,206,150,.20);
}
#nona-hud .disp{
  font-family:${e};
  text-transform:uppercase;
  letter-spacing:.17em;
  color:${o.goldLight};
  text-shadow:0 -1px 0 rgba(0,0,0,.95), 0 1px 1px rgba(0,0,0,.7),
              0 1px 0 rgba(255,230,170,.24), 0 0 1.4vh rgba(190,140,60,.30);
}
#nona-hud .num{ font-family:${r}; font-variant-numeric:lining-nums tabular-nums; }
#nona-hud .flav{ font-family:${n}; font-style:italic; color:#9a8c6d; }

/* GILT — a display line rasterised and gilded by UIAtlas.titleURI. This is the
   interface's display "face": there is no woff2 (see the note at the top of this
   file), so the ornamental capital, the tracking and the gold-leaf specular are
   all authored into the raster. The element is sized by HEIGHT only; its width is
   set from the raster's own aspect so letterforms are never stretched. */
#nona-hud .gilt{
  background-size:100% 100%; background-repeat:no-repeat; margin:0 auto;
}
/* inscriptional tracking steps, so a caller never invents a value */
#nona-hud .tr-wide{ letter-spacing:.34em; }
#nona-hud .tr-head{ letter-spacing:.30em; }
#nona-hud .tr-cap { letter-spacing:.24em; }
#nona-hud .sc{ font-variant-caps:small-caps; letter-spacing:.14em; }

/* a hairline gold rule with a diamond centre — used between tooltip sections */
#nona-hud .rule{
  position:relative; height:.9vh;
  background:linear-gradient(90deg,rgba(178,140,60,0) 0%,rgba(178,140,60,.52) 18%,
             rgba(220,180,100,.72) 50%,rgba(178,140,60,.52) 82%,rgba(178,140,60,0) 100%)
             center/100% 1px no-repeat;
}
#nona-hud .rule:after{
  content:''; position:absolute; left:50%; top:50%; width:.62vh; height:.62vh;
  transform:translate(-50%,-50%) rotate(45deg);
  background:linear-gradient(135deg,${o.goldSpec},${o.goldDark});
  box-shadow:0 0 .4vh rgba(0,0,0,.9);
}
`}var p={PAL:o,RARITY:s,DMG:u,TYPE:a,FONT_DISPLAY:e,FONT_ENGRAVED:t,FONT_BODY:n,FONT_NUM:r,FONT_ARCANE:i,baseCSS:f};export{u as DMG,i as FONT_ARCANE,n as FONT_BODY,e as FONT_DISPLAY,t as FONT_ENGRAVED,r as FONT_NUM,o as PAL,s as RARITY,c as RARITY_ORDER,a as TYPE,f as baseCSS,p as default,d as dmgStyleOf,l as rarityOf};