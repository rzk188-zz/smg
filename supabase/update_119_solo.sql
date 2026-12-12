-- 喵喵小窩 更新 119：我的單人區（雙人小窩裡的私人空間）
--   solo_state 每個人一列，存自己的今日小目標與私人記事。
--   只有本人看得到、寫得了自己的那一列，另一半也看不到。
--   可以重複跑。

create table if not exists public.solo_state (
  user_id uuid primary key,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.solo_state enable row level security;

drop policy if exists solo_state_select on public.solo_state;
create policy solo_state_select on public.solo_state
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists solo_state_insert on public.solo_state;
create policy solo_state_insert on public.solo_state
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists solo_state_update on public.solo_state;
create policy solo_state_update on public.solo_state
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists solo_state_delete on public.solo_state;
create policy solo_state_delete on public.solo_state
  for delete to authenticated
  using (user_id = auth.uid());

-- 新版 Supabase 用 SQL 建表不自動給表權限，要自己補（不然會 permission denied）
grant select, insert, update, delete on public.solo_state to authenticated;
grant select, insert, update, delete on public.solo_state to service_role;

select '我的單人區好了（update_119）' as result;
