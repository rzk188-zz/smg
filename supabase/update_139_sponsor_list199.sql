-- 喵喵小窩 更新 139：贊助名單改為 NT$199 以上就顯示
--  以前感謝名單只有 NT$699 鳳凰守護者發放時才會上牆（thanks_notes 手動名單）。
--  現在贊助頁「贊助名單」直接讀贊助發放紀錄 sponsor_rewards：
--    發放過任何一級（199 小魚乾支持者／399 銀河守護者／699 鳳凰守護者，
--    或自訂金額累計滿 NT$199）就會自動顯示，不用再手動加名單；
--    收回回饋後名單也會自動消失。已離開小窩的人名字照常顯示（紀錄上有暱稱）。
--  只回名字＋最高級距＋金額，不回小窩代碼／帳號。
--  手動感謝便利貼（thanks_notes）保留：前端會把祝福留言併到同名的人身上。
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
alter table public.sponsor_rewards add column if not exists couple_id uuid;
alter table public.sponsor_rewards add column if not exists name text;
grant select, insert, update, delete on public.sponsor_rewards to service_role;

create or replace function public.sponsor_list() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object(
           'name', name, 'tier', tier, 'amount', amount, 'at', at)
           order by at desc), '[]'::json)
    from (
      select coalesce(nullif(max(coalesce(m.name, r.name)), ''), '匿名喵友') as name,
             max(r.tier) as tier,
             -- 金額沒填的舊紀錄用該級距定價算（199／399／699），確保發放過就上名單
             sum(greatest(r.amount, (array[199, 399, 699])[r.tier])) as amount,
             max(r.updated_at) as at
        from sponsor_rewards r
        left join members m on m.user_id = r.user_id
       group by case when r.couple_id is not null
                      and coalesce(m.name, r.name, '') <> ''
                     then r.couple_id::text || '|' || coalesce(m.name, r.name)
                     else r.user_id::text end
      having sum(greatest(r.amount, (array[199, 399, 699])[r.tier])) >= 199
       order by max(r.updated_at) desc
       limit 100
    ) s
$$;

revoke all on function public.sponsor_list() from public, anon;
grant execute on function public.sponsor_list() to authenticated;

select '贊助名單 NT$199 以上就顯示了（update_139）' as result;
