-- The admin dashboard (/admin): organizers review applications and decide
-- them (accept, waitlist, reject), with internal notes. Each decision records
-- which admin made it, by name.
--
-- Who's an admin: a row in public.admins. Add one in the SQL editor, using
-- the email they signed up with:
--
--   insert into public.admins (user_id, name)
--   select id, 'Sebastian' from auth.users where email = 'them@example.com';
--
-- Admins read every application and resume, and change status only through
-- set_registration_decision() (never drafts or withdrawn ones). Hackers still
-- only ever see their own.
--
-- Safe to run again. Run after 20261220160000_withdraw_application.sql.

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- Shown on decisions ("Accepted by Sebastian").
  name text not null check (char_length(name) between 1 and 50),
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

-- Whether the signed-in person is an admin. security definer, so it can read
-- admins without its own policy getting in the way.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "Admins can read admins" on public.admins;
create policy "Admins can read admins"
  on public.admins for select to authenticated
  using ((select public.is_admin()));

grant select on table public.admins to authenticated;

-- Decisions: who made the last one, by name, and when.
alter table public.registrations
  add column if not exists decided_by uuid references auth.users (id) on delete set null,
  add column if not exists decided_by_name text,
  add column if not exists decided_at timestamptz;

-- Internal notes, in their own table: hackers can read every column of their
-- own application, so notes can't live there. Only admins read or write them.
create table if not exists public.application_notes (
  user_id uuid primary key references public.registrations (user_id) on delete cascade,
  notes text not null check (char_length(notes) <= 2000),
  updated_by_name text,
  updated_at timestamptz not null default now()
);

alter table public.application_notes enable row level security;

drop policy if exists "Admins can read notes" on public.application_notes;
create policy "Admins can read notes"
  on public.application_notes for select to authenticated
  using ((select public.is_admin()));

grant select on table public.application_notes to authenticated;

-- Admins can read every application (hackers still read only their own).
drop policy if exists "Admins can read all registrations" on public.registrations;
create policy "Admins can read all registrations"
  on public.registrations for select to authenticated
  using ((select public.is_admin()));

-- Admins can open any resume.
drop policy if exists "Admins can read all resumes" on storage.objects;
create policy "Admins can read all resumes"
  on storage.objects for select to authenticated
  using (bucket_id = 'resumes' and (select public.is_admin()));

-- Decides an application: accepted, waitlisted or rejected (or back to
-- submitted, to undo). Only for submitted or decided applications: never a
-- draft or a withdrawn one. Records which admin did it, and when.
create or replace function public.set_registration_decision(target uuid, decision text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  admin_name text;
begin
  select name into admin_name from public.admins where user_id = (select auth.uid());
  if admin_name is null then
    raise exception 'Only admins can decide applications.';
  end if;
  if decision not in ('submitted', 'accepted', 'waitlisted', 'rejected') then
    raise exception 'Unknown decision: %', decision;
  end if;

  update public.registrations
  set status = decision,
      decided_by = case when decision = 'submitted' then null else (select auth.uid()) end,
      decided_by_name = case when decision = 'submitted' then null else admin_name end,
      decided_at = case when decision = 'submitted' then null else now() end
  where user_id = target
    and status in ('submitted', 'accepted', 'waitlisted', 'rejected');
  if not found then
    raise exception 'That application can''t be decided (it may be a draft or withdrawn).';
  end if;
end;
$$;

revoke execute on function public.set_registration_decision(uuid, text) from public, anon;
grant execute on function public.set_registration_decision(uuid, text) to authenticated;

-- Saves (or clears) an admin's internal note on an application, with who
-- wrote it. Hackers never see notes.
create or replace function public.set_admin_notes(target uuid, notes text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  admin_name text;
begin
  select name into admin_name from public.admins where user_id = (select auth.uid());
  if admin_name is null then
    raise exception 'Only admins can write notes.';
  end if;
  if nullif(btrim(notes), '') is null then
    delete from public.application_notes where user_id = target;
  else
    insert into public.application_notes (user_id, notes, updated_by_name, updated_at)
    values (target, btrim(notes), admin_name, now())
    on conflict (user_id) do update
      set notes = excluded.notes, updated_by_name = excluded.updated_by_name, updated_at = excluded.updated_at;
  end if;
end;
$$;

revoke execute on function public.set_admin_notes(uuid, text) from public, anon;
grant execute on function public.set_admin_notes(uuid, text) to authenticated;
