-- 喵喵小窩 一次設定包 2（12/12）：115（成就任務貓＋後台只給負責人＋訊息補登）＋116（定位分享）＋117（VIP 小窩不被自動清理）
-- 用法：整份貼到 Supabase SQL Editor 按 Run，一次完成。可以重複執行，已經跑過的段落不會出錯。
-- 跑完再重新部署一次 admin Edge Function（最新版 index.ts），後台編輯、親密小魚乾、建立小窩就一起啟用；遊玩分頁只要重新整理後台頁。

-- 喵喵小窩 一次設定包（12/12）：成就任務貓（112）＋後台只給負責人本人（113）＋任務訊息數後台補登（114）
-- 用法：整份貼到 Supabase SQL Editor 按 Run，一次完成。可以重複執行，跑過的段落不會出錯。
-- 跑完看到最後一行「一次設定包好了」就成功。

-- 喵喵小窩 更新 112（12/12）：成就任務貓（星空貓／彩虹貓／電競貓／金幣貓）
--   每隻貓一個成就，達成就能領，領了就能換上。每個人自己集，沒有期限。
--   星空貓：在聊天室傳 50 則訊息（伺服器自己數 messages；單人小窩改成寫 10 張記事）
--   彩虹貓：來小窩報到 7 天（quest2_tick('day')，每個台灣日期算 1 天）
--   電競貓：玩遊戲 20 次（quest2_tick('game', 遊戲id)，離上一次算數的 3 分鐘以上才 +1）
--   金幣貓：存錢到撲滿 5 次（quest2_tick('save')）
--   只算 2026-12-12 00:00（台灣時間）之後做的事。
--   API：quest2_status()、quest2_tick(p_task, p_ref)、quest2_claim(p_cat)
--   防作弊：member_cat_guard 多檢查 q2star／q2rainbow／q2game／q2gold（領過的人，或全部小貓解鎖的小窩）
--   可以重複執行

create or replace function public.quest2_start() returns timestamptz language sql stable as $$
  select timestamptz '2026-12-12 00:00:00+08'
$$;

create table if not exists public.quest2_prog (
  user_id uuid not null,
  task text not null,
  ref text not null default '',
  at timestamptz not null default now(),
  primary key (user_id, task, ref)
);
alter table public.quest2_prog enable row level security;
revoke all on public.quest2_prog from public, anon, authenticated;

create table if not exists public.quest2_got (
  user_id uuid not null,
  cat text not null,
  at timestamptz not null default now(),
  primary key (user_id, cat)
);
alter table public.quest2_got enable row level security;
revoke all on public.quest2_got from public, anon, authenticated;

create table if not exists public.quest2_last (
  user_id uuid primary key,
  at timestamptz not null default now()
);
alter table public.quest2_last enable row level security;
revoke all on public.quest2_last from public, anon, authenticated;

create or replace function public.quest2_state(p_uid uuid) returns json
language plpgsql stable security definer set search_path = public as $$
declare
  m members;
  v_solo boolean := false;
  v_all boolean := false;
  n_msg int; n_day int; n_play int; n_save int; n_note int;
  cats jsonb := '{}'::jsonb;
  c text;
begin
  select * into m from members where user_id = p_uid;
  select coalesce((select g.state->>'mode' from members mm join game_state g on g.couple_id = mm.couple_id and g.game = 'room'
                   where mm.user_id = p_uid) = 'solo', false) into v_solo;
  if m.user_id is not null then v_all := nest_allcats(m.couple_id); end if;

  select count(*) into n_msg from (select 1 from messages where sender = p_uid and kind in ('text','sticker') and created_at >= quest2_start() limit 50) x;
  select count(*) into n_day from quest2_prog where user_id = p_uid and task = 'day';
  select count(*) into n_play from quest2_prog where user_id = p_uid and task = 'play';
  select count(*) into n_save from quest2_prog where user_id = p_uid and task = 'save';
  select count(*) into n_note from quest2_prog where user_id = p_uid and task = 'note';

  cats := cats || jsonb_build_object('q2star',
    jsonb_build_object('p', case when v_solo then least(n_note, 10) else n_msg end,
                       'need', case when v_solo then 10 else 50 end));
  cats := cats || jsonb_build_object('q2rainbow', jsonb_build_object('p', least(n_day, 7), 'need', 7));
  cats := cats || jsonb_build_object('q2game', jsonb_build_object('p', least(n_play, 20), 'need', 20));
  cats := cats || jsonb_build_object('q2gold', jsonb_build_object('p', least(n_save, 5), 'need', 5));

  foreach c in array array['q2star','q2rainbow','q2game','q2gold'] loop
    cats := jsonb_set(cats, array[c, 'got'], to_jsonb(
      v_all
      or exists (select 1 from quest2_got where user_id = p_uid and cat = c)
      or (m.user_id is not null and gift_has(m.couple_id, m.name, p_uid, c))));
  end loop;

  return json_build_object('on', true, 'solo', v_solo, 'cats', cats);
end $$;

create or replace function public.quest2_status() returns json
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  return quest2_state(auth.uid());
end $$;

create or replace function public.quest2_tick(p_task text, p_ref text default null) returns json
language plpgsql security definer set search_path = public as $$
declare
  u uuid := auth.uid();
  v_ref text := coalesce(p_ref, '');
  n int;
  v_last timestamptz;
begin
  if u is null then raise exception 'not_signed_in'; end if;
  if now() < quest2_start() or p_task is null or p_task not in ('day','game','save','note') then
    return quest2_state(u);
  end if;
  -- 限流：1 秒 1 次
  insert into quest2_last (user_id, at) values (u, now())
    on conflict (user_id) do update set at = now() where quest2_last.at < now() - interval '1 second';
  if not found then return quest2_state(u); end if;

  if p_task = 'day' then
    insert into quest2_prog (user_id, task, ref)
      select u, 'day', to_char(now() at time zone 'Asia/Taipei', 'YYYY-MM-DD')
      where (select count(*) from quest2_prog where user_id = u and task = 'day') < 30
      on conflict do nothing;
  elsif p_task = 'game' then
    if v_ref !~ '^[a-z0-9]{2,20}$' then return quest2_state(u); end if;
    select count(*), max(at) into n, v_last from quest2_prog where user_id = u and task = 'play';
    if n < 60 and (v_last is null or v_last < now() - interval '3 minutes') then
      insert into quest2_prog (user_id, task, ref) values (u, 'play', (n + 1)::text) on conflict do nothing;
    end if;
  else
    select count(*) into n from quest2_prog where user_id = u and task = p_task;
    if n < 30 then
      insert into quest2_prog (user_id, task, ref) values (u, p_task, (n + 1)::text) on conflict do nothing;
    end if;
  end if;
  return quest2_state(u);
end $$;

create or replace function public.quest2_claim(p_cat text) returns json
language plpgsql security definer set search_path = public as $$
declare
  u uuid := auth.uid();
  s json;
  m members;
begin
  if u is null then raise exception 'not_signed_in'; end if;
  if p_cat is null or p_cat not in ('q2star','q2rainbow','q2game','q2gold') then return json_build_object('error', 'bad_cat'); end if;
  if exists (select 1 from quest2_got where user_id = u and cat = p_cat) then
    return json_build_object('ok', true, 'cat', p_cat, 'again', true);
  end if;
  s := quest2_state(u);
  if not coalesce((s->'cats'->p_cat->>'got')::boolean, false)
     and coalesce((s->'cats'->p_cat->>'p')::int, 0) < coalesce((s->'cats'->p_cat->>'need')::int, 1) then
    return json_build_object('error', 'not_done');
  end if;
  insert into quest2_got (user_id, cat) values (u, p_cat) on conflict do nothing;
  select * into m from members where user_id = u;
  if m.user_id is not null then
    insert into gift_got (couple_id, name, k, uid) values (m.couple_id, m.name, p_cat, u) on conflict do nothing;
  end if;
  return json_build_object('ok', true, 'cat', p_cat);
end $$;

-- 換貓的檢查：在 update_107 的版本上多加成就任務貓
do $$
declare src text;
begin
  src := pg_get_functiondef('public.member_cat_guard()'::regprocedure);
  if position('q2star' in src) > 0 then return; end if;
  src := replace(src,
    $a$or new.cat ~ '^qn[1-6]$') then return new; end if;$a$,
    $b$or new.cat ~ '^qn[1-6]$' or new.cat in ('q2star','q2rainbow','q2game','q2gold')) then return new; end if;$b$);
  src := replace(src,
    $a$or gift_has(new.couple_id, new.name, new.user_id, 'qn'))) then
    new.cat := case when tg_op = 'UPDATE' then old.cat else 'orange' end;
  end if;$a$,
    $b$or gift_has(new.couple_id, new.name, new.user_id, 'qn'))) then
    new.cat := case when tg_op = 'UPDATE' then old.cat else 'orange' end;
  end if;
  -- 成就任務貓（update_112）：領過的人才能用
  if new.cat in ('q2star','q2rainbow','q2game','q2gold') and (tg_op = 'INSERT' or old.cat is distinct from new.cat)
     and not (exists (select 1 from quest2_got where user_id = new.user_id and cat = new.cat)
       or gift_has(new.couple_id, new.name, new.user_id, new.cat)) then
    new.cat := case when tg_op = 'UPDATE' then old.cat else 'orange' end;
  end if;$b$);
  if position('q2star' in src) = 0 then raise exception 'member_cat_guard 的內容跟預期的不一樣，沒有改'; end if;
  execute src;
end $$;

revoke all on function public.quest2_start() from public, anon, authenticated;
revoke all on function public.quest2_state(uuid) from public, anon, authenticated;
revoke all on function public.quest2_status() from public, anon;
revoke all on function public.quest2_tick(text, text) from public, anon;
revoke all on function public.quest2_claim(text) from public, anon;
grant execute on function public.quest2_status() to authenticated;
grant execute on function public.quest2_tick(text, text) to authenticated;
grant execute on function public.quest2_claim(text) to authenticated;

select '成就任務貓好了（update_112）' as result;

-- 喵喵小窩 更新 113（12/12）：後台只給負責人本人
--   以前：負責人小窩裡的兩個人都會看到後台（一個是負責人 boss、一個是管理員 admin）。
--   現在：is_site_owner() 改成「負責人本人」才算（負責人小窩最早加入的人），
--         同小窩的另一半打開 App 只會看到一般畫面，後台功能全部關閉。
--   另外多一個獨立後台頁 admin.html（用 ADMIN_KEY 密碼進 Edge Function admin），
--   只有知道密碼的人能用。可以重複執行。

create or replace function public.is_site_boss() returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and auth.uid() = (select user_id from members
    where couple_id = (select id from couples where is_owner limit 1) order by created_at limit 1)
$$;

create or replace function public.is_site_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select is_site_boss()
$$;

select '後台只給負責人本人好了（update_113）' as result;

-- 喵喵小窩 更新 114（12/12）：成就任務貓的「訊息數」可以由負責人後台補登
--   星空貓的訊息數本來是伺服器自己數 messages；後台編輯進度時，
--   用 quest2_prog 的 msgcredit 記錄補登的數量，quest2_state 把它加進去。
--   一般使用者不會有 msgcredit（quest2_tick 不收這個 task）。可以重複執行。

create or replace function public.quest2_state(p_uid uuid) returns json
language plpgsql stable security definer set search_path = public as $$
declare
  m members;
  v_solo boolean := false;
  v_all boolean := false;
  n_msg int; n_day int; n_play int; n_save int; n_note int; n_credit int;
  cats jsonb := '{}'::jsonb;
  c text;
begin
  select * into m from members where user_id = p_uid;
  select coalesce((select g.state->>'mode' from members mm join game_state g on g.couple_id = mm.couple_id and g.game = 'room'
                   where mm.user_id = p_uid) = 'solo', false) into v_solo;
  if m.user_id is not null then v_all := nest_allcats(m.couple_id); end if;

  select count(*) into n_msg from (select 1 from messages where sender = p_uid and kind in ('text','sticker') and created_at >= quest2_start() limit 50) x;
  select count(*) into n_credit from quest2_prog where user_id = p_uid and task = 'msgcredit';
  n_msg := least(n_msg + n_credit, 50);
  select count(*) into n_day from quest2_prog where user_id = p_uid and task = 'day';
  select count(*) into n_play from quest2_prog where user_id = p_uid and task = 'play';
  select count(*) into n_save from quest2_prog where user_id = p_uid and task = 'save';
  select count(*) into n_note from quest2_prog where user_id = p_uid and task = 'note';

  cats := cats || jsonb_build_object('q2star',
    jsonb_build_object('p', case when v_solo then least(n_note, 10) else n_msg end,
                       'need', case when v_solo then 10 else 50 end));
  cats := cats || jsonb_build_object('q2rainbow', jsonb_build_object('p', least(n_day, 7), 'need', 7));
  cats := cats || jsonb_build_object('q2game', jsonb_build_object('p', least(n_play, 20), 'need', 20));
  cats := cats || jsonb_build_object('q2gold', jsonb_build_object('p', least(n_save, 5), 'need', 5));

  foreach c in array array['q2star','q2rainbow','q2game','q2gold'] loop
    cats := jsonb_set(cats, array[c, 'got'], to_jsonb(
      v_all
      or exists (select 1 from quest2_got where user_id = p_uid and cat = c)
      or (m.user_id is not null and gift_has(m.couple_id, m.name, p_uid, c))));
  end loop;

  return json_build_object('on', true, 'solo', v_solo, 'cats', cats);
end $$;

select '成就任務貓後台補登好了（update_114）' as result;

-- 後台函式（service_role）讀寫新表需要的權限，順手補齊

grant select, insert, update, delete on public.quest2_prog, public.quest2_got, public.quest2_last to service_role;

grant select, insert, update, delete on all tables in schema public to service_role;

grant usage, select on all sequences in schema public to service_role;

select '一次設定包好了（112＋113＋114）' as result;


-- 喵喵小窩 更新 116：查看定位（雙方同意才分享，開著小窩才即時更新）
--   member_loc 存每個人的最新位置；sharing=false 的人不會被看到座標。
--   只有同小窩的成員看得到彼此，自己只能寫自己的那一列。
--   可以重複跑。

create table if not exists public.member_loc (
  user_id uuid primary key,
  couple_id uuid,
  lat double precision,
  lng double precision,
  acc double precision,
  sharing boolean default false,
  updated_at timestamptz default now()
);

alter table public.member_loc enable row level security;

drop policy if exists member_loc_select on public.member_loc;
create policy member_loc_select on public.member_loc
  for select to authenticated
  using (exists (select 1 from public.members m
                 where m.user_id = auth.uid() and m.couple_id = member_loc.couple_id));

drop policy if exists member_loc_insert on public.member_loc;
create policy member_loc_insert on public.member_loc
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists member_loc_update on public.member_loc;
create policy member_loc_update on public.member_loc
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists member_loc_delete on public.member_loc;
create policy member_loc_delete on public.member_loc
  for delete to authenticated
  using (user_id = auth.uid());

-- 新版 Supabase 用 SQL 建表不自動給表權限，要自己補（不然會 permission denied）
grant select, insert, update, delete on public.member_loc to authenticated;
grant select, insert, update, delete on public.member_loc to service_role;

select '定位分享好了（update_116）' as result;


-- 喵喵小窩 更新 117：VIP 小窩不被自動清理
-- 原因：負責人後台可以先建好小窩、產生邀請碼給玩家加入；
--       還沒人加入的空小窩原本會在 1 小時後被 cleanup_idle 刪掉，
--       VIP 小窩也可能在 90 天沒活動／雙人等 14 天時被清掉。
-- 改法：cleanup_idle 三段刪除都加上 VIP 豁免（跟負責人小窩一樣不刪）。
-- 後台建立小窩預設就是 VIP，所以邀請碼放著也不會被清掉。
-- 可以重複執行。

create or replace function public.cleanup_idle() returns int
language plpgsql security definer set search_path = public as $$
declare n int; n2 int; n3 int;
begin
  -- 90 天都沒人打開的小窩（負責人／VIP 小窩不刪）
  delete from couples c
  where not coalesce(c.is_owner, false)
    and not coalesce(c.vip, false)
    and c.created_at < now() - interval '90 days'
    and not exists (select 1 from members m where m.couple_id = c.id and greatest(m.seen_at, m.updated_at) > now() - interval '90 days')
    and not exists (select 1 from game_state g where g.couple_id = c.id and g.updated_at > now() - interval '90 days')
    and not exists (select 1 from messages x where x.couple_id = c.id and x.created_at > now() - interval '90 days');
  get diagnostics n = row_count;
  -- 雙人小窩（情侶／閨蜜／兄弟）開了 14 天還是只有一個人，而且 14 天都沒打開（負責人／VIP 小窩不刪）
  delete from couples c
  where not coalesce(c.is_owner, false)
    and not coalesce(c.vip, false)
    and c.created_at < now() - interval '14 days'
    and coalesce((select g.state->>'mode' from game_state g where g.couple_id = c.id and g.game = 'room'), 'couple') <> 'solo'
    and (select count(*) from members m where m.couple_id = c.id) < 2
    and not exists (select 1 from members m where m.couple_id = c.id and greatest(m.seen_at, m.updated_at) > now() - interval '14 days')
    and not exists (select 1 from game_state g where g.couple_id = c.id and g.game <> 'room' and g.updated_at > now() - interval '14 days')
    and not exists (select 1 from messages x where x.couple_id = c.id and x.created_at > now() - interval '14 days');
  get diagnostics n2 = row_count;
  -- 沒有人的空小窩（開了超過 1 小時；負責人／VIP 小窩不刪，後台先建的邀請碼才留得住）
  delete from couples c
  where not coalesce(c.is_owner, false)
    and not coalesce(c.vip, false)
    and c.created_at < now() - interval '1 hour'
    and not exists (select 1 from members m where m.couple_id = c.id);
  get diagnostics n3 = row_count;
  begin delete from cron.job_run_details where end_time < now() - interval '3 days'; exception when others then null; end;
  return n + n2 + n3;
end $$;
revoke all on function public.cleanup_idle() from public, anon, authenticated;

select 'VIP 小窩不會被自動清理了（update_117）' as result;


select '一次設定包 2 好了（115＋116＋117）' as result;
