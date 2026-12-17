-- 喵喵小窩 更新 197：喵喵暗黑錄全站同世界＋天梯＋雲端存檔
--   1) 全站即時頻道 loststorm-world：所有登入的人都能收/發，
--      進同一個區域就看得到彼此（只顯示最近 20 人，怪物各自打）。
--   2) 天梯表 loststorm_ladder：每人一列（暱稱/職業/等級），
--      自己只能寫自己那列，大家都能看全站排名。

-- 全站頻道權限（realtime.messages 本來就開了 RLS）
do $$ begin
  if to_regclass('realtime.messages') is not null then
    execute 'drop policy if exists loststorm_world_read on realtime.messages';
    execute $p$create policy loststorm_world_read on realtime.messages for select to authenticated using (realtime.topic() = 'loststorm-world')$p$;
    execute 'drop policy if exists loststorm_world_write on realtime.messages';
    execute $p$create policy loststorm_world_write on realtime.messages for insert to authenticated with check (realtime.topic() = 'loststorm-world')$p$;
  end if;
end $$;

-- 天梯表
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


-- 雲端存檔表 loststorm_saves：小窩帳號即遊戲帳號，每人一列，
-- data 存遊戲本機存檔快照（jsonb），只能讀寫自己那列。
-- 換手機/瀏覽器登入同一個小窩帳號，進遊戲自動接回存檔。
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

select '喵喵暗黑錄全站同世界＋天梯＋雲端存檔完成（update_197）' as result;
