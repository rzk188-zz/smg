-- 喵喵小窩 更新 128：贊助頁面（收款方式設定＋感謝名單＋贊助回饋發放）
--  收款方式沿用 pay_methods（update_102）：負責人在後台填 LINE Pay／銀行轉帳／超商代碼的連結、QR 內容或帳號說明；
--  沒填（或全部關掉）前端顯示「即將開放」，不會出現假資料。note 放寬到 500 字（放銀行帳號說明用）。
--  感謝名單沿用 thanks_notes（update_100）。兩張表不存在時這份會補建。
--  sponsor_rewards：贊助回饋（後台 admin.html「💖 贊助」分頁發放，service_role 寫入）
--    tier 1=小魚乾支持者 NT$199（徽章）／2=銀河守護者 NT$399（銀河披風喵＋星河徽章＋星框）／3=鳳凰守護者 NT$699（鳳凰喵六款全解鎖任選＋火焰徽章＋感謝名單）
--    非累積：各級距獨立回饋，699 不含 399 銀河披風喵／星河徽章與 199 支持者徽章，399 不含 199（前端與 admin 發放都只認自己那一級）
--  API：
--    sponsor_me()                 → {tier, amount, at} 或 null（自己的回饋）
--    sponsor_badges(p_uids uuid[])→ [{uid, tier}]（名字旁徽章用，只回有贊助的人）
--    pay_list() / thanks_list()   → 同 update_102／100
--  可以重複執行。

create table if not exists public.pay_methods (
  id bigint generated always as identity primary key,
  label text not null check (char_length(label) between 1 and 12),
  qr text not null default '' check (char_length(qr) <= 1000),
  url text not null default '' check (char_length(url) <= 500 and (url = '' or url like 'https://%')),
  note text not null default '' check (char_length(note) <= 500),
  is_on boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.pay_methods enable row level security;
-- 舊版 note 上限 40 字：放寬到 500（銀行帳號說明）
do $$ declare c record; begin
  for c in select conname from pg_constraint where conrelid = 'public.pay_methods'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%note%' loop
    execute format('alter table public.pay_methods drop constraint %I', c.conname);
  end loop;
end $$;
alter table public.pay_methods add constraint pay_methods_note_len check (char_length(note) <= 500);

create table if not exists public.thanks_notes (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 12),
  wish text not null default '' check (char_length(wish) <= 30),
  reply text not null default '' check (char_length(reply) <= 30),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.thanks_notes enable row level security;

create table if not exists public.sponsor_rewards (
  user_id uuid primary key,
  tier int not null check (tier between 1 and 3),
  amount int not null default 0 check (amount >= 0),
  note text not null default '' check (char_length(note) <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.sponsor_rewards enable row level security;

create or replace function public.pay_list() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('id', id, 'label', label, 'qr', qr, 'url', url, 'note', note) order by sort, id), '[]'::json)
    from pay_methods where is_on
$$;

create or replace function public.thanks_list() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('id', id, 'name', name, 'wish', wish, 'reply', reply, 'at', created_at) order by created_at, id), '[]'::json)
    from (select * from thanks_notes order by created_at, id limit 500) t
$$;

create or replace function public.sponsor_me() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('tier', tier, 'amount', amount, 'at', updated_at)
    from sponsor_rewards where user_id = auth.uid()
$$;

create or replace function public.sponsor_badges(p_uids uuid[]) returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('uid', user_id, 'tier', tier)), '[]'::json)
    from sponsor_rewards where user_id = any(coalesce(p_uids, '{}'::uuid[]))
$$;

revoke all on function public.pay_list() from public, anon;
revoke all on function public.thanks_list() from public, anon;
revoke all on function public.sponsor_me() from public, anon;
revoke all on function public.sponsor_badges(uuid[]) from public, anon;
grant execute on function public.pay_list() to authenticated;
grant execute on function public.thanks_list() to authenticated;
grant execute on function public.sponsor_me() to authenticated;
grant execute on function public.sponsor_badges(uuid[]) to authenticated;

-- 後台 Edge Function（service_role）要能讀寫這三張表
grant select, insert, update, delete on public.pay_methods, public.thanks_notes, public.sponsor_rewards to service_role;
grant usage, select on all sequences in schema public to service_role;

select '更新 128：贊助頁面 💖' as result;
