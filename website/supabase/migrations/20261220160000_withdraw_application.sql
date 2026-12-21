-- Hackers can withdraw a submitted application from Settings ("I can't make
-- it anymore"): a new "withdrawn" status, when it happened, and a function
-- that does it (they still can't set their own status directly).
--
-- Deleting an account is done by the site with the secret key
-- (lib/server/admin.ts); the registration row goes with it (on delete
-- cascade), and the site removes their resume from storage.
--
-- Safe to run again. Run after 20261220150000_mlh_checkboxes.sql. Keep in
-- step with RegistrationStatus in lib/registration.ts.

alter table public.registrations
  add column if not exists withdrawn_at timestamptz,
  drop constraint if exists registrations_status;

alter table public.registrations
  add constraint registrations_status
  check (status in ('draft', 'submitted', 'accepted', 'waitlisted', 'rejected', 'withdrawn'));

-- Withdraws their own application, if it's been submitted and is still
-- waiting or accepted. Can't be undone from the site.
create or replace function public.withdraw_registration()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.registrations
  set status = 'withdrawn', withdrawn_at = now()
  where user_id = (select auth.uid())
    and status in ('submitted', 'accepted', 'waitlisted');
  if not found then
    raise exception 'There is no application to withdraw.';
  end if;
end;
$$;

revoke execute on function public.withdraw_registration() from public, anon;
grant execute on function public.withdraw_registration() to authenticated;
