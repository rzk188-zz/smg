-- ======================== update_211 深淵強化費用減半（後端核對函式同步） ========================
-- 前端 upgradeCostAt 已改 ilvl^3*0.25*(rar+1)*(1+enh*0.3)*1.12^enh、最低 5 金（原 0.5、最低 10）。
-- 強化購買在前端 CAS 結算，此函式供後端/後台核對同公式；不重置已強化次數。
-- 技能召喚保底卡 29 真因在前端存檔正規化誤夾上限 29，已改上限 99（100 抽保底不變）；後台 summonPity 上限本來就是 99。
-- 可以重複執行；請在「小窩」Supabase 專案 SQL Editor 跑（回家單一 SQL 已排在最後）。
create or replace function public.dg_upgrade_cost(p_ilvl int, p_rar int, p_enh int)
returns bigint language sql immutable as $$
  select greatest(5, round(power(p_ilvl,3)*0.25*(p_rar+1)*(1+p_enh*0.3)*power(1.12,p_enh)))::bigint
$$;
select '喵喵深淵強化費用減半完成（update_211）' as result;
