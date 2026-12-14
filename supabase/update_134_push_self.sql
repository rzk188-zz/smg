-- 喵喵小窩 update_134：修復「自己傳訊息、自己也收到通知」
-- 原因：同一支手機的推播 endpoint 可能還掛在舊帳號／對方 user_id 名下，
-- 後端排除寄件者後，仍會把通知送到這支手機。
-- claim_push_sub 讓目前登入者把自己這支裝置的訂閱改回自己名下（可重複跑）。

create or replace function public.claim_push_sub(p_endpoint text, p_sub jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
declare cid uuid := public.my_couple();
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if cid is null then raise exception 'not_member'; end if;
  if p_endpoint is null or length(p_endpoint) < 10 or length(p_endpoint) > 2000 then raise exception 'bad_endpoint'; end if;
  if p_sub is null or jsonb_typeof(p_sub) <> 'object' or p_sub->>'endpoint' is distinct from p_endpoint then raise exception 'bad_sub'; end if;
  insert into public.push_subs(endpoint, user_id, couple_id, sub)
  values (p_endpoint, auth.uid(), cid, p_sub)
  on conflict (endpoint) do update
    set user_id = excluded.user_id, couple_id = excluded.couple_id, sub = excluded.sub;
  return true;
end $$;

revoke all on function public.claim_push_sub(text, jsonb) from public, anon;
grant execute on function public.claim_push_sub(text, jsonb) to authenticated;

select '自己訊息不通知自己好了（update_134）' as result;
