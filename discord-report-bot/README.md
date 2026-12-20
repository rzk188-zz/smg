# 貓窩 Discord 回報問題＋客服頻道機器人

#回報問題 頻道裡放一則置頂訊息，兩顆按鈕：

- **🐛 回報問題**：玩家點了跳表單（類型／描述／裝置／時間或截圖連結），送出後機器人在頻道貼出整理好的回報，負責人可以用「✅ 已處理／🔍 處理中」按鈕標記狀態。
- **🎧 開客服頻道**：點了幫玩家開一個私人文字頻道（只有開單者和管理員看得到），在裡面直接聊、貼截圖，解決後按「🔒 關閉客服頻道」刪掉。同一個人同時只能有一個客服頻道。

架構是 Discord Interactions → Cloudflare Worker（免費、不用主機常駐）。

---

## 第一步：建 Discord 機器人

1. 開 [Discord Developer Portal](https://discord.com/developers/applications) → **New Application**，名字填「貓窩」。
2. 左邊 **Bot** → **Add Bot** → 按 **Reset Token** 複製 **Bot Token**。
   - ⚠️ Token 等同機器人密碼，**不要貼到聊天、不要公開**，等下直接貼到 Cloudflare。
3. 左邊 **General Information** → 複製 **Public Key**（這個可以公開，但一樣等下貼 Cloudflare 就好）。
4. 左邊 **OAuth2 → URL Generator**：
   - Scopes 勾 `bot` 和 `applications.commands`
   - Bot Permissions 勾：**Manage Channels**（開／關客服頻道需要）、**Send Messages**、**Embed Links**、**Read Message History**
   - 複製產生的網址，瀏覽器打開，把機器人邀請進你的伺服器。

## 第二步：複製頻道／分類／角色 ID

1. Discord **使用者設定 → 進階 → 開發者模式** 打開。
2. 右鍵點 **#回報問題** 頻道 → **複製頻道 ID**。
3. （選填）客服頻道想放在哪個分類下：右鍵點該**分類** → **複製分類 ID**。
4. （選填）想讓管理員角色看得到所有客服頻道：**伺服器設定 → 角色**，右鍵點管理員角色 → **複製角色 ID**。

## 第三步：建 Cloudflare Worker

1. 開 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages → Create → Worker**，名字隨意（例 `meow-report-bot`），按 Deploy。
2. 進 Worker → **Edit code**，把預設程式全刪，貼上本資料夾 `worker.js` 的全部內容 → **Deploy**。
3. Worker → **Settings → Variables and Secrets**，新增：

   | 名稱 | 值 | 類型 |
   |---|---|---|
   | `DISCORD_PUBLIC_KEY` | 第一步複製的 Public Key | Text |
   | `DISCORD_BOT_TOKEN` | 第一步複製的 Bot Token | **Secret** |
   | `REPORT_CHANNEL_ID` | #回報問題 頻道 ID | Text |
   | `SETUP_KEY` | 自己想一串密碼（英文數字，長一點） | **Secret** |
   | `SUPPORT_CATEGORY_ID` | 客服分類 ID（選填） | Text |
   | `SUPPORT_ROLE_ID` | 管理員角色 ID（選填） | Text |

4. 記下 Worker 網址，長得像 `https://meow-report-bot.你的帳號.workers.dev`。

## 第四步：把 Worker 接上 Discord

1. 回 Discord Developer Portal → 你的 Application → **General Information**。
2. **Interactions Endpoint URL** 填 Worker 網址 + `/interactions`，例：
   `https://meow-report-bot.你的帳號.workers.dev/interactions`
3. 按 **Save Changes**。Discord 會立刻送一個驗證請求，存得起來就代表接通了；存不起來看下面常見錯誤。

## 第五步：貼出按鈕訊息

1. 瀏覽器開：Worker 網址 + `/setup?key=你的SETUP_KEY`
   例：`https://meow-report-bot.你的帳號.workers.dev/setup?key=abc123`
2. 看到 `{"ok":true,...}` 就成功了，去 #回報問題 頻道把那則訊息**釘選**起來。
   - 重複開這個網址不會重複貼，會回 `already:true`。

## 測試

1. 在 #回報問題 點「🐛 回報問題」→ 填表單送出 → 頻道出現整理好的回報，你收到「收到你的回報了」的私人回覆。
2. 點回報下面的「🔍 處理中」→ 變黃色；「✅ 已處理」→ 變綠色。
3. 點「🎧 開客服頻道」→ 出現私人頻道 `客服-你的名字`，別人看不到；再點一次會提示你已經有了。
4. 在客服頻道點「🔒 關閉客服頻道」→ 5 秒後頻道刪除。

## 常見錯誤

- **Interactions Endpoint URL 存不起來**：多半是 `DISCORD_PUBLIC_KEY` 貼錯，或 Worker 還沒 Deploy 最新版。確認 Public Key 沒有多空格、Worker 網址結尾是 `/interactions`。
- **點按鈕沒反應／「互動失敗」**：Worker 掛了或網址改了。到 Cloudflare Worker → Logs 看錯誤。
- **回報送出失敗（403）**：機器人在 #回報問題 沒有 Send Messages／Embed Links 權限，或頻道權限覆寫擋住了。檢查頻道權限裡機器人角色的設定。
- **客服頻道開不起來**：機器人缺 **Manage Channels** 權限（第一步邀請時要勾；已邀請的到伺服器設定 → 角色 → 機器人角色補勾），或 `SUPPORT_CATEGORY_ID` 填錯（填成頻道 ID 而不是分類 ID）。
- **/setup 回 403**：網址裡的 `key` 和 Cloudflare 設的 `SETUP_KEY` 不一樣。
- **/setup 回 discord_404**：`REPORT_CHANNEL_ID` 填錯，或機器人不在這個伺服器。
- **換了 Token**：Bot Token 重設後，記得回 Cloudflare 更新 `DISCORD_BOT_TOKEN`。
