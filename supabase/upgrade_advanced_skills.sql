-- Apply after upgrade_onboarding.sql and before deploying Skills Roadmap.
-- Existing values and account isolation remain intact.
begin;
alter table public.assessments
 add column if not exists handstand_push_up integer check(handstand_push_up between 0 and 1000),
 add column if not exists one_arm_pull_up integer check(one_arm_pull_up between 0 and 1000),
 add column if not exists one_arm_handstand integer check(one_arm_handstand between 0 and 1000);

-- CI 1.1: optional advanced skill credit, capped at 100 in the skills component.
-- Keep the function signature used by the leaderboard and existing grants.
create or replace function public.ci_v1(a public.assessments) returns integer
language sql immutable strict set search_path='' as $$
 with feats as (
   select ((a.handstand>=15)::int+(a.muscle_up>=1)::int+(a.front_lever>=5)::int+
      (a.back_lever>=5)::int+(a.l_sit>=15)::int+(a.human_flag>=5)::int+(a.planche>=3)::int) as n
 ), raw as (
   select round(
      30*(least(1,a.push_ups/50.0)+least(1,a.dips/25.0)+least(1,a.diamond_push_ups/30.0)+least(1,a.pike_push_ups/25.0))/4
      +30*(least(1,a.pull_ups/20.0)+least(1,a.chin_ups/20.0))/2
      +40*least(1,(least(1,a.handstand/45.0)+least(1,a.muscle_up/5.0)+least(1,a.front_lever/20.0)+least(1,a.back_lever/20.0)+least(1,a.l_sit/30.0)+least(1,a.human_flag/15.0)+least(1,a.planche/10.0))/7 + 0.1*(least(1,coalesce(a.handstand_push_up,0)/5.0)+least(1,coalesce(a.one_arm_pull_up,0)/3.0)+least(1,coalesce(a.one_arm_handstand,0)/10.0)))
   )::int as points
 )
 select least(raw.points,case
     when a.push_ups>=45 and a.pull_ups>=18 and a.dips>=22 and feats.n>=5 and (a.front_lever>=10 or a.planche>=5) then 100
     when a.push_ups>=35 and a.pull_ups>=12 and a.dips>=15 and feats.n>=3 then 89
     when a.push_ups>=25 and a.pull_ups>=8 and a.dips>=10 and feats.n>=2 then 74
     when a.push_ups>=15 and a.pull_ups>=5 and a.dips>=5 and (a.handstand>=10 or a.l_sit>=10 or feats.n>=1) then 64
     when a.push_ups>=5 and a.pull_ups>=1 and a.dips>=1 then 44
     else 24 end)
 from raw,feats;
$$;
revoke execute on function public.ci_v1(public.assessments) from public,anon,authenticated;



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
 foreach k in array array['push_ups','pull_ups','chin_ups','dips','diamond_push_ups','pike_push_ups','handstand','muscle_up','front_lever','back_lever','l_sit','human_flag','planche','squat_reps','plank_sec','handstand_push_up','one_arm_pull_up','one_arm_handstand'] loop
  if k in ('squat_reps','plank_sec','handstand_push_up','one_arm_pull_up','one_arm_handstand') and (p_values->k is null or jsonb_typeof(p_values->k)='null') then continue; end if;
  if coalesce(jsonb_typeof(p_values->k),'')<>'number' then raise exception 'Missing or invalid benchmark: %',k; end if;
  if (p_values->>k)::numeric not between 0 and 1000 or trunc((p_values->>k)::numeric)<>(p_values->>k)::numeric then raise exception 'Invalid benchmark: %',k; end if;
 end loop;
 insert into public.assessments(user_id,tested_on,push_ups,pull_ups,chin_ups,dips,diamond_push_ups,pike_push_ups,handstand,muscle_up,front_lever,back_lever,l_sit,human_flag,planche,squat_reps,plank_sec,handstand_push_up,one_arm_pull_up,one_arm_handstand)
 values(uid,p_tested_on,(p_values->>'push_ups')::numeric::integer,(p_values->>'pull_ups')::numeric::integer,(p_values->>'chin_ups')::numeric::integer,(p_values->>'dips')::numeric::integer,
 (p_values->>'diamond_push_ups')::numeric::integer,(p_values->>'pike_push_ups')::numeric::integer,(p_values->>'handstand')::numeric::integer,(p_values->>'muscle_up')::numeric::integer,
 (p_values->>'front_lever')::numeric::integer,(p_values->>'back_lever')::numeric::integer,(p_values->>'l_sit')::numeric::integer,(p_values->>'human_flag')::numeric::integer,
 (p_values->>'planche')::numeric::integer,(p_values->>'squat_reps')::numeric::integer,(p_values->>'plank_sec')::numeric::integer,(p_values->>'handstand_push_up')::numeric::integer,(p_values->>'one_arm_pull_up')::numeric::integer,(p_values->>'one_arm_handstand')::numeric::integer);
 insert into public.body_measurements(user_id,measured_on,weight_kg) values(uid,p_tested_on,p_weight)
 on conflict(user_id,measured_on) do update set weight_kg=excluded.weight_kg;
 update public.profiles set calisthenics_started_on=p_started_on,needs_training_program=p_needs_program,expected_level=p_expected_level,share_leaderboard=p_share,onboarding_completed_at=now() where id=uid;
end;
$$;
revoke all on function public.complete_onboarding(numeric,date,boolean,text,boolean,date,jsonb) from public,anon,authenticated;
grant execute on function public.complete_onboarding(numeric,date,boolean,text,boolean,date,jsonb) to authenticated;

commit;
