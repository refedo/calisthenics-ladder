-- Apply after upgrade_advanced_skills.sql, before deploying the new client.
-- Nullable so existing athletes and older clients remain compatible.
begin;
alter table public.profiles
  add column if not exists date_of_birth date;

-- Ownership-based profile RLS and existing grants remain unchanged.
-- This constraint rejects impossible/future dates even for direct API edits.
do $$
begin
  if not exists (
    select 1 from pg_constraint where conrelid='public.profiles'::regclass
      and conname='profiles_date_of_birth_valid'
  ) then
    alter table public.profiles
      add constraint profiles_date_of_birth_valid
      check (date_of_birth is null or (
        date_of_birth >= date '1900-01-01'
        and date_of_birth <= (now() at time zone 'Asia/Riyadh')::date
      ));
  end if;
end $$;

-- Keep the original onboarding RPC intact for old open browser sessions.
-- The wrapper runs the same baseline transaction with private DOB persistence.
-- No user ID is accepted; caller RLS applies to both functions.
create or replace function public.complete_onboarding_with_birth_date(
  p_weight numeric,p_started_on date,p_needs_program boolean,p_expected_level text,
  p_share boolean,p_tested_on date,p_values jsonb,p_date_of_birth date
) returns void language plpgsql security invoker set search_path='' as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Sign in first'; end if;
  if p_date_of_birth is not null and (
    p_date_of_birth < date '1900-01-01' or
    p_date_of_birth > (now() at time zone 'Asia/Riyadh')::date
  ) then raise exception 'Invalid date of birth'; end if;

  perform public.complete_onboarding(
    p_weight,p_started_on,p_needs_program,p_expected_level,p_share,p_tested_on,p_values
  );
  update public.profiles set date_of_birth=p_date_of_birth where id=uid;
  if not found then raise exception 'Athlete profile not found'; end if;
end;
$$;
revoke all on function public.complete_onboarding_with_birth_date(numeric,date,boolean,text,boolean,date,jsonb,date) from public,anon,authenticated;
grant execute on function public.complete_onboarding_with_birth_date(numeric,date,boolean,text,boolean,date,jsonb,date) to authenticated;
commit;
