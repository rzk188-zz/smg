-- 喵喵小窩 更新 211：喵喵抽卡 SSR 保底改為 29 抽
-- 規則：連續 28 抽沒出 SSR/UR，第 29 抽必出 SSR；抽到 SSR 或 UR 後重新計算，十連逐張計算、免費抽也算。
-- 現有 pity 進度完整保留、不歸零：已累積 28 抽以上者，下一抽直接觸發保底。
-- 其餘不變：單抽 1 貓幣、十連 10 貓幣、每日免費 1 抽、UR 0.5%／SSR 2%／SR 10%／R 28%／N 59.5%、
-- 閃卡 N/R/SR 1%／SSR 5%／UR 10%、收藏小窩共用、NEW 一般/閃卡分版判定、操作 id 防重送。
-- 新 RPC 名稱 card_gacha_draw_v6：前端在 update_211 未部署時自動退回共用存檔備援（29 抽保底一樣生效），
-- 不會被舊版 v5 用 80 抽保底結算。部署後自動改走伺服器結算。
-- 可以重複執行；請在「小窩」Supabase 專案 SQL Editor 跑（回家單一 SQL 已排在最後）。
create or replace function public.card_gacha_draw_v6(p_count int, p_free boolean, p_op text)
returns json
language plpgsql security definer set search_path = public as $$
declare
  cid uuid := my_couple();
  v_count int := case when p_count = 10 then 10 else 1 end;
  v_free boolean := coalesce(p_free, false) and v_count = 1;
  v_cost int := case when v_free then 0 when v_count = 10 then 10 else 1 end;
  v_today text := to_char((now() at time zone 'Asia/Taipei')::date, 'YYYY-MM-DD');
  v_pet jsonb; v_coins int; v_st jsonb; v_owned jsonb; v_total int;
  v_cards jsonb := '[]'::jsonb; v_got jsonb; i int; r double precision; v_rar text; v_id text; v_shiny boolean; v_isnew boolean; v_pity int; v_pity_hit boolean; o jsonb;
  n_ids text[] := array['n01','n02','n03','n04','n05','n06','n07','n08','n09','n10','n11','n12','n13','n14','n15','n16','n17','n18','n19','n20','n21','n22','n23','n24','n25','n26','n27','n28','n29','n30','p01','p02','p03','p04','p05','p06'];
  r_ids text[] := array['r01','r02','r03','r04','r05','r06','r07','r08','r09','r10','r11','r12','r13','r14','r15','r16','r17','r18','p07','p08','p09','p10','p11','p12'];
  s_ids text[] := array['s01','s02','s03','s04','s05','s06','s07'];
  x_ids text[] := array['x01','x02','x03'];
  u_ids text[] := array['u01','u02','u03'];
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
  v_total := greatest(0, coalesce((v_st->>'total')::int, 0));
  -- 保底進度：連續沒出 SSR/UR 的抽數（舊存檔沒有或被舊版清零時從 0 開始算）
  v_pity := least(28, greatest(0, coalesce((v_st->>'pity')::int, 0)));

  for i in 1..v_count loop
    r := random();
    v_pity_hit := v_pity >= 28;  -- 第 29 抽保底必出 SSR（舊進度 28 以上也在下一抽觸發）
    if v_pity_hit then v_rar := 'SSR';
    elsif r < 0.005 then v_rar := 'UR';
    elsif r < 0.025 then v_rar := 'SSR';
    elsif r < 0.125 then v_rar := 'SR';
    elsif r < 0.405 then v_rar := 'R';
    else v_rar := 'N'; end if;
    v_id := case v_rar
      when 'N' then n_ids[1 + floor(random() * array_length(n_ids, 1))::int]
      when 'R' then r_ids[1 + floor(random() * array_length(r_ids, 1))::int]
      when 'SR' then s_ids[1 + floor(random() * array_length(s_ids, 1))::int]
      when 'SSR' then x_ids[1 + floor(random() * array_length(x_ids, 1))::int]
      else u_ids[1 + floor(random() * array_length(u_ids, 1))::int] end;
    v_shiny := random() < (case when v_rar = 'UR' then 0.10 when v_rar = 'SSR' then 0.05 else 0.01 end);  -- 閃卡很稀有：UR 10%／SSR 5%／其餘 1%
    o := coalesce(v_owned->v_id, '{"n":0,"shiny":0}'::jsonb);
    v_isnew := case when v_shiny then coalesce((o->>'shiny')::int, 0) = 0
                    else coalesce((o->>'n')::int, 0) - coalesce((o->>'shiny')::int, 0) = 0 end;
    o := jsonb_build_object('n', coalesce((o->>'n')::int, 0) + 1,
                            'shiny', coalesce((o->>'shiny')::int, 0) + (case when v_shiny then 1 else 0 end));
    v_owned := jsonb_set(v_owned, array[v_id], o);
    v_cards := v_cards || jsonb_build_object('id', v_id, 'rar', v_rar, 'shiny', v_shiny, 'isNew', v_isnew, 'pityHit', v_pity_hit);
    v_pity := case when v_rar in ('SSR', 'UR') then 0 else v_pity + 1 end;  -- 抽到 SSR/UR 重新計算
  end loop;

  v_got := (select coalesce(jsonb_agg(jsonb_build_object('id', e->>'id', 'shiny', (e->>'shiny')::boolean,
      'isNew', coalesce((e->>'isNew')::boolean, false), 'at', floor(extract(epoch from now()) * 1000)::bigint, 'by', auth.uid()::text)), '[]'::jsonb)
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
revoke all on function public.card_gacha_draw_v6(int, boolean, text) from public, anon;
grant execute on function public.card_gacha_draw_v6(int, boolean, text) to authenticated;

-- 舊版抽卡 RPC 不再使用（80 抽保底 v5、舊價格 v4、120 抽保底 v3、舊閃卡率 v2、無保底版與個人版），避免舊前端再用舊保底結算或寫入個人收藏
drop function if exists public.card_gacha_draw_v5(int, boolean, text);
drop function if exists public.card_gacha_draw_v4(int, boolean, text);
drop function if exists public.card_gacha_draw_v3(int, boolean, text);
drop function if exists public.card_gacha_draw_v2(int, boolean, text);
drop function if exists public.card_gacha_draw(int, boolean, text);
drop function if exists public.card_gacha_draw_personal(int, boolean, text);

select '喵喵抽卡保底完成：SSR 第 29 抽必出（update_211）' as result;
