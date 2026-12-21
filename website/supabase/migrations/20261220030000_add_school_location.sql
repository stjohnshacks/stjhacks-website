-- Where the applicant's school is (city / state / country), typed in under
-- the School question: required to submit.
--
-- Run after 20261220020000_any_age.sql. Keep in step with
-- lib/registration.ts.

alter table public.registrations
  add column school_location text,
  add constraint registrations_school_location check (char_length(school_location) <= 150);

-- Hackers can answer (and change) it like their other answers.
grant insert (school_location), update (school_location) on table public.registrations to authenticated;

-- Submitting: same as before, and school_location is required too. Keep the
-- list in step with REQUIRED in lib/registration.ts.
create or replace function public.submit_registration()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.registrations
  set status = 'submitted', submitted_at = now()
  where user_id = (select auth.uid())
    and status = 'draft'
    and coalesce(first_name, '') <> '' and coalesce(last_name, '') <> ''
    and coalesce(phone, '') <> '' and age is not null
    and coalesce(country, '') <> ''
    and coalesce(school, '') <> '' and coalesce(school_location, '') <> ''
    and coalesce(level_of_study, '') <> ''
    and graduation_year is not null and coalesce(major, '') <> ''
    and coalesce(hackathons_attended, '') <> '' and coalesce(skill_level, '') <> ''
    and coalesce(team_status, '') <> '' and coalesce(interests, '') <> ''
    and coalesce(shirt_size, '') <> ''
    and agreed_code_of_conduct and agreed_media_release;
  if not found then
    raise exception 'Registration is incomplete or was already submitted.';
  end if;
end;
$$;
