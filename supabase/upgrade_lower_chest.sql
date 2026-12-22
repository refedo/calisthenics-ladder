-- Allows the Push focus "Lower chest" in published programs. Run once after upgrade_aerobic_category.sql.
begin;
create or replace function public.valid_program_exercises(exercises jsonb,published boolean)
returns boolean language sql immutable strict set search_path='' as $$
 select case when jsonb_typeof(exercises)<>'array' then false
 when jsonb_array_length(exercises) not between 1 and 50 then false
 else (select coalesce(bool_and(
   coalesce(jsonb_typeof(ex)='object',false)
   and coalesce(jsonb_typeof(ex->'name')='string' and char_length(trim(ex->>'name')) between 1 and 100,false)
   and coalesce(ex->>'category' in ('Push','Pull','Legs','Core','Aerobic','Other'),false)
   and coalesce(case ex->>'category'
      when 'Push' then ex->>'focus' in ('General','Chest','Upper chest','Lower chest','Shoulders','Triceps')
      when 'Pull' then ex->>'focus' in ('General','Lats','Upper back','Rear shoulders','Biceps','Forearms')
      when 'Legs' then ex->>'focus' in ('General','Quads','Hamstrings','Glutes','Calves')
      when 'Core' then ex->>'focus' in ('General','Abdominals','Obliques','Lower back')
      when 'Aerobic' then ex->>'focus' in ('Endurance')
      when 'Other' then ex->>'focus' in ('General','Skill practice','Mobility','Warm-up','Conditioning')
      else false end,false)
   and coalesce(jsonb_typeof(ex->'target')='string' and char_length(ex->>'target')<=300,false)
   and coalesce(jsonb_typeof(ex->'block')='string' and char_length(ex->>'block')<=100,false)
   and (not published or coalesce(char_length(trim(ex->>'target'))>0 and (ex->>'target') !~* 'not recorded|unclear|confirm',false))
 ),false) from jsonb_array_elements(exercises) t(ex)) end;
$$;
revoke all on function public.valid_program_exercises(jsonb,boolean) from public,anon,authenticated;
grant execute on function public.valid_program_exercises(jsonb,boolean) to authenticated;
commit;
