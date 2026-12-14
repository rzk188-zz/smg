-- 喵喵小窩 更新 135：離開小窩再重新加入，贊助回饋（限定貓／徽章）不會消失
--  原因：贊助紀錄 sponsor_rewards 只認 user_id；離開小窩時前端會登出，
--  重新加入就變成一個全新的匿名帳號（新 user_id），舊紀錄變成後台顯示的「（已離開）」，
--  限定貓和徽章就都不見了。
--  修法（跟限定禮物 gift_got 同一套認人方式）：
--    1. sponsor_rewards 多記 couple_id＋name（發放時由 admin 函式寫入；不加外鍵，
--       小窩被刪掉也不會連帶刪掉贊助紀錄）。
--    2. 舊紀錄回填：還在小窩裡的用 members；已離開的用 gift_got（399／699 發放時有記
--       小窩＋暱稱）；199 徽章那一級用同一個舊帳號其他級距回填。
--    3. sponsor_me()：用同小窩＋同暱稱重新加入時，自動把舊帳號的贊助紀錄接回新帳號
--       （舊帳號還在別的小窩當成員的話不接，避免接錯人）。
--    4. sponsor_badges()：名字旁徽章同樣認小窩＋暱稱。
--  跑完這份後，已離開的那幾筆會在玩家重新加入（同小窩、同暱稱）並打開小窩時自動接回，
--  不用在後台重新發放。也要重新部署 admin 函式（之後發放才會記小窩＋暱稱）。
--  可以重複執行。

alter table public.sponsor_rewards add column if not exists couple_id uuid;
alter table public.sponsor_rewards add column if not exists name text;

-- 回填 1：還在小窩裡的人
update public.sponsor_rewards r
   set couple_id = m.couple_id, name = m.name
  from public.members m
 where m.user_id = r.user_id and (r.couple_id is null or r.name is null);

-- 回填 2：已離開的人，用發放限定貓時記下的 gift_got（小窩＋暱稱）
update public.sponsor_rewards r
   set couple_id = g.couple_id, name = g.name
  from public.gift_got g
 where g.uid = r.user_id
   and ((r.tier = 2 and g.k = 'spGalaxy') or (r.tier = 3 and g.k like 'spPh%'))
   and (r.couple_id is null or r.name is null);

-- 回填 3：199 徽章那一級沒有 gift_got，用同一個舊帳號其他級距的小窩＋暱稱
update public.sponsor_rewards r
   set couple_id = s.couple_id, name = s.name
  from public.sponsor_rewards s
 where s.user_id = r.user_id and s.couple_id is not null and s.name is not null
   and (r.couple_id is null or r.name is null);

create index if not exists sponsor_rewards_couple_name_idx
  on public.sponsor_rewards (couple_id, name);

create or replace function public.sponsor_me() returns json
language plpgsql security definer set search_path = public as $$
declare m members; r record;
begin
  if auth.uid() is null then return null; end if;
  select * into m from members where user_id = auth.uid();
  if m.user_id is not null then
    -- 重新加入（新帳號、同小窩、同暱稱）：把舊帳號的贊助紀錄接回來
    for r in
      select * from sponsor_rewards
       where user_id <> auth.uid() and couple_id = m.couple_id and name = m.name
         and not exists (select 1 from members x where x.user_id = sponsor_rewards.user_id)
    loop
      if exists (select 1 from sponsor_rewards where user_id = auth.uid() and tier = r.tier) then
        -- 新帳號已經有同一級（例如負責人已補發）：金額取較大的，舊的那筆刪掉不重複算
        update sponsor_rewards set amount = greatest(amount, r.amount),
               couple_id = m.couple_id, name = m.name, updated_at = now()
         where user_id = auth.uid() and tier = r.tier;
        delete from sponsor_rewards where user_id = r.user_id and tier = r.tier;
      else
        update sponsor_rewards set user_id = auth.uid(), updated_at = now()
         where user_id = r.user_id and tier = r.tier;
      end if;
      -- 限定貓紀錄也一起接回新帳號（後台收回時才刪得到）
      update gift_got set uid = auth.uid()
       where uid = r.user_id and couple_id = m.couple_id and name = m.name
         and k in ('spGalaxy','spPh1','spPh2','spPh3','spPh4','spPh5','spPh6');
    end loop;
    -- 自己現有的紀錄補上小窩＋暱稱（之後離開再回來才認得）
    update sponsor_rewards set couple_id = m.couple_id, name = m.name
     where user_id = auth.uid() and (couple_id is distinct from m.couple_id or name is distinct from m.name);
  end if;
  return (select json_build_object(
           'tier', max(tier),
           'tiers', coalesce(json_agg(tier order by tier), '[]'::json),
           'amount', coalesce(sum(amount), 0),
           'at', max(updated_at))
    from sponsor_rewards where user_id = auth.uid()
  having count(*) > 0);
end $$;

create or replace function public.sponsor_badges(p_uids uuid[]) returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('uid', uid, 'tier', mx, 'tiers', tiers)), '[]'::json)
    from (select m.user_id as uid, max(r.tier) as mx, json_agg(distinct r.tier) as tiers
            from members m
            join sponsor_rewards r
              on r.user_id = m.user_id or (r.couple_id = m.couple_id and r.name = m.name)
           where m.user_id = any(coalesce(p_uids, '{}'::uuid[]))
           group by m.user_id) s
$$;

revoke all on function public.sponsor_me() from public, anon;
revoke all on function public.sponsor_badges(uuid[]) from public, anon;
grant execute on function public.sponsor_me() to authenticated;
grant execute on function public.sponsor_badges(uuid[]) to authenticated;

grant select, insert, update, delete on public.sponsor_rewards to service_role;

select '贊助回饋重新加入不會消失了（update_135）' as result;
