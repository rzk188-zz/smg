# 釣魚（原作 Stormcast）

原作：Stormcast，作者 YIMin0123，官方網站 https://stormcastgame.com/
原始碼：https://github.com/YIMin0123/Stormcast-GenAI-Final（commit b0812bd）
授權：已付費取得作者授權，私人試玩；公開前需再告知作者。
貓窩版改動：不連原作者伺服器，權威邏輯在本機執行，存檔存貓窩 Supabase 綁定帳號，
多人位置經貓窩 Supabase Realtime 同步。模型與音效素材經 jsDelivr CDN 載入原作倉庫檔案。
背景音樂曲目未含在原作倉庫，本版無背景音樂（環境音保留）。

魚圖（2026-12-28 全換）：628 種生物圖來自《悠游水族箱》https://feedfishs.com/zukan/ ，
負責人已取得原作者同意直接使用；原作者若不同意，整批移除。舊 400 種程序生成 3D 魚已全移除，
原有 10 種雜物保留。圖片以縮圖 256／展示 512 兩尺寸分片懶載入（games/stormcast/fish/）。
