-- 喵喵小窩 更新 215：個人存檔跟著綁定帳號走（player_saves）
--  決策：共用資料留小窩（game_state 不動）；個人紀錄跟綁定帳號走；
--        刪小窩／離開小窩，個人紀錄保留；深淵最高關卡不可倒退。
--  作法：
--    1. 新表 player_saves：以登入帳號 uid 為鍵，一人一遊戲一列。
--       刻意不加任何外鍵（user_id 不綁 auth.users、source_couple_id 不綁 couples），
--       所以刪小窩不會連帶刪掉個人存檔，帳號列異動也不會洗掉紀錄；
--       source_couple_id 只是記錄「這份存檔最後在哪個小窩寫的」，小窩刪了就留著當出處。
--    2. 前端只透過三支 RPC 存取（security definer、只認 auth.uid()，拿不到別人的）：
--         psave_get(p_game)                  -> {version, state, bound}，沒存檔回 null
--                                               bound = 有綁 email／Google（查 auth.identities）
--         psave_all()                        -> [{game, version, state, updated_at}, ...]
--         psave_cas(p_game, p_version, p_state) -> 新 version；版本對不上（衝突）回 null
--                                               新存檔 p_version 傳 0（或 null），成功回 1
--       game 只收 ^[a-z0-9_:-]{1,40}$；state 上限 262144 bytes；每人最多 64 列。
--       深淵（game='dungeon'）寫入時 maxStage／lv／kills 只增不減，不可倒退。
--    3. migrate_personal_save 擴充：換帳號接回成員列時，player_saves 也逐款搬舊 uid -> 新 uid
--       （dungeon 取較強整份且 maxStage／lv／kills 取 max；其他款取 updated_at 較新；搬移刪舊）。
--  自包含：本檔含 update_214 全部內容（migrate_personal_save 既有行為、
--          abyss_recover_orphan、join_couple），214 沒跑過也能單獨跑這一份、214 可跳過；
--          反過來，跑過 215 之後不要再跑 214，舊版 migrate_personal_save 會蓋掉新版。
--  請在「小窩」Supabase 專案 SQL Editor 跑這一份（不是暗黑錄專案）。可以重複執行，不洗資料。

-- ===== 個人存檔表（無外鍵：刪小窩不刪個人紀錄） =====
create table if not exists public.player_saves (
  user_id uuid not null,
  game text not null,
  version int not null default 1,
  state jsonb not null default '{}'::jsonb,
  source_couple_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, game)
);
alter table public.player_saves enable row level security;
-- 不開任何 policy：anon／authenticated 直接讀表一律擋下，只能走下面三支 RPC
revoke all on table public.player_saves from public, anon, authenticated;
grant select, insert, update, delete on table public.player_saves to service_role;

-- 內部小工具：安全讀 state 裡的數字欄位（非數字／缺欄位回 null，不讓壞資料炸掉搬移）
create or replace function public.psave_num(p_state jsonb, p_key text) returns numeric
language sql immutable set search_path = public as $$
  select case when p_state ->> p_key ~ '^-?[0-9]+(\.[0-9]+)?$'
              then (p_state ->> p_key)::numeric end
$$;
revoke all on function public.psave_num(jsonb, text) from public, anon, authenticated;

-- 讀自己某一款的存檔；沒登入／game 格式不對／沒存檔都回 null
create or replace function public.psave_get(p_game text) returns json
language plpgsql stable security definer set search_path = public as $$
declare v_out json;
begin
  if auth.uid() is null or p_game is null or p_game !~ '^[a-z0-9_:-]{1,40}$' then
    return null;
  end if;
  select json_build_object(
           'version', version,
           'state', state,
           'bound', exists (select 1 from auth.identities i
                             where i.user_id = auth.uid()
                               and i.provider in ('email', 'google')))
    into v_out
    from public.player_saves
   where user_id = auth.uid() and game = p_game;
  return v_out;
end $$;

-- 讀自己全部個人存檔（沒登入回空陣列）
create or replace function public.psave_all() returns json
language plpgsql stable security definer set search_path = public as $$
declare v_out json;
begin
  if auth.uid() is null then return '[]'::json; end if;
  select coalesce(json_agg(json_build_object(
                    'game', game, 'version', version,
                    'state', state, 'updated_at', updated_at)
                  order by game), '[]'::json)
    into v_out
    from public.player_saves
   where user_id = auth.uid();
  return v_out;
end $$;

-- CAS 寫入：p_version 要等於目前 version 才寫得進去（新存檔傳 0 或 null），
-- 成功回新 version，版本對不上回 null（前端重新 psave_get 再決定）。
-- 格式／大小／列數超限直接 raise，前端可顯示錯誤，不會誤認成衝突。
create or replace function public.psave_cas(p_game text, p_version int, p_state jsonb)
returns int
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_expect int := coalesce(p_version, 0);
  v_cur public.player_saves%rowtype;
  v_state jsonb := p_state;
  v_cid uuid;
  v_new_version int;
begin
  if v_uid is null then return null; end if;
  if p_game is null or p_game !~ '^[a-z0-9_:-]{1,40}$' then
    raise exception 'bad_game';
  end if;
  if p_state is null then raise exception 'bad_state'; end if;
  if octet_length(p_state::text) > 262144 then raise exception 'state_too_large'; end if;
  if v_expect < 0 then raise exception 'bad_version'; end if;

  -- 同一人同時寫入先排隊，CAS 與 64 列上限才不會被併發鑽過去
  perform pg_advisory_xact_lock(hashtextextended(v_uid::text, 215));

  -- 出處小窩（不在任何小窩也能存個人檔，source 留 null／保留舊出處）
  if to_regprocedure('public.my_couple()') is not null then
    v_cid := public.my_couple();
  end if;

  select * into v_cur from public.player_saves
   where user_id = v_uid and game = p_game for update;

  if not found then
    if v_expect <> 0 then return null; end if;
    if (select count(*) from public.player_saves where user_id = v_uid) >= 64 then
      raise exception 'too_many_saves';
    end if;
    insert into public.player_saves (user_id, game, version, state, source_couple_id)
    values (v_uid, p_game, 1, v_state, v_cid)
    returning version into v_new_version;
    return v_new_version;
  end if;

  if v_cur.version <> v_expect then return null; end if;

  -- 深淵不可倒退：就算拿著正確版本寫入較弱的 state，
  -- maxStage／lv／kills 也只會被拉回歷史最高，不會被洗掉
  if p_game = 'dungeon'
     and jsonb_typeof(v_state) = 'object'
     and jsonb_typeof(v_cur.state) = 'object' then
    v_state := v_state || jsonb_build_object(
      'maxStage', greatest(
        coalesce(public.psave_num(v_state, 'maxStage'), public.psave_num(v_state, 'stage'), 1),
        coalesce(public.psave_num(v_cur.state, 'maxStage'), public.psave_num(v_cur.state, 'stage'), 1)),
      'lv', greatest(
        coalesce(public.psave_num(v_state, 'lv'), 1),
        coalesce(public.psave_num(v_cur.state, 'lv'), 1)),
      'kills', greatest(
        coalesce(public.psave_num(v_state, 'kills'), 0),
        coalesce(public.psave_num(v_cur.state, 'kills'), 0)));
    if octet_length(v_state::text) > 262144 then raise exception 'state_too_large'; end if;
  end if;

  update public.player_saves
     set state = v_state, version = version + 1,
         source_couple_id = coalesce(v_cid, source_couple_id),
         updated_at = now()
   where user_id = v_uid and game = p_game
  returning version into v_new_version;
  return v_new_version;
end $$;

revoke all on function public.psave_get(text) from public, anon;
revoke all on function public.psave_all() from public, anon;
revoke all on function public.psave_cas(text, int, jsonb) from public, anon;
grant execute on function public.psave_get(text) to authenticated;
grant execute on function public.psave_all() to authenticated;
grant execute on function public.psave_cas(text, int, jsonb) to authenticated;

-- ===== 個人存檔搬移：舊 uid -> 新 uid =====
-- 保留 update_214 全部既有行為（深淵 dg 取較強、舊長 key、abyss_rank、player_profiles），
-- 再加 player_saves 逐款合併。表不存在就跳過該段，214／212 沒跑過也不會炸。
create or replace function public.migrate_personal_save(p_cid uuid, p_old uuid, p_new uuid)
returns void
language plpgsql security definer set search_path = public as $$
declare
  v_old_key text := 'dg:' || substr(replace(p_old::text, '-', ''), 1, 16);
  v_new_key text := 'dg:' || substr(replace(p_new::text, '-', ''), 1, 16);
  v_old_st jsonb; v_new_st jsonb;
  v_games text[]; v_game text;
  r record; n record;
  v_os numeric; v_ol numeric; v_ok numeric;
  v_ns numeric; v_nl numeric; v_nk numeric;
  v_win jsonb;
begin
  if p_old is null or p_new is null or p_old = p_new then return; end if;

  -- 與 psave_cas 同一把鎖（依 uid 排序拿，避免兩邊互搬死鎖），搬移途中不會被同時寫入插隊
  perform pg_advisory_xact_lock(hashtextextended(least(p_old::text, p_new::text), 215));
  perform pg_advisory_xact_lock(hashtextextended(greatest(p_old::text, p_new::text), 215));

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

  -- 個人存檔（update_215）：逐款搬舊 uid -> 新 uid，搬移刪舊，不複製
  --   dungeon：取 (maxStage, lv, kills) 較強的整份，但三個數字取 max，最高關卡不可倒退
  --   其他款：取 updated_at 較新的整份（同時間保留新帳號那份）
  --   合併後 version 拉到兩邊最大 +1，拿著舊版本的裝置寫入會衝突、重新讀取，不會蓋掉合併結果
  --   64 列上限是 psave_cas 的防濫用閘門；搬移以不遺失紀錄優先，不因上限丟棄任何一款
  if to_regclass('public.player_saves') is not null then
    select coalesce(array_agg(game order by game), '{}') into v_games
      from public.player_saves where user_id = p_old;
    foreach v_game in array v_games loop
      select * into r from public.player_saves where user_id = p_old and game = v_game;
      if not found then continue; end if;
      select * into n from public.player_saves where user_id = p_new and game = v_game;

      if not found then
        -- 新帳號沒這款：整列搬過去，version／updated_at 原樣保留
        update public.player_saves
           set user_id = p_new,
               source_couple_id = coalesce(p_cid, source_couple_id)
         where user_id = p_old and game = v_game;
      elsif v_game = 'dungeon' then
        v_os := coalesce(public.psave_num(r.state, 'maxStage'), public.psave_num(r.state, 'stage'), 1);
        v_ol := coalesce(public.psave_num(r.state, 'lv'), 1);
        v_ok := coalesce(public.psave_num(r.state, 'kills'), 0);
        v_ns := coalesce(public.psave_num(n.state, 'maxStage'), public.psave_num(n.state, 'stage'), 1);
        v_nl := coalesce(public.psave_num(n.state, 'lv'), 1);
        v_nk := coalesce(public.psave_num(n.state, 'kills'), 0);
        v_win := case when (v_os, v_ol, v_ok) > (v_ns, v_nl, v_nk) then r.state else n.state end;
        if jsonb_typeof(v_win) = 'object' then
          v_win := v_win || jsonb_build_object(
            'maxStage', greatest(v_os, v_ns),
            'lv', greatest(v_ol, v_nl),
            'kills', greatest(v_ok, v_nk));
        end if;
        update public.player_saves
           set state = v_win,
               version = greatest(r.version, n.version) + 1,
               source_couple_id = coalesce(p_cid, n.source_couple_id, r.source_couple_id),
               created_at = least(r.created_at, n.created_at),
               updated_at = greatest(r.updated_at, n.updated_at)
         where user_id = p_new and game = v_game;
        delete from public.player_saves where user_id = p_old and game = v_game;
      elsif r.updated_at > n.updated_at then
        update public.player_saves
           set state = r.state,
               version = greatest(r.version, n.version) + 1,
               source_couple_id = coalesce(p_cid, r.source_couple_id, n.source_couple_id),
               created_at = least(r.created_at, n.created_at),
               updated_at = r.updated_at
         where user_id = p_new and game = v_game;
        delete from public.player_saves where user_id = p_old and game = v_game;
      else
        -- 新帳號那份較新或同時間：保留它，只補出處與最早建立時間，舊列刪除
        update public.player_saves
           set source_couple_id = coalesce(p_cid, n.source_couple_id, r.source_couple_id),
               created_at = least(r.created_at, n.created_at)
         where user_id = p_new and game = v_game;
        delete from public.player_saves where user_id = p_old and game = v_game;
      end if;
    end loop;
  end if;
end $$;
revoke all on function public.migrate_personal_save(uuid, uuid, uuid) from public, anon, authenticated;

-- ===== 以下兩支與 update_214 相同（自包含：214 沒跑過時，搬移也要有人呼叫） =====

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

  -- 搬回自己名下（有舊 uid 就走完整搬移，含排行榜／玩家檔案／個人存檔；沒有就直接搬存檔列）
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
  -- 個人存檔搬移：深淵進度／排行榜／玩家檔案／個人存檔跟著人走，不因換帳號消失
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

select '個人存檔好了：紀錄跟著綁定帳號走，刪小窩不會不見（update_215，含 214，跑過後不要再跑 214）' as result;
