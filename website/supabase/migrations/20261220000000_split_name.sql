-- The registration form asks for first and last name instead of one full
-- name. Existing answers are split: the first word becomes the first name,
-- the rest the last name. Then full_name is dropped.
--
-- Run after 20261117020000_drop_emergency_contact_require_18.sql. Keep in
-- step with lib/registration.ts.

alter table public.registrations
  add column first_name text,
  add column last_name text;

update public.registrations
set
  first_name = left(substring(btrim(full_name) from '^\S+'), 50),
  last_name = left(nullif(btrim(regexp_replace(btrim(full_name), '^\S+', '')), ''), 50)
where coalesce(btrim(full_name), '') <> '';

-- The length check mentions full_name, so replace it before dropping it.
alter table public.registrations drop constraint registrations_short_answers;

alter table public.registrations drop column full_name;

alter table public.registrations
  add constraint registrations_short_answers check (
    char_length(first_name) <= 50 and char_length(last_name) <= 50
    and char_length(phone) <= 30 and char_length(school) <= 150
    and char_length(level_of_study) <= 100 and char_length(major) <= 100
    and char_length(hackathons_attended) <= 100 and char_length(skill_level) <= 100
    and char_length(team_status) <= 100 and char_length(heard_from) <= 100
    and char_length(shirt_size) <= 10 and char_length(dietary_other) <= 200
  );

-- Hackers can write these like their other answers.
grant insert (first_name, last_name), update (first_name, last_name)
  on table public.registrations to authenticated;

-- Submitting: same as before, with first and last name instead of full name.
-- Keep the list in step with REQUIRED in lib/registration.ts.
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
