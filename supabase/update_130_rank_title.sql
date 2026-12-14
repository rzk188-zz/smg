-- 喵喵小窩 更新 130：排行榜顯示選用稱號（已獲得稱號自由切換；含 update_126 排行榜表情，沒跑過 126 直接跑這份就好）
--   lv_rank()／lv_rank_week() 每列多回 ttl：讀 game_state game='room' 的 state.ttl
--   （玩家在稱號圖鑑選的稱號等級 1-12 或 40，null＝自動用目前等級稱號）。
--   前端顯示 Lv 數字永遠是實際等級、稱號外觀/名字用選的；選到還沒解鎖的會自動忽略。可以重複跑。
--   沒跑也不會壞：自己那列前端用本機選的即時顯示，其他人維持目前等級稱號。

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
        'who', (select json_agg(json_build_object('name', left(m.name, 1) || '＊', 'cat', m.cat, 'mood', (select case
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
        'who', (select json_agg(json_build_object('name', left(m.name, 1) || '＊', 'cat', m.cat, 'mood', (select case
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

select '排行榜選用稱號好了（update_130，含 126 表情）' as result;
