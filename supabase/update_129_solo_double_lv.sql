-- ======================== update_129_solo_double_lv.sql ========================
-- 喵喵小窩 更新 129：單人小魚乾加倍（配合等級需求調降：Lv40 3525 → 1842，前端/函式換算）
--  單人小窩（mode='solo' 且只有 1 位成員）：每天打開 +4（原 +2）、玩單人遊戲 +2（原 +1，每天最多 3 次）、連續 7 天 +10（原 +5）
--  雙人/家人不變：兩人到齊 +2、全家到齊再 +3、一起玩 +1（每天最多 3 次）、連續 7 天 +5
-- 可重複跑（create or replace）。

create or replace function public.lv_checkin() returns json
language plpgsql security definer set search_path = public as $$
declare cid uuid := my_couple(); solo boolean; nm int; allc boolean := false; td date := lv_today(); both_ boolean; got int := 0; streak int := 0; d date; seven boolean := false; amt int; wamt int;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if cid is null then return json_build_object('ok', false); end if;
  insert into lv_checkin values (cid, td, auth.uid()) on conflict do nothing;
  -- 單人模式（只有一個人的單人小窩）：自己來了就算，獎勵加倍
  solo := coalesce((select state->>'mode' from game_state where couple_id = cid and game = 'room'), 'couple') = 'solo'
       and (select count(*) from members where couple_id = cid) = 1;
  amt := case when solo then 4 else 2 end;
  wamt := case when solo then 10 else 5 end;
  both_ := solo or ((select count(distinct user_id) from lv_checkin where couple_id = cid and day = td) >= 2
       and (select count(*) from members where couple_id = cid) >= 2);
  if both_ then
    insert into lv_bonus (couple_id, day, kind, n) values (cid, td, 'both', amt) on conflict do nothing;
    if found then perform lv_add(cid, amt); got := amt; end if;
    d := td; while exists (select 1 from lv_bonus where couple_id = cid and day = d and kind = 'both') loop streak := streak + 1; d := d - 1; exit when streak > 400; end loop;
    nm := (select count(*) from members where couple_id = cid);
    if nm >= 3 and (select count(distinct l.user_id) from lv_checkin l join members m on m.user_id = l.user_id and m.couple_id = cid where l.couple_id = cid and l.day = td) >= nm then
      insert into lv_bonus (couple_id, day, kind, n) values (cid, td, 'all', 3) on conflict do nothing;
      if found then perform lv_add(cid, 3); got := got + 3; allc := true; end if;
    end if;
    if streak >= 7 and streak % 7 = 0 then
      insert into lv_bonus (couple_id, day, kind, n) values (cid, td, 'week', wamt) on conflict do nothing;
      if found then perform lv_add(cid, wamt); got := got + wamt; seven := true; end if;
    end if;
  end if;
  return json_build_object('ok', true, 'both', both_, 'got', got, 'streak', streak, 'week', seven, 'all', allc);
end $$;
revoke all on function public.lv_checkin() from public, anon;
grant execute on function public.lv_checkin() to authenticated;

create or replace function public.lv_play(p_game text) returns json
language plpgsql security definer set search_path = public as $$
declare cid uuid := my_couple(); td date := lv_today(); c int; solo boolean; amt int;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if cid is null then return json_build_object('ok', false); end if;
  solo := coalesce((select state->>'mode' from game_state where couple_id = cid and game = 'room'), 'couple') = 'solo'
       and (select count(*) from members where couple_id = cid) = 1;
  if (select count(*) from members where couple_id = cid) < 2 and not solo then return json_build_object('ok', false); end if;
  amt := case when solo then 2 else 1 end;
  insert into lv_bonus (couple_id, day, kind, n) values (cid, td, 'play', 0) on conflict do nothing;
  update lv_bonus set n = n + 1 where couple_id = cid and day = td and kind = 'play' and n < 3 returning n into c;
  if c is null then return json_build_object('ok', false, 'full', true); end if;
  perform lv_add(cid, amt);
  return json_build_object('ok', true, 'n', c, 'got', amt);
end $$;
revoke all on function public.lv_play(text) from public, anon;
grant execute on function public.lv_play(text) to authenticated;

select '單人小魚乾加倍好了（簽到+4、遊戲+2、連續7天+10）' as result;
