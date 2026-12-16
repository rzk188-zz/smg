-- ======================== update_188 深淵訓練/強化費用重校準 ========================
-- 訓練1-6階倍率 x1/x1.5/x2/x3/x4/x5；7-10階首級 100萬/160萬/260萬/450萬金，隨等級緩升。
-- 強化改 ilvl^3*0.08*(rar+1)*(1+enh*0.3)*1.12^enh。訓練/強化購買在前端 CAS 結算，
-- 此處提供同公式函式供後端/後台核對；不重置任何玩家已練等級。
create or replace function public.dg_train_cost(p_stage int, p_lv int)
returns bigint language sql immutable as $$
  select case when p_stage<=6
    then round(16*power(1.8,p_stage-1)*(array[1,1.5,2,3,4,5])[p_stage]*(1+p_lv/50.0)*(1+p_lv/600.0))::bigint
    else round((array[1000000,1600000,2600000,4500000])[p_stage-6]*(1+p_lv/20000.0))::bigint end
$$;
create or replace function public.dg_upgrade_cost(p_ilvl int, p_rar int, p_enh int)
returns bigint language sql immutable as $$
  select greatest(10, round(power(p_ilvl,3)*0.08*(p_rar+1)*(1+p_enh*0.3)*power(1.12,p_enh)))::bigint
$$;
select '喵喵深淵訓練/強化費用重校準完成（update_188）' as result;
