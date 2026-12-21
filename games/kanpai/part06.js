(function(){
/* Threads / IG / FB / LINE in-app browsers can't keep the game offline (no service worker), so every visit downloads it
   again. Tell the player how to open it in their real browser, where it opens instantly from the second time on. */
var ua=navigator.userAgent||'',ia=/Barcelona|Instagram|FBAN|FBAV|FB_IAB|Line\/|MicroMessenger/i.test(ua),ios=/iPhone|iPad|iPod/.test(ua);
if(ia){var h=document.getElementById('bootIA');h.innerHTML=(ios?'建議點右下角「⋯」或分享鈕，選<b>用 Safari 開啟</b>，之後打開會快很多':'建議點右上角「⋮」，選<b>用瀏覽器開啟</b>，之後打開會快很多')+'<br><span style="opacity:.7">For faster loading, open this page in '+(ios?'Safari':'your browser')+'.</span>';h.style.display='block'}
setTimeout(function(){var b=document.getElementById('bootR');if(b)b.style.display='block'},15000)})()