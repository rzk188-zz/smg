-- 喵喵小窩 更新 121：修好「連結另一台裝置」（新裝置輸入數字後顯示「數字過期」）
-- 原因：原站 link_poll 由自架主機簽發 access_token；本站是 Supabase，沒有主機簽發，
--       前端拿到 ok 卻沒有 access_token 就繼續等，下一輪後端已是 done 回 none，畫面誤判過期。
--       而且舊版 link_poll 發的 refresh token 是 43 字，Supabase Auth 只認 V1 格式（12 字英數），
--       拿去換 session 會被回「Refresh token is not valid」（2026-12-12 實測確認）。
-- 修法：link_poll 改發 V1 格式 refresh token（12 字英數，和 Supabase 自己發的一樣），
--       前端收到 ok 後用這個 refresh_token 向 Supabase Auth 換新 session（同一個 user_id）。
-- 流程不變：6 位數字 5 分鐘有效、只能用一次、要舊裝置按「允許」、輸錯次數有限制。
-- 可以重複執行。跑完這份 SQL 之後，連結裝置才會通（前端已配合更新）。

create or replace function public.link_poll(p_code text) returns json
language plpgsql security definer set search_path = public, auth as $$
declare me uuid := auth.uid(); c text := regexp_replace(coalesce(p_code, ''), '\D', '', 'g');
        x link_codes; sid uuid := gen_random_uuid(); rt text; b bytea; i int;
        chars constant text := 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
begin
  select * into x from link_codes where code_hash = link_hash(c) and claim_uid = me and length(c) = 6 order by created_at desc limit 1 for update;
  if not found or x.state = 'done' then return json_build_object('state', 'none'); end if;
  if x.state = 'no' then return json_build_object('state', 'no'); end if;
  if x.exp <= now() then return json_build_object('state', 'none'); end if;
  if x.state = 'claimed' then return json_build_object('state', 'wait'); end if;
  if x.state <> 'ok' then return json_build_object('state', 'none'); end if;
  -- V1 格式 refresh token：12 字英數（隨機位元組對應字元表，>=248 的位元組丟棄避免偏斜；撞號就重抽）
  loop
    rt := '';
    while length(rt) < 12 loop
      b := uuid_send(gen_random_uuid());
      for i in 0..15 loop
        exit when length(rt) >= 12;
        if get_byte(b, i) < 248 then rt := rt || substr(chars, get_byte(b, i) % 62 + 1, 1); end if;
      end loop;
    end loop;
    exit when not exists (select 1 from auth.refresh_tokens where token = rt);
  end loop;
  insert into auth.sessions (id, user_id, user_agent, ip) values (sid, x.uid, '連結裝置：' || coalesce(x.dev, ''), link_ip()::inet);
  insert into auth.refresh_tokens (token, user_id, revoked, parent, session_id) values (rt, x.uid::text, false, '', sid);
  update auth.users set last_sign_in_at = now() where id = x.uid;
  update link_codes set state = 'done', prefs = null where uid = x.uid;
  return json_build_object('state', 'ok', 'user_id', x.uid, 'session_id', sid, 'refresh_token', rt, 'prefs', x.prefs);
end $$;

revoke all on function public.link_poll(text) from public, anon;
grant execute on function public.link_poll(text) to authenticated;

select '連結裝置修好了，跑完這份就可以用（update_121）' as result;
