-- Country of residence on the registration form: required to submit. The
-- form offers the ISO 3166-1 list as English names (lib/countries.ts).
--
-- Run after 20261220000000_split_name.sql. Keep in step with
-- lib/registration.ts.

alter table public.registrations
  add column country text,
  add constraint registrations_country check (char_length(country) <= 100);

-- Hackers can answer (and change) it like their other answers.
grant insert (country), update (country) on table public.registrations to authenticated;

-- Submitting: same as before, and country is required too. Keep the list in
-- step with REQUIRED in lib/registration.ts.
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
    and coalesce(school, '') <> '' and coalesce(level_of_study, '') <> ''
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
