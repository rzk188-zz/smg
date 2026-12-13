# 喵喵小窩 Discord 機器人常駐在線 ＋ /小窩 指令

讓等級同步的 Bot 一直顯示「在線」，狀態文字預設「在喵喵小窩玩耍 🐾」，
並提供 `/小窩` 斜線指令：玩家在 Discord 打 `/小窩`，Bot 會公開回覆一張圖片卡，
顯示自己小窩的成員貓、名字、狀態與親密等級稱號。
卡片是**遊戲本身渲染截圖**：機器人用 Chrome headless 開網站的 `card.html`，
頁面直接用遊戲同一份 DOM/CSS/JS（`app.js` 舞台與稱號牌、`style.css`、Cubic11 字體）渲染，
多幀截圖合成 animated WebP（25fps；翅膀拍動、光環浮動、星光閃爍都是遊戲 CSS 動畫），跟遊戲內完全一樣，Discord 附件會直接播放動畫（APNG 在 Discord 只顯示第一幀，只留作備援）。
找不到 Chrome 或截圖失敗時自動退回 SVG 版（外觀會有差異），log 會提示安裝 Chrome。
這支程式**不碰身分組**；等級同步還是由 Supabase Edge Function 處理，兩邊用同一支 Bot Token、互不影響。
`/小窩` 的資料也向同一個 Edge Function 拿（帶 Bot Token 驗證），Mac 上不需要放任何 Supabase 金鑰。

跑在你自己的 Mac mini 上即可（跟麥塊伺服器同一台沒問題，幾乎不吃資源）。

## 1. 安裝 Node 與 Chrome（只要一次）

`/小窩` 截圖需要 **Google Chrome**（Chromium / Microsoft Edge / Brave / Arc 也可以，
程式會自動找；都沒有就到 https://www.google.com/chrome 下載安裝）。
找不到瀏覽器時卡片會退回 SVG 版，log 會提示。

需要 **Node 22 以上**。打開「終端機」檢查：

```bash
node --version
```

- 有顯示 `v22` 以上（例如 v22.x、v24.x）→ 跳到下一步。
- 沒有 Node 或版本太舊 → 到 https://nodejs.org 下載 macOS 的 **LTS** 版安裝（Apple Silicon 選 arm64），裝完重開終端機再檢查一次。

不用 `npm install`，這支程式沒有任何套件相依。

## 2. 設定 Bot Token（用 token.txt，最簡單）

在 `presence.mjs` **同一個資料夾**放一個名叫 `token.txt` 的純文字檔，**第一行貼上 Bot Token** 就好，不用加任何前綴：

```
貼上你的BotToken
```

zip 裡已經附了一個空的 `token.txt`，直接打開貼上存檔即可。如果沒有，任選一種建法：

- **文字編輯**：打開「文字編輯」→ 格式 → 製作純文字格式 → 貼上 Token → 存檔到這個資料夾，檔名 `token.txt`（不要存成 .rtf）。
- **Finder**：在資料夾裡按右鍵新增文字檔（若有此選項），改名 `token.txt` 後打開貼上。

- Token 就是等級同步設定時在 Discord Developer Portal → Bot → Reset Token 拿到的那串（跟 Supabase Secrets 裡的 `DISCORD_BOT_TOKEN` 同一支）。
- ⚠️ Token 不要貼到聊天、不要上傳 GitHub、不要給任何人。`token.txt` 只放在你自己的 Mac 上。

### 進階選項（.env）

想改狀態文字或燈號才需要 `.env`。讀取順序是：環境變數 > `.env` > `token.txt`，三選一即可，不要同時放不同 Token 免得搞混。

在同資料夾建 `.env`（Finder 會擋開頭是點的檔名，可用終端機 `cp .env.example .env`），內容例如：

```
DISCORD_BOT_TOKEN=貼上你的BotToken
DISCORD_ACTIVITY=在喵喵小窩玩耍 🐾
DISCORD_STATUS=online
```

`DISCORD_STATUS` 可填 `idle`（閒置黃燈）或 `dnd`（勿擾紅燈），不加就是 `online` 綠燈。也可以不用檔案，啟動前在終端機打 `export DISCORD_BOT_TOKEN=你的BotToken`。

## 2.5 設定伺服器 ID（guild.txt，讓 /小窩 立刻可用）

在 `presence.mjs` 同一個資料夾放 `guild.txt`（zip 裡已附空的），第一行貼上**伺服器 ID**（一串數字）：

- Discord 設定 → 進階 → 開啟「開發者模式」→ 在伺服器圖示上按右鍵 →「複製伺服器 ID」。
- 這串跟 Supabase Secrets 裡的 `DISCORD_GUILD_ID` 是同一個值。
- 伺服器 ID 不是密碼，可以放心貼。

有填：`/小窩` 註冊成伺服器指令，啟動後**立刻可用**。
沒填：改註冊全域指令，Discord 可能要一段時間（最久約 1 小時）才會顯示，功能一樣。

> 如果啟動 log 顯示指令已註冊、但在 Discord 打 `/` 看不到「小窩」：
> 可能是當初邀請 Bot 時沒勾 `applications.commands` scope。
> 到 Developer Portal → OAuth2 → URL Generator，scopes 勾 `bot` 和 `applications.commands`、
> permissions 勾 Manage Roles，用產生的連結重新邀請一次（不會踢掉 Bot、不影響身分組）。

## 3. 啟動

```bash
cd ~/discord-presence   # 換成你放這個資料夾的位置
node presence.mjs
```

看到 `✅ 已上線：機器人名字` 就成功了，去 Discord 看 Bot 應該變成綠燈在線。
啟動第一行 log 會印版本標記與 Chrome 偵測結果（例如 `card v2026-12-13-shot25fps-seek-theme-font-hat-outfit，Chrome：/Applications/Google Chrome.app/...`），
每次 `/小窩` 回覆也會印格式/尺寸/大小/方法（例如 `WebP 1170x960，…KB，轉檔 chrome截圖，card v2026-12-13-shot25fps-seek-theme-font-hat-outfit`）；
更新後看不到這行、或版本對不上，就是還在跑舊版（舊程序沒停、或覆蓋錯資料夾）。
斷線（網路閃斷、Discord 維護）會自動重連，不用管它。

**停止**：在終端機按 `Ctrl+C`，Bot 就會下線。

## 4. 開機自動啟動（launchd，建議）

不想每次開機手動跑，用 macOS 內建的 launchd。步驟：

1. 先確認 Node 的完整路徑，在終端機打 `which node`（Apple Silicon 通常是 `/opt/homebrew/bin/node`，官網安裝版通常是 `/usr/local/bin/node`）。
2. 把下面內容存成 `~/Library/LaunchAgents/pro.haowan.meow-presence.plist`，把三個「換成你的」改好：
   - Node 路徑（上一步查到的）
   - 資料夾路徑（你放 `presence.mjs` 和 `token.txt` 的位置）
   - 使用者名稱（終端機打 `whoami` 可查）

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>pro.haowan.meow-presence</string>
  <key>ProgramArguments</key>
  <array>
    <string>/opt/homebrew/bin/node</string>
    <string>/Users/換成你的使用者名稱/discord-presence/presence.mjs</string>
  </array>
  <key>WorkingDirectory</key>
  <string>/Users/換成你的使用者名稱/discord-presence</string>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <true/>
  <key>StandardOutPath</key>
  <string>/Users/換成你的使用者名稱/discord-presence/presence.log</string>
  <key>StandardErrorPath</key>
  <string>/Users/換成你的使用者名稱/discord-presence/presence.log</string>
</dict>
</plist>
```

3. 載入並立刻啟動：

```bash
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/pro.haowan.meow-presence.plist
```

之後開機登入就會自動跑，程式掛掉也會自動重啟（KeepAlive）。log 在資料夾裡的 `presence.log`。

**停止自動啟動**：

```bash
launchctl bootout gui/$(id -u)/pro.haowan.meow-presence
```

改了 `token.txt` 或 `.env`（例如換狀態文字）之後，先 bootout 再重新 bootstrap 一次才會生效。

## 從舊版升級（已有常駐程式的人）

1. 下載新版 zip，解壓後把 `presence.mjs`、`card.mjs`、`README.md` 和整個 `fonts/` 資料夾
   覆蓋到原本的資料夾（`token.txt` 不要覆蓋，裡面是你的 Token；`guild.txt` 打開貼上伺服器 ID）。
   `fonts/` 是遊戲字體（Cubic 11），`/小窩` 卡片產圖時會用，缺了會退回系統字、跟遊戲不一樣。
2. 到 Supabase → Edge Functions → `discord`，把新版 `index.ts` 整份貼上重新 Deploy
   （Secrets 不用重設）。沒做這步的話，`/小窩` 會回「產生失敗」。
3. 重啟常駐程式：手動跑的按 Ctrl+C 後再 `node presence.mjs`；
   launchd 的先 `launchctl bootout gui/$(id -u)/pro.haowan.meow-presence` 再重新 bootstrap。
4. log 看到「✅ /小窩 指令已註冊」後，到 Discord 打 `/小窩` 測試。

## 注意事項

- **同一支 Bot Token 可以同時給兩邊用**：Supabase Edge Function（換身分組）和這支常駐程式（顯示在線）互不衝突，不用另外建 Bot。
- **不要在兩台電腦同時跑這支常駐程式**：兩邊會互相踢下線、一直重連。只在 Mac mini 上跑一份就好。
- Mac 睡眠或關機時 Bot 就會離線（等級同步不受影響，Edge Function 在雲端照常運作）。想一直亮著，Mac 的「系統設定 → 節能」把自動睡眠關掉即可。
- 如果啟動時出現「Bot Token 無效（4004）」：代表 `token.txt` 裡的 Token 不對或已被 Reset 換掉，重新複製正確的 Token 再啟動。
- 之後如果在 Developer Portal 按了 Reset Token，Supabase Secrets 和這裡的 `token.txt` **兩邊都要更新**。

## 故障排除

- **/小窩 圖片跟遊戲內不一樣**：先看 log——啟動第一行要有
  `card v2026-12-13-shot25fps-seek-theme-font-hat-outfit` 且 Chrome 有找到路徑，打 `/小窩` 後 log 要顯示
  `WebP …，轉檔 chrome截圖，card v2026-12-13-shot25fps-seek-theme-font-hat-outfit`，這才是遊戲本身渲染截圖。
  若 log 顯示「找不到 Chrome」或「Chrome 截圖失敗，改用 SVG 版」，
  安裝 Google Chrome 後重啟常駐程式即可；截圖失敗原因 log 會寫。
  若完全沒有版本標記，就是舊程序還在跑（launchd 要先 bootout 再 bootstrap，
  只覆蓋檔案不會讓已啟動的程序換新版），或覆蓋到了別的資料夾。
  更新時覆蓋 `presence.mjs`、`shot.mjs`、`card.mjs`（`token.txt`/`guild.txt` 不要覆蓋）。
- **/小窩 整體風格/字體沒跟著遊戲**：主題與字體是個人設定，同步鏈有三段——
  Supabase 先跑 `supabase/update_124_discord_theme.sql`（一份含 theme＋font 兩欄）、
  Edge Function `discord` 重新部署新版、
  常駐程式更新到 `card v2026-12-13-shot25fps-seek-theme-font-hat-outfit`；之後打開小窩
  （或切換一次整體風格/字體）就會把設定同步上去，log 會印「主題 xxx，字體 xxx」。
  沒同步過時卡片維持夜間主題＋像素字。SVG 備援版（找不到 Chrome 時）只支援主題色、
  字體固定像素字，裝 Chrome 走截圖版才會跟著粉圓/清松等字體。
- **/小窩 回「產生失敗」**：看終端機或 `presence.log` 的錯誤訊息；
  若寫所有轉法都失敗，確認是在 Mac 上跑（sips/swift/qlmanage 都是 macOS 內建），
  並確認 Supabase `discord` Edge Function 已部署新版。
