-- 喵喵暗黑錄專用 Supabase 專案建置（跟小窩完全分開的身分儲存）
-- 用法：新建第二個 Supabase 專案後，在「那個新專案」的 SQL Editor 整份 Run。
-- 還要在新專案後台：
--   Authentication → Providers → Email 開啟、Google 開啟
--     （Google 用同一個 Google Cloud OAuth 用戶端即可，
--       但要在 Google Cloud 已授權重新導向 URI 再加一條：
--       https://<新專案ref>.supabase.co/auth/v1/callback）
--   Authentication → URL Configuration → Site URL https://meow.haowan.pro
--     Redirect URLs 加 https://meow.haowan.pro/**
-- 之後把新專案的 Project URL 與 publishable key 給負責人填進 config.js
-- 的 LS_SUPABASE_URL / LS_SUPABASE_ANON_KEY（公開值，可以放網站上）。

create table if not exists public.loststorm_ladder (
  user_id uuid primary key,
  name text not null default '喵友',
  hero text,
  level int not null default 1 check (level between 1 and 999),
  damage bigint not null default 0,
  life bigint not null default 0,
  played_ms bigint not null default 0,
  kills bigint not null default 0,
  deaths bigint not null default 0,
  look jsonb,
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

alter table public.loststorm_ladder
  add column if not exists damage bigint not null default 0,
  add column if not exists life bigint not null default 0,
  add column if not exists played_ms bigint not null default 0,
  add column if not exists kills bigint not null default 0,
  add column if not exists deaths bigint not null default 0;

select '喵喵暗黑錄專用專案建置完成' as result;

-- 玩家資料外觀（update_203）
alter table public.loststorm_ladder
  add column if not exists look jsonb;
-- 喵喵暗黑錄天梯讀取權限修復（update_204）
-- 用法：小窩專案和暗黑錄專用專案各 Run 一次。
-- 真因：專用專案 loststorm_ladder 只給 authenticated 讀，session 過期/訪客
-- 退回 anon 角色就 401 permission denied → 天梯「暫時無法訪問」。
-- 天梯本來就是公開排名，開放 anon 只讀；寫入仍只能寫自己那列。
alter table public.loststorm_ladder enable row level security;
drop policy if exists loststorm_ladder_read on public.loststorm_ladder;
create policy loststorm_ladder_read on public.loststorm_ladder
  for select to anon, authenticated using (true);
drop policy if exists loststorm_ladder_insert on public.loststorm_ladder;
create policy loststorm_ladder_insert on public.loststorm_ladder
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists loststorm_ladder_update on public.loststorm_ladder;
create policy loststorm_ladder_update on public.loststorm_ladder
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select on public.loststorm_ladder to anon;
grant select, insert, update on public.loststorm_ladder to authenticated;
grant all on public.loststorm_ladder to service_role;
select '暗黑錄天梯讀取權限修好了（update_204）' as result;
