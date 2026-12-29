/* 《躺平遠征隊 Online》貓窩攔截層（2026-12-29）
 * 作者王小威 @taisitan 同意檔案直接搬入貓窩自架鎖私人（負責人回報，未見原話）；
 * 保留作者名字與官方連結，作者不同意整款移除。公告不發。
 * 做法：身分改用貓窩帳號（meow-auth），原作 Google 登入閘門以貓窩身分通過；
 * 存檔／聊天走貓窩自己的 Supabase（update_245 fe_* RPC），不連原作者後端，
 * 貓窩 token 絕不送往原作者主機。同屏 presence／隊伍廣播走貓窩 realtime
 * （topic 前綴 flatexp:）。SQL 未跑或離線時降級本機單機，進度存本機不擋遊戲；
 * 世界王結算、會員通行證、兌換碼、排行榜獎勵為本機降級，不假裝結算。 */
(function () {
  "use strict";
  var cfg = window.MEOW_CONFIG || {};
  var SB_URL = cfg.API_URL || cfg.SUPABASE_URL || "";
  var SB_KEY = cfg.SUPABASE_ANON_KEY || "";
  var AUTHOR_HOST = "krbzdxxyyofwlrrjrhgr.supabase.co";
  function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function lsJson(k,d){try{var v=JSON.parse(lsGet(k)||"null");return v==null?d:v}catch(e){return d}}
  function catSession(){
    var raw=lsJson("meow-auth",null); if(!raw||typeof raw!=="object")return null;
    var s=raw.access_token?raw:(raw.currentSession||raw.session||raw.data||null);
    return s&&s.access_token?s:null;
  }
  var sess=catSession();
  var catUid=sess&&sess.user&&sess.user.id?String(sess.user.id):null;
  var deviceUid=lsGet("flatexp.device.uid");
  if(!deviceUid){deviceUid="00000000-0000-4000-8000-"+Math.random().toString(16).slice(2,14).padEnd(12,"0");lsSet("flatexp.device.uid",deviceUid);}
  var uid=catUid||deviceUid;
  // 同裝置換帳號：前一個帳號本機存檔先收起來，不接手不洗掉
  var owner=lsGet("flatexp.owner");
  if(owner&&owner!==uid){
    var bak={};["flat_exp_v1","flat-cloud-session-v1"].forEach(function(k){bak[k]=lsGet(k);});
    lsSet("flatexp.backup."+owner,JSON.stringify(bak));
    var mine=lsJson("flatexp.backup."+uid,null);
    ["flat_exp_v1"].forEach(function(k){ if(mine&&mine[k])lsSet(k,mine[k]); else try{localStorage.removeItem(k)}catch(e){} });
  }
  lsSet("flatexp.owner",uid);
  // 種子 session：provider google 讓原作閘門以貓窩身分通過；token 只送貓窩主機
  function seed(){
    var s=catSession();
    lsSet("flat-cloud-session-v1",JSON.stringify({
      access_token:s?s.access_token:"catnest-local",
      refresh_token:"",expires_at:Math.floor(Date.now()/1000)+2592000,
      user_id:uid,provider:"google"}));
    var name=(lsGet("mw_name")||"").trim();
    if(name)lsSet("flat-glogin-profile-v1",JSON.stringify({name:name,avatar:"",email:""}));
  }
  seed();
  // 素材 SW 無條件註冊（主 SW 已控制時也要註冊並重載一次接管，燈原教訓）
  if("serviceWorker" in navigator){
    navigator.serviceWorker.register("sw.js").then(function(reg){
      var ctrl=navigator.serviceWorker.controller;
      if((!ctrl||ctrl.scriptURL.indexOf("/games/flatexp/sw.js")<0)&&!sessionStorage.getItem("fe-sw-reloaded")){
        sessionStorage.setItem("fe-sw-reloaded","1");location.reload();
      }
    }).catch(function(){});
  }
  function jsonResp(obj,status){
    return new Response(JSON.stringify(obj),{status:status||200,headers:{"content-type":"application/json"}});
  }
  var localRev=Number(lsGet("flatexp.local.rev")||0);
  function localFallback(name,body){
    if(name==="fe_load_state_v2")return {found:false,rev:0,saved_at:null,server_now:new Date().toISOString(),active_elsewhere:false,mine:null,state:null,user_id:uid};
    if(name==="fe_save_state_v2"){localRev=Math.max(localRev,Number(body&&body.p_base_rev)||0)+1;lsSet("flatexp.local.rev",String(localRev));return {status:"saved",rev:localRev};}
    if(name==="fe_social_m2")return {uid:uid,messages:[],people:[],mail:[],status:"貓窩社群尚未啟用（SQL 未跑），先本機遊玩"};
    if(name==="fe_social_party")return {uid:uid,party:null,applied:[],posts:[]};
    if(name==="fe_social_guild")return {uid:uid,guild:null,applied:[],invites:[],founded:null};
    return {ok:true,uid:uid};
  }
  var RPC_MAP={
    load_state_v2:"fe_load_state_v2",save_state_v2:"fe_save_state_v2",
    social_m2:"fe_social_m2",social_party:"fe_social_party",social_guild:"fe_social_guild"
  };
  async function callCatRpc(name,body,signal){
    var s=catSession();
    if(!SB_URL||!SB_KEY||!s)return localFallback(name,body);
    try{
      var r=await fetch(SB_URL+"/rest/v1/rpc/"+name,{method:"POST",signal:signal,
        headers:{apikey:SB_KEY,Authorization:"Bearer "+s.access_token,"content-type":"application/json"},
        body:JSON.stringify(body||{})});
      if(!r.ok)return localFallback(name,body); // SQL 未跑等：降級本機，不擋遊戲
      var j=await r.json().catch(function(){return null});
      return j==null?localFallback(name,body):j;
    }catch(e){return localFallback(name,body);}
  }
  var realFetch=window.fetch.bind(window);
  window.fetch=function(input,init){
    var url=typeof input==="string"?input:(input&&input.url)||"";
    var body=null;
    try{body=init&&init.body?JSON.parse(init.body):null;}catch(e){}
    var m=url.match(/\/rest\/v1\/rpc\/([a-zA-Z0-9_]+)/);
    if(m){
      var name=m[1];
      if(name.indexOf("fe_")===0)return realFetch(input,init);
      if(name==="social_m2_register")return Promise.resolve(jsonResp({uid:uid,ok:true}));
      if(RPC_MAP[name])return callCatRpc(RPC_MAP[name],body,init&&init.signal).then(function(j){return jsonResp(j);});
      if(name==="member_status")return Promise.resolve(jsonResp({tier:"free",from:"catnest"}));
      if(name.indexOf("wb_")===0)return Promise.resolve(jsonResp({ok:false,error:"catnest_local",uid:uid}));
      return Promise.resolve(jsonResp({ok:true,uid:uid}));
    }
    if(url.indexOf("/rest/v1/leaderboard")>=0){
      return callCatRpc("fe_leaderboard",{},init&&init.signal).then(function(j){return jsonResp(Array.isArray(j)?j:[]);});
    }
    if(url.indexOf("/auth/v1/")>=0){
      seed();
      return Promise.resolve(jsonResp({access_token:(catSession()||{}).access_token||"catnest-local",
        refresh_token:"",expires_in:2592000,expires_at:Math.floor(Date.now()/1000)+2592000,
        user:{id:uid,app_metadata:{provider:"google"},user_metadata:{}}}));
    }
    if(url.indexOf(AUTHOR_HOST)>=0)return Promise.resolve(jsonResp({error:"catnest_local"},404));
    if(/\/rpc\/[a-z_]+/.test(url)&&url.indexOf(location.origin)===0){
      return Promise.resolve(jsonResp({ok:false,error:"catnest_local",now:Date.now()}));
    }
    return realFetch(input,init);
  };
  // realtime WS 改連貓窩 Supabase（presence 同屏／隊伍廣播）
  var RealWS=window.WebSocket;
  window.WebSocket=function(url,protocols){
    try{
      var u=new URL(url);
      if(u.hostname===AUTHOR_HOST&&SB_URL){
        var sb=new URL(SB_URL);
        u.protocol="wss:";u.hostname=sb.hostname;
        u.searchParams.set("apikey",SB_KEY);
        url=u.toString();
      }
    }catch(e){}
    return protocols?new RealWS(url,protocols):new RealWS(url);
  };
  window.WebSocket.prototype=RealWS.prototype;
  // 作者 credit（玩家可見，保留名字與官方連結）
  document.addEventListener("DOMContentLoaded",function(){
    var d=document.createElement("div");
    d.style.cssText="position:fixed;left:8px;bottom:96px;z-index:99999;font:11px sans-serif;color:#ffe9a8;text-shadow:0 1px 2px #000;opacity:.85";
    d.innerHTML='原作 王小威 @taisitan・<a href="https://flat-expedition.pages.dev/" target="_blank" rel="noopener" style="color:#9fd8ff">官方網站</a>';
    document.body.appendChild(d);
  });
})();
