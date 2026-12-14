-- 喵喵小窩 更新 131：排行榜套用玩家服飾（帽子＋配飾／眼鏡／衣服；含 update_130 選用稱號與 126 表情，沒跑過舊的直接跑這份就好）
--   lv_rank()／lv_rank_week() 的 who 每人多回 hat 與 outfit：
--   hat 讀 game_state game='mood' 的 state.hats[uid]（""＝玩家選不戴、null＝沒選過，前端聖誕期間預設聖誕帽、女王維持皇冠）；
--   outfit 讀 state.outfits[uid]，只回合法的 neck=scarf／glasses=round／clothes=sweater|pajama，沒穿回 null。
--   前端自己那列用本機狀態即時顯示，其他人靠這份。可以重複跑。
--   沒跑也不會壞：自己那列服飾即時顯示，其他人維持沒服飾（聖誕期間預設聖誕帽）。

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
          from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood'), 'hat', (select case
            when jsonb_typeof(gs.state->'hats'->m.user_id::text) = 'string'
             and (gs.state->'hats'->>m.user_id::text) in ('','bow','beanie','crown','santa','chef','fisher','wreath','grad','wizard','frog','straw')
            then gs.state->'hats'->>m.user_id::text end
          from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood'),
          'outfit', (select nullif(jsonb_strip_nulls(jsonb_build_object(
            'neck', case when gs.state->'outfits'->m.user_id::text->>'neck' = 'scarf' then 'scarf' end,
            'glasses', case when gs.state->'outfits'->m.user_id::text->>'glasses' = 'round' then 'round' end,
            'clothes', case when gs.state->'outfits'->m.user_id::text->>'clothes' in ('sweater','pajama') then gs.state->'outfits'->m.user_id::text->>'clothes' end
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
          from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood'), 'hat', (select case
            when jsonb_typeof(gs.state->'hats'->m.user_id::text) = 'string'
             and (gs.state->'hats'->>m.user_id::text) in ('','bow','beanie','crown','santa','chef','fisher','wreath','grad','wizard','frog','straw')
            then gs.state->'hats'->>m.user_id::text end
          from game_state gs where gs.couple_id = t.couple_id and gs.game = 'mood'),
          'outfit', (select nullif(jsonb_strip_nulls(jsonb_build_object(
            'neck', case when gs.state->'outfits'->m.user_id::text->>'neck' = 'scarf' then 'scarf' end,
            'glasses', case when gs.state->'outfits'->m.user_id::text->>'glasses' = 'round' then 'round' end,
            'clothes', case when gs.state->'outfits'->m.user_id::text->>'clothes' in ('sweater','pajama') then gs.state->'outfits'->m.user_id::text->>'clothes' end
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

select '排行榜服飾好了（update_131，含 130 稱號與 126 表情）' as result;
