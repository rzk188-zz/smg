-- 喵喵小窩 更新 137：玩家離開小窩，後台名字後顯示「已離開」，不要直接消失
--  原因：離開／被移出時 members 那一列直接被刪掉，後台成員列表只讀 members，
--        人就不見了（例如家人小窩裡離開的玩家）。
--  修法：
--    1. 新增 member_history：成員離開（自己離開、被創立人移出、後台移出、
--       換去別的小窩）時，用 trigger 自動記下小窩＋暱稱＋貓＋加入／離開時間。
--       不加外鍵：小窩被刪掉時不會卡住刪除，孤兒紀錄後台也不會顯示。
--    2. 已經離開的人回填：用聊天紀錄 messages（有記暱稱＋貓）、gift_got、
--       sponsor_rewards、couples.creator_name 把名字找回來；
--       還在小窩裡的人（同帳號或同暱稱）不回填，避免改過名字的人變成假的已離開。
--       （完全沒留過任何紀錄就離開的人，名字救不回來；之後離開的都會記。）
--    3. 後台（admin 函式 users＋admin.html）把已離開的人列在現任成員下面，
--       名字後標紅色「已離開」；同暱稱重新加入後就不再顯示已離開。
--  要重新部署 admin 函式，後台才會讀 member_history。可以重複執行。

create table if not exists public.member_history (
  couple_id uuid not null,
  user_id   uuid not null,
  name      text not null default '',
  cat       text not null default 'orange',
  joined_at timestamptz,
  left_at   timestamptz not null default now(),
  primary key (couple_id, user_id)
);
create index if not exists member_history_couple_idx on public.member_history (couple_id, left_at desc);
alter table public.member_history enable row level security;
-- 只給後台（service_role）讀寫；玩家端不開放
grant select, insert, update, delete on public.member_history to service_role;

-- 成員被刪掉（離開／被移出）或換小窩時，自動記一筆已離開
create or replace function public.member_history_gone() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' and new.couple_id = old.couple_id then
    return new;
  end if;
  insert into public.member_history (couple_id, user_id, name, cat, joined_at, left_at)
  values (old.couple_id, old.user_id, old.name, old.cat, old.created_at, now())
  on conflict (couple_id, user_id) do update
    set name = excluded.name, cat = excluded.cat,
        joined_at = excluded.joined_at, left_at = excluded.left_at;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;

drop trigger if exists member_history_del on public.members;
create trigger member_history_del before delete on public.members
  for each row execute function public.member_history_gone();
drop trigger if exists member_history_move on public.members;
create trigger member_history_move before update of couple_id on public.members
  for each row execute function public.member_history_gone();

-- 回填 1：聊天紀錄裡出現過、現在不在小窩裡的人（暱稱＋貓以最後一則訊息為準）
insert into public.member_history (couple_id, user_id, name, cat, joined_at, left_at)
select g.couple_id, g.sender, g.name, g.cat, g.first_at, g.last_at
  from (select couple_id, sender,
               (array_agg(name order by created_at desc))[1] as name,
               (array_agg(cat  order by created_at desc))[1] as cat,
               min(created_at) as first_at, max(created_at) as last_at
          from public.messages
         where name <> ''
         group by couple_id, sender) g
 where exists (select 1 from public.couples c where c.id = g.couple_id)
   and not exists (select 1 from public.members m
                    where m.couple_id = g.couple_id
                      and (m.user_id = g.sender or m.name = g.name))
on conflict (couple_id, user_id) do nothing;

-- 回填 2：限定禮物紀錄 gift_got（沒聊過天但領過禮物的人）
insert into public.member_history (couple_id, user_id, name, cat, joined_at, left_at)
select g.couple_id, g.uid, g.name, 'orange', min(g.at), max(g.at)
  from public.gift_got g
 where g.uid is not null and g.name <> ''
   and exists (select 1 from public.couples c where c.id = g.couple_id)
   and not exists (select 1 from public.members m
                    where m.couple_id = g.couple_id
                      and (m.user_id = g.uid or m.name = g.name))
 group by g.couple_id, g.uid, g.name
on conflict (couple_id, user_id) do nothing;

-- 回填 3：贊助紀錄（update_135 之後有記小窩＋暱稱；表或欄位不存在就跳過）
do $$
begin
  if to_regclass('public.sponsor_rewards') is not null
     and exists (select 1 from information_schema.columns
                  where table_schema = 'public' and table_name = 'sponsor_rewards'
                    and column_name = 'couple_id') then
    insert into public.member_history (couple_id, user_id, name, cat, joined_at, left_at)
    select r.couple_id, r.user_id, r.name, 'orange', min(r.updated_at), max(r.updated_at)
      from public.sponsor_rewards r
     where r.couple_id is not null and coalesce(r.name, '') <> ''
       and exists (select 1 from public.couples c where c.id = r.couple_id)
       and not exists (select 1 from public.members m
                        where m.couple_id = r.couple_id
                          and (m.user_id = r.user_id or m.name = r.name))
     group by r.couple_id, r.user_id, r.name
    on conflict (couple_id, user_id) do nothing;
  end if;
end $$;

-- 回填 4：綁定的創立人已經離開（update_136 的 creator_name；欄位不存在就跳過）
do $$
begin
  if exists (select 1 from information_schema.columns
              where table_schema = 'public' and table_name = 'couples'
                and column_name = 'creator_uid') then
    insert into public.member_history (couple_id, user_id, name, cat, joined_at, left_at)
    select c.id, c.creator_uid, c.creator_name, 'orange', c.created_at, now()
      from public.couples c
     where c.creator_uid is not null and coalesce(c.creator_name, '') <> ''
       and not exists (select 1 from public.members m
                        where m.couple_id = c.id
                          and (m.user_id = c.creator_uid or m.name = c.creator_name))
    on conflict (couple_id, user_id) do nothing;
  end if;
end $$;

-- 清掉小窩已刪除的孤兒紀錄
delete from public.member_history h
 where not exists (select 1 from public.couples c where c.id = h.couple_id);

select '玩家離開會記下來，後台顯示已離開、不再消失（update_137）' as result;
