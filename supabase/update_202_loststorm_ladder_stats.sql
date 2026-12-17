-- 喵喵暗黑錄天梯六分頁真實數據（update_202）
-- 用法：小窩專案和暗黑錄專用專案各 Run 一次。
-- 傷害=主攻擊 DPS（原作公式）、生命=最大生命、時間=遊玩毫秒、擊殺/死亡=存檔統計。
alter table public.loststorm_ladder
  add column if not exists damage bigint not null default 0,
  add column if not exists life bigint not null default 0,
  add column if not exists played_ms bigint not null default 0,
  add column if not exists kills bigint not null default 0,
  add column if not exists deaths bigint not null default 0;
select '暗黑錄天梯數據欄位裝好了（update_202）' as result;
