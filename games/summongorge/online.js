// 貓窩版不用原作者的線上帳號（2026-12-26 使用者定案：不要跟原作者同一個，
// 存檔也不跟貓窩帳號走）。不給 GAME_ONLINE，遊戲走本機存檔（save.cfg 等），
// 再由殼層橋接存進召喚峽谷自己的獨立帳號（Google／信箱註冊登入，
// 獨立遊戲後端 summongorge_saves 表，update_227）。
window.GAME_ONLINE = null;
