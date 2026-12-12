# 連結裝置（換設備登入）・本站狀態

功能目標：已經登入的裝置發一組 6 位數連結碼，新裝置輸入後由舊裝置按「允許」，伺服器幫新裝置發一組同一個 user_id 的登入憑證，手機與電腦可以同時用同一個帳號。

## 本站目前狀態（2026/12/12 修復）

**前端已修好；後端要跑 `supabase/update_121_link_token_v1.sql` 之後才會通。**

之前壞掉的原因（2026-12-12 兩個匿名帳號 API 實測確認）：

1. 原站的後端是自架主機，`link_poll` 由主機簽發 access_token；本站後端是 Supabase，`link_poll` 只回 `state: ok`＋refresh_token，前端只認 access_token 就繼續輪詢，下一輪後端已是 done 回 none，畫面誤判「數字過期」。
2. 舊版 `link_poll` 發的 refresh token 是 43 字；本站 Supabase Auth 用 V1 格式（12 字英數），43 字拿去換 session 會被回「Refresh token is not valid」。

## 修法（已實作）

1. 前端（app.js／data.js）：`link_poll` 回 `ok` 時，用回傳的 refresh_token 向 Supabase Auth 換 session（`refreshSession`），並確認換到的 user_id 和回傳的一致；自架主機／mock 直接回 access_token 時照舊 `setSession`。
2. 後端（update_121）：`link_poll` 改發 V1 格式 refresh token（12 字英數，隨機產生、撞號重抽），其餘流程不變：6 位數字 5 分鐘有效、只能用一次、要舊裝置按「允許」、輸錯次數有限制（uid 10 分鐘 5 次等）。

## 替代方式

換手機／換設備時，也可以在新裝置按「我有邀請碼／換手機」，輸入原本的邀請碼，暱稱填得跟原本一模一樣，就能回到原本的小窩（舊裝置會被擠掉，無法兩台同時用）。
