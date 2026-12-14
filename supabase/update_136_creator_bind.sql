-- 喵喵小窩 更新 136：創立人綁定——離開了也還是原創立人，不換人
--  以前：創立者＝目前最早加入的成員，創立人一離開，次早加入的人就接任
--        （可以移除成員、刪除小窩），創立人回來反而變成一般成員。
--  現在：創立人記在小窩上（couples.creator_uid＋creator_name，不加外鍵，
--        離開／被移除都不會被清掉）：
--    1. 新建小窩的人就是創立人，綁定不變。
--    2. 創立人離開後，沒有人接任；其他人只能離開，不能移除成員／刪除小窩。
--    3. 創立人用同一個邀請碼＋同暱稱重新加入（換手機變新帳號也一樣），
--       自動接回創立人權限；同帳號回來當然也是。
--    4. 既有小窩以「目前最早加入的成員」回填綁定（跑這份當下的創立者），
--       之後離開就不會再換人了。
--    5. 後台建立的空小窩還沒有創立人，第一位加入的人綁定為創立人。
--  可以重複執行。

alter table public.couples add column if not exists creator_uid uuid;
alter table public.couples add column if not exists creator_name text;

-- 回填：既有小窩綁定目前最早加入的成員
update public.couples c
   set creator_uid = m.user_id, creator_name = m.name
  from (select distinct on (couple_id) couple_id, user_id, name
          from public.members order by couple_id, created_at) m
 where m.couple_id = c.id and c.creator_uid is null;

-- 建立小窩：建立者綁定為創立人（沿用 setup.sql，只加綁定欄位）
create or replace function public.create_couple(p_name text, p_cat text) returns json
language plpgsql security definer set search_path = public as $$
declare v_cid uuid; v_code text;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  select m.couple_id, c.code into v_cid, v_code from members m join couples c on c.id = m.couple_id where m.user_id = auth.uid();
  if v_cid is not null then
    update members set name = left(p_name, 10), cat = p_cat, updated_at = now() where user_id = auth.uid();
    -- 自己本來就是綁定的創立人時，暱稱同步更新（之後換帳號回來認名字）
    update couples set creator_name = left(p_name, 10) where id = v_cid and creator_uid = auth.uid();
    return json_build_object('couple_id', v_cid, 'code', v_code);
  end if;
  loop
    v_code := upper(substr(translate(encode(extensions.gen_random_bytes(8), 'base64'), '/+=0O1lI', ''), 1, 6));
    exit when length(v_code) = 6 and not exists (select 1 from couples where code = v_code);
  end loop;
  insert into couples(code, creator_uid, creator_name) values (v_code, auth.uid(), left(p_name, 10)) returning id into v_cid;
  insert into members(user_id, couple_id, name, cat) values (auth.uid(), v_cid, left(p_name, 10), p_cat);
  return json_build_object('couple_id', v_cid, 'code', v_code);
end $$;
revoke all on function public.create_couple(text, text) from anon, public;
grant execute on function public.create_couple(text, text) to authenticated;

-- 用邀請碼加入（沿用 update_52，只加創立人綁定／接回）
create or replace function public.join_couple(p_code text, p_name text, p_cat text) returns json
language plpgsql security definer set search_path = public as $$
declare v_cid uuid; v_code text; v_n int; v_old uuid; v_max int; v_creator uuid; v_creator_name text;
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
  delete from members where couple_id = v_cid and name = left(p_name, 10) and user_id <> auth.uid();
  select count(*) into v_n from members where couple_id = v_cid and user_id <> auth.uid();
  if v_n >= v_max then raise exception 'full'; end if;
  select couple_id into v_old from members where user_id = auth.uid();
  insert into members(user_id, couple_id, name, cat) values (auth.uid(), v_cid, left(p_name, 10), left(coalesce(p_cat, 'orange'), 20))
    on conflict (user_id) do update set couple_id = excluded.couple_id, name = excluded.name, cat = excluded.cat, updated_at = now();
  -- 創立人綁定：還沒有創立人（後台建的空小窩）→ 第一位加入的人綁定；
  -- 原創立人離開後用同暱稱重新加入（新帳號）→ 接回綁定，還是同一個人；
  -- 其他人加入不會改變創立人。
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

-- 只有綁定的原創立人可以移除成員（沿用 update_120，改認綁定欄位）
create or replace function public.remove_member(p_uid uuid) returns json
language plpgsql security definer set search_path = public as $$
declare cid uuid := public.my_couple();
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if cid is null then raise exception 'not_in_nest'; end if;
  -- 還沒綁定的舊小窩：以目前最早加入者綁定（只綁一次，之後不換人）
  update couples c set creator_uid = m.user_id, creator_name = m.name
    from (select user_id, name from members where couple_id = cid order by created_at limit 1) m
   where c.id = cid and c.creator_uid is null;
  if auth.uid() <> (select creator_uid from couples where id = cid) then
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

-- 只有綁定的原創立人可以刪除小窩（沿用 update_120，改認綁定欄位）
create or replace function public.delete_my_couple() returns void
language plpgsql security definer set search_path = public as $$
declare c uuid := public.my_couple();
begin
  if c is null then return; end if;
  update couples x set creator_uid = m.user_id, creator_name = m.name
    from (select user_id, name from members where couple_id = c order by created_at limit 1) m
   where x.id = c and x.creator_uid is null;
  if auth.uid() is null or auth.uid() <> (select creator_uid from couples where id = c) then
    raise exception 'not_creator';
  end if;
  if (select count(*) from members where couple_id = c) > 2 then raise exception 'family_leave_instead'; end if;
  delete from public.couples where id = c;
end $$;
revoke all on function public.delete_my_couple() from public, anon;
grant execute on function public.delete_my_couple() to authenticated;

select '創立人綁定了：離開也還是原創立人，不換人（update_136）' as result;
