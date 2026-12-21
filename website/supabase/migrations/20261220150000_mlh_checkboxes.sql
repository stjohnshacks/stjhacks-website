-- MLH's three checkboxes for member events, on the final step:
--   mlh_code_of_conduct  agrees to the MLH Code of Conduct (required)
--   mlh_share_info       authorizes sharing their application with MLH, and
--                        agrees to MLH's Contest Terms and Privacy Policy
--                        (required)
--   mlh_emails           allows MLH + DEV to send occasional emails (optional)
--
-- Safe to run again. Run after 20261220140000_drop_shirt_size.sql. Keep the
-- required list in step with REQUIRED in lib/registration.ts.

alter table public.registrations
  add column if not exists mlh_code_of_conduct boolean not null default false,
  add column if not exists mlh_share_info boolean not null default false,
  add column if not exists mlh_emails boolean not null default false;

-- Hackers can answer (and change) them like their other answers.
grant insert (mlh_code_of_conduct, mlh_share_info, mlh_emails),
  update (mlh_code_of_conduct, mlh_share_info, mlh_emails)
  on table public.registrations to authenticated;

-- Submitting: same as before, and the two required MLH checkboxes too.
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
    and agreed_code_of_conduct and agreed_media_release
    and mlh_code_of_conduct and mlh_share_info;
  if not found then
    raise exception 'Registration is incomplete or was already submitted.';
  end if;
end;
$$;
