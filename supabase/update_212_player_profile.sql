-- 喵喵小窩 更新 212：玩家檔案（服飾＋貓＋名字＋徽章跟著帳號走，不跟著小窩走）
--  離開小窩、加入別的小窩、換手機：只要登入同一個帳號（有綁信箱／Google 最有保障），
--  買過的服飾（圓框眼鏡）、選的貓、暱稱、徽章選擇都還在，進新小窩不用重買、不用重選。
--  家具維持小窩共用，不進玩家檔案。貓幣錢包維持小窩共用。
--  請在「小窩」Supabase 專案 SQL Editor 跑這一份（不是暗黑錄專案）。可以重複執行。
create table if not exists public.player_profiles (
  user_id uuid primary key,
  name text,
  cat text,
  badge text,
  outfits text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.player_profiles enable row level security;
revoke all on table public.player_profiles from public, anon, authenticated;
grant select, insert, update, delete on table public.player_profiles to service_role;

create or replace function public.profile_me() returns json
language sql stable security definer set search_path = public as $$
  select case when auth.uid() is null then null else
    (select json_build_object('name', name, 'cat', cat, 'badge', badge,
                              'outfits', coalesce(to_json(outfits), '[]'::json))
       from player_profiles where user_id = auth.uid())
  end
$$;

create or replace function public.profile_save(p_name text, p_cat text, p_badge text, p_outfits text[])
returns json
language plpgsql security definer set search_path = public as $$
declare v_outfits text[];
begin
  if auth.uid() is null then return null; end if;
  -- 服飾只收白名單格式的 id、去重、最多 32 件；擁有只會增加，不會被存檔洗掉
  select coalesce(array_agg(distinct x), '{}') into v_outfits
    from unnest(coalesce(p_outfits, '{}'::text[])) as x
   where x ~ '^[a-z0-9_-]{1,32}$';
  insert into player_profiles (user_id, name, cat, badge, outfits)
  values (auth.uid(),
          nullif(left(btrim(coalesce(p_name, '')), 10), ''),
          nullif(left(btrim(coalesce(p_cat, '')), 16), ''),
          nullif(left(btrim(coalesce(p_badge, '')), 16), ''),
          v_outfits)
  on conflict (user_id) do update set
    name = coalesce(nullif(left(btrim(coalesce(excluded.name, '')), 10), ''), player_profiles.name),
    cat = coalesce(nullif(left(btrim(coalesce(excluded.cat, '')), 16), ''), player_profiles.cat),
    badge = coalesce(nullif(left(btrim(coalesce(excluded.badge, '')), 16), ''), player_profiles.badge),
    outfits = (select coalesce(array_agg(distinct x), '{}')
                 from unnest(player_profiles.outfits || excluded.outfits) as x),
    updated_at = now();
  return public.profile_me();
end $$;

revoke all on function public.profile_me() from public, anon;
revoke all on function public.profile_save(text, text, text, text[]) from public, anon;
grant execute on function public.profile_me() to authenticated;
grant execute on function public.profile_save(text, text, text, text[]) to authenticated;

select '玩家檔案好了：服飾、貓、名字、徽章跟著帳號走（update_212）' as result;
