-- 喵喵小窩 更新 119：一般成員可以移除同小窩的人
-- 同小窩任一成員可以把另一位成員移出小窩（跟任一人可以刪整個小窩一致，移除比較不破壞：
-- 小窩和聊天、遊戲紀錄都留著）。自己離開請用 leave_couple，這裡不能移除自己。
-- 被移出的人下次打開 App 會看到「你已經不在這個小窩了」；還記得邀請碼的話可以重新加入。
-- 可以重複執行。

create or replace function public.remove_member(p_uid uuid) returns json
language plpgsql security definer set search_path = public as $$
declare cid uuid := public.my_couple();
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if cid is null then raise exception 'not_in_nest'; end if;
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

select '可以移除同小窩成員了（update_119）' as result;
