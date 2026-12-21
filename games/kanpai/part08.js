/* co-op game module */
/* ===== co-op shop game (test accounts): kitchen + floor, host-authoritative =====
   The host's browser runs the whole simulation (state S). The guest sends actions as ev events
   ('act', txt = "g<rid>|<cmd>") and renders the snapshots the host writes to rooms/<code>/st.
   All time fields in S are host-clock milliseconds; the guest corrects with CO.off. */
const CO={open:false,S:null,off:0,rid:0,closedRid:0,seen:{},tickT:null,paintT:null,snapT:null,lastTick:0,fxSeen:0,leaveAt:0,lastShout:0,lastHtml:''};
const CO_DAY=150000,CO_DUR=150000,CO_HEARTS=3,CO_SEATS=6,CO_GRILL=4,CO_FRY=3,CO_WARM=6,CO_WARM_LIFE=35000,CO_SAKE_MAX=4,CO_SAKE_CD=8000,CO_EAT=4000,CO_LEAD=4000;
const CO_FOOD={neg:{n:'蔥雞肉串',st:'g',cook:6000,burn:14000,pr:210,art:'negima',sk:1,ik:'negima',raw:'蔥雞肉串'},tsu:{n:'雞肉丸串',st:'g',cook:7000,burn:14000,pr:250,art:'tsukune',sk:1,ik:'tsukune',raw:'雞肉丸串'},kara:{n:'唐揚',st:'f',cook:7000,burn:14000,pr:230,art:'karaage',ik:'karaage',raw:'生雞肉（唐揚）'},
  buta:{n:'薑燒肉',st:'t',cook:7000,burn:14000,pr:280,ik:'buta',raw:'生豬肉'},ika:{n:'烤魷魚',st:'t',cook:8000,burn:14000,pr:300,ik:'ika',raw:'生魷魚'},
  ebi:{n:'炸蝦',st:'p',cook:6000,burn:13000,pr:320,ik:'ebiten',raw:'生蝦'},kaki:{n:'炸牡蠣',st:'p',cook:8000,burn:13000,pr:340,ik:'kakifry',raw:'生牡蠣'},
  tako:{n:'章魚燒',st:'y',cook:9000,burn:14000,pr:300,ik:'takoyaki',raw:'章魚燒糊'},onig:{n:'烤飯糰',st:'o',cook:8000,burn:14000,pr:260,ik:'yakionigiri',raw:'白飯糰'},
  ram:{n:'醬油拉麵',st:'r',cook:7000,burn:15000,pr:280,rm:'plain',raw:'生麵'},gyo:{n:'煎餃',st:'z',cook:7000,burn:13000,pr:240,ik:'gyoza',raw:'生餃子'},
  /* 融合拉麵：手拿熟的配料，點一下熟的拉麵（或反過來）就合成一碗，不能直接下鍋 */
  kram:{n:'唐揚拉麵',st:'r',cook:7000,burn:15000,pr:560,rm:'kara',fz:['ram','kara']},eram:{n:'炸蝦拉麵',st:'r',cook:7000,burn:15000,pr:620,rm:'ebi',fz:['ram','ebi']},bram:{n:'薑燒肉拉麵',st:'r',cook:7000,burn:15000,pr:580,rm:'buta',fz:['ram','buta']},
  /* 拉麵台的味噌拉麵、擔擔麵：生麵（生味噌麵／生擔擔麵）下鍋，熟了拿起送出 */
  miso:{n:'味噌拉麵',st:'r',cook:7000,burn:15000,pr:300,ik:'miso',raw:'生味噌麵'},dandan:{n:'擔擔麵',st:'r',cook:7000,burn:15000,pr:320,ik:'dandan',raw:'生擔擔麵'}};
/* 海風壽司場地（多人模式）：壽司不會焦；生的＝還在捏，跳出「捏緊／包好／捲緊／炙燒」點一下做得快、客人多給小費 */
Object.assign(CO_FOOD,{sal:{n:'鮭魚握壽司',st:'s',cook:4000,burn:9e8,pr:220,su:1,ik:'salmonnigiri',raw:'鮭魚握'},tun:{n:'鮪魚握壽司',st:'s',cook:4500,burn:9e8,pr:260,su:1,ik:'tunanigiri',raw:'鮪魚握'},tam:{n:'玉子握壽司',st:'s',cook:3500,burn:9e8,pr:200,su:1,ik:'tamagonigiri',raw:'玉子握'},
  iku:{n:'鮭魚卵軍艦',st:'w',cook:5000,burn:9e8,pr:300,su:1,ik:'ikuragunkan',raw:'鮭魚卵軍艦'},kap:{n:'小黃瓜卷',st:'n',cook:5500,burn:9e8,pr:220,su:1,ik:'kappamaki',raw:'小黃瓜卷'},tek:{n:'鮪魚卷',st:'n',cook:6000,burn:9e8,pr:280,su:1,ik:'tekkamaki',raw:'鮪魚卷'},
  stm:{n:'鮭魚手卷',st:'h',cook:5000,burn:9e8,pr:300,su:1,ik:'salmontemaki',raw:'鮭魚手卷'},ttm:{n:'鮪魚手卷',st:'h',cook:5500,burn:9e8,pr:320,su:1,ik:'tunatemaki',raw:'鮪魚手卷'},
  asal:{n:'炙燒鮭魚握',st:'a',cook:6500,burn:9e8,pr:340,su:1,ik:'aburisalmonnigiri',ik0:'salmonnigiri',raw:'炙燒鮭魚握'},atun:{n:'炙燒鮪魚握',st:'a',cook:7000,burn:9e8,pr:380,su:1,ik:'aburitunanigiri',ik0:'tunanigiri',raw:'炙燒鮪魚握'},
  negi:{n:'蔥鮪泥軍艦',st:'u',cook:5000,burn:9e8,pr:340,su:1,ik:'negitorogunkan',raw:'蔥鮪泥軍艦'},uni:{n:'海膽軍艦',st:'u',cook:5500,burn:9e8,pr:400,su:1,ik:'unigunkan',raw:'海膽軍艦'}});
const coFuse=(a,b)=>Object.keys(CO_FOOD).find(F=>{const z=CO_FOOD[F].fz;return z&&((z[0]===a&&z[1]===b)||(z[0]===b&&z[1]===a))});
/* 四間廚房：每間一個大台（4 格）+ 一個小鍋（3 格）；4 號是麵攤（拉麵鍋＋煎餃鍋） */
const CO_ST={g:{a:'gr',n:'燒烤台',pg:1,max:CO_GRILL},f:{a:'fr',n:'油鍋',pg:1,max:CO_FRY},t:{a:'tp',n:'鐵板',pg:2,max:4},p:{a:'tm',n:'天婦羅鍋',pg:2,max:3},y:{a:'tk',n:'章魚燒盤',pg:3,max:4},o:{a:'on',n:'烤網',pg:3,max:3},r:{a:'rp',n:'拉麵鍋',pg:4,max:4},z:{a:'gz',n:'煎餃鍋',pg:4,max:3}};
const CO_PG={1:['g','f'],2:['t','p'],3:['y','o'],4:['r','z']};
/* 壽司場地的三間台：5 握壽司台＋軍艦台、6 壽司卷台＋手卷台、7 炙燒台＋高級軍艦台 */
Object.assign(CO_ST,{s:{a:'ss',n:'握壽司台',pg:5,max:4},w:{a:'sw',n:'軍艦台',pg:5,max:3},n:{a:'sn',n:'壽司卷台',pg:6,max:4},h:{a:'sx',n:'手卷台',pg:6,max:3},a:{a:'sa',n:'炙燒台',pg:7,max:4},u:{a:'sq',n:'高級軍艦台',pg:7,max:3}});
Object.assign(CO_PG,{5:['s','w'],6:['n','h'],7:['a','u']});
/* 多人模式解鎖：雙方一起營業「滿 2:30」的完整天數累計到門檻，就開放下一段的菜（客人只點已開放的菜，廚房分頁也要開放才能用）。單人模式不受影響；電腦店員局不計天數、固定第一段。 */
const CO_UNLOCK=[{d:0,k:['neg','tsu','kara']},{d:0,k:['buta','ika','ebi','kaki']},{d:0,k:['tako','onig']},{d:0,k:['ram','gyo','kram','eram','bram','miso','dandan']}];
/* 場地：居酒屋（原本的）和拉麵屋台。屋台比照居酒屋，用「一起營業的天數」一段一段解鎖，兩個場地的天數分開算（居酒屋 cp、屋台 cq）。
   屋台沿用同樣的廚房分頁，只是順序不同：麵攤（拉麵＋煎餃）先開，之後才開串燒／唐揚、章魚燒／烤飯糰；鐵板和天婦羅那間屋台沒有。 */
const CO_UNLOCK_YA=[{d:0,k:['ram','gyo']},{d:0,k:['neg','tsu','kara']},{d:0,k:['miso','dandan','kram']},{d:0,k:['tako','onig']}];
/* 海風壽司場地：握壽司先開，軍艦和壽司卷、手卷、炙燒和高級軍艦一段一段開；天數另外算（cs） */
const CO_UNLOCK_SU=[{d:0,k:['sal','tun','tam']},{d:0,k:['iku','kap','tek']},{d:0,k:['stm','ttm']},{d:0,k:['asal','atun','negi','uni']}];
/* 多人模式（2026-11-16 起全部開放）：各段門檻都是 0，每局一開始就全部廚房與菜色可用；coStageOf 保留給之後想改回營收門檻時用（門檻寫在 CO_UNLOCK* 的 d 欄） */
const CO_VEN={iz:{n:'居酒屋',ic:'🏮',un:CO_UNLOCK,pgs:[1,2,3,4],ps:{1:0,2:1,3:2,4:3},rk:'cp'},ya:{n:'拉麵屋台',ic:'🍜',un:CO_UNLOCK_YA,pgs:[4,1,3],ps:{4:0,1:1,3:3},rk:'cq'},su:{n:'海風壽司',ic:'🍣',un:CO_UNLOCK_SU,pgs:[5,6,7],ps:{5:0,6:1,7:3},rk:'cs'}};
const CO_VORD=['iz','ya','su'];
const coVN=v=>v==='ya'||v==='su'?v:'iz';
const coVNext=v=>CO_VORD[(CO_VORD.indexOf(coVN(v))+1)%CO_VORD.length];
const coV=S=>coVN(S&&S.v);
const coVen=S=>CO_VEN[coV(S)];
const coYa=()=>coV(typeof CO!=='undefined'?CO.S:null)==='ya';
const coStageOf=(m,v)=>{let s=0;CO_VEN[coVN(v)].un.forEach((u,i)=>{if(m>=u.d)s=i});return s};
const coKfmt=m=>'¥'+(m>=1000?(m/1000)+'k':m);
const coTeamMoney=S=>Math.round(((S&&S.w&&S.w.k)||0)+((S&&S.w&&S.w.f)||0));
const coKeys=S=>coVen(S).un.slice(0,((S&&S.stg)||0)+1).reduce((a,u)=>a.concat(u.k),[]);
const coOK=(S,k)=>coKeys(S).indexOf(k)>=0;
const coPgOK=(S,n)=>{const p=coVen(S).ps[n];return p!=null&&((S&&S.stg)||0)>=p};
const coPgPick=S=>{const ps=coVen(S).pgs;let p=CO.kp;if(!(ps.indexOf(p)>=0&&coPgOK(S,p)))p=ps[0];return p};
const coDaysOf=(uid,v)=>{const r=loadRec(),m=r[CO_VEN[coVN(v)].rk];return (m&&uid&&m[uid])||0};
const coDr=()=>CO_DRINK.sake.n;
const coDrE=()=>coYa()?'🍋':'🍶';
const coFullDays=S=>Math.max(0,Math.floor(((S.over&&S.endAt?S.endAt:coNow())-S.t0)/CO_DAY));
/* 把這局撐過的完整天數記到搭檔名下：每局每一天只記一次（以房間開局時間為鍵），中途斷線或重新整理都不會少記或重複記 */
function coCredit(S){const pu=CO.pu;if(!S||CO.bot||!pu||!S.t0)return;const r=loadRec(),cr=r.cpr||(r.cpr={}),fd=coFullDays(S),done=cr[S.rid]||0;if(fd<=done)return;
  const rk=CO_VEN[coV(S)].rk;r[rk]=r[rk]||{};r[rk][pu]=(r[rk][pu]||0)+(fd-done);{const ax=r.ax=r.ax||{};ax.co=(ax.co||0)+(fd-done)}cr[S.rid]=fd;Object.keys(cr).sort((a,b)=>b-a).slice(30).forEach(k=>delete cr[k]);saveRec(r);achSoon()}
/* 只有房主決定這局的解鎖段數（跨過門檻時立刻開放，不用等下一局） */
function coStageSync(S){if(!S||!coHost()||S.over)return;const st=coStageOf(coTeamMoney(S),S.v);if(st!==(S.stg||0)){S.stg=st;coDirty()}}
const coProgLine=(uid,v)=>{const S=CO.S;if(!S)return '';const V=coVN(v||S.v),m=coTeamMoney(S),nx=CO_VEN[V].un[coStageOf(m,V)+1];return nx?`<p class="cohint">🔓 下一間廚房要本局營收 ¥${nx.d}，目前 ¥${m}</p>`:'<p class="cohint">新菜已全部開放</p>'};
/* 翻面：下鍋烤到三成後可以點一下翻面（油鍋類是攪拌），熟得更快，送出去客人多給小費 */
const CO_FLIP0=.3,CO_FLIPCUT=.3,CO_TIP=.3,CO_FLIPW={g:'翻面',t:'翻面',y:'翻面',o:'翻面',f:'攪拌',p:'攪拌',r:'撥散',z:'加水'};
const coKeep=(h,now)=>{const v={k:h.k,t:typeof h.t==='number'?h.t:now};if(h.f)v.f=1;return v};
const coArr=(S,st)=>{const d=CO_ST[st];if(!S[d.a])S[d.a]=Array(d.max).fill(null);return S[d.a]};
const CO_DRINK={beer:{n:'啤酒',pr:100},sake:{get n(){return coYa()?'檸檬沙瓦':'清酒'},pr:120}};
Object.assign(CO_FLIPW,{s:'捏緊',w:'包好',n:'捲緊',h:'捲好',a:'炙燒',u:'包好'});
const CO_SH={k:Object.values(CO_FOOD).filter(f=>!f.fz&&!f.su).map(f=>f.n+'好了').concat(['融合拉麵好了']).concat(['酒送到了','🔥焦了…','😵來不及了','⏳等我一下','👍沒問題']),f:['🍶清酒沒了！','😡客人要生氣了','⚡加快！','📦保溫台滿了','👍收到']};
/* 喊話按鈕：屋台只列屋台有的菜、改叫檸檬沙瓦（居酒屋維持原樣） */
function coSHs(role,S){const V=coV(S);if(V==='iz')return CO_SH[role];const dr=V==='ya'?'檸檬沙瓦':'清酒';
  if(role==='f')return CO_SH.f.map(t=>t.replace('清酒',dr).replace('🍶',V==='ya'?'🍋':'🍶'));
  const ks=coKeys(S);return ks.filter(k=>!CO_FOOD[k].fz).map(k=>CO_FOOD[k].n+'好了').concat(ks.some(k=>CO_FOOD[k].fz)?['融合拉麵好了']:[]).concat([dr+'送到了'].concat(V==='su'?[]:['🔥焦了…'])).concat(['😵來不及了','⏳等我一下','👍沒問題'])}
const coNow=()=>Date.now()+(CO.off||0);
const coHost=()=>COOP.role==='host'||!!CO.bot;
const coRole=()=>{const S=CO.S;if(!S)return 'k';return coHost()?S.hk:(S.hk==='k'?'f':'k')};
const coFoodOf=k=>CO_FOOD[k]||CO_DRINK[k];
function coSlot(sl,now){const f=CO_FOOD[sl.k],d=now-sl.t;return d<f.cook?'raw':d<f.cook+f.burn?'done':'burnt'}
function coFx(r,m){const S=CO.S;S.fx={id:((S.fx&&S.fx.id)||0)+1,r,m}}

/* ---------- host: simulation ---------- */
function coNewState(hk,v){const now=Date.now(),t0=now+CO_LEAD;
  return{v:coVN(v),rid:now,t0,dur:CO_DUR,over:0,why:'',hearts:CO_HEARTS,hk,gr:Array(CO_GRILL).fill(null),fr:Array(CO_FRY).fill(null),tp:Array(4).fill(null),tm:Array(3).fill(null),tk:Array(4).fill(null),on:Array(3).fill(null),rp:Array(4).fill(null),gz:Array(3).fill(null),wm:Array(CO_WARM).fill(null),
    hd:{k:null,f:null},rd:{h:0,g:0},cl:{k:0,f:0},ol:{},cu:Array(CO_SEATS).fill(null),sk:CO_SAKE_MAX,skc:0,w:{k:0,f:0},sv:0,nx:t0+1500,nid:0,fx:{id:0,r:'*',m:''},now}}
function coApply(role,cmd){const S=CO.S;if(!S||S.over)return;const now=Date.now();if(now<S.t0)return;
  const p=String(cmd).split(':'),x=p[1],i=+x,H=S.hd;let a=p[0];
  if(a==='close'){const c=S.cl||(S.cl={k:0,f:0});c[role]=c[role]?0:1;if(c.k&&c.f){coEnd('close');return}
    if(c[role])coFx(role==='k'?'f':'k','🌙 對方想打烊了，按上方「打烊」同意');return}
  if(role==='k'){
    if(a==='wd'){if(!H.k||H.k.s!=='done')return;a='wm'}
    const km=/^([ke])([gftpyorzswnhau])$/.exec(a);
    if(a==='raw'){if(!CO_FOOD[x]||CO_FOOD[x].fz)return;if(!coOK(S,x)){coFx('k','這道菜還沒開放');return}const st=CO_FOOD[x].st,arr=coArr(S,st),j=arr.findIndex(v=>!v);if(j<0){coFx('k',CO_ST[st].n+'滿了');return}arr[j]={k:x,t:now}}
    else if(km&&km[1]==='k'){const arr=coArr(S,km[2]),sl=arr[i];if(!sl)return;
      const st=coSlot(sl,now);
      /* 融合：手上熟的配料＋鍋裡熟的拉麵（或反過來）→ 直接變成一碗融合拉麵拿在手上 */
      if(st==='done'&&H.k&&H.k.s==='done'){const F=coFuse(H.k.k,sl.k);if(F){const ff=!!(H.k.f||sl.f);H.k={k:F,s:'done',t:now-CO_FOOD[F].cook};if(ff)H.k.f=1;arr[i]=null;coFx('k','🍜 融合成功：'+CO_FOOD[F].n+'！點保溫台放進去');return}}
      if(st==='raw'){const f=CO_FOOD[sl.k];if(sl.f){coFx('k','還沒熟');return}
        if(now-sl.t<f.cook*CO_FLIP0){coFx('k','還太早，等跳出「'+CO_FLIPW[f.st]+'」再點');return}
        sl.f=1;sl.t-=Math.round(f.cook*CO_FLIPCUT);return}
      /* 手上有東西也能直接換拿：同一台就跟這格交換，不同台就把手上的放回它自己那台的空位 */
      let back=null;if(H.k){const h=H.k,hs=CO_FOOD[h.k].st,hv=coKeep(h,now);
        if(hs===km[2])back=hv;else{const ha=coArr(S,hs),j=ha.findIndex(v=>!v);if(j<0){coFx('k',CO_ST[hs].n+'滿了，先把手上的處理掉');return}ha[j]=hv}}
      H.k={k:sl.k,s:st,t:sl.t};if(sl.f)H.k.f=1;arr[i]=back}
    else if((km&&km[1]==='e')||a==='bk'){const h=H.k;if(!h)return;const hs=CO_FOOD[h.k].st,arr=coArr(S,hs);
      if(a!=='bk'&&km[2]!==hs){coFx('k','這個要放'+CO_ST[hs].n);return}
      const j=a==='bk'?arr.findIndex(v=>!v):i;if(!(j>=0&&j<arr.length)||arr[j]){if(a==='bk')coFx('k',CO_ST[hs].n+'滿了');return}
      arr[j]=coKeep(h,now);H.k=null}
    else if(a==='tr'){H.k=null}
    else if(a==='wm'){const h=H.k;if(!h)return;
      if(h.s==='raw'){S.hearts-=2;coFx('*','💥 生食進了保溫台！命 -2')}
      else if(h.s==='burnt'){S.hearts-=1;coFx('*','🔥 焦掉的進了保溫台！命 -1')}
      else{/* 保溫台自動融合：拉麵和配料各自放進來，有客人還在等那碗融合拉麵就直接合成，不用手拿著換頁 */
        const pd=coBotPend(S),have=F=>S.wm.filter(v=>v&&v.k===F).length,fj=S.wm.findIndex(v=>{if(!v)return false;const F=coFuse(h.k,v.k);return F&&(pd[F]||0)>have(F)});
        if(fj>=0){const F=coFuse(h.k,S.wm[fj].k),ff=!!(h.f||S.wm[fj].f);S.wm[fj]={k:F,t:now};if(ff)S.wm[fj].f=1;coFx('k','🍜 保溫台自動合成：'+CO_FOOD[F].n+'！')}
        else{const j=S.wm.findIndex(v=>!v);if(j<0){coFx('k','保溫台滿了');return}S.wm[j]={k:h.k,t:now};if(h.f)S.wm[j].f=1}}
      H.k=null}
    else if(a==='sk'){if(now-S.skc<CO_SAKE_CD){coFx('k','酒還在準備');return}if(S.sk>=CO_SAKE_MAX){coFx('k','外場的酒還是滿的');return}S.skc=now;S.sk=CO_SAKE_MAX;coFx('f',coDrE()+' '+coDr()+'補滿了')}
  }else{
    if(a==='o+'||a==='o-'){if(!CO_FOOD[x]||(a==='o+'&&!coOK(S,x)))return;const o=S.ol||(S.ol={}),n=Math.max(0,Math.min(20,(o[x]||0)+(a==='o+'?1:-1)));if(n)o[x]=n;else delete o[x];return}
    /* 手上有東西也能直接換拿：飲料自動放回，餐點跟這格交換或放回空位 */
    const putBack=()=>{const h=H.f;if(!h)return true;if(CO_DRINK[h.k]){if(h.k==='sake')S.sk=Math.min(CO_SAKE_MAX,S.sk+1);H.f=null;return true}
      const j=S.wm.findIndex(v=>!v);if(j<0){coFx('f','保溫台滿了，先把手上的送出去');return false}S.wm[j]=coKeep(h,now);H.f=null;return true};
    if(a==='tw'){const it=S.wm[i];if(!it)return;let back=null;
      if(H.f){if(CO_DRINK[H.f.k])putBack();else back=coKeep(H.f,now)}
      H.f={k:it.k,s:'done',t:it.t};if(it.f)H.f.f=1;S.wm[i]=back}
    else if(a==='bk'||a==='tb'){const h=H.f;if(!h)return;
      if(CO_DRINK[h.k]){if(h.k==='sake')S.sk=Math.min(CO_SAKE_MAX,S.sk+1);H.f=null;return}
      const j=a==='tb'?i:S.wm.findIndex(v=>!v);if(!(j>=0&&j<S.wm.length)||S.wm[j]){coFx('f','保溫台滿了');return}
      S.wm[j]=coKeep(h,now);H.f=null}
    else if(a==='pr'){if(!CO_DRINK[x])return;if(H.f&&H.f.k===x)return;if(!putBack())return;if(x==='sake'){if(S.sk<=0){coFx('f',coDr()+'沒了！叫廚房送酒');return}S.sk--}H.f={k:x,s:'d'}}
    else if(a==='sv'){const h=H.f;if(!h){coFx('f','先拿餐點或飲料');return}const c=S.cu[i];if(!c||c.dirty||c.e)return;
      const idx=c.o.findIndex((k,n)=>k===h.k&&!c.s[n]);
      if(idx<0){c.d-=6000;coFx('f','送錯了！客人更不耐煩（東西還在你手上）');return}
      H.f=null;c.s[idx]=h.f&&CO_FOOD[h.k]?2:1;
      /* 送出去就自動在點單劃掉，外場不用自己按 − */
      if(CO_FOOD[h.k]&&S.ol&&S.ol[h.k]>0){if(--S.ol[h.k]<=0)delete S.ol[h.k]}coOlFix(S);
      if(c.s.every(v=>v)){c.e=now;S.sv++;let tip=0;c.o.forEach((k,n)=>{const f=coFoodOf(k),t=c.s[n]===2?Math.round(f.pr*CO_TIP):0;tip+=t;S.w.k+=(f.pr+t)/2;S.w.f+=(f.pr+t)/2});S.tip=(S.tip||0)+tip;if(tip)coFx('*','✨ 火候完美！客人多給小費 ¥'+tip)}}
    else if(a==='cl'){const c=S.cu[i];if(c&&c.dirty)S.cu[i]=null}
    else if(a==='tr'){H.f=null}
  }
}
function coSpawn(S,now){const free=[];S.cu.forEach((c,i)=>{if(!c)free.push(i)});if(!free.length)return false;
  const i=free[Math.floor(Math.random()*free.length)],prog=Math.min(1,(now-S.t0)/S.dur),n=Math.random()<.45?1:2,o=[];
  for(let q=0;q<n;q++){if(Math.random()<.7){const ks=coKeys(S);o.push(ks[Math.floor(Math.random()*ks.length)])}else o.push(Math.random()<.5?'beer':'sake')}
  const pat=Math.round(65000+8000*(n-1)-10000*prog+o.filter(k=>CO_FOOD[k]&&CO_FOOD[k].fz).length*12000);
  S.cu[i]={id:++S.nid,f:Math.floor(Math.random()*5),o,s:o.map(()=>0),t:now,d:now+pat,p:pat,e:0};return true}
function coShift(S,dt){S.t0+=dt;S.nx+=dt;if(S.skc)S.skc+=dt;
  Object.keys(CO_ST).map(k=>coArr(S,k)).concat([S.wm]).forEach(a=>a.forEach(v=>{if(v)v.t+=dt}));['k','f'].forEach(r=>{const v=S.hd&&S.hd[r];if(v&&typeof v.t==='number')v.t+=dt});S.cu.forEach(c=>{if(c&&!c.dirty){c.t+=dt;c.d+=dt;if(c.e)c.e+=dt}})}
function coTick(){const S=CO.S;if(!S||S.over||!coHost())return;const now=Date.now(),dt=CO.lastTick?now-CO.lastTick:0;CO.lastTick=now;
  coStageSync(S);
  const away=COOP.graceWho||(COOP.room&&COOP.room.state==='ended');
  if(away||dt>2000){coShift(S,away?dt:dt-250);coDirty();coPaint();return}
  if(now<S.t0){coPaint();return}
  let ch=false;
  S.cu.forEach((c,i)=>{if(!c||c.dirty)return;
    if(c.e){if(now-c.e>=CO_EAT){S.cu[i]={dirty:1};ch=true}return}
    if(now>c.d){if(S.bot&&S.hk==='f'&&S.ol)c.o.forEach((k,n)=>{if(!c.s[n]&&CO_FOOD[k]&&S.ol[k]>0){if(--S.ol[k]<=0)delete S.ol[k]}});S.cu[i]=null;S.hearts--;coFx('*','😡 客人氣跑了！命 -1');ch=true}});
  {const wt=S.cu.filter(c=>c&&!c.dirty&&!c.e),pend=wt.reduce((n,c)=>n+c.s.filter(v=>!v).length,0);
   if(!wt.length&&S.nx-now>2500)S.nx=now+2500;
   if(now>=S.nx){const prog=Math.min(1,(now-S.t0)/S.dur);
    if(wt.length>=4||pend>=8)S.nx=now+1500;
    else if(coSpawn(S,now)){S.nx=now+Math.round((11000-3500*prog)*(.9+Math.random()*.2));ch=true}else S.nx=now+1500}}
  if(coOlFix(S))ch=true;
  if(S.hearts<=0){coEnd('hearts');return}
  if(ch)coDirty();coPaint()}
/* 點單數不會超過客人真的還在等的份數（客人氣跑、送完了就自動少掉），廚房跟電腦就不會多做 */
function coOlFix(S){const o=S.ol;if(!o)return false;
  /* 2026-11-11 跟電腦廚房搭檔時，玩家點什麼電腦就做什麼（亂點就亂做），點單不再被裁成客人真的在等的份數；客人氣跑時另外扣掉他沒吃到的那幾份 */
  if(S.bot&&S.hk==='f')return false;
  const p=coBotPend(S);let ch=false;
  Object.keys(o).forEach(k=>{const n=Math.min(o[k],p[k]||0);if(n!==o[k]){ch=true;if(n>0)o[k]=n;else delete o[k]}});return ch}
function coEnd(why){const S=CO.S;if(!S||S.over)return;S.over=1;if(coHost()&&!CO.bot){coLobbyInit();S.nv=CO.L.v}S.why=why;S.endAt=Date.now();clearInterval(CO.tickT);CO.tickT=null;coPush();coPaint()}
function coDirty(){if(!coHost()||CO.snapT)return;CO.snapT=setTimeout(()=>{CO.snapT=null;coPush()},90)}
function coPush(){const S=CO.S;if(!S||!coHost()||!COOP.code||!CL.api||!CL.api.coopStSet)return;clearTimeout(CO.snapT);CO.snapT=null;S.now=Date.now();
  COOP.w++;CL.api.coopStSet(COOP.code,JSON.stringify(S)).catch(e=>console.warn('co push',e))}
async function coStart(){if(!coHost()||!COOP.code||!CL.api)return;if(!coBothRdy()){coopNote('雙方都要先按準備');return}const o=coopOther();
  if(!(o&&COOP.p[o]&&COOP.p[o].on)){coopNote('對方不在線');return}
  coLobbyInit();const v=coVN(CO.L.v),S=coNewState(COOP.hostRole==='f'?'f':'k',v);S.stg=coStageOf(0,v);CO.pu=o;CO.puRid=S.rid;CO.S=S;CO.off=0;CO.rid=S.rid;CO.closedRid=0;CO.seen={};CO.lastTick=0;CO.fxSeen=0;CO.lastHtml='';
  coPush();
  try{if(!COOP.room||COOP.room.state!=='playing')await CL.api.coopState(COOP.code,'playing')}catch(e){console.warn('co state',e)}
  coOpen();clearInterval(CO.tickT);CO.tickT=setInterval(coTick,250)}
function coStale(e){return typeof e.t==='number'&&COOP.attachT&&e.t<COOP.attachT-1500}
function coHostAct(e){if(!coHost()||!CO.S)return;if(CO.seen[e.id])return;CO.seen[e.id]=1;if(coStale(e))return;
  if(!COOP.room||e.from!==COOP.room.guest)return;const m=/^g(\d+)\|(.+)$/.exec(e.txt||'');if(!m||+m[1]!==CO.S.rid)return;
  if(m[2]==='back'){if(CO.S.over&&!CO.S.gb){CO.S.gb=1;if(CO.S.rd)CO.S.rd.g=0;coPush();if(CO.open)coPaint()}return}if(CO.S.over)return;
  coApply(CO.S.hk==='k'?'f':'k',m[2]);coPush();coPaint()}

/* ---------- 電腦店員：隨機配對等太久時，跟電腦搭檔（整局只在這台手機跑，不經過 Firebase） ----------
   電腦接手玩家沒選的位置，強度約 Lv2 店員：每 0.8～1.3 秒做一個動作，偶爾慢半拍。 */
const CO_BOT_GAP=[800,1300],CO_BOT_SLOW=.08;
function coBotOff(){if(CO.bot){clearInterval(CO.bot.t);CO.bot=null}}
function coBotStart(hk,v){if(typeof mmStop==='function')mmStop(true);if(COOP.code){coopNote('已經在連線中');return}
  if(CO.open){clearInterval(CO.paintT);CO.paintT=null;CO.open=false;const ov=document.getElementById('cogame');if(ov)ov.remove()}
  const msgs=CO.bot?CO.bot.msgs:[];coBotOff();if(typeof closeModal==='function')closeModal();
  const S=coNewState(hk==='f'?'f':'k',v);S.bot=1;S.rd={h:0,g:1};S.stg=coStageOf(0,v);
  CO.bot={msgs,next:S.t0+600,said:{},t:0,clAt:0};CO.S=S;CO.off=0;CO.rid=S.rid;CO.closedRid=0;CO.seen={};CO.lastTick=0;CO.fxSeen=0;CO.lastHtml='';CO.hintDay=0;
  coOpen();clearInterval(CO.tickT);CO.tickT=setInterval(coTick,250);CO.bot.t=setInterval(coBotTick,150);
  coBotMsg('bot',S.hk==='k'?'外場交給我！你負責做菜，我會在點單幫你記。':'廚房交給我！你負責接客，點單我會照著做。')}
function coBotMsg(from,t){const b=CO.bot;if(!b)return;b.msgs.push({type:'msg',from,txt:String(t).slice(0,100)});if(b.msgs.length>40)b.msgs.shift();coChatFill()}
/* 玩家喊話時，電腦偶爾回一句 */
function coBotHeard(t){const b=CO.bot;if(!b)return;if(Math.random()<.5)setTimeout(()=>{if(CO.bot===b)coBotMsg('bot',/焦|來不及|生氣|沒了|滿了/.test(t)?'⚡ 我加快！':'👍 收到')},700+Math.random()*700)}
function coBotSay(key,t,gap){const b=CO.bot,now=Date.now();if(!b||now-(b.said[key]||0)<(gap||12000))return;b.said[key]=now;coBotMsg('bot',t)}
/* 客人還沒送到的菜（不含飲料） */
function coBotPend(S){const p={};S.cu.forEach(c=>{if(!c||c.dirty||c.e)return;c.o.forEach((k,n)=>{if(!c.s[n]&&CO_FOOD[k])p[k]=(p[k]||0)+1})});return p}
function coBotTick(){const S=CO.S,b=CO.bot;if(!S||!b||S.over)return;const now=Date.now();if(now<S.t0)return;
  const me=S.hk,bot=me==='k'?'f':'k';
  /* 玩家提出打烊：電腦過一下就同意 */
  const cl=S.cl||{};if(cl[me]&&!cl[bot]){if(!b.clAt)b.clAt=now+1200;else if(now>=b.clAt){b.clAt=0;coBotMsg('bot','👍 好，今天就到這裡！');coApply(bot,'close');coDirty();coPaint();return}}else b.clAt=0;
  if(bot==='f'){/* 外場電腦把還沒送的菜記在點單上，讓玩家廚房看得到 */
    const p=coBotPend(S),ol=S.ol||(S.ol={});let ch=false;Object.keys(CO_FOOD).forEach(k=>{const n=p[k]||0;if((ol[k]||0)!==n){if(n)ol[k]=n;else delete ol[k];ch=true}});if(ch){coDirty();coPaint()}}
  if(now<b.next)return;
  const cmd=bot==='k'?coBotK(S,now):coBotF(S,now);
  const g=CO_BOT_GAP[0]+Math.random()*(CO_BOT_GAP[1]-CO_BOT_GAP[0]);b.next=now+(Math.random()<CO_BOT_SLOW?g+1500+Math.random()*1000:g);
  if(!cmd){b.next=now+400;return}
  coApply(bot,cmd);coDirty();coPaint()}
/* 廚房電腦 */
function coBotK(S,now){const H=S.hd.k,sts=Object.keys(CO_ST),p=coBotPend(S),ol=S.ol||{};
  const need={};Object.keys(CO_FOOD).forEach(k=>{need[k]=Math.max(p[k]||0,ol[k]||0)});/* 點單上寫幾份就做幾份，即使客人其實沒點 */
  const have={},ready={};const add=k=>{have[k]=(have[k]||0)+1},rdy=k=>{ready[k]=(ready[k]||0)+1};
  sts.forEach(st=>coArr(S,st).forEach(v=>{if(v&&coSlot(v,now)!=='burnt')add(v.k)}));S.wm.forEach(v=>{if(v){add(v.k);rdy(v.k)}});
  if(S.hd.f&&CO_FOOD[S.hd.f.k]){add(S.hd.f.k);rdy(S.hd.f.k)}if(H&&H.s!=='burnt')add(H.k);
  /* 融合拉麵還缺幾碗，就各需要幾份拉麵和配料 */
  const fzN={};Object.keys(CO_FOOD).forEach(F=>{const z=CO_FOOD[F].fz;if(!z)return;const m=Math.max(0,(need[F]||0)-(have[F]||0));z.forEach(c=>{fzN[c]=(fzN[c]||0)+m})});
  const need2=k=>(need[k]||0)+(fzN[k]||0),direct=k=>(need[k]||0)-(ready[k]||0);
  /* 手上（或要拿的）是 k：有缺的融合拉麵、另一半也熟了在台上 → 回傳點那一格的指令 */
  const fuseCmd=k=>{for(const F in CO_FOOD){const z=CO_FOOD[F].fz;if(!z||z.indexOf(k)<0||(need[F]||0)-(have[F]||0)<=0)continue;const pt=z[0]===k?z[1]:z[0],ps=CO_FOOD[pt].st,j=coArr(S,ps).findIndex(v=>v&&v.k===pt&&coSlot(v,now)==='done');if(j>=0)return 'k'+ps+':'+j}return null};
  if(H){if(H.s==='burnt')return 'tr';if(H.s==='raw')return 'bk';
    const fd=!!CO_FOOD[H.k].fz;
    if(!fd&&direct(H.k)<=0){const fc=fuseCmd(H.k);if(fc)return fc;if((fzN[H.k]||0)>0&&coArr(S,CO_FOOD[H.k].st).some(v=>!v))return 'bk'}
    if(!fd&&(have[H.k]||0)>need2(H.k))return 'tr';
    if(S.wm.some(v=>!v))return 'wm';{const fc=fd?null:fuseCmd(H.k);if(fc)return fc}return null}
  /* 熟了的先拿（越接近燒焦越優先）：直接要送的、或拿起來馬上能融合的；焦的拿去丟 */
  const wmFree=S.wm.some(x=>!x);
  let best=null;sts.forEach(st=>coArr(S,st).forEach((v,i)=>{if(!v)return;const s=coSlot(v,now);if(s==='raw')return;
    const f=CO_FOOD[v.k],left=s==='burnt'?-1:f.cook+f.burn-(now-v.t);
    if(s==='done'){const fz=!f.fz&&direct(v.k)<=0&&fuseCmd(v.k);if(!fz&&(!wmFree||(!f.fz&&direct(v.k)<=0)))return}
    if(!best||left<best.left)best={c:'k'+st+':'+i,left}}));
  if(best)return best.c;
  {let fl=null;sts.forEach(st=>coArr(S,st).forEach((v,i)=>{if(!fl&&v&&!v.f&&coSlot(v,now)==='raw'&&now-v.t>=CO_FOOD[v.k].cook*CO_FLIP0)fl='k'+st+':'+i}));if(fl)return fl}
  if(S.sk<=1&&now-S.skc>=CO_SAKE_CD)return 'sk';
  /* 照最早來的客人的順序下鍋（融合拉麵拆成拉麵＋配料） */
  const order=[],usedF={},push=k=>{const z=CO_FOOD[k].fz;if(!z){order.push(k);return}usedF[k]=(usedF[k]||0)+1;if(usedF[k]<=(have[k]||0))return;z.forEach(c=>order.push(c))};
  S.cu.filter(c=>c&&!c.dirty&&!c.e).sort((a,b)=>a.t-b.t).forEach(c=>c.o.forEach((k,n)=>{if(!c.s[n]&&CO_FOOD[k])push(k)}));
  Object.keys(ol).forEach(k=>{if(CO_FOOD[k])for(let q=0;q<ol[k];q++)push(k)});
  const used={};for(const k of order){used[k]=(used[k]||0)+1;if(used[k]<=(have[k]||0))continue;
    if(need2(k)-(have[k]||0)<=0)continue;const arr=coArr(S,CO_FOOD[k].st);if(arr.some(v=>!v))return 'raw:'+k}
  return null}
/* 外場電腦 */
function coBotF(S,now){const H=S.hd.f,wait=S.cu.map((c,i)=>({c,i})).filter(x=>x.c&&!x.c.dirty&&!x.c.e).sort((a,b)=>a.c.d-b.c.d);
  const wants=(c,k)=>c.o.some((q,n)=>q===k&&!c.s[n]);
  if(H){const t=wait.find(x=>wants(x.c,H.k));if(t)return 'sv:'+t.i;return 'bk'}
  for(const x of wait){const c=x.c;for(let n=0;n<c.o.length;n++){if(c.s[n])continue;const k=c.o[n];
    if(CO_DRINK[k]){if(k==='sake'&&S.sk<=0){coBotSay('sake',coDrE()+coDr()+'沒了！幫我補貨');continue}return 'pr:'+k}
    const j=S.wm.findIndex(v=>v&&v.k===k);if(j>=0)return 'tw:'+j}}
  const d=S.cu.findIndex(c=>c&&c.dirty);if(d>=0)return 'cl:'+d;
  if(wait.some(x=>x.c.d-now<15000))coBotSay('hurry','😡客人要生氣了，加快！',15000);
  return null}

/* ---------- lobby: roles + both-ready start ---------- */
const CO_TASK={k:'你負責烤和炸：生食下鍋 → 熟了拿起 → 放進保溫台。4 號廚房有拉麵：熟的拉麵和熟的唐揚／炸蝦／薑燒肉都放進保溫台，就會自動合成融合拉麵！你看不到客人，照「📋 點單」做菜！',f:'你負責接客人：從保溫台拿餐點、倒飲料送給客人，吃完收桌子。你看不到烤台，用下方「＋菜名」點單給廚房，送出會自動劃掉！'};
function coLobbyInit(){if(!coHost())return;if(!CO.L)CO.L={lobby:1,hk:'k',rd:{h:0,g:0},v:'iz'};CO.L.v=coVN(CO.L.v);CO.L.hk=COOP.hostRole==='f'?'f':'k'}
function coLobbyPush(){if(!coHost()||!COOP.code||!CL.api||!CL.api.coopStSet)return;coLobbyInit();COOP.w++;CL.api.coopStSet(COOP.code,JSON.stringify(Object.assign({now:Date.now()},CO.L))).catch(e=>console.warn('co lobby',e))}
function coRdObj(){if(CO.open&&CO.S){if(CO.S.over){if(!CO.S.rd)CO.S.rd={h:0,g:0};return CO.S.rd}return null}
  if(coHost()){coLobbyInit();return CO.L.rd}return CO.lobby?CO.lobby.rd:null}
function coRdPush(){if(CO.open&&CO.S&&CO.S.over)coPush();else coLobbyPush()}
function coCheckStart(){}
function coBothRdy(){const rd=coRdObj();return !!(rd&&rd.h&&rd.g)}
function coReadyToggle(){const rd=coRdObj();if(!rd)return;
  if(coHost()){rd.h=rd.h?0:1;coRdPush();coCheckStart();if(typeof coopRender==='function')coopRender();if(CO.open)coPaint()}
  else if(CL.api&&COOP.code){COOP.w++;CL.api.coopSend(COOP.code,CL.user.uid,'ready',rd.g?0:1,'').catch(e=>console.warn('co rdy',e))}}
function coHostReady(e){if(!coHost()||CO.seen[e.id])return;CO.seen[e.id]=1;if(coStale(e))return;if(!COOP.room||e.from!==COOP.room.guest)return;
  const rd=coRdObj();if(!rd)return;rd.g=e.d===1?1:0;coRdPush();coCheckStart();if(typeof coopRender==='function')coopRender();if(CO.open)coPaint()}
function coRoleSwap(){if(!coHost())return;coLobbyInit();COOP.hostRole=COOP.hostRole==='f'?'k':'f';CO.L.hk=COOP.hostRole;CO.L.rd={h:0,g:0};coLobbyPush();if(typeof coopRender==='function')coopRender()}
/* 房主換場地（居酒屋／拉麵屋台）：準備狀態重來；結算畫面也能換，下一局就用新場地 */
function coVenSwap(){if(!coHost())return;coLobbyInit();CO.L.v=coVNext(CO.L.v);CO.L.rd={h:0,g:0};coLobbyPush();if(typeof coopRender==='function')coopRender()}
function coResVen(){if(!coHost()||!CO.S||!CO.S.over)return;coLobbyInit();CO.L.v=coVNext(CO.L.v);CO.S.nv=CO.L.v;CO.S.rd={h:0,g:0};coPush();coPaint()}
function coVenNow(){const rm=COOP.room;if(rm&&rm.state==='lobby'){const v=coHost()?(CO.L&&CO.L.v):(CO.lobby&&CO.lobby.v);return coVN(v)}return coV(CO.S)}
function coReset(){CO.L=null;CO.lobby=null;CO.lobbyPushed=false;if(typeof voStop==='function')voStop()}
function coLobbyView(){if(coHost()){coLobbyInit();return{hk:CO.L.hk,rd:CO.L.rd,v:CO.L.v}}return CO.lobby?{hk:CO.lobby.hk,rd:CO.lobby.rd,v:coVN(CO.lobby.v)}:null}
function coLobbyBlock(){const v=coLobbyView(),host=coHost(),me=v?(host?v.hk:(v.hk==='k'?'f':'k')):null,nm=r=>r==='k'?'🍳 廚房':'🧾 外場';let s='';
  if(!me)s+=`<p class="lbdesc">等房主選角色…</p>`;
  else s+=`<div class="lbme"><span>你的角色：<b>${nm(me)}</b></span><small>${esc(coopPN())}：${nm(me==='k'?'f':'k')}</small></div><p class="lbdesc">${v&&v.v==='su'&&me==='k'?'你負責捏壽司：點材料放上壽司台 → 跳出「捏緊／捲緊／炙燒」點一下 → 好了拿起放進保溫台。壽司不會焦，但客人等太久會生氣！軍艦、壽司卷、手卷、炙燒一開始就全部可以用。你看不到客人，照「📋 點單」做！':v&&v.v==='ya'&&me==='k'?'你負責煮麵和下鍋：生麵下鍋 → 熟了拿起 → 放進保溫台。串燒、唐揚等新菜一開始就全部可以用；熟的拉麵和熟的唐揚放進保溫台，會自動合成唐揚拉麵！你看不到客人，照「📋 點單」做菜！':CO_TASK[me]}</p>`;
  if(v){const V=CO_VEN[coVN(v.v)];s+=`<div class="lbme"><span>場地：<b>${V.ic} ${V.n}</b></span></div>`+(v.v==='su'?'<p class="lbdesc">海風壽司：鮭魚、鮪魚、玉子握壽司，還有軍艦、壽司卷、手卷、炙燒握壽司和高級軍艦，一開始就都能做。</p>':'')+(v.v==='ya'?'<p class="lbdesc">屋台：拉麵、煎餃、串燒、唐揚、味噌／擔擔麵、章魚燒和烤飯糰，一開始就都能賣。</p>':'');const a=host?'h':'g',b=host?'g':'h';s+=`<div class="lbme"><span>你：${v.rd[a]?'✅ 已準備':'⏳ 未準備'}</span><span>${esc(coopPN())}：${v.rd[b]?'✅ 已準備':'⏳ 未準備'}</span></div>${voLobbyLine()}<p class="lbdesc">雙方都按「準備」後，由房主按「開始營業」，兩邊會一起倒數 3、2、1 開店。</p><p class="lbdesc">🌙 營業沒有時間限制；想結束時，按上方正中間的「打烊」，雙方都同意就能休息並結算。</p>`}
  return s}
function coLobbyBtns(){const v=coLobbyView();let s=voLobbyBtns();
  if(coHost()){const nx=CO_VEN[coVNext(v&&v.v)];s+=`<button class="btn alt" data-act="coopven">${nx.ic} 換成${nx.n}場地</button>`}
  if(coHost())s+=`<button class="btn alt" data-act="cooprole">${COOP.hostRole==='f'?'🧾 我當外場（朋友當廚房）':'🍳 我當廚房（朋友當外場）'}</button>`;
  const my=v?v.rd[coHost()?'h':'g']:0;
  return s+`<button class="btn" data-act="cooprdy" ${v?'':'disabled'}>${my?'✅ 已準備（再按取消）':'🙋 準備'}</button>`+(coHost()?`<button class="btn" data-act="coopstart" ${coBothRdy()?'':'disabled'}>▶ 開始營業</button>`:'')}

/* ---------- both sides: snapshots, open/close ---------- */
function coHostRestore(){const v=CO.pendSt;if(!CO.resume||!coHost()||CO.S||typeof v!=='string'||!COOP.room||!COOP.room.state)return;CO.resume=false;CO.pendSt=null;
  let S;try{S=JSON.parse(v)}catch(e){return}if(!S)return;
  if(S.lobby){CO.L={lobby:1,hk:S.hk==='f'?'f':'k',rd:{h:0,g:0},v:coVN(S.v)};COOP.hostRole=CO.L.hk;CO.lobbyPushed=true;coLobbyPush();if(typeof coopRender==='function')coopRender();return}
  if(COOP.room.state!=='playing')return;
  if(!S.over)coShift(S,Math.max(0,Date.now()-(S.now||Date.now())));
  CO.L=CO.L||{lobby:1,hk:S.hk==='f'?'f':'k',rd:{h:0,g:0},v:'iz'};CO.L.v=coVN(S.nv||S.v);CO.S=S;CO.rid=S.rid;CO.off=0;CO.seen={};CO.lastTick=0;CO.closedRid=0;CO.lastHtml='';CO.fxSeen=S.fx?S.fx.id:0;if(S.hk)COOP.hostRole=S.hk;
  coPush();coOpen();if(!S.over){clearInterval(CO.tickT);CO.tickT=setInterval(coTick,250)}coToast('已重新連線，繼續營業！')}
function coGameOnSt(v){if(coHost()){if(CO.resume&&!CO.S&&typeof v==='string'){CO.pendSt=v;coHostRestore()}return}if(typeof v!=='string')return;let S;try{S=JSON.parse(v)}catch(e){return}
  if(S.lobby){CO.lobby=S;if(typeof coopRender==='function')coopRender();return}
  const fresh=!CO.S||CO.S.rid!==S.rid;if(!fresh&&CO.S.hb)S.hb=1;if(!fresh&&CO.olKeep&&Date.now()<CO.olUntil)S.ol=CO.olKeep;else CO.olKeep=null;CO.S=S;CO.off=S.now-Date.now();CO.rid=S.rid;if(fresh&&CO.open){CO.fxSeen=S.fx?S.fx.id:0;CO.lastHtml=''}coSync();if(CO.open)coPaint()}
function coSync(){if(CO.open||coHost()||!CO.S||!COOP.room)return;if(COOP.room.state==='playing'&&CO.S.rid!==CO.closedRid)coOpen()}
function coGameOnRoom(v){
  if(v&&CO.resume)coHostRestore();
  if(v===null){if(CO.open){if(CO.S&&CO.S.over){CO.S[coHost()?'gb':'hb']=1;CO.leaveOnBack=1;CO.lastHtml='';coPaint();return}coClose(false);coopNote('房間已結束')}return}
  if(coHost()&&v.state==='lobby'&&!CO.lobbyPushed&&!CO.resume&&COOP.code){CO.lobbyPushed=true;coLobbyPush()}
  if(v.state==='lobby'&&CO.open&&!coHost()&&CO.S&&CO.S.over){if(!CO.S.hb){CO.S.hb=1;CO.lastHtml='';coPaint()}return}
  coSync();
  if(v.state==='ended'&&CO.open){if(coHost()){if(CO.S&&!CO.S.over)coEnd('partner')}else if(!(CO.S&&CO.S.over)){coClose(false);coopNote('房間已結束')}}}
/* 多人模式：數字鍵 1–9 = 點第 N 個喊話按鈕（電腦鍵盤用；輸入框打字時不攔截） */
document.addEventListener('keydown',e=>{if(!CO.open||!CO.S||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;if(!/^[1-9]$/.test(e.key))return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;const n=+e.key-1;if(coSHs(coRole(),CO.S)[n]===undefined)return;e.preventDefault();coTap('sh:'+n)});
/* 遊戲區的按鈕手指一碰就算（要快）；下方可滑動的選單（點餐、喊話、點單欄）要「放開且沒滑動」才算，
   不然滑選單會被當成點餐（2026-11-30 玩家回報）。慣性滑動中點一下只是停住，也不算。 */
function coBindTaps(ov){const taps=new Map();let scAt=-1e9,scEl=null;
  ov.addEventListener('scroll',e=>{scAt=performance.now();scEl=e.target;for(const t of taps.values())if(e.target.contains&&e.target.contains(t.b))t.off=true},{capture:true,passive:true});
  ov.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-co]');if(!b)return;e.preventDefault();
    if(!b.closest('.cobot')){coTap(b.dataset.co);return}
    if(e.button>0)return;
    try{e.target.releasePointerCapture(e.pointerId)}catch(x){}
    taps.set(e.pointerId,{b,cmd:b.dataset.co,x:e.clientX,y:e.clientY,off:performance.now()-scAt<120&&!!scEl&&scEl.contains(b)})});
  ov.addEventListener('pointermove',e=>{const t=taps.get(e.pointerId);if(t&&Math.hypot(e.clientX-t.x,e.clientY-t.y)>10)t.off=true});
  ov.addEventListener('pointercancel',e=>taps.delete(e.pointerId));
  ov.addEventListener('pointerup',e=>{const t=taps.get(e.pointerId);if(!t)return;taps.delete(e.pointerId);
    if(!t.off&&Math.hypot(e.clientX-t.x,e.clientY-t.y)<=10)coTap(t.cmd)})}
function coOpen(){if(CO.open)return;CO.open=true;CO.leaveOnBack=0;
  try{if(typeof R!=='undefined'&&R&&!R.over&&!R.paused&&typeof pause==='function')pause()}catch(e){}
  coStyle();let ov=document.getElementById('cogame');if(ov)ov.remove();ov=document.createElement('div');ov.id='cogame';
  ov.innerHTML=`<div class="cotop" id="cotop"></div><div id="comain"></div><div class="cobot"><div class="cosh" id="cosh"></div><div class="coside"><div class="cool" id="cool"></div><div class="cochat" id="cochat"></div></div><div class="cobin"><input id="cogin" maxlength="100" placeholder="輸入訊息" autocomplete="off"><button class="cob" data-co="say" style="min-height:34px;min-width:56px">送出</button></div></div><div id="cofx"></div>`;
  document.body.appendChild(ov);
  coBindTaps(ov);
  ov.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target&&e.target.id==='cogin'){e.preventDefault();coTap('say')}e.stopPropagation()});
  CO.fxSeen=CO.S&&CO.S.fx?CO.S.fx.id:0;CO.lastHtml='';coChatFill();coPaint();clearInterval(CO.paintT);CO.paintT=setInterval(coPaint,200)}
function coClose(user){const S=CO.S;CO.open=false;clearInterval(CO.paintT);CO.paintT=null;
  if(CO.bot){clearInterval(CO.tickT);CO.tickT=null;coBotOff();CO.closedRid=S?S.rid:0;const ov=document.getElementById('cogame');if(ov)ov.remove();
    setTimeout(()=>{if(!CO.open&&typeof HOME!=='undefined'&&HOME&&!document.getElementById('coopmark')&&typeof coopPanel==='function')coopPanel()},150);return}
  if(coHost()){clearInterval(CO.tickT);CO.tickT=null;if(user&&COOP.code&&CL.api&&COOP.room&&COOP.room.state==='playing'){CO.L={lobby:1,hk:'k',rd:{h:0,g:0}};coLobbyPush();CL.api.coopState(COOP.code,'lobby').catch(()=>{})}}
  CO.closedRid=S?S.rid:0;const ov=document.getElementById('cogame');if(ov)ov.remove();if(typeof coopRender==='function')coopRender();
  /* 回到房間：關掉遊戲後直接打開連線房間面板，不要讓人看起來像被丟回首頁 */
  setTimeout(()=>{if(!CO.open&&COOP.code&&COOP.room&&COOP.room.state!=='ended'&&typeof coopPanel==='function'&&!document.getElementById('coopmark')&&typeof HOME!=='undefined'&&HOME)coopPanel()},150)}

/* ---------- input ---------- */
function coTap(cmd){const S=CO.S;if(!S)return;
  if(cmd.indexOf('km:')===0){const id=+cmd.slice(3),t=(CO.tk||[]).find(x=>x.id===id);if(t){t.d=!t.d;coOrderPaint(S,coRole())}return} /* 廚房自己在單子上打勾，只存在本機 */
  if(cmd==='say'){coSay();return}
  if(S.over&&(cmd==='back'||cmd==='rdy'||cmd==='again'||cmd==='go')&&Date.now()-(CO.resAt||0)<900)return; /* 結算剛跳出來時擋掉誤觸 */
  if(cmd==='back'){if(!S.over)return;if(CO.leaveOnBack){CO.leaveOnBack=0;coClose(false);if(COOP.code)coopLeave().then(()=>{if(HOME&&!document.getElementById('coopmark'))coopPanel()});return}if(coHost())coClose(true);else if(CL.api&&COOP.code){COOP.w++;CL.api.coopSend(COOP.code,CL.user.uid,'act',0,'g'+S.rid+'|back').catch(e=>console.warn('co back',e));coClose(false)}return}
  if(CO.bot&&S.over&&(cmd==='go'||cmd==='botsw'||cmd==='botven')){coBotStart(cmd==='botsw'?(S.hk==='k'?'f':'k'):S.hk,cmd==='botven'?coVNext(S.v):S.v);return}
  if(cmd==='ven'){coResVen();return}
  if(cmd==='go'){if(coHost()&&S.over&&!S.gb)coStart();return}
  if(CO.bot&&(cmd==='mic'||cmd==='vplay'))return;
  if(cmd==='mic'){coVoiceToggle();return}
  if(cmd==='vplay'){voPlay();return}
  if(cmd==='again'||cmd==='rdy'){if(S.over&&(coHost()?S.gb:S.hb))return;coReadyToggle();return}
  if(cmd==='leave'){const t=Date.now();if(t-CO.leaveAt<2000){CO.leaveAt=0;const wasHost=coHost();coClose(false);if(typeof coopLeave==='function')coopLeave()}else{CO.leaveAt=t;coToast('再按一次離開（對方也會結束）')}return}
  if(cmd.indexOf('sh:')===0){const t=coSHs(coRole(),S)[+cmd.slice(3)];if(t)coSendMsg(t);return}
  if(S.over)return;
  if(cmd.indexOf('pg:')===0){const pn=+cmd.slice(3)||1;if(!coPgOK(S,pn)){coToast('🔒 本局營收到 ¥'+coVen(S).un[coVen(S).ps[pn]].d+' 才會開放');return}CO.kp=pn;coPaint();return}
  {const m=/^([ke][gftpyorzswnhau]):(\d+)$/.exec(cmd);if(m){const key=m[1][1]+m[2],t=Date.now(),lt=CO.lt;
    if(lt&&lt.key===key&&t-lt.t<450){CO.lt=null;cmd='wd'}else{CO.lt={key,t};if(m[1][0]==='e'&&!(S.hd&&S.hd.k))return}}}
  if(cmd==='close'){const me=coRole(),was=!!(S.cl&&S.cl[me]);coToast(was?'已取消打烊':'🌙 已提出打烊，等對方同意')}
  if(coHost()){coApply(coRole(),cmd);coDirty();coPaint()}
  else if(CL.api&&COOP.code){{const m=/^o([+-]):(\w+)$/.exec(cmd);if(m&&coOK(S,m[2])&&coRole()==='f'&&!S.over&&coNow()>=S.t0){const o=S.ol||(S.ol={}),n=Math.max(0,Math.min(20,(o[m[2]]||0)+(m[1]==='+'?1:-1)));if(n)o[m[2]]=n;else delete o[m[2]];CO.olKeep=Object.assign({},o);CO.olUntil=Date.now()+900;coPaint()}}
    COOP.w++;CL.api.coopSend(COOP.code,CL.user.uid,'act',0,'g'+S.rid+'|'+cmd).catch(e=>console.warn('co act',e))}}
function coSay(){const i=document.getElementById('cogin');if(!i)return;const t=i.value.trim().slice(0,100);if(!t)return;i.value='';coSendMsg(t)}
function coSendMsg(t){if(Date.now()-CO.lastShout<350)return;CO.lastShout=Date.now();
  if(CO.bot){coBotMsg(CL.user?CL.user.uid:'me',t);coBotHeard(t);return}
  if(!CL.api||!COOP.code||!CL.user)return;CL.api.coopSend(COOP.code,CL.user.uid,'msg',0,t).catch(e=>console.warn('co msg',e))}
/* 點單統整欄：外場按「＋菜名」加進來、在這裡按 − 劃單；廚房只看，數字變了會閃一下 */
function coOrderPaint(S,me){const b=document.getElementById('cool');if(!b)return;const ol=S.ol||{},ks=Object.keys(CO_FOOD).filter(k=>ol[k]>0),tot=ks.reduce((a,k)=>a+ol[k],0);
  /* 廚房看到的是一張一張的單子，照進來的先後往下排（新單在最下面），同一道菜不合併。
     點單數變多就在最後面加新單；變少（送出去了）就先拿掉已打勾的、再拿最舊的。換局清空。 */
  if(CO.kmRid!==S.rid){CO.kmRid=S.rid;CO.tk=[];CO.tkN=0;CO.kmPrev={}}
  const tk=CO.tk,pv=CO.kmPrev;
  Object.keys(CO_FOOD).forEach(k=>{const n=ol[k]||0;let have=tk.filter(x=>x.k===k).length;
    while(have<n){tk.push({id:++CO.tkN,k,d:false});have++}
    while(have>n){let i=tk.findIndex(x=>x.k===k&&x.d);if(i<0)i=tk.findIndex(x=>x.k===k);tk.splice(i,1);have--}
    if(n)pv[k]=n;else delete pv[k]});
  const left=tk.filter(x=>!x.d).length;
  let body;
  if(me==='k')body=tk.length?tk.map(x=>`<div class="cool-r cotk${x.d?' km-all':''}"><i>#${x.id}</i><span>${esc(CO_FOOD[x.k].n)}${CO_FOOD[x.k].fz?`<i style="opacity:.7;font-size:12px;min-width:0">（拉麵＋${esc(CO_FOOD[CO_FOOD[x.k].fz[1]].n)}）</i>`:''}</span><button class="cokm${x.d?' on':''}" data-co="km:${x.id}">${x.d?'✓ 已做':'☐ 未做'}</button></div>`).join(''):'<div class="cool-e">外場點的菜會照順序列在這裡</div>';
  else body=ks.length?ks.map(k=>`<div class="cool-r"><button class="cob" data-co="o-:${k}">−</button><span><span class="coai">${coIco(k)}</span>${esc(CO_FOOD[k].n)}</span><b>${ol[k]}</b><button class="cob" data-co="o+:${k}">＋</button></div>`).join(''):'<div class="cool-e">按下方「＋菜名」點單，送出會自動劃掉</div>';
  const h=`<div class="cool-h">📋 點單${me==='k'?(tk.length?` 待做 <b>${left}</b>`:''):(tot?` <b>${tot}</b>`:'')}</div>`+body;
  if(b.dataset.h===h)return;const n0=+b.dataset.n||0,grew=me==='k'&&b.dataset.h!=null&&CO.tkN>n0;b.dataset.h=h;b.dataset.n=CO.tkN;b.innerHTML=h;
  if(grew){b.classList.remove('cool-fl');void b.offsetWidth;b.classList.add('cool-fl')}}
function coToast(m){const f=document.getElementById('cofx');if(!f)return;f.textContent=m;f.style.opacity=1;clearTimeout(coToast.t);coToast.t=setTimeout(()=>{f.style.opacity=0},1800)}
function coChatFill(){const b=document.getElementById('cochat');if(!b)return;const me=CL.user?CL.user.uid:'me';
  const h=(CO.bot?CO.bot.msgs:COOP.ev).filter(x=>x.type==='msg').slice(-30).map(x=>`<div class="cpm ${x.from===me?'cx-me':''}"><b>${x.from===me?'我':esc(coopPN())}</b>：${esc(x.txt||'')}</div>`).join('')||'<div class="cpm" style="opacity:.45">訊息會顯示在這裡</div>';
  if(b.innerHTML!==h){b.innerHTML=h;b.scrollTop=b.scrollHeight}}

/* ---------- drawing ---------- */
const coTag=st=>st==='raw'?'生':st==='done'?'熟':st==='burnt'?'焦':'';
function coPath(k,st){if(k==='beer')return 'img/art-beermug-1.webp';if(k==='sake')return 'img/art-sake-1.webp';const f=CO_FOOD[k];return `img/art-${f.art}-${st==='raw'?'raw':st==='burnt'?'burnt':'done'}-1.webp`}
/* skewers: h is the length (flat = lying sideways like on the grill); karaage: h is the width; drinks: h is the height */
function coImg(k,st,h,flat){const f=CO_FOOD[k];
  if(f&&f.sk){const t=Math.max(4,Math.round(h*.27));
    if(flat)return `<span class="cosk" style="width:${h}px;height:${t}px"><img src="${coPath(k,st)}" draggable="false" style="width:${t}px;height:${h}px"></span>`;
    return `<img class="coim" src="${coPath(k,st)}" draggable="false" style="height:${h}px;width:${t}px">`}
  if(f)return `<img class="coim" src="${coPath(k,st)}" draggable="false" style="width:${h}px;height:auto">`;
  return `<img class="coim" src="${coPath(k,st)}" draggable="false" style="height:${h}px;width:auto">`}
const coSz=k=>CO_FOOD[k]?(CO_FOOD[k].sk?58:42):38;
function coBar(pct,red){return `<u><b class="${red?'cx-red':''}" style="width:${Math.round(Math.max(0,Math.min(100,pct))/4)*4}%"></b></u>`}
function sourG(){return `<path d="M24 14h36l-4 66q-.4 8-8 8H36q-7.6 0-8-8z" fill="#fffbd0" fill-opacity=".9" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M27.5 34h29l-2.3 46q-.3 6-6 6H35.8q-5.7 0-6-6z" fill="#f2e04a" opacity=".92"/><rect x="32" y="44" width="12" height="12" rx="2" fill="#fff" opacity=".75" transform="rotate(-12 38 50)"/><rect x="42" y="60" width="11" height="11" rx="2" fill="#fff" opacity=".65" transform="rotate(14 47 65)"/><circle cx="60" cy="20" r="13" fill="#f6d838" stroke="${O}" stroke-width="3.5"/><circle cx="60" cy="20" r="8" fill="#fff6a0"/><path d="M60 12v16M52 20h16M54.3 14.3l11.4 11.4M65.7 14.3L54.3 25.7" stroke="#e8c020" stroke-width="1.8"/>`}
function cxAny(k,st){if(CO_FOOD[k])return cxIcon(k,st==='raw'?'raw':st==='burnt'?'burnt':'done');if(k==='sake')return sv(coYa()?sourG():sakeG());let af=ARTFOOD,b;try{ARTFOOD=false;b=sv(beerG(1))}finally{ARTFOOD=af}return b}
function cxI(k,st,px){return `<span class="cxfi" style="width:${px||48}px;height:${px||48}px">${cxAny(k,st)}</span>`}
function coHand(it){return it?`<button class="cob cx-hand cx-hold" data-co="bk">${cxI(it.k,it.s,46)+`<em>${coFoodOf(it.k).n}${coTag(it.s)?'·'+coTag(it.s):''}</em><em class="cxback">↩ 點這裡放回</em>`}</button>`:`<div class="cob cx-hand"><span class="coi" style="opacity:.3;font-size:22px">✋</span><em>空手</em></div>`}
function coPct(sl,now){const f=CO_FOOD[sl.k],st=coSlot(sl,now),d=now-sl.t;return{st,pct:st==='raw'?d/f.cook*100:st==='done'?100-(d-f.cook)/f.burn*100:0}}
const CXK={neg:'negima',tsu:'tsukune',kara:'karaage'};
function cxSk(k,st){return (typeof _skewerV==='function'?_skewerV:skewerV)(k,st)}
function cxKa(st,dx,dy){return (typeof _karaagePieces==='function'?_karaagePieces:karaagePieces)(st,dx||0,dy||0)}
function cxIcon(k,st){st=st||'done';const g=CXK[k];{const fs=CO_FOOD[k];if(fs&&fs.su)return sv(st==='done'?suG(fs.ik):coSuPiece(k,st))}if(!g){const fo=CO_FOOD[k]||{};if(fo.rm)return sv(fo.rm==='plain'&&st!=='done'?coNoodle(st):coRamenG(fo.rm,st));if(k==='gyo')return st==='done'?sv(plateG()+gyozaPieces('done')):sv(gyozaPieces(st));const ik=fo.ik;if(!ik)return '';if(st==='done'){const ni=newIcon(ik);return ni?sv(ni):icon(ik)}return sv(coPiece(ik,st))}
  if(g==='karaage')return st==='done'?sv(`<ellipse cx="50" cy="66" rx="44" ry="22" fill="#f3efe6" stroke="${O}" stroke-width="4"/><path d="M16 62q10-18 32-12q-10 10-32 12z" fill="#8fcf5a" stroke="${O}" stroke-width="2"/>${cxKa('done',0,-4)}<path d="M72 64a12 12 0 0 1 16 10z" fill="#ffe14a" stroke="${O}" stroke-width="3"/>`):sv(cxKa(st,0,-4),'14 20 72 60');
  return sv(`<g transform="translate(40 50) rotate(40) translate(-14 -52) scale(.7)">${cxSk(g,st)}</g><g transform="translate(62 52) rotate(40) translate(-14 -52) scale(.7)">${cxSk(g,st)}</g>`)}
function cxFlip(g,q,now){if(g.f)return q.st==='burnt'?'':'<i class="cxok">✨</i>';const f=CO_FOOD[g.k];return q.st==='raw'&&now-g.t>=f.cook*CO_FLIP0?`<b class="cxflip">${CO_FLIPW[f.st]}</b>`:''}
const cxFC=(g,q,now)=>!g.f&&q.st==='raw'&&now-g.t>=CO_FOOD[g.k].cook*CO_FLIP0?' cx-fl':'';
function cxBar(q){if(q.st==='burnt')return `<span class="cxburn">焦了</span>`;return `<i class="cxbar"><i style="width:${Math.round(Math.max(0,Math.min(100,q.pct))/4)*4}%;background:${q.st==='raw'?'#ffc65a':q.pct>40?'#5fb33a':'#e0412c'}"></i></i>`}
function cxBox(r,cmd,inner,lab,extra){return `<button class="cxs" data-co="${cmd}" style="left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px">${inner}${lab?`<span class="cxl">${lab}</span>`:''}${extra||''}</button>`}
function cxSkel(L,pg){const wh=isPhone()?64:54,w=[L.warm[0],L.warm[1],L.warm[2],wh],tw=w[2];pg=pg||1;
  let g=`<rect x="2" y="8" width="246" height="166" rx="12" fill="#2a2a2e" stroke="${O}" stroke-width="4"/><rect x="10" y="16" width="230" height="150" rx="6" fill="#3a1206"/>`;
  for(let i=0;i<30;i++)g+=`<ellipse cx="${18+(i*37)%216}" cy="${26+(i*53)%134}" rx="10" ry="7" fill="${i%3?'#1a0a04':'#ff6a1a'}" opacity="${i%3?1:.8}"/>`;
  g+=`<rect x="10" y="16" width="230" height="150" fill="#ff5a10" opacity=".18"/>`;for(let i=0;i<9;i++)g+=`<path d="M10 ${26+i*17}h230" stroke="#8a9098" stroke-width="2.5"/>`;
  const basket=`<rect x="3" y="8" width="30" height="72" rx="4" fill="none" stroke="#5a5f66" stroke-width="3"/><path d="M3 30h30M3 52h30M13 8v72M23 8v72" stroke="#5a5f66" stroke-width="1.5"/>`;
  return `<div class="cxk" style="width:${L.W}px;height:${L.H}px">`
   +cxBox(w,'wm',sv(`<rect x="2" y="6" width="${tw-4}" height="${wh-8}" rx="10" fill="#d7dce2" stroke="${O}" stroke-width="3"/><rect x="8" y="12" width="${tw-16}" height="${wh-20}" rx="6" fill="#ffd9a0" opacity=".55"/><path d="M8 ${wh-10}h${tw-16}" stroke="#ff8a3a" stroke-width="3" opacity=".6"/>`,`0 0 ${tw} ${wh}`),'',`<span class="cxpart" id="cxp-wm"></span>`)
   +(pg===1?(''
   +`<div class="cxs" style="left:${L.grill[0]}px;top:${L.grill[1]}px;width:250px;height:182px;cursor:default">${sv(g,'0 0 250 182')}<div class="cxpart" id="cxp-gr"></div><span class="cxl">燒烤台</span></div>`
   +cxRawSk('neg',L.rawN)+cxRawSk('tsu',L.rawT)
   +`<div class="cxs" style="left:${L.fry[0]}px;top:${L.fry[1]}px;width:136px;height:122px;cursor:default">${sv(`<rect x="2" y="8" width="132" height="110" rx="10" fill="#c9ced4" stroke="${O}" stroke-width="4"/><rect x="10" y="18" width="116" height="90" rx="6" fill="#e0a43a" stroke="${O}" stroke-width="3"/><rect x="10" y="18" width="116" height="10" fill="#ffd270" opacity=".6"/>`+[0,1,2].map(i=>`<g transform="translate(${12+i*38} 20)"><svg width="36" height="86" viewBox="0 0 36 86">${basket}</svg></g>`).join(''),'0 0 136 122')}<div class="cxpart" id="cxp-fr"></div><span class="cxl">油鍋</span></div>`
   +cxRawC(L.rawC)
   ):cxMid(L,pg))
   +`<div class="cxs cxtabs" style="left:${L.tab[0]}px;top:${L.tab[1]}px;width:${L.tab[2]}px;height:${L.tab[3]}px;cursor:default"><div class="cxpart" id="cxp-tb"></div></div>`
   +`<button class="cxhand" data-co="bk" style="left:${L.hand[0]}px;top:${L.hand[1]}px;width:${L.hand[2]}px;height:${L.hand[3]}px"><div class="cxhp" id="cxp-hd"></div><span class="cxl">手上</span></button>`
   +cxBox(L.sake,'sk',sv(`<rect x="4" y="44" width="76" height="40" rx="6" fill="#8a5a34" stroke="${O}" stroke-width="3"/><g transform="translate(4 -2) scale(.78)">${coYa()?sourG():sakeG()}</g>`,'0 0 84 90'),'',`<span class="cxl" id="cxp-sk">送${coDr()}</span>`)
   +cxTrash(L.trash)
   +`<div class="cxhint" style="left:${L.hint[0]}px;top:${L.hint[1]}px;width:${L.hint[2]}px">${coV(CO.S)==='su'?(L.hint[2]<200?'點材料開始捏，跳出<b>捏緊</b>就點一下，好了<b>點兩下</b>進保溫台。壽司不會焦！':'點材料放上台子開始捏，跳出<b>捏緊／捲緊／炙燒</b>就點一下（做得快、客人多給小費），好了<b>點兩下</b>進保溫台。壽司不會焦！<span style="white-space:nowrap">右上 <b>'+coVen(CO.S).pgs.map((n,i)=>i+1).join(' ')+'</b> 換台子！</span>'):L.hint[2]<200?'生食下鍋，跳出<b>翻面</b>就點一下，熟了<b>點兩下</b>進保溫台。':'點生食下鍋，跳出<b>翻面／攪拌</b>就點一下（熟得快、客人多給小費），熟了<b>點兩下</b>進保溫台。<span style="white-space:nowrap">右上 <b>'+coVen(CO.S).pgs.map((n,i)=>i+1).join(' ')+'</b> 換廚房！</span>'}</div></div>`}
/* 二號、三號廚房：大台 2×2 四格（鐵板／章魚燒盤），小鍋 3 格（天婦羅鍋／烤網），生料盒 */
const coPiece=(ik,st)=>ik==='yakionigiri'&&st==='raw'?onigArt('raw',0):pieceArt(ik,st);
/* 麵攤：鍋裡的麵（濾網）、碗裝拉麵（含融合配料）、煎餃 */
const coNoodleKind=k=>k==='ram'?'ramen':k==='miso'||k==='dandan'?k:null;
function coNoodle(st){return ndArt(st==='raw'?'raw':'bowl','ramen',st)}
function coRamenG(rm,st){if(st==='raw')return coNoodle('raw');if(st==='burnt')return coNoodle('burnt');let s=ramenG({men:1,top:rm==='plain'?'chashu':''});
  if(rm==='kara')s+=`<g transform="translate(8 6) scale(.62)">${karaagePieces('done',0,0)}</g>`;
  else if(rm==='ebi')s+=`<g transform="translate(24 6) scale(.56) rotate(-12 50 50)">${pieceArt('ebiten','done')}</g><g transform="translate(6 14) scale(.5) rotate(10 50 50)">${pieceArt('ebiten','done')}</g>`;
  else if(rm==='buta')s+=`<g transform="translate(10 8) scale(.58)">${pieceArt('buta','done')}</g>`;
  if(rm!=='plain')s+=`<circle cx="80" cy="18" r="11" fill="#ff7a3a" stroke="${O}" stroke-width="2"/><text x="80" y="23" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">融</text>`;
  if(st==='burnt')s+=`<ellipse cx="50" cy="47" rx="40" ry="10" fill="#3a2414" opacity=".85"/><path d="M28 40q4-8 8 0M52 36q4-8 8 0" stroke="#777" stroke-width="2" fill="none"/>`;
  return s}
/* 壽司：還在捏的時候只看得到飯（壽司卷、手卷是攤開的海苔；炙燒是還沒炙的握壽司），好了才是成品 */
function coSuPiece(k,st){const f=CO_FOOD[k];if(st!=='raw')return suG(f.ik);if(f.ik0)return suG(f.ik0);if(f.st==='n'||f.st==='h')return suNoriSheet();if(f.st==='w'||f.st==='u')return suGunkanBase();return riceG()}
function coPieceK(k,st){const f=CO_FOOD[k],nk=coNoodleKind(k);if(nk)return ndBig(ndArt('pot',nk,st));if(f.su)return coSuPiece(k,st);if(f.rm)return f.rm==='plain'?coNoodle(st):coRamenG(f.rm,st);if(k==='gyo')return `<g transform="translate(0 -12)">${gyozaPieces(st)}</g>`;return coPiece(f.ik,st)}
/* 店裡顯示用的圖示（對話框、點單、按鈕） */
function coIco(k){const f=CO_FOOD[k];if(f&&f.rm)return sv(coRamenG(f.rm,'done'));return icon(CF_IK[k])}
function cxRawP(k,r){const f=CO_FOOD[k];const _h=cxBox(r,'raw:'+k,sv(`<rect x="4" y="12" width="92" height="76" rx="9" fill="${f.su?'#e8cf9c':'#c9ced4'}" stroke="${O}" stroke-width="3"/><g transform="translate(16 16) scale(.68)">${f.su?suG(f.ik):coNoodleKind(k)?ndBig(ndArt('raw',coNoodleKind(k),'raw')):coPieceK(k,'raw')}</g>`,'0 0 100 100'),f.raw);return (typeof CO!=='undefined'&&CO.S&&!coOK(CO.S,k))?_h.replace('style="','style="opacity:.4;filter:grayscale(.8);'):_h}
function cxMid(L,pg){const B=CO_PG[pg][0],F=CO_PG[pg][1];let g;
  if(B==='s'||B==='n'||B==='a'){const dk=B==='a';g=`<rect x="2" y="8" width="246" height="166" rx="12" fill="${dk?'#2a2a2e':'#8a5a34'}" stroke="${O}" stroke-width="4"/><rect x="10" y="16" width="230" height="150" rx="6" fill="${dk?'#4a4e55':B==='n'?'#c9d98a':'#f0d9a8'}"/>`+(B==='n'?Array.from({length:23},(_,i)=>`<path d="M${14+i*10} 16v150" stroke="#9fb05a" stroke-width="2.5"/>`).join(''):[30,58,96,128,150].map(y=>`<path d="M10 ${y}q60 ${dk?0:-6} 115 0t115 0" stroke="${dk?'#3a3e44':'#d9b878'}" stroke-width="2" fill="none"/>`).join(''))+`<path d="M125 16v150M10 91h230" stroke="${dk?'#2a2e34':'#b8935a'}" stroke-width="3"/>`+(dk?`<path d="M222 26q8 10 0 18q-10-8 0-18z" fill="#ff8a2a" stroke="${O}" stroke-width="2"/>`:'')}
  else if(B==='r'){g=`<rect x="2" y="8" width="246" height="166" rx="12" fill="#2a2a2e" stroke="${O}" stroke-width="4"/><rect x="10" y="16" width="230" height="150" rx="10" fill="#8a96a0"/><rect x="16" y="22" width="218" height="138" rx="8" fill="#cfe0e8" opacity=".7"/>`+[[40,40],[180,50],[90,130],[200,140],[130,80],[60,95]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#fff" opacity=".6"/>`).join('')+`<path d="M125 16v150M10 91h230" stroke="#5a646c" stroke-width="3"/>`}
  else if(B==='t'){g=`<rect x="2" y="8" width="246" height="166" rx="12" fill="#2a2a2e" stroke="${O}" stroke-width="4"/><rect x="10" y="16" width="230" height="150" rx="6" fill="#6b7078"/><rect x="10" y="16" width="230" height="22" fill="#fff" opacity=".1"/><path d="M125 16v150M10 91h230" stroke="#4a4e55" stroke-width="3"/>`+[[30,40],[170,60],[60,120],[200,140]].map(([x,y])=>`<path d="M${x} ${y}l18-6" stroke="#fff" stroke-width="2" opacity=".25" stroke-linecap="round"/>`).join('')}
  else{g=`<rect x="2" y="8" width="246" height="166" rx="12" fill="#2a2a2e" stroke="${O}" stroke-width="4"/><rect x="10" y="16" width="230" height="150" rx="6" fill="#3b3430"/>`;
    for(let r=0;r<2;r++)for(let j=0;j<2;j++)for(const [dx,dy] of [[-18,-17],[18,-17],[-18,17],[18,17]])g+=`<circle cx="${67+j*115+dx}" cy="${53+r*75+dy}" r="16" fill="#1d1916" stroke="#5a504a" stroke-width="2"/>`}
  let f;if(F==='w'||F==='h'||F==='u')f=`<rect x="2" y="8" width="132" height="110" rx="10" fill="#6e4424" stroke="${O}" stroke-width="4"/><rect x="10" y="18" width="116" height="90" rx="6" fill="${F==='u'?'#e8d2a8':'#f0d9a8'}"/>`+[0,1,2].map(i=>`<rect x="${15+i*38}" y="26" width="30" height="76" rx="5" fill="none" stroke="#c9a46a" stroke-width="2.5"/>`).join('');
  else if(F==='z')f=`<rect x="2" y="8" width="132" height="110" rx="10" fill="#2a2a2e" stroke="${O}" stroke-width="4"/><ellipse cx="68" cy="63" rx="60" ry="48" fill="#1d1d20" stroke="#555" stroke-width="4"/><ellipse cx="68" cy="63" rx="52" ry="40" fill="#33302c"/><path d="M10 63h-6" stroke="#8a6a44" stroke-width="8" stroke-linecap="round"/>`;
  else if(F==='p')f=`<rect x="2" y="8" width="132" height="110" rx="10" fill="#c9ced4" stroke="${O}" stroke-width="4"/><rect x="10" y="18" width="116" height="90" rx="6" fill="#d9962e" stroke="${O}" stroke-width="3"/><rect x="10" y="18" width="116" height="10" fill="#ffe08a" opacity=".55"/>`+[0,1,2].map(i=>`<rect x="${15+i*38}" y="28" width="30" height="72" rx="4" fill="none" stroke="#5a5f66" stroke-width="3"/>`).join('');
  else{f=`<rect x="2" y="8" width="132" height="110" rx="10" fill="#2a2a2e" stroke="${O}" stroke-width="4"/><rect x="10" y="18" width="116" height="90" rx="6" fill="#3a1206"/>`;for(let i=0;i<14;i++)f+=`<ellipse cx="${18+(i*29)%104}" cy="${28+(i*41)%74}" rx="8" ry="6" fill="${i%3?'#1a0a04':'#ff6a1a'}" opacity=".85"/>`;f+=`<rect x="10" y="18" width="116" height="90" fill="#ff5a10" opacity=".16"/>`;for(let i=0;i<6;i++)f+=`<path d="M10 ${28+i*15}h116" stroke="#8a9098" stroke-width="2.5"/>`;for(let i=0;i<5;i++)f+=`<path d="M${22+i*24} 18v90" stroke="#8a9098" stroke-width="1.5"/>`}
  const rc=L.rawC,hw=(rc[2]-6)/2,R4=(a,b,c,d)=>cxRawP(a,L.rawN)+cxRawP(b,L.rawT)+cxRawP(c,[rc[0],rc[1],hw,rc[3]])+cxRawP(d,[rc[0]+hw+6,rc[1],hw,rc[3]]),raws=pg===5?R4('sal','tun','tam','iku'):pg===6?R4('kap','tek','stm','ttm'):pg===7?R4('asal','atun','negi','uni'):pg===2?cxRawP('buta',L.rawN)+cxRawP('ika',L.rawT)+cxRawP('ebi',[rc[0],rc[1],hw,rc[3]])+cxRawP('kaki',[rc[0]+hw+6,rc[1],hw,rc[3]]):pg===4?cxRawP('ram',L.rawN)+cxRawP('gyo',L.rawT)+cxRawP('miso',[rc[0],rc[1],hw,rc[3]])+cxRawP('dandan',[rc[0]+hw+6,rc[1],hw,rc[3]]):cxRawP('tako',L.rawN)+cxRawP('onig',L.rawT);
  return `<div class="cxs" style="left:${L.grill[0]}px;top:${L.grill[1]}px;width:250px;height:182px;cursor:default">${sv(g,'0 0 250 182')}<div class="cxpart" id="cxp-gr"></div><span class="cxl">${CO_ST[B].n}</span></div>`
   +`<div class="cxs" style="left:${L.fry[0]}px;top:${L.fry[1]}px;width:136px;height:122px;cursor:default">${sv(f,'0 0 136 122')}<div class="cxpart" id="cxp-fr"></div><span class="cxl">${CO_ST[F].n}</span></div>`+raws}
function cxBig(S,now,st){let o='';coArr(S,st).forEach((g,i)=>{const j=i%2,r=i>>1,pos=`left:${11+j*115}px;top:${17+r*75}px;width:113px;height:73px`;
    if(!g){o+=`<button class="cxs cxslot" data-co="e${st}:${i}" style="${pos}"></button>`;return}const q=coPct(g,now);
    o+=`<button class="cxs cxslot${q.st==='done'?' cx-ok':''}${cxFC(g,q,now)}" data-co="k${st}:${i}" style="${pos}">${sv(`<g transform="translate(${st==='y'?20:22} ${st==='y'?-1:2}) scale(${st==='y'?.74:.7})">${coPieceK(g.k,q.st)}</g>`,'0 0 113 73')}${cxBar(q)}${cxFlip(g,q,now)}</button>`});return o}
function cxSmall(S,now,st){let o='';coArr(S,st).forEach((g,i)=>{const pos=`left:${12+i*38}px;top:20px;width:36px;height:86px`;
    if(!g){o+=`<button class="cxs cxslot" data-co="e${st}:${i}" style="${pos}"></button>`;return}const q=coPct(g,now);
    let inner=`<g transform="translate(0 6) scale(.36)">${coPieceK(g.k,q.st)}</g><g transform="translate(0 42) scale(.36)">${coPieceK(g.k,q.st)}</g>`;
    if(q.st==='raw'&&st==='p')inner+=[0,1,2].map(k=>`<circle cx="${8+k*10}" cy="${[70,48,28][k]}" r="2.5" fill="#fff8d0" opacity=".85"/>`).join('');
    o+=`<button class="cxs cxslot${q.st==='done'?' cx-ok':''}${cxFC(g,q,now)}" data-co="k${st}:${i}" style="${pos}">${sv(inner,'0 0 36 86')}${cxBar(q)}${cxFlip(g,q,now)}</button>`});return o}
/* 1 2 3 4 換廚房；別間有菜熟了亮黃點，快焦或焦了亮紅點 */
function cxTabsHtml(S,now,pg){return coVen(S).pgs.map((n,ix)=>{let lv=0;CO_PG[n].forEach(st=>coArr(S,st).forEach(g=>{if(!g)return;const q=coPct(g,now);if(q.st==='burnt'||(q.st==='done'&&q.pct<35))lv=2;else if(q.st==='done'&&lv<1)lv=1}));
  return `<button class="cxs cxtab${n===pg?' on':''}" data-co="pg:${n}"${coPgOK(S,n)?'':' style="opacity:.45"'}>${coPgOK(S,n)?ix+1:'🔒<small style="white-space:nowrap">'+coKfmt(coVen(S).un[coVen(S).ps[n]].d)+'</small>'}${lv&&n!==pg?`<i class="${lv>1?'hot':''}"></i>`:''}</button>`}).join('')}
function cxRawSk(k,r){const g=CXK[k];return cxBox(r,'raw:'+k,sv(`<rect x="4" y="10" width="64" height="72" rx="8" fill="#c9ced4" stroke="${O}" stroke-width="3"/>${[0,1,2].map(i=>`<g transform="translate(${8+i*19} 13) scale(.48 .45)">${cxSk(g,'raw')}</g>`).join('')}`,'0 0 72 90'),CO_FOOD[k].n)}
function cxRawC(r){return cxBox(r,'raw:kara',sv(`<path d="M10 10h116q-4 40-58 40q-54 0-58-40z" fill="#c9ced4" stroke="${O}" stroke-width="3"/><g transform="translate(10 -28)">${cxKa('raw',8,0)}</g><g transform="translate(44 -30)">${cxKa('raw',8,0)}</g>`,'0 0 136 58'),'生雞肉（唐揚）')}
function cxTrash(r){return cxBox(r,'tr',sv(`<rect x="4" y="6" width="120" height="40" rx="10" fill="#5a5f66" stroke="${O}" stroke-width="3"/><path d="M48 16h32M58 16v-4h12v4M52 16l3 24h18l3-24" fill="#8a9098" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`,'0 0 128 52'),'丟掉手上的')}
function cxParts(S,now,L,pg){pg=pg||1;const tw=L.warm[2],n=CO_WARM,sw=(tw-8)/n,wh=isPhone()?64:54,ic=Math.min(wh===64?62:54,sw-6),gw=57;
  let wm='';S.wm.forEach((w,i)=>{if(w)wm+=`<span class="cxwi" style="left:${4+i*sw+(sw-ic)/2}px;top:${(wh-ic)/2-(wh===64?5:2)}px;width:${ic}px;height:${ic}px">${cxIcon(w.k)}${w.f?'<i class="cxok">✨</i>':''}</span>`});
  wm+=`<span class="cxl">保溫台 ${S.wm.filter(Boolean).length}/${n}　點這裡放進去</span>`;
  let gr='';S.gr.forEach((g,i)=>{if(!g){gr+=`<button class="cxs cxslot" data-co="eg:${i}" style="left:${11+i*gw}px;top:14px;width:${gw-2}px;height:154px"></button>`;return}const q=coPct(g,now);gr+=`<button class="cxs cxslot${q.st==='done'?' cx-ok':''}${cxFC(g,q,now)}" data-co="kg:${i}" style="left:${11+i*gw}px;top:14px;width:${gw-2}px;height:154px">${sv(cxSk(CXK[g.k],q.st),'0 0 40 150')}${cxBar(q)}${cxFlip(g,q,now)}</button>`});
  let fr='';S.fr.forEach((f,i)=>{if(!f){fr+=`<button class="cxs cxslot" data-co="ef:${i}" style="left:${12+i*38}px;top:20px;width:36px;height:86px"></button>`;return}const q=coPct(f,now);let inner=`<g transform="translate(-13 2) scale(.6)">${cxKa(q.st)}</g><g transform="translate(-13 30) scale(.6)">${cxKa(q.st)}</g>`;
    if(q.st==='raw')inner+=[0,1,2].map(k=>`<circle cx="${8+k*10}" cy="${[66,44,24][k]}" r="2.5" fill="#fff8d0" opacity=".85"/>`).join('');
    fr+=`<button class="cxs cxslot${q.st==='done'?' cx-ok':''}${cxFC(f,q,now)}" data-co="kf:${i}" style="left:${12+i*38}px;top:20px;width:36px;height:86px">${sv(inner,'0 0 36 86')}${cxBar(q)}${cxFlip(f,q,now)}</button>`});
  if(pg!==1){gr=cxBig(S,now,CO_PG[pg][0]);fr=cxSmall(S,now,CO_PG[pg][1])}const tb=cxTabsHtml(S,now,pg);
  const h=S.hd.k,hd=h?cxIcon(h.k,h.s==='raw'?'raw':h.s==='burnt'?'burnt':'done')+`<b>${CO_FOOD[h.k].n}${coTag(h.s)?'·'+coTag(h.s):''}${h.f&&h.s==='done'?' ✨':''}</b>`:`<span style="font-size:24px;opacity:.35">✋</span><b style="opacity:.5">空手</b>`;
  const cd=Math.max(0,Math.ceil((CO_SAKE_CD-(now-S.skc))/1000));
  return {wm,gr,fr,tb,hd,sk:'送'+coDr()+(cd>0&&S.skc?`（${cd}s）`:'')}}
const CX_LAY={L:{W:784,H:268,warm:[150,4,480,54],grill:[104,70],rawN:[366,70,82,86],rawT:[366,166,82,86],fry:[458,70],rawC:[454,200,144,56],tab:[608,70,170,40],hand:[608,118,170,68],sake:[8,72,88,92],trash:[608,196,170,58],hint:[6,170,96]},
  M:{W:640,H:362,warm:[8,4,624,54],grill:[8,70],rawN:[266,70,82,86],rawT:[266,166,82,86],fry:[358,70],rawC:[354,200,144,56],tab:[504,70,128,40],hand:[504,118,128,68],sake:[8,256,88,92],trash:[504,196,128,58],hint:[108,290,520]},
  P:{W:400,H:560,warm:[8,4,384,54],grill:[8,80],rawN:[272,78,120,92],rawT:[272,180,120,92],fry:[8,290],rawC:[150,292,140,62],tab:[150,372,242,40],hand:[150,418,242,60],sake:[300,282,92,84],trash:[8,430,136,56],hint:[8,496,384]}};
/* 依畫面比例挑放得最大的廚房版型（寬螢幕用 L、一般橫向用 M、直向用 P），下方不會空一大塊 */
function cxPickLay(mn){const aw=mn.clientWidth-16,ah=mn.clientHeight-12;if(!(aw>0&&ah>0))return 'L';let best='L',bz=0;for(const k of ['L','M','P']){const L=CX_LAY[k],z=Math.min(aw/(L.W+6),ah/(L.H+6));if(z>bz*1.04){bz=z;best=k}}return best}
function coKitchenPaint(mn,S,now){const lay=cxPickLay(mn),L=CX_LAY[lay],pg=coPgPick(S);
  if(CO.kLay!==lay||CO.kPg!==pg||CO.kStg!==(S.stg||0)||CO.kV!==coV(S)||CO.lastHtml!=='#k'||!mn.querySelector('.cxk')){mn.innerHTML='<div class="cofit">'+cxSkel(L,pg)+'</div>';CO.kLay=lay;CO.kPg=pg;CO.kStg=S.stg||0;CO.kV=coV(S);CO.kParts={};CO.lastHtml='#k'}
  const p=cxParts(S,now,L,pg);for(const id in p)if(CO.kParts[id]!==p[id]){CO.kParts[id]=p[id];const el=document.getElementById('cxp-'+id);if(el)coPatch(el,p[id])}}
/* 外場：跟單人模式一樣的店內櫃台畫面（客人坐在櫃台後、頭上冒對話框點餐），下方是保溫台、飲料、手上、丟掉 */
const CF_LAY={L:{W:784,H:448,sh:304,cy:252,sw:150,st:92,bt:[8,8,8,8],bs:1,wm:[8,316,478,92],beer:[496,316,84,92],sake:[588,316,84,92],hand:[680,316,96,64],trash:[680,386,96,38],hint:[8,418,770]},
  P:{W:400,H:616,sh:330,cy:270,sw:112,st:150,bt:[6,64,6,64],bs:.66,wm:[8,342,384,96],beer:[8,448,88,96],sake:[104,448,88,96],hand:[200,448,104,96],trash:[312,448,80,96],hint:[8,556,384]}};
/* 手機橫向（S）：高度是瓶頸，所以把場景拉寬到 900，用掉兩側空白，每個座位變寬，點單圖示可以放大 */
CF_LAY.S=Object.assign({},CF_LAY.L,{W:900,H:430,hint:null,wm:[8,316,560,92],beer:[578,316,96,92],sake:[684,316,96,92],hand:[790,316,102,64],trash:[790,386,102,38]});
CF_LAY.L.oi=50;CF_LAY.S.oi=60;CF_LAY.P.oi=40;
const CF_MENU=['啤酒','清酒'].concat(Object.values(CO_FOOD).filter(f=>!f.su).map(f=>f.n));
const CF_MENU_YA=['啤酒','檸檬沙瓦'].concat(CO_UNLOCK_YA.reduce((a,u)=>a.concat(u.k),[]).map(k=>CO_FOOD[k].n));
const CF_MENU_SU=['啤酒','清酒'].concat(CO_UNLOCK_SU.reduce((a,u)=>a.concat(u.k),[]).map(k=>CO_FOOD[k].n));
const CF_IK=Object.assign({beer:'beer',sake:'sake'},...Object.entries(CO_FOOD).map(([k,f])=>({[k]:f.ik})));
Object.defineProperty(CF_IK,'sake',{get(){return coYa()?'lsour':'sake'},enumerable:true}); /* 拉麵屋台的第二種飲料是檸檬沙瓦：客人點餐泡泡、菜色圖示都要跟著換，不能畫清酒 */
function cfTag(x,y,w,t){const ch=[...t],fs=Math.min(20,Math.floor(52/Math.max(2,ch.length)));
  return `<rect x="${x}" y="${y}" width="${w}" height="66" rx="2" fill="#fbf3e0" stroke="#3a2318" stroke-width="2"/><rect x="${x}" y="${y}" width="${w}" height="5" fill="#b8372a"/>`+ch.map((c,i)=>`<text x="${x+w/2}" y="${y+8+fs+i*(fs+1)}" font-size="${fs}" font-weight="900" text-anchor="middle" fill="#3a2318">${c}</text>`).join('')}
function cfLant(x,y,t){return `<path d="M${x} ${y-14}v10" stroke="#3a2318" stroke-width="3"/><rect x="${x-14}" y="${y-6}" width="28" height="8" rx="2" fill="#2a1a10"/><ellipse cx="${x}" cy="${y+34}" rx="26" ry="36" fill="#d6402c" stroke="#3a2318" stroke-width="3"/><path d="M${x-24} ${y+20}h48M${x-26} ${y+34}h52M${x-24} ${y+48}h48" stroke="#9a2a1c" stroke-width="2" opacity=".6"/><rect x="${x-14}" y="${y+66}" width="28" height="8" rx="2" fill="#2a1a10"/>${[...t].map((c,i)=>`<text x="${x}" y="${y+30+i*22}" font-size="20" font-weight="900" text-anchor="middle" fill="#fff">${c}</text>`).join('')}`}
function cfBg(L,S){const ya=coV(S)==='ya',su=coV(S)==='su',MEN=ya?CF_MENU_YA:su?CF_MENU_SU:CF_MENU,W=L.W,H=L.sh,P=W<500;let s=`<defs><linearGradient id="cfw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ya?'#34406e':su?'#3a7a96':'#7a4424'}"/><stop offset="1" stop-color="${ya?'#1e2747':su?'#1f4f66':'#55301a'}"/></linearGradient><radialGradient id="cfg" cx=".5" cy=".35" r=".6"><stop offset="0" stop-color="#ffd58a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#cfw)"/>`;
  for(let x=0;x<W;x+=46)s+=`<path d="M${x} 0v${H}" stroke="${ya?'#121a33':su?'#163a4c':'#3d2010'}" stroke-width="2" opacity=".45"/>`;
  /* shoji window behind the customers */
  const sx=P?70:200,sw=P?260:384,sy=P?84:86,shh=P?150:146;
  s+=`<rect x="${sx}" y="${sy}" width="${sw}" height="${shh}" fill="#fbecc8" stroke="#3a2318" stroke-width="5"/>`;
  for(let x=sx+sw/6;x<sx+sw-2;x+=sw/6)s+=`<path d="M${x} ${sy}v${shh}" stroke="#8a5a34" stroke-width="3"/>`;
  for(let y=sy+shh/4;y<sy+shh-2;y+=shh/4)s+=`<path d="M${sx} ${y}h${sw}" stroke="#8a5a34" stroke-width="3"/>`;
  s+=`<rect width="${W}" height="${H}" fill="url(#cfg)"/>`;
  /* noren */
  const nw=P?58:76;s+=`<rect x="0" y="0" width="${nw+8}" height="10" fill="#3a2318"/>`;for(let i=0;i<3;i++)s+=`<rect x="${4+i*nw/3}" y="8" width="${nw/3-3}" height="${P?62:84}" fill="#b8372a" stroke="#3a2318" stroke-width="2"/>`;
  s+=`<text x="${4+nw/2}" y="${P?52:62}" font-size="${P?26:34}" font-weight="900" text-anchor="middle" fill="#fff">${ya?'麺':su?'鮨':'酒'}</text>`;
  /* menu strip */
  const gap=P?2:4,tx=P?nw+10:nw+24,tw=Math.max(16,Math.min(P?24:34,Math.floor((W-tx-(P?8:236))/MEN.length)-gap));s+=`<rect x="${tx-6}" y="4" width="${MEN.length*(tw+gap)+8}" height="${P?76:76}" fill="#3a2318" rx="3"/>`;
  MEN.forEach((t,i)=>{s+=cfTag(tx+i*(tw+gap),8,tw,t)});
  /* lanterns + bottle shelf */
  if(P){}
  else{s+=cfLant(W-200,20,ya?'拉麵':su?'壽司':'酒')+cfLant(W-120,20,ya?'屋台':su?'海風':'焼鳥');const bx=W-150;s+=`<rect x="${bx-20}" y="150" width="166" height="8" fill="#3a2318"/>`;
    (ya?['#f3efe6','#e8d8b0','#f3efe6','#e8d8b0','#f3efe6','#e8d8b0']:['#2a5a8a','#3a6a3a','#7a2a2a','#2a5a8a','#5a3a1a','#3a6a3a']).forEach((c,i)=>{const x=bx-10+i*26;if(ya){s+=`<path d="M${x-2} 126h22q0 24-11 24q-11 0-11-24z" fill="${c}" stroke="#1a0e06" stroke-width="2"/><path d="M${x-1} 131h20" stroke="#b8372a" stroke-width="3"/>`;return}s+=`<rect x="${x}" y="116" width="16" height="34" rx="4" fill="${c}" stroke="#1a0e06" stroke-width="2"/><rect x="${x+5}" y="104" width="6" height="14" fill="${c}" stroke="#1a0e06" stroke-width="2"/><rect x="${x+3}" y="126" width="10" height="12" fill="#f3e3b4"/>`})}
  return sv(s,`0 0 ${W} ${H}`)}
function cfCounter(L){const W=L.W,y=L.cy,h=L.sh-y;return sv(`<rect x="0" y="0" width="${W}" height="16" fill="#e8b878" stroke="#3a2318" stroke-width="3"/><rect x="0" y="14" width="${W}" height="${h-14}" fill="#9a5a2e"/>${Array.from({length:Math.ceil(W/120)},(_,i)=>`<path d="M${i*120+60} 16v${h-16}" stroke="#6e3c1c" stroke-width="3"/>`).join('')}<rect x="0" y="${h-8}" width="${W}" height="8" fill="#b8372a"/>`,`0 0 ${W} ${h}`)}
function cfDish(k){const ik=CF_IK[k];return `<span class="cfd">${CO_FOOD[k]?coIco(k):ik?icon(ik):''}</span>`}
function cfSeat(c,i,L,now){const n=CO_SEATS,cw=L.W/n,x=i*cw,cx=cw/2,spw=Math.min(L.sw,Math.round(cw*1.02)),spt=L.st+Math.round((L.sw-spw)*1.25),st=`left:${x}px;top:0;width:${cw}px;height:${L.sh}px`;
  const plate=`<span class="cfplate" style="left:${cx-34}px;top:${L.cy-14}px"></span>`;
  if(!c)return `<div class="cff-seat" style="${st}"></div>`;
  if(c.dirty)return `<button class="cxs cff-seat cff-dirty" data-co="cl:${i}" style="${st}"><span class="cfmess" style="left:${cx-42}px;top:${L.cy-30}px">${sv(`<ellipse cx="42" cy="34" rx="38" ry="10" fill="#f3efe6" stroke="#3a2318" stroke-width="3"/><path d="M20 30q10-8 18 0M46 28q8-6 14 2" stroke="#b07a3a" stroke-width="3" fill="none"/><rect x="60" y="6" width="18" height="26" rx="3" fill="#ffffff99" stroke="#3a2318" stroke-width="3"/><path d="M26 18l14 12" stroke="#c9a26a" stroke-width="3"/>`,'0 0 84 46')}</span><b class="cftap" style="top:${L.cy-70}px">🧽 點一下收拾</b></button>`;
  const sp=(typeof MOBSPR!=='undefined'&&MOBSPR['mob'+c.f])||null,pct=Math.max(0,(c.d-now)/c.p*100),mood=c.e?'happy':pct<30?'angry':pct<55?'worry':'ok';
  const fig=sp?`<img class="cff-sp cff-${mood}" src="${sp[mood]||sp.ok}" draggable="false" style="left:${cx-spw/2}px;top:${spt}px;width:${spw}px;${mood==='ok'?`animation-delay:0s,-${(i*.7).toFixed(1)}s`:mood==='happy'?'':`animation-delay:0s,-${(i*.5).toFixed(1)}s`}">`:'';
  const bt=L.bt[i%L.bt.length],bub=c.e?`<div class="bubble cff-bub cff-eat" style="top:${bt}px;--bs:${L.bs}"><span style="font-size:30px;line-height:1">😋</span><b>用餐中</b></div>`
    :`<div class="bubble cff-bub cff-big${pct<30?' cx-hurry':''}" style="top:${bt}px;--bs:${L.bs};--oi:${L.oi||46}px${n>4&&(i===0||i===n-1)?`;--dx:${i?-10:10}px`:''}"><div class="pat"><i class="${pct>50?'':pct>22?'mid':'low'}" style="height:${Math.round(pct/4)*4}%"></i></div>${c.o.map((k,n)=>`<div class="oi${c.s[n]?' done':''}">${CO_FOOD[k]?coIco(k):icon(CF_IK[k])}</div>`).join('')}</div>`;
  const served=c.o.map((k,n)=>c.s[n]?k:null).filter(Boolean),dish=served.length?`<span class="cfon" style="left:${cx}px;top:${L.cy-34}px">${served.map(cfDish).join('')}</span>`:'';
  return `<button class="cxs cff-seat" data-co="sv:${i}" style="${st}">${fig}${bub}${dish}</button>`}
function coFloor(S,now,lay){const L=CF_LAY[lay||'L'],r=(a)=>`left:${a[0]}px;top:${a[1]}px;width:${a[2]}px;height:${a[3]}px`;
  const seats=S.cu.map((c,i)=>cfSeat(c,i,L,now)).join('');
  const w=L.wm,n=CO_WARM,sw=(w[2]-16)/n,holdFood=S.hd.f&&CO_FOOD[S.hd.f.k];
  const wm=S.wm.map((v,j)=>{const s=`left:${8+j*sw}px;width:${sw-4}px`;
    if(!v)return holdFood?`<button class="cxs cfws cf-put" data-co="tb:${j}" style="${s}"><em>放回這裡</em></button>`:`<div class="cfws cf-emp" style="${s}"></div>`;
    return `<button class="cxs cfws cf-has" data-co="tw:${j}" style="${s}">${cxI(v.k,'done',Math.min(56,sw-12))}<em>${CO_FOOD[v.k].n}${v.f?' ✨':''}</em></button>`}).join('');
  const h=S.hd.f,hand=h?`<button class="cxs cfbox cf-hold" data-co="bk" style="${r(L.hand)}">${cxI(h.k,h.s,lay==='P'?44:34)}<em>${coFoodOf(h.k).n}${coTag(h.s)?'·'+coTag(h.s):''}${h.f?' ✨':''}</em><em class="cxback">↩ 點這裡放回</em></button>`
    :`<div class="cfbox cf-empty" style="${r(L.hand)}"><span style="font-size:22px;opacity:.4">✋</span><em>空手</em></div>`;
  return `<div class="cxk cff" style="width:${L.W}px;height:${L.H}px">
   <div class="cff-bg" style="height:${L.sh}px">${cfBg(L,S)}</div>${seats}
   <div class="cff-ctr" style="top:${L.cy}px;height:${L.sh-L.cy}px">${cfCounter(L)}</div>
   <div class="cfwm" style="${r(w)}"><span class="cxl">保溫台 ${S.wm.filter(Boolean).length}/${n}</span>${wm}</div>
   <button class="cxs cfbox" data-co="pr:beer" style="${r(L.beer)}">${cxI('beer','d',lay==='P'?54:50)}<em>啤酒</em></button>
   <button class="cxs cfbox" data-co="pr:sake" style="${r(L.sake)}${S.sk<=0?';opacity:.45':''}">${cxI('sake','d',lay==='P'?54:50)}<em>${coDr()} ×${S.sk}</em></button>
   ${hand}
   <button class="cxs cfbox cf-tr" data-co="tr" style="${r(L.trash)}"><span>🗑️</span><em>丟掉</em></button>
   ${L.hint?`<p class="cfhint" style="left:${L.hint[0]}px;top:${L.hint[1]}px;width:${L.hint[2]}px">點客人送上手上的餐點　·　你看不到烤台，用「＋菜名」點單，送出會自動劃單！</p>`:''}</div>`}
/* 2026-11-30 玩家回報多人模式的錢每次都沒入帳：多人模式從首頁開，首頁時 ST 是 null，舊版直接 return。ST 不在就讀存檔、加錢、寫回 */
function coPayout(S){try{if(!S||DEMO||chOn())return;const half=Math.round((S.w.k+S.w.f)/2),live=!!ST,o=live?ST:(load()||fresh());o.coPaid=o.coPaid||[];if(o.coPaid.includes(S.rid))return;o.coPaid.push(S.rid);if(o.coPaid.length>30)o.coPaid.splice(0,o.coPaid.length-30);if(half>0)o.coins=(o.coins||0)+half;if(live)save();else{localStorage.setItem(KEY,JSON.stringify(o));touchLocal()}}catch(e){}}
function coResult(S){const me=coRole(),other=me==='k'?'f':'k',rd=S.rd||{h:0,g:0},a=coHost()?'h':'g',b=coHost()?'g':'h',gone=coHost()?!!S.gb:!!S.hb;
  const el=Math.max(0,(S.endAt||Date.now())-S.t0),em=Math.floor(el/60000),es=String(Math.floor(el%60000/1000)).padStart(2,'0');
  const title=S.sv>=30?'完美默契！':S.sv>=15?'配合得不錯':S.sv>=5?'還要再練練':'下次會更好';
  const days=Math.floor(el/CO_DAY),tot=Math.round(S.w.k+S.w.f),half=Math.round((S.w.k+S.w.f)/2);
  return `<div class="cores"><h2>${S.why==='partner'?'對方離開了':S.why==='close'?'打烊囉':'三條命用完了'}</h2><h3>${title}</h3>
   <p>營業了：<b>${days}</b> 天（滿 2:30 算一天，本局 ${em}:${es}）　接待客人：<b>${S.sv}</b> 位${S.tip?`　✨ 小費 <b>¥${Math.round(S.tip)}</b>`:''}</p>
   <p>雙方營收合計 <b>¥${tot}</b>，平分後每人 <b>¥${half}</b></p>
   ${coProgLine(CO.pu,S.v)}${half>0?'<p class="cohint">這筆錢已經存進你的錢包（不會進排行榜）。</p>':''}
   ${COOP.pname||S.bot?`<p>搭檔：<b>${esc(coopPN())}</b></p>`:''}
   ${S.bot?`<div class="corow" style="justify-content:center"><button class="cob" data-co="go" style="min-width:150px">▶ 再來一局</button><button class="cob" data-co="botsw" style="min-width:130px">🔄 換${me==='k'?'當外場':'當廚房'}再來</button><button class="cob" data-co="botven" style="min-width:130px">${CO_VEN[coVNext(S.v)].ic} 換${CO_VEN[coVNext(S.v)].n}再來</button><button class="cob" data-co="back" style="min-width:110px">🏠 回多人模式</button></div><p class="cohint">想找真人？回多人模式再按一次「開始配對」。</p></div>`:gone?`<p style="color:#ffc65a">${esc(coopPN())} 已經回到連線房間了</p>
   <div class="corow" style="justify-content:center"><button class="cob" data-co="back" style="min-width:150px">🏠 回到房間</button></div><p class="cohint">結果會一直留在這裡，看完再按「回到房間」。</p></div>`
   :`<p class="cohint">下一局場地：<b>${CO_VEN[coVN(S.nv||S.v)].ic} ${CO_VEN[coVN(S.nv||S.v)].n}</b></p><p>我：${rd[a]?'✅ 已準備':'⏳ 未準備'}　${esc(coopPN())}：${rd[b]?'✅ 已準備':'⏳ 未準備'}</p>
   <div class="corow" style="justify-content:center"><button class="cob" data-co="rdy" style="min-width:150px">${rd[a]?'已準備（再按取消）':'🙋 準備再來一局'}</button>${coHost()?`<button class="cob" data-co="ven" style="min-width:130px">${CO_VEN[coVNext(S.nv||S.v)].ic} 下一局換${CO_VEN[coVNext(S.nv||S.v)].n}</button>`:''}${coHost()?`<button class="cob" data-co="go" style="min-width:120px${rd.h&&rd.g?'':';opacity:.4'}">▶ 開始下一局</button>`:''}<button class="cob" data-co="back" style="min-width:110px">🏠 回到房間</button></div><p class="cohint">${coHost()?'雙方都準備好後，按「開始下一局」。':'雙方都準備好後，等房主按開始。'}按「回到房間」只有你自己會離開結算畫面。</p></div>`}`}
function cxSync(a,b){const an=a.childNodes,bn=b.childNodes;
  if(an.length!==bn.length){a.replaceChildren(...[...bn].map(n=>n.cloneNode(true)));return}
  for(let i=0;i<bn.length;i++){const x=an[i],y=bn[i];
    if(x.nodeType!==y.nodeType||x.nodeName!==y.nodeName||(x.nodeType===1&&x.classList.contains('cofit')!==y.classList.contains('cofit'))){a.replaceChild(y.cloneNode(true),x);continue}
    if(x.nodeType===3){if(x.data!==y.data)x.data=y.data;continue}
    if(x.nodeType!==1||x.isEqualNode(y))continue;
    for(const at of [...x.attributes])if(at.name!=='style'||!x.classList.contains('cofit'))if(!y.hasAttribute(at.name))x.removeAttribute(at.name);
    for(const at of [...y.attributes])if(x.getAttribute(at.name)!==at.value)x.setAttribute(at.name,at.value);
    cxSync(x,y)}}
function coPatch(el,html){const t=document.createElement('template');t.innerHTML=html;cxSync(el,t.content)}
function coFit(){const m=document.getElementById('comain'),w=m&&m.querySelector('.cofit');if(!w)return;const aw=m.clientWidth,ah=m.clientHeight;if(!aw||!ah)return;
  const k=w.querySelector('.cxk'),land=aw>=ah*1.2||!!k,mode=land?'fit':'flow';if(m.dataset.m!==mode)m.dataset.m=mode;{const ai='';if(m.style.alignItems!==ai)m.style.alignItems=ai}
  if(!land){if(w.style.zoom)w.style.zoom='';return}
  const key=aw+'x'+ah+'|'+(k?k.style.width+k.style.height:'f'),t=Date.now();
  if(w.dataset.fk===key&&w.style.zoom&&(k||t-(+w.dataset.ft||0)<1500))return;
  let nw,nh;if(k){nw=parseFloat(k.style.width)+6;nh=parseFloat(k.style.height)+6}else{w.style.zoom='1';nw=w.offsetWidth;nh=w.offsetHeight}
  if(!nw||!nh)return;const z=String(Math.max(.3,Math.min((aw-16)/nw,(ah-12)/nh,k?2.6:1.6)).toFixed(3));if(w.style.zoom!==z)w.style.zoom=z;w.dataset.fk=key;w.dataset.ft=t}
function coGraceBar(ov){let g=document.getElementById('cograce');if(!g){g=document.createElement('div');g.id='cograce';g.style.cssText='position:absolute;left:50%;top:44px;transform:translateX(-50%);z-index:5;background:#7a1f12;color:#fff;border:2px solid #ffb36b;border-radius:10px;padding:6px 14px;font-size:14px;font-weight:700;pointer-events:none;white-space:nowrap;box-shadow:0 4px 14px #0008';ov.appendChild(g)}
  const left=COOP.graceWho?Math.max(0,Math.ceil((COOP.graceEnd-Date.now())/1000)):0;
  if(left>0){g.textContent=`📡 對方斷線了，遊戲暫停，等他回來…（${left} 秒）`;g.style.display=''}else g.style.display='none'}
function coPaint(){const S=CO.S,ov=document.getElementById('cogame');if(!S)return;if(CO.puRid!==S.rid){CO.puRid=S.rid;CO.pu=coopOther();CO.toastStg=S.stg||0}else if((S.stg||0)>(CO.toastStg||0)){const nw=coVen(S).un[S.stg].k.map(k=>CO_FOOD[k].n).join('、');CO.toastStg=S.stg;coToast('🔓 新菜開放：'+nw)}coCredit(S);if(!ov)return;coGraceBar(ov);const now=coNow(),me=coRole();
  const left=Math.max(0,(S.over&&S.endAt?S.endAt:now)-S.t0),mm=String(Math.floor(left/60000)).padStart(2,'0'),ss=String(Math.floor(left%60000/1000)).padStart(2,'0');
  if(!S.over&&now>=S.t0){const dn=Math.floor((now-S.t0)/CO_DAY);if(dn>=1&&dn!==CO.hintDay&&!(S.cl&&(S.cl.k||S.cl.f))){CO.hintDay=dn;if(dn===1||dn%3===0)coToast('🌙 累了嗎？按上方「打烊」，雙方同意就能休息並結算')}}
  const cls=S.cl||{k:0,f:0},clMy=cls[me],clOt=cls[me==='k'?'f':'k'],clBtn=S.over||now<S.t0?'':`<button class="cob${clOt&&!clMy?' cx-act':''}" data-co="close" style="min-height:26px;min-width:40px;padding:0 10px;font-size:13px;white-space:nowrap${clOt&&!clMy?';border-color:#ffc65a;color:#ffc65a;background:#5a3a10':clMy?';opacity:.85':''}">${clMy?'⏳ 取消打烊':clOt?'🌙 同意打烊':'🌙 打烊'}</button>`,
  ct=document.getElementById('cotop'),cth=`<div class="cotl"><span>${'❤'.repeat(Math.max(0,S.hearts))||'💔'}</span><span>第 ${Math.floor(left/CO_DAY)+1} 天</span><span>⏱ ${mm}:${ss}</span><span>接客 ${S.sv}</span>${CO.bot?'':voGameBtns()}</div><div class="cotc">${clBtn}</div><div class="cotr">${COOP.pname||CO.bot?`<span class="mtx" style="max-width:9em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">🤝 ${esc(coopPN())}</span>`:''}<span>${me==='k'?'🍳 廚房':'🧾 外場'}</span><span>我的錢包 ¥${Math.round(S.w[me])}</span><button class="cob" data-co="leave" style="min-height:26px;min-width:40px;padding:0 8px">✕</button></div>`;if(ct.dataset.h!==cth){ct.dataset.h=cth;ct.innerHTML=cth}
  {const sh=document.getElementById('cosh');if(sh){const ol=S.ol||{},items=(me==='f'?coKeys(S).map(k=>`<button class="cob co-add${ol[k]?' on':''}" data-co="o+:${k}"><span class="coai">${coIco(k)}</span>＋${esc(CO_FOOD[k].n)}${ol[k]?`<i>${ol[k]}</i>`:''}</button>`):[]).concat(coSHs(me,S).map((t,i)=>`<button class="cob" data-co="sh:${i}">${i<9?`<i class="cokb">${i+1}</i>`:''}${esc(t)}</button>`)),hh=Math.ceil(items.length/2);
    /* 外場：菜名按鈕集中在最左邊兩排（5+4），喊話接在後面，免得菜名被擠到要滑才看得到 */const nd=me==='f'?coKeys(S).length:0,dh=Math.ceil(nd/2),ns=items.length-nd,sh2=Math.ceil(ns/2),h=items.map((b,i)=>{let r,c;if(i<nd){r=i<dh?1:2;c=(i<dh?i:i-dh)+1}else{const j=i-nd;r=j<sh2?1:2;c=dh+(j<sh2?j:j-sh2)+1}return b.replace('<button ',`<button style="grid-row:${r};grid-column:${c}" `)}).join('');if(sh.dataset.h!==h){sh.dataset.h=h;sh.innerHTML=h}}}
  coOrderPaint(S,me);
  let html;
  if(S.over){if(CO.resRid!==S.rid){CO.resRid=S.rid;CO.resAt=Date.now();coPayout(S)}html=coResult(S)}
  else if(now<S.t0)html=`<div class="cores"><h2>${me==='k'?'你是廚房':'你是外場'}</h2><p>${me==='k'?'生食下鍋→跳出「翻面」點一下→熟了拿起→放進保溫台。翻過面的菜熟得快，客人還會多給小費！4 號廚房的融合拉麵：把熟的拉麵和熟的唐揚／炸蝦／薑燒肉都放進保溫台，有客人點就會自動合成一碗。你看不到客人，照「📋 點單」做菜！':'接待客人→從保溫台拿餐點送給客人→收拾桌面。你看不到烤台，按「＋菜名」點單給廚房，送出會自動劃掉！'}</p><p class="cohint" style="opacity:.8">🌙 想結束時，按上方正中間的「打烊」，雙方都同意就能休息並結算。</p><h1>${S.t0-now>1000?Math.min(3,Math.ceil((S.t0-now-1000)/1000)):'開店！'}</h1></div>`;
  else if(me!=='k'){const m0=document.getElementById('comain');html='<div class="cofit">'+coFloor(S,now,m0&&m0.clientWidth<m0.clientHeight*1.1?'P':m0&&m0.clientHeight<380?'S':'L')+'</div>'}
  const mn=document.getElementById('comain');if(html==null)coKitchenPaint(mn,S,now);else if(html!==CO.lastHtml){CO.lastHtml=html;coPatch(mn,html)}
  coFit();
  if(S.fx&&S.fx.id!==CO.fxSeen){CO.fxSeen=S.fx.id;if(S.fx.m&&(S.fx.r==='*'||S.fx.r===me))coToast(S.fx.m)}}
function coStyle(){if(document.getElementById('costyle'))return;const s=document.createElement('style');s.id='costyle';
  s.textContent=`#cogame{position:fixed;inset:0;z-index:8500;background:#1b0e07;padding:max(2px,env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) max(8px,env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));color:#f3dfb4;display:grid;grid-template-rows:auto minmax(0,1fr) auto;grid-template-columns:minmax(0,1fr);font-size:13px;-webkit-user-select:none;user-select:none;touch-action:manipulation}
#cogame *{box-sizing:border-box}
#cogame .cokb{display:none;font-style:normal;margin-right:4px;opacity:.75;font-size:11px}@media (hover:hover) and (pointer:fine){#cogame .cokb{display:inline}}
#cogame .cotop{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:8px;align-items:center;padding:4px 8px;background:#1b0e07;font-size:14px}#cogame .cosp{flex:1}
#cogame .cotl{display:flex;gap:10px;align-items:center;flex-wrap:wrap;min-width:0}#cogame .cotc{justify-self:center}#cogame .cotr{display:flex;gap:10px;align-items:center;justify-content:flex-end;min-width:0;white-space:nowrap}
@media (max-width:900px){#cogame .cotop{font-size:12px;gap:6px}#cogame .cotl,#cogame .cotr{gap:6px}#cogame .mtx{display:none}}
#comain{overflow:auto;padding:6px 8px;position:relative;background:#2a170d;border-radius:10px;min-width:0;display:flex;align-items:center;justify-content:center}#comain[data-m=flow]{display:flex;flex-direction:column}#comain[data-m=flow] .cofit{margin:auto 0}#comain[data-m=flow] .cok{flex-direction:column;flex-wrap:nowrap;align-items:stretch;gap:8px}#comain[data-m=flow] .cok .cocol{width:auto!important;max-width:none!important;flex:none!important}#comain[data-m=flow] .cok .corow{max-width:none!important;flex-wrap:nowrap}#comain[data-m=flow] .cok .corow .cob{flex:1 1 0;min-width:0}#comain[data-m=flow] .cok .cocol:last-child{display:grid;grid-template-columns:1fr 1fr;gap:6px}#comain[data-m=flow] .cok .cocol:last-child h4{grid-column:1/-1}#comain[data-m=flow] .cof .cobtm{display:grid;grid-template-columns:1fr 1fr;gap:8px}#comain[data-m=flow] .cof .cobtm>.cocol:first-child{grid-column:1/-1}#comain[data-m=flow] .cof .cobtm>.cocol:first-child .corow{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}#comain[data-m=flow] .cof .cobtm .cob{min-width:0}#comain[data-m=flow] .cof .cobtm>.cocol:not(:first-child) .corow{flex-wrap:nowrap}#comain[data-m=flow] .cof .cobtm>.cocol:not(:first-child) .cob{flex:1 1 0}#comain .cofit{width:max-content}#comain[data-m=flow] .cofit{width:100%}
#cogame .cob{background:#4a2c19;border:2px solid #7a4a2a;border-radius:10px;color:inherit;font:inherit;padding:4px 6px;min-width:62px;min-height:52px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;position:relative;transform:none}
#cogame .cob:active{transform:scale(.96);background:#6a3d22}#cogame .cob em{font-style:normal;font-size:11px;opacity:.85}
#cogame .cob u{display:block;width:100%;height:5px;background:#0006;border-radius:3px;overflow:hidden;text-decoration:none}#cogame .cob u b{display:block;height:100%;background:#7ed957}#cogame .cob u b.cx-red{background:#e0412c}
#cogame .coi{line-height:1}#cogame .coi.cx-raw{filter:saturate(.8) brightness(1.15) drop-shadow(0 0 3px #ffb36b88);opacity:.95}#cogame .coi.cx-burnt{filter:brightness(.3) sepia(1)}
#cogame .cob.cx-done{border-color:#7ed957}#cogame .cob.cx-burnt{border-color:#e0412c}#cogame .cob.cx-empty{opacity:.35;cursor:default}
#cogame .cob.cx-hand{cursor:default;min-width:70px;background:#3b2314;position:relative;inset:auto;width:auto;height:auto;left:auto;top:auto}
#cogame .cob.cx-act{min-height:38px;min-width:0;flex-direction:row;padding:2px 10px;font-size:12px;width:100%}
#cogame .corow{display:flex;gap:6px;flex-wrap:wrap}#cogame h4{margin:0 0 3px;font-size:12px;opacity:.7;font-weight:600}
#cogame .cok{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start}#cogame .cocol{display:flex;flex-direction:column;gap:5px;min-width:0}
#cogame .coseats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-bottom:8px}#cogame .cob.cx-seat{min-height:92px;min-width:0;gap:5px}
#cogame .cob.cx-seat.cx-dirty{border-color:#8a6;opacity:.9}#cogame .cob.cx-seat.cx-eat{border-color:#7ed957}
#cogame .coord{display:flex;gap:4px;font-size:18px;line-height:1}#cogame .coord .cx-ok{opacity:.45}
#cogame .cobtm{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start}#cogame .cohint{opacity:.55;font-size:12px;margin:6px 0 0}
#cogame .cobot{background:#1b0e07;padding:4px 8px;display:flex;flex-direction:column;gap:3px;min-width:0}#cogame .cosh{display:grid;grid-template-rows:repeat(2,auto);grid-auto-flow:column;grid-auto-columns:max-content;gap:4px 5px;overflow-x:auto;overflow-y:hidden;white-space:nowrap;overscroll-behavior-x:contain;touch-action:pan-x}#cogame .cosh .cob{flex:none}
#cogame .cochat{height:6.9em;overflow-y:auto;font-size:16px;line-height:1.35;background:#0004;border-radius:8px;padding:2px 10px;-webkit-user-select:text;user-select:text}#cogame .cpm b{color:#9fd8ff}#cogame .cpm.cx-me,#cogame .cpm.cx-me b{color:#ffb36b}#cogame .cobin{display:flex;gap:6px}#cogame .coside{display:flex;flex-direction:column;gap:4px;min-height:0;min-width:0;width:100%;align-self:stretch}#cogame .cool{background:#0004;border-radius:8px;padding:3px 8px;display:flex;flex-wrap:wrap;align-items:center;gap:2px 10px;transition:background .3s}#cogame .cool-h{font-weight:700;color:#ffc65a;font-size:14px}#cogame .cool-h b{background:#e0412c;color:#fff;border-radius:9px;padding:0 6px;font-size:12px}#cogame .cool-r{display:flex;align-items:center;gap:4px;font-size:15px}#cogame .cool-r b{color:#ffc65a;font-size:17px;min-width:1.3em;text-align:right}#cogame .cool-r .cob{flex:none;min-height:26px!important;min-width:24px!important;width:24px;padding:0!important;font-size:16px!important;font-weight:700}#cogame .cool-r span{min-width:2.6em}#cogame .cool-e{opacity:.5;font-size:12px}#cogame .cokm{flex:none;background:#3a2414;border:2px solid #7a4a2a;border-radius:8px;color:#f3dfb4;font:700 13px/1 system-ui,sans-serif;padding:5px 8px;min-height:30px;cursor:pointer;touch-action:manipulation}#cogame .cokm.on{background:#2f5a2a;border-color:#6fbf5a;color:#eaffd8}#cogame .cotk i{font-style:normal;opacity:.55;font-size:12px;min-width:2.2em}#cogame .cool-r.km-all i,#cogame .cool-r.km-all span,#cogame .cool-r.km-all b{opacity:.45;text-decoration:line-through}#cogame .cool.cool-fl{animation:coolfl .9s}@keyframes coolfl{0%,60%{background:#7a4a10}100%{background:#0004}}#cogame .cosh .cob{min-height:30px;min-width:0;padding:2px 8px;font-size:12px}#cogame .cosh .cob{flex-direction:row;white-space:nowrap}#cogame .cosh .co-add{border-color:#5fb33a}#cogame .cosh .co-add.on{background:#2e4a1c}.coai{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;margin-right:3px;vertical-align:middle;flex:none;pointer-events:none}.coai>*,.coai svg,.coai img{width:26px!important;height:26px!important;object-fit:contain}#cogame .cosh .co-add i{font-style:normal;background:#ffc65a;color:#2a170d;border-radius:8px;padding:0 5px;margin-left:4px;font-weight:700}#cogame .cobin input{flex:1;min-width:0;font-size:16px;padding:4px 8px;border-radius:8px;border:2px solid #7a4a2a;background:#2a170d;color:#f3dfb4}
#cogame .cores{text-align:center;padding:14px 6px}#cogame .cores h1{font-size:54px;margin:6px 0}
#cogame .cores h2{font-size:clamp(22px,3.1vw,30px)}#cogame .cores h3{font-size:clamp(17px,2.3vw,24px)}#cogame .cores p{font-size:clamp(14px,1.9vw,17px);line-height:1.35}#cogame .cores p.cohint{font-size:clamp(12px,1.5vw,14px)}#cogame .cores .cob{min-height:42px;font-size:clamp(14px,1.9vw,18px);padding:6px 16px}
#cogame .coim{display:block;object-fit:contain;pointer-events:none}#cogame .cosk{position:relative;display:inline-block;flex:none;pointer-events:none}#cogame .cosk img{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(90deg);pointer-events:none}
#cogame .cok2{border-radius:12px;padding:8px;background:#2a170d url(img/art-kitchen-1.webp) center bottom/cover no-repeat;border:2px solid #4a2c19;display:flex;flex-direction:column;gap:8px}
#cogame .cowarm{display:flex;justify-content:space-between;align-items:center;gap:8px;background:#f6ead2;color:#6b3b17;border:3px solid #fff;border-bottom-color:#f4a261;border-radius:10px;padding:3px 12px;font:inherit;font-size:13px;cursor:pointer;width:100%}#cogame .cowarm:active{background:#ffe9b8}#cogame .cowarm b{font-size:15px}
#cogame .cokrow{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;justify-content:center}
#cogame .cocrs{display:flex;flex-direction:column;gap:6px}
#cogame .cocr{display:flex;align-items:center;gap:6px;width:118px;height:46px;background:#0007;border:2px solid #7a4a2a;border-radius:10px;color:#f3dfb4;font:inherit;padding:2px 6px;cursor:pointer}#cogame .cocr:active{background:#3b2314}
#cogame .crart{position:relative;flex:none;width:42px;height:38px;background:url(img/art-box-1.webp) center bottom/contain no-repeat;display:flex;gap:1px;align-items:flex-end;justify-content:center;pointer-events:none}
#cogame .crart.cx-tr{background:url(img/art-ftray-1.webp) center/contain no-repeat;align-items:center}#cogame .crart .coim{margin-bottom:6px}
#cogame .crtx{display:flex;flex-direction:column;align-items:flex-start;line-height:1.15;pointer-events:none}#cogame .crtx b{font-size:12px}#cogame .crtx em{font-style:normal;font-size:10px;opacity:.7}
#cogame .cogrill{position:relative;width:214px;height:142px;background:url(img/art-grill-1.webp) center/100% 100% no-repeat}
#cogame .cogrows{position:absolute;left:18px;right:18px;top:28px;bottom:28px;display:flex;flex-direction:column;gap:2px}
#cogame .cogr{flex:1;min-height:0;border:1px dashed #ffb36b88;border-radius:6px;background:#0006;color:#ffd9a8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0;cursor:pointer;font:inherit}
#cogame .cogr em{font-style:normal;font-size:11px;opacity:.7}#cogame .cogr.cx-done{border:2px solid #7ed957}#cogame .cogr.cx-burnt{border:2px solid #e0412c}#cogame .cogr u{width:70%;height:4px}
#cogame .cofry{position:relative;width:120px;height:124px;background:url(img/art-fryer-1.webp) center/100% 100% no-repeat}
#cogame .cofcs{position:absolute;left:14px;right:14px;top:30px;bottom:24px;display:flex;gap:4px}
#cogame .cofc{flex:1;min-width:0;border:1px dashed #ffe08a99;border-radius:6px;background:#0006;color:#ffe;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:0;cursor:pointer;font:inherit}#cogame .cofc em{font-style:normal;font-size:11px;opacity:.7}
#cogame .cofc.cx-done{border:2px solid #7ed957}#cogame .cofc.cx-burnt{border:2px solid #e0412c}#cogame .cofc u{width:80%;height:4px}
#cogame .colab{position:absolute;left:50%;bottom:3px;transform:translateX(-50%);background:#000a;border-radius:8px;padding:0 10px;font-size:12px;pointer-events:none}
#cogame .coside{width:108px;display:flex;flex-direction:column;gap:4px}
#cogame .cob.cx-act{gap:6px;min-height:32px}#cogame .cob.cx-hand{min-height:56px}
#cogame .cosp2{height:60px;width:auto;max-width:100%;object-fit:contain;pointer-events:none}
#cogame .cochip{background:#0005;border-radius:6px;padding:1px 6px;font-size:11px}#cogame .coord{flex-wrap:wrap;justify-content:center;font-size:11px;gap:3px}
#cogame .cok{padding:10px 12px;border-radius:12px;border:2px solid #4a2c19;background:linear-gradient(#1b0e07b8,#1b0e07d0),#2a170d url(img/art-kitchen-1.webp) center/cover no-repeat;gap:14px;justify-content:center}#cogame .cok h4{opacity:1;color:#ffd9a8;text-shadow:0 1px 3px #000}
#cogame .cxk{position:relative;flex:none;border-radius:12px;border:3px solid #24130a;background:linear-gradient(#b8432f 0 8px,#e9b77d 8px 14px,transparent 14px),repeating-linear-gradient(90deg,#4a2a18 0 62px,#3d2213 62px 65px)}
#cogame .cxs{position:absolute;background:none;border:0;padding:0;margin:0;cursor:pointer;color:inherit;font:inherit;display:block;border-radius:8px;-webkit-tap-highlight-color:transparent}
#cogame .cxs>svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#cogame button.cxs:active{filter:brightness(1.18)}
#cogame .cxl{position:absolute;left:50%;bottom:-8px;transform:translateX(-50%);background:#3a2318;color:#fff3dc;border:2px solid #f0d6a8;border-radius:12px;padding:0 9px;font-size:13px;font-weight:800;line-height:1.5;white-space:nowrap;pointer-events:none;z-index:2}
#cogame .cxslot{border-radius:6px}#cogame .cxslot.cx-ok{box-shadow:0 0 0 3px #ffc65a inset;background:#ffc65a22}
#cogame .cxbar{position:absolute;left:4px;right:4px;bottom:3px;height:7px;background:#000a;border-radius:4px;overflow:hidden;pointer-events:none}#cogame .cxbar>i{display:block;height:100%}
#cogame .cxburn{position:absolute;left:50%;top:2px;transform:translateX(-50%);font-size:11px;color:#fff;background:#000c;padding:0 4px;border-radius:4px;white-space:nowrap;pointer-events:none}
#cogame .cxfi{display:block;flex:none;pointer-events:none}#cogame .cxfi svg{width:100%;height:100%;display:block}#cogame .cxwi{position:absolute;pointer-events:none}#cogame .cxwi svg{width:100%;height:100%}
#cogame .cxhand{position:absolute;background:#f6ead2;border:3px solid #3a2318;border-radius:12px;color:#5a3418;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;font-size:14px;padding-bottom:16px}#cogame .cxhand svg{width:56px;height:56px}#cogame button.cxhand{font:inherit;cursor:pointer;padding:0 0 16px}#cogame button.cxhand:active{transform:scale(.97)}#cogame .cob.cx-hold{cursor:pointer;border-color:#ffc65a}#cogame .cob .cxback{font-size:10px;color:#ffc65a;opacity:1}#cogame .cob.cx-put{border-style:dashed;border-color:#ffc65a;color:#ffc65a}
#cogame .cxpart{position:absolute;inset:0;pointer-events:none}#cogame .cxpart>*{pointer-events:auto}#cogame .cxpart .cxwi,#cogame .cxpart .cxl{pointer-events:none}#cogame .cxhp{display:flex;flex-direction:column;align-items:center;gap:2px}#cogame .cxhint{position:absolute;color:#f3dfb4;opacity:.8;font-size:12px;line-height:1.4}#cogame .cxfz{cursor:default;background:#3a2318cc;border:2px dashed #ffb36b;color:#ffe3b8;font-size:12px;line-height:1.35;padding:4px 8px;display:flex;align-items:center;flex-wrap:wrap;gap:2px}#cogame .cxfz b{color:#ffc65a}
@media (max-height:460px){#cogame .cobot{gap:2px;padding:3px 8px}#cogame .cosh .cob{min-height:26px!important;font-size:11px!important;padding:1px 8px!important}#cogame .cobin input{padding:2px 8px}#cogame .cobin .cob{min-height:30px!important}#cogame .cotop{padding:2px 8px}#cogame .cok2{padding:6px;gap:6px}}
@media (min-aspect-ratio:4/3){
#cogame{grid-template-columns:minmax(0,1fr) clamp(190px,22vw,340px);grid-template-rows:auto minmax(0,1fr) auto auto;grid-template-areas:"top top" "main chat" "sh sh" "in in"}
#cogame .cotop{grid-area:top}#cogame #comain{grid-area:main}#cogame .cobot{display:contents}
#cogame .cosh{grid-area:sh;background:#1b0e07;padding:4px 8px 2px}#cogame .cobin{grid-area:in;background:#1b0e07;padding:2px 8px 4px}
#comain[data-m=fit] .cof .corow,#comain[data-m=fit] .cof .cobtm{flex-wrap:nowrap}#cogame .coside{grid-area:chat;margin:6px 8px 6px 0;width:calc(100% - 8px)}#cogame .cool{flex-direction:column;align-items:stretch;flex-wrap:nowrap;max-height:58%;overflow-y:auto;flex:none}#cogame .cool-r{justify-content:space-between;gap:3px;font-size:14px}#cogame .cool-r b{min-width:1em;font-size:16px}#cogame .cool-r span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#cogame .cochat{flex:1;height:auto;min-height:0;margin:0;font-size:15px;line-height:1.4;border:2px solid #4a2c19}}
@media (min-aspect-ratio:4/3) and (max-height:540px){
#cogame{grid-template-columns:minmax(0,1fr) clamp(200px,24vw,300px);grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:"top top" "main chat" "sh in"}
#cogame .cosh{padding:3px 6px;align-items:center;overscroll-behavior:contain;touch-action:pan-x}
#cogame .cores{padding:2px 6px}#cogame .cores h2,#cogame .cores h3{margin:2px 0}#cogame .cores p{margin:3px 0}#cogame .cores .corow{margin:4px 0}#cogame .coside{margin:4px 6px;width:calc(100% - 12px)}#cogame .cochat{font-size:14px}#cogame .cobin{padding:2px 6px 4px}#cogame .cobin .cob{min-width:48px!important}#comain{padding:2px 4px}}
#cofx{position:fixed;left:50%;top:44px;transform:translateX(-50%);z-index:8600;background:#3b2314;color:#f3dfb4;border:2px solid #ffb36b;border-radius:10px;padding:6px 14px;font-size:15px;pointer-events:none;opacity:0;transition:opacity .2s}
#cogame .cff{background:#2a170d;overflow:hidden}
#cogame .cff-bg{position:absolute;left:0;top:0;right:0;pointer-events:none}#cogame .cff-bg>svg{width:100%;height:100%;display:block}
#cogame .cff-ctr{position:absolute;left:0;right:0;z-index:2;pointer-events:none;filter:drop-shadow(0 -2px 0 #0003)}#cogame .cff-ctr>svg{width:100%;height:100%;display:block}
#cogame .cff-seat{position:absolute;border-radius:0}#cogame button.cff-seat:active{background:#ffffff14}
#cogame .cff-sp{position:absolute;height:auto;z-index:1;pointer-events:none;animation:cffin .45s ease-out;filter:drop-shadow(0 3px 0 #0004)}
@keyframes cffin{from{opacity:0;transform:translateY(18px)}}
#cogame .cff-sp{transform-origin:50% 100%}#cogame .cff-sp.cff-ok{animation:cffin .45s ease-out,breath 3s ease-in-out infinite}
#cogame .cff-sp.cff-angry{filter:sepia(.3) saturate(1.5) hue-rotate(-12deg) brightness(.97);animation:mobmad .35s infinite,breath 1.4s ease-in-out infinite}#cogame .cff-sp.cff-worry{animation:mobfret 1.2s infinite ease-in-out,breath 2s ease-in-out infinite}
#cogame .cff-bub{z-index:3;pointer-events:none;color:#3a2318}#cogame .cff-bub.cx-hurry{box-shadow:0 0 0 3px #e74c3c,0 0 14px #e74c3c;animation:hurry .6s ease-in-out infinite alternate}
#cogame .cff-bub.cff-big{gap:3px;padding:4px 7px 6px 5px;border-width:2.5px}#cogame .cff-big .oi{width:var(--oi);height:calc(var(--oi) + 2px)}#cogame .cff-big .oi svg,#cogame .cff-big .oi img{width:var(--oi);height:var(--oi)}#cogame .cff-big .pat{width:10px;height:calc(var(--oi) - 2px)}#cogame .cff-big .oi.done::after{width:28px;height:28px}
#cogame .cff-bub.cff-eat{gap:4px;font-size:14px;padding:6px 12px;white-space:nowrap}
#cogame .cfon{position:absolute;z-index:3;transform:translateX(-50%);display:flex;gap:2px;pointer-events:none}#cogame .cfd{display:block;width:40px;height:40px}#cogame .cfd svg{width:100%;height:100%;display:block}
#cogame .cfmess{position:absolute;z-index:3;width:84px;height:46px;pointer-events:none}#cogame .cfmess svg{width:100%;height:100%}
#cogame .cftap{position:absolute;left:50%;transform:translateX(-50%);z-index:3;background:#fffaf0;color:#3a2318;border:3px solid #3a2318;border-radius:14px;padding:3px 10px;font-size:14px;white-space:nowrap;box-shadow:0 4px 0 #0004;animation:cfpulse .9s ease-in-out infinite alternate;pointer-events:none}
@keyframes cfpulse{to{transform:translateX(-50%) translateY(-4px)}}
#cogame .cfwm{position:absolute;background:#f6ead2;border:3px solid #fff;border-bottom-color:#f4a261;border-radius:12px;box-shadow:0 4px 0 #0005}
#cogame .cfwm .cxl{bottom:auto;top:-12px}
#cogame .cfws{position:absolute;top:12px;bottom:8px;border-radius:9px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;color:#6b3b17}
#cogame .cfws em{font-style:normal;font-size:13px;font-weight:700;white-space:nowrap}
#cogame .cfws.cf-emp{border:2px dashed #e2c9a0}#cogame .cfws.cf-has{background:#fff;border:2px solid #7ed957}#cogame .cfws.cf-has:active{background:#eaffdd}
#cogame .cfws.cf-put{border:2px dashed #f4a261;background:#fff3df}#cogame .cfws.cf-put em{color:#d9761e}
#cogame .cfbox{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:#4a2c19;border:2px solid #7a4a2a;border-radius:12px;box-shadow:0 4px 0 #0005;text-align:center}
#cogame .cfbox:active{transform:translateY(2px);background:#6a3d22}#cogame .cfbox em{font-style:normal;font-size:12px;font-weight:700;line-height:1.15}
#cogame .cfbox.cf-empty{background:#3b2314;opacity:.75}#cogame .cfbox.cf-hold{background:#5a3a1a;border-color:#ffb36b}
#cogame .cfbox.cf-tr{flex-direction:row;gap:6px;background:#3d4146;border-color:#5a5f66}#cogame .cfbox.cf-tr span{font-size:18px}
#cogame .cfhint{position:absolute;margin:0;text-align:center;font-size:12px;opacity:.6;color:#f3dfb4}
#cogame .cxhand{padding-bottom:12px}#cogame .cxhand svg{width:40px;height:40px}#cogame button.cxhand{padding:0 0 12px}#cogame .cxhp{flex-direction:row;gap:6px}#cogame .cxhp b{font-size:14px}
#cogame .cxtabs{display:block}
#cogame .cxflip{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);background:#ffc65a;color:#3a2318;border:2px solid #3a2318;border-radius:9px;padding:0 4px;font-size:11px;font-weight:900;line-height:1.45;white-space:nowrap;pointer-events:none;z-index:3;animation:cxfb .45s infinite alternate ease-in-out}
@keyframes cxfb{to{transform:translate(-50%,-68%)}}
#cogame .cxslot.cx-fl{outline:2px dashed #ffc65a;outline-offset:-2px}
#cogame .cxok{position:absolute;right:0;top:0;font-size:12px;font-style:normal;line-height:1;pointer-events:none;z-index:3}#cogame .cxtabs .cxpart{display:flex;gap:6px}#cogame .cxtab{position:relative;flex:1;height:100%;border-radius:10px;background:#1e3a6a;color:#fff;font-size:20px;font-weight:900;border:3px solid #3a2318;display:flex;align-items:center;justify-content:center}
#cogame .cxtab.on{background:#f2c35a;color:#3a2318}#cogame .cxtab i{position:absolute;right:-5px;top:-5px;width:14px;height:14px;border-radius:50%;background:#ffc65a;border:2px solid #3a2318}#cogame .cxtab i.hot{background:#e0412c;animation:hurry .5s infinite alternate}`;
  document.head.appendChild(s)}
/* ---- voice chat (WebRTC P2P, signaling via rooms/<code>/rtc/<uid>) ---- */
const VO={pc:null,tr:null,n:0,ans:0,ms:null,on:false,peerOn:false,au:null,lvl:0,st:'',err:'',needTap:0,statT:null,reqT:null,lastIn:0,retryT:null};
const VO_ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}];
function voErr(m){VO.err=m;voRedraw()}
function voFail(e,what){console.warn('voice',what,e);const c=String(e&&(e.code||e.message)||e);
  voErr(/PERMISSION|permission_denied/i.test(c)?'語音被 Firebase 擋住：請把最新的規則貼到 Firebase 並按發布':'語音連線失敗（'+what+'）')}
function voWatchdog(){clearTimeout(VO.wdT);VO.wdT=setTimeout(()=>{if((VO.on||VO.peerOn)&&VO.st!=='connected'&&!VO.err)voErr('語音一直連不上：可能是規則還沒更新，或網路擋住了（換 Wi-Fi 試試）')},15000)}
function voRedraw(){try{if(CO.open)coPaint();else if(typeof coopRender==='function')coopRender()}catch(e){}}
function voAudio(){let a=VO.au;if(!a){a=VO.au=document.createElement('audio');a.autoplay=true;a.playsInline=true;a.setAttribute('playsinline','');a.style.display='none';document.body.appendChild(a)}return a}
function voPlay(){const a=VO.au;if(!a||!a.srcObject)return;a.play().then(()=>{if(VO.needTap){VO.needTap=0;voRedraw()}}).catch(()=>{if(!VO.needTap){VO.needTap=1;voRedraw()}})}
function voClosePc(){clearInterval(VO.statT);VO.statT=null;if(VO.pc){try{VO.pc.close()}catch(e){}}VO.pc=null;VO.tr=null;VO.st='';VO.lvl=0}
function voNewPc(){voClosePc();const pc=new RTCPeerConnection({iceServers:VO_ICE});VO.pc=pc;
  pc.ontrack=e=>{const a=voAudio();a.srcObject=e.streams&&e.streams[0]?e.streams[0]:new MediaStream([e.track]);voPlay()};
  pc.onconnectionstatechange=()=>{if(VO.pc!==pc)return;VO.st=pc.connectionState;
    if(VO.st==='connected'){VO.err='';voPlay()}
    if(VO.st==='failed')VO.err='語音連不上（網路擋住了），先用文字快喊';
    if(VO.st==='failed'||VO.st==='disconnected')voRetry();
    voRedraw()};
  VO.statT=setInterval(()=>voStats(pc),400);return pc}
function voRetry(){clearTimeout(VO.retryT);VO.retryT=setTimeout(()=>{const pc=VO.pc;if(!pc||!['failed','disconnected'].includes(pc.connectionState))return;
  if(!(VO.on||VO.peerOn))return;const o=coopOther();if(!(o&&COOP.p&&COOP.p[o]&&COOP.p[o].on))return;
  if(coHost())voOffer().catch(e=>console.warn('vo retry',e));else voReq()},4000)}
async function voStats(pc){if(VO.pc!==pc)return;try{const r=await pc.getStats();let lv=0,b=0;r.forEach(s=>{if(s.type==='inbound-rtp'&&s.kind==='audio'){lv=s.audioLevel||0;b=s.bytesReceived||0}});
  const was=VO.lvl>.02;VO.lvl=lv;VO.lastIn=b;if((lv>.02)!==was)voRedraw()}catch(e){}}
function voWaitIce(pc){return new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}})})}
async function voUseMic(){if(VO.tr)await VO.tr.sender.replaceTrack(VO.on&&VO.ms?VO.ms.getAudioTracks()[0]:null).catch(e=>console.warn('vo track',e))}
async function voOffer(){if(!coHost()||!COOP.code||!CL.api||!CL.api.coopRtcSet)return;const pc=voNewPc(),n=Date.now();VO.n=n;
  VO.tr=pc.addTransceiver('audio',{direction:'sendrecv'});await voUseMic();
  await pc.setLocalDescription(await pc.createOffer());await voWaitIce(pc);if(VO.pc!==pc)return;
  COOP.w++;try{await CL.api.coopRtcSet(COOP.code,CL.user.uid,{d:JSON.stringify(pc.localDescription),n})}catch(e){voFail(e,'送出邀請');return}voWatchdog()}
async function voAnswer(o){if(VO.ans===o.n)return;VO.ans=o.n;const pc=voNewPc();
  await pc.setRemoteDescription(JSON.parse(o.d));VO.tr=pc.getTransceivers()[0]||null;if(VO.tr)VO.tr.direction='sendrecv';await voUseMic();
  await pc.setLocalDescription(await pc.createAnswer());await voWaitIce(pc);if(VO.pc!==pc)return;
  COOP.w++;try{await CL.api.coopRtcSet(COOP.code,CL.user.uid,{d:JSON.stringify(pc.localDescription),n:o.n})}catch(e){VO.ans=0;voFail(e,'回覆');return}voWatchdog()}
function coVoiceOnRtc(v){if(!v||!COOP.room||!CL.user||!window.RTCPeerConnection)return;const o=v[coopOther()];if(!o||typeof o.d!=='string'||typeof o.n!=='number')return;
  if(coHost()){const pc=VO.pc;if(pc&&o.n===VO.n&&pc.signalingState==='have-local-offer')pc.setRemoteDescription(JSON.parse(o.d)).catch(e=>console.warn('vo ans',e))}
  else voAnswer(o).catch(e=>{console.warn('vo answer',e);VO.ans=0})}
function voReq(){if(!COOP.code||!CL.api)return;COOP.w++;CL.api.coopSend(COOP.code,CL.user.uid,'rtcreq',Date.now(),'').catch(e=>console.warn('vo req',e))}
function coVoiceEv(e){if(!CL.user||e.from===CL.user.uid||!COOP.room)return;if(e.from!==coopOther())return;
  if(e.type==='mic'){VO.peerOn=e.d===1;if(VO.peerOn&&!coStale(e))voWatchdog();voRedraw();return}
  if(e.type==='rtcreq'&&coHost()){clearTimeout(VO.reqT);VO.reqT=setTimeout(()=>voOffer().catch(x=>console.warn('vo offer',x)),300)}}
function voLive(){const pc=VO.pc;return !!(pc&&VO.tr&&['new','connecting','connected'].includes(pc.connectionState))}
async function coVoiceToggle(){
  if(!COOP.code||!COOP.room){coopNote('先進房間');return}
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.RTCPeerConnection){voErr('這個瀏覽器不支援語音');return}
  if(VO.on){VO.on=false;if(VO.ms)VO.ms.getTracks().forEach(t=>t.stop());VO.ms=null;await voUseMic();voMicEv(0);voRedraw();return}
  try{VO.ms=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}
  catch(e){voErr('沒有拿到麥克風權限（請在瀏覽器允許麥克風）');return}
  VO.on=true;VO.err='';voPlay();voWatchdog();
  if(voLive())await voUseMic();else if(coHost())voOffer().catch(e=>{console.warn(e);voErr('語音連線失敗')});else voReq();
  voMicEv(1);voRedraw()}
function voMicEv(d){if(!COOP.code||!CL.api)return;COOP.w++;CL.api.coopSend(COOP.code,CL.user.uid,'mic',d,'').catch(e=>console.warn('vo mic',e))}
function voTalk(){return VO.lvl>.02}
function voStop(){voClosePc();clearTimeout(VO.retryT);clearTimeout(VO.reqT);if(VO.ms)VO.ms.getTracks().forEach(t=>t.stop());VO.ms=null;VO.on=false;VO.peerOn=false;VO.n=0;VO.ans=0;VO.err='';VO.needTap=0;if(VO.au){VO.au.srcObject=null;VO.au.remove();VO.au=null}}
function voPeerTxt(){return VO.peerOn?(voTalk()?'對方🔊說話中':(VO.st==='connected'?'對方🎤開著':'語音連線中…')):'對方🔇'}
function voGameBtns(){return `<button class="cob" data-co="mic" style="min-height:26px;min-width:0;padding:0 8px;${VO.on?'background:#2f6b2a;border-color:#7ed957':''}"><span style="white-space:nowrap">${VO.on?'🎙️<span class="mtx"> 麥克風開著'+(VO.st==='connected'?'':'（連線中…）')+'</span>':'🎤<span class="mtx"> 開麥克風</span>'}</span></button><span style="font-size:12px;opacity:.85">${voPeerTxt()}</span>${VO.needTap?'<button class="cob" data-co="vplay" style="min-height:26px;min-width:0;padding:0 8px;background:#7a4a10">🔈 點這裡聽對方</button>':''}${VO.err?`<span style="font-size:11px;color:#ff9b8a">${esc(VO.err)}</span>`:''}`}
function voLobbyLine(){return `<div class="lbme"><span>語音：${VO.on?'🎙️ 你的麥克風開著':'🎤 你的麥克風關著'}</span><span>${voPeerTxt()}</span></div>${VO.err?`<p class="lbdesc" style="color:#c0392b">${esc(VO.err)}</p>`:''}${VO.needTap?'<p class="lbdesc">對方在說話，但瀏覽器擋住了聲音 — 點「🔈 聽對方」。</p>':''}`}
function voLobbyBtns(){return `<button class="btn alt" data-act="coopmic">${VO.on?'🎙️ 關麥克風':'🎤 開麥克風'}</button>${VO.needTap?'<button class="btn alt" data-act="coopvplay">🔈 聽對方</button>':''}`}
