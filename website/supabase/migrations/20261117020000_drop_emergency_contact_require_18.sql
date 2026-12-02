-- Registration changes:
-- - No emergency contact: the three columns are dropped, and submitting no
--   longer requires them.
-- - Everyone must be 18 or older at the event: age has to be 18 or more.
--
-- Run after 20261117000000_create_registrations.sql and
-- 20261117010000_add_registration_demographics.sql. Keep in step with
-- lib/registration.ts.

-- The length check mentions the emergency columns, so replace it first.
alter table public.registrations drop constraint registrations_short_answers;

alter table public.registrations
  drop column emergency_contact_name,
  drop column emergency_contact_phone,
  drop column emergency_contact_relationship;

alter table public.registrations
  add constraint registrations_short_answers check (
    char_length(full_name) <= 100 and char_length(phone) <= 30 and char_length(school) <= 150
    and char_length(level_of_study) <= 100 and char_length(major) <= 100
    and char_length(hackathons_attended) <= 100 and char_length(skill_level) <= 100
    and char_length(team_status) <= 100 and char_length(heard_from) <= 100
    and char_length(shirt_size) <= 10 and char_length(dietary_other) <= 200
  );

-- 18 or older. (Drafts with a younger age can't be saved any more; the form
-- asks them to fix it.)
alter table public.registrations drop constraint registrations_age;
alter table public.registrations add constraint registrations_age check (age between 18 and 100);

-- Submitting: same as before, without the emergency contact. Keep the list in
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
    and coalesce(full_name, '') <> '' and coalesce(phone, '') <> '' and age is not null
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
