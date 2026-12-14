-- 喵喵小窩 更新 142：贊助名單改為負責人手動放，不自動顯示
--  取代 update_139／140 的「發放後自動上名單」：
--   * 贊助頁只顯示 thanks_notes 裡負責人在後台手動新增的人。
--   * 發放贊助回饋（sponsor_rewards）不會再自動把人放上名單，
--     負責人小窩自己的人（XX／PP 等）不會被自動放上去。
--   * sponsor_list() 改回空陣列，讓還沒更新的舊版前端也不會自動列出發放紀錄。
--   * 順手清掉先前自動新增、名字跟負責人小窩成員相同的感謝便利貼。
--  要上名單：後台 💖 贊助 →「💌 贊助名單（手動）」自己新增。
--  可以重複執行；沒跑過 update_139／140 的跑這份也沒問題。

create table if not exists public.thanks_notes (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 12),
  wish text not null default '' check (char_length(wish) <= 30),
  reply text not null default '' check (char_length(reply) <= 30),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.thanks_notes enable row level security;
grant select, insert, update, delete on public.thanks_notes to service_role;

-- 舊版前端還會呼叫 sponsor_list()：一律回空，不再從發放紀錄自動產生名單
create or replace function public.sponsor_list() returns json
language sql stable security definer set search_path = public as $$
  select '[]'::json
$$;
revoke all on function public.sponsor_list() from public, anon;
grant execute on function public.sponsor_list() to authenticated;

-- 清掉自動上牆時期留下的負責人小窩成員便利貼（手動新增的其他人保留）
delete from public.thanks_notes t
 where exists (
   select 1
     from public.members m
     join public.couples c on c.id = m.couple_id and coalesce(c.is_owner, false)
    where m.name = t.name
 );

select '贊助名單改為手動放了，不會自動顯示（update_142）' as result;
