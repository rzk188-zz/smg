# 貓窩（smg 自架版）・維護說明

這是負責人自己架設的「喵喵小窩」版本，2026/12/12 開張。
網站：https://meow.haowan.pro/（GitHub Pages，`main` 分支根目錄）
倉庫：`rzk188-zz/smg`（公開）

「喵喵小窩」原由 [jeanlike-catanddog](https://github.com/jeanlike-catanddog) 與 AI 工具（Claude）協作開發，後期由 [YouCheng0617](https://github.com/YouCheng0617) 一起合作。本站是自架版本，網站與資料庫由本站負責人自行維護，原作者標示保留在 README 與網站聲明頁。

## 架構

- 純前端 PWA：`index.html` 載入所有 js/css，檔案後面的 `?v=` 版本參數由 `tools/bump.py` 產生。
- 後端：負責人自己的 Supabase 專案（匿名登入＋Postgres＋Realtime）。`config.js` 只放 Project URL 與 publishable key（本來就是公開值）。
- 資料庫建立：`supabase/all.sql`（setup 與各 update 依序合併）。新版 Supabase 用 SQL 建表後不會自動給表權限，要另外 grant（usage on schema public、DML on all tables、usage/select on sequences、default privileges，皆 to anon, authenticated）。
- `index.html` 的 CSP 網域要跟著 Supabase 專案走（img／media／connect 的 https＋wss）。


## 原始碼保護（2026-12-22 起）

- 本站目錄裡的 JS/CSS/HTML 是混淆壓縮後的公開版，**不要直接改**（改了下次建置會被蓋掉）。
- 可讀原始碼在 `~/workspace/meow-nest-private-src/`（不在倉庫、不推送；含根目錄與 `games/*.js` 的 JS/CSS/HTML）。
- 改版流程：改 private-src → `node tools/protect.mjs`（產生混淆版回本站目錄）→ `python3 tools/bump.py` → 推送改到的檔案。
- `guard.js` 擋右鍵/F12/Ctrl+U 等（輸入框不擋）；新頁面要保護就加 `<script src="guard.js">`。
- 子目錄遊戲本體（`games/kanpai/`、`games/stormcast/`、`games/loststorm/` 等）與 `supabase/` 不在保護範圍。

## 安全規則

- **絕對不要**把 service_role／secret key、資料庫密碼、任何帳號密碼寫進檔案或 commit；publishable key 是公開值，可以放在 `config.js`。
- 這是公開倉庫：不要把任何小窩的邀請碼、使用者資料、負責人個人資料寫進檔案或 commit。
- 只推到這個倉庫（`rzk188-zz/smg`）。

## 發布注意

- 改了帶 `?v=` 的檔案（`config.js`、`app.js` 等）要同步 bump 版本參數，並更新 `sw.js` 的 `CACHE` 版本，否則手機會吃到舊快取（service worker 對帶版本參數的檔案是 cache-first）。
- `index.html` 與 `about.html` 是 network-first，改完重新整理就會更新，不用 bump。
- 有使用者看得到的改動，在 `changelog.js` 最上面加一則（id 要新、不能重複）。

## 負責人設定

建好小窩後，到 Supabase SQL Editor 執行（把邀請碼換成自己的）：

```sql
update public.couples set is_owner = true where code = upper('邀請碼');
```

重新打開網站就會變成負責人後台。

## 已知問題

- **連結裝置（換設備登入）**：新裝置輸入連結碼後會顯示「數字過期」。原因是後端 `link_poll` 在 Supabase 上沒有主機簽發 access_token，前端誤判過期。修法備案：前端以 refresh_token 換 session，`link_poll` 改發 V1 格式 token。細節見 `docs/link_device.md`。修好之前，換手機請用「邀請碼＋一模一樣的暱稱」重新加入。
- **推播通知**：選用功能，尚未設定（需 VAPID 金鑰＋Edge Function `push`＋Database Webhook，步驟見 README）。

## 近期本站設定（2026-12-12）

- 自訂網域 `meow.haowan.pro`（Cloudflare DNS CNAME 指向 GitHub Pages，Enforce HTTPS 已開啟）；舊 github.io 網址會跳轉。換網域後主畫面圖示、登入與推播需在新網域重新設定。
- 背景音樂直接播 `sounds/bgm.mp3`（不用嵌入播放器），以音效引擎播放、不顯示手機媒體資訊；新玩家預設音量 10%，玩家調整後會記住。iOS 需一次點擊互動才出聲。
- 小改動預設不跳更新公告；文案稱呼一律用「負責人」。
- 網站聲明入口目前隱藏（`about.html` 頁面保留、可恢復）。
