-- 喵喵小窩 更新 114（12/12）：成就任務貓的「訊息數」可以由負責人後台補登
--   星空貓的訊息數本來是伺服器自己數 messages；後台編輯進度時，
--   用 quest2_prog 的 msgcredit 記錄補登的數量，quest2_state 把它加進去。
--   一般使用者不會有 msgcredit（quest2_tick 不收這個 task）。可以重複執行。

create or replace function public.quest2_state(p_uid uuid) returns json
language plpgsql stable security definer set search_path = public as $$
declare
  m members;
  v_solo boolean := false;
  v_all boolean := false;
  n_msg int; n_day int; n_play int; n_save int; n_note int; n_credit int;
  cats jsonb := '{}'::jsonb;
  c text;
begin
  select * into m from members where user_id = p_uid;
  select coalesce((select g.state->>'mode' from members mm join game_state g on g.couple_id = mm.couple_id and g.game = 'room'
                   where mm.user_id = p_uid) = 'solo', false) into v_solo;
  if m.user_id is not null then v_all := nest_allcats(m.couple_id); end if;

  select count(*) into n_msg from (select 1 from messages where sender = p_uid and kind in ('text','sticker') and created_at >= quest2_start() limit 50) x;
  select count(*) into n_credit from quest2_prog where user_id = p_uid and task = 'msgcredit';
  n_msg := least(n_msg + n_credit, 50);
  select count(*) into n_day from quest2_prog where user_id = p_uid and task = 'day';
  select count(*) into n_play from quest2_prog where user_id = p_uid and task = 'play';
  select count(*) into n_save from quest2_prog where user_id = p_uid and task = 'save';
  select count(*) into n_note from quest2_prog where user_id = p_uid and task = 'note';

  cats := cats || jsonb_build_object('q2star',
    jsonb_build_object('p', case when v_solo then least(n_note, 10) else n_msg end,
                       'need', case when v_solo then 10 else 50 end));
  cats := cats || jsonb_build_object('q2rainbow', jsonb_build_object('p', least(n_day, 7), 'need', 7));
  cats := cats || jsonb_build_object('q2game', jsonb_build_object('p', least(n_play, 20), 'need', 20));
  cats := cats || jsonb_build_object('q2gold', jsonb_build_object('p', least(n_save, 5), 'need', 5));

  foreach c in array array['q2star','q2rainbow','q2game','q2gold'] loop
    cats := jsonb_set(cats, array[c, 'got'], to_jsonb(
      v_all
      or exists (select 1 from quest2_got where user_id = p_uid and cat = c)
      or (m.user_id is not null and gift_has(m.couple_id, m.name, p_uid, c))));
  end loop;

  return json_build_object('on', true, 'solo', v_solo, 'cats', cats);
end $$;

select '成就任務貓後台補登好了（update_114）' as result;
