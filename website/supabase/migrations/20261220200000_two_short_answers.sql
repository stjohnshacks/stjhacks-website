-- On the Short answers step, only why_attend is required now: proud_project
-- is optional (like heard_from and anything_else), and the form no longer
-- asks access_challenges or fun_fact. Their columns, and any answers already
-- saved, stay as they are.
--
-- Safe to run again. Run after 20261220190000_has_team.sql. Keep the required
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
    and coalesce(why_attend, '') <> ''
    and agreed_media_release
    and mlh_code_of_conduct and mlh_share_info;
  if not found then
    raise exception 'Registration is incomplete or was already submitted.';
  end if;
end;
$$;
