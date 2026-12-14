-- 喵喵小窩 更新 141：喵喵便利商店營收排行榜單人／雙人統整（全部模式一起排）
-- 取代 update_127 的「只跟同一種模式比」：單人、情侶、閨蜜、兄弟、家人小窩
-- 的便利商店全部算在同一張排行榜，依累計營收排序；每列多回傳 mode 讓前端標示。
-- 讀 game_state game='store' 的 total/served/lv/signName；名字只顯示第一個字。
-- 可以重複執行；沒跑過 update_127 的直接跑這份就好。

create or replace function public.store_rank() returns json
language plpgsql security definer set search_path = public as $$
declare cid uuid := my_couple(); res json;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if cid is null then raise exception 'not_member'; end if;
  with x as (
    select g.couple_id,
      coalesce((select r.state->>'mode' from game_state r where r.couple_id = g.couple_id and r.game = 'room'), 'couple') as mode,
      case when jsonb_typeof(g.state->'total') = 'number' then least(floor((g.state->>'total')::numeric), 99999999)::bigint else 0 end as total,
      case when jsonb_typeof(g.state->'served') = 'number' then least(floor((g.state->>'served')::numeric), 9999999)::int else 0 end as served,
      case when jsonb_typeof(g.state->'lv') = 'number' then least(5, greatest(1, floor((g.state->>'lv')::numeric)::int)) else 1 end as lv,
      left(coalesce(nullif(g.state->>'signName', ''), '喵喵便利商店'), 16) as sign
    from game_state g
    where g.game = 'store'
  ), r as (select couple_id, mode, total, served, lv, sign, rank() over (order by total desc) as rk from x where total > 0)
  select json_build_object('mode', 'all', 'total', (select count(*) from r),
    'top', coalesce((select json_agg(json_build_object('rk', t.rk, 'total', t.total, 'served', t.served, 'lv', t.lv,
        'sign', t.sign, 'mode', t.mode, 'me', t.couple_id = cid,
        'who', (select json_agg(left(m.name, 1) || '＊' order by m.created_at) from members m where m.couple_id = t.couple_id))
        order by t.rk, t.couple_id) from (select * from r order by rk, couple_id limit 30) t), '[]'::json),
    'mine', (select json_build_object('rk', rk, 'total', total, 'served', served, 'lv', lv, 'sign', sign, 'mode', mode) from r where couple_id = cid))
  into res;
  return res;
end $$;
revoke all on function public.store_rank() from public, anon;
grant execute on function public.store_rank() to authenticated;

select '便利商店排行榜單人雙人統整好了（update_141）' as result;
