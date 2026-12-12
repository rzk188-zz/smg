-- 喵喵小窩 更新 123：遊戲等級同步 Discord 身分組
--   discord_links 存「小窩帳號 ↔ Discord 帳號」綁定；一支 Discord 只能綁一個小窩帳號。
--   只有本人看得到/改得了自己的那一列；Edge Function（service_role）負責同步身分組。
--   可以重複跑。

create table if not exists public.discord_links (
  user_id uuid primary key,
  discord_id text not null unique,
  discord_name text,
  last_level int,
  linked_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.discord_links enable row level security;
drop policy if exists discord_links_select on public.discord_links;
create policy discord_links_select on public.discord_links
  for select to authenticated using (user_id = auth.uid());
drop policy if exists discord_links_delete on public.discord_links;
create policy discord_links_delete on public.discord_links
  for delete to authenticated using (user_id = auth.uid());
-- insert/update 只走 Edge Function（service_role），不開放前端直接寫，避免冒綁別人的 Discord

grant select, delete on public.discord_links to authenticated;
grant select, insert, update, delete on public.discord_links to service_role;

select 'Discord 等級同步的表好了（update_123）' as result;
