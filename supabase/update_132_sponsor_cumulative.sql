-- 喵喵小窩 更新 132：贊助回饋分次發放累積保留
--  贊助頁各級距回饋仍獨立（699 不含 399 銀河披風喵／星河徽章、199 支持者徽章），
--  但後台分次發放的級距要全部保留：先發 399 再發 699，399 的貓和徽章不能消失（199 同理）。
--  做法：sponsor_rewards 主鍵由 user_id 改成 (user_id, tier)，一人可同時擁有多個級距；
--  sponsor_me / sponsor_badges 多回 tiers 陣列（tier 仍回最高級，相容舊前端）。
--  已被舊版覆蓋掉的級距救不回來，跑完這份＋重新部署 admin 函式後，在後台把消失的那一級再發一次即可，之後不會再被覆蓋。
--  可以重複執行。

create table if not exists public.sponsor_rewards (
  user_id uuid not null,
  tier int not null check (tier between 1 and 3),
  amount int not null default 0 check (amount >= 0),
  note text not null default '' check (char_length(note) <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, tier)
);
alter table public.sponsor_rewards enable row level security;

-- 舊表主鍵只有 user_id：換成 (user_id, tier)
do $$
declare pk text; cols text;
begin
  select conname into pk from pg_constraint
   where conrelid = 'public.sponsor_rewards'::regclass and contype = 'p';
  if pk is not null then
    select string_agg(a.attname, ',' order by k.ord) into cols
      from pg_constraint c
      join unnest(c.conkey) with ordinality as k(attnum, ord) on true
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k.attnum
     where c.conrelid = 'public.sponsor_rewards'::regclass and c.contype = 'p';
    if cols is distinct from 'user_id,tier' then
      execute format('alter table public.sponsor_rewards drop constraint %I', pk);
      alter table public.sponsor_rewards add primary key (user_id, tier);
    end if;
  else
    alter table public.sponsor_rewards add primary key (user_id, tier);
  end if;
end $$;

create or replace function public.sponsor_me() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
           'tier', max(tier),
           'tiers', coalesce(json_agg(tier order by tier), '[]'::json),
           'amount', coalesce(sum(amount), 0),
           'at', max(updated_at))
    from sponsor_rewards where user_id = auth.uid()
  having count(*) > 0
$$;

create or replace function public.sponsor_badges(p_uids uuid[]) returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('uid', user_id, 'tier', mx, 'tiers', tiers)), '[]'::json)
    from (select user_id, max(tier) as mx, json_agg(tier order by tier) as tiers
            from sponsor_rewards
           where user_id = any(coalesce(p_uids, '{}'::uuid[]))
           group by user_id) s
$$;

revoke all on function public.sponsor_me() from public, anon;
revoke all on function public.sponsor_badges(uuid[]) from public, anon;
grant execute on function public.sponsor_me() to authenticated;
grant execute on function public.sponsor_badges(uuid[]) to authenticated;

grant select, insert, update, delete on public.sponsor_rewards to service_role;

select '贊助回饋累積保留好了（update_132）' as result;
