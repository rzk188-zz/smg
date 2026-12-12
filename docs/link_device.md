# 連結裝置（換設備登入）・本站狀態

功能目標：已經登入的裝置發一組 6 位數連結碼，新裝置輸入後由舊裝置按「允許」，伺服器幫新裝置發一組同一個 user_id 的登入憑證，手機與電腦可以同時用同一個帳號。

## 本站目前狀態（2026/12/12）

**尚未修好。** 新裝置輸入連結碼後會顯示「數字過期」。

原因：原站的後端是自架主機，`link_poll` 由主機簽發 access_token；本站後端是 Supabase，`link_poll` 沒有簽發 access_token，前端拿到結果後誤判為過期。

## 修法備案

1. 前端：`link_poll` 回 `ok` 時，改用回傳的 refresh_token 向 Supabase Auth 換 session（`setSession`），不要直接用 access_token。
2. 後端：`link_poll` 改發 V1 格式 token（欄位：`state, access_token, expires_in, expires_at, token_type, refresh_token, user_id, prefs`）。

## 修好之前的替代方式

換手機／換設備時，在新裝置按「我有邀請碼／換手機」，輸入原本的邀請碼，暱稱填得跟原本一模一樣，就能回到原本的小窩（舊裝置會被擠掉，無法兩台同時用）。
