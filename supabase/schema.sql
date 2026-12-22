-- Calisthenics Ladder v0.1. Run once in a new Supabase project's SQL Editor.
begin;
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 2 and 40),
  share_leaderboard boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tested_on date not null,
  push_ups integer not null check (push_ups between 0 and 1000),
  pull_ups integer not null check (pull_ups between 0 and 1000),
  chin_ups integer not null check (chin_ups between 0 and 1000),
  dips integer not null check (dips between 0 and 1000),
  diamond_push_ups integer not null check (diamond_push_ups between 0 and 1000),
  pike_push_ups integer not null check (pike_push_ups between 0 and 1000),
  handstand integer not null check (handstand between 0 and 1000),
  muscle_up integer not null check (muscle_up between 0 and 1000),
  front_lever integer not null check (front_lever between 0 and 1000),
  back_lever integer not null check (back_lever between 0 and 1000),
  l_sit integer not null check (l_sit between 0 and 1000),
  human_flag integer not null check (human_flag between 0 and 1000),
  planche integer not null check (planche between 0 and 1000),
  created_at timestamptz not null default now(),
  unique(user_id,tested_on)
);
create table public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  measured_on date not null,
  weight_kg numeric(5,1) check(weight_kg > 0 and weight_kg < 999),
  waist_cm numeric(5,1) check(waist_cm > 0 and waist_cm < 999),
  chest_cm numeric(5,1) check(chest_cm > 0 and chest_cm < 999),
  thigh_cm numeric(5,1) check(thigh_cm > 0 and thigh_cm < 999),
  forearm_cm numeric(5,1) check(forearm_cm > 0 and forearm_cm < 999),
  upper_arm_cm numeric(5,1) check(upper_arm_cm > 0 and upper_arm_cm < 999),
  created_at timestamptz not null default now(),
  unique(user_id,measured_on),
  check(num_nonnulls(weight_kg,waist_cm,chest_cm,thigh_cm,forearm_cm,upper_arm_cm)>0)
);

alter table public.profiles enable row level security;
alter table public.assessments enable row level security;
alter table public.body_measurements enable row level security;
revoke all on public.profiles, public.assessments, public.body_measurements from public, anon, authenticated;
grant select,insert,update,delete on public.profiles,public.assessments,public.body_measurements to authenticated;
create policy "Own profile" on public.profiles for all to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy "Own assessment" on public.assessments for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()) and tested_on<= (now() at time zone 'Asia/Riyadh')::date);
create policy "Own measurements" on public.body_measurements for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()) and measured_on<= (now() at time zone 'Asia/Riyadh')::date);

-- Deterministic CI v1: same formula and thresholds as src/scoring.ts.
create function public.ci_v1(a public.assessments) returns integer
language sql immutable strict set search_path='' as $$
 with feats as (
   select ((a.handstand>=15)::int+(a.muscle_up>=1)::int+(a.front_lever>=5)::int+
      (a.back_lever>=5)::int+(a.l_sit>=15)::int+(a.human_flag>=5)::int+(a.planche>=3)::int) as n
 ), raw as (
   select round(
      30*(least(1,a.push_ups/50.0)+least(1,a.dips/25.0)+least(1,a.diamond_push_ups/30.0)+least(1,a.pike_push_ups/25.0))/4
      +30*(least(1,a.pull_ups/20.0)+least(1,a.chin_ups/20.0))/2
      +40*(least(1,a.handstand/45.0)+least(1,a.muscle_up/5.0)+least(1,a.front_lever/20.0)+least(1,a.back_lever/20.0)+least(1,a.l_sit/30.0)+least(1,a.human_flag/15.0)+least(1,a.planche/10.0))/7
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


-- The private privileged function returns only explicitly opted-in scores.
-- It never exposes IDs, email, raw exercises or body measurements. The public view
-- runs with caller permissions; cross-athlete aggregation is restricted to this
-- fixed, authenticated-only function outside the exposed API schema.
create schema ladder_private;
revoke all on schema ladder_private from public,anon,authenticated;
grant usage on schema ladder_private to authenticated;
create function ladder_private.leaderboard_rows()
returns table(display_name text,tested_on date,score integer,level text,improvement integer)
language sql stable security definer set search_path='' as $$
with snapshots as (
 select distinct on (a.user_id,date_trunc('month',a.tested_on::timestamp))
   a.user_id,a.tested_on,public.ci_v1(a) score
 from public.assessments a
 order by a.user_id,date_trunc('month',a.tested_on::timestamp),a.tested_on desc
), latest as (
 select distinct on (s.user_id) s.user_id,s.tested_on,s.score
 from snapshots s order by s.user_id,s.tested_on desc
)
select p.display_name,l.tested_on,l.score,
 case when l.score>=90 then 'Elite' when l.score>=75 then 'Expert' when l.score>=65 then 'Advanced'
 when l.score>=45 then 'Intermediate' when l.score>=25 then 'Novice' else 'Beginner' end as level,
 l.score-prev.score as improvement
from latest l
join public.profiles p on p.id=l.user_id
left join snapshots prev on prev.user_id=l.user_id
 and date_trunc('month',prev.tested_on::timestamp) = date_trunc('month',l.tested_on::timestamp)-interval '1 month'
where p.share_leaderboard and (select auth.uid()) is not null;
$$;
revoke execute on function ladder_private.leaderboard_rows() from public,anon,authenticated;
grant execute on function ladder_private.leaderboard_rows() to authenticated;
create view public.leaderboard with (security_barrier=true,security_invoker=true) as
select * from ladder_private.leaderboard_rows();
revoke all on public.leaderboard from public,anon,authenticated;
grant select on public.leaderboard to authenticated;
commit;
