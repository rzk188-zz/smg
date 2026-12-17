-- 喵喵小窩 更新 201：解除綁定清殘留（修小窩綁 Google 仍被舊帳號佔用）
-- 真因：暗黑錄舊帳號在小窩專案裡、不是小窩成員，後台玩家列表看不到它；
-- 在暗黑錄專用專案解綁，解的是另一個專案的帳號，小窩這邊照樣被佔用。
-- 後台已新增「被佔用的舊帳號」區列出這種帳號可直接解除。
-- 這份把解除函式升級：解 Google 時，同信箱的 email 身分殘留一併刪、
-- auth.users.email 一併清掉，不然信箱還掛在舊帳號上，linkIdentity
-- 仍會跳 already linked / already exists。
-- 這份要在「小窩專案」和「暗黑錄專用專案」各 Run 一次，可重跑。
-- 只有 service_role（後台函式）能呼叫，玩家自己呼叫不到。

create or replace function public.admin_unbind_identity(p_user uuid, p_provider text)
returns json
language plpgsql security definer set search_path = public, auth as $$
declare
  removed int;
  target_email text;
  remaining text[];
  remain_email text;
begin
  if p_provider not in ('google', 'email') then
    raise exception 'bad_provider';
  end if;
  if not exists (select 1 from auth.users where id = p_user) then
    raise exception 'user_not_found';
  end if;
  select coalesce(identity_data->>'email', (select email from auth.users where id = p_user))
    into target_email
    from auth.identities where user_id = p_user and provider = p_provider limit 1;

  delete from auth.identities where user_id = p_user and provider = p_provider;
  get diagnostics removed = row_count;
  if removed = 0 then
    -- 沒有這個身分，但信箱還殘留在帳號上（舊版解綁沒清乾淨）也要清
    if target_email is null then
      select email into target_email from auth.users where id = p_user;
    end if;
    if target_email is null then
      raise exception 'not_bound';
    end if;
  end if;

  -- 同信箱的 email 身分殘留一併刪：只刪 Google 身分、email 身分還在，
  -- 同一個 Google 再綁別的帳號仍會被信箱佔用擋下
  if p_provider = 'google' and target_email is not null then
    delete from auth.identities
     where user_id = p_user and provider = 'email'
       and lower(coalesce(identity_data->>'email', '')) = lower(target_email);
  end if;

  select coalesce(array_agg(provider order by provider), '{}')
    into remaining from auth.identities where user_id = p_user;
  select identity_data->>'email' into remain_email
    from auth.identities where user_id = p_user and identity_data->>'email' is not null limit 1;

  if coalesce(array_length(remaining, 1), 0) = 0 then
    update auth.users set
      email = null,
      encrypted_password = null,
      email_confirmed_at = null,
      is_anonymous = true,
      raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
        || jsonb_build_object('provider', 'anonymous', 'providers', '[]'::jsonb),
      updated_at = now()
    where id = p_user;
  else
    update auth.users set
      email = remain_email,
      encrypted_password = case when 'email' = any(remaining) then encrypted_password else null end,
      is_anonymous = false,
      raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
        || jsonb_build_object('provider', remaining[1], 'providers', to_jsonb(remaining)),
      updated_at = now()
    where id = p_user;
  end if;
  return json_build_object('ok', true, 'removed', p_provider, 'remaining', to_jsonb(remaining));
end $$;
revoke all on function public.admin_unbind_identity(uuid, text) from public, anon, authenticated;
grant execute on function public.admin_unbind_identity(uuid, text) to service_role;

select '解除綁定清殘留函式裝好了（update_201）' as result;
