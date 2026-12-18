-- 喵喵小窩 更新 210：小窩自動清理全部改 90 天＋每個月提醒一次
-- 到「小窩」Supabase 專案 → SQL Editor → New query，整段貼上按 Run（可重複執行）。
-- 改法：
--   1. 90 天完全沒人打開 → 自動刪除（不變）。
--   2. 雙人小窩只有一個人等加入：30 天 → 90 天（開滿 90 天且 90 天沒打開才刪）。
--   3. 沒有人的空小窩：1 小時 → 90 天。
--   4. 負責人／VIP 小窩照舊豁免，不刪也不提醒。
--   5. 每個月提醒：小窩閒置滿 30 天、60 天時，各推播提醒一次
--      （聊天室留一則系統訊息 kind='cleanup_warn'，手機有開通知會跳推播；
--        打開小窩就重新計時，下次閒置滿 30 天再提醒）。
--      提醒訊息不算「有人打開」，不會把 90 天計時往後延。
-- 注意：單人／等待中的小窩只有一個人，要讓那個人也收到推播，
--       還要把最新版 push 函式部署到小窩專案 Edge Functions → push → Deploy。
--       沒部署 push 的話，雙人以上小窩照舊收得到（寄件人以外的人），單人只會在聊天室看到訊息。

alter table public.couples add column if not exists cleanup_warned_at timestamptz;

-- 小窩最後一次有人用的時間（成員上線、遊戲存檔、訊息取最新；清理提醒訊息不算）
create or replace function public.nest_last_at(p_cid uuid) returns timestamptz
language sql stable security definer set search_path = public as $$
  select greatest(
    (select c.created_at from couples c where c.id = p_cid),
    (select max(greatest(m.seen_at, m.updated_at)) from members m where m.couple_id = p_cid),
    (select max(g.updated_at) from game_state g where g.couple_id = p_cid and g.game <> 'room'),
    (select max(x.created_at) from messages x where x.couple_id = p_cid and x.kind <> 'cleanup_warn'))
$$;
revoke all on function public.nest_last_at(uuid) from public, anon, authenticated;

create or replace function public.cleanup_idle() returns int
language plpgsql security definer set search_path = public as $$
declare n int; n2 int; n3 int;
begin
  -- 90 天都沒人打開的小窩（負責人／VIP 小窩不刪；清理提醒訊息不算有人打開）
  delete from couples c
  where not coalesce(c.is_owner, false)
    and not coalesce(c.vip, false)
    and c.created_at < now() - interval '90 days'
    and not exists (select 1 from members m where m.couple_id = c.id and greatest(m.seen_at, m.updated_at) > now() - interval '90 days')
    and not exists (select 1 from game_state g where g.couple_id = c.id and g.updated_at > now() - interval '90 days')
    and not exists (select 1 from messages x where x.couple_id = c.id and x.kind <> 'cleanup_warn' and x.created_at > now() - interval '90 days');
  get diagnostics n = row_count;
  -- 雙人小窩（情侶／閨蜜／兄弟）開了 90 天還是只有一個人，而且 90 天都沒打開（負責人／VIP 小窩不刪）
  delete from couples c
  where not coalesce(c.is_owner, false)
    and not coalesce(c.vip, false)
    and c.created_at < now() - interval '90 days'
    and coalesce((select g.state->>'mode' from game_state g where g.couple_id = c.id and g.game = 'room'), 'couple') <> 'solo'
    and (select count(*) from members m where m.couple_id = c.id) < 2
    and not exists (select 1 from members m where m.couple_id = c.id and greatest(m.seen_at, m.updated_at) > now() - interval '90 days')
    and not exists (select 1 from game_state g where g.couple_id = c.id and g.game <> 'room' and g.updated_at > now() - interval '90 days')
    and not exists (select 1 from messages x where x.couple_id = c.id and x.kind <> 'cleanup_warn' and x.created_at > now() - interval '90 days');
  get diagnostics n2 = row_count;
  -- 沒有人的空小窩（開了超過 90 天；負責人／VIP 小窩不刪，後台先建的邀請碼才留得住）
  delete from couples c
  where not coalesce(c.is_owner, false)
    and not coalesce(c.vip, false)
    and c.created_at < now() - interval '90 days'
    and not exists (select 1 from members m where m.couple_id = c.id);
  get diagnostics n3 = row_count;
  -- 每個月提醒一次：閒置滿 30 天提醒、滿 60 天再提醒（打開過就重新計時）
  with cand as (
    select c.id, c.cleanup_warned_at, nest_last_at(c.id) as last_at,
      (select m.user_id from members m where m.couple_id = c.id order by m.created_at limit 1) as sender
    from couples c
    where not coalesce(c.is_owner, false)
      and not coalesce(c.vip, false)
      and exists (select 1 from members m where m.couple_id = c.id)
  ), due as (
    select * from cand
    where sender is not null
      and last_at <= now() - interval '30 days'
      and last_at > now() - interval '90 days'
      and (cleanup_warned_at is null
           or cleanup_warned_at < last_at
           or cleanup_warned_at <= now() - interval '30 days')
  ), ins as (
    insert into messages (couple_id, sender, name, cat, body, kind)
    select d.id, d.sender, '喵喵小窩', 'orange',
      '⏰ 小窩已經 ' || floor(extract(epoch from (now() - d.last_at)) / 86400)::int
        || ' 天沒人打開了，滿 90 天會自動刪除（還剩約 '
        || ceil(extract(epoch from (d.last_at + interval '90 days' - now())) / 86400)::int
        || ' 天）。偶爾打開一下就沒事，每個月會提醒一次 🐾',
      'cleanup_warn'
    from due d
    returning couple_id
  )
  update couples c set cleanup_warned_at = now() from ins where c.id = ins.couple_id;
  begin delete from cron.job_run_details where end_time < now() - interval '3 days'; exception when others then null; end;
  return n + n2 + n3;
end $$;
revoke all on function public.cleanup_idle() from public, anon, authenticated;

-- 刪除紀錄原因改記 wait90（舊的 wait14／wait30 紀錄保留，後台仍看得懂）
create or replace function public.couple_dellog_trg() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_n int; v_why text; v_uid uuid := auth.uid(); v_mine uuid; v_mode text;
begin
  select count(*) into v_n from members where couple_id = old.id;
  v_mode := coalesce((select g.state->>'mode' from game_state g where g.couple_id = old.id and g.game = 'room'), 'couple');
  if v_uid is null then
    -- 排程（每天清理）或負責人在 SQL 頁面刪的
    v_why := case when v_n = 0 then 'empty'
                  when v_n < 2 and v_mode <> 'solo'
                       and old.created_at < now() - interval '90 days'
                       and nest_last_at(old.id) < now() - interval '90 days' then 'wait90'
                  else 'idle90' end;
  else
    select couple_id into v_mine from members where user_id = v_uid;
    v_why := case when v_mine = old.id then 'self'
                  when is_site_owner() then 'admin'
                  when v_mine is not null then 'join'
                  else 'left' end;
  end if;
  insert into couple_dellog (couple_id, code, mode, n, names, created_at, last_at, msgs, reason)
  values (old.id, old.code, v_mode,
    v_n, (select string_agg(m.name, '、' order by m.created_at) from members m where m.couple_id = old.id),
    old.created_at, nest_last_at(old.id), (select count(*) from messages x where x.couple_id = old.id), v_why);
  -- 只留 120 天
  if random() < 0.05 then delete from couple_dellog where at < now() - interval '120 days'; end if;
  return old;
exception when others then
  return old;   -- 紀錄失敗也不能擋到刪除
end $$;
revoke all on function public.couple_dellog_trg() from public, anon, authenticated;
drop trigger if exists couple_dellog_trg on public.couples;
create trigger couple_dellog_trg before delete on public.couples for each row execute function public.couple_dellog_trg();

-- 負責人後台：快被刪掉的等人小窩（5 天內，改以 90 天推算；VIP 不會被清就不列）＋最近 100 個被刪的小窩
create or replace function public.admin_nest_watch() returns json
language plpgsql security definer set search_path = public as $$
declare res json;
begin
  if not is_site_owner() then raise exception 'not_owner'; end if;
  with w as (
    select c.id, c.code, c.created_at,
      coalesce((select g.state->>'mode' from game_state g where g.couple_id = c.id and g.game = 'room'), 'couple') as mode,
      (select string_agg(m.name, '、') from members m where m.couple_id = c.id) as names,
      nest_last_at(c.id) as last_at
    from couples c
    where not coalesce(c.is_owner, false)
      and not coalesce(c.vip, false)
      and (select count(*) from members m where m.couple_id = c.id) between 1 and 1
  ), s as (
    select *, greatest(created_at, last_at) + interval '90 days' as del_at from w where mode <> 'solo'
  )
  select json_build_object(
    'soon_n', (select count(*) from s where del_at < now() + interval '5 days'),
    'soon', coalesce((select json_agg(json_build_object('code', code, 'mode', mode, 'names', names, 'created_at', created_at, 'last_at', last_at, 'del_at', del_at) order by del_at)
                      from (select * from s where del_at < now() + interval '5 days' order by del_at limit 100) t), '[]'::json),
    'week', (select json_object_agg(reason, n) from (select reason, count(*) n from couple_dellog where at > now() - interval '7 days' group by reason) r),
    'log', coalesce((select json_agg(json_build_object('at', at, 'code', code, 'mode', mode, 'n', n, 'names', names, 'created_at', created_at, 'last_at', last_at, 'msgs', msgs, 'reason', reason) order by at desc)
                     from (select * from couple_dellog order by at desc limit 100) t), '[]'::json))
  into res;
  return res;
end $$;
revoke all on function public.admin_nest_watch() from public, anon;
grant execute on function public.admin_nest_watch() to authenticated;

select '小窩清理全部改 90 天、每個月提醒一次了（update_210）' as result;
