-- ======================== update_216 深淵強化費用再半價（後端核對函式同步） ========================
-- 使用者 2026-12-20「強化再半價」：在 update_211 半價基礎上再打五折，變原價 1/4。
-- 前端 upgradeCostAt 已改 ilvl^3*0.125*(rar+1)*(1+enh*0.3)*1.12^enh、最低 3 金
-- （原價 0.5/最低10 → 211 半價 0.25/最低5 → 本次再半價 0.125/最低3，最低價 5/2=2.5 進位）。
-- 強化購買在前端 CAS 結算（dungeon_owncat_settle_v3 只算離線收益、不扣強化費，
-- 最新版在 update_206，本檔不重發 settle 避免蓋掉無盡版）；此函式供後端/後台核對同公式。
-- 分解退 80% 的累計強化花費（upgradeSpent）前端已同步 0.125，不會退超過實際花費。
-- 不重置已強化次數。可以重複執行；請在「小窩」Supabase 專案 SQL Editor 跑（不是暗黑錄專案）。
create or replace function public.dg_upgrade_cost(p_ilvl int, p_rar int, p_enh int)
returns bigint language sql immutable as $$
  select greatest(3, round(power(p_ilvl,3)*0.125*(p_rar+1)*(1+p_enh*0.3)*power(1.12,p_enh)))::bigint
$$;
select '喵喵深淵強化費用再半價完成（update_216）' as result;
