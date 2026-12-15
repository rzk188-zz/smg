-- 喵喵小窩 更新 145：喵喵抽卡改回小窩共用收藏
-- 收藏回到 game_state game='cardgacha'（小窩共用一份），伺服器 RPC card_gacha_draw 結算
-- 扣貓幣（pet.coins）、機率、十連保底 SR、40 抽保底 SSR、每日免費一抽、
-- 閃卡機率（一般 4%／SSR 30%）、操作 id 防重送。贊助限定貓不進卡池。
-- 個人收藏期間的 cardgacha:<uid> 會併回共用收藏（shared ops 記 merge:<uid>，只併一次；
-- 前端進遊戲也會先併自己的，這裡是後援，兩邊都不會重複併）。個人列不刪除。
-- 舊的個人 RPC card_gacha_draw_personal 一併移除。前端在部署前用共用存檔備援，部署後自動改走 RPC。
-- 可以重複執行。

-- 先把個人收藏併回共用（每個小窩、每個成員只併一次）
do $$
declare r record; v_st jsonb; v_owned jsonb; k text; o jsonb; c jsonb; mop text;
begin
  for r in select couple_id, game, state from game_state where game like 'cardgacha:%' loop
    mop := 'merge:' || split_part(r.game, ':', 2);
    insert into game_state(couple_id, game, version, state)
      values (r.couple_id, 'cardgacha', 1, '{"v":1,"owned":{},"total":0,"pity":0,"lastFree":"","ops":[],"last":[]}'::jsonb)
      on conflict (couple_id, game) do nothing;
    select state into v_st from game_state where couple_id = r.couple_id and game = 'cardgacha' for update;
    v_st := coalesce(v_st, '{}'::jsonb);
    if coalesce(v_st->'ops', '[]'::jsonb) @> to_jsonb(array[mop]) then continue; end if;
    v_owned := case when jsonb_typeof(v_st->'owned') = 'object' then v_st->'owned' else '{}'::jsonb end;
    if jsonb_typeof(r.state->'owned') = 'object' then
      for k, o in select * from jsonb_each(r.state->'owned') loop
        c := coalesce(v_owned->k, '{"n":0,"shiny":0}'::jsonb);
        v_owned := jsonb_set(v_owned, array[k], jsonb_build_object(
          'n', coalesce((c->>'n')::int,0) + coalesce((o->>'n')::int,0),
          'shiny', coalesce((c->>'shiny')::int,0) + coalesce((o->>'shiny')::int,0)));
      end loop;
    end if;
    v_st := jsonb_build_object(
      'v', 1, 'owned', v_owned,
      'total', greatest(0, coalesce((v_st->>'total')::int,0)) + greatest(0, coalesce((r.state->>'total')::int,0)),
      'pity', least(39, greatest(coalesce((v_st->>'pity')::int,0), coalesce((r.state->>'pity')::int,0))),
      'lastFree', greatest(coalesce(v_st->>'lastFree',''), coalesce(r.state->>'lastFree','')),
      'ops', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
          select x from jsonb_array_elements_text(coalesce(v_st->'ops','[]'::jsonb)) x
          union all select mop order by 1 limit 24) t),
      'last', coalesce(r.state->'last','[]'::jsonb) || coalesce(v_st->'last','[]'::jsonb),
      'lastOp', v_st->'lastOp');
    v_st := jsonb_set(v_st, '{last}', (select coalesce(jsonb_agg(e), '[]'::jsonb)
      from (select e from jsonb_array_elements(v_st->'last') e limit 10) t));
    update game_state set state = v_st, version = version + 1, updated_at = now()
      where couple_id = r.couple_id and game = 'cardgacha';
  end loop;
end $$;

create or replace function public.card_gacha_draw(p_count int, p_free boolean, p_op text)
returns json
language plpgsql security definer set search_path = public as $$
declare
  cid uuid := my_couple();
  v_count int := case when p_count = 10 then 10 else 1 end;
  v_free boolean := coalesce(p_free, false) and v_count = 1;
  v_cost int := case when v_free then 0 when v_count = 10 then 90 else 10 end;
  v_today text := to_char((now() at time zone 'Asia/Taipei')::date, 'YYYY-MM-DD');
  v_pet jsonb; v_coins int; v_st jsonb; v_owned jsonb; v_pity int; v_total int;
  v_cards jsonb := '[]'::jsonb; v_got jsonb; i int; r double precision; v_rar text; v_id text; v_shiny boolean; v_isnew boolean; o jsonb;
  n_ids text[] := array['n01','n02','n03','n04','n05','n06','n07','n08','n09','n10','n11','n12','n13','n14','n15','n16','n17','n18'];
  r_ids text[] := array['r01','r02','r03','r04','r05','r06','r07','r08','r09','r10','r11','r12'];
  s_ids text[] := array['s01','s02','s03','s04','s05','s06','s07'];
  x_ids text[] := array['x01','x02','x03'];
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if cid is null then raise exception 'not_member'; end if;
  if p_op is null or length(p_op) < 6 or length(p_op) > 64 then raise exception 'bad_op'; end if;

  -- 鎖住收藏列（沒有就建），同一小窩同時抽卡依序結算
  insert into game_state(couple_id, game, version, state)
    values (cid, 'cardgacha', 1, '{"v":1,"owned":{},"total":0,"pity":0,"lastFree":"","ops":[],"last":[]}'::jsonb)
    on conflict (couple_id, game) do nothing;
  select state into v_st from game_state where couple_id = cid and game = 'cardgacha' for update;
  v_st := coalesce(v_st, '{}'::jsonb);

  -- 防重送：同一操作 id 直接回上次結果，不重扣、不重發
  if v_st->'lastOp'->>'id' = p_op then
    select coalesce((state->>'coins')::int, 0) into v_coins from game_state where couple_id = cid and game = 'pet';
    return json_build_object('ok', true, 'dup', true, 'cards', coalesce(v_st->'lastOp'->'cards', '[]'::jsonb),
      'state', v_st, 'coins', coalesce(v_coins, 0), 'cost', 0, 'free', v_free);
  end if;

  if v_free and coalesce(v_st->>'lastFree', '') = v_today then
    return json_build_object('ok', false, 'err', 'free_used');
  end if;

  -- 扣貓幣（共用錢包 pet.coins）
  if v_cost > 0 then
    insert into game_state(couple_id, game, version, state)
      values (cid, 'pet', 1, '{"v":2,"cats":[],"coins":0}'::jsonb)
      on conflict (couple_id, game) do nothing;
    select state into v_pet from game_state where couple_id = cid and game = 'pet' for update;
    v_coins := case when jsonb_typeof(v_pet->'coins') = 'number' then floor((v_pet->>'coins')::numeric)::int else 0 end;
    if v_coins < v_cost then
      return json_build_object('ok', false, 'err', 'not_enough_coins', 'coins', v_coins);
    end if;
    v_coins := v_coins - v_cost;
    update game_state set state = jsonb_set(coalesce(v_pet, '{}'::jsonb), '{coins}', to_jsonb(v_coins)),
      version = version + 1, updated_at = now()
      where couple_id = cid and game = 'pet';
  else
    select coalesce((state->>'coins')::int, 0) into v_coins from game_state where couple_id = cid and game = 'pet';
    v_coins := coalesce(v_coins, 0);
  end if;

  v_owned := case when jsonb_typeof(v_st->'owned') = 'object' then v_st->'owned' else '{}'::jsonb end;
  v_pity := least(39, greatest(0, coalesce((v_st->>'pity')::int, 0)));
  v_total := greatest(0, coalesce((v_st->>'total')::int, 0));

  for i in 1..v_count loop
    r := random();
    if v_pity >= 39 then v_rar := 'SSR';
    elsif r < 0.02 then v_rar := 'SSR';
    elsif r < 0.12 then v_rar := 'SR';
    elsif r < 0.40 then v_rar := 'R';
    else v_rar := 'N'; end if;
    -- 十連最後一張保底 SR 以上
    if v_count = 10 and i = 10 and v_rar in ('N','R')
       and not exists (select 1 from jsonb_array_elements(v_cards) e where e->>'rar' in ('SR','SSR')) then
      v_rar := 'SR';
    end if;
    v_id := case v_rar
      when 'N' then n_ids[1 + floor(random() * array_length(n_ids, 1))::int]
      when 'R' then r_ids[1 + floor(random() * array_length(r_ids, 1))::int]
      when 'SR' then s_ids[1 + floor(random() * array_length(s_ids, 1))::int]
      else x_ids[1 + floor(random() * array_length(x_ids, 1))::int] end;
    v_shiny := random() < (case when v_rar = 'SSR' then 0.30 else 0.04 end);
    o := coalesce(v_owned->v_id, '{"n":0,"shiny":0}'::jsonb);
    v_isnew := coalesce((o->>'n')::int, 0) = 0;
    o := jsonb_build_object('n', coalesce((o->>'n')::int, 0) + 1,
                            'shiny', coalesce((o->>'shiny')::int, 0) + (case when v_shiny then 1 else 0 end));
    v_owned := jsonb_set(v_owned, array[v_id], o);
    v_cards := v_cards || jsonb_build_object('id', v_id, 'rar', v_rar, 'shiny', v_shiny, 'isNew', v_isnew);
    v_pity := case when v_rar = 'SSR' then 0 else v_pity + 1 end;
  end loop;

  v_got := (select coalesce(jsonb_agg(jsonb_build_object('id', e->>'id', 'shiny', (e->>'shiny')::boolean,
      'at', floor(extract(epoch from now()) * 1000)::bigint, 'by', auth.uid()::text)), '[]'::jsonb)
    from jsonb_array_elements(v_cards) e);
  v_st := jsonb_build_object(
    'v', 1, 'owned', v_owned, 'total', v_total + v_count, 'pity', v_pity,
    'lastFree', case when v_free then v_today else coalesce(v_st->>'lastFree', '') end,
    'ops', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select x from jsonb_array_elements_text(coalesce(v_st->'ops', '[]'::jsonb)) x
        union all select p_op order by 1 limit 24) t),
    'last', v_got || coalesce(v_st->'last', '[]'::jsonb),
    'lastOp', jsonb_build_object('id', p_op, 'cards', v_cards));
  -- 最近紀錄只留 10 筆
  v_st := jsonb_set(v_st, '{last}', (select coalesce(jsonb_agg(e), '[]'::jsonb)
    from (select e from jsonb_array_elements(v_st->'last') e limit 10) t));

  update game_state set state = v_st, version = version + 1, updated_at = now()
    where couple_id = cid and game = 'cardgacha';

  return json_build_object('ok', true, 'cards', v_cards, 'state', v_st,
    'coins', v_coins, 'cost', v_cost, 'free', v_free);
end $$;
revoke all on function public.card_gacha_draw(int, boolean, text) from public, anon;
grant execute on function public.card_gacha_draw(int, boolean, text) to authenticated;

-- 舊版個人抽卡 RPC 不再使用，避免舊前端再寫入個人收藏
drop function if exists public.card_gacha_draw_personal(int, boolean, text);

select '喵喵抽卡改回小窩共用收藏好了（update_145）' as result;
