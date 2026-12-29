// 最早載入的一小段，用很舊的寫法：挑語言、載那一種語言的程式（打包後一種語言一份，企劃 §3.29）；標題的圖載好才淡進來；樣式表先當列印用的載（不擋標題），載好再套上；瀏覽器太舊就直接說（要 iOS 16、Chrome 105 以上，版面才排得出來）；遊戲的程式讀不起來時也說一聲，線上版順便送一筆給管理頁。
(function () {
  // 畫圓形漸層的時候半徑是負的、或有一個數字不是數字（畫布被擠到很小的時候會有：直著拿、鍵盤彈出來，畫面只剩兩百多高）：瀏覽器會丟錯，那一格後面就都不畫了。
  // 這裡擋一層：當成 0，那一塊畫不出東西，但是不會壞、也不會一直往管理頁送錯誤（LN-225）
  try { var CP = CanvasRenderingContext2D.prototype, rg = CP.createRadialGradient, nn = function (v) { v = +v; return isFinite(v) ? v : 0; }; CP.createRadialGradient = function (a, b, c, d, e, f) { return rg.call(this, nn(a), nn(b), Math.max(0, nn(c)), nn(d), nn(e), Math.max(0, nn(f))); }; var ar = CP.arc; CP.arc = function (x, y, r, a, b, c) { return ar.call(this, x, y, r < 0 ? 0 : r, a, b, c); };      /* 畫圓也一樣：半徑是負的會丟錯 */ } catch (e) { /* 很舊的瀏覽器沒有：照原來的 */ }
  var D = document, me = D.currentScript, all = me && me.getAttribute('data-l'), K = 'lantern.lang', l = (/[?#&]lang=(zh|en|ja)\b/.exec(location.href) || [])[1], i;
  if (!l) try { l = localStorage.getItem(K); } catch (e) { /* 存不了就看手機的語言 */ }
  if (!/^(zh|en|ja)$/.test(l || '')) { var n = String((navigator.languages && navigator.languages[0]) || navigator.language || 'zh').toLowerCase(); l = /^zh/.test(n) ? 'zh' : /^ja/.test(n) ? 'ja' : 'en'; }
  l = 'zh';      // 沒打包的原始檔只有中文
  var T = {
    zh: { name: '燈原旅人', load: '載入中', go: '開始', turn: '開始以後把手機往左轉，橫著玩', fake: '', home: '', old: '這個瀏覽器太舊了。請更新到 iOS 16 以上，或最新版的 Chrome 再來玩', bad: '遊戲打不開，重新整理試試看；還是不行，請更新瀏覽器' },
    en: { name: 'Lamplands Wanderer', load: 'Loading', go: 'Start', turn: 'After you start, turn your phone left', fake: "This isn't the official Lamplands Wanderer site\nPlease don't log in here", home: 'Go to the official site', old: 'This browser is too old. Please update to iOS 16 or later, or the latest Chrome', bad: "The game won't open. Try reloading the page. If that doesn't help, please update your browser" },
    ja: { name: '灯原の旅人', load: '読み込み中', go: 'はじめる', turn: 'はじめたら、スマホを左に倒して横向きで遊んでね', fake: 'ここは公式サイトではありません\nログインしないでください', home: '公式サイトで遊ぶ', old: 'ブラウザが古すぎます。iOS 16 以上か、最新の Chrome にしてください', bad: 'ゲームが開けません。ページを読み込みなおしてください。だめなときは、ブラウザを更新してください' }
  }[l];
  // 只在我們自己的網址跑（企劃 §3.101 防盜用；使用者 12-29 13:47）：線上那一包被搬到別的網站，就停在標題，指回官方的網址（也免得玩家在假的網站登入）。
  // 以後買了自己的網域，加在 HOME，js/net/online.js 的 HOSTS 也要加。本機測試（數字的位址、沒有點的名字）和單機的試玩頁不管
  var HOME = [], H = location.hostname, mine = !D.querySelector('meta[name="srv"]') || /^[\d.]+$|^[^.]+$/.test(H); for (i = 0; i < HOME.length; i++) if (H === HOME[i] || H.slice(-HOME[i].length - 1) === '.' + HOME[i]) mine = true;
  // 換語言：記在這台裝置，重新載入（存不了的地方記在網址後面）
  window.__langs = all ? 1 : 0; window.__lang = function (v) { try { localStorage.setItem(K, v); } catch (e) { /* 記在網址就好 */ } location.hash = 'lang=' + v; location.reload(); };
  D.documentElement.lang = { zh: 'zh-Hant', en: 'en', ja: 'ja' }[l];
  if (all && mine) { var s = D.createElement('script'); s.type = 'module'; s.src = 'js/main' + (l === 'zh' ? '' : '.' + l) + '.js'; D.head.appendChild(s); }
  function q(x) { return D.querySelector('#title ' + x); }
  if (l !== 'zh') { D.title = T.name; q('.say').textContent = T.load; q('.go').textContent = T.go; q('.turn').lastChild.textContent = T.turn; q('.logo').alt = T.name; q('.logo').src = 'art/ui/logo_' + l + '.webp'; }
  if (l !== 'zh') { var F = D.querySelector('link[rel=manifest]'), N = D.querySelector('meta[name="apple-mobile-web-app-title"]'); if (F) F.href = 'manifest.' + l + '.webmanifest'; if (N) N.content = T.name; }      // 加到主畫面的名字
  var B = D.querySelectorAll('#title .lang button'); for (i = 0; i < B.length; i++) { if (B[i].getAttribute('data-v') === l) B[i].className = 'on'; } if (!all && q('.lang')) q('.lang').style.display = 'none';
  D.addEventListener('click', function (e) { var b = e.target; if (!b || !b.getAttribute || !b.getAttribute('data-v') || !q('.lang')) return; e.stopPropagation(); e.preventDefault(); if (b.className !== 'on') window.__lang(b.getAttribute('data-v')); }, true);

  var L = window.__early = [], S = window.CSS && CSS.supports, old = !S || !CSS.supports('container-type', 'size') || !CSS.supports('selector(:has(a))');
  var A = q('.art'); function show() { A.style.opacity = 1; } if (A) { if (A.complete && A.naturalWidth) show(); else A.addEventListener('load', show); }      // 不寫在標籤裡：正式的網站不准標籤裡的程式（_headers 的 CSP）
  var C = D.querySelectorAll('link[media="print"]'); function use(x) { function on() { x.media = 'all'; } if (x.sheet) on(); else x.addEventListener('load', on); } for (i = 0; i < C.length; i++) use(C[i]);
  function say(t) { var e = q('.say'), i, L = D.querySelectorAll('#title .bar, #title .turn'); if (!e) return; e.textContent = t; e.style.maxWidth = '19em'; for (i = 0; i < L.length; i++) L[i].style.display = 'none'; }
  window.addEventListener('error', function (e) { if (e.message) L.push([e.message, (e.filename || '') + ':' + e.lineno]); });
  if (old) { window.__old = 1; say(T.old); }
  if (!mine) { say(T.fake); q('.say').style.cssText += ';white-space:pre-line;max-width:26em'; var hb = D.createElement('a'); hb.className = 'pri'; hb.href = 'https://' + HOME[0] + '/'; hb.textContent = T.home; q('.foot').appendChild(hb); }
  setTimeout(function () {
    if (window.__booted || old || !mine || !L.length) return; say(T.bad);
    if (D.querySelector('meta[name="srv"]') && window.fetch) fetch('/api/oops', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ m: 'early: ' + L[0][0], at: L[0][1], v: '', w: innerWidth, h: innerHeight }) });
  }, 12000);
})();
