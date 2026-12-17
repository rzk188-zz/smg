-- 喵喵暗黑錄玩家資料照本人角色（update_203）
-- 用法：小窩專案和暗黑錄專用專案各 Run 一次。
-- look = 玩家實際 hero/外觀/穿戴裝備/技能構築/戰績，天梯點名字照本人顯示。
alter table public.loststorm_ladder
  add column if not exists look jsonb;
select '暗黑錄玩家資料外觀欄位裝好了（update_203）' as result;
