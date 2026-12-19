-- 貓窩 更新 214：深淵資料找回（重登入／換帳號接回小窩後，深淵進度不見）
--  真因：深淵存檔 key 綁登入帳號 uid（game_state game='dg:'+uid前16碼）。
--        登出後用新信箱／Google 登入、點「未綁定」接回成員列時，
--        join_couple 把同暱稱的舊成員列刪掉、換新 uid 進來，
--        但舊 uid 的深淵存檔沒搬過來，新 uid 讀到空存檔＝從第 1 關開始。
--        舊存檔其實還在 game_state 裡（孤兒列），沒有被刪。
--  修法：
--    1. abyss_recover_orphan()：進深淵時前端自動呼叫。
--       在自己小窩裡找孤兒深淵存檔（uid 已不在成員列），
--       用 member_history 認暱稱：歷史暱稱跟自己現在暱稱相同、且比目前存檔強的，
--       搬回自己名下（搬移不是複製，舊列刪除，不會重複領）。
--       找不到同暱稱的、但全窩只有一份有意義的孤兒存檔比目前強，也搬回來。
--    2. join_couple 以後接回成員列時，當場把舊 uid 的個人存檔搬給新 uid
--       （深淵 dg:／dungeon:、深淵排行榜、玩家檔案服飾），不再發生。
--  請在「貓窩」Supabase 專案 SQL Editor 跑這一份（不是暗黑錄專案）。
--  可以重複執行。跑完後重新進一次喵喵深淵，舊進度會自動回來。

-- 個人存檔搬移：舊 uid -> 新 uid（深淵存檔只搬比較強的那份，不洗掉新進度）
create or replace function public.migrate_personal_save(p_cid uuid, p_old uuid, p_new uuid)
returns void
language plpgsql security definer set search_path = public as $$
declare
  v_old_key text := 'dg:' || substr(replace(p_old::text, '-', ''), 1, 16);
  v_new_key text := 'dg:' || substr(replace(p_new::text, '-', ''), 1, 16);
  v_old_st jsonb; v_new_st jsonb;
begin
  if p_old is null or p_new is null or p_old = p_new then return; end if;

  -- 深淵短 key 存檔
  select state into v_old_st from game_state where couple_id = p_cid and game = v_old_key;
  if v_old_st is not null then
    select state into v_new_st from game_state where couple_id = p_cid and game = v_new_key;
    if v_new_st is null
       or (coalesce(nullif(v_old_st->>'maxStage','')::numeric, nullif(v_old_st->>'stage','')::numeric, 1),
           coalesce(nullif(v_old_st->>'lv','')::numeric, 1),
           coalesce(nullif(v_old_st->>'kills','')::numeric, 0))
        > (coalesce(nullif(v_new_st->>'maxStage','')::numeric, nullif(v_new_st->>'stage','')::numeric, 1),
           coalesce(nullif(v_new_st->>'lv','')::numeric, 1),
           coalesce(nullif(v_new_st->>'kills','')::numeric, 0)) then
      insert into game_state (couple_id, game, version, state)
      values (p_cid, v_new_key, 1, v_old_st)
      on conflict (couple_id, game) do update
        set state = excluded.state, version = game_state.version + 1, updated_at = now();
    end if;
    delete from game_state where couple_id = p_cid and game = v_old_key;
  end if;

  -- 深淵舊長 key 存檔（dungeon:完整uid）
  select state into v_old_st from game_state where couple_id = p_cid and game = 'dungeon:' || p_old::text;
  if v_old_st is not null then
    if not exists (select 1 from game_state where couple_id = p_cid and game = v_new_key) then
      insert into game_state (couple_id, game, version, state)
      values (p_cid, v_new_key, 1, v_old_st)
      on conflict (couple_id, game) do nothing;
    end if;
    delete from game_state where couple_id = p_cid and game = 'dungeon:' || p_old::text;
  end if;

  -- 深淵排行榜（表存在才搬；新帳號已有列就取各欄較大值合併）
  if to_regclass('public.abyss_rank') is not null then
    if exists (select 1 from abyss_rank where user_id = p_old) then
      if exists (select 1 from abyss_rank where user_id = p_new) then
        update abyss_rank n set
          stage = greatest(n.stage, o.stage), lv = greatest(n.lv, o.lv),
          kills = greatest(n.kills, o.kills), couple_id = p_cid, updated_at = now()
        from abyss_rank o where o.user_id = p_old and n.user_id = p_new;
        delete from abyss_rank where user_id = p_old;
      else
        update abyss_rank set user_id = p_new, couple_id = p_cid, updated_at = now()
         where user_id = p_old;
      end if;
    end if;
  end if;

  -- 玩家檔案（update_212，表存在才搬；服飾取聯集，只增不減）
  if to_regclass('public.player_profiles') is not null then
    if exists (select 1 from player_profiles where user_id = p_old) then
      if exists (select 1 from player_profiles where user_id = p_new) then
        update player_profiles n set
          name = coalesce(n.name, o.name), cat = coalesce(n.cat, o.cat),
          badge = coalesce(n.badge, o.badge),
          outfits = (select coalesce(array_agg(distinct x), '{}')
                       from unnest(n.outfits || o.outfits) as x),
          updated_at = now()
        from player_profiles o where o.user_id = p_old and n.user_id = p_new;
        delete from player_profiles where user_id = p_old;
      else
        update player_profiles set user_id = p_new, updated_at = now()
         where user_id = p_old;
      end if;
    end if;
  end if;
end $$;
revoke all on function public.migrate_personal_save(uuid, uuid, uuid) from public, anon, authenticated;

-- 找回孤兒深淵存檔：進深淵時前端呼叫，沒事就回 ok:false，不打擾遊玩
create or replace function public.abyss_recover_orphan() returns json
language plpgsql security definer set search_path = public as $$
declare
  v_cid uuid := public.my_couple();
  v_name text;
  v_my_key text := 'dg:' || substr(replace(auth.uid()::text, '-', ''), 1, 16);
  v_cur jsonb;
  v_cand record;
  v_n int;
begin
  if auth.uid() is null or v_cid is null then
    return json_build_object('ok', false, 'reason', 'not_member');
  end if;
  select name into v_name from members where user_id = auth.uid() and couple_id = v_cid;
  select state into v_cur from game_state where couple_id = v_cid and game = v_my_key;

  -- 候選：本窩孤兒 dg: 存檔（uid 前16碼不屬於任何現任成員）、比目前存檔強、
  --       且是有意義的進度（等級>=5 或最高關卡>=10，測試新帳號的空存檔不算）
  --       優先認 member_history 同暱稱的那份
  select g.game, g.state, h.user_id as old_uid, (h.name = v_name) as same_name
    into v_cand
  from game_state g
  left join member_history h
    on h.couple_id = v_cid
   and substr(replace(h.user_id::text, '-', ''), 1, 16) = substr(g.game, 4)
  where g.couple_id = v_cid
    and g.game like 'dg:%'
    and g.game <> v_my_key
    and not exists (select 1 from members m where m.couple_id = v_cid
                     and 'dg:' || substr(replace(m.user_id::text, '-', ''), 1, 16) = g.game)
    and (coalesce(nullif(g.state->>'lv','')::numeric, 1) >= 5
         or coalesce(nullif(g.state->>'maxStage','')::numeric, nullif(g.state->>'stage','')::numeric, 1) >= 10)
    and (v_cur is null
         or (coalesce(nullif(g.state->>'maxStage','')::numeric, nullif(g.state->>'stage','')::numeric, 1),
             coalesce(nullif(g.state->>'lv','')::numeric, 1),
             coalesce(nullif(g.state->>'kills','')::numeric, 0))
          > (coalesce(nullif(v_cur->>'maxStage','')::numeric, nullif(v_cur->>'stage','')::numeric, 1),
             coalesce(nullif(v_cur->>'lv','')::numeric, 1),
             coalesce(nullif(v_cur->>'kills','')::numeric, 0)))
  order by (h.name = v_name) desc nulls last,
           coalesce(nullif(g.state->>'maxStage','')::numeric, nullif(g.state->>'stage','')::numeric, 1) desc,
           coalesce(nullif(g.state->>'lv','')::numeric, 1) desc
  limit 1;

  if v_cand is null or v_cand.game is null then
    return json_build_object('ok', false, 'reason', 'none');
  end if;

  -- 不是同暱稱認到的：全窩只能有一份這種孤兒存檔才搬，避免搬到別人的
  if not coalesce(v_cand.same_name, false) then
    select count(*) into v_n
    from game_state g
    where g.couple_id = v_cid
      and g.game like 'dg:%'
      and g.game <> v_my_key
      and not exists (select 1 from members m where m.couple_id = v_cid
                       and 'dg:' || substr(replace(m.user_id::text, '-', ''), 1, 16) = g.game)
      and (coalesce(nullif(g.state->>'lv','')::numeric, 1) >= 5
           or coalesce(nullif(g.state->>'maxStage','')::numeric, nullif(g.state->>'stage','')::numeric, 1) >= 10);
    if v_n <> 1 then
      return json_build_object('ok', false, 'reason', 'ambiguous', 'count', v_n);
    end if;
  end if;

  -- 搬回自己名下（有舊 uid 就走完整搬移，含排行榜／玩家檔案；沒有就直接搬存檔列）
  if v_cand.old_uid is not null then
    perform public.migrate_personal_save(v_cid, v_cand.old_uid, auth.uid());
  else
    insert into game_state (couple_id, game, version, state)
    values (v_cid, v_my_key, 1, v_cand.state)
    on conflict (couple_id, game) do update
      set state = excluded.state, version = game_state.version + 1, updated_at = now();
    delete from game_state where couple_id = v_cid and game = v_cand.game;
  end if;

  return json_build_object('ok', true,
    'lv', coalesce(nullif(v_cand.state->>'lv','')::numeric, 1)::int,
    'stage', coalesce(nullif(v_cand.state->>'maxStage','')::numeric,
                      nullif(v_cand.state->>'stage','')::numeric, 1)::int);
end $$;
revoke all on function public.abyss_recover_orphan() from public, anon;
grant execute on function public.abyss_recover_orphan() to authenticated;

-- join_couple：接回同暱稱成員列時，當場搬個人存檔（沿用 update_136，只加搬移）
create or replace function public.join_couple(p_code text, p_name text, p_cat text) returns json
language plpgsql security definer set search_path = public as $$
declare v_cid uuid; v_code text; v_n int; v_old uuid; v_max int; v_creator uuid; v_creator_name text;
        v_replaced uuid[];
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if (select count(*) from join_fails where user_id = auth.uid() and at > now() - interval '1 hour') >= 10 then raise exception 'too_many_tries'; end if;
  select id, code, creator_uid, creator_name into v_cid, v_code, v_creator, v_creator_name from couples where code = upper(trim(p_code));
  if v_cid is null then
    insert into join_fails(user_id) values (auth.uid());
    delete from join_fails where at < now() - interval '1 day';
    return json_build_object('error', 'code_not_found');
  end if;
  v_max := case when (select g.state->>'mode' from game_state g where g.couple_id = v_cid and g.game = 'room') = 'family' then 6 else 2 end;
  -- 被接回的舊成員（同暱稱、舊 uid）：先記下來，加入後把個人存檔搬給新 uid
  select coalesce(array_agg(user_id), '{}') into v_replaced
    from members where couple_id = v_cid and name = left(p_name, 10) and user_id <> auth.uid();
  delete from members where couple_id = v_cid and name = left(p_name, 10) and user_id <> auth.uid();
  select count(*) into v_n from members where couple_id = v_cid and user_id <> auth.uid();
  if v_n >= v_max then raise exception 'full'; end if;
  select couple_id into v_old from members where user_id = auth.uid();
  insert into members(user_id, couple_id, name, cat) values (auth.uid(), v_cid, left(p_name, 10), left(coalesce(p_cat, 'orange'), 20))
    on conflict (user_id) do update set couple_id = excluded.couple_id, name = excluded.name, cat = excluded.cat, updated_at = now();
  -- 個人存檔搬移：深淵進度／排行榜／玩家檔案跟著人走，不因換帳號消失
  if v_replaced is not null then
    for i in 1 .. coalesce(array_length(v_replaced, 1), 0) loop
      perform public.migrate_personal_save(v_cid, v_replaced[i], auth.uid());
    end loop;
  end if;
  if v_creator is null then
    update couples set creator_uid = auth.uid(), creator_name = left(p_name, 10) where id = v_cid and creator_uid is null;
  elsif v_creator = auth.uid() then
    update couples set creator_name = left(p_name, 10) where id = v_cid;
  elsif v_creator_name = left(p_name, 10)
        and not exists (select 1 from members where couple_id = v_cid and user_id = v_creator) then
    update couples set creator_uid = auth.uid() where id = v_cid;
  end if;
  if v_old is not null and v_old <> v_cid then
    delete from couples c where c.id = v_old and not coalesce(c.is_owner, false)
      and not exists (select 1 from members m where m.couple_id = c.id);
  end if;
  return json_build_object('couple_id', v_cid, 'code', v_code);
end $$;
revoke all on function public.join_couple(text, text, text) from anon, public;
grant execute on function public.join_couple(text, text, text) to authenticated;

select '深淵找回好了：重新進喵喵深淵，舊進度會自動搬回來（update_214）' as result;
