-- 喵喵暗黑錄天梯讀取權限修復（update_204）
-- 用法：小窩專案和暗黑錄專用專案各 Run 一次。
-- 真因：專用專案 loststorm_ladder 只給 authenticated 讀，session 過期/訪客
-- 退回 anon 角色就 401 permission denied → 天梯「暫時無法訪問」。
-- 天梯本來就是公開排名，開放 anon 只讀；寫入仍只能寫自己那列。
alter table public.loststorm_ladder enable row level security;
drop policy if exists loststorm_ladder_read on public.loststorm_ladder;
create policy loststorm_ladder_read on public.loststorm_ladder
  for select to anon, authenticated using (true);
drop policy if exists loststorm_ladder_insert on public.loststorm_ladder;
create policy loststorm_ladder_insert on public.loststorm_ladder
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists loststorm_ladder_update on public.loststorm_ladder;
create policy loststorm_ladder_update on public.loststorm_ladder
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select on public.loststorm_ladder to anon;
grant select, insert, update on public.loststorm_ladder to authenticated;
grant all on public.loststorm_ladder to service_role;
select '暗黑錄天梯讀取權限修好了（update_204）' as result;
