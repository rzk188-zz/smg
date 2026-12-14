-- 喵喵小窩 更新 138：雙人小窩清理改 30 天
-- 原本：雙人小窩（情侶／閨蜜／兄弟）開了 14 天還是只有一個人，而且 14 天都沒打開，會自動清理。
-- 改為：開了 30 天還是只有一個人，而且 30 天都沒打開，才會自動清理。
-- 90 天完全沒人打開的清理、空小窩 1 小時清理、負責人／VIP 小窩豁免都不變。
-- 後台「快被刪」預估與刪除紀錄原因（wait30）一併同步。可以重複執行。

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
  -- 雙人小窩（情侶／閨蜜／兄弟）開了 30 天還是只有一個人，而且 30 天都沒打開（負責人／VIP 小窩不刪）
  delete from couples c
  where not coalesce(c.is_owner, false)
    and not coalesce(c.vip, false)
    and c.created_at < now() - interval '30 days'
    and coalesce((select g.state->>'mode' from game_state g where g.couple_id = c.id and g.game = 'room'), 'couple') <> 'solo'
    and (select count(*) from members m where m.couple_id = c.id) < 2
    and not exists (select 1 from members m where m.couple_id = c.id and greatest(m.seen_at, m.updated_at) > now() - interval '30 days')
    and not exists (select 1 from game_state g where g.couple_id = c.id and g.game <> 'room' and g.updated_at > now() - interval '30 days')
    and not exists (select 1 from messages x where x.couple_id = c.id and x.created_at > now() - interval '30 days');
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

-- 刪除紀錄原因改記 wait30（舊的 wait14 紀錄保留，後台仍看得懂）
create or replace function public.couple_dellog_trg() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_n int; v_why text; v_uid uuid := auth.uid(); v_mine uuid;
begin
  select count(*) into v_n from members where couple_id = old.id;
  if v_uid is null then
    -- 排程（每天清理）或負責人在 SQL 頁面刪的
    v_why := case when v_n = 0 then 'empty'
                  when old.created_at < now() - interval '90 days' and nest_last_at(old.id) < now() - interval '90 days' then 'idle90'
                  else 'wait30' end;
  else
    select couple_id into v_mine from members where user_id = v_uid;
    v_why := case when v_mine = old.id then 'self'
                  when is_site_owner() then 'admin'
                  when v_mine is not null then 'join'
                  else 'left' end;
  end if;
  insert into couple_dellog (couple_id, code, mode, n, names, created_at, last_at, msgs, reason)
  values (old.id, old.code,
    coalesce((select g.state->>'mode' from game_state g where g.couple_id = old.id and g.game = 'room'), 'couple'),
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

-- 負責人後台：快被刪掉的等人小窩（5 天內，改以 30 天推算；VIP 不會被清就不列）＋最近 100 個被刪的小窩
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
    select *, greatest(created_at, last_at) + interval '30 days' as del_at from w where mode <> 'solo'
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

select '雙人小窩清理改 30 天了（update_138）' as result;
