-- Run once before deploying the Training tab. Existing account data is unchanged.
begin;

-- Optional separate benchmarks, preserving the existing assessment function and CI.
alter table public.assessments
 add column if not exists squat_reps integer check(squat_reps between 0 and 1000),
 add column if not exists plank_sec integer check(plank_sec between 0 and 1000);

create or replace function public.valid_training_items(items jsonb) returns boolean
language sql immutable strict set search_path='' as $$
 select case when jsonb_typeof(items) <> 'array' then false
 when jsonb_array_length(items) not between 1 and 50 then false
 else (
   select coalesce(bool_and(
     jsonb_typeof(item) = 'object'
     and coalesce(jsonb_typeof(item->'id')='string',false)
     and coalesce(char_length(item->>'id') between 1 and 80,false)
     and coalesce(jsonb_typeof(item->'name')='string',false)
     and coalesce(char_length(trim(item->>'name')) between 1 and 100,false)
     and coalesce(jsonb_typeof(item->'details')='string',false)
     and coalesce(char_length(item->>'details')<=100,false)
     and coalesce(jsonb_typeof(item->'done')='boolean',false)
     and (not (item ? 'category') or coalesce(item->>'category' in ('Push','Pull','Legs','Core','Other'),false))
     and (not (item ? 'focus') or coalesce(jsonb_typeof(item->'focus')='string' and char_length(item->>'focus') between 1 and 50,false))
     and (case when not (item ? 'sets') or jsonb_typeof(item->'sets')='null' then true
               when jsonb_typeof(item->'sets')='number' then (item->>'sets')::numeric between 1 and 100 and trunc((item->>'sets')::numeric)=(item->>'sets')::numeric
               else false end)
   ),false) and count(distinct item->>'id')=count(*)
   from jsonb_array_elements(items) as t(item)
 ) end;
$$;
revoke all on function public.valid_training_items(jsonb) from public,anon,authenticated;
grant execute on function public.valid_training_items(jsonb) to authenticated;

create table if not exists public.training_sessions (
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 trained_on date not null,
 items jsonb not null check (public.valid_training_items(items)),
 created_at timestamptz not null default now(),
 primary key(user_id,trained_on)
);
alter table public.training_sessions enable row level security;
revoke all on public.training_sessions from public,anon,authenticated;
grant select,insert,update,delete on public.training_sessions to authenticated;
drop policy if exists "Own training sessions" on public.training_sessions;
create policy "Own training sessions" on public.training_sessions for all to authenticated
 using(user_id=(select auth.uid()))
 with check(user_id=(select auth.uid()) and trained_on<=(now() at time zone 'Asia/Riyadh')::date);
commit;
