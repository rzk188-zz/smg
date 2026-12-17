-- 喵喵小窩 更新 200：後台幫玩家解除綁定（信箱／Google）
-- 用途：負責人在後台解除某位玩家的信箱或 Google 綁定，釋放該身分，
-- 之後同一個信箱/Google 可以綁到別的帳號。帳號本體與資料（小窩／存檔）不刪。
-- 解掉最後一個身分時帳號轉回匿名：玩家目前裝置的登入還在、資料還在，
-- 但登出後就不能再用被解掉的信箱/Google 登入找回，要重新綁定才安全。
-- 這份要在「小窩專案」和「暗黑錄專用專案」各 Run 一次，可重跑。
-- 只有 service_role（後台函式）能呼叫，玩家自己呼叫不到。

create or replace function public.admin_unbind_identity(p_user uuid, p_provider text)
returns json
language plpgsql security definer set search_path = public, auth as $$
declare
  removed int;
  remaining text[];
begin
  if p_provider not in ('google', 'email') then
    raise exception 'bad_provider';
  end if;
  if not exists (select 1 from auth.users where id = p_user) then
    raise exception 'user_not_found';
  end if;
  delete from auth.identities where user_id = p_user and provider = p_provider;
  get diagnostics removed = row_count;
  if removed = 0 then
    raise exception 'not_bound';
  end if;
  select coalesce(array_agg(provider order by provider), '{}')
    into remaining from auth.identities where user_id = p_user;

  if coalesce(array_length(remaining, 1), 0) = 0 then
    -- 沒有任何身分了：清信箱/密碼，轉回匿名帳號（資料保留）
    update auth.users set
      email = null,
      encrypted_password = '',
      email_confirmed_at = null,
      is_anonymous = true,
      raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
        || jsonb_build_object('provider', 'anonymous', 'providers', '[]'::jsonb),
      updated_at = now()
    where id = p_user;
  elsif p_provider = 'email' then
    -- 解信箱但還有 Google：清掉密碼，信箱欄位保留 Google 的信箱
    update auth.users set
      encrypted_password = '',
      is_anonymous = false,
      raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
        || jsonb_build_object('provider', remaining[1], 'providers', to_jsonb(remaining)),
      updated_at = now()
    where id = p_user;
  else
    -- 解 Google 但還有信箱：信箱密碼登入照常
    update auth.users set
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

select '後台解除綁定函式裝好了（update_200）' as result;
