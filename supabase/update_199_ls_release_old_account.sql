-- 喵喵小窩 更新 199：小窩與喵喵暗黑錄帳號完全分開（不要合併）
-- 背景：同一個 Supabase 專案裡 Google 身分只能掛一個帳號。暗黑錄先用 Google
-- 登入會在小窩專案建一個獨立遊戲帳號佔用該 Google，小窩再綁就跳
-- "Identity is already linked to another user"。
-- 解法：暗黑錄改用第二個 Supabase 專案專門存遊戲帳號/存檔/天梯
-- （config.js 的 LS_SUPABASE_URL / LS_SUPABASE_ANON_KEY），同一個 Google 信箱
-- 兩邊各綁各的。前端登入暗黑錄新專案後會自動把舊存檔/天梯搬過去，
-- 再呼叫下面函式刪掉舊遊戲帳號、釋放 Google/信箱身分，小窩就能綁。
-- 護欄：是小窩成員的帳號絕不刪（那是小窩帳號本體）；只能刪自己。
-- 這份在「小窩專案」SQL Editor 整份 Run，可重跑。

create or replace function public.ls_release_old_account()
returns json
language plpgsql security definer set search_path = public, auth as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not_signed_in'; end if;
  if exists (select 1 from public.members where user_id = me) then
    raise exception 'is_nest_member';
  end if;
  -- 舊遊戲存檔/天梯前端已搬到暗黑錄專案，這裡清掉舊列再刪帳號
  delete from public.loststorm_saves where user_id = me;
  delete from public.loststorm_ladder where user_id = me;
  delete from auth.users where id = me;
  return json_build_object('ok', true);
end $$;
revoke all on function public.ls_release_old_account() from public, anon;
grant execute on function public.ls_release_old_account() to authenticated;

select '暗黑錄舊帳號釋放函式裝好了（update_199）' as result;
