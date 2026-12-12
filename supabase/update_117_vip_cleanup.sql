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
