-- 喵喵小窩 更新 120：只有創立小窩的人可以移除成員和刪除小窩
-- 創立者＝小窩裡最早加入的人（members 依 created_at 排序的第一位）。
-- 創立者自己離開後，由次早加入的人接任創立者權限。
-- 離開小窩（leave_couple）人人可用，不受影響；負責人後台的移人／刪窩也不受影響。
-- 這份包含 remove_member 的完整定義：還沒跑 update_119 的話，跑這份就好，不用再跑 119。
-- 可以重複執行。

create or replace function public.remove_member(p_uid uuid) returns json
language plpgsql security definer set search_path = public as $$
declare cid uuid := public.my_couple();
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if cid is null then raise exception 'not_in_nest'; end if;
  if auth.uid() <> (select user_id from members where couple_id = cid order by created_at limit 1) then
    raise exception 'not_creator';
  end if;
  if p_uid = auth.uid() then raise exception 'cannot_remove_self'; end if;
  if not exists (select 1 from members where user_id = p_uid and couple_id = cid) then
    raise exception 'not_found';
  end if;
  delete from push_subs where user_id = p_uid;
  delete from members where user_id = p_uid and couple_id = cid;
  return json_build_object('ok', true);
end $$;
revoke all on function public.remove_member(uuid) from public, anon;
grant execute on function public.remove_member(uuid) to authenticated;

create or replace function public.delete_my_couple() returns void
language plpgsql security definer set search_path = public as $$
declare c uuid := public.my_couple();
begin
  if c is null then return; end if;
  if auth.uid() is null or auth.uid() <> (select user_id from members where couple_id = c order by created_at limit 1) then
    raise exception 'not_creator';
  end if;
  if (select count(*) from members where couple_id = c) > 2 then raise exception 'family_leave_instead'; end if;
  delete from public.couples where id = c;
end $$;
revoke all on function public.delete_my_couple() from public, anon;
grant execute on function public.delete_my_couple() to authenticated;

select '只有創立小窩的人可以移除成員和刪除小窩了（update_120）' as result;
