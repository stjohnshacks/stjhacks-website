-- A resume is now required to submit (it was optional). The upload itself
-- is unchanged: a PDF in the private "resumes" bucket, its path in
-- resume_path.
--
-- Run after 20261220040000_optional_major.sql. Keep in step with
-- app/actions/registration.ts, which checks the same before submitting.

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
    and coalesce(shirt_size, '') <> ''
    and agreed_code_of_conduct and agreed_media_release;
  if not found then
    raise exception 'Registration is incomplete or was already submitted.';
  end if;
end;
$$;
