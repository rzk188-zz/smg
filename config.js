// 喵喵小窩設定：填上你自己的 Supabase 專案（這兩個值本來就是公開用的，可以放在網站上）
// 怎麼申請請看 README.md
window.MEOW_CONFIG = {
  SUPABASE_URL: "https://lgiskdxypwpkvppforym.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_xmxPoOYs-zdXmurLCQ8vSQ_naK0a6WO",
  // 自己架的新後端（搬離 Supabase 用）：填了就改連這裡，空的＝照舊連 Supabase。
  // 填之前 index.html 的 Content-Security-Policy 也要加上新網址（connect-src 要 https:// 和 wss:// 兩個，img-src、media-src 也要）
  API_URL: "",
  VAPID_PUBLIC_KEY: "BGEUUmNHL067I0tqYDezpZ5vDkxN4EyoNLMPODQSvXJSqcbNmFAy2I6txO9v1lBwcIwFXkWF-EmbK6X9BItLr5k",
};
