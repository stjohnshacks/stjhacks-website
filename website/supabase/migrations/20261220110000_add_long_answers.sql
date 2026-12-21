-- Written answers on the Short answers step, each up to 150 words (checked
-- by the site; the column limits here are a backstop):
--   proud_project      the coolest thing they've built, and why (required)
--   access_challenges  challenges accessing CS / tech, and how they
--                      navigated them (required)
--   why_attend         why they want to attend St. John's Hacks (required)
--   fun_fact           a fun fact about them (required)
--   anything_else      anything else to share (optional)
--
-- Run after 20261220100000_add_team_members.sql. Keep in step with
-- lib/registration.ts.

-- Safe to run again: skips what's already there.
alter table public.registrations
  add column if not exists proud_project text,
  add column if not exists access_challenges text,
  add column if not exists why_attend text,
  add column if not exists fun_fact text,
  add column if not exists anything_else text,
  drop constraint if exists registrations_long_answers;

alter table public.registrations
  add constraint registrations_long_answers check (
    char_length(proud_project) <= 1500 and char_length(access_challenges) <= 1500
    and char_length(why_attend) <= 1500 and char_length(fun_fact) <= 1500
    and char_length(anything_else) <= 1500
  );

-- Hackers can answer (and change) them like their other answers.
grant insert (proud_project, access_challenges, why_attend, fun_fact, anything_else),
  update (proud_project, access_challenges, why_attend, fun_fact, anything_else)
  on table public.registrations to authenticated;

-- Submitting: same as before, and the four required answers too. Keep the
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
    and graduation_year is not null
    and coalesce(resume_path, '') <> ''
    and coalesce(hackathons_attended, '') <> '' and coalesce(skill_level, '') <> ''
    and coalesce(team_status, '') <> '' and coalesce(interests, '') <> ''
    and coalesce(proud_project, '') <> '' and coalesce(access_challenges, '') <> ''
    and coalesce(why_attend, '') <> '' and coalesce(fun_fact, '') <> ''
    and coalesce(shirt_size, '') <> ''
    and agreed_code_of_conduct and agreed_media_release;
  if not found then
    raise exception 'Registration is incomplete or was already submitted.';
  end if;
end;
$$;
