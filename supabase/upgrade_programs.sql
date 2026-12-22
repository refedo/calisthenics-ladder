-- Additive, repeatable migration. Review and apply before deploying the Programs UI.
-- No WhatsApp content or personal historical data is seeded by this migration.
begin;
create table if not exists public.program_managers (
 user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.program_managers enable row level security;
revoke all on public.program_managers from public,anon,authenticated;
grant select on public.program_managers to authenticated;
drop policy if exists "Read own manager membership" on public.program_managers;
create policy "Read own manager membership" on public.program_managers for select to authenticated
 using(user_id=(select auth.uid()));

create or replace function public.valid_program_exercises(exercises jsonb,published boolean)
returns boolean language sql immutable strict set search_path='' as $$
 select case when jsonb_typeof(exercises)<>'array' then false
 when jsonb_array_length(exercises) not between 1 and 50 then false
 else (select coalesce(bool_and(
   coalesce(jsonb_typeof(ex)='object',false)
   and coalesce(jsonb_typeof(ex->'name')='string' and char_length(trim(ex->>'name')) between 1 and 100,false)
   and coalesce(ex->>'category' in ('Push','Pull','Legs','Core','Other'),false)
   and coalesce(case ex->>'category'
      when 'Push' then ex->>'focus' in ('General','Chest','Upper chest','Shoulders','Triceps')
      when 'Pull' then ex->>'focus' in ('General','Lats','Upper back','Rear shoulders','Biceps','Forearms')
      when 'Legs' then ex->>'focus' in ('General','Quads','Hamstrings','Glutes','Calves')
      when 'Core' then ex->>'focus' in ('General','Abdominals','Obliques','Lower back')
      when 'Other' then ex->>'focus' in ('General','Skill practice','Mobility','Warm-up','Conditioning')
      else false end,false)
   and coalesce(jsonb_typeof(ex->'target')='string' and char_length(ex->>'target')<=300,false)
   and coalesce(jsonb_typeof(ex->'block')='string' and char_length(ex->>'block')<=100,false)
   and (not published or coalesce(char_length(trim(ex->>'target'))>0 and (ex->>'target') !~* 'not recorded|unclear|confirm',false))
 ),false) from jsonb_array_elements(exercises) t(ex)) end;
$$;
revoke all on function public.valid_program_exercises(jsonb,boolean) from public,anon,authenticated;
grant execute on function public.valid_program_exercises(jsonb,boolean) to authenticated;

create table if not exists public.program_templates (
 id text primary key check(char_length(trim(id)) between 1 and 80),
 theme text not null check(char_length(trim(theme)) between 1 and 80),
 title text not null check(char_length(trim(title)) between 1 and 100),
 collection text not null check(char_length(trim(collection)) between 1 and 80),
 level text not null check(level in ('Beginner','Novice','Intermediate','Advanced','Expert','Elite')),
 source_on date,
 weekday smallint check(weekday between 0 and 6),
 notes text not null default '' check(char_length(notes)<=2000),
 exercises jsonb not null,
 published boolean not null default false,
 created_at timestamptz not null default now(),
 unique(theme,level),
 check(public.valid_program_exercises(exercises,published))
);
alter table public.program_templates enable row level security;
revoke all on public.program_templates from public,anon,authenticated;
grant select,insert,update,delete on public.program_templates to authenticated;
drop policy if exists "Read published templates or manage drafts" on public.program_templates;
create policy "Read published templates or manage drafts" on public.program_templates for select to authenticated
 using(published or exists(select 1 from public.program_managers m where m.user_id=(select auth.uid())));
drop policy if exists "Managers create templates" on public.program_templates;
create policy "Managers create templates" on public.program_templates for insert to authenticated
 with check(exists(select 1 from public.program_managers m where m.user_id=(select auth.uid())));
drop policy if exists "Managers update templates" on public.program_templates;
create policy "Managers update templates" on public.program_templates for update to authenticated
 using(exists(select 1 from public.program_managers m where m.user_id=(select auth.uid())))
 with check(exists(select 1 from public.program_managers m where m.user_id=(select auth.uid())));
drop policy if exists "Managers delete templates" on public.program_templates;
create policy "Managers delete templates" on public.program_templates for delete to authenticated
 using(exists(select 1 from public.program_managers m where m.user_id=(select auth.uid())));
commit;
-- Manager assignment is a separate explicit administrator operation:
-- insert into public.program_managers(user_id) values ('<verified auth user UUID>') on conflict do nothing;
