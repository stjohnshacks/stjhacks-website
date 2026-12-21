-- The form no longer asks for a T-shirt size, so submitting stops requiring
-- it. The shirt_size column and any sizes already saved stay as they are.
--
-- Safe to run again. Run after 20261220130000_about_you_demographics.sql.
-- Keep the required list in step with REQUIRED in lib/registration.ts.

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
    and coalesce(proud_project, '') <> '' and coalesce(access_challenges, '') <> ''
    and coalesce(why_attend, '') <> '' and coalesce(fun_fact, '') <> ''
    and agreed_code_of_conduct and agreed_media_release;
  if not found then
    raise exception 'Registration is incomplete or was already submitted.';
  end if;
end;
$$;
