# 連結裝置（換設備登入）・本站狀態

功能目標：已經登入的裝置發一組 6 位數連結碼，新裝置輸入後由舊裝置按「允許」，伺服器幫新裝置發一組同一個 user_id 的登入憑證，手機與電腦可以同時用同一個帳號。

## 本站目前狀態（2026/12/13 第二輪修復）

**前端已修好；後端要跑 `supabase/update_122_link_token_lowercase.sql` 之後才會通。**
（update_121 已跑過的話，122 是接著跑的修正，兩份不衝突。）

壞掉的原因（兩個匿名帳號 API 實測＋GoTrue 原始碼確認）：

1. 原站的後端是自架主機，`link_poll` 由主機簽發 access_token；本站後端是 Supabase，`link_poll` 只回 `state: ok`＋refresh_token，前端只認 access_token 就繼續輪詢，下一輪後端已是 done 回 none，畫面誤判「數字過期」。（update_121＋前端已修）
2. 舊版 `link_poll` 發的 refresh token 是 43 字；Supabase Auth 的 V1 token 是 12 字，43 字會被當 V2 解析失敗。（update_121 已修）
3. **update_121 改發 12 字大小寫英數還是不夠：GoTrue 的格式驗證是 `^[a-z0-9]{12}$`，只收小寫＋數字**（`internal/api/token_refresh.go` 的 `legacyRefreshTokenPattern`），它自己發的 token 也只有小寫＋數字。12 字大小寫英數幾乎一定含大寫，換 session 時在格式驗證就被擋，回 400 `validation_failed`「Refresh token is not valid」，根本還沒查資料庫。對照實測：假的小寫 12 字 token 回 `refresh_token_not_found`（有進到查表），含大寫的假 token 回 `validation_failed`。

## 修法（已實作）

1. 前端（app.js／data.js）：`link_poll` 回 `ok` 時，用回傳的 refresh_token 向 Supabase Auth 換 session（`refreshSession`），並確認換到的 user_id 和回傳的一致；自架主機／mock 直接回 access_token 時照舊 `setSession`。
2. 後端（update_122）：`link_poll` 改發 12 字「小寫＋數字」refresh token（隨機產生、撞號重抽），session 與 refresh_tokens 那列補齊成 GoTrue 自己建的樣子（`instance_id` 全零 UUID、`aal='aal1'`、時間戳），並清掉 update_121 期間發出的含大寫廢 token。其餘流程不變：6 位數字 5 分鐘有效、只能用一次、要舊裝置按「允許」、輸錯次數有限制（uid 10 分鐘 5 次等）。

驗證方式：負責人跑完 update_122 後，用兩個匿名帳號跑完整流程（建測試小窩→link_new→link_claim→link_approve→link_poll→refresh_token 換 session→確認 user_id 一致），測完刪測試小窩。

## 替代方式

換手機／換設備時，也可以在新裝置按「我有邀請碼／換手機」，輸入原本的邀請碼，暱稱填得跟原本一模一樣，就能回到原本的小窩（舊裝置會被擠掉，無法兩台同時用）。
