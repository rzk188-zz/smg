-- ======================== update_196 深淵裝備上鎖（lock=1 存裝備本體；結算只分解新掉落、且跳過鎖定，背包/身上鎖定裝備不被洗掉或分解）
-- 含 update_195 背包容量依等級＋update_194 分解金幣公式。未部署前前端同規則，舊伺服器結算本來就不動既有背包、鎖定欄位原樣保留。
create or replace function public.dungeon_owncat_settle_v3(p_op text)
returns json
language plpgsql security definer set search_path = public as $$
declare
  cid uuid := my_couple();
  v_st jsonb; v_now timestamptz := now();
  v_last bigint; v_sec int; v_lv int; v_zone double precision; v_maxzone int;
  v_stage int; v_maxstage int; v_stagekills int; v_remain int; v_need int; v_bossgold bigint := 0; v_bossexp bigint := 0; v_bosses int := 0; v_areaend int; v_tickets int := 0;
  v_atk double precision; v_hp double precision; v_crit double precision := 5;
  v_critd double precision := 50; v_spd double precision := 0;
  v_goldpct double precision := 0; v_luck double precision := 0; v_exppct double precision := 0;
  v_exp bigint := 0; v_cur_exp bigint := 0; v_levels int := 0;
  v_dps double precision; v_ks double precision; v_kills int;
  v_gold int;
  it jsonb; af jsonb; v_items jsonb := '[]'::jsonb; v_kept jsonb := '[]'::jsonb;
  v_ndrop int; i int; j int; r double precision; v_rar int; v_slot text; v_ilvl int; v_kind int;
  v_base int; v_aff jsonb; v_keys text[]; v_key text; v_val double precision;
  v_auto int; v_autogold bigint := 0; v_salvage_gold bigint; v_best jsonb;
  slots text[] := array['weapon','helm','armor','boots','ring','amulet'];
  aff_keys text[] := array['atk','hp','crit','critd','spd','gold','exp','luck'];
  aff_base double precision[] := array[.55,3.2,.045,.16,.05,.09,.07,.08];
  aff_pct boolean[] := array[false,false,true,true,true,true,true,true];
  rar_mult double precision[] := array[0.70,1.0,1.45,2.0,2.45];
  rar_aff int[] := array[0,2,4,5,5];
  salvage_mult int[] := array[1,2,4,10,14];
  v_equip jsonb := '{}'::jsonb; v_slotkey text; v_hero jsonb;
  v_tkey text; v_tstage int; v_tstat text; v_tlv int; v_tcap int; v_ttotal double precision;
  v_tb_atk double precision := 0; v_tb_hp double precision := 0; v_tb_hit double precision := 0;
  v_quota int; v_bosshp double precision; v_bossdps double precision; v_stagehp double precision; v_stagedps double precision;
  v_stageks double precision; v_net double precision; v_kbd double precision; v_deathcycle int; v_canclear boolean;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if cid is null then raise exception 'not_member'; end if;
  if p_op is null or length(p_op) < 6 or length(p_op) > 64 then raise exception 'bad_op'; end if;

  -- 舊長key(dungeon:完整uid,44字)進度搬到短key(dg:uid前16碼,19字)：cas_state限制game<=40字，舊key前端寫不進去
  insert into game_state(couple_id, game, version, state)
    select cid, 'dg:' || substr(replace(auth.uid()::text,'-',''),1,16), 1, state
    from game_state where couple_id = cid and game = 'dungeon:' || auth.uid()::text
    on conflict (couple_id, game) do nothing;

  insert into game_state(couple_id, game, version, state)
    values (cid, 'dg:' || substr(replace(auth.uid()::text,'-',''),1,16), 1, '{"v":6,"train":{},"exp":0,"lv":1,"gold":0,"stage":1,"maxStage":1,"stageKills":0,"zone":1,"maxZone":1,"kills":0,"loot":0,"salvage":0,"equip":{},"inv":[],"autoSalvage":-1,"tickets":10,"skills":{"whirl":1},"skillFrag":{},"skillEq":"whirl","summonPity":0,"summonDay":"","summons":0,"trainCount":0,"quest":{},"dex":{"mon":{},"skill":{},"equip":{}},"lastSettle":0,"ops":[],"log":[]}'::jsonb)
    on conflict (couple_id, game) do nothing;
  select state into v_st from game_state where couple_id = cid and game = 'dg:' || substr(replace(auth.uid()::text,'-',''),1,16) for update;
  v_st := coalesce(v_st, '{}'::jsonb);

  if coalesce(v_st->'ops','[]'::jsonb) @> to_jsonb(p_op) then
    return json_build_object('ok', true, 'dup', true, 'state', v_st,
      'report', json_build_object('sec',0,'kills',0,'gold',0,'exp',0,'levels',0,'items','[]'::jsonb,'autoGold',0));
  end if;

  v_last := coalesce((v_st->>'lastSettle')::bigint, 0);
  if v_last = 0 then
    v_st := jsonb_set(v_st, '{lastSettle}', to_jsonb(floor(extract(epoch from v_now)*1000)::bigint));
    v_st := jsonb_set(v_st, '{ops}', (select coalesce(jsonb_agg(e order by ord), '[]'::jsonb)
      from (select e, ord from jsonb_array_elements(coalesce(v_st->'ops','[]'::jsonb) || to_jsonb(p_op))
            with ordinality as t(e, ord) order by ord desc limit 24) s) );
    update game_state set state = v_st, version = version + 1, updated_at = now()
      where couple_id = cid and game = 'dg:' || substr(replace(auth.uid()::text,'-',''),1,16);
    return json_build_object('ok', true, 'state', v_st,
      'report', json_build_object('sec',0,'kills',0,'gold',0,'exp',0,'levels',0,'items','[]'::jsonb,'autoGold',0));
  end if;

  v_sec := least(4*3600, greatest(0, floor(extract(epoch from v_now) - v_last/1000.0)::int));
  v_lv := greatest(1, coalesce((v_st->>'lv')::int, 1)); -- 等級不上限，已滿200直接繼續升
  v_stage := least(6000, greatest(1, coalesce(nullif((v_st->>'stage')::int,0),
    case when coalesce((v_st->>'zone')::int,1)>1 or coalesce((v_st->>'kills')::int,0)>0 or v_lv>1
      then greatest(1,coalesce((v_st->>'zone')::int,1))*20 else 1 end)));
  v_maxstage := least(6000, greatest(v_stage, coalesce(nullif((v_st->>'maxStage')::int,0), v_stage)));
  -- 卡關修復：被舊版預設丟到 20 關 BOSS 的新玩家送回第 1 關（真的打到 20 關擊殺一定超過 100）
  if v_stage=20 and v_maxstage=20 and v_lv<=3 and coalesce((v_st->>'kills')::int,0)<100 then
    v_stage := 1; v_maxstage := 1;
    v_st := jsonb_set(v_st, '{stageKills}', '0'::jsonb);
  end if;
  v_stagekills := greatest(0, coalesce((v_st->>'stageKills')::int,0));
  v_zone := case when v_stage<=720 then 1 + (v_stage-1)/18.0 else 1 + 719/18.0 + (v_stage-720)/57.0 end;  -- 怪物強度換算（難度調高）
  v_maxzone := coalesce((v_st->>'maxZone')::int, 1);
  v_auto := coalesce((v_st->>'autoSalvage')::int, -1);
  -- v4：巔峰移除，舊巔峰等級一次折算金幣退還（每級 1 萬）
  if coalesce((v_st->>'v')::int,0) < 4 then
    v_st := jsonb_set(v_st, '{gold}', to_jsonb(coalesce((v_st->>'gold')::bigint,0) + coalesce((v_st->>'paragon')::int,0)*10000));
    v_st := jsonb_set(v_st, '{v}', '4'::jsonb);
    v_st := v_st - 'paragon' - 'paragonExp' - 'alloc' - 'exp';
  end if;

  if coalesce((v_st->>'v')::int,0) < 5 then
    if jsonb_typeof(v_st->'train') is distinct from 'object' then
      v_st := jsonb_set(v_st, '{train}', '{}'::jsonb);
    end if;
  end if;
  -- v6：經驗與金幣分開，舊存檔經驗從 0 開始累積（等級保留）
  if coalesce((v_st->>'v')::int,0) < 6 then
    v_st := jsonb_set(v_st, '{v}', '6'::jsonb);
    v_st := jsonb_set(v_st, '{exp}', to_jsonb(greatest(0, coalesce((v_st->>'exp')::bigint,0))));
  end if;

  -- 賽季已移除：清掉舊存檔的賽季欄位；重複任務已移除：清掉 quest.repeat
  v_st := v_st - 'season' - 'seasonLegend';
  if jsonb_typeof(v_st->'quest') = 'object' then
    v_st := jsonb_set(v_st, '{quest}', (v_st->'quest') - 'repeat');
  end if;

  -- 自己的貓：基礎攻擊/生命隨狩獵等級成長＋身上裝備（與前端 statsOf 同公式）
  -- 舊版英雄裝備尚未遷移時，伺服器先合併每部位最強一件計戰力（前端進遊戲會正式遷移、其餘回背包）
  v_equip := coalesce(v_st->'equip','{}'::jsonb);
  if jsonb_typeof(v_st->'heroes')='object' then
    for v_hero in select value from jsonb_each(v_st->'heroes') loop
      for v_slotkey, it in select key, value from jsonb_each(coalesce(v_hero->'equip','{}'::jsonb)) loop
        if v_equip->v_slotkey is null
           or coalesce((it->>'base')::double precision,0) > coalesce((v_equip->v_slotkey->>'base')::double precision,0) then
          v_equip := jsonb_set(v_equip, array[v_slotkey], it);
        end if;
      end loop;
    end loop;
  end if;
  v_atk := 16 + (case when v_lv<=200 then v_lv when v_lv<=300 then 200+(v_lv-200)/2.0 when v_lv<=500 then 250+(v_lv-300)/4.0 else 300+(v_lv-500)/10.0 end)*8 + greatest(0,(case when v_lv<=200 then v_lv when v_lv<=300 then 200+(v_lv-200)/2.0 when v_lv<=500 then 250+(v_lv-300)/4.0 else 300+(v_lv-500)/10.0 end)-100)*10; -- 軟上限有效等級（200後加成遞減）
  v_hp  := 140 + (case when v_lv<=200 then v_lv when v_lv<=300 then 200+(v_lv-200)/2.0 when v_lv<=500 then 250+(v_lv-300)/4.0 else 300+(v_lv-500)/10.0 end)*55 + greatest(0,(case when v_lv<=200 then v_lv when v_lv<=300 then 200+(v_lv-200)/2.0 when v_lv<=500 then 250+(v_lv-300)/4.0 else 300+(v_lv-500)/10.0 end)-100)*70;
  v_spd := 0;
  for it in select value from jsonb_each(v_equip) loop
    if it->>'slot' = 'weapon' then v_atk := v_atk + coalesce((it->>'base')::double precision,0);
    else v_hp := v_hp + coalesce((it->>'base')::double precision,0); end if;
    for af in select value from jsonb_array_elements(coalesce(it->'aff','[]'::jsonb)) loop
      v_val := coalesce((af->>1)::double precision, 0);
      case af->>0
        when 'atk' then v_atk := v_atk + v_val;
        when 'hp' then v_hp := v_hp + v_val;
        when 'crit' then v_crit := v_crit + v_val;
        when 'critd' then v_critd := v_critd + v_val;
        when 'spd' then v_spd := v_spd + v_val;
        when 'gold' then v_goldpct := v_goldpct + v_val;
        when 'exp' then v_exppct := v_exppct + v_val;  -- 經驗詞綴只加經驗
        when 'luck' then v_luck := v_luck + v_val;
        else null;
      end case;
    end loop;
  end loop;
  -- 訓練加成（與前端 TRAIN_STAGES 同表）：練滿總加成依等級比例給
  if jsonb_typeof(v_st->'train') = 'object' then
    for v_tkey, v_tlv in select key, least(2500, greatest(0, (value::text)::int)) from jsonb_each(v_st->'train') loop
      v_tstage := split_part(v_tkey, ':', 1)::int;
      v_tstat := split_part(v_tkey, ':', 2);
      v_tcap := (array[150,300,500,1000,1500,2500])[v_tstage];
      v_ttotal := case v_tstage
        when 1 then case v_tstat when 'atk' then 18 when 'hp' then 18 when 'hit' then 45 else 0 end
        when 2 then case v_tstat when 'atk' then 18 when 'hp' then 18 when 'hit' then 45 when 'spd' then 9 else 0 end
        when 3 then case v_tstat when 'atk' then 24 when 'hp' then 24 when 'hit' then 60 when 'crit' then 4.8 else 0 end
        when 4 then case v_tstat when 'atk' then 36 when 'hp' then 36 when 'hit' then 90 when 'critd' then 24 else 0 end
        when 5 then case v_tstat when 'atk' then 45 when 'hp' then 45 when 'spd' then 12 when 'crit' then 6 when 'critd' then 30 else 0 end
        when 6 then case v_tstat when 'atk' then 60 when 'hp' then 60 when 'hit' then 120 when 'gold' then 30 when 'luck' then 20 else 0 end
        else 0 end;
      if v_tcap is not null and v_ttotal > 0 then
        v_tlv := least(v_tcap, v_tlv);
        case v_tstat
          when 'atk' then v_tb_atk := v_tb_atk + v_ttotal * v_tlv / v_tcap;
          when 'hp' then v_tb_hp := v_tb_hp + v_ttotal * v_tlv / v_tcap;
          when 'hit' then v_tb_hit := v_tb_hit + v_ttotal * v_tlv / v_tcap;
          when 'spd' then v_spd := v_spd + v_ttotal * v_tlv / v_tcap;
          when 'crit' then v_crit := v_crit + v_ttotal * v_tlv / v_tcap;
          when 'critd' then v_critd := v_critd + v_ttotal * v_tlv / v_tcap;
          when 'gold' then v_goldpct := v_goldpct + v_ttotal * v_tlv / v_tcap;
          when 'luck' then v_luck := v_luck + v_ttotal * v_tlv / v_tcap;
          else null;
        end case;
      end if;
    end loop;
  end if;
  v_atk := v_atk * (1 + v_tb_atk/100 + v_tb_hit*.0005);
  v_hp := v_hp * (1 + v_tb_hp/100);
  v_crit := least(75, v_crit);
  v_dps := greatest(1, v_atk*(1+v_spd/100)*(1+v_crit/100*v_critd/100));
  -- BOSS關只有BOSS一隻：血量8倍（區尾10倍）、傷害1.9倍（區尾2.1倍）
  v_bosshp := case when v_stage % 10 <> 0 then 1 when v_stage in (20,50,90,140,210,290,380,480,590,720,880,1050,1230,1420,1620,1830,2050,2280,2520,2770,3000,3250,3500,3750,4000,4250,4500,4750,5000,5250,5500,5750,6000) then 12 * (case when (case when v_stage<=20 then 1 when v_stage<=50 then 2 when v_stage<=90 then 3 when v_stage<=140 then 4 when v_stage<=210 then 5 when v_stage<=290 then 6 when v_stage<=380 then 7 when v_stage<=480 then 8 when v_stage<=590 then 9 when v_stage<=720 then 10 when v_stage<=880 then 11 when v_stage<=1050 then 12 when v_stage<=1230 then 13 when v_stage<=1420 then 14 when v_stage<=1620 then 15 when v_stage<=1830 then 16 when v_stage<=2050 then 17 when v_stage<=2280 then 18 when v_stage<=2520 then 19 when v_stage<=2770 then 20 when v_stage<=3000 then 21 when v_stage<=3250 then 22 when v_stage<=3500 then 23 when v_stage<=3750 then 24 when v_stage<=4000 then 25 when v_stage<=4250 then 26 when v_stage<=4500 then 27 when v_stage<=4750 then 28 when v_stage<=5000 then 29 when v_stage<=5250 then 30 when v_stage<=5500 then 31 when v_stage<=5750 then 32 when v_stage<=6000 then 33 else 33 end)<=9 then 1.6+0.45*((case when v_stage<=20 then 1 when v_stage<=50 then 2 when v_stage<=90 then 3 when v_stage<=140 then 4 when v_stage<=210 then 5 when v_stage<=290 then 6 when v_stage<=380 then 7 when v_stage<=480 then 8 when v_stage<=590 then 9 when v_stage<=720 then 10 when v_stage<=880 then 11 when v_stage<=1050 then 12 when v_stage<=1230 then 13 when v_stage<=1420 then 14 when v_stage<=1620 then 15 when v_stage<=1830 then 16 when v_stage<=2050 then 17 when v_stage<=2280 then 18 when v_stage<=2520 then 19 when v_stage<=2770 then 20 when v_stage<=3000 then 21 when v_stage<=3250 then 22 when v_stage<=3500 then 23 when v_stage<=3750 then 24 when v_stage<=4000 then 25 when v_stage<=4250 then 26 when v_stage<=4500 then 27 when v_stage<=4750 then 28 when v_stage<=5000 then 29 when v_stage<=5250 then 30 when v_stage<=5500 then 31 when v_stage<=5750 then 32 when v_stage<=6000 then 33 else 33 end)-1) else 5.2*power(1.13,(case when v_stage<=20 then 1 when v_stage<=50 then 2 when v_stage<=90 then 3 when v_stage<=140 then 4 when v_stage<=210 then 5 when v_stage<=290 then 6 when v_stage<=380 then 7 when v_stage<=480 then 8 when v_stage<=590 then 9 when v_stage<=720 then 10 when v_stage<=880 then 11 when v_stage<=1050 then 12 when v_stage<=1230 then 13 when v_stage<=1420 then 14 when v_stage<=1620 then 15 when v_stage<=1830 then 16 when v_stage<=2050 then 17 when v_stage<=2280 then 18 when v_stage<=2520 then 19 when v_stage<=2770 then 20 when v_stage<=3000 then 21 when v_stage<=3250 then 22 when v_stage<=3500 then 23 when v_stage<=3750 then 24 when v_stage<=4000 then 25 when v_stage<=4250 then 26 when v_stage<=4500 then 27 when v_stage<=4750 then 28 when v_stage<=5000 then 29 when v_stage<=5250 then 30 when v_stage<=5500 then 31 when v_stage<=5750 then 32 when v_stage<=6000 then 33 else 33 end)-10) end) else 10 end; -- D區尾牆血量隨區數放大（與前端 bossHpMult 同公式）
  v_bossdps := case when v_stage % 10 <> 0 then 1 when v_stage in (20,50,90,140,210,290,380,480,590,720,880,1050,1230,1420,1620,1830,2050,2280,2520,2770,3000,3250,3500,3750,4000,4250,4500,4750,5000,5250,5500,5750,6000) then 2.6 else 1.9 end; -- D區尾牆傷害
  v_stagehp := (case when v_stage<=720 then 70 + 4.3*power(v_stage,1.25) + 0.045*v_stage*v_stage else 39373 + (v_stage-720)*55 end) * v_bosshp;
  v_stagedps := (case when v_stage<=720 then 2.3 + 0.12*power(v_stage,1.15) + 0.00013*v_stage*v_stage else 299 + (v_stage-720)*0.35 end) * v_bossdps;
  v_ks := greatest(.6, least(case when v_stage % 10 = 0 then 180 else 16 end, case when v_stage in (20,50,90,140,210,290,380,480,590,720,880,1050,1230,1420,1620,1830,2050,2280,2520,2770,3000,3250,3500,3750,4000,4250,4500,4750,5000,5250,5500,5750,6000) then greatest(v_stagehp / (v_dps * 1.05), least(58, 26 + (case when v_stage<=20 then 1 when v_stage<=50 then 2 when v_stage<=90 then 3 when v_stage<=140 then 4 when v_stage<=210 then 5 when v_stage<=290 then 6 when v_stage<=380 then 7 when v_stage<=480 then 8 when v_stage<=590 then 9 when v_stage<=720 then 10 when v_stage<=880 then 11 when v_stage<=1050 then 12 when v_stage<=1230 then 13 when v_stage<=1420 then 14 when v_stage<=1620 then 15 when v_stage<=1830 then 16 when v_stage<=2050 then 17 when v_stage<=2280 then 18 when v_stage<=2520 then 19 when v_stage<=2770 then 20 when v_stage<=3000 then 21 when v_stage<=3250 then 22 when v_stage<=3500 then 23 when v_stage<=3750 then 24 when v_stage<=4000 then 25 when v_stage<=4250 then 26 when v_stage<=4500 then 27 when v_stage<=4750 then 28 when v_stage<=5000 then 29 when v_stage<=5250 then 30 when v_stage<=5500 then 31 when v_stage<=5750 then 32 when v_stage<=6000 then 33 else 33 end))) else v_stagehp / (v_dps * case when v_stage % 10 = 0 then 1.05 else 2.3 end) end)); -- D區尾牆最短單挑時間（單擊上限換算）
  -- 玩家血條：戰鬥中回血 0.4%/秒、怪傷比例下限普通0.55%/BOSS1.0%、典型一波5隻圍攻係數1.35（與前端 incomingDps 同公式）；會死亡就扣復活 10 秒
  v_net := greatest(v_stagedps, v_hp * case when v_stage in (20,50,90,140,210,290,380,480,590,720,880,1050,1230,1420,1620,1830,2050,2280,2520,2770,3000,3250,3500,3750,4000,4250,4500,4750,5000,5250,5500,5750,6000) then least(.0185, .011 + (case when v_stage<=20 then 1 when v_stage<=50 then 2 when v_stage<=90 then 3 when v_stage<=140 then 4 when v_stage<=210 then 5 when v_stage<=290 then 6 when v_stage<=380 then 7 when v_stage<=480 then 8 when v_stage<=590 then 9 when v_stage<=720 then 10 when v_stage<=880 then 11 when v_stage<=1050 then 12 when v_stage<=1230 then 13 when v_stage<=1420 then 14 when v_stage<=1620 then 15 when v_stage<=1830 then 16 when v_stage<=2050 then 17 when v_stage<=2280 then 18 when v_stage<=2520 then 19 when v_stage<=2770 then 20 when v_stage<=3000 then 21 when v_stage<=3250 then 22 when v_stage<=3500 then 23 when v_stage<=3750 then 24 when v_stage<=4000 then 25 when v_stage<=4250 then 26 when v_stage<=4500 then 27 when v_stage<=4750 then 28 when v_stage<=5000 then 29 when v_stage<=5250 then 30 when v_stage<=5500 then 31 when v_stage<=5750 then 32 when v_stage<=6000 then 33 else 33 end)*.00022) when v_stage % 10 = 0 then .010 else .0055 end) -- D區尾牆狂暴比例扣血
           * (case when v_stage % 10 = 0 then 1 else 1.35 end) - v_hp*.004;
  v_kbd := case when v_net <= 0 then 1e9 else v_hp / (v_net * v_ks) end;
  v_kills := case when v_sec < 3 then 0
    else floor(v_sec / (v_ks + case when v_net > 0 then 10 / greatest(.2, v_kbd) else 0 end))::int end;
  if v_sec >= 60 then v_kills := floor(v_kills * .62)::int; end if; -- B版離線推進62%

  if v_kills > 0 then
    v_gold := round(v_kills * (4*power(1.27, least(v_zone,41)-1) + greatest(0,v_zone-41)*900 + v_zone) * (1+v_goldpct/100))::int;
    v_exp := round(v_kills * round(5*power(1.18, least(v_zone,41)-1) + greatest(0,v_zone-41)*60 + v_zone) * (case when v_stage<=720 then 1 else least(3,1+(v_stage-720)/1140.0) end) * (1+v_exppct/100))::bigint;

    -- 掉落：每隻怪約 2.4% 掉裝備（舊6%），一次最多生成 40 件、帶回稀有度最高的 8 件（離線久 12 件）
    v_ndrop := least(40, floor(v_kills*.04 + random())::int);
    for i in 1..v_ndrop loop
      r := random()*100;
      v_rar := case when r < .18 + v_luck*.002 then 4
                    when r < .18 + v_luck*.002 + .45 + v_luck*.0045 then 3
                    when r < .18 + v_luck*.002 + .45 + v_luck*.0045 + 9 then 2
                    when r < .18 + v_luck*.002 + .45 + v_luck*.0045 + 34 then 1 else 0 end;
      v_slot := slots[1 + floor(random()*6)::int];
      v_ilvl := greatest(1, least(v_lv,200) - floor(random()*3)::int); -- 掉落裝備等級 lv-2~lv，上限200不跟等級漲
      v_kind := case when v_slot='weapon' then floor(random()*6)::int else least(5, v_ilvl/12) end; -- 武器種類無等級限制
      v_base := greatest(1, round((case when v_slot='weapon'
          then 4 + power(v_ilvl,1.32)*1.9 else 8 + power(v_ilvl,1.30)*3.4 end)
          * rar_mult[v_rar+1] * (.92 + random()*.16))::int);
      v_aff := '[]'::jsonb; v_keys := aff_keys;
      for j in 1..rar_aff[v_rar+1] loop
        exit when coalesce(array_length(v_keys,1),0) = 0;
        declare idx int := 1 + floor(random()*array_length(v_keys,1))::int; kidx int;
        begin
          v_key := v_keys[idx];
          v_keys := v_keys[1:idx-1] || v_keys[idx+1:array_length(v_keys,1)];
          kidx := array_position(aff_keys, v_key);
          v_val := case when v_key in ('atk','hp')
            then aff_base[kidx] * v_ilvl * rar_mult[v_rar+1] * (.92 + random()*.16)
            else aff_base[kidx] * v_ilvl * (.7 + random()*.6) end;
          v_aff := v_aff || jsonb_build_array(v_key,
            case when aff_pct[kidx] then round(v_val::numeric,1) else greatest(1, round(v_val)) end);
        end;
      end loop;
      v_items := v_items || jsonb_build_object(
        'id', 'i' || floor(extract(epoch from v_now)*1000)::bigint::text || i::text || floor(random()*1000000)::int::text,
        'slot', v_slot, 'rar', v_rar, 'ilvl', v_ilvl, 'kind', v_kind, 'base', v_base, 'aff', v_aff,
        'seed', floor(random()*1000000000)::int);
    end loop;
    select coalesce(jsonb_agg(e), '[]'::jsonb) into v_kept
      from (select e from jsonb_array_elements(v_items) e
            order by (e->>'rar')::int desc, (e->>'base')::int desc
            limit case when v_sec > 600 then 12 else 8 end) t;

    -- 經驗升級：經驗滿自動升等（金幣不參與升級，只訓練/強化）
    v_cur_exp := least(greatest(0, coalesce((v_st->>'exp')::bigint,0)), round(case when v_lv<=60 then 60*power(v_lv,1.6) when v_lv<=100 then 259529*power(1.03,v_lv-61) when v_lv<=150 then 821936*power(1.04,v_lv-100) when v_lv<=199 then 5841237*power(1.05,v_lv-150) when v_lv<=299 then round(5841237*power(1.05,49))*power(1.08,v_lv-199) else round(round(5841237*power(1.05,49))*power(1.08,100))*power(1.12,v_lv-299) end)::bigint - 1) + v_exp; -- 曲線改版進度夾在新需求內不跳級
    v_levels := 0;
    while v_cur_exp >= round(case when v_lv<=60 then 60*power(v_lv,1.6) when v_lv<=100 then 259529*power(1.03,v_lv-61) when v_lv<=150 then 821936*power(1.04,v_lv-100) when v_lv<=199 then 5841237*power(1.05,v_lv-150) when v_lv<=299 then round(5841237*power(1.05,49))*power(1.08,v_lv-199) else round(round(5841237*power(1.05,49))*power(1.08,100))*power(1.12,v_lv-299) end)::bigint loop
      v_cur_exp := v_cur_exp - round(case when v_lv<=60 then 60*power(v_lv,1.6) when v_lv<=100 then 259529*power(1.03,v_lv-61) when v_lv<=150 then 821936*power(1.04,v_lv-100) when v_lv<=199 then 5841237*power(1.05,v_lv-150) when v_lv<=299 then round(5841237*power(1.05,49))*power(1.08,v_lv-199) else round(round(5841237*power(1.05,49))*power(1.08,100))*power(1.12,v_lv-299) end)::bigint;
      v_lv := v_lv + 1; v_levels := v_levels + 1;
    end loop;
    v_st := jsonb_set(v_st, '{lv}', to_jsonb(v_lv));
    v_st := jsonb_set(v_st, '{exp}', to_jsonb(v_cur_exp));

    -- 裝備入背包／自動分解／背包滿分解
    for it in select value from jsonb_array_elements(v_kept) loop
      v_st := jsonb_set(v_st, '{loot}', to_jsonb(coalesce((v_st->>'loot')::int,0) + 1));
      v_salvage_gold := round((3 + (it->>'ilvl')::int*1.6) * salvage_mult[(it->>'rar')::int+1] + power((it->>'ilvl')::int,3)*0.05*((it->>'rar')::int+1))::bigint;
      if coalesce((it->>'lock')::int,0) = 0 and ((v_auto >= 0 and (it->>'rar')::int <= v_auto)
         or jsonb_array_length(coalesce(v_st->'inv','[]'::jsonb)) >= 60 + 30*least(5, floor(v_lv/100))) then -- 鎖定裝備永不自動/滿包分解；背包容量依等級，超容量不刪除
        v_autogold := v_autogold + v_salvage_gold;
        v_st := jsonb_set(v_st, '{salvage}', to_jsonb(coalesce((v_st->>'salvage')::int,0) + 1));
      else
        v_st := jsonb_set(v_st, '{inv}', coalesce(v_st->'inv','[]'::jsonb) || it);
      end if;
    end loop;

    if jsonb_array_length(v_kept) > 0 then
      select e into v_best from jsonb_array_elements(v_kept) e order by (e->>'rar')::int desc limit 1;
      v_st := jsonb_set(v_st, '{log}', (select coalesce(jsonb_agg(e), '[]'::jsonb) from (
        select e from jsonb_array_elements(
          to_jsonb(array[ (case when (v_best->>'rar')::int >= 3 then '✨' else '🗡️' end)
            || ' 掉落 ' || (array['普通','魔法','稀有','傳奇','神話'])[(v_best->>'rar')::int+1]
            || '裝備（裝備等級 ' || (v_best->>'ilvl') || '）' ])
          || coalesce(v_st->'log','[]'::jsonb)) e limit 12) t));
    end if;

    v_st := jsonb_set(v_st, '{kills}', to_jsonb(coalesce((v_st->>'kills')::int,0) + v_kills));
    v_st := jsonb_set(v_st, '{gold}', to_jsonb(coalesce((v_st->>'gold')::bigint,0) + v_gold + v_autogold));
    -- 塔樓分區：只有離線結算（>=60秒）才依時間推進關卡；戰鬥中短結算不推進，擊殺數同步真實打完直接下一關
    v_remain := case when v_sec >= 60 then v_kills else 0 end;
    for i in 1..500 loop
      if v_sec < 60 then exit; end if;
      -- 每關怪物量不同：BOSS關1隻，普通關約12~40隻
      v_quota := case when v_stage % 10 = 0 then 1
        else least(32, 12 + ((v_stage*7) % 5)*4 + least(12, ((v_stage-1)/60)*2)) end;
      v_need := greatest(0, v_quota - v_stagekills);
      v_zone := case when v_stage<=720 then 1 + (v_stage-1)/18.0 else 1 + 719/18.0 + (v_stage-720)/57.0 end;
      v_bosshp := case when v_stage % 10 <> 0 then 1 when v_stage in (20,50,90,140,210,290,380,480,590,720,880,1050,1230,1420,1620,1830,2050,2280,2520,2770,3000,3250,3500,3750,4000,4250,4500,4750,5000,5250,5500,5750,6000) then 12 * (case when (case when v_stage<=20 then 1 when v_stage<=50 then 2 when v_stage<=90 then 3 when v_stage<=140 then 4 when v_stage<=210 then 5 when v_stage<=290 then 6 when v_stage<=380 then 7 when v_stage<=480 then 8 when v_stage<=590 then 9 when v_stage<=720 then 10 when v_stage<=880 then 11 when v_stage<=1050 then 12 when v_stage<=1230 then 13 when v_stage<=1420 then 14 when v_stage<=1620 then 15 when v_stage<=1830 then 16 when v_stage<=2050 then 17 when v_stage<=2280 then 18 when v_stage<=2520 then 19 when v_stage<=2770 then 20 when v_stage<=3000 then 21 when v_stage<=3250 then 22 when v_stage<=3500 then 23 when v_stage<=3750 then 24 when v_stage<=4000 then 25 when v_stage<=4250 then 26 when v_stage<=4500 then 27 when v_stage<=4750 then 28 when v_stage<=5000 then 29 when v_stage<=5250 then 30 when v_stage<=5500 then 31 when v_stage<=5750 then 32 when v_stage<=6000 then 33 else 33 end)<=9 then 1.6+0.45*((case when v_stage<=20 then 1 when v_stage<=50 then 2 when v_stage<=90 then 3 when v_stage<=140 then 4 when v_stage<=210 then 5 when v_stage<=290 then 6 when v_stage<=380 then 7 when v_stage<=480 then 8 when v_stage<=590 then 9 when v_stage<=720 then 10 when v_stage<=880 then 11 when v_stage<=1050 then 12 when v_stage<=1230 then 13 when v_stage<=1420 then 14 when v_stage<=1620 then 15 when v_stage<=1830 then 16 when v_stage<=2050 then 17 when v_stage<=2280 then 18 when v_stage<=2520 then 19 when v_stage<=2770 then 20 when v_stage<=3000 then 21 when v_stage<=3250 then 22 when v_stage<=3500 then 23 when v_stage<=3750 then 24 when v_stage<=4000 then 25 when v_stage<=4250 then 26 when v_stage<=4500 then 27 when v_stage<=4750 then 28 when v_stage<=5000 then 29 when v_stage<=5250 then 30 when v_stage<=5500 then 31 when v_stage<=5750 then 32 when v_stage<=6000 then 33 else 33 end)-1) else 5.2*power(1.13,(case when v_stage<=20 then 1 when v_stage<=50 then 2 when v_stage<=90 then 3 when v_stage<=140 then 4 when v_stage<=210 then 5 when v_stage<=290 then 6 when v_stage<=380 then 7 when v_stage<=480 then 8 when v_stage<=590 then 9 when v_stage<=720 then 10 when v_stage<=880 then 11 when v_stage<=1050 then 12 when v_stage<=1230 then 13 when v_stage<=1420 then 14 when v_stage<=1620 then 15 when v_stage<=1830 then 16 when v_stage<=2050 then 17 when v_stage<=2280 then 18 when v_stage<=2520 then 19 when v_stage<=2770 then 20 when v_stage<=3000 then 21 when v_stage<=3250 then 22 when v_stage<=3500 then 23 when v_stage<=3750 then 24 when v_stage<=4000 then 25 when v_stage<=4250 then 26 when v_stage<=4500 then 27 when v_stage<=4750 then 28 when v_stage<=5000 then 29 when v_stage<=5250 then 30 when v_stage<=5500 then 31 when v_stage<=5750 then 32 when v_stage<=6000 then 33 else 33 end)-10) end) else 10 end; -- D區尾牆血量隨區數放大（與前端 bossHpMult 同公式）
      v_bossdps := case when v_stage % 10 <> 0 then 1 when v_stage in (20,50,90,140,210,290,380,480,590,720,880,1050,1230,1420,1620,1830,2050,2280,2520,2770,3000,3250,3500,3750,4000,4250,4500,4750,5000,5250,5500,5750,6000) then 2.6 else 1.9 end; -- D區尾牆傷害
      v_stagehp := (case when v_stage<=720 then 70 + 4.3*power(v_stage,1.25) + 0.045*v_stage*v_stage else 39373 + (v_stage-720)*55 end) * v_bosshp;
      v_stagedps := (case when v_stage<=720 then 2.3 + 0.12*power(v_stage,1.15) + 0.00013*v_stage*v_stage else 299 + (v_stage-720)*0.35 end) * v_bossdps;
      v_stageks := greatest(.6, least(case when v_stage % 10 = 0 then 180 else 16 end, case when v_stage in (20,50,90,140,210,290,380,480,590,720,880,1050,1230,1420,1620,1830,2050,2280,2520,2770,3000,3250,3500,3750,4000,4250,4500,4750,5000,5250,5500,5750,6000) then greatest(v_stagehp / (v_dps * 1.05), least(58, 26 + (case when v_stage<=20 then 1 when v_stage<=50 then 2 when v_stage<=90 then 3 when v_stage<=140 then 4 when v_stage<=210 then 5 when v_stage<=290 then 6 when v_stage<=380 then 7 when v_stage<=480 then 8 when v_stage<=590 then 9 when v_stage<=720 then 10 when v_stage<=880 then 11 when v_stage<=1050 then 12 when v_stage<=1230 then 13 when v_stage<=1420 then 14 when v_stage<=1620 then 15 when v_stage<=1830 then 16 when v_stage<=2050 then 17 when v_stage<=2280 then 18 when v_stage<=2520 then 19 when v_stage<=2770 then 20 when v_stage<=3000 then 21 when v_stage<=3250 then 22 when v_stage<=3500 then 23 when v_stage<=3750 then 24 when v_stage<=4000 then 25 when v_stage<=4250 then 26 when v_stage<=4500 then 27 when v_stage<=4750 then 28 when v_stage<=5000 then 29 when v_stage<=5250 then 30 when v_stage<=5500 then 31 when v_stage<=5750 then 32 when v_stage<=6000 then 33 else 33 end))) else v_stagehp / (v_dps * case when v_stage % 10 = 0 then 1.05 else 2.3 end) end));
      v_net := greatest(v_stagedps, v_hp * case when v_stage in (20,50,90,140,210,290,380,480,590,720,880,1050,1230,1420,1620,1830,2050,2280,2520,2770,3000,3250,3500,3750,4000,4250,4500,4750,5000,5250,5500,5750,6000) then least(.0185, .011 + (case when v_stage<=20 then 1 when v_stage<=50 then 2 when v_stage<=90 then 3 when v_stage<=140 then 4 when v_stage<=210 then 5 when v_stage<=290 then 6 when v_stage<=380 then 7 when v_stage<=480 then 8 when v_stage<=590 then 9 when v_stage<=720 then 10 when v_stage<=880 then 11 when v_stage<=1050 then 12 when v_stage<=1230 then 13 when v_stage<=1420 then 14 when v_stage<=1620 then 15 when v_stage<=1830 then 16 when v_stage<=2050 then 17 when v_stage<=2280 then 18 when v_stage<=2520 then 19 when v_stage<=2770 then 20 when v_stage<=3000 then 21 when v_stage<=3250 then 22 when v_stage<=3500 then 23 when v_stage<=3750 then 24 when v_stage<=4000 then 25 when v_stage<=4250 then 26 when v_stage<=4500 then 27 when v_stage<=4750 then 28 when v_stage<=5000 then 29 when v_stage<=5250 then 30 when v_stage<=5500 then 31 when v_stage<=5750 then 32 when v_stage<=6000 then 33 else 33 end)*.00022) when v_stage % 10 = 0 then .010 else .0055 end) -- D區尾牆狂暴比例扣血
               * (case when v_stage % 10 = 0 then 1 else 1.35 end) - v_hp*.004;
      v_kbd := case when v_net <= 0 then 1e9 else v_hp / (v_net * v_stageks) end;
      v_deathcycle := floor(v_kbd)::int;
      v_canclear := (v_lv >= (case when v_stage<=720 then least(60, 1 + v_stage/9) else case when v_stage<=3000 then least(188, 80 + (v_stage-720)/21) else least(200, 188 + (v_stage-3000)/250) end end) or v_stage <= v_maxstage)
        and (case when v_stage in (20,50,90,140,210,290,380,480,590,720,880,1050,1230,1420,1620,1830,2050,2280,2520,2770,3000,3250,3500,3750,4000,4250,4500,4750,5000,5250,5500,5750,6000) then v_stageks <= 110 when v_stage % 10 = 0 then v_stageks <= 65 else v_stageks <= 3.2 end)
        and v_kbd >= v_quota;
      if not v_canclear then
        if v_stage % 10 = 0 and v_stage > 1 then
          -- BOSS打不過退回上一關刷裝備變強（最高關卡保留），打完上一關再挑戰BOSS
          v_stage := v_stage - 1;
          v_stagekills := v_remain % least(32, 12 + ((v_stage*7) % 5)*4 + least(12, ((v_stage-1)/60)*2));
        else
          -- 死亡重挑戰失敗關：本關進度歸零重來，只留最後一次嘗試進度
          v_stagekills := case when v_deathcycle > 0 then (v_stagekills + v_remain) % v_deathcycle else 0 end;
          if v_stagekills >= v_quota then v_stagekills := 0; end if;
        end if;
        exit;
      end if;
      if v_remain < v_need then v_stagekills := v_stagekills + v_remain; exit; end if;
      v_remain := v_remain - v_need;
      if v_stage % 10 = 0 then
        v_areaend := case when v_stage in (20,50,90,140,210,290,380,480,590,720,880,1050,1230,1420,1620,1830,2050,2280,2520,2770,3000,3250,3500,3750,4000,4250,4500,4750,5000,5250,5500,5750,6000) then 300 else 120 end;
        v_bossgold := v_bossgold + round((4*power(1.27, least(v_zone,41)-1) + greatest(0,v_zone-41)*900 + v_zone) * v_areaend)::bigint;
        v_bossexp := v_bossexp + round(round(5*power(1.18, least(v_zone,41)-1) + greatest(0,v_zone-41)*60 + v_zone) * (case when v_stage<=720 then 1 else least(3,1+(v_stage-720)/1140.0) end) * (case when v_areaend=300 then 75 else 30 end))::bigint;
        v_bosses := v_bosses + 1;
      end if;
      if v_stage >= 6000 then v_stage := 6000; v_stagekills := v_quota; v_maxstage := 6000; exit; end if;
      v_stage := v_stage + 1; v_stagekills := 0;
      v_maxstage := least(6000, greatest(v_maxstage, v_stage));
      v_zone := case when v_stage<=720 then 1 + (v_stage-1)/18.0 else 1 + 719/18.0 + (v_stage-720)/57.0 end;
    end loop;
    if v_bossgold > 0 then
      v_st := jsonb_set(v_st, '{gold}', to_jsonb(coalesce((v_st->>'gold')::bigint,0) + v_bossgold));
    end if;
    -- 技能召喚券：每擊殺 300 隻 1 張、BOSS 每隻 1 張
    v_tickets := floor(v_kills / 150)::int + v_bosses*2;
    if v_tickets > 0 then
      v_st := jsonb_set(v_st, '{tickets}', to_jsonb(coalesce((v_st->>'tickets')::int, 10) + v_tickets));
    end if;
    if v_bossexp > 0 then
      v_cur_exp := coalesce((v_st->>'exp')::bigint,0) + v_bossexp;
      while v_cur_exp >= round(case when v_lv<=60 then 60*power(v_lv,1.6) when v_lv<=100 then 259529*power(1.03,v_lv-61) when v_lv<=150 then 821936*power(1.04,v_lv-100) when v_lv<=199 then 5841237*power(1.05,v_lv-150) when v_lv<=299 then round(5841237*power(1.05,49))*power(1.08,v_lv-199) else round(round(5841237*power(1.05,49))*power(1.08,100))*power(1.12,v_lv-299) end)::bigint loop
        v_cur_exp := v_cur_exp - round(case when v_lv<=60 then 60*power(v_lv,1.6) when v_lv<=100 then 259529*power(1.03,v_lv-61) when v_lv<=150 then 821936*power(1.04,v_lv-100) when v_lv<=199 then 5841237*power(1.05,v_lv-150) when v_lv<=299 then round(5841237*power(1.05,49))*power(1.08,v_lv-199) else round(round(5841237*power(1.05,49))*power(1.08,100))*power(1.12,v_lv-299) end)::bigint;
        v_lv := v_lv + 1; v_levels := v_levels + 1;
      end loop;
      v_st := jsonb_set(v_st, '{lv}', to_jsonb(v_lv));
      v_st := jsonb_set(v_st, '{exp}', to_jsonb(v_cur_exp));
    end if;
    v_st := jsonb_set(v_st, '{stage}', to_jsonb(v_stage));
    v_st := jsonb_set(v_st, '{maxStage}', to_jsonb(v_maxstage));
    v_st := jsonb_set(v_st, '{stageKills}', to_jsonb(v_stagekills));
    v_st := jsonb_set(v_st, '{zone}', to_jsonb(v_zone));
  else
    v_gold := 0; v_exp := 0; v_levels := 0;
  end if;

  v_st := jsonb_set(v_st, '{lastSettle}', to_jsonb(
    case when extract(epoch from v_now) - v_last/1000.0 > 4*3600
         then floor(extract(epoch from v_now)*1000)::bigint
         else v_last + v_sec*1000 end));
  v_st := jsonb_set(v_st, '{ops}', (select coalesce(jsonb_agg(e order by ord), '[]'::jsonb)
    from (select e, ord from jsonb_array_elements(coalesce(v_st->'ops','[]'::jsonb) || to_jsonb(p_op))
          with ordinality as t(e, ord) order by ord desc limit 24) s));

  update game_state set state = v_st, version = version + 1, updated_at = now()
    where couple_id = cid and game = 'dg:' || substr(replace(auth.uid()::text,'-',''),1,16);

  return json_build_object('ok', true, 'state', v_st, 'report', json_build_object(
    'sec', v_sec, 'kills', v_kills, 'gold', coalesce(v_gold,0), 'exp', coalesce(v_exp,0), 'levels', coalesce(v_levels,0), 'stage', v_stage, 'maxStage', v_maxstage, 'bossGold', v_bossgold, 'bossExp', v_bossexp, 'bosses', v_bosses,
    'items', v_kept, 'autoGold', v_autogold, 'tickets', v_tickets));
end $$;
revoke all on function public.dungeon_owncat_settle_v3(text) from public, anon;
grant execute on function public.dungeon_owncat_settle_v3(text) to authenticated;

select '喵喵深淵裝備上鎖完成（update_196）' as result;
