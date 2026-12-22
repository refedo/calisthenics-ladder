-- Apply before deploying the first-sign-in wizard. Run after the body and
-- training-session upgrades. Existing accounts keep their leaderboard choice.
begin;
alter table public.profiles
  add column if not exists calisthenics_started_on date,
  add column if not exists needs_training_program boolean,
  add column if not exists expected_level text check(expected_level in ('Beginner','Novice','Intermediate','Advanced','Expert','Elite')),
  add column if not exists onboarding_completed_at timestamptz;
alter table public.profiles alter column share_leaderboard set default true;

-- Save the profile, baseline and weight in a single transaction; use caller RLS.
-- No user ID is accepted from the client. Serialize competing setup requests.
create or replace function public.complete_onboarding(
 p_weight numeric,p_started_on date,p_needs_program boolean,p_expected_level text,p_share boolean,p_tested_on date,p_values jsonb
) returns void language plpgsql security invoker set search_path='' as $$
declare
 uid uuid := auth.uid();
 today date := (now() at time zone 'Asia/Riyadh')::date;
 completed timestamptz;
 k text;
begin
 if uid is null then raise exception 'Sign in first'; end if;
 if p_weight is null or not (p_weight>0 and p_weight<999) or round(p_weight,2)<=0
  or (p_started_on is not null and p_started_on>today)
  or p_needs_program is null or p_share is null
  or p_expected_level is null or p_expected_level not in ('Beginner','Novice','Intermediate','Advanced','Expert','Elite')
  or p_tested_on is null or p_tested_on>today
  or p_values is null or jsonb_typeof(p_values)<>'object'
 then raise exception 'Invalid onboarding profile or date'; end if;

 select onboarding_completed_at into completed from public.profiles where id=uid for update;
 if not found then raise exception 'Create your athlete profile first'; end if;
 if completed is not null or exists(select 1 from public.assessments where user_id=uid) then
  raise exception 'A baseline already exists. Sign in again to view your dashboard.';
 end if;
 foreach k in array array['push_ups','pull_ups','chin_ups','dips','diamond_push_ups','pike_push_ups','handstand','muscle_up','front_lever','back_lever','l_sit','human_flag','planche','squat_reps','plank_sec'] loop
  if k in ('squat_reps','plank_sec') and (p_values->k is null or jsonb_typeof(p_values->k)='null') then continue; end if;
  if coalesce(jsonb_typeof(p_values->k),'')<>'number' then raise exception 'Missing or invalid benchmark: %',k; end if;
  if (p_values->>k)::numeric not between 0 and 1000 or trunc((p_values->>k)::numeric)<>(p_values->>k)::numeric then raise exception 'Invalid benchmark: %',k; end if;
 end loop;
 insert into public.assessments(user_id,tested_on,push_ups,pull_ups,chin_ups,dips,diamond_push_ups,pike_push_ups,handstand,muscle_up,front_lever,back_lever,l_sit,human_flag,planche,squat_reps,plank_sec)
 values(uid,p_tested_on,(p_values->>'push_ups')::numeric::integer,(p_values->>'pull_ups')::numeric::integer,(p_values->>'chin_ups')::numeric::integer,(p_values->>'dips')::numeric::integer,
 (p_values->>'diamond_push_ups')::numeric::integer,(p_values->>'pike_push_ups')::numeric::integer,(p_values->>'handstand')::numeric::integer,(p_values->>'muscle_up')::numeric::integer,
 (p_values->>'front_lever')::numeric::integer,(p_values->>'back_lever')::numeric::integer,(p_values->>'l_sit')::numeric::integer,(p_values->>'human_flag')::numeric::integer,
 (p_values->>'planche')::numeric::integer,(p_values->>'squat_reps')::numeric::integer,(p_values->>'plank_sec')::numeric::integer);
 insert into public.body_measurements(user_id,measured_on,weight_kg) values(uid,p_tested_on,p_weight)
 on conflict(user_id,measured_on) do update set weight_kg=excluded.weight_kg;
 update public.profiles set calisthenics_started_on=p_started_on,needs_training_program=p_needs_program,expected_level=p_expected_level,share_leaderboard=p_share,onboarding_completed_at=now() where id=uid;
end;
$$;
revoke all on function public.complete_onboarding(numeric,date,boolean,text,boolean,date,jsonb) from public,anon,authenticated;
grant execute on function public.complete_onboarding(numeric,date,boolean,text,boolean,date,jsonb) to authenticated;
commit;
