-- 喵喵小窩 更新 213：玩家自己解除綁定（設定→帳號綁定→解除綁定按鈕）
-- 只解自己登入帳號的信箱／Google 身分（auth.uid()，解不到別人），
-- 小窩資料、成員、紀錄全保留；解掉最後一個綁定後帳號變回匿名，
-- 這支裝置還登入著，但登出就找不回來，要重新綁定。
-- 解 Google 時同信箱 email 殘留一併清（同 update_201 邏輯）。
-- 到「小窩」Supabase 專案 SQL Editor 整份貼上 Run，可重複跑不洗資料。
-- 未跑前設定頁解除綁定按鈕會提示還沒開啟，其他功能不受影響。

create or replace function public.self_unbind_identity(p_provider text)
returns json
language plpgsql security definer set search_path = public, auth as $$
declare
  p_user uuid := auth.uid();
  removed int;
  target_email text;
  remaining text[];
  remain_email text;
begin
  if p_user is null then
    raise exception 'not_signed_in';
  end if;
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
revoke all on function public.self_unbind_identity(text) from public, anon;
grant execute on function public.self_unbind_identity(text) to authenticated;

select '自助解除綁定函式裝好了（update_213）' as result;
