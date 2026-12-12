-- 喵喵小窩 更新 113（12/12）：後台只給負責人本人
--   以前：負責人小窩裡的兩個人都會看到後台（一個是負責人 boss、一個是管理員 admin）。
--   現在：is_site_owner() 改成「負責人本人」才算（負責人小窩最早加入的人），
--         同小窩的另一半打開 App 只會看到一般畫面，後台功能全部關閉。
--   另外多一個獨立後台頁 admin.html（用 ADMIN_KEY 密碼進 Edge Function admin），
--   只有知道密碼的人能用。可以重複執行。

create or replace function public.is_site_boss() returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and auth.uid() = (select user_id from members
    where couple_id = (select id from couples where is_owner limit 1) order by created_at limit 1)
$$;

create or replace function public.is_site_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select is_site_boss()
$$;

select '後台只給負責人本人好了（update_113）' as result;
