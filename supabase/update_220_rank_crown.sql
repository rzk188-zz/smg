-- 喵喵小窩 更新 220：贊助皇冠（四色服飾＋徽章）排行榜顯示（同 update_219 版 lv_rank／lv_rank_week）
--   lv_rank()／lv_rank_week() 的 who 每人多回 badge：
--   有發放過 NT$99／199（sponsor_rewards tier=1 或 4）且沒選不使用時，選了皇冠徽章回 crownA~D、沒選回 'fish'，前端在名字後顯示皇冠圖／🐟；其他回 null。outfit.hat 白名單加 crownA~D，其他小窩排行榜貓戴皇冠。
--   399／699 不再有徽章。含 update_217 聖誕服飾、131 服飾、130 選用稱號與 126 表情，沒跑過舊的直接跑這份就好。可以重複跑。
--   nameColor：有贊助 NT$199（sponsor_rewards tier=4）且在「設定 → 名字顏色」選過（mood state.nameColors[uid]）才回，格式白名單驗證。
--   沒跑也不會壞：自己那列名字顏色即時顯示，其他小窩名字暫時沒顏色。

create table if not exists public.sponsor_rewards (
  user_id uuid not null,
  tier int not null check (tier between 1 and 4),
  amount int not null default 0 check (amount >= 0),
  note text not null default '' check (char_length(note) <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, tier)
);
alter table public.sponsor_rewards enable row level security;
-- 既有表 tier check 是 1..3，放寬到 4（NT$199 名字顏色級距）
do $$ declare c text; begin
  for c in select conname from pg_constraint where conrelid='public.sponsor_rewards'::regclass and contype='c' and pg_get_constraintdef(oid) like '%tier%' loop
    execute format('alter table public.sponsor_rewards drop constraint %I', c);
  end loop;
  alter table public.sponsor_rewards add constraint sponsor_rewards_tier_check check (tier between 1 and 4);
exception when duplicate_object then null; end $$;
grant select, insert, update, delete on public.sponsor_rewards to service_role;

create or replace function public.lv_rank() returns json
language plpgsql security definer set search_path = public as $$
declare cid uuid := my_couple(); md text; res json;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if cid is null then raise exception 'not_member'; end if;
  md := coalesce((select state->>'mode' from game_state where couple_id = cid and game = 'room'), 'couple');
  with x as (
    select g.couple_id, case when jsonb_typeof(g.state->'hearts') = 'number' then least(floor((g.state->>'hearts')::numeric), 99999999)::int else 0 end as h
    from game_state g join couples c on c.id = g.couple_id and not (nest_vip(c.id) and not c.rank_ok)
    where g.game = 'moqi'
      and coalesce((select r.state->>'mode' from game_state r where r.couple_id = g.couple_id and r.game = 'room'), 'couple') = md
      and (select count(*) from members m where m.couple_id = g.couple_id) between case when md = 'solo' then 1 else 2 end and case when md = 'family' then 6 when md = 'solo' then 1 else 2 end
  ), r as (select couple_id, h, rank() over (order by h desc) as rk from x where h > 0)
  select json_build_object('mode', md, 'total', (select count(*) from r),
    'owner', nest_vip(cid) and not coalesce((select rank_ok from couples where id = cid), false), 'vip', coalesce((select vip and not is_owner from couples where id = cid), false),
    'top', coalesce((select json_agg(json_build_object('rk', t.rk, 'h', t.h, 'me', t.couple_id = cid,
        'wing', (select case when w.state->>'wing' = 'devil' then 'devil' else 'angel' end from game_state w where w.couple_id = t.couple_id and w.game = 'room'),
        'wc', (select case when w.state->>'wc' in ('gold','pink','galaxy','mint','rainbow') then w.state->>'wc' else 'gold' end from game_state w where w.couple_id = t.couple_id and w.game = 'room'),
        'dc', (select case when w.state->>'dc' in ('red','purple','blue','gold','pink','green') then w.state->>'dc' else 'red' end from game_state w where w.couple_id = t.couple_id and w.game = 'room'),
        'ttl', (select case when jsonb_typeof(w.state->'ttl') = 'number' and (w.state->>'ttl')::numeric in (1,2,3,4,5,6,7,8,9,10,11,12,40) then (w.state->>'ttl')::int end from game_state w where w.couple_id = t.couple_id and w.game = 'room'),
        'who', (select json_agg(json_build_object('name', left(m.name, 1) || '＊', 'cat', m.cat, 'badge', case
            when coalesce((select gs.state->'badges'->>m.user_id::text from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood'), '') <> 'none'
             and exists (select 1 from sponsor_rewards sr where sr.user_id = m.user_id and sr.tier in (1,4))
            then case when (select gs.state->'badges'->>m.user_id::text from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood') in ('crownA','crownB','crownC','crownD')
              then (select gs.state->'badges'->>m.user_id::text from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood') else 'fish' end end, 'nameColor', case
            when exists (select 1 from sponsor_rewards sr where sr.user_id = m.user_id and sr.tier = 4)
             and coalesce((select gs.state->'nameColors'->>m.user_id::text from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood'), '') ~ '^(pinkorange|bluepurple|gold|mintsky|sakura|galaxy|rainbow|mint|sky|grape|rose|cocoa|#[0-9a-fA-F]{6}|#[0-9a-fA-F]{6}-#[0-9a-fA-F]{6})$'
            then (select gs.state->'nameColors'->>m.user_id::text from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood') end, 'mood', (select case
            when (gs.state->'moods'->m.user_id::text->>'m') in ('happy','love','ok','tired','sad','angry','hug')
             and jsonb_typeof(gs.state->'moods'->m.user_id::text->'at') = 'number'
             and (gs.state->'moods'->m.user_id::text->>'at')::numeric > extract(epoch from now()) * 1000 - 36 * 3600 * 1000
            then gs.state->'moods'->m.user_id::text->>'m' end
          from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood'),
          'status', (select case
            when (gs.state->'status'->m.user_id::text->>'s') in ('free','work','meeting','drive','busy','eat','bath','sleep','charge','out','game')
             and jsonb_typeof(gs.state->'status'->m.user_id::text->'at') = 'number'
             and case
               when gs.state->'status'->m.user_id::text->>'s' = 'free'
                 then (gs.state->'status'->m.user_id::text->>'at')::numeric > extract(epoch from now()) * 1000 - 3 * 3600 * 1000
               when jsonb_typeof(gs.state->'status'->m.user_id::text->'until') = 'number'
                 then (gs.state->'status'->m.user_id::text->>'until')::numeric + 3 * 3600 * 1000 >= extract(epoch from now()) * 1000
               else (gs.state->'status'->m.user_id::text->>'at')::numeric + 12 * 3600 * 1000 >= extract(epoch from now()) * 1000
             end
            then gs.state->'status'->m.user_id::text->>'s' end
          from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood'), 'hat', (select case
            when jsonb_typeof(gs.state->'hats'->m.user_id::text) = 'string'
             and (gs.state->'hats'->>m.user_id::text) in ('','bow','beanie','crown','santa','chef','fisher','wreath','grad','wizard','frog','straw')
            then gs.state->'hats'->>m.user_id::text end
          from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood'),
          'outfit', (select nullif(jsonb_strip_nulls(jsonb_build_object(
            'neck', case when gs.state->'outfits'->m.user_id::text->>'neck' = 'scarf' then 'scarf' end,
            'glasses', case when gs.state->'outfits'->m.user_id::text->>'glasses' = 'round' then 'round' end,
            'hat', case when gs.state->'outfits'->m.user_id::text->>'hat' in ('xmas','crownA','crownB','crownC','crownD') then gs.state->'outfits'->m.user_id::text->>'hat' end,
            'scarf', case when gs.state->'outfits'->m.user_id::text->>'scarf' = 'xmas' then 'xmas' end,
            'clothes', case when gs.state->'outfits'->m.user_id::text->>'clothes' in ('sweater','pajama','xmas') then gs.state->'outfits'->m.user_id::text->>'clothes' end
          )), '{}'::jsonb)
          from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood')) order by m.created_at) from members m where m.couple_id = t.couple_id))
        order by t.rk, t.couple_id) from (select * from r order by rk, couple_id limit 30) t), '[]'::json),
    'mine', (select json_build_object('rk', rk, 'h', h) from r where couple_id = cid))
  into res;
  return res;
end $$;

create or replace function public.lv_rank_week() returns json
language plpgsql security definer set search_path = public as $$
declare cid uuid := my_couple(); md text; res json;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if cid is null then raise exception 'not_member'; end if;
  md := coalesce((select state->>'mode' from game_state where couple_id = cid and game = 'room'), 'couple');
  with x as (
    select g.couple_id, case when jsonb_typeof(g.state->'hearts') = 'number' then least(floor((g.state->>'hearts')::numeric), 99999999)::int else 0 end as tot,
      coalesce((select w.n from lv_week w where w.couple_id = g.couple_id and w.wk = lv_wk()), 0) as h
    from game_state g join couples c on c.id = g.couple_id and not (nest_vip(c.id) and not c.rank_ok)
    where g.game = 'moqi'
      and coalesce((select r.state->>'mode' from game_state r where r.couple_id = g.couple_id and r.game = 'room'), 'couple') = md
      and (select count(*) from members m where m.couple_id = g.couple_id) between case when md = 'solo' then 1 else 2 end and case when md = 'family' then 6 when md = 'solo' then 1 else 2 end
  ), r as (select couple_id, h, tot, rank() over (order by h desc) as rk from x where h > 0)
  select json_build_object('mode', md, 'total', (select count(*) from r),
    'owner', nest_vip(cid) and not coalesce((select rank_ok from couples where id = cid), false), 'vip', coalesce((select vip and not is_owner from couples where id = cid), false),
    'wk', lv_wk(), 'top', coalesce((select json_agg(json_build_object('rk', t.rk, 'h', t.h, 'tot', t.tot, 'me', t.couple_id = cid,
        'wing', (select case when w.state->>'wing' = 'devil' then 'devil' else 'angel' end from game_state w where w.couple_id = t.couple_id and w.game = 'room'),
        'wc', (select case when w.state->>'wc' in ('gold','pink','galaxy','mint','rainbow') then w.state->>'wc' else 'gold' end from game_state w where w.couple_id = t.couple_id and w.game = 'room'),
        'dc', (select case when w.state->>'dc' in ('red','purple','blue','gold','pink','green') then w.state->>'dc' else 'red' end from game_state w where w.couple_id = t.couple_id and w.game = 'room'),
        'ttl', (select case when jsonb_typeof(w.state->'ttl') = 'number' and (w.state->>'ttl')::numeric in (1,2,3,4,5,6,7,8,9,10,11,12,40) then (w.state->>'ttl')::int end from game_state w where w.couple_id = t.couple_id and w.game = 'room'),
        'who', (select json_agg(json_build_object('name', left(m.name, 1) || '＊', 'cat', m.cat, 'badge', case
            when coalesce((select gs.state->'badges'->>m.user_id::text from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood'), '') <> 'none'
             and exists (select 1 from sponsor_rewards sr where sr.user_id = m.user_id and sr.tier in (1,4))
            then case when (select gs.state->'badges'->>m.user_id::text from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood') in ('crownA','crownB','crownC','crownD')
              then (select gs.state->'badges'->>m.user_id::text from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood') else 'fish' end end, 'nameColor', case
            when exists (select 1 from sponsor_rewards sr where sr.user_id = m.user_id and sr.tier = 4)
             and coalesce((select gs.state->'nameColors'->>m.user_id::text from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood'), '') ~ '^(pinkorange|bluepurple|gold|mintsky|sakura|galaxy|rainbow|mint|sky|grape|rose|cocoa|#[0-9a-fA-F]{6}|#[0-9a-fA-F]{6}-#[0-9a-fA-F]{6})$'
            then (select gs.state->'nameColors'->>m.user_id::text from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood') end, 'mood', (select case
            when (gs.state->'moods'->m.user_id::text->>'m') in ('happy','love','ok','tired','sad','angry','hug')
             and jsonb_typeof(gs.state->'moods'->m.user_id::text->'at') = 'number'
             and (gs.state->'moods'->m.user_id::text->>'at')::numeric > extract(epoch from now()) * 1000 - 36 * 3600 * 1000
            then gs.state->'moods'->m.user_id::text->>'m' end
          from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood'),
          'status', (select case
            when (gs.state->'status'->m.user_id::text->>'s') in ('free','work','meeting','drive','busy','eat','bath','sleep','charge','out','game')
             and jsonb_typeof(gs.state->'status'->m.user_id::text->'at') = 'number'
             and case
               when gs.state->'status'->m.user_id::text->>'s' = 'free'
                 then (gs.state->'status'->m.user_id::text->>'at')::numeric > extract(epoch from now()) * 1000 - 3 * 3600 * 1000
               when jsonb_typeof(gs.state->'status'->m.user_id::text->'until') = 'number'
                 then (gs.state->'status'->m.user_id::text->>'until')::numeric + 3 * 3600 * 1000 >= extract(epoch from now()) * 1000
               else (gs.state->'status'->m.user_id::text->>'at')::numeric + 12 * 3600 * 1000 >= extract(epoch from now()) * 1000
             end
            then gs.state->'status'->m.user_id::text->>'s' end
          from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood'), 'hat', (select case
            when jsonb_typeof(gs.state->'hats'->m.user_id::text) = 'string'
             and (gs.state->'hats'->>m.user_id::text) in ('','bow','beanie','crown','santa','chef','fisher','wreath','grad','wizard','frog','straw')
            then gs.state->'hats'->>m.user_id::text end
          from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood'),
          'outfit', (select nullif(jsonb_strip_nulls(jsonb_build_object(
            'neck', case when gs.state->'outfits'->m.user_id::text->>'neck' = 'scarf' then 'scarf' end,
            'glasses', case when gs.state->'outfits'->m.user_id::text->>'glasses' = 'round' then 'round' end,
            'hat', case when gs.state->'outfits'->m.user_id::text->>'hat' in ('xmas','crownA','crownB','crownC','crownD') then gs.state->'outfits'->m.user_id::text->>'hat' end,
            'scarf', case when gs.state->'outfits'->m.user_id::text->>'scarf' = 'xmas' then 'xmas' end,
            'clothes', case when gs.state->'outfits'->m.user_id::text->>'clothes' in ('sweater','pajama','xmas') then gs.state->'outfits'->m.user_id::text->>'clothes' end
          )), '{}'::jsonb)
          from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood')) order by m.created_at) from members m where m.couple_id = t.couple_id))
        order by t.rk, t.couple_id) from (select * from r order by rk, couple_id limit 30) t), '[]'::json),
    'mine', (select json_build_object('rk', rk, 'h', h, 'tot', tot) from r where couple_id = cid))
  into res;
  return res;
end $$;

revoke all on function public.lv_rank() from public, anon;
grant execute on function public.lv_rank() to authenticated;
revoke all on function public.lv_rank_week() from public, anon;
grant execute on function public.lv_rank_week() to authenticated;

select '排行榜聖誕毛衣好了（update_183，含 133 徽章）' as result;
