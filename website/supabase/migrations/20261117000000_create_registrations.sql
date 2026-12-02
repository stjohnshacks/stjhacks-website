-- Hackathon registrations: one application per account, plus a private
-- bucket for résumés.
--
-- Hackers read and write their own row through the site, signed in, so
-- row-level security applies:
-- - they can only see and change their own application;
-- - they can only change it while it's a draft;
-- - they can't set their own status. Submitting goes through
--   submit_registration(), which checks the required answers are there.
-- Organizers change status (accepted, waitlisted, rejected) in the Supabase
-- dashboard, or later from an organizer screen using the secret key.
--
-- Keep the answer lists and limits in step with lib/registration.ts.

create table public.registrations (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- Copied from the account by the trigger below, so organizers see it here.
  email text not null,
  status text not null default 'draft',

  -- About you
  full_name text,
  phone text,
  age smallint,

  -- School
  school text,
  level_of_study text,
  graduation_year smallint,
  major text,

  -- Experience
  hackathons_attended text,
  skill_level text,
  team_status text,
  interests text,
  heard_from text,

  -- Links and résumé
  github_url text,
  linkedin_url text,
  portfolio_url text,
  resume_path text,
  share_resume_with_sponsors boolean not null default false,

  -- At the event
  shirt_size text,
  dietary_restrictions text[] not null default '{}',
  dietary_other text,
  emergency_contact_name text,
  emergency_contact_phone text,
  emergency_contact_relationship text,

  -- Agreements
  agreed_code_of_conduct boolean not null default false,
  agreed_media_release boolean not null default false,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  submitted_at timestamptz,

  constraint registrations_status check (status in ('draft', 'submitted', 'accepted', 'waitlisted', 'rejected')),
  constraint registrations_age check (age between 13 and 100),
  constraint registrations_graduation_year check (graduation_year between 2020 and 2035),
  constraint registrations_resume_path check (resume_path is null or resume_path = user_id::text || '/resume.pdf'),
  constraint registrations_short_answers check (
    char_length(full_name) <= 100 and char_length(phone) <= 30 and char_length(school) <= 150
    and char_length(level_of_study) <= 100 and char_length(major) <= 100
    and char_length(hackathons_attended) <= 100 and char_length(skill_level) <= 100
    and char_length(team_status) <= 100 and char_length(heard_from) <= 100
    and char_length(shirt_size) <= 10 and char_length(dietary_other) <= 200
    and char_length(emergency_contact_name) <= 100 and char_length(emergency_contact_phone) <= 30
    and char_length(emergency_contact_relationship) <= 50
  ),
  constraint registrations_long_answers check (char_length(interests) <= 1000),
  constraint registrations_links check (
    char_length(github_url) <= 300 and char_length(linkedin_url) <= 300 and char_length(portfolio_url) <= 300
  ),
  constraint registrations_dietary check (cardinality(dietary_restrictions) <= 20)
);

comment on table public.registrations is 'St. John''s Hacks applications, one per account.';

-- Keeps email in step with the account (so it can't be made up), and
-- updated_at current.
create function public.registrations_before_write()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.email := (select u.email from auth.users u where u.id = new.user_id);
  new.updated_at := now();
  return new;
end;
$$;

create trigger registrations_before_write
  before insert or update on public.registrations
  for each row execute function public.registrations_before_write();

-- Row-level security: each hacker, their own row, and only as a draft.
alter table public.registrations enable row level security;

create policy "Hackers can read their own registration"
  on public.registrations for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Hackers can start their own registration"
  on public.registrations for insert to authenticated
  with check ((select auth.uid()) = user_id and status = 'draft');

create policy "Hackers can edit their own draft"
  on public.registrations for update to authenticated
  using ((select auth.uid()) = user_id and status = 'draft')
  with check ((select auth.uid()) = user_id and status = 'draft');

-- Hackers can write their answers, but not status, email or the timestamps.
-- Newer Supabase projects don't grant API roles access to new tables
-- automatically, so the grants are spelled out.
grant select on table public.registrations to authenticated;
grant
  insert (
    user_id, full_name, phone, age, school, level_of_study, graduation_year, major,
    hackathons_attended, skill_level, team_status, interests, heard_from,
    github_url, linkedin_url, portfolio_url, resume_path, share_resume_with_sponsors,
    shirt_size, dietary_restrictions, dietary_other,
    emergency_contact_name, emergency_contact_phone, emergency_contact_relationship,
    agreed_code_of_conduct, agreed_media_release
  ),
  update (
    user_id, full_name, phone, age, school, level_of_study, graduation_year, major,
    hackathons_attended, skill_level, team_status, interests, heard_from,
    github_url, linkedin_url, portfolio_url, resume_path, share_resume_with_sponsors,
    shirt_size, dietary_restrictions, dietary_other,
    emergency_contact_name, emergency_contact_phone, emergency_contact_relationship,
    agreed_code_of_conduct, agreed_media_release
  )
  on table public.registrations to authenticated;

-- The server's secret key (service_role), for organizer tools later.
grant select, insert, update, delete on table public.registrations to service_role;

-- Submitting: turns the signed-in hacker's draft into 'submitted', but only
-- when every required answer is there. Keep the list in step with REQUIRED
-- in lib/registration.ts.
create function public.submit_registration()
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
    and coalesce(emergency_contact_name, '') <> '' and coalesce(emergency_contact_phone, '') <> ''
    and agreed_code_of_conduct and agreed_media_release;
  if not found then
    raise exception 'Registration is incomplete or was already submitted.';
  end if;
end;
$$;

revoke execute on function public.submit_registration() from public, anon;
grant execute on function public.submit_registration() to authenticated;

-- Résumés: a private bucket, PDFs up to 2 MB, one file per hacker at
-- <their user id>/resume.pdf. Hackers can manage only their own; organizers
-- reach them with the secret key.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', false, 2097152, array['application/pdf'])
on conflict (id) do nothing;

create policy "Hackers can upload their own résumé"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Hackers can read their own résumé"
  on storage.objects for select to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Hackers can replace their own résumé"
  on storage.objects for update to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Hackers can delete their own résumé"
  on storage.objects for delete to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
