-- 喵喵小窩 更新 198：喵喵暗黑錄信箱註冊＋小窩綁信箱找回
-- 帳號走 Supabase Auth（信箱＋密碼），不用建新表：
--   1) 遊戲帳號獨立註冊，存檔 loststorm_saves / 天梯 loststorm_ladder
--      改綁註冊帳號（RLS 本來就認 auth.uid()，信箱帳號直接適用）。
--      舊存檔（綁小窩帳號）第一次用信箱帳號進遊戲會自動遷移。
--   2) 小窩綁信箱：把匿名帳號升級成信箱帳號，uid 不變、資料全保留，
--      換手機在入口「用信箱登入找回」就回同一個小窩。
-- 這份 SQL 只重申 197 的表與權限（冪等可重跑），確保沒跑過 197 的也能一次到位。
--
-- ⚠️ 還要在 Supabase 後台確認兩件事（SQL 改不了）：
--   Authentication → Providers → Email：開啟 Email 登入
--   Authentication → URL Configuration → Redirect URLs 加入：
--     https://meow.haowan.pro/**
--   （驗證信/重設密碼信的連結才能跳回小窩；沒加會跳回預設 Site URL）

create table if not exists public.loststorm_ladder (
  user_id uuid primary key,
  name text not null default '喵友',
  hero text,
  level int not null default 1 check (level between 1 and 999),
  updated_at timestamptz not null default now()
);
alter table public.loststorm_ladder enable row level security;
drop policy if exists loststorm_ladder_read on public.loststorm_ladder;
create policy loststorm_ladder_read on public.loststorm_ladder
  for select to authenticated using (true);
drop policy if exists loststorm_ladder_insert on public.loststorm_ladder;
create policy loststorm_ladder_insert on public.loststorm_ladder
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists loststorm_ladder_update on public.loststorm_ladder;
create policy loststorm_ladder_update on public.loststorm_ladder
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.loststorm_ladder to authenticated;
grant all on public.loststorm_ladder to service_role;

create table if not exists public.loststorm_saves (
  user_id uuid primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.loststorm_saves enable row level security;
drop policy if exists loststorm_saves_read on public.loststorm_saves;
create policy loststorm_saves_read on public.loststorm_saves
  for select to authenticated using (user_id = auth.uid());
drop policy if exists loststorm_saves_insert on public.loststorm_saves;
create policy loststorm_saves_insert on public.loststorm_saves
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists loststorm_saves_update on public.loststorm_saves;
create policy loststorm_saves_update on public.loststorm_saves
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.loststorm_saves to authenticated;
grant all on public.loststorm_saves to service_role;

select '喵喵暗黑錄信箱註冊＋小窩綁信箱完成（update_198）' as result;
