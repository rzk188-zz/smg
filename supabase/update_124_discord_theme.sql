-- 喵喵小窩 更新 124：Discord /小窩 卡片同步整體風格
--   discord_links 加 theme 欄位，存玩家個人整體風格（mw_theme），
--   前端同步等級時一併傳入；卡片以打指令者自己的主題渲染。
--   可以重複跑。沒跑也不會壞：卡片維持夜間主題，跑完重新整理小窩就會同步。

alter table public.discord_links add column if not exists theme text;

select 'Discord 卡片主題欄位好了（update_124）' as result;
