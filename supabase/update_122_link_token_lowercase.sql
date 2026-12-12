-- 喵喵小窩 更新 122：連結裝置第二輪修復（update_121 跑完仍顯示「登入失敗了」）
-- 根因（2026-12-13 實測＋GoTrue 原始碼確認）：Supabase Auth 的 V1 refresh token 只收
--       小寫英文字母＋數字，驗證規則是 ^[a-z0-9]{12}$（internal/api/token_refresh.go
--       legacyRefreshTokenPattern），它自己發的 token 也只有小寫＋數字。
--       update_121 用的是大小寫英數，12 字裡幾乎一定含大寫，換 session 時在格式驗證
--       就被擋下，回 400 validation_failed「Refresh token is not valid」，根本還沒查資料庫。
--       對照實測：假的小寫 12 字 token 回 refresh_token_not_found（有進到查表），
--       含大寫的假 token 回 validation_failed（格式就被擋）。
-- 修法：link_poll 改發 12 字「小寫＋數字」token；session 與 refresh_tokens 那列也補齊成
--       GoTrue 自己建的樣子（instance_id 全零 UUID、aal='aal1'、created_at/updated_at）。
--       順手刪掉 update_121 期間發出的含大寫廢 token（Auth 永遠不會接受，留著沒用）。
-- 流程不變：6 位數字 5 分鐘有效、只能用一次、要舊裝置按「允許」、輸錯次數有限制。
-- 可以重複執行。跑完這份 SQL 之後，連結裝置才會通（前端不用再改）。

create or replace function public.link_poll(p_code text) returns json
language plpgsql security definer set search_path = public, auth as $$
declare me uuid := auth.uid(); c text := regexp_replace(coalesce(p_code, ''), '\D', '', 'g');
        x link_codes; sid uuid := gen_random_uuid(); rt text; b bytea; i int;
        -- 只用小寫＋數字：GoTrue 的 legacyRefreshTokenPattern 是 ^[a-z0-9]{12}$，含大寫會被擋
        chars constant text := 'abcdefghijklmnopqrstuvwxyz0123456789';
begin
  select * into x from link_codes where code_hash = link_hash(c) and claim_uid = me and length(c) = 6 order by created_at desc limit 1 for update;
  if not found or x.state = 'done' then return json_build_object('state', 'none'); end if;
  if x.state = 'no' then return json_build_object('state', 'no'); end if;
  if x.exp <= now() then return json_build_object('state', 'none'); end if;
  if x.state = 'claimed' then return json_build_object('state', 'wait'); end if;
  if x.state <> 'ok' then return json_build_object('state', 'none'); end if;
  -- V1 格式 refresh token：12 字小寫＋數字（隨機位元組對應字元表，>=252 的位元組丟棄避免偏斜；撞號就重抽）
  loop
    rt := '';
    while length(rt) < 12 loop
      b := uuid_send(gen_random_uuid());
      for i in 0..15 loop
        exit when length(rt) >= 12;
        if get_byte(b, i) < 252 then rt := rt || substr(chars, get_byte(b, i) % 36 + 1, 1); end if;
      end loop;
    end loop;
    exit when not exists (select 1 from auth.refresh_tokens where token = rt);
  end loop;
  insert into auth.sessions (id, user_id, aal, user_agent, ip, created_at, updated_at)
    values (sid, x.uid, 'aal1', '連結裝置：' || coalesce(x.dev, ''), link_ip()::inet, now(), now());
  insert into auth.refresh_tokens (instance_id, token, user_id, revoked, parent, session_id, created_at, updated_at)
    values ('00000000-0000-0000-0000-000000000000'::uuid, rt, x.uid::text, false, '', sid, now(), now());
  update auth.users set last_sign_in_at = now() where id = x.uid;
  update link_codes set state = 'done', prefs = null where uid = x.uid;
  return json_build_object('state', 'ok', 'user_id', x.uid, 'session_id', sid, 'refresh_token', rt, 'prefs', x.prefs);
end $$;

revoke all on function public.link_poll(text) from public, anon;
grant execute on function public.link_poll(text) to authenticated;

-- 清掉 update_121 期間發出的含大寫廢 token（12 字且含大寫，Auth 格式驗證永遠擋下）
delete from auth.refresh_tokens where length(token) = 12 and token ~ '[A-Z]';

select '連結裝置修好了，跑完這份就可以用（update_122）' as result;
