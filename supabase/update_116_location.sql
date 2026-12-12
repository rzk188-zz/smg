-- 喵喵小窩 更新 116：查看定位（雙方同意才分享，開著小窩才即時更新）
--   member_loc 存每個人的最新位置；sharing=false 的人不會被看到座標。
--   只有同小窩的成員看得到彼此，自己只能寫自己的那一列。
--   可以重複跑。

create table if not exists public.member_loc (
  user_id uuid primary key,
  couple_id uuid,
  lat double precision,
  lng double precision,
  acc double precision,
  sharing boolean default false,
  updated_at timestamptz default now()
);

alter table public.member_loc enable row level security;

drop policy if exists member_loc_select on public.member_loc;
create policy member_loc_select on public.member_loc
  for select to authenticated
  using (exists (select 1 from public.members m
                 where m.user_id = auth.uid() and m.couple_id = member_loc.couple_id));

drop policy if exists member_loc_insert on public.member_loc;
create policy member_loc_insert on public.member_loc
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists member_loc_update on public.member_loc;
create policy member_loc_update on public.member_loc
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists member_loc_delete on public.member_loc;
create policy member_loc_delete on public.member_loc
  for delete to authenticated
  using (user_id = auth.uid());

-- 新版 Supabase 用 SQL 建表不自動給表權限，要自己補（不然會 permission denied）
grant select, insert, update, delete on public.member_loc to authenticated;
grant select, insert, update, delete on public.member_loc to service_role;

select '定位分享好了（update_116）' as result;
